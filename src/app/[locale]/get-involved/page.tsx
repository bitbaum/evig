import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { PictureSection } from '@/components/home/PictureSection';
import { LineList } from '@/components/layout/LineList';
import { PageHero } from '@/components/layout/PageHero';
import { Section } from '@/components/layout/Section';
import { ContactLink } from '@/components/ui/contact-link';
import { ORG } from '@/config/org';
import { ROUTES } from '@/config/routes';
import { Link } from '@/i18n/navigation';

const WAYS = [
  { id: 'experts', href: '/get-involved/technical-experts' },
  { id: 'partners', href: ROUTES.public.partnerships },
  { id: 'donate', href: ROUTES.public.donate },
  { id: 'member', href: ROUTES.public.mitgliedWerden },
] as const;

interface GetInvolvedPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: GetInvolvedPageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'getInvolved' });
  const title = `${t('meta.title')} | ${ORG.name}`;
  const description = t('meta.description');
  return {
    title: { absolute: title },
    description,
    openGraph: { title, description, type: 'website' },
  };
}

export default async function GetInvolvedPage({ params }: GetInvolvedPageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'getInvolved' });
  const tHome = await getTranslations({ locale, namespace: 'home.access' });
  const tServices = await getTranslations({ locale, namespace: 'services.page' });

  return (
    <div className="bg-canvas">
      <PageHero
        picture="/home/planet-wide.webp"
        title={t('hero.title')}
        subtitle={t('hero.subtitle')}
        size="display"
      />

      <section className="ui-public-column py-20 sm:py-28">
        <LineList
          items={WAYS.map(({ id, href }) => ({
            id,
            title: t(`ways.${id}.title`),
            body: t(`ways.${id}.body`),
            link: { href, label: tServices('learnMore') },
          }))}
        />
      </section>

      <PictureSection src="/home/everyone.webp" side="right" title={tHome('title')}>
        <p className="ui-public-section-lede mt-6">{tHome('body')}</p>
        <div className="ui-public-cta-row">
          <Link href={`${ROUTES.public.access}#request-give`} className="ui-public-cta">
            {tHome('ctaGive')}
          </Link>
          <Link href={`${ROUTES.public.access}#request-need`} className="ui-public-cta-ghost">
            {tHome('ctaAsk')}
          </Link>
        </div>
      </PictureSection>

      <Section density="spacious" contained={false}>
        <div className="ui-public-column">
          <h2 className="ui-public-display-lg">{t('cta.heading')}</h2>
          <p className="ui-public-section-lede mt-6">{t('cta.body')}</p>
          <div className="ui-public-cta-row">
            <ContactLink className="ui-public-cta">{t('cta.contactBtn')}</ContactLink>
          </div>
        </div>
      </Section>
    </div>
  );
}
