'use client';

import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';

/**
 * The evig mark as a slow band of drawn light. In its crossing lies the next
 * one, a quarter turn on, and the view drifts towards it without end.
 *
 * Decoration only: hidden from assistive tech, still under reduced motion, and
 * idle whenever it is off screen.
 */

/** Size of each band relative to the one around it. */
const RATIO = 0.2;
/** Seconds until the next band has taken the place of the current one. */
const PERIOD = 95;
const STRANDS = 30;
const SEGMENTS = 220;
/** Where in the cycle a visit begins: the composition at its fullest. */
const START = 24;
const TAU = Math.PI * 2;

type CurvePoint = { x: number; y: number; t: number; nx: number; ny: number };

/** One lemniscate with its normals, computed once. */
const CURVE: CurvePoint[] = (() => {
  const raw = Array.from({ length: SEGMENTS + 1 }, (_, i) => {
    const t = (i / SEGMENTS) * TAU + Math.PI / 2;
    const d = 1 + Math.sin(t) ** 2;
    return { x: Math.cos(t) / d, y: (Math.sin(t) * Math.cos(t)) / d, t };
  });
  return raw.map((p, i) => {
    const a = raw[(i - 1 + SEGMENTS) % SEGMENTS];
    const b = raw[(i + 1) % SEGMENTS];
    const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    return { ...p, nx: -(b.y - a.y) / length, ny: (b.x - a.x) / length };
  });
})();

function paint(
  canvas: HTMLCanvasElement,
  g: CanvasRenderingContext2D,
  seconds: number,
  centered: boolean,
) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const root = document.documentElement;
  const dark = root.classList.contains('dark');
  const style = getComputedStyle(root);
  const ink = style.getPropertyValue('--text-primary').trim();
  const accent = style.getPropertyValue('--accent-action').trim();

  const phase = (seconds / PERIOD) % 1;
  const twist = seconds * 0.05;
  const phone = width < 768;
  const cx = width * (phone || centered ? 0.5 : 0.64);
  const cy = height * (centered ? 0.5 : phone ? 0.33 : 0.42);
  const base = phone ? width * 0.47 : Math.min(width * 0.4, height * 0.72);

  g.globalCompositeOperation = 'source-over';
  g.clearRect(0, 0, width, height);
  if (dark) g.globalCompositeOperation = 'lighter';

  for (let level = -1; level < 4; level++) {
    const depth = level - phase;
    const size = base * RATIO ** depth;
    const alpha =
      depth < -0.05 ? Math.max(0, 1 + (depth + 0.05) * 1.6) : Math.min(1, Math.max(0, 3 - depth));
    if (alpha <= 0 || size < 3) continue;

    const angle = -0.22 + (depth * Math.PI) / 2;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const at = (index: number, strand: number): [number, number] => {
      const p = CURVE[index];
      const half = 0.15 * (0.5 + 0.5 * Math.min(1, Math.hypot(p.x, p.y) * 1.6));
      const offset = half * Math.cos((strand / STRANDS) * TAU + p.t * 3 + twist);
      const x = (p.x + p.nx * offset) * size;
      const y = (p.y + p.ny * offset) * size * 1.12;
      return [cx + x * cos - y * sin, cy + x * sin + y * cos];
    };

    const small = size < 60;
    const segmentStep = small ? 4 : size < 200 ? 2 : 1;
    const strandStep = small ? 3 : size < 200 ? 2 : 1;
    g.lineWidth = 0.8;
    g.strokeStyle = ink;
    for (let strand = 0; strand < STRANDS; strand += strandStep) {
      const front = 0.5 + 0.5 * Math.sin((strand / STRANDS) * TAU + twist);
      g.globalAlpha = alpha * (0.1 + 0.3 * front);
      g.beginPath();
      for (let i = 0; i <= SEGMENTS; i += segmentStep) {
        const [x, y] = at(i % SEGMENTS, strand);
        if (i) g.lineTo(x, y);
        else g.moveTo(x, y);
      }
      g.stroke();
    }

    if (small) continue;
    // Five lights travel the band, each with a short tail.
    g.fillStyle = accent;
    for (let light = 0; light < 5; light++) {
      const head = ((seconds * 0.011 + light / 5 + light * light * 0.037) % 1) * SEGMENTS;
      const strand = (light * 7) % STRANDS;
      for (let tail = 0; tail < 16; tail++) {
        const place = (head - tail * 0.55 + SEGMENTS) % SEGMENTS;
        const index = Math.floor(place);
        const between = place - index;
        const [ax, ay] = at(index, strand);
        const [bx, by] = at((index + 1) % SEGMENTS, strand);
        g.globalAlpha = alpha * (1 - tail / 16) ** 2;
        g.beginPath();
        g.arc(
          ax + (bx - ax) * between,
          ay + (by - ay) * between,
          (tail ? 1.1 : 2.1) * Math.min(1, size / 300 + 0.3),
          0,
          TAU,
        );
        g.fill();
      }
    }
  }
  g.globalAlpha = 1;
}

export function InfinityField({
  centered = false,
  className,
}: {
  /** On its own in a box, instead of behind the opening headline. */
  centered?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const g = canvas?.getContext('2d');
    if (!canvas || !g) return;

    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    let seconds = START;
    let last = 0;
    let frame = 0;
    let visible = false;

    const tick = (now: number) => {
      // A long pause (hidden tab) must not make the drawing jump.
      seconds += Math.min(0.1, (now - last) / 1000);
      last = now;
      paint(canvas, g, seconds, centered);
      frame = requestAnimationFrame(tick);
    };
    const run = () => {
      cancelAnimationFrame(frame);
      paint(canvas, g, seconds, centered);
      if (!visible || still.matches) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };

    const resize = new ResizeObserver(() => {
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = canvas.clientWidth * scale;
      canvas.height = canvas.clientHeight * scale;
      g.setTransform(scale, 0, 0, scale, 0, 0);
      paint(canvas, g, seconds, centered);
    });
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      run();
    });
    const theme = new MutationObserver(run);

    resize.observe(canvas);
    seen.observe(canvas);
    theme.observe(document.documentElement, { attributeFilter: ['class'] });
    still.addEventListener('change', run);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      seen.disconnect();
      theme.disconnect();
      still.removeEventListener('change', run);
    };
  }, [centered]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 h-full w-full',
        centered ? 'ui-infinity-field-centered' : 'ui-infinity-field',
        className,
      )}
    />
  );
}
