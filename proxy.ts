import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function proxy(request: NextRequest) {
  // Supabase env not configured yet (FASE 0/1) — skip auth refresh.
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL) {
    return NextResponse.next();
  }
  return updateSession(request);
}

export const config = {
  matcher: [
    // Skip Next.js internals, static files, and api/stripe/webhook (raw body).
    "/((?!_next/static|_next/image|favicon.ico|api/stripe/webhook|assets|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
