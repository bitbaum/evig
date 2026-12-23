import { cn } from '@/lib/utils';

/**
 * Section — page-section primitive with vertical rhythm SSOT.
 *
 * Pages should never hardcode `py-12 sm:py-16 ...` for sections. Use
 * <Section> so spacing stays consistent and a future tweak is one edit.
 *
 * Densities (x.ai-inspired — generous by default):
 *   compact = py-12 sm:py-16          (admin, dense content)
 *   default = py-16 sm:py-20 lg:py-24 (most public sections)
 *   spacious = py-20 sm:py-28 lg:py-36 (hero-adjacent, feature reveals)
 *
 * Tones (driven by CSS vars — auto-dark):
 *   canvas   = transparent; shows the page canvas (--surface-page). DEFAULT —
 *              most sections sit directly on the page and must not repaint it.
 *   surface  = solid base (--surface-base, #fff light) — an explicit card-like band
 *   tinted   = raised surface (slight contrast between sections)
 *   inverse  = brand band for emphasis (CTAs)
 */

type Density = 'compact' | 'default' | 'spacious';
type Tone = 'canvas' | 'surface' | 'tinted' | 'inverse';

interface SectionProps extends React.HTMLAttributes<HTMLElement> {
  density?: Density;
  tone?: Tone;
  /** Full-bleed background, content stays in max-w-7xl container. Default true. */
  contained?: boolean;
}

const densityClass: Record<Density, string> = {
  compact: 'py-12 sm:py-16',
  default: 'py-16 sm:py-20 lg:py-24',
  spacious: 'py-20 sm:py-28 lg:py-36',
};

const toneClass: Record<Tone, string> = {
  canvas: '', // transparent — keeps the page canvas (--surface-page)
  surface: 'bg-surface-inset',
  tinted: 'bg-surface-inset',
  inverse: 'bg-action text-action-text',
};

export function Section({
  density = 'default',
  tone = 'canvas',
  contained = true,
  className,
  children,
  ...rest
}: SectionProps) {
  return (
    <section className={cn(densityClass[density], toneClass[tone], className)} {...rest}>
      {contained ? <div className="ui-public-column">{children}</div> : children}
    </section>
  );
}
