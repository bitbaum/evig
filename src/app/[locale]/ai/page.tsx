import type { Metadata } from 'next';
import { DivisionPage, divisionMetadata } from '@/components/divisions/DivisionPage';
import { getDivisionPage } from '@/config/divisions';

interface AiPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: AiPageProps): Promise<Metadata> {
  const { locale } = await params;
  return divisionMetadata(locale, 'ai');
}

export default async function AiDivisionPage({ params }: AiPageProps) {
  const { locale } = await params;
  return <DivisionPage locale={locale} division={getDivisionPage('ai')} />;
}
