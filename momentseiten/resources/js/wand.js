const buehne = document.querySelector('[data-buehne]'), leer = document.querySelector('[data-leer]'); let bilder = [], i = -1, neu = [];
const gesehen = new Set();
async function laden() {
    try {
        const j = await (await fetch(document.body.dataset.daten, { headers: { Accept: 'application/json' } })).json();
        // Zurückgezogene Bilder verschwinden sofort, neue kommen zuerst an die Reihe
        const ids = new Set(j.map((b) => b.id)); neu = [...neu.filter((b) => ids.has(b.id)), ...j.filter((b) => !gesehen.has(b.id))]; j.forEach((b) => gesehen.add(b.id)); bilder = j;
        const da = buehne.querySelector('.an'); if (da && !ids.has(da.dataset.id)) weiter();
        leer.hidden = bilder.length > 0;
    } catch { /* offline: vorhandene Bilder laufen weiter */ }
}
function weiter() {
    if (!bilder.length) { buehne.replaceChildren(); return; }
    const b = neu.shift() ?? bilder[(i = (i + 1) % bilder.length)];
    const f = document.createElement('figure'), img = new Image(), c = document.createElement('figcaption'); f.dataset.id = b.id; img.alt = `Bild von ${b.von ?? 'einem Gast'}`; c.textContent = b.von ?? ''; f.append(img, c);
    img.onload = () => { buehne.append(f); requestAnimationFrame(() => { buehne.querySelectorAll('.an').forEach((x) => { x.classList.remove('an'); setTimeout(() => x.remove(), 1300); }); f.classList.add('an'); }); };
    img.src = b.url;
}
await laden(); weiter(); setInterval(laden, 6000); setInterval(weiter, 7000);
const k = document.querySelector('[data-vollbild]'); k.addEventListener('click', () => document.documentElement.requestFullscreen?.()); document.addEventListener('fullscreenchange', () => { k.hidden = !!document.fullscreenElement; });
