import { requireAuth } from "@/lib/supabase/profile";
import { PortalShell } from "@/components/portal/portal-shell";
import { checkQuota } from "@/lib/chatbot/quota";

export default async function PortalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, profile } = await requireAuth();
  const q = checkQuota(profile);
  return (
    <PortalShell
      tier={profile.tier}
      email={user.email}
      quota={{
        lifetimeRemaining: q.lifetimeRemaining,
        dailyRemaining: q.dailyRemaining,
        dailyCap: q.dailyCap,
        totalLimit: q.totalLimit,
      }}
    >
      {children}
    </PortalShell>
  );
}
