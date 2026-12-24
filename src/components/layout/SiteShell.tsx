import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import type { ReactNode } from 'react';
import MainLayout from './MainLayout';

/**
 * Header, footer and texts for every page of the site, whichever route segment
 * it lives in. Session, theme and cart come from the root layout.
 */
export default async function SiteShell({
  children,
  leanChrome,
}: {
  children: ReactNode;
  /** The segment brings its own bottom navigation. */
  leanChrome?: boolean;
}) {
  return (
    <NextIntlClientProvider messages={await getMessages()}>
      <MainLayout leanChrome={leanChrome}>{children}</MainLayout>
    </NextIntlClientProvider>
  );
}
