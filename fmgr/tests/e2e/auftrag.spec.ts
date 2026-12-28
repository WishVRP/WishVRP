import fs from "node:fs";
import type { Browser, Page } from "@playwright/test";
import { axe, expect, test, totp } from "./hilfe";
const weiter = (p: Page) => p.getByRole("button", { name: /Weiter zu/ }).click();
async function anfrage(p: Page, o: { angebot: string; firma: string; mail: string; domain?: string }) {
  await p.goto("/projektanfrage/");
  await p.locator("fieldset").getByText(o.angebot, { exact: true }).click(); await weiter(p);
  if (o.domain) await p.getByLabel("Adresse der Website").fill(o.domain);
  await weiter(p);
  await p.getByLabel("Ihre wichtigste Leistung").fill("Dachreparatur"); await weiter(p);
  await p.getByLabel("Firma", { exact: true }).fill(o.firma);
  await p.getByLabel("Ihr Name").fill("Alex Beispiel");
  await p.getByLabel("Geschäftliche E-Mail-Adresse").fill(o.mail); await weiter(p);
  await expect(p.getByRole("heading", { name: "Stimmt alles?" })).toBeFocused();
}
const absenden = (p: Page) => p.getByRole("button", { name: "Unverbindlich anfragen" });

test("Neuprojekt ohne Domain, fehlende Einwilligung, doppelter Klick", async ({ page }) => {
  await anfrage(page, { angebot: "Neue Website gestalten", firma: "Testdach Eins", mail: "eins@test.example" });
  await absenden(page).click();
  await expect(page.locator("#e-privacy")).toBeVisible();
  await page.getByRole("checkbox").check();
  await absenden(page).dblclick();
  await page.waitForURL(/danke\/\?nr=/);
  await expect(page.locator("h1")).toBeVisible();
  expect(await axe(page)).toEqual([]);
});
test("Pflichtfelder: bestehende Website braucht eine Adresse", async ({ page }) => {
  await page.goto("/projektanfrage/?leistung=bestand");
  await page.locator("fieldset").getByText("Vorhandene Website verbessern", { exact: true }).click(); await weiter(page); await weiter(page);
  await expect(page.getByLabel("Adresse der Website")).toBeFocused();
  await expect(page.getByLabel("Adresse der Website")).toHaveAttribute("aria-invalid", "true");
});
test("Anfrage funktioniert auch ohne JavaScript", async ({ browser }) => {
  const c = await browser.newContext({ javaScriptEnabled: false, baseURL: "http://localhost:3100", extraHTTPHeaders: { "x-forwarded-for": "203.0.113.9" } }), p = await c.newPage();
  await p.goto("/projektanfrage/");
  await p.locator('input[name=offer][value=betreuung]').check();
  await p.locator("[name=domain]").fill("ohnejs.example"); await p.locator("[name=service]").fill("Reinigung"); await p.locator("[name=company]").fill("Ohne JS"); await p.locator("[name=name]").fill("Alex Beispiel"); await p.locator("[name=email]").fill("ohnejs@test.example"); await p.locator("[name=privacy]").check();
  await p.getByRole("button", { name: "Unverbindlich anfragen" }).click();
  await expect(p).toHaveURL(/danke/);
  await c.close();
});

