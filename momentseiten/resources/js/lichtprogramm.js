// Helligkeit und Farbe eines Handys. x: Platz im Saal (0 links, 1 rechts), z: feste Zufallszahl des Handys, t: Sekunden seit dem Start.
// Alle Programme wechseln langsam (deutlich unter einem Wechsel je Sekunde) und blitzen nie.
const zahl = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const glatt = (t) => t * t * (3 - 2 * t);
function mische(farben, p) { const n = farben.length, i = Math.floor(p) % n, f = glatt(p - Math.floor(p)), a = zahl(farben[(i + n) % n]), b = zahl(farben[(i + 1 + n) % n]); return a.map((v, j) => v + (b[j] - v) * f); }
export function leuchte(programm, t, x, farben, z = 0) {
    if (t < 0) return { farbe: zahl(farben[0]), hell: 0 };
    const an = glatt(Math.min(1, t / (programm === 'welle' ? .8 : 2.5))); let hell, p;
    if (programm === 'atmen') { hell = .3 + .7 * (.5 - .5 * Math.cos(t * 2 * Math.PI / 6)); p = t / 6; }
    else if (programm === 'farben') { hell = .85 + .15 * Math.sin(t / 2 + x * 4); p = t / 5 + x * farben.length * .9; }
    else if (programm === 'sterne') { const u = 3.4 + z * 3; hell = .12 + .88 * (.5 - .5 * Math.cos(t * 2 * Math.PI / u + z * 40)) ** 2; p = Math.floor(z * farben.length); }
    else { // Welle: läuft in 5 Sekunden hin und wieder zurück, bei jedem Durchgang in der nächsten Farbe
        const D = 5, r = Math.floor(t / D), l = t / D - r, ort = -.35 + 1.7 * (r % 2 ? 1 - l : l), a = (x - ort) / .24; hell = .13 + .87 * Math.exp(-a * a); p = r + (Math.abs(a) < 2 ? 0 : .0001); }
    return { farbe: mische(farben, p), hell: hell * an };
}
export const css = ({ farbe, hell }) => `rgb(${farbe.map((v) => Math.round(v * hell)).join(' ')})`;
