/* Ark, historik, högtidsdagar, validering och sparning */
//  v2-core
// ---------- v2: tillbehör, firande, teman, hemma ----------
const TB_OPTS=['Ris','Pasta','Potatis','Potatisgratäng','Potatismos','Pommes','Bröd'];
const GR_OPTS=['Sallad','Broccoli','Morötter','Haricots verts','Ärtor','Majs','Rotfrukter','Wokgrönsaker'];
const SA_OPTS=['Bea','Vitlökssås','Currysås','Gräddsås','Äggsås','Tzatziki'];
const FEST_IC=[['🎂','Födelsedag'],['🥂','Årsdag'],['🎃','Högtid'],['🎉','Fest']];
const FEST_NAME=Object.fromEntries(FEST_IC);

const SEASON_NAME={jul:'Jul',vinter:'Vinter',var:'Vår',pask:'Påsk',sommar:'Sommar',host:'Höst'};
const FEST_DECO=`<svg class="festdeco" viewBox="0 0 90 40" aria-hidden="true"><g class="fd-tw"><path d="M70 6l2 5 5 .5-4 3 1.3 5-4.3-2.8-4.3 2.8 1.3-5-4-3 5-.5z" fill="var(--fest-gold)"/></g><circle cx="52" cy="10" r="2.2" fill="#e88aa6"/><circle cx="84" cy="24" r="2" fill="#7fb7e6"/><rect x="40" y="22" width="6" height="2.6" rx="1.3" fill="#f0b84a" transform="rotate(-30 43 23)"/><rect x="60" y="28" width="6" height="2.6" rx="1.3" fill="#9ccf8a" transform="rotate(25 63 29)"/><g class="fd-tw2"><path d="M30 12l1.2 3 3 .3-2.4 1.8.8 3-2.6-1.7-2.6 1.7.8-3-2.4-1.8 3-.3z" fill="#e88aa6" opacity=".8"/></g><circle cx="78" cy="36" r="1.6" fill="var(--fest-gold)"/></svg>`;
function joinSv(a){a=a.filter(Boolean);return a.length<2?(a[0]||''):a.slice(0,-1).join(', ')+' och '+a[a.length-1];}
function lc1(s){return s==='Bea'?'bea':s.charAt(0).toLowerCase()+s.slice(1);}
function medText(x){const l=[...(x[6]||[]),...(x[8]||[]),...(x[7]||[])].map(lc1);return l.length?'med '+joinSv(l):'';}
function mealHTML(x){const m=medHTML(x);const sp=!m&&/^(.{3,}?)\s+(med\s+.+)$/i.exec(String(x[2]||''));let h=sp?esc(sp[1])+` <span class="med">${esc(sp[2])}</span>`:esc(x[2])+(m?` <span class="med">${m}</span>`:'');
  if(x[10])h+=`<span class="mnote">📝 ${esc(x[10])}</span>`;return h;}
function thuDate(y,w){const th=addDays(isoMonday(y,w),3);return new Date(th.getUTCFullYear(),th.getUTCMonth(),th.getUTCDate());}
function seasonOf(y,w){return season(thuDate(y,w));}
function sbadge(y,w,short){const s=seasonOf(y,w);return `<span class="sbadge" title="${SEASON_NAME[s]}">${THEMES[s][0]}${short?'':' '+SEASON_NAME[s]}</span>`;}
function mdOf(dt){return String(dt.getUTCMonth()+1).padStart(2,'0')+'-'+String(dt.getUTCDate()).padStart(2,'0');}
const FESTIVE_RX=/plankstek|oxfil[ée]|entrec[oô]te|hummer|kräft|ryggbiff|lammrack|lammstek|lammfil[ée]|wellington|tournedos|rostbiff|ribeye|rib eye|t-bone|kalvfil[ée]|anklår|ankbröst|fondue|skaldjursplatt|pilgrimsmussl|chateaubriand|tomahawk|hjortstek|älgstek|rådjur|viltstek|i smördeg/i;
function festDayOK(d){if(d===null||d===undefined)return false;if(d===5)return true;if(!editing)return false;const D=editing.days[d];return !!(D&&D.fest)||!!festFor(editing.y,editing.w,d,getWeek(editing.y,editing.w));}
function festOK(d){const ok=festDayOK(d);return g=>ok||!FESTIVE_RX.test(g.t||'');}
function okSuggest(g){return !['rest','hos','snabb'].includes(g.k)&&g.c!=='ö'&&!NOSUGGEST.test(g.t)&&rateOf(g.key||famOf(g.t).key)!=='no';}
const exTxt=(W,d)=>W?W.m.filter(x=>x[0]===d&&x[1]==='e').map(x=>x[2]).join(' · '):'';
const exSm=(W,d)=>{const t=exTxt(W,d);return t?`<small class="ex-l">Extra: ${esc(t)}</small>`:'';};
function sortM(m){return m.sort((a,b)=>a[0]-b[0]||'mflep'.indexOf(a[1])-'mflep'.indexOf(b[1]));}
const SLOT_N={f:'Frukost',l:'Lunch',m:'Middag',e:'Extra',p:''};
// Dagens rubrik: middagarna, eller frukosten/lunchen om det inte finns någon middag
function headOf(W,d){if(!W)return [];const L=W.m.filter(x=>x[0]===d),m=L.filter(x=>x[1]==='m');if(m.length)return m;const o=L.find(x=>x[1]==='f')||L.find(x=>x[1]==='l');return o?[o]:[];}
// Rätten som ger dagens bild: den man valt (fält 12), annars rubrikens första rätt
function picOf(W,d){return (W&&W.m.find(x=>x[0]===d&&x[12]&&x[1]!=='p'))||headOf(W,d)[0]||null;}
function nextWeeks(n,from){const out=[];let {y,w}=from||NOW;for(let i=0;i<n;i++){out.push({y,w});if(w<weeksInYear(y))w++;else{y++;w=1;}}return out;}
let lastClk=null,lastClkT=0,ieOpen=null;document.addEventListener('click',e=>{lastClk=e.target;lastClkT=Date.now();},true);
const IE_ANCH='.hl-pc .hl-addw,.hl-pc .hl-mhd,.hl-pc .hl-it,.hl-pc .hl-cbot,.hl-pc .hl-first,.hl-card .hl-gh,.hl-card .hl-it,.hl-card .hl-addw,.wc-row,.wrow,.tdaybox,.hm-gcirc,.hm-gcs';
function sheet(html,label,float){if(float)return sheetModal(html,label,true);try{
  if(lastClk&&lastClk.isConnected&&Date.now()-lastClkT<20000&&!lastClk.closest('.sheetbg')&&(Date.now()-lastClkT<1500||lastClk.closest('.ie-card')||!document.querySelector('.ie-card'))){
    const view=document.getElementById('view');
    const card=lastClk.closest('.ie-card');
    let a=null,before=false;
    if(card){a=card.previousElementSibling;while(a&&a.classList.contains('ie-card'))a=a.previousElementSibling;if(!a){a=card.parentElement.firstElementChild===card?null:card.parentElement.firstElementChild;}if(!a){a=card.nextElementSibling;before=true;}}
    else{a=lastClk.closest(IE_ANCH);
      if(!a&&view&&view.contains(lastClk)){let n=lastClk;while(n.parentElement&&n.parentElement!==view&&view.contains(n.parentElement))n=n.parentElement;a=n!==view?n:null;}
      if(!a&&view&&view.firstElementChild){a=view.firstElementChild;before=true;}}
    if(a){const d=inlineWrap(html,a);if(before)a.before(d);ieScroll(d);return d;}}}catch(e){}
  return sheetModal(html,label);}
function sheetModal(html,label,top){const bg=document.createElement('div');bg.className='sheetbg'+(top?' top':'');bg.remove=sheetRemove;bg.innerHTML=`<div class="sheet" role="dialog" aria-label="${esc(label||'')}">${html}</div>`;{const s=bg.firstElementChild;const f=s.firstElementChild;if(!f||f.tagName==='H2'){const x=document.createElement('button');x.type='button';x.className='sh-x';x.setAttribute('aria-label','Stäng');x.setAttribute('data-close','');x.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';s.prepend(x);s.classList.add('has-x');}}document.body.appendChild(bg);bg._layer=true;layerOpen();bg.addEventListener('click',e=>{if(e.target===bg&&bg._nc>Date.now())return;if(e.target===bg||e.target.closest('[data-close]'))bg.remove();});const TXT='input:not([type=file]):not([type=date]):not([type=checkbox]):not([type=radio]):not([type=range]):not([type=button]),textarea';
  const chk=()=>{const x=bg.isConnected&&bg.querySelector(TXT);if(x&&!x.hasAttribute('data-notop'))bg.classList.add('top');};chk();setTimeout(chk,0);
  bg.addEventListener('focusin',e=>{if(!(e.target.matches&&e.target.matches(TXT)))return;if(!bg.classList.contains('top')){bg.classList.add('top');}
    const sh=bg.firstElementChild;requestAnimationFrame(()=>{const r=e.target.getBoundingClientRect(),sr=sh.getBoundingClientRect();const lim=window.innerHeight*0.42;
      if(r.bottom>lim){sh.classList.add('kbpad');requestAnimationFrame(()=>{sh.scrollTop+=r.top-sr.top-64;});}});});
  bg.addEventListener('focusout',()=>{setTimeout(()=>{if(bg.isConnected&&!bg.contains(document.activeElement)){const sh=bg.firstElementChild;if(sh&&sh.classList.contains('kbpad')){sh.classList.remove('kbpad');}}},200);});
  return bg;}
function centerChip(on){const b=on&&on.parentElement;if(!b)return;b.scrollLeft=on.offsetLeft-b.offsetLeft-b.clientWidth/2+on.clientWidth/2;}
function sheetRemove(){if(!this.isConnected)return;
  const rm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!rm){const g=this.cloneNode(true);g.className=this.className.replace('sheetbg','sheetbg-g')+' closing';g.setAttribute('aria-hidden','true');
    g.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));const s0=this.querySelector('.sheet'),s1=g.querySelector('.sheet');if(s0&&s1)s1.scrollTop=s0.scrollTop;
    document.body.appendChild(g);if(s0&&s1)s1.scrollTop=s0.scrollTop;setTimeout(()=>g.remove(),260);}
  Element.prototype.remove.call(this);}
