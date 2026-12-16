/* Önska middag: önskelista med planeringsläge, favoriter att bläddra bland (med kökfilter) och arkiv */
let onTab='lagat',onKok='',onQ='',onMore=20;const onKeep=new Map(),onOrder=[];// urbockade önskningar står kvar på sin plats tills man lämnar sidan
let onRev=false;const onRevOrder=[];// Justera betyg: ordningen låses medan man ändrar
let onPM={on:false,sel:null,c:'',from:null,ask:null,reloc:false,viaChip:false,wy:0,ww:0};// planeringsläget
const ON_KOK={sve:'Husmanskost',ita:'Italienskt',mex:'Tex-Mex',thai:'Thai',indiskt:'Indiskt',japkor:'Asiatiskt',kina:'Asiatiskt',eng:'Brittiskt',usa:'Amerikanskt',fra:'Franskt',medel:'Medelhavet'};
const onKokOf=g=>ON_KOK[g.k]||'Övrigt';
function onPMReset(){onPM={on:false,sel:null,c:'',from:null,ask:null,reloc:false,viaChip:false,wy:NOW.y,ww:NOW.w};}
function onReset(){onRev=false;onRevOrder.length=0;onTab='lagat';onKok='';onQ='';onMore=20;onKeep.clear();onOrder.length=0;onPMReset();}
function onOrderSync(){for(const x of (home.soon||[]).filter(soonIsWish)){const k=x.t.toLowerCase();if(!onOrder.includes(k))onOrder.push(k);}}
const onSub=x=>[x.by&&!fbMine(x.by)?fbNm(x.by)+' önskar':'',x.sn||'',x.note||''].filter(Boolean).join(' · ');
/* notis i Matsedel om nya önskningar från familjen. Stängs med × eller när rätten planerats in (sparas per enhet) */
function wishDis(){try{return JSON.parse(localStorage.getItem('matsedel-wish-dis'))||[];}catch(e){return [];}}
function wishDismiss(xs){try{localStorage.setItem('matsedel-wish-dis',JSON.stringify([...wishDis(),...xs.map(x=>x.id+'|'+x.at)].slice(-300)));}catch(e){}}
// önskningar som redan var sedda i Kokbokens gamla notis ska inte dyka upp igen
function wishBase(){try{let b=localStorage.getItem('matsedel-wish-base');if(b===null){b=[fbSeenTs(),wishSeenTs()].sort().pop();localStorage.setItem('matsedel-wish-base',b);}return b;}catch(e){return '';}}
function wishNew(){if(!meOwner)return [];const b=wishBase(),dis=new Set(wishDis());
  let L=(home.soon||[]).filter(x=>x.by&&!fbMine(x.by)&&x.at>b&&!dis.has(x.id+'|'+x.at));if(!L.length)return L;
  const pm=onPlannedMap(),done=L.filter(x=>pm.has(famOf(x.t).key));
  if(done.length){wishDismiss(done);L=L.filter(x=>!done.includes(x));}
  return L.sort((a,c)=>c.at.localeCompare(a.at));}
