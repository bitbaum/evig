export const dynamic = 'force-dynamic';

import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { ORG } from '@/config/org';
import { ROUTES } from '@/config/routes';
import { MACHINE_DEFAULT_OS } from '@/config/machines';
import { getMachineCatalogue } from '@/lib/machines/catalogue';
import { PublicHero } from '@/components/public/PublicHero';
import { ImageSlot } from '@/components/public/ImageSlot';
import { Rotorelief } from '@/components/public/Rotorelief';
import { formatCHF } from '@/config/marketplace';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'machines' });
  return {
    title: t('meta.title'),
    description: t('meta.description'),
    openGraph: {
      title: `${t('meta.title')} | ${ORG.name}`,
      description: t('meta.description'),
      type: 'website',
    },
  };
}

export default async function MachinesPage() {
  const t = await getTranslations('machines');
  const machines = await getMachineCatalogue();

  if (machines.length === 0) {
    return (
      <div className="public-page">
        <section className="public-empty">
          <Rotorelief />
          <h1 className="public-display">{t('empty.title')}</h1>
          <p className="public-lede">{t('empty.line')}</p>
          <Link href={ROUTES.public.machineRequest} className="public-cta">
            {t('empty.cta')}
          </Link>
        </section>
      </div>
    );
  }

  return (
    <div className="public-page">
      <PublicHero
        title={t('hero.title')}
        lede={t('hero.lede', { os: MACHINE_DEFAULT_OS })}
        ctaHref={ROUTES.public.machineRequest}
        ctaLabel={t('hero.cta')}
      />
      <section className="public-section">
        <div className="public-machine-grid">
          {machines.map((machine) => (
            <Link
              key={machine.id}
              href={ROUTES.public.machine(machine.id)}
              className="public-machine-card"
            >
              <ImageSlot
                src={machine.thumbnail}
                alt={machine.title}
                label={machine.model || machine.title}
              />
              <div className="public-machine-meta">
                <h2>{machine.title}</h2>
                <p>{formatCHF(machine.price_chf)}</p>
              </div>
            </Link>
          ))}
        </div>
        <p className="public-later">{t('later')}</p>
      </section>
    </div>
  );
}
