import { eq } from "drizzle-orm";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { after } from "next/server";
import { CopyButton } from "@/components/analysis/copy-button";
import { Icon } from "@/components/icons";
import { getDb, schema } from "@/db";
import { analysisToken, ensureReport } from "@/lib/analyses/service";
import { ensureFollowup } from "@/lib/followups";
import { decrypt, decryptJson } from "@/lib/crypto";
import { euro } from "@/lib/format";
import { log } from "@/lib/log";
import { getOrderWithProduct } from "@/lib/payments/lookup";
import { verifyStripeSession } from "@/lib/payments/orders";
import { pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata = pageMeta({ title: "Zahlung erfolgreich | KLARTEXT", description: "Deine Zahlung bei KLARTEXT.", path: "/kauf/erfolg/", noindex: true });

export default async function SuccessPage({ searchParams }: { searchParams: Promise<{ bestellung?: string; session_id?: string }> }) {
  const { bestellung, session_id } = await searchParams;
  let row = await getOrderWithProduct(bestellung);
  // Nur wer die zur Bestellung gehörende Checkout-Sitzung kennt, sieht diese Seite
  if (!row || !session_id || row.order.providerSessionId !== session_id) notFound();

  if (row.order.status === "open" && row.order.provider === "stripe") {
    // Serverseitige Prüfung bei Stripe, falls der Webhook noch nicht angekommen ist
    try {
      await verifyStripeSession(row.order, session_id);
    } catch (e) {
      log.error("success_verify_failed", { order: row.order.id, error: String(e) });
    }
    row = (await getOrderWithProduct(bestellung))!;
  }
  const { order, product } = row;

  if (order.status === "paid" && order.followupId) {
    const db = await getDb();
    const followupId = order.followupId;
    const [f] = await db.select().from(schema.followups).where(eq(schema.followups.id, followupId));
    const [a] = f ? await db.select().from(schema.analyses).where(eq(schema.analyses.id, f.analysisId)) : [];
    if (a) {
      after(() => ensureFollowup(followupId));
      redirect(`/ergebnis/${analysisToken(a)}/#nachfragen`);
    }
  }

  if (order.status === "paid" && order.analysisId) {
    const db = await getDb();
    const [a] = await db.select().from(schema.analyses).where(eq(schema.analyses.id, order.analysisId));
    if (a) {
      after(() => ensureReport(a.id));
      redirect(`/ergebnis/${analysisToken(a)}/`);
    }
  }

  const code = order.status === "paid" && order.creditCodeEncrypted ? decrypt(order.creditCodeEncrypted) : null;
  const gift = decryptJson<{ from: string; to: string; message: string }>(order.giftEncrypted);

  return (
    <div className="container-x max-w-2xl pt-36 text-center">
      {order.status === "paid" ? (
        <>
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-ok/15 text-ok">
            <Icon name="check" className="h-8 w-8" />
          </span>
          <h1 className="mt-6 text-4xl font-semibold">Danke für deinen Kauf!</h1>
          <p className="mt-3 text-muted">
            Bestellung {order.reference} · {product.name} · {euro(order.amountCents)}
          </p>
          {code && gift && (
            <div className="glass mt-10 space-y-4 p-7 text-left">
              <p className="eyebrow">Dein Geschenk</p>
              <p className="text-lg">
                {gift.to ? <>Für <strong>{gift.to}</strong></> : "Geschenkgutschein"}
                {gift.from ? <> · von {gift.from}</> : null}
              </p>
              {gift.message && <p className="rounded-2xl border border-line bg-white/[0.02] p-4 italic text-muted">„{gift.message}“</p>}
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono text-2xl tracking-widest">{code}</span>
                <CopyButton text={code} />
              </div>
              <p className="text-sm text-muted">Gilt für {product.bundleCredits} Analysen nach Wahl, 12 Monate. Eingelöst wird nach der kostenlosen Einschätzung.</p>
              <a href={`/kauf/geschenkkarte/?bestellung=${order.id}&session_id=${session_id}`} className="btn-primary" download>
                Geschenkkarte als PDF herunterladen
              </a>
            </div>
          )}
          {code && !gift && (
            <div className="glass mt-10 p-7 text-left">
              <p className="text-sm text-muted">Dein Paket-Code ({product.bundleCredits} Analysen, 12 Monate gültig)</p>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <span className="font-mono text-2xl tracking-widest">{code}</span>
                <CopyButton text={code} />
              </div>
              <p className="mt-4 text-sm text-muted">
                Bitte notiere dir den Code. {order.userId ? "Das Guthaben ist zusätzlich in deinem Konto hinterlegt." : order.email ? "Wir haben ihn dir auch per E-Mail geschickt." : ""}
              </p>
            </div>
          )}
          <Link href="/analysen/" className="btn-primary mt-10">Analyse starten</Link>
        </>
      ) : order.status === "refunded" ? (
        <>
          <h1 className="text-4xl font-semibold">Diese Analyse war bereits freigeschaltet.</h1>
          <p className="mt-4 text-muted">Die doppelte Zahlung wurde automatisch erstattet. Die Gutschrift kann je nach Zahlungsart einige Tage dauern.</p>
        </>
      ) : (
        <>
          <h1 className="text-4xl font-semibold">Zahlung wird bestätigt …</h1>
          <p className="mt-4 text-muted">Das dauert normalerweise nur einen Moment. Lade die Seite gleich neu.</p>
          <Link href={`/kauf/erfolg/?bestellung=${order.id}&session_id=${session_id}`} className="btn-secondary mt-8">Neu laden</Link>
        </>
      )}
    </div>
  );
}
