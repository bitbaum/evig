/**
 * The machine, from closed lid to working computer, as a function of 0…1.
 * The page writes its words to the same chapters: src/config/machine.ts.
 */
export const FRAMES = 96;

const mix = (a, b, t) => a + (b - a) * t;
const ease = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/** Where the camera stands: moment, eye, aim, lens. */
const MACHINE_CAMERA = [
  [0.0, [-3.6, 1.9, 6.6], [0, 0.18, 0], 2.55],
  [0.06, [-3.6, 2.0, 6.6], [0, 0.22, 0], 2.55],
  [0.2, [-4.6, 3.5, 8.2], [0, 1.28, 0], 2.2],
  [0.26, [-4.4, 3.5, 8.2], [0, 1.28, 0], 2.2],
  [0.34, [-1.9, 3.5, 5.9], [0.42, 1.02, -0.25], 2.5],
  [0.42, [-1.1, 3.4, 5.9], [0.5, 1.02, -0.25], 2.6],
  [0.52, [1.5, 3.2, 5.7], [0.45, 1.02, -0.15], 2.7],
  [0.57, [1.7, 3.1, 5.7], [0.4, 1.02, -0.15], 2.7],
  [0.66, [-2.6, 2.7, 6.9], [0, 0.72, 0.1], 2.35],
  [0.72, [-3.2, 2.6, 6.9], [0, 0.74, 0.1], 2.35],
  [0.78, [-3.4, 3.2, 4.6], [-0.62, 1.04, -0.3], 2.7],
  [0.83, [-3.7, 3.0, 4.8], [-0.55, 1.04, -0.3], 2.6],
  [0.91, [-3.8, 2.1, 6.7], [0, 0.4, -0.1], 2.5],
  [1.0, [-3.7, 2.0, 6.6], [-0.05, 0.8, -0.35], 2.62],
];

function camera(t, CAMERA = MACHINE_CAMERA) {
  const i = Math.max(
    1,
    CAMERA.findIndex(([at]) => at >= t),
  );
  const [a, b] = [CAMERA[i - 1], CAMERA[i]];
  const k = ease(a[0], b[0], t);
  const eye = a[1].map((v, n) => mix(v, b[1][n], k));
  const aim = a[2].map((v, n) => mix(v, b[2][n], k));
  const focus = Math.hypot(...eye.map((v, n) => v - aim[n]));
  return { uEye: eye, uAim: aim, uLens: [mix(a[3], b[3], k), 0.012, focus, 0] };
}

export function machineAt(t) {
  const landed = (from, to) => ease(from, to - 0.02, t) * (1 - ease(to, to + 0.05, t));
  return {
    uScene: 7,
    ...camera(t),
    uOpen: ease(0.06, 0.2, t) - ease(0.83, 0.915, t),
    uTop: ease(0.25, 0.32, t) - ease(0.8, 0.87, t),
    uMem: ease(0.28, 0.42, t),
    uSsd: ease(0.43, 0.56, t),
    uBat: ease(0.57, 0.71, t),
    uFan: 26 * Math.max(0, t - 0.7) ** 1.5 * 6,
    uLid: 1.88 * ease(0.9, 0.985, t),
    uLit: ease(0.945, 1, t),
    uGlow: 0.25 + 0.75 * Math.max(landed(0.3, 0.42), landed(0.45, 0.56), landed(0.62, 0.71)),
  };
}

const still = (uScene, uEye, uAim, fov, aperture, focusOn, more = {}) => ({
  uScene,
  uEye,
  uAim,
  uLens: [fov, aperture, Math.hypot(...uEye.map((v, n) => v - focusOn[n])), 0],
  uOpen: 0,
  uTop: 0,
  uLid: 0,
  uLit: 0,
  uMem: 1,
  uSsd: 1,
  uBat: 1,
  uFan: 0,
  uGlow: 1,
  ...more,
});

/** The single pictures that show the work itself. */
export const STILLS = {
  bench: still(8, [-3.2, 4.0, 6.2], [0.35, 0.3, 0.45], 2.25, 0.03, [0.6, 0.2, 0], {
    uTop: 9,
    uMem: 0.84,
  }),
  tower: still(9, [-5.4, 2.5, 7.2], [0, 1.52, 0], 2.3, 0.02, [-0.4, 1.4, 0.6], { uGlow: 0.6 }),
  // What is coming: a hall of robots, one of them awake; and a hand reaching out.
  robots: still(12, [-1.15, 1.95, 3.1], [0.35, 1.45, -1.2], 1.75, 0.035, [0, 1.72, 0.2]),
  reach: still(13, [-1.2, 1.9, 6.2], [0.15, 1.12, 0], 2.35, 0.03, [-0.6, 1.2, 0.4]),
  stick: still(10, [-2.9, 1.0, 6.3], [-0.95, 0.52, 1.6], 1.9, 0.035, [-1.45, 0.12, 3.2], {
    uLid: 1.88,
    uLit: 1,
    uGlow: 0.5,
  }),
};

/** The hand that opens (scene 11), as a function of 0…1. Words: src/config/future.ts. */
const HAND_CAMERA = [
  [0.0, [-1.6, 1.5, 5.4], [0, 1.25, 0], 2.7],
  [0.16, [-1.9, 2.2, 5.6], [0, 1.3, 0], 2.55],
  [0.36, [-1.5, 2.9, 5.7], [0, 1.35, 0], 2.45],
  [0.6, [0.4, 3.3, 5.8], [0, 1.4, 0], 2.4],
  [0.82, [2.6, 2.3, 5.6], [0, 1.5, 0], 2.3],
  [1.0, [0.2, 1.7, 6.8], [0, 1.95, 0], 2.2],
];

export function handAt(t) {
  return {
    ...still(11, [0, 0, 1], [0, 0, 0], 1, 0, [0, 0, 0]),
    ...camera(t, HAND_CAMERA),
    uOpen: ease(0.06, 0.34, t),
    uTop: 0.35 * ease(0.2, 0.5, t) + 1.5 * ease(0.82, 1, t),
    uGlow: 0.35 + 0.65 * ease(0.1, 0.4, t),
  };
}
