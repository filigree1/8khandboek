import { requireAdmin } from "@/lib/supabase/admin";
import { auditLegalFactors, type LegalSlot } from "@/lib/admin/legal-audit";
import { AdminPageHeader, AdminStat, AdminNotice } from "@/components/admin/ui";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Admin · Legal-review",
  robots: { index: false, follow: false },
};

/**
 * Legal-review tracker: laat per juridisch tekst-slot in
 * content/legal-factors/*.json zien of het nog op [LEGAL_PLACEHOLDER] staat,
 * met de content-brief erbij. Dit is het werk dat vóór launch af moet.
 *
 * AFWIJKING: de brief vroeg ook een "mark as reviewed"-knop (timestamp +
 * reviewer). Dat vereist een DB-tabel die nog niet bestaat — uitgesteld,
 * zie docs/ralph/questions.md. Deze pagina is read-only audit.
 */

export default async function AdminLegalReviewPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await requireAdmin();
  const params = await searchParams;
  const statusFilter = params.status?.trim() || "";

  const audit = auditLegalFactors();
  let slots = audit.slots;
  if (statusFilter === "placeholder" || statusFilter === "ingevuld") {
    slots = slots.filter((s) => s.status === statusFilter);
  }

  // Groepeer per bestand voor de weergave.
  const byFile = new Map<string, LegalSlot[]>();
  for (const s of slots) {
    const list = byFile.get(s.file) ?? [];
    list.push(s);
    byFile.set(s.file, list);
  }

  return (
    <main className="container mx-auto max-w-4xl py-10 px-4">
      <AdminPageHeader
        title="Legal-review"
        description="Status van alle juridische tekst-slots in content/legal-factors/*.json. Elk slot dat nog op [LEGAL_PLACEHOLDER] staat blokkeert de launch."
      />

      <section className="grid sm:grid-cols-3 gap-4">
        <AdminStat label="Totaal slots" value={String(audit.total)} />
        <AdminStat
          label="Nog te vullen"
          value={String(audit.pending)}
          sub="placeholder"
          tone={audit.pending > 0 ? "default" : "muted"}
        />
        <AdminStat label="Ingevuld" value={String(audit.done)} />
      </section>

      <nav className="mt-6 flex flex-wrap gap-2 text-sm">
        <FilterLink current={statusFilter} value="" label="Alle" />
        <FilterLink
          current={statusFilter}
          value="placeholder"
          label="Nog te vullen"
        />
        <FilterLink
          current={statusFilter}
          value="ingevuld"
          label="Ingevuld"
        />
      </nav>

      <div className="mt-6 space-y-8">
        {[...byFile.entries()].map(([file, fileSlots]) => (
          <section key={file}>
            <h2 className="text-sm font-semibold tracking-display mb-3">
              <code>content/legal-factors/{file}</code>{" "}
              <span className="text-muted-foreground font-normal">
                ({fileSlots.length})
              </span>
            </h2>
            <ul className="space-y-3">
              {fileSlots.map((s, i) => (
                <li
                  key={`${s.path}-${s.field}-${i}`}
                  className="rounded-2xl border border-border bg-card p-5"
                >
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div>
                      <p className="font-medium">{s.label}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {s.path || "(root)"} · veld <code>{s.field}</code>
                      </p>
                    </div>
                    <SlotBadge status={s.status} />
                  </div>
                  <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                    {s.contentBrief}
                  </p>
                  {(s.suggestedLength || s.suggestedTone) && (
                    <p className="mt-2 text-xs text-muted-foreground">
                      {s.suggestedLength && (
                        <>Lengte: {s.suggestedLength}</>
                      )}
                      {s.suggestedLength && s.suggestedTone && " · "}
                      {s.suggestedTone && <>Toon: {s.suggestedTone}</>}
                    </p>
                  )}
                  <p className="mt-3 text-xs text-muted-foreground">
                    Laatst beoordeeld:{" "}
                    <span className="italic">nooit</span> · Reviewer:{" "}
                    <span className="italic">—</span>
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ))}
        {slots.length === 0 && (
          <p className="text-sm text-muted-foreground italic">
            Geen slots voor dit filter.
          </p>
        )}
      </div>

      <div className="mt-8">
        <AdminNotice>
          Read-only audit. De &quot;markeer als beoordeeld&quot;-actie
          (timestamp + reviewer) uit de brief vereist een DB-tabel die er nog
          niet is — uitgesteld, zie <code>docs/ralph/questions.md</code>. De{" "}
          <code>[LEGAL_PLACEHOLDER]</code>-comments in <code>.tsx</code>-code
          staan los in <code>docs/ralph/legal-placeholders-needed.md</code>.
        </AdminNotice>
      </div>
    </main>
  );
}

function SlotBadge({ status }: { status: LegalSlot["status"] }) {
  const isPending = status === "placeholder";
  return (
    <span
      className={`inline-block px-2.5 py-0.5 rounded-full text-xs border ${
        isPending
          ? "bg-amber-500/10 text-amber-700 border-amber-500/30"
          : "bg-green-600/10 text-green-700 border-green-600/30"
      }`}
    >
      {isPending ? "Nog te vullen" : "Ingevuld"}
    </span>
  );
}

function FilterLink({
  current,
  value,
  label,
}: {
  current: string;
  value: string;
  label: string;
}) {
  const active = current === value;
  const href = value
    ? `/admin/legal-review?status=${value}`
    : "/admin/legal-review";
  return (
    <a
      href={href}
      className={`px-3 py-1 rounded-full border ${
        active
          ? "bg-primary text-primary-foreground border-primary"
          : "border-border hover:bg-muted"
      }`}
    >
      {label}
    </a>
  );
}
