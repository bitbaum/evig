'use client';

import { Eyebrow } from '@/components/ui/Eyebrow';
import { useState } from 'react';
import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';
import { Calendar, Clock, Users, MapPin, ArrowRight, CheckCircle, BookOpen } from 'lucide-react';
import {
  WORKSHOP_CATEGORIES,
  WORKSHOP_LEVELS,
  WORKSHOP_INSTANCE_STATUS,
  getCategoryIcon,
  getLevelBadgeClass,
  normalizeLevelId,
  normalizeCategoryId,
} from '@/config/workshops';
import Heading from '@/components/ui/Heading';
import { formatDateShort } from '@/lib/date-formats';
import type { WorkshopWithInstances } from '@/components/workshops/types';
import { ORG } from '@/config/org';
import { useTranslations } from 'next-intl';
import { formatCentsToChf } from '@/lib/pricing';
import { PageShell } from '@/components/layout/PageShell';
import { LineList } from '@/components/layout/LineList';
import { PictureSection } from '@/components/home/PictureSection';

interface WorkshopBrowseClientProps {
  workshops: WorkshopWithInstances[];
}

/**
 * What evig can teach you TODAY, shown when nothing is scheduled.
 *
 * Structure here, strings in messages under `workshops.browse.meanwhile.<id>`,
 * paired by the stable id — the same rule the divisions and pillars follow.
 * These are the only two teaching assets evig actually owns right now; do not
 * add a third here unless the page behind it is real.
 */
const MEANWHILE_LINKS = [
  { id: 'openSource', href: '/services/open-source-solutions' },
  { id: 'linux', href: '/services/linux-open-source' },
] as const;

/** What a workshop can be about. Wishes arrive through the proposal page. */
const LEARNING_TRACKS = ['build', 'work', 'restart', 'linux', 'own'] as const;
const PROPOSE = '/workshops/propose';