test.describe.serial("Vom Angebot bis zum Kundenbereich", () => {
  let admin: Page, a: Page, b: Page;
  const neu = async (br: Browser, ip: string) => (await br.newContext({ baseURL: "http://localhost:3100", locale: "de-DE", extraHTTPHeaders: { "x-forwarded-for": ip } })).newPage();
  const konto = async (p: Page, link: string, name: string) => { await p.goto(link); await p.getByLabel("Ihr Name").fill(name); await p.getByLabel("Neues Passwort").fill("Nur-fuer-Tests-2026"); await p.getByRole("button", { name: "Zugang einrichten" }).click(); };
  const post = async (betreff: RegExp, mail: string) => { await admin.goto("/intern/postfach/"); const t = await admin.locator("details, tr, li, article").filter({ hasText: mail }).filter({ hasText: betreff }).first().textContent(); return t!.match(/http:\/\/localhost:3100\/\S+?\/(?=\s|$|[A-ZBb]itte)/)![0]; };
  let geheim = "", projektA = "";
  const kunde = async (p: Page, firma: string, mail: string) => {
    await anfrage(p, { angebot: "Vorhandene Website verbessern", firma, mail, domain: "test.example" });
    await p.getByRole("checkbox").check(); await absenden(p).click(); await p.waitForURL(/danke/);
    await admin.goto("/intern/anfragen/"); await admin.getByRole("row").filter({ hasText: firma }).getByRole("link").first().click();
    await admin.getByRole("button", { name: /Entwurf|anlegen/i }).first().click();
    await admin.getByRole("button", { name: "Prüfung abgeschlossen, senden" }).click();
    await expect(admin.getByText(/Testpostfach/).first()).toBeVisible();
    await p.goto((await admin.getByRole("link", { name: "Kundenansicht" }).getAttribute("href"))!);
    await expect(p.locator("main")).toContainText("499");
    await p.getByRole("button", { name: "Angebot verbindlich annehmen" }).click();
    await expect(p.getByText("Bitte bestätigen Sie Umfang und Preis.")).toBeVisible();
    await p.getByRole("checkbox").check();
    expect(await axe(p)).toEqual([]);
    await p.getByRole("button", { name: "Angebot verbindlich annehmen" }).click();
    await expect(p.getByText("Angebot angenommen")).toBeVisible();
    await admin.reload(); await admin.getByRole("link", { name: "Zum Projekt" }).click(); await admin.waitForURL(/projekte\/[0-9a-f-]{36}/);
    await admin.getByRole("button", { name: "Einladung senden" }).click();
    await expect(admin.getByText(/Einladung liegt im Testpostfach/)).toBeVisible();
    const id = admin.url().match(/[0-9a-f-]{36}/)![0];
    await konto(p, await post(/Zugang/, mail), "Alex Beispiel");
    await p.waitForURL(/portal/);
    return id;
  };
  test.beforeAll(async ({ browser }) => { admin = await neu(browser, "203.0.113.1"); a = await neu(browser, "203.0.113.2"); b = await neu(browser, "203.0.113.3"); });

  test("Administrator richtet Konto und zweiten Faktor ein", async () => {
    await konto(admin, fs.readFileSync("test-results/admin-link.txt", "utf8"), "Testadmin");
    await admin.waitForURL("**/sicherheit/");
    await admin.goto("/intern/"); await expect(admin).toHaveURL(/sicherheit/);
    await admin.getByLabel("Passwort zur Bestätigung").fill("Nur-fuer-Tests-2026"); await admin.locator("form button").last().click();
    geheim = (await admin.getByTestId("secret").textContent())!;
    await admin.getByLabel(/Aktueller Code/).fill(totp(geheim)); await admin.getByRole("button", { name: /Bestätigen/ }).click();
    await admin.waitForURL("**/intern/");
    expect(await axe(admin)).toEqual([]);
  });
  test("Abmelden, falscher Code, richtiger Code", async () => {
    await admin.getByRole("button", { name: "Abmelden" }).click(); await admin.waitForURL("**/anmelden/");
    await admin.goto("/intern/"); await expect(admin).toHaveURL(/anmelden/);
    await admin.getByLabel("E-Mail-Adresse").fill("admin@fmgr.example"); await admin.getByLabel("Passwort").fill("falsch-falsch-falsch"); await admin.getByRole("button", { name: "Anmelden" }).click();
    await expect(admin.getByText("stimmen nicht")).toBeVisible();
    await admin.getByLabel("Passwort").fill("Nur-fuer-Tests-2026"); await admin.getByRole("button", { name: "Anmelden" }).click();
    await admin.getByLabel(/Code aus Ihrer/).fill("000000"); await admin.getByRole("button", { name: "Code bestätigen" }).click();
    await expect(admin.getByText("Der Code stimmt nicht")).toBeVisible();
    await admin.getByLabel(/Code aus Ihrer/).fill(totp(geheim)); await admin.getByRole("button", { name: "Code bestätigen" }).click();
    await admin.waitForURL("**/intern/");
  });
  test("Zwei Kunden nehmen an und sehen nur ihr eigenes Projekt", async () => {
    test.setTimeout(90_000);
    projektA = await kunde(a, "Testdach Zwei", "zwei@test.example");
    const projektB = await kunde(b, "Testbad Drei", "drei@test.example");
    await a.goto(`/portal/${projektA}/`); await expect(a.locator("h1")).toBeVisible();
    expect(await axe(a)).toEqual([]);
    expect((await b.goto(`/portal/${projektA}/`))!.status()).toBe(404);
    expect((await a.goto(`/portal/${projektB}/`))!.status()).toBe(404);
    expect((await b.goto("/intern/"))!.status()).toBe(404);
  });
  test("Interne Seiten sind bedienbar und fehlerfrei", async () => {
    test.setTimeout(90_000);
    for (const x of ["/intern/", "/intern/anfragen/", "/intern/projekte/", `/intern/projekte/${projektA}/`, "/intern/kalkulator/", "/intern/redaktion/", "/intern/postfach/", "/intern/einstellungen/"]) {
      expect((await admin.goto(x))!.status(), x).toBe(200);
      expect(await axe(admin), x).toEqual([]);
    }
  });
});
