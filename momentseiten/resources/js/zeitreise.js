// Der Abend aus allen Augen: Regler, Uhr und Bilder eines Augenblicks. Ohne Skript stehen dieselben Augenblicke untereinander.
const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches;
export function starten(w) {
    const stationen = [...w.querySelectorAll('[data-augenblick]')], regler = w.querySelector('input[type=range]'), uhr = w.querySelector('[data-uhr]'), blick = w.querySelector('[data-blicke]'), prog = w.querySelector('[data-programm]'), spiel = w.querySelector('[data-abspielen]'), balken = w.querySelector('[data-balken]');
    if (!stationen.length) return;
    const zeiten = stationen.map((s) => Number(s.dataset.von)), a = zeiten[0], b = Math.max(zeiten.at(-1), a + 60); let i = -1, lauf = null;
    regler.min = 0; regler.max = 1000; const ort = (z) => Math.round((z - a) / (b - a) * 1000);
    if (balken) { const max = Math.max(...stationen.map((s) => Number(s.dataset.anzahl))); balken.replaceChildren(...stationen.map((s, n) => { const k = document.createElement('i'); k.style.setProperty('--x', `${ort(zeiten[n]) / 10}%`); k.style.setProperty('--h', Number(s.dataset.anzahl) / max); return k; })); }
    const zeig = (n, stellen = true) => {
        n = Math.max(0, Math.min(stationen.length - 1, n)); if (stellen) regler.value = ort(zeiten[n]); if (n === i) return; i = n;
        stationen.forEach((s, m) => { s.hidden = m !== n; }); const s = stationen[n]; s.querySelectorAll('img[data-src]').forEach((g) => { g.src = g.dataset.src; g.removeAttribute('data-src'); }); stationen[n + 1]?.querySelectorAll('img[data-src]').forEach((g) => { new Image().src = g.dataset.src; });
        uhr.textContent = s.dataset.uhr; regler.setAttribute('aria-valuetext', `${s.dataset.uhr} Uhr`); const p = Number(s.dataset.anzahl); blick.textContent = p === 1 ? 'aus einem Blickwinkel' : `aus ${p} Blickwinkeln`; prog.textContent = s.dataset.programm ?? '';
        balken?.querySelectorAll('i').forEach((k, m) => k.classList.toggle('an', m === n));
        w.querySelector('[data-zurueck]').disabled = n === 0; w.querySelector('[data-vor]').disabled = n === stationen.length - 1;
    };
    const halt = () => { clearInterval(lauf); lauf = null; spiel.setAttribute('aria-pressed', 'false'); spiel.querySelector('span').textContent = 'Abend abspielen'; };
    regler.addEventListener('input', () => { halt(); const z = a + regler.value / 1000 * (b - a); let n = 0; zeiten.forEach((t, m) => { if (Math.abs(t - z) < Math.abs(zeiten[n] - z)) n = m; }); zeig(n, false); });
    regler.addEventListener('change', () => zeig(i)); regler.addEventListener('keydown', (e) => { const d = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key]; if (d) { e.preventDefault(); halt(); zeig(i + d); } });
    w.querySelector('[data-zurueck]').addEventListener('click', () => { halt(); zeig(i - 1); }); w.querySelector('[data-vor]').addEventListener('click', () => { halt(); zeig(i + 1); });
    spiel.addEventListener('click', () => { if (lauf) return halt(); if (i === stationen.length - 1) zeig(0); spiel.setAttribute('aria-pressed', 'true'); spiel.querySelector('span').textContent = 'Anhalten'; lauf = setInterval(() => { if (i >= stationen.length - 1) halt(); else zeig(i + 1); }, ruhig ? 5000 : 3400); });
    const schau = w.querySelector('dialog');
    w.addEventListener('click', (e) => { const k = e.target.closest('[data-gross]'); if (k) { schau.querySelector('img').src = k.dataset.gross; schau.querySelector('img').alt = k.querySelector('img').alt; schau.querySelector('p').textContent = k.querySelector('img').alt; schau.showModal(); } else if (e.target === schau || e.target.closest('dialog button')) schau.close(); });
    w.classList.add('bereit'); zeig(stationen.reduce((m, s, n) => (Number(s.dataset.anzahl) > Number(stationen[m].dataset.anzahl) ? n : m), 0));
}
