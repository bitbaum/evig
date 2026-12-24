/**
 * The films a page can play by scrolling: rendered pictures, one per step. They
 * come from `scripts/pictures/machine-timeline.mjs`, and the moments 0…1 that
 * pages write their words to are the same as there.
 */
export const FILM_FRAMES = 96;

/** `still` is the picture that stands for the whole film when nothing moves. */
export const FILMS = {
  machine: { still: FILM_FRAMES - 1 },
  hand: { still: 56 },
} as const;

export type Film = keyof typeof FILMS;

export const filmFrame = (film: Film, index: number, wide: boolean) =>
  `/${film}/${wide ? 'wide' : 'narrow'}/${String(index).padStart(3, '0')}.webp`;
