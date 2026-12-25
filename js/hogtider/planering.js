const holPlOpenD=new Set(); // ihopfällda klara dagar som användaren öppnat
/* Högtider: Planering (förbereda inför högtiden och tidsplan för den stora dagen) */
// Förberedelser är uppgifterna i tillfällenas "Att göra"-grupper (k 'g'), datumet ligger i due (tomt = ej planerat). En uppgift kan ha ett recept (i.rec = rättens namn).
// Tidsplanen: varje rätt i menyn har i.tp (hur, tid, temperatur) och i.tpd (avbockad), och tiden man äter ligger i meal.dn (se HOL_TP). Bockade ingredienser och steg sparas per recept i h.rt.
let holPlMode='prep';
const holPlMin=tm=>{const m=/^(\d{2}):(\d{2})$/.exec(tm||'');return m?(+m[1])*60+(+m[2]):null;};
const holPlFmt=n=>pad2(Math.floor(n/60))+':'+pad2(n%60);
const holPlClamp=n=>Math.max(0,Math.min(23*60+59,n));
const holPlWd=['sön','mån','tis','ons','tors','fre','lör'];
const PL_BOOK='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12v17H8a2 2 0 01-2-2z"/><path d="M10 8h5M10 12h5"/></svg>';
function holPlDate(iso){const [y,m,d]=iso.split('-').map(Number);return holPlWd[new Date(Date.UTC(y,m-1,d)).getUTCDay()]+' '+d+' '+HM[m-1];}
function holPlDay(iso){if(!iso)return ['Ej planerat',''];const n=isoDiff(iso,isoNow());const t=n===0?'Idag':n===1?'I morgon':n===-1?'Igår':holPlDate(iso);return [t,n>=-1&&n<=1?holPlDate(iso):''];}
function holPlSetDish(h,name,st){const nm=String(name).toLowerCase().trim();for(const m of h.meals)for(const g of m.groups){if(g.k==='g'||g.k==='a')continue;for(const i of g.items)if(String(i.t||'').toLowerCase().trim()===nm){if(st)i.st=st;else delete i.st;}}}
function holPlDishSt(h,name){const nm=String(name).toLowerCase().trim();for(const m of h.meals)for(const g of m.groups){if(g.k==='g'||g.k==='a')continue;for(const i of g.items)if(String(i.t||'').toLowerCase().trim()===nm)return i.st||0;}return null;}
function holPlTasks(h){const out=[];for(const m of h.meals)for(const g of m.groups)if(g.k==='g')for(const i of g.items)out.push(i);return out;}
// Rätter som inte ska föreslås: klara i menyn, eller redan har en uppgift (kopplat recept, eller rubriken är rätten med eller utan "Förbered")
function holPlPlanned(h){const out=new Set();for(const i of holPlTasks(h)){if(i.rec)out.add(String(i.rec).toLowerCase().trim());const t=String(i.t||'').toLowerCase().trim();if(t){out.add(t);out.add(t.replace(/^förbered\s+/,''));}}for(const m of h.meals)for(const g of m.groups){if(g.k==='g'||g.k==='a')continue;for(const i of g.items)if((i.st||0)>=2)out.add(String(i.t||'').toLowerCase().trim());}return out;}
// Nya uppgifter läggs på det tillfälle som infaller först efter dagen, annars det sista (som när gamla förberedelser flyttades över)
function holPlMealFor(h,iso){const dated=h.meals.filter(m=>m.d).sort((a,b)=>a.d.localeCompare(b.d));if(iso&&dated.length)return dated.find(x=>x.d>=iso)||dated[dated.length-1];return h.meals[0]||null;}
// Dagarna man kan välja mellan: från idag till sista tillfället (högst tre veckor framåt)
function holPlDays(h,cur){const t=isoNow();const last=h.meals.map(m=>m.d).filter(Boolean).sort().pop()||'';let end=last&&last>t?last:isoAdd(t,7);if(isoDiff(end,t)>21)end=isoAdd(t,21);const L=[];for(let d=t;d<=end;d=isoAdd(d,1))L.push(d);if(cur&&!L.includes(cur)){L.push(cur);L.sort();}return L;}
function holPlanTabHTML(h,ms,ro,barFn){const W=canWrite&&!ro;
  const seg=`<div class="pl-seg" role="group" aria-label="Läge"><button type="button" data-plmode="prep" aria-pressed="${holPlMode!=='day'}">Förbereda</button><button type="button" data-plmode="day" aria-pressed="${holPlMode==='day'}">Tidsplan</button></div>`;
  return `<div class="pl">${seg}${holPlMode==='day'?(barFn?barFn():'')+holPlDayHTML(h,ms,W):holPlPrepHTML(h,W)}</div>`;}
function holPlRc(name){return `<button type="button" class="pl-rc" data-plrc="${esc(name)}" aria-label="Öppna receptet ${esc(name)}"><i>${PL_BOOK}</i></button>`;}
function holPlPrepHTML(h,W){const t0=isoNow();const all=holPlTasks(h);const by=new Map();for(const i of all){const k=i.due||'';if(!by.has(k))by.set(k,[]);by.get(k).push(i);}const days=[...by.keys()].sort((a,b)=>(a||'9').localeCompare(b||'9')).map(d=>({d,items:by.get(d)}));
  {const dn=x=>x.items.every(i=>i.done);days.sort((a,b)=>dn(a)-dn(b));} // klara dagar hamnar under det som ska göras
  let o=all.length?`<div class="pl-sum">${all.filter(i=>i.done).length} av ${all.length} förberedelser klara</div>`:`<div class="hl-mempty">Inga förberedelser än</div>`;
  // Lägg till uppgift och Förbered från menyn ligger direkt under det som ska göras, före det som är klart
  let act='';
  if(W){act=`<div class="hl-genw"><button type="button" data-plnew>+ Lägg till uppgift</button></div>`;
    const used=holPlPlanned(h);const gs=[];
    for(const m of h.meals){if(m.d&&m.d<t0)continue;const seen=new Set(),ch=[];for(const g of m.groups){if(g.k==='g'||g.k==='a')continue;for(const i of g.items){const k=String(i.t||'').toLowerCase().trim();if(k&&!seen.has(k)&&!used.has(k)){seen.add(k);ch.push(i.t);}}}if(ch.length)gs.push([m,ch]);}
    if(gs.length)act+=`<div class="pl-from"><div class="pl-fh">Förbered från menyn</div><div class="pl-fs">Kommande tillfällen</div>${gs.map(([m,ch])=>`<div class="pl-fg"><div class="pl-lb"><b>${esc(m.t)}</b>${m.d?`<span>${holPlDate(m.d)}</span>`:''}</div><div class="pl-chs">${ch.map(x=>`<button type="button" class="pl-ch pl-chm" data-plmenu="${esc(x)}">+ ${esc(x)}</button>`).join('')}</div></div>`).join('')}</div>`;}
  let kl=0;for(const d of days){const [ti,su]=holPlDay(d.d);if(!kl&&d.items.every(i=>i.done)){kl=1;o+=act;if(days.some(x=>!x.items.every(i=>i.done)))o+='<div class="pl-klh">Klart</div>';}const late=d.d&&d.d<t0&&d.items.some(i=>!i.done);const dk=d.d||'-';
    // Framåtfokus: dagar där allt är klart fälls ihop till en rad (tryck för att öppna)
    if(d.items.every(i=>i.done)&&!holPlOpenD.has(dk)){o+=`<div class="pl-day pl-dd"><button type="button" class="pl-dhc" data-plopen="${esc(dk)}" aria-expanded="false"><b>${ti}</b><span>${d.items.length} klar${d.items.length===1?'':'a'}</span><i>›</i></button></div>`;continue;}
    o+=`<div class="pl-day">${d.items.every(i=>i.done)?`<button type="button" class="pl-dhc on" data-plopen="${esc(dk)}" aria-expanded="true"><b>${ti}</b><span>${d.items.length} klar${d.items.length===1?'':'a'}</span><i>›</i></button>`:`<div class="pl-dh"><b>${ti}</b>${su?`<span>${su}</span>`:''}${late?'<em class="pl-late">Försenad</em>':''}</div>`}<div class="pl-card">${d.items.map(i=>`<div class="pl-it${i.done?' d':''}"><button type="button" class="pl-ck${i.done?' on':''}"${W?` data-pltg="${i.id}"`:' disabled'} aria-label="Bocka av ${esc(i.t)}">${i.done?'✓':''}</button>${W?`<button type="button" class="pl-nm" data-pled="${i.id}">${esc(i.t)}</button>`:`<span class="pl-nm">${esc(i.t)}</span>`}${i.rec?holPlRc(i.rec):''}</div>`).join('')}</div></div>`;}
  if(!kl)o+=act;
  return o;}
