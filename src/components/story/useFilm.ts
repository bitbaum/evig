import { useCallback, useEffect, useRef, type RefObject } from 'react';
import { FILM_FRAMES, filmFrame, type Film } from '@/config/films';

/** Every 16th picture first, so the whole movement exists early and then fills in. */
function loadingOrder(): number[] {
  const order: number[] = [];
  const seen = new Set<number>();
  for (const step of [16, 8, 4, 2, 1])
    for (let index = 0; index < FILM_FRAMES; index += step)
      if (!seen.has(index)) {
        seen.add(index);
        order.push(index);
      }
  return order;
}

const savesData = () =>
  (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true;

/**
 * Loads a film's pictures once the canvas comes near and draws the one
 * closest to a moment between 0 and 1. Returns `show(moment)`.
 */
export function useFilm(film: Film, canvasRef: RefObject<HTMLCanvasElement | null>) {
  const frames = useRef<(HTMLImageElement | undefined)[]>([]);
  const moment = useRef(0);
  const drawn = useRef<HTMLImageElement>(undefined);

  const draw = useCallback(
    (force = false) => {
      const canvas = canvasRef.current;
      const context = canvas?.getContext('2d');
      if (!canvas || !context) return;
      const wanted = moment.current * (FILM_FRAMES - 1);
      let best: HTMLImageElement | undefined;
      let distance = Infinity;
      frames.current.forEach((frame, index) => {
        if (frame && Math.abs(index - wanted) < distance) {
          best = frame;
          distance = Math.abs(index - wanted);
        }
      });
      if (!best || (best === drawn.current && !force)) return;
      drawn.current = best;
      const { width, height } = canvas;
      const scale = Math.max(width / best.naturalWidth, height / best.naturalHeight);
      const [w, h] = [best.naturalWidth * scale, best.naturalHeight * scale];
      context.drawImage(best, (width - w) / 2, (height - h) / 2, w, h);
    },
    [canvasRef],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const fit = new ResizeObserver(() => {
      const density = Math.min(window.devicePixelRatio, 2);
      canvas.width = Math.round(canvas.clientWidth * density);
      canvas.height = Math.round(canvas.clientHeight * density);
      draw(true);
    });
    fit.observe(canvas);

    let stopped = false;
    const load = async () => {
      const wide = window.matchMedia('(min-width: 768px)').matches;
      const queue = savesData() ? loadingOrder().slice(0, 12) : loadingOrder();
      const next = async () => {
        for (let index = queue.shift(); index !== undefined; index = queue.shift()) {
          if (stopped) return;
          const image = new Image();
          image.src = filmFrame(film, index, wide);
          // A picture that fails is simply not among the ones to choose from.
          const arrived = await image.decode().then(
            () => true,
            () => false,
          );
          if (stopped || !arrived) continue;
          frames.current[index] = image;
          draw();
        }
      };
      await Promise.all(Array.from({ length: 6 }, next));
    };
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        void load();
      },
      { rootMargin: '120% 0px' },
    );
    near.observe(canvas);

    return () => {
      stopped = true;
      near.disconnect();
      fit.disconnect();
    };
  }, [film, canvasRef, draw]);

  return useCallback(
    (next: number) => {
      moment.current = Math.min(1, Math.max(0, next));
      draw();
    },
    [draw],
  );
}
