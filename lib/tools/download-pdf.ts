/**
 * Client-side helper: vraagt de server-side PDF op voor een tool en triggert
 * de browser-download. Geen "use server" — dit draait in de browser
 * (gebruikt fetch + document + URL.createObjectURL).
 */
export async function downloadToolPdf(
  slug: string,
  inputs: unknown,
): Promise<{ ok: boolean; error?: string }> {
  let res: Response;
  try {
    res = await fetch(`/api/tools/${slug}/pdf`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ inputs }),
    });
  } catch {
    return { ok: false, error: "network" };
  }
  if (!res.ok) {
    return { ok: false, error: `status_${res.status}` };
  }

  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const date = new Date().toISOString().slice(0, 10);
  const a = document.createElement("a");
  a.href = url;
  a.download = `tool-${slug}-${date}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  return { ok: true };
}
