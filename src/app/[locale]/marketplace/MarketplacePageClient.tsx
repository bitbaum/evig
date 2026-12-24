'use client';

import { CategoryRow } from '@/components/marketplace/CategoryRow';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
import { Search, Package, SlidersHorizontal, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { SORT_OPTIONS } from '@/config/marketplace';
import { ListingCard, ListingCardGrid } from '@/components/marketplace/ListingCard';
import { CartIcon } from '@/components/marketplace/cart/CartIcon';
import { EmptyState } from '@/components/common/EmptyState';
import { LoadingSkeleton } from '@/components/common/LoadingState';
import { ErrorAlert } from '@/components/common/ErrorAlert';
import { MarketplaceFilterSidebar } from '@/components/marketplace/MarketplaceFilterSidebar';
import { ActiveFilterChips } from '@/components/marketplace/ActiveFilterChips';
import { useMarketplaceListings, type ListingsPage } from '@/hooks/useMarketplaceListings';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { useTranslations } from 'next-intl';
import { ROUTES } from '@/config/routes';
import { useFocusTrap } from '@/hooks/useFocusTrap';

export default function MarketplacePageClient({ firstPage }: { firstPage?: ListingsPage }) {
  const { data: session, status } = useSession();
  const searchParams = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const t = useTranslations('marketplace');

  // Esc-to-close + focus trap for the mobile filter drawer (overlay SSOT).
  const drawerRef = useFocusTrap<HTMLElement>(mobileFiltersOpen, () => setMobileFiltersOpen(false));

  const {
    listings,
    pagination,
    isLoading,
    error,
    filters,
    handleSearch,
    clearFilters,
    fetchListings,
    resetOffset,
    goToPage,
    hasActiveFilters,
    totalPages,
    currentPage,
  } = useMarketplaceListings(
    {
      category: searchParams.get('category') ?? undefined,
      sellerType: searchParams.get('seller_type') ?? undefined,
      search: searchParams.get('search') ?? searchParams.get('q') ?? undefined,
    },
    firstPage,
  );

  const advancedFilterCount = [
    filters.condition,
    filters.delivery,
    filters.payment,
    filters.priceMin,
    filters.priceMax,
    filters.gratisOnly ? 'gratis' : '',
    filters.verifiedOnly ? 'verified' : '',
    filters.specRamMin,
    filters.specStorageMin,
    filters.specDisplayMin,
  ].filter(Boolean).length;
  const skeletonCount = Math.min(pagination.limit, 6);

  const sharedSidebarProps = {
    filters,
    resetOffset,
    clearFilters,
    hasActiveFilters,
  };

  const sellHref = session?.user
    ? '/marketplace/sell'
    : '/auth/login?callbackUrl=/marketplace/sell';

  return (
    <div id="devices" className="bg-canvas">
      <div className="ui-public-column py-10 sm:py-14">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          <form onSubmit={handleSearch} className="relative flex-1" role="search">
            <Search
              className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={filters.searchInput}
              onChange={(e) => filters.setSearchInput(e.target.value)}
              placeholder={t('searchPlaceholder')}
              aria-label={t('searchAriaLabel')}
              className="h-12 rounded-full pl-11"
            />
          </form>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setMobileFiltersOpen(true)}
              className="min-h-11 gap-2 rounded-full"
              aria-expanded={mobileFiltersOpen}
            >
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              {t('filters.label')}
              {advancedFilterCount > 0 && (
                <span className="tabular-nums">{advancedFilterCount}</span>
              )}
            </Button>
            <Select
              value={filters.sort}
              onChange={(e) => {
                filters.setSort(e.target.value);
                resetOffset();
              }}
              className="min-h-11 w-auto min-w-0 rounded-full"
              aria-label={t('filters.sort')}
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {t(`sort.${opt.value}` as never)}
                </option>
              ))}
            </Select>
            <div className="ml-auto">
              <CartIcon />
            </div>
          </div>
        </div>

        <CategoryRow
          value={filters.category}
          onChange={(category) => {
            filters.setCategory(category);
            resetOffset();
          }}
        />

        <div className="mt-8 flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <p className="tabular-nums text-text-tertiary" aria-live="polite">
            {t('listingsAvailable', { count: pagination.total })}
          </p>
          <Link href={sellHref} className="ui-public-link">
            {t('sell.label')}
          </Link>
        </div>

        <div className="mt-4">
          <div className="min-w-0">
            <ActiveFilterChips
              filters={filters}
              resetOffset={resetOffset}
              clearFilters={clearFilters}
              hidePrimary
            />
            {isLoading && <LoadingSkeleton count={skeletonCount} />}

            {error && !isLoading && (
              <ErrorAlert
                title={t('error_states.loadFailed')}
                message={error}
                onRetry={fetchListings}
                retryLabel={t('error_states.tryAgain')}
              />
            )}

            {!isLoading && !error && listings.length === 0 && (
              <EmptyState
                icon={Package}
                title={t('empty_states.noListings')}
                message={
                  hasActiveFilters
                    ? t('empty_states.noListingsFiltered')
                    : t('empty_states.noListingsEmpty')
                }
                action={
                  hasActiveFilters
                    ? { label: t('filters.clearFilters'), onClick: clearFilters }
                    : session?.user
                      ? { label: t('signInCta.firstListing'), href: '/marketplace/sell' }
                      : undefined
                }
              />
            )}

            {!isLoading && !error && listings.length > 0 && (
              <ListingCardGrid>
                {listings.map((listing) => (
                  <ListingCard key={listing.id} listing={listing} />
                ))}
              </ListingCardGrid>
            )}

            {totalPages > 1 && (
              <nav
                className="flex items-center justify-center gap-2 pt-10"
                aria-label={t('pagination.navigation')}
              >
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage <= 1}
                  aria-label={t('pagination.previousPage')}
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <span className="ui-public-meta tabular-nums px-4" aria-current="page">
                  {t('pagination.pageOf', { current: currentPage, total: totalPages })}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage >= totalPages}
                  aria-label={t('pagination.nextPage')}
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </nav>
            )}
          </div>
        </div>

        {status === 'unauthenticated' && (
          <section className="mt-16 border-t border-subtle pt-16">
            <div className="max-w-2xl">
              <Eyebrow as="div">{t('eyebrows.getInvolved')}</Eyebrow>
              <h2 className="ui-public-display-md mt-3">{t('signInCta.title')}</h2>
              <p className="ui-public-section-lede mt-4">{t('signInCta.description')}</p>
              <div className="ui-public-cta-row mt-8">
                <Link href={ROUTES.public.login} className="ui-public-cta">
                  {t('signInCta.login')}
                </Link>
                <Link href={ROUTES.public.register} className="ui-public-cta-ghost">
                  {t('signInCta.register')}
                </Link>
              </div>
            </div>
          </section>
        )}
      </div>

      {/* Filters sheet, on every screen */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50"
          role="dialog"
          aria-modal="true"
          aria-label={t('filters.advanced')}
        >
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setMobileFiltersOpen(false)}
            aria-hidden="true"
          />
          <aside
            ref={drawerRef}
            tabIndex={-1}
            className="absolute right-0 top-0 h-full w-full max-w-md bg-surface-base flex flex-col border-l border-strong focus:outline-none"
          >
            <div className="flex items-center justify-between p-4 border-b border-subtle shrink-0">
              <Eyebrow as="span">{t('filters.advanced')}</Eyebrow>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label={t('filters.closeLabel')}
              >
                <X className="w-5 h-5 text-text-secondary" />
              </Button>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <MarketplaceFilterSidebar
                {...sharedSidebarProps}
                showBrowse
                clearFilters={() => {
                  clearFilters();
                  setMobileFiltersOpen(false);
                }}
              />
            </div>
            <div className="p-4 border-t border-subtle shrink-0">
              <Button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                variant="primary"
                className="w-full"
              >
                {t('filters.showResults')}
                {pagination.total > 0 && ` (${pagination.total})`}
              </Button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}
