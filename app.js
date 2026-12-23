{
const $=s=>document.querySelector(s);
const APP_VERSION='25',APP_DATE='23 Dec 2026'; // build12: keep in step with CACHE in sw.js
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=m=>{m=((m%1440)+1440)%1440;return Math.floor(m/60)+':'+String(m%60).padStart(2,'0')};
const usd=n=>{const r=Math.round(n);return(r<0?'-$':'$')+Math.abs(r).toLocaleString('en-US')};
const uid=()=>Math.random().toString(36).slice(2,9);
const PARKS={usf:{name:'Universal Studios Florida',short:'Studios',open:480,close:1260},ioa:{name:'Islands of Adventure',short:'Islands',open:480,close:1260},epic:{name:'Epic Universe',short:'Epic',open:540,close:1260}};
const RIDES=[
 ['hagrid','ioa',"Hagrid's Magical Creatures Motorbike Adventure",'Hogsmeade',95,1],['velo','ioa','Jurassic World VelociCoaster','Jurassic Park',88],['fj','ioa','Harry Potter and the Forbidden Journey','Hogsmeade',65,1],['hulk','ioa','The Incredible Hulk Coaster','Marvel Super Hero Island',55],['spidey','ioa','The Amazing Adventures of Spider-Man','Marvel Super Hero Island',42],['kong','ioa','Skull Island: Reign of Kong','Skull Island',48],['jpra','ioa','Jurassic Park River Adventure','Jurassic Park',40],['doom',"ioa","Doctor Doom's Fearfall",'Marvel Super Hero Island',32],['hippo','ioa','Flight of the Hippogriff','Hogsmeade',38],['barges','ioa',"Popeye & Bluto's Bilge-Rat Barges",'Toon Lagoon',38],['ripsaw','ioa',"Dudley Do-Right's Ripsaw Falls",'Toon Lagoon',30],['cat','ioa','The Cat in the Hat','Seuss Landing',26],
 ['gringotts','usf','Harry Potter and the Escape from Gringotts','Diagon Alley',75,1],['mummy','usf','Revenge of the Mummy','New York',50],['rockit','usf','Hollywood Rip Ride Rockit','Production Central',52],['trans','usf','Transformers: The Ride-3D','Production Central',32],['minion','usf','Despicable Me Minion Mayhem','Minion Land',55],['villain','usf',"Illumination's Villain-Con Minion Blast",'Minion Land',38],['mib','usf','Men in Black Alien Attack','World Expo',35],['simpsons','usf','The Simpsons Ride','Springfield',40],['ff','usf','Fast & Furious: Supercharged','San Francisco',25],['hwexp','usf',"Hogwarts Express (King's Cross)",'London',35],
 ['ministry','epic','Harry Potter and the Battle at the Ministry','Ministry of Magic',100,1],['mario','epic',"Mario Kart: Bowser's Challenge",'Super Nintendo World',85],['minecart','epic','Mine-Cart Madness','Super Nintendo World',78],['stardust','epic','Stardust Racers','Celestial Park',72],['monsters','epic','Monsters Unchained: The Frankenstein Experiment','Dark Universe',68],['hiccup','epic',"Hiccup's Wing Gliders",'Isle of Berk',58],['yoshi','epic',"Yoshi's Adventure",'Super Nintendo World',40],['werewolf','epic','Curse of the Werewolf','Dark Universe',35],['rally','epic',"Dragon Racer's Rally",'Isle of Berk',32],['carousel','epic','Constellation Carousel','Celestial Park',15]
].map(([id,park,name,area,pop,ee])=>({id,park,name,area,pop,ee:!!ee}));
const RID=Object.fromEntries(RIDES.map(r=>[r.id,r]));
const SHORT={hagrid:"Hagrid's",velo:'VelociCoaster',fj:'Forbidden Journey',hulk:'Hulk Coaster',spidey:'Spider-Man',kong:'Skull Island',jpra:'River Adventure',doom:"Doctor Doom's",hippo:'Hippogriff',barges:'Bilge-Rat Barges',ripsaw:'Ripsaw Falls',cat:'Cat in the Hat',gringotts:'Gringotts',mummy:'Mummy',rockit:'Rip Ride Rockit',trans:'Transformers',minion:'Minion Mayhem',villain:'Villain-Con',mib:'Men in Black',simpsons:'Simpsons Ride',ff:'Fast & Furious',hwexp:'Hogwarts Express',ministry:'Battle at the Ministry',mario:'Mario Kart',minecart:'Mine-Cart Madness',stardust:'Stardust Racers',monsters:'Monsters Unchained',hiccup:'Wing Gliders',yoshi:"Yoshi's Adventure",werewolf:'Curse of the Werewolf',rally:"Dragon Racer's Rally",carousel:'Carousel'};
const CROWD={quiet:.62,moderate:1,busy:1.38,extreme:1.78};
const CNAME={quiet:'Quiet',moderate:'Moderate',busy:'Busy',extreme:'Extreme'};
const SAMPLE=[
 ['2026-12-28','Mon 28 Dec',[['usf',0]],'moderate','Arrival day, Studios after check-in'],
 ['2026-12-29','Tue 29 Dec',[['usf',0]],'busy',''],
 ['2026-12-30','Wed 30 Dec',[['ioa',0],['usf',795]],'extreme','Hop to Studios after lunch'],
 ['2026-12-31','Thu 31 Dec',[['epic',0]],'extreme',"New Year's Eve, late close (sample hours)"],
 ['2027-01-01','Fri 1 Jan',[],'moderate','Rest day at the resort'],
 ['2027-01-02','Sat 2 Jan',[['ioa',0]],'busy',''],
 ['2027-01-03','Sun 3 Jan',[['usf',0]],'moderate',''],
 ['2027-01-04','Mon 4 Jan',[['epic',0]],'moderate',''],
 ['2027-01-05','Tue 5 Jan',[['ioa',0]],'quiet',''],
 ['2027-01-06','Wed 6 Jan',[['epic',0]],'quiet',''],
 ['2027-01-07','Thu 7 Jan',[['usf',0],['ioa',780]],'quiet','Free choice, last park day'],
 ['2027-01-08','Fri 8 Jan',[],'moderate','Departure day']];
let DAYS=SAMPLE;
const BUDGET=[['Breakfast',75],['Lunch',125],['Dinner',200],['Snacks and drinks',75],['Treats and contingency',25]];
const NAV=[['g','On the day'],['today','Today'],['queues','Ride planner'],['transport','Getting around'],['g','Before the trip'],['calendar','Calendar'],['g','Money'],['dining','Eat'],['budget','Spend'],['g',''],['settings','Settings']];
const hs=s=>{let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return h>>>0};
const rng=seed=>()=>{seed=(seed+0x6D2B79F5)|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const hours=(r,di)=>{const h=PH(r.park,di);return[h[0]-(r.ee&&S.set.epa!==false?60:0),h[1]]};
const OUT=new Set(['hagrid','velo','hulk','rockit','ripsaw','barges','jpra','hippo','doom','stardust','hiccup','minecart','rally','werewolf','carousel']);
const WET=new Set(['ripsaw','barges','jpra']);
const NOX=new Set(['hagrid','ministry']);
let WX=[];
// ---- Custom trip dates ----
const late=di=>!!DAYS[di]&&DAYS[di][0].slice(5)==='12-31';
// ---- Park hours per day (build13) ----
// Published hours, checked 22 Dec 2026 (Universal via Inside the Magic, Pirates & Princesses). Other days use usual hours until you enter them on Plan.
const PKNOWN={'2026-12-31':{usf:[540,1500],ioa:[540,1500],epic:[600,1440]}};
const PH=(p,di)=>{const iso=DAYS[di]&&DAYS[di][0],u=S.hrs&&S.hrs[iso]&&S.hrs[iso][p];if(u)return u;const k=PKNOWN[iso]&&PKNOWN[iso][p];if(k)return k;return[PARKS[p].open,PARKS[p].close+(late(di)?60:0)]};
const phSrc=(p,di)=>{const iso=DAYS[di]&&DAYS[di][0];return S.hrs&&S.hrs[iso]&&S.hrs[iso][p]?'yours':PKNOWN[iso]&&PKNOWN[iso][p]?'published':'usual'};
const phTxt=(p,di)=>{const h=PH(p,di);return fmt(h[0])+'–'+(h[1]===1440?'midnight':fmt(h[1]))};
// A time typed before 5 am belongs to the night after the day (e.g. 1:00 after a late close).
const tIn=v=>{const[h,m]=v.split(':').map(Number);const t=h*60+m;return t<300?t+1440:t};
const dLabel=iso=>new Date(iso+'T12:00:00Z').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'}).replace(/,/g,'');
const addDay=(iso,n)=>new Date(Date.parse(iso+'T12:00:00Z')+n*864e5).toISOString().slice(0,10);
const longDate=iso=>new Date(iso+'T12:00:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
function sampleCrowd(iso){const m=+iso.slice(5,7),d=+iso.slice(8,10),wd=new Date(iso+'T12:00:00Z').getUTCDay();
 if((m===12&&d>=26)||(m===1&&d<=1))return 'extreme';
 if((m===12&&d>=20)||(m===1&&d<=4)||m===7||(m===6&&d>=15)||(m===8&&d<=15)||(m===3&&d>=10)||(m===4&&d<=20))return wd===0||wd===6?'extreme':'busy';
 if(m===9||(m===1&&d>=6)||(m===2&&d<=10)||(m===11&&d<=15))return wd===6?'moderate':'quiet';
 return wd===0||wd===6?'busy':'moderate'}
function genDays(a,b){
 const n=Math.round((Date.parse(b)-Date.parse(a))/864e5)+1,rot=['usf','ioa','epic'],out=[];
 for(let i=0;i<n;i++){const iso=addDay(a,i),last=n>1&&i===n-1;
  out.push([iso,dLabel(iso),last?[]:[[rot[i%3],0]],sampleCrowd(iso),i===0?'Arrival day':last?'Departure day':''])}
 return out}
function applyTrip(){
 const t=S.trip;
 DAYS=t&&!(t.start===SAMPLE[0][0]&&t.end===SAMPLE[SAMPLE.length-1][0])?genDays(t.start,t.end):SAMPLE;
 if(!(S.day>=0&&S.day<DAYS.length))S.day=0;
 if(S.live==null)S.live=true;
 mkWX();
}
let tripMsg='',tripPending=null;
function tripCard(){
 const a=DAYS[0][0],b=DAYS[DAYS.length-1][0];
 return `<div class="trd"><label>First day<input type="date" id="tds" value="${tripPending?tripPending.start:a}"></label><label>Last day<input type="date" id="tde" value="${tripPending?tripPending.end:b}"></label></div>
 ${tripPending?`<div class="alert" style="margin:8px 0 0"><span>New dates start a fresh plan. Day plans, must-dos, park choices, Express days, typed waits and spends for ${longDate(a)} to ${longDate(b)} will be cleared. Budgets and settings stay.</span></div>
 <div class="addf"><button type="button" class="btn ghost" data-a="tripcancel">Cancel</button><button type="button" class="btn" data-a="tripok">Clear and use new dates</button></div>`:
 `<div class="addf"><button type="button" class="btn" data-a="tripset">Use these dates</button></div>`}
 <p class="mute" id="tripmsg" aria-live="polite" style="font-size:13.5px;margin:6px 0 0">${tripMsg||`${DAYS.length} days, ${longDate(a)} to ${longDate(b)}. Each park day starts with a suggested park you can change on Plan. Crowd levels and weather for new dates are rough samples.`}</p>`;
}
function useTrip(start,end){
 S.trip={start,end};S.it={};S.ex={};S.must={};S.pp={};S.crowd={};S.xp={};S.obs={};S.olog=[];S.t3={};S.hrs={};S.remDone={};S.day=0;S.follow=true;
 applyTrip();syncLive();tripPending=null;tripMsg=`Trip set: ${DAYS.length} days from ${longDate(start)}. Open Must-dos to pick rides, then Plan my day.`;render();fetchFC(true);
}
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-a]');if(!t)return;const a=t.dataset.a;
 if(a==='tripset'){const s=$('#tds').value,en=$('#tde').value;tripMsg='';
  if(!s||!en){tripMsg='Pick both dates.';render();return}
  const n=Math.round((Date.parse(en)-Date.parse(s))/864e5)+1;
  if(n<1){tripMsg='The last day must be on or after the first day.';render();return}
  if(n>30){tripMsg='Trips can be up to 30 days.';render();return}
  if(s===DAYS[0][0]&&en===DAYS[DAYS.length-1][0]){tripMsg='Those are already your trip dates.';render();return}
  const has=Object.values(S.it).some(x=>x&&x.length)||Object.values(S.ex).some(x=>x&&x.length)||Object.values(S.must).some(x=>x&&x.length);
  if(has){tripPending={start:s,end:en};render()}else useTrip(s,en)}
 if(a==='tripcancel'){tripPending=null;tripMsg='';render()}
 if(a==='tripok'&&tripPending)useTrip(tripPending.start,tripPending.end);
});
// ---- Live Orlando forecast (Open-Meteo, free, no key) ----
const FC_URL='https://api.open-meteo.com/v1/forecast?latitude=28.4744&longitude=-81.4678&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,relative_humidity_2m,precipitation&hourly=temperature_2m,precipitation_probability,weather_code&timezone=America%2FNew_York&forecast_days=16';
const FC_DAYS=16;
function fcDay(iso){
 const f=S.fc&&S.fc.d&&S.fc.d[iso];if(!f)return null;
 const t=f.t.map(x=>x==null?null:Math.round(x)),p=f.p.map(x=>x==null?0:Math.round(x));
 const tv=t.filter(x=>x!=null);if(!tv.length)return null;
 const day=t.slice(7,22).filter(x=>x!=null);
 let best=null,run=null;
 for(let h=7;h<22;h++){if(p[h]>=40){if(!run)run=[h,h,p[h]];run[1]=h;run[2]=Math.max(run[2],p[h])}else run=null;if(run&&(!best||run[1]-run[0]>best[1]-best[0]))best=run.slice()}
 const cs=(f.c||[]).slice(9,19).filter(x=>x!=null),cnt={};cs.forEach(x=>cnt[x]=(cnt[x]||0)+1);
 let code=cs.length?+Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a]||b-a)[0]:null;
 if(best&&f.c){const sc=f.c.slice(best[0],best[1]+1).filter(x=>x!=null);if(sc.length)code=Math.max(...sc)}
 return{hi:Math.max(...(day.length?day:tv)),lo:Math.min(...tv),storm:best?[best[0]*60,(best[1]+1)*60,best[2]]:null,t,p,code}
}
const mkWX=()=>{WX=DAYS.map(d=>fcDay(d[0]))};
const fcWhen=()=>S.fc?'updated '+new Date(S.fc.at).toLocaleString('en-GB',{timeZone:TZ,weekday:'short',hour:'2-digit',minute:'2-digit'}).replace(',',''):'';
function noFcText(di){
 const iso=DAYS[di][0],today=orlandoNow().date;
 if(iso<today)return 'No forecast was saved for this day.';
 const from=addDay(iso,-(FC_DAYS-1));
 if(from<=today&&fcFail)return `Couldn't load the forecast. The preview link can't reach outside services, so live weather works once the app is online at its own address. If it already is, it will try again shortly.`;
 return navigator.onLine===false&&!S.fc?'No forecast saved yet. It loads when you have signal.':
  from>today?`No forecast yet. Orlando forecasts reach ${FC_DAYS} days ahead, so this day's appears from ${longDate(from)}.`:'Forecast not loaded yet. It updates when you have signal.';
}
let fcBusy=false,fcFail=false;
async function fetchFC(force){
 if(fcBusy||navigator.onLine===false)return;
 const onTrip=DAYS.some(x=>x[0]===orlandoNow().date);
 if(!force&&!fcFail&&S.fc&&Date.now()-S.fc.at<(onTrip?20*60e3:3*3600e3))return;
 fcBusy=true;
 try{
  const r=await fetch(FC_URL,{cache:'no-store'});if(!r.ok)throw new Error(r.status);
  const j=await r.json(),h=j.hourly,d={};
  h.time.forEach((ts,k)=>{const iso=ts.slice(0,10),hr=+ts.slice(11,13);const x=d[iso]||(d[iso]={t:Array(24).fill(null),p:Array(24).fill(null),c:Array(24).fill(null)});x.t[hr]=h.temperature_2m[k];x.p[hr]=h.precipitation_probability[k];if(h.weather_code)x.c[hr]=h.weather_code[k]});
  const first=Object.keys(d).sort()[0],old=(S.fc&&S.fc.d)||{};
  // keep earlier trip days from the last download so past days still show what was forecast
  const tripDates=new Set(DAYS.map(x=>x[0]));
  for(const k in old)if(k<first&&tripDates.has(k))d[k]=old[k];
  const c=j.current;
  S.fc={at:Date.now(),d,cur:c?{time:c.time,t:c.temperature_2m,feels:c.apparent_temperature,code:c.weather_code,wind:c.wind_speed_10m,hum:c.relative_humidity_2m,rain:c.precipitation}:null};fcFail=false;mkWX();render();
 }catch(e){const was=fcFail;fcFail=true;if(!was)render()}
 finally{fcBusy=false}
}
window.addEventListener('online',()=>fetchFC(true));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)fetchFC()});
setInterval(()=>fetchFC(),5*60e3);
setTimeout(()=>fetchFC(),0);

const wxLbl=w=>w.code!=null&&!(w.storm&&w.code>=51)?WMO(w.code).toLowerCase():'';
const WMO=c=>c==null?'':c===0?'Clear':c===1?'Mainly clear':c===2?'Partly cloudy':c===3?'Cloudy':c<=48?'Fog':c<=57?'Drizzle':c<=67?'Rain':c<=77?'Snow':c<=82?'Showers':'Thunderstorms';
const isToday=di=>!!DAYS[di]&&DAYS[di][0]===orlandoNow().date;
const curFresh=()=>{const c=S.fc&&S.fc.cur;if(!c)return null;const n=orlandoNow();return c.time&&c.time.slice(0,10)===n.date&&Math.abs((+c.time.slice(11,13)*60+(+c.time.slice(14,16)))-n.min)<=180?c:null};
function nowBlock(di){
 if(!isToday(di))return '';const c=curFresh();
 if(!c)return '';
 return `<div class="wxnow"><div><span class="mute">Now in Orlando</span><b>${Math.round(c.t)}°C</b><span>${WMO(c.code)}</span></div><div class="mute">Feels like ${Math.round(c.feels)}°C · wind ${Math.round(c.wind)} km/h · humidity ${Math.round(c.hum)}%${c.rain>0?' · raining now':''}<br>Updated ${c.time.slice(11,16)} Orlando time${navigator.onLine===false?' (saved)':''}</div></div>`;
}
const wxShort=di=>{const w=WX[di];if(!w)return 'no forecast yet';const c=isToday(di)&&curFresh();
 return (c?'now '+Math.round(c.t)+'°C, '+WMO(c.code).toLowerCase():w.hi+'°C'+(w.code!=null&&!(w.storm&&w.code>=51)?', '+WMO(w.code).toLowerCase():''))+(w.storm?', showers '+fmt(w.storm[0])+'–'+fmt(w.storm[1]):'')};
const restHL=(di,w)=>{if(!isToday(di))return[w.hi,w.lo];const h=Math.floor(orlandoNow().min/60),r=w.t.slice(h).filter(x=>x!=null);return r.length?[Math.max(...r),Math.min(...r)]:[w.hi,w.lo]};

