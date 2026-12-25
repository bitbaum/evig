import type { workshops } from '@/db/schema';
import { defaultLocale, locales } from '@/i18n/routing';

// Which texts of a workshop exist in which language. No model in here: the
// admin list reads this while rendering (see no-background-ai.test.ts).

type Workshop = Pick<
  typeof workshops.$inferSelect,
  | keyof typeof OWN_COLUMN
  | (typeof OWN_COLUMN)[keyof typeof OWN_COLUMN]
  | (typeof SHARED)[number]
  | 'detailsI18n'
>;
export type Texts = Record<string, string | string[]>;

export const TARGETS = locales.filter((locale) => locale !== defaultLocale);
/** Texts with a translation column of their own; the rest share `detailsI18n`. */
const OWN_COLUMN = {
  title: 'titleI18n',
  shortDescription: 'shortDescriptionI18n',
  description: 'descriptionI18n',
  learningObjectives: 'learningObjectivesI18n',
} as const;
export const SHARED = [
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

/** Languages in which a visitor still reads some of the workshop in German. */
export const untranslatedLocales = (workshop: Workshop) =>
  TARGETS.filter((locale) => Object.keys(missingTexts(workshop, locale)).length > 0);
