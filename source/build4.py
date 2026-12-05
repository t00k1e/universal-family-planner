"""Build step 4 (2026-12-03): day ribbon.

Adds a park-coloured ribbon of the whole day: large at the top of Today
(with historic crowd bars, stops and a now line), and a slim copy under the
top bar on every other tab. Patches ../app.js, ../app.css, ../index.html and
../sw.js in place and rebuilds ../phone-app.zip. Safe to run more than once:
each block sits between markers and is replaced.
"""
import pathlib, re, zipfile

SRC = pathlib.Path(__file__).resolve().parent
APP = SRC.parent
CACHE = 'fhp-v11'

def rep(s, a, b):
    assert a in s, a[:80]
    return s.replace(a, b, 1)

def block(s, name, code, anchor):
    st, en = f'// ==== {name}:start', f'// ==== {name}:end'
    body = f'{st}\n{code.strip()}\n{en}\n'
    if st in s:
        return re.sub(re.escape(st) + r'.*?' + re.escape(en) + r'\n', lambda m: body, s, count=1, flags=re.S)
    return rep(s, anchor, body + anchor)

JS = r"""
// Day ribbon: the selected day from first park opening to last close, coloured by park.
function ribSegs(di){const P=ps(di);if(!P.length)return null;
 const segs=P.map(([p,f],i)=>{const anyEE=RIDES.some(r=>r.park===p&&r.ee)&&S.set.epa!==false;const s=i?f:PARKS[p].open-(anyEE?60:0),e=i<P.length-1?P[i+1][1]:PARKS[p].close+(late(di)?60:0);return{p,s,e,f}});
 segs.forEach((g,i)=>{if(i)g.s+=travel(segs[i-1].p,g.p)[0]});
 const its=items(di).filter(i=>i.type!=='hop');
 const t0=Math.min(segs[0].s,...its.map(i=>i.t)),t1=Math.max(segs[segs.length-1].e,...its.map(i=>i.t+30));
 return{segs,t0,t1,its}}
function ribbon(di,slim){
 const R=ribSegs(di);if(!R)return '';
 const{segs,t0,t1,its}=R,X=t=>Math.max(0,Math.min(100,(t-t0)/(t1-t0)*100)),m=S.clock,nx=its.find(i=>!i.done);
 const pAt=t=>{let p=segs[0].p;for(const g of segs)if(t>=g.s-30)p=g.p;return p};
 let heat='';
 if(!slim){const B=[],step=30;for(let t=t0;t<t1;t+=step){const p=pAt(t),g=segs.find(s=>s.p===p),open=g&&t>=g.s&&t<g.e;B.push(open?[avgWait(p,di,t+step/2),t+step<=m]:null)}
  const mx=Math.max(20,...B.filter(v=>v&&v[0]!=null).map(v=>v[0]));heat=`<div class="rbheat" aria-hidden="true">${B.map(v=>`<i class="${v&&v[1]?'past':''}" style="height:${!v||v[0]==null?0:Math.max(6,v[0]/mx*100)}%"></i>`).join('')}</div>`}
 const trk=segs.map(g=>`<span class="rbseg" style="left:${X(g.s)}%;width:${X(g.e)-X(g.s)}%;background:var(--${g.p})"></span>`).join('');
 const past=m>t0?`<span class="rbpast" style="width:${X(Math.min(m,t1))}%"></span>`:'';
 const stops=its.map(i=>{const p=i.ride&&RID[i.ride]?RID[i.ride].park:pAt(i.t),lateI=!i.done&&i.t+20<m,cls=['rbst',i.type==='meal'?'meal':'',i.done?'done':'',i===nx?'nx':'',lateI?'late':''].join(' ');
  const lbl=`${fmt(i.t)} ${i.title}${i.done?', done':lateI?', running late':i===nx?', next':''}`;
  return slim?`<span class="${cls}" style="left:${X(i.t)}%;color:var(--${p})"></span>`:`<button type="button" class="${cls}" style="left:${X(i.t)}%;color:var(--${p})" ${i.ride&&RID[i.ride]?`data-a="go" data-id="${i.ride}"`:`data-a="ribit"`} aria-label="${esc(lbl)}" title="${esc(lbl)}"></button>`}).join('');
 const now=m>=t0&&m<=t1?`<span class="rbnow" style="left:${X(m)}%"></span>`:'';
 const body=`<div class="rbtrack">${trk}${past}</div>${stops}${now}`;
 if(slim)return `<a class="rib slim" href="#today" aria-label="Today's plan: ${its.filter(i=>!i.done).length} of ${its.length} left">${body}</a>`;
 const left=its.filter(i=>!i.done).length,hop=segs.slice(1).map(g=>PARKS[g.p].short+' from '+fmt(g.f)).join(', ');
 const ticks=[];for(let h=Math.ceil(t0/60);h*60<=t1;h++)ticks.push(h);const every=ticks.length>10?3:2;
 return `<div class="card ribcard"><div class="row rbhd"><b>${esc(PARKS[segs[0].p].short)}${hop?'<span class="mute"> · then '+esc(hop)+'</span>':''}</b><span class="mute nw">${its.length?left?left+' of '+its.length+' left':'All done':'Nothing planned'}</span></div>
 <div class="rib">${heat}${body}</div><div class="rbticks" aria-hidden="true">${ticks.filter(h=>h%every===0).map(h=>`<span style="left:${X(h*60)}%">${h}</span>`).join('')}</div></div>`}
"""

