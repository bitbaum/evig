/**
 * The name of a person on anything somebody else can read.
 *
 * `users.name` is the ACCOUNT name. It comes from sign-in: Google and the like
 * hand over the full legal name, and nobody chose to publish that. The name a
 * person did choose is `user_profiles.display_name`, typed by them into a form
 * that starts empty. This file is the one place that turns that into what the
 * public sees, so a page, an API answer, structured data, the search index and
 * an email cannot each decide differently.
 *
 * The rule:
 *   - evig's own shop stock (`listings.is_revampit`) is sold by the organisation;
 *   - otherwise the name the person chose;
 *   - otherwise `null`, and the reader shows a neutral label in its own
 *     language (`marketplace.listing.privateSeller`, `sellers.memberFallback`).
 *
 * The account name is not an input here on purpose: a public query has no
 * reason to select it, and `src/lib/__tests__/public-name-guard.test.ts` fails
 * when one does.
 */
import { ORG } from '@/config/org';

/** The name a person chose to be seen under, or `null` when they chose none. */
export function chosenPublicName(displayName: string | null | undefined): string | null {
  const name = displayName?.trim();
  return name ? name : null;
}

export interface PublicSellerSource {
  /** `user_profiles.display_name` of the seller. */
  displayName: string | null | undefined;
  /** `listings.is_revampit`: evig's own stock, sold by the organisation. */
  isShop?: boolean | null;
}

/** Who sells a listing, as the public may know it. `null` = show the neutral label. */
export function publicSellerName({ displayName, isShop }: PublicSellerSource): string | null {
  if (isShop) return ORG.name;
  return chosenPublicName(displayName);
}
