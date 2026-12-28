// Webseite: Beim Scrollen fliegen viele kleine Bilder zusammen und werden das Brautpaar.
const ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches, klemm = (x) => Math.min(1, Math.max(0, x)), sanft = (t) => t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
const bild = (u) => new Promise((ok, nein) => { const i = new Image(); i.onload = () => ok(i); i.onerror = nein; i.src = u; });
const farben = (img, b, h, ...a) => { try { const c = document.createElement('canvas'); c.width = b; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(img, ...a, 0, 0, b, h); return x.getImageData(0, 0, b, h).data; } catch { return null; } };
export async function starten(w) {
    const c = w.querySelector('canvas'), x = c.getContext('2d', { alpha: false }), [ziel, bogen] = await Promise.all([bild(w.dataset.ziel), bild(w.dataset.bogen)]);
    const SB = 16, SH = 8, sg = bogen.naturalWidth / SB, rand = sg * .09, sf = farben(bogen, SB, SH, 0, 0, bogen.naturalWidth, bogen.naturalHeight); let teile = [], b, h, k, aus, letzt = -1, sichtbar = false;
    const bauen = () => {
        const r = c.parentElement.getBoundingClientRect(), dpr = Math.min(1.75, devicePixelRatio || 1); b = c.width = Math.round(r.width * dpr); h = c.height = Math.round(r.height * dpr);
        k = Math.ceil(Math.max(b / 52, Math.sqrt(b * h / 1250))); const S = Math.ceil(b / k), Z = Math.ceil(h / k), zb = ziel.naturalWidth, zh = ziel.naturalHeight, v = S / Z, [ab, ah] = zb / zh > v ? [zh * v, zh] : [zb, zb / v], ax = (zb - ab) * Number(w.dataset.x ?? .5), ay = (zh - ah) * .12;
        aus = { ax, ay, f: ab / (S * k), S, Z }; const zf = farben(ziel, S, Z, ax, ay, ab, ah); let z = 7; const zufall = () => (z = z * 16807 % 2147483647) / 2147483647; const zuletzt = [], oft = new Uint16Array(128);
        teile = Array.from({ length: S * Z }, (_, i) => {
            const X = i % S, Y = Math.floor(i / S); let m = Math.floor(zufall() * 128);
            if (sf && zf) { let best = Infinity; for (let n = 0; n < 128; n++) { if (n === zuletzt[i - 1] || n === zuletzt[i - S]) continue; const d = [0, 1, 2].reduce((s, j) => s + (sf[n * 4 + j] - zf[i * 4 + j]) ** 2, 0) * (.55 + zufall()) + oft[n] * 260; if (d < best) { best = d; m = n; } } } zuletzt[i] = m; oft[m]++;
            const w1 = zufall() * Math.PI * 2, weit = .25 + zufall() * .95; return { X: X * k, Y: Y * k, m, sx: b / 2 + Math.cos(w1) * weit * b * .75, sy: h / 2 + Math.sin(w1) * weit * h * .8, g: .7 + zufall() * 2.2, d: (zufall() - .5) * 3.4, ab: zufall() * .5 + .18 * Math.hypot(X / S - .5, Y / Z - .4), t: zufall() * 6 };
        }).sort((p, q) => q.ab - p.ab); letzt = -1;
    };
    const malen = (p, zeit) => {
        const flug = klemm(p / .72), deck = klemm((p - .42) / .3) * .58, voll = klemm((p - .8) / .15); x.fillStyle = '#17100d'; x.fillRect(0, 0, b, h);
        for (const t of teile) {
            const a = sanft(klemm((flug - t.ab * .72) / .52)), wieg = (1 - a) * k * .35, G = k * (t.g + (1 - t.g) * a), X = t.sx + (t.X + k / 2 - t.sx) * a + Math.sin(zeit / 1600 + t.t) * wieg, Y = t.sy + (t.Y + k / 2 - t.sy) * a + Math.cos(zeit / 1900 + t.t) * wieg;
            if (X < -G || Y < -G || X > b + G || Y > h + G) continue; const u = t.m % SB * sg + rand, o = Math.floor(t.m / SB) * sg + rand;
            if (a > .999) x.drawImage(bogen, u, o, sg - 2 * rand, sg - 2 * rand, t.X, t.Y, k, k); else { x.setTransform(1, 0, 0, 1, X, Y); x.rotate(t.d * (1 - a)); x.drawImage(bogen, u, o, sg - 2 * rand, sg - 2 * rand, -G / 2, -G / 2, G, G); x.setTransform(1, 0, 0, 1, 0, 0); }
        }
        const al = Math.max(deck, voll * .96); if (al > 0) { x.globalAlpha = al; x.drawImage(ziel, aus.ax, aus.ay, aus.S * k * aus.f, aus.Z * k * aus.f, 0, 0, aus.S * k, aus.Z * k); x.globalAlpha = 1; }
    };
    const oben = () => parseFloat(getComputedStyle(c.parentElement).top) || 0, stand = () => { const r = w.getBoundingClientRect(); return klemm((oben() - r.top) / Math.max(1, r.height - c.parentElement.clientHeight)); };
    const lauf = (zeit) => { if (!sichtbar) return; const p = stand(); if (p < .72 || Math.abs(p - letzt) > .0005) { malen(p, zeit); letzt = p; w.dataset.phase = p < .3 ? 'anfang' : p < .74 ? 'mitte' : 'ende'; } requestAnimationFrame(lauf); };
    bauen(); w.classList.add('bereit');
    if (ruhig) { w.classList.add('still'); bauen(); malen(.78, 0); w.dataset.phase = 'ende'; addEventListener('resize', () => { bauen(); malen(.78, 0); }); return; }
    let bb = innerWidth; addEventListener('resize', () => { if (innerWidth !== bb || Math.abs(c.parentElement.clientHeight * Math.min(1.75, devicePixelRatio) - h) > 160) { bb = innerWidth; bauen(); } });
    new IntersectionObserver(([e]) => { const vor = sichtbar; sichtbar = e.isIntersecting; if (sichtbar && !vor) requestAnimationFrame(lauf); }).observe(w); malen(stand(), 0);
}
