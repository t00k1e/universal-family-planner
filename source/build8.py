"""Build step 8 (2026-12-07): Menu link on each Eat card.

Adds a "Menu" link next to Directions in ../app.js. It opens the restaurant's
official menu page: Universal's own page where we found one (checked
7 Dec 2026), the chain's own menu page for places outside the parks, or a web
search for the menu where Universal has no page we could confirm. Bumps the
cache in ../sw.js, notes the change in ../README.md and rebuilds
../phone-app.zip. Safe to run more than once. Run it after build7.py.
"""
import json, pathlib, re, zipfile

SRC = pathlib.Path(__file__).resolve().parent
APP = SRC.parent
CACHE = 'fhp-v15'
U = 'https://www.universalorlando.com/web/en/us/things-to-do/dining/'

MENU = {
    'Mythos Restaurant': U + 'mythos-restaurant/menu.html',
    'Confisco Grille': U + 'confisco-grille/menu.html',
    'Three Broomsticks': U + 'three-broomsticks/menu.html',
    'Thunder Falls Terrace': U + 'thunder-falls-terrace',
    'Croissant Moon Bakery': U + 'croissant-moon-bakery/menu.html',
    'Leaky Cauldron': U + 'leaky-cauldron/menu.html',
    'Finnegan’s Bar & Grill': U + 'finnegans-bar-grill/menu.html',
    'Krusty Burger': U + 'krusty-burger/menu.html',
    'Mel’s Drive-In': U + 'mels-drive-in/menu.html',
    'The Toadstool Cafe': U + 'toadstool-cafe',
    'Mead Hall': U + 'mead-hall',
    'The Burning Blade Tavern': U + 'the-burning-blade-tavern',
    'Atlantic': U + 'atlantic',
    'The Toothsome Chocolate Emporium': U + 'toothsome-chocolate-emporium-and-savory-feast-kitchen/menu.html',
    "McDonald's": 'https://www.mcdonalds.com/us/en-us/full-menu.html',
    'Chick-fil-A': 'https://www.chick-fil-a.com/menu',
    "Wendy's": 'https://www.wendys.com/menu',
    'Taco Bell': 'https://www.tacobell.com/food',
    "Denny's": 'https://www.dennys.com/menu',
    'Five Guys': 'https://www.fiveguys.com/menu',
    'Chipotle': 'https://www.chipotle.com/',
    'Starbucks': 'https://www.starbucks.com/menu',
    'IHOP': 'https://www.ihop.com/en/menu',
    'Olive Garden': 'https://www.olivegarden.com/menu',
}

def rep(s, a, b):
    if b in s:
        return s
    assert a in s, a[:80]
    return s.replace(a, b, 1)

app = APP / 'app.js'
js = app.read_text()

block = ("// Menu pages (source/build8.py, checked 7 Dec 2026). Places without one get a web search for their menu.\n"
         "const MENU=" + json.dumps(MENU, ensure_ascii=False) + ";\n"
         "const menuUrl=r=>MENU[r.n]||'https://www.google.com/search?q='+encodeURIComponent(r.n+(r.park==='out'?'':r.park==='hotel'?' Universal Endless Summer Dockside Inn':' Universal Orlando')+' menu');\n")
if 'const MENU=' in js:
    js = re.sub(r"// Menu pages \(source/build8\.py.*?\nconst MENU=.*?;\nconst menuUrl=[^\n]*\n", lambda m: block, js, count=1, flags=re.S)
else:
    js = rep(js, "const ZONES={", block + "const ZONES={")

LINK = ('<a class="btn ghost" style="text-decoration:none;display:inline-grid;place-items:center" href="${menuUrl(r)}" '
        'target="_blank" rel="noopener" aria-label="${esc(r.n)} menu">Menu ↗</a>')
if LINK not in js:
    js = rep(js, 'in Google Maps">Directions ↗</a>`;', 'in Google Maps">Directions ↗</a>' + LINK + '`;')
app.write_text(js)

sw = APP / 'sw.js'
sw.write_text(re.sub(r"const CACHE = 'fhp-v\d+';", f"const CACHE = '{CACHE}';", sw.read_text()))

rd = (APP / 'README.md').read_text()
rd = re.sub(r"it's `fhp-v\d+` now", f"it's `{CACHE}` now", rd)
NOTE = """## Menu links (added 7 Dec 2026)

- Each place on Eat has a Menu link next to Directions. It opens Universal's own menu page where there is one, the chain's menu for places outside the parks, or a web search for the menu otherwise (Circus McGurkus, Louie's, Lard Lad, Pizza Moon, Bigfire, the Dockside food court).
- The links are in `source/build8.py` (safe to run again; run it after `build7.py`).

"""
if '## Menu links' not in rd:
    rd = rep(rd, '## Files', NOTE + '## Files')
(APP / 'README.md').write_text(rd)

files = ['index.html', 'app.css', 'app.js', 'manifest.webmanifest', 'sw.js', 'README.md',
         'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png']
with zipfile.ZipFile(APP / 'phone-app.zip', 'w', zipfile.ZIP_DEFLATED) as z:
    for f in files:
        z.write(APP / f, 'phone-app/' + f)
print('ok', len(js))
