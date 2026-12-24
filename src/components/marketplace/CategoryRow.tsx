'use client';

import { useTranslations } from 'next-intl';
import { FilterPill } from '@/components/marketplace/FilterPill';
import { MARKETPLACE_CATEGORY_VALUES } from '@/config/marketplace';

/** The aisles of the shop, in one row that scrolls on a phone. */
export function CategoryRow({
  value,
  onChange,
}: {
  value: string;
  onChange: (category: string) => void;
}) {
  const t = useTranslations('marketplace');
  return (
    <div
      role="group"
      aria-label={t('filters.categoryAriaLabel')}
      className="scrollbar-hide -mx-5 mt-6 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0"
    >
      {['', ...MARKETPLACE_CATEGORY_VALUES].map((category) => (
        <FilterPill
          key={category || 'all'}
          active={value === category}
          onClick={() => onChange(category)}
          className="min-h-11 px-5"
        >
          {t(`categories.${category || 'all'}` as never)}
        </FilterPill>
      ))}
    </div>
  );
}
