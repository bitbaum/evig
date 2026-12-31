/**
 * GET /api/listings — Public browse with filters, search, pagination
 * POST /api/listings — Authenticated: create a new listing
 */

import { NextRequest } from 'next/server';
import { withAuth, ValidSession } from '@/lib/api/middleware';
import {
  apiSuccess,
  apiSuccessCached,
  apiError,
  apiBadRequest,
  apiRateLimited,
} from '@/lib/api/helpers';
import { db } from '@/db';
import { listings, listingImages, listingSpecs, sellerProfiles, userProfiles } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { logger } from '@/lib/logger';
import {
  validateBody,
  validateQuery,
  ListingsQuerySchema,
  CreateListingSchema,
} from '@/lib/schemas';
import { normalizeSpecValue } from '@/config/marketplace';
import { indexListingInSearch } from '@/lib/marketplace/listing-helpers';
import { browseListings } from '@/lib/marketplace/browse-listings';
import { LISTING_STATUS } from '@/config/marketplace';
import { sendCustomEmail } from '@/lib/email';
import { listingPublishedConfirmation } from '@/lib/email/templates/marketplace';
import { rateLimiters, getClientIdentifier } from '@/lib/security/rate-limit';
import { sanitizeInput } from '@/lib/security/sanitize';
import { APP_URL } from '@/config/urls';

// ============================================================================
// GET — Public browse
// ============================================================================

export async function GET(request: NextRequest) {
  try {
    // SECURITY: Rate limiting — 200 requests per 15 minutes per IP
    const clientIp = getClientIdentifier(request);
    if (!rateLimiters.listingBrowse(clientIp)) {
      return apiRateLimited();
    }

    const { searchParams } = new URL(request.url);
    const rawParams: Record<string, string | null> = {};
    searchParams.forEach((value, key) => {
      rawParams[key] = value;
    });

    const validation = validateQuery(ListingsQuerySchema, rawParams);
    if (!validation.success) return validation.error;
    const filters = validation.data;

    // Public browse — cache 30s, stale 15s
    return apiSuccessCached(await browseListings(filters), 30, 15);
  } catch (error) {
    return apiError(error, 'Fehler beim Laden der Inserate');
  }
}

// ============================================================================
// POST — Create listing (authenticated)
// ============================================================================

