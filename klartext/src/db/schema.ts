import { sql } from "drizzle-orm";
import {
  bigserial,
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import type { Question } from "@/products/types";

const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

/* ------------------------------------------------------------------ Konten */

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  name: text("name"),
  role: text("role", { enum: ["user", "admin"] }).notNull().default("user"),
  marketingOptIn: boolean("marketing_opt_in").notNull().default(false),
  createdAt: createdAt(),
  lastLoginAt: timestamp("last_login_at", { withTimezone: true }),
});

export const sessions = pgTable(
  "sessions",
  {
    // SHA-256 des Cookie-Tokens; das Token selbst wird nie gespeichert
    id: text("id").primaryKey(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("sessions_user_idx").on(t.userId)],
);

export const passwordResets = pgTable("password_resets", {
  tokenHash: text("token_hash").primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  usedAt: timestamp("used_at", { withTimezone: true }),
  createdAt: createdAt(),
});

/* -------------------------------------------------------------- Produkte */

export const categories = pgTable("categories", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  sort: integer("sort").notNull().default(0),
});

export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  kind: text("kind", { enum: ["analysis", "bundle", "followup"] }).notNull().default("analysis"),
  categoryId: integer("category_id").references(() => categories.id, { onDelete: "set null" }),
  name: text("name").notNull(),
  germanName: text("german_name").notNull().default(""),
  tagline: text("tagline").notNull().default(""),
  description: text("description").notNull().default(""),
  icon: text("icon").notNull().default("spark"),
  priceCents: integer("price_cents").notNull(),
  priceTier: text("price_tier").notNull().default("standard"),
  active: boolean("active").notNull().default(true),
  sort: integer("sort").notNull().default(0),
  // Engine-Konfiguration – alles datengetrieben, damit neue Analysen ohne Code entstehen
  questions: jsonb("questions").$type<Question[]>().notNull().default([]),
  entryQuestions: jsonb("entry_questions").$type<string[]>().notNull().default([]),
  reportSections: jsonb("report_sections").$type<string[]>().notNull().default([]),
  benefits: jsonb("benefits").$type<string[]>().notNull().default([]),
  systemPrompt: text("system_prompt").notNull().default(""),
  replySuggestions: boolean("reply_suggestions").notNull().default(false),
  allowImage: boolean("allow_image").notNull().default(false),
  modelPreview: text("model_preview"),
  modelFull: text("model_full"),
  maxTokensFull: integer("max_tokens_full").notNull().default(8000),
  // Nur für Pakete
  bundleCredits: integer("bundle_credits"),
  bundleProductSlugs: jsonb("bundle_product_slugs").$type<string[]>(),
  createdAt: createdAt(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/* -------------------------------------------------------------- Analysen */

export const analyses = pgTable(
  "analyses",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    // SHA-256 des geheimen Zugangs-Tokens (Gäste-Link)
    tokenHash: text("token_hash").notNull().unique(),
    // Verschlüsselte Kopie des Tokens, um nach dem Kauf den Link zustellen zu können
    tokenEncrypted: text("token_encrypted").notNull(),
    productId: integer("product_id").notNull().references(() => products.id, { onDelete: "restrict" }),
    userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }),
    previewStatus: text("preview_status", { enum: ["pending", "ready", "failed"] }).notNull().default("pending"),
    fullStatus: text("full_status", { enum: ["locked", "pending", "generating", "ready", "failed"] })
      .notNull()
      .default("locked"),
    // AES-256-GCM verschlüsselt; Eingaben werden nach Erstellung des Berichts gelöscht
    inputEncrypted: text("input_encrypted"),
    previewEncrypted: text("preview_encrypted"),
    reportEncrypted: text("report_encrypted"),
    generationAttempts: integer("generation_attempts").notNull().default(0),
    generationStartedAt: timestamp("generation_started_at", { withTimezone: true }),
    lastError: text("last_error"),
    landingSlug: text("landing_slug"),
    paidAt: timestamp("paid_at", { withTimezone: true }),
    unlockedVia: text("unlocked_via", { enum: ["order", "credit", "admin"] }),
    createdAt: createdAt(),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  },
  (t) => [index("analyses_user_idx").on(t.userId), index("analyses_expires_idx").on(t.expiresAt)],
);

