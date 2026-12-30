import Link from "next/link";
import * as a from "./actions";
import { Block, F, H, Notice } from "@/components/intern/ui";
import { brancheName } from "@/config/branchen";
import { designs, stilNamen } from "@/config/designs";
import { gruppen, type Gruppe } from "@/config/faq";
import { einsetzen, euro, leistungKeys, supportPreis } from "@/config/katalog";
import { corePages } from "@/config/pages";
import type { Referenz } from "@/config/referenzen";
import { alleBeitraege, type Eigen } from "@/lib/artikel";
import { deDate } from "@/lib/content";
import { alleFragen } from "@/lib/faq";
import { betreiberFelder, getBetreiber, getKatalog, inhalt, type Betreiber, type Zusatz } from "@/lib/inhalte";
import { alleReferenzen, ulbrichSichtbar } from "@/lib/referenzen";
import type { SeoPflege } from "@/lib/seo";
import { requireAdmin } from "@/lib/session";

const bereiche = { leistungen: "Leistungen und Preise", faq: "FAQ", designs: "Designbeispiele", referenzen: "Referenzen", artikel: "Wissensartikel", firma: "Unternehmen", seo: "Suchergebnisse" } as const;
type B = keyof typeof bereiche;
const komma = (c: number) => (c / 100).toLocaleString("de-DE", { minimumFractionDigits: c % 100 ? 2 : 0 });
const Haken = ({ n, l, an, v }: { n: string; l: string; an?: boolean; v?: string }) => <label className="haken"><input type="checkbox" name={n} defaultChecked={an} value={v} /> <span>{l}</span></label>;
const Speichern = ({ l = "Speichern" }) => <button className="knopf zweit">{l}</button>;
const Zurueck = ({ k, b }: { k: string; b: B }) => <details><summary>Vorgaben wiederherstellen</summary><form action={a.zuruecksetzen} className="stapel"><H v={k} n="key" /><H v={b} n="b" /><Haken n="sicher" v="ja" l="Meine Änderungen in diesem Bereich verwerfen" /><button className="knopf zweit">Zurücksetzen</button></form></details>;
const Klapp = ({ t, children, offen }: { t: string; children: React.ReactNode; offen?: boolean }) => <details className="klapp" open={offen}><summary>{t}</summary>{children}</details>;

export default async function Page({ searchParams }: PageProps<"/intern/inhalte">) {
  await requireAdmin();
  const sp = await searchParams, b: B = typeof sp.b === "string" && sp.b in bereiche ? (sp.b as B) : "leistungen";
  const teil = { leistungen: Leistungen, faq: Fragen, designs: Designs, referenzen: Referenzen, artikel: Artikel, firma: Firma, seo: () => <Seo seite={typeof sp.seite === "string" ? sp.seite : "/"} /> }[b];
  return <><h1>Inhalte</h1><nav aria-label="Inhaltsbereiche" className="reihe unterreiter">{(Object.keys(bereiche) as B[]).map((x) => <Link key={x} href={`/intern/inhalte/?b=${x}`} aria-current={x === b ? "page" : undefined}>{bereiche[x]}</Link>)}</nav><Notice sp={sp} />{await teil()}</>;
}

