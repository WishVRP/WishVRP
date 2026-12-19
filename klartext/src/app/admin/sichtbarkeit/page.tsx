import { Stat } from "@/components/admin/stat";
import { ActionForm } from "@/components/ui/action-form";
import { dateDe } from "@/lib/format";
import { getVisibilityConfig, latestVisibility } from "@/lib/visibility";
import { runVisibilityAction, saveVisibilityAction } from "../actions";

// Ein Lauf stellt mehrere Fragen mit Websuche → längere Laufzeit erlauben
export const maxDuration = 300;

export default async function AdminVisibility() {
  const [cfg, rows] = await Promise.all([getVisibilityConfig(), latestVisibility()]);
  const runs = [...new Set(rows.map((r) => r.runId))];
  const last = rows.filter((r) => r.runId === runs[0]);
  const ok = last.filter((r) => !r.error);
  const share = ok.length ? Math.round((ok.filter((r) => r.mentioned).length / ok.length) * 100) : null;
  const compCount = new Map<string, number>();
  for (const r of ok) for (const c of r.competitors) compCount.set(c, (compCount.get(c) ?? 0) + 1);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-semibold">KI-Sichtbarkeit</h1>
        <p className="mt-1 max-w-3xl text-sm text-muted">
          Stellt Claude typische Nutzerfragen (mit Websuche) und prüft, ob KLARTEXT erwähnt oder als Quelle zitiert wird. Gemessen wird nur Claude –
          ChatGPT, Gemini oder Perplexity bitte manuell stichprobenartig prüfen. Die Marke zählt nur in Großschreibung oder über die eigene Domain,
          weil „Klartext“ ein gewöhnliches deutsches Wort ist. Jeder Lauf verursacht API-Kosten (sichtbar unter „KI“).
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Letzter Lauf" value={last[0] ? dateDe(last[0].createdAt, true) : "–"} sub={`${runs.length} Läufe gespeichert`} />
        <Stat label="Erwähnungsquote" value={share === null ? "–" : `${share} %`} sub={`${ok.filter((r) => r.mentioned).length} von ${ok.length} Antworten`} />
        <Stat label="Als Quelle zitiert" value={ok.filter((r) => r.cited).length} sub="Antworten mit Link auf die eigene Domain" />
      </div>

      <section className="glass p-6">
        <ActionForm action={runVisibilityAction} submitLabel="Jetzt prüfen" pendingLabel="Prüfe … (kann 1–2 Minuten dauern)" className="flex flex-wrap items-center gap-4" buttonClass="btn-primary">
          <p className="text-sm text-muted">{cfg.prompts.length} Prompts · Modell aus den KI-Einstellungen (Vorschau-Modell)</p>
        </ActionForm>
      </section>

      {last.length > 0 && (
        <section className="glass overflow-x-auto p-2">
          <h2 className="px-3 pt-4 pb-2 text-lg font-semibold">Ergebnisse des letzten Laufs</h2>
          <table className="table-kt">
            <thead><tr><th>Prompt</th><th>Erwähnt</th><th>Position</th><th>Zitiert</th><th>Andere Anbieter</th><th>Auszug / Fehler</th></tr></thead>
            <tbody>
              {last.map((r) => (
                <tr key={r.id}>
                  <td className="max-w-xs">{r.prompt}</td>
                  <td>{r.error ? "–" : r.mentioned ? "Ja" : "Nein"}</td>
                  <td>{r.position ?? "–"}</td>
                  <td>{r.cited ? "Ja" : "–"}</td>
                  <td>{r.competitors.join(", ") || "–"}</td>
                  <td className="max-w-md text-xs">{r.error ? <span className="text-danger">{r.error}</span> : r.excerpt}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      {compCount.size > 0 && (
        <section className="glass p-6">
          <h2 className="text-lg font-semibold">Genannte andere Anbieter (letzter Lauf)</h2>
          <ul className="mt-3 flex flex-wrap gap-2">
            {[...compCount.entries()].sort((a, b) => b[1] - a[1]).map(([c, n]) => <li key={c} className="chip">{c}: {n}</li>)}
          </ul>
        </section>
      )}

      <section className="glass p-6">
        <h2 className="mb-4 text-lg font-semibold">Prompts & Vergleichsanbieter</h2>
        <ActionForm action={saveVisibilityAction} submitLabel="Speichern" className="grid gap-5 md:grid-cols-[2fr_1fr]" buttonClass="btn-secondary md:col-span-2 justify-self-start">
          <div>
            <label className="label" htmlFor="prompts">Prompts (einer pro Zeile, max. 12) – so formulieren, wie echte Nutzer fragen</label>
            <textarea id="prompts" name="prompts" rows={10} defaultValue={cfg.prompts.join("\n")} className="input text-sm" />
          </div>
          <div>
            <label className="label" htmlFor="competitors">Vergleichsanbieter (einer pro Zeile)</label>
            <textarea id="competitors" name="competitors" rows={10} defaultValue={cfg.competitors.join("\n")} className="input text-sm" />
          </div>
        </ActionForm>
      </section>
    </div>
  );
}
