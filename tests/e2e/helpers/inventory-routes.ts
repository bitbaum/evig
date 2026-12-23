/**
 * Feature inventory route matrix — maps inventory # → path for dual-persona E2E.
 * SSOT paths: src/config/routes.ts
 */

import { ROUTES } from '@/config/routes';

/**
 * Public service pages, smoke-tested for a non-404.
 *
 * Kept in step with SERVICE_CONFIGS by
 * `src/config/__tests__/inventory-routes-match-services.test.ts` — this list
 * asserted `/services/hardware-recycling` and three `/services/<slug>/repair`
 * pages for weeks after they were deleted, and because this smoke runs
 * against the LIVE site it only went red once the deletion deployed, turning
 * every later PR red for a reason unrelated to that PR.
 */
const SERVICE_PAGE_PATHS = [
  '/services/ai-robotics',
  '/services/web-design-development',
  '/services/linux-open-source',
  '/services/open-source-solutions',
] as const;

export interface InventoryRoute {
  id: number;
  label: string;
  path: string;
  urlPattern?: RegExp;
}

export const USER_DASHBOARD_ROUTES: InventoryRoute[] = [
  { id: 6, label: 'Profile', path: '/dashboard/profile' },
  { id: 7, label: 'Settings', path: '/dashboard/settings' },
  { id: 9, label: 'Dashboard home', path: '/dashboard' },
  { id: 11, label: 'Membership dashboard', path: '/dashboard/membership' },
  {
    id: 25,
    label: 'My IT-Hilfe requests',
    path: ROUTES.public.itHilfeMy,
    urlPattern: /\/it-hilfe\/my/,
  },
  {
    id: 26,
    label: 'My IT-Hilfe offers',
    path: ROUTES.public.itHilfeMyOffers,
    urlPattern: /\/it-hilfe\/my\/offers/,
  },
  {
    id: 30,
    label: 'Technician profile editor',
    path: ROUTES.public.profilTechniker,
    urlPattern: /techniker|profil/,
  },
  { id: 32, label: 'Dashboard techniker', path: '/dashboard/techniker' },
  { id: 43, label: 'My listings', path: '/dashboard/listings' },
  { id: 44, label: 'Seller dashboard', path: '/dashboard/seller' },
  { id: 45, label: 'My orders', path: '/dashboard/orders' },
  { id: 46, label: 'Favorites', path: '/dashboard/favorites' },
  { id: 55, label: 'My workshops', path: '/dashboard/workshops' },
  { id: 78, label: 'My appointments', path: '/dashboard/appointments', urlPattern: /appointments/ },
  {
    id: 80,
    label: 'Repairer appointments view',
    path: '/dashboard/appointments?role=repairer',
    urlPattern: /appointments/,
  },
  { id: 82, label: 'Bookings redirect', path: '/dashboard/bookings', urlPattern: /appointments/ },
  { id: 91, label: 'Messages', path: '/dashboard/messages' },
  { id: 96, label: 'Decisions list', path: '/dashboard/decisions' },
  { id: 104, label: 'Blog submissions', path: '/dashboard/blog-submissions' },
  { id: 113, label: 'My donations', path: '/dashboard/donations' },
  { id: 134, label: 'Staff timecards submit', path: '/dashboard/timecards' },
  { id: 136, label: 'Shift view', path: '/dashboard/shift' },
];