function keepScroll(fn){const sy=window.scrollY;fn();window.scrollTo(0,sy);}
function inputFocused(){const a=document.activeElement;return a&&(a.tagName==='INPUT'||a.tagName==='TEXTAREA')&&a.closest('#view');}

let home={inv:[],soon:[],fest:[],shop:[],rate:[],rec:[],extra:[],hid:[],hol:[],hcat:[],lists:[],tk:[],tg:[],ai:[],draft:[]};
const hidNorm=t=>String(t).toLowerCase().replace(/\s+/g,' ').trim();
const hidHas=t=>home.hid.some(x=>x.t===hidNorm(t));
// ----- telefonens tillbakaknapp stänger ark och planering först -----
let layers=0,histSkip=0,histTimer=null,pendingBack=false;
function layerOpen(){if(pendingBack){clearTimeout(histTimer);pendingBack=false;layers++;return;}if(layers===0){try{history.pushState({layer:1},'',location.href);}catch(e){}}layers++;}
function layerClose(){if(layers<=0)return;layers--;if(layers===0){pendingBack=true;histTimer=setTimeout(()=>{pendingBack=false;if(layers===0){histSkip++;try{history.back();}catch(e){histSkip--;}}},0);}}
function histDrop(){if(pendingBack){clearTimeout(histTimer);pendingBack=false;}layers=0;}
function endEdit(){if(editing&&editing._layer&&!editing._popped)layerClose();editing=null;}
new MutationObserver(ms=>{for(const m of ms)for(const n of m.removedNodes)if(n._layer&&!n._popped){n._popped=true;layerClose();}}).observe(document.body,{childList:true});
window.addEventListener('popstate',e=>{if(histSkip>0){histSkip--;e.stopImmediatePropagation();return;}
  if(layers>0){const sh=[...document.querySelectorAll('.sheetbg,.hl-serve')].filter(x=>x._layer).pop();
    if(sh){sh._popped=true;sh.remove();layers--;if(typeof sbDay!=='undefined')sbDay=null;}
    else if(editing&&editing.only===null&&editing.fromDay!=null){editing.only=editing.fromDay;editing.fromDay=null;renderEdit($('#view'));window.scrollTo(0,0);try{history.pushState({layer:1},'',location.href);}catch(x){}layers=Math.max(layers,1);return;}
    else if(editing&&typeof edDirty==='function'&&edDirty()){try{history.pushState({layer:1},'',location.href);}catch(x){}e.stopImmediatePropagation();edAsk(()=>history.back(),()=>{render();updateBack();window.scrollTo(0,editScroll);});return;} // osparade ändringar: stanna kvar och fråga
    else if(editing){editing._popped=true;editing=null;layers--;render();updateBack();window.scrollTo(0,editScroll);}
    else layers=0;
    if(layers>0){try{history.pushState({layer:1},'',location.href);}catch(x){}}
    e.stopImmediatePropagation();}},true);
let homeDirty={},homeAt={},homeTimers={},invIdx=null,planTarget=null;
let holFC=null;
function holFestMap(){const hs=home.hol||[];const key=hs;if(holFC&&holFC.k===key&&holFC.n===hs.length&&holFC.s===holFC.sig())return holFC;
  const sig=()=>hs.map(h=>(h.dt||'')+'|'+(h.bd?h.bd.b+h.bd.n:'')+'|'+h.meals.map(m=>m.d||'').join(',')).join(';');
  const iso={},bds=[];for(const h of hs){if(h.bd&&h.bd.b){if(!bds.some(x=>x.n===h.bd.n&&x.b===h.bd.b))bds.push({n:h.bd.n,b:h.bd.b,ic:h.ic||'🎂'});continue;}
    for(const m of h.meals)if(m.d&&!iso[m.d])iso[m.d]={ic:h.ic||'🎄',t:m.t};}
  return holFC={k:key,n:hs.length,s:sig(),sig,iso,bds};}
function holFestOn(iso,when){const M=holFestMap();if(when==='bd'){const y=+iso.slice(0,4);for(const b of M.bds){if(+b.b.slice(0,4)<y&&holBdOn(b.b,y)===iso)return {ic:'🎂',t:b.n+' fyller '+holBdAge(b.b,iso)+' år',rep:false,fromRep:true};}return null;}
  const e=M.iso[iso];return e?{ic:e.ic,t:e.t,rep:false,fromRep:true}:null;}
function holMealOn(iso){try{if(!home.hol)return null;const y=+iso.slice(0,4);for(const H of home.hol){if(H.bd||Number(H.y)!==y)continue;const m=(H.meals||[]).find(z=>z.d===iso);if(!m)continue;const dn=[];for(const g of m.groups)if(g.k!=='g'&&g.k!=='a')for(const i of g.items)if(i.t)dn.push(i.t);if(dn.length)return {H,m,dn};}}catch(e){}return null;}
function holMealSum(hm){const a=hm.dn;return a.slice(0,2).join(', ')+(a.length>2?' +'+(a.length-2):'');}
function festFor(y,w,d,W,noHol){W=W===undefined?getWeek(y,w):W;if(W&&W.f&&W.f[d])return W.f[d];const dt=addDays(isoMonday(y,w),d);const md=mdOf(dt);const r=home.fest.find(x=>x.md===md&&(!x.from||x.from<=y));if(r)return {ic:r.ic,t:r.t,rep:true,fromRep:true};if(noHol)return null;const iso=dt.toISOString().slice(0,10);const b=holFestOn(iso,'bd');if(b)return b;const h=holidays(dt.getUTCFullYear())[md];return h?{ic:h[0],t:h[1],hol:true,major:!!h[2]}:holFestOn(iso);}
const holCache={};
function holidays(Y){if(holCache[Y])return holCache[Y];const o={};const k=dt=>String(dt.getMonth()+1).padStart(2,'0')+'-'+String(dt.getDate()).padStart(2,'0');const add=(dt,ic,t,maj)=>{o[k(dt)]=[ic,t,maj];};const D=(m,d)=>new Date(Y,m-1,d);const off=(dt,n)=>{const x=new Date(dt);x.setDate(x.getDate()+n);return x;};
  const nthSun=(m,n)=>{let x=D(m,1);while(x.getDay()!==0)x=off(x,1);return off(x,7*(n-1));};const lastSun=m=>{let x=new Date(Y,m,0);while(x.getDay()!==0)x=off(x,-1);return x;};
  const E=easterSunday(Y);
  add(D(1,1),'🎆','Nyårsdagen');add(D(1,6),'⭐','Trettondedag jul');add(off(E,-47),'🥐','Fettisdagen');add(D(2,14),'❤️','Alla hjärtans dag');add(D(3,25),'🧇','Våffeldagen');
  add(off(E,-2),'✝️','Långfredagen');add(off(E,-1),'🐣','Påskafton',1);add(E,'🐣','Påskdagen');add(off(E,1),'🐣','Annandag påsk');add(D(4,30),'🔥','Valborg',1);
  add(lastSun(5),'💐','Mors dag');add(D(6,6),'🇸🇪','Nationaldagen');let ms=D(6,19);while(ms.getDay()!==5)ms=off(ms,1);add(ms,'🌸','Midsommarafton',1);
  add(D(10,4),'🥐','Kanelbullens dag');add(D(10,31),'🎃','Halloween',1);let ah=D(10,31);while(ah.getDay()!==6)ah=off(ah,1);add(ah,'🕯️','Alla helgons dag');add(nthSun(11,2),'👔','Fars dag');
  const jul=D(12,24);let a4=off(jul,-1);while(a4.getDay()!==0)a4=off(a4,-1);['Fjärde','Tredje','Andra','Första'].forEach((n,i)=>add(off(a4,-7*i),'🕯️',n+' advent'));
  add(D(12,13),'👑','Lucia');add(jul,'🎄','Julafton',1);add(D(12,25),'🎄','Juldagen');add(D(12,26),'🎄','Annandag jul');add(D(12,31),'🎆','Nyårsafton',1);
  return holCache[Y]=o;}
function festCls(f){return f?(f.hol?' hol':' fest'):'';}
function festLbl(f){return f?`<span class="festtag${f.hol?' h':''}"${f.ic&&f.ic!=='🎂'?` data-hgo="${esc(f.ic)}"`:''}>${f.ic} ${esc(f.t||FEST_NAME[f.ic]||'Firande')}</span>`:'';}

const LS_BK='matsedel-backup';
// ----- lagring i webbläsaren (localStorage) -----
// Används när appen körs utanför Claude: dubbelklick på index.html eller GitHub Pages.
// Samma gränssnitt som Claudes databas (doc/collection), så att resten av appen sparar som vanligt.
// En nyckel per dokument: matsedel-db:weeks/2026-50, matsedel-db:home/rec.
// Bilderna (bilder/<id>) ligger i IndexedDB, webbläsarens större databas, eftersom localStorage bara rymmer några MB.
const LS_DB='matsedel-db:';
function usesLocal(){return db?!!db.local:!(window.claude&&window.claude.use);}
let imgIdbP=null;
function imgIdb(){return imgIdbP||(imgIdbP=new Promise((res,rej)=>{const q=indexedDB.open('matsedel-bilder',1);q.onupgradeneeded=()=>q.result.createObjectStore('bilder');q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error);}).catch(e=>{imgIdbP=null;throw e;}));}
// kör en åtgärd och vänta tills den verkligen är sparad (transaktionen klar)
async function idbRun(mode,fn){const d=await imgIdb();return new Promise((res,rej)=>{const tx=d.transaction('bilder',mode);const r=fn(tx.objectStore('bilder'));tx.oncomplete=()=>res(r.result);tx.onerror=tx.onabort=()=>rej(tx.error);});}
function imgDoc(path){const k=LS_DB+path;
  const read=()=>{try{return JSON.parse(localStorage.getItem(k));}catch(e){return null;}};
  return {
    set:async v=>{try{await idbRun('readwrite',s=>s.put(v,path));localStorage.removeItem(k);}
      catch(e){try{localStorage.setItem(k,JSON.stringify(v));}catch(x){throw {code:'full'};}}},
    get:async()=>{let v=null;try{v=await idbRun('readonly',s=>s.get(path));}catch(e){}v=v||read();return {data:()=>v};},
    delete:async()=>{localStorage.removeItem(k);try{await idbRun('readwrite',s=>s.delete(path));}catch(e){}}};}
