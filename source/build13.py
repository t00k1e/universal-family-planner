"""build13: real park hours per day, and reminders (21-22 Dec 2026).

Run after build12.py. Safe to run again: each change is skipped if it is already there.
Then bump VERSION in build12.py and run it, so the version and offline cache move on.
"""
import pathlib

SRC = pathlib.Path(__file__).resolve().parent
APP = SRC.parent


def rep(s, a, b):
    if b in s:
        return s
    assert a in s, a[:90]
    return s.replace(a, b, 1)


js = (APP / 'app.js').read_text()
# Version 24 had a fixed 23:55 cap here; put it back to the original so the change below applies.
js = js.replace("S.clock=Math.max(420,Math.min(1435,n.min-n.min%5));", "S.clock=Math.max(420,Math.min(1380,n.min-n.min%5));")

# ---------- 1. Park hours ----------
# Times can now run past midnight (Islands and Studios close at 1 am on New Year's Eve), so fmt wraps at 24 h.
js = rep(js, "const fmt=m=>Math.floor(m/60)+':'+String(m%60).padStart(2,'0');",
         "const fmt=m=>{m=((m%1440)+1440)%1440;return Math.floor(m/60)+':'+String(m%60).padStart(2,'0')};")

PH = r"""
// ---- Park hours per day (build13) ----
// Published hours, checked 22 Dec 2026 (Universal via Inside the Magic, Pirates & Princesses). Other days use usual hours until you enter them on Plan.
const PKNOWN={'2026-12-31':{usf:[540,1500],ioa:[540,1500],epic:[600,1440]}};
const PH=(p,di)=>{const iso=DAYS[di]&&DAYS[di][0],u=S.hrs&&S.hrs[iso]&&S.hrs[iso][p];if(u)return u;const k=PKNOWN[iso]&&PKNOWN[iso][p];if(k)return k;return[PARKS[p].open,PARKS[p].close+(late(di)?60:0)]};
const phSrc=(p,di)=>{const iso=DAYS[di]&&DAYS[di][0];return S.hrs&&S.hrs[iso]&&S.hrs[iso][p]?'yours':PKNOWN[iso]&&PKNOWN[iso][p]?'published':'usual'};
const phTxt=(p,di)=>{const h=PH(p,di);return fmt(h[0])+'–'+(h[1]===1440?'midnight':fmt(h[1]))};
// A time typed before 5 am belongs to the night after the day (e.g. 1:00 after a late close).
const tIn=v=>{const[h,m]=v.split(':').map(Number);const t=h*60+m;return t<300?t+1440:t};
"""
js = rep(js, "const dLabel=iso=>", PH.lstrip('\n') + "const dLabel=iso=>")

