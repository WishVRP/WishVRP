import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { Leiste } from "@/components/layout/leiste";
import { site } from "@/config/site";
import { getBetreiber } from "@/lib/inhalte";
import "@/styles/base.css";
import "@/styles/layout.css";
import "@/styles/hero.css";
import "@/styles/abschnitte.css";
import "@/styles/angebot.css";
import "@/styles/vertrauen.css";
import "@/styles/check.css";
import "@/styles/intern.css";

const display = localFont({ src: "../fonts/space-grotesk-latin-wght-normal.woff2", weight: "300 700", variable: "--font-display", display: "swap" });
const lese = localFont({ src: "../fonts/manrope-latin-wght-normal.woff2", weight: "200 800", variable: "--font-lese", display: "swap" });

export const metadata: Metadata = { metadataBase: new URL(site.url), applicationName: "FMGR", manifest: "/manifest.webmanifest" };
/** Gepflegte Inhalte aus dem internen Bereich erscheinen sofort nach dem Speichern, spätestens nach fünf Minuten. */
export const revalidate = 300;
export const viewport: Viewport = { themeColor: "#090E18", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const o = await getBetreiber();
  return (
    <html lang="de" className={`${display.variable} ${lese.variable}`}>
      <body>
        <a className="skip" href="#inhalt">Zum Inhalt springen</a>
        <Header />
        <main id="inhalt" tabIndex={-1}>{children}</main>
        <Footer />
        <Leiste k={{ email: o.email, phone: o.phone, whatsapp: o.whatsapp }} />
      </body>
    </html>
  );
}
