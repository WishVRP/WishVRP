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
    const o = { anlass: a.dataset.anlass, weg: a.dataset.weg, vorlage: a.dataset.vorlage };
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
