'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const WIDGET_SRC = 'https://loki.orangecat.ch/widget.js';
const PROJECT_TOKEN = 'fcw_45baa3d5c31f7cde10d65c168f6b9df9';

type LokiWidget = { open: () => void };
const widget = () => (window as unknown as { Loki?: LokiWidget }).Loki;

/**
 * Opens the Loki feedback widget. Feedback lands in the Loki project inbox,
 * where it can be sent to an agent as a task. The token is write-only and
 * public by design; the server checks the origin.
 *
 * The script loads on the first click: visitors who have nothing to report
 * download nothing, and no button floats over the page.
 */
export function FeedbackLink({ className }: { className?: string }) {
  const t = useTranslations('footer');
  const [failed, setFailed] = useState(false);

  const open = () => {
    const ready = widget();
    if (ready) return ready.open();
    setFailed(false);
    const script = document.createElement('script');
    script.src = WIDGET_SRC;
    script.async = true;
    script.setAttribute('data-fc-project', PROJECT_TOKEN);
    script.onload = () => widget()?.open();
    script.onerror = () => {
      script.remove();
      setFailed(true);
    };
    document.body.appendChild(script);
  };

  return (
    <Button
      type="button"
      variant="ghost"
      onClick={open}
      className={cn('px-0 font-normal hover:bg-transparent', className)}
      aria-live="polite"
    >
      {failed ? t('feedbackFailed') : t('feedback')}
    </Button>
  );
}
