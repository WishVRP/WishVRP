import { evaluate } from "@mdx-js/mdx";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import * as runtime from "react/jsx-runtime";
import remarkGfm from "remark-gfm";
import { euro, offers, type OfferKey } from "@/config/offers";
import { deDate, headingId, toc, type Doc } from "@/lib/content";
import { linkInfo } from "@/lib/links";
import { MiniCheck } from "./check/mini-check";
import { ReadingNav } from "./reading-nav";

const text = (n: ReactNode): string => (Array.isArray(n) ? n.map(text).join("") : typeof n === "string" || typeof n === "number" ? String(n) : n && typeof n === "object" && "props" in n ? text((n.props as { children?: ReactNode }).children) : "");
const components = {
  h2: ({ children }: ComponentProps<"h2">) => <h2 id={headingId(text(children))}>{children}</h2>,
  a: ({ href = "", children }: ComponentProps<"a">) => (href.startsWith("/") ? <Link href={href}>{children}</Link> : <a href={href} rel="noopener">{children}</a>),
  table: (p: ComponentProps<"table">) => <div className="tab-rahmen" tabIndex={0} role="region" aria-label="Tabelle"><table {...p} /></div>,
  pre: (p: ComponentProps<"pre">) => <pre tabIndex={0} {...p} />,
  Preis: ({ angebot }: { angebot: OfferKey }) => <>{euro(offers[angebot].regularCents)}</>,
  Schritt: ({ titel, children }: { titel: string; children: ReactNode }) => <div className="schritt-box"><p>{titel}</p>{children}</div>,
};

/** Rendert geprüfte MDX-Dateien aus dem Repository auf dem Server. */
export async function Article({ d }: { d: Doc }) {
  const { default: Body } = await evaluate(d.body, { ...runtime, remarkPlugins: [remarkGfm] });
  const nav = toc(d);
  return (
    <div className="artikel w">
      <aside className="inhalt-nav"><ReadingNav items={nav} progress={(d.minuten ?? 0) >= 4} /></aside>
      <div>
        <div className="prosa">
          <div className="kurz"><strong>Kurz gesagt</strong><p>{d.kurz}</p></div>
          <Body components={components} />
        </div>
        <Next d={d} />
        {d.quellen.length > 0 && <section className="quellen stapel" style={{ marginTop: "3rem" }}><h2 style={{ fontSize: "1.3rem" }}>Quellen</h2><ul>{d.quellen.map((s) => <li key={s.url}><a href={s.url} rel="noopener">{s.titel}</a>, abgerufen am {deDate(s.abruf)}</li>)}</ul></section>}
        <p className="autor" style={{ marginTop: "2.5rem" }}><Link href="/ueber-fmgr/">Redaktion FMGR</Link> · Stand {deDate(d.stand)} · Nächste Prüfung bis {deDate(d.pruefen_bis)}. Fehler entdeckt? <Link href="/kontakt/">Schreiben Sie uns</Link></p>
      </div>
    </div>
  );
}

export function Next({ d }: { d: Doc }) {
  const o = d.cta === "check" ? null : offers[d.cta];
  return (
    <section className="weiter stapel" aria-label="Nächste Schritte">
      {o ? <><h2>{o.key === "neubau" ? "Lieber planen lassen?" : "Lieber machen lassen?"}</h2><p>{o.summary}</p><p><Link className="knopf" href={o.path}>{o.key === "bestand" ? "Umfang ansehen" : o.key === "neubau" ? "Webdesign ansehen" : "Betreuung ansehen"}</Link></p></> : <><h2>Direkt ausprobieren</h2><MiniCheck id={`mc-${d.slug}`} button="Seite prüfen" /></>}
      <h3>Passt dazu</h3>
      <ul className="weiter-liste">{d.naechste.map((p) => { const l = linkInfo(p); return <li key={p}><Link href={p}>{l.name}</Link> <span className="leise klein">{l.art}</span></li>; })}</ul>
    </section>
  );
}
