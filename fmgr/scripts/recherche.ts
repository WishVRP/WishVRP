/** Erzeugt docs/seo/seitenplan.csv, keyword-map.csv und themenideen.csv aus Seitenkonfiguration, Beiträgen und den beiden gepflegten Textlisten. */
import fs from "node:fs";
import { corePages } from "../src/config/pages";
import { allDocs } from "../src/lib/content";
const csv = (rows: (string | number)[][]) => "\ufeff" + rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";")).join("\r\n") + "\r\n";
const liste = (f: string) => fs.readFileSync(f, "utf8").split("\n").filter((l) => l && !l.startsWith("#")).map((l) => l.split("|"));
const STAND = "2026-12-28", docs = allDocs(), rein = (s: string) => s.replace(/<[^>]+>/g, "").replace(/\s+/g, " ");
const quelltext = (p: string) => { const f = `src/app${p === "/" ? "/" : p}page.tsx`; return fs.existsSync(f) ? fs.readFileSync(f, "utf8") : ""; };
const h1 = (t: string) => rein((/<PageHead[^>]*?title="([^"]+)"/.exec(t) ?? /<h1[^>]*>([\s\S]*?)<\/h1>/.exec(t))?.[1] ?? "").replace(/\{[^}]*\}/g, " ").trim();
const links = (t: string, self: string) => [...new Set([...t.matchAll(/(?:href="|\]\()(\/[a-z0-9/-]*\/)/g)].map((m) => m[1]).filter((x) => x !== self))].slice(0, 8).join(" ");
const probe: Record<string, string> = { "/": "Suchergebnis Vorher und Nachher, Auszug der Fallstudie", "/seo-check/": "Funktionierender Check", "/seo-check/methodik/": "Vollständige Regeltabelle", "/seo-check/beispielbericht/": "Berechneter Demobericht", "/seo-geo-optimierung/": "Arbeitsprobe Titel und Protokoll", "/webdesign/": "Seitenplan und Kundenwebsite Ulbrich", "/betreuung/": "Muster eines Monatsberichts", "/preise/": "Vergleichstabelle", "/arbeitsweise/": "Änderungsprotokoll", "/ergebnisse/": "Messmethode", "/ergebnisse/messermanufaktur-ulbrich/": "Freigegebene Search-Console-Werte" };
const plan: (string | number)[][] = [["url", "suchabsicht", "hauptbegriff", "verwandte_fragen", "title", "meta_description", "h1", "layout", "arbeitsprobe", "interne_links", "cta", "pruefdatum", "status"]];
for (const p of corePages) { const t = quelltext(p.path); plan.push([p.path, p.intent, p.term, "", p.title, p.description, p.path.includes("ulbrich") ? "Von 214 auf 462 Google-Klicks" : h1(t) || p.name, p.group === "werkzeug" ? "Werkzeug" : p.group === "recht" ? "Rechtstext" : "Kernseite", probe[p.path] ?? (p.group === "werkzeug" ? "Werkzeug mit Beispieldaten" : ""), links(t, p.path), p.cta, "2027-06-28", p.group === "recht" ? "Fachprüfung offen" : "fertig, Betreiberabnahme offen"]); }
for (const d of docs) plan.push([d.path, d.absicht, d.begriff, d.fragen.join(" | "), d.title, d.description, d.h1, d.art, d.probe, [...new Set([...d.naechste, ...links(d.body, d.path).split(" ")])].filter(Boolean).join(" "), d.cta, d.pruefen_bis, d.status === "freigegeben" ? "fertig, Betreiberabnahme offen" : d.status]);
fs.writeFileSync("docs/seo/seitenplan.csv", csv(plan));

const kopf = ["originalbegriff", "quelle", "datenart", "land", "zeitraum", "abrufdatum", "volumen_oder_spanne", "klicks", "impressionen", "position", "intent", "cluster", "url", "prioritaet", "begruendung", "status"];
const map: (string | number)[][] = [kopf], leer = ["", "", "", ""];
for (const [b, i, c, u, p, o] of liste("docs/seo/begriffe-beobachtet.txt")) map.push([b, "Websuche, öffentliche Ergebnisse", "qualitative Beobachtung", "Abfrage deutsch, Suchstandort des Werkzeugs USA", "Dezember (Weihnachtszeit)", STAND, ...leer, i, c, u, p, o, "zugeordnet"]);
for (const p of corePages.filter((x) => x.term && x.index)) map.push([p.term, "Redaktion FMGR", "Hypothese ohne Messwert", "DE", "", STAND, ...leer, p.intent, "Kernseite", p.path, ["/", "/seo-check/", "/seo-geo-optimierung/", "/webdesign/", "/preise/"].includes(p.path) ? "A" : "B", "Hauptbegriff der Seite, mit Keyword Planner und später Search Console prüfen", "Hypothese"]);
for (const d of docs) for (const [n, b] of [d.begriff, ...d.fragen].entries()) map.push([b, "Redaktion FMGR", "Hypothese ohne Messwert", "DE", "", STAND, ...leer, d.absicht, d.thema, d.path, d.art === "Themenseite" || d.art === "Kaufberatung" ? "A" : "B", n ? "Verwandte Frage, wird auf derselben Seite beantwortet" : "Hauptbegriff des Beitrags", "Hypothese"]);
for (const [b, i, c, , p, u] of [["SEO selbst prüfen", "direkt testen", "Check", "", "A", "/seo-check/"], ["Suchmaschinenoptimierung einmalig", "kaufen", "Einmalangebot", "", "A", "/seo-geo-optimierung/"], ["SEO Festpreis", "kaufen", "Einmalangebot", "", "A", "/seo-geo-optimierung/"], ["SEO ohne Abo", "kaufen", "Einmalangebot", "", "A", "/seo-geo-optimierung/"], ["Homepage erstellen lassen", "kaufen", "Neue Website", "", "A", "/webdesign/"], ["Google Snippet Vorschau", "direkt testen", "Werkzeuge", "", "B", "/tools/snippet-vorschau/"], ["Klickrate berechnen", "direkt testen", "Werkzeuge", "", "B", "/tools/ctr-rechner/"]]) map.push([b, "Redaktion FMGR", "Hypothese ohne Messwert", "DE", "", STAND, ...leer, i, c, u, p, "Variante mit gleicher Absicht, keine eigene Seite", "Hypothese"]);
fs.writeFileSync("docs/seo/keyword-map.csv", csv(map));

const ideen: (string | number)[][] = [["nr", "thema", "cluster", "suchabsicht", "prioritaet", "begruendung", "status", "ziel_url"]];
for (const d of docs) ideen.push([ideen.length, d.h1, d.thema, d.absicht, "A", "Teil der ersten Lieferung", "fertig, Betreiberabnahme offen", d.path]);
for (const p of corePages.filter((x) => x.group === "werkzeug")) ideen.push([ideen.length, p.name, "Werkzeuge", p.intent, "A", "Teil der ersten Lieferung", "fertig, Betreiberabnahme offen", p.path]);
for (const [t, c, a, p, b, s, z] of liste("docs/seo/themenideen.txt")) ideen.push([ideen.length, t, c, a, p, b, s, z]);
fs.writeFileSync("docs/seo/themenideen.csv", csv(ideen));
console.log(`${plan.length - 1} Seiten, ${map.length - 1} Begriffe, ${ideen.length - 1} Themenideen`);
