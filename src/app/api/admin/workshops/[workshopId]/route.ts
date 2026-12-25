import { ERROR_MESSAGES } from '@/config/error-messages';
import { apiBadRequest, apiError, apiNotFound, apiSuccess } from '@/lib/api/helpers';
import { withAdmin } from '@/lib/api/middleware';
import { getDbUserId } from '@/lib/api/task-helpers';
import { logger } from '@/lib/logger';
import { uuidSchema } from '@/lib/schemas/common';
import { WorkshopEditSchema } from '@/lib/schemas/workshop-edit';
import { updateWorkshop } from '@/lib/services/workshops';
import { translateWorkshop } from '@/lib/services/workshop-translate';

/** PUT /api/admin/workshops/[workshopId]: save the form, add new dates. */
export const PUT = withAdmin<{ workshopId: string }>(
  'workshops-admin',
  async (request, session, context) => {
    try {
      const id = uuidSchema.safeParse(context?.params?.workshopId);
      if (!id.success) return apiNotFound('Workshop');
      const input = WorkshopEditSchema.safeParse(await request.json());
      if (!input.success) {
        return apiBadRequest(ERROR_MESSAGES.VALIDATION_FAILED, input.error.flatten().fieldErrors);
      }
      const user = await getDbUserId(session);
      if ('error' in user) return user.error;

      const workshop = await updateWorkshop(id.data, input.data, user.dbUserId);
      if (!workshop) return apiNotFound('Workshop');
      logger.info('Workshop saved', { workshopId: workshop.id, userId: user.dbUserId });
      if (input.data.isActive) void translateWorkshop(workshop.id);
      return apiSuccess(workshop);
    } catch (error) {
      logger.error('Error saving workshop', { error });
      return apiError(error, ERROR_MESSAGES.INTERNAL_SERVER_ERROR);
    }
  },
);