// flytta bilder som sparats i localStorage tidigare; originalet tas bort först när kopian är sparad
async function imgMigrate(){const keys=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith(LS_DB+'bilder/'))keys.push(k);}
  for(const k of keys){try{const v=JSON.parse(localStorage.getItem(k));if(!v)continue;await idbRun('readwrite',s=>s.put(v,k.slice(LS_DB.length)));localStorage.removeItem(k);}catch(e){}}}
function localDb(){
  try{localStorage.getItem(LS_DB);}catch(e){return null;}
  const write=(path,v)=>{try{localStorage.setItem(LS_DB+path,JSON.stringify(v));}catch(e){throw {code:'full'};}};
  const read=path=>{try{return JSON.parse(localStorage.getItem(LS_DB+path));}catch(e){return null;}};
  const docs=col=>{const pre=LS_DB+col+'/',out=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith(pre)){const path=k.slice(LS_DB.length);out.push({id:k.slice(pre.length),data:()=>read(path)});}}return out;};
  // första gången: ta med det som redan fanns i den gamla lokala kopian
  try{if(!localStorage.getItem(LS_DB+'init')){const at=new Date().toISOString();
    for(const W of overrides.values())if(!read('weeks/'+key(W.y,W.w)))write('weeks/'+key(W.y,W.w),W);
    for(const [part,items] of Object.entries(home))if(Array.isArray(items)&&items.length&&!read('home/'+part))write('home/'+part,{items,at});
    localStorage.setItem(LS_DB+'init','1');localStorage.removeItem(LS_BK);}}catch(e){}
  // be webbläsaren att inte rensa lagringen när det blir ont om plats
  try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});}catch(e){}
  imgMigrate().catch(()=>{});
  return {local:true,
    doc:path=>path.startsWith('bilder/')?imgDoc(path):({set:async v=>write(path,v),get:async()=>{const v=read(path);return {data:()=>v};},delete:async()=>localStorage.removeItem(LS_DB+path)}),
    collection:col=>({onSnapshot:(next,fail)=>{const emit=()=>{try{next({docs:docs(col),metadata:{fromCache:false}});}catch(e){console.error(e);if(fail)fail(e);}};
      Promise.resolve().then(emit);
      // ändringar från en annan flik
      addEventListener('storage',e=>{if(e.key&&e.key.startsWith(LS_DB+col+'/'))emit();});}})};
}
function mirror(){if(usesLocal())return;try{localStorage.setItem(LS_BK,JSON.stringify({v:2,at:new Date().toISOString(),weeks:[...overrides.values()],home}));}catch(e){}}
function loadMirror(){try{const b=JSON.parse(localStorage.getItem(LS_BK)||'null');if(!b)return;if(b.home){home=cleanHome(b.home);mergeExtras(home);}if(Array.isArray(b.weeks))for(const W of b.weeks){const c=cleanWeek(W);if(c)overrides.set(key(c.y,c.w),c);}}catch(e){}}
const strArr=a=>Array.isArray(a)?a.filter(s=>typeof s==='string'&&s.trim()).map(s=>normT(s).slice(0,40)).filter(Boolean).slice(0,8):[];
function cleanFest(f){const o={};if(f&&typeof f==='object')for(const [d,v] of Object.entries(f))if(v&&typeof v.ic==='string'&&+d>=0&&+d<7)o[+d]={ic:v.ic.slice(0,4),t:typeof v.t==='string'?v.t.slice(0,80):'',rep:!!v.rep};return o;}
function cleanMeal(x){const o=cleanMeal0(x);if(Array.isArray(x)?x[12]:x.pi)o[12]=1;return o;}
function cleanMeal0(x){if(Array.isArray(x))return [+x[0]|0,['f','l','p','e'].includes(x[1])?x[1]:'m',normT(String(x[2]||'')),CATS[x[3]]!==undefined?x[3]:'',(KOKN[x[4]]||x[4]==='-')?x[4]:'',typeof x[5]==='string'?x[5]:'',strArr(x[6]),strArr(x[7]),strArr(x[8]),okLink(x[9]),typeof x[10]==='string'?x[10].slice(0,300):'',cleanIU(x[11])];
  return [+x.d|0,['f','l','p','e'].includes(x.s)?x.s:'m',normT(x.t),CATS[x.c]!==undefined?x.c:'',(KOKN[x.k]||x.k==='-')?x.k:'',typeof x.note==='string'?x.note:'',strArr(x.tb),strArr(x.sa),strArr(x.gr),okLink(x.ml),typeof x.mn==='string'?x.mn.slice(0,300):'',cleanIU(x.iu)];}
function cleanIU(o){return o&&typeof o==='object'&&typeof o.t==='string'&&INV_LOC[o.loc]?{t:o.t.slice(0,80),loc:o.loc,u:typeof o.u==='string'?o.u.slice(0,12):''}:null;}
function okLink(l){return typeof l==='string'&&/^https?:\/\/\S+$/i.test(l.trim())?l.trim().slice(0,400):'';}
function cleanWeek(b){if(!b||typeof b.y!=='number'||typeof b.w!=='number')return null;
  return {y:b.y,w:b.w,m:(Array.isArray(b.m)?b.m:[]).filter(x=>x&&(Array.isArray(x)?typeof x[2]==='string':typeof x.t==='string')).map(cleanMeal),n:b.n&&typeof b.n==='object'?b.n:{},tag:typeof b.tag==='string'?b.tag.slice(0,60):'',f:cleanFest(b.f)};}
function dedupK(l){const m=new Map();for(const x of l){const e=m.get(x.k);if(!e)m.set(x.k,x);else{if(x.vars){if(!e.vars){e.r0=e.r;e.kid0=e.kid;}e.vars={...x.vars,...e.vars};e.r0=e.r0||x.r0;e.kid0=e.kid0||x.kid0;}e.r=e.r||x.r;e.kid=e.kid||x.kid;}}return [...m.values()];}
// betyg per lagad variant: vars = {variantnamn: {t,r,kid}}. r/kid på raden är det sammanvägda, r0/kid0 är betyget för hela rätten.
function rateVars(x){const vars=Object.fromEntries(Object.entries(x.vars&&typeof x.vars==='object'?x.vars:{}).filter(([k,v])=>k&&k.length<=200&&v&&(RATE[v.r]||KID[v.kid])).map(([k,v])=>[k,{t:String(v.t||k).slice(0,200),r:RATE[v.r]?v.r:'',kid:KID[v.kid]?v.kid:''}]));
  return Object.keys(vars).length?{vars,r0:RATE[x.r0]?x.r0:'',kid0:KID[x.kid0]?x.kid0:''}:{};}
// flera huvudråvaror: rvs gäller bara så länge den första är samma som rv
function rvsOf(r){if(!r||!r.rv)return [];return Array.isArray(r.rvs)&&r.rvs[0]===r.rv?r.rvs:[r.rv];}
const RF_MEAL=[['middag','🍽️','Middag'],['bak','🥐','Bröd & bak'],['sott','🍰','Sötsaker'],['plock','🧀','Plock'],['frukost','🥞','Frukost'],['till','🥔','Tillbehör'],['sos','🥣','Såser'],['dryck','🍹','Drycker'],['ovr','📌','Övrigt']];
/* flera måltidstyper: meals gäller bara så länge den första är samma som meal. middag ligger först i RF_MEAL och blir därför huvudtypen */
function mealsOf(r){if(!r||!r.meal)return [];return Array.isArray(r.meals)&&r.meals[0]===r.meal?r.meals:[r.meal];}
const mealList=l=>RF_MEAL.map(z=>z[0]).filter(k=>l.includes(k));
/* äldre "Sås & tillbehör" (sas) delas efter namnet: såser och röror till Sås (sos), resten till Tillbehör */
const SOS_RX=/sås|dressing|dipp?(?![a-zåäö])|aioli|majonn|mayo|pesto|chutney|relish|marinad|salsa|guacamole|tzatziki|hummus|vinägrett|röror|röra(?![a-zåäö])|remoulad|(?<![a-zåäö])bea(?![a-zåäö])|béarnaise|hollandaise|raita|sylt(?![a-zåäö])|gravy|sauce|(?:krydd|vitlöks|ört)smör/i;
const mealFix=(m,t)=>m==='sas'?(SOS_RX.test(String(t||'').split(/\s(?:med|till)\s/i)[0])?'sos':'till'):m;
const mealClean=x=>{const l=mealList((mealsOf(x).length?mealsOf(x):[]).map(m=>mealFix(m,x.t)));return {meal:l[0]||'',...(l.length>1?{meals:l}:{})};};
const RF_RV=[['k','Kyckling'],['n','Nöt'],['fl','Fläsk'],['f','Fisk & Skaldjur'],['v','Vego'],['ö','Övrigt']];
const RF_KOK=['Husmanskost','Asiatiskt','Indiskt','Italienskt','Brittiskt','Tex-Mex','Övrigt'];
const RF_EGEN=[['snabb','⚡ Snabblagat'],['lang','🍲 Långkok / Helg'],['air','Airfryer'],['sous','Sous vide / Tryckkokare'],['frys','🧊 Frysvänligt'],['jul','🎄 Julmat'],['fest','🎉 Festligt'],['lee','För Lee']];
const RF_TIME=['Under 30 min','30–60 min','Över 1 timme'];

