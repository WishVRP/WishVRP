import { desc, eq } from "drizzle-orm";
import Link from "next/link";
import { Icon } from "@/components/icons";
import { getDb, schema } from "@/db";
import { analysisToken } from "@/lib/analyses/service";
import { requireUser } from "@/lib/auth";
import { decrypt } from "@/lib/crypto";
import { dateDe, euro } from "@/lib/format";
import { userCredits } from "@/lib/payments/credits";
import { pageMeta } from "@/lib/seo";
import { logoutAction } from "./actions";

export const dynamic = "force-dynamic";
export const metadata = pageMeta({ title: "Mein Konto | KLARTEXT", description: "Deine Analysen, Käufe, PDF-Berichte und Kontoeinstellungen bei KLARTEXT.", path: "/konto/", noindex: true });

const STATUS: Record<string, string> = { locked: "Vorschau", pending: "Wird erstellt", generating: "Wird erstellt", ready: "Vollständig", failed: "Wird erneut versucht" };
const ORDER_STATUS: Record<string, string> = { open: "Offen", paid: "Bezahlt", expired: "Abgelaufen", failed: "Fehlgeschlagen", refunded: "Erstattet" };

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ hinweis?: string }> }) {
  const user = await requireUser("/konto/");
  const { hinweis } = await searchParams;
  const db = await getDb();
  const [analyses, orders, credits] = await Promise.all([
    db
      .select({ a: schema.analyses, p: schema.products })
      .from(schema.analyses)
      .innerJoin(schema.products, eq(schema.products.id, schema.analyses.productId))
      .where(eq(schema.analyses.userId, user.id))
      .orderBy(desc(schema.analyses.createdAt)),
    db
      .select({ o: schema.orders, p: schema.products })
      .from(schema.orders)
      .innerJoin(schema.products, eq(schema.products.id, schema.orders.productId))
      .where(eq(schema.orders.userId, user.id))
      .orderBy(desc(schema.orders.createdAt)),
    userCredits(user.id),
  ]);

  return (
    <div className="container-x pt-32 sm:pt-36">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow mb-2">Mein Konto</p>
          <h1 className="text-4xl font-semibold">Hallo!</h1>
          <p className="mt-1 text-muted">{user.email}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {user.role === "admin" && <Link href="/admin/" className="btn-secondary btn-sm">Admin-Dashboard</Link>}
          <Link href="/konto/einstellungen/" className="btn-secondary btn-sm">Einstellungen</Link>
          <form action={logoutAction}><button className="btn-ghost btn-sm">Abmelden</button></form>
        </div>
      </div>
      {hinweis === "kein-zugriff" && <p className="mt-6 rounded-2xl border border-danger/30 bg-danger/10 p-3 text-sm text-danger">Für diesen Bereich fehlt dir die Berechtigung.</p>}

      {credits.length > 0 && (
        <div className="glass mt-10 flex items-center gap-4 p-6">
          <Icon name="stack" className="h-6 w-6 text-violet-soft" />
          <p>
            Paket-Guthaben: <strong>{credits.reduce((s, c) => s + c.remaining, 0)} Analyse(n)</strong> – einlösbar nach jeder kostenlosen Einschätzung.
          </p>
        </div>
      )}

      <section className="mt-12" aria-labelledby="analysen">
        <h2 id="analysen" className="text-2xl font-semibold">Meine Analysen</h2>
        {analyses.length === 0 ? (
          <div className="glass mt-5 p-8 text-center text-muted">
            Noch keine Analysen gespeichert. <Link href="/analysen/" className="text-violet-soft underline">Jetzt eine starten</Link>
          </div>
        ) : (
          <ul className="mt-5 grid gap-4 md:grid-cols-2">
            {analyses.map(({ a, p }) => {
              const token = analysisToken(a);
              return (
                <li key={a.id} className="glass flex items-center justify-between gap-4 p-5">
                  <div>
                    <p className="font-semibold">{p.name}</p>
                    <p className="text-sm text-subtle">{dateDe(a.createdAt, true)} · {STATUS[a.fullStatus]}</p>
                  </div>
                  <div className="flex gap-2">
                    {a.fullStatus === "ready" && (
                      <a href={`/ergebnis/${token}/pdf/`} className="btn-ghost btn-sm" aria-label={`PDF ${p.name} herunterladen`}>
                        <Icon name="download" className="h-4 w-4" /> PDF
                      </a>
                    )}
                    <Link href={`/ergebnis/${token}/`} className="btn-secondary btn-sm">Öffnen</Link>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section className="mt-12" aria-labelledby="kaeufe">
        <h2 id="kaeufe" className="text-2xl font-semibold">Meine Käufe</h2>
        {orders.length === 0 ? (
          <p className="mt-4 text-muted">Noch keine Käufe.</p>
        ) : (
          <div className="glass mt-5 overflow-x-auto p-2">
            <table className="table-kt">
              <thead>
                <tr><th>Datum</th><th>Bestellung</th><th>Produkt</th><th>Betrag</th><th>Status</th><th>Beleg / Code</th></tr>
              </thead>
              <tbody>
                {orders.map(({ o, p }) => (
                  <tr key={o.id}>
                    <td>{dateDe(o.createdAt)}</td>
                    <td className="font-mono text-xs">{o.reference}</td>
                    <td>{p.name}</td>
                    <td>{euro(o.amountCents)}</td>
                    <td>{ORDER_STATUS[o.status]}{o.refundStatus === "partial" ? " (teilw. erstattet)" : ""}</td>
                    <td>
                      {o.receiptUrl && <a href={o.receiptUrl} className="text-violet-soft underline" rel="noopener noreferrer" target="_blank">Beleg</a>}
                      {o.creditCodeEncrypted && <span className="font-mono text-xs">{decrypt(o.creditCodeEncrypted)}</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-3 text-xs text-subtle">Rechnungen und Zahlungsbelege stellt unser Zahlungsdienstleister Stripe per E-Mail aus.</p>
      </section>
    </div>
  );
}
