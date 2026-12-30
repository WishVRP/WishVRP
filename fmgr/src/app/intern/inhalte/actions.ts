"use server";
import { waLink } from "@/config/kontakt";
import { redirect } from "next/navigation";
import { z } from "zod";
import { designs } from "@/config/designs";
import { faqVorgabe, gruppen, type Frage, type Gruppe } from "@/config/faq";
import { einsetzen, leistungKeys, standard, type Pflege } from "@/config/katalog";
import { corePages } from "@/config/pages";
import { referenzSchema, ULBRICH, type Referenz } from "@/config/referenzen";
import { alleBeitraege, type Eigen } from "@/lib/artikel";
import { allDocs, artikelSchema } from "@/lib/content";
import { q } from "@/lib/db";
import { betreiberFelder, speichereInhalt, type Betreiber, type Zusatz } from "@/lib/inhalte";
import type { SeoPflege } from "@/lib/seo";
import { requireAdmin } from "@/lib/session";

class Eingabe extends Error {}
const t = (f: FormData, k: string, max = 4000) => String(f.get(k) ?? "").replace(/\r\n/g, "\n").trim().slice(0, max);
const zeilen = (f: FormData, k: string) => t(f, k).split("\n").map((x) => x.trim()).filter(Boolean);
const zahl = (s: string) => (/^\d+$/.test(s) ? Number(s) : NaN);
/** Betrag in deutscher Schreibweise: 249 / 249,00 / 1.249,50 */
const cent = (s: string, was: string) => { if (!/^(\d{1,3}(\.\d{3})+|\d{1,6})(,\d{1,2})?$/.test(s)) throw new Eingabe(`${was}: Bitte einen Betrag wie 249 oder 249,50 eingeben.`); const c = Math.round(Number(s.replace(/\./g, "").replace(",", ".")) * 100); if (c < 100) throw new Eingabe(`${was}: Der Betrag ist zu niedrig.`); return c; };
/** Frisch lesen, damit eine Änderung nie auf einem veralteten Zwischenspeicher aufbaut. */
const lies = async <T,>(key: string) => (await q<{ value: T }>("select value from inhalte where key=$1", [key]))[0]?.value;
const texte = (...x: string[]) => { for (const s of x) try { einsetzen(standard, s); } catch { throw new Eingabe(`Unbekannter Platzhalter in „${s.slice(0, 60)}“. Erlaubt sind zum Beispiel {seo}, {onepager} und {minuten}.`); } };

async function mache(b: string, ok: string, fn: (von: string) => Promise<void>, dazu = "") {
  const u = await requireAdmin(); let m = ok, art = "";
  try { await fn(u.name); } catch (e) { if (!(e instanceof Eingabe)) throw e; m = e.message; art = "&art=fehler"; }
  redirect(`/intern/inhalte/?b=${b}${dazu}&meldung=${encodeURIComponent(m)}${art}`);
}
const zuruecksetzbar = ["katalog", "faq", "seo", "zusatz"] as const;
export const zuruecksetzen = async (f: FormData) => mache(t(f, "b", 20), "Die Vorgaben gelten wieder.", async (von) => { const k = zuruecksetzbar.find((x) => x === t(f, "key")); if (!k) throw new Eingabe("Unbekannter Bereich."); if (f.get("sicher") !== "ja") throw new Eingabe("Bitte das Zurücksetzen mit dem Haken bestätigen."); await speichereInhalt(k, null, von); });

