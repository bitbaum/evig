import type React from 'react';
import { ROUTES } from '@/config/routes';

/**
 * Navigation Configuration - SSOT for all navigation data
 *
 * Public nav is four jobs: Machines, Learn, Donate, About.
 */

export interface NavigationItem {
  name: string;
  nameKey?: string;
  href: string;
  description?: string;
  descriptionKey?: string;
  external?: boolean;
  subItems?: NavigationItem[];
  highlight?: boolean;
  isSection?: boolean;
  badge?: string;
  icon?: React.ReactNode;
  isMultiColumn?: boolean;
  dropdownAlignment?: 'left' | 'center' | 'right';
}

export const mainNavigation: NavigationItem[] = [
  {
    name: 'Maschinen',
    nameKey: 'machines',
    href: ROUTES.public.machines,
    descriptionKey: 'machinesDesc',
  },
  {
    name: 'Lernen',
    nameKey: 'learn',
    href: ROUTES.public.learn,
    descriptionKey: 'learnDesc',
  },
  {
    name: 'Spenden',
    nameKey: 'donate',
    href: ROUTES.public.donate,
    descriptionKey: 'donateDesc',
  },
  {
    name: 'Über uns',
    nameKey: 'about',
    href: '/about',
    descriptionKey: 'aboutDesc',
  },
];

export interface SocialLink {
  name: string;
  href: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
}

export const socialLinks: SocialLink[] = [];
