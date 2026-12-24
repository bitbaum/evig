import { ROUTES } from '@/config/routes';

/** Primary homepage / marketing paths for each journey. */
export const JOURNEY_ENTRYPOINTS = {
  hardware: ROUTES.public.marketplace,
  itHelp: ROUTES.public.itHilfe,
  itHelpRequest: ROUTES.public.itHilfeCreate,
  itHelpTechnicians: ROUTES.public.techniker,
  itHelpBrowseRequests: ROUTES.public.itHilfeBrowseRequests,
  becomeTechnician: ROUTES.public.profilTechniker,
  orgShop: `${ROUTES.public.marketplace}?seller_type=revampit`,
} as const;
