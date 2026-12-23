// force-dynamic: prevents static pre-rendering which crashes on next-auth v5 beta + webpack
// due to React-null circular dep in SSR bundle during parallel static generation workers.
export const dynamic = 'force-dynamic';

import MarketplacePageClient from './MarketplacePageClient';
import { MissionStrip } from '@/components/commerce/MissionStrip';

export default function MarketplacePage() {
  // The devices come first; why buying one matters closes the page.
  return (
    <>
      <MarketplacePageClient />
      <MissionStrip />
    </>
  );
}
