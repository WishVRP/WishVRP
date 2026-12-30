import { Parser } from "htmlparser2";
import type { FetchMeta, Finding, Group, Kategorie, Report, SiteFacts, Status, Teilwert } from "./types";

export const RULES_VERSION = "2.0";
export const RULES_DATE = "30.12.2026";

const MAX = 240;
const clean = (s: string) => s.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]+/g, " ").replace(/\s+/g, " ").trim();
const cut = (s: string) => { const c = clean(s); return c.length > MAX ? c.slice(0, MAX - 1) + "…" : c; };

type Link = { href: string; text: string; label: string };
export type PageFacts = {
  titles: string[]; descriptions: string[]; lang: string; headings: { level: number; text: string }[];
  canonicals: string[]; robots: string[]; viewport: string; links: Link[]; linkCount: number;
  images: { total: number; noAlt: number; emptyAlt: number; noSize: number; sample: string };
  jsonld: { types: string[]; errors: number; blocks: number; firma: string[] }; blocking: number; alteBilder: number; neueBilder: number; words: number; scripts: number; prices: string[]; questions: number;
  /** Auswertung wegen extremer Verschachtelung vorzeitig beendet */
  stopped: boolean;
};

/** Browser selbst begrenzen die Tiefe auf 512. Der Parser wird bei sehr tiefen Bäumen quadratisch langsam. */
const MAX_DEPTH = 1500;
class TooDeep extends Error {}
const VOID_TEXT = new Set(["script", "style", "noscript", "template"]);

