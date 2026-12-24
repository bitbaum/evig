/**
 * UI Color Configuration
 *
 * SSOT for colors used across the application.
 * Import from here instead of hardcoding hex values in components.
 *
 * NOT included here (acceptable hardcoded):
 * - Social media brand colors (ShareButtons.tsx)
 * - Media logos (AsSeenInLogos.tsx)
 * - Payment provider theme colors
 */

/** Revenue category labels (German) */
export const REVENUE_CATEGORY_LABELS = {
  warenverkauf: 'Warenverkauf',
  dienstleistungen: 'Dienstleistungen',
  integration: 'Integration',
  spenden: 'Spenden',
  aufstockung: 'Aufstockung',
} as const;

/** Product condition status colors (factsheet, product display) */
export const CONDITION_COLORS: Record<string, { label: string; color: string; bgColor: string }> = {
  new: { label: 'Neu', color: '#059669', bgColor: '#D1FAE5' },
  like_new: { label: 'Wie neu', color: '#059669', bgColor: '#D1FAE5' },
  good: { label: 'Gut', color: '#2563EB', bgColor: '#DBEAFE' },
  fair: { label: 'Akzeptabel', color: '#D97706', bgColor: '#FEF3C7' },
  poor: { label: 'Gebraucht', color: '#DC2626', bgColor: '#FEE2E2' },
  damaged: { label: 'Beschädigt', color: '#DC2626', bgColor: '#FEE2E2' },
};

/** Default color palette for pickers and category assignment */
export const UI_COLOR_PALETTE = [
  '#22c55e',
  '#3b82f6',
  '#06b6d4',
  '#8b5cf6',
  '#f97316',
  '#6b7280',
  '#ec4899',
  '#f59e0b',
  '#14b8a6',
  '#ef4444',
] as const;

/** Default blog/content category color */
export const DEFAULT_CATEGORY_COLOR = UI_COLOR_PALETTE[0];

/** Open Graph image colors — evig dark brand card (mark + wordmark on near-black) */
export const OG_IMAGE_COLORS = {
  backgroundGradient: 'linear-gradient(135deg, #0a0a0a 0%, #0d1512 55%, #0a0a0a 100%)',
  heading: '#ffffff',
  accent: '#B6F531',
  body: '#a3a3a3',
  meta: '#6b7280',
} as const;

/** Fallback product condition colors */
export const PRODUCT_CONDITION_FALLBACK_COLORS = {
  color: '#6B7280',
  bgColor: '#F3F4F6',
} as const;

/** Inline email block colors */
export const EMAIL_INLINE_COLORS = {
  mutedBlockBg: '#f9f9f9',
} as const;

/** Standalone newsletter-confirmation HTML cannot consume CSS variables. */
export const NEWSLETTER_CONFIRMATION_COLORS = {
  success: '#4d7c0f',
  error: '#dc2626',
  body: '#333333',
  page: '#fafafa',
  surface: '#ffffff',
  muted: '#666666',
  border: '#e5e5e5',
  shadow: 'rgba(0, 0, 0, 0.08)',
} as const;

/** Screen preview shadow for printable A4 pages */
export const PRINT_PREVIEW_SHADOW =
  '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)';

/** Customer profile badge colors */
export const CUSTOMER_PROFILE_COLORS = {
  oma: '#EC4899',
  buero: '#3B82F6',
  chiller: '#8B5CF6',
  student: '#06B6D4',
  gamer: '#EF4444',
  dev: '#10B981',
  kreativ: '#F59E0B',
  musik: '#7C3AED',
  grafiker: '#D946EF',
  video: '#DC2626',
} as const;
