/**
 * Protocol Action Links API
 *
 * GET /api/protocols/[id]/actions - Get action links for a protocol
 * POST /api/protocols/[id]/actions - Create task from action item
 *
 * Created: 2026-02-10
 */

import { NextRequest } from 'next/server';
import { withAdmin, ValidSession } from '@/lib/api/middleware';
import { apiSuccess, apiError, apiBadRequest } from '@/lib/api/helpers';
import { ERROR_MESSAGES } from '@/config/error-messages';
import { linkActionSchema } from '@/lib/schemas/protocols';
import {
  getActionLinks,
  linkActionItemToTask,
  linkActionItemToDecision,
} from '@/lib/services/protocols';
import { openProtocol } from '@/lib/protocols/access';
import { logger } from '@/lib/logger';

type RouteParams = { id: string };

/**
 * GET /api/protocols/[id]/actions
 */
export const GET = withAdmin<RouteParams>(
  async (request: NextRequest, session: ValidSession, context) => {
    try {
      const protocolId = context?.params?.id;
      if (!protocolId) return apiBadRequest(ERROR_MESSAGES.PROTOCOL_ID_REQUIRED);

      const opened = await openProtocol(session, protocolId);
      if ('error' in opened) return opened.error;

      const links = await getActionLinks(protocolId);

      return apiSuccess(links);
    } catch (error) {
      logger.error('Error fetching action links', { error, userId: session.user.id });
      return apiError(error, 'Fehler beim Laden der Verknüpfungen');
    }
  },
);

/**
 * POST /api/protocols/[id]/actions
 * Create a task from an action item
 */
export const POST = withAdmin<RouteParams>(
  async (request: NextRequest, session: ValidSession, context) => {
    try {
      const protocolId = context?.params?.id;
      if (!protocolId) return apiBadRequest(ERROR_MESSAGES.PROTOCOL_ID_REQUIRED);

      const body = await request.json();
      const result = linkActionSchema.safeParse(body);

      if (!result.success) {
        return apiBadRequest(ERROR_MESSAGES.VALIDATION_FAILED, result.error.flatten().fieldErrors);
      }

      const { action_item_id, link_type, task_data, decision_data } = result.data;

      const opened = await openProtocol(session, protocolId);
      if ('error' in opened) return opened.error;
      const { dbUserId } = opened;

      if (link_type === 'task') {
        if (!task_data) {
          return apiBadRequest('Aufgabendaten erforderlich');
        }

        const { taskId, linkId } = await linkActionItemToTask(
          protocolId,
          action_item_id,
          task_data,
          dbUserId,
        );

        logger.info('Action item linked to task', {
          protocolId,
          actionItemId: action_item_id,
          taskId,
        });

        return apiSuccess({ taskId, linkId }, 201);
      }

      // link_type === 'decision'
      if (!decision_data) {
        return apiBadRequest('Entscheidungsdaten erforderlich');
      }

      const { decisionId, linkId } = await linkActionItemToDecision(
        protocolId,
        action_item_id,
        decision_data,
        dbUserId,
      );

      logger.info('Action item linked to decision', {
        protocolId,
        actionItemId: action_item_id,
        decisionId,
      });

      return apiSuccess({ decisionId, linkId }, 201);
    } catch (error) {
      logger.error('Error linking action item', { error, userId: session.user.id });
      return apiError(error, 'Fehler beim Erstellen der Verknüpfung');
    }
  },
);
