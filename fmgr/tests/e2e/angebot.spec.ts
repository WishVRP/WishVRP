import { axe, breite, expect, test } from "./hilfe";
import type { Page } from "@playwright/test";
const weiter = (p: Page) => p.getByRole("button", { name: /Weiter zu/ }).click();
const nimm = (p: Page, t: string) => p.locator(".schritt label").filter({ hasText: t }).first().click();
/** Klickt den Konfigurator durch, prüft jeden Schritt und endet auf der Zusammenfassung. */
async function plane(p: Page, seiten: string[], funktionen: string[], pruefe = false) {
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.goto("/website-planen/"); await expect(p.locator(".planer")).toHaveAttribute("aria-busy", "false");
  const ok = async () => { if (pruefe) { expect(await axe(p)).toEqual([]); expect(await breite(p)).toBeLessThanOrEqual(0); } };
  await ok(); await weiter(p); await expect(p.locator(".feld-fehler")).toBeVisible();
  await p.locator(".schritt input[type=radio]").first().check(); await weiter(p);
  await p.getByLabel("Branche").selectOption("dachdecker"); await p.locator(".schritt input[type=checkbox]").first().check(); await ok(); await weiter(p); // Betrieb und Ziele
  await ok(); await weiter(p); // Design
  await ok(); for (const x of seiten) if (!(await p.locator(".schritt label").filter({ hasText: x }).first().locator("input").isChecked())) await nimm(p, x); await weiter(p);
  await ok(); for (const x of funktionen) await nimm(p, x); await weiter(p);
  await expect(p.getByRole("radio", { name: /Nein, danke/ })).toBeChecked(); await ok(); await weiter(p);
  await ok(); await weiter(p);
  await expect(p.getByRole("heading", { name: "Ihr Projekt auf einen Blick" })).toBeVisible(); await ok();
}
test("Konfigurator: Paket, Preis, Anfrage mit Planung", async ({ page }) => {
  test.setTimeout(90_000);
  await plane(page, ["Leistungen", "Kontakt"], [], true);
  await expect(page.locator(".bilanz")).toContainText("499 €"); await expect(page.locator(".bilanz")).toContainText("nicht gewählt");
  await page.reload(); await expect(page.getByRole("heading", { name: "Ihr Projekt auf einen Blick" })).toBeVisible(); // Auswahl bleibt erhalten
  await page.getByRole("button", { name: "Unverbindliches Angebot anfordern" }).click();
  await expect(page.locator("#pe-privacy")).toBeVisible();
  const f = page.locator(".schritt form"); await f.getByLabel("Firma").fill("Testdach Planer"); await f.getByLabel("Ihr Name").fill("Alex Beispiel"); await f.getByLabel("Geschäftliche E-Mail-Adresse").fill("planer@test.example"); await f.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Unverbindliches Angebot anfordern" }).click();
  await page.waitForURL(/danke\/\?nr=/);
});
test("Konfigurator am Smartphone: jeder Schritt passt, Buchungssystem führt zum Einzelangebot", async ({ page }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 375, height: 800 });
  await plane(page, ["Leistungen"], ["Terminsystem"], true);
  await expect(page.locator(".bilanz")).toContainText("Eigenes Angebot");
});
test("Konfigurator: Preis aus manipulierten Daten wird auf dem Server neu berechnet", async ({ page }) => {
  await plane(page, ["Leistungen"], []);
  await page.locator(".schritt form input[name=plan]").evaluate((e: HTMLInputElement) => { e.value = JSON.stringify({ ...JSON.parse(e.value), einmalCents: 100, gesamtCents: 100 }); });
  const f = page.locator(".schritt form"); await f.getByLabel("Firma").fill("Testdach Preis"); await f.getByLabel("Ihr Name").fill("Alex Beispiel"); await f.getByLabel("Geschäftliche E-Mail-Adresse").fill("preis@test.example"); await f.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Unverbindliches Angebot anfordern" }).click();
  await page.waitForURL(/danke/); await expect(page.locator("main")).not.toContainText("1 €");
});
const soll = ["29,00", "58,00", "87,00", "116,00", "145,00", "165,30", "192,85", "220,40", "247,95", "275,50", "303,05", "295,80"];
test("Supportrechner: alle zwölf Laufzeiten, nichts vorausgewählt, Hinweis bei 11 Monaten", async ({ page }) => {
  await page.goto("/support/");
  const r = page.locator(".rechner"), k = r.locator(".r-balken button");
  await expect(r.locator("output")).toHaveText("Noch keine gewählt");
  for (let m = 1; m <= 12; m++) { await k.nth(m - 1).click(); await expect(r.locator(".r-preis")).toContainText(`${soll[m - 1]} €`); await expect(r.locator(".r-preis strong").first()).toContainText(m < 6 ? "29,00" : m < 12 ? "27,55" : "24,65"); }
  await k.nth(10).click(); await expect(r.locator(".tipp")).toContainText("7,25"); await r.locator(".tipp button").click(); await expect(r.locator(".r-preis")).toContainText("295,80");
  await r.getByRole("slider").focus(); await page.keyboard.press("ArrowLeft"); await expect(r.locator("output")).toHaveText("11 Monate");
  expect(await axe(page)).toEqual([]);
  await r.getByRole("link", { name: /anfragen/ }).click(); await page.waitForURL(/monate=11/); await expect(page.locator(".rechner output")).toHaveText("11 Monate");
  await page.getByRole("button", { name: "Support unverbindlich anfragen" }).click(); await expect(page.locator(".feld-fehler").first()).toBeVisible();
  await page.getByLabel("Firma").fill("Testdach Support"); await page.getByLabel("Ihr Name").fill("Alex Beispiel"); await page.getByLabel("Geschäftliche E-Mail-Adresse").fill("support@test.example"); await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Support unverbindlich anfragen" }).click(); await expect(page.getByRole("heading", { name: "Ihre Anfrage ist gespeichert" })).toBeVisible();
});
test("Galerie: filtern, merken, Vollbild, Übernahme in den Konfigurator", async ({ page }) => {
  await page.goto("/webdesign/beispiele/");
  await expect(page.locator(".galerie > li")).toHaveCount(20);
  await page.getByLabel("Branche").selectOption({ index: 1 }); await expect(page.locator(".galerie > li")).toHaveCount(1);
  await page.locator(".merken").first().click(); await page.reload();
  await page.getByRole("button", { name: /Favoriten|Gemerkte/ }).click(); await expect(page.locator(".galerie > li")).toHaveCount(1);
  await page.getByRole("button", { name: /groß ansehen/ }).click();
  const d = page.getByRole("dialog"); await expect(d).toBeVisible();
  for (const g of ["Desktop", "Smartphone"]) { await d.getByRole("button", { name: g }).click(); await expect(d.locator(".live-rahmen")).toHaveClass(g === "Desktop" ? /^live-rahmen$/ : /handy/); }
  await expect.poll(() => page.evaluate(() => document.getAnimations().filter((x) => x.playState === "running" && x.effect?.getComputedTiming().iterations !== Infinity).length)).toBe(0); // erst nach dem Einblenden messen
  expect(await axe(page)).toEqual([]);
  await page.keyboard.press("Escape"); await expect(d).toBeHidden();
  await page.locator(".galerie").getByRole("link", { name: /So eine Website/ }).click(); await page.waitForURL(/website-planen/);
  await expect(page.locator(".planer")).toHaveAttribute("aria-busy", "false");
  await expect(page.locator(".vorwahl")).toContainText("Design"); await expect(page.getByLabel("Branche")).not.toHaveValue("");
  await weiter(page); await expect(page.locator(".schritt input[type=radio]:checked")).toHaveCount(1);
});
test("Galerie: zwei Konzepte gegenüberstellen und eines übernehmen", async ({ page }) => {
  await page.goto("/webdesign/beispiele/");
  const v = page.locator(".galerie .merken").filter({ hasText: "Vergleichen" }); await v.first().click(); await v.nth(3).click();
  await page.getByRole("button", { name: "Gegenüberstellen" }).click();
  const d = page.getByRole("dialog", { name: "Zwei Designs im Vergleich" }); await expect(d.locator("section h3")).toHaveCount(2);
  const [x, y] = await d.locator("section h3").allTextContents(); expect(x).not.toBe(y);
  await d.getByRole("button", { name: "Seiten tauschen" }).click(); await expect(d.locator("section h3").first()).toHaveText(y);
  await d.getByRole("button", { name: "Smartphone" }).click(); await expect(d.locator(".live-rahmen.handy")).toHaveCount(2);
  expect(await axe(page)).toEqual([]); expect(await breite(page)).toBeLessThanOrEqual(0);
  await d.getByRole("link", { name: /Dieses Design übernehmen/ }).first().click(); await page.waitForURL(/website-planen/); await expect(page.locator(".vorwahl")).toContainText(y);
});
test("Fallstudie: Diagramm reagiert auf Kennzahl und Säule", async ({ page }) => {
  await page.goto("/ergebnisse/messermanufaktur-ulbrich/");
  const e = page.locator(".entwicklung"); await expect(e).toContainText("+248");
  await e.getByRole("button", { name: "Impressionen" }).click(); await expect(e).toContainText("7.810");
  await e.locator(".saeulen button").first().click(); await expect(e).toContainText("3.551");
  expect(await axe(page)).toEqual([]);
});
test("Leistungsmenü mit Maus und Tastatur", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 }); await page.goto("/");
  const k = page.getByRole("navigation").getByRole("button", { name: /Leistungen/ }).first();
  await expect(async () => { if ((await k.getAttribute("aria-expanded")) !== "true") { await k.focus(); await page.keyboard.press("Enter"); } await expect(k).toHaveAttribute("aria-expanded", "true", { timeout: 500 }); }).toPass(); expect(await axe(page)).toEqual([]);
  await page.keyboard.press("Escape"); await expect(k).toHaveAttribute("aria-expanded", "false");
});
test("Altes Modell ist nirgends mehr sichtbar", async ({ page, request }) => {
  test.setTimeout(90_000);
  const loc = (t: string) => [...t.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1]).pathname), f: string[] = [];
  const alle = (await Promise.all(loc(await (await request.get("/sitemap.xml")).text()).map(async (t) => loc(await (await request.get(t)).text())))).flat();
  for (let i = 0; i < alle.length; i += 8) await Promise.all(alle.slice(i, i + 8).map(async (p) => { const t = (await (await request.get(p)).text()).replace(/&nbsp;|\u00a0/g, " "); for (const x of [/Einführungspreis/i, /149 ?€/, /349 ?€/, /1\.499 ?€/, /(?<!(verpflichtende|Eine) )monatliche Betreuung/i, /Betreuungsvertrag/i, /Statt \d+ ?€/]) { const m = x.exec(t); if (m) f.push(`${p}: ${t.slice(Math.max(0, m.index - 50), m.index + 50)}`); } }));
  expect(f).toEqual([]); expect(page.url()).toBeTruthy();
});