function wishNotisHTML(){const L=wishNew();if(!L.length)return '';
  const ids=[...new Set(L.map(x=>x.by))].filter(id=>fbNames[id]===undefined);
  if(ids.length)Promise.all(ids.map(fbName)).then(()=>{if(route.tab==='vecka'&&!editing&&!inputFocused()&&!document.querySelector('.sheetbg,.ie-card'))keepScroll(()=>render0());});
  const who=[...new Set(L.map(x=>fbNm(x.by)))],nm=who.length>2?'Familjen':who.join(' och ');
  return `<div class="wn${wnOpen?' open':''}"><div class="wn-h"><button type="button" class="wn-q" data-wntog aria-expanded="${wnOpen}"><span class="wn-s" aria-hidden="true">☆</span><span class="wn-l">${esc(nm)} önskar sig <b>${L.length===1?esc(L[0].t):L.length+' rätter'}</b></span><span class="wn-c" aria-hidden="true">▾</span></button><button type="button" class="wn-x" data-wnxall aria-label="Okej, sett">×</button></div><div class="wn-b"><div class="wn-in">${L.map(x=>`<div class="wn-r"><span class="wn-t"><b>${esc(x.t)}</b>${who.length>1||x.note?`<i>${esc([who.length>1?fbNm(x.by):'',x.note?'”'+x.note+'”':''].filter(Boolean).join(' · '))}</i>`:''}</span>${canWrite?`<button type="button" class="wn-p" data-wnplan="${esc(x.id)}">Planera in</button>`:''}<button type="button" class="wn-x" data-wnx="${esc(x.id)}" aria-label="Okej, sett">×</button></div>`).join('')}<button type="button" class="wn-more" data-wngo>Öppna önskelistan ›</button></div></div></div>`;}
let wnOpen=false;
document.addEventListener('click',e=>{
  const tg=e.target.closest('[data-wntog]');if(tg){wnOpen=tg.closest('.wn').classList.toggle('open');tg.setAttribute('aria-expanded',wnOpen);return;}
  if(e.target.closest('[data-wnxall]')){wishDismiss(wishNew());wnOpen=false;toast('Önskningarna ligger kvar på önskelistan');keepScroll(()=>render0());wfbDot();return;}
  if(e.target.closest('[data-wngo]')){onReset();go('onskelista');return;}
  const p=e.target.closest('[data-wnplan]');if(p){const x=home.soon.find(z=>z.id===p.dataset.wnplan);if(x)openPlanPicker(x.t,x.c||'',{noSoon:true,ml:x.link,mn:x.note});return;}
  const c=e.target.closest('[data-wnx]');if(c){const x=home.soon.find(z=>z.id===c.dataset.wnx);if(x){wishDismiss([x]);toast(x.t+' ligger kvar på önskelistan');}keepScroll(()=>render0());wfbDot();}});
function onskaCardHTML(){return `<button type="button" class="on-card" data-onska><span class="on-ic">💡</span><span class="on-t"><b>Önska middag</b><small>Bläddra bland rätter vi lagat och önska</small></span><span class="on-ch">›</span></button>`;}
function onDishes(){
  const rk={fav:0,ok:1};
  return mainGroups().filter(g=>okSuggest(g)&&!(rateItem(g.key)||{}).nf&&(rateOf(g.key)==='fav'||rateOf(g.key)==='ok')).sort((a,b)=>rk[rateOf(a.key)]-rk[rateOf(b.key)]||b.n-a.n||a.t.localeCompare(b.t,'sv'));
}
// närmaste kommande dag då rätten står i matsedeln
function onPlannedMap(){const m=new Map();const nk=NOW.y*100+NOW.w,td=isoDay();
  for(const W of allWeeks()){if(W.y*100+W.w<nk)continue;for(const x of W.m){if(x[1]!=='m'||!x[2]||!x[2].trim())continue;const iso=isoDay(addDays(isoMonday(W.y,W.w),x[0]));if(iso<td)continue;const k=famOf(x[2]).key;const o=m.get(k);if(!o||iso<o.iso)m.set(k,{iso,y:W.y,w:W.w,d:x[0]});}}
  return m;}
