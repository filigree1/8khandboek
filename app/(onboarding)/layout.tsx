import Link from "next/link";
import { requireAuthRaw } from "@/lib/supabase/profile";

export default async function OnboardingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Auth needed but skip onboarding-completion redirect (we are at /onboarding).
  await requireAuthRaw();
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <header className="px-6 py-6 md:px-8 md:py-8">
        <Link href="/dashboard" className="text-sm font-semibold tracking-tight">
          €8K Handboek
        </Link>
      </header>
      <main id="main" className="flex-1 px-6 py-8 md:py-16">
        <div className="max-w-2xl mx-auto w-full">{children}</div>
      </main>
    </div>
  );
}
