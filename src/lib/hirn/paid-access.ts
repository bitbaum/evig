/**
 * Who may run paid Hirn models on our keys.
 *
 * Paying subscriber: Verein member whose `member_paid_until` is still in the
 * future. evig has no separate AI subscription product, so that membership
 * payment is the producer. Signed-out callers (share viewers) are never payers.
 */

import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { users } from '@/db/schema';

export {
  freeFallbackModel,
  isFreeRoutedModel,
  isPaidHirnLink,
  paidFlagForModel,
  restrictChainForCaller,
} from './model-cost';

export async function callerMayUsePaidHirn(userId?: string): Promise<boolean> {
  if (!userId) return false;

  const [row] = await db
    .select({
      isMember: users.isMember,
      memberPaidUntil: users.memberPaidUntil,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);

  if (!row?.isMember || !row.memberPaidUntil) return false;
  return new Date(row.memberPaidUntil).getTime() > Date.now();
}
