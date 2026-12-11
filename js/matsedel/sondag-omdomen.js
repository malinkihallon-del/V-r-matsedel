/* Söndagskort, omdömen och receptsteg */
// ----- söndagskort
const SUN_K='matsedel-sun';
function sunTarget(now){now=now||new Date();const dw=now.getDay();if(dw!==0&&dw!==1)return null;const t=new Date(now);if(dw===0)t.setDate(t.getDate()+1);const iw=isoWeek(t);return {...iw,next:dw===0};}
function sunState(){try{return JSON.parse(localStorage.getItem(SUN_K)||'{}')||{};}catch(e){return {};}}
function sunSet(o){try{localStorage.setItem(SUN_K,JSON.stringify({...sunState(),...o}));}catch(e){}}
function sunData(T){const {y,w}=T;const mon=isoMonday(y,w);const W=getWeek(y,w);const iso=d=>addDays(mon,d).toISOString().slice(0,10);const a=iso(0),b=iso(6);
  const days=[...Array(7)].map((_,d)=>{const dt=addDays(mon,d);return {d,dt,ms:W?W.m.filter(x=>x[0]===d&&x[1]==='m').map(x=>x[2]):[]};});
  const ev=[];for(const l of home.lists){if(l.kind==='hand')for(const e of l.ev||[])if(e.d&&e.d>=a&&e.d<=b)ev.push(e);}ev.sort((p,q)=>p.d.localeCompare(q.d));
  let hw=null;const X=home.lists.find(x=>x.kind==='laxa');if(X){try{lkHwNorm(X);}catch(e){}const H=X.hw||{};for(const o of [{dt:H.dt,p:H.p,wk:H.wk},...(H.old||[])])if(o&&o.dt&&o.dt>=a&&o.dt<=b&&o.p){hw=o;break;}}
  const info=[];try{for(const c of holCatList()){const f=c.L[0];if(f.bd&&c.nd&&c.nd>=a&&c.nd<=b)info.push({d:c.nd,t:'🎂 '+f.bd.n+' fyller '+holBdAge(f.bd.b,c.nd)});}}catch(e){}
  for(let d=0;d<7;d++){const dt=addDays(mon,d);try{const H=holidays(dt.getUTCFullYear());const k=String(dt.getUTCMonth()+1).padStart(2,'0')+'-'+String(dt.getUTCDate()).padStart(2,'0');if(H[k])info.push({d:iso(d),t:H[k][0]+' '+H[k][1]});}catch(e){}}
  info.sort((p,q)=>p.d.localeCompare(q.d));
  return {mon,days,ev,hw,info,full:days.every(x=>x.ms.length)};}
function sunWd(iso){const [y,m,d]=iso.split('-').map(Number);const dt=new Date(y,m-1,d);return DAYS3[(dt.getDay()+6)%7]+' '+d;}
function sunOpen(T){T=T||sunTarget();if(!T)return;const D=sunData(T);const k=T.y+'-'+T.w;sunSet({seen:k});
  const row=(l,r,cls,at)=>`<div class="sun-r${cls?' '+cls:''}"${at||''}><span class="sun-d">${l}</span><span class="sun-t">${r}</span></div>`;
  let h=`<h2>${T.next?'Nästa vecka':'Den här veckan'}</h2><div class="small muted" style="margin:-6px 0 12px">Vecka ${T.w} · ${fmtRange(T.y,T.w)}</div>`;
  h+=`<div class="sun-s">Middagar</div><div class="sun-c">`+D.days.map(x=>x.ms.length?row(DAYS3[x.d]+' '+x.dt.getUTCDate(),esc(x.ms.join(' / '))):row(DAYS3[x.d]+' '+x.dt.getUTCDate(),canWrite?'<span class="sun-add">+ Planera</span>':'<span class="muted">–</span>','sun-e'+(canWrite?' sun-tap':''),canWrite?` data-sund="${x.d}" role="button" tabindex="0"`:'')).join('')+`</div>`;
  if(D.ev.length||D.hw){h+=`<div class="sun-s">Skola &amp; förskola</div><div class="sun-c">`;if(D.hw)h+=row('Läxa',esc(D.hw.p));
    h+=D.ev.map(e=>row(sunWd(e.d),esc(e.t)+([e.w?LK_W[e.w]:'',e.tk?'🎒 '+e.tk:''].filter(Boolean).length?`<small>${esc([e.w?LK_W[e.w]:'',e.tk?'🎒 '+e.tk:''].filter(Boolean).join(' · '))}</small>`:''))).join('')+`</div>`;}
  if(D.info.length)h+=`<div class="sun-s">Bra att veta</div><div class="sun-c">`+D.info.map(x=>row(sunWd(x.d),esc(x.t))).join('')+`</div>`;
  h+=canWrite?`<button type="button" class="btn primary" id="sunOk" style="width:100%;margin-top:14px">Klar för veckan</button><button type="button" class="sun-later" id="sunLater">Senare</button>`:`<button type="button" class="btn" id="sunOk" style="width:100%;margin-top:14px;justify-content:center">Stäng</button>`;
  const bg=sheet(h,'Veckan');bg.classList.add('sun-sheet');
  bg.querySelector('#sunOk').onclick=()=>{sunSet({done:k});bg.remove();};
  {const L=bg.querySelector('#sunLater');if(L)L.onclick=()=>{try{sessionStorage.setItem(SUN_K,k);}catch(e){}bg.remove();};}
  bg.querySelectorAll('[data-sund]').forEach(el=>el.onclick=()=>{const d=+el.dataset.sund;bg.remove();quickEdit(null,T.y,T.w,d);
    let n=0;const iv=setInterval(()=>{n++;if(document.querySelector('.qesheet')&&n<2400)return;if(!document.querySelector('.qesheet')){clearInterval(iv);setTimeout(()=>{if(!document.querySelector('.sheetbg,.ie-card'))sunOpen(T);},250);}},300);});}
function sunMaybe(){return false;const T=sunTarget();if(!T||dbState!=='ok')return false;const k=T.y+'-'+T.w;const S=sunState();
  if(canWrite){if(S.done===k)return true;try{if(sessionStorage.getItem(SUN_K)===k)return true;}catch(e){}if(S.seen===k&&sunData(T).full)return true;}
  else if(S.seen===k)return true;
  if(editing||document.querySelector('.sheetbg,.ie-card')||inputFocused())return false;sunOpen(T);return true;}
let sunTries=0;function sunKick(){if(window._sunDone)return;const go=()=>{if(window._sunDone)return;if(sunMaybe()){window._sunDone=1;return;}if(++sunTries<20)setTimeout(go,3000);};setTimeout(go,1800);}

