/**
 * The system account that owns evig's own shop listings (`is_revampit`).
 *
 * Nobody logs in to it. Its address is only the account's key in the database,
 * from before evig spun off: the mailbox belongs to Revamp-IT. Mail about
 * evig's shop must therefore go to evig, see `deliverableAddress`.
 */
import { CONTACT, ORG } from '@/config/org';

export const SHOP_SELLER = {
  accountEmail: 'shop@revamp-it.ch',
  name: ORG.name,
} as const;

/** Where mail for this account goes: evig's mailbox for the shop, else unchanged. */
export function deliverableAddress(email: string): string {
  return email.trim().toLowerCase() === SHOP_SELLER.accountEmail ? CONTACT.email : email;
}
