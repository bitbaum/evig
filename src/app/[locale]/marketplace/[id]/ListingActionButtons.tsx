'use client';

import { Link, useRouter } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  Heart,
  MessageSquare,
  Send,
  Shield,
  Loader2,
  Share2,
  Check,
  Flag,
  ShoppingCart,
} from 'lucide-react';
import type { ListingDetail } from './types';
import { useTranslations } from 'next-intl';
import {
  LISTING_STATUS,
  supportsSecureCheckout,
  supportsDirectContact,
} from '@/config/marketplace';
import { ROUTES } from '@/config/routes';

interface ListingActionButtonsProps {
  listing: ListingDetail;
  isOwner: boolean;
  onlinePayment: boolean;
  sessionUserId: string | undefined;
  /** The seller's public name, or null when they chose none. */
  sellerName: string | null;
  // Favorite
  isFavorited: boolean;
  favoriteCount: number;
  togglingFav: boolean;
  onToggleFavorite: () => void;
  // Message
  showMessageForm: boolean;
  onShowMessageForm: (v: boolean) => void;
  contactMessage: string;
  onContactMessageChange: (v: string) => void;
  sendingMessage: boolean;
  messageSent: boolean;
  onSendMessage: () => void;
  // Share
  shareConfirm: boolean;
  onShare: () => void;
  // Report
  onShowReportModal: () => void;
  // Error feedback (favorite / contact-seller failures)
  actionError: string | null;
}