// ----- omdömen (frågan efter middagen)
let meOwner=true,meId='',fbUser=null;const FB_START='2026-11-23';const FB_RL={3:['😋','Jättegott'],2:['🙂','Helt okej'],1:['😕','Inte så']};
// ----- vem använder den här enheten (valet sparas bara här och synkas inte)
const VEM_K='matsedel-vem',VEM={malin:'Malin',lee:'Lee'};
try{const v=localStorage.getItem(VEM_K);if(VEM[v])meId=v;}catch(e){}
// gamla omdömen har id från Claude: de som tyckt till om veckan eller önskat var Lee
function leeIds(){const S=new Set();for(const e of home.wfb||[])for(const o of Object.values(e.days))if(o.u&&!VEM[o.u])S.add(o.u);for(const x of home.soon||[])if(x.by&&!VEM[x.by])S.add(x.by);return S;}
function fbWho(u){if(VEM[u])return u;if(!u||u==='me')return 'malin';const L=leeIds();return !L.size||L.has(u)?'lee':'malin';}
function fbMine(u){if(!meId)return false;return u===meId||(VEM[meId]?fbWho(u)===meId:u==='me');}
function vemSet(v){if(!VEM[v])return;meId=v;try{localStorage.setItem(VEM_K,v);}catch(e){}toast('Den här enheten är '+VEM[v]+'s');keepScroll(render);}
function vemHTML(){return `<div class="card vem-card"><b>Vem använder den här enheten?</b><p class="small muted">Så får ni var sin fråga om middagen och ser vem som har kommenterat.</p><div class="vem-b">${Object.entries(VEM).map(([k,n])=>`<button type="button" class="btn${meId===k?' primary':''}" data-vem="${k}">${n}</button>`).join('')}</div></div>`;}
function vemBox(box){if(!box||fbUser)return;box.innerHTML=vemHTML();box.onclick=e=>{if(e.target.closest('[data-vem]'))setTimeout(()=>{box.innerHTML=vemHTML();},0);};}
function vemMount(){if(fbUser||meId||!canWrite||!syOn()||editing||!(route.tab==='vecka'||route.tab==='hemma')||(route.view&&route.view!=='month'))return;const v=$('#view');if(!v||v.querySelector('.vem-card'))return;v.insertAdjacentHTML('afterbegin',vemHTML());}
document.addEventListener('click',e=>{const b=e.target.closest('[data-vem]');if(b)vemSet(b.dataset.vem);});
function fbFull(x){let t=x.t.trim();const n=(x.nt||'').trim();if(n)t+=/^(med|och|&|with|,)\s/i.test(n)?' '+n:' – '+n;const ex=[...(x.tb||[]),...(x.gr||[]),...(x.sa||[])].map(z=>typeof z==='string'?z:(z&&z.t)||'').filter(z=>z&&!t.toLowerCase().includes(z.toLowerCase())).map((z,i)=>i?z.toLowerCase():z.toLowerCase());if(ex.length)t+=(/\smed\s/i.test(t)?', ':' med ')+(ex.length>1?ex.slice(0,-1).join(', ')+' och '+ex[ex.length-1]:ex[0]);return t;}
function fbDate(x){const d=addDays(isoMonday(x.y,x.w),x.d);return d.toISOString().slice(0,10);}
function fbReady(x){const m=isoMonday(x.y,x.w);const d=addDays(m,x.d);return new Date(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate(),16)<=new Date();}
function fbOk(x){const nm=mealName(x);if(!nm||RK_TAKE.test(nm))return null;const g=groupDishes([x])[0];if(!g||['rest','hos','snabb'].includes(g.k)||g.c==='ö'||NOSUGGEST.test(g.t)||/^sunday dinner$|\bosv\b/i.test(g.t))return null;return g;}
function fbPending(){if(!meId)return [];const mine=new Set((home.fb||[]).filter(f=>fbMine(f.u)).map(f=>f.y+'-'+f.w+'-'+f.d+'|'+f.k));const out=[];
  for(const x of allMeals()){if(x.s!=='m'||!fbReady(x)||fbDate(x)<FB_START)continue;const g=fbOk(x);if(!g)continue;const id=x.y+'-'+x.w+'-'+x.d+'|'+g.key;if(mine.has(id))continue;mine.add(id);out.push({x,g,t:mealName(x)});}
  return out.sort((a,b)=>(a.x.y*1000+a.x.w*10+a.x.d)-(b.x.y*1000+b.x.w*10+b.x.d));}
function fbOf(k){const KS=aliasFrom(k);return (home.fb||[]).filter(f=>KS.includes(f.k)&&(f.r||f.c)).sort((a,b)=>b.at.localeCompare(a.at));}
function fbLoves(k){const L=fbOf(k).filter(f=>f.r);return !!(L[0]&&L[0].r===3);}
const fbNames={};async function fbName(id){if(fbNames[id])return fbNames[id];let n='';try{if(fbUser&&fbUser.profiles){const ps=await fbUser.profiles([id]);n=(ps&&ps[id]&&ps[id].name||'').split(' ')[0];}}catch(e){}fbNames[id]=n;return n;}
const fbNm=id=>fbNames[id]||(fbUser?(meOwner?'Han':'Hon'):VEM[fbWho(id)]);
function fbOpen(){const P=fbPending();if(!P.length)return;let i=0;
  const draw=()=>{const it=P[i];if(!it){bg.remove();toast('Tack! 💛');return;}let pick=0;
    const dt=addDays(isoMonday(it.x.y,it.x.w),it.x.d);const today=fbDate(it.x)===isoDay();
    bg.querySelector('.fb-body').innerHTML=`<div class="small muted" style="margin:-4px 2px 4px">${today?'Ikväll':DAYN[it.x.d]+' '+dt.getUTCDate()+' '+MONS[dt.getUTCMonth()]}${P.length>1?' · '+(i+1)+' av '+P.length:''}</div><h2 style="margin:0 0 8px">Vad tyckte du om middagen?</h2><div class="fb-meal">${esc(fbFull(it.x))}<div style="margin-top:4px"><a class="glink-t wq-g" href="${recLink(it.t)}" target="_blank" rel="noopener">🔎 Vad är det?</a></div></div>
      <div class="fb-opts">${[3,2,1].map(r=>`<button type="button" data-fbr="${r}"><span>${FB_RL[r][0]}</span>${FB_RL[r][1]}</button>`).join('')}</div>
      <textarea id="fbC" rows="2" maxlength="500" placeholder="Kommentar (om du vill) – t.ex. mer chili nästa gång" style="width:100%;box-sizing:border-box;margin-top:12px"></textarea>
      <button type="button" class="fbe-cam" id="fbCam">Ladda upp bild</button><button type="button" class="btn primary" id="fbOk" style="width:100%;margin-top:10px;justify-content:center" disabled>Spara</button><button type="button" class="sun-later" id="fbSkip">Hoppa över</button>`;
    const B=bg.querySelector('.fb-body'),ok=B.querySelector('#fbOk'),ta=B.querySelector('#fbC');const pimg=[];const upd=()=>{ok.disabled=!pick&&!ta.value.trim()&&!pimg.length;};ta.oninput=upd;
    B.querySelector('#fbCam').onclick=()=>fbPhoto(id=>{pimg.length=0;pimg.push(id);B.querySelector('#fbCam').textContent='Bild vald ✓';upd();});
    B.querySelectorAll('[data-fbr]').forEach(b=>b.onclick=()=>{pick=+b.dataset.fbr;B.querySelectorAll('[data-fbr]').forEach(z=>z.classList.toggle('on',z===b));upd();});
    const save=r=>{(home.fb=home.fb||[]).push({id:uid(),u:meId,y:it.x.y,w:it.x.w,d:it.x.d,t:it.t,k:it.g.key,r,c:r===0?'':ta.value.trim().slice(0,500),...(pimg.length?{img:[...pimg]}:{}),at:new Date().toISOString()});saveHome('fb',true);i++;draw();};
    ok.onclick=()=>save(pick);B.querySelector('#fbSkip').onclick=()=>{if(pimg.length)save(pick);else save(0);};};
  const bg=sheet('<div class="fb-body"></div>','Omdöme');bg.classList.add('fb-sheet');draw();}
