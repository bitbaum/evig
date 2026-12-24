import type { Metadata } from 'next';
import type { LucideIcon } from 'lucide-react';
import { Eyebrow } from '@/components/ui/Eyebrow';
import type { ReactNode } from 'react';
import { Link } from '@/i18n/navigation';
import { getTranslations } from 'next-intl/server';
import { PageHero } from '@/components/layout/PageHero';
import { Section } from '@/components/layout/Section';
import { BenefitCard, BenefitCardGrid } from '@/components/community/BenefitCard';
import { Callout, InfoSection, NumberedSteps } from '@/components/community/InfoSection';
import { PageSection } from '@/components/community/PageSection';
import Heading from '@/components/ui/Heading';
import { ORG } from '@/config/org';
import { responsiveTypography } from '@/lib/responsive';

interface InvolvementPageLayoutProps {
  title: string;
  description: string;
  children: ReactNode;
  ctaText: string;
  ctaHref: string;
}

async function InvolvementPageLayout({
  title,
  description,
  children,
  ctaText,
  ctaHref,
}: InvolvementPageLayoutProps) {
  const t = await getTranslations('getInvolved.cta');
  const tEye = await getTranslations('common.eyebrows');

  return (
    <div className="min-h-screen">
      <PageHero title={title} subtitle={description}>
        <div className="ui-public-cta-row mt-8">
          <a href={ctaHref} className="ui-public-cta">
            {ctaText}
          </a>
        </div>
      </PageHero>

      <Section density="default" contained={false}>
        <div className="ui-public-column ui-public-measure">{children}</div>
      </Section>

      <Section density="spacious" contained={false}>
        <div className="ui-public-column ui-public-measure">
          <Eyebrow as="div">{tEye('ready')}</Eyebrow>
          <h2 className="ui-public-display-lg mt-4">{t('readyHeading')}</h2>
          <p className="ui-public-section-lede mt-6">{t('readyBody')}</p>
          <div className="ui-public-cta-row mt-10">
            <Link href="/get-involved/kontakt" className="ui-public-cta">
              {t('expressInterestBtn')}
            </Link>
            <Link href="/get-involved" className="ui-public-cta-ghost">
              {t('exploreOptionsBtn')}
            </Link>
          </div>
        </div>
      </Section>
    </div>
  );
}

type Topic = 'technicalExperts' | 'itHilfeTechniker' | 'partnerships';

export interface TopicPageProps {
  params: Promise<{ locale: string }>;
}

export async function topicMetadata({ params }: TopicPageProps, topic: Topic): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: `getInvolved.${topic}` });
  const title = `${t('meta.title')} | ${ORG.name}`;
  const description = t('meta.description');
  return {
    title: { absolute: title },
    description,
    openGraph: { title, description, type: 'website' },
  };
}

/** One way to take part, in full. The texts are `getInvolved.<topic>`. */
export async function TopicPage({
  params,
  topic,
  icons,
  ctaHref,
}: TopicPageProps & {
  topic: Topic;
  /** One per benefit, in the order of the texts. */
  icons: LucideIcon[];
  ctaHref: string;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'getInvolved' });

  const benefits = t.raw(`${topic}.benefits`) as { title: string; description: string }[];
  const sections = t.raw(`${topic}.sections`) as {
    title: string;
    items: string[];
    description?: string;
  }[];
  const callouts = t.raw(`${topic}.callouts`) as { title: string; content: string }[];
  const steps = (key: string) =>
    (t.raw(`${topic}.${key}.steps` as never) as string[]).map((text) => ({ text }));

  return (
    <InvolvementPageLayout
      title={t(`${topic}.title`)}
      description={t(`${topic}.description`)}
      ctaText={t(`${topic}.ctaText`)}
      ctaHref={ctaHref}
    >
      <div className="space-y-16">
        <PageSection
          title={t(`${topic}.overview.title`)}
          content={t(`${topic}.overview.content`)}
        />

        <section className="space-y-8">
          <Heading level={2} className={`${responsiveTypography.section} text-text-primary`}>
            {t(`${topic}.benefitsHeading`)}
          </Heading>
          <BenefitCardGrid>
            {benefits.slice(0, icons.length).map((benefit, index) => (
              <BenefitCard key={benefit.title} icon={icons[index]} {...benefit} />
            ))}
          </BenefitCardGrid>
        </section>

        {sections.map(({ title, items, description }) => (
          <InfoSection
            key={title}
            title={title}
            items={items.map((text) => ({ text }))}
            description={description}
          />
        ))}

        {callouts.map((callout) => (
          <Callout key={callout.title} {...callout} />
        ))}

        {topic === 'partnerships' && (
          <NumberedSteps
            title={t('partnerships.partnershipProcess.title')}
            steps={steps('partnershipProcess')}
          />
        )}
        <NumberedSteps title={t(`${topic}.howToStart.title`)} steps={steps('howToStart')} />
      </div>
    </InvolvementPageLayout>
  );
}
