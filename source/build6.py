"""Build step 6 (2026-12-06): real restaurant prices on Eat.

Replaces the sample per-person prices in ../app.js with figures from current
menus (checked 6 Dec 2026). Each restaurant now has a typical adult meal
(a usual main plus a fountain drink) and a kids' meal (kids' entree plus a
drink), and a note of where the figure came from:

  u  Universal's own online menu
  g  a 2026 menu-price guide (menu boards photographed or copied in 2025-26)
  e  our estimate (no published menu prices found)

"Family, all-in" is now 2 adults + 2 kids, plus 6.5% tax and 20% tip at
table service. Also updates the About text, adds a $40 price filter, bumps
the cache in ../sw.js, notes the change in ../README.md and rebuilds
../phone-app.zip. Safe to run more than once. Run it after build5.py.

Sources used (all read 6 Dec 2026):
  Universal menus: universalorlando.com .../dining/<restaurant>/menu.html for
    Mythos, Leaky Cauldron, Finnegan's, Confisco Grille, Toothsome, Mel's
  Epic Universe:   whistlewhileyouwork.com/guides/epic-universe-restaurants/
                   (prices as of 20 Mar 2026; Atlantic Aug 2025),
                   whistlewhileyouwork.com/guides/pizza-moon-epic-universe/
  Others:          orlando-themeparks.com Islands / Studios dining guides (2026),
                   themeparkpro.com/universal-orlando-food-prices/ (May 2026),
                   orlandoinformer.com/universal/bigfire/ (Jul 2025)
"""
import pathlib, re, zipfile

SRC = pathlib.Path(__file__).resolve().parent
APP = SRC.parent
CACHE = 'fhp-v13'

def rep(s, a, b):
    if b in s:
        return s
    assert a in s, a[:80]
    return s.replace(a, b, 1)

# Drinks: Universal fountain soda $5.00 at table service, Freestyle cup $4.79 at
# quick service; kids' soda $3.50 at table service.
TD, QD, KTD = 5.00, 4.79, 3.50
def park(n, p, area, t, cuisine, main, kid, src):
    d, kd = (TD, KTD) if t == 'table' else (QD, QD)
    return [n, p, area, t, cuisine, round(main + d, 2), round(kid + kd, 2), src]

