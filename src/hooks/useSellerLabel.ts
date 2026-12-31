'use client';

import { useTranslations } from 'next-intl';

/**
 * What a page prints for a seller. The server sends the public name
 * (`lib/public-name`) or null; null becomes the neutral label in the page's
 * language. Never pass an account name in here.
 */
export function useSellerLabel(): (publicName: string | null | undefined) => string {
  const t = useTranslations('marketplace.listing');
  return (publicName) => publicName || t('privateSeller');
}
