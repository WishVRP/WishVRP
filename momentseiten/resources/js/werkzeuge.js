import jsQR from 'jsqr'; import qrcode from 'qrcode-generator';
document.documentElement.classList.add('js');
const $ = (s) => document.querySelector(s), w = document.body.querySelector('[data-werkzeug]')?.dataset.werkzeug;
const el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; }, misch = (a) => { a = [...a]; for (let i = a.length; i > 1;) { const j = Math.floor(Math.random() * i--); [a[i], a[j]] = [a[j], a[i]]; } return a; };
document.querySelectorAll('[data-drucken]').forEach((b) => b.addEventListener('click', () => window.print()));
if (w === 'aufgaben') {
    const alle = JSON.parse($('#aufgaben').textContent), form = $('form'), ziel = $('#karten'); let gezogen = [];
    const zeig = () => { ziel.replaceChildren(...gezogen.map((a) => { const k = el('article', 'druckkarte'), f = el('div', 'fussnote'); k.append(el('p', '', a.t), el('small', '', a.h)); f.append(el('span', '', a.k), el('span', '', form.punkte.checked ? `${a.p} Punkte` : '')); k.append(f); return k; })); $('#anzahl').textContent = gezogen.length ? `${gezogen.length} Aufgaben ausgewählt` : 'Dazu passt keine Aufgabe. Bitte lockert die Auswahl.'; };
    const neu = () => { const d = new FormData(form); gezogen = misch(alle.filter((a) => (!d.get('alter') || a.a === 'alle' || a.a === d.get('alter')) && (!d.get('aufwand') || a.e === d.get('aufwand')) && (!d.get('zeitpunkt') || a.z === 'jederzeit' || a.z === d.get('zeitpunkt')) && (!d.get('barrierearm') || a.b) && (!d.get('ohnekamera') || a.m === 'text' || a.m === 'ohne'))).slice(0, +d.get('menge')); zeig(); };
    form.addEventListener('submit', (e) => { e.preventDefault(); neu(); }); form.addEventListener('change', (e) => (e.target.name === 'punkte' ? zeig() : neu())); neu();
}
if (w === 'bingo') {
    const form = $('form'), ziel = $('#karten');
    const neu = () => { const f = [...new Set(form.felder.value.split('\n').map((x) => x.trim()).filter(Boolean))], h = $('#hinweis'); if (f.length < 24) { h.textContent = `Es fehlen noch ${24 - f.length} Felder. Eine Karte braucht 24 verschiedene.`; ziel.replaceChildren(); return; } h.textContent = `${f.length} Felder, ${form.menge.value} unterschiedlich gemischte Karten.`;
        ziel.replaceChildren(...Array.from({ length: Math.min(60, +form.menge.value || 1) }, () => { const k = el('section', 'bingokarte'), g = el('div', 'bingogitter'), z = misch(f).slice(0, 24); z.splice(12, 0, form.mitte.value || 'Frei'); k.append(el('h2', '', form.titel.value || 'Bingo')); z.forEach((x) => { const d = el('div', '', x); d.lang = 'de'; g.append(d); }); k.append(g); return k; })); };
    form.addEventListener('submit', (e) => { e.preventDefault(); neu(); }); form.addEventListener('input', neu); neu();
}
if (w === 'qr') {
    const form = $('form'), cv = $('canvas'), x = cv.getContext('2d', { willReadFrequently: true }), st = $('#pruefung');
    const neu = () => { const u = form.adresse.value.trim(); $('#k-titel').textContent = form.titel.value; $('#k-text').textContent = form.text.value; $('#k-adresse').textContent = u; const an = (ok, t) => { st.textContent = t; st.className = 'meldung' + (ok ? '' : ' schlecht'); document.querySelectorAll('[data-ausgabe]').forEach((b) => { b.disabled = !ok; }); };
        if (!/^https?:\/\/\S+\.\S+|^https?:\/\/localhost/.test(u)) { x.clearRect(0, 0, cv.width, cv.height); an(false, 'Bitte eine vollständige Adresse eingeben, die mit https:// beginnt.'); return; }
        const q = qrcode(0, 'Q'); q.addData(u); q.make(); const n = q.getModuleCount(), s = Math.ceil(900 / (n + 8)); cv.width = cv.height = s * (n + 8); x.fillStyle = form.hell.value; x.fillRect(0, 0, cv.width, cv.height); x.fillStyle = form.dunkel.value; for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (q.isDark(r, c)) x.fillRect((c + 4) * s, (r + 4) * s, s, s);
        const l = (h) => { const a = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2]; }, a = l(form.hell.value), b = l(form.dunkel.value), k = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
        const gelesen = jsQR(x.getImageData(0, 0, cv.width, cv.height).data, cv.width, cv.height)?.data === u;
        if (b >= a) an(false, 'Der Code muss dunkler sein als der Hintergrund. Viele Kameras lesen helle Codes auf dunklem Grund nicht.'); else if (k < 4.5) an(false, `Der Kontrast ist mit ${k.toFixed(1)} : 1 zu schwach für schwaches Licht. Bitte dunkler oder heller wählen.`); else an(gelesen, gelesen ? `Lesetest bestanden: Der Code führt genau zu dieser Adresse. Kontrast ${k.toFixed(1)} : 1.` : 'Der Lesetest ist fehlgeschlagen. Bitte andere Farben wählen.'); };
    form.addEventListener('input', neu); form.addEventListener('submit', (e) => e.preventDefault()); neu();
    $('#png').addEventListener('click', () => { const a = el('a'); a.href = cv.toDataURL('image/png'); a.download = 'qr-code.png'; a.click(); });
}
if (w === 'leben') {
    const form = $('form'), blatt = $('#blatt'), K = 'momentseiten-lebensgeschichte'; let merken = false;
    try { const a = JSON.parse(localStorage.getItem(K) ?? 'null'); if (a) { merken = true; form.merken.checked = true; for (const [k, v] of Object.entries(a)) if (form.elements[k]) form.elements[k].value = v; } } catch { /* kein Speicher verfügbar */ }
    const neu = () => { const t = [...form.querySelectorAll('textarea')].map((f) => f.value.trim()).filter(Boolean); const h = el('h2', '', form.elements.name.value || 'Name'), d = el('p', '', form.elements.daten.value); blatt.replaceChildren(h, d, el('div', '', '\n' + (t.join('\n\n') || 'Hier entsteht Ihr Text, während Sie die Fragen beantworten.'))); $('#woerter').textContent = `${t.join(' ').split(/\s+/).filter(Boolean).length} Wörter`; try { if (form.merken.checked) localStorage.setItem(K, JSON.stringify(Object.fromEntries([...new FormData(form)].filter(([k]) => k !== 'merken')))); else localStorage.removeItem(K); } catch { /* ohne Speicher */ } };
    form.addEventListener('input', neu); form.addEventListener('submit', (e) => e.preventDefault()); $('#leeren').addEventListener('click', () => { if (confirm('Alle Eingaben löschen?')) { form.reset(); form.merken.checked = false; neu(); } }); neu();
}