# name, park, area, service, cuisine, typical adult main $, kids' meal $, source
ROWS = [
    park('Mythos Restaurant', 'ioa', 'The Lost Continent', 'table', 'Mediterranean', 36, 13, 'u'),       # mains $29-49, kids $12-13
    park('Confisco Grille', 'ioa', 'Port of Entry', 'table', 'American', 24, 11.95, 'u'),                # mains $16.95-34.95
    park('Three Broomsticks', 'ioa', 'Hogsmeade', 'quick', 'British', 19, 9.99, 'g'),                    # $12-20, fish & chips $19.99
    park('Thunder Falls Terrace', 'ioa', 'Jurassic Park', 'quick', 'BBQ', 18, 9.99, 'g'),                # $12-18
    park('Croissant Moon Bakery', 'ioa', 'Port of Entry', 'quick', 'Bakery', 12, 8, 'e'),
    park('Circus McGurkus Cafe Stoo-pendous', 'ioa', 'Seuss Landing', 'quick', 'American', 16, 9.99, 'g'),
    park('Leaky Cauldron', 'usf', 'Diagon Alley', 'quick', 'British', 20, 9.99, 'u'),                    # mains $17.99-27.99, kids $9.99
    park('Finnegan’s Bar & Grill', 'usf', 'New York', 'table', 'Irish', 26, 10.95, 'u'),                 # mains $20.95-38.95, kids $10.95
    park('Krusty Burger', 'usf', 'Springfield', 'quick', 'Burgers', 15, 9.99, 'g'),                      # entrees under $15
    park('Louie’s Italian', 'usf', 'New York', 'quick', 'Italian', 15, 9.99, 'g'),                       # $12-18
    park('Mel’s Drive-In', 'usf', 'Hollywood', 'quick', 'American', 17, 9.99, 'u'),                      # platters $13.49-21.49
    park('Lard Lad Donuts', 'usf', 'Springfield', 'quick', 'Snacks', 8, 8, 'e'),
    park('The Toadstool Cafe', 'epic', 'Super Nintendo World', 'quick', 'Mushroom Kingdom', 20, 11, 'g'),  # $17.99-25.99
    park('Mead Hall', 'epic', 'Isle of Berk', 'quick', 'Viking', 21, 11, 'g'),                           # $18.99 up; $49.99 platter is to share
    park('The Burning Blade Tavern', 'epic', 'Dark Universe', 'quick', 'Pub food', 13, 10, 'g'),         # $11.49-12.99
    park('Pizza Moon', 'epic', 'Celestial Park', 'quick', 'Pizza', 19, 10, 'g'),                          # pizzas $18.99-19.99
    park('Atlantic', 'epic', 'Celestial Park', 'table', 'Seafood', 34, 13, 'g'),                         # $21-48
    park('Bigfire', 'cw', 'CityWalk', 'table', 'American grill', 30, 13, 'g'),                           # entrees $22-49, kids $12-13
    park('The Toothsome Chocolate Emporium', 'cw', 'CityWalk', 'table', 'American', 28, 11.95, 'u'),     # $22.95-49.95, kids $11.95
    park('Dockside food court', 'hotel', 'Dockside Inn & Suites', 'quick', 'Food court', 14, 9, 'e'),
]
# Chains outside the parks: meal deal with drink (adult), kids' meal. Estimates.
CHAINS = [
    ["McDonald's", 'out', 'Kirkman Road', 'quick', 'Burgers', 11, 6, 'e', 'west', 1],
    ['Chick-fil-A', 'out', 'Kirkman Road', 'quick', 'Chicken', 11, 6.5, 'e', 'west', 1],
    ["Wendy's", 'out', 'Kirkman Road', 'quick', 'Burgers', 10.5, 6, 'e', 'west', 1],
    ['Taco Bell', 'out', 'Kirkman Road', 'quick', 'Tex-Mex', 9, 6, 'e', 'west', 1],
    ["Denny's", 'out', 'Kirkman Road', 'table', 'Diner', 18, 9, 'e', 'west'],
    ['Five Guys', 'out', 'International Drive', 'quick', 'Burgers', 17, 10, 'e', 'east', 1],
    ['Chipotle', 'out', 'International Drive', 'quick', 'Mexican', 14, 8, 'e', 'east', 1],
    ['Starbucks', 'out', 'International Drive', 'quick', 'Coffee', 9, 6, 'e', 'east', 1],
    ['IHOP', 'out', 'International Drive', 'table', 'Breakfast', 18, 9, 'e', 'east'],
    ['Olive Garden', 'out', 'International Drive', 'table', 'Italian', 25, 11, 'e', 'east'],
]

def js_val(v):
    if isinstance(v, str):
        return "'" + v.replace("'", "\\'") + "'"
    if isinstance(v, float) and v.is_integer():
        v = int(v)
    return str(v)

rows = ',\n '.join('[' + ','.join(js_val(v) for v in r) + ']' for r in ROWS + CHAINS)
REST = ("const REST=[ // prices checked 6 Dec 2026 (source/build6.py): a = adult main + drink, k = kids' meal + drink\n "
        + rows +
        "\n].map(([n,park,area,type,cuisine,a,k,src,z,ff])=>({n,park,area,type,cuisine,a,k,pp:a,src,z:z||park,ff:!!ff}));")

app = APP / 'app.js'
js = app.read_text()
js, n = re.subn(r"const REST=\[.*?\]\.map\(\(\[n,park,area,type,cuisine,[^\n]*\);", lambda m: REST, js, count=1, flags=re.S)
assert n == 1, 'REST not found'

