import { getTranslations } from 'next-intl/server';
import { GeschichteSection } from '@/components/about';
import { InfinityField } from '@/components/home/InfinityField';
import { PictureSection } from '@/components/home/PictureSection';
import { LineList } from '@/components/layout/LineList';
import { Section } from '@/components/layout/Section';
import { ROUTES } from '@/config/routes';
import { Link } from '@/i18n/navigation';

/** The four things evig gives people, and the page where each one lives. */
const FOUR = [
  { id: 'computers', href: ROUTES.public.builders },
  { id: 'software', href: '/services' },
  { id: 'knowledge', href: ROUTES.public.workshops },
  { id: 'access', href: ROUTES.public.access },
] as const;

export default async function AboutContent() {
  const t = await getTranslations('about');
  const tServices = await getTranslations('services.page');
  const tFooter = await getTranslations('footer');

  return (
    <div className="bg-canvas">
      <PictureSection src="/home/planet-wide.webp" side="right" title={t('hero.title')} level={1}>
        <p className="ui-public-section-lede mt-6">{t('hero.subtitle')}</p>
      </PictureSection>

      <section className="ui-public-column grid items-center gap-12 py-20 sm:py-28 lg:grid-cols-[1.5fr_1fr] lg:py-36">
        <div>
          <h2 className="ui-public-section-lede">{t('belief.title')}</h2>
          <p className="ui-public-display-md mt-6">{t('belief.p1')}</p>
          <p className="ui-public-display-md mt-10 text-text-secondary">{t('belief.p2')}</p>
        </div>
        <div className="relative h-80 lg:h-[30rem]">
          <InfinityField centered />
        </div>
      </section>

      <section className="ui-public-column pb-20 sm:pb-28">
        <h2 className="ui-public-display-lg">{t('four.title')}</h2>
        <LineList
          className="mt-12 sm:mt-16"
          items={FOUR.map(({ id, href }) => ({
            id,
            title: t(`four.${id}.title`),
            body: t(`four.${id}.body`),
            link: { href, label: tServices('learnMore') },
          }))}
        />
      </section>

      {/* Origin story. No track-record stats: evig is new and never shows
          numbers it hasn't earned. */}
      <GeschichteSection />

      <Section density="spacious" contained={false}>
        <div className="ui-public-column">
          <h2 className="ui-public-display-lg">{t('cta.title')}</h2>
          <p className="ui-public-section-lede mt-6">{t('cta.description')}</p>
          <div className="ui-public-cta-row">
            <Link href={ROUTES.public.getInvolved} className="ui-public-cta">
              {t('cta.button')}
            </Link>
            <Link href={ROUTES.public.vision} className="ui-public-cta-ghost">
              {tFooter('vision')}
            </Link>
          </div>
        </div>
      </Section>
    </div>
  );
}
