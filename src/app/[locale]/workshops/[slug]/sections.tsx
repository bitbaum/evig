/**
 * Presentation components for the workshop detail page.
 *
 * Each export is a small focused chunk of the page. page.tsx composes
 * them; this file holds the JSX so the orchestration stays readable.
 */

import { ROUTES } from '@/config/routes';
import { Link } from '@/i18n/navigation';
import { ArrowLeft, Calendar, Clock, MapPin } from 'lucide-react';
import { formatDateWithWeekday, formatTime } from '@/lib/date-formats';
import { CopyButton } from '@/components/community/CopyButton';
import { StatusBadge } from '@/components/ui/status-badge';
import { normalizeLevelId } from '@/config/workshops';
import Heading from '@/components/ui/Heading';
import { formatCentsToChf } from '@/lib/pricing';
import type { getTranslations } from 'next-intl/server';
import type { WorkshopInstanceWithCount } from '@/components/workshops/types';
import type { WorkshopDetail } from './data';

type TFunc = Awaited<ReturnType<typeof getTranslations<'workshops'>>>;

function levelName(level: string | null, t: TFunc): string {
  const id = normalizeLevelId(level);
  return id ? t(`levels.${id}` as never) : level || t('detail.allLevels');
}

/* ────────────────────── Top header ────────────────────── */

export function WorkshopHeader({
  workshop,
  categoryName,
  t,
}: {
  workshop: WorkshopDetail;
  categoryName: string | null;
  t: TFunc;
}) {
  const facts: Array<{ label: string; value: string }> = [
    { label: t('detail.category'), value: categoryName || t('detail.generalCategory') },
    { label: t('detail.level'), value: levelName(workshop.level, t) },
    { label: t('detail.duration'), value: workshop.duration || t('detail.variableDuration') },
    { label: t('detail.maxParticipants'), value: String(workshop.max_participants) },
    {
      label: t('detail.price'),
      value:
        workshop.price_cents === null
          ? t('programme.priceOpen')
          : workshop.price_cents === 0
            ? t('detail.free')
            : formatCentsToChf(workshop.price_cents),
    },
  ];

  return (
    <header className="ui-public-column pt-8 sm:pt-12">
      <Link
        href={ROUTES.public.workshops}
        className="inline-flex min-h-11 items-center gap-2 text-text-secondary hover:text-text-primary"
      >
        <ArrowLeft className="size-4" />
        {t('detail.backToWorkshops')}
      </Link>
      <h1 className="ui-public-display-lg mt-6 sm:mt-10">{workshop.title}</h1>
      {workshop.short_description && (
        <p className="ui-public-section-lede mt-6">{workshop.short_description}</p>
      )}
      {workshop.takeaway && (
        <div className="mt-10 max-w-2xl border-l-2 border-action pl-6">
          <p className="text-sm text-text-tertiary">{t('detail.takeaway')}</p>
          <p className="mt-2 font-display text-2xl leading-snug tracking-tight text-text-primary">
            {workshop.takeaway}
          </p>
        </div>
      )}
      <dl className="mt-12 grid grid-cols-2 gap-x-6 gap-y-6 border-y border-subtle py-8 sm:mt-16 md:grid-cols-5">
        {facts.map(({ label, value }) => (
          <div key={label}>
            <dt className="text-sm text-text-tertiary">{label}</dt>
            <dd className="mt-1 font-medium text-text-primary">{value}</dd>
          </div>
        ))}
      </dl>
    </header>
  );
}

/* ────────────────────── What it is about ────────────────────── */

