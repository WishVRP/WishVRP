import { axe, breite, expect, test } from "./hilfe";
const kern = ["/", "/seo-check/", "/seo-check/beispielbericht/", "/leistungen/", "/webdesign/", "/preise/", "/arbeitsweise/", "/ergebnisse/messermanufaktur-ulbrich/", "/wissen/", "/wissen/viele-impressionen-wenige-klicks/", "/branchen/dachdecker/", "/tools/weiterleitungsplan/", "/projektanfrage/", "/kontakt/", "/website-planen/", "/webdesign/beispiele/", "/support/", "/support/anfragen/", "/seo-geo-optimierung/", "/unternehmenswebsite/", "/faq/"];
const alle = async (r: import("@playwright/test").APIRequestContext) => {
  const loc = (t: string) => [...t.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  const teile = loc(await (await r.get("/sitemap.xml")).text());
  return (await Promise.all(teile.map(async (t) => loc(await (await r.get(t)).text())))).flat();
};
for (const w of [320, 375, 390, 430, 768, 1024, 1440, 1920, 2560])
  test(`Kein seitliches Verschieben bei ${w} Pixeln`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.setViewportSize({ width: w, height: 850 });
    const breit: string[] = [];
    for (const p of kern) { await page.goto(p); const d = await breite(page); if (d > 0) breit.push(`${p} +${d}`); }
    expect(breit).toEqual([]);
  });
for (const teil of [0, 1, 2, 3])
  test(`WCAG-Prüfung aller öffentlichen Seiten, Teil ${teil + 1}`, async ({ page, request }) => {
    test.setTimeout(120_000);
    await page.emulateMedia({ reducedMotion: "reduce" });
    if (teil % 2) await page.setViewportSize({ width: 390, height: 844 });
    const seiten = [...new Set([...(await alle(request)), "/impressum/", "/datenschutz/", "/anmelden/", "/gibt-es-nicht/"])], f: string[] = [];
    expect(seiten.length).toBeGreaterThan(50);
    for (const p of seiten.filter((_, i) => i % 4 === teil)) { await page.goto(p); f.push(...(await axe(page)).map((v) => `${p} ${v}`)); if ((await breite(page)) > 0) f.push(`${p} Überlauf`); }
    expect(f).toEqual([]);
  });
test("Mobiles Menü: öffnen, Tastatur, schließen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 }); await page.goto("/");
  const k = page.getByRole("button", { name: "Menü öffnen" }), d = page.getByRole("dialog", { name: "Menü" });
  await k.click(); await expect(d).toBeVisible();
  await expect(d.getByRole("link", { name: "Preise" })).toBeVisible();
  expect(await axe(page)).toEqual([]);
  await page.keyboard.press("Escape"); await expect(d).toBeHidden(); await expect(k).toBeFocused();
  await k.click(); await d.getByRole("link", { name: "Preise" }).click(); await page.waitForURL("**/preise/"); await expect(d).toBeHidden();
});
test("Reduzierte Bewegung und fehlendes WebGL zeigen das Standbild", async ({ page }) => {
  await page.addInitScript(() => { const o = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, t: string, ...a: unknown[]) { return /webgl/.test(t) ? null : (o as (...x: unknown[]) => RenderingContext).call(this, t, ...a); } as typeof o; });
  await page.goto("/seo-check/?lupe=3d");
  await expect(page.locator(".lupe").first()).toBeVisible();
  await expect(page.locator("h1")).toBeVisible();
  await page.emulateMedia({ reducedMotion: "reduce" });
  const drei: string[] = []; page.on("request", (r) => { if (/three|scene/.test(r.url())) drei.push(r.url()); });
  await page.goto("/seo-check/"); await page.waitForTimeout(800);
  await expect(page.locator(".lupe").first()).toBeVisible(); expect(drei).toEqual([]);
});
test("Langsame Verbindung: Inhalt und Formular vor dem JavaScript nutzbar", async ({ page, context }) => {
  const c = await context.newCDPSession(page);
  await c.send("Network.enable"); await c.send("Network.emulateNetworkConditions", { offline: false, latency: 400, downloadThroughput: 50_000, uploadThroughput: 50_000 });
  await page.goto("/", { waitUntil: "commit" });
  await expect(page.locator("h1")).toBeVisible({ timeout: 8000 });
  await expect(page.getByLabel("Ihre Website").first()).toBeVisible({ timeout: 8000 });
});
test("Bibliothek filtert und sucht", async ({ page }) => {
  await page.goto("/wissen/");
  await page.getByRole("searchbox").fill("canonical");
  await expect(page.locator("main")).toContainText(/Canonical/i);
  await page.getByRole("searchbox").fill("xyzunbekannt");
  await expect(page.locator("main [role=status], main [aria-live]").first()).toContainText(/0|Kein|nichts/i);
});
test("Sicherheitskopfzeilen und Sperre vor dem Livebetrieb", async ({ request }) => {
  const r = await request.get("/"), h = r.headers();
  expect(h["content-security-policy"]).toBeTruthy(); expect(h["x-content-type-options"]).toBe("nosniff"); expect(h["x-robots-tag"]).toContain("noindex");
  expect(await (await request.get("/robots.txt")).text()).toContain("Disallow: /");
});
test("Fallstudie: ohne Anmeldung, von der Startseite, richtige Werte, nichts Vertrauliches", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /Fallstudie ansehen/ }).first().click(); await page.waitForURL("**/ergebnisse/messermanufaktur-ulbrich/");
  const t = await page.locator("main").innerText();
  for (const x of ["214", "462", "+115,9", "+119,9", "+100", "+128,8", "211", "Über welche Kanäle sie kamen, ist offen"]) expect(await page.content(), x).toContain(x);
  expect(t).not.toMatch(/1\.567|@|garantier/i);
  for (const tab of ["Generative KI bei Google", "Mobil"]) { await page.getByRole("tab", { name: tab }).click(); await expect(page.getByRole("tab", { name: tab })).toHaveAttribute("aria-selected", "true"); }
});
