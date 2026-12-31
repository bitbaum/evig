/**
 * Next.js instrumentation entry — runs once per server process at startup.
 *
 * Rebuilds the listings search index (see register), and wires Sentry
 * conditionally. For Sentry the DSN is the *only* gate:
 *   - SENTRY_DSN unset / empty → Sentry SDK is never loaded, zero overhead
 *   - SENTRY_DSN set           → Sentry initializes for the runtime
 *     (Node server, edge, or browser — Next.js calls register() once per)
 *
 * To enable in production:
 *   1. Create a project at https://sentry.io
 *   2. Add `SENTRY_DSN=https://...@sentry.io/...` to the box's `.env` (/opt/revampit/app/.env)
 *   3. (Optional, for sourcemap upload + tunneling) install the build-time
 *      wrapper later: https://docs.sentry.io/platforms/javascript/guides/nextjs/
 *
 * Until DSN is set, the Sentry half of this file is inert. Safe to commit.
 */

export async function register() {
  // A deploy is the reindex: every start writes the listings index again from
  // the database, so nothing an older release indexed stays in it. Not awaited
  // (the server must not wait for it) and never during `next build`.
  if (
    process.env.NEXT_RUNTIME === 'nodejs' &&
    process.env.NEXT_PHASE !== 'phase-production-build' &&
    process.env.NODE_ENV === 'production'
  ) {
    void import('./lib/search/reindex-listings')
      .then((m) => m.rebuildListingsIndex())
      .catch(() => undefined);
  }

  if (!process.env.SENTRY_DSN) return;

  if (process.env.NEXT_RUNTIME === 'nodejs') {
    await import('./sentry.server.config');
  }
  if (process.env.NEXT_RUNTIME === 'edge') {
    await import('./sentry.edge.config');
  }
}
