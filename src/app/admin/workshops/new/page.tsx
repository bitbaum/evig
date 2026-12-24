import type { Metadata } from 'next';
import { WorkshopForm } from '@/components/admin/workshops/WorkshopForm';
import { requireSection } from '@/lib/admin/guards';
import { uuidSchema } from '@/lib/schemas/common';
import { getWorkshopForEdit } from '@/lib/services/workshops';

export const metadata: Metadata = { title: 'Neuer Workshop' };

/** An empty form, or with `?from=<id>` one filled from an existing workshop. */
export default async function NewWorkshopPage({
  searchParams,
}: {
  searchParams: Promise<{ from?: string }>;
}) {
  await requireSection('workshops-admin');
  const from = uuidSchema.safeParse((await searchParams).from);
  const source = from.success ? await getWorkshopForEdit(from.data) : null;
  return <WorkshopForm workshop={source?.workshop} copy />;
}
