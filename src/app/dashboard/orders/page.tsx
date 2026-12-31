'use client';

import { useState, useEffect } from 'react';
import { useSwrFetch } from '@/lib/api/swr';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { Link } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { ShoppingBag, Package, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  ORDER_STATUS_CONFIG,
  ORDER_STATUS,
  MARKETPLACE_LIMITS,
  formatCHF,
} from '@/config/marketplace';
import type { OrderStatus } from '@/config/marketplace';
import { formatDateShort } from '@/lib/date-formats';
import { useTranslations } from 'next-intl';
import { useSellerLabel } from '@/hooks/useSellerLabel';
import Heading from '@/components/ui/Heading';
import { EmptyState } from '@/components/ui/EmptyState';
import { ROUTES } from '@/config/routes';

interface OrderItem {
  id: string;
  listingId: string | null;
  listingTitle: string;
  thumbnail: string | null;
  itemCount: number;
  amountChf: number;
  status: string;
  deliveryMethod: string;
  counterpartyName: string | null;
  counterpartyId: string;
  createdAt: string;
}

const PAGE_SIZE = MARKETPLACE_LIMITS.DEFAULT_PAGE_SIZE;

export default function DashboardOrdersPage() {
  const t = useTranslations('dashboard.orders');
  const sellerLabel = useSellerLabel();
  const { status: sessionStatus } = useSession();
  const router = useRouter();
  const TABS = [
    { key: '', label: t('tabAll') },
    { key: ORDER_STATUS.PENDING_PAYMENT, label: t('tabPending') },
    { key: ORDER_STATUS.PAID, label: t('tabPaid') },
    { key: ORDER_STATUS.SHIPPED, label: t('tabShipped') },
    { key: ORDER_STATUS.COMPLETED, label: t('tabCompleted') },
  ];
  const [activeTab, setActiveTab] = useState('');
  const [role, setRole] = useState<'buyer' | 'seller'>('buyer');
  const [offset, setOffset] = useState(0);

  // Role/tab/offset are encoded in the SWR key (fetch gated on an
  // authenticated session) — any change refetches automatically.
  const params = new URLSearchParams({ role, limit: String(PAGE_SIZE), offset: String(offset) });
  if (activeTab) params.set('status', activeTab);

  const { data, isLoading } = useSwrFetch<{
    items: OrderItem[];
    pagination: { total: number; limit: number; offset: number };
  }>(sessionStatus === 'authenticated' ? `/api/marketplace/orders?${params}` : null);

  const orders = data?.items ?? [];
  const total = data?.pagination.total ?? 0;
  const limit = data?.pagination.limit ?? PAGE_SIZE;

  useEffect(() => {
    if (sessionStatus === 'unauthenticated') {
      router.push('/auth/login');
    }
  }, [sessionStatus, router]);

  if (sessionStatus === 'loading') {
    return (
      <div className="flex items-center justify-center min-h-[300px]">
        <Loader2 className="w-8 h-8 text-action animate-spin" />
      </div>
    );
  }

  return (
    <article className="mx-auto max-w-4xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
      <header className="flex flex-col gap-4 border-b border-subtle pb-8 sm:flex-row sm:items-end sm:justify-between">
        <Heading
          level={1}
          className="flex items-center gap-2 text-3xl font-semibold text-text-primary sm:text-4xl"
        >
          <ShoppingBag className="h-6 w-6" />
          {t('pageTitle')}
        </Heading>

        {/* Role toggle */}
        <div className="flex bg-surface-raised rounded-lg p-1">
          <Button
            onClick={() => {
              setRole('buyer');
              setOffset(0);
            }}
            variant="ghost"
            size="sm"
            className={
              role === 'buyer'
                ? 'bg-surface-base text-text-primary'
                : 'text-text-tertiary hover:text-text-secondary'
            }
          >
            {t('roleBuyer')}
          </Button>
          <Button
            onClick={() => {
              setRole('seller');
              setOffset(0);
            }}
            variant="ghost"
            size="sm"
            className={
              role === 'seller'
                ? 'bg-surface-base text-text-primary'
                : 'text-text-tertiary hover:text-text-secondary'
            }
          >
            {t('roleSeller')}
          </Button>
        </div>
      </header>

      {/* Status tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto">
        {TABS.map((tab) => (
          <Button
            key={tab.key}
            onClick={() => {
              setActiveTab(tab.key);
              setOffset(0);
            }}
            variant="ghost"
            size="sm"
            className={`rounded-full ${
              activeTab === tab.key
                ? 'bg-action text-action-text'
                : 'bg-surface-raised text-text-secondary hover:bg-surface-overlay'
            }`}
          >
            {tab.label}
          </Button>
        ))}
      </div>

      {/* Orders list */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-6 h-6 text-action animate-spin" />
        </div>
      ) : orders.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          iconBg="bg-action-muted"
          iconColor="text-action"
          title={t('emptyTitle')}
          description={role === 'buyer' ? t('emptyBuyerDesc') : t('emptySellerDesc')}
          action={
            role === 'buyer' ? (
              <Button as={Link} href={ROUTES.public.marketplace} variant="primary">
                {t('goToMarketplace')}
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-3">
          {orders.map((order) => {
            const statusConfig = ORDER_STATUS_CONFIG[order.status as OrderStatus];
            return (
              <Link
                key={order.id}
                href={`/dashboard/orders/${order.id}`}
                className="flex items-center gap-4 bg-surface-base rounded-xl p-4 hover:shadow-md hover:ring-1 hover:ring-action/20 dark:hover:ring-action/20 transition-all"
              >
                <div className="w-14 h-14 rounded-lg overflow-hidden shrink-0 bg-surface-raised">
                  {order.thumbnail ? (
                    <Image
                      src={order.thumbnail}
                      alt={order.listingTitle || t('itemImage')}
                      width={56}
                      height={56}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Package className="w-6 h-6 text-text-muted" />
                    </div>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <Heading level={3} className="font-medium text-text-primary truncate">
                    {order.listingTitle}
                    {order.itemCount > 1 && (
                      <span className="text-text-tertiary font-normal">
                        {' '}
                        {t('moreItems', { count: order.itemCount - 1 })}
                      </span>
                    )}
                  </Heading>
                  <div className="flex items-center gap-3 mt-1 text-sm text-text-tertiary">
                    <span>
                      {role === 'buyer' ? t('counterpartySeller') : t('counterpartyBuyer')}:{' '}
                      {role === 'buyer'
                        ? sellerLabel(order.counterpartyName)
                        : order.counterpartyName}
                    </span>
                    <span>{formatDateShort(order.createdAt)}</span>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <p className="font-bold text-text-primary">
                    {formatCHF(Number(order.amountChf))}
                  </p>
                  {statusConfig && (
                    <span
                      className={`inline-flex mt-1 px-2 py-0.5 text-xs font-medium rounded-full ${statusConfig.color}`}
                    >
                      {statusConfig.label}
                    </span>
                  )}
                </div>

                <ChevronRight className="w-5 h-5 text-text-muted shrink-0" />
              </Link>
            );
          })}
        </div>
      )}

      {/* Pagination — mirrors /dashboard/listings */}
      {!isLoading && total > limit && (
        <div className="flex items-center justify-between pt-2">
          <Eyebrow>{t('paginationCurrentPage', { page: Math.floor(offset / limit) + 1 })}</Eyebrow>
          <div className="flex items-center gap-2">
            <Button
              onClick={() => setOffset(Math.max(0, offset - limit))}
              disabled={offset === 0}
              variant="outline"
              size="sm"
            >
              <ChevronLeft className="h-4 w-4" />
              {t('prevPage')}
            </Button>
            <Button
              onClick={() => setOffset(offset + limit)}
              disabled={offset + limit >= total}
              variant="outline"
              size="sm"
            >
              {t('nextPage')}
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </article>
  );
}
