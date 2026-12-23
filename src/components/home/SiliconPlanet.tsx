'use client';

import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import {
  PLANET_FRAGMENT,
  PLANET_TALL,
  PLANET_VERTEX,
  PLANET_WIDE,
  START_SECONDS,
} from './silicon-planet';

/** The world turns slowly: 24 pictures a second are plenty. */
const FRAME_MS = 1000 / 24;
const MAX_HEIGHT = 1100;
const MIN_HEIGHT = 540;
/** A computer that needs longer than this keeps the still picture. */
const TOO_SLOW_MS = 60;

function link(gl: WebGL2RenderingContext): WebGLProgram | null {
  const program = gl.createProgram();
  if (!program) return null;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, PLANET_VERTEX],
    [gl.FRAGMENT_SHADER, PLANET_FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

/**
 * The opening picture. The still shows at once and is all that is ever loaded
 * for reduced motion, data saving, or a computer that cannot draw it smoothly;
 * otherwise the same picture starts to move on top of it.
 */
export function SiliconPlanet() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [moving, setMoving] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)');
    const saving = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    if (still.matches || saving) return;

    const gl = canvas.getContext('webgl2', { alpha: false, powerPreference: 'low-power' });
    const program = gl && link(gl);
    if (!gl || !program) return;
    gl.useProgram(program);
    const at = (name: string) => gl.getUniformLocation(program, name);
    const size = at('uSize');
    const time = at('uTime');
    const centre = at('uCentre');
    const radius = at('uRadius');
    const tall = window.matchMedia('(max-width: 767px)');
    const pixel = new Uint8Array(4);

    let height = 0;
    let seconds = START_SECONDS;
    let last = 0;
    let frame = 0;
    let visible = false;
    let drawn = 0;

    const fit = () => {
      const framing = tall.matches ? PLANET_TALL : PLANET_WIDE;
      const wanted = canvas.clientHeight * Math.min(window.devicePixelRatio || 1, 1.5);
      height = Math.round(Math.min(height || MAX_HEIGHT, wanted, MAX_HEIGHT));
      canvas.height = height;
      canvas.width = Math.round(height * framing.aspect);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(size, canvas.width, canvas.height);
      gl.uniform2f(centre, ...framing.centre);
      gl.uniform1f(radius, framing.radius);
    };
    const draw = () => {
      gl.uniform1f(time, seconds);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const stop = () => cancelAnimationFrame(frame);
    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (now - last < FRAME_MS - 2) return;
      seconds += Math.min(0.1, (now - last) / 1000);
      last = now;
      // The third picture is timed to its last pixel. The first two also pay
      // for setting up.
      const start = performance.now();
      draw();
      if (drawn < 3) {
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
        drawn += 1;
        if (drawn < 3) return;
        const took = performance.now() - start;
        if (took > FRAME_MS / 2 && height > MIN_HEIGHT) {
          height = Math.max(MIN_HEIGHT, Math.round(height * 0.7));
          fit();
          draw();
          drawn = 2;
          return;
        }
        if (took > TOO_SLOW_MS) {
          stop();
          setMoving(false);
          seen.disconnect();
          return;
        }
        setMoving(true);
      }
    };
    const run = () => {
      stop();
      if (!visible || still.matches || document.hidden) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      run();
    });
    const lost = (event: Event) => {
      event.preventDefault();
      stop();
      setMoving(false);
      seen.disconnect();
    };
    const refit = () => {
      fit();
      draw();
    };

    fit();
    seen.observe(canvas);
    window.addEventListener('resize', refit);
    document.addEventListener('visibilitychange', run);
    still.addEventListener('change', run);
    canvas.addEventListener('webglcontextlost', lost);
    return () => {
      stop();
      seen.disconnect();
      window.removeEventListener('resize', refit);
      document.removeEventListener('visibilitychange', run);
      still.removeEventListener('change', run);
      canvas.removeEventListener('webglcontextlost', lost);
    };
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <picture>
        <source media="(max-width: 767px)" srcSet="/home/planet-tall.webp" />
        {/* The one picture that decides how fast the page feels: sent as it is. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/home/planet-wide.webp"
          alt=""
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </picture>
      <canvas
        ref={ref}
        className={cn(
          'absolute inset-0 h-full w-full object-cover transition-opacity duration-1000',
          moving ? 'opacity-100' : 'opacity-0',
        )}
      />
    </div>
  );
}
