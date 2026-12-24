import { SERVICE_CONFIGS, type ServiceNavGroup } from '@/app/[locale]/services/data';
import { BUILD_ANCHORS } from '@/config/builds';
import { ROUTES } from '@/config/routes';

/**
 * The site's one navigation: header menu, phone menu and footer all read it.
 *
 * Each entry is a thing a person can want from evig, in their words. Labels and
 * descriptions are `nav.items.*` in the message files; the picture is what the
 * menu shows while someone points at the line.
 */
export interface NavigationItem {
  nameKey: string;
  href: string;
  descriptionKey: string;
  picture: string;
  badge?: 'new';
}

export interface NavigationGroup extends NavigationItem {
  items: NavigationItem[];
}

const PICTURES = {
  laptop: '/home/laptop.webp',
  everyone: '/home/everyone.webp',
  layers: '/home/layers.webp',
  parts: '/home/parts.webp',
  open: '/home/open.webp',
  knowledge: '/home/knowledge.webp',
  planet: '/home/planet-wide.webp',
  bench: '/home/bench.webp',
  tower: '/home/tower.webp',
  stick: '/home/stick.webp',
  robots: '/home/robots.webp',
  reach: '/home/reach.webp',
} as const;

function item(
  nameKey: string,
  href: string,
  picture: keyof typeof PICTURES,
  more: Partial<Pick<NavigationItem, 'descriptionKey' | 'badge'>> = {},
): NavigationItem {
  return { nameKey, href, picture: PICTURES[picture], descriptionKey: `${nameKey}Desc`, ...more };
}

const SERVICE_PICTURES: Record<string, keyof typeof PICTURES> = {
  linuxOpenSource: 'stick',
  openSourceSolutions: 'open',
  webDesign: 'laptop',
  aiAdoption: 'knowledge',
};

/** Services come from SERVICE_CONFIGS, so the menu cannot drift from the pages. */
const services = (group: ServiceNavGroup): NavigationItem[] =>
  SERVICE_CONFIGS.filter((service) => service.available && service.navGroup === group).map(
    (service) => item(service.key, service.href, SERVICE_PICTURES[service.key] ?? 'open'),
  );

export const mainNavigation: NavigationGroup[] = [
  {
    ...item('computers', ROUTES.public.builders, 'laptop'),
    items: [
      item('builders', ROUTES.public.builders, 'laptop'),
      item('communityListings', ROUTES.public.marketplace, 'everyone'),
      item('ownFaster', `${ROUTES.public.builders}#${BUILD_ANCHORS.request}-mine`, 'layers'),
      item('createListing', ROUTES.public.marketplaceSell, 'parts'),
    ],
  },
  {
    ...item('repair', ROUTES.public.itHilfe, 'bench'),
    items: [
      item('repairNearby', `${ROUTES.public.itHilfe}#places`, 'bench'),
      item('requestHelp', ROUTES.public.itHilfeCreate, 'layers'),
      item('findTechnician', ROUTES.public.techniker, 'parts'),
      item('browseRequests', ROUTES.public.itHilfeBrowseRequests, 'everyone'),
      item('becomeTechnician', ROUTES.public.profilTechniker, 'knowledge'),
    ],
  },
  {
    ...item('software', ROUTES.public.services, 'open'),
    items: [
      ...services('learn'),
      ...services('services'),
      item('aiDivisionLink', ROUTES.public.ai, 'tower', { descriptionKey: 'aiDivision' }),
      item('aboPools', ROUTES.public.abos, 'everyone'),
    ],
  },
  {
    ...item('learn', ROUTES.public.knowhow, 'knowledge'),
    items: [
      item('future', ROUTES.public.future, 'robots', { badge: 'new' }),
      item('workshops', ROUTES.public.workshops, 'reach'),
      item('resources', `${ROUTES.public.knowhow}#ressourcen`, 'open'),
      item('blog', ROUTES.public.blog, 'planet'),
    ],
  },
  {
    ...item('getInvolved', ROUTES.public.getInvolved, 'everyone'),
    items: [
      item('access', ROUTES.public.access, 'everyone'),
      item('donate', ROUTES.public.donate, 'planet'),
      item('donateDevices', `${ROUTES.public.donate}#geraete`, 'layers'),
      item('partnership', ROUTES.public.partnerships, 'knowledge'),
      item('becomeMember', ROUTES.public.mitgliedWerden, 'laptop', { badge: 'new' }),
    ],
  },
  {
    ...item('about', ROUTES.public.about, 'planet'),
    items: [
      item('missionHistory', ROUTES.public.about, 'planet'),
      item('vision', ROUTES.public.vision, 'planet'),
      item('projects', ROUTES.public.projects, 'parts'),
      item('transparency', ROUTES.public.transparenz, 'open'),
      item('faq', ROUTES.public.faq, 'knowledge'),
      item('contact', ROUTES.public.contact, 'laptop'),
    ],
  },
];

/**
 * Pages that open on a dark picture reaching to the top of the screen. The
 * header stands on it in light words until the page moves.
 */
export const OPENS_ON_PICTURE: readonly string[] = [
  '/',
  '/about',
  '/access',
  '/ai',
  '/builders',
  '/contact',
  '/future',
  '/get-involved',
  '/knowhow',
  '/marketplace',
  '/projects',
  '/services',
  '/services/ai-robotics',
  '/services/linux-open-source',
  '/services/open-source-solutions',
  '/services/web-design-development',
  '/vision',
  '/workshops',
];
