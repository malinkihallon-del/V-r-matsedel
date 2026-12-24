const holPlOpenD=new Set(); // ihopfällda klara dagar som användaren öppnat
/* Högtider: Planering (förbereda inför högtiden och tidsplan för den stora dagen) */
// Förberedelser är uppgifterna i tillfällenas "Att göra"-grupper (k 'g'), datumet ligger i due (tomt = ej planerat). En uppgift kan ha ett recept (i.rec = rättens namn).
// Tidsplanen ligger i meal.plan (tm, t, done, rec) och middagstiden i meal.dn. Bockade ingredienser och steg sparas per recept i h.rt.
let holPlMode='prep';
const holPlMin=tm=>{const m=/^(\d{2}):(\d{2})$/.exec(tm||'');return m?(+m[1])*60+(+m[2]):null;};
const holPlFmt=n=>pad2(Math.floor(n/60))+':'+pad2(n%60);
const holPlClamp=n=>Math.max(0,Math.min(23*60+59,n));
const holPlWd=['sön','mån','tis','ons','tors','fre','lör'];
const PL_BOOK='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12v17H8a2 2 0 01-2-2z"/><path d="M10 8h5M10 12h5"/></svg>';
function holPlDate(iso){const [y,m,d]=iso.split('-').map(Number);return holPlWd[new Date(Date.UTC(y,m-1,d)).getUTCDay()]+' '+d+' '+HM[m-1];}
function holPlDay(iso){if(!iso)return ['Ej planerat',''];const n=isoDiff(iso,isoNow());const t=n===0?'Idag':n===1?'I morgon':n===-1?'Igår':holPlDate(iso);return [t,n>=-1&&n<=1?holPlDate(iso):''];}
function holPlOffTxt(off){if(off===0)return 'Samtidigt som middagen';const a=Math.abs(off),h=Math.floor(a/60),m=a%60;return (h?h+' h':'')+(h&&m?' ':'')+(m?m+' min':'')+(off>0?' före middagen':' efter middagen');}
// Rätterna i högtiden (utan uppgiftsrubriker och aktiviteter), utan dubbletter
function holPlDishes(h){const seen=new Set(),out=[];for(const m of h.meals)for(const g of m.groups){if(g.k==='g'||g.k==='a')continue;for(const i of g.items){const k=String(i.t||'').toLowerCase().trim();if(k&&!seen.has(k)){seen.add(k);out.push(i.t);}}}return out;}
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
function holPlDayHTML(h,ms,W){if(!ms.length)return '';const m=holSel(h,ms);const dn=holPlDinner(m);
  const plan=(m.plan||[]).filter(q=>holPlMin(q.tm)!==null).sort((a,b)=>holPlMin(a.tm)-holPlMin(b.tm));
  let o=`<div class="pl-dn"><div><small>MIDDAG SERVERAS</small><b>${holPlFmt(dn)}</b><span>${esc(m.t)} · alla tider flyttas med</span></div>${W?`<div class="pl-stp"><button type="button" data-pldn="-15" aria-label="15 minuter tidigare">−</button><button type="button" data-pldn="15" aria-label="15 minuter senare">+</button></div>`:''}</div>`;
  if(!plan.length)o+=`<div class="hl-mempty">Ingen tidsplan än</div>${W?`<div class="hl-genw"><button type="button" data-plsug>Föreslå en tidsplan</button></div>`:''}`;
  else o+=`<div class="pl-tl">${plan.map(q=>`<div class="pl-ts${q.done?' d':''}"><span class="pl-tm">${q.tm}</span><button type="button" class="pl-ck${q.done?' on':''}"${W?` data-plsg="${q.id}"`:' disabled'} aria-label="Bocka av ${esc(q.t)}">${q.done?'✓':''}</button>${W?`<button type="button" class="pl-nm" data-plse="${q.id}">`:'<span class="pl-nm">'}<span>${esc(q.t)}</span><small>${holPlOffTxt(dn-holPlMin(q.tm))}</small>${W?'</button>':'</span>'}${q.rec?holPlRc(q.rec):''}</div>`).join('')}</div>`;
  if(W&&plan.length)o+=`<div class="hl-genw"><button type="button" data-plsn>+ Lägg till tid</button></div>`;
  return o;}
// Bockar av en uppgift. Har den ett recept blir rätten klar i menyn (och går tillbaka om man tar bort bocken)
function holPlToggle(h,it,re){it.done=!it.done;if(it.done)it.dd=isoNow();
  if(it.rec){const prev=holPlDishSt(h,it.rec);
    if(it.done&&prev!==null&&prev<2){it.pz=prev+1;holPlSetDish(h,it.rec,2);holSave(true);re();toastUndo(it.rec+' är klar i menyn',()=>{it.done=false;holPlSetDish(h,it.rec,prev);delete it.pz;holSave(true);re();});return;}
    if(!it.done&&prev===2&&it.pz){holPlSetDish(h,it.rec,it.pz-1);delete it.pz;}}
  holSave(true);re();}
