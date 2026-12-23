/**
 * Faint zigzag floor under the home hero. One floor variation on the whole site.
 * Drawn here, not copied from another mark.
 */
export function ZigzagFloor() {
  return (
    <svg
      className="public-zigzag"
      viewBox="0 0 1440 220"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <pattern id="evig-zigzag" width="48" height="28" patternUnits="userSpaceOnUse">
          <path
            d="M0 20 L12 8 L24 20 L36 8 L48 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.1"
          />
        </pattern>
      </defs>
      <rect width="1440" height="220" fill="url(#evig-zigzag)" />
    </svg>
  );
}
