/* Matsedel: månads- och veckovy, dagsarket */
function monthWeeks(Y,M){const seen=new Map();const last=new Date(Y,M+1,0).getDate();
  for(let d=1;d<=last;d++){const iw=isoWeek(new Date(Y,M,d));const th=addDays(isoMonday(iw.y,iw.w),3);if(th.getUTCMonth()===M&&th.getUTCFullYear()===Y)seen.set(key(iw.y,iw.w),iw);}
  return [...seen.values()];}
function dot(c){return `<span class="dot c-${c||''}"></span>`;}

let homeWeek=null;
let moveMode=false;
async function swapDays(y,w,a,b){const W=getWeek(y,w);if(!W||a===b)return false;const sw=o=>{const c={...(o||{})};const x=c[a],z=c[b];if(z===undefined)delete c[a];else c[a]=z;if(x===undefined)delete c[b];else c[b]=x;return c;};
  const m=W.m.map(x=>{const c=[...x];if(x[0]===a)c[0]=b;else if(x[0]===b)c[0]=a;return c;});try{await writeWeek(y,w,m,sw(W.n),W.tag,sw(W.f));return true;}catch(e){toast(errMsg(e),4000);return false;}}
function swapDrag(root,done){if(root._sd)return;root._sd=true;dragGuard(root);root.addEventListener('pointerdown',e0=>{if(e0.button>0)return;const hd=e0.target.closest('.sw-h');const row=e0.target.closest('[data-swap]');if(!row||!root.contains(row))return;if(!hd&&e0.target.closest('a,.recbtn,input,textarea'))return;
  const begin=e=>{const from=+row.dataset.swap;document.addEventListener('touchmove',noTouchScroll,{passive:false});const unHint=dragHint('Släpp på en annan dag så byter de plats');const r=row.getBoundingClientRect();const gh=document.createElement('div');gh.className='sw-ghost';gh.textContent=(row.querySelector('.wt,.tdt')||row).textContent.trim().slice(0,40)||'Dag';gh.style.left=r.left+'px';gh.style.top=r.top+'px';gh.style.width=r.width+'px';document.body.appendChild(gh);row.style.opacity='.4';const oy=e.clientY-r.top;let tg=null;
  const mv=ev=>{gh.style.top=(ev.clientY-oy)+'px';gh.style.display='none';const el=document.elementFromPoint(ev.clientX,ev.clientY);gh.style.display='';const t=el&&el.closest&&el.closest('[data-swap]');root.querySelectorAll('.sw-over').forEach(z=>z.classList.remove('sw-over'));tg=t&&t!==row?t:null;if(tg)tg.classList.add('sw-over');};
  const up=()=>{window.removeEventListener('pointermove',mv);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);document.removeEventListener('touchmove',noTouchScroll,{passive:false});unHint();root._dragEnd=Date.now();gh.remove();row.style.opacity='';root.querySelectorAll('.sw-over').forEach(z=>z.classList.remove('sw-over'));if(tg)done(from,+tg.dataset.swap);};
  window.addEventListener('pointermove',mv);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);};
  if(hd){e0.preventDefault();begin(e0);return;}longPress(e0,400,begin);});}
// Raden i veckolistan: första rättens namn, övriga som +2 och tillbehören på en egen liten rad
function rowMealHTML(ms){const h=mealHTML(ms[0]),i=h.search(/ <span class="med">|<span class="mnote">/),c=i<0?h.length:i;
  return h.slice(0,c)+szPillSm(ms[0][2])+h.slice(c);}
