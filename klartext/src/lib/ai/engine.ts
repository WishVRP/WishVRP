import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { and, gte, sql } from "drizzle-orm";
import type { z } from "zod";
import { getDb, schema } from "@/db";
import type { Product } from "@/db/schema";
import { env } from "@/lib/env";
import { log } from "@/lib/log";
import { getSettings, type AppSettings } from "@/lib/settings";
import type { Answers } from "@/products/types";
import { mockFollowup, mockPreview, mockReport } from "./mock";
import { costMicros } from "./pricing";
import { buildFollowupInstruction, buildFullInstruction, buildPreviewInstruction, buildSystemPrompt, renderAnswers } from "./prompts";
import { FollowupSchema, PreviewSchema, ReportSchema, type FollowupAnswer, type Preview, type Report } from "./schemas";

export class AiError extends Error {
  constructor(
    public code: "disabled" | "budget" | "refusal" | "invalid" | "timeout" | "unavailable" | "config",
    message: string,
  ) {
    super(message);
  }
}

export interface ImageInput {
  mediaType: "image/jpeg" | "image/png" | "image/webp";
  base64: string;
}

interface RunOptions {
  product: Product;
  answers: Answers;
  image?: ImageInput | null;
  analysisId?: string | null;
  landingSlug?: string | null;
}

let client: Anthropic | null = null;
function anthropic(): Anthropic {
  if (!env.anthropicKey) throw new AiError("config", "ANTHROPIC_API_KEY ist nicht gesetzt.");
  client ??= new Anthropic({ apiKey: env.anthropicKey, timeout: env.aiTimeoutMs, maxRetries: 2 });
  return client;
}

/** Tageskosten in Mikro-USD (UTC-Tag) */
export async function spentTodayMicros(): Promise<number> {
  const db = await getDb();
  const start = new Date();
  start.setUTCHours(0, 0, 0, 0);
  const [row] = await db
    .select({ total: sql<number>`coalesce(sum(${schema.aiCalls.costMicros}), 0)::int` })
    .from(schema.aiCalls)
    .where(and(gte(schema.aiCalls.createdAt, start)));
  return Number(row?.total ?? 0);
}

async function guard(settings: AppSettings, kind: "preview" | "full") {
  if (!settings.aiEnabled) throw new AiError("disabled", "Die KI-Analysen sind vorübergehend pausiert.");
  const spent = await spentTodayMicros();
  // Bezahlte Analysen dürfen das Budget um 20 % überschreiten, damit Käufe nie hängen bleiben
  const limit = settings.dailyBudgetUsd * 1_000_000 * (kind === "full" ? 1.2 : 1);
  if (spent >= limit) throw new AiError("budget", "Das Tageslimit für kostenlose Vorschauen ist erreicht. Bitte versuche es morgen erneut.");
}

async function record(entry: typeof schema.aiCalls.$inferInsert) {
  try {
    const db = await getDb();
    await db.insert(schema.aiCalls).values(entry);
  } catch (e) {
    log.error("ai_call_log_failed", { error: String(e) });
  }
}

