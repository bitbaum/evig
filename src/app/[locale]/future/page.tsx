import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { WorkCheck } from '@/components/future/WorkCheck';
import { PictureSection } from '@/components/home/PictureSection';
import { ScrollStory } from '@/components/story/ScrollStory';
import { HAND_CHAPTERS, QUESTIONS, WORK_ANCHOR } from '@/config/future';
import { ROUTES } from '@/config/routes';
import { Link } from '@/i18n/navigation';

interface Props {
  params: Promise<{ locale: string }>;
}

const ANSWERS = ['happening', 'today', 'missing'] as const;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'future' });
  return { title: t('meta.title'), description: t('meta.description') };
}

/** What AI and robots change for people, and what evig does about it. */
export default async function FuturePage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'future' });

  return (
    <div className="bg-canvas">
      <PictureSection src="/home/robots.webp" side="right" title={t('hero.title')} level={1}>
        <p className="ui-public-section-lede mt-6">{t('hero.body')}</p>
        <div className="ui-public-cta-row">
          <a href={`#${WORK_ANCHOR}`} className="ui-public-cta">
            {t('hero.ctaWork')}
          </a>
          <Link href={ROUTES.public.workshops} className="ui-public-cta-ghost">
            {t('hero.ctaLearn')}
          </Link>
        </div>
      </PictureSection>

      <ScrollStory
        film="hand"
        chapters={HAND_CHAPTERS.map((chapter) => ({
          ...chapter,
          title: t(`hand.${chapter.id}.title`),
          body: t(`hand.${chapter.id}.body`),
        }))}
      />

      <section id={WORK_ANCHOR} className="ui-public-column scroll-mt-16 py-20 sm:py-28 lg:py-36">
        <h2 className="ui-public-display-lg">{t('check.title')}</h2>
        <p className="ui-public-section-lede mt-6">{t('check.lede')}</p>
        <WorkCheck />
      </section>

      <section className="ui-public-column pb-20 sm:pb-28 lg:pb-36">
        <h2 className="ui-public-display-lg">{t('questions.title')}</h2>
        <p className="ui-public-section-lede mt-6">{t('questions.lede')}</p>
        <ol className="mt-16 sm:mt-24">
          {QUESTIONS.map(({ id, href }) => (
            <li
              key={id}
              className="grid gap-8 border-t border-subtle py-12 sm:py-16 lg:grid-cols-[1fr_1.2fr] lg:gap-20 lg:py-24"
            >
              <h3 className="ui-public-display-md lg:sticky lg:top-28 lg:self-start">
                {t(`questions.${id}.title`)}
              </h3>
              <dl className="space-y-8">
                {ANSWERS.map((answer) => (
                  <div key={answer}>
                    <dt className="text-sm font-medium text-text-tertiary">
                      {t(`questions.${answer}`)}
                    </dt>
                    <dd className="mt-2 text-lg leading-relaxed text-text-secondary">
                      {t(`questions.${id}.${answer}`)}
                      {answer === 'today' && (
                        <Link href={href} className="ui-public-link mt-3 flex">
                          {t(`questions.${id}.cta`)}
                        </Link>
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ol>
      </section>

      <PictureSection src="/home/reach.webp" side="right" title={t('close.title')}>
        <p className="ui-public-section-lede mt-6">{t('close.body')}</p>
        <div className="ui-public-cta-row">
          <Link href={ROUTES.public.workshops} className="ui-public-cta">
            {t('hero.ctaLearn')}
          </Link>
          <Link href={ROUTES.public.getInvolved} className="ui-public-cta-ghost">
            {t('close.ctaJoin')}
          </Link>
        </div>
      </PictureSection>
    </div>
  );
}
