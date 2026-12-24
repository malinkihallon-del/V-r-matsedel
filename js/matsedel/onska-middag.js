/* Önska middag: överst en rad att önska i (rätt eller länk, förslag ur Kokboken), sedan önskelistan (fem i taget, vem som önskat och när,
   tryck för att planera in, svep för att ta bort, Inplanerat och Har ätits som rader med piller) och under den reglaget Våra favoriter (ett kort, sex i taget, stjärna för att önska) | Arkiv */
let onTab='lagat',onKok='',onQ='',onMore=6;const onKeep=new Map(),onOrder=[];// urbockade önskningar står kvar på sin plats tills man lämnar sidan
let onRev=false;const onRevOrder=[];// Justera betyg: ordningen låses medan man ändrar
let onPM={on:false,sel:null,c:'',from:null,ask:null,pend:null,wks:DV_WKS,wy:0,ww:0};// dagvalet för rätten man tryckt på
const ON_KOK={sve:'Husmanskost',ita:'Italienskt',mex:'Tex-Mex',thai:'Thai',indiskt:'Indiskt',japkor:'Asiatiskt',kina:'Asiatiskt',eng:'Brittiskt',usa:'Amerikanskt',fra:'Franskt',medel:'Medelhavet'};
const onKokOf=g=>ON_KOK[g.k]||'Övrigt';
function onPMReset(){onPM={on:false,sel:null,c:'',from:null,ask:null,pend:null,wks:DV_WKS,wy:NOW.y,ww:NOW.w};}
function onReset(){onRev=false;onRevOrder.length=0;onTab='lagat';onKok='';onQ='';onQOpen=false;onMore=6;onKeep.clear();onOp=null;onOrder.length=0;onPMReset();}
function onOrderSync(){for(const x of (home.soon||[]).filter(soonIsWish)){const k=x.t.toLowerCase();if(!onOrder.includes(k))onOrder.push(k);}}
const onSub=x=>[x.by&&!fbMine(x.by)?fbNm(x.by)+' önskar':'',x.sn||'',x.note||''].filter(Boolean).join(' · ');
/* notis i Matsedel om nya önskningar från familjen. Stängs med × eller när rätten planerats in (sparas per enhet) */
function wishDis(){try{return JSON.parse(localStorage.getItem('matsedel-wish-dis'))||[];}catch(e){return [];}}
function wishDismiss(xs){try{localStorage.setItem('matsedel-wish-dis',JSON.stringify([...wishDis(),...xs.map(x=>x.id+'|'+x.at)].slice(-300)));}catch(e){}}
// önskningar som redan var sedda i Kokbokens gamla notis ska inte dyka upp igen
function wishBase(){try{let b=localStorage.getItem('matsedel-wish-base');if(b===null){b=[fbSeenTs(),wishSeenTs()].sort().pop();localStorage.setItem('matsedel-wish-base',b);}return b;}catch(e){return '';}}
function wishNew(){if(!meOwner||!meId)return []; /* innan Vem är du? vet vi inte vems önskningarna är */const b=wishBase(),dis=new Set(wishDis());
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
// senaste dag (före idag) då rätten stod i matsedeln
function onAteMap(){const m=new Map(),td=isoDay();
  for(const W of allWeeks()){for(const x of W.m){if(x[1]!=='m'||!x[2]||!x[2].trim())continue;const iso=isoDay(addDays(isoMonday(W.y,W.w),x[0]));if(iso>=td)continue;const k=famOf(x[2]).key;const o=m.get(k);if(!o||iso>o.iso)m.set(k,{iso,y:W.y,w:W.w,d:x[0]});}}
  return m;}
// en önskan har ätits om rätten stått i matsedeln efter att den önskades (gamla önskningar utan datum: de senaste två veckorna)
function onAteOf(x,am){const p=am&&am.get(famOf(x.t).key);if(!p)return null;const since=x.at?isoDay(new Date(x.at)):isoDay(addDays(today,-14));return p.iso>=since?p:null;}
const onDayLbl=p=>{const d=addDays(isoMonday(p.y,p.w),p.d);return DAYN[p.d].slice(0,3)+' '+d.getDate()+' '+MONS[d.getMonth()].toLowerCase().slice(0,3);};
function onRow(t,c,sub,id,pm){const x=id?home.soon.find(z=>z.id===id):null;const on=id?!!(x&&soonIsWish(x)):wishOn(t);
  const p=on&&canWrite&&pm?pm.get(famOf(t).key):null;
  const right=p?`<button type="button" class="on-pd" data-onchg="${esc(t)}" data-c="${esc(c||'')}" data-p="${p.y}-${p.w}-${p.d}" aria-label="Ändra dag för ${esc(t)}">📅 ${esc(onDayLbl(p))}</button>`
    :`<button type="button" class="on-st${on?' on':''}" data-onw="${esc(t)}" data-c="${esc(c||'')}"${id?` data-id="${id}"`:''} aria-label="${on?'På önskelistan, tryck för att ta bort':'Lägg på önskelistan'}" aria-pressed="${on}">${ON_STAR}</button>`;
  return `<div class="on-row${p?' pl':''}">${dartHTML(t,c||'','wr-art')}<div class="on-dt"><b>${esc(t)}</b>${sub?`<small>${esc(sub)}</small>`:''}</div>${right}</div>`;}
// en favorit: tryck fäller ut dagraden (planera in, eller flytta om den redan står i matsedeln), stjärnan önskar
function onFavRow(g,pm){const t=g.t,key=famOf(t).key,on=wishOn(t),p=pm?pm.get(key):null,o=!!onOp&&onOp.id==='fav:'+key;
  const sub=`${rateOf(g.key)==='fav'?'❤️ Jättegott':'👍 Bra'} · ${g.n} ${g.n===1?'gång':'gånger'}`;
  return `<div class="on-row tap${o?' op':''}" data-onfav="${esc(key)}" data-t="${esc(t)}" data-c="${esc(g.c||'')}"${p?` data-p="${p.y}-${p.w}-${p.d}"`:''}${canWrite?` role="button" tabindex="0" aria-expanded="${o}" aria-label="${p?'Flytta':'Planera in'} ${esc(t)}"`:''}>${dartHTML(t,g.c||'','wr-art')}<div class="on-dt"><b>${esc(t)}</b><small>${p?`<em class="on-fpl">${esc(onDayLbl(p))}</em> · `:''}${esc(sub)}</small></div><button type="button" class="on-st${on?' on':''}" data-onw="${esc(t)}" data-c="${esc(g.c||'')}" aria-label="${on?'På önskelistan, tryck för att ta bort':'Lägg på önskelistan'}" aria-pressed="${on}">${ON_STAR}</button></div>${o?`<div class="on-opn">${p?`<div class="on-fmv">Står på ${esc(onAteDay(p))}. Välj en annan dag för att flytta.</div>`:''}${onOpHTML(t)}${p?'<button type="button" class="on-oprm" data-onoprm>Ta bort från matsedeln</button>':''}</div>`:''}`;}
// raden på önskelistan: tryck planerar in (eller flyttar), svep åt vänster tar bort
// receptikon på raden: bok om det finns ett Kokboksrecept med ingredienser eller steg, länk om bara en länk finns
const ON_STAR='<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8 6.8 19.5l1-5.8-4.2-4.1 5.8-.8z"/></svg>',
  ON_CK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  ON_Q='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m20 20-4.8-4.8"/></svg>';
const ON_BOOK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/></svg>',ON_LNK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>';
function onRecBtn(o){const x=(home.soon||[]).find(z=>z.id===o.id);const r=recOf(famOf(o.t).key);
  if(r&&(r.ing||r.steps))return `<button type="button" class="on-rc" data-onrec="${esc(o.t)}" aria-label="Visa receptet ${esc(o.t)}">${ON_BOOK}</button>`;
  if(r&&r.untested&&recHas(r))return `<button type="button" class="on-rc" data-onrgo="${esc(r.k)}" aria-label="Öppna receptet ${esc(o.t)} i Prova">${ON_BOOK}</button>`;// ett recept i Prova (bara länk än): boken öppnar receptsidan
  const l=okLink((x&&x.link)||(r&&r.link)||'');if(l)return `<a class="on-rc" data-onlnk href="${esc(l)}" target="_blank" rel="noopener" aria-label="Öppna länken till ${esc(o.t)}">${ON_LNK}</a>`;return '';}
// vem som önskat och när: "Elsa · igår" (egna önskningar: "Du")
function onWho(x){return x.by?(fbMine(x.by)?'Du':fbNm(x.by)||''):'';}
function onWhen(x){if(!x.at)return '';const d=new Date(x.at),t=new Date(today);t.setHours(0,0,0,0);const d0=new Date(d);d0.setHours(0,0,0,0);const n=Math.round((t-d0)/864e5);
  return n<=0?'idag':n===1?'igår':n<7?'i '+DAYN[(d.getDay()+6)%7].toLowerCase()+'s':d.getDate()+' '+MONS[d.getMonth()].toLowerCase();}
function onWishRow(o,pm){const p=pm?pm.get(famOf(o.t).key):null;const x=(home.soon||[]).find(z=>z.id===o.id)||{};const who=onWho(x),rest=[onWhen(x),x.note||''].filter(Boolean).join(' · ');
  const sub=(who?`<span class="on-who">${esc(who)}</span>`:'')+(who&&rest?' · ':'')+esc(rest);
  return `<div class="on-sw${onOp&&onOp.id===o.id&&!onOp.from?' op':''}"><button type="button" class="on-del" data-ondel="${esc(o.id)}" tabindex="-1">Ta bort</button><div class="on-row tap${p?' pl':''}" data-ontap="${esc(o.id)}"${p?` data-p="${p.y}-${p.w}-${p.d}"`:''}${canWrite?` role="button" tabindex="0" aria-expanded="${!!(onOp&&onOp.id===o.id)}" aria-label="${p?'Ändra dag för':'Planera in'} ${esc(o.t)}"`:''}>${dartHTML(o.t,o.c||'','wr-art')}<div class="on-dt"><b>${esc(o.t)}</b>${sub?`<small>${sub}</small>`:''}</div>${onRecBtn(o)}${p?`<span class="on-pd">${esc(onDayLbl(p))}</span>`:canWrite?'<span class="on-go" aria-hidden="true">›</span>':''}</div></div>`;}
function onSwipeBind(root,remove){let open=null;
  root.querySelectorAll('.on-sw').forEach(wr=>{const r=wr.querySelector('.on-row');let x0=null,y0=0,dx=0,base=0,moved=false;
    const set=x=>{r.style.transform=x?`translateX(${x}px)`:'';wr.classList.toggle('sw',x<0);};
    const me={wr,shut:()=>{base=0;set(0);if(open===me)open=null;}};
    r.addEventListener('pointerdown',e=>{if(e.button)return;x0=e.clientX;y0=e.clientY;dx=0;moved=false;});
    r.addEventListener('pointermove',e=>{if(x0===null)return;dx=e.clientX-x0;
      if(!moved){if(Math.abs(dx)<8||Math.abs(dx)<Math.abs(e.clientY-y0))return;moved=true;try{r.setPointerCapture(e.pointerId);}catch(er){}r.classList.add('drag');if(open&&open!==me)open.shut();}
      set(Math.min(0,base+dx));});
    r.addEventListener('pointerup',()=>{if(x0===null)return;x0=null;r.classList.remove('drag');if(!moved)return;
      const x=Math.min(0,base+dx);
      if(x<-r.offsetWidth*.6){set(-r.offsetWidth);remove(r.dataset.ontap);}
      else if(x<-50){base=-104;set(base);open=me;}else me.shut();});
    r.addEventListener('pointercancel',()=>{x0=null;r.classList.remove('drag');me.shut();});
    // ett svep är inte ett tryck, och ett tryck medan en rad står öppen stänger bara raden
    r.addEventListener('click',e=>{if(moved||open){e.stopPropagation();if(!moved)open.shut();moved=false;}});
  });}
function onKokChips(all){const cnt=new Map();for(const g of all)cnt.set(onKokOf(g),(cnt.get(onKokOf(g))||0)+1);
  const ks=[...cnt.entries()].sort((a,b)=>(a[0]==='Övrigt')-(b[0]==='Övrigt')||b[1]-a[1]).map(e=>e[0]);
  return `<div class="on-chips on-kok"><button type="button" class="chip on-qb${onQOpen||onQ?' on':''}" data-onqtog aria-label="Sök bland favoriterna" aria-expanded="${!!(onQOpen||onQ)}">${ON_Q}</button><button type="button" class="chip${onKok?'':' on'}" data-onkok="">Alla</button>${ks.map(k=>`<button type="button" class="chip${onKok===k?' on':''}" data-onkok="${esc(k)}">${esc(k)}</button>`).join('')}</div>`;}
function onWishRows(){onOrderSync();const m=new Map();for(const x of (home.soon||[]).filter(soonIsWish))m.set(x.t.toLowerCase(),{t:x.t,c:x.c,sub:onSub(x),id:x.id});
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
  const q=onQ.trim().toLowerCase();
  const all=(onRev?onRevDishes():onDishes()).filter(g=>(!onKok||onKokOf(g)===onKok)&&(!q||g.t.toLowerCase().includes(q)));
  const hb=onRev?onHidBox():'';
  if(!all.length)return `<p class="hint">${q?'Inga rätter matchar sökningen.':'Inga rätter här än. Betygsätt middagar så dyker de upp.'}</p>`+hb;
  const sh=all.slice(0,onRev?Math.max(onMore,20):onMore);
  const pmF=canWrite?onPlannedMap():null;const rows=onRev?sh.map(onRevRow).join(''):`<div class="on-fl">${sh.map(g=>onFavRow(g,pmF)).join('')}</div>`;
  return rows+(all.length>sh.length?`<button type="button" class="${onRev?'btn ':''}on-more" data-onmore>Visa fler (${all.length-sh.length})</button>`:'')+hb;
}
let onQOpen=false;// sökrutan i Våra favoriter ligger bakom förstoringsglaset
// Önskelistan överst på sidan: fem i taget (senaste först), Inplanerat som en liten rad med piller
let onAll=false;
function onWishesHTML(){const rows=onWishRows().reverse();const pm=canWrite?onPlannedMap():null,am=onAteMap();
  const isP=o=>!!pm&&pm.has(famOf(o.t).key);const xOf=o=>(home.soon||[]).find(z=>z.id===o.id)||o;
  const ate=rows.filter(o=>!isP(o)&&onAteOf(xOf(o),am)),free=rows.filter(o=>!isP(o)&&!ate.includes(o)),done=rows.filter(isP);
  let h=free.length?`<div class="on-wl">${(onAll?free:free.slice(0,5)).map(o=>onWishRow(o,pm)+(onOp&&onOp.id===o.id&&!onOp.from?`<div class="on-opn">${onOpHTML(o.t)}</div>`:'')).join('')}</div>${free.length>5?`<button type="button" class="on-all" data-onall>${onAll?'Visa färre':'Visa alla ('+free.length+')'}</button>`:`<p class="on-tip">${canWrite?'Tryck för att planera in, svep':'Svep'} åt vänster för att ta bort.</p>`}`
    :`<p class="hint on-wem">${done.length?'Allt som önskats är inplanerat.':ate.length?'Allt som önskats har ätits.':'Inga önskningar än. Skriv en rätt ovanför eller tryck på stjärnan vid en favorit.'}</p>`;
  if(done.length)h+=`<div class="on-pln"><span>Inplanerat</span>${done.map(o=>{const p=pm.get(famOf(o.t).key);return `<button type="button" class="${onOp&&onOp.id===o.id?'on':''}" data-ontap="${esc(o.id)}" data-p="${p.y}-${p.w}-${p.d}" aria-expanded="${!!(onOp&&onOp.id===o.id)}" aria-label="Flytta ${esc(o.t)}, ${esc(onDayLbl(p))}">${esc(o.t)} <em>${esc(onDayLbl(p))}</em></button>`;}).join('')}</div>`;
  {const o=onOp&&onOp.from&&done.find(z=>z.id===onOp.id);if(o)h+=`<div class="on-mv"><h4>Flytta <b>${esc(o.t)}</b></h4>${onOpHTML(o.t)}<button type="button" class="on-oprm" data-onoprm>Ta bort från matsedeln</button></div>`;}
  // Har ätits: ligger kvar tills man tar bort den (×, Rensa) eller önskar den igen
  if(ate.length)h+=`<div class="on-pln on-ate"><span>Har ätits</span>${ate.map(o=>`<span class="on-ap"><button type="button" data-onate="${esc(o.id)}"><i class="on-ck">${ON_CK}</i>${esc(o.t)}</button>${canWrite?`<button type="button" class="on-apx" data-onatex="${esc(o.id)}" aria-label="Ta bort ${esc(o.t)}">×</button>`:''}</span>`).join('')}${canWrite&&ate.length>1?'<button type="button" class="on-rensa" data-onateall>Rensa</button>':''}</div>`;
  return h;}
// Planera in direkt i kortet: en dagrad fälls ut under önskan (eller under Inplanerat när den flyttas)
let onOp=null;// {id, wk: 0 den här veckan / 1 nästa, pd: vald upptagen dag, from: raden som flyttas}
function onOpDays(wk){const out=[];for(let i=wk*7;i<wk*7+7;i++){const dt=new Date(today);dt.setDate(today.getDate()+i);const {y,w}=isoWeek(dt),d=(dt.getDay()+6)%7,W=getWeek(y,w);
  out.push({i,y,w,d,n:dt.getDate(),long:DAYN[d].toLowerCase()+' '+dt.getDate()+' '+MONS[dt.getMonth()].toLowerCase(),mains:W?W.m.filter(x=>x[0]===d&&x[1]==='m'&&String(x[2]||'').trim()).map(x=>x[2]):[]});}return out;}
function onOpHTML(t){const days=onOpDays(onOp.wk),f=onOp.from,key=famOf(t).key;
  const here=D=>!!f&&f.y===D.y&&f.w===D.w&&f.d===D.d;
  let h=`<div class="on-wk"><button type="button" data-onwk="0"${onOp.wk?'':' disabled'}>‹ Förra</button><b>${onOp.wk?'Nästa vecka':'Den här veckan'}</b><button type="button" data-onwk="1"${onOp.wk?' disabled':''}>Nästa ›</button></div>
  <div class="pl-days">${days.map(D=>`<button type="button" data-onpday="${D.i}" class="${D.i===onOp.pd?'on':''}${D.mains.length?' has':''}" aria-pressed="${D.i===onOp.pd}" aria-label="${esc(D.long+(D.mains.length?', '+D.mains.join(' / '):''))}"${here(D)?' disabled':''}><small>${D.i?PL_DS[D.d]:'idag'}</small><b>${D.n}</b><i></i></button>`).join('')}</div>`;
  const D=onOp.pd!=null&&days.find(z=>z.i===onOp.pd);
  if(D){const other=D.mains.filter(m=>famOf(m).key!==key);h+=`<div class="pl-taken">${esc(cap1(D.long))} har redan <b>${esc(other.join(' / '))}</b>.</div><div class="on-opm"><button type="button" class="p" data-onopm="replace">Byt ut</button><button type="button" data-onopm="add">Lägg till som andra rätt</button></div>`;}
  return h;}
const onAteIds=()=>{const am=onAteMap(),pm=canWrite?onPlannedMap():null;return (home.soon||[]).filter(x=>soonIsWish(x)&&!(pm&&pm.has(famOf(x.t).key))&&onAteOf(x,am)).map(x=>x.id);};
const onAteDay=p=>{const d=addDays(isoMonday(p.y,p.w),p.d);return DAYN[p.d].toLowerCase()+' '+d.getDate()+' '+MONS[d.getMonth()].toLowerCase();};
// Önska från skrivraden: finns rätten redan (t.ex. i Att prova) blir den önskad, annars läggs den till
function onWishAdd(t,extra){t=cap1(String(t).trim()).slice(0,100);if(!t)return false;const x=(home.soon||[]).find(z=>z.t.toLowerCase()===t.toLowerCase());
  if(x&&soonIsWish(x)){toast(t+' finns redan på önskelistan');return false;}
  if(x){x.w=1;x.wf=1;if(meId&&(!meOwner||!fbUser))x.by=meId;x.at=new Date().toISOString();if(extra&&extra.link&&!x.link)x.link=extra.link;return true;}
  return soonAdd(t,'',{w:1,...(extra||{})});}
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
  if(!onPM.on||!onPM.sel)return '';
  const bk='<div class="on-dim" data-onavb></div>';
  if(onPM.ask){const a=onPM.ask;const nm=onPM.sel;
    return `${bk}<div class="on-dock"><h4>${esc(DAYN[a.d])} ${a.dn} har redan en middag</h4><div class="on-ex">${esc(a.names.join(' / '))}</div>
    <button type="button" class="on-q p" data-ask="replace">Ersätt med ${esc(nm)}<small>${esc(a.names[0])} tas bort ur veckan</small></button>
    <button type="button" class="on-q" data-ask="add">Lägg till som extra måltid<small>Båda står kvar på dagen</small></button>
    <button type="button" class="on-q" data-ask="reloc">Flytta ${esc(a.names[0])} till en annan dag<small>Du väljer dag direkt efter</small></button>
    <button type="button" class="on-lnk" data-ask="">Avbryt</button></div>`;}
  const f=onPM.from,pd=onPM.pend,same=(a,x)=>!!a&&a.y===x.y&&a.w===x.w&&a.d===x.d;
  return `${bk}<div class="on-dock"><h4>${f?'Flytta':'Planera in'} <b>${esc(onPM.sel)}</b></h4>
  ${dvHTML({key:'onsk:'+onPM.sel,wks:onPM.wks,attr:x=>`data-onday="${x.y}-${x.w}-${x.d}"`,sel:x=>!!pd&&pd.t==='day'&&same(pd,x),here:x=>same(f,x)})}
  ${f?`<div class="on-mid"><div class="on-dh">${pd&&pd.t==='rm'?`${esc(onPM.sel)} tas bort ur matsedeln. Önskan finns kvar i listan.`:''}</div><button type="button" class="on-lnk${pd&&pd.t==='rm'?' pend':''}" data-onrm>Ta bort från matsedeln</button></div>`:''}
  <div class="on-foot"><button type="button" class="on-fb" data-onavb>Avbryt</button><button type="button" class="on-fb p" data-onok${pd?'':' disabled'}>Bekräfta</button></div></div>`;}