# 2 adults + 2 kids, tax, tip at table service
js, n = re.subn(r"const allIn=r=>[^\n]*;", "const allIn=r=>Math.round((2*r.a+2*r.k)*(1+TAX+(r.type==='table'?TIP:0)));", js, count=1)
assert n == 1
js = rep(js, "const TAX=.065,TIP=.2;",
         "const TAX=.065,TIP=.2;\nconst SRCT={u:'Universal menu prices, Dec 2026',g:'menu prices from 2026 guides',e:'price estimate'};")

# Card: adult / child line and where the price comes from
js = rep(js, "<span class=\"mute\" style=\"font-size:13px\">~$${r.pp} pp · family ${usd(r.pp*4)}</span>",
         "<span class=\"mute\" style=\"font-size:13px\">~${usd(r.a)} adult · ~${usd(r.k)} child, with drink</span>")
js = rep(js, "<div class=\"mute\" style=\"font-size:12.5px\">incl. ${Math.round(TAX*1000)/10}% tax${r.type==='table'?' + 20% tip · book ahead':''}</div>",
         "<div class=\"mute\" style=\"font-size:12.5px\">2 adults + 2 kids, incl. ${Math.round(TAX*1000)/10}% tax${r.type==='table'?' + 20% tip · book ahead':''} · ${SRCT[r.src]}</div>")
js = rep(js, "<span class=\"mute\" style=\"font-size:13px\">family, all-in</span>",
         "<span class=\"mute\" style=\"font-size:13px\">2 adults + 2 kids, all-in · ${SRCT[sel.src]}</span>")

# Price filter: adult meal with drink; add $40
js = rep(js, "${[10,15,20,25,30].map(v=>", "${[10,15,20,25,30,40].map(v=>")
js = rep(js, ">Up to $${v} pp</option>", ">Up to $${v} adult meal</option>")

ABOUT_OLD = "Restaurants, prices and spends are samples."
ABOUT_NEW = ("Restaurant prices come from current menus (Universal's own menus where published, otherwise 2026 menu guides; "
             "outside chains are estimates), checked 6 Dec 2026, and can change. Ratings are samples.")
js = rep(js, ABOUT_OLD, ABOUT_NEW)
app.write_text(js)

ex = SRC / 'extra.js'
ex.write_text(rep(ex.read_text(), ABOUT_OLD, ABOUT_NEW))

sw = APP / 'sw.js'
sw.write_text(re.sub(r"const CACHE = 'fhp-v\d+';", f"const CACHE = '{CACHE}';", sw.read_text()))

rd = (APP / 'README.md').read_text()
rd = re.sub(r"it's `fhp-v\d+` now", f"it's `{CACHE}` now", rd)
rd = rep(rd, "- Waits, crowd levels and restaurants are samples:", "- Waits, crowd levels and restaurant ratings are samples (restaurant prices are real, see below):")
NOTE = """## Real restaurant prices (added 6 Dec 2026)

- Eat now uses prices from current menus instead of sample figures. Each place shows a typical adult meal (a usual main plus a fountain drink) and a kids' meal with a drink.
- The all-in figure is for 2 adults and 2 kids, with 6.5% tax, plus a 20% tip at table service. Log spend starts from that figure.
- Each card says where its price comes from: Universal's own menu, a 2026 menu-price guide, or our estimate where no menu prices are published (Croissant Moon, Lard Lad, the Dockside food court and the chains outside the parks).
- The price filter is now per adult meal and goes up to $40. Ratings are still samples.
- Figures and sources are in `source/build6.py` (safe to run again; run it after `build5.py`).

"""
if '## Real restaurant prices' not in rd:
    rd = rep(rd, '## Files', NOTE + '## Files')
(APP / 'README.md').write_text(rd)

files = ['index.html', 'app.css', 'app.js', 'manifest.webmanifest', 'sw.js', 'README.md',
         'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png']
with zipfile.ZipFile(APP / 'phone-app.zip', 'w', zipfile.ZIP_DEFLATED) as z:
    for f in files:
        z.write(APP / f, 'phone-app/' + f)
print('ok', len(js))
