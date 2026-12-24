import type { NextResponse } from 'next/server';
import { ERROR_MESSAGES } from '@/config/error-messages';
import { PROTOCOL_STATUSES } from '@/config/protocols';
import { apiBadRequest, apiNotFound } from '@/lib/api/helpers';
import type { ValidSession } from '@/lib/api/middleware';
import { getDbUserId } from '@/lib/api/task-helpers';
import { isSuperAdmin } from '@/lib/permissions';
import { getProtocolById } from '@/lib/services/protocols';

type Protocol = NonNullable<Awaited<ReturnType<typeof getProtocolById>>>;

/**
 * The one way into a protocol. A private one exists only for its creator, the
 * people who attended and super admins; anyone else gets "not found", whether
 * they want to read it or change it.
 */
export async function openProtocol(
  session: ValidSession,
  protocolId: string,
  { toEdit = false }: { toEdit?: boolean } = {},
): Promise<{ protocol: Protocol; dbUserId: string } | { error: NextResponse }> {
  const userLookup = await getDbUserId(session);
  if ('error' in userLookup) return { error: userLookup.error as NextResponse };
  const { dbUserId } = userLookup;

  const protocol = await getProtocolById(protocolId, dbUserId, isSuperAdmin(session.user.email));
  if (!protocol) return { error: apiNotFound('Protokoll') };

  const editable =
    protocol.status === PROTOCOL_STATUSES.DRAFT || protocol.status === PROTOCOL_STATUSES.REVIEW;
  if (toEdit && !editable) return { error: apiBadRequest(ERROR_MESSAGES.PROTOCOL_NOT_EDITABLE) };

  return { protocol, dbUserId };
}
