'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { FormField } from '@/components/ui/form-field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { BUILD_ANCHORS, BUILD_CONFIGS, LINUX_CHOICES } from '@/config/builds';
import { ROUTES } from '@/config/routes';
import { apiFetch } from '@/lib/api/client';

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

/** Ask for a computer, or for one's own to be made faster. */
export function BuildRequest() {
  const t = useTranslations('build');
  const [source, setSource] = useState('used');
  const [config, setConfig] = useState('unsure');
  const [linux, setLinux] = useState<string>(LINUX_CHOICES[0]);
  const [note, setNote] = useState('');
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');

  // A link elsewhere on the site can bring the choice along:
  // `#request-mine`, `#request-builder`.
  useEffect(() => {
    const read = () => {
      const choice = window.location.hash.replace(`#${BUILD_ANCHORS.request}-`, '');
      if (choice === 'mine') setSource('mine');
      else if (BUILD_CONFIGS.some(({ id }) => id === choice)) setConfig(choice);
      else return;
      document.getElementById(BUILD_ANCHORS.request)?.scrollIntoView();
    };
    read();
    window.addEventListener('hashchange', read);
    return () => window.removeEventListener('hashchange', read);
  }, []);

  const sources: Option[] = [
    { value: 'used', label: t('request.used') },
    { value: 'mine', label: t('request.mine') },
  ];
  const configs: Option[] = [
    ...BUILD_CONFIGS.map(({ id }) => ({ value: id, label: t(`configs.${id}.title`) })),
    { value: 'unsure', label: t('request.unsure') },
  ];

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setState('sending');
    const picked = (options: Option[], value: string) =>
      options.find((option) => option.value === value)?.label ?? value;
    const { error } = await apiFetch('/api/suggestions', {
      method: 'POST',
      body: {
        suggestion: [
          `${t('request.source')}: ${picked(sources, source)}`,
          `${t('request.config')}: ${picked(configs, config)}`,
          `${t('request.linux')}: ${linux}`,
          '',
          note.trim(),
        ].join('\n'),
        contact: email.trim(),
        page: ROUTES.public.builders,
        url: `${window.location.origin}${window.location.pathname}`,
        pageTitle: t('meta.title'),
        pageSection: t('request.title'),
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
        {t('request.sent')}
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-8">
      <Choice label={t('request.source')} options={sources} value={source} onChange={setSource} />
      <Choice label={t('request.config')} options={configs} value={config} onChange={setConfig} />
      <Choice
        label={t('request.linux')}
        options={LINUX_CHOICES.map((name) => ({ value: name, label: name }))}
        value={linux}
        onChange={setLinux}
      />
      <FormField label={t('request.note')} htmlFor="build-note" required>
        <Textarea
          id="build-note"
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder={t('request.notePlaceholder')}
          rows={4}
          maxLength={4000}
          required
        />
      </FormField>
      <FormField label={t('request.email')} htmlFor="build-email" required>
        <Input
          id="build-email"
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
          {t('request.failed')}
        </p>
      )}
      <Button type="submit" variant="primary" size="lg" disabled={state === 'sending'}>
        {state === 'sending' ? t('request.sending') : t('request.submit')}
      </Button>
    </form>
  );
}
