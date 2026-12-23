export const dynamic = 'force-dynamic';

import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { ORG } from '@/config/org';
import { getWorkshopsWithInstances } from '@/lib/workshops/browse';
import { PublicHero } from '@/components/public/PublicHero';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'learn' });
  return {
    title: t('meta.title'),
    description: t('meta.description'),
    openGraph: {
      title: `${t('meta.title')} | ${ORG.name}`,
      description: t('meta.description'),
    },
  };
}

export default async function LearnPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations('learn');
  const workshops = await getWorkshopsWithInstances(locale);
  const first = workshops[0];
  const startHref = first ? `/workshops/${first.slug}` : '/learn#kurse';

  return (
    <div className="public-page">
      <PublicHero
        title={t('hero.title')}
        lede={t('hero.lede')}
        ctaHref={startHref}
        ctaLabel={t('hero.cta')}
      />

      <section id="kurse" className="public-section">
        <h2 className="public-heading">{t('courses.heading')}</h2>
        {workshops.length === 0 ? (
          <p className="public-lede">{t('courses.empty')}</p>
        ) : (
          <ul className="public-course-list">
            {workshops.map((workshop) => (
              <li key={workshop.id}>
                <Link href={`/workshops/${workshop.slug}`}>
                  <span>{workshop.title}</span>
                  <span>{workshop.duration}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="public-section">
        <h2 className="public-heading">{t('guides.heading')}</h2>
        <p className="public-lede">{t('guides.body')}</p>
      </section>
    </div>
  );
}
