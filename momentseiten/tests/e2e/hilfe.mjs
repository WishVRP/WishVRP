import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
const { chromium } = createRequire('/')(process.env.PLAYWRIGHT ?? 'playwright');
export const BASIS = process.env.BASIS ?? 'http://localhost:8000', PASSWORT = 'momentseiten-lokal';
export const ordner = mkdtempSync(path.join(tmpdir(), 'momente-e2e-'));
export const browser = await chromium.launch();
const fehler = [];
let schritt = 'Start';
export const ok = (bed, was) => { if (!bed) throw new Error(`Erwartet: ${was}`); };
export async function teil(name, f) { schritt = name; const t = Date.now(); await f(); console.log(`ok  ${name} (${Date.now() - t} ms)`); }
/** Eigenes Gerät: getrennte Cookies. Konsolenfehler und Serverfehler gelten als Testfehler. */
export async function geraet(breite = 1280, hoehe = 860) {
    const c = await browser.newContext({ viewport: { width: breite, height: hoehe }, baseURL: BASIS, acceptDownloads: true, isMobile: breite < 700, hasTouch: breite < 700 });
    c.on('page', (s) => { s.on('pageerror', (e) => fehler.push(`${schritt}: ${e}`)); s.on('response', (r) => r.status() >= 500 && fehler.push(`${schritt}: ${r.status()} ${r.url()}`)); s.on('dialog', (d) => d.accept()); });
    c.setDefaultTimeout(+(process.env.WARTEN ?? 10000));
    return c.newPage();
}
export async function anmelden(s, mail, pw = PASSWORT) { await s.goto('/anmelden'); await s.getByLabel('E-Mail').fill(mail); await s.getByLabel('Passwort', { exact: true }).fill(pw); await s.getByRole('button', { name: 'Anmelden' }).click(); await s.waitForURL('**/konto**'); }
export function qrAusPdf(datei) {
    const d = mkdtempSync(path.join(ordner, 'pdf-')); execFileSync('pdftoppm', ['-r', '200', '-png', datei, path.join(d, 's')]);
    return readdirSync(d).flatMap((f) => execFileSync('zbarimg', ['-q', '--raw', path.join(d, f)]).toString().trim().split('\n'));
}
export async function laden(s, klick, name) { const [d] = await Promise.all([s.waitForEvent('download'), klick()]); const f = path.join(ordner, name); await d.saveAs(f); return f; }
export function foto(name, farbe) { const f = path.join(ordner, name); execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', `color=${farbe}:s=1200x900:d=1`, '-frames:v', '1', f]); return f; }
export async function lauf(f) {
    try { await f(); if (fehler.length) throw new Error('Fehler im Hintergrund: ' + [...new Set(fehler)].join(' | ')); console.log('BESTANDEN'); }
    catch (e) { process.exitCode = 1; console.log(`FEHLER bei „${schritt}“: ${String(e.message).slice(0, 900)}`); for (const c of browser.contexts()) for (const p of c.pages()) { const n = path.join(ordner, `fehler-${Math.random().toString(36).slice(2, 6)}.png`); await p.screenshot({ path: n }).catch(() => {}); console.log(p.url(), n); } if (fehler.length) console.log(fehler); }
    await browser.close();
}
