import { and, asc, desc, eq, gt, ne, sql } from 'drizzle-orm';
import { db } from '@/db';
import { siteSuggestions, workshopInstances, workshops } from '@/db/schema';
import type { WorkshopDetailTexts } from '@/db/schema/workshops';
import { ROUTES } from '@/config/routes';
import { WORKSHOP_INSTANCE_STATUS, WORKSHOP_INTEREST } from '@/config/workshops';
import type { WorkshopEditInput } from '@/lib/schemas/workshop-edit';
import { generateSlug } from '@/lib/utils/slug';
import { untranslatedLocales } from './workshop-texts';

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

const DETAIL_TEXTS = [
  'agenda',
  'takeaway',
  'tryPrompt',
  'targetAudience',
  'prerequisites',
  'materialsRequired',
] as const satisfies readonly (keyof WorkshopDetailTexts)[];

const same = (a: unknown, b: unknown) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

/** The translations without the texts that have just changed. */
function keptDetails(
  before: typeof workshops.$inferSelect,
  fields: Omit<WorkshopEditInput, 'dates'>,
) {
  const changed = DETAIL_TEXTS.filter((key) => !same(before[key], fields[key]));
  if (!before.detailsI18n || changed.length === 0) return before.detailsI18n;
  return Object.fromEntries(
    Object.entries(before.detailsI18n).map(([locale, texts]) => [
      locale,
      Object.fromEntries(
        Object.entries(texts).filter(([key]) => !(changed as string[]).includes(key)),
      ),
    ]),
  );
}

/**
 * Saves a workshop. Its address stays: it may already be in someone's mail.
 * A text that changed loses its translations, which would otherwise go on
 * saying the old thing in seven languages; the team then has them translated.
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
        detailsI18n: keptDetails(before, fields),
        updatedBy: userId,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(workshops.id, id))
      .returning({ id: workshops.id, slug: workshops.slug });
    await addDates(tx, id, { dates, ...fields });
    return workshop;
  });
}

/** A shown workshop goes to the end of the programme. False: there is none. */
export async function setWorkshopVisible(id: string, isActive: boolean, userId: string) {
  const last = sql<number>`(SELECT coalesce(max(position), 0) + 1 FROM workshops)`;
  const saved = await db
    .update(workshops)
    .set({
      isActive,
      ...(isActive && { position: last }),
      updatedBy: userId,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(workshops.id, id))
    .returning({ id: workshops.id });
  return saved.length > 0;
}

const inProgrammeOrder = [sql`${workshops.position} ASC NULLS LAST`, asc(workshops.title)];

/** Moves a workshop one place up or down among those on the website. */
export async function moveWorkshop(id: string, by: 1 | -1) {
  await db.transaction(async (tx) => {
    const shown = await tx
      .select({ id: workshops.id })
      .from(workshops)
      .where(eq(workshops.isActive, true))
      .orderBy(...inProgrammeOrder)
      .for('update');
    const order = shown.map((row) => row.id);
    const from = order.indexOf(id);
    const to = from + by;
    if (from < 0 || to < 0 || to >= order.length) return;
    [order[from], order[to]] = [order[to], order[from]];
    for (const [index, workshopId] of order.entries()) {
      await tx
        .update(workshops)
        .set({ position: index + 1 })
        .where(eq(workshops.id, workshopId));
    }
  });
}

const interestIn = (slug: string | typeof workshops.slug) =>
  and(
    eq(siteSuggestions.pageSection, WORKSHOP_INTEREST),
    eq(siteSuggestions.page, sql`${`${ROUTES.public.workshops}/`}::text || ${slug}::text`),
  );

/** Who said on the workshop's page that they want to come, newest first. */
export async function listWorkshopInterest(slug: string) {
  return db
    .select({
      id: siteSuggestions.id,
      contact: siteSuggestions.contact,
      wishes: siteSuggestions.suggestion,
      createdAt: siteSuggestions.createdAt,
    })
    .from(siteSuggestions)
    .where(interestIn(slug))
    .orderBy(desc(siteSuggestions.createdAt));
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

/** Every workshop for the team's list: the programme in its order, then the hidden ones. */
export async function listWorkshopsForAdmin() {
  const upcoming = and(
    eq(workshopInstances.workshopId, workshops.id),
    eq(workshopInstances.status, WORKSHOP_INSTANCE_STATUS.SCHEDULED),
    gt(workshopInstances.startDate, sql`now()`),
  );
  const rows = await db
    .select({
      workshop: workshops,
      id: workshops.id,
      slug: workshops.slug,
      title: workshops.title,
      category: workshops.category,
      priceCents: workshops.priceCents,
      isActive: workshops.isActive,
      nextDate: sql<string | null>`min(${workshopInstances.startDate})`,
      /** People, not messages: whoever writes twice still takes one seat. */
      interested: sql<number>`(
        SELECT count(DISTINCT lower(trim(${siteSuggestions.contact})))::int
        FROM ${siteSuggestions} WHERE ${interestIn(workshops.slug)}
      )`,
    })
    .from(workshops)
    .leftJoin(workshopInstances, upcoming)
    .groupBy(workshops.id)
    .orderBy(desc(workshops.isActive), ...inProgrammeOrder);
  return rows.map(({ workshop, ...row }) => ({
    ...row,
    untranslated: untranslatedLocales(workshop).length,
  }));
}
