'use client';

import { useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { DISTROS, type DistroId } from '@/config/linux';
import { cn } from '@/lib/utils';
import { DesktopSketch, type DeskWindow } from './DesktopSketch';

export interface DistroTexts {
  need: string;
  why: string;
  feel: string;
  example: string;
  /** What it is good for, and what to know before. */
  details: ReactNode;
}

interface LinuxTryLabels {
  needs: string;
  menu: string;
  files: string;
  browser: string;
  drawn: string;
  prompt: string;
  example: string;
}

/**
 * Choose by what matters to you or by name; the laptop shows what living with
 * it looks like.
 */
export function LinuxTry({
  labels,
  texts,
}: {
  labels: LinuxTryLabels;
  texts: Record<DistroId, DistroTexts>;
}) {
  const [id, setId] = useState<DistroId>(DISTROS[0].id);
  const [open, setOpen] = useState<DeskWindow | null>('menu');
  const distro = DISTROS.find((entry) => entry.id === id)!;
  const text = texts[id];

  const pick = (next: DistroId) => {
    setId(next);
    setOpen('menu');
  };

  return (
    <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
      <div role="group" aria-label={labels.needs} className="order-2 lg:order-1">
        <ul className="divide-y divide-subtle border-y border-subtle">
          {DISTROS.map((entry) => {
            const picked = entry.id === id;
            return (
              <li key={entry.id}>
                <Button
                  type="button"
                  variant="ghost"
                  aria-pressed={picked}
                  onClick={() => pick(entry.id)}
                  className="h-auto min-h-touch w-full flex-col items-start gap-0.5 whitespace-normal rounded-none px-0 py-3.5 text-left hover:bg-transparent"
                >
                  <span
                    className={cn(
                      'font-display text-xl font-normal tracking-[-0.02em] transition-colors duration-300 sm:text-2xl',
                      picked ? 'text-text-primary' : 'text-text-tertiary',
                    )}
                  >
                    {texts[entry.id].need}
                  </span>
                  <span
                    className={cn(
                      'text-sm font-normal transition-colors duration-300',
                      picked ? 'text-action' : 'text-text-muted',
                    )}
                  >
                    {entry.name}
                  </span>
                </Button>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="order-1 lg:sticky lg:top-24 lg:order-2 lg:self-start">
        <div className="ui-laptop">
          <DesktopSketch
            key={id}
            distro={distro}
            open={open}
            prompt={labels.prompt}
            said={text.example}
          />
        </div>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          {(['menu', 'files', 'browser'] as const).map((kind) => (
            <Button
              key={kind}
              type="button"
              variant="ghost"
              aria-pressed={open === kind}
              onClick={() => setOpen(open === kind ? null : kind)}
              className={cn(
                'min-h-touch rounded-full border px-5 font-normal',
                open === kind
                  ? 'border-strong text-text-primary'
                  : 'border-default text-text-secondary',
              )}
            >
              {labels[kind]}
            </Button>
          ))}
        </div>
        <p className="mt-3 text-center text-sm text-text-tertiary">{labels.drawn}</p>
      </div>

      <div key={id} aria-live="polite" className="ui-menu-rise order-3 lg:col-span-2">
        <h3 className="ui-public-display-lg">{distro.name}</h3>
        <p className="ui-public-section-lede mt-4">{text.feel}</p>
        <p className="mt-4 max-w-2xl text-text-secondary">{text.why}</p>
        <p className="mt-4 max-w-2xl text-text-secondary">
          <span className="text-text-tertiary">{labels.example}: </span>
          {text.example}
        </p>
        {text.details}
      </div>
    </div>
  );
}
