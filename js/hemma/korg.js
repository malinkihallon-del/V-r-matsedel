/* Hemma: Korgen. Välj-läge på hyllorna, en flytande korgknapp och en idébräda där man bygger egna rätter
   av det man valt (namn, extra ingredienser, anteckning, dag). Korgen sparas bara på den här enheten (localStorage). */
let kgPick=false,kgFocus='',kgOpenId='';
const KG_KEY='matsedel-korg';
let kgS=(()=>{try{const o=JSON.parse(localStorage.getItem(KG_KEY)||'{}');return {sel:Array.isArray(o.sel)?o.sel:[],dishes:(Array.isArray(o.dishes)?o.dishes:[]).map(d=>({...d,extra:Array.isArray(d.extra)?d.extra:(Array.isArray(d.miss)?d.miss:[])}))};}catch(e){return {sel:[],dishes:[]};}})();
const kgPk=new Set();let kgIdea=false,kgIdeaL=null,kgIdeaOff=0,kgSure='';
const KG_BASE=/^(salt|peppar|svartpeppar|vitpeppar|olja|rapsolja|olivolja|matolja|smör|margarin|mjöl|vetemjöl|vatten|socker|buljong|fond|kryddor|krydda|curry|currypasta|paprikapulver|kanel|vinäger|ströbröd|soja|sojasås|senap|ketchup|vitlökspulver|lagerblad|timjan|oregano|basilika|persilja|dill)/i;
function kgSave(){try{localStorage.setItem(KG_KEY,JSON.stringify(kgS));}catch(e){}}
// Städar korgen: rätter vars dag har passerat försvinner (med sina varor), och tas rätten bort ur matsedeln blir den en idé i korgen igen
function kgTidy(){let ch=false;const gone=kgS.dishes.filter(d=>!kgLive(d));
  if(gone.length){ch=true;kgS.dishes=kgS.dishes.filter(kgLive);const keep=new Set(kgS.dishes.flatMap(d=>d.items)),out=new Set(gone.flatMap(d=>d.items).filter(i=>!keep.has(i)));kgS.sel=kgS.sel.filter(i=>!out.has(i));}
  for(const d of kgS.dishes){if(!d.pl||!d.day||!d.k)continue;const dt=new Date(d.day+'T12:00:00'),{y,w}=isoWeek(dt),W=getWeek(y,w),wd=(dt.getDay()+6)%7;
    if(W&&!W.m.some(x=>x[0]===wd&&(x[1]==='m'||x[1]==='l')&&famOf(x[2]).key===d.k)){kgSync(d,1);d.pl='';d.day='';d.k='';ch=true;}}
  if(canWrite)for(const d of kgS.dishes)if(d.pl&&d.name)pgOnPlan(d.name);
  if(ch)kgSave();}
function kgClean(){kgTidy();if(!home.inv.length)return;const ids=new Set(home.inv.map(x=>x.id));kgS.sel=kgS.sel.filter(i=>ids.has(i));for(const d of kgS.dishes)d.items=d.items.filter(i=>ids.has(i));}
const kgHas=id=>kgS.sel.includes(id);
const kgIt=id=>home.inv.find(x=>x.id===id);
const kgN=loc=>kgS.sel.filter(id=>{const it=kgIt(id);return it&&it.loc===loc;}).length;
// Antal: en rätt tar 1 av en vara om inget annat står i d.n. Passerade rätter håller inte kvar något.
const kgQ=(d,id)=>(d.n&&d.n[id])||1;
const kgLive=d=>!(d.pl&&d.day&&d.day<isoDay());
function kgLeft(it){const cap=hmWt(it)?1:Math.max(1,Math.ceil(it.q)),own=new Set(kgS.dishes.map(d=>d.id));
  let u=hmResN(hmRes(it).filter(r=>!r.s||!own.has(r.b)));if(hmWt(it)&&u)u=1;
  for(const d of kgS.dishes)if(kgLive(d)&&d.items.includes(it.id))u+=kgQ(d,it.id);
  return Math.round((cap-u)*100)/100;}
function kgCap(it){return hmWt(it)?1:Math.max(1,Math.ceil(it.q));}
// Skriver en planerad rätts varor som upptagna i Hemma (s:1 = bara markering, dras aldrig av)
function kgSync(d,off){if(!canWrite)return;let ch=false;
  for(const it of home.inv){const old=it.rs||[],keep=old.filter(r=>!(r.s&&r.b===d.id));
    if(!off&&d.pl&&d.day&&d.k&&d.items.includes(it.id))keep.push({d:d.day,k:d.k,a:hmWt(it)?it.q:kgQ(d,it.id),s:1,b:d.id,t:d.pt||d.name});
    if(JSON.stringify(keep)!==JSON.stringify(old)){ch=true;if(keep.length)it.rs=keep;else delete it.rs;}}
  if(ch)saveHome('inv');}
