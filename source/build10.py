"""Build step 10 (2026-12-08): "Near me" on Eat, using the phone's GPS.

Adds approximate coordinates for every place on Eat, and a "Near me (GPS)"
choice in Eat's "Distances from" menu. With it picked, the app asks for the
phone's location (the phone shows its own permission prompt the first time),
sorts places nearest first by real distance and shows a walk time (or a drive
time for places more than about 2 km away) plus the distance in miles.

If location is blocked, there is no fix, or the phone is more than 50 km from
any place on the list (for example still at home before the trip), Eat says so
and falls back to the plan position the app already used. Location is never
saved or sent anywhere: it is only used on the phone, while Eat is open.

Coordinates are approximate (read off park maps, to within about 50 to 100 m),
good enough to order places and give rough times, not for turn-by-turn; the
Directions button still opens Google Maps by name. Chains outside the parks use
one representative branch: Kirkman Road branches near Vineland Road, and
International Drive branches near Sand Lake Road.

Bumps the cache in ../sw.js, notes the change in ../README.md and rebuilds
../phone-app.zip. Safe to run more than once. Run it after build9.py.
"""
import json, pathlib, re, zipfile

SRC = pathlib.Path(__file__).resolve().parent
APP = SRC.parent
CACHE = 'fhp-v17'

def rep(s, a, b):
    if b in s:
        return s
    assert a in s, a[:80]
    return s.replace(a, b, 1)

# name: [lat, lng]  (approximate)
LL = {
    # Islands of Adventure
    'Mythos Restaurant': [28.4733, -81.4724],
    'Confisco Grille': [28.4722, -81.4691],
    'Three Broomsticks': [28.4727, -81.4741],
    'Thunder Falls Terrace': [28.4706, -81.4737],
    'Croissant Moon Bakery': [28.4725, -81.4686],
    'Circus McGurkus Cafe Stoo-pendous': [28.4737, -81.4700],
    # Universal Studios Florida
    'Leaky Cauldron': [28.4800, -81.4700],
    'Finnegan’s Bar & Grill': [28.4779, -81.4680],
    'Krusty Burger': [28.4762, -81.4708],
    'Louie’s Italian': [28.4783, -81.4686],
    'Mel’s Drive-In': [28.4746, -81.4677],
    'Lard Lad Donuts': [28.4760, -81.4711],
    # Epic Universe
    'The Toadstool Cafe': [28.4321, -81.4476],
    'Mead Hall': [28.4281, -81.4470],
    'The Burning Blade Tavern': [28.4321, -81.4431],
    'Pizza Moon': [28.4305, -81.4455],
    'Atlantic': [28.4296, -81.4441],
    # CityWalk
    'Bigfire': [28.4731, -81.4672],
    'The Toothsome Chocolate Emporium': [28.4735, -81.4664],
    # Hotel
    'Dockside food court': [28.4571, -81.4686],
    # Kirkman Road (representative branches)
    "McDonald's": [28.4836, -81.4596],
    'Chick-fil-A': [28.4866, -81.4581],
    "Wendy's": [28.4881, -81.4578],
    'Taco Bell': [28.4851, -81.4588],
    "Denny's": [28.4821, -81.4600],
    # International Drive (representative branches)
    'Five Guys': [28.4505, -81.4705],
    'Chipotle': [28.4495, -81.4715],
    'Starbucks': [28.4520, -81.4696],
    'IHOP': [28.4560, -81.4661],
    'Olive Garden': [28.4480, -81.4720],
    # Disney Springs
    'The Boathouse': [28.3705, -81.5184],
    'Chef Art Smith’s Homecomin’': [28.3711, -81.5179],
    'Raglan Road Irish Pub': [28.3712, -81.5195],
    'T-REX': [28.3725, -81.5150],
    'Rainforest Cafe': [28.3727, -81.5160],
    'Paddlefish': [28.3703, -81.5201],
    'Morimoto Asia': [28.3700, -81.5206],
    'Jaleo': [28.3695, -81.5213],
    'Enzo’s Hideaway': [28.3709, -81.5199],
    'Earl of Sandwich': [28.3720, -81.5155],
    'Chicken Guy!': [28.3699, -81.5186],
    'Blaze Pizza': [28.3685, -81.5240],
    'Gideon’s Bakehouse': [28.3701, -81.5183],
    'Jock Lindsey’s Hangar Bar': [28.3707, -81.5192],
    'Wine Bar George': [28.3713, -81.5188],
    'Dockside Margaritas': [28.3725, -81.5145],
    'The Edison': [28.3708, -81.5190],
}

app = APP / 'app.js'
js = app.read_text()

