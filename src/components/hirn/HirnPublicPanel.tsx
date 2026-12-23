'use client';

/**
 * The Hirn assistant on public pages. It opens from the header (HirnButton);
 * nothing floats over the content.
 */

import { useSession } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import { MessageCircle } from 'lucide-react';
import { usePathname } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
import { resolveHirnContext } from '@/config/hirn/page-contexts';
import { HirnChatPanel } from './HirnChatPanel';

export function HirnButton({ isOpen, onOpen }: { isOpen: boolean; onOpen: () => void }) {
  const t = useTranslations('hirn');
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={onOpen}
      aria-label={t('open')}
      title={t('open')}
      aria-haspopup="dialog"
      aria-expanded={isOpen}
      className="h-11 w-11 rounded-full text-text-tertiary hover:bg-transparent"
    >
      <MessageCircle className="h-5 w-5" strokeWidth={1.6} aria-hidden="true" />
    </Button>
  );
}

export function HirnPublicPanel({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
  const pathname = usePathname() ?? '/';
  const { status } = useSession();

  return (
    <HirnChatPanel
      isOpen={isOpen}
      onClose={onClose}
      context={resolveHirnContext(pathname, 'public')}
      pathname={pathname}
      isAuthenticated={status === 'authenticated'}
    />
  );
}
