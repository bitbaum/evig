'use client';

import type { LucideIcon } from 'lucide-react';
import { Menu } from 'lucide-react';
import { SiteTabBar } from '@bitbaum/sitekit/react';
import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';

export interface BottomNavItem {
  key: string;
  href: string;
  label: string;
  icon: LucideIcon;
  active: boolean;
}

interface BottomNavProps {
  items: BottomNavItem[];
  /** Accessible name for the <nav>. */
  ariaLabel: string;
  /** Optional trailing "more" button (opens a sheet or the full sidebar). */
  more?: { label: string; ariaLabel: string; onClick: () => void; expanded?: boolean };
}

/**
 * BottomNav — the mobile bottom tab bar (`<lg` only), @bitbaum/sitekit's
 * SiteTabBar. The admin shell and the user dashboard feed items into this one
 * wrapper; which tab is current comes from their own route logic (`active`),
 * not from the path. Pair it with `.has-bottom-nav` on the shell so
 * `--bottom-nav-clearance` keeps content clear of the bar (see globals.css);
 * the package's own spacer is hidden there.
 */
export function BottomNav({ items, ariaLabel, more }: BottomNavProps) {
  return (
    <SiteTabBar
      label={ariaLabel}
      Link={Link}
      currentPath=""
      className="evig-bottom-nav"
      items={items.map((item) => {
        const Icon = item.icon;
        return {
          path: item.href,
          label: item.label,
          icon: <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />,
          current: item.active,
        };
      })}
      extra={
        more && (
          <Button
            type="button"
            variant="ghost"
            className="sk-tab h-auto rounded-none"
            onClick={more.onClick}
            aria-label={more.ariaLabel}
            aria-expanded={more.expanded}
          >
            <span className="sk-tab-icon" aria-hidden="true">
              <Menu className="h-5 w-5 shrink-0" />
            </span>
            <span className="sk-tab-label">{more.label}</span>
          </Button>
        )
      }
    />
  );
}
