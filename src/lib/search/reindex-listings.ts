/**
 * Rebuild the listings search index from the database.
 *
 * Runs once at every server start (`src/instrumentation.ts`), which makes a
 * deploy the reindex: documents written by an older release are deleted and
 * every active listing is written again in today's shape. That is how the
 * seller names an earlier release indexed leave the index, with no command
 * for anybody to remember. It also sets the index up, so search works on a
 * fresh Meilisearch.
 *
 * Never throws: search falls back to SQL when the index is not there.
 */
import { asc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { listings, listingSpecs, sellerProfiles } from '@/db/schema';
import { LISTING_STATUS } from '@/config/marketplace';
import { buildMeiliSpecs, listingThumbnailSubquery } from '@/lib/marketplace/listing-helpers';
import { logger } from '@/lib/logger';
import {
  configureListingsIndex,
  isMeilisearchAvailable,
  replaceAllListings,
  type MeilisearchDocument,
} from './meilisearch';

/** Every active listing as a search document: no seller name, see PUBLIC_LISTING_FIELDS. */
export async function activeListingDocuments(): Promise<MeilisearchDocument[]> {
  const rows = await db
    .select({
      id: listings.id,
      title: listings.title,
      description: listings.description,
      brand: listings.brand,
      model: listings.model,
      category: listings.category,
      condition: listings.condition,
      price_chf: listings.priceChf,
      delivery_options: listings.deliveryOptions,
      payment_mode: listings.paymentMode,
      status: listings.status,
      is_revampit: listings.isRevampit,
      pickup_location: listings.pickupLocation,
      view_count: listings.viewCount,
      favorite_count: listings.favoriteCount,
      created_at: listings.createdAt,
      verified_at: listings.verifiedAt,
      seller_city: sellerProfiles.city,
      thumbnail: listingThumbnailSubquery,
    })
    .from(listings)
    .leftJoin(sellerProfiles, eq(listings.sellerId, sellerProfiles.userId))
    .where(eq(listings.status, LISTING_STATUS.ACTIVE));

  const specRows = await db
    .select({
      listing_id: listingSpecs.listingId,
      key: listingSpecs.specKey,
      value: listingSpecs.specValue,
    })
    .from(listingSpecs)
    .innerJoin(listings, eq(listingSpecs.listingId, listings.id))
    .where(eq(listings.status, LISTING_STATUS.ACTIVE))
    .orderBy(asc(listingSpecs.listingId));

  const specsByListing = new Map<string, Array<{ key: string; value: string }>>();
  for (const spec of specRows) {
    const list = specsByListing.get(spec.listing_id) ?? [];
    list.push({ key: spec.key, value: spec.value });
    specsByListing.set(spec.listing_id, list);
  }

  return rows.map(({ verified_at, ...row }) => ({
    ...row,
    price_chf: Number(row.price_chf),
    is_verified: !!verified_at,
    ...buildMeiliSpecs(specsByListing.get(row.id)),
  }));
}

/** Delete what the index holds and write every active listing again. */
export async function rebuildListingsIndex(): Promise<void> {
  try {
    if (!(await isMeilisearchAvailable())) {
      logger.warn('Listings index not rebuilt: Meilisearch is not reachable');
      return;
    }
    await configureListingsIndex();
    const docs = await activeListingDocuments();
    const ok = await replaceAllListings(docs);
    if (ok) {
      logger.info('Listings index rebuilt', { documents: docs.length });
    } else {
      logger.warn('Listings index not rebuilt: Meilisearch refused the write');
    }
  } catch (error) {
    logger.warn('Listings index not rebuilt', { error });
  }
}
