import { clientKey, sameOrigin } from "@/lib/client-key";
import { count, tooMany } from "@/lib/limits";
import { berichtPdf, pdfName } from "@/lib/pdf-bericht";
import { pruefeSiegel } from "@/lib/siegel";
export const dynamic = "force-dynamic";
const nein = (text: string, status: number) => new Response(text, { status, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex, nofollow" } });
/** Erzeugt das PDF aus einem unterschriebenen Ergebnis. Es wird nichts gespeichert, und es gibt keine abrufbare Adresse für den Bericht. */
export async function POST(req: Request) {
  if (!sameOrigin(req.headers)) return nein("Nicht erlaubt.", 403);
  if (Number(req.headers.get("content-length") ?? 0) > 220_000) return nein("Der Bericht ist zu groß.", 413);
  const r = pruefeSiegel(await req.text());
  if (!r) return nein("Der Bericht ist nicht mehr aktuell. Bitte prüfen Sie die Seite noch einmal.", 410);
  try {
    if (await tooMany(`pdf:${clientKey(req.headers)}`, 20, 60)) return nein("Es wurden gerade viele Berichte erstellt. Bitte versuchen Sie es später erneut.", 429);
    const pdf = await berichtPdf(r);
    await count("bericht_pdf");
    return new Response(new Uint8Array(pdf), { headers: { "content-type": "application/pdf", "content-disposition": `attachment; filename="${pdfName(r)}"`, "cache-control": "private, no-store", "x-robots-tag": "noindex, nofollow" } });
  } catch { console.error("PDF-Bericht konnte nicht erstellt werden"); return nein("Der Bericht ließ sich nicht erstellen. Bitte versuchen Sie es erneut.", 500); }
}
