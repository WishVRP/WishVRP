// Mitmach-Elemente der Beispiel- und Bereichsseiten im echten Browser
import { geraet, lauf, ok, teil } from './hilfe.mjs';
await lauf(async () => {
    const s = await geraet();
    await teil('Rundgang wechselt Bild und Text', async () => {
        await s.goto('/eventvault/beispiele/'); const r = s.locator('[data-rundgang]');
        await r.getByRole('button', { name: 'Foto machen' }).click(); ok(await r.locator('img[src*="gast-foto"]').isVisible(), 'Foto-Schritt sichtbar'); ok(!await r.locator('img[src*="szene-scannen"]').isVisible(), 'erster Schritt verborgen');
    });
    await teil('Bild vergrößern und mit Esc schließen', async () => {
        await s.locator('#hinter-den-kulissen [data-gross]').first().click(); ok(await s.locator('dialog.lupe[open] img').isVisible(), 'Lupe offen'); await s.keyboard.press('Escape'); ok(await s.locator('dialog.lupe[open]').count() === 0, 'Lupe zu');
    });
    await teil('Handy zeigt eine echte Beispielseite', async () => {
        await s.locator('[data-live] [data-seite]').nth(2).click(); await s.frameLocator('[data-geraet] iframe').getByRole('heading', { name: 'Emil wird 8' }).waitFor();
    });
    await teil('Karte ziehen', async () => {
        await s.goto('/eventvault/'); const k = s.locator('[data-kt]'), a = await k.textContent(); await s.locator('[data-ziehen]').click(); ok(await k.textContent() !== a, 'neue Aufgabe');
    });
    await teil('Name wandert in Vorschau und Planer', async () => {
        await s.locator('[data-name]').fill('Mia & Tom'); await s.getByRole('button', { name: 'Blumig' }).click(); ok(await s.locator('[data-pn]').textContent() === 'Mia & Tom', 'Name in Vorschau');
        await s.locator('[data-weiter]').click(); await s.locator('dialog.fenster[open]').waitFor(); ok(await s.locator('dialog.fenster [name=titel]').inputValue() === 'Mia & Tom', 'Name im Planer');
    });
    await teil('Handy: nichts läuft aus dem Bild', async () => {
        const h = await geraet(360, 780); for (const u of ['/eventvault/beispiele/', '/evermemory/beispiele/', '/eventvault/', '/evermemory/', '/hochzeit/fotos/ohne-app-sammeln/', '/eventvault/ablauf/', '/evermemory/hilfe/']) { await h.goto(u); ok(await h.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `kein Überlauf ${u}`); }
    });
});
