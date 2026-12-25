import { z } from 'zod';
import { WORKSHOP_CATEGORIES, WORKSHOP_LEVELS } from '@/config/workshops';

const ids = (list: { id: string }[]) => list.map(({ id }) => id) as [string, ...string[]];
const text = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((value) => value || null)
    .nullable()
    .default(null);

export const WorkshopDateSchema = z.object({
  startDate: z.iso.datetime({ offset: true }),
  location: z.string().trim().min(2, 'Ort fehlt').max(200),
  instructor: text(200),
});

/** What the team fills in for a workshop, on one page. */
export const WorkshopEditSchema = z
  .object({
    title: z.string().trim().min(3, 'Titel fehlt').max(200),
    shortDescription: z.string().trim().min(10, 'Sag in einem Satz, worum es geht').max(500),
    description: text(5000),
    category: z.enum(ids(WORKSHOP_CATEGORIES)),
    level: z.enum(ids(WORKSHOP_LEVELS)),
    durationMinutes: z.int().min(15).max(2880),
    maxParticipants: z.int().min(1).max(200),
    /** Null: not decided yet. The page then says so instead of "free". */
    priceCents: z.int().min(0).max(1_000_000).nullable(),
    learningObjectives: z.array(z.string().trim().min(1).max(300)).max(12),
    /** The steps of the day, in order. */
    agenda: z.array(z.string().trim().min(1).max(300)).max(12).default([]),
    /** What one leaves with, in a sentence. */
    takeaway: text(500),
    /** Something to paste into an AI at home, before deciding to come. */
    tryPrompt: text(2000),
    targetAudience: text(1000),
    prerequisites: text(1000),
    materialsRequired: text(1000),
    isActive: z.boolean(),
    /** New dates to add; existing ones are changed on their own page. */
    dates: z.array(WorkshopDateSchema).max(20).default([]),
  })
  .refine(({ dates, priceCents }) => dates.length === 0 || priceCents !== null, {
    path: ['priceCents'],
    message: 'Wer einen Termin bucht, muss den Preis kennen. Trag ihn ein, auch wenn er 0 ist.',
  });

export type WorkshopEditInput = z.infer<typeof WorkshopEditSchema>;
