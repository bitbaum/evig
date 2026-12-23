import { cn } from '@/lib/utils';

const MAX_WIDTH = {
  '2xl': 'max-w-2xl',
  '3xl': 'max-w-3xl',
  '4xl': 'max-w-4xl',
  '5xl': 'max-w-5xl',
  '7xl': '',
} as const;

interface PageShellProps {
  children: React.ReactNode;
  maxWidth?: keyof typeof MAX_WIDTH;
  py?: string;
  className?: string;
}

export function PageShell({
  children,
  maxWidth = '7xl',
  py = 'py-8 sm:py-12',
  className,
}: PageShellProps) {
  return (
    // Every width keeps the site's left edge; only the right one moves in.
    <div className={cn('ui-public-column', py)}>
      <div className={cn(MAX_WIDTH[maxWidth], className)}>{children}</div>
    </div>
  );
}