/** Liest gelieferte HTML-Angaben als Datenstrom. Kein DOM, keine Skriptausführung, linearer Aufwand. */
export function readPage(html: string): PageFacts {
  const f: PageFacts = {
    titles: [], descriptions: [], lang: "", headings: [], canonicals: [], robots: [], viewport: "", links: [], linkCount: 0,
    images: { total: 0, noAlt: 0, emptyAlt: 0, noSize: 0, sample: "" }, jsonld: { types: [], errors: 0, blocks: 0, firma: [] }, blocking: 0, alteBilder: 0, neueBilder: 0, words: 0, scripts: 0, prices: [], questions: 0, stopped: false,
  };
  let depth = 0, svg = 0, head = true, skip = 0, title: string | null = null, ld: string | null = null;
  let heading: { level: number; text: string } | null = null;
  let link: Link | null = null;
  let tail = "";
  const add = (cur: string, t: string) => (cur.length < 600 ? cur + t : cur);

  const parser = new Parser(
    {
      onopentag(name, a) {
        if (++depth > MAX_DEPTH) throw new TooDeep();
        if (name === "svg") svg++;
        if (name === "script") {
          if (/^application\/ld\+json/i.test(a.type ?? "")) { ld = ""; f.jsonld.blocks++; }
          else { f.scripts++; if (head && a.src && a.async === undefined && a.defer === undefined && !/module/i.test(a.type ?? "")) f.blocking++; }
        }
        if (name === "body") head = false;
        if (VOID_TEXT.has(name)) { skip++; return; }
        if (skip) return;
        if (name === "html") f.lang = clean(a.lang ?? a["xml:lang"] ?? "").slice(0, 35);
        else if (name === "title" && !svg) title = "";
        else if (name === "meta") {
          const n = (a.name ?? "").toLowerCase().trim();
          if (n === "description") f.descriptions.push(cut(a.content ?? ""));
          if (n === "robots" || n === "googlebot") f.robots.push(cut(a.content ?? "").toLowerCase());
          if (n === "viewport") f.viewport = cut(a.content ?? "");
        } else if (name === "link" && /(^|\s)canonical(\s|$)/i.test(a.rel ?? "")) f.canonicals.push((a.href ?? "").trim().slice(0, 2000));
        else if (/^h[1-6]$/.test(name)) heading = { level: +name[1], text: "" };
        else if (name === "a" && a.href !== undefined) { f.linkCount++; link = { href: a.href.trim().slice(0, 2000), text: "", label: clean(a["aria-label"] ?? a.title ?? "") }; }
        else if (name === "source" && /avif|webp/i.test(`${a.type ?? ""} ${a.srcset ?? ""}`)) f.neueBilder++;
        else if (name === "img") {
          f.images.total++;
          const quelle = `${a.src ?? ""} ${a.srcset ?? ""} ${a["data-src"] ?? ""}`;
          if (/\.(webp|avif)\b|[?&](fm|format)=(webp|avif)/i.test(quelle)) f.neueBilder++; else if (/\.(jpe?g|png|gif)\b/i.test(quelle)) f.alteBilder++;
          if (a.alt === undefined) { f.images.noAlt++; f.images.sample ||= (a.src ?? "").startsWith("data:") ? "eingebettetes Bild" : cut((a.src ?? "").split("?")[0].split("/").pop() ?? ""); }
          else if (!a.alt.trim()) f.images.emptyAlt++;
          if (!(/^\d+/.test(a.width ?? "") && /^\d+/.test(a.height ?? ""))) f.images.noSize++;
          if (a.alt) { if (link) link.text = add(link.text, ` ${a.alt} `); if (heading) heading.text = add(heading.text, ` ${a.alt} `); }
        }
      },
      ontext(t) {
        if (ld !== null) { if (ld.length < 300_000) ld += t; return; }
        if (skip) return;
        if (title !== null) { title = add(title, t); return; }
        if (svg) return;
        if (heading) heading.text = add(heading.text, t);
        if (link) link.text = add(link.text, t);
        const w = t.match(/[\p{L}\p{N}]{2,}/gu);
        if (w) f.words += w.length;
        const probe = tail + t;
        if (f.prices.length < 3) for (const m of probe.slice(0, 20_000).matchAll(/(?:\d{1,3}(?:\.\d{3})+|\d{1,6})(?:,\d{2}|,[–-])?\s?(?:€|Euro\b|EUR\b)/g)) if (f.prices.length < 3 && !f.prices.includes(clean(m[0]))) f.prices.push(clean(m[0]));
        tail = t.slice(-12);
      },
      onclosetag(name) {
        depth--;
        if (name === "svg" && svg) svg--;
        if (name === "script" && ld !== null) { readLd(ld, f); ld = null; }
        if (VOID_TEXT.has(name)) { if (skip) skip--; return; }
        if (skip) return;
        if (name === "title" && title !== null) { f.titles.push(cut(title)); title = null; }
        else if (/^h[1-6]$/.test(name) && heading) {
          heading.text = cut(heading.text);
          if (heading.text.endsWith("?")) f.questions++;
          if (f.headings.length < 500) f.headings.push(heading);
          heading = null;
        } else if (name === "a" && link) { link.text = cut(link.text); if (f.links.length < 3000) f.links.push(link); link = null; }
      },
    },
    { decodeEntities: true, lowerCaseTags: true, lowerCaseAttributeNames: true },
  );
  try { parser.write(html); parser.end(); } catch (e) { if (!(e instanceof TooDeep)) throw e; f.stopped = true; }
  return f;
}

function readLd(raw: string, f: PageFacts) {
  try {
    const stack: unknown[] = [JSON.parse(raw)];
    let steps = 0;
    while (stack.length && steps++ < 5000) {
      const n = stack.pop();
      if (Array.isArray(n)) { for (const c of n) stack.push(c); continue; }
      if (n && typeof n === "object") {
        const o = n as Record<string, unknown>;
        for (const t of [o["@type"]].flat()) if (typeof t === "string" && f.jsonld.types.length < 25) { const c = cut(t).slice(0, 60); if (!f.jsonld.types.includes(c)) f.jsonld.types.push(c); }
        if (o.name && (o.address || o.telephone || o.email || o.contactPoint)) for (const [k, t] of [["name", "Name"], ["address", "Anschrift"], ["telephone", "Telefon"], ["email", "E-Mail"], ["openingHours", "Öffnungszeiten"], ["openingHoursSpecification", "Öffnungszeiten"]]) if (o[k] && !f.jsonld.firma.includes(t)) f.jsonld.firma.push(t);
        for (const v of Object.values(o)) if (v && typeof v === "object") stack.push(v);
      }
    }
  } catch { f.jsonld.errors++; }
}

