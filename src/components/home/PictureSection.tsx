import Image from 'next/image';
import type { ReactNode } from 'react';
import Heading from '@/components/ui/Heading';
import { cn } from '@/lib/utils';

/**
 * One picture, one thought. The picture fills its side of a dark screen and
 * drifts a little as it passes; on a phone it stands above the words. Dark in
 * both themes, like a photograph.
 */
export function PictureSection({
  src,
  side,
  title,
  level = 2,
  short = false,
  underHeader = level === 1,
  children,
}: {
  src: string;
  /** Where the picture stands on a wide screen. */
  side: 'left' | 'right';
  title: string;
  /** 1 where the picture opens the page. */
  level?: 1 | 2;
  /** Half a screen: where what comes next should already show. */
  short?: boolean;
  /**
   * Reaches up behind the header, which then stands on it in light words: add
   * the page to OPENS_ON_PICTURE (config/navigation.ts; a test compares them).
   */
  underHeader?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      className={cn(
        'dark ui-picture-section',
        short && 'ui-picture-section-short',
        underHeader && 'ui-picture-section-top',
      )}
    >
      <div className={cn('ui-picture', side === 'left' ? 'ui-picture-left' : 'ui-picture-right')}>
        <Image
          src={src}
          alt=""
          fill
          priority={level === 1}
          sizes="(max-width: 1023px) 130vw, 70vw"
          className="ui-picture-drift object-cover"
        />
      </div>
      <div className="ui-public-column relative">
        <div className={cn('lg:w-[36%]', side === 'left' && 'lg:ml-auto')}>
          <Heading level={level} className="ui-public-display-lg">
            {title}
          </Heading>
          {children}
        </div>
      </div>
    </section>
  );
}
