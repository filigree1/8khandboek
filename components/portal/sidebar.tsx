"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  Wrench,
  NotebookPen,
  MessageCircle,
  User,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import type { ComponentType, SVGProps } from "react";

interface NavItem {
  href: string;
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
}

const baseItems: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/programma", label: "Programma", icon: BookOpen },
  { href: "/tools", label: "Tools", icon: Wrench },
  { href: "/reflecties", label: "Reflecties", icon: NotebookPen },
];

const premiumOnly: NavItem[] = [
  { href: "/sparring", label: "Sparring", icon: MessageCircle },
];

export function Sidebar({
  tier,
  email,
  onLogout,
}: {
  tier: "basis" | "premium" | null;
  email: string;
  onLogout: () => void;
}) {
  const pathname = usePathname();
  const items = [...baseItems, ...(tier === "premium" ? premiumOnly : [])];

  return (
    <aside className="hidden md:flex md:flex-col md:w-64 lg:w-72 shrink-0 border-r border-border bg-sidebar h-screen sticky top-0">
      <Link
        href="/dashboard"
        className="px-6 py-6 text-sm font-semibold tracking-tight"
      >
        €8K Handboek
      </Link>
      <nav className="px-3 py-2 flex-1 overflow-y-auto">
        <ul className="space-y-1">
          {items.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(item.href + "/");
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors",
                    active
                      ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                      : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
                  )}
                >
                  <Icon className="size-4" />
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="border-t border-border p-3 space-y-1">
        <Link
          href="/profiel"
          className={cn(
            "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm transition-colors",
            pathname === "/profiel"
              ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
              : "text-muted-foreground hover:bg-sidebar-accent/60",
          )}
        >
          <User className="size-4" />
          <span className="truncate">{email}</span>
        </Link>
        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-md text-sm text-muted-foreground hover:bg-sidebar-accent/60 transition-colors"
        >
          <LogOut className="size-4" />
          Uitloggen
        </button>
      </div>
    </aside>
  );
}
