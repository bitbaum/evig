/** The machine that opens itself (`machine` in config/films.ts): where each part arrives. */

/** `from`…`to` is where the part travels; `rest` is where it sits in view. */
export const MACHINE_PARTS = [
  { id: 'memory', from: 0.27, to: 0.43, rest: 0.415 },
  { id: 'storage', from: 0.43, to: 0.57, rest: 0.55 },
  { id: 'battery', from: 0.57, to: 0.715, rest: 0.7 },
  { id: 'cooling', from: 0.715, to: 0.86, rest: 0.81 },
] as const;

/** From here on the machine is whole again and its screen comes on. */
export const MACHINE_DONE_AT = 0.9;