// Släpper en varas markeringar, oavsett vilken rätt de kom från
function kgFree(it){for(const d of kgS.dishes)if(d.pl&&d.items.includes(it.id)){d.items=d.items.filter(x=>x!==it.id);if(d.n)delete d.n[it.id];}
  delete it.rs;saveHome('inv');kgSave();}
function kgFreeAsk(it){const R=hmRes(it);
  const bg=sheetModal(`<div class="pg-ask"><h2>${esc(invName(it.t))} är upptagen</h2><p>${R.map(r=>'Tänkt till '+(r.t?esc(r.t)+' på ':'')+hmWhen(r.d,1)).join('<br>')}</p><button type="button" class="btn primary" data-free>Gör den ledig</button><button type="button" class="btn" data-close>Låt den vara</button></div>`,'Upptagen',true);
  bg.querySelector('[data-free]').onclick=()=>{kgFree(it);bg.remove();kgDraw();toast(invName(it.t)+' är ledig igen');};}
// Ta bort en inplanerad rätt: fråga om den ska bort ur matsedeln också
function kgDelAsk(d){
  const bg=sheetModal(`<div class="pg-ask"><h2>Ta bort ${esc(d.name)}?</h2><p>Den är inplanerad ${esc(d.pl)}.</p><button type="button" class="btn primary" data-del="all">Ta bort från matsedeln också</button><button type="button" class="btn" data-del="korg">Bara ur korgen, vi ska äta den</button><button type="button" class="btn" data-close>Avbryt</button></div>`,'Ta bort',true);
  bg.querySelectorAll('[data-del]').forEach(b=>b.onclick=async()=>{const all=b.dataset.del==='all';bg.remove();
    try{if(all){const dt=new Date(d.day+'T12:00:00'),{y,w}=isoWeek(dt),W=getWeek(y,w),wd=(dt.getDay()+6)%7,k=d.k||famOf(d.name).key;
        if(W){const i=W.m.findIndex(x=>x[0]===wd&&(x[1]==='m'||x[1]==='l')&&famOf(x[2]).key===k);if(i>=0)await writeWeek(y,w,W.m.filter((x,j)=>j!==i).map(x=>[...x]),{...(W.n||{})});}
        kgSync(d,1);}
      kgS.dishes=kgS.dishes.filter(x=>x!==d);
      if(!all){const keep=new Set(kgS.dishes.flatMap(x=>x.items));kgS.sel=kgS.sel.filter(i=>keep.has(i)||!d.items.includes(i));}
      kgOpenId='';kgSave();kgDraw();toast(all?d.name+' är borttagen och varorna lediga':d.name+' står kvar i matsedeln');
    }catch(e){toast(errMsg(e));}});}
function kgToggle(id){kgIdeaL=null;if(kgHas(id)){kgS.sel=kgS.sel.filter(x=>x!==id);for(const d of kgS.dishes)if(d.items.includes(id)){d.items=d.items.filter(x=>x!==id);if(d.n)delete d.n[id];kgSync(d);}kgPk.delete(id);}else kgS.sel.push(id);kgSave();}
function kgIco(it){const ic=hmIconOf(it);return ic?`<img alt="" src="bilder/hemma/${ic[0]}.png">`:`<span class="kg-ld">${esc(invName(it.t).charAt(0).toUpperCase())}</span>`;}
// Flytande nere till höger: en rund korg startar plockningen. Medan man plockar blir den en kapsel med
// "3 i korgen" (öppnar korgen) och en guldbock (klar). Töm finns inne i korgen.
function kgFabInner(){const n=kgCount(),any=n||kgS.dishes.length;
  if(kgPick)return `<div class="kg-cap"><button type="button" class="kg-co" id="hmOpen"${any?'':' disabled'}>${KG_IC}<span>${n?n+' i korgen':any?'Visa korgen':'Plocka varor'}</span></button><button type="button" class="kg-cd" id="hmDone" aria-label="Klar">✓</button></div>`;
  return `<button type="button" class="kg-fab" id="hmVal" aria-label="Plocka i korgen">${KG_IC}${n?`<i>${n}</i>`:''}</button>`;}
