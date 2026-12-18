import "server-only";
import { and, desc, eq, gte, isNotNull, sql } from "drizzle-orm";
import { getDb, schema } from "@/db";

const startOfDay = (d = new Date()) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
};
const daysAgo = (n: number) => new Date(Date.now() - n * 86400_000);

export async function salesSummary() {
  const db = await getDb();
  const sumSince = async (since?: Date) => {
    const [r] = await db
      .select({
        cents: sql<number>`coalesce(sum(${schema.orders.amountCents} - ${schema.orders.refundedCents}), 0)::int`,
        count: sql<number>`count(*)::int`,
      })
      .from(schema.orders)
      .where(and(sql`${schema.orders.status} in ('paid','refunded')`, since ? gte(schema.orders.paidAt, since) : undefined));
    return { cents: Number(r?.cents ?? 0), count: Number(r?.count ?? 0) };
  };
  const now = new Date();
  const weekStart = startOfDay(new Date(now.getTime() - ((now.getDay() + 6) % 7) * 86400_000));
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const [total, today, week, month] = await Promise.all([sumSince(), sumSince(startOfDay()), sumSince(weekStart), sumSince(monthStart)]);
  return { total, today, week, month };
}

export async function funnel(days = 30) {
  const db = await getDb();
  const since = daysAgo(days);
  const [[views], [entries], [previews], [paid], [aiFree]] = await Promise.all([
    db.select({ n: sql<number>`count(*)::int` }).from(schema.pageViews).where(gte(schema.pageViews.createdAt, since)),
    db.select({ n: sql<number>`count(*)::int` }).from(schema.pageViews).where(and(gte(schema.pageViews.createdAt, since), eq(schema.pageViews.entry, true))),
    // Bestehende + bereits gelöschte Vorschauen über das KI-Protokoll zählen (Analysen werden nach 72 h gelöscht)
    db.select({ n: sql<number>`count(*)::int` }).from(schema.aiCalls).where(and(gte(schema.aiCalls.createdAt, since), eq(schema.aiCalls.kind, "preview"), eq(schema.aiCalls.status, "ok"))),
    db.select({ n: sql<number>`count(*)::int` }).from(schema.orders).where(and(gte(schema.orders.paidAt, since), isNotNull(schema.orders.analysisId))),
    db.select({ n: sql<number>`count(*)::int` }).from(schema.analyses).where(and(gte(schema.analyses.createdAt, since), eq(schema.analyses.unlockedVia, "credit"))),
  ]);
  const paidAnalyses = Number(paid?.n ?? 0) + Number(aiFree?.n ?? 0);
  const free = Number(previews?.n ?? 0);
  return {
    views: Number(views?.n ?? 0),
    visits: Number(entries?.n ?? 0),
    freeAnalyses: free,
    paidAnalyses,
    conversion: free ? paidAnalyses / free : 0,
    visitToPreview: Number(entries?.n ?? 0) ? free / Number(entries?.n ?? 0) : 0,
  };
}

export async function revenueByProduct() {
  const db = await getDb();
  return db
    .select({
      name: schema.products.name,
      slug: schema.products.slug,
      cents: sql<number>`coalesce(sum(${schema.orders.amountCents} - ${schema.orders.refundedCents}), 0)::int`,
      count: sql<number>`count(${schema.orders.id})::int`,
    })
    .from(schema.products)
    .leftJoin(schema.orders, and(eq(schema.orders.productId, schema.products.id), sql`${schema.orders.status} in ('paid','refunded')`))
    .groupBy(schema.products.id, schema.products.name, schema.products.slug)
    .orderBy(desc(sql`3`));
}

export async function dailyRevenue(days = 30) {
  const db = await getDb();
  const rows = await db
    .select({ day: sql<string>`to_char(${schema.orders.paidAt}, 'YYYY-MM-DD')`, cents: sql<number>`sum(${schema.orders.amountCents})::int` })
    .from(schema.orders)
    .where(and(sql`${schema.orders.status} in ('paid','refunded')`, gte(schema.orders.paidAt, daysAgo(days))))
    .groupBy(sql`1`);
  const map = new Map(rows.map((r) => [r.day, Number(r.cents)]));
  return Array.from({ length: days }, (_, i) => {
    const d = daysAgo(days - 1 - i).toISOString().slice(0, 10);
    return { day: d, cents: map.get(d) ?? 0 };
  });
}