const KOK_MAP={sve:'Husmanskost',japkor:'Asiatiskt',kina:'Asiatiskt',indiskt:'Indiskt',ita:'Italienskt',eng:'Brittiskt',mex:'Tex-Mex'};
const RF_X=x=>({kok:typeof x.kok==='string'?x.kok.slice(0,20):'',egen:Array.isArray(x.egen)?x.egen.filter(e=>RF_EGEN.some(z=>z[0]===e)):[],temp:typeof x.temp==='string'?x.temp.slice(0,40):'',ico:typeof x.ico==='string'?x.ico.slice(0,8):'',...(Number.isFinite(x.at)&&x.at>0?{at:Math.floor(x.at)}:{}),...(()=>{const o=x.sm&&typeof x.sm==='object'?Object.fromEntries(Object.entries(x.sm).filter(([k,v])=>k.length<200&&Number.isInteger(v)&&v>=-1&&v<200).slice(0,80)):{};return Object.keys(o).length?{sm:o}:{};})()});
// Bara frysen finns kvar (Hemma-vyn är borttagen): kyl- och skafferivaror släpps inte in, inte heller från en gammal telefon eller säkerhetskopia
// Utsnittet som valts med Justera: {bild-id:[topp,höger,botten,vänster] i procent} på receptet. Bara för hur bilden visas, bilden själv ändras aldrig
function ipClean(x){const o={},ids=new Set(Array.isArray(x.img)?x.img:[]);if(x.ipos&&typeof x.ipos==="object")for(const [id,p] of Object.entries(x.ipos))if(ids.has(id)&&Array.isArray(p)&&p.length===4&&p.every(Number.isFinite)&&p[0]+p[2]<95&&p[1]+p[3]<95)o[id]=p.map(n=>Math.round(Math.min(95,Math.max(0,n))*10)/10);return Object.keys(o).length?{ipos:o}:{};}
function cleanHome(h){const arr=a=>Array.isArray(a)?a.filter(x=>x&&typeof x==='object'):[];const dOk=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)?d:'';
  return {inv:arr(h.inv).filter(x=>typeof x.t==='string'&&x.loc!=='kyl'&&x.loc!=='skafferi').map(x=>({id:String(x.id||uid()),t:invFixT(x.t).slice(0,80),q:Number(x.q)>0?Number(x.q):1,u:typeof x.u==='string'?x.u.slice(0,12):'',p:typeof x.p==='string'?x.p.slice(0,14):'',loc:INV_LOC[x.loc]?x.loc:'frys',cat:(()=>{const c=INV_CAT[x.cat]&&(x.cat!=='ovr'||x.cs)?x.cat:guessInvCat(x.t);return (['kott','flask','farss','kyckling'].includes(c)||guessInvCat(x.t)==='fardig')&&!x.cs?guessInvCat(x.t):c;})(),cs:!!x.cs,d:dOk(x.d),...(Array.isArray(x.rs)&&x.rs.length?{rs:x.rs.filter(r=>r&&/^\d{4}-\d{2}-\d{2}$/.test(r.d)&&typeof r.k==='string').slice(0,10).map(r=>({d:r.d,k:r.k.slice(0,100),a:Number(r.a)>0?Number(r.a):1,...(r.s?{s:1,b:String(r.b||'').slice(0,60),t:String(r.t||'').slice(0,80)}:{})}))}:{})})),
    wfb:arr(h.wfb).filter(x=>+x.y>2000&&+x.w>0).map(x=>{const days={};if(x.days&&typeof x.days==='object')for(const [d,o] of Object.entries(x.days))if(+d>=0&&+d<7&&o&&typeof o==='object'){const r=['up','swap'].includes(o.r)?o.r:'';const c=typeof o.c==='string'?o.c.slice(0,300):'';if(r||c)days[+d]={r,c,u:typeof o.u==='string'?o.u.slice(0,120):''};}
      const seen={};if(x.seen&&typeof x.seen==='object')for(const [k,v] of Object.entries(x.seen))if(typeof v==='string')seen[k.slice(0,120)]=v.slice(0,30);
      return {y:+x.y,w:+x.w,days,msgs:arr(x.msgs).filter(m=>typeof m.c==='string'&&m.c.trim()).map(m=>({u:typeof m.u==='string'?m.u.slice(0,120):'',c:m.c.slice(0,600),at:typeof m.at==='string'?m.at.slice(0,30):''})).slice(-40),seen,lu:typeof x.lu==='string'?x.lu.slice(0,120):'',at:typeof x.at==='string'?x.at.slice(0,30):''};}).slice(-300),
    fb:arr(h.fb).filter(x=>typeof x.k==='string'&&typeof x.u==='string').map(x=>({id:String(x.id||uid()).slice(0,40),u:x.u.slice(0,120),y:+x.y||0,w:+x.w||0,d:+x.d||0,t:String(x.t||'').slice(0,100),k:x.k.slice(0,100),r:[0,1,2,3].includes(+x.r)?+x.r:0,c:typeof x.c==='string'?x.c.slice(0,500):'',...(x.n?{n:1}:{}),...(typeof x.v==='string'&&x.v?{v:x.v.slice(0,200)}:{}),...(typeof x.p==='string'&&x.p?{p:x.p.slice(0,100),pn:String(x.pn||'').slice(0,100)}:{}),...(Array.isArray(x.img)&&x.img.length?{img:x.img.filter(z=>typeof z==='string'&&/^[\w-]{4,40}$/.test(z)).slice(0,4)}:{}),at:typeof x.at==='string'?x.at.slice(0,30):''})).slice(-3000),
    soon:arr(h.soon).filter(x=>typeof x.t==='string').map(x=>({id:String(x.id||uid()),t:x.t.slice(0,100),c:CATS[x.c]!==undefined?x.c:'',kind:'ny',note:typeof x.note==='string'?x.note.slice(0,x.pg?4000:300):'',...(x.pg?{pg:1}:{}),...(Array.isArray(x.img)&&x.img.length?{img:x.img.filter(i=>typeof i==='string'&&/^[\w-]{4,40}$/.test(i)).slice(0,6)}:{}),link:okLink(x.link),who:typeof x.who==='string'?x.who.slice(0,40):'',...(typeof x.by==='string'&&x.by?{by:x.by.slice(0,120),at:typeof x.at==='string'?x.at.slice(0,30):''}:{}),...(typeof x.ing==='string'&&x.ing?{ing:x.ing.slice(0,3000)}:{}),...(typeof x.steps==='string'&&x.steps?{steps:x.steps.slice(0,6000)}:{}),...(x.port?{port:String(x.port).slice(0,10)}:{}),...(+x.min?{min:Math.min(999,+x.min)}:{}),...(x.src==='ai'||x.src==='lib'?{src:x.src}:{}),...(typeof x.sn==='string'&&x.sn?{sn:x.sn.slice(0,40)}:{}),...(x.w?{w:1}:{}),...(typeof x.rk==='string'&&x.rk?{rk:x.rk.slice(0,80)}:{})})),
    hol:arr(h.hol).filter(x=>typeof x.id==='string').map(holClean),
    lists:arr(h.lists).filter(x=>typeof x.id==='string'&&typeof x.t==='string').map(x=>({id:x.id.slice(0,40),t:x.t.slice(0,60),...(typeof x.ic==='string'&&x.ic?{ic:x.ic.slice(0,8)}:{}),...(x.icm?{icm:1}:{}),...(x.tpl?{tpl:1}:{}),...(x.kind==='laxa'?{kind:'laxa',hw:lkHwClean(x.hw)}:{}),...(x.kind==='hand'?{kind:'hand',ev:lkEvClean(x.ev)}:{}),...(x.kind==='note'?{kind:'note',...(x.nw?{nw:1}:{}),txt:typeof x.txt==='string'?x.txt.slice(0,20000):''}:{}),items:arr(x.items).filter(i=>typeof i.t==='string').map(i=>i.hd?{id:String(i.id||uid()).slice(0,40),t:i.t.slice(0,80),hd:1}:typeof i.ln==='string'?{id:String(i.id||uid()).slice(0,40),t:'',ln:i.ln.slice(0,40),...(i.done?{done:true}:{})}:{id:String(i.id||uid()).slice(0,40),t:i.t.slice(0,120),done:!!i.done,note:typeof i.note==='string'?i.note.slice(0,200):'',...(typeof i.dd==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(i.dd)?{dd:i.dd}:{}),...(typeof i.dn==='string'?{dn:i.dn.slice(0,10)}:{})})}) ),
    hid:arr(h.hid).filter(x=>typeof x.t==='string').map(x=>({t:hidNorm(x.t).slice(0,100)})),
    tk:(Array.isArray(h.tk)?h.tk:[]).filter(x=>typeof x==='string'&&x.length<120).slice(-3000),
    tg:(Array.isArray(h.tg)?h.tg:[]).filter(x=>typeof x==='string'&&/^(jul|fest|al|im|rn|pin|hu|ic|sz[+-]):/.test(x)&&x.length<200).slice(-3000),
    draft:arr(h.draft).filter(x=>typeof x.id==='string'&&typeof x.t==='string'&&x.t.trim()).map(x=>({id:x.id.slice(0,40),t:x.t.slice(0,20000),ts:+x.ts||0})).slice(0,30),
    ai:arr(h.ai).filter(x=>x.k==='mode'||x.k==='fb').map(x=>x.k==='mode'?{id:String(x.id||uid()).slice(0,40),k:'mode',n:String(x.n||'').slice(0,24),d:String(x.d||'').slice(0,120)}:{id:String(x.id||uid()).slice(0,40),k:'fb',u:String(x.u||'').slice(0,120),at:String(x.at||'').slice(0,30),r:String(x.r||'').slice(0,40),t:String(x.t||'').slice(0,100),s:String(x.s||'').slice(0,8),m:String(x.m||'').slice(0,200),n:String(x.n||'').slice(0,200),i:String(x.i||'').slice(0,40)}).filter(x=>x.k==='fb'||x.n).slice(-600),
    hcat:arr(h.hcat).filter(x=>typeof x.t==='string'&&typeof x.c==='string').map(x=>({t:hidNorm(x.t).slice(0,100),c:x.c.slice(0,8),...(x.d?{d:String(x.d).slice(0,100)}:{}),...(x.u?{u:1}:{}),...(x.h?{h:1}:{})})),
    fest:arr(h.fest).filter(x=>typeof x.md==='string'&&typeof x.ic==='string').map(x=>({md:x.md,ic:x.ic,t:typeof x.t==='string'?x.t:'',from:+x.from||0})),
    shop:arr(h.shop).filter(x=>typeof x.t==='string').map(x=>({id:String(x.id||uid()),t:x.t.slice(0,80),q:Number(x.q)>0?Number(x.q):1,u:typeof x.u==='string'?x.u.slice(0,12):'',done:!!x.done})),
    rate:dedupK(arr(h.rate).filter(x=>typeof x.k==='string'&&(RATE[x.r]||KID[x.kid]||(x.c&&CATS[x.c])||rateVars(x).vars)).map(x=>({k:String(aliasKey(x.k)||famOf(String(x.t)).key).slice(0,80),t:String(x.t||x.k).slice(0,100),r:RATE[x.r]?x.r:'',kid:KID[x.kid]?x.kid:'',...(x.c&&CATS[x.c]&&x.c!==''?{c:x.c}:{}),...rateVars(x)}))),
    rec:arr(h.rec).filter(x=>x&&(typeof x.k==='string'||(typeof x.t==='string'&&x.t.trim()))).map(x=>(x&&x.t==='Vanlig köttfärssås'&&x.k==='vanligköttfärssås'?{...x,k:'spaghetti och köttfärssås',vr:true}:x)).map(x=>({k:(typeof x.k==='string'&&x.k?x.k:famOf(x.t).key).slice(0,80),...(x.vr&&typeof x.k==='string'&&x.k?{vr:true}:{}),t:String(x.t||'').slice(0,100),link:typeof x.link==='string'&&/^https?:\/\//i.test(x.link)?x.link.slice(0,400):'',book:typeof x.book==='string'?x.book.slice(0,120):'',note:typeof x.note==='string'?x.note.slice(0,1500):'',tags:Array.isArray(x.tags)?x.tags.filter(t=>REC_TAGS.some(z=>z[0]===t)):[],img:Array.isArray(x.img)?x.img.filter(i=>typeof i==='string'&&/^[\w-]{4,40}$/.test(i)).slice(0,6):[],ing:typeof x.ing==='string'?x.ing.slice(0,3000):'',steps:typeof x.steps==='string'?x.steps.slice(0,5000):'',port:typeof x.port==='string'?x.port.slice(0,10):'',time:typeof x.time==='string'?x.time.slice(0,30):'',...RF_X(x),...mealClean(x),rv:RF_RV.some(z=>z[0]===x.rv)?x.rv:'',...(()=>{const l=[...new Set(rvsOf(x))].filter(v=>RF_RV.some(z=>z[0]===v));return l.length>1&&l[0]===x.rv?{rvs:l}:{};})(),own:!!x.own,...(x.noart?{noart:true}:{}),...(x.untested?{untested:true}:{}),...(x.tried?{tried:1}:{}),...(x.pvfix?{pvfix:1}:{}),...(Array.isArray(x.sz)?{sz:x.sz.filter(z=>['jul','pask','midsommar','nyar','vinter','var','sommar','host'].includes(z))}:{}),...(Number.isFinite(x.mt)&&x.mt>0?{mt:Math.floor(x.mt)}:{}),...(typeof x.fromExtra==='string'&&x.fromExtra?{fromExtra:x.fromExtra.slice(0,40)}:{}),...(typeof x.kort==='string'&&x.kort.trim()?{kort:x.kort.slice(0,3000)}:{}),...(Array.isArray(x.with)&&x.with.length?{with:x.with.filter(z=>typeof z==='string'&&/^[kx]:/.test(z)).slice(0,10).map(z=>z.slice(0,90))}:{}),...(Array.isArray(x.wo)&&x.wo.length?{wo:x.wo.filter(z=>typeof z==='string'&&/^[kx]:/.test(z)).slice(0,30).map(z=>z.slice(0,90))}:{}),...ipClean(x)})),
    extra:arr(h.extra).filter(x=>typeof x.t==='string'&&typeof x.id==='string').map(x=>({id:x.id.slice(0,40),t:x.t.slice(0,100),cat:(c=>EXTRA_CATS.some(z=>z[0]===c)?c:'ovr')(mealFix(x.cat,x.t)),fav:!!x.fav,link:okLink(x.link),book:typeof x.book==='string'?x.book.slice(0,120):'',note:typeof x.note==='string'?x.note.slice(0,1500):'',ing:typeof x.ing==='string'?x.ing.slice(0,3000):'',steps:typeof x.steps==='string'?x.steps.slice(0,5000):'',port:typeof x.port==='string'?x.port.slice(0,10):'',time:typeof x.time==='string'?x.time.slice(0,30):'',img:Array.isArray(x.img)?x.img.filter(i=>typeof i==='string'&&/^[\w-]{4,40}$/.test(i)).slice(0,6):[],...RF_X(x)}))};}
function mergeExtras(h){const ex=Array.isArray(h.extra)?h.extra:[];if(!ex.length)return null;
  h.rec=h.rec||[];h.rate=h.rate||[];const was=ex.slice(),idk=new Map(),keyOf={};
  for(const r of h.rec)if(r.fromExtra)idk.set(r.fromExtra,r);
  for(const x of ex){if(!x||!x.id)continue;const k=famOf(x.t).key;keyOf[x.id]=k;if(idk.has(x.id))continue;
    const body={};for(const f of ['t','link','book','note','ing','steps','port','time','img','kok','egen','temp','ico','at','sm'])if(x[f]!==undefined)body[f]=x[f];
    let tgt=h.rec.find(r=>r.k===k&&!r.fromExtra&&!recHas(r));
    if(tgt)Object.assign(tgt,body,{meal:x.cat||'ovr',fromExtra:x.id});
    else{tgt={k,tags:[],rv:'',own:true,...body,meal:x.cat||'ovr',fromExtra:x.id};h.rec.push(tgt);}
    idk.set(x.id,tgt);
    if(x.fav){const e=h.rate.find(z=>z.k===k);if(e){if(!e.r)e.r='fav';}else h.rate.push({k,t:x.t,r:'fav',kid:''});}}
  const mp=l=>(l||[]).map(z=>typeof z==='string'&&z.startsWith('x:')&&keyOf[z.slice(2)]?'k:'+keyOf[z.slice(2)]:z);
  for(const r of h.rec){if(r.with&&r.with.some(z=>z.startsWith('x:')))r.with=[...new Set(mp(r.with))];if(r.wo&&r.wo.some(z=>z.startsWith('x:')))r.wo=[...new Set(mp(r.wo))];}
  h.extra=[];return was;}
function mergeAfterLoad(persist){const was=mergeExtras(home);if(!was)return false;rateMap=null;if(persist&&db&&canWrite){saveHome('rec',true);saveHome('rate',true);try{db.doc('home/extra').set({items:[],was,at:new Date().toISOString()}).catch(()=>{});}catch(e){}}return true;}
function holClean(x){const S=(v,n)=>typeof v==='string'?v.slice(0,n):'';const D=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)?d:'';const A=a=>Array.isArray(a)?a.filter(z=>z&&typeof z==='object'):[];
  const it=i=>{const o={id:S(i.id,40)||uid(),t:S(i.t,100),done:!!i.done,who:S(i.who,30),link:okLink(i.link)};if(D(i.due))o.due=i.due;if(D(i.dd))o.dd=i.dd;if(i.st>0&&i.st<=2)o.st=i.st|0;if(i.sv)o.sv=true;if(i.src)o.src=S(i.src,40);if(i.note)o.note=S(i.note,300);if(i.rec)o.rec=S(i.rec,100);if(i.pz>0&&i.pz<=2)o.pz=i.pz|0;if(i.tp&&typeof i.tp==='object'&&['sv','ugn','af','spis','klar'].includes(i.tp.h)){const N=(v,a,b)=>Number.isFinite(+v)&&+v>=a&&+v<=b?Math.round(+v):0,p={h:i.tp.h};if(N(i.tp.m,1,1440))p.m=N(i.tp.m,1,1440);if(N(i.tp.c,1,300))p.c=N(i.tp.c,1,300);if(N(i.tp.e,-1440,1440))p.e=N(i.tp.e,-1440,1440);if(N(i.tp.v,1,600))p.v=N(i.tp.v,1,600);o.tp=p;}if(i.tpd)o.tpd=true;if(i.tpno)o.tpno=true;return o;};
  return {id:S(x.id,40),t:S(x.t,60),ic:S(x.ic,8)||'🎄',y:+x.y||today.getFullYear(),...(x.noLucia?{noLucia:true}:{}),...(x.uppes?{uppes:true}:{}),...(Array.isArray(x.skip)&&x.skip.length?{skip:x.skip.filter(z=>typeof z==='string').map(z=>z.slice(0,60)).slice(-200)}:{}),...(Array.isArray(x.del)&&x.del.length?{del:x.del.filter(z=>typeof z==='string').map(z=>z.slice(0,40)).slice(-200)}:{}),...(x.noGift?{noGift:true}:{}),...(x.stm?{stm:true}:{}),...(x.act?{act:true}:{}),...(x.pf?{pf:true}:{}),...(Array.isArray(x.ph)&&x.ph.length?{ph:x.ph.filter(z=>typeof z==='string'&&/^[\w-]{4,40}$/.test(z)).slice(0,40)}:{}),...(D(x.dt)?{dt:D(x.dt)}:{}),...(x.bd&&typeof x.bd==='object'&&D(x.bd.b)?{bd:{n:S(x.bd.n,40),b:D(x.bd.b),...(/^bd[1-4]$/.test(x.bd.im||'')?{im:x.bd.im}:{})}}:{}),...(S(x.who,40)?{who:S(x.who,40)}:{}),...(x.rt&&typeof x.rt==='object'&&!Array.isArray(x.rt)?(()=>{const o={};const N=a=>Array.isArray(a)?a.filter(n=>Number.isInteger(n)&&n>=0&&n<200).slice(0,100):[];for(const k of Object.keys(x.rt).slice(0,80)){const v=x.rt[k];if(!k||!v||typeof v!=='object')continue;o[k.slice(0,100)]={i:N(v.i),s:N(v.s),...(v.p>0&&v.p<100?{p:v.p|0}:{})};}return Object.keys(o).length?{rt:o}:{};})():{}),...(x.tabs&&typeof x.tabs==='object'?{tabs:{f:x.tabs.f!==false,g:!!x.tabs.g}}:{}),...(x.nyg?{nyg:1}:{}),...(Array.isArray(x.gifts)?{gifts:A(x.gifts).map(p=>({id:S(p.id,40)||uid(),n:S(p.n,40),items:A(p.items).map(i=>({id:S(i.id,40)||uid(),t:S(i.t,80),...(+i.pr>0?{pr:Math.min(+i.pr|0,9999999)}:{}),...(i.note?{note:S(i.note,80)}:{}),...(i.st>0&&i.st<=2?{st:i.st|0}:{})}))}))}:{}),...(Array.isArray(x.theme)?{theme:A(x.theme).map(i=>({id:S(i.id,40)||uid(),t:S(i.t,120),...(+i.pr>0?{pr:Math.min(+i.pr|0,9999999)}:{}),...(i.note?{note:S(i.note,80)}:{}),...(i.st>0&&i.st<=2?{st:i.st|0}:{})}))}:{}),...(Array.isArray(x.chk)?{chk:A(x.chk).map(b=>({id:S(b.id,40)||uid(),t:S(b.t,60),off:Math.max(0,Math.min(365,+b.off|0)),items:A(b.items).map(i=>({id:S(i.id,40)||uid(),t:S(i.t,100),done:!!i.done}))}))}:{}),meals:A(x.meals).map(m=>({id:S(m.id,40)||uid(),t:S(m.t,60),d:D(m.d),...(/^\d{2}:\d{2}$/.test(m.dn)?{dn:m.dn}:{}),...(/^\d{2}:\d{2}$/.test(m.ef)?{ef:m.ef}:{}),...(A(m.plan).length?{plan:A(m.plan).map(q=>({id:S(q.id,40)||uid(),tm:/^\d{2}:\d{2}$/.test(q.tm)?q.tm:'',t:S(q.t,100),...(q.done?{done:true}:{}),...(q.rec?{rec:S(q.rec,100)}:{})}))}:{}),...(A(m.tpx).length?{tpx:A(m.tpx).filter(q=>/^\d{2}:\d{2}$/.test(q.tm)).slice(0,80).map(q=>({id:S(q.id,40)||uid(),tm:q.tm,t:S(q.t,100),...(q.done?{done:true}:{})}))}:{}),...(m.ord?{ord:1}:{}),groups:A(m.groups).map(g=>({id:S(g.id,40)||uid(),t:S(g.t,40),...(['m','b','g','a'].includes(g.k)?{k:g.k}:{}),items:A(g.items).map(it)}))})),prep:A(x.prep).map(d=>({id:S(d.id,40)||uid(),d:D(d.d),items:A(d.items).map(it)})),shop:A(x.shop).map(i=>({id:S(i.id,40)||uid(),t:S(i.t,80),loc:['skafferi','kyl','frys','frukt','mejeri','kott','ovr'].includes(i.loc)?i.loc:'kyl',done:!!i.done,...(i.occ?{occ:S(i.occ,40)}:{}),...(i.q?{q:S(i.q,30)}:{})}))};}
const homeGen={};
async function homeWrite(part){clearTimeout(homeTimers[part]);homeTimers[part]=0;const g=homeGen[part];
  try{const at=new Date().toISOString();homeAt[part]=at;await db.doc('home/'+part).set({items:home[part],at});}catch(e){toast(errMsg(e),4000);if(e&&e.code==='invalid_argument')canWrite=false;}finally{if(homeGen[part]===g&&!homeTimers[part])homeDirty[part]=false;}}
function saveHome(part,now){if(part==='extra')return;if(part==='lists'&&typeof lkStamp==='function')lkStamp();rkVer++;if(part==='hol')cache=null;if(part==='inv')invIdx=null;mirror();if(!db||!canWrite)return;homeDirty[part]=true;homeGen[part]=(homeGen[part]||0)+1;clearTimeout(homeTimers[part]);
  if(now){homeWrite(part);return;}homeTimers[part]=setTimeout(()=>homeWrite(part),450);}
function flushHome(){for(const p in homeTimers)if(homeTimers[p])homeWrite(p);}
addEventListener('pagehide',flushHome);addEventListener('hashchange',flushHome);addEventListener('popstate',flushHome);document.addEventListener('visibilitychange',()=>{if(document.hidden)flushHome();});
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6);}

