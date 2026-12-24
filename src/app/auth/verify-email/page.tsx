'use client';

import { useEffect } from 'react';
import { Link } from '@/i18n/navigation';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { Loader2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { AuthShell } from '@/components/auth/AuthShell';
import { VerifyStep } from '@/components/auth/steps/VerifyStep';
import { ROUTES } from '@/config/routes';
import { useRegistration } from '@/hooks/useRegistration';

/**
 * Where a new sign-up lands: evig's 6-digit code confirms the address (the
 * code mail replaces AccountKit's confirmation link, runtime.ts). Skipping is
 * one tap; the dashboard banner sends a new code later.
 */
export default function VerifyEmailPage() {
  const t = useTranslations('auth.verify');
  const tLogin = useTranslations('auth.login');
  const router = useRouter();
  const leave = () => router.replace(ROUTES.account);
  const { data: session, status } = useSession();
  const { verifyError, verifyCode, resendCode } = useRegistration();
  const email = session?.user?.email ?? '';
  // An OrangeCat or bitbaum sign-in carries a `.invalid` placeholder: nothing to confirm.
  const deliverable = Boolean(email) && !email.toLowerCase().endsWith('.invalid');
  const done = status === 'authenticated' && (session?.user?.emailVerified || !deliverable);

  useEffect(() => {
    if (done) router.replace(ROUTES.account);
  }, [done, router]);

  if (status === 'unauthenticated') {
    return (
      <AuthShell title={t('heading')}>
        <Link href={ROUTES.public.login} className="ui-public-link">
          {tLogin('title')}
        </Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell title={t('heading')} subtitle={email && t('description', { email })}>
      {status === 'loading' || done ? (
        <Loader2 className="h-8 w-8 animate-spin text-action" aria-hidden="true" />
      ) : (
        <VerifyStep
          onVerify={async (code) => {
            const ok = await verifyCode(email, code);
            if (ok) leave();
            return ok;
          }}
          onResend={() => resendCode(email)}
          onSkip={leave}
          error={verifyError}
        />
      )}
    </AuthShell>
  );
}
