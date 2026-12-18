import { findAnalysisByToken, readReport } from "@/lib/analyses/service";
import { jsonError } from "@/lib/http";
import { renderReportPdf } from "@/lib/pdf";

export async function GET(_req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const row = await findAnalysisByToken(token);
  if (!row) return jsonError("Nicht gefunden.", 404);
  const report = row.analysis.fullStatus === "ready" ? readReport(row.analysis) : null;
  if (!report) return jsonError("Der vollständige Bericht ist (noch) nicht verfügbar.", 403);
  const bytes = await renderReportPdf({ report, productName: row.product.name, createdAt: row.analysis.createdAt });
  const name = `klartext-${row.product.slug}-${row.analysis.createdAt.toISOString().slice(0, 10)}.pdf`;
  return new Response(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${name}"`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
