// Ersetzt in der Klickvorschau den Server: Formulare führen zur nächsten Beispielseite, nichts wird gespeichert oder gesendet.
(() => {
    const V = window.VORSCHAU, $ = (s, r = document) => r.querySelector(s);
    const huelle = () => { let w = window; while (w !== w.parent) { w = w.parent; try { if (w.gehe) return w; } catch { return null; } } return null; };
    const gehe = (z) => huelle()?.gehe(z.replace('.html', ''));
    let zettel;
    const hinweis = (t) => { if (!zettel) { zettel = document.createElement('div'); zettel.setAttribute('role', 'status'); zettel.style.cssText = 'position:fixed;left:16px;right:16px;bottom:20px;margin:auto;max-width:30rem;padding:14px 18px;background:#1d1b19;color:#fff;font:16px/1.4 system-ui,sans-serif;border-radius:10px;z-index:9999;text-align:center'; document.body.append(zettel); } zettel.textContent = t; zettel.hidden = false; clearTimeout(zettel.t); zettel.t = setTimeout(() => { zettel.hidden = true; }, 3800); };
    window.confirm = () => true; window.alert = hinweis; window.print = () => hinweis('Drucken geht in der echten Anwendung. In der Vorschau ist es abgeschaltet.');
    Object.defineProperty(navigator, 'sendBeacon', { value: () => true });
    // Editor: gleiche Regeln wie App\Support\SiteRenderer
    const hell = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
    const kontrast = (a, b) => { const [x, y] = [hell(a), hell(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
    const SCHRIFTEN = {"newsreader": {"kopf": "'Newsreader Variable', Georgia, serif", "text": "'Figtree Variable', system-ui, sans-serif"}, "cormorant": {"kopf": "'Cormorant Garamond', Georgia, serif", "text": "'Jost', system-ui, sans-serif"}, "playfair": {"kopf": "'Playfair Display Variable', Georgia, serif", "text": "'Figtree Variable', system-ui, sans-serif"}, "garamond": {"kopf": "'EB Garamond Variable', Georgia, serif", "text": "'EB Garamond Variable', Georgia, serif"}, "marcellus": {"kopf": "'Marcellus', Georgia, serif", "text": "'Jost', system-ui, sans-serif"}, "jost": {"kopf": "'Jost', system-ui, sans-serif", "text": "'Jost', system-ui, sans-serif"}, "bricolage": {"kopf": "'Bricolage Grotesque Variable', system-ui, sans-serif", "text": "'Figtree Variable', system-ui, sans-serif"}};
    let start, grund, original;
    // Angaben aus dem Planer in den Beispielbaukasten übernehmen
    document.addEventListener('readystatechange', () => {
        const el = $('#editor-daten'), p = huelle()?.planung; if (document.readyState !== 'interactive' || !el || !p || original) return;
        const c = JSON.parse(el.textContent); original = structuredClone(c.doc); if (V.baukasten[p.brand] !== V.seite) { original = null; return; }
        c.doc.cover.titel = p.titel; for (const k of ['papier', 'akzent', 'tinte']) c.doc.theme[k] = p[k]; c.doc.theme.template = p.vorlage; if (p.datum) c.doc.cover.datum = new Date(p.datum + 'T12:00').toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' }); if (p.daten) c.doc.cover.datum = p.daten; if (p.ort) c.doc.cover.ort = p.ort;
        el.textContent = JSON.stringify(c); let n = 0; const takt = setInterval(() => { if (++n > 25 || $('#rahmen')?.contentDocument?.querySelector('h1')?.textContent.trim() === p.titel.trim()) clearInterval(takt); else if ($('#rahmen')?.contentDocument?.getElementById('seite')) $('#panel input')?.dispatchEvent(new Event('input', { bubbles: true })); }, 900);
    });
    addEventListener('planer:fertig', (e) => { e.preventDefault(); gehe(e.detail.weiter); });
    function rendern(doc) {
        const cfg = JSON.parse($('#editor-daten').textContent), d = $('#rahmen').contentDocument, s = d.getElementById('seite');
        if (!grund) { grund = s.cloneNode(true); start = original ?? cfg.doc; }
        const k = grund.cloneNode(true), haupt = $('.abschnitte', k) ?? $('main', k), alt = new Map(start.sections.map((x) => [x.id, x]));
        const tausch = (knoten, von, nach) => { if (!knoten || typeof von !== 'string' || von === nach || !von.trim()) return; const w = d.createTreeWalker(knoten, 4); const zeilen = von.split(/\n+/).map((x) => x.trim()).filter(Boolean), neu = String(nach ?? '').split(/\n+/).map((x) => x.trim()).filter(Boolean); while (w.nextNode()) { const t = w.currentNode, i = zeilen.indexOf(t.data.trim()); if (i >= 0) t.data = i === zeilen.length - 1 ? neu.slice(i).join('\n') : (neu[i] ?? ''); } };
        const tief = (knoten, a, b) => { if (typeof a === 'string') tausch(knoten, a, b); else if (a && typeof a === 'object') for (const x of Object.keys(a)) tief(knoten, a[x], b?.[x]); };
        const kopf = $('.cover', k); for (const x of ['titel', 'unterzeile', 'datum', 'ort']) tausch(kopf, start.cover[x], doc.cover[x]);
        const m = V.medien.find((x) => x.id === doc.cover.bild); if (m && doc.cover.bild !== start.cover.bild && $('img', kopf)) { $('img', kopf).removeAttribute('srcset'); $('img', kopf).src = m.thumb; }
        const teile = new Map([...k.querySelectorAll('[data-abschnitt]')].map((x) => [x.dataset.abschnitt, x])), eltern = teile.values().next().value?.parentNode ?? haupt; teile.forEach((x) => x.remove());
        for (const x of doc.sections) { if (x.hidden) continue; let t = teile.get(x.id); if (t) { const a = alt.get(x.id); if (a) { tausch($('h2', t), a.title, x.title); tief(t, a.data, x.data); } } else { t = d.createElement('section'); t.className = 'abschnitt'; t.dataset.abschnitt = x.id; const i = d.createElement('div'), h = d.createElement('h2'), p = d.createElement('p'); i.className = 'innen'; h.textContent = x.title; p.textContent = 'Neuer Abschnitt. Der Inhalt erscheint in der echten Anwendung.'; i.append(h, p); t.append(i); } eltern.append(t); }
        const t = doc.theme, w = (a, b) => kontrast(a, b), f = SCHRIFTEN[t.schrift], auf = w(t.akzent, '#FFFFFF') >= w(t.akzent, '#1A1A1A') ? '#FFFFFF' : '#1A1A1A', dunkel = w(t.papier, '#FFFFFF') > w(t.papier, '#000000');
        return { html: k.innerHTML, attr: { 'data-vorlage': t.template, 'data-cover': t.cover, 'data-layout': t.layout, 'data-abstand': t.abstand, 'data-grau': ["schwarzweiss"].includes(t.template) ? '1' : '0' }, kontrast: { text: Math.round(w(t.papier, t.tinte) * 10) / 10, akzent: Math.round(w(t.papier, t.akzent) * 10) / 10 },
            css: `:root:root{--papier:${t.papier};--tinte:${t.tinte};--akzent:${t.akzent};--auf-akzent:${auf};--akzent-text:${w(t.akzent, t.papier) >= 4.5 ? t.akzent : t.tinte};--kopf:${f.kopf};--text:${f.text};color-scheme:${dunkel ? 'dark' : 'light'}}` };
    }
    const echt = window.fetch.bind(window), antwort = (j, status = 200) => Promise.resolve(new Response(JSON.stringify(j), { status, headers: { 'Content-Type': 'application/json' } })); let version = 100;
    let schub = 0, licht = null;
    window.fetch = (u, o = {}) => {
        u = String(u?.url ?? u);
        // Leinwand: alle sechs Sekunden kommen Bilder dazu, danach setzt sich der letzte Stein ein
        if (u.endsWith('/mosaik.json')) { if (!V.mosaik) return Promise.reject(new Error('Vorschau')); const n = 40 + ++schub * 6; return antwort({ ...V.mosaik, teile: V.mosaik.teile.slice(0, n), fertig: n > V.mosaik.teile.length + 6 }); }
        // Lichtermeer: Auf dem Gästehandy startet das Licht von allein, am Pult per Knopf
        if (/\/(licht\.json(\?.*)?|live\/licht)$/.test(u)) { const j = Date.now(), pult = $('[data-pult]'); if (o.body?.get) licht = o.body.get('aktion') === 'stopp' ? null : { start: j + 6000, ende: j + 6000 + o.body.get('minuten') * 60000, programm: o.body.get('programm') }; else if (!pult && !licht && $('[data-flaeche][open]')) { licht = { start: j + 6000, ende: j + 126000, programm: 'welle' }; } const s = JSON.parse($('[data-licht] [data-stand], [data-pult] [data-stand]').textContent); return antwort({ jetzt: j, an: !!licht, start: null, ende: null, programm: 'welle', farben: s.farben, dabei: 47, ...licht }); }
        if (u.endsWith('/medien.json')) return antwort(V.medien ?? []); if (u.endsWith('wand.json')) return V.wand ? antwort(V.wand) : Promise.reject(new Error('Vorschau'));
        if (u.endsWith('/editor-vorschau/vorschau')) return antwort(rendern(JSON.parse(o.body).content)); if (u.endsWith('/editor-vorschau')) return antwort({ version: ++version });
        const pl = u.match(/([\w-]+-planen)(?:\.html)?(?:[?#].*)?$/); if (pl && (!o.method || o.method === 'GET')) return huelle().holeSeite(pl[1]).then((h) => new Response(h));
        const an = u.match(/\/(eventvault|evermemory)\/planen$/); if (an) { const f = Object.fromEntries(o.body); huelle().planung = { ...f, brand: an[1] }; return antwort({ weiter: f.weg === 'selbst' ? V.baukasten[an[1]] : `anfrage-${an[1]}-${f.weg}.html`, upload: '/planer-upload', fertig: '/planer-fertig' }); }
        if (u.endsWith('/planer-upload')) return antwort({ upload: 'x', received: 1, chunk: 1, media: 'vorschau' }); if (u.endsWith('/planer-fertig')) return antwort({ ok: true });
        if (o.method && o.method !== 'GET') return antwort({ message: 'Hochladen geht in der Klickvorschau nicht.' }, 422);
        return echt(u, o);
    };
    addEventListener('click', (e) => { const z = e.target.closest?.('[data-gehe-zu]'); if (z) { e.preventDefault(); e.stopImmediatePropagation(); gehe(z.dataset.geheZu); return; } const a = e.target.closest?.('a'); if (!a || a.matches('[data-planer]')) return; const h = a.getAttribute('href') ?? ''; if (h.startsWith('#nicht-in-vorschau')) { e.preventDefault(); e.stopImmediatePropagation(); hinweis('Diese Datei oder Seite gibt es nur in der echten Anwendung.'); } else if (/^[\w-]+\.html/.test(h)) { e.preventDefault(); if (a.closest('#seite') && window.parent !== huelle()) return; const [n, anker] = h.split('#'); if (n === V.seite && anker) springe(anker); else gehe(h); } else if (/^#./.test(h)) { e.preventDefault(); springe(h.slice(1)); } }, true);
    const springe = (id) => { const z = document.getElementById(id); z?.scrollIntoView(); if (z?.tabIndex >= 0 || z?.hasAttribute('tabindex')) z.focus({ preventScroll: true }); };
    addEventListener('submit', (e) => {
        const f = e.target; if (f.matches('[data-planer-form]')) return; if ($('[data-werkzeug]') && !/^\/(abmelden|kontakt)/.test(f.getAttribute('action') ?? '')) return;
        if (f.method === 'dialog' || f.closest('[data-pult]')) return; e.preventDefault(); e.stopImmediatePropagation(); const akt = f.getAttribute('action') ?? '';
        if (akt === '/abmelden') { gehe('start.html'); return; }
        let z = V.flow; const d = new FormData(f, e.submitter); if (e.submitter?.name) d.set(e.submitter.name, e.submitter.value);
        if (z && typeof z === 'object') { const w = [...d.values()].filter((x) => typeof x === 'string'); if (/kauf-[23]/.test(V.seite) && f.elements.agb) z = z.bezahlen; else if (V.seite === 'kauf-4-zahlung.html') z = w.includes('paid') ? z.paid : null; else { const t = Object.keys(z).find((k) => k && (w.includes(k) || akt.endsWith('/' + k))); z = t ? z[t] : /freigabe/.test(V.seite) ? null : z['']; } }
        if (z) gehe(z); else hinweis('Klickvorschau: Hier wird nichts gespeichert oder gesendet.');
    }, true);
    // Beim Laden sofort springen und einmal nachsetzen, wenn Bilder und Schriften die Höhe noch verändert haben
    const anfang = () => { const a = location.hash.split('~')[1]; if (!a) return; const los = () => document.getElementById(a)?.scrollIntoView({ behavior: 'instant' }); los(); setTimeout(los, 500); };
    if (document.readyState === 'complete') anfang(); else { let da = false; const einmal = () => { if (!da) { da = true; anfang(); } }; addEventListener('load', einmal); document.addEventListener('readystatechange', () => document.readyState === 'complete' && einmal()); }
})();
