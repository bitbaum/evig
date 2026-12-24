'use client';

import { ReactNode, useState } from 'react';
import { Header } from './header';
import Footer from './Footer';
import { MobileMenu } from './MobileMenu';
import { PageTransition } from './PageTransition';
import { PublicBottomNav } from './PublicBottomNav';
import { HirnPublicPanel } from '@/components/hirn/HirnPublicPanel';
import { cn } from '@/lib/utils';

interface MainLayoutProps {
  children: ReactNode;
  /** Task-focused shells (dashboard) bring their own bottom nav and no assistant. */
  leanChrome?: boolean;
}

export default function MainLayout({ children, leanChrome = false }: MainLayoutProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [assistantOpen, setAssistantOpen] = useState(false);

  return (
    <div className={cn('min-h-screen bg-canvas', !leanChrome && 'has-bottom-nav')}>
      <Header
        menuOpen={menuOpen}
        onOpenMenu={() => setMenuOpen(true)}
        // Below lg the bottom nav carries the menu, unless the shell has its own.
        showMenuButton={leanChrome}
        assistantOpen={assistantOpen}
        onOpenAssistant={leanChrome ? undefined : () => setAssistantOpen(true)}
      />

      <main>
        <PageTransition>{children}</PageTransition>
      </main>

      <Footer />

      <MobileMenu isOpen={menuOpen} onClose={() => setMenuOpen(false)} />
      {!leanChrome && (
        <>
          <PublicBottomNav menuOpen={menuOpen} onOpenMenu={() => setMenuOpen(true)} />
          <HirnPublicPanel isOpen={assistantOpen} onClose={() => setAssistantOpen(false)} />
        </>
      )}
    </div>
  );
}
