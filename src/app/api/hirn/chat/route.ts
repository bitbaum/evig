/**
 * API: Hirn Public Chat
 *
 * POST /api/hirn/chat
 * Page-aware assistant chat on the public site, with or without an account.
 * Without one the provider layer gets no user id, and that means free models
 * only (`callerMayUsePaidHirn`); the budget is per address.
 *
 * ISOLATION (deliberate — do not "unify" with the admin route):
 *   - no RAG retrieval (hirn_documents hold internal finance/personnel data)
 *   - no action cockpit (actions are staff-only)
 *   - public-safe system prompt (buildPublicSystemPrompt)
 * Only the provider layer is shared with /api/admin/hirn/chat (SSOT).
 *
 * History is client-held (capped), not persisted server-side.
 */

import { NextRequest } from 'next/server';
import { auth } from '@/auth';
import { getChatResponse, type Message } from '@/lib/hirn/providers';
import { buildPublicSystemPrompt } from '@/lib/hirn/public-prompt';
import { withSuggestedReplies, splitSuggestedReplies } from '@/lib/hirn/replies';
import { resolveHirnContext } from '@/config/hirn/page-contexts';
import { apiSuccess, apiError, apiRateLimited } from '@/lib/api/helpers';
import { getClientIdentifier, rateLimiters } from '@/lib/security/rate-limit';
import { logger } from '@/lib/logger';
import { validateBody, PublicHirnChatSchema } from '@/lib/schemas';

/** Keep only the most recent turns — the context chip re-anchors each call. */
const HISTORY_LIMIT = 10;

export async function POST(request: NextRequest) {
  try {
    const userId = (await auth())?.user?.id;
    const allowed = userId
      ? rateLimiters.hirnChatUser(`${userId}:hirn-chat-user`)
      : rateLimiters.hirnChatVisitor(`${getClientIdentifier(request)}:hirn-chat-visitor`);
    if (!allowed) {
      return apiRateLimited('Zu viele Anfragen an Hirn. Bitte warte eine Stunde.');
    }

    const body = await request.json();
    const validation = validateBody(PublicHirnChatSchema, body);
    if (!validation.success) return validation.error;
    const { message, pathname, history } = validation.data;

    const context = resolveHirnContext(pathname, 'public');

    const messages: Message[] = [
      { role: 'system', content: withSuggestedReplies(buildPublicSystemPrompt(context)) },
      ...(history ?? []).slice(-HISTORY_LIMIT),
      { role: 'user', content: message },
    ];

    // Same provider layer as the admin route. userId lets a paying member
    // reach a paid model and lets a stored own key count as BYOK.
    const response = await getChatResponse({ messages, temperature: 0.7, maxTokens: 1024 }, userId);

    logger.info('Public Hirn chat response generated', {
      userId: userId ?? null,
      area: context.area,
      provider: response.provider,
      model: response.model,
    });

    const { text: reply, replies } = splitSuggestedReplies(response.content);
    return apiSuccess({ reply, replies });
  } catch (error) {
    logger.error('Public Hirn chat error', {
      error: error instanceof Error ? error.message : 'Unbekannter Fehler',
    });
    return apiError(error, 'Hirn ist gerade nicht erreichbar. Bitte versuche es später erneut.');
  }
}
