/**
 * Data layer for workshop detail page.
 *
 * Pure SQL queries + DTO shaping — no React, no JSX. Keeps page.tsx
 * focused on orchestration and the section components focused on
 * presentation (SoC).
 */

import { query } from '@/lib/auth/db';
import { TABLE_NAMES } from '@/config/database';
import { pickI18n } from '@/lib/i18n/db-content';
import { logger } from '@/lib/logger';
import type { WorkshopDetailTexts } from '@/db/schema/workshops';
import { type WorkshopInstanceStatus } from '@/config/workshops';
import { WORKSHOP_REGISTRATION_STATUS } from '@/config/workshop-registration-status';
import type { WorkshopInstanceWithCount } from '@/components/workshops/types';

// Extended workshop type (mirrors columns from migration 038)
export interface WorkshopDetail {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  short_description: string | null;
  category: string | null;
  duration: string | null;
  duration_minutes: number | null;
  level: string | null;
  max_participants: number;
  /** Null: not decided yet. */
  price_cents: number | null;
  is_active: boolean;
  prerequisites: string | null;
  learning_objectives: string[] | null;
  target_audience: string | null;
  materials_provided: string | null;
  materials_required: string | null;
  agenda: string[] | null;
  takeaway: string | null;
  try_prompt: string | null;
  created_at: string;
  updated_at: string;
}

// DB row type — current_participants comes back as a string from COUNT()
interface WorkshopInstanceRow {
  id: string;
  workshop_id: string;
  start_date: string;
  end_date: string | null;
  location: string | null;
  instructor: string | null;
  max_participants: number | null;
  notes: string | null;
  status: string;
  created_at: string;
  updated_at: string;
  current_participants: string;
}

/** "90 Minuten", "3 Stunden", in the reader's language. */
export function formatDuration(minutes: number | null, locale: string): string | null {
  if (!minutes || minutes <= 0) return null;
  const [value, unit] =
    minutes < 120 && minutes % 60 !== 0 ? [minutes, 'minute'] : [minutes / 60, 'hour'];
  return new Intl.NumberFormat(locale, {
    style: 'unit',
    unit,
    unitDisplay: 'long',
    maximumFractionDigits: 1,
  }).format(value);
}

/** What the database holds besides the shape the page reads. */
type WorkshopRow = WorkshopDetail & {
  title_i18n: Record<string, string> | null;
  description_i18n: Record<string, string> | null;
  short_description_i18n: Record<string, string> | null;
  learning_objectives_i18n: Record<string, string[]> | null;
  details_i18n: Record<string, WorkshopDetailTexts> | null;
};

export async function getWorkshop(slug: string, locale: string): Promise<WorkshopDetail | null> {
  try {
    const result = await query<WorkshopRow>(
      `SELECT id, slug, title, description, short_description,
              title_i18n, description_i18n, short_description_i18n, learning_objectives_i18n,
              details_i18n, agenda, takeaway, try_prompt,
              category, duration, duration_minutes, level,
              max_participants, price_cents, is_active, prerequisites, learning_objectives,
              target_audience, materials_provided, materials_required, created_at, updated_at
       FROM ${TABLE_NAMES.WORKSHOPS} WHERE slug = $1 AND is_active = true`,
      [slug],
    );
    const row = result.rows[0];
    if (!row) return null;
    const details = row.details_i18n?.[locale] ?? {};
    return {
      ...row,
      title: pickI18n(row.title, row.title_i18n, locale) ?? row.title,
      description: pickI18n(row.description, row.description_i18n, locale),
      short_description: pickI18n(row.short_description, row.short_description_i18n, locale),
      learning_objectives: row.learning_objectives_i18n?.[locale] ?? row.learning_objectives,
      agenda: details.agenda ?? row.agenda,
      takeaway: details.takeaway ?? row.takeaway,
      try_prompt: details.tryPrompt ?? row.try_prompt,
      target_audience: details.targetAudience ?? row.target_audience,
      prerequisites: details.prerequisites ?? row.prerequisites,
      materials_required: details.materialsRequired ?? row.materials_required,
      duration: row.duration || formatDuration(row.duration_minutes, locale),
    };
  } catch (error) {
    logger.error('Error fetching workshop', { error });
    return null;
  }
}

/** Taken off the programme by the team, but its address may be in someone's mail. */
export async function isHiddenWorkshop(slug: string): Promise<boolean> {
  const result = await query(
    `SELECT 1 FROM ${TABLE_NAMES.WORKSHOPS} WHERE slug = $1 AND is_active IS NOT TRUE`,
    [slug],
  );
  return result.rows.length > 0;
}

export async function getWorkshopInstances(
  workshopId: string,
): Promise<WorkshopInstanceWithCount[]> {
  try {
    const result = await query(
      `
      SELECT
        wi.*,
        COUNT(wr.id) as current_participants
      FROM ${TABLE_NAMES.WORKSHOP_INSTANCES} wi
      LEFT JOIN ${TABLE_NAMES.WORKSHOP_REGISTRATIONS} wr
        ON wi.id = wr.workshop_instance_id AND wr.status != $2
      WHERE wi.workshop_id = $1
      GROUP BY wi.id
      ORDER BY wi.start_date ASC
    `,
      [workshopId, WORKSHOP_REGISTRATION_STATUS.CANCELLED],
    );

    return (result.rows as WorkshopInstanceRow[]).map((row): WorkshopInstanceWithCount => ({
      id: row.id,
      workshop_id: row.workshop_id,
      start_date: row.start_date,
      end_date: row.end_date,
      location: row.location,
      instructor: row.instructor,
      max_participants: row.max_participants,
      notes: row.notes,
      status: row.status as WorkshopInstanceStatus,
      created_at: row.created_at,
      updated_at: row.updated_at,
      current_participants: parseInt(row.current_participants) || 0,
    }));
  } catch (error) {
    logger.error('Error fetching workshop instances', { error });
    return [];
  }
}
