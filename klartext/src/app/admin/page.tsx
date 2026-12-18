import { Bars, pct, Stat, usd } from "@/components/admin/stat";
import { aiUsage, dailyRevenue, funnel, revenueByProduct, salesSummary } from "@/lib/admin/stats";
import { euro } from "@/lib/format";

export default async function AdminDashboard() {
  const [sales, f, byProduct, daily, ai] = await Promise.all([salesSummary(), funnel(30), revenueByProduct(), dailyRevenue(30), aiUsage()]);
  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-semibold">Dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Gesamtumsatz" value={euro(sales.total.cents)} sub={`${sales.total.count} Verkäufe · abzgl. Erstattungen`} />
        <Stat label="Heute" value={euro(sales.today.cents)} sub={`${sales.today.count} Verkäufe`} />
        <Stat label="Diese Woche" value={euro(sales.week.cents)} sub={`${sales.week.count} Verkäufe`} />
        <Stat label="Dieser Monat" value={euro(sales.month.cents)} sub={`${sales.month.count} Verkäufe`} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Stat label="Besuche (30 T.)" value={f.visits.toLocaleString("de-DE")} sub={`${f.views.toLocaleString("de-DE")} Seitenaufrufe · cookielos`} />
        <Stat label="Kostenlose Analysen" value={f.freeAnalyses} sub="30 Tage" />
        <Stat label="Bezahlte Analysen" value={f.paidAnalyses} sub="30 Tage, inkl. Paket" />
        <Stat label="Conversion" value={pct(f.conversion)} sub="Vorschau → Kauf" />
        <Stat label="KI-Kosten heute" value={usd(ai.today.cost)} sub={`${ai.today.calls} Aufrufe`} />
      </div>
      <section className="glass p-6">
        <h2 className="mb-4 text-lg font-semibold">Umsatz der letzten 30 Tage</h2>
        <Bars label="Tagesumsatz" data={daily.map((d) => ({ key: d.day, value: d.cents, title: `${d.day}: ${euro(d.cents)}` }))} />
      </section>
      <section className="glass overflow-x-auto p-2">
        <h2 className="px-3 pt-4 pb-2 text-lg font-semibold">Umsatz je Produkt</h2>
        <table className="table-kt">
          <thead><tr><th>Produkt</th><th>Verkäufe</th><th>Umsatz</th></tr></thead>
          <tbody>
            {byProduct.map((p) => (
              <tr key={p.slug}><td>{p.name}</td><td>{p.count}</td><td>{euro(Number(p.cents))}</td></tr>
            ))}
          </tbody>
        </table>
      </section>
      <p className="text-xs text-subtle">
        Besuche = Einstiege von außen (ohne Cookies, ohne IP). Kostenlose Analysen werden aus dem KI-Protokoll gezählt, da nicht gekaufte Analysen nach 72 h gelöscht werden.
      </p>
    </div>
  );
}
