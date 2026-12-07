"""Build step 9 (2026-12-07): Disney Springs restaurants and bars on Eat.

Adds 17 Disney Springs places to the Eat list in ../app.js, with prices from
current menus (via 2026 menu guides that quote Disney's own menus), a Menu link
(Disney's menu page, or a web search where we couldn't find one) and
directions. Disney Springs is about 25 minutes' drive from Universal, so it is
its own area in the Where filter and counts as a drive. Adds a "Bar" service
type: a bar's adult price is a cocktail plus a small plate, and the tip is
added as at table service. Bumps the cache in ../sw.js, notes the change in
../README.md and rebuilds ../phone-app.zip. Safe to run more than once. Run it
after build8.py.

Sources (read 7 Dec 2026):
  whistlewhileyouwork.com/guides/best-disney-springs-restaurants/ (Disney menus read 19 Oct 2026)
  thedisneyscoop.com/disney-springs-the-landing-menus/ (menus updated 1 Dec 2026)
  ropedropplanner.com/wdw/dining/chicken-guy/menu (2 Dec 2026)
  touringplans.com/disney-springs/dining/jock-lindseys-hangar-bar/menus/lounge (3 Dec 2026)
  seaboundjourneys.com/wdw-disney-springs-bars.html (cocktail prices, 8 Nov 2026)
  disneyworld.disney.go.com/dining/disney-springs/ (price bands, for T-REX, Rainforest Cafe, The Edison)
"""
import json, pathlib, re, zipfile

SRC = pathlib.Path(__file__).resolve().parent
APP = SRC.parent
CACHE = 'fhp-v16'
D = 'https://disneyworld.disney.go.com/dining/disney-springs/'

def rep(s, a, b):
    if b in s:
        return s
    assert a in s, a[:80]
    return s.replace(a, b, 1)

TD, QD, KTD = 4.79, 4.79, 3.50   # fountain drink, kids' drink (same as the Universal figures)
def place(n, t, cuisine, main, kid, src, drink=True):
    a = main + (TD if drink else 0)
    k = kid + (KTD if t != 'quick' else QD) if drink else kid
    return [n, 'ds', 'Disney Springs', t, cuisine, round(a, 2), round(k, 2), src]

# name, service, cuisine, typical adult main $, kids' meal $, source
DS = [
    place('The Boathouse', 'table', 'Seafood & steak', 45, 14, 'g'),            # fish $38-48.50
    place('Chef Art Smith’s Homecomin’', 'table', 'Southern', 34, 13, 'g'),     # mains $30-42, kids $13
    place('Raglan Road Irish Pub', 'table', 'Irish', 30, 12, 'g'),              # mains $23.50-41, kids $12
    place('T-REX', 'table', 'American', 28, 13.5, 'g'),                          # $$ band, kids $11.99-14.99
    place('Rainforest Cafe', 'table', 'American', 28, 13.5, 'g'),                # $$ band, kids $11.99-14.99
    place('Paddlefish', 'table', 'Seafood', 38, 14, 'g'),                        # fish $24-48
    place('Morimoto Asia', 'table', 'Pan-Asian', 30, 14, 'g'),                   # noodles and rice $20-38
    place('Jaleo', 'table', 'Spanish tapas', 38, 14, 'g'),                       # tapas $11-39 (about 3 each)
    place('Enzo’s Hideaway', 'table', 'Italian', 30, 14, 'g'),                   # pasta $22-56, kids $12-16
    place('Earl of Sandwich', 'quick', 'Sandwiches', 9.5, 6.49, 'g'),            # hot sandwiches $8.49-9.49
    place('Chicken Guy!', 'quick', 'Chicken', 13, 7.49, 'g'),                    # sandwiches $7.99-10.49 + side
    place('Blaze Pizza', 'quick', 'Pizza', 13.5, 8, 'g'),                        # signature pizza $13.50
    place('Gideon’s Bakehouse', 'quick', 'Bakery', 7, 7, 'g'),                   # cookies $7
    # Bars: adult = cocktail + small plate, kids = soft drink + shared small plate
    place('Jock Lindsey’s Hangar Bar', 'bar', 'Bar', 20 + 17, 6.5 + 8, 'g', drink=False),   # cocktails $18-28, bites $10-25
    place('Wine Bar George', 'bar', 'Wine bar', 15 + 14, 5 + 8, 'g', drink=False),          # small plates $8-18
    place('Dockside Margaritas', 'bar', 'Bar', 19, 5, 'g', drink=False),                    # margaritas from $17; drinks only
    place('The Edison', 'bar', 'Gastropub', 18 + 30, 13 + 3.5, 'g', drink=False),           # cocktails $17-38, $$ food
]

MENU = {
    'The Boathouse': D + 'boathouse-restaurant/menus/',
    'Chef Art Smith’s Homecomin’': D + 'chef-art-smiths-homecomin/menus/',
    'Raglan Road Irish Pub': D + 'raglan-road-irish-pub-and-restaurant/menus/',
    'T-REX': D + 't-rex/menus/',
    'Paddlefish': D + 'paddlefish/menus/',
    'Morimoto Asia': D + 'morimoto-asia/menus/',
    'Jaleo': D + 'jaleo/menus/',
    'Enzo’s Hideaway': D + 'enzos-hideaway/menus/',
    'Earl of Sandwich': D + 'earl-of-sandwich/menus/',
    'Chicken Guy!': D + 'chicken-guy/menus/',
    'Blaze Pizza': D + 'blaze-pizza/menus/',
    'Gideon’s Bakehouse': D + 'gideons-bakehouse/menus/',
    'Jock Lindsey’s Hangar Bar': D + 'jock-lindseys-hangar-bar/menus/',
    'Wine Bar George': D + 'wine-bar-george/menus/',
}

