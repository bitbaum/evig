'use client';

import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { ROUTES } from '@/config/routes';
import { formatCHF } from '@/config/marketplace';
import { useSwrFetch } from '@/lib/api/swr';
import { ListingImage } from '@/components/marketplace/ListingImage';
import { ListingPhoto, rememberListing } from '@/components/marketplace/ListingPhoto';
import type { ListingCardData } from '@/components/marketplace/ListingCard';

/** Laptops first: they are what most visitors come for. */
const QUERY = '/api/listings?seller_type=revampit&category=10&sort=newest&limit=12';
const SHOWN = 4;

/**
 * Devices for sale right now, straight from the shop. Says nothing when there
 * is nothing to show.
 */
export function FreshDevices() {
  const t = useTranslations('home.fresh');
  const { data, isLoading } = useSwrFetch<{ items: ListingCardData[] }>(QUERY);

  const devices = (data?.items ?? []).filter((item) => item.thumbnail).slice(0, SHOWN);
  if (!isLoading && devices.length === 0) return null;

  return (
    <section className="py-20 sm:py-28 lg:py-36" aria-labelledby="fresh-heading">
      <div className="ui-public-column">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-2">
          <h2 id="fresh-heading" className="ui-public-display-lg">
            {t('heading')}
          </h2>
          <Link href={ROUTES.public.marketplace} className="ui-public-link">
            {t('cta')}
          </Link>
        </div>

        <ul
          className="ui-public-swipe mt-8 md:mt-12 md:grid md:grid-cols-4 md:gap-5"
          aria-busy={isLoading}
        >
          {isLoading
            ? Array.from({ length: SHOWN }, (_, i) => (
                <li key={i} className="w-[70%] shrink-0 snap-center md:w-auto" aria-hidden="true">
                  <div className="aspect-4/5 rounded-2xl bg-surface-base" />
                  <div className="h-[4.25rem]" />
                </li>
              ))
            : devices.map((device) => (
                <li key={device.id} className="w-[70%] shrink-0 snap-center md:w-auto">
                  <Link
                    href={ROUTES.public.marketplaceListing(device.id)}
                    onClick={() =>
                      rememberListing({
                        id: device.id,
                        title: device.title,
                        photo: device.thumbnail,
                      })
                    }
                    className="group block"
                  >
                    <ListingPhoto id={device.id}>
                      <div className="relative aspect-4/5 overflow-hidden rounded-2xl bg-surface-product">
                        <ListingImage src={device.thumbnail} alt="" />
                      </div>
                    </ListingPhoto>
                    <p className="mt-4 line-clamp-1 font-medium text-text-primary">
                      {device.title}
                    </p>
                    <p className="tabular-nums text-text-tertiary">
                      {formatCHF(Number(device.price_chf))}
                    </p>
                  </Link>
                </li>
              ))}
        </ul>
      </div>
    </section>
  );
}
