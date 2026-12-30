import { getOffer, validOfferToken } from "@/lib/business";
import { angebotPdf } from "@/lib/pdf";
export async function GET(_: Request, { params }: { params: Promise<{ id: string; token: string }> }) {
  const { id, token } = await params, o = validOfferToken(id, token) ? await getOffer(id) : undefined;
  if (!o || o.status === "entwurf") return new Response("Nicht gefunden", { status: 404 });
  return new Response(new Uint8Array(await angebotPdf(o)), { headers: { "content-type": "application/pdf", "content-disposition": `attachment; filename="Angebot-${o.number}.pdf"`, "cache-control": "private, no-store", "x-content-type-options": "nosniff" } });
}