function fbPhoto(cb){const inp=document.createElement('input');inp.type='file';inp.accept='image/*';inp.style.display='none';document.body.appendChild(inp);
  inp.onchange=async()=>{const f=inp.files&&inp.files[0];inp.remove();if(!f)return;try{toast('Sparar bilden…');const id=await storeImg(f,'fb');cb(id);}catch(e){toast('Bilden kunde inte sparas');}};inp.click();}
function fbEveState(){if(!meId||!canWrite||!db)return null;const nd=new Date();if(nd.getHours()<17)return null;const td=isoDay();
  for(const x of allMeals()){if(x.s!=='m'||fbDate(x)!==td||!fbReady(x))continue;const g=fbOk(x);if(!g)continue;
    const f=(home.fb||[]).find(f=>fbMine(f.u)&&f.y===x.y&&f.w===x.w&&f.d===x.d&&f.k===g.key)||null;return {it:{x,g,t:mealName(x)},f};}
  return null;}
function fbEveSkip(){try{return localStorage.getItem('matsedel-fbe-x')||'';}catch(e){return '';}}
function fbEveHTML(){const S=fbEveState();if(!S)return '';const {it,f}=S;if(f&&(f.img||[]).length)return '';if(fbEveSkip()===it.x.y+'-'+it.x.w+'-'+it.x.d)return '';
  if(!f)return `<div class="card fbe"><div class="fbe-s">Hur var middagen?</div><div class="fbe-n">${esc(fbFull(it.x))}</div><div class="fbe-b">${[3,2,1].map(r=>`<button type="button" data-fber="${r}">${FB_RL[r][0]} ${FB_RL[r][1]}</button>`).join('')}</div><button type="button" class="fbe-x" data-fbex>Inte nu</button></div>`;
  return `<div class="card fbe"><div class="fbe-n">Tack! Vill du lägga till en bild på ${esc(it.t)}?</div><div class="fbe-b"><button type="button" data-fbecam>Ladda upp bild</button><button type="button" data-fbex>Nej tack</button></div></div>`;}
function fbEveMount(){if(editing||!(route.tab==='vecka'||route.tab==='hemma')||(route.view&&route.view!=='month'))return;const v=$('#view');if(!v)return;v.querySelectorAll('.fbe').forEach(e=>e.remove());const h=fbEveHTML();if(h)v.insertAdjacentHTML('afterbegin',h);}
document.addEventListener('click',e=>{
  const rb=e.target.closest('[data-fber]');if(rb){const S=fbEveState();if(!S||S.f)return;const it=S.it;(home.fb=home.fb||[]).push({id:uid(),u:meId,y:it.x.y,w:it.x.w,d:it.x.d,t:it.t,k:it.g.key,r:+rb.dataset.fber,c:'',at:new Date().toISOString()});saveHome('fb',true);fbEveMount();return;}
  if(e.target.closest('[data-fbex]')){const S=fbEveState();if(S){try{localStorage.setItem('matsedel-fbe-x',S.it.x.y+'-'+S.it.x.w+'-'+S.it.x.d);}catch(_){}}fbEveMount();return;}
  if(e.target.closest('[data-fbecam]')){const S=fbEveState();if(!S||!S.f)return;fbPhoto(id=>{S.f.img=[id];saveHome('fb',true);fbEveMount();toast('Bilden är sparad');});return;}
  const pb=e.target.closest('[data-fbp]');if(pb){const f=(home.fb||[]).find(z=>z.id===pb.dataset.fbp);if(!f||!(f.img||[]).length)return;const dt=f.y?addDays(isoMonday(f.y,f.w),f.d):null;
    const own=canWrite&&(f.u===meId||meOwner);
    const bg=sheet(`<img class="fbp-big" data-img="${esc(f.img[0])}" alt="" ${imgCache.get(f.img[0])?'src="'+imgCache.get(f.img[0])+'"':''}><div class="small muted" style="margin:8px 2px 0">${dt?dt.getUTCDate()+' '+MONS[dt.getUTCMonth()]+' '+dt.getUTCFullYear():''}${f.r?' · '+FB_RL[f.r][0]+' '+FB_RL[f.r][1]:''}</div>${f.c?`<p style="margin:6px 2px">${esc(f.c)}</p>`:''}${(home.fb||[]).filter(o=>o!==f&&o.k===f.k&&o.c&&o.y===f.y&&o.w===f.w&&o.d===f.d).slice(0,3).map(o=>`<p style="margin:6px 2px"><b>${fbMine(o.u)?'Du':esc(fbNm(o.u))}:</b> ”${esc(o.c)}”</p>`).join('')}<div class="tagbtns">${own?'<button class="btn" id="fbpDel">Ta bort bilden</button>':''}<button class="btn primary" data-close>Stäng</button></div>`,'Bild');
    loadImg(f.img[0]);const d=bg.querySelector('#fbpDel');if(d)d.onclick=()=>{for(const id of f.img)db&&db.doc('bilder/'+id).delete().catch(()=>{});f.img=[];saveHome('fb',true);bg.remove();toast('Bilden är borttagen');if(!editing)keepScroll(render);};}
});
function fbPhDays(k){const KS=aliasFrom(k);const S=new Set();for(const f of (home.fb||[]))if(KS.includes(f.k)&&(f.img||[]).length)S.add(f.y+'-'+f.w+'-'+f.d);return S;}
function fbPhotosHTML(k){const KS=aliasFrom(k);const L=(home.fb||[]).filter(f=>KS.includes(f.k)&&(f.img||[]).length).sort((a,b)=>b.at.localeCompare(a.at));if(!L.length)return '';
  return `<div class="card fb-ph"><div class="rt-h">Så blev den hos oss</div><div class="fbp-g">${L.slice(0,12).map(f=>{const dt=f.y?addDays(isoMonday(f.y,f.w),f.d):null;return `<button type="button" class="fbp" data-fbp="${esc(f.id)}">${imgTag(f.img[0],'fbp-i')}<span>${dt?dt.getUTCDate()+' '+MONS[dt.getUTCMonth()]:''}${f.r?' · '+FB_RL[f.r][0]:''}</span>${f.c?`<small>${esc(f.c)}</small>`:''}${(home.fb||[]).filter(o=>o!==f&&KS.includes(o.k)&&o.c&&o.y===f.y&&o.w===f.w&&o.d===f.d).slice(0,2).map(o=>`<small>${fbMine(o.u)?'Du':esc(fbNm(o.u))}: ”${esc(o.c)}”</small>`).join('')}</button>`;}).join('')}</div></div>`;}
