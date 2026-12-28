import { hochladen } from './upload.js';

const zahl = document.querySelector('[data-countdown]');
if (zahl) {
    const ziel = new Date(zahl.dataset.countdown), setze = (k, v) => { zahl.querySelector(`[data-${k}]`).textContent = v; };
    const tick = () => { const m = Math.max(0, Math.floor((ziel - Date.now()) / 60000)); setze('t', Math.floor(m / 1440)); setze('h', Math.floor(m / 60) % 24); setze('m', m % 60); };
    tick(); setInterval(tick, 20000);
}

const anzeige = (form) => {
    const p = form.querySelector('progress'), s = form.querySelector('[data-status]');
    return (anteil, text) => { p.hidden = false; p.value = Math.round(anteil * 100); s.textContent = text || (anteil < 1 ? `${Math.round(anteil * 100)} % hochgeladen` : 'Hochgeladen'); };
};
document.querySelectorAll('[data-datei]').forEach((i) => i.addEventListener('change', () => {
    const form = i.closest('form'), v = form.querySelector('[data-vorschau]'), t = form.querySelector('[data-dateitext]');
    t.textContent = i.files.length > 1 ? `${i.files.length} Dateien ausgewählt` : i.files[0] ? 'Ausgewählt. Tippen zum Ändern.' : 'Datei auswählen';
    if (v) { v.replaceChildren(...[...i.files].slice(0, 4).map((f) => { const e = document.createElement(f.type.startsWith('video') ? 'video' : 'img'); e.src = URL.createObjectURL(f); if (e.tagName === 'IMG') e.alt = 'Eure Auswahl'; else e.controls = true; e.onerror = () => e.remove(); return e; })); }
}));

document.querySelectorAll('form[data-einreichung]').forEach((form) => form.addEventListener('submit', async (e) => {
    const feld = form.querySelector('[data-datei]'); if (!feld || form.elements.medium.value) return;
    e.preventDefault();
    const zeig = anzeige(form), knopf = form.querySelector('.knopf'), s = form.querySelector('[data-status]');
    if (!feld.files[0]) { s.textContent = 'Bitte nehmt zuerst ein Bild auf oder wählt eines aus.'; feld.focus(); return; }
    knopf.disabled = true;
    try {
        form.elements.medium.value = await hochladen(form.dataset.einreichung, feld.files[0], { purpose: 'submission', consent: form.elements.freigabe.value === '1' }, zeig);
        form.submit();
    } catch (err) { s.textContent = err.message; knopf.disabled = false; }
}));

document.querySelectorAll('form[data-mehrfach]').forEach((form) => form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const feld = form.querySelector('[data-datei]'), zeig = anzeige(form), s = form.querySelector('[data-status]'), knopf = form.querySelector('.knopf'), n = feld.files.length;
    if (!n) { s.textContent = 'Bitte wählt zuerst Bilder aus.'; return; }
    knopf.disabled = true; let gut = 0; const schlecht = [];
    for (const f of feld.files) { try { await hochladen(form.dataset.mehrfach, f, { purpose: 'guest', consent: form.elements.freigabe.checked }, (a, t) => zeig((gut + a) / n, t || `Datei ${gut + 1} von ${n}`)); gut++; } catch (err) { schlecht.push(`${f.name}: ${err.message}`); } }
    s.textContent = `${gut} von ${n} hochgeladen. ${schlecht.join(' ')} ${gut ? 'Sie erscheinen nach der Freigabe.' : ''}`; knopf.disabled = false; if (!schlecht.length) form.reset();
}));

document.querySelectorAll('form[data-eintrag]').forEach((form) => {
    const feld = form.querySelector('[data-medium]'), sp = form.querySelector('[data-sprache]'); if (!feld) return;
    let aufnahme = null, rec = null;
    if (sp && window.MediaRecorder && navigator.mediaDevices) {
        sp.hidden = false;
        sp.addEventListener('click', async () => {
            const s = form.querySelector('[data-status]');
            if (rec?.state === 'recording') { rec.stop(); return; }
            try {
                const st = await navigator.mediaDevices.getUserMedia({ audio: true }), t = []; rec = new MediaRecorder(st);
                rec.ondataavailable = (e) => t.push(e.data);
                rec.onstop = () => { st.getTracks().forEach((x) => x.stop()); aufnahme = new File(t, `sprachnachricht-${Date.now()}.webm`, { type: rec.mimeType }); sp.textContent = 'Neu aufnehmen'; s.textContent = 'Aufnahme bereit. Sie wird beim Eintragen hochgeladen.'; };
                rec.start(); sp.textContent = 'Aufnahme beenden'; s.textContent = 'Aufnahme läuft …'; setTimeout(() => rec.state === 'recording' && rec.stop(), 180000);
            } catch { s.textContent = 'Der Browser hat keinen Zugriff auf das Mikrofon.'; }
        });
    }
    form.addEventListener('submit', async (e) => {
        const f = aufnahme ?? feld.files[0]; if (!f || form.elements.medium.value) return;
        e.preventDefault(); const k = form.querySelector('.knopf:not([data-sprache])'); k.disabled = true;
        try { form.elements.medium.value = await hochladen(form.dataset.eintrag, f, { purpose: 'guestbook', consent: true }, anzeige(form)); form.submit(); } catch (err) { form.querySelector('[data-status]').textContent = err.message; k.disabled = false; }
    });
});

const rl = document.querySelector('[data-rangliste]');
if (rl) setInterval(async () => {
    try {
        const j = await (await fetch(rl.dataset.rangliste, { headers: { Accept: 'application/json' } })).json();
        rl.replaceChildren(...j.rows.map((r) => { const li = document.createElement('li'); if (r.rank === 1 && r.points) li.className = 'vorn'; const b = document.createElement('b'), n = document.createElement('span'), p = document.createElement('span'); b.textContent = r.rank; n.textContent = r.name; p.textContent = r.points; li.append(b, n, p); return li; }));
    } catch { /* nächster Versuch folgt */ }
}, 8000);
// Musikwünsche nachladen, ohne das Lichtpult zu unterbrechen
const mw = document.querySelector('[data-wuensche]'); if (mw) setInterval(async () => { try { const r = await fetch(location.href); if (r.ok) mw.replaceChildren(...new DOMParser().parseFromString(await r.text(), 'text/html').querySelector('[data-wuensche]').children); } catch { /* nächster Versuch folgt */ } }, 20000);
const neu = document.querySelector('[data-neuladen]'); if (neu) setTimeout(() => location.reload(), neu.dataset.neuladen * 1000);

if (document.querySelector('[data-mosaik]')) import('./mosaik.js').then((m) => m.starten(document.querySelector('[data-mosaik]')));
if (document.querySelector('[data-licht]')) import('./licht.js').then((m) => m.handy(document.querySelector('[data-licht]')));
if (document.querySelector('[data-pult]')) import('./licht.js').then((m) => m.pult(document.querySelector('[data-pult]')));
if (document.querySelector('[data-zeitreise]')) import('./zeitreise.js').then((m) => m.starten(document.querySelector('[data-zeitreise]')));
document.querySelectorAll('[data-hoeren]').forEach((w) => import('./hoeren.js').then((m) => m.starten(w)));