async function Leistungen() {
  const k = await getKatalog(), z = (await inhalt<Zusatz[]>("zusatz")) ?? [], s = k.support;
  return <><p className="leise">Preise gelten überall: Website, Konfigurator, Rechner, neue Angebote, E-Mails und Suchergebnisse. Bereits versendete Angebote bleiben, wie sie sind.</p>
    <div className="gitter"><div>{leistungKeys.map((x) => { const l = k.leistungen[x]; return <Block key={x} t={`${l.name}: ${euro(l.cents)}`}><Klapp t="Bearbeiten"><form action={a.leistungSpeichern} className="stapel"><H v={x} n="key" /><div className="paar"><F l="Name" n="name" v={l.name} req /><F l="Preis in Euro, einmalig" n="preis" v={komma(l.cents)} req /></div><F l="Kurzbeschreibung" n="kurz" v={l.kurz} /><F l="Nutzen in ein bis zwei Sätzen" n="nutzen" v={l.nutzen} area req /><F l="Für wen?" n="fuer" v={l.fuer} area req /><F l="Grenzen, eine je Zeile" n="grenzen" v={l.grenzen.join("\n")} area req /><F l="Nicht enthalten, je Zeile" n="nicht" v={l.nicht.join("\n")} area /><F l="Das liefert der Kunde, je Zeile" n="kunde" v={l.kunde.join("\n")} area /><p className="leise klein">Die Seitenzahl ({l.seiten}) und der ausführliche Leistungsumfang stehen in src/config/katalog.ts, weil Rechner und Empfehlung davon abhängen.</p><Speichern /></form></Klapp></Block>; })}</div>
      <div><Block t="Optionaler Support"><form action={a.supportSpeichern} className="stapel"><div className="paar"><F l="Preis je Monat in Euro" n="preis" v={komma(s.cents)} req /><F l="Minuten je Leistungsmonat" n="minuten" v={s.minuten} req /></div>{[0, 1, 2].map((i) => <div key={i} className="paar"><F l={`Rabattstufe ${i + 1}: ab Monaten`} n={`ab${i + 1}`} v={s.stufen[i]?.ab ?? ""} /><F l="Rabatt in Prozent" n={`prozent${i + 1}`} v={s.stufen[i]?.prozent ?? ""} /></div>)}<Speichern /></form>
        <table className="tab" style={{ marginTop: "1.5rem" }}><thead><tr><th>Laufzeit</th><th className="z">Pro Monat</th><th className="z">Gesamt</th></tr></thead><tbody>{Array.from({ length: s.maxMonate }, (_, i) => supportPreis(s, i + 1)).map((p) => <tr key={p.monate}><td>{p.monate}</td><td className="z">{euro(p.monatCents, true)}</td><td className="z">{euro(p.gesamtCents, true)}</td></tr>)}</tbody></table></Block>
        <Block t="Zusatzleistungen für Angebote"><form action={a.zusatzSpeichern} className="stapel"><F l="Je Zeile: Bezeichnung; Preis in Euro" n="liste" v={z.map((x) => `${x.titel}; ${komma(x.cents)}`).join("\n")} area ph="Weitere Inhaltsseite; 79" /><p className="leise klein">Nur intern. Die Liste erscheint als Vorschlag, wenn Sie ein Angebot schreiben. Fehlt dort der Preis, wird er von hier übernommen.</p><Speichern /></form></Block><Zurueck k="katalog" b="leistungen" /></div></div></>;
}

async function Fragen() {
  const f = await alleFragen();
  const form = ({ x }: { x?: (typeof f)[number] }) => <form action={a.frageSpeichern} className="stapel"><H v={x?.id ?? ""} /><F l="Frage" n="frage" v={x?.frage} req /><F l="Antwort" n="antwort" v={x?.antwort} area req /><F l="Bereich" n="gruppe" v={x?.gruppe} list={Object.entries(gruppen)} /><Haken n="start" l="Auch auf der Startseite zeigen" an={x?.start} /><div className="reihe"><Speichern />{x && <><button className="knopf zweit" name="was" value="hoch">Nach oben</button><button className="knopf zweit" name="was" value="loeschen">Löschen</button></>}</div></form>;
  return <><p className="leise">Links: [Text](/pfad/). Preise als Platzhalter: {"{seo}, {onepager}, {business}, {premium}, {support}, {minuten}"}. So bleiben sie immer aktuell.</p><Block t="Neue Frage"><Klapp t="Anlegen">{form({})}</Klapp></Block>{(Object.keys(gruppen) as Gruppe[]).map((g) => <Block key={g} t={gruppen[g]}>{f.filter((x) => x.gruppe === g).map((x) => <Klapp key={x.id} t={`${x.frage}${x.start ? " · Startseite" : ""}`}>{form({ x })}</Klapp>)}</Block>)}<Zurueck k="faq" b="faq" /></>;
}

async function Designs() {
  const aus = (await inhalt<string[]>("designs-aus")) ?? [];
  return <Block t={`Sichtbare Konzepte (${designs.length - aus.length} von ${designs.length})`}><form action={a.designsSpeichern} className="stapel"><div className="auswahl-gitter">{designs.map((d) => <Haken key={d.slug} n="an" v={d.slug} an={!aus.includes(d.slug)} l={`${d.name} · ${brancheName(d.branche) ?? d.branche} · ${stilNamen[d.stil]}`} />)}</div><Speichern /></form></Block>;
}