function renderMonth(v){
  const {y:Y,m:M}=route;const cap=cap1;
  const ws=monthWeeks(Y,M);const isNow=Y===today.getFullYear()&&M===today.getMonth();
  if(!homeWeek)homeWeek={...NOW};
  {const th=thuDate(homeWeek.y,homeWeek.w);if(calMode==='m')setHeader(cap(MON[M]),String(Y));else setHeader('Matsedel',`Vecka ${homeWeek.w} · ${homeWeek.y}`);}
  const pm=M===0?[Y-1,11]:[Y,M-1],nm=M===11?[Y+1,0]:[Y,M+1];
  let h='';
  if(dbState==='ingen')h+=`<div class="banner">Ändringar kan inte sparas just nu, men hela arkivet går att läsa.</div>`;
  const qe=(y,w,d)=>canWrite?` data-qe="${y}-${w}-${d}"`:` data-go="v-${y}-${w}"`;
  const pd=(y,w,d)=>canWrite?` data-pday="${y}-${w}-${d}"`:` data-go="v-${y}-${w}"`;
  const weekCard=(y,w)=>{let h='',todayBox='';
    const W=getWeek(y,w);const cur=y===NOW.y&&w===NOW.w;const mon=isoMonday(y,w);
    const has=W&&W.m.some(x=>x[1]==='m'||x[1]==='l'||x[1]==='f');const nx=nextWeeks(2)[1];const isNext=y===nx.y&&w===nx.w;
    
    const navH=`<div class="wc-top wc-nav"><button class="calarr" data-cnav="-1" aria-label="Föregående vecka">‹</button><button class="caltitle" id="calT" aria-expanded="${calPick?'true':'false'}"><span class="wc-lbl">Vecka ${w}${y!==today.getFullYear()?' · '+y:''}</span><span class="wc-rng">${fmtRange(y,w)}</span><span class="caret">▾</span></button><button class="calarr" data-cnav="1" aria-label="Nästa vecka">›</button></div>${calMode!=='m'?pickH:''}`;
    const planBtn=canWrite?`<button type="button" class="wc-plan" data-planweek="${y}-${w}" aria-label="Planera vecka ${w}"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4"/></svg></button>`:'';
    // veckovyn: kortet visar alltid idag i den aktuella veckan (dagcirklarna är borttagna); andra veckor visar bara listan
    if(wk&&cur){wkSelKey=y+'-'+w;wkSel=(today.getDay()+6)%7;}
    const WC=(has||canWrite)?wkCircles(y,w,W,cur,mon,qe,pd):null;
    // i veckovyn är veckoraden samtidigt rubriken för listan; i månadsvyn ligger den ensam ovanför kalendern
    const wkHead=`<div class="wc-hl wc-wkr"><button type="button" class="calarr" data-cnav="-1" aria-label="Föregående vecka">‹</button><button type="button" class="caltitle" id="calT" aria-expanded="${calPick?'true':'false'}"><span class="wc-wkn">Vecka ${w}${y!==today.getFullYear()?' · '+y:''}</span><span class="wc-rng">${fmtRange(y,w)}</span></button><button type="button" class="calarr" data-cnav="1" aria-label="Nästa vecka">›</button><div class="segtabs calseg wk-seg"><button class="seg${wk?' on':''}" data-cm="v">Vecka</button><button class="seg${wk?'':' on'}" data-cm="m">Månad</button></div>${WC?`${planBtn}`:''}</div>${pickH}`;
    h+=`<div class="card wcard${cur?' cur':''}">${WC?(wk?(cur?WC.card:''):WC.card):''}${wk?wkHead:''}${!cur&&wk?'<button type="button" class="wc-now" data-cptoday>↩ Till den här veckan</button>':''}`;
    
    if(!has)h+=`<div class="wc-emptynote">Ingen matsedel för vecka ${w} än</div>`;
    if(!wk)h+=monthCal();
    const qd=(y,w,d)=>` data-dsheet="${y}-${w}-${d}"`;
    if(wk&&(has||canWrite)&&wkListOpen){
      h+=`<div class="wc-days">`;
      for(let d=0;d<7;d++){const ms=headOf(W,d);const hasPrep=W&&W.m.some(x=>x[0]===d&&x[1]==='p');const dt=addDays(mon,d);const fest=festFor(y,w,d,W);
        const isT=cur&&d===(today.getDay()+6)%7;const outM=false;
        const past=y<NOW.y||(y===NOW.y&&w<NOW.w)||(cur&&d<(today.getDay()+6)%7);const fn=fest?(fest.t||FEST_NAME[fest.ic]||'Firande'):'';
        h+=`<div class="wc-row wr2${isT?' today':''}${past?' past':''}" data-swap="${d}">${moveMode&&canWrite?'<span class="sw-h" aria-label="Dra för att flytta">⋮⋮</span>':''}<button class="wd"${qd(y,w,d)} aria-label="Öppna ${DAYN[d].toLowerCase()}"><small>${DAYS3[d]}</small><b>${dt.getUTCDate()}</b></button><span class="wt"${qd(y,w,d)}>${fn?`<span class="wfest">${fest.ic&&fest.ic!=='🎂'?fest.ic+' ':'🎂 '}${esc(fn)}</span>`:''}${ms.length?`<span class="wm">${ms[0][1]!=='m'?`<span class="wslot">${SLOT_N[ms[0][1]]||''}</span>`:''}${rowMealHTML(ms)}${isT?'<span class="wikv">ikväll</span>':''}</span>`:(fn?'':`<span class="wplan">${canWrite?'+ Planera':'–'}</span>`)}${exSm(W,d)}</span>${wfbDayIc(y,w,d)}${hasPrep?'<span class="pp" title="Förberedelse">📝</span>':''}</div>`;}
      h+=`</div>`;
    }
    if(wk){const fw=wfbHTML(y,w,has);const pb='';
      if(pb&&(!fw||/wfb-mini/.test(fw)))h+=`<div class="wk-tabs">${pb}${fw}</div>`;else h+=(pb?`<div class="wk-tabs">${pb}</div>`:'')+fw;}
    h+=`</div>`;
    return h;};
  const mini=(y,w)=>{const W=getWeek(y,w);const cur=y===NOW.y&&w===NOW.w;const nx=nextWeeks(2)[1];
    const sel=!cur&&homeWeek&&y===homeWeek.y&&w===homeWeek.w;let h=`<div class="mini4${cur?' cur':''}${sel?' sel':''}"><button class="m4h"${canWrite?` data-planweek="${y}-${w}" aria-label="Planera vecka ${w}"`:` data-go="v-${y}-${w}"`}><span><b>v. ${w}</b>${cur?' <span class="badge">Nu</span>':y===nx.y&&w===nx.w?' <span class="badge soft">Nästa</span>':''}</span><span class="m4d">${fmtRange(y,w)}</span></button>`;
    for(let d=0;d<7;d++){const ms=headOf(W,d);const fest=festFor(y,w,d,W);const isT=cur&&d===(today.getDay()+6)%7;const dt=addDays(isoMonday(y,w),d);
      h+=`<div class="m4r${isT?' today':''}${festCls(fest)}${dt.getUTCMonth()!==M?' outm':''}"><button class="wd"${pd(y,w,d)} aria-label="Planera ${DAYN[d].toLowerCase()}">${DAYS3[d].slice(0,2)}</button>${ms.length?dot(ms[0][3]):'<span class="dot none"></span>'}<span class="wt"${qe(y,w,d)}>${festLbl(fest)}${ms.length?ms.map(mealHTML).join(' / '):(fest?'':'<span class="muted">–</span>')}${exSm(W,d)}</span></div>`;}
    return h+`</div>`;};
  const monthCal=()=>{const td=(today.getDay()+6)%7;const sel=homeWeek.y+'-'+homeWeek.w+'-'+wkSel;
    let g=`<div class="mcal"><div class="mcal-nav"><button type="button" class="calarr" data-cnav="-1" aria-label="Föregående månad">‹</button><button type="button" class="caltitle" id="calTm" aria-expanded="${calPick?'true':'false'}">${cap(MON[M])} ${Y} <span class="caret">▾</span></button><button type="button" class="calarr" data-cnav="1" aria-label="Nästa månad">›</button><div class="segtabs calseg wk-seg"><button class="seg${wk?' on':''}" data-cm="v">Vecka</button><button class="seg${wk?'':' on'}" data-cm="m">Månad</button></div></div>${pickH}<div class="mcal-g"><span></span>${['M','T','O','T','F','L','S'].map(x=>`<span class="mcal-h">${x}</span>`).join('')}`;
    // alla veckor som har minst en dag i månaden, så att t.ex. 1–3 januari kommer med
    const days=new Date(Y,M+1,0).getDate(),weeks=new Map();for(let n=1;n<=days;n++){const iw=isoWeek(new Date(Y,M,n));weeks.set(iw.y+'-'+iw.w,iw);}
    for(const o of weeks.values()){const W=getWeek(o.y,o.w);const cur=o.y===NOW.y&&o.w===NOW.w;g+=`<button type="button" class="mcal-w${cur?' cur':''}" data-cmw="${o.y}-${o.w}" aria-label="Öppna vecka ${o.w}">${o.w}</button>`;
      for(let d=0;d<7;d++){const dt=addDays(isoMonday(o.y,o.w),d);const ms=headOf(W,d);const fest=festFor(o.y,o.w,d,W);const ic=calIcon(o.y,o.w,d,W,fest);const isT=cur&&d===td;
        const cls=(isT?' today':'')+(dt.getUTCMonth()!==M?' out':'')+(ic?' holi':fest?' mark':'')+(sel===o.y+'-'+o.w+'-'+d?' sel':'')+(d>=5?' we':'')+(dt.getTime()<Date.UTC(today.getFullYear(),today.getMonth(),today.getDate())?' past':'');
        const lbl=`${DAYN[d]} ${dt.getUTCDate()} ${MONS[dt.getUTCMonth()]}${fest?', '+fest.t:''}${ms.length?', '+ms[0][2]:''}`;
        g+=`<button type="button" class="mcal-c${cls}" data-mday="${o.y}-${o.w}-${d}" aria-label="${esc(lbl)}"><b>${dt.getUTCDate()}</b>${ic?`<img alt="" src="${ic}">`:''}${ms.length?`<small>${esc(mcalShort(ms[0][2]))}</small>`:''}</button>`;}}
    return g+`</div></div>`;};
  h+=wishNotisHTML();h+=ratePromptHTML();
  const wk=calMode!=='m';
  let pickH='';let navH=`<div class="calnav"><button class="calarr" data-cnav="-1" aria-label="${wk?'Föregående vecka':'Föregående månad'}">‹</button><button class="caltitle" id="calT" aria-expanded="${calPick?'true':'false'}">${wk?`Vecka ${homeWeek.w}${homeWeek.y!==today.getFullYear()?' · '+homeWeek.y:''}`:`${cap(MON[M])} ${Y}`} <span class="caret">▾</span></button><button class="calarr" data-cnav="1" aria-label="${wk?'Nästa vecka':'Nästa månad'}">›</button></div>`;
  if(calPick){const py=calPick.y,pm0=calPick.m;
    pickH+=`<div class="calpick"><div class="cp-y"><button data-cpy="-1" aria-label="Föregående år">‹</button><b>${py}</b><button data-cpy="1" aria-label="Nästa år">›</button></div>`;
    if(wk){const ww=monthWeeks(py,pm0);pickH+=`<div class="cp-wk">${ww.map(o=>`<button class="cp-c${o.y===homeWeek.y&&o.w===homeWeek.w?' on':''}${o.y===NOW.y&&o.w===NOW.w?' now':''}" data-cpw="${o.y}-${o.w}">v.${o.w}</button>`).join('')}</div>`;}
    pickH+=`<div class="cp-mo">${MONS.map((n,i)=>{const on=wk?i===pm0:(py===Y&&i===M);const nw=py===today.getFullYear()&&i===today.getMonth();return `<button class="cp-c${on?' on':''}${nw?' now':''}" data-cpm="${i}">${cap(n.replace('.',''))}</button>`;}).join('')}</div><button class="cp-today" data-cptoday>Till idag</button></div>`;}
  h+=`<div id="wkswipe" class="${slideDir?'in-'+slideDir:''}">${weekCard(homeWeek.y,homeWeek.w)}</div>`;
  if(wk){
    let hn=0;try{hn=+localStorage.getItem('matsedel-qehint')||0;if(hn<6&&canWrite)localStorage.setItem('matsedel-qehint',String(hn+1));}catch(e){}
    if(canWrite&&hn<6)h+=`<p class="hint qehint">Tryck på en dag för att se eller ändra den.</p>`;
    {const n=typeof onWaitN==='function'?onWaitN():0;if(n)h+=`<button type="button" class="wk-onl" data-onska>Önskningar <span>· ${n} väntar</span> ›</button>`;}}
  slideDir='';
  v.innerHTML=h;v.querySelectorAll('[data-onska]').forEach(oc=>oc.onclick=()=>{onReset();go('onska');});
  const rer=()=>keepScroll(()=>renderMonth(v));
  hdrMenu([]); // Arkiv nås via +
  setTimeout(()=>ieRestore(),0);{const sw=$('#wkswipe');if(sw&&canWrite)swapDrag(sw,async(a,b)=>{const y0=homeWeek.y,w0=homeWeek.w;if(await swapDays(y0,w0,a,b)){toastUndo(DAYN[a]+' och '+DAYN[b].toLowerCase()+' bytte plats',async()=>{await swapDays(y0,w0,a,b);rer();});}rer();});}
  const stepW=d=>{const n=d>0?nextWeeks(2,homeWeek)[1]:(homeWeek.w>1?{y:homeWeek.y,w:homeWeek.w-1}:{y:homeWeek.y-1,w:weeksInYear(homeWeek.y-1)});setHomeWeek(n.y,n.w,d>0?'r':'l');};
  const stepM=d=>{let mm=M+d,yy=Y;if(mm<0){mm=11;yy--;}if(mm>11){mm=0;yy++;}route.y=yy;route.m=mm;slideDir=d>0?'r':'l';};
  const nav=(d,month)=>{calPick=null;const box=$(month?'.mcal-g':'#wkswipe');if(box)box.classList.add(d>0?'out-l':'out-r');setTimeout(()=>{month?stepM(d):stepW(d);rer();},box?150:0);};
  // byter vald dag utan att rita om cirklarna, så att fingret inte tappar greppet
  const pickDay=(c,d)=>{if(d===wkSel)return;wkSel=d;const {y,w}=homeWeek;
    const r=wkCircles(y,w,getWeek(y,w),y===NOW.y&&w===NOW.w,isoMonday(y,w),qe,pd);const t=document.createElement('div');t.innerHTML=r.circ;const n=t.firstElementChild;
    c.setAttribute('style',n.getAttribute('style'));
    [...c.children].forEach((b,i)=>{const s=n.children[i];b.className=s.className;b.setAttribute('style',s.getAttribute('style'));b.setAttribute('aria-pressed',s.getAttribute('aria-pressed'));b.querySelector('.wcir-a').setAttribute('style',s.querySelector('.wcir-a').getAttribute('style'));});
    const old=c.previousElementSibling;if(old){old.insertAdjacentHTML('afterend',r.card);const nw=old.nextElementSibling;old.remove();nw.querySelectorAll('img[data-img]:not([src])').forEach(i=>loadImg(i.dataset.img));}};
  v.querySelectorAll('[data-cnav]').forEach(b=>b.onclick=()=>nav(+b.dataset.cnav,!!b.closest('.mcal')));
  {const box=$('#wkswipe');if(box)onSwipe(box,()=>nav(1,false),()=>nav(-1,false),'.wcirs,.mcal');}
  {const c=v.querySelector('.wcirs');if(c)scrubDays(c,d=>pickDay(c,d),rer);}
  {const g=v.querySelector('.mcal-g');if(g)onSwipe(g,()=>nav(1,true),()=>nav(-1,true));}
  v.querySelectorAll('[data-mday]').forEach(b=>b.onclick=()=>{const [yy,ww,dd]=b.dataset.mday.split('-').map(Number);
    openDay(yy,ww,dd);}); // ett tryck öppnar dagkortet direkt
  // Rätt utan recept: meny ovanpå skärmen
  v.querySelectorAll('[data-todayadd]').forEach(b=>b.onclick=e=>{e.stopPropagation();const k=b.dataset.todayadd,tn=b.dataset.tn,day=b.dataset.day;
    const bg=sheetModal(`<h2>${esc(tn)}</h2><p class="hint" style="margin-top:0">Inget recept är kopplat till den här rätten än.</p><div class="hl-mlist"><button type="button" class="hl-mi" data-ta="link"><span>Koppla till recept i Kokboken</span></button><button type="button" class="hl-mi" data-ta="new"><span>Skapa nytt recept</span></button>${day?'<button type="button" class="hl-mi" data-ta="day"><span>Redigera dagen</span></button>':''}</div>`,tn);
    bg.addEventListener('click',e2=>{const a=e2.target.closest('[data-ta]');if(!a)return;bg.remove();if(a.dataset.ta==='new')openRecipeAdd({title:tn,forceKey:k,after:()=>render0()});else if(a.dataset.ta==='link')recLinkSheet(k,tn);else openDayEdit(...day.split('-').map(Number),null);});});
  v.querySelectorAll('[data-todaycook]').forEach(b=>b.onclick=e=>{e.stopPropagation();const rs=recsOf(b.dataset.todaycook);const r=rs.find(x=>x.ing||x.steps)||rs[0];if(r)openCookMode(r);});
  v.querySelectorAll('[data-cm]').forEach(b=>b.onclick=()=>{const m=b.dataset.cm;if(m===calMode)return;calMode=m;calPick=null;try{localStorage.setItem('matsedel-cal',m)}catch(e){}
    if(m==='v'){const th=thuDate(homeWeek.y,homeWeek.w);if(th.getFullYear()!==Y||th.getMonth()!==M){const ws2=monthWeeks(Y,M);const hit=ws2.find(o=>o.y===NOW.y&&o.w===NOW.w);homeWeek=hit?{...NOW}:{...ws2[0]};}}
    else{const th=thuDate(homeWeek.y,homeWeek.w);route.y=th.getFullYear();route.m=th.getMonth();}
    rer();});
  v.querySelectorAll('#calT,#calTm').forEach(ct=>ct.onclick=()=>{if(calPick)calPick=null;else{const th=thuDate(homeWeek.y,homeWeek.w);calPick=wk?{y:th.getFullYear(),m:th.getMonth()}:{y:Y,m:M};}rer();});
  v.querySelectorAll('[data-cpy]').forEach(b=>b.onclick=()=>{calPick.y+=+b.dataset.cpy;rer();});
  v.querySelectorAll('[data-cpm]').forEach(b=>b.onclick=()=>{const i=+b.dataset.cpm;if(wk){calPick.m=i;rer();}else{route.y=calPick.y;route.m=i;calPick=null;rer();}});
  v.querySelectorAll('[data-cpw]').forEach(b=>b.onclick=()=>{const [yy,ww]=b.dataset.cpw.split('-').map(Number);calPick=null;setHomeWeek(yy,ww,yy*100+ww>homeWeek.y*100+homeWeek.w?'r':'l');rer();});
  v.querySelectorAll('[data-cptoday]').forEach(b=>b.onclick=()=>{calPick=null;setHomeWeek(NOW.y,NOW.w,'');wkSel=(today.getDay()+6)%7;wkSelKey=NOW.y+'-'+NOW.w;route.y=today.getFullYear();route.m=today.getMonth();rer();});
  v.querySelectorAll('[data-pday]').forEach(b=>b.onclick=()=>{const [yy,ww,dd]=b.dataset.pday.split('-').map(Number);openDayEdit(yy,ww,dd,null);});
  v.querySelectorAll('[data-planweek]').forEach(b=>b.onclick=()=>{const [yy,ww]=b.dataset.planweek.split('-').map(Number);startEdit(yy,ww);});
  bindQE(v);bindSoon(v,rer);bindRatePrompt(v);
}
function renderWeek(v){
  const {y,w}=route;homeWeek={y,w};const th=thuDate(y,w);route={tab:'vecka',view:'month',y:th.getFullYear(),m:th.getMonth()};renderMonth(v);
}
let arkMode='stat',statAll=false,statCat='f';try{statCat=localStorage.getItem('matsedel-statcat')||'f';}catch(e){}
const DAYF=['Måndag','Tisdag','Onsdag','Torsdag','Fredag','Lördag','Söndag'];
function todayRec(m){try{const k=famOf(m[2]).key;const rs=recsOf(k);return rs.find(r=>r.img&&r.img[0])||rs[0]||null;}catch(e){return null;}}
function fbLatest(k){let b=null;const KS=aliasFrom(k);for(const f of (home.fb||[])){if(!KS.includes(f.k)||!(f.img||[]).length)continue;if(!b||String(f.at||'')>String(b.at||''))b=f;}return b;}
function fbWhen(f){if(!f||!f.y)return '';const dt=addDays(isoMonday(f.y,f.w),f.d);return dt.getUTCDate()+' '+MONS[dt.getUTCMonth()];}
const DISH_CAT={k:'Kyckling',n:'Kött',fl:'Fläsk',f:'Fisk',v:'Sallad'};
const CAT_LBL={k:'Kyckling',n:'Nöt',fl:'Fläsk',f:'Fisk',v:'Vego'};
const dishArtRe=DISH_ART.map(a=>a[3].split('|').map(k=>{const any=k[0]==='*';if(any)k=k.slice(1);const end=k.endsWith('$');const w=end?k.slice(0,-1):k;return new RegExp((any?'':'(?:^|[^a-zåäö0-9])')+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+(end?'(?![a-zåäö])':''),'i');}));
function artKey(t){return String(t||'').toLowerCase().replace(/\s+/g,' ').trim().slice(0,80);}
function artMap(){const tg=home&&home.tg;if(!tg)return new Map();if(artMap.c&&artMap.c.a===tg&&artMap.c.n===tg.length&&artMap.c.v===rkVer)return artMap.c.m;const m=new Map();for(const z of tg){if(typeof z==='string'&&z.startsWith('im:')){const i=z.lastIndexOf('=');if(i>3)m.set(z.slice(3,i),z.slice(i+1));}}artMap.c={a:tg,n:tg.length,v:rkVer,m};return m;}
function artPickSet(t,name){const k=artKey(t);if(!k)return;const pre='im:'+k+'=';home.tg=(home.tg||[]).filter(z=>!(typeof z==='string'&&z.startsWith(pre)));if(name)home.tg.push((pre+String(name).slice(0,40)).slice(0,190));saveHome('tg',true);}
const ART_FC=/fish ?(?:and|&|n) ?chips/i;
const ART_RULES=[
  [s=>!/soppa|soup|thai|panang|massaman|(?:röd|grön)a? ?curry|(?:red|green) ?curry|nudl|noodle|pasta|sallad|pizza|paj|wrap|korv/i.test(s)&&/kyckling|chicken/i.test(s)&&/curry|korma|tikka|masala/i.test(s),'Kycklingcurry'],
  [s=>!/krämig|creamy/i.test(s)&&/grönsaks?soppa|minestrone|vegetable soup/i.test(s),'Grönsakssoppa'],
  [s=>!/soppa|soup|paj|pie/i.test(s)&&/köttgryta|kalops|gulasch|beef stew|högrevsgryta|oxgryta|älggryta|bourguignon/i.test(s),'Köttgryta'],
 [s=>/godis|fudge|marshmallow|polkagris|ischoklad|chokladtryff|(?:^|[^a-zåäö])(?:tec ?)?knäck(?![a-zåäö])|(?<!s)kola(?:kolor)?(?![a-zåäö])|karamell(?:er)?(?![a-zåäö])|toffee(?!.*(?:pudding|kaka|cake|pie))/i.test(s),'Godis'],
 [s=>/sockerkaka|sandkaka|tigerkaka|kryddkaka|citronkaka|saffranskaka|mjuk kaka|pound ?cake|bundt|madeira ?cake|sticky toffee/i.test(s),'Sockerkaka'],
 [s=>!/soppa/i.test(s)&&/(?:mie|mee) ?goreng|(?:^|[^a-zåäö])(?:bami|bakmi)(?![a-zåäö])|yakisoba|lo ?mein|chow ?mein|japchae|pancit|pad ?see|pad ?thai|nudl|noodle/i.test(s),'Nudlar'],
 [s=>/tunnbröds?rull/i.test(s),'Korv'],
 [s=>!/sandwich|macka/i.test(s)&&/sunday ?(?:roast|dinner|lunch)|roast ?dinner|(?:christmas|xmas) ?dinner|thanksgiving|carvery|söndagsstek|yorkshire pudding|roast (?:beef|chicken|pork|lamb|turkey|gammon)|^\s*roast\s*$/i.test(s),'Roast dinner'],
 [s=>/cottage ?pie|she(?:p|ph|phe|ap|phea)e?rd'?s? ?pie|shepherd|shepheard|hachis parmentier/i.test(s),'Cottage pie'],
 [s=>/pannbiff|rissole|färsbiff|wallenbergare|salisbury/i.test(s),'Färsbiffar'],
 [s=>/kebab|kebap/i.test(s),'Kebab'],
 [s=>/snabbmat|hämtmat|fast ?food|mc ?donald|(?:^|[^a-zåäö])(?:mcd|donken)(?![a-zåäö])|^\s*max\s*$|max ?(?:hamburg|burgers)|burger ?king|frasses|sibylla|hesburger/i.test(s),'Snabbmat'],
 [s=>/soppa|soup|chowder/i.test(s)&&/kyckling|chicken|potatis|purjo|blomkål|jordärtskock|palsternack|sparris|svamp|kantarell|krämig|chowder|creamy/i.test(s),'Krämig soppa'],
 [s=>/(?:^|[^a-zåäö])(?:esca|havsbaden|restaurang\w*|krogen|ute och äter|äta ute|take ?away)(?![a-zåäö])/i.test(s),'Restaurang'],
 [s=>!ART_FC.test(s)&&/falukorv|korv ?stroganoff|korvstroganoff|korvsoppa/i.test(s),'Falukorv'],
 [s=>!ART_FC.test(s)&&/korv ?med ?bröd|korvbröd|hot ?dog/i.test(s),'Korv'],
 [s=>!ART_FC.test(s)&&/salsicc|bratwurst|chorizo|merguez|kabanoss|cabanoss|currywurst|bockwurst|wurst(?![a-zåäö])|isterband|grillkorv|chipolata|bangers/i.test(s),'Grillkorv'],
 [s=>!ART_FC.test(s)&&/sprödbak|spröd |panerad fisk|panerade fisk|fiskpinn|fish ?fingers|crispy fish|fiskfil[eé]\S* panerad|tempura/i.test(s),'Sprödbakad fisk'],
 [s=>/(?:panerad|panerade|friterad|friterade|crispy|krispig|knaprig)\w* ?kyckling|kyckling\w* ?(?:panerad|friterad)|(?:^|[^a-zåäö])kfc(?![a-zåäö])|kentucky|fried ?chicken|chicken ?(?:nuggets|wings|tenders|strips)|kycklingnuggets|kycklingvingar|kycklingschnitzel|popcorn ?chicken|schnitzel.*kyckling|kyckling.*schnitzel/i.test(s),'Panerad kyckling'],
 [s=>/wonton|dumpling|gyoza|dim ?sum|pot ?sticker|jiaozi|(?:^|[^a-zåäö])mandu(?![a-zåäö])/i.test(s),'Wontons'],
 [s=>/(?:thai|korea|kines|asiat|chines|japan|teriyaki|hoisin|sojafärs)\w*.*(?:färs|mince)|(?:färs|mince)\w*.*(?:thai|korea|kines|asiat|chines|teriyaki|hoisin|sambal|soja)|bulgogi|(?:^|[^a-zåäö])(?:larb|laab)(?![a-zåäö])|kra ?pao|krapao|gai ?pad|korean beef|mongolian beef|dak ?galbi/i.test(s),'Asiatisk färs'],
 [s=>!/nudl|färs|mince/i.test(s)&&/kinamat|kinesisk|chinese|crispy beef|kina ?(?:mat|buffé|wok)|söt ?sur|sweet ?(?:and|&|n) ?sour|kung ?pao|gong ?bao|chop ?suey|general ?tso|sichuan|szechuan|cashew|wokad\w* ?(?:kyckling|fläsk|biff|grönsak|nöt)|wok (?:med )?(?:kyckling|fläsk|biff)|ostronsås|svartbön/i.test(s),'Kinamat'],
 [s=>/thai ?curry|(?:röd|grön|gul)a? ?curry|(?:red|green|yellow) ?curry|panang|massaman|tom ?kha|kokosgryta|kokoscurry|thaigryta|thai.*gryta|gryta.*thai/i.test(s),'Thaicurry'],
 [s=>/spett|skewer|souvlaki|shish|yakitori|satay|saté|(?:^|[^a-zåäö])esca(?![a-zåäö])/i.test(s),'Grillspett'],
 [s=>!/skagen/i.test(s)&&/varm ?macka|(?:^|[^a-zåäö])tosti|panini|croque|grillad\w* ?(?:macka|smörgås|ost)|ostmacka|toast(?:ad|a|ade)?(?![a-zåäö])|smörgås|grilled cheese|(?:^|[^a-zåäö])melt(?![a-zåäö])/i.test(s),'Varm macka'],
 [s=>!/soppa|gryta|pasta/i.test(s)&&/rotfrukt|rotsak|rotgrönsak|ugnsgrönsak|(?:rostad|rostade|ugnsrostad|ugnsrostade|ugnsbakad|ugnsbakade|ugnsstekt\w*) ?(?:\w+ )?(?:grönsak|rot|morot|morötter|palsternack|rödbet|betor|sötpotatis|selleri|kålrot)/i.test(s),'Rotfrukter'],
 [s=>/gratäng|gratin|janssons?(?![a-zåäö])|dauphinoise/i.test(s),'Gratäng'],
 [s=>!ART_FC.test(s)&&!/soppa|sushi|pizza|paj/i.test(s)&&/(?:^|[^a-zåäö])lax|salmon|gravad/i.test(s),'Lax'],
 [s=>!ART_FC.test(s)&&!/soppa|pizza|paj/i.test(s)&&/torsk|kolja|(?:^|[^a-zåäö])sej(?![a-zåäö])|gös|hälleflundra|rödspätta|piggvar|havskatt|vitling|vitfisk|ugnsbakad fisk|fiskfil[eé]/i.test(s),'Torsk'],
 [s=>/fläskstek|fläskkarré|karréstek|kamstek|skinkstek|julskinka|julstek|fläskfilé|stekt fläsk|ugnsstekt fläsk|kassler/i.test(s),'Fläskstek'],
 [s=>/plank/i.test(s)&&!/fisk|lax|torsk|sej|räk|skaldjur|havs/i.test(s),'Biff'],
 [s=>/entrec[oô]te|oxfil[eé]|biffstek|ryggbiff|\bsteak|filé? ?mignon/i.test(s)&&!/falsk|färs/i.test(s),'Kött'],
 [s=>/bacon/i.test(s)&&!/carbonara|pasta/i.test(s),'Bacon'],
 [s=>!/soppa/i.test(s)&&/curry|korma|tikka|masala|dhansak|butter chicken|tandoori|vindaloo|biryani|madras|jalfrezi|\bdahl?\b/i.test(s),'Ris & curry']];
function dishCands(t,c){const s=String(t||'');const out=[];const add=a=>{if(a&&!out.includes(a))out.push(a);};const by=n=>DISH_ART.find(x=>x[0]===n);
  for(const [f,n] of ART_RULES){try{if(f(s))add(by(n));}catch(e){}}
  const hits=[];for(let i=0;i<DISH_ART.length;i++){let p=1e9;for(const re of dishArtRe[i]){const m=re.exec(s);if(m&&m.index<p)p=m.index;}if(p<1e9)hits.push([p,i]);}
  hits.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);for(const h of hits)add(DISH_ART[h[1]]);
  if(!dishCands.rx)dishCands.rx=DISH_ART.map(a=>a[3].split('|').filter(k=>!k.startsWith('§')).map(k=>k.replace(/^\*/,'')).filter(k=>k.length>=5&&!k.endsWith('$')).map(k=>new RegExp(k.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'),'i')));
  const h2=[];for(let i=0;i<DISH_ART.length;i++){let p=1e9;for(const re of dishCands.rx[i]){const m=re.exec(s);if(m&&m.index<p)p=m.index;}if(p<1e9)h2.push([p,i]);}
  h2.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);for(const h of h2)add(DISH_ART[h[1]]);
  if(DISH_CAT[c])add(by(DISH_CAT[c]));return out;}
function dishArt(t,c,h){const o=artMap().get(artKey(t));if(o){const a=DISH_ART.find(x=>x[0]===o);if(a)return a;}return dishCands(h?t+' '+h:t,c)[0]||null;}
// Curryn står ofta bland tillbehören (”kycklinggryta med ris och gul curry”) och måste med när bilden väljs
function artHint(x){const s=medText(x);return /curry|korma|tikka|masala/i.test(s)?s:'';}
// Närbesläktade bilder som fyller ut väljaren när rättens namn bara ger någon enstaka träff
const ART_KIN=[['Nudlar','Kinamat','Asiatisk färs','Wontons'],['Pasta','Gratäng'],['Soppa','Grönsakssoppa','Krämig soppa','Gryta'],['Gryta','Köttgryta','Ris & curry','Kycklingcurry','Thaicurry'],['Kyckling','Panerad kyckling','Grillspett'],['Fisk','Lax','Torsk','Sprödbakad fisk','Räkor'],['Kött','Biff','Färs','Köttbullar','Färsbiffar','Roast dinner'],['Fläsk','Fläskstek','Bacon','Roast dinner'],['Korv','Grillkorv','Falukorv'],['Burgare','Snabbmat','Varm macka','Pommes'],['Tacos','Kebab'],['Färs','Cottage pie','Färsbiffar'],['Sallad','Rotfrukter'],['Potatis','Gratäng','Pommes'],['Tårta','Sockerkaka','Kakor','Bak','Godis']];
function dishPicks(t,c,h){const l=[];const add=x=>{if(l.length<5&&x&&!l.some(a=>a===x||DISH_PHOTO[a[0]]===DISH_PHOTO[x[0]]))l.push(x);};
  const hits=dishCands(h?t+' '+h:t,c);hits.forEach(add);
  for(const a of [...l])for(const g of ART_KIN.filter(g=>g.includes(a[0])))for(const n of g)add(DISH_ART.find(z=>z[0]===n));
  if(l.length<2){const n=DISH_ART.find(x=>x[0]==='Ingen bild');if(n&&!l.includes(n))l.push(n);}return l;}
(function(){try{const st=document.createElement('style');st.textContent=DISH_ART.map((a,i)=>DISH_PHOTO[a[0]]?`.dph-${i}{background:center/cover url("${DISH_PHOTO[a[0]]}")!important}`:'').join('');document.head.appendChild(st);}catch(e){}})();
function dartHTML(t,c,cls,h){const a=dishArt(t,c,h);if(a&&DISH_PHOTO[a[0]])return `<span class="dart dph dph-${DISH_ART.indexOf(a)} ${cls||''}" role="img" aria-label="${a[0]}"></span>`;if(a)return `<span class="dart ${cls||''}" style="background:${a[1]}" role="img" aria-label="${a[0]}"><span class="dart-i">${a[2]}</span></span>`;{const pi=DISH_ART.findIndex(x=>x[0]==='Ingen bild');if(pi>=0)return `<span class="dart dph dph-${pi} ${cls||''}" role="img" aria-label="Bild saknas"></span>`;}const ini=esc(String(t||'?').trim().charAt(0).toUpperCase());return `<span class="dart dart-l ${cls||''}" aria-hidden="true">${ini}</span>`;}
let wkSel=null,wkSelKey='';const wkListOpen=true;
const WK_PLATE='<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><path d="M2 5v6M4 5v6M3 11v8M21 5c-2 1-3 3-3 6h3v8"/></svg>';
function wkCat(m){const rc=todayRec(m);const tg=(rc&&rc.tags||[]).map(x=>String(x).toLowerCase());
  for(const [k,l] of [['kyckling','Kyckling'],['nöt','Nöt'],['fläsk','Fläsk'],['fisk','Fisk'],['vego','Vego']])if(tg.some(x=>x.includes(k)))return l;
  const t=String(m[2]||'').toLowerCase();
  if(/kyckling|chicken|kalkon|höna/.test(t))return 'Kyckling';
  if(/fisk|lax|torsk|räk|sill|tonfisk|fish|salmon|shrimp|sushi/.test(t))return 'Fisk';
  if(/korv|fläsk|bacon|skinka|kassler|revben|pork/.test(t))return 'Fläsk';
  if(/nöt|biff|färs|beef|entrecote|oxfil|högrev|köttbull|lamm/.test(t))return 'Nöt';
  return CAT_LBL[m[3]]||'';}
function wkMedia(m){const rc=todayRec(m);const pid=rc&&rc.img&&rc.img[0];if(pid&&!artOv(m[2]))return `<span class="wbig-m">${imgTag(pid)}</span>`;
  const a=dishArt(m[2],m[3],artHint(m));if(a&&DISH_PHOTO[a[0]])return `<span class="wbig-m dph dph-${DISH_ART.indexOf(a)}"></span>`;
  if(a)return `<span class="wbig-m" style="background:${a[1]}"><span class="wbig-i">${a[2]}</span></span>`;
  {const pi=DISH_ART.findIndex(x=>x[0]==='Ingen bild');if(pi>=0)return `<span class="wbig-m dph dph-${pi}"></span>`;}
  return `<span class="wbig-m wbig-l">${esc(String(m[2]||'?').trim().charAt(0).toUpperCase())}</span>`;}
function inlineWrap(html,anchor){document.querySelectorAll('.ie-card').forEach(x=>x.remove());const d=document.createElement('div');d.className='ie-card';d.innerHTML='<button type="button" class="ie-x" data-close aria-label="Stäng">✕</button>'+html;d.remove=function(){Element.prototype.remove.call(d);if(ieOpen&&ieOpen.el===d)ieOpen=null;};d.addEventListener('click',e=>{if(e.target.closest('[data-close]'))d.remove();});anchor.after(d);{const qs=d.querySelector.bind(d);d.querySelector=sel=>qs(sel)||(sel==='.sheet'?d:null);}return d;}
function ieScroll(d){setTimeout(()=>{try{d.scrollIntoView({block:'nearest',behavior:'smooth'});}catch(e){}},30);}
function ieRestore(v){if(!ieOpen||document.querySelector('.ie-card'))return;const o=ieOpen;
  if(o.k==='hol'){const H=holById(o.hid);const row=document.querySelector(`[data-iid="${o.id}"],[data-hed="${o.id}"]`);const it=row&&row.closest('.hl-it');if(H&&it&&holFind(H,o.id)&&v)holItemSheet(H,o.id,()=>keepScroll(()=>renderHogtid(v)),it,true);else ieOpen=null;}
  else if(o.k==='holadd'){const a=holById(o.hid)&&holAddAnchor(o.mid,o.gid);if(a&&v)holAddInline(o.hid,o.mid,o.gid,()=>keepScroll(()=>renderHogtid(v)),a,true);else ieOpen=null;}}
// Dagens ruta: en rad per rätt med egen bild, länk och kategori. Bara en rätt är utfälld i taget.
// Byter en öppen ruta mot en annan utan att den glider ner och upp igen
function swapSheet(old,open){const n=open();if(n){n.classList.add('noanim');Element.prototype.remove.call(old);}else old.remove();}
// Tryck på en dag: översikten, eller redigeringen direkt om dagen är tom
function openDay(y,w,d){const W=getWeek(y,w);const iso=addDays(isoMonday(y,w),d).toISOString().slice(0,10);
  openDaySheet(y,w,d);}
// back = öppnad från översikten, dit Klar och Avbryt då leder tillbaka
function openDayEdit(y,w,d,back){const W=getWeek(y,w);const dt=addDays(isoMonday(y,w),d);const all=W?W.m.filter(x=>x[0]===d):[];
  const mk=(s)=>[d,s,'','','','',[],[],[],'','',null];
  const rows=all.filter(x=>x[1]!=='p').map(x=>[...x]);if(!rows.length)rows.push(mk('m'));
  const other=all.filter(x=>x[1]==='p');
  const slotSort=()=>rows.sort((a,b)=>'flme'.indexOf(a[1])-'flme'.indexOf(b[1]));slotSort();
  // dagens bild: den man valt (fält 12), annars första middagen
  const picRow=()=>{const L=rows.filter(r=>String(r[2]||'').trim());return L.find(r=>r[12])||['m','f','l'].map(s=>L.find(r=>r[1]===s)).find(Boolean)||null;};
  const orig=new Map(rows.map(r=>[r,r[2]||''])),picks=new Map();let open=rows.length>1?-1:0;
  // middagen visas med hela namnet (”… med ris och naanbröd”) och delas upp igen när man sparar
  const src=new Map(),wish=new Map();
  for(const r of rows)if(r[1]==='m'&&r[2]){const md=medText(r),txt=r[2]+(md?' '+md:'');src.set(r,{txt,t:r[2],tb:r[6],sa:r[7],gr:r[8]});r[2]=txt;}
  const parsed=r=>{const o=[...r],s=src.get(r),text=String(r[2]||'').trim();o[2]=text;if(r[1]!=='m'){if(s){o[6]=[];o[7]=[];o[8]=[];}return o;}
    if(s&&r[2]===s.txt){o[2]=s.t;o[6]=s.tb;o[7]=s.sa;o[8]=s.gr;return o;}
    const hints={};if(s)for(const [k,l] of [['tb',s.tb],['sa',s.sa],['gr',s.gr]])for(const t of l||[])hints[t.toLowerCase()]=k;
    const p=text?parseDish(text,hints):null;o[2]=p?p.t:text&&cap1(text);o[6]=p?p.tb:[];o[7]=p?p.sa:[];o[8]=p?p.gr:[];return o;};
  const setDish=(r,name)=>{src.delete(r);wish.delete(r);r[2]=name;r[6]=[];r[7]=[];r[8]=[];};
  const iso=dt.toISOString().slice(0,10),holSrc=calIcon(y,w,d,W,festFor(y,w,d,W));
  const isT=y===NOW.y&&w===NOW.w&&d===(today.getDay()+6)%7;
  const html=`<div class="dsh-top"><span class="dsh-art"></span><div class="dsh-t"><small>${esc(((isT?'Idag · ':'')+DAYN[d]+' '+dt.getUTCDate()+' '+MONS[dt.getUTCMonth()]).toUpperCase())}</small><h3>${all.some(x=>x[1]!=='p')?'Ändra dagen':'Planera dagen'}</h3></div></div>
  <div id="drows"></div>
  <div class="dk-add"><button type="button" class="dk-new">+ Lägg till rätt</button></div>
  <div class="tagbtns"><button class="btn" id="dback">Avbryt</button><button class="btn primary" id="dsave">Klar</button></div>`;
  const wrap=sheetModal('<div class="dwrap"></div>','Ändra dagen');
  const bg=inlineWrap(html,wrap.querySelector('.dwrap'));bg.classList.add('dk');const done=()=>{bg.remove();wrap.remove();};
  const q=x=>bg.querySelector(x);let apk=null;
  const thumb=r=>r&&String(r[2]||'').trim()?dishThumb(parsed(r)):'<span class="dart dart-e"></span>';
  const topArt=()=>{const pr=picRow();q('.dsh-art').innerHTML=holSrc&&!(pr&&holFood(iso))?`<span class="dart dart-hm"><img alt="" src="${holSrc}"></span>`:thumb(pr);};
  // knappen på rätten: öppna receptet, eller koppla ett om det saknas
  const recKey=r=>famOf(parsed(r)[2]).key;
  const recBtn=r=>{const b=q('#drec');if(!b)return;const has=!!String(r[2]||'').trim()&&recHas(recOf(recKey(r)));b.textContent=has?'📖 Öppna receptet':'🔗 Koppla recept';b.classList.toggle('hi',!has);};
  const draw=()=>{const many=rows.length>1;{const cr=rows[open];slotSort();if(cr)open=rows.indexOf(cr);}
    const pr=picRow();topArt();
    q('#drows').innerHTML=rows.map((r,i)=>i!==open?`<button type="button" class="dagr-c" data-dopen="${i}" aria-expanded="false">${thumb(r)}<span class="dagr-t"><b>${esc(r[2]||'Ny rätt')}</b><small>${SLOT_N[r[1]]}${many&&r===pr?' · ★ dagens bild':''}</small></span><span class="caret">▾</span></button>`
      :`<div class="dagr many">
      <div class="dk-head"><span class="dk-th">${thumb(r)}</span><textarea id="dem" class="ie-big" rows="1" enterkeyhint="done" aria-label="Rätt" placeholder="${({f:'Vad blir det till frukost?',l:'Vad blir det till lunch?',e:'Vad mer blir det?'})[r[1]]||'Vad blir det?'}">${esc(r[2]||'')}</textarea></div>
      <div class="dslot" role="group" aria-label="Typ av måltid">${['f','l','m','e'].map(s=>`<button type="button" data-dslot="${s}"${s===r[1]?' class="on" aria-pressed="true"':' aria-pressed="false"'}>${SLOT_N[s]}</button>`).join('')}</div>
      <div class="addbtns dsrc"><button type="button" class="wbtn" id="dekb">📖 Kokboken</button>${homeOn?'<button type="button" class="wbtn" id="dehem">🧊 Frysen</button>':''}<button type="button" class="wbtn" id="deidea">💡 Idéer</button></div>
      <div class="dk-acts"><button type="button" id="dbyt">⇄ Byt rätt</button><button type="button" id="drec"></button><button type="button" id="dmoreb">+ länk & anteckning</button><button type="button" id="dbild">Byt bild</button></div>
      <details class="dmore2"${r[9]||r[10]?' open':''}><summary>Länk & anteckning</summary>
      <select id="dec" class="dec-q" aria-label="Kategori">${Object.entries(CATS).map(([k,v])=>`<option value="${k}"${(r[3]||'')===k?' selected':''}>${esc(v)}</option>`).join('')}</select>
      <input id="del" value="${esc(r[9]||'')}" placeholder="Länk till receptet">
      <input id="den" value="${esc(r[10]||'')}" placeholder="Anteckning, t.ex. barnen gillar det"></details><div class="apk" id="apk" hidden></div>
      ${many?`<div class="dk-foot"><button type="button" class="dpic${r===pr?' on':''}" data-dpic aria-pressed="${r===pr}">${r===pr?'★ Dagens bild':'☆ Visa som dagens bild'}</button><button type="button" class="dk-del" data-ddel>Ta bort</button></div>`:''}</div>`).join('');
    bg.querySelectorAll('[data-dopen]').forEach(b=>b.onclick=e=>{e.stopPropagation();open=+b.dataset.dopen;draw();});
    const r=rows[open];if(!r)return;
    const ta=q('#dem'),fit=()=>{ta.style.height='auto';if(ta.scrollHeight)ta.style.height=ta.scrollHeight+'px';};fit();setTimeout(fit,40);
    ta.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();ta.blur();}};
    const newArt=()=>{q('.dk-th').innerHTML=thumb(r);topArt();};
    apk=artPicker(q('#apk'),()=>parsed(r)[2],()=>q('#dec').value,{cur:picks.get(r),hint:()=>artHint(parsed(r)),onPick:p=>picks.set(r,p),...(r===(pr||rows[0])&&holSrc?{hol:holSrc,iso}:{})});
    q('#apk').addEventListener('click',e=>{if(e.target.closest('[data-pk]'))setTimeout(newArt,0);});
    q('#dbild').onclick=()=>{const box=q('#apk');box.hidden=!box.hidden;};
    recBtn(r);
    q('#drec').onclick=async()=>{const k=recKey(r),name=famOf(parsed(r)[2]).name||parsed(r)[2],has=recHas(recOf(k));if(!await save())return;done();if(has)go(slug(k));else recLinkSheet(k,name);};
    {let tm;const a=apk;ta.addEventListener('input',e=>{r[2]=e.target.value.replace(/\n/g,' ');fit();clearTimeout(tm);tm=setTimeout(()=>{a.redraw();newArt();recBtn(r);},180);});}
    q('#del').oninput=e=>{r[9]=e.target.value;};
    q('#den').oninput=e=>{r[10]=e.target.value;};
    q('#dec').onchange=e=>{r[3]=e.target.value;apk.redraw();newArt();};
    q('.dagr').classList.toggle('has',!!String(r[2]||'').trim());ta.addEventListener('input',()=>{if(!ta.value.trim())ta.closest('.dagr').classList.remove('has');});
    bindSrc();
    bg.querySelectorAll('[data-dslot]').forEach(b=>b.onclick=e=>{e.stopPropagation();if(b.dataset.dslot===r[1])return;r[1]=b.dataset.dslot;draw();});
    const pb=q('[data-dpic]');if(pb)pb.onclick=e=>{e.stopPropagation();if(!String(r[2]||'').trim()){toast('Skriv vad det blir först');return;}const was=r[12];for(const x of rows)if(x[12])x[12]=0;if(!was&&r!==pr)r[12]=1;draw();};
    const del=q('[data-ddel]');if(del)del.onclick=e=>{e.stopPropagation();rows.splice(open,1);if(!rows.some(x=>x[1]!=='e'))rows[0][1]='m';open=rows.length>1?-1:0;draw();};};
  const bindSrc=()=>{
  q('#dekb').onclick=()=>kbPickSheet(rc=>{if(open<0)open=0;const r=rows[open];setDish(r,kbName(rc));if(rc.rv&&CATS[rc.rv]!==undefined)r[3]=rc.rv;if(rc.link)r[9]=rc.link;draw();});
  {const hb=q('#dehem');if(hb)hb.onclick=()=>edHemma(d,null,{y,w,after:q('.dk-add'),onPick:(name,c)=>{if(open<0)open=0;const r=rows[open];setDish(r,name);r[3]=c&&CATS[c]!==undefined?c:catFor(name);draw();}});}
  q('#deidea').onclick=()=>{const week=(W?W.m:[]).filter(x=>x[1]==='m'),cats={};for(const x of week){const k=x[3]||guessCat(x[2]);cats[k]=(cats[k]||0)+1;}
    const ctx={y,w,d,cats,names:new Set(week.map(x=>x[2].trim().toLowerCase())),keys:new Set(week.map(x=>famOf(x[2]).key))};
    openSuggest(d,null,{y,w,ctx,modal:true,after:q('.dk-add'),onPick:(name,c,sid)=>{if(open<0)open=0;const r=rows[open];setDish(r,name);r[3]=c&&CATS[c]!==undefined?c:catFor(name);
      const s=sid&&home.soon.find(z=>z.id===sid);if(s){wish.set(r,sid);if(s.link)r[9]=s.link;if(s.note&&!r[10])r[10]=s.note;}draw();}});};};
  draw();
  bg.addEventListener('click',e=>{if(e.target.closest('#dmoreb')){const m=q('.dmore2');if(m)m.open=!m.open;}else if(e.target.closest('#dbyt')){const g=q('.dagr');if(g)g.classList.remove('has');}});
  q('.dk-new').onclick=()=>{rows.push(mk(rows.some(x=>x[1]==='m')?'e':'m'));open=rows.length-1;draw();q('#dem').focus();};
  const leave=()=>{if(back)swapSheet(wrap,()=>openDaySheet(y,w,d));else done();};
  q('#dback').onclick=leave;
  q('#dsave').onclick=async()=>{if(await save())leave();};
  const save=async()=>{try{
    const kept=rows.filter(r=>(r[2]||'').trim());const nr=kept.map(r=>{const o=parsed(r),l=String(r[9]||'').trim();if(!o[3]&&o[2]!==orig.get(r))o[3]=catFor(o[2]);o[9]=l?(/^https?:\/\//i.test(l)?l.slice(0,400):'https://'+l.slice(0,390)):'';if(orig.get(r)&&famOf(o[2]).key!==famOf(orig.get(r)).key)o[11]=null;o[10]=String(r[10]||'').trim().slice(0,300);return o;});
    const m=sortM((W?W.m:[]).filter(x=>x[0]!==d).concat(nr,other));
    await writeWeek(y,w,m,W?W.n:{},W?W.tag:'',W?W.f:{});if(holSrc&&nr.some(x=>x[12]))artPickSet('@'+iso,'mat');for(const [r,p] of picks)if(rows.includes(r)&&p!=='__hol'&&(r[2]||'').trim())artPickSet(parsed(r)[2],p);
      const used=new Set(kept.map(r=>wish.get(r)).filter(Boolean));if(used.size){home.soon.filter(s=>used.has(s.id)&&soonIsWish(s)).forEach(s=>wishToRec(s.t,s.link,s.note));soonPlanned(used);}toast('Sparat');render0();return true;}catch(e){console.error(e);toast(errMsg(e),4000);return false;}};
  return wrap;}
// På högtidsdagar visas högtidsbilden, om man inte själv har valt en matbild för just den dagen
const holFood=iso=>artMap().get(artKey('@'+iso))==='mat';
const dishesOf=(W,d,ms)=>{const L=[...ms,...(W?W.m.filter(x=>x[0]===d&&x[1]==='e'):[])],p=picOf(W,d);return p&&p[12]&&!L.includes(p)?[...L,p]:L;};
function rowRec(W,d,ms){const L=dishesOf(W,d,ms);if(L.length>1){const h=dishMinis(L,'recbtn dmini');return h?`<span class="dminis">${h}</span>`:'';}
  const rb=ms.filter(x=>recHas(recOf(famOf(x[2]).key))).slice(0,1).map(x=>`<button class="recbtn" data-go="${slug(famOf(x[2]).key)}" aria-label="Visa recept för ${esc(x[2])}" title="Recept">📖</button>`).join('');if(rb)return rb;
  for(const x of ms){const pi=pgFind(x[2]);if(pi)return `<button class="recbtn" data-pgopen="${esc(pi.id)}" aria-label="Visa idén för ${esc(x[2])}" title="Idé">💡</button>`;}return '';}
function dishThumb(x){const rc=todayRec(x),pid=rc&&rc.img&&rc.img[0];return pid&&!artOv(x[2])?`<span class="dart dart-ph">${imgTag(pid)}</span>`:dartHTML(x[2],x[3],'dart-m',artHint(x));}
// Små runda genvägar till recepten när en dag har flera rätter
function dishMinis(list,cls){return list.map(x=>{const k=famOf(x[2]).key,go=recHas(recOf(k))||!canWrite;if(!go&&cls!=='wbig-mini')return '';
  return `<button type="button" class="${cls}"${go?` data-go="${slug(k)}"`:` data-todayadd="${esc(k)}" data-tn="${esc(famOf(x[2]).name||x[2])}"`} aria-label="${go?'Visa recept för':'Lägg till recept för'} ${esc(x[2])}" title="${esc(x[2])}">${dishThumb(x)}</button>`;}).join('');}
function artOv(t){const o=artMap().get(artKey(t));if(!o||o==='__rec')return null;return DISH_ART.find(x=>x[0]===o)||null;}
function recPid(t){try{const rs=recsOf(famOf(t).key);const r=rs.find(r=>r.img&&r.img[0])||null;return r?r.img[0]:null;}catch(e){return null;}}
function artThumb(a){return DISH_PHOTO[a[0]]?`<span class="dart dph dph-${DISH_ART.indexOf(a)}"></span>`:`<span class="dart" style="background:${a[1]}"><span class="dart-i">${a[2]}</span></span>`;}
function artPicker(box,getT,getC,opt){const O=opt||{};let pk=O.cur||null,touched=!!O.cur;
  const draw=()=>{const t=String(getT()||'').trim();if(!t){box.innerHTML='';return;}const ps=dishPicks(t,getC(),O.hint?O.hint():'');const rp=recPid(t);const o=artMap().get(artKey(t))||null;const cur=touched?pk:o;
    const sel=O.hol&&!holFood(O.iso)?'__hol':cur==='__rec'&&rp?'__rec':(cur&&ps.some(a=>a[0]===cur)?cur:(rp?'__rec':ps[0][0]));
    box.innerHTML='<small>Bild</small>'+(O.hol?`<button type="button" class="apk-b${sel==='__hol'?' sel':''}" data-pk="__hol" aria-label="Högtidsbild" title="Högtidsbild"><span class="dart dart-hm"><img alt="" src="${O.hol}"></span></button>`:'')+(rp?`<button type="button" class="apk-b${sel==='__rec'?' sel':''}" data-pk="__rec" aria-label="Receptbild" title="Receptbild"><span class="dart dart-ph">${imgTag(rp)}</span></button>`:'')+ps.map(a=>`<button type="button" class="apk-b${a[0]===sel?' sel':''}" data-pk="${esc(a[0])}" aria-label="${esc(a[0])}" title="${esc(a[0])}">${artThumb(a)}</button>`).join('');};
  box.addEventListener('click',e=>{const b=e.target.closest('[data-pk]');if(!b)return;e.stopPropagation();const v=b.dataset.pk;if(O.hol)artPickSet('@'+O.iso,v==='__hol'?'':'mat');if(v!=='__hol'){pk=v;touched=true;const t=String(getT()||'').trim();if(t)artPickSet(t,pk);if(O.onPick)O.onPick(pk);}draw();});
  draw();return {redraw:draw,save:t=>{if(touched&&String(t||'').trim())artPickSet(t,pk);}};}
function dayArtHTML(y,w,W,d,cls){const p=picOf(W,d);const dt=addDays(isoMonday(y,w),d);
  const rc=p?todayRec(p):null;const pid=rc&&rc.img&&rc.img[0];const iso=dt.toISOString().slice(0,10),hmD=holMealOn(iso);const hmI=hmD&&!(p&&holFood(iso))&&holDayImg(iso,hmD.m.t);
  return hmI?`<span class="dart dart-hm"><img alt="" src="${hmI}"></span>`:p?(pid&&!artOv(p[2])?`<span class="dart dart-ph">${imgTag(pid)}</span>`:dartHTML(p[2],p[3],cls||'dart-m',artHint(p))):'<span class="dart dart-e"></span>';}
// Kort rubrik till månadsrutan: huvudrätten utan tillbehör och inledande beskrivningar, med mjuk avstavning
function mcalShort(t){const P=String(t||'').split(/\s*\/\s*|\s+(?:med|och|i|på|&|\+|with)\s+|,/i);const w=((/-$/.test((P[0]||'').trim())&&P[1]?P[1]:P[0])||'').trim().split(/\s+/); // "Potatis- och purjolökssoppa" visar Purjolökssoppa
  while(w.length>1&&/(isk|iska|ansk|anska|ensk|enska|ig|iga|rostad|bakad|grillad|stekt|friterad|panerad|gratinerad|hemgjord|hemgjorda|hemlagad|bbq)$/i.test(w[0]))w.shift();
  return cap1(w.join(' ')).replace(/([a-zåäö]{3})(?=(soppa|gryta|pasta|gratäng|sallad|biffar|bullar|filé|burgare|gratinerad|kakor|nara|noff))/gi,'$1\u00ad').split(' ').map(x=>x.split('\u00ad').map(mcalSyl).join('\u00ad')).join(' ');}
/* Kalenderrutan är smal och webbläsaren kan inte avstava svenska själv: långa ord får mjuka bindestreck mellan stavelser
   (en konsonant mellan vokaler går till nästa stavelse, i en grupp går den sista; ck, ng, sk, sch m.fl. hålls ihop) */
function mcalSyl(w){if(w.length<6)return w;const V=/[aeiouyåäöéüAEIOUYÅÄÖÉÜ]/;
  const U=[];for(let i=0;i<w.length;){const m=/^(sch|stj|skj|sj|tj|ch|ck|gh|ng|ph|th|sk)/i.exec(w.slice(i));const n=m&&!(i===0&&m[1].length<3&&!V.test(w[i+m[1].length]||''))?m[1].length:1;U.push(w.slice(i,i+n));i+=n;}
  const isV=u=>V.test(u[0]);let out='',pos=0;const cut=new Set();
  for(let i=1;i<U.length;i++){if(!isV(U[i])&&isV(U[i-1])){let j=i;while(j<U.length&&!isV(U[j]))j++;if(j<U.length){let k=j-i>1?j-1:i;if(/^(ck|ng|x)$/i.test(U[k]))k++;if(k<j)cut.add(k);}i=j;}}
  U.forEach((u,i)=>{if(cut.has(i)&&pos>=2&&w.length-pos>=2)out+='\u00ad';out+=u;pos+=u.length;});return out;}
// Dagens egna högtidsbild, eller tom sträng. Kalendern visar aldrig emojis.
function calIcon(y,w,d,W,fest){const dt=addDays(isoMonday(y,w),d);const hm=holMealOn(dt.toISOString().slice(0,10));
  if(hm){const src=holDayImg(dt.toISOString().slice(0,10),hm.m.t)||holImgFor(hm.H.t);if(src)return src;}
  if(!fest)return '';
  if(fest.ic==='🎂'){const n=String(fest.t||'').split(' fyller ')[0];const h=(home.hol||[]).find(x=>x.bd&&x.bd.n===n);const src=bdImgFor(n,h&&h.bd.im);if(src)return src;}
  const std=holidays(dt.getUTCFullYear())[mdOf(dt)];
  return holImgFor(fest.t)||(std?holImgFor(std[1]):'');}
function openDaySheet0(y,w,d){const W=getWeek(y,w);const dt=addDays(isoMonday(y,w),d);const iso=dt.toISOString().slice(0,10);
  const ms=headOf(W,d);const extra=W?W.m.filter(x=>x[0]===d&&x[1]!=='m'&&!ms.includes(x)):[];const fest=festFor(y,w,d,W);const hm=holMealOn(iso);
  const isT=y===NOW.y&&w===NOW.w&&d===(today.getDay()+6)%7;const note=W&&W.n?W.n[d]:'';
  const lbl=(isT?'Idag · ':'')+DAYN[d]+' '+dt.getUTCDate()+' '+MONS[dt.getUTCMonth()];
  const m=ms[0];const k=m?famOf(m[2]).key:'';const has=!!(m&&recHas(recOf(k)));
  const exs=extra.map(x=>{if(x[1]==='p')return `<div class="dsh-ex"><small>NOTERING</small><span>${esc(x[2])}</span></div>`;const rec=recHas(recOf(famOf(x[2]).key)),tag=rec||canWrite?'button':'div';return `<${tag}${tag==='button'?` type="button" data-dx2="${extra.indexOf(x)}"`:''} class="dsh-ex dsh-dish">${dishThumb(x)}<span><small>${x[1]==='e'?'ÄVEN':SLOT_N[x[1]].toUpperCase()}</small>${esc(x[2])}</span>${tag==='button'?`<em>${rec?'Recept':'Koppla'} ›</em>`:''}</${tag}>`;}).join('');
  const fi=ms.length&&holFood(iso)?'':calIcon(y,w,d,W,fest),art=fi?`<span class="dart dart-hm"><img alt="" src="${fi}"></span>`:dayArtHTML(y,w,W,d,'dart-xl');
  let h=`<h2 style="height:0;margin:0;overflow:hidden">${esc(lbl)}</h2><div class="dsh"><div class="dsh-top"><span class="dsh-art">${art}</span><div class="dsh-t"><small>${esc(lbl.toUpperCase())}</small><h3>${ms.length?ms.map(mealHTML).join(' / '):(hm?esc(hm.m.t):'Inget planerat än')}</h3></div></div>`;
  if(fest)h+=`<div class="dsh-f">${festLbl(fest)}</div>`;
  const pgi=m&&!has?pgFind(m[2]):null;
  if(m){h+=has?`<div class="dsh-b"><button type="button" class="wbtn p" data-dgo>Öppna receptet</button></div>`:pgi?`${pgi.note?`<div class="dsh-ex pg-dn"><small>DINA ANTECKNINGAR</small><span>${esc(pgi.note)}</span></div>`:''}<div class="dsh-b"><button type="button" class="wbtn p" data-pgopen="${esc(pgi.id)}">Öppna idén</button></div>`:`<p class="dsh-no">Inget recept än</p>${canWrite?'<div class="dsh-b"><button type="button" class="wbtn" data-dlink>Koppla till recept</button><button type="button" class="wbtn" data-dadd>Skapa recept</button></div>':''}`;}
  h+=exs;
  if(note)h+=`<div class="dsh-ex"><small>DAGENS NOT</small><span>${esc(note)}</span></div>`;
  // egen kommentar för den här dagen redigeras direkt i fältet, övriga visas ovanför
  const mine=m&&canWrite?omMineAt(y,w,d,k,m[2]):null;
  if(m)h+=`<div class="dsh-r"><small>BETYG OCH KOMMENTARER</small>${omBlockHTML(y,w,d,k,m[2],mine,{t:m[2],nt:m[5]||'',tb:m[6]||[],sa:m[7]||[],gr:m[8]||[]})}</div>`;
  h+=`<div class="dsh-b">`;
  if(m&&todayCook(m))h+=`<button type="button" class="wbtn p" data-dcook>Matlagningsläge</button>`;
  if(hm)h+=`<button type="button" class="wbtn${m?'':' p'}" data-dhol>Öppna menyn</button>`;
  if(canWrite)h+=`<button type="button" class="wbtn${m||hm?'':' p'}" data-dedit>${m?'Ändra dagen':'Planera'}</button>`;
  h+=`</div><div class="dsh-n"><button type="button" data-dnav="-1">‹ ${DAYS3[(d+6)%7]}</button><button type="button" data-dnav="1">${DAYS3[(d+1)%7]} ›</button></div></div>`;
  const bg=sheetModal(h,lbl);
  const nav=dn=>{const n=addDays(dt,dn);const iw=isoWeek(new Date(n.getUTCFullYear(),n.getUTCMonth(),n.getUTCDate()));bg.remove();openDaySheet(iw.y,iw.w,(n.getUTCDay()+6)%7);};
  bg.querySelectorAll('img[data-img]:not([src])').forEach(i=>loadImg(i.dataset.img));
  bg.querySelectorAll('[data-dnav]').forEach(b=>b.onclick=()=>nav(+b.dataset.dnav));
  const q=a=>bg.querySelector(a);
  const bindC=ta=>{let tm=0,own=mine;const save=()=>{clearTimeout(tm);const c=ta.value.trim().slice(0,500);if(c===(own?own.c||'':''))return;own=omSave(y,w,d,k,m[2],{c});};
    ta.oninput=()=>{clearTimeout(tm);tm=setTimeout(save,700);};ta.onchange=()=>{save();toast('Kommentaren är sparad');};};
  if(q('.dsh-c'))bindC(q('.dsh-c'));
  if(q('.dsh-cadd'))q('.dsh-cadd').onclick=e=>{e.stopPropagation();const ta=document.createElement('textarea');ta.className='dsh-c';ta.maxLength=500;ta.rows=2;ta.placeholder='Hur blev det?';ta.setAttribute('aria-label','Din kommentar');e.target.replaceWith(ta);bindC(ta);ta.focus();};
  if(q('[data-dcook]'))q('[data-dcook]').onclick=()=>{const rs=recsOf(k);const r=rs.find(x=>x.ing||x.steps)||rs[0];bg.remove();if(r)openCookMode(r);};
  if(q('[data-dgo]'))q('[data-dgo]').onclick=()=>{bg.remove();go(slug(k));};
  if(q('[data-dadd]'))q('[data-dadd]').onclick=()=>{bg.remove();const tn=famOf(m[2]).name||m[2];openRecipeAdd({title:tn,forceKey:k,after:()=>render0()});};
  if(q('[data-dlink]'))q('[data-dlink]').onclick=()=>{bg.remove();recLinkSheet(k,famOf(m[2]).name||m[2]);};
  if(q('[data-dedit]'))q('[data-dedit]').onclick=()=>swapSheet(bg,()=>openDayEdit(y,w,d,true));
  bg.querySelectorAll('[data-dx2]').forEach(b=>b.onclick=()=>{const x=extra[+b.dataset.dx2],key=famOf(x[2]).key;bg.remove();if(recHas(recOf(key)))go(slug(key));else recLinkSheet(key,famOf(x[2]).name||x[2]);});
  if(q('[data-dhol]'))q('[data-dhol]').onclick=()=>{bg.remove();const e=document.createElement('i');e.dataset.hmopen=hm.H.id+'|'+hm.m.id;document.body.appendChild(e);e.click();e.remove();};
  return bg;
}
// Dagkortet: skriv rätten direkt i rubriken, förslag ur Kokboken medan man skriver, en rätt i taget överst med sitt recept och betyg.
// ✕ tömmer rutan; lämnas den tom tas rätten bort när kortet stängs (går att ångra). Läsläge (utan skrivrätt) använder openDaySheet0.
const DK_SL={f:'Frukost',l:'Lunch',m:'Middag',e:'Annat'};
const DK_X='<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
function dkRows(W,d){return W?W.m.filter(x=>x[0]===d&&x[1]!=='p').sort((a,b)=>'mlfe'.indexOf(a[1])-'mlfe'.indexOf(b[1])):[];}
function dkFull(r){const md=medText(r);return r[2]+(md?' '+md:'');}
function openDaySheet(y,w,d,o){if(!canWrite)return openDaySheet0(y,w,d);o=o||{};
  const W=getWeek(y,w);const dt=addDays(isoMonday(y,w),d);const iso=dt.toISOString().slice(0,10);
  const rows=dkRows(W,d);const add=!!o.add||!rows.length;let ci=!add&&o.at?rows.findIndex(o.at):-1;
  const r=ci>=0?rows[ci]:null;const ed=!!r||add;let slot=r?r[1]:(o.slot||(rows.some(x=>x[1]==='m')?'e':'m'));
  const fest=festFor(y,w,d,W),hm=holMealOn(iso);const isT=y===NOW.y&&w===NOW.w&&d===(today.getDay()+6)%7;const note=W&&W.n?W.n[d]:'';
  const lbl=(isT?'Idag · ':'')+DAYN[d]+' '+dt.getUTCDate()+' '+MONS[dt.getUTCMonth()];
  const k=r?famOf(r[2]).key:'';const has=!!(r&&recHas(recOf(k)));const text=r?dkFull(r):'';
  const pic=picOf(W,d);const fi=r&&holFood(iso)?'':calIcon(y,w,d,W,fest);
  const art=()=>r?(r===pic?(fi?`<span class="dart dart-hm"><img alt="" src="${fi}"></span>`:dayArtHTML(y,w,W,d,'dart-xl')):dishThumb(r)):(fi&&!rows.length?`<span class="dart dart-hm"><img alt="" src="${fi}"></span>`:'<span class="dart dart-e"></span>');
  const ph=slot==='m'?'Vad blir det till middag?':slot==='f'?'Vad blir det till frukost?':slot==='l'?'Vad blir det till lunch?':'Vad mer blir det?';
  const mine=r?omMineAt(y,w,d,k,r[2]):null;const big0=rows.find(x=>x[1]==='m')||rows[0];
  // den öppna rätten: skrivruta, piller, recept och betyg
  const edH=()=>{let e=`<div class="dk-x${r===big0||(!r&&slot==='m')?' dk-big':''}"><div class="dsh-top"><span class="dsh-art">${art()}</span><div class="dsh-t"><small>${DK_SL[slot].toUpperCase()}</small>
    <div class="dk-ti"><textarea id="dkIn" data-notop spellcheck="false" rows="1" enterkeyhint="done" autocomplete="off" aria-label="Rätt" placeholder="${ph}">${esc(text)}</textarea><button type="button" class="dk-clr" aria-label="Töm"${text?'':' hidden'}>${DK_X}</button></div></div>${r?'<button type="button" class="dk-fold" data-dkfold aria-label="Fäll ihop">⌃</button>':''}</div>
    <div class="dk-pl" id="dkPl"></div><div id="dkNoteBox"></div><div class="apk dk-apk" id="dkApk" hidden></div><div id="dkSug"></div>
    <div class="dk-src"${text?' hidden':''}><button type="button" class="wbtn" data-dkkb>Kokboken</button><button type="button" class="wbtn" data-dkid>Idéer</button></div><div class="dk-body">`;
    const pgi=r&&!has?pgFind(r[2]):null;
    if(r){e+=has?`<div class="dsh-b"><button type="button" class="wbtn p" data-dgo>Öppna receptet</button>${todayCook(r)?'<button type="button" class="wbtn" data-dcook>Matlagningsläge</button>':''}</div>`:pgi?`${pgi.note?`<div class="dsh-ex pg-dn"><small>DINA ANTECKNINGAR</small><span>${esc(pgi.note)}</span></div>`:''}<div class="dsh-b"><button type="button" class="wbtn p" data-pgopen="${esc(pgi.id)}">Öppna idén</button></div>`:`<p class="dsh-no">Inget recept än</p><div class="dsh-b"><button type="button" class="wbtn" data-dlink>Koppla till recept</button><button type="button" class="wbtn" data-dadd>Skapa recept</button></div>`;
      e+=`<details class="dk-om"><summary>Betyg och kommentarer${mine&&(mine.r||mine.c)?' · ✓':''}</summary>${omBlockHTML(y,w,d,k,r[2],mine,{t:r[2],nt:r[5]||'',tb:r[6]||[],sa:r[7]||[],gr:r[8]||[]})}</details>`;}
    return e+`</div></div>`;};
  // hopfällda rätter: middagen först och lite större, sedan lunch, frukost och extra
  const rowH=(x,i)=>`<button type="button" class="dk-o${x===big0?' dk-big':''}" data-dkat="${i}">${x===big0?dayArtHTML(y,w,W,d,'dart-xl'):dishThumb(x)}<span><small>${DK_SL[x[1]].toUpperCase()}</small><b>${esc(dkFull(x))}</b></span><i aria-hidden="true">›</i></button>`;
  let h=`<h2 style="height:0;margin:0;overflow:hidden">${esc(lbl)}</h2><div class="dsh dk"><div class="dk-hd"><small>${esc(lbl.toUpperCase())}</small>${fest?festLbl(fest):''}</div><div class="dk-list">`;
  if(add&&!rows.length)h+=edH();
  rows.forEach((x,i)=>{h+=i===ci?edH():rowH(x,i);});
  if(add&&rows.length)h+=edH();
  h+=`</div>`;
  if(!add)h+=`<button type="button" class="dk-add" data-dkadd>+ Lägg till en rätt</button>`;
  if(hm)h+=`<div class="dsh-b dk-hol"><button type="button" class="wbtn" data-dhol>Öppna menyn för ${esc(hm.m.t.toLowerCase())}</button></div>`;
  if(note)h+=`<div class="dsh-ex"><small>DAGENS NOT</small><span>${esc(note)}</span></div>`;
  h+=`<div class="dk-ft"><span></span>${rows.length?'<button type="button" data-dkmv>Flytta dagen</button>':''}</div><div id="dkMv"></div>
    <div class="dsh-n"><button type="button" data-dnav="-1">‹ ${DAYS3[(d+6)%7]}</button><button type="button" data-dnav="1">${DAYS3[(d+1)%7]} ›</button></div></div>`;
  const bg=sheetModal(h,lbl);const q=a=>bg.querySelector(a);const sh=q('.sheet');
  bg.querySelectorAll('img[data-img]:not([src])').forEach(i=>loadImg(i.dataset.img));
  const reopen=(p)=>{if(!bg.isConnected)return;swapSheet(bg,()=>openDaySheet(y,w,d,p));};
  const atRow=(s,t)=>x=>x[1]===s&&x[2]===t;
  // spara rätten (ny eller ändrad)
  let busy=false,gone=false;
  const commit=async(txt,c)=>{c=c||{};txt=String(txt||'').replace(/\s+/g,' ').trim();if(!txt||busy)return;if(r&&txt===text&&!c.force){return;}busy=true;
    try{const W0=getWeek(y,w);const hints={};if(r)for(const [kk,l] of [['tb',r[6]],['sa',r[7]],['gr',r[8]]])for(const t of l||[])hints[t.toLowerCase()]=kk;
      const p=parseDish(txt,hints);const nr=r?[...r]:[d,slot,'','','','',[],[],[],'','',null];nr[2]=p?p.t:cap1(txt);nr[6]=p?p.tb:[];nr[7]=p?p.sa:[];nr[8]=p?p.gr:[];
      if(!r||famOf(nr[2]).key!==famOf(r[2]).key){nr[3]=c.c&&CATS[c.c]!==undefined?c.c:catFor(nr[2]);nr[11]=null;nr[9]=c.link||'';if(r)nr[10]='';}
      const s=c.sid&&home.soon.find(z=>z.id===c.sid);if(s){if(s.link)nr[9]=s.link;if(s.note&&!nr[10])nr[10]=s.note;}
      await writeWeek(y,w,sortM((W0?W0.m:[]).filter(x=>x!==r).concat([nr])),W0?W0.n:{},W0?W0.tag:'',W0?W0.f:{});
      if(s){if(soonIsWish(s))wishToRec(s.t,s.link,s.note);soonPlanned(new Set([s.id]));}
      gone=true;toast('Sparat');render0();reopen({at:atRow(nr[1],nr[2])});}catch(e){console.error(e);toast(errMsg(e),4000);}busy=false;};
  const delRow=async()=>{if(!r)return;const W0=getWeek(y,w);if(!W0)return;const snap=W0.m.map(x=>[...x]),n=W0.n,tg=W0.tag,f=W0.f;
    try{await writeWeek(y,w,W0.m.filter(x=>x!==r),n,tg,f);render0();toastAct((r[2]||'Rätten')+' är borttagen','Ångra',async()=>{await writeWeek(y,w,snap,n,tg,f);render0();});}catch(e){toast(errMsg(e),4000);}};
  // när kortet stängs: spara det som skrivits, eller ta bort rätten om rutan lämnats tom
  const rm=bg.remove;bg.remove=function(){if(!gone){gone=true;const v=ta.value.replace(/\s+/g,' ').trim();if(!v&&r)delRow();else if(v&&v!==text){busy=false;commit(v);}}return rm.apply(this,arguments);};
  // skrivrutan
  const ta=q('#dkIn')||document.createElement('textarea'),clr=q('.dk-clr')||document.createElement('button');const fit=()=>{ta.style.height='auto';if(ta.scrollHeight)ta.style.height=ta.scrollHeight+'px';};fit();setTimeout(fit,40);
  const pool=()=>{const seen=new Set();return recPool().filter(x=>{if(!x.t||!recHas(x))return false;const id=x.k+'|'+x.t.trim().toLowerCase();return !seen.has(id)&&seen.add(id);});};let P=null,cur=[];
  const typing=v=>{sh.classList.toggle('dk-typ',v!==text);if(r){const a=q('.dsh-art');if(!v.trim()&&!a.dataset.e){a.dataset.e=1;a.innerHTML='<span class="dart dart-e"></span>';}else if(v.trim()&&a.dataset.e){delete a.dataset.e;a.innerHTML=art();}}q('.dk-src').hidden=!!v.trim();clr.hidden=!v;};
  const sug=()=>{const v=ta.value.trim().toLowerCase();const box=q('#dkSug');if(!v||ta.value.trim()===text){box.innerHTML='';return;}P=P||pool();
    cur=P.filter(x=>String(x.t).toLowerCase().includes(v)).sort((a,b)=>String(a.t).toLowerCase().indexOf(v)-String(b.t).toLowerCase().indexOf(v)).slice(0,4);
    box.innerHTML=`<div class="dk-sug">${cur.length?'<small>UR KOKBOKEN</small>':''}${cur.map((x,i)=>`<button type="button" data-dkrc="${i}">${x.img&&x.img[0]?`<span class="dart dart-ph">${imgTag(x.img[0])}</span>`:dartHTML(x.t,x.rv||'','')}<b>${esc(x.t)}</b></button>`).join('')}<button type="button" class="dk-own" data-dkuse><span class="dart dart-e"></span><b>Använd ”${esc(ta.value.trim())}”</b></button></div>`;
    box.querySelectorAll('img[data-img]:not([src])').forEach(i=>loadImg(i.dataset.img));};
  ta.addEventListener('input',()=>{fit();typing(ta.value);sug();});
  ta.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();const v=ta.value.trim();if(v)commit(v);else if(r){gone=true;bg.remove();delRow();}}};
  ta.addEventListener('blur',()=>{setTimeout(()=>{if(!bg.isConnected||gone||busy||bg.contains(document.activeElement))return;const v=ta.value.trim();if(v&&v!==text)commit(v);},180);});
  // tryck på förslag och knappar ska inte ta fokus från rutan
  bg.addEventListener('pointerdown',e=>{if(e.target.closest('#dkSug button,.dk-clr'))e.preventDefault();});
  clr.onclick=()=>{ta.value='';fit();typing('');sug();ta.focus();};
  if(add&&!o.nofocus)setTimeout(()=>{if(bg.isConnected)ta.focus();},60);
  // måltid, anteckning och bild
  let slo=false;
  const pills=()=>{if(!q('#dkPl'))return;q('#dkPl').innerHTML=(slo?['f','l','m','e'].map(s=>`<button type="button" data-dksl="${s}"${s===slot?' class="on"':''}>${DK_SL[s]}</button>`).join(''):`<button type="button" class="on" data-dkslo>${DK_SL[slot]} ▾</button>`+(r?`<button type="button" data-dknote>${r[10]?'Anteckning ✓':'+ Anteckning'}</button><button type="button" data-dkimg>Byt bild</button>`:''));};pills();
  let apk=null;
  bg.addEventListener('click',async e=>{const t=e.target;let b;
    if(t.closest('[data-dkslo]')){slo=true;pills();return;}
    if(b=t.closest('[data-dksl]')){const s=b.dataset.dksl;slo=false;if(s===slot){pills();return;}if(!r){slot=s;reopen({add:true,slot:s});return;}
      const W0=getWeek(y,w);const nr=[...r];nr[1]=s;try{await writeWeek(y,w,sortM(W0.m.filter(x=>x!==r).concat([nr])),W0.n,W0.tag,W0.f);gone=true;render0();reopen({at:atRow(s,nr[2])});}catch(x){toast(errMsg(x),4000);}return;}
    if(t.closest('[data-dknote]')){const nb=q('#dkNoteBox');if(nb.firstChild){nb.innerHTML='';return;}nb.innerHTML=`<textarea class="dk-note" maxlength="300" rows="2" placeholder="Anteckning, t.ex. dubbel sats">${esc(r[10]||'')}</textarea>`;const n=nb.firstChild;n.focus();
      n.onchange=async()=>{const v=n.value.trim().slice(0,300);if(v===(r[10]||''))return;const W0=getWeek(y,w);const nr=[...r];nr[10]=v;try{await writeWeek(y,w,sortM(W0.m.filter(x=>x!==r).concat([nr])),W0.n,W0.tag,W0.f);gone=true;toast('Anteckningen är sparad');render0();reopen({at:atRow(nr[1],nr[2])});}catch(x){toast(errMsg(x),4000);}};return;}
    if(t.closest('[data-dkimg]')){const box=q('#dkApk');box.hidden=!box.hidden;if(!box.hidden&&!apk){apk=artPicker(box,()=>r[2],()=>r[3]||'',{hint:()=>artHint(r),onPick:()=>{q('.dsh-art').innerHTML=art();render0();},...(r===pic&&fi?{hol:fi,iso}:{})});}return;}
    if(b=t.closest('[data-dkrc]')){const rc=cur[+b.dataset.dkrc];if(rc)commit(kbName(rc),{c:rc.rv,link:rc.link,force:1});return;}
    if(t.closest('[data-dkuse]')){commit(ta.value);return;}
    if(t.closest('[data-dkkb]')){kbPickSheet(rc=>commit(kbName(rc),{c:rc.rv,link:rc.link,force:1}));return;}
    if(t.closest('[data-dkid]')){const week=(W?W.m:[]).filter(x=>x[1]==='m'),cats={};for(const x of week){const kk=x[3]||guessCat(x[2]);cats[kk]=(cats[kk]||0)+1;}
      const ctx={y,w,d,cats,names:new Set(week.map(x=>x[2].trim().toLowerCase())),keys:new Set(week.map(x=>famOf(x[2]).key))};
      openSuggest(d,null,{y,w,ctx,modal:true,onPick:(name,c,sid)=>commit(name,{c,sid,force:1})});return;}
    if(b=t.closest('[data-dkat]')){const x=rows[+b.dataset.dkat];const v=ta.value.trim();if(v&&v!==text){await commit(v);return;}gone=true;if(!v&&r)await delRow();reopen({at:atRow(x[1],x[2])});return;}
    if(t.closest('[data-dkfold]')){const v=ta.value.trim();if(v&&v!==text){await commit(v);return;}gone=true;if(!v&&r)await delRow();reopen({});return;}
    if(t.closest('[data-dkadd]')){gone=true;reopen({add:true});return;}
    if(t.closest('[data-dkmv]')){const box=q('#dkMv');if(box.firstChild){box.innerHTML='';return;}const mon=isoMonday(y,w);
      box.innerHTML=`<div class="dk-mv"><small>Flytta dagens rätter till … (byter plats om dagen har något)</small>${[0,1,2,3,4,5,6].filter(j=>j!==d).map(j=>{const L=dkRows(W,j);const dj=addDays(mon,j);return `<button type="button" data-dkto="${j}"><span class="dk-dc">${DAYS3[j]}<b>${dj.getUTCDate()}</b></span><span class="dk-mt">${L.length?esc(L.map(x=>x[2]).join(' · ')):'<i>tom</i>'}</span>${L.length?'<em>byt plats</em>':''}</button>`;}).join('')}</div>`;
      box.scrollIntoView({block:'nearest',behavior:'smooth'});return;}
    if(b=t.closest('[data-dkto]')){const j=+b.dataset.dkto,had=dkRows(W,j).length;gone=true;bg.remove();if(await swapDays(y,w,d,j)){render0();toastAct(had?'Bytte plats med '+DAYN[j].toLowerCase():'Flyttad till '+DAYN[j].toLowerCase(),'Ångra',async()=>{if(await swapDays(y,w,d,j))render0();});}return;}
  });
  // samma knappar som förut: recept, matlagning, högtidsmeny, kommentar, bläddra mellan dagar
  bg.querySelectorAll('[data-dnav]').forEach(b=>b.onclick=()=>{const n=addDays(dt,+b.dataset.dnav);const iw=isoWeek(new Date(n.getUTCFullYear(),n.getUTCMonth(),n.getUTCDate()));bg.remove();openDaySheet(iw.y,iw.w,(n.getUTCDay()+6)%7);});
  const bindC=c=>{let tm=0,own=mine;const save=()=>{clearTimeout(tm);const v=c.value.trim().slice(0,500);if(v===(own?own.c||'':''))return;own=omSave(y,w,d,k,r[2],{c:v});};
    c.oninput=()=>{clearTimeout(tm);tm=setTimeout(save,700);};c.onchange=()=>{save();toast('Kommentaren är sparad');};};
  if(q('.dsh-c'))bindC(q('.dsh-c'));
  if(q('.dsh-cadd'))q('.dsh-cadd').onclick=e=>{e.stopPropagation();const c=document.createElement('textarea');c.className='dsh-c';c.maxLength=500;c.rows=2;c.placeholder='Hur blev det?';c.setAttribute('aria-label','Din kommentar');e.target.replaceWith(c);bindC(c);c.focus();};
  if(q('[data-dcook]'))q('[data-dcook]').onclick=()=>{const rs=recsOf(k);const x=rs.find(z=>z.ing||z.steps)||rs[0];bg.remove();if(x)openCookMode(x);};
  if(q('[data-dgo]'))q('[data-dgo]').onclick=()=>{bg.remove();go(slug(k));};
  if(q('[data-dadd]'))q('[data-dadd]').onclick=()=>{bg.remove();const tn=famOf(r[2]).name||r[2];openRecipeAdd({title:tn,forceKey:k,after:()=>render0()});};
  if(q('[data-dlink]'))q('[data-dlink]').onclick=()=>{bg.remove();recLinkSheet(k,famOf(r[2]).name||r[2]);};
  if(q('[data-dhol]'))q('[data-dhol]').onclick=()=>{bg.remove();const e=document.createElement('i');e.dataset.hmopen=hm.H.id+'|'+hm.m.id;document.body.appendChild(e);e.click();e.remove();};
  return bg;}
document.addEventListener('click',e=>{const t=e.target.closest&&e.target.closest('[data-dsheet]');if(t){if(e.target.closest('.recbtn,.wfb-ic,.wfb-peek,.wbig-arr,.wbig-b,button.wbig-mini'))return;const [yy,ww,dd]=t.dataset.dsheet.split('-').map(Number);openDay(yy,ww,dd);return;}
  const c=e.target.closest&&e.target.closest('[data-cmw]');if(c){const [yy,ww]=c.dataset.cmw.split('-').map(Number);calMode='v';calPick=null;try{localStorage.setItem('matsedel-cal','v');}catch(x){}setHomeWeek(yy,ww,'');render0();window.scrollTo(0,0);return;}
});
// Pilen är en egen knapp: genväg till receptet eller menyn. Själva bilden öppnar dagens översiktskort.
// pilen uppe till höger på dagens kort: till receptet (eller menyn/idén)
const wkArr=(attr,lbl)=>`<button type="button" class="wbig-arr"${attr} aria-label="${lbl}"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 17 17 7M8 7h9v9"/></svg></button>`;
function wkCircles(y,w,W,cur,mon,qe,pd){
  const key=y+'-'+w,td=(today.getDay()+6)%7;
  const mealsOf=d=>headOf(W,d);
  if(wkSelKey!==key||wkSel==null){wkSelKey=key;wkSel=cur?td:(()=>{for(let d=0;d<7;d++)if(mealsOf(d).length)return d;return 0;})();}
  let c='';
  for(let d=0;d<7;d++){const ms=mealsOf(d),dt=addDays(mon,d),isT=cur&&d===td,on=d===wkSel,sz=d===wkSel?78:46,SUM=[0,1,2,3,4,5,6].reduce((a,i)=>a+(i===wkSel?78:46),0);
    const p=picOf(W,d),rc=p?todayRec(p):null;const pid=rc&&rc.img&&rc.img[0];
    const iso=dt.toISOString().slice(0,10),hi=ms.length&&holFood(iso)?'':calIcon(y,w,d,W,festFor(y,w,d,W));const art=hi?`<span class="dart dart-hm"><img alt="" src="${hi}"></span>`:p?(pid&&!artOv(p[2])?`<span class="dart dart-ph">${imgTag(pid)}</span>`:dartHTML(p[2],p[3],'dart-m',artHint(p))):'<span class="dart dart-e"></span>';
    c+=`<button type="button" class="wcir${on?' sel':''}${isT?' today':''}" style="width:min(${Math.max(sz,38)}px,calc((min(100vw,520px) - 72px) * ${(Math.max(sz,38)/SUM*0.97).toFixed(4)}))" data-wsel="${d}" data-wday="${y}-${w}-${d}" aria-label="${DAYN[d]} ${dt.getUTCDate()}${ms.length?': '+esc(ms[0][2]):', inget planerat'}" aria-pressed="${on}"><span class="wcir-a" style="--s:min(${sz}px,calc((min(100vw,520px) - 72px) * ${(sz/SUM*0.97).toFixed(4)}))">${art}</span><span class="wcir-d">${DAYS3[d]}</span><b>${dt.getUTCDate()}</b><i></i></button>`;}
  const d=wkSel,ms=mealsOf(d),dt=addDays(mon,d);
  const lbl=cur&&d===td?`Idag, ${DAYN[d].toLowerCase()} ${dt.getUTCDate()} ${MONS[dt.getUTCMonth()]}`:`${DAYN[d]} ${dt.getUTCDate()} ${MONS[dt.getUTCMonth()]}`;
  // rubrik på kortet: "Ikväll · tisdag 22 dec" för idag, annars dagens namn
  const kv=`<div class="wbig-kv">${cur&&d===td?'Ikväll':DAYN[d]} <span>· ${cur&&d===td?DAYN[d].toLowerCase()+' ':''}${dt.getUTCDate()} ${MONS[dt.getUTCMonth()]}</span></div>`;
  let card='';const hmS=holMealOn(dt.toISOString().slice(0,10));const hmo=hmS?`data-hmopen="${hmS.H.id}|${hmS.m.id}"`:'';
  const fest=festFor(y,w,d,W),fi=calIcon(y,w,d,W,fest);
  const food=ms.length&&holFood(dt.toISOString().slice(0,10));
  if(fi&&!food){ // Helbild på högtidsdagar, med eller utan mat
    const m=ms[0],k=m?famOf(m[2]).key:'',has=!!(m&&recHas(recOf(k)));
    const fn=fest?fest.t||FEST_NAME[fest.ic]||'Firande':'';
    const title=hmS?(hmS.m.d.slice(5)==='12-13'&&fn&&fn!==hmS.m.t?fn+' · '+hmS.m.t:hmS.m.t):fn;
    const sub=ms.length?ms.map(x=>x[2]).join(' / '):(hmS?holMealSum(hmS):'');
    const goA=hmS?` ${hmo}`:m?(has||!canWrite?` data-go="${slug(k)}"`:` data-todayadd="${esc(k)}" data-tn="${esc(famOf(m[2]).name||m[2])}" data-day="${y}-${w}-${d}"`):'';
    const fm=dishMinis([...ms,...(ms.length&&W?W.m.filter(x=>x[0]===d&&x[1]==='e'):[])],'wbig-mini');
    card=`<div class="wbig wbig-ov wbig-fest${fm?' multi':''}" data-dsheet="${y}-${w}-${d}" role="button" tabindex="0" aria-label="Dagens översikt: ${esc(title)}"><span class="wbig-m"><img alt="" decoding="sync" src="${holHeroSrc(fi)}"></span><span class="wbig-sc"></span>${goA?wkArr(goA,hmS?'Öppna menyn':'Öppna receptet'):''}${fm?`<div class="wbig-minis">${fm}</div>`:''}<div class="wbig-ot">${kv}<h3>${esc(title)}</h3>${sub?`<p class="wbig-sub">${esc(sub)}</p>`:''}${hmS?'<div class="wbig-chips"><span>Öppna menyn ›</span></div>':m&&!has?'<div class="wbig-chips"><span>Inget recept än</span></div>':''}${!m&&!hmS&&canWrite?`<div class="wbig-b"><button type="button" class="wbtn p"${qe(y,w,d)}>Planera</button><button type="button" class="wbtn"${qe(y,w,d)} data-wqi="i">Idéer</button></div>`:''}</div></div>`;}
  else if(hmS&&!food)card=`<div class="wbig wbig-e wbig-hm" data-dsheet="${y}-${w}-${d}" ${hmo} role="button" tabindex="0" aria-label="Öppna ${esc(hmS.m.t)}">${kv}<h3>${esc(hmS.m.t)}</h3><p>${esc(holMealSum(hmS))}</p><span class="wbig-hml">Öppna menyn ›</span></div>`;
  else if(ms.length){const m=ms[0],k=famOf(m[2]).key,has=recHas(recOf(k));
    const btn=has||!canWrite?`<button type="button" class="wbtn p" data-go="${slug(k)}">Öppna receptet</button>`:`<button type="button" class="wbtn p" data-todayadd="${esc(k)}" data-tn="${esc(famOf(m[2]).name||m[2])}">Lägg till recept</button>`;
    const p=picOf(W,d),rc0=todayRec(p),pid0=rc0&&rc0.img&&rc0.img[0],a0=dishArt(p[2],p[3],artHint(p)),isPh=!!(pid0||(a0&&DISH_PHOTO[a0[0]]));
    const pgi=has?null:pgFind(m[2]);
    const goA=pgi?` data-pgopen="${esc(pgi.id)}"`:has||!canWrite?` data-go="${slug(k)}"`:` data-todayadd="${esc(k)}" data-tn="${esc(famOf(m[2]).name||m[2])}" data-day="${y}-${w}-${d}"`;
    const holMini=fi?`<${hmS?`button type="button" ${hmo}`:'span'} class="wbig-mini" aria-label="${esc(hmS?'Öppna menyn för '+hmS.m.t:fest&&fest.t||'Högtid')}"><span class="dart dart-hm"><img alt="" src="${fi}"></span></${hmS?'button':'span'}>`:'';
    const minis=holMini+dishMinis(dishesOf(W,d,ms).filter(x=>x!==m&&x!==p),'wbig-mini');
    card=`<div class="wbig wbig-ov${isPh?'':' lt'}${minis?' multi':''}" data-dsheet="${y}-${w}-${d}" role="button" tabindex="0" aria-label="Dagens översikt: ${esc(m[2])}">${wkMedia(p)}<span class="wbig-sc"></span>${wkArr(goA,pgi?'Öppna idén':has||!canWrite?'Öppna receptet':'Lägg till recept')}${minis?`<div class="wbig-minis">${minis}</div>`:''}<div class="wbig-ot">${kv}<h3>${ms.map(mealHTML).join(' / ')}</h3><div class="wbig-chips">${has?'':pgi?'<span>Idé på gång</span>':'<span>Inget recept än</span>'}</div></div></div>`;}
  else card=`<div class="wbig wbig-e"><div class="wbig-plate">${WK_PLATE}</div>${kv}<h3>Inget planerat än</h3>${canWrite?`<p>Skriv in något, få idéer eller låt appen slumpa fram ett förslag.</p><div class="wbig-b"><button type="button" class="wbtn p"${qe(y,w,d)}>Planera</button><button type="button" class="wbtn"${qe(y,w,d)} data-wqi="i">Idéer</button></div><button type="button" class="wbig-lk"${qe(y,w,d)} data-wqi="r">Slumpa något åt oss</button>`:''}</div>`;
  const big=[0,1,2,3,4,5,6].reduce((a,i)=>a+(i===wkSel?78:46),0);
  return {card,circ:`<div class="wcirs" style="--wmax:min(78px,calc((min(100vw,520px) - 72px) * ${(78/big*0.97).toFixed(4)}))">${c}</div>`};}
document.addEventListener('click',e=>{const ho=e.target.closest&&e.target.closest('[data-hmopen]');if(ho){const [hid,mid]=ho.dataset.hmopen.split('|');const H=home.hol.find(x=>x.id===hid),M=H&&H.meals.find(x=>x.id===mid);if(H){holOccH=H.id;holOcc=M?M.id:'';holOccName=M?M.t.toLowerCase():'';holDet=true;holMoveMode=false;holMemEdit=false;holFold.clear();holTab='food';go('hogtid-'+H.id);}return;}const b=e.target.closest&&e.target.closest('[data-wsel]');if(b){const [yy,ww,dd]=b.dataset.wday.split('-').map(Number);if(wkSel===dd&&b.classList.contains('sel')){openDay(yy,ww,dd);return;}wkSel=dd;keepScroll(()=>render0());return;}});
// Håll var som helst på cirklarna och dra: markeringen flyttar sig från där den står, bilden ovanför följer med
function scrubDays(c,pick,done){let x0=null,y0=0,d0=0,on=false,end=0;
  c.addEventListener('pointerdown',e=>{if(e.button>0)return;x0=e.clientX;y0=e.clientY;d0=wkSel;on=false;});
  c.addEventListener('pointermove',e=>{if(x0===null)return;const dx=e.clientX-x0;
    if(!on){if(Math.abs(dx)<8||Math.abs(dx)<Math.abs(e.clientY-y0))return;on=true;try{c.setPointerCapture(e.pointerId);}catch(x){}}
    const r=c.getBoundingClientRect();pick(Math.max(0,Math.min(6,d0+Math.round(dx/(r.width/10)))));});
  const up=()=>{x0=null;if(!on)return;on=false;end=Date.now();done();};
  c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
  c.addEventListener('click',e=>{if(Date.now()-end<400){e.stopPropagation();e.preventDefault();}},true);}
// Fångas före knappens egen klickhanterare, som stoppar händelsen
document.addEventListener('click',e=>{const q=e.target.closest&&e.target.closest('[data-wqi]');if(q){const id=q.dataset.wqi==='r'?'#qeRoll':'#qeSugBtn';setTimeout(()=>{const t=document.querySelector(id);t&&t.click();},300);}},true);
function todayMedia(m,fb){const r=todayRec(m);const c=m[3]||'';const ini=esc(((r&&r.t)||m[2]||'?').trim().charAt(0).toUpperCase());
  const iid=fb&&fb.img&&fb.img[0]?fb.img[0]:(r&&r.img&&r.img[0]);return `<div class="tdmedia tk-${c}">${iid?imgTag(iid):`<span class="tdinit">${ini}</span>`}</div>`;}
function todayHero(W,y,w,pd){const d=(today.getDay()+6)%7;const ms=W?W.m.filter(x=>x[0]===d&&x[1]==='m'):[];const dt=addDays(isoMonday(y,w),d);const lbl=`Idag, ${DAYN[d].toLowerCase()} ${dt.getUTCDate()} ${MONS[dt.getUTCMonth()]}`;
  if(!ms.length)return canWrite?`<button type="button" class="tdhero nh nh-empty"${pd(y,w,d)}><span class="nh-t"><small>${lbl}</small><b>Inget planerat idag</b><span class="nh-go">Planera</span></span><i class="nh-plus" aria-hidden="true">+</i></button>`:'';
  const m=ms[0];const k=famOf(m[2]).key;const has=recHas(recOf(k));const nm=ms.map(mealHTML).join(' / ');const fb=fbLatest(k);
  const iid0=fb&&fb.img&&fb.img[0]?fb.img[0]:(todayRec(m)&&todayRec(m).img&&todayRec(m).img[0]);const media=iid0?`<span class="dart dart-ph">${imgTag(iid0)}</span>`:dartHTML(m[2],m[3],'dart-xl');const goA=has||!canWrite?` data-go="${slug(k)}"`:` data-todayadd="${esc(k)}" data-tn="${esc(famOf(m[2]).name||m[2])}" data-day="${y}-${w}-${d}"`;
  return `<div class="tdhero nh"><button type="button" class="tdh-b nh-b"${goA}><span class="nh-t"><small>${lbl.toUpperCase()}</small><b>${nm}</b>${CAT_LBL[m[3]]?`<small class="nh-sub">${CAT_LBL[m[3]]}${fb?' · så blev den sist '+esc(fbWhen(fb)):''}</small>`:(fb?`<small class="nh-sub">Så blev den sist · ${esc(fbWhen(fb))}</small>`:'')}<span class="nh-go">${has||!canWrite?'Öppna':'Lägg till recept'}</span></span>${media}</button></div>`;}
function todayCook(m){const r=todayRec(m);return r&&(r.ing||r.steps)?`<button type="button" class="tdcook" data-todaycook="${esc(famOf(m[2]).key)}">Matlagningsläge</button>`:'';}
