export const dynamic = 'force-dynamic';

import { Metadata } from 'next';
import { Briefcase } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { ORG } from '@/config/org';
import { PageHero } from '@/components/layout/PageHero';
import { Section } from '@/components/layout/Section';
import { listPublicVacancies } from '@/lib/services/hr-vacancies';
import type { RoleTrack } from '@/config/hr-vacancies';
import CareersListClient from './CareersListClient';

interface PageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ track?: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'getInvolved.careers' });
  const title = `Karriere | ${ORG.name}`;
  const description = t('subtitle');
  return {
    title: { absolute: title },
    description,
    openGraph: { title, description, type: 'website' },
  };
}

export default async function CareersPage({ params, searchParams }: PageProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'getInvolved.careers' });
  const { track } = await searchParams;
  const postings = await listPublicVacancies({
    role_track: track as RoleTrack | undefined,
  });

  return (
    <main className="min-h-screen">
      <PageHero theme="getInvolved" icon={Briefcase} title={t('title')} subtitle={t('subtitle')} />

      <Section density="default" contained={false}>
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <CareersListClient postings={postings} activeTrack={track ?? null} />
        </div>
      </Section>
    </main>
  );
}
