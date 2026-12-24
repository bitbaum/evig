'use client';

import Image from 'next/image';
import { useState } from 'react';
import { useTranslations } from 'next-intl';
import type { NavigationGroup } from '@/config/navigation';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';

/**
 * What opens under the header: large words on the left, and on the right a
 * picture and a sentence for the word one is pointing at.
 */
export function MenuPanel({ group, onClose }: { group: NavigationGroup; onClose: () => void }) {
  const t = useTranslations('nav.items');
  const tBadge = useTranslations('nav.badge');
  const [active, setActive] = useState(0);
  const shown = group.items[active] ?? group.items[0];

  return (
    <div className="ui-public-column grid grid-cols-[minmax(0,1fr)_minmax(0,34rem)] gap-16 pb-14 pt-8">
      <ul>
        {group.items.map((item, index) => (
          <li key={item.nameKey} className="ui-menu-rise" style={{ '--i': index } as never}>
            <Link
              href={item.href}
              onClick={onClose}
              onMouseEnter={() => setActive(index)}
              onFocus={() => setActive(index)}
              className={cn(
                'flex min-h-touch items-center gap-3 rounded-md py-1.5 font-display text-3xl tracking-[-0.025em] transition-colors duration-300',
                'focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-action',
                index === active ? 'text-text-primary' : 'text-text-tertiary',
              )}
            >
              {t(item.nameKey as never)}
              {item.badge && (
                <span className="rounded-full bg-action-strong px-2 py-0.5 font-sans text-xs font-semibold tracking-normal text-action-strong-text">
                  {tBadge(item.badge)}
                </span>
              )}
            </Link>
          </li>
        ))}
      </ul>

      <div className="ui-menu-rise" style={{ '--i': 2 } as never} aria-hidden="true">
        <div className="dark ui-picture-ground relative aspect-[16/9] overflow-hidden rounded-3xl">
          {group.items.map((item, index) => (
            <Image
              key={item.nameKey}
              src={item.picture}
              alt=""
              fill
              sizes="34rem"
              className={cn(
                'object-cover transition-[opacity,transform] duration-700 ease-out motion-reduce:transition-none',
                index === active ? 'scale-100 opacity-100' : 'scale-105 opacity-0',
              )}
            />
          ))}
        </div>
        <p className="mt-4 min-h-12 text-text-secondary">{t(shown.descriptionKey as never)}</p>
      </div>
    </div>
  );
}
