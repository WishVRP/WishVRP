// Lebendes Mosaik: zeichnet auf eine Leinwand. Farbvergleich passiert auf dem Server, hier wird nur gemalt.
const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
const sanft = (t) => 1 - (1 - t) ** 3, klemm = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const bild = (url) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = url; });
const deckend = (i, v) => { const b = i.naturalWidth, h = i.naturalHeight; return b / h > v ? [(b - h * v) / 2, 0, h * v, h] : [0, (h - b / v) / 2, b, b / v]; };

export function starten(w) {
    const c = w.querySelector('canvas'), x = c.getContext('2d'), wand = w.dataset.mosaik === 'wand', ansage = w.querySelector('[data-ansage]'), zahl = w.querySelector('[data-zahl]'), von = w.querySelector('[data-von]');
    let d = JSON.parse(w.querySelector('[data-stand]').textContent), ziel = null, zielUrl = null, k = 0, plaetze = new Map(), fliegend = [], warte = [], hell = null, finale = 0, vollbild = 0, laeuft = false, ersteRunde = true;
    const fotos = new Map(), n = () => d.spalten * d.zeilen;
    const hinter = document.createElement('canvas'), hx = hinter.getContext('2d');

    const masse = () => {
        const b = w.querySelector('[data-rahmen]').getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
        const breite = Math.min(b.width, wand ? b.height * d.spalten / d.zeilen : Infinity);
        k = Math.max(4, Math.floor(breite * dpr / d.spalten)); c.width = hinter.width = k * d.spalten; c.height = hinter.height = k * d.zeilen; c.style.width = `${c.width / dpr}px`; c.style.height = `${c.height / dpr}px`; alles();
    };
    const teil = (ctx, img, sx, sy, g, a, X = sx, Y = sy, G = g) => { // sx/sy: Platz im Bild, X/Y/G: wo gezeichnet wird
        ctx.drawImage(img, ...deckend(img, 1), X, Y, G, G);
        if (ziel && a > 0) { const [ox, oy, ob, oh] = deckend(ziel, d.spalten / d.zeilen), f = ob / c.width, e = oh / c.height; ctx.globalAlpha = a; ctx.drawImage(ziel, ox + sx * f, oy + sy * e, g * f, g * e, X, Y, G, G); ctx.globalAlpha = 1; }
    };
    const ort = (p, geteilt) => { const i = p % n(), v = Math.floor(p / n()), X = i % d.spalten * k, Y = Math.floor(i / d.spalten) * k; return geteilt ? [X + v % 2 * k / 2, Y + Math.floor(v / 2) * k / 2, k / 2] : [X, Y, k]; };
    const DECK = .5;
    const feld = (i) => {
        const X = i % d.spalten * k, Y = Math.floor(i / d.spalten) * k, g = plaetze.get(i);
        hx.fillStyle = (i + Math.floor(i / d.spalten)) % 2 ? '#241d1a' : '#2a221e'; hx.fillRect(X, Y, k, k);
        if (!g) return;
        const da = g.filter((t) => fotos.get(t.id)); if (!da.length) return;
        if (da.length === 1) teil(hx, fotos.get(da[0].id), X, Y, k, DECK);
        else for (let v = 0; v < 4; v++) teil(hx, fotos.get(da[v % da.length].id), X + v % 2 * k / 2, Y + Math.floor(v / 2) * k / 2, k / 2, DECK);
    };
    const alles = () => { for (let i = 0; i < n(); i++) feld(i); if (d.fertig && finale >= 1) fuellen(1); malen(); };
    const fuellen = (anteil) => { // Lücken schließen sich mit Wiederholungen, Reihenfolge fest gemischt
        const l = [...fotos.values()].filter(Boolean); if (!l.length) return;
        const frei = []; for (let i = 0; i < n(); i++) if (!plaetze.has(i)) frei.push(i);
        frei.sort((a, b) => (a * 7919 % 1009) - (b * 7919 % 1009)).slice(0, Math.ceil(frei.length * anteil)).forEach((i) => teil(hx, l[(i * 7 + Math.floor(i / d.spalten)) % l.length], i % d.spalten * k, Math.floor(i / d.spalten) * k, k, DECK));
    };
    const malen = () => {
        x.drawImage(hinter, 0, 0);
        if (ziel && vollbild > 0) { x.globalAlpha = vollbild; x.drawImage(ziel, ...deckend(ziel, d.spalten / d.zeilen), 0, 0, c.width, c.height); x.globalAlpha = 1; }
        for (const f of fliegend) {
            const t = klemm((performance.now() - f.start) / f.dauer), [X, Y, g] = ort(f.t.platz, f.geteilt), s = f.start0, a = t < .35 ? 0 : sanft((t - .35) / .65), auf = sanft(klemm(t / .25));
            const G = (s.g + (g - s.g) * a) * (.6 + .4 * auf), mx = s.x + (X + g / 2 - s.x) * a, my = s.y + (Y + g / 2 - s.y) * a;
            x.save(); x.globalAlpha = auf; x.translate(mx, my); x.rotate((1 - a) * s.dreh); x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 24 * (1 - a); x.fillStyle = '#fff'; const r = G * .04 * (1 - a); x.fillRect(-G / 2 - r, -G / 2 - r, G + 2 * r, G + 2 * r); x.shadowBlur = 0; x.drawImage(f.img, ...deckend(f.img, 1), -G / 2, -G / 2, G, G); x.restore();
        }
        if (hell) { const puls = ruhig ? 1 : .65 + .35 * Math.sin(performance.now() / 420); x.fillStyle = 'rgba(15,10,8,.62)'; x.fillRect(0, 0, c.width, c.height); for (const t of hell) { const img = fotos.get(t.id); if (!img) continue; const [X, Y, g] = ort(t.platz, (plaetze.get(t.platz % n()) ?? []).length > 1), G = g * 1.5; x.drawImage(img, ...deckend(img, 1), X + g / 2 - G / 2, Y + g / 2 - G / 2, G, G); x.strokeStyle = `rgba(255,214,130,${puls})`; x.lineWidth = Math.max(2, k * .12); x.strokeRect(X + g / 2 - G / 2, Y + g / 2 - G / 2, G, G); } }
    };
    const schleife = () => {
        const jetzt = performance.now(); let weiter = false;
        fliegend = fliegend.filter((f) => { if (jetzt - f.start < f.dauer) return true; feld(f.t.platz % n()); return false; });
        if (fliegend.length || (hell && !ruhig)) weiter = true;
        malen(); if (weiter) requestAnimationFrame(schleife); else laeuft = false;
    };
    const los = () => { if (!laeuft) { laeuft = true; requestAnimationFrame(schleife); } };

    const naechstes = () => { // neue Bilder kommen einzeln, damit jedes seinen Auftritt hat
        if (!warte.length || fliegend.length > 2) return;
        const t = warte.shift(), img = fotos.get(t.id); if (!img) return;
        const i = t.platz % n(), g = plaetze.get(i) ?? []; g.push(t); plaetze.set(i, g); zaehlen();
        if (von) von.textContent = t.von ? `Gerade dazugekommen: ein Bild von ${t.von}` : 'Gerade ist ein Bild dazugekommen';
        if (ruhig) { feld(i); malen(); return; }
        fliegend.push({ t, img, geteilt: g.length > 1, start: performance.now(), dauer: 3400, start0: { x: c.width * (.3 + Math.random() * .4), y: c.height * (.35 + Math.random() * .3), g: Math.min(c.width, c.height) * .52, dreh: (Math.random() - .5) * .35 } }); los();
    };
    const zaehlen = () => { const v = [...plaetze.keys()].length; if (zahl) zahl.textContent = d.fertig ? `Fertig. ${d.teile.length} Bilder, ein Moment.` : `${v} von ${n()} Teilen`; };

    const schluss = async () => {
        if (finale) return; finale = .01; warte.splice(0).forEach((t) => { const i = t.platz % n(), g = plaetze.get(i) ?? []; g.push(t); plaetze.set(i, g); feld(i); }); zaehlen();
        if (ruhig || ersteRunde) { finale = 1; fuellen(1); malen(); return; }
        await new Promise((ok) => { const s = performance.now(), l = () => { const t = klemm((performance.now() - s) / 4200); fuellen(t); malen(); if (t < 1) requestAnimationFrame(l); else ok(); }; l(); });
        finale = 1; if (ansage) { ansage.textContent = 'Das seid ihr. Zusammen.'; ansage.classList.add('an'); setTimeout(() => ansage.classList.remove('an'), 9000); } atmen();
    };
    // Nach dem Ende blendet das ganze Foto alle 20 Sekunden kurz auf
    const atmen = () => { if (ruhig || !wand) return; const s = performance.now(), l = () => { if (!d.fertig) { vollbild = 0; malen(); return; } const t = (performance.now() - s) / 1000 % 20; vollbild = t < 3 ? t / 3 * .9 : t < 8 ? .9 : t < 11 ? .9 * (1 - (t - 8) / 3) : 0; if (t < 11.2) malen(); requestAnimationFrame(l); }; l(); };

    const uebernehmen = async (neu, sofort) => {
        const umbau = neu.spalten !== d.spalten || neu.zeilen !== d.zeilen, wieder = d.fertig && !neu.fertig; d = neu;
        const zpfad = d.ziel?.split('?')[0]; if (zpfad !== zielUrl) { zielUrl = zpfad; ziel = d.ziel ? await bild(d.ziel) : null; }
        const da = new Map(d.teile.map((t) => [t.id, t])); warte = warte.filter((t) => da.has(t.id));
        if (umbau || wieder) { plaetze.clear(); warte = []; finale = 0; vollbild = 0; }
        // Zurückgezogene Bilder verschwinden sofort
        for (const [i, g] of plaetze) { const r = g.filter((t) => da.get(t.id)?.platz === t.platz); if (r.length !== g.length) { r.length ? plaetze.set(i, r) : plaetze.delete(i); if (finale < 1) feld(i); } }
        fliegend = fliegend.filter((f) => da.has(f.t.id)); for (const id of fotos.keys()) if (!da.has(id)) fotos.delete(id);
        const drin = new Set([...[...plaetze.values()].flat(), ...warte].map((t) => t.id)), dazu = d.teile.filter((t) => !drin.has(t.id));
        await Promise.all(dazu.map(async (t) => { if (!fotos.has(t.id)) fotos.set(t.id, await bild(t.url)); }));
        if (sofort || umbau || wieder || d.fertig || !wand) dazu.forEach((t) => { const i = t.platz % n(); plaetze.set(i, [...(plaetze.get(i) ?? []), t]); }); else warte.push(...dazu);
        if (sofort || umbau || wieder) masse(); else if (dazu.length && !wand) alles(); else if (finale >= 1) alles(); else malen();
        zaehlen(); if (d.fertig) schluss(); ersteRunde = false; finder();
    };
    const holen = async () => { try { const r = await fetch(w.dataset.quelle, { headers: { Accept: 'application/json' } }); if (r.ok) await uebernehmen(await r.json(), false); } catch { /* nächster Versuch folgt */ } };

    // Gäste: eigenes Bild suchen, Teil antippen
    const such = w.querySelector('[data-suchen]'), schau = w.querySelector('dialog'), auswahl = w.querySelector('[data-name]');
    const finder = () => {
        if (auswahl) { const namen = [...new Set(d.teile.map((t) => t.von).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'de')), jetzt = auswahl.value; auswahl.replaceChildren(new Option('Alle Bilder', ''), ...namen.map((t) => new Option(t, t))); auswahl.value = namen.includes(jetzt) ? jetzt : ''; }
        if (such) { const m = d.teile.filter((t) => t.mein).length; such.hidden = !m; such.querySelector('b').textContent = m === 1 ? 'Wo ist mein Bild?' : `Wo sind meine ${m} Bilder?`; }
    };
    const zeig = (l) => { hell = l?.length ? l : null; such?.setAttribute('aria-pressed', !!hell); los(); };
    such?.addEventListener('click', () => { if (auswahl) auswahl.value = ''; zeig(hell ? null : d.teile.filter((t) => t.mein)); });
    auswahl?.addEventListener('change', () => zeig(auswahl.value ? d.teile.filter((t) => t.von === auswahl.value) : null));
    const oeffnen = (t) => { const g = schau.querySelector('img'); g.src = t.gross; g.alt = `Bild von ${t.von ?? 'einem Gast'}`; schau.querySelector('p').textContent = t.von ? `Ein Bild von ${t.von}` : 'Ein Bild von einem Gast'; schau.showModal(); };
    if (schau) {
        c.addEventListener('click', (e) => { const r = c.getBoundingClientRect(), sx = Math.floor((e.clientX - r.left) / r.width * d.spalten), sy = Math.floor((e.clientY - r.top) / r.height * d.zeilen), g = plaetze.get(sy * d.spalten + sx); if (g) { oeffnen(g[hell ? Math.max(0, g.findIndex((t) => hell.some((h) => h.id === t.id))) : 0]); } else if (hell) { if (auswahl) auswahl.value = ''; zeig(null); } });
        schau.addEventListener('click', (e) => { if (e.target === schau || e.target.closest('button')) schau.close(); });
    }
    addEventListener('resize', masse);
    w.addEventListener('mosaik:neu', (e) => uebernehmen(e.detail, false));
    uebernehmen(d, true); setInterval(holen, wand ? 6000 : 15000); if (wand) setInterval(naechstes, 1300);
    w.querySelector('[data-vollbild]')?.addEventListener('click', () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()));
}
