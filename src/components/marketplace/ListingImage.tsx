'use client';

import { useState } from 'react';
import Image from 'next/image';
import { ImageIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ListingImageProps {
  src: string | null | undefined;
  alt: string;
  className?: string;
  fallbackIconSize?: string;
}

/**
 * Image component with graceful fallback for marketplace listings. The whole
 * device is shown, on one light tile, so photos from anywhere sit together.
 * Shows a Package icon placeholder when:
 * - src is null/undefined/empty (no image provided)
 * - image fails to load (broken URL, 404, network error)
 */
export function ListingImage({
  src,
  alt,
  className = 'object-contain p-[8%] mix-blend-multiply',
  fallbackIconSize = 'w-12 h-12',
}: ListingImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-surface-raised">
        <ImageIcon
          className={cn('text-text-muted', fallbackIconSize)}
          strokeWidth={1}
          aria-hidden="true"
        />
      </div>
    );
  }

  return (
    <div className="relative h-full w-full bg-surface-product">
      <Image
        src={src}
        alt={alt}
        className={className}
        fill
        sizes="(max-width: 768px) 100vw, 400px"
        onError={() => setHasError(true)}
      />
    </div>
  );
}
