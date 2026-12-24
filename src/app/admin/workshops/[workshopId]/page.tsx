import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { WorkshopForm } from '@/components/admin/workshops/WorkshopForm';
import { requireSection } from '@/lib/admin/guards';
import { uuidSchema } from '@/lib/schemas/common';
import { getWorkshopForEdit } from '@/lib/services/workshops';

export const metadata: Metadata = { title: 'Workshop bearbeiten' };

export default async function EditWorkshopPage({
  params,
}: {
  params: Promise<{ workshopId: string }>;
}) {
  await requireSection('workshops-admin');
  const id = uuidSchema.safeParse((await params).workshopId);
  const found = id.success ? await getWorkshopForEdit(id.data) : null;
  if (!found) notFound();
  return <WorkshopForm workshop={found.workshop} dates={found.dates} />;
}
