import { and, asc, desc, eq, gt, ne, sql } from 'drizzle-orm';
import { db } from '@/db';
import { workshopInstances, workshops } from '@/db/schema';
import { WORKSHOP_INSTANCE_STATUS } from '@/config/workshops';
import type { WorkshopEditInput } from '@/lib/schemas/workshop-edit';
import { generateSlug } from '@/lib/utils/slug';

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

/** The address of a workshop: its title, with a number when that is taken. */
export async function freeWorkshopSlug(tx: Tx, title: string): Promise<string> {
  const base = generateSlug(title);
  for (let n = 1; ; n++) {
    const slug = n === 1 ? base : `${base}-${n}`;
    const taken = await tx
      .select({ id: workshops.id })
      .from(workshops)
      .where(eq(workshops.slug, slug))
      .limit(1);
    if (taken.length === 0) return slug;
  }
}

const addDates = async (
  tx: Tx,
  workshopId: string,
  { dates, durationMinutes, maxParticipants }: WorkshopEditInput,
) => {
  if (dates.length === 0) return;
  await tx.insert(workshopInstances).values(
    dates.map(({ startDate, location, instructor }) => ({
      workshopId,
      startDate: new Date(startDate).toISOString(),
      endDate: new Date(Date.parse(startDate) + durationMinutes * 60_000).toISOString(),
      location,
      instructor,
      maxParticipants,
      status: WORKSHOP_INSTANCE_STATUS.SCHEDULED,
    })),
  );
};

export async function createWorkshop({ dates, ...fields }: WorkshopEditInput, userId: string) {
  return db.transaction(async (tx) => {
    const [workshop] = await tx
      .insert(workshops)
      .values({
        ...fields,
        slug: await freeWorkshopSlug(tx, fields.title),
        createdBy: userId,
        updatedBy: userId,
      })
      .returning({ id: workshops.id, slug: workshops.slug });
    await addDates(tx, workshop.id, { dates, ...fields });
    return workshop;
  });
}

/**
 * Saves a workshop. Its address stays: it may already be in someone's mail.
 * A text that changed loses its translations, which would otherwise go on
 * saying the old thing in seven languages.
 */
export async function updateWorkshop(
  id: string,
  { dates, ...fields }: WorkshopEditInput,
  userId: string,
) {
  return db.transaction(async (tx) => {
    const [before] = await tx.select().from(workshops).where(eq(workshops.id, id));
    if (!before) return null;
    const sameList =
      JSON.stringify(before.learningObjectives ?? []) === JSON.stringify(fields.learningObjectives);
    const [workshop] = await tx
      .update(workshops)
      .set({
        ...fields,
        // The free-text duration of older entries would win over the minutes.
        duration: before.durationMinutes === fields.durationMinutes ? before.duration : null,
        ...(before.title !== fields.title && { titleI18n: null }),
        ...(before.shortDescription !== fields.shortDescription && { shortDescriptionI18n: null }),
        ...(before.description !== fields.description && { descriptionI18n: null }),
        ...(!sameList && { learningObjectivesI18n: null }),
        updatedBy: userId,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(workshops.id, id))
      .returning({ id: workshops.id, slug: workshops.slug });
    await addDates(tx, id, { dates, ...fields });
    return workshop;
  });
}

/** One workshop with its dates, for the form. */
export async function getWorkshopForEdit(id: string) {
  const [workshop] = await db.select().from(workshops).where(eq(workshops.id, id));
  if (!workshop) return null;
  const dates = await db
    .select({
      id: workshopInstances.id,
      startDate: workshopInstances.startDate,
      location: workshopInstances.location,
    })
    .from(workshopInstances)
    .where(
      and(
        eq(workshopInstances.workshopId, id),
        ne(workshopInstances.status, WORKSHOP_INSTANCE_STATUS.CANCELLED),
      ),
    )
    .orderBy(workshopInstances.startDate);
  return { workshop, dates };
}

/** Every workshop for the team's list: what is visible first, then by name. */
export async function listWorkshopsForAdmin() {
  const upcoming = and(
    eq(workshopInstances.workshopId, workshops.id),
    eq(workshopInstances.status, WORKSHOP_INSTANCE_STATUS.SCHEDULED),
    gt(workshopInstances.startDate, sql`now()`),
  );
  return db
    .select({
      id: workshops.id,
      slug: workshops.slug,
      title: workshops.title,
      category: workshops.category,
      priceCents: workshops.priceCents,
      isActive: workshops.isActive,
      nextDate: sql<string | null>`min(${workshopInstances.startDate})`,
      dates: sql<number>`count(${workshopInstances.id})::int`,
    })
    .from(workshops)
    .leftJoin(workshopInstances, upcoming)
    .groupBy(workshops.id)
    .orderBy(desc(workshops.isActive), asc(workshops.title));
}