// ===== Familjesynk (Firebase Realtime Database) =====
// localStorage/IndexedDB är alltid appens egen kopia; synken ligger ovanpå.
// I databasen: familjer/<hemlig nyckel>/data (matsedel, recept, listor …) och /bilder/<id> (en gren per foto).
// Den hemliga nyckeln skapas på telefonen och delas som länk (#familj=…). Den ska ALDRIG skrivas in i koden.
// Allt sparas som ett träd där varje vara, recept, dag osv. har en egen gren, så att två telefoner inte skriver över varandra.
// Ändringar läggs först i en kö i localStorage, eftersom Firebase på webben glömmer sin egen kö om appen stängs.
const FB_CONFIG={apiKey:'AIzaSyCu2mLk21TsYdLOFg4LEklDZmzJNZ2jc7g',authDomain:'var-matsedel.firebaseapp.com',databaseURL:'https://var-matsedel-default-rtdb.europe-west1.firebasedatabase.app',projectId:'var-matsedel',appId:'1:686053556763:web:348f80dda3bf8bfc22aebe'};
const SY_KEY='matsedel-synk',SY_TREE='matsedel-synk-trad',SY_OUT='matsedel-synk-ko',SY_IMG='matsedel-synk-bildko';
const SY_COLS=['weeks','home'];
const syGet=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d;}catch(e){return d;}};
const syPut=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true;}catch(e){return false;}};