const onDayLbl=p=>{const d=addDays(isoMonday(p.y,p.w),p.d);return DAYN[p.d].slice(0,3)+' '+d.getDate()+' '+MONS[d.getMonth()].toLowerCase().slice(0,3);};
function onRow(t,c,sub,id,pm){const x=id?home.soon.find(z=>z.id===id):null;const on=id?!!(x&&soonIsWish(x)):wishOn(t);
  const p=on&&canWrite&&pm?pm.get(famOf(t).key):null;
  const pick=onPM.on&&on&&canWrite&&!p;const isSel=onPM.sel&&onPM.sel.toLowerCase()===t.toLowerCase();
  const right=p?`<button type="button" class="on-pd" data-onchg="${esc(t)}" data-c="${esc(c||'')}" data-p="${p.y}-${p.w}-${p.d}" aria-label="Ändra dag för ${esc(t)}">📅 ${esc(onDayLbl(p))}</button>`
    :`<button type="button" class="on-st${on?' on':''}" data-onw="${esc(t)}" data-c="${esc(c||'')}"${id?` data-id="${id}"`:''} aria-label="${on?'På önskelistan, tryck för att ta bort':'Lägg på önskelistan'}" aria-pressed="${on}">${ABAR_LAMP}</button>`;
  return `<div class="on-row${p?' pl':''}${pick?' pick':''}${isSel?' sel':''}"${pick?` data-onpick="${esc(t)}" data-c="${esc(c||'')}"`:''}>${pick?'<span class="on-radio"></span>':''}${dartHTML(t,c||'','wr-art')}<div class="on-dt"><b>${esc(t)}</b>${sub?`<small>${esc(sub)}</small>`:''}</div>${pick?'':right}</div>`;}
function onKokChips(all){const cnt=new Map();for(const g of all)cnt.set(onKokOf(g),(cnt.get(onKokOf(g))||0)+1);
  const ks=[...cnt.entries()].sort((a,b)=>(a[0]==='Övrigt')-(b[0]==='Övrigt')||b[1]-a[1]).map(e=>e[0]);
  return `<div class="on-chips on-kok"><button type="button" class="chip${onKok?'':' on'}" data-onkok="">Alla</button>${ks.map(k=>`<button type="button" class="chip${onKok===k?' on':''}" data-onkok="${esc(k)}">${esc(k)}</button>`).join('')}</div>`;}
function onWishRows(){onOrderSync();const m=new Map();for(const x of (home.soon||[]).filter(soonIsWish))m.set(x.t.toLowerCase(),{t:x.t,c:x.c,sub:onSub(x),id:x.id});for(const [k,o] of onKeep)if(!m.has(k))m.set(k,o);
  return onOrder.filter(k=>m.has(k)).map(k=>m.get(k));}
function onRevDishes(){const rk={fav:0,ok:1,no:2};const base=mainGroups().filter(g=>!['rest','hos','snabb'].includes(g.k)&&g.c!=='ö'&&!NOSUGGEST.test(g.t));
  if(!onRevOrder.length){onRevOrder.push(...base.filter(g=>rk[rateOf(g.key)]!==undefined).sort((a,b)=>rk[rateOf(a.key)]-rk[rateOf(b.key)]||b.n-a.n||a.t.localeCompare(b.t,'sv')).map(g=>g.key));onRevOrder.hid=new Set(onRevOrder.filter(k=>(rateItem(k)||{}).nf));}
  if(!onRevOrder.hid)onRevOrder.hid=new Set();
  const m=new Map(base.map(g=>[g.key,g]));return onRevOrder.filter(k=>!onRevOrder.hid.has(k)).map(k=>m.get(k)).filter(Boolean);}
let onHidOpen=false;
function onRevHidden(){onRevDishes();const m=new Map(mainGroups().map(g=>[g.key,g]));return [...onRevOrder.hid].filter(k=>(rateItem(k)||{}).nf).map(k=>m.get(k)).filter(Boolean);}
function onToggleHide(k){const it=home.rate.find(x=>x.k===k);if(!it)return;if(it.nf)delete it.nf;else it.nf=1;rateMap=null;saveHome('rate');}
function onHidBox(){const L=onRevHidden();if(!L.length)return '';
  return `<div class="on-hid"><button type="button" class="on-hidh" data-onhidtog aria-expanded="${onHidOpen}"><span>Dolda från favoriter (${L.length})</span><span>${onHidOpen?'⌃':'⌄'}</span></button>${onHidOpen?L.map(g=>`<div class="on-hidi"><span>${esc(g.t)}</span><button type="button" data-onunhide="${esc(g.key)}">Visa igen</button></div>`).join('')+'<p class="hint">Dolda rätter ligger kvar i statistik och på receptsidan, och behåller sitt betyg.</p>':''}</div>`;}
