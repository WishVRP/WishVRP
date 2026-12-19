import Link from "next/link";
import { Logo } from "../icons";
import { ScrollState } from "./scroll-state";

/** Schlanke englische Navigation für /en/… (KLARTEXT-Analysen gibt es derzeit nur auf Deutsch). */
export function EnHeader() {
  return (
    <header id="site-header" className="fixed inset-x-0 top-0 z-50 transition-colors duration-300 data-[scrolled=1]:border-b data-[scrolled=1]:border-line data-[scrolled=1]:bg-ink/70 data-[scrolled=1]:backdrop-blur-xl">
      <ScrollState targetId="site-header" />
      <div className="container-x flex h-16 items-center justify-between gap-6">
        <Link href="/en/guides/" aria-label="KLARTEXT – Guides">
          <Logo />
        </Link>
        <nav aria-label="Main navigation" className="flex items-center gap-1 text-sm">
          <Link href="/en/guides/" className="rounded-full px-3.5 py-2 text-muted hover:bg-white/5 hover:text-fg">Guides</Link>
          <a href="/" hrefLang="de" className="rounded-full px-3.5 py-2 text-muted hover:bg-white/5 hover:text-fg">Deutsch</a>
        </nav>
      </div>
    </header>
  );
}

export function EnFooter() {
  return (
    <footer className="mt-32 border-t border-line bg-night/40">
      <div className="container-x flex flex-col gap-4 py-10 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <Logo />
        <p>AI-supported guidance for personal questions. Not a substitute for therapy or professional advice.</p>
        <nav aria-label="Legal" className="flex gap-4">
          <a href="/impressum/" hrefLang="de" className="hover:text-fg">Legal notice (German)</a>
          <a href="/datenschutz/" hrefLang="de" className="hover:text-fg">Privacy (German)</a>
        </nav>
      </div>
      <div className="container-x border-t border-line py-6 text-xs text-subtle">
        In an emergency, call your local emergency number (911 in the US, 999 or 112 in the UK).
      </div>
    </footer>
  );
}
