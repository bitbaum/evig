export const dynamic = 'force-dynamic';

import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { ORG, CONTACT, BANK } from '@/config/org';
import { PublicHero } from '@/components/public/PublicHero';
import { DropoffForm } from '@/components/donate/DropoffForm';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'donate' });
  return {
    title: t('meta.title'),
    description: t('meta.description'),
    openGraph: {
      title: `${t('meta.title')} | ${ORG.name}`,
      description: t('meta.description'),
    },
  };
}

export default async function DonatePage() {
  const t = await getTranslations('donate');
  const hasBank = Boolean(BANK.iban);

  return (
    <div className="public-page">
      <PublicHero
        title={t('hero.title')}
        lede={hasBank ? t('hero.ledeBank') : t('hero.lede')}
        ctaHref={hasBank ? '#konto' : `mailto:${CONTACT.email}`}
        ctaLabel={t('hero.cta')}
      />

      {!hasBank ? (
        <section className="public-section">
          <p className="public-lede">{t('noAccount')}</p>
          <p className="public-body">
            <a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
          </p>
        </section>
      ) : null}

      <section className="public-section">
        <h2 className="public-heading">{t('devices.heading')}</h2>
        <p className="public-lede">{t('devices.intro')}</p>
        <div className="public-dropoff">
          <DropoffForm />
        </div>
      </section>
    </div>
  );
}
