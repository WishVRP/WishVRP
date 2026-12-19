"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { FormState } from "@/components/ui/action-form";
import { getDb, schema } from "@/db";
import { AVAILABLE_MODELS } from "@/lib/ai/pricing";
import { requireAdmin } from "@/lib/auth";
import { log } from "@/lib/log";
import { saveSettings } from "@/lib/settings";
import { runVisibilityCheck, saveVisibilityConfig } from "@/lib/visibility";

const lines = (v: FormDataEntryValue | null) =>
  String(v ?? "")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);

const QuestionSchema = z.object({
  id: z.string().regex(/^[a-z0-9_]{1,40}$/),
  type: z.enum(["text", "longtext", "single", "multi", "scale", "image"]),
  label: z.string().min(1).max(300),
  help: z.string().max(600).optional(),
  placeholder: z.string().max(300).optional(),
  required: z.boolean().optional(),
  options: z.array(z.string().min(1).max(200)).max(20).optional(),
  scaleLabels: z.tuple([z.string(), z.string()]).optional(),
  maxLength: z.number().int().min(10).max(10000).optional(),
  section: z.string().max(80).optional(),
});

const ProductForm = z.object({
  slug: z.string().regex(/^[a-z0-9-]{2,60}$/, "Slug: nur Kleinbuchstaben, Ziffern und Bindestriche"),
  kind: z.enum(["analysis", "bundle", "followup"]),
  name: z.string().min(2).max(80),
  germanName: z.string().max(80),
  tagline: z.string().max(300),
  description: z.string().max(3000),
  icon: z.string().max(30),
  priceCents: z.number().int().min(0).max(100000),
  priceTier: z.string().max(30),
  active: z.boolean(),
  sort: z.number().int(),
  categoryId: z.number().int().nullable(),
  systemPrompt: z.string().max(20000),
  replySuggestions: z.boolean(),
  allowImage: z.boolean(),
  modelPreview: z.string().nullable(),
  modelFull: z.string().nullable(),
  maxTokensFull: z.number().int().min(0).max(30000),
  bundleCredits: z.number().int().min(1).max(50).nullable(),
});

function parseProduct(form: FormData) {
  const euros = String(form.get("price") ?? "0").replace(",", ".");
  const cat = String(form.get("categoryId") ?? "");
  const model = (k: string) => {
    const v = String(form.get(k) ?? "");
    return AVAILABLE_MODELS.includes(v) ? v : null;
  };
  const base = ProductForm.safeParse({
    slug: String(form.get("slug") ?? "").trim(),
    kind: form.get("kind") === "bundle" ? "bundle" : form.get("kind") === "followup" ? "followup" : "analysis",
    name: String(form.get("name") ?? "").trim(),
    germanName: String(form.get("germanName") ?? "").trim(),
    tagline: String(form.get("tagline") ?? "").trim(),
    description: String(form.get("description") ?? "").trim(),
    icon: String(form.get("icon") ?? "spark"),
    priceCents: Math.round(Number(euros) * 100),
    priceTier: String(form.get("priceTier") ?? "standard"),
    active: form.get("active") === "on",
    sort: Number(form.get("sort") ?? 0) || 0,
    categoryId: cat ? Number(cat) : null,
    systemPrompt: String(form.get("systemPrompt") ?? ""),
    replySuggestions: form.get("replySuggestions") === "on",
    allowImage: form.get("allowImage") === "on",
    modelPreview: model("modelPreview"),
    modelFull: model("modelFull"),
    maxTokensFull: Number(form.get("maxTokensFull") ?? 8000) || 0,
    bundleCredits: form.get("bundleCredits") ? Number(form.get("bundleCredits")) : null,
  });
  if (!base.success) return { error: base.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(" · ") };

  let questions: z.infer<typeof QuestionSchema>[] = [];
  try {
    const parsed = z.array(QuestionSchema).max(60).safeParse(JSON.parse(String(form.get("questions") || "[]")));
    if (!parsed.success) return { error: `Fragen (JSON): ${parsed.error.issues[0]?.path.join(".")} ${parsed.error.issues[0]?.message}` };
    questions = parsed.data;
    const ids = new Set(questions.map((q) => q.id));
    if (ids.size !== questions.length) return { error: "Fragen: jede id darf nur einmal vorkommen." };
    for (const q of questions) if ((q.type === "single" || q.type === "multi") && !q.options?.length) return { error: `Frage ${q.id}: Optionen fehlen.` };
  } catch {
    return { error: "Fragen: ungültiges JSON." };
  }
  if (base.data.kind === "analysis" && base.data.active) {
    if (!questions.length) return { error: "Eine aktive Analyse braucht mindestens eine Frage." };
    if (!lines(form.get("reportSections")).length) return { error: "Eine aktive Analyse braucht Berichtsabschnitte." };
  }
  return {
    data: {
      ...base.data,
      questions,
      entryQuestions: lines(form.get("entryQuestions")),
      reportSections: lines(form.get("reportSections")),
      benefits: lines(form.get("benefits")),
      bundleProductSlugs: base.data.kind === "bundle" ? lines(form.get("bundleProductSlugs")) : null,
    },
  };
}

