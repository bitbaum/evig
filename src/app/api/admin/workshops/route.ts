import { ERROR_MESSAGES } from '@/config/error-messages';
import { apiBadRequest, apiError, apiSuccess } from '@/lib/api/helpers';
import { withAdmin } from '@/lib/api/middleware';
import { getDbUserId } from '@/lib/api/task-helpers';
import { logger } from '@/lib/logger';
import { WorkshopEditSchema } from '@/lib/schemas/workshop-edit';
import { createWorkshop } from '@/lib/services/workshops';
import { translateWorkshop } from '@/lib/services/workshop-translate';

/** POST /api/admin/workshops: a new workshop, with its dates if there are any. */
export const POST = withAdmin('workshops-admin', async (request, session) => {
  try {
    const input = WorkshopEditSchema.safeParse(await request.json());
    if (!input.success) {
      return apiBadRequest(ERROR_MESSAGES.VALIDATION_FAILED, input.error.flatten().fieldErrors);
    }
    const user = await getDbUserId(session);
    if ('error' in user) return user.error;

    const workshop = await createWorkshop(input.data, user.dbUserId);
    logger.info('Workshop created', { workshopId: workshop.id, userId: user.dbUserId });
    if (input.data.isActive) void translateWorkshop(workshop.id);
    return apiSuccess(workshop, 201);
  } catch (error) {
    logger.error('Error creating workshop', { error });
    return apiError(error, ERROR_MESSAGES.INTERNAL_SERVER_ERROR);
  }
});