export async function aiUsage() {
  const db = await getDb();
  const window = async (since: Date) => {
    const [r] = await db
      .select({
        cost: sql<number>`coalesce(sum(${schema.aiCalls.costMicros}),0)::bigint`,
        input: sql<number>`coalesce(sum(${schema.aiCalls.inputTokens}),0)::bigint`,
        output: sql<number>`coalesce(sum(${schema.aiCalls.outputTokens}),0)::bigint`,
        cacheRead: sql<number>`coalesce(sum(${schema.aiCalls.cacheReadTokens}),0)::bigint`,
        calls: sql<number>`count(*)::int`,
        errors: sql<number>`count(*) filter (where ${schema.aiCalls.status} <> 'ok')::int`,
      })
      .from(schema.aiCalls)
      .where(gte(schema.aiCalls.createdAt, since));
    return Object.fromEntries(Object.entries(r ?? {}).map(([k, v]) => [k, Number(v)])) as Record<"cost" | "input" | "output" | "cacheRead" | "calls" | "errors", number>;
  };
  const utcToday = new Date();
  utcToday.setUTCHours(0, 0, 0, 0);
  const [today, week, month] = await Promise.all([window(utcToday), window(daysAgo(7)), window(daysAgo(30))]);
  const byProduct = await db
    .select({
      product: schema.aiCalls.productSlug,
      kind: schema.aiCalls.kind,
      calls: sql<number>`count(*)::int`,
      cost: sql<number>`coalesce(sum(${schema.aiCalls.costMicros}),0)::bigint`,
      avgMs: sql<number>`coalesce(avg(${schema.aiCalls.durationMs}),0)::int`,
      tokens: sql<number>`coalesce(sum(${schema.aiCalls.inputTokens} + ${schema.aiCalls.outputTokens}),0)::bigint`,
    })
    .from(schema.aiCalls)
    .where(gte(schema.aiCalls.createdAt, daysAgo(30)))
    .groupBy(schema.aiCalls.productSlug, schema.aiCalls.kind)
    .orderBy(schema.aiCalls.productSlug);
  const errors = await db
    .select()
    .from(schema.aiCalls)
    .where(sql`${schema.aiCalls.status} <> 'ok'`)
    .orderBy(desc(schema.aiCalls.createdAt))
    .limit(50);
  return { today, week, month, byProduct, errors };
}

export async function marketingStats(days = 30) {
  const db = await getDb();
  const since = daysAgo(days);
  const sources = await db
    .select({ source: schema.pageViews.source, visits: sql<number>`count(*)::int` })
    .from(schema.pageViews)
    .where(and(gte(schema.pageViews.createdAt, since), eq(schema.pageViews.entry, true)))
    .groupBy(schema.pageViews.source)
    .orderBy(desc(sql`2`))
    .limit(20);
  const campaigns = await db
    .select({
      source: schema.pageViews.utmSource,
      medium: schema.pageViews.utmMedium,
      campaign: schema.pageViews.utmCampaign,
      visits: sql<number>`count(*)::int`,
    })
    .from(schema.pageViews)
    .where(and(gte(schema.pageViews.createdAt, since), isNotNull(schema.pageViews.utmCampaign)))
    .groupBy(schema.pageViews.utmSource, schema.pageViews.utmMedium, schema.pageViews.utmCampaign)
    .orderBy(desc(sql`4`))
    .limit(30);
  const pages = await db
    .select({ path: schema.pageViews.path, views: sql<number>`count(*)::int`, entries: sql<number>`count(*) filter (where ${schema.pageViews.entry})::int` })
    .from(schema.pageViews)
    .where(gte(schema.pageViews.createdAt, since))
    .groupBy(schema.pageViews.path)
    .orderBy(desc(sql`2`))
    .limit(30);
  const landingAnalyses = await db
    .select({ lp: schema.aiCalls.landingSlug, n: sql<number>`count(*)::int` })
    .from(schema.aiCalls)
    .where(and(gte(schema.aiCalls.createdAt, since), eq(schema.aiCalls.kind, "preview"), eq(schema.aiCalls.status, "ok"), isNotNull(schema.aiCalls.landingSlug)))
    .groupBy(schema.aiCalls.landingSlug);
  const landingOrders = await db
    .select({ lp: schema.orders.landingSlug, n: sql<number>`count(*)::int`, cents: sql<number>`coalesce(sum(${schema.orders.amountCents}),0)::int` })
    .from(schema.orders)
    .where(and(gte(schema.orders.createdAt, since), eq(schema.orders.status, "paid"), isNotNull(schema.orders.landingSlug)))
    .groupBy(schema.orders.landingSlug);
  return { sources, campaigns, pages, landingAnalyses, landingOrders };
}
