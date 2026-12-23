import { EVIG_MARK } from '@/config/brand';

/** The bare evig mark in the current text colour, e.g. where a picture is missing. */
export function EvigMark({ className }: { className?: string }) {
  return (
    <svg viewBox={EVIG_MARK.viewBox} className={className} fill="none" aria-hidden="true">
      <g transform={EVIG_MARK.loopTransform}>
        <path
          d={EVIG_MARK.loopPath}
          stroke="currentColor"
          strokeWidth={EVIG_MARK.strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
      <path d={EVIG_MARK.sparkPath} fill="currentColor" />
    </svg>
  );
}
