/**
 * Addresses that carry no language in the URL; the NEXT_LOCALE cookie decides
 * theirs. The proxy lets them through as they are, and links to them get no
 * language prefix.
 */
export const UNLOCALISED = [
  '/api/',
  '/admin',
  '/auth',
  '/dashboard',
  '/profil',
  '/vote',
  '/d/',
  '/r/',
  '/einladung',
  '/_next',
] as const;

export const isUnlocalised = (pathname: string) =>
  UNLOCALISED.some((prefix) => pathname.startsWith(prefix));
