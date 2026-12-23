import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { ORG } from '@/config/org';
import { MachineRequestForm } from '@/components/public/MachineRequestForm';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'machines' });
  return {
    title: t('request.metaTitle'),
    description: t('request.metaDescription'),
    openGraph: {
      title: `${t('request.metaTitle')} | ${ORG.name}`,
      description: t('request.metaDescription'),
    },
  };
}

export default async function MachineRequestPage({
  searchParams,
}: {
  searchParams: Promise<{ machine?: string }>;
}) {
  const t = await getTranslations('machines');
  const { machine } = await searchParams;

  return (
    <div className="public-page">
      <section className="public-section public-request">
        <h1 className="public-display">{t('request.title')}</h1>
        <p className="public-lede">{t('request.lede')}</p>
        <MachineRequestForm machineTitle={machine} />
      </section>
    </div>
  );
}