function kgPillHTML(){kgClean();return `<div class="kg-fw">${kgFabInner()}</div>`;}
// Uppdaterar korgen och dörrmärkena utan att rita om skåpet (så inget blinkar)
function kgRefresh(){const v=document.querySelector('.invpage');if(!v)return;const w=v.querySelector('.kg-fw');if(w)w.innerHTML=kgFabInner();
  v.querySelectorAll('[data-hmdoor]').forEach(b=>{const n=kgN(b.dataset.hmdoor);let e=b.querySelector('.hk-dn');if(n){if(!e){e=document.createElement('i');e.className='hk-dn';b.appendChild(e);}e.textContent=n;}else if(e)e.remove();});}
const KG_TR='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 12.5h9l1-12.5M10 11v5M14 11v5"/></svg>';
function kgCount(){const P=new Set(kgS.dishes.filter(d=>d.pl).flatMap(d=>d.items));return kgS.sel.filter(id=>{const it=kgIt(id);return it&&(!P.has(id)||kgLeft(it)>0);}).length;}
function kgBind(v,rer){const w=v.querySelector('.kg-fw');if(!w)return;
  w.onclick=e=>{const b=e.target.closest('button');if(!b)return;
    if(b.id==='hmOpen'){kgOpen();return;}
    kgPick=b.id==='hmVal';rer();};}
// ---- Idébrädan ----
function kgDays(){const o=[],n=14-(today.getDay()+6)%7;for(let i=0;i<n;i++){const dt=new Date(today.getFullYear(),today.getMonth(),today.getDate()+i);o.push({iso:isoDay(dt),dt,t:i===0?'Idag':DAYS3[(dt.getDay()+6)%7],n:dt.getDate()});}return o;}
function kgOpen(){kgOpenId='';kgIdea=false;kgIdeaL=null;document.querySelectorAll('.kg-bg').forEach(x=>x.remove());kgClean();
  const el=document.createElement('div');el.className='kg-bg';el.innerHTML='<div class="kg-sc" role="dialog" aria-label="Korgen"></div>';document.body.appendChild(el);
  el.onclick=e=>{if(e.target===el)kgClose();};
  const sc=el.firstChild;
  sc.onclick=e=>{const b=e.target.closest('[data-a]');if(b)kgAct(b.dataset.a,b.dataset.d,b.dataset.v,b);};
  sc.oninput=e=>{const t=e.target;if(t.dataset.nm){const d=kgDish(t.dataset.nm);if(d){d.name=t.value.slice(0,80);kgSave();}}if(t.dataset.nt){const d=kgDish(t.dataset.nt);if(d){d.note=t.value.slice(0,300);kgSave();}}};
  sc.onkeydown=e=>{if(e.key==='Enter'&&e.target.dataset.mi){e.preventDefault();kgAct('mi',e.target.dataset.mi,'',e.target);}};
  kgDraw();}
function kgClose(){document.querySelectorAll('.kg-bg').forEach(x=>x.remove());kgSure='';if(document.querySelector('.invpage'))keepScroll(render);}
const kgDish=id=>kgS.dishes.find(d=>d.id===id);
function kgDayMeals(dt){const {y,w}=isoWeek(dt),W=getWeek(y,w),wd=(dt.getDay()+6)%7;return W?W.m.filter(x=>x[0]===wd&&x[1]==='m'):[];}
function kgIdeaBtn(d){const nm=d.name.trim(),p=pgFind(nm);
  if(p)return `<button type="button" class="kg-b" data-pgopen="${esc(p.id)}">Öppna idén</button>`;
  if(nm&&recHas(recOf(famOf(nm).key)))return '';
  return `<button type="button" class="kg-b" data-a="save" data-d="${d.id}"${kgSaved(d)?' disabled':''}>${kgSaved(d)?'Sparad som idé ✓':'Spara som idé'}</button>`;}
function kgPlannedHTML(){const L=kgS.dishes.filter(d=>d.pl).sort((a,b)=>String(a.day).localeCompare(String(b.day)));if(!L.length)return '';
  return `<div class="kg-l kg-inl"><span>Inplanerat</span></div><div class="kg-rows">${L.map(d=>{const o=kgOpenId===d.id;return `<button type="button" class="kg-row${o?' on':''}" data-a="row" data-d="${d.id}"><b>${esc(d.name)}</b><span>${esc(d.pl)}</span><i>›</i></button>${o?kgDishHTML(d):''}`;}).join('')}</div>`;}