function holPlDinner(m){const n=holPlMin(m.dn);return n===null?17*60:n;}
/* Tidsplan per rätt: alla rätter i menyn finns med av sig själva. Varje rätt får i.tp = {h: hur (HOL_TP), m: minuter, c: grader, e: klar så många minuter före maten}
   och i.tpd när den är avbockad. Allt räknas bakåt från när man äter (m.dn). De gamla fria raderna i m.plan ligger kvar men visas inte längre */
const HOL_TP=[['sv','Sous vide'],['ugn','Ugn'],['af','Airfryer'],['spis','Spis'],['klar','Klar']];
let holTpOpen=''; // rättens id, eller 'dn' när tidväljaren för maten är öppen let holTpOrd=null; // checklistans ordning medan något är öppet, så att raderna inte hoppar förrän man stängt
const holTpName=k=>(HOL_TP.find(x=>x[0]===k)||['',''])[1];
function holTpDur(n){n=Math.max(0,n|0);const h=Math.floor(n/60),r=n%60;return (h?h+' h':'')+(h&&r?' ':'')+(r||!h?r+' min':'');}
// "90", "1:30", "1,5 h", "1 h 30 min", "2 tim" → minuter
function holTpParse(s){s=String(s||'').trim().toLowerCase().replace(',','.');let m;
  if((m=s.match(/^(\d+):(\d{1,2})$/)))return +m[1]*60+(+m[2]);
  if((m=s.match(/^(\d+(?:\.\d+)?)\s*(?:h|tim\w*)\s*(?:(\d+)\s*(?:min|m)?)?$/)))return Math.round(+m[1]*60)+(+(m[2]||0));
  if((m=s.match(/^(\d+\.\d+)$/)))return Math.round(+m[1]*60);
  if((m=s.match(/^(\d+)\s*(?:min\w*|m)?$/)))return +m[1];
  return null;}
// Rätterna i måltidens meny (inte Att göra och Aktiviteter), en gång per namn
// Rätterna i tidsplanen (samma namn en gång). i.tpno = borttagen ur tidsplanen (hid ger i stället de borttagna)
function holTpDishes(m,hid){const seen=new Set(),out=[];for(const g of m.groups){if(g.k==='g'||g.k==='a')continue;for(const i of g.items){const k=String(i.t||'').toLowerCase().trim();if(!k||seen.has(k))continue;seen.add(k);if(!i.tpno===!hid)out.push(i);}}return out;}
// Efterrätten: rätter i en grupp som heter Efterrätt eller Dessert räknas mot m.ef (förval två timmar efter maten). Fika och bak räknas mot maten
const holTpDesG=g=>/efterrätt|dessert/i.test(g.t||'');
function holTpIsDes(m,i){return m.groups.some(g=>holTpDesG(g)&&g.items.some(x=>x===i||String(x.t||'').toLowerCase().trim()===String(i.t||'').toLowerCase().trim()));}
function holTpEf(m){const n=holPlMin(m.ef);return n===null?holPlClamp(holPlDinner(m)+120):n;}
// Förval ur receptet: Ugn och tid ("200°C i 25 min") och receptets tid
function holTpFromRec(name,how){const r=typeof recOf==='function'?recOf(famOf(name).key):null;if(!r)return {};const o={};const tt=String(r.temp||'');
  const c=tt.match(/(\d{2,3})\s*°/);if(c&&(how==='ugn'||how==='af'))o.c=+c[1];
  const tm=tt.match(/(\d+)\s*min/);if(tm&&(how==='ugn'||how==='af'))o.m=+tm[1];
  if(!o.m&&r.time){const v=holTpParse(String(r.time).replace(/ca\.?\s*/,''));if(v)o.m=v;}
  return o;}
function holTpCalc(m){const dn=holPlDinner(m),ef=holTpEf(m);return holTpDishes(m).map(i=>{const des=holTpIsDes(m,i),base=des?ef:dn,p=i.tp;if(!p||!p.h)return {i,des,base,miss:true};if(p.h==='klar')return {i,des,base,klar:true};const end=base-(p.e||0)-(p.v||0);return {i,des,base,start:end-(p.m||0),end};});}
// Krock: olika temperatur samtidigt i ugnen eller i airfryern (den är stor, så flera saker får plats)
function holTpCrashes(L){const out=[];for(const k of ['ugn','af']){const E=L.filter(x=>x.start!==undefined&&x.i.tp.h===k).sort((a,b)=>a.start-b.start);
  for(let a=0;a<E.length;a++)for(let b=a+1;b<E.length;b++){const A=E[a],B=E[b],from=Math.max(A.start,B.start),to=Math.min(A.end,B.end);if(from<to&&A.i.tp.c!==B.i.tp.c)out.push({k,A,B,from,to});}}return out;}
