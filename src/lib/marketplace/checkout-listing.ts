import { db } from '@/db';
import { listings, listingImages, users, sellerProfiles, userProfiles } from '@/db/schema';
import { eq, and } from 'drizzle-orm';
import { LISTING_STATUS } from '@/config/marketplace';
import type { ListingForCheckout } from '@/hooks/useCheckout';
import { publicSellerName } from '@/lib/public-name';

/**
 * Server-side listing fetch for checkout — one round trip, no client waterfall.
 */
export async function getListingForCheckout(listingId: string): Promise<ListingForCheckout | null> {
  const [row] = await db
    .select({
      id: listings.id,
      title: listings.title,
      price_chf: listings.priceChf,
      delivery_options: listings.deliveryOptions,
      shipping_cost_chf: listings.shippingCostChf,
      payment_mode: listings.paymentMode,
      pickup_location: listings.pickupLocation,
      seller_display_name: userProfiles.displayName,
      seller_id: listings.sellerId,
      // SSOT: the stored column decides — staff selling privately are P2P.
      is_revampit: listings.isRevampit,
    })
    .from(listings)
    .innerJoin(users, eq(listings.sellerId, users.id))
    .leftJoin(sellerProfiles, eq(listings.sellerId, sellerProfiles.userId))
    .leftJoin(userProfiles, eq(listings.sellerId, userProfiles.userId))
    .where(and(eq(listings.id, listingId), eq(listings.status, LISTING_STATUS.ACTIVE)))
    .limit(1);

  if (!row) return null;

  const [primaryImage] = await db
    .select({ url: listingImages.url })
    .from(listingImages)
    .where(and(eq(listingImages.listingId, listingId), eq(listingImages.isPrimary, true)))
    .limit(1);

  return {
    id: row.id,
    title: row.title,
    price_chf: Number(row.price_chf),
    delivery_options: row.delivery_options,
    shipping_cost_chf: row.shipping_cost_chf ? Number(row.shipping_cost_chf) : null,
    payment_mode: row.payment_mode,
    pickup_location: row.pickup_location,
    thumbnail: primaryImage?.url ?? null,
    seller_public_name: publicSellerName({
      displayName: row.seller_display_name,
      isShop: row.is_revampit,
    }),
    seller_id: row.seller_id,
    is_revampit: Boolean(row.is_revampit),
  };
}
