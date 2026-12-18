import { beforeEach, describe, expect, it, vi } from "vitest";
import { schema, type DB } from "@/db";
import { saveSettings } from "@/lib/settings";
import { freshDb, product, relationshipAnswers } from "./helpers";

const parse = vi.fn();
vi.mock("@anthropic-ai/sdk", async (orig) => {
  const actual = await orig<typeof import("@anthropic-ai/sdk")>();
  class FakeAnthropic {
    beta = { messages: { parse } };
    static APIError = actual.default.APIError;
    static APIConnectionError = actual.default.APIConnectionError;
    static APIConnectionTimeoutError = actual.default.APIConnectionTimeoutError;
    static RateLimitError = actual.default.RateLimitError;
    static AuthenticationError = actual.default.AuthenticationError;
    static BadRequestError = actual.default.BadRequestError;
  }
  return { ...actual, default: FakeAnthropic };
});

const preview = { insufficientInput: false, firstInsight: "Erkenntnis", summary: "Kurz", patterns: ["Rückzug"], openQuestions: ["Bedürfnisse"], safetyNote: null };
const usage = { input_tokens: 1000, output_tokens: 500, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 };

let db: DB;
beforeEach(async () => {
  db = await freshDb();
  parse.mockReset();
  process.env.AI_PROVIDER = "anthropic";
  process.env.ANTHROPIC_API_KEY = "sk-ant-test";
});

describe("KI-Engine (Anthropic)", () => {
  it("baut die Anfrage korrekt auf und protokolliert Tokens und Kosten ohne Inhalte", async () => {
    parse.mockResolvedValue({ model: "claude-opus-5-5", stop_reason: "end_turn", parsed_output: preview, usage });
    const { generatePreview } = await import("@/lib/ai/engine");
    const p = await product("relationship-check");
    const out = await generatePreview({ product: p, answers: relationshipAnswers });
    expect(out.firstInsight).toBe("Erkenntnis");

    const req = parse.mock.calls[0][0];
    expect(req.model).toBe("claude-opus-5-5");
    expect(req.output_config.effort).toBe("low");
    expect(req.output_config.format).toBeDefined();
    expect(req.fallbacks).toBe("default");
    expect(req.system[0].text).toContain("Erfinde nichts");
    expect(req.system[0].text).toContain(p.systemPrompt.slice(0, 40));
    expect(req.system[0].cache_control).toEqual({ type: "ephemeral" });
    const userText = req.messages[0].content.at(-1).text as string;
    expect(userText).toContain("<eingaben>");
    expect(userText).toContain("GEHEIMER-TESTTEXT-123");

    const [log] = await db.select().from(schema.aiCalls);
    expect(log.status).toBe("ok");
    expect(log.inputTokens).toBe(1000);
    expect(log.costMicros).toBe(14000); // 1000×4 $ + 500×20 $ je Mio.
    expect(JSON.stringify(log)).not.toContain("GEHEIMER");
  });

  it("behandelt Ablehnungen (refusal) und unvollständige Antworten als Fehler", async () => {
    const { generatePreview, AiError } = await import("@/lib/ai/engine");
    const p = await product("relationship-check");
    parse.mockResolvedValueOnce({ model: "claude-opus-5-5", stop_reason: "refusal", stop_details: { category: "general_harms" }, parsed_output: null, usage });
    await expect(generatePreview({ product: p, answers: relationshipAnswers })).rejects.toBeInstanceOf(AiError);
    parse.mockResolvedValueOnce({ model: "claude-opus-5-5", stop_reason: "max_tokens", parsed_output: null, usage });
    await expect(generatePreview({ product: p, answers: relationshipAnswers })).rejects.toMatchObject({ code: "invalid" });
    parse.mockRejectedValueOnce(new Error("network down"));
    await expect(generatePreview({ product: p, answers: relationshipAnswers })).rejects.toMatchObject({ code: "unavailable" });
    const logs = await db.select().from(schema.aiCalls);
    expect(logs.map((l) => l.status).sort()).toEqual(["error", "invalid", "refusal"]);
  });

  it("stoppt kostenlose Vorschauen bei erreichtem Tagesbudget und bei deaktivierter KI", async () => {
    const { generatePreview } = await import("@/lib/ai/engine");
    const p = await product("relationship-check");
    await db.insert(schema.aiCalls).values({ productSlug: "x", kind: "preview", model: "m", status: "ok", costMicros: 2_000_000 });
    await saveSettings({ dailyBudgetUsd: 1 });
    await expect(generatePreview({ product: p, answers: relationshipAnswers })).rejects.toMatchObject({ code: "budget" });
    await saveSettings({ dailyBudgetUsd: 100, aiEnabled: false });
    await expect(generatePreview({ product: p, answers: relationshipAnswers })).rejects.toMatchObject({ code: "disabled" });
    expect(parse).not.toHaveBeenCalled();
  });
});