export const leistungSpeichern = async (f: FormData) => mache("leistungen", "Gespeichert. Neue Angebote nutzen ab sofort diese Angaben.", async (von) => {
  const key = leistungKeys.find((x) => x === t(f, "key")); if (!key) throw new Eingabe("Unbekannte Leistung.");
  const name = t(f, "name", 80), kurz = t(f, "kurz", 80), nutzen = t(f, "nutzen", 400), fuer = t(f, "fuer", 300), grenzen = zeilen(f, "grenzen"), nicht = zeilen(f, "nicht"), kunde = zeilen(f, "kunde");
  if (!name || !nutzen || !fuer || !grenzen.length) throw new Eingabe("Name, Nutzen, Zielgruppe und Grenzen dürfen nicht leer sein.");
  const p = (await lies<Pflege>("katalog")) ?? {};
  await speichereInhalt("katalog", { ...p, leistungen: { ...p.leistungen, [key]: { name, kurz: kurz || name, cents: cent(t(f, "preis"), name), nutzen, fuer, grenzen, nicht, kunde } } } satisfies Pflege, von);
});
export const supportSpeichern = async (f: FormData) => mache("leistungen", "Support gespeichert. Laufende Verträge behalten ihren Preis.", async (von) => {
  const minuten = zahl(t(f, "minuten")); if (!(minuten >= 5 && minuten <= 600)) throw new Eingabe("Minuten bitte zwischen 5 und 600 angeben.");
  const stufen = [1, 2, 3].map((n) => ({ ab: t(f, `ab${n}`), prozent: t(f, `prozent${n}`) })).filter((s) => s.ab || s.prozent).map((s) => ({ ab: zahl(s.ab), prozent: zahl(s.prozent) })).sort((a, b) => a.ab - b.ab);
  if (stufen.some((s) => !(s.ab >= 2 && s.ab <= 12) || !(s.prozent >= 1 && s.prozent <= 90)) || new Set(stufen.map((s) => s.ab)).size !== stufen.length) throw new Eingabe("Rabattstufen brauchen einen Monat von 2 bis 12 und ganze Prozent von 1 bis 90. Jeder Monat darf nur einmal vorkommen.");
  if (!stufen.length) throw new Eingabe("Mindestens eine Rabattstufe wird auf der Website erklärt.");
  const p = (await lies<Pflege>("katalog")) ?? {};
  await speichereInhalt("katalog", { ...p, support: { cents: cent(t(f, "preis"), "Support"), minuten, stufen } }, von);
});
export const zusatzSpeichern = async (f: FormData) => mache("leistungen", "Zusatzleistungen gespeichert.", async (von) => {
  const z = zeilen(f, "liste").map((l): Zusatz => { const i = l.lastIndexOf(";"); if (i < 2) throw new Eingabe(`Bitte je Zeile „Bezeichnung; Preis“ schreiben: ${l.slice(0, 60)}`); return { titel: l.slice(0, i).trim(), cents: cent(l.slice(i + 1).trim(), l.slice(0, i)) }; });
  await speichereInhalt("zusatz", z.length ? z : null, von);
});

export const frageSpeichern = async (f: FormData) => mache("faq", "Frage gespeichert.", async (von) => {
  const alle = (await lies<Frage[]>("faq")) ?? faqVorgabe, id = t(f, "id", 60), was = t(f, "was"), i = alle.findIndex((x) => x.id === id);
  if (was === "loeschen" || was === "hoch") {
    if (i < 0) throw new Eingabe("Diese Frage gibt es nicht mehr.");
    const neu = [...alle]; if (was === "loeschen") neu.splice(i, 1); else { const g = neu.map((x, n) => [x.gruppe, n] as const).filter(([x, n]) => x === alle[i].gruppe && n < i).at(-1); if (g) [neu[g[1]], neu[i]] = [neu[i], neu[g[1]]]; }
    return speichereInhalt("faq", neu, von);
  }
  const gruppe = t(f, "gruppe") as Gruppe, frage = t(f, "frage", 200), antwort = t(f, "antwort", 1200);
  if (!(gruppe in gruppen) || frage.length < 5 || antwort.length < 10) throw new Eingabe("Bitte Frage, Antwort und Bereich ausfüllen.");
  texte(frage, antwort);
  const x: Frage = { id: i < 0 ? `f-${Date.now().toString(36)}` : id, gruppe, frage, antwort, start: f.get("start") === "on" };
  await speichereInhalt("faq", i < 0 ? [...alle, x] : alle.map((y, n) => (n === i ? x : y)), von);
});

