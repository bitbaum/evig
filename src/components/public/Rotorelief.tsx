/**
 * Still rotorelief-style spiral for the empty shop. One spiral on the whole site.
 * Drawn here as concentric rings with a slow offset, not a copy of another work.
 */
export function Rotorelief() {
  const rings = [18, 32, 46, 60, 74, 88];
  return (
    <svg className="public-spiral" viewBox="0 0 200 200" aria-hidden="true">
      {rings.map((r, i) => (
        <circle
          key={r}
          cx={100 + (i % 2 === 0 ? 1.5 : -1.5)}
          cy={100 + (i % 2 === 0 ? -1 : 1)}
          r={r}
          fill="none"
          stroke="currentColor"
          strokeWidth={i === rings.length - 1 ? 0.8 : 0.55}
          opacity={0.18 + i * 0.08}
        />
      ))}
      <circle cx="100" cy="100" r="3.2" fill="currentColor" opacity="0.45" />
    </svg>
  );
}
