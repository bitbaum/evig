'use client';

/**
 * evig's header is @bitbaum/sitekit's masthead (fleet AGENTS.md, "The
 * experience belongs to the package"). evig supplies the words, the
 * destinations (config/navigation.ts), the logo and its controls; the package
 * owns the bar, the full-width panels, the phone menu, dismissal, focus and
 * touch targets, and the hide-on-scroll.
 *
 * - The header slides away on scroll-down and returns on scroll-up, and
 *   publishes `--sk-app-header-offset` (its height, or 0 while hidden), which
 *   the sticky sub-navigation bars follow (see `.sticky-below-header` in
 *   globals.css).
 * - Command palette, language, theme and the call to action show from xl;
 *   below it the bar keeps the palette, the account and (from sm) the theme,
 *   and the phone menu carries language and theme.
 */

import dynamic from 'next/dynamic';
import { SiteMasthead } from '@bitbaum/sitekit/react';
import { useTranslations } from 'next-intl';
import { Link, usePathname } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
import { LocaleSwitcher } from '@/components/ui/LocaleSwitcher';
import { Logo } from '@/components/ui/Logo';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { mainNavigation } from '@/config/navigation';
import { navItemLabel, type NavTranslator } from './nav-i18n';
import { navGroups, navLinks } from './nav-groups';

// Loaded client-side only (ssr: false), after the first paint.
const UserMenu = dynamic(
  () => import('@/components/auth/UserMenu').then((m) => ({ default: m.UserMenu })),
  { ssr: false },
);
const UserCommandPalette = dynamic(
  () =>
    import('@/components/search/UserCommandPalette').then((m) => ({
      default: m.UserCommandPalette,
    })),
  { ssr: false },
);
const CommandPaletteTrigger = dynamic(
  () =>
    import('@/components/search/CommandPaletteTrigger').then((m) => ({
      default: m.CommandPaletteTrigger,
    })),
  { ssr: false },
);

export function Header() {
  const pathname = usePathname();
  const tNav = useTranslations('nav');
  const tAccessibility = useTranslations('accessibility');
  const t = tNav as NavTranslator;

  // Highlighted items (Kontakt) are the bar's call to action, from xl.
  const actionItems = mainNavigation.filter((item) => item.highlight);

  return (
    <>
      <SiteMasthead
        appearance="application"
        chrome={{ name: 'evig', tagline: '', footerNote: '' }}
        Link={Link}
        currentPath={pathname}
        navItems={navLinks(mainNavigation, t)}
        navGroups={navGroups(mainNavigation, t)}
        navLayout="bar"
        navPanel="sheet"
        navLabel={tAccessibility('mainNavigation')}
        menuLabel={tAccessibility('openMenu')}
        hideOnScroll
        brand={<Logo linked={false} />}
        actions={
          <>
            <span className="hidden items-center gap-2 xl:flex">
              <CommandPaletteTrigger />
              <LocaleSwitcher />
              <ThemeToggle />
              {/* In a span: the package styles an anchor directly in the bar. */}
              {actionItems.map((item) => (
                <span key={item.name} className="inline-flex">
                  <Button href={item.href} variant="outline" size="sm" className="min-h-touch">
                    {item.nameKey ? navItemLabel(t, item.nameKey) : item.name}
                  </Button>
                </span>
              ))}
            </span>
            <span className="flex items-center gap-1.5 xl:hidden">
              <ThemeToggle className="hidden sm:inline-flex" />
              <CommandPaletteTrigger />
            </span>
            <UserMenu />
          </>
        }
        menuActions={
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="mb-2 text-xs font-medium text-text-tertiary">{tNav('language')}</p>
              <LocaleSwitcher inline />
            </div>
            <div className="sm:hidden">
              <ThemeToggle />
            </div>
          </div>
        }
      />
      {/* One palette dialog at every width; the triggers above open it by event. */}
      <UserCommandPalette />
    </>
  );
}
