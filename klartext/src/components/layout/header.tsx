import Link from "next/link";
import { Logo } from "../icons";
import { MobileMenu } from "./mobile-menu";
import { ScrollState } from "./scroll-state";

export const NAV = [
  { href: "/", label: "Startseite" },
  { href: "/analysen", label: "Alle Analysen" },
  { href: "/so-funktioniert-es", label: "So funktioniert es" },
  { href: "/ratgeber", label: "Ratgeber" },
  { href: "/ueber-uns", label: "Über uns" },
  { href: "/faq", label: "FAQ" },
  { href: "/konto", label: "Mein Konto" },
];

export function Header() {
  return (
    <header id="site-header" className="group/header fixed inset-x-0 top-0 z-50 transition-colors duration-300 data-[scrolled=1]:border-b data-[scrolled=1]:border-line data-[scrolled=1]:bg-ink/70 data-[scrolled=1]:backdrop-blur-xl">
      <ScrollState targetId="site-header" />
      <div className="container-x flex h-16 items-center justify-between gap-6">
        <Link href="/" aria-label="KLARTEXT – Startseite">
          <Logo />
        </Link>
        <nav aria-label="Hauptnavigation" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {NAV.map((i) => (
              <li key={i.href}>
                <Link href={i.href} className="rounded-full px-3.5 py-2 text-sm text-muted transition hover:bg-white/5 hover:text-fg">
                  {i.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/analysen" className="btn-primary btn-sm hidden sm:inline-flex">
            Analyse starten
          </Link>
          <MobileMenu items={NAV} />
        </div>
      </div>
    </header>
  );
}
