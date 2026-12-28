// Mosaik, Lichtermeer, Zeitreise und erzählende Dinge mit mehreren Geräten. Danach die Demos zurücksetzen: php artisan db:seed --class=DemoSeeder
import { execFileSync } from 'node:child_process'; import path from 'node:path';
import { anmelden, foto, geraet, laden, lauf, ok, ordner, qrAusPdf, teil } from './hilfe.mjs';
const GAST = `Mosaikgast ${Date.now() % 1e5}`, php = (c) => execFileSync('php', ['artisan', 'tinker', '--execute', c]).toString().trim(), ID = JSON.parse(php("echo json_encode(App\\Models\\Project::where('is_demo',true)->pluck('public_id','slug'));")), H = '/s/demo-hochzeit';
php("App\\Models\\Project::where('slug','demo-hochzeit')->first()->putSettings(['mosaik'=>['fertig'=>false]]);");
await lauf(async () => {
    const L = await geraet(1440, 900), W = await geraet(1600, 900), h = await Promise.all([0, 1, 2].map(() => geraet(390, 844))); await anmelden(L, 'lena@example.test'); const live = `/projekt/${ID['demo-hochzeit']}/live`;
    await teil('Lichtermeer: drei Handys an drei Tischen, ein Knopf', async () => {
        await Promise.all(h.map(async (s, i) => { await s.goto(`${H}/licht`); await s.locator('.tischwahl label').nth(i).click(); await s.locator('[data-dabei]').click(); await s.locator('[data-flaeche][open]').waitFor(); }));
        await L.goto(live); await L.locator('[data-dabeizahl]', { hasText: /^([3-9]|\d\d) / }).waitFor(); await L.getByRole('button', { name: 'Licht an', exact: true }).click();
        await Promise.all(h.map((s) => s.locator('[data-text]', { hasText: /^[1-5]$/ }).waitFor({ timeout: 12000 }))); await h[0].locator('[data-text]').filter({ hasText: /^$/ }).waitFor({ state: 'attached', timeout: 12000 });
        // Jedes Handy misst selbst, wann es in den nächsten Sekunden am hellsten ist
        const m = await Promise.all(h.map((s) => s.locator('[data-flaeche]').evaluate((e) => new Promise((r) => { const t0 = performance.now(); let hell = 0, wann = 0; const l = () => { const x = getComputedStyle(e).backgroundColor.match(/\d+/g).slice(0, 3).reduce((a, b) => a + +b, 0); if (x > hell) { hell = x; wann = Date.now(); } performance.now() - t0 < 5000 ? requestAnimationFrame(l) : r({ hell, wann }); }; l(); }))));
        ok(m.every((x) => x.hell > 250), `alle drei Handys leuchten (${m.map((x) => x.hell)})`); ok(m[1].wann - m[0].wann > 600 && m[2].wann - m[1].wann > 600, 'die Welle läuft von Tisch zu Tisch');
        await L.getByRole('button', { name: 'Licht aus' }).click(); await Promise.all(h.map((s) => s.locator('[data-text]', { hasText: 'Ihr seid dabei' }).waitFor())); await h[0].getByRole('button', { name: 'Aufhören' }).click(); ok(!await h[0].locator('[data-flaeche][open]').count(), 'Licht lässt sich beenden');
    });
    await teil('Mosaik: Gastfoto erscheint nach Freigabe auf der Leinwand', async () => {
        const [G] = h; await W.goto(`${H}/mosaik?beamer=1`); const zahl = async () => (await (await W.request.get(`${H}/mosaik.json`)).json()).teile.length, vor = await zahl();
        await G.goto(`${H}/mitmachen`); if (await G.locator('[name=alias]').count()) { await G.fill('[name=alias]', GAST); await G.locator('main form button').first().click(); await G.waitForLoadState('networkidle'); }
        const F = G.locator('form[data-mehrfach]'); await F.locator('[data-datei]').setInputFiles(foto('mosaik.jpg', 'salmon')); const ja = F.locator('input[type=radio][value="1"], input[type=checkbox]').first(); if (await ja.count()) await ja.check(); await F.getByRole('button', { name: 'Hochladen' }).click();
        const u = `/projekt/${ID['demo-hochzeit']}/moderation`, karte = L.locator('article, li, form').filter({ hasText: GAST }).filter({ has: L.locator('button[value=approved]:not([disabled])') }).last(); for (let i = 0; i < 20; i++) { await L.goto(u); if (await karte.count()) break; await L.waitForTimeout(500); }
        ok(await zahl() === vor, 'ungeprüft nicht auf der Leinwand'); await karte.locator('button[value=approved]:not([disabled])').first().click(); await L.waitForLoadState('networkidle');
        ok(await zahl() === vor + 1, 'ein Teil mehr nach Freigabe'); await W.locator('text=' + (vor + 1) + ' von').waitFor({ timeout: 25000 });
        await G.goto(`${H}/mosaik`); await G.locator('[data-suchen]').click(); ok(await G.locator('[data-suchen]').getAttribute('aria-pressed') === 'true', 'eigenes Foto gefunden');
        await L.goto(live); await L.getByRole('button', { name: 'Jetzt den letzten Stein setzen' }).click(); await W.locator('text=Das seid ihr').waitFor({ timeout: 25000 });
    });
    await teil('Zeitreise: Regler, Tasten und großes Bild', async () => {
        const [, G] = h; await G.goto(`${H}/zeitreise`); const uhr = G.locator('[data-uhr]').first(), a = await uhr.innerText(); await G.locator('[data-vor]').click(); await G.waitForTimeout(400); ok(await uhr.innerText() !== a, 'Uhr springt weiter'); await G.locator('.zeitregler input').press('Home'); await G.waitForTimeout(400);
        await G.locator('[data-augenblick]:not([hidden]) .blickwinkel button').first().click(); await G.locator('dialog.schaubild[open] img').waitFor(); await G.getByRole('button', { name: 'Zurück', exact: true }).click();
    });
    await teil('Gegenstand anlegen, Ton hinterlegen, Etikett scannen, zuhören, löschen', async () => {
        const F = await geraet(1440, 900), B = await geraet(390, 844), u = `/projekt/${ID['demo-lebensweg']}/dinge`, ton = path.join(ordner, 'stimme.mp3'); execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', 'sine=440:d=2', ton]);
        await anmelden(F, 'familie@example.test'); await F.goto(u); const N = F.locator('form.dingform').last(); await N.locator('[name=titel]').fill('Taschenuhr'); await N.locator('[name=geschichte]').fill('Sie ging immer fünf Minuten vor.'); await N.locator('[data-wahl=bild]').setInputFiles(foto('uhr.jpg', 'gray')); await N.locator('[data-schau=bild] img').waitFor(); await N.locator('[data-wahl=ton]').setInputFiles(ton); await N.locator('[data-schau=ton] audio').waitFor({ timeout: 30000 });
        await N.locator('[data-speichern]').click(); await F.getByText('Der Code dazu ist fertig').waitFor({ timeout: 30000 }); const Z = F.locator('.dingzeile', { hasText: 'Taschenuhr' }), pdf = await laden(F, () => Z.getByRole('link', { name: 'Etikett drucken' }).click(), 'etikett.pdf'), codes = [...new Set(qrAusPdf(pdf))]; ok(codes.length === 1, 'ein Code auf dem Etikett');
        await B.goto(codes[0]); await B.getByText('Sie ging immer fünf Minuten vor.').waitFor(); let da = false; for (let i = 0; i < 20 && !da; i++) { da = await B.locator('[data-hoeren] audio').count() > 0; if (!da) { await B.waitForTimeout(700); await B.reload(); } } ok(da, 'Ton ist fertig'); await B.locator('[data-abspielen]').first().click(); await B.waitForTimeout(900); ok(await B.locator('audio').first().evaluate((e) => e.currentTime > 0.2), 'Ton läuft');
        await F.goto(u); await Z.locator('xpath=following-sibling::details[1] | .//details').first().locator('summary').click(); await F.getByRole('button', { name: /löschen/i }).last().click(); await F.getByText('Der Code zeigt nur noch einen Hinweis').waitFor(); const r = await B.goto(codes[0]); ok(!r.url().includes('/ding/') && !(await B.locator('body').innerText()).includes('fünf Minuten'), 'gelöschter Code verrät nichts');
    });
    await teil('Webseite: Mosaik fliegt, Saal leuchtet, Regler läuft, Hobelbank spricht', async () => {
        await W.goto('/eventvault/'); await W.locator('.mosaikflug').scrollIntoViewIfNeeded(); await W.locator('.mosaikflug.bereit').waitFor(); await W.evaluate(() => { document.documentElement.style.scrollBehavior = 'auto'; const e = document.querySelector('.mosaikflug'); scrollTo(0, e.getBoundingClientRect().bottom + scrollY - innerHeight); }); await W.locator('.mosaikflug[data-phase=ende]').waitFor();
        await W.locator('[data-tanz]').click(); ok(await W.locator('[data-tanz]').getAttribute('aria-pressed') === 'true', 'Tanz läuft'); await W.locator('#demozeit').press('Home'); await W.locator('.demouhr', { hasText: '14:21' }).waitFor();
        await W.goto('/evermemory/'); await W.locator('.dingszene:not([hidden]) [data-scan]').click(); const k = W.locator('.dingszene:not([hidden]) [data-abspielen]'); await k.waitFor(); await k.click(); await W.waitForTimeout(700); ok(await W.locator('.dingszene:not([hidden]) audio').evaluate((e) => e.currentTime > 0.1), 'Beispielton läuft');
    });
});
