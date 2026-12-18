import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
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
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = {
  themeColor: "#080810",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Liest die CSP-Nonce → alle Seiten werden dynamisch gerendert und Next.js versieht seine Skripte mit der Nonce
  await headers();
  const testMode = process.env.KLARTEXT_TEST_MODE === "1";
  return (
    <html lang="de">
      <body>
        <a href="#inhalt" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-violet focus:px-4 focus:py-2">
          Zum Inhalt springen
        </a>
        {testMode && (
          <div className="fixed bottom-3 left-3 z-[70] rounded-full border border-pink/40 bg-ink/90 px-3 py-1 text-xs text-pink">
            Testmodus: keine echten Zahlungen, keine echte KI
          </div>
        )}
        <JsonLd data={[organizationSchema(), websiteSchema()]} />
        <Header />
        <main id="inhalt">{children}</main>
        <Footer />
        <Track />
      </body>
    </html>
  );
}
