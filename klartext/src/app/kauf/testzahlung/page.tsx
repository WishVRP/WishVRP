import { notFound, redirect } from "next/navigation";
import { env } from "@/lib/env";
import { euro } from "@/lib/format";
import { getOrderWithProduct } from "@/lib/payments/lookup";
import { fulfillOrder } from "@/lib/payments/orders";
import { pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata = pageMeta({ title: "Testzahlung | KLARTEXT", description: "Simulierte Zahlung im Testmodus.", path: "/kauf/testzahlung/", noindex: true });

/** Simulierter Checkout – nur aktiv mit PAYMENT_PROVIDER=mock (Entwicklung/Tests). */
export default async function MockCheckout({ searchParams }: { searchParams: Promise<{ bestellung?: string }> }) {
  if (env.paymentProvider !== "mock") notFound();
  const { bestellung } = await searchParams;
  const row = await getOrderWithProduct(bestellung);
  if (!row || row.order.provider !== "mock") notFound();
  const { order, product } = row;

  async function pay() {
    "use server";
    if (env.paymentProvider !== "mock") return;
    await fulfillOrder(order.id, { paymentId: `mock_pi_${order.id}` });
    redirect(`/kauf/erfolg/?bestellung=${order.id}&session_id=${order.providerSessionId}`);
  }
  async function cancel() {
    "use server";
    redirect(`/kauf/abgebrochen/?bestellung=${order.id}`);
  }

  return (
    <div className="container-x max-w-lg pt-36">
      <div className="glass space-y-6 p-8">
        <p className="chip border-pink/40 text-pink">Testmodus – es wird kein Geld bewegt</p>
        <h1 className="text-3xl font-semibold">Testzahlung</h1>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between"><dt className="text-muted">Produkt</dt><dd>{product.name}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Betrag</dt><dd className="font-semibold">{euro(order.amountCents)}</dd></div>
          <div className="flex justify-between"><dt className="text-muted">Bestellung</dt><dd>{order.reference}</dd></div>
        </dl>
        <div className="flex gap-3">
          <form action={pay} className="flex-1"><button className="btn-primary w-full">Testzahlung bestätigen</button></form>
          <form action={cancel}><button className="btn-secondary">Abbrechen</button></form>
        </div>
      </div>
    </div>
  );
}