export const POST = withAuth(async (request: NextRequest, session: ValidSession) => {
  try {
    // SECURITY: Rate limiting - 10 listings per hour per user
    if (!rateLimiters.listingCreate(`${session.user.id}:listing-create`)) {
      return apiBadRequest('Zu viele Inserate erstellt. Bitte warte 1 Stunde.');
    }

    const body = await request.json();
    const validation = validateBody(CreateListingSchema, body);
    if (!validation.success) return validation.error;
    const data = validation.data;
    // The public sell form is the PRIVATE / P2P posting path — always
    // is_revampit=false, even for @revamp-it.ch staff posting personal items.
    // RevampIT shop stock becomes a listing only through the erfassung →
    // publishRevampitListing pipeline (which sets is_revampit=true explicitly).
    // Staff are nudged toward erfassung in the UI but may still post privately.
    const isRevampitListing = false;

    // SECURITY: Sanitize user inputs
    const sanitizedTitle = sanitizeInput(data.title, { maxLength: 200 });
    const sanitizedDescription = sanitizeInput(data.description, {
      allowHtml: true,
      maxLength: 5000,
    });

    const result = await db.transaction(async (tx) => {
      // Insert listing with sanitized data
      const [newListing] = await tx
        .insert(listings)
        .values({
          sellerId: session.user.id,
          title: sanitizedTitle,
          description: sanitizedDescription,
          priceChf: String(data.price_chf),
          category: data.category,
          condition: data.condition,
          brand: data.brand || null,
          model: data.model || null,
          deliveryOptions: data.delivery_options,
          shippingCostChf: data.shipping_cost_chf != null ? String(data.shipping_cost_chf) : null,
          pickupLocation: data.pickup_location || null,
          paymentMode: data.payment_mode,
          status: data.status,
          isRevampit: isRevampitListing,
          conditionChecks: data.condition_checks ? data.condition_checks : null,
        })
        .returning({ id: listings.id });

      const listingId = newListing.id;

      // Batch insert images
      if (data.images.length > 0) {
        await tx.insert(listingImages).values(
          data.images.map((url, position) => ({
            listingId,
            url,
            position,
            isPrimary: position === 0,
          })),
        );
      }

      // Batch insert specs
      if (data.specs && data.specs.length > 0) {
        const specValues = data.specs
          .filter((spec) => spec.value.trim())
          .map((spec) => ({
            listingId,
            specKey: spec.key,
            specValue: spec.value,
            specUnit: spec.unit || null,
            normalizedValue: normalizeSpecValue(spec.key, spec.value)?.toString() ?? null,
          }));
        if (specValues.length > 0) {
          await tx.insert(listingSpecs).values(specValues);
        }
      }

      // The name buyers see, when the seller typed one on the sell form. It is
      // theirs to choose: nothing here ever falls back to the account name.
      const publicName = data.seller_public_name
        ? sanitizeInput(data.seller_public_name, { maxLength: 100 })
        : '';
      if (publicName) {
        await tx
          .insert(userProfiles)
          .values({ userId: session.user.id, displayName: publicName })
          .onConflictDoUpdate({ target: userProfiles.userId, set: { displayName: publicName } });
      }

      // Auto-create seller profile if the user doesn't have one yet
      const [existingProfile] = await tx
        .select({ id: sellerProfiles.id })
        .from(sellerProfiles)
        .where(eq(sellerProfiles.userId, session.user.id));

      if (!existingProfile) {
        await tx.insert(sellerProfiles).values({
          userId: session.user.id,
        });
        logger.info('Auto-created seller profile', { userId: session.user.id });
      }

      return listingId;
    });

    logger.info('Listing created', { listingId: result, userId: session.user.id });

    // Fire-and-forget: index in Meilisearch
    indexListingInSearch(
      {
        id: result,
        title: sanitizedTitle,
        description: sanitizedDescription,
        brand: data.brand || null,
        model: data.model || null,
        category: data.category,
        condition: data.condition,
        price_chf: data.price_chf,
        delivery_options: data.delivery_options,
        payment_mode: data.payment_mode,
        status: data.status || LISTING_STATUS.ACTIVE,
        is_revampit: isRevampitListing,
        is_verified: false,
        pickup_location: data.pickup_location || null,
        seller_city: null,
        view_count: 0,
        favorite_count: 0,
        created_at: new Date().toISOString(),
        thumbnail: data.images?.[0] || null,
      },
      data.specs,
    );

    // Fire-and-forget: send confirmation email. sendCustomEmail RESOLVES
    // `{success:false}` on SMTP/Listmonk failure rather than throwing, so a
    // bare `.catch()` would miss that mode. Use the canonical .then/.catch
    // shape from src/lib/it-hilfe/notifications.ts (same fix class as
    // a4f2d601 / 7ef4fd75 / 0caff6ba).
    if (session.user.email && data.status !== LISTING_STATUS.DRAFT) {
      sendCustomEmail(
        session.user.email,
        listingPublishedConfirmation({
          recipientName: session.user.name || 'Nutzer',
          listingTitle: sanitizedTitle,
          listingUrl: `${APP_URL}/marketplace/${result}`,
        }),
      )
        .then((r) => {
          if (!r.success) {
            logger.warn('Failed to send listing published email (resolved)', {
              error: r.error,
              listingId: result,
            });
          }
        })
        .catch((err) =>
          logger.warn('Failed to send listing published email (rejected)', {
            error: err,
            listingId: result,
          }),
        );
    }

    return apiSuccess({ id: result }, 201);
  } catch (error) {
    return apiError(error, 'Fehler beim Erstellen des Inserats');
  }
});
