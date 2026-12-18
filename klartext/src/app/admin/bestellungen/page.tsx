import { and, desc, eq, type SQL } from "drizzle-orm";
import Link from "next/link";
import { getDb, schema } from "@/db";
import { dateDe, euro } from "@/lib/format";

const STATUS = ["open", "paid", "expired", "failed", "refunded"] as const;
const LABEL: Record<string, string> = { open: "Offen", paid: "Bezahlt", expired: "Abgelaufen", failed: "Fehlgeschlagen", refunded: "Erstattet" };

/** E-Mail-Adressen werden nur maskiert angezeigt (Datenminimierung). */
function mask(email: string | null) {
  if (!email) return "–";
  const [u, d] = email.split("@");
  return `${u.slice(0, 1)}***@${d}`;
}

export default async function AdminOrders({ searchParams }: { searchParams: Promise<{ status?: string; seite?: string }> }) {
  const { status, seite } = await searchParams;
  const page = Math.max(1, Number(seite) || 1);
  const db = await getDb();
  const conds: SQL[] = [];
  if (status && (STATUS as readonly string[]).includes(status)) conds.push(eq(schema.orders.status, status as (typeof STATUS)[number]));
  const rows = await db
    .select({ o: schema.orders, p: schema.products })
    .from(schema.orders)
    .innerJoin(schema.products, eq(schema.products.id, schema.orders.productId))
    .where(conds.length ? and(...conds) : undefined)
    .orderBy(desc(schema.orders.createdAt))
    .limit(50)
    .offset((page - 1) * 50);
  const stripeTest = process.env.STRIPE_SECRET_KEY?.startsWith("sk_test_");

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold">Bestellungen</h1>
      <nav className="flex flex-wrap gap-2" aria-label="Filter">
        <Link href="/admin/bestellungen/" className={`chip ${!status ? "border-violet/50 text-fg" : ""}`}>Alle</Link>
        {STATUS.map((s) => (
          <Link key={s} href={`/admin/bestellungen/?status=${s}`} className={`chip ${status === s ? "border-violet/50 text-fg" : ""}`}>{LABEL[s]}</Link>
        ))}
      </nav>
      <div className="glass overflow-x-auto p-2">
        <table className="table-kt">
          <thead>
            <tr><th>Kaufdatum</th><th>Referenz</th><th>Produkt</th><th>Betrag</th><th>Zahlung</th><th>Erstattung</th><th>Kunde</th><th>Anbieter</th></tr>
          </thead>
          <tbody>
            {rows.length === 0 && <tr><td colSpan={8} className="py-8 text-center">Keine Bestellungen.</td></tr>}
            {rows.map(({ o, p }) => (
              <tr key={o.id}>
                <td>{dateDe(o.paidAt ?? o.createdAt, true)}</td>
                <td className="font-mono text-xs">{o.reference}</td>
                <td>{p.name}</td>
                <td>{euro(o.amountCents)}</td>
                <td>{LABEL[o.status]}</td>
                <td>{o.refundStatus === "none" ? "–" : `${o.refundStatus === "full" ? "voll" : "teilweise"} (${euro(o.refundedCents)})`}</td>
                <td>{mask(o.email)}{o.userId ? " · Konto" : " · Gast"}</td>
                <td>
                  {o.provider === "stripe" && o.providerPaymentId ? (
                    <a className="text-violet-soft underline" target="_blank" rel="noopener noreferrer" href={`https://dashboard.stripe.com/${stripeTest ? "test/" : ""}payments/${o.providerPaymentId}`}>Stripe</a>
                  ) : (
                    o.provider
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex justify-between text-sm">
        {page > 1 ? <Link href={`/admin/bestellungen/?${status ? `status=${status}&` : ""}seite=${page - 1}`} className="btn-ghost btn-sm">← Neuer</Link> : <span />}
        {rows.length === 50 && <Link href={`/admin/bestellungen/?${status ? `status=${status}&` : ""}seite=${page + 1}`} className="btn-ghost btn-sm">Älter →</Link>}
      </div>
      <p className="text-xs text-subtle">Rückerstattungen werden im Stripe-Dashboard ausgelöst; der Status wird per Webhook (charge.refunded) übernommen.</p>
    </div>
  );
}
