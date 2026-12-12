// Öffentliches JavaScript: Menü, Kopfzeile, Scroll-Reveal, Kurs-Finder.
// Alles ist Progressive Enhancement – ohne JS sind alle Inhalte sichtbar.

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Menü ---------- */
const toggle = document.querySelector('[data-nav-toggle]');
const nav = document.querySelector('[data-nav]');

if (toggle && nav) {
    const label = toggle.querySelector('[data-nav-label]');

    const setOpen = (open) => {
        toggle.setAttribute('aria-expanded', String(open));
        nav.dataset.open = String(open);
        if (label) label.textContent = open ? 'Schließen' : 'Menü';
        document.body.style.overflow = open ? 'hidden' : '';
    };

    toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
    nav.addEventListener('click', (event) => {
        if (event.target.closest('a')) setOpen(false);
    });
    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
            setOpen(false);
            toggle.focus();
        }
    });
    window.matchMedia('(min-width: 64rem)').addEventListener('change', (mq) => {
        if (mq.matches) setOpen(false);
    });
}

/* Aufwendige Effekte (Einblenden, Hochzählen, Funken) nur auf großen Bildschirmen mit Maus.
   Handys und Tablets bekommen eine ruhige, sofort sichtbare Seite – flüssiges Scrollen geht vor. */
const richFx = !reduceMotion && window.matchMedia('(min-width: 64rem) and (hover: hover)').matches;

/* ---------- Kopfzeile: dichter beim Scrollen ---------- */
const header = document.querySelector('[data-header]');
if (header) {
    // Nur bei Zustandswechsel schreiben – sonst Stil-Neuberechnung bei jedem Scroll-Ereignis.
    let scrolled = null;
    const onScroll = () => {
        const now = window.scrollY > 24;
        if (now !== scrolled) { scrolled = now; header.dataset.scrolled = String(now); }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
}

/* ---------- Scroll-Reveal ---------- */
const revealables = document.querySelectorAll('.reveal');
if (richFx && 'IntersectionObserver' in window && revealables.length) {
    // Erst jetzt verstecken – lädt das Skript nicht, bleibt alles sichtbar.
    document.documentElement.classList.add('reveal-ready');
    // Sicherheitsnetz: was schon im oder über dem Sichtbereich liegt, sofort zeigen
    window.setTimeout(() => {
        revealables.forEach((el) => {
            if (el.getBoundingClientRect().top < window.innerHeight) el.classList.add('is-visible');
        });
    }, 2500);
    const io = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                // In seitlich wischbaren Leisten alle Elemente gemeinsam einblenden
                const row = entry.target.closest('.process__track');
                const items = row ? row.querySelectorAll('.reveal') : [entry.target];
                items.forEach((el) => { el.classList.add('is-visible'); io.unobserve(el); });
            }
        });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealables.forEach((el) => io.observe(el));
} else {
    revealables.forEach((el) => el.classList.add('is-visible'));
}

/* ---------- Kurs-Finder ---------- */
const filters = document.querySelector('[data-finder-filters]');
const list = document.querySelector('[data-finder-list]');
const count = document.querySelector('[data-finder-count]');

if (filters && list) {
    filters.addEventListener('change', (event) => {
        const value = event.target.value;
        let visible = 0;
        list.querySelectorAll('[data-category]').forEach((item) => {
            const show = value === 'alle' || item.dataset.category === value;
            item.hidden = !show;
            if (show) {
                visible += 1;
                item.classList.add('is-visible');
            }
        });
        if (count) count.textContent = visible === 1 ? '1 Kurs' : `${visible} Kurse`;
    });
}

/* Fotos: keine Einblend-Animation mehr – sie erscheinen, sobald sie geladen sind (schnelles Scrollen). */
/* Fotos vorausladen: ca. 3 Bildschirmhöhen vor dem Sichtbereich (Browser-Standard ist knapper),
   damit beim schnellen Scrollen keine leeren Flächen auftauchen. */
