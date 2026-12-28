// Geführter Planer: ein Schritt nach dem anderen, im Fenster oder auf eigener Seite.
import { hochladen, anfrage } from './upload.js';
const euro = (c) => (c / 100).toLocaleString('de-DE', { style: 'currency', currency: 'EUR' });
const hell = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4)); return .2126 * r + .7152 * g + .0722 * b; };
const kontrast = (a, b) => { const [x, y] = [hell(a), hell(b)].sort((m, n) => n - m); return (x + .05) / (y + .05); };
const MAX = 30;

export function starten(form, { anlass, weg, vorlage, titel: name } = {}) {
    const $ = (s) => form.querySelector(s), $$ = (s) => [...form.querySelectorAll(s)];
    const D = JSON.parse($('[data-planer-daten]').textContent), du = (a, b) => (D.ev ? a : b);
    const schritte = $$('.schritt'), wege = $$('[data-weg] li'), leib = $('.planerleib');
    const [zurueck, weiter, senden, fehler] = ['zurueck', 'weiter', 'senden', 'fehler'].map((n) => $(`[data-${n}]`));
    const wert = (n) => form.elements[n]?.value ?? '', viele = (n) => $$(`[name="${n}"]:checked`).map((x) => x.value);
    const text = (el) => el?.closest('label').querySelector('b').textContent ?? '';
    let jetzt = 0, weitester = 0, eigeneFunktionen = false, eigeneFarben = false, laeuft = false, fotos = [], titel = null;
    const speicher = 'planer:' + form.getAttribute('action');

    // Nur für diese Sitzung merken, damit ein versehentliches Schließen nichts kostet
    const merken = () => { try { sessionStorage.setItem(speicher, JSON.stringify({ d: [...new FormData(form)].filter(([k, v]) => typeof v === 'string' && !['_token', 'website'].includes(k)), eigeneFunktionen, eigeneFarben })); } catch { /* voller oder gesperrter Speicher ist kein Hindernis */ } };
    const laden = () => {
        let s; try { s = JSON.parse(sessionStorage.getItem(speicher)); } catch { return; }
        if (!s) return;
        ({ eigeneFunktionen, eigeneFarben } = s);
        if (eigeneFunktionen) $$('[name="funktionen[]"]').forEach((x) => { x.checked = false; });
        s.d.forEach(([k, v]) => { const f = $$(`[name="${CSS.escape(k)}"]`); f.forEach((x) => { if (['radio', 'checkbox'].includes(x.type)) { if (x.value === v) x.checked = true; } else x.value = v; }); });
    };

    // Ehrlich bleiben: zeigen, welche Funktionen das größere Paket nötig machen
    const spar = (p, f, g) => {
        const k = D.pakete[D.pakete.indexOf(p) - 1]; if (!k || g > k.gaeste) return '';
        const zuviel = f.filter((x) => !k.features.includes(x)).map((x) => text($(`[name="funktionen[]"][value="${x}"]`)));
        return ` Ohne ${zuviel.length > 1 ? zuviel.slice(0, -1).join(', ') + ' und ' : ''}${zuviel.at(-1)} genügt ${k.name} für ${euro(k.preis)}.`;
    };
    const paket = () => {
        const f = viele('funktionen[]'), g = +wert('gaeste') || 0, p = D.pakete.find((x) => f.every((k) => x.features.includes(k)) && g <= x.gaeste);
        $('[data-paket]').textContent = p ? `Dafür reicht ${p.name}: ${euro(p.preis)} einmalig für ${p.zeit}.${spar(p, f, g)}` : `Für ${g} Gäste machen wir ${du('euch', 'Ihnen')} ein eigenes Angebot.`;
        $('[data-selbstpreis]').textContent = p ? euro(p.preis) : 'auf Anfrage';
        return p;
    };
    const vorschlagen = () => { if (eigeneFunktionen) return; const v = D.vorschlag[viele('anlass')[0]] ?? []; $$('[name="funktionen[]"]').forEach((x) => { x.checked = v.includes(x.value); }); };
    const farben = (f) => ['papier', 'akzent', 'tinte'].forEach((k, i) => { form.elements[k].value = f[i].toLowerCase(); });
    const probe = () => {
        const p = $('[data-probe]'), [a, b, c] = ['papier', 'akzent', 'tinte'].map(wert);
        p.style.setProperty('--p-papier', a); p.style.setProperty('--p-akzent', b); p.style.setProperty('--p-tinte', c); p.style.setProperty('--p-aufakzent', kontrast(b, '#ffffff') >= 4.5 ? '#ffffff' : '#1f1b18');
        $('[data-kontrast]').hidden = kontrast(a, c) >= 4.5;
        $$('.palette').forEach((x) => x.setAttribute('aria-pressed', x.dataset.farben.toLowerCase() === [a, b, c].join(',').toLowerCase()));
        $('[data-probetitel]').textContent = wert('titel') || du('Eure Feier', 'Name');
        $('[data-probedatum]').textContent = [wert('datum') && new Date(wert('datum') + 'T12:00').toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' }), wert('ort') || wert('daten')].filter(Boolean).join(' · ') || du('Datum und Ort', 'Lebensdaten');
        const t = fotos.find((x) => x.id === titel);
        if (t?.bild) $('.probebild img').src = t.url;
    };
    const zeigFotos = () => {
        $('[data-fotoliste]').replaceChildren(...fotos.map((f) => {
            const li = document.createElement('li'); li.classList.toggle('titel', f.id === titel);
            let b; if (f.bild) { b = document.createElement('img'); b.src = f.url; b.alt = ''; b.onerror = () => { f.bild = false; zeigFotos(); }; } else { b = document.createElement('span'); b.className = 'ohnebild'; b.textContent = f.datei.name; }
            const t = document.createElement('button'), w = document.createElement('button');
            t.type = w.type = 'button'; t.dataset.titel = ''; t.textContent = f.id === titel ? '★ Titelbild' : 'Als Titelbild'; t.setAttribute('aria-pressed', f.id === titel); w.textContent = 'Entfernen'; w.setAttribute('aria-label', `${f.datei.name} entfernen`);
            t.onclick = () => { titel = f.id; zeigFotos(); probe(); };
            w.onclick = () => { fotos = fotos.filter((x) => x !== f); URL.revokeObjectURL(f.url); if (titel === f.id) titel = fotos[0]?.id ?? null; zeigFotos(); probe(); $('[data-fotos]').focus(); };
            li.append(b, t, w); return li;
        }));
    };
    const fotosDazu = (liste) => {
        const frei = MAX - fotos.length, neu = [...liste].filter((d) => d.type.startsWith('image/') || /\.hei[cf]$/i.test(d.name));
        neu.slice(0, frei).forEach((datei) => fotos.push({ id: crypto.randomUUID?.() ?? String(Math.random()), datei, url: URL.createObjectURL(datei), bild: true }));
        titel ??= fotos[0]?.id ?? null;
        $('[data-fotohinweis]').textContent = neu.length > frei ? `${MAX} Bilder sind hier das Maximum. Weitere ${du('könnt ihr', 'können Sie')} später ergänzen.` : (fotos.length ? `${fotos.length} ${fotos.length === 1 ? 'Bild' : 'Bilder'} ausgewählt.` : '');
        zeigFotos(); probe();
    };

    const uebersicht = () => {
        const z = [[D.ev ? 'Anlass' : 'Gedenkseite', text($('[name=anlass]:checked'))], [D.ev ? 'Name der Feier' : 'Name', wert('titel')], ['Datum', wert('datum') && new Date(wert('datum') + 'T12:00').toLocaleDateString('de-DE')], ['Lebensdaten', wert('daten')], ['Gäste', wert('gaeste')], ['Ort', wert('ort')], ['Vorlage', text($('[name=vorlage]:checked'))], ['Farben', ['papier', 'akzent', 'tinte'].map(wert)], ['Funktionen', $$('[name="funktionen[]"]:checked').map(text).join(', ')], ['Bilder', fotos.length || ''], [du('Euer Weg', 'Ihr Weg'), text($('[name=weg]:checked'))]];
        $('[data-uebersicht] dl').replaceChildren(...z.filter(([, w]) => w).map(([n, w]) => { const d = document.createElement('div'), a = document.createElement('dt'), b = document.createElement('dd'); a.textContent = n; if (Array.isArray(w)) w.forEach((f) => { const p = document.createElement('span'); p.className = 'farbpunkt'; p.style.background = f; b.append(p); }); else b.textContent = w; d.append(a, b); return d; }));
        $('[data-uebersicht]').hidden = false;
    };
    const kontaktregeln = () => {
        const w = viele('weg')[0];
        form.elements.name.required = form.elements.email.required = w !== 'selbst'; form.elements.telefon.required = w === 'beratung';
        [['name', du('Dein Name', 'Ihr Name')], ['email', 'E-Mail'], ['telefon', 'Telefon']].forEach(([n, t]) => { $(`[for="f-${n}"]`).textContent = t + (form.elements[n].required ? '' : ' (freiwillig)'); });
        $('[data-nurberatung]').hidden = w !== 'beratung';
        $('[data-kontakttext]').textContent = { selbst: du('Der Baukasten öffnet sich gleich. Kontaktdaten braucht ihr nur, wenn wir helfen sollen.', 'Der Baukasten öffnet sich gleich. Kontaktdaten brauchen Sie nur, wenn wir helfen sollen.'), design: du('Schaut noch einmal über alles. Danach melden wir uns bei euch. Die Anfrage kostet nichts.', 'Sehen Sie noch einmal über alles. Danach melden wir uns bei Ihnen. Die Anfrage kostet nichts.'), beratung: du('Unter welcher Nummer erreichen wir euch?', 'Unter welcher Nummer erreichen wir Sie?') }[w];
        senden.textContent = { selbst: 'Baukasten öffnen', design: 'Designanfrage absenden', beratung: 'Rückruf anfragen' }[w];
    };

    const melde = (t, feld) => { fehler.textContent = t; if (feld) { feld.setAttribute?.('aria-invalid', 'true'); feld.focus(); } };
    const pruefen = (i) => {
        for (const f of schritte[i].querySelectorAll('input, textarea, select')) {
            f.removeAttribute('aria-invalid');
            if (f.checkValidity()) continue;
            const n = f.closest('.feld')?.querySelector('label')?.textContent;
            melde(f.type === 'radio' ? du('Bitte tippt eine Möglichkeit an.', 'Bitte wählen Sie eine Möglichkeit.') : f.validity.valueMissing ? `Hier fehlt noch etwas: ${n}` : f.type === 'email' ? 'Die E-Mail-Adresse sieht nicht vollständig aus.' : `Bitte „${n}“ noch einmal ansehen.`, f);
            return false;
        }
        fehler.textContent = ''; return true;
    };
    const geh = (i, fokus = true) => {
        jetzt = Math.max(0, Math.min(i, schritte.length - 1)); weitester = Math.max(weitester, jetzt);
        schritte.forEach((s, n) => { s.hidden = n !== jetzt; });
        wege.forEach((w, n) => { w.className = n === jetzt ? 'jetzt' : n < jetzt || n <= weitester ? 'fertig' : ''; const b = w.firstElementChild; b.disabled = n > weitester; n === jetzt ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); });
        const ende = jetzt === schritte.length - 1;
        zurueck.hidden = jetzt === 0; weiter.hidden = ende; senden.hidden = !ende; fehler.textContent = '';
        $('[data-stand]').textContent = `Schritt ${jetzt + 1} von ${schritte.length}: ${schritte[jetzt].dataset.schritt}`;
        paket(); probe(); kontaktregeln(); if (ende) uebersicht();
        leib.scrollTop = 0; if (fokus) schritte[jetzt].querySelector('legend').focus({ preventScroll: leib.scrollHeight > leib.clientHeight });
        merken();
    };

    const absenden = async () => {
        if (laeuft) return;
        for (let i = 0; i < schritte.length; i++) if (!schritte[i].hidden || [...schritte[i].querySelectorAll('input')].some((x) => !x.checkValidity())) { if (i !== jetzt) geh(i); if (!pruefen(i)) return; }
        laeuft = true; senden.disabled = zurueck.disabled = true; const alt = senden.textContent; senden.textContent = 'Einen Moment …';
        const frei = () => { laeuft = false; senden.disabled = zurueck.disabled = false; senden.textContent = alt; };
        let a;
        try {
            const r = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } }); a = await r.json().catch(() => ({}));
            if (!r.ok) {
                frei();
                const [n, t] = Object.entries(a.errors ?? {})[0] ?? [];
                if (n) { const f = $(`[name="${n.split('.')[0]}"], [name="${n.split('.')[0]}[]"]`), s = schritte.findIndex((x) => x.contains(f)); if (s >= 0) geh(s); return melde(t[0], f); }
                return melde(r.status === 419 ? 'Die Seite war lange offen. Bitte einmal neu laden, die Angaben bleiben erhalten.' : r.status === 429 ? 'Gerade kommen viele Anfragen an. Bitte in ein paar Minuten noch einmal versuchen.' : 'Das hat nicht geklappt. Bitte noch einmal versuchen.');
            }
        } catch { frei(); return melde('Keine Verbindung zum Internet. Die Angaben sind noch da, bitte noch einmal versuchen.'); }
        if (fotos.length) {
            const bar = document.createElement('progress'); bar.max = fotos.length; bar.value = 0; bar.setAttribute('aria-label', 'Bilder werden übertragen'); fehler.replaceWith(bar);
            const ids = []; let kaputt = 0;
            for (const [i, f] of fotos.entries()) {
                senden.textContent = `Bild ${i + 1} von ${fotos.length} …`;
                try { const id = await hochladen(a.upload, f.datei, {}, (x) => { bar.value = i + x; }); ids.push(id); if (f.id === titel) titel = id; } catch { kaputt++; }
                bar.value = i + 1;
            }
            if (ids.length) await anfrage(a.fertig, { method: 'POST', body: JSON.stringify({ fotos: ids, titelbild: ids.includes(titel) ? titel : ids[0] }), headers: { 'Content-Type': 'application/json' } }, 3).catch(() => { kaputt = fotos.length; });
            if (kaputt) alert(`${kaputt} ${kaputt === 1 ? 'Bild konnte' : 'Bilder konnten'} nicht übertragen werden. Alle anderen Angaben sind angekommen. ${du('Ihr könnt', 'Sie können')} Bilder im Entwurf nachreichen.`);
        }
        try { sessionStorage.removeItem(speicher); } catch { /* egal */ }
        form.dispatchEvent(new CustomEvent('planer:fertig', { bubbles: true, cancelable: true, detail: a })) && location.assign(a.weiter);
    };

    form.addEventListener('submit', (e) => { e.preventDefault(); if (jetzt < schritte.length - 1) { if (pruefen(jetzt)) geh(jetzt + 1); } else absenden(); });
    weiter.addEventListener('click', () => { if (pruefen(jetzt)) geh(jetzt + 1); });
    zurueck.addEventListener('click', () => geh(jetzt - 1));
    form.addEventListener('click', (e) => {
        const g = e.target.closest('[data-gehe]'), z = e.target.closest('[data-zahl]'), p = e.target.closest('.palette');
        if (g && (+g.dataset.gehe < jetzt || pruefen(jetzt))) geh(+g.dataset.gehe);
        if (z) { const f = form.elements.gaeste; f.value = Math.min(5000, Math.max(1, (+f.value || 0) + +z.dataset.zahl)); paket(); merken(); }
        if (p) { farben(p.dataset.farben.split(',')); eigeneFarben = true; probe(); merken(); }
        // Mit Maus oder Finger genügt beim Anlass ein Tipp, mit der Tastatur entscheidet „Weiter“
        if (e.target.name === 'anlass' && e.target.dataset.zeiger) { delete e.target.dataset.zeiger; setTimeout(() => jetzt === 0 && geh(1), 260); }
    });
    $$('[name=anlass]').forEach((x) => x.closest('label').addEventListener('pointerup', () => { x.dataset.zeiger = '1'; }));
    form.addEventListener('input', (e) => { const n = e.target.name; if (e.target.getAttribute('aria-invalid')) { e.target.removeAttribute('aria-invalid'); fehler.textContent = ''; } if (['papier', 'akzent', 'tinte'].includes(n)) eigeneFarben = true; probe(); paket(); merken(); });
    form.addEventListener('change', (e) => {
        const n = e.target.name;
        if (n === 'anlass') vorschlagen();
        if (n === 'funktionen[]') eigeneFunktionen = true;
        if (n === 'vorlage' && !eigeneFarben) farben(e.target.dataset.farben.split(','));
        if (n === 'weg') kontaktregeln();
        if (e.target.matches('[data-fotos]')) { fotosDazu(e.target.files); e.target.value = ''; }
        paket(); probe(); merken();
    });
    const ab = $('.ablage');
    ['dragover', 'dragleave', 'drop'].forEach((t) => ab.addEventListener(t, (e) => { e.preventDefault(); ab.classList.toggle('drueber', t === 'dragover'); if (t === 'drop') fotosDazu(e.dataTransfer.files); }));

    laden();
    const waehle = (n, v) => { const x = v && $$(`[name=${n}]`).find((e) => e.value === v); if (x) x.checked = true; return !!x; };
    const vorgabe = (o) => { waehle('weg', o.weg); if (o.titel) form.elements.titel.value = o.titel; if (waehle('vorlage', o.vorlage)) { eigeneFarben = false; farben($('[name=vorlage]:checked').dataset.farben.split(',')); } const d = waehle('anlass', o.anlass); vorschlagen(); return d; };
    const da = vorgabe({ anlass, weg, vorlage, titel: name });
    geh(da ? 1 : 0, false);
    return { oeffnen: (o) => { const d = vorgabe(o); geh(d ? 1 : jetzt, false); }, fokus: () => schritte[jetzt].querySelector('legend').focus() };
}
