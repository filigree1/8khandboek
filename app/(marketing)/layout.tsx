import { Nav } from "@/components/marketing/nav";
import { Footer } from "@/components/marketing/footer";
import { LenisProvider } from "@/components/marketing/lenis-provider";
import { Cursor } from "@/components/marketing/cursor";

export default function MarketingLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <LenisProvider>
      <Cursor />
      <Nav />
      <main id="main" className="flex-1">{children}</main>
      <Footer />
    </LenisProvider>
  );
}
