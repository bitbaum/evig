import { describe, expect, it } from 'vitest';
import { WorkshopEditSchema } from '@/lib/schemas/workshop-edit';

const workshop = {
  title: 'Echt oder gefälscht?',
  shortDescription: 'Du untersuchst Beispiele und lernst, sie zu prüfen.',
  category: 'privacy',
  level: 'all',
  durationMinutes: 90,
  maxParticipants: 12,
  priceCents: null,
  learningObjectives: ['Eine Nachricht in einer Minute überprüfen'],
  isActive: true,
};
const date = { startDate: '2027-01-16T18:00:00.000Z', location: 'Online' };

describe('WorkshopEditSchema', () => {
  it('accepts a workshop without a price or a date', () => {
    const parsed = WorkshopEditSchema.parse(workshop);
    expect(parsed.priceCents).toBeNull();
    expect(parsed.dates).toEqual([]);
  });

  it('refuses a date while the price is open, because the booking would be free', () => {
    const result = WorkshopEditSchema.safeParse({ ...workshop, dates: [date] });
    expect(result.error?.issues[0].path).toEqual(['priceCents']);
  });

  it('accepts a date once the price is known, free included', () => {
    const parsed = WorkshopEditSchema.parse({ ...workshop, priceCents: 0, dates: [date] });
    expect(parsed.dates[0].location).toBe('Online');
  });

  it('refuses a topic the public page has no name for', () => {
    expect(WorkshopEditSchema.safeParse({ ...workshop, category: 'repair' }).success).toBe(false);
  });

  it('stores an empty text as nothing', () => {
    expect(WorkshopEditSchema.parse({ ...workshop, description: '  ' }).description).toBeNull();
  });
});
