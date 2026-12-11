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
function tagBadge(){return '';}
function mdOf(dt){return String(dt.getUTCMonth()+1).padStart(2,'0')+'-'+String(dt.getUTCDate()).padStart(2,'0');}
const FESTIVE_RX=/plankstek|oxfil[ée]|entrec[oô]te|hummer|kräft|ryggbiff|lammrack|lammstek|lammfil[ée]|wellington|tournedos|rostbiff|ribeye|rib eye|t-bone|kalvfil[ée]|anklår|ankbröst|fondue|skaldjursplatt|pilgrimsmussl|chateaubriand|tomahawk|hjortstek|älgstek|rådjur|viltstek|i smördeg/i;
function festDayOK(d){if(d===null||d===undefined)return false;if(d===5)return true;if(!editing)return false;const D=editing.days[d];return !!(D&&D.fest)||!!festFor(editing.y,editing.w,d,getWeek(editing.y,editing.w));}
function festOK(d){const ok=festDayOK(d);return g=>ok||!FESTIVE_RX.test(g.t||'');}
function okSuggest(g){return !['rest','hos','snabb'].includes(g.k)&&g.c!=='ö'&&!NOSUGGEST.test(g.t)&&rateOf(g.key||famOf(g.t).key)!=='no';}
const exTxt=(W,d)=>W?W.m.filter(x=>x[0]===d&&x[1]==='e').map(x=>x[2]).join(' · '):'';
const exSm=(W,d)=>{const t=exTxt(W,d);return t?`<small class="ex-l">Även: ${esc(t)}</small>`:'';};
function sortM(m){return m.sort((a,b)=>a[0]-b[0]||'mlep'.indexOf(a[1])-'mlep'.indexOf(b[1]));}
function nextWeeks(n,from){const out=[];let {y,w}=from||NOW;for(let i=0;i<n;i++){out.push({y,w});if(w<weeksInYear(y))w++;else{y++;w=1;}}return out;}
let lastClk=null,lastClkT=0,ieOpen=null;document.addEventListener('click',e=>{lastClk=e.target;lastClkT=Date.now();},true);
const IE_ANCH='.hl-pc .hl-addw,.hl-pc .hl-mhd,.hl-pc .hl-it,.hl-pc .hl-cbot,.hl-pc .hl-first,.hl-card .hl-gh,.hl-card .hl-it,.hl-card .hl-addw,.wc-row,.tdaybox';
function sheet(html,label){try{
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
function sheetModal(html,label){const bg=document.createElement('div');bg.className='sheetbg';bg.remove=sheetRemove;bg.innerHTML=`<div class="sheet" role="dialog" aria-label="${esc(label||'')}">${html}</div>`;{const s=bg.firstElementChild;const f=s.firstElementChild;if(!f||f.tagName==='H2'){const x=document.createElement('button');x.type='button';x.className='sh-x';x.setAttribute('aria-label','Stäng');x.setAttribute('data-close','');x.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';s.prepend(x);s.classList.add('has-x');}}document.body.appendChild(bg);bg._layer=true;layerOpen();bg.addEventListener('click',e=>{if(e.target===bg&&bg._nc>Date.now())return;if(e.target===bg||e.target.closest('[data-close]'))bg.remove();});const TXT='input:not([type=date]):not([type=checkbox]):not([type=radio]):not([type=range]):not([type=button]),textarea';
  const chk=()=>{if(bg.isConnected&&bg.querySelector(TXT))bg.classList.add('top');};chk();setTimeout(chk,0);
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

let home={inv:[],soon:[],fest:[],shop:[],rate:[],rec:[],extra:[],hid:[],hol:[],hcat:[],lists:[],tk:[],tg:[],ai:[]};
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
  if(layers>0){const sh=[...document.querySelectorAll('.sheetbg')].filter(x=>x._layer).pop();
    if(sh){sh._popped=true;sh.remove();layers--;if(typeof sbDay!=='undefined')sbDay=null;}
    else if(editing&&editing.only===null&&editing.fromDay!=null){editing.only=editing.fromDay;editing.fromDay=null;renderEdit($('#view'));window.scrollTo(0,0);try{history.pushState({layer:1},'',location.href);}catch(x){}layers=Math.max(layers,1);return;}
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
function cleanMeal(x){if(Array.isArray(x))return [+x[0]|0,(x[1]==='l'||x[1]==='p'||x[1]==='e')?x[1]:'m',normT(String(x[2]||'')),CATS[x[3]]!==undefined?x[3]:'',(KOKN[x[4]]||x[4]==='-')?x[4]:'',typeof x[5]==='string'?x[5]:'',strArr(x[6]),strArr(x[7]),strArr(x[8]),okLink(x[9]),typeof x[10]==='string'?x[10].slice(0,300):'',cleanIU(x[11])];
  return [+x.d|0,(x.s==='l'||x.s==='p'||x.s==='e')?x.s:'m',normT(x.t),CATS[x.c]!==undefined?x.c:'',(KOKN[x.k]||x.k==='-')?x.k:'',typeof x.note==='string'?x.note:'',strArr(x.tb),strArr(x.sa),strArr(x.gr),okLink(x.ml),typeof x.mn==='string'?x.mn.slice(0,300):'',cleanIU(x.iu)];}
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
const RF_MEAL=[['middag','🍽️','Middag'],['bak','🥐','Bak & Bröd'],['sott','🍰','Sötsaker & Dessert'],['plock','🧀','Plock & Tilltugg'],['frukost','🥞','Frukost & Mellis'],['sas','🥣','Sås & Tillbehör'],['dryck','🍹','Drycker'],['ovr','📌','Övrigt']];
const RF_RV=[['k','Kyckling'],['n','Nöt'],['fl','Fläsk'],['f','Fisk & Skaldjur'],['v','Vego'],['ö','Övrigt']];
const RF_KOK=['Husmanskost','Asiatiskt','Indiskt','Italienskt','Brittiskt','Tex-Mex','Övrigt'];
const RF_EGEN=[['snabb','⚡ Snabblagat'],['lang','🍲 Långkok / Helg'],['air','Airfryer'],['sous','Sous vide / Tryckkokare'],['frys','🧊 Frysvänligt'],['jul','🎄 Julmat'],['fest','🎉 Festligt']];
const RF_TIME=['Under 30 min','30–60 min','Över 1 timme'];

const KOK_MAP={sve:'Husmanskost',japkor:'Asiatiskt',kina:'Asiatiskt',indiskt:'Indiskt',ita:'Italienskt',eng:'Brittiskt',mex:'Tex-Mex'};
const RF_X=x=>({kok:typeof x.kok==='string'?x.kok.slice(0,20):'',egen:Array.isArray(x.egen)?x.egen.filter(e=>RF_EGEN.some(z=>z[0]===e)):[],temp:typeof x.temp==='string'?x.temp.slice(0,40):'',ico:typeof x.ico==='string'?x.ico.slice(0,8):'',...(Number.isFinite(x.at)&&x.at>0?{at:Math.floor(x.at)}:{}),...(()=>{const o=x.sm&&typeof x.sm==='object'?Object.fromEntries(Object.entries(x.sm).filter(([k,v])=>k.length<200&&Number.isInteger(v)&&v>=-1&&v<200).slice(0,80)):{};return Object.keys(o).length?{sm:o}:{};})()});
function cleanHome(h){const arr=a=>Array.isArray(a)?a.filter(x=>x&&typeof x==='object'):[];const dOk=d=>typeof d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(d)?d:'';
  return {inv:arr(h.inv).filter(x=>typeof x.t==='string').map(x=>({id:String(x.id||uid()),t:x.t.slice(0,80),q:Number(x.q)>0?Number(x.q):1,u:typeof x.u==='string'?x.u.slice(0,12):'',p:typeof x.p==='string'?x.p.slice(0,14):'',loc:INV_LOC[x.loc]?x.loc:'frys',cat:(()=>{const c=INV_CAT[x.cat]&&(x.cat!=='ovr'||x.cs)?x.cat:guessInvCat(x.t);return (['kott','flask','farss','kyckling'].includes(c)||guessInvCat(x.t)==='fardig')&&!x.cs?guessInvCat(x.t):c;})(),cs:!!x.cs,d:dOk(x.d),...(Array.isArray(x.rs)&&x.rs.length?{rs:x.rs.filter(r=>r&&/^\d{4}-\d{2}-\d{2}$/.test(r.d)&&typeof r.k==='string').slice(0,10).map(r=>({d:r.d,k:r.k.slice(0,100),a:Number(r.a)>0?Number(r.a):1}))}:{})})),
    wfb:arr(h.wfb).filter(x=>+x.y>2000&&+x.w>0).map(x=>{const days={};if(x.days&&typeof x.days==='object')for(const [d,o] of Object.entries(x.days))if(+d>=0&&+d<7&&o&&typeof o==='object'){const r=['up','swap'].includes(o.r)?o.r:'';const c=typeof o.c==='string'?o.c.slice(0,300):'';if(r||c)days[+d]={r,c,u:typeof o.u==='string'?o.u.slice(0,120):''};}
      const seen={};if(x.seen&&typeof x.seen==='object')for(const [k,v] of Object.entries(x.seen))if(typeof v==='string')seen[k.slice(0,120)]=v.slice(0,30);
      return {y:+x.y,w:+x.w,days,msgs:arr(x.msgs).filter(m=>typeof m.c==='string'&&m.c.trim()).map(m=>({u:typeof m.u==='string'?m.u.slice(0,120):'',c:m.c.slice(0,600),at:typeof m.at==='string'?m.at.slice(0,30):''})).slice(-40),seen,lu:typeof x.lu==='string'?x.lu.slice(0,120):'',at:typeof x.at==='string'?x.at.slice(0,30):''};}).slice(-300),
    fb:arr(h.fb).filter(x=>typeof x.k==='string'&&typeof x.u==='string').map(x=>({id:String(x.id||uid()).slice(0,40),u:x.u.slice(0,120),y:+x.y||0,w:+x.w||0,d:+x.d||0,t:String(x.t||'').slice(0,100),k:x.k.slice(0,100),r:[0,1,2,3].includes(+x.r)?+x.r:0,c:typeof x.c==='string'?x.c.slice(0,500):'',...(x.n?{n:1}:{}),...(typeof x.v==='string'&&x.v?{v:x.v.slice(0,200)}:{}),...(Array.isArray(x.img)&&x.img.length?{img:x.img.filter(z=>typeof z==='string'&&/^[\w-]{4,40}$/.test(z)).slice(0,4)}:{}),at:typeof x.at==='string'?x.at.slice(0,30):''})).slice(-3000),
    soon:arr(h.soon).filter(x=>typeof x.t==='string').map(x=>({id:String(x.id||uid()),t:x.t.slice(0,100),c:CATS[x.c]!==undefined?x.c:'',kind:'ny',note:typeof x.note==='string'?x.note.slice(0,300):'',link:okLink(x.link),who:typeof x.who==='string'?x.who.slice(0,40):'',...(typeof x.by==='string'&&x.by?{by:x.by.slice(0,120),at:typeof x.at==='string'?x.at.slice(0,30):''}:{}),...(typeof x.ing==='string'&&x.ing?{ing:x.ing.slice(0,3000)}:{}),...(typeof x.steps==='string'&&x.steps?{steps:x.steps.slice(0,6000)}:{}),...(x.port?{port:String(x.port).slice(0,10)}:{}),...(+x.min?{min:Math.min(999,+x.min)}:{}),...(x.src==='ai'||x.src==='lib'?{src:x.src}:{}),...(typeof x.sn==='string'&&x.sn?{sn:x.sn.slice(0,40)}:{})})),
    hol:arr(h.hol).filter(x=>typeof x.id==='string').map(holClean),
    lists:arr(h.lists).filter(x=>typeof x.id==='string'&&typeof x.t==='string').map(x=>({id:x.id.slice(0,40),t:x.t.slice(0,60),...(typeof x.ic==='string'&&x.ic?{ic:x.ic.slice(0,8)}:{}),...(x.icm?{icm:1}:{}),...(x.tpl?{tpl:1}:{}),...(x.kind==='laxa'?{kind:'laxa',hw:lkHwClean(x.hw)}:{}),...(x.kind==='hand'?{kind:'hand',ev:lkEvClean(x.ev)}:{}),...(x.kind==='note'?{kind:'note',...(x.nw?{nw:1}:{}),txt:typeof x.txt==='string'?x.txt.slice(0,20000):''}:{}),items:arr(x.items).filter(i=>typeof i.t==='string').map(i=>i.hd?{id:String(i.id||uid()).slice(0,40),t:i.t.slice(0,80),hd:1}:typeof i.ln==='string'?{id:String(i.id||uid()).slice(0,40),t:'',ln:i.ln.slice(0,40),...(i.done?{done:true}:{})}:{id:String(i.id||uid()).slice(0,40),t:i.t.slice(0,120),done:!!i.done,note:typeof i.note==='string'?i.note.slice(0,200):'',...(typeof i.dd==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(i.dd)?{dd:i.dd}:{}),...(typeof i.dn==='string'?{dn:i.dn.slice(0,10)}:{})})}) ),
    hid:arr(h.hid).filter(x=>typeof x.t==='string').map(x=>({t:hidNorm(x.t).slice(0,100)})),
    tk:(Array.isArray(h.tk)?h.tk:[]).filter(x=>typeof x==='string'&&x.length<120).slice(-3000),
    tg:(Array.isArray(h.tg)?h.tg:[]).filter(x=>typeof x==='string'&&/^(jul|fest|al|im|rn):/.test(x)&&x.length<200).slice(-3000),
    ai:arr(h.ai).filter(x=>x.k==='mode'||x.k==='fb').map(x=>x.k==='mode'?{id:String(x.id||uid()).slice(0,40),k:'mode',n:String(x.n||'').slice(0,24),d:String(x.d||'').slice(0,120)}:{id:String(x.id||uid()).slice(0,40),k:'fb',u:String(x.u||'').slice(0,120),at:String(x.at||'').slice(0,30),r:String(x.r||'').slice(0,40),t:String(x.t||'').slice(0,100),s:String(x.s||'').slice(0,8),m:String(x.m||'').slice(0,200),n:String(x.n||'').slice(0,200),i:String(x.i||'').slice(0,40)}).filter(x=>x.k==='fb'||x.n).slice(-600),
    hcat:arr(h.hcat).filter(x=>typeof x.t==='string'&&typeof x.c==='string').map(x=>({t:hidNorm(x.t).slice(0,100),c:x.c.slice(0,8),...(x.d?{d:String(x.d).slice(0,100)}:{}),...(x.u?{u:1}:{}),...(x.h?{h:1}:{})})),
    fest:arr(h.fest).filter(x=>typeof x.md==='string'&&typeof x.ic==='string').map(x=>({md:x.md,ic:x.ic,t:typeof x.t==='string'?x.t:'',from:+x.from||0})),
    shop:arr(h.shop).filter(x=>typeof x.t==='string').map(x=>({id:String(x.id||uid()),t:x.t.slice(0,80),q:Number(x.q)>0?Number(x.q):1,u:typeof x.u==='string'?x.u.slice(0,12):'',done:!!x.done})),
    rate:dedupK(arr(h.rate).filter(x=>typeof x.k==='string'&&(RATE[x.r]||KID[x.kid]||(x.c&&CATS[x.c])||rateVars(x).vars)).map(x=>({k:String(aliasKey(x.k)||famOf(String(x.t)).key).slice(0,80),t:String(x.t||x.k).slice(0,100),r:RATE[x.r]?x.r:'',kid:KID[x.kid]?x.kid:'',...(x.c&&CATS[x.c]&&x.c!==''?{c:x.c}:{}),...rateVars(x)}))),
    rec:arr(h.rec).filter(x=>x&&(typeof x.k==='string'||(typeof x.t==='string'&&x.t.trim()))).map(x=>(x&&x.t==='Vanlig köttfärssås'&&x.k==='vanligköttfärssås'?{...x,k:'spaghetti och köttfärssås',vr:true}:x)).map(x=>({k:(typeof x.k==='string'&&x.k?x.k:famOf(x.t).key).slice(0,80),...(x.vr&&typeof x.k==='string'&&x.k?{vr:true}:{}),t:String(x.t||'').slice(0,100),link:typeof x.link==='string'&&/^https?:\/\//i.test(x.link)?x.link.slice(0,400):'',book:typeof x.book==='string'?x.book.slice(0,120):'',note:typeof x.note==='string'?x.note.slice(0,1500):'',tags:Array.isArray(x.tags)?x.tags.filter(t=>REC_TAGS.some(z=>z[0]===t)):[],img:Array.isArray(x.img)?x.img.filter(i=>typeof i==='string'&&/^[\w-]{4,40}$/.test(i)).slice(0,6):[],ing:typeof x.ing==='string'?x.ing.slice(0,3000):'',steps:typeof x.steps==='string'?x.steps.slice(0,5000):'',port:typeof x.port==='string'?x.port.slice(0,10):'',time:typeof x.time==='string'?x.time.slice(0,30):'',...RF_X(x),meal:RF_MEAL.some(z=>z[0]===x.meal)?x.meal:'',rv:RF_RV.some(z=>z[0]===x.rv)?x.rv:'',...(()=>{const l=[...new Set(rvsOf(x))].filter(v=>RF_RV.some(z=>z[0]===v));return l.length>1&&l[0]===x.rv?{rvs:l}:{};})(),own:!!x.own,...(x.noart?{noart:true}:{}),...(Number.isFinite(x.mt)&&x.mt>0?{mt:Math.floor(x.mt)}:{}),...(typeof x.fromExtra==='string'&&x.fromExtra?{fromExtra:x.fromExtra.slice(0,40)}:{}),...(typeof x.kort==='string'&&x.kort.trim()?{kort:x.kort.slice(0,3000)}:{}),...(Array.isArray(x.with)&&x.with.length?{with:x.with.filter(z=>typeof z==='string'&&/^[kx]:/.test(z)).slice(0,10).map(z=>z.slice(0,90))}:{}),...(Array.isArray(x.wo)&&x.wo.length?{wo:x.wo.filter(z=>typeof z==='string'&&/^[kx]:/.test(z)).slice(0,30).map(z=>z.slice(0,90))}:{})})),
    extra:arr(h.extra).filter(x=>typeof x.t==='string'&&typeof x.id==='string').map(x=>({id:x.id.slice(0,40),t:x.t.slice(0,100),cat:EXTRA_CATS.some(z=>z[0]===x.cat)?x.cat:'ovr',fav:!!x.fav,link:okLink(x.link),book:typeof x.book==='string'?x.book.slice(0,120):'',note:typeof x.note==='string'?x.note.slice(0,1500):'',ing:typeof x.ing==='string'?x.ing.slice(0,3000):'',steps:typeof x.steps==='string'?x.steps.slice(0,5000):'',port:typeof x.port==='string'?x.port.slice(0,10):'',time:typeof x.time==='string'?x.time.slice(0,30):'',img:Array.isArray(x.img)?x.img.filter(i=>typeof i==='string'&&/^[\w-]{4,40}$/.test(i)).slice(0,6):[],...RF_X(x)}))};}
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
  const it=i=>{const o={id:S(i.id,40)||uid(),t:S(i.t,100),done:!!i.done,who:S(i.who,30),link:okLink(i.link)};if(D(i.due))o.due=i.due;if(i.st>0&&i.st<=2)o.st=i.st|0;if(i.sv)o.sv=true;if(i.src)o.src=S(i.src,40);if(i.note)o.note=S(i.note,300);return o;};
  return {id:S(x.id,40),t:S(x.t,60),ic:S(x.ic,8)||'🎄',y:+x.y||new Date().getFullYear(),...(x.noLucia?{noLucia:true}:{}),...(x.uppes?{uppes:true}:{}),...(Array.isArray(x.skip)&&x.skip.length?{skip:x.skip.filter(z=>typeof z==='string').map(z=>z.slice(0,60)).slice(-200)}:{}),...(Array.isArray(x.del)&&x.del.length?{del:x.del.filter(z=>typeof z==='string').map(z=>z.slice(0,40)).slice(-200)}:{}),...(x.noGift?{noGift:true}:{}),...(x.stm?{stm:true}:{}),...(x.act?{act:true}:{}),...(x.pf?{pf:true}:{}),...(Array.isArray(x.ph)&&x.ph.length?{ph:x.ph.filter(z=>typeof z==='string'&&/^[\w-]{4,40}$/.test(z)).slice(0,40)}:{}),...(D(x.dt)?{dt:D(x.dt)}:{}),...(x.bd&&typeof x.bd==='object'&&D(x.bd.b)?{bd:{n:S(x.bd.n,40),b:D(x.bd.b),...(/^bd[1-4]$/.test(x.bd.im||'')?{im:x.bd.im}:{})}}:{}),...(S(x.who,40)?{who:S(x.who,40)}:{}),...(x.tabs&&typeof x.tabs==='object'?{tabs:{f:x.tabs.f!==false,g:!!x.tabs.g}}:{}),...(Array.isArray(x.gifts)?{gifts:A(x.gifts).map(p=>({id:S(p.id,40)||uid(),n:S(p.n,40),items:A(p.items).map(i=>({id:S(i.id,40)||uid(),t:S(i.t,80),...(+i.pr>0?{pr:Math.min(+i.pr|0,9999999)}:{}),...(i.note?{note:S(i.note,80)}:{}),...(i.st>0&&i.st<=2?{st:i.st|0}:{})}))}))}:{}),...(Array.isArray(x.theme)?{theme:A(x.theme).map(i=>({id:S(i.id,40)||uid(),t:S(i.t,120),...(+i.pr>0?{pr:Math.min(+i.pr|0,9999999)}:{}),...(i.note?{note:S(i.note,80)}:{}),...(i.st>0&&i.st<=2?{st:i.st|0}:{})}))}:{}),...(Array.isArray(x.chk)?{chk:A(x.chk).map(b=>({id:S(b.id,40)||uid(),t:S(b.t,60),off:Math.max(0,Math.min(365,+b.off|0)),items:A(b.items).map(i=>({id:S(i.id,40)||uid(),t:S(i.t,100),done:!!i.done}))}))}:{}),meals:A(x.meals).map(m=>({id:S(m.id,40)||uid(),t:S(m.t,60),d:D(m.d),...(A(m.plan).length?{plan:A(m.plan).map(q=>({id:S(q.id,40)||uid(),tm:/^\d{2}:\d{2}$/.test(q.tm)?q.tm:'',t:S(q.t,100)}))}:{}),...(m.ord?{ord:1}:{}),groups:A(m.groups).map(g=>({id:S(g.id,40)||uid(),t:S(g.t,40),...(['m','b','g','a'].includes(g.k)?{k:g.k}:{}),items:A(g.items).map(it)}))})),prep:A(x.prep).map(d=>({id:S(d.id,40)||uid(),d:D(d.d),items:A(d.items).map(it)})),shop:A(x.shop).map(i=>({id:S(i.id,40)||uid(),t:S(i.t,80),loc:['skafferi','kyl','frys','frukt','mejeri','kott','ovr'].includes(i.loc)?i.loc:'kyl',done:!!i.done,...(i.occ?{occ:S(i.occ,40)}:{}),...(i.q?{q:S(i.q,30)}:{})}))};}
const homeGen={};
async function homeWrite(part){clearTimeout(homeTimers[part]);homeTimers[part]=0;const g=homeGen[part];
  try{const at=new Date().toISOString();homeAt[part]=at;await db.doc('home/'+part).set({items:home[part],at});}catch(e){toast(errMsg(e));if(e&&e.code==='invalid_argument')canWrite=false;}finally{if(homeGen[part]===g&&!homeTimers[part])homeDirty[part]=false;}}
function saveHome(part,now){if(part==='extra')return;rkVer++;if(part==='hol')cache=null;if(part==='inv')invIdx=null;mirror();if(!db||!canWrite)return;homeDirty[part]=true;homeGen[part]=(homeGen[part]||0)+1;clearTimeout(homeTimers[part]);
  if(now){homeWrite(part);return;}homeTimers[part]=setTimeout(()=>homeWrite(part),450);}
function flushHome(){for(const p in homeTimers)if(homeTimers[p])homeWrite(p);}
addEventListener('pagehide',flushHome);addEventListener('hashchange',flushHome);addEventListener('popstate',flushHome);document.addEventListener('visibilitychange',()=>{if(document.hidden)flushHome();});
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,6);}