/* ------------------------------------------------- Nachfragen zum Bericht */

export const followups = pgTable(
  "followups",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    analysisId: uuid("analysis_id").notNull().references(() => analyses.id, { onDelete: "cascade" }),
    // Frage und Antwort AES-256-GCM verschlüsselt
    questionEncrypted: text("question_encrypted").notNull(),
    answerEncrypted: text("answer_encrypted"),
    status: text("status", { enum: ["locked", "pending", "generating", "ready", "failed"] }).notNull().default("locked"),
    attempts: integer("attempts").notNull().default(0),
    startedAt: timestamp("started_at", { withTimezone: true }),
    lastError: text("last_error"),
    paidAt: timestamp("paid_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [index("followups_analysis_idx").on(t.analysisId)],
);

/* ----------------------------------------------------------- Bestellungen */

export const orders = pgTable(
  "orders",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    reference: text("reference").notNull().unique(),
    analysisId: uuid("analysis_id").references(() => analyses.id, { onDelete: "set null" }),
    // Nachfrage-Bestellungen hängen an der Nachfrage, nicht an der Analyse (sonst greift der Eindeutigkeits-Index für bezahlte Analysen)
    followupId: uuid("followup_id").references(() => followups.id, { onDelete: "set null" }),
    productId: integer("product_id").notNull().references(() => products.id, { onDelete: "restrict" }),
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    email: text("email"),
    // Geschenk: { from, to, message } verschlüsselt
    giftEncrypted: text("gift_encrypted"),
    amountCents: integer("amount_cents").notNull(),
    currency: text("currency").notNull().default("eur"),
    status: text("status", { enum: ["open", "paid", "expired", "failed", "refunded"] }).notNull().default("open"),
    refundStatus: text("refund_status", { enum: ["none", "partial", "full"] }).notNull().default("none"),
    refundedCents: integer("refunded_cents").notNull().default(0),
    provider: text("provider", { enum: ["stripe", "mock"] }).notNull(),
    providerSessionId: text("provider_session_id").unique(),
    providerPaymentId: text("provider_payment_id"),
    checkoutUrl: text("checkout_url"),
    receiptUrl: text("receipt_url"),
    // Einmal-Anzeige des Paket-Codes für Gäste (verschlüsselt, wird nach Abruf geleert)
    creditCodeEncrypted: text("credit_code_encrypted"),
    landingSlug: text("landing_slug"),
    // Zeitpunkt der Zustimmung zum sofortigen Beginn / Erlöschen des Widerrufsrechts
    waiverAcceptedAt: timestamp("waiver_accepted_at", { withTimezone: true }),
    createdAt: createdAt(),
    paidAt: timestamp("paid_at", { withTimezone: true }),
    fulfilledAt: timestamp("fulfilled_at", { withTimezone: true }),
  },
  (t) => [
    index("orders_created_idx").on(t.createdAt),
    index("orders_user_idx").on(t.userId),
    // Höchstens eine bezahlte Bestellung je Analyse → keine doppelte Freischaltung
    uniqueIndex("orders_one_paid_per_analysis").on(t.analysisId).where(sql`status = 'paid' and analysis_id is not null`),
  ],
);

