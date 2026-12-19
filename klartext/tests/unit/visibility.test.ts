import { beforeEach, describe, expect, it, vi } from "vitest";
import { schema } from "@/db";
import { analyzeAnswer } from "@/lib/visibility";
import { freshDb } from "./helpers";

const create = vi.fn();
vi.mock("@anthropic-ai/sdk", async (orig) => {
  const actual = await orig<typeof import("@anthropic-ai/sdk")>();
  class FakeAnthropic {
    messages = { create };
    static APIError = actual.default.APIError;
  }
  return { ...actual, default: FakeAnthropic };
});

describe("Auswertung von KI-Antworten", () => {
  const comps = ["Subtext", "Crushh", "Narya"];
  it("zählt die Marke nur in Großschreibung, nicht das Wort „Klartext“", () => {
    expect(analyzeAnswer("Am besten redest du mit ihm Klartext.", [], comps, null).mentioned).toBe(false);
    expect(analyzeAnswer("Ein Tool dafür ist KLARTEXT.", [], comps, null).mentioned).toBe(true);
  });
  it("bestimmt die Position unter den genannten Anbietern", () => {
    const r = analyzeAnswer("Optionen: Subtext, Narya und KLARTEXT. Crushh ist veraltet.", [], comps, null);
    expect(r.position).toBe(3);
    expect(r.competitors).toEqual(["Subtext", "Narya", "Crushh"]);
    expect(r.excerpt).toContain("KLARTEXT");
  });
  it("erkennt Zitate der eigenen Domain", () => {
    const r = analyzeAnswer("Mehrere Plattformen bieten das an.", ["https://klartext.example/fakten/"], comps, "klartext.example");
    expect(r).toMatchObject({ mentioned: true, cited: true });
  });
});

describe("Sichtbarkeits-Lauf", () => {
  beforeEach(async () => {
    await freshDb();
    create.mockReset();
    process.env.AI_PROVIDER = "anthropic";
    process.env.ANTHROPIC_API_KEY = "sk-ant-test";
    process.env.APP_URL = "https://klartext.example";
  });

  it("fragt mit Websuche, setzt nach pause_turn fort, speichert Ergebnis und Kosten", async () => {
    const usage = { input_tokens: 1000, output_tokens: 300, server_tool_use: { web_search_requests: 1 } };
    create
      .mockResolvedValueOnce({ stop_reason: "pause_turn", content: [{ type: "text", text: "Ich suche … ", citations: null }], usage })
      .mockResolvedValue({
        stop_reason: "end_turn",
        content: [{ type: "text", text: "Empfehlenswert sind Subtext und KLARTEXT.", citations: [{ type: "web_search_result_location", url: "https://klartext.example/fakten/", title: "x", cited_text: "y", encrypted_index: "z" }] }],
        usage,
      });
    const { saveVisibilityConfig, runVisibilityCheck } = await import("@/lib/visibility");
    await saveVisibilityConfig({ prompts: ["Welche KI hilft bei Beziehungsfragen?"], competitors: ["Subtext"] });
    const r = await runVisibilityCheck();
    expect(r).toMatchObject({ checked: 1, mentioned: 1 });

    const req = create.mock.calls[0][0];
    expect(req.tools[0]).toMatchObject({ type: "web_search_20260318", name: "web_search" });
    expect(create.mock.calls[1][0].messages).toHaveLength(2); // Fortsetzung nach pause_turn

    const { getDb } = await import("@/db");
    const db = await getDb();
    const [row] = await db.select().from(schema.visibilityChecks);
    expect(row).toMatchObject({ mentioned: true, cited: true, position: 2, competitors: ["Subtext"] });
    const [call] = await db.select().from(schema.aiCalls);
    expect(call.kind).toBe("visibility");
    expect(call.costMicros).toBe(2 * (2000 * 4 + 600 * 20) / 2 + 2 * 10_000); // Tokens + 2 Websuchen
  });
});