CSS = r"""
/* ==== ribbon:start */
.ribcard{margin-bottom:16px;padding:12px 16px 8px}
.rbhd{font-size:14px;margin-bottom:6px;gap:8px}
.rib{position:relative;display:block;height:46px;margin:0 9px}
.rbheat{position:absolute;left:0;right:0;top:0;height:20px;display:flex;align-items:flex-end;gap:2px}
.rbheat i{flex:1;background:var(--line);border-radius:2px 2px 0 0}
.rbtrack{position:absolute;left:0;right:0;top:25px;height:10px}
.rbseg{position:absolute;top:0;bottom:0;border-radius:5px}
.rbpast{position:absolute;left:0;top:0;bottom:0;background:var(--bg);opacity:.45;border-radius:5px 0 0 5px}
.rbst{position:absolute;top:22px;width:16px;height:16px;margin-left:-8px;border-radius:50%;background:var(--bg);border:3px solid currentColor;padding:0;cursor:pointer}
button.rbst::before{content:"";position:absolute;inset:-12px -6px}
.rbst.meal{border-radius:4px;width:12px;height:12px;margin-left:-6px;top:24px;border-width:2.5px}
.rbst.done{background:currentColor;opacity:.45;width:11px;height:11px;margin-left:-5.5px;top:24.5px;border-width:2px}
.rbheat i.past{opacity:.45}
.rbst.nx{width:22px;height:22px;margin-left:-11px;top:19px;border-width:4px;box-shadow:0 0 0 4px color-mix(in srgb,currentColor 25%,transparent)}
.rbst.late{color:var(--acc)!important}
.rbnow{position:absolute;top:-2px;bottom:2px;width:2px;margin-left:-1px;background:var(--acc);pointer-events:none}
.rbnow::before{content:"";position:absolute;top:-3px;left:-3px;width:8px;height:8px;border-radius:50%;background:var(--acc)}
.rbticks{position:relative;height:18px;margin:0 9px;font-size:12px;color:var(--mute);font-variant-numeric:tabular-nums}
.rbticks span{position:absolute;transform:translateX(-50%)}
.trib{flex:0 0 100%;order:9}
.trib[hidden]{display:none}
.rib.slim{height:16px;margin:0 7px}
.rib.slim .rbtrack{top:5px;height:6px}
.rib.slim .rbst{top:2px;width:12px;height:12px;margin-left:-6px;border-width:2.5px;cursor:inherit}
.rib.slim .rbst.meal{width:8px;height:8px;margin-left:-4px;top:4px;border-width:2px}
.rib.slim .rbst.nx{width:14px;height:14px;margin-left:-7px;top:1px;border-width:3px;box-shadow:0 0 0 3px color-mix(in srgb,currentColor 25%,transparent)}
.rib.slim .rbnow{top:-3px;bottom:-3px}
.rib.slim .rbnow::before{display:none}
@media(max-width:900px){.topbar{flex-wrap:wrap}.topbar .trib{margin-top:-2px}}
/* ==== ribbon:end */
"""