const _render0=render0;render0=function(){const r=_render0.apply(this,arguments);try{holAutoSync();fbEveMount();hemBk();vemMount();}catch(e){}try{const rk=!!document.querySelector('.rk2-top');document.body.classList.toggle('hd-slim',!!document.querySelector('.rattact,.abar'));document.body.classList.toggle('hd-hol',!!(route&&route.view==='hogtid'&&route.id&&route.id!=='kbd'&&document.querySelector('.hl-ph')));}catch(e){}return r;};
function hemBk(){if(editing||route.tab!=='hemma'||(route.view&&route.view!=='month'))return;const v=$('#view');if(!v||v.querySelector('.bkrow'))return;const h=backupPromptHTML();if(h){v.insertAdjacentHTML('afterbegin',h);bindBackupPrompt(v);}}
function yrDishes(yr,pred){const L=allMeals().filter(x=>(x.s==='m'||x.s==='e')&&pred(x)&&fbOk(x));return groupDishes(L);}
function yearSheet(){const yr=today.getFullYear(),ys=String(yr);const inY=x=>fbDate(x).slice(0,4)===ys&&fbDate(x)<=isoDay();
  const G=yrDishes(yr,inY);const nd=new Set(allMeals().filter(x=>x.s==='m'&&inY(x)).map(fbDate)).size;
  if(!G.length){toast('Inget att visa för året än');return;}
  const before=new Set(allMeals().filter(x=>x.s==='m'&&fbDate(x).slice(0,4)<ys).map(x=>famOf(mealName(x)).key));
  const cnt=g=>g.all.filter(inY).length;
  const top=[...G].sort((a,b)=>cnt(b)-cnt(a)).slice(0,5);
  const nw=G.filter(g=>!before.has(g.key)&&cnt(g)>=2).sort((a,b)=>cnt(b)-cnt(a)).slice(0,5);
  const kids=G.filter(g=>kidOf(g.key)==='yum').sort((a,b)=>cnt(b)-cnt(a)).slice(0,5);
  const ph=(home.fb||[]).filter(f=>(f.img||[]).length&&f.y&&String(addDays(isoMonday(f.y,f.w),f.d).getUTCFullYear())===ys).sort((a,b)=>(b.r||0)-(a.r||0)||b.at.localeCompare(a.at)).slice(0,6);
  const row=(g,i)=>`<div class="yr-r">${i!==undefined?'<b>'+(i+1)+'</b>':''}<span>${esc(g.t)}</span><small>${cnt(g)} ggr</small></div>`;
  const sec=(t,L,f)=>L.length?`<div class="yr-h">${t}</div>${L.map(f).join('')}`:'';
  const bg=sheet(`<h2>Det här åt ni ${yr}</h2><div class="small muted" style="margin:-6px 0 8px">${nd} planerade middagar, ${G.length} olika rätter</div>${sec('Mest lagat',top,(g,i)=>row(g,i))}${sec('Nya i år som blev återkommande',nw,g=>row(g))}${sec('Barnens favoriter',kids,g=>row(g))}${ph.length?`<div class="yr-h">Bilder från året</div><div class="fbp-g">${ph.map(f=>{const dt=addDays(isoMonday(f.y,f.w),f.d);return `<button type="button" class="fbp" data-fbp="${esc(f.id)}">${imgTag(f.img[0],'fbp-i')}<span>${esc(f.t||'')} · ${dt.getUTCDate()} ${MONS[dt.getUTCMonth()]}</span></button>`;}).join('')}</div>`:''}<button class="btn primary" data-close style="width:100%;margin-top:14px;justify-content:center">Stäng</button>`,'Året i mat');}
function tidyKept(){return home.tk||[];}
function tidyList(){const lim=Date.now()-365*864e5;const G=yrDishes(0,()=>true);
  return G.filter(g=>g.all.filter(x=>x.s==='m').length===1&&g.n===1&&!recOf(g.key)&&rateOf(g.key)!=='fav'&&kidOf(g.key)!=='yum'&&!hidHas(g.t)&&!tidyKept().includes(g.key)&&new Date(fbDate(g.last)+'T12:00').getTime()<lim&&!fbOf(g.key).length).sort((a,b)=>fbDate(a.last)<fbDate(b.last)?-1:1);}
