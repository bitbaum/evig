import { redirect } from '@/i18n/navigation';
import { getLocale } from 'next-intl/server';

/** Legacy URL — the public catalogue is Machines. */
export default async function LegacyShopCategoryRedirect() {
  const locale = await getLocale();
  redirect({
    href: '/machines',
    locale,
  });
}
