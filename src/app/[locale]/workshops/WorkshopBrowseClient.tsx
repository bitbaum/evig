'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { PictureSection } from '@/components/home/PictureSection';
import { LineList } from '@/components/layout/LineList';
import { Button } from '@/components/ui/button';
import type { WorkshopWithInstances } from '@/components/workshops/types';
import { ROUTES } from '@/config/routes';
import {
  WORKSHOP_CATEGORIES,
  WORKSHOP_INSTANCE_STATUS,
  normalizeCategoryId,
  normalizeLevelId,
} from '@/config/workshops';
import { Link } from '@/i18n/navigation';
import { formatDateTimeWithWeekday } from '@/lib/date-formats';
import { formatCentsToChf } from '@/lib/pricing';

/** Free to use at once, whatever the calendar says. */
const MEANWHILE = [
  { id: 'openSource', href: ROUTES.public.openSourceSolutions },
  { id: 'linux', href: ROUTES.public.linuxOpenSource },
] as const;

const PLACES = ['online', 'zurich', 'yours'] as const;
const PROGRAMME = 'programme';
/** A filter over fewer than this is only in the way. */
const FILTER_FROM = 7;

const nextDateOf = (workshop: WorkshopWithInstances) =>
  (workshop.instances ?? []).find(
    ({ status, start_date }) =>
      status === WORKSHOP_INSTANCE_STATUS.SCHEDULED && new Date(start_date) > new Date(),
  );

/** What has a date comes first, soonest first; the rest as the team has ordered it. */
function inOrder(workshops: WorkshopWithInstances[]) {
  const when = (workshop: WorkshopWithInstances) => {
    const next = nextDateOf(workshop);
    return next ? Date.parse(next.start_date) : Infinity;
  };
  return workshops.toSorted((a, b) => {
    const [first, second] = [when(a), when(b)];
    return first === second ? 0 : first - second;
  });
}

export default function WorkshopBrowseClient({
  workshops,
}: {
  workshops: WorkshopWithInstances[];
}) {
  const t = useTranslations('workshops');
  const [topic, setTopic] = useState<string | null>(null);

  const topics = WORKSHOP_CATEGORIES.filter(({ id }) =>
    workshops.some(({ category }) => normalizeCategoryId(category) === id),
  );
  const shown = inOrder(workshops).filter(
    ({ category }) => topic === null || normalizeCategoryId(category) === topic,
  );

  return (
    <>
      <PictureSection src="/home/reach.webp" side="right" title={t('learn.title')} level={1}>
        <p className="ui-public-section-lede mt-6">{t('learn.body')}</p>
        <div className="ui-public-cta-row">
          <a href={`#${PROGRAMME}`} className="ui-public-cta">
            {t('programme.cta')}
          </a>
          <Link href={ROUTES.public.workshopsPropose} className="ui-public-cta-ghost">
            {t('browse.proposeButton')}
          </Link>
        </div>
      </PictureSection>

      <section id={PROGRAMME} className="ui-public-column scroll-mt-16 pt-20 sm:pt-28">
        <h2 className="ui-public-display-lg">{t('programme.title')}</h2>
        <p className="ui-public-section-lede mt-6">
          {workshops.length > 0 ? t('programme.lede') : t('browse.emptyAll.subtitle')}
        </p>

        {workshops.length >= FILTER_FROM && topics.length > 1 && (
          <div
            role="group"
            aria-label={t('browse.filterCategory')}
            className="-mx-5 mt-10 flex gap-2 overflow-x-auto px-5 pb-2 sm:mx-0 sm:mt-12 sm:flex-wrap sm:px-0"
          >
            {[null, ...topics.map(({ id }) => id)].map((id) => (
              <Button
                key={id ?? 'all'}
                type="button"
                variant={id === topic ? 'primary' : 'outline'}
                aria-pressed={id === topic}
                onClick={() => setTopic(id)}
                className="min-h-11 shrink-0"
              >
                {id ? t(`categories.${id}` as never) : t('browse.allCategories')}
              </Button>
            ))}
          </div>
        )}

        <ul className="mt-12 sm:mt-16">
          {shown.map((workshop) => {
            const next = nextDateOf(workshop);
            const level = normalizeLevelId(workshop.level);
            const facts = [
              workshop.duration,
              level && t(`levels.${level}` as never),
              workshop.price_cents === null
                ? t('programme.priceOpen')
                : workshop.price_cents === 0
                  ? t('browse.free')
                  : formatCentsToChf(workshop.price_cents),
            ].filter(Boolean);
            const free = next
              ? (next.max_participants ?? workshop.max_participants) - next.current_participants
              : null;
            return (
              <li key={workshop.id}>
                <Link
                  href={`${ROUTES.public.workshops}/${workshop.slug}`}
                  className="group grid gap-4 border-t border-subtle py-8 md:grid-cols-[1.3fr_1fr] md:gap-12 md:py-10"
                >
                  <div>
                    <h3 className="font-display text-2xl tracking-tight text-text-primary transition-colors group-hover:text-action sm:text-3xl">
                      {workshop.title}
                    </h3>
                    <p className="mt-3 text-lg leading-relaxed text-text-secondary">
                      {workshop.description}
                    </p>
                    {workshop.takeaway && (
                      <p className="mt-4 leading-relaxed text-text-primary">
                        <span className="text-text-tertiary">{t('detail.takeaway')}: </span>
                        {workshop.takeaway}
                      </p>
                    )}
                  </div>
                  <div className="md:pt-2 md:text-right">
                    <p className="font-medium text-text-primary">
                      {next ? formatDateTimeWithWeekday(next.start_date) : t('programme.dateOpen')}
                    </p>
                    {next?.location && <p className="mt-1 text-text-secondary">{next.location}</p>}
                    <p className="mt-1 text-text-secondary">{facts.join(' · ')}</p>
                    {workshop.user_registered ? (
                      <p className="mt-1 text-action">{t('browse.registered')}</p>
                    ) : (
                      free !== null && (
                        <p className="mt-1 text-text-secondary">
                          {free > 0 ? t('browse.spotsLeft', { count: free }) : t('browse.soldOut')}
                        </p>
                      )
                    )}
                    {!next && (
                      <span className="ui-public-link mt-2">{t('programme.interest')}</span>
                    )}
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="ui-public-column py-20 sm:py-28 lg:py-36">
        <h2 className="ui-public-display-lg">{t('places.title')}</h2>
        <LineList
          className="mt-12 sm:mt-16"
          items={PLACES.map((id) => ({
            id,
            title: t(`places.${id}.title`),
            body: t(`places.${id}.body`),
            link:
              id === 'yours'
                ? { href: ROUTES.public.contact, label: t('places.yours.cta') }
                : undefined,
          }))}
        />
      </section>

      <section className="bg-surface-inset">
        <div className="ui-public-column py-20 sm:py-28">
          <h2 className="ui-public-display-lg">{t('browse.meanwhile.title')}</h2>
          <LineList
            className="mt-12 sm:mt-16"
            items={MEANWHILE.map(({ id, href }) => ({
              id,
              title: t(`browse.meanwhile.${id}.title`),
              body: t(`browse.meanwhile.${id}.body`),
              link: { href, label: t(`browse.meanwhile.${id}.cta`) },
            }))}
          />
          <div className="mt-20 sm:mt-28">
            <h2 className="ui-public-display-md">{t('browse.cta.title')}</h2>
            <p className="ui-public-section-lede mt-4">{t('browse.cta.subtitle')}</p>
            <div className="ui-public-cta-row">
              <Link href={ROUTES.public.workshopsPropose} className="ui-public-cta">
                {t('browse.cta.button')}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
