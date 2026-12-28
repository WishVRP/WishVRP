#!/usr/bin/env python3
"""Beispielbilder „aus vielen Handys“: Ausschnitte der eigenen Motive, je Augenblick mehrere Blickwinkel.
Schreibt database/seeders/gaestebilder/ und den Bilderbogen public/motive/mosaik-teile.webp. Aufruf: python3 werkzeug/gaestebilder.py"""
import random, subprocess, pathlib, shutil
b = pathlib.Path(__file__).parent.parent; ziel = b / 'database/seeders/gaestebilder'; shutil.rmtree(ziel, ignore_errors=True); ziel.mkdir(); random.seed(21)
plan = [('13-42', 'huegel', 3), ('14-21', 'strauss', 7), ('15-08', 'fest', 6), ('16-35', 'blumen', 5), ('17-50', 'blueten', 4), ('18-41', 'tafel', 6), ('19-54', 'abendsonne', 5), ('20-37', 'lichter', 6), ('21-43', 'tanz', 7), ('23-15', 'garten', 5), ('00-05', 'fest', 4)]
alle = []
def schnitt(motiv, aus, x, y, g, dreh, kipp, hell, satt, seite='600x600'):
    subprocess.run(['convert', str(b / f'public/motive/{motiv}-1600.jpg'), '-distort', 'SRT', f'{x},{y} 1 {dreh}', '-crop', f'{g}x{g}+{int(x - g / 2)}+{int(y - g / 2)}', '+repage', *(['-flop'] if kipp else []), '-modulate', f'{hell},{satt}', '-resize', seite, '-strip', '-quality', '76', str(aus)], check=True)
for z, m, n in plan:
    for i in range(n):
        g = random.randint(430, 1000); x = random.randint(g // 2 + 60, 1540 - g // 2); y = random.randint(g // 2 + 50, max(g // 2 + 51, 1150 - g // 2)); f = ziel / f'{z}_{i + 1}_{m}.jpg'
        schnitt(m, f, x, y, g, random.uniform(-5, 5), random.random() < .35, random.randint(86, 116), random.randint(80, 125)); alle.append(f)
# Bogen für die Webseite: 16 mal 8 Teile, 80 Punkte groß
extra = ziel / 'x'; extra.mkdir()
for i in range(128 - len(alle)):
    m = random.choice(['strauss', 'lichter', 'abendsonne', 'blumen', 'huegel', 'fest', 'garten', 'tanz', 'blueten', 'tafel', 'paar', 'horizont']); g = random.randint(260, 760); f = extra / f'{i}.jpg'
    schnitt(m, f, random.randint(g // 2 + 40, 1560 - g // 2), random.randint(g // 2 + 40, max(g // 2 + 41, 1160 - g // 2)), g, 0, False, random.randint(80, 125), random.randint(80, 125), '160x160'); alle.append(f)
random.shuffle(alle)
subprocess.run(['montage', *map(str, alle), '-tile', '16x8', '-geometry', '80x80+0+0', '-quality', '70', str(b / 'public/motive/mosaik-teile.webp')], check=True); shutil.rmtree(extra)