R = [
    ("const hours=(r,di)=>[PARKS[r.park].open-(r.ee&&S.set.epa!==false?60:0),PARKS[r.park].close+(late(di)?60:0)];",
     "const hours=(r,di)=>{const h=PH(r.park,di);return[h[0]-(r.ee&&S.set.epa!==false?60:0),h[1]]};"),
    ("end=Math.min(PARKS[a].close,PARKS[b].close)+(late(di)?60:0);",
     "end=Math.min(PH(a,di)[1],PH(b,di)[1]);"),
    ("const segs=P.map(([p,f],i)=>{const s=Math.max(f,PARKS[p].open-60),e=i<P.length-1?P[i+1][1]:PARKS[p].close+(late(di)?60:0);return{p,s,e}});",
     "const segs=P.map(([p,f],i)=>{const s=Math.max(f,PH(p,di)[0]-60),e=i<P.length-1?P[i+1][1]:PH(p,di)[1];return{p,s,e}});"),
    ("if(cur<BAR1)h+=`<span class=\"bseg gap\" style=\"flex:${BAR1-cur}\"></span>`;",
     "if(cur<BAR1)h+=`<span class=\"bseg gap\" style=\"flex:${BAR1-cur}\"></span>`;// a late close simply runs the bar to the end"),
    ("if(p&&m>=PARKS[p].open-60&&m<PARKS[p].close+60)",
     "if(p&&m>=PH(p,di)[0]-60&&m<PH(p,di)[1]+60)"),
    ("return[Math.max(w[0],PARKS[p].open-(anyEE?60:0)),Math.min(w[1],PARKS[p].close+(late(di)?60:0))]}",
     "return[Math.max(w[0],PH(p,di)[0]-(anyEE?60:0)),Math.min(w[1],PH(p,di)[1])]}"),
    ("const s=i?f:PARKS[p].open-(anyEE?60:0),e=i<P.length-1?P[i+1][1]:PARKS[p].close+(late(di)?60:0);",
     "const s=i?f:PH(p,di)[0]-(anyEE?60:0),e=i<P.length-1?P[i+1][1]:PH(p,di)[1];"),
    ("ticks.filter(h=>h%every===0).map(h=>`<span style=\"left:${X(h*60)}%\">${h}</span>`)",
     "ticks.filter(h=>h%every===0).map(h=>`<span style=\"left:${X(h*60)}%\">${h%24}</span>`)"),
    # Plan chart axis runs to the latest close of the day.
    ("const di=S.day,o=420,c=1320,M={l:36,r:64,t:12,b:24};",
     "const di=S.day,o=420,c=Math.max(1320,...Object.keys(PARKS).map(p=>PH(p,di)[1])),M={l:36,r:64,t:12,b:24};"),
    # Demo clock reaches 23:55 (was 23:00).
    ("value=\"${fmt(Math.min(1380,S.clock+60)).padStart(5,'0')}\"", "value=\"${fmt(Math.min(1435,S.clock+60)).padStart(5,'0')}\""),
    ("S.clock=Math.max(420,Math.min(1380,n.min-n.min%5));", "S.clock=Math.max(420,Math.min(n.min>=1440?1560:1435,n.min-n.min%5));"),
    ('<input id="clockm" type="range" min="420" max="1380"', '<input id="clockm" type="range" min="420" max="1435"'),
    ("if(S.clock>=1380){setPlay(false);return}", "if(S.clock>=1435){setPlay(false);return}"),
    # Typed times after midnight stay on the same day.
    ("if(f==='itt'&&v){const it=S.it[di].find(x=>x.id===el.dataset.id);const[h,m]=v.split(':').map(Number);if(it)it.t=h*60+m}",
     "if(f==='itt'&&v){const it=S.it[di].find(x=>x.id===el.dataset.id);if(it)it.t=tIn(v)}"),
    ("if(e.target.id==='addf2'){const[h,mi]=($('#at2').value||'12:00').split(':').map(Number);",
     "if(e.target.id==='addf2'){const tv=tIn($('#at2').value||'12:00'),h=Math.floor(tv/60),mi=tv%60;"),
    # Hours editor in Plan's Day shape card.
    ("${b?`<p class=\"mute\" style=\"margin:10px 0 0\">${PARKS[a].short} to ${PARKS[b].short}: about ${travel(a,b)[0]} min by ${travel(a,b)[1]}</p>`:''}</div>",
     "${b?`<p class=\"mute\" style=\"margin:10px 0 0\">${PARKS[a].short} to ${PARKS[b].short}: about ${travel(a,b)[0]} min by ${travel(a,b)[1]}</p>`:''}${hoursEd(di)}</div>"),
    # Ride planner subtitle shows the park's hours that day.
    ("<h1>Ride planner</h1><p>${DAYS[di][1]} · ${esc(planText(di))} · ${CNAME[cr]} crowds",
     "<h1>Ride planner</h1><p>${DAYS[di][1]} · ${esc(planText(di))}${pd.includes(p)?' · '+PARKS[p].short+' open '+phTxt(p,di):''} · ${CNAME[cr]} crowds"),
    # Calendar cards show each park's hours.
    ("${esc(ps(i).map(x=>PARKS[x[0]].short).join(' + ')||(i===DAYS.length-1&&i>0?'Depart':'Rest'))}</span>",
     "${esc(ps(i).map(x=>PARKS[x[0]].short).join(' + ')||(i===DAYS.length-1&&i>0?'Depart':'Rest'))}</span>${ps(i).length?`<span class=\"mute\" style=\"font-size:13px\">${ps(i).map(x=>phTxt(x[0],i)).join(', ')}${ps(i).every(x=>phSrc(x[0],i)==='usual')?' (usual)':''}</span>`:''}"),
]
for a, b in R:
    js = rep(js, a, b)

