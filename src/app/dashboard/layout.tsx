import { auth } from '@/auth';
import { isSuperAdmin } from '@/lib/permissions';
import { getActiveTechnicianProfileId } from '@/lib/it-hilfe/technician';
import SiteShell from '@/components/layout/SiteShell';
import { DashboardMobileNav } from '@/components/dashboard/DashboardMobileNav';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  // Pass only serializable primitives across the server→client boundary. The
  // dashboard cards carry lucide icon *components* (functions), which RSC can't
  // serialize — so the client nav computes its own cards from these flags.
  // isTechnician derives from an active repairer profile (SSOT), so the mobile
  // nav shows/hides the technician cards consistently with the home page.
  const navUser = {
    role: session?.user?.role ?? null,
    isStaff: session?.user?.isStaff ?? false,
    isSuperAdmin: session?.user ? isSuperAdmin(session.user.email ?? '') : false,
    isTechnician: session?.user ? !!(await getActiveTechnicianProfileId(session.user.id)) : false,
  };

  return (
    // `.has-bottom-nav` wraps the whole shell, so everything anchored to the
    // bottom clears the tab bar.
    <div className="has-bottom-nav">
      <SiteShell leanChrome>
        <div className="pb-[var(--bottom-nav-clearance,0px)]">{children}</div>
        <DashboardMobileNav {...navUser} />
      </SiteShell>
    </div>
  );
}
