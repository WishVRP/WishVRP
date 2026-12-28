// Planer im Fenster: Feier selbst gestalten, Designanfrage mit Bildern, Bedienung per Tastatur, Anzeige im Dashboard.
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT ?? 'playwright');
const B = process.env.BASIS ?? 'http://localhost:8000', O = process.env.BILDER;
const b = await chromium.launch(); let fehler = 0;
const pruefe = (n, ok) => { console.log(ok ? 'ok    ' : 'FEHLER', n); if (!ok) fehler++; };
const fenster = async (breite, hoehe) => { const c = await b.newContext({ baseURL: B, viewport: { width: breite, height: hoehe }, locale: 'de-DE' }), p = await c.newPage(); p.setDefaultTimeout(8000); p.on('console', (m) => m.type() === 'error' && pruefe('Konsole: ' + m.text().slice(0, 160), false)); p.on('pageerror', (e) => pruefe('Skript: ' + e.message, false)); return p; };
const bild = async (p, n) => { if (O) { await p.waitForTimeout(400); await p.screenshot({ path: `${O}/${n}.png` }); } };
const foto = await (await fenster(800, 600)).evaluate(async () => { const c = document.createElement('canvas'); c.width = 1200; c.height = 800; const x = c.getContext('2d'); x.fillStyle = '#b8743f'; x.fillRect(0, 0, 1200, 800); x.fillStyle = '#fff'; x.fillRect(300, 200, 400, 300); return c.toDataURL('image/jpeg', .8).split(',')[1]; });
const datei = (name) => ({ name, mimeType: 'image/jpeg', buffer: Buffer.concat([Buffer.from(foto, 'base64')]) });
try {
    {
        const p = await fenster(1280, 860); await p.goto('/eventvault/');
        await p.locator('.anlasswahl [data-anlass=geburtstag]').click(); const f = p.locator('dialog.fenster'); await f.waitFor();
        pruefe('Anlass von der Seite übernommen', await f.locator('[data-stand]').textContent() === 'Schritt 2 von 7: Eckdaten');
        await f.locator('[data-weiter]').click(); pruefe('Fehlender Name wird freundlich gemeldet', (await f.locator('[data-fehler]').textContent()).startsWith('Hier fehlt noch etwas'));
        await bild(p, 'p2');
        await f.locator('[data-gehe="0"]').click(); await bild(p, 'p1'); await f.locator('.kachel', { hasText: 'Hochzeit' }).first().click();
        await p.waitForFunction(() => document.querySelector('[data-stand]').textContent.startsWith('Schritt 2'));
        await f.locator('[name=titel]').fill('Mira & Ole'); await f.locator('[name=datum]').fill('2027-06-12'); await f.locator('[name=gaeste]').fill('80'); await f.locator('[name=ort]').fill('Alte Mühle'); await p.keyboard.press('Enter');
        pruefe('Vorschlag passt zum Anlass', await f.locator('[value=tischplan]').isChecked() && (await f.locator('[data-paket]').textContent()).includes('Deluxe')); await bild(p, 'p3');
        await f.locator('[data-weiter]').click(); await f.locator('.palette', { hasText: 'Salbei' }).click(); await p.waitForTimeout(400);
        pruefe('Farbwahl in der Vorschau', await f.locator('[data-probe]').evaluate((e) => getComputedStyle(e).backgroundColor) === 'rgb(241, 243, 233)'); await bild(p, 'p4');
        // Fenster schließen und wieder öffnen: alles noch da
        await p.keyboard.press('Escape'); await p.locator('.held [data-planer]').click(); pruefe('Nach Schließen bleibt alles erhalten', await f.locator('[name=titel]').inputValue() === 'Mira & Ole');
        await p.reload(); await p.locator('.held [data-planer]').click(); await f.waitFor(); pruefe('Auch nach Neuladen', await f.locator('[name=titel]').inputValue() === 'Mira & Ole' && await f.locator('[name=papier]').inputValue() === '#f1f3e9');
        for (let i = 0; i < 4; i++) await f.locator('[data-weiter]').click();
        await f.locator('[data-fotos]').setInputFiles([datei('eins.jpg')]); await f.locator('[data-weiter]').click(); await bild(p, 'p6'); await f.locator('[data-weiter]').click();
        await f.locator('[data-senden]').click(); await p.waitForURL('**/editor/**', { timeout: 30000 });
        pruefe('Baukasten öffnet mit den Angaben', (await p.content()).includes('Mira') && /f1f3e9/i.test(await p.content())); await bild(p, 'p8');
    }
    {
        const p = await fenster(390, 780); await p.goto('/eventvault/'); await p.locator('.wege [data-weg=design]').click(); const f = p.locator('dialog.fenster'); await f.waitFor(); await bild(p, 'h1');
        await f.locator('.kachel', { hasText: 'Firmenfest' }).click(); await p.waitForFunction(() => document.querySelector('[data-stand]').textContent.startsWith('Schritt 2')); await bild(p, 'h2');
        await f.locator('[name=titel]').fill('Sommerfest Tischlerei'); for (let i = 0; i < 2; i++) { await f.locator('[data-weiter]').click(); await bild(p, 'h' + (3 + i)); }
        await f.locator('[data-weiter]').click();
        await f.locator('[data-fotos]').setInputFiles([datei('halle.jpg'), datei('team.jpg')]); await f.locator('.fotoliste li:nth-child(2) [data-titel]').click(); await f.locator('[name=wuensche]').fill('Bitte in unseren Hausfarben'); await bild(p, 'h5');
        await f.locator('[data-weiter]').click(); pruefe('Design-Service ist vorgewählt', await f.locator('[value=design]').isChecked()); await f.locator('[data-weiter]').click();
        await f.locator('[data-senden]').click(); pruefe('Ohne Kontakt keine Anfrage', (await f.locator('[data-fehler]').textContent()).includes('Dein Name'));
        await f.locator('[name=name]').fill('Kim Beispiel'); await f.locator('[name=email]').fill('kim@example.test'); await bild(p, 'h7'); await f.locator('[data-senden]').click();
        await p.waitForURL('**/anfrage/**', { timeout: 30000 }); pruefe('Bestätigung der Designanfrage', await p.getByRole('heading', { name: 'Eure Designanfrage ist bei uns' }).isVisible()); await bild(p, 'h8');
    }
    {
        const p = await fenster(1280, 860); await p.goto('/evermemory/'); const link = p.locator('.held [data-planer]'); await link.focus(); await p.keyboard.press('Enter'); const f = p.locator('dialog.fenster'); await f.waitFor();
        await p.keyboard.press('Tab'); await p.keyboard.press('Space'); await p.keyboard.press('Enter'); await f.locator('[name=titel]').waitFor(); await f.locator('[name=titel]').fill('Ruth'); await p.keyboard.press('Enter'); await f.locator('[value=lebensgeschichte]').waitFor(); await p.keyboard.press('Escape');
        pruefe('Tastatur: öffnen, wählen, weiter, schließen', !await f.isVisible() && await link.evaluate((e) => e === document.activeElement));
        await p.locator('#kontakt').scrollIntoViewIfNeeded(); await p.locator('.kontakt [name=name]').fill('Eva'); await p.locator('.kontakt [name=telefon]').fill('0123 456'); await p.locator('.kontakt form button').click(); await p.waitForURL('**/anfrage/**');
        pruefe('Rückrufbitte kommt an', await p.getByRole('heading', { name: 'Wir rufen Sie zurück' }).isVisible());
        await p.goto('/'); await p.waitForTimeout(700); await p.mouse.move(200, 400); await p.waitForTimeout(1100);
        pruefe('Startseite: linke Hälfte wächst', await p.locator('.falz').evaluate((e) => Math.round(e.getBoundingClientRect().left / innerWidth * 100)) === 73);
        pruefe('Startseite scrollt nicht', await p.evaluate(() => document.documentElement.scrollHeight <= innerHeight));
        pruefe('Knopf wird beim Überfahren golden', await p.locator('.links .los').evaluate((e) => getComputedStyle(e).backgroundColor) === 'rgb(248, 204, 105)');
        await p.locator('.wahlmenue summary').click(); pruefe('Menü der Startseite öffnet', await p.locator('.wahlmenue nav').getByRole('link', { name: 'Kontakt' }).isVisible()); await p.keyboard.press('Escape'); pruefe('Esc schließt das Menü', !await p.locator('.wahlmenue nav').isVisible());
        await p.mouse.click(300, 300); await p.waitForURL('**/eventvault/'); pruefe('Klick auf die Hälfte führt zum Bereich', true);
    }
} catch (e) { pruefe('Abbruch: ' + e.message.slice(0, 400), false); }
await b.close(); console.log(fehler ? `${fehler} Fehler` : 'BESTANDEN'); process.exit(fehler ? 1 : 0);
