"use client";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { LensStage } from "@/components/lens/stage";
import { errorText, stepText } from "@/lib/check/messages";
import type { CheckErrorCode, CheckEvent, Report } from "@/lib/check/types";
import { PdfKnopf } from "./report-actions";
import { type CheckPreise, ReportDetails, ReportSummary } from "./report-view";

type State =
  | { s: "bereit" } | { s: "laeuft"; steps: (keyof typeof stepText)[]; infos: Record<string, string>; slow: boolean } | { s: "fehler"; code: CheckErrorCode; http?: number } | { s: "fertig"; report: Report };
const ALL = Object.keys(stepText) as (keyof typeof stepText)[];

export function CheckTool({ intro, urlCheck, pageSpeed, preise, children }: { preise: CheckPreise; intro: ReactNode; urlCheck: boolean; pageSpeed: boolean; children?: ReactNode }) {
  const [state, setState] = useState<State>({ s: "bereit" });
  const [focus, setFocus] = useState(false);
  const [invalid, setInvalid] = useState("");
  const top = useRef<HTMLElement>(null), input = useRef<HTMLInputElement>(null), abort = useRef<AbortController | null>(null);

  // Adresse aus dem Kurzformular anderer Seiten übernehmen (steht im Hash und geht damit nie an den Server).
  useEffect(() => {
    const m = /^#pruefen=(.+)$/.exec(location.hash);
    if (m && input.current) { try { input.current.value = decodeURIComponent(m[1]).slice(0, 2000); } catch { /* ungültiger Hash */ } history.replaceState(null, "", location.pathname); input.current.focus(); }
    return () => abort.current?.abort();
  }, []);
  useEffect(() => {
    if (state.s === "fertig" || state.s === "fehler") {
      const h = document.getElementById(state.s === "fertig" ? "ergebnis-titel" : "fehler-titel");
      top.current?.scrollIntoView({ block: "start" }); h?.focus({ preventScroll: true });
    }
  }, [state.s]);

  const finish = (e: Extract<CheckEvent, { type: "ergebnis" | "fehler" }>) => setState(e.type === "ergebnis" ? { s: "fertig", report: e.report } : { s: "fehler", code: e.code, http: e.httpStatus });

  async function submit(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    if (state.s === "laeuft") return;
    const f = new FormData(ev.currentTarget);
    const url = String(f.get("url") ?? "").trim();
    if (!url) { setInvalid("Bitte geben Sie Ihre Webadresse ein."); input.current?.focus(); return; }
    if (!/^(https?:\/\/)?[^\s/]+\.[^\s/]{2,}/i.test(url)) { setInvalid("Das sieht nicht wie eine Webadresse aus. Beispiel: ihre-firma.de"); input.current?.focus(); return; }
    setInvalid("");
    if (!urlCheck) return finish({ type: "fehler", code: "aus" });
    const ac = (abort.current = new AbortController());
    setState({ s: "laeuft", steps: [], infos: {}, slow: false });
    const slow = window.setTimeout(() => setState((c) => (c.s === "laeuft" ? { ...c, slow: true } : c)), 5000);
    try {
      const res = await fetch("/api/check/", { method: "POST", signal: ac.signal, headers: { "content-type": "application/json" }, body: JSON.stringify({ url, speed: f.get("speed") === "on" }) });
      if (!res.ok || !res.body) return finish({ type: "fehler", code: res.status === 429 ? "limit" : "intern" });
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let buf = "", done = false;
      for (;;) {
        const r = await reader.read();
        buf += r.value ?? "";
        const lines = buf.split("\n"); buf = lines.pop() ?? "";
        for (const l of lines) if (l) {
          const e = JSON.parse(l) as CheckEvent;
          if (e.type === "schritt") setState((c) => (c.s === "laeuft" ? { ...c, steps: [...c.steps, e.step], infos: e.info && c.steps.length ? { ...c.infos, [c.steps.at(-1)!]: e.info } : c.infos } : c)); else { done = true; finish(e); }
        }
        if (r.done) break;
      }
      if (!done) finish({ type: "fehler", code: "intern" });
    } catch { if (!ac.signal.aborted) finish({ type: "fehler", code: "netz" }); } finally { window.clearTimeout(slow); }
  }

  async function file(files: FileList | null) {
    const x = files?.[0];
    if (!x) return;
    if (x.size > 5_000_000) return finish({ type: "fehler", code: "groesse" });
    if (!/\.x?html?$/i.test(x.name) && !/html/.test(x.type)) return finish({ type: "fehler", code: "typ" });
    const { evaluate } = await import("@/lib/check/engine");
    finish({ type: "ergebnis", report: evaluate(await x.text(), { mode: "datei", shownUrl: "datei" }) });
  }

  const report = state.s === "fertig" ? state.report : null;
  const err = state.s === "fehler" ? errorText[state.code] : null;
  return (
    <>
      <section className="hero dunkel" ref={top}>
        <div className="w hero-gitter">
          <div className="hero-text">
            {report ? (
              <>
                <p className="nurdruck">FMGR, kostenloser Website-Check</p>
                <ReportSummary report={report} headingId="ergebnis-titel" />
                <p className="reihe keindruck"><PdfKnopf report={report} /><button type="button" className="knopf zweit" onClick={() => { setState({ s: "bereit" }); requestAnimationFrame(() => input.current?.focus()); }}>Andere Website prüfen</button></p>
              </>
            ) : (
              <>
                {intro}
                {err && (
                  <div className="fehlerbox" role="alert">
                    <h2 id="fehler-titel" tabIndex={-1}>{err.titel}{state.s === "fehler" && state.http ? ` (Status ${state.http})` : ""}</h2>
                    <p>{err.text}</p>
                  </div>
                )}
                {state.s === "laeuft" ? (
                  <div role="status" aria-live="polite" className="stapel">
                    <p className="fort-text"><strong>Schritt {Math.max(1, state.steps.length)} von {ALL.length}</strong> <span className="leise">Sie sehen, was gerade wirklich passiert.</span></p><progress className="fort-balken" max={ALL.length} value={Math.max(0, state.steps.length - 1)} aria-label="Fortschritt der Prüfung" />
                    <ol className="schritte">{ALL.map((k, i) => { const n = Math.max(1, state.steps.length), s = i < n - 1 ? "fertig" : i === n - 1 ? "laeuft" : "offen"; return <li key={k} data-s={s}><span>{stepText[k]}</span>{state.infos[k] && <span className="info">{state.infos[k]}</span>}<span className="vh">{s === "fertig" ? ", erledigt" : s === "laeuft" ? ", läuft gerade" : ""}</span></li>; })}</ol>
                    {state.slow && <p className="leise">Wir lesen gerade weitere Seiten und prüfen Links. Das dauert höchstens 20 Sekunden.</p>}
                    <button type="button" className="knopf zweit" onClick={() => { abort.current?.abort(); setState({ s: "bereit" }); }}>Abbrechen</button>
                  </div>
                ) : (
                  <>
                    <form className="pruef-form" onSubmit={submit} noValidate>
                      <label htmlFor="check-url">Ihre Website</label>
                      <div className="pruef-zeile">
                        <input ref={input} id="check-url" name="url" className="eingabe" type="text" inputMode="url" autoComplete="url" autoCapitalize="none" spellCheck={false} placeholder="ihre-firma.de" aria-invalid={!!invalid} aria-describedby={invalid ? "check-fehler" : undefined} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} />
                        <button className="knopf" type="submit">Jetzt kostenlos prüfen <span className="pf" aria-hidden="true">→</span></button>
                      </div>
                      {invalid && <p id="check-fehler" role="alert" className="feld-fehler" style={{ color: "var(--warn-d)" }}>{invalid}</p>}
                      {pageSpeed && <label className="klein" style={{ fontWeight: 400, display: "flex", gap: ".6rem" }}><input type="checkbox" name="speed" /> <span>Geschwindigkeit mitmessen. Dazu senden wir die Adresse an Google PageSpeed Insights.</span></label>}
                    </form>
                    <p className="vertrauen"><span>Ohne Anmeldung · Kein Abo</span><Link href="/seo-check/beispielbericht/">Beispielbericht ansehen</Link></p>
                    <details className="dateiweg" open={state.s === "fehler" && ["aus", "robots", "zeit"].includes(state.code)}>
                      <summary>Oder eine gespeicherte HTML-Datei prüfen</summary>
                      <label className="vh" htmlFor="check-datei">HTML-Datei auswählen</label>
                      <input id="check-datei" type="file" accept=".html,.htm,.xhtml,text/html" onChange={(e) => void file(e.target.files)} />
                      <p style={{ marginTop: ".5rem" }}>Die Datei bleibt in Ihrem Browser. Speichern Sie die Seite vorher mit Strg+S (Mac: ⌘S).</p>
                    </details>
                  </>
                )}
              </>
            )}
          </div>
          <LensStage focus={focus} ring={report} />
        </div>
        {!report && children}
      </section>
      {report && <ReportDetails report={report} preise={preise} />}
    </>
  );
}