async function Referenzen() {
  const alle = await alleReferenzen(), an = await ulbrichSichtbar();
  const form = ({ r }: { r?: Referenz }) => <form action={a.referenzSpeichern} className="stapel"><H v={r?.slug ?? ""} n="alt" /><div className="paar"><F l="Kunde" n="name" v={r?.name} req /><F l="Kurzname für die Adresse" n="slug" v={r?.slug} req ph="muster-betrieb" /></div><F l="Website" n="website" v={r?.website} ph="https://" /><F l="Überschrift" n="titel" v={r?.titel} req /><F l="Ausgangslage" n="text" v={r?.text} area req /><F l="Dokumentierte Maßnahmen, je Zeile" n="massnahmen" v={r?.massnahmen.join("\n")} area req />
    <fieldset className="stapel"><legend>Vergleichswerte (freiwillig, dann vollständig)</legend><F l="Kennzahl" n="kennzahl" v={r?.werte?.kennzahl} ph="Google-Klicks" /><div className="paar"><F l="Zeitraum vorher" n="vorherZeit" v={r?.werte?.vorherZeit} /><F l="Wert vorher" n="vorher" v={r?.werte?.vorher} /></div><div className="paar"><F l="Zeitraum nachher" n="nachherZeit" v={r?.werte?.nachherZeit} /><F l="Wert nachher" n="nachher" v={r?.werte?.nachher} /></div><F l="Quelle" n="quelle" v={r?.werte?.quelle} ph="Google Search Console" /></fieldset>
    <F l="Freigabe des Kunden: wer, wann, wofür? (nur intern)" n="freigabe" v={r?.freigabe} req /><Haken n="sichtbar" l="Auf der Website zeigen" an={r?.sichtbar} /><div className="reihe"><Speichern />{r && <><button className="knopf zweit" name="was" value="loeschen">Löschen</button><Haken n="sicher" v="ja" l="Löschen bestätigen" /></>}</div></form>;
  return <><Block t="Messermanufaktur Ulbrich"><form action={a.ulbrichSchalten} className="reihe"><Haken n="an" l="Fallstudie und Hinweise auf der Website zeigen" an={an} /><Speichern /></form><p className="leise klein">Werte und Texte dieser gestalteten Fallstudie stehen in src/config/case-ulbrich.ts.</p></Block><Block t={`Weitere Referenzen (${alle.length})`}><p className="leise">Nur mit Freigabe des Kunden. Zahlen brauchen gleich lange Zeiträume und eine Quelle.</p>{alle.map((r) => <Klapp key={r.slug} t={`${r.name}${r.sichtbar ? "" : " · nicht sichtbar"}`}>{form({ r })}</Klapp>)}<Klapp t="Neue Referenz anlegen">{form({})}</Klapp></Block></>;
}