// betyg för hela rätten: ersätter betyg på enskilda varianter (annars väger "bra" varianter över "inte igen")
function onGroupRate(k,t,r){let it=home.rate.find(x=>x.k===k);if(!it){it={k,t,r:'',kid:''};home.rate.push(it);}
  const next=it.r===r?'':r;const kid=it.kid||'';delete it.vars;delete it.r0;delete it.kid0;it.r=next;it.kid=kid;
  if(!rateKeep(it))home.rate=home.rate.filter(x=>x!==it);rateMap=null;saveHome('rate');}
function onRevRow(g){const r=rateOf(g.key);const kk=ON_KOK[g.k]?onKokOf(g):'';
  const nf=!!(rateItem(g.key)||{}).nf;
  return `<div class="on-row rev${nf?' gone':''}">${dartHTML(g.t,g.c||'','wr-art')}<div class="on-dt"><b>${esc(g.t)}</b><small>${esc([kk,`lagad ${g.n} ${g.n===1?'gång':'gånger'}`].filter(Boolean).join(' · '))}</small>
    <span class="on-rs">${['fav','ok','no'].map(x=>`<button type="button" class="${r===x?'on':''}" data-onrate="${x}" data-k="${esc(g.key)}" data-t="${esc(g.t)}" aria-pressed="${r===x}">${RATE[x][0]} ${RATE[x][1]}</button>`).join('')}</span><span class="on-hrow"><button type="button" class="on-hide" data-onhide="${esc(g.key)}">${nf?'Dold. Visa här igen':'Dölj här'}</button></span></div></div>`;}
function onListHTML(){
  if(onTab==='onsk'){const rows=onWishRows();const pm=canWrite?onPlannedMap():null;
    if(!rows.length)return `<p class="hint">Önskelistan är tom. Tryck på stjärnan vid en rätt så hamnar den här.</p>`;
    const isP=o=>{const x=o.id?home.soon.find(z=>z.id===o.id):null;return !!pm&&!!x&&soonIsWish(x)&&pm.has(famOf(o.t).key);};
    const free=rows.filter(o=>!isP(o)),done=rows.filter(isP);const R=a=>a.map(o=>onRow(o.t,o.c,o.sub,o.id,pm)).join('');
    return done.length?(free.length?`<div class="on-sec">Önskade</div>${R(free)}`:'')+`<div class="on-sec">Inplanerade</div>${R(done)}`:R(free);}
  const q=onQ.trim().toLowerCase();
  const all=(onRev?onRevDishes():onDishes()).filter(g=>(!onKok||onKokOf(g)===onKok)&&(!q||g.t.toLowerCase().includes(q)));
  const hb=onRev?onHidBox():'';
  if(!all.length)return `<p class="hint">${q?'Inga rätter matchar sökningen.':'Inga rätter här än. Betygsätt middagar så dyker de upp.'}</p>`+hb;
  const sh=all.slice(0,onMore);
  return sh.map(g=>onRev?onRevRow(g):onRow(g.t,g.c,`Lagad ${g.n} ${g.n===1?'gång':'gånger'} · ${rateOf(g.key)==='fav'?'❤️ Jättegott':'👍 Bra'}`)).join('')+(all.length>sh.length?`<button type="button" class="btn on-more" data-onmore>Visa fler (${all.length-sh.length})</button>`:'')+hb;
}
function onUnwish(x){onKeep.set(x.t.toLowerCase(),{t:x.t,c:x.c,sub:onSub(x),id:(x.wf||x.src||x.link)?x.id:''});
  if(x.wf||x.src||x.link){delete x.w;delete x.wf;delete x.by;delete x.at;}else home.soon=home.soon.filter(z=>z!==x);saveHome('soon',true);}

