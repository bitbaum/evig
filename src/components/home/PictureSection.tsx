import Image from 'next/image';
import type { ReactNode } from 'react';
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
  children,
}: {
  src: string;
  /** Where the picture stands on a wide screen. */
  side: 'left' | 'right';
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="dark ui-picture-section">
      <div className={cn('ui-picture', side === 'left' ? 'ui-picture-left' : 'ui-picture-right')}>
        <Image
          src={src}
          alt=""
          fill
          sizes="(max-width: 1023px) 130vw, 70vw"
          className="ui-picture-drift object-cover"
        />
      </div>
      <div className="ui-public-column relative">
        <div className={cn('lg:w-[36%]', side === 'left' && 'lg:ml-auto')}>
          <h2 className="ui-public-display-lg">{title}</h2>
          {children}
        </div>
      </div>
    </section>
  );
}
