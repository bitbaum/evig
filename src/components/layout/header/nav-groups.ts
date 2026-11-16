/**
 * evig's navigation as @bitbaum/sitekit's groups: one group per top-level
 * item that has a menu, its `isSection` eyebrows as the group's subheadings.
 * The words come from the nav messages (nameKey / descriptionKey); the
 * destinations from config/navigation.ts, the one place they are written.
 * Items without a menu are plain links; a highlighted one (Kontakt) is the
 * bar's call to action, not a nav link.
 */

import type { SiteNavLinkGroup } from '@bitbaum/sitekit/react';
import type { NavigationItem } from '@/config/navigation';
import { navItemDescription, navItemLabel, type NavTranslator } from './nav-i18n';
import { groupItemsBySection } from './utils';

type Page = { path: string; label: string; description?: string };

function page(item: NavigationItem, t: NavTranslator): Page {
  return {
    path: item.href,
    label: item.nameKey ? navItemLabel(t, item.nameKey) : item.name,
    description: item.descriptionKey ? navItemDescription(t, item.descriptionKey) : undefined,
  };
}

export function navGroups(items: NavigationItem[], t: NavTranslator): SiteNavLinkGroup[] {
  return items
    .filter((item) => !item.highlight && item.subItems?.length)
    .map((item) => {
      const parts = groupItemsBySection(item.subItems ?? []);
      const own = parts.find((p) => p.section === null);
      const sections = parts
        .filter((p) => p.section !== null && p.items.length > 0)
        .map((p) => ({
          label: p.section!.nameKey ? navItemLabel(t, p.section!.nameKey) : p.section!.name,
          items: p.items.map((i) => page(i, t)),
        }));
      const top = page(item, t);
      return {
        label: top.label,
        description: top.description,
        overview: { path: item.href, label: top.label },
        items: (own?.items ?? []).map((i) => page(i, t)),
        ...(sections.length > 0 ? { sections } : {}),
      };
    });
}

/** Top-level items that are a link and nothing more. */
export function navLinks(items: NavigationItem[], t: NavTranslator): Page[] {
  return items.filter((item) => !item.highlight && !item.subItems?.length).map((i) => page(i, t));
}
