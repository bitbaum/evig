import { NextRequest } from 'next/server';
import { db } from '@/db';
import { donations, users } from '@/db/schema';
import { eq, sql } from 'drizzle-orm';
import { withAdmin } from '@/lib/api/middleware';
import { apiError, apiSuccess, apiBadRequest, apiNotFound } from '@/lib/api/helpers';
import { ERROR_MESSAGES } from '@/config/error-messages';
import { donationColumns, recorder } from '@/lib/services/donation-columns';
import { UpdateDonationSchema } from '@/lib/schemas/donations';
import { DONATION_STATUSES } from '@/config/donations';
import { logger } from '@/lib/logger';

/**
 * GET /api/admin/donations/[id]
 * Get a single donation by ID
 */
export const GET = withAdmin<{ id: string }>('donations', async (request, session, context) => {
  try {
    const { id } = context!.params!;

    const [d] = await db
      .select(donationColumns)
      .from(donations)
      .leftJoin(users, eq(donations.userId, users.id))
      .leftJoin(recorder, eq(donations.recordedBy, recorder.id))
      .where(eq(donations.id, id));

    if (!d) {
      return apiNotFound('Spende');
    }

    return apiSuccess(d);
  } catch (error) {
    logger.error('Failed to fetch donation', { error });
    return apiError(error, ERROR_MESSAGES.INTERNAL_SERVER_ERROR);
  }
});

/**
 * PATCH /api/admin/donations/[id]
 * Update a donation (status, notes, receipt_sent, etc.)
 */
export const PATCH = withAdmin<{ id: string }>('donations', async (request, session, context) => {
  try {
    const { id } = context!.params!;
    const body = await request.json();
    const parsed = UpdateDonationSchema.safeParse(body);

    if (!parsed.success) {
      return apiBadRequest('Ungültige Daten', parsed.error.flatten().fieldErrors);
    }

    // Check donation exists
    const [existing] = await db
      .select({ id: donations.id })
      .from(donations)
      .where(eq(donations.id, id));

    if (!existing) {
      return apiNotFound('Spende');
    }

    const data = parsed.data;
    const update: Record<string, unknown> = {};

    if (data.status !== undefined) update.status = data.status;
    if (data.notes !== undefined) update.notes = data.notes;
    if (data.estimated_value_cents !== undefined)
      update.estimatedValueCents = data.estimated_value_cents;
    if (data.user_id !== undefined) update.userId = data.user_id;

    if (data.thank_you_sent !== undefined) {
      update.thankYouSent = data.thank_you_sent;
      if (data.thank_you_sent) update.thankYouSentAt = sql`NOW()`;
    }

    if (data.receipt_sent !== undefined) {
      update.receiptSent = data.receipt_sent;
      if (data.receipt_sent) update.receiptSentAt = sql`NOW()`;
    }

    if (Object.keys(update).length === 0) {
      return apiBadRequest(ERROR_MESSAGES.NO_CHANGES_SPECIFIED);
    }

    await db.update(donations).set(update).where(eq(donations.id, id));

    logger.info('Donation updated', {
      donationId: id,
      updatedBy: session.user.id,
      fields: Object.keys(data),
    });

    return apiSuccess({ id, updated: true });
  } catch (error) {
    logger.error('Failed to update donation', { error });
    return apiError(error, ERROR_MESSAGES.INTERNAL_SERVER_ERROR);
  }
});

/**
 * DELETE /api/admin/donations/[id]
 * Soft-delete a donation (marks as archived)
 */
export const DELETE = withAdmin<{ id: string }>('donations', async (request, session, context) => {
  try {
    const { id } = context!.params!;

    // Check donation exists
    const [existing] = await db
      .select({ id: donations.id })
      .from(donations)
      .where(eq(donations.id, id));

    if (!existing) {
      return apiNotFound('Spende');
    }

    // Soft delete by setting status to 'archived'
    await db
      .update(donations)
      .set({
        status: DONATION_STATUSES.ARCHIVED,
        notes: sql`COALESCE(${donations.notes}, '') || ${` [Archiviert am ${new Date().toISOString()} durch ${session.user.email}]`}`,
      })
      .where(eq(donations.id, id));

    logger.info('Donation archived', { donationId: id, archivedBy: session.user.id });

    return apiSuccess({ id, deleted: true });
  } catch (error) {
    logger.error('Failed to delete donation', { error });
    return apiError(error, ERROR_MESSAGES.INTERNAL_SERVER_ERROR);
  }
});
