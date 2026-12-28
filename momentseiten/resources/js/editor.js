import { hochladen, anfrage } from './upload.js';
const $ = (s, r = document) => r.querySelector(s), cfg = JSON.parse($('#editor-daten').textContent), rahmen = $('#rahmen'), panel = $('#panel'), stand = $('#stand');
let doc = cfg.doc, version = cfg.version, medien = [], ansicht = 'inhalt', offen = null, hist = [JSON.stringify(doc)], pos = 0, dirty = false, laeuft = false, konflikt = false;
const el = (t, a = {}, ...k) => { const e = document.createElement(t); for (const [n, v] of Object.entries(a)) { if (n.startsWith('on')) e.addEventListener(n.slice(2), v); else if (v === true) e.setAttribute(n, ''); else if (v !== false && v != null) e.setAttribute(n, v); } e.append(...k.filter((x) => x != null)); return e; };
const uid = () => Math.random().toString(36).slice(2, 10);

// --- Speichern, Verlauf, Konflikte
let tS, tV, tH;
function geaendert(sofort = false) {
    dirty = true; status('Ungespeicherte Änderungen');
    clearTimeout(tV); tV = setTimeout(vorschau, sofort ? 0 : 280);
    clearTimeout(tH); tH = setTimeout(merken, sofort ? 0 : 600);
    clearTimeout(tS); tS = setTimeout(speichern, 900);
}
function merken() { const s = JSON.stringify(doc); if (s === hist[pos]) return; hist = hist.slice(Math.max(0, pos - 80), pos + 1); hist.push(s); pos = hist.length - 1; knoepfe(); }
function knoepfe() { $('#zurueck').disabled = pos === 0; $('#vor').disabled = pos >= hist.length - 1; }
function springen(d) { merken(); if (!hist[pos + d]) return; pos += d; doc = JSON.parse(hist[pos]); knoepfe(); zeichnen(); dirty = true; vorschau(); clearTimeout(tS); tS = setTimeout(speichern, 500); }
const status = (t, f = false) => { stand.textContent = t; stand.classList.toggle('fehler', f); };
async function speichern() {
    if (!dirty || konflikt) return; if (laeuft) { tS = setTimeout(speichern, 400); return; }
    laeuft = true; dirty = false; status('Speichert …'); const paket = JSON.stringify({ version, content: doc });
    try {
        const r = await fetch(cfg.url, { method: 'PUT', body: paket, headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-CSRF-TOKEN': cfg.token } });
        if (r.status === 409) { const j = await r.json(); konfliktFrage(j); } else if (!r.ok) throw 0; else { version = (await r.json()).version; status(dirty ? 'Ungespeicherte Änderungen' : 'Gespeichert'); }
    } catch { dirty = true; status('Nicht gespeichert. Wir versuchen es erneut.', true); clearTimeout(tS); tS = setTimeout(speichern, 5000); }
    laeuft = false;
}
function konfliktFrage(j) {
    konflikt = true; status('Konflikt', true); const d = $('#konflikt'); d.showModal();
    $('#k-meine').onclick = () => { version = j.version; konflikt = false; dirty = true; d.close(); speichern(); };
    $('#k-andere').onclick = () => { merken(); doc = j.content; version = j.version; konflikt = false; merken(); d.close(); zeichnen(); vorschau(); status('Gespeichert'); };
}
window.addEventListener('beforeunload', (e) => { if (dirty) e.preventDefault(); });
document.addEventListener('keydown', (e) => { if (!(e.ctrlKey || e.metaKey) || e.target.closest('input,textarea')) return; if (e.key === 'z') { e.preventDefault(); springen(e.shiftKey ? 1 : -1); } if (e.key === 'y') { e.preventDefault(); springen(1); } });
$('#zurueck').onclick = () => springen(-1); $('#vor').onclick = () => springen(1);

// --- Vorschau über den gemeinsamen Renderer
let lauf = 0;
async function vorschau() {
    const n = ++lauf; let j; try { j = await anfrage(cfg.url + '/vorschau', { method: 'POST', body: JSON.stringify({ content: doc }), headers: { 'Content-Type': 'application/json' } }, 1); } catch { return; }
    const d = rahmen.contentDocument, s = d?.getElementById('seite'); if (n !== lauf || !s) return;
    const y = rahmen.contentWindow.scrollY; s.innerHTML = j.html; for (const [k, v] of Object.entries(j.attr)) s.setAttribute(k, v); s.dataset.schrift = doc.theme.schrift;
    d.getElementById('stil').textContent = j.css; rahmen.contentWindow.scrollTo(0, y);
    const w = $('#kontrast'); if (w) { const p = []; if (j.kontrast.text < 4.5) p.push(`Text und Hintergrund liegen zu nah beieinander (${j.kontrast.text} : 1, nötig 4,5 : 1).`); if (j.kontrast.akzent < 4.5) p.push(`Der Akzent ist für Text zu schwach (${j.kontrast.akzent} : 1). Auf der Seite nutzen wir dafür die Textfarbe.`); w.textContent = p.join(' '); w.hidden = !p.length; }
}
const zeige = (id) => { const s = rahmen.contentDocument?.querySelector(`[data-abschnitt="${id}"]`); s?.scrollIntoView({ block: 'start' }); };

// --- Felder
let nr = 0;
function feld(def, wert, setze) {
    const id = 'f' + ++nr, box = el('div', { class: 'feld' }), an = (v, s) => { setze(v); geaendert(s); };
    if (def.type === 'bool') return el('label', { class: 'wahl' }, el('input', { type: 'checkbox', checked: !!wert, onchange: (e) => an(e.target.checked, true) }), el('span', {}, def.label));
    if (def.type === 'list') return listenfeld(def, wert ?? [], setze);
    if (def.type === 'media') return medienfeld(def, wert ? [wert] : [], (v) => an(v[0] ?? null, true), false);
    if (def.type === 'medias') return medienfeld(def, wert ?? [], (v) => an(v, true), true);
    box.append(el('label', { for: id }, def.label));
    if (def.type === 'textarea') { const t = el('textarea', { id, rows: 5, oninput: (e) => an(e.target.value) }); t.value = wert ?? ''; box.append(t); }
    else if (def.type === 'select') box.append(el('select', { id, onchange: (e) => an(e.target.value, true) }, ...Object.entries(def.options).map(([k, v]) => el('option', { value: k, selected: k === wert }, v))));
    else box.append(el('input', { id, type: { date: 'date', datetime: 'datetime-local', url: 'url', color: 'color' }[def.type] ?? 'text', value: wert ?? '', placeholder: def.type === 'url' ? 'https://' : null, maxlength: def.max ?? 300, oninput: (e) => an(e.target.value) }));
    return box;
}
function listenfeld(def, liste, setze) {
    const box = el('fieldset', { class: 'feld liste' }, el('legend', {}, def.label)), neu = (f) => { f(); setze(liste); geaendert(true); zeichnen(); };
    liste.forEach((r, i) => box.append(el('div', { class: 'eintrag' }, el('p', { class: 'eintragkopf' }, el('b', {}, `${def.item} ${i + 1}`), el('span', {}, icon('↑', `${def.item} ${i + 1} nach oben`, () => neu(() => liste.splice(i - 1, 0, liste.splice(i, 1)[0])), i === 0), icon('↓', `${def.item} ${i + 1} nach unten`, () => neu(() => liste.splice(i + 1, 0, liste.splice(i, 1)[0])), i === liste.length - 1), icon('×', `${def.item} ${i + 1} entfernen`, () => neu(() => liste.splice(i, 1))))),
        ...Object.entries(def.fields).map(([k, d]) => feld(d, r[k], (v) => { r[k] = v; setze(liste); })))));
    box.append(el('button', { type: 'button', class: 'knopf leise klein', onclick: () => neu(() => liste.push(Object.fromEntries(Object.keys(def.fields).map((k) => [k, def.fields[k].type === 'color' ? '#8A9A7B' : ''])))) }, `${def.item} hinzufügen`));
    return box;
}
const icon = (z, label, f, aus = false) => el('button', { type: 'button', class: 'icon', 'aria-label': label, title: label, disabled: aus, onclick: f }, z);

// --- Medien
async function medienLaden() { try { medien = await anfrage(cfg.medien, { method: 'GET' }, 1); } catch { /* bleibt leer */ } }
const passt = (m, d) => m.status === 'ready' && m.kind === (d.kind ?? 'image');
function medienfeld(def, ids, setze, viele) {
    const box = el('fieldset', { class: 'feld medien' }, el('legend', {}, def.label)), s = el('small', { role: 'status' });
    const wahl = el('div', { class: 'raster' }), zeichne = () => wahl.replaceChildren(...[...ids, ...medien.filter((m) => passt(m, def) && !ids.includes(m.id)).map((m) => m.id)].map((id) => {
        const m = medien.find((x) => x.id === id), da = ids.includes(id); if (!m) return el('span');
        return el('button', { type: 'button', 'aria-pressed': da ? 'true' : 'false', 'aria-label': `${m.name}${da ? ', ausgewählt' : ''}`, onclick: () => { ids = da ? ids.filter((x) => x !== id) : viele ? [...ids, id] : [id]; setze(ids); zeichne(); } }, m.thumb ? el('img', { src: m.thumb, alt: '' }) : el('span', {}, m.name));
    }));
    zeichne();
    const f = el('input', { type: 'file', class: 'nur-sr', id: 'u' + ++nr, accept: (def.kind ?? 'image') + '/*' + (def.kind ? '' : ',.heic'), multiple: viele, onchange: async (e) => {
        for (const d of e.target.files) { try { const id = await hochladen(cfg.upload, d, {}, (a, t) => { s.textContent = t || `${d.name}: ${Math.round(a * 100)} %`; }); s.textContent = 'Wird geprüft und vorbereitet …';
            for (let i = 0; i < 90; i++) { await medienLaden(); const m = medien.find((x) => x.id === id); if (m?.status === 'ready') { ids = viele ? [...ids, id] : [id]; setze(ids); s.textContent = 'Fertig'; break; } if (m && m.status !== 'quarantine') { s.textContent = m.error ?? 'Diese Datei konnte nicht verwendet werden.'; break; } await new Promise((r) => setTimeout(r, 1500)); }
        } catch (x) { s.textContent = x.message; } } zeichne(); } });
    box.append(wahl, el('p', {}, f, el('label', { for: f.id, class: 'knopf leise klein' }, 'Hochladen')), s);
    const m = medien.find((x) => x.id === ids[0]); if (m && !viele && m.kind === 'image') box.append(details(m));
    if (viele && ids.length) box.append(el('details', {}, el('summary', {}, 'Bildtexte bearbeiten'), ...ids.map((i) => medien.find((x) => x.id === i)).filter(Boolean).map((x) => el('div', { class: 'eintrag' }, x.thumb ? el('img', { src: x.thumb, alt: '', class: 'mini' }) : null, details(x)))));
    return box;
}
function details(m) {
    let t; const p = (d) => { clearTimeout(t); t = setTimeout(async () => { Object.assign(m, await anfrage(`${cfg.medien.replace('.json', '')}/${m.id}`, { method: 'PATCH', body: JSON.stringify({ caption: m.caption, alt: m.alt, focus_x: m.fx, focus_y: m.fy, ...d }), headers: { 'Content-Type': 'application/json' } })); vorschau(); }, 500); };
    const tx = (l, k) => { const id = 'd' + ++nr; return el('div', { class: 'feld' }, el('label', { for: id }, l), el('input', { id, value: m[k] ?? '', maxlength: 300, oninput: (e) => { m[k] = e.target.value; p({}); } })); };
    const rg = (l, k, q) => { const id = 'd' + ++nr; return el('div', { class: 'feld' }, el('label', { for: id }, l), el('input', { id, type: 'range', min: 0, max: 100, value: m[k], oninput: (e) => { m[k] = +e.target.value; p({ [q]: m[k] }); } })); };
    return el('div', {}, tx('Bildunterschrift', 'caption'), tx('Beschreibung für Vorleseprogramme', 'alt'), rg('Ausschnitt waagerecht', 'fx', 'focus_x'), rg('Ausschnitt senkrecht', 'fy', 'focus_y'));
}

// --- Bereiche
const ansichten = {
    inhalt() {
        const c = doc.cover, S = cfg.schema, out = [el('h2', {}, 'Titel'), ...[['titel', 'Titel', 'text'], ['unterzeile', 'Unterzeile', 'text'], ['datum', cfg.em ? 'Lebensdaten (auch „um 1930“)' : 'Datum', 'text'], ['ort', 'Ort', 'text'], ['bild', cfg.em ? 'Porträt oder Titelbild' : 'Titelbild', 'media']].map(([k, l, t]) => feld({ label: l, type: t }, c[k], (v) => { c[k] = v; })), el('h2', {}, 'Abschnitte')];
        const bewege = (i, d) => { const [s] = doc.sections.splice(i, 1); doc.sections.splice(i + d, 0, s); geaendert(true); zeichnen(); $(`[data-s="${s.id}"] .greif`)?.focus(); };
        doc.sections.forEach((s, i) => {
            const auf = offen === s.id, name = s.title || S[s.type].name;
            out.push(el('div', { class: 'sektion' + (s.hidden ? ' aus' : ''), 'data-s': s.id },
                el('div', { class: 'sektionskopf' }, el('button', { type: 'button', class: 'greif', 'aria-expanded': auf ? 'true' : 'false', onclick: () => { offen = auf ? null : s.id; zeichnen(); if (!auf) zeige(s.id); $(`[data-s="${s.id}"] .greif`)?.focus(); } }, el('b', {}, name), el('small', {}, s.hidden ? `${S[s.type].name} · ausgeblendet` : S[s.type].name)), icon('↑', `${name} nach oben`, () => bewege(i, -1), i === 0), icon('↓', `${name} nach unten`, () => bewege(i, 1), i === doc.sections.length - 1)),
                auf ? el('div', { class: 'sektionsinhalt' }, feld({ label: 'Überschrift', type: 'text' }, s.title, (v) => { s.title = v; }), ...Object.entries(S[s.type].fields).map(([k, d]) => feld(d, s.data[k], (v) => { s.data[k] = v; })),
                    el('p', { class: 'reihe' }, el('button', { type: 'button', class: 'knopf leise klein', onclick: () => { s.hidden = !s.hidden; geaendert(true); zeichnen(); } }, s.hidden ? 'Einblenden' : 'Ausblenden'), el('button', { type: 'button', class: 'knopf leise klein', onclick: () => { const k = structuredClone(s); k.id = uid(); doc.sections.splice(i + 1, 0, k); offen = k.id; geaendert(true); zeichnen(); } }, 'Duplizieren'), el('button', { type: 'button', class: 'knopf warn klein', onclick: () => { doc.sections.splice(i, 1); offen = null; geaendert(true); zeichnen(); status('Entfernt. Mit „Rückgängig“ kommt der Abschnitt zurück.'); } }, 'Entfernen'))) : null));
        });
        const w = el('select', { id: 'neu-typ' }, ...Object.entries(S).map(([k, v]) => el('option', { value: k }, v.name)));
        out.push(el('div', { class: 'feld' }, el('label', { for: 'neu-typ' }, 'Abschnitt hinzufügen'), w), el('button', { type: 'button', class: 'knopf klein', onclick: () => { const t = w.value, s = { id: uid(), type: t, title: S[t].name, hidden: false, data: {} }; doc.sections.push(s); offen = s.id; geaendert(true); zeichnen(); } }, 'Hinzufügen'));
        return out;
    },
    design() {
        const t = doc.theme, V = cfg.vorlagen, w = (l, k, o) => feld({ label: l, type: 'select', options: o }, t[k], (v) => { t[k] = v; });
        return [el('h2', {}, 'Vorlage'), el('div', { class: 'vorlagen' }, ...Object.entries(V).map(([k, v]) => el('button', { type: 'button', 'aria-pressed': k === t.template ? 'true' : 'false', onclick: () => { Object.assign(t, { template: k, papier: v.papier, tinte: v.tinte, akzent: v.akzent, schrift: v.schrift, cover: v.cover, layout: v.layout }); geaendert(true); zeichnen(); } }, farbmuster(v), el('b', {}, v.name)))),
            el('h2', {}, 'Farben'), ...[['papier', 'Hintergrund'], ['tinte', 'Text'], ['akzent', 'Akzent']].map(([k, l]) => feld({ label: l, type: 'color' }, t[k].toLowerCase(), (v) => { t[k] = v; })), el('p', { id: 'kontrast', class: 'meldung neutral', role: 'status', hidden: true }),
            el('h2', {}, 'Schrift und Aufbau'), w('Schriftpaar', 'schrift', cfg.schriften), w('Titelbild', 'cover', cfg.cover), w('Seitenaufbau', 'layout', cfg.layouts), w('Abstände', 'abstand', cfg.abstand)];
    },
};
function farbmuster(v) { const n = 'http://www.w3.org/2000/svg', s = document.createElementNS(n, 'svg'); s.setAttribute('viewBox', '0 0 60 36'); s.setAttribute('aria-hidden', 'true'); for (const [x, w, f] of [[0, 60, v.papier], [36, 24, v.akzent], [8, 20, v.tinte]]) { const r = document.createElementNS(n, 'rect'); r.setAttribute('x', x); r.setAttribute('width', w); r.setAttribute('y', f === v.tinte ? 15 : 0); r.setAttribute('height', f === v.tinte ? 5 : 36); r.setAttribute('fill', f); s.append(r); } return s; }
function zeichnen() { const y = panel.scrollTop; panel.replaceChildren(...ansichten[ansicht]()); panel.scrollTop = y; if (ansicht === 'design') vorschau(); }
document.querySelectorAll('[data-ansicht]').forEach((b) => b.addEventListener('click', () => { ansicht = b.dataset.ansicht; document.querySelectorAll('[data-ansicht]').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false')); document.body.classList.remove('nurvorschau'); zeichnen(); }));
$('#mobil-vorschau')?.addEventListener('click', (e) => { const an = document.body.classList.toggle('nurvorschau'); e.currentTarget.textContent = an ? 'Bearbeiten' : 'Vorschau'; });
document.querySelectorAll('[data-breite]').forEach((b) => b.addEventListener('click', () => { rahmen.dataset.b = b.dataset.breite; document.querySelectorAll('[data-breite]').forEach((x) => x.setAttribute('aria-pressed', x === b ? 'true' : 'false')); }));
rahmen.addEventListener('load', () => rahmen.contentDocument.addEventListener('click', (e) => { const a = e.target.closest('a,button'); if (a) e.preventDefault(); const s = e.target.closest('[data-abschnitt]'); if (s && ansicht === 'inhalt') { offen = s.dataset.abschnitt; zeichnen(); $(`[data-s="${offen}"]`)?.scrollIntoView({ block: 'nearest' }); } }));
await medienLaden(); knoepfe(); zeichnen();
