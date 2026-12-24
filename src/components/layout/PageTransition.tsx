'use client';

import { usePathname } from 'next/navigation';
import { ViewTransition, type ReactNode } from 'react';

/**
 * One page gives way to the next: the old one steps back, the new one rises.
 * Pictures that carry the same name on both pages move between them instead.
 * Keyed by address, so filters and tabs on a page do not set it off.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <ViewTransition key={usePathname()} enter="page" exit="page" default="none">
      <div>{children}</div>
    </ViewTransition>
  );
}
