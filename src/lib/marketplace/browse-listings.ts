import { and, asc, desc, eq, gte, inArray, lte, sql, type SQL } from 'drizzle-orm';
import { db } from '@/db';
import { listings, listingSpecs, sellerProfiles, userProfiles, users } from '@/db/schema';
import {
  FEATURED_CATEGORIES,
  LISTING_STATUS,
  MARKETPLACE_SELLER_TYPE,
  SPEC_QUERY_PARAM_KEYS,
} from '@/config/marketplace';
import { listingThumbnailSubquery } from '@/lib/marketplace/listing-helpers';
import { listingSearchCondition } from '@/lib/marketplace/listing-search';
import { publicSellerName } from '@/lib/public-name';
import type { ListingsQuery } from '@/lib/schemas';

/** What is for sale: read by GET /api/listings and by the shop's first screen. */
export async function browseListings(filters: ListingsQuery) {
  // Build dynamic WHERE conditions
  const conditions: SQL[] = [eq(listings.status, LISTING_STATUS.ACTIVE)];
  // is_revampit is the single source of truth (set true only by the erfassung
  // → publishRevampitListing path). Do NOT re-derive it from the seller's
  // email: staff posting PRIVATE items via the sell form are regular P2P
  // sellers — conflating staff-email with RevampIT wrongly waived commission
  // and bypassed the payment guard at checkout.
  const revampitSellerCondition = sql`${listings.isRevampit} = true`;

  if (filters.category) {
    conditions.push(eq(listings.category, filters.category));
  }
  if (filters.condition) {
    conditions.push(eq(listings.condition, filters.condition));
  }
  if (filters.delivery) {
    conditions.push(
      sql`(${listings.deliveryOptions} = ${filters.delivery} OR ${listings.deliveryOptions} = 'both')`,
    );
  }
  if (filters.payment) {
    conditions.push(
      sql`(${listings.paymentMode} = ${filters.payment} OR ${listings.paymentMode} = 'both')`,
    );
  }
  if (filters.price_min !== undefined) {
    conditions.push(gte(listings.priceChf, String(filters.price_min)));
  }
  if (filters.price_max !== undefined) {
    conditions.push(lte(listings.priceChf, String(filters.price_max)));
  }
  if (filters.seller_type === MARKETPLACE_SELLER_TYPE.REVAMPIT) {
    conditions.push(revampitSellerCondition);
  } else if (filters.seller_type === MARKETPLACE_SELLER_TYPE.COMMUNITY) {
    conditions.push(sql`NOT ${revampitSellerCondition}`);
  }
  if (filters.gratis_only) {
    conditions.push(eq(listings.priceChf, '0'));
  }
  if (filters.verified_only) {
    conditions.push(sql`${listings.verifiedAt} IS NOT NULL`);
  }
  if (filters.search) {
    conditions.push(await listingSearchCondition(filters.search));
  }

  // Spec filters via subquery on listing_specs — key names from SPEC_QUERY_PARAM_KEYS config
  const specParamValues: Record<string, number | undefined> = {
    spec_ram_min: filters.spec_ram_min,
    spec_storage_min: filters.spec_storage_min,
    spec_display_min: filters.spec_display_min,
  };
  for (const [param, specKeys] of Object.entries(SPEC_QUERY_PARAM_KEYS)) {
    const value = specParamValues[param];
    if (value === undefined) continue;
    // Build key condition — safe to use sql.raw because keys come from internal config, not user input
    const keyClause =
      specKeys.length === 1
        ? `s.spec_key = '${specKeys[0]}'`
        : `(${specKeys.map((k) => `s.spec_key = '${k}'`).join(' OR ')})`;
    conditions.push(
      sql`EXISTS (SELECT 1 FROM ${listingSpecs} s WHERE s.listing_id = ${listings.id} AND ${sql.raw(keyClause)} AND s.normalized_value >= ${value})`,
    );
  }

  const whereCondition = and(...conditions);

  // Sort
  let orderByClause: SQL[];
  switch (filters.sort) {
    case 'price_asc':
      orderByClause = [asc(listings.priceChf)];
      break;
    case 'price_desc':
      orderByClause = [desc(listings.priceChf)];
      break;
    case 'popular':
      orderByClause = [desc(listings.viewCount)];
      break;
    case 'featured':
      // What people come for, and what they can see: a photo, then computers.
      orderByClause = [
        sql`(${listingThumbnailSubquery}) IS NULL`,
        sql`COALESCE(array_position(ARRAY[${sql.join(
          FEATURED_CATEGORIES.map((category) => sql`${category}`),
          sql`, `,
        )}]::text[], ${listings.category}::text), ${FEATURED_CATEGORIES.length + 1})`,
        desc(listings.createdAt),
      ];
      break;
    default:
      orderByClause = [desc(listings.createdAt)];
  }

  // Single query with COUNT(*) OVER() for pagination
  const rows = await db
    .select({
      _total: sql<number>`count(*) over()`,
      id: listings.id,
      title: listings.title,
      price_chf: listings.priceChf,
      category: listings.category,
      condition: listings.condition,
      brand: listings.brand,
      model: listings.model,
      delivery_options: listings.deliveryOptions,
      payment_mode: listings.paymentMode,
      status: listings.status,
      is_revampit: revampitSellerCondition,
      pickup_location: listings.pickupLocation,
      view_count: listings.viewCount,
      favorite_count: listings.favoriteCount,
      created_at: listings.createdAt,
      verified_at: listings.verifiedAt,
      // Identity fields (display_name / is_verified) come from user_profiles,
      // the SSOT — never re-read off seller_profiles. City stays: it's the
      // storefront location, a seller-facet fact, not identity. The account
      // name is not selected: see lib/public-name.
      seller_display_name: userProfiles.displayName,
      seller_rating: sellerProfiles.averageRating,
      seller_city: sellerProfiles.city,
      seller_is_verified: userProfiles.isVerified,
      thumbnail: listingThumbnailSubquery,
    })
    .from(listings)
    .innerJoin(users, eq(listings.sellerId, users.id))
    .leftJoin(sellerProfiles, eq(listings.sellerId, sellerProfiles.userId))
    .leftJoin(userProfiles, eq(listings.sellerId, userProfiles.userId))
    .where(whereCondition)
    .orderBy(...orderByClause)
    .limit(filters.limit)
    .offset(filters.offset);

  const pagination = {
    total: Number(rows[0]?._total ?? 0),
    limit: filters.limit,
    offset: filters.offset,
  };
  const items = rows.map(({ _total, seller_display_name, ...rest }) => ({
    ...rest,
    seller_public_name: publicSellerName({
      displayName: seller_display_name,
      isShop: Boolean(rest.is_revampit),
    }),
  }));

  // For items returned, fetch key specs (up to 3 per listing) for card display
  if (items.length > 0) {
    const listingIds = items.map((item) => item.id);
    const specsResult = await db
      .select({
        listing_id: listingSpecs.listingId,
        key: listingSpecs.specKey,
        value: listingSpecs.specValue,
        unit: listingSpecs.specUnit,
      })
      .from(listingSpecs)
      .where(inArray(listingSpecs.listingId, listingIds))
      .orderBy(asc(listingSpecs.listingId));

    // Group specs by listing_id
    const specsMap = new Map<string, Array<{ key: string; value: string; unit: string | null }>>();
    for (const row of specsResult) {
      if (!specsMap.has(row.listing_id)) specsMap.set(row.listing_id, []);
      specsMap.get(row.listing_id)!.push({ key: row.key, value: row.value, unit: row.unit });
    }

    return {
      items: items.map((item) => ({ ...item, specs: specsMap.get(item.id) ?? [] })),
      pagination,
    };
  }

  return { items: [], pagination };
}
