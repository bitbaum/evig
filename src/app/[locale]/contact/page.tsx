// SSR only — lucide-react in server component scope causes React-null in certain Turbopack SSG bundles
export const dynamic = 'force-dynamic';

import { Metadata } from 'next';
import { ORG, CONTACT } from '@/config/org';
import { PageHero } from '@/components/layout/PageHero';
import { Section } from '@/components/layout/Section';
import { getTranslations } from 'next-intl/server';

import ContactForm from './ContactForm';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'contact' });
  const title = `${t('meta.title')} | ${ORG.name}`;
  const description = t('meta.description');
  return {
    title: { absolute: title },
    description,
    openGraph: { title, description, type: 'website' },
  };
}

export default async function ContactPage() {
  const t = await getTranslations('contact');

  const contactInfo = [
    {
      title: t('info.email'),
      value: CONTACT.email,
      link: `mailto:${CONTACT.email}`,
    },
  ];

  return (
    <main>
      {/* Hero Section */}
      <PageHero title={t('hero.title')} subtitle={t('hero.subtitle')} />

      <Section density="default" contained={false} className="pt-0 sm:pt-0 lg:pt-0">
        <div className="ui-public-column grid gap-12 lg:grid-cols-[1fr_2fr] lg:gap-20">
          <dl className="space-y-8">
            {contactInfo.map((info) => (
              <div key={info.title}>
                <dt className="text-sm text-text-tertiary">{info.title}</dt>
                <dd className="mt-1 text-lg">
                  {info.link ? (
                    <a href={info.link} className="ui-public-link">
                      {info.value}
                    </a>
                  ) : (
                    <span className="whitespace-pre-line text-text-primary">{info.value}</span>
                  )}
                </dd>
              </div>
            ))}
          </dl>
          <ContactForm />
        </div>
      </Section>
    </main>
  );
}