function kgDishHTML(d){const days=kgDays();
  return `<div class="kg-dish"><input class="kg-dn" data-nm="${d.id}" maxlength="80" value="${esc(d.name)}" placeholder="Vad ska det bli?" autocomplete="off" enterkeyhint="done">
  <div class="kg-chips">${d.items.map(kgIt).filter(Boolean).map(it=>`<span class="kg-ch">${kgIco(it)}${esc(invName(it.t))}${!hmWt(it)&&(kgCap(it)>1||kgQ(d,it.id)>1)?`<span class="kg-st"><button type="button" data-a="dec" data-d="${d.id}" data-v="${it.id}" aria-label="Färre">−</button><b>${kgQ(d,it.id)}</b><button type="button" data-a="inc" data-d="${d.id}" data-v="${it.id}" aria-label="Fler"${kgLeft(it)<1?' disabled':''}>+</button></span>`:''}<button type="button" data-a="ri" data-d="${d.id}" data-v="${it.id}" aria-label="Ta bort ${esc(invName(it.t))} ur rätten">✕</button></span>`).join('')}${d.extra.map((x,i)=>`<span class="kg-ch ex">${esc(x)}<button type="button" data-a="rx" data-d="${d.id}" data-v="${i}" aria-label="Ta bort ${esc(x)}">✕</button></span>`).join('')}${kgPk.size?`<button type="button" class="kg-add" data-a="addpk" data-d="${d.id}">+ Lägg in ${kgPk.size} markerade</button>`:''}${!d.items.length&&!d.extra.length&&!kgPk.size?'<span class="kg-mu">Markera lösa varor och tryck + Lägg in</span>':''}</div>
  <div class="kg-mrow"><input data-mi="${d.id}" maxlength="60" placeholder="Lägg till något mer, t.ex. ris" autocomplete="off" enterkeyhint="done"><button type="button" class="kg-b" data-a="mi" data-d="${d.id}">Lägg till</button></div>
  <textarea class="kg-nt" data-nt="${d.id}" rows="2" maxlength="300" placeholder="Anteckning: kanske med ris? Något krispigt till?">${esc(d.note||'')}</textarea>
  ${canWrite?(d.pl?`<div class="kg-pld"><span>Planerad ${esc(d.pl)} ✓</span><button type="button" data-a="unpl" data-d="${d.id}">Planera en annan dag</button></div>`:`<div class="kg-l kg-pl"><span>Planera in på</span></div><div class="kg-days">${days.map((x,i)=>{const L=kgDayMeals(x.dt);return (i&&x.dt.getDay()===1?'<span class="kg-nw">nästa vecka</span>':'')+`<button type="button" class="kg-dy${L.length?' has':''}" data-a="day" data-d="${d.id}" data-v="${x.iso}"><small>${x.t}</small><b>${x.n}</b>${L.length?`<em>${esc(mcalShort(L[0][2]))}${L.length>1?' +'+(L.length-1):''}</em>`:''}</button>`;}).join('')}</div>`):''}
  <div class="kg-act">${kgIdeaBtn(d)}<button type="button" class="kg-b${kgSure==='d'+d.id?' dng':''}" data-a="del" data-d="${d.id}">${kgSure==='d'+d.id?'Säker?':'Ta bort'}</button></div></div>`;}
function kgDraw(){const sc=document.querySelector('.kg-sc');if(!sc)return;const keep=sc.scrollTop;
  const used=new Set(kgS.dishes.filter(kgLive).flatMap(d=>d.items)),loose=kgS.sel.map(kgIt).filter(it=>it&&(kgLeft(it)>0||!used.has(it.id)));
  for(const id of kgPk){const it=kgIt(id);if(!it||kgLeft(it)<=0)kgPk.delete(id);}
  sc.innerHTML=`<div class="kg-h"><h2>Korgen</h2><button type="button" class="kg-b${kgSure==='all'?' dng':''}" data-a="tom">${kgSure==='all'?'Töm allt?':'Töm'}</button><button type="button" class="kg-x" data-a="x" aria-label="Stäng">✕</button></div>
  <div class="kg-l"><span>Lösa idéer</span><span>${kgPk.size?kgPk.size+' markerade':'tryck för att markera'}</span></div>
  <div class="kg-loose">${loose.length?loose.map(it=>{const L=kgLeft(it),lb=L<=0?hmResLabel(it,hmRes(it)):!hmWt(it)&&kgCap(it)>1?(L<kgCap(it)?hpNum(L)+' kvar':'·'+hpNum(L)):'';return `<button type="button" class="kg-lz${kgPk.has(it.id)?' pk':''}${L<=0?' busy':''}" data-a="pk" data-v="${it.id}"><i>${kgIco(it)}</i>${esc(invName(it.t))}${lb?`<small>${esc(lb)}</small>`:''}<u data-a="rm" data-v="${it.id}" role="button" aria-label="Ta ur korgen">✕</u></button>`;}).join(''):'<div class="kg-hint">Allt ligger i rätter. Välj fler varor i Hemma om du vill.</div>'}</div>
  <button type="button" class="kg-dash" data-a="nd">+ Ny rätt${kgPk.size?' av '+kgPk.size+' markerade':''}</button>
  ${kgS.dishes.filter(d=>!d.pl).map(kgDishHTML).join('')}${kgPlannedHTML()}
  <div class="kg-idea"><button type="button" class="kg-idh" data-a="idb"><span>✨ Ge mig en idé</span><span>${kgIdea?'▴':'▾'}</span></button>${kgIdea?kgIdeasHTML():''}</div>`;
  sc.scrollTop=keep;if(kgFocus){const i=sc.querySelector('[data-mi="'+kgFocus+'"]');if(i)i.focus({preventScroll:true});kgFocus='';}}
