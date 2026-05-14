/**
 * Gedeelde presentatie-componenten voor de /admin/* pagina's. Server-safe
 * (geen "use client") — puur opmaak.
 */

export function AdminPageHeader({
  title,
  description,
}: {
  title: string;
  description?: string;
}) {
  return (
    <header className="mb-8">
      <p className="text-eyebrow text-primary mb-1">Admin</p>
      <h1 className="text-3xl font-semibold tracking-display">{title}</h1>
      {description && (
        <p className="text-sm text-muted-foreground mt-2 max-w-2xl">
          {description}
        </p>
      )}
    </header>
  );
}

export function AdminStat({
  label,
  value,
  sub,
  tone = "default",
}: {
  label: string;
  value: string;
  sub?: string;
  tone?: "default" | "muted";
}) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <p className="text-eyebrow text-muted-foreground">{label}</p>
      <p
        className={`mt-2 text-3xl font-semibold tracking-display ${
          tone === "muted" ? "text-muted-foreground" : ""
        }`}
      >
        {value}
      </p>
      {sub && <p className="mt-1 text-xs text-muted-foreground">{sub}</p>}
    </div>
  );
}

/** Inline waarschuwing voor metrics die (nog) niet uit de DB komen. */
export function AdminNotice({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-lg border border-dashed border-border bg-muted/40 px-4 py-3 text-xs text-muted-foreground">
      {children}
    </p>
  );
}

/** Formatteert centen naar een euro-bedrag (nl-NL). */
export function formatEur(cents: number): string {
  return new Intl.NumberFormat("nl-NL", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(Math.round(cents / 100));
}

/** Formatteert een ISO-timestamp naar een korte nl-NL datum/tijd. */
export function formatDateTime(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("nl-NL", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export function formatDate(iso: string | null): string {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("nl-NL", { dateStyle: "medium" });
}
