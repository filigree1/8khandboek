import { Page, View, Text, StyleSheet } from "@react-pdf/renderer";
import type { ReactNode } from "react";

/**
 * Gedeelde PDF-theming voor tool-exports. Gebruikt react-pdf's ingebouwde
 * Helvetica — Inter-registratie vereist remote .ttf-fetch op render-tijd
 * (latency + failure-point); de branding zit in het donkere headerblok,
 * de kleur-tokens en de footer, niet in de typeface. Zie questions.md #10.
 */

export const PDF_COLORS = {
  dark: "#1A1A1F",
  cream: "#F8F7F4",
  amber: "#C2410C",
  textOnDark: "#F8F7F4",
  textOnCream: "#1A1A1F",
  muted: "#6B6B70",
  border: "#DDD9D2",
  cardBg: "#FFFFFF",
} as const;

export const pdfStyles = StyleSheet.create({
  page: {
    backgroundColor: PDF_COLORS.cream,
    color: PDF_COLORS.textOnCream,
    fontSize: 10,
    fontFamily: "Helvetica",
    paddingBottom: 56,
  },
  header: {
    backgroundColor: PDF_COLORS.dark,
    color: PDF_COLORS.textOnDark,
    paddingHorizontal: 40,
    paddingVertical: 28,
  },
  brand: {
    fontSize: 9,
    letterSpacing: 1,
    textTransform: "uppercase",
    color: PDF_COLORS.amber,
    fontFamily: "Helvetica-Bold",
  },
  title: {
    fontSize: 20,
    marginTop: 8,
    fontFamily: "Helvetica-Bold",
  },
  subtitle: {
    fontSize: 10,
    marginTop: 4,
    color: "#B8B5B0",
  },
  body: {
    paddingHorizontal: 40,
    paddingTop: 24,
  },
  sectionTitle: {
    fontSize: 12,
    fontFamily: "Helvetica-Bold",
    marginBottom: 8,
    marginTop: 18,
  },
  sectionIntro: {
    fontSize: 9,
    color: PDF_COLORS.muted,
    marginBottom: 10,
    lineHeight: 1.5,
  },
  card: {
    backgroundColor: PDF_COLORS.cardBg,
    border: `1 solid ${PDF_COLORS.border}`,
    borderRadius: 6,
    padding: 12,
    marginBottom: 8,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 4,
  },
  rowLabel: { color: PDF_COLORS.muted },
  rowValue: { fontFamily: "Helvetica-Bold" },
  tableHeader: {
    flexDirection: "row",
    borderBottom: `1 solid ${PDF_COLORS.border}`,
    paddingBottom: 4,
    marginBottom: 4,
  },
  tableHeaderCell: {
    fontSize: 8,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    color: PDF_COLORS.muted,
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 4,
    borderBottom: `0.5 solid ${PDF_COLORS.border}`,
  },
  factorTitle: {
    fontSize: 10,
    fontFamily: "Helvetica-Bold",
  },
  factorValue: {
    fontSize: 9,
    color: PDF_COLORS.amber,
    marginTop: 2,
  },
  factorContext: {
    fontSize: 9,
    color: PDF_COLORS.muted,
    marginTop: 3,
    lineHeight: 1.5,
  },
  factorContextPlaceholder: {
    fontSize: 9,
    color: PDF_COLORS.muted,
    marginTop: 3,
    fontStyle: "italic",
  },
  disclaimer: {
    marginTop: 18,
    padding: 12,
    backgroundColor: "#F0EDE6",
    border: `1 solid ${PDF_COLORS.border}`,
    borderRadius: 6,
  },
  disclaimerLabel: {
    fontSize: 8,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    color: PDF_COLORS.muted,
    marginBottom: 4,
  },
  disclaimerBody: {
    fontSize: 9,
    color: PDF_COLORS.muted,
    lineHeight: 1.5,
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 40,
    paddingVertical: 16,
    flexDirection: "row",
    justifyContent: "space-between",
    borderTop: `1 solid ${PDF_COLORS.border}`,
    fontSize: 8,
    color: PDF_COLORS.muted,
  },
});

/** Formatteert een ISO-datum als nl-NL leesbare datum. */
export function formatPdfDate(iso = new Date().toISOString()): string {
  return new Date(iso).toLocaleDateString("nl-NL", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function formatPdfEur(n: number): string {
  return new Intl.NumberFormat("nl-NL", {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(Math.round(n));
}

/**
 * Gedeelde pagina-shell: donker headerblok met merk + titel, body-slot,
 * en een vaste footer op elke pagina.
 */
export function PdfShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <Page size="A4" style={pdfStyles.page}>
      <View style={pdfStyles.header}>
        <Text style={pdfStyles.brand}>Het €8K Handboek</Text>
        <Text style={pdfStyles.title}>{title}</Text>
        {subtitle ? <Text style={pdfStyles.subtitle}>{subtitle}</Text> : null}
      </View>
      <View style={pdfStyles.body}>{children}</View>
      <View style={pdfStyles.footer} fixed>
        <Text>Het €8K Handboek</Text>
        <Text>{formatPdfDate()}</Text>
      </View>
    </Page>
  );
}
