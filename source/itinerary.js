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