// ----- planeringsläget
const onWk=(y,w)=>{const W=getWeek(y,w);return W?{m:W.m.map(a=>[...a]),n:{...(W.n||{})},tag:W.tag,f:W.f}:{m:[],n:{},tag:'',f:{}};};
const onSame=(a,b)=>a.length===b.length&&a.every((r,i)=>JSON.stringify(r)===JSON.stringify(b[i]));
// lägger rätten på en dag. from = rad som flyttas från en annan dag. mode: add | replace
async function onPlace(name,c,ty,tw,td,mode,from){
  const snaps=[[ty,tw,onWk(ty,tw)]];if(from&&!(from.y===ty&&from.w===tw))snaps.push([from.y,from.w,onWk(from.y,from.w)]);
  if(from){const W0=onWk(from.y,from.w);const m0=W0.m.filter(x=>!(x[0]===from.row[0]&&x[1]===from.row[1]&&x[2]===from.row[2]));await writeWeek(from.y,from.w,m0,W0.n,W0.tag,W0.f);}
  const W1=onWk(ty,tw);let m=W1.m;if(mode==='replace')m=m.filter(x=>!(x[0]===td&&x[1]==='m'));
  const row=from?[...from.row]:[td,'m',name,c||guessCat(name),'','',[],[],[],'',''];row[0]=td;row[1]='m';m.push(row);sortM(m);
  await writeWeek(ty,tw,m,W1.n,W1.tag,W1.f);
  return async()=>{for(const [y,w,W] of snaps)await writeWeek(y,w,W.m,W.n,W.tag,W.f);};}
function onDockHTML(){
  if(!onPM.on)return '';
  if(onPM.ask){const a=onPM.ask;const nm=onPM.sel;
    return `<div class="on-dock"><h4>${esc(DAYN[a.d])} ${a.dn} har redan en middag</h4><div class="on-ex">${esc(a.names.join(' / '))}</div>
    <button type="button" class="on-q p" data-ask="replace">Ersätt med ${esc(nm)}<small>${esc(a.names[0])} tas bort ur veckan</small></button>
    <button type="button" class="on-q" data-ask="add">Lägg till som extra måltid<small>Båda står kvar på dagen</small></button>
    <button type="button" class="on-q" data-ask="reloc">Flytta ${esc(a.names[0])} till en annan dag<small>Du väljer dag direkt efter</small></button>
    <button type="button" class="on-lnk" data-ask="">Avbryt</button></div>`;}
  if(!onPM.sel)return `<div class="on-dock"><h4>Planera in</h4><div class="on-ex">Välj en rätt i listan ovan</div><div class="on-foot"><button type="button" class="on-fb p" data-onclar>Klar</button></div></div>`;
  const {wy,ww}=onPM;const W=getWeek(wy,ww);const mon=isoMonday(wy,ww);const td=isoDay();const f=onPM.from;const pd=onPM.pend;
  const pdDay=pd&&pd.t==='day'?pd:null;
  const hint=pd?(pd.t==='rm'?`${esc(onPM.sel)} tas bort ur matsedeln. Önskan finns kvar i listan.`:`${esc(onPM.sel)} ${f?'flyttas':'läggs'} på ${DAYN[pd.d].toLowerCase()} ${addDays(isoMonday(pd.y,pd.w),pd.d).getDate()} ${MONS[addDays(isoMonday(pd.y,pd.w),pd.d).getMonth()].toLowerCase().slice(0,3)}.`):'';
  const foot=`<div class="on-foot"><button type="button" class="on-fb" data-onavb>Avbryt</button><button type="button" class="on-fb p" data-onok${pd?'':' disabled'}>Bekräfta</button></div>`;
  return `<div class="on-dock"><h4>${f?'Flytta':'Planera in'} <b>${esc(onPM.sel)}</b></h4>
  <div class="mv-nav"><button type="button" class="calarr" data-onwk="-1" aria-label="Föregående vecka"${wy*100+ww>NOW.y*100+NOW.w?'':' disabled'}>‹</button><b>Vecka ${ww}</b><button type="button" class="calarr" data-onwk="1" aria-label="Nästa vecka">›</button></div>
  <div class="on-days">${[0,1,2,3,4,5,6].map(d=>{const dt=addDays(mon,d);const here=f&&f.y===wy&&f.w===ww&&f.d===d;const ms=W?W.m.filter(x=>x[0]===d&&x[1]==='m').map(x=>x[2]):[];
    return `<button type="button" class="on-d${ms.length?' occ':''}${here?' here':''}${pdDay&&pdDay.d===d&&pdDay.y===wy&&pdDay.w===ww?' pend':''}" data-onday="${d}"${isoDay(dt)<td&&!here?' disabled':''}><span>${DAYN[d].slice(0,3)}</span><b>${dt.getDate()}</b><small>${esc(ms.length?ms[0]:'ledig')}</small></button>`;}).join('')}</div>
  <div class="on-mid"><div class="on-dh">${hint}</div>
  ${f?`<button type="button" class="on-lnk${pd&&pd.t==='rm'?' pend':''}" data-onrm>Ta bort från matsedeln</button>`:''}</div>${foot}</div>`;}
