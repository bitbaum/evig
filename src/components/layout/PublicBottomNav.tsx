'use client';

import { GraduationCap, House, Laptop, Wrench } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { usePathname } from '@/i18n/navigation';
import { ROUTES } from '@/config/routes';
import { BottomNav } from './BottomNav';

/** The public site on a phone: five places, always under the thumb. */
export function PublicBottomNav({
  menuOpen,
  onOpenMenu,
}: {
  menuOpen: boolean;
  onOpenMenu: () => void;
}) {
  const t = useTranslations('nav');
  const pathname = usePathname() ?? '/';
  const within = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

  return (
    <BottomNav
      ariaLabel={t('tabsLabel')}
      items={[
        { key: 'home', href: '/', label: t('home'), icon: House, active: pathname === '/' },
        {
          key: 'marketplace',
          href: ROUTES.public.marketplace,
          label: t('marketplace'),
          icon: Laptop,
          active: within(ROUTES.public.marketplace),
        },
        {
          key: 'help',
          href: ROUTES.public.itHilfe,
          label: t('items.sectionHelp'),
          icon: Wrench,
          active: within(ROUTES.public.itHilfe),
        },
        {
          key: 'learn',
          href: '/knowhow',
          label: t('learn'),
          icon: GraduationCap,
          active: within('/knowhow'),
        },
      ]}
      more={{
        label: t('more'),
        ariaLabel: t('moreLabel'),
        onClick: onOpenMenu,
        expanded: menuOpen,
      }}
    />
  );
}