export function ListingActionButtons({
  listing,
  isOwner,
  onlinePayment,
  sessionUserId,
  sellerName,
  isFavorited,
  favoriteCount,
  togglingFav,
  onToggleFavorite,
  showMessageForm,
  onShowMessageForm,
  contactMessage,
  onContactMessageChange,
  sendingMessage,
  messageSent,
  onSendMessage,
  shareConfirm,
  onShare,
  onShowReportModal,
  actionError,
}: ListingActionButtonsProps) {
  const router = useRouter();
  const t = useTranslations('marketplace.listing_actions');

  const isRevampit = listing.is_revampit;
  const isAvailable = listing.status === LISTING_STATUS.ACTIVE;
  const isGratis = Number(listing.price_chf) === 0;
  const canBuySecure =
    onlinePayment &&
    !isOwner &&
    !isRevampit &&
    isAvailable &&
    !isGratis &&
    supportsSecureCheckout(listing.payment_mode);
  const canContactDirect =
    !isOwner &&
    !isRevampit &&
    isAvailable &&
    // Without online payment the seller is the only way to buy.
    (!onlinePayment || supportsDirectContact(listing.payment_mode));
  const unavailableLabel =
    listing.status === LISTING_STATUS.RESERVED
      ? t('unavailableReserved')
      : listing.status === LISTING_STATUS.SOLD
        ? t('unavailableSold')
        : listing.status === LISTING_STATUS.REMOVED
          ? t('unavailableRemoved')
          : listing.status === LISTING_STATUS.DRAFT
            ? t('unavailableDraft')
            : t('unavailableGeneric');

  return (
    <div className="space-y-3">
      {/* Action failure feedback (favorite / contact-seller) — never fail silently */}
      {actionError && (
        <div
          role="alert"
          className="w-full rounded-lg border border-error-200 dark:border-error-800 bg-error-50 dark:bg-error-900/20 px-3 py-2 text-sm text-error-600"
        >
          {actionError}
        </div>
      )}

      {/* Unavailable banner for non-ACTIVE listings (replaces the buy/contact CTAs) */}
      {!isOwner && !isAvailable && (
        <div
          className="w-full bg-warning-50 dark:bg-warning-900/20 border border-warning-200 dark:border-warning-800 rounded-lg p-4 text-center"
          role="status"
        >
          <p className="text-warning-800 dark:text-warning-300 font-medium text-sm">
            {unavailableLabel}
          </p>
        </div>
      )}

      {/* Said only of a device somebody has actually tested. */}
      {!isOwner && isRevampit && isAvailable && listing.verified_at && (
        <div className="bg-action-muted border border-strong rounded-lg p-4 space-y-2">
          <div className="flex items-center gap-2 text-action font-medium text-sm">
            <Shield className="w-4 h-4" aria-hidden="true" />
            {t('revampitTrustTitle')}
          </div>
          <p className="text-xs text-action">{t('revampitTrustDesc')}</p>
        </div>
      )}

      {/* P2P secure payment info */}
      {!isOwner && !isRevampit && isAvailable && canBuySecure && (
        <div className="bg-action-muted border border-strong rounded-lg p-4 space-y-2">
          <div className="flex items-center gap-2 text-action font-medium text-sm">
            <Shield className="w-4 h-4" aria-hidden="true" />
            {t('securePaymentTitle')}
          </div>
          <p className="text-xs text-action">{t('securePaymentDesc')}</p>
        </div>
      )}

      {/* P2P direct payment info */}
      {!isOwner && !isRevampit && isAvailable && canContactDirect && (
        <div className="bg-action-muted border border-strong rounded-lg p-4 space-y-2">
          <div className="flex items-center gap-2 text-action font-medium text-sm">
            <Shield className="w-4 h-4" aria-hidden="true" />
            {t('payment_info')}
          </div>
          <p className="text-xs text-action">{t('payment_methods')}</p>
        </div>
      )}

      {/* Buy now — P2P secure checkout */}
      {canBuySecure && (
        <Button
          variant="primary"
          className="w-full"
          onClick={() => {
            if (!sessionUserId) {
              router.push(
                `/auth/login?callbackUrl=${encodeURIComponent(window.location.pathname)}`,
              );
              return;
            }
            router.push(ROUTES.public.marketplaceCheckout(listing.id));
          }}
        >
          <ShoppingCart className="w-5 h-5" aria-hidden="true" />
          {t('buyNow')}
        </Button>
      )}

      {/* Contact seller — P2P direct coordination */}
      {canContactDirect && (
        <>
          {messageSent ? (
            <div className="w-full bg-action-muted border border-strong rounded-lg p-4 text-center space-y-2">
              <p className="text-action font-medium">{t('messageSent')}</p>
              <Link
                href="/dashboard/messages"
                className="inline-flex items-center gap-1 text-sm text-action hover:text-action font-medium underline focus:outline-hidden focus:ring-2 focus:ring-action focus:ring-offset-2 rounded-sm px-1"
              >
                {t('goToMessages')}
              </Link>
            </div>
          ) : showMessageForm ? (
            <div className="w-full space-y-3">
              <Textarea
                value={contactMessage}
                onChange={(e) => onContactMessageChange(e.target.value)}
                placeholder={
                  sellerName
                    ? t('messagePlaceholder', { sellerName })
                    : t('messagePlaceholderNoName')
                }
                rows={4}
                className="resize-none"
              />
              <div className="flex gap-2">
                <Button
                  onClick={onSendMessage}
                  disabled={sendingMessage || !contactMessage.trim()}
                  variant={canBuySecure ? 'outline' : 'primary'}
                  className="flex-1"
                >
                  {sendingMessage ? (
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Send className="w-4 h-4" aria-hidden="true" />
                  )}
                  {t('sendMessage')}
                </Button>
                <Button
                  onClick={() => {
                    onShowMessageForm(false);
                    onContactMessageChange('');
                  }}
                  variant="outline"
                >
                  {t('cancel')}
                </Button>
              </div>
            </div>
          ) : (
            <Button
              onClick={() => {
                if (!sessionUserId) {
                  router.push(
                    `/auth/login?callbackUrl=${encodeURIComponent(window.location.pathname)}`,
                  );
                  return;
                }
                onShowMessageForm(true);
              }}
              variant={canBuySecure ? 'outline' : 'primary'}
              className="w-full"
            >
              <MessageSquare className="w-5 h-5" aria-hidden="true" />
              {t('contactSeller')}
            </Button>
          )}
        </>
      )}
      <div className="flex gap-3">
        {sessionUserId && (
          <Button
            variant="outline"
            onClick={onToggleFavorite}
            disabled={togglingFav}
            className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 min-h-touch rounded-lg font-medium border transition-colors focus:outline-hidden focus:ring-2 focus:ring-action focus:ring-offset-2 ${
              isFavorited
                ? 'bg-error-50 dark:bg-error-900/20 border-error-200 dark:border-error-800 text-error-600'
                : 'border-default text-text-secondary hover:bg-surface-raised'
            }`}
          >
            <Heart
              className={`w-4 h-4 ${isFavorited ? 'fill-error-500 text-error-500' : ''}`}
              aria-hidden="true"
            />
            {favoriteCount > 0 ? favoriteCount : t('save')}
          </Button>
        )}
        <Button
          variant="outline"
          onClick={onShare}
          className="flex items-center justify-center gap-2 py-3 px-4 min-h-touch rounded-lg font-medium border border-default text-text-secondary hover:bg-surface-raised transition-colors focus:outline-hidden focus:ring-2 focus:ring-action focus:ring-offset-2"
          title={t('share')}
        >
          {shareConfirm ? (
            <Check className="w-4 h-4 text-action" aria-hidden="true" />
          ) : (
            <Share2 className="w-4 h-4" aria-hidden="true" />
          )}
          {shareConfirm ? t('copied') : t('share')}
        </Button>
        {isOwner && (
          <Link
            href={`/marketplace/sell?edit=${listing.id}`}
            className="flex-1 flex items-center justify-center gap-2 py-3 px-4 min-h-touch rounded-lg font-medium border border-default text-text-secondary hover:bg-surface-raised focus:outline-hidden focus:ring-2 focus:ring-action focus:ring-offset-2"
          >
            {t('edit')}
          </Link>
        )}
        {sessionUserId && !isOwner && (
          <Button
            variant="outline"
            size="icon"
            onClick={onShowReportModal}
            className="flex items-center justify-center gap-2 py-3 px-4 min-h-touch rounded-lg font-medium border border-default text-text-secondary hover:bg-surface-raised transition-colors focus:outline-hidden focus:ring-2 focus:ring-action focus:ring-offset-2"
            title={t('report')}
          >
            <Flag className="w-4 h-4" aria-hidden="true" />
          </Button>
        )}
      </div>
    </div>
  );
}