export const designsSpeichern = async (f: FormData) => mache("designs", "Auswahl gespeichert.", async (von) => { const an = f.getAll("an"), aus = designs.map((d) => d.slug).filter((s) => !an.includes(s)); if (aus.length === designs.length) throw new Eingabe("Mindestens ein Konzept muss sichtbar bleiben."); await speichereInhalt("designs-aus", aus.length ? aus : null, von); });

export const ulbrichSchalten = async (f: FormData) => mache("referenzen", "Sichtbarkeit gespeichert.", async (von) => speichereInhalt("referenzen-aus", f.get("an") === "on" ? null : [ULBRICH], von));
export const referenzSpeichern = async (f: FormData) => mache("referenzen", "Referenz gespeichert.", async (von) => {
  const alle = (await lies<Referenz[]>("referenzen")) ?? [], alt = t(f, "alt", 80);
  if (t(f, "was") === "loeschen") { if (f.get("sicher") !== "ja") throw new Eingabe("Bitte das Löschen mit dem Haken bestätigen."); return speichereInhalt("referenzen", alle.filter((r) => r.slug !== alt), von); }
  const w = { kennzahl: t(f, "kennzahl", 80), vorherZeit: t(f, "vorherZeit", 80), nachherZeit: t(f, "nachherZeit", 80), vorher: zahl(t(f, "vorher")), nachher: zahl(t(f, "nachher")), quelle: t(f, "quelle", 200) };
  const leer = !w.kennzahl && !w.vorherZeit && !w.nachherZeit && !w.quelle && Number.isNaN(w.vorher) && Number.isNaN(w.nachher);
  const r = referenzSchema.safeParse({ slug: t(f, "slug", 80), name: t(f, "name", 120), website: t(f, "website", 300), titel: t(f, "titel", 160), text: t(f, "text", 6000), massnahmen: zeilen(f, "massnahmen"), werte: leer ? null : w, freigabe: t(f, "freigabe", 300), sichtbar: f.get("sichtbar") === "on" });
  if (!r.success) throw new Eingabe(r.error.issues[0].path[0] === "werte" ? "Vergleichswerte bitte vollständig angeben: Kennzahl, beide Zeiträume, beide Werte und Quelle. Oder alle Felder leer lassen." : r.error.issues[0].message);
  if (r.data.slug === ULBRICH || alle.some((x) => x.slug === r.data.slug && x.slug !== alt)) throw new Eingabe("Dieser Kurzname ist schon vergeben.");
  await speichereInhalt("referenzen", alle.some((x) => x.slug === alt) ? alle.map((x) => (x.slug === alt ? r.data : x)) : [...alle, r.data], von);
});

