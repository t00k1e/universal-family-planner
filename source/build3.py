"""Build step 3 (2026-12-01): historic queue profiles + Top 3 day plan.

Patches ../app.js, ../app.css and ../sw.js in place and rebuilds ../phone-app.zip.
Safe to run more than once: each block sits between markers and is replaced.
To refresh the waits, export wait_profile_draft again into queue_profile_*.json
(same shape) and point PROFILE at it.
"""
import json, pathlib, re, zipfile

SRC = pathlib.Path(__file__).resolve().parent
APP = SRC.parent
PROFILE = SRC / 'queue_profile_2026-12-01.json'
CACHE = 'fhp-v10'

def rep(s, a, b):
    assert a in s, a[:80]
    return s.replace(a, b, 1)

def block(s, name, code, anchor):
    """Insert code between markers before anchor, or replace an earlier copy."""
    st, en = f'// ==== {name}:start', f'// ==== {name}:end'
    body = f'{st}\n{code.strip()}\n{en}\n'
    if st in s:
        return re.sub(re.escape(st) + r'.*?' + re.escape(en) + r'\n', lambda m: body, s, count=1, flags=re.S)
    return rep(s, anchor, body + anchor)

# ---------- historic profiles ----------
HAND_CURVE = {8: .35, 9: .6, 10: .85, 11: 1, 12: 1, 13: 1, 14: .95, 15: .9, 16: .85, 17: .8, 18: .75, 19: .65, 20: .5, 21: .4}
d = json.loads(PROFILE.read_text())
prof = {}
for rid, (_, csv) in d['rides'].items():
    raw = [int(x) if x not in ('', '0') else None for x in csv.split(',')]
    sm = []
    for i, v in enumerate(raw):
        if v is None:
            sm.append(None); continue
        num = den = 0
        for j, wgt in ((i - 1, 1), (i, 2), (i + 1, 1)):
            if 0 <= j < len(raw) and raw[j] is not None:
                num += raw[j] * wgt; den += wgt
        sm.append(round(num / den))
    prof[rid] = sm
for rid, (_, peak) in d.get('hand', {}).items():
    arr = []
    for i in range(58):
        h = (450 + i * 15) / 60
        lo = max(8, min(21, int(h))); hi = min(21, lo + 1); f = min(1, max(0, h - lo))
        arr.append(round(peak * (HAND_CURVE[lo] * (1 - f) + HAND_CURVE[hi] * f)))
    prof[rid] = arr
js_prof = json.dumps({k: v for k, v in prof.items()}, separators=(',', ':')).replace('null', '')
js_prof = re.sub(r'\[,', '[null,', js_prof)
js_prof = re.sub(r',(?=,)', ',null', js_prof)
js_prof = re.sub(r',\]', ',null]', js_prof)
hp_code = f"""
// Historic waits: median (p50) per 15-minute slot from 7:30, logged from Queue-Times.com into Supabase.
// Treated as a Moderate day and scaled by crowd level. Rides without a log use the older sample curve.
const HP0=450,HPROF={js_prof};
const HPHAND={json.dumps(sorted(d.get('hand', {}).keys()))};
const hasHP=r=>!!HPROF[r.id];
const HPINFO='Waits are historic medians from {d['days']} days of logged queues ({d['logged_from'][8:].lstrip('0')} Nov to {d['exported'][8:].lstrip('0')} Dec 2026), scaled for the day\\'s crowd level. A guide, not live waits.';
function hpAt(r,m){{const P=HPROF[r.id];if(!P)return null;const f=(m-HP0)/15;let a=Math.floor(f),b=a+1;
 const near=(i,dir)=>{{while(i>=0&&i<P.length&&P[i]==null)i+=dir;return i>=0&&i<P.length?i:null}};
 let i=Math.max(0,Math.min(P.length-1,a)),j=Math.max(0,Math.min(P.length-1,b));
 const ia=P[i]!=null?i:near(i,-1)??near(i,1),ib=P[j]!=null?j:near(j,1)??near(j,-1);if(ia==null)return null;
 if(ia===ib||ib==null)return P[ia];const t=Math.max(0,Math.min(1,(f-ia)/(ib-ia)));return P[ia]*(1-t)+P[ib]*t}}
"""

js = (APP / 'app.js').read_text()
js = block(js, 'hprof', hp_code, 'function sim(r,di,m,ck,raw){')

# sim(): use the logged profile when the ride has one (only patched once).
if 'hpAt(r,m)' not in js.split('function sim(r,di,m,ck,raw){', 1)[1][:900]:
    js = rep(js, " const R=rng(hs(r.id));const ph=R()*6.28;\n const x=(m-o)/(c-o);",
             " const hp=hpAt(r,m);let w;\n if(hp!=null)w=Math.max(5,hp)*CROWD[ck];else{\n const R=rng(hs(r.id));const ph=R()*6.28;\n const x=(m-o)/(c-o);")
    js = rep(js, " let w=r.pop*CROWD[ck]*sh*ramp*nz*tail;\n", " w=r.pop*CROWD[ck]*sh*ramp*nz*tail}\n")

