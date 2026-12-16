"""Build step 11 (2026-12-14): Getting around, a transport planner.

Adds a "Getting around" page (More -> Getting around, or #transport) with
how to get from Universal's Endless Summer Resort - Dockside Inn and Suites
to the parks and to nearby places of interest:

- Universal's free resort buses (CityWalk hub for Studios, Islands and
  CityWalk; dedicated buses to Epic Universe and Volcano Bay), with a
  "leave by" estimate for the day's first park.
- I-RIDE Trolley (Red and Green Lines) for International Drive.
- LYNX buses (Links 8, 21, 37, 38, 40, 42) for the Florida Mall, downtown
  Orlando and the airport, plus fares and passes.
- Taxi or rideshare where there is no sensible bus (Disney Springs).

Each place has a Directions button that opens Google Maps public-transport
directions from the hotel, so the live timetable is always one tap away.
Facts were checked on 14 Dec 2026 against Universal's Dockside hotel page,
Universal's transport blog, Orlando Informer, TouringPlans (Nov 2026), the
I-RIDE Trolley site and route map (Oct 2025) and LYNX route pages and fares
(Oct to Dec 2026). Holiday timetables can change.

Bumps the cache in ../sw.js, notes the change in ../README.md and rebuilds
../phone-app.zip. Safe to run more than once. Run it after build10.py.
"""
import pathlib, re, zipfile

SRC = pathlib.Path(__file__).resolve().parent
APP = SRC.parent
CACHE = 'fhp-v18'

def rep(s, a, b):
    if b in s:
        return s
    assert a in s, a[:80]
    return s.replace(a, b, 1)

