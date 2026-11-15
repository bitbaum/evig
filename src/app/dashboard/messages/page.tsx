'use client';

import { useState, useEffect, Suspense } from 'react';
import { Eyebrow } from '@/components/ui/Eyebrow';
import { useSession } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import { MessageSquare, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import EvigMessenger, { type Conversation } from '@/components/messages/EvigMessenger';
import { useSwrFetch } from '@/lib/api/swr';
import { useTranslations } from 'next-intl';
import Heading from '@/components/ui/Heading';
import { EmptyState } from '@/components/ui/EmptyState';
import { ROUTES } from '@/config/routes';

function MessagesContent() {
  const t = useTranslations('dashboard.messages');
  const { data: session, status: sessionStatus } = useSession();
  const router = useRouter();
  const searchParams = useSearchParams();
  // The deep-link param seeds the initial selection; the SWR fetch is gated on
  // an authenticated session (null key = no request).
  const [selectedConvId, setSelectedConvId] = useState<string | null>(
    searchParams.get('conversation'),
  );

  const { data, isLoading } = useSwrFetch<{ conversations: Conversation[] }>(
    session?.user ? '/api/messages' : null,
  );
  const conversations = data?.conversations ?? [];

  useEffect(() => {
    if (sessionStatus === 'loading') return;
    if (!session?.user) {
      router.push('/auth/login');
    }
  }, [session, sessionStatus, router]);

  // Keep the open conversation in the URL (links and Back work) without navigating.
  const handleConversationChange = (id: string | null) => {
    setSelectedConvId(id);
    const url = new URL(window.location.href);
    if (id) url.searchParams.set('conversation', id);
    else url.searchParams.delete('conversation');
    window.history.replaceState({}, '', url.toString());
  };

  // !session?.user: keep the spinner while the login redirect is in flight
  if (sessionStatus === 'loading' || isLoading || !session?.user) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 text-action animate-spin" aria-hidden="true" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="border-b border-subtle pb-6">
        <Eyebrow>{t('pageSubtitle')}</Eyebrow>
        <Heading level={1} className="mt-2 text-3xl font-semibold text-text-primary sm:text-4xl">
          {t('pageTitle')}
        </Heading>
      </header>

      {conversations.length === 0 ? (
        <EmptyState
          icon={MessageSquare}
          iconBg="bg-surface-raised"
          iconColor="text-text-tertiary"
          title={t('emptyTitle')}
          description={t('emptyDesc')}
          action={
            <Button as={Link} href={ROUTES.public.marketplace} variant="primary">
              {t('goToMarketplace')}
            </Button>
          }
        />
      ) : (
        <Card
          className="overflow-hidden flex"
          style={{ height: 'calc(100vh - 220px)', minHeight: '500px' }}
        >
          <EvigMessenger
            viewerId={session.user.id}
            viewerName={session.user.name || ''}
            conversationId={selectedConvId}
            onConversationChange={handleConversationChange}
            className="flex-1 min-w-0"
          />
        </Card>
      )}
    </div>
  );
}

export default function MessagesPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="w-8 h-8 text-action animate-spin" aria-hidden="true" />
        </div>
      }
    >
      <MessagesContent />
    </Suspense>
  );
}
