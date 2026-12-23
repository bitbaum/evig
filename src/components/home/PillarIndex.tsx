'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

export interface PillarEntry {
  id: string;
  title: string;
  body: string;
  cta: string;
  href: string;
}

/**
 * What evig does. On a wide screen an index: point at a line and its text
 * appears beside it. On a phone, cards to swipe through.
 */
export function PillarIndex({ items }: { items: PillarEntry[] }) {
  const [active, setActive] = useState(items[0]?.id);

  return (
    <>
      <ul className="relative mt-14 hidden min-h-[24rem] md:block">
        {items.map((item) => {
          const isActive = item.id === active;
          return (
            <li key={item.id}>
              <Button
                type="button"
                variant="ghost"
                aria-expanded={isActive}
                aria-controls={`pillar-${item.id}`}
                onClick={() => setActive(item.id)}
                onMouseEnter={() => setActive(item.id)}
                onFocus={() => setActive(item.id)}
                className={cn(
                  'w-[48%] justify-start gap-4 whitespace-normal rounded-none px-0 py-4 text-left font-display text-2xl font-normal tracking-[-0.015em] duration-300 hover:bg-transparent',
                  isActive ? 'text-text-primary' : 'text-text-tertiary',
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'h-2 w-2 shrink-0 rounded-full transition-colors duration-300',
                    isActive ? 'bg-action' : 'bg-transparent',
                  )}
                />
                {item.title}
              </Button>
              <div
                id={`pillar-${item.id}`}
                className={cn(
                  'absolute right-0 top-3 w-[44%] transition-opacity duration-500',
                  isActive ? 'visible opacity-100' : 'invisible opacity-0',
                )}
              >
                <p className="text-lg leading-relaxed text-text-secondary">{item.body}</p>
                <Link href={item.href} className="ui-public-link mt-4">
                  {item.cta}
                </Link>
              </div>
            </li>
          );
        })}
      </ul>

      <ul className="ui-public-swipe mt-9 md:hidden">
        {items.map((item) => (
          <li key={item.id} className="ui-public-card w-[86%] shrink-0 snap-center">
            <h3 className="ui-public-card-title">{item.title}</h3>
            <p className="ui-public-card-body">{item.body}</p>
            <Link href={item.href} className="ui-public-link mt-auto pt-4">
              {item.cta}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