const GENERIC_TITLE = /^(home|homepage|startseite|start|willkommen|herzlich willkommen|index|untitled|unbenannt|meine (website|seite)|new page|neue seite)\b[\s!.|–-]*$/i;
const GENERIC_LINK = /^(hier|hier klicken|klicken sie hier|mehr|mehr erfahren|mehr lesen|weiter|weiterlesen|weitere infos?|link|details|read more|more|click here|»|›|→|>+)[\s.…!:»›→>]*$/i;

/** Zuordnung der Kriterien zu den Teilbereichen. Offen dokumentiert auf der Methodikseite. */
export const kategorieVon: Record<string, Kategorie> = {
  titel: "seo", "titel-aussage": "seo", beschreibung: "seo", h1: "seo", noindex: "seo", "noindex-header": "seo", links: "seo", linktexte: "seo", alt: "seo", "titel-eindeutig": "seo", "seiten-angaben": "seo",
  abruf: "technik", https: "technik", robots: "technik", canonical: "technik", sitemap: "technik", "defekte-links": "technik", jsonld: "technik", sprache: "technik",
  antwortzeit: "performance", blockierend: "performance", bildformate: "performance", bildmasse: "performance", ladezeit: "performance", viewport: "mobil", zoom: "mobil", telefon: "mobil",
  text: "ki", struktur: "ki", "ki-bots": "ki", firma: "ki", anbieter: "ki",
};
export const kategorieNamen: Record<Kategorie, string> = { seo: "SEO", technik: "Technik", performance: "Performance", mobil: "Mobile Optimierung", ki: "KI-Lesbarkeit" };
/** Gewichteter Anteil erfüllter Kriterien, 0–100. Nur „erfüllt“ und „verbessern“ zählen. */
export const wert = (f: Finding[]): number | null => { const z = f.filter((x) => x.status === "erfuellt" || x.status === "offen"), g = z.reduce((a, x) => a + x.gewicht, 0); return z.length >= 2 ? Math.round((z.filter((x) => x.status === "erfuellt").reduce((a, x) => a + x.gewicht, 0) / g) * 100) : null; };
export function bewerte(r: Report): Report {
  const teilwerte = (Object.keys(kategorieNamen) as Kategorie[]).map((key): Teilwert => { const f = r.findings.filter((x) => x.kategorie === key), z = f.filter((x) => x.status === "erfuellt" || x.status === "offen"); return { key, name: kategorieNamen[key], wert: wert(f), erfuellt: z.filter((x) => x.status === "erfuellt").length, pruefbar: z.length }; });
  // Weitere Seiten derselben Website
  const TITEL = { sitemap: "Sitemap vorhanden", "defekte-links": "Interne Links funktionieren", "titel-eindeutig": "Jede Seite hat einen eigenen Titel", "seiten-angaben": "Beschreibung und Hauptüberschrift auf weiteren Seiten" };
  if (!website) for (const [id, ti] of Object.entries(TITEL)) add(id, "Weitere Seiten", ti, file ? "entfaellt" : "unbekannt", 4, file ? "Bei einer einzelnen Datei nicht prüfbar." : "Weitere Seiten wurden nicht geprüft.");
  else {
    const w = website, n = w.seiten.length;
    add("sitemap", "Weitere Seiten", TITEL.sitemap, w.sitemap === "gefunden" ? "erfuellt" : w.sitemap === "fehlt" ? "offen" : "unbekannt", 4, w.sitemap === "gefunden" ? "Eine XML-Sitemap ist abrufbar." : w.sitemap === "fehlt" ? "Weder in der robots.txt noch unter /sitemap.xml haben wir eine Sitemap gefunden." : "Die Sitemap ließ sich nicht auswerten.",
      { auswirkung: "Suchmaschinen finden neue oder schlecht verlinkte Seiten später.", massnahme: "Sitemap vom Website-System erzeugen lassen und in der robots.txt nennen.", aufwand: "ca. 20 Minuten" });
    const de = w.links.defekt;
    add("defekte-links", "Weitere Seiten", TITEL["defekte-links"], !w.links.geprueft ? "unbekannt" : de.length ? "offen" : "erfuellt", 7, !w.links.geprueft ? "Es ließen sich keine internen Links prüfen." : de.length ? `${de.length} von ${w.links.geprueft} geprüften internen Links ${de.length === 1 ? "führt" : "führen"} auf eine Fehlerseite.` : `Alle ${w.links.geprueft} geprüften internen Links antworten.`,
      { beleg: de.slice(0, 3).map((x) => `${cut(x.pfad)} (${x.status})`).join(" · ") || undefined, auswirkung: "Besucher landen auf einer Fehlerseite und Suchmaschinen verlieren den Weg zu weiteren Inhalten.", massnahme: "Links korrigieren oder die alten Adressen auf passende Seiten weiterleiten.", aufwand: `ca. ${Math.max(15, de.length * 10)} Minuten` });
    if (n < 2) { add("titel-eindeutig", "Weitere Seiten", TITEL["titel-eindeutig"], "entfaellt", 6, "Es wurde nur eine Seite geprüft."); add("seiten-angaben", "Weitere Seiten", TITEL["seiten-angaben"], "entfaellt", 5, "Es wurde nur eine Seite geprüft."); }
    else {
      const doppelt = [...new Set(w.seiten.map((x) => x.titel).filter((x, i, l) => x && l.indexOf(x) !== i))], ohne = w.seiten.slice(1).filter((x) => !x.beschreibung || !x.h1 || !x.titel);
      add("titel-eindeutig", "Weitere Seiten", TITEL["titel-eindeutig"], doppelt.length ? "offen" : "erfuellt", 6, doppelt.length ? `Unter ${n} geprüften Seiten kommt derselbe Titel mehrfach vor.` : `${n} geprüfte Seiten, kein Titel doppelt.`, { beleg: doppelt[0], auswirkung: "Google kann die Seiten im Suchergebnis schlechter unterscheiden.", massnahme: "Jeder Seite einen Titel geben, der genau ihren Inhalt nennt.", aufwand: "ca. 10 Minuten je Seite" });
      add("seiten-angaben", "Weitere Seiten", TITEL["seiten-angaben"], ohne.length ? "offen" : "erfuellt", 5, ohne.length ? `Bei ${ohne.length} von ${n - 1} weiteren Seiten fehlt Titel, Beschreibung oder H1.` : `Alle ${n - 1} weiteren geprüften Seiten haben Titel, Beschreibung und H1.`, { beleg: ohne[0]?.pfad, auswirkung: "Suchende sehen im Ergebnis zufällige Textausschnitte statt einer klaren Aussage.", massnahme: "Fehlende Angaben je Seite ergänzen.", aufwand: "ca. 15 Minuten je Seite" });
    }
  }

  // Performance: nur, was sich ohne Browser belegen lässt
  if (meta.antwortMs === undefined) add("antwortzeit", "Technik", "Antwortzeit des Servers", "entfaellt", 6, "Bei einer Datei nicht prüfbar.");
  else add("antwortzeit", "Technik", "Antwortzeit des Servers", meta.antwortMs <= 800 ? "erfuellt" : "offen", 6, `Die Antwort begann nach rund ${(meta.antwortMs / 1000).toLocaleString("de-DE", { maximumFractionDigits: 2 })} Sekunden. Ein einzelner Abruf von unserem Server.`, { auswirkung: "Der Browser kann erst nach dieser Zeit mit dem Aufbau beginnen.", massnahme: "Seitencache einschalten und Hosting prüfen. Danach mehrfach messen.", aufwand: "ca. 1–2 Stunden" });
  add("blockierend", "Technik", "Skripte bremsen den Aufbau nicht", p.blocking > 3 ? "offen" : "erfuellt", 5, p.blocking ? `${p.blocking === 1 ? "1 Skript" : `${p.blocking} Skripte`} im Kopf der Seite ${p.blocking === 1 ? "hält" : "halten"} den Aufbau an.` : "Keine blockierenden Skripte im Kopf der Seite.", { auswirkung: "Der Bildschirm bleibt weiß, bis alle Skripte geladen sind.", massnahme: "Skripte mit defer laden und nicht benötigte entfernen.", aufwand: "ca. 1–2 Stunden" });
  if (p.alteBilder + p.neueBilder === 0) add("bildformate", "Links und Bilder", "Moderne Bildformate", shell ? "unbekannt" : "entfaellt", 4, shell ? NIE : "Keine Bilddateien mit erkennbarem Format.");
  else { const schlecht = p.alteBilder >= 3 && p.neueBilder === 0; add("bildformate", "Links und Bilder", "Moderne Bildformate", schlecht ? "offen" : p.neueBilder ? "erfuellt" : "entfaellt", 4, schlecht ? `${p.alteBilder} Bilder sind als JPG, PNG oder GIF eingebunden, keines als WebP oder AVIF.` : p.neueBilder ? "WebP oder AVIF wird verwendet." : "Zu wenige Bilder für eine Aussage.", { auswirkung: "Größere Dateien laden auf dem Smartphone spürbar langsamer.", massnahme: "Bilder verkleinern und als WebP oder AVIF ausliefern.", aufwand: "ca. 1–2 Stunden" }); }
  const gesperrt = /user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0*)?(\D|$)/i.test(p.viewport);
  add("zoom", "Technik", "Vergrößern auf dem Smartphone möglich", !p.viewport ? "entfaellt" : gesperrt ? "offen" : "erfuellt", 4, !p.viewport ? "Ohne Viewport-Angabe nicht prüfbar." : gesperrt ? "Die Seite sperrt das Vergrößern mit zwei Fingern." : "Das Vergrößern ist nicht gesperrt.", { beleg: gesperrt ? p.viewport : undefined, auswirkung: "Menschen mit schwächeren Augen können Text nicht heranholen.", massnahme: "user-scalable=no und maximum-scale aus der Viewport-Angabe entfernen.", aufwand: "ca. 10 Minuten" });
  const tel = p.links.some((l) => /^tel:/i.test(l.href));
  add("telefon", "Technik", "Telefonnummer ist antippbar", tel ? "erfuellt" : shell ? "unbekannt" : "manuell", 3, tel ? "Mindestens eine Telefonnummer ist als Link angelegt." : shell ? NIE : "Kein Telefon-Link gefunden. Wenn Sie angerufen werden möchten, sollte die Nummer antippbar sein.");
  if (meta.robots) { const zu = [!meta.robots.oaiSearch && "OAI-SearchBot (ChatGPT-Suche)", !meta.robots.perplexity && "PerplexityBot"].filter(Boolean); add("ki-bots", "Indexierung", "KI-Suchen dürfen die Seite abrufen", zu.length ? "offen" : "erfuellt", 6, zu.length ? `Laut robots.txt gesperrt: ${zu.join(" und ")}.` : "OAI-SearchBot und PerplexityBot sind nicht gesperrt.", { auswirkung: "Diese Dienste können den Inhalt der Seite nicht selbst abrufen.", massnahme: "Entscheiden, ob die Sperre gewollt ist. Wenn nicht: Regel in der robots.txt entfernen.", aufwand: "ca. 15 Minuten" }); }
  else add("ki-bots", "Indexierung", "KI-Suchen dürfen die Seite abrufen", file ? "entfaellt" : "unbekannt", 6, file ? "Bei einer Datei nicht prüfbar." : "Die robots.txt war nicht auswertbar.");
  const fa = p.jsonld.firma;
  add("firma", "Angaben zum Anbieter", "Unternehmensangaben maschinenlesbar", fa.length >= 2 ? "erfuellt" : shell && !p.jsonld.blocks ? "unbekannt" : "offen", 5, fa.length >= 2 ? `In den strukturierten Daten stehen: ${fa.join(", ")}.` : "Name, Anschrift oder Kontakt stehen nicht zusammenhängend in strukturierten Daten.", { auswirkung: "Suchsysteme müssen Ihre Unternehmensangaben aus dem Fließtext erraten.", massnahme: "Auf der Startseite Organization oder LocalBusiness als JSON-LD mit echten Angaben ergänzen.", aufwand: "ca. 30 Minuten" });

  const darf = (ok: boolean) => (ok ? "darf die Seite abrufen" : "ist gesperrt");
  const ki = meta.robots ? ` Laut robots.txt gilt: OAI-SearchBot (ChatGPT-Suche) ${darf(meta.robots.oaiSearch)}, PerplexityBot ${darf(meta.robots.perplexity)}. Eine Erwähnung folgt daraus nicht.` : "";
  const manual = [
    { frage: "Ist die Seite wirklich bei Google aufgenommen?", weg: "In der Google Search Console die Adresse in der URL-Prüfung eingeben." },
    { frage: "Nennen KI-Suchen Ihr Unternehmen?", weg: `Neutrale Kundenfragen mehrfach in Google, ChatGPT und Perplexity stellen und Datum, Antwort und Quelle notieren.${ki}` },
    { frage: "Lädt die Seite schnell genug?", weg: "Mit PageSpeed Insights auf dem Smartphone-Profil messen. Dabei Labor- und echte Nutzerdaten unterscheiden." },
  ];
  return bewerte({ version: RULES_VERSION, checkedAt: now.toISOString(), meta, findings: out, manual, website, fulfilled: 0, checkable: 0, openChecks: 0, tasks: [], gesamt: null, teilwerte: [] });
}