JS = r"""
// ==== transport:start (build11)
const HOTEL={n:"Universal's Endless Summer Resort – Dockside Inn and Suites",a:'7125 Universal Blvd, Orlando, FL 32819',ll:[28.4571,-81.4686]};
// g: resort | idrive | further. m: modes shown as chips. ll: approximate, for distance only.
const TRIPS=[
 {n:'Universal Studios, Islands of Adventure & CityWalk',g:'resort',m:['Resort bus'],ll:[28.4745,-81.4678],t:'25 to 35 min to the gates',c:'Free',dest:'Universal CityWalk Orlando',
  how:'Free resort bus from the hotel entrance to the CityWalk bus hub, about every 15 minutes, from about an hour before early entry until 2 am. The ride is 10 to 20 minutes, then about 10 minutes’ walk through CityWalk to either gate.',
  tip:'There is no walking path from Dockside. After the fireworks the bus queue can be long, so leave a few minutes before close or stay for a late dinner at CityWalk.'},
 {n:'Epic Universe',g:'resort',m:['Resort bus'],ll:[28.4300,-81.4450],t:'15 to 25 min',c:'Free',dest:'Epic Universe, Orlando',
  how:'A dedicated resort bus runs straight from the hotel to Epic Universe. It starts about an hour before early entry.',
  tip:'There is no direct bus between Epic and the other parks: hop back via the hotel or take the Epic bus to CityWalk.'},
 {n:'Volcano Bay',g:'resort',m:['Resort bus'],ll:[28.4623,-81.4710],t:'About 15 min',c:'Free',dest:'Universal Volcano Bay',
  how:'A dedicated resort bus runs from the hotel to Volcano Bay, about every 15 minutes.',
  tip:'Volcano Bay is not on your 3-park ticket, so it needs its own ticket. Winter days can be cool, and parts may be closed.'},
 {n:'ICON Park',g:'idrive',m:['I-RIDE','Taxi'],ll:[28.4433,-81.4683],t:'20 to 40 min by trolley, about 10 min by taxi',c:'$8 for 4 each way (cash), or a trolley pass',dest:'ICON Park, 8375 International Dr, Orlando, FL',
  what:'The Wheel, Madame Tussauds, SEA LIFE aquarium, restaurants',
  how:'I-RIDE Green Line along Universal Blvd, then change to the Red Line for International Drive (transfer free with a pass; ask the driver for a transfer coupon if paying cash).',
  tip:'The Wheel is best just after sunset. Check the live trolley tracker before you walk to the stop, as the Green Line only comes every 45 to 60 minutes.'},
 {n:'Pointe Orlando & WonderWorks',g:'idrive',m:['I-RIDE','Taxi'],ll:[28.4335,-81.4710],t:'25 to 45 min by trolley, about 12 min by taxi',c:'$8 for 4 each way (cash), or a trolley pass',dest:'WonderWorks Orlando, 9067 International Dr, Orlando, FL',
  what:'WonderWorks (the upside-down house), shops, restaurants, bowling',
  how:'I-RIDE Green Line, then the Red Line south along International Drive.',
  tip:'Good for a rainy afternoon or a rest day. WonderWorks is open late.'},
 {n:'SeaWorld & Aquatica',g:'idrive',m:['I-RIDE','Taxi'],ll:[28.4114,-81.4617],t:'35 to 55 min by trolley, about 15 min by taxi',c:'$8 for 4 each way (cash), or a trolley pass',dest:'SeaWorld Orlando',
  what:'SeaWorld Orlando, with Aquatica water park next door',
  how:'I-RIDE Red Line south along International Drive past SeaWorld; Green Line from Universal Blvd to join it.',
  tip:'The first trolley is at 8 am, so for park opening a taxi is quicker.'},
 {n:'Orlando International Premium Outlets',g:'idrive',m:['I-RIDE','Taxi'],ll:[28.4745,-81.4515],t:'25 to 45 min by trolley, about 12 min by taxi',c:'$8 for 4 each way (cash), or a trolley pass',dest:'Orlando International Premium Outlets',
  what:'Outlet shopping at the north end of International Drive',
  how:'The I-RIDE Red Line starts and ends here, so it is the last stop going north.',
  tip:'Bags are allowed on the trolley if there is space.'},
 {n:'Orlando Vineland Premium Outlets',g:'idrive',m:['I-RIDE','LYNX','Taxi'],ll:[28.3891,-81.4889],t:'45 to 70 min by trolley, about 15 min by taxi',c:'$8 for 4 each way (cash), or a trolley pass',dest:'Orlando Vineland Premium Outlets',
  what:'Outlet shopping at the south end of International Drive',
  how:'The I-RIDE Red Line ends here at the south end of International Drive. LYNX Link 8 also ends here, about every 15 to 30 minutes.',
  tip:'A long ride by trolley: worth a taxi one way.'},
 {n:'The Florida Mall',g:'further',m:['LYNX','Taxi'],ll:[28.4469,-81.3961],t:'40 to 60 min by bus, about 20 min by taxi',c:'$8 for 4 each way',dest:'The Florida Mall, Orlando',
  what:'Big shopping mall with M&M’s, Crayola Experience and a food court',
  how:'LYNX Link 37 (Pine Hills / Florida Mall) from the stop at Universal Blvd and Hollywood Way, roughly every 20 to 30 minutes.',
  tip:'Hollywood Way is by the Universal garages: take the resort bus to CityWalk first.'},
 {n:'Downtown Orlando & Lake Eola',g:'further',m:['LYNX','Taxi'],ll:[28.5434,-81.3731],t:'45 to 60 min by bus, about 20 min by taxi',c:'$8 for 4 each way',dest:'Lake Eola Park, Orlando',
  what:'Lake Eola swan boats, Church Street, Kia Center events',
  how:'LYNX Link 21, 38 or 40 from Universal Blvd and Hollywood Way to LYNX Central Station, each about every 30 minutes, then a short walk or the free LYMMO bus.',
  tip:'Link 21 does not call at the Universal garage after 8:15 pm on Fridays and Saturdays.'},
 {n:'Disney Springs',g:'further',m:['Taxi'],ll:[28.3707,-81.5187],t:'About 25 min by taxi',c:'Roughly $30 to $50 each way by rideshare (estimate)',dest:'Disney Springs, Lake Buena Vista, FL',
  what:'Shops, restaurants and bars (see Eat → Disney Springs)',
  how:'No simple bus: take an Uber or Lyft from the hotel entrance, or book Universal’s round-trip transport to Walt Disney World at least 72 hours ahead on (800) 711-0080.',
  tip:'Rideshare prices jump around 9 to 10 pm when Disney Springs empties.'},
 {n:'Orlando International Airport (MCO)',g:'further',m:['Shuttle','LYNX','Taxi'],ll:[28.4312,-81.3081],t:'25 to 35 min by shuttle or taxi',c:'SuperStar Shuttle from $39 per adult return',dest:'Orlando International Airport',
  what:'For arrival and departure days',
  how:'SuperStar Shuttle runs between the airport and the Universal hotels (fees apply). Book before you travel on (800) 823-4733. LYNX Link 42 also runs from Destination Parkway on south International Drive to the airport about every 30 minutes, but it is slow with luggage.',
  tip:'Allow extra time on departure day: holiday departures are busy.'}
];
const TGRP=[['all','All'],['resort','Resort bus'],['idrive','I-Drive'],['further','Further']];
const tMiles=ll=>{const R=3958.8,r=x=>x*Math.PI/180,a=Math.sin(r(ll[0]-HOTEL.ll[0])/2)**2+Math.cos(r(HOTEL.ll[0]))*Math.cos(r(ll[0]))*Math.sin(r(ll[1]-HOTEL.ll[1])/2)**2;return 2*R*Math.asin(Math.sqrt(a))};
const tDir=x=>`https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(HOTEL.n+', '+HOTEL.a)}&destination=${encodeURIComponent(x.dest)}&travelmode=${x.m[0]==='Taxi'?'driving':'transit'}`;
function tLeave(di){
 const d=DAYS[di],P=ps(di),p=P[0]&&P[0][0];if(!p||!PARKS[p])return '';
 const epa=S.set&&S.set.epa!==false,open=PARKS[p].open-(epa?60:0),bus=p==='epic'?25:30,leave=open-bus-10,first=open-60;
 return `<div class="card"><h2>${esc(d[1])}: ${esc(PARKS[p].name)}</h2>
  <div class="row" style="align-items:flex-end;margin-top:4px"><span><span class="mute" style="font-size:13px">Leave the hotel by about</span><br><b class="fig2">${fmt(leave)}</b></span><span class="mute nw" style="font-size:13.5px;text-align:right">${epa?'Early entry':'Opens'} ${fmt(open)}<br>First bus about ${fmt(first)}</span></div>
  <p class="mute" style="font-size:13px;margin:8px 0 0">${p==='epic'?'Dedicated Epic bus, 15 to 25 minutes.':'Resort bus to CityWalk, 10 to 20 minutes, then about 10 minutes’ walk.'} Allows 10 minutes for the queue at the stop. Estimate: check the bus times at the hotel desk.</p></div>`}
function viewTransport(){
 const g=S.tf||'all',list=TRIPS.filter(x=>g==='all'||x.g===g);
 const card=x=>{const mi=tMiles(x.ll);return `<div class="card rc"><div class="row"><b style="font:600 17px/1.2 Outfit,sans-serif">${esc(x.n)}</b><span class="mute nw" style="font-size:13px">${Math.max(0.1,Math.round(mi*10)/10)} mi</span></div>
  ${x.what?`<div class="mute" style="font-size:13.5px">${esc(x.what)}</div>`:''}
  <div class="tpm">${x.m.map(m=>`<span>${esc(m)}</span>`).join('')}</div>
  <p style="margin:8px 0 0;font-size:14.5px">${esc(x.how)}</p>
  <div style="margin-top:10px;font-size:14px"><b>${esc(x.c)}</b><div class="mute" style="font-size:13.5px">${esc(x.t)}</div></div>
  ${x.tip?`<p class="mute" style="font-size:13px;margin:6px 0 0">${esc(x.tip)}</p>`:''}
  <div class="addf" style="margin-top:10px"><a class="btn ghost" style="text-decoration:none;display:inline-grid;place-items:center" href="${tDir(x)}" target="_blank" rel="noopener" aria-label="Directions from the hotel to ${esc(x.n)} in Google Maps">Directions ↗</a>${x.m.includes('I-RIDE')?`<a class="btn ghost" style="text-decoration:none;display:inline-grid;place-items:center" href="https://buswhere.com/iridetrolley" target="_blank" rel="noopener">Live trolley ↗</a>`:''}</div></div>`};
 return `<div class="hd"><div><h1>Getting around</h1><p>From Dockside Inn and Suites, 7125 Universal Blvd</p></div></div>
 <div class="seg" role="group" aria-label="Show" style="margin-bottom:14px">${TGRP.map(([k,l])=>`<button type="button" class="${k===g?'on':''}" data-a="tgrp" data-g="${k}">${l}</button>`).join('')}</div>
 ${g==='all'||g==='resort'?tLeave(S.day):''}
 <div class="rgrid" style="margin-top:14px">${list.map(card).join('')}</div>
 <div class="grid2">
  ${g==='resort'?'':`<div class="card"><h2>I-RIDE Trolley</h2><p class="mute" style="margin:0;font-size:14px">Daily 8 am to 10:30 pm. <b style="color:var(--ink)">Red Line</b> runs the length of International Drive, about every 20 min. <b style="color:var(--ink)">Green Line</b> runs along Universal Blvd and Major Blvd, about every 45 to 60 min, then joins the Red Line on south I-Drive.</p>
   <div class="sp spl"><span><b>Cash</b></span><span>$2 a ride, ages 3 to 9 $1, exact change. Both your children pay the full fare.</span></div>
   <div class="sp spl"><span><b>Passes</b></span><span>Per person: 1 day $8, 3 days $10, 5 days $12, 7 days $18, 14 days $22. Buy online before you board, not on the trolley.</span></div>
   <p class="mute" style="font-size:13px;margin:8px 0 0">For 4: two return trips cost $32 cash, or $40 with 3-day passes. A pass pays off from 3 return trips.</p>
   <div class="addf"><a class="btn ghost" style="text-decoration:none;display:inline-grid;place-items:center" href="https://internationaldriveorlando.com/iride-trolley/" target="_blank" rel="noopener">I-RIDE map and passes ↗</a></div></div>
  <div class="card"><h2>LYNX buses</h2><p class="mute" style="margin:0;font-size:14px">Links 21, 37, 38 and 40 stop at Universal Blvd and Hollywood Way, by the Universal garages. Link 8 and 42 run along International Drive.</p>
   <div class="sp spl"><span><b>Fares</b></span><span>$2 a ride, transfer free within 90 min (ask when you board). All-day pass $4.50: ask the driver before paying. 7 days $16.</span></div>
   <div class="sp spl"><span><b>Pay</b></span><span>Cash, or the LYNX PawPass app.</span></div>
   <div class="addf"><a class="btn ghost" style="text-decoration:none;display:inline-grid;place-items:center" href="https://www.golynx.com/maps-schedules/routes-schedules.stml" target="_blank" rel="noopener">LYNX timetables ↗</a><a class="btn ghost" style="text-decoration:none;display:inline-grid;place-items:center" href="https://www.golynx.com/plan-trip/service-alerts.stml" target="_blank" rel="noopener">Service alerts ↗</a></div></div>`}
  <div class="card"><h2>Resort buses</h2><p class="mute" style="margin:0;font-size:14px">Free for hotel guests. Buses leave from outside the hotel entrance to CityWalk (for Studios and Islands), Epic Universe and Volcano Bay, about every 15 minutes, from about an hour before early entry until 2 am. There is no walking path or water taxi from Dockside.</p>
   <div class="addf"><a class="btn ghost" style="text-decoration:none;display:inline-grid;place-items:center" href="tel:+14075038000">Call the hotel</a></div></div>
 </div>
 <p class="mute" style="font-size:13px">Checked 14 Dec 2026 with Universal, I-RIDE and LYNX. Holiday timetables can change, so check before you set off. Directions opens Google Maps with public transport (or driving for taxi trips) from the hotel. Distances are straight-line. Not affiliated with Universal.</p>`;
}
document.addEventListener('click',e=>{const t=e.target.closest('[data-a="tgrp"]');if(!t)return;S.tf=t.dataset.g;render()});
// ==== transport:end
"""

