import { axe, breite, expect, test } from "./hilfe";
import type { Page } from "@playwright/test";
const weiter = (p: Page) => p.getByRole("button", { name: /Weiter zu/ }).click();
const sende = async (p: Page, f: ReturnType<Page["locator"]>, mail: string) => { await f.getByLabel("Ihr Name").fill("Alex Beispiel"); await f.getByLabel(/E-Mail-Adresse/).fill(mail); const g = f.getByLabel("Was haben Sie vor?"); if (await g.count()) await g.fill("Neue Website für einen Testbetrieb."); await f.getByRole("checkbox").last().check(); await f.locator("button.knopf").last().click(); await p.waitForURL(/danke/); await expect(p.locator("h1")).toBeVisible(); };
const menue = async (p: Page, name: string) => { await p.getByRole("navigation").getByRole("button", { name: /Leistungen/ }).first().click(); await p.locator("#mega").getByRole("link", { name }).click(); };

test("Weg 1: Startseite bis Website-Anfrage, kürzester Weg mit übernommener Auswahl", async ({ page }) => {
  await page.goto("/");
  await page.locator("header, main").getByRole("link", { name: "Meine Website planen" }).first().click(); await page.waitForURL("**/website-planen/"); await expect(page.locator(".planer")).toHaveAttribute("aria-busy", "false");
  await page.locator(".schritt label").filter({ hasText: /neue Website/i }).first().click(); await weiter(page);
  await page.getByLabel("Branche").selectOption("dachdecker"); await page.getByRole("button", { name: "Lieber direkt anfragen" }).first().click();
  const d = page.getByRole("dialog", { name: "Lieber direkt anfragen" }); await expect(d).toContainText("Ihre bisherige Auswahl schicken wir mit"); expect(await axe(page)).toEqual([]);
  await sende(page, d, "weg1@test.example");
});
test("Weg 2: Startseite bis SEO-Anfrage", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 }); await page.goto("/");
  await menue(page, "SEO & GEO Komplettoptimierung"); await page.waitForURL("**/seo-geo-optimierung/");
  await page.locator("main").getByRole("link", { name: /anfragen|optimieren lassen/i }).first().click(); await page.waitForURL(/projektanfrage/);
  await expect(page.getByRole("radio", { name: /SEO & GEO/ })).toBeChecked(); await weiter(page);
  await page.getByLabel("Adresse der Website").fill("test.example"); await weiter(page);
  await page.getByLabel("Ihre wichtigste Leistung").fill("Dachreparatur"); await weiter(page);
  await page.getByLabel("Firma", { exact: true }).fill("Testdach Weg"); await page.getByLabel("Ihr Name").fill("Alex Beispiel"); await page.getByLabel("Geschäftliche E-Mail-Adresse").fill("weg2@test.example"); await weiter(page);
  await page.getByRole("checkbox").check(); await page.getByRole("button", { name: "Unverbindliches Angebot anfordern" }).click(); await page.waitForURL(/danke/);
});
test("Weg 5: Paketauswahl bis Projektzusammenfassung", async ({ page }) => {
  await page.goto("/preise/");
  await page.locator('main a[href*="paket=business"]').first().click(); await page.waitForURL(/website-planen/);
  await expect(page.locator(".vorwahl")).toContainText("Paket"); await page.getByLabel("Branche").selectOption("cafe");
  for (let i = 0; i < 8 && !(await page.getByRole("heading", { name: "Ihr Projekt auf einen Blick" }).isVisible()); i++) await weiter(page);
  await expect(page.locator(".bilanz")).toContainText("499 €"); await expect(page.locator("main")).toContainText("Café");
  await expect(page.locator(".bilanz")).toContainText("§ 19 UStG");
});
test("Konfigurator: Schritte passen zum Vorhaben, bestehende Website überspringt Design und Seiten", async ({ page }) => {
  await page.goto("/website-planen/?hilfe=seo"); await expect(page.locator(".planer")).toHaveAttribute("aria-busy", "false");
  await expect(page.locator(".planer-kopf")).toContainText("von 6"); await page.getByLabel("Branche").selectOption("andere"); await weiter(page);
  await expect(page.getByRole("heading", { name: "Wie groß ist Ihre Website?" })).toBeVisible();
  await page.locator(".schritt label").filter({ hasText: /mehr als/i }).first().click(); await expect(page.locator(".bilanz")).toContainText(/Eigenes Angebot|nach Prüfung/);
});
test("Kontakt: Nachricht senden, Kontaktwege nur mit hinterlegten Angaben", async ({ page }) => {
  await page.goto("/kontakt/"); await expect(page.locator('a[href^="tel:"], a[href*="wa.me"]')).toHaveCount(0);
  const f = page.locator("main form").first(); await f.locator("button.knopf").last().click(); await expect(page.locator(".feld-fehler").first()).toBeVisible();
  await f.locator("[name=name]").fill("Alex Beispiel"); await f.locator("[name=email]").fill("kontakt@test.example"); await f.locator("textarea").first().fill("Eine Testfrage zum Ablauf."); for (const c of await f.getByRole("checkbox").all()) await c.check();
  await f.locator("button.knopf").last().click(); await expect(page.locator("main")).toContainText("Ihre Nachricht liegt im internen Testpostfach");
});
test("Mobile Leiste nennt die passende Handlung", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const [p, t] of [["/preise/", "Paket finden"], ["/ergebnisse/messermanufaktur-ulbrich/", "Projekt anfragen"], ["/lokales-seo/", "Website prüfen"], ["/webdesign/", "Website planen"]] as const) { await page.goto(p); await page.mouse.wheel(0, 1600); await expect(page.locator(".leiste").getByRole("link", { name: t })).toBeVisible(); expect(await breite(page)).toBeLessThanOrEqual(0); }
});
test("Private Bereiche: Anmeldung nötig, nie im Index", async ({ request }) => {
  for (const p of ["/portal/", "/intern/", "/intern/seiten/", "/intern/einstellungen/"]) { const r = await request.get(p, { maxRedirects: 0 }); expect(r.status(), p).not.toBe(200); expect(r.headers()["x-robots-tag"], p).toContain("noindex"); }
  for (const p of ["/anmelden/", "/passwort/", "/zugang/"]) expect((await request.get(p)).headers()["x-robots-tag"], p).toContain("noindex");
});
