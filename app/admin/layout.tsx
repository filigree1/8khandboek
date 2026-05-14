import Link from "next/link";

/**
 * Admin-chrome: gedeelde navigatie boven alle /admin/* pagina's.
 *
 * Géén auth-guard hier — elke admin-page roept zelf `requireAdmin()` aan
 * (dat is ook de enige plek waar de service-role client vandaan komt). De
 * layout levert puur de navigatie.
 */

const NAV: { href: string; label: string }[] = [
  { href: "/admin/dashboard", label: "Dashboard" },
  { href: "/admin/users", label: "Gebruikers" },
  { href: "/admin/tools-usage", label: "Tool-gebruik" },
  { href: "/admin/feedback", label: "Feedback" },
  { href: "/admin/legal-review", label: "Legal-review" },
  { href: "/admin/email-preview", label: "Email-preview" },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="container mx-auto max-w-5xl px-4 py-3 flex items-center gap-4 flex-wrap">
          <Link
            href="/admin/dashboard"
            className="text-sm font-semibold tracking-display"
          >
            Admin
          </Link>
          <nav className="flex items-center gap-1 flex-wrap text-sm">
            {NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="px-3 py-1.5 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <Link
            href="/dashboard"
            className="ml-auto text-xs text-muted-foreground hover:text-foreground"
          >
            ← Naar de portal
          </Link>
        </div>
      </header>
      {children}
    </div>
  );
}