if ('IntersectionObserver' in window) {
    // Beobachtet wird der Abschnitt (.block), nicht das Bild: Abschnitte außerhalb des Bildschirms
    // werden per content-visibility nicht gerendert, ihre Bilder hätten sonst keine Position.
    const groups = new Map();
    document.querySelectorAll('img[loading="lazy"]').forEach((img) => {
        const box = img.closest('.block') || img;
        if (!groups.has(box)) groups.set(box, []);
        groups.get(box).push(img);
    });
    const pre = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            groups.get(entry.target)?.forEach((img) => { img.loading = 'eager'; });
            pre.unobserve(entry.target);
        });
    }, { rootMargin: '300% 0px 300% 0px' });
    groups.forEach((_, box) => pre.observe(box));
}

/* ---------- Zahlen zählen hoch ---------- */
const counters = document.querySelectorAll('[data-count]');
if (richFx && 'IntersectionObserver' in window) {
    const cio = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const el = entry.target;
            cio.unobserve(el);
            const target = parseFloat(el.dataset.count.replace(',', '.'));
            const decimals = (el.dataset.count.split(',')[1] || '').length;
            const final = el.textContent;
            const start = performance.now();
            const tick = (now) => {
                const t = Math.min((now - start) / 1400, 1);
                const eased = 1 - Math.pow(1 - t, 3);
                el.textContent = (target * eased).toFixed(decimals).replace('.', ',');
                if (t < 1) requestAnimationFrame(tick);
                else el.textContent = final;
            };
            requestAnimationFrame(tick);
        });
    }, { threshold: 0.6 });
    counters.forEach((el) => cio.observe(el));
}

/* ---------- Lichtkegel auf Kacheln (folgt dem Zeiger) ---------- */
if (!reduceMotion && window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('[data-spotlight]').forEach((el) => {
        el.addEventListener('pointermove', (event) => {
            const r = el.getBoundingClientRect();
            el.style.setProperty('--mx', `${((event.clientX - r.left) / r.width) * 100}%`);
            el.style.setProperty('--my', `${((event.clientY - r.top) / r.height) * 100}%`);
        });
    });
}

/* ---------- Galerie: Pfeile, Tastatur, Ziehen ---------- */
const track = document.querySelector('[data-gallery]');
const galleryNav = document.querySelector('[data-gallery-nav]');
if (track && galleryNav) {
    galleryNav.hidden = false;
    const step = () => (track.querySelector('.gallery__item')?.getBoundingClientRect().width || 300) + 24;
    const go = (dir) => track.scrollBy({ left: dir * step(), behavior: reduceMotion ? 'auto' : 'smooth' });
    galleryNav.querySelector('[data-gallery-prev]').addEventListener('click', () => go(-1));
    galleryNav.querySelector('[data-gallery-next]').addEventListener('click', () => go(1));
    track.addEventListener('keydown', (event) => {
        if (event.key === 'ArrowRight') { event.preventDefault(); go(1); }
        if (event.key === 'ArrowLeft') { event.preventDefault(); go(-1); }
    });

    let down = false; let startX = 0; let startScroll = 0; let moved = false;
    track.addEventListener('pointerdown', (event) => {
        if (event.pointerType !== 'mouse') return;
        down = true; moved = false; startX = event.clientX; startScroll = track.scrollLeft;
        track.classList.add('is-dragging');
    });
    window.addEventListener('pointermove', (event) => {
        if (!down) return;
        const dx = event.clientX - startX;
        if (Math.abs(dx) > 4) moved = true;
        track.scrollLeft = startScroll - dx;
    });
    window.addEventListener('pointerup', () => { down = false; track.classList.remove('is-dragging'); });
    track.addEventListener('click', (event) => { if (moved) event.preventDefault(); }, true);
    track.addEventListener('dragstart', (event) => event.preventDefault());
}

/* Funken über der Esse: reine CSS-Animation (sections.css, .hero__sparks i) – kein JavaScript mehr. */

