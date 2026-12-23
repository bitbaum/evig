/**
 * Admin - New Blog Category Page
 */

import { Metadata } from 'next';
import CategoryForm from '@/components/admin/CategoryForm';
import { requireSection } from '@/lib/admin/guards';

export const metadata: Metadata = {
  title: 'Neue Kategorie',
  description: 'Neue Blog-Kategorie erstellen.',
};

export default async function NewCategoryPage() {
  await requireSection('content');

  return <CategoryForm />;
}
