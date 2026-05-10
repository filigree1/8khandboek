import { Nav } from "@/components/marketing/nav";
import { Footer } from "@/components/marketing/footer";
import { LenisProvider } from "@/components/marketing/lenis-provider";

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <LenisProvider>
      <Nav />
      <main className="flex-1">{children}</main>
      <Footer />
    </LenisProvider>
  );
}
