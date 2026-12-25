'use server';

import { revalidatePath } from 'next/cache';
import { ROUTES } from '@/config/routes';
import { requireSection } from '@/lib/admin/guards';
import { uuidSchema } from '@/lib/schemas/common';
import { translateWorkshop } from '@/lib/services/workshop-translate';
import { moveWorkshop, setWorkshopVisible } from '@/lib/services/workshops';

/** Puts a workshop on the website or takes it off. Staff only. */
export async function setVisible(id: string, visible: boolean) {
  const session = await requireSection('workshops-admin');
  const saved = await setWorkshopVisible(uuidSchema.parse(id), visible, session.user.id);
  if (saved && visible) void translateWorkshop(id);
  revalidatePath(ROUTES.admin.workshops);
}

/** One place up or down in the programme. Staff only. */
export async function move(id: string, by: 1 | -1) {
  await requireSection('workshops-admin');
  await moveWorkshop(uuidSchema.parse(id), by === 1 ? 1 : -1);
  revalidatePath(ROUTES.admin.workshops);
}
