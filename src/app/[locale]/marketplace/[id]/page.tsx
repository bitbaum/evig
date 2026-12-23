import { redirect } from '@/i18n/navigation';
import { ROUTES } from '@/config/routes';

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  redirect({ href: ROUTES.public.machine(id), locale });
}