export function WorkshopAbout({ workshop, t }: { workshop: WorkshopDetail; t: TFunc }) {
  const objectives = workshop.learning_objectives ?? [];
  const agenda = workshop.agenda ?? [];
  const more = [
    { title: t('detail.materialsRequired'), text: workshop.materials_required },
    { title: t('detail.targetAudience'), text: workshop.target_audience },
    { title: t('detail.prerequisites'), text: workshop.prerequisites },
    { title: t('detail.materialsProvided'), text: workshop.materials_provided },
  ].filter(({ text }) => text);

  return (
    <>
      {objectives.length > 0 && (
        <section>
          <h2 className="ui-public-display-md">{t('detail.learningObjectives')}</h2>
          <ul className="mt-8">
            {objectives.map((objective) => (
              <li
                key={objective}
                className="border-t border-subtle py-5 text-xl leading-relaxed text-text-primary last:border-b"
              >
                {objective}
              </li>
            ))}
          </ul>
        </section>
      )}
      {agenda.length > 0 && (
        <section>
          <h2 className="ui-public-display-md">{t('detail.agenda')}</h2>
          <ol className="mt-8 border-b border-subtle">
            {agenda.map((step, index) => (
              <li
                key={step}
                className="grid grid-cols-[2.5rem_1fr] border-t border-subtle py-5 text-lg leading-relaxed"
              >
                <span className="font-display text-text-tertiary tabular-nums">{index + 1}</span>
                <span className="text-text-primary">{step}</span>
              </li>
            ))}
          </ol>
        </section>
      )}
      {workshop.description && (
        <p className="text-lg leading-relaxed whitespace-pre-line text-text-secondary">
          {workshop.description}
        </p>
      )}
      {more.map(({ title, text }) => (
        <section key={title}>
          <h2 className="ui-public-card-title">{title}</h2>
          <p className="ui-public-card-body whitespace-pre-line">{text}</p>
        </section>
      ))}
    </>
  );
}

/* ────────────────────── Something to do at once ────────────────────── */

export function WorkshopTry({ workshop, t }: { workshop: WorkshopDetail; t: TFunc }) {
  if (!workshop.try_prompt) return null;
  return (
    <section className="bg-surface-inset">
      <div className="ui-public-column grid gap-10 py-20 sm:py-28 lg:grid-cols-[1fr_1.4fr] lg:gap-20">
        <div>
          <h2 className="ui-public-display-md">{t('try.title')}</h2>
          <p className="ui-public-section-lede mt-4">{t('try.lede')}</p>
        </div>
        <div className="card-shell p-6 sm:p-8">
          <p className="text-lg leading-relaxed whitespace-pre-line text-text-primary">
            {workshop.try_prompt}
          </p>
          <div className="mt-6">
            <CopyButton
              value={workshop.try_prompt}
              label={t('try.copy')}
              copiedLabel={t('try.copied')}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ────────────────────── Upcoming instances list ────────────────────── */

export function WorkshopInstancesList({
  instances,
  fallbackMax,
  t,
}: {
  instances: WorkshopInstanceWithCount[];
  fallbackMax: number;
  t: TFunc;
}) {
  if (instances.length === 0) return null;

  return (
    <div>
      <Heading level={2} className="ui-public-display-md">
        {t('detail.upcomingDates')}
      </Heading>

      <div className="mt-8 space-y-4">
        {instances.map((instance) => {
          const maxParts = instance.max_participants ?? fallbackMax;
          const spotsLeft = maxParts - instance.current_participants;
          const isFull = spotsLeft <= 0;
          const fillPct = Math.min(
            100,
            (instance.current_participants / Math.max(maxParts, 1)) * 100,
          );

          return (
            <div key={instance.id} className="border rounded-lg p-4">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                <div className="font-mono tabular-nums text-sm text-text-primary flex flex-wrap items-center gap-x-5 gap-y-1">
                  <span className="inline-flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-text-muted" />
                    {formatDateWithWeekday(instance.start_date)}
                  </span>
                  <span className="inline-flex items-center gap-2 text-text-secondary">
                    <Clock className="w-4 h-4 text-text-muted" />
                    {formatTime(instance.start_date)}
                  </span>
                </div>

                {isFull ? (
                  <StatusBadge variant="error">{t('detail.soldOut')}</StatusBadge>
                ) : (
                  <div className="font-mono text-xs uppercase tracking-[0.18em] text-text-tertiary flex items-center gap-3">
                    <span>
                      {t('detail.registrationCount', {
                        current: instance.current_participants,
                        max: maxParts,
                      })}
                    </span>
                    <span className="w-24 bg-surface-overlay rounded-full h-1.5 overflow-hidden">
                      <span
                        className="block bg-text-primary h-full"
                        style={{ width: `${fillPct}%` }}
                      />
                    </span>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between flex-wrap gap-2">
                <span className="inline-flex items-center gap-2 text-sm text-text-secondary">
                  <MapPin className="w-3 h-3 text-text-muted" />
                  {instance.location || t('detail.locationTba')}
                </span>
                {instance.instructor && (
                  <span className="font-mono text-xs uppercase tracking-[0.18em] text-text-tertiary">
                    {t('detail.instructor', { name: instance.instructor })}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