HOURS_ED = r"""
function hoursEd(di){const P=ps(di);if(!P.length)return '';const near=DAYS[di][0]<=addDay(orlandoNow().date,21);
 const rows=P.map(([p])=>{const h=PH(p,di),src=phSrc(p,di);return `<div class="hrr"><span class="nw"><span class="pdot" style="background:var(--${p})"></span>${PARKS[p].short}</span><input type="time" step="900" value="${fmt(h[0]).padStart(5,'0')}" data-f="hro" data-p="${p}" aria-label="${PARKS[p].short} opens"><span class="mute">to</span><input type="time" step="900" value="${fmt(h[1]).padStart(5,'0')}" data-f="hrc" data-p="${p}" aria-label="${PARKS[p].short} closes"><span class="mute" style="font-size:13px">${src==='yours'?`your hours · <button type="button" class="lnk" data-a="hrreset" data-p="${p}">undo</button>`:src==='published'?'published hours':'usual hours, not checked'}</span></div>`}).join('');
 const any=P.some(([p])=>phSrc(p,di)==='usual');
 return `<div class="hrs"><div class="mute" style="font-size:13.5px;margin-bottom:4px">Park hours${S.set.epa!==false?' (early entry starts an hour before opening)':''}</div>${rows}${any&&near?`<p class="mute" style="font-size:13px;margin:4px 0 0">Holiday hours often run later. Check this day in the Universal app and type them here: plans, waits, Getting around and reminders all use them.</p>`:''}</div>`}
document.addEventListener('click',e=>{const t=e.target.closest('[data-a="hrreset"]');if(!t)return;const iso=DAYS[S.day][0];if(S.hrs&&S.hrs[iso]){delete S.hrs[iso][t.dataset.p];if(!Object.keys(S.hrs[iso]).length)delete S.hrs[iso]}render()});
document.addEventListener('change',e=>{const f=e.target.dataset&&e.target.dataset.f;if(f!=='hro'&&f!=='hrc')return;e.stopImmediatePropagation();const v=e.target.value;if(!v)return;
 const p=e.target.dataset.p,iso=DAYS[S.day][0],h=PH(p,S.day).slice();let t=tIn(v);if(f==='hro'){if(t>=1440)t-=1440;h[0]=Math.max(360,Math.min(t,h[1]-60))}else h[1]=Math.max(h[0]+60,Math.min(1560,t));
 S.hrs=S.hrs||{};S.hrs[iso]=Object.assign({},S.hrs[iso],{[p]:h});render()},true);
"""
if 'function hoursEd(' not in js:
    js = rep(js, "// ==== transport:start (build11)", HOURS_ED.lstrip('\n') + "// ==== transport:start (build11)")

# Getting around: leave-by uses the day's real opening; logic shared with reminders.
js = rep(js, "const epa=S.set&&S.set.epa!==false,open=PARKS[p].open-(epa?60:0),bus=p==='epic'?25:30,leave=open-bus-10,first=open-60;",
         "const epa=S.set&&S.set.epa!==false,{open,leave,first}=leaveBy(di);")
js = rep(js, "function tLeave(di){",
         "function leaveBy(di){const P=ps(di),p=P[0]&&P[0][0];if(!p||!PARKS[p])return null;const epa=S.set&&S.set.epa!==false,open=PH(p,di)[0]-(epa?60:0),bus=p==='epic'?25:30;return{p,open,leave:open-bus-10,first:open-60}}\nfunction tLeave(di){")
js = rep(js, "Allows 10 minutes for the queue at the stop. Estimate: check the bus times at the hotel desk.</p></div>`}",
         "Allows 10 minutes for the queue at the stop. Estimate: check the bus times at the hotel desk. <a href=\"#more\" data-a=\"remgo\">Reminders ›</a></p></div>`}")

# ---------- 2. Reminders ----------
REM = r"""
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
function remCheck(){const R=remSet();if(!R.on||liveState()!=='on')return;const n=orlandoNow(),di=tripIdx(n.date);if(di<0)return;
 S.remDone=S.remDone||{};const key=DAYS[di][0];const done=S.remDone[key]||(S.remDone[key]=[]);let fired=false;
 // Only reminders that came due in the last 10 minutes, so opening the app late doesn't replay the whole morning.
 for(const x of remList(di)){if(x.at<=n.min&&x.at>n.min-10&&!done.includes(x.k)){done.push(x.k);remToast(x);remNotify(x);fired=true;break}}
 for(const k in S.remDone)if(k<addDay(n.date,-2))delete S.remDone[k];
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
 L.push('END:VCALENDAR');return{txt:L.join('\r\n')+'\r\n',n}}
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
"""
if '// ==== reminders:start' not in js:
    js = rep(js, "// ==== transport:start (build11)", REM.lstrip('\n') + "// ==== transport:start (build11)")

