import fs from "node:fs";
import { expect, test } from "./hilfe";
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
  await expect(page.locator(".aufgaben > li")).toHaveCount(3);
  await page.emulateMedia({ media: "print" });
  await expect(page.getByRole("link", { name: "Wichtigste Punkte ansehen" })).toBeHidden();
  await expect(page.getByRole("heading", { name: "Was die Kurzprüfung sieht" })).toBeHidden();
  const pdf = await page.pdf({ path: info.outputPath("bericht.pdf"), format: "A4" });
  expect(pdf.length).toBeGreaterThan(20_000);
  await page.emulateMedia({ media: "screen" });
  await page.getByRole("button", { name: "Unverbindliches Angebot erhalten" }).click();
  await page.waitForURL("**/projektanfrage/");
  await page.locator("fieldset").getByText("SEO & GEO Komplettoptimierung", { exact: true }).click();
  await page.getByRole("button", { name: /Weiter zu/ }).click();
  await expect(page.getByLabel("Adresse der Website")).toHaveValue(/gut\.fmgr/);
  await expect(page.getByText("Aus Ihrem Website-Check übernommen")).toBeVisible();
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
