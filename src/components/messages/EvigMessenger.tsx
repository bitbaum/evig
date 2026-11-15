'use client';

/**
 * People-to-people messages: `@bitbaum/chatkit`'s `Messenger` (fleet rule:
 * people-to-people messaging is chatkit's). The list, the thread, the box with
 * its microphone, "Not sent · Try again", drafts and day lines are the
 * package's; evig owns the backend. The transport below is a thin adapter over
 * the routes evig already had:
 *
 * - `GET /api/messages` — the viewer's conversations;
 * - `GET /api/messages/[id]?before=` — one page, newest 50 (and marks it read);
 * - `POST /api/messages` — store a message (to the other participant, keeping
 *   the conversation's context: a listing, an IT-Hilfe request).
 *
 * Used by `/dashboard/messages` and the IT-Hilfe request's message drawer.
 */

import '@bitbaum/chatkit/styles.css';
import { useMemo, useRef } from 'react';
import {
  Messenger,
  MessengerError,
  type MessengerConversation,
  type MessengerMessage,
  type MessengerTransport,
} from '@bitbaum/chatkit/messenger';
import { useLocale } from 'next-intl';
import { apiFetch } from '@/lib/api/client';
import { transcribeForHirn } from '@/lib/hirn/transcribe-client';
import { useChatLabels } from '@/components/chat/useChatLabels';
import { useMessengerLabels } from './useMessengerLabels';

/** The page size `GET /api/messages/[id]` answers with by default. */
const PAGE = 50;

/** One row of `GET /api/messages`. */
export interface Conversation {
  id: string;
  type: string;
  context_id: string | null;
  other_user_name: string;
  other_user_id: string;
  last_message_preview: string | null;
  last_message_at: string;
  unread_count: number;
}

interface Row {
  id: string;
  sender_id: string;
  content: string;
  created_at: string;
}

const EPOCH = new Date(0);

function failure(error: string | undefined): Error {
  return error ? new MessengerError(error) : new Error('request failed');
}

export interface EvigMessengerProps {
  viewerId: string;
  viewerName: string;
  conversationId?: string | null;
  onConversationChange?: (id: string | null) => void;
  /** `parent` (default): fill the box it is given. */
  fill?: 'parent' | 'viewport';
  className?: string;
}

export default function EvigMessenger({
  viewerId,
  viewerName,
  conversationId,
  onConversationChange,
  fill = 'parent',
  className,
}: EvigMessengerProps) {
  const locale = useLocale();
  const labels = useMessengerLabels();
  const chat = useChatLabels();
  /** What `send` needs about a conversation that the list already told us. */
  const known = useRef(new Map<string, Conversation>());

  const transport = useMemo<MessengerTransport>(() => {
    const toConversation = (c: Conversation): MessengerConversation => ({
      id: c.id,
      createdAt: new Date(c.last_message_at),
      participants: [
        { actorId: viewerId, kind: 'human', joinedAt: EPOCH, name: viewerName },
        { actorId: c.other_user_id, kind: 'human', joinedAt: EPOCH, name: c.other_user_name },
      ],
      last: c.last_message_preview
        ? {
            body: c.last_message_preview,
            // The list route does not say who wrote it; the preview reads as theirs.
            authorId: c.other_user_id,
            createdAt: new Date(c.last_message_at),
          }
        : null,
      unread: c.unread_count,
    });

    const list = async (signal?: AbortSignal) => {
      const res = await apiFetch<{ conversations: Conversation[] }>('/api/messages', { signal });
      if (!res.success || !res.data) throw failure(res.error);
      for (const c of res.data.conversations) known.current.set(c.id, c);
      return res.data.conversations;
    };

    return {
      conversations: async ({ signal }) => (await list(signal)).map(toConversation),
      conversation: async (id, { signal }) => {
        const c = known.current.get(id) ?? (await list(signal)).find((x) => x.id === id);
        if (!c) throw new Error('conversation not found');
        return toConversation(c);
      },
      messages: async (id, { before, signal }) => {
        const query = before ? `?before=${encodeURIComponent(before)}` : '';
        const res = await apiFetch<{ messages: Row[] }>(`/api/messages/${id}${query}`, { signal });
        if (!res.success || !res.data) throw failure(res.error);
        const rows = res.data.messages;
        return {
          messages: rows.map((r): MessengerMessage => ({
            id: r.id,
            threadId: id,
            authorId: r.sender_id,
            body: r.content,
            createdAt: new Date(r.created_at),
          })),
          before: rows.length >= PAGE ? rows[0].created_at : null,
        };
      },
      send: async (id, draft) => {
        const c = known.current.get(id);
        if (!c) throw new Error('conversation not loaded');
        const res = await apiFetch<{ message_id: string; created_at?: string }>('/api/messages', {
          method: 'POST',
          body: {
            recipient_id: c.other_user_id,
            content: draft.body,
            context_type: c.type || 'general',
            context_id: c.context_id || null,
          },
        });
        if (!res.success || !res.data) throw failure(res.error);
        return {
          id: res.data.message_id,
          threadId: id,
          authorId: viewerId,
          body: draft.body,
          createdAt: res.data.created_at ? new Date(res.data.created_at) : new Date(),
          clientId: draft.clientId,
        };
      },
    };
  }, [viewerId, viewerName]);

  return (
    <Messenger
      viewer={{ id: viewerId }}
      transport={transport}
      conversationId={conversationId}
      onConversationChange={onConversationChange}
      composer={{ voice: { transcribe: transcribeForHirn }, labels: chat.composer }}
      fill={fill}
      locale={locale}
      timeZone="Europe/Zurich"
      labels={labels}
      className={className}
    />
  );
}