async function Artikel() {
  const alle = (await alleBeitraege()).sort((x, y) => x.h1.localeCompare(y.h1, "de")), eigene = (await inhalt<Eigen[]>("artikel")) ?? [], st: [string, string][] = [["entwurf", "Entwurf"], ["pruefung", "In Prüfung"], ["freigegeben", "Freigegeben"]];
  const liste = (x: string[]): [string, string][] => x.map((y) => [y, y]);
  const form = ({ x }: { x?: Eigen }) => <form action={a.artikelSpeichern} className="stapel"><H v={x?.slug ?? ""} n="alt" /><F l="Überschrift" n="h1" v={x?.h1} req /><F l="Adresse: /wissen/…/" n="slug" v={x?.slug} req ph="was-kostet-ein-logo" /><div className="paar"><F l="Titel im Suchergebnis" n="title" v={x?.title} req /><F l="Hauptbegriff" n="begriff" v={x?.begriff} req /></div><F l="Beschreibung im Suchergebnis (90 bis 175 Zeichen)" n="description" v={x?.description} area req /><F l="Kurzantwort" n="kurz" v={x?.kurz} area req /><label className="feld"><span className="label">Text in Markdown</span><textarea className="eingabe" name="body" required defaultValue={x?.body} style={{ minHeight: "22rem" }} placeholder={"## Zwischenüberschrift\n\nText mit [Link](/preise/)."} /></label><div className="paar"><F l="Thema" n="thema" v={x?.thema} list={liste(["SEO", "Technik", "KI-Suche", "Lokale Suche", "Kosten und Auswahl", "Messen"])} /><F l="Art" n="art" v={x?.art} list={liste(["Anleitung", "Grundlagen", "Kaufberatung"])} /></div><div className="paar"><F l="Passende Leistung" n="cta" v={x?.cta} list={[["check", "Website-Check"], ["seo", "SEO & GEO"], ["website", "Neue Website"], ["onepager", "Onepager"], ["support", "Support"]]} /><F l="Status" n="status" v={x?.status ?? "entwurf"} list={st} /></div><F l="Weiterführende Seiten, je Zeile ein Pfad" n="naechste" v={x?.naechste.join("\n")} area req ph={"/preise/\n/wissen/"} /><F l="Quellen, je Zeile: Titel; https://…" n="quellen" v={x?.quellen.map((s) => `${s.titel}; ${s.url}`).join("\n")} area /><div className="reihe"><Speichern />{x && <><Link href={`/intern/vorschau/wissen--${x.slug}/`}>Vorschau</Link><button className="knopf zweit" name="was" value="loeschen">Löschen</button><Haken n="sicher" v="ja" l="Löschen bestätigen" /></>}</div></form>;
  return <><Block t="Eigene Beiträge">{eigene.map((x) => <Klapp key={x.slug} t={`${x.h1} · ${st.find(([s]) => s === x.status)![1]}`}>{form({ x })}</Klapp>)}<Klapp t="Neuen Beitrag schreiben">{form({})}</Klapp></Block>
    <Block t={`Alle Beiträge (${alle.length})`}><p className="leise">Prüfhinweise zu Links, Doppelungen und Terminen: <Link href="/intern/redaktion/">Redaktion</Link></p><div className="tab-rahmen" tabIndex={0} role="region" aria-label="Alle Beiträge"><table className="tab"><thead><tr><th>Beitrag</th><th>Stand</th><th>Status</th></tr></thead><tbody>{alle.map((d) => <tr key={d.path}><td><Link href={`/intern/vorschau/${d.bereich}--${d.slug}/`}>{d.h1}</Link></td><td>{deDate(d.stand)}</td><td><form action={a.statusSpeichern} className="reihe eng"><H v={d.path} n="path" /><select className="eingabe" name="status" aria-label={`Status von ${d.h1}`} defaultValue={d.status}>{st.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select><button className="knopf zweit">Setzen</button></form></td></tr>)}</tbody></table></div></Block></>;
}

async function Firma() {
  const jetzt = await getBetreiber();
  return <div className="gitter"><Block t="Unternehmens- und Kontaktdaten"><form action={a.firmaSpeichern} className="stapel">{(Object.keys(betreiberFelder) as (keyof Betreiber)[]).map((x) => <F key={x} l={betreiberFelder[x]} n={x} v={jetzt[x]} />)}<Speichern /></form></Block><Block t="Wo das erscheint"><ul className="punkte"><li>Fußzeile, Kontakt, Über FMGR, Impressum und Datenschutz</li><li>Angebote als PDF und Rechnungsentwürfe</li><li>Strukturierte Daten der Startseite</li></ul><p className="leise">Leere Felder bleiben auf der Website als offen gekennzeichnet. Steuerstatus und rechtliche Freigaben ändern Sie bewusst nur in der Umgebung.</p></Block></div>;
}

async function Seo({ seite }: { seite: string }) {
  const k = await getKatalog(), p = (await inhalt<SeoPflege>("seo")) ?? {}, c = corePages.find((x) => x.path === seite) ?? corePages[0], g = p[c.path], titel = einsetzen(k, g?.title || c.title), text = einsetzen(k, g?.description || c.description);
  return <div className="gitter"><Block t="Seite wählen"><ul className="punkte seitenliste">{corePages.map((x) => <li key={x.path}><Link href={`/intern/inhalte/?b=seo&seite=${encodeURIComponent(x.path)}`} aria-current={x.path === c.path ? "page" : undefined}>{x.path}</Link>{p[x.path] && <span className="marke-s">angepasst</span>}</li>)}</ul></Block>
    <Block t={c.path}><div className="snippet stapel"><strong>{titel}</strong><span className="klein">{text}</span></div><form action={a.seoSpeichern} className="stapel" key={c.path}><H v={c.path} n="path" /><F l="Eigener Titel (leer: Vorgabe)" n="title" v={g?.title} ph={c.title} /><F l="Eigene Beschreibung (leer: Vorgabe)" n="description" v={g?.description} ph={c.description} area /><p className="leise klein">Jetzt {titel.length} und {text.length} Zeichen. Preise bitte als Platzhalter wie {"{seo}"} schreiben.</p><Speichern /></form><Zurueck k="seo" b="seo" /></Block></div>;
}