# Top 3 planner code before the router.
js = block(js, 'top3', (SRC / 'itinerary.js').read_text(), '\nconst route=()=>'.lstrip('\n'))

# Entry points: Ride planner "Your day" and Today header.
B = '<button type="button" class="btn" data-a="t3open">Plan around my top 3</button>'
if 'data-a="t3open"' not in js:
    js = rep(js, '<div class="addf"><button type="button" class="btn ghost" data-a="replan">Re-plan from here</button><a class="more" style="align-self:center" href="#planner">',
             '<div class="addf">${ps(di).length?\'' + B + '\':\'\'}<button type="button" class="btn ghost" data-a="replan">Re-plan from here</button><a class="more" style="align-self:center" href="#planner">')
    js = rep(js, "Tap ♡ on the rides you want. Your day builds itself here, in the order with the least queuing.",
             "Tap ♡ on the rides you want and your day builds itself here, in the order with the least queuing. Or tap Plan around my top 3 to build a whole day around your three favourites.")
    js = rep(js, "${CNAME[cr]} crowds · waits are historic estimates</p></div></div>\n <div class=\"seg rseg\"",
             "${CNAME[cr]} crowds · waits are historic estimates</p></div>${ps(di).length?'<span class=\"addf\" style=\"margin:0\">" + B + "</span>':''}</div>\n <div class=\"seg rseg\"")
    # Plan page (edit a day) gets the button too
    js = rep(js, '<span class="addf" style="margin:0"><button class="btn ghost" type="button" data-a="replan">Re-plan from here</button><button class="btn" type="button" data-a="spend">+ Log spend</button></span></div>\n <div class="card"><h2>Day shape',
             '<span class="addf" style="margin:0">${P.length?\'<button class="btn" type="button" data-a="t3open">Top 3 plan</button>\':\'\'}<button class="btn ghost" type="button" data-a="replan">Re-plan from here</button><button class="btn" type="button" data-a="spend">+ Log spend</button></span></div>\n <div class="card"><h2>Day shape')

# Settings: say where the waits come from (and Queue-Times credit, required by their terms).
js = js.replace('<div class="sp"><span>Source</span><span>Sample historic profiles (prototype)</span></div>',
                '<div class="sp"><span>Source</span><span>Logged queues, powered by <a href="https://queue-times.com/" target="_blank" rel="noopener">Queue-Times.com</a></span></div>')
js = re.sub(r'<div class="sp"><span>Profile version</span><span>[^<]*</span></div>',
            lambda m: f'<div class="sp"><span>Profile version</span><span>{d["exported"]} · {len(d["rides"])} rides logged over {d["days"]} days, {len(d.get("hand", {}))} hand estimate, others sample · 15-minute slots</span></div>', js, count=1)
(APP / 'app.js').write_text(js)

css = (APP / 'app.css').read_text()
css_block = """/* ==== top3:start */
.t3p{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.t3p label{display:grid;gap:4px;font-size:13px;font-weight:600;color:var(--mute)}
.t3p select{font:inherit;font-size:16px;color:var(--ink);background:var(--bg);border:1px solid var(--line);border-radius:8px;padding:8px;min-height:42px;width:100%}
.t3list{display:grid;border:1px solid var(--line);border-radius:12px;padding:2px 12px}
.t3r{display:grid;grid-template-columns:3.2em minmax(0,1fr) auto;gap:10px;align-items:center;padding:9px 0;border-bottom:1px solid var(--line);font-size:15px}
.t3r:last-child{border-bottom:0}
.t3r .mute{font-size:12.5px}
.t3r.top b{color:var(--sea2)}
.t3r.brk{opacity:.85}.t3r.brk b{font-weight:600}
.t3w{font-variant-numeric:tabular-nums;font-weight:600}
@media(max-width:560px){.t3p{grid-template-columns:minmax(0,1fr)}}
/* ==== top3:end */
"""
if '/* ==== top3:start */' in css:
    css = re.sub(r'/\* ==== top3:start \*/.*?/\* ==== top3:end \*/\n', lambda m: css_block, css, flags=re.S)
else:
    css = css.rstrip() + '\n' + css_block
(APP / 'app.css').write_text(css)

sw = (APP / 'sw.js').read_text()
sw = re.sub(r"const CACHE = 'fhp-v\d+';", f"const CACHE = '{CACHE}';", sw)
(APP / 'sw.js').write_text(sw)
rd = (APP / 'README.md').read_text()
rd = re.sub(r"it's `fhp-v\d+` now", f"it's `{CACHE}` now", rd)
(APP / 'README.md').write_text(rd)

files = ['index.html', 'app.css', 'app.js', 'manifest.webmanifest', 'sw.js', 'README.md',
         'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png']
with zipfile.ZipFile(APP / 'phone-app.zip', 'w', zipfile.ZIP_DEFLATED) as z:
    for f in files:
        z.write(APP / f, 'phone-app/' + f)
print('ok', len(js), len(css))
