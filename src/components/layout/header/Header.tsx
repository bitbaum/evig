'use client';

import dynamic from 'next/dynamic';
import { Menu } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { HirnButton } from '@/components/hirn/HirnPublicPanel';
import { Button } from '@/components/ui/button';
import { LocaleSwitcher } from '@/components/ui/LocaleSwitcher';
import { Logo } from '@/components/ui/Logo';
import { mainNavigation, OPENS_ON_PICTURE } from '@/config/navigation';
import { useHeadroom } from '@/hooks/useHeadroom';
import { Link, usePathname } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { MenuPanel } from './MenuPanel';

// Loaded in the browser only, after the first paint.
const UserMenu = dynamic(() => import('@/components/auth/UserMenu').then((m) => m.UserMenu), {
  ssr: false,
});
const UserCommandPalette = dynamic(
  () => import('@/components/search/UserCommandPalette').then((m) => m.UserCommandPalette),
  { ssr: false },
);
const CommandPaletteTrigger = dynamic(
  () => import('@/components/search/CommandPaletteTrigger').then((m) => m.CommandPaletteTrigger),
  { ssr: false },
);

/** Passing over a word is not asking for its menu. */
const OPEN_AFTER_MS = 90;
const CLOSE_AFTER_MS = 180;

interface HeaderProps {
  menuOpen: boolean;
  onOpenMenu: () => void;
  /** The hamburger, for shells whose bottom nav does not open the menu. */
  showMenuButton: boolean;
  assistantOpen: boolean;
  /** Omit to leave the assistant out. */
  onOpenAssistant?: () => void;
}

/**
 * The bar at the top of every page. It stands on the opening picture, turns to
 * glass once the page moves, steps aside while reading down and returns on the
 * way up.
 */
export function Header({
  menuOpen,
  onOpenMenu,
  showMenuButton,
  assistantOpen,
  onOpenAssistant,
}: HeaderProps) {
  const t = useTranslations('nav');
  const tAccessibility = useTranslations('accessibility');
  const pathname = usePathname() ?? '/';
  const ref = useRef<HTMLElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [open, setOpen] = useState<string | null>(null);
  const { atTop, hidden } = useHeadroom(ref, open !== null || menuOpen);

  // The last group stays in the panel while it folds away.
  const [last, setLast] = useState(mainNavigation[0].nameKey);
  const group = mainNavigation.find(({ nameKey }) => nameKey === (open ?? last))!;

  const show = (nameKey: string | null) => {
    clearTimeout(timer.current);
    if (nameKey) setLast(nameKey);
    setOpen(nameKey);
  };
  const showSoon = (nameKey: string | null) => {
    clearTimeout(timer.current);
    const wait = nameKey === null ? CLOSE_AFTER_MS : open ? 0 : OPEN_AFTER_MS;
    timer.current = setTimeout(() => show(nameKey), wait);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  // Opened with the keyboard: go to its first link.
  const enterPanel = useRef(false);
  useEffect(() => {
    if (!open || !enterPanel.current) return;
    enterPanel.current = false;
    ref.current?.querySelector<HTMLElement>('#header-menu a[href]')?.focus();
  }, [open]);

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Escape' || !open) return;
    show(null);
    ref.current?.querySelector<HTMLElement>(`[data-menu="${open}"]`)?.focus();
  };
  const onWordKeyDown = (event: KeyboardEvent, nameKey: string) => {
    if (event.key !== 'ArrowDown') return;
    event.preventDefault();
    enterPanel.current = true;
    show(nameKey);
  };

  const onPicture = OPENS_ON_PICTURE.includes(pathname) && atTop && !open;

  return (
    <>
      <header
        ref={ref}
        onKeyDown={onKeyDown}
        onMouseLeave={() => open && showSoon(null)}
        onBlur={(event) => {
          if (open && !event.currentTarget.contains(event.relatedTarget)) show(null);
        }}
        className={cn(
          'ui-header fixed inset-x-0 top-0 z-50',
          hidden && '-translate-y-full',
          open ? 'bg-surface-page' : !atTop && 'ui-header-glass',
          onPicture && 'dark',
        )}
      >
        <div className="ui-public-column">
          <nav className="flex h-14 items-center justify-between gap-6 sm:h-16">
            <Logo />

            <ul className="hidden items-center gap-1 lg:flex">
              {mainNavigation.map(({ nameKey, href }) => {
                const current = pathname === href || pathname.startsWith(`${href}/`);
                return (
                  <li key={nameKey}>
                    <Link
                      href={href}
                      data-menu={nameKey}
                      aria-expanded={open === nameKey}
                      aria-controls="header-menu"
                      aria-current={current ? 'page' : undefined}
                      onMouseEnter={() => showSoon(nameKey)}
                      onClick={() => show(null)}
                      onKeyDown={(event) => onWordKeyDown(event, nameKey)}
                      className={cn(
                        'inline-flex min-h-touch items-center whitespace-nowrap rounded-full px-3.5 text-sm transition-colors duration-300 xl:px-4',
                        'focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-action',
                        open === nameKey || (current && !open)
                          ? 'text-text-primary'
                          : 'text-text-secondary hover:text-text-primary',
                      )}
                    >
                      {t(`items.${nameKey}` as never)}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="flex shrink-0 items-center">
              <CommandPaletteTrigger />
              <LocaleSwitcher className="hidden xl:block" />
              {onOpenAssistant && <HirnButton isOpen={assistantOpen} onOpen={onOpenAssistant} />}
              <UserMenu />
              {showMenuButton && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-11 w-11 text-text-primary lg:hidden"
                  onClick={onOpenMenu}
                  aria-label={tAccessibility('openMenu')}
                  aria-expanded={menuOpen}
                >
                  <Menu className="h-5 w-5" aria-hidden="true" />
                </Button>
              )}
            </div>
            <UserCommandPalette />
          </nav>
        </div>

        <div
          id="header-menu"
          data-open={open !== null}
          className="ui-menu-panel hidden lg:grid"
          onMouseEnter={() => clearTimeout(timer.current)}
        >
          <div className="overflow-hidden">
            <MenuPanel key={group.nameKey} group={group} onClose={() => show(null)} />
          </div>
        </div>
      </header>

      {/* The page steps back while the menu is open. */}
      <div data-open={open !== null} className="ui-menu-scrim" aria-hidden="true" />
      <div className="h-14 sm:h-16" />
    </>
  );
}