function holTpPicker(cur,xid,pre){pre=pre||'tpx';const H=Math.floor(cur/60),M=cur%60;const ah=xid?`data-${pre}id="${esc(xid)}" data-${pre}h`:'data-tph',am=xid?`data-${pre}id="${esc(xid)}" data-${pre}m`:'data-tpm';let hs='';for(let x=6;x<=23;x++)hs+=`<button type="button" ${ah}="${x}" aria-pressed="${x===H}">${pad2(x)}</button>`;
  return `<div class="tp-pick${xid?' tp-xpick':''}"><div class="tp-hg">${hs}</div><div class="tp-mg">${[0,15,30,45].map(x=>`<button type="button" ${am}="${x}" aria-pressed="${x===M}">:${pad2(x)}</button>`).join('')}</div></div>`;}
// Egna punkter med fast klockslag (m.tpx: id, tm, t, done). De räknas inte mot maten och flyttas inte när man ändrar när man äter
// "13.50 sätt ihop salladen", "1350 …", "sallad 13:50" → {m, t}; utan tid {t}
function holTpxParse(s){s=String(s||'').trim();if(!s)return null;let x=s.match(/^(?:kl\.?\s*)?(\d{1,2})(?:[.:]?(\d{2}))?\s+(.+)$/i),h,mi,t;
  if(x){h=+x[1];mi=+(x[2]||0);t=x[3];}else{x=s.match(/^(.+?)\s+(?:kl\.?\s*)?(\d{1,2})(?:[.:](\d{2}))?$/i);if(x){t=x[1];h=+x[2];mi=+(x[3]||0);}}
  t=(t||s).trim();t=t.charAt(0).toUpperCase()+t.slice(1);
  return x&&h<24&&mi<60?{m:h*60+mi,t:t.slice(0,100)}:{t:s.slice(0,100)};}
function holTpxHint(s){const p=holTpxParse(s);if(!p)return '';return p.m===undefined?'Skriv en tid först, t.ex. 13.50 '+p.t.charAt(0).toLowerCase()+p.t.slice(1):'Blir '+holPlFmt(p.m)+' · '+p.t;}
function holTpSub(x,dn){dn=x.base===undefined?dn:x.base;const p=x.i.tp;if(x.miss)return 'Välj hur och hur länge';if(x.klar)return 'Klar, ställs fram';return holTpName(p.h)+(p.c?' '+p.c+'°':'')+' · '+holTpDur(p.m)+(p.v?' · vilar '+holTpDur(p.v):'')+(p.e?' · klar '+holPlFmt(holPlClamp(dn-p.e)):'');}
function holTpEdHTML(i,dn,des){const p=i.tp||{},mt=des?"efterrätten":"maten";const timed=p.h&&p.h!=='klar',temp=['sv','ugn','af'].includes(p.h);const id=esc(i.id);const r=typeof recOf==='function'&&recOf(famOf(i.t).key);
  return `<div class="tp-ed"><div class="tp-lb">Hur?</div><div class="pl-chs">${HOL_TP.map(([k,t])=>`<button type="button" class="pl-ch${p.h===k?' on':''}" data-tphow="${k}" data-tpid="${id}" aria-pressed="${p.h===k}">${t}</button>`).join('')}</div>
  ${timed?`<div class="tp-sr"><label class="tp-lb" for="tpd_${id}">Hur länge?</label><div class="tp-stp"><button type="button" data-tpd="-1" data-tpid="${id}" aria-label="Kortare tid">−</button><input class="tp-in" id="tpd_${id}" data-tpdi="${id}" value="${esc(holTpDur(p.m))}" inputmode="decimal" enterkeyhint="done" autocomplete="off"><button type="button" data-tpd="1" data-tpid="${id}" aria-label="Längre tid">+</button></div></div><div class="tp-hint">Skriv t.ex. 90, 1:30 eller 1,5 h</div>`:''}
  ${temp?`<div class="tp-sr"><label class="tp-lb" for="tpt_${id}">Temperatur</label><div class="tp-stp"><button type="button" data-tpt="-1" data-tpid="${id}" aria-label="Lägre temperatur">−</button><input class="tp-in" id="tpt_${id}" data-tpti="${id}" value="${p.c?p.c+'°':''}" inputmode="numeric" enterkeyhint="done" autocomplete="off"><button type="button" data-tpt="1" data-tpid="${id}" aria-label="Högre temperatur">+</button></div></div>`:''}
  ${timed?`<div class="tp-sr"><label class="tp-lb" for="tpv_${id}">Vila efteråt</label><div class="tp-stp"><button type="button" data-tpv="-1" data-tpid="${id}" aria-label="Kortare vila">−</button><input class="tp-in" id="tpv_${id}" data-tpvi="${id}" value="${p.v?esc(holTpDur(p.v)):'Ingen'}" inputmode="decimal" enterkeyhint="done" autocomplete="off"><button type="button" data-tpv="1" data-tpid="${id}" aria-label="Längre vila">+</button></div></div>`:''}
  ${timed&&p.e?`<div class="tp-early"><span>Klar ${holPlFmt(holPlClamp(dn-p.e))}${p.e>0?`, ${holTpDur(p.e)} före ${mt}`:`, ${holTpDur(-p.e)} efter ${mt}`}</span><button type="button" data-tpnoe="${id}">${des?"Klar till efterrätten":"Klar när vi äter"}</button></div>`:''}
  <div class="tp-edf"><span class="tp-edl">${r?`<button type="button" class="tp-rl" data-plrc="${esc(i.t)}">Visa receptet</button>`:''}<button type="button" class="tp-rl tp-no" data-tpno="${id}">Ta bort ur tidsplanen</button></span><button type="button" class="tp-ok" data-tpclose>Klar</button></div></div>`;}
