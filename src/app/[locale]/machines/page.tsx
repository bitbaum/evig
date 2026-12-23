// Same page as /marketplace. Browsers cached a permanent redirect from there to here
// on 2026-12-23, so this address must render it, not redirect back (a loop).
export const dynamic = 'force-dynamic';

export { generateMetadata } from '../marketplace/layout';
export { default } from '../marketplace/page';
