'use client';

import { useState } from 'react';
import Image from 'next/image';
import {
  Box,
  Cable,
  Cpu,
  Laptop,
  Monitor,
  PcCase,
  Printer,
  Router,
  Smartphone,
  Tablet,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';

/** Drawn in place of a photo: what kind of thing it is. */
const DRAWINGS: Record<string, LucideIcon> = {
  '10': Laptop,
  '20': PcCase,
  '30': Monitor,
  '40': Tablet,
  '50': Smartphone,
  '60': Printer,
  '70': Cpu,
  '80': Cable,
  '90': Router,
};

interface ListingImageProps {
  src: string | null | undefined;
  alt: string;
  className?: string;
  /** The listing's category, for the drawing when there is no photo. */
  category?: string;
  fallbackIconSize?: string;
}

/**
 * Image component with graceful fallback for marketplace listings. The whole
 * device is shown, on one light tile, so photos from anywhere sit together.
 * Shows a drawing of the kind of device when:
 * - src is null/undefined/empty (no image provided)
 * - image fails to load (broken URL, 404, network error)
 */
export function ListingImage({
  src,
  alt,
  className = 'object-contain p-[8%] mix-blend-multiply',
  category = '',
  fallbackIconSize = 'w-12 h-12',
}: ListingImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    const Drawing = DRAWINGS[category] ?? Box;
    return (
      <div className="flex h-full w-full items-center justify-center bg-surface-raised">
        <Drawing
          className={cn('text-text-muted', fallbackIconSize)}
          strokeWidth={0.75}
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
