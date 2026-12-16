import type { Request, Response, NextFunction } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { eq } from 'drizzle-orm';
import { adminAuth } from '../lib/firebase-admin.ts';
import { db } from '../db/index.ts';
import { auditLogs, users } from '../db/schema.ts';

export type StaffRole =
  | 'SUPER_ADMIN'
  | 'ADMINISTRATOR'
  | 'ACCOUNTANT'
  | 'ADMISSION_OFFICER'
  | 'TEACHER'
  | 'MEDICAL_STAFF'
  | 'HOSTEL_MANAGER'
  | 'DONOR';

export const ALL_ROLES: StaffRole[] = [
  'SUPER_ADMIN',
  'ADMINISTRATOR',
  'ACCOUNTANT',
  'ADMISSION_OFFICER',
  'TEACHER',
  'MEDICAL_STAFF',
  'HOSTEL_MANAGER',
  'DONOR',
];

const INITIAL_SUPER_ADMIN_EMAIL = 'mdanish123abc@gmail.com';

export interface DbUser {
  id: number;
  uid: string;
  email: string;
  fullName: string;
  phone: string;
  country: string;
  role: string;
  isActive: boolean;
}

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  dbUser?: DbUser;
}

export async function syncFirebaseUser(decoded: DecodedIdToken): Promise<DbUser> {
  const email = decoded.email ?? '';
  const defaultRole: StaffRole =
    email.toLowerCase() === INITIAL_SUPER_ADMIN_EMAIL.toLowerCase() ? 'SUPER_ADMIN' : 'DONOR';

  try {
    const existing = await db.select().from(users).where(eq(users.uid, decoded.uid));
    if (existing.length > 0) {
      const current = existing[0];
      const nextRole =
        email.toLowerCase() === INITIAL_SUPER_ADMIN_EMAIL.toLowerCase() && current.role === 'DONOR'
          ? 'SUPER_ADMIN'
          : current.role;
      const updated = await db
        .update(users)
        .set({
          email: email || current.email,
          fullName: current.fullName || decoded.name || email.split('@')[0] || 'Foundation Member',
          role: nextRole,
          updatedAt: new Date(),
        })
        .where(eq(users.uid, decoded.uid))
        .returning();
      return updated[0];
    }

    const inserted = await db
      .insert(users)
      .values({
        uid: decoded.uid,
        email,
        fullName: decoded.name || email.split('@')[0] || 'Foundation Member',
        role: defaultRole,
      })
      .onConflictDoUpdate({
        target: users.uid,
        set: { email, updatedAt: new Date() },
      })
      .returning();
    return inserted[0];
  } catch (error) {
    console.error('Database user sync failed:', error);
    throw new Error('Failed to synchronize user account.', { cause: error });
  }
}

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required. Please sign in.' });
    return;
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    res.status(401).json({ error: 'Authentication required. Empty token.' });
    return;
  }

  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.user = decoded;
    req.dbUser = await syncFirebaseUser(decoded);
    if (!req.dbUser.isActive) {
      res.status(403).json({ error: 'Your account is currently deactivated.' });
      return;
    }
    next();
  } catch (error) {
    console.error('Error verifying Firebase ID token:', error);
    res.status(401).json({ error: 'Invalid or expired authentication token.' });
  }
};

export const optionalAuth = async (
  req: AuthRequest,
  _res: Response,
  next: NextFunction,
): Promise<void> => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.slice('Bearer '.length).trim();
    if (token) {
      try {
        const decoded = await adminAuth.verifyIdToken(token);
        req.user = decoded;
        req.dbUser = await syncFirebaseUser(decoded);
      } catch {
        // Proceed unauthenticated for public endpoints
      }
    }
  }
  next();
};

export function requireRoles(allowedRoles: StaffRole[]) {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.dbUser) {
      res.status(401).json({ error: 'Authentication required.' });
      return;
    }
    const userRole = req.dbUser.role as StaffRole;
    if (userRole === 'SUPER_ADMIN' || allowedRoles.includes(userRole)) {
      next();
      return;
    }
    res.status(403).json({
      error: `Access denied. Required role: ${allowedRoles.join(', ')}. Your role: ${userRole}.`,
    });
  };
}

export async function recordAuditLog(
  dbUser: DbUser,
  action: string,
  targetEntity: string,
  details: string,
): Promise<void> {
  try {
    await db.insert(auditLogs).values({
      actorUid: dbUser.uid,
      actorEmail: dbUser.email,
      actorRole: dbUser.role,
      action,
      targetEntity,
      details,
    });
  } catch (err) {
    console.error('Audit log insert failed:', err);
  }
}