CSS = """
/* transport (build11) */
.tpm{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}
.tpm span{font-size:12px;font-weight:600;background:var(--soft);color:var(--ink);border-radius:99px;padding:2px 9px}
"""

app = APP / 'app.js'
js = app.read_text()
if '// ==== transport:start' not in js:
    js = rep(js, 'const route=()=>', JS.strip('\n') + '\nconst route=()=>')
js = rep(js, "['queues','Ride planner'],['g','Before the trip']", "['queues','Ride planner'],['transport','Getting around'],['g','Before the trip']")
js = rep(js, "const tab=['calendar','settings'].includes(v)?'more'", "const tab=['calendar','settings','transport'].includes(v)?'more'")
js = rep(js, ":v==='more'?viewMore():viewSettings());", ":v==='more'?viewMore():v==='transport'?viewTransport():viewSettings());")
js = rep(js, '  <a href="#dining" class="card mlink"><b>Eat</b><span>Restaurants, map and ratings</span></a>\n',
         '  <a href="#dining" class="card mlink"><b>Eat</b><span>Restaurants, map and ratings</span></a>\n  <a href="#transport" class="card mlink"><b>Getting around</b><span>Resort buses, trolley and LYNX</span></a>\n')
app.write_text(js)

css = APP / 'app.css'
c = css.read_text()
if '/* transport (build11) */' not in c:
    css.write_text(c.rstrip('\n') + '\n' + CSS.lstrip('\n'))