function holPlDayHTML(h,ms,W){if(!ms.length)return '';const m=holSel(h,ms);const dn=holPlDinner(m);
  const L=holTpCalc(m),cr=holTpCrashes(L),miss=L.filter(x=>x.miss).length;
  let o=`<div class="pl-dn"><div><small>VI ÄTER</small>${W?`<button type="button" class="tp-dnb" data-tpdn aria-expanded="${holTpOpen==='dn'}" aria-label="Ändra när ni äter">${holPlFmt(dn)}</button>`:`<b>${holPlFmt(dn)}</b>`}<span>${esc(m.t)} · allt räknas bakåt härifrån</span></div>${W?`<div class="pl-stp"><button type="button" data-pldn="-15" aria-label="15 minuter tidigare">−</button><button type="button" data-pldn="15" aria-label="15 minuter senare">+</button></div>`:''}</div>`;
  if(W&&holTpOpen==='dn')o+=holTpPicker(dn);
  // Efterrätten får en egen tid när menyn har en grupp Efterrätt eller Dessert
  if(L.some(x=>x.des)){const ef=holTpEf(m);o+=`<div class="pl-dn tp-efd"><div><small>EFTERRÄTT</small>${W?`<button type="button" class="tp-dnb" data-tpef aria-expanded="${holTpOpen==='ef'}" aria-label="Ändra när ni äter efterrätt">${holPlFmt(ef)}</button>`:`<b>${holPlFmt(ef)}</b>`}<span>Efterrätten räknas bakåt härifrån</span></div>${W?`<div class="pl-stp"><button type="button" data-tpefs="-15" aria-label="Efterrätten 15 minuter tidigare">−</button><button type="button" data-tpefs="15" aria-label="Efterrätten 15 minuter senare">+</button></div>`:''}</div>`;
    if(W&&holTpOpen==='ef')o+=holTpPicker(ef,'ef','tpe');}
  const own=(m.tpx||[]).filter(q=>holPlMin(q.tm)!==null).map(q=>({own:q,start:holPlMin(q.tm)}));
  if(!L.length&&!own.length&&!W)return o+`<div class="hl-mempty">Lägg till rätter i menyn, så hamnar de här</div>`;
  if(L.length)o+=`<div class="tp-st${miss?' miss':''}">${miss?(miss===1?'1 rätt saknar tid':miss+' rätter saknar tid'):'Alla '+L.length+' rätter är med ✓'}</div>`;
  const sh=x=>esc(String(x.i.t).split(' ')[0]);
  for(const c of cr)o+=`<div class="tp-cr"><div><b>${sh(c.A)} och ${sh(c.B)}</b> behöver ${c.k==='af'?'airfryern':'ugnen'} samtidigt, ${c.A.i.tp.c||'?'}° och ${c.B.i.tp.c||'?'}° (${holPlFmt(c.from)}–${holPlFmt(c.to)}).</div>${W?`<div class="tp-crq">Vilken ska bli klar först?</div><div class="tp-crb"><button type="button" data-tpfirst="${esc(c.A.i.id)}|${esc(c.B.i.id)}">${sh(c.A)}</button><button type="button" data-tpfirst="${esc(c.B.i.id)}|${esc(c.A.i.id)}">${sh(c.B)}</button></div>`:''}</div>`;
  const ord=x=>x.own?x.start+.5:x.miss?2e4:x.klar?1e4:x.start;
  const rk=x=>x.own?'x:'+x.own.id:x.i.id;let rows=L.concat(own).sort((a,b)=>ord(a)-ord(b));
  if(!holTpOpen||!W)holTpOrd=null;else if(!holTpOrd)holTpOrd=rows.map(rk);else{const ix=x=>{const n=holTpOrd.indexOf(rk(x));return n<0?1e6:n;};rows=rows.map((x,n)=>[x,n]).sort((a,b)=>ix(a[0])-ix(b[0])||a[1]-b[1]).map(a=>a[0]);}
  const ownRow=x=>{const q=x.own,d=!!q.done,op=W&&holTpOpen==='x:'+q.id,id=esc(q.id);
    return `<div class="tp-it tp-own${d?' d':''}"><div class="tp-row">${W?`<button type="button" class="tp-tm tp-tmb" data-tpxt="${id}" aria-expanded="${op}" aria-label="Ändra tiden för ${esc(q.t)}">${q.tm}</button>`:`<span class="tp-tm">${q.tm}</span>`}<button type="button" class="pl-ck${d?' on':''}"${W?` data-tpxck="${id}"`:' disabled'} aria-label="Bocka av ${esc(q.t)}">${d?'✓':''}</button>${W?`<button type="button" class="tp-nm" data-tpxe="${id}">`:'<span class="tp-nm">'}<span class="tp-tx"><span class="tp-t">${esc(q.t)}</span><small class="tp-eget">eget</small></span>${W?'</button>':'</span>'}</div>${op?holTpPicker(x.start,q.id):''}</div>`;};
  if(rows.length)o+=`<div class="tp-h">Checklista</div><div class="pl-card">${rows.map(x=>{if(x.own)return ownRow(x);const i=x.i,d=!!i.tpd,op=W&&holTpOpen===i.id;const tm=x.miss?'?':x.klar?'–':holPlFmt(holPlClamp(x.start));
    return `<div class="tp-it${d?' d':''}${x.miss?' miss':''}"><div class="tp-row">${W&&x.start!==undefined?`<button type="button" class="tp-tm tp-tmb" data-tpst="${esc(i.id)}" aria-expanded="${holTpOpen==='s:'+i.id}" aria-label="Ändra när ${esc(i.t)} ska börja">${tm}</button>`:`<span class="tp-tm">${tm}</span>`}<button type="button" class="pl-ck${d?' on':''}"${W&&!x.miss?` data-tpck="${esc(i.id)}"`:' disabled'} aria-label="Bocka av ${esc(i.t)}">${d?'✓':''}</button>${W?`<button type="button" class="tp-nm" data-tpo="${esc(i.id)}" aria-expanded="${op}">`:'<span class="tp-nm">'}<span class="tp-tx"><span class="tp-t">${esc(i.t)}</span><small>${esc(holTpSub(x,dn))}</small></span>${W?`<i aria-hidden="true">${op?'⌃':'›'}</i></button>`:'</span>'}</div>${W&&x.start!==undefined&&holTpOpen==='s:'+i.id?holTpPicker(holPlClamp(x.start),i.id,'tps'):''}${op?holTpEdHTML(i,x.base,x.des):''}</div>`;}).join('')}</div>`;
  else o+=`<div class="hl-mempty">Lägg till rätter i menyn, så hamnar de här</div>`;
  const hid=holTpDishes(m,true);if(hid.length)o+=`<div class="tp-hid"><span>Inte i tidsplanen</span>${hid.map(i=>W?`<button type="button" data-tpback="${esc(i.id)}" aria-label="Lägg tillbaka ${esc(i.t)}">+ ${esc(i.t)}</button>`:`<b>${esc(i.t)}</b>`).join('')}</div>`;
  if(W)o+=`<div class="tp-add"><label class="tp-lb" for="tpAdd">Något att göra vid en viss tid</label><div class="tp-ar"><input id="tpAdd" class="tp-ain" data-tpadd placeholder="t.ex. 13.50 sätt ihop salladen" autocomplete="off" enterkeyhint="done"><button type="button" class="tp-ab" data-tpaddb aria-label="Lägg till"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg></button></div><div class="tp-ahint" aria-live="polite"></div></div>`;
  return o;}
// Bockar av en uppgift. Har den ett recept blir rätten klar i menyn (och går tillbaka om man tar bort bocken)
function holPlToggle(h,it,re){it.done=!it.done;if(it.done)it.dd=isoNow();
  if(it.rec){const prev=holPlDishSt(h,it.rec);
    if(it.done&&prev!==null&&prev<2){it.pz=prev+1;holPlSetDish(h,it.rec,2);holSave(true);re();toastUndo(it.rec+' är klar i menyn',()=>{it.done=false;holPlSetDish(h,it.rec,prev);delete it.pz;holSave(true);re();});return;}
    if(!it.done&&prev===2&&it.pz){holPlSetDish(h,it.rec,it.pz-1);delete it.pz;}}
  holSave(true);re();}
