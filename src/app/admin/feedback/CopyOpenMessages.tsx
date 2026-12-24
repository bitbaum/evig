'use client';

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { UI_FEEDBACK_MS } from '@/config/limits';
import type { SiteSuggestion } from '@/db/schema/content';

/** The open messages as one text, to hand to an assistant. */
export function CopyOpenMessages({
  messages,
}: {
  messages: Pick<SiteSuggestion, 'suggestion' | 'page' | 'pageTitle'>[];
}) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    // Without the addresses: an assistant does not need to know who wrote.
    const lines = messages.map(
      ({ suggestion, page, pageTitle }) =>
        `— ${pageTitle || 'Website'}${page ? ` (${page})` : ''}: ${suggestion.trim()}`,
    );
    await navigator.clipboard.writeText(lines.join('\n'));
    setCopied(true);
    setTimeout(() => setCopied(false), UI_FEEDBACK_MS.COPY);
  };

  return (
    <Button variant="outline" size="sm" onClick={copy}>
      {copied ? (
        <Check className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Copy className="h-4 w-4" aria-hidden="true" />
      )}
      {copied ? 'Kopiert' : 'Als Prompt kopieren'}
    </Button>
  );
}
