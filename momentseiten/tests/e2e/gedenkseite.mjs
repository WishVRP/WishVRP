// Pflichtablauf Familie: Briefing → Testkauf → Verwaltung mit zweitem Faktor → Fassung → Korrektur → Freigabe → Fremdblick → Übergabe → Archiv → Löschung
import { anmelden, foto, geraet, laden, lauf, ok, PASSWORT, qrAusPdf, teil } from './hilfe.mjs';
import { createHmac } from 'node:crypto';
import { execFileSync } from 'node:child_process';
const totp = (geheim) => { const abc = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'; const bits = [...geheim.replace(/\W/g, '').toUpperCase()].map((c) => abc.indexOf(c).toString(2).padStart(5, '0')).join(''); const key = Buffer.from(bits.match(/.{8}/g).map((b) => parseInt(b, 2))), z = Buffer.alloc(8); z.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30000))); const h = createHmac('sha1', key).update(z).digest(), o = h[19] & 15; return String((h.readUInt32BE(o) & 0x7fffffff) % 1e6).padStart(6, '0'); };
async function verwaltung(s, mail) { // richtet die Authenticator-App wie beim ersten Anmelden ein
    execFileSync('php', ['artisan', 'tinker', '--execute', `App\\Models\\User::where('email','${mail}')->first()->forceFill(['app_authentication_secret'=>null,'app_authentication_recovery_codes'=>null])->save();`]);
    await s.goto('/admin/login'); await s.locator('input[type=email]').fill(mail); await s.locator('input[type=password]').fill(PASSWORT); await s.locator('button[type=submit]').click(); await s.waitForURL('**/multi-factor-authentication/set-up');
    await s.getByRole('button', { name: /einrichten|aktivieren|set up/i }).first().click(); const d = s.locator('.fi-modal-window').last(); await d.waitFor(); const geheim = (await d.innerText()).match(/\b[A-Z2-7]{16,}\b/)[0]; await tippe(s, d, totp(geheim));
}
async function tippe(s, d, code) {
    await d.locator('input:visible').first().click(); await s.keyboard.type(code, { delay: 30 }); await d.locator('input[type=password]').fill(PASSWORT); await d.getByRole('button', { name: 'Weiter' }).click();
    const fertig = d.getByRole('button', { name: 'Authenticator-App aktivieren' }); await fertig.waitFor(); await fertig.click(); await fertig.waitFor({ state: 'hidden' }); await s.goto('/admin'); ok(new URL(s.url()).pathname === '/admin', 'zweiter Faktor eingerichtet');
}
await lauf(async () => {
    const mail = `familie-${Date.now()}@example.test`, pw = 'einlangespasswort', F = await geraet(), B = await geraet(1440, 900), D = await geraet(1440, 900); let auftrag, id, nr, kurz, seite, bild;
    await teil('Briefing ohne Konto mit Bildern und Zwischenstand', async () => {
        await F.goto('/evermemory/gestaltungsservice/'); await F.locator('#beginnen [data-weg=design]').click(); const P = F.locator('dialog.fenster'); await P.waitFor(); await P.locator('.kachel', { hasText: 'Für einen Menschen' }).click(); await P.locator('[name=titel]').fill('Edeltraud Weiß'); for (let i = 0; i < 5; i++) await P.locator('[data-weiter]').click();
        await P.locator('[name=name]').fill('Ruth Weiß'); await P.locator('[name=email]').fill(mail); await P.locator('[data-senden]').click(); await F.getByRole('link', { name: 'Jetzt verbindlich beauftragen' }).click(); await F.waitForURL('**/briefing'); auftrag = new URL(F.url()).pathname.split('/')[2];
        await F.getByLabel('Name auf der Seite').fill('Edeltraud Weiß-Hohenstein'); await F.locator('#fw').setInputFiles([foto('eins.jpg', 'gray'), foto('zwei.jpg', 'tan')]); await F.locator('[data-fotos] li').nth(1).waitFor({ timeout: 30000 });
        await F.locator('[data-fotos] li').nth(1).locator('[data-zug=hoch]').click(); await F.locator('[data-fotos] li').first().locator('input[type=radio]').check();
        await F.getByLabel('Lebensgeschichte, Daten, Stichworte').fill('Geboren 1938 in Kiel. Schneiderin, Mutter von drei Kindern.'); await F.getByRole('button', { name: 'Später weitermachen' }).click(); await F.waitForLoadState();
        await F.reload(); ok(await F.getByLabel('Name auf der Seite').inputValue() === 'Edeltraud Weiß-Hohenstein' && await F.locator('[data-fotos] li').count() === 2, 'Zwischenstand bleibt');
    });
    await teil('Absenden, Konto, Testkauf', async () => {
        await F.locator('[name=kontakt]').fill('Ruth Weiß'); await F.locator('[name=email]').fill(mail); await F.locator('[name=rechte]').check(); await F.getByRole('button', { name: 'Weiter zur Bestellung' }).click(); await F.waitForURL('**/anmelden');
        await F.getByRole('link', { name: 'Konto anlegen' }).click(); await F.getByLabel('Name', { exact: true }).fill('Ruth Weiß'); await F.getByLabel('E-Mail').fill(mail); await F.getByLabel('Passwort', { exact: true }).fill(pw); await F.getByLabel('Passwort wiederholen').fill(pw); await F.getByRole('button', { name: 'Konto anlegen' }).click(); await F.waitForURL('**/kasse/**'); id = new URL(F.url()).pathname.split('/')[2];
        await F.locator('.summe', { hasText: '249,99' }).waitFor(); await F.getByLabel('Straße und Hausnummer').fill('Testweg 1'); await F.getByLabel('PLZ').fill('12345'); await F.getByLabel('Ort', { exact: true }).fill('Teststadt'); await F.locator('[name=agb]').check(); await F.locator('[name=sofort]').check(); await F.getByRole('button', { name: /Zahlungspflichtig/ }).click(); await F.waitForURL('**/testzahlung/**'); await F.getByRole('button', { name: 'Zahlung bestätigen' }).click(); await F.waitForURL('**/zahlung/ergebnis/**');
        await F.goto(`/auftrag/${auftrag}`); await F.getByText('Auftrag eingegangen').waitFor();
    });
    await teil('Betrieb weist zu (Pflicht: zweiter Faktor)', async () => {
        await verwaltung(B, 'betrieb@example.test'); await B.goto('/admin/service-orders'); await B.locator('tr', { hasText: auftrag.slice(0, 8) }).getByRole('link', { name: 'Öffnen' }).click(); await B.waitForURL('**/edit'); nr = new URL(B.url()).pathname;
        await B.getByText('Schneiderin, Mutter von drei Kindern').waitFor(); await B.getByRole('button', { name: 'Zuweisen' }).click(); const d = B.locator('.fi-modal-window').last(); await d.locator('select').selectOption({ index: 1 }); const wer = await d.locator('select option').evaluateAll((o) => o.map((x) => [x.value, x.textContent])); await d.locator('select').selectOption(wer.find((w) => /gestalt|design/i.test(w[1]))[0]); await d.getByRole('button', { name: /absenden|bestätigen|senden/i }).click(); await B.getByText(/In Gestaltung/).first().waitFor();
    });
    await teil('Gestaltung bearbeitet und legt Fassung vor', async () => {
        await verwaltung(D, 'designer@example.test'); await D.goto(nr); const url = await D.getByRole('link', { name: 'Im Editor gestalten' }).getAttribute('href'); await D.goto(url); ok(await D.getByRole('link', { name: 'Veröffentlichen' }).count() === 0, 'Gestaltung kann nicht veröffentlichen');
        ok(await D.locator('#panel input').first().inputValue() === 'Edeltraud Weiß-Hohenstein', 'Briefing ist im Entwurf'); await D.locator('#panel input').nth(1).fill('Sie hatte immer Garn in der Tasche'); await D.locator('#stand', { hasText: /^Gespeichert$/ }).waitFor();
        await vorlegen();
    });
    const vorlegen2 = vorlegen;
    async function vorlegen() { await D.goto(nr); await D.getByRole('button', { name: 'Vorschau vorlegen' }).click(); await D.locator('.fi-modal-window').last().getByRole('button', { name: /bestätigen/i }).click(); await D.getByText(/Vorschau liegt zur Prüfung bereit/).first().waitFor(); }
    await teil('Familie korrigiert, Gestaltung liefert zweite Fassung, Familie gibt frei', async () => {
        await F.goto(`/auftrag/${auftrag}`); await F.frameLocator('iframe').getByText('Sie hatte immer Garn in der Tasche').waitFor(); await F.getByLabel('Kommentar').fill('Bitte Geburtsort ergänzen.'); await F.getByRole('button', { name: 'Kommentar speichern' }).click(); await F.getByText('Bitte Geburtsort ergänzen.').waitFor(); await F.getByRole('button', { name: 'Korrekturrunde absenden' }).click(); await F.getByText('Änderungswünsche in Arbeit').waitFor();
        await D.goto(nr); await D.getByText('Bitte Geburtsort ergänzen.').first().waitFor(); await D.goto(`/editor/${id}`); await D.locator('#panel input').nth(3).fill('Kiel'); await D.locator('#stand', { hasText: /^Gespeichert$/ }).waitFor(); await vorlegen2();
        await F.goto(`/auftrag/${auftrag}`); ok(await F.getByRole('button', { name: 'Korrekturrunde absenden' }).count() === 0, 'Korrekturrunden aufgebraucht'); await F.getByLabel('Wer darf die Seite sehen?').selectOption('link'); await F.getByRole('button', { name: /freigeben und veröffentlichen/ }).click(); await F.getByText('Freigegeben und veröffentlicht.').waitFor();
        const r = await D.goto(`/editor/${id}`); ok(r.status() === 404, 'Gestaltung verliert Zugriff nach Freigabe');
    });
    const X = await geraet(390, 844);
    await teil('Fremde über Trauerkarten-QR, Medienlinks, privat schalten', async () => {
        await F.goto(`/projekt/${id}/qr`); kurz = qrAusPdf(await laden(F, () => F.getByRole('link', { name: 'Trauerkarte' }).first().click(), 'trauer.pdf'))[0];
        await X.goto(kurz); await X.getByRole('heading', { name: 'Edeltraud Weiß-Hohenstein' }).first().waitFor(); seite = X.url(); bild = await X.locator('img[src*="/m/"]').first().getAttribute('src'); bild = new URL(bild, X.url()).href;
        ok((await X.request.get(bild)).status() === 200, 'signiertes Bild lädt'); ok((await X.request.get(bild.split('?')[0])).status() === 403, 'ohne Signatur gesperrt'); ok((await X.request.get(bild.replace(/\/\w+\?/, '/original?'))).status() === 403, 'Original nicht erreichbar');
        await X.locator('details', { has: X.locator('#en-condolence') }).locator('summary').click(); const e = X.locator('form[data-eintrag]').filter({ has: X.locator('#en-condolence') }); await e.locator('[name=name]').fill('Nachbarin'); await e.locator('[name=text]').fill('Danke für die vielen Kuchen.'); await e.locator('.knopf:not([data-sprache])').click(); await X.waitForLoadState(); await X.goto(seite); ok(!(await X.content()).includes('vielen Kuchen'), 'Kondolenz erst nach Freigabe sichtbar');
        await F.goto(`/projekt/${id}/moderation`); await F.locator('li', { hasText: 'vielen Kuchen' }).locator('button[value=approved]').click(); await F.waitForLoadState(); await X.goto(seite); await X.getByText('Danke für die vielen Kuchen.').waitFor();
        await F.goto(`/projekt/${id}/freigabe`); await F.locator('input[value=private]').check(); await F.getByRole('button', { name: 'Speichern' }).click(); await F.getByText('Die Freigabe ist gespeichert.').waitFor(); const r = await X.goto(kurz); ok(r.status() === 404 && !(await X.content()).includes('Edeltraud'), 'privat: Fremde sehen keinen Namen');
    });
    await teil('Archiv, Verlängerung, Löschung', async () => {
        await F.goto(`/projekt/${id}`); await F.locator('form[action$="/export"]').filter({ has: F.locator('[value=archive]') }).locator('button').last().click(); const l = F.locator(`a[href*="/projekt/${id}/export/"]`).first(); for (let i = 0; i < 30 && !(await l.count()); i++) { await F.waitForTimeout(700); await F.goto(`/projekt/${id}`); }
        const z = execFileSync('unzip', ['-p', await laden(F, () => l.click(), 'archiv.zip'), 'index.html']).toString(); ok(z.includes('Schneiderin') && z.includes('vielen Kuchen'), 'Archiv enthält Text und Kondolenz');
        await F.goto(`/kasse/${id}`); ok((await F.content()).includes('Verlängerung um 12 Monate'), 'Verlängerung angeboten');
        await F.goto(`/projekt/${id}`); const f = F.locator('form[action$="/loeschen"]'); await F.locator('details', { has: f }).evaluateAll((d) => d.forEach((x) => { x.open = true; })); await f.locator('[name=bestaetigung]').fill('LÖSCHEN'); await f.locator('button').click(); await F.waitForURL('**/konto**'); ok((await X.goto(kurz)).status() === 410, 'Code bleibt reserviert, zeigt nichts'); ok((await X.request.get(bild)).status() === 404, 'Medienlink sofort tot');
    });
});
