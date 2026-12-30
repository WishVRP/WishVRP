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
  const count = (...s: Status[]) => r.findings.filter((f) => s.includes(f.status)).length;
  return { ...r, teilwerte, gesamt: wert(r.findings.filter((f) => f.kategorie)), fulfilled: count("erfuellt"), checkable: count("erfuellt", "offen"), openChecks: count("manuell", "unbekannt") + r.manual.length, tasks: r.findings.filter((f) => f.status === "offen").sort((a, b) => b.gewicht - a.gewicht).slice(0, 3) };
}

export function evaluate(html: string, meta: FetchMeta, now = new Date(), website?: SiteFacts): Report {
  const p = readPage(html);
  if (p.stopped) meta = { ...meta, truncated: true };
  const out: Finding[] = [];
  const add = (id: string, group: Group, title: string, status: Status, gewicht: number, befund: string, rest: Partial<Finding> = {}) =>
    out.push({ id, group, title, status, gewicht, befund, kategorie: kategorieVon[id], ...rest });
  const file = meta.mode === "datei";
  /** Wenig Text, aber Skripte: Inhalt entsteht vermutlich erst im Browser. Dann urteilen wir nicht. */
  const shell = p.words < 50 && p.scripts > 0;
  const NIE = "Im gelieferten HTML nicht erkennbar. Vermutlich entsteht der Inhalt erst durch JavaScript im Browser.";

  // Abruf
  if (file) {
    add("abruf", "Abruf", "Seite ist abrufbar", "entfaellt", 10, "Bei einer Datei nicht prüfbar.");
    add("https", "Abruf", "Verschlüsselte Verbindung (HTTPS)", "entfaellt", 9, "Bei einer Datei nicht prüfbar.");
  } else {
    add("abruf", "Abruf", "Seite ist abrufbar", "erfuellt", 10, `Die Seite antwortet mit Status ${meta.status ?? 200}${meta.redirects ? ` nach ${meta.redirects} Weiterleitung${meta.redirects > 1 ? "en" : ""}` : ""}.`);
    add("https", "Abruf", "Verschlüsselte Verbindung (HTTPS)", meta.https ? "erfuellt" : "offen", 9, meta.https ? "Die Seite wird über HTTPS ausgeliefert." : "Die Seite wird ohne HTTPS ausgeliefert.", {
      auswirkung: "Browser können die Seite als „nicht sicher“ kennzeichnen. Formulardaten wären unverschlüsselt.", massnahme: "SSL-Zertifikat im Hosting aktivieren und alle Aufrufe auf https:// weiterleiten.", aufwand: "ca. 30–60 Minuten",
    });
  }

  // Inhalt
  const t = p.titles[0] ?? "";
  add("titel", "Inhalt", "Seitentitel vorhanden", t && p.titles.length === 1 ? "erfuellt" : "offen", 10,
    !t ? "Es gibt keinen Seitentitel." : p.titles.length > 1 ? `Es gibt ${p.titles.length} Seitentitel im HTML.` : "Ein Seitentitel ist vorhanden.",
    { beleg: t || undefined, auswirkung: "Der Titel ist oft die Überschrift Ihres Suchergebnisses. Fehlt er, wählt Google selbst einen Text.", massnahme: "Genau einen Titel vergeben, der Leistung und Firma nennt.", aufwand: "ca. 10 Minuten" });
  if (!t) add("titel-aussage", "Inhalt", "Seitentitel nennt das Thema", "entfaellt", 8, "Ohne Titel nicht prüfbar.");
  else {
    const generic = GENERIC_TITLE.test(t);
    add("titel-aussage", "Inhalt", "Seitentitel nennt das Thema", generic ? "offen" : "erfuellt", 9, generic ? "Der Titel ist sehr allgemein und nennt keine Leistung." : "Der Titel geht über „Startseite“ oder „Willkommen“ hinaus. Ob er zum Angebot passt, beurteilt am besten ein Mensch.",
      { beleg: t, auswirkung: "Suchende erkennen nicht, was sie auf der Seite erwartet.", massnahme: "Leistung zuerst nennen, dann Besonderheit oder Ort, zuletzt den Firmennamen.", aufwand: "ca. 15 Minuten" });
  }
  const d = p.descriptions[0] ?? "";
  add("beschreibung", "Inhalt", "Meta-Beschreibung vorhanden", d && p.descriptions.length === 1 ? "erfuellt" : "offen", 6, !d ? "Es gibt keine Meta-Beschreibung." : p.descriptions.length > 1 ? `Es gibt ${p.descriptions.length} Meta-Beschreibungen.` : "Eine Beschreibung ist vorhanden.",
    { beleg: d || undefined, auswirkung: "Google kann den Text im Suchergebnis nutzen, wählt aber häufig auch einen Ausschnitt aus der Seite.", massnahme: "In ein bis zwei Sätzen sagen, was es gibt, für wen und was als Nächstes möglich ist.", aufwand: "ca. 15 Minuten" });
  add("sprache", "Inhalt", "Sprache ist angegeben", /^[a-z]{2,3}(-[a-z0-9]+)*$/i.test(p.lang) ? "erfuellt" : "offen", 3, p.lang ? `Angegebene Sprache: ${p.lang}` : "Im HTML fehlt die Sprachangabe.",
    { auswirkung: "Vorleseprogramme wählen sonst möglicherweise die falsche Aussprache.", massnahme: "Im <html>-Element lang=\"de\" ergänzen.", aufwand: "ca. 5 Minuten" });
  const h1 = p.headings.filter((h) => h.level === 1 && h.text);
  if (!h1.length && shell) add("h1", "Inhalt", "Hauptüberschrift (H1)", "unbekannt", 8, NIE);
  else add("h1", "Inhalt", "Hauptüberschrift (H1)", h1.length ? "erfuellt" : "offen", 8, !h1.length ? "Es gibt keine Hauptüberschrift mit Text." : h1.length === 1 ? "Eine Hauptüberschrift ist vorhanden." : `Es gibt ${h1.length} Hauptüberschriften. Das ist erlaubt, eine einzige ist meist klarer.`,
    { beleg: h1[0]?.text, auswirkung: "Besucher und Suchsysteme erkennen das Thema der Seite schlechter.", massnahme: "Eine Überschrift als H1 auszeichnen, die das Angebot der Seite benennt.", aufwand: "ca. 15 Minuten" });
  if (p.headings.length < 2) add("struktur", "Inhalt", "Reihenfolge der Überschriften", shell ? "unbekannt" : "entfaellt", 3, shell ? NIE : "Zu wenige Überschriften für eine Aussage.");
  else {
    const jump = p.headings.find((h, i) => i > 0 && h.level > p.headings[i - 1].level + 1);
    add("struktur", "Inhalt", "Reihenfolge der Überschriften", jump ? "offen" : "erfuellt", 3, jump ? "Eine Überschriftenebene wird übersprungen." : `${p.headings.length} Überschriften ohne übersprungene Ebene.`,
      { beleg: jump ? `H${jump.level}: ${jump.text || "(leer)"}` : undefined, auswirkung: "Die Gliederung ist für Vorleseprogramme schwerer nachvollziehbar.", massnahme: "Ebenen der Reihe nach verwenden: H1, H2, H3. Die Größe gehört ins Design, nicht in die Ebene.", aufwand: "ca. 30 Minuten" });
  }
  add("text", "Inhalt", "Lesbarer Text im HTML", p.words >= 100 ? "erfuellt" : shell ? "unbekannt" : "offen", 8, p.words >= 100 ? `Rund ${p.words} Wörter stehen direkt im HTML.` : shell ? NIE : `Nur rund ${p.words} Wörter stehen im HTML.`,
    { auswirkung: "Ohne Text können Besucher und Suchsysteme Ihr Angebot kaum einordnen.", massnahme: "Leistung, Ablauf, Preisrahmen und Kontakt als normalen Text ergänzen, nicht nur im Bild.", aufwand: "ca. 2–3 Stunden" });

  // Indexierung
  const noindex = p.robots.find((r) => /\b(noindex|none)\b/.test(r));
  add("noindex", "Indexierung", "Kein Ausschluss im HTML", noindex ? "offen" : "erfuellt", 10, noindex ? "Die Seite bittet Suchmaschinen, sie nicht aufzunehmen." : "Kein noindex im HTML. Die Seite könnte also aufgenommen werden. Ob sie es ist, zeigt nur die Search Console.",
    { beleg: noindex, auswirkung: "Google nimmt die Seite nicht in die Suche auf, solange der Hinweis besteht.", massnahme: "Klären, ob der Ausschluss gewollt ist. Wenn nicht: noindex entfernen.", aufwand: "ca. 15 Minuten" });
  if (file) add("noindex-header", "Indexierung", "Kein Ausschluss durch den Server", "entfaellt", 10, "Server-Angaben sind in einer Datei nicht enthalten.");
  else {
    const x = /\b(noindex|none)\b/i.test(meta.xRobots ?? "");
    add("noindex-header", "Indexierung", "Kein Ausschluss durch den Server", x ? "offen" : "erfuellt", 10, x ? "Der Server sendet einen Ausschluss (X-Robots-Tag)." : "Der Server sendet kein noindex.",
      { beleg: x ? cut(meta.xRobots!) : undefined, auswirkung: "Google nimmt die Seite nicht in die Suche auf, solange der Hinweis besteht.", massnahme: "X-Robots-Tag in der Serverkonfiguration prüfen.", aufwand: "ca. 30 Minuten" });
  }
  if (meta.robots) add("robots", "Indexierung", "robots.txt erlaubt Google den Abruf", meta.robots.googlebot ? "erfuellt" : "offen", 9, !meta.robots.found ? "Es gibt keine robots.txt. Damit ist der Abruf nicht eingeschränkt." : meta.robots.googlebot ? "Googlebot darf diese Seite abrufen." : "Googlebot darf diese Seite laut robots.txt nicht abrufen.",
    { auswirkung: "Google kann den Inhalt dann nicht lesen. Die Adresse kann trotzdem ohne Beschreibung in der Suche auftauchen.", massnahme: "Sperre in der robots.txt prüfen und bei Bedarf entfernen.", aufwand: "ca. 15 Minuten" });
  else add("robots", "Indexierung", "robots.txt erlaubt Google den Abruf", file ? "entfaellt" : "unbekannt", 9, file ? "Bei einer Datei nicht prüfbar." : "Die robots.txt war nicht auswertbar.");
  const can = [...new Set(p.canonicals)];
  if (!can.length) add("canonical", "Indexierung", "Bevorzugte Adresse (Canonical)", "entfaellt", 4, "Keine Angabe vorhanden. Das ist kein Fehler, hilft aber, wenn derselbe Inhalt unter mehreren Adressen steht.");
  else {
    let same: boolean | null = null, bad = can.length > 1;
    try {
      const target = new URL(can[0], meta.mode === "datei" ? undefined : meta.shownUrl);
      if (!/^https?:$/.test(target.protocol)) bad = true;
      if (!file) { const o = new URL(meta.shownUrl); same = o.host === target.host && o.pathname.replace(/\/$/, "") === target.pathname.replace(/\/$/, ""); }
    } catch { bad = true; }
    add("canonical", "Indexierung", "Bevorzugte Adresse (Canonical)", bad ? "offen" : same === false ? "manuell" : "erfuellt", 7,
      can.length > 1 ? "Es gibt mehrere, unterschiedliche Angaben." : bad ? "Die Angabe ist keine gültige Webadresse." : same === false ? "Die Seite verweist auf eine andere Adresse. Das kann gewollt sein. Bitte prüfen." : "Eine Angabe ist vorhanden und eindeutig.",
      { beleg: cut(can[0].split("?")[0]), auswirkung: "Google ignoriert widersprüchliche Angaben oder bevorzugt eine andere Adresse.", massnahme: "Genau eine vollständige Adresse der gewünschten Seite angeben.", aufwand: "ca. 30 Minuten" });
  }

  // Links und Bilder
  let internal = 0; const generic: string[] = []; let empty = 0;
  for (const l of p.links) {
    let same = false;
    if (/^(mailto|tel|javascript|data):/i.test(l.href) || l.href.startsWith("#") || !l.href) continue;
    try { same = file ? !/^(https?:)?\/\//i.test(l.href) : new URL(l.href, meta.shownUrl).host.replace(/^www\./, "") === new URL(meta.shownUrl).host.replace(/^www\./, ""); } catch { continue; }
    if (same) internal++;
    const name = l.text || l.label;
    if (!name) empty++; else if (GENERIC_LINK.test(name) && !l.label) generic.push(name);
  }
  add("links", "Links und Bilder", "Links zu weiteren eigenen Seiten", internal ? "erfuellt" : shell ? "unbekannt" : "offen", 5, internal ? `${internal === 1 ? "1 interner Link" : `${internal} interne Links`} gefunden.` : shell ? NIE : "Es wurden keine internen Links gefunden.",
    { auswirkung: "Besucher und Suchsysteme finden weitere Seiten schlechter.", massnahme: "Passende Leistungen, Preise und Kontakt als normale Links einbauen.", aufwand: "ca. 30 Minuten" });
  if (!p.links.length) add("linktexte", "Links und Bilder", "Verständliche Linktexte", shell ? "unbekannt" : "entfaellt", 3, shell ? NIE : "Keine Links vorhanden.");
  else {
    const n = generic.length + empty;
    add("linktexte", "Links und Bilder", "Verständliche Linktexte", n ? "offen" : "erfuellt", empty ? 5 : 3, n ? `${n} von ${p.links.length} Links sagen nicht, wohin sie führen${empty ? ` (${empty} davon ohne Text)` : ""}.` : "Alle gefundenen Links haben einen aussagekräftigen Text.",
      { beleg: generic[0] ? `„${generic[0]}“` : undefined, auswirkung: "Wer Links vorgelesen bekommt oder überfliegt, versteht das Ziel nicht.", massnahme: "Linktext nach dem Ziel benennen, zum Beispiel „Preise für Schmiedekurse“.", aufwand: "ca. 30 Minuten" });
  }
  const im = p.images;
  if (!im.total) { for (const [id, ti] of [["alt", "Bildbeschreibungen (Alt-Texte)"], ["bildmasse", "Bildgrößen im HTML angegeben"]]) add(id, "Links und Bilder", ti, shell ? "unbekannt" : "entfaellt", 4, shell ? NIE : "Keine Bilder im HTML."); }
  else {
    add("alt", "Links und Bilder", "Bildbeschreibungen (Alt-Texte)", im.noAlt ? "offen" : "erfuellt", 6, `${im.total === 1 ? "1 Bild" : `${im.total} Bilder`}, davon ohne Alt-Attribut: ${im.noAlt}. Als dekorativ gekennzeichnet (leer, das ist erlaubt): ${im.emptyAlt}.`,
      { beleg: im.sample || undefined, auswirkung: "Blinde Menschen erfahren nicht, was das Bild zeigt. Der Bildersuche fehlt ein Hinweis.", massnahme: "Informative Bilder kurz beschreiben. Reine Schmuckbilder mit leerem alt=\"\" kennzeichnen.", aufwand: `ca. ${Math.max(10, Math.min(120, im.noAlt * 3))} Minuten` });
    add("bildmasse", "Links und Bilder", "Bildgrößen im HTML angegeben", im.noSize ? "manuell" : "erfuellt", 4, im.noSize ? `Bilder ohne Breite und Höhe im HTML: ${im.noSize} von ${im.total}. Der Platz kann auch per CSS reserviert sein.` : "Alle Bilder nennen Breite und Höhe.");
  }

  // Technik
  add("viewport", "Technik", "Darstellung auf Smartphones vorbereitet", /width\s*=\s*device-width/i.test(p.viewport) ? "erfuellt" : "offen", 8, p.viewport ? "Eine Viewport-Angabe ist vorhanden." : "Die Viewport-Angabe fehlt.",
    { beleg: p.viewport || undefined, auswirkung: "Smartphones zeigen die Seite verkleinert wie am Desktop.", massnahme: "Viewport-Angabe ergänzen und die mobile Ansicht danach wirklich prüfen.", aufwand: "ab 10 Minuten, bei altem Design deutlich mehr" });
  add("jsonld", "Technik", "Strukturierte Daten fehlerfrei lesbar", !p.jsonld.blocks ? "entfaellt" : p.jsonld.errors ? "offen" : "erfuellt", 4,
    !p.jsonld.blocks ? "Keine JSON-LD-Daten vorhanden. Sie sind freiwillig." : p.jsonld.errors ? `${p.jsonld.errors} von ${p.jsonld.blocks} Blöcken sind kein gültiges JSON.` : `${p.jsonld.blocks} Block${p.jsonld.blocks > 1 ? "e" : ""} mit gültiger Syntax.`,
    { beleg: p.jsonld.types.length ? `Typen: ${p.jsonld.types.slice(0, 8).join(", ")}` : undefined, auswirkung: "Suchmaschinen können fehlerhafte Blöcke nicht verwenden.", massnahme: "Den Block mit unserem JSON-LD-Prüfer korrigieren.", aufwand: "ca. 20 Minuten" });

  // Anbieter
  const hay = p.links.map((l) => `${l.text} ${l.label} ${l.href}`.toLowerCase());
  const imprint = hay.some((h) => /impressum|imprint|legal-notice/.test(h));
  const contact = hay.some((h) => /kontakt|contact|mailto:|tel:/.test(h));
  add("anbieter", "Angaben zum Anbieter", "Impressum und Kontakt verlinkt", imprint && contact ? "erfuellt" : shell ? "unbekannt" : "offen", 6,
    imprint && contact ? "Links zu Impressum und Kontakt sind erkennbar." : shell ? NIE : `Nicht erkennbar: ${[!imprint && "Impressum", !contact && "Kontakt"].filter(Boolean).join(" und ")}.`,
    { auswirkung: "Besucher wissen nicht, wer hinter dem Angebot steht oder wie sie Sie erreichen.", massnahme: "Impressum und Kontakt von jeder Seite aus verlinken.", aufwand: "ca. 20 Minuten" });
  add("antworten", "Angaben zum Anbieter", "Antworten zu Angebot und Preis", "manuell", 2,
    `${p.prices.length ? "Preisangabe im Text erkannt." : "Keine Preisangabe im Text erkannt."} ${p.questions ? `${p.questions} Überschriften sind als Frage formuliert.` : ""} Ob die wichtigsten Kundenfragen beantwortet sind, muss ein Mensch lesen.`.replace(/\s+/g, " "),
    { beleg: p.prices.length ? p.prices.join(" · ") : undefined });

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
