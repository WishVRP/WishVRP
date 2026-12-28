document.documentElement.classList.add('js');
const kopf = document.querySelector('.kopf'), knopf = document.querySelector('.menue');
const schalten = (auf) => { kopf.classList.toggle('offen', auf); knopf.setAttribute('aria-expanded', auf); knopf.textContent = auf ? 'Schließen' : 'Menü'; };
knopf?.addEventListener('click', () => schalten(!kopf.classList.contains('offen')));
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && kopf?.classList.contains('offen')) { schalten(false); knopf.focus(); } });
// Zählt nur, dass eine Demo geöffnet wurde – ohne Kennung.
document.querySelectorAll('a[data-demo]').forEach((a) => a.addEventListener('click', () => {
    const d = new FormData(); d.set('name', 'demo'); d.set('bereich', a.dataset.demo); d.set('_token', document.querySelector('meta[name=csrf-token]')?.content ?? '');
    navigator.sendBeacon?.('/ereignis', d);
}));