function renderOnska(v){
  if(route&&route.sub==='lista')onTab='onsk';else if(onTab==='onsk')onTab='lagat';
  const nWish=()=>{const pm=canWrite?onPlannedMap():null;return (home.soon||[]).filter(x=>soonIsWish(x)&&!(pm&&pm.has(famOf(x.t).key))).length;};
  setHeader(onTab==='onsk'?'Önskelistan':'Önska middag',onTab==='onsk'?'Det ni vill ha på middagsbordet':'Bläddra och önska');
  if(!onPM.wy)onPMReset();
  const draw=()=>{const y0=window.scrollY;
    const pm=canWrite&&onTab==='onsk'?onPlannedMap():null;
    const hasFree=!!pm&&onWishRows().some(o=>{const x=o.id?home.soon.find(z=>z.id===o.id):null;return x&&soonIsWish(x)&&!pm.has(famOf(o.t).key);});
    const showPlan=canWrite&&onTab==='onsk'&&(hasFree||onPM.on);
    hdrMenu([canWrite&&onTab==='lagat'?{t:onRev?'Klar med betyg':'Justera betyg',fn:()=>{onRev=!onRev;onRevOrder.length=0;onMore=20;draw();}}:null]);
    const nw=nWish();
    v.innerHTML=`${onTab==='onsk'?'':`<div class="on-starrow"><button type="button" class="on-star" data-onlist aria-label="Önskelistan">★${nw?`<span class="bd">${nw}</span>`:''}</button></div><div class="segtabs"><button type="button" class="seg${onTab==='lagat'?' on':''}" data-ontab="lagat">Våra favoriter</button><button type="button" class="seg${onTab==='ark'?' on':''}" data-ontab="ark">Arkiv</button></div>`}
    ${onTab==='lagat'?`${onKokChips(onRev?onRevDishes():onDishes())}
    <input class="on-s" id="onQ" type="search" placeholder="Sök, t.ex. lax eller gryta" value="${esc(onQ)}" autocomplete="off" enterkeyhint="search">`:''}
    ${onTab==='onsk'?`<div class="on-bar"><button type="button" class="on-own" data-onown>＋ Egen önskan</button>${showPlan?`<button type="button" class="on-planb${onPM.on?' on':''}" data-onplanmode>📅 Planera</button>`:''}</div>`:''}

    ${onTab==='ark'?'<div id="onArk" class="on-ark"></div>':`<div id="onList">${onListHTML()}</div>`}
    ${onPM.on?'<div class="on-spacer"></div>':''}
    ${onRev&&onTab==='lagat'?'<div class="on-spacer rv"></div><div class="on-dock"><div class="on-foot"><button type="button" class="on-fb p" data-onrevdone>Klar</button></div></div>':''}
    <div id="onDock">${onDockHTML()}</div>`;
    if(onTab==='ark'){renderArkiv(v.querySelector('#onArk'));setHeader('Önska middag','Bläddra och önska');}
    window.scrollTo(0,y0);};
  const redrawList=()=>{if(v.querySelector('#onList'))draw();};
  const finish=(undo,msg)=>{onPM.sel=null;onPM.from=null;onPM.ask=null;onPM.pend=null;onPM.reloc=false;if(onPM.viaChip){onPM.on=false;onPM.viaChip=false;}
    if(undo)toastUndo(msg,async()=>{try{await undo();}catch(e){toast(errMsg(e));}keepScroll(render);});
    keepScroll(render);};
  const place=async(mode,relocFrom)=>{const {sel,c,from}=onPM;const {wy,ww}=onPM;const d=onPM.ask?onPM.ask.d:onPM.pendDay;
    try{const undo=await onPlace(sel,c,wy,ww,d,mode,from);const lbl=`${sel} lagd på ${DAYN[d].toLowerCase()} v. ${ww}`;
      if(relocFrom){onPM.sel=relocFrom[2];onPM.c=relocFrom[3]||'';onPM.from=null;onPM.ask=null;onPM.reloc=true;onPM.viaChip=false;
        toastUndo(lbl,async()=>{try{await undo();}catch(e){toast(errMsg(e));}onPM.sel=null;onPM.reloc=false;keepScroll(render);});keepScroll(render);}
      else finish(undo,lbl);}
    catch(e){toast(errMsg(e));}};
  v.onclick=e=>{const t=e.target;let b;
    if(t.closest('[data-onhidtog]')){onHidOpen=!onHidOpen;draw();return;}
    if(b=t.closest('[data-onhide]')){if(canWrite){onToggleHide(b.dataset.onhide);draw();}return;}
    if(b=t.closest('[data-onunhide]')){if(canWrite){onToggleHide(b.dataset.onunhide);onRevOrder.hid.delete(b.dataset.onunhide);draw();}return;}
    if(t.closest('[data-onlist]')){go('onskelista');return;}
    if(t.closest('[data-onrevdone]')){onRev=false;onRevOrder.length=0;draw();return;}
    if(b=t.closest('[data-onrate]')){if(canWrite){onGroupRate(b.dataset.k,b.dataset.t,b.dataset.onrate);draw();}return;}
    if(b=t.closest('[data-ontab]')){onRev=false;onRevOrder.length=0;onTab=b.dataset.ontab;onMore=20;onPMReset();draw();return;}
    if(b=t.closest('[data-onkok]')){onKok=b.dataset.onkok;onMore=20;draw();return;}
    if(t.closest('[data-onmore]')){onMore+=20;draw();return;}
    if(t.closest('[data-onplanmode]')){if(onPM.on)onPMReset();else{onPMReset();onPM.on=true;}draw();return;}
    if(t.closest('[data-onclar]')){onPMReset();draw();return;}
    if(t.closest('[data-onavb]')){if(onPM.viaChip){onPMReset();}else{onPM.sel=null;onPM.from=null;onPM.ask=null;onPM.pend=null;onPM.reloc=false;}draw();return;}
    if(b=t.closest('[data-onpick]')){onPM.sel=b.dataset.onpick;onPM.c=b.dataset.c||'';onPM.from=null;onPM.ask=null;onPM.pend=null;onPM.reloc=false;draw();return;}
    if(t.closest('[data-onok]')){const pd=onPM.pend;if(!pd)return;
      if(pd.t==='rm'){const f=onPM.from;if(!f)return;(async()=>{try{const snap=onWk(f.y,f.w);const m0=snap.m.filter(x=>!(x[0]===f.row[0]&&x[1]===f.row[1]&&x[2]===f.row[2]));await writeWeek(f.y,f.w,m0,snap.n,snap.tag,snap.f);
        const nm=onPM.sel;finish(async()=>{await writeWeek(f.y,f.w,snap.m,snap.n,snap.tag,snap.f);},nm+' borttagen ur matsedeln');}catch(er){toast(errMsg(er));}})();return;}
      onPM.wy=pd.y;onPM.ww=pd.w;onPM.pendDay=pd.d;const W=getWeek(pd.y,pd.w);const ex=W?W.m.filter(x=>x[0]===pd.d&&x[1]==='m'):[];
      if(!ex.length){place('add');return;}
      onPM.ask={d:pd.d,dn:addDays(isoMonday(pd.y,pd.w),pd.d).getDate(),names:ex.map(x=>x[2]),first:ex[0]};draw();return;}
    if(b=t.closest('[data-onchg]')){const [py,pw,pd]=b.dataset.p.split('-').map(Number);const key=famOf(b.dataset.onchg).key;const W=getWeek(py,pw);
      const row=W&&W.m.find(x=>x[0]===pd&&x[1]==='m'&&famOf(x[2]).key===key);if(!row){toast('Hittade inte rätten i veckan');return;}
      onPM={on:true,sel:b.dataset.onchg,c:b.dataset.c||'',from:{y:py,w:pw,d:pd,row},ask:null,pend:null,reloc:false,viaChip:!onPM.on,wy:py,ww:pw};draw();return;}
    if(b=t.closest('[data-onwk]')){const n=nextWeeks(2,{y:onPM.wy,w:onPM.ww});if(+b.dataset.onwk>0){onPM.wy=n[1].y;onPM.ww=n[1].w;}else if(onPM.wy*100+onPM.ww>NOW.y*100+NOW.w){if(onPM.ww>1)onPM.ww--;else{onPM.wy--;onPM.ww=weeksInYear(onPM.wy);}}draw();return;}
    if(b=t.closest('[data-onday]')){const d=+b.dataset.onday;const f=onPM.from;if(f&&f.y===onPM.wy&&f.w===onPM.ww&&f.d===d)return;
      onPM.pend={t:'day',d,y:onPM.wy,w:onPM.ww};draw();return;}
    if(b=t.closest('[data-ask]')){const a=b.dataset.ask;if(!a){onPM.ask=null;draw();return;}
      const first=onPM.ask&&onPM.ask.first;if(a==='reloc'){place('replace',first);return;}place(a);return;}
    if(t.closest('[data-onrm]')){if(!onPM.from)return;onPM.pend={t:'rm'};draw();return;}
    if(t.closest('[data-onown]')){wishSimple();const bg=[...document.querySelectorAll('.sheetbg')].pop();if(bg){const r=bg.remove;bg.remove=function(){r.call(this);if(v.querySelector('#onList'))draw();};}return;}
    if(b=t.closest('[data-onw]')){const n=b.dataset.onw,id=b.dataset.id;
      const x=id?home.soon.find(z=>z.id===id):home.soon.find(z=>z.t.toLowerCase()===n.toLowerCase());
      onOrderSync();
      if(x&&soonIsWish(x)){onUnwish(x);toast('Borttagen från önskelistan');}
      else if(x){x.w=1;x.wf=1;if(meId&&(!meOwner||!fbUser))x.by=meId;x.at=new Date().toISOString();saveHome('soon',true);toast(n+' är önskad 💭');}
      else if(soonAdd(n,b.dataset.c||'',{w:1})){saveHome('soon',true);toast(n+' är önskad 💭');}
      redrawList();}};
  v.oninput=e=>{if(e.target.id==='onQ'){onQ=e.target.value;onMore=20;v.querySelector('#onList').innerHTML=onListHTML();}};
  draw();
}