function holPlShift(m,delta){const base=holPlDinner(m),nd=holPlClamp(base+delta),dl=nd-base;for(const q of m.plan||[]){const v=holPlMin(q.tm);if(v!==null)q.tm=holPlFmt(holPlClamp(v+dl));}if(holPlMin(m.ef)!==null)m.ef=holPlFmt(holPlClamp(holPlMin(m.ef)+dl));m.dn=holPlFmt(nd);}
// Ny eller ändrad uppgift (pre = förifyllda värden vid ny)
function holPlTaskPop(h,it,re,pre){pre=pre||{};
  const S={t:it?it.t:(pre.t||''),d:it?(it.due||''):(pre.d!==undefined?pre.d:isoNow()),rec:it?(it.rec||''):(pre.rec||'')};
  const bg=holPop(`<div class="hl-ppk">${it?'Ändra uppgift':'Ny uppgift'}</div><input id="plt" value="${esc(S.t)}" placeholder="Vad ska förberedas?" aria-label="Vad ska förberedas?" autocomplete="off" enterkeyhint="done" maxlength="100"><div class="pl-lb">Vilken dag?</div><div class="pl-chs" id="pld"></div><div class="pl-lbr"><div class="pl-lb">Recept</div><span id="plri"></span></div><div class="pl-chs" id="plr"></div><div class="hl-edf"><button type="button" class="hl-lnk" id="${it?'pldel':'plcan'}" style="${it?'color:#b0434a':''}">${it?'Ta bort':'Avbryt'}</button><button type="button" class="hl-ok" id="plok">Klar</button></div>`,'Uppgift');
  const q=s=>bg.querySelector(s);const t0=isoNow();
  const draw=()=>{q('#pld').innerHTML=['',...holPlDays(h,S.d)].map(d=>{const n=d?isoDiff(d,t0):0;const lb=!d?'Ej planerat':n===0?'Idag':n===1?'I morgon':holPlDate(d).replace(/ [a-zåäö]+$/,'');return `<button type="button" class="pl-ch${S.d===d?' on':''}" data-d="${d}">${lb}</button>`;}).join('');

    q('#plri').innerHTML=it&&S.rec?holPlRc(S.rec):'';
    q('#plr').innerHTML=holPlRecChips(h,S.auto?{...S,t:''}:S,holPlPlanned(h));};
  /* ett valt recept skriver in namnet, så länge man inte skrivit något eget */
  const pick=v=>{S.rec=v;if(!S.t.trim()||S.auto){S.t=v?'Förbered '+v.charAt(0).toLowerCase()+v.slice(1):'';S.auto=!!v;q('#plt').value=S.t;}draw();};
  draw();q('#plt').addEventListener('input',()=>{S.t=q('#plt').value;S.auto=0;draw();});
  bg.addEventListener('click',e=>{const t=e.target;const rc=t.closest('[data-plrc]');if(rc){holPlRecPop(h,rc.dataset.plrc,()=>save());return;}const d=t.closest('[data-d]');if(d){S.d=d.dataset.d;draw();return;}if(t.closest('[data-rall]')){S.all=1;draw();return;}const r=t.closest('[data-r]');if(r){pick(r.dataset.r);return;}
    if(t.closest('[data-rfind]')){if(typeof kbPickSheet==='function')kbPickSheet(rc=>{pick(rc.t||'');});}});
  const save=()=>{S.t=q('#plt').value.trim();if(!S.t&&S.rec)S.t='Förbered '+S.rec.charAt(0).toLowerCase()+S.rec.slice(1);if(!S.t){toast('Skriv vad som ska förberedas');q('#plt').focus();return;}
    if(it){it.t=S.t.slice(0,100);if(S.rec)it.rec=S.rec.slice(0,100);else delete it.rec;it.due=S.d;}
    else{const m=pre.m||holPlMealFor(h,S.d);if(!m){bg.remove();return;}const n={id:uid(),t:S.t.slice(0,100),done:false,who:'',link:'',due:S.d};if(S.rec)n.rec=S.rec.slice(0,100);holKGroup(m,'g').items.push(n);}
    holSave();bg.remove();re();};
  q('#plok').onclick=save;q('#plt').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();save();}};
  const c=q('#plcan');if(c)c.onclick=()=>bg.remove();
  const x=q("#pldel");if(x)x.onclick=()=>{const fd=holFind(h,it.id);if(!fd)return;const arr=fd.arr,k=fd.k;arr.splice(k,1);if(it.src)h.skip=[...(h.skip||[]),it.src];holSave();bg.remove();re();toastUndo(it.t+" borttagen",()=>{arr.splice(Math.min(k,arr.length),0,it);if(it.src)h.skip=(h.skip||[]).filter(z=>z!==it.src);holSave();re();});};}
// Skrivet värde i tidsplanen (tid eller temperatur) sparas när rutan lämnas eller med Enter
function holPlChange(e,h,v){const x=e.target;const di=x&&x.dataset&&x.dataset.tpdi,ti=x&&x.dataset&&x.dataset.tpti,vi=x&&x.dataset&&x.dataset.tpvi;
  if(vi){const f=holFind((typeof holById==='function'&&holById(h.id))||h,vi);if(f&&f.it.tp&&canWrite){const s=String(x.value).trim().toLowerCase();const n=/^(ingen|0)?$/.test(s)?0:holTpParse(s);if(n!==null){if(n>0)f.it.tp.v=Math.min(600,n);else delete f.it.tp.v;holSave(true);}keepScroll(()=>renderHogtid(v));}return true;}
  if(!di&&!ti)return false;
  const f=holFind((typeof holById==='function'&&holById(h.id))||h,di||ti);if(!f||!f.it.tp||!canWrite)return true;const p=f.it.tp;
  if(di){const n=holTpParse(x.value);if(n&&n>0)p.m=Math.min(1440,n);}
  else{const n=parseInt(String(x.value).replace(/[^\d]/g,''),10);if(n>0){const sv=p.h==='sv';p.c=Math.max(sv?40:50,Math.min(sv?95:300,n));}}
  holSave(true);keepScroll(()=>renderHogtid(v));return true;}
