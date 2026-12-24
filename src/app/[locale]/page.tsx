import { Section } from '@/components/layout/Section';
import { Link } from '@/i18n/navigation';
import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { ORG } from '@/config/org';
import { safeJsonLd } from '@/lib/seo/json-ld';
import { BUILD_ANCHORS } from '@/config/builds';
import { WORK_ANCHOR } from '@/config/future';
import { MACHINE_DONE_AT, MACHINE_PARTS } from '@/config/machine';
import { ROUTES } from '@/config/routes';
import { JOURNEY_ENTRYPOINTS } from '@/config/customer-journeys';
import { EVIG_PILLARS } from '@/config/pillars';
import { FreshDevices } from '@/components/home/FreshDevices';
import { PictureSection } from '@/components/home/PictureSection';
import { PillarIndex } from '@/components/home/PillarIndex';
import { ProblemsSection } from '@/components/home/ProblemsSection';
import { SiliconPlanet } from '@/components/home/SiliconPlanet';
import { ScrollStory } from '@/components/story/ScrollStory';

const OG_LOCALE_MAP: Record<string, string> = {
  de: 'de_CH',
  fr: 'fr_CH',
  en: 'en_GB',
  it: 'it_CH',
  es: 'es_ES',
  ja: 'ja_JP',
  ko: 'ko_KR',
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'home' });

  return {
    // The layout already appends "| evig" via its title template, and
    // meta.title used to start with "evig —" as well, so the tab read
    // "evig – evig — … | evig". The org name belongs to the template; this
    // string is only the descriptive half.
    title: t('meta.title'),
    description: t('meta.description'),
    // Keywords are language-specific prose, so they belong in the message
    // files like every other sentence — they used to be a German array frozen
    // into this component, which meant seven locales were served German SEO
    // keywords. One comma-separated string per locale, split here: the same
    // shape `jsonld.areaServed` already uses, and it avoids the array-in-
    // messages fragility (the DE fallback replaces arrays wholesale).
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
  const tBuild = await getTranslations('build');
  const tPillars = await getTranslations('pillars');

  const bringOwn = `${ROUTES.public.builders}#${BUILD_ANCHORS.request}-mine`;

  const communityCards = [
    {
      title: t('community.use.title'),
      body: t('community.use.desc'),
      href: ROUTES.public.shop,
    },
    {
      title: t('community.volunteer.title'),
      body: t('community.volunteer.desc'),
      href: '/get-involved/it-hilfe-techniker',
    },
    {
      title: t('community.donate.title'),
      body: t('community.donate.desc'),
      href: ROUTES.public.donate,
    },
    {
      title: t('community.membership.title'),
      body: t('community.membership.desc'),
      href: ROUTES.public.mitgliedWerden,
    },
  ];

  return (
    <div className="bg-canvas">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: safeJsonLd({
            '@context': 'https://schema.org',
            '@type': 'Organization',
            name: ORG.name,
            description: t('jsonld.description'),
            url: ORG.website,
            areaServed: t('jsonld.areaServed')
              .split(',')
              .map((s: string) => s.trim()),
            hasOfferCatalog: {
              '@type': 'OfferCatalog',
              name: 'IT Services',
              itemListElement: [
                {
                  '@type': 'Offer',
                  itemOffered: {
                    '@type': 'Service',
                    name: t('jsonld.service1Name'),
                    description: t('jsonld.service1Desc'),
                  },
                },
                {
                  '@type': 'Offer',
                  itemOffered: {
                    '@type': 'Service',
                    name: t('jsonld.service2Name'),
                    description: t('jsonld.service2Desc'),
                  },
                },
                {
                  '@type': 'Offer',
                  itemOffered: {
                    '@type': 'Service',
                    name: t('jsonld.service3Name'),
                    description: t('jsonld.service3Desc'),
                  },
                },
              ],
            },
          }),
        }}
      />

      {/* ── The first screen: the picture, the promise, two ways in ───── */}
      <section className="dark ui-home-hero">
        <SiliconPlanet />
        <div className="relative">
          <h1 className="ui-public-hero-title">
            {t('hero.titlePrimary')}
            <span className="block text-text-secondary">{t('hero.titleSecondary')}</span>
          </h1>
          <div className="ui-public-cta-row">
            <Link href={ROUTES.public.builders} className="ui-public-cta">
              {t('hero.ctaDonate')}
            </Link>
            <Link href={bringOwn} className="ui-public-cta-ghost">
              {t('hero.ctaDiscover')}
            </Link>
          </div>
        </div>
      </section>

      {/* ── What evig is, in one breath ─────────────────────────────── */}
      <section className="ui-public-column pt-20 sm:pt-28 lg:pt-36">
        <p className="ui-public-display-md max-w-[34ch]">{t('hero.lede')}</p>
      </section>

      {/* ── Why now ─────────────────────────────────────────────────── */}
      <div className="pt-20 sm:pt-28 lg:pt-36">
        <PictureSection src="/home/robots.webp" side="right" title={t('future.title')}>
          <p className="ui-public-section-lede mt-6">{t('future.body')}</p>
          <div className="ui-public-cta-row">
            <Link href={ROUTES.public.future} className="ui-public-cta">
              {t('future.cta')}
            </Link>
            <Link href={`${ROUTES.public.future}#${WORK_ANCHOR}`} className="ui-public-cta-ghost">
              {t('future.ctaWork')}
            </Link>
          </div>
        </PictureSection>
      </div>

      {/* ── What evig does to a computer, while you scroll ──────────── */}
      <div className="pt-20 sm:pt-28 lg:pt-36">
        <ScrollStory
          film="machine"
          chapters={[
            { id: 'get', from: 0, to: 0.24, title: t('get.title'), body: t('get.body') },
            ...MACHINE_PARTS.map(({ id, from, to }) => ({
              id,
              from,
              to,
              title: tBuild(`parts.${id}.title`),
              body: tBuild(`parts.${id}.body`),
            })),
            {
              id: 'done',
              from: MACHINE_DONE_AT,
              to: 1.01,
              title: tBuild('software.title'),
              body: tBuild('software.tools.body'),
              children: (
                <div className="ui-public-cta-row">
                  <Link href={ROUTES.public.builders} className="ui-public-cta">
                    {t('get.cta')}
                  </Link>
                </div>
              ),
            },
          ]}
        />
      </div>
      <FreshDevices />

      {/* ── Keep the one you have ───────────────────────────────────── */}
      <PictureSection src="/home/layers.webp" side="left" title={t('keep.title')}>
        <p className="ui-public-section-lede mt-6">{t('keep.body')}</p>
        <div className="ui-public-cta-row">
          <Link href={bringOwn} className="ui-public-cta">
            {t('keep.cta')}
          </Link>
          <Link href={ROUTES.public.linuxOpenSource} className="ui-public-cta-ghost">
            {t('keep.ctaLinux')}
          </Link>
        </div>
      </PictureSection>

      {/* ── Software that belongs to you ────────────────────────────── */}
      <PictureSection src="/home/open.webp" side="right" title={t('software.title')}>
        <p className="ui-public-section-lede mt-6">{t('software.body')}</p>
        <div className="ui-public-cta-row">
          <Link href="/services" className="ui-public-cta">
            {t('software.cta')}
          </Link>
          <Link href={ROUTES.public.openSourceSolutions} className="ui-public-cta-ghost">
            {t('software.ctaAlternatives')}
          </Link>
        </div>
      </PictureSection>

      {/* ── Knowledge ───────────────────────────────────────────────── */}
      <PictureSection src="/home/knowledge.webp" side="left" title={t('learn.title')}>
        <p className="ui-public-section-lede mt-6">{t('learn.body')}</p>
        <div className="ui-public-cta-row">
          <Link href={ROUTES.public.workshops} className="ui-public-cta">
            {t('learn.cta')}
          </Link>
        </div>
      </PictureSection>

      {/* ── Access, when the money is missing ───────────────────────── */}
      <PictureSection src="/home/everyone.webp" side="right" title={t('access.title')}>
        <p className="ui-public-section-lede mt-6">{t('access.body')}</p>
        <div className="ui-public-cta-row">
          <Link href={`${ROUTES.public.access}#request-need`} className="ui-public-cta">
            {t('access.ctaAsk')}
          </Link>
          <Link href={`${ROUTES.public.access}#request-give`} className="ui-public-cta-ghost">
            {t('access.ctaGive')}
          </Link>
        </div>
      </PictureSection>

      {/* ── What it solves (SSOT: config/problems-we-solve.ts) ──────── */}
      <ProblemsSection />

      {/* ── What evig does (SSOT: config/pillars.ts) ────────────────── */}
      <section className="ui-public-column">
        <h2 className="ui-public-display-lg">
          {/* Count is data, not copy — it follows EVIG_PILLARS. */}
          {tPillars('heading', { count: EVIG_PILLARS.length })}
        </h2>
        <p className="ui-public-section-lede mt-6">{tPillars('subtitle')}</p>
        <PillarIndex
          items={EVIG_PILLARS.map(({ id, href }) => ({
            id,
            href,
            title: tPillars(`items.${id}.title` as never),
            body: tPillars(`items.${id}.body` as never),
            cta: tPillars(`items.${id}.cta` as never),
          }))}
        />
      </section>

      {/* ── The close: one thought, one action, four ways to take part ─ */}
      <Section density="spacious" contained={false}>
        <div className="ui-public-column">
          <h2 className="ui-public-hero-title max-w-[19ch]">{t('finalCta.heading')}</h2>
          <p className="ui-public-section-lede mt-8">{t('finalCta.subtitle')}</p>
          <div className="ui-public-cta-row">
            <Link href={JOURNEY_ENTRYPOINTS.orgShop} className="ui-public-cta">
              {t('finalCta.button')}
            </Link>
          </div>

          <ul
            aria-label={t('community.heading')}
            className="mt-20 grid sm:mt-32 sm:grid-cols-2 lg:grid-cols-4"
          >
            {communityCards.map((card) => (
              <li key={card.title}>
                <Link href={card.href} className="ui-public-start-card group h-full">
                  <span className="ui-public-start-card-title transition-colors group-hover:text-action">
                    {card.title}
                  </span>
                  <span className="ui-public-start-card-body">{card.body}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Section>
    </div>
  );
}
