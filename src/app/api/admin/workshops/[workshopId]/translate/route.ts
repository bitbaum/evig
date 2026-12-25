import { ERROR_MESSAGES } from '@/config/error-messages';
import { apiError, apiNotFound, apiSuccess } from '@/lib/api/helpers';
import { withAdmin } from '@/lib/api/middleware';
import { logger } from '@/lib/logger';
import { uuidSchema } from '@/lib/schemas/common';
import { translateWorkshop } from '@/lib/services/workshop-translate';

/** POST /api/admin/workshops/[workshopId]/translate: a click on "Übersetzen". */
export const POST = withAdmin<{ workshopId: string }>(
  'workshops-admin',
  async (_request, _session, context) => {
    try {
      const id = uuidSchema.safeParse(context?.params?.workshopId);
      const missing = id.success ? await translateWorkshop(id.data) : null;
      return missing === null ? apiNotFound('Workshop') : apiSuccess({ missing });
    } catch (error) {
      logger.error('Error translating workshop', { error });
      return apiError(error, ERROR_MESSAGES.INTERNAL_SERVER_ERROR);
    }
  },
);
