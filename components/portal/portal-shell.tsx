"use client";

import { Sidebar } from "./sidebar";
import { MobileTopbar } from "./mobile-topbar";
import { ChatWidget } from "./chat-widget";
import { logoutAction } from "@/app/(auth)/actions";

interface QuotaInfo {
  lifetimeRemaining: number;
  dailyRemaining: number;
  dailyCap: number;
  totalLimit: number;
}

export function PortalShell({
  tier,
  email,
  quota,
  children,
}: {
  tier: "basis" | "premium" | null;
  email: string;
  quota: QuotaInfo;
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
        <main id="main" className="flex-1 p-6 md:p-10 lg:p-14">{children}</main>
      </div>
      <ChatWidget initialQuota={quota} />
    </div>
  );
}
