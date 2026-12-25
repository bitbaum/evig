import { Eyebrow } from '@/components/ui/Eyebrow';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ORG } from '@/config/org';
import {
  WORKSHOP_INSTANCE_STATUS,
  WORKSHOP_INTEREST,
  normalizeCategoryId,
} from '@/config/workshops';
import WorkshopRegistrationForm from '@/components/workshops/WorkshopRegistrationForm';
import WorkshopReviews from '@/components/workshops/WorkshopReviews';
import WorkshopMaterials from '@/components/workshops/WorkshopMaterials';
import Heading from '@/components/ui/Heading';
import { getTranslations } from 'next-intl/server';
import { RequestForm } from '@/components/request/RequestForm';
import { ROUTES } from '@/config/routes';
import { redirect } from '@/i18n/navigation';
import { getWorkshop, getWorkshopInstances, isHiddenWorkshop } from './data';
import { WorkshopHeader, WorkshopAbout, WorkshopInstancesList, WorkshopTry } from './sections';

const PLACES = ['online', 'zurich', 'yours'] as const;
const TIMES = ['evening', 'saturday', 'weekday'] as const;

interface Props {
  params: Promise<{ slug: string; locale: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, locale } = await params;
  const t = await getTranslations({ locale, namespace: 'workshops' });
  const workshop = await getWorkshop(slug, locale);

  if (!workshop) {
    return {
      title: { absolute: `${t('detail.notFound')} | ${ORG.name}` },
    };
  }

  const description = workshop.short_description || workshop.description || undefined;

  return {
    title: { absolute: `${workshop.title} | ${ORG.name} ${t('meta.title')}` },
    description,
    openGraph: {
      title: `${workshop.title} | ${ORG.name} ${t('meta.title')}`,
      description,
      type: 'website',
    },
  };
}

export default async function WorkshopDetailPage({ params }: Props) {
  const { slug, locale } = await params;
  const t = await getTranslations({ locale, namespace: 'workshops' });
  const workshop = await getWorkshop(slug, locale);

  if (!workshop) {
    if (await isHiddenWorkshop(slug)) redirect({ href: ROUTES.public.workshops, locale });
    notFound();
  }

  const instances = await getWorkshopInstances(workshop.id);
  const upcomingInstances = instances.filter(
    (inst) =>
      inst.status === WORKSHOP_INSTANCE_STATUS.SCHEDULED && new Date(inst.start_date) > new Date(),
  );
  const nextInstance = upcomingInstances[0];
  const catId = normalizeCategoryId(workshop.category);
  const categoryName = catId ? t(`categories.${catId}` as never) : (workshop.category ?? null);

  const workshopForForm = {
    id: workshop.id,
    slug: workshop.slug,
    title: workshop.title,
    description: workshop.description,
    category: workshop.category,
    duration: workshop.duration,
    level: workshop.level,
    max_participants: workshop.max_participants,
    // A workshop with a date has a price; the team's form and API insist on it.
    price_cents: workshop.price_cents ?? 0,
    is_active: workshop.is_active,
    created_at: workshop.created_at,
    updated_at: workshop.updated_at,
  };

  return (
    <>
      <WorkshopHeader workshop={workshop} categoryName={categoryName} t={t} />

      <div className="ui-public-column py-16 sm:py-20">
        <div className="grid gap-16 lg:grid-cols-[1.2fr_1fr] lg:gap-20">
          {/* Main column */}
          <div className="space-y-14">
            <WorkshopAbout workshop={workshop} t={t} />
            <WorkshopInstancesList
              instances={upcomingInstances}
              fallbackMax={workshop.max_participants}
              t={t}
            />
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {nextInstance ? (
              <div id="register" className="card-shell p-6">
                <WorkshopRegistrationForm workshop={workshopForForm} instance={nextInstance} />
              </div>
            ) : (
              <div id={WORKSHOP_INTEREST} className="card-shell scroll-mt-20 p-6 sm:p-8">
                <h2 className="ui-public-card-title">{t('interest.title')}</h2>
                <p className="mt-2 mb-8 text-text-secondary">{t('interest.lede')}</p>
                <RequestForm
                  anchor={WORKSHOP_INTEREST}
                  page={`${ROUTES.public.workshops}/${workshop.slug}`}
                  subject={workshop.title}
                  questions={[
                    {
                      id: 'where',
                      label: t('interest.where'),
                      initial: 'zurich',
                      options: PLACES.map((id) => ({ value: id, label: t(`places.${id}.title`) })),
                    },
                    {
                      id: 'when',
                      label: t('interest.when'),
                      initial: 'evening',
                      options: TIMES.map((id) => ({ value: id, label: t(`interest.${id}`) })),
                    },
                  ]}
                  noteLabel={t('interest.note')}
                  notePlaceholder={t('interest.notePlaceholder')}
                  noteOptional
                />
              </div>
            )}

            {/* Neither exists before a workshop has taken place once. */}
            {instances.length > 0 && (
              <>
                <div className="card-shell p-6">
                  <Eyebrow as="div">{t('detail.materials').toUpperCase()}</Eyebrow>
                  <Heading level={3} className="font-semibold text-text-primary mt-3 mb-4">
                    {t('detail.materials')}
                  </Heading>
                  <WorkshopMaterials workshopSlug={workshop.slug} />
                </div>

                <div className="card-shell p-6">
                  <Eyebrow as="div">{t('detail.reviews').toUpperCase()}</Eyebrow>
                  <Heading level={3} className="font-semibold text-text-primary mt-3 mb-4">
                    {t('detail.reviews')}
                  </Heading>
                  <WorkshopReviews workshopSlug={workshop.slug} />
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      <WorkshopTry workshop={workshop} t={t} />
    </>
  );
}
