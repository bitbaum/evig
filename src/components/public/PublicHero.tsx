import { Link } from '@/i18n/navigation';
import { ZigzagFloor } from './ZigzagFloor';

interface PublicHeroProps {
  eyebrow?: string;
  title: string;
  lede?: string;
  ctaHref: string;
  ctaLabel: string;
  floor?: boolean;
}

export function PublicHero({
  eyebrow,
  title,
  lede,
  ctaHref,
  ctaLabel,
  floor = false,
}: PublicHeroProps) {
  return (
    <section className="public-hero">
      {floor ? <ZigzagFloor /> : null}
      <div className="public-hero-inner">
        {eyebrow ? <p className="public-eyebrow">{eyebrow}</p> : null}
        <h1 className="public-display">{title}</h1>
        {lede ? <p className="public-lede">{lede}</p> : null}
        {ctaHref.startsWith('mailto:') || ctaHref.startsWith('http') ? (
          <a href={ctaHref} className="public-cta">
            {ctaLabel}
          </a>
        ) : (
          <Link href={ctaHref} className="public-cta">
            {ctaLabel}
          </Link>
        )}
      </div>
    </section>
  );
}
