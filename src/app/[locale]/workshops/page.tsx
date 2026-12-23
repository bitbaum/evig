import { redirect } from '@/i18n/navigation';
import { ROUTES } from '@/config/routes';

export default async function WorkshopsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  redirect({ href: ROUTES.public.learn, locale });
}
