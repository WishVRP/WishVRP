"use client";
import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { submitInquiry, type FormState } from "@/app/projektanfrage/actions";
import { HANDOVER, type Uebergabe } from "@/components/check/report-actions";

type OfferOpt = { key: string; label: string; price: string; limits: string };
const steps = ["Leistung", "Website", "Umfang", "Kontakt", "Zusammenfassung"];
const stepOf: Record<string, number> = { offer: 0, domain: 1, system: 1, pages: 2, languages: 2, locations: 2, service: 2, goal: 2, company: 3, name: 3, email: 3, phone: 3, privacy: 4 };

export function InquiryForm({ options, preset }: { options: OfferOpt[]; preset?: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(submitInquiry, { errors: {}, values: {} });
  const [js, setJs] = useState(false);
  const [step, setStep] = useState(0);
  const [v, setV] = useState<Record<string, string>>({ offer: preset ?? "", languages: "Deutsch", locations: "1" });
  const [local, setLocal] = useState<Record<string, string>>({});
  const [key, setKey] = useState("");
  const [points, setPoints] = useState<string[]>([]), [analyse, setAnalyse] = useState<Uebergabe | null>(null);
  const head = useRef<HTMLHeadingElement>(null), first = useRef(true);
  const errors = { ...state.errors, ...local };

  /* eslint-disable react-hooks/set-state-in-effect -- einmalige Übernahme aus dem Browser nach dem ersten Aufbau */
  useEffect(() => {
    setJs(true); setKey(crypto.randomUUID());
    try {
      const h = JSON.parse(sessionStorage.getItem(HANDOVER) ?? "null") as Uebergabe | null;
      if (h) { sessionStorage.removeItem(HANDOVER); setPoints(h.punkte ?? []); setAnalyse(h); if (h.url && h.leistung === "seo") setStep(2); /* Leistung und Adresse stehen fest */ setV((c) => ({ ...c, domain: h.url ?? "", offer: options.some((o) => o.key === h.leistung) ? h.leistung : "seo", goal: c.goal || "Die gefundenen Punkte beheben lassen", ...(h.seiten ? { pages: h.seiten > 50 ? "mehr als 50" : h.seiten > 15 ? "16 bis 50" : h.seiten > 7 ? "8 bis 15" : h.seiten > 1 ? "2 bis 7" : "1" } : {}) })); }
    } catch { /* nichts zu übernehmen */ }
  // eslint-disable-next-line react-hooks/exhaustive-deps -- nur einmal nach dem ersten Aufbau
  }, []);
  useEffect(() => { const k = Object.keys(state.errors); if (k.length) setStep(Math.min(...k.map((x) => stepOf[x] ?? 4))); }, [state]);
  /* eslint-enable react-hooks/set-state-in-effect */
  useEffect(() => { if (first.current) { first.current = false; return; } head.current?.focus(); }, [step]);

  const set = (k: string) => (e: { target: { value: string } }) => { setV((c) => ({ ...c, [k]: e.target.value })); setLocal((c) => { const n = { ...c }; delete n[k]; return n; }); };
  const neu = v.offer !== "seo";
  const check = (s: number) => {
    const e: Record<string, string> = {};
    if (s === 0 && !v.offer) e.offer = "Bitte wählen Sie eine Leistung.";
    if (s === 1 && !neu && !v.domain?.trim()) e.domain = "Bitte geben Sie die Adresse Ihrer Website an.";
    if (s === 2 && (v.service ?? "").trim().length < 2) e.service = "Bitte nennen Sie Ihre wichtigste Leistung.";
    if (s === 3) { if ((v.company ?? "").trim().length < 2) e.company = "Bitte geben Sie Ihre Firma an."; if ((v.name ?? "").trim().length < 2) e.name = "Bitte geben Sie Ihren Namen an."; if (!/^\S+@\S+\.\S+$/.test(v.email ?? "")) e.email = "Bitte prüfen Sie Ihre E-Mail-Adresse."; }
    setLocal(e);
    const k = Object.keys(e)[0];
    if (k) requestAnimationFrame(() => document.querySelector<HTMLElement>(`[name="${k}"]`)?.focus());
    return !k;
  };
  const hide = (i: number) => js && step !== i;
  const err = (k: string) => errors[k] && <p className="feld-fehler" id={`e-${k}`}>{errors[k]}</p>;
  const field = (k: string, label: string, o: { help?: string; type?: string; auto?: string; optional?: boolean; area?: boolean; list?: string[]; ph?: string } = {}) => {
    const common = { id: `f-${k}`, name: k, className: "eingabe", value: v[k] ?? "", onChange: set(k), "aria-invalid": !!errors[k], "aria-describedby": [o.help && `h-${k}`, errors[k] && `e-${k}`].filter(Boolean).join(" ") || undefined };
    return (
      <div className="feld">
        <label htmlFor={`f-${k}`}>{label}{o.optional && <span style={{ fontWeight: 400 }}> (freiwillig)</span>}</label>
        {o.area ? <textarea {...common} maxLength={2000} /> : o.list ? <select {...common}><option value="">Bitte wählen</option>{o.list.map((x) => <option key={x}>{x}</option>)}</select> : <input {...common} type={o.type ?? "text"} autoComplete={o.auto} placeholder={o.ph} />}
        {o.help && <p className="hilfe" id={`h-${k}`}>{o.help}</p>}
        {err(k)}
      </div>
    );
  };
  const title = (i: number, t: string) => <h2 ref={step === i ? head : undefined} tabIndex={-1} style={{ fontSize: "clamp(1.6rem, 1.2rem + 1.4vw, 2.4rem)" }}>{t}</h2>;
  const chosen = options.find((o) => o.key === v.offer);

  return (
    <form action={action} noValidate className="stapel" style={{ maxWidth: "44rem" }}
      onKeyDown={(e) => { if (js && e.key === "Enter" && step < 4 && (e.target as HTMLElement).tagName === "INPUT") { e.preventDefault(); if (check(step)) setStep(step + 1); } }}>
      {analyse && points.length > 0 && <div className="hinweis befund-kopf"><p><strong>Aus Ihrem Website-Check übernommen</strong></p><dl className="klein"><div><dt>Website</dt><dd>{analyse.url || "HTML-Datei"}</dd></div>{analyse.id && <div><dt>Analyse-ID</dt><dd>{analyse.id}</dd></div>}<div><dt>Geprüft</dt><dd>{new Date(analyse.zeit).toLocaleString("de-DE", { dateStyle: "medium", timeStyle: "short" })}</dd></div>{chosen && <div><dt>Leistung</dt><dd>{chosen.label}, {chosen.price}</dd></div>}</dl><details><summary>{points.length === 1 ? "1 gefundener Punkt" : `${points.length} gefundene Punkte`}</summary><ul>{points.map((p) => <li key={p}>{p}</li>)}</ul></details><button type="button" className="link-knopf klein" onClick={() => { setPoints([]); setAnalyse(null); }}>Analyse nicht mitsenden</button></div>}
      {js && <p className="marke-zeile leise" aria-live="polite">Schritt {step + 1} von 5: {steps[step]}</p>}
      {state.general && <div className="hinweis warnung" role="alert"><p><strong>{state.general}</strong></p></div>}
      <input type="hidden" name="key" value={key} />
      <input type="hidden" name="findings" value={points.length ? JSON.stringify(points) : ""} />
      {analyse && points.length > 0 && <><input type="hidden" name="analyseId" value={analyse.id ?? ""} /><input type="hidden" name="analyseZeit" value={analyse.zeit} /></>}
      <div className="vh" aria-hidden="true"><label>Bitte leer lassen<input name="website_bestaetigen" tabIndex={-1} autoComplete="off" /></label></div>

      <div hidden={hide(0)} className="stapel">
        {title(0, "Was brauchen Sie?")}
        <fieldset className="wahl" aria-describedby={errors.offer ? "e-offer" : undefined}>
          <legend className="vh">Leistung</legend>
          {options.map((o) => <label key={o.key}><input type="radio" name="offer" value={o.key} checked={v.offer === o.key} onChange={set("offer")} /><span><strong>{o.label}</strong><br /><span className="leise klein">{o.price} · {o.limits}</span></span></label>)}
        </fieldset>
        {err("offer")}
        {neu && v.offer && v.offer !== "unsicher" && <p className="leise">Den Umfang einer neuen Website stellen Sie im <Link href={`/website-planen/?paket=${v.offer}`}>Konfigurator</Link> genauer zusammen. Dort sehen Sie sofort den Preis.</p>}
      </div>

      <div hidden={hide(1)} className="stapel">
        {title(1, neu ? "Gibt es schon eine Website?" : "Um welche Website geht es?")}
        {field("domain", neu ? "Bisherige Adresse" : "Adresse der Website", { optional: neu, ph: "ihre-firma.de", auto: "url", help: neu ? "Lassen Sie das Feld leer, wenn Sie neu starten." : undefined })}
        {field("system", "Womit ist sie gebaut?", { optional: true, list: ["WordPress", "Wix", "Jimdo", "Squarespace", "Shopify", "Webflow", "Individuell programmiert", "Etwas anderes", "Weiß ich nicht"] })}
      </div>

      <div hidden={hide(2)} className="stapel">
        {title(2, "Wie groß ist das Projekt?")}
        {field("service", "Ihre wichtigste Leistung", { ph: "z. B. Dachreparaturen", help: "Womit möchten Sie vor allem gefunden werden?" })}
        {field("pages", "Seitenzahl, grob geschätzt", { optional: true, list: ["1", "2 bis 7", "8 bis 15", "16 bis 50", "mehr als 50", "Weiß ich nicht"] })}
        {field("languages", "Sprachen", { optional: true })}
        {field("locations", "Zahl der Standorte", { optional: true })}
        {field("goal", "Was soll sich ändern?", { optional: true, area: true, help: "Zum Beispiel: mehr Anfragen für Kurse, weniger Rückfragen am Telefon. Bitte keine Passwörter." })}
      </div>

      <div hidden={hide(3)} className="stapel">
        {title(3, "Wie erreichen wir Sie?")}
        {field("company", "Firma", { auto: "organization" })}
        {field("name", "Ihr Name", { auto: "name" })}
        {field("email", "Geschäftliche E-Mail-Adresse", { type: "email", auto: "email" })}
        {field("phone", "Telefon", { type: "tel", auto: "tel", optional: true })}
      </div>

      <div hidden={hide(4)} className="stapel">
        {title(4, "Stimmt alles?")}
        {js && <div className="tab-rahmen" tabIndex={0} role="region" aria-label="Tabelle"><table className="tab"><tbody>
          {([["Leistung", chosen && `${chosen.label}, ${chosen.price}`, 0], ["Website", v.domain || (neu ? "noch keine" : ""), 1], ["System", v.system, 1], ["Hauptleistung", v.service, 2], ["Umfang", [v.pages && `${v.pages} Seiten`, v.languages, v.locations && `${v.locations} Standort(e)`].filter(Boolean).join(", "), 2], ["Ziel", v.goal, 2], ["Kontakt", [v.company, v.name, v.email, v.phone].filter(Boolean).join(", "), 3]] as [string, string | undefined, number][]).filter(([, x]) => x).map(([k, x, i]) => (
            <tr key={k}><th scope="row">{k}</th><td>{x}</td><td className="z"><button type="button" onClick={() => setStep(i)} style={{ background: "none", border: 0, textDecoration: "underline", padding: ".3rem" }}>Ändern<span className="vh"> – {k}</span></button></td></tr>
          ))}
        </tbody></table></div>}
        <div className="wahl"><label><input type="checkbox" name="privacy" value="ja" checked={v.privacy === "ja"} onChange={(e) => { setV((c) => ({ ...c, privacy: e.target.checked ? "ja" : "" })); setLocal({}); }} aria-invalid={!!errors.privacy} aria-describedby={errors.privacy ? "e-privacy" : undefined} /><span>Ich habe die <Link href="/datenschutz/" target="_blank">Datenschutzhinweise</Link> gelesen. Sie dürfen meine Angaben nutzen, um diese Anfrage zu beantworten.</span></label></div>
        {err("privacy")}
        <p className="leise">Die Anfrage ist unverbindlich. Ein Vertrag entsteht erst, wenn Sie ein Angebot annehmen.</p>
      </div>

      <div className="reihe" style={{ marginTop: "2rem" }}>
        {js && step > 0 && <button type="button" className="knopf zweit" onClick={() => { setLocal({}); setStep(step - 1); }}>Zurück</button>}
        {js && step < 4 && <button type="button" className="knopf" onClick={() => check(step) && setStep(step + 1)}>Weiter zu: {steps[step + 1]}</button>}
        {(!js || step === 4) && <button type="submit" className="knopf" disabled={pending}>{pending ? "Wird gesendet …" : "Unverbindliches Angebot anfordern"}</button>}
      </div>
    </form>
  );
}