const rainAt=(di,m)=>{const w=WX[di];return w?w.p[Math.max(0,Math.min(23,Math.floor(m/60)))]:0};
const tempAt=(di,m)=>{const w=WX[di];if(!w)return null;const h=Math.max(0,Math.min(23,Math.floor(m/60)));return w.t[h]!=null?w.t[h]:w.hi};
const XPN={none:'No Express',once:'Express (once per ride)',unl:'Express Unlimited'};
const xpOn=di=>(S.xp&&S.xp[di])||'none';
function wt(r,di,t){const v=sim(r,di,t,ck(di));if(v.w==null)return null;return xpOn(di)!=='none'&&!NOX.has(r.id)?Math.max(5,Math.round(v.w*.25/5)*5):v.w}
function wxPen(r,di,t){if(S.set.wx===false||!WX[di])return 0;let p=0;if(OUT.has(r.id)&&rainAt(di,t)>=40)p+=60;if(WET.has(r.id)&&tempAt(di,t)<20)p+=40;return p}
function wxStrip(di){if(!WX[di])return `<div class="wx"><p class="mute" style="margin:0;font-size:14px">${noFcText(di)}</p></div>`;const cells=[],td=isToday(di),nm=orlandoNow().min;for(let m=420;m<1320;m+=60){const r=rainAt(di,m),past=td&&m+60<=nm;cells.push(`<span class="wxc${past?' past':''}" title="${fmt(m)}: ${r}% chance of rain, ${tempAt(di,m)}°C"><b>${(m-420)%180===0?fmt(m):''}</b><i style="height:${Math.max(4,r*.6)}px;opacity:${.25+r/130}"></i><em>${r>=30?r+'%':tempAt(di,m)+'°'}</em></span>`)}const w=WX[di];return `<div class="wx">${nowBlock(di)}<div class="row" style="font-size:14px"><span>${td?'<span class="mute">Rest of today · </span>':''}<b>${restHL(di,w)[0]}°C</b> / ${restHL(di,w)[1]}°C · ${wxLbl(w)?wxLbl(w)+' · ':''}${w.storm?'showers '+fmt(w.storm[0])+'–'+fmt(w.storm[1])+', '+w.storm[2]+'% chance':'no showers expected'}${w.hi<20?' · cool day, water rides not advised':''}</span><span class="mute">Open-Meteo forecast${S.fc?', '+fcWhen():''}${navigator.onLine===false?' (saved)':''}</span></div><div class="wxs">${cells.join('')}</div></div>`}
function down(r,di){const o=S.obs&&S.obs[di];if(!o)return null;const x=o.rd[r.id];return x&&x.closed?[o.at,o.at+45]:null}
// ==== hprof:start
// Historic waits: median (p50) per 15-minute slot from 7:30, logged from Queue-Times.com into Supabase.
// Treated as a Moderate day and scaled by crowd level. Rides without a log use the older sample curve.
const HP0=450,HPROF={"minion":[null,null,null,null,null,null,30,28,32,41,44,43,42,41,42,42,41,40,39,36,32,30,32,33,36,39,40,40,40,39,36,36,37,38,40,39,38,40,38,30,20,16,19,26,27,22,20,20,20,18,16,null,null,null,null,null,null,null],"spidey":[null,null,null,null,null,5,5,7,12,18,23,27,33,39,36,32,34,36,36,37,39,39,38,37,36,35,36,37,33,30,30,30,29,30,28,24,20,20,20,20,20,18,16,13,14,17,21,23,21,19,19,19,15,12,12,null,null,null],"cat":[null,null,null,null,null,5,5,5,5,6,9,12,15,17,20,23,24,21,19,20,19,16,16,19,22,21,20,22,22,17,12,11,14,16,15,17,21,18,13,11,8,8,10,11,12,12,12,11,10,9,12,15,16,14,12,null,null,null],"doom":[null,null,null,null,null,5,5,6,8,10,10,12,16,18,17,19,22,22,21,18,12,10,10,12,18,19,18,18,16,15,16,15,12,10,10,12,13,12,11,11,12,13,11,10,9,6,5,5,6,7,6,4,2,2,null,null,null,null],"ripsaw":[null,null,null,null,null,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,null,null,null],"hippo":[null,8,6,5,7,13,20,20,18,22,28,32,36,36,33,33,33,33,34,33,39,50,55,55,55,55,55,54,48,42,48,54,55,54,51,50,50,50,49,44,43,46,45,39,30,25,30,39,40,34,30,30,31,28,25,null,null,null],"fj":[null,null,10,10,11,14,15,14,12,14,16,16,16,16,18,20,26,30,29,28,28,26,23,20,24,34,36,32,27,28,31,32,29,25,21,19,16,19,26,29,27,25,21,16,15,15,15,15,15,15,15,15,14,12,null,null,null,null],"mib":[null,null,null,null,null,null,10,10,10,10,10,10,10,10,10,10,11,16,20,18,15,18,20,20,22,25,25,25,25,25,26,26,26,28,32,35,35,35,35,35,32,25,18,15,15,15,16,18,18,15,13,null,null,null,null,null,null,null],"barges":[null,null,null,null,null,null,null,null,null,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,null,null,null,null,null,null,null,null,null,null,null,null,null,null],"mummy":[null,null,null,null,null,null,11,10,11,12,11,10,14,23,30,30,30,32,32,34,37,35,31,34,41,45,45,45,45,45,45,45,42,38,39,44,47,46,42,41,41,38,35,36,36,33,28,22,18,15,null,null,null,null,null,null,null,null],"hulk":[null,null,null,null,5,5,6,7,10,16,21,22,24,27,28,28,25,18,16,22,31,30,22,22,25,25,25,24,21,20,20,20,18,15,14,16,19,20,22,22,22,22,20,19,16,15,15,18,21,22,22,19,15,13,12,null,null,null],"simpsons":[null,null,null,null,null,null,10,10,10,10,10,10,10,10,10,12,13,14,16,19,21,19,16,16,19,20,20,20,21,24,25,26,29,29,25,22,20,18,16,15,15,15,15,15,15,15,15,15,15,15,15,null,null,null,null,null,null,null],"trans":[null,null,null,null,null,null,5,5,5,6,6,11,18,19,20,24,28,35,42,42,37,34,35,33,30,30,32,37,38,36,34,31,30,30,30,28,27,28,26,21,16,14,13,18,23,22,17,13,12,10,10,null,null,null,null,null,null,null],"gringotts":[null,null,null,null,null,null,15,15,15,18,22,26,32,33,27,25,27,27,26,30,38,38,38,41,45,48,48,49,50,53,56,58,60,56,52,64,84,89,72,50,39,39,40,42,49,49,39,30,26,21,15,null,null,null,null,null,null,null],"hwexp":[null,null,null,null,null,10,10,10,10,10,10,10,10,10,10,10,10,10,10,10,11,14,15,12,15,25,32,36,42,50,62,68,60,48,44,46,44,42,41,42,42,42,43,44,45,46,51,55,50,36,29,null,null,null,null,null,null,null],"kong":[null,null,null,null,null,5,5,5,5,5,5,6,9,11,16,28,38,39,35,29,22,21,24,28,34,39,40,38,30,23,19,18,20,21,17,16,28,31,21,13,10,8,7,6,5,5,7,9,9,8,10,11,10,10,10,null,null,null],"hagrid":[null,28,44,74,104,111,110,109,98,86,76,70,72,74,74,79,86,90,94,98,99,95,91,92,98,99,94,89,92,97,92,88,88,92,103,112,114,108,99,89,78,74,72,64,60,69,89,102,105,102,95,93,94,98,102,null,null,null],"velo":[null,5,8,12,15,15,18,22,26,29,30,30,28,22,24,31,38,44,46,45,50,65,82,90,88,80,72,65,55,50,48,44,42,44,45,46,51,61,65,56,48,42,41,48,54,59,80,104,95,70,62,64,62,60,60,null,null,null],"villain":[null,null,null,null,null,5,5,5,5,5,5,5,5,6,7,8,9,8,6,7,8,8,10,9,6,5,5,6,7,7,6,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,5,null,null,null,null,null,null,null],"mario":[null,null,8,9,12,15,15,15,15,22,45,67,76,84,92,96,98,98,95,92,87,77,65,60,61,62,58,49,49,59,69,72,72,74,78,77,68,57,58,64,64,60,54,49,49,48,44,41,35,28,28,30,28,28,null,null,null,null],"minecart":[null,null,null,100,106,94,65,56,62,68,74,79,80,83,90,100,110,115,115,121,126,124,125,126,125,121,114,99,80,76,92,112,115,110,109,108,107,104,99,96,95,95,95,92,85,81,78,67,52,56,81,94,90,86,87,null,null,null],"ministry":[null,null,75,98,115,null,70,82,79,60,60,71,75,75,70,61,58,64,76,89,102,109,102,95,96,96,95,98,105,110,107,100,90,83,78,75,80,90,97,94,84,73,65,62,58,55,50,39,35,38,49,62,53,36,28,null,null,null],"carousel":[null,null,null,null,null,5,5,5,5,5,5,5,5,5,5,8,11,11,11,14,16,18,20,20,20,20,20,20,18,18,18,21,24,24,21,21,24,27,27,25,23,26,34,34,32,30,30,30,29,29,32,35,36,38,38,34,28,null],"yoshi":[null,5,5,5,5,5,5,5,5,6,11,22,36,46,49,52,58,62,64,70,79,76,64,63,71,71,61,52,48,48,46,42,40,40,40,40,40,38,37,34,32,32,32,32,28,24,20,20,18,20,22,19,15,16,18,null,null,null],"stardust":[null,null,5,5,5,6,9,10,10,12,18,20,20,22,25,26,28,28,22,22,22,19,19,20,20,20,20,20,18,17,16,15,15,15,16,18,21,20,17,16,20,24,24,21,20,20,19,18,19,22,25,23,21,19,15,12,13,null],"werewolf":[null,null,null,null,null,5,6,12,16,10,6,10,18,24,29,33,37,42,48,54,59,60,60,62,69,75,75,65,56,58,60,57,60,67,70,72,72,72,71,68,64,59,52,44,41,37,32,30,30,32,37,39,34,30,29,null,null,null],"rally":[null,null,5,8,15,18,10,5,6,10,19,30,41,48,48,42,40,40,40,42,48,50,45,35,32,39,41,38,36,39,40,37,34,34,36,35,32,30,30,30,28,28,28,27,23,18,16,16,15,18,20,16,11,10,13,null,null,null],"monsters":[null,null,null,null,null,null,22,24,22,16,11,10,10,12,13,14,15,15,15,16,18,20,19,19,22,25,25,25,24,22,22,20,15,11,14,21,24,20,17,17,17,16,15,15,15,14,11,10,10,10,10,10,10,10,10,null,null,null],"hiccup":[null,null,null,null,null,5,5,5,5,6,10,15,20,29,39,45,48,52,54,55,59,64,64,62,64,62,58,54,48,40,40,42,41,38,37,42,48,45,40,40,37,32,29,27,26,24,23,21,20,21,24,24,23,22,21,null,null,null],"jpra":[14,14,14,16,19,22,24,26,29,32,34,36,37,38,40,40,40,40,40,40,40,40,40,40,39,38,38,37,37,36,36,36,35,34,34,34,33,33,32,32,31,30,30,29,28,27,26,24,23,22,20,19,18,17,16,16,16,16]};
const HPHAND=["jpra"];
const hasHP=r=>!!HPROF[r.id];
const HPINFO='Waits are historic medians from 6 days of logged queues (23 Nov to 1 Dec 2026), scaled for the day\'s crowd level. A guide, not live waits.';
function hpAt(r,m){const P=HPROF[r.id];if(!P)return null;const f=(m-HP0)/15;let a=Math.floor(f),b=a+1;
 const near=(i,dir)=>{while(i>=0&&i<P.length&&P[i]==null)i+=dir;return i>=0&&i<P.length?i:null};
 let i=Math.max(0,Math.min(P.length-1,a)),j=Math.max(0,Math.min(P.length-1,b));
 const ia=P[i]!=null?i:near(i,-1)??near(i,1),ib=P[j]!=null?j:near(j,1)??near(j,-1);if(ia==null)return null;
 if(ia===ib||ib==null)return P[ia];const t=Math.max(0,Math.min(1,(f-ia)/(ib-ia)));return P[ia]*(1-t)+P[ib]*t}
// ==== hprof:end
function sim(r,di,m,ck,raw){
 const[o,c]=hours(r,di);
 if(m<o||m>=c)return{w:null,s:'Closed'};
 const dn=raw?null:down(r,di);
 if(dn&&m>=dn[0]&&m<dn[1])return{w:null,s:'Reported closed',dn};
 const hp=hpAt(r,m);let w;
 if(hp!=null)w=Math.max(5,hp)*CROWD[ck];else{
 const R=rng(hs(r.id));const ph=R()*6.28;
 const x=(m-o)/(c-o);
 const sh=.3+.7*Math.exp(-(((x-.45)/.3)**2))+.1*Math.exp(-(((x-.88)/.07)**2));
 const ramp=r.pop>=70?1:.4+.6*Math.min(1,(m-o)/40);
 const nz=1+.05*Math.sin(m/53+ph);
 const tail=.5+.5*Math.min(1,(c-m)/45);
 w=r.pop*CROWD[ck]*sh*ramp*nz*tail}
 const ob=raw?null:S.obs&&S.obs[di];
 if(ob&&m>=ob.at)w*=1+(ob.f-1)*Math.max(0,1-(m-ob.at)/120);
 return{w:Math.max(5,Math.round(w/5)*5),s:'Open'};
}
function seed(){
 const I=(t,type,title,ride,done)=>({id:uid(),t,type,title,ride:ride||null,done:!!done});
 const E=(cat,where,amt,t)=>({id:uid(),cat,where,amt,t});
 return{day:2,clock:640,crowd:{},qpark:null,sel:'velo',q:'',sort:'short',mf:false,
  it:{
   1:[I(510,'meal','Breakfast at Dockside food court'),I(560,'ride','Escape from Gringotts','gringotts'),I(620,'ride','Revenge of the Mummy','mummy'),I(720,'meal','Lunch at Leaky Cauldron'),I(840,'ride','Minion Mayhem','minion'),I(1110,'meal','Dinner at CityWalk')],
   2:[I(420,'ride',"Early entry: Hagrid's",'hagrid',1),I(490,'meal','Breakfast at Croissant Moon',null,1),I(540,'ride','Hulk Coaster','hulk',1),I(585,'ride','Spider-Man','spidey',1),I(675,'ride','VelociCoaster','velo'),I(750,'meal','Lunch at Mythos'),I(795,'hop','Walk to Studios via CityWalk (~15 min est.)'),I(870,'ride','Escape from Gringotts','gringotts'),I(960,'ride','Revenge of the Mummy','mummy'),I(1110,'meal','Dinner at Leaky Cauldron')],
   3:[I(480,'ride','Rope drop: Battle at the Ministry','ministry'),I(600,'ride','Mario Kart','mario'),I(1080,'activity','New Year countdown plans')]},
  ex:{
   0:[E('Lunch','Airport',96,690),E('Dinner','Louie’s Italian',168,1140),E('Snacks and drinks','Butterbeer x4',36,1230),E('Breakfast','Hotel food court',58,540)],
   1:[E('Breakfast','Dockside food court',64,500),E('Lunch','Leaky Cauldron',118,735),E('Snacks and drinks','Churros and drinks',42,900),E('Dinner','Bigfire',236,1125),E('Treats and contingency','Chocolate frogs',32,1200)],
   2:[E('Breakfast','Croissant Moon',62,495),E('Snacks and drinks','Butterbeer x2',10,605)]}};
}
let S;
try{S=JSON.parse(localStorage.getItem('fhp-app-1'))}catch(e){S=null}
if(!S||typeof S!=='object'||!S.it)S=seed();
function fill(){if(!S.extra){S.extra={Souvenirs:600,Extras:400};const E=(d,cat,where,amt,t)=>(S.ex[d]||(S.ex[d]=[])).push({id:uid(),cat,where,amt,t});E(1,'Souvenirs','Wands x2 (Diagon Alley)',140,780);E(1,'Extras','Lockers',20,600);E(2,'Extras','Ride photo package',70,560);E(0,'Extras','Taxi from airport',85,720)}
const D={daily:500,alloc:Object.fromEntries(BUDGET),must:{1:['gringotts','mummy','rockit'],2:['velo','hagrid','gringotts','mummy'],3:['ministry','mario','stardust','monsters'],5:['velo','hagrid','fj']},pp:{},obs:{},cmp:null,df:{park:'all',type:'all',meal:'',max:0},set:{cur:false,rate:0.79},crowd:{},ex:{},it:{},q:'',sort:'short',day:0,clock:600,olog:[]};for(const k in D)if(S[k]==null)S[k]=JSON.parse(JSON.stringify(D[k]))}
fill();
applyTrip();

if(navigator.onLine===false)S.offline=true;
const save=()=>{try{localStorage.setItem('fhp-app-1',JSON.stringify(S))}catch(e){}};
const ck=di=>S.crowd[di]||DAYS[di][3];
const ps=di=>S.pp[di]||DAYS[di][2];
function parkAt(di,m){const P=ps(di);if(!P.length)return null;let p=P[0][0];for(const[k,f]of P)if(m>=f)p=k;return p}
const planText=di=>ps(di).map(([p,f],i)=>PARKS[p].short+(i?' from '+fmt(f):'')).join(', then ')||(S.pp[di]&&DAYS[di][2].length?'No park (rest day)':DAYS[di][4]||'No park');
const items=di=>(S.it[di]||(S.it[di]=[])).slice().sort((a,b)=>a.t-b.t);
const spends=di=>(S.ex[di]||(S.ex[di]=[])).slice().sort((a,b)=>b.t-a.t);
const spent=di=>(S.ex[di]||[]).filter(e=>e.cat in S.alloc).reduce((s,e)=>s+e.amt,0);
const syncQ=()=>Object.values(S.ex).flat().forEach(e=>{delete e.q});
const allCats=()=>Object.keys(S.alloc).concat(Object.keys(S.extra));
function best(r,di,from){const[o,c]=hours(r,di);let b=null;for(let m=Math.max(from,o);m<c-30;m+=5){const v=sim(r,di,m,ck(di));if(v.w!=null&&(!b||v.w<b.w))b={m,w:v.w}}return b}
function bestFor(r,di,from){const w=window4(di,r.park);return w?bestIn(r,di,Math.max(from,w[0]),w[1]):best(r,di,from)}
function peak(r,di){const[o,c]=hours(r,di);let b=null;for(let m=o;m<c;m+=5){const v=sim(r,di,m,ck(di));if(v.w!=null&&(!b||v.w>b.w))b={m,w:v.w}}return b}
const pct=(a,b)=>Math.max(0,Math.min(100,a/b*100));
let ro=null;

function viewToday(){
 const di=S.day,m=S.clock,cr=ck(di),p=parkAt(di,m),its=items(di),ob=S.obs[di],w=WX[di];
 const alerts=[];
 if(w&&w.storm&&m<w.storm[1]&&ps(di).length){const hit=its.filter(i=>!i.done&&i.ride&&OUT.has(i.ride)&&i.t>=w.storm[0]-30&&i.t<w.storm[1]);alerts.push(['',`Showers likely ${fmt(w.storm[0])}–${fmt(w.storm[1])}`,`<b>Showers likely ${fmt(w.storm[0])}–${fmt(w.storm[1])} (${w.storm[2]}%).</b> ${hit.length?hit.map(i=>esc(i.title)).join(', ')+(hit.length>1?' are outdoor rides':' is an outdoor ride')+' in that window; Plan my day or Re-plan will move outdoor rides out of it.':'No outdoor rides are planned in that window.'} Outdoor rides close when there is lightning nearby.`])}
 if(ob){Object.entries(ob.rd).filter(([k,x])=>x.closed).forEach(([k])=>alerts.push(['',`${SHORT[k]} reported closed`,`<b>${esc(SHORT[k])} reported closed</b> at ${fmt(ob.at)}. Check the Universal app again around ${fmt(ob.at+45)}.`]));
  alerts.push(['',`Re-planned at ${fmt(ob.at)}`,`<b>Re-planned at ${fmt(ob.at)}.</b> Your typed waits ran ×${ob.f.toFixed(2)} of the estimate; the rest of today is adjusted. <button type="button" class="btn ghost" style="min-height:32px;padding:3px 10px" data-a="clearobs">Clear</button>`])}
 const sp=spent(di),left=S.daily-sp;
 Object.entries(S.alloc).forEach(([c,a])=>{const u=(S.ex[di]||[]).filter(e=>e.cat===c).reduce((s,e)=>s+e.amt,0);if(u>a)alerts.push(['bad',`${c} over budget`,`<b>${esc(c)} over by ${usd(u-a)}</b> today. ${usd(Math.max(0,left))} left for the rest of the day.`])});
 let tot=0;for(let d=0;d<=di;d++)tot+=spent(d);
 const pace=S.daily*(di+1)-tot;
 const nx=its.find(i=>!i.done),up=its.filter(i=>!i.done&&i!==nx).slice(0,3);
 let nxh='<div class="empty">Everything ticked off for today.</div>';
 if(nx){const r=nx.ride&&RID[nx.ride];let extra='';
  if(r){const v=sim(r,di,m,cr),ww=wt(r,di,m),b=bestFor(r,di,m);extra=`<div class="row" style="align-items:flex-end;margin-top:4px"><span class="mute"><span class="pdot" style="background:var(--${r.park})"></span>${esc(r.area)} · ${PARKS[r.park].short}${xpOn(di)!=='none'&&!NOX.has(r.id)?' · Express':''}<br>${b&&b.m>m&&v.w!=null&&b.w<v.w?'Best later: '+fmt(b.m)+', ~'+b.w+' min':b&&v.w!=null?'Won’t get shorter while you’re in '+PARKS[r.park].short:''}</span><span style="text-align:right"><span class="nxw">${v.w!=null?ww+'m':'<span style="font-size:20px">'+esc(v.s)+'</span>'}</span>${v.w!=null?'<br><span class="tag est" title="historic estimate">EST</span>':''}</span></div>`}
  nxh=`<div class="mute">Next up · ${fmt(nx.t)}</div><div class="nxbig">${esc(nx.title)}</div>${extra}<div class="addf"><button type="button" class="btn" data-a="tick" data-id="${nx.id}">Done</button><a class="more" style="align-self:center" href="#planner">Full plan ›</a></div>`}
 const sh=p?RIDES.filter(r=>r.park===p).map(r=>({r,w:wt(r,di,m)})).filter(x=>x.w!=null).sort((a,b)=>a.w-b.w).slice(0,4):[];
 const mx=Math.max(60,...sh.map(x=>x.w));
 const head=`<div class="hd"><div><h1>${DAYS[di][1]}</h1><p>Day ${di+1} of ${DAYS.length}${ps(di).length?'':' · '+esc(planText(di))} · ${CNAME[cr]} crowds · ${wxShort(di)}</p></div><span class="addf" style="margin:0"><button class="btn ghost" type="button" data-a="replan">Re-plan from here</button><button class="btn" type="button" data-a="spend">+ Log spend</button></span></div>`;
 const bad=alerts.some(a=>a[0]==='bad');
 const al=alerts.length?`<div style="margin-bottom:16px"><button type="button" class="alsum" data-a="alx" aria-expanded="${!!S.alx}" style="${bad?'border-color:var(--acc);background:var(--accbg)':''}"><span><b style="${bad?'color:var(--acc)':''}">${alerts.length} alert${alerts.length>1?'s':''}</b> · ${esc(alerts.map(a=>a[1]).join(' · '))}</span><span>${S.alx?'Hide':'Show'}</span></button>${S.alx?`<div class="alerts" style="margin:8px 0 0">${alerts.map(a=>`<div class="alert ${a[0]}"><span>${a[2]}</span></div>`).join('')}</div>`:''}</div>`:'';
 return head+al+ribbon(di,false)+nowBlock(di)+`<div class="today2">
  <div class="card" style="padding:20px 22px">${nxh}
   ${up.length?`<div style="margin-top:16px"><div class="mute" style="font-size:13.5px;margin-bottom:2px">Then</div>${up.map(i=>`<div class="sp"><span><b class="nw">${fmt(i.t)}</b> ${esc(i.title)}</span></div>`).join('')}</div>`:''}</div>
  <div style="display:grid;gap:16px">
   <div class="card"><h2>Shortest now <a class="more" href="#queues" style="font:600 14px Inter,sans-serif">Ride planner ›</a></h2>
    ${sh.length?sh.map(({r,w})=>`<button type="button" class="wl" data-a="go" data-id="${r.id}"><span class="wn">${esc(SHORT[r.id])}</span><span class="wv">${w}m</span><span class="meter"><i style="width:${pct(w,mx)}%;background:var(--${r.park})"></i></span></button>`).join(''):`<div class="empty">${p?'Park is closed at this time.':'Rest day.'}</div>`}</div>
   <div class="card"><h2>Food today <a class="more" href="#budget" style="font:600 14px Inter,sans-serif">Spend ›</a></h2>
    <div class="row"><span class="fig1 ${left<0?'up':''}">${left<0?usd(-left)+' over':usd(left)+' left'}</span><span class="mute nw">of ${usd(S.daily)}</span></div>
    <div class="meter" style="margin-top:8px;height:9px"><i class="${left<0?'over':''}" style="width:${pct(sp,S.daily)}%"></i></div>
    <div class="row mute" style="margin-top:8px;font-size:14px"><span>Trip ${usd(tot)} of ${usd(S.daily*DAYS.length)}</span><span class="nw ${pace<0?'up':'ok'}">${usd(Math.abs(pace))} ${pace<0?'over':'under'} pace</span></div></div>
  </div>
 </div>`;
}