export const PUBLIC_ROUTES: InventoryRoute[] = [
  { id: 1, label: 'Register', path: ROUTES.public.register },
  { id: 4, label: 'Forgot password', path: ROUTES.public.forgotPassword },
  { id: 10, label: 'Invite', path: '/invite' },
  { id: 11, label: 'Mitglied werden', path: ROUTES.public.mitgliedWerden },
  { id: 13, label: 'IT-Hilfe hub', path: ROUTES.public.itHilfe },
  { id: 14, label: 'IT-Hilfe create', path: ROUTES.public.itHilfeCreate },
  { id: 16, label: 'IT-Hilfe browse', path: ROUTES.public.itHilfeBrowseRequests },
  {
    id: 27,
    label: 'IT-Hilfe claim (magic link)',
    path: '/it-hilfe/accept',
    urlPattern: /\/it-hilfe\/accept/,
  },
  { id: 28, label: 'Technician directory', path: ROUTES.public.techniker },
  {
    id: 36,
    label: 'Legacy techniker redirect',
    path: '/techniker',
    urlPattern: /\/it-hilfe\/techniker/,
  },
  { id: 37, label: 'Marketplace browse', path: ROUTES.public.marketplace },
  { id: 39, label: 'Marketplace search', path: '/marketplace?search=laptop' },
  { id: 40, label: 'Cart', path: '/marketplace/cart' },
  { id: 42, label: 'Sell listing', path: ROUTES.public.marketplaceSell },
  // This smoke opens the LIVE site, so on a PR it sees the previous release.
  // /machines is where the 0.6.0 release sent /shop; it renders the marketplace.
  { id: 50, label: 'Legacy shop redirect', path: '/shop', urlPattern: /\/(marketplace|machines)/ },
  { id: 51, label: 'Workshop catalog', path: ROUTES.public.workshops },
  { id: 56, label: 'Propose workshop', path: ROUTES.public.workshopsPropose },
  { id: 68, label: 'Services landing', path: ROUTES.public.services },
  ...SERVICE_PAGE_PATHS.map((path) => ({
    id: 69,
    label: `Service page (${path.split('/').pop()})`,
    path,
  })),
  // Retired services keep their URLs alive as redirects into IT-Hilfe, so the
  // old inbound links still land somewhere useful.
  {
    id: 70,
    label: 'Retired service redirect',
    path: '/services/computer-repair-upgrades',
    urlPattern: /\/it-hilfe/,
  },
  // Route #116 (the /projects/upcycling/* mini-site) was intentionally removed
  // with the /projects purge (commit 10c1b8adf); its config is deleted too, so it
  // is no longer smoke-tested here.
  { id: 101, label: 'Blog index', path: ROUTES.public.blog },
  { id: 103, label: 'Blog submit', path: ROUTES.public.blogSubmit },
  { id: 112, label: 'Donate hardware', path: ROUTES.public.donate },
  { id: 117, label: 'Get involved donate', path: '/get-involved/donate' },
  { id: 210, label: 'Careers / Karriere', path: ROUTES.public.careers },
  { id: 118, label: 'Impressum', path: ROUTES.public.impressum },
  { id: 118, label: 'Datenschutz', path: ROUTES.public.datenschutz },
  { id: 118, label: 'AGB', path: ROUTES.public.agb },
  { id: 118, label: 'Transparenz', path: ROUTES.public.transparenz },
  { id: 119, label: 'FAQ', path: '/faq' },
  { id: 119, label: 'Contact', path: '/contact' },
  { id: 119, label: 'Support', path: '/support' },
  { id: 120, label: 'Changelog', path: ROUTES.public.changelog },
];

