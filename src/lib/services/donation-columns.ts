import { alias } from 'drizzle-orm/pg-core';
import { donations, users } from '@/db/schema';

/** Who wrote the donation down, next to the donor in the same table. */
export const recorder = alias(users, 'recorder');

/** A donation as the admin side reads it, one or many. */
export const donationColumns = {
  id: donations.id,
  user_id: donations.userId,
  user_name: users.name,
  user_email: users.email,
  donation_type: donations.donationType,
  amount_cents: donations.amountCents,
  currency: donations.currency,
  payment_method: donations.paymentMethod,
  payment_reference: donations.paymentReference,
  payment_date: donations.paymentDate,
  is_recurring: donations.isRecurring,
  recurring_frequency: donations.recurringFrequency,
  device_category: donations.deviceCategory,
  device_description: donations.deviceDescription,
  device_brand: donations.deviceBrand,
  device_model: donations.deviceModel,
  device_condition: donations.deviceCondition,
  device_age_years: donations.deviceAgeYears,
  estimated_value_cents: donations.estimatedValueCents,
  donor_name: donations.donorName,
  donor_email: donations.donorEmail,
  donor_address: donations.donorAddress,
  status: donations.status,
  recorded_by: donations.recordedBy,
  recorded_by_name: recorder.name,
  receipt_requested: donations.receiptRequested,
  receipt_sent: donations.receiptSent,
  receipt_sent_at: donations.receiptSentAt,
  thank_you_sent: donations.thankYouSent,
  thank_you_sent_at: donations.thankYouSentAt,
  notes: donations.notes,
  created_at: donations.createdAt,
  updated_at: donations.updatedAt,
};
