/**
 * @vitest-environment node
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

/**
 * Nobody's account name reaches another person through the marketplace.
 *
 * `users.name` comes from sign-in: Google and the like hand over the full legal
 * name. For months `/marketplace` printed it for every seller who had not typed
 * a display name, and sent it in the page data, the structured data, the search
 * index and the JSON of `/api/listings` even where no page printed it. Each of
 * those places had its own `display_name || name`.
 *
 * The rule now lives in `src/lib/public-name.ts`. Fixing the places fixes the
 * places; this file is what stops the next one, which will be written by
 * copying a query that still joins `users`. It reads every file that serves
 * the marketplace, profiles, reviews and marketplace conversations, and counts
 * the reads of the account name. A file may read it only where it is listed
 * below with the reason, and only that many times.
 */

const ROOT = process.cwd();

/** Folders and files that answer somebody other than the account's owner. */
const SURFACES = [
  'src/lib/marketplace',
  'src/lib/seo',
  'src/lib/search',
  'src/lib/services/profile-service.ts',
  'src/lib/services/seller-service.ts',
  'src/lib/public-name.ts',
  'src/lib/public-name-sql.ts',
  'src/app/api/listings',
  'src/app/api/marketplace',
  'src/app/api/search',
  'src/app/api/sellers',
  'src/app/api/members',
  'src/app/api/profiles',
  'src/app/api/reviews',
  'src/app/api/user/reviews',
  'src/app/api/messages',
  'src/app/api/payments/escrow',
  'src/app/[locale]/marketplace',
  'src/app/[locale]/sellers',
  'src/app/[locale]/members',
  'src/app/dashboard/favorites',
  'src/app/dashboard/orders',
  'src/components/marketplace',
  'src/components/marketplace-sell',
  'src/components/profile',
  'src/hooks/useMarketplaceListings.ts',
  'src/hooks/useCheckout.ts',
  'src/hooks/useOrderDetail.ts',
  'src/hooks/useSellerLabel.ts',
  'scripts/reindex-listings.ts',
];

/**
 * The reads that are right, each with who receives the name. Anything not
 * listed here must read `user_profiles.display_name` through `lib/public-name`
 * (or `chosenPublicNameOf` in SQL) instead.
 */
const ACCOUNT_NAME_READS: Record<string, { reads: number; why: string }> = {
  'src/app/api/listings/route.ts': {
    reads: 1,
    why: 'greets the seller in the confirmation email sent to the seller',
  },
  'src/app/api/listings/[id]/contact/route.ts': {
    reads: 2,
    why: 'the email to the seller: greets the seller, and names the buyer who wrote',
  },
  'src/app/api/listings/[id]/questions/route.ts': {
    reads: 2,
    why: 'the email to the seller: greets the seller, and names the asker',
  },
  'src/app/api/marketplace/orders/route.ts': {
    reads: 5,
    why: 'emails each party under their own name; the seller learns the buyer (hand-over)',
  },
  'src/app/api/marketplace/orders/[id]/route.ts': {
    reads: 2,
    why: "each party's own name, and the buyer's to the seller for the hand-over",
  },
  'src/app/api/marketplace/orders/[id]/confirm-receipt/route.ts': {
    reads: 2,
    why: 'greets each party in the email sent to that party',
  },
  'src/app/api/marketplace/orders/[id]/review/route.ts': {
    reads: 1,
    why: 'greets the seller in the email sent to the seller',
  },
  'src/app/api/messages/route.ts': {
    reads: 4,
    why: 'conversations that are not marketplace ones (appointments, IT help, staff)',
  },
  'src/app/api/messages/[conversationId]/route.ts': {
    reads: 1,
    why: 'conversations that are not marketplace ones',
  },
  'src/app/api/messages/conversations/route.ts': {
    reads: 2,
    why: 'conversations that are not marketplace ones',
  },
  'src/app/api/payments/escrow/[id]/route.ts': {
    reads: 4,
    why: 'the seller and finance staff see the seller; the seller sees the buyer (each read once more in GROUP BY)',
  },
  'src/lib/marketplace/publish-revampit-listing.ts': {
    reads: 0,
    why: 'writes the shop account, never reads a person',
  },
};

/** A read of the account name: the Drizzle column, a SQL alias of users, the session. */
const ACCOUNT_NAME = /\busers\.name\b|\b(?:u|u1|u2|bu|su|ou|b|s)\.name\b|\bsession\.user\.name\b/g;

/** Field names the public shapes used to carry. */
const RETIRED_FIELDS = /\b(?:seller_name|account_name|user_name)\b/;

function files(path: string): string[] {
  const full = join(ROOT, path);
  if (!statSync(full).isDirectory()) return [full];
  return readdirSync(full).flatMap((entry) => {
    if (entry === '__tests__') return [];
    const child = join(path, entry);
    if (statSync(join(ROOT, child)).isDirectory()) return files(child);
    return /\.(ts|tsx)$/.test(entry) && !/\.test\.tsx?$/.test(entry) ? [join(ROOT, child)] : [];
  });
}

/** Source without comments, so prose that explains the rule does not trip it. */
function code(file: string): string {
  return readFileSync(file, 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .split('\n')
    .map((line) => line.replace(/(^|\s)\/\/.*$/, ''))
    .join('\n');
}

const surface = SURFACES.flatMap(files).map((file) => relative(ROOT, file));

describe('the account name stays with its owner', () => {
  it('finds the public surface (guards against an empty, always-green sweep)', () => {
    expect(surface.length).toBeGreaterThan(60);
    expect(surface).toContain('src/lib/marketplace/browse-listings.ts');
    expect(surface).toContain('src/components/marketplace/ListingCard.tsx');
    expect(surface).toContain('src/app/api/listings/route.ts');
  });

  it('can fail: it sees a read of the account name', () => {
    expect('seller_name: users.name,'.match(ACCOUNT_NAME)).toHaveLength(1);
    expect('sql`su.name`'.match(ACCOUNT_NAME)).toHaveLength(1);
    expect('seller_name: session.user.name || null'.match(ACCOUNT_NAME)).toHaveLength(1);
    expect('userProfiles.displayName'.match(ACCOUNT_NAME)).toBeNull();
  });

  it.each(surface)('%s reads the account name only where the list says so', (file) => {
    const reads = code(join(ROOT, file)).match(ACCOUNT_NAME)?.length ?? 0;
    const allowed = ACCOUNT_NAME_READS[file]?.reads ?? 0;
    expect(
      reads,
      `${file} reads the account name ${reads} time(s), ${allowed} allowed. ` +
        'What others see of a person comes from src/lib/public-name.ts.',
    ).toBe(allowed);
  });

  it.each(surface.filter((file) => !file.startsWith('src/app/api/payments/')))(
    '%s carries no retired name field',
    (file) => {
      expect(code(join(ROOT, file))).not.toMatch(RETIRED_FIELDS);
    },
  );

  it('every listed exception is a file of the surface', () => {
    expect(Object.keys(ACCOUNT_NAME_READS).filter((file) => !surface.includes(file))).toEqual([]);
  });
});