// ----- träd: gör om data till grenar med egna nycklar och tillbaka -----
const syObj=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const sySafe=s=>encodeURIComponent(String(s).replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g,'')).replace(/\./g,'%2E');
// vad som gör en post unik i en lista
function syIdOf(x){if(!syObj(x))return null;for(const f of ['id','y','md','at','n','k','t']){if(f==='y'){if(x.y!==undefined&&x.w!==undefined)return ['y',x.y+'-'+x.w];continue;}if(f==='at'){if(x.at&&x.u!==undefined&&x.c!==undefined)return ['at',x.at+'|'+x.u];continue;}
  if(f==='n'&&!(x.m!==undefined&&x.k!==undefined))continue;if(x[f]!==undefined&&x[f]!=='')return [f,x[f]];}return null;}
// keep=true: ordningen spelar ingen roll, behåll gamla platser
function syEnc(v,prev,keep){
  if(v===null||v===undefined)return undefined;
  if(typeof v!=='object')return typeof v==='number'&&!isFinite(v)?0:v;
  if(Array.isArray(v)){
    const strs=v.every(x=>typeof x==='string')&&new Set(v).size===v.length;
    const ids=strs?v.map(x=>['s',x]):v.map(syIdOf);
    const json=()=>({'~':'j',j:JSON.stringify(v)});
    if(ids.some(i=>!i))return json();
    const seen={},keys=ids.map(([f,val])=>{let k=sySafe(f+':'+val);seen[k]=(seen[k]||0)+1;return seen[k]>1?k+'*'+seen[k]:k;});
    if(keys.some(k=>k.length>700))return json();
    const old=keys.map(k=>syObj(prev)&&syObj(prev[k])&&typeof prev[k].o==='number'?prev[k].o:null);
    const out={'~':'l'};let last=0;
    v.forEach((x,i)=>{let o=old[i];
      if(o===null||(!keep&&o<=last)){const nxt=old.slice(i+1).find(z=>z!==null&&z>last);o=nxt===undefined||keep?last+1000:(last+nxt)/2;}
      last=Math.max(last,o);out[keys[i]]={o,v:syEnc(x,syObj(prev)&&prev[keys[i]]?prev[keys[i]].v:undefined,keep)};});
    return out;}
  const out={'~':'o'};
  for(const [k,x] of Object.entries(v)){const key='k'+sySafe(k);const e=syEnc(x,syObj(prev)?prev[key]:undefined,keep);if(e!==undefined)out[key]=e;}
  return out;}
