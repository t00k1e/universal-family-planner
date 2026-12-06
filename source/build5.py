"""Build step 5 (2026-12-06): minimal, calmer interface.

A single style layer at the end of ../app.css (between markers) that quietens
the look without changing what the app does: a neutral palette with one calm
teal accent, flat borderless cards, lighter type weights, an iOS-style
segmented control, a light sidebar, smaller ride art and text-style secondary
buttons. Two small text trims in ../app.js (shorter Today subtitle, no repeated
"historic estimate" note under Next up; the EST tag still says it). Also
updates theme colours in ../index.html and ../manifest.webmanifest, bumps the
cache in ../sw.js and rebuilds ../phone-app.zip. Safe to run more than once.
Run it after build4.py.
"""
import pathlib, re, zipfile

SRC = pathlib.Path(__file__).resolve().parent
APP = SRC.parent
CACHE = 'fhp-v12'
LIGHT, DARK = '#F6F6F4', '#111315'

def rep(s, a, b):
    if b in s:
        return s
    assert a in s, a[:80]
    return s.replace(a, b, 1)

def cblock(s, name, code):
    st, en = f'/* ==== {name}:start */', f'/* ==== {name}:end */'
    body = f'{st}\n{code.strip()}\n{en}\n'
    if st in s:
        return re.sub(re.escape(st) + r'.*?' + re.escape(en) + r'\n', lambda m: body, s, count=1, flags=re.S)
    return s.rstrip('\n') + '\n' + body