function tidySheet(){const L=tidyList();if(!L.length){toast('Inget att städa – allt har lagats mer än en gång eller nyligen');return;}let lim=30;
  const bg=sheet(`<h2>Städa gamla rätter</h2><div class="small muted" style="margin:-6px 0 8px">Rätter ni bara lagat en gång för mer än ett år sedan, utan recept. Svep åt höger för att behålla, åt vänster för att dölja ur förslagen – eller dölj alla på en gång. Det delas med Lee.</div><button type="button" class="btn" id="tdAll" style="width:100%;margin-bottom:8px;justify-content:center"></button><div id="tdB"></div><button class="btn primary" data-close style="width:100%;margin-top:12px;justify-content:center">Klar</button>`,'Städa');
  const B=bg.querySelector('#tdB');const draw=()=>{const vis=L.slice(0,lim);B.innerHTML=vis.map((g,i)=>{const dt=new Date(fbDate(g.last)+'T12:00');return `<div class="td-r" data-td="${i}"><span>${esc(g.t)}</span><small>${dt.getDate()} ${MONS[dt.getMonth()]} ${dt.getFullYear()}</small></div>`;}).join('')+(L.length>lim?`<button type="button" class="link" id="tdM" style="margin-top:8px">Visa fler (${L.length-lim})</button>`:'');
    swipeDel(B,'.td-r',el=>{const g=vis[+el.dataset.td];const k=hidNorm(g.t);if(!home.hid.some(z=>z.t===k))home.hid.push({t:k});saveHome('hid');L.splice(L.indexOf(g),1);rkVer++;cache=null;
      toastUndo('Dold',()=>{home.hid=home.hid.filter(z=>z.t!==k);saveHome('hid');rkVer++;cache=null;L.push(g);L.sort((a,b)=>fbDate(a.last)<fbDate(b.last)?-1:1);if(bg.isConnected)draw();});draw();},el=>{const g=vis[+el.dataset.td];home.tk=[...tidyKept().filter(z=>z!==g.key),g.key];saveHome('tk');L.splice(L.indexOf(g),1);
      toastUndo('Behålls',()=>{home.tk=tidyKept().filter(z=>z!==g.key);saveHome('tk');L.push(g);L.sort((a,b)=>fbDate(a.last)<fbDate(b.last)?-1:1);if(bg.isConnected)draw();});draw();});
    const m=B.querySelector('#tdM');if(m)m.onclick=()=>{lim+=30;draw();};const ab=bg.querySelector('#tdAll');ab.hidden=!L.length;ab.textContent='Dölj alla '+L.length+' rätter';ab.onclick=()=>{const all=L.splice(0);const add=[];for(const g of all){const k=hidNorm(g.t);if(!home.hid.some(z=>z.t===k)){home.hid.push({t:k});add.push(k);}}saveHome('hid');rkVer++;cache=null;
      toastUndo(all.length+' rätter dolda',()=>{home.hid=home.hid.filter(z=>!add.includes(z.t));saveHome('hid');rkVer++;cache=null;L.push(...all);L.sort((a,b)=>fbDate(a.last)<fbDate(b.last)?-1:1);if(bg.isConnected)draw();});draw();};};draw();}
document.addEventListener('click',e=>{if(e.target.closest('[data-yearbk]')){yearSheet();return;}if(e.target.closest('[data-tidy]')){tidySheet();return;}});
let fbTries=0;function fbKick(){if(window._fbDone)return;const go=()=>{if(window._fbDone)return;if(meOwner||!canWrite||!meId){window._fbDone=1;return;}
  if(!fbPending().length){window._fbDone=1;return;}if(editing||document.querySelector('.sheetbg,.ie-card')||inputFocused()){if(++fbTries<40)setTimeout(go,3000);return;}window._fbDone=1;fbOpen();};setTimeout(go,2600);}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&window._fbDone&&!meOwner&&canWrite&&!document.querySelector('.sheetbg,.ie-card')&&fbPending().length){fbOpen();}});
function fbSeenTs(){try{return localStorage.getItem('matsedel-fb-seen')||'';}catch(e){return '';}}
function fbNew(){if(!meOwner)return [];const ts=fbSeenTs();return [...(home.fb||[]).filter(f=>!fbMine(f.u)&&(f.r||f.c)&&f.at>ts).map(f=>({...f,html:fbLine(f)})),...(home.soon||[]).filter(x=>x.by&&!fbMine(x.by)&&x.at>ts&&x.at>wishSeenTs()).map(x=>({t:x.t,u:x.by,at:x.at,wid:x.id,html:'💭 Önskar sig den'+(x.note?' · <span class="fb-q">”'+esc(x.note)+'”</span>':'')}))].sort((a,b)=>b.at.localeCompare(a.at));}
function fbLine(f){return `${f.r?FB_RL[f.r][0]+' ':''}${f.c?'<span class="fb-q">”'+esc(f.c)+'”</span>':FB_RL[f.r]?esc(FB_RL[f.r][1]):''}`;}
function fbCardHTML(){const N=fbNew();if(!N.length)return '';const who=fbNm(N[0].u);
  return `<div class="card fb-card"><div class="fb-ct">💬 Nytt från ${esc(who)}</div>${N.slice(0,6).map(f=>`<button type="button" class="fb-it" ${f.wid?`data-fbw="${f.wid}"`:`data-fbk="${esc(f.t)}"`}><b>${esc(f.t)}</b><span>${f.html}</span></button>`).join('')}<button type="button" class="sun-later" id="fbSeen" style="margin-top:4px">Okej, sett</button></div>`;}
function fbBind(v,rer){const b=v.querySelector('#fbSeen');if(b)b.onclick=()=>{const N=fbNew();if(N[0])try{localStorage.setItem('matsedel-fb-seen',N[0].at);}catch(e){}rer();fbDot();};
  v.querySelectorAll('[data-fbk]').forEach(x=>x.onclick=()=>dishAct(x.dataset.fbk,''));v.querySelectorAll('[data-fbw]').forEach(x=>x.onclick=()=>{const w=home.soon.find(z=>z.id===x.dataset.fbw);if(w)openWishEdit(w,()=>keepScroll(()=>render0()));});
  const N=fbNew();const ids=[...new Set(N.map(f=>f.u))].filter(id=>fbNames[id]===undefined);if(ids.length)Promise.all(ids.map(fbName)).then(()=>{if(route.tab==='recept'&&fbNew().length)rer();});}
function fbDot(){const b=document.querySelector('.tabbar [data-tab="recept"]');if(!b)return;let d=b.querySelector('.tb-n');if(!d){d=document.createElement('span');d.className='tb-n';b.appendChild(d);}const n=fbNew().length;d.hidden=!n;d.textContent=n;}
function fbDishHTML(k){const PD=fbPhDays(k);const L=fbOf(k).filter(f=>f.n||!PD.has(f.y+'-'+f.w+'-'+f.d));if(!L.length)return '';return `<div class="fb-dish">${L.slice(0,3).map(f=>{const dt=f.y?addDays(isoMonday(f.y,f.w),f.d):null;return `<div><b>${fbMine(f.u)?(f.n?'Till nästa gång':'Du'):esc(fbNm(f.u))}:</b> ${fbLine(f)}${dt?` <small>${dt.getUTCDate()} ${MONS[dt.getUTCMonth()]}</small>`:''}</div>`;}).join('')}</div>`;}

