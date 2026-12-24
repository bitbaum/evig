'use client';

import { useCallback, useEffect, useState } from 'react';
import { Link } from '@/i18n/navigation';
import { LogOut, Loader2 } from 'lucide-react';
import { logger } from '@/lib/logger';
import { Button } from '@/components/ui/button';
import { useTranslations } from 'next-intl';
import { AuthShell } from '@/components/auth/AuthShell';
import { ROUTES } from '@/config/routes';

const LOGOUT_CALLBACK = '/auth/login?logout=1';

async function forceServerSignOut(callbackUrl: string): Promise<void> {
  const csrfRes = await fetch('/api/auth/csrf', { credentials: 'same-origin' });
  if (!csrfRes.ok) {
    throw new Error('Failed to get CSRF token');
  }

  const csrfData = (await csrfRes.json()) as { csrfToken?: string };
  if (!csrfData.csrfToken) {
    throw new Error('Missing CSRF token');
  }

  const body = new URLSearchParams({
    csrfToken: csrfData.csrfToken,
    callbackUrl,
    json: 'true',
  });

  const signOutRes = await fetch('/api/auth/signout', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    credentials: 'same-origin',
    body,
  });

  if (!signOutRes.ok) {
    throw new Error('Signout request failed');
  }
}

export default function LogoutPage() {
  const t = useTranslations('auth.logout');
  const [error, setError] = useState<string | null>(null);

  const signOut = useCallback(async () => {
    setError(null);
    try {
      await forceServerSignOut(LOGOUT_CALLBACK);
      window.location.replace(LOGOUT_CALLBACK);
    } catch (cause) {
      logger.error('Logout failed', { error: cause });
      setError(t('errorMessage'));
    }
  }, [t]);

  useEffect(() => {
    document.title = t('pageTitle');
    // Signing out is what this address is for.
    const start = setTimeout(signOut);
    return () => clearTimeout(start);
  }, [t, signOut]);

  if (!error) {
    return (
      <AuthShell title={t('heading')} subtitle={t('wait')}>
        <Loader2
          className="h-8 w-8 animate-spin text-action"
          role="status"
          aria-label={t('wait')}
        />
      </AuthShell>
    );
  }

  return (
    <AuthShell title={t('errorHeading')} subtitle={error}>
      <div className="space-y-3">
        <Button onClick={signOut} variant="primary" className="w-full gap-2">
          <LogOut className="h-4 w-4" aria-hidden="true" />
          {t('retry')}
        </Button>
        <Button as={Link} href={ROUTES.account} variant="outline" className="w-full">
          {t('backToDashboard')}
        </Button>
      </div>
    </AuthShell>
  );
}
