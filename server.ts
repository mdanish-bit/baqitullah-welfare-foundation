import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { desc, eq, and } from 'drizzle-orm';
import { z } from 'zod';
import { createServer as createViteServer } from 'vite';
import { db } from './src/db/index.ts';
import { ensureSeedData } from './src/db/seed.ts';
import {
  admissions,
  auditLogs,
  cmsContent,
  contactMessages,
  donations,
  galleryItems,
  governanceMeetings,
  governanceMembers,
  hostelLogs,
  hostelRooms,
  medicalRecords,
  newsEvents,
  orphanProgressReports,
  orphans,
  sponsorships,
  staff,
  students,
  users,
} from './src/db/schema.ts';
import {
  ALL_ROLES,
  optionalAuth,
  recordAuditLog,
  requireAuth,
  requireRoles,
  type AuthRequest,
  type StaffRole,
} from './src/middleware/auth.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DONATION_CATEGORIES = [
  'Public Donations',
  'Monthly Membership Fee',
  'Khums',
  'Sadaqat & Donations',
  'Monthly Student Fees',
  'Sponsorship',
  'Zakat',
  'Nadhr',
  'Kaffarah',
  'Radd al-Mazalim',
  'Other Religious Contributions',
] as const;

const donationSchema = z.object({
  donorName: z.string().trim().min(2).max(120),
  donorEmail: z.string().trim().email().max(160),
  donorPhone: z.string().trim().max(40).optional().default(''),
  region: z.enum(['Pakistan', 'International']),
  category: z.enum(DONATION_CATEGORIES),
  paymentMethod: z.string().trim().min(2).max(80),
  amount: z.number().int().positive().max(100000000),
  currency: z.enum(['PKR', 'USD', 'GBP', 'EUR']),
  recurring: z.boolean().optional().default(false),
  gatewayReference: z.string().trim().max(120).optional().default(''),
  notes: z.string().trim().max(500).optional().default(''),
});

const admissionSchema = z.object({
  studentName: z.string().trim().min(2).max(120),
  dateOfBirth: z.string().trim().min(4).max(30),
  gender: z.enum(['Male', 'Female']),
  applyingClass: z.string().trim().min(1).max(40),
  guardianName: z.string().trim().min(2).max(120),
  guardianRelation: z.string().trim().min(2).max(60),
  guardianPhone: z.string().trim().min(5).max(40),
  guardianEmail: z.string().trim().max(160).optional().default(''),
  address: z.string().trim().min(5).max(300),
  welfareCategory: z.string().trim().min(2).max(80),
  boardingRequired: z.boolean().optional().default(false),
  photoFileName: z.string().trim().max(140).optional().default(''),
  photoDataUrl: z.string().max(1600000).optional().default(''),
  documentFileName: z.string().trim().max(140).optional().default(''),
  documentDataUrl: z.string().max(2200000).optional().default(''),
});

const contactSchema = z.object({
  submissionType: z.enum(['Contact Inquiry', 'Complaint', 'Feedback']),
  senderName: z.string().trim().min(2).max(120),
  senderEmail: z.string().trim().email().max(160),
  senderPhone: z.string().trim().max(40).optional().default(''),
  subject: z.string().trim().min(3).max(160),
  message: z.string().trim().min(5).max(2000),
});

