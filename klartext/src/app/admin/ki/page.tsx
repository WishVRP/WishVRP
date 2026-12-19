import { Stat, usd } from "@/components/admin/stat";
import { ActionForm } from "@/components/ui/action-form";
import { aiUsage } from "@/lib/admin/stats";
import { AVAILABLE_MODELS, MODEL_PRICES } from "@/lib/ai/pricing";
import { env } from "@/lib/env";
import { dateDe } from "@/lib/format";
import { getSettings } from "@/lib/settings";
import { saveAiSettingsAction } from "../actions";

export default async function AdminAi() {
  const [s, u] = await Promise.all([getSettings(), aiUsage()]);
  const provider = (() => {
    try {
      return env.aiProvider;
    } catch {
      return "ungültig";
    }
  })();
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold">KI-Verwaltung</h1>
        <p className="mt-1 text-sm text-muted">
          Anbieter: <strong>{provider}</strong> · API-Schlüssel {env.anthropicKey ? "hinterlegt" : <span className="text-danger">fehlt (ANTHROPIC_API_KEY)</span>} · Tagesbudget{" "}
          {usd(s.dailyBudgetUsd * 1_000_000)} (heute verbraucht: {usd(u.today.cost)})
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        {([["Heute (UTC)", u.today], ["7 Tage", u.week], ["30 Tage", u.month]] as const).map(([l, w]) => (
          <Stat key={l} label={`Kosten ${l}`} value={usd(w.cost)} sub={`${w.calls} Aufrufe · ${w.errors} Fehler · ${(w.input + w.output).toLocaleString("de-DE")} Tokens (davon ${w.cacheRead.toLocaleString("de-DE")} Cache)`} />
        ))}
      </div>

      <section className="glass overflow-x-auto p-2">
        <h2 className="px-3 pt-4 pb-2 text-lg font-semibold">Verbrauch je Produkt (30 Tage)</h2>
        <table className="table-kt">
          <thead><tr><th>Produkt</th><th>Art</th><th>Aufrufe</th><th>Tokens</th><th>Kosten</th><th>Ø Dauer</th></tr></thead>
          <tbody>
            {u.byProduct.map((r) => (
              <tr key={`${r.product}-${r.kind}`}>
                <td>{r.product}</td><td>{r.kind === "preview" ? "Vorschau" : r.kind === "visibility" ? "Sichtbarkeits-Check" : "Vollanalyse"}</td><td>{r.calls}</td>
                <td>{Number(r.tokens).toLocaleString("de-DE")}</td><td>{usd(Number(r.cost))}</td><td>{(r.avgMs / 1000).toFixed(1)} s</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="glass p-6">
        <h2 className="mb-5 text-lg font-semibold">Konfiguration</h2>
        <ActionForm action={saveAiSettingsAction} submitLabel="KI-Einstellungen speichern" className="grid gap-5 md:grid-cols-2" buttonClass="btn-primary md:col-span-2 justify-self-start">
          <label className="flex items-center gap-3 text-sm md:col-span-2">
            <input type="checkbox" name="aiEnabled" defaultChecked={s.aiEnabled} className="h-4 w-4 accent-violet" /> KI-Analysen aktiv (aus = Notbremse, keine neuen Analysen)
          </label>
          {(["modelPreview", "modelFull"] as const).map((k) => (
            <div key={k}>
              <label className="label" htmlFor={k}>{k === "modelPreview" ? "Modell kostenlose Vorschau" : "Modell Vollanalyse"}</label>
              <select id={k} name={k} defaultValue={s[k]} className="input">
                {AVAILABLE_MODELS.map((m) => (
                  <option key={m} value={m}>{m} (${MODEL_PRICES[m].input}/${MODEL_PRICES[m].output} je 1 Mio. Tokens)</option>
                ))}
              </select>
            </div>
          ))}
          <div>
            <label className="label" htmlFor="effortPreview">Effort Vorschau</label>
            <select id="effortPreview" name="effortPreview" defaultValue={s.effortPreview} className="input">
              {["low", "medium", "high"].map((e) => <option key={e}>{e}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="effortFull">Effort Vollanalyse</label>
            <select id="effortFull" name="effortFull" defaultValue={s.effortFull} className="input">
              {["low", "medium", "high", "xhigh"].map((e) => <option key={e}>{e}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="dailyBudgetUsd">Tagesbudget (USD)</label>
            <input id="dailyBudgetUsd" name="dailyBudgetUsd" defaultValue={String(s.dailyBudgetUsd)} className="input" />
            <p className="help">Bei Erreichen werden keine kostenlosen Vorschauen mehr erstellt; bezahlte Berichte laufen bis +20 % weiter.</p>
          </div>
          <div>
            <label className="label" htmlFor="previewsPerHourPerClient">Vorschauen je Stunde und Client</label>
            <input id="previewsPerHourPerClient" name="previewsPerHourPerClient" type="number" defaultValue={s.previewsPerHourPerClient} className="input" />
          </div>
          <div className="md:col-span-2">
            <label className="label" htmlFor="basePrompt">Basis-Systemprompt (gilt für alle Produkte; produktspezifische Prompts unter „Produkte“)</label>
            <textarea id="basePrompt" name="basePrompt" defaultValue={s.basePrompt} rows={16} className="input font-mono text-xs" />
          </div>
        </ActionForm>
      </section>

      <section className="glass overflow-x-auto p-2">
        <h2 className="px-3 pt-4 pb-2 text-lg font-semibold">Fehlerprotokoll (letzte 50)</h2>
        <table className="table-kt">
          <thead><tr><th>Zeit</th><th>Produkt</th><th>Art</th><th>Modell</th><th>Status</th><th>Fehler</th></tr></thead>
          <tbody>
            {u.errors.length === 0 && <tr><td colSpan={6} className="py-6 text-center">Keine Fehler.</td></tr>}
            {u.errors.map((e) => (
              <tr key={e.id}><td>{dateDe(e.createdAt, true)}</td><td>{e.productSlug}</td><td>{e.kind}</td><td>{e.model}</td><td>{e.status}</td><td className="font-mono text-xs">{e.error}</td></tr>
            ))}
          </tbody>
        </table>
        <p className="px-3 py-3 text-xs text-subtle">Protokolliert werden nur technische Daten – niemals Eingaben oder Ergebnisse.</p>
      </section>
    </div>
  );
}
