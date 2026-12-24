'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import type { BuildConfigId } from '@/config/builds';
import { cn } from '@/lib/utils';

interface Use {
  id: string;
  config: BuildConfigId;
  title: string;
  why: string;
}

interface Config {
  id: BuildConfigId;
  title: string;
  body: string;
  specs: { name: string; value: string }[];
  href: string;
}

/** Say what you want to do; the configuration that is enough for it lights up. */
export function ConfigChooser({
  question,
  choose,
  uses,
  configs,
}: {
  question: string;
  choose: string;
  uses: Use[];
  configs: Config[];
}) {
  const [picked, setPicked] = useState<Use>();

  return (
    <>
      <div role="group" aria-label={question} className="mt-12 sm:mt-16">
        <p className="font-medium text-text-primary">{question}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {uses.map((use) => (
            <Button
              key={use.id}
              type="button"
              variant="ghost"
              aria-pressed={picked?.id === use.id}
              onClick={() => setPicked(picked?.id === use.id ? undefined : use)}
              className={cn(
                'min-h-touch rounded-full border px-5 text-base font-normal',
                picked?.id === use.id
                  ? 'border-transparent bg-action-strong text-action-strong-text hover:bg-action-strong hover:text-action-strong-text'
                  : 'border-default text-text-primary',
              )}
            >
              {use.title}
            </Button>
          ))}
        </div>
        <div className="ui-fold" data-open={picked !== undefined} aria-live="polite">
          <div className="overflow-hidden">
            <p className="ui-public-display-md max-w-[36ch] pt-10">{picked?.why}</p>
          </div>
        </div>
      </div>

      <ul className="mt-12 grid gap-4 lg:grid-cols-3 lg:gap-5">
        {configs.map((config) => (
          <li
            key={config.id}
            className={cn(
              'ui-public-card transition-[opacity,box-shadow] duration-500',
              picked?.config === config.id && 'ring-2 ring-action',
              picked && picked.config !== config.id && 'opacity-45',
            )}
          >
            <h3 className="font-display text-3xl tracking-tight text-text-primary">
              {config.title}
            </h3>
            <p className="mt-3 leading-relaxed text-text-secondary lg:min-h-[6.5rem]">
              {config.body}
            </p>
            <dl className="mt-6 border-t border-subtle">
              {config.specs.map(({ name, value }) => (
                <div
                  key={name}
                  className="flex items-baseline justify-between gap-4 border-b border-subtle py-3"
                >
                  <dt className="text-sm text-text-tertiary">{name}</dt>
                  <dd className="text-lg tabular-nums text-text-primary">{value}</dd>
                </div>
              ))}
            </dl>
            <a href={config.href} className="ui-public-link mt-6 self-start">
              {choose}
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
