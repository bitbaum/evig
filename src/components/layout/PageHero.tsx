import Heading from '@/components/ui/Heading';
import { cn } from '@/lib/utils';

/**
 * The opening of a public page: the title, one line under it, at most a couple
 * of actions. Stands on the page itself, on the same left edge as everything
 * else. No icon, no box: the words carry it.
 */
interface PageHeroProps {
  title: string;
  subtitle?: string;
  /** Use `display` for landing heroes that should hit hard. */
  size?: 'site' | 'display';
  /** Render content (CTAs, etc.) below the subtitle. */
  children?: React.ReactNode;
  className?: string;
}

export function PageHero({ title, subtitle, size = 'site', children, className }: PageHeroProps) {
  return (
    <div
      className={cn(
        'pb-12 pt-16 sm:pb-16 sm:pt-28',
        size === 'display' && 'lg:pb-24 lg:pt-40',
        className,
      )}
    >
      <div className="ui-public-column">
        <Heading level={1} variant="display" className="max-w-[18ch] text-text-primary">
          {title}
        </Heading>
        {subtitle && (
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-text-secondary sm:text-xl">
            {subtitle}
          </p>
        )}
        {children && <div className="mt-10">{children}</div>}
      </div>
    </div>
  );
}
