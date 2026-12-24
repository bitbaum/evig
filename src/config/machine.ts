/**
 * The machine that opens itself: rendered frames, and where each part arrives.
 * The pictures come from `scripts/pictures/machine-timeline.mjs`; the moments
 * here are the same 0…1 as there.
 */
export const MACHINE_FRAMES = 96;

export const machineFrame = (index: number, wide: boolean) =>
  `/machine/${wide ? 'wide' : 'narrow'}/${String(index).padStart(3, '0')}.webp`;

/** `from`…`to` is where the part travels; `rest` is where it sits in view. */
export const MACHINE_PARTS = [
  { id: 'memory', from: 0.27, to: 0.43, rest: 0.415 },
  { id: 'storage', from: 0.43, to: 0.57, rest: 0.55 },
  { id: 'battery', from: 0.57, to: 0.715, rest: 0.7 },
  { id: 'cooling', from: 0.715, to: 0.86, rest: 0.81 },
] as const;

/** From here on the machine is whole again and its screen comes on. */
export const MACHINE_OPENS_AT = 0.07;
export const MACHINE_DONE_AT = 0.9;
