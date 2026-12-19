import { expect, test, type Page } from "@playwright/test";

test.describe.configure({ mode: "serial" });

async function fillRelationshipWizard(page: Page) {
  await page.goto("/analysen/relationship-check/");
  await page.getByLabel("Mein Partner zieht sich zurück").check();
  await page.getByLabel("1–3 Jahre").check();
  await page.getByRole("button", { name: "Weiter" }).click();
  // Pflichtfeld leer → Fehlermeldung
  await page.getByRole("button", { name: "Weiter" }).click();
  await expect(page.getByText("Bitte beantworte diese Frage.")).toBeVisible();
  await page.getByLabel(/Was ist passiert/).fill("Seit Wochen antwortet er kurz und sagt Treffen ab.");
  await page.getByRole("button", { name: "Weiter" }).click();
  // Optionale Schritte überspringen; Pflichtfrage „Was wünschst du dir“ ausfüllen
  for (let i = 0; i < 8; i++) {
    await page.waitForTimeout(450); // Schrittwechsel-Animation
    if (await page.getByText("Fast geschafft").isVisible()) break;
    const wish = page.getByLabel(/Was wünschst du dir/);
    if ((await wish.isVisible()) && !(await wish.inputValue())) await wish.fill("Mehr Offenheit.");
    await page.getByRole("button", { name: "Weiter" }).click();
  }
  await expect(page.getByText("Fast geschafft")).toBeVisible();
  const submit = page.getByRole("button", { name: /Kostenlose Einschätzung erhalten/ });
  await expect(submit).toBeDisabled();
  await page.getByLabel(/Hinweise zur KI-Verarbeitung/).check();
  await submit.click();
  await page.waitForURL(/\/ergebnis\/[\w-]+\/$/);
}

test("Startseite: Navigation, Weltkugel, alle Buttons verlinkt", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Manchmal brauchst du einfach");
  // WebGL-Kugel geladen – oder (ohne GPU, z. B. Software-Rendering im Testbrowser) die CSS-Ersatzkugel
  await expect(page.locator("[data-ready='1'], [data-globe-fallback]")).toHaveCount(1, { timeout: 15000 });
  for (const link of await page.locator("main a").all()) {
    const href = await link.getAttribute("href");
    expect(href, "Jeder Link braucht ein Ziel").toBeTruthy();
  }
  await page.getByRole("link", { name: "Jetzt Analyse starten" }).first().click();
  await expect(page).toHaveURL(/\/analysen\/$/);
  expect(errors.filter((e) => !e.includes("GL Driver"))).toEqual([]);
});

