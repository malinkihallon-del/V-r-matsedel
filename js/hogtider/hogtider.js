/* Högtider */
// ===== Högtider =====
const HM=['jan','feb','mar','apr','maj','jun','jul','aug','sep','okt','nov','dec'];
const isoNow=()=>isoDay();
const isoDiff=(a,b)=>Math.round((Date.UTC(...a.split('-').map((x,i)=>i===1?x-1:+x))-Date.UTC(...b.split('-').map((x,i)=>i===1?x-1:+x)))/864e5);
const fmtDay=iso=>{if(!iso)return 'Att göra';const [y,m,d]=iso.split('-').map(Number);return d+' '+HM[m-1];};
const leftTxt=iso=>{if(!iso)return '';const n=isoDiff(iso,isoNow());return n===0?'idag':n===1?'i morgon':n===-1?'igår':n>1?n+' dagar kvar':(-n)+' dagar sedan';};
const holById=id=>home.hol.find(h=>h.id===id)||null;
let holLast=null,holUndoAt=0;const holUndo=[];
const holSave=quiet=>{const cur=JSON.stringify(home.hol);if(holLast&&holLast!==cur){holUndo.push(holLast);if(holUndo.length>30)holUndo.shift();if(quiet!==true)holUndoAt=Date.now();}holLast=cur;saveHome('hol');};
function holDoUndo(v){const prev=holUndo.pop();if(!prev)return;home.hol=JSON.parse(prev);holLast=prev;holUndoAt=0;saveHome('hol');toast('Ångrat');keepScroll(()=>renderHogtid(v));}

const HOL_ING=[
 [/janss/,['Potatis','Gul lök','Ansjovis','Grädde','Ströbröd','Smör']],
 [/gravad lax|gravlax|gravlax/,['Lax (filé med skinn)','Salt','Socker','Dill','Vitpeppar','Senap','Honung','Vit vinäger','Rapsolja']],
 [/hovmästar/,['Senap','Honung','Dill','Vit vinäger','Rapsolja']],
 [/sill/,['Inlagd sill','Rödlök','Gräddfil','Gräslök','Dill','Potatis']],
 [/julskink|skinka/,['Julskinka','Senap','Ströbröd','Ägg','Farinsocker']],
 [/köttbull/,['Köttfärs','Ägg','Ströbröd','Grädde','Gul lök','Smör']],
 [/prinskorv/,['Prinskorv','Senap']],
 [/rödbet/,['Rödbetor','Äpple','Gräddfil','Majonnäs','Vitlök']],
 [/ägghalv|deviled/,['Ägg','Majonnäs','Senap','Röd kaviar','Dill']],
 [/revben/,['Revbensspjäll','Honung','Soja','Vitlök','Äppelcider','Chili']],
 [/rödkål/,['Rödkål','Äpple','Vinäger','Farinsocker','Smör','Kryddnejlika']],
 [/långkål/,['Grönkål','Grädde','Muskot','Smör','Lök']],
 [/grönkål|kale/,['Grönkål','Äpple','Citron','Olivolja','Parmesan']],
 [/brysselkål|sprouts/,['Brysselkål','Bacon','Smör','Äpple','Pecannötter']],
 [/kalkon|turkey/,['Kalkon','Smör','Timjan','Citron','Salt','Lagerblad','Svartpeppar','Socker']],
 [/roast potato|rostad potatis|duck fat/,['Potatis','Gåsfett eller olja','Rosmarin','Salt','Vitlök']],
 [/yorkshire/,['Vetemjöl','Ägg','Mjölk','Rapsolja','Salt']],
 [/stuffing/,['Salsiccia eller korvbröd','Lök','Ströbröd','Salvia','Ägg','Bacon']],
 [/pigs in blanket/,['Cocktailkorv','Bacon']],
 [/gravy/,['Köttbuljong','Vetemjöl','Smör','Soja','Lök']],
 [/cranberry|tranbärs/,['Tranbär','Socker','Apelsin']],
 [/parsnip|palsternack|morötter|carrots/,['Palsternacka','Morötter','Honung','Smör','Timjan']],
 [/sticky toffee/,['Dadlar','Farinsocker','Smör','Ägg','Vetemjöl','Grädde','Vaniljglass']],
 [/risalamande|ris a la malta/,['Risgrynsgröt','Mandel','Vispgrädde','Vaniljsocker','Körsbärssås']],
 [/ostkaka/,['Keso','Mandel','Ägg','Grädde','Sylt']],
 [/saffran|lussebull/,['Saffran','Vetemjöl','Smör','Mjölk','Jäst','Russin']],
 [/pepparkak/,['Vetemjöl','Smör','Sirap','Farinsocker','Pepparkakskrydda']],
 [/tryffel|fudge|knäck/,['Mörk choklad','Grädde','Smör','Kakao','Socker']],
 [/kokt potatis|potatis$/,['Potatis','Dill','Smör']],
 [/vörtbröd|kavring/,['Vörtbröd','Ost','Smör']],
 [/lamm|lamb/,['Lammstek','Vitlök','Rosmarin','Citron','Rödvin']],
 [/tzatziki/,['Grekisk yoghurt','Gurka','Vitlök','Olivolja','Citron']],
 [/mint sauce/,['Mynta','Vinäger','Socker']],
 [/laxpaj|västerbottenpaj|paj/,['Smördeg eller pajdeg','Ägg','Grädde','Ost','Lax']],
 [/skagen/,['Räkor','Majonnäs','Crème fraiche','Dill','Citron','Röd kaviar']],
 [/pavlova/,['Äggvitor','Socker','Vispgrädde','Bär','Majsstärkelse']],
 [/cheesecake/,['Philadelphia','Digestivekex','Smör','Ägg','Räkor']],
 [/bunny buns|bullar|bröd/,['Vetemjöl','Jäst','Mjölk','Smör','Socker']],
 [/glögg/,['Glögg','Mandel','Russin','Pepparkakor']],
 [/rostbiff|roast beef/,['Rostbiff','Senap','Smör','Timjan','Rödvin']],
 [/gratäng/,['Potatis','Grädde','Vitlök','Ost','Smör']],
 [/köttfärssås|bolognese/,['Köttfärs','Krossade tomater','Gul lök','Vitlök','Morot','Spaghetti']],
 [/kycklinggryta/,['Kycklinglårfilé','Grädde','Vitlök','Soltorkade tomater','Gul lök']],
 [/carbonara/,['Spaghetti','Bacon','Ägg','Parmesan','Svartpeppar']],
 [/charkbr|ostbr|butterboard|ostar/,['Ostar','Charkuterier','Kex','Druvor','Fikonmarmelad']],
 [/baguett|kex/,['Baguetter','Kex']]
];
function guessLoc(t){const s=String(t).toLowerCase();
 if(/ärtor|bär\b|glass|smördeg|pommes|fryst|frysta|majskolv/.test(s))return 'frys';
 if(/pasta|spaghetti|ris\b|risgryn|mjöl|socker|salt\b|krydd|buljong|konserv|krossade|olja|olivolja|vinäger|ströbröd|mannagryn|kavring|vörtbröd|ansjovis|kex|nötter|mandel|pecan|choklad|kakao|sylt|marmelad|senap|soja|honung|sirap|saffran|jäst|russin|dadlar|pepparkaks|vanilj|farinsocker|vaniljsocker|glögg|kryddnejlika|muskot|lagerblad|peppar|timjan|rosmarin|salvia|chili|tranbär|majsstärkelse|digestive|kanel|kardemumma|ingefära|bakpulver|natron|florsocker|havregryn|kokos|vetemjöl|rågmjöl|potatismjöl|strössel|oregano|paprikapulver|curry|kummin|mandelmassa|glasyr|kaffe|\bte\b|must\b|läsk|juice|saft/.test(s))return 'skafferi';
 if(/kyckling|kött|fläsk|skinka|bacon|korv|lax|fisk|sill|räk|torsk|färs|biff|entrecote|kalkon|anka|lamm|oxfilé|karré|revben|tonfisk|musslor|kräft|kaviar|\brom\b|löjrom|gravad|rökt|leverpastej|ostron|hummer|krabb|köttbull|filé/.test(s))return 'kott';
 if(/sallad|gurka|tomat|lök|potatis|morot|kål|broccoli|blomkål|paprika|citron|lime|apelsin|clementin|äpple|päron|banan|druv|jordgubb|hallon|blåbär|svamp|champinjon|dill|persilja|gräslök|basilika|koriander|rödbet|selleri|purjo|squash|aubergine|spenat|ruccola|avokado|mango|ananas|granatäpple|fänkål|rädisa|majs|pumpa|grönsak|frukt|ört/.test(s))return 'frukt';
 if(/mjölk|grädde|smör|\bost|ost\b|ostar|ägg|\bfil\b|filmjölk|yoghurt|kvarg|crème|creme|fraiche|margarin|mascarpone|färskost|parmesan|mozzarella|feta|cheddar|brie|gouda|tofu|hummus|kefir/.test(s))return 'mejeri';
 return 'ovr';}
const HOL_LOC=[['frukt','🥬','Frukt och grönt'],['mejeri','🥛','Mejeri och kyl'],['kott','🥩','Kött och fisk'],['skafferi','🥫','Skafferi'],['frys','🧊','Frys'],['ovr','🛍️','Övrigt']];
const holCatOf=i=>HOL_LOC.some(l=>l[0]===i.loc)?i.loc:guessLoc(i.t);
function holStats(h){let t=0,d=0;for(const m of h.meals)for(const g of m.groups)for(const i of g.items){if(g.k==='a')continue;t++;if(g.k==='g'?i.done:(i.st||0)>=2)d++;}return {t,d};}
function holFind(h,id){for(const m of h.meals)for(const g of m.groups){const k=g.items.findIndex(i=>i.id===id);if(k>=0)return {arr:g.items,k,it:g.items[k],kind:'g'};}
 for(const d of h.prep){const k=d.items.findIndex(i=>i.id===id);if(k>=0)return {arr:d.items,k,it:d.items[k],kind:'p'};}
 const k=h.shop.findIndex(i=>i.id===id);if(k>=0)return {arr:h.shop,k,it:h.shop[k],kind:'s'};return null;}
function holZone(h,dz){const t=dz[0],id=dz.slice(2);if(t==='g'){for(const m of h.meals)for(const g of m.groups)if(g.id===id)return g.items;}
 if(t==='p'){const d=h.prep.find(x=>x.id===id);return d?d.items:null;}return null;}
function holMove(h,iid,dz,beforeId){const f=holFind(h,iid);if(!f)return;const it=f.it;
 if(dz[0]==='s'){it.loc=dz.slice(2);f.arr.splice(f.k,1);let k=beforeId?h.shop.findIndex(x=>x.id===beforeId):-1;if(k<0)h.shop.push(it);else h.shop.splice(k,0,it);return;}
 const z=holZone(h,dz);if(!z)return;f.arr.splice(f.k,1);let k=beforeId?z.findIndex(x=>x.id===beforeId):-1;if(k<0)z.push(it);else z.splice(k,0,it);}
function dragHint(txt){const d=document.createElement('div');d.className='draghint';d.textContent=txt;document.body.appendChild(d);return ()=>d.remove();}
function longPress(e,ms,begin){let last=e;const x0=e.clientX,y0=e.clientY;
  const mvp=ev=>{last=ev;if(Math.hypot(ev.clientX-x0,ev.clientY-y0)>9)cancel();};
  const cancel=()=>{clearTimeout(tm);window.removeEventListener('pointermove',mvp);window.removeEventListener('pointerup',cancel);window.removeEventListener('pointercancel',cancel);};
  const tm=setTimeout(()=>{cancel();try{navigator.vibrate&&navigator.vibrate(12);}catch(x){}begin(last);},ms);
  window.addEventListener('pointermove',mvp);window.addEventListener('pointerup',cancel);window.addEventListener('pointercancel',cancel);}
function dragGuard(root){if(root._dg)return;root._dg=true;root.addEventListener('click',e=>{if(Date.now()-(root._dragEnd||0)<450){e.stopPropagation();e.preventDefault();}},true);}
const noTouchScroll=ev=>{if(ev.cancelable)ev.preventDefault();};
function holGrpDrag(root,onDrop){if(root._hg)return;root._hg=true;
 root.addEventListener('pointerdown',e=>{if(e.button>0)return;const hd=e.target.closest('.hl-mhd');if(!hd||!root.contains(hd)||e.target.closest('[data-hgdel]'))return;const it=hd.closest('.hl-mpg');if(!it||!it.closest('.hl-pc.moving'))return;
  longPress(e,330,e=>{const par=it.parentElement;const r=it.getBoundingClientRect();const sy0=e.clientY;const gh=it.cloneNode(true);gh.classList.add('hl-ghost');gh.style.width=r.width+'px';gh.style.left=r.left+'px';gh.style.top=r.top+'px';document.body.appendChild(gh);it.classList.add('hl-drag');const oy=e.clientY-r.top;let moved=false;
  document.addEventListener('touchmove',noTouchScroll,{passive:false});
  const mv=ev=>{if(Math.abs(ev.clientY-sy0)>8)moved=true;gh.style.top=(ev.clientY-oy)+'px';let bf=null;for(const c of par.querySelectorAll(':scope > .hl-mpg:not(.hl-drag)')){const b=c.getBoundingClientRect();if(ev.clientY<b.top+b.height/2){bf=c;break;}}
   if(bf)par.insertBefore(it,bf);else{const last=[...par.querySelectorAll(':scope > .hl-mpg:not(.hl-drag)')].pop();if(last)last.after(it);}
   if(ev.clientY<90)window.scrollBy(0,-14);else if(ev.clientY>innerHeight-90)window.scrollBy(0,14);};
  const up=()=>{window.removeEventListener('pointermove',mv);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);document.removeEventListener('touchmove',noTouchScroll,{passive:false});gh.remove();it.classList.remove('hl-drag');root._dragEnd=Date.now();
   if(moved)onDrop([...par.querySelectorAll(':scope > .hl-mpg')].map(x=>x.dataset.gid));};
  window.addEventListener('pointermove',mv);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);});});}
function holDrag(root,onDrop){if(root._hd)return;root._hd=true;dragGuard(root);
 root.addEventListener('pointerdown',e=>{if(e.button>0)return;const it=e.target.closest('.hl-it');if(!it||it.classList.contains('ro')||!it.closest('.hl-dz')||!root.contains(it))return;
  const fromHandle=!!e.target.closest('.hl-h');if(it.classList.contains('mv')&&!fromHandle)return;if(!fromHandle&&e.target.closest('button,a,input,textarea,select,label'))return;
  const begin=e=>{
  const r=it.getBoundingClientRect();const sy0=e.clientY;let moved=false;const gh=it.cloneNode(true);gh.classList.add('hl-ghost');gh.style.width=r.width+'px';gh.style.left=r.left+'px';gh.style.top=r.top+'px';document.body.appendChild(gh);it.classList.add('hl-drag');const oy=e.clientY-r.top;const unHint=dragHint('Dra för att flytta · släpp för att ändra');
  document.addEventListener('touchmove',noTouchScroll,{passive:false});
  const mv=ev=>{if(Math.abs(ev.clientY-sy0)>8)moved=true;gh.style.top=(ev.clientY-oy)+'px';gh.style.display='none';const el=document.elementFromPoint(ev.clientX,ev.clientY);gh.style.display='';const dz=el&&el.closest&&el.closest('.hl-dz');
   root.querySelectorAll('.hl-dz.over').forEach(z=>z.classList.remove('over'));
   if(dz&&root.contains(dz)){dz.classList.add('over');let bf=null;for(const c of dz.querySelectorAll('.hl-it:not(.hl-drag)')){const b=c.getBoundingClientRect();if(ev.clientY<b.top+b.height/2){bf=c;break;}}
    if(bf)dz.insertBefore(it,bf);else{const ad=dz.querySelector(':scope > .hl-add');if(ad)dz.insertBefore(it,ad);else dz.appendChild(it);}}
   if(ev.clientY<90)window.scrollBy(0,-14);else if(ev.clientY>innerHeight-90)window.scrollBy(0,14);};
  const up=()=>{window.removeEventListener('pointermove',mv);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);document.removeEventListener('touchmove',noTouchScroll,{passive:false});unHint();gh.remove();it.classList.remove('hl-drag');root.querySelectorAll('.hl-dz.over').forEach(z=>z.classList.remove('over'));root._dragEnd=Date.now();
   if(!moved&&root._holEdit){root._holEdit(it.dataset.iid,it);return;}
   const dz=it.closest('.hl-dz');if(dz){const nx=it.nextElementSibling;onDrop(it.dataset.iid,dz.dataset.dz,nx&&nx.classList.contains('hl-it')?nx.dataset.iid:null);}};
  window.addEventListener('pointermove',mv);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);};
  if(fromHandle||it.classList.contains('mv')){e.preventDefault();begin(e);return;}
  if(root._holEdit)longPress(e,450,()=>{it.classList.add('hl-held');const up=()=>{window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);it.classList.remove('hl-held');root._dragEnd=Date.now();root._holEdit(it.dataset.iid,it);};window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);});else longPress(e,380,begin);});}
const holRow=(i,o)=>o&&o.ro?`<div class="hl-it ro" data-iid="${i.id}"><span class="hl-t" data-hed="${i.id}">${esc(i.t)}</span>${i.who?`<span class="hl-who">${esc(i.who)}</span>`:''}${i.link?`<a class="hl-lk" href="${esc(i.link)}" target="_blank" rel="noopener">🔗</a>`:''}</div>`:`<div class="hl-it${i.done?' d':''}" data-iid="${i.id}"><button type="button" class="hl-h" aria-label="Flytta">⋮⋮</button><button type="button" class="hl-b${i.done?' on':''}" data-hck="${i.id}" aria-label="Bocka av">${i.done?'✓':''}</button><span class="hl-t" data-hed="${i.id}">${esc(i.t)}</span>${i.who?`<span class="hl-who">${esc(i.who)}</span>`:''}${i.link?`<a class="hl-lk" href="${esc(i.link)}" target="_blank" rel="noopener">🔗</a>`:''}${o&&o.due&&i.due?`<span class="hl-due">${fmtDay(i.due)}</span>`:''}${o&&o.rec&&i.rec?holPlRc(i.rec):''}${o&&o.cart?`<button type="button" class="hl-cart" data-hcart="${i.id}" aria-label="Lägg i inköp">🛒</button>`:''}</div>`;

const holDates=h=>[...h.meals.map(m=>m.d),...(h.prep||[]).map(d=>d.d),...h.meals.flatMap(m=>m.groups.flatMap(g=>g.items.map(i=>i.due)))].filter(Boolean).sort();
function holPast(h){const D=holDates(h);return D.length?D[D.length-1]<isoNow():h.y<today.getFullYear();}
const HOL_CATS={'🎄':'Jul','🐣':'Påsk','🍂':'Thanksgiving','🎆':'Nyår'};
const holCatKey=h=>h.ic==='🎂'&&h.who?'🎂'+h.who:(h.ic||'🍽️');
const holCatName=(h,L)=>(h.ic==='🎂'&&h.bd&&h.bd.n?h.bd.n:'')||HOL_CATS[h.ic]||(L&&L[0]?L[0].t.replace(/\s*\d{4}\s*$/,''):'Övrigt');
const holLeap=y=>(y%4===0&&y%100!==0)||y%400===0;
function holBdOn(b,y){let md=b.slice(5);if(md==='02-29'&&!holLeap(y))md='02-28';return y+'-'+md;}
function holNextBd(b){const t=isoNow();let y=+t.slice(0,4);let c=holBdOn(b,y);if(c<t)c=holBdOn(b,y+1);return c;}
const holBdAge=(b,d)=>+d.slice(0,4)-+b.slice(0,4);
function holNextDate(L){const bx=L.find(x=>x.bd&&x.bd.b);if(bx)return holNextBd(bx.bd.b);const t=isoNow();const D=L.flatMap(x=>holDates(x)).filter(Boolean).sort();if(!D.length)return '';const up=D.filter(d=>d>=t);if(up.length)return up[0];const md=D[0].slice(4);const y=today.getFullYear();return (y+md>=t?y:y+1)+md;}
function holToday(h){const t=isoNow();const out=[];for(const m of h.meals)for(const g of m.groups)if(g.k==='g')for(const i of g.items)if(i.due&&i.due<=t&&(!i.done||i.due===t))out.push({i,d:{d:i.due}});return out;}

// Att göra: en enda hopfälld rad överst (ersätter Idag att göra och kortet under menyn). Utfälld visar den Idag (även försenat) och Senare.
// Avbockat döljs (syns i Planering). Raden börjar alltid hopfälld när man kommer till sidan och syns inte när inget finns kvar att göra.
let holTdOpen=false;addEventListener('hashchange',()=>{holTdOpen=false;});
function holTodayHTML(h,done){if(done)return '';const t=isoNow();const td=holToday(h);const left=td.filter(x=>!x.i.done),dn=td.length-left.length;
  const later=[];for(const m of h.meals)for(const g of m.groups)if(g.k==='g')for(const i of g.items)if(!i.done&&(i.due?i.due>t:!(m.d&&m.d<t)))later.push(i);
  if(!left.length&&!later.length)return '';
  const rows=L=>`<div class="hl-list">${L.map(i=>holRow(i,{rec:1,due:i.due&&i.due!==t})).join('')}</div>`;
  const sum=left.length?`${left.length} kvar idag`:dn?'✓ Idag är allt klart':`Inget idag · ${later.length} senare`;
  return `<details class="nx hl-tdd"${holTdOpen?' open':''}><summary><span><b>Att göra</b> · ${sum}</span></summary>${left.length?`<div class="hl-tdl">Idag</div>${rows(holByDue(left.map(x=>x.i)))}`:''}${later.length?`<div class="hl-tdl">Senare</div>${rows(holByDue(later))}`:''}${dn?`<div class="hl-tdn">${dn} avbockad${dn===1?'':'e'} idag · syns i Planering</div>`:''}<div class="hl-tda">${canWrite?'<button type="button" class="hl-tdadd" data-plnew>+ Lägg till uppgift</button>':'<span></span>'}<button type="button" class="hl-tdpl" data-hview="plan">Planering ›</button></div></details>`;}

function holHeads(name,ic){const n=String(name||'').toLowerCase();
  if(ic==='🎂'||/kalas|födelsedag/.test(n))return [['Mat','m'],['Tårta & bakverk','b'],['Dryck','m'],['Aktiviteter','a'],['Att göra','g']];
  if(/uppesittar/.test(n))return [['Plock & chark','m'],['Snacks & gott','m'],['Dryck','m'],['Att göra','g']];
  if(/nyår/.test(n))return [['Förrätt','m'],['Varmrätt','m'],['Efterrätt','b'],['Snacks & dryck','m'],['Att göra','g']];
  if(/advent|lucia/.test(n))return [['Mat','m'],['Fika & bak','b'],['Dryck','m'],['Aktiviteter','a'],['Att göra','g']];
  if(ic==='🎄')return [['Kallt','m'],['Varmt','m'],['Plock','m'],['Sötsaker','b'],['Aktiviteter','a'],['Att göra','g']];
  if(ic==='🐣')return [['Kallt','m'],['Varmt','m'],['Efterrätt','b'],['Godis & bak','b'],['Att göra','g']];
  if(/midsommar/.test(n))return [['Sill & kallt','m'],['Varmt','m'],['Efterrätt','b'],['Att göra','g']];
  return [['Förrätt','m'],['Varmrätt','m'],['Efterrätt','b'],['Att göra','g']];}
const holMkGroups=(name,ic)=>name?holHeads(name,ic).map(([t,k])=>({id:uid(),t,k,items:[]})):[{id:uid(),t:'Mat',k:'m',items:[]},{id:uid(),t:'Bak & fika',k:'b',items:[]},{id:uid(),t:'Att göra',k:'g',items:[]}];
const HOL_HEADS=[['Kallt','m'],['Varmt','m'],['Förrätt','m'],['Varmrätt','m'],['Plock','m'],['Plock & chark','m'],['Snacks & gott','m'],['Såser','m'],['Tillbehör','m'],['Grönsaker & sallader','m'],['Dryck','m'],['Efterrätt','b'],['Sötsaker','b'],['Fika & bak','b'],['Godis','b'],['Aktiviteter','a'],['Att göra','g']];
const holIsDef=m=>m.groups.length===3&&m.groups.every(g=>!g.items.length)&&m.groups.map(g=>g.t).join('|')==='Mat|Bak & fika|Att göra';

function holKGroup(m,k){let g=m.groups.find(x=>x.k===k);if(!g){g={id:uid(),t:{m:'Mat',b:'Bak & fika',g:'Att göra',a:'Aktiviteter'}[k],k,items:[]};m.groups.push(g);}return g;}
const holBase=h=>h.t.replace(/\s*\d{4}\s*$/,'');
function holOccKey(t){let k=String(t||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]/g,'');
  if(/^upp?e?sitt/.test(k))return 'uppsittar';if(/^(1|forsta|1a)(a|e)?advent|^advent1/.test(k))return 'adv1';if(/^(2|andra|2a)(a|e)?advent|^advent2/.test(k))return 'adv2';if(/^(3|tredje|3e|3a)(a|e)?advent|^advent3/.test(k))return 'adv3';if(/^(4|fjarde|4e|4a)(a|e)?advent|^advent4/.test(k))return 'adv4';
  if(/^julaft/.test(k))return 'julafton';if(/^juldag/.test(k))return 'juldagen';if(/^annandagjul/.test(k))return 'annandagjul';if(/^nyar(safton)?$/.test(k))return 'nyarsafton';if(/^paskaft/.test(k))return 'paskafton';if(/^paskdag/.test(k))return 'paskdagen';return k;}
function holFixOcc(h){let ch=false;const cnt=m=>m.groups.reduce((n,g)=>n+g.items.length,0);const by=new Map();
  for(const m of h.meals){const k=holOccKey(m.t);if(!k)continue;(by.get(k)||by.set(k,[]).get(k)).push(m);}
  for(const [k,L] of by){if(L.length<2)continue;const P=[...L].sort((a,b)=>cnt(b)-cnt(a))[0];
    for(const o of L){if(o===P)continue;
      if(o.d&&(!P.d||+P.d.slice(0,4)!==h.y)&&+o.d.slice(0,4)===h.y)P.d=o.d;
      for(const g of o.groups){let tg=P.groups.find(x=>x.k===g.k&&x.t.toLowerCase()===g.t.toLowerCase())||P.groups.find(x=>x.k===g.k&&g.k!=='m'&&g.k!=='b');if(!tg){P.groups.push(g);continue;}for(const i of g.items)if(!tg.items.some(x=>x.t.toLowerCase()===i.t.toLowerCase()))tg.items.push(i);}
      for(const i of h.shop)if(i.occ===o.id)i.occ=P.id;if(holOcc===o.id)holOcc=P.id;
      h.meals.splice(h.meals.indexOf(o),1);ch=true;}}
  let tp=[];try{tp=holTemplate(h.ic,holCatName(h,[h]),h.y,true);}catch(e){}
  for(const m of h.meals){const t=tp.find(([n,d])=>d&&holOccKey(n)===holOccKey(m.t));if(t&&(!m.d||+m.d.slice(0,4)!==h.y)){m.d=t[1];ch=true;}}
  return ch;}
function holMig(h){let ch=false;{const dead=new Set([...(h.del||[]),'mwvvkulfrjie']);if(h.meals.some(m=>dead.has(m.id))){h.meals=h.meals.filter(m=>!dead.has(m.id));ch=true;}}if(h.ic==='🦃'){h.ic='🍂';ch=true;}if(holFixOcc(h))ch=true;if(!h.prep)h.prep=[];if(h.ic==='🎂'&&!h.who){h.who=uid();ch=true;}
  for(const m of h.meals)for(const g of m.groups)if(!g.k){g.k=/sött|bak|dessert|efterrätt|fika|godis/i.test(g.t)?'b':/göra|förbered/i.test(g.t)?'g':'m';ch=true;}
  if(!h.stm){h.stm=true;for(const m of h.meals)for(const g of m.groups)if(g.k!=='g'&&g.k!=='a')for(const i of g.items)if(i.done){i.st=2;i.sv=true;i.done=false;}ch=true;}
  if(!h.noGift){h.noGift=true;const bad=t=>/(^|\s)(paket|paketera\w*|inslagning|slå in|julklapp\w*|klappar|presenter?|julkort|julstrumpa)(\s|$|,)/i.test(t)&&!/lax|kyckling|fisk|folie|gryta/i.test(t);
    for(const m of h.meals){for(const g of m.groups)g.items=g.items.filter(i=>!bad(i.t));m.groups=m.groups.filter(g=>g.items.length||!bad(g.t));}h.shop=h.shop.filter(i=>!bad(i.t));ch=true;}
  if(h.ic==='🎄'&&!h.uppes){h.uppes=true;if(!h.meals.some(m=>/upp?e?sitt/i.test(m.t)))h.meals.push({id:uid(),t:'Uppesittarkväll',d:h.y+'-12-23',groups:holMkGroups('Uppesittarkväll','🎄')});ch=true;}
  if(h.ic==='🎄'&&!h.noLucia){h.noLucia=true;const n=h.meals.length;h.meals=h.meals.filter(m=>!(/^lucia$/i.test(m.t)&&m.groups.every(g=>!g.items.length)));ch=true;}
  for(const m of h.meals)if(holIsDef(m)){m.groups=holMkGroups(m.t,h.ic);ch=true;}
  if(h.ic==='🐣'&&!h.pf){h.pf=true;if(h.meals.some(m=>/påskafton/i.test(m.t)))h.meals=h.meals.filter(m=>/påskafton/i.test(m.t)||m.groups.some(g=>g.items.length));ch=true;}
  if(!h.act){h.act=true;if(h.ic==='🎄')for(const m of h.meals)if(/advent|lucia|julafton|juldagen/i.test(m.t)&&!m.groups.some(g=>g.k==='a')){const gi=m.groups.findIndex(g=>g.k==='g');const ng={id:uid(),t:'Aktiviteter',k:'a',items:[]};if(gi>=0)m.groups.splice(gi,0,ng);else m.groups.push(ng);}ch=true;}
  if(h.prep.length){if(!h.meals.length)h.meals.push({id:uid(),t:holBase(h),d:'',groups:holMkGroups()});
    const dated=h.meals.filter(m=>m.d).sort((a,b)=>a.d.localeCompare(b.d));
    for(const d of h.prep){let m=h.meals[0];if(d.d&&dated.length)m=dated.find(x=>x.d>=d.d)||dated[dated.length-1];const g=holKGroup(m,'g');for(const i of d.items)g.items.push({...i,due:d.d||''});}
    h.prep=[];ch=true;}
  return ch;}
function holNyarUt(){let ch=false;
  // nyår som fick julens Presenter-flik när det delades ut ur julen: fliken döljs om inga presenter finns (en gång per högtid, nyg)
  for(const N of home.hol)if(N.ic==="🎆"&&N.tabs&&N.tabs.g&&!N.nyg&&!(N.gifts||[]).length){N.tabs={f:N.tabs.f!==false,g:false};N.nyg=1;ch=true;}for(const h of home.hol.slice()){if(h.ic!=="🎄"||h.bd)continue;const i=h.meals.findIndex(m=>m.t==="Nyår");if(i<0)continue;const m=h.meals.splice(i,1)[0];m.t="Nyårsafton";let N=home.hol.find(x=>x.ic==="🎆"&&x.y===h.y);if(!N){N=holCreate("Nyår "+h.y,"🎆",h.y);if(h.tabs)N.tabs={f:h.tabs.f!==false,g:false};}N.meals.push(m);N.meals.sort((a,b)=>(a.d||"").localeCompare(b.d||""));ch=true;}return ch;}
function holMigAll(){let any=canWrite&&holNyarUt();for(const h of home.hol)if(holMig(h))any=true;if(any&&canWrite){const w=holUndo.length;holSave(true);holUndo.length=w;}}
const pad2=n=>String(n).padStart(2,'0');
const isoD=dt=>dt.getUTCFullYear()+'-'+pad2(dt.getUTCMonth()+1)+'-'+pad2(dt.getUTCDate());
const isoAdd=(iso,n)=>{const [y,m,d]=iso.split('-').map(Number);return isoD(new Date(Date.UTC(y,m-1,d+n)));};
function easterIso(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=((h+l-7*m+114)%31)+1;return y+'-'+pad2(mo)+'-'+pad2(da);}
function holTemplate(ic,name,y,all){
  if(ic==='🎄'){const a4=isoAdd(y+'-12-24',-new Date(Date.UTC(y,11,24)).getUTCDay());return [['1:a advent',isoAdd(a4,-21)],['2:a advent',isoAdd(a4,-14)],['3:e advent',isoAdd(a4,-7)],['4:e advent',a4],['Uppesittarkväll',y+'-12-23'],['Julafton',y+'-12-24'],['Juldagen',y+'-12-25']].sort((a,b)=>a[1].localeCompare(b[1]));}
  if(ic==='🐣'){const E=easterIso(y);return [['Skärtorsdag',-3],['Långfredag',-2],['Påskafton',-1],['Påskdagen',0],['Annandag påsk',1]].filter(([t])=>all||t==='Påskafton').map(([t,n])=>[t,isoAdd(E,n)]);}
  if(/midsommar/i.test(name)){const dow=new Date(Date.UTC(y,5,19)).getUTCDay();const f=y+'-06-'+pad2(19+((5-dow+7)%7));return [['Midsommarafton',f],['Midsommardagen',isoAdd(f,1)]];}
  if(ic==='🎆')return [['Nyårsafton',y+'-12-31'],['Nyårsdagen',(y+1)+'-01-01']];
  return [[name,'']];}
