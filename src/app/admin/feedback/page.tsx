/**
 * Posteingang: everything people send from the site, with @bitbaum/adminkit's
 * inbox. The reply is written already; sending it closes the message.
 */

import type { Metadata } from 'next';
import { Mail } from 'lucide-react';
import { asc, desc } from 'drizzle-orm';
import { Inbox } from '@bitbaum/adminkit/react';
import '@bitbaum/adminkit/styles.css';
import { ORG } from '@/config/org';
import { db } from '@/db';
import { siteSuggestions } from '@/db/schema';
import { requireAnySection } from '@/lib/admin/guards';
import { toInboxItem } from '@/lib/admin/inbox';
import AdminPageWrapper from '@/components/admin/AdminPageWrapper';
import { sendReply, setDone } from './actions';
import { CopyOpenMessages } from './CopyOpenMessages';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Posteingang',
  description: 'Bestellungen, Anfragen und Rückmeldungen beantworten', // i18n-ok
};

/** The open ones all fit; the answered ones are there to look back a while. */
const SHOWN = 200;

export default async function InboxPage({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string; failed?: string }>;
}) {
  await requireAnySection(['siteFeedback', 'content'], 'siteFeedback');
  const { sent, failed } = await searchParams;

  const rows = await db
    .select()
    .from(siteSuggestions)
    .orderBy(asc(siteSuggestions.resolved), desc(siteSuggestions.createdAt))
    .limit(SHOWN);
  const open = rows.filter((row) => !row.resolved);

  return (
    <AdminPageWrapper
      title="Posteingang"
      description={open.length === 0 ? 'Alles beantwortet' : `${open.length} offen`}
      icon={Mail}
      iconColor="blue"
      actions={open.length > 0 && <CopyOpenMessages messages={open} />}
    >
      {/* adminkit's own sentence points to its health page, which evig does not have. */}
      {failed && (
        <p role="alert" className="mb-4 text-sm font-semibold text-error-600">
          Die Antwort ging nicht raus. Die Nachricht bleibt offen: Schreib direkt an die Adresse
          unten.
        </p>
      )}
      <Inbox
        product={ORG.name}
        lang="de"
        items={rows.map(toInboxItem)}
        reply={sendReply}
        setDone={setDone}
        notice={sent ? 'sent' : undefined}
      />
    </AdminPageWrapper>
  );
}