CSS = r"""
/* Calm palette: warm neutrals, one teal accent, softer warning colours */
:root{--page:light-dark(#F6F6F4,#111315);--bg:light-dark(#ffffff,#1a1c1f);--ink:light-dark(#1d1f21,#ececec);--mute:light-dark(#7a7d80,#979ca1);--line:light-dark(#ebebe8,#2a2d31);--soft:light-dark(#f2f2ef,#222529);--sea2:light-dark(#1f6f78,#7cc3cb);--side:var(--bg);--acc:light-dark(#c2543e,#f08a74);--accbg:light-dark(#fbf0ec,#33221d);--amb:light-dark(#8a6418,#e8b54a);--ambl:light-dark(#e9c46a,#b88a2c);--ambbg:light-dark(#fbf5e6,#2b2517);--ok:light-dark(#3d8a5f,#6cc293);--blk:light-dark(#ececea,#2a2d31);--usf:#4f7fd6;--ioa:#2a9d8f;--epic:#8a6bd1;--cw:#d4a12a;--out:#5a9147;--hotel:#7a7d80}
body{font-size:15px;line-height:1.5;-webkit-font-smoothing:antialiased}
[style*="Outfit"],[style*="Inter"]{font-family:var(--sans)!important}
h1{font-size:28px;font-weight:650;letter-spacing:-.025em}
h2,.card h2{font-size:15px;font-weight:600;letter-spacing:-.01em}
.card h2{margin-bottom:12px}
.card h2 small,.sh small{font-size:12.5px;font-weight:400}
.hd{margin-bottom:20px}
.hd p{font-size:14px;margin-top:6px}
.mute{color:var(--mute)}

/* Flat surfaces */
.card,.card.soft{border:0;box-shadow:none;border-radius:16px;padding:16px 18px}
.card.soft{background:var(--soft)}
.today2,.grid2,.grid3{gap:12px}
.today2>div{gap:12px!important}
.ribcard{margin-bottom:12px;padding:14px 18px 8px}
.empty{border:0;background:var(--soft);border-radius:12px}

/* Numbers: lighter weight, same rhythm */
.nxbig{font-size:26px;font-weight:600;letter-spacing:-.02em;margin:2px 0 8px}
.nxw{font-size:48px;font-weight:600;letter-spacing:-.03em}
.fig1{font-size:30px;font-weight:600;letter-spacing:-.02em}
.fig2,.wv,.sum b,.stats b,.cd b{font-weight:600}
.wv{font-size:16px}
.sum{gap:16px 12px}
.sum div{border-top:0;padding-top:0}
.sum b{font-size:22px;letter-spacing:-.02em}
.stats div{border-radius:12px}
.meter{height:4px;border-radius:2px}
.meter i{border-radius:2px}

/* Tags and alerts: quiet text, no outlines */
.tag,.tag.est{border:0;padding:0;font-size:10.5px;font-weight:600;letter-spacing:.06em;color:var(--mute)}
.tag{color:var(--acc)}
.tag.you{border:0;padding:1px 6px;border-radius:4px}
.ty{border:0;background:var(--soft);font-size:11.5px;padding:2px 8px}
.alsum,.alert,.alert.bad,.info{border:0!important;border-radius:12px}
.alsum b,.alert b{font-weight:600}
.info{background:var(--soft)}
.pdot{width:8px;height:8px}

/* Controls */
.btn,.btn.acc{background:var(--sea2);color:var(--bg);border-radius:12px;font-weight:600;padding:10px 16px}
.btn.ghost{background:var(--soft);color:var(--ink);border:0}
.ib{border:0;background:transparent;border-radius:10px;color:var(--ink)}
.ib:hover{border:0;background:var(--soft)}
.seg{border:0!important;background:var(--soft);border-radius:11px;padding:3px;gap:2px}
.seg button,.seg button:first-child{border:0!important;background:transparent;border-radius:9px;color:var(--mute);font-weight:500;min-height:36px}
.seg button.on{background:var(--bg);color:var(--ink);font-weight:600;box-shadow:0 1px 3px rgba(0,0,0,.08)}
.addf input,.addf select,.tool input,.tool select,.modal input,.modal select,.amt,.tin,td select,.alr select,.t3p select,.trd input,.rgrid2 input[type=search]{border:1px solid var(--line);border-radius:10px;background:var(--bg)}
.ck,.tli .ck{border:1.5px solid color-mix(in srgb,var(--mute) 55%,transparent);border-radius:8px}
.it.done .ck{background:var(--sea2);border-color:var(--sea2)}
.x{color:color-mix(in srgb,var(--mute) 80%,transparent)}
.more{color:var(--sea2);font-weight:500}
.card h2 .more{font-size:13.5px!important;font-weight:500!important}

/* Lists and tables: hairlines only */
.wl,.sp,.it,.it2,.rprow,.alr,.tli,.t3r,.prow,td,th{border-color:var(--line)}
th{font-size:12px;font-weight:500}
tbody tr.sel{box-shadow:inset 2px 0 0 var(--sea2)}
.t3list{border:0;background:var(--soft)}

/* Day shape and spend-by-day charts */
.dbar{border:0;border-radius:10px;font-weight:500}
.bseg.tv{border-inline:0;background:var(--soft)}
.dcol i{width:46%;border-radius:4px 4px 0 0;opacity:.9}
.lim{border-top:1px dashed var(--mute);opacity:.6}
.db.on{background:var(--soft)}

/* Calendar */
.cd{border:0;background:var(--bg);border-radius:14px}
.cd:hover{border:0;box-shadow:0 0 0 1px var(--line)}
.cd.on{border:0;box-shadow:0 0 0 2px var(--sea2)}
.pk{border:0;background:var(--soft)}
.pk.on{border:0;box-shadow:0 0 0 2px var(--sea2);background:var(--bg)}

/* Ride planner cards: small round icon instead of a big colour block */
.rcard{grid-template-columns:60px minmax(0,1fr) 44px;border:0;border-radius:16px}
.rcard.on{box-shadow:0 0 0 1.5px var(--sea2)}
.rart{background:none!important;color:var(--c);padding:12px 0 12px 14px;align-content:start}
.rart svg{width:22px;height:22px;padding:9px;border-radius:50%;background:color-mix(in srgb,var(--c) 13%,transparent);box-sizing:content-box}
.rart span{display:none}
.rbody{padding:12px 8px 12px 10px;gap:2px}
.rbody>b{font-size:15.5px;font-weight:600}
.best{font-size:13px}.best b{font-weight:600}
.inplan{font-weight:500;font-size:12.5px}
.spark{height:16px;margin-top:4px}
.spark i{background:color-mix(in srgb,var(--sea2) 22%,transparent)}
.heart{border-left:0;font-size:22px}
.heart[aria-pressed=false]{color:color-mix(in srgb,var(--mute) 55%,transparent)}
.tld{width:30px;height:30px;background:color-mix(in srgb,var(--c) 14%,transparent);color:var(--c)}
.tld svg{width:18px;height:18px}

/* Eat cards: one line of ratings, secondary actions as text */
.rgrid{gap:12px}
.rc .rate{font-size:12.5px;gap:4px 12px;margin-top:6px}
.rc .addf{gap:2px 16px;padding-top:6px}
.rc .btn.ghost,.mapw .addf .btn.ghost{background:none;padding:0;min-height:36px;color:var(--sea2);font-weight:500;font-size:14px}
.stars{color:var(--ambl)}
.bub i{width:8px;height:8px}
.map{border:0}
.pn{width:24px;height:24px}

/* Ribbon: thinner, softer */
.rbheat i{background:color-mix(in srgb,var(--mute) 22%,transparent)}
.rbseg{opacity:.85}
.rbhd{font-size:13.5px}.rbhd b{font-weight:600}

/* Sidebar (wide screens): light and quiet */
.side{background:var(--bg);color:var(--ink);border-right:1px solid var(--line)}
.side a{color:var(--ink)}
.side a:hover{background:var(--soft)}
.side a.on{background:var(--soft);color:var(--sea2)}
.brand{font-size:17px;font-weight:650}
.navh{opacity:1;color:var(--mute);font-size:11.5px;font-weight:500;letter-spacing:.04em;text-transform:uppercase}
.demo .row,.sidefoot{color:var(--ink)}
.demo input{accent-color:var(--sea2)}
.demo .ib,.sidefoot button{color:var(--ink);border:1px solid var(--line)}
.topbar{border-bottom:1px solid var(--line)}
.offb{border:0;color:var(--mute);font-weight:500;display:inline-flex;align-items:center;gap:4px;white-space:nowrap}
.offb.off{background:var(--ambbg);color:var(--amb)}

/* Modals */
.modal{background:rgba(0,0,0,.32)}
.mbox{border:0;border-radius:20px}

@media(max-width:900px){
 .topbar{border-bottom:0;box-shadow:0 1px 0 var(--line);padding-bottom:6px}
 .dayctl{gap:0}.dayctl b{font-size:15px;font-weight:600}
 .tclock{font-weight:600;font-size:15px}
 .tclock i{border:0;padding:0;font-size:10px;letter-spacing:.06em;color:var(--mute);font-weight:600}
 .offb{font-size:15px;min-width:34px}
 main{padding-top:18px}
 h1{font-size:28px}
 .tabbar{border-top:0;box-shadow:0 -1px 0 var(--line)}
 .tabbar a{font-size:10.5px;font-weight:500;gap:3px}
 .tabbar svg{padding:0;margin:0;width:23px;height:23px;stroke-width:1.6}
 .tabbar a.on{color:var(--ink)}
 .tabbar a.on svg{background:none;stroke-width:2;color:var(--sea2)}
 .card{border-radius:16px}
 .btn{min-height:44px}
 .pickbar{background:var(--ink);border-radius:16px;box-shadow:0 8px 24px rgba(0,0,0,.14)}
 .pickbar .btn{background:var(--bg);color:var(--ink)}
 .it2 .x{border:0;background:var(--soft)}
 .mbox{border-radius:20px 20px 0 0}
}
@media(max-width:600px){.nxw{font-size:42px}}
"""

