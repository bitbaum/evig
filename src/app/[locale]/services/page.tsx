// force-dynamic: prevents static pre-rendering which crashes on next-auth v5 beta + webpack
// due to React-null circular dep in SSR bundle during parallel static generation workers.
export const dynamic = 'force-dynamic';

import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { PictureSection } from '@/components/home/PictureSection';
import { LineList } from '@/components/layout/LineList';
import { Section } from '@/components/layout/Section';
import { ORG } from '@/config/org';
import { ROUTES } from '@/config/routes';
import { Link } from '@/i18n/navigation';
import { safeJsonLd } from '@/lib/seo/json-ld';
import { SERVICE_CONFIGS } from './data';

/**
 * The hub's title used to come from the layout's `title.absolute`, which also
 * killed the brand suffix for every page under /services. The layout no longer
 * sets a title, so the hub declares its own here — like every other page — and
 * the root template appends "| evig" exactly once.
 */
export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'services.meta' });
  return {
    title: t('layoutTitle'),
    description: t('description'),
  };
}

/** Open software, set up and built with you. The list follows SERVICE_CONFIGS. */
export default async function ServicesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'services.page' });
  const services = SERVICE_CONFIGS.map(({ key, href }) => ({
    id: key,
    title: t(`items.${key}.title` as never),
    body: t(`items.${key}.body` as never),
    link: { href, label: t('learnMore') },
  }));

  return (
    <div className="bg-canvas">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: safeJsonLd({
            '@context': 'https://schema.org',
            '@type': 'Service',
            name: t('title'),
            description: t('subtitle'),
            provider: {
              '@type': 'Organization',
              name: ORG.name,
              url: ORG.website,
              logo: `${ORG.website}/logo.png`,
            },
            serviceType: services.map(({ title }) => title),
            areaServed: { '@type': 'City', name: t('schemaCity') },
          }),
        }}
      />

      <PictureSection src="/home/open.webp" side="right" title={t('title')} level={1}>
        <p className="ui-public-section-lede mt-6">{t('subtitle')}</p>
        <div className="ui-public-cta-row">
          <Link href={ROUTES.public.contact} className="ui-public-cta">
            {t('ctaContact')}
          </Link>
          <Link href={ROUTES.public.openSourceSolutions} className="ui-public-cta-ghost">
            {t('ctaAlternatives')}
          </Link>
        </div>
      </PictureSection>

      <Section density="spacious" contained={false}>
        <div className="ui-public-column">
          <h2 className="ui-public-display-lg">{t('servicesTitle')}</h2>
          <LineList className="mt-12 sm:mt-16" items={services} />
        </div>
      </Section>

      <section className="bg-surface-inset">
        <div className="ui-public-column py-20 sm:py-28">
          <h2 className="ui-public-display-lg">{t('ctaTitle')}</h2>
          <p className="ui-public-section-lede mt-6">{t('ctaSubtitle')}</p>
          <div className="ui-public-cta-row">
            <Link href={ROUTES.public.contact} className="ui-public-cta">
              {t('ctaContact')}
            </Link>
            <Link href={ROUTES.public.builders} className="ui-public-cta-ghost">
              {t('ctaComputer')}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
