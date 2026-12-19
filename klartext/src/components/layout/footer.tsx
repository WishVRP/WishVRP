import Link from "next/link";
import { LANDINGS } from "@/content/landings";
import { Logo } from "../icons";

export function Footer() {
  return (
    <footer className="mt-32 border-t border-line bg-night/40">
      <div className="container-x grid gap-10 py-14 md:grid-cols-4">
        <div className="space-y-4 md:col-span-1">
          <Logo />
          <p className="text-sm leading-relaxed text-muted">
            KI-gestützte Einschätzungen für persönliche Fragen. Keine Therapie, keine Diagnosen – aber neue Perspektiven.
          </p>
        </div>
        <div>
          <h2 className="mb-3 text-sm font-semibold">Analysen</h2>
          <ul className="space-y-2 text-sm text-muted">
            <li><Link href="/analysen" className="hover:text-fg">Alle Analysen</Link></li>
            <li><Link href="/so-funktioniert-es" className="hover:text-fg">So funktioniert es</Link></li>
            <li><Link href="/ratgeber/" className="hover:text-fg">Ratgeber</Link></li>
            <li><a href="/en/guides/" hrefLang="en" lang="en" className="hover:text-fg">Guides in English</a></li>
            <li><Link href="/faq" className="hover:text-fg">FAQ</Link></li>
            <li><Link href="/gutschein/" className="hover:text-fg">Gutschein verschenken</Link></li>
            <li><Link href="/fakten/" className="hover:text-fg">KLARTEXT auf einen Blick</Link></li>
            <li><Link href="/konto" className="hover:text-fg">Mein Konto</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="mb-3 text-sm font-semibold">Themen</h2>
          <ul className="space-y-2 text-sm text-muted">
            {LANDINGS.slice(0, 7).map((l) => (
              <li key={l.topic}>
                <Link href={`/${l.category}/${l.topic}/`} className="hover:text-fg">{l.cta}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-3 text-sm font-semibold">Rechtliches</h2>
          <ul className="space-y-2 text-sm text-muted">
            <li><Link href="/impressum" className="hover:text-fg">Impressum</Link></li>
            <li><Link href="/datenschutz" className="hover:text-fg">Datenschutz</Link></li>
            <li><Link href="/ki-hinweise" className="hover:text-fg">Hinweise zur KI</Link></li>
            <li><Link href="/agb" className="hover:text-fg">AGB</Link></li>
            <li><Link href="/widerruf" className="hover:text-fg">Widerrufsbelehrung</Link></li>
          </ul>
        </div>
      </div>
      <div className="container-x flex flex-col gap-2 border-t border-line py-6 text-xs text-subtle sm:flex-row sm:justify-between">
        <span>© {new Date().getFullYear()} KLARTEXT</span>
        <span>Bei akuten Krisen: Telefonseelsorge 0800 111 0 111 · Notruf 112</span>
      </div>
    </footer>
  );
}
