import { NextRequest } from 'next/server';
import { withAuth, ValidSession } from '@/lib/api/middleware';
import { db } from '@/db';
import { conversations } from '@/db/schema';
import { eq, and, or, sql, desc } from 'drizzle-orm';
import { apiError, apiSuccess, apiBadRequest, parsePagination } from '@/lib/api/helpers';
import { CONVERSATION_TYPES, TABLE_NAMES } from '@/config/database';
import { ERROR_MESSAGES } from '@/config/error-messages';
import { validateBody, CreateConversationSchema } from '@/lib/schemas';
import { sendMessageInConversation } from '@/lib/messaging/send-message';

export const GET = withAuth(async (request: NextRequest, session: ValidSession) => {
  try {
    const { searchParams } = new URL(request.url);
    const type = searchParams.get('type');
    const { limit, offset } = parsePagination(request, { defaultLimit: 20 });

    const conditions = [
      or(
        eq(conversations.participant1, session.user.id),
        eq(conversations.participant2, session.user.id),
      )!,
      eq(conversations.isActive, true),
    ];

    if (type) {
      conditions.push(eq(conversations.type, type));
    }

    const where = and(...conditions);

    const rows = await db
      .select({
        id: conversations.id,
        participant_1: conversations.participant1,
        participant_2: conversations.participant2,
        type: conversations.type,
        context_id: conversations.contextId,
        title: conversations.title,
        last_message_preview: conversations.lastMessagePreview,
        last_message_at: conversations.lastMessageAt,
        is_active: conversations.isActive,
        created_at: conversations.createdAt,
        updated_at: conversations.updatedAt,
        unread_count_1: conversations.unreadCount1,
        unread_count_2: conversations.unreadCount2,
        // Get other participant info via subquery. In a marketplace
        // conversation the other party is a buyer or a seller: named as they
        // chose to be (lib/public-name), with no address. Other conversations
        // (appointments, IT help, staff) keep the account name.
        other_participant: sql<Record<string, unknown>>`
          CASE
            WHEN ${conversations.type} = ${CONVERSATION_TYPES.MARKETPLACE} THEN (
              SELECT json_build_object(
                'id', ou.id,
                'name', COALESCE((SELECT NULLIF(TRIM(pn.display_name), '') FROM ${sql.raw(TABLE_NAMES.USER_PROFILES)} pn WHERE pn.user_id = ou.id), ''),
                'email', NULL, 'role', ou.role
              ) FROM ${sql.raw(TABLE_NAMES.USERS)} ou
              WHERE ou.id = CASE WHEN ${conversations.participant1} = ${session.user.id} THEN ${conversations.participant2} ELSE ${conversations.participant1} END
            )
            WHEN ${conversations.participant1} = ${session.user.id} THEN (
              SELECT json_build_object(
                'id', u2.id, 'name', COALESCE(u2.name, u2.email), 'email', u2.email, 'role', u2.role
              ) FROM ${sql.raw(TABLE_NAMES.USERS)} u2 WHERE u2.id = ${conversations.participant2}
            )
            ELSE (
              SELECT json_build_object(
                'id', u1.id, 'name', COALESCE(u1.name, u1.email), 'email', u1.email, 'role', u1.role
              ) FROM ${sql.raw(TABLE_NAMES.USERS)} u1 WHERE u1.id = ${conversations.participant1}
            )
          END`,
        unread_count: sql<number>`
          CASE
            WHEN ${conversations.participant1} = ${session.user.id} THEN ${conversations.unreadCount1}
            ELSE ${conversations.unreadCount2}
          END`,
      })
      .from(conversations)
      .where(where)
      .orderBy(desc(conversations.lastMessageAt))
      .limit(limit)
      .offset(offset);

    return apiSuccess({
      conversations: rows,
    });
  } catch (error) {
    return apiError(error, ERROR_MESSAGES.INTERNAL_SERVER_ERROR);
  }
});

export const POST = withAuth(async (request: NextRequest, session: ValidSession) => {
  try {
    const body = await request.json();
    const validation = validateBody(CreateConversationSchema, body);
    if (!validation.success) return validation.error;
    const { participantId, type, contextId, initialMessage } = validation.data;

    if (participantId === session.user.id) {
      return apiBadRequest('Du kannst keine Unterhaltung mit dir selbst starten');
    }

    // Ensure consistent ordering of participants
    const [participant1, participant2] = [session.user.id, participantId].sort();

    // If there's an initial message, use the shared service (transaction + metadata)
    if (initialMessage) {
      const result = await sendMessageInConversation({
        senderId: session.user.id,
        recipientId: participantId,
        content: initialMessage,
        type,
        contextId: contextId || null,
        title: `Unterhaltung mit ${participantId}`,
      });

      return apiSuccess({
        conversation: { id: result.conversationId },
        message_id: result.messageId,
      });
    }

    // No initial message — just find or create conversation
    const conditions = [
      eq(conversations.participant1, participant1),
      eq(conversations.participant2, participant2),
      eq(conversations.type, type),
    ];
    if (contextId) {
      conditions.push(eq(conversations.contextId, contextId));
    }

    const [existingConv] = await db
      .select({ id: conversations.id })
      .from(conversations)
      .where(and(...conditions));

    if (existingConv) {
      return apiSuccess({
        conversation: { id: existingConv.id },
        message: 'Unterhaltung existiert bereits',
      });
    }

    const [newConv] = await db
      .insert(conversations)
      .values({
        participant1,
        participant2,
        type,
        contextId: contextId || undefined,
        title: `Unterhaltung mit ${participantId}`,
        lastMessagePreview: 'Neue Unterhaltung',
      })
      .returning({ id: conversations.id });

    return apiSuccess({
      conversation: { id: newConv.id },
    });
  } catch (error) {
    return apiError(error, ERROR_MESSAGES.INTERNAL_SERVER_ERROR);
  }
});