sw = APP / 'sw.js'
sw.write_text(re.sub(r"const CACHE = 'fhp-v\d+';", f"const CACHE = '{CACHE}';", sw.read_text()))

rd = (APP / 'README.md').read_text()
rd = re.sub(r"it's `fhp-v\d+` now", f"it's `{CACHE}` now", rd)
NOTE = """## Getting around (added 14 Dec 2026)

- **More → Getting around** (or the sidebar on wide screens) shows how to get from Dockside Inn and Suites to the parks and 12 nearby places.
- Free resort buses to CityWalk (for Studios and Islands), Epic Universe and Volcano Bay, with a "leave by" time for the day's first park, allowing for early entry.
- I-RIDE Trolley (Red and Green Lines) for ICON Park, Pointe Orlando and WonderWorks, SeaWorld and Aquatica and both Premium Outlets, with fares and passes worked out for the four of you.
- LYNX buses for the Florida Mall, downtown Orlando and the airport, plus SuperStar Shuttle, and taxi or rideshare for Disney Springs.
- Each place has **Directions**, which opens Google Maps public-transport directions from the hotel, and I-RIDE places link to the live trolley tracker.
- Facts were checked on 14 Dec 2026 (Universal, Orlando Informer, TouringPlans, I-RIDE, LYNX); holiday timetables can change. Built by `source/build11.py` (safe to run again; run it after `build10.py`).

"""
if '## Getting around' not in rd:
    rd = rep(rd, '## Files', NOTE + '## Files')
(APP / 'README.md').write_text(rd)

files = ['index.html', 'app.css', 'app.js', 'manifest.webmanifest', 'sw.js', 'README.md',
         'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-maskable-512.png', 'icons/apple-touch-icon.png']
with zipfile.ZipFile(APP / 'phone-app.zip', 'w', zipfile.ZIP_DEFLATED) as z:
    for f in files:
        z.write(APP / f, 'phone-app/' + f)
print('ok', len(js))
