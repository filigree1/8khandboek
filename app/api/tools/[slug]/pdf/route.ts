import { NextResponse } from "next/server";
import { renderToBuffer } from "@react-pdf/renderer";
import { getProfile } from "@/lib/supabase/profile";
import {
  WaardeberekeningPdf,
  PaulianaPdf,
  AansprakelijkheidPdf,
} from "@/lib/tools/pdf/documents";
import type { WaardeInputs } from "@/lib/tools/waardeberekening";
import type { PaulianaInputs } from "@/lib/tools/pauliana";
import type { AansprakelijkheidInputs } from "@/lib/tools/aansprakelijkheid";

export const runtime = "nodejs";

/**
 * Server-side PDF-export voor de tools. POST met { inputs } in de body —
 * de calc-engine recomputeert server-side (single source of truth), de
 * react-pdf Document wordt naar een buffer gerenderd en als download
 * teruggegeven. Bestandsnaam: tool-{slug}-{datum}.pdf.
 */

const SUPPORTED = new Set([
  "waardeberekening",
  "pauliana-scanner",
  "aansprakelijkheid-check",
]);

function buildDocument(slug: string, inputs: unknown) {
  switch (slug) {
    case "waardeberekening":
      return WaardeberekeningPdf({ inputs: inputs as WaardeInputs });
    case "pauliana-scanner":
      return PaulianaPdf({ inputs: inputs as PaulianaInputs });
    case "aansprakelijkheid-check":
      return AansprakelijkheidPdf({
        inputs: inputs as AansprakelijkheidInputs,
      });
    default:
      return null;
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  if (!SUPPORTED.has(slug)) {
    return NextResponse.json({ error: "unknown_tool" }, { status: 404 });
  }

  // Auth — geen redirect (dit is een route handler), gewoon 401.
  const ctx = await getProfile();
  if (!ctx) {
    return NextResponse.json({ error: "not_authenticated" }, { status: 401 });
  }

  let inputs: unknown;
  try {
    const body = await request.json();
    inputs = body?.inputs;
  } catch {
    return NextResponse.json({ error: "invalid_body" }, { status: 400 });
  }
  if (!inputs || typeof inputs !== "object") {
    return NextResponse.json({ error: "missing_inputs" }, { status: 400 });
  }

  let buffer: Buffer;
  try {
    const doc = buildDocument(slug, inputs);
    if (!doc) {
      return NextResponse.json({ error: "unknown_tool" }, { status: 404 });
    }
    buffer = await renderToBuffer(doc);
  } catch (err) {
    console.error("[tools.pdf] render failed", { slug, err });
    return NextResponse.json({ error: "render_failed" }, { status: 500 });
  }

  const date = new Date().toISOString().slice(0, 10);
  const filename = `tool-${slug}-${date}.pdf`;

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