// Ett tryck på värdet markerar det, så att man kan skriva direkt; Enter sparar
function holPlBind(v){if(v._tpf)return;v._tpf=1;
  v.addEventListener('focusin',e=>{const x=e.target;if(x&&x.classList&&x.classList.contains('tp-in'))setTimeout(()=>{try{x.select();}catch(_){}},0);});
  v.addEventListener('keydown',e=>{const x=e.target;if(e.key!=='Enter'||!x||!x.classList)return;
    if(x.classList.contains('tp-in')){e.preventDefault();x.blur();}
    else if(x.classList.contains('tp-ain')){e.preventDefault();const b=v.querySelector('[data-tpaddb]');if(b)b.click();}});
  // Medan man skriver en egen punkt står det vad den blir
  v.addEventListener('input',e=>{const x=e.target;if(!x||!x.classList||!x.classList.contains('tp-ain'))return;const hn=v.querySelector('.tp-ahint');if(hn)hn.textContent=holTpxHint(x.value);});}
// Byt namn på eller ta bort en egen punkt
function holTpxPop(m,q,re){const bg=holPop(`<div class="hl-ppk">Ändra</div><input id="tpxt" value="${esc(q.t)}" aria-label="Vad ska göras?" autocomplete="off" enterkeyhint="done" maxlength="100"><div class="hl-edf"><button type="button" class="hl-lnk" id="tpxdel" style="color:#b0434a">Ta bort</button><button type="button" class="hl-ok" id="tpxok">Klar</button></div>`,'Punkt');
  const inp=bg.querySelector('#tpxt');
  const save=()=>{const t=inp.value.trim();if(t)q.t=t.slice(0,100);holSave();bg.remove();re();};
  bg.querySelector('#tpxok').onclick=save;inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();save();}};
  bg.querySelector('#tpxdel').onclick=()=>{const k=m.tpx.indexOf(q);m.tpx.splice(k,1);holSave();bg.remove();re();toastUndo(q.t+' borttagen',()=>{m.tpx.splice(Math.min(k,m.tpx.length),0,q);holSave();re();});};}
