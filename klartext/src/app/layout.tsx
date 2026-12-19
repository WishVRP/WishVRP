import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { EnFooter, EnHeader } from "@/components/layout/en";
import { Track } from "@/components/track";
import { JsonLd } from "@/components/json-ld";
import { organizationSchema, websiteSchema } from "@/lib/schema";
import { siteUrl, SITE_NAME } from "@/lib/seo";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: `${SITE_NAME} – Persönliche KI-Analysen für deine Fragen`, template: `%s` },
  description:
    "Beziehung, Nachrichten, Persönlichkeit, Stil und Lebensziele: KLARTEXT ordnet deine Situation mit künstlicher Intelligenz ein. Kostenlose Vorschau, faire Einmalpreise.",
  applicationName: SITE_NAME,
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#080810",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Liest die CSP-Nonce → alle Seiten werden dynamisch gerendert und Next.js versieht seine Skripte mit der Nonce
  const h = await headers();
  const en = (h.get("x-pathname") ?? "").startsWith("/en/");
  const testMode = process.env.KLARTEXT_TEST_MODE === "1";
  return (
    <html lang={en ? "en" : "de"}>
      <body>
        <a href="#inhalt" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-violet focus:px-4 focus:py-2">
          {en ? "Skip to content" : "Zum Inhalt springen"}
        </a>
        {testMode && (
          <div className="fixed bottom-3 left-3 z-[70] rounded-full border border-pink/40 bg-ink/90 px-3 py-1 text-xs text-pink">
            {en ? "Test mode: no real payments, no real AI" : "Testmodus: keine echten Zahlungen, keine echte KI"}
          </div>
        )}
        <JsonLd data={[organizationSchema(), websiteSchema()]} />
        {en ? <EnHeader /> : <Header />}
        <main id="inhalt">{children}</main>
        {en ? <EnFooter /> : <Footer />}
        <Track />
      </body>
    </html>
  );
}
