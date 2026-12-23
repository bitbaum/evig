/**
 * One trust state per listing. A machine is either checked by evig or it is
 * not. Never both.
 */

export type ListingTrustState = 'checked' | 'unchecked' | 'community';

export function listingTrustState(listing: {
  is_revampit: boolean;
  verified_at?: string | null;
}): ListingTrustState {
  if (!listing.is_revampit) return 'community';
  return listing.verified_at ? 'checked' : 'unchecked';
}