function renderOnska(v){
  if(onTab==='onsk')onTab='lagat'; // önskelistan är inte längre en egen flik; #onskelista visar samma sida
  const nWish=onWaitN;
  if(!onPM.wy)onPMReset();
  const removeWish=id=>{const i=home.soon.findIndex(z=>z.id===id);if(i<0)return;const x=home.soon[i],snap=JSON.parse(JSON.stringify(x));
    if(x.wf||x.src||x.link){delete x.w;delete x.wf;delete x.by;delete x.at;}else home.soon.splice(i,1);
    onKeep.delete(x.t.toLowerCase());saveHome('soon',true);draw();
    toastUndo('Borttagen från önskelistan',()=>{const z=home.soon.find(q=>q.id===id);if(z)Object.assign(z,snap);else home.soon.splice(i,0,snap);saveHome('soon',true);if(v.querySelector('#onWish'))draw();});};
  // namnen på dem som önskat hämtas en gång, sedan ritas sidan om
  {const ids=[...new Set((home.soon||[]).filter(x=>soonIsWish(x)&&x.by&&!fbMine(x.by)).map(x=>x.by))].filter(id=>fbNames[id]===undefined);
    if(ids.length)Promise.all(ids.map(fbName)).then(()=>{if(v.isConnected&&v.querySelector('#onWish')&&!inputFocused())draw();});}
  const draw=()=>{const y0=window.scrollY,dvs=dvSave(v);
    hdrMenu([canWrite&&onTab==='lagat'?{t:onRev?'Klar med betyg':'Justera betyg',fn:()=>{onRev=!onRev;onRevOrder.length=0;onMore=6;draw();}}:null]);
    const nw=nWish();setHeader('Önska middag',nw?nw+(nw===1?' önskan väntar':' önskningar väntar'):'Vad vill ni äta?');
    v.innerHTML=`${canWrite?`<div class="sm-row on-add"><label for="onAdd" class="sr">Önska en rätt</label><input id="onAdd" placeholder="Önska en rätt eller en länk" autocomplete="off" enterkeyhint="done" maxlength="300" autocapitalize="sentences"><button type="button" class="sm-send" id="onAddGo" aria-label="Önska">↑</button></div><div id="onAddX"></div>`:''}
    <div class="on-wh"><h2>Önskningar</h2><span>${nw||''}</span></div><div id="onWish">${onWishesHTML()}</div>
    <div class="segtabs on-seg"><button type="button" class="seg${onTab==='lagat'?' on':''}" data-ontab="lagat">Våra favoriter</button><button type="button" class="seg${onTab==='ark'?' on':''}" data-ontab="ark">Arkiv</button></div>
    ${onTab==='lagat'?`${onKokChips(onRev?onRevDishes():onDishes())}
    ${onQOpen||onQ?`<input class="on-s" id="onQ" type="search" placeholder="Sök, t.ex. lax eller gryta" value="${esc(onQ)}" autocomplete="off" enterkeyhint="search">`:''}`:''}
    ${onTab==='ark'?'<div id="onArk" class="on-ark"></div>':`<div id="onList">${onListHTML()}</div>`}
    ${onRev&&onTab==='lagat'?'<div class="on-spacer rv"></div><div class="on-dock"><div class="on-foot"><button type="button" class="on-fb p" data-onrevdone>Klar</button></div></div>':''}
    <div id="onDock">${onDockHTML()}</div>`;
    if(onTab==='ark'){renderArkiv(v.querySelector('#onArk'));setHeader('Önska middag',nw?nw+(nw===1?' önskan väntar':' önskningar väntar'):'Vad vill ni äta?');}
    onSwipeBind(v.querySelector('#onWish'),removeWish);
    dvSync(v,dvs);
    window.scrollTo(0,y0);};
  const redrawList=()=>draw();
  // skrivraden: förslag ur Kokboken medan man skriver, en länk ger ett kort med Önska den här
  let lk=null,P=null;
  const pool=()=>{if(P)return P;const seen=new Set();return P=recPool().filter(x=>{if(!x.t||!recHas(x))return false;const id=String(x.t).trim().toLowerCase();return !seen.has(id)&&seen.add(id);});};
  const addX=()=>{const inp=v.querySelector('#onAdd'),X=v.querySelector('#onAddX');if(!inp||!X)return;const s=inp.value.trim();const um=s.match(/https?:\/\/\S+/i);const url=um?okLink(um[0].replace(/[)\].,!?»"']+$/,'')):'';let h='';
    if(url){if(!lk||lk.url!==url){const L=lk={url,host:url.replace(/^https?:\/\/(www\.)?/i,'').split(/[/?#]/)[0],t:plSlugTitle(url),st:'load'};
        L.p=rfFetchPage(url).then(r=>{L.st='ok';const t=delTitle((r.p&&r.p.title)||r.title,url);if(t)L.t=t;}).catch(()=>{L.st='fail';}).then(()=>{if(lk===L&&v.isConnected)addX();});}
      h=`<div class="pl-lk"><div class="pl-lkh">${lk.st==='load'?'Läser in …':'Länk'} · ${esc(lk.host)}</div><div class="pl-lkt">${esc(lk.t||lk.host)}</div><button type="button" class="pl-lkr" data-onaddlink>Önska den här</button></div>`;}
    else if(s.length>1&&!s.includes(',')){const lo=s.toLowerCase();const sg=pool().filter(r=>String(r.t).toLowerCase().includes(lo)&&String(r.t).trim().toLowerCase()!==lo&&!wishOn(r.t)).sort((a,b)=>String(a.t).toLowerCase().indexOf(lo)-String(b.t).toLowerCase().indexOf(lo)).slice(0,4);
      if(sg.length)h=`<div class="pl-sug on-sug"><small>Ur Kokboken</small>${sg.map(r=>`<button type="button" data-onsug="${esc(String(r.t).trim())}">${esc(String(r.t).trim())}</button>`).join('')}</div>`;}
    X.innerHTML=h;};
  const addDone=(snap,ts)=>{saveHome('soon',true);draw();const inp=v.querySelector('#onAdd');if(inp)inp.focus({preventScroll:true});
    toastUndo(ts.length>1?ts.length+' önskningar på önskelistan':cap1(ts[0])+' lagd på önskelistan',()=>{home.soon=JSON.parse(snap);saveHome('soon',true);if(v.querySelector('#onWish'))draw();});};
  const addFrom=(items,extra)=>{if(!canWrite)return;const snap=JSON.stringify(home.soon);const ok=items.filter(t=>onWishAdd(t,extra));if(ok.length)addDone(snap,ok);};
  const addTyped=()=>{const inp=v.querySelector('#onAdd');if(!inp)return;const s=inp.value.trim();if(!s){inp.focus();return;}
    if(/https?:\/\//i.test(s)){const b=v.querySelector('[data-onaddlink]');if(b)b.click();return;}
    addFrom(plSplit(s));};
  const finish=(undo,msg)=>{onPMReset();
    if(undo)toastUndo(msg,async()=>{try{await undo();}catch(e){toast(errMsg(e),4000);}keepScroll(render);});
    keepScroll(render);};
  const opPlace=async(x,D,mode)=>{try{const undo=await onPlace(x.t,x.c||'',D.y,D.w,D.d,mode,onOp&&onOp.from);onOp=null;finish(undo,x.t+' lagd på '+D.long);}catch(e){toast(errMsg(e),4000);}};
  const place=async(mode,relocFrom)=>{const {sel,c,from}=onPM;const {wy,ww}=onPM;const d=onPM.ask?onPM.ask.d:onPM.pendDay;
    try{const undo=await onPlace(sel,c,wy,ww,d,mode,from);const lbl=`${sel} lagd på ${DAYN[d].toLowerCase()} v. ${ww}`;
      if(relocFrom){onPM.sel=relocFrom[2];onPM.c=relocFrom[3]||'';onPM.from=null;onPM.ask=null;onPM.pend=null;
        toastUndo(lbl,async()=>{try{await undo();}catch(e){toast(errMsg(e),4000);}onPMReset();keepScroll(render);});keepScroll(render);}
      else finish(undo,lbl);}
    catch(e){toast(errMsg(e),4000);}};
  v.onclick=e=>{const t=e.target;let b;
    if(t.closest('[data-onhidtog]')){onHidOpen=!onHidOpen;draw();return;}
    if(b=t.closest('[data-onhide]')){if(canWrite){onToggleHide(b.dataset.onhide);draw();}return;}
    if(b=t.closest('[data-onunhide]')){if(canWrite){onToggleHide(b.dataset.onunhide);onRevOrder.hid.delete(b.dataset.onunhide);draw();}return;}
    if(t.closest('[data-onall]')){onAll=!onAll;draw();return;}
    if(t.closest('[data-onqtog]')){onQOpen=!(onQOpen||onQ);if(!onQOpen)onQ='';onMore=6;draw();const q=v.querySelector('#onQ');if(q)q.focus({preventScroll:true});return;}
    if(b=t.closest('[data-onatex]')){if(canWrite)removeWish(b.dataset.onatex);return;}
    if(t.closest('[data-onateall]')){if(!canWrite)return;const ids=new Set(onAteIds());if(!ids.size)return;const snap=JSON.stringify(home.soon);
      home.soon=home.soon.filter(z=>{if(!ids.has(z.id))return true;onKeep.delete(z.t.toLowerCase());if(z.wf||z.src||z.link){delete z.w;delete z.wf;delete z.by;delete z.at;return true;}return false;});saveHome('soon',true);draw();
      toastUndo(ids.size+' ätna önskningar borttagna',()=>{home.soon=JSON.parse(snap);saveHome('soon',true);if(v.querySelector('#onWish'))draw();});return;}
    if(b=t.closest('[data-onate]')){const x=home.soon.find(z=>z.id===b.dataset.onate);if(!x)return;const p=onAteOf(x,onAteMap());const who=onWho(x);
      const info=[who?'Önskad av '+(who==='Du'?'dig':who)+(x.at?' '+onWhen(x):''):'',p?'åts '+onAteDay(p):''].filter(Boolean).join(' och ');
      const bg=sheetModal(`<h2>${esc(x.t)}</h2>${info?`<p class="hint" style="margin-top:0">${esc(cap1(info))}.</p>`:''}${canWrite?`<div class="iq-o"><button type="button" class="btn" data-a="igen">Önska igen</button><button type="button" class="btn" data-a="bort">Ta bort från listan</button></div>`:''}`,x.t);
      bg.querySelectorAll('[data-a]').forEach(k=>k.onclick=()=>{bg.remove();
        if(k.dataset.a==='bort'){removeWish(x.id);return;}
        const snap=JSON.stringify(x);x.at=new Date().toISOString();if(meId&&(!meOwner||!fbUser))x.by=meId;saveHome('soon',true);draw();
        toastUndo(x.t+' önskad igen',()=>{const z=home.soon.find(q=>q.id===x.id);if(z)Object.assign(z,JSON.parse(snap));saveHome('soon',true);if(v.querySelector('#onWish'))draw();});});
      return;}
    if(t.closest('#onAddGo')){addTyped();return;}
    if(b=t.closest('[data-onsug]')){addFrom([b.dataset.onsug]);return;}
    if(t.closest('[data-onaddlink]')){if(!lk||!canWrite)return;const L=lk;const go2=()=>{const snapR=JSON.stringify(home.rec),snap=JSON.stringify(home.soon);const o=provaAddLink(L.url,provaTitle(L.t,L.url));if(onWishAdd(o.r.t,{link:L.url})){saveHome('soon',true);draw();const inp=v.querySelector('#onAdd');if(inp){inp.value='';addX();}
        toastUndo(o.r.t+' önskad'+(o.dup?'':o.r.untested?' och lagd i Prova':''),()=>{home.soon=JSON.parse(snap);if(!o.dup){home.rec=JSON.parse(snapR);saveHome('rec');try{rkVer++;}catch(e){}}saveHome('soon',true);if(v.querySelector('#onWish'))draw();});}};
      if(L.st==='load'&&L.p){toast('Läser in …');L.p.then(go2);}else go2();return;}
    if(t.closest('[data-onrevdone]')){onRev=false;onRevOrder.length=0;draw();return;}
    if(b=t.closest('[data-onrate]')){if(canWrite){onGroupRate(b.dataset.k,b.dataset.t,b.dataset.onrate);draw();}return;}
    if(b=t.closest('[data-ontab]')){onRev=false;onRevOrder.length=0;onTab=b.dataset.ontab;onMore=6;onPMReset();draw();return;}
    if(b=t.closest('[data-onkok]')){onKok=b.dataset.onkok;onMore=6;draw();return;}
    if(t.closest('[data-onmore]')){onMore+=20;draw();return;}
    if(t.closest('[data-onavb]')){onPMReset();draw();return;}
    if(b=t.closest('[data-ondel]')){removeWish(b.dataset.ondel);return;}
    if(t.closest('[data-onlnk]'))return;
    if(b=t.closest('[data-onrgo]')){go(slug(b.dataset.onrgo));return;}
    if(b=t.closest('[data-onrec]')){holPlRecPop(null,b.dataset.onrec);return;}
    if(b=t.closest('[data-ontap]')){if(!canWrite)return;const x=home.soon.find(z=>z.id===b.dataset.ontap);if(!x)return;
      if(onOp&&onOp.id===x.id){onOp=null;draw();return;}
      onPMReset();onOp={id:x.id,t:x.t,c:x.c||'',wk:0,pd:null,from:null};
      if(b.dataset.p){const [py,pw,pd]=b.dataset.p.split('-').map(Number);const key=famOf(x.t).key;const W=getWeek(py,pw);
        const row=W&&W.m.find(r=>r[0]===pd&&r[1]==='m'&&famOf(r[2]).key===key);if(!row){onOp=null;toast('Hittade inte rätten i veckan');return;}
        onOp.from={y:py,w:pw,d:pd,row};}
      draw();return;}
    if((b=t.closest('[data-onfav]'))&&!t.closest('[data-onw],.on-opn')){if(!canWrite)return;const id='fav:'+b.dataset.onfav;
      if(onOp&&onOp.id===id){onOp=null;draw();return;}
      onPMReset();onOp={id,t:b.dataset.t,c:b.dataset.c||'',wk:0,pd:null,from:null};
      if(b.dataset.p){const [py,pw,pd]=b.dataset.p.split('-').map(Number);const W=getWeek(py,pw);
        const row=W&&W.m.find(r=>r[0]===pd&&r[1]==='m'&&famOf(r[2]).key===b.dataset.onfav);if(row)onOp.from={y:py,w:pw,d:pd,row};}
      draw();return;}
    if(b=t.closest('[data-onwk]')){if(!onOp)return;onOp.wk=+b.dataset.onwk;onOp.pd=null;draw();return;}
    if(b=t.closest('[data-onpday]')){if(!onOp)return;const x={t:onOp.t,c:onOp.c};const D=onOpDays(onOp.wk).find(z=>z.i===+b.dataset.onpday);if(!D)return;
      if(D.mains.some(m=>famOf(m).key!==famOf(x.t).key)){onOp.pd=onOp.pd===D.i?null:D.i;draw();return;}
      opPlace(x,D,'add');return;}
    if(b=t.closest('[data-onopm]')){if(!onOp||onOp.pd==null)return;const x={t:onOp.t,c:onOp.c};const D=onOpDays(onOp.wk).find(z=>z.i===onOp.pd);if(x&&D)opPlace(x,D,b.dataset.onopm);return;}
    if(t.closest('[data-onoprm]')){const f=onOp&&onOp.from;if(!f)return;const nm=onOp.t||f.row[2];
      (async()=>{try{const snap=onWk(f.y,f.w);const m0=snap.m.filter(x=>!(x[0]===f.row[0]&&x[1]===f.row[1]&&x[2]===f.row[2]));await writeWeek(f.y,f.w,m0,snap.n,snap.tag,snap.f);onOp=null;
        finish(async()=>{await writeWeek(f.y,f.w,snap.m,snap.n,snap.tag,snap.f);},nm+' borttagen ur matsedeln');}catch(er){toast(errMsg(er),4000);}})();return;}
    if(t.closest('[data-onok]')){const pd=onPM.pend;if(!pd)return;
      if(pd.t==='rm'){const f=onPM.from;if(!f)return;(async()=>{try{const snap=onWk(f.y,f.w);const m0=snap.m.filter(x=>!(x[0]===f.row[0]&&x[1]===f.row[1]&&x[2]===f.row[2]));await writeWeek(f.y,f.w,m0,snap.n,snap.tag,snap.f);
        const nm=onPM.sel;finish(async()=>{await writeWeek(f.y,f.w,snap.m,snap.n,snap.tag,snap.f);},nm+' borttagen ur matsedeln');}catch(er){toast(errMsg(er),4000);}})();return;}
      onPM.wy=pd.y;onPM.ww=pd.w;onPM.pendDay=pd.d;const W=getWeek(pd.y,pd.w);const ex=W?W.m.filter(x=>x[0]===pd.d&&x[1]==='m'):[];
      if(!ex.length){place('add');return;}
      onPM.ask={d:pd.d,dn:addDays(isoMonday(pd.y,pd.w),pd.d).getDate(),names:ex.map(x=>x[2]),first:ex[0]};draw();return;}
    if(b=t.closest('[data-onchg]')){const [py,pw,pd]=b.dataset.p.split('-').map(Number);const key=famOf(b.dataset.onchg).key;const W=getWeek(py,pw);
      const row=W&&W.m.find(x=>x[0]===pd&&x[1]==='m'&&famOf(x[2]).key===key);if(!row){toast('Hittade inte rätten i veckan');return;}
      onPM={on:true,sel:b.dataset.onchg,c:b.dataset.c||'',from:{y:py,w:pw,d:pd,row},ask:null,pend:null,reloc:false,viaChip:!onPM.on,wy:py,ww:pw};draw();return;}
    if(b=t.closest('[data-onday]')){const [y,w,d]=b.dataset.onday.split('-').map(Number);onPM.pend={t:'day',d,y,w};draw();return;}
    if(b=t.closest('[data-ask]')){const a=b.dataset.ask;if(!a){onPM.ask=null;draw();return;}
      const first=onPM.ask&&onPM.ask.first;if(a==='reloc'){place('replace',first);return;}place(a);return;}
    if(t.closest('[data-onrm]')){if(!onPM.from)return;onPM.pend={t:'rm'};draw();return;}
    if(b=t.closest('[data-onw]')){const n=b.dataset.onw,id=b.dataset.id;
      const x=id?home.soon.find(z=>z.id===id):home.soon.find(z=>z.t.toLowerCase()===n.toLowerCase());
      onOrderSync();
      if(x&&soonIsWish(x)){onUnwish(x);toast('Borttagen från önskelistan');}
      else if(x){x.w=1;x.wf=1;if(meId&&(!meOwner||!fbUser))x.by=meId;x.at=new Date().toISOString();saveHome('soon',true);toast(n+' är önskad 💭');}
      else if(soonAdd(n,b.dataset.c||'',{w:1})){saveHome('soon',true);toast(n+' är önskad 💭');}
      redrawList();}};
  v.onkeydown=e=>{if(e.key==='Enter'&&e.target.id==='onAdd'){e.preventDefault();addTyped();return;}if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-ontap],[data-onfav]')){e.preventDefault();e.target.click();}};
  v.oninput=e=>{if(e.target.id==='onAdd'){addX();return;}if(e.target.id==='onQ'){onQ=e.target.value;onMore=6;v.querySelector('#onList').innerHTML=onListHTML();}};
  draw();
}
// önskningar som väntar: inte inplanerade och inte ätna (sidans rubrik och raden under veckan i Matsedeln)
function onWaitN(){const pm=canWrite?onPlannedMap():null,am=onAteMap();return (home.soon||[]).filter(x=>soonIsWish(x)&&!(pm&&pm.has(famOf(x.t).key))&&!onAteOf(x,am)).length;}
