import fs from "node:fs";
import { axe, expect, test } from "./hilfe";
import type { Page } from "@playwright/test";
const pruefe = async (page: Page, url: string) => {
  await page.goto("/seo-check/");
  await page.getByLabel("Ihre Website").fill(url);
  await page.getByRole("button", { name: /kostenlos prüfen/ }).click();
};

test("Check: Ergebnis, Aufgaben, Druckansicht und Übergabe an die Anfrage", async ({ page }, info) => {
  await pruefe(page, "http://gut.fmgr/?geheim=123");
  const titel = page.locator("#ergebnis-titel");
  await expect(titel).toContainText(/\d+ von \d+/);
  await expect(titel).toBeFocused();
  await expect(page.locator("main")).not.toContainText("geheim");
  await expect(page.locator(".wert-karten > li")).toHaveCount(5);
  expect(await page.locator(".prio .befund").count()).toBeGreaterThanOrEqual(3);
  await expect(page.locator(".karte-angebot")).toContainText("249 €");
  expect(await axe(page)).toEqual([]);
  const id = (await page.locator(".kennzahl").textContent())!.match(/Analyse-ID: (\S+?)(?=\d+ Seite|$|\s)/)![1];
  // Bericht als Datei
  const lade = page.waitForEvent("download"); await page.getByRole("button", { name: "Kostenlosen Bericht herunterladen" }).first().click();
  const f = info.outputPath("bericht.pdf"); await (await lade).saveAs(f); const pdf = fs.readFileSync(f);
  expect(pdf.subarray(0, 5).toString()).toBe("%PDF-"); expect(pdf.length).toBeGreaterThan(20_000);
  // Bericht per E-Mail: freiwillig, landet hier im Testpostfach
  await page.getByText("Bericht per E-Mail erhalten").click(); await page.getByLabel("E-Mail-Adresse").fill("bericht@test.example"); await page.getByRole("button", { name: "Bericht senden" }).click();
  await expect(page.locator("main")).toContainText(/Testpostfach|bericht@test\.example/i);
  // Übergabe ohne erneute Eingabe
  await page.getByRole("button", { name: "Meine Website optimieren lassen" }).click();
  await page.waitForURL("**/projektanfrage/");
  await expect(page.locator("main")).toContainText(id);
  await expect(page.locator("main")).toContainText("gut.fmgr");
  const weiter = () => page.getByRole("button", { name: /Weiter zu/ }).click();
  await page.getByLabel("Ihre wichtigste Leistung").fill("Dachreparatur"); await weiter();
  await page.getByLabel("Firma", { exact: true }).fill("Testdach Check"); await page.getByLabel("Ihr Name").fill("Alex Beispiel"); await page.getByLabel("Geschäftliche E-Mail-Adresse").fill("check@test.example"); await weiter();
  await page.getByRole("checkbox").check(); expect(await axe(page)).toEqual([]);
  await page.getByRole("button", { name: "Unverbindliches Angebot anfordern" }).click(); await page.waitForURL(/danke/);
});
test("Bericht: gefälschte Daten ergeben kein PDF", async ({ request }) => {
  const r = await request.post("/api/bericht/", { headers: { origin: "http://localhost:3100" }, data: { siegel: "x", gesamt: 100 } }); expect(r.status()).toBeGreaterThanOrEqual(400); expect(r.headers()["content-type"] ?? "").not.toContain("pdf");
});
test("Check: Seite aus JavaScript wird nur teilweise bewertet", async ({ page }) => {
  await pruefe(page, "http://js.fmgr/");
  await expect(page.locator("#ergebnis-titel")).toBeVisible();
  await expect(page.locator("main")).toContainText("Nicht erkennbar");
});
for (const [url, text] of [["http://gut.fmgr/fehler", "keinen normalen Inhalt"], ["http://zu.fmgr/", "nicht automatisch abgerufen"], ["http://127.0.0.1.nip.io:22/", "prüfen wir nicht"]] as const)
  test(`Check: ehrlicher Fehler – ${text}`, async ({ page }) => {
    await pruefe(page, url);
    await expect(page.locator("#fehler-titel")).toContainText(text);
    await expect(page.locator("main")).not.toContainText(/\d+ von \d+ prüfbaren/);
  });
test("Check: Eingabefehler wird am Feld erklärt", async ({ page }) => {
  await pruefe(page, "");
  await expect(page.getByText("Bitte geben Sie Ihre Webadresse ein.")).toBeVisible();
  await expect(page.getByLabel("Ihre Website")).toBeFocused();
});
test("Check: HTML-Datei bleibt im Browser", async ({ page }, info) => {
  const f = info.outputPath("seite.html"); fs.mkdirSync(info.outputDir, { recursive: true });
  fs.writeFileSync(f, "<html lang=de><title>Test</title><h1>Hallo</h1></html>");
  await page.goto("/seo-check/");
  const posts: string[] = []; page.on("request", (r) => { if (r.method() !== "GET") posts.push(r.url()); });
  await page.getByText("Oder eine gespeicherte HTML-Datei prüfen").click();
  await page.locator("input[type=file]").setInputFiles(f);
  await expect(page.locator("#ergebnis-titel")).toBeVisible();
  expect(posts).toEqual([]);
});
test("Check: fremde Herkunft wird abgewiesen", async ({ request }) => {
  expect((await request.post("/api/check/", { headers: { origin: "https://boese.example" }, data: { url: "http://gut.fmgr/" } })).status()).toBe(403);
});
test("Kurzformular der Startseite übernimmt die Adresse", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("textbox", { name: "Ihre Website" }).first().fill("gut.fmgr");
  await page.getByRole("button", { name: "Meine Website kostenlos analysieren" }).click();
  await page.waitForURL("**/seo-check/");
  await expect(page.getByLabel("Ihre Website")).toHaveValue("gut.fmgr");
});
