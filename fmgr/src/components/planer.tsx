"use client";
import Image from "next/image";
import Link from "next/link";
import { useActionState, useEffect, useMemo, useRef, useState } from "react";
import { submitInquiry, type FormState } from "@/app/projektanfrage/actions";
import { entwurfBild } from "@/assets/entwuerfe";
import { branchen, branchenGruppen } from "@/config/branchen";
import { designs, stilNamen, type Stil } from "@/config/designs";
import { euro, NACHTRAG, type Katalog } from "@/config/katalog";
import { beginn, berechne, beschreibe, besonderheiten, funktionen, hilfen, leer, materialien, planSchema, seiten, umfaenge, ziele, type Plan, type Rechnung } from "@/lib/planung";
import { melden } from "./melden";
import { SupportRechner } from "./support-rechner";
import { Icon2, type Icon2Name } from "./ui/icons2";

type Hilfe = (typeof hilfen)[number][0];
type Stand = Omit<Plan, "hilfe" | "branche"> & { hilfe: Hilfe | ""; branche: string; hatWebsite: "" | "ja" | "nein"; pflege: "" | "gut" | "alt" };
const ANFANG: Stand = { ...leer, hilfe: "", branche: "", hatWebsite: "", pflege: "" }, SPEICHER = "fmgr-planung";
const alle = [["hilfe", "Vorhaben"], ["branche", "Branche"], ["ziele", "Ziele"], ["design", "Design"], ["seiten", "Seiten"], ["funktionen", "Funktionen"], ["groesse", "Größe"], ["material", "Material"], ["support", "Support"], ["beginn", "Beginn"], ["ende", "Zusammenfassung"]] as const;
type Schritt = (typeof alle)[number][0];
/** Unsicher: Aus zwei Antworten wird ein Vorhaben. */
const weg = (s: Stand): Plan["hilfe"] | "" => (s.hilfe !== "unsicher" ? s.hilfe : s.hatWebsite === "nein" ? "neu" : s.hatWebsite === "ja" && s.pflege ? (s.pflege === "gut" ? "seo" : "modernisieren") : "");
const planVon = (s: Stand): Plan | null => { const h = weg(s); if (!h) return null; const { hatWebsite: _a, pflege: _b, ...r } = s; void _a; void _b; const p = planSchema.safeParse({ ...r, hilfe: h, branche: s.branche || "andere" }); return p.success ? p.data : null; };

