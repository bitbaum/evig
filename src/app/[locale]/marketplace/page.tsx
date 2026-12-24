// force-dynamic: prevents static pre-rendering which crashes on next-auth v5 beta + webpack
// due to React-null circular dep in SSR bundle during parallel static generation workers.
export const dynamic = 'force-dynamic';

import { Suspense } from 'react';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { PictureSection } from '@/components/home/PictureSection';
import { MissionStrip } from '@/components/commerce/MissionStrip';
import { DEFAULT_SORT, MARKETPLACE_LIMITS } from '@/config/marketplace';
import { ROUTES } from '@/config/routes';
import type { ListingsPage } from '@/hooks/useMarketplaceListings';
import { logger } from '@/lib/logger';
import { browseListings } from '@/lib/marketplace/browse-listings';
import { ListingsQuerySchema } from '@/lib/schemas';
import MarketplacePageClient from './MarketplacePageClient';

/** Longer than this and the page opens without waiting for the devices. */
const FIRST_PAGE_WAIT_MS = 1500;

/** The first page of devices is in the document, so the shop opens with goods in it. */
async function firstPage(search: {
  [key: string]: string | string[] | undefined;
}): Promise<ListingsPage | undefined> {
  const one = (key: string) => (typeof search[key] === 'string' ? search[key] : undefined);
  const query = ListingsQuerySchema.safeParse({
    category: one('category'),
    seller_type: one('seller_type'),
    search: one('search') ?? one('q'),
    sort: DEFAULT_SORT,
    limit: MARKETPLACE_LIMITS.DEFAULT_PAGE_SIZE,
    offset: 0,
  });
  if (!query.success) return undefined;
  try {
    const page = await Promise.race([
      browseListings(query.data),
      new Promise<undefined>((resolve) => setTimeout(resolve, FIRST_PAGE_WAIT_MS)),
    ]);
    // Through JSON, as the browser would get it from /api/listings.
    return page && JSON.parse(JSON.stringify(page));
  } catch (error) {
    // The page still opens and reads the devices itself.
    logger.warn('Shop: first page could not be read on the server', { error });
    return undefined;
  }
}

export default async function MarketplacePage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const [t, devices] = await Promise.all([
    getTranslations('marketplace.shop'),
    searchParams.then(firstPage),
  ]);
  return (
    <>
      <PictureSection src="/home/everyone.webp" side="right" title={t('title')} level={1} short>
        <p className="ui-public-section-lede mt-5">{t('lede')}</p>
      </PictureSection>
      <MarketplacePageClient firstPage={devices} />
      <section className="ui-public-column pb-24">
        <div className="flex flex-col gap-6 rounded-3xl bg-surface-base p-8 sm:p-12 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h2 className="ui-public-display-md">{t('build.title')}</h2>
            <p className="ui-public-section-lede mt-4">{t('build.text')}</p>
          </div>
          <Link href={ROUTES.public.builders} className="ui-public-cta shrink-0">
            {t('build.cta')}
          </Link>
        </div>
      </section>
      {/* The devices come first; why buying one matters closes the page. */}
      <Suspense fallback={null}>
        <MissionStrip />
      </Suspense>
    </>
  );
}