function syDec(e){
  if(!syObj(e))return e;
  if(e['~']==='j'){try{return JSON.parse(e.j);}catch(x){return [];}}
  if(e['~']==='l'){const out=[];
    for(const [k,r] of Object.entries(e).filter(([k,r])=>k!=='~'&&syObj(r)&&r.v!==undefined).sort((a,b)=>(a[1].o||0)-(b[1].o||0)||a[0].localeCompare(b[0]))){
      const f=decodeURIComponent(k.replace(/\*\d+$/,'')).split(':')[0],x=syDec(r.v);
      // en rest efter en borttagen post (någon bockade av något som redan tagits bort) hoppas över
      if(f==='s'?typeof x==='string':syObj(x)&&x[f]!==undefined)out.push(x);}
    return out;}
  const out={};for(const [k,x] of Object.entries(e))if(k[0]==='k')out[decodeURIComponent(k.slice(1))]=syDec(x);return out;}
// ett dokument i appen <-> en gren. Veckans middagar delas upp per dag och måltid.
function syDocEnc(col,id,doc,prev){if(!doc)return undefined;
  if(col==='home'){if(!Array.isArray(doc.items))return undefined;return syEnc({items:doc.items},prev,['dm','tk','tg','hid'].includes(id));}
  const m={};for(const x of doc.m||[]){const k=x.d+'-'+x.s;(m[k]=m[k]||[]).push(x);}
  for(const k in m)m[k]=JSON.stringify(m[k]);
  return syEnc({y:doc.y,w:doc.w,m,n:doc.n||{},tag:doc.tag||'',f:doc.f||{}},prev,true);}
function syDocDec(col,tree){const d=syDec(tree);if(!syObj(d))return null;
  if(col==='home')return Array.isArray(d.items)?{items:d.items}:null;
  if(typeof d.y!=='number'||typeof d.w!=='number')return null;
  const m=[];for(const s of Object.values(d.m||{})){try{m.push(...JSON.parse(s));}catch(e){}}
  m.sort((a,b)=>a.d-b.d||'mflep'.indexOf(a.s)-'mflep'.indexOf(b.s));
  return {y:d.y,w:d.w,m,n:d.n||{},tag:d.tag||'',f:d.f||{}};}
function syCanon(v){return JSON.stringify(v,(k,x)=>syObj(x)?Object.fromEntries(Object.keys(x).sort().map(z=>[z,x[z]])):x)??'';}
// vad skiljer två träd? -> {sökväg: nytt värde eller null}
function syDiff(a,b,path,out){
  if(syObj(a)&&syObj(b)){for(const k of new Set([...Object.keys(a),...Object.keys(b)]))syDiff(a[k],b[k],path+'/'+k,out);}
  else if(a!==b)out[path]=b===undefined?null:b;
  return out;}
function syApply(tree,path,val){const p=path.split('/'),last=p.pop();let n=tree;
  for(const k of p){if(!syObj(n[k])){if(val===null)return;n[k]={};}n=n[k];}
  if(val===null)delete n[last];else n[last]=JSON.parse(JSON.stringify(val));}
// lägg en ändring i kön. Firebase tillåter inte både en gren och dess undergren i samma sändning.
function syQueue(q,path,val){
  for(const p in q){
    if(path.startsWith(p+'/')){if(q[p]===null){if(val===null)return;q[p]={};}syApply(q[p],path.slice(p.length+1),val);return;}
    if(p.startsWith(path+'/'))delete q[p];}
  q[path]=val;}

// ----- uppkoppling -----
let syCfg=syGet(SY_KEY,null),syRep=syGet(SY_TREE,{}),syRef=null,syOnline=false,syApplyT=0,syRemote=null,syErr='',syImgBusy=false;
const syFlight={};const syEmit={};const syWatch=new Set();
const syOn=()=>!!(syCfg&&syCfg.key);
const syChanged=()=>syWatch.forEach(f=>{try{f();}catch(e){}});
const syWaiting=()=>Object.keys(syGet(SY_OUT,{})).length+Object.keys(syGet(SY_IMG,{})).length;
let syApp=null;
function syFb(){if(!window.firebase||!firebase.database)return null;
  if(!syApp){syApp=firebase.initializeApp(FB_CONFIG);firebase.database().ref('.info/connected').on('value',s=>{syOnline=!!s.val();if(syOnline){sySend();syImgPump();}syChanged();});}
  return firebase.database();}
function syFail(e){const denied=/permission/i.test(String(e&&(e.code||e.message)));syErr=denied?'Databasen säger nej. Kontrollera reglerna i Firebase.':'Synken fick ett fel.';toast(syErr,4000);syChanged();}
function syConnect(){const d=syFb();if(!d||!syOn())return;
  syRef=d.ref('familjer/'+syCfg.key);
  syRef.child('data').on('value',s=>{const v=s.val();if(!v||v._klar!==true)return;syRemote=v;syErr='';clearTimeout(syApplyT);syApplyT=setTimeout(syReceive,60);},syFail);
  sySend();syImgPump();}
// skicka kön. Det som skickats tas bort först när servern kvitterat.
function sySend(){if(!syRef)return;const q=syGet(SY_OUT,{}),batch={};
  for(const [p,v] of Object.entries(q)){const s=JSON.stringify(v);if(syFlight[p]!==s){batch[p]=v;syFlight[p]=s;}}
  if(!Object.keys(batch).length)return;
  const sent=Object.fromEntries(Object.keys(batch).map(p=>[p,syFlight[p]]));
  syRef.child('data').update(batch).then(()=>{const now=syGet(SY_OUT,{});for(const p in sent){if(JSON.stringify(now[p])===sent[p])delete now[p];if(syFlight[p]===sent[p])delete syFlight[p];}syPut(SY_OUT,now);syErr='';syChanged();})
    .catch(e=>{for(const p in sent)delete syFlight[p];syFail(e);});}
function syLocalDoc(path){return syGet(LS_DB+path,null);}
// något ändrat hos någon annan: slå ihop med vår kö och uppdatera appen
function syReceive(){if(!syRemote)return;
  flushHome(); // det som just ändrats här måste in i kön innan vi läser in det nya
  const next=JSON.parse(JSON.stringify(syRemote));
  for(const [p,v] of Object.entries(syGet(SY_OUT,{})))syApply(next,p,v);
  const touched=[];
  for(const col of SY_COLS){const A=syRep[col]||{},B=next[col]||{};
    for(const id of new Set([...Object.keys(A),...Object.keys(B)])){if(syCanon(A[id])===syCanon(B[id]))continue;
      const path=col+'/'+id,doc=syDocDec(col,B[id]);
      try{if(doc)localStorage.setItem(LS_DB+path,JSON.stringify({...(syLocalDoc(path)||{}),...doc,at:new Date().toISOString()}));else if(!B[id])localStorage.removeItem(LS_DB+path);}
      catch(e){toast(errMsg({code:'full'}),4000);return;}
      if(!touched.includes(col))touched.push(col);}}
  syRep=next;syPut(SY_TREE,syRep);
  if(touched.length)setTimeout(()=>touched.forEach(c=>{if(syEmit[c])syEmit[c]();}),0);
  syChanged();}
// sparning i appen: skriv lokalt (som förut) och lägg skillnaden i kön
function syWrite(path,v){const [col,id]=path.split('/');
  const before=syLocalDoc(path);
  try{localStorage.setItem(LS_DB+path,JSON.stringify(v));}catch(e){throw {code:'full'};}
  if(!syOn()||!SY_COLS.includes(col))return;
  const old=(syRep[col]||{})[id]||syDocEnc(col,id,before);
  const neu=syDocEnc(col,id,JSON.parse(JSON.stringify(v)),old);
  if(neu===undefined)return;
  const diff=syDiff(old,neu,col+'/'+id,{});if(!Object.keys(diff).length)return;
  const q=syGet(SY_OUT,{});for(const [p,x] of Object.entries(diff)){syQueue(q,p,x);syApply(syRep,p,x);}
  if(!syPut(SY_OUT,q))throw {code:'full'};syPut(SY_TREE,syRep);
  sySend();syChanged();}

// ----- bilder: en gren per foto, hämtas först när den visas och sparas sedan i telefonen -----
function syImgQueue(id,op){const q=syGet(SY_IMG,{});q[id]=op;syPut(SY_IMG,q);syImgPump();syChanged();}
async function syImgPump(){if(syImgBusy||!syRef)return;syImgBusy=true;
  try{for(;;){const [next]=Object.entries(syGet(SY_IMG,{}));if(!next)break;const [id,op]=next;
    const v=op==='del'?null:await syImgLocal(id);
    if(op==='del'||v)await syRef.child('bilder/'+id).set(v?{data:v.data,k:v.k||'',at:v.at||new Date().toISOString()}:null);
    const q=syGet(SY_IMG,{});if(q[id]===op)delete q[id];syPut(SY_IMG,q);syChanged();}}
  catch(e){syFail(e);}finally{syImgBusy=false;}}
async function syImgLocal(id){const sn=await imgDoc('bilder/'+id).get();return sn.data();}
function syImgFetch(id){return new Promise(res=>{if(!syRef){res(null);return;}const r=syRef.child('bilder/'+id);
  const done=v=>{clearTimeout(t);r.off('value',on);res(v);};const on=s=>{const v=s.val();if(v&&v.data)done(v);};const t=setTimeout(()=>done(null),15000);r.on('value',on,()=>done(null));});}
function syImgDoc(path){const loc=imgDoc(path),id=path.slice(7);
  return {set:async v=>{await loc.set(v);if(syOn())syImgQueue(id,'set');},
    get:async()=>{let v=(await loc.get()).data();if(!v&&syOn()){v=await syImgFetch(id);if(v)try{await loc.set(v);}catch(e){}}return {data:()=>v};},
    delete:async()=>{await loc.delete();if(syOn())syImgQueue(id,'del');}};}

// samma gränssnitt som localDb, med synken ovanpå
function synkDb(){const L=localDb();if(!L||(window.claude&&window.claude.use))return L;
  return {local:true,
    doc:path=>{const d=L.doc(path);if(path.startsWith('bilder/'))return syImgDoc(path);return {get:d.get,delete:d.delete,set:async v=>syWrite(path,v)};},
    collection:col=>{const c=L.collection(col);return {onSnapshot:(next,fail)=>{c.onSnapshot(snap=>{syEmit[col]=()=>c.onSnapshot(next,fail);next(snap);},fail);}};}};}

