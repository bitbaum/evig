import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { PictureSection } from '@/components/home/PictureSection';
import { LineList } from '@/components/layout/LineList';
import { Section } from '@/components/layout/Section';
import { LinuxTry, type DistroTexts } from '@/components/linux/LinuxTry';
import { BUILD_ANCHORS } from '@/config/builds';
import { DISTROS, type DistroId } from '@/config/linux';
import { CONTACT, ORG } from '@/config/org';
import { ROUTES } from '@/config/routes';
import { Link } from '@/i18n/navigation';

interface LinuxPageProps {
  params: Promise<{ locale: string }>;
}

interface TitledText {
  title: string;
  description: string;
}

const DETAILS = [
  ['useCases', 'bestFor'],
  ['pros', 'pros'],
  ['cons', 'cons'],
] as const;

export async function generateMetadata({ params }: LinuxPageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'services.linuxOpenSource' });
  const title = `${t('meta.title')} | ${ORG.name}`;
  const description = t('meta.description');
  return {
    title: { absolute: title },
    description,
    openGraph: { title, description, type: 'website' },
  };
}

/** Linux: try what it looks like, find the one that fits, have it set up. */
export default async function LinuxPage({ params }: LinuxPageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'services.linuxOpenSource' });

  const lines = (items: TitledText[]) =>
    items.map(({ title, description }) => ({ id: title, title, body: description }));

  const distroTexts = Object.fromEntries(
    DISTROS.map(({ id, name, website }) => [
      id,
      {
        need: t(`distrosSection.chooser.needs.${id}.need`),
        why: t(`distrosSection.chooser.needs.${id}.why`),
        feel: t(`distrosSection.distros.${id}.feel`),
        example: t(`distrosSection.distros.${id}.example`),
        details: (
          <>
            <dl className="mt-10 grid gap-8 sm:grid-cols-3">
              {DETAILS.map(([list, label]) => (
                <div key={list} className="border-t border-subtle pt-4">
                  <dt className="text-sm text-text-tertiary">{t(`distrosSection.${label}`)}</dt>
                  {(t.raw(`distrosSection.distros.${id}.${list}`) as string[]).map((entry) => (
                    <dd key={entry} className="mt-2 text-text-primary">
                      {entry}
                    </dd>
                  ))}
                </div>
              ))}
            </dl>
            <p className="mt-8 max-w-2xl text-text-tertiary">
              {t(`distrosSection.distros.${id}.description`)}
            </p>
            <div className="ui-public-cta-row">
              <Link
                href={`${ROUTES.public.builders}#${BUILD_ANCHORS.request}-${id}`}
                className="ui-public-cta"
              >
                {t('distrosSection.show.ask', { name })}
              </Link>
              <a
                href={website}
                target="_blank"
                rel="noopener noreferrer"
                className="ui-public-cta-ghost"
              >
                {t('distrosSection.visitWebsite')}
              </a>
            </div>
          </>
        ),
      } satisfies DistroTexts,
    ]),
  ) as Record<DistroId, DistroTexts>;

  return (
    <>
      <PictureSection src="/home/stick.webp" side="right" level={1} title={t('hero.title')}>
        <p className="ui-public-section-lede mt-6">{t('hero.subtitle')}</p>
        <p className="mt-4 text-text-tertiary">{t('hero.intro')}</p>
        <div className="ui-public-cta-row">
          <a href="#try" className="ui-public-cta">
            {t('distrosSection.chooser.heading')}
          </a>
        </div>
      </PictureSection>

      <section id="try" className="ui-public-column scroll-mt-16 py-20 sm:py-32">
        <h2 className="ui-public-display-lg max-w-[20ch]">{t('distrosSection.chooser.heading')}</h2>
        <p className="ui-public-section-lede mb-12 mt-6 sm:mb-16">
          {t('distrosSection.chooser.subtitle')}
        </p>
        <LinuxTry
          texts={distroTexts}
          labels={{
            needs: t('distrosSection.chooser.heading'),
            menu: t('distrosSection.show.menu'),
            files: t('distrosSection.show.files'),
            browser: t('distrosSection.show.browser'),
            drawn: t('distrosSection.show.drawn'),
            prompt: t('distrosSection.show.prompt'),
            example: t('distrosSection.show.example'),
          }}
        />
      </section>

      <Section density="spacious" tone="tinted" contained={false}>
        <div className="ui-public-column">
          <h2 className="ui-public-display-lg">{t('benefitsSection.heading')}</h2>
          <p className="ui-public-section-lede mt-6">{t('benefitsSection.subtitle')}</p>
          <LineList
            className="mt-12 sm:mt-16"
            items={lines(t.raw('benefitsSection.items') as TitledText[])}
          />
        </div>
      </Section>

      <PictureSection src="/home/bench.webp" side="left" title={t('servicesSection.heading')}>
        <p className="ui-public-section-lede mt-6">{t('servicesSection.subtitle')}</p>
        <p className="mt-6 text-lg text-text-primary">{t('servicesSection.priceInfo')}</p>
        <div className="ui-public-cta-row">
          <Link href={ROUTES.public.contact} className="ui-public-cta">
            {t('quickCta.consult')}
          </Link>
          {CONTACT.phoneTel && (
            <a href={CONTACT.phoneTel} className="ui-public-cta-ghost">
              {t('quickCta.call')}
            </a>
          )}
        </div>
      </PictureSection>

      <Section density="spacious" contained={false}>
        <div className="ui-public-column">
          <LineList items={lines(t.raw('servicesSection.items') as TitledText[])} />
          <h2 className="ui-public-display-md mt-24">{t('advantages.heading')}</h2>
          <p className="ui-public-section-lede mt-4">{t('advantages.subtitle')}</p>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {(t.raw('advantages.items') as { title: string; points: string[] }[]).map(
              ({ title, points }) => (
                <div key={title} className="border-t border-subtle pt-5">
                  <h3 className="ui-public-card-title">{title}</h3>
                  <ul className="mt-3 space-y-2 text-text-secondary">
                    {points.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>
                </div>
              ),
            )}
          </div>
        </div>
      </Section>

      <Section density="spacious" tone="tinted" contained={false}>
        <div className="ui-public-column">
          <h2 className="ui-public-display-lg max-w-[20ch]">{t('finalCta.heading')}</h2>
          <p className="ui-public-section-lede mt-6">{t('finalCta.body')}</p>
          <div className="ui-public-cta-row">
            <Link
              href={`${ROUTES.public.builders}#${BUILD_ANCHORS.request}`}
              className="ui-public-cta"
            >
              {t('finalCta.start')}
            </Link>
            <Link href={ROUTES.public.services} className="ui-public-cta-ghost">
              {t('finalCta.explore')}
            </Link>
          </div>
        </div>
      </Section>
    </>
  );
}
