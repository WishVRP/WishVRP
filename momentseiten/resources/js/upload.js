// Wiederaufnehmbarer Upload in Abschnitten. Bei Netzabbruch wird automatisch, nach Neuladen durch erneute Auswahl fortgesetzt.
const token = () => document.querySelector('meta[name=csrf-token]')?.content ?? document.querySelector('input[name=_token]')?.value;
const warte = (ms) => new Promise((r) => setTimeout(r, ms));
async function anfrage(url, opt, versuche = 8) {
    for (let i = 0; ; i++) {
        try {
            const r = await fetch(url, { ...opt, headers: { Accept: 'application/json', 'X-CSRF-TOKEN': token(), ...opt.headers } });
            if (r.ok) return r.json();
            const j = await r.json().catch(() => ({}));
            if (r.status < 500 && r.status !== 429) throw Object.assign(new Error(j.message || 'Das hat nicht geklappt.'), { endgueltig: true });
            throw new Error(j.message || 'Der Server antwortet gerade nicht.');
        } catch (e) {
            if (e.endgueltig || i >= versuche) throw e;
            opt.warten?.(i); await warte(Math.min(15000, 700 * 2 ** i));
            if (!navigator.onLine) await new Promise((r) => window.addEventListener('online', r, { once: true }));
        }
    }
}
export async function hochladen(url, datei, extra = {}, fortschritt = () => {}) {
    const key = [datei.name, datei.size, datei.lastModified, extra.purpose ?? ''].join('|').slice(-80);
    let s = await anfrage(url, { method: 'POST', body: JSON.stringify({ key, name: datei.name || 'aufnahme', size: datei.size, ...extra }), headers: { 'Content-Type': 'application/json' } });
    fortschritt(s.received / datei.size, s.received > 0 && !s.media ? 'Upload wird fortgesetzt …' : '');
    while (!s.media) {
        const teil = datei.slice(s.received, s.received + s.chunk);
        s = await anfrage(`/upload/${s.upload}`, { method: 'PUT', body: teil, headers: { 'Content-Type': 'application/octet-stream', 'Upload-Offset': s.received }, warten: () => fortschritt(s.received / datei.size, 'Verbindung unterbrochen, wir versuchen es weiter …') });
        fortschritt(s.received / datei.size, '');
    }
    return s.media;
}
export { anfrage };