function isAllowedUploadDataUrl(dataUrl: string, allowPdf: boolean): boolean {
  if (!dataUrl) return true;
  if (dataUrl.startsWith('data:image/jpeg;base64,')) return true;
  if (dataUrl.startsWith('data:image/png;base64,')) return true;
  if (dataUrl.startsWith('data:image/webp;base64,')) return true;
  if (allowPdf && dataUrl.startsWith('data:application/pdf;base64,')) return true;
  return false;
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '5mb' }));

  app.use('/api', async (_req, res, next) => {
    try {
      await ensureSeedData();
      next();
    } catch (err) {
      console.error('API seed middleware error:', err);
      res.status(500).json({ error: 'Database initialization error. Please try again.' });
    }
  });

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  // 1. Public Overview
  app.get('/api/overview', async (_req, res) => {
    try {
      const [orphanRows, studentRows, sponsorshipRows, donationRows, newsRows, cmsRows] =
        await Promise.all([
          db.select({ id: orphans.id, status: orphans.status }).from(orphans),
          db.select({ id: students.id, enrollmentStatus: students.enrollmentStatus }).from(students),
          db.select({ id: sponsorships.id, status: sponsorships.status }).from(sponsorships),
          db.select({ id: donations.id, amount: donations.amount, currency: donations.currency }).from(donations),
          db.select().from(newsEvents).orderBy(desc(newsEvents.id)).limit(4),
          db.select().from(cmsContent),
        ]);

      const activeSponsorshipCount =
        sponsorshipRows.filter((s) => s.status === 'Active').length +
        orphanRows.filter((o) => o.status === 'Sponsored').length;

      res.json({
        stats: {
          childrenSupported: orphanRows.length,
          studentsEnrolled: studentRows.filter((s) => s.enrollmentStatus === 'Active').length,
          activeSponsorships: activeSponsorshipCount,
          donationsRecorded: donationRows.length,
        },
        featuredActivities: cmsRows.filter((c) => c.sectionType === 'activity').slice(0, 4),
        successStories: cmsRows.filter((c) => c.sectionType === 'success_story'),
        latestNews: newsRows,
      });
    } catch (error) {
      console.error('Overview fetch error:', error);
      res.status(500).json({ error: 'Unable to load foundation overview.' });
    }
  });

  // 2. Public Orphans (Strictly Privacy-Safe: NO fullName, DOB, or guardian PII!)
  app.get('/api/orphans/public', async (_req, res) => {
    try {
      const rows = await db
        .select({
          id: orphans.id,
          orphanCode: orphans.orphanCode,
          publicAlias: orphans.publicAlias,
          gender: orphans.gender,
          gradeLevel: orphans.gradeLevel,
          monthlyTargetPkr: orphans.monthlyTargetPkr,
          supportBreakdown: orphans.supportBreakdown,
          status: orphans.status,
          medicalSummaryPublic: orphans.medicalSummaryPublic,
          progressHighlight: orphans.progressHighlight,
          isDemo: orphans.isDemo,
        })
        .from(orphans)
        .orderBy(orphans.id);
      res.json({ orphans: rows });
    } catch (error) {
      console.error('Public orphans error:', error);
      res.status(500).json({ error: 'Unable to load orphan sponsorship profiles.' });
    }
  });

  // 3. Public CMS, Governance, Gallery, News
  app.get('/api/cms', async (_req, res) => {
    try {
      const rows = await db.select().from(cmsContent).orderBy(cmsContent.id);
      res.json({ items: rows });
    } catch (error) {
      console.error('CMS fetch error:', error);
      res.status(500).json({ error: 'Unable to load foundation programs.' });
    }
  });

  app.get('/api/governance', async (_req, res) => {
    try {
      const [members, meetings] = await Promise.all([
        db.select().from(governanceMembers).orderBy(governanceMembers.id),
        db.select().from(governanceMeetings).orderBy(desc(governanceMeetings.id)),
      ]);
      res.json({ members, meetings });
    } catch (error) {
      console.error('Governance fetch error:', error);
      res.status(500).json({ error: 'Unable to load governance records.' });
    }
  });

  app.get('/api/gallery', async (_req, res) => {
    try {
      const items = await db.select().from(galleryItems).orderBy(desc(galleryItems.id));
      res.json({ items });
    } catch (error) {
      console.error('Gallery fetch error:', error);
      res.status(500).json({ error: 'Unable to load gallery items.' });
    }
  });

  app.get('/api/news', async (_req, res) => {
    try {
      const items = await db.select().from(newsEvents).orderBy(desc(newsEvents.id));
      res.json({ items });
    } catch (error) {
      console.error('News fetch error:', error);
      res.status(500).json({ error: 'Unable to load news and events.' });
    }
  });

  // 4. Transparency & Downloadable Reports
  app.get('/api/transparency', async (_req, res) => {
    try {
      const [allDonations, allStudents, allOrphans, allReports, allSponsorships] = await Promise.all([
        db.select().from(donations),
        db.select({ id: students.id, enrollmentStatus: students.enrollmentStatus, monthlyExpensePkr: students.monthlyExpensePkr }).from(students),
        db.select({ id: orphans.id, status: orphans.status }).from(orphans),
        db.select().from(cmsContent).where(eq(cmsContent.sectionType, 'report')),
        db.select({ id: sponsorships.id, status: sponsorships.status }).from(sponsorships),
      ]);

      const categoryTotals: Record<string, { count: number; totalAmount: number }> = {};
      let totalPkr = 0;
      let totalUsd = 0;
      for (const d of allDonations) {
        if (!categoryTotals[d.category]) {
          categoryTotals[d.category] = { count: 0, totalAmount: 0 };
        }
        categoryTotals[d.category].count += 1;
        categoryTotals[d.category].totalAmount += d.amount;
        if (d.currency === 'PKR') totalPkr += d.amount;
        if (d.currency === 'USD') totalUsd += d.amount;
      }

      res.json({
        summary: {
          childrenSupported: allOrphans.length,
          studentsEnrolled: allStudents.filter((s) => s.enrollmentStatus === 'Active').length,
          graduatedStudents: allStudents.filter((s) => s.enrollmentStatus === 'Graduated').length,
          activeSponsorships:
            allSponsorships.filter((s) => s.status === 'Active').length +
            allOrphans.filter((o) => o.status === 'Sponsored').length,
          totalPkrRecorded: totalPkr,
          totalUsdRecorded: totalUsd,
          monthlyStudentSpendPkr: allStudents.reduce((acc, s) => acc + (s.monthlyExpensePkr || 0), 0),
        },
        categoryBreakdown: Object.entries(categoryTotals).map(([category, stats]) => ({
          category,
          ...stats,
        })),
        reports: allReports,
      });
    } catch (error) {
      console.error('Transparency fetch error:', error);
      res.status(500).json({ error: 'Unable to load transparency summary.' });
    }
  });

  app.get('/api/reports/download/:slug', async (req, res) => {
    const slug = req.params.slug.replace(/[^a-zA-Z0-9_-]/g, '');
    const allDonations = await db.select().from(donations);
    const lines = [
      'BAQITULLAH WELFARE FOUNDATION — TRANSPARENCY SUMMARY (DEMO DATA)',
      `Report Reference: ${slug.toUpperCase()}`,
      `Generated At: ${new Date().toISOString()}`,
      '--------------------------------------------------------------------',
      'Notice: Figures below reflect live database records marked as demo/verified.',
      '',
      'Receipt No | Category | Region | Currency | Amount | Status',
      ...allDonations.map(
        (d) => `${d.receiptNo} | ${d.category} | ${d.region} | ${d.currency} | ${d.amount} | ${d.paymentStatus}`,
      ),
    ];
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="bwf-${slug}.txt"`);
    res.send(lines.join('\n'));
  });

  // 5. Donations (Gateway-Ready, Never Simulates Payment Capture)
  app.post('/api/donations', optionalAuth, async (req: AuthRequest, res) => {
    const parsed = donationSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please check your donation details.', issues: parsed.error.flatten() });
      return;
    }

    const data = parsed.data;
    const receiptNo = `BWF-REC-${Date.now().toString().slice(-6)}-${Math.floor(100 + Math.random() * 900)}`;
    const isGatewayMethod = data.paymentMethod.toLowerCase().includes('card') || data.paymentMethod.toLowerCase().includes('gateway');
    const paymentStatus = isGatewayMethod
      ? 'Gateway Checkout Pending (Live Provider Required)'
      : 'Pledged · Pending Bank Verification';

    try {
      const inserted = await db
        .insert(donations)
        .values({
          receiptNo,
          donorUserId: req.dbUser?.id ?? null,
          donorName: data.donorName,
          donorEmail: data.donorEmail,
          donorPhone: data.donorPhone,
          region: data.region,
          category: data.category,
          paymentMethod: data.paymentMethod,
          amount: data.amount,
          currency: data.currency,
          recurring: data.recurring,
          paymentStatus,
          gatewayReference: data.gatewayReference || 'GATEWAY-INTEGRATION-READY',
          notes: data.notes,
        })
        .returning();

      res.status(201).json({
        donation: inserted[0],
        message:
          'Donation pledge and receipt recorded. Payment remains pending until verified by our payment gateway or finance desk.',
      });
    } catch (error) {
      console.error('Donation insert error:', error);
      res.status(500).json({ error: 'Unable to record donation pledge.' });
    }
  });

  app.get('/api/donations/receipt/:receiptNo', async (req, res) => {
    try {
      const rows = await db
        .select({
          receiptNo: donations.receiptNo,
          donorName: donations.donorName,
          region: donations.region,
          category: donations.category,
          paymentMethod: donations.paymentMethod,
          amount: donations.amount,
          currency: donations.currency,
          recurring: donations.recurring,
          paymentStatus: donations.paymentStatus,
          createdAt: donations.createdAt,
        })
        .from(donations)
        .where(eq(donations.receiptNo, req.params.receiptNo));

      if (rows.length === 0) {
        res.status(404).json({ error: 'Receipt number not found.' });
        return;
      }
      res.json({ receipt: rows[0] });
    } catch (error) {
      console.error('Receipt lookup error:', error);
      res.status(500).json({ error: 'Unable to look up receipt.' });
    }
  });

  // 6. Online Admission Portal
  app.post('/api/admissions', async (req, res) => {
    const parsed = admissionSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please complete all required admission fields.' });
      return;
    }

    const d = parsed.data;
    if (!isAllowedUploadDataUrl(d.photoDataUrl, false) || !isAllowedUploadDataUrl(d.documentDataUrl, true)) {
      res.status(400).json({ error: 'Invalid upload format. Use PNG/JPG for photos and PNG/JPG/PDF for documents.' });
      return;
    }

    const trackingNo = `BWF-ADM-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    try {
      const inserted = await db
        .insert(admissions)
        .values({
          trackingNo,
          studentName: d.studentName,
          dateOfBirth: d.dateOfBirth,
          gender: d.gender,
          applyingClass: d.applyingClass,
          guardianName: d.guardianName,
          guardianRelation: d.guardianRelation,
          guardianPhone: d.guardianPhone,
          guardianEmail: d.guardianEmail,
          address: d.address,
          welfareCategory: d.welfareCategory,
          boardingRequired: d.boardingRequired,
          photoFileName: d.photoFileName,
          photoDataUrl: d.photoDataUrl,
          documentFileName: d.documentFileName,
          documentDataUrl: d.documentDataUrl,
          status: 'Pending',
          reviewerNotes: 'Application received. Awaiting Admission Officer review.',
        })
        .returning({
          id: admissions.id,
          trackingNo: admissions.trackingNo,
          studentName: admissions.studentName,
          applyingClass: admissions.applyingClass,
          status: admissions.status,
          createdAt: admissions.createdAt,
        });

      res.status(201).json({ application: inserted[0] });
    } catch (error) {
      console.error('Admission insert error:', error);
      res.status(500).json({ error: 'Unable to submit admission application.' });
    }
  });

  app.get('/api/admissions/track/:trackingNo', async (req, res) => {
    try {
      const rows = await db
        .select({
          trackingNo: admissions.trackingNo,
          studentName: admissions.studentName,
          applyingClass: admissions.applyingClass,
          welfareCategory: admissions.welfareCategory,
          boardingRequired: admissions.boardingRequired,
          status: admissions.status,
          reviewerNotes: admissions.reviewerNotes,
          createdAt: admissions.createdAt,
        })
        .from(admissions)
        .where(eq(admissions.trackingNo, req.params.trackingNo.trim()));

      if (rows.length === 0) {
        res.status(404).json({ error: 'Tracking number not found.' });
        return;
      }
      res.json({ application: rows[0] });
    } catch (error) {
      console.error('Admission track error:', error);
      res.status(500).json({ error: 'Unable to track application.' });
    }
  });

  // 7. Contact, Complaints & Feedback
  app.post('/api/contact', async (req, res) => {
    const parsed = contactSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Please fill out all required message fields.' });
      return;
    }

    try {
      const inserted = await db.insert(contactMessages).values(parsed.data).returning();
      res.status(201).json({ submission: inserted[0] });
    } catch (error) {
      console.error('Contact insert error:', error);
      res.status(500).json({ error: 'Unable to save your submission.' });
    }
  });

  // 8. Authenticated Account & Donor Dashboard
  app.get('/api/me', requireAuth, async (req: AuthRequest, res) => {
    res.json({ user: req.dbUser });
  });

  app.patch('/api/me', requireAuth, async (req: AuthRequest, res) => {
    const schema = z.object({
      fullName: z.string().trim().min(2).max(120),
      phone: z.string().trim().max(40).optional().default(''),
      country: z.string().trim().min(2).max(80).optional().default('Pakistan'),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid profile update fields.' });
      return;
    }
    try {
      const updated = await db
        .update(users)
        .set({
          fullName: parsed.data.fullName,
          phone: parsed.data.phone,
          country: parsed.data.country,
          updatedAt: new Date(),
        })
        .where(eq(users.id, req.dbUser!.id))
        .returning();
      res.json({ user: updated[0] });
    } catch (error) {
      console.error('Profile update error:', error);
      res.status(500).json({ error: 'Unable to update profile.' });
    }
  });

  app.get('/api/donor/dashboard', requireAuth, async (req: AuthRequest, res) => {
    try {
      const uidUser = req.dbUser!;
      const [myDonations, mySponsorships] = await Promise.all([
        db
          .select()
          .from(donations)
          .where(eq(donations.donorUserId, uidUser.id))
          .orderBy(desc(donations.id)),
        db
          .select({
            id: sponsorships.id,
            orphanId: sponsorships.orphanId,
            frequency: sponsorships.frequency,
            amountPkr: sponsorships.amountPkr,
            currency: sponsorships.currency,
            status: sponsorships.status,
            nextBillingDate: sponsorships.nextBillingDate,
            startedAt: sponsorships.startedAt,
            orphanCode: orphans.orphanCode,
            publicAlias: orphans.publicAlias,
            gradeLevel: orphans.gradeLevel,
            progressHighlight: orphans.progressHighlight,
            supportBreakdown: orphans.supportBreakdown,
          })
          .from(sponsorships)
          .innerJoin(orphans, eq(sponsorships.orphanId, orphans.id))
          .where(eq(sponsorships.sponsorUserId, uidUser.id))
          .orderBy(desc(sponsorships.id)),
      ]);

      // Only reveal progress reports for orphans actively sponsored by this user
      const activeOrphanIds = mySponsorships
        .filter((s) => s.status === 'Active')
        .map((s) => s.orphanId);

      const allReports =
        activeOrphanIds.length > 0 ? await db.select().from(orphanProgressReports).orderBy(desc(orphanProgressReports.id)) : [];
      const authorizedReports = allReports.filter((r) => activeOrphanIds.includes(r.orphanId));

      res.json({
        donations: myDonations,
        sponsorships: mySponsorships,
        progressReports: authorizedReports,
      });
    } catch (error) {
      console.error('Donor dashboard error:', error);
      res.status(500).json({ error: 'Unable to load donor dashboard.' });
    }
  });

  app.post('/api/sponsorships', requireAuth, async (req: AuthRequest, res) => {
    const schema = z.object({
      orphanId: z.number().int().positive(),
      frequency: z.enum(['Monthly', 'One-Time']),
      amountPkr: z.number().int().positive(),
      paymentMethod: z.string().trim().min(2).max(80),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid sponsorship details.' });
      return;
    }

    try {
      const targetOrphan = await db.select().from(orphans).where(eq(orphans.id, parsed.data.orphanId));
      if (targetOrphan.length === 0) {
        res.status(404).json({ error: 'Orphan profile not found.' });
        return;
      }

      const nextMonth = new Date();
      nextMonth.setMonth(nextMonth.getMonth() + 1);

      const created = await db
        .insert(sponsorships)
        .values({
          orphanId: parsed.data.orphanId,
          sponsorUserId: req.dbUser!.id,
          sponsorName: req.dbUser!.fullName || req.dbUser!.email,
          sponsorEmail: req.dbUser!.email,
          frequency: parsed.data.frequency,
          amountPkr: parsed.data.amountPkr,
          currency: 'PKR',
          status: 'Pending Verification',
          nextBillingDate: parsed.data.frequency === 'Monthly' ? nextMonth.toISOString().slice(0, 10) : '',
        })
        .returning();

      const receiptNo = `BWF-SPN-${Date.now().toString().slice(-6)}`;
      await db.insert(donations).values({
        receiptNo,
        donorUserId: req.dbUser!.id,
        donorName: req.dbUser!.fullName || req.dbUser!.email,
        donorEmail: req.dbUser!.email,
        region: req.dbUser!.country === 'Pakistan' ? 'Pakistan' : 'International',
        category: 'Sponsorship',
        paymentMethod: parsed.data.paymentMethod,
        amount: parsed.data.amountPkr,
        currency: 'PKR',
        recurring: parsed.data.frequency === 'Monthly',
        paymentStatus: 'Pending Gateway / Desk Verification',
        gatewayReference: `SPN-${created[0].id}`,
        notes: `Orphan Sponsorship (${targetOrphan[0].orphanCode})`,
      });

      await recordAuditLog(
        req.dbUser!,
        'CREATE_SPONSORSHIP_PLEDGE',
        `orphan:${targetOrphan[0].orphanCode}`,
        `${parsed.data.frequency} pledge PKR ${parsed.data.amountPkr}`,
      );

      res.status(201).json({ sponsorship: created[0], receiptNo });
    } catch (error) {
      console.error('Sponsorship creation error:', error);
      res.status(500).json({ error: 'Unable to record sponsorship pledge.' });
    }
  });

  app.patch('/api/sponsorships/:id', requireAuth, async (req: AuthRequest, res) => {
    const id = Number(req.params.id);
    const schema = z.object({ status: z.enum(['Active', 'Paused']) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success || Number.isNaN(id)) {
      res.status(400).json({ error: 'Invalid status update.' });
      return;
    }

    try {
      const existing = await db
        .select()
        .from(sponsorships)
        .where(and(eq(sponsorships.id, id), eq(sponsorships.sponsorUserId, req.dbUser!.id)));
      if (existing.length === 0) {
        res.status(404).json({ error: 'Sponsorship record not found for your account.' });
        return;
      }
      if (existing[0].status === 'Pending Verification') {
        res.status(400).json({ error: 'Sponsorship must be verified before toggling recurring status.' });
        return;
      }
      const updated = await db
        .update(sponsorships)
        .set({ status: parsed.data.status })
        .where(eq(sponsorships.id, id))
        .returning();
      res.json({ sponsorship: updated[0] });
    } catch (error) {
      console.error('Sponsorship update error:', error);
      res.status(500).json({ error: 'Unable to update sponsorship.' });
    }
  });

  // 9. Protected Operational Modules (RBAC Enforced)
  // Student Management System
  app.get('/api/students', requireAuth, requireRoles(['ADMINISTRATOR', 'TEACHER', 'ADMISSION_OFFICER', 'HOSTEL_MANAGER']), async (_req, res) => {
    const rows = await db.select().from(students).orderBy(students.id);
    res.json({ students: rows });
  });

  app.post('/api/students', requireAuth, requireRoles(['ADMINISTRATOR', 'TEACHER', 'ADMISSION_OFFICER']), async (req: AuthRequest, res) => {
    const schema = z.object({
      fullName: z.string().trim().min(2).max(120),
      className: z.string().trim().min(1).max(40),
      section: z.string().trim().min(1).max(30),
      guardianName: z.string().trim().min(2).max(120),
      boardingStatus: z.enum(['Boarder', 'Day Scholar']),
      academicScore: z.string().trim().max(20).optional().default('80%'),
      examSummary: z.string().trim().max(300).optional().default('Enrolled'),
      supportHistory: z.string().trim().max(300).optional().default('Tuition Support'),
      monthlyExpensePkr: z.number().int().min(0).optional().default(12000),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid student record fields.' });
      return;
    }
    const studentCode = `BWF-STU-${Math.floor(200 + Math.random() * 800)}`;
    const inserted = await db
      .insert(students)
      .values({ ...parsed.data, studentCode, isDemo: false })
      .returning();
    await recordAuditLog(req.dbUser!, 'CREATE_STUDENT', studentCode, `Created student ${parsed.data.fullName}`);
    res.status(201).json({ student: inserted[0] });
  });

  app.patch('/api/students/:id', requireAuth, requireRoles(['ADMINISTRATOR', 'TEACHER']), async (req: AuthRequest, res) => {
    const id = Number(req.params.id);
    const schema = z.object({
      enrollmentStatus: z.enum(['Active', 'Graduated', 'Transferred', 'Discharged']).optional(),
      academicScore: z.string().trim().max(20).optional(),
      examSummary: z.string().trim().max(300).optional(),
      dischargeNote: z.string().trim().max(300).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success || Number.isNaN(id)) {
      res.status(400).json({ error: 'Invalid student update.' });
      return;
    }
    const updated = await db.update(students).set(parsed.data).where(eq(students.id, id)).returning();
    if (updated.length === 0) {
      res.status(404).json({ error: 'Student not found.' });
      return;
    }
    await recordAuditLog(req.dbUser!, 'UPDATE_STUDENT', updated[0].studentCode, JSON.stringify(parsed.data));
    res.json({ student: updated[0] });
  });

  // Hostel & Boarding Management
  app.get('/api/hostel', requireAuth, requireRoles(['ADMINISTRATOR', 'HOSTEL_MANAGER']), async (_req, res) => {
    const [rooms, logs] = await Promise.all([
      db.select().from(hostelRooms).orderBy(hostelRooms.id),
      db.select().from(hostelLogs).orderBy(desc(hostelLogs.id)),
    ]);
    res.json({ rooms, logs });
  });

  app.post('/api/hostel/rooms', requireAuth, requireRoles(['ADMINISTRATOR', 'HOSTEL_MANAGER']), async (req: AuthRequest, res) => {
    const schema = z.object({
      roomCode: z.string().trim().min(2).max(30),
      wing: z.string().trim().min(2).max(80),
      capacity: z.number().int().positive().max(30),
      occupiedBeds: z.number().int().min(0).max(30),
      facilities: z.string().trim().min(2).max(300),
      mealPlan: z.string().trim().min(2).max(160),
      monthlyExpensePkr: z.number().int().min(0),
      residentList: z.string().trim().max(300).optional().default(''),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid hostel room payload.' });
      return;
    }
    const inserted = await db.insert(hostelRooms).values(parsed.data).returning();
    await recordAuditLog(req.dbUser!, 'CREATE_HOSTEL_ROOM', parsed.data.roomCode, parsed.data.wing);
    res.status(201).json({ room: inserted[0] });
  });

  app.post('/api/hostel/logs', requireAuth, requireRoles(['ADMINISTRATOR', 'HOSTEL_MANAGER']), async (req: AuthRequest, res) => {
    const schema = z.object({
      studentCode: z.string().trim().min(2).max(40),
      studentName: z.string().trim().min(2).max(120),
      roomCode: z.string().trim().min(2).max(40),
      logType: z.enum(['Attendance', 'Leave Request', 'Maintenance']),
      status: z.string().trim().min(2).max(40),
      details: z.string().trim().min(2).max(300),
      logDate: z.string().trim().min(4).max(30),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid hostel log payload.' });
      return;
    }
    const inserted = await db.insert(hostelLogs).values(parsed.data).returning();
    await recordAuditLog(req.dbUser!, 'CREATE_HOSTEL_LOG', parsed.data.roomCode, `${parsed.data.logType}: ${parsed.data.details}`);
    res.status(201).json({ log: inserted[0] });
  });

  // Medical Management (STRICTLY RESTRICTED TO AUTHORIZED MEDICAL & ADMIN STAFF)
  app.get('/api/medical', requireAuth, requireRoles(['ADMINISTRATOR', 'MEDICAL_STAFF']), async (_req, res) => {
    const rows = await db.select().from(medicalRecords).orderBy(desc(medicalRecords.id));
    res.json({ records: rows });
  });

  app.post('/api/medical', requireAuth, requireRoles(['ADMINISTRATOR', 'MEDICAL_STAFF']), async (req: AuthRequest, res) => {
    const schema = z.object({
      studentCode: z.string().trim().min(2).max(40),
      studentName: z.string().trim().min(2).max(120),
      bloodGroup: z.string().trim().min(1).max(10),
      allergies: z.string().trim().max(200).optional().default('None reported'),
      emergencyContact: z.string().trim().min(3).max(120),
      doctorClinic: z.string().trim().min(2).max(120),
      lastExamDate: z.string().trim().min(4).max(30),
      diagnosisTreatment: z.string().trim().min(2).max(300),
      medications: z.string().trim().max(200).optional().default('None'),
      expensePkr: z.number().int().min(0).optional().default(0),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid medical record payload.' });
      return;
    }
    const inserted = await db.insert(medicalRecords).values(parsed.data).returning();
    await recordAuditLog(req.dbUser!, 'CREATE_MEDICAL_RECORD', parsed.data.studentCode, 'Added confidential medical exam');
    res.status(201).json({ record: inserted[0] });
  });

  // Staff & Faculty Management
  app.get('/api/staff', requireAuth, requireRoles(['ADMINISTRATOR', 'ACCOUNTANT']), async (_req, res) => {
    const rows = await db.select().from(staff).orderBy(staff.id);
    res.json({ staff: rows });
  });

  app.post('/api/staff', requireAuth, requireRoles(['ADMINISTRATOR']), async (req: AuthRequest, res) => {
    const schema = z.object({
      fullName: z.string().trim().min(2).max(120),
      designation: z.string().trim().min(2).max(100),
      department: z.string().trim().min(2).max(100),
      qualification: z.string().trim().min(2).max(120),
      contactEmail: z.string().trim().email(),
      contactPhone: z.string().trim().min(5).max(40),
      joiningDate: z.string().trim().min(4).max(30),
      monthlySalaryPkr: z.number().int().min(0),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid staff member fields.' });
      return;
    }
    const employeeCode = `BWF-EMP-${Math.floor(100 + Math.random() * 900)}`;
    const inserted = await db.insert(staff).values({ ...parsed.data, employeeCode, isDemo: false }).returning();
    await recordAuditLog(req.dbUser!, 'CREATE_STAFF', employeeCode, parsed.data.fullName);
    res.status(201).json({ member: inserted[0] });
  });

  app.patch('/api/staff/:id', requireAuth, requireRoles(['ADMINISTRATOR', 'ACCOUNTANT']), async (req: AuthRequest, res) => {
    const id = Number(req.params.id);
    const schema = z.object({
      employmentStatus: z.enum(['Active', 'On Leave', 'Resigned']).optional(),
      attendanceNote: z.string().trim().max(120).optional(),
      monthlySalaryPkr: z.number().int().min(0).optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success || Number.isNaN(id)) {
      res.status(400).json({ error: 'Invalid staff update.' });
      return;
    }
    const updated = await db.update(staff).set(parsed.data).where(eq(staff.id, id)).returning();
    if (updated.length === 0) {
      res.status(404).json({ error: 'Staff record not found.' });
      return;
    }
    await recordAuditLog(req.dbUser!, 'UPDATE_STAFF', updated[0].employeeCode, JSON.stringify(parsed.data));
    res.json({ member: updated[0] });
  });

  // 10. Admin Panel Routes
  app.get('/api/admin/orphans', requireAuth, requireRoles(['ADMINISTRATOR']), async (_req, res) => {
    const [orphanRows, sponsorshipRows] = await Promise.all([
      db.select().from(orphans).orderBy(orphans.id),
      db.select().from(sponsorships).orderBy(desc(sponsorships.id)),
    ]);
    res.json({ orphans: orphanRows, sponsorships: sponsorshipRows });
  });

  app.post('/api/admin/orphans', requireAuth, requireRoles(['ADMINISTRATOR']), async (req: AuthRequest, res) => {
    const schema = z.object({
      publicAlias: z.string().trim().min(2).max(80),
      fullName: z.string().trim().min(2).max(120),
      dateOfBirth: z.string().trim().min(4).max(30),
      gender: z.enum(['Male', 'Female']),
      gradeLevel: z.string().trim().min(2).max(40),
      guardianSummary: z.string().trim().min(2).max(160),
      monthlyTargetPkr: z.number().int().positive(),
      supportBreakdown: z.string().trim().min(2).max(200),
      progressHighlight: z.string().trim().min(2).max(240),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid orphan registration payload.' });
      return;
    }
    const orphanCode = `BWF-ORP-${Math.floor(100 + Math.random() * 900)}`;
    const inserted = await db.insert(orphans).values({ ...parsed.data, orphanCode, isDemo: false }).returning();
    await recordAuditLog(req.dbUser!, 'REGISTER_ORPHAN', orphanCode, `Registered ${parsed.data.publicAlias}`);
    res.status(201).json({ orphan: inserted[0] });
  });

  app.post('/api/admin/orphans/:id/progress', requireAuth, requireRoles(['ADMINISTRATOR', 'TEACHER']), async (req: AuthRequest, res) => {
    const orphanId = Number(req.params.id);
    const schema = z.object({
      reportPeriod: z.string().trim().min(2).max(60),
      academicNote: z.string().trim().min(2).max(400),
      healthNote: z.string().trim().min(2).max(400),
      welfareNote: z.string().trim().min(2).max(400),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success || Number.isNaN(orphanId)) {
      res.status(400).json({ error: 'Invalid progress report.' });
      return;
    }
    const inserted = await db
      .insert(orphanProgressReports)
      .values({ ...parsed.data, orphanId, createdByUid: req.dbUser!.uid })
      .returning();
    await recordAuditLog(req.dbUser!, 'ADD_ORPHAN_PROGRESS', `orphan:${orphanId}`, parsed.data.reportPeriod);
    res.status(201).json({ report: inserted[0] });
  });

  app.patch('/api/admin/sponsorships/:id', requireAuth, requireRoles(['ADMINISTRATOR', 'ACCOUNTANT']), async (req: AuthRequest, res) => {
    const id = Number(req.params.id);
    const schema = z.object({ status: z.enum(['Active', 'Paused', 'Completed', 'Pending Verification']) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success || Number.isNaN(id)) {
      res.status(400).json({ error: 'Invalid sponsorship status.' });
      return;
    }
    const updated = await db.update(sponsorships).set({ status: parsed.data.status }).where(eq(sponsorships.id, id)).returning();
    if (updated.length === 0) {
      res.status(404).json({ error: 'Sponsorship not found.' });
      return;
    }
    if (parsed.data.status === 'Active') {
      await db.update(orphans).set({ status: 'Sponsored' }).where(eq(orphans.id, updated[0].orphanId));
    }
    await recordAuditLog(req.dbUser!, 'VERIFY_SPONSORSHIP', `sponsorship:${id}`, `Status -> ${parsed.data.status}`);
    res.json({ sponsorship: updated[0] });
  });

  app.get('/api/admin/admissions', requireAuth, requireRoles(['ADMINISTRATOR', 'ADMISSION_OFFICER']), async (_req, res) => {
    const rows = await db.select().from(admissions).orderBy(desc(admissions.id));
    res.json({ admissions: rows });
  });

  app.patch('/api/admin/admissions/:id', requireAuth, requireRoles(['ADMINISTRATOR', 'ADMISSION_OFFICER']), async (req: AuthRequest, res) => {
    const id = Number(req.params.id);
    const schema = z.object({
      status: z.enum(['Pending', 'Waitlisted', 'Approved', 'Rejected']),
      reviewerNotes: z.string().trim().max(400),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success || Number.isNaN(id)) {
      res.status(400).json({ error: 'Invalid admission decision.' });
      return;
    }
    const updated = await db
      .update(admissions)
      .set({ status: parsed.data.status, reviewerNotes: parsed.data.reviewerNotes })
      .where(eq(admissions.id, id))
      .returning();
    if (updated.length === 0) {
      res.status(404).json({ error: 'Application not found.' });
      return;
    }
    await recordAuditLog(req.dbUser!, 'REVIEW_ADMISSION', updated[0].trackingNo, `${parsed.data.status}: ${parsed.data.reviewerNotes}`);
    res.json({ application: updated[0] });
  });

  app.get('/api/admin/donations', requireAuth, requireRoles(['ADMINISTRATOR', 'ACCOUNTANT']), async (_req, res) => {
    const rows = await db.select().from(donations).orderBy(desc(donations.id));
    res.json({ donations: rows });
  });

  app.patch('/api/admin/donations/:id', requireAuth, requireRoles(['ADMINISTRATOR', 'ACCOUNTANT']), async (req: AuthRequest, res) => {
    const id = Number(req.params.id);
    const schema = z.object({ paymentStatus: z.string().trim().min(2).max(80) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success || Number.isNaN(id)) {
      res.status(400).json({ error: 'Invalid payment status.' });
      return;
    }
    const updated = await db.update(donations).set({ paymentStatus: parsed.data.paymentStatus }).where(eq(donations.id, id)).returning();
    if (updated.length === 0) {
      res.status(404).json({ error: 'Donation record not found.' });
      return;
    }
    await recordAuditLog(req.dbUser!, 'UPDATE_DONATION_STATUS', updated[0].receiptNo, parsed.data.paymentStatus);
    res.json({ donation: updated[0] });
  });

  app.post('/api/admin/gallery', requireAuth, requireRoles(['ADMINISTRATOR']), async (req: AuthRequest, res) => {
    const schema = z.object({
      mediaType: z.enum(['photo', 'video']),
      album: z.string().trim().min(2).max(80),
      title: z.string().trim().min(2).max(120),
      caption: z.string().trim().min(2).max(300),
      mediaUrl: z.string().trim().min(2).max(300),
      eventDate: z.string().trim().min(4).max(30),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid gallery item.' });
      return;
    }
    const inserted = await db.insert(galleryItems).values(parsed.data).returning();
    await recordAuditLog(req.dbUser!, 'ADD_GALLERY_ITEM', parsed.data.album, parsed.data.title);
    res.status(201).json({ item: inserted[0] });
  });

  app.delete('/api/admin/gallery/:id', requireAuth, requireRoles(['ADMINISTRATOR']), async (req: AuthRequest, res) => {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      res.status(400).json({ error: 'Invalid ID.' });
      return;
    }
    await db.delete(galleryItems).where(eq(galleryItems.id, id));
    await recordAuditLog(req.dbUser!, 'DELETE_GALLERY_ITEM', `gallery:${id}`, 'Removed gallery item');
    res.json({ ok: true });
  });

  app.post('/api/admin/news', requireAuth, requireRoles(['ADMINISTRATOR']), async (req: AuthRequest, res) => {
    const schema = z.object({
      itemType: z.enum(['news', 'upcoming_event', 'event_report', 'press_release']),
      title: z.string().trim().min(2).max(160),
      summary: z.string().trim().min(5).max(800),
      eventDate: z.string().trim().min(4).max(30),
      location: z.string().trim().max(120).optional().default(''),
      imageUrl: z.string().trim().max(300).optional().default(''),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid news or event entry.' });
      return;
    }
    const inserted = await db.insert(newsEvents).values(parsed.data).returning();
    await recordAuditLog(req.dbUser!, 'PUBLISH_NEWS_EVENT', parsed.data.itemType, parsed.data.title);
    res.status(201).json({ item: inserted[0] });
  });

  app.delete('/api/admin/news/:id', requireAuth, requireRoles(['ADMINISTRATOR']), async (req: AuthRequest, res) => {
    const id = Number(req.params.id);
    if (Number.isNaN(id)) {
      res.status(400).json({ error: 'Invalid ID.' });
      return;
    }
    await db.delete(newsEvents).where(eq(newsEvents.id, id));
    await recordAuditLog(req.dbUser!, 'DELETE_NEWS_EVENT', `news:${id}`, 'Removed news item');
    res.json({ ok: true });
  });

  app.post('/api/admin/cms', requireAuth, requireRoles(['ADMINISTRATOR']), async (req: AuthRequest, res) => {
    const schema = z.object({
      sectionType: z.enum(['activity', 'facility', 'future_plan', 'success_story', 'report']),
      category: z.string().trim().min(2).max(80),
      title: z.string().trim().min(2).max(160),
      summary: z.string().trim().min(5).max(800),
      metricOrDate: z.string().trim().max(80).optional().default(''),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid content payload.' });
      return;
    }
    const inserted = await db.insert(cmsContent).values({ ...parsed.data, isDemo: false }).returning();
    await recordAuditLog(req.dbUser!, 'ADD_CMS_CONTENT', parsed.data.sectionType, parsed.data.title);
    res.status(201).json({ item: inserted[0] });
  });

  app.get('/api/admin/contact', requireAuth, requireRoles(['ADMINISTRATOR']), async (_req, res) => {
    const rows = await db.select().from(contactMessages).orderBy(desc(contactMessages.id));
    res.json({ messages: rows });
  });

  app.patch('/api/admin/contact/:id', requireAuth, requireRoles(['ADMINISTRATOR']), async (req: AuthRequest, res) => {
    const id = Number(req.params.id);
    const schema = z.object({ status: z.enum(['Received', 'In Review', 'Resolved']) });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success || Number.isNaN(id)) {
      res.status(400).json({ error: 'Invalid contact status.' });
      return;
    }
    const updated = await db
      .update(contactMessages)
      .set({ status: parsed.data.status })
      .where(eq(contactMessages.id, id))
      .returning();
    res.json({ message: updated[0] });
  });

  app.get('/api/admin/users', requireAuth, requireRoles(['ADMINISTRATOR']), async (_req, res) => {
    const rows = await db.select().from(users).orderBy(users.id);
    res.json({ users: rows, availableRoles: ALL_ROLES });
  });

  app.patch('/api/admin/users/:id', requireAuth, requireRoles(['ADMINISTRATOR']), async (req: AuthRequest, res) => {
    const id = Number(req.params.id);
    const schema = z.object({
      role: z.enum(ALL_ROLES as [StaffRole, ...StaffRole[]]).optional(),
      isActive: z.boolean().optional(),
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success || Number.isNaN(id)) {
      res.status(400).json({ error: 'Invalid role update.' });
      return;
    }
    if (parsed.data.role === 'SUPER_ADMIN' && req.dbUser!.role !== 'SUPER_ADMIN') {
      res.status(403).json({ error: 'Only Super Admin can assign the SUPER_ADMIN role.' });
      return;
    }
    const updated = await db
      .update(users)
      .set({ ...parsed.data, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    if (updated.length === 0) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    await recordAuditLog(req.dbUser!, 'UPDATE_USER_RBAC', updated[0].email, JSON.stringify(parsed.data));
    res.json({ user: updated[0] });
  });

  app.get('/api/admin/audit-logs', requireAuth, requireRoles(['ADMINISTRATOR']), async (_req, res) => {
    const rows = await db.select().from(auditLogs).orderBy(desc(auditLogs.id)).limit(100);
    res.json({ logs: rows });
  });

  // Vite Dev Middleware or Static Production Serve
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const port = Number(process.env.PORT || 3000);
  app.listen(port, '0.0.0.0', () => {
    console.log(`Baqitullah Welfare Foundation server running on http://0.0.0.0:${port}`);
  });
}

startServer();