function kgAct(a,id,v,el){const d=id?kgDish(id):null;
  if(a==='x')return kgClose();
  if(a==='tom'){if(kgSure!=='all'){kgSure='all';kgDraw();return;}{const P=kgS.dishes.filter(x=>x.pl);kgS={sel:[...new Set(P.flatMap(x=>x.items))],dishes:P};}kgPk.clear();kgSave();kgSure='';return kgClose();}
  if(a==='pk'){const it=kgIt(v);if(kgPk.has(v))kgPk.delete(v);else if(it&&kgLeft(it)>0)kgPk.add(v);else if(it&&canWrite&&hmRes(it).length)return kgFreeAsk(it);else toast('Den är redan upptagen');return kgDraw();}
  if(a==='rm'){kgToggle(v);if(!kgS.sel.length)return kgClose();return kgDraw();}
  if(a==='nd'){const nd={id:uid(),name:'',items:[...kgPk],note:'',extra:[],day:'',pl:'',sv:0};kgPk.clear();kgS.dishes.unshift(nd);kgSave();kgDraw();setTimeout(()=>{const i=document.querySelector(`[data-nm="${nd.id}"]`);if(i){i.focus();i.scrollIntoView({block:'center'});}},50);return;}
  if(a==='idb'){kgIdea=!kgIdea;if(kgIdea&&!kgIdeaL){kgIdeaL=kgIdeas();kgIdeaOff=0;}return kgDraw();}
  if(a==='oth'){kgIdeaOff+=3;if(kgIdeaOff>=kgIdeaL.length)kgIdeaOff=0;return kgDraw();}
  if(a==='use'){const o=kgIdeaL[+v];if(!o)return;kgS.dishes.unshift({id:uid(),name:o.t,items:o.used.map(x=>x.id).filter(i=>kgHas(i)),note:'',extra:o.miss.slice(),day:'',pl:'',sv:0});kgSave();kgIdea=false;kgDraw();toast('Lagd som rätt på brädan. Ändra fritt');return;}
  if(!d)return;
  if(a==='row'){kgOpenId=kgOpenId===d.id?'':d.id;return kgDraw();}
  if(a==='ri'){d.items=d.items.filter(x=>x!==v);if(d.n)delete d.n[v];kgSync(d);}
  else if(a==='inc'||a==='dec'){const it=kgIt(v),n=kgQ(d,v)+(a==='inc'?1:-1);if(!it||n<1||(a==='inc'&&kgLeft(it)<1))return;(d.n=d.n||{})[v]=n;kgSync(d);}
  else if(a==='addpk'){for(const i of kgPk){if(!d.items.includes(i))d.items.push(i);else (d.n=d.n||{})[i]=kgQ(d,i)+1;}kgPk.clear();kgSync(d);}
  else if(a==='rx'){d.extra.splice(+v,1);}
  else if(a==='mi'){const inp=document.querySelector(`[data-mi="${d.id}"]`);const t=inp?inp.value.trim().slice(0,60):'';if(!t)return;d.extra.push(t);kgFocus=d.id;}
  else if(a==='day')return kgPlan(d,v);
  else if(a==='unpl'){kgSync(d,1);d.pl='';d.day='';d.k='';}
  else if(a==='save')return kgSaveIdea(d);
  else if(a==='del'){if(d.pl&&d.day&&canWrite)return kgDelAsk(d);if(kgSure!=='d'+d.id){kgSure='d'+d.id;kgDraw();return;}kgS.dishes=kgS.dishes.filter(x=>x!==d);kgSure='';}
  kgSave();kgDraw();}