export async function saveProductAction(id: number | null, _: FormState, form: FormData): Promise<FormState> {
  const admin = await requireAdmin();
  const parsed = parseProduct(form);
  if ("error" in parsed) return { error: parsed.error };
  const db = await getDb();
  try {
    if (id) {
      await db.update(schema.products).set({ ...parsed.data, updatedAt: new Date() }).where(eq(schema.products.id, id));
    } else {
      const [p] = await db.insert(schema.products).values(parsed.data).returning({ id: schema.products.id });
      id = p.id;
    }
  } catch (e) {
    if (String(e).includes("23505") || String((e as { cause?: unknown }).cause).includes("23505")) return { error: "Dieser Slug ist bereits vergeben." };
    throw e;
  }
  log.info("admin_product_saved", { admin: admin.id, product: id });
  revalidatePath("/", "layout");
  redirect(`/admin/produkte/${id}/?gespeichert=1`);
}

export async function toggleProductAction(id: number, active: boolean) {
  await requireAdmin();
  const db = await getDb();
  await db.update(schema.products).set({ active, updatedAt: new Date() }).where(eq(schema.products.id, id));
  revalidatePath("/", "layout");
}

export async function saveCategoryAction(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const slug = String(form.get("slug") ?? "").trim();
  const name = String(form.get("name") ?? "").trim();
  if (!/^[a-z0-9-]{2,40}$/.test(slug) || name.length < 2) return { error: "Slug (klein, ohne Umlaute) und Name angeben." };
  const db = await getDb();
  await db
    .insert(schema.categories)
    .values({ slug, name, description: String(form.get("description") ?? ""), sort: Number(form.get("sort") ?? 0) || 0 })
    .onConflictDoUpdate({ target: schema.categories.slug, set: { name, description: String(form.get("description") ?? ""), sort: Number(form.get("sort") ?? 0) || 0 } });
  revalidatePath("/", "layout");
  return { ok: "Kategorie gespeichert." };
}

export async function deleteCategoryAction(id: number) {
  await requireAdmin();
  const db = await getDb();
  await db.delete(schema.categories).where(eq(schema.categories.id, id));
  revalidatePath("/", "layout");
}