rest = js[js.index('const REST=['):js.index('].map(([n,park,area,type')]
names = re.findall(r"^ \['((?:[^'\\]|\\.)*)','(?:usf|ioa|epic|cw|hotel|out|ds)'", rest, flags=re.M)
names = [n.replace("\\'", "'") for n in names]
missing = [n for n in names if n not in LL]
assert not missing, missing

GEO = r"""// Near me (source/build10.py): approximate coordinates and the phone's GPS. Location stays on the phone.
const LL=__LL__;
REST.forEach(r=>{const p=LL[r.n];if(p){r.lat=p[0];r.lng=p[1]}});
const GEO={st:'idle',p:null,at:0};
const PARKBOX={usf:[28.4725,-81.4735,28.4820,-81.4640],ioa:[28.4675,-81.4760,28.4755,-81.4680],epic:[28.4250,-81.4510,28.4350,-81.4400]};
const hav=(a,b,c,d)=>{const t=Math.PI/180,x=Math.sin((c-a)*t/2)**2+Math.cos(a*t)*Math.cos(c*t)*Math.sin((d-b)*t/2)**2;return 12742000*Math.asin(Math.sqrt(x))};
function geoGet(force){
 if(!('geolocation' in navigator)){if(GEO.st!=='none'){GEO.st='none';if(route()==='dining')render()}return}
 if(GEO.st==='wait')return;
 if(!force&&GEO.st!=='idle'&&!(GEO.st==='ok'&&Date.now()-GEO.at>120000))return;
 GEO.st='wait';
 const done=()=>{if(route()==='dining')render()};
 navigator.geolocation.getCurrentPosition(p=>{GEO.st='ok';GEO.p={lat:p.coords.latitude,lng:p.coords.longitude,acc:p.coords.accuracy};GEO.at=Date.now();done()},
  e=>{GEO.st=e.code===1?'denied':'fail';GEO.at=Date.now();done()},{enableHighAccuracy:true,timeout:15000,maximumAge:60000});
}
function gpsTrav(r,g){const d=hav(g.lat,g.lng,r.lat,r.lng),inP=Object.values(PARKBOX).some(b=>g.lat>=b[0]&&g.lat<=b[2]&&g.lng>=b[1]&&g.lng<=b[3]);
 if(hav(g.lat,g.lng,28.4571,-81.4686)<400&&BUSZ[r.park])return{m:BUSZ[r.park],mode:'bus',d};
 if(r.park==='hotel'&&d>400&&(inP||hav(g.lat,g.lng,28.4733,-81.4668)<500))return{m:30,mode:'bus',d};
 return d<=2000?{m:Math.max(1,Math.round(d*1.3/70)),mode:'walk',d}:{m:Math.round(5+d*1.35/1000*1.3+(inP?15:0)),mode:'drive',d}}
const miles=d=>{const mi=d/1609.34;return mi<0.1?Math.max(10,Math.round(d*1.094/10)*10)+' yd':mi<10?mi.toFixed(1)+' mi':Math.round(mi).toLocaleString('en-GB')+' mi'};
function gpsState(){
 if((GEO.st==='ok'||GEO.st==='wait')&&GEO.p){const near=Math.min(...REST.filter(r=>r.lat).map(r=>hav(GEO.p.lat,GEO.p.lng,r.lat,r.lng)));return near>50000?{k:'away',d:hav(GEO.p.lat,GEO.p.lng,28.4752,-81.4664)}:{k:'ok'}}
 return{k:GEO.st}}
function gpsNote(gs){
 const btn=t=>` <button type="button" class="btn ghost" data-a="dgps" style="padding:2px 10px;min-height:0;font-size:13px">${t}</button>`;
 const age=GEO.at?Math.round((Date.now()-GEO.at)/60000):0;
 const msg=gs.k==='ok'?`Near me: using your location (accurate to about ${Math.max(5,Math.round(GEO.p.acc/5)*5)} m), ${age<1?'just now':age+' min ago'}.`+btn('Update')
  :gs.k==='wait'||gs.k==='idle'?'Near me: finding where you are…'
  :gs.k==='denied'?'Near me: location is blocked for this app, so distances are from your plan instead. To allow it on iPhone: Settings → Privacy &amp; Security → Location Services → Safari Websites → While Using. On Android: Settings → Location → App permissions → Chrome → Allow.'+btn('Try again')
  :gs.k==='away'?`Near me: you’re about ${miles(gs.d)} from Universal Orlando, so distances are from your plan until you’re there.`+btn('Update')
  :gs.k==='none'?'Near me: this browser can’t share your location, so distances are from your plan.'
  :'Near me: couldn’t get a GPS fix, so distances are from your plan. Stepping outside or waiting a moment usually helps.'+btn('Try again');
 return `<p class="mute" role="status" style="font-size:13px;margin:0 0 12px">${msg}</p>`}
"""
GEO = GEO.replace('__LL__', json.dumps(LL, ensure_ascii=False, separators=(',', ':')))