function viewQueuesOld(){
 const di=S.day,m=S.clock,cr=ck(di),ob=S.obs[di];
 const p=S.qpark||parkAt(di,m)||ps(di)[0]?.[0]||'ioa';
 const must=S.must[di]||[];
 let rows=RIDES.filter(r=>r.park===p).map(r=>({r,v:sim(r,di,m,cr),b:bestFor(r,di,m),y:ob&&ob.rd[r.id]}));
 const all=rows.slice();
 const q=S.q.trim().toLowerCase();
 if(q)rows=rows.filter(x=>(x.r.name+' '+x.r.area+' '+SHORT[x.r.id]).toLowerCase().includes(q));
 if(S.mf)rows=rows.filter(x=>must.includes(x.r.id));
 const W=x=>x.v.w==null?1e4:x.v.w;
 rows.sort(S.sort==='short'?(a,b)=>W(a)-W(b):S.sort==='long'?(a,b)=>(b.v.w??-1)-(a.v.w??-1):(a,b)=>a.r.name.localeCompare(b.r.name));
 const open=all.filter(x=>x.v.w!=null);
 const avg=open.length?Math.round(open.reduce((s,x)=>s+x.v.w,0)/open.length):0;
 const sh=open.slice().sort((a,b)=>a.v.w-b.v.w)[0];
 if(!RID[S.sel]||RID[S.sel].park!==p)S.sel=(rows[0]||all[0]).r.id;
 const r=RID[S.sel],v=sim(r,di,m,cr),b=bestFor(r,di,m),pk=peak(r,di),inPlan=items(di).find(i=>i.ride===r.id),y=ob&&ob.rd[r.id];
 const mx=Math.max(60,...open.map(x=>x.v.w));
 return `<div class="hd"><div><h1>Ride planner</h1><p>${PARKS[p].name} · ${DAYS[di][1]} at ${fmt(m)} · typical waits from historic patterns</p></div>
  <div class="seg" role="group" aria-label="Park">${Object.entries(PARKS).map(([k,x])=>`<button type="button" class="${k===p?'on':''}" data-a="qpark" data-p="${k}"><span class="pdot" style="background:var(--${k})"></span>${x.short}</button>`).join('')}</div></div>
 <div class="info" style="margin-bottom:14px"><span><b>Estimates, not live waits.</b> In the park, check the official Universal app, then use Re-plan from here to correct today's plan.</span><button type="button" class="btn" style="min-height:34px;padding:4px 12px" data-a="replan">Re-plan from here</button></div>
 <div class="tool"><input id="q" type="search" placeholder="Search rides or areas" value="${esc(S.q)}" aria-label="Search rides">
  <select id="sort" aria-label="Sort"><option value="short">Shortest first</option><option value="long">Longest first</option><option value="name">A to Z</option></select>
  <label class="nw" style="display:flex;gap:6px;align-items:center"><input id="mf" type="checkbox" ${S.mf?'checked':''} style="width:20px;height:20px"> Must-dos only</label>
  <label class="mute nw" for="crowd">Crowd level</label><select id="crowd">${Object.keys(CROWD).map(k=>`<option value="${k}">${CNAME[k]} ×${CROWD[k]}</option>`).join('')}</select></div>
 <div class="sum"><div><b>${avg?avg+'m':'·'}</b><span>typical wait now</span></div><div><b>${sh?sh.v.w+'m':'·'}</b><span>shortest${sh?': '+esc(SHORT[sh.r.id]):''}</span></div><div><b>${CNAME[cr]}</b><span>crowd level ×${CROWD[cr]}</span></div><div><b>${ob?'×'+ob.f.toFixed(2):'none'}</b><span>${ob?'your correction from '+fmt(ob.at):'waits typed today'}</span></div></div>
 <div class="grid2">
  <div class="card" style="padding:6px 8px"><div class="scroll"><table><thead><tr><th>Ride</th><th class="n">Est. now</th><th class="n">Best later</th><th class="n">You typed</th></tr></thead><tbody>
   ${rows.map(x=>`<tr tabindex="0" data-a="sel" data-id="${x.r.id}" class="${x.r.id===S.sel?'sel':''}"><td><b>${esc(SHORT[x.r.id])}</b>${must.includes(x.r.id)?' <span class="ty">must-do</span>':''}<div class="mute" style="font-size:12.5px">${esc(x.r.area)}</div>${x.v.w!=null?`<div class="meter" style="margin-top:4px;height:4px"><i style="width:${pct(x.v.w,mx)}%"></i></div>`:''}</td><td class="n"><span class="wv">${x.v.w!=null?x.v.w+'m':''}</span>${x.v.w==null?`<span class="st ${x.v.s==='Reported closed'?'c':''}">${esc(x.v.s)}</span>`:''}</td><td class="n">${x.b?fmt(x.b.m)+' <span class="mute">'+x.b.w+'m</span>':'·'}</td><td class="n">${x.y?(x.y.closed?'<span class="tag you">closed</span>':'<span class="tag you">'+x.y.w+'m</span>'):''}</td></tr>`).join('')||'<tr><td colspan="4"><div class="empty">No rides match.</div></td></tr>'}
  </tbody></table></div></div>
  <div class="card"><h2>${esc(r.name)} </h2>
   <div class="mute">${esc(r.area)} · ${PARKS[r.park].short}${r.ee?' · early entry for hotel guests (sample)':''}</div>
   <div class="stats"><div><b>${v.w!=null?v.w+' min':esc(v.s)}</b><span>estimate at ${fmt(m)}</span></div><div><b>${b?fmt(b.m):'·'}</b><span>${b?'best later, ~'+b.w+' min':window4(di,r.park)?'no time left in this park today':'no time left today'}</span></div><div><b>${pk?pk.w+' min':'·'}</b><span>${pk?'typical peak '+fmt(pk.m):'closed'}</span></div><div><b>${y?(y.closed?'Closed':y.w+' min'):'·'}</b><span>${y?'you typed at '+fmt(ob.at):'nothing typed'}</span></div></div>
   <div class="fig"><svg id="ch" role="img" aria-label="Typical wait across the day"></svg></div>
   <p class="mute" style="font-size:13px;margin:0 0 10px">Line: typical wait for ${cr==='extreme'?'an':'a'} ${CNAME[cr].toLowerCase()} day${ob?'. Dashed: before your correction. Dot: the wait you typed':''}. Ride breakdowns aren't predicted; report them in Re-plan.</p>
   <div class="row" style="flex-wrap:wrap;justify-content:flex-start;gap:10px"><button type="button" class="btn ghost" data-a="mtog" data-id="${r.id}">${must.includes(r.id)?'Remove from must-dos':'Add to must-dos'}</button>${b?`<button type="button" class="btn" data-a="addbest" data-id="${r.id}" data-m="${b.m}">Add to plan at ${fmt(b.m)}</button>`:''}<span class="mute">${inPlan?'In this day’s plan at '+fmt(inPlan.t)+'.':'Not in this day’s plan.'}</span></div>
  </div>
 </div>${readingsCard(di)}`;
}
const med=a=>{if(!a.length)return null;const b=a.slice().sort((x,y)=>x-y);return b[Math.floor((b.length-1)/2)]};
function accuracy(L){const rs=L.filter(o=>!o.closed&&o.est&&o.w!=null).map(o=>Math.max(5,o.w)/o.est);return{n:L.length,m:med(rs),k:rs.length}}
function readingsCard(di){
 const all=S.olog||[],L=all.filter(o=>o.d===di).sort((a,b)=>b.at-a.at),T=accuracy(all);
 if(!all.length)return `<div class="card" style="margin-top:16px"><h2>Your readings <small>typed in Re-plan</small></h2><div class="empty">No waits typed yet. Each wait you type in Re-plan from here is kept here, so you can see how close the estimates were.</div></div>`;
 return `<div class="card" style="margin-top:16px"><h2>Your readings <small>${DAYS[di][1]} · ${L.length} typed</small></h2>
  ${L.length?`<div class="scroll"><table><thead><tr><th>Time</th><th>Ride</th><th class="n">You</th><th class="n">Est.</th><th class="n">Ratio</th><th></th></tr></thead><tbody>${L.map(o=>`<tr style="cursor:default"><td class="nw">${fmt(o.at)}</td><td>${esc(SHORT[o.ride]||o.ride)}</td><td class="n">${o.closed?'<span class="tag you">closed</span>':'<span class="tag you">'+o.w+'m</span>'}</td><td class="n mute">${o.est!=null?o.est+'m':'·'}</td><td class="n">${!o.closed&&o.est?'×'+(Math.max(5,o.w)/o.est).toFixed(2):'·'}</td><td><button type="button" class="x" data-a="delobs" data-id="${o.id}" aria-label="Delete reading">✕</button></td></tr>`).join('')}</tbody></table></div>`:'<div class="mute">Nothing typed for this day yet.</div>'}
  <p class="mute" style="font-size:13px;margin:10px 0 0">Whole trip: ${T.n} reading${T.n===1?'':'s'}${T.m!=null?`, typed waits ran <b style="color:var(--ink)">×${T.m.toFixed(2)}</b> of the historic estimate (median of ${T.k})${T.m>1.1?', so the profiles run low':T.m<.9?', so the profiles run high':', so the profiles are close'}`:''}. Kept on this phone and included in Copy my data.</p></div>`;
}

function drawChart(){
 const s=$('#ch');if(!s)return;
 const W=s.clientWidth,H=s.clientHeight;if(!W||!H)return;
 const r=RID[S.sel],di=S.day,cr=ck(di),[o,c]=hours(r,di),ob=S.obs[di];
 const pts=[],raw=[];for(let m=o;m<c;m+=5){pts.push([m,sim(r,di,m,cr).w]);raw.push([m,sim(r,di,m,cr,true).w])}
 const y=ob&&ob.rd[r.id];
 const mxw=Math.max(...pts.map(p=>p[1]||0),...raw.map(p=>p[1]||0),y&&!y.closed?y.w:0,10);const st=mxw>150?60:30;const top=Math.ceil(mxw/st)*st;
 const M={l:40,r:14,t:22,b:26};
 const X=m=>M.l+(m-o)/(c-o)*(W-M.l-M.r),Y=w=>M.t+(1-w/top)*(H-M.t-M.b);
 let g='';
 for(let w=0;w<=top;w+=st)g+=`<line x1="${M.l}" x2="${W-M.r}" y1="${Y(w)}" y2="${Y(w)}" stroke="currentColor" opacity=".12"/><text x="${M.l-6}" y="${Y(w)+4}" text-anchor="end">${w}</text>`;
 const step=W<520?180:120;
 for(let m=Math.ceil(o/60)*60;m<=c;m+=step)g+=`<text x="${X(m)}" y="${H-6}" text-anchor="middle">${fmt(m)}</text>`;
 const dn=down(r,di);
 if(dn)g+=`<rect x="${X(dn[0])}" y="${M.t}" width="${Math.max(0,Math.min(X(c),X(dn[1]))-X(dn[0]))}" height="${H-M.t-M.b}" fill="var(--ambl)" opacity=".25"/><text x="${(X(dn[0])+Math.min(X(c),X(dn[1])))/2}" y="${M.t+14}" text-anchor="middle" class="k">reported closed</text>`;
 const path=(P,f)=>{let d='',pen=false;for(const[m,w]of P){if(w==null||!f(m)){pen=false;continue}d+=(pen?'L':'M')+X(m).toFixed(1)+' '+Y(w).toFixed(1);pen=true}return d};
 let a='',seg=[];const flush=()=>{if(seg.length>1)a+=`M${X(seg[0][0])} ${Y(0)}`+seg.map(p=>`L${X(p[0])} ${Y(p[1])}`).join('')+`L${X(seg[seg.length-1][0])} ${Y(0)}Z`;seg=[]};for(const p of pts){if(p[1]==null)flush();else seg.push(p)}flush();
 g+=`<path d="${a}" fill="var(--sea2)" opacity=".12"/>`;
 if(ob)g+=`<path d="${path(raw,m=>m>=ob.at)}" fill="none" stroke="var(--mute)" stroke-width="2" stroke-dasharray="5 5"/>`;
 g+=`<path d="${path(pts,()=>true)}" fill="none" stroke="var(--sea2)" stroke-width="2.5"/>`;
 const now=S.clock,b=bestFor(r,di,now);
 if(b)g+=`<circle cx="${X(b.m)}" cy="${Y(b.w)}" r="5" fill="var(--bg)" stroke="var(--ink)" stroke-width="2"/><text x="${Math.min(W-M.r-40,Math.max(M.l+40,X(b.m)))}" y="${Y(b.w)-12}" text-anchor="middle" class="k">best ${fmt(b.m)}</text>`;
 if(now>=o&&now<=c)g+=`<line x1="${X(now)}" x2="${X(now)}" y1="${M.t-6}" y2="${H-M.b}" stroke="var(--ink)" stroke-width="2"/><text x="${Math.min(W-M.r-20,Math.max(M.l+20,X(now)))}" y="${M.t-9}" text-anchor="middle" class="k">now</text>`;
 if(y&&!y.closed&&ob.at>=o&&ob.at<=c)g+=`<circle cx="${X(ob.at)}" cy="${Y(y.w)}" r="6" fill="var(--sea2)" stroke="var(--bg)" stroke-width="2"/><text x="${Math.min(W-M.r-40,Math.max(M.l+40,X(ob.at)))}" y="${Math.min(H-M.b-8,Y(y.w)+22)}" text-anchor="middle" class="k">you ${y.w}m</text>`;
 s.innerHTML=g;
}

