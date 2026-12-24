'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { MACHINE_PARTS } from '@/config/machine';
import { cn } from '@/lib/utils';
import { useFilm } from '@/components/story/useFilm';

export interface MachinePart {
  id: string;
  title: string;
  body: string;
  /** For a part that does not go into a laptop. */
  picture?: string;
}

/** Name a part and the machine opens to it. */
export function MachineParts({ parts }: { parts: MachinePart[] }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const show = useFilm('machine', canvas);
  const now = useRef(0);
  const [active, setActive] = useState(parts[0].id);

  useEffect(() => {
    const target = MACHINE_PARTS.find(({ id }) => id === active)?.rest;
    if (target === undefined) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      now.current = target;
      show(target);
      return;
    }
    let frame = 0;
    let last = performance.now();
    const step = (time: number) => {
      const passed = Math.min(50, time - last);
      last = time;
      now.current += (target - now.current) * (1 - Math.exp(-passed / 420));
      show(now.current);
      if (Math.abs(target - now.current) > 0.002) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [active, show]);

  return (
    <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] lg:gap-14">
      <div className="dark ui-picture-ground relative order-first aspect-[4/3] overflow-hidden rounded-3xl lg:order-last">
        <canvas ref={canvas} className="h-full w-full" aria-hidden="true" />
        {parts.map(
          ({ id, picture }) =>
            picture && (
              <Image
                key={id}
                src={picture}
                alt=""
                fill
                sizes="(max-width: 1023px) 100vw, 55vw"
                className={cn(
                  'object-cover transition-opacity duration-700',
                  id === active ? 'opacity-100' : 'opacity-0',
                )}
              />
            ),
        )}
      </div>
      <ul className="divide-y divide-subtle border-y border-subtle">
        {parts.map((part) => {
          const open = part.id === active;
          return (
            <li key={part.id}>
              <Button
                type="button"
                variant="ghost"
                aria-expanded={open}
                aria-controls={`part-${part.id}`}
                onClick={() => setActive(part.id)}
                className={cn(
                  'h-auto min-h-touch w-full justify-start whitespace-normal rounded-none px-0 py-4 text-left font-display text-2xl font-normal tracking-[-0.02em] hover:bg-transparent',
                  open ? 'text-text-primary' : 'text-text-tertiary',
                )}
              >
                {part.title}
              </Button>
              <div id={`part-${part.id}`} className="ui-fold" data-open={open}>
                <p className="overflow-hidden text-text-secondary">
                  <span className="block pb-5">{part.body}</span>
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