/** Ergänzt das Ergebnis von Google PageSpeed Insights als Kriterium. Ohne Messung bleibt der Report unverändert. */
export function mitLadezeit(r: Report): Report {
  const ms = r.speed?.field?.lcpMs ?? r.speed?.lab?.lcpMs;
  if (ms === undefined) return r;
  const feld = r.speed?.field?.lcpMs !== undefined, ok = ms <= 2500;
  return bewerte({ ...r, findings: [...r.findings.filter((f) => f.id !== "ladezeit"), { id: "ladezeit", group: "Technik", kategorie: "performance", title: "Hauptinhalt erscheint zügig", status: ok ? "erfuellt" : "offen", gewicht: 8, befund: `Größter Inhalt sichtbar nach ${(ms / 1000).toLocaleString("de-DE", { maximumFractionDigits: 1 })} Sekunden (${feld ? "echte Nutzerdaten" : "Labormessung"} von Google PageSpeed Insights).`, auswirkung: "Besucher warten, bevor sie den Hauptinhalt sehen.", massnahme: "Größtes Bild verkleinern, früh laden und blockierende Skripte entfernen.", aufwand: "ca. 2–4 Stunden" }] });
}

/** Entfernt Zugangsdaten, Parameter und Anker, bevor eine Adresse angezeigt oder weitergegeben wird. */
export function safeUrl(input: string): string {
  try { const u = new URL(input); return `${u.protocol}//${u.host}${u.pathname}`; } catch { return ""; }
}
