/**
 * Nutzung: who signs up and who uses evig, with adminkit's shared screen.
 * It names people, so it opens to whoever may see the accounts themselves.
 */
import { redirect } from 'next/navigation';
import { usageReport } from '@bitbaum/adminkit/numbers';
import { Numbers } from '@bitbaum/adminkit/numbers/react';
import '@bitbaum/adminkit/styles.css';

import { auth } from '@/auth';
import { AnalyseTabs } from '@/components/analyse';
import Heading from '@/components/admin/AdminHeading';
import { ROUTES } from '@/config/routes';
import { loadUsageFacts } from '@/lib/admin/usage';
import { logger } from '@/lib/logger';
import { canAccessSection } from '@/lib/permissions';

export const dynamic = 'force-dynamic';

export default async function NutzungPage() {
  const session = await auth();
  if (!session?.user) redirect(`/auth/login?callbackUrl=${ROUTES.admin.analyseNutzung}`);
  const mayOpen = canAccessSection(
    {
      email: session.user.email,
      is_staff: session.user.isStaff,
      staff_permissions: session.user.staffPermissions,
    },
    'users',
  );
  if (!mayOpen) redirect('/admin?error=no_users_access');

  const facts = await loadUsageFacts().catch((error: unknown) => {
    logger.error('Usage could not be read', { error });
    return null;
  });
  return (
    <div className="space-y-6">
      <div>
        <Heading level={1} className="text-3xl font-bold">
          Nutzung
        </Heading>
        <p className="text-muted-foreground">
          Wer sich anmeldet und wofür evig genutzt wird, ohne das Team
        </p>
      </div>
      <AnalyseTabs />
      {facts ? (
        <Numbers report={usageReport(facts, new Date())} base={ROUTES.admin.analyse} lang="de" />
      ) : (
        <p role="status">
          Die Zahlen konnten gerade nicht gelesen werden. Bitte lade die Seite neu.
        </p>
      )}
    </div>
  );
}
