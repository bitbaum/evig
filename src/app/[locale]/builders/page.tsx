import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { PictureSection } from '@/components/home/PictureSection';
import { LineList } from '@/components/layout/LineList';
import { Section } from '@/components/layout/Section';
import { StepList } from '@/components/layout/StepList';
import { RequestForm } from '@/components/request/RequestForm';
import {
  BUILD_ANCHORS,
  BUILD_CONFIGS,
  BUILD_PARTS,
  BUILD_STEPS,
  LINUX_CHOICES,
} from '@/config/builds';
import { EXTERNAL_LINKS } from '@/config/org';
import { ROUTES } from '@/config/routes';
import { Link } from '@/i18n/navigation';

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
          <LineList
            className="mt-12 sm:mt-16"
            items={BUILD_PARTS.map((part) => ({
              id: part,
              title: t(`parts.${part}.title`),
              body: t(`parts.${part}.body`),
            }))}
          />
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
        <StepList
          items={BUILD_STEPS.map((step) => ({
            id: step,
            title: t(`steps.${step}.title`),
            body: t(`steps.${step}.body`),
          }))}
        />
      </section>

      {/* ── Ask ─────────────────────────────────────────────────────── */}
      <section id={BUILD_ANCHORS.request} className="scroll-mt-16 bg-surface-inset">
        <div className="ui-public-column grid gap-12 py-20 sm:py-28 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
          <div>
            <h2 className="ui-public-display-lg">{t('request.title')}</h2>
            <p className="ui-public-section-lede mt-6">{t('request.lede')}</p>
          </div>
          <RequestForm
            anchor={BUILD_ANCHORS.request}
            page={ROUTES.public.builders}
            subject={t('meta.title')}
            questions={[
              {
                id: 'source',
                label: t('request.source'),
                initial: 'used',
                options: [
                  { value: 'used', label: t('request.used') },
                  { value: 'mine', label: t('request.mine') },
                ],
              },
              {
                id: 'config',
                label: t('request.config'),
                initial: 'unsure',
                options: [
                  ...BUILD_CONFIGS.map(({ id }) => ({
                    value: id as string,
                    label: t(`configs.${id}.title`),
                  })),
                  { value: 'unsure', label: t('request.unsure') },
                ],
              },
              {
                id: 'linux',
                label: t('request.linux'),
                initial: LINUX_CHOICES[0],
                options: LINUX_CHOICES.map((name) => ({ value: name, label: name })),
              },
            ]}
            noteLabel={t('request.note')}
            notePlaceholder={t('request.notePlaceholder')}
          />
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
