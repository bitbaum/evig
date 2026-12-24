import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import type { ReactNode } from 'react';
import { PictureSection } from '@/components/home/PictureSection';
import Heading from '@/components/ui/Heading';
import { EVIG_MARK } from '@/config/brand';
import { ORG, ORG_ORIGIN } from '@/config/org';
import { ROUTES } from '@/config/routes';
import { Link } from '@/i18n/navigation';

interface VisionPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: VisionPageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'vision' });
  const title = `${t('meta.title')} | ${ORG.name}`;
  const description = t('meta.description');
  return {
    title: { absolute: title },
    description,
    openGraph: { title, description, type: 'website' },
  };
}

const PROSE =
  'mt-6 max-w-[62ch] text-lg leading-relaxed text-text-secondary [&_strong]:font-medium [&_strong]:text-text-primary';

/** A chapter of the manifesto: its question on the left, the answer beside it. */
function Chapter({
  eyebrow,
  heading,
  children,
}: {
  eyebrow: string;
  heading?: string;
  children: ReactNode;
}) {
  return (
    <section className="ui-public-column grid gap-x-16 gap-y-6 py-20 sm:py-32 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)]">
      <p className="text-text-tertiary lg:pt-3">{eyebrow}</p>
      <div>
        {heading && (
          <Heading level={2} className="ui-public-display-lg max-w-[20ch]">
            {heading}
          </Heading>
        )}
        {children}
      </div>
    </section>
  );
}

/** The one sentence of a chapter worth stopping for. */
function Pull({ children }: { children: ReactNode }) {
  return <p className="ui-public-display-md my-12 max-w-[24ch] sm:my-16">{children}</p>;
}

/** What evig is for, in full. */
export default async function VisionPage({ params }: VisionPageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'vision' });

  const tags = {
    b: (text: ReactNode) => <strong>{text}</strong>,
    em: (text: ReactNode) => <em>{text}</em>,
    lime: (text: ReactNode) => <strong>{text}</strong>,
    a: (text: ReactNode) => (
      <a href={ORG_ORIGIN.url} target="_blank" rel="noreferrer" className="ui-public-link">
        {text}
      </a>
    ),
  };

  return (
    <>
      <PictureSection src="/home/planet-wide.webp" side="right" level={1} title={t('hero.title')}>
        <p className="mt-6 text-lg text-text-secondary sm:text-xl">{t.rich('hero.lede', tags)}</p>
        <p className="mt-8 text-sm text-text-tertiary">
          {t('badge.region')} · {t('badge.legal')}
        </p>
      </PictureSection>

      <Chapter eyebrow={t('thesis.eyebrow')} heading={t('thesis.title')}>
        <p className={PROSE}>{t.rich('thesis.p1', tags)}</p>
        <p className={PROSE}>{t.rich('thesis.ai', tags)}</p>
        <p className={PROSE}>{t.rich('thesis.robot', tags)}</p>
        <Pull>{t('thesis.pull')}</Pull>
        <p className={PROSE}>{t.rich('thesis.p2', tags)}</p>
      </Chapter>

      <PictureSection src="/home/layers.webp" side="left" title={t('origin.quote')}>
        <p className="mt-8 text-text-tertiary">{t('origin.eyebrow')}</p>
        <p className="mt-3 text-text-secondary">{t.rich('origin.p1', tags)}</p>
        <p className="mt-4 text-text-secondary">{t.rich('origin.p2', tags)}</p>
      </PictureSection>

      <Chapter eyebrow={t('diff.eyebrow')} heading={t('diff.title')}>
        <p className={PROSE}>{t('diff.intro')}</p>
        <ol className="mt-14 divide-y divide-subtle border-y border-subtle">
          {(['p1', 'p2', 'p3'] as const).map((id) => (
            <li key={id} className="grid gap-3 py-8 md:grid-cols-2 md:gap-10">
              <Heading level={3}>{t(`diff.${id}.title`)}</Heading>
              <p className="text-text-secondary">{t.rich(`diff.${id}.body`, tags)}</p>
            </li>
          ))}
        </ol>
      </Chapter>

      <PictureSection src="/home/knowledge.webp" side="right" title={t('research.title')}>
        <p className="mt-6 text-text-secondary">{t('research.p1')}</p>
        <p className="mt-4 text-lg text-text-primary">{t('research.pull')}</p>
        <p className="mt-4 text-text-secondary">{t.rich('research.p2', tags)}</p>
      </PictureSection>

      <Chapter eyebrow={t('afford.eyebrow')} heading={t('afford.title')}>
        <p className={PROSE}>{t.rich('afford.intro', tags)}</p>
        <ul className="mt-14 divide-y divide-subtle border-y border-subtle">
          {(['w1', 'w2', 'w3'] as const).map((id) => (
            <li key={id} className="grid gap-3 py-8 md:grid-cols-2 md:gap-10">
              <div>
                <p className="text-sm text-text-tertiary">{t(`afford.${id}.k`)}</p>
                <Heading level={3} className="mt-1">
                  {t(`afford.${id}.title`)}
                </Heading>
              </div>
              <p className="text-text-secondary">{t(`afford.${id}.body`)}</p>
            </li>
          ))}
        </ul>
        <p className={PROSE}>{t.rich('afford.close', tags)}</p>
      </Chapter>

      <Chapter eyebrow={t('future.eyebrow')} heading={t('future.title')}>
        <p className={PROSE}>{t('future.p1')}</p>
        <Pull>{t('future.pull')}</Pull>
        <p className={PROSE}>{t.rich('future.p2', tags)}</p>
      </Chapter>

      <section className="ui-public-band py-20 sm:py-32">
        <div className="ui-public-column">
          <svg
            viewBox={EVIG_MARK.viewBox}
            fill="none"
            aria-hidden="true"
            className="mb-10 h-20 w-20 text-action"
          >
            <g transform={EVIG_MARK.loopTransform}>
              <path
                d={EVIG_MARK.loopPath}
                pathLength={100}
                stroke="currentColor"
                strokeWidth={EVIG_MARK.strokeWidth}
                strokeLinecap="round"
                className="ui-loop-draw"
              />
            </g>
            <path d={EVIG_MARK.sparkPath} fill="currentColor" />
          </svg>
          <p className="text-text-tertiary">
            {t('close.eyebrow')} · {t('hero.tag')}
          </p>
          <Heading level={2} className="ui-public-display-lg mt-3 max-w-[20ch]">
            {t('close.title')}
          </Heading>
          <div className="mt-14 grid gap-12 md:grid-cols-2">
            {(
              [
                ['support', ROUTES.public.partnerships],
                ['build', ROUTES.public.getInvolved],
              ] as const
            ).map(([id, href]) => (
              <div key={id}>
                <p className="text-sm text-text-tertiary">{t(`close.${id}.k`)}</p>
                <Heading level={3} className="mt-1">
                  {t(`close.${id}.title`)}
                </Heading>
                <p className="mt-3 max-w-[48ch] text-text-secondary">{t(`close.${id}.body`)}</p>
                <Link href={href} className="ui-public-link mt-3">
                  {t(`close.${id}.cta`)}
                </Link>
              </div>
            ))}
          </div>
          <p className="mt-16 max-w-[62ch] text-sm text-text-tertiary">
            {t.rich('close.commercial', {
              ...tags,
              a: (text: ReactNode) => (
                <Link href={ROUTES.public.contact} className="underline">
                  {text}
                </Link>
              ),
            })}
          </p>
          <p className="mt-4 max-w-[62ch] text-sm text-text-tertiary">
            {t.rich('footer.legal', tags)}
          </p>
        </div>
      </section>
    </>
  );
}