def js_val(v):
    if isinstance(v, str):
        return "'" + v.replace("'", "\\'") + "'"
    if isinstance(v, float) and v.is_integer():
        v = int(v)
    return str(v)

app = APP / 'app.js'
js = app.read_text()

# Restaurants: insert the Disney Springs rows (between markers, so a re-run replaces them)
rows = ''.join('\n ' + '[' + ','.join(js_val(v) for v in r) + '],' for r in DS)
block = '\n // Disney Springs (source/build9.py):start' + rows + '\n // Disney Springs:end'
if '// Disney Springs (source/build9.py):start' in js:
    js = re.sub(r"\n // Disney Springs \(source/build9\.py\):start.*?\n // Disney Springs:end", lambda m: block, js, count=1, flags=re.S)
else:
    js = rep(js, "\n].map(([n,park,area,type,cuisine,a,k,src,z,ff])", "," + block + "\n].map(([n,park,area,type,cuisine,a,k,src,z,ff])")

# Area, drive distances and labels
js = rep(js, "epic:{x:560,y:560,w:270,h:120,l:'Epic Universe (separate site)'},", "epic:{x:560,y:560,w:270,h:120,l:'Epic Universe (separate site)'},ds:{x:2500,y:1300,w:270,h:200,l:'Disney Springs (about 25 min drive)'},")
js = rep(js, "const DRIVEZ=['epic','west','east'];", "const DRIVEZ=['epic','west','east','ds'];")
js = rep(js, "cw:'CityWalk',hotel:'Hotel',out:'Outside'};", "cw:'CityWalk',hotel:'Hotel',out:'Outside',ds:'Disney Springs'};")
js = rep(js, "['out','Outside the parks'],['ff','Fast food chains']", "['out','Outside the parks'],['ds','Disney Springs'],['ff','Fast food chains']")
js = rep(js, "<option value=\"table\" ${f.type==='table'?'selected':''}>Table service</option>",
         "<option value=\"table\" ${f.type==='table'?'selected':''}>Table service</option><option value=\"bar\" ${f.type==='bar'?'selected':''}>Bars</option>")
js = rep(js, "<option value=\"all\">Quick and table</option>", "<option value=\"all\">All places</option>")

# Bars: tip like table service; label
js = rep(js, "(r.type==='table'?TIP:0)", "(r.type!=='quick'?TIP:0)")
js = rep(js, "${r.type==='table'?'Table':'Quick'}", "${r.type==='table'?'Table':r.type==='bar'?'Bar':'Quick'}")
js = rep(js, "${r.type==='table'?' + 20% tip · book ahead':''}", "${r.type==='table'?' + 20% tip · book ahead':r.type==='bar'?' + 20% tip':''}")
js = rep(js, "~${usd(r.a)} adult · ~${usd(r.k)} child, with drink",
         "~${usd(r.a)} adult · ~${usd(r.k)} child${r.type==='bar'?' (adult price includes a cocktail)':', with drink'}")

# Directions and menu search for Disney Springs
js = rep(js, "(r.park==='epic'?', Epic Universe':", "(r.park==='ds'?', Disney Springs, Lake Buena Vista':r.park==='epic'?', Epic Universe':")
js = rep(js, "(r.park==='out'?'':r.park==='hotel'?", "(r.park==='out'?'':r.park==='ds'?' Disney Springs':r.park==='hotel'?")
js = re.sub(r"const MENU=(\{.*?\});\n", lambda m: 'const MENU=' + json.dumps({**json.loads(m.group(1)), **MENU}, ensure_ascii=False) + ';\n', js, count=1)
js = rep(js, "const where=r=>r.park==='out'?", "const where=r=>r.park==='ds'?'Disney Springs':r.park==='out'?")
app.write_text(js)

sw = APP / 'sw.js'
sw.write_text(re.sub(r"const CACHE = 'fhp-v\d+';", f"const CACHE = '{CACHE}';", sw.read_text()))

rd = (APP / 'README.md').read_text()
rd = re.sub(r"it's `fhp-v\d+` now", f"it's `{CACHE}` now", rd)
NOTE = """## Disney Springs (added 7 Dec 2026)

- Eat lists 17 Disney Springs restaurants and bars, with menu prices, Menu links and Google Maps directions. Pick Disney Springs in the Where filter, or Bars in the service filter.
- Disney Springs is about 25 minutes' drive from Universal, so it counts as a drive in the times and nearest-first order.
- A bar's adult price is a cocktail plus a small plate; a 20% tip is added as at table service.
- Built by `source/build9.py` (safe to run again; run it after `build8.py`).

"""
if '## Disney Springs' not in rd:
    rd = rep(rd, '## Files', NOTE + '## Files')
(APP / 'README.md').write_text(rd)

files = ['index.html', 'app.css', 'app.js', 'manifest.webmanifest', 'sw.js', 'README.md',
         'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png']
with zipfile.ZipFile(APP / 'phone-app.zip', 'w', zipfile.ZIP_DEFLATED) as z:
    for f in files:
        z.write(APP / f, 'phone-app/' + f)
print('ok', len(js))
