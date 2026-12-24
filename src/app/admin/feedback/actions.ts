'use server';

import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { FIELDS } from '@bitbaum/adminkit';
import { ORG } from '@/config/org';
import { db } from '@/db';
import { siteSuggestions } from '@/db/schema';
import { requireAnySection } from '@/lib/admin/guards';
import { sendCustomEmail } from '@/lib/email';
import { escapeHtml } from '@/lib/utils/escape-html';

const INBOX = '/admin/feedback';
const mayAnswer = () => requireAnySection(['siteFeedback', 'content'], 'siteFeedback');

/** Closes a message, or opens it again. Staff only. */
export async function setDone(form: FormData) {
  await mayAnswer();
  await db
    .update(siteSuggestions)
    .set({ resolved: form.get(FIELDS.done) === '1' })
    .where(eq(siteSuggestions.id, String(form.get(FIELDS.id))));
  revalidatePath(INBOX);
}

/** Sends the answer by mail, keeps it with the message and closes it. Staff only. */
export async function sendReply(form: FormData) {
  await mayAnswer();
  const id = String(form.get(FIELDS.id));
  const text = String(form.get(FIELDS.body) ?? '').trim();
  const [message] = await db
    .select({ contact: siteSuggestions.contact, suggestion: siteSuggestions.suggestion })
    .from(siteSuggestions)
    .where(eq(siteSuggestions.id, id))
    .limit(1);
  const to = message?.contact?.trim();

  let sent = false;
  if (to?.includes('@') && text) {
    const quoted = message.suggestion.replace(/^/gm, '> ');
    const mail = await sendCustomEmail(to, {
      subject: `Antwort von ${ORG.name}`,
      text: `${text}\n\n${quoted}`,
      html: `<div style="white-space:pre-wrap">${escapeHtml(text)}</div><blockquote style="white-space:pre-wrap">${escapeHtml(message.suggestion)}</blockquote>`,
    });
    sent = mail.success;
  }
  if (sent) {
    await db
      .update(siteSuggestions)
      .set({ reply: text, repliedAt: new Date().toISOString(), resolved: true })
      .where(eq(siteSuggestions.id, id));
  }
  redirect(`${INBOX}?${sent ? 'sent' : 'failed'}=1`);
}