if '// Near me (source/build10.py)' in js:
    js = re.sub(r"// Near me \(source/build10\.py\).*?\nfunction gpsNote\(gs\)\{.*?\n return `<p class=\"mute\" role=\"status\"[^\n]*\n",
                lambda m: GEO, js, count=1, flags=re.S)
else:
    js = rep(js, "function origin(){", GEO + "function origin(){")

# origin(): GPS when picked and usable
js = rep(js, "function origin(){const di=S.day,m=S.clock;const mode=S.df.from||'now';\n",
         "function origin(){const di=S.day,m=S.clock;const mode=S.df.from||'now';\n"
         " if(mode==='gps'&&gpsState().k==='ok')return{gps:true,l:'you (GPS)'};\n")

# viewDining: fetch location, GPS travel times, distance, note
js = rep(js, " const o=origin();\n let list=REST.filter(",
         " if(f.from==='gps')setTimeout(()=>geoGet(),0);\n const gs=f.from==='gps'?gpsState():null;\n const o=origin();\n let list=REST.filter(")
js = rep(js, " list.forEach(r=>{r.tv=trav(r,o)});", " list.forEach(r=>{r.tv=o.gps&&r.lat?gpsTrav(r,GEO.p):trav(r,o)});")
js = rep(js, "const tvTxt=r=>`<span class=\"nw\">${r.tv.m} min ${r.tv.mode}</span>`;",
         "const tvTxt=r=>`<span class=\"nw\">${r.tv.m} min ${r.tv.mode}${r.tv.d!=null?' · '+miles(r.tv.d):''}</span>`;")
js = rep(js, '<select data-f="dffrom" aria-label="Distances from"><option value="now">From where I am</option><option value="next" ${f.from===\'next\'?\'selected\':\'\'}>From my next ride</option></select></div>`;',
         '<select data-f="dffrom" aria-label="Distances from"><option value="gps" ${f.from===\'gps\'?\'selected\':\'\'}>Near me (GPS)</option><option value="now" ${(f.from||\'now\')===\'now\'?\'selected\':\'\'}>From my plan</option><option value="next" ${f.from===\'next\'?\'selected\':\'\'}>From my next ride</option></select></div>`+(gs?gpsNote(gs):\'\');')
js = rep(js, 'const foot=`<p class="mute" style="font-size:13px">Nearest first, from ${esc(o.l)}. Times are rough:',
         'const foot=`<p class="mute" style="font-size:13px">${o.gps?\'Near me uses your phone’s location (only on this phone, never sent anywhere) and approximate positions for each place: walks are for places within about 2 km, drives beyond that.\':\'Nearest first, from \'+esc(o.l)+\'.\'} Times are rough:')

# Picking Near me also sorts nearest first and asks for the location; button to refresh
js = rep(js, "  if(f==='dffrom')S.df.from=v;", "  if(f==='dffrom'){S.df.from=v;if(v==='gps'){S.df.sort='near';geoGet(true)}}")
js = rep(js, " if(a==='dmeal'){S.df.meal=t.dataset.m;render()}",
         " if(a==='dmeal'){S.df.meal=t.dataset.m;render()}\n if(a==='dgps'){geoGet(true);render()}")
app.write_text(js)

sw = APP / 'sw.js'
sw.write_text(re.sub(r"const CACHE = 'fhp-v\d+';", f"const CACHE = '{CACHE}';", sw.read_text()))

rd = (APP / 'README.md').read_text()
rd = re.sub(r"it's `fhp-v\d+` now", f"it's `{CACHE}` now", rd)
NOTE = """## Near me (added 8 Dec 2026)

- On Eat, set **Distances from** to **Near me (GPS)**. The phone asks once for permission to use your location; the list then sorts nearest first by real distance, with a walk time (or a drive time beyond about 2 km) and the distance in miles.
- If location is blocked, there's no GPS fix, or you're not in Orlando yet, Eat says so (with how to allow location) and uses your plan position instead. **Update** gets a fresh fix.
- Your location stays on the phone: it isn't saved or sent anywhere.
- Each place has approximate coordinates (to within about 50 to 100 m). Chains outside the parks use one representative branch.
- Built by `source/build10.py` (safe to run again; run it after `build9.py`).

"""
if '## Near me' not in rd:
    rd = rep(rd, '## Files', NOTE + '## Files')
(APP / 'README.md').write_text(rd)

files = ['index.html', 'app.css', 'app.js', 'manifest.webmanifest', 'sw.js', 'README.md',
         'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png']
with zipfile.ZipFile(APP / 'phone-app.zip', 'w', zipfile.ZIP_DEFLATED) as z:
    for f in files:
        z.write(APP / f, 'phone-app/' + f)
print('ok', len(js))
