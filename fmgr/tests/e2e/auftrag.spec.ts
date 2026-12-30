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
const absenden = (p: Page) => p.getByRole("button", { name: "Unverbindliches Angebot anfordern" });

test("Neuprojekt ohne Domain, fehlende Einwilligung, doppelter Klick", async ({ page }) => {
  await anfrage(page, { angebot: "Onepager", firma: "Testdach Eins", mail: "eins@test.example" });
  await absenden(page).click();
  await expect(page.locator("#e-privacy")).toBeVisible();
  await page.getByRole("checkbox").check();
  await absenden(page).dblclick();
  await page.waitForURL(/danke\/\?nr=/);
  await expect(page.locator("h1")).toBeVisible(); await expect(page).toHaveTitle(/FMGR/);
  expect(await axe(page)).toEqual([]);
});
test("Pflichtfelder: bestehende Website braucht eine Adresse", async ({ page }) => {
  await page.goto("/projektanfrage/?leistung=seo");
  await page.locator("fieldset").getByText("SEO & GEO Komplettoptimierung", { exact: true }).click(); await weiter(page); await weiter(page);
  await expect(page.getByLabel("Adresse der Website")).toBeFocused();
  await expect(page.getByLabel("Adresse der Website")).toHaveAttribute("aria-invalid", "true");
});
test("Anfrage funktioniert auch ohne JavaScript", async ({ browser }) => {
  const c = await browser.newContext({ javaScriptEnabled: false, baseURL: "http://localhost:3100", extraHTTPHeaders: { "x-forwarded-for": "203.0.113.9" } }), p = await c.newPage();
  await p.goto("/projektanfrage/");
  await p.locator('input[name=offer][value=seo]').check();
  await p.locator("[name=domain]").fill("ohnejs.example"); await p.locator("[name=service]").fill("Reinigung"); await p.locator("[name=company]").fill("Ohne JS"); await p.locator("[name=name]").fill("Alex Beispiel"); await p.locator("[name=email]").fill("ohnejs@test.example"); await p.locator("[name=privacy]").check();
  await p.getByRole("button", { name: "Unverbindliches Angebot anfordern" }).click();
  await expect(p).toHaveURL(/danke/);
  await c.close();
});

