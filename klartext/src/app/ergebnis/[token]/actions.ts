"use server";

import { after } from "next/server";
import { redirect } from "next/navigation";
import { claimAnalysisForUser, deleteAnalysis, ensureReport, findAnalysisByToken } from "@/lib/analyses/service";
import { getCurrentUser } from "@/lib/auth";
import { redeemCredit } from "@/lib/payments/credits";
import { headers } from "next/headers";
import { clientIdentity, rateLimit } from "@/lib/rate-limit";

export type ActionState = { error?: string; ok?: string } | null;

export async function redeemAction(token: string, _prev: ActionState, form: FormData): Promise<ActionState> {
  const h = await headers();
  if (!(await rateLimit("redeem", clientIdentity(h), 10, 3600))) return { error: "Zu viele Versuche. Bitte warte eine Stunde." };
  const row = await findAnalysisByToken(token);
  if (!row) return { error: "Analyse nicht gefunden." };
  const user = await getCurrentUser();
  const code = String(form.get("code") ?? "").trim();
  const result = await redeemCredit({ analysisId: row.analysis.id, productSlug: row.product.slug, code: code || null, userId: user?.id ?? null });
  if (!result.ok) return { error: result.error };
  after(() => ensureReport(row.analysis.id));
  redirect(`/ergebnis/${token}/`);
}

export async function claimAction(token: string) {
  const user = await getCurrentUser();
  const row = await findAnalysisByToken(token);
  if (user && row) await claimAnalysisForUser(row.analysis.id, user.id);
  redirect(`/ergebnis/${token}/`);
}

export async function deleteAction(token: string) {
  const row = await findAnalysisByToken(token);
  if (row) await deleteAnalysis(row.analysis.id);
  redirect("/?geloescht=1");
}
