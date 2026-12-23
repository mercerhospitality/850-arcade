#!/usr/bin/env python3
"""Collect every games/<slug>/game.json into games.js, which the home page reads.

Usage: python3 build.py [folder]
With a folder, first copies each game folder in it that has index.html, cover.jpg and game.json into games/.
"""
import json, pathlib, shutil, sys

ROOT = pathlib.Path(__file__).resolve().parent
NEEDS = ('index.html', 'cover.jpg', 'game.json')

if len(sys.argv) > 1:
    for src in sorted(pathlib.Path(sys.argv[1]).iterdir()):
        if not src.is_dir():
            continue
        missing = [n for n in NEEDS if not (src / n).exists()]
        if missing:
            print('skipped', src.name, 'missing', ', '.join(missing))
            continue
        shutil.copytree(src, ROOT / 'games' / src.name, dirs_exist_ok=True,
                        ignore=shutil.ignore_patterns('src', '*.md', '.*'))
        print('copied', src.name)

# Shared songs: every game without its own soundtrack (a music.mp3 beside it, or "music": true in game.json) loads ../../music.js last.
TAG = '<script src="../../music.js"></script>'
for f in (ROOT / 'games').glob('*/game.json'):
    page = f.parent / 'index.html'
    html = page.read_text(encoding='utf8')
    own = (f.parent / 'music.mp3').exists() or json.loads(f.read_text(encoding='utf8')).get('music')
    if TAG not in html and not own:
        cut = html.rfind('</body>')
        if cut < 0:
            cut = len(html)
        page.write_text(html[:cut] + TAG + '\n' + html[cut:], encoding='utf8')

# Controllers: pad.js holds each game's buttons, gamepad.js reads the pad. A game with "pad": true in game.json has its own support.
PADS = '<script src="../../pad.js"></script><script src="../../gamepad.js"></script>'
for f in (ROOT / 'games').glob('*/game.json'):
    page = f.parent / 'index.html'
    html = page.read_text(encoding='utf8')
    if PADS not in html and not json.loads(f.read_text(encoding='utf8')).get('pad'):
        cut = html.rfind('</body>')
        if cut < 0:
            cut = len(html)
        page.write_text(html[:cut] + PADS + '\n' + html[cut:], encoding='utf8')

games = []
for f in (ROOT / 'games').glob('*/game.json'):
    g = json.loads(f.read_text(encoding='utf8'))
    g['slug'] = f.parent.name
    if not g.get('hidden'):
        games.append(g)
games.sort(key=lambda g: (g.get('group') != 'standrews', g.get('order', 99), g['title']))
(ROOT / 'games.js').write_text('/* Made by build.py from the game.json files. Do not edit by hand. */\nconst GAMES = '
                               + json.dumps(games, indent=1, ensure_ascii=False).replace('</', '<\\/') + ';\n', encoding='utf8')
print(len(games), 'games:', ', '.join(g['slug'] for g in games))