// Receptet som läsbar ruta: portioner, ingredienser och steg att bocka av. Knappen längst ner öppnar hela receptet
// before körs innan hela receptet öppnas, så att en öppen uppgiftsruta sparas och stängs först
function holPlRecPop(h,name,before){const key=famOf(name).key;const r=recOf(key);
  const ing=r?String(r.ing||'').split('\n').map(l=>l.trim()).filter(l=>l&&!/^#/.test(l)):[];
  const steps=r?rfDeg(r.steps||'').split(/\n+/).map(l=>l.trim().replace(/^\d+[.)]\s*/,'')).filter(l=>l&&!/^#/.test(l)):[];
  const p0=Math.max(1,parseInt(r&&r.port)||4);const tk=(h&&h.rt&&h.rt[key])||{i:[],s:[]};let p=tk.p||p0;/* h är null när rutan öppnas från Önskelistan: då utan avbockning */
  const bg=holPop(`<div class="hl-ppk">Recept</div><div class="pl-rtt">${esc(name)}</div><div id="plb"></div><div class="hl-edf" style="margin-top:12px"><button type="button" class="hl-lnk" data-close>Stäng</button><button type="button" class="hl-ok" id="plgo">${ing.length||steps.length?'Öppna receptet':'Skapa recept'}</button></div>`,'Recept');
  const body=bg.querySelector('#plb');
  if(!h)body.classList.add('pl-ro');
  const keep=()=>{if(!canWrite||!h)return;h.rt=h.rt||{};h.rt[key]={i:tk.i,s:tk.s,...(p!==p0?{p}:{})};holSave(true);};
  const draw=()=>{if(!ing.length&&!steps.length){body.innerHTML='<div class="pl-rno">Den här rätten har inget recept med ingredienser eller steg än.</div>';return;}
    const f=p/p0;
    body.innerHTML=`<div class="pl-rbar"><span>${r&&r.time?esc(String(r.time)):''}</span><div class="pl-stp"><button type="button" data-pp="-1" aria-label="Färre portioner">−</button><b>${p} port</b><button type="button" data-pp="1" aria-label="Fler portioner">+</button></div></div>
    <div class="pl-rbody">${ing.length?`<div class="pl-rh"><b>Ingredienser</b><span>${tk.i.filter(i=>i<ing.length).length} av ${ing.length}</span></div>${ing.map((l,i)=>{const on=tk.i.includes(i);return `<button type="button" class="pl-ri${on?' d':''}" data-ri="${i}"><span class="pl-ck sq${on?' on':''}">${on?'✓':''}</span><span class="pl-rt">${rfIt(esc(rfScale(l,f)))}</span></button>`;}).join('')}`:''}
    ${steps.length?`<div class="pl-rh"><b>Gör så här</b></div>${steps.map((l,i)=>{const on=tk.s.includes(i);return `<button type="button" class="pl-ri${on?' d':''}" data-rs="${i}"><span class="pl-ck${on?' on':''}">${on?'✓':i+1}</span><span class="pl-rt">${esc(l)}</span></button>`;}).join('')}`:''}</div>`;};
  draw();
  bg.addEventListener('click',e=>{const t=e.target;const sc=()=>bg.querySelector('.pl-rbody');const st=sc()?sc().scrollTop:0;
    const pp=t.closest('[data-pp]');if(pp){p=Math.max(1,Math.min(99,p+(+pp.dataset.pp)));keep();draw();return;}
    if(!h)return;
    const ri=t.closest('[data-ri]');if(ri){const i=+ri.dataset.ri;tk.i=tk.i.includes(i)?tk.i.filter(z=>z!==i):[...tk.i,i];keep();draw();if(sc())sc().scrollTop=st;return;}
    const rs=t.closest('[data-rs]');if(rs){const i=+rs.dataset.rs;tk.s=tk.s.includes(i)?tk.s.filter(z=>z!==i):[...tk.s,i];keep();draw();if(sc())sc().scrollTop=st;}});
  bg.querySelector('#plgo').onclick=()=>{bg.remove();if(before)before();if(!ing.length&&!steps.length&&canWrite){openRecipeAdd({title:famOf(name).name||name,forceKey:key,after:()=>render0()});return;}go(slug(key));};}
function holPlClick(e,h,v){const t=e.target;const re=()=>keepScroll(()=>renderHogtid(v));
  let b=t.closest('[data-plmode]');if(b){holPlMode=b.dataset.plmode;re();return true;}
  b=t.closest('[data-plopen]');if(b){const k=b.dataset.plopen;holPlOpenD.has(k)?holPlOpenD.delete(k):holPlOpenD.add(k);re();return true;}
  b=t.closest('[data-plrc]');if(b){holPlRecPop(h,b.dataset.plrc);return true;}
  if(!canWrite)return false;
  b=t.closest('[data-pltg]');if(b){const f=holFind(h,b.dataset.pltg);if(f)holPlToggle(h,f.it,re);return true;}
  b=t.closest('[data-pled]');if(b){const f=holFind(h,b.dataset.pled);if(f)holPlTaskPop(h,f.it,re);return true;}
  if(t.closest('[data-plnew]')){holPlTaskPop(h,null,re);return true;}
  b=t.closest('[data-plmenu]');if(b){const x=b.dataset.plmenu;holPlTaskPop(h,null,re,{t:'Förbered '+x.charAt(0).toLowerCase()+x.slice(1),d:'',rec:x});return true;}
  const ms=[...h.meals].sort((a,c)=>(a.d||'9').localeCompare(c.d||'9'));const m=ms.length?holSel(h,ms):null;
  b=t.closest('[data-pldn]');if(b&&m){holPlShift(m,+b.dataset.pldn);holSave(true);re();return true;}
  // Rättens klockslag: väljer man när den ska börja räknas när den blir klar ut (tp.e, minuter före maten; negativt = efter)
  b=t.closest('[data-tpst]');if(b){const k='s:'+b.dataset.tpst;holTpOpen=holTpOpen===k?'':k;re();return true;}
  b=t.closest('[data-tpsh],[data-tpsm]');if(b&&m){const f=holFind(h,b.dataset.tpsid);const p=f&&f.it.tp;if(p&&p.h!=='klar'){const dn=holTpIsDes(m,f.it)?holTpEf(m):holPlDinner(m),s0=holPlClamp(dn-(p.e||0)-(p.v||0)-(p.m||0));
    const s=b.dataset.tpsh!==undefined?(+b.dataset.tpsh)*60+s0%60:Math.floor(s0/60)*60+(+b.dataset.tpsm);const e=dn-s-(p.m||0)-(p.v||0);if(e)p.e=Math.max(-1440,Math.min(1440,e));else delete p.e;
    if(b.dataset.tpsm!==undefined)holTpOpen='';holSave(true);re();}return true;}
  // Egna punkter med fast klockslag
  b=t.closest('[data-tpxt]');if(b){const k='x:'+b.dataset.tpxt;holTpOpen=holTpOpen===k?'':k;re();return true;}
  b=t.closest('[data-tpxh],[data-tpxm]');if(b&&m){const q=(m.tpx||[]).find(x=>x.id===b.dataset.tpxid);if(q){const v0=holPlMin(q.tm)||0;
    if(b.dataset.tpxh!==undefined)q.tm=holPlFmt((+b.dataset.tpxh)*60+v0%60);else{q.tm=holPlFmt(Math.floor(v0/60)*60+(+b.dataset.tpxm));holTpOpen='';}holSave(true);re();}return true;}
  b=t.closest('[data-tpxck]');if(b&&m){const q=(m.tpx||[]).find(x=>x.id===b.dataset.tpxck);if(q){if(q.done)delete q.done;else q.done=true;holSave(true);re();}return true;}
  b=t.closest('[data-tpxe]');if(b&&m){const q=(m.tpx||[]).find(x=>x.id===b.dataset.tpxe);if(q)holTpxPop(m,q,re);return true;}
  if(t.closest('[data-tpaddb]')&&m){const inp=v.querySelector('[data-tpadd]');const p=holTpxParse(inp&&inp.value);if(!p){if(inp)inp.focus();return true;}
    if(p.m===undefined){toast('Skriv en tid först, t.ex. 13.50');inp.focus();return true;}
    const q={id:uid(),tm:holPlFmt(p.m),t:p.t};(m.tpx=m.tpx||[]).push(q);holSave();re();
    const n=v.querySelector('[data-tpadd]');if(n)n.focus();
    toastUndo(q.tm+' '+q.t+' lades till',()=>{m.tpx=(m.tpx||[]).filter(x=>x!==q);holSave();re();});return true;}
  // Efterrättens tid (m.ef)
  if(t.closest('[data-tpef]')){holTpOpen=holTpOpen==='ef'?'':'ef';re();return true;}
  b=t.closest('[data-tpefs]');if(b&&m){m.ef=holPlFmt(holPlClamp(holTpEf(m)+(+b.dataset.tpefs)));holSave(true);re();return true;}
  b=t.closest('[data-tpeh],[data-tpem]');if(b&&m){const v0=holTpEf(m);if(b.dataset.tpeh!==undefined)m.ef=holPlFmt((+b.dataset.tpeh)*60+v0%60);else{m.ef=holPlFmt(Math.floor(v0/60)*60+(+b.dataset.tpem));holTpOpen='';}holSave(true);re();return true;}
  // Ta bort en rätt ur tidsplanen (i.tpno på alla med samma namn) och lägga tillbaka den
  b=t.closest('[data-tpno],[data-tpback]');if(b&&m){const no=b.dataset.tpno!==undefined,f=holFind(h,no?b.dataset.tpno:b.dataset.tpback);if(f){const k=String(f.it.t||'').toLowerCase().trim(),same=[];for(const g of m.groups)for(const i of g.items)if(String(i.t||'').toLowerCase().trim()===k)same.push(i);
    const set=on=>{for(const i of same){if(on)i.tpno=true;else delete i.tpno;}};set(no);holTpOpen='';holSave(true);re();if(no)toastUndo(f.it.t+' är borttagen ur tidsplanen',()=>{set(false);holSave(true);re();});}return true;}
  // Tidsplanen per rätt
  if(t.closest('[data-tpdn]')){holTpOpen=holTpOpen==='dn'?'':'dn';re();return true;}
  b=t.closest('[data-tph]');if(b&&m){const dn=holPlDinner(m);holPlShift(m,(+b.dataset.tph)*60+dn%60-dn);holSave(true);re();return true;}
  b=t.closest('[data-tpm]');if(b&&m){const dn=holPlDinner(m);holPlShift(m,Math.floor(dn/60)*60+(+b.dataset.tpm)-dn);holTpOpen='';holSave(true);re();return true;}
  b=t.closest('[data-tpo]');if(b){holTpOpen=holTpOpen===b.dataset.tpo?'':b.dataset.tpo;re();return true;}
  if(t.closest('[data-tpclose]')){holTpOpen='';re();return true;}
  b=t.closest('[data-tpck]');if(b){const f=holFind(h,b.dataset.tpck);if(f){if(f.it.tpd)delete f.it.tpd;else f.it.tpd=true;holSave(true);re();}return true;}
  b=t.closest('[data-tphow]');if(b){const f=holFind(h,b.dataset.tpid);if(f){const k=b.dataset.tphow,p=f.it.tp||{},rc=holTpFromRec(f.it.t,k);
    const n={h:k};if(k!=='klar'){n.m=p.h&&p.h!=='klar'&&p.m?p.m:(rc.m||30);if(p.e)n.e=p.e;if(p.v)n.v=p.v;
      if(k==='sv')n.c=p.h==='sv'&&p.c?p.c:64;else if(k==='ugn'||k==='af')n.c=p.h===k&&p.c?p.c:(rc.c||(k==='af'?180:225));}
    f.it.tp=n;holSave(true);re();}return true;}
  b=t.closest('[data-tpd]');if(b){const f=holFind(h,b.dataset.tpid);if(f&&f.it.tp){const p=f.it.tp,v=p.m||0,up=b.dataset.tpd==='1';p.m=Math.max(5,Math.min(1440,up?v+(v<60?5:15):v-(v<=60?5:15)));holSave(true);re();}return true;}
  b=t.closest('[data-tpt]');if(b){const f=holFind(h,b.dataset.tpid);if(f&&f.it.tp){const p=f.it.tp,sv=p.h==='sv';p.c=Math.max(sv?40:50,Math.min(sv?95:300,(p.c||(sv?64:p.h==='af'?180:225))+(b.dataset.tpt==='1'?1:-1)*(sv?1:5)));holSave(true);re();}return true;}
  b=t.closest('[data-tpv]');if(b){const f=holFind(h,b.dataset.tpid);if(f&&f.it.tp){const p=f.it.tp,v=Math.max(0,Math.min(600,(p.v||0)+(b.dataset.tpv==='1'?5:-5)));if(v)p.v=v;else delete p.v;holSave(true);re();}return true;}
  b=t.closest('[data-tpnoe]');if(b){const f=holFind(h,b.dataset.tpnoe);if(f&&f.it.tp){delete f.it.tp.e;holSave(true);re();}return true;}
  b=t.closest('[data-tpfirst]');if(b&&m){const [a,c]=b.dataset.tpfirst.split('|');const L=holTpCalc(m),A=L.find(x=>x.i.id===a),B=L.find(x=>x.i.id===c);
    if(A&&B&&B.start!==undefined){const was=A.i.tp.e;A.i.tp.e=Math.max(0,A.base-B.start-(A.i.tp.v||0))||undefined;if(!A.i.tp.e)delete A.i.tp.e;holSave();re();toastUndo(A.i.t+' blir klar först',()=>{if(was)A.i.tp.e=was;else delete A.i.tp.e;holSave();re();});}return true;}
  return false;}
// Receptval i popuparna: bara rätter som liknar rubriken (tom rubrik eller "Visa alla" ger alla)
const HOL_PL_STOP=new Set(['med','och','till','från','att','den','det','som']);
function holPlRecChips(h,S,skip){const t0=isoNow();const ti=String(S.t||'').toLowerCase();const tw=ti.split(/[^a-zåäöé]+/).filter(w=>w.length>=4);
  const hit=d=>{const dl=d.toLowerCase();return d===S.rec||dl.split(/[^a-zåäöé]+/).some(w=>w.length>=3&&!HOL_PL_STOP.has(w)&&ti.includes(w))||tw.some(w=>dl.includes(w));};
  const filt=!S.all&&ti.trim();const seen=new Set(),gs=[];let hidden=0;
  const add=(lb,d)=>{const k=d.toLowerCase().trim();if(seen.has(k))return;seen.add(k);let g=gs.find(x=>x[0]===lb);if(!g)gs.push(g=[lb,[]]);g[1].push(d);};
  for(const m of h.meals){const past=m.d&&m.d<t0;for(const g of m.groups){if(g.k==='g'||g.k==='a')continue;for(const i of g.items){const d=String(i.t||'');if(!d.trim())continue;
    if((past||(skip&&d!==S.rec&&skip.has(d.toLowerCase().trim())))&&!S.all){if(!seen.has(d.toLowerCase().trim()))hidden++;continue;}
    if(filt&&!hit(d)){if(!seen.has(d.toLowerCase().trim()))hidden++;continue;}add(m.t,d);}}}
  if(S.rec&&!seen.has(S.rec.toLowerCase().trim()))add('Valt',S.rec);
  const chip=x=>`<button type="button" class="pl-ch${S.rec===x?' on':''}" data-r="${esc(x)}">${esc(x)}</button>`;
  return `<button type="button" class="pl-ch${!S.rec?' on':''}" data-r="">Inget</button>`+gs.map(([lb,l])=>`<div class="pl-rg"><div class="pl-lb">${esc(lb)}</div><div class="pl-chs">${l.map(chip).join('')}</div></div>`).join('')+`<div class="pl-chs pl-rx">${hidden>0?`<button type="button" class="pl-ch dash" data-rall>Visa alla (${hidden} till)</button>`:''}<button type="button" class="pl-ch dash" data-rfind>Sök i Kokboken…</button></div>`;}
// Genvägen till tidsplanen den dag en högtidsmåltid har en (någon rätt med tid eller en egen punkt): nästa sak som inte är avbockad
const HOL_TP_VERB={sv:'i sous viden',ugn:'in i ugnen',af:'i airfryern',spis:'på spisen'};
function holTpToday(){try{if(typeof holMealOn!=='function')return null;const S=holMealOn(today.getFullYear()+'-'+pad2(today.getMonth()+1)+'-'+pad2(today.getDate()));if(!S||!S.H||!S.m)return null;const m=S.m;
  const L=holTpCalc(m).filter(x=>x.start!==undefined),own=(m.tpx||[]).filter(q=>holPlMin(q.tm)!==null);if(!L.length&&!own.length)return null;
  const all=L.map(x=>({s:x.start,done:!!x.i.tpd,t:x.i.t+' '+(HOL_TP_VERB[x.i.tp.h]||'')})).concat(own.map(q=>({s:holPlMin(q.tm),done:!!q.done,t:q.t}))).sort((a,b)=>a.s-b.s);
  const n=all.find(x=>!x.done);return {H:S.H,m,tm:n?holPlFmt(holPlClamp(n.s)):'',t:n?n.t.trim():''};}catch(e){return null;}}
function holTpShortHTML(){const T=holTpToday();if(!T)return '';
  return `<button type="button" class="wbig-tp" data-tpgo="${esc(T.H.id)}|${esc(T.m.id)}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16z M12 9v4l2.5 2 M9 2h6"/></svg><span><small>${T.tm?'Tidsplan · nästa '+T.tm:'Tidsplan'}</small><b>${T.t?esc(T.t):'Allt är avbockat ✓'}</b></span><i aria-hidden="true">›</i></button>`;}
// Öppnar högtiden direkt på Planering → Tidsplan för måltiden
function holTpGo(hid,mid){const H=(home.hol||[]).find(x=>x.id===hid);if(!H)return;const M=H.meals.find(x=>x.id===mid);
  holOccH=H.id;holOcc=M?M.id:'';holOccName=M?M.t.toLowerCase():'';holDet=true;holMoveMode=false;holMemEdit=false;holFold.clear();holTab='plan';holPlMode='day';holTpOpen='';
  if(curHash()==='hogtid-'+H.id)render0();else go('hogtid-'+H.id);}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-tpgo]');if(!b)return;e.preventDefault();const [hid,mid]=b.dataset.tpgo.split('|');holTpGo(hid,mid);});
