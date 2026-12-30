import { notFound } from "next/navigation";
import { day } from "@/components/intern/ui";
import { euro } from "@/config/katalog";
import { isUuid, one } from "@/lib/db";
import { requireAdmin } from "@/lib/session";
export default async function Page({ params }: PageProps<"/intern/rechnung/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const r = isUuid(id) ? await one<{ number: string; amount_cents: number; issuer: Record<string, string>; recipient: { address: string }; title: string; tax_note: string; service_date: string; due_on: Date; created_at: Date; status: string }>("select * from invoices where id=$1", [id]) : undefined;
  if (!r) notFound();
  return <article className="schmal stapel"><p>{r.issuer.legalName}<br />{r.issuer.street}<br />{r.issuer.city}{r.issuer.represented && <><br />Inhaber: {r.issuer.represented}</>}{r.issuer.taxNumber && <><br />Steuernummer: {r.issuer.taxNumber}</>}{r.issuer.vatId && <><br />Umsatzsteuer-ID: {r.issuer.vatId}</>}</p><p className="klartext">{r.recipient.address}</p><h1>Rechnung {r.number}</h1>{r.status === "storniert" && <p className="meldung fehler">Storniert</p>}<p>Datum: {day(r.created_at)}<br />Leistungszeitraum: {r.service_date}</p><table className="tab"><tbody><tr><th scope="row">{r.title}</th><td className="z">{euro(r.amount_cents)}</td></tr></tbody></table><p>{r.tax_note}</p><p>Zahlbar bis {day(r.due_on)}.</p></article>;
}
