'use client';

/**
 * HirnPublicFab — floating entry point for the Hirn assistant on public pages.
 * The unsolicited suggestion chip is gone: on a 390px phone it covered page content.
 */

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import { Brain } from 'lucide-react';
import { usePathname } from '@/i18n/navigation';
import { Button } from '@/components/ui/button';
import { resolveHirnContext } from '@/config/hirn/page-contexts';
import { HirnChatPanel } from './HirnChatPanel';

export function HirnPublicFab() {
  const t = useTranslations('hirn');
  const pathname = usePathname() ?? '/';
  const { status } = useSession();
  const [isOpen, setIsOpen] = useState(false);

  const context = resolveHirnContext(pathname, 'public');

  return (
    <>
      <Button
        variant="primary"
        size="icon"
        onClick={() => setIsOpen(true)}
        aria-label={t('open')}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        className="fixed bottom-[calc(1rem+var(--bottom-nav-clearance,0px)+var(--cookie-banner-clearance,0px))] right-4 sm:bottom-[calc(1.5rem+var(--cookie-banner-clearance,0px))] sm:right-6 z-40 w-12 h-12 sm:w-14 sm:h-14 rounded-full shadow-xs hover:scale-105"
      >
        <Brain className="w-5 h-5 sm:w-6 sm:h-6 text-white" aria-hidden="true" />
      </Button>

      <HirnChatPanel
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        context={context}
        pathname={pathname}
        isAuthenticated={status === 'authenticated'}
      />
    </>
  );
}
