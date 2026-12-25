import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { workshops } from '@/db/schema';
import { localeLabels } from '@/i18n/routing';
import { callWithFallback, extractJson } from '@/lib/ai/providers';
import {
  SHARED,
  missingTexts,
  untranslatedLocales,
  usableTexts,
  type Texts,
} from './workshop-texts';

/**
 * Fills in the languages a workshop lacks, from its German texts, with one
 * request for all of them: the free models are shared by every app. Only runs
 * when somebody clicks. Returns how many languages still lack something; null
 * when there is no such workshop.
 */
export async function translateWorkshop(id: string): Promise<number | null> {
  const [workshop] = await db.select().from(workshops).where(eq(workshops.id, id));
  if (!workshop?.updatedAt) return null;
  const targets = untranslatedLocales(workshop);
  if (targets.length === 0) return 0;

  const texts: Texts = Object.assign(
    {},
    ...targets.map((locale) => missingTexts(workshop, locale)),
  );
  const languages = targets.map((locale) => `${locale} (${localeLabels[locale]})`).join(', ');
  const result = await callWithFallback({
    systemPrompt:
      `Translate the values of this JSON object from German into: ${languages}. ` +
      'It describes a workshop for the general public: plain, friendly words, informal address ' +
      '(French: "vous"). Keep the keys, the number of list entries, line breaks, the names evig, ' +
      'Linux and HTML, and square brackets as placeholders with their content translated. ' +
      'Return ONLY one JSON object with a language code as each key and the translated object as its value.',
    userPrompt: JSON.stringify(texts),
    temperature: 0.2,
    maxTokens: 8192,
  });
  const answer = (result?.text ? extractJson(result.text, /\{[\s\S]*\}/) : null) as Record<
    string,
    unknown
  > | null;
  const done = Object.fromEntries(
    targets.map((locale) => [
      locale,
      usableTexts(missingTexts(workshop, locale), answer?.[locale]),
    ]),
  );

  const merged = <T>(existing: Record<string, T> | null, key: string) => {
    const added = Object.entries(done).flatMap(([locale, given]) =>
      given[key] ? [[locale, given[key] as T]] : [],
    );
    return { ...existing, ...Object.fromEntries(added) } as Record<string, T>;
  };
  const detailsI18n = { ...workshop.detailsI18n };
  for (const [locale, given] of Object.entries(done)) {
    const shared = Object.entries(given).filter(([key]) =>
      (SHARED as readonly string[]).includes(key),
    );
    detailsI18n[locale] = { ...detailsI18n[locale], ...Object.fromEntries(shared) };
  }
  const translated = {
    titleI18n: merged(workshop.titleI18n, 'title'),
    shortDescriptionI18n: merged(workshop.shortDescriptionI18n, 'shortDescription'),
    descriptionI18n: merged(workshop.descriptionI18n, 'description'),
    learningObjectivesI18n: merged(workshop.learningObjectivesI18n, 'learningObjectives'),
    detailsI18n,
  };
  // Saved again while the model was writing: these words belong to the old text.
  const saved = await db
    .update(workshops)
    .set(translated)
    .where(and(eq(workshops.id, id), eq(workshops.updatedAt, workshop.updatedAt)))
    .returning({ id: workshops.id });
  return saved.length > 0
    ? untranslatedLocales({ ...workshop, ...translated }).length
    : targets.length;
}
