import { pct, Stat } from "@/components/admin/stat";
import { LANDINGS } from "@/content/landings";
import { funnel, marketingStats } from "@/lib/admin/stats";
import { euro } from "@/lib/format";

export default async function AdminMarketing({ searchParams }: { searchParams: Promise<{ tage?: string }> }) {
  const { tage } = await searchParams;
  const days = [7, 30, 90].includes(Number(tage)) ? Number(tage) : 30;
  const [m, f] = await Promise.all([marketingStats(days), funnel(days)]);
  const landing = LANDINGS.map((l) => {
    const slug = `${l.category}/${l.topic}`;
    const path = `/${slug}/`;
    const views = m.pages.find((p) => p.path === path);
    const started = m.landingAnalyses.find((x) => x.lp === slug)?.n ?? 0;
    const paid = m.landingOrders.find((x) => x.lp === slug);
    return { slug, path, views: views?.views ?? 0, entries: views?.entries ?? 0, started, paid: paid?.n ?? 0, cents: paid?.cents ?? 0 };
  });

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold">Marketing</h1>
        <nav className="flex gap-2">
          {[7, 30, 90].map((d) => (
            <a key={d} href={`/admin/marketing/?tage=${d}`} className={`chip ${d === days ? "border-violet/50 text-fg" : ""}`}>{d} Tage</a>
          ))}
        </nav>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Besuche" value={f.visits.toLocaleString("de-DE")} />
        <Stat label="Besuch → Vorschau" value={pct(f.visitToPreview)} />
        <Stat label="Vorschau → Kauf" value={pct(f.conversion)} />
        <Stat label="Seitenaufrufe" value={f.views.toLocaleString("de-DE")} />
      </div>

      <section className="glass overflow-x-auto p-2">
        <h2 className="px-3 pt-4 pb-2 text-lg font-semibold">Landingpage-Performance</h2>
        <table className="table-kt">
          <thead><tr><th>Landingpage</th><th>Aufrufe</th><th>Einstiege</th><th>Analysen gestartet</th><th>Käufe</th><th>Umsatz</th><th>Conversion</th></tr></thead>
          <tbody>
            {landing.map((l) => (
              <tr key={l.slug}>
                <td><a href={l.path} className="text-violet-soft underline" target="_blank">{l.path}</a></td>
                <td>{l.views}</td><td>{l.entries}</td><td>{l.started}</td><td>{l.paid}</td><td>{euro(l.cents)}</td>
                <td>{l.started ? pct(l.paid / l.started) : "–"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="glass overflow-x-auto p-2">
          <h2 className="px-3 pt-4 pb-2 text-lg font-semibold">Besucherquellen</h2>
          <table className="table-kt">
            <thead><tr><th>Quelle (Domain)</th><th>Besuche</th></tr></thead>
            <tbody>
              {m.sources.length === 0 && <tr><td colSpan={2} className="py-6 text-center">Noch keine Daten.</td></tr>}
              {m.sources.map((s) => <tr key={s.source}><td>{s.source}</td><td>{s.visits}</td></tr>)}
            </tbody>
          </table>
        </section>
        <section className="glass overflow-x-auto p-2">
          <h2 className="px-3 pt-4 pb-2 text-lg font-semibold">Kampagnen (UTM)</h2>
          <table className="table-kt">
            <thead><tr><th>Quelle</th><th>Medium</th><th>Kampagne</th><th>Aufrufe</th></tr></thead>
            <tbody>
              {m.campaigns.length === 0 && <tr><td colSpan={4} className="py-6 text-center">Noch keine Kampagnen. Links mit ?utm_source=…&utm_medium=…&utm_campaign=… versehen.</td></tr>}
              {m.campaigns.map((c, i) => <tr key={i}><td>{c.source ?? "–"}</td><td>{c.medium ?? "–"}</td><td>{c.campaign}</td><td>{c.visits}</td></tr>)}
            </tbody>
          </table>
        </section>
      </div>

      <section className="glass overflow-x-auto p-2">
        <h2 className="px-3 pt-4 pb-2 text-lg font-semibold">Meistbesuchte Seiten</h2>
        <table className="table-kt">
          <thead><tr><th>Pfad</th><th>Aufrufe</th><th>Einstiege</th></tr></thead>
          <tbody>{m.pages.map((p) => <tr key={p.path}><td>{p.path}</td><td>{p.views}</td><td>{p.entries}</td></tr>)}</tbody>
        </table>
      </section>

      <section className="glass p-6 text-sm text-muted">
        <h2 className="mb-2 text-lg font-semibold text-fg">Kampagnenlinks erstellen</h2>
        <p>Beispiel für TikTok: <code className="text-fg">/beziehung/nachrichten-analysieren/?utm_source=tiktok&amp;utm_medium=social&amp;utm_campaign=ok-mit-punkt</code></p>
      </section>
    </div>
  );
}