export const statusSpeichern = async (f: FormData) => mache("artikel", "Status gespeichert.", async (von) => {
  const path = t(f, "path", 200), st = z.enum(["entwurf", "pruefung", "freigegeben"]).safeParse(t(f, "status")), d = (await alleBeitraege()).find((x) => x.path === path);
  if (!d || !st.success) throw new Eingabe("Beitrag oder Status unbekannt.");
  if (d.intern) return speichereInhalt("artikel", ((await lies<Eigen[]>("artikel")) ?? []).map((a) => (a.slug === d.slug ? { ...a, status: st.data } : a)), von);
  await speichereInhalt("artikelstatus", { ...(await lies<Record<string, string>>("artikelstatus")), [path]: st.data }, von);
});
export const artikelSpeichern = async (f: FormData) => mache("artikel", "Beitrag gespeichert.", async (von) => {
  const alle = (await lies<Eigen[]>("artikel")) ?? [], alt = t(f, "alt", 100);
  if (t(f, "was") === "loeschen") { if (f.get("sicher") !== "ja") throw new Eingabe("Bitte das Löschen mit dem Haken bestätigen."); return speichereInhalt("artikel", alle.filter((a) => a.slug !== alt), von); }
  const slug = t(f, "slug", 100), body = t(f, "body", 40000), heute = new Date().toISOString().slice(0, 10), davor = alle.find((a) => a.slug === alt);
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) throw new Eingabe("Adresse nur mit Kleinbuchstaben, Ziffern und Bindestrichen.");
  if (allDocs().some((d) => d.path === `/wissen/${slug}/`) || alle.some((a) => a.slug === slug && slug !== alt)) throw new Eingabe("Diese Adresse ist schon vergeben.");
  if (body.length < 200) throw new Eingabe("Der Text braucht mindestens 200 Zeichen.");
  const quellen = zeilen(f, "quellen").map((l) => { const i = l.lastIndexOf(";"); return { titel: l.slice(0, i).trim(), url: l.slice(i + 1).trim(), abruf: heute }; });
  const r = artikelSchema.safeParse({ title: t(f, "title"), description: t(f, "description"), h1: t(f, "h1"), kurz: t(f, "kurz"), art: t(f, "art"), thema: t(f, "thema"), status: t(f, "status"), stand: heute, veroeffentlicht: davor?.veroeffentlicht ?? heute, pruefen_bis: new Date(Date.now() + 182 * 864e5).toISOString().slice(0, 10), begriff: t(f, "begriff"), absicht: "lernen", probe: "", minuten: Math.max(1, Math.round(body.split(/\s+/).length / 200)), naechste: zeilen(f, "naechste"), cta: t(f, "cta"), quellen });
  if (!r.success) { const n: Record<string, string> = { title: "Titel: 10 bis 75 Zeichen", description: "Beschreibung: 90 bis 175 Zeichen", h1: "Überschrift fehlt", kurz: "Kurzantwort: mindestens 40 Zeichen", naechste: "Mindestens zwei interne Links als weiterführende Seiten", quellen: "Quellen bitte als „Titel; https://…“ schreiben" }, k = String(r.error.issues[0].path[0]); throw new Eingabe(n[k] ?? `Bitte prüfen: ${k}`); }
  texte(r.data.kurz);
  const neu: Eigen = { ...r.data, slug, body };
  await speichereInhalt("artikel", davor ? alle.map((a) => (a.slug === alt ? neu : a)) : [...alle, neu], von);
});

export const firmaSpeichern = async (f: FormData) => mache("firma", "Unternehmensangaben gespeichert.", async (von) => {
  const b = Object.fromEntries((Object.keys(betreiberFelder) as (keyof Betreiber)[]).map((k) => [k, t(f, k, 160).replace(/\s+/g, " ")]).filter(([, v]) => v));
  if (b.email && !z.email().safeParse(b.email).success) throw new Eingabe("Bitte die E-Mail-Adresse prüfen.");
  if (b.phone && !/^[+\d][\d\s/()-]{5,}$/.test(b.phone)) throw new Eingabe("Bitte die Telefonnummer prüfen.");
  if (b.whatsapp && !waLink(b.whatsapp)) throw new Eingabe("Bitte die WhatsApp-Nummer mit Ländervorwahl angeben, zum Beispiel +49 …");
  if (b.logDays && !/^\d{1,4}$/.test(b.logDays)) throw new Eingabe("Bitte die Tage als Zahl angeben.");
  await speichereInhalt("betreiber", Object.keys(b).length ? b : null, von);
});
export const seoSpeichern = async (f: FormData) => {
  const path = t(f, "path", 200);
  return mache("seo", "Suchergebnis gespeichert.", async (von) => {
    if (!corePages.some((p) => p.path === path)) throw new Eingabe("Unbekannte Seite.");
    const title = t(f, "title", 120), description = t(f, "description", 300); texte(title, description);
    if (title && (title.length < 10 || title.length > 75)) throw new Eingabe("Titel bitte mit 10 bis 75 Zeichen.");
    if (description && (description.length < 70 || description.length > 175)) throw new Eingabe("Beschreibung bitte mit 70 bis 175 Zeichen.");
    const alle: SeoPflege = { ...(await lies<SeoPflege>("seo")) }; if (title || description) alle[path] = { ...(title && { title }), ...(description && { description }) }; else delete alle[path];
    await speichereInhalt("seo", alle, von);
  }, `&seite=${encodeURIComponent(path)}`);
};