export default function WorkshopBrowseClient({ workshops }: WorkshopBrowseClientProps) {
  const t = useTranslations('workshops.browse');
  const tCat = useTranslations('workshops.categories');
  const tLvl = useTranslations('workshops.levels');
  const tEye = useTranslations('workshops.eyebrows');
  const tLearn = useTranslations('workshops.learn');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [levelFilter, setLevelFilter] = useState<string>('all');

  const filteredWorkshops = workshops.filter((workshop) => {
    const matchesCategory =
      categoryFilter === 'all' ||
      (workshop.category || '').toLowerCase() === categoryFilter.toLowerCase();
    const matchesLevel =
      levelFilter === 'all' || (workshop.level || '').toLowerCase() === levelFilter.toLowerCase();
    return matchesCategory && matchesLevel;
  });

  return (
    <>
      <PictureSection src="/home/knowledge.webp" side="left" title={tLearn('title')} level={1}>
        <p className="ui-public-section-lede mt-6">{tLearn('body')}</p>
        <div className="ui-public-cta-row">
          <Link href={PROPOSE} className="ui-public-cta">
            {t('proposeButton')}
          </Link>
        </div>
      </PictureSection>

      <section className="ui-public-column pt-20 sm:pt-28">
        <h2 className="ui-public-display-lg">{tLearn('tracks')}</h2>
        <LineList
          className="mt-12 sm:mt-16"
          items={LEARNING_TRACKS.map((id) => ({
            id,
            title: tLearn(`items.${id}.title`),
            body: tLearn(`items.${id}.body`),
            link: { href: PROPOSE, label: tLearn('suggest') },
          }))}
        />
      </section>

      <PageShell py="pt-12 pb-16">
        {/* Filters: only when there is something to filter */}
        {workshops.length > 0 && (
          <div className="card-shell p-4 mb-8">
            <div className="flex flex-wrap items-center gap-4">
              {/* Category Dropdown */}
              <div>
                <label
                  htmlFor="filter-category"
                  className="block text-xs font-medium text-text-secondary mb-1"
                >
                  {t('filterCategory')}
                </label>
                <Select
                  id="filter-category"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  <option value="all">{t('allCategories')}</option>
                  {WORKSHOP_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {tCat(cat.id as never)}
                    </option>
                  ))}
                </Select>
              </div>

              {/* Level Dropdown */}
              <div>
                <label
                  htmlFor="filter-level"
                  className="block text-xs font-medium text-text-secondary mb-1"
                >
                  {t('filterLevel')}
                </label>
                <Select
                  id="filter-level"
                  value={levelFilter}
                  onChange={(e) => setLevelFilter(e.target.value)}
                >
                  <option value="all">{t('allLevels')}</option>
                  {WORKSHOP_LEVELS.map((level) => (
                    <option key={level.id} value={level.id}>
                      {tLvl(level.id as never)}
                    </option>
                  ))}
                </Select>
              </div>

              {/* Clear filters */}
              {(categoryFilter !== 'all' || levelFilter !== 'all') && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setCategoryFilter('all');
                    setLevelFilter('all');
                  }}
                  className="self-end px-3 py-2 text-sm text-action hover:text-action font-medium"
                >
                  {t('clearFilters')}
                </Button>
              )}

              {/* Results count */}
              <div className="ml-auto self-end text-sm text-text-tertiary">
                {t('resultCount', { count: filteredWorkshops.length })}
              </div>
            </div>
          </div>
        )}

        {/* Workshops Grid */}
        {filteredWorkshops.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredWorkshops.map((workshop) => {
              const IconComponent = getCategoryIcon(workshop.category);
              const instances = workshop.instances || [];
              const upcomingInstances = instances.filter(
                (inst) =>
                  inst.status === WORKSHOP_INSTANCE_STATUS.SCHEDULED &&
                  new Date(inst.start_date) > new Date(),
              );
              const nextInstance = upcomingInstances[0];
              const maxParticipants = nextInstance?.max_participants ?? workshop.max_participants;
              const spotsLeft = nextInstance
                ? maxParticipants - nextInstance.current_participants
                : null;

              return (
                <div
                  key={workshop.id}
                  className="card-shell overflow-hidden hover:border-strong transition-all flex flex-col"
                >
                  {/* Workshop Header */}
                  <div className="p-6 border-b border-subtle flex-1">
                    <div className="flex items-start justify-between mb-4">
                      <div className="p-3 bg-action-muted rounded-lg">
                        <IconComponent className="w-6 h-6 text-action" />
                      </div>
                      {(() => {
                        const lvlId = normalizeLevelId(workshop.level);
                        const lvlText = lvlId
                          ? tLvl(lvlId as never)
                          : workshop.level || t('allLevelsLabel');
                        return (
                          <span
                            className={`px-3 py-1 rounded-full text-xs font-medium ${getLevelBadgeClass(workshop.level)}`}
                          >
                            {lvlText}
                          </span>
                        );
                      })()}
                    </div>

                    <Heading level={3} className="text-xl font-semibold text-text-primary mb-2">
                      {workshop.title}
                    </Heading>

                    <p className="text-text-secondary text-sm mb-4 line-clamp-3">
                      {workshop.description}
                    </p>

                    {/* Category badge */}
                    {workshop.category &&
                      (() => {
                        const catId = normalizeCategoryId(workshop.category);
                        const catText = catId ? tCat(catId as never) : workshop.category;
                        return (
                          <div className="mb-4">
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-surface-raised text-text-secondary">
                              <IconComponent className="w-3 h-3 mr-1" />
                              {catText}
                            </span>
                          </div>
                        );
                      })()}

                    <div className="flex items-center gap-4 text-sm text-text-tertiary">
                      {workshop.duration && (
                        <div className="flex items-center">
                          <Clock className="w-4 h-4 mr-1" />
                          {workshop.duration}
                        </div>
                      )}
                      <div className="flex items-center">
                        <Users className="w-4 h-4 mr-1" />
                        {t('maxParticipants', { count: workshop.max_participants })}
                      </div>
                    </div>
                  </div>

                  {/* Workshop Details */}
                  <div className="p-6">
                    {nextInstance ? (
                      <div className="mb-4 space-y-2">
                        <div className="flex items-center text-sm text-text-secondary">
                          <Calendar className="w-4 h-4 mr-1 shrink-0" />
                          <span>
                            {t('nextDate', { date: formatDateShort(nextInstance.start_date) })}
                          </span>
                        </div>
                        {nextInstance.location && (
                          <div className="flex items-center text-sm text-text-secondary">
                            <MapPin className="w-4 h-4 mr-1 shrink-0" />
                            <span className="truncate">{nextInstance.location}</span>
                          </div>
                        )}
                        {spotsLeft !== null && (
                          <div className="flex items-center text-sm">
                            <Users className="w-4 h-4 mr-1 shrink-0" />
                            <span
                              className={
                                spotsLeft <= 3
                                  ? 'text-warning-600 font-medium'
                                  : 'text-text-secondary'
                              }
                            >
                              {spotsLeft <= 0 ? t('soldOut') : t('spotsLeft', { count: spotsLeft })}
                            </span>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="mb-4">
                        <div className="flex items-center text-sm text-warning-600">
                          <Calendar className="w-4 h-4 mr-1" />
                          <span>{t('dateSoon')}</span>
                        </div>
                      </div>
                    )}

                    {/* Price */}
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-2xl font-bold text-action">
                        {workshop.price_cents === 0
                          ? t('free')
                          : formatCentsToChf(workshop.price_cents)}
                      </span>
                      {workshop.user_registered && (
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-action-muted text-action">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          {t('registered')}
                        </span>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2">
                      <Button
                        as={Link}
                        href={`/workshops/${workshop.slug}`}
                        variant="secondary"
                        size="sm"
                        className="flex-1 justify-center"
                      >
                        {t('viewDetails')}
                      </Button>

                      {workshop.user_registered ? (
                        <Button
                          as={Link}
                          href="/dashboard/workshops"
                          variant="primary"
                          size="sm"
                          className="flex-1 justify-center"
                        >
                          {t('manage')}
                        </Button>
                      ) : nextInstance && spotsLeft !== null && spotsLeft > 0 ? (
                        <Button
                          as={Link}
                          href={`/workshops/${workshop.slug}#register`}
                          variant="primary"
                          size="sm"
                          className="flex-1 justify-center"
                        >
                          {t('registerNow')}
                        </Button>
                      ) : nextInstance && spotsLeft !== null && spotsLeft <= 0 ? (
                        <span className="flex-1 bg-error-100 dark:bg-error-900/20 text-error-700 dark:text-error-300 px-4 py-2 rounded-lg text-center text-sm font-medium">
                          {t('soldOut')}
                        </span>
                      ) : (
                        <span className="flex-1 bg-surface-overlay text-text-tertiary px-4 py-2 rounded-lg text-center text-sm font-medium">
                          {t('noDate')}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="py-12">
            <div>
              <BookOpen className="w-16 h-16 text-text-muted dark:text-text-secondary mb-4" />
              <Heading level={3} className="text-xl font-semibold text-text-primary mb-2">
                {categoryFilter !== 'all' || levelFilter !== 'all'
                  ? t('emptyFiltered.title')
                  : t('emptyAll.title')}
              </Heading>
              <p className="text-text-secondary mb-4 max-w-2xl">
                {categoryFilter !== 'all' || levelFilter !== 'all'
                  ? t('emptyFiltered.subtitle')
                  : t('emptyAll.subtitle')}
              </p>
              {categoryFilter !== 'all' || levelFilter !== 'all' ? (
                <Button
                  variant="ghost"
                  onClick={() => {
                    setCategoryFilter('all');
                    setLevelFilter('all');
                  }}
                  className="text-action hover:text-action font-medium"
                >
                  {t('emptyFiltered.clearFilters')}
                </Button>
              ) : (
                // The proposal pipeline is real and complete — propose, an
                // admin approves, and the approve route inserts the workshop
                // AND a scheduled instance, which lands on this page. Saying
                // "Schau bald wieder vorbei" here told people to wait for
                // something they could start themselves, with a working
                // "Workshop vorschlagen" button directly above it.
                <Link
                  href="/workshops/propose"
                  className="ui-public-cta mt-2 inline-flex items-center gap-2"
                >
                  {t('emptyAll.cta')}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>

            {/* Nothing scheduled is not the same as nothing to learn.
                This page is where pillar 4 (retraining) sends people, and it
                answered them with "Schau bald wieder vorbei!" — a dead end on
                a core promise. These are the two teaching assets evig owns
                today and can hand over immediately: a 43-entry open-source
                alternatives registry and a Linux setup guide with a distro
                matrix. Shown only when the calendar is empty; once workshops
                exist, the workshops are the answer. */}
            {categoryFilter === 'all' && levelFilter === 'all' && (
              <div className="mt-14 border-t border-subtle pt-14">
                <div className="max-w-2xl">
                  <Eyebrow as="div">{t('meanwhile.eyebrow')}</Eyebrow>
                  <Heading level={3} className="ui-public-display-md mt-3">
                    {t('meanwhile.title')}
                  </Heading>
                  <p className="ui-public-section-lede mt-4">{t('meanwhile.subtitle')}</p>
                </div>

                <div className="mt-10 grid gap-4 md:grid-cols-2">
                  {MEANWHILE_LINKS.map((item) => (
                    <Link key={item.id} href={item.href} className="ui-public-card group">
                      <Heading level={4} className="ui-public-card-title">
                        {t(`meanwhile.${item.id}.title` as never)}
                      </Heading>
                      <p className="ui-public-card-body">
                        {t(`meanwhile.${item.id}.body` as never)}
                      </p>
                      <span className="ui-public-card-meta inline-flex items-center gap-1 group-hover:text-text-primary transition-colors">
                        {t(`meanwhile.${item.id}.cta` as never)} →
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* With an empty calendar the page has already asked for proposals. */}
        {workshops.length > 0 && (
          <div className="mt-16 border-t border-subtle pt-16">
            <Eyebrow as="div">{tEye('propose')}</Eyebrow>
            <h2 className="ui-public-display-md mt-3">{t('cta.title')}</h2>
            <p className="ui-public-section-lede mt-4 max-w-2xl">{t('cta.subtitle')}</p>
            <div className="mt-8">
              <Link
                href="/workshops/propose"
                className="ui-public-cta inline-flex items-center gap-2"
              >
                {t('cta.button')}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </PageShell>
    </>
  );
}