async function call<T>(
  kind: "preview" | "full" | "followup",
  opts: RunOptions & { rawInput?: string },
  zodSchema: z.ZodType<T>,
  instruction: string,
  settings: AppSettings,
): Promise<T> {
  const { product, answers, image } = opts;
  // Nachfragen nutzen das Modell der Vollanalyse (gleiche Qualität wie der Bericht)
  const model = (kind === "preview" ? product.modelPreview : product.modelFull) || (kind === "preview" ? settings.modelPreview : settings.modelFull);
  const started = Date.now();
  const base = { analysisId: opts.analysisId ?? null, productSlug: product.slug, kind, model, landingSlug: opts.landingSlug ?? null } as const;

  const content: Anthropic.Beta.BetaContentBlockParam[] = [];
  if (image) content.push({ type: "image", source: { type: "base64", media_type: image.mediaType, data: image.base64 } });
  const input = opts.rawInput ?? renderAnswers(product.questions, answers);
  content.push({ type: "text", text: `${instruction}\n\n<eingaben>\n${input}\n</eingaben>` });

  try {
    const response = await anthropic().beta.messages.parse({
      model,
      max_tokens: kind === "preview" ? 4000 : kind === "followup" ? 8000 : Math.min(Math.max(product.maxTokensFull, 4000) + 6000, 32000),
      // Statischer Systemprompt zuerst → Prompt-Caching greift über Anfragen hinweg
      system: [{ type: "text", text: buildSystemPrompt(settings.basePrompt, product), cache_control: { type: "ephemeral" } }],
      messages: [{ role: "user", content }],
      output_config: { effort: kind === "full" ? settings.effortFull : settings.effortPreview, format: betaZodOutputFormat(zodSchema) },
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
    });

    const usage = {
      input: response.usage.input_tokens ?? 0,
      output: response.usage.output_tokens ?? 0,
      cacheRead: response.usage.cache_read_input_tokens ?? 0,
      cacheWrite: response.usage.cache_creation_input_tokens ?? 0,
    };
    const common = {
      ...base,
      model: response.model,
      inputTokens: usage.input,
      outputTokens: usage.output,
      cacheReadTokens: usage.cacheRead,
      cacheWriteTokens: usage.cacheWrite,
      costMicros: costMicros(response.model, usage),
      durationMs: Date.now() - started,
    };

    if (response.stop_reason === "refusal") {
      await record({ ...common, status: "refusal", error: `refusal:${response.stop_details?.category ?? "unknown"}` });
      throw new AiError("refusal", "Zu dieser Eingabe kann leider keine Analyse erstellt werden.");
    }
    if (response.stop_reason === "max_tokens" || !response.parsed_output) {
      await record({ ...common, status: "invalid", error: `stop_reason:${response.stop_reason}` });
      throw new AiError("invalid", "Die Analyse war unvollständig.");
    }
    const parsed = zodSchema.safeParse(response.parsed_output);
    if (!parsed.success) {
      await record({ ...common, status: "invalid", error: "schema_mismatch" });
      throw new AiError("invalid", "Die Analyse hatte ein unerwartetes Format.");
    }
    await record({ ...common, status: "ok" });
    return parsed.data;
  } catch (e) {
    if (e instanceof AiError) throw e;
    const durationMs = Date.now() - started;
    let code: AiError["code"] = "unavailable";
    let msg = "unknown";
    if (e instanceof Anthropic.APIConnectionTimeoutError) {
      code = "timeout";
      msg = "timeout";
    } else if (e instanceof Anthropic.RateLimitError) msg = "rate_limit";
    else if (e instanceof Anthropic.AuthenticationError) {
      code = "config";
      msg = "authentication";
    } else if (e instanceof Anthropic.BadRequestError) msg = `bad_request:${e.message.slice(0, 200)}`;
    else if (e instanceof Anthropic.APIError) msg = `api_${e.status}`;
    else if (e instanceof Anthropic.APIConnectionError) msg = "connection";
    else msg = e instanceof Error ? e.message.slice(0, 200) : String(e);
    await record({ ...base, durationMs, status: "error", error: msg });
    log.error("ai_call_failed", { kind, product: product.slug, error: msg });
    throw new AiError(code, "Die KI ist gerade nicht erreichbar. Bitte versuche es gleich noch einmal.");
  }
}

export async function generatePreview(opts: RunOptions): Promise<Preview> {
  const settings = await getSettings();
  await guard(settings, "preview");
  if (env.aiProvider === "mock") {
    await record({ analysisId: opts.analysisId ?? null, productSlug: opts.product.slug, kind: "preview", model: "mock", status: "ok", landingSlug: opts.landingSlug ?? null });
    return mockPreview(opts.product, opts.answers);
  }
  return call("preview", opts, PreviewSchema, buildPreviewInstruction(opts.product, !!opts.image), settings);
}

export async function generateReport(opts: RunOptions): Promise<Report> {
  const settings = await getSettings();
  await guard(settings, "full");
  if (env.aiProvider === "mock") {
    await record({ analysisId: opts.analysisId ?? null, productSlug: opts.product.slug, kind: "full", model: "mock", status: "ok" });
    return mockReport(opts.product, opts.answers);
  }
  return call("full", opts, ReportSchema, buildFullInstruction(opts.product, !!opts.image), settings);
}

/** Bezahlte Nachfrage: beantwortet eine Frage auf Grundlage des fertigen Berichts (Original-Eingaben sind gelöscht). */
export async function generateFollowup(opts: { product: Product; followupProduct: Product; report: Report; question: string; analysisId?: string | null }): Promise<FollowupAnswer> {
  const settings = await getSettings();
  await guard(settings, "full");
  const fp = opts.followupProduct;
  if (env.aiProvider === "mock") {
    await record({ analysisId: opts.analysisId ?? null, productSlug: fp.slug, kind: "followup", model: "mock", status: "ok" });
    return mockFollowup(opts.question);
  }
  const reportText = [
    opts.report.title,
    opts.report.summary,
    ...opts.report.sections.map((s) => `## ${s.heading}\n${s.body}\n${s.bullets.map((b) => `- ${b}`).join("\n")}`),
    `Nächste Schritte: ${opts.report.nextSteps.join(" · ")}`,
  ].join("\n\n");
  // Systemprompt: Produktregeln der ursprünglichen Analyse + Regeln der Nachfrage
  const product = { ...opts.product, systemPrompt: `${opts.product.systemPrompt}\n\n${fp.systemPrompt}`, modelFull: fp.modelFull ?? opts.product.modelFull };
  return call("followup", { product, answers: {}, analysisId: opts.analysisId, rawInput: opts.question }, FollowupSchema, buildFollowupInstruction(reportText), settings);
}