js = (APP / 'app.js').read_text()
js = block(js, 'ribbon', JS, "const route=()=>")
# Today: big ribbon between alerts and the weather block
if 'ribbon(di,false)' not in js:
    js = rep(js, "return head+al+nowBlock(di)+`<div class=\"today2\">", "return head+al+ribbon(di,false)+nowBlock(di)+`<div class=\"today2\">")
# Slim ribbon on every other tab
if "$('#trib')" not in js:
    js = rep(js, " if(rendered!==v){rendered=v;scrollTo(0,0)}",
             " {const tb=$('#trib');if(tb){const h=v==='today'?'':ribbon(S.day,true);tb.innerHTML=h;tb.hidden=!h}}\n if(rendered!==v){rendered=v;scrollTo(0,0)}")
# Meal and activity stops on the big ribbon open the plan
if "a==='ribit'" not in js:
    js = rep(js, " if(a==='replan')openRP();", " if(a==='ribit')location.hash='planner';\n if(a==='replan')openRP();")
(APP / 'app.js').write_text(js)

css = (APP / 'app.css').read_text()
if '/* ==== ribbon:start */' in css:
    css = re.sub(r'/\* ==== ribbon:start \*/.*?/\* ==== ribbon:end \*/\n', lambda m: CSS.lstrip(), css, flags=re.S)
else:
    css = css.rstrip() + '\n' + CSS.lstrip()
(APP / 'app.css').write_text(css)

html = (APP / 'index.html').read_text()
if 'id="trib"' not in html:
    html = rep(html, 'data-a="offline"></button>\n  </div>', 'data-a="offline"></button>\n   <div class="trib" id="trib" hidden></div>\n  </div>')
(APP / 'index.html').write_text(html)

sw = (APP / 'sw.js').read_text()
sw = re.sub(r"const CACHE = 'fhp-v\d+';", f"const CACHE = '{CACHE}';", sw)
(APP / 'sw.js').write_text(sw)
rd = (APP / 'README.md').read_text()
rd = re.sub(r"it's `fhp-v\d+` now", f"it's `{CACHE}` now", rd)
NOTE = """## Day ribbon (added 3 Dec 2026)

- **Today** opens with a ribbon of the whole day: park colours from opening to close (with the walk or bus between parks as a gap), every plan stop as a dot, a red now line, and faint bars above it for the usual crowd level through the day.
- Done stops fade, the next stop is larger, and a stop more than 20 minutes behind the clock turns red as a nudge to Re-plan. Tap a ride's dot to open it in Rides; tap a meal to open the plan.
- Every other tab shows a slim copy under the top bar; tap it to go back to Today.
- Built by `source/build4.py` (safe to run again). Run it after `build3.py` if you refresh the waits.

"""
if '## Day ribbon' not in rd:
    rd = rep(rd, '## Files', NOTE + '## Files')
(APP / 'README.md').write_text(rd)

files = ['index.html', 'app.css', 'app.js', 'manifest.webmanifest', 'sw.js', 'README.md',
         'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png']
with zipfile.ZipFile(APP / 'phone-app.zip', 'w', zipfile.ZIP_DEFLATED) as z:
    for f in files:
        z.write(APP / f, 'phone-app/' + f)
print('ok', len(js), len(css))
