"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, LogOut, User } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/programma", label: "Programma" },
  { href: "/tools", label: "Tools" },
  { href: "/reflecties", label: "Reflecties" },
];

export function MobileTopbar({
  tier,
  email,
  onLogout,
}: {
  tier: "basis" | "premium" | null;
  email: string;
  onLogout: () => void;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const all = tier === "premium" ? [...items, { href: "/sparring", label: "Sparring" }] : items;

  return (
    <div className="md:hidden sticky top-0 z-40 border-b border-border bg-background">
      <div className="flex items-center justify-between px-4 py-3">
        <Link href="/dashboard" className="text-sm font-semibold tracking-tight">
          €8K Handboek
        </Link>
        <button
          type="button"
          aria-label={open ? "Sluit menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
          className="p-2"
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
      {open && (
        <nav className="border-t border-border px-4 py-4 space-y-1">
          {all.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className={cn(
                "block px-3 py-2 rounded-md text-sm",
                pathname === item.href || pathname.startsWith(item.href + "/")
                  ? "bg-accent text-foreground font-medium"
                  : "text-muted-foreground hover:bg-accent/60",
              )}
            >
              {item.label}
            </Link>
          ))}
          <hr className="my-3 border-border" />
          <Link
            href="/profiel"
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 px-3 py-2 rounded-md text-sm text-muted-foreground hover:bg-accent/60"
          >
            <User size={16} /> {email}
          </Link>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              onLogout();
            }}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm text-muted-foreground hover:bg-accent/60"
          >
            <LogOut size={16} /> Uitloggen
          </button>
        </nav>
      )}
    </div>
  );
}
