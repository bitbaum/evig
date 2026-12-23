export const dynamic = 'force-dynamic';

import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { redirect } from '@/i18n/navigation';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { getListingDetail } from '@/lib/marketplace/listing-detail';
import { qualifiesAsMachine, tlonixOfferFor } from '@/lib/machines/qualify';
import { listingTrustState } from '@/lib/machines/trust';
import { MACHINE_DEFAULT_OS } from '@/config/machines';
import { ROUTES } from '@/config/routes';
import { formatCHF } from '@/config/marketplace';
import { ImageSlot } from '@/components/public/ImageSlot';
import { ORG } from '@/config/org';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const listing = await getListingDetail(id);
  if (!listing) return {};
  return {
    title: listing.title,
    description: listing.description.slice(0, 160),
    openGraph: { title: `${listing.title} | ${ORG.name}` },
  };
}

export default async function MachineDetailPage({
  params,
}: {
  params: Promise<{ locale: string; id: string }>;
}) {
  const { locale, id } = await params;
  const listing = await getListingDetail(id);
  if (!listing) notFound();

  if (
    !qualifiesAsMachine({
      category: listing.category,
      is_revampit: listing.is_revampit,
      status: listing.status,
      brand: listing.brand,
      model: listing.model,
      title: listing.title,
      specs: listing.specs,
    })
  ) {
    redirect({ href: ROUTES.public.machines, locale });
  }

  const t = await getTranslations('machines');
  const trust = listingTrustState(listing);
  const tlonix = tlonixOfferFor(listing);
  const image = listing.images.find((item) => item.url)?.url ?? null;
  const requestHref = `${ROUTES.public.machineRequest}?machine=${encodeURIComponent(listing.title)}`;

  return (
    <div className="public-page">
      <section className="public-product">
        <ImageSlot src={image} alt={listing.title} label={listing.model || listing.title} />
        <div className="public-product-copy">
          <p className="public-eyebrow">{t(`trust.${trust}`)}</p>
          <h1 className="public-display">{listing.title}</h1>
          <p className="public-price">{formatCHF(Number(listing.price_chf))}</p>
          <p className="public-lede">{t('product.os', { os: MACHINE_DEFAULT_OS })}</p>
          <p className="public-body">{t('product.canDo')}</p>
          {tlonix === 'tested' ? <p className="public-body">{t('product.tlonixTested')}</p> : null}
          {tlonix === 'next' ? <p className="public-body">{t('product.tlonixNext')}</p> : null}
          {listing.specs && listing.specs.length > 0 ? (
            <dl className="public-specs">
              {listing.specs
                .filter((spec) => spec.value)
                .map((spec) => (
                  <div key={spec.key}>
                    <dt>{spec.key}</dt>
                    <dd>
                      {spec.value}
                      {spec.unit ? ` ${spec.unit}` : ''}
                    </dd>
                  </div>
                ))}
            </dl>
          ) : null}
          <Link href={requestHref} className="public-cta">
            {t('product.cta')}
          </Link>
        </div>
      </section>
    </div>
  );
}