# Reminders card on More, after Time.
js = rep(js, '  <div class="card"><h2>Add to your home screen</h2>${inst}',
         '  ${remCard()}\n  <div class="card"><h2>Add to your home screen</h2>${inst}')
# New trip dates and Reset clear reminders already sent.
js = rep(js, "S.obs={};S.olog=[];S.t3={};", "S.obs={};S.olog=[];S.t3={};S.hrs={};S.remDone={};")

# ---------- 3. Late nights (fixed 23 Dec) ----------
# After midnight on a late-close night (1 am on New Year's Eve) the trip day is still the evening before:
# the app, the clock and the reminders stay on it until 30 minutes after the last park closes.
LIVE = """function liveNow(){const n=orlandoNow();let di=tripIdx(n.date),min=n.min;
 if(n.min<300){const pi=tripIdx(addDay(n.date,-1));if(pi>=0){const P=ps(pi),lc=P.length?PH(P[P.length-1][0],pi)[1]:0;if(lc>1440&&n.min+1440<=lc+30){di=pi;min=n.min+1440}}}
 return{di,min,date:n.date}}
"""
js = rep(js, "function liveState(){if(!S.live)return 'demo';const n=orlandoNow(),i=tripIdx(n.date);return i<0?(n.date<DAYS[0][0]?'before':'after'):'on'}",
         LIVE + "function liveState(){if(!S.live)return 'demo';const n=liveNow(),i=n.di;return i<0?(n.date<DAYS[0][0]?'before':'after'):'on'}")
js = rep(js, " const n=orlandoNow();\n if(S.follow!==false)S.day=tripIdx(n.date);\n",
         " const n=liveNow();\n if(S.follow!==false)S.day=n.di;\n")
js = rep(js, "function remCheck(){const R=remSet();if(!R.on||liveState()!=='on')return;const n=orlandoNow(),di=tripIdx(n.date);if(di<0)return;",
         "function remCheck(){const R=remSet();if(!R.on||liveState()!=='on')return;const n=liveNow(),di=n.di;if(di<0)return;")
js = rep(js, "for(const k in S.remDone)if(k<addDay(n.date,-2))delete S.remDone[k];",
         "for(const k in S.remDone)if(k<addDay(n.date,-3))delete S.remDone[k];")
# Calendar files: fold lines over 75 characters, as the calendar format requires.
js = rep(js, " L.push('END:VCALENDAR');return{txt:L.join('\\r\\n')+'\\r\\n',n}}",
         " L.push('END:VCALENDAR');const fold=l=>{const o=[];while(l.length>74){o.push(l.slice(0,74));l=' '+l.slice(74)}o.push(l);return o.join('\\r\\n')};return{txt:L.map(fold).join('\\r\\n')+'\\r\\n',n}}")

(APP / 'app.js').write_text(js)

css = (APP / 'app.css').read_text()
CSS = """
/* build13: park hours editor and reminder toast */
.hrs{margin-top:12px;border-top:1px solid var(--line);padding-top:10px}
.hrr{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:4px 0}
.hrr input[type=time]{width:auto;min-width:6.5em}
.lnk{background:none;border:0;padding:0;color:var(--sea2);font:inherit;text-decoration:underline;cursor:pointer;min-height:0}
.remtoast{position:fixed;left:12px;right:12px;top:calc(env(safe-area-inset-top) + 10px);z-index:60;display:none;gap:12px;align-items:center;justify-content:space-between;background:var(--bg);color:var(--ink);border-radius:14px;padding:12px 14px;box-shadow:0 8px 30px rgba(0,0,0,.18);max-width:520px;margin:0 auto}
.remtoast.open{display:flex}
"""
if '/* build13:' not in css:
    css += CSS
(APP / 'app.css').write_text(css)

idx = (APP / 'index.html').read_text()
idx = idx.replace('<input id="clock" type="range" min="420" max="1380"', '<input id="clock" type="range" min="420" max="1435"')
(APP / 'index.html').write_text(idx)
print('build13 ok')
