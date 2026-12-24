'use client';

import { useTranslations } from 'next-intl';
import { MARKETPLACE_CATEGORY_VALUES, MARKETPLACE_SELLER_TYPE } from '@/config/marketplace';
import { ORG } from '@/config/org';
import type { FiltersObj } from '@/components/marketplace/MarketplaceFilterSidebar';
import { FilterPill } from '@/components/marketplace/FilterPill';
import { Eyebrow } from '@/components/ui/Eyebrow';

interface MarketplaceBrowseFacetsProps {
  filters: FiltersObj;
  resetOffset: () => void;
}

/** Who sells, and what kind of thing: the first two groups of the filter sheet. */
export function MarketplaceBrowseFacets({ filters, resetOffset }: MarketplaceBrowseFacetsProps) {
  const t = useTranslations('marketplace');

  const sourceOptions = [
    { value: '', label: t('sellerTypes.all') },
    {
      value: MARKETPLACE_SELLER_TYPE.REVAMPIT,
      label: t('sellerTypes.revampit', { orgName: ORG.name }),
    },
    { value: MARKETPLACE_SELLER_TYPE.COMMUNITY, label: t('sellerTypes.community') },
  ] as const;

  const blockClass = 'border-t border-subtle pt-5';
  const rowClass = 'flex flex-wrap gap-1.5';

  return (
    <>
      {/* Source */}
      <div className={blockClass}>
        <Eyebrow className="mb-2 text-text-muted">{t('filters.sellerTypeTitle')}</Eyebrow>
        <div className={rowClass} role="group" aria-label={t('filters.sellerTypeAriaLabel')}>
          {sourceOptions.map((opt) => (
            <FilterPill
              key={opt.value || 'all'}
              active={filters.sellerType === opt.value}
              onClick={() => {
                filters.setSellerType(opt.value);
                resetOffset();
              }}
            >
              {opt.label}
            </FilterPill>
          ))}
        </div>
      </div>

      {/* Category */}
      <div className={blockClass}>
        <Eyebrow className="mb-2 text-text-muted">{t('filters.categoryTitle')}</Eyebrow>
        <div className={rowClass} role="group" aria-label={t('filters.categoryAriaLabel')}>
          <FilterPill
            active={!filters.category}
            onClick={() => {
              filters.setCategory('');
              resetOffset();
            }}
          >
            {t('categories.all')}
          </FilterPill>
          {MARKETPLACE_CATEGORY_VALUES.map((val) => (
            <FilterPill
              key={val}
              active={filters.category === val}
              onClick={() => {
                filters.setCategory(val);
                resetOffset();
              }}
            >
              {t(`categories.${val}` as never)}
            </FilterPill>
          ))}
        </div>
      </div>
    </>
  );
}
