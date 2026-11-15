'use client';

import { useTranslations } from 'next-intl';
import type { MessengerLabelOverrides } from '@bitbaum/chatkit/messenger';

/**
 * chatkit's `Messenger` ships English words; these are evig's, from
 * `components.messenger`. Only the words evig's messenger shows (no uploads,
 * edits, reactions or people search: its transport does not offer them).
 * `t.raw` keeps `{name}`-style tokens for chatkit to fill.
 */
const FLAT = [
  'title',
  'search',
  'searchPlaceholder',
  'filter',
  'filterAll',
  'filterUnread',
  'listEmpty',
  'noMatch',
  'noUnread',
  'listFailed',
  'retry',
  'loading',
  'unread',
  'conversations',
  'pickOne',
  'back',
  'more',
  'thread',
  'threadEmpty',
  'threadFailed',
  'loadOlder',
  'loadingOlder',
  'olderFailed',
  'newMessages',
  'jump',
  'you',
  'sending',
  'sent',
  'delivered',
  'read',
  'notSent',
  'retrySend',
  'discard',
  'dismiss',
  'reconnecting',
  'offline',
  'placeholder',
  'composer',
  'send',
  'sendFailed',
  'cancel',
  'actions',
  'reply',
  'replyingTo',
  'quoted',
  'copy',
] as const;

export function useMessengerLabels(): MessengerLabelOverrides {
  const t = useTranslations('components.messenger');
  const raw = (key: string) => t.raw(key as Parameters<typeof t.raw>[0]) as string;
  const labels: Record<string, unknown> = {};
  for (const key of FLAT) labels[key] = raw(key);
  labels.days = { today: raw('today'), yesterday: raw('yesterday') };
  labels.titles = { self: raw('titleSelf'), more: raw('titleMore') };
  labels.preview = { you: raw('previewYou'), empty: raw('previewEmpty') };
  return labels as MessengerLabelOverrides;
}
