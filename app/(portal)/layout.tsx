import { requireAuth } from "@/lib/supabase/profile";
import { PortalShell } from "@/components/portal/portal-shell";

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, profile } = await requireAuth();
  return (
    <PortalShell tier={profile.tier} email={user.email}>
      {children}
    </PortalShell>
  );
}