function holPlShift(m,delta){const base=holPlDinner(m),nd=holPlClamp(base+delta),dl=nd-base;for(const q of m.plan||[]){const v=holPlMin(q.tm);if(v!==null)q.tm=holPlFmt(holPlClamp(v+dl));}m.dn=holPlFmt(nd);}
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
// Ny eller ändrad tid i tidsplanen
function holPlStepPop(h,m,q0,re){const dn=holPlDinner(m);const S={t:q0?q0.t:'',tm:q0?holPlMin(q0.tm):holPlClamp(dn-60),rec:q0?(q0.rec||''):''};
  const bg=holPop(`<div class="hl-ppk">${q0?'Ändra tid':'Ny tid'}</div><input id="plt" value="${esc(S.t)}" placeholder="Vad ska göras?" aria-label="Vad ska göras?" autocomplete="off" enterkeyhint="done" maxlength="100"><div class="pl-lb">Tid i förhållande till middagen</div><div class="pl-off"><button type="button" data-st="-15" aria-label="15 minuter tidigare">−</button><div><b id="plo"></b><small id="plk"></small></div><button type="button" data-st="15" aria-label="15 minuter senare">+</button></div><div class="pl-lb">Recept</div><div class="pl-chs" id="plr"></div><div class="hl-edf"><button type="button" class="hl-lnk" id="${q0?'pldel':'plcan'}" style="${q0?'color:#b0434a':''}">${q0?'Ta bort':'Avbryt'}</button><button type="button" class="hl-ok" id="plok">Klar</button></div>`,'Tid');
  const q=s=>bg.querySelector(s);
  const draw=()=>{q('#plo').textContent=holPlOffTxt(dn-S.tm).replace(' middagen','');q('#plk').textContent='kl. '+holPlFmt(S.tm);

    q('#plr').innerHTML=holPlRecChips(h,S.auto?{...S,t:''}:S);};
  const pick=v=>{S.rec=v;if(!S.t.trim()||S.auto){S.t=v;S.auto=!!v;q('#plt').value=v;}draw();};
  draw();q('#plt').addEventListener('input',()=>{S.t=q('#plt').value;S.auto=0;draw();});
  bg.addEventListener('click',e=>{const t=e.target;const s=t.closest('[data-st]');if(s){S.tm=holPlClamp(S.tm+(+s.dataset.st));draw();return;}if(t.closest('[data-rall]')){S.all=1;draw();return;}const r=t.closest('[data-r]');if(r){pick(r.dataset.r);return;}
    if(t.closest('[data-rfind]')){if(typeof kbPickSheet==='function')kbPickSheet(rc=>{pick(rc.t||'');});}});
  const save=()=>{S.t=q('#plt').value.trim()||S.rec;if(!S.t){toast('Skriv vad som ska göras');q('#plt').focus();return;}
    if(q0){q0.t=S.t.slice(0,100);q0.tm=holPlFmt(S.tm);if(S.rec)q0.rec=S.rec.slice(0,100);else delete q0.rec;}
    else{const n={id:uid(),tm:holPlFmt(S.tm),t:S.t.slice(0,100)};if(S.rec)n.rec=S.rec.slice(0,100);(m.plan=m.plan||[]).push(n);}
    holSave();bg.remove();re();};
  q('#plok').onclick=save;q('#plt').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();save();}};
  const c=q('#plcan');if(c)c.onclick=()=>bg.remove();
  const x=q('#pldel');if(x)x.onclick=()=>{const k=m.plan.indexOf(q0);m.plan.splice(k,1);holSave();bg.remove();re();toastUndo(q0.t+' borttagen',()=>{m.plan.splice(Math.min(k,m.plan.length),0,q0);holSave();re();});};}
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
  b=t.closest('[data-plsg]');if(b&&m){const q=(m.plan||[]).find(x=>x.id===b.dataset.plsg);if(q){q.done=!q.done;if(!q.done)delete q.done;holSave(true);re();}return true;}
  b=t.closest('[data-plse]');if(b&&m){const q=(m.plan||[]).find(x=>x.id===b.dataset.plse);if(q)holPlStepPop(h,m,q,re);return true;}
  if(t.closest('[data-plsn]')&&m){holPlStepPop(h,m,null,re);return true;}
  if(t.closest('[data-plsug]')&&m){const L=HOL_PLSUG(m.t);const sv=L.find(([tm,x])=>/servera|middag/i.test(x));m.dn=sv?sv[0]:'17:00';m.plan=(m.plan||[]).concat(L.map(([tm,x])=>({id:uid(),tm,t:x})));holSave();re();return true;}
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