test("Gastkauf: kostenlose Vorschau → Testzahlung → Bericht → PDF → Löschen", async ({ page }) => {
  await fillRelationshipWizard(page);
  await expect(page.getByRole("heading", { name: "Deine erste Einschätzung ist fertig." })).toBeVisible();
  await expect(page.getByText("Erste Erkenntnis", { exact: true })).toBeVisible();
  await expect(page.getByText("Bereits erkennbare Muster", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Möchtest du die Situation genauer verstehen?" })).toBeVisible();

  const buy = page.getByRole("button", { name: /Vollständige Analyse freischalten – 2,99/ });
  await buy.click();
  await expect(page.getByText("Bitte bestätige den Hinweis zum sofortigen Beginn.")).toBeVisible();
  await page.getByLabel("E-Mail für Zahlungsbestätigung").fill("gast@example.com");
  await page.getByLabel(/Ich verlange ausdrücklich/).check();
  await buy.click();

  await page.waitForURL(/\/kauf\/testzahlung\//);
  await expect(page.getByText("2,99 €")).toBeVisible();
  await page.getByRole("button", { name: "Testzahlung bestätigen" }).click();

  await page.waitForURL(/\/ergebnis\//);
  await expect(page.getByRole("link", { name: /PDF-Bericht herunterladen/ })).toBeVisible({ timeout: 30000 });
  await expect(page.getByRole("heading", { name: "Erkennbare Kommunikationsmuster" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Deine nächsten Schritte" })).toBeVisible();

  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("link", { name: /PDF-Bericht herunterladen/ }).click()]);
  expect(download.suggestedFilename()).toMatch(/^klartext-relationship-check-.*\.pdf$/);
  const path = await download.path();
  const { readFileSync } = await import("node:fs");
  expect(readFileSync(path!).subarray(0, 5).toString()).toBe("%PDF-");

  const url = page.url();
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Analyse löschen" }).click();
  await page.waitForURL(/\?geloescht=1/);
  const res = await page.goto(url);
  expect(res?.status()).toBe(404);
});

test("Ergebnisse ohne Zahlung bleiben gesperrt (PDF, Status)", async ({ page, request }) => {
  await fillRelationshipWizard(page);
  const token = page.url().match(/ergebnis\/([\w-]+)\//)![1];
  expect((await request.get(`/ergebnis/${token}/pdf/`)).status()).toBe(403);
  expect((await (await request.get(`/api/analyses/${token}/status/`)).json()).status).toBe("locked");
  // Fremde Herkunft wird abgewiesen
  const csrf = await request.post("/api/checkout/", { headers: { origin: "https://evil.example" }, data: { token, waiver: true } });
  expect(csrf.status()).toBe(403);
});

test("Registrierung, Login, Konto, Logout", async ({ page }) => {
  const email = `nutzer${Date.now()}@example.com`;
  await page.goto("/konto/registrieren/");
  await page.getByLabel("E-Mail").fill(email);
  await page.getByLabel("Passwort").fill("kurz");
  await page.getByLabel(/Ich akzeptiere/).check();
  await page.getByRole("button", { name: "Konto erstellen" }).click();
  await expect(page.getByText(/mindestens 10 Zeichen/i).first()).toBeVisible();
  await page.getByLabel("Passwort").fill("ein-gutes-passwort");
  await page.getByRole("button", { name: "Konto erstellen" }).click();
  await page.waitForURL(/\/konto\/$/);
  await expect(page.getByText(email)).toBeVisible();

  // Analyse mit Konto → erscheint unter „Meine Analysen“
  await fillRelationshipWizard(page);
  await page.goto("/konto/");
  await expect(page.getByText("Relationship Check")).toBeVisible();

  await page.getByRole("button", { name: "Abmelden" }).click();
  await page.waitForURL("/");
  await page.goto("/konto/");
  await expect(page).toHaveURL(/\/konto\/anmelden\//);
  await page.getByLabel("E-Mail").fill(email);
  await page.getByLabel("Passwort").fill("falsches-passwort");
  await page.getByRole("button", { name: "Anmelden" }).click();
  await expect(page.getByText("E-Mail-Adresse oder Passwort ist falsch.")).toBeVisible();
  await page.getByLabel("Passwort").fill("ein-gutes-passwort");
  await page.getByRole("button", { name: "Anmelden" }).click();
  await page.waitForURL(/\/konto\/$/);

  // Kein Admin-Zugriff für normale Nutzer
  await page.goto("/admin/");
  await expect(page).toHaveURL(/kein-zugriff/);

  // Konto löschen
  await page.goto("/konto/einstellungen/");
  page.once("dialog", (d) => d.accept());
  await page.getByLabel("Passwort zur Bestätigung").fill("ein-gutes-passwort");
  await page.getByRole("button", { name: "Konto endgültig löschen" }).click();
  await page.waitForURL(/konto=geloescht/);
});

test("Admin: Dashboard, Preis ändern, Produkt deaktivieren, Content-Planer", async ({ page }) => {
  await page.goto("/konto/anmelden/?weiter=/admin/");
  await page.getByLabel("E-Mail").fill("admin@klartext.test");
  await page.getByLabel("Passwort").fill("admin-passwort-123");
  await page.getByRole("button", { name: "Anmelden" }).click();
  await page.waitForURL(/\/admin\/$/);
  await expect(page.getByText("Gesamtumsatz", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Umsatz je Produkt" })).toBeVisible();

  await page.goto("/admin/produkte/");
  await page.getByRole("row", { name: /Message Decoder/ }).getByRole("link", { name: "Bearbeiten" }).click();
  await page.getByLabel("Preis (€, brutto)").fill("1,49");
  await page.getByRole("button", { name: "Speichern" }).click();
  await expect(page.getByText("Gespeichert.")).toBeVisible();
  await page.goto("/analysen/message-decoder/");
  await expect(page.getByText("1,49 €").first()).toBeVisible();

  await page.goto("/admin/produkte/");
  await page.getByRole("row", { name: /GlowUp Analyzer/ }).getByRole("button", { name: /deaktivieren/ }).click();
  await expect(page.getByRole("row", { name: /GlowUp Analyzer/ }).getByRole("button", { name: /aktivieren/ })).toBeVisible();
  expect((await page.goto("/analysen/glowup-analyzer/"))?.status()).toBe(404);
  await page.goto("/admin/produkte/");
  await page.getByRole("row", { name: /GlowUp Analyzer/ }).getByRole("button", { name: /Inaktiv/ }).click();

  for (const p of ["/admin/bestellungen/", "/admin/ki/", "/admin/marketing/"]) {
    const r = await page.goto(p);
    expect(r?.status()).toBe(200);
  }
  await expect(page.getByRole("heading", { name: "Landingpage-Performance" })).toBeVisible();

  await page.goto("/admin/content/");
  await page.getByText("+ Neue Idee").click();
  await page.locator("#new-title").fill("Test-Idee aus E2E");
  await page.locator("#new-hook").fill("Ein Hook");
  await page.getByRole("button", { name: "Idee anlegen" }).click();
  await expect(page.getByText("Test-Idee aus E2E")).toBeVisible();
});

test("SEO: Landingpages, Sitemap, Meta-Daten", async ({ page, request }) => {
  await page.goto("/beziehung/partner-verhaelt-sich-anders/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("verhält sich plötzlich anders");
  const desc = await page.locator('meta[name="description"]').getAttribute("content");
  expect(desc!.length).toBeGreaterThanOrEqual(120);
  expect(await page.locator('link[rel="canonical"]').getAttribute("href")).toMatch(/\/beziehung\/partner-verhaelt-sich-anders\/$/);
  expect(await page.locator('script[type="application/ld+json"]').count()).toBeGreaterThanOrEqual(2); // Layout (Organization/WebSite) + Seite
  await page.getByRole("link", { name: /kostenlos starten/ }).click();
  await expect(page).toHaveURL(/\/analysen\/relationship-check\/\?lp=/);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain("/leben/ziele-finden/");
  expect((await request.get("/unbekannt/seite/")).status()).toBe(404);
});

test("Ratgeber: Übersicht, Artikel mit FAQ-Schema und Produkt-CTA", async ({ page, request }) => {
  await page.goto("/ratgeber/");
  const cards = page.locator("main a[href^='/ratgeber/']");
  expect(await cards.count()).toBeGreaterThanOrEqual(10);
  await page.getByRole("link", { name: /Partner zieht sich zurück/ }).first().click();
  await expect(page).toHaveURL(/\/ratgeber\/partner-zieht-sich-zurueck-was-tun\/$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Partner zieht sich zurück");
  await expect(page.getByRole("heading", { name: "Häufige Fragen" })).toBeVisible();
  const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).join("");
  expect(ld).toContain('"FAQPage"');
  expect(ld).toContain('"Article"');
  await page.getByRole("link", { name: /Kostenlos starten/ }).click();
  await expect(page).toHaveURL(/\/analysen\/relationship-check\/\?lp=ratgeber/);
  expect(await (await request.get("/sitemap.xml")).text()).toContain("/ratgeber/ghosting-was-tun/");
  expect((await request.get("/ratgeber/gibt-es-nicht/")).status()).toBe(404);
});

test("Strukturierte Daten: gültiges JSON-LD auf allen Seitentypen, OG-Bilder und Logo", async ({ page, request }) => {
  const expectations: Record<string, string[]> = {
    "/": ["Organization", "WebSite"],
    "/analysen/": ["ItemList", "BreadcrumbList"],
    "/analysen/relationship-check/": ["Product", "BreadcrumbList"],
    "/ratgeber/": ["ItemList", "BreadcrumbList"],
    "/ratgeber/kommunikation-in-der-beziehung/": ["Article", "FAQPage", "BreadcrumbList"],
    "/beziehung/partner-verhaelt-sich-anders/": ["FAQPage", "BreadcrumbList"],
    "/faq/": ["FAQPage", "BreadcrumbList"],
  };
  for (const [path, types] of Object.entries(expectations)) {
    await page.goto(path);
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    const found = blocks.flatMap((b) => {
      const parsed = JSON.parse(b); // wirft bei ungültigem JSON
      return (Array.isArray(parsed) ? parsed : [parsed]).map((x: { "@type": string }) => x["@type"]);
    });
    for (const t of types) expect(found, `${t} auf ${path}`).toContain(t);
    expect(found).not.toContain("AggregateRating");
  }
  const og = await page.locator('meta[property="og:image"]').first().getAttribute("content");
  expect(og).toMatch(/\/og\/default\.png$/);
  for (const img of ["/og/default.png", "/og/ratgeber/ghosting-was-tun.png", "/logo.png"]) {
    const r = await request.get(img);
    expect(r.status(), img).toBe(200);
    expect(r.headers()["content-type"]).toBe("image/png");
  }
  expect((await request.get("/og/ratgeber/gibt-es-nicht.png")).status()).toBe(404);
});

test("SEO-Check aller Seiten aus der Sitemap", async ({ page, request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  const paths = [...xml.matchAll(/<loc>https?:\/\/[^/]+(\/[^<]*)<\/loc>/g)].map((m) => m[1]);
  expect(paths.length).toBeGreaterThan(40);
  const problems: string[] = [];
  const internal = new Set<string>();
  for (const path of paths) {
    await page.goto(path);
    const title = await page.title();
    const desc = (await page.locator('meta[name="description"]').getAttribute("content")) ?? "";
    if (title.length > 60) problems.push(`${path}: Title ${title.length} Zeichen`);
    if (desc.length < 140 || desc.length > 160) problems.push(`${path}: Description ${desc.length} Zeichen`);
    if ((await page.locator("h1").count()) !== 1) problems.push(`${path}: nicht genau eine H1`);
    const levels = await page.locator("main h1, main h2, main h3, main h4").evaluateAll((els) => els.map((e) => Number(e.tagName[1])));
    levels.forEach((l, i) => i && l > levels[i - 1] + 1 && problems.push(`${path}: Überschrift springt von h${levels[i - 1]} auf h${l}`));
    if ((await page.locator("img:not([alt])").count()) > 0) problems.push(`${path}: Bild ohne alt`);
    if (!(await page.locator('link[rel="canonical"]').getAttribute("href"))?.endsWith("/")) problems.push(`${path}: Canonical fehlt/ohne Slash`);
    for (const m of ['meta[property="og:image"]', 'meta[name="twitter:card"]']) if (!(await page.locator(m).count())) problems.push(`${path}: ${m} fehlt`);
    for (const href of await page.locator("a[href^='/']").evaluateAll((as) => as.map((a) => a.getAttribute("href")!))) internal.add(href.split("#")[0]);
  }
  for (const href of internal) {
    const r = await request.get(href);
    if (r.status() >= 400) problems.push(`Toter Link ${href} (${r.status()})`);
  }
  expect(problems).toEqual([]);
});

test("Englisch: lang-Attribut, hreflang in beide Richtungen, englische Navigation", async ({ page, request }) => {
  const enPath = "/en/guides/how-to-improve-communication-in-a-relationship/";
  const dePath = "/ratgeber/kommunikation-in-der-beziehung/";
  await page.goto(enPath);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("How to Improve Communication");
  await expect(page.getByRole("navigation", { name: "Main navigation" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Startseite" })).toHaveCount(0); // keine deutsche Navigation
  await expect(page.getByRole("heading", { name: "Frequently asked questions" })).toBeVisible();
  const alt = async (lang: string) => page.locator(`link[rel="alternate"][hreflang="${lang}"]`).getAttribute("href");
  expect(await alt("de")).toMatch(new RegExp(`${dePath}$`));
  expect(await alt("en")).toMatch(new RegExp(`${enPath}$`));
  expect(await alt("x-default")).toMatch(new RegExp(`${dePath}$`));
  expect(await page.locator('meta[property="og:locale"]').getAttribute("content")).toBe("en_US");
  const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).join("");
  expect(ld).toContain('"inLanguage":"en"');

  await page.getByRole("link", { name: /Auch auf Deutsch lesen/ }).click();
  await expect(page).toHaveURL(new RegExp(`${dePath}$`));
  await expect(page.locator("html")).toHaveAttribute("lang", "de");
  expect(await alt("en")).toMatch(new RegExp(`${enPath}$`));
  await expect(page.getByRole("link", { name: /Also available in English/ })).toBeVisible();

  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain(enPath);
  expect(sitemap).toMatch(/hreflang="en"/);
  expect((await request.get("/og/en/guides/how-to-improve-communication-in-a-relationship.png")).headers()["content-type"]).toBe("image/png");
});

test("Technik: Rechtsseiten noindex, Favicons, Manifest, llms.txt, sichtbare Breadcrumbs, interne Links", async ({ page, request }) => {
  for (const p of ["/impressum/", "/datenschutz/", "/agb/", "/widerruf/"]) {
    await page.goto(p);
    expect(await page.locator('meta[name="robots"]').getAttribute("content"), p).toContain("noindex");
  }
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).not.toContain("/impressum/");
  for (const f of ["/favicon.ico", "/apple-touch-icon.png", "/icon-192.png", "/manifest.webmanifest", "/llms.txt"]) {
    expect((await request.get(f)).status(), f).toBe(200);
  }
  const llms = await (await request.get("/llms.txt")).text();
  expect(llms).toContain("# KLARTEXT");
  expect(llms).toContain("/analysen/relationship-check/");
  expect(llms).not.toMatch(/\d+\s*(Nutzer|Kunden|Bewertungen)/); // keine erfundenen Zahlen

  // Sichtbare Breadcrumbs, wo BreadcrumbList-Schema ausgegeben wird
  for (const p of ["/analysen/", "/analysen/message-decoder/", "/ratgeber/", "/ratgeber/ghosting-was-tun/", "/faq/", "/so-funktioniert-es/", "/beziehung/red-flags-erkennen/"]) {
    await page.goto(p);
    const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).join("");
    expect(ld, p).toContain("BreadcrumbList");
    await expect(page.locator('nav[aria-label="Brotkrumen"]'), p).toBeVisible();
  }
  // Produktseiten verlinken auf Themenseiten und Ratgeber
  await page.goto("/analysen/relationship-check/");
  expect(await page.locator("#mehr-zum-thema ~ * a, section[aria-labelledby='mehr-zum-thema'] a").count()).toBeGreaterThanOrEqual(3);
});

test("GEO: Faktenseite, robots für KI-Crawler, Admin KI-Sichtbarkeit (Testmodus)", async ({ page, request }) => {
  await page.goto("/fakten/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("KLARTEXT auf einen Blick");
  await expect(page.getByText("Nicht zu verwechseln mit dem Ausdruck „Klartext reden“.")).toBeVisible();
  const robots = await (await request.get("/robots.txt")).text();
  for (const bot of ["GPTBot", "ClaudeBot", "PerplexityBot", "Google-Extended"]) expect(robots).toContain(bot);
  expect(robots).toContain("Disallow: /konto/");
  await page.goto("/");
  const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).join("");
  expect(ld).toContain("disambiguatingDescription");

  await page.goto("/konto/anmelden/?weiter=/admin/sichtbarkeit/");
  await page.getByLabel("E-Mail").fill("admin@klartext.test");
  await page.getByLabel("Passwort").fill("admin-passwort-123");
  await page.getByRole("button", { name: "Anmelden" }).click();
  await page.waitForURL(/\/admin\/sichtbarkeit\/$/);
  await page.getByRole("button", { name: "Jetzt prüfen" }).click();
  await expect(page.getByText(/Prompts geprüft, KLARTEXT in 0 Antwort/)).toBeVisible({ timeout: 30000 });
  await page.reload();
  await expect(page.getByRole("heading", { name: "Ergebnisse des letzten Laufs" })).toBeVisible();
});

test("Links: Crawl ab Startseite – keine 404, keine Redirect-Ketten, Sprungmarken existieren", async ({ page, request }) => {
  const seen = new Map<string, number>();
  const queue = ["/"];
  const fragments: { from: string; path: string; id: string }[] = [];
  const ids = new Map<string, Set<string>>();
  const problems: string[] = [];
  while (queue.length) {
    const path = queue.shift()!;
    if (seen.has(path)) continue;
    const res = await request.get(path, { maxRedirects: 0 });
    seen.set(path, res.status());
    if (res.status() === 307 || res.status() === 308) {
      // Nur geschützte Bereiche dürfen weiterleiten – und dann direkt auf eine URL mit Slash (kein zweiter Hop)
      const loc = res.headers()["location"] ?? "";
      const target = new URL(loc, "http://x").pathname;
      if (!path.startsWith("/konto/") && !path.startsWith("/admin/")) problems.push(`${path} leitet weiter (${res.status()}) → ${loc}`);
      if (!target.endsWith("/")) problems.push(`${path} → ${loc}: Ziel ohne Slash (Redirect-Kette)`);
      continue;
    }
    if (res.status() !== 200) {
      problems.push(`${path}: Status ${res.status()}`);
      continue;
    }
    await page.goto(path);
    ids.set(path, new Set(await page.locator("[id]").evaluateAll((els) => els.map((e) => e.id))));
    const hrefs = await page.locator("a[href]").evaluateAll((as) => as.map((a) => a.getAttribute("href")!));
    for (const href of hrefs) {
      if (/^(https?:|mailto:|tel:)/.test(href)) continue;
      const [rawPath, frag] = href.split("#");
      const target = (rawPath || path).split("?")[0];
      if (frag) fragments.push({ from: path, path: target, id: frag });
      if (target.startsWith("/admin") || target.startsWith("/api") || target.startsWith("/ergebnis") || target.startsWith("/kauf")) continue;
      if (!seen.has(target)) queue.push(target);
    }
  }
  for (const f of fragments) if (ids.has(f.path) && !ids.get(f.path)!.has(f.id)) problems.push(`Sprungmarke #${f.id} fehlt auf ${f.path} (Link auf ${f.from})`);
  expect(seen.size).toBeGreaterThan(45);
  expect(problems).toEqual([]);
});

test("Interne Verlinkung: Inhaltslinks, Klicktiefe, Cluster in beide Richtungen", async ({ page, request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  const pages = [...xml.matchAll(/<loc>https?:\/\/[^/]+(\/[^<]*)<\/loc>/g)].map((m) => m[1]);
  const out = new Map<string, Set<string>>();
  const all = new Map<string, Set<string>>();
  for (const p of pages) {
    await page.goto(p);
    const norm = (hs: string[]) => new Set(hs.map((h) => h.split(/[#?]/)[0]).filter((h) => h.startsWith("/") && h !== p));
    out.set(p, norm(await page.locator("main a[href^='/']").evaluateAll((as) => as.map((a) => a.getAttribute("href")!))));
    all.set(p, norm(await page.locator("a[href^='/']").evaluateAll((as) => as.map((a) => a.getAttribute("href")!))));
  }
  const inbound = new Map<string, number>();
  for (const ls of out.values()) for (const l of ls) inbound.set(l, (inbound.get(l) ?? 0) + 1);
  const problems: string[] = [];
  for (const p of pages) {
    if (p.startsWith("/en/")) continue; // englischer Bereich hat bisher nur einen Artikel
    if ((inbound.get(p) ?? 0) < 2) problems.push(`${p}: nur ${inbound.get(p) ?? 0} eingehende Inhaltslinks`);
    if (p !== "/" && out.get(p)!.size < 3) problems.push(`${p}: nur ${out.get(p)!.size} ausgehende Inhaltslinks`);
  }
  // Klicktiefe ab Startseite (inkl. Navigation) höchstens 3
  const depth = new Map([["/", 0]]);
  const q = ["/"];
  while (q.length) {
    const u = q.shift()!;
    for (const v of all.get(u) ?? []) if (pages.includes(v) && !depth.has(v)) (depth.set(v, depth.get(u)! + 1), q.push(v));
  }
  for (const p of pages) if ((depth.get(p) ?? 99) > 3) problems.push(`${p}: Klicktiefe ${depth.get(p) ?? "∞"}`);
  // Pillar ↔ Spokes und Themenseite ↔ Ratgeber in beide Richtungen
  const pillar = "/ratgeber/kommunikation-in-der-beziehung/";
  for (const s of out.get(pillar)!) if (s.startsWith("/ratgeber/") && s !== "/ratgeber/" && !out.get(s)?.has(pillar)) problems.push(`${s} verlinkt nicht zurück auf den Pillar`);
  for (const p of pages.filter((x) => /^\/(beziehung|dating|persoenlichkeit|glowup|leben)\//.test(x))) {
    for (const g of [...out.get(p)!].filter((l) => l.startsWith("/ratgeber/") && l !== "/ratgeber/")) {
      if (!out.get(g)?.has(p)) problems.push(`${g} verlinkt nicht zurück auf ${p}`);
    }
  }
  expect(problems).toEqual([]);
});

test("Umsatz-Funktionen: Nachfrage, Zusatz-Analyse mit Vorausfüllung, Gutschein mit Geschenkkarte", async ({ page }) => {
  // Bericht erzeugen (Analyse + Testzahlung)
  const res = await page.request.post("/api/analyses/", {
    headers: { origin: "http://localhost:3100" },
    multipart: {
      product: "relationship-check",
      consent: "on",
      answers: JSON.stringify({ focus: "Mein Partner zieht sich zurück", duration: "1–3 Jahre", situation: "Seit Wochen antwortet er kurz und sagt Treffen ab.", wish: "Offen reden.", feeling: 2 }),
    },
  });
  const { token } = await res.json();
  await page.goto(`/ergebnis/${token}/`);
  await page.getByLabel(/Ich verlange ausdrücklich/).check();
  await page.getByRole("button", { name: /Vollständige Analyse freischalten/ }).click();
  await page.waitForURL(/testzahlung/);
  await page.getByRole("button", { name: "Testzahlung bestätigen" }).click();
  await page.getByRole("link", { name: /PDF-Bericht/ }).waitFor({ timeout: 30000 });

  // 1) Nachfrage
  await expect(page.getByRole("heading", { name: "Noch eine Frage offen?" })).toBeVisible();
  await page.getByLabel("Deine Frage zum Bericht").fill("Wie spreche ich das an, wenn er sagt, es sei alles okay?");
  await page.locator("#nachfragen").getByLabel(/Ich verlange ausdrücklich/).check();
  await page.getByRole("button", { name: /Frage stellen – 0,99/ }).click();
  await page.waitForURL(/testzahlung/);
  await expect(page.getByText("0,99 €")).toBeVisible();
  await page.getByRole("button", { name: "Testzahlung bestätigen" }).click();
  await page.waitForURL(/ergebnis\//);
  await expect(page.locator("#nachfragen article p.text-lg")).toHaveText("„Wie spreche ich das an, wenn er sagt, es sei alles okay?“");
  await expect(page.getByText(/Hier stünde die Antwort auf deine Nachfrage/)).toBeVisible({ timeout: 30000 });

  // 2) Zusatz-Analyse mit Vorausfüllung
  await page.getByRole("link", { name: /Message Decoder/ }).first().click();
  await expect(page).toHaveURL(/\/analysen\/message-decoder\/\?von=/);
  await expect(page.getByText(/Zusammenfassung deiner Situation übernommen/)).toBeVisible();
  await page.getByLabel("Partner/in", { exact: true }).check();
  await page.getByRole("button", { name: "Weiter" }).click();
  await page.waitForTimeout(400);
  await page.getByLabel(/Füge die Nachricht/).fill("Er: ok.");
  await page.getByRole("button", { name: "Weiter" }).click();
  await page.waitForTimeout(400);
  expect((await page.getByLabel(/Was ist vorher passiert/).inputValue()).length).toBeGreaterThan(20);

  // 3) Gutschein
  await page.goto("/gutschein/");
  await page.getByRole("link", { name: "Gutschein gestalten" }).click();
  await expect(page.getByRole("radio", { name: /Als Geschenk/ })).toBeChecked();
  await page.getByLabel("Für (Vorname)").fill("Lena");
  await page.getByLabel("Von").fill("Sarah");
  await page.getByLabel(/Persönliche Nachricht/).fill("Für deine großen Fragen");
  await page.getByLabel(/Ich verlange ausdrücklich/).check();
  await page.getByRole("button", { name: /Als Geschenk kaufen/ }).click();
  await page.waitForURL(/testzahlung/);
  await page.getByRole("button", { name: "Testzahlung bestätigen" }).click();
  await page.waitForURL(/kauf\/erfolg/);
  await expect(page.getByText("Lena")).toBeVisible();
  await expect(page.getByText("„Für deine großen Fragen“")).toBeVisible();
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("link", { name: /Geschenkkarte als PDF/ }).click()]);
  expect(download.suggestedFilename()).toMatch(/^klartext-geschenkkarte-KT-.*\.pdf$/);
});