function viewCalendar(){
 return `<div class="hd"><div><h1>Calendar</h1><p>${DAYS.length} days, ${DAYS[0][1]} to ${DAYS[DAYS.length-1][1]}. Tap a day to open it on Today. Crowd levels are sample estimates and scale the historic wait estimates. Weather is the live Orlando forecast, which reaches about 16 days ahead.</p></div></div>
 <div class="cal">${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d=>`<span class="h">${d}</span>`).join('')}${'<span class="pad" aria-hidden="true"></span>'.repeat((new Date(DAYS[0][0]+'T12:00:00Z').getUTCDay()+6)%7)}
 ${DAYS.map((d,i)=>{const sp=spent(i);return `<button type="button" class="cd ${i===S.day?'on':''}" data-a="calday" data-d="${i}"><span class="row"><b>${d[1].split(' ')[1]}</b><span class="mute">Day ${i+1}</span></span><span class="cr ${ck(i)}">${CNAME[ck(i)]}</span><span class="mute" style="font-size:13px">${WX[i]?WX[i].hi+'°C · '+(WX[i].storm?WX[i].storm[2]+'% showers':(WX[i].code!=null?WMO(WX[i].code).toLowerCase():'dry')):'forecast later'}${xpOn(i)!=='none'?' · Express':''}</span><span>${ps(i).map(x=>'<span class="pdot" style="background:var(--'+x[0]+')"></span>').join('')}${esc(ps(i).map(x=>PARKS[x[0]].short).join(' + ')||(i===DAYS.length-1&&i>0?'Depart':'Rest'))}</span>${ps(i).length?`<span class="mute" style="font-size:13px">${ps(i).map(x=>phTxt(x[0],i)).join(', ')}${ps(i).every(x=>phSrc(x[0],i)==='usual')?' (usual)':''}</span>`:''}<span class="mute" style="font-size:13px">${items(i).length} planned${sp?' · '+usd(sp)+' spent':''}</span></button>`}).join('')}</div>`;
}
const TRAVEL={'ioa-usf':[15,'walk via CityWalk'],'epic-ioa':[25,'resort bus via Dockside'],'epic-usf':[25,'resort bus via Dockside']};
const travel=(a,b)=>TRAVEL[[a,b].sort().join('-')]||[0,''];
function avgWait(p,di,m){let s=0,n=0;for(const r of RIDES){if(r.park!==p||r.pop<45)continue;const v=sim(r,di,m,ck(di));if(v.w!=null){s+=v.w;n++}}return n?s/n:null}
function suggestHop(di,a,b){
 const tv=travel(a,b)[0],end=Math.min(PH(a,di)[1],PH(b,di)[1]);let bestH=null,bestS=-1e9;
 for(let h=600;h<=960;h+=15){let s=0,n=0;for(let m=h+tv;m<end;m+=15){const A=avgWait(a,di,m),B=avgWait(b,di,m);if(A!=null&&B!=null){s+=A-B;n++}}if(n&&s/n>bestS){bestS=s/n;bestH=h}}
 return bestH==null?null:{h:bestH,save:Math.round(bestS)};
}
const BAR0=420,BAR1=1320;
function dayBar(di){
 const P=ps(di);if(!P.length)return '<div class="empty">Rest day: no park planned.</div>';
 const segs=P.map(([p,f],i)=>{const s=Math.max(f,PH(p,di)[0]-60),e=i<P.length-1?P[i+1][1]:PH(p,di)[1];return{p,s,e}});
 let h='',cur=BAR0;
 segs.forEach((g,i)=>{if(i>0){const tv=travel(segs[i-1].p,g.p)[0];h+=`<span class="bseg tv" style="flex:${tv}">${tv}m</span>`;g.s+=tv}if(g.s>cur&&i===0)h+=`<span class="bseg gap" style="flex:${g.s-cur}"></span>`;h+=`<span class="bseg pk-${g.p}" style="flex:${g.e-g.s}">${PARKS[g.p].short} ${fmt(g.s)}–${fmt(g.e)}</span>`;cur=g.e});
 if(cur<BAR1)h+=`<span class="bseg gap" style="flex:${BAR1-cur}"></span>`;// a late close simply runs the bar to the end
 return `<div class="dbar">${h}</div><div class="row mute" style="font-size:13px;margin-top:4px"><span>7:00</span><span>12:00</span><span>17:00</span><span>22:00</span></div>`;
}
function window4(di,p){const P=ps(di);for(let i=0;i<P.length;i++)if(P[i][0]===p){const s=P[i][1]+(i?travel(P[i-1][0],p)[0]:0),e=i<P.length-1?P[i+1][1]:1440;return[s,e]}return null}
function bestIn(r,di,s,e){const[o,c]=hours(r,di);let b=null;for(let m=Math.max(s,o);m<Math.min(e,c)-15;m+=5){const v=sim(r,di,m,ck(di));if(v.w!=null&&(!b||v.w<b.w))b={m,w:v.w}}return b}
const parkOpts=(sel,none)=>(none?`<option value="">${none}</option>`:'')+Object.entries(PARKS).map(([k,x])=>`<option value="${k}" ${k===sel?'selected':''}>${x.name}</option>`).join('');
function viewPlanner(){
 const di=S.day,P=ps(di),a=P[0]?.[0],b=P[1]?.[0];
 const cmp=b||(a?(S.cmp&&S.cmp!==a?S.cmp:(a==='ioa'?'usf':a==='usf'?'ioa':'ioa')):null);
 const sg=a&&cmp?suggestHop(di,a,cmp):null;
 const must=(S.must[di]||[]).map(id=>RID[id]).filter(Boolean);
 const its=items(di),rides=RIDES.filter(r=>P.some(x=>x[0]===r.park));
 const avail=RIDES.filter(r=>P.some(x=>x[0]===r.park)&&!must.includes(r));
 return `<div class="hd"><div><h1>Plan</h1><p>${DAYS[di][1]} · ${esc(planText(di))} · ${its.filter(i=>i.done).length} of ${its.length} done · waits and travel times are estimates</p></div><span class="addf" style="margin:0">${P.length?'<button class="btn" type="button" data-a="t3open">Top 3 plan</button>':''}<button class="btn ghost" type="button" data-a="replan">Re-plan from here</button><button class="btn" type="button" data-a="spend">+ Log spend</button></span></div>
 <div class="card"><h2>Day shape <small>${esc(planText(di))}</small></h2>${dayBar(di)}<div style="margin-top:14px">${wxStrip(di)}</div>${xpOn(di)!=='none'?`<p class="mute" style="margin:10px 0 0"><b style="color:var(--ink)">${XPN[xpOn(di)]}</b> on this day: the planner uses Express waits (about a quarter of standby), except on rides that don't take Express (sample: Hagrid's, Battle at the Ministry).</p>`:''}${S.set.epa!==false?'<p class="mute" style="margin:6px 0 0">Early Park Admission on: early-entry rides open an hour before the park (sample hours).</p>':''}
  <div class="addf" style="align-items:center"><label class="mute nw" for="pp1">Start at</label><select id="pp1" data-f="pp1">${parkOpts(a,'No park (rest day)')}</select>
  ${a?`<label class="mute nw" for="pp2">then hop to</label><select id="pp2" data-f="pp2">${parkOpts(b,'Stay all day')}</select>${b?`<label class="mute nw" for="pph">at</label><input id="pph" data-f="pph" type="time" value="${fmt(P[1][1]).padStart(5,'0')}" step="900">`:''}`:''}</div>
  ${b?`<p class="mute" style="margin:10px 0 0">${PARKS[a].short} to ${PARKS[b].short}: about ${travel(a,b)[0]} min by ${travel(a,b)[1]}</p>`:''}${hoursEd(di)}</div>
 <div class="grid2 g-plan" style="margin-top:16px">
  <div> <div class="card"><h2>Itinerary <small>tick when done · edit a time or use ↑ ↓ to reorder</small></h2>${its.length?its.map((i,k)=>{const r=i.ride&&RID[i.ride];const v=r?sim(r,di,i.t,ck(di)):null;const nx=its[k+1];const d=dur(i,di,nx);const pv=its[k-1];const wkTxt=r&&pv&&pv.ride&&RID[pv.ride]&&RID[pv.ride].park===r.park?' · ~'+walkR(RID[pv.ride],r)+' min walk from '+esc(SHORT[pv.ride]):'';const clash=nx&&!i.done&&!nx.done&&nx.t<i.t+d;
  return `<div class="it2 ${i.done?'done':''}"><button type="button" class="ck" data-a="tick" data-id="${i.id}" aria-label="${i.done?'Mark not done':'Mark done'}">${i.done?'✓':''}</button><input type="time" class="tin" value="${fmt(i.t).padStart(5,'0')}" data-f="itt" data-id="${i.id}" aria-label="Time"><span class="ti"><b>${esc(i.title)}</b><br><span class="mute" style="font-size:13px">${esc(i.type)}${r?` · ${PARKS[r.park].short} · ${v.w!=null?(xpOn(di)!=='none'&&!NOX.has(r.id)?'Express ~'+wt(r,di,i.t)+' min (standby ~'+v.w+')':'est. ~'+v.w+' min wait')+' at '+fmt(i.t)+(OUT.has(r.id)&&rainAt(di,i.t)>=40?' · <span class="up">outdoor ride, '+rainAt(di,i.t)+'% rain</span>':'')+(WET.has(r.id)&&tempAt(di,i.t)<20?' · <span class="up">water ride, '+tempAt(di,i.t)+'°C</span>':''):esc(v.s)+' at '+fmt(i.t)}`:''}${wkTxt}</span>${clash?`<br><span class="up" style="font-size:13px">Likely still busy at ${fmt(nx.t)} (about ${d} min needed). Move ${esc(nx.title)} later?</span>`:''}</span><span class="nw"><button type="button" class="x" data-a="up" data-id="${i.id}" aria-label="Move earlier" ${k?'':'disabled'}>↑</button><button type="button" class="x" data-a="down" data-id="${i.id}" aria-label="Move later" ${nx?'':'disabled'}>↓</button><button type="button" class="x" data-a="deli" data-id="${i.id}" aria-label="Remove">✕</button></span></div>`}).join(''):'<div class="empty">Nothing planned for this day. Add items below, or pick must-dos and press Plan my day.</div>'}
  <form class="addf" id="addf2"><input id="at2" type="time" value="${fmt(Math.min(1435,S.clock+60)).padStart(5,'0')}" aria-label="Time" required>${rides.length?`<select id="ar2" aria-label="Ride"><option value="">Not a ride</option>${rides.map(r=>`<option value="${r.id}">${esc(SHORT[r.id])}</option>`).join('')}</select>`:''}<input id="an2" type="text" maxlength="80" placeholder="Or type a meal or activity" aria-label="What"><select id="ay2" aria-label="Type"><option value="activity">Activity</option><option value="meal">Meal</option><option value="hop">Park hop</option></select><button class="btn" type="submit">Add</button></form>
  <p class="mute" style="font-size:13px;margin:10px 0 0">↑ and ↓ swap an item's time with its neighbour. Clash warnings assume ride wait + 10 min, meals 45 min, hops 25 min.</p></div></div>
  <div style="display:grid;gap:16px;align-content:start">
  <div class="card"><h2>Must-dos <small>${must.length} for this day</small></h2>${must.length?`<div style="display:flex;flex-wrap:wrap;gap:6px">${must.map(r=>`<span class="ty" style="font-size:13.5px;color:var(--ink)"><span class="pdot" style="background:var(--${r.park})"></span>${esc(SHORT[r.id])}</span>`).join('')}</div>`:'<div class="mute">None picked yet.</div>'}
   <div class="addf">${must.length||ps(di).length?'<button type="button" class="btn" data-a="planday">Plan my day</button>':''}<a class="more" style="align-self:center" href="#mustdos">Edit must-dos ›</a></div>${S.flash?`<p class="mute" style="font-size:13.5px;margin:8px 0 0">${esc(S.flash)}</p>`:''}</div>
  <div class="card"><h2>Suggested hop </h2>
   ${!a?'<div class="empty">Pick a park for this day to get a suggestion.</div>':sg&&sg.save>3?`<div style="font:600 21px/1.25 Outfit,sans-serif">Hop to ${PARKS[cmp].short} at ${fmt(sg.h)}</div><p class="mute" style="margin:6px 0 12px">For the rest of the day, headline rides in ${PARKS[cmp].short} average about ${sg.save} min shorter than staying in ${PARKS[a].short}, after ${travel(a,cmp)[0]} min travel.</p><div class="addf" style="margin-top:0"><button type="button" class="btn" data-a="usehop" data-p="${cmp}" data-h="${sg.h}">Use this</button><button type="button" class="btn ghost" data-a="stay">Stay in ${PARKS[a].short}</button>${b?'':`<select data-f="cmp" aria-label="Compare with">${Object.entries(PARKS).filter(([k])=>k!==a).map(([k,x])=>`<option value="${k}" ${k===cmp?'selected':''}>Compare with ${x.short}</option>`).join('')}</select>`}</div>`:`<div style="font:600 21px/1.25 Outfit,sans-serif">Stay in ${PARKS[a].short}</div><p class="mute" style="margin:6px 0 12px">Hopping to ${PARKS[cmp].short} doesn't save meaningful time today.</p>${b?'':`<select data-f="cmp" aria-label="Compare with">${Object.entries(PARKS).filter(([k])=>k!==a).map(([k,x])=>`<option value="${k}" ${k===cmp?'selected':''}>Compare with ${x.short}</option>`).join('')}</select>`}`}
   <div class="fig" style="height:240px"><svg id="pch" role="img" aria-label="Average headline wait by park"></svg></div>
   <p class="mute" style="font-size:13px;margin:0">Typical wait of each park's headline rides, from historic patterns at this day's crowd level. Thick line: where your plan has you.</p></div>
  </div>
 </div>`;
}
function viewMustdos(){
 const di=S.day,P=ps(di),a=P[0]?.[0],b=P[1]?.[0];
 const cmp=b||(a?(S.cmp&&S.cmp!==a?S.cmp:(a==='ioa'?'usf':a==='usf'?'ioa':'ioa')):null);
 const sg=a&&cmp?suggestHop(di,a,cmp):null;
 const must=(S.must[di]||[]).map(id=>RID[id]).filter(Boolean);
 const its=items(di),rides=RIDES.filter(r=>P.some(x=>x[0]===r.park));
 const avail=RIDES.filter(r=>P.some(x=>x[0]===r.park)&&!must.includes(r));
 return `<div class="hd"><div><h1>Must-dos</h1><p>${DAYS[di][1]} · ${esc(planText(di))} · pick rides for each day; the plan updates as you go · waits are historic estimates</p></div></div>
 <div class="grid2 g-must">
  <div class="card"><h2>Must-dos <small>${must.length} rides</small></h2>
   ${must.length?must.map(r=>{const w=window4(di,r.park);const bt=w&&bestIn(r,di,w[0],w[1]);const pl=its.find(i=>i.ride===r.id);return `<div class="sp" style="flex-wrap:wrap"><span><b>${esc(SHORT[r.id])}</b> <span class="mute">· ${PARKS[r.park].short}</span><br><span class="mute" style="font-size:13px">${!w?'Not in a park you visit today':bt?'Best while you’re there: '+fmt(bt.m)+', ~'+bt.w+' min':'Closed while you’re there'}${pl?' · planned '+fmt(pl.t):''}</span></span><span class="nw">${bt&&!pl?`<button type="button" class="btn ghost" style="min-height:34px;padding:4px 10px" data-a="addbest" data-id="${r.id}" data-m="${bt.m}">Plan ${fmt(bt.m)}</button>`:''} <button type="button" class="x" data-a="mustdel" data-id="${r.id}" aria-label="Remove must-do">✕</button></span></div>`}).join(''):'<div class="empty">No must-dos for this day yet.</div>'}
   ${must.length?`<div class="addf"><button type="button" class="btn" data-a="planday">Plan my day</button><span class="mute" style="align-self:center;font-size:13.5px">${S.flash?esc(S.flash):'Puts the must-dos in the order with the least waiting, around meals and hops.'}</span></div>`:''}
   ${avail.length?`<div class="addf"><select data-f="mustadd" aria-label="Add a must-do"><option value="">+ Add a must-do</option>${avail.map(r=>`<option value="${r.id}">${esc(SHORT[r.id])} (${PARKS[r.park].short})</option>`).join('')}</select></div>`:''}</div>
 <div class="card"><h2>Pick must-dos <small>tap to add or remove · the day re-plans automatically</small></h2>
 ${P.length?P.map(([pk])=>`<div class="sec2">${PARKS[pk].name}</div><div class="pick">${RIDES.filter(r=>r.park===pk).sort((a,b)=>b.pop-a.pop).map(r=>{const on=(S.must[di]||[]).includes(r.id);const pw=peak(r,di);return `<button type="button" class="pk ${on?'on':''}" aria-pressed="${on}" data-a="mtog" data-id="${r.id}"><b>${esc(SHORT[r.id])}</b><span>${pw?'typical peak ~'+pw.w+' min':''}</span></button>`}).join('')}</div>`).join(''):'<div class="empty">Pick a park for this day first.</div>'}
 </div>
 </div>`;
}
function drawPlan(){
 const s=$('#pch');if(!s)return;const W=s.clientWidth,H=s.clientHeight;if(!W||!H)return;
 const di=S.day,o=420,c=Math.max(1320,...Object.keys(PARKS).map(p=>PH(p,di)[1])),M={l:36,r:64,t:12,b:24};
 const ser=Object.keys(PARKS).map(p=>{const pts=[];for(let m=o;m<=c;m+=15)pts.push([m,avgWait(p,di,m)]);return{p,pts}});
 const mx=Math.max(30,...ser.flatMap(x=>x.pts.map(p=>p[1]||0)));const st=mx>120?60:30,top=Math.ceil(mx/st)*st;
 const X=m=>M.l+(m-o)/(c-o)*(W-M.l-M.r),Y=w=>M.t+(1-w/top)*(H-M.t-M.b);
 let g='';for(let w=0;w<=top;w+=st)g+=`<line x1="${M.l}" x2="${W-M.r}" y1="${Y(w)}" y2="${Y(w)}" stroke="currentColor" opacity=".12"/><text x="${M.l-6}" y="${Y(w)+4}" text-anchor="end">${w}</text>`;
 for(let m=480;m<=c;m+=(W<520?240:120))g+=`<text x="${X(m)}" y="${H-6}" text-anchor="middle">${fmt(m)}</text>`;
 const col={usf:'var(--usf)',ioa:'var(--ioa)',epic:'var(--epic)'};const labs=[];
 for(const{p,pts}of ser){let d='',pen=false;for(const[m,w]of pts){if(w==null){pen=false;continue}d+=(pen?'L':'M')+X(m).toFixed(1)+' '+Y(w).toFixed(1);pen=true}
  g+=`<path d="${d}" fill="none" stroke="${col[p]}" stroke-width="1.5" opacity=".45"/>`;
  const w=window4(di,p);if(w){let d2='',pn=false;for(const[m,v]of pts){if(v==null||m<w[0]||m>w[1]){pn=false;continue}d2+=(pn?'L':'M')+X(m).toFixed(1)+' '+Y(v).toFixed(1);pn=true}g+=`<path d="${d2}" fill="none" stroke="${col[p]}" stroke-width="4"/>`}
  const last=pts.filter(x=>x[1]!=null).pop();if(last)labs.push({p,x:X(last[0])+6,y:Y(last[1])+4})}
 labs.sort((a,b)=>a.y-b.y);for(let i=1;i<labs.length;i++)if(labs[i].y-labs[i-1].y<15)labs[i].y=labs[i-1].y+15;
 for(const l of labs)g+=`<text x="${l.x}" y="${l.y}" class="k" style="fill:${col[l.p]}">${PARKS[l.p].short}</text>`;
 if(S.clock>=o&&S.clock<=c)g+=`<line x1="${X(S.clock)}" x2="${X(S.clock)}" y1="${M.t}" y2="${H-M.b}" stroke="var(--ink)" stroke-dasharray="3 3" opacity=".6"/>`;
 s.innerHTML=g;
}
function dur(i,di,nx){if(i.type==='ride'&&i.ride){return(wt(RID[i.ride],di,i.t)??0)+RMIN+(nx&&nx.ride&&RID[nx.ride]?walkR(RID[i.ride],RID[nx.ride]):4)}return i.type==='meal'?45:i.type==='hop'?25:30}
const REST=[ // prices checked 6 Dec 2026 (source/build6.py): a = adult main + drink, k = kids' meal + drink
 ['Mythos Restaurant','ioa','The Lost Continent','table','Mediterranean',41,16.5,'u'],
 ['Confisco Grille','ioa','Port of Entry','table','American',29,15.45,'u'],
 ['Three Broomsticks','ioa','Hogsmeade','quick','British',23.79,14.78,'g'],
 ['Thunder Falls Terrace','ioa','Jurassic Park','quick','BBQ',22.79,14.78,'g'],
 ['Croissant Moon Bakery','ioa','Port of Entry','quick','Bakery',16.79,12.79,'e'],
 ['Circus McGurkus Cafe Stoo-pendous','ioa','Seuss Landing','quick','American',20.79,14.78,'g'],
 ['Leaky Cauldron','usf','Diagon Alley','quick','British',24.79,14.78,'u'],
 ['Finnegan’s Bar & Grill','usf','New York','table','Irish',31,14.45,'u'],
 ['Krusty Burger','usf','Springfield','quick','Burgers',19.79,14.78,'g'],
 ['Louie’s Italian','usf','New York','quick','Italian',19.79,14.78,'g'],
 ['Mel’s Drive-In','usf','Hollywood','quick','American',21.79,14.78,'u'],
 ['Lard Lad Donuts','usf','Springfield','quick','Snacks',12.79,12.79,'e'],
 ['The Toadstool Cafe','epic','Super Nintendo World','quick','Mushroom Kingdom',24.79,15.79,'g'],
 ['Mead Hall','epic','Isle of Berk','quick','Viking',25.79,15.79,'g'],
 ['The Burning Blade Tavern','epic','Dark Universe','quick','Pub food',17.79,14.79,'g'],
 ['Pizza Moon','epic','Celestial Park','quick','Pizza',23.79,14.79,'g'],
 ['Atlantic','epic','Celestial Park','table','Seafood',39,16.5,'g'],
 ['Bigfire','cw','CityWalk','table','American grill',35,16.5,'g'],
 ['The Toothsome Chocolate Emporium','cw','CityWalk','table','American',33,15.45,'u'],
 ['Dockside food court','hotel','Dockside Inn & Suites','quick','Food court',18.79,13.79,'e'],
 ['McDonald\'s','out','Kirkman Road','quick','Burgers',11,6,'e','west',1],
 ['Chick-fil-A','out','Kirkman Road','quick','Chicken',11,6.5,'e','west',1],
 ['Wendy\'s','out','Kirkman Road','quick','Burgers',10.5,6,'e','west',1],
 ['Taco Bell','out','Kirkman Road','quick','Tex-Mex',9,6,'e','west',1],
 ['Denny\'s','out','Kirkman Road','table','Diner',18,9,'e','west'],
 ['Five Guys','out','International Drive','quick','Burgers',17,10,'e','east',1],
 ['Chipotle','out','International Drive','quick','Mexican',14,8,'e','east',1],
 ['Starbucks','out','International Drive','quick','Coffee',9,6,'e','east',1],
 ['IHOP','out','International Drive','table','Breakfast',18,9,'e','east'],
 ['Olive Garden','out','International Drive','table','Italian',25,11,'e','east'],
 // Disney Springs (source/build9.py):start
 ['The Boathouse','ds','Disney Springs','table','Seafood & steak',49.79,17.5,'g'],
 ['Chef Art Smith’s Homecomin’','ds','Disney Springs','table','Southern',38.79,16.5,'g'],
 ['Raglan Road Irish Pub','ds','Disney Springs','table','Irish',34.79,15.5,'g'],
 ['T-REX','ds','Disney Springs','table','American',32.79,17,'g'],
 ['Rainforest Cafe','ds','Disney Springs','table','American',32.79,17,'g'],
 ['Paddlefish','ds','Disney Springs','table','Seafood',42.79,17.5,'g'],
 ['Morimoto Asia','ds','Disney Springs','table','Pan-Asian',34.79,17.5,'g'],
 ['Jaleo','ds','Disney Springs','table','Spanish tapas',42.79,17.5,'g'],
 ['Enzo’s Hideaway','ds','Disney Springs','table','Italian',34.79,17.5,'g'],
 ['Earl of Sandwich','ds','Disney Springs','quick','Sandwiches',14.29,11.28,'g'],
 ['Chicken Guy!','ds','Disney Springs','quick','Chicken',17.79,12.28,'g'],
 ['Blaze Pizza','ds','Disney Springs','quick','Pizza',18.29,12.79,'g'],
 ['Gideon’s Bakehouse','ds','Disney Springs','quick','Bakery',11.79,11.79,'g'],
 ['Jock Lindsey’s Hangar Bar','ds','Disney Springs','bar','Bar',37,14.5,'g'],
 ['Wine Bar George','ds','Disney Springs','bar','Wine bar',29,13,'g'],
 ['Dockside Margaritas','ds','Disney Springs','bar','Bar',19,5,'g'],
 ['The Edison','ds','Disney Springs','bar','Gastropub',48,16.5,'g'],
 // Disney Springs:end
].map(([n,park,area,type,cuisine,a,k,src,z,ff])=>({n,park,area,type,cuisine,a,k,pp:a,src,z:z||park,ff:!!ff}));
// Menu pages (source/build8.py, checked 7 Dec 2026). Places without one get a web search for their menu.
const MENU={"Mythos Restaurant": "https://www.universalorlando.com/web/en/us/things-to-do/dining/mythos-restaurant/menu.html", "Confisco Grille": "https://www.universalorlando.com/web/en/us/things-to-do/dining/confisco-grille/menu.html", "Three Broomsticks": "https://www.universalorlando.com/web/en/us/things-to-do/dining/three-broomsticks/menu.html", "Thunder Falls Terrace": "https://www.universalorlando.com/web/en/us/things-to-do/dining/thunder-falls-terrace", "Croissant Moon Bakery": "https://www.universalorlando.com/web/en/us/things-to-do/dining/croissant-moon-bakery/menu.html", "Leaky Cauldron": "https://www.universalorlando.com/web/en/us/things-to-do/dining/leaky-cauldron/menu.html", "Finnegan’s Bar & Grill": "https://www.universalorlando.com/web/en/us/things-to-do/dining/finnegans-bar-grill/menu.html", "Krusty Burger": "https://www.universalorlando.com/web/en/us/things-to-do/dining/krusty-burger/menu.html", "Mel’s Drive-In": "https://www.universalorlando.com/web/en/us/things-to-do/dining/mels-drive-in/menu.html", "The Toadstool Cafe": "https://www.universalorlando.com/web/en/us/things-to-do/dining/toadstool-cafe", "Mead Hall": "https://www.universalorlando.com/web/en/us/things-to-do/dining/mead-hall", "The Burning Blade Tavern": "https://www.universalorlando.com/web/en/us/things-to-do/dining/the-burning-blade-tavern", "Atlantic": "https://www.universalorlando.com/web/en/us/things-to-do/dining/atlantic", "The Toothsome Chocolate Emporium": "https://www.universalorlando.com/web/en/us/things-to-do/dining/toothsome-chocolate-emporium-and-savory-feast-kitchen/menu.html", "McDonald's": "https://www.mcdonalds.com/us/en-us/full-menu.html", "Chick-fil-A": "https://www.chick-fil-a.com/menu", "Wendy's": "https://www.wendys.com/menu", "Taco Bell": "https://www.tacobell.com/food", "Denny's": "https://www.dennys.com/menu", "Five Guys": "https://www.fiveguys.com/menu", "Chipotle": "https://www.chipotle.com/", "Starbucks": "https://www.starbucks.com/menu", "IHOP": "https://www.ihop.com/en/menu", "Olive Garden": "https://www.olivegarden.com/menu", "The Boathouse": "https://disneyworld.disney.go.com/dining/disney-springs/boathouse-restaurant/menus/", "Chef Art Smith’s Homecomin’": "https://disneyworld.disney.go.com/dining/disney-springs/chef-art-smiths-homecomin/menus/", "Raglan Road Irish Pub": "https://disneyworld.disney.go.com/dining/disney-springs/raglan-road-irish-pub-and-restaurant/menus/", "T-REX": "https://disneyworld.disney.go.com/dining/disney-springs/t-rex/menus/", "Paddlefish": "https://disneyworld.disney.go.com/dining/disney-springs/paddlefish/menus/", "Morimoto Asia": "https://disneyworld.disney.go.com/dining/disney-springs/morimoto-asia/menus/", "Jaleo": "https://disneyworld.disney.go.com/dining/disney-springs/jaleo/menus/", "Enzo’s Hideaway": "https://disneyworld.disney.go.com/dining/disney-springs/enzos-hideaway/menus/", "Earl of Sandwich": "https://disneyworld.disney.go.com/dining/disney-springs/earl-of-sandwich/menus/", "Chicken Guy!": "https://disneyworld.disney.go.com/dining/disney-springs/chicken-guy/menus/", "Blaze Pizza": "https://disneyworld.disney.go.com/dining/disney-springs/blaze-pizza/menus/", "Gideon’s Bakehouse": "https://disneyworld.disney.go.com/dining/disney-springs/gideons-bakehouse/menus/", "Jock Lindsey’s Hangar Bar": "https://disneyworld.disney.go.com/dining/disney-springs/jock-lindseys-hangar-bar/menus/", "Wine Bar George": "https://disneyworld.disney.go.com/dining/disney-springs/wine-bar-george/menus/"};
const menuUrl=r=>MENU[r.n]||'https://www.google.com/search?q='+encodeURIComponent(r.n+(r.park==='out'?'':r.park==='ds'?' Disney Springs':r.park==='hotel'?' Universal Endless Summer Dockside Inn':' Universal Orlando')+' menu');
const ZONES={usf:{x:120,y:110,w:260,h:220,l:'Universal Studios Florida'},ioa:{x:530,y:90,w:260,h:240,l:'Islands of Adventure'},cw:{x:395,y:190,w:120,h:130,l:'CityWalk'},hotel:{x:370,y:390,w:200,h:90,l:'Endless Summer hotels'},epic:{x:560,y:560,w:270,h:120,l:'Epic Universe (separate site)'},ds:{x:2500,y:1300,w:270,h:200,l:'Disney Springs (about 25 min drive)'},west:{x:15,y:90,w:85,h:440,l:'Kirkman Rd'},east:{x:850,y:280,w:135,h:380,l:'Intl Drive'}};
const DRIVEZ=['epic','west','east','ds'];
Object.keys(ZONES).forEach(k=>{const z=ZONES[k],rs=REST.filter(r=>r.z===k),cols=Math.max(1,Math.floor((z.w-20)/44)),rows=Math.ceil(rs.length/cols),gy=Math.min(60,(z.h-60)/Math.max(1,rows));rs.forEach((r,i)=>{const R=rng(hs('xy'+r.n));r.x=Math.round(z.x+(z.w-(cols-1)*44)/2+(i%cols)*44+(R()-.5)*8);r.y=Math.round(z.y+56+Math.floor(i/cols)*gy+(R()-.5)*8)})});
REST.forEach(r=>{const R=rng(hs('rt'+r.n));r.g=Math.round((3.9+R()*.8)*10)/10;r.gn=Math.round(600+R()*8400);r.ta=Math.round((3.5+R()*1.0)*2)/2;r.tan=Math.round(150+R()*3800)});
const bub=v=>'<span class="bub" aria-hidden="true">'+[1,2,3,4,5].map(i=>`<i class="${v>=i?'f':v>=i-.5?'h':''}"></i>`).join('')+'</span>';
const PLACE={usf:'Studios',ioa:'Islands',epic:'Epic',cw:'CityWalk',hotel:'Hotel',out:'Outside',ds:'Disney Springs'};
const TAX=.065,TIP=.2;
const SRCT={u:'Universal menu prices, Dec 2026',g:'menu prices from 2026 guides',e:'price estimate'};
const allIn=r=>Math.round((2*r.a+2*r.k)*(1+TAX+(r.type!=='quick'?TIP:0)));
// Near me (source/build10.py): approximate coordinates and the phone's GPS. Location stays on the phone.
const LL={"Mythos Restaurant":[28.4733,-81.4724],"Confisco Grille":[28.4722,-81.4691],"Three Broomsticks":[28.4727,-81.4741],"Thunder Falls Terrace":[28.4706,-81.4737],"Croissant Moon Bakery":[28.4725,-81.4686],"Circus McGurkus Cafe Stoo-pendous":[28.4737,-81.47],"Leaky Cauldron":[28.48,-81.47],"Finnegan’s Bar & Grill":[28.4779,-81.468],"Krusty Burger":[28.4762,-81.4708],"Louie’s Italian":[28.4783,-81.4686],"Mel’s Drive-In":[28.4746,-81.4677],"Lard Lad Donuts":[28.476,-81.4711],"The Toadstool Cafe":[28.4321,-81.4476],"Mead Hall":[28.4281,-81.447],"The Burning Blade Tavern":[28.4321,-81.4431],"Pizza Moon":[28.4305,-81.4455],"Atlantic":[28.4296,-81.4441],"Bigfire":[28.4731,-81.4672],"The Toothsome Chocolate Emporium":[28.4735,-81.4664],"Dockside food court":[28.4571,-81.4686],"McDonald's":[28.4836,-81.4596],"Chick-fil-A":[28.4866,-81.4581],"Wendy's":[28.4881,-81.4578],"Taco Bell":[28.4851,-81.4588],"Denny's":[28.4821,-81.46],"Five Guys":[28.4505,-81.4705],"Chipotle":[28.4495,-81.4715],"Starbucks":[28.452,-81.4696],"IHOP":[28.456,-81.4661],"Olive Garden":[28.448,-81.472],"The Boathouse":[28.3705,-81.5184],"Chef Art Smith’s Homecomin’":[28.3711,-81.5179],"Raglan Road Irish Pub":[28.3712,-81.5195],"T-REX":[28.3725,-81.515],"Rainforest Cafe":[28.3727,-81.516],"Paddlefish":[28.3703,-81.5201],"Morimoto Asia":[28.37,-81.5206],"Jaleo":[28.3695,-81.5213],"Enzo’s Hideaway":[28.3709,-81.5199],"Earl of Sandwich":[28.372,-81.5155],"Chicken Guy!":[28.3699,-81.5186],"Blaze Pizza":[28.3685,-81.524],"Gideon’s Bakehouse":[28.3701,-81.5183],"Jock Lindsey’s Hangar Bar":[28.3707,-81.5192],"Wine Bar George":[28.3713,-81.5188],"Dockside Margaritas":[28.3725,-81.5145],"The Edison":[28.3708,-81.519]};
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
function origin(){const di=S.day,m=S.clock;const mode=S.df.from||'now';
 if(mode==='gps'&&gpsState().k==='ok')return{gps:true,l:'you (GPS)'};
 if(mode==='next'){const nx=items(di).find(i=>!i.done&&i.t>=m&&i.ride);if(nx){const r=RID[nx.ride];const z=ZONES[r.park];return{z:r.park,x:z.x+z.w/2,y:z.y+z.h/2,l:'next stop: '+SHORT[r.id]+' at '+fmt(nx.t)}}}
 const p=parkAt(di,m);if(p&&m>=PH(p,di)[0]-60&&m<PH(p,di)[1]+60){const z=ZONES[p];return{z:p,x:z.x+z.w/2,y:z.y+z.h/2,l:'you, in '+PARKS[p].short+' (demo position)'}}
 const z=ZONES.hotel;return{z:'hotel',x:z.x+z.w/2,y:z.y+z.h/2,l:'you, at the hotel (demo position)'}}
// No walking path from Dockside: hotel to CityWalk, the parks or Epic is the free resort bus (wait + ride + walk to the gate).
const BUSZ={cw:25,usf:35,ioa:35,epic:25};
function trav(r,o){if((o.z==='hotel')!==(r.z==='hotel')){const x=o.z==='hotel'?r.z:o.z;if(BUSZ[x])return{m:BUSZ[x],mode:'bus'}}const d=Math.hypot(r.x-o.x,r.y-o.y)*3;const drive=r.z!==o.z&&(DRIVEZ.includes(r.z)||DRIVEZ.includes(o.z));return drive?{m:Math.round(6+d/350+(['usf','ioa','epic'].includes(o.z)?15:0)),mode:'drive'}:{m:Math.max(2,Math.round(d/75)),mode:'walk'}}
const inScope=(r,v)=>v==='all'||v===r.park||(v==='inpark'&&['usf','ioa','epic'].includes(r.park))||(v==='ff'&&r.ff);
function mealNow(){const m=S.clock;return m<630?'Breakfast':m<960?'Lunch':'Dinner'}
const PINC={usf:'var(--usf)',ioa:'var(--ioa)',epic:'var(--epic)',cw:'var(--cw)',hotel:'var(--hotel)',out:'var(--out)'};
function viewDining(){
 const di=S.day,f=S.df,meal=f.meal||mealNow();
 const al=S.alloc[meal]||0,used=(S.ex[di]||[]).filter(e=>e.cat===meal).reduce((s,e)=>s+e.amt,0),left=al-used;
 if(f.from==='gps')setTimeout(()=>geoGet(),0);
 const gs=f.from==='gps'?gpsState():null;
 const o=origin();
 let list=REST.filter(r=>inScope(r,f.park||'all')&&(f.type==='all'||r.type===f.type)&&(!f.max||r.pp<=f.max));
 if(meal==='Breakfast')list=list.filter(r=>r.type==='quick'||r.cuisine==='Breakfast'||r.cuisine==='Diner');else list=list.filter(r=>r.cuisine!=='Snacks'&&r.cuisine!=='Bakery'&&r.cuisine!=='Breakfast');
 list.forEach(r=>{r.tv=o.gps&&r.lat?gpsTrav(r,GEO.p):trav(r,o)});
 const so=f.sort||'near';
 list.sort(so==='google'?(a,b)=>b.g-a.g||b.gn-a.gn:so==='ta'?(a,b)=>b.ta-a.ta||b.tan-a.tan:so==='near'?(a,b)=>a.tv.m+(a.tv.mode!=='walk'?5:0)-(b.tv.m+(b.tv.mode!=='walk'?5:0)):(a,b)=>allIn(a)-allIn(b));
 const tvTxt=r=>`<span class="nw">${r.tv.m} min ${r.tv.mode}${r.tv.d!=null?' · '+miles(r.tv.d):''}</span>`;
 const where=r=>r.park==='ds'?'Disney Springs':r.park==='out'?esc(r.area)+(r.ff?' · fast food':''):esc(PLACE[r.park])+' · '+esc(r.area);
 const tools=`<div class="tool">
  <div class="seg" role="group" aria-label="Meal">${['Breakfast','Lunch','Dinner'].map(x=>`<button type="button" class="${x===meal?'on':''}" data-a="dmeal" data-m="${x}">${x}</button>`).join('')}</div>
  <select data-f="dfpark" aria-label="Where">${[['all','Everywhere'],['inpark','In the parks'],['usf','Studios'],['ioa','Islands'],['epic','Epic'],['cw','CityWalk'],['hotel','Hotel'],['out','Outside the parks'],['ds','Disney Springs'],['ff','Fast food chains']].map(([k,v])=>`<option value="${k}" ${(f.park||'all')===k?'selected':''}>${v}</option>`).join('')}</select>
  <select data-f="dftype" aria-label="Service"><option value="all">All places</option><option value="quick" ${f.type==='quick'?'selected':''}>Quick service</option><option value="table" ${f.type==='table'?'selected':''}>Table service</option><option value="bar" ${f.type==='bar'?'selected':''}>Bars</option></select>
  <select data-f="dfmax" aria-label="Price"><option value="0">Any price</option>${[10,15,20,25,30,40].map(v=>`<option value="${v}" ${f.max===v?'selected':''}>Up to $${v} adult meal</option>`).join('')}</select>
  <select data-f="dfsort" aria-label="Sort"><option value="near" ${so==='near'?'selected':''}>Nearest first</option><option value="price" ${so==='price'?'selected':''}>Cheapest first</option><option value="google" ${so==='google'?'selected':''}>Best Google rating</option><option value="ta" ${so==='ta'?'selected':''}>Best Tripadvisor rating</option></select>
  <select data-f="dffrom" aria-label="Distances from"><option value="gps" ${f.from==='gps'?'selected':''}>Near me (GPS)</option><option value="now" ${(f.from||'now')==='now'?'selected':''}>From my plan</option><option value="next" ${f.from==='next'?'selected':''}>From my next ride</option></select></div>`+(gs?gpsNote(gs):'');
 const head=`<div class="hd"><div><h1>Eat</h1><p>${DAYS[di][1]} · ${left<0?`${meal}: <b>${usd(-left)} over</b> the ${usd(al)} budget`:`${meal} budget left: <b>${usd(left)}</b> of ${usd(al)}`}${S.set.cur?' '+gbp(Math.abs(left)):''} · distances from ${esc(o.l)}</p></div></div>`;
 const rate=r=>`<div class="rate"><span title="Google rating (sample)"><span class="mute">Google</span> <b>${r.g.toFixed(1)}</b> <span class="stars">★</span> <span class="mute">(${r.gn.toLocaleString('en-US')})</span></span><span title="Tripadvisor rating (sample)"><span class="mute">Tripadvisor</span> <b>${r.ta.toFixed(1)}</b> ${bub(r.ta)} <span class="mute">(${r.tan.toLocaleString('en-US')})</span></span></div>`;
 const btns=r=>`<button type="button" class="btn ghost" data-a="dplan" data-n="${REST.indexOf(r)}" data-m="${meal}">Add to plan</button><button type="button" class="btn ghost" data-a="dspend" data-n="${REST.indexOf(r)}" data-m="${meal}">Log spend</button><a class="btn ghost" style="text-decoration:none;display:inline-grid;place-items:center" href="https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(r.n+(r.park==='ds'?', Disney Springs, Lake Buena Vista':r.park==='epic'?', Epic Universe':['usf','ioa','cw'].includes(r.park)?', Universal Orlando Resort':r.park==='out'?', '+r.area:'')+', Orlando, FL')}&travelmode=${r.tv&&r.tv.mode==='drive'?'driving':r.tv&&r.tv.mode==='bus'?'transit':'walking'}" target="_blank" rel="noopener" aria-label="Directions to ${esc(r.n)} in Google Maps">Directions ↗</a><a class="btn ghost" style="text-decoration:none;display:inline-grid;place-items:center" href="${menuUrl(r)}" target="_blank" rel="noopener" aria-label="${esc(r.n)} menu">Menu ↗</a>`;
 const foot=`<p class="mute" style="font-size:13px">${o.gps?'Near me uses your phone’s location (only on this phone, never sent anywhere) and approximate positions for each place: walks are for places within about 2 km, drives beyond that.':'Nearest first, from '+esc(o.l)+'.'} Times are rough: between the hotel and CityWalk or the parks it’s the free resort bus (no walking path from Dockside), including about 10 minutes’ wait. Drive times from inside a park include about 15 minutes to get out to the car or bus. Directions opens Google Maps. Prices are from current menus (see each card); ratings are samples.</p>`;
 return head+tools+`<div class="rgrid">${list.map(r=>{const a=allIn(r),fit=a<=left;return `<div class="card rc"><div class="row"><b style="font:600 17px/1.2 Outfit,sans-serif">${esc(r.n)}</b><span class="ty nw">${r.type==='table'?'Table':r.type==='bar'?'Bar':'Quick'}</span></div><div class="mute" style="font-size:13.5px">${where(r)} · ${esc(r.cuisine)} · ${tvTxt(r)}</div>
  ${rate(r)}
  <div class="row" style="margin-top:10px;align-items:flex-end"><span><span class="mute" style="font-size:13px">~${usd(r.a)} adult · ~${usd(r.k)} child${r.type==='bar'?' (adult price includes a cocktail)':', with drink'}</span><br><b class="fig2">≈ ${usd(a)}</b> <span class="mute" style="font-size:13px">all-in</span></span><span class="nw ${fit?'ok':'up'}" style="font-size:14px;font-weight:600">${fit?'Fits '+meal.toLowerCase():'Over by '+usd(a-left)}</span></div>
  <div class="mute" style="font-size:12.5px">2 adults + 2 kids, incl. ${Math.round(TAX*1000)/10}% tax${r.type==='table'?' + 20% tip · book ahead':r.type==='bar'?' + 20% tip':''} · ${SRCT[r.src]}</div>
  <div class="addf" style="margin-top:10px">${btns(r)}</div></div>`}).join('')||'<div class="empty">No places match these filters.</div>'}</div>`+foot;
}
const gbp=n=>`<span class="mute nw">≈ £${Math.round(n*S.set.rate).toLocaleString('en-GB')}</span>`;
function viewBudget(){
 const di=S.day,D=S.daily;
 const tots=DAYS.map((_,i)=>spent(i));let tot=0;for(let i=0;i<=di;i++)tot+=tots[i];
 const past=tots.slice(0,di).reduce((a,b)=>a+b,0);const avg=di?past/di:tots[di];
 const proj=Math.round(past+Math.max(tots[di],avg)+avg*(DAYS.length-1-di)),mx=Math.max(D*1.25,...tots);
 const asum=Object.values(S.alloc).reduce((s,v)=>s+v,0);
 return `<div class="hd"><div><h1>Spend</h1><p>${usd(D)} a day · ${usd(D*DAYS.length)} for ${DAYS.length} days · up to ${DAYS[di][1]}</p></div><button class="btn acc" type="button" data-a="spend">+ Log spend</button></div>
 <div class="sum"><div><b>${usd(tot)}</b><span>spent so far ${S.set.cur?gbp(tot):''}</span></div><div><b>${usd(D*DAYS.length-tot)}</b><span>left for the trip</span></div><div><b>${usd(avg)}</b><span>average per full day</span></div><div><b class="${proj>D*DAYS.length?'up':''}">${usd(proj)}</b><span>projected trip total</span></div></div>
 <div class="card" style="margin-bottom:16px"><h2>Whole trip <small>food, souvenirs and extras · £ at ${S.set.rate} per $1 (sample rate)</small></h2>${(()=>{const all=Object.values(S.ex).flat();const sum=c=>all.filter(e=>e.cat===c).reduce((s,e)=>s+e.amt,0);const food=all.filter(e=>e.cat in S.alloc).reduce((s,e)=>s+e.amt,0);const rows=[['Food',food,D*DAYS.length,null]].concat(Object.entries(S.extra).map(([c,b])=>[c,sum(c),b,c]));const tS=rows.reduce((s,r)=>s+r[1],0),tB=rows.reduce((s,r)=>s+r[2],0);const g=n=>'£'+Math.round(n*S.set.rate).toLocaleString('en-GB');
 return `<div class="scroll"><table class="trip"><thead><tr><th>Category</th><th class="n">Spent $</th><th class="n">Spent £</th><th class="n">Budget $</th><th class="n">Budget £</th><th class="n">Left $</th><th style="width:28%"></th></tr></thead><tbody>${rows.map(([c,sp,b,k])=>`<tr style="cursor:default"><td><b>${esc(c)}</b>${c==='Extras'?'<div class="mute" style="font-size:12.5px">lockers, photos, taxis, parking</div>':''}</td><td class="n">${usd(sp)}</td><td class="n mute">${g(sp)}</td><td class="n">${k?`<input class="amt" type="number" min="0" step="50" value="${b}" data-f="xb" data-c="${esc(k)}" aria-label="${esc(c)} trip budget">`:usd(b)}</td><td class="n mute">${g(b)}</td><td class="n ${sp>b?'up':''}">${usd(b-sp)}</td><td><div class="meter"><i class="${sp>b?'over':''}" style="width:${pct(sp,b)}%"></i></div></td></tr>`).join('')}<tr style="cursor:default"><td><b>Total</b></td><td class="n"><b>${usd(tS)}</b></td><td class="n"><b>${g(tS)}</b></td><td class="n">${usd(tB)}</td><td class="n mute">${g(tB)}</td><td class="n"><b>${usd(tB-tS)}</b></td><td></td></tr></tbody></table></div>`})()}
  <p class="mute" style="font-size:13px;margin:8px 0 0">Log souvenirs and extras with + Log spend; they count here but not against the $${D} daily food allowance. Card fees and the real exchange rate will differ.</p></div>
 <div class="card"><h2>Spend by day <small>line = ${usd(D)} allowance · tap a day</small></h2>
  <div class="dbars">${tots.map((v,i)=>`<button type="button" class="db ${i===di?'on':''}" data-a="bday" data-d="${i}" aria-label="${DAYS[i][1]}: ${usd(v)}"><span class="dv nw">${v?usd(v):''}</span><span class="dcol"><i class="${v>D?'over':''} ${i>di?'fut':''}" style="height:${v/mx*100}%"></i><span class="lim" style="bottom:${D/mx*100}%"></span></span><span class="dl">${DAYS[i][1].split(' ')[1]}</span></button>`).join('')}</div></div>
 <div class="grid2" style="margin-top:16px">
  <div class="card"><h2>${DAYS[di][1]} spends <small>${usd(spent(di))} of ${usd(D)}</small></h2>
   ${(S.ex[di]||[]).length?`<div class="scroll"><table class="spt"><thead><tr><th>Time</th><th>Where</th><th>Category</th><th class="n">Amount</th><th></th></tr></thead><tbody>${spends(di).map(e=>`<tr style="cursor:default"><td class="nw">${fmt(e.t)}</td><td>${esc(e.where||'·')}</td><td><select data-f="exc" data-id="${e.id}" aria-label="Category">${allCats().map(c=>`<option ${c===e.cat?'selected':''}>${esc(c)}</option>`).join('')}</select></td><td class="n"><input class="amt" type="number" min="0" step="0.01" value="${e.amt}" data-f="exa" data-id="${e.id}" aria-label="Amount"></td><td><button type="button" class="x" data-a="delx" data-id="${e.id}" aria-label="Delete">✕</button></td></tr>`).join('')}</tbody></table></div>`:'<div class="empty">No spends logged for this day.</div>'}</div>
  <div class="card"><h2>Daily split <small class="${asum!==D?'up':''}">${usd(asum)} of ${usd(D)} allocated</small></h2>
   ${Object.entries(S.alloc).map(([c,a])=>{const used=(S.ex[di]||[]).filter(e=>e.cat===c).reduce((s,e)=>s+e.amt,0);let ttot=0;for(let i=0;i<=di;i++)ttot+=(S.ex[i]||[]).filter(e=>e.cat===c).reduce((s,e)=>s+e.amt,0);return `<div class="alr"><span>${esc(c)}<br><span class="mute" style="font-size:12.5px">today ${usd(used)} · trip ${usd(ttot)} of ${usd(a*(di+1))}</span></span><input class="amt" type="number" min="0" step="5" value="${a}" data-f="al" data-c="${esc(c)}" aria-label="${esc(c)} daily allocation"></div>`}).join('')}
   <div class="alr" style="border-top:2px solid var(--ink)"><b>Daily allowance</b><input class="amt" type="number" min="50" step="25" value="${D}" data-f="daily" aria-label="Daily allowance"></div>
   ${asum!==D?`<p class="up" style="font-size:13px;margin:8px 0 0">The split adds up to ${usd(asum)}, ${asum>D?'more':'less'} than the ${usd(D)} allowance.</p>`:''}</div>
 </div>`;
}
function viewSettings(){
 const st=S.set;
 return `<div class="hd"><div><h1>Settings</h1><p>Trip details, queue data, alerts and currency. Changes apply across the app.</p></div></div>
 <div class="grid2">
  <div class="card"><h2>Trip</h2>
   ${tripCard()}
   <div class="sp"><span>Hotel</span><span>Endless Summer – Dockside Inn & Suites</span></div>
   <div class="sp"><span>Ticket</span><span>Three Park, park-to-park, 14 days</span></div>
   <div class="sp"><span>Travellers</span><span>2 adults, children 13 and 10</span></div>
   <div class="sp"><span>Food budget</span><span>${usd(S.daily)} a day · edit on <a href="#budget">Spend</a></span></div>
   <h2 style="margin-top:18px">Wait estimates</h2>
   <div class="sp"><span>Source</span><span>Logged queues, powered by <a href="https://queue-times.com/" target="_blank" rel="noopener">Queue-Times.com</a></span></div>
   <div class="sp"><span>Profile version</span><span>2026-12-01 · 29 rides logged over 6 days, 1 hand estimate, others sample · 15-minute slots</span></div>
   <div class="sp"><span>Crowd scaling</span><span>Quiet ×0.62 · Moderate ×1 · Busy ×1.38 · Extreme ×1.78</span></div>
   <div class="sp"><span>Live waits</span><span>Use the official Universal Orlando app, then Re-plan from here</span></div>
   <div class="sp"><span>Your readings</span><span>${(()=>{const T=accuracy(S.olog||[]);return T.n?T.n+' typed'+(T.m!=null?' · ran ×'+T.m.toFixed(2)+' of estimates':''):'None typed yet'})()} · <a href="#queues">see Ride planner</a></span></div>
   <h2 style="margin-top:18px">Park extras</h2>
   <div class="alr"><label for="epa">Early Park Admission (hotel guest benefit; check which park each day)</label><input id="epa" type="checkbox" data-f="epa" ${st.epa!==false?'checked':''} style="width:22px;height:22px;flex:none"></div>
   <div class="alr"><label for="wx">Weather-aware plans: keep outdoor rides out of likely showers, water rides off cool days</label><input id="wx" type="checkbox" data-f="wx" ${st.wx!==false?'checked':''} style="width:22px;height:22px;flex:none"></div>
   <p class="mute" style="font-size:13px;margin:6px 0 0">Express Pass is set per day on the right. Endless Summer hotels don't include free Express, so it's bought per day. Which rides accept it here is sample data; check Universal's list.</p>
   <h2 style="margin-top:18px">Offline</h2>
   <div class="sp"><span>Saved on this device</span><span>${st.saveall?'All '+DAYS.length+' days':DAYS[S.day][1]+(S.day<DAYS.length-1?' and '+DAYS[S.day+1][1]:'')}</span></div>
   <div class="sp"><span>Also saved</span><span>Wait profiles, restaurants, budget · about ${st.saveall?'310':'190'} KB</span></div>
   <div class="sp"><span>Needs signal</span><span>Map tiles, live ratings, syncing with family</span></div>
   <div class="alr"><label for="saveall">Save all ${DAYS.length} days, not just today and tomorrow</label><input id="saveall" type="checkbox" data-f="saveall" ${st.saveall?'checked':''} style="width:22px;height:22px;flex:none"></div>
   <div class="alr"><label for="offt">Try offline mode (prototype)</label><input id="offt" type="checkbox" data-f="offline" ${S.offline?'checked':''} style="width:22px;height:22px;flex:none"></div>
   <h2 style="margin-top:18px">Currency</h2>
   <div class="alr"><label for="cur">Show pounds next to dollars</label><input id="cur" type="checkbox" data-f="cur" ${st.cur?'checked':''} style="width:22px;height:22px"></div>
   <div class="alr"><label for="rate">Rate used, £ per $1 (sample)</label><input id="rate" class="amt" type="number" min="0.1" max="2" step="0.01" value="${st.rate}" data-f="rate"></div></div>
  <div class="card"><h2>Each day <small>crowd level and Express Pass</small></h2>
   ${DAYS.map((d,i)=>`<div class="alr dayr"><span>${d[1]} <span class="mute">· ${esc(ps(i).map(x=>PARKS[x[0]].short).join(' + ')||'no park')}</span></span><select data-f="cd" data-d="${i}" aria-label="Crowd for ${d[1]}">${Object.keys(CROWD).map(k=>`<option value="${k}" ${ck(i)===k?'selected':''}>${CNAME[k]} ×${CROWD[k]}</option>`).join('')}</select><select data-f="xpd" data-d="${i}" aria-label="Express Pass for ${d[1]}">${Object.entries(XPN).map(([k,l])=>`<option value="${k}" ${xpOn(i)===k?'selected':''}>${l}</option>`).join('')}</select></div>`).join('')}
   <div class="addf"><button type="button" class="btn ghost" data-a="reset">Reset all demo data</button></div></div>
 </div>`;
}

const RMIN=6;
// Approximate ride positions in metres from each park's main entrance (x east, y north). Rough layout, not survey data.
const RPOS={hagrid:[-230,560],fj:[-180,470],hippo:[-200,520],velo:[60,620],jpra:[220,560],kong:[310,470],barges:[340,380],ripsaw:[330,320],hulk:[260,170],spidey:[230,120],doom:[290,210],cat:[-150,120],
 gringotts:[-300,650],hwexp:[-230,590],mummy:[-280,280],ff:[-320,430],rockit:[-60,120],trans:[-140,110],minion:[90,130],villain:[120,160],mib:[60,650],simpsons:[160,560],
 ministry:[350,820],mario:[-480,320],minecart:[-420,380],yoshi:[-450,260],stardust:[110,450],carousel:[0,300],monsters:[-360,760],werewolf:[-300,820],hiccup:[500,340],rally:[540,400]};
const ENTRANCE=[0,0];
const rpos=r=>RPOS[r.id]||ENTRANCE;
// Walking minutes between two spots: paths run about a third longer than a straight line; family pace in crowds about 65 m a minute; 2 minutes to get out of one ride and into the next queue.
const walkMin=(a,b)=>{if(!a||!b)return 0;const d=Math.hypot(a[0]-b[0],a[1]-b[1]);return d<1?0:Math.max(3,Math.round(2+d*1.35/65))};
const walkR=(a,b)=>a.park!==b.park?0:a.area===b.area?Math.min(4,walkMin(rpos(a),rpos(b))||3):walkMin(rpos(a),rpos(b));
function lastPos(di,p){const d=items(di).filter(i=>i.done&&i.ride&&RID[i.ride]&&RID[i.ride].park===p).sort((a,b)=>b.t-a.t)[0];return d?rpos(RID[d.ride]):null}
function fixedOf(di){return items(di).filter(i=>!i.done&&!i.ride).map(i=>({s:i.t,e:i.t+(i.type==='meal'?45:i.type==='hop'?25:30)}))}
function evalOrder(order,di,start,end,fx,from){
 let t=start,tot=0,late=0,pen=0,walk=0,prev=from||null;const out=[];
 for(const r of order){
  const wk=prev?walkMin(prev,rpos(r)):0;walk+=wk;t+=wk;prev=rpos(r);
  for(let g=0;g<12;g++){const[o]=hours(r,di);if(t<o)t=o;const w0=wt(r,di,t);const w=w0==null?90:w0;const d=w+RMIN;const f=fx.find(f=>t<f.e&&t+d>f.s);if(f){t=f.e;continue}tot+=w;pen+=wxPen(r,di,t);out.push({r,t,w,wk});t+=d;break}
  if(t>end)late+=t-end;
 }
 return{tot,walk,score:tot+walk+late*5+pen,out};
}
function perms(a){if(a.length<=1)return[a];const res=[];a.forEach((x,i)=>{for(const p of perms(a.slice(0,i).concat(a.slice(i+1))))res.push([x,...p])});return res}
function bestOrder(rs,di,start,end,fx,from){
 if(!rs.length)return{out:[],tot:0,walk:0,score:0};
 if(rs.length<=8){let b=null;for(const p of perms(rs)){const e=evalOrder(p,di,start,end,fx,from);if(!b||e.score<b.score)b=e}return b}
 const left=rs.slice(),order=[];let t=start,pos=from||null;
 while(left.length){let bi=0,bs=1e9;left.forEach((r,i)=>{const wk=pos?walkMin(pos,rpos(r)):0,now=sim(r,di,t+wk,ck(di)).w??999,later=sim(r,di,t+wk+90,ck(di)).w??now,sc=now+wk-(later-now)*.5;if(sc<bs){bs=sc;bi=i}});order.push(left.splice(bi,1)[0]);const e=evalOrder(order,di,start,end,fx,from);const l=e.out[e.out.length-1];if(l){t=l.t+l.w+RMIN;pos=rpos(l.r)}}
 return evalOrder(order,di,start,end,fx,from);
}
function segOf(di,p){const w=window4(di,p);if(!w)return null;const anyEE=RIDES.some(r=>r.park===p&&r.ee);return[Math.max(w[0],PH(p,di)[0]-(anyEE?60:0)),Math.min(w[1],PH(p,di)[1])]}
function planDay(btn){
 let picked=false;if(btn&&!(S.must[S.day]||[]).length&&ps(S.day).length){const P=ps(S.day);S.must[S.day]=P.flatMap(([p])=>RIDES.filter(r=>r.park===p).sort((a,b)=>b.pop-a.pop).slice(0,P.length>1?2:4).map(r=>r.id));picked=true}
 const di=S.day,must=(S.must[di]||[]).map(id=>RID[id]).filter(r=>r&&!items(di).some(i=>i.done&&i.ride===r.id));
 S.it[di]=(S.it[di]||[]).filter(i=>i.done||!i.ride||!(i.auto||must.some(r=>r.id===i.ride)));
 const started=items(di).some(i=>i.done);const fx=fixedOf(di);let tot=0,n=0,wk=0;const miss=[];
 for(const[p]of ps(di)){const sg=segOf(di,p);if(!sg)continue;const st=started?Math.max(sg[0],S.clock):sg[0];if(st>=sg[1])continue;const rs=must.filter(r=>r.park===p);const b=bestOrder(rs,di,st,sg[1],fx,started?lastPos(di,p):ENTRANCE);wk+=b.walk||0;
  b.out.filter(x=>x.t>=sg[1]).forEach(x=>miss.push(SHORT[x.r.id]));
  b.out.filter(x=>x.t<sg[1]).forEach(x=>{S.it[di].push({id:uid(),t:x.t,type:'ride',title:SHORT[x.r.id],ride:x.r.id,done:false,auto:true});tot+=x.w;n++})}
 S.flash=(picked?'No must-dos were picked for this day, so I used the most popular rides. Change them on Must-dos. ':'')+(n?`${started?'Planned the rest of the day from '+fmt(S.clock)+': ':''}${n} must-dos placed, about ${tot} min of waiting and ${wk} min of walking in total (estimates), with nearby rides grouped together.${miss.length?' Didn’t fit before you leave the park: '+miss.join(', ')+'.':''} See the plan.`:'No must-dos fit the parks planned for this day.');
 render();setTimeout(()=>{S.flash=null;save()},0);
}
let RP=null;
function rpRides(){
 const di=S.day,m=S.clock,p=parkAt(di,m);if(!p)return{p:null,list:[]};
 const sg=segOf(di,p)||[m,m];
 const ids=new Set(items(di).filter(i=>!i.done&&i.ride&&RID[i.ride].park===p&&i.t<sg[1]).map(i=>i.ride));
 (S.must[di]||[]).forEach(id=>{if(RID[id]&&RID[id].park===p&&!items(di).some(i=>i.ride===id&&i.done))ids.add(id)});
 return{p,sg,list:[...ids].map(id=>RID[id])};
}
function openRP(){
 const di=S.day,m=S.clock,{p,list}=rpRides();const prev=S.obs[di]&&S.obs[di].rd||{};
 RP={stage:1};
 $('#rpbox').innerHTML=`<h2>Re-plan from here · ${fmt(m)}</h2>`+(!p?'<p>No park is planned at this time, so there is nothing to re-plan.</p><div class="row"><button type="button" class="btn ghost" data-a="rpclose">Close</button></div>':
 `<p class="mute" style="margin:0">Open the Universal app and type the current wait for any of these ${esc(PARKS[p].short)} rides. Leave the rest blank. Tick closed if a ride is down.</p>
 <div>${list.map(r=>{const e=sim(r,di,m,ck(di),true);return `<div class="rprow"><span><b>${esc(SHORT[r.id])}</b><br><span class="mute" style="font-size:13px">estimate ${e.w!=null?e.w+' min':esc(e.s)}</span></span><input id="rp-${r.id}" type="number" min="0" max="300" step="5" inputmode="numeric" placeholder="min" aria-label="${esc(SHORT[r.id])} wait in minutes" value="${prev[r.id]&&!prev[r.id].closed?prev[r.id].w:''}"><label class="nw" style="display:flex;gap:6px;align-items:center"><input id="rc-${r.id}" type="checkbox" ${prev[r.id]&&prev[r.id].closed?'checked':''} style="width:20px;height:20px"> closed</label><span></span></div>`}).join('')||'<div class="empty">No rides left to plan in this park.</div>'}</div>
 <div class="row"><button type="button" class="btn ghost" data-a="rpclose">Cancel</button><button type="button" class="btn acc" data-a="rpgo">Re-plan</button></div>`);
 $('#rpm').classList.add('open');const f=$('#rpbox input');if(f)f.focus();
}
function logObs(di,ob,prev){const pr=prev&&prev.rd||{};S.olog=S.olog||[];for(const[id,x]of Object.entries(ob.rd)){const p=pr[id];if(p&&!!p.closed===!!x.closed&&p.w===x.w)continue;const r=RID[id];const e=r?sim(r,di,ob.at,ck(di),true).w:null;S.olog.push({id:uid(),d:di,at:ob.at,ride:id,w:x.closed?null:x.w,closed:!!x.closed,est:e,crowd:ck(di),kind:'typed'})}}
const closeRP=()=>{$('#rpm').classList.remove('open');RP=null};
function rpCompute(){
 const di=S.day,m=S.clock,{p,sg,list}=rpRides();const rd={},ratios=[];
 list.forEach(r=>{const w=parseFloat($('#rp-'+r.id).value),cl=$('#rc-'+r.id).checked;if(cl)rd[r.id]={closed:true};else if(w>=0&&!isNaN(w)){rd[r.id]={w:Math.round(w)};const e=sim(r,di,m,ck(di),true).w;if(e)ratios.push(Math.max(5,w)/e)}});
 if(!Object.keys(rd).length){if(!$('#rperr'))$('#rpbox .row').insertAdjacentHTML('beforebegin','<p id="rperr" class="up" style="margin:0">Type at least one wait, or tick a ride as closed.</p>');return}
 ratios.sort((a,b)=>a-b);const f=ratios.length?ratios[Math.floor((ratios.length-1)/2)]:1;
 const old=S.obs[di];S.obs[di]={at:m,f:Math.round(f*100)/100,rd};
 const its=items(di).filter(i=>!i.done&&i.ride&&RID[i.ride].park===p&&i.t<sg[1]);
 const oldCost=evalOrder(its.slice().sort((a,b)=>a.t-b.t).map(i=>RID[i.ride]).filter(r=>!(rd[r.id]&&rd[r.id].closed)),di,m,sg[1],fixedOf(di).filter(x=>x.e>m)).tot;
 const openR=list.filter(r=>!(rd[r.id]&&rd[r.id].closed)),closedR=list.filter(r=>rd[r.id]&&rd[r.id].closed);
 const fx=fixedOf(di).filter(x=>x.e>m);
 const nb=bestOrder(openR,di,m,sg[1],fx,lastPos(di,p));
 S.obs[di]=old;if(!old)delete S.obs[di];
 RP={stage:2,obs:{at:m,f:Math.round(f*100)/100,rd},plan:nb.out,closed:closedR,p,sg};const RPsg=sg;
 const oldList=its.slice().sort((a,b)=>a.t-b.t);
 $('#rpbox').innerHTML=`<h2>New plan from ${fmt(m)}</h2>
 <p style="margin:0">Your waits ran <b>×${f.toFixed(2)}</b> of the historic estimate${ratios.length>1?' (median of '+ratios.length+' readings)':''}. ${f>1.05?'Busier than usual, so later waits are raised and ease back over two hours.':f<.95?'Quieter than usual, so later waits are lowered for the next two hours.':'About as expected.'}${closedR.length?' '+closedR.map(r=>esc(SHORT[r.id])).join(', ')+' moved to a check-again slot.':''}</p>
 <div class="cmp"><div><h3>Current plan</h3>${oldList.map(i=>`<div class="sp"><span><b class="nw">${fmt(i.t)}</b> ${esc(i.title)}</span></div>`).join('')||'<div class="mute">No rides planned.</div>'}</div>
 <div><h3>Suggested</h3>${nb.out.map(x=>`<div class="sp"><span><b class="nw">${fmt(x.t)}</b> ${esc(SHORT[x.r.id])}</span><span class="mute nw">~${x.w}m${x.t+x.w>RP.sg[1]&&RP.sg[1]<1300?' <span class="up">won\'t finish before '+fmt(RP.sg[1])+'</span>':''}</span></div>`).join('')}${closedR.map(r=>`<div class="sp"><span><b class="nw">${fmt(m+45)}</b> Check again: ${esc(SHORT[r.id])}</span></div>`).join('')}</div></div>
 <p class="mute" style="margin:0">Estimated waiting: <b>${nb.tot} min</b> suggested${oldList.length?` vs about ${Math.round(oldCost)} min for the current plan (which skips any must-dos it doesn't include)`:''}. Meals and park hops stay where they are.</p>
 <div class="row"><button type="button" class="btn ghost" data-a="rpkeep">Keep mine</button><button type="button" class="btn acc" data-a="rpuse">Use this plan</button></div>`;
}
function rpApply(use){
 if(!RP||RP.stage!==2)return;const di=S.day;
 logObs(di,RP.obs,S.obs[di]);S.obs[di]=RP.obs;
 if(use){const ids=new Set(RP.plan.map(x=>x.r.id).concat(RP.closed.map(r=>r.id)));
  S.it[di]=(S.it[di]||[]).filter(i=>i.done||!i.ride||!ids.has(i.ride));
  RP.plan.forEach(x=>S.it[di].push({id:uid(),t:x.t,type:'ride',title:SHORT[x.r.id],ride:x.r.id,done:false,auto:true}));
  RP.closed.forEach(r=>S.it[di].push({id:uid(),t:RP.obs.at+45,type:'ride',title:'Check again: '+SHORT[r.id],ride:r.id,done:false,auto:true}))}
 closeRP();render();
}

// ---- Phone app additions (PWA v1) ----
const TZ='America/New_York';
function orlandoNow(){
 const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value]));
 return {date:`${p.year}-${p.month}-${p.day}`,min:(+p.hour)*60+(+p.minute)};
}
const tripIdx=d=>DAYS.findIndex(x=>x[0]===d);
const daysToTrip=()=>{const n=orlandoNow();return Math.round((Date.parse(DAYS[0][0])-Date.parse(n.date))/864e5)};
function liveNow(){const n=orlandoNow();let di=tripIdx(n.date),min=n.min;
 if(n.min<300){const pi=tripIdx(addDay(n.date,-1));if(pi>=0){const P=ps(pi),lc=P.length?PH(P[P.length-1][0],pi)[1]:0;if(lc>1440&&n.min+1440<=lc+30){di=pi;min=n.min+1440}}}
 return{di,min,date:n.date}}
function liveState(){if(!S.live)return 'demo';const n=liveNow(),i=n.di;return i<0?(n.date<DAYS[0][0]?'before':'after'):'on'}
function syncLive(){
 if(liveState()!=='on')return false;
 const n=liveNow();
 if(S.follow!==false)S.day=n.di;
 S.clock=Math.max(420,Math.min(n.min>=1440?1560:1435,n.min-n.min%5));
 return true;
}
let deferredInstall=null;
const isStandalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
const isIOS=()=>/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function viewMore(){
 const ls=liveState(),dt=daysToTrip();
 const live=S.live?(ls==='on'?`Following Orlando time. ${S.follow===false?'You picked a different day.':'Today is Day '+(S.day+1)+'.'}`:ls==='before'?`Real Orlando time starts on ${DAYS[0][1]}, ${dt} day${dt===1?'':'s'} away. Until then the app uses the demo clock below.`:'The trip has finished, so the app uses the demo clock.'):'The app uses the demo clock, so you can try any time of day.';
 const inst=isStandalone()?`<p class="mute" style="margin:0">Installed. You're using the app from your home screen.</p>`:
  `${deferredInstall?`<div class="addf" style="margin-top:0"><button type="button" class="btn" data-a="install">Install the app</button></div>`:''}
   <div class="sp spl"><span><b>iPhone</b></span><span>Open the link in Safari, tap Share, then Add to Home Screen.</span></div>
   <div class="sp spl"><span><b>Android</b></span><span>Open the link in Chrome, tap the ⋮ menu, then Install app.</span></div>`;
 return `<div class="hd"><div><h1>More</h1><p>Trip set-up, money and app settings.</p></div></div>
 <div class="mlinks">
  <a href="#calendar" class="card mlink"><b>Calendar</b><span>Park days, crowds and weather</span></a>
  <a href="#planner" class="card mlink"><b>Edit a day</b><span>Add meals, hops and change times</span></a>
  <a href="#dining" class="card mlink"><b>Eat</b><span>Restaurants, map and ratings</span></a>
  <a href="#transport" class="card mlink"><b>Getting around</b><span>Resort buses, trolley and LYNX</span></a>
  <a href="#settings" class="card mlink"><b>Settings</b><span>Trip, Express, alerts, currency</span></a>
 </div>
 <div class="grid2" style="margin-top:14px">
  <div class="card"><h2>Time</h2>
   <div class="alr"><label for="livet">Use real Orlando time</label><input id="livet" type="checkbox" data-f="live" ${S.live?'checked':''} style="width:22px;height:22px;flex:none"></div>
   <p class="mute" style="margin:8px 0">${live}</p>
   ${S.live&&ls==='on'&&S.follow===false?`<div class="addf" style="margin-top:0"><button type="button" class="btn ghost" data-a="backtoday">Back to today</button></div>`:''}
   ${ls==='on'?'':`<div class="dm"><div class="row" style="margin-bottom:6px"><label for="clockm">Demo time</label><b>${fmt(S.clock)}</b></div><input id="clockm" type="range" min="420" max="1435" step="5" value="${S.clock}"></div>`}
  </div>
  ${remCard()}
  <div class="card"><h2>Add to your home screen</h2>${inst}
   <p class="mute" style="margin:8px 0 0;font-size:13.5px">It then opens full screen like any other app, and the plan works without signal.</p></div>
  <div class="card"><h2>Your data</h2>
   <p class="mute" style="margin:0 0 8px">Everything is saved on this phone only. To move it to another phone, copy it here and paste it there.</p>
   <div class="addf" style="margin-top:0"><button type="button" class="btn ghost" data-a="exp">Copy my data</button><button type="button" class="btn ghost" data-a="impshow">Paste data</button></div>
   <div id="impw" hidden style="margin-top:10px"><textarea id="impt" rows="4" style="width:100%;font:13px ui-monospace,monospace;border:1px solid var(--line);border-radius:8px;padding:8px;background:var(--bg);color:var(--ink)" placeholder="Paste the copied data here"></textarea><div class="addf"><button type="button" class="btn" data-a="imp">Load it</button></div></div>
   <p id="expmsg" class="mute" style="margin:8px 0 0;font-size:13.5px" aria-live="polite"></p>
   <div class="addf"><button type="button" class="btn ghost" data-a="reset">Reset to sample trip</button></div></div>
  <div class="card"><h2>About</h2><p style="margin:0 0 6px"><b>Version ${APP_VERSION}</b> <span class="mute">· ${APP_DATE}</span></p><div class="addf" style="margin:0 0 8px"><button type="button" class="btn ghost" data-a="chkupd">Check for update</button></div><p id="updmsg" class="mute" style="margin:0 0 8px;font-size:13.5px" aria-live="polite"></p><p class="mute" style="margin:0">Waits are estimates from sample historic patterns, not live data. Restaurant prices come from current menus (Universal's own menus where published, otherwise 2026 menu guides; outside chains are estimates), checked 6 Dec 2026, and can change. Ratings are samples. Not affiliated with Universal.</p></div>
 </div>`;
}
document.addEventListener('click',async e=>{
 const t=e.target.closest('[data-a]');if(!t)return;const a=t.dataset.a;
 if(a==='chkupd'){const m=$('#updmsg');const say=s=>{if(m)m.textContent=s};if(!('serviceWorker' in navigator)){say('Updates come in when the app opens with signal.');return}if(!navigator.onLine){say('No signal. Try again when you are online.');return}if(window.__updReady){say('A new version has downloaded. Reloading…');setTimeout(()=>location.reload(),600);return}say('Checking…');try{const r=await navigator.serviceWorker.getRegistration();if(!r){location.reload();return}await r.update();if(r.installing||r.waiting){window.__updReload=true;say('Downloading the new version. The app will reload by itself.')}else say('You have the latest version ('+APP_VERSION+').')}catch(x){say('Could not reach the server. Try again when you have signal.')}return}
 if(a==='install'&&deferredInstall){deferredInstall.prompt();try{await deferredInstall.userChoice}catch(x){}deferredInstall=null;render()}
 if(a==='backtoday'){S.follow=true;syncLive();render()}
 if(a==='exp'){const txt=JSON.stringify(S);let ok=false;try{await navigator.clipboard.writeText(txt);ok=true}catch(x){}
  const m=$('#expmsg');if(ok){m.textContent='Copied. Paste it into Paste data on the other phone.'}else{$('#impw').hidden=false;$('#impt').value=txt;$('#impt').select();m.textContent='Select all the text above and copy it.'}}
 if(a==='impshow'){$('#impw').hidden=false;$('#impt').value='';$('#impt').focus()}
 if(a==='imp'){try{const d=JSON.parse($('#impt').value);if(!d||typeof d!=='object'||!d.it||!d.set)throw 0;S=d;fill();applyTrip();syncLive();render();const m=$('#expmsg');if(m)m.textContent='Loaded.'}catch(x){$('#expmsg').textContent="That doesn't look like data copied from this app."}}
});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e;if(route()==='more')render()});
window.addEventListener('appinstalled',()=>{deferredInstall=null});
window.addEventListener('online',()=>{S.offline=false;syncQ();render()});
window.addEventListener('offline',()=>{S.offline=true;render()});
setInterval(()=>{if(S.live&&!document.hidden&&!document.querySelector('.modal.open')&&!(document.activeElement&&/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName))){const c=S.clock,d=S.day;if(syncLive()&&(c!==S.clock||d!==S.day))render()}},60000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&S.live&&syncLive())render()});
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol)){window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))}
if('serviceWorker' in navigator){let hadCtl=!!navigator.serviceWorker.controller;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(window.__updReload){window.__updReload=false;location.reload();return}
 // A new version took over in the background (the browser checks when the app opens): this page still runs the old code until it reloads.
 if(hadCtl)window.__updReady=true;hadCtl=true})}
