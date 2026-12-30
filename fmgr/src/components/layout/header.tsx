"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { mainNav } from "@/config/nav";
import { Logo } from "@/components/ui/logo";

export function Header() {
  const path = usePathname();
  const [fest, setFest] = useState(false), [auf, setAuf] = useState("");
  const menu = useRef<HTMLDialogElement>(null), kopf = useRef<HTMLElement>(null);
  useEffect(() => {
    const f = () => setFest(window.scrollY > 24);
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- Menüs schließen beim Seitenwechsel
  useEffect(() => { menu.current?.close(); setAuf(""); }, [path]);
  useEffect(() => {
    if (!auf) return;
    const zu = (e: Event) => { if (e instanceof KeyboardEvent) { if (e.key === "Escape") { setAuf(""); kopf.current?.querySelector<HTMLElement>(`[aria-expanded=true]`)?.focus(); } } else if (!kopf.current?.contains(e.target as Node)) setAuf(""); };
    document.addEventListener("keydown", zu); document.addEventListener("pointerdown", zu); document.addEventListener("focusin", zu);
    return () => { document.removeEventListener("keydown", zu); document.removeEventListener("pointerdown", zu); document.removeEventListener("focusin", zu); };
  }, [auf]);
  const cur = (h: string) => (path === h || path.startsWith(h) ? ("page" as const) : undefined);
  const zu = () => menu.current?.close();
  return (
    <header ref={kopf} className={`kopfzeile${fest || auf ? " fest" : ""}`}>
      <div className="w">
        <Link href="/" className="logo" aria-label="FMGR – zur Startseite"><Logo /></Link>
        <nav className="nur-desktop" aria-label="Hauptnavigation">
          <ul>{mainNav.map((n) => <li key={n.href}>{n.menue
            ? <button type="button" aria-expanded={auf === n.href} aria-controls="mega" data-hier={cur(n.href)} onClick={() => setAuf(auf === n.href ? "" : n.href)}>{n.label}<svg viewBox="0 0 12 8" width="11" height="8" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M1 1.5l5 5 5-5" /></svg></button>
            : <Link href={n.href} aria-current={cur(n.href)}>{n.label}</Link>}</li>)}</ul>
        </nav>
        <Link href="/seo-check/" className="knopf nur-desktop">Kostenloser Website-Check</Link>
        <div className="nur-mobil">
          <Link href="/seo-check/" className="kurzlink">Website-Check</Link>
          <button type="button" className="menue-knopf" aria-label="Menü öffnen" aria-haspopup="dialog" onClick={() => menu.current?.showModal()}>
            <svg width="26" height="18" viewBox="0 0 26 18" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M0 3h26M0 15h18" /></svg>
          </button>
        </div>
      </div>
      {mainNav.filter((n) => n.menue).map((n) => (
        <div key={n.href} id="mega" className="mega" hidden={auf !== n.href}><div className="w">
          {n.menue!.map((s) => <div key={s.titel}><h2>{s.titel}</h2><ul>{s.links.map(([h, l, t]) => <li key={h}><Link href={h} aria-current={path === h ? "page" : undefined} onClick={() => setAuf("")}><strong>{l}</strong>{t && <span>{t}</span>}</Link></li>)}</ul></div>)}
          <p><Link className="pfeil-link" href={n.href} onClick={() => setAuf("")}>Alle {n.label} im Überblick <span aria-hidden="true">→</span></Link></p>
        </div></div>
      ))}
      <dialog ref={menu} className="menue dunkel" aria-label="Menü">
        <div className="menue-innen">
          <div className="menue-kopf">
            <Logo className="lg" />
            <button type="button" className="menue-knopf" aria-label="Menü schließen" onClick={zu}>
              <svg width="22" height="22" viewBox="0 0 22 22" stroke="currentColor" strokeWidth="2.2" aria-hidden="true"><path d="M2 2l18 18M20 2L2 20" /></svg>
            </button>
          </div>
          <nav aria-label="Menü">
            <ul>{mainNav.map((n) => <li key={n.href}>{n.menue
              ? <details><summary>{n.label}</summary><ul><li><Link href={n.href} onClick={zu}>Alle {n.label}</Link></li>{n.menue.flatMap((s) => s.links).map(([h, l]) => <li key={h}><Link href={h} aria-current={path === h ? "page" : undefined} onClick={zu}>{l}</Link></li>)}</ul></details>
              : <Link href={n.href} aria-current={cur(n.href)} onClick={zu}>{n.label}</Link>}</li>)}<li><Link href="/kontakt/" aria-current={cur("/kontakt/")} onClick={zu}>Kontakt</Link></li></ul>
          </nav>
          <div className="menue-fuss"><Link href="/website-planen/" className="knopf" onClick={zu}>Jetzt meinen Preis berechnen</Link><Link href="/anmelden/" onClick={zu}>Kundenbereich</Link></div>
        </div>
      </dialog>
    </header>
  );
}
