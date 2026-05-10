"use client";

import { Sidebar } from "./sidebar";
import { MobileTopbar } from "./mobile-topbar";
import { logoutAction } from "@/app/(auth)/actions";

export function PortalShell({
  tier,
  email,
  children,
}: {
  tier: "basis" | "premium" | null;
  email: string;
  children: React.ReactNode;
}) {
  async function handleLogout() {
    await logoutAction();
  }

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar tier={tier} email={email} onLogout={handleLogout} />
      <div className="flex-1 flex flex-col min-w-0">
        <MobileTopbar tier={tier} email={email} onLogout={handleLogout} />
        <main className="flex-1 p-6 md:p-10 lg:p-14">{children}</main>
      </div>
    </div>
  );
}