export const credits = pgTable("credits", {
  id: uuid("id").primaryKey().defaultRandom(),
  codeHash: text("code_hash").notNull().unique(),
  orderId: uuid("order_id").notNull().unique().references(() => orders.id, { onDelete: "cascade" }),
  userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
  total: integer("total").notNull(),
  remaining: integer("remaining").notNull(),
  productSlugs: jsonb("product_slugs").$type<string[]>().notNull(),
  createdAt: createdAt(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
});

export const processedEvents = pgTable("processed_events", {
  // Stripe-Event-IDs → Webhooks werden genau einmal verarbeitet
  id: text("id").primaryKey(),
  type: text("type").notNull(),
  createdAt: createdAt(),
});

/* --------------------------------------------------------------------- KI */

export const aiCalls = pgTable(
  "ai_calls",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    analysisId: uuid("analysis_id").references(() => analyses.id, { onDelete: "set null" }),
    productSlug: text("product_slug").notNull(),
    kind: text("kind", { enum: ["preview", "full", "visibility", "followup"] }).notNull(),
    model: text("model").notNull(),
    inputTokens: integer("input_tokens").notNull().default(0),
    outputTokens: integer("output_tokens").notNull().default(0),
    cacheReadTokens: integer("cache_read_tokens").notNull().default(0),
    cacheWriteTokens: integer("cache_write_tokens").notNull().default(0),
    // Kosten in Mikro-US-Dollar (1 USD = 1 000 000)
    costMicros: integer("cost_micros").notNull().default(0),
    durationMs: integer("duration_ms").notNull().default(0),
    status: text("status", { enum: ["ok", "error", "refusal", "invalid", "budget"] }).notNull(),
    // Kampagnen-Zuordnung (Landingpage), damit Statistiken die Löschung der Analysen überdauern
    landingSlug: text("landing_slug"),
    // Nur technische Fehlermeldung, niemals Nutzereingaben
    error: text("error"),
    createdAt: createdAt(),
  },
  (t) => [index("ai_calls_created_idx").on(t.createdAt)],
);

export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/* -------------------------------------------------------------- Marketing */

export const pageViews = pgTable(
  "page_views",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    day: date("day").notNull(),
    path: text("path").notNull(),
    // Nur die Domain des Verweises (z. B. "google.com"), keine vollständigen URLs, keine IP
    source: text("source").notNull().default("direkt"),
    utmSource: text("utm_source"),
    utmMedium: text("utm_medium"),
    utmCampaign: text("utm_campaign"),
    entry: boolean("entry").notNull().default(false),
    createdAt: createdAt(),
  },
  (t) => [index("page_views_day_idx").on(t.day), index("page_views_path_idx").on(t.path)],
);

export const contentIdeas = pgTable("content_ideas", {
  id: serial("id").primaryKey(),
  platform: text("platform", { enum: ["tiktok", "instagram", "beide"] }).notNull().default("beide"),
  format: text("format", { enum: ["idee", "reel", "hook", "skript", "caption"] }).notNull().default("idee"),
  title: text("title").notNull(),
  hook: text("hook").notNull().default(""),
  script: text("script").notNull().default(""),
  caption: text("caption").notNull().default(""),
  hashtags: text("hashtags").notNull().default(""),
  productSlug: text("product_slug"),
  status: text("status", { enum: ["idee", "geplant", "produziert", "veroeffentlicht"] }).notNull().default("idee"),
  plannedFor: date("planned_for"),
  notes: text("notes").notNull().default(""),
  createdAt: createdAt(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
});

/* --------------------------------------------------- KI-Sichtbarkeit (GEO) */

export const visibilityChecks = pgTable(
  "visibility_checks",
  {
    id: serial("id").primaryKey(),
    runId: text("run_id").notNull(),
    prompt: text("prompt").notNull(),
    model: text("model").notNull(),
    mentioned: boolean("mentioned").notNull(),
    cited: boolean("cited").notNull(),
    // Rang unter allen genannten Marken (1 = zuerst genannt), null = nicht genannt
    position: integer("position"),
    competitors: jsonb("competitors").$type<string[]>().notNull().default([]),
    sources: jsonb("sources").$type<string[]>().notNull().default([]),
    excerpt: text("excerpt").notNull().default(""),
    error: text("error"),
    createdAt: createdAt(),
  },
  (t) => [index("visibility_checks_created_idx").on(t.createdAt)],
);

/* ---------------------------------------------------------------- Schutz */

export const rateLimits = pgTable("rate_limits", {
  key: text("key").primaryKey(),
  count: integer("count").notNull(),
  windowStart: timestamp("window_start", { withTimezone: true }).notNull(),
});

export type User = typeof users.$inferSelect;
export type Product = typeof products.$inferSelect;
export type Analysis = typeof analyses.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type ContentIdea = typeof contentIdeas.$inferSelect;
export type Followup = typeof followups.$inferSelect;
