import { evaluate } from "@mdx-js/mdx";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import * as runtime from "react/jsx-runtime";
import remarkGfm from "remark-gfm";
import { euro, type Katalog, type LeistungKey } from "@/config/katalog";
import { beitraege } from "@/lib/artikel";
import { deDate, headingId, toc, type Doc } from "@/lib/content";
import { getKatalog } from "@/lib/inhalte";
import { linkInfo } from "@/lib/links";
import { MiniCheck } from "./check/mini-check";
import { ReadingNav } from "./reading-nav";
import { rich } from "./rich";

const text = (n: ReactNode): string => (Array.isArray(n) ? n.map(text).join("") : typeof n === "string" || typeof n === "number" ? String(n) : n && typeof n === "object" && "props" in n ? text((n.props as { children?: ReactNode }).children) : "");
const components = (k: Katalog) => ({
  h2: ({ children }: ComponentProps<"h2">) => <h2 id={headingId(text(children))}>{children}</h2>,
  a: ({ href = "", children }: ComponentProps<"a">) => (href.startsWith("/") ? <Link href={href}>{children}</Link> : <a href={href} rel="noopener">{children}</a>),
  table: (p: ComponentProps<"table">) => <div className="tab-rahmen" tabIndex={0} role="region" aria-label="Tabelle"><table {...p} /></div>,
  pre: (p: ComponentProps<"pre">) => <pre tabIndex={0} {...p} />,
  Preis: ({ angebot }: { angebot: LeistungKey | "support" }) => <>{angebot === "support" ? euro(k.support.cents, true) : euro(k.leistungen[angebot].cents)}</>,
  Schritt: ({ titel, children }: { titel: string; children: ReactNode }) => <div className="schritt-box"><p>{titel}</p>{children}</div>,
});
/** Geprüfte MDX-Dateien aus dem Repository dürfen Komponenten nutzen. Texte aus dem internen Bereich sind reines Markdown, darin wird kein Code ausgeführt. */
export async function Body({ d, k }: { d: Doc; k: Katalog }) {
  const { default: B } = await evaluate(d.body, { ...runtime, remarkPlugins: [remarkGfm], ...(d.intern && { format: "md" as const }) });
  return <B components={components(k)} />;
}
export const Quellen = ({ d }: { d: Doc }) => d.quellen.length > 0 && <section className="quellen stapel" style={{ marginTop: "3rem" }}><h2 style={{ fontSize: "1.3rem" }}>Quellen</h2><ul>{d.quellen.map((s) => <li key={s.url}><a href={s.url} rel="noopener">{s.titel}</a>, abgerufen am {deDate(s.abruf)}</li>)}</ul></section>;

export async function Article({ d }: { d: Doc }) {
  const k = await getKatalog(), nav = toc(d);
  return (
    <div className="artikel w">
      <aside className="inhalt-nav"><ReadingNav items={nav} progress={(d.minuten ?? 0) >= 4} /></aside>
      <div>
        <div className="prosa">
          <div className="kurz"><strong>Kurz gesagt</strong><p>{rich(k, d.kurz)}</p></div>
          <Body d={d} k={k} />
        </div>
        <Next d={d} k={k} />
        <Quellen d={d} />
        <p className="autor" style={{ marginTop: "2.5rem" }}><Link href="/ueber-uns/">Redaktion FMGR</Link> · Veröffentlicht {deDate(d.veroeffentlicht ?? d.stand)} · Aktualisiert {deDate(d.stand)} · Nächste Prüfung bis {deDate(d.pruefen_bis)}. Fehler entdeckt? <Link href="/kontakt/">Schreiben Sie uns</Link></p>
      </div>
    </div>
  );
}
export async function Next({ d, k }: { d: Doc; k: Katalog }) {
  const da = await beitraege(), info = (p: string) => { const b = da.find((x) => x.path === p); if (b) return { name: b.h1, art: b.art }; try { return p.startsWith("/wissen/") && p !== "/wissen/" ? null : linkInfo(p); } catch { return null; } };
  const eigene = d.naechste.map((p) => [p, info(p)] as const).filter((x) => x[1]), schon = new Set([d.path, ...d.naechste]);
  const weitere = da.filter((x) => x.thema === d.thema && x.bereich === "wissen" && !schon.has(x.path)).slice(0, Math.max(0, 4 - eigene.length)).map((x) => [x.path, { name: x.h1, art: x.art }] as const);
  const l = k.leistungen;
  return (
    <section className="weiter stapel" aria-label="Nächste Schritte">
      {d.cta === "check" ? <><h2>Direkt ausprobieren</h2><MiniCheck id={`mc-${d.slug}`} button="Website prüfen" /></>
        : d.cta === "seo" ? <><h2>Lieber machen lassen?</h2><p>{l.seo.nutzen} Bis zu {l.seo.seiten} Seiten für einmalig {euro(l.seo.cents)}.</p><p className="reihe"><Link className="knopf" href={l.seo.path}>SEO &amp; GEO ansehen</Link><Link href="/seo-check/">Erst kostenlos prüfen</Link></p></>
        : d.cta === "support" ? <><h2>Hilfe für kleine Änderungen</h2><p>Bis zu {k.support.minuten} Minuten im Monat, ab {euro(k.support.cents, true)} für einen Monat. Endet von selbst.</p><p><Link className="knopf" href="/support/">Support ansehen</Link></p></>
        : <><h2>Was würde Ihre Website kosten?</h2><p>{d.cta === "onepager" ? `Ein Onepager kostet einmalig ${euro(l.onepager.cents)}.` : `Neue Websites gibt es ab ${euro(l.onepager.cents)}, einmalig.`} Der Konfigurator nennt Ihnen den Preis für Ihr Vorhaben.</p><p className="reihe"><Link className="knopf" href={d.cta === "onepager" ? "/website-planen/?paket=onepager" : "/website-planen/"}>Jetzt meinen Preis berechnen</Link><Link href="/webdesign/beispiele/">Designs ansehen</Link></p></>}
      <h3>Passt dazu</h3>
      <ul className="weiter-liste">{[...eigene, ...weitere].map(([p, i]) => <li key={p}><Link href={p}>{i!.name}</Link> <span className="leise klein">{i!.art}</span></li>)}</ul>
    </section>
  );
}
