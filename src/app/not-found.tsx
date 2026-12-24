import NotFoundView from '@/components/layout/NotFoundView';
import SiteShell from '@/components/layout/SiteShell';

export const dynamic = 'force-dynamic';

/** Unknown addresses outside the localised pages. */
export default function NotFound() {
  return (
    <SiteShell>
      <NotFoundView />
    </SiteShell>
  );
}
