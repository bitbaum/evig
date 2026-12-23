import Image from 'next/image';

interface ImageSlotProps {
  src?: string | null;
  alt: string;
  label: string;
  className?: string;
}

/**
 * Full-bleed or card image slot. Real listing photos render when present.
 * Otherwise a typographic fallback — no stock, no render, no borrowed asset.
 */
export function ImageSlot({ src, alt, label, className = '' }: ImageSlotProps) {
  return (
    <div className={`public-image-slot ${className}`}>
      {src ? (
        <Image
          src={src}
          alt={alt}
          fill
          className="object-cover"
          sizes="(max-width: 768px) 100vw, 50vw"
        />
      ) : (
        <div className="public-image-fallback">
          <span>{label}</span>
        </div>
      )}
    </div>
  );
}