export function Planer({ k, aus }: { k: Katalog; aus: string[] }) {
  const [s, setS] = useState<Stand>(ANFANG), [i, setI] = useState(0), [bereit, setBereit] = useState(false), [fehler, setFehler] = useState(""), [alt, setAlt] = useState(false);
  const [st, action, laeuft] = useActionState<FormState, FormData>(submitInquiry, { errors: {}, values: {} }), [key, setKey] = useState("");
  const kopf = useRef<HTMLHeadingElement>(null), erst = useRef(true);
  const h = weg(s), schritte = useMemo(() => alle.filter(([x]) => (h === "seo" ? !["design", "seiten", "funktionen"].includes(x) : x !== "groesse")), [h]);
  const nr = Math.min(i, schritte.length - 1), wo: Schritt = schritte[nr][0], plan = planVon(s), r = plan ? berechne(k, plan) : null;

  /* eslint-disable react-hooks/set-state-in-effect -- gespeicherte Auswahl und Vorauswahl aus der Adresse gibt es nur im Browser */
  useEffect(() => {
    let v: Stand = ANFANG, n = 0;
    try { const g = JSON.parse(localStorage.getItem(SPEICHER) ?? "null") as { s: Stand; i: number } | null; if (g?.s) { const x = { ...ANFANG, ...g.s }; if (!x.hilfe || planVon(x) || x.hilfe === "unsicher") { v = x; n = g.i || 0; setAlt(n > 0); } } } catch { /* leer beginnen */ }
    const q = new URLSearchParams(location.search), hilfe = q.get("hilfe"), paket = q.get("paket"), d = designs.find((x) => x.slug === q.get("design")), b = q.get("branche");
    if ([...q.keys()].length) {
      if (hilfe && hilfen.some((x) => x[0] === hilfe)) { v = { ...v, hilfe: hilfe as Hilfe }; n = hilfe === "unsicher" ? 0 : 1; }
      if (d) { v = { ...v, design: d.slug, stil: d.stil, branche: d.branche, hilfe: v.hilfe === "modernisieren" ? v.hilfe : "neu" }; n = 0; }
      if (b && branchen.some((x) => x.slug === b)) v = { ...v, branche: b };
      if (paket === "onepager") v = { ...v, aufbau: "eine" };
      if (paket === "business" || paket === "premium") v = { ...v, aufbau: "mehrere", seiten: v.seiten.length > 1 ? v.seiten : ["start", "ueber", "leistungen", "kontakt"], ...(paket === "premium" && !v.funktionen.includes("daten") && { funktionen: [...v.funktionen, "daten"] }) };
      if (paket === "seo") { v = { ...v, hilfe: "seo" }; n = 1; } else if (paket) { v = { ...v, hilfe: v.hilfe === "modernisieren" ? v.hilfe : "neu" }; n = 0; }
      history.replaceState(null, "", location.pathname);
      setAlt(false);
    }
    setS(v); setI(n); setKey(crypto.randomUUID()); setBereit(true);
  }, []);
  useEffect(() => { if (Object.keys(st.errors).length || st.general) kopf.current?.focus(); }, [st]);
  /* eslint-enable react-hooks/set-state-in-effect */
  useEffect(() => { if (bereit) try { localStorage.setItem(SPEICHER, JSON.stringify({ s, i: nr })); } catch { /* ohne Speicher geht es auch */ } }, [s, nr, bereit]);
  useEffect(() => { if (erst.current || !bereit) { erst.current = !bereit; return; } kopf.current?.focus({ preventScroll: true }); document.querySelector(".planer")?.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" }); }, [i, bereit]);
  useEffect(() => { if (wo === "ende" && r) melden("preis"); }, [wo, r]);

  const set = (x: Partial<Stand>) => { setS((c) => ({ ...c, ...x })); setFehler(""); melden("planer_start"); };
  const um = <F extends "ziele" | "seiten" | "funktionen" | "material" | "besonderheiten">(f: F, w: string) => set({ [f]: (s[f] as string[]).includes(w) ? (s[f] as string[]).filter((x) => x !== w) : [...s[f], w] } as Partial<Stand>);
  const weiter = () => {
    if (wo === "hilfe" && !h) return setFehler(s.hilfe ? "Beantworten Sie bitte noch die kurze Frage." : "Bitte wählen Sie eine Möglichkeit.");
    if (wo === "branche" && !s.branche) return setFehler("Bitte wählen Sie Ihre Branche oder „Andere Branche“.");
    if (wo === "seiten" && !s.seiten.length) return setFehler("Bitte wählen Sie mindestens eine Seite.");
    setFehler(""); setI(nr + 1);
  };
  const eins = (name: string, wert: string, l: readonly (readonly [string, string, string?, Icon2Name?])[], f: (w: string) => void, kl = "b2") => <fieldset className={`kwahl eins ${kl}`}><legend className="vh">{name}</legend>{l.map(([w, t, x, ic]) => <label key={w}><input type="radio" name={`p-${name}`} checked={wert === w} onChange={() => f(w)} />{ic && <Icon2 name={ic} />}<span><strong>{t}</strong></span>{x && <small>{x}</small>}</label>)}</fieldset>;
  const viele = (name: string, f: "ziele" | "seiten" | "funktionen" | "material" | "besonderheiten", l: readonly (readonly [string, string, string?, Icon2Name?])[], kl = "b2") => <fieldset className={`kwahl ${kl}`}><legend className="vh">{name}</legend>{l.map(([w, t, x, ic]) => <label key={w}><input type="checkbox" checked={(s[f] as string[]).includes(w)} onChange={() => um(f, w)} />{ic && <Icon2 name={ic} />}<span><strong>{t}</strong></span>{x && <small>{x}</small>}</label>)}</fieldset>;
  const zahl = (f: "einzeln" | "weitere", t: string) => s.seiten.includes(f) && <p className="zaehler"><span>{t}</span><button type="button" aria-label="Eine weniger" disabled={s[f] <= 1} onClick={() => set({ [f]: s[f] - 1 })}>−</button><output aria-live="polite">{s[f]}</output><button type="button" aria-label="Eine mehr" disabled={s[f] >= 40} onClick={() => set({ [f]: s[f] + 1 })}>+</button></p>;
  const titel = (t: string, x?: string) => <div><h2 ref={kopf} tabIndex={-1}>{t}</h2>{x && <p className="leise" style={{ marginTop: ".5rem" }}>{x}</p>}</div>;
  const da = designs.filter((d) => !aus.includes(d.slug)), passend = [...da].sort((a, b) => Number(b.slug === s.design) - Number(a.slug === s.design) || Number(b.branche === s.branche) - Number(a.branche === s.branche)).filter((d) => !s.stil || d.stil === s.stil || d.slug === s.design || d.branche === s.branche).slice(0, 6);

  return (
    <div className="hell"><div className="w planer" aria-busy={!bereit}>
      <div className="planer-kopf"><p className="reihe" style={{ justifyContent: "space-between" }}><strong aria-live="polite">Schritt {nr + 1} von {schritte.length}: {schritte[nr][1]}</strong>{(alt || nr > 0) && <button type="button" className="link-knopf" onClick={() => { setS(ANFANG); setI(0); setAlt(false); }}>Von vorn beginnen</button>}</p><div className="fort" role="progressbar" aria-label="Fortschritt" aria-valuemin={1} aria-valuemax={schritte.length} aria-valuenow={nr + 1}><i style={{ width: `${((nr + 1) / schritte.length) * 100}%` }} /></div>{alt && nr > 0 && <p className="klein leise">Ihre Auswahl vom letzten Besuch ist noch da. Sie liegt nur in Ihrem Browser.</p>}</div>
      
      <noscript><p className="hinweis">Der Konfigurator braucht JavaScript. Ohne geht es über die <Link href="/projektanfrage/">Projektanfrage</Link>.</p></noscript>
      <div className="stapel" style={{ gap: "2rem" }}>
        <div className="schritt" key={wo}>
          {wo === "hilfe" && <>{titel("Wobei können wir Ihnen helfen?")}{eins("Vorhaben", s.hilfe, hilfen.map(([w, t, x]) => [w, t, x, w] as const), (w) => set({ hilfe: w as Hilfe }))}
            {s.hilfe === "unsicher" && <><h3>Haben Sie schon eine Website?</h3>{eins("Vorhandene Website", s.hatWebsite, [["ja", "Ja"], ["nein", "Nein"]], (w) => set({ hatWebsite: w as "ja" }))}{s.hatWebsite === "ja" && <><h3>Wie gefällt sie Ihnen?</h3>{eins("Zustand", s.pflege, [["gut", "Gut, sie wird nur zu selten gefunden"], ["alt", "Sie wirkt veraltet oder ist umständlich"]], (w) => set({ pflege: w as "gut" }))}</>}{h && <p className="hinweis"><strong>Unser Vorschlag:</strong> {hilfen.find((x) => x[0] === h)![1]}. {h === "seo" ? "Ihre Website bleibt, wir verbessern Inhalte und Technik." : h === "neu" ? "Sie starten mit einem frischen Auftritt." : "Wir bauen die Website neu und nehmen gute Inhalte mit."}</p>}</>}</>}
          {wo === "branche" && <>{titel("In welcher Branche arbeiten Sie?", "Damit wir passende Designs vorschlagen können.")}<div className="feld" style={{ maxWidth: "30rem" }}><label htmlFor="p-branche">Branche</label><select id="p-branche" className="eingabe" value={s.branche} onChange={(e) => set({ branche: e.target.value })}><option value="">Bitte wählen</option>{branchenGruppen.map((g) => <optgroup key={g} label={g}>{branchen.filter((b) => b.gruppe === g).map((b) => <option key={b.slug} value={b.slug}>{b.name}</option>)}</optgroup>)}<option value="andere">Andere Branche</option></select></div>{s.branche === "andere" && <div className="feld" style={{ maxWidth: "30rem" }}><label htmlFor="p-text">Welche? <span style={{ fontWeight: 400 }}>(freiwillig)</span></label><input id="p-text" className="eingabe" maxLength={80} value={s.brancheText} onChange={(e) => set({ brancheText: e.target.value })} /></div>}</>}
          {wo === "ziele" && <>{titel("Was soll Ihre Website erreichen?", "Mehrere Antworten sind möglich.")}{viele("Ziele", "ziele", ziele.map(([w, t]) => [w, t, undefined, w] as const), "b3")}</>}
          {wo === "design" && <>{titel("Welcher Stil gefällt Ihnen?", "Freiwillig. Ein Konzept ist der Ausgangspunkt, nicht das fertige Ergebnis.")}
            <div className="chips" role="group" aria-label="Designrichtung"><button type="button" aria-pressed={!s.stil} onClick={() => set({ stil: "" })}>Alle</button>{(Object.keys(stilNamen) as Stil[]).map((x) => <button key={x} type="button" aria-pressed={s.stil === x} onClick={() => set({ stil: s.stil === x ? "" : x })}>{stilNamen[x]}</button>)}</div>
            <fieldset className="kwahl bilder b3 eins"><legend className="vh">Designkonzept</legend>{passend.map((d) => <label key={d.slug}><input type="radio" name="p-design" checked={s.design === d.slug} onClick={() => s.design === d.slug && set({ design: "" })} onChange={() => set({ design: d.slug })} /><Image src={entwurfBild[d.slug].d} alt="" sizes="(min-width:75rem) 15rem, (min-width:40rem) 40vw, 85vw" /><strong>{d.name}</strong><small>{branchen.find((b) => b.slug === d.branche)?.name}, {stilNamen[d.stil].toLowerCase()}</small></label>)}</fieldset>
            <p className="leise klein">Alle Konzepte in groß: <Link href="/webdesign/beispiele/">Designbeispiele</Link>{s.design && <> · <button type="button" className="link-knopf" onClick={() => set({ design: "" })}>Auswahl aufheben</button></>}</p></>}
          {wo === "seiten" && <>{titel("Welche Seiten brauchen Sie?", "Impressum und Datenschutz kommen immer dazu und zählen nicht mit.")}{eins("Aufbau", s.aufbau, [["mehrere", "Mehrere Seiten", "Jedes Thema bekommt eine eigene Seite."], ["eine", "Alles auf einer Seite", `Onepager mit bis zu ${k.leistungen.onepager.bereiche} Bereichen.`]], (w) => set({ aufbau: w as "eine" }))}<h3>{s.aufbau === "eine" ? "Welche Bereiche sollen auf die Seite?" : "Diese Seiten möchte ich"}</h3>{viele("Seiten", "seiten", seiten, "b3")}{s.aufbau === "mehrere" && <div className="reihe">{zahl("einzeln", "Zahl der Leistungsseiten")}{zahl("weitere", "Zahl der weiteren Seiten")}</div>}</>}
          {wo === "funktionen" && <>{titel("Was soll die Website können?", "Der Preis passt sich sofort an.")}{viele("Funktionen", "funktionen", funktionen.map(([w, t, ab, x]) => [w, t, `${x}${ab === "individuell" ? " Preis nach Absprache." : ""}`] as const))}</>}
          {wo === "groesse" && <>{titel("Wie groß ist Ihre Website?", `Der Festpreis gilt bis ${k.leistungen.seo.seiten} Seiten.`)}{eins("Größe", s.umfang, umfaenge, (w) => set({ umfang: w as "50" }), "b3")}<h3>Trifft davon etwas zu?</h3>{viele("Besonderheiten", "besonderheiten", besonderheiten)}<p className="leise">Unsicher? Der <Link href="/seo-check/">Website-Check</Link> schätzt die Seitenzahl kostenlos.</p></>}
          {wo === "material" && <>{titel("Was haben Sie schon?", "Fehlt etwas, ist das kein Problem. Wir planen es dann ein.")}{viele("Material", "material", materialien, "b3")}</>}
          {wo === "support" && <>{titel("Möchten Sie später Unterstützung?", `Freiwillig. Bis zu ${k.support.minuten} Minuten im Monat für kleine Änderungen und Fragen, erst nach der Übergabe.`)}{eins("Support", s.support ? "ja" : "nein", [["nein", "Nein, danke", "Sie können später jederzeit buchen."], ["ja", "Ja, für eine bestimmte Zeit", "Laufzeit frei wählbar, endet von selbst."]], (w) => set({ support: w === "ja" ? s.support || 1 : 0 }))}{s.support > 0 && <SupportRechner s={k.support} wert={s.support} aendern={(n) => set({ support: n })} ziel={null} />}</>}
          {wo === "beginn" && <>{titel("Wann soll es losgehen?")}{eins("Beginn", s.beginn, beginn, (w) => set({ beginn: w as "offen" }))}</>}
          {wo === "ende" && plan && r && <Ende {...{ plan, r, st, action, laeuft, plankey: key, zu: (x) => setI(Math.max(0, schritte.findIndex((y) => y[0] === x))) }} kopf={titel("Ihr Projekt auf einen Blick", "Prüfen Sie Ihre Angaben. Danach fordern Sie Ihr Angebot an.")} />}
          {wo === "ende" && !plan && <>{titel("Es fehlt noch etwas")}<p><button type="button" className="knopf" onClick={() => setI(0)}>Zum ersten Schritt</button></p></>}
          {fehler && <p className="feld-fehler" role="alert">{fehler}</p>}
        </div>
        <div className="planer-fuss">{nr > 0 ? <button type="button" className="knopf zweit" onClick={() => { setFehler(""); setI(nr - 1); }}>Zurück</button> : <span />}{wo !== "ende" && <button type="button" className="knopf" onClick={weiter}>Weiter zu: {schritte[nr + 1][1]}</button>}</div>
      </div>
      <Bilanz r={r} k={k} />
      {wo !== "ende" && r && <div className="preis-mobil" aria-hidden="true"><span>{r.name}</span><strong>{r.gesamtCents === null ? "nach Prüfung" : euro(r.gesamtCents)}</strong></div>}
    </div></div>
  );
}

function Bilanz({ r, k }: { r: Rechnung | null; k: Katalog }) {
  if (!r) return <aside className="bilanz" aria-label="Ihr Preis"><h3>Ihr Preis</h3><p className="leise">Sobald Sie wählen, was Sie brauchen, steht hier der Preis. Neue Websites kosten ab {euro(k.leistungen.onepager.cents)}, die Optimierung {euro(k.leistungen.seo.cents)}. Einmalig.</p></aside>;
  return (
    <aside className="bilanz" aria-label="Ihr Preis"><p className="leise">Passendes Paket</p><h3 style={{ fontSize: "1.6rem" }}>{r.name}</h3>
      <p className="preis" aria-live="polite"><strong>{r.einmalCents === null ? "Eigenes Angebot" : euro(r.einmalCents)}</strong>{r.einmalCents !== null && <span>einmalig</span>}</p>
      {r.individuell.length > 0 && <p>Diese Wünsche rechnen wir einzeln aus: {r.individuell.join(", ")}.</p>}
      {r.gruende.length > 0 && <ul className="haken klein">{r.gruende.map((x) => <li key={x}>{x}</li>)}</ul>}
      <dl><div><dt>Zusatzkosten bei FMGR</dt><dd>keine</dd></div><div><dt>Support</dt><dd>{r.support ? <>{euro(r.support.gesamtCents, true)}<br /><span className="klein" style={{ fontWeight: 400 }}>{r.support.monate} × {euro(r.support.monatCents, true)}</span></> : "nicht gewählt"}</dd></div><div className="summe"><dt>Zusammen</dt><dd>{r.gesamtCents === null ? `nach Prüfung${r.support ? ` + ${euro(r.support.gesamtCents, true)}` : ""}` : euro(r.gesamtCents, !!r.support)}</dd></div></dl>
      {r.enthalten.length > 0 && <details><summary>Enthaltene Leistungen ({r.enthalten.length})</summary><ul className="haken klein">{r.enthalten.map((x) => <li key={x}>{x}</li>)}</ul></details>}
      <p className="klein leise">{NACHTRAG} zahlen Sie separat beim Anbieter.</p>
    </aside>
  );
}

function Ende({ plan, r, st, action, laeuft, plankey, zu, kopf }: { plan: Plan; r: Rechnung; st: FormState; action: (f: FormData) => void; laeuft: boolean; plankey: string; zu: (s: Schritt) => void; kopf: React.ReactNode }) {
  const wohin: Record<string, Schritt> = { Vorhaben: "hilfe", Branche: "branche", Ziele: "ziele", "Größe der Website": "groesse", Besonderheiten: "groesse", Design: "design", Seiten: "seiten", "Bereiche auf einer Seite": "seiten", Funktionen: "funktionen", "Vorhandenes Material": "material", Support: "support", Projektbeginn: "beginn" };
  const f = (n: string, label: string, o: { typ?: string; auto?: string; frei?: boolean; hilfe?: string; ph?: string } = {}) => <div className="feld"><label htmlFor={`pf-${n}`}>{label}{o.frei && <span style={{ fontWeight: 400 }}> (freiwillig)</span>}</label><input id={`pf-${n}`} name={n} type={o.typ ?? "text"} autoComplete={o.auto} placeholder={o.ph} className="eingabe" defaultValue={st.values[n]} aria-invalid={!!st.errors[n]} aria-describedby={st.errors[n] ? `pe-${n}` : undefined} />{o.hilfe && <p className="hilfe">{o.hilfe}</p>}{st.errors[n] && <p className="feld-fehler" id={`pe-${n}`}>{st.errors[n]}</p>}</div>;
  const alt = plan.hilfe !== "neu";
  return (
    <>{kopf}
      {st.general && <div className="hinweis warnung" role="alert"><p><strong>{st.general}</strong></p></div>}
      <div className="tab-rahmen" tabIndex={0} role="region" aria-label="Zusammenfassung"><table className="tab"><tbody>{beschreibe(plan).map(([a, b]) => <tr key={a}><th scope="row">{a}</th><td>{b}</td><td className="z"><button type="button" className="link-knopf" onClick={() => zu(wohin[a])}>Ändern<span className="vh"> – {a}</span></button></td></tr>)}</tbody></table></div>
      {r.hinweise.length > 0 && <div className="hinweis"><p><strong>Gut zu wissen</strong></p><ul>{r.hinweise.map((x) => <li key={x}>{x}</li>)}</ul></div>}
      <form action={action} noValidate className="stapel" key={JSON.stringify(st.values)} onSubmit={() => melden("planer_fertig")}>
        <h3>Wohin dürfen wir das Angebot senden?</h3>
        <input type="hidden" name="key" value={plankey} /><input type="hidden" name="plan" value={JSON.stringify(plan)} />
        <div className="vh" aria-hidden="true"><label>Bitte leer lassen<input name="website_bestaetigen" tabIndex={-1} autoComplete="off" /></label></div>
        <div className="paar">{f("company", "Firma", { auto: "organization" })}{f("name", "Ihr Name", { auto: "name" })}</div>
        <div className="paar">{f("email", "Geschäftliche E-Mail-Adresse", { typ: "email", auto: "email" })}{f("phone", "Telefon", { typ: "tel", auto: "tel", frei: true })}</div>
        {f("domain", alt ? "Adresse Ihrer Website" : "Wunschadresse oder bisherige Website", { frei: plan.hilfe !== "seo", ph: "ihre-firma.de" })}
        <div className="feld"><label htmlFor="pf-goal">Was sollten wir noch wissen? <span style={{ fontWeight: 400 }}>(freiwillig)</span></label><textarea id="pf-goal" name="goal" className="eingabe" maxLength={2000} defaultValue={st.values.goal} /><p className="hilfe">Bitte keine Passwörter oder Zugangsdaten.</p></div>
        <div className="wahl"><label><input type="checkbox" name="privacy" value="ja" defaultChecked={st.values.privacy === "ja"} aria-invalid={!!st.errors.privacy} aria-describedby={st.errors.privacy ? "pe-privacy" : undefined} /><span>Ich habe die <Link href="/datenschutz/" target="_blank">Datenschutzhinweise</Link> gelesen. Sie dürfen meine Angaben nutzen, um diese Anfrage zu beantworten.</span></label></div>{st.errors.privacy && <p className="feld-fehler" id="pe-privacy">{st.errors.privacy}</p>}
        <p><button className="knopf" disabled={laeuft}>{laeuft ? "Wird gesendet …" : "Unverbindliches Angebot anfordern"}</button></p>
        <p className="leise klein">Sie gehen keinen Vertrag ein. Der Preis oben ist verbindlich, sobald wir Ihre Angaben geprüft und das Angebot geschickt haben.</p>
      </form>
    </>
  );
}
