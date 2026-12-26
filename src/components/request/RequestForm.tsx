'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { apiFetch } from '@/lib/api/client';
import { NOTE_MAX, readRequestLink } from './request-link';

type Option = { value: string; label: string };

function Choice({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: Option[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div role="group" aria-label={label}>
      <p className="mb-3 text-sm font-medium text-text-secondary">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <Button
            key={option.value}
            type="button"
            variant={option.value === value ? 'primary' : 'outline'}
            aria-pressed={option.value === value}
            onClick={() => onChange(option.value)}
            className="min-h-11"
          >
            {option.label}
          </Button>
        ))}
      </div>
    </div>
  );
}

export interface RequestQuestion {
  id: string;
  label: string;
  options: Option[];
  initial: string;
}

/**
 * A few choices, a few sentences and an email address. The answers arrive as
 * one message at /api/suggestions.
 *
 * A link can bring a choice and a written message along (`request-link.ts`).
 */
export function RequestForm({
  anchor,
  page,
  subject,
  questions,
  noteLabel,
  notePlaceholder,
  noteOptional = false,
}: {
  /** Id of the section this form stands in. */
  anchor: string;
  page: string;
  subject: string;
  questions: RequestQuestion[];
  noteLabel: string;
  notePlaceholder: string;
  /** The choices alone already say enough. */
  noteOptional?: boolean;
}) {
  const t = useTranslations('build.request');
  const [answers, setAnswers] = useState(() =>
    Object.fromEntries(questions.map(({ id, initial }) => [id, initial])),
  );
  const [note, setNote] = useState('');
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');

  useEffect(() => {
    const read = () => {
      const link = readRequestLink(window.location.hash, anchor);
      if (!link) return;
      const { value } = link;
      const question = questions.find(({ options }) => options.some((o) => o.value === value));
      if (!question) return;
      if (link.note) setNote(link.note);
      setAnswers((current) => ({ ...current, [question.id]: value }));
      document.getElementById(anchor)?.scrollIntoView();
    };
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
    // The questions are fixed for the life of the page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anchor]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setState('sending');
    const lines = questions.map(({ id, label, options }) => {
      const picked = options.find((option) => option.value === answers[id]);
      return `${label}: ${picked?.label ?? ''}`;
    });
    const { error } = await apiFetch('/api/suggestions', {
      method: 'POST',
      body: {
        suggestion: [...lines, '', note.trim()].join('\n'),
        contact: email.trim(),
        page,
        url: `${window.location.origin}${window.location.pathname}`,
        pageTitle: subject,
        pageSection: anchor,
        feedbackScope: 'page',
        selectedElements: [],
        timestamp: new Date().toISOString(),
      },
    }).catch(() => ({ error: 'network' }));
    setState(error ? 'failed' : 'sent');
  };

  if (state === 'sent') {
    return (
      <p role="status" className="ui-public-display-md">
        {t('sent')}
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-8">
      {questions.map(({ id, label, options }) => (
        <Choice
          key={id}
          label={label}
          options={options}
          value={answers[id]}
          onChange={(value) => setAnswers((current) => ({ ...current, [id]: value }))}
        />
      ))}
      <FormField label={noteLabel} htmlFor={`${anchor}-note`} required={!noteOptional}>
        <Textarea
          id={`${anchor}-note`}
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder={notePlaceholder}
          rows={note.length > 200 ? 9 : 4}
          maxLength={NOTE_MAX}
          required={!noteOptional}
        />
      </FormField>
      <FormField label={t('email')} htmlFor={`${anchor}-email`} required>
        <Input
          id={`${anchor}-email`}
          type="email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          maxLength={300}
          required
        />
      </FormField>
      {state === 'failed' && (
        <p role="alert" className="text-sm text-error-600">
          {t('failed')}
        </p>
      )}
      <Button type="submit" variant="primary" size="lg" disabled={state === 'sending'}>
        {state === 'sending' ? t('sending') : t('submit')}
      </Button>
    </form>
  );
}
