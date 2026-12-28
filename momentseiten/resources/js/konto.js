document.documentElement.classList.add('js');
document.querySelectorAll('select[data-absenden]').forEach((s) => s.addEventListener('change', () => s.form.requestSubmit()));
document.querySelectorAll('form[data-frage]').forEach((f) => f.addEventListener('submit', (e) => { if (!confirm(f.dataset.frage)) e.preventDefault(); }));
document.querySelectorAll('[data-alle]').forEach((b) => b.addEventListener('click', () => { const x = [...document.querySelectorAll(b.dataset.alle)], an = x.some((c) => !c.checked); x.forEach((c) => { c.checked = an; }); }));
document.querySelectorAll('[data-kopieren]').forEach((b) => b.addEventListener('click', async () => { await navigator.clipboard.writeText(b.dataset.kopieren); b.textContent = 'Kopiert'; }));
// Tischplan: Ziehen ist eine Zugabe, die Auswahlliste bleibt gleichwertig bedienbar.
let zieh = null;
document.querySelectorAll('[draggable=true]').forEach((p) => p.addEventListener('dragstart', () => { zieh = p; }));
document.querySelectorAll('[data-tisch]').forEach((t) => { t.addEventListener('dragover', (e) => { e.preventDefault(); t.classList.add('drueber'); }); t.addEventListener('dragleave', () => t.classList.remove('drueber')); t.addEventListener('drop', (e) => { e.preventDefault(); const s = zieh?.querySelector('select'); if (s) { s.value = t.dataset.tisch; s.form.requestSubmit(); } }); });
// Briefing: Fotos hochladen, ordnen, Titelbild wählen, automatisch sichern
const brief = document.querySelector('form[data-briefing]');
if (brief) {
    const { hochladen } = await import('./upload.js'), liste = brief.querySelector('[data-fotos]'), feld = brief.querySelector('[data-fotowahl]'), st = brief.querySelector('[data-status]');
    const reihe = (id, name) => { const li = brief.querySelector('template').content.firstElementChild.cloneNode(true); li.querySelector('[name="fotos[]"]').value = id; li.querySelector('[name=titelbild]').value = id; li.querySelector('b').textContent = name; liste.append(li); };
    feld.addEventListener('change', async () => { for (const f of feld.files) { try { const id = await hochladen(feld.dataset.fotowahl, f, {}, (a, t) => { st.textContent = t || `${f.name}: ${Math.round(a * 100)} %`; }); reihe(id, f.name); } catch (e) { st.textContent = `${f.name}: ${e.message}`; } } feld.value = ''; sichern(); });
    liste.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const li = b.closest('li'); if (b.dataset.zug === 'hoch' && li.previousElementSibling) li.previousElementSibling.before(li); if (b.dataset.zug === 'runter' && li.nextElementSibling) li.nextElementSibling.after(li); if (b.dataset.zug === 'weg') li.remove(); else b.focus(); sichern(); });
    let t; const auto = brief.querySelector('[data-auto]');
    const sichern = () => { clearTimeout(t); auto.textContent = 'Änderungen werden gesichert …'; t = setTimeout(async () => { const d = new FormData(brief); d.set('aktion', 'sichern'); const r = await fetch(brief.action, { method: 'POST', body: d, headers: { Accept: 'application/json' } }).catch(() => null); auto.textContent = r?.ok ? 'Alles gesichert' : 'Noch nicht gesichert. Bitte Angaben und Verbindung prüfen.'; }, 1200); };
    brief.addEventListener('input', sichern);
}
// Lichtpult und Gegenstände
if (document.querySelector('[data-pult]')) import('./licht.js').then((m) => m.pult(document.querySelector('[data-pult]')));
document.querySelectorAll('form[data-ding]').forEach((f) => import('./dinge.js').then((m) => m.starten(f)));
