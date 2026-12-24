import { DEFAULT_PROVIDER_SLUG, isProviderAvailable } from '@/config/payment-providers';
import { CartPageClient } from './CartPageClient';

// Read when somebody opens the page: the payment keys live on the server, not in the build.
export const dynamic = 'force-dynamic';

export default function CartPage() {
  return <CartPageClient onlinePayment={isProviderAvailable(DEFAULT_PROVIDER_SLUG)} />;
}
