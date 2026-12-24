import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { PictureSection } from '@/components/home/PictureSection';
import { LineList } from '@/components/layout/LineList';
import { Section } from '@/components/layout/Section';
import { StepList } from '@/components/layout/StepList';
import { RequestForm } from '@/components/request/RequestForm';
import { ROUTES } from '@/config/routes';

interface Props {
  params: Promise<{ locale: string }>;
}

const ANCHOR = 'request';
/** What a person can ask for, or give. */
const FORMS = ['computer', 'ai', 'place'] as const;
const STEPS = ['tell', 'match', 'start'] as const;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'access' });
  return { title: t('meta.title'), description: t('meta.description') };
}

/**
 * Support for people who cannot afford the start. evig is still being founded
 * and holds no money, so the page collects requests and pledges and says so.
 */
export default async function AccessPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'access' });

  return (
    <div className="bg-canvas">
      <PictureSection src="/home/everyone.webp" side="right" title={t('hero.title')} level={1}>
        <p className="ui-public-section-lede mt-6">{t('hero.body')}</p>
        <div className="ui-public-cta-row">
          <a href={`#${ANCHOR}-need`} className="ui-public-cta">
            {t('hero.ctaAsk')}
          </a>
          <a href={`#${ANCHOR}-give`} className="ui-public-cta-ghost">
            {t('hero.ctaGive')}
          </a>
        </div>
      </PictureSection>

      <Section density="spacious" contained={false}>
        <div className="ui-public-column">
          <h2 className="ui-public-display-lg">{t('what.title')}</h2>
          <LineList
            className="mt-12 sm:mt-16"
            items={FORMS.map((id) => ({
              id,
              title: t(`what.${id}.title`),
              body: t(`what.${id}.body`),
            }))}
          />
        </div>
      </Section>

      <section className="ui-public-column pb-20 sm:pb-28">
        <h2 className="ui-public-display-lg">{t('steps.title')}</h2>
        <StepList
          items={STEPS.map((id) => ({
            id,
            title: t(`steps.${id}.title`),
            body: t(`steps.${id}.body`),
          }))}
        />
        <div className="mt-16 max-w-3xl sm:mt-20">
          <h2 className="ui-public-card-title">{t('honest.title')}</h2>
          <p className="ui-public-card-body">{t('honest.body')}</p>
        </div>
      </section>

      <section id={ANCHOR} className="scroll-mt-16 bg-surface-inset">
        <div className="ui-public-column grid gap-12 py-20 sm:py-28 lg:grid-cols-[1fr_1.3fr] lg:gap-20">
          <div>
            <h2 className="ui-public-display-lg">{t('form.title')}</h2>
            <p className="ui-public-section-lede mt-6">{t('form.lede')}</p>
          </div>
          <RequestForm
            anchor={ANCHOR}
            page={ROUTES.public.access}
            subject={t('meta.title')}
            questions={[
              {
                id: 'role',
                label: t('form.role'),
                initial: 'need',
                options: [
                  { value: 'need', label: t('form.need') },
                  { value: 'give', label: t('form.give') },
                ],
              },
              {
                id: 'what',
                label: t('form.what'),
                initial: 'computer',
                options: [
                  ...FORMS.map((id) => ({ value: id as string, label: t(`what.${id}.title`) })),
                  { value: 'other', label: t('form.other') },
                ],
              },
            ]}
            noteLabel={t('form.note')}
            notePlaceholder={t('form.notePlaceholder')}
          />
        </div>
      </section>
    </div>
  );
}