/* ---------- Versandkosten live: Land/PLZ/Ort → Preis (Server rechnet beim Absenden noch einmal) ---------- */
document.querySelectorAll('[data-shipping]').forEach((box) => {
    const out = box.querySelector('[data-ship-quote]');
    const country = box.querySelector('[data-ship-country]');
    const plz = box.querySelector('[data-ship-plz]');
    const city = box.querySelector('[data-ship-city]');
    const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
    let timer = 0; let seq = 0;
    const mode = () => box.querySelector('[data-ship-mode]:checked')?.value || 'versand';
    const load = async () => {
        box.classList.toggle('is-pickup', mode() === 'abholung');
        if (mode() === 'abholung' || !country) { summary(null); return; }
        const q = new URLSearchParams({ land: country.value });
        if (plz?.value) q.set('plz', plz.value.trim());
        if (city?.value) q.set('ort', city.value.trim());
        if (box.dataset.shipProduct) q.set('produkt', box.dataset.shipProduct);
        if (box.dataset.shipEdition) q.set('edition', '1');
        if (box.dataset.shipCart) q.set('warenkorb', '1');
        const my = ++seq;
        out.classList.add('is-loading');
        try {
            const r = await fetch(`${box.dataset.shipUrl}?${q}`, { headers: { Accept: 'application/json' } });
            const d = await r.json();
            if (my !== seq) return;
            out.innerHTML = `Versand nach ${esc(d.country_name)}: <b>${d.formatted ? esc(d.formatted) : 'auf Anfrage'}</b>`
                + (d.formatted ? ` <span class="muted">(${esc(d.label)})</span>` : '')
                + (d.customs_formatted ? `<small>+ Zoll und Einfuhrabgaben (im Voraus): <b>${esc(d.customs_formatted)}</b> – ${esc(d.customs_label || '')}</small>` : '')
                + (d.note ? `<small>${esc(d.note)}</small>` : '');
            exportState(d.export || { action: 'erlaubt' });
            summary(d);
        } catch (e) {
            out.textContent = 'Versandkosten konnten gerade nicht berechnet werden – wir nennen sie dir per E-Mail.';
        } finally {
            if (my === seq) out.classList.remove('is-loading');
        }
    };
    // Einfuhr: gesperrt → Hinweis + Bestellknopf gesperrt; prüfen → Hinweis (Bestellung wird Anfrage ohne Zahlung)
    const exportBox = box.querySelector('[data-ship-export]');
    const submit = box.closest('form')?.querySelector('button[type="submit"]');
    function exportState(ex) {
        const blocked = ex.action === 'gesperrt' && mode() !== 'abholung';
        if (exportBox) {
            exportBox.hidden = ex.action === 'erlaubt' || mode() === 'abholung';
            exportBox.textContent = ex.message || '';
            exportBox.classList.toggle('is-blocked', ex.action === 'gesperrt');
        }
        out.hidden = blocked;   // bei Sperre keine Versandkosten anzeigen
        if (submit) {
            submit.disabled = blocked;
            if (blocked) submit.setAttribute('data-export-locked', ''); else submit.removeAttribute('data-export-locked');
        }
    }
    // Zusammenfassung vor dem Kaufabschluss: Artikel + Versand + ggf. Zoll = Gesamt
    const sum = box.querySelector('[data-ship-sum]');
    const eur = (n) => n.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
    const qty = () => Math.max(1, parseInt(box.closest('form')?.querySelector('[name="quantity"]')?.value || '1', 10) || 1);
    function summary(d) {
        if (!sum) return;
        const pickup = mode() === 'abholung';
        const item = parseFloat(box.dataset.shipValue || '0') * qty();
        const ship = pickup ? 0 : (d && d.price != null ? Number(d.price) : null);
        const customs = !pickup && d && d.customs_amount ? Number(d.customs_amount) : 0;
        sum.querySelector('[data-sum-item]').textContent = eur(item);
        sum.querySelector('[data-sum-ship]').textContent = pickup ? 'Abholung (kostenlos)' : (ship == null ? 'auf Anfrage' : eur(ship));
        const crow = sum.querySelector('[data-sum-customs-row]');
        crow.hidden = !customs;
        if (customs) sum.querySelector('[data-sum-customs]').textContent = eur(customs);
        const extra = parseFloat(box.dataset.shipExtra || '0');
        sum.querySelector('[data-sum-total]').textContent = ship == null ? '–' : eur(item + ship + customs + extra);
        sum.querySelector('[data-sum-pickup-pay]').hidden = !pickup;
    }
    box.closest('form')?.querySelector('[name="quantity"]')?.addEventListener('input', () => load());
    const later = () => { clearTimeout(timer); timer = setTimeout(load, 400); };
    box.querySelectorAll('[data-ship-mode]').forEach((r) => r.addEventListener('change', () => { if (mode() === 'abholung') exportState({ action: 'erlaubt' }); load(); }));
    country?.addEventListener('change', load);
    plz?.addEventListener('input', later);
    city?.addEventListener('input', later);
    load();
});