export const ADMIN_ROUTES: InventoryRoute[] = [
  { id: 35, label: 'Admin IT-Hilfe', path: ROUTES.admin.itHilfe, urlPattern: /\/admin\/it-hilfe/ },
  {
    id: 49,
    label: 'Admin marketplace',
    path: ROUTES.admin.marketplace,
    urlPattern: /\/admin\/marketplace/,
  },
  {
    id: 57,
    label: 'Admin workshops',
    path: ROUTES.admin.workshops,
    urlPattern: /\/admin\/workshops/,
  },
  {
    id: 58,
    label: 'Create workshop (proposal flow)',
    path: ROUTES.admin.workshopsNew,
    urlPattern: /\/admin\/workshops/,
  },
  {
    id: 59,
    label: 'Workshop instances',
    path: ROUTES.admin.workshopsInstances,
    urlPattern: /\/admin\/workshops\/instances/,
  },
  {
    id: 85,
    label: 'Admin appointments',
    path: ROUTES.admin.appointments,
    urlPattern: /\/admin\/appointments/,
  },
  {
    id: 88,
    label: 'HR applications',
    path: ROUTES.admin.hrApplications,
    urlPattern: /\/admin\/hr\/applications/,
  },
  {
    id: 98,
    label: 'Admin decisions',
    path: ROUTES.admin.decisions,
    urlPattern: /\/admin\/decisions/,
  },
  {
    id: 98,
    label: 'New decision',
    path: ROUTES.admin.decisionNew,
    urlPattern: /\/admin\/decisions\/new/,
  },
  {
    id: 105,
    label: 'Admin blog CMS',
    path: ROUTES.admin.contentBlog,
    urlPattern: /\/admin\/content\/blog/,
  },
  {
    id: 106,
    label: 'Admin pages CMS',
    path: ROUTES.admin.contentPages,
    urlPattern: /\/admin\/content\/pages/,
  },
  {
    id: 107,
    label: 'Admin categories',
    path: ROUTES.admin.categories,
    urlPattern: /\/admin\/content\/categories/,
  },
  {
    id: 108,
    label: 'Media library',
    path: ROUTES.admin.contentMedia,
    urlPattern: /\/admin\/content\/media/,
  },
  {
    id: 109,
    label: 'Content submissions',
    path: ROUTES.admin.contentSubmissions,
    urlPattern: /\/admin\/content\/submissions/,
  },
  {
    id: 110,
    label: 'Approvals hub',
    path: ROUTES.admin.approvals,
    urlPattern: /\/admin\/approvals/,
  },
  { id: 111, label: 'Reviews moderation', path: '/admin/reviews' },
  { id: 114, label: 'Admin donations', path: '/admin/donations' },
  {
    id: 115,
    label: 'Admin projects',
    path: ROUTES.admin.projects,
    urlPattern: /\/admin\/projects/,
  },
  { id: 122, label: 'Admin dashboard', path: ROUTES.admin.dashboard, urlPattern: /\/admin/ },
  // ROUTES.admin.erfassung canonicalised to /admin/intake/capture; the pattern
  // must follow the route or this smoke can never match (it lands on capture).
  {
    id: 123,
    label: 'Erfassung',
    path: ROUTES.admin.erfassung,
    urlPattern: /\/admin\/intake\/capture/,
  },
  { id: 125, label: 'Intake pipeline', path: ROUTES.admin.intake },
  { id: 126, label: 'Locations', path: ROUTES.admin.locations, urlPattern: /\/admin\/locations/ },
  {
    id: 127,
    label: 'Admin services',
    path: ROUTES.admin.services,
    urlPattern: /\/admin\/services/,
  },
  { id: 128, label: 'Tasks', path: ROUTES.admin.tasks, urlPattern: /\/admin\/tasks/ },
  {
    id: 128,
    label: 'Task projects',
    path: ROUTES.admin.taskProjects,
    urlPattern: /\/admin\/tasks\/projects/,
  },
  { id: 129, label: 'Protocols', path: ROUTES.admin.protocols, urlPattern: /\/admin\/protocols/ },
  { id: 130, label: 'Team HR', path: ROUTES.admin.team, urlPattern: /\/admin\/team/ },
  {
    id: 210,
    label: 'HR vacancies',
    path: ROUTES.admin.hrVacancies,
    urlPattern: /\/admin\/hr\/vacancies/,
  },
  {
    id: 211,
    label: 'HR applications',
    path: ROUTES.admin.hrApplications,
    urlPattern: /\/admin\/hr\/applications/,
  },
  { id: 131, label: 'Team approvals', path: '/admin/team/approvals' },
  { id: 132, label: 'Users admin', path: ROUTES.admin.users, urlPattern: /\/admin\/users/ },
  { id: 133, label: 'Membership approvals', path: '/admin/membership' },
  { id: 138, label: 'Payroll', path: '/admin/payroll' },
  { id: 140, label: 'Analyse', path: ROUTES.admin.analyse, urlPattern: /\/admin\/analyse/ },
  { id: 141, label: 'Hirn AI', path: ROUTES.admin.hirn, urlPattern: /\/admin\/hirn/ },
  {
    id: 142,
    label: 'Admin settings',
    path: ROUTES.admin.settings,
    urlPattern: /\/admin\/settings/,
  },
  { id: 143, label: 'Team help / permissions', path: '/admin/team/help' },
];

/** Every admin list route — non-staff must be turned away. Deduped: multiple
 *  inventory rows may share a path (e.g. workshops home + create-workshop),
 *  and duplicate paths would generate duplicate Playwright test titles. */
export const ADMIN_BLOCK_CHECK_ROUTES = Array.from(new Set(ADMIN_ROUTES.map((r) => r.path)));

import type { DynamicSmokeIds } from './route-smoke';

