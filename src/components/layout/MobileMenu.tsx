'use client';

import { ArrowRight, ChevronLeft, X } from 'lucide-react';
import Image from 'next/image';
import { useSession } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/button';
import { Drawer } from '@/components/ui/Drawer';
import { LocaleSwitcher } from '@/components/ui/LocaleSwitcher';
import { Logo } from '@/components/ui/Logo';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { mainNavigation } from '@/config/navigation';
import { ROUTES } from '@/config/routes';
import { Link } from '@/i18n/navigation';

const WORD =
  'flex min-h-touch w-full items-center justify-between gap-4 whitespace-normal rounded-none px-0 py-2.5 text-left font-display font-normal tracking-[-0.025em] text-text-primary hover:bg-transparent';

/** The menu on a phone: a full screen of large words; each opens its own page of links. */
export function MobileMenu({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const t = useTranslations('nav');
  const tAccessibility = useTranslations('accessibility');
  const { data: session } = useSession();
  const [open, setOpen] = useState<string | null>(null);
  const group = mainNavigation.find(({ nameKey }) => nameKey === open);
  const label = (key: string) => t(`items.${key}` as never);

  const close = () => {
    setOpen(null);
    onClose();
  };

  return (
    <Drawer
      isOpen={isOpen}
      onClose={close}
      ariaLabel={t('moreLabel')}
      rootClassName="lg:hidden"
      className="ui-menu-screen border-0 bg-surface-page sm:max-w-none"
    >
      <div className="flex h-14 shrink-0 items-center justify-between px-5 sm:h-16 sm:px-8">
        {group ? (
          <Button
            variant="ghost"
            onClick={() => setOpen(null)}
            className="-ml-2 min-h-touch gap-1 px-2 text-base text-text-secondary hover:bg-transparent"
          >
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            {t('back')}
          </Button>
        ) : (
          <span onClickCapture={close}>
            <Logo />
          </span>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={close}
          aria-label={tAccessibility('closeMenu')}
          className="-mr-2.5 h-11 w-11 text-text-primary hover:bg-transparent"
        >
          <X className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
        </Button>
      </div>

      <nav className="flex-1 overflow-y-auto px-5 pb-8 pt-4 sm:px-8" key={open ?? 'all'}>
        {group ? (
          <>
            <div className="dark ui-picture-ground ui-menu-rise relative mb-6 aspect-[16/9] overflow-hidden rounded-3xl">
              <Image src={group.picture} alt="" fill sizes="100vw" className="object-cover" />
            </div>
            <ul>
              {group.items.map((item, index) => (
                <li key={item.nameKey} className="ui-menu-rise" style={{ '--i': index } as never}>
                  <Link href={item.href} onClick={close} className="block py-3">
                    <span className="font-display text-2xl tracking-[-0.02em] text-text-primary">
                      {label(item.nameKey)}
                    </span>
                    <span className="mt-0.5 block text-text-tertiary">
                      {label(item.descriptionKey)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <ul>
            {mainNavigation.map(({ nameKey }, index) => (
              <li key={nameKey} className="ui-menu-rise" style={{ '--i': index } as never}>
                <Button
                  variant="ghost"
                  onClick={() => setOpen(nameKey)}
                  className={`${WORD} h-auto text-4xl`}
                >
                  {label(nameKey)}
                </Button>
              </li>
            ))}
          </ul>
        )}
      </nav>

      <div className="shrink-0 border-t border-subtle px-5 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-3 sm:px-8">
        <div className="flex items-center justify-between">
          <LocaleSwitcher openUpward className="-ml-2" />
          <ThemeToggle className="-mr-2.5" />
        </div>
        <div className="mt-2">
          {session?.user ? (
            <Link href={ROUTES.account} onClick={close} className="ui-public-cta w-full gap-3">
              <Avatar
                src={session.user.image}
                name={session.user.name || session.user.email}
                size="sm"
              />
              {t('toDashboard')}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          ) : (
            <Link href={ROUTES.public.login} onClick={close} className="ui-public-cta w-full">
              {t('login')}
            </Link>
          )}
        </div>
      </div>
    </Drawer>
  );
}
