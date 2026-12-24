import Image from 'next/image';
import type { ReactNode } from 'react';
import Heading from '@/components/ui/Heading';

/** The frame every sign-in, sign-up and recovery page shares: the form, and the world it opens. */
export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <div className="grid min-h-[calc(100svh-4rem)] lg:grid-cols-2">
      <div className="flex items-center justify-center px-5 py-12 sm:px-8 sm:py-20">
        <div className="w-full max-w-md">
          <Heading level={1} className="ui-public-display-md">
            {title}
          </Heading>
          {subtitle && <p className="mt-3 text-text-secondary">{subtitle}</p>}
          <div className="mt-10">{children}</div>
        </div>
      </div>
      <div className="dark ui-picture-ground relative hidden overflow-hidden lg:block">
        <Image
          src="/home/everyone.webp"
          alt=""
          fill
          priority
          sizes="50vw"
          className="ui-picture-drift object-cover"
        />
      </div>
    </div>
  );
}

/** A same-site path to land on after signing in, or the fallback. */
export function landingPath(candidate: string | undefined, fallback: string): string {
  if (!candidate || !candidate.startsWith('/') || candidate.startsWith('//')) return fallback;
  if (candidate.startsWith('/\\') || candidate.startsWith('/api/')) return fallback;
  return candidate;
}