test.describe.serial("Vom Angebot bis zum Kundenbereich", () => {
  let admin: Page, a: Page, b: Page;
  const neu = async (br: Browser, ip: string) => (await br.newContext({ baseURL: "http://localhost:3100", locale: "de-DE", extraHTTPHeaders: { "x-forwarded-for": ip } })).newPage();
  const konto = async (p: Page, link: string, name: string) => { await p.goto(link); await p.getByLabel("Ihr Name").fill(name); await p.getByLabel("Neues Passwort").fill("Nur-fuer-Tests-2026"); await p.getByRole("button", { name: "Zugang einrichten" }).click(); };
  // Nachrichten entstehen teils erst nach der Antwort, deshalb mit Wiederholung
  const post = async (betreff: RegExp, mail: string) => { let l = ""; await expect(async () => { await admin.goto("/intern/postfach/"); for (const t of await admin.locator("details, tr, li, article").filter({ hasText: mail }).filter({ hasText: betreff }).allTextContents()) { l = t.match(/http:\/\/localhost:3100\/(?:einladung|passwort)\/\S+?\/(?=\s|$|[A-ZBb]itte)/)?.[0] ?? ""; if (l) break; } expect(l).not.toBe(""); }).toPass({ timeout: 10_000 }); return l; };
  let geheim = "", projektA = "";
  const kunde = async (p: Page, firma: string, mail: string, selbst = false) => {
    await anfrage(p, { angebot: "SEO & GEO Komplettoptimierung", firma, mail, domain: "test.example" });
    await p.getByRole("checkbox").check(); await absenden(p).click(); await p.waitForURL(/danke/);
    await admin.goto("/intern/anfragen/"); await admin.getByRole("row").filter({ hasText: firma }).getByRole("link").first().click();
    await admin.getByRole("button", { name: /Entwurf|anlegen/i }).first().click();
    await admin.getByRole("button", { name: "Prüfung abgeschlossen, senden" }).click();
    await expect(admin.getByText(/Testpostfach/).first()).toBeVisible();
    await p.goto((await admin.getByRole("link", { name: "Kundenansicht" }).getAttribute("href"))!);
    await expect(p.locator("main")).toContainText("249");
    await p.getByRole("button", { name: "Angebot verbindlich annehmen" }).click();
    await expect(p.getByText("Bitte bestätigen Sie Umfang und Preis.")).toBeVisible();
    await p.getByRole("checkbox").check();
    expect(await axe(p)).toEqual([]);
    await p.getByRole("button", { name: "Angebot verbindlich annehmen" }).click();
    await expect(p.getByText("Angebot angenommen")).toBeVisible();
    await admin.reload(); await admin.getByRole("link", { name: "Zum Projekt" }).click(); await admin.waitForURL(/projekte\/[0-9a-f-]{36}/);
    if (selbst) { // Kunde richtet den Zugang ohne Zutun des Administrators ein
      await p.goto("/anmelden/"); await p.getByRole("link", { name: "Zugang einrichten" }).click(); await p.waitForURL("**/zugang/");
      await p.getByLabel("E-Mail-Adresse").fill(mail); await p.locator("main form button").last().click(); await expect(p.getByRole("status").first()).toBeVisible();
    } else {
      await admin.getByRole("button", { name: "Einladung senden" }).click();
      await expect(admin.getByText(/Einladung liegt im Testpostfach/)).toBeVisible();
    }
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
    const projektB = await kunde(b, "Testbad Drei", "drei@test.example", true);
    await a.goto(`/portal/${projektA}/`); await expect(a.locator("h1")).toBeVisible();
    expect(await axe(a)).toEqual([]);
    expect((await b.goto(`/portal/${projektA}/`))!.status()).toBe(404);
    expect((await a.goto(`/portal/${projektB}/`))!.status()).toBe(404);
    expect((await b.goto("/intern/"))!.status()).toBe(404);
  });
  test("Projekt: Datei hochladen, Freigabe, Übergabe, Support bis zur Bestätigung", async () => {
    test.setTimeout(120_000);
    // Kunde lädt eine Datei hoch, ein Skript wird abgewiesen, fremde Dateien bleiben verschlossen
    await a.goto(`/portal/${projektA}/`);
    await a.locator("input[type=file]").setInputFiles({ name: "texte.txt", mimeType: "text/plain", buffer: Buffer.from("Dachreparatur, Dachfenster, Notdienst") });
    await a.getByRole("button", { name: "Hochladen" }).click();
    const datei = a.locator('a[href^="/portal/dokument/"]', { hasText: "texte.txt" }); await expect(datei).toBeVisible();
    const weg = (await datei.getAttribute("href"))!;
    expect((await a.request.get(weg)).status()).toBe(200);
    expect((await b.request.get(weg)).status()).toBe(404);
    await a.locator("input[type=file]").evaluate((e) => e.removeAttribute("accept"));
    await a.locator("input[type=file]").setInputFiles({ name: "boese.html", mimeType: "text/html", buffer: Buffer.from("<script>alert(1)</script>") });
    await a.getByRole("button", { name: "Hochladen" }).click();
    await expect(a.locator(".meldung.fehler")).toBeVisible();
    await expect(a.locator("main")).not.toContainText("boese.html");
    // Kundenfreigabe braucht einen Vorschaulink
    const adresse = `/intern/projekte/${projektA}/`, status = async (x: string, link?: string) => { await admin.goto(adresse); await admin.locator("select[name=status]").first().selectOption(x); if (link) await admin.locator("[name=vorschau]").fill(link); await admin.locator("form", { has: admin.locator("select[name=status]") }).first().getByRole("button").click(); await admin.waitForURL(/[?]/); };
    await status("kundenfreigabe"); await expect(admin.locator(".meldung.fehler")).toContainText("Vorschaulink");
    await status("kundenfreigabe", "https://vorschau.example/dach/"); await expect(admin.locator(".meldung.fehler")).toHaveCount(0);
    await a.goto(`/portal/${projektA}/`); await expect(a.getByRole("link", { name: /Vorschau öffnen/ })).toHaveAttribute("href", "https://vorschau.example/dach/");
    await a.getByLabel("Änderungswünsche, bitte gesammelt").fill("Telefonnummer bitte größer."); await a.getByRole("button", { name: "Änderungswünsche senden" }).click();
    await expect(a.locator("main")).toContainText("Korrekturphase");
    await status("abgeschlossen");
    // Support: erst nach der Übergabe, Preis vom Server, Beginn erst mit Bestätigung
    await a.goto(`/portal/${projektA}/`); await a.getByText("Support buchen", { exact: true }).click();
    await a.locator("select[name=months]").selectOption("6"); await expect(a.locator("select[name=months] option:checked")).toContainText("165,30");
    await a.locator("form", { has: a.locator("select[name=months]") }).getByRole("button").click();
    await expect(a.getByText("Ihre Buchungsanfrage ist angekommen")).toBeVisible();
    await admin.goto("/intern/support/"); const v = admin.locator("article.vorgang").filter({ hasText: "165,30" }).first();
    const bestaetigen = () => v.getByRole("button", { name: "Bestätigen und Kunden informieren" }).click(), fremd = v.locator("select[name=customer]"), eigen = await fremd.inputValue();
    await fremd.selectOption({ label: await fremd.locator("option", { hasText: "Testbad Drei" }).innerText() }); await bestaetigen();
    await expect(admin.locator(".meldung.fehler")).toContainText("gehört zu einem anderen Kunden");
    await fremd.selectOption(eigen); await bestaetigen();
    await expect(admin.getByText("Support bestätigt.")).toBeVisible();
    await a.goto(`/portal/${projektA}/`); await expect(a.locator("main")).toContainText("20 von 20 Minuten");
    const melde = async (art: string, betreff: string) => { await a.getByText("Aufgabe oder Mangel melden").click(); const f = a.locator("form", { has: a.locator("[name=betreff]") }); await f.locator("select[name=art]").selectOption(art); await f.locator("[name=betreff]").fill(betreff); await f.locator("[name=text]").fill("Bitte ansehen."); await f.getByRole("button").click(); await expect(a.locator("main")).toContainText(betreff); };
    await melde("support", "Öffnungszeiten ändern"); await melde("mangel", "Menü klemmt");
    await expect(a.locator("li").filter({ hasText: "Menü klemmt" })).toContainText("kostenlos");
    await admin.goto("/intern/support/"); const auf = admin.locator("article.vorgang").filter({ hasText: "Öffnungszeiten ändern" });
    await expect(admin.locator("article.vorgang").filter({ hasText: "Menü klemmt" }).locator("[name=minutes]")).toHaveCount(0);
    await auf.locator("[name=minutes]").first().fill("25"); await auf.getByRole("button", { name: "Zeit buchen" }).click(); await expect(admin.locator(".meldung.fehler")).toContainText("20 Minuten frei");
    await auf.locator("[name=minutes]").first().fill("12"); await auf.getByRole("button", { name: "Zeit buchen" }).click(); await expect(admin.locator(".meldung.fehler")).toHaveCount(0);
    await a.goto(`/portal/${projektA}/`); await expect(a.locator("main")).toContainText("8 von 20 Minuten");
    expect(await axe(a)).toEqual([]);
  });
  test("PDF, Kundenakte, Auswertung und Archiv", async () => {
    await admin.goto(`/intern/projekte/${projektA}/`);
    const pdf = await admin.request.get((await a.request.get(`/portal/${projektA}/`).then((r) => r.text())).match(/\/angebot\/[^"]+pdf\//)![0].replace(/&amp;/g, "&"));
    expect(pdf.headers()["content-type"]).toContain("application/pdf"); expect((await pdf.body()).subarray(0, 5).toString()).toBe("%PDF-");
    await admin.getByText("Zeit erfassen", { exact: true }).click(); await admin.locator("form", { has: admin.locator("select[name=kind] option[value=aktiv]") }).locator("[name=minutes]").fill("60"); await admin.getByRole("button", { name: "Zeit speichern" }).click();
    await expect(admin.getByRole("row", { name: /Umsatz je aktiver Stunde/ })).toContainText("€");
    await admin.goto("/intern/kunden/"); await admin.getByRole("row", { name: /Testdach Zwei/ }).getByRole("link").first().click(); await expect(admin.locator("main")).toContainText(/KD-\d+/); await expect(admin.locator("main")).toContainText(/SU-\d+/);
    expect(await axe(admin)).toEqual([]);
    await admin.goto("/intern/auswertung/"); await expect(admin.locator("main")).toContainText("498");
  });
  test("Inhalte: Preis, Frage und Beitrag ändern sich auf der Website", async ({ page }) => {
    test.setTimeout(120_000);
    const karte = admin.locator("section, article, div").filter({ has: admin.locator("input[name=key][value=premium]") }).last();
    await admin.goto("/intern/inhalte/?b=leistungen");
    await karte.locator("xpath=ancestor-or-self::*[self::details][1]").evaluate((e) => ((e as HTMLDetailsElement).open = true)).catch(async () => { for (const s of await admin.locator("details.klapp > summary").all()) await s.click(); });
    const f = admin.locator("form", { has: admin.locator("input[name=key][value=premium]") }).first();
    await f.locator("[name=preis]").fill("950"); await f.getByRole("button", { name: "Speichern" }).click();
    await expect(admin.locator(".meldung").first()).toBeVisible();
    await page.goto("/preise/"); await expect(page.locator("main")).toContainText("950 €"); await expect(page.locator("main")).not.toContainText("899");
    await page.goto("/premium-website/").catch(() => null);
    await admin.goto("/intern/inhalte/?b=leistungen"); await admin.getByText("Vorgaben wiederherstellen").click(); await admin.getByLabel("Meine Änderungen in diesem Bereich verwerfen").check(); await admin.getByRole("button", { name: "Zurücksetzen" }).click();
    await expect(admin.locator(".meldung").first()).toBeVisible();
    await page.goto("/preise/"); await expect(page.locator("main")).toContainText("899 €");
    await admin.goto("/intern/inhalte/?b=faq"); await admin.getByText("Anlegen", { exact: true }).click();
    const n = admin.locator("form", { has: admin.locator("input[name=id][value='']") }).first();
    await n.locator("[name=frage]").fill("Ist das eine Testfrage?"); await n.locator("[name=antwort]").fill("Ja. Die Optimierung kostet {seo}."); await n.getByRole("button", { name: "Speichern" }).click();
    await expect(admin.locator(".meldung").first()).toBeVisible();
    await page.goto("/faq/"); await page.getByText("Ist das eine Testfrage?").click(); await expect(page.getByText("Die Optimierung kostet 249")).toBeVisible();
  });
  test("Kontaktwege erscheinen erst mit hinterlegten Angaben", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 }); const direkt = page.locator('a[href^="tel:"], a[href*="wa.me"]'); await page.goto("/kontakt/"); await expect(direkt).toHaveCount(0);
    const setze = async (phone: string, whatsapp: string) => { await admin.goto("/intern/inhalte/?b=firma"); const f = admin.locator("form", { has: admin.locator("[name=whatsapp]") }); await f.locator("[name=phone]").fill(phone); await f.locator("[name=whatsapp]").fill(whatsapp); await f.getByRole("button", { name: "Speichern" }).click(); await expect(admin.locator(".meldung").first()).toBeVisible(); };
    await setze("+49 30 23125 000", "030 23125000"); await expect(admin.locator(".meldung").first()).toContainText("Ländervorwahl");
    await setze("+49 30 23125 000", "+49 30 23125 000"); await expect(admin.locator(".meldung").first()).toContainText("gespeichert");
    await page.goto("/kontakt/"); await expect(page.locator('main a[href="tel:+493023125000"]').first()).toBeVisible(); await expect(page.locator('main a[href^="https://wa.me/493023125000"]').first()).toBeVisible(); expect(await axe(page)).toEqual([]);
    await page.goto("/preise/"); await page.mouse.wheel(0, 1600); await expect(page.locator(".leiste").getByRole("link", { name: "Anrufen" })).toBeVisible(); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0); await page.screenshot({ path: "test-results/leiste.png" });
    await setze("", ""); await page.goto("/kontakt/"); await expect(direkt).toHaveCount(0);
  });
  test("Passwort vergessen: neutrale Antwort, einmaliger Link, altes Passwort gilt nicht mehr", async ({ browser }) => {
    const p = await neu(browser, "203.0.113.4"), fordere = async (mail: string) => { await p.goto("/passwort/"); await p.getByLabel("E-Mail-Adresse").fill(mail); await p.locator("main form button").last().click(); await expect(p.getByRole("status").first()).toBeVisible(); return (await p.locator("main").innerText()).replace(mail, ""); };
    const bekannt = await fordere("zwei@test.example"), fremd = await fordere("unbekannt@test.example"); expect(fremd).toBe(bekannt);
    await expect.poll(async () => { await admin.goto("/intern/postfach/"); return admin.locator("main").innerText(); }).toMatch(/Passwort/); await expect(admin.locator("main")).not.toContainText("unbekannt@test.example");
    const link = await post(/Passwort/, "zwei@test.example"); await p.goto(link); expect(await axe(p)).toEqual([]);
    await p.getByLabel("Neues Passwort").fill("Neu-fuer-Tests-2026"); await p.getByLabel("Passwort wiederholen").fill("Anders-Tests-2026"); await p.locator("main form button").last().click(); await expect(p.getByText("stimmen nicht überein")).toBeVisible();
    await p.getByLabel("Neues Passwort").fill("Neu-fuer-Tests-2026"); await p.getByLabel("Passwort wiederholen").fill("Neu-fuer-Tests-2026"); await p.locator("main form button").last().click(); await p.waitForURL(/anmelden/);
    await a.goto(`/portal/${projektA}/`); await expect(a).toHaveURL(/anmelden/); // alte Sitzung beendet
    await a.getByLabel("E-Mail-Adresse").fill("zwei@test.example"); await a.getByLabel("Passwort", { exact: true }).fill("Nur-fuer-Tests-2026"); await a.getByRole("button", { name: "Anmelden" }).click(); await expect(a.locator("[role=alert], .feld-fehler, .hinweis.warnung").first()).toBeVisible();
    await a.getByLabel("Passwort", { exact: true }).fill("Neu-fuer-Tests-2026"); await a.getByRole("button", { name: "Anmelden" }).click(); await a.waitForURL(/portal/);
    await p.goto(link); await p.getByLabel("Neues Passwort").fill("Dritt-fuer-Tests-2026"); await p.getByLabel("Passwort wiederholen").fill("Dritt-fuer-Tests-2026"); await p.locator("main form button").last().click(); await expect(p.getByText(/abgelaufen oder wurde schon genutzt/)).toBeVisible();
    await p.context().close();
  });
  test("Interne Seiten sind bedienbar und fehlerfrei", async () => {
    test.setTimeout(90_000);
    for (const x of ["/intern/", "/intern/anfragen/", "/intern/projekte/", `/intern/projekte/${projektA}/`, "/intern/kalkulator/", "/intern/seiten/", "/intern/redaktion/", "/intern/postfach/", "/intern/kunden/", "/intern/support/", "/intern/auswertung/", ...["leistungen", "faq", "designs", "referenzen", "artikel", "firma", "seo"].map((b) => `/intern/inhalte/?b=${b}`), "/intern/einstellungen/"]) {
      expect((await admin.goto(x))!.status(), x).toBe(200);
      expect(await axe(admin), x).toEqual([]);
    }
  });
});
