import { eq } from "drizzle-orm";
import Link from "next/link";
import { getDb, schema } from "@/db";
import { analysisToken } from "@/lib/analyses/service";
import { getOrderWithProduct } from "@/lib/payments/lookup";
import { pageMeta } from "@/lib/seo";

export const dynamic = "force-dynamic";
export const metadata = pageMeta({ title: "Zahlung abgebrochen | KLARTEXT", description: "Die Zahlung wurde abgebrochen.", path: "/kauf/abgebrochen/", noindex: true });

export default async function CancelPage({ searchParams }: { searchParams: Promise<{ bestellung?: string }> }) {
  const { bestellung } = await searchParams;
  const row = await getOrderWithProduct(bestellung);
  let back = "/analysen/";
  if (row?.order.analysisId && row.order.status === "open") {
    const db = await getDb();
    const [a] = await db.select().from(schema.analyses).where(eq(schema.analyses.id, row.order.analysisId));
    if (a && a.fullStatus === "locked") back = `/ergebnis/${analysisToken(a)}/`;
  }
  return (
    <div className="container-x max-w-2xl pt-36 text-center">
      <h1 className="text-4xl font-semibold">Zahlung abgebrochen</h1>
      <p className="mt-4 text-muted">Es wurde nichts berechnet. Deine kostenlose Einschätzung bleibt erhalten.</p>
      <Link href={back} className="btn-primary mt-8">Zurück zur Analyse</Link>
    </div>
  );
}
