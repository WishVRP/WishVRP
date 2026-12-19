import { after, NextResponse } from "next/server";
import { ensureReport, findAnalysisByToken } from "@/lib/analyses/service";
import { ensureFollowup, pendingFollowupIds } from "@/lib/followups";
import { jsonError } from "@/lib/http";

export const maxDuration = 300;

/** Statusabfrage für die Ergebnisseite. Stößt die Berichtserstellung an, falls nötig (idempotent). */
export async function GET(_req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const row = await findAnalysisByToken(token);
  if (!row) return jsonError("Nicht gefunden.", 404);
  const { analysis } = row;
  if (analysis.fullStatus === "pending" || (analysis.fullStatus === "failed" && analysis.generationAttempts < 5)) {
    after(() => ensureReport(analysis.id));
  }
  const pending = await pendingFollowupIds(analysis.id);
  for (const id of pending) after(() => ensureFollowup(id));
  return NextResponse.json(
    { status: analysis.fullStatus, attempts: analysis.generationAttempts, followupsPending: pending.length },
    { headers: { "Cache-Control": "no-store" } },
  );
}