export function dynamicUserRoutes(ids: DynamicSmokeIds): InventoryRoute[] {
  const routes: InventoryRoute[] = [];
  if (ids.listingId) {
    routes.push({
      id: 38,
      label: 'Listing detail',
      path: ROUTES.public.marketplaceListing(ids.listingId),
    });
    routes.push({
      id: 41,
      label: 'Checkout page',
      path: ROUTES.public.marketplaceCheckout(ids.listingId),
    });
  }
  if (ids.itHilfeRequestId) {
    routes.push({
      id: 18,
      label: 'IT-Hilfe request detail',
      path: ROUTES.public.itHilfeRequest(ids.itHilfeRequestId),
    });
    routes.push({
      id: 19,
      label: 'IT-Hilfe request edit',
      path: `${ROUTES.public.itHilfeRequest(ids.itHilfeRequestId)}/edit`,
    });
  }
  if (ids.technicianProfileId) {
    routes.push({
      id: 29,
      label: 'Technician public profile',
      path: ROUTES.public.technicianProfile(ids.technicianProfileId),
    });
  }
  if (ids.workshopSlug) {
    routes.push({ id: 52, label: 'Workshop detail', path: `/workshops/${ids.workshopSlug}` });
  }
  if (ids.appointmentId) {
    routes.push({
      id: 79,
      label: 'Appointment detail',
      path: `/dashboard/appointments/${ids.appointmentId}`,
    });
    routes.push({
      id: 83,
      label: 'Booking detail redirect',
      path: `/dashboard/bookings/${ids.appointmentId}`,
      urlPattern: /appointments/,
    });
  }
  if (ids.orderId) {
    routes.push({ id: 45, label: 'Order detail', path: `/dashboard/orders/${ids.orderId}` });
  }
  if (ids.sellerId) {
    routes.push({ id: 47, label: 'Seller public page', path: `/sellers/${ids.sellerId}` });
  }
  if (ids.blogSlug) {
    routes.push({ id: 102, label: 'Blog post', path: ROUTES.public.blogPost(ids.blogSlug) });
  }
  if (ids.adminDecisionId) {
    routes.push({
      id: 97,
      label: 'Decision detail',
      path: `/dashboard/decisions/${ids.adminDecisionId}`,
    });
  }
  return routes;
}

export function dynamicAdminRoutes(ids: DynamicSmokeIds): InventoryRoute[] {
  const routes: InventoryRoute[] = [];
  if (ids.adminAppointmentId) {
    routes.push({
      id: 86,
      label: 'Admin appointment detail',
      path: ROUTES.admin.appointment(ids.adminAppointmentId),
    });
  }
  if (ids.adminUserId) {
    routes.push({ id: 132, label: 'Admin user detail', path: `/admin/users/${ids.adminUserId}` });
  }
  if (ids.adminDecisionId) {
    routes.push({
      id: 98,
      label: 'Admin decision detail',
      path: `/admin/decisions/${ids.adminDecisionId}`,
    });
  }
  if (ids.adminTaskId) {
    routes.push({ id: 128, label: 'Admin task detail', path: `/admin/tasks/${ids.adminTaskId}` });
  }
  return routes;
}

/** When dynamic IDs are missing, smoke parent surfaces (empty-state OK). */
export function emptyStateFallbackRoutes(ids: DynamicSmokeIds): InventoryRoute[] {
  const routes: InventoryRoute[] = [];
  if (!ids.listingId) {
    routes.push({ id: 38, label: 'Marketplace browse (no listing id)', path: '/marketplace' });
  }
  if (!ids.workshopSlug) {
    routes.push({ id: 52, label: 'Workshop catalog (no slug)', path: '/workshops' });
  }
  if (!ids.appointmentId) {
    routes.push({
      id: 79,
      label: 'Appointments list (no detail id)',
      path: '/dashboard/appointments',
    });
  }
  if (!ids.adminAppointmentId) {
    routes.push({
      id: 86,
      label: 'Admin appointments list (no detail id)',
      path: '/admin/appointments',
    });
  }
  if (!ids.technicianProfileId) {
    routes.push({
      id: 29,
      label: 'Technician directory (no profile id)',
      path: '/it-hilfe/techniker',
    });
  }
  if (!ids.orderId) {
    routes.push({ id: 45, label: 'Orders list (no detail id)', path: '/dashboard/orders' });
  }
  return routes;
}