// uppdatera befintliga objekt på plats, så att en öppen ruta fortsätter peka på rätt vara
function syReconcile(a,b){
  if(Array.isArray(a)&&Array.isArray(b)){const idk=x=>{const i=syIdOf(x);return i?i.join(':'):null;};const old=new Map();for(const x of a){const k=idk(x);if(k&&!old.has(k))old.set(k,x);}
    const out=b.map(x=>{const k=idk(x),o=k&&old.get(k);if(!o)return x;old.delete(k);return syReconcile(o,x);});a.length=0;for(const x of out)a.push(x);return a;}
  if(syObj(a)&&syObj(b)){for(const k of Object.keys(a))if(!(k in b))delete a[k];for(const k of Object.keys(b))a[k]=syReconcile(a[k],b[k]);return a;}
  return b;}

// ----- starta, ansluta och koppla från -----
function syNewKey(){return btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(24)))).replace(/\+/g,'-').replace(/\//g,'_');}
const syKeyFrom=s=>{const m=String(s||'').trim().match(/(?:#familj=|^)([A-Za-z0-9_-]{32,64})$/);return m?m[1]:'';};
const syLink=()=>location.origin+location.pathname+'#familj='+syCfg.key;
const syTimeout=(p,ms)=>Promise.race([p,new Promise((r,j)=>setTimeout(()=>j(new Error('timeout')),ms))]);
const syLocalPaths=()=>{const out=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith(LS_DB)&&SY_COLS.includes(k.slice(LS_DB.length).split('/')[0]))out.push(k.slice(LS_DB.length));}return out;};
// den här telefonen har den riktiga datan och laddar upp den
async function syCreate(){const d=syFb();if(!d)throw new Error('Firebase kunde inte laddas. Kontrollera att du har täckning och ladda om.');
  flushHome();const key=syNewKey(),tree={_klar:true,weeks:{},home:{}};
  for(const path of syLocalPaths()){const [col,id]=path.split('/');const e=syDocEnc(col,id,syLocalDoc(path));if(e)tree[col][id]=e;}
  try{await syTimeout(d.ref('familjer/'+key+'/data').set(tree),20000);}
  catch(e){throw new Error(/permission/i.test(String(e.code||e.message))?'Databasen säger nej. Lägg in reglerna i Firebase först.':'Fick inget svar från databasen. Kontrollera täckningen och försök igen.');}
  syCfg={key};syRep=tree;syPut(SY_OUT,{});if(!syPut(SY_KEY,syCfg)||!syPut(SY_TREE,syRep)){syCfg=null;localStorage.removeItem(SY_KEY);throw new Error('Webbläsarens lagring är full.');}
  const imgs=await idbRun('readonly',s=>s.getAllKeys()).catch(()=>[]);const iq={};for(const p of imgs)iq[String(p).slice(7)]='set';syPut(SY_IMG,iq);
  syConnect();syChanged();}
// en ny enhet: hämta familjens data och ersätt det som finns här
async function syJoin(key){const d=syFb();if(!d)throw new Error('Firebase kunde inte laddas. Kontrollera att du har täckning och ladda om.');
  let tree;try{tree=(await syTimeout(d.ref('familjer/'+key+'/data').once('value'),20000)).val();}catch(e){throw new Error('Fick inget svar från databasen. Kontrollera täckningen och försök igen.');}
  if(!tree||tree._klar!==true)throw new Error('Länken har ingen data. Kontrollera att du kopierade hela länken.');
  flushHome();histDrop();
  for(const p of syLocalPaths())localStorage.removeItem(LS_DB+p);
  for(const col of SY_COLS)for(const [id,t] of Object.entries(tree[col]||{})){const doc=syDocDec(col,t);if(doc)localStorage.setItem(LS_DB+col+'/'+id,JSON.stringify({...doc,at:new Date().toISOString()}));}
  localStorage.setItem(LS_DB+'init','1');
  syPut(SY_OUT,{});syPut(SY_IMG,{});syPut(SY_TREE,tree);syPut(SY_KEY,{key});syCfg=null;
  location.reload();}
function syLeave(){if(syRef){syRef.child('data').off();syRef=null;}syCfg=null;for(const k of [SY_KEY,SY_TREE,SY_OUT,SY_IMG])localStorage.removeItem(k);syRep={};syChanged();}

function syAskJoin(key){
  if(syOn()&&syCfg.key===key){toast('Den här enheten synkar redan');return;}
  const bg=sheetModal(`<h2>👨‍👩‍👧 Anslut till familjen</h2><p>Den här enheten får samma matsedel, recept, listor och högtider som resten av familjen.</p><p class="small muted">Det som redan finns på den här enheten ersätts.</p><div class="tagbtns"><button class="btn" data-close>Avbryt</button><button class="btn primary" id="syJoinGo">Anslut</button></div><div id="syJoinMsg" class="small muted"></div>`,'Anslut');
  bg.querySelector('#syJoinGo').onclick=async()=>{const b=bg.querySelector('#syJoinGo'),m=bg.querySelector('#syJoinMsg');b.disabled=true;m.textContent='Hämtar…';
    try{await syJoin(key);}catch(e){m.textContent=e.message;b.disabled=false;}};}
// rutan under Inställningar → Data och backup
function syBox(box){if(!box||(window.claude&&window.claude.use))return;
  const draw=()=>{if(!box.isConnected){if(drawn)syWatch.delete(draw);return;}drawn=true;
    if(syOn()){const n=syWaiting();
      box.innerHTML=`<div class="card" style="margin:0 0 10px"><b>👨‍👩‍👧 Familjesynk är på</b><p class="small muted" style="margin:4px 0 8px">${esc(syErr||(!syRef?'Firebase kunde inte laddas. Ändringar sparas och skickas senare.':syOnline?(n?'Skickar '+n+' ändringar…':'Allt är synkat.'):'Ingen kontakt just nu.'+(n?' '+n+' ändringar väntar.':'')))}</p><button type="button" class="btn primary" id="syCopy" style="width:100%">🔗 Kopiera familjelänken</button><input type="text" id="syLinkTx" readonly hidden style="width:100%;margin-top:8px"><button type="button" class="btn" id="syOff" style="width:100%;margin-top:8px">Sluta synka på den här enheten</button></div>`;
      box.querySelector('#syCopy').onclick=async()=>{try{await navigator.clipboard.writeText(syLink());toast('Länken är kopierad');}catch(e){const i=box.querySelector('#syLinkTx');i.hidden=false;i.value=syLink();i.select();}};
      box.querySelector('#syOff').onclick=e=>{const b=e.currentTarget;if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Tryck igen för att sluta synka';return;}syLeave();};}
    else{
      if(box.firstElementChild&&box.querySelector('#syNew'))return;
      box.innerHTML=`<div class="card" style="margin:0 0 10px"><p class="small muted" style="margin:0 0 8px">Starta bara på telefonen som har er riktiga data. Övriga enheter ansluter med länken.</p><button type="button" class="btn primary" id="syNew" style="width:100%">Starta synk härifrån</button><input type="text" id="syPaste" placeholder="Eller klistra in familjelänken" style="width:100%;margin-top:8px"><button type="button" class="btn" id="syJoinBtn" style="width:100%;margin-top:8px">Anslut med länken</button><div id="syMsg" class="small muted" style="margin-top:6px"></div></div>`;
      const msg=box.querySelector('#syMsg');
      box.querySelector('#syNew').onclick=async e=>{const b=e.currentTarget;b.disabled=true;msg.textContent='Laddar upp er data…';try{await syCreate();toast('Synken är igång');}catch(x){msg.textContent=x.message;b.disabled=false;}};
      box.querySelector('#syJoinBtn').onclick=()=>{const k=syKeyFrom(box.querySelector('#syPaste').value);if(!k){msg.textContent='Det där ser inte ut som en familjelänk.';return;}syAskJoin(k);};}};
  let drawn=false;syWatch.add(draw);draw();}
// länken öppnades: ta bort nyckeln ur adressfältet och fråga
let syPending='';
function syFromHash(){const k=location.hash.startsWith('#familj=')?syKeyFrom(location.hash):'';if(!k)return false;syPending=k;try{history.replaceState(history.state,'',location.pathname+location.search);}catch(e){}return true;}
syFromHash();
addEventListener('hashchange',()=>{if(syFromHash())synkStart();});
function synkStart(){if(!db||!db.local||(window.claude&&window.claude.use))return;
  if(syOn()&&!syRef)syConnect();
  if(syPending){const k=syPending;syPending='';syAskJoin(k);}}
addEventListener('online',()=>{if(syOn()&&!syRef&&!window.firebase)toast('Täckningen är tillbaka. Ladda om för att synka.');});
// appen ska gå att öppna utan täckning
if('serviceWorker' in navigator&&location.protocol==='https:'&&!(window.claude&&window.claude.use))addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
/* Engångsrättelser i familjens sparade data (körs när datan hämtats, en gång per enhet; gör inget om det redan är rättat) */
async function dataFix(){if(!canWrite||!homeOn||localStorage.getItem('matsedel-fix-2612'))return;
  const r=home.rec.find(x=>x.k==='rebellpasta');if(r&&!r.rv){r.rv='v';r.rvs=['v','f'];saveHome('rec');}
  for(const W of overrides.values()){if(!W.m.some(x=>/skpaghetti/i.test(x[2])))continue;
    try{await writeWeek(W.y,W.w,W.m.map(x=>{const y=x.slice();y[2]=y[2].replace(/skpaghetti/gi,s=>s[0]==='S'?'Spaghetti':'spaghetti');return y;}),W.n,W.tag,W.f);}catch(e){return;}}
  try{localStorage.setItem('matsedel-fix-2612','1');}catch(e){}}
