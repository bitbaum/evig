import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { PictureSection } from '@/components/home/PictureSection';
import { Section } from '@/components/layout/Section';
import { BUILD_ANCHORS, BUILD_CONFIGS, BUILD_PARTS, BUILD_STEPS } from '@/config/builds';
import { EXTERNAL_LINKS } from '@/config/org';
import { ROUTES } from '@/config/routes';
import { Link } from '@/i18n/navigation';
import { BuildRequest } from './BuildRequest';

interface Props {
  params: Promise<{ locale: string }>;
}

const MORE = [
  { id: 'learn', href: ROUTES.public.workshops },
  { id: 'make', href: '/services/web-design-development' },
  { id: 'repair', href: ROUTES.public.itHilfe },
] as const;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'build' });
  return { title: t('meta.title'), description: t('meta.description') };
}

/** Used computers made faster for people who build: bought here or brought along. */
export default async function BuildPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'build' });
  const mine = `#${BUILD_ANCHORS.request}-mine`;

  return (
    <div className="bg-canvas">
      <PictureSection src="/home/parts.webp" side="right" title={t('hero.title')} level={1}>
        <p className="ui-public-section-lede mt-6">{t('hero.body')}</p>
        <div className="ui-public-cta-row">
          <a href={`#${BUILD_ANCHORS.configs}`} className="ui-public-cta">
            {t('hero.ctaChoose')}
          </a>
          <a href={mine} className="ui-public-cta-ghost">
            {t('hero.ctaBring')}
          </a>
        </div>
      </PictureSection>

      {/* ── What goes in, and what each part changes ────────────────── */}
      <Section density="spacious" contained={false}>
        <div className="ui-public-column">
          <h2 className="ui-public-display-lg">{t('parts.title')}</h2>
          <p className="ui-public-section-lede mt-6">{t('parts.lede')}</p>
          <dl className="mt-12 border-t border-subtle sm:mt-16">
            {BUILD_PARTS.map((part) => (
              <div
                key={part}
                className="grid gap-2 border-b border-subtle py-6 md:grid-cols-[1fr_1.4fr] md:gap-10 md:py-8"
              >
                <dt className="font-display text-2xl tracking-tight text-text-primary">
                  {t(`parts.${part}.title`)}
                </dt>
                <dd className="text-lg leading-relaxed text-text-secondary">
                  {t(`parts.${part}.body`)}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-8 max-w-2xl text-text-tertiary">{t('parts.honest')}</p>
        </div>
      </Section>

      {/* ── The configurations ──────────────────────────────────────── */}
      <section id={BUILD_ANCHORS.configs} className="scroll-mt-16 bg-surface-inset">
        <div className="ui-public-column py-20 sm:py-28">
          <h2 className="ui-public-display-lg">{t('configs.title')}</h2>
          <p className="ui-public-section-lede mt-6">{t('configs.lede')}</p>
          <ul className="mt-12 grid gap-4 sm:mt-16 lg:grid-cols-3 lg:gap-5">
            {BUILD_CONFIGS.map(({ id, memoryGb, storage, graphicsGb }) => (
              <li key={id} className="ui-public-card">
                <h3 className="font-display text-3xl tracking-tight text-text-primary">
                  {t(`configs.${id}.title`)}
                </h3>
                <p className="mt-3 leading-relaxed text-text-secondary lg:min-h-[6.5rem]">
                  {t(`configs.${id}.body`)}
                </p>
                <dl className="mt-6 border-t border-subtle">
                  {[
                    [t('configs.memory'), `${memoryGb} GB`],
                    [t('configs.storage'), storage],
                    [
                      t('configs.graphics'),
                      graphicsGb ? t('configs.from', { gb: graphicsGb }) : t('configs.builtIn'),
                    ],
                  ].map(([name, value]) => (
                    <div
                      key={name}
                      className="flex items-baseline justify-between gap-4 border-b border-subtle py-3"
                    >
                      <dt className="text-sm text-text-tertiary">{name}</dt>
                      <dd className="text-lg tabular-nums text-text-primary">{value}</dd>
                    </div>
                  ))}
                </dl>
                <a
                  href={`#${BUILD_ANCHORS.request}-${id}`}
                  className="ui-public-link mt-6 self-start"
                >
                  {t('configs.choose')}
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-8 max-w-2xl text-text-tertiary">{t('configs.price')}</p>
        </div>
      </section>

      {/* ── Linux and the tools ─────────────────────────────────────── */}
      <Section density="spacious" contained={false}>
        <div className="ui-public-column">
          <h2 className="ui-public-display-lg max-w-[24ch]">{t('software.title')}</h2>
          <div className="mt-12 grid gap-12 sm:mt-16 md:grid-cols-3 md:gap-10">
            <div>
              <h3 className="ui-public-card-title">{t('software.linux.title')}</h3>
              <p className="ui-public-card-body">{t('software.linux.body')}</p>
              <a href={EXTERNAL_LINKS.tlonix} className="ui-public-link mt-3">
                {t('software.linux.cta')}
              </a>
            </div>
            <div>
              <h3 className="ui-public-card-title">{t('software.tools.title')}</h3>
              <p className="ui-public-card-body">{t('software.tools.body')}</p>
            </div>
            <div>
              <h3 className="ui-public-card-title">{t('software.own.title')}</h3>
              <p className="ui-public-card-body">{t('software.own.body')}</p>
              <Link href={ROUTES.public.openSourceSolutions} className="ui-public-link mt-3">
                {t('software.own.cta')}
              </Link>
            </div>
          </div>
        </div>
      </Section>

      {/* ── How it goes ─────────────────────────────────────────────── */}
      <section className="ui-public-column pb-20 sm:pb-28">
        <h2 className="ui-public-display-lg">{t('steps.title')}</h2>
        <ol className="mt-12 grid gap-10 sm:mt-16 sm:grid-cols-2 lg:grid-cols-4">
          {BUILD_STEPS.map((step, index) => (
            <li key={step} className="border-t border-strong pt-5">
              <span className="text-sm tabular-nums text-text-tertiary">{index + 1}</span>
              <h3 className="ui-public-card-title mt-3">{t(`steps.${step}.title`)}</h3>
              <p className="ui-public-card-body">{t(`steps.${step}.body`)}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ── Ask ─────────────────────────────────────────────────────── */}
      <section id={BUILD_ANCHORS.request} className="scroll-mt-16 bg-surface-inset">
        <div className="ui-public-column grid gap-12 py-20 sm:py-28 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
          <div>
            <h2 className="ui-public-display-lg">{t('request.title')}</h2>
            <p className="ui-public-section-lede mt-6">{t('request.lede')}</p>
          </div>
          <BuildRequest />
        </div>
      </section>

      {/* ── What comes after the computer ───────────────────────────── */}
      <Section density="spacious" contained={false}>
        <div className="ui-public-column">
          <h2 className="ui-public-display-lg">{t('more.title')}</h2>
          <ul className="mt-12 grid gap-4 md:grid-cols-3 md:gap-5">
            {MORE.map(({ id, href }) => (
              <li key={id} className="ui-public-card">
                <h3 className="ui-public-card-title">{t(`more.${id}.title`)}</h3>
                <p className="ui-public-card-body">{t(`more.${id}.body`)}</p>
                <Link href={href} className="ui-public-link mt-auto self-start pt-4">
                  {t(`more.${id}.cta`)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Section>
    </div>
  );
}