const sv=document.querySelector('.sidefoot .note');if(sv&&!document.getElementById('sidever')){const p=document.createElement('div');p.id='sidever';p.style.cssText='margin-top:6px;font-size:12px;opacity:.7';p.textContent='Version '+APP_VERSION+' · '+APP_DATE;sv.appendChild(p)}

// ---- Ride planner: pick rides, the day builds itself ----
const RTYPE={hagrid:'coaster',velo:'coaster',hulk:'coaster',rockit:'coaster',mummy:'coaster',stardust:'coaster',minecart:'coaster',doom:'thrill',
 jpra:'water',ripsaw:'water',barges:'water',
 cat:'kids',hippo:'kids',yoshi:'kids',carousel:'kids',rally:'kids',hiccup:'family',villain:'family',minion:'family',
 fj:'dark',spidey:'dark',kong:'dark',gringotts:'dark',trans:'dark',mib:'dark',simpsons:'dark',ff:'dark',hwexp:'dark',ministry:'dark',mario:'dark',monsters:'dark',werewolf:'thrill'};
const TNAME={coaster:'Coaster',thrill:'Thrill',water:'Water ride',kids:'Little ones',family:'Family',dark:'Dark ride'};
const TICON={
 coaster:'<path d="M2 18c3 0 4-10 8-10s3 7 6 7 3-5 6-5"/><path d="M5 18v3M10 9v12M16 15v6M21 11v10"/>',
 thrill:'<path d="M12 2v16"/><path d="M8 6h8M8 10h8"/><path d="M6 22h12"/><circle cx="12" cy="14" r="2"/>',
 water:'<path d="M2 15c2 0 2 2 4 2s2-2 4-2 2 2 4 2 2-2 4-2 2 2 4 2"/><path d="M2 20c2 0 2 2 4 2s2-2 4-2 2 2 4 2 2-2 4-2 2 2 4 2"/><path d="M6 12l6-8 6 8"/>',
 kids:'<circle cx="12" cy="6" r="3"/><path d="M5 22l2-8h10l2 8"/><path d="M12 9v5"/>',
 family:'<circle cx="8" cy="6" r="2.5"/><circle cx="16" cy="7" r="2"/><path d="M4 20c0-4 2-7 4-7s4 3 4 7M12 20c0-3 2-6 4-6s4 3 4 6"/>',
 dark:'<path d="M3 20h18"/><path d="M5 20V9l7-5 7 5v11"/><path d="M10 20v-5h4v5"/><circle cx="12" cy="10" r="1.5"/>'};
