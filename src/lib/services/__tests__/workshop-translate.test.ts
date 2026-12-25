import { describe, expect, it, vi } from 'vitest';

vi.mock('@/db', () => ({ db: {} }));
vi.mock('@/lib/ai/providers', () => ({ callWithFallback: vi.fn(), extractJson: vi.fn() }));

import type { workshops } from '@/db/schema';
import { missingTexts, usableTexts } from '../workshop-translate';

const workshop = {
  title: 'KI im Alltag',
  titleI18n: { en: 'Everyday AI' },
  shortDescription: 'Ein Abend.',
  shortDescriptionI18n: null,
  description: null,
  learningObjectives: [],
  agenda: ['Ankommen', 'Üben'],
  takeaway: 'Ein Plan.',
  detailsI18n: { en: { takeaway: 'A plan.' } },
} as unknown as typeof workshops.$inferSelect;

describe('missingTexts', () => {
  it('asks only for what a language lacks, and never for empty texts', () => {
    expect(missingTexts(workshop, 'en')).toEqual({
      shortDescription: 'Ein Abend.',
      agenda: ['Ankommen', 'Üben'],
    });
  });

  it('asks for everything in a language that has nothing', () => {
    expect(Object.keys(missingTexts(workshop, 'fr'))).toEqual([
      'title',
      'shortDescription',
      'agenda',
      'takeaway',
    ]);
  });
});

describe('usableTexts', () => {
  const source = { title: 'KI im Alltag', agenda: ['Ankommen', 'Üben'] };

  it('takes an answer of the same shape and drops what nobody asked for', () => {
    const answer = { title: 'Everyday AI', agenda: ['Arrive', 'Practise'], extra: 'x' };
    expect(usableTexts(source, answer)).toEqual({
      title: 'Everyday AI',
      agenda: ['Arrive', 'Practise'],
    });
  });

  it('refuses a list that lost a step, an empty text and no answer at all', () => {
    expect(usableTexts(source, { title: ' ', agenda: ['Arrive'] })).toEqual({});
    expect(usableTexts(source, null)).toEqual({});
  });
});
