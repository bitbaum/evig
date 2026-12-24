'use client';

import { useTranslations } from 'next-intl';
import { Card } from '@/components/ui/card';
import { FormField } from '@/components/ui/form-field';
import Heading from '@/components/ui/Heading';
import { Input } from '@/components/ui/input';
import { Select } from '@/components/ui/select';
import { SERVICE_TYPES, URGENCY_LEVELS } from '@/config/it-hilfe';

/** How the repair should happen, and how soon. */
export function OptionsSection({
  serviceType,
  urgency,
  onServiceTypeChange,
  onUrgencyChange,
}: {
  serviceType: string;
  urgency: string;
  onServiceTypeChange: (value: string) => void;
  onUrgencyChange: (value: string) => void;
}) {
  const t = useTranslations('itHelp.create');
  return (
    <Card className="p-6">
      <Heading level={2} className="mb-4 text-lg text-text-primary">
        {t('sectionOptions')}
      </Heading>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label={t('serviceTypeLabel')} htmlFor="service-type">
          <Select
            id="service-type"
            value={serviceType}
            onChange={(event) => onServiceTypeChange(event.target.value)}
          >
            {SERVICE_TYPES.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField label={t('urgencyLabel')} htmlFor="urgency">
          <Select
            id="urgency"
            value={urgency}
            onChange={(event) => onUrgencyChange(event.target.value)}
          >
            {URGENCY_LEVELS.map(({ id, name }) => (
              <option key={id} value={id}>
                {name}
              </option>
            ))}
          </Select>
        </FormField>
      </div>
    </Card>
  );
}

/** The most someone wants to pay; empty means free help from the community. */
export function BudgetAmount({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const t = useTranslations('itHelp.create');
  return (
    <div className="flex items-center gap-3">
      <span className="text-text-tertiary">CHF</span>
      <Input
        type="number"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={t('sectionBudget')}
        placeholder={t('budgetPlaceholder')}
        min="0"
        step="5"
        className="w-32"
      />
      <span className="text-sm text-text-tertiary">
        {value ? t('budgetUpTo', { amount: value }) : t('budgetFree')}
      </span>
    </div>
  );
}