const ricon=(t,sz)=>`<svg viewBox="0 0 24 24" width="${sz||26}" height="${sz||26}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${TICON[t]||TICON.dark}</svg>`;
const IICON={meal:'<path d="M7 3v8M4.5 3v5a2.5 2.5 0 0 0 5 0V3M7 11v10M17 21V3c-2.2 1-3.5 3.5-3.5 7v3H17"/>',hop:'<path d="M4 12h14M13 6l6 6-6 6"/>',activity:'<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>'};
function dayBest(r,di){const w=window4(di,r.park);if(!w)return null;const cr=ck(di);let b=null;for(let m=w[0];m<w[1];m+=15){const v=sim(r,di,m,cr);if(v.w!=null&&(!b||v.w<b.w))b={m,w:v.w}}return b}
function spark(r,di){const w=window4(di,r.park)||hours(r,di),cr=ck(di),pts=[];for(let m=w[0];m<w[1];m+=60)pts.push(sim(r,di,m,cr).w);const mx=Math.max(30,...pts.map(x=>x||0));
 return `<span class="spark" aria-hidden="true">${pts.map(x=>`<i style="height:${x==null?2:Math.max(8,x/mx*100)}%"></i>`).join('')}</span>`}
function viewQueues(){
 const di=S.day,m=S.clock,cr=ck(di),P=ps(di),pd=P.map(x=>x[0]);
 const p=S.qpark&&PARKS[S.qpark]?S.qpark:(parkAt(di,m)||pd[0]||'ioa');
 const must=S.must[di]||[];
 const q=S.q.trim().toLowerCase();
 let list=RIDES.filter(r=>r.park===p).sort((a,b)=>b.pop-a.pop);
 if(q)list=list.filter(r=>(r.name+' '+r.area+' '+SHORT[r.id]+' '+TNAME[RTYPE[r.id]]).toLowerCase().includes(q));
 if(!RID[S.sel]||RID[S.sel].park!==p)S.sel=list[0]?list[0].id:RIDES.find(r=>r.park===p).id;
 const its=items(di),rides=its.filter(i=>i.ride),left=rides.filter(i=>!i.done),tot=left.reduce((s,i)=>s+(wt(RID[i.ride],di,i.t)??0),0);
 const hm=n=>n>=60?Math.floor(n/60)+' h '+(n%60?n%60+' min':''):n+' min';
 const inDay=pd.includes(p);
 const cards=list.map(r=>{const t=RTYPE[r.id]||'dark',on=must.includes(r.id),b=inDay?dayBest(r,di):null,it=its.find(i=>i.ride===r.id);
  return `<div class="rcard${on?' on':''}">
   <button type="button" class="rart" style="--c:var(--${r.park})" data-a="rdet" data-id="${r.id}" aria-label="Wait pattern for ${esc(SHORT[r.id])}">${ricon(t,34)}<span>${TNAME[t]}</span></button>
   <div class="rbody"><b>${esc(SHORT[r.id])}</b><span class="mute">${esc(r.area)}</span>
    ${inDay?(b?`<span class="best">Best around <b>${fmt(b.m)}</b> · ~${b.w} min</span>`:'<span class="mute">Not open while you are here</span>'):`<span class="mute">Not in today's parks</span>`}
    ${inDay?spark(r,di):''}
    ${it?`<span class="inplan">In your day at ${fmt(it.t)}</span>`:''}</div>
   <button type="button" class="heart" data-a="mtog" data-id="${r.id}" aria-pressed="${on}" aria-label="${on?'Remove':'Add'} ${esc(SHORT[r.id])}">${on?'♥':'♡'}</button>
  </div>`}).join('')||'<div class="empty">No rides match.</div>';
 const r=RID[S.sel];
 const tl=its.length?its.map(i=>{const R=i.ride&&RID[i.ride],w=R?wt(R,di,i.t):null,t=R?(RTYPE[R.id]||'dark'):i.type;
  return `<div class="tli${i.done?' done':''}"><span class="tlt">${fmt(i.t)}</span><span class="tld" style="--c:var(--${R?R.park:'hotel'})">${R?ricon(t,18):`<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IICON[i.type]||IICON.activity}</svg>`}</span><span class="tln"><b>${esc(i.title)}</b>${R?`<span class="mute">${esc(R.area)} · ~${w??'?'} min wait (est.)</span>`:''}</span><button type="button" class="ck" data-a="tick" data-id="${i.id}" aria-pressed="${!!i.done}" aria-label="Done">${i.done?'✓':''}</button></div>`}).join(''):`<div class="empty">Tap ♡ on the rides you want and your day builds itself here, in the order with the least queuing. Or tap Plan around my top 3 to build a whole day around your three favourites.</div>`;
 return `<div class="hd"><div><h1>Ride planner</h1><p>${DAYS[di][1]} · ${esc(planText(di))}${pd.includes(p)?' · '+PARKS[p].short+' open '+phTxt(p,di):''} · ${CNAME[cr]} crowds · waits are historic estimates</p></div>${ps(di).length?'<span class="addf" style="margin:0"><button type="button" class="btn" data-a="t3open">Plan around my top 3</button></span>':''}</div>
 <div class="seg rseg" role="group" aria-label="Park">${Object.entries(PARKS).map(([k,x])=>`<button type="button" class="${k===p?'on':''}" data-a="qpark" data-p="${k}"><span class="pdot" style="background:var(--${k})"></span>${x.short}${pd.includes(k)?'':' <small>not today</small>'}</button>`).join('')}</div>
 <div class="rgrid2">
  <section><h2 class="sh">1 · Pick your rides <small>${must.length} picked for this day</small></h2>
   <input id="q" type="search" placeholder="Search rides, areas or types" value="${esc(S.q)}" aria-label="Search rides" style="width:100%;margin:6px 0 10px">
   <div class="rlist">${cards}</div></section>
  <section id="yday"><h2 class="sh">2 · Your day <small>${left.length} rides to go · about ${hm(tot)} queuing (est.)</small></h2>
   <div class="card tl">${tl}
    <div class="addf">${ps(di).length?'<button type="button" class="btn" data-a="t3open">Plan around my top 3</button>':''}<button type="button" class="btn ghost" data-a="replan">Re-plan from here</button><a class="more" style="align-self:center" href="#planner">Add meals or change times ›</a></div>
    ${S.flash?`<p class="mute" style="font-size:13.5px;margin:8px 0 0">${esc(S.flash)}</p>`:''}</div>
   <div class="card" id="wpat" style="margin-top:14px"><h2>Typical waits: ${esc(SHORT[r.id])} <small>${PARKS[r.park].short}</small></h2>
    <div class="fig"><svg id="ch" role="img" aria-label="Typical wait across the day"></svg></div>
    <div class="row" style="flex-wrap:wrap;gap:8px"><span class="mute" style="font-size:13px">For ${cr==='extreme'?'an':'a'} ${CNAME[cr].toLowerCase()} day. Tap a ride's picture to see it here.</span><select id="crowd" aria-label="Crowd level">${Object.keys(CROWD).map(k=>`<option value="${k}">${CNAME[k]} crowds</option>`).join('')}</select></div></div>
  </section>
 </div>
 ${must.length?`<div class="pickbar"><span><b>${must.length} picked</b> · ${left.length} to go · ~${hm(tot)} queuing</span><button type="button" class="btn" data-a="seeday">My day</button></div>`:''}`;
}
document.addEventListener('click',e=>{const t=e.target.closest('[data-a]');if(!t)return;const a=t.dataset.a;
 if(a==='rdet'){S.sel=t.dataset.id;render();const w=$('#wpat');if(w)w.scrollIntoView({behavior:'smooth',block:'center'})}
 if(a==='seeday'){const y=$('#yday');if(y)y.scrollIntoView({behavior:'smooth',block:'start'})}
});

// ==== top3:start
// ---- Top 3 day plan: schedule must-do rides at their historic low points ----
// Uses wt()/sim(), which read the logged historic profiles (HPROF) where a ride has them.
let T3=null;
const t3Peak=(r,di,sg)=>{let p=0,pm=null;for(let m=sg[0];m<sg[1];m+=15){const w=wt(r,di,m);if(w!=null&&w>p){p=w;pm=m}}return{w:p,m:pm}};
function t3Defaults(di){
 const P=ps(di).map(x=>x[0]),dn=new Set(items(di).filter(i=>i.done&&i.ride).map(i=>i.ride)),ok=id=>RID[id]&&P.includes(RID[id].park)&&!dn.has(id);
 let ids=((S.t3&&S.t3[di])||[]).filter(ok);
 if(ids.length<3)ids=ids.concat((S.must[di]||[]).filter(id=>ok(id)&&!ids.includes(id)).sort((a,b)=>RID[b].pop-RID[a].pop));
 if(ids.length<3)ids=ids.concat(RIDES.filter(r=>P.includes(r.park)&&!ids.includes(r.id)).sort((a,b)=>b.pop-a.pop).map(r=>r.id));
 return ids.slice(0,3);
}
function t3Plan(di,ids,o){
 o=o||{};const spread=o.pace!=='pack',fill=o.fill!==false;
 const doneIds=new Set(items(di).filter(i=>i.done&&i.ride).map(i=>i.ride));
 const already=[...new Set(ids)].filter(id=>doneIds.has(id)).map(id=>RID[id]).filter(Boolean);
 const top=[...new Set(ids)].filter(id=>!doneIds.has(id)).map(id=>RID[id]).filter(Boolean);
 const started=items(di).some(i=>i.done),now=started?S.clock:0;
 const fx=fixedOf(di).filter(f=>f.e>now);
 const segs={};for(const[p]of ps(di)){const sg=segOf(di,p);if(sg){const s=Math.max(sg[0],now);if(s<sg[1]-20)segs[p]=[s,sg[1]]}}
 const clash=(s,e)=>fx.some(f=>s<f.e&&e>f.s);
 // 1. Candidate slots for each top ride, every 15 minutes inside its park window.
 const cand=top.map(r=>{const sg=segs[r.park];if(!sg)return[];const[ho,hc]=hours(r,di),out=[];
  for(let t=Math.ceil(Math.max(sg[0],ho)/15)*15;t<Math.min(sg[1],hc)-20;t+=15){const w=wt(r,di,t);if(w==null)continue;const e=t+w+RMIN;if(e>sg[1]||clash(t,e))continue;out.push({r,t,w,e,c:w+wxPen(r,di,t)})}
  return out.sort((a,b)=>a.c-b.c)});
 const peaks=top.map(r=>segs[r.park]?t3Peak(r,di,segs[r.park]):{w:0,m:null});
 // 2. Pick one slot per ride, lowest total wait, no overlaps; Spread out keeps big rides apart.
 const placeable=top.map((r,i)=>i).filter(i=>cand[i].length);
 const span=Object.values(segs).reduce((s,g)=>s+g[1]-g[0],0);
 const gapMin=spread&&placeable.length>1?Math.min(90,Math.floor(span/(placeable.length+1))):0;
 const fits=(sel,g)=>{const a=sel.slice().sort((x,y)=>x.t-y.t);for(let k=1;k<a.length;k++){const p=a[k-1],q=a[k],same=p.r.park===q.r.park,wk=same?walkMin(rpos(p.r),rpos(q.r)):0;if(q.t<p.e+wk+(same?g:0))return false}return true};
 let best=null;
 const rec=(k,sel,cost,g)=>{if(best&&cost>=best.cost)return;if(k===placeable.length){best={sel:sel.slice(),cost};return}
  for(const c of cand[placeable[k]]){sel.push(c);if(fits(sel,g))rec(k+1,sel,cost+c.c,g);sel.pop()}};
 rec(0,[],0,gapMin);if(!best&&gapMin)rec(0,[],0,0);
 if(!best){const sel=[];for(const i of placeable){const c=cand[i].find(c=>fits(sel.concat([c]),0));if(c)sel.push(c)}best={sel}}
 const chosen=best?best.sel:[];
 const missed=top.filter(r=>!chosen.some(c=>c.r===r));
 const plan=chosen.map(c=>({kind:'top',r:c.r,t:c.t,w:c.w,e:c.e,pk:peaks[top.indexOf(c.r)]}));
 // 3. Spread out: keep the park's busiest hour free for lunch or a show.
 if(spread){for(const[p,sg]of Object.entries(segs)){if(sg[1]-sg[0]<300)continue;const pr=RIDES.filter(r=>r.park===p).sort((a,b)=>b.pop-a.pop).slice(0,6);let bm=null,bv=-1;
  for(let m=Math.max(sg[0],660);m<=Math.min(sg[1]-90,900);m+=15){let v=0;for(const r of pr){let s=0,n=0;for(let x=m;x<m+75;x+=15){const w=wt(r,di,x);if(w!=null){s+=w;n++}}v+=n?s/n:0}if(v>bv){bv=v;bm=m}}
  if(bm==null)continue;const e=bm+75;if(clash(bm,e)||plan.some(x=>x.t<e&&x.e>bm)){continue}
  plan.push({kind:'break',park:p,t:bm,e,title:'Break at peak queues: lunch, a show or shopping'})}}
 // 4. Fill the quiet spells with other rides whose wait is low for them.
 if(fill){const cap=spread?6:10,perGap=spread?2:99;let n=0;
  for(const[p,sg]of Object.entries(segs)){
   const busy=()=>plan.filter(x=>(x.r?x.r.park===p:x.park===p)).map(x=>({s:x.t,e:x.e,pos:x.r?rpos(x.r):null})).concat(fx.map(f=>({s:f.s,e:f.e,pos:null}))).sort((a,b)=>a.s-b.s);
   const pool=RIDES.filter(r=>r.park===p&&!top.includes(r)&&!items(di).some(i=>i.done&&i.ride===r.id));
   const pk=Object.fromEntries(pool.map(r=>[r.id,t3Peak(r,di,sg).w]));
   let t=sg[0],pos=started?(lastPos(di,p)||ENTRANCE):ENTRANCE;
   let g=0;
   while(t<sg[1]-20&&n<cap){
    const B=busy(),inB=B.find(b=>t>=b.s&&t<b.e);if(inB){t=inB.e;if(inB.pos)pos=inB.pos;g=0;continue}
    const nx=B.find(b=>b.s>=t),lim=nx?nx.s:sg[1];
    if(g>=perGap){if(!nx)break;t=nx.s;continue}
    let pick=null;
    for(const r of pool){if(plan.some(x=>x.r===r))continue;const wk=walkMin(pos,rpos(r)),s=Math.ceil((t+wk)/5)*5,w=wt(r,di,s);if(w==null)continue;const back=nx&&nx.pos?walkMin(rpos(r),nx.pos):0,e=s+w+RMIN;
     if(e+back>lim)continue;const ratio=pk[r.id]?w/pk[r.id]:1;if(w>45||(w>10&&ratio>(spread?.6:.7)))continue;
     const sc=w+wk+25*ratio-r.pop/4+wxPen(r,di,s);if(!pick||sc<pick.sc)pick={r,t:s,w,e,sc}}
    if(pick){plan.push({kind:'extra',r:pick.r,t:pick.t,w:pick.w,e:pick.e,pk:{w:pk[pick.r.id]}});n++;g++;t=pick.e;pos=rpos(pick.r)}else t+=15}}}
 plan.sort((a,b)=>a.t-b.t);
 const topW=plan.filter(x=>x.kind==='top').reduce((s,x)=>s+x.w,0),topPk=plan.filter(x=>x.kind==='top').reduce((s,x)=>s+(x.pk&&x.pk.w||x.w),0);
 return{plan,missed,already,topW,topPk,allW:plan.filter(x=>x.r).reduce((s,x)=>s+x.w,0),spread,gapMin,started};
}
function t3Html(){
 const di=S.day,P=ps(di).map(x=>x[0]);
 if(!P.length){return `<h2>Plan around my top 3</h2><p>No park is planned on ${DAYS[di][1]}. Pick a park on Plan first.</p><div class="row"><button type="button" class="btn ghost" data-a="t3close">Close</button></div>`}
 const res=t3Plan(di,T3.ids,T3);T3.res=res;
 const opts=sel=>P.map(p=>`<optgroup label="${esc(PARKS[p].name)}">${RIDES.filter(r=>r.park===p).sort((a,b)=>b.pop-a.pop).map(r=>`<option value="${r.id}" ${r.id===sel?'selected':''}>${esc(SHORT[r.id])}</option>`).join('')}</optgroup>`).join('');
 const hm=n=>n>=60?Math.floor(n/60)+' h'+(n%60?' '+n%60+' min':''):n+' min';
 const rows=res.plan.map(x=>{if(x.kind==='break')return `<div class="t3r brk"><b class="nw">${fmt(x.t)}</b><span><b>${esc(x.title)}</b><br><span class="mute">${PARKS[x.park].short} is busiest around now, so skip the queues for an hour</span></span><span></span></div>`;
  const pkTxt=x.pk&&x.pk.w>x.w?`${x.kind==='top'?'peak':'up to'} ~${x.pk.w} min${x.kind==='top'&&x.pk.m!=null?' at '+fmt(x.pk.m):''}`:'about as low as it gets';
  return `<div class="t3r${x.kind==='top'?' top':''}"><b class="nw">${fmt(x.t)}</b><span><b>${x.kind==='top'?'★ ':''}${esc(SHORT[x.r.id])}</b><br><span class="mute">${esc(PARKS[x.r.park].short)} · ${esc(x.r.area)} · ${pkTxt}</span></span><span class="nw t3w">~${x.w} min</span></div>`}).join('')||'<div class="empty">Nothing fits in the time left today.</div>';
 return `<h2>Plan around my top 3</h2>
 <p class="mute" style="margin:0">${DAYS[di][1]} · ${esc(planText(di))} · ${CNAME[ck(di)]} crowds. Pick the three rides you most want. Each one goes where its historic queue is lowest, and the day is spread out so you're not queuing at the busiest times.</p>
 <div class="t3p">${[0,1,2].map(i=>`<label><span>Top ${i+1}</span><select id="t3s${i}" data-t3="${i}">${opts(T3.ids[i])}</select></label>`).join('')}</div>
 <div class="seg" role="group" aria-label="Pace"><button type="button" class="${T3.pace!=='pack'?'on':''}" data-a="t3pace" data-v="spread">Spread out</button><button type="button" class="${T3.pace==='pack'?'on':''}" data-a="t3pace" data-v="pack">Pack it in</button></div>
 <label class="nw" style="display:flex;gap:8px;align-items:center;font-size:15px"><input type="checkbox" id="t3fill" ${T3.fill!==false?'checked':''} style="width:20px;height:20px"> Add other rides when their queues are short</label>
 <div class="t3list">${rows}</div>
 <p style="margin:0;font-size:14.5px">${res.plan.some(x=>x.kind==='top')?`Top 3 queuing: <b>about ${hm(res.topW)}</b>${res.topPk>res.topW?`, against about ${hm(res.topPk)} if you rode them at their busiest`:''}. All rides: about ${hm(res.allW)}.`:''}${res.already.length?` Already done today: ${res.already.map(r=>esc(SHORT[r.id])).join(', ')}.`:''}${res.missed.length?` <span class="up">Couldn't fit ${res.missed.map(r=>esc(SHORT[r.id])).join(', ')} ${res.started?'in the rest of today':'in the park hours'}.</span>`:''}${res.started?` Planned from ${fmt(S.clock)}, after the rides you've ticked.`:''}</p>
 <p class="mute" style="margin:0;font-size:12.5px">${HPINFO} Meals and hops already in your day stay where they are. Powered by <a href="https://queue-times.com/" target="_blank" rel="noopener">Queue-Times.com</a>.</p>
 <div class="row"><button type="button" class="btn ghost" data-a="t3close">Cancel</button><button type="button" class="btn acc" data-a="t3use" ${res.plan.length?'':'disabled'}>Use this plan</button></div>`;
}
function ensureT3(){if(!$('#t3m')){document.body.insertAdjacentHTML('beforeend','<div class="modal" id="t3m" role="dialog" aria-modal="true" aria-label="Plan around my top 3"><div class="mbox" id="t3box" style="width:min(620px,100%);max-height:90vh;overflow-y:auto"></div></div>');$('#t3m').addEventListener('click',e=>{if(e.target.id==='t3m')closeT3()})}}
function openT3(){ensureT3();T3={ids:t3Defaults(S.day),pace:(S.t3pace||'spread'),fill:S.t3fill!==false};$('#t3box').innerHTML=t3Html();$('#t3m').classList.add('open')}
function closeT3(){const m=$('#t3m');if(m)m.classList.remove('open');T3=null}
function t3Refresh(){if(T3)$('#t3box').innerHTML=t3Html()}
function t3Apply(){
 if(!T3||!T3.res)return;const di=S.day,res=T3.res;
 S.it[di]=(S.it[di]||[]).filter(i=>i.done||(!i.auto&&!i.t3&&!(i.ride&&res.plan.some(x=>x.r&&x.r.id===i.ride))));
 res.plan.forEach(x=>S.it[di].push(x.r?{id:uid(),t:x.t,type:'ride',title:SHORT[x.r.id],ride:x.r.id,done:false,auto:true,t3:x.kind==='top'}:{id:uid(),t:x.t,type:'activity',title:x.title,ride:null,done:false,t3:true}));
 S.t3=S.t3||{};S.t3[di]=T3.ids.slice();S.t3pace=T3.pace;S.t3fill=T3.fill;
 const m=new Set(S.must[di]||[]);T3.ids.forEach(id=>m.add(id));S.must[di]=[...m];
 const nt=res.plan.filter(x=>x.kind==='top').length;
 S.flash=`Top 3 plan added: ${nt} of 3 placed at low-queue times${res.plan.length>nt?', plus '+res.plan.filter(x=>x.kind==='extra').length+' other rides in the quiet spells':''}. About ${res.allW} min of queuing in total (historic estimates).`;
 closeT3();render();setTimeout(()=>{S.flash=null;save()},0);
}
document.addEventListener('click',e=>{const t=e.target.closest('[data-a]');if(!t)return;const a=t.dataset.a;
 if(a==='t3open')openT3();
 if(a==='t3close')closeT3();
 if(a==='t3use')t3Apply();
 if(a==='t3pace'&&T3){T3.pace=t.dataset.v;t3Refresh()}
});
document.addEventListener('change',e=>{if(!T3)return;const el=e.target;
 if(el.dataset&&el.dataset.t3!=null){const i=+el.dataset.t3,v=el.value,j=T3.ids.indexOf(v);if(j>=0&&j!==i)T3.ids[j]=T3.ids[i];T3.ids[i]=v;t3Refresh()}
 if(el.id==='t3fill'){T3.fill=el.checked;t3Refresh()}
});
// ==== top3:end
// ==== ribbon:start
// Day ribbon: the selected day from first park opening to last close, coloured by park.
function ribSegs(di){const P=ps(di);if(!P.length)return null;
 const segs=P.map(([p,f],i)=>{const anyEE=RIDES.some(r=>r.park===p&&r.ee)&&S.set.epa!==false;const s=i?f:PH(p,di)[0]-(anyEE?60:0),e=i<P.length-1?P[i+1][1]:PH(p,di)[1];return{p,s,e,f}});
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
 <div class="rib">${heat}${body}</div><div class="rbticks" aria-hidden="true">${ticks.filter(h=>h%every===0).map(h=>`<span style="left:${X(h*60)}%">${h%24}</span>`).join('')}</div></div>`}
// ==== ribbon:end
function hoursEd(di){const P=ps(di);if(!P.length)return '';const near=DAYS[di][0]<=addDay(orlandoNow().date,21);
 const rows=P.map(([p])=>{const h=PH(p,di),src=phSrc(p,di);return `<div class="hrr"><span class="nw"><span class="pdot" style="background:var(--${p})"></span>${PARKS[p].short}</span><input type="time" step="900" value="${fmt(h[0]).padStart(5,'0')}" data-f="hro" data-p="${p}" aria-label="${PARKS[p].short} opens"><span class="mute">to</span><input type="time" step="900" value="${fmt(h[1]).padStart(5,'0')}" data-f="hrc" data-p="${p}" aria-label="${PARKS[p].short} closes"><span class="mute" style="font-size:13px">${src==='yours'?`your hours · <button type="button" class="lnk" data-a="hrreset" data-p="${p}">undo</button>`:src==='published'?'published hours':'usual hours, not checked'}</span></div>`}).join('');
 const any=P.some(([p])=>phSrc(p,di)==='usual');
 return `<div class="hrs"><div class="mute" style="font-size:13.5px;margin-bottom:4px">Park hours${S.set.epa!==false?' (early entry starts an hour before opening)':''}</div>${rows}${any&&near?`<p class="mute" style="font-size:13px;margin:4px 0 0">Holiday hours often run later. Check this day in the Universal app and type them here: plans, waits, Getting around and reminders all use them.</p>`:''}</div>`}
document.addEventListener('click',e=>{const t=e.target.closest('[data-a="hrreset"]');if(!t)return;const iso=DAYS[S.day][0];if(S.hrs&&S.hrs[iso]){delete S.hrs[iso][t.dataset.p];if(!Object.keys(S.hrs[iso]).length)delete S.hrs[iso]}render()});
document.addEventListener('change',e=>{const f=e.target.dataset&&e.target.dataset.f;if(f!=='hro'&&f!=='hrc')return;e.stopImmediatePropagation();const v=e.target.value;if(!v)return;
 const p=e.target.dataset.p,iso=DAYS[S.day][0],h=PH(p,S.day).slice();let t=tIn(v);if(f==='hro'){if(t>=1440)t-=1440;h[0]=Math.max(360,Math.min(t,h[1]-60))}else h[1]=Math.max(h[0]+60,Math.min(1560,t));
 S.hrs=S.hrs||{};S.hrs[iso]=Object.assign({},S.hrs[iso],{[p]:h});render()},true);
// ==== reminders:start (build13)
// Reminders: leave-by, each stop on the plan, and park closing. While the app is open (or was just used) they
// show in the app and as a phone notification; for alerts that always arrive, add them to the phone's calendar.
const remSet=()=>Object.assign({on:false,lead:15,leave:true,stops:true,close:true},S.rem||{});
function remList(di){const R=remSet(),out=[],P=ps(di);if(!DAYS[di])return out;
 if(R.leave){const L=leaveBy(di);if(L)out.push({k:'leave',t:L.leave,at:L.leave-R.lead,title:`Leave for ${PARKS[L.p].short} by ${fmt(L.leave)}`,body:`Resort bus from the hotel entrance. ${S.set.epa!==false?'Early entry':'Opening'} at ${fmt(L.open)}.`})}
 if(R.stops)items(di).filter(i=>!i.done).forEach(i=>{const r=i.ride&&RID[i.ride];out.push({k:'it:'+i.id+':'+i.t,t:i.t,at:i.t-R.lead,title:`${i.title} at ${fmt(i.t)}`,body:r?`${r.area}, ${PARKS[r.park].short}${wt(r,di,i.t)!=null?' · about '+wt(r,di,i.t)+' min wait (estimate)':''}`:i.type==='hop'?'Time to head to the next park.':'Next on your plan.'})});
 if(R.close&&P.length){const p=P[P.length-1][0],c=PH(p,di)[1];out.push({k:'close:'+p+':'+c,t:c,at:c-30,title:`${PARKS[p].short} closes at ${fmt(c)}`,body:'30 minutes to go. Join a last queue now: rides stay open for anyone in line at closing.'})}
 return out.sort((a,b)=>a.at-b.at)}
let remTimer=null;
function remToast(x){let el=$('#remtoast');if(!el){document.body.insertAdjacentHTML('beforeend','<div id="remtoast" class="remtoast" role="alert"></div>');el=$('#remtoast')}
 el.innerHTML=`<span><b>${esc(x.title)}</b><br><span class="mute">${esc(x.body)}</span></span><button type="button" class="btn ghost" data-a="remx">OK</button>`;el.classList.add('open');if(navigator.vibrate)try{navigator.vibrate([120,80,120])}catch(e){}}
async function remNotify(x){if(!('Notification' in window)||Notification.permission!=='granted')return;
 try{const r=navigator.serviceWorker&&await navigator.serviceWorker.getRegistration();const o={body:x.body,tag:x.k,icon:'icons/icon-192.png',badge:'icons/icon-192.png'};if(r)await r.showNotification(x.title,o);else new Notification(x.title,o)}catch(e){}}
function remCheck(){const R=remSet();if(!R.on||liveState()!=='on')return;const n=liveNow(),di=n.di;if(di<0)return;
 S.remDone=S.remDone||{};const key=DAYS[di][0];const done=S.remDone[key]||(S.remDone[key]=[]);let fired=false;
 // Only reminders that came due in the last 10 minutes, so opening the app late doesn't replay the whole morning.
 for(const x of remList(di)){if(x.at<=n.min&&x.at>n.min-10&&!done.includes(x.k)){done.push(x.k);remToast(x);remNotify(x);fired=true;break}}
 for(const k in S.remDone)if(k<addDay(n.date,-3))delete S.remDone[k];
 if(fired)save()}
function remStart(){if(remTimer)clearInterval(remTimer);remTimer=setInterval(remCheck,20000);remCheck()}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)remCheck()});
// Calendar file (.ics) with an alert on each event: the phone's own calendar then reminds you even with the app closed.
function orlUTC(iso,min){const want=Date.parse(iso+'T00:00:00Z')+min*6e4;let t=want+5*36e5;
 for(let k=0;k<3;k++){const p=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:TZ,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date(t)).map(x=>[x.type,x.value]));
  const got=Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute);if(got===want)break;t+=want-got}return t}
