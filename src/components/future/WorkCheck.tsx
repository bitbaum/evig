'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { FIRST_TASKS, OUTCOMES, TASKS, type TaskId } from '@/config/future';
import { Link } from '@/i18n/navigation';

/** Pick what your days consist of and see what becomes of each part. */
export function WorkCheck() {
  const t = useTranslations('future.check');
  const [picked, setPicked] = useState<readonly TaskId[]>(FIRST_TASKS);
  const toggle = (id: TaskId) =>
    setPicked((now) => (now.includes(id) ? now.filter((other) => other !== id) : [...now, id]));

  return (
    <>
      <div role="group" aria-label={t('pick')} className="mt-10 flex flex-wrap gap-2 sm:mt-12">
        {TASKS.map(({ id }) => (
          <Button
            key={id}
            type="button"
            variant={picked.includes(id) ? 'primary' : 'outline'}
            aria-pressed={picked.includes(id)}
            onClick={() => toggle(id)}
            className="min-h-11"
          >
            {t(`tasks.${id}`)}
          </Button>
        ))}
      </div>

      <div aria-live="polite" className="mt-14 grid gap-12 sm:mt-20 lg:grid-cols-3 lg:gap-10">
        {OUTCOMES.map(({ id, href }) => {
          const tasks = TASKS.filter((task) => task.outcome === id && picked.includes(task.id));
          return (
            <div
              key={id}
              data-empty={tasks.length === 0}
              className="ui-work-outcome flex flex-col border-t border-strong pt-6"
            >
              <p className="font-display text-6xl tracking-tight tabular-nums text-text-primary">
                {tasks.length}
              </p>
              <h3 className="ui-public-card-title mt-4">{t(`outcomes.${id}.title`)}</h3>
              <p className="mt-2 text-text-primary lg:min-h-12">
                {tasks.map((task) => t(`tasks.${task.id}`)).join(' · ')}
              </p>
              <p className="ui-public-card-body">{t(`outcomes.${id}.body`)}</p>
              <Link href={href} className="ui-public-link mt-4">
                {t(`outcomes.${id}.cta`)}
              </Link>
            </div>
          );
        })}
      </div>
      <p className="mt-12 text-sm text-text-tertiary">{t('note')}</p>
    </>
  );
}