// ----- tyck till om veckan
const WFB_R={up:['👍','Bra'],swap:['🔄','Byt gärna']};
function wfbGet(y,w){return (home.wfb||[]).find(e=>e.y===y&&e.w===w)||null;}
function wfbEnsure(y,w){let e=wfbGet(y,w);if(!e){e={y,w,days:{},msgs:[],seen:{},lu:'',at:''};(home.wfb=home.wfb||[]).push(e);}return e;}
function wfbUnseen(e){return !!(e&&meId&&e.lu&&!fbMine(e.lu)&&!Object.entries(e.seen).some(([k,v])=>fbMine(k)&&v>=e.at));}
function wfbHas(e){return !!(e&&(e.msgs.length||Object.keys(e.days).length));}
function wfbDayIc(y,w,d){const e=wfbGet(y,w);const o=e&&e.days[d];if(!o)return '';return `<span class="wfb-ic" title="${esc(o.c||WFB_R[o.r]&&WFB_R[o.r][1]||'')}">${o.r?WFB_R[o.r][0]:''}${o.c?'💬':''}</span>`;}
function wfbHTML(y,w,has){const e=wfbGet(y,w);const fbOn=canWrite&&meId;const him=fbOn&&(!meOwner||meId==='lee');
  if(!wfbHas(e))return him?`<div class="wfb-row">${has?`<button type="button" class="wfb-go" data-wfb="${y}-${w}">💬 Tyck till om veckan</button>`:''}<button type="button" class="wfb-go" data-wishpop>💭 Önska en rätt</button></div>`:fbOn&&!fbUser&&has?`<div class="wfb-row"><button type="button" class="wfb-go" data-wfbr="${y}-${w}">💬 Kommentera veckan</button></div>`:'';
  const W=getWeek(y,w);const mon=isoMonday(y,w);const un=wfbUnseen(e);
  const dl=Object.entries(e.days).sort((a,b)=>a[0]-b[0]).map(([d,o])=>{const dt=addDays(mon,+d);const ms=W?W.m.filter(x=>x[0]===+d&&x[1]==='m'):[];return `<div class="wfb-l"><b>${DAYS3[d]} ${dt.getUTCDate()}</b> ${o.r?WFB_R[o.r][0]+' '+WFB_R[o.r][1]:''}${o.c?`${o.r?' · ':''}<i>”${esc(o.c)}”</i>`:''}${ms[0]&&!o.c&&o.r==='swap'?` <small>(${esc(ms[0][2])})</small>`:''}</div>`;}).join('');
  const ml=e.msgs.map(m=>`<div class="wfb-m${fbMine(m.u)?' me':''}"><b>${fbMine(m.u)?'Du':esc(fbNm(m.u))}:</b> ${esc(m.c)}</div>`).join('');
  const last=e.msgs[e.msgs.length-1];const seenOther=Object.entries(e.seen).some(([k,v])=>!fbMine(k)&&last&&fbMine(last.u)&&v>=last.at);
  const k=y+'-'+w;const open=wfbOpen.has(k)?true:wfbShut.has(k)?false:un;const cnt=Object.keys(e.days).length+e.msgs.length;
  if(!open)return `<button type="button" class="wfb-box wfb-mini" data-wfbt="${k}">${un?esc(fbNm(e.lu))+' har kommenterat':him?'Tyck till om veckan':'Kommentarer'} <span>· ${cnt} ›</span></button>`;
  return `<div class="wfb-box${un?' un':''}"><div class="wfb-h" data-wfbt="${k}" role="button"><span class="wfb-x">⌃</span>${un?esc(fbNm(e.lu))+' har kommenterat':him?'Tyck till om veckan':'Kommentarer'}${un?' <span class="wfb-new">Nytt</span>':''}</div>${dl}${ml}${seenOther?'<div class="wfb-seen">Sett ✓</div>':''}
    ${fbOn?`<div class="wfb-btns">${him?`<button type="button" class="wfb-b" data-wishpop>💭 Önska</button><button type="button" class="wfb-b" data-wfb="${y}-${w}">Ändra</button>`:''}<button type="button" class="wfb-b" data-wfbr="${y}-${w}">Svara</button>${un?`<button type="button" class="wfb-b pri" data-wfbok="${y}-${w}">Okej, sett</button>`:''}</div>`:''}</div>`;}
const wfbOpen=new Set(),wfbShut=new Set();
function wfbTouch(e){e.lu=meId;e.at=new Date().toISOString();e.seen[meId]=e.at;saveHome('wfb',true);}
function wfbSheet(y,w){const W=getWeek(y,w);const mon=isoMonday(y,w);const e=wfbGet(y,w);const D={};if(e)for(const [d,o] of Object.entries(e.days))D[d]={r:o.r,c:o.c};
  const days=[0,1,2,3,4,5,6].filter(d=>W&&W.m.some(x=>x[0]===d&&x[1]==='m'));
  const bg=sheet(`<h2>Tyck till om vecka ${w}</h2><div class="small muted" style="margin:-6px 0 12px">${fmtRange(y,w)} · tryck 👍 eller 🔄 på en dag, eller skriv något</div><div class="wfb-days">${days.map(d=>{const dt=addDays(mon,d);const x=W.m.find(x=>x[0]===d&&x[1]==='m');const all=allMeals().find(m=>m.y===y&&m.w===w&&m.d===d&&m.s==='m');
      return `<div class="wfb-d" data-d="${d}"><div class="wfb-dt"><b>${DAYS3[d]} ${dt.getUTCDate()}</b><span>${esc(all?fbFull(all):x[2])} <a class="glink-t wq-g" href="${recLink(x[2])}" target="_blank" rel="noopener">🔎 Vad är det?</a></span></div><div class="wfb-dr"><button type="button" data-r="up">👍</button><button type="button" data-r="swap">🔄 Byt gärna</button><button type="button" data-cm>💬</button></div><input type="text" class="wfb-c" maxlength="300" placeholder="Kommentar om dagen" hidden></div>`;}).join('')}</div>
    <textarea id="wfbT" rows="2" maxlength="600" placeholder="Något om hela veckan? T.ex. gärna mer fisk" style="width:100%;box-sizing:border-box;margin-top:12px"></textarea>
    <button type="button" class="btn primary" id="wfbOk" style="width:100%;margin-top:10px;justify-content:center">Skicka</button>`,'Tyck till');
  const paint=()=>bg.querySelectorAll('.wfb-d').forEach(el=>{const o=D[el.dataset.d]||{};el.querySelectorAll('[data-r]').forEach(b=>b.classList.toggle('on',o.r===b.dataset.r));const ci=el.querySelector('.wfb-c');if(o.c&&ci.hidden){ci.hidden=false;ci.value=o.c;}el.querySelector('[data-cm]').classList.toggle('on',!ci.hidden);});
  bg.querySelectorAll('.wfb-d').forEach(el=>{const d=el.dataset.d;el.querySelectorAll('[data-r]').forEach(b=>b.onclick=()=>{const o=D[d]||(D[d]={r:'',c:''});o.r=o.r===b.dataset.r?'':b.dataset.r;paint();});
    el.querySelector('[data-cm]').onclick=()=>{const ci=el.querySelector('.wfb-c');ci.hidden=!ci.hidden;if(!ci.hidden)ci.focus();paint();};el.querySelector('.wfb-c').oninput=ev=>{(D[d]||(D[d]={r:'',c:''})).c=ev.target.value;};});
  paint();
  bg.querySelector('#wfbOk').onclick=()=>{const E=wfbEnsure(y,w);const nd={};for(const [d,o] of Object.entries(D)){const c=(o.c||'').trim();if(o.r||c)nd[d]={r:o.r||'',c,u:meId};}
    const t=bg.querySelector('#wfbT').value.trim();const changed=JSON.stringify(nd)!==JSON.stringify(E.days)||t;if(!changed){bg.remove();return;}
    E.days=nd;if(t)E.msgs.push({u:meId,c:t.slice(0,600),at:new Date().toISOString()});wfbTouch(E);bg.remove();toast('Skickat 💬');keepScroll(()=>render0());};}
