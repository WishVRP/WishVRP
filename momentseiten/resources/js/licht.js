import { leuchte, css } from './lichtprogramm.js';
const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Gemeinsame Uhr: Abweichung zum Server aus der Abfrage mit der kürzesten Laufzeit
function uhr() { let ab = 0, best = Infinity; return { stelle(jetzt, a, b) { if (b - a < best * 1.3) { best = Math.min(best, b - a); ab = jetzt - (a + b) / 2; } }, jetzt: () => Date.now() + ab }; }
async function abfragen(url, u) { const a = Date.now(), r = await fetch(url, { headers: { Accept: 'application/json' }, cache: 'no-store' }); if (!r.ok) throw new Error(); const j = await r.json(); u.stelle(j.jetzt, a, Date.now()); return j; }

export function handy(w) {
    const flaeche = w.querySelector('[data-flaeche]'), text = flaeche.querySelector('[data-text]'), u = uhr(), z = Math.random(); let stand = JSON.parse(w.querySelector('[data-stand]').textContent), x = z, an = false, sperre = null, meldung = 0, timer;
    const wach = async () => { try { sperre = await navigator.wakeLock?.request('screen'); } catch { /* geht nicht überall */ } };
    const tisch = () => { const t = w.querySelector('[name=tisch]:checked'); x = t ? Number(t.dataset.x) : z; try { t && sessionStorage.setItem('licht-tisch', t.value); } catch { /* privat */ } };
    w.querySelectorAll('[name=tisch]').forEach((t) => t.addEventListener('change', tisch));
    try { const m = sessionStorage.getItem('licht-tisch'); const t = m && !w.querySelector('[name=tisch]:checked') && w.querySelector(`[name=tisch][value="${Number(m)}"]`); if (t) t.checked = true; } catch { /* privat */ } tisch();
    const takt = async () => {
        const da = Date.now() - meldung > 20000;
        try { stand = await abfragen(w.dataset.licht + (da ? '?da=1' : ''), u); if (da) meldung = Date.now(); } catch { /* läuft mit der letzten Ansage weiter */ }
        if (an) timer = setTimeout(takt, 2600 + Math.random() * 800);
    };
    const zeichne = () => {
        if (!an) return;
        const j = u.jetzt(), t = stand.start ? (j - stand.start) / 1000 : null, l = stand.an && j < stand.ende;
        if (l && t < 0) { const n = Math.ceil(-t); text.textContent = n > 5 ? 'Gleich geht es los' : String(n); flaeche.classList.add('zahl'); flaeche.style.backgroundColor = '#15100e'; }
        else if (l) { text.textContent = ''; flaeche.style.backgroundColor = css(leuchte(ruhig ? 'atmen' : stand.programm, t, x, stand.farben, z)); }
        else { flaeche.classList.remove('zahl'); text.textContent = 'Ihr seid dabei. Haltet das Handy hoch, sobald es leuchtet.'; flaeche.style.backgroundColor = '#15100e'; }
        requestAnimationFrame(zeichne);
    };
    const aus = () => { an = false; clearTimeout(timer); flaeche.close(); sperre?.release?.().catch(() => {}); sperre = null; if (document.fullscreenElement) document.exitFullscreen(); };
    w.querySelector('[data-dabei]').addEventListener('click', () => { an = true; meldung = 0; flaeche.showModal(); flaeche.requestFullscreen?.().catch(() => {}); wach(); takt(); zeichne(); });
    flaeche.querySelector('button').addEventListener('click', aus); flaeche.addEventListener('cancel', (e) => { e.preventDefault(); aus(); });
    document.addEventListener('visibilitychange', () => { if (an && document.visibilityState === 'visible') wach(); });
}