const icsT=ms=>new Date(ms).toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'');
const icsE=s=>String(s).replace(/\\/g,'\\\\').replace(/[,;]/g,m=>'\\'+m).replace(/\n/g,'\\n');
function remICS(days){const R=remSet(),now=icsT(Date.now()),L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Family holiday planner//EN','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:Holiday plan'];let n=0;
 for(const di of days){const iso=DAYS[di][0];for(const x of remList(di)){const s=orlUTC(iso,x.t),dur=x.k==='leave'||x.k.startsWith('close')?10:x.k.startsWith('it:')?30:10,lead=x.t-x.at;
  L.push('BEGIN:VEVENT','UID:'+icsE(iso+'-'+x.k.replace(/:/g,'-'))+'@family-holiday-planner','DTSTAMP:'+now,'DTSTART:'+icsT(s),'DTEND:'+icsT(s+dur*6e4),'SUMMARY:'+icsE(x.title),'DESCRIPTION:'+icsE(x.body),
   'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+icsE(x.title),'TRIGGER:-PT'+lead+'M','END:VALARM','END:VEVENT');n++}}
 L.push('END:VCALENDAR');const fold=l=>{const o=[];while(l.length>74){o.push(l.slice(0,74));l=' '+l.slice(74)}o.push(l);return o.join('\r\n')};return{txt:L.map(fold).join('\r\n')+'\r\n',n}}
function remDownload(all){const days=all?DAYS.map((_,i)=>i).filter(i=>ps(i).length||items(i).length):[S.day];const{txt,n}=remICS(days);const m=$('#remmsg');
 if(!n){if(m)m.textContent='Nothing to add: '+(all?'no park days or plans yet.':'this day has no park or plan yet.');return}
 const name=all?'holiday-reminders.ics':'holiday-day'+(S.day+1)+'.ics',blob=new Blob([txt],{type:'text/calendar'}),u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);
 if(m)m.textContent=`${n} reminder${n>1?'s':''} saved as ${name}. Open it to add them to your calendar. If you change the plan later, delete the old ones and add the day again.`}
function remCard(){const R=remSet(),di=S.day,L=remList(di),ls=liveState(),hasN='Notification' in window,perm=hasN?Notification.permission:'none',ios=isIOS()&&!isStandalone();
 const nTxt=!hasN?(ios?'On iPhone, add the app to your Home Screen first (see above). Notifications can then be allowed from inside the app.':'This browser can’t show notifications, so reminders appear in the app.'):perm==='granted'?'Notifications allowed.':perm==='denied'?'Notifications are blocked for this app. Allow them in the phone’s settings to get alerts outside the app.':'';
 return `<div class="card" id="remcard"><h2>Reminders</h2>
  <div class="alr"><label for="remon">Remind me during the trip</label><input id="remon" type="checkbox" data-f="remon" ${R.on?'checked':''} style="width:22px;height:22px;flex:none"></div>
  <div class="alr"><label for="remlead">How long before</label><select id="remlead" data-f="remlead">${[5,10,15,20,30].map(v=>`<option value="${v}" ${R.lead===v?'selected':''}>${v} min</option>`).join('')}</select></div>
  <div class="alr"><label for="remleave">When to leave the hotel</label><input id="remleave" type="checkbox" data-f="remleave" ${R.leave?'checked':''} style="width:22px;height:22px;flex:none"></div>
  <div class="alr"><label for="remstops">Each ride, meal and hop on the plan</label><input id="remstops" type="checkbox" data-f="remstops" ${R.stops?'checked':''} style="width:22px;height:22px;flex:none"></div>
  <div class="alr"><label for="remclose">Park closing (30 min before)</label><input id="remclose" type="checkbox" data-f="remclose" ${R.close?'checked':''} style="width:22px;height:22px;flex:none"></div>
  ${hasN&&perm==='default'?`<div class="addf"><button type="button" class="btn" data-a="remperm">Allow notifications</button><button type="button" class="btn ghost" data-a="remtest">Test</button></div>`:`<div class="addf"><button type="button" class="btn ghost" data-a="remtest">Send a test reminder</button></div>`}
  ${nTxt?`<p class="mute" style="font-size:13px;margin:6px 0 0">${nTxt}</p>`:''}
  <p class="mute" style="font-size:13px;margin:8px 0 0">${R.on?(ls==='on'?'On: reminders follow Orlando time.':'On: they start on '+DAYS[0][1]+', following Orlando time.'):'Off.'} Phones only let a web app alert you while it’s open or recently used. For alerts that always arrive, add them to your calendar:</p>
  <div class="addf"><button type="button" class="btn ghost" data-a="remics">Add ${esc(DAYS[di][1])} to calendar</button><button type="button" class="btn ghost" data-a="remicsall">Whole trip</button></div>
  <p id="remmsg" class="mute" style="font-size:13.5px;margin:6px 0 0" aria-live="polite"></p>
  ${L.length?`<details style="margin-top:8px"><summary class="mute" style="font-size:13.5px;cursor:pointer">${L.length} reminder${L.length>1?'s':''} for ${esc(DAYS[di][1])}</summary>${L.map(x=>`<div class="sp"><span><b class="nw">${fmt(x.at)}</b> ${esc(x.title)}</span></div>`).join('')}</details>`:''}</div>`}
document.addEventListener('click',async e=>{const t=e.target.closest('[data-a]');if(!t)return;const a=t.dataset.a;
 if(a==='remx'){const el=$('#remtoast');if(el)el.classList.remove('open')}
 if(a==='remgo'){e.preventDefault();location.hash='more';setTimeout(()=>{const c=$('#remcard');if(c)c.scrollIntoView({behavior:'smooth',block:'start'})},60)}
 if(a==='remperm'){try{await Notification.requestPermission()}catch(x){}render()}
 if(a==='remtest'){const x={k:'test',title:'Test reminder',body:'This is how reminders will look during the trip.'};remToast(x);remNotify(x)}
 if(a==='remics')remDownload(false);
 if(a==='remicsall')remDownload(true);
});
document.addEventListener('change',e=>{const f=e.target.dataset&&e.target.dataset.f;if(!f||!f.startsWith('rem'))return;e.stopImmediatePropagation();
 const R=remSet(),el=e.target;if(f==='remon')R.on=el.checked;if(f==='remlead')R.lead=+el.value;if(f==='remleave')R.leave=el.checked;if(f==='remstops')R.stops=el.checked;if(f==='remclose')R.close=el.checked;
 S.rem=R;if(f==='remon'&&R.on&&'Notification' in window&&Notification.permission==='default')Notification.requestPermission().then(()=>render()).catch(()=>{});render();remCheck()},true);
remStart();
// ==== reminders:end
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
function leaveBy(di){const P=ps(di),p=P[0]&&P[0][0];if(!p||!PARKS[p])return null;const epa=S.set&&S.set.epa!==false,open=PH(p,di)[0]-(epa?60:0),bus=p==='epic'?25:30;return{p,open,leave:open-bus-10,first:open-60}}
function tLeave(di){
 const d=DAYS[di],P=ps(di),p=P[0]&&P[0][0];if(!p||!PARKS[p])return '';
 const epa=S.set&&S.set.epa!==false,{open,leave,first}=leaveBy(di);
 return `<div class="card"><h2>${esc(d[1])}: ${esc(PARKS[p].name)}</h2>
  <div class="row" style="align-items:flex-end;margin-top:4px"><span><span class="mute" style="font-size:13px">Leave the hotel by about</span><br><b class="fig2">${fmt(leave)}</b></span><span class="mute nw" style="font-size:13.5px;text-align:right">${epa?'Early entry':'Opens'} ${fmt(open)}<br>First bus about ${fmt(first)}</span></div>
  <p class="mute" style="font-size:13px;margin:8px 0 0">${p==='epic'?'Dedicated Epic bus, 15 to 25 minutes.':'Resort bus to CityWalk, 10 to 20 minutes, then about 10 minutes’ walk.'} Allows 10 minutes for the queue at the stop. Estimate: check the bus times at the hotel desk. <a href="#more" data-a="remgo">Reminders ›</a></p></div>`}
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
const route=()=>{let h=location.hash.slice(1);if(h==='itinerary')h='planner';return ['more','planner','mustdos'].includes(h)||(h!=='g'&&NAV.some(n=>n[0]===h))?h:'today'};
let rendered=null;
function render(){
 const a=document.activeElement,aid=a&&a.id&&$('#main').contains(a)?a.id:null,sel=aid&&a.selectionStart!=null?[a.selectionStart,a.selectionEnd]:null;
 const v=route();
 $('#nav').innerHTML=NAV.map(([k,l])=>k==='g'?`<div class="navh">${l}</div>`:`<a href="#${k}" class="${k===v?'on':''}">${l}</a>`).join('');
 $('#daylbl').innerHTML=`<span class="dn">Day ${S.day+1} · </span>${DAYS[S.day][1]}`;
 $('#clock').value=S.clock;$('#clockv').textContent=fmt(S.clock);
 $('#tclock').innerHTML=fmt(S.clock)+(liveState()==='on'?'':'<i>DEMO</i>');
 const tab=['calendar','settings','transport'].includes(v)?'more':['planner','mustdos'].includes(v)?'queues':v;document.querySelectorAll('#tabbar a').forEach(x=>{const on=x.dataset.t===tab;x.classList.toggle('on',on);on?x.setAttribute('aria-current','page'):x.removeAttribute('aria-current')});
 {const tb=$('#trib');if(tb){const h=v==='today'?'':ribbon(S.day,true);tb.innerHTML=h;tb.hidden=!h}}
 if(rendered!==v){rendered=v;scrollTo(0,0)}
 if(ro){ro.disconnect();ro=null}
 const qn=Object.values(S.ex).flat().filter(e=>e.q).length;
 $('#offb').innerHTML=S.offline?`Offline${qn?'<span class="ol"> · '+qn+' to sync</span>':''}`:'✓<span class="ol"> Saved offline</span>';$('#offb').setAttribute('aria-label',S.offline?'Offline'+(qn?', '+qn+' to sync':''):'Saved offline');$('#offb').classList.toggle('off',!!S.offline);$('#offb').title=S.offline?'Tap to go back online and sync':'Today and tomorrow are saved on this device. Tap to try offline mode';
 $('#main').innerHTML=(S.offline?`<div class="alert" style="margin-bottom:14px"><span><b>You're offline.</b> Showing the plan saved on this device. ${qn?qn+' spend'+(qn>1?'s':'')+' will sync when you’re back online.':'Spends you log now will sync later.'} Maps, live ratings and family sync need signal.</span></div>`:'')+(v==='today'?viewToday():v==='queues'?viewQueues():v==='calendar'?viewCalendar():v==='planner'?viewPlanner():v==='mustdos'?viewMustdos():v==='dining'?viewDining():v==='budget'?viewBudget():v==='more'?viewMore():v==='transport'?viewTransport():viewSettings());
 if(v==='queues'){const so=$('#sort');if(so)so.value=S.sort;const cw=$('#crowd');if(cw)cw.value=ck(S.day);const s=$('#ch');if(s){ro=new ResizeObserver(drawChart);ro.observe(s)}}
 if(v==='planner'){const s=$('#pch');if(s){ro=new ResizeObserver(drawPlan);ro.observe(s)}}
 if(aid){const el=document.getElementById(aid);if(el){el.focus();if(sel&&el.setSelectionRange)try{el.setSelectionRange(sel[0],sel[1])}catch(e){}}}
 save();
}
let timer=null;
function setPlay(on){if(timer){clearInterval(timer);timer=null}$('#playb').textContent=on?'❚❚':'▶';$('#playb').setAttribute('aria-label',on?'Pause demo clock':'Play demo clock');if(on)timer=setInterval(()=>{if(S.clock>=1435){setPlay(false);return}S.clock+=5;render()},450)}
function openModal(pre){pre=pre||{};$('#sc').innerHTML=allCats().map(c=>`<option>${esc(c)}</option>`).join('');const m=S.clock;$('#sc').value=pre.cat||(m<630?'Breakfast':m<900?'Lunch':m>=1020?'Dinner':'Snacks and drinks');$('#sa').value=pre.amt||'';$('#sw').value=pre.where||'';$('#modal').classList.add('open');$('#sa').focus()}
const closeModal=()=>$('#modal').classList.remove('open');
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-a]');if(!t)return;const a=t.dataset.a,id=t.dataset.id,di=S.day;
 if(a==='dprev'&&S.day>0){S.follow=false;S.day--;S.qpark=null;render()}
 if(a==='dnext'&&S.day<DAYS.length-1){S.follow=false;S.day++;S.qpark=null;render()}
 if(a==='play')setPlay(!timer);
 if(a==='spend')openModal();
 if(a==='close')closeModal();
 if(a==='delx'){S.ex[di]=S.ex[di].filter(x=>x.id!==id);render()}
 if(a==='tick'){const i=S.it[di].find(x=>x.id===id);if(i)i.done=!i.done;render()}
 if(a==='deli'){S.it[di]=S.it[di].filter(x=>x.id!==id);render()}
 if(a==='qpark'){S.qpark=t.dataset.p;S.sel=null;render()}
 if(a==='sel'){S.sel=id;render()}
 if(a==='go'){S.sel=id;S.qpark=RID[id].park;location.hash='queues'}
 if(a==='addbest'){const r=RID[id];(S.it[di]||(S.it[di]=[])).push({id:uid(),t:+t.dataset.m,type:'ride',title:SHORT[r.id],ride:r.id,done:false});render()}
 if(a==='calday'){S.follow=false;S.day=+t.dataset.d;S.qpark=null;location.hash='today';render()}
 if(a==='ribit')location.hash='planner';
 if(a==='replan')openRP();
 if(a==='rpgo')rpCompute();
 if(a==='rpuse')rpApply(true);
 if(a==='rpkeep')rpApply(false);
 if(a==='rpclose')closeRP();
 if(a==='clearobs'){delete S.obs[di];render()}
 if(a==='delobs'){S.olog=(S.olog||[]).filter(o=>o.id!==id);render()}
 if(a==='planday')planDay(true);
 if(a==='alx'){S.alx=!S.alx;render()}
 if(a==='offline'){S.offline=!S.offline;if(!S.offline)syncQ();render()}
 if(a==='reset'){setPlay(false);S=seed();fill();tripPending=null;tripMsg='';applyTrip();syncLive();render()}
 if(a==='usehop'){S.pp[di]=[[ps(di)[0][0],0],[t.dataset.p,+t.dataset.h]];const hp=(S.it[di]||[]).find(x=>x.type==='hop'&&!x.done);if(hp)hp.t=+t.dataset.h;render()}
 if(a==='stay'){S.pp[di]=[[ps(di)[0][0],0]];render()}
 if(a==='mustdel'){S.must[di]=(S.must[di]||[]).filter(x=>x!==id);planDay()}
 if(a==='mtog'){const L=S.must[di]||(S.must[di]=[]);if(L.includes(id))S.must[di]=L.filter(x=>x!==id);else L.push(id);planDay()}
 if(a==='up'||a==='down'){const L=items(di),k=L.findIndex(x=>x.id===id),o=L[a==='up'?k-1:k+1];if(o){const tt=o.t;o.t=L[k].t;L[k].t=tt;render()}}
 if(a==='bday'){S.follow=false;S.day=+t.dataset.d;S.qpark=null;render()}
 if(a==='dmeal'){S.df.meal=t.dataset.m;render()}
 if(a==='dgps'){geoGet(true);render()}
 if(a==='dplan'){const r=REST[+t.dataset.n],ml=t.dataset.m;(S.it[di]||(S.it[di]=[])).push({id:uid(),t:ml==='Breakfast'?480:ml==='Lunch'?750:1110,type:'meal',title:ml+' at '+r.n,ride:null,done:false});render()}
 if(a==='dspend'){const r=REST[+t.dataset.n];openModal({amt:allIn(r),cat:t.dataset.m,where:r.n})}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeModal();closeRP();closeT3()}const t=e.target.closest&&e.target.closest('tr[data-a="sel"]');if(t&&(e.key==='Enter'||e.key===' ')){e.preventDefault();S.sel=t.dataset.id;render();const n=document.querySelector(`tr[data-id="${t.dataset.id}"]`);if(n)n.focus()}});
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal')closeModal()});
$('#rpm').addEventListener('click',e=>{if(e.target.id==='rpm')closeRP()});
document.addEventListener('input',e=>{
 const id=e.target.id;
 if(id==='clock'||id==='clockm'){S.clock=+e.target.value;render()}
 if(id==='q'){S.q=e.target.value;render()}
});
document.addEventListener('change',e=>{
 const id=e.target.id,f=e.target.dataset.f,di=S.day,v=e.target.value,el=e.target;
 if(f){
  const cur=ps(di);
  if(f==='pp1')S.pp[di]=v?[[v,0],...(cur[1]&&cur[1][0]!==v?[cur[1]]:[])]:[];
  if(f==='pp2'&&cur.length)S.pp[di]=v&&v!==cur[0][0]?[[cur[0][0],0],[v,cur[1]?.[1]||780]]:[[cur[0][0],0]];
  if(f==='pph'&&cur[1]&&v){const[h,m]=v.split(':').map(Number);S.pp[di]=[[cur[0][0],0],[cur[1][0],Math.max(480,Math.min(1200,h*60+m))]]}
  if(f==='cmp')S.cmp=v;
  if(f==='mustadd'&&v){(S.must[di]||(S.must[di]=[])).push(v);planDay();return}
  if(f==='itt'&&v){const it=S.it[di].find(x=>x.id===el.dataset.id);if(it)it.t=tIn(v)}
  if(f==='dfpark')S.df.park=v;
  if(f==='dftype')S.df.type=v;
  if(f==='dfmax')S.df.max=+v;
  if(f==='dfsort')S.df.sort=v;
  if(f==='dffrom'){S.df.from=v;if(v==='gps'){S.df.sort='near';geoGet(true)}}
  if(f==='exc'){const x=S.ex[di].find(x=>x.id===el.dataset.id);if(x)x.cat=v}
  if(f==='exa'){const x=S.ex[di].find(x=>x.id===el.dataset.id);const n=parseFloat(v);if(x&&n>=0)x.amt=Math.round(n*100)/100}
  if(f==='al'){const n=parseFloat(v);if(n>=0)S.alloc[el.dataset.c]=n}
  if(f==='daily'){const n=parseFloat(v);if(n>=50)S.daily=n}
  if(f==='cur')S.set.cur=el.checked;
  if(f==='rate'){const n=parseFloat(v);if(n>0)S.set.rate=n}
  if(f==='cd')S.crowd[+el.dataset.d]=v;
  if(f==='xpd'){S.xp=S.xp||{};S.xp[+el.dataset.d]=v}
  if(f==='epa')S.set.epa=el.checked;
  if(f==='wx')S.set.wx=el.checked;
  if(f==='saveall')S.set.saveall=el.checked;
  if(f==='live'){S.live=el.checked;S.follow=true;syncLive()}
  if(f==='offline'){S.offline=el.checked;if(!S.offline)syncQ()}
  if(f==='xb'){const n=parseFloat(v);if(n>=0)S.extra[el.dataset.c]=n}
  render();return;
 }
 if(id==='sort'){S.sort=e.target.value;render()}
 if(id==='mf'){S.mf=e.target.checked;render()}
 if(id==='crowd'){S.crowd[S.day]=e.target.value;render()}
});
document.addEventListener('submit',e=>{
 e.preventDefault();const di=S.day;
 if(e.target.id==='spendf'){const amt=parseFloat($('#sa').value);if(!(amt>0))return;(S.ex[di]||(S.ex[di]=[])).push({id:uid(),cat:$('#sc').value,where:$('#sw').value.trim(),amt:Math.round(amt*100)/100,t:S.clock,q:!!S.offline});closeModal();render()}
 if(e.target.id==='addf2'){const tv=tIn($('#at2').value||'12:00'),h=Math.floor(tv/60),mi=tv%60;const rid=$('#ar2')?.value;const name=$('#an2').value.trim();if(!rid&&!name)return;(S.it[di]||(S.it[di]=[])).push(rid?{id:uid(),t:h*60+mi,type:'ride',title:SHORT[rid],ride:rid,done:false}:{id:uid(),t:h*60+mi,type:$('#ay2').value,title:name,ride:null,done:false});render()}
 if(e.target.id==='addf'){const[h,mi]=($('#at').value||'12:00').split(':').map(Number);const name=$('#an').value.trim();if(!name)return;(S.it[di]||(S.it[di]=[])).push({id:uid(),t:h*60+mi,type:$('#ay').value,title:name,ride:null,done:false});render();const n=$('#an');if(n)n.focus()}
});
window.addEventListener('hashchange',render);
syncLive();
render();
}
