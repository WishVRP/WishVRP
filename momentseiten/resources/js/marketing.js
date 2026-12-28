document.documentElement.classList.add('js');
const kopf = document.querySelector('.kopf'), knopf = document.querySelector('.menue');
const schalten = (auf) => { kopf.classList.toggle('offen', auf); knopf.setAttribute('aria-expanded', auf); knopf.textContent = auf ? 'Schließen' : 'Menü'; };
knopf?.addEventListener('click', () => schalten(!kopf.classList.contains('offen')));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && kopf?.classList.contains('offen')) { schalten(false); knopf.focus(); } });
// Menü der Startseite: Esc oder Klick daneben schließt es
const wahl = document.querySelector('.wahlmenue');
if (wahl) { document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && wahl.open) { wahl.open = false; wahl.querySelector('summary').focus(); } }); document.addEventListener('click', (e) => { if (wahl.open && !wahl.contains(e.target)) { wahl.open = false; e.preventDefault(); } }); }
// Zählt nur, dass eine Demo geöffnet wurde – ohne Kennung.
document.querySelectorAll('a[data-demo]').forEach((a) => a.addEventListener('click', () => {
    const d = new FormData(); d.set('name', 'demo'); d.set('bereich', a.dataset.demo);
    navigator.sendBeacon?.('/ereignis', d);
}));

// Planer im Fenster. Ohne JavaScript führt derselbe Link auf die eigenständige Seite.
let fenster, planer;
const oeffnen = async (a) => {
    const o = { anlass: a.dataset.anlass, weg: a.dataset.weg, vorlage: a.dataset.vorlage, titel: a.dataset.titel };
    if (!fenster) {
        const [{ starten }, html] = await Promise.all([import('./planer.js'), fetch(new URL(a.href).pathname, { headers: { Accept: 'text/html' } }).then((r) => { if (!r.ok) throw new Error(); return r.text(); })]);
        const d = new DOMParser().parseFromString(html, 'text/html');
        fenster = document.createElement('dialog'); fenster.className = 'fenster'; fenster.setAttribute('aria-labelledby', 'planer-titel');
        const kopf = document.createElement('div'), h = document.createElement('h2'), zu = document.createElement('button');
        kopf.className = 'fensterkopf'; h.id = 'planer-titel'; h.textContent = d.querySelector('h1').textContent; zu.type = 'button'; zu.textContent = 'Schließen'; zu.addEventListener('click', () => fenster.close());
        kopf.append(h, zu); fenster.append(kopf, document.importNode(d.querySelector('[data-planer-form]'), true)); document.body.append(fenster);
        planer = starten(fenster.querySelector('form'), o);
    } else planer.oeffnen(o);
    fenster.showModal(); planer.fokus();
};
document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-planer]');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey || !window.HTMLDialogElement) return;
    e.preventDefault(); oeffnen(a).catch(() => { location.href = a.href; });
});
const seite = document.querySelector('main [data-planer-form]');
if (seite) import('./planer.js').then(({ starten }) => { const q = new URLSearchParams(location.search); starten(seite, { anlass: q.get('anlass'), weg: q.get('weg'), vorlage: q.get('vorlage') }); });

// Rundgang: Schritt antippen, passendes Bild erscheint
document.querySelectorAll('[data-rundgang]').forEach((r) => r.addEventListener('click', (e) => {
    const k = e.target.closest('[data-schritt]'); if (!k) return;
    r.querySelectorAll('li').forEach((li) => { const an = li.contains(k); li.classList.toggle('an', an); li.querySelector('[data-schritt]').setAttribute('aria-pressed', an); });
}));

// Bilder vergrößern
let lupe;
document.addEventListener('click', (e) => {
    const k = e.target.closest('[data-gross]'); if (!k) return;
    if (!lupe) {
        lupe = document.createElement('dialog'); lupe.className = 'lupe'; lupe.append(new Image(), document.createElement('div'));
        const t = document.createElement('span'), zu = document.createElement('button'); zu.type = 'button'; zu.textContent = 'Schließen'; lupe.lastChild.append(t, zu);
        lupe.addEventListener('click', (x) => { if (x.target === lupe || x.target === zu) lupe.close(); }); document.body.append(lupe);
    }
    const b = k.querySelector('img'), g = lupe.querySelector('img'); g.src = b.currentSrc || b.src; g.alt = b.alt; g.width = b.width; g.height = b.height; g.removeAttribute('width'); g.removeAttribute('height');
    lupe.querySelector('span').textContent = k.closest('figure').querySelector('figcaption')?.textContent ?? ''; lupe.setAttribute('aria-label', b.alt); lupe.showModal();
});

// Aufgabe vom Stapel ziehen
document.querySelectorAll('[data-karten]').forEach((w) => {
    const l = JSON.parse(w.querySelector('[data-kartenliste]').textContent), karte = w.querySelector('[data-karte]'); let offen = [];
    w.querySelector('[data-ziehen]').addEventListener('click', () => {
        if (!offen.length) offen = l.slice(1).sort(() => Math.random() - .5);
        const [k, p, t, h] = offen.pop();
        for (const [n, x] of [['kk', k], ['kp', `${p} Punkte`], ['kt', t], ['kh', h]]) karte.querySelector(`[data-${n}]`).textContent = x;
        karte.classList.remove('neu'); void karte.offsetWidth; karte.classList.add('neu');
    });
});

// Name und Stil ausprobieren; bleibt im Browser, bis der Planer geöffnet wird
document.querySelectorAll('[data-namensprobe]').forEach((w) => {
    const feld = w.querySelector('[data-name]'), schau = w.querySelector('[data-schau]'), titel = w.querySelector('[data-pn]'), leer = titel.textContent, weiter = w.querySelector('[data-weiter]');
    feld.addEventListener('input', () => { titel.textContent = feld.value.trim() || leer; weiter.dataset.titel = feld.value.trim(); });
    const stil = (k) => {
        w.querySelectorAll('[data-stil]').forEach((x) => x.setAttribute('aria-pressed', x === k));
        for (const n of ['papier', 'tinte', 'akzent']) schau.style.setProperty(`--p-${n}`, k.dataset[n]);
        schau.style.setProperty('--p-aufakzent', k.dataset.akzent === '#FF8A73' ? '#2A0F0A' : '#fff'); schau.querySelector('img').src = k.dataset.bild;
    };
    w.querySelectorAll('[data-stil]').forEach((k) => k.addEventListener('click', () => stil(k))); stil(w.querySelector('[data-stil]'));
});

// Handy mit einer echten Beispielseite; lädt erst nach dem Antippen
document.querySelectorAll('[data-live]').forEach((w) => {
    const g = w.querySelector('[data-geraet]'), knoepfe = [...w.querySelectorAll('[data-seite]')];
    const zeig = (k) => { const f = document.createElement('iframe'); f.src = k.dataset.seite; f.title = `Beispielseite ${k.dataset.titel}`; g.replaceChildren(f); knoepfe.forEach((x) => x.setAttribute('aria-pressed', x === k)); };
    knoepfe.forEach((k) => k.addEventListener('click', () => zeig(k))); w.querySelector('[data-start]').addEventListener('click', () => zeig(knoepfe[0]));
});