async function kgPlan(d,iso){const name=d.name.trim();if(!name){toast('Ge rätten ett namn först');const i=document.querySelector('[data-nm="'+d.id+'"]');if(i)i.focus();return;}d.day=iso;if(!canWrite){toast('Du har inte behörighet att ändra matsedeln');return;}
  const [yy,mm,dd]=d.day.split('-').map(Number),dt=new Date(yy,mm-1,dd),{y,w}=isoWeek(dt),wd=(dt.getDay()+6)%7;
  try{const mode=await askPlaceMode(y,w,wd,name);if(!mode)return;await addMealTo(y,w,wd,name,'',{mode});d.pl=DAYS3[wd].toLowerCase()+' '+dt.getDate();d.k=famOf(name).key;d.pt=name;kgSync(d);kgSave();kgOpenId='';toast(`${name} lagd på ${DAYN[wd].toLowerCase()}`);kgDraw();if(mode!=='lunch')pgAsk(name,{ing:[...d.items.map(kgIt).filter(Boolean).map(it=>invName(it.t)),...d.extra].join('\n'),note:(d.note||'').slice(0,4000)});}catch(e){toast(errMsg(e));}}
const kgSaved=d=>!!d.sv&&home.soon.some(x=>x.id===d.sv);
function kgSaveIdea(d){const name=d.name.trim();if(!name){toast('Ge rätten ett namn först');return;}
  const ing=[...d.items.map(kgIt).filter(Boolean).map(it=>invName(it.t)),...d.extra].join('\n');
  const ex=home.soon.find(x=>x.t.trim().toLowerCase()===name.toLowerCase());if(ex){d.sv=ex.id;kgSave();toast(name+' finns redan i Att prova');kgDraw();return;}
  if(soonAdd(name,'',{ing,note:(d.note||'').slice(0,300)})){d.sv=home.soon[home.soon.length-1].id;kgSave();toast('Sparad som idé i Att prova (Kokboken)');kgDraw();}}
// ---- Idéer (valfria): rätter ur Kokboken som använder något av det valda, i blandad ordning ----
function kgIngName(ln){return String(ln).replace(/\(.*?\)/g,'').replace(/^[\s\-•*]*[\d½¼¾.,\/–\- ]*\s*(?:dl|cl|ml|l|msk|tsk|krm|g|hg|kg|st|port|förp|burk|burkar|påse|påsar|klyftor|klyfta|skivor|skiva|näve|knippe)?\.?\s+/i,'').replace(/[,;].*$/,'').trim().slice(0,40);}
function kgIdeas(){const S=new Set(kgS.sel);if(!S.size)return [];const out=[];
  for(const g of mainGroups().filter(okSuggest)){const rc=recOf(famOf(g.t).key),ing=(rc&&rc.ing)||'';const used=invAll(g.t+' '+ing).filter(x=>S.has(x.id));if(!used.length)continue;
    const miss=[];for(const ln of ing.split('\n')){if(/:\s*$/.test(ln))continue;const nm=kgIngName(ln);if(!nm||nm.length<3||KG_BASE.test(nm))continue;if(!invAll(nm).length&&!miss.includes(nm.toLowerCase()))miss.push(nm.toLowerCase());}
    out.push({t:g.t,used,miss:miss.slice(0,4),r:Math.random()});}
  return out.sort((a,b)=>a.r-b.r);}
function kgIdeasHTML(){const L=kgIdeaL||[];if(!L.length)return '<div class="kg-hint">Inga idéer för just de här. Välj något mer.</div>';
  return L.slice(kgIdeaOff,kgIdeaOff+3).map((o,i)=>`<div class="kg-rc"><h4>${esc(o.t)}</h4><p>${o.used.map(kgIco).join('')}<span>använder ${o.used.map(x=>esc(invName(x.t).toLowerCase())).join(', ')}${o.miss.length?' · behöver '+o.miss.map(esc).join(', '):' · allt finns hemma ✓'}</span></p><button type="button" class="kg-b" data-a="use" data-v="${L.indexOf(o)}">Använd som start</button></div>`).join('')+(L.length>3?'<button type="button" class="kg-b kg-wide" data-a="oth">↻ Andra idéer</button>':'');}
