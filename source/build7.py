"""Build step 7 (2026-12-06): Eat is a list only.

Removes the schematic map from Eat in ../app.js. The list is sorted nearest
first by default, and each place's Directions button opens Google Maps with
directions to it (walking or driving, matching the time shown). The Google
Maps app opens on phones that have it; otherwise the website does. Also
updates the Eat footnote, bumps the cache in ../sw.js, notes the change in
../README.md and rebuilds ../phone-app.zip. Safe to run more than once.
Run it after build6.py.
"""
import pathlib, re, zipfile

SRC = pathlib.Path(__file__).resolve().parent
APP = SRC.parent
CACHE = 'fhp-v14'

def rep(s, a, b):
    if b in s:
        return s
    assert a in s, a[:80]
    return s.replace(a, b, 1)

app = APP / 'app.js'
js = app.read_text()

# List only, nearest first by default
js = rep(js, "meal=f.meal||mealNow(),view=f.view||'list';", "meal=f.meal||mealNow();")
js = rep(js, "const so=f.sort||(view==='map'?'near':'price');", "const so=f.sort||'near';")
js = re.sub(r"\n  <div class=\"seg\" role=\"group\" aria-label=\"View\">.*?</div>", "", js, count=1)
js = rep(js, '<select data-f="dfsort" aria-label="Sort"><option value="price" ${so===\'price\'?\'selected\':\'\'}>Cheapest first</option><option value="near" ${so===\'near\'?\'selected\':\'\'}>Nearest first</option>',
         '<select data-f="dfsort" aria-label="Sort"><option value="near" ${so===\'near\'?\'selected\':\'\'}>Nearest first</option><option value="price" ${so===\'price\'?\'selected\':\'\'}>Cheapest first</option>')
# Drop the map view block
js = re.sub(r"\n if\(view==='map'\)\{\n.*?\n \}\n(?= return head\+tools\+`<div class=\"rgrid\">)", "\n", js, count=1, flags=re.S)
assert "view==='map'" not in js
js = re.sub(r"\n if\(a==='dview'\)\{[^\n]*", "", js, count=1)
js = re.sub(r"\n if\(a==='pin'\)\{[^\n]*", "", js, count=1)

# Directions: open Google Maps turn-by-turn to the place
js = rep(js, 'href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r.n+\', Orlando FL\')}" target="_blank" rel="noopener">Directions ↗</a>',
         'href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(r.n+(r.park===\'epic\'?\', Epic Universe\':[\'usf\',\'ioa\',\'cw\'].includes(r.park)?\', Universal Orlando Resort\':r.park===\'out\'?\', \'+r.area:\'\')+\', Orlando, FL\')}&travelmode=${r.tv&&r.tv.mode===\'drive\'?\'driving\':\'walking\'}" target="_blank" rel="noopener" aria-label="Directions to ${esc(r.n)} in Google Maps">Directions ↗</a>')

FOOT_OLD = re.search(r'const foot=`<p class="mute" style="font-size:13px">.*?</p>`', js).group(0)
FOOT_NEW = ('const foot=`<p class="mute" style="font-size:13px">Nearest first, from ${esc(o.l)}. Times are rough: '
            'drive times from inside a park include about 15 minutes to get out to the car or bus. '
            'Directions opens Google Maps. Prices are from current menus (see each card); ratings are samples.</p>`')
js = js.replace(FOOT_OLD, FOOT_NEW, 1)
app.write_text(js)

sw = APP / 'sw.js'
sw.write_text(re.sub(r"const CACHE = 'fhp-v\d+';", f"const CACHE = '{CACHE}';", sw.read_text()))

rd = (APP / 'README.md').read_text()
rd = re.sub(r"it's `fhp-v\d+` now", f"it's `{CACHE}` now", rd)
rd = rep(rd, "dining list and map with ratings", "dining list with ratings")
NOTE = """## Eat is a list (added 6 Dec 2026)

- The map on Eat is gone. Eat is one list, nearest first, with walk or drive times from where you are (or your next ride).
- Directions opens Google Maps with directions to the place, walking or driving to match the time shown.
- Built by `source/build7.py` (safe to run again); run it after `build6.py`.

"""
if '## Eat is a list' not in rd:
    rd = rep(rd, '## Files', NOTE + '## Files')
(APP / 'README.md').write_text(rd)

files = ['index.html', 'app.css', 'app.js', 'manifest.webmanifest', 'sw.js', 'README.md',
         'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png']
with zipfile.ZipFile(APP / 'phone-app.zip', 'w', zipfile.ZIP_DEFLATED) as z:
    for f in files:
        z.write(APP / f, 'phone-app/' + f)
print('ok', len(js))
