import { ROUTES } from '@/config/routes';

/**
 * The page about what AI and robots change. Structure here, words in the
 * message files under `future.*`, paired by id.
 */

/** Addresses of workshops this page sends people to (migration 150). */
export const WORKSHOP_LINKS = {
  work: `${ROUTES.public.workshops}/ki-in-deinem-beruf`,
  change: `${ROUTES.public.workshops}/dein-beruf-im-wandel`,
  real: `${ROUTES.public.workshops}/echt-oder-gefaelscht`,
  own: `${ROUTES.public.workshops}/ki-auf-dem-eigenen-computer`,
  robots: `${ROUTES.public.workshops}/roboter-verstehen-und-steuern`,
} as const;

/** The moments of the film `hand` (config/films.ts). */
export const HAND_CHAPTERS = [
  { id: 'power', from: 0, to: 0.2 },
  { id: 'whose', from: 0.2, to: 0.42 },
  { id: 'open', from: 0.42, to: 0.62 },
  { id: 'people', from: 0.62, to: 0.82 },
  { id: 'everyone', from: 0.82, to: 1.01 },
] as const;

/**
 * The questions a society has to answer now. Each says what is happening, what
 * evig does about it today, and what evig cannot do yet. The last one stays in:
 * a promise nobody can check helps no one.
 */
export const QUESTIONS = [
  { id: 'work', href: ROUTES.public.workshops },
  { id: 'owners', href: ROUTES.public.builders },
  { id: 'access', href: ROUTES.public.access },
  { id: 'truth', href: WORKSHOP_LINKS.real },
  { id: 'self', href: WORKSHOP_LINKS.own },
  { id: 'robots', href: '/services/ai-robotics' },
] as const;

export const WORK_ANCHOR = 'work';

/**
 * What happens to a piece of work: `machine` does most of it already, `both`
 * goes best together, `person` stays with people for now. evig's own
 * assessment; look at it again whenever the page is touched.
 */
export const OUTCOMES = [
  { id: 'machine', href: WORKSHOP_LINKS.change },
  { id: 'both', href: WORKSHOP_LINKS.work },
  { id: 'person', href: WORKSHOP_LINKS.robots },
] as const;

export type Outcome = (typeof OUTCOMES)[number]['id'];

export const TASKS = [
  { id: 'write', outcome: 'machine' },
  { id: 'care', outcome: 'person' },
  { id: 'plan', outcome: 'both' },
  { id: 'translate', outcome: 'machine' },
  { id: 'craft', outcome: 'person' },
  { id: 'code', outcome: 'both' },
  { id: 'data', outcome: 'machine' },
  { id: 'teach', outcome: 'both' },
  { id: 'negotiate', outcome: 'person' },
  { id: 'minutes', outcome: 'machine' },
  { id: 'design', outcome: 'both' },
  { id: 'cook', outcome: 'person' },
  { id: 'research', outcome: 'both' },
  { id: 'decide', outcome: 'person' },
  { id: 'numbers', outcome: 'both' },
] as const satisfies readonly { id: string; outcome: Outcome }[];

export type TaskId = (typeof TASKS)[number]['id'];

/** Picked when the page opens, one of each kind, so the answer is not empty. */
export const FIRST_TASKS: readonly TaskId[] = ['write', 'plan', 'care'];
