// 100 Gäste einer Feier über HTTP (alle mit derselben IP wie im WLAN der Location). Start über tests/e2e/feier100.sh
import { readFileSync } from 'node:fs';
const [B, ordner, N = 100, spanne = 20] = [process.argv[2], process.argv[3], +(process.argv[4] ?? 100), +(process.argv[5] ?? 20)];
const { slug, code } = JSON.parse(process.env.FEIER), Z = {}, fehler = {}, warte = (ms) => new Promise((r) => setTimeout(r, ms)); let fertig = 0, wieder = 0;
const bilder = Array.from({ length: 8 }, (_, i) => readFileSync(`${ordner}/b${i}.jpg`));
class Gast {
    constructor(i) { this.i = i; this.c = new Map(); }
    async ruf(art, url, o = {}) {
        for (let v = 0; ; v++) {
            const t = performance.now(), r = await fetch(url.startsWith('http') ? url : B + url, { redirect: 'manual', ...o, headers: { Cookie: [...this.c].map(([k, w]) => `${k}=${w}`).join('; '), ...(this.t ? { 'X-CSRF-TOKEN': this.t } : {}), ...o.headers } });
            const txt = await r.text(); (Z[art] ??= []).push(performance.now() - t);
            for (const k of r.headers.getSetCookie()) { const [p] = k.split(';'), j = p.indexOf('='); this.c.set(p.slice(0, j), p.slice(j + 1)); }
            if (r.status === 429 || r.status >= 500) { fehler[`${art} ${r.status}`] = (fehler[`${art} ${r.status}`] ?? 0) + 1; if (v < 4) { wieder++; await warte(700 * 2 ** v); continue; } throw new Error(`${art} ${r.status}`); }
            if (r.status >= 400) throw new Error(`${art} ${r.status} ${txt.slice(0, 160)}`);
            this.t = txt.match(/name="csrf-token" content="([^"]+)/)?.[1] ?? this.t; return { r, txt };
        }
    }
    form(art, url, d) { return this.ruf(art, url, { method: 'POST', body: new URLSearchParams({ _token: this.t, ...d }) }); }
    async bild(k) {
        const b = bilder[(this.i + k) % 8], J = { Accept: 'application/json' };
        let s = JSON.parse((await this.ruf('upload-start', `/s/${slug}/upload`, { method: 'POST', headers: { ...J, 'Content-Type': 'application/json' }, body: JSON.stringify({ key: `g${this.i}-${k}`, name: `bild${k}.jpg`, size: b.length, consent: true, purpose: 'submission' }) })).txt);
        while (!s.media) s = JSON.parse((await this.ruf('upload-teil', `/upload/${s.upload}`, { method: 'PUT', headers: { ...J, 'Content-Type': 'application/octet-stream', 'Upload-Offset': String(s.received) }, body: b.subarray(s.received, s.received + s.chunk) })).txt);
        return s.media;
    }
    async feiern() {
        await warte(this.i / N * spanne * 1000);
        await this.ruf('qr', `/q/${code}`); await this.ruf('startseite', `/s/${slug}`); await this.ruf('mitmachen', `/s/${slug}/mitmachen`);
        await this.form('beitreten', `/s/${slug}/mitmachen`, { alias: `Gast ${this.i}` });
        for (let k = 0; k < 2; k++) {
            await this.form('ziehen', `/s/${slug}/aufgabe`, { art: '' }); const { txt } = await this.ruf('mitmachen', `/s/${slug}/mitmachen`);
            const a = txt.match(/aufgabe\/(\d+)\/einreichen/)?.[1]; if (!a) throw new Error('keine Aufgabe');
            const medium = await this.bild(k), d = { schluessel: `k${this.i}-${k}`, medium, text: 'Gruß' };
            await this.form('einreichen', `/s/${slug}/aufgabe/${a}/einreichen`, d);
            if (this.i % 10 === 0) await this.form('erneut', `/s/${slug}/aufgabe/${a}/einreichen`, d); // doppelt abgeschickt
        }
        await this.ruf('rangliste', `/s/${slug}/rangliste`); await this.ruf('wand', `/s/${slug}/wand.json`); fertig++;
    }
}
const t0 = performance.now(), e = await Promise.allSettled(Array.from({ length: N }, (_, i) => new Gast(i).feiern())), s = (performance.now() - t0) / 1000;
const q = (a, p) => Math.round([...a].sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * p))]), alle = Object.values(Z).flat();
console.log(`${fertig} von ${N} Gästen vollständig · ${alle.length} Anfragen in ${s.toFixed(1)} s · ${(alle.length / s).toFixed(1)} je Sekunde · ${wieder} Wiederholungen`);
console.log('Schritt        Anzahl  Median    p95    max (ms)'); for (const [k, a] of Object.entries(Z)) console.log(k.padEnd(14), String(a.length).padStart(6), String(q(a, .5)).padStart(7), String(q(a, .95)).padStart(6), String(q(a, 1)).padStart(6));
console.log('Serverfehler/Begrenzung:', JSON.stringify(fehler)); [...new Set(e.filter((x) => x.reason).map((x) => x.reason.message))].slice(0, 5).forEach((m) => console.log('Abbruch:', m)); process.exit(fertig === N ? 0 : 1);
