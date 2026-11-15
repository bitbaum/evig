'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useTranslations } from 'next-intl';
import Heading from '@/components/ui/Heading';
import { Button } from '@/components/ui/button';
import { Drawer } from '@/components/ui/Drawer';
import EvigMessenger from '@/components/messages/EvigMessenger';

interface MessageSidebarProps {
  isOpen: boolean;
  onClose: () => void;
  initialConversationId?: string | null;
}

/**
 * The message drawer (IT-Hilfe request page, the floating message button):
 * a drawer around evig's chatkit `Messenger`, opened on the deep-linked
 * conversation when there is one.
 */
export function MessageSidebar({ isOpen, onClose, initialConversationId }: MessageSidebarProps) {
  const t = useTranslations('components.messageSidebar');
  const { data: session } = useSession();
  // undefined = not chosen yet → the deep-link prop decides; null = back to the list.
  const [userSelection, setUserSelection] = useState<string | null | undefined>(undefined);
  const conversationId =
    userSelection !== undefined ? userSelection : isOpen ? (initialConversationId ?? null) : null;

  return (
    <Drawer isOpen={isOpen} onClose={onClose} side="right" ariaLabel={t('title')}>
      <div className="p-4 border-b border-strong flex items-center justify-between">
        <Heading level={2} className="text-lg font-semibold">
          {t('title')}
        </Heading>
        <Button onClick={onClose} variant="ghost" size="icon" className="p-1">
          ×
        </Button>
      </div>

      <div className="flex-1 flex flex-col min-h-0">
        {isOpen && session?.user?.id && (
          <EvigMessenger
            viewerId={session.user.id}
            viewerName={session.user.name || ''}
            conversationId={conversationId}
            onConversationChange={setUserSelection}
            className="flex-1 min-h-0"
          />
        )}
      </div>
    </Drawer>
  );
}
