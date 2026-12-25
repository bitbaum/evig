import { Mail } from 'lucide-react';
import { AdminButton } from '@/components/admin/AdminButton';
import { ORG } from '@/config/org';
import { adminSurface } from '@/lib/admin-ui';
import { formatDateTimeWithWeekday } from '@/lib/date-formats';
import type { listWorkshopInterest } from '@/lib/services/workshops';

type Person = Awaited<ReturnType<typeof listWorkshopInterest>>[number];

/** Who wants to come, what suits them, and one mail to all of them. */
export function WorkshopInterest({ title, people }: { title: string; people: Person[] }) {
  if (people.length === 0) return null;
  const addresses = [
    ...new Set(
      people.flatMap(({ contact }) =>
        contact?.includes('@') ? [contact.trim().toLowerCase()] : [],
      ),
    ),
  ];
  // Blind copy: nobody learns who else asked.
  const mail = `mailto:?bcc=${addresses.map(encodeURIComponent).join(',')}&subject=${encodeURIComponent(`${ORG.name}: ${title}`)}`;

  return (
    <section
      id="interessierte"
      className={`${adminSurface.card} mb-5 max-w-3xl scroll-mt-20 space-y-4 p-5 sm:p-6`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-semibold text-text-primary">Interessiert: {addresses.length}</h2>
        {addresses.length > 0 && (
          <AdminButton href={mail} className="min-h-11 gap-2">
            <Mail className="size-4" />
            Allen schreiben
          </AdminButton>
        )}
      </div>
      <ul className="divide-y divide-subtle text-sm">
        {people.map(({ id, contact, wishes, createdAt }) => (
          <li key={id} className="grid gap-1 py-3 sm:grid-cols-[1fr_1.4fr] sm:gap-6">
            <div className="min-w-0">
              <p className="break-words font-medium text-text-primary">
                {contact || 'Ohne Adresse'}
              </p>
              {createdAt && (
                <p className="text-text-tertiary">{formatDateTimeWithWeekday(createdAt)}</p>
              )}
            </div>
            <p className="whitespace-pre-line text-text-secondary">{wishes.trim()}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
