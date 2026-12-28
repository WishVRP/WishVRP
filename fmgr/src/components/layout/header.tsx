"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { mainNav } from "@/config/nav";
import { Logo } from "@/components/ui/logo";

export function Header() {
  const path = usePathname();
  const [solid, setSolid] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const f = () => setSolid(window.scrollY > 24);
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);
  useEffect(() => { menu.current?.close(); }, [path]);
  const cur = (h: string) => (path === h || path.startsWith(h) ? ("page" as const) : undefined);
  return (
    <header className={`kopfzeile dunkel-k${solid ? " fest" : ""}`}>
      <div className="w">
        <Link href="/" className="logo" aria-label="FMGR – zur Startseite"><Logo /></Link>
        <nav className="nur-desktop" aria-label="Hauptnavigation">
          <ul>{mainNav.map((n) => <li key={n.href}><Link href={n.href} aria-current={cur(n.href)}>{n.label}</Link></li>)}</ul>
        </nav>
        <Link href="/seo-check/" className="knopf nur-desktop">Kostenlos prüfen</Link>
        <div className="nur-mobil">
          <Link href="/seo-check/" className="kurzlink">SEO-Check</Link>
          <button type="button" className="menue-knopf" aria-label="Menü öffnen" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>
            <svg width="26" height="18" viewBox="0 0 26 18" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M0 3h26M0 15h18" /></svg>
          </button>
        </div>
      </div>
      <dialog ref={menu} className="menue dunkel" aria-label="Menü">
        <div className="menue-innen">
          <div className="menue-kopf">
            <Logo className="lg" />
            <button type="button" className="menue-knopf" aria-label="Menü schließen" onClick={() => menu.current?.close()}>
              <svg width="22" height="22" viewBox="0 0 22 22" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M2 2l18 18M20 2L2 20" /></svg>
            </button>
          </div>
          <nav aria-label="Menü">
            <ul>{[...mainNav, { href: "/kontakt/", label: "Kontakt" }].map((n) => <li key={n.href}><Link href={n.href} aria-current={cur(n.href)} onClick={() => menu.current?.close()}>{n.label}</Link></li>)}</ul>
          </nav>
          <Link href="/projektanfrage/" className="knopf" onClick={() => menu.current?.close()}>Projekt anfragen</Link>
        </div>
      </dialog>
    </header>
  );
}