function holMakeBdYear(L,y){const f=L[0];const h=holCreate(holBase(f)+' '+y,'🎂',y);const d=holBdOn(f.bd.b,y);h.bd={...f.bd};h.who=f.who;h.dt=d;h.tabs=f.tabs?{...f.tabs}:{f:true,g:true};h.meals=[{id:uid(),t:'Kalaset',d,groups:holMkGroups('Kalaset','🎂')}];holSave();return h;}
function holMakeYear(L,ty){const f=L[0];const base=holCatName(f,L);const h=holCreate(base+' '+ty,f.ic,ty);h.meals=holTemplate(f.ic,base,ty).map(([t,d])=>({id:uid(),t,d,groups:holMkGroups(t,f.ic)}));holSave();return h;}
function holTarget(L){const nd=holNextDate(L);return nd?+nd.slice(0,4):today.getFullYear();}
function swapEditDays(a,b){[editing.days[a],editing.days[b]]=[editing.days[b],editing.days[a]];if(editing.iuRows)for(const x of editing.iuRows){if(x.d===a)x.d=b;else if(x.d===b)x.d=a;}toast(DAYN[a]+' och '+DAYN[b].toLowerCase()+' bytte plats');}
function stripDrag(v){const strip=v.querySelector('.wstrip');if(!strip||editing.swp!==undefined)return;dragGuard(v);
  strip.querySelectorAll('[data-ws]').forEach(b=>b.addEventListener('pointerdown',e=>{if(e.button>0)return;longPress(e,380,ev=>{const a=+b.dataset.ws;const r=b.getBoundingClientRect();
    const gh=b.cloneNode(true);gh.classList.add('ws-ghost');gh.style.cssText=`position:fixed;z-index:9998;pointer-events:none;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;document.body.appendChild(gh);b.classList.add('dragsrc');
    const unHint=dragHint('Släpp på en annan dag så byter de plats');document.addEventListener('touchmove',noTouchScroll,{passive:false});let tgt=null;const ox=ev.clientX-r.left,oy=ev.clientY-r.top;
    const mv=e2=>{gh.style.left=(e2.clientX-ox)+'px';gh.style.top=(e2.clientY-oy)+'px';gh.style.display='none';const el=document.elementFromPoint(e2.clientX,e2.clientY);gh.style.display='';const d=el&&el.closest&&el.closest('.wstrip [data-ws]');strip.querySelectorAll('.droptgt').forEach(x=>x.classList.remove('droptgt'));tgt=d&&d!==b?d:null;if(tgt)tgt.classList.add('droptgt');};
    const up=()=>{window.removeEventListener('pointermove',mv);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);document.removeEventListener('touchmove',noTouchScroll,{passive:false});unHint();gh.remove();b.classList.remove('dragsrc');v._dragEnd=Date.now();
      if(tgt){swapEditDays(a,+tgt.dataset.ws);keepScroll(()=>renderEdit(v));}};
    window.addEventListener('pointermove',mv);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);});}));}
function dayDrag(v){dragGuard(v);stripDrag(v);v.querySelectorAll('[data-edh]').forEach(h=>{h.onpointerdown=e=>{if(e.button>0||e.target.closest('button,a,input,textarea'))return;
  longPress(e,380,ev=>{const src=h.closest('.edday');const a=+h.dataset.edh;const r=src.getBoundingClientRect();
    const gh=document.createElement('div');gh.className='dayghost';const t=editing.days[a].rows.filter(x=>x.s==='m'&&(x.full??x.t).trim()).map(x=>x.full??fullOf(x)).join(' / ');gh.innerHTML=`<b>${DAYN[a]}</b><span>${esc(t)||'–'}</span>`;const unHint=dragHint('Släpp på en annan dag så byter de plats');gh.style.left=(r.left+8)+'px';gh.style.width=(r.width-16)+'px';gh.style.top=(ev.clientY-24)+'px';document.body.appendChild(gh);src.classList.add('dragsrc');
    document.addEventListener('touchmove',noTouchScroll,{passive:false});let tgt=null;
    const mv=e2=>{gh.style.top=(e2.clientY-24)+'px';gh.style.display='none';const el=document.elementFromPoint(e2.clientX,e2.clientY);gh.style.display='';const d=el&&el.closest&&el.closest('.edday[data-eday]');
      v.querySelectorAll('.edday.droptgt').forEach(x=>x.classList.remove('droptgt'));tgt=d&&d!==src?d:null;if(tgt)tgt.classList.add('droptgt');
      if(e2.clientY<90)window.scrollBy(0,-14);else if(e2.clientY>innerHeight-90)window.scrollBy(0,14);};
    const up=()=>{window.removeEventListener('pointermove',mv);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);document.removeEventListener('touchmove',noTouchScroll,{passive:false});unHint();gh.remove();src.classList.remove('dragsrc');v._dragEnd=Date.now();
      if(tgt){const b=+tgt.dataset.eday;tgt.classList.remove('droptgt');swapEditDays(a,b);keepScroll(()=>renderEdit(v));}};
    window.addEventListener('pointermove',mv);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);});};});}
function holHasContent(h){return !!(h&&(h.meals.some(m=>m.groups.some(g=>g.items.length)||(m.plan||[]).length)||h.prep.length||h.shop.length||(h.gifts||[]).some(g=>g.items&&g.items.length)));}
function holReal(h){return !!(h&&(h.mine||holHasContent(h)));}
function holOpenCat(L){const ty=holTarget(L);let h=L.find(x=>x.y===ty);if(!h&&L[0].bd)h=[...L].sort((a,b)=>Math.abs(a.y-ty)-Math.abs(b.y-ty))[0];
  if(!L[0].bd&&!holReal(h)){const prev=[...L].filter(x=>x!==h&&x.y<=ty&&holHasContent(x)).sort((a,b)=>b.y-a.y)[0];if(prev){go('hogtid-'+prev.id);return;}}
  if(!h&&canWrite){h=holMakeYear(L,ty);h.mine=true;holSave();}go('hogtid-'+(h||L[0]).id);}
function holRow2(i,k,ro){const who=i.who?`<span class="hl-who">${esc(i.who)}</span>`:'';const chk=k==='g'||k==='a';const due=chk&&i.due?`<span class="hl-due">${fmtDay(i.due)}</span>`:'';const lk=i.link?`<a class="hl-lk" href="${esc(i.link)}" target="_blank" rel="noopener">🔗</a>`:'';
  if(ro)return `<div class="hl-it ro" data-iid="${i.id}"><span class="hl-t">${esc(i.t)}</span>${who}${due}${lk}</div>`;
  const del=`<button type="button" class="hl-x" data-hdel="${i.id}" aria-label="Ta bort">✕</button>`;const hd='<button type="button" class="hl-h" aria-label="Flytta (dra)">⋮⋮</button>';
  if(k==='a')return `<div class="hl-it hl-act" data-iid="${i.id}">${hd}<span class="hl-t" data-hed="${i.id}">${esc(i.t)}</span>${who}${lk}${del}</div>`;
  if(chk)return `<div class="hl-it${i.done?' d':''}" data-iid="${i.id}">${hd}<button type="button" class="hl-b${i.done?' on':''}" data-hck="${i.id}" aria-label="Bocka av">${i.done?'✓':''}</button><span class="hl-t" data-hed="${i.id}">${esc(i.t)}</span>${who}${due}${lk}${del}</div>`;
  const st=i.st||0;const lb=['Planerad','Allt finns','Färdig'][st];const lbv=['','Hemma','Klar ✓'][st];return `<div class="hl-it hl-st${st}" data-iid="${i.id}">${hd}<span class="hl-t" data-hed="${i.id}">${esc(i.t)}</span>${who}${lk}<button type="button" class="hl-stb s${st}" data-hst="${i.id}" aria-label="Steg ${st+1} av 3: ${lb}. Tryck för nästa">${lbv}</button>${del}</div>`;}
function holDishBySlug(sl){for(const h of home.hol)for(const m of h.meals)for(const g of m.groups){if(g.k!=='m'&&g.k!=='b')continue;for(const i of g.items){const t=String(i.t||'').trim();if(t&&slug(famOf(t).key)===sl)return {key:famOf(t).key,t};}}return null;}
let holPlanOpen='',holTodoOpen='',holMenuOpen=true,holSwDir=0;
const HOL_PLSUG=n=>{n=String(n).toLowerCase();return /nyår/.test(n)?[['16:00','Förbered förrätten'],['18:00','Sätt på ugnen'],['19:30','Förrätt'],['21:00','Varmrätt'],['23:30','Efterrätt & bubbel']]:/advent|lucia/.test(n)?[['14:00','Baka eller pyssla'],['16:00','Tänd ljusen & fika'],['18:00','Middag']]:[['09:00','Ta fram maten ur kylen'],['12:00','Duka & pynta'],['15:00','Börja värma & göra klart'],['17:00','Servera'],['19:00','Efterrätt & kaffe']];};
const holByDue=L=>[...L].sort((a,b)=>(a.due||'9').localeCompare(b.due||'9'));
// Kommande tillfällen delar en Att göra-lista med uppgifter från alla tillfällen. Avbockat ligger kvar till och med sitt datum, och resten av dagen det bockades av.
// Passerade tillfällen (och gamla år) visar bara sina egna.
function holTodoShared(h){const t=isoNow();const out=[];for(const x of h.meals)for(const g of x.groups)if(g.k==='g')for(const i of g.items){const d=i.due||x.d;if(!(i.done&&d&&d<t&&i.dd!==t))out.push(i);}return out;}
function holTodoHTML(h,m,ro){const own=m.groups.filter(g=>g.k==='g');
  if(ro)return own.some(g=>g.items.length)?`<div class="hl-card">${own.filter(g=>g.items.length).map(g=>`<div class="hl-sec"><div class="hl-gh"><span>${esc(g.t)}</span><span></span></div><div class="hl-list">${holByDue(g.items).map(i=>holRow2(i,'g',true)).join('')}</div></div>`).join('')}</div>`:'';
  const shared=!holPast(h)&&!(m.d&&m.d<isoNow());if(shared)return ''; // kommande tillfällens uppgifter visas i Att göra-raden överst
  const secs=shared?[{g:own[0],items:holTodoShared(h)}]:own.map(g=>({g,items:g.items}));
  const n=secs.reduce((a,s)=>a+s.items.length,0);
  if(!n&&holTodoOpen!==m.id)return '';
  return `<div class="hl-card hl-todo">${secs.map(({g,items},ix)=>`<div class="hl-sec"><div class="hl-gh">${g?`<button type="button" class="hl-gt" data-hged="${g.id}">${esc(g.t)}</button>`:'<span class="hl-gt">Att göra</span>'}<span class="hl-ghr" data-hw="${m.id}|${g?g.id:''}">${!n&&ix===0?'<button type="button" class="hl-x" data-htdx aria-label="Dölj" style="padding:0 0 0 10px">âœ•</button>':''}<button type="button" class="hl-plus" data-hab aria-label="Lägg till uppgift"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></span></div><div class="hl-list hl-dz" data-dz="g:${g?g.id:''}">${holByDue(items).map(i=>holRow2(i,'g',false)).join('')}</div></div>`).join('')}</div>`;}
function holTidy(v){const acts=[];
  const grab=sel=>v.querySelectorAll(sel).forEach(b=>{acts.push(b);});
  grab('.hl-foot button');v.querySelectorAll('.hl-acts [data-htdo], .hl-acts [data-hplo]').forEach(b=>acts.push(b));
  if(!acts.length)return;
  const box=document.createElement('div');box.hidden=true;box.className='hl-hidden';acts.forEach(b=>box.appendChild(b));
  v.querySelectorAll('.hl-foot,.hl-acts').forEach(e=>{if(!e.querySelector('button'))e.remove();});
  const ideas=v.querySelector('[data-hideas]');
  const more=document.createElement('button');more.type='button';more.className='btn small hl-morebtn';more.setAttribute('aria-label','Mer');more.innerHTML='<svg class="dots3" viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="19" cy="12" r="2" fill="currentColor"/></svg><span class="mtx">Mer</span>';
  const pbt=v.querySelector('.hl-pbtns');if(pbt)pbt.appendChild(more);else if(ideas&&ideas.parentElement){ideas.parentElement.appendChild(more);}else{const f=document.createElement('div');f.className='hl-acts hl-foot2';f.appendChild(more);const fab=v.querySelector('.hl-fab');v.insertBefore(f,fab?fab.previousElementSibling||fab:null);}
  v.appendChild(box);
  const IC={todo:'<path d="M4 6h2M4 12h2M4 18h2M9 6h11M9 12h11M9 18h11"/>',clock:'<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',clip:'<rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4V3h6v1M9 10h6M9 14h6"/>',pen:'<path d="M4 20h4L19 9l-4-4L4 16z"/>',gift:'<rect x="4" y="9" width="16" height="11" rx="1"/><path d="M12 9v11M4 13h16M12 9c-2-4-6-4-6-1s6 1 6 1 6 2 6-1-4-3-6 1"/>',eye:'<path d="M3 12s3-6 9-6 9 6 9 6-3 6-9 6-9-6-9-6z"/><path d="M4 4l16 16"/>',dl:'<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',trash:'<path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13"/>'};
  const MAP=[['[data-htdo]','todo','Lägg till att göra',1],['[data-hplo]','clock','Lägg till dagsschema',2],['[data-himp]','clip','Klistra in anteckning',3],['[data-hfetch]','dl','Hämta från recepten',4],['[data-hmed]','pen','Ändra tillfälle',10],['[data-hedit]','pen','Ändra högtid',11],['[data-hmemedit]','pen','',12],['[data-htab="g"]','gift','Slå på klappar och planering',20],['[data-htab="-g"]','eye','Dölj fliken',21],['[data-hclear]','trash','Rensa köpta',22]];
  const items=acts.map((b,i)=>{const m=MAP.find(([s])=>b.matches(s));const lbl=(m&&m[2])||b.textContent.replace(/^[^\p{L}]+/u,'').trim();return {i,ic:m?m[1]:'pen',lbl,o:m?m[3]:15};}).filter(x=>![1,2,3,10].includes(x.o)).sort((a,b)=>a.o-b.o);
  if(!items.length){const pr=more.parentElement;more.remove();if(pr&&pr.classList.contains('hl-foot2')&&!pr.querySelector('button'))pr.remove();return;}
  if(items.length===1){more.classList.remove('hl-morebtn');more.removeAttribute('aria-label');more.textContent=items[0].lbl;more.onclick=()=>acts[items[0].i].click();return;} // ett enda val: visa det direkt i stället för Mer
  const openMore=()=>{const bg=sheet(`<h2>Mer</h2><div class="hl-mlist">${items.map((x,k)=>`${k&&Math.floor(items[k-1].o/10)!==Math.floor(x.o/10)?'<div class="hl-msep"></div>':''}<button type="button" class="hl-mi" data-mi="${x.i}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[x.ic]}</svg><span>${esc(x.lbl)}</span></button>`).join('')}</div><div class="tagbtns"><button class="btn" data-close>Stäng</button></div>`,'Mer');
    bg.querySelectorAll('[data-mi]').forEach(x=>x.onclick=()=>{const before=new Set(document.querySelectorAll('.sheetbg'));bg.remove();acts[+x.dataset.mi].click();
      setTimeout(()=>{const nw=[...document.querySelectorAll('.sheetbg')].filter(s=>!before.has(s)&&s!==bg).pop();if(!nw)return;const sh=nw.querySelector('.sheet');if(!sh||sh.querySelector('.hl-backm'))return;
        const b=document.createElement('button');b.type='button';b.className='hl-backm';b.textContent='‹ Tillbaka';b.onclick=()=>{nw.remove();openMore();};sh.insertBefore(b,sh.firstChild);},0);});};
  more.onclick=openMore;}
function holOptHTML(h,m,ro){const t=holTodoHTML(h,m,ro),p=holPlanHTML(m,ro);if(ro)return t+p;
  const bt=[];if(p.startsWith('<div class="hl-acts">'))return t+(bt.length?`<div class="hl-acts">${bt.join('')}<button type="button" class="btn small" data-hplo>Lägg till dagsschema</button></div>`:p);
  return t+p+(bt.length?`<div class="hl-acts">${bt.join('')}</div>`:'');}
function holPlanHTML(m,ro){const P=(m.plan||[]).slice().sort((a,b)=>(a.tm||'99').localeCompare(b.tm||'99'));
  if(ro)return P.length?`<div class="hl-card hl-plan"><div class="hl-gh"><span>Dagsschema</span></div>${P.map(p=>`<div class="hl-tr ro"><span class="hl-tm">${p.tm||''}</span><span class="hl-tt">${esc(p.t)}</span></div>`).join('')}</div>`:'';
  if(!P.length&&holPlanOpen!==m.id)return '';
  return `<div class="hl-card hl-plan"><div class="hl-gh"><span>Dagsschema</span><span><em>frivilligt</em><button type="button" class="hl-x" data-hplx aria-label="Ta bort dagsschema" style="padding:0 0 0 10px">✕</button></span></div>${P.map(p=>`<div class="hl-tr"><input type="time" class="hl-tmi" value="${p.tm}" data-ptm="${p.id}" aria-label="Tid"><input class="hl-pti" value="${esc(p.t)}" data-ptt="${p.id}" aria-label="Vad händer"><button type="button" class="hl-x" data-pdel="${p.id}" aria-label="Ta bort">✕</button></div>`).join('')}<form class="hl-sform hl-pf" data-padd="${m.id}"><input type="time" class="hl-tmi" aria-label="Tid"><input placeholder="Vad händer då?" autocomplete="off" enterkeyhint="done"><button type="submit" class="btn">Lägg till</button></form>${P.length?'':'<button type="button" class="hl-more" data-psug>Fyll i förslag att ändra</button>'}</div>`;}
let holRowKey='',holRowSL=null;let holMemEdit=false;let holOcc='',holOccH='',holPastOpen=false,holOccName='',holOccC='',holMode='plan';
function holSel(h,ms){const m=ms.find(x=>x.id===holOcc);if(m)return m;if(holOccName){const m2=ms.find(x=>x.t.toLowerCase()===holOccName);if(m2)return m2;}if(holPast(h)){const mm=ms.find(x=>/julafton|påskafton|midsommarafton|nyårsafton/i.test(x.t));if(mm)return mm;}const t=isoNow();return ms.find(x=>x.d&&x.d>=t)||[...ms].reverse().find(x=>x.d)||ms[0];}
const holDishN=h=>h.meals.reduce((n,m)=>n+m.groups.reduce((k,g)=>k+(g.k==='g'||g.k==='a'?0:g.items.length),0),0);
function holYClick(e,h,v,L,ty){const pop=v.querySelector('.hl-ypop');
  const g=e.target.closest('[data-hyg]');if(g){if(g.disabled||!g.dataset.hyg)return true;const id=g.dataset.hyg;if(id[0]==='+'){const y2=+id.slice(1);const n=L.find(x=>x.y===y2)||holMakeBdYear(L,y2);goReplace('hogtid-'+n.id);}else if(id!==h.id){if(!h.bd&&!(h.y<ty))go('hogtid-'+id);else goReplace('hogtid-'+id);}else if(pop)pop.hidden=true;return true;}
  if(e.target.closest('[data-hyo]')){if(pop)pop.hidden=!pop.hidden;return true;}
  if(pop&&!pop.hidden&&!e.target.closest('.hl-ypop'))pop.hidden=true;
  if(e.target.closest('[data-hmemback]')){holOpenCat(L);return true;}
  if(e.target.closest('[data-hplannext]')){const ty2=holTarget(L);let n=L.find(x=>x.y===ty2);if(!n)n=holMakeYear(L,ty2);n.mine=true;holSave();go('hogtid-'+n.id);return true;}
  if(e.target.closest('[data-hmemedit]')){holMemEdit=!holMemEdit;keepScroll(()=>renderHogtid(v));return true;}
  const hf=e.target.closest('[data-hfirst]');if(hf){holAddSheet(h.id,hf.dataset.hfirst,'',()=>keepScroll(()=>renderHogtid(v)));return true;}
  const cp=e.target.closest('[data-hcopy]');if(cp){holCopyMenu(h,cp.dataset.hcopy,L,ty,v);return true;}
  if(e.target.closest('[data-hcopydays]')){holCopyDays(h,L,ty);return true;}
  return false;}
function holCopyMenu(h,mid,L,ty,v){const src=h.meals.find(m=>m.id===mid);if(!src||!canWrite)return;
  const T0=L.find(x=>x.y===ty);const k=holOccKey(src.t);const tm=T0?T0.meals:[];const def=tm.find(m=>holOccKey(m.t)===k);
  const gs=src.groups.filter(g=>g.k!=='g'&&g.k!=='a'&&g.items.length);if(!gs.length){toast('Inget att kopiera');return;}
  const bg=sheet(`<h2>📋 Kopiera från ${esc(src.t)} ${h.y}</h2><p class="hint" style="margin:0 2px 8px">Välj vad du vill ta med till ${ty}.</p>
  <label class="fl">Till<select id="cpt">${tm.map(m=>`<option value="${m.id}"${m===def?' selected':''}>${esc(m.t)} ${ty}</option>`).join('')}<option value="new"${def?'':' selected'}>${def?'Nytt tillfälle':esc(src.t)+' '+ty+' (nytt)'}</option></select></label>
  <div class="hl-cpall"><button type="button" class="hl-gl-b" id="cpa">Välj alla</button></div>
  <div class="hl-cpl">${gs.map((g,gi)=>`<div class="hl-bk">${esc(g.t)}</div>${g.items.map((i,ii)=>`<label class="hl-cki"><input type="checkbox" data-ci="${gi}|${ii}"><span>${esc(i.t)}</span></label>`).join('')}`).join('')}</div>
  <div class="tagbtns"><button class="btn" data-close>Stäng</button><button class="btn primary" id="cpok">Kopiera</button></div>`,'Kopiera meny');
  const boxes=()=>[...bg.querySelectorAll('[data-ci]')];const upd=()=>{const B=boxes(),n=B.filter(c=>c.checked).length;const ok=bg.querySelector('#cpok');ok.textContent=n?'Kopiera ('+n+')':'Kopiera';bg.querySelector('#cpa').textContent=n===B.length?'Avmarkera alla':'Välj alla';};
  bg.addEventListener('change',upd);bg.querySelector('#cpa').onclick=()=>{const B=boxes();const all=B.every(c=>c.checked);B.forEach(c=>c.checked=!all);upd();};upd();
  bg.querySelector('#cpok').onclick=()=>{const pick=boxes().filter(c=>c.checked).map(c=>c.dataset.ci.split('|').map(Number));if(!pick.length){toast('Välj något att kopiera');return;}
    let T=L.find(x=>x.y===ty);if(!T)T=holMakeYear(L,ty);const sv=bg.querySelector('#cpt').value;let M=sv==='new'?T.meals.find(m=>holOccKey(m.t)===k):T.meals.find(m=>m.id===sv);
    if(!M){M={id:uid(),t:src.t,d:'',groups:holMkGroups(src.t,T.ic)};T.meals.push(M);}
    let n=0;for(const [gi,ii] of pick){const g=gs[gi],i=g.items[ii];let tg=M.groups.find(x=>x.k===g.k&&x.t.toLowerCase()===g.t.toLowerCase())||M.groups.find(x=>x.k===g.k&&g.k!=='m'&&g.k!=='b');if(!tg){tg={id:uid(),t:g.t,k:g.k,items:[]};M.groups.push(tg);}
      if(!tg.items.some(x=>x.t.toLowerCase()===i.t.toLowerCase())){tg.items.push({id:uid(),t:i.t,st:0,done:false,who:'',link:i.link||''});n++;}}
    holSave();bg.remove();toast(n?n+(n===1?' rätt kopierad':' rätter kopierade')+' till '+M.t+' '+ty:'Allt fanns redan i '+M.t+' '+ty);};}
// Kopiera menyn till ett nytt år: bocka för dagarna, alla rätter på dem läggs i samma tillfälle det året (det som redan finns hoppas över)
function holCopyDays(h,L,ty){if(!canWrite)return;const days=h.meals.filter(m=>!/klapp|present|paket/i.test(m.t)&&m.groups.some(g=>g.k!=='g'&&g.k!=='a'&&g.items.length));if(!days.length){toast('Inget att kopiera');return;}
  const nOf=m=>m.groups.filter(g=>g.k!=='g'&&g.k!=='a').reduce((s,g)=>s+g.items.length,0);
  const bg=sheet(`<h2>Kopiera menyn till ${ty}</h2><p class="hint" style="margin:0 2px 8px">Bocka för dagarna. Rätterna läggs i samma tillfälle ${ty}, och det som redan finns där hoppas över.</p><div class="hl-cpl">${days.map((m,k)=>`<label class="hl-cki"><input type="checkbox" data-cd="${k}" checked><span>${esc(m.t)} <small class="muted">· ${nOf(m)} ${nOf(m)===1?'rätt':'rätter'}</small></span></label>`).join('')}</div><div class="tagbtns"><button class="btn primary" id="cdok">Kopiera</button></div>`,'Kopiera meny');
  bg.querySelector('#cdok').onclick=()=>{const pick=[...bg.querySelectorAll('[data-cd]:checked')].map(c=>days[+c.dataset.cd]);if(!pick.length){toast('Välj minst en dag');return;}
    let T=L.find(x=>x.y===ty);if(!T)T=holMakeYear(L,ty);let n=0;
    for(const src of pick){const k=holOccKey(src.t);let M=T.meals.find(m=>holOccKey(m.t)===k);if(!M){M={id:uid(),t:src.t,d:'',groups:holMkGroups(src.t,T.ic)};T.meals.push(M);}
      for(const g of src.groups){if(g.k==='g'||g.k==='a'||!g.items.length)continue;let tg=M.groups.find(x=>x.k===g.k&&x.t.toLowerCase()===g.t.toLowerCase())||M.groups.find(x=>x.k===g.k&&g.k!=='m'&&g.k!=='b');if(!tg){tg={id:uid(),t:g.t,k:g.k,items:[]};M.groups.push(tg);}
        for(const i of g.items)if(!tg.items.some(x=>x.t.toLowerCase()===i.t.toLowerCase())){tg.items.push({id:uid(),t:i.t,st:0,done:false,who:'',link:i.link||''});n++;}}}
    holSave();bg.remove();toast(n?n+(n===1?' rätt kopierad':' rätter kopierade')+' till '+T.t:'Allt fanns redan i '+T.t);};}
function holBookHTML(h,ms,ty){const days=ms.filter(m=>!/klapp|present|paket/i.test(m.t)&&m.groups.some(g=>g.k!=='g'&&g.k!=='a'&&g.items.length));
  if(!days.length)return '<div class="card muted small">Inget sparat i menyerna det här året.</div>';
  return days.map(m=>holMenuHTML(m,{ty})).join('')+(canWrite?`<button type="button" class="hl-cp2" data-hcopydays>Kopiera menyn till ${ty}</button>`:'');}
function holBdSheet(c,after){const f=c?c.L[0]:null;const bg=sheet(`<h2>${f?'Ändra person':'Lägg till person'}</h2><label class="fl">Namn<input id="bn" value="${esc(f?f.bd.n:'')}" placeholder="Elsa" autocomplete="off"></label><label class="fl">Födelsedatum (inkl. födelseår)<input id="bd" type="date" max="${isoNow()}" value="${f?f.bd.b:''}"></label><div class="fl">Bild<div class="bd-pick">${['','bd1','bd2','bd3','bd4'].map(k=>`<button type="button" class="bd-pk${(f&&f.bd.im||'')===k?' on':''}" data-bim="${k}">${k?`<img alt="" src="${HOL_IMG[k]}">`:'<span>Auto</span>'}</button>`).join('')}</div></div><div class="tagbtns"><button class="btn primary" id="bok">${f?'Spara':'Lägg till'}</button></div>`,'Person');
  let bim=f&&f.bd.im||'';bg.querySelectorAll('[data-bim]').forEach(b=>b.onclick=()=>{bim=b.dataset.bim;bg.querySelectorAll('[data-bim]').forEach(x=>x.classList.toggle('on',x===b));});
  bg.querySelector('#bok').onclick=()=>{const n=bg.querySelector('#bn').value.trim();const dt=bg.querySelector('#bd').value;if(!n){toast('Skriv ett namn');return;}if(!dt){toast('Ange födelsedatum');return;}if(dt>isoNow()){toast('Födelsedatumet ligger i framtiden');return;}
    const gen=/[sxz]$/i.test(n)?n:n+'s';
    if(f){for(const h of c.L){const old=h.dt;h.bd={n:n.slice(0,40),b:dt,...(typeof bim==='string'&&bim?{im:bim}:{})};h.t=gen+' födelsedag '+h.y;h.dt=holBdOn(dt,h.y);for(const m of h.meals)if(m.d&&m.d===old)m.d=h.dt;}holSave();bg.remove();after();return;}
    const nb=holNextBd(dt);const yy=+nb.slice(0,4);const h=holCreate(gen+' födelsedag '+yy,'🎂',yy);h.bd={n:n.slice(0,40),b:dt,...(typeof bim==='string'&&bim?{im:bim}:{})};h.who=uid();h.dt=nb;h.meals=[{id:uid(),t:'Kalaset',d:nb,groups:holMkGroups('Kalaset','🎂')}];h.tabs={f:true,g:true};holSave();bg.remove();go('hogtid-'+h.id);};}
function renderBirthdays(v){if(typeof hdrMenu==='function')hdrMenu([]);setHeader('🎂 Födelsedagar','Presenter och kalas');const cs=holCatList().filter(c=>c.L[0].bd);
  v.innerHTML=(cs.map(c=>{const f=c.L[0];const age=holBdAge(f.bd.b,c.nd);const lt=holLt(c.nd).split(' · ');return `<div class="big" data-hopencat="${holCatId(f)}"><span class="ic">🎂</span><div><b>${esc(f.bd.n)}</b><small>Fyller ${age} år · ${esc(fmtDay(c.nd))}</small></div><div class="pg">${esc(lt[0]||'')}</div>${canWrite?`<button type="button" class="gf-pe" data-hbde="${holCatId(f)}" aria-label="Ändra person">✎</button>`:'<span class="muted">›</span>'}</div>`;}).join('')||'<div class="card muted small">Inga födelsedagar än.</div>')+(canWrite?'<div class="addrow" style="margin-top:14px"><button type="button" class="btn" id="bdAdd">+ Lägg till person</button></div>':'');
  v.onclick=e=>{const ed=e.target.closest('[data-hbde]');if(ed){const c=cs.find(x=>holCatId(x.L[0])===ed.dataset.hbde);if(c)holBdSheet(c,()=>renderBirthdays(v));return;}const o=e.target.closest('[data-hopencat]');if(o){const c=cs.find(x=>holCatId(x.L[0])===o.dataset.hopencat);if(c)holOpenCat(c.L);return;}if(e.target.closest('#bdAdd'))holBdSheet(null,()=>renderBirthdays(v));};}
function holPhotosHTML(h,pol){const ph=h.ph||[];if(!ph.length)return canWrite?'<div class="hl-ph"><button type="button" class="hl-phs" data-hphadd>＋ Lägg till bilder</button></div>':'';
  return `<div class="hl-ph${pol?' hl-ph2':''}" data-hid="${esc(h.id)}"><div class="hl-phh"><b>${pol?'bilder':'Bilder'}</b><span class="muted small">${ph.length} st · svep för fler</span></div><div class="hl-phr">${ph.map((id,i)=>`<button type="button" class="hl-phi" data-hph="${i}" aria-label="Visa bild ${i+1}">${imgTag(id)}</button>`).join('')}${canWrite?'<button type="button" class="hl-pha" data-hphadd aria-label="Lägg till bilder">＋</button>':''}</div></div>`;}
let phScr={id:'',x:0};
function holPhotosBind(v,h){
  {const wrap=v.querySelector('.hl-ph[data-hid]'),row=wrap&&wrap.querySelector('.hl-phr');if(row){const upd=()=>wrap.classList.toggle('more',row.scrollLeft+row.clientWidth<row.scrollWidth-4);
    if(phScr.id===h.id&&phScr.x)row.scrollLeft=phScr.x;else phScr={id:h.id,x:0};
    row.addEventListener('scroll',()=>{phScr={id:h.id,x:row.scrollLeft};upd();},{passive:true});upd();setTimeout(upd,300);setTimeout(()=>{if(phScr.id===h.id&&phScr.x&&row.scrollLeft!==phScr.x)row.scrollLeft=phScr.x;upd();},120);}}
  v.querySelectorAll('[data-hphadd]').forEach(add=>add.onclick=()=>{const inp=document.createElement('input');inp.type='file';inp.accept='image/*';inp.multiple=true;inp.style.display='none';document.body.appendChild(inp);
    inp.onchange=async()=>{const fs=[...(inp.files||[])];inp.remove();if(!fs.length)return;let n=0;try{toast('Sparar bilder…');for(const f of fs){const id=await storeImg(f,'hol:'+h.id);const H=holById(h.id)||h;H.ph=[...(H.ph||[]),id];n++;holSave(true);}}catch(err){toast(err&&err.message==='för stor'?'En bild är för stor':errMsg(err));}
      if(n){holSave(true);keepScroll(()=>{if(route&&route.view==='hogtid'&&route.id===h.id)renderHogtid(v);});toast(n===1?'Bilden är sparad':n+' bilder är sparade');}};inp.click();});
  v.querySelectorAll('[data-hph]').forEach(b=>b.onclick=()=>holPhotoView(h,+b.dataset.hph,v));}
function holPhotoView(h0,i,v){const HH=()=>holById(h0.id)||h0;const h=HH();if(!(h.ph||[])[i])return;let at=i;const bg=document.createElement('div');bg.className='hl-phv';
  const draw=()=>{const h=HH();const ph=h.ph||[];const id=ph[at];bg.innerHTML=`<div class="hl-pvt"><button type="button" data-x aria-label="Stäng">✕</button><span>${at+1} / ${ph.length}</span>${canWrite?'<button type="button" data-d>Ta bort</button>':'<span></span>'}</div><div class="hl-pvb">${imgTag(id)}</div><div class="hl-pvn">${ph.length>1?'<button type="button" data-p aria-label="Föregående">‹</button>':'<span></span>'}${canWrite&&ph.length>1?'<span class="hl-pvm"><button type="button" data-ml>‹ Flytta</button><button type="button" data-mr>Flytta ›</button></span>':''}${ph.length>1?'<button type="button" data-n aria-label="Nästa">›</button>':'<span></span>'}</div>`;
    bg.querySelector('[data-x]').onclick=()=>bg.remove();
    const p=bg.querySelector('[data-p]'),n=bg.querySelector('[data-n]');if(p)p.onclick=()=>{at=(at+ph.length-1)%ph.length;draw();};if(n)n.onclick=()=>{at=(at+1)%ph.length;draw();};
    const mv=dir=>{const h=HH();const ph=h.ph||[];const j=at+dir;if(j<0||j>=ph.length)return;const a=[...ph];[a[at],a[j]]=[a[j],a[at]];h.ph=a;at=j;holSave(true);draw();keepScroll(()=>renderHogtid(v));};
    const ml=bg.querySelector('[data-ml]'),mr=bg.querySelector('[data-mr]');if(ml)ml.onclick=()=>mv(-1);if(mr)mr.onclick=()=>mv(1);
    const d=bg.querySelector('[data-d]');if(d)d.onclick=()=>{const h=HH();const keep=at;bg.remove();const c=sheet(`<h2>Ta bort bilden?</h2><p class="hint">Bilden försvinner från ${esc(h.t)}.</p><div class="tagbtns"><button class="btn" id="hphNo">Avbryt</button><button class="btn primary" id="hphOk">Ta bort</button></div>`,'Ta bort bild');
      c.querySelector('#hphNo').onclick=()=>{c.remove();holPhotoView(h,keep,v);};
      c.querySelector('#hphOk').onclick=()=>{const h=HH();const id0=(h.ph||[])[keep];h.ph=(h.ph||[]).filter((_,j)=>j!==keep);if(id0&&db)db.doc('bilder/'+id0).delete().catch(()=>{});c.remove();holSave(true);keepScroll(()=>renderHogtid(v));toast('Bilden är borttagen');};};};
  {let x0=null,y0=0,t0=0;bg.style.touchAction='pan-y';
    bg.addEventListener('touchstart',e=>{if(e.touches.length!==1){x0=null;return;}x0=e.touches[0].clientX;y0=e.touches[0].clientY;t0=Date.now();},{passive:true});
    bg.addEventListener('touchend',e=>{if(x0===null)return;const t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;x0=null;const n=(HH().ph||[]).length;if(n<2)return;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.3&&Date.now()-t0<900){at=(at+(dx<0?1:-1)+n)%n;draw();}},{passive:true});}
  draw();document.body.appendChild(bg);}
function renderHogtid(v){
  if(route.id==='kbd')return renderBirthdays(v);
  if(!route.id)return renderHogtiderList(v);
  if(/^(k\d+|kb[a-z0-9]+)$/.test(route.id)&&!holById(route.id))return renderHogtidCat(v);
  const h=holById(route.id);if(!h){setHeader('Högtid','');v.innerHTML='<div class="card">Den här högtiden finns inte längre.</div>';return;}
  if(!holUndo.length)holLast=JSON.stringify(home.hol);
  holMigAll();
  const C=holCatList().find(c=>c.L.includes(h));const L=C?C.L:[h];const base=holCatName(h,L);const tyM=holTarget(L);const mem=!h.bd&&h.y<tyM;const hpast=holPast(h)&&!(mem&&holMemEdit);const ro=hpast||!canWrite;
  if(holOccC!==h.ic){holOccName='';holOccC=h.ic;}
  if(holOccH!==h.id){holDet=true;holSub='todo';holMoveMode=false;holOcc='';holOccH=h.id;holMemEdit=false;holFold.clear();if(h.ic==='🎂'){holTab=holTabs(h).g?'gifts':'food';holFold.add('t');holFold.add('c');}else holTab='food';['g','t','c'].forEach(k=>holFold.add(k));(h.gifts||[]).forEach(p=>holFold.add('p:'+p.id));}
  const sub=''; // Inköpslistan i Högtider är borttagen (det man ska köpa läggs i Att köpa via +); #hogtid-…-i visar högtiden
  {const dn=holDishN(h),cd=holPast(h)?'':holCd(holEvDate(h));setHeader((h.ic||'🎄')+' '+(sub==='i'?'Inköp':(h.bd&&h.bd.b?h.bd.n+' · '+holBdAge(h.bd.b,holBdOn(h.bd.b,h.y))+' år':h.t)),sub==='i'?h.t:(h.bd&&h.bd.b?holLongDate(holBdOn(h.bd.b,h.y)):[cd,!holPast(h)&&dn?dn+(dn===1?' rätt planerad':' rätter planerade'):''].filter(Boolean).join(' · ')));}
  const st=holStats(h);let out='';
  {const trig=a=>{const b=document.createElement('button');b.setAttribute(a,'');b.hidden=true;v.appendChild(b);b.click();b.remove();};const nDone=h.shop.filter(x=>x.done).length;
   if(typeof hdrMenu==='function')hdrMenu(sub==='i'?[canWrite&&nDone?{t:'Rensa köpta ('+nDone+')',fn:()=>trig('data-hclear')}:null]:[]);document.body.classList.toggle('hlin',sub!=='i');} // på högtidssidan är ⋯ dold (body.hlin); Ändra högtid och Byt bild ligger i foten (.hl-foot)
  if(sub==='i'){
    out+=canWrite?`<form class="hl-add hl-topadd" data-hadd="s:"><input placeholder="+ Lägg till varor, t.ex. 3 grädde, dill" autocomplete="off" enterkeyhint="done"></form>`:'';
    out+=HOL_LOC.map(([loc,ic,lab])=>{const LL=h.shop.filter(x=>holCatOf(x)===loc);return `<div class="hl-card"><div class="hl-mh"><div><b>${lab}</b><span> · ${LL.filter(x=>!x.done).length}</span></div></div><div class="hl-dz" data-dz="s:${loc}">${LL.map(i=>holRow(i,hpast?{ro:1}:null)).join('')}</div></div>`;}).join('');
    out+=`<div class="hl-foot">${canWrite?'<button type="button" class="btn small" data-hfetch>＋ Hämta från recepten</button>':''}</div>`;
  }else{
    const D=holDates(h);const ty=holTarget(L);const cur=L.find(x=>x.y===ty);
    const ms=[...h.meals].sort((a,b)=>(a.d||'9').localeCompare(b.d||'9'));let selM=null;
    const chips=[...L].sort((a,b)=>b.y-a.y).filter(x=>x!==h);const dupY=new Set(chips.filter((x,i)=>chips.some((z,j)=>j!==i&&z.y===x.y)).map(x=>x.y));
    let addYr=0;if(h.bd&&h.bd.b&&canWrite){addYr=ty;while(L.some(x=>x.y===addYr))addYr++;}const hasD=x=>holDishN(x)>0||(x.gifts||[]).some(g=>g.items.length);
    const SY=[...L].sort((a,b)=>b.y-a.y).filter(x=>x===h||hasD(x));const others=SY.filter(x=>x!==h);
    const lab=x=>{const d=holDishN(x),dn=x.meals.filter(m=>m.groups.some(g=>g.k!=='g'&&g.k!=='a'&&g.items.length)).length,gn=(x.gifts||[]).reduce((n,g)=>n+g.items.length,0);return d?dn+(dn===1?' dag':' dagar')+' · '+d+(d===1?' rätt':' rätter'):gn+(gn===1?' present':' presenter');};
    const popH=`<div class="hl-ypop" hidden>${SY.map(x=>`<button type="button" class="hl-ypo${x===h?' on':''}" data-hyg="${x.id}"><span>${x.y}${dupY.has(x.y)?' · '+esc(x.t.replace(/\s*\d{4}\s*/,' ').trim()):''}</span><small>${lab(x)}</small></button>`).join('')}${addYr?`<button type="button" class="hl-ypo add" data-hyg="+${addYr}"><span>+ Lägg till år · ${addYr}</span><small>${holBdAge(h.bd.b,holBdOn(h.bd.b,addYr))} år</small></button>`:''}</div>`;
    const backB=holReal(cur)?`<button type="button" class="hl-backb" data-hmemback>‹ Tillbaka till ${esc(cur.t)}</button>`:(canWrite?`<button type="button" class="btn small hl-plannext" data-hplannext>＋ Börja planera ${esc(base)} ${tyM}</button>`:'<span></span>');
    const tb0=holTabs(h),gAll=(h.gifts||[]).flatMap(p=>p.items),gNm=h.bd||h.ic!=='🎄'?'Presenter':'Klappar';
    const gbT=[];if(tb0.f)gbT.push(['food','Meny']);if(ms.length)gbT.push(['plan','Planering']);if(tb0.g)gbT.push(['gifts',gNm]);
    const gb=!mem&&ms.length&&gbT.length>1?`<div class="hl-tabs">${gbT.map(([k,l])=>`<button type="button" data-hview="${k}" class="${(k==='food'?holTab!=='gifts'&&holTab!=='plan':holTab===k)?'on':''}">${l}</button>`).join('')}</div>`:'<span></span>';
    const prevRow=(others.length||addYr)?(mem?`<div class="hl-ytop">${backB}<div class="hl-yw"><button type="button" class="hl-ytb" data-hyo aria-haspopup="true">${h.y} ▾</button>${popH}</div></div>`:`<div class="hl-ytop">${gb}<div class="hl-yw"><button type="button" class="hl-ytb" data-hyo aria-haspopup="true">Tidigare år ▾</button>${popH}</div></div>`):(mem?`<div class="hl-ytop">${backB}<span></span></div>`:(gb.includes('button')?`<div class="hl-ytop">${gb}<span></span></div>`:''));
    const memBar=mem?`<div class="hl-mem"><span>📖 Minne från ${esc(h.t)}</span></div>`:'';
    out+=holHeroHTML(h,ms)+prevRow+memBar;
    const tb=holTabs(h);if(holTab==='plan'&&(mem||!ms.length))holTab='food';if(holTab==='gifts'&&!tb.g)holTab='food';if(holTab==='food'&&!tb.f&&tb.g)holTab='gifts';
    const bookV=mem&&!holMemEdit;const gN=(h.gifts||[]).reduce((n,g)=>n+g.items.length,0);if(bookV&&!(tb.g&&gN))holTab='food';
    const ovEl=!mem&&!h.bd&&ms.filter(m=>!/klapp|present|paket/i.test(m.t)).length>=2&&holTab==='food';const ovOn=false;if(mem)out+=holPhotosHTML(h,true);else window.__phT=holPhotosHTML(h,true);
    out+=bookV?(holTab==='gifts'?'<div class="hl-gl"><button type="button" class="hl-gl-b" data-hview="food">‹ Tillbaka till menyerna</button></div>':''):(ovOn?'':(holTab==='gifts'||holTab==='plan'?'':holBarHTML(h,ms,tb,hpast,ovEl,mem)));
    if(holTab==='gifts')out+=holGiftsHTML(h,ro);
    else if(holTab==='plan')out+=holPlanTabHTML(h,ms,ro,()=>holBarHTML(h,ms,tb,hpast,ovEl,mem));
    else if(mem&&!holMemEdit)out+=holBookHTML(h,ms,tyM)+(tb.g&&gN?`<div class="hl-gl"><button type="button" class="hl-gl-b" data-hview="gifts">🎁 Presenter från ${h.y} (${gN})</button></div>`:'');
    else if(!ms.length)out+='<div class="card muted small">Inga tillfällen än.</div>';
    else if(ovOn)out+=holOvHTML(h,ms,hpast,tb);
    else{const sel=holSel(h,ms);selM=sel;
      if(!hpast)out+=holTodayHTML(h,false);
      const dishes=sel.groups.some(g=>g.k!=='g'&&g.items.length);const src=!dishes&&!ro?holLastSrc(h,L,sel):null;
      if(src&&holPick&&holPick.mid===sel.id)out+=holPickHTML(sel,src);
      else if(src)out+=holStartHTML(sel,src);
      else out+=holPlanCard(h,sel,ro,hpast);
      if(mem&&canWrite&&!holMemEdit&&dishes)out+=`<div class="hl-cpw"><button type="button" class="hl-cp" data-hcopy="${sel.id}">📋 Kopiera meny till ${tyM}</button></div>`;
      if(!(src&&holPick&&holPick.mid===sel.id)){
        const btnH='';
        let hintOff=false;try{hintOff=!!localStorage.getItem('matsedel-hlhint');}catch(e){}
        const hintH=''; // hjälptexten är borttagen (rörig)
        out+=btnH+hintH+holOptHTML(h,sel,ro);}
      if(!hpast)out+=holTodayHTML(h,true);
    }
    out+=(()=>{const p=window.__phT||'';window.__phT='';return p;})()+`<div class="hl-foot">${canWrite&&!tb.g&&!bookV?'<button type="button" class="btn small" data-htab="g">Slå på klappar och planering</button>':''}${canWrite&&!hpast&&selM?`<button type="button" class="btn small" data-hmed="${selM.id}">Ändra tillfälle</button>`:''}${mem&&canWrite?`<button type="button" class="btn small" data-hmemedit>${holMemEdit?'Klar med redigering':'Redigera minne'}</button>`:''}${canWrite&&!hpast&&!mem?'<button type="button" class="btn small" data-himp>Klistra in anteckning</button>':''}${canWrite&&(!mem||holMemEdit)?'<button type="button" class="btn small" data-hedit>Ändra högtid</button>':''}${h.bd&&canWrite&&!hpast?'<button type="button" class="btn small" data-hbimg>Byt bild</button>':''}</div>`;
  }
  if(false){const nS=h.shop.filter(x=>!x.done).length;out+=`<div style="height:70px"></div><button type="button" class="hl-fab sm" data-hshopo="1" aria-label="Inköpslista${nS?', '+nS+' kvar':''}">🛒${nS?`<b>${nS}</b>`:''}</button>`;}
  // ett öppet rättkort flyttas med till den nya sidan direkt, så att det inte blinkar till eller tappar det man skrivit
  const openCard=ieOpen&&(ieOpen.k==='hol'||ieOpen.k==='holadd')&&ieOpen.hid===h.id&&ieOpen.el.isConnected?ieOpen:null;
  const openFocus=openCard&&openCard.el.contains(document.activeElement)?document.activeElement:null;
  v.innerHTML=out+(window.__phT||'');window.__phT='';holTidy(v);holPhotosBind(v,h);
  if(openCard&&openCard.k==='holadd'){const a=holAddAnchor(openCard.mid,openCard.gid);if(a){a.after(openCard.el);if(openFocus)openFocus.focus({preventScroll:true});}}
  else if(openCard){const row=v.querySelector(`[data-iid="${openCard.id}"],[data-hed="${openCard.id}"]`),it=row&&row.closest('.hl-it');if(it)it.after(openCard.el);}
  {const row=v.querySelector('.hl-occrow'),on=row&&row.querySelector('.hl-oc.on');if(row){const key=h.id+'|'+(on?on.dataset.hocc:'');if(on&&!(holRowKey===key&&holRowSL!==null))row.scrollLeft=on.offsetLeft-row.clientWidth/2+on.offsetWidth/2;else if(holRowSL!==null)row.scrollLeft=holRowSL;holRowKey=key;holRowSL=row.scrollLeft;row.addEventListener('scroll',()=>{holRowSL=row.scrollLeft;},{passive:true});}}
  {const mn0=v.querySelector('.hl-pc')||v.querySelector('.hl-start');if(mn0&&holSwDir){mn0.classList.add(holSwDir>0?'hl-swn':'hl-swp');}holSwDir=0;
   {const onc=v.querySelector('.hl-oc.on');if(onc)for(const mn of v.querySelectorAll('.hl-pc,.hl-start')){const sid=onc.dataset.hocc;let x0=0,y0=0,t0=0,skip=false,rowT=false;mn.addEventListener('touchstart',e=>{const t=e.touches[0];x0=t.clientX;y0=t.clientY;t0=Date.now();skip=!!e.target.closest('.hl-pi.mv,input,textarea,.ie-card');rowT=!!e.target.closest('.hl-pi[data-iid]:not(.ro)');},{passive:true});
    mn.addEventListener('touchend',e=>{if(skip)return;const t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;if(rowT&&dx<0)return;if(Date.now()-t0>800||Math.abs(dx)<50||Math.abs(dx)<Math.abs(dy)*1.5)return;const ml=[...v.querySelectorAll('[data-hocc]')];const i=ml.findIndex(x=>x.dataset.hocc===sid)+(dx<0?1:-1);if(i<0||i>=ml.length)return;holOcc=ml[i].dataset.hocc;holOccName=ml[i].querySelector('b').textContent.toLowerCase();holSwDir=dx<0?1:-1;keepScroll(()=>renderHogtid(v));},{passive:true});}}
   if(canWrite)for(const row of v.querySelectorAll('.hl-pc .hl-pi[data-iid]:not(.ro):not(.mv)')){if(!holFind(holById(h.id)||h,row.dataset.iid))continue;let x0=0,y0=0,dx=0,on=false,lock=0;row.style.touchAction='pan-y';
    row.addEventListener('pointerdown',e=>{x0=e.clientX;y0=e.clientY;dx=0;on=true;lock=0;});
    row.addEventListener('pointermove',e=>{if(!on)return;const mx=e.clientX-x0,my=e.clientY-y0;if(!lock){if(Math.abs(mx)>12&&Math.abs(mx)>Math.abs(my)*1.5){lock=1;try{row.setPointerCapture(e.pointerId)}catch(_){}}else if(Math.abs(my)>10)lock=2;}
     if(lock!==1)return;e.stopPropagation();dx=Math.min(0,mx);row.style.transform=`translateX(${dx}px)`;row.style.opacity=String(Math.max(.3,1-Math.abs(dx)/240));row.style.color=dx<-90?'#b0573a':'';},true);
    const end=()=>{if(!on)return;on=false;if(lock!==1)return;const kc=ev=>{ev.stopPropagation();ev.preventDefault();};row.addEventListener('click',kc,true);setTimeout(()=>row.removeEventListener('click',kc,true),120);v._dragEnd=Date.now();row.style.transition='transform .15s,opacity .15s';
     if(dx<-90){row.style.transform='translateX(-110%)';row.style.opacity='0';setTimeout(()=>{const H=holById(h.id)||h;const f=holFind(H,row.dataset.iid);if(!f)return;const it=f.it;f.arr.splice(f.k,1);holSave(true);keepScroll(()=>renderHogtid(v));toastUndo((it.t||'Raden')+' borttagen',()=>{f.arr.splice(Math.min(f.k,f.arr.length),0,it);holSave(true);keepScroll(()=>renderHogtid(v));});},140);}
     else{row.style.transform='';row.style.opacity='';row.style.color='';}};
    row.addEventListener('pointerup',end);row.addEventListener('pointercancel',end);}}
  clearTimeout(window._holUT);{const left=8000-(Date.now()-holUndoAt);if(left>0&&holUndo.length)window._holUT=setTimeout(()=>{const b=v.querySelector('.hl-undo');if(b)b.remove();},left);}
  v._holDrop=(iid,dz,bid)=>{if(/^(gf|ck|th):/.test(dz)){holGMove(h.id,iid,dz,bid);keepScroll(()=>renderHogtid(v));return;}const H=holById(h.id);const rr=()=>keepScroll(()=>renderHogtid(v));if(!H){return;}const f=holFind(H,iid);const tg=holZone(H,dz);if(!f||!tg){rr();return;}const kOf=arr=>{for(const m of H.meals)for(const g of m.groups)if(g.items===arr)return g.k;return '';};const ck=k=>k==='g'||k==='a';if(ck(kOf(f.arr))!==ck(kOf(tg))){rr();return;}holMove(H,iid,dz,bid);holSave();rr();};
  setTimeout(()=>ieRestore(v),0);
  v._holEdit=(iid,it)=>{const H=holById(h.id)||h;if(holFind(H,iid)){holItemSheet(H,iid,()=>keepScroll(()=>renderHogtid(v)));return;}const gk=it&&it.dataset.gk;if(gk){const s=document.createElement('span');s.dataset[gk==='g'?'gedit':'tedit']=iid;v.appendChild(s);v._dragEnd=0;s.click();s.remove();}};
  if(!ro&&sub!=='i')holDrag(v,(a,b,c)=>v._holDrop&&v._holDrop(a,b,c));
  if(!ro&&sub!=='i')holGrpDrag(v,ids=>{const H=holById(h.id)||h;for(const m of H.meals){if(!m.groups.some(g=>g.id===ids[0]))continue;const food=m.groups.filter(g=>g.k!=='g');const ord=ids.map(i=>food.find(g=>g.id===i)).filter(Boolean);if(ord.length!==food.length)continue;m.groups=[...ord,...m.groups.filter(g=>g.k==='g')];m.ord=1;break;}holSave(true);keepScroll(()=>renderHogtid(v));});
  v.querySelectorAll('.hl-tdd').forEach(d=>d.ontoggle=()=>{holTdOpen=d.open;});
  v.onclick=e=>{{const t=e.target;const o=t.closest('[data-hovo]');if(o){const ms2=[...h.meals];const mm=ms2.find(x=>x.id===o.dataset.hovo);holOcc=o.dataset.hovo;holOccName=mm?mm.t.toLowerCase():'';holDet=true;holTab='food';holPick=null;renderHogtid(v);window.scrollTo(0,0);return;}if(t.closest('[data-hov]')){holDet=false;renderHogtid(v);window.scrollTo(0,0);return;}const sbt=t.closest('[data-hsub]');if(sbt){holSub=sbt.dataset.hsub;keepScroll(()=>renderHogtid(v));return;}if(t.closest('[data-hsubg]')){holSub='gifts';holDet=true;holTab='food';renderHogtid(v);window.scrollTo(0,0);return;}const vy=t.closest('[data-hvy]');if(vy){try{localStorage.setItem('matsedel-hl-vy',vy.dataset.hvy);}catch(_){}renderHogtid(v);return;}}if(holYClick(e,h,v,L,tyM))return;if(holGClick(e,h,v))return;if(holPlClick(e,h,v))return;if(holClick2(e,h,v,L))return;holClick(e,h,v);};
  if(typeof holPlBind==='function')holPlBind(v);
  v.onchange=e=>{if(typeof holPlChange==='function'&&holPlChange(e,h,v))return;const pt=e.target.closest('[data-ptm],[data-ptt]');if(pt){const H=holById(h.id)||h;const pid=pt.dataset.ptm||pt.dataset.ptt;const m=H.meals.find(mm=>(mm.plan||[]).some(x=>x.id===pid));const q=m&&m.plan.find(x=>x.id===pid);if(q){if(pt.dataset.ptm!==undefined)q.tm=pt.value;else if(pt.value.trim())q.t=pt.value.trim().slice(0,100);holSave(true);keepScroll(()=>renderHogtid(v));}return;}
    const sl=e.target.closest('[data-hys]');if(sl&&sl.value[0]==='+'){const y2=+sl.value.slice(1);const n=L.find(x=>x.y===y2)||holMakeBdYear(L,y2);goReplace('hogtid-'+n.id);}else if(sl&&sl.value!==h.id)goReplace('hogtid-'+sl.value);};
  v.onsubmit=e=>{if(holGSubmit(e,h,v))return;const pf=e.target.closest('[data-padd]');if(pf){e.preventDefault();const H=holById(h.id)||h;const m=H.meals.find(x=>x.id===pf.dataset.padd);const [ti,ii]=pf.querySelectorAll('input');const tx=ii.value.trim();if(!m||!tx)return;(m.plan=m.plan||[]).push({id:uid(),tm:ti.value,t:tx.slice(0,100)});holSave();keepScroll(()=>renderHogtid(v));return;}
    const f=e.target.closest('[data-hadd]');if(!f)return;e.preventDefault();const inp=f.querySelector('input');const t=inp.value.trim();if(!t)return;
    for(const {t:nm,q} of holSplitQ(t)){const ex=h.shop.find(x=>x.t.toLowerCase()===nm.toLowerCase()&&!x.done);if(ex){if(q&&!ex.q)ex.q=q;}else h.shop.push({id:uid(),t:nm.slice(0,80),loc:guessLoc(nm),done:false,...(q?{q:q.slice(0,30)}:{})});}
    holSave();keepScroll(()=>renderHogtid(v));const n=v.querySelector('[data-hadd] input');if(n)n.focus();};
}
let holPick=null,holMoveMode=false,holDet=true,holSub='todo';
function holOvHTML(h,ms,hpast,tb){const tdy=isoNow();let vy='grid';try{vy=localStorage.getItem('matsedel-hl-vy')==='line'?'line':'grid';}catch(_){}
  const L=ms.filter(m=>!/klapp|present|paket/i.test(m.t));
  const info=m=>{const gs=[...m.groups].filter(g=>g.k!=='g'&&g.k!=='a'&&g.items.length).sort((a,b)=>'mbga'.indexOf(a.k)-'mbga'.indexOf(b.k));const its=gs.flatMap(g=>g.items);const oi=occImg(m.t)||holImgFor(m.t);const ph=oi?`<img class="hl-ovph hl-ovocc" alt="" src="${oi}">`:its.filter(i=>dishArt(i.t,'')).slice(0,3).map((i,k)=>dartHTML(i.t,'','hl-ovph')).join('');return {gs,its,ph,past:!!(m.d&&m.d<tdy&&!hpast)};};
  const nxt=L.find(m=>m.d&&m.d>=tdy);
  let o='';
  if(!hpast)o+=holTodayHTML(h,false);
  const nn=L.reduce((n,m)=>n+info(m).its.length,0);
  o+=`<div class="hl-ovt"><span class="hl-ovr">${tb.g?'<button type="button" class="hl-ovg" data-hsubg aria-label="Presenter"><img class="hl-gimg" alt="" src="'+OCC_IMG.gift+'"></button>':''}<span class="hl-ovsw"><button type="button" data-hvy="grid" class="${vy==='grid'?'on':''}" aria-label="Rutnät">▦</button><button type="button" data-hvy="line" class="${vy==='line'?'on':''}" aria-label="Tidslinje">☰</button></span></span></div>`;
  const add=canWrite&&!hpast?'<button type="button" class="hl-ovadd" data-hnewocc>＋ Nytt tillfälle</button>':'';
  if(vy==='grid'){
    o+='<div class="hl-ovg2">'+L.map(m=>{const f=info(m);const lines=f.its.slice(0,3).map(i=>`<div class="hl-ovl">${esc(i.t)}</div>`).join('')+(f.its.length>3?`<div class="hl-ovl hl-ovmore">+ ${f.its.length-3} till</div>`:'');
      return `<button type="button" class="hl-mini${m===nxt?' nx':''}${f.past?' past':''}" data-hovo="${m.id}">${f.ph?`<span class="hl-ovphs">${f.ph}</span>`:''}${m.d?`<span class="hl-ovd">${esc(fmtDay(m.d))}</span>`:''}<b class="hl-ovn">${esc(m.t)}</b>${lines||'<span class="hl-ovl hl-ovmore">Tomt än – tryck för att planera</span>'}</button>`;}).join('')+'</div>';
  }else{
    o+='<div class="hl-tl">'+L.map(m=>{const f=info(m);const open=m===nxt;
      const dot=f.past?'done':(open?'now':'');
      let card;
      if(open){card=`<button type="button" class="hl-tlc open" data-hovo="${m.id}"><span class="hl-ovn">${esc(m.t)}</span><span class="hl-ovd2">${esc(leftTxt(m.d))} · ${f.its.length} ${f.its.length===1?'rätt':'rätter'}</span>${f.gs.map(g=>`<span class="hl-tlg"><span class="hl-mhd"><span>${esc(g.t)}</span></span>${g.items.slice(0,6).map(i=>`<span class="hl-ovl">${esc(i.t)}</span>`).join('')}${g.items.length>6?`<span class="hl-ovl hl-ovmore">+ ${g.items.length-6} till</span>`:''}</span>`).join('')||'<span class="hl-ovl hl-ovmore">Tomt än – tryck för att planera</span>'}</button>`;}
      else card=`<button type="button" class="hl-tlc" data-hovo="${m.id}"><span class="hl-tlt"><span><b class="hl-ovn">${esc(m.t)}</b><small>${f.its.length?f.its.slice(0,2).map(i=>esc(i.t)).join(' · ')+(f.its.length>2?' …':''):'Tomt än'}</small></span>${f.past?'<em>✓ klar</em>':''}</span>${f.ph?`<span class="hl-ovphs">${f.ph}</span>`:''}</button>`;
      return `<div class="hl-tli"><span class="hl-tld">${m.d?esc(fmtDay(m.d)):''}</span><span class="hl-tlr"><i class="${dot}"></i><u></u></span>${card}</div>`;}).join('')+'</div>';
  }
  return o+add+(hpast?'':holTodayHTML(h,true));}
const OCC_IMG={...window.HOG_BILDER};
const HOL_IMG={"pask": window.HOG_BILDER.pask, "mids": window.HOG_BILDER.mids, "kraft": "bilder/hogtid/ikon/kraft.jpg", "hallow": window.HOG_BILDER.hallow, "thanks": window.HOG_BILDER.thanks, "semla": window.HOG_BILDER.semla, "bd1": window.HOG_BILDER.bd1, "bd2": window.HOG_BILDER.bd2, "bd3": window.HOG_BILDER.bd3, "bd4": window.HOG_BILDER.bd4, "bdg": "bilder/hogtid/ikon/bdg.jpg"};
function holImgFor(t){const s=String(t||'').toLowerCase();if(/^jul(\b|$)/.test(s))return OCC_IMG.jul;if(/påsk/.test(s))return HOL_IMG.pask;if(/midsommar/.test(s))return HOL_IMG.mids;if(/kräft/.test(s))return HOL_IMG.kraft;if(/halloween/.test(s))return HOL_IMG.hallow;if(/thanksgiving/.test(s))return HOL_IMG.thanks;if(/fettis|semla/.test(s))return HOL_IMG.semla;if(/nyår/.test(s))return OCC_IMG.nyar;return occImg(s)||'';}
function bdKid(n){try{const h=(home.hol||[]).find(x=>x.bd&&x.bd.n===n);if(h)return holBdAge(h.bd.b,isoNow())<18;}catch(e){}return true;}
function bdImgFor(n,im){if(im&&HOL_IMG[im])return HOL_IMG[im];try{const kid=bdKid(n);const ns=[...new Set((home.hol||[]).filter(x=>x.bd&&x.bd.n&&bdKid(x.bd.n)===kid).map(x=>x.bd.n))].sort((a,b)=>a.localeCompare(b,'sv'));const ix=ns.indexOf(n);if(ix>=0)return HOL_IMG[(kid?['bd1','bd2']:['bd3','bd4'])[ix%2]];}catch(e){}return bdImgFor0(n);}
function bdImgFor0(n){const k=['bd1','bd2','bd3','bd4'][[...String(n||'')].reduce((x,ch)=>x+ch.charCodeAt(0),0)%4];return HOL_IMG[k];}
// Namn på dagen → uppladdad bild (utöver advent, lucia, jul och nyår nedan)
const OCC_NAMN=[[/tretton(dag|dedag)/,'trettondag'],[/annandag jul/,'annandag'],[/skärtorsdag/,'skartorsdag'],[/långfredag/,'langfredag'],[/hjärtans/,'hjartan'],[/våffel/,'vaffel'],[/valborg/,'valborg'],[/mors ?dag/,'morsdag'],[/nationaldag/,'national'],[/kanelbull/,'kanelbulle'],[/helgon/,'helgon'],[/fars ?dag/,'farsdag']];
// Bilden för en viss dag: Lucia går före adventsbilden när de infaller samtidigt
function holDayImg(iso,t){return String(iso).slice(5)==='12-13'?OCC_IMG.lucia:holImgFor(t);}
// Skarp version till helbildskortet (bilder/hogtid/); äldre inbyggda bilder används som de är
function holHeroSrc(src){const B=window.HOG_BILDER;const k=Object.keys(B).find(x=>B[x]===src);return k?`bilder/hogtid/${k}.jpg`:src;}
function occImg(t){const s=String(t||'').toLowerCase();let k=null;const nm=OCC_NAMN.find(x=>x[0].test(s));if(nm)return OCC_IMG[nm[1]]||'';
  
if(/(1:?a|första)\s*advent/.test(s))k='a1';else if(/(2:?a|andra)\s*advent/.test(s))k='a2';else if(/(3:?e|tredje)\s*advent/.test(s))k='a3';else if(/(4:?e|fjärde)\s*advent/.test(s))k='a4';
  else if(/lucia/.test(s))k='lucia';else if(/upp(e)?sitt/.test(s))k='upps';else if(/julafton/.test(s))k='jul';else if(/juldag/.test(s))k='dag';else if(/nyår/.test(s))k='nyar';
  return k?OCC_IMG[k]:'';}
function holBarHTML(h,ms,tb,hpast,noG,keepK){const tdy=isoNow();const sel=ms.length?holSel(h,ms):null;const food=holTab!=='gifts';
  const si=ms.length?Math.max(0,ms.findIndex(m=>sel&&m.id===sel.id)):0;const chips=tb.f&&ms.length?ms.map((m,ix)=>(()=>{const isPast=m.d&&m.d<tdy&&!hpast,isOn=food&&m.id===sel.id;const f=m.groups.filter(g=>g.k!=='g'&&g.k!=='a').flatMap(g=>g.items).find(i=>dishArt(i.t,''));return `<button type="button" class="hl-oc hh-pill${isOn?' on':''}${isPast&&!isOn?' past':''}" data-hocc="${m.id}"><b>${esc(m.t)}</b>${isPast?' <i>✓</i>':''}</button>`;})()).join('')+(canWrite&&!hpast?'<button type="button" class="hl-oc add" data-hnewocc aria-label="Nytt tillfälle">＋</button>':''):'';
  if(!tb.g||noG||!keepK)return chips?`<div class="hl-occrow">${chips}</div>`:'';
  holG(h);const all=h.gifts.flatMap(p=>p.items);const dn=all.filter(i=>i.st===2).length;
  const k=`<button type="button" class="hl-oc hh-pill hl-kchip${food?'':' on'}" data-hview="gifts" aria-label="${h.ic==='🎄'?'Klappar':'Presenter'}${all.length?', '+dn+' av '+all.length+' klara':''}" title="${h.ic==='🎄'?'Klappar':'Presenter'}">🎁 ${h.ic==='🎄'?'Klappar':'Presenter'}</button>`;
  if(!chips)return '';
  return `<div class="hl-occrow">${chips}${k}</div>`;}
// Helbild överst på högtidssidan (som receptvyn): följer valt tillfälle, titeln ligger på bilden
function holHeroHTML(h,ms){const sel=ms.length?holSel(h,ms):null;let s=holTab==='gifts'&&!(h.bd&&h.bd.b&&false)&&(h.bd?HOL_IMG.bdg:OCC_IMG.gift)||(h.bd?bdImgFor(h.bd.n,h.bd.im):((sel&&occImg(sel.t))||holImgFor(h.t)||''));
  // Juldagen får samma granbild som julafton i helbilden (kalendern behåller sin egen)
  if(s===OCC_IMG.dag)s=OCC_IMG.jul;const big=s?holHeroSrc(s):'';
  const T=document.getElementById('title'),S=document.getElementById('subtitle');
  return `<div class="hh-hero">${s?`<img class="hh-img${s===OCC_IMG.dag?' z-dag':''}" alt="" src="${big}"${big!==s?` onerror="this.onerror=null;this.src='${s}'"`:''}>`:`<span class="hh-em">${esc(h.ic||'🎄')}</span>`}<div class="hh-tt"><h1>${esc(T?T.textContent:h.t)}</h1>${S&&S.textContent?`<small>${esc(S.textContent)}</small>`:''}</div></div>`;}
function holLastSrc(h,L,sel){const key=holOccKey(sel.t);const prev=L.filter(x=>x.y<h.y).sort((a,b)=>b.y-a.y);
  for(const x of prev){const m=x.meals.find(mm=>holOccKey(mm.t)===key&&mm.groups.some(g=>g.k!=='g'&&g.items.length));if(m)return {h:x,m,n:prev.filter(z=>z.meals.some(mm=>holOccKey(mm.t)===key)).length};}return null;}
function holStartHTML(sel,src){const its=src.m.groups.filter(g=>g.k!=='g'&&g.k!=='a').flatMap(g=>g.items);const sh=its.slice(0,5).map(i=>esc(i.t)).join(' · ');
  return `<div class="hl-start"><div class="hl-sth">${esc(sel.t)} är tom än</div><div class="hl-sts">${src.n>1?`Ni har ${esc(sel.t.toLowerCase())} från ${src.n} tidigare år i appen.`:`Ni har ${esc(sel.t.toLowerCase())} från ${src.h.y} i appen.`} Vill ni börja från förra gången?</div>
  <div class="hl-stb2"><div class="hl-sty">${esc(src.m.t)} ${src.h.y}</div><div class="hl-stl">${sh}${its.length>5?` <span class="muted">+ ${its.length-5} till</span>`:''}</div><button type="button" class="hl-pb pri wide" data-hstart>Börja från ${src.h.y}</button></div>
  <div class="hl-stalt"><button type="button" class="hl-pb" data-hideas>Andra år</button><button type="button" class="hl-pb" data-hfirst="${sel.id}">Börja tomt</button></div></div>`;}
function holPickHTML(sel,src){const S=holPick.set;const gs=src.m.groups.filter(g=>g.k!=='g'&&g.items.length);const n=S.size;
  return `<div class="hl-start hl-pick"><div class="hl-pkh"><button type="button" class="hl-pkb" data-hpback aria-label="Tillbaka">‹</button><b>${esc(src.m.t)} ${src.h.y}</b><span></span></div><div class="hl-sts" style="text-align:center">Välj det ni vill ha med i år</div>
  ${gs.map(g=>{const ids=g.items.map(i=>i.id);const all=ids.every(k=>S.has(k));return `<div class="hl-pkg"><span>${esc(g.t)}</span><button type="button" data-hpall="${ids.join(',')}">${all?'Avmarkera':'Välj alla'}</button></div>${g.items.map(i=>`<button type="button" class="hl-pki${S.has(i.id)?' on':''}" data-hpk="${i.id}"><span class="hl-pkc">${S.has(i.id)?'✓':''}</span><span>${esc(i.t)}</span></button>`).join('')}`;}).join('')}
  <button type="button" class="hl-pb pri wide" data-hpgo${n?'':' disabled'}>${n?`Lägg till ${n} ${n===1?'rätt':'rätter'}`:'Välj minst en rätt'}</button></div>`;}
function holPlanCard(h,sel,ro,hpast){const ed=canWrite&&!hpast&&!ro;const secs=[...sel.groups].filter(g=>g.k!=='g').sort((a,b)=>sel.ord?sel.groups.indexOf(a)-sel.groups.indexOf(b):'mbag'.indexOf(a.k)-'mbag'.indexOf(b.k));
  const any=secs.some(g=>g.items.length);
  const row=(i,k)=>{const who=i.who?`<small class="hl-pw">${esc(i.who)}</small>`:'';const lk=i.link?` <a class="hl-lk" href="${esc(i.link)}" target="_blank" rel="noopener" aria-label="Länk">🔗</a>`:'';
    if(!ed)return `<div class="hl-it hl-pi ro${k==='a'?' act':''}" data-iid="${i.id}">${esc(i.t)}${who}${lk}</div>`;
    if(holMoveMode)return `<div class="hl-it hl-pi mv${k==='a'?' act':` s${i.st||0}`}" data-iid="${i.id}" data-hed="${i.id}" role="button" tabindex="0"><button type="button" class="hl-h" aria-label="Dra för att flytta ${esc(i.t)}">⋮⋮</button><span class="hl-pit">${esc(i.t)}</span><i class="hl-ch" aria-hidden="true">›</i></div>`;
    if(k==='a')return `<div class="hl-it hl-pi act${i.st===2?' s2':''}" data-iid="${i.id}" data-hact="${i.id}" role="button" tabindex="0">${esc(i.t)}${who}${lk}</div>`;
    const st=i.st||0;return `<div class="hl-it hl-pi s${st}" data-iid="${i.id}" data-hst="${i.id}" role="button" tabindex="0" aria-label="${esc(i.t)}: ${['planerad','allt hemma','klar'][st]}. Tryck för att ändra">${esc(i.t)}${who}${lk}</div>`;};
  let o=`<div class="hl-pc${holMoveMode?' moving':''}">${ed&&!holMoveMode?`<button type="button" class="hl-mvb hl-addb" data-hplus="${sel.id}" aria-label="Lägg till rätt" title="Lägg till rätt"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>`:''}${ed?`<button type="button" class="hl-mvb${holMoveMode?' on':''}" data-hmove aria-label="${holMoveMode?'Klar med redigering':'Redigera'}" title="Redigera">${holMoveMode?'Klar':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>'}</button>`:''}${holMoveMode?`<div class="hl-mvhint">Tryck på en rätt för att ändra den · håll in och dra för att flytta rätter eller rubriker · tryck på en rubrik för att byta namn</div><div class="hl-edl"><button type="button" data-hegt="hmed:${sel.id}">Ändra tillfälle</button><button type="button" data-hegt="hedit">Ändra högtid</button></div>`:''}<div class="hl-mk">Meny</div><div class="hl-mtt">${esc(sel.t)}</div>${sel.d?`<div class="hl-mdt">${holLongDate(sel.d)}${!hpast&&holCd(sel.d)?' · '+holCd(sel.d)+holAgeTx(sel):''}</div>`:''}`;
  if(!secs.length||(!any&&!ed))o+=`<div class="hl-mempty">Inget planerat än</div>${ed?`<button type="button" class="hl-first" data-hfirst="${sel.id}">+ Lägg till första rätten</button>`:''}`;
  const egs=[];
  for(const g of secs){if(!ed&&!g.items.length)continue;if(ed&&any&&!holMoveMode&&!g.items.length){egs.push(g);continue;}
    o+=`<div class="hl-mpg${g.k==='a'?' hl-mpga':''}" data-gid="${g.id}"><div class="hl-mhd">${ed?`<button type="button" class="hl-gt2" data-hged="${g.id}">${esc(g.t)}</button>${holMoveMode?`<span class="hl-gc"><button type="button" data-hgdel="${g.id}" aria-label="Ta bort rubriken ${esc(g.t)}">✕</button></span>`:''}`:`<span>${esc(g.t)}</span>`}</div><div class="hl-mpl${ed?' hl-dz':''}"${ed?` data-dz="g:${g.id}"`:''}>${g.items.map(i=>row(i,g.k)).join('')}</div></div>`;}
  {const vb=any?`<button type="button" class="hl-pb pri hl-vis" data-hserve="${sel.id}">Visa menyn</button>`:'';
  if(ed&&secs.length)o+=`<div class="hl-genw" data-hgen="${sel.id}"><button type="button">+ Lägg till rätt</button></div>`;
  if(ed||vb)o+=`<div class="hl-cbot">${ed?'<button type="button" class="hl-newg" data-hnewh>+ Ny rubrik</button>':'<span></span>'}<span class="hl-cbr">${ed&&holUndo.length&&Date.now()-holUndoAt<8000?'<button type="button" class="hl-undo" data-hundo>↶ Ångra</button>':''}${vb}</span></div>`;}
  return o+`</div>`;}
function holServe(m){const gs=[...m.groups].filter(g=>g.k!=='g'&&g.items.length).sort((a,b)=>'mbag'.indexOf(a.k)-'mbag'.indexOf(b.k));
  const d=document.createElement('div');d.className='hl-serve';d.setAttribute('role','dialog');d.setAttribute('aria-label','Meny');
  d.innerHTML=`<div class="hs-in"><div class="hs-k">Meny</div><div class="hs-t">${esc(m.t)}</div><div class="hs-o">✦</div>${gs.map(g=>`<div class="hs-g${g.k==='a'?' a':''}">${esc(g.t)}</div>${g.items.map(i=>`<div class="hs-i">${esc(i.t)}</div>`).join('')}`).join('')}<div class="hs-end"><span></span>✦<span></span></div></div><div class="hs-x">Tryck för att stänga</div>`;
  const close=()=>{d.classList.add('out');setTimeout(()=>d.remove(),200);document.removeEventListener('keydown',kd);};const kd=e=>{if(e.key==='Escape')close();};
  d.onclick=close;document.addEventListener('keydown',kd);d._layer=true;layerOpen();document.body.appendChild(d);}
function holAddSheet(hid,mid,gid,re){const H0=holById(hid);if(!H0)return;const L=(holCatList().find(c=>c.L.includes(H0))||{L:[H0]}).L;const nm=x=>String(x).toLowerCase().trim();
  const lv=()=>{const H=holById(hid);const M=H&&H.meals.find(x=>x.id===mid);const G=M&&gid?M.groups.find(x=>x.id===gid):null;return {H,M,G};};
  const {M:M0,G:G0}=lv();if(!M0)return;const P=holPastItems(H0,L,M0);const k0=G0?G0.k:'';const hc=G0?holHeadCats(G0.t,G0.k):null;
  const getItems=()=>P.items.map((it,ix)=>({...it,ix})).filter(x=>G0?(k0==='g'?x.cat==='gor':k0==='a'?x.cat==='akt':x.cat!=='gor'&&x.cat!=='akt'):true);let items=getItems();
  let sel=null;const more=new Set();const added=new Map();let allc=false,moreAll=false;
  const bg=sheet(`<h2>${G0?'Lägg till i '+esc(G0.t):'💭 Idéer till '+esc(M0.t)}</h2><form class="hl-sform" id="hsf"><input placeholder="${k0==='g'?'Skriv en uppgift…':k0==='a'?'Skriv en aktivitet…':'Skriv en rätt…'}" autocomplete="off" enterkeyhint="done"><button type="submit" class="btn primary hl-calm">Lägg till</button></form><div class="hl-sug" id="hss"></div><div class="hl-okl" id="hso"></div><div class="hl-pt">Idéer${P.earlier?' från tidigare år':''}</div><div class="hl-fch" id="hif"></div><div id="hib"></div><button type="button" class="hl-more" id="hsort">⚙️ Hantera idéer – ändra, ta bort, lägg till</button><div class="hl-stk"><button type="button" class="btn primary hl-done" data-close style="width:100%">Klar</button></div>`,'Lägg till');
  const inp=bg.querySelector('#hsf input'),box=bg.querySelector('#hss'),ok=bg.querySelector('#hso');const hist=new Set(P.items.filter(x=>!x.cur).map(x=>nm(x.t)));
  const names=items.filter(x=>k0?true:(x.cat!=='gor'&&x.cat!=='akt')).map(x=>x.t);
  const addT=(t,cat,link,viaInput)=>{t=String(t).trim();if(!t)return;const {M,G}=lv();if(!M)return;const g=G||holTargetGroup(M,cat||holDishCat(t,null),true);const nid=holPutDish(g,t,link);added.set(nm(t),{g:g.t,id:nid});holSave();re();ok.innerHTML=`✓ <b>${esc(t.slice(0,60))}</b> tillagd i ${esc(g.t)}`;inp.value='';box.innerHTML='';draw();if(viaInput)inp.focus({preventScroll:true});};
  bg.querySelector('#hsf').onsubmit=e=>{e.preventDefault();addT(inp.value,null,'',true);};
  inp.oninput=()=>{const q=inp.value.trim().toLowerCase();if(!q){box.innerHTML='';return;}const R=[...new Set(names)].filter(n=>n.toLowerCase().includes(q)).sort((a,b)=>(nm(b).startsWith(q)?1:0)-(nm(a).startsWith(q)?1:0)).slice(0,6);box.innerHTML=R.map((n,i)=>`<button type="button" class="hl-sgb" data-i="${i}">${esc(n)}</button>`).join('');box.querySelectorAll('button').forEach(b=>b.onclick=()=>{const n=R[+b.dataset.i];const it=P.items.find(x=>nm(x.t)===nm(n));addT(n,it&&it.cat,it&&it.link,true);});};
  const yb=it=>{const n=it.ys?it.ys.size:0;return n?` <small class="hl-sn">${n===1?[...it.ys][0]:n+' år'}</small>`:'';};
  function draw(){items=getItems();const {M}=lv();let present=HOL_CATS2.filter(([c])=>items.some(x=>x.cat===c));const hidden=hc&&!allc?present.filter(([c])=>!hc.includes(c)):[];if(hc&&!allc)present=present.filter(([c])=>hc.includes(c));else if(hc)present=[...present.filter(([c])=>hc.includes(c)),...present.filter(([c])=>!hc.includes(c))];
    const sec=present.map(([c,ic,lab])=>{const all=items.filter(x=>x.cat===c);if(!all.length)return '';const lim=more.has(c)?all.length:8;
      return `<div class="hl-pg"><div class="hl-pgh">${esc(lab)}</div><div class="hl-pps">${all.slice(0,lim).map(it=>{const ad=added.get(nm(it.t));const w=holHas(M,it.t);const at=ad||(w&&w.t);return at?(ad?`<button type="button" class="hl-pp on" data-un="${esc(nm(it.t))}" aria-label="Ta bort igen">${esc(it.t)} ✓</button>`:`<span class="hl-pp on st">${esc(it.t)} ✓</span>`):`<button type="button" class="hl-pp" data-hi="${it.ix}">${esc(it.t)}</button>`;}).join('')}${all.length>lim?`<button type="button" class="hl-pp more" data-m="${c}">+ ${all.length-lim} till</button>`:''}</div></div>`;}).join('');
    bg.querySelector('#hif').innerHTML='';
    bg.querySelector('#hib').innerHTML=(sec||'<div class="card muted small">Inga idéer här än. Skriv en egen ovan.</div>')+(hidden.length?'<button type="button" class="hl-gl-b" data-allc="1" style="display:block;margin:6px auto">Visa andra kategorier</button>':'')+(hc&&allc?'<button type="button" class="hl-gl-b" data-allc="0" style="display:block;margin:6px auto">Bara '+esc(G0.t)+'</button>':'');
    bg.querySelectorAll('[data-allc]').forEach(b=>b.onclick=()=>{allc=b.dataset.allc==='1';draw();});
    bg.querySelectorAll('[data-fall]').forEach(b=>b.onclick=()=>{if(present.every(([c])=>sel.has(c)))sel=new Set();else sel=new Set(present.map(x=>x[0]));draw();});
    bg.querySelectorAll('[data-f]').forEach(b=>b.onclick=()=>{const c=b.dataset.f;if(sel.has(c))sel.delete(c);else sel.add(c);draw();});
    bg.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{more.add(b.dataset.m);draw();});
    bg.querySelectorAll('[data-hi]').forEach(b=>b.onclick=()=>{const it=P.items[+b.dataset.hi];addT(it.t,it.cat,it.link,false);});
    bg.querySelectorAll('[data-un]').forEach(b=>b.onclick=()=>{const k=b.dataset.un;const ad=added.get(k);if(!ad)return;const {M}=lv();if(M){for(const g of M.groups){const ix=g.items.findIndex(x=>x.id===ad.id);if(ix>=0){g.items.splice(ix,1);break;}}}added.delete(k);holSave();re();ok.innerHTML='';draw();});
    const sb=bg.querySelector('#hsort');if(sb)sb.onclick=()=>holManageSheet(P,()=>draw());}
  draw();if(G0)setTimeout(()=>inp.focus({preventScroll:true}),80);}
function holHcatSet(key,patch){const hc=home.hcat;let e=hc.find(x=>x.t===key);if(!e){e={t:key,c:patch.c||'ovr'};hc.push(e);}Object.assign(e,patch);saveHome('hcat');}
function holManageSheet(P,onChange){const bg=sheet('<h2>⚙️ Hantera idéer</h2><div id="hmb"></div>','Hantera idéer');
  const draw=()=>{const rows=P.items.map((it,ix)=>({it,ix})).sort((a,b)=>HOL_CATS2.findIndex(c=>c[0]===a.it.cat)-HOL_CATS2.findIndex(c=>c[0]===b.it.cat)||a.it.t.localeCompare(b.it.t,'sv'));
    const opts=sel=>HOL_CATS2.map(([c,ic,lab])=>`<option value="${c}"${sel===c?' selected':''}>${ic} ${lab}</option>`).join('');
    bg.querySelector('#hmb').innerHTML=`<p class="hint" style="margin:0 2px 8px">Lägg till egna idéer, byt namn, flytta till rätt kategori eller ta bort. Ändringarna sparas.</p><form class="hl-sform hl-mf" id="hmf"><input placeholder="Ny idé…" autocomplete="off"><select class="hl-sel">${opts('varmt')}</select><button type="submit" class="btn primary">Lägg till idé</button></form><div class="hl-card" style="margin-top:10px">${rows.map(({it,ix})=>`<div class="hl-mrow"><input class="hl-mi" value="${esc(it.t)}" data-mx="${ix}" aria-label="Idé"><select class="hl-sel" data-sx="${ix}" aria-label="Kategori">${opts(it.cat)}</select><button type="button" class="hl-x" data-dx="${ix}" aria-label="Ta bort">✕</button></div>`).join('')||'<div class="muted small" style="padding:8px">Inga idéer.</div>'}</div><div class="hl-stk"><div class="hl-ub" id="hmu" hidden></div><button type="button" class="btn primary" data-close style="width:100%">Klar</button></div>`;
    {const mf=bg.querySelector('#hmf'),ms=mf.querySelector('select');let man=false;ms.onchange=()=>{man=true;};mf.querySelector('input').oninput=e=>{if(man)return;const t=e.target.value.trim();if(t)ms.value=holDishCat(t,null);};}
    bg.querySelector('#hmf').onsubmit=e=>{e.preventDefault();const inp=e.target.querySelector('input');const t=inp.value.trim();if(!t)return;const c=e.target.querySelector('select').value;const key=hidNorm(t);const ex=P.items.find(x=>x.key===key);if(ex){ex.cat=c;}else P.items.push({t,key,cat:c,n:0,cur:true,custom:true,link:''});holHcatSet(key,{c,d:t,u:1,h:undefined});delete home.hcat.find(x=>x.t===key).h;onChange();draw();};
    bg.querySelectorAll('[data-sx]').forEach(sl=>sl.onchange=()=>{const it=P.items[+sl.dataset.sx];it.cat=sl.value;holHcatSet(it.key||hidNorm(it.t),{c:sl.value});onChange();});
    bg.querySelectorAll('[data-mx]').forEach(inp=>inp.onchange=()=>{const it=P.items[+inp.dataset.mx];const v=inp.value.trim();if(!v){inp.value=it.t;return;}it.t=v;holHcatSet(it.key||hidNorm(it.t),{c:it.cat,d:v});onChange();});
    bg.querySelectorAll('[data-dx]').forEach(b=>b.onclick=()=>{const ix=+b.dataset.dx;const it=P.items[ix];const key=it.key||hidNorm(it.t);if(it.custom){home.hcat=home.hcat.filter(x=>x.t!==key);saveHome('hcat');}else holHcatSet(key,{c:it.cat,h:1});P.items.splice(ix,1);dels.push({ix,it,key});onChange();draw();showU();});};
  const dels=[];let ut=0;
  const showU=()=>{const b=bg.querySelector('#hmu');if(!b)return;const d=dels[dels.length-1];if(!d){b.hidden=true;return;}b.hidden=false;b.innerHTML='<span></span><button type="button">↶ Ångra</button>';b.firstChild.textContent='”'+d.it.t+'” borttagen';
    b.querySelector('button').onclick=()=>{const {ix,it,key}=dels.pop();if(it.custom){home.hcat.push({t:key,c:it.cat,d:it.t,u:1});saveHome('hcat');}else{const e=home.hcat.find(x=>x.t===key);if(e){delete e.h;saveHome('hcat');}}P.items.splice(Math.min(ix,P.items.length),0,it);onChange();draw();showU();};
    clearTimeout(ut);ut=setTimeout(()=>{dels.length=0;showU();},15000);};
  draw();}
function holShopSheet(hid,mid,re){const H0=holById(hid);if(!H0)return;const H=()=>holById(hid);
  let view='cat',online=false;try{view=localStorage.getItem('holShopView')==='occ'?'occ':'cat';online=localStorage.getItem('holOnline')==='1';}catch(e){}
  let oF=null;const exp=new Set();let qd='',cartOpen=false,menuOpen=false,addOcc='';const added={};
  const ms0=()=>[...H().meals].sort((a,b)=>(a.d||'9').localeCompare(b.d||'9'));
  const occOf=(h,i)=>i.occ&&h.meals.some(m=>m.id===i.occ)?i.occ:'';
  const whole=h=>h.ic==='🎂'?'Hela kalaset':'Hela '+(h.ic==='🎄'?'julen':holBase(h).toLowerCase());
  const nameOf=(h,k)=>k?(h.meals.find(m=>m.id===k)||{t:''}).t:whole(h);
  const bg=holPop(`<div id="hsmain"><div class="hl-shh2"><h2>Inköpslista</h2><span class="hl-shn" id="hst"></span><button type="button" class="hl-shmo" id="hsmo" aria-label="Mer"><svg class="dots3" viewBox="0 0 24 24" aria-hidden="true"><circle cx="5" cy="12" r="2" fill="currentColor"/><circle cx="12" cy="12" r="2" fill="currentColor"/><circle cx="19" cy="12" r="2" fill="currentColor"/></svg></button></div><form class="hl-sf2" id="hsf"><input placeholder="Lägg till, t.ex. 3 grädde" autocomplete="off" enterkeyhint="done" aria-label="Lägg till vara"><select id="hso" class="hl-occsel" aria-label="Tillfälle"></select><button type="submit" class="hl-sfgo" aria-label="Lägg till">＋</button></form><button type="button" class="hl-frommenu" id="hfm">＋ Hämta ingredienser från menyn</button><div id="hsmn" hidden></div><div id="hsl"></div><div hidden><button type="button" id="hon"></button><button type="button" id="hcp"></button><button type="button" id="hcl"></button></div><div class="tagbtns hl-stk"><button class="btn primary" data-close style="width:100%">Klar</button></div></div><div id="hspick" hidden></div>`,'Inköp');
  const inp=bg.querySelector('#hsf input');
  const merge=(items,kf)=>{const h=H();const M=new Map();for(const i of items){const k=kf(i);let e=M.get(k);if(!e)M.set(k,e={t:i.t,cat:holCatOf(i),ids:[],occ:[],qs:[],parts:[],done:true});if(i.q)e.qs.push(i.q);e.ids.push(i.id);const o=occOf(h,i);e.parts.push({id:i.id,o,q:i.q||'',done:!!i.done});if(!e.occ.includes(o))e.occ.push(o);if(!i.done)e.done=false;}return [...M.values()];};
  const nk=i=>i.t.toLowerCase().trim();
  const dish=(i,m)=>`<button type="button" class="hl-shd${qd===i.id?' on':''}" data-sc="${i.id}"><span>${esc(i.t)}</span><em>${added[i.id]?'✓ '+added[i.id]:'＋ varor'}</em></button>${qd===i.id?`<form class="hl-qi" data-qf="${i.id}" data-qm="${m.id}"><input placeholder="t.ex. 2 grönkål, flingsalt" autocomplete="off" enterkeyhint="next"><button type="submit" class="btn small">Lägg till</button></form><button type="button" class="hl-ql" data-qr="${i.id}">Receptförslag…</button>`:''}`;
  const draw=()=>{const h=H();if(!h)return;const sh=bg.querySelector('.sheet');sh.classList.toggle('hl-onl',online);

    bg.querySelectorAll('[data-sv]').forEach(b=>b.classList.toggle('on',b.dataset.sv===view));
    const so=bg.querySelector('#hso');so.innerHTML=`<option value="">${esc(whole(h))}</option>`+ms0().filter(m=>!m.d||m.d>=isoNow()).map(m=>`<option value="${m.id}">${esc(m.t)}</option>`).join('');so.value=addOcc;
    bg.querySelector('#hst').textContent=h.shop.filter(i=>!i.done).length?h.shop.filter(i=>!i.done).length+' kvar':'';{const fm=bg.querySelector('#hfm');if(fm)fm.hidden=!ms0().some(m=>m.groups.some(g=>g.k!=='g'&&g.k!=='a'&&g.items.length));}
    const mm=ms0().map(m=>{const its=m.groups.filter(g=>g.k!=='g'&&g.k!=='a').flatMap(g=>g.items);return its.length?`<div class="hl-shg">${esc(m.t)}</div>${its.map(i=>dish(i,m)).join('')}`:'';}).join('');
    const mn=bg.querySelector('#hsmn');mn.innerHTML=mm?`<details class="hl-shm" id="hsmd"${menuOpen?' open':''}><summary>Lägg till från menyn</summary>${mm}</details>`:'';
    {const d=bg.querySelector('#hsmd');if(d)d.ontoggle=()=>{menuOpen=d.open;};}
    mn.querySelectorAll('[data-sc]').forEach(b=>b.onclick=()=>{qd=qd===b.dataset.sc?'':b.dataset.sc;menuOpen=true;draw();const ni=mn.querySelector('.hl-qi input');if(ni)ni.focus();});
    mn.querySelectorAll('[data-qr]').forEach(b=>b.onclick=()=>holCart(H(),b.dataset.qr,()=>{draw();re();}));
    mn.querySelectorAll('[data-qf]').forEach(f=>f.onsubmit=e=>{e.preventDefault();const names=holSplitQ(f.querySelector('input').value);const hh=H();const occ=f.dataset.qm;for(const {t,q} of names){const ex=hh.shop.find(x=>x.t.toLowerCase()===t.toLowerCase()&&!x.done&&(x.occ||'')===occ);if(ex){if(q&&!ex.q)ex.q=q;}else hh.shop.push({id:uid(),t:t.slice(0,80),loc:guessLoc(t),done:false,...(q?{q:q.slice(0,30)}:{}),...(occ?{occ}:{})});}
      if(names.length){added[f.dataset.qf]=(added[f.dataset.qf]||0)+names.length;holSave();}
      const all=[...mn.querySelectorAll('[data-sc]')].map(x=>x.dataset.sc);qd=all[all.indexOf(f.dataset.qf)+1]||'';draw();re();const ni=mn.querySelector('.hl-qi input');if(ni)ni.focus();});
    const li=(x,tag)=>{const xk=nk(x),ex=x.ids.length>1&&x.occ.length>1,op=ex&&exp.has(xk);const lab=esc([x.ids.length>1?'× '+x.ids.length:'',x.qs.join(' + ')].filter(Boolean).join(' · '));
      const row=`<div class="hl-it${x.done?' d':''}"${online?` data-rk="${x.ids.join(',')}"`:''}><button type="button" class="hl-b${x.done?' on':''}" data-sk="${x.ids.join(',')}" aria-label="${x.done?'Ångra köpt':'Köpt'}">${x.done?'✓':''}</button><span class="hl-t" ${online?'':ex?`data-ex="${esc(xk)}"`:`data-se="${x.ids.join(',')}"`}>${esc(x.t)}${(x.ids.length>1||x.qs.length)?` <em class="hl-q">${lab}</em>`:''}${ex?`<i class="hl-chv" data-ex="${esc(xk)}">${op?'▾':'▸'}</i>`:''}</span>${tag?`<em class="hl-tg">${x.occ.map(o=>esc(nameOf(h,o))).join(', ')}</em>`:''}<button type="button" class="hl-x" data-sd="${x.ids.join(',')}" aria-label="Ta bort">✕</button></div>`;
      return row+(op?`<div class="hl-sub">${x.parts.map(pt=>`<div class="hl-it hl-sr${pt.done?' d':''}"${online?` data-rk="${pt.id}"`:''}><button type="button" class="hl-b${pt.done?' on':''}" data-sk="${pt.id}">${pt.done?'✓':''}</button><span class="hl-t"${online?'':` data-se="${pt.id}"`}>${esc(nameOf(h,pt.o))}${pt.q?` <em class="hl-q">${esc(pt.q)}</em>`:''}</span><button type="button" class="hl-x" data-sd="${pt.id}" aria-label="Ta bort">✕</button></div>`).join('')}</div>`:'');};
    const sec=(title,n,body)=>`<div class="hl-sec"><div class="hl-gh"><span>${title}</span><span><em>${n}</em></span></div><div class="hl-list">${body}</div></div>`;
    const allOpen=h.shop.filter(i=>!i.done);const occK=[...ms0().map(m=>m.id),''].filter(k=>allOpen.some(i=>occOf(h,i)===k));if(oF!==null&&!occK.includes(oF))oF=null;const pool=online&&oF!==null?h.shop.filter(i=>occOf(h,i)===oF):h.shop;
    const Ro=merge(pool.filter(i=>!i.done),nk),Rd=merge(pool.filter(i=>i.done),nk);const tot=Ro.length+Rd.length;let open='';
    const pills=online&&occK.length>1?`<div class="hl-pls"><button type="button" class="hl-pl${oF===null?' on':''}" data-of="*">Alla (${merge(allOpen,nk).length})</button>${occK.map(k=>`<button type="button" class="hl-pl${oF===k?' on':''}" data-of="${k||'_'}">${esc(nameOf(h,k))} (${merge(allOpen.filter(i=>occOf(h,i)===k),nk).length})</button>`).join('')}</div>`:'';
    if(online||view==='cat'){open=HOL_LOC.map(([loc,ic,lab])=>{const LL=Ro.filter(x=>x.cat===loc);return LL.length?sec(lab,LL.length,LL.map(x=>li(x,true)).join('')):'';}).join('');}
    else{open=[...ms0().map(m=>m.id),''].map(k=>{const E=merge(h.shop.filter(i=>!i.done&&occOf(h,i)===k),nk);return E.length?sec(esc(nameOf(h,k)),E.length,E.map(x=>li(x,false)).join('')):'';}).join('');}
    bg.querySelector('#hsl').innerHTML=(online&&tot?`<div class="gf-sum"><div class="gf-sr"><b>${Rd.length} av ${tot} i varukorgen</b></div><div class="hl-bar"><i style="width:${Math.round(100*Rd.length/tot)}%"></i></div></div>${pills}`:'')+(open||(h.shop.length?'<div class="card muted small">Allt ligger i varukorgen.</div>':'<div class="card muted small">Inget här än. Skriv in varor ovan.</div>'))+(Rd.length?`<details class="hl-cartd"${cartOpen?' open':''}><summary>✅ I varukorgen · ${Rd.length}</summary><div class="hl-list">${Rd.map(x=>li(x,true)).join('')}</div></details>`:'');
    {const cd=bg.querySelector('.hl-cartd');if(cd)cd.ontoggle=()=>{cartOpen=cd.open;};}
    bg.querySelectorAll('[data-of]').forEach(b=>b.onclick=()=>{oF=b.dataset.of==='*'?null:b.dataset.of==='_'?'':b.dataset.of;draw();});
    bg.querySelectorAll('[data-ex]').forEach(b=>b.onclick=e=>{e.stopPropagation();const k=b.dataset.ex;if(exp.has(k))exp.delete(k);else exp.add(k);draw();});
    bg.querySelectorAll('[data-se]').forEach(b=>b.onclick=()=>holShopEdit(hid,b.dataset.se.split(','),()=>{draw();re();}));
    const tog=ids=>{const L=H().shop.filter(x=>ids.includes(x.id));const to=!L.every(x=>x.done);L.forEach(x=>x.done=to);holSave(true);draw();re();};
    bg.querySelectorAll('[data-sk]').forEach(b=>b.onclick=e=>{e.stopPropagation();tog(b.dataset.sk.split(','));});
    bg.querySelectorAll('[data-rk]').forEach(r=>r.onclick=e=>{if(e.target.closest('[data-ex],[data-sk],.hl-x'))return;tog(r.dataset.rk.split(','));});
    bg.querySelectorAll('[data-sd]').forEach(b=>b.onclick=()=>{const ids=b.dataset.sd.split(',');const hh=H();const gone=hh.shop.filter(x=>ids.includes(x.id));hh.shop=hh.shop.filter(x=>!ids.includes(x.id));holSave();draw();re();toastUndo(gone[0].t+' borttagen',()=>{hh.shop.push(...gone);holSave();draw();re();});});};
  bg.querySelectorAll('[data-sv]').forEach(b=>b.onclick=()=>{view=b.dataset.sv;try{localStorage.setItem('holShopView',view);}catch(e){}draw();});
  bg.querySelector('#hso').onchange=e=>{addOcc=e.target.value;};
  bg.querySelector('#hsf').onsubmit=e=>{e.preventDefault();const names=holSplitQ(inp.value);if(!names.length)return;const h=H();const occ=addOcc;
    for(const {t,q} of names){const ex=h.shop.find(x=>x.t.toLowerCase()===t.toLowerCase()&&!x.done&&(x.occ||'')===occ);if(ex){if(q&&!ex.q)ex.q=q;}else h.shop.push({id:uid(),t:t.slice(0,80),loc:guessLoc(t),done:false,...(q?{q:q.slice(0,30)}:{}),...(occ?{occ}:{})});}inp.value='';holSave();draw();re();inp.focus({preventScroll:true});};
  bg.querySelector('#hsmo').onclick=()=>{const mb=sheet(`<h2>Inköpslista</h2><div class="hl-mlist"><button type="button" class="hl-mi" data-x="cp"><span>Kopiera listan</span></button><button type="button" class="hl-mi" data-x="cl"><span>Rensa köpta</span></button><div class="hl-msep"></div><button type="button" class="hl-mi" data-x="on"><span>${online?'Sluta handla online':'Handla online'}</span></button>${online?'':`<button type="button" class="hl-mi" data-x="sv"><span>${view==='cat'?'Sortera efter tillfälle':'Sortera efter kategori'}</span></button>`}</div><div class="tagbtns"><button class="btn" data-close>Stäng</button></div>`,'Mer');
    mb.querySelectorAll('[data-x]').forEach(x=>x.onclick=()=>{mb.remove();const k=x.dataset.x;if(k==='cp')bg.querySelector('#hcp').click();else if(k==='cl')bg.querySelector('#hcl').click();else if(k==='on')bg.querySelector('#hon').click();else{view=view==='cat'?'occ':'cat';try{localStorage.setItem('holShopView',view);}catch(e){}draw();}});};
  bg.querySelector('#hfm').onclick=()=>holFromMenu(bg,hid,addOcc,()=>{draw();re();});
  bg.querySelector('#hon').onclick=()=>{online=!online;try{localStorage.setItem('holOnline',online?'1':'0');}catch(e){}draw();};
  bg.querySelector('#hcp').onclick=async()=>{const R=merge(H().shop,nk).filter(x=>!x.done);if(!R.length){toast('Inget att kopiera');return;}const txt=HOL_LOC.map(([loc,ic,lab])=>{const LL=R.filter(x=>x.cat===loc);return LL.length?lab+':\n'+LL.map(x=>'- '+x.t+(x.qs.length?' ('+x.qs.join(' + ')+')':'')).join('\n'):'';}).filter(Boolean).join('\n\n');try{await navigator.clipboard.writeText(txt);toast('Listan är kopierad');}catch(e){toast('Kunde inte kopiera här');}};
  bg.querySelector('#hcl').onclick=()=>{const h=H();const gone=h.shop.filter(x=>x.done);if(!gone.length)return;h.shop=h.shop.filter(x=>!gone.includes(x));holSave();draw();re();toastUndo(gone.length+' köpta varor borttagna',()=>{h.shop.push(...gone);holSave();draw();re();});};
  draw();}
function holFromMenu(bg,hid,occ0,after){const H=()=>holById(hid);const main=bg.querySelector('#hsmain'),pk=bg.querySelector('#hspick');
  const ms=()=>[...H().meals].sort((a,b)=>(a.d||'9').localeCompare(b.d||'9')).filter(m=>m.groups.some(g=>g.k!=='g'&&g.k!=='a'&&g.items.length));
  let occ=occ0&&ms().some(m=>m.id===occ0)?occ0:(ms()[0]||{}).id||'';let open='';const sel=new Set();const cache=new Map();const saved={};
  const dishes=()=>{const L=occ==='*'?ms():ms().filter(m=>m.id===occ);return L.flatMap(m=>m.groups.filter(g=>g.k!=='g'&&g.k!=='a').flatMap(g=>g.items.map(i=>({i,m}))));};
  const ingOf=it=>{let c=cache.get(it.id);if(!c){const sg=holSuggest(it.t);c={guess:sg.src!=='Ditt recept',L:sg.L.map(x=>({...x}))};cache.set(it.id,c);}return c;};
  const whole=h=>h.ic==='🎂'?'Hela kalaset':'Hela '+(h.ic==='🎄'?'julen':holBase(h).toLowerCase());
  const close=()=>{pk.hidden=true;pk.innerHTML='';main.hidden=false;};
  const draw=()=>{const h=H();if(!h)return;const D=dishes();let n=0;for(const k of sel)n++;
    const inL=t=>h.shop.some(s=>s.t.toLowerCase()===t.toLowerCase()&&!s.done);
    pk.innerHTML=`<button type="button" class="hl-fmb" data-fmback>‹ Inköpslista</button><div class="hl-fmt">Från menyn</div><div class="hl-fmo">${ms().map(m=>`<button type="button" class="${m.id===occ?'on':''}" data-fmo="${m.id}">${esc(m.t)}</button>`).join('')}${ms().length>1?`<button type="button" class="${occ==='*'?'on':''}" data-fmo="*">${esc(whole(h))}</button>`:''}</div><div class="hl-fmhint">Tryck på en rätt och bocka i det som ska köpas</div>
    <div class="hl-fml">${D.map(({i,m})=>{const c=ingOf(i);const op=open===i.id;const cnt=c.L.filter((x,ix)=>sel.has(i.id+'|'+ix)).length;const home=c.L.filter(x=>home0(x.t)).length;
      const sum=c.guess?(c.L.length?'Inget recept · appen gissar':'Inget recept än'):`${c.L.length} ingredienser${home?' · '+home+' finns i frysen':''}`;
      return `<div class="hl-fmd${op?' op':''}"><button type="button" class="hl-fmdh" data-fmd="${i.id}"><span><b>${esc(i.t)}</b><small>${occ==='*'?esc(m.t)+' · ':''}${sum}</small></span><em>${cnt?cnt+' valda':''}</em><i>${op?'▴':'▾'}</i></button>${op?`<div class="hl-fmis">${c.L.map((x,ix)=>{const k=i.id+'|'+ix;const on=sel.has(k);const nt=x.ny?'tillagd nu':home0(x.t)?'finns i frysen':inL(x.t)?'redan i listan':c.guess?'gissning':'';
        return `<button type="button" class="hl-fmi${on?' on':''}${c.guess&&!x.ny?' gs':''}" data-fmi="${k}"><span class="hl-pkc">${on?'✓':''}</span><span class="hl-fmn">${esc(x.show)}</span>${nt?`<em class="${nt==='gissning'?'g':''}">${nt}</em>`:''}</button>`;}).join('')}<form class="hl-fmadd" data-fmadd="${i.id}"><input placeholder="+ Lägg till ingrediens" autocomplete="off" enterkeyhint="done" aria-label="Lägg till ingrediens i ${esc(i.t)}"></form>${saved[i.id]?`<div class="hl-fmsv">${saved[i.id]}</div>`:''}</div>`:''}</div>`;}).join('')}</div>
    <div class="hl-stk"><button type="button" class="btn primary" data-fmgo style="width:100%"${n?'':' disabled'}>${n?`Lägg till ${n} ${n===1?'vara':'varor'}`:'Välj minst en vara'}</button></div>`;
    pk.querySelector('[data-fmback]').onclick=close;
    pk.querySelectorAll('[data-fmo]').forEach(b=>b.onclick=()=>{occ=b.dataset.fmo;open='';draw();});
    pk.querySelectorAll('[data-fmd]').forEach(b=>b.onclick=()=>{open=open===b.dataset.fmd?'':b.dataset.fmd;draw();});
    pk.querySelectorAll('[data-fmi]').forEach(b=>b.onclick=()=>{const k=b.dataset.fmi;sel.has(k)?sel.delete(k):sel.add(k);draw();});
    pk.querySelectorAll('[data-fmadd]').forEach(f=>f.onsubmit=e=>{e.preventDefault();const line=f.querySelector('input').value.trim();if(!line)return;const did=f.dataset.fmadd;const d=dishes().find(x=>x.i.id===did);if(!d)return;const c=ingOf(d.i);
      const key=famOf(d.i.t).key;let r=recOf(key);const hh=H();const from=hh.ic==='🎄'?'julens inköpslista':'inköpslistan för '+hh.t;
      const lines=String(line).split(/\s*,\s*/).filter(Boolean).map(x=>x.slice(0,80));
      if(!r||c.guess){const keep=c.guess?c.L.filter((x,ix)=>sel.has(did+'|'+ix)).map(x=>x.show):[];if(!r){r={k:key,t:d.i.t,tags:[],link:'',note:'',own:true};home.rec.push(r);}const all=[...keep,...lines];r.ing=((r.ing||'')+(r.ing?'\n':'')+all.join('\n')).trim();r.ingNew=[...(r.ingNew||[]),...all];r.ingFrom=from;saved[did]=`Ett nytt recept skapas för ${esc(d.i.t)} med ingredienserna ✓`;}
      else{r.ing=((r.ing||'')+(r.ing?'\n':'')+lines.join('\n')).trim();r.ingNew=[...(r.ingNew||[]),...lines];r.ingFrom=from;saved[did]=`Sparas också i receptet för ${esc(d.i.t)} ✓`;}
      saveHome('rec');for(const l of lines){c.L.push({t:holCore(l)||l,show:l,ny:true});sel.add(did+'|'+(c.L.length-1));}draw();const ni=pk.querySelector(`[data-fmadd="${did}"] input`);if(ni)ni.focus({preventScroll:true});});
    pk.querySelector('[data-fmgo]').onclick=()=>{const hh=H();let added=0;for(const k of sel){const [did,ix]=k.split('|');const d=dishes().find(x=>x.i.id===did)||ms().flatMap(m=>m.groups.flatMap(g=>g.items.map(i=>({i,m})))).find(x=>x.i.id===did);if(!d)continue;const x=ingOf(d.i).L[+ix];if(!x)continue;const q=holQty(x.show);const oc=d.m.id;
        const ex=hh.shop.find(s=>s.t.toLowerCase()===x.t.toLowerCase()&&!s.done&&(s.occ||'')===oc);if(ex){if(q&&!ex.q)ex.q=q;}else{hh.shop.push({id:uid(),t:x.t.slice(0,80),loc:guessLoc(x.t),done:false,...(q?{q}:{}),occ:oc});added++;}}
      holSave();close();after();toast(added?added+(added===1?' vara':' varor')+' i inköpslistan':'Redan i listan');};};
  const home0=t=>home.inv&&home.inv.length&&invFind(t,'any');
  main.hidden=true;pk.hidden=false;draw();}
function holShopEdit(hid,ids,after){const h=holById(hid);if(!h)return;const L=h.shop.filter(x=>ids.includes(x.id));if(!L.length)return;const x0=L[0];const ms=[...h.meals].sort((a,b)=>(a.d||'9').localeCompare(b.d||'9'));const oN=x=>(h.meals.find(m=>m.id===x.occ)||{t:'Allmänt'}).t;
  const bg=sheet(`<h2>Ändra vara</h2><label class="fl">Vara<input id="sen" value="${esc(x0.t)}"></label>${L.map((x,i)=>`<label class="fl">Mängd${L.length>1?' · '+esc(oN(x)):''}<input data-sq="${i}" value="${esc(x.q||'')}" placeholder="t.ex. 2 dl, 500 g, 1 förp"></label>`).join('')}<label class="fl">Avdelning<select id="sel">${HOL_LOC.map(([k,,n])=>`<option value="${k}"${holCatOf(x0)===k?' selected':''}>${n}</option>`).join('')}</select></label>${L.length===1?`<label class="fl">Tillfälle<select id="seo"><option value="">Allmänt</option>${ms.map(m=>`<option value="${m.id}"${x0.occ===m.id?' selected':''}>${esc(m.t)}</option>`).join('')}</select></label>`:''}<div class="tagbtns"><button class="btn primary" id="sok">Spara</button></div>`,'Ändra vara');
  bg.querySelector('#sok').onclick=()=>{const n=bg.querySelector('#sen').value.trim();if(!n)return;const loc=bg.querySelector('#sel').value;L.forEach((x,i)=>{x.t=cap1(n).slice(0,80);x.loc=loc;const q=bg.querySelector(`[data-sq="${i}"]`).value.trim().slice(0,30);if(q)x.q=q;else delete x.q;});const so=bg.querySelector('#seo');if(so){if(so.value)L[0].occ=so.value;else delete L[0].occ;}holSave();bg.remove();after();};}
function holYearsSheet(h,L){const ch=[...L].sort((a,b)=>b.y-a.y);const bg=sheet(`<h2>🕰️ Tidigare år</h2><div class="hl-ol">${ch.map(x=>{const st=holStats(x);return `<button type="button" class="hl-or${x===h?' on':''}" data-yo="${x.id}"><b>${esc(x.t)}</b><span>${x.meals.length} tillfällen · ${st.t} poster</span><em>${x===h?'visas':''}</em></button>`;}).join('')}</div>`,'Tidigare år');
  bg.querySelectorAll('[data-yo]').forEach(b=>b.onclick=()=>{bg.remove();if(b.dataset.yo!==h.id)go('hogtid-'+b.dataset.yo);});}
const holLongDate=iso=>{const [y,mo,d]=iso.split('-').map(Number);return d+' '+['januari','februari','mars','april','maj','juni','juli','augusti','september','oktober','november','december'][mo-1]+' '+y;};
function holPlanTo(name,iso){const ws=nextWeeks(4);let wi=0,list=ws;
  if(iso&&iso>=isoNow()){const wk=isoWeek(new Date(+iso.slice(0,4),+iso.slice(5,7)-1,+iso.slice(8,10)));wi=ws.findIndex(x=>x.y===wk.y&&x.w===wk.w);if(wi<0){list=[...ws,wk].sort((a,b)=>a.y*100+a.w-(b.y*100+b.w));wi=list.findIndex(x=>x.y===wk.y&&x.w===wk.w);}}
  openPlanPicker(name,guessCat(name),{weeks:list,wi});}
function holNewOccSheet(h,re){const have=new Set(h.meals.map(m=>m.t.toLowerCase()));const tp=holTemplate(h.ic,holCatName(h,[h]),h.y,true).filter(([t])=>!have.has(t.toLowerCase()));
  const bg=sheet(`<h2>Nytt tillfälle</h2>${tp.length?`<div class="hl-sug" style="margin-bottom:10px">${tp.map(([t,d],i)=>`<button type="button" class="hl-sgb" data-ot="${i}">${esc(t)}${d?' · '+fmtDay(d):''}</button>`).join('')}</div>`:''}<div class="tagbtns"><button class="btn primary" id="hown">Eget tillfälle…</button></div>`,'Nytt tillfälle');
  bg.querySelectorAll('[data-ot]').forEach(b=>b.onclick=()=>{const [t,d]=tp[+b.dataset.ot];const m={id:uid(),t,d,groups:holMkGroups(t,h.ic)};h.meals.push(m);holOcc=m.id;holSave();bg.remove();re();});
  bg.querySelector('#hown').onclick=()=>{bg.remove();holMealSheet(h,null,re);};}
const HOL_CATS2=[['sill','🐟','Sill & fisk'],['kallt','❄️','Kallt'],['plock','🧀','Plock, chark & snacks'],['varmt','🍖','Varmrätter'],['sas','🥣','Röror, såser & sylt'],['till','🥔','Tillbehör'],['gron','🥗','Grönsaker & sallader'],['bull','🥐','Bullar & bröd'],['kak','🍪','Kakor & mjuka kakor'],['des','🍮','Desserter & efterrätter'],['sott','🍬','Godis & sötsaker'],['dryck','🥤','Dryck'],['ovr','🍽️','Övrigt'],['akt','🎨','Aktiviteter'],['gor','✅','Att göra']];
const HOL_CANON={sill:['Sill & fisk','m'],bull:['Bullar & bröd','b'],kak:['Kakor','b'],sott:['Godis & sötsaker','b'],des:['Desserter & efterrätter','b'],plock:['Plock & snacks','m'],kallt:['Kallt','m'],varmt:['Varmt','m'],sas:['Röror, såser & sylt','m'],till:['Tillbehör','m'],gron:['Grönsaker & sallader','m'],bak:['Sötsaker','b'],dryck:['Dryck','m'],ovr:['Övrigt','m'],akt:['Aktiviteter','a'],gor:['Att göra','g']};
const HOL_ALIAS={sill:/sill|fisk/,bull:/bull|bröd/,kak:/kak|bak|fika/,sott:/söt|godis/,des:/dessert|efterrätt/,plock:/plock|chark|snack/,kallt:/kallt|förrätt|sill|fisk/,varmt:/varm|^mat$|huvud/,sas:/sås|röra|röror|sylt/,till:/tillbehör/,gron:/grönsak|sallad/,bak:/bak|sött|fika/,dryck:/dryck/,akt:/aktivitet|pyssl/};
function holCatN(c,t){const s=String(t).toLowerCase();
  if(c==='bak'||c==='sott'||c==='kak'){if(/glass|pudding|mousse|dessert|risalamande|pavlova|cheesecake|ostkaka|pannacotta|panna cotta|brûlée|brulee|kräm|trifle|parfait|fruktsallad|äppelpaj|paj\b|sorbet|riskrem|vaniljsås|semifreddo|tiramisu/.test(s))return 'des';if(c!=='bak')return c;if(/bulle|bullar|lussekatt|bröd|fralla|giffel|semla|scones|vörtbröd|kavring/.test(s))return 'bull';if(/kaka|kakor|tårta|muffin|kladdkaka|cheesecake|pavlova|brownie|bakelse|shortbread|pepparkak|mandelkubb|ostkaka|paj\b|kanelsnurr/.test(s))return 'kak';if(/godis|knäck|fudge|tryffel|choklad|marsipan|konfekt|polkagris|lakrits|toffee|glass|pudding|mousse|dessert|risalamande|nöt|kola/.test(s))return 'sott';return 'kak';}
  if(c==='kallt'){if(/röra|röror/.test(s))return 'sas';if(/sill|lax|fisk|räk|skagen|kaviar|rom\b|löjrom|ansjovis|torsk|strömming|gravlax|gravad|hummer|krabb|mussl|tonfisk|makrill|sardin|lutfisk|inlagd/.test(s))return 'sill';}
  if(c==='till'&&/bröd|kavring/.test(s))return 'bull';
  return c;}
function holDishCat(t,g){return holCatN(holDishCat0(t,g),t);}
function holDishCat0(t,g){if(g&&g.k==='g')return 'gor';if(g&&g.k==='a')return 'akt';const s=String(t).toLowerCase();const ov=home.hcat&&home.hcat.find(x=>x.t===hidNorm(t));if(ov&&ov.c)return ov.c;
  if(/pepparkakshus|pyssl|julfilm|pynta |julmarknad|sällskapsspel|adventsljus|skridsko|pulka|baka pepparkakor|kalle anka/.test(s))return 'akt';
  if(/(^|\s)glass|äppelpaj|dessert|efterrätt|pannacotta|panna cotta|tiramisu|brûlée|risalamande|pavlova|cheesecake|ostkaka|fruktsallad|chokladmousse/.test(s))return 'des';
  const main=/köttbull|prinskorv|skink|korv|revben|kalkon|kyckling|biff|stek|kött|lamm|fläsk|oxfilé|ribs|jansson|lasagne|gryta|schnitzel|wallenbergare|soppa|pasta|paj\b|gratäng|dopp i grytan|kåldolm|kålpudding/;
  if(/glögg|julmust|(^|\s)must(\s|$)|(^|\s)vin(\s|$)|bubbel|champagne|mousserande|snaps|kaffe|(^|\s)te(\s|$)|saft|cider|punch|toddy|varm choklad|kakao|cocktail|drink|(^|\s)öl(\s|$)/.test(s))return 'dryck';
  if(/chark|ostbricka|ostar(\s|$)|nötter|chips|ostbågar|snacks|oliver|salami|skinkrulle|(^|\s)kex|crudit|tapas|bruschetta|nachos|popcorn|plock|prosciutto|korvbit/.test(s))return 'plock';
  if(/röra|sås|gravy|sylt|dressing|dipp|aioli|remoulad|chutney|gelé|marmelad|senap|tranbär|lingon/.test(s)&&!main.test(s))return 'sas';
  if(/pepparkak|lussekatt|lussebull|saffran|(^|\s)bulle|(^|\s)bullar|kanelbull|kaka|kakor|tårta|bakelse|muffin|kladdkaka|cheesecake|pavlova|risalamande|ostkaka|knäck|fudge|tryffel|choklad|godis|marsipan|glass|pudding|dessert|mousse|brownie|toffee|giffel|shortbread|semla|konfekt|äppelkaka|kanel|ischoklad|mandelmassa|polkagris|lakrits/.test(s)&&!main.test(s))return 'bak';
  if(/potatis|pommes|(^|\s)ris(\s|$)|couscous|potatismos|(^|\s)mos(\s|$)|rotmos|bröd|vörtbröd|kavring|yorkshire|stuffing|fyllning|krokett|klyft|dumplings/.test(s)&&!/sallad/.test(s)&&!main.test(s))return 'till';
  if(/sallad|grönsak|kål|morot|palsternack|broccoli|blomkål|böna|bönor|haricot|sparris|spenat|rödbet|gurka|tomat|(^|\s)ärt|majs|paprika|svamp|selleri|fänkål|rotsak|coleslaw|slaw/.test(s)&&!main.test(s))return 'gron';
  if(main.test(s)&&!/(^|\s)(gravad|rökt)\s+lax/.test(s))return 'varmt';
  if(/sill|gravad|gravlax|rökt|ansjovis|skagen|räk|kaviar|ägg|(^|\s)ost|paté|rimmad|sylta|inlagd|hovmästar|lax|charkuteri/.test(s))return 'kallt';
  const gt=g?String(g.t).toLowerCase():'';if(g&&g.k==='b')return 'bak';if(/kallt|förrätt|plock/.test(gt))return 'kallt';if(/varm|huvud/.test(gt))return 'varmt';return 'ovr';}
function holTargetGroup(m,cat,create){let g=null;if(cat==='gor')g=m.groups.find(x=>x.k==='g');else if(cat==='akt')g=m.groups.find(x=>x.k==='a');else if(cat==='ovr')g=m.groups.find(x=>x.k==='m');else g=m.groups.find(x=>x.k!=='g'&&x.k!=='a'&&HOL_ALIAS[cat].test(x.t.toLowerCase()));
  if(!g&&create){const [t,k]=HOL_CANON[cat];g={id:uid(),t,k,items:[]};m.groups.push(g);}return g;}
function holHeadCats(title,k){const t=String(title).toLowerCase();if(k==='g')return ['gor'];if(k==='a'||/aktivitet/.test(t))return ['akt'];if(/sås|röra|röror|sylt/.test(t))return ['sas'];if(/tillbehör/.test(t))return ['till'];if(/grönsak|sallad/.test(t))return ['gron'];if(/plock|chark/.test(t)&&!/snacks/.test(t))return ['plock','kallt','sill','ovr'];if(/snacks/.test(t))return ['plock','bull','kak','sott','dryck','kallt','ovr'];if(/dryck/.test(t))return ['dryck'];if(/dessert|efterrätt/.test(t))return ['des'];if(/bull|bröd/.test(t))return ['bull'];if(/kak/.test(t))return ['kak'];if(/godis|söt/.test(t)&&!/bak/.test(t))return ['sott'];if(k==='b'||/bak|efterrätt|fika/.test(t))return ['bull','kak','des','sott'];if(/sill|fisk/.test(t)&&!/kallt/.test(t))return ['sill'];if(/kallt|förrätt/.test(t))return ['sill','kallt','plock','gron','sas','ovr'];if(/varm|huvud|grill/.test(t))return ['varmt','till','sas','gron','ovr'];if(/^mat$/.test(t))return ['sill','kallt','plock','varmt','sas','till','gron','ovr'];return null;}
const holHas=(m,t)=>m.groups.find(g=>g.items.some(x=>x.t.toLowerCase().trim()===String(t).toLowerCase().trim()));

function holCurated(name){const n=String(name).toLowerCase();
  if(/advent|lucia/.test(n))return [['Glögg','dryck'],['Varm choklad','dryck'],['Pepparkakor','bak'],['Lussekatter','bak'],['Saffranskaka','bak'],['Knäck','bak'],['Mandelkubb','bak'],['Ostbricka med knäckebröd','kallt'],['Skinkmacka','kallt'],['Risgrynsgröt','varmt'],['Ärtsoppa och pannkakor','varmt'],['Baka pepparkakor','akt'],['Göra pepparkakshus','akt'],['Pyssla julpynt','akt'],['Julfilm','akt'],['Tända adventsljus','akt'],['Gå på julmarknad','akt']];
  if(/uppesittar/.test(n))return [['Charkbricka','plock'],['Ostbricka','plock'],['Oliver','plock'],['Nötter','plock'],['Chips och dipp','plock'],['Korvbitar med senap','plock'],['Kex och ost','plock'],['Tomat- och mozzarellaspett','plock'],['Pepparkakor','bak'],['Knäck','bak'],['Julgodis','bak'],['Choklad','bak'],['Glögg','dryck'],['Bubbel','dryck'],['Julmust','dryck'],['Spela sällskapsspel','akt'],['Julfilm','akt']];
  if(/nyår/.test(n))return [['Skagenröra på toast','kallt'],['Laxtartar','kallt'],['Löjromstoast','kallt'],['Oxfilé med rödvinssås','varmt'],['Helstekt majskyckling','varmt'],['Torskrygg med brynt smör','varmt'],['Potatisgratäng','till'],['Rödvinssås','sas'],['Haricots verts','gron'],['Pavlova','bak'],['Crème brûlée','bak'],['Chokladfondant','bak'],['Champagne','dryck'],['Köpa bubbel','gor'],['Spela spel','akt'],['Se fyrverkerier','akt']];
  if(/julafton|juldagen|annandag/.test(n))return [['Julskinka','varmt'],['Köttbullar','varmt'],['Prinskorv','varmt'],['Janssons frestelse','varmt'],['Revbensspjäll','varmt'],['Dopp i grytan','varmt'],['Gravad lax','kallt'],['Sill','kallt'],['Äggahalvor med kaviar','kallt'],['Leverpastej','kallt'],['Rödbetssallad','gron'],['Rödkål','gron'],['Stuvad grönkål','gron'],['Brunkål','gron'],['Kokt potatis','till'],['Hovmästarsås','sas'],['Senap','sas'],['Lingonsylt','sas'],['Risalamande','bak'],['Ostkaka','bak'],['Pepparkakor','bak'],['Knäck','bak'],['Julmust','dryck'],['Glögg','dryck'],['Lägga in sill','gor'],['Griljera skinkan','gor'],['Göra gravad lax','gor'],['Pynta granen','akt'],['Se Kalle Anka','akt'],['Julfilm','akt'],['Promenad','akt']];
  return [];}
function holOccGroup(t){const k=holOccKey(t);if(/^adv\d$|^lucia/.test(k))return 'advent';if(/^julaft|^juldag|^annandagjul/.test(k))return 'jul';return k;}
function holPastItems(h,L,m){const earlier=L.filter(x=>x.y<h.y);const nm=x=>String(x).toLowerCase().trim();const hc=home.hcat||[];const hk=t=>hidNorm(t);const hidd=new Set(hc.filter(x=>x.h).map(x=>x.t));const ovr=new Map(hc.map(x=>[x.t,x]));let src=[];
  if(earlier.length){const gk=holOccGroup(m.t);const all=earlier.flatMap(x=>x.meals);const grp=all.filter(x=>holOccGroup(x.t)===gk&&x.groups.some(g=>g.items.length));src=grp.length?grp:all;}
  const yOf=new Map();earlier.forEach(x=>x.meals.forEach(mm=>yOf.set(mm,x.y)));const M=new Map();for(const sm of src)for(const g of sm.groups)for(const i of g.items){if(/(^|\s)(paket|paketera\w*|julklapp\w*|klappar|presenter?)(\s|$)/i.test(i.t))continue;const key=hk(i.t);if(hidd.has(key))continue;const k=nm(i.t);const sm2=nm(sm.t)===nm(m.t);const e=M.get(k);if(e){e.n++;e.ys.add(yOf.get(sm));if(sm2)e.same=true;}else{const o=ovr.get(key);M.set(k,{t:o&&o.d?o.d:i.t,key,cat:holDishCat(i.t,g),n:1,ys:new Set([yOf.get(sm)]),link:i.link||'',same:sm2});}}
  let items=[...M.values()];items.sort((a,b)=>(b.same?1:0)-(a.same?1:0)||b.n-a.n);
  for(const [t,cat] of holCurated(m.t)){const key=hk(t);if(M.has(nm(t))||hidd.has(key))continue;const o=ovr.get(key);items.push({t:o&&o.d?o.d:t,key,cat:holCatN(o&&o.c?o.c:cat,t),n:0,cur:true,link:''});}
  for(const x of hc)if(x.u&&!x.h&&!items.some(it=>it.key===x.t))items.push({t:x.d||x.t,key:x.t,cat:holCatN(x.c,x.d||x.t),n:0,cur:true,custom:true,link:''});
  return {items,note:false,earlier:earlier.length>0};}

const holSplit0=t=>String(t).split(/[,;\n]+/).map(x=>x.trim()).filter(Boolean);

const HOL_U='g|kg|hg|dl|cl|ml|l|st|förp|förpackning|förpackningar|msk|tsk|krm|burk|burkar|paket|pkt|påse|påsar|ask|kvist|kvistar|klyfta|klyftor|knippe|skiva|skivor|flaska|flaskor|port';
function holSplitQ(t){return holSplit0(t).map(x=>{const m=x.match(new RegExp('^(\\d+\\/\\d+|\\d+(?:[.,]\\d+)?(?:\\s*[-–]\\s*\\d+)?)\\s*('+HOL_U+')?\\.?\\s+(\\S.*)$','i'));if(!m)return {t:cap1(x),q:''};const u=(m[2]||'').toLowerCase();const q=m[1].replace(/\s+/g,'')+(u?(/^(g|kg|hg|dl|cl|ml|l)$/.test(u)?' '+u:' '+u):'');return {t:cap1(m[3].trim()),q};}).filter(o=>o.t);}
let holTab='food',holStartClosed=false;const holFold=new Set();
const holKr=n=>Math.round(n).toLocaleString('sv-SE')+' kr';

const holCd=d=>{if(!d)return '';const n=isoDiff(d,isoNow());return n===0?'Idag!':n===1?'i morgon':n>1?'om '+n+' dagar':'';};
function holTabs(h){const t=h.tabs;return {f:t?t.f!==false:true,g:t?!!t.g:(h.ic==='🎄'||h.ic==='🎂')};}
const holTL=h=>{const b=h.ic==='🎂';return {food:b?'Mat och fika':'Mat och dagar',gift:b?'Presenter och kalas':'Klappar och inköp',gh:b?'Presenter':h.ic==='🎄'?'Julklappar':'Presenter',th:b?'Kalastema':h.ic==='🎄'?'Julinköp':'Tema och dekoration'};};
function holEvDate(h){if(h.dt)return h.dt;if(h.ic==='🎄')return h.y+'-12-24';const D=holDates(h);return D[D.length-1]||'';}
const holChk0=()=>[['2–3 veckor före',21],['Veckan före',7],['Dagen före och samma dag',1]].map(([t,off])=>({id:uid(),t,off,items:[]}));
function holG(h){if(!h.gifts)h.gifts=[];if(!h.theme)h.theme=[];if(h.ic==='🎄'&&h.theme.length)h.theme=[];if(!h.chk)h.chk=holChk0();return h;}

let holGWho='';
const GK_CHECK='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',GK_GIFT='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="8" width="17" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12M12 8c-3 0-4-4-1.5-4C12 4 12 8 12 8zm0 0c3 0 4-4 1.5-4C12 4 12 8 12 8z"/></svg>';
function holGiftsHTML(h,ro){holG(h);const W=!ro;const jul=h.ic==='🎄';const bd=!!h.bd;
  if(bd&&!h.gifts.length)h.gifts.push({id:uid(),n:h.bd.n,items:[]});
  const all=h.gifts.flatMap(p=>p.items);const isN=i=>/^nanny\b/i.test(i.note||'');
  const own=all.filter(i=>!isN(i)),nan=all.filter(isN);const tot=own.reduce((n,i)=>n+(i.pr||0),0),nTot=nan.reduce((n,i)=>n+(i.pr||0),0);
  const bought=all.filter(i=>(i.st|0)>=1).length,wrapped=all.filter(i=>(i.st|0)===2).length;const pc=n=>all.length?Math.round(100*n/all.length):0;
  const nm=jul?'klappar':'presenter';
  let o=`<div class="gk-sum"><div class="gk-sl"><b>${holKr(tot)}</b><span>${all.length?bought+' av '+all.length+' köpta'+(wrapped?' · '+wrapped+' inslagna':''):'Inget planerat än'}</span></div>${all.length?`<div class="gk-bar"><i class="w" style="width:${pc(wrapped)}%"></i><i class="b" style="width:${pc(bought-wrapped)}%"></i></div>`:''}${nan.length?`<div class="gk-nan"><em>Nanny</em>${holKr(nTot)} · ${nan.length} ${nan.length===1?(jul?'klapp':'present'):nm}, ej med i summan</div>`:''}</div>`;
  const p=h.gifts.find(x=>x.id===holGWho)||h.gifts[0];if(p)holGWho=p.id;
  if(!bd||h.gifts.length>1)o+=`<div class="gk-ppl">${h.gifts.map(q=>`<button type="button" data-gwho="${q.id}" class="${p&&q.id===p.id?'on':''}">${esc(q.n)}<small>${q.items.filter(i=>(i.st|0)>=1).length}/${q.items.length}</small></button>`).join('')}${W&&!bd?'<button type="button" class="add" data-gplus="p:">+ Person</button>':''}</div>`;
  if(p){const sm=p.items.filter(i=>!isN(i)).reduce((n,i)=>n+(i.pr||0),0);
    const row=i=>{const st=i.st|0;const lab=['idé','köpt','inslagen'][st];
      return `<div class="hl-it gk-it s${st}" data-iid="${i.id}" data-gk="g"${W?` data-gedit="${i.id}" role="button" tabindex="0"`:''}>${W?`<button type="button" class="gk-st s${st}" data-gst="${i.id}" aria-label="${esc(i.t)}: ${lab}. Tryck för att ändra">${st===2?GK_GIFT:st===1?GK_CHECK:''}</button>`:`<span class="gk-st s${st}">${st===2?GK_GIFT:st===1?GK_CHECK:''}</span>`}<span class="gk-mid"><b>${esc(i.t)}</b>${i.note?(isN(i)?`<small>Från <span class="gk-tag">${esc(i.note)}</span></small>`:`<small>${esc(i.note)}</small>`):''}</span><span class="gk-pr">${i.pr?holKr(i.pr):''}</span></div>`;};
    o+=`<div class="gk-list"><div class="gk-lh">${W&&!bd?`<button type="button" class="gk-nm" data-gpe="${p.id}" aria-label="Ändra ${esc(p.n)}">${esc(p.n)}</button>`:`<b>${esc(p.n)}</b>`}<span>${sm?holKr(sm):''}</span></div>${p.items.length?p.items.map(row).join(''):`<p class="gk-empty">Inga ${nm} till ${esc(p.n)} än.</p>`}${W?`<form class="gk-add" data-gadd="g:${p.id}"><input placeholder="Ny ${jul?'klapp':'present'}, t.ex. Lego 299 kr" maxlength="80" autocomplete="off" aria-label="Ny ${jul?'klapp':'present'}"><button type="submit" aria-label="Lägg till">+</button></form>`:''}</div>`;
  }else if(W&&!bd)o+=`<p class="gf-hint">Lägg till personer och sedan deras ${nm}.</p>`;

  if(!jul){const L=holTL(h);const thN=h.theme.length;const thOpen=!holFold.has('t');
    const thRow=i=>`<div class="hl-it gf-i2 s2" data-iid="${i.id}" data-gk="t"${W?` data-tedit="${i.id}" role="button" tabindex="0"`:''}><span class="gf-n2">${esc(i.t)}</span>${i.note?`<span class="gf-fr">${esc(i.note)}</span>`:''}<span class="gf-p2">${i.pr?holKr(i.pr):''}</span></div>`;
    const plus=W?`<div class="gf-plw"><button type="button" class="hl-fplus" data-gplus="t:" aria-label="Lägg till idé">+</button></div>`:'';
    if(W||thN)o+=`<div class="gf-pc gf-th"><button type="button" class="gf-ph2 gf-thh" data-gfold="t"><span class="gf-pn"><b>${L.th}</b><small>${thN?thN+(thN===1?' idé':' idéer'):'Tema, dukning, lekar …'}</small></span><span class="gf-car">${thOpen?'▴':'▾'}</span></button>${thOpen?`<div class="hl-dz gf-l2" data-dz="th:">${h.theme.map(thRow).join('')}</div>${plus}`:''}</div>`;}
  return o;}
// Ändra present: namn, pris, från, status och person i ett blad
function holGEdit(H,p,i,re){const jul=H.ic==='🎄';let st=i.st|0,to=p.id;
  const bg=holPop(`<div class="hl-ppk">Ändra ${jul?'klapp':'present'}</div><label class="fl">${jul?'Klapp':'Present'}<input data-f="t" value="${esc(i.t)}" maxlength="80" autocomplete="off"></label><label class="fl">Pris (kr)<input data-f="pr" value="${i.pr||''}" inputmode="numeric" autocomplete="off"></label><label class="fl">Från (om någon annan köper)<input data-f="note" value="${esc(i.note||'')}" placeholder="t.ex. Nanny" maxlength="80" autocomplete="off"></label><div class="gk-lab">Status</div><div class="gk-seg">${['Idé','Köpt','Inslagen'].map((s,k)=>`<button type="button" data-ss="${k}" class="${k===st?'on':''}">${s}</button>`).join('')}</div>${H.gifts.length>1?`<div class="gk-lab">Person</div><div class="gk-seg wrap">${H.gifts.map(q=>`<button type="button" data-tp="${q.id}" class="${q.id===to?'on':''}">${esc(q.n)}</button>`).join('')}</div>`:''}<div class="tagbtns"><button class="btn" id="gdel">Ta bort</button><button class="btn" data-close>Avbryt</button><button class="btn primary" id="gok">Klar</button></div>`,'Ändra present');
  const pick=(sel,fn)=>bg.querySelectorAll(sel).forEach(b=>b.onclick=()=>{b.parentNode.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));fn(b);});
  pick('[data-ss]',b=>{st=+b.dataset.ss;});pick('[data-tp]',b=>{to=b.dataset.tp;});
  bg.querySelector('#gok').onclick=()=>{const f=k=>bg.querySelector(`[data-f="${k}"]`).value.trim();const t=f('t');if(!t)return;i.t=t.slice(0,80);const n=+f('pr').replace(/\s/g,'');if(n>0)i.pr=Math.min(n|0,9999999);else delete i.pr;if(f('note'))i.note=f('note').slice(0,80);else delete i.note;if(st)i.st=st;else delete i.st;
    if(to!==p.id){const q=H.gifts.find(x=>x.id===to);if(q){p.items=p.items.filter(x=>x!==i);q.items.push(i);holGWho=q.id;}}holSave();bg.remove();re();};
  bg.querySelector('#gdel').onclick=()=>{const k=p.items.indexOf(i);p.items.splice(k,1);holSave(true);bg.remove();re();toastUndo((i.t||'Raden')+' borttagen',()=>{p.items.splice(Math.min(k,p.items.length),0,i);holSave(true);re();});};}
function holFSheet(title,fields,save,del,re){const bg=holPop(`<div class="hl-ppk">${title}</div>${fields.map(f=>`<label class="fl">${f.l}<input data-f="${f.k}" value="${esc(f.v||'')}"${f.n?' inputmode="numeric"':''} autocomplete="off"></label>`).join('')}<div class="tagbtns">${del?'<button class="btn" id="fdel">Ta bort</button>':''}<button class="btn" data-close>Avbryt</button><button class="btn primary" id="fok">Klar</button></div>`,title);
  const val=()=>Object.fromEntries([...bg.querySelectorAll('[data-f]')].map(i=>[i.dataset.f,i.value.trim()]));
  bg.querySelector('#fok').onclick=()=>{save(val());bg.remove();re();};const d=bg.querySelector('#fdel');if(d)d.onclick=()=>{del();bg.remove();re();};}
function holGMove(hid,iid,dz,bid){const H=holById(hid);if(!H)return;holG(H);const [k,id]=dz.split(':');
  const arrs=k==='gf'?H.gifts.map(p=>p.items):k==='ck'?H.chk.map(b=>b.items):[H.theme];
  const tg=k==='gf'?(H.gifts.find(p=>p.id===id)||{}).items:k==='ck'?(H.chk.find(b=>b.id===id)||{}).items:H.theme;if(!tg)return;
  let it=null;for(const a of arrs){const i=a.findIndex(x=>x.id===iid);if(i>=0){it=a.splice(i,1)[0];break;}}if(!it)return;
  let ix=bid?tg.findIndex(x=>x.id===bid):-1;if(ix<0)ix=tg.length;tg.splice(ix,0,it);holSave(true);}
function holGSubmit(e,h,v){const f=e.target.closest('[data-gadd]');if(!f)return false;e.preventDefault();const H=holById(h.id)||h;holG(H);const inp=f.querySelector('input');const t=inp.value.trim();if(!t||!canWrite)return true;const [k,id]=f.dataset.gadd.split(':');
  if(k==='g'){const p=H.gifts.find(x=>x.id===id);if(!p)return true;const m=t.match(/^(.*?\S)\s+(\d[\d\s]{0,8})\s*(?:kr|:-)?$/i);let tt=(m?m[1]:t),nt='';const fm=tt.match(/^(.*?\S)\s+från\s+(\S.*)$/i);if(fm){tt=fm[1];nt=fm[2].trim();nt=nt.charAt(0).toUpperCase()+nt.slice(1);}const it={id:uid(),t:tt.slice(0,80),st:0};if(nt)it.note=nt.slice(0,80);if(m){const n=+m[2].replace(/\s/g,'');if(n>0)it.pr=n;}if(!it.st)delete it.st;p.items.push(it);}
  else if(k==='t'){let m=t.match(/^(.*?\S)\s+(\d[\d\s]{0,8})\s*(?:kr|:-)\s+(\S.*)$/i);let st0='';if(m)st0=m[3];else m=t.match(/^(.*?\S)\s+(\d[\d\s]{0,8})\s*(?:kr|:-)?$/i);let tt=m?m[1]:t;const fm=tt.match(/^(.*?\S)\s+från\s+(\S.*)$/i);if(fm){tt=fm[1];st0=st0||fm[2];}st0=st0.trim();st0=st0.charAt(0).toUpperCase()+st0.slice(1);const it={id:uid(),t:tt.slice(0,120)};if(st0)it.note=st0.slice(0,80);if(m){const n=+m[2].replace(/\s/g,'');if(n>0)it.pr=n;}H.theme.push(it);}
  else if(k==='c'){const b=H.chk.find(x=>x.id===id);if(b)b.items.push({id:uid(),t:t.slice(0,100),done:false});}
  else if(k==='p')H.gifts.push({id:uid(),n:t.slice(0,40),items:[]});
  holSave(true);keepScroll(()=>renderHogtid(v));const n=v.querySelector(`[data-gadd="${f.dataset.gadd}"] input`);if(n)n.focus();return true;}
function holGClick(e,h,v){const t=e.target;const re=()=>keepScroll(()=>renderHogtid(v));const H=holById(h.id)||h;
  // tryck på presentikonen eller ordet "presenter" öppnar samma ruta som +-knappen
  let b=t.closest('.hl-gtop .hl-gci,.hl-gtop .hl-gct b,.hl-gcard .hl-gci,.hl-gcard .hl-gct b');
  if(b&&canWrite){holG(H);if(H.bd&&!H.gifts.length)H.gifts.push({id:uid(),n:H.bd.n,items:[]});
    if(H.gifts.length===1){const pid=H.gifts[0].id;holFold.delete('p:'+pid);holTab='gifts';re();const p=v.querySelector(`[data-gplus="g:${pid}"]`);if(p)p.click();return true;}}
  b=t.closest('[data-hview]');if(b){holTab=b.dataset.hview;re();if(holTab==='gifts')window.scrollTo(0,0);return true;}
  b=t.closest('[data-hshopo]');if(b){const on=v.querySelector('.hl-oc.on');holShopSheet(H.id,on?on.dataset.hocc:'',re);return true;}
  b=t.closest('[data-htab]');if(b){if(!canWrite)return true;const tb=holTabs(H);const on=b.dataset.htab==='g';H.tabs={f:tb.f,g:on};if(on)holTab='gifts';else holTab='food';holSave(true);re();return true;}
  b=t.closest('[data-gwho]');if(b){holGWho=b.dataset.gwho;re();return true;}
  b=t.closest('[data-gfold]');if(b){const k=b.dataset.gfold;if(holFold.has(k))holFold.delete(k);else holFold.add(k);re();return true;}
  if(!canWrite)return false;holG(H);
  b=t.closest('[data-gplus]');if(b){const [k,id]=b.dataset.gplus.split(':');const jul=H.ic==='🎄';
    if(k==='p')holFSheet('Ny person',[{k:'n',l:'Namn',v:''}],r=>{if(r.n){H.gifts.push({id:uid(),n:r.n.slice(0,40),items:[]});holSave();}},null,re);
    else if(k==='g'){const p=H.gifts.find(x=>x.id===id);if(p)holFSheet('Ny '+(jul?'klapp':'present')+' till '+esc(p.n),[{k:'t',l:jul?'Klapp':'Present',v:''},{k:'pr',l:'Pris (kr)',v:'',n:1},{k:'note',l:'Från vem, t.ex. Tomten',v:''}],r=>{if(!r.t)return;const it={id:uid(),t:r.t.slice(0,80)};const n=+String(r.pr).replace(/\s/g,'');if(n>0)it.pr=Math.min(n|0,9999999);if(r.note)it.note=r.note.slice(0,80);p.items.push(it);holSave();},null,re);}
    else holFSheet(jul?'Nytt julinköp':'Ny idé',[{k:'t',l:jul?'Vad':'Idé',v:''},{k:'pr',l:'Pris (kr)',v:'',n:1},{k:'note',l:'Butik, t.ex. Rusta',v:''}],r=>{if(!r.t)return;const it={id:uid(),t:r.t.slice(0,120)};const n=+String(r.pr).replace(/\s/g,'');if(n>0)it.pr=Math.min(n|0,9999999);if(r.note)it.note=r.note.slice(0,80);H.theme.push(it);holSave();},null,re);
    return true;}
  b=t.closest('[data-tst]');if(b){const i=H.theme.find(x=>x.id===b.dataset.tst);if(i){if(i.st)delete i.st;else i.st=2;holSave(true);}re();return true;}
  b=t.closest('[data-gst]');if(b){for(const p of H.gifts){const i=p.items.find(x=>x.id===b.dataset.gst);if(i){i.st=((i.st|0)+1)%3;if(!i.st)delete i.st;holSave(true);break;}}re();return true;}
  b=t.closest('[data-cck]');if(b){for(const bl of H.chk){const i=bl.items.find(x=>x.id===b.dataset.cck);if(i){i.done=!i.done;holSave(true);break;}}re();return true;}
  b=t.closest('[data-gnote]');if(b){for(const p of H.gifts){const i=p.items.find(x=>x.id===b.dataset.gnote);if(i){const used=[...new Set(H.gifts.flatMap(q=>q.items.map(z=>z.note)).filter(Boolean))].slice(0,8);
    const bg=sheet(`<h2>Från vem eller kommentar</h2><label class="fl">Kommentar<input id="gnt" value="${esc(i.note||'')}" placeholder="Från Nanny" autocomplete="off" maxlength="80"></label>${used.length?`<div class="chips" style="display:flex;gap:6px;flex-wrap:wrap;margin:8px 0">${used.map(u=>`<button type="button" class="chip" data-gq="${esc(u)}">${esc(u)}</button>`).join('')}</div>`:''}<div class="tagbtns">${i.note?'<button class="btn" id="gnc">Rensa</button>':''}<button class="btn primary" id="gnk">Klar</button></div>`,'Kommentar');
    const inp=bg.querySelector('#gnt');const fin=val=>{if(val)i.note=val.trim().slice(0,80);else delete i.note;holSave(true);bg.remove();re();};
    bg.querySelectorAll('[data-gq]').forEach(c=>c.onclick=()=>fin(c.dataset.gq));bg.querySelector('#gnk').onclick=()=>fin(inp.value);inp.onkeydown=ev=>{if(ev.key==='Enter'){ev.preventDefault();fin(inp.value);}};const nc=bg.querySelector('#gnc');if(nc)nc.onclick=()=>fin('');setTimeout(()=>inp.focus(),50);break;}}return true;}
  b=t.closest('[data-gedit]');if(b){for(const p of H.gifts){const i=p.items.find(x=>x.id===b.dataset.gedit);if(i){holGEdit(H,p,i,re);break;}}return true;}
  b=t.closest('[data-gpe]');if(b){const p=H.gifts.find(x=>x.id===b.dataset.gpe);if(p)holFSheet('Person',[{k:'n',l:'Namn',v:p.n}],r=>{if(r.n){p.n=r.n.slice(0,40);holSave();}},()=>{const k=H.gifts.indexOf(p);H.gifts=H.gifts.filter(x=>x!==p);holSave();toastUndo(p.n+' borttagen',()=>{H.gifts.splice(Math.min(k,H.gifts.length),0,p);holSave();re();});},re);return true;}
  b=t.closest('[data-tedit]');if(b){const i=H.theme.find(x=>x.id===b.dataset.tedit);if(i)holFSheet(H.ic==='🎄'?'Julinköp':'Idé',[{k:'t',l:H.ic==='🎄'?'Vad':'Idé',v:i.t},{k:'pr',l:'Pris (kr)',v:i.pr||'',n:1},{k:'note',l:'Butik, t.ex. Rusta',v:i.note||''}],r=>{if(r.t){i.t=r.t.slice(0,120);const n=+String(r.pr).replace(/\s/g,'');if(n>0)i.pr=Math.min(n|0,9999999);else delete i.pr;if(r.note)i.note=r.note.slice(0,80);else delete i.note;holSave();}},()=>{H.theme=H.theme.filter(x=>x!==i);holSave();},re);return true;}
  b=t.closest('[data-cedit]');if(b){for(const bl of H.chk){const i=bl.items.find(x=>x.id===b.dataset.cedit);if(i){holFSheet('Uppgift',[{k:'t',l:'Uppgift',v:i.t}],r=>{if(r.t){i.t=r.t.slice(0,100);holSave();}},()=>{bl.items=bl.items.filter(x=>x!==i);holSave();},re);break;}}return true;}
  return false;}
function holAgeTx(m){const H=home.hol.find(x=>x.meals.includes(m));if(!H||!H.bd||!H.bd.b||!m.d)return '';const a=holBdAge(H.bd.b,m.d);return a>0?' · fyller '+a+' år':'';}
function holMenuHTML(m,bk){const gs=[...m.groups].filter(g=>g.k!=='g'&&g.items.length).sort((a,b)=>'mbga'.indexOf(a.k)-'mbga'.indexOf(b.k));if(!gs.length)return '';
  return `<div class="hl-menu">${bk?'':'<button type="button" class="hl-mx" data-hmenu>Dölj meny</button>'}<div class="hl-mk">Meny</div><div class="hl-mtt">${esc(m.t)}</div>${m.d?`<div class="hl-mdt">${holLongDate(m.d)}${!bk&&holCd(m.d)?' · '+holCd(m.d)+holAgeTx(m):''}</div>`:''}<div class="hl-mr">✦</div>${gs.map(g=>`<div class="hl-mg${g.k==='a'?' hl-ma':''}"><div class="hl-mhd"><span>${esc(g.t)}</span></div>${g.items.map(i=>`<div class="hl-md">${esc(i.t)}</div>`).join('')}</div>`).join('')}<div class="hl-mr" style="margin-top:14px">✦</div></div>`;}
function holOccSheet(h,ms,sel,re){const t=isoNow();
  const bg=sheet(`<h2>Tillfällen</h2><div class="hl-ol">${ms.map(m=>{const n=m.groups.reduce((a,g)=>a+g.items.length,0),dn=m.groups.reduce((a,g)=>a+g.items.filter(i=>i.done).length,0);const past=m.d&&m.d<t&&!holPast(h);return `<button type="button" class="hl-or${m.id===sel.id?' on':''}${past?' past':''}" data-os="${m.id}"><b>${esc(m.t)}</b><span>${m.d?fmtDay(m.d)+(holPast(h)?'':' · '+leftTxt(m.d)):'Inget datum'}</span><em>${n?dn+'/'+n:''}</em></button>`;}).join('')}</div>${canWrite&&!holPast(h)?'<button type="button" class="btn" id="hon" style="width:100%;margin-top:10px">+ Nytt tillfälle</button>':''}`,'Tillfällen');
  bg.querySelectorAll('[data-os]').forEach(b=>b.onclick=()=>{holOcc=b.dataset.os;{const mm=ms.find(x=>x.id===holOcc);holOccName=mm?mm.t.toLowerCase():'';}bg.remove();re();});const n=bg.querySelector('#hon');if(n)n.onclick=()=>{bg.remove();holNewOccSheet(h,re);};}
function holHeadSheet(h,m,re){const have=new Set(m.groups.map(g=>g.t.toLowerCase()));const op=HOL_HEADS.filter(([t])=>!have.has(t.toLowerCase()));
  const bg=sheet(`<h2>Ny rubrik</h2><div class="hl-sug" style="margin-bottom:10px">${op.map(([t],i)=>`<button type="button" class="hl-sgb" data-oh="${i}">${esc(t)}</button>`).join('')}</div><div class="tagbtns"><button class="btn primary" id="hown">Egen rubrik…</button></div>`,'Ny rubrik');
  bg.querySelectorAll('[data-oh]').forEach(b=>b.onclick=()=>{const [t,k]=op[+b.dataset.oh];m.groups.push({id:uid(),t,k,items:[]});holSave();bg.remove();re();});
  bg.querySelector('#hown').onclick=()=>{bg.remove();holNameSheet('Ny rubrik','',nm=>{m.groups.push({id:uid(),t:nm,k:/sött|bak|fika|efterrätt|dessert|godis/i.test(nm)?'b':/göra|förbered/i.test(nm)?'g':/aktivitet|pyssl/i.test(nm)?'a':'m',items:[]});holSave();re();});};}
function holClick2(e,h,v,L){const t=e.target;const re=()=>keepScroll(()=>renderHogtid(v));
  const o=t.closest('[data-hopen]');if(o){go('hogtid-'+o.dataset.hopen);return true;}
  const ms=[...h.meals].sort((a,b)=>(a.d||'9').localeCompare(b.d||'9'));
  const oc=t.closest('[data-hocc]');if(oc){if(holTab!=='plan')holTab='food';holPick=null;holOcc=oc.dataset.hocc;const mm=ms.find(x=>x.id===holOcc);holOccName=mm?mm.t.toLowerCase():'';re();return true;}
  if(t.closest('[data-hlist]')&&ms.length){holOccSheet(h,ms,holSel(h,ms),re);return true;}
  const nv=t.closest('[data-hnv]');if(nv&&ms.length){const i=ms.indexOf(holSel(h,ms))+ +nv.dataset.hnv;if(i>=0&&i<ms.length){holOcc=ms[i].id;holOccName=ms[i].t.toLowerCase();re();}return true;}
  if(t.closest('[data-hmenu]')){holMenuOpen=!holMenuOpen;re();return true;}
  if(t.closest('[data-hplx]')&&ms.length){const m=holSel(h,ms);m.plan=[];holPlanOpen='';holSave();re();return true;}
  if(t.closest('[data-htdo]')&&ms.length){const m=holSel(h,ms);holPlTaskPop(h,null,re,{m});return true;}
  if(t.closest('[data-htdx]')&&ms.length){holTodoOpen='';re();return true;}
  if(t.closest('[data-hplo]')&&ms.length){holPlanOpen=holSel(h,ms).id;re();return true;}
  if(t.closest('[data-psug]')&&ms.length){const m=holSel(h,ms);m.plan=(m.plan||[]).concat(HOL_PLSUG(m.t).map(([tm,x])=>({id:uid(),tm,t:x})));holSave();re();return true;}
  const pd=t.closest('[data-pdel]');if(pd&&ms.length){const m=holSel(h,ms);m.plan=(m.plan||[]).filter(x=>x.id!==pd.dataset.pdel);holSave();re();return true;}
  if(t.closest('[data-hnewh]')&&ms.length){holHeadSheet(h,holSel(h,ms),re);return true;}
  if(t.closest('[data-hnewocc]')){holNewOccSheet(h,re);return true;}
  const ny=t.closest('[data-hnewy]');if(ny){const n=holMakeYear(L,+ny.dataset.hnewy);go('hogtid-'+n.id);return true;}
  if(t.closest('[data-hideas]')&&ms.length){holAddSheet(h.id,holSel(h,ms).id,'',re);return true;}
  const pl=t.closest('[data-hplan]');if(pl){const f=holFind(h,pl.dataset.hplan);if(f){const m=h.meals.find(mm=>mm.groups.some(g=>g.items.includes(f.it)));holPlanTo(f.it.t,m&&m.d);}return true;}
  const ab=t.closest('[data-hab]');if(ab){const [mi,gi]=ab.parentElement.dataset.hw.split('|');const M=h.meals.find(x=>x.id===mi),G=M&&M.groups.find(x=>x.id===gi);if(G&&G.k!=='g'){keepScroll(()=>holAddInline(h.id,mi,gi,re,ab.parentElement));}else if((G||(M&&!gi))&&typeof holPlTaskPop==='function')holPlTaskPop(h,null,re,{m:M});else holAddSheet(h.id,mi,gi,re);return true;}
  const ad=t.closest('[data-hplus]');if(ad){const w=v.querySelector('[data-hgen="'+ad.dataset.hplus+'"]');if(w)keepScroll(()=>holAddInline(h.id,ad.dataset.hplus,'',re,w));else{const fb=v.querySelector('[data-hfirst]');if(fb)fb.click();}return true;}
  const gen=t.closest('[data-hgen] button');if(gen){const w=gen.parentElement;keepScroll(()=>holAddInline(h.id,w.dataset.hgen,'',re,w));return true;}
  if(t.closest('[data-hyears]')){holYearsSheet(h,L);return true;}
  if(t.closest('[data-hundo]')){holDoUndo(v);return true;}
  const ha=t.closest('[data-hact]');if(ha){const f=holFind(h,ha.dataset.hact);if(f){f.it.st=f.it.st===2?0:2;holSave(true);re();}return true;}
  // Ett tryck på en rätt byter bara status (ljus, mörkare, mörkast). Ändra rätten gör man med pennan, då öppnas en popup (holDishEdit)
  const hs=t.closest('[data-hst]');if(hs){try{localStorage.setItem('matsedel-hlhint','1')}catch(x){}const f=holFind(h,hs.dataset.hst);if(f){f.it.st=((f.it.st||0)+1)%3;holSave(true);re();}return true;}
  if(t.closest('[data-hmove]')){holMoveMode=!holMoveMode;re();return true;}
  const srv=t.closest('[data-hserve]');if(srv){const m=h.meals.find(x=>x.id===srv.dataset.hserve);if(m)holServe(m);return true;}
  if(t.closest('[data-hstart]')&&ms.length){const sel=holSel(h,ms);holPick={mid:sel.id,set:new Set()};re();return true;}
  if(t.closest('[data-hpback]')){holPick=null;re();return true;}
  const pk=t.closest('[data-hpk]');if(pk&&holPick){const k=pk.dataset.hpk;holPick.set.has(k)?holPick.set.delete(k):holPick.set.add(k);re();return true;}
  const pa=t.closest('[data-hpall]');if(pa&&holPick){const ks=pa.dataset.hpall.split(',');const all=ks.every(k=>holPick.set.has(k));ks.forEach(k=>all?holPick.set.delete(k):holPick.set.add(k));re();return true;}
  if(t.closest('[data-hpgo]')&&holPick&&ms.length){const sel=holSel(h,ms);const src=holLastSrc(h,L,sel);if(!src||!holPick.set.size)return true;const added=[];
    for(const g of src.m.groups){if(g.k==='g')continue;const pick=g.items.filter(i=>holPick.set.has(i.id));if(!pick.length)continue;let tg=sel.groups.find(x=>x.k===g.k&&x.t.toLowerCase()===g.t.toLowerCase());if(!tg){tg={id:uid(),t:g.t,k:g.k,items:[]};sel.groups.push(tg);}
      for(const i of pick){const n={id:uid(),t:i.t};if(i.who)n.who=i.who;if(i.link)n.link=i.link;tg.items.push(n);added.push([tg,n]);}}
    holPick=null;holSave(true);re();toastUndo(added.length+(added.length===1?' rätt':' rätter')+' från '+src.h.y+' tillagda',()=>{for(const [g,n] of added){const k=g.items.indexOf(n);if(k>=0)g.items.splice(k,1);}holSave(true);re();});return true;}
  const sv=t.closest('[data-hsv]');if(sv){const f=holFind(h,sv.dataset.hsv);if(f){f.it.sv=!f.it.sv;holSave(true);re();}return true;}
  const hd=t.closest('[data-hdel]');if(hd){const f=holFind(h,hd.dataset.hdel);if(f){const it=f.it,arr=f.arr,k=f.k;arr.splice(k,1);if(it.src){h.skip=[...(h.skip||[]),it.src];}holSave();re();toastUndo(it.t+' borttagen',()=>{arr.splice(Math.min(k,arr.length),0,it);if(it.src)h.skip=(h.skip||[]).filter(z=>z!==it.src);holSave();re();});}return true;}
  const hm=t.closest('[data-hmode]');if(hm){holMode=hm.dataset.hmode;re();return true;}
  if(t.closest('[data-hsvclr]')){for(const m of h.meals)for(const g of m.groups)for(const i of g.items)i.sv=false;holSave(true);re();return true;}
  if(t.closest('[data-hgo="i"]')){holShopSheet(h.id,ms.length?holSel(h,ms).id:'',re);return true;}
  return false;}
function holClick(e,h,v){const t=e.target;const re=()=>keepScroll(()=>renderHogtid(v));
  const hc=t.closest('[data-hcopyh]');if(hc){holCopySheet(h);return;}
  const gb=t.closest('[data-hgo]');if(gb){if(gb.dataset.hgo)go('hogtid-'+h.id+'-'+gb.dataset.hgo);return;}
  const ck=t.closest('[data-hck]');if(ck){const f=holFind(h,ck.dataset.hck);if(f&&canWrite){f.it.done=!f.it.done;if(f.it.done)f.it.dd=isoNow();holSave(true);re();}return;}
  const ed=t.closest('[data-hed]');if(ed){if(canWrite)holItemSheet(h,ed.dataset.hed,re,ed.closest('.hl-it')||null);return;}
  const ct=t.closest('[data-hcart]');if(ct){holCart(h,ct.dataset.hcart,re);return;}
  const mi=t.closest('[data-hmiss]');if(mi){const d=h.prep.find(x=>x.id===mi.dataset.hmiss);if(!d)return;const open=d.items.filter(i=>!i.done);d.items=d.items.filter(i=>i.done);let td=h.prep.find(x=>x.d===isoNow());if(!td){td={id:uid(),d:isoNow(),items:[]};h.prep.push(td);}td.items.push(...open);holSave();toastUndo(open.length+' uppgifter flyttade till idag',()=>{td.items=td.items.filter(i=>!open.includes(i));d.items.push(...open);holSave();re();});re();return;}
  if(t.closest('[data-hnewm]')){holMealSheet(h,null,re);return;}
  const me=t.closest('[data-hmed]');if(me){holMealSheet(h,h.meals.find(m=>m.id===me.dataset.hmed),re);return;}
  const ng=t.closest('[data-hnewg]');if(ng){holNameSheet('Ny grupp','',nm=>{const m=h.meals.find(x=>x.id===ng.dataset.hnewg);if(m){m.groups.push({id:uid(),t:nm,items:[]});holSave();re();}});return;}
  const eg=t.closest('[data-hegt]');if(eg){const [k,id]=eg.dataset.hegt.split(':');const b=document.querySelector(k==='hmed'?`[data-hmed="${id}"]`:'[data-hedit]');if(b)b.click();return;}
  const gm=t.closest('[data-hgmv]');if(gm){const [gid,dir]=gm.dataset.hgmv.split(':');const dv=+dir;for(const m of h.meals){const g=m.groups.find(x=>x.id===gid);if(!g)continue;
    if(!m.ord){const food=[...m.groups].filter(x=>x.k!=='g').sort((a,b)=>'mbag'.indexOf(a.k)-'mbag'.indexOf(b.k));m.groups=[...food,...m.groups.filter(x=>x.k==='g')];m.ord=1;}
    const i=m.groups.indexOf(g);let j=i+dv;while(j>=0&&j<m.groups.length&&m.groups[j].k==='g')j+=dv;if(j<0||j>=m.groups.length)break;[m.groups[i],m.groups[j]]=[m.groups[j],m.groups[i]];holSave(true);re();break;}return;}
  const gx=t.closest('[data-hgdel]');if(gx){const id=gx.dataset.hgdel;for(const m of h.meals){const k=m.groups.findIndex(x=>x.id===id);if(k>=0){const g=m.groups[k];m.groups.splice(k,1);holSave(true);re();toastUndo('Rubriken ”'+g.t+'” borttagen',()=>{m.groups.splice(Math.min(k,m.groups.length),0,g);holSave(true);re();});break;}}return;}
  const ge=t.closest('[data-hged]');if(ge){const id=ge.dataset.hged;for(const m of h.meals){const g=m.groups.find(x=>x.id===id);if(g){holNameSheet('Ändra rubrik',g.t,nm=>{g.t=nm;holSave();re();},()=>{m.groups=m.groups.filter(x=>x!==g);holSave();re();});}}return;}
  if(t.closest('[data-hnewd]')){holDaySheet(h,null,re);return;}
  const de=t.closest('[data-hded]');if(de){holDaySheet(h,h.prep.find(d=>d.id===de.dataset.hded),re);return;}
  if(t.closest('[data-hclear]')){const gone=h.shop.filter(x=>x.done);h.shop=h.shop.filter(x=>!x.done);holSave();toastUndo(gone.length+' köpta varor borttagna',()=>{h.shop.push(...gone);holSave();re();});re();return;}
  if(t.closest('[data-hfetch]')){let n=0;for(const m of h.meals)for(const g of m.groups)for(const i of g.items){const r=recOf(famOf(i.t).key);if(r&&r.ing)for(const l of r.ing.split('\n')){const nm=holCore(l);if(nm&&!h.shop.some(x=>x.t.toLowerCase()===nm.toLowerCase())){h.shop.push({id:uid(),t:nm,loc:guessLoc(nm),done:false});n++;}}}holSave();toast(n?n+' varor hämtade från recepten':'Inga nya varor hittades i recepten');re();return;}
  const cp=t.closest('[data-hcopy]');if(cp){const [mn,gn,it]=cp.dataset.hcopy.split('|');let m=h.meals.find(x=>x.t.toLowerCase()===mn.toLowerCase());if(!m){m={id:uid(),t:mn,d:'',groups:[]};h.meals.push(m);}let g=m.groups.find(x=>x.t.toLowerCase()===gn.toLowerCase());if(!g){g={id:uid(),t:gn,items:[]};m.groups.push(g);}const ni={id:uid(),t:it,done:false,who:'',link:''};g.items.push(ni);holSave();toastUndo(it+' tillagd i '+m.t,()=>{g.items=g.items.filter(x=>x!==ni);holSave();});return;}
  if(t.closest('[data-himp]')){holImportSheet(false,h.id);return;}
  if(t.closest('[data-hbimg]')){holBdImgSheet(h,re);return true;}
  if(t.closest('[data-hedit]')){const bg=sheet(`<h2>${esc(h.t)}</h2><label class="fl">Namn<input id="hnm" value="${esc(h.t)}"></label><div class="tagbtns"><button class="btn" id="hdel">Ta bort högtiden</button><button class="btn primary" id="hok">Spara</button></div>`,'Ändra högtid',true);
    bg.querySelector('#hok').onclick=()=>{const n=bg.querySelector('#hnm').value.trim();if(n){h.t=n.slice(0,60);holSave();bg.remove();re();}};
    bg.querySelector('#hdel').onclick=()=>{bg.remove();const idx=home.hol.indexOf(h);home.hol.splice(idx,1);holSave();toastUndo(h.t+' borttagen',()=>{home.hol.splice(idx,0,h);holSave();});goReplace('hogtider');};}}
const holQty=l=>{const m=String(l).match(/^\s*([\d½¼¾][\d½¼¾.,\s\/-]*\s*(?:g|kg|hg|dl|l|ml|cl|msk|tsk|krm|st|förp|port|burk|klyftor?|skivor?)?)(?![a-zåäö])/i);return m?m[1].trim().slice(0,30):'';};
const holCore=l=>String(l).replace(/^#.*/,'').replace(/^[\d½¼¾.,\s\/-]+(?:g|kg|hg|dl|l|ml|cl|msk|tsk|krm|st|förp|port|burk|klyftor?|skivor?)?\b\s*/i,'').replace(/\(.*?\)/g,'').replace(/,.*$/,'').trim().slice(0,60);
function holBdImgSheet(h,re){const bg=sheet(`<h2>Välj bild</h2><p class="hint" style="margin:0 0 10px">Visas för ${esc(h.bd.n)} i alla år. Auto väljer efter ålder.</p><div class="bd-pick">${['','bd1','bd2','bd3','bd4'].map(k=>`<button type="button" class="bd-pk${(h.bd.im||'')===k?' on':''}" data-bim="${k}">${k?`<img alt="" src="${HOL_IMG[k]}">`:'<span>Auto</span>'}</button>`).join('')}</div><div class="tagbtns"><button class="btn primary" id="bok">Spara</button></div>`,'Bild');
  let bim=h.bd.im||'';bg.querySelectorAll('[data-bim]').forEach(b=>b.onclick=()=>{bim=b.dataset.bim;bg.querySelectorAll('[data-bim]').forEach(x=>x.classList.toggle('on',x===b));});
  bg.querySelector('#bok').onclick=()=>{for(const x of home.hol)if(x.bd&&x.bd.n===h.bd.n&&x.bd.b===h.bd.b){if(bim)x.bd.im=bim;else delete x.bd.im;}holSave();bg.remove();re();};}
function holNameSheet(title,val,ok,del){const bg=sheet(`<h2>${esc(title)}</h2><label class="fl">Namn<input id="hnm" value="${esc(val)}"></label><div class="tagbtns">${del?'<button class="btn" id="hdel">Ta bort</button>':''}<button class="btn primary" id="hok">Spara</button></div>`,title);const inp=bg.querySelector('#hnm');setTimeout(()=>inp.focus(),60);
  const go2=()=>{const n=inp.value.trim();if(!n)return;bg.remove();ok(n.slice(0,60));};bg.querySelector('#hok').onclick=go2;inp.onkeydown=e=>{if(e.key==='Enter')go2();};const d=bg.querySelector('#hdel');if(d)d.onclick=()=>{bg.remove();del();};}
function holItemSheet(h,id,re,anchor,noScroll){const f=holFind(h,id);if(!f)return;const it=f.it;
  /* uppgifter (Att göra) har samma ruta här som i Planering */
  if(h.meals.some(m=>m.groups.some(g=>g.k==='g'&&g.items===f.arr))){holPlTaskPop(h,it,re);return;}
 const isG=f.kind==='g'&&h.meals.some(m=>m.groups.some(g=>(g.k==='g'||g.k==='a')&&g.items===f.arr));const isMB=f.kind==='g'&&h.meals.some(m=>m.groups.some(g=>g.k!=='g'&&g.k!=='a'&&g.items===f.arr));
  if(isMB){const row=anchor||document.querySelector(`.hl-pc .hl-pi[data-iid="${id}"]`);if(row){holDishEdit(h.id,id,re,row,noScroll);return;}}
  const bg=(anchor?(h2,l)=>inlineWrap(h2,anchor):sheet)(`<h2>${isMB?'Rätt':'Ändra'}</h2>${(()=>{const mm=h.meals.find(x=>x.groups.some(g=>g.items===f.arr));return mm?`<div class="hsh-k">${esc(h.t)} · ${esc(mm.t)}</div>`:'';})()}
<label class="fl">Text<input id="hit" value="${esc(it.t)}"></label>${isMB?'<div class="apk" id="apk"></div>':''}${isMB?(()=>{const mm=h.meals.find(x=>x.groups.some(g=>g.items===f.arr));const gs=mm?mm.groups.filter(g=>g.k!=='g'&&g.k!=='a'):[];return gs.length>1?`<label class="fl">Rubrik<select id="hig">${gs.map(g=>`<option value="${g.id}"${g.items===f.arr?' selected':''}>${esc(g.t)}</option>`).join('')}</select></label>`:'';})():''}${f.kind!=='s'?`<div class="hl-2col"><label class="fl">Vem ansvarar <span class="flh">valfritt</span><input id="hiw" value="${esc(it.who||'')}" placeholder="Namn"></label><label class="fl">Länk <span class="flh">valfritt</span><input id="hil" value="${esc(it.link||'')}" placeholder="https://…"></label></div><label class="fl">Anteckning <span class="flh">valfritt</span><textarea id="hin" rows="1" placeholder="t.ex. recept, mängd, vem som tar med">${esc(it.note||'')}</textarea></label>`:''}${isG?`<label class="fl">Gör senast <span class="flh">valfritt</span><input id="hid" type="date" value="${esc(it.due||'')}"></label>`:''}<div class="tagbtns"><button class="btn" id="hdel">Ta bort</button><button class="btn primary" id="hok">Spara</button></div>`,'Ändra');
  if(anchor){ieOpen={k:'hol',hid:h.id,id,el:bg};if(!noScroll)ieScroll(bg);}
  const apk=isMB?artPicker(bg.querySelector('#apk'),()=>bg.querySelector('#hit').value,()=>''):null;if(apk){let tm;bg.querySelector('#hit').addEventListener('input',()=>{clearTimeout(tm);tm=setTimeout(apk.redraw,180);});}

  bg.querySelector('#hok').onclick=()=>{const t=bg.querySelector('#hit').value.trim();if(!t)return;ieOpen=null;it.t=t.slice(0,100);if(f.kind!=='s'){it.who=bg.querySelector('#hiw').value.trim().slice(0,30);const l=bg.querySelector('#hil').value.trim();if(isG)it.due=bg.querySelector('#hid').value;it.link=/^https?:\/\//i.test(l)?l.slice(0,400):(l?'https://'+l.slice(0,390):'');{const nt=bg.querySelector('#hin');if(nt){const v=nt.value.trim().slice(0,300);if(v)it.note=v;else delete it.note;}}{const gsel=bg.querySelector('#hig');if(gsel&&isMB){const mm=h.meals.find(x=>x.groups.some(g=>g.items===f.arr));const tg=mm&&mm.groups.find(g=>g.id===gsel.value);if(tg&&tg.items!==f.arr){f.arr.splice(f.k,1);tg.items.push(it);}}}}if(f.kind==='s')it.loc=guessLoc(it.t)===it.loc?it.loc:it.loc;bg.remove();if(apk)apk.save(t);holSave();re();};
  bg.querySelector('#hdel').onclick=()=>{f.arr.splice(f.k,1);if(it.src)h.skip=[...(h.skip||[]),it.src];holSave();bg.remove();toastUndo('Raden borttagen',()=>{f.arr.splice(f.k,0,it);if(it.src)h.skip=(h.skip||[]).filter(z=>z!==it.src);holSave();re();});re();};}
// ----- Ändra och lägga till rätter direkt i menyn -----
function holPutDish(g,t,link){const nid=uid();g.items.push({id:nid,t:String(t).slice(0,100),done:false,who:'',link:link||''});return nid;}
const holHeadKind=nm=>/sött|bak|fika|efterrätt|dessert|godis/i.test(nm)?'b':/aktivitet|pyssl/i.test(nm)?'a':'m';
// Små popupfönster mitt på skärmen (ersätter korten som fälldes ut inne i menyn). Tryck på bakgrunden stänger.
function holPop(html,label){const bg=sheetModal(html,label);bg.classList.add('pA','hl-pop');return bg;}
function holDishEdit(hid,id,re,row,noScroll){
  const get=()=>{const H=holById(hid);const f=H&&holFind(H,id);if(!f)return null;return {H,f,it:f.it,m:H.meals.find(x=>x.groups.some(g=>g.items===f.arr))};};
  const c=get();if(!c||!c.m)return;const it=c.it;
  const fld=(i,l,v)=>`<input id="${i}" value="${esc(v||'')}" placeholder="${l}" aria-label="${l}" autocomplete="off">`;
  const d=holPop(`<div class="hl-ppk">Ändra rätt</div>${fld('hit','Rätt',it.t)}<div class="hl-seg" role="group" aria-label="Status">${['Planerad','Allt hemma','Klar'].map((x,i)=>`<button type="button" data-edst="${i}">${x}</button>`).join('')}</div><div class="hl-chs" role="group" aria-label="Rubrik"></div><div class="hl-edm" hidden>${fld('hiw','Vem lagar?',it.who)}${fld('hil','Länk till recept',it.link)}<textarea id="hin" rows="1" placeholder="Anteckning" aria-label="Anteckning">${esc(it.note||'')}</textarea><div class="apk" id="apk"></div></div><div class="hl-edf"><button type="button" class="hl-lnk" data-eddel>Ta bort</button><button type="button" class="hl-lnk" data-edmore aria-expanded="false">Mer</button><button type="button" class="hl-ok" data-close>Klar</button></div>`,'Ändra rätt');
  const q=s=>d.querySelector(s);
  const apk=artPicker(q('#apk'),()=>q('#hit').value,()=>'');q('#apk').addEventListener('click',()=>apk.save(q('#hit').value.trim()));
  // sparar fälten utan att rita om, så att tryck och tangentbord inte tappas bort
  const commit=()=>{const x=get();if(!x)return;const o=x.it,was=JSON.stringify(o);const t=q('#hit').value.trim();if(t)o.t=t.slice(0,100);o.who=q('#hiw').value.trim().slice(0,30);const l=q('#hil').value.trim();o.link=/^https?:\/\//i.test(l)?l.slice(0,400):(l?'https://'+l.slice(0,390):'');const nt=q('#hin').value.trim().slice(0,300);if(nt)o.note=nt;else delete o.note;if(JSON.stringify(o)!==was){holSave(true);apk.save(o.t);}};
  const paint=()=>{const x=get();if(!x)return;d.querySelectorAll('[data-edst]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.edst===(x.it.st||0)));
    const gs=x.m.groups.filter(g=>g.k!=='g'&&g.k!=='a');q('.hl-chs').innerHTML=gs.length>1?gs.map(g=>`<button type="button" data-edg="${g.id}" aria-pressed="${g.items===x.f.arr}">${esc(g.t)}</button>`).join(''):'';};
  paint();
  d.addEventListener('change',commit);d.addEventListener('input',e=>{if(e.target.id==='hit')apk.redraw();});
  d.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();commit();d.remove();re();}});
  d.addEventListener('click',e=>{const t=e.target;
    if(t===d){commit();re();return;}
    if(t.closest('[data-close]')){commit();re();return;}
    const st=t.closest('[data-edst]');if(st){commit();const x=get();if(x){x.it.st=+st.dataset.edst;holSave(true);re();paint();}return;}
    const gb=t.closest('[data-edg]');if(gb){commit();const x=get();const g=x&&x.m.groups.find(z=>z.id===gb.dataset.edg);if(g&&g.items!==x.f.arr){x.f.arr.splice(x.f.k,1);g.items.push(x.it);holSave(true);re();paint();}return;}
    const mo=t.closest('[data-edmore]');if(mo){const box=q('.hl-edm');box.hidden=!box.hidden;mo.setAttribute('aria-expanded',!box.hidden);mo.textContent=box.hidden?'Mer':'Mindre';return;}
    if(t.closest('[data-eddel]')){commit();const x=get();if(!x)return;const {arr,k}=x.f,o=x.it;arr.splice(k,1);if(o.src)x.H.skip=[...(x.H.skip||[]),o.src];holSave();d.remove();toastUndo('Raden borttagen',()=>{arr.splice(k,0,o);if(o.src)x.H.skip=(x.H.skip||[]).filter(z=>z!==o.src);holSave();re();});re();}});
}
function holAddAnchor(mid,gid){return document.querySelector(gid?`.hl-pc [data-hw="${mid}|${gid}"]`:`.hl-pc [data-hgen="${mid}"]`);}
// gid tomt = det generella pluset, då väljs rubriken efter rättens namn
function holAddInline(hid,mid,gid,re,anchor,noScroll){
  const lv=()=>{const H=holById(hid);const M=H&&H.meals.find(x=>x.id===mid);return {H,M,G:M&&gid?M.groups.find(x=>x.id===gid):null};};
  const {H:H0,M:M0,G:G0}=lv();if(!M0||(gid&&!G0))return;const L=(holCatList().find(c=>c.L.includes(H0))||{L:[H0]}).L;
  const nm=x=>String(x).toLowerCase().trim();const akt=!!G0&&G0.k==='a';const cats=G0?holHeadCats(G0.t,G0.k):null;
  const svgX='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const svgV='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
  const svgI='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg>';
  const svgR='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  const svgOk='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  const d=holPop(`<div class="hl-nrh"><div class="hl-ppk">${G0?'Lägg till i '+esc(G0.t):(akt?'Ny aktivitet':'Ny rätt')}</div><button type="button" class="hl-nrx" data-close aria-label="Stäng">${svgX}</button></div><form class="hl-aform hl-nr"><input class="hl-ain" placeholder="${akt?'Skriv en aktivitet…':'Skriv en rätt…'}" aria-label="${G0?'Lägg till i '+esc(G0.t):'Lägg till rätt'}" autocomplete="off" enterkeyhint="done">${G0?'':`<div class="hl-nrrow"><span class="hl-nrl"></span><button type="button" class="hl-nrcur" data-adtog aria-expanded="false"><span></span>${svgV}</button><span class="hl-nrmine" hidden>ditt val</span></div><div class="hl-nrhs" role="group" aria-label="Rubrik" hidden></div><input class="hl-own" placeholder="Namn på rubriken" aria-label="Namn på rubriken" hidden>`}<div class="hl-nrsl"></div><div class="hl-chs hl-sugs"></div><button type="button" class="hl-nrall" data-adall><i>${svgI}</i><span><b>Bläddra bland idéer</b><small>Tidigare år och förslag, sorterat per rubrik</small></span>${svgR}</button><div class="hl-nrok" aria-live="polite"></div><button type="submit" class="hl-nradd" disabled>Lägg till</button></form>`,'Lägg till rätt');
  const q=s=>d.querySelector(s);const inp=q('.hl-ain');
  let pick=null,allHeads=false,open=false,done=''; // pick: vald rubrik i det generella pluset, annars gissas den. Valet ligger kvar mellan tilläggen och styr förslagen
  let P=holPastItems(H0,L,M0);
  const auto=(M,t)=>{const hit=P.items.find(x=>nm(x.t)===nm(t));const cat=(hit&&hit.cat)||holDishCat(t,null);const g=holTargetGroup(M,cat,false);if(g)return {t:g.t,k:g.k};const [n,k]=HOL_CANON[cat];return {t:n,k};};
  const heads=M=>{const t=inp.value.trim();const cur=pick||(t?auto(M,t):null);const own=M.groups.filter(g=>g.k!=='g'&&g.k!=='a').map(g=>({t:g.t,k:g.k}));
    const rest=HOL_HEADS.filter(([n,k])=>k!=='g'&&k!=='a'&&!own.some(o=>nm(o.t)===nm(n))).map(([n,k])=>({t:n,k}));
    if(cur&&!own.some(o=>nm(o.t)===nm(cur.t)))own.push(cur);
    return {cur,list:allHeads?[...own,...rest.filter(r=>!own.some(o=>nm(o.t)===nm(r.t)))]:own};};
  let shown=[];
  const drawHeads=()=>{if(G0)return;const {M}=lv();if(!M)return;const t=!!inp.value.trim();const {cur,list}=heads(M);shown=list;
    q('.hl-nrl').textContent=t?'Hamnar under':'Visa förslag för';
    const cb=q('.hl-nrcur');cb.firstElementChild.textContent=cur?cur.t:'Alla rubriker';cb.setAttribute('aria-expanded',open);
    q('.hl-nrmine').hidden=!(t&&pick);
    const hs=q('.hl-nrhs');hs.hidden=!open;if(!open)return;
    const on=o=>t?!!cur&&nm(cur.t)===nm(o.t):!!pick&&nm(pick.t)===nm(o.t);
    hs.innerHTML=(t?'':`<button type="button" data-adh="-1" aria-pressed="${!pick}">Alla rubriker</button>`)+list.map((o,i)=>`<button type="button" data-adh="${i}" aria-pressed="${on(o)}">${esc(o.t)}</button>`).join('')+(allHeads?'':'<button type="button" class="hl-nrmore" data-admore>Fler…</button>')+'<button type="button" class="hl-nrmore" data-adown>+ Egen rubrik</button>';};
  let sugs=[];
  const drawSugs=()=>{const {M}=lv();if(!M)return;const s=nm(inp.value);const seen=new Set();const pc=pick?holHeadCats(pick.t,pick.k):(s?null:cats);
    sugs=P.items.filter(x=>{const k=nm(x.t);if(seen.has(k)||holHas(M,x.t))return false;if(akt?x.cat!=='akt':(x.cat==='gor'||x.cat==='akt'))return false;if(s&&(!k.includes(s)||k===s))return false;if(pc&&(x.cat==='ovr'||!pc.includes(x.cat)))return false;seen.add(k);return true;}).slice(0,6);
    q('.hl-nrsl').textContent=sugs.length?(s?'Förslag som passar':'Förslag från tidigare år')+(pick?' · '+pick.t:''):'';
    q('.hl-sugs').innerHTML=sugs.map((x,i)=>`<button type="button" data-adsug="${i}">+ ${esc(x.t)}</button>`).join('');};
  const sync=()=>{const t=!!inp.value.trim();q('.hl-nradd').disabled=!t;const ok=q('.hl-nrok');ok.innerHTML=done&&!t?svgOk+'<span>'+esc(done)+'</span>':'';};
  const draw=()=>{drawHeads();drawSugs();sync();};
  const add=(t,link)=>{t=String(t).trim();if(!t)return;const {M,G}=lv();if(!M)return;let g=G;
    if(!g){const own=q('.hl-own');const o=!own.hidden&&own.value.trim()?{t:own.value.trim().slice(0,40),k:holHeadKind(own.value)}:(pick||auto(M,t));g=M.groups.find(x=>nm(x.t)===nm(o.t));if(!g){g={id:uid(),t:o.t,k:o.k,items:[]};M.groups.push(g);}if(!own.hidden){pick={t:g.t,k:g.k};own.value='';own.hidden=true;}}
    holPutDish(g,t,link);holSave();done=t+' lades till'+(G?'':' under '+g.t);inp.value='';open=false;allHeads=false;P=holPastItems(holById(hid),L,M);draw();re();inp.focus({preventScroll:true});};
  draw();inp.focus({preventScroll:true});
  inp.oninput=()=>{done='';draw();};
  q('form').onsubmit=e=>{e.preventDefault();e.stopPropagation();const hit=P.items.find(x=>nm(x.t)===nm(inp.value));add(inp.value,hit&&hit.link);};
  d.addEventListener('click',e=>{const t=e.target;
    const s=t.closest('[data-adsug]');if(s){const x=sugs[+s.dataset.adsug];if(x)add(x.t,x.link);return;}
    if(t.closest('[data-adtog]')){open=!open;drawHeads();return;}
    const hb=t.closest('[data-adh]');if(hb){const i=+hb.dataset.adh;pick=i<0?null:shown[i];open=false;q('.hl-own').hidden=true;draw();return;}
    if(t.closest('[data-admore]')){allHeads=true;drawHeads();return;}
    if(t.closest('[data-adown]')){open=false;drawHeads();const own=q('.hl-own');own.hidden=false;own.focus();return;}
    if(t.closest('[data-adall]')){holAddSheet(hid,mid,gid,re);}});
}
function holMealSheet(h,m,re){const bg=sheet(`<h2>${m?'Ändra måltid':'Ny måltid'}</h2><label class="fl">Namn<input id="hnm" value="${esc(m?m.t:'')}" placeholder="t.ex. Julafton"></label><label class="fl">Datum <span class="flh">valfritt</span><input id="hdt" type="date" value="${m&&m.d||''}"></label><div class="tagbtns">${m?'<button class="btn" id="hdel">Ta bort</button>':''}<button class="btn primary" id="hok">Spara</button></div>`,'Måltid');
  bg.querySelector('#hok').onclick=()=>{const n=bg.querySelector('#hnm').value.trim();if(!n)return;const d=bg.querySelector('#hdt').value;if(m){m.t=n.slice(0,60);m.d=d;}else h.meals.push({id:uid(),t:n.slice(0,60),d,groups:holMkGroups()});holSave();bg.remove();re();};
  const d=bg.querySelector('#hdel');if(d)d.onclick=()=>{bg.remove();const idx=h.meals.indexOf(m);h.meals.splice(idx,1);h.del=[...(h.del||[]),m.id].slice(-200);holSave();toastUndo(m.t+' borttagen',()=>{h.meals.splice(idx,0,m);h.del=(h.del||[]).filter(z=>z!==m.id);holSave();re();});re();};}
function holDaySheet(h,d,re){const bg=sheet(`<h2>${d?'Ändra dag':'Ny dag'}</h2><label class="fl">Datum <span class="flh">tomt = "Att göra"</span><input id="hdt" type="date" value="${d&&d.d||''}"></label><div class="tagbtns">${d?'<button class="btn" id="hdel">Ta bort dagen</button>':''}<button class="btn primary" id="hok">Spara</button></div>`,'Dag');
  bg.querySelector('#hok').onclick=()=>{const v2=bg.querySelector('#hdt').value;if(d)d.d=v2;else h.prep.push({id:uid(),d:v2,items:[]});holSave();bg.remove();re();};
  const x=bg.querySelector('#hdel');if(x)x.onclick=()=>{bg.remove();const idx=h.prep.indexOf(d);h.prep.splice(idx,1);holSave();toastUndo('Dagen borttagen',()=>{h.prep.splice(idx,0,d);holSave();re();});re();};}
function holSuggest(t){const r=recOf(famOf(t).key);if(r&&r.ing){const L=r.ing.split('\n').filter(l=>l.trim()&&!/^#/.test(l)).map(l=>l.trim());if(L.length)return {src:'Ditt recept',L:L.map(l=>({t:holCore(l)||l,show:l}))};}
  const s=t.toLowerCase();for(const [rx,L] of HOL_ING)if(rx.test(s))return {src:'Vanliga ingredienser, inget eget recept',L:L.map(x=>({t:x,show:x}))};return {src:'Inget förslag än',L:[]};}
function holCart(h,id,re){const f=holFind(h,id);if(!f)return;const sg=holSuggest(f.it.t);const om=h.meals.find(m=>m.groups.some(g=>g.items.includes(f.it)));const occ=om?om.id:'';const sameO=s=>(s.occ||'')===occ;
  const rows=sg.L.map((x,i)=>{const have=home.inv&&home.inv.length&&invFind(x.t,'any');const inList=h.shop.some(s=>s.t.toLowerCase()===x.t.toLowerCase()&&!s.done&&sameO(s));return `<label class="hl-sg"><input type="checkbox" data-sg="${i}"><span>${esc(x.show)}</span>${have?'<em>finns i frysen</em>':inList?'<em>redan i listan</em>':''}</label>`;}).join('');
  const bg=sheet(`<h2>Lägg i inköp</h2><p class="hint" style="margin:0 0 8px"><b>${esc(f.it.t)}</b> · ${esc(sg.src)}</p><div>${rows||'<div class="muted small" style="padding:6px 2px">Inget recept hittades. Skriv de varor du behöver nedan.</div>'}</div><form id="hcx" class="hl-sform" style="margin-top:8px"><input placeholder="Egen vara, t.ex. kanel" autocomplete="off" enterkeyhint="done"><button type="submit" class="btn">Lägg till</button></form><div id="hxl" class="hl-sug"></div><div class="tagbtns"><button class="btn primary" id="hok">Klar</button></div>`,'Lägg i inköp');
  const extra=[];const xl=bg.querySelector('#hxl'),xi=bg.querySelector('#hcx input');
  const addX=()=>{const ns=holSplitQ(xi.value);if(!ns.length)return;for(const o of ns)if(!extra.some(z=>z.t.toLowerCase()===o.t.toLowerCase()))extra.push(o);xi.value='';xl.innerHTML=extra.map(x=>`<span class="hl-sgb">✓ ${esc(x.q?x.q+' '+x.t:x.t)}</span>`).join('');};
  bg.querySelector('#hcx').onsubmit=e=>{e.preventDefault();addX();xi.focus({preventScroll:true});};
  bg.querySelector('#hok').onclick=()=>{addX();const add=[...bg.querySelectorAll('[data-sg]')].filter(c=>c.checked).map(c=>({t:sg.L[+c.dataset.sg].t,q:holQty(sg.L[+c.dataset.sg].show)})).concat(extra);if(!add.length){toast('Skriv vilken vara som ska med');xi.focus();return;}let n=0;for(const {t,q} of add){if(!h.shop.some(s=>s.t.toLowerCase()===t.toLowerCase()&&!s.done&&sameO(s))){h.shop.push({id:uid(),t:t.slice(0,80),loc:guessLoc(t),done:false,...(q?{q}:{}),...(occ?{occ}:{})});n++;}}holSave();bg.remove();if(re)re();toast(n?n+' varor i inköpslistan':'Redan i listan');};}
const holCatId=h=>h.ic==='🎂'&&h.who?'kb'+h.who:'k'+(holCatKey(h).codePointAt(0));
// Julen räknar alltid ner till julafton, även när det finns adventsfikor före
function holIsJul(c){const f=c.L[0];return !f.bd&&/^jul(\s|$|\d)/i.test(holCatName(f,c.L));}
function holCountDate(c){if(!holIsJul(c))return c.nd;const t=isoNow(),y=+t.slice(0,4);return (t.slice(5)<='12-24'?y:y+1)+'-12-24';}
function holCatList(){const G={};for(const x of home.hol)(G[holCatKey(x)]=G[holCatKey(x)]||[]).push(x);return Object.values(G).map(L=>{L.sort((a,b)=>b.y-a.y||a.t.localeCompare(b.t,'sv'));return {L,nd:holNextDate(L)};}).sort((a,b)=>(a.nd||'9').localeCompare(b.nd||'9'));}
const holLt=nd=>{const lt=nd?leftTxt(nd):'';return lt?(/kvar/.test(lt)?'om '+lt.replace(' kvar',''):lt)+' · '+fmtDay(nd):'';};
function holRowBig(x){const s=holStats(x);const pa=holPast(x);return `<div class="big" data-hopen="${x.id}"><span class="ic">${x.ic||'🎄'}</span><div><b>${esc(x.t)}</b><small>${x.meals.length} ${x.meals.length===1?'måltid':'måltider'} · ${s.t} rätter</small></div><div class="pg">${pa?'':(s.t?s.d+' av '+s.t+'<br>klara':'')}</div>${canWrite?`<button type="button" class="who hl-copy" data-hcopyh="${x.id}">Kopiera</button>`:''}</div>`;}
let holShopList='';
function holListClick(v){v.onclick=e=>{{const gx=e.target.closest('[data-hgifts]');if(gx){const H=holById(gx.dataset.hgifts);if(H){holOccH=H.id;holOcc='';holMoveMode=false;holMemEdit=false;holFold.clear();holTab='gifts';go('hogtid-'+H.id);}return;}const sx=e.target.closest('[data-hshopx]');if(sx){holShopSheet(sx.dataset.hshopx,'',()=>renderHogtiderList(v));return;}}{const hx=e.target.closest('[data-hnext]');if(hx){const H=holById(hx.dataset.hnext);if(H){holOccH=H.id;holOcc=hx.dataset.hm;holMoveMode=false;holMemEdit=false;holFold.clear();holTab='food';const m=H.meals.find(z=>z.id===holOcc);holOccName=m?m.t.toLowerCase():'';go('hogtid-'+H.id);}return;}}if(e.target.closest('[data-hbd]')){go('hogtid-kbd');return;}if(e.target.closest('[data-hshopm]')){const bg=sheet(`<h2>🛒 Inköpslistor</h2><div style="display:flex;flex-direction:column;gap:8px">${holShopList}</div><div class="tagbtns"><button class="btn" data-close>Stäng</button></div>`,'Inköpslistor');bg.querySelectorAll('[data-hshop]').forEach(b=>b.onclick=()=>{bg.remove();holShopSheet(b.dataset.hshop,'',()=>renderHogtiderList(v));});return;}const sb=e.target.closest('[data-hshop]');if(sb){holShopSheet(sb.dataset.hshop,'',()=>renderHogtiderList(v));return;}const c=e.target.closest('[data-hcopyh]');if(c){e.stopPropagation();holCopySheet(holById(c.dataset.hcopyh));return;}const k=e.target.closest('[data-hcat]');if(k){const c=holCatList().find(x=>holCatId(x.L[0])===k.dataset.hcat);if(c)holOpenCat(c.L);return;}const o=e.target.closest('[data-hopen]');if(o){go('hogtid-'+o.dataset.hopen);return;}
    if(e.target.closest('#hNew'))holNewSheet();if(e.target.closest('#hImp'))holImportSheet();};}
function renderHogtiderList(v){holOccH='';holDet=true;holSub='todo';setHeader('Högtider','Jul, påsk och fester');
  const bdc=holCatList().filter(c=>c.L[0].bd);
  const stTx=L=>{const inst=L.find(x=>x.y===holTarget(L));if(!inst||!holReal(inst))return '';let n=0,d=0;for(const m of inst.meals)for(const g of m.groups){if(g.k==='g'||g.k==='a')continue;for(const i of g.items){n++;if((i.st||0)>=2)d++;}}
    const gi=(inst.gifts||[]).flatMap(p=>p.items);const parts=[n?n+(n===1?' rätt':' rätter'):'',n?d+' klara':'',gi.length?gi.filter(i=>i.st===2).length+' av '+gi.length+(inst.ic==='🎄'?' klappar':' presenter'):''].filter(Boolean);return parts.join(' · ');};
  const cards=holCatList().filter(c=>!c.L[0].bd).map(c=>{const f=c.L[0];const nm=holCatName(f,c.L);const st=stTx(c.L);
    return {nd:c.nd||'9999',h:`<div class="big" data-hcat="${holCatId(f)}"><span class="ic">${f.ic||'🍽️'}</span><div><b>${esc(nm)}</b><small>${st?esc(st):c.L.length===1?'1 år · '+f.y:c.L.length+' år · senast '+f.y}</small></div><div class="pg">${holLt(holCountDate(c)).split(' · ').map(esc).join('<br>')}</div><span class="muted">›</span></div>`};});
  if(bdc.length){const c0=bdc[0];const age=holBdAge(c0.L[0].bd.b,c0.nd);cards.push({nd:c0.nd||'9999',h:`<div class="big" data-hbd="1"><span class="ic">🎂</span><div><b>Födelsedagar</b><small>Nästa: ${esc(holCatName(c0.L[0],c0.L))} fyller ${age} år</small></div><div class="pg">${holLt(c0.nd).split(' · ').map(esc).join('<br>')}</div><span class="muted">›</span></div>`});}
  cards.sort((a,b)=>a.nd.localeCompare(b.nd));
  const td=isoNow();let h='';
  {const cand=holCatList().filter(c=>!c.L[0].bd).map(c=>{const inst=c.L.find(x=>x.y===holTarget(c.L));const ms=inst?(inst.meals||[]).filter(m=>m.d&&m.d>=td).sort((a,b)=>a.d.localeCompare(b.d)):[];return ms.length?{c,inst,m:ms[0],ms}:null;}).filter(Boolean).sort((a,b)=>a.m.d.localeCompare(b.m.d));
   const nx=cand[0];
   if(nx){const {inst,m}=nx;const food=(m.groups||[]).filter(g=>g.k!=='g');const planned=food.flatMap(g=>g.items).map(i=>i.t).filter(Boolean);const miss=food.filter(g=>!g.items.length&&g.k!=='a').map(g=>g.t);
     const dd=new Date(m.d+'T12:00:00');let cd='';
     if(inst.ic==='🎄'){const ja=(inst.meals||[]).find(z=>/julafton/i.test(z.t)&&z.d)||{d:(today.getFullYear())+'-12-24'};const dl=Math.round((new Date(ja.d+'T12:00:00')-new Date(td+'T12:00:00'))/864e5);if(dl>0)cd=`<button type="button" class="hc2-cd" data-hopen="${inst.id}"><span class="hc2-cl"><span><b>${dl}</b> ${dl===1?'dag':'dagar'} till julafton</span><i>›</i></span></button>`;}
     h+=`<div class="hc2"><button type="button" class="hc2-top" data-hnext="${inst.id}" data-hm="${m.id}"><span class="hc2-d"><b>${dd.getDate()}</b>${MONS[dd.getMonth()]}</span><span class="hc2-t"><small>Härnäst · ${esc(holLt(m.d).split(' · ')[0])}</small><b>${esc(m.t)}</b></span>${occImg(m.t)?`<img class="hc2-occ" alt="" src="${occImg(m.t)}">`:''}</button>${planned.length?`<div class="hc2-dl"><span class="hc2-tx">${esc(planned.slice(0,4).join(', '))}${planned.length>4?' …':''}</span></div>`:''}${cd}</div>`;
   }
  }
  {const dt=nd=>{const x=new Date(nd+'T12:00:00');return `<span class="hc2-d s"><b>${x.getDate()}</b>${MONS[x.getMonth()]}</span>`;};
   const rows=[];
   for(const c of holCatList()){const f=c.L[0];if(f.bd){if(c.nd)rows.push({nd:c.nd,bd:1,im:f.bd.im||'',a:`data-hcat="${holCatId(f)}"`,t:holCatName(f,c.L)+' fyller '+holBdAge(f.bd.b,c.nd)});continue;}
     let nd=holCountDate(c),t=holCatName(f,c.L);const inst=c.L.find(x=>x.y===holTarget(c.L));
     if(inst&&nd===td&&!holIsJul(c)){const nm=(inst.meals||[]).filter(z=>z.d&&z.d>td).sort((p,q)=>p.d.localeCompare(q.d))[0];if(nm){nd=nm.d;t=nm.t;}}
     if(nd)rows.push({nd,ic:(f.ic==='🦃'?'🍂':f.ic)||'🍽️',a:`data-hcat="${holCatId(f)}"`,t});}
   rows.sort((p,q)=>p.nd.localeCompare(q.nd));
   if(rows.length){const dl=nd=>Math.round((new Date(nd+'T12:00:00')-new Date(td+'T12:00:00'))/864e5);const dtx=nd=>{const x=new Date(nd+'T12:00:00');return x.getDate()+' '+MONS[x.getMonth()];};const pl=nd=>{const n=dl(nd);return n<=0?'idag':n===1?'i morgon':n+' dagar';};
     const hcol=ic=>({'🎄':'#FAECE7','🕯️':'#FAECE7','🐣':'#FAEEDA','🎃':'#FAEEDA','🎆':'#E6F1FB','🥂':'#E6F1FB','❤️':'#FBEAF0'}[ic]||'var(--soft)');
     const hr=rows.filter(r=>!r.bd),br=rows.filter(r=>r.bd);
     const nmn=n=>n<=0?'idag':n===1?'i morgon':'om '+n+' dagar';
     const bcol=['#F6D9B8','#D9E3F3','#E3EED5','#EAD9F0','#FBEAF0'];
     const tile=r=>{if(r.bd){const [nm,ag]=r.t.split(' fyller ');const co=bcol[[...nm].reduce((x,ch)=>x+ch.charCodeAt(0),0)%bcol.length];return `<button type="button" class="hol-ci" ${r.a}><span class="hol-cc hol-cci" style="background:${co}"><img alt="" src="${bdImgFor(nm,r.im)}"></span><b>${esc(nm)}</b><small>fyller ${esc(ag||'')}<br>${nmn(dl(r.nd))}</small></button>`;}
       return `<button type="button" class="hol-ci" ${r.a}><span class="hol-cc${holImgFor(r.t)?' hol-cci':''}" style="background:${hcol(r.ic)}">${holImgFor(r.t)?`<img alt="" src="${holImgFor(r.t)}">`:r.ic}</span><b>${esc(r.t)}</b><small>${nmn(dl(r.nd))}</small></button>`;};
     h+=`<div class="hm-sh" style="margin-top:20px"><h3>Kommande</h3></div><div class="hol-grid">${rows.map(tile).join('')}${canWrite?`<button type="button" class="hol-ci" id="hNew"><span class="hol-cc hol-cn">＋</span><b>Ny högtid</b><small>&nbsp;</small></button>`:''}</div>`;}   else h+='<div class="card muted small">Inga högtider än. Skapa en ny eller klistra in en gammal anteckning.</div>';}
  let shp='',fab='';window._holSb=[];{const sb=holCatList().map((c,ix)=>{const t=holTarget(c.L);const inst=c.L.find(x=>x.y===t);return inst?{inst,n:inst.shop.filter(i=>!i.done).length,ix}:null;}).filter(Boolean).filter(o=>!(o.inst.bd&&!o.n)).filter((o,k)=>k===0||o.n>0);
    if(sb.length){const nAll=sb.reduce((a,o)=>a+o.n,0);
      window._holSb=sb;}else window._holSb=[];}
  if(canWrite&&!h.includes('id="hNew"'))h+=`<div class="rk-foot" style="margin-top:14px"><button type="button" class="qelink" id="hNew">+ Ny högtid</button></div>`;
  window._holSb=[];v.innerHTML=h+(shp?'<div style="margin-top:14px">'+shp+'</div>':'')+'<div style="height:70px"></div>'+fab;holListClick(v);v.querySelectorAll('.hol-circs').forEach(el=>{const u=()=>el.classList.toggle('more',el.scrollWidth-el.clientWidth-el.scrollLeft>6);u();el.addEventListener('scroll',u,{passive:true});setTimeout(u,60);});if(typeof evFab==='function')setTimeout(evFab,0);}
function renderHogtidCat(v){if(typeof hdrMenu==='function')hdrMenu([]);const c=holCatList().find(x=>holCatId(x.L[0])===route.id);if(!c){setHeader('Högtider','');v.innerHTML='<div class="card">Den här högtiden finns inte längre.</div>';return;}
  const f=c.L[0];const nm=holCatName(f,c.L);setHeader((f.ic||'🍽️')+' '+nm,c.L.length+' år');
  v.innerHTML=(c.nd?`<div class="hl-hero"><div class="k">Nästa gång</div><b>${esc(holLt(c.nd))}</b></div>`:'')+c.L.map(holRowBig).join('');holListClick(v);}
function holCreate(name,ic,y){const h={id:uid(),t:name.slice(0,60),ic:ic||'🎄',y:y||today.getFullYear(),meals:[],prep:[],shop:[],mine:true};home.hol.push(h);return h;}
const HOL_ICONS=['🎄','🐣','🎆','🌸','☀️','🦞','🎃','🦃','🍂','❄️','🕯️','🎉','🥂','🍽️','🎂','🎈','🍰','🎁','💍','🎓','👑','⛪','🐟','⭐'];
const HOL_ICON_RX=[[/jul|advent|lucia/i,'🎄'],[/påsk/i,'🐣'],[/nyår/i,'🎆'],[/midsommar/i,'🌸'],[/kräft/i,'🦞'],[/halloween/i,'🎃'],[/thanksgiving/i,'🍂'],[/bröllop/i,'💍'],[/student|examen/i,'🎓'],[/dop|konfirm/i,'⛪'],[/sommar/i,'☀️'],[/höst/i,'🍂'],[/vinter/i,'❄️'],[/nationaldag/i,'🇸🇪'],[/fest|party|kalas/i,'🎉']];
function holIconFor(n){for(const [rx,ic] of HOL_ICON_RX)if(rx.test(n))return ic;return '';}
function holNewSheet(){const y=today.getFullYear();let tpl='own',ic='🍽️',icManual=false;
  const have=new Set(holCatList().map(c=>holCatKey(c.L[0])));
  const SUG=[['Jul','🎄'],['Påsk','🐣'],['Nyår','🎆'],['Midsommar','🌸'],['Kräftskiva','🦞'],['Halloween','🎃']].filter(([n])=>!holCatList().some(c=>new RegExp('^'+n,'i').test(holCatName(c.L[0],c.L))));
  const bg=sheet(`<h2>Ny högtid</h2><div class="hl-tpl">${[['bd','🎂','Födelsedag och kalas','Tårta, nedräkning, mat och fika samt presenter och kalas.'],['dinner','🍽️','Familjemiddag','Bara mat. Presenter och planering kan slås på senare.'],['own','✨','Egen högtid','Påsk, nyår, midsommar eller något annat.']].map(([k,i,n,d])=>`<button type="button" class="hl-tp${k==='own'?' on':''}" data-tpl="${k}"><b>${i} ${n}</b><span>${d}</span></button>`).join('')}</div>
  <div class="fl"><span id="hnl">Namn</span><div class="hn-row"><button type="button" class="hn-ic" id="hicb" aria-label="Byt ikon" aria-expanded="false">${ic}</button><input id="hnm" value="" placeholder="T.ex. Nyår ${y}" autocomplete="off" aria-label="Namn"></div></div>
  <div class="hl-icpick" id="hicx" hidden><div class="hl-icgrid">${HOL_ICONS.map(e=>`<button type="button" class="hl-ic" data-hix="${e}" aria-label="Ikon ${e}">${e}</button>`).join('')}</div></div>
  ${SUG.length?`<div class="hn-sug" id="hsug">${SUG.map(([n,i])=>`<button type="button" class="hn-s" data-hs="${n}" data-hi="${i}">${i} ${n}</button>`).join('')}</div>`:''}
  <label class="fl" id="hdw" style="display:none"><span id="hdl">Datum</span><input id="hdt" type="date"></label>
  <button type="button" class="hl-fromnote" id="hFromNote"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M8.5 10h7M8.5 14h7M8.5 18h4"/></svg><span><b>Från en gammal anteckning</b><small>Klistra in en planering, så delar appen upp den</small></span><i aria-hidden="true">›</i></button>
  <div class="tagbtns"><button class="btn primary" id="hok">Skapa</button></div>`,'Ny högtid');
  const nm=bg.querySelector('#hnm'),icb=bg.querySelector('#hicb'),icx=bg.querySelector('#hicx'),sug=bg.querySelector('#hsug');
  const setIc=e=>{ic=e;icb.textContent=e;bg.querySelectorAll('[data-hix]').forEach(x=>x.classList.toggle('on',x.dataset.hix===e));};setIc(ic);
  bg.querySelector('#hFromNote').onclick=()=>{bg.remove();holImportSheet(true);};
  icb.onclick=()=>{icx.hidden=!icx.hidden;icb.setAttribute('aria-expanded',String(!icx.hidden));};
  bg.querySelectorAll('[data-hix]').forEach(b=>b.onclick=()=>{setIc(b.dataset.hix);icManual=true;icx.hidden=true;icb.setAttribute('aria-expanded','false');});
  nm.oninput=()=>{if(tpl==='own'&&!icManual){const g=holIconFor(nm.value);setIc(g||'🍽️');}};
  if(sug)sug.querySelectorAll('[data-hs]').forEach(b=>b.onclick=()=>{nm.value=b.dataset.hs+' '+y;setIc(b.dataset.hi);icManual=false;sug.querySelectorAll('[data-hs]').forEach(x=>x.classList.toggle('on',x===b));});
  bg.querySelectorAll('[data-tpl]').forEach(b=>b.onclick=()=>{tpl=b.dataset.tpl;bg.querySelectorAll('[data-tpl]').forEach(x=>x.classList.toggle('on',x===b));
    const own=tpl==='own';icb.hidden=!own;icx.hidden=true;if(sug)sug.hidden=!own;bg.querySelector('#hdw').style.display=own?'none':'';
    bg.querySelector('#hnl').textContent=tpl==='bd'?'Vems födelsedag?':'Namn';bg.querySelector('#hdl').textContent=tpl==='bd'?'Födelsedatum (med år)':'Datum';
    if(tpl==='bd'){ic='🎂';nm.value='';nm.placeholder='T.ex. Elsa';bg.querySelector('#hdt').max=isoNow();}else if(tpl==='dinner'){ic='🍽️';nm.value='';nm.placeholder='T.ex. Middag med farmor';bg.querySelector('#hdt').removeAttribute('max');}else{nm.value='';nm.placeholder='T.ex. Nyår '+y;setIc(holIconFor(nm.value)||'🍽️');icManual=false;}});
  bg.querySelector('#hok').onclick=()=>{let n=nm.value.trim();if(!n&&tpl!=='dinner'){nm.focus();return;}const dt=bg.querySelector('#hdt').value||'';
    if(tpl==='bd'){if(!dt){toast('Ange födelsedatum');bg.querySelector('#hdt').focus();return;}if(dt>isoNow()){toast('Födelsedatumet ligger i framtiden');return;}
      const nb=holNextBd(dt);const yy=+nb.slice(0,4);const gen=/[sxz]$/i.test(n)?n:n+'s';const h=holCreate(gen+' födelsedag '+yy,'🎂',yy);h.bd={n:n.slice(0,40),b:dt,...(typeof bim==='string'&&bim?{im:bim}:{})};h.who=uid();h.dt=nb;
      h.meals=[{id:uid(),t:'Kalaset',d:nb,groups:holMkGroups('Kalaset','🎂')}];h.tabs={f:true,g:true};holSave();bg.remove();go('hogtid-'+h.id);return;}
    if(tpl==='dinner'){if(!n)n='Middag';const yy=dt?+dt.slice(0,4):((n.match(/(20\d\d)/)||[])[1]?+n.match(/(20\d\d)/)[1]:y);if(!/20\d\d/.test(n))n+=' '+yy;const h=holCreate(n,'🍽️',yy);
      h.meals=[{id:uid(),t:'Middag',d:dt,groups:holMkGroups('Middag','🍽️')}];if(dt)h.dt=dt;h.tabs={f:true,g:false};
      holSave();bg.remove();go('hogtid-'+h.id);return;}
    const m=n.match(/(20\d\d)/);const h=holCreate(n,ic,m?+m[1]:y);const meals=ic==='🎄'?[['Julafton','-12-24'],['Juldagen','-12-25']]:ic==='🐣'?[['Påskafton',''],['Påskdagen','']]:ic==='🎆'?[['Nyårsafton','-12-31']]:[['Måltid','']];
    h.meals=meals.map(([t,d])=>({id:uid(),t,d:d?h.y+d:'',groups:holMkGroups()}));holSave();bg.remove();go('hogtid-'+h.id);};}
function holCopySheet(src){const y0=src.y;const nm=/\d{4}/.test(src.t)?src.t.replace(/\d{4}/,m=>String(+m+1)):src.t+' (kopia)';
  const bg=sheet(`<h2>Kopiera ${esc(src.t)}</h2><label class="fl">Nytt namn<input id="hnm" value="${esc(nm)}"></label><div class="sec">Vad ska med?</div>${src.meals.map((m,i)=>`<label class="hl-sg"><input type="checkbox" data-cm="${i}" checked><span>${esc(m.t)}</span><em>${m.groups.reduce((n,g)=>n+g.items.length,0)} rätter</em></label>`).join('')}<div class="tagbtns"><button class="btn primary" id="hok">Kopiera</button></div>`,'Kopiera högtid');
  bg.querySelector('#hok').onclick=()=>{const n=bg.querySelector('#hnm').value.trim();if(!n)return;const my=n.match(/(20\d\d)/);const ny=my?+my[1]:y0+1;const sh=ny-y0;const sd=d=>d?(+d.slice(0,4)+sh)+d.slice(4):'';
    const h=holCreate(n,src.ic,ny);if(src.bd){h.bd={...src.bd};h.who=src.who;}if(src.tabs)h.tabs={...src.tabs};const pick=[...bg.querySelectorAll('[data-cm]')].filter(c=>c.checked).map(c=>src.meals[+c.dataset.cm]);
    h.meals=pick.map(m=>({id:uid(),t:m.t,d:sd(m.d),groups:m.groups.map(g=>({id:uid(),t:g.t,k:g.k||'',items:g.items.map(i=>({id:uid(),t:i.t,done:false,who:i.who||'',link:i.link||'',...(i.due?{due:sd(i.due)}:{})}))}))}));
    if(bg.querySelector('#hcs')&&bg.querySelector('#hcs').checked)h.shop=src.shop.map(i=>({id:uid(),t:i.t,loc:i.loc,done:false}));
    holSave();bg.remove();go('hogtid-'+h.id);};}
const HOL_MEAL_RX=/^(julafton|juldagen|annandag jul|uppsittarkväll|(första|andra|tredje|fjärde|\d)\.?\s*advent\w*|nyårsafton|nyårsdagen|nyår|påskafton|påskdagen|påsk(?:afton|dagen|bakelse|mat|bord|lunch|middag)|långfredag|skärtorsdag|lucia|midsommar\w*|julbord|julmat|jullunch)\b/i;
const HOL_GRP_RX=/^(kallt|varmt|sött|mat|efterrätt|dessert|dryck|bröd|tillbehör|förrätt|varmrätt|plock|baka|sås|snacks)\s*:?$/i;
const HOL_PREP_RX=/^(preppa|att göra|göra idag|förbered\w*)\s*:?$/i,HOL_SHOP_RX=/^(köp|att köpa|inköp|inköpslista)\s*:?$/i,HOL_DATE_RX=/^(\d{1,2})\s*[\/.\-]\s*(\d{1,2})\s*:?$/,HOL_DATE2_RX=/^(\d{1,2})\s+(januari|februari|mars|april|maj|juni|juli|augusti|september|oktober|november|december)\s*:?$/i;
const HOL_MD={julafton:'-12-24',juldagen:'-12-25','annandag jul':'-12-26',nyårsafton:'-12-31'};
function parseHolText(text,name,ic,year){const h=holCreate(name,ic,year);let mode='',meal=null,grp=null,day=null,last=null;
  const MN=['januari','februari','mars','april','maj','juni','juli','augusti','september','oktober','november','december'];
  const newMeal=t=>{meal={id:uid(),t:t.slice(0,60),d:HOL_MD[t.toLowerCase()]?year+HOL_MD[t.toLowerCase()]:'',groups:[]};h.meals.push(meal);grp=null;mode='m';};
  const getGrp=()=>{if(!meal)newMeal('Måltid');if(!grp){grp={id:uid(),t:'Rätter',items:[]};meal.groups.push(grp);}return grp;};
  const dayFor=iso=>{let d=h.prep.find(x=>x.d===iso);if(!d){d={id:uid(),d:iso,items:[]};h.prep.push(d);}return d;};
  const pad=n=>String(n).padStart(2,'0');
  for(let raw of String(text).split(/\r?\n/)){let l=raw.replace(/[ ​]/g,' ').trim();if(!l){continue;}
    if(/^[★☆⭐\s]+$/.test(l))continue;
    const done=/[✔✅☑]/.test(l);l=l.replace(/[✔✅☑✓]/g,'').replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu,'').replace(/^[•\-*▪◦·]+\s*/,'').replace(/\s+/g,' ').trim();if(!l)continue;
    if(/^https?:\/\/\S+$/.test(l)){if(last)last.link=l.slice(0,400);continue;}
    const bare=l.replace(/:$/,'');
    if(HOL_PREP_RX.test(l)){mode='p';day=dayFor('');continue;}
    if(HOL_SHOP_RX.test(l)){mode='s';continue;}
    let dm=l.match(HOL_DATE_RX);if(dm&&(+dm[2]<1||+dm[2]>12||+dm[1]<1||+dm[1]>31))dm=null;if(dm){mode='p';day=dayFor(year+'-'+pad(+dm[2])+'-'+pad(+dm[1]));continue;}
    dm=l.match(HOL_DATE2_RX);if(dm){mode='p';day=dayFor(year+'-'+pad(MN.indexOf(dm[2].toLowerCase())+1)+'-'+pad(+dm[1]));continue;}
    if(l.length<=34&&HOL_MEAL_RX.test(bare)&&!HOL_GRP_RX.test(bare)){newMeal(bare.replace(/\s*[\d.]+\s*$/,''));continue;}
    if(l.length<=20&&HOL_GRP_RX.test(l)){if(mode!=='m'&&!meal)newMeal('Måltid');mode='m';grp={id:uid(),t:bare[0].toUpperCase()+bare.slice(1).toLowerCase(),items:[]};meal.groups.push(grp);continue;}
    if(/^lag:?$/i.test(l)||/^\d{1,2}[.:]\d{2}(\s*[-–]\s*\d{1,2}[.:]\d{2})?$/.test(l)){continue;}
    let who='';const wm=l.match(/\(([^)]{2,14})\)\s*$/);if(wm&&/^(pappa|mamma|[A-ZÅÄÖ][a-zåäö]+)$/.test(wm[1])){who=wm[1];l=l.replace(/\s*\([^)]*\)\s*$/,'');}
    const it={id:uid(),t:l.slice(0,100),done,who,link:''};last=it;
    if(mode==='s')h.shop.push({id:it.id,t:it.t,loc:guessLoc(it.t),done});
    else if(mode==='p'){if(!day)day=dayFor('');day.items.push(it);}
    else getGrp().items.push(it);}
  h.prep=h.prep.filter(d=>d.items.length);
  h.meals.forEach(m=>{if(!m.groups.length)m.groups=holMkGroups();});
  return h;}
function holImportSheet(fromNew,tid){const y=today.getFullYear();
  const hols=(home.hol||[]).filter(h=>!h.bd).sort((a,b)=>(b.y||0)-(a.y||0));let tgt=tid||'';const T0=tid?holById(tid):null;
  const bg=sheet(`<div class="hi-top">${fromNew?'<button type="button" class="hi-back" data-hiback>‹ Tillbaka</button>':'<span></span>'}<b>Från anteckning</b><button type="button" class="hi-x" data-close aria-label="Stäng">✕</button></div>
  <textarea id="hit" rows="8" class="qeinput hi-ta" placeholder="Jul 2025&#10;Julafton&#10;Kallt: gravad lax, sill&#10;Varmt: köttbullar, Janssons&#10;22/12 baka lussekatter&#10;Köp: julmust, glögg" aria-label="Anteckning"></textarea>
  <div class="hi-ph"><span>Så här blir det</span><small id="hiLive"></small></div><div id="hiPrev" class="hi-prev"><p class="muted small" style="margin:10px 12px">Klistra in en anteckning ovan så visas uppdelningen här.</p></div>
  ${T0?`<div class="hi-into">Läggs till i <b>${esc(T0.ic||'')} ${esc(T0.t)}</b>. Måltider med samma namn fylls på.</div>`:hols.length?`<div class="hi-ph"><span>Lägg in som</span></div><div class="segtabs hi-seg"><button type="button" class="seg on" data-hit="">Ny högtid</button><button type="button" class="seg" data-hit="x">Lägg till i …</button></div><select id="hiSel" class="hi-sel" hidden aria-label="Välj högtid">${hols.map(h=>`<option value="${h.id}">${esc(h.ic||'')} ${esc(h.t)}</option>`).join('')}</select>`:''}
  <div class="tagbtns"><button class="btn primary" id="hok" disabled>Skapa</button></div>`,'Från anteckning');
  bg.querySelector('.sheet').classList.add('tall','hisheet');
  const ta=bg.querySelector('#hit'),pv=bg.querySelector('#hiPrev'),ok=bg.querySelector('#hok'),live=bg.querySelector('#hiLive');
  const bk=bg.querySelector('[data-hiback]');if(bk)bk.onclick=()=>{bg.remove();holNewSheet();};
  let nameOver=null;
  const detect=tx=>{const L=String(tx).split(/\r?\n/);const k=L.findIndex(l=>l.trim());if(k<0)return {name:'',body:tx};const f=L[k].replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu,'').trim().replace(/:$/,'');
    if(f.length<=30&&(/\b20\d\d\b/.test(f)||/^(jul|påsk|nyår|midsommar)\w*$/i.test(f))&&!(HOL_MEAL_RX.test(f)&&!/\b20\d\d\b/.test(f))){L.splice(k,1);return {name:f,body:L.join('\n')};}
    return {name:'',body:tx};};
  const icOf=n=>/påsk/i.test(n)?'🐣':/nyår/i.test(n)?'🎆':/jul/i.test(n)?'🎄':'🍽️';
  const dry=(tx,n,ic,yr)=>{const o=holCreate;holCreate=(nm,i,yy)=>({id:'x',t:nm.slice(0,60),ic:i,y:yy,meals:[],prep:[],shop:[]});try{return parseHolText(tx,n,ic,yr);}finally{holCreate=o;}};
  const cur=()=>{const D=detect(ta.value);let n=(nameOver!=null?nameOver:D.name)||`Jul ${y-1}`;const m=n.match(/(20\d\d)/);const yr=m?+m[1]:y;if(!m&&nameOver==null&&!D.name)n=n;return {n,yr,ic:icOf(n),body:D.body,found:!!D.name};};
  const fd=iso=>{if(!iso)return 'Utan datum';const p=iso.split('-');return (+p[2])+'/'+(+p[1]);};
  const draw=()=>{if(T0){ok.textContent='Lägg till';}if(!ta.value.trim()){pv.innerHTML='<p class="muted small" style="margin:10px 12px">Klistra in en anteckning ovan så visas uppdelningen här.</p>';ok.disabled=true;live.textContent='';return;}
    const c=cur();const P=dry(c.body,c.n,c.ic,c.yr);const nI=P.meals.reduce((a,m)=>a+m.groups.reduce((b,g)=>b+g.items.length,0),0);
    pv.innerHTML=`<div class="hi-name"><span>${c.ic}</span><input id="hiNm" value="${esc(c.n)}" aria-label="Namn"><small>${c.found&&nameOver==null?'hittat i texten':''}</small></div>
    <div class="hi-s"><div class="hi-l">Måltider · ${P.meals.length}</div>${P.meals.map(m=>`<div class="hi-m"><b>${esc(m.t)}</b>${m.d?` <small class="muted">${fd(m.d)}</small>`:''}<div class="hi-g">${m.groups.filter(g=>g.items.length).map(g=>`${esc(g.t)} · ${g.items.length} ${g.items.length===1?'rätt':'rätter'}`).join('<br>')||'<span class="muted">Inga rätter</span>'}</div></div>`).join('')||'<div class="muted small">Inga måltider hittade</div>'}</div>
    ${P.prep.length?`<div class="hi-s"><div class="hi-l">Förberedelser · ${P.prep.reduce((a,d)=>a+d.items.length,0)}</div>${P.prep.map(d=>`<div class="hi-r">${fd(d.d)} · ${d.items.map(i=>esc(i.t)).join(', ')}</div>`).join('')}</div>`:''}
    ${P.shop.length?`<div class="hi-s"><div class="hi-l">Inköp · ${P.shop.length}</div><div class="hi-r">${P.shop.map(i=>esc(i.t)).join(', ')}</div></div>`:''}`;
    const ni=pv.querySelector('#hiNm');ni.oninput=()=>{nameOver=ni.value;ok.textContent=tgt?ok.textContent:('Skapa '+ni.value.trim());};
    ni.onchange=()=>{draw();};
    ok.disabled=!(P.meals.length||P.prep.length||P.shop.length);live.textContent=`${nI} rätter · ${P.shop.length} varor`;
    if(!tgt)ok.textContent='Skapa '+c.n;if(T0){const nmw=pv.querySelector('.hi-name');if(nmw)nmw.hidden=true;}};
  let tm=null;ta.oninput=()=>{clearTimeout(tm);tm=setTimeout(draw,200);};
  const sel=bg.querySelector('#hiSel');
  bg.querySelectorAll('[data-hit]').forEach(b=>b.onclick=()=>{bg.querySelectorAll('[data-hit]').forEach(x=>x.classList.toggle('on',x===b));tgt=b.dataset.hit?sel.value:'';sel.hidden=!b.dataset.hit;ok.textContent=tgt?'Lägg till':'Skapa '+cur().n;});
  if(sel)sel.onchange=()=>{if(tgt)tgt=sel.value;};
  ok.onclick=()=>{const c=cur();if(!ta.value.trim())return;
    if(!tgt){const h=parseHolText(c.body,c.n,c.ic,c.yr);holSave();bg.remove();toast(`${h.meals.length} måltider, ${holStats(h).t} rätter, ${h.prep.length} dagar, ${h.shop.length} varor`);go('hogtid-'+h.id);return;}
    const T=holById(tgt);if(!T)return;const P=dry(c.body,c.n,c.ic,T.y||c.yr);
    for(const m of P.meals){const em=T.meals.find(x=>x.t.toLowerCase()===m.t.toLowerCase());if(!em){T.meals.push(m);continue;}
      for(const g of m.groups){if(!g.items.length)continue;const eg=em.groups.find(x=>x.t.toLowerCase()===g.t.toLowerCase());if(eg)eg.items.push(...g.items);else em.groups.push(g);}}
    for(const d of P.prep){const ed=T.prep.find(x=>x.d===d.d);if(ed)ed.items.push(...d.items);else T.prep.push(d);}
    T.shop.push(...P.shop);holSave();bg.remove();toast(`Tillagt i ${T.t}`);go('hogtid-'+T.id);};
  setTimeout(()=>{try{ta.focus();}catch(e){}},50);}

// Helbildssidan (body.hh) och Inköp utan stor header (body.lv)
// Fliken Högtider öppnar den högtid som har något inom sex veckor (julen ligger kvar till och med annandagen). Födelsedagar räknas inte
function holTabHash(){try{const t=isoNow();let best=null,bd='';for(const h of home.hol||[]){if(h.bd||!holReal(h))continue;const D=[h.dt,...h.meals.map(m=>m.d)];if(h.ic==='🎄')D.push(h.y+'-12-24',h.y+'-12-26');const d=D.filter(x=>x&&x>=t).sort()[0];if(d&&isoDiff(d,t)<=42&&(!bd||d<bd)){best=h;bd=d;}}return best?'hogtid-'+best.id:'hogtid';}catch(e){return 'hogtid';}}
AFTER_VIEW.push(()=>{try{document.body.classList.toggle('hh',!!document.querySelector('#view .hh-hero'));{const H=route&&route.view==='hogtid'&&route.id&&route.sub!=='i'?holById(route.id):null;const fromOut=navStack.length&&!/^hogtid/.test(navStack[navStack.length-1].h||'');document.body.classList.toggle('hall',!!H&&!H.bd&&!fromOut&&document.body.classList.contains('hh'));const b=$('#backBtn');if(b)b.setAttribute('aria-label',document.body.classList.contains('hall')?'Alla högtider':'Tillbaka');}if(route&&route.view==='hogtid')document.body.classList.toggle('lv',route.sub==='i'&&!!route.id);}catch(e){}});
// På högtidssidan är bakåtknappen ”Alla högtider”. Annars: tillbaka från Klappar/Presenter går till högtidens meny, inte till högtidslistan
document.addEventListener('click',e=>{try{if(!e.target.closest('#backBtn'))return;if(document.body.classList.contains('hall')&&!editing){e.preventDefault();e.stopImmediatePropagation();go('hogtid');return;}if(!route||route.view!=='hogtid'||!route.id||holTab!=='gifts')return;const h=holById(route.id);if(!h||!holTabs(h).f)return;e.preventDefault();e.stopImmediatePropagation();holTab='food';window.scrollTo(0,0);renderHogtid($('#view'));}catch(err){}},true);
{const _ub=updateBack;updateBack=function(){const r=_ub.apply(this,arguments);try{if(document.body.classList.contains('hh')&&!editing){const b=$('#backBtn');if(b)b.hidden=false;}}catch(e){}return r;};}

/* Inköpsknappen nere till höger på högtidsöversikten (window._holSb fylls när översikten ritas) */
function evShop(){const sb=window._holSb||[];const re=()=>{const v=$('#view');if(v&&route.view==='hogtid'&&!route.id)renderHogtiderList(v);};
  if(sb.length===1){holShopSheet(sb[0].inst.id,'',re);return;}
  const b2=sheet(`<h2>🛒 Inköpslistor</h2><div style="display:flex;flex-direction:column;gap:8px">${sb.map(o=>`<button type="button" class="btn hl-shopbtn" data-hs="${o.inst.id}">🛒 ${esc(o.inst.t)}${o.n?' · '+o.n+' kvar':''}</button>`).join('')}</div><div class="tagbtns"><button class="btn" data-close>Stäng</button></div>`,'Inköpslistor');
  b2.querySelectorAll('[data-hs]').forEach(b=>b.onclick=()=>{b2.remove();holShopSheet(b.dataset.hs,'',re);});}
function evFab(){let W=document.getElementById('evWrap');
  const sb=(!editing&&route.view==='hogtid'&&!route.id&&window._holSb)||[];
  if(!sb.length){if(W)W.hidden=true;return;}
  if(!W){W=document.createElement('div');W.id='evWrap';W.innerHTML='<button type="button" id="evCart" class="ev-cart"></button>';document.body.appendChild(W);W.firstChild.onclick=evShop;}
  W.hidden=false;const k=W.firstChild,n=sb.reduce((a,o)=>a+o.n,0);
  k.innerHTML=`🛒${n?`<b>${n}</b>`:''}`;k.setAttribute('aria-label','Inköpslista'+(n?', '+n+' kvar':''));}
AFTER_RENDER.push(evFab);



/* Inköpslistan i Högtider är borttagen. Det som stod kvar (inte avbockat) flyttas en gång till Att köpa, under en rubrik med högtidens namn, och listan töms */
function holShopMove(){try{if(!canWrite||!Array.isArray(home.hol)||!Array.isArray(home.lists)||!home.lists.length||typeof lkShopList!=='function')return;
  const H0=home.hol.filter(H=>Array.isArray(H.shop)&&H.shop.length);if(!H0.length)return;let L=null,n=0;
  for(const H of H0){for(const i of H.shop)if(!i.done&&String(i.t||'').trim()){L=L||lkShopList();shopAddFood(L,i.t+(i.q?' '+i.q:''),'',H.t);n++;}H.shop=[];}
  saveHome('hol');if(n){saveHome('lists');toast(n===1?'1 vara från högtidernas inköpslista ligger nu i Att köpa':n+' varor från högtidernas inköpslistor ligger nu i Att köpa',4000);}}catch(e){console.error(e);}}
AFTER_RENDER.push(holShopMove);
