import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground px-6 py-20 text-center">
      <p className="text-eyebrow text-muted-foreground">404</p>
      <h1 className="mt-3 text-4xl md:text-6xl font-semibold tracking-display">
        Pagina niet gevonden
      </h1>
      <p className="mt-4 text-muted-foreground max-w-md">
        De pagina die je zoekt bestaat niet of is verplaatst. Misschien helpt
        één van deze verder:
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center px-6 py-3 rounded-full bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition"
        >
          Naar de hoofdpagina
        </Link>
        <Link
          href="/handboek"
          className="inline-flex items-center px-6 py-3 rounded-full border border-border hover:bg-accent transition"
        >
          Het handboek
        </Link>
      </div>
    </div>
  );
}
