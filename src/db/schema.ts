import { boolean, integer, pgTable, serial, text, timestamp } from 'drizzle-orm/pg-core';

export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  email: text('email').notNull(),
  fullName: text('full_name').notNull().default(''),
  phone: text('phone').notNull().default(''),
  country: text('country').notNull().default('Pakistan'),
  role: text('role').notNull().default('DONOR'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const orphans = pgTable('orphans', {
  id: serial('id').primaryKey(),
  orphanCode: text('orphan_code').notNull().unique(),
  publicAlias: text('public_alias').notNull(),
  fullName: text('full_name').notNull(),
  dateOfBirth: text('date_of_birth').notNull(),
  gender: text('gender').notNull(),
  gradeLevel: text('grade_level').notNull(),
  guardianSummary: text('guardian_summary').notNull(),
  monthlyTargetPkr: integer('monthly_target_pkr').notNull().default(15000),
  supportBreakdown: text('support_breakdown').notNull().default('Education, Meals, Clothing & Boarding'),
  status: text('status').notNull().default('Available'),
  medicalSummaryPublic: text('medical_summary_public').notNull().default('Routine wellness checkups up to date'),
  progressHighlight: text('progress_highlight').notNull().default('Active in primary academic curriculum'),
  isDemo: boolean('is_demo').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow(),
});

export const sponsorships = pgTable('sponsorships', {
  id: serial('id').primaryKey(),
  orphanId: integer('orphan_id')
    .references(() => orphans.id, { onDelete: 'cascade' })
    .notNull(),
  sponsorUserId: integer('sponsor_user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull(),
  sponsorName: text('sponsor_name').notNull(),
  sponsorEmail: text('sponsor_email').notNull(),
  frequency: text('frequency').notNull().default('Monthly'),
  amountPkr: integer('amount_pkr').notNull(),
  currency: text('currency').notNull().default('PKR'),
  status: text('status').notNull().default('Pending Verification'),
  nextBillingDate: text('next_billing_date').notNull().default(''),
  startedAt: timestamp('started_at').defaultNow(),
});

export const orphanProgressReports = pgTable('orphan_progress_reports', {
  id: serial('id').primaryKey(),
  orphanId: integer('orphan_id')
    .references(() => orphans.id, { onDelete: 'cascade' })
    .notNull(),
  reportPeriod: text('report_period').notNull(),
  academicNote: text('academic_note').notNull(),
  healthNote: text('health_note').notNull(),
  welfareNote: text('welfare_note').notNull(),
  createdByUid: text('created_by_uid').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const donations = pgTable('donations', {
  id: serial('id').primaryKey(),
  receiptNo: text('receipt_no').notNull().unique(),
  donorUserId: integer('donor_user_id').references(() => users.id, { onDelete: 'set null' }),
  donorName: text('donor_name').notNull(),
  donorEmail: text('donor_email').notNull(),
  donorPhone: text('donor_phone').notNull().default(''),
  region: text('region').notNull().default('Pakistan'),
  category: text('category').notNull(),
  paymentMethod: text('payment_method').notNull(),
  amount: integer('amount').notNull(),
  currency: text('currency').notNull().default('PKR'),
  recurring: boolean('recurring').notNull().default(false),
  paymentStatus: text('payment_status').notNull().default('Pending Gateway Verification'),
  gatewayReference: text('gateway_reference').notNull().default(''),
  notes: text('notes').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow(),
});

export const admissions = pgTable('admissions', {
  id: serial('id').primaryKey(),
  trackingNo: text('tracking_no').notNull().unique(),
  studentName: text('student_name').notNull(),
  dateOfBirth: text('date_of_birth').notNull(),
  gender: text('gender').notNull(),
  applyingClass: text('applying_class').notNull(),
  guardianName: text('guardian_name').notNull(),
  guardianRelation: text('guardian_relation').notNull(),
  guardianPhone: text('guardian_phone').notNull(),
  guardianEmail: text('guardian_email').notNull().default(''),
  address: text('address').notNull(),
  welfareCategory: text('welfare_category').notNull().default('Orphan / Deserving'),
  boardingRequired: boolean('boarding_required').notNull().default(false),
  photoFileName: text('photo_file_name').notNull().default(''),
  photoDataUrl: text('photo_data_url').notNull().default(''),
  documentFileName: text('document_file_name').notNull().default(''),
  documentDataUrl: text('document_data_url').notNull().default(''),
  status: text('status').notNull().default('Pending'),
  reviewerNotes: text('reviewer_notes').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow(),
});

export const students = pgTable('students', {
  id: serial('id').primaryKey(),
  studentCode: text('student_code').notNull().unique(),
  fullName: text('full_name').notNull(),
  className: text('class_name').notNull(),
  section: text('section').notNull(),
  guardianName: text('guardian_name').notNull(),
  boardingStatus: text('boarding_status').notNull().default('Boarder'),
  enrollmentStatus: text('enrollment_status').notNull().default('Active'),
  academicScore: text('academic_score').notNull().default('88%'),
  examSummary: text('exam_summary').notNull().default('Term 1 Passed with Distinction'),
  supportHistory: text('support_history').notNull().default('Full Tuition, Books & Uniform Support'),
  monthlyExpensePkr: integer('monthly_expense_pkr').notNull().default(14500),
  dischargeNote: text('discharge_note').notNull().default(''),
  isDemo: boolean('is_demo').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow(),
});

export const hostelRooms = pgTable('hostel_rooms', {
  id: serial('id').primaryKey(),
  roomCode: text('room_code').notNull().unique(),
  wing: text('wing').notNull(),
  capacity: integer('capacity').notNull(),
  occupiedBeds: integer('occupied_beds').notNull(),
  facilities: text('facilities').notNull(),
  mealPlan: text('meal_plan').notNull().default('3 Daily Meals + Study Refreshments'),
  maintenanceStatus: text('maintenance_status').notNull().default('Operational'),
  monthlyExpensePkr: integer('monthly_expense_pkr').notNull().default(32000),
  residentList: text('resident_list').notNull().default(''),
});

export const hostelLogs = pgTable('hostel_logs', {
  id: serial('id').primaryKey(),
  studentCode: text('student_code').notNull(),
  studentName: text('student_name').notNull(),
  roomCode: text('room_code').notNull(),
  logType: text('log_type').notNull(),
  status: text('status').notNull(),
  details: text('details').notNull(),
  logDate: text('log_date').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const medicalRecords = pgTable('medical_records', {
  id: serial('id').primaryKey(),
  studentCode: text('student_code').notNull(),
  studentName: text('student_name').notNull(),
  bloodGroup: text('blood_group').notNull(),
  allergies: text('allergies').notNull().default('None reported'),
  emergencyContact: text('emergency_contact').notNull(),
  doctorClinic: text('doctor_clinic').notNull(),
  lastExamDate: text('last_exam_date').notNull(),
  diagnosisTreatment: text('diagnosis_treatment').notNull(),
  medications: text('medications').notNull(),
  expensePkr: integer('expense_pkr').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow(),
});

export const staff = pgTable('staff', {
  id: serial('id').primaryKey(),
  employeeCode: text('employee_code').notNull().unique(),
  fullName: text('full_name').notNull(),
  designation: text('designation').notNull(),
  department: text('department').notNull(),
  qualification: text('qualification').notNull(),
  contactEmail: text('contact_email').notNull(),
  contactPhone: text('contact_phone').notNull(),
  joiningDate: text('joining_date').notNull(),
  employmentStatus: text('employment_status').notNull().default('Active'),
  attendanceNote: text('attendance_note').notNull().default('98% Attendance'),
  monthlySalaryPkr: integer('monthly_salary_pkr').notNull().default(55000),
  isDemo: boolean('is_demo').notNull().default(true),
});

export const governanceMembers = pgTable('governance_members', {
  id: serial('id').primaryKey(),
  fullName: text('full_name').notNull(),
  bodyGroup: text('body_group').notNull(),
  title: text('title').notNull(),
  tenure: text('tenure').notNull(),
  bio: text('bio').notNull(),
});

export const governanceMeetings = pgTable('governance_meetings', {
  id: serial('id').primaryKey(),
  title: text('title').notNull(),
  meetingDate: text('meeting_date').notNull(),
  bodyGroup: text('body_group').notNull(),
  status: text('status').notNull().default('Scheduled'),
  summary: text('summary').notNull(),
  policyDocName: text('policy_doc_name').notNull().default(''),
});

export const cmsContent = pgTable('cms_content', {
  id: serial('id').primaryKey(),
  sectionType: text('section_type').notNull(),
  category: text('category').notNull(),
  title: text('title').notNull(),
  summary: text('summary').notNull(),
  metricOrDate: text('metric_or_date').notNull().default(''),
  imageUrl: text('image_url').notNull().default(''),
  documentUrl: text('document_url').notNull().default(''),
  isDemo: boolean('is_demo').notNull().default(true),
});

export const galleryItems = pgTable('gallery_items', {
  id: serial('id').primaryKey(),
  mediaType: text('media_type').notNull().default('photo'),
  album: text('album').notNull(),
  title: text('title').notNull(),
  caption: text('caption').notNull(),
  mediaUrl: text('media_url').notNull(),
  eventDate: text('event_date').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const newsEvents = pgTable('news_events', {
  id: serial('id').primaryKey(),
  itemType: text('item_type').notNull(),
  title: text('title').notNull(),
  summary: text('summary').notNull(),
  eventDate: text('event_date').notNull(),
  location: text('location').notNull().default(''),
  imageUrl: text('image_url').notNull().default(''),
  createdAt: timestamp('created_at').defaultNow(),
});

export const contactMessages = pgTable('contact_messages', {
  id: serial('id').primaryKey(),
  submissionType: text('submission_type').notNull(),
  senderName: text('sender_name').notNull(),
  senderEmail: text('sender_email').notNull(),
  senderPhone: text('sender_phone').notNull().default(''),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  status: text('status').notNull().default('Received'),
  createdAt: timestamp('created_at').defaultNow(),
});

export const auditLogs = pgTable('audit_logs', {
  id: serial('id').primaryKey(),
  actorUid: text('actor_uid').notNull(),
  actorEmail: text('actor_email').notNull(),
  actorRole: text('actor_role').notNull(),
  action: text('action').notNull(),
  targetEntity: text('target_entity').notNull(),
  details: text('details').notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});
