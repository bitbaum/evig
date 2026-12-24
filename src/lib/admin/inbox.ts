/**
 * What people sent from the site, as adminkit's inbox shows it: each with its
 * reply already written, to read, adjust and send.
 */
import type { InboxItem } from '@bitbaum/adminkit';
import { INBOX_KINDS, REPLY_DRAFTS, REPLY_FRAME, NO_ADDRESS, type InboxKind } from '@/config/inbox';
import { ORG } from '@/config/org';
import { ROUTES } from '@/config/routes';
import type { SiteSuggestion } from '@/db/schema/content';

function kindOf(page: string | null): InboxKind {
  if (page === ROUTES.public.marketplaceCart) return 'order';
  if (page === ROUTES.public.builders) return 'builders';
  if (page === ROUTES.public.access) return 'access';
  return 'other';
}

/** German is the site's default and has no prefix; every other language starts in English. */
function languageOf(url: string | null): 'de' | 'en' {
  return /^https?:\/\/[^/]+\/(en|es|fr|it|ja|ko|ru)(\/|$)/.test(url ?? '') ? 'en' : 'de';
}

export function toInboxItem(row: SiteSuggestion): InboxItem {
  const kind = kindOf(row.page);
  const language = languageOf(row.url);
  const { greeting, closing } = REPLY_FRAME[language];
  const contact = row.contact?.trim();
  return {
    id: row.id,
    receivedAt: row.createdAt ?? new Date(0).toISOString(),
    from: contact || NO_ADDRESS,
    byline: [row.pageTitle, row.page].filter(Boolean).join(' · ') || undefined,
    kind: INBOX_KINDS[kind],
    message: row.suggestion,
    replyTo: contact?.includes('@') ? contact : undefined,
    draft: `${greeting}\n\n${REPLY_DRAFTS[language][kind]}\n\n${closing}\n${ORG.name}`,
    done: row.resolved,
    reply: row.reply && row.repliedAt ? { text: row.reply, at: row.repliedAt } : undefined,
  };
}
