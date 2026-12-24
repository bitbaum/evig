import type { Metadata } from 'next';
import { Calendar, Copy, Edit, Eye, GraduationCap, Inbox, Plus } from 'lucide-react';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { AdminButton } from '@/components/admin/AdminButton';
import AdminPageWrapper from '@/components/admin/AdminPageWrapper';
import { AdminStatusBadge } from '@/components/admin/AdminStatusBadge';
import { AdminTable, type AdminTableColumn } from '@/components/admin/AdminTable';
import { ADMIN_CONTENT } from '@/config/admin-content';
import { formatPriceCents } from '@/config/marketplace';
import { ROUTES } from '@/config/routes';
import { WORKSHOP_CATEGORIES, normalizeCategoryId } from '@/config/workshops';
import { requireSection } from '@/lib/admin/guards';
import { adminStatus } from '@/lib/admin-ui';
import { formatDateTimeWithWeekday } from '@/lib/date-formats';
import { listWorkshopsForAdmin } from '@/lib/services/workshops';

export const metadata: Metadata = { title: 'Workshops' };

type Row = Awaited<ReturnType<typeof listWorkshopsForAdmin>>[number];

const VISIBILITY = {
  visible: { label: 'Auf der Website', color: adminStatus.success },
  hidden: { label: 'Versteckt', color: adminStatus.neutral },
};
const ICON_LINK =
  'inline-flex size-11 items-center justify-center rounded-md hover:bg-surface-raised';

const categoryName = (value: string | null) => {
  const id = normalizeCategoryId(value);
  return WORKSHOP_CATEGORIES.find((category) => category.id === id)?.name ?? value ?? '-';
};

const COLUMNS: AdminTableColumn<Row>[] = [
  {
    header: 'Workshop',
    cell: (row) => (
      <Link href={ROUTES.admin.workshop(row.id)} className="font-medium hover:underline">
        {row.title}
      </Link>
    ),
  },
  { header: 'Thema', cell: (row) => categoryName(row.category) },
  {
    header: 'Nächster Termin',
    cell: (row) => (row.nextDate ? formatDateTimeWithWeekday(row.nextDate) : 'Noch keiner'),
  },
  {
    header: 'Preis',
    cell: (row) => (row.priceCents === null ? 'Noch offen' : formatPriceCents(row.priceCents)),
  },
  {
    header: 'Sichtbar',
    cell: (row) => (
      <AdminStatusBadge status={row.isActive ? 'visible' : 'hidden'} config={VISIBILITY} />
    ),
  },
  {
    header: 'Aktionen',
    cell: (row) => (
      <div className="flex justify-end md:justify-start">
        <Link href={ROUTES.admin.workshop(row.id)} className={ICON_LINK} title="Bearbeiten">
          <Edit className="size-4" />
        </Link>
        <Link
          href={`${ROUTES.admin.workshopsNew}?from=${row.id}`}
          className={ICON_LINK}
          title="Kopie anlegen"
        >
          <Copy className="size-4" />
        </Link>
        {row.isActive && (
          <Link
            href={`${ROUTES.public.workshops}/${row.slug}`}
            className={ICON_LINK}
            title="Auf der Website ansehen"
          >
            <Eye className="size-4" />
          </Link>
        )}
      </div>
    ),
  },
];

export default async function AdminWorkshopsPage() {
  await requireSection('workshops-admin');
  const [t, rows] = await Promise.all([
    getTranslations('admin.workshops'),
    listWorkshopsForAdmin(),
  ]);

  return (
    <AdminPageWrapper
      title={t('pageTitle')}
      description={t('pageDescription')}
      icon={GraduationCap}
      iconColor="green"
      actions={
        <div className="flex flex-wrap gap-2">
          <AdminButton href={ROUTES.admin.workshopsProposals} className="gap-2">
            <Inbox className="size-4" />
            Vorschläge
          </AdminButton>
          <AdminButton href={ROUTES.admin.workshopsInstances} className="gap-2">
            <Calendar className="size-4" />
            Termine
          </AdminButton>
          <AdminButton href={ROUTES.admin.workshopsNew} variant="primary" className="gap-2">
            <Plus className="size-4" />
            Neuer Workshop
          </AdminButton>
        </div>
      }
    >
      {rows.length > 0 ? (
        <AdminTable columns={COLUMNS} rows={rows} rowKey={(row) => row.id} />
      ) : (
        <div className="rounded-lg border border-default bg-surface-base p-12 text-center">
          <p className="font-medium text-text-primary">{ADMIN_CONTENT.workshops.emptyTitle}</p>
          <p className="mt-1 text-text-secondary">{ADMIN_CONTENT.workshops.emptyDescription}</p>
        </div>
      )}
    </AdminPageWrapper>
  );
}
