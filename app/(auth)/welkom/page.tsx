import Link from "next/link";
import { redirect } from "next/navigation";
import { getStripe } from "@/lib/stripe/server";
import { TIERS } from "@/lib/config";
import { WelkomForm } from "./welkom-form";

export const metadata = { title: "Welkom" };

export default async function WelkomPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id } = await searchParams;
  if (!session_id) redirect("/");

  const stripe = getStripe();
  const session = await stripe.checkout.sessions.retrieve(session_id);

  if (session.payment_status !== "paid") {
    return (
      <div>
        <h1 className="text-3xl font-semibold tracking-display">
          We konden je betaling niet vinden
        </h1>
        <p className="mt-4 text-muted-foreground">
          Probeer het opnieuw of mail{" "}
          <a href="mailto:andre@8khandboek.nl" className="underline">
            andre@8khandboek.nl
          </a>
          .
        </p>
        <Link
          href="/pricing"
          className="mt-6 inline-flex items-center px-6 py-3 rounded-full bg-primary text-primary-foreground"
        >
          Terug naar pricing
        </Link>
      </div>
    );
  }

  const email = session.customer_details?.email || session.customer_email || "";
  const productKey = session.metadata?.product_key as string | undefined;
  const tier: "basis" | "premium" =
    productKey === "tier_premium" ? "premium" : "basis";
  const tierName = TIERS[tier].name;

  return (
    <div>
      <p className="text-eyebrow text-primary mb-3">Aankoop bevestigd</p>
      <h1 className="text-3xl md:text-4xl font-semibold tracking-display">
        Welkom bij Het €8K Handboek
      </h1>
      <p className="mt-3 text-muted-foreground">
        Je hebt toegang tot {tierName}. Maak nu je account aan om door te gaan.
      </p>
      <WelkomForm email={email} sessionId={session_id} />
      <p className="mt-6 text-xs text-muted-foreground">
        Bij het aanmaken van je account ga je akkoord met onze{" "}
        <Link href="/voorwaarden" className="underline">
          voorwaarden
        </Link>{" "}
        en{" "}
        <Link href="/privacy" className="underline">
          privacyverklaring
        </Link>
        .
      </p>
    </div>
  );
}
