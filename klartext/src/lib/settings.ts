import "server-only";
import { eq } from "drizzle-orm";
import { getDb, schema } from "@/db";
import { BASE_SYSTEM_PROMPT } from "./ai/prompts";

export interface AppSettings {
  aiEnabled: boolean;
  modelPreview: string;
  modelFull: string;
  effortPreview: "low" | "medium" | "high";
  effortFull: "low" | "medium" | "high" | "xhigh";
  dailyBudgetUsd: number;
  basePrompt: string;
  previewsPerHourPerClient: number;
}

export const DEFAULT_SETTINGS: AppSettings = {
  aiEnabled: true,
  modelPreview: process.env.AI_MODEL_PREVIEW || "claude-opus-5-5",
  modelFull: process.env.AI_MODEL_FULL || "claude-opus-5-5",
  effortPreview: "low",
  effortFull: "medium",
  dailyBudgetUsd: Number(process.env.AI_DAILY_BUDGET_USD || 25),
  basePrompt: BASE_SYSTEM_PROMPT,
  previewsPerHourPerClient: 8,
};

export async function getSettings(): Promise<AppSettings> {
  const db = await getDb();
  const rows = await db.select().from(schema.settings).where(eq(schema.settings.key, "app"));
  const stored = (rows[0]?.value ?? {}) as Partial<AppSettings>;
  return { ...DEFAULT_SETTINGS, ...stored };
}

export async function saveSettings(patch: Partial<AppSettings>): Promise<AppSettings> {
  const db = await getDb();
  const next = { ...(await getSettings()), ...patch };
  await db
    .insert(schema.settings)
    .values({ key: "app", value: next })
    .onConflictDoUpdate({ target: schema.settings.key, set: { value: next, updatedAt: new Date() } });
  return next;
}
