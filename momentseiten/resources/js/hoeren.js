// Großer Knopf für die Aufnahme und Vorlesen mit der Stimme des Geräts. Nichts startet von allein.
export function starten(w) {
    const ton = w.querySelector('audio'), k = w.querySelector('[data-abspielen]'), kreis = w.querySelector('[data-kreis]'), zeit = w.querySelector('[data-zeit]'), lies = w.querySelector('[data-vorlesen]');
    const min = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
    if (ton && k) {
        ton.controls = false; k.hidden = false; const dauer = () => (Number.isFinite(ton.duration) ? ton.duration : Number(w.dataset.dauer) || 1);
        k.addEventListener('click', () => { window.speechSynthesis?.cancel(); ton.paused ? ton.play() : ton.pause(); });
        const st = () => { k.setAttribute('aria-pressed', !ton.paused); w.classList.toggle('laeuft', !ton.paused); k.querySelector('span').textContent = ton.paused ? 'Anhören' : 'Anhalten'; };
        ['play', 'pause', 'ended'].forEach((e) => ton.addEventListener(e, st)); ton.addEventListener('timeupdate', () => { kreis.style.setProperty('--p', ton.currentTime / dauer()); zeit.textContent = `${min(ton.currentTime)} von ${min(dauer())}`; });
    }
    if (lies && 'speechSynthesis' in window) {
        lies.hidden = false; const l = lies.querySelector('span'), alt = l.textContent, aus = () => { l.textContent = alt; lies.setAttribute('aria-pressed', 'false'); };
        lies.addEventListener('click', () => { if (speechSynthesis.speaking) { speechSynthesis.cancel(); aus(); return; } ton?.pause(); const s = new SpeechSynthesisUtterance(document.querySelector(lies.dataset.vorlesen).textContent.trim()); s.lang = 'de-DE'; s.rate = .92; s.voice = speechSynthesis.getVoices().find((v) => v.lang.startsWith('de')) ?? null; s.onend = s.onerror = aus; speechSynthesis.speak(s); l.textContent = 'Vorlesen beenden'; lies.setAttribute('aria-pressed', 'true'); });
        addEventListener('pagehide', () => speechSynthesis.cancel());
    }
}