/* ---------- Kunst- & Handwerkermarkt: Geländeplan – Stand antippen → 15 Minuten reservieren ---------- */
const market = document.querySelector('[data-market]');
if (market) {
    const closed = market.hasAttribute('data-closed');
    const form = document.querySelector('[data-market-form]');
    const input = form?.querySelector('[data-market-stand-input]');
    const chosen = form?.querySelector('[data-market-chosen]');
    const sum = form?.querySelector('[data-market-sum]');
    const light = form?.querySelector('[data-market-light]');
    const tables = form?.querySelector('[data-market-tables]');
    const msg = market.querySelector('[data-market-msg]');
    const freeOut = document.querySelector('[data-market-free]');
    const q = (sel) => market.querySelector(sel);
    const panel = { no: q('[data-panel-no]'), meta: q('[data-panel-meta]'), size: q('[data-panel-size]'), side: q('[data-panel-side]'), price: q('[data-panel-price]'), timer: q('[data-panel-timer]'), cta: q('[data-panel-cta]') };
    const csrf = form?.querySelector('input[name="_token"]')?.value || document.querySelector('input[name="_token"]')?.value;
    const label = { frei: 'frei', reserviert: 'reserviert', belegt: 'vergeben', mein: 'deiner' };
    const fees = { ad: Number(market.dataset.feeAd) || 0, light: Number(market.dataset.feeLight) || 0 };
    let timer = 0; let until = 0; let selected = null;

    const show = (btn, state) => {
        if (!btn) return;
        panel.no.textContent = btn.dataset.stand;
        panel.meta.textContent = `${btn.dataset.label} · ${state || label[[...btn.classList].find((c) => c.startsWith('is-'))?.slice(3)] || ''}`;
        panel.size.textContent = btn.dataset.size;
        panel.side.textContent = btn.dataset.side;
        panel.price.textContent = `${btn.dataset.price} €`;
    };
    const paint = (map) => {
        let free = 0;
        market.querySelectorAll('[data-stand]').forEach((b) => {
            const st = map[b.dataset.stand] || 'belegt';
            if (st === 'frei') free += 1;
            b.classList.remove('is-frei', 'is-mein', 'is-reserviert', 'is-belegt');
            b.classList.add(`is-${st}`);
            b.disabled = closed || !(st === 'frei' || st === 'mein');
            b.querySelector('.market-stand__state').textContent = label[st];
            b.setAttribute('aria-label', `Stand ${b.dataset.stand}, ${b.dataset.label} ${b.dataset.size}, ${label[st]}`);
        });
        if (freeOut) freeOut.textContent = String(free);
    };
    const showSum = () => {
        if (!sum || !selected) return;
        const price = Number(selected.dataset.price) || 0;
        const total = price + fees.ad + (light?.checked ? fees.light : 0);
        sum.textContent = `Standgebühr ${price} € + Werbepauschale ${fees.ad} €${light?.checked ? ` + Beleuchtung ${fees.light} €` : ''} = ${total} € für beide Tage`;
    };
    const tick = () => {
        const left = Math.max(0, Math.round((until - Date.now()) / 1000));
        const t = `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
        if (panel.timer) panel.timer.textContent = left > 0 ? `Für dich reserviert: noch ${t} Min.` : 'Reservierung abgelaufen – bitte Stand erneut antippen.';
        if (chosen && input?.value) {
            chosen.textContent = left > 0 ? `Gewählter Stand: Nr. ${input.value} – für dich reserviert noch ${t} Min.` : `Die Reservierung für Stand ${input.value} ist abgelaufen – bitte den Stand erneut antippen.`;
        }
        if (left <= 0) clearInterval(timer);
    };

    // Vorschau beim Überfahren/Fokussieren (Desktop) – ohne Auswahl zu ändern
    market.addEventListener('pointerover', (e) => { const b = e.target.closest('[data-stand]'); if (b && !selected) show(b); });
    market.addEventListener('focusin', (e) => { const b = e.target.closest('[data-stand]'); if (b && !selected) show(b); });

    market.addEventListener('click', async (e) => {
        const btn = e.target.closest('[data-stand]');
        if (!btn || btn.disabled || closed) return;
        msg.textContent = '';
        try {
            const r = await fetch(market.dataset.reserveUrl, {
                method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json', 'X-CSRF-TOKEN': csrf || '' },
                body: JSON.stringify({ stand: Number(btn.dataset.stand) }),
            });
            const d = await r.json();
            if (d.stands) paint(d.stands);
            if (!d.ok) { msg.textContent = d.message || 'Dieser Stand ist nicht frei.'; return; }
            selected = btn;
            show(btn, 'für dich reserviert');
            if (input) input.value = d.stand;
            if (tables) tables.hidden = !btn.classList.contains('market-stand--innen');
            if (panel.cta) panel.cta.hidden = false;
            until = Date.now() + d.minutes * 60000;
            clearInterval(timer); timer = setInterval(tick, 1000); tick(); showSum();
            msg.textContent = `Stand ${d.stand} gehört für ${d.minutes} Minuten dir – jetzt unten bewerben.`;
        } catch (err) {
            msg.textContent = 'Das hat nicht geklappt – bitte noch einmal versuchen.';
        }
    });
    light?.addEventListener('change', showSum);
    // Bei erneutem Laden mit Fehlermeldung: vorher gewählten Stand wieder markieren
    if (input?.value) {
        const prev = market.querySelector(`[data-stand="${input.value}"]`);
        if (prev && tables) tables.hidden = !prev.classList.contains('market-stand--innen');
    }
    // Belegung alle 30 Sekunden auffrischen
    setInterval(async () => {
        if (document.hidden) return;
        try { const d = await (await fetch(market.dataset.standsUrl, { headers: { Accept: 'application/json' } })).json(); paint(d.stands); } catch (err) { /* still */ }
    }, 30000);
}

/* ---------- Buchung: Kurs, Kalender (ein Kurs pro Tag), Personen, Gesamtpreis ---------- */
const euro = (n) => `${new Intl.NumberFormat('de-DE', { maximumFractionDigits: 2 }).format(n)} €`;
const booking = document.querySelector('[data-booking]');
const summary = document.querySelector('[data-booking-summary]');
if (booking && summary) {
    const persons = booking.querySelector('[data-persons]');
    const max = parseInt(persons.dataset.max, 10) || 6;
    const input = booking.querySelector('[data-cal-input]');
    const grid = booking.querySelector('[data-cal-grid]');
    const title = booking.querySelector('[data-cal-title]');
    const chosen = booking.querySelector('[data-cal-chosen]');
    const first = booking.dataset.first, lastDay = booking.dataset.last;
    const set = (sel, text) => { const el = summary.querySelector(sel); if (el) el.textContent = text; };
    const fmt = (iso) => new Date(`${iso}T12:00:00`).toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    let month = (input.value || first).slice(0, 7);
    let cache = {};

    const course = () => booking.querySelector('input[name="kurs"]:checked');
    const update = () => {
        const co = course();
        const n = Math.min(max, Math.max(1, parseInt(persons.value, 10) || 1));
        persons.value = n;
        if (!co) return;
        const price = parseFloat(co.dataset.price);
        set('[data-sum-name]', co.dataset.name);
        set('[data-sum-duration]', co.dataset.duration || '–');
        set('[data-sum-persons]', String(n));
        set('[data-sum-price]', euro(price));
        set('[data-sum-total]', euro(price * n));
        set('[data-sum-date]', input.value ? fmt(input.value) : '–');
    };

    async function load() {
        const co = course(); if (!co) return;
        const [y, m] = month.split('-').map(Number);
        title.textContent = new Date(y, m - 1, 1).toLocaleDateString('de-DE', { month: 'long', year: 'numeric' });
        const key = `${co.value}|${month}`;
        if (!cache[key]) {
            grid.innerHTML = '<p class="cal__loading">Lädt …</p>';
            try { cache[key] = await (await fetch(`${booking.dataset.availability}?kurs=${encodeURIComponent(co.value)}&monat=${month}`, { headers: { Accept: 'application/json' } })).json(); }
            catch { grid.innerHTML = '<p class="cal__loading">Kalender konnte nicht geladen werden.</p>'; return; }
        }
        const days = cache[key].days || {};
        const lead = (new Date(y, m - 1, 1).getDay() + 6) % 7;
        grid.innerHTML = '';
        for (let i = 0; i < lead; i++) grid.appendChild(document.createElement('span'));
        Object.entries(days).forEach(([iso, state]) => {
            const b = document.createElement('button');
            b.type = 'button'; b.textContent = String(Number(iso.slice(8)));
            b.className = `cal__day cal__day--${state}` + (iso === input.value ? ' is-selected' : '');
            b.disabled = state !== 'frei';
            b.setAttribute('aria-label', `${fmt(iso)}: ${state}`);
            b.addEventListener('click', () => {
                input.value = iso;
                grid.querySelectorAll('.is-selected').forEach((x) => x.classList.remove('is-selected'));
                b.classList.add('is-selected');
                const d = parseInt(course().dataset.days, 10) || 1;
                chosen.textContent = d > 1 ? `Gewählt: ${fmt(iso)} (${d} Kurstage)` : `Gewählt: ${fmt(iso)}`;
                update();
            });
            grid.appendChild(b);
        });
        booking.querySelector('[data-cal-prev]').disabled = month <= first.slice(0, 7);
        booking.querySelector('[data-cal-next]').disabled = month >= lastDay.slice(0, 7);
    }
    const shift = (dir) => { const [y, m] = month.split('-').map(Number); const d = new Date(y, m - 1 + dir, 1); month = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; load(); };
    booking.querySelector('[data-cal-prev]').addEventListener('click', () => shift(-1));
    booking.querySelector('[data-cal-next]').addEventListener('click', () => shift(1));
    booking.addEventListener('change', (e) => {
        if (e.target.name === 'kurs') { input.value = ''; chosen.textContent = 'Noch kein Tag gewählt.'; load(); }
        update();
    });
    persons.addEventListener('input', update);
    booking.querySelectorAll('[data-step]').forEach((btn) => btn.addEventListener('click', () => {
        persons.value = (parseInt(persons.value, 10) || 1) + parseInt(btn.dataset.step, 10);
        update();
    }));
    update(); load();
}

/* ---------- Gutschein: Wunschbetrag umschalten + Live-Vorschau ---------- */
const voucherForm = document.querySelector('[data-voucher-form]');
const voucherPreview = document.querySelector('[data-voucher]');
if (voucherForm) {
    const select = voucherForm.querySelector('select[name="kurs"]');
    const persons = voucherForm.querySelector('input[name="personen"]');
    const amount = voucherForm.querySelector('input[name="betrag"]');
    const personsField = voucherForm.querySelector('[data-voucher-persons]');
    const amountField = voucherForm.querySelector('[data-voucher-amount]');
    const nameInput = voucherForm.querySelector('[data-voucher-name]');
    const msgInput = voucherForm.querySelector('[data-voucher-msg]');
    const out = (sel) => voucherPreview?.querySelector(sel);
    const update = (animate) => {
        const opt = select.selectedOptions[0];
        const free = select.value === 'frei';
        personsField.hidden = free;
        amountField.hidden = !free;
        amount.required = free;
        if (!voucherPreview) return;
        const value = free ? parseFloat(String(amount.value).replace(',', '.')) : (parseFloat(opt?.dataset.price) || 0) * (parseInt(persons.value, 10) || 1);
        out('[data-vp-course]').textContent = opt?.dataset.name || '';
        out('[data-vp-meta]').textContent = free ? 'für Schmiedekurse und den Shop' : [opt?.dataset.duration, `${parseInt(persons.value, 10) || 1} ${(parseInt(persons.value, 10) || 1) === 1 ? 'Person' : 'Personen'}`].filter(Boolean).join(' · ');
        out('[data-vp-price]').textContent = value > 0 ? `${new Intl.NumberFormat('de-DE', { minimumFractionDigits: Number.isInteger(value) ? 0 : 2, maximumFractionDigits: 2 }).format(value)} €` : '–';
        const name = nameInput.value.trim();
        out('[data-vp-for]').hidden = !name;
        out('[data-vp-name]').textContent = name;
        const msg = msgInput.value.trim();
        out('[data-vp-msg]').hidden = !msg;
        out('[data-vp-msg]').textContent = msg ? `„${msg}“` : '';
        const card = out('.voucher');
        if (animate && card && !reduceMotion) { card.classList.remove('is-updated'); void card.offsetWidth; card.classList.add('is-updated'); }
    };
    select.addEventListener('change', () => update(true));
    [persons, amount, nameInput, msgInput].forEach((el) => el?.addEventListener('input', () => update(false)));
    update(false);
}

/* ---------- Zeitstrahl zeichnen ---------- */
document.querySelectorAll('[data-timeline]').forEach((tl) => {
    if (!('IntersectionObserver' in window)) { tl.classList.add('is-drawn'); return; }
    new IntersectionObserver(([entry], obs) => {
        if (entry.isIntersecting) { tl.classList.add('is-drawn'); obs.disconnect(); }
    }, { threshold: 0.3 }).observe(tl);
});

/* ---------- Erlebnis-Geschichte: Kapitel wechseln Bild und Fortschritt ---------- */
const story = document.querySelector('[data-story]');
if (story && 'IntersectionObserver' in window) {
    story.dataset.storyReady = 'true';
    const steps = story.querySelectorAll('[data-story-step]');
    const imgs = story.querySelectorAll('[data-story-img]');
    const bar = story.querySelector('[data-story-bar]');
    const activate = (i) => {
        steps.forEach((s, n) => s.classList.toggle('is-active', n === i));
        imgs.forEach((img, n) => img.classList.toggle('is-active', n === i));
        if (bar) bar.style.transform = `scaleX(${(i + 1) / steps.length})`;   // transform statt width: kein Neuberechnen des Layouts
    };
    activate(0);
    const sio = new IntersectionObserver((entries) => {
        entries.forEach((entry) => { if (entry.isIntersecting) activate(Number(entry.target.dataset.storyStep)); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach((s) => sio.observe(s));
}


/* ---------- Klick-Zählung (eigener Server, ohne Cookies; respektiert DNT/GPC) ---------- */
(() => {
    if (navigator.doNotTrack === '1' || navigator.globalPrivacyControl || !navigator.sendBeacon) return;
    const kind = (a) => {
        const href = a.getAttribute('href') || '';
        if (href.startsWith('tel:')) return 'telefon';
        if (href.startsWith('mailto:')) return 'email';
        if (href.startsWith('/schmiedekurse/buchen/')) return 'buchen';
        if (href.startsWith('/geschenke/schmiedekurs-gutschein/')) return 'gutschein';
        if (/^https?:\/\//.test(href) && !href.includes(location.host)) return 'extern';
        return null;
    };
    document.addEventListener('click', (event) => {
        const a = event.target.closest('a[href]');
        const n = a && kind(a);
        if (!n) return;
        const data = new FormData();
        data.append('n', n);
        data.append('p', location.pathname);
        if (n === 'extern') data.append('t', a.href);
        navigator.sendBeacon('/e/', data);
    }, { capture: true });
})();


/* ---------- Edition-Raster: angetipptes Feld unter dem Raster anzeigen (Handy) ---------- */
document.querySelectorAll('[data-serials]').forEach((box) => {
    const out = box.querySelector('[data-serial-out]');
    const show = (event) => { const b = event.target.closest('.serial'); if (b && out) out.textContent = b.dataset.tip; };
    const target = box.dataset.selectTarget ? document.querySelector(box.dataset.selectTarget) : null;
    box.addEventListener('click', (event) => {
        show(event);
        const b = event.target.closest('.serial[data-number]');
        if (!b) return;
        if (target) {
            target.value = b.dataset.number;
            box.querySelectorAll('.is-selected').forEach((li) => li.classList.remove('is-selected'));
            b.parentElement.classList.add('is-selected');
            if (out) out.textContent = `Nr. ${b.dataset.number} ausgewählt – unten im Formular reservieren.`;
        } else {
            location.href = `/klappmesser/?nummer=${b.dataset.number}#anfrage`;
        }
    });
    box.addEventListener('focusin', show);
    box.addEventListener('mouseover', show);
});


/* ---------- Weihnachtsaktion (lädt das Spiel nur auf der Aktionsseite) ---------- */
const xmasRoot = document.querySelector('[data-xmas-game]');
if (xmasRoot) {
    import('./xmas-game.js').then(({ startXmasGame }) => startXmasGame(xmasRoot));
}

/* ---------- Drucken (Zahlungsübersicht) – ohne Inline-Skript wegen CSP ---------- */
document.querySelectorAll('[data-print]').forEach((b) => b.addEventListener('click', () => window.print()));
