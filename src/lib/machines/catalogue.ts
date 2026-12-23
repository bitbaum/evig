/**
 * Public Machines catalogue. Reads the unified listings store and keeps only
 * machines that meet the pilot rule in `qualifiesAsMachine`.
 */

import 'server-only';
import { db } from '@/db';
import { listings, listingImages, listingSpecs } from '@/db/schema';
import { and, asc, desc, eq, inArray } from 'drizzle-orm';
import { LISTING_STATUS } from '@/config/marketplace';
import { MACHINE_LAPTOP_CATEGORY } from '@/config/machines';
import { logger } from '@/lib/logger';
import type { TlonixOffer } from '@/config/machines';
import { qualifiesAsMachine, tlonixOfferFor } from '@/lib/machines/qualify';

export interface MachineCard {
  id: string;
  title: string;
  brand: string | null;
  model: string | null;
  price_chf: number;
  condition: string;
  thumbnail: string | null;
  verified_at: string | null;
  tlonix: TlonixOffer;
  specs: Array<{ key: string; value: string; unit: string | null }>;
}

export async function getMachineCatalogue(): Promise<MachineCard[]> {
  try {
    const rows = await db
      .select({
        id: listings.id,
        title: listings.title,
        brand: listings.brand,
        model: listings.model,
        price_chf: listings.priceChf,
        condition: listings.condition,
        category: listings.category,
        status: listings.status,
        is_revampit: listings.isRevampit,
        verified_at: listings.verifiedAt,
      })
      .from(listings)
      .where(
        and(
          eq(listings.status, LISTING_STATUS.ACTIVE),
          eq(listings.isRevampit, true),
          eq(listings.category, MACHINE_LAPTOP_CATEGORY),
        ),
      )
      .orderBy(desc(listings.createdAt));

    if (rows.length === 0) return [];

    const ids = rows.map((row) => row.id);
    const [images, specs] = await Promise.all([
      db
        .select({
          listingId: listingImages.listingId,
          url: listingImages.url,
          isPrimary: listingImages.isPrimary,
          position: listingImages.position,
        })
        .from(listingImages)
        .where(inArray(listingImages.listingId, ids))
        .orderBy(asc(listingImages.position)),
      db
        .select({
          listingId: listingSpecs.listingId,
          key: listingSpecs.specKey,
          value: listingSpecs.specValue,
          unit: listingSpecs.specUnit,
        })
        .from(listingSpecs)
        .where(inArray(listingSpecs.listingId, ids)),
    ]);

    const thumbByListing = new Map<string, string>();
    for (const image of images) {
      if (!thumbByListing.has(image.listingId) || image.isPrimary) {
        thumbByListing.set(image.listingId, image.url);
      }
    }

    const specsByListing = new Map<string, MachineCard['specs']>();
    for (const spec of specs) {
      const list = specsByListing.get(spec.listingId) ?? [];
      list.push({ key: spec.key, value: spec.value, unit: spec.unit });
      specsByListing.set(spec.listingId, list);
    }

    return rows
      .map((row) => {
        const machineSpecs = specsByListing.get(row.id) ?? [];
        return {
          id: row.id,
          title: row.title,
          brand: row.brand,
          model: row.model,
          price_chf: Number(row.price_chf),
          condition: row.condition,
          thumbnail: thumbByListing.get(row.id) ?? null,
          verified_at: row.verified_at,
          tlonix: tlonixOfferFor({ ...row, specs: machineSpecs }),
          specs: machineSpecs,
          category: row.category,
          status: row.status,
          is_revampit: row.is_revampit,
        };
      })
      .filter((row) => qualifiesAsMachine(row))
      .map(({ category: _c, status: _s, is_revampit: _i, ...card }) => card);
  } catch (error) {
    logger.warn('getMachineCatalogue: DB unavailable, returning empty catalogue', { error });
    return [];
  }
}
