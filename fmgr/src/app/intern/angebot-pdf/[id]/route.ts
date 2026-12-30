import { getOffer } from "@/lib/business";
import { isUuid } from "@/lib/db";
import { angebotPdf } from "@/lib/pdf";
import { requireAdmin } from "@/lib/session";
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  await requireAdmin();
  const { id } = await params, o = isUuid(id) ? await getOffer(id) : undefined;
  if (!o) return new Response("Nicht gefunden", { status: 404 });
  return new Response(new Uint8Array(await angebotPdf(o)), { headers: { "content-type": "application/pdf", "content-disposition": `attachment; filename="Angebot-${o.number}${o.status === "entwurf" ? "-Entwurf" : ""}.pdf"`, "cache-control": "private, no-store" } });
}
