import { hochladen } from './upload.js';
// Bild und Ton zu einem Gegenstand: auswählen oder direkt aufnehmen, dann wie gewohnt speichern
export function starten(form) {
    const status = form.querySelector('[data-status]'), knopf = form.querySelector('[data-speichern]'), neu = { bild: null, ton: null }; let rec = null;
    form.querySelectorAll('[data-wahl]').forEach((i) => i.addEventListener('change', () => { const art = i.dataset.wahl, f = i.files[0]; if (!f) return; neu[art] = f; zeig(art, f); }));
    const zeig = (art, f) => { const e = document.createElement(art === 'bild' ? 'img' : 'audio'); e.src = URL.createObjectURL(f); if (art === 'bild') e.alt = 'Ausgewähltes Bild'; else e.controls = true; form.querySelector(`[data-schau=${art}]`).replaceChildren(e); };
    const auf = form.querySelector('[data-aufnehmen]');
    if (auf && window.MediaRecorder && navigator.mediaDevices) {
        auf.hidden = false;
        auf.addEventListener('click', async () => {
            if (rec?.state === 'recording') { rec.stop(); return; }
            try {
                const st = await navigator.mediaDevices.getUserMedia({ audio: true }), t = []; rec = new MediaRecorder(st); rec.ondataavailable = (e) => t.push(e.data);
                rec.onstop = () => { st.getTracks().forEach((x) => x.stop()); neu.ton = new File(t, `aufnahme-${Date.now()}.webm`, { type: rec.mimeType }); zeig('ton', neu.ton); auf.textContent = 'Neu aufnehmen'; status.textContent = 'Aufnahme bereit. Sie wird beim Speichern übernommen.'; };
                rec.start(); auf.textContent = 'Aufnahme beenden'; status.textContent = 'Aufnahme läuft. Sprechen Sie in Ruhe.'; setTimeout(() => rec.state === 'recording' && rec.stop(), 600000);
            } catch { status.textContent = 'Der Browser hat keinen Zugriff auf das Mikrofon.'; }
        });
    }
    form.addEventListener('submit', async (e) => {
        if (rec?.state === 'recording') { e.preventDefault(); status.textContent = 'Bitte beenden Sie zuerst die Aufnahme.'; return; }
        if (!neu.bild && !neu.ton) return; e.preventDefault(); knopf.disabled = true;
        try { for (const art of ['bild', 'ton']) if (neu[art]) { form.elements[art].value = await hochladen(form.dataset.ding, neu[art], { purpose: 'thing' }, (a, t) => { status.textContent = t || `${art === 'bild' ? 'Bild' : 'Ton'}: ${Math.round(a * 100)} %`; }); neu[art] = null; } form.submit(); } catch (err) { status.textContent = err.message; knopf.disabled = false; }
    });
}
