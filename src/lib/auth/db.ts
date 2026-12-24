/**
 * Database client for RevampIT unified auth
 *
 * Barrel re-export from focused modules.
 * All existing imports from '@/lib/auth/db' continue to work unchanged.
 *
 * New code should prefer Drizzle ORM via '@/db' for type-safe queries.
 * These legacy helpers remain for callers not yet migrated.
 */

// Connection layer
export { getPool, query } from './db-connection';

// User & profile queries
export type { DbUser, DbUserProfile, DbDonation } from './db-users';
export { getUserByEmail, getUserById, createUser, getOrCreateProfile } from './db-users';

// Workshop queries
export type { DbWorkshop, DbWorkshopRegistration } from './db-workshops';
// Service queries
export type { DbServiceAppointment } from './db-services';
// Verification & password reset
export type { DbVerificationToken, DbPasswordResetToken } from './db-verification';
export {
  createVerificationCode,
  verifyEmailCode,
  createPasswordResetToken,
} from './db-verification';

// Roles, permissions, preferences, segments
export type {
  DbUserRole,
  DbPermission,
  DbRolePermission,
  DbCustomerPreference,
  DbCustomerSegment,
  DbUserSegment,
} from './db-roles';