function wfbReply(y,w){const bg=sheet(`<h2>${wfbHas(wfbGet(y,w))?'Svara':'Kommentera veckan'}</h2><textarea id="wfbR" rows="3" maxlength="600" placeholder="Skriv ett svar …" style="width:100%;box-sizing:border-box"></textarea><button type="button" class="btn primary" id="wfbRok" style="width:100%;margin-top:10px;justify-content:center">Skicka</button>`,'Svara');
  const ta=bg.querySelector('#wfbR');setTimeout(()=>ta.focus(),80);bg.querySelector('#wfbRok').onclick=()=>{const t=ta.value.trim();if(!t){bg.remove();return;}const E=wfbEnsure(y,w);E.msgs.push({u:meId,c:t.slice(0,600),at:new Date().toISOString()});wfbTouch(E);bg.remove();keepScroll(()=>render0());};}
document.addEventListener('click',ev=>{const mk=ev.target.closest('[data-mkkort]');if(mk){ev.stopPropagation();const rec=home.rec.find(x=>x.k===mk.dataset.mkkort);if(rec){const sb=mk.closest('.sheetbg');if(sb)sb.remove();openRecipeForm({src:rec,kind:'rec',autoKort:true,after:()=>render0()});}return;}const kv=ev.target.closest('[data-kv]');if(kv){const root=kv.closest('.cook')||document;const full=kv.dataset.kv==='h';root.querySelectorAll('[data-kv]').forEach(b=>b.classList.toggle('on',b===kv));const a=root.querySelector('.cv-kort'),b=root.querySelector('.cv-full');if(a)a.hidden=full;if(b)b.hidden=!full;return;}const nx=ev.target.closest('[data-nxadd]');if(nx){ev.stopPropagation();ev.preventDefault();const sb=nx.closest('.sheetbg');if(sb)sb.remove();nxAdd(nx.dataset.nxadd,nx.dataset.nxt);return;}const pp=ev.target.closest('[data-prep]');if(pp){ev.stopPropagation();ev.preventDefault();const [y,w]=pp.dataset.prep.split('-').map(Number);prepSheet(y,w);return;}const tg=ev.target.closest('[data-wfbt]');if(tg){ev.stopPropagation();ev.preventDefault();const k=tg.dataset.wfbt;const isOpen=!!tg.closest('.wfb-box:not(.wfb-mini)');if(isOpen){wfbOpen.delete(k);wfbShut.add(k);}else{wfbShut.delete(k);wfbOpen.add(k);}keepScroll(()=>render0());return;}const a=ev.target.closest('[data-wfb],[data-wfbr],[data-wfbok]');if(!a)return;ev.stopPropagation();ev.preventDefault();
  const k=a.dataset.wfb||a.dataset.wfbr||a.dataset.wfbok;const [y,w]=k.split('-').map(Number);
  if(a.dataset.wfb)wfbSheet(y,w);else if(a.dataset.wfbr)wfbReply(y,w);else{const E=wfbGet(y,w);if(E){wfbOpen.delete(y+'-'+w);E.seen[meId]=new Date().toISOString();saveHome('wfb',true);keepScroll(()=>render0());}}},true);
function wfbDot(){const b=document.querySelector('.tabbar [data-tab="vecka"]');if(!b)return;let d=b.querySelector('.tb-n');if(!d){d=document.createElement('span');d.className='tb-n';b.appendChild(d);}const n=(home.wfb||[]).filter(wfbUnseen).length;d.hidden=!n;d.textContent=n;}

// ----- recept: stegrader, kortversion

async function rfApplyChanges(S,ch){const Sm=await smGetSample();if(!Sm)throw new Error('none');const ing=S.ing.filter(x=>x.trim()),st=S.steps.split('\n').filter(x=>x.trim());
  const r=await Sm.json(`Du uppdaterar ett recept enligt användarens ändringar. Ändra BARA det ändringarna gäller: justera mängder, lägg till eller ta bort ingredienser som nämns, och justera steg som påverkas (t.ex. när en ny ingrediens ska tillsättas). Allt annat ska vara exakt likadant, rad för rad. Rader som börjar med "# " är rubriker – behåll dem.
Ändringar: ${ch}
Ingredienser (JSON): ${JSON.stringify(ing)}
Steg (JSON): ${JSON.stringify(st)}
Svara ENDAST med JSON: {"ing":[...],"steps":[...]}`,{modelTier:'quick',cache:false});
  if(!r||!Array.isArray(r.ing)||!Array.isArray(r.steps))return null;const I=r.ing.filter(x=>typeof x==='string'&&x.trim()).map(x=>x.trim().slice(0,200)),T=r.steps.filter(x=>typeof x==='string'&&x.trim()).map(x=>x.trim().slice(0,600));
  if(I.length<ing.length-3||T.length<st.length-2)return null;return {ing:I,steps:T.join('\n')};}
