import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { ORG } from '@/config/org';
import { ROUTES } from '@/config/routes';
import { PublicHero } from '@/components/public/PublicHero';
import { ImageSlot } from '@/components/public/ImageSlot';

const OG_LOCALE_MAP: Record<string, string> = {
  de: 'de_CH',
  fr: 'fr_CH',
  en: 'en_GB',
  it: 'it_CH',
  es: 'es_ES',
  ja: 'ja_JP',
  ko: 'ko_KR',
};

const ACCESS_IDS = ['hardware', 'software', 'information', 'skills'] as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'home' });

  return {
    title: t('meta.title'),
    description: t('meta.description'),
    keywords: t('meta.keywords')
      .split(',')
      .map((s: string) => s.trim()),
    openGraph: {
      title: `${ORG.name} – ${t('hero.title')}`,
      description: t('meta.description'),
      type: 'website',
      locale: OG_LOCALE_MAP[locale] ?? 'de_CH',
      url: ORG.website,
      siteName: ORG.name,
    },
    twitter: {
      card: 'summary_large_image',
      title: `${ORG.name} – ${t('hero.title')}`,
      description: t('meta.description'),
    },
  };
}

export default async function Home() {
  const t = await getTranslations('home');

  return (
    <div className="public-page">
      <PublicHero
        eyebrow={t('hero.positioning')}
        title={t('hero.title')}
        lede={t('hero.lede')}
        ctaHref={ROUTES.public.machines}
        ctaLabel={t('hero.cta')}
        floor
      />

      <section className="public-section">
        <ImageSlot alt={t('slot.alt')} label={t('slot.label')} className="public-image-hero" />
      </section>

      <section className="public-section">
        <p className="public-eyebrow">{t('access.eyebrow')}</p>
        <h2 className="public-heading">{t('access.heading')}</h2>
        <div className="public-access-grid">
          {ACCESS_IDS.map((id) => (
            <article key={id} className="public-access-item">
              <h3>{t(`access.items.${id}.title`)}</h3>
              <p>{t(`access.items.${id}.body`)}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="public-section public-section-close">
        <h2 className="public-heading">{t('close.heading')}</h2>
        <div className="public-close-links">
          <Link href={ROUTES.public.learn}>{t('close.learn')}</Link>
          <Link href={ROUTES.public.donate}>{t('close.donate')}</Link>
        </div>
      </section>
    </div>
  );
}
