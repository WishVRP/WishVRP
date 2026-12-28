#!/usr/bin/env python3
"""Erzeugt die Beispieltöne für „Dinge, die erzählen“. Alles berechnet, keine fremde Aufnahme, keine Stimme.
Spieluhr: Wiegenlied von Johannes Brahms, 1868, gemeinfrei. Aufruf: python3 werkzeug/toene.py"""
import subprocess, tempfile, wave, pathlib
import numpy as np
R = 44100; rng = np.random.default_rng(7); ziel = pathlib.Path(__file__).parent.parent / 'public/ton'; ziel.mkdir(exist_ok=True)
def band(x, a, b):
    F = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / R); F *= np.exp(-((np.log(np.maximum(f, 1)) - np.log((a * b) ** .5)) / np.log(b / a) * 2) ** 2); y = np.fft.irfft(F, len(x)); return y / np.abs(y).max()
def sichern(name, x, laut=.6):
    n = int(.25 * R); x[:n] *= np.linspace(0, 1, n); x[-R:] *= np.linspace(1, 0, R); x = x / np.abs(x).max() * laut
    with tempfile.NamedTemporaryFile(suffix='.wav') as t:
        with wave.open(t.name, 'wb') as w: w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((x * 32767).astype('<i2').tobytes())
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', t.name, '-c:a', 'aac', '-b:a', '96k', str(ziel / f'{name}.m4a')], check=True)
# Hobel: ziehende Späne, dazwischen das Zurücksetzen
x = np.zeros(17 * R); t = .5
while t < 15:
    n = int(rng.uniform(.75, 1.05) * R); h = np.sin(np.linspace(0, np.pi, n)) ** .6; roh = rng.standard_normal(n)
    zug = band(roh, 900, 5200) * h * (1 + .35 * np.sin(2 * np.pi * np.cumsum(np.linspace(26, 40, n)) / R)) + .5 * band(roh, 160, 700) * h
    i = int(t * R); x[i:i + n] += zug; j = i + n + int(.12 * R); k = int(.28 * R); x[j:j + k] += .16 * band(rng.standard_normal(k), 300, 1600) * np.sin(np.linspace(0, np.pi, k)); t += n / R + rng.uniform(.62, .85)
sichern('hobelbank', x, .5)
# Regen am Fenster
n = 18 * R; x = .5 * band(rng.standard_normal(n), 500, 7000) + .25 * band(rng.standard_normal(n), 120, 600)
for _ in range(420):
    i = rng.integers(0, n - 4000); d = np.arange(2600) / R; x[i:i + 2600] += rng.uniform(.1, .6) * np.sin(2 * np.pi * rng.uniform(1300, 3800) * d) * np.exp(-d * rng.uniform(120, 260))
sichern('regen', x, .4)
# Spieluhr
noten = '3:.5 3:.5 5:1.5 3:.5 3:1 5:2 3:.5 5:.5 8:1 7:1.5 6:.5 6:1 5:1 2:.5 3:.5 4:1 2:1 2:.5 3:.5 4:2 2:.5 4:.5 7:.5 6:.5 5:1 7:1 8:2.5'
stufe = {1: 0, 2: 2, 3: 4, 4: 5, 5: 7, 6: 9, 7: 11, 8: 12}; x = np.zeros(24 * R); t = .4; schlag = .78
for z in noten.split():
    s, l = z.split(':'); f = 698.46 * 2 ** (stufe[int(s)] / 12); d = np.arange(int(3 * R)) / R
    ton = sum(a * np.sin(2 * np.pi * f * m * d) * np.exp(-d * q) for m, a, q in ((1, 1, 1.7), (2.01, .35, 3), (3.02, .22, 5), (5.4, .1, 11)))
    i = int((t + rng.uniform(-.012, .012)) * R); e = min(len(x), i + len(ton)); x[i:e] += ton[:e - i]; t += float(l) * schlag
sichern('spieluhr', x[:int((t + 1.2) * R)], .55)
