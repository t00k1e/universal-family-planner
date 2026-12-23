"""Build step 12 (2026-12-20): show the app's version number.

More -> About now starts with "Version 22 · 20 Dec 2026", and the sidebar
footer on wide screens shows the same line. The number matches the offline
cache name in ../sw.js (fhp-v22), so both move together.

About also has a "Check for update" button. It asks the server for a newer
sw.js; if there is one, the app downloads it and reloads itself once it has
taken over, so the new version shows straight away. With no signal it says so.

To release a new version later: change VERSION and DATE below and run this
script again. It patches ../app.js, ../sw.js and ../README.md and rebuilds
../phone-app.zip. Safe to run more than once. Run it after build11.py.
"""
import pathlib, re, zipfile

SRC = pathlib.Path(__file__).resolve().parent
APP = SRC.parent
VERSION = 25
DATE = '23 Dec 2026'
CACHE = f'fhp-v{VERSION}'

def rep(s, a, b):
    if b in s:
        return s
    assert a in s, a[:80]
    return s.replace(a, b, 1)

js = (APP / 'app.js').read_text()

# 1. Version constant near the top (rewritten on every run so it can be bumped).
VLINE = f"const APP_VERSION='{VERSION}',APP_DATE='{DATE}'; // build12: keep in step with CACHE in sw.js\n"
if 'const APP_VERSION=' in js:
    js = re.sub(r"const APP_VERSION='[^']*',APP_DATE='[^']*';[^\n]*\n", VLINE, js, count=1)
else:
    js = rep(js, "const $=s=>document.querySelector(s);\n", "const $=s=>document.querySelector(s);\n" + VLINE)

# 2. About card: version line, check-for-update button and message.
OLD_ABOUT = '<div class="card"><h2>About</h2><p class="mute" style="margin:0">First phone version.'
NEW_ABOUT = ('<div class="card"><h2>About</h2>'
             '<p style="margin:0 0 6px"><b>Version ${APP_VERSION}</b> <span class="mute">· ${APP_DATE}</span></p>'
             '<div class="addf" style="margin:0 0 8px"><button type="button" class="btn ghost" data-a="chkupd">Check for update</button></div>'
             '<p id="updmsg" class="mute" style="margin:0 0 8px;font-size:13.5px" aria-live="polite"></p>'
             '<p class="mute" style="margin:0">Waits are estimates')
js = rep(js, OLD_ABOUT + " Waits are estimates", NEW_ABOUT)

# 3. Click handler for the button.
HANDLER = (" if(a==='chkupd'){const m=$('#updmsg');const say=s=>{if(m)m.textContent=s};"
           "if(!('serviceWorker' in navigator)){say('Updates come in when the app opens with signal.');return}"
           "if(!navigator.onLine){say('No signal. Try again when you are online.');return}"
           "if(window.__updReady){say('A new version has downloaded. Reloading…');setTimeout(()=>location.reload(),600);return}say('Checking…');try{const r=await navigator.serviceWorker.getRegistration();"
           "if(!r){location.reload();return}await r.update();"
           "if(r.installing||r.waiting){window.__updReload=true;say('Downloading the new version. The app will reload by itself.')}"
           "else say('You have the latest version ('+APP_VERSION+').')}"
           "catch(x){say('Could not reach the server. Try again when you have signal.')}return}\n")
js = rep(js, " if(a==='install'&&deferredInstall)", HANDLER + " if(a==='install'&&deferredInstall)")

# 4. Reload once the new service worker takes over, only after the button was pressed.
OLD_REG = "if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)){window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))}"
# A new version can also take over in the background (the browser checks when the app opens); the page keeps the old code until it reloads, so the button reloads then.
NEW_REG = OLD_REG + "\nif('serviceWorker' in navigator){let hadCtl=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(window.__updReload){window.__updReload=false;location.reload();return}\n // A new version took over in the background (the browser checks when the app opens): this page still runs the old code until it reloads.\n if(hadCtl)window.__updReady=true;hadCtl=true})}"
js = rep(js, OLD_REG, NEW_REG)

# 5. Sidebar footer (wide screens): small version line.
SIDE = "const sv=document.querySelector('.sidefoot .note');if(sv&&!document.getElementById('sidever')){const p=document.createElement('div');p.id='sidever';p.style.cssText='margin-top:6px;font-size:12px;opacity:.7';p.textContent='Version '+APP_VERSION+' · '+APP_DATE;sv.appendChild(p)}\n"
js = rep(js, NEW_REG + "\n", NEW_REG + "\n" + SIDE)

(APP / 'app.js').write_text(js)

sw = APP / 'sw.js'
sw.write_text(re.sub(r"const CACHE = 'fhp-v\d+';", f"const CACHE = '{CACHE}';", sw.read_text()))

rd = (APP / 'README.md').read_text()
rd = re.sub(r"it's `fhp-v\d+` now", f"it's `{CACHE}` now", rd)
rd = rep(rd, "so old copies are cleared.",
         "so old copies are cleared. Also change `APP_VERSION` near the top of `app.js` to the same number, so More → About shows it (or change `VERSION` in `source/build12.py` and run it, which does both).")
NOTE = f"""## Version number (added 20 Dec 2026)

- **More → About** shows the version, e.g. **Version {VERSION} · {DATE}**; the sidebar on wide screens shows it too. It's the same number as the offline cache in `sw.js` (`{CACHE}`).
- **Check for update** in About asks the server for a newer version. If there is one, it downloads and the app reloads itself; otherwise it says you have the latest.
- Built by `source/build12.py` (safe to run again; run it after `build11.py`).

"""
if '## Version number' not in rd:
    rd = rep(rd, '## Files', NOTE + '## Files')
(APP / 'README.md').write_text(rd)

files = ['index.html', 'app.css', 'app.js', 'manifest.webmanifest', 'sw.js', 'README.md',
         'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png']
with zipfile.ZipFile(APP / 'phone-app.zip', 'w', zipfile.ZIP_DEFLATED) as z:
    for f in files:
        z.write(APP / f, 'phone-app/' + f)
print('ok', CACHE, len(js))
