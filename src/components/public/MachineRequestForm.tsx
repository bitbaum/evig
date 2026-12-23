'use client';

import { FormEvent, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { apiFetch } from '@/lib/api/client';
import { logger } from '@/lib/logger';

interface MachineRequestFormProps {
  machineTitle?: string;
}

export function MachineRequestForm({ machineTitle }: MachineRequestFormProps) {
  const t = useTranslations('machines.request');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState(
    machineTitle ? t('prefill', { title: machineTitle }) : t('prefillEmpty'),
  );
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setStatus('sending');
    try {
      const result = await apiFetch('/api/inquiry', {
        method: 'POST',
        body: {
          name,
          email,
          message,
          topic: 'machine-request',
        },
      });
      if (!result.success) {
        setStatus('error');
        return;
      }
      setStatus('sent');
    } catch (error) {
      logger.warn('Machine request failed', { error });
      setStatus('error');
    }
  }

  if (status === 'sent') {
    return <p className="public-lede">{t('sent')}</p>;
  }

  return (
    <form onSubmit={onSubmit} className="public-request-form">
      <label className="public-field">
        <span>{t('name')}</span>
        <Input value={name} onChange={(e) => setName(e.target.value)} required minLength={2} />
      </label>
      <label className="public-field">
        <span>{t('email')}</span>
        <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
      </label>
      <label className="public-field">
        <span>{t('message')}</span>
        <Textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
          minLength={20}
          rows={5}
        />
      </label>
      <Button type="submit" variant="primary" disabled={status === 'sending'}>
        {status === 'sending' ? t('sending') : t('submit')}
      </Button>
      {status === 'error' ? <p className="text-sm text-text-secondary">{t('error')}</p> : null}
    </form>
  );
}
