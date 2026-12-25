'use client';

import { useState, type FormEvent, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { GraduationCap, Loader2, Plus, Save, X } from 'lucide-react';
import { toast } from 'sonner';
import { AIFormAssist } from '@/components/ai/AIFormAssist';
import AdminPageWrapper from '@/components/admin/AdminPageWrapper';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { ROUTES } from '@/config/routes';
import {
  WORKSHOP_CATEGORIES,
  WORKSHOP_LEVELS,
  normalizeCategoryId,
  normalizeLevelId,
} from '@/config/workshops';
import type { workshops } from '@/db/schema';
import { Link } from '@/i18n/navigation';
import { adminSurface } from '@/lib/admin-ui';
import { apiFetch } from '@/lib/api/client';
import { formatDateTimeWithWeekday } from '@/lib/date-formats';

type Workshop = typeof workshops.$inferSelect;
type ExistingDate = { id: string; startDate: string; location: string | null };

const EMPTY_DATE = { startDate: '', location: '', instructor: '' };
const PLACES = 'workshop-places';
const CARD = `${adminSurface.card} space-y-5 p-5 sm:p-6`;

const PRICE = { open: 'Noch offen', free: 'Kostenlos', paid: 'Kostet etwas' } as const;
type PriceKind = keyof typeof PRICE;

const priceKind = (cents: number | null | undefined): PriceKind =>
  cents == null ? 'open' : cents === 0 ? 'free' : 'paid';

function initialFields(workshop?: Workshop) {
  return {
    title: workshop?.title ?? '',
    shortDescription: workshop?.shortDescription ?? '',
    description: workshop?.description ?? '',
    category: normalizeCategoryId(workshop?.category) ?? WORKSHOP_CATEGORIES[0].id,
    level: normalizeLevelId(workshop?.level) ?? 'beginner',
    hours: String((workshop?.durationMinutes ?? 180) / 60),
    maxParticipants: String(workshop?.maxParticipants ?? 12),
    price: priceKind(workshop?.priceCents),
    amount: workshop?.priceCents ? String(workshop.priceCents / 100) : '',
    objectives: (workshop?.learningObjectives ?? []).join('\n'),
    agenda: (workshop?.agenda ?? []).join('\n'),
    takeaway: workshop?.takeaway ?? '',
    tryPrompt: workshop?.tryPrompt ?? '',
    targetAudience: workshop?.targetAudience ?? '',
    prerequisites: workshop?.prerequisites ?? '',
    materialsRequired: workshop?.materialsRequired ?? '',
  };
}

type Fields = ReturnType<typeof initialFields>;

const toLines = (text: string) =>
  text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

/** What the assistant answers, read into the form's own fields. */
function fromAssistant(data: Record<string, unknown>): Partial<Fields> {
  const filled: Partial<Fields> = {};
  for (const key of [
    'title',
    'shortDescription',
    'description',
    'takeaway',
    'tryPrompt',
    'targetAudience',
    'prerequisites',
    'materialsRequired',
  ] as const) {
    if (typeof data[key] === 'string' && data[key]) filled[key] = data[key];
  }
  const category = normalizeCategoryId(String(data.category ?? ''));
  const level = normalizeLevelId(String(data.level ?? ''));
  const hours = Number(data.durationHours);
  if (category) filled.category = category;
  if (level) filled.level = level;
  if (hours > 0) filled.hours = String(hours);
  if (Array.isArray(data.learningObjectives)) {
    filled.objectives = data.learningObjectives.map(String).join('\n');
  }
  if (Array.isArray(data.agenda)) filled.agenda = data.agenda.map(String).join('\n');
  return filled;
}

/**
 * One page for a whole workshop: what it is, what it costs, when and where.
 * A sentence to the assistant fills most of it in.
 */
export function WorkshopForm({
  workshop,
  dates = [],
  copy = false,
  children,
}: {
  workshop?: Workshop;
  dates?: ExistingDate[];
  /** Start a new workshop from these fields instead of changing this one. */
  copy?: boolean;
  /** Stands above the form. */
  children?: ReactNode;
}) {
  const router = useRouter();
  const [fields, setFields] = useState(() => initialFields(workshop));
  const [isActive, setIsActive] = useState(copy || (workshop?.isActive ?? true));
  const [newDates, setNewDates] = useState<(typeof EMPTY_DATE)[]>([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const editing = Boolean(workshop) && !copy;

  const set = (values: Partial<Fields>) => setFields((now) => ({ ...now, ...values }));
  const bind = (key: keyof Fields) => ({
    id: `workshop-${key}`,
    value: fields[key],
    onChange: (event: { target: { value: string } }) => set({ [key]: event.target.value }),
  });
  const setDate = (index: number, values: Partial<typeof EMPTY_DATE>) =>
    setNewDates((now) => now.map((date, i) => (i === index ? { ...date, ...values } : date)));

  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (newDates.some((date) => !date.startDate)) {
      setError('Bei einem Termin fehlt die Zeit.');
      return;
    }
    setSaving(true);
    setError('');
    const { hours, maxParticipants, price, amount, objectives, agenda, ...texts } = fields;
    const result = await apiFetch<{ id: string }>(
      editing && workshop ? `/api/admin/workshops/${workshop.id}` : '/api/admin/workshops',
      {
        method: editing ? 'PUT' : 'POST',
        body: {
          ...texts,
          durationMinutes: Math.round(Number(hours) * 60),
          maxParticipants: Number(maxParticipants),
          priceCents: { open: null, free: 0, paid: Math.round(Number(amount) * 100) }[price],
          learningObjectives: toLines(objectives),
          agenda: toLines(agenda),
          isActive,
          dates: newDates.map((date) => ({
            ...date,
            startDate: new Date(date.startDate).toISOString(),
          })),
        },
      },
    );
    setSaving(false);
    if (!result.success) {
      setError(result.error || 'Das Speichern hat nicht geklappt.');
      return;
    }
    toast.success(isActive ? 'Gespeichert und auf der Website.' : 'Gespeichert, noch versteckt.');
    router.push(ROUTES.admin.workshops);
    router.refresh();
  };

  return (
    <AdminPageWrapper
      title={editing ? 'Workshop bearbeiten' : 'Neuer Workshop'}
      description="Alles auf einer Seite: Inhalt, Preis, Termine und Ort."
      icon={GraduationCap}
      iconColor="green"
      backButton={{ href: ROUTES.admin.workshops, label: 'Zurück zu den Workshops' }}
    >
      {children}
      <form onSubmit={save} className="max-w-3xl space-y-5">
        <AIFormAssist
          formType="workshop"
          variant="section"
          defaultExpanded={!workshop}
          placeholder="Sag in einem Satz, was du anbieten willst. Zum Beispiel: Ein Abend, an dem Eltern lernen, gefälschte Bilder und Stimmen zu erkennen."
          onFieldsFilled={(data) => set(fromAssistant(data as Record<string, unknown>))}
          currentData={fields}
        />

        <div className={CARD}>
          <FormField label="Titel" required htmlFor="workshop-title">
            <Input {...bind('title')} required maxLength={200} />
          </FormField>
          <FormField
            label="In einem Satz"
            required
            htmlFor="workshop-shortDescription"
            hint="Steht in der Liste auf der Website."
          >
            <Textarea {...bind('shortDescription')} required rows={2} maxLength={500} />
          </FormField>
          <FormField
            label="Was man danach kann"
            htmlFor="workshop-objectives"
            hint="Eine Zeile pro Punkt."
          >
            <Textarea {...bind('objectives')} rows={4} />
          </FormField>
          <FormField
            label="So läuft es ab"
            htmlFor="workshop-agenda"
            hint="Eine Zeile pro Schritt, in der richtigen Reihenfolge."
          >
            <Textarea {...bind('agenda')} rows={4} />
          </FormField>
          <FormField
            label="Das nimmt man mit"
            htmlFor="workshop-takeaway"
            hint="Etwas Greifbares, in einem Satz."
          >
            <Textarea {...bind('takeaway')} rows={2} maxLength={500} />
          </FormField>
          <FormField label="Bitte mitbringen" htmlFor="workshop-materialsRequired">
            <Textarea {...bind('materialsRequired')} rows={2} maxLength={1000} />
          </FormField>
          <FormField
            label="Zum Ausprobieren"
            htmlFor="workshop-tryPrompt"
            hint="Ein Text, den man zu Hause in eine KI kopiert. Eigene Angaben in [Klammern]."
          >
            <Textarea {...bind('tryPrompt')} rows={4} maxLength={2000} />
          </FormField>
          <FormField label="Mehr dazu" htmlFor="workshop-description">
            <Textarea {...bind('description')} rows={5} />
          </FormField>
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField label="Thema" htmlFor="workshop-category">
              <Select {...bind('category')}>
                {WORKSHOP_CATEGORIES.map(({ id, name }) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField label="Für wen" htmlFor="workshop-level">
              <Select {...bind('level')}>
                {WORKSHOP_LEVELS.map(({ id, name }) => (
                  <option key={id} value={id}>
                    {name}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField label="Dauer in Stunden" htmlFor="workshop-hours">
              <Input {...bind('hours')} type="number" min={0.25} max={48} step={0.25} required />
            </FormField>
            <FormField label="Plätze" htmlFor="workshop-maxParticipants">
              <Input {...bind('maxParticipants')} type="number" min={1} max={200} required />
            </FormField>
            <FormField label="Preis" htmlFor="workshop-price">
              <Select {...bind('price')}>
                {Object.entries(PRICE).map(([kind, label]) => (
                  <option key={kind} value={kind}>
                    {label}
                  </option>
                ))}
              </Select>
            </FormField>
            {fields.price === 'paid' && (
              <FormField label="Betrag in CHF" required htmlFor="workshop-amount">
                <Input {...bind('amount')} type="number" min={1} step={0.05} required />
              </FormField>
            )}
          </div>
        </div>

        <div className={CARD}>
          <div>
            <h2 className="font-semibold text-text-primary">Termine</h2>
            <p className="mt-1 text-sm text-text-secondary">
              Ohne Termin steht der Workshop im Programm und sammelt Interessierte.
            </p>
          </div>
          {editing && dates.length > 0 && (
            <ul className="divide-y divide-subtle text-sm">
              {dates.map((date) => (
                <li key={date.id} className="flex flex-wrap justify-between gap-2 py-3">
                  <span>
                    {formatDateTimeWithWeekday(date.startDate)}
                    <span className="text-text-secondary">
                      {date.location && ` · ${date.location}`}
                    </span>
                  </span>
                  <Link
                    href={ROUTES.admin.workshopInstance(date.id)}
                    className="text-action hover:underline"
                  >
                    Anmeldungen
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {newDates.map((date, index) => (
            <fieldset
              // The rows have no identity of their own until they are saved.
              key={`new-${index}`}
              className="grid gap-4 border-t border-subtle pt-5 sm:grid-cols-2"
            >
              <FormField label="Beginn" required htmlFor={`date-${index}-start`}>
                <Input
                  id={`date-${index}-start`}
                  type="datetime-local"
                  value={date.startDate}
                  onChange={(event) => setDate(index, { startDate: event.target.value })}
                />
              </FormField>
              <FormField label="Ort" required htmlFor={`date-${index}-place`}>
                <Input
                  id={`date-${index}-place`}
                  value={date.location}
                  list={PLACES}
                  placeholder="Online oder eine Adresse"
                  required
                  onChange={(event) => setDate(index, { location: event.target.value })}
                />
              </FormField>
              <FormField label="Leitung" htmlFor={`date-${index}-lead`}>
                <Input
                  id={`date-${index}-lead`}
                  value={date.instructor}
                  onChange={(event) => setDate(index, { instructor: event.target.value })}
                />
              </FormField>
              <div className="flex items-end">
                <Button
                  type="button"
                  variant="ghost"
                  className="min-h-11 gap-2"
                  onClick={() => setNewDates((now) => now.filter((_, i) => i !== index))}
                >
                  <X className="size-4" />
                  Entfernen
                </Button>
              </div>
            </fieldset>
          ))}
          <datalist id={PLACES}>
            {[...new Set(['Online', ...dates.map((date) => date.location ?? '')])]
              .filter(Boolean)
              .map((place) => (
                <option key={place} value={place} />
              ))}
          </datalist>
          <Button
            type="button"
            variant="outline"
            className="min-h-11 gap-2"
            onClick={() =>
              // The next date is mostly at the same place with the same person.
              setNewDates((now) => [...now, { ...(now.at(-1) ?? EMPTY_DATE), startDate: '' }])
            }
          >
            <Plus className="size-4" />
            Termin hinzufügen
          </Button>
        </div>

        <details className={adminSurface.card}>
          <summary className="cursor-pointer p-5 font-semibold text-text-primary sm:p-6">
            Zielgruppe und Voraussetzungen
          </summary>
          <div className="space-y-5 px-5 pb-5 sm:px-6 sm:pb-6">
            <FormField label="Zielgruppe" htmlFor="workshop-targetAudience">
              <Textarea {...bind('targetAudience')} rows={2} />
            </FormField>
            <FormField label="Voraussetzungen" htmlFor="workshop-prerequisites">
              <Textarea {...bind('prerequisites')} rows={2} />
            </FormField>
          </div>
        </details>

        {error && (
          <p role="alert" className="text-sm text-error-600 dark:text-error-400">
            {error}
          </p>
        )}

        <p className="text-sm text-text-secondary">
          Schreib auf Deutsch. In der Liste übersetzt die KI den Rest mit einem Klick auf
          «Übersetzen».
        </p>
        <div className="flex flex-wrap items-center gap-5">
          <Button type="submit" variant="primary" className="min-h-11 gap-2" disabled={saving}>
            {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            Speichern
          </Button>
          <label className="flex min-h-11 items-center gap-3 text-sm text-text-primary">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(event) => setIsActive(event.target.checked)}
              className="size-5 accent-action"
            />
            Auf der Website zeigen
          </label>
        </div>
      </form>
    </AdminPageWrapper>
  );
}