// Saalbild: kleine Handys an ihren Tischen, vom Pult und von der Webseite genutzt
export function saal(c, tische, je = Math.max(9, Math.round(54 / tische.length))) {
    const x = c.getContext('2d'), r = (s) => { const v = Math.sin(s * 127.1) * 43758.5453; return v - Math.floor(v); }; let punkte = [], b = 0, h = 0;
    const masse = () => {
        const q = c.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1); if (!q.width) return; b = c.width = q.width * dpr; h = c.height = q.height * dpr; punkte = [];
        tische.forEach((t, i) => { const reihen = tische.length > 6 ? 2 : 1, X = b * (.09 + .82 * t.x), Y = h * (reihen === 2 ? (i % 2 ? .67 : .36) : .5 + (r(i) - .5) * .22), R = Math.min(b / (tische.length + 2) * (reihen === 2 ? .9 : .5), h * .19); for (let n = 0; n < je; n++) { const w = n * 2.399 + r(i * 9 + n), k = je > 12 ? .55 + 1.25 * Math.sqrt(n / je) : 1; punkte.push({ X: X + Math.cos(w) * R * k, Y: Math.min(h * .9, Math.max(h * .1, Y + Math.sin(w) * R * .72 * k)), x: Math.min(1, Math.max(0, t.x + Math.cos(w) * .5 / tische.length)), z: r(i * 31 + n * 7), i }); } punkte.push({ tisch: true, X, Y, R }); });
    };
    addEventListener('resize', masse); masse();
    return (programm, t, farben) => {
        if (!b) masse(); if (!b) return;
        x.globalCompositeOperation = 'source-over'; x.fillStyle = '#120d0b'; x.fillRect(0, 0, b, h);
        for (const p of punkte) if (p.tisch) { x.fillStyle = '#221a17'; x.beginPath(); x.ellipse(p.X, p.Y, p.R * .62, p.R * .38, 0, 0, 7); x.fill(); }
        x.globalCompositeOperation = 'lighter';
        for (const p of punkte) if (!p.tisch) {
            const l = t === null ? { farbe: [120, 100, 90], hell: .16 } : leuchte(programm, t, p.x, farben, p.z), g = h * .13, f = l.farbe.map(Math.round).join(' ');
            const v = x.createRadialGradient(p.X, p.Y, 0, p.X, p.Y, g); v.addColorStop(0, `rgb(${f} / ${.75 * l.hell})`); v.addColorStop(.35, `rgb(${f} / ${.2 * l.hell})`); v.addColorStop(1, `rgb(${f} / 0)`); x.fillStyle = v; x.fillRect(p.X - g, p.Y - g, 2 * g, 2 * g);
            const s = h * .017; x.fillStyle = `rgb(${f} / ${.25 + .75 * l.hell})`; x.fillRect(p.X - s * .6, p.Y - s, s * 1.2, s * 2);
        }
    };
}

export function pult(w) {
    const u = uhr(), c = w.querySelector('canvas'), form = w.querySelector('form'), zust = w.querySelector('[data-zustand]'), dabei = w.querySelector('[data-dabeizahl]'); let stand = JSON.parse(w.querySelector('[data-stand]').textContent), probe = null;
    const male = saal(c, JSON.parse(w.querySelector('[data-tische]').textContent)), takt = async () => { try { stand = await abfragen(w.dataset.pult, u); } catch { /* bleibt beim letzten Stand */ } anzeige(); };
    const gewaehlt = () => form.elements.programm.value;
    const anzeige = () => { dabei.textContent = stand.dabei === 1 ? '1 Handy leuchtet mit' : `${stand.dabei} Handys leuchten mit`; };
    const l = () => {
        const j = u.jetzt(), an = stand.an && j < stand.ende; w.classList.toggle('an', an);
        if (an) { const t = (j - stand.start) / 1000, rest = Math.max(0, Math.round((stand.ende - j) / 1000)); zust.textContent = t < 0 ? `Start in ${Math.ceil(-t)}` : `Läuft noch ${Math.floor(rest / 60)}:${String(rest % 60).padStart(2, '0')}`; male(stand.programm, t, stand.farben); }
        else { zust.textContent = 'Bereit. So sieht der Saal dann aus.'; probe ??= performance.now(); male(gewaehlt(), ruhig ? 7 : (performance.now() - probe) / 1000 % 60, stand.farben); }
        requestAnimationFrame(l);
    };
    form.addEventListener('change', () => { probe = null; });
    form.addEventListener('submit', async (e) => {
        e.preventDefault(); const f = new FormData(form); f.set('aktion', e.submitter?.value ?? 'start'); form.querySelectorAll('button').forEach((b) => { b.disabled = true; });
        try { const a = Date.now(), r = await fetch(form.action, { method: 'POST', body: f, headers: { Accept: 'application/json' } }), j = await r.json(); if (!r.ok) throw new Error(j.message); u.stelle(j.jetzt, a, Date.now()); stand = j; anzeige(); } catch (err) { zust.textContent = err.message || 'Keine Verbindung. Bitte noch einmal tippen.'; }
        form.querySelectorAll('button').forEach((b) => { b.disabled = false; });
    });
    anzeige(); takt(); setInterval(takt, 4000); l();
}