# --- app.css
css = (APP / 'app.css').read_text()
css = cblock(css, 'minimal', CSS)
(APP / 'app.css').write_text(css)

# --- app.js: two text trims on Today
js = (APP / 'app.js').read_text()
js = rep(js,
    "<p>Day ${di+1} of ${DAYS.length} · ${esc(planText(di))} · ${CNAME[cr]} crowds · ${wxShort(di)} · waits are historic estimates</p>",
    "<p>Day ${di+1} of ${DAYS.length}${ps(di).length?'':' · '+esc(planText(di))} · ${CNAME[cr]} crowds · ${wxShort(di)}</p>")
NOTE_DIV = "<div class=\"mute\" style=\"font-size:13.5px;margin-top:6px\">Historic estimate. Check the Universal app for the live wait, then Re-plan if it's way off.</div>"
js = js.replace(NOTE_DIV, '', 1)
(APP / 'app.js').write_text(js)

# --- theme colours
html = (APP / 'index.html').read_text()
html = re.sub(r'<meta name="theme-color" content="#[0-9A-Fa-f]+" media="\(prefers-color-scheme: light\)">',
              f'<meta name="theme-color" content="{LIGHT}" media="(prefers-color-scheme: light)">', html)
html = re.sub(r'<meta name="theme-color" content="#[0-9A-Fa-f]+" media="\(prefers-color-scheme: dark\)">',
              f'<meta name="theme-color" content="{DARK}" media="(prefers-color-scheme: dark)">', html)
(APP / 'index.html').write_text(html)
man = (APP / 'manifest.webmanifest').read_text()
man = re.sub(r'"background_color": "#[0-9A-Fa-f]+"', f'"background_color": "{LIGHT}"', man)
man = re.sub(r'"theme_color": "#[0-9A-Fa-f]+"', f'"theme_color": "{LIGHT}"', man)
(APP / 'manifest.webmanifest').write_text(man)

sw = (APP / 'sw.js').read_text()
sw = re.sub(r"const CACHE = 'fhp-v\d+';", f"const CACHE = '{CACHE}';", sw)
(APP / 'sw.js').write_text(sw)

rd = (APP / 'README.md').read_text()
rd = re.sub(r"it's `fhp-v\d+` now", f"it's `{CACHE}` now", rd)
NOTE = """## Minimal look (added 6 Dec 2026)

- Calmer, cleaner interface: neutral background with one teal accent, flat cards without borders or shadows, lighter numbers, iOS-style segmented controls, a plain tab bar and a light sidebar on wide screens.
- Ride cards use a small round icon instead of the big colour block; on Eat, Add to plan, Log spend and Directions are text buttons.
- Today's subtitle is shorter (the ribbon already names the parks) and the repeated "historic estimate" note under Next up is gone; the EST tag still marks estimates.
- Nothing else changed. Built by `source/build5.py` (safe to run again); run it after `build4.py`.

"""
if '## Minimal look' not in rd:
    rd = rep(rd, '## Files', NOTE + '## Files')
(APP / 'README.md').write_text(rd)

files = ['index.html', 'app.css', 'app.js', 'manifest.webmanifest', 'sw.js', 'README.md',
         'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png']
with zipfile.ZipFile(APP / 'phone-app.zip', 'w', zipfile.ZIP_DEFLATED) as z:
    for f in files:
        z.write(APP / f, 'phone-app/' + f)
print('ok', len(js), len(css))