function rfStRows(S,v2){const L=S.steps.split('\n').filter(l=>l.trim());const A=L.length?L:[''];let n=0;return A.map((l,k)=>{const hd=/^#/.test(l);if(!hd)n++;const tx=hd?l.replace(/^#+\s*/,''):rfStripNum(l);return `<div class="rfs${hd?' rfs-hd':''}">${v2?'':'<button type="button" class="rfh" aria-label="Flytta steget">⋮⋮</button>'}<span class="rfs-n">${hd?'':n}</span><textarea rows="1" data-h="${hd?1:''}" placeholder="${hd?'Rubrik, t.ex. Smet':k?'Nästa steg':'Fräs löken 5 min.'}">${esc(tx)}</textarea><span class="rfs-b"><button type="button" data-rfsdel="${k}" aria-label="Ta bort">×</button></span></div>`;}).join('');}
function rfStSync(sh){const h=sh.querySelector('#rfSteps');if(!h)return;h.value=[...sh.querySelectorAll('.rfst textarea')].map(t=>{const v=t.value.replace(/\n+/g,' ').trim();return t.dataset.h&&v?'# '+v.replace(/^#+\s*/,''):v;}).filter(Boolean).join('\n');}
function rfStFit(sh,one){for(const t of one?[one]:sh.querySelectorAll('.rfst textarea,.rfing textarea')){t.style.height='auto';t.style.height=(t.scrollHeight+2)+'px';}}
const RF_ADJ=/^(gul|gula|röd|röda|grön|gröna|vit|vita|svart|färsk|färska|fryst|frysta|neutral|rökt|riven|rivna|extra|goda|god|stor|stora|liten|små|finhackad|hackad|tjock|tunn|mild|klassisk|efter|smak|och|med|till)$/i;
const RF_STAPLE=/^(salt|peppar|svartpeppar|vitpeppar|olja|olivolja|rapsolja|smör|vatten|socker|mjöl|vetemjöl|is)$/i;
function rfIngName(l){let t=String(l||'').replace(/^#.*$/,'').replace(/\([^)]*\)/g,' ');t=t.replace(/^[\s\-•*]*[\d½¼¾⅓⅔⅛.,\/–\-\s]+/,'').replace(/^(ca|cirka|ungefär)\s+/i,'');
  t=t.replace(/^(kg|hg|g|gram|l|liter|dl|cl|ml|msk|tsk|krm|st|stycken|förp|förpackning(ar)?|paket|pkt|burk(ar)?|påse|påsar|klyft(a|or)|kvist(ar)?|nypa|skiv(a|or)|knippe|bit(ar)?|tärning(ar)?|näve|cup|cups|tbsp|tsp|oz|lb)(?![a-zåäöé])\.?\s*/i,'');
  t=t.split(/,| eller | or | till | – | - /)[0].replace(/\s{2,}/g,' ').trim().toLowerCase();return t;}
function rfShortRules(ing,steps){const L=String(steps||'').split('\n').map(x=>x.trim()).filter(Boolean).map(x=>{let t=rfStripNum(x);
    t=t.replace(/\((?:[^()]|\([^)]*\))*\)/g,'').replace(/\bnote\s*\d+\b/ig,'').replace(/^[^:.!?]{3,40}:\s+/,'');
    t=t.split(/(?<=[.!?])\s+/).filter(z=>!/^(det |this |that |don'?t |tips|obs|gärna |du kan |you can |if you|om du vill)/i.test(z)).join(' ');
    t=t.replace(/\s+[–—-]\s+[^.]*\./g,'.').replace(/\s{2,}/g,' ').replace(/\s+([,.])/g,'$1').trim();return t;}).filter(Boolean);
  return L.join(' ');}
function rfShortCheck(ing,kort,steps){const low=kort.toLowerCase();const miss=[];
  for(const l of String(ing||'').split('\n')){const n=rfIngName(l);if(!n||n.length<3)continue;const w=n.split(' ').filter(x=>x.length>=3&&!RF_ADJ.test(x));if(!w.length||w.some(x=>RF_STAPLE.test(x)))continue;if(!w.some(x=>low.includes(x.slice(0,Math.max(4,Math.min(x.length-2,6))))))miss.push(n);}
  const nums=x=>new Set((String(x).match(/\d+(?:[–-]\d+)?\s*(?:min|minuter|tim|h|°)/gi)||[]).map(z=>z.replace(/\s+/g,'').replace(/minuter/,'min').toLowerCase()));
  const a=nums(steps),b=nums(kort);const bad=[...b].filter(z=>a.size&&!a.has(z));return {miss,bad};}
async function rfShortClaude(t,ing,steps,missFix){const S=await smGetSample();if(!S)throw new Error('none');
  const sv=/[åäö]/i.test(ing+steps)||!/\b(the|and|with)\b/i.test(steps);
  const prompt=`Skriv en kortversion av receptet "${t}", som "abbreviated recipe" hos RecipeTin Eats: ett eller två korta stycken, bara det man gör.
Regler: Skriv på ${sv?'svenska':'samma språk som receptet'}. Stegen i den ordning man faktiskt gör dem ("Skär korven i slantar och stek", inte "Stek korven, skär i slantar"). Nämn varje ingrediens med namn (mängder behövs inte). Behåll alla tider och temperaturer exakt som i receptet. Inga förklaringar, tips eller "varför". Hitta inte på något.${missFix?' Förra försöket glömde: '+missFix.join(', ')+'. Ta med dem.':''}
Ingredienser:
${String(ing).slice(0,3000)}
Gör så här:
${String(steps).slice(0,5000)}
Svara ENDAST med JSON: {"kort":"…"}`;
  const r=await S.json(prompt,{modelTier:'quick',cache:false});const k=r&&typeof r.kort==='string'?r.kort.trim():'';if(!k)throw new Error('empty');return k.slice(0,3000);}
async function rfShortUI(sh,S){const q=x=>sh.querySelector(x);const ta=q('#rfKort'),st=q('#rfKs'),btn=q('[data-rfkort]');rfStSync(sh);
  const ing=[...sh.querySelectorAll('.rfing .rfv')].map(i=>i.value).filter(Boolean).join('\n'),steps=q('#rfSteps').value,t=(q('#rfT')||{}).value||'';
  if(!steps.trim()){st.textContent='Skriv eller klistra in stegen först.';return;}
  let k='',how='regler';btn.disabled=true;btn.textContent='✂️ Kortar …';
  if(smOn()){try{k=await rfShortClaude(t,ing,steps);how='claude';let c=rfShortCheck(ing,k,steps);if(c.miss.length||c.bad.length){const k2=await rfShortClaude(t,ing,steps,[...c.miss,...c.bad]);const c2=rfShortCheck(ing,k2,steps);if(c2.miss.length+c2.bad.length<=c.miss.length+c.bad.length)k=k2;}}catch(e){k='';}}
  if(!k){k=rfShortRules(ing,steps);how='regler';}
  btn.disabled=false;btn.textContent='✂️ Korta ner';const old=ta.value;ta.value=k;S.kort=k;ta.style.height='auto';ta.style.height=(ta.scrollHeight+2)+'px';
  const c=rfShortCheck(ing,k,steps);st.innerHTML=(how==='claude'?'✨ Förslag från Claude. ':'Förslag utan Claude – läs igenom och justera. ')+(how!=='claude'?'':c.miss.length?`<span style="color:#a15c00">⚠️ Nämns inte: ${esc(c.miss.join(', '))}. </span>`:'✓ Alla ingredienser nämns. ')+(how==='claude'&&c.bad.length?`<span style="color:#a15c00">⚠️ Kolla tiden: ${esc(c.bad.join(', '))}. </span>`:'')+(old.trim()?'<button type="button" class="qelink" id="rfKu">Ångra</button>':'')+' Originalet ändras inte.';
  const u=q('#rfKu');if(u)u.onclick=()=>{ta.value=old;S.kort=old;st.textContent='';};}
