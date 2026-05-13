import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <header className="px-6 py-6 md:px-8 md:py-8">
        <Link
          href="/"
          className="text-sm font-semibold tracking-tight hover:text-primary transition-colors"
        >
          €8K Handboek
        </Link>
      </header>
      <main id="main" className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">{children}</div>
      </main>
      <footer className="px-6 py-8 text-center text-xs text-muted-foreground">
        <Link href="/privacy" className="hover:text-foreground mx-2">
          Privacy
        </Link>
        <Link href="/voorwaarden" className="hover:text-foreground mx-2">
          Voorwaarden
        </Link>
        <Link href="/contact" className="hover:text-foreground mx-2">
          Contact
        </Link>
      </footer>
    </div>
  );
}
