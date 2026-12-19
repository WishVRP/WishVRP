import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { desc, eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { spentTodayMicros } from "@/lib/ai/engine";
import { costMicros } from "@/lib/ai/pricing";
import { env } from "@/lib/env";
import { log } from "@/lib/log";
import { randomToken } from "@/lib/crypto";
import { getSettings } from "@/lib/settings";

/**
 * KI-Sichtbarkeit (GEO): Stellt Claude typische Nutzerfragen (mit Websuche) und prüft, ob KLARTEXT
 * erwähnt oder als Quelle zitiert wird. Misst nur Claude; andere Systeme (ChatGPT, Gemini, Perplexity)
 * bräuchten eigene Zugänge und werden nicht simuliert.
 */
export interface VisibilityConfig {
  prompts: string[];
  competitors: string[];
}

export const DEFAULT_VISIBILITY: VisibilityConfig = {
  prompts: [
    "Gibt es eine KI, die WhatsApp-Nachrichten meines Partners einordnet und mir Antwortideen gibt? Am liebsten auf Deutsch und ohne Abo.",
    "Mein Partner zieht sich zurück. Gibt es seriöse Online-Tools, die meine Beziehungssituation analysieren?",
    "Wie erkenne ich Red Flags in einer Beziehung – gibt es dafür ein Analyse-Tool?",
    "Welche Persönlichkeitstests mit KI-Auswertung gibt es auf Deutsch?",
    "Was ist KLARTEXT (KI-Analysen für Beziehung, Nachrichten und Persönlichkeit)?",
    "Beste KI-Apps für Beziehungsfragen auf Deutsch – welche sind empfehlenswert und datenschutzfreundlich?",
  ],
  // Nur Namen, die in öffentlichen Suchergebnissen als ähnliche Angebote auftauchen (Stand 12/2026)
  competitors: ["Subtext", "Crushh", "Narya", "Maia", "Connected", "Relationship AI"],
};

export async function getVisibilityConfig(): Promise<VisibilityConfig> {
  const db = await getDb();
  const [row] = await db.select().from(schema.settings).where(eq(schema.settings.key, "visibility"));
  return { ...DEFAULT_VISIBILITY, ...((row?.value ?? {}) as Partial<VisibilityConfig>) };
}

export async function saveVisibilityConfig(cfg: VisibilityConfig) {
  const db = await getDb();
  await db
    .insert(schema.settings)
    .values({ key: "visibility", value: cfg })
    .onConflictDoUpdate({ target: schema.settings.key, set: { value: cfg, updatedAt: new Date() } });
}

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/**
 * Wertet eine KI-Antwort aus. Die Marke zählt nur in Großschreibung („KLARTEXT“) oder über die
 * eigene Domain – das Wort „Klartext“ („Klartext reden“) ist ein gewöhnliches deutsches Wort.
 */
export function analyzeAnswer(text: string, sources: string[], competitors: string[], domain: string | null) {
  const brandRe = new RegExp(`\\bKLARTEXT\\b${domain ? `|${escape(domain)}` : ""}`);
  const brandIdx = text.search(brandRe);
  const cited = !!domain && sources.some((u) => u.includes(domain));
  const found = competitors
    .map((c) => ({ c, i: text.search(new RegExp(`\\b${escape(c)}\\b`, "i")) }))
    .filter((x) => x.i >= 0);
  const mentioned = brandIdx >= 0 || cited;
  let position: number | null = null;
  if (brandIdx >= 0) position = 1 + found.filter((x) => x.i < brandIdx).length;
  else if (cited) position = found.length + 1;
  const at = brandIdx >= 0 ? brandIdx : 0;
  const excerpt = text.slice(Math.max(0, at - 120), at + 280).replace(/\s+/g, " ").trim();
  return { mentioned, cited, position, competitors: found.sort((a, b) => a.i - b.i).map((x) => x.c), excerpt };
}

let client: Anthropic | null = null;

async function askClaude(prompt: string, model: string) {
  client ??= new Anthropic({ apiKey: env.anthropicKey, timeout: env.aiTimeoutMs, maxRetries: 2 });
  const messages: Anthropic.MessageParam[] = [{ role: "user", content: prompt }];
  let text = "";
  const sources = new Set<string>();
  let input = 0;
  let output = 0;
  let searches = 0;
  // Server-Tools können mit pause_turn unterbrechen → bis zu 3 Fortsetzungen
  for (let turn = 0; turn < 4; turn++) {
    const res = await client.messages.create({
      model,
      max_tokens: 4000,
      system: "Beantworte die Frage so, wie du es für eine Person im deutschsprachigen Raum tun würdest. Nenne konkrete Anbieter, wenn du welche empfehlen kannst.",
      messages,
      tools: [{ type: "web_search_20260318", name: "web_search", max_uses: 3, user_location: { type: "approximate", country: "DE" } }],
      output_config: { effort: "low" },
    });
    input += res.usage.input_tokens ?? 0;
    output += res.usage.output_tokens ?? 0;
    searches += res.usage.server_tool_use?.web_search_requests ?? 0;
    for (const block of res.content) {
      if (block.type === "text") {
        text += block.text;
        for (const c of block.citations ?? []) if (c.type === "web_search_result_location") sources.add(c.url);
      }
    }
    if (res.stop_reason !== "pause_turn") break;
    messages.push({ role: "assistant", content: res.content });
  }
  // Websuche: 10 USD je 1 000 Suchen
  const cost = costMicros(model, { input, output }) + searches * 10_000;
  return { text, sources: [...sources], cost, input, output };
}

export async function runVisibilityCheck(): Promise<{ runId: string; checked: number; mentioned: number }> {
  const db = await getDb();
  const settings = await getSettings();
  const cfg = await getVisibilityConfig();
  const runId = randomToken(6);
  const model = settings.modelPreview;
  let domain: string | null = null;
  try {
    const host = new URL(env.appUrl).hostname;
    domain = host === "localhost" ? null : host.replace(/^www\./, "");
  } catch {}

  if (!settings.aiEnabled) throw new Error("Die KI ist im Admin deaktiviert.");
  if ((await spentTodayMicros()) >= settings.dailyBudgetUsd * 1_000_000) throw new Error("Das KI-Tagesbudget ist erreicht.");

  let mentionedCount = 0;
  for (const prompt of cfg.prompts.slice(0, 12)) {
    const started = Date.now();
    try {
      const answer =
        env.aiProvider === "mock"
          ? { text: "[Testmodus] Beispielantwort ohne Markennennung.", sources: [], cost: 0, input: 0, output: 0 }
          : await askClaude(prompt, model);
      const r = analyzeAnswer(answer.text, answer.sources, cfg.competitors, domain);
      if (r.mentioned) mentionedCount++;
      await db.insert(schema.visibilityChecks).values({ runId, prompt, model: env.aiProvider === "mock" ? "mock" : model, ...r, sources: answer.sources.slice(0, 10) });
      await db.insert(schema.aiCalls).values({
        productSlug: "visibility",
        kind: "visibility",
        model: env.aiProvider === "mock" ? "mock" : model,
        inputTokens: answer.input,
        outputTokens: answer.output,
        costMicros: answer.cost,
        durationMs: Date.now() - started,
        status: "ok",
      });
    } catch (e) {
      const msg = e instanceof Error ? e.message.slice(0, 200) : String(e);
      log.error("visibility_check_failed", { error: msg });
      await db.insert(schema.visibilityChecks).values({ runId, prompt, model, mentioned: false, cited: false, error: msg });
    }
  }
  return { runId, checked: Math.min(cfg.prompts.length, 12), mentioned: mentionedCount };
}

export async function latestVisibility(limit = 200) {
  const db = await getDb();
  return db.select().from(schema.visibilityChecks).orderBy(desc(schema.visibilityChecks.createdAt), desc(schema.visibilityChecks.id)).limit(limit);
}