export async function saveAiSettingsAction(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const model = (k: string) => {
    const v = String(form.get(k) ?? "");
    if (!AVAILABLE_MODELS.includes(v)) throw new Error("Unbekanntes Modell");
    return v;
  };
  const effort = <T extends string>(k: string, allowed: readonly T[]): T => {
    const v = String(form.get(k) ?? "") as T;
    return allowed.includes(v) ? v : allowed[0];
  };
  try {
    const budget = Number(String(form.get("dailyBudgetUsd") ?? "").replace(",", "."));
    if (!(budget >= 0 && budget <= 10000)) return { error: "Tagesbudget ungültig." };
    const basePrompt = String(form.get("basePrompt") ?? "").trim();
    if (basePrompt.length < 50) return { error: "Der Basis-Prompt ist zu kurz." };
    await saveSettings({
      aiEnabled: form.get("aiEnabled") === "on",
      modelPreview: model("modelPreview"),
      modelFull: model("modelFull"),
      effortPreview: effort("effortPreview", ["low", "medium", "high"] as const),
      effortFull: effort("effortFull", ["medium", "low", "high", "xhigh"] as const),
      dailyBudgetUsd: budget,
      basePrompt,
      previewsPerHourPerClient: Math.max(1, Math.min(100, Number(form.get("previewsPerHourPerClient") ?? 8) || 8)),
    });
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Fehler" };
  }
  revalidatePath("/admin/ki/");
  return { ok: "KI-Einstellungen gespeichert." };
}

const IdeaForm = z.object({
  platform: z.enum(["tiktok", "instagram", "beide"]),
  format: z.enum(["idee", "reel", "hook", "skript", "caption"]),
  title: z.string().min(2).max(200),
  hook: z.string().max(500),
  script: z.string().max(10000),
  caption: z.string().max(3000),
  hashtags: z.string().max(1000),
  productSlug: z.string().max(60).nullable(),
  status: z.enum(["idee", "geplant", "produziert", "veroeffentlicht"]),
  plannedFor: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  notes: z.string().max(5000),
});

export async function saveIdeaAction(id: number | null, _: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const parsed = IdeaForm.safeParse({
    platform: form.get("platform"),
    format: form.get("format"),
    title: String(form.get("title") ?? "").trim(),
    hook: String(form.get("hook") ?? ""),
    script: String(form.get("script") ?? ""),
    caption: String(form.get("caption") ?? ""),
    hashtags: String(form.get("hashtags") ?? ""),
    productSlug: String(form.get("productSlug") ?? "") || null,
    status: form.get("status"),
    plannedFor: String(form.get("plannedFor") ?? "") || null,
    notes: String(form.get("notes") ?? ""),
  });
  if (!parsed.success) return { error: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join(" · ") };
  const db = await getDb();
  if (id) await db.update(schema.contentIdeas).set({ ...parsed.data, updatedAt: new Date() }).where(eq(schema.contentIdeas.id, id));
  else await db.insert(schema.contentIdeas).values(parsed.data);
  revalidatePath("/admin/content/");
  if (!id) redirect("/admin/content/?gespeichert=1");
  return { ok: "Gespeichert." };
}

export async function deleteIdeaAction(id: number) {
  await requireAdmin();
  const db = await getDb();
  await db.delete(schema.contentIdeas).where(eq(schema.contentIdeas.id, id));
  revalidatePath("/admin/content/");
}

export async function saveVisibilityAction(_: FormState, form: FormData): Promise<FormState> {
  await requireAdmin();
  const prompts = lines(form.get("prompts")).filter((p) => p.length <= 400).slice(0, 12);
  const competitors = lines(form.get("competitors")).filter((c) => c.length <= 60).slice(0, 20);
  if (!prompts.length) return { error: "Mindestens ein Prompt ist nötig." };
  await saveVisibilityConfig({ prompts, competitors });
  revalidatePath("/admin/sichtbarkeit/");
  return { ok: "Gespeichert." };
}

export async function runVisibilityAction(_: FormState): Promise<FormState> {
  await requireAdmin();
  try {
    const r = await runVisibilityCheck();
    revalidatePath("/admin/sichtbarkeit/");
    return { ok: `${r.checked} Prompts geprüft, KLARTEXT in ${r.mentioned} Antwort(en) erwähnt.` };
  } catch (e) {
    return { error: e instanceof Error ? e.message : "Fehler" };
  }
}
