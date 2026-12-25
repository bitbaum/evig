import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { workshops } from '@/db/schema';
import { defaultLocale, localeLabels, locales } from '@/i18n/routing';
import { callWithFallback, extractJson } from '@/lib/ai/providers';
import { logger } from '@/lib/logger';

type Workshop = typeof workshops.$inferSelect;
type Texts = Record<string, string | string[]>;

const TARGETS = locales.filter((locale) => locale !== defaultLocale);
/** Texts with a translation column of their own; the rest share `detailsI18n`. */
const OWN_COLUMN = {
  title: 'titleI18n',
  shortDescription: 'shortDescriptionI18n',
  description: 'descriptionI18n',
  learningObjectives: 'learningObjectivesI18n',
} as const;
const SHARED = [
  'agenda',
  'takeaway',
  'tryPrompt',
  'targetAudience',
  'prerequisites',
  'materialsRequired',
] as const;
const OWN = Object.keys(OWN_COLUMN) as (keyof typeof OWN_COLUMN)[];

/** The German texts a language still lacks. */
export function missingTexts(workshop: Workshop, locale: string): Texts {
  const missing: Texts = {};
  for (const key of OWN) {
    const text = workshop[key];
    if (text?.length && !workshop[OWN_COLUMN[key]]?.[locale]) missing[key] = text;
  }
  for (const key of SHARED) {
    const text = workshop[key];
    if (text?.length && !workshop.detailsI18n?.[locale]?.[key]) missing[key] = text;
  }
  return missing;
}

/** Only what has the shape of the original: a list stays a list of that length. */
export function usableTexts(source: Texts, answer: unknown): Texts {
  if (!answer || typeof answer !== 'object') return {};
  const given = answer as Record<string, unknown>;
  const filled = (value: unknown) => typeof value === 'string' && value.trim() !== '';
  return Object.fromEntries(
    Object.entries(source).flatMap(([key, original]) => {
      const value = given[key];
      const fits = Array.isArray(original)
        ? Array.isArray(value) && value.length === original.length && value.every(filled)
        : filled(value);
      return fits ? [[key, value as string | string[]]] : [];
    }),
  );
}

async function translate(texts: Texts, locale: (typeof locales)[number]): Promise<Texts> {
  const result = await callWithFallback({
    systemPrompt:
      `Translate the values of this JSON object from German into ${localeLabels[locale]}. ` +
      'It describes a workshop for the general public: plain, friendly words, informal address ' +
      '(French: "vous"). Keep the keys, the number of list entries, line breaks, the names evig, ' +
      'Linux and HTML, and square brackets as placeholders with their content translated. ' +
      'Return ONLY the JSON object.',
    userPrompt: JSON.stringify(texts),
    temperature: 0.2,
    maxTokens: 4096,
  });
  return result?.text ? usableTexts(texts, extractJson(result.text, /\{[\s\S]*\}/)) : {};
}

/**
 * Fills in the languages a workshop lacks, from its German texts. Until then,
 * and for whatever fails, the page shows the German. Runs after saving, without
 * anyone waiting; one language after the other to stay within the free limits.
 */
export async function translateWorkshop(id: string): Promise<void> {
  try {
    const [workshop] = await db.select().from(workshops).where(eq(workshops.id, id));
    if (!workshop?.updatedAt) return;

    const done: Record<string, Texts> = {};
    for (const locale of TARGETS) {
      const missing = missingTexts(workshop, locale);
      if (Object.keys(missing).length > 0) done[locale] = await translate(missing, locale);
    }
    if (Object.values(done).every((texts) => Object.keys(texts).length === 0)) return;

    const merged = <T>(existing: Record<string, T> | null, key: string) => {
      const added = Object.entries(done).flatMap(([locale, texts]) =>
        texts[key] ? [[locale, texts[key] as T]] : [],
      );
      return { ...existing, ...Object.fromEntries(added) } as Record<string, T>;
    };
    const detailsI18n = { ...workshop.detailsI18n };
    for (const [locale, texts] of Object.entries(done)) {
      const shared = Object.entries(texts).filter(([key]) =>
        (SHARED as readonly string[]).includes(key),
      );
      detailsI18n[locale] = { ...detailsI18n[locale], ...Object.fromEntries(shared) };
    }

    await db
      .update(workshops)
      .set({
        titleI18n: merged(workshop.titleI18n, 'title'),
        shortDescriptionI18n: merged(workshop.shortDescriptionI18n, 'shortDescription'),
        descriptionI18n: merged(workshop.descriptionI18n, 'description'),
        learningObjectivesI18n: merged(workshop.learningObjectivesI18n, 'learningObjectives'),
        detailsI18n,
      })
      // Saved again in the meantime: that save has its own translation running.
      .where(and(eq(workshops.id, id), eq(workshops.updatedAt, workshop.updatedAt)));
  } catch (error) {
    logger.error('Workshop translation failed', { workshopId: id, error });
  }
}
