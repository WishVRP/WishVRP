// Pflichtablauf Paar: Entwurf ohne Konto → Konto → anderes Gerät → Testkauf → Veröffentlichung → QR → Gäste → Moderation → Export
import { anmelden, foto, geraet, laden, lauf, ok, ordner, qrAusPdf, teil } from './hilfe.mjs';
import { execFileSync } from 'node:child_process';
await lauf(async () => {
    const mail = `paar-${Date.now()}@example.test`, pw = 'einlangespasswort', A = await geraet(); let editor, id, kurz;
    await teil('Entwurf ohne Konto', async () => {
        await A.goto('/gestalten/eventvault'); await A.getByLabel('Name der Feier').fill('Mira & Ole'); await A.getByLabel('Datum (falls schon bekannt)').fill('2027-06-12');
        await A.locator('input[name=vorlage]').nth(1).check({ force: true }); await A.getByRole('button', { name: 'Weiter zum Editor' }).click(); await A.waitForURL('**/editor/**'); editor = new URL(A.url()).pathname; id = editor.split('/')[2];
    });
    await teil('Bearbeiten, rückgängig, automatisch sichern', async () => {
        const titel = A.locator('#panel input').first(); await titel.fill('Mira & Ole heiraten'); await A.locator('#stand', { hasText: /^Gespeichert$/ }).waitFor();
        await A.frameLocator('#rahmen').getByText('Mira & Ole heiraten').first().waitFor();
        await A.waitForTimeout(700); await A.locator('#zurueck').click(); ok(await A.locator('#panel input').first().inputValue() === 'Mira & Ole', 'Rückgängig stellt den Titel her'); await A.locator('#vor').click();
        await A.locator('#panel input[type=file]').first().setInputFiles(foto('titel.jpg', 'olive')); await A.locator('#panel .medien button[aria-pressed=true]').first().waitFor({ timeout: 30000 });
        await A.locator('.greif').first().click(); await A.locator('.sektionsinhalt textarea').first().fill('Wir freuen uns auf einen langen Abend am See.');
        await A.locator('#stand', { hasText: /^Gespeichert$/ }).waitFor();
    });
    await teil('Konto anlegen', async () => {
        await A.getByRole('link', { name: 'Sichern' }).click(); await A.getByLabel('Name', { exact: true }).fill('Mira Test'); await A.getByLabel('E-Mail').fill(mail); await A.getByLabel('Passwort', { exact: true }).fill(pw); await A.getByLabel('Passwort wiederholen').fill(pw); await A.getByRole('button', { name: 'Konto anlegen' }).click(); await A.waitForURL((u) => !u.pathname.includes('registrieren'));
    });
    const B = await geraet(390, 844);
    await teil('Auf dem Handy fortsetzen und Konflikt erkennen', async () => {
        await anmelden(B, mail, pw); await A.goto(editor); await B.goto(editor); ok(await B.locator('#panel input').first().inputValue() === 'Mira & Ole heiraten', 'Entwurf auf zweitem Gerät');
        await B.locator('#panel input').nth(1).fill('Ein Sommertag am See'); await B.locator('#stand', { hasText: /^Gespeichert$/ }).waitFor();
        await A.locator('#panel input').nth(3).fill('Seehof'); await A.locator('#konflikt').waitFor(); await A.locator('#k-andere').click(); ok(await A.locator('#panel input').nth(1).inputValue() === 'Ein Sommertag am See', 'andere Fassung geladen');
        await A.locator('#stand', { hasText: /^Gespeichert$/ }).waitFor();
    });
    await teil('Testkauf Deluxe, erst nach Zahlung freigeschaltet', async () => {
        await A.goto(`/projekt/${id}/freigabe`); await A.getByRole('link', { name: 'Paket wählen' }).click(); await A.locator('input[value=ev-deluxe]').check(); await A.getByRole('button', { name: 'Preis berechnen' }).click(); await A.locator('.summe', { hasText: '129,99' }).waitFor();
        await A.getByLabel('Straße und Hausnummer').fill('Testweg 1'); await A.getByLabel('PLZ').fill('12345'); await A.getByLabel('Ort', { exact: true }).fill('Teststadt'); await A.locator('input[name=agb]').check(); await A.locator('input[name=sofort]').check(); await A.getByRole('button', { name: /Zahlungspflichtig bestellen/ }).click(); await A.waitForURL('**/testzahlung/**');
        await B.goto(`/projekt/${id}/freigabe`); ok(await B.getByRole('link', { name: 'Paket wählen' }).count() === 1, 'vor Zahlung gesperrt');
        await A.getByRole('button', { name: 'Zahlung bestätigen' }).click(); await A.waitForURL('**/zahlung/ergebnis/**');
    });
    await teil('Veröffentlichen, Tische, Tischkarten-PDF', async () => {
        await A.goto(`/projekt/${id}/freigabe`); await A.locator('input[value=link]').check(); await A.locator('input[name=geprueft]').check(); await A.getByRole('button', { name: 'Jetzt veröffentlichen' }).click(); await A.getByText('Die Seite ist veröffentlicht.').waitFor();
        await A.goto(`/projekt/${id}/tische`); const f = A.locator('form').filter({ has: A.locator('[name=name]') }).first(); await f.locator('[name=name]').fill('Tisch Birke'); await f.getByRole('button').first().click(); await A.waitForLoadState();
        await A.goto(`/projekt/${id}/spiel`); await A.getByRole('button', { name: 'Set übernehmen' }).click(); await A.waitForLoadState();
        await A.goto(`/projekt/${id}/qr`); await A.getByRole('button', { name: /Codes für 1 Tisch/ }).click(); const pdf = await laden(A, () => A.getByRole('link', { name: 'Tischkarten als PDF' }).click(), 'karten.pdf');
        const codes = qrAusPdf(pdf); ok(codes.length === 1 && /\/q\/[a-z0-9]+$/i.test(codes[0]), `Code aus PDF lesbar (${codes})`); kurz = codes[0];
    });
    const gaeste = [await geraet(390, 844), await geraet(360, 740)];
    await teil('Zwei Gäste öffnen den Tischcode, ziehen Aufgaben und reichen Bilder ein', async () => {
        // Aufgaben sind zufällig. Genug Joker, damit beide sicher eine Kameraaufgabe bekommen.
        await A.goto(`/projekt/${id}/spiel`); await A.locator('[name=jokers]').fill('12'); await Promise.all([A.waitForNavigation(), A.locator('form:has([name=jokers]) button:not([name])').first().click()]); ok(await A.locator('[name=jokers]').inputValue() === '12', 'Joker gespeichert');
        await Promise.all(gaeste.map(async (g, i) => {
            await g.goto(kurz); await g.getByLabel('Name oder Spitzname').fill(['Ada', 'Bo'][i]); await g.getByRole('button', { name: 'Loslegen' }).click();
            await g.getByRole('button', { name: 'Aufgabe ziehen' }).click(); await g.locator('article.aufgabe').waitFor();
            const form = g.locator('form[data-einreichung]'); await form.waitFor();
            for (let n = 0; n < 12 && !(await form.locator('[data-datei]').count()); n++) { const alt = await form.getAttribute('action'); await g.locator('form[action$="/ueberspringen"] button').click(); await g.waitForFunction((x) => document.readyState === 'complete' && ![null, undefined, x].includes(document.querySelector('form[data-einreichung]')?.getAttribute('action')), alt); }
            await g.locator('form[data-einreichung] [data-datei]').setInputFiles(foto(`gast${i}.jpg`, ['coral', 'teal'][i])); await g.locator('form[data-einreichung] input[value="1"]').check(); await g.getByRole('button', { name: 'Einreichen' }).click(); await g.getByText('wird geprüft').waitFor({ timeout: 30000 });
        }));
    });
    await teil('Moderation: eine Freigabe, eine Ablehnung', async () => {
        for (let i = 0; i < 20; i++) { await A.goto(`/projekt/${id}/moderation`); if (await A.locator('button[value=approved]:not([disabled])').count() >= 2) break; await A.waitForTimeout(500); }
        await A.locator('li', { hasText: 'Ada' }).locator('button[value=approved]').click(); await A.waitForLoadState();
        const bo = A.locator('ul.mod li', { hasText: 'Bo' }).first(); await bo.locator('summary').click(); await bo.locator('[name=grund]').fill('Bitte noch einmal bei Licht'); await bo.locator('button[value=rejected]').click(); await A.waitForLoadState();
        const basis = new URL(gaeste[0].url()).pathname.replace('/mitmachen', '');
        await gaeste[1].reload(); await gaeste[1].getByText('Bitte noch einmal bei Licht').waitFor();
        await gaeste[0].goto(basis + '/galerie'); ok(await gaeste[0].locator('main img').count() === 1, 'genau ein freigegebenes Bild in der Galerie');
        const wand = await geraet(1920, 1080); await wand.goto(basis + '/wand'); await wand.locator('img[src*="/m/"]').first().waitFor();
        await gaeste[0].goto(basis + '/rangliste'); const ersteZeile = await gaeste[0].locator('[data-rangliste] li').first().innerText(); ok(/Ada/.test(ersteZeile) && !/\b0\b/.test(ersteZeile), `Ada führt (${ersteZeile})`);
        await A.reload(); const e = A.locator('li', { hasText: 'Ada' }).filter({ has: A.locator('button[value=revoked]') }); await e.locator('[name=grund]').fill('Versehentlich'); await e.locator('button[value=revoked]').click(); await A.waitForLoadState();
        await gaeste[0].reload(); ok(/0/.test(await gaeste[0].locator('[data-rangliste] li').first().innerText()), 'Punkte zurückgenommen');
    });
    await teil('Fremder ohne Freigabe kommt nicht hinein', async () => { const F = await geraet(); for (const p of [`/projekt/${id}`, editor, `/projekt/${id}/moderation`]) { const r = await F.goto(p); ok(r.status() === 404 || F.url().includes('anmelden'), `${p} gesperrt (${r.status()})`); } });
    await teil('ZIP-Export', async () => {
        await A.goto(`/projekt/${id}`); await A.locator('form[action$="/export"] button').first().click(); const l = A.locator(`a[href*="/projekt/${id}/export/"]`).first();
        for (let i = 0; i < 30 && !(await l.count()); i++) { await A.waitForTimeout(700); await A.goto(`/projekt/${id}`); }
        const zip = await laden(A, () => l.click(), 'export.zip'); const inhalt = execFileSync('unzip', ['-l', zip]).toString(); ok(/LIESMICH/.test(inhalt) && /\.jpg/.test(inhalt), 'Export enthält Bilder');
    });
});
