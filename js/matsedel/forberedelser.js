/* Inför veckan */
// När ett tillfälle infaller: idag, i morgon eller om N dagar
const ppWhen=n=>n<=0?'idag':n===1?'i morgon':'om '+n+' dagar';
// ----- till nästa gång
function nxAdd(k,t,rer){const bg=sheet(`<h2>Till nästa gång</h2><div class="small muted" style="margin:-6px 0 10px">${esc(t)}</div><textarea id="nxT" rows="3" maxlength="500" placeholder="T.ex. mindre ketchup, mer curry" style="width:100%;box-sizing:border-box"></textarea><button type="button" class="btn primary" id="nxOk" style="width:100%;margin-top:10px;justify-content:center">Spara</button>`,'Till nästa gång');
  const ta=bg.querySelector('#nxT');setTimeout(()=>ta.focus(),80);bg.querySelector('#nxOk').onclick=()=>{const c=ta.value.trim();if(!c){bg.remove();return;}(home.fb=home.fb||[]).push({id:uid(),u:meId||'me',y:0,w:0,d:0,t,k,r:0,c:c.slice(0,500),n:1,at:new Date().toISOString()});saveHome('fb',true);bg.remove();toast('Sparat till nästa gång');rer&&rer();};}
// ----- inför veckan
const PREP_STAPLE0=['salt','peppar','svartpeppar','olja','olivolja','smör','socker','mjöl','vetemjöl','buljong','buljongtärning','fond','kryddor','curry','currypulver','paprikapulver','ketchup','soja','sojasås','senap','vinäger','tomatpuré','worcestershiresås','honung','sirap','vitlök','gul lök','lök','vatten','ris','pasta','spaghetti','krossade tomater','majsstärkelse','bakpulver','oregano','basilika','timjan','spiskummin','chiliflakes','sambal','sweet chili','majonnäs','tacokrydda','tacosås'];
function prepStaples(){try{const x=JSON.parse(localStorage.getItem('matsedel-staples')||'null');if(Array.isArray(x))return x;}catch(e){}return PREP_STAPLE0.slice();}
function prepIsStaple(n){const L=prepStaples();n=n.toLowerCase();return L.some(s=>n===s||n.endsWith(' '+s)||(s.length>=5&&n.includes(s)));}
const PREP_FRESH=['kott','flask','farss','kyckling','fisk','mejeri','gron','brod','fardig','tillb'];
const PREP_PK=/^(påse|påsar|förp|förpackning|förpackningar|frp|pkt|paket|pack|burk|burkar|låda|lådor|ask|askar|tub|tuber|kartong|kartonger|flaska|flaskor)$/i;
function prepAmt(it){const u=it.u||'';if(/^(kg|hg)$/i.test(u))return Math.min(it.q,0.5);if(PREP_PK.test(u))return Math.min(it.q,0.5);return Math.min(it.q,1);}
function prepSteps(it){const u=it.u||'';return /^(kg|hg)$/i.test(u)?[0.25,0.5,1]:PREP_PK.test(u)?[0.5,1,2]:[1,2,3];}
function prepPlan(y,w){const W=getWeek(y,w);if(!W)return null;const mon=isoMonday(y,w);const td=lkTd();const take=[],buy=[],dayL=[];const usedInv=new Set(),seenBuy=new Set();let gi=0;
  for(let d=0;d<7;d++){const iso=addDays(mon,d).toISOString().slice(0,10);if(iso<td)continue;for(const x of W.m.filter(z=>z[0]===d&&z[1]==='m')){const nm=x[2];if(RK_TAKE.test(nm))continue;const key=famOf(nm).key;const rec=recOf(key);if(!dayL.some(z=>z.d===d))dayL.push({d,iso,k:key,nm});
    const names=[nm,...(x[6]||[]),...(x[7]||[]),...(x[8]||[])].filter(z=>typeof z==='string');const ingN=rec&&rec.ing?rec.ing.split('\n').map(rfIngName).filter(Boolean):[];
    const seenDish=new Set();
    for(const src of [...new Set([...ingN,...names])]){const sc=it=>src.toLowerCase().includes(invName(it.t).toLowerCase().slice(0,5))?0:1;const seenN=new Set();
      const ms=invMatchAll(src).filter(it=>it.cat!=='rest'&&(it.cat!=='fardig'||invName(it.t).toLowerCase().split(/\s+/).some(w=>w.length>3&&src.toLowerCase().includes(w)))&&!usedInv.has(it.id)&&!seenDish.has(it.id)&&(it.rs||[]).every(r=>!(r.d===iso&&r.k===key))).sort((a,b)=>sc(a)-sc(b)).filter(it=>{const n=invName(it.t).toLowerCase();if(seenN.has(n))return false;seenN.add(n);return true;}).slice(0,6);
      if(!ms.length)continue;ms.forEach(it=>seenDish.add(it.id));usedInv.add(ms[0].id);const g='g'+(gi++);
      ms.forEach((it,i)=>take.push({it,d,iso,k:key,nm,on:i===0,g,a:prepAmt(it),multi:ms.length>1}));}
    for(const n of ingN){if(seenBuy.has(n)||prepIsStaple(n)||RF_STAPLE.test(n))continue;if(invMatchAll(n).length)continue;const c=guessInvCat(n);if(!PREP_FRESH.includes(c))continue;seenBuy.add(n);buy.push({n,d,nm,on:true});}}}
  return {take,buy,dayL,n:W.m.filter(z=>z[1]==='m').length};}
const PREP_HK=(y,w)=>'matsedel-prep-heads-'+y+'-'+w;const PREP_IK=(y,w)=>'matsedel-prep-ids-'+y+'-'+w;
function prepWeekIds(y,w){try{return JSON.parse(localStorage.getItem(PREP_IK(y,w))||'[]');}catch(e){return [];}}
function prepWeekHeads(y,w){try{return JSON.parse(localStorage.getItem(PREP_HK(y,w))||'[]');}catch(e){return [];}}
function prepHolItems(h){return (h.shop||[]).filter(x=>!x.done).map(x=>{const m=x.occ?(h.meals||[]).find(z=>z.id===x.occ):null;return {t:x.t,q:x.q,u:x.u,p:x.p,on:false,oc:m?m.t:'',od:m?(m.d||''):''};});}
function prepHolAll(){const out=[];try{for(const c of holCatList()){const f=c.L[0];if(!c.nd)continue;const h=c.L.find(x=>x.y===holTarget(c.L))||f;const it=prepHolItems(h);if(!it.length)continue;out.push({name:h.t.replace(/\s*\d{4}\s*$/,''),n:isoDiff(c.nd,isoNow()),items:it});}}catch(e){}return out.filter(o=>o.n>=0).sort((a,b)=>a.n-b.n).slice(0,4);}
function prepHolSheet(rer){const H=prepHolAll();if(!H.length){toast('Inga högtidslistor med varor kvar');return;}
  const bg=sheet(`<h2>Från högtid</h2><div class="small muted" style="margin:-6px 0 6px">Bocka det du vill lägga i Att köpa. De hamnar längst ner under högtidens namn.</div><div id="hsB"></div><button type="button" class="btn primary" id="hsOk" style="width:100%;margin-top:14px;justify-content:center">Lägg till</button>`,'Från högtid');
  const B=bg.querySelector('#hsB');const draw=()=>{B.innerHTML=H.map((h,hi)=>`<div class="pp-day"><div class="pp-dh">${esc(h.name)}<span class="pp-hs"> ${ppWhen(h.n)}</span></div>${[...new Set(h.items.map(o=>o.oc||''))].sort((a,b)=>{const da=(h.items.find(o=>(o.oc||'')===a)||{}).od||'',db=(h.items.find(o=>(o.oc||'')===b)||{}).od||'';return (da||'0').localeCompare(db||'0');}).map(oc=>{const od=(h.items.find(o=>(o.oc||'')===oc)||{}).od;return `<div class="pp-sl take">${esc(oc||'Allmänt')}${od?`<span class="pp-hs"> · ${esc(od.slice(8)+'/'+od.slice(5,7))}</span>`:''}</div>`+h.items.map((o,k)=>[o,k]).filter(([o])=>(o.oc||'')===oc).map(([o,k])=>`<button type="button" class="pp-r${o.on?' on':''}" data-hs="${hi}|${k}"><i class="pp-bx"></i><span class="pp-n">${esc(o.t)}</span>${(o.q>1||o.u)?`<span class="pp-sm">${esc(fmtQty(o))}</span>`:''}</button>`).join('');}).join('')}<button type="button" class="qelink" data-hsa="${hi}" style="margin:6px 2px 0">Välj alla</button></div>`).join('');
    B.querySelectorAll('[data-hs]').forEach(c=>c.onclick=()=>{const [a,b]=c.dataset.hs.split('|').map(Number);H[a].items[b].on=!H[a].items[b].on;c.classList.toggle('on',H[a].items[b].on);});
    B.querySelectorAll('[data-hsa]').forEach(c=>c.onclick=()=>{const h=H[+c.dataset.hsa];const all=h.items.every(o=>o.on);h.items.forEach(o=>o.on=!all);draw();});};draw();
  bg.querySelector('#hsOk').onclick=()=>{const L=lkShopList();let n=0;for(const h of H)for(const o of h.items)if(o.on){shopAddFood(L,o.t+((o.q>1||o.u)?' '+fmtQty(o):''),o.oc||'',h.name);n++;}
    bg.remove();if(n){saveHome('lists',true);toast(n+(n===1?' vara':' varor')+' tillagda');}rer&&rer();};}
function prepHolPlan(a,z){try{const C=holCatList();for(const c of C){const f=c.L[0];if(!c.nd)continue;const n=isoDiff(c.nd,isoNow());const win=f.ic==='🎄'?61:31;if(n<0||n>win)continue;const h=c.L.find(x=>x.y===holTarget(c.L))||f;const it=prepHolItems(h).filter(o=>!a||!o.od||(o.od>=a&&o.od<=z));if(!it.length)continue;
      return {name:h.t.replace(/\s*\d{4}\s*$/,''),n,items:it};}}catch(e){}return null;}
function prepHas(y,w){const a=isoMonday(y,w).toISOString().slice(0,10),z=addDays(isoMonday(y,w),6).toISOString().slice(0,10);
  if(home.inv.some(it=>(it.rs||[]).some(r=>r.d>=a&&r.d<=z)))return true;const L=lkShopList();return prepWeekIds(y,w).some(id=>L.items.some(x=>x.id===id))||prepWeekHeads(y,w).some(h=>L.items.some(x=>x.hd&&x.t.toLowerCase()===h.toLowerCase()))||L.items.some(x=>x.hd&&x.t.toLowerCase()==='matsedeln v. '+w);}
function prepUndoWeek(y,w){const a=isoMonday(y,w).toISOString().slice(0,10),z=addDays(isoMonday(y,w),6).toISOString().slice(0,10);let nr=0,ni=0;
  for(const it of home.inv){if(!it.rs)continue;const k=it.rs.filter(r=>!(r.d>=a&&r.d<=z));nr+=it.rs.length-k.length;if(k.length)it.rs=k;else delete it.rs;}
  const L=lkShopList();const heads=[...new Set([...prepWeekHeads(y,w),'Matsedeln v. '+w].map(x=>x.toLowerCase()))];
  for(const hn of heads){const i=L.items.findIndex(x=>x.hd&&x.t.toLowerCase()===hn);if(i<0)continue;let j=i+1;while(j<L.items.length&&!L.items[j].hd)j++;ni+=j-i-1;L.items.splice(i,j-i);}
  {const ids=new Set(prepWeekIds(y,w));const before=L.items.length;L.items=L.items.filter(x=>!ids.has(x.id));ni+=before-L.items.length;
    L.items=L.items.filter((x,i,A)=>!(x.hd&&SHOP_ORDER.indexOf(x.t)>=0&&!(A[i+1]&&!A[i+1].hd)));}
  try{localStorage.removeItem(PREP_HK(y,w));localStorage.removeItem(PREP_IK(y,w));}catch(e){}invIdx=null;saveHome('inv',true);saveHome('lists',true);return [nr,ni];}
function prepFreezerPick(P,dd,done){const used=new Set(P.take.filter(o=>o.d===dd.d).map(o=>o.it.id));
  const bg=sheet(`<h2>Från frysen · ${esc(['Mån','Tis','Ons','Tor','Fre','Lör','Sön'][dd.d])}</h2><input id="pfQ" type="text" placeholder="Sök, t.ex. lövbiff" autocomplete="off" style="width:100%;box-sizing:border-box;margin:4px 0 8px"><div id="pfL"></div>`,'Från frysen');
  const L=bg.querySelector('#pfL'),Q=bg.querySelector('#pfQ');
  const draw=()=>{const q=Q.value.trim().toLowerCase();const arr=home.inv.filter(it=>it.loc==='frys'&&it.cat!=='rest'&&!used.has(it.id)&&(!q||invName(it.t).toLowerCase().includes(q))).sort((a,b)=>invName(a.t).localeCompare(invName(b.t),'sv'));
    L.innerHTML=arr.length?arr.slice(0,60).map(it=>`<button type="button" class="pp-r" data-pi="${esc(it.id)}"><i class="pp-bx"></i><span class="pp-n">${esc(invName(it.t))}</span><span class="pp-sm">${esc(fmtQty(it))}</span></button>`).join(''):'<p class="hint">Inget i frysen matchar.</p>';
    L.querySelectorAll('[data-pi]').forEach(c=>c.onclick=()=>{const it=home.inv.find(x=>x.id===c.dataset.pi);if(!it)return;P.take.push({it,d:dd.d,iso:dd.iso,k:dd.k,nm:dd.nm,on:true,g:'u'+uid(),a:prepAmt(it),multi:false});bg.remove();done();});};
  Q.oninput=draw;draw();}
function prepSheet(y,w){const PPC=new Set();const P=prepPlan(y,w);if(!P){toast('Inget planerat den veckan');return;}const D=['Mån','Tis','Ons','Tor','Fre','Lör','Sön'];P.hol=prepHolPlan(isoMonday(y,w).toISOString().slice(0,10),addDays(isoMonday(y,w),6).toISOString().slice(0,10));
  const bg=sheet(`<h2>Inför vecka ${w}</h2><div class="small muted" style="margin:-6px 0 6px">Bocka ur det du inte vill ha med, eller har hemma. Tryck på mängden för att ändra den. Det som tas ur frysen reserveras.</div><div id="ppB"></div><div id="ppH"></div><button type="button" class="btn primary" id="ppOk" style="width:100%;margin-top:14px;justify-content:center">Klar</button><div class="qesub"><button type="button" class="qelink" id="ppSt">Alltid hemma (${prepStaples().length}) ›</button>${prepHas(y,w)?'<button type="button" class="qelink" id="ppUn">Ångra tidigare val ›</button>':'<span></span>'}</div>`,'Inför veckan');
  const B=bg.querySelector('#ppB'),H=bg.querySelector('#ppH');
  const row=(k,i,o,tx,sm)=>`<button type="button" class="pp-r${o.on?' on':''}${o.multi?' rad':''}" data-${k}="${i}"><i class="pp-bx"></i><span class="pp-n">${tx}</span>${sm?`<span class="pp-sm">${sm}</span>`:''}</button>`;
  const draw=()=>{const days=[...new Set([...P.take.map(o=>o.d),...P.dayL.map(z=>z.d)])].sort((a,b)=>a-b);
    B.innerHTML=days.length?days.map(d=>{const T=P.take.map((o,k)=>[o,k]).filter(([o])=>o.d===d),Bu=P.buy.map((o,k)=>[o,k]).filter(([o])=>o.d===d);const nm=d<0?'Övrigt':(T[0]?T[0][0].nm:(P.dayL.find(z=>z.d===d)||{}).nm||'');
      const gs=[...new Set(T.map(([o])=>o.g))];
      return `<div class="pp-day${PPC.has('d'+d)?' cl':''}"><button type="button" class="pp-dh" data-dt="d${d}">${d<0?'':'<b>'+D[d]+'</b>'}<span>${esc(nm)}</span><i class="pp-chev"></i></button><div class="pp-body">${T.length?`<div class="pp-sl take">Från frysen</div>${gs.map(g=>{const GT=T.filter(([o])=>o.g===g);return (GT.length>1?'<div class="pp-gc">Välj ett:</div>':'')+GT.map(([o,k])=>row('pt',k,o,esc(invName(o.it.t)),`<span class="pp-q" data-pq="${k}">${esc(fmtQty({...o.it,q:o.a}))}</span>`)).join('');}).join('')}`:''}<button type="button" class="qelink" data-pf="${d}" style="margin:6px 2px 0">+ Från frysen</button></div></div>`;}).join('')
      :'<p class="hint">Inga planerade middagar den här veckan.</p>';
    B.querySelectorAll('[data-pf]').forEach(c=>c.onclick=e=>{e.stopPropagation();const dd=P.dayL.find(z=>z.d===+c.dataset.pf);if(!dd)return;prepFreezerPick(P,dd,draw);});
    B.querySelectorAll('[data-pt]').forEach(c=>c.onclick=()=>{const o=P.take[+c.dataset.pt];if(!o.on){P.take.forEach(z=>{if(z.g===o.g)z.on=false;});o.on=true;}else o.on=false;draw();});
    B.querySelectorAll('[data-pq]').forEach(c=>c.onclick=e=>{e.stopPropagation();const o=P.take[+c.dataset.pq];const u=(o.it.u||'').toLowerCase();const L=prepSteps(o.it);const i=L.indexOf(o.a);o.a=L[(i+1)%L.length];if(!o.on){P.take.forEach(z=>{if(z.g===o.g)z.on=false;});o.on=true;}draw();});
    if(P.hol){const f0=P.hol.items.filter(o=>o.od&&o.oc).sort((a,b)=>a.od<b.od?-1:1)[0];const hn=f0?isoDiff(f0.od,isoNow()):P.hol.n;const hl=f0?esc(f0.oc):esc(P.hol.name);H.innerHTML=`<div class="pp-day${PPC.has('h')?' cl':''}"><button type="button" class="pp-dh" data-dt="h"><span>${hl}<span class="pp-hs"> ${ppWhen(hn)}</span></span><i class="pp-chev"></i></button><div class="pp-body">${P.hol.items.map((o,k)=>row('ph',k,o,esc(o.t)+(o.oc?` <em class="pp-oc">${esc(o.oc)}</em>`:''),(o.q>1||o.u)?esc(fmtQty(o)):'')).join('')}<button type="button" class="qelink" id="ppHa" style="margin:6px 2px 0">Välj alla</button></div></div>`;
      H.querySelectorAll('[data-ph]').forEach(c=>c.onclick=()=>{const o=P.hol.items[+c.dataset.ph];o.on=!o.on;c.classList.toggle('on',o.on);});
      H.querySelector('#ppHa').onclick=()=>{const all=P.hol.items.every(o=>o.on);P.hol.items.forEach(o=>o.on=!all);draw();};}else H.innerHTML='';
    bg.querySelectorAll('[data-dt]').forEach(c=>c.onclick=()=>{const k=c.dataset.dt;PPC.has(k)?PPC.delete(k):PPC.add(k);c.parentNode.classList.toggle('cl',PPC.has(k));});};
  draw();
  
  bg.querySelector('#ppSt').onclick=()=>prepStaplesSheet(()=>{P.buy=P.buy.filter(o=>!prepIsStaple(o.n));draw();});
  const un=bg.querySelector('#ppUn');if(un)un.onclick=()=>{const L0=JSON.stringify(home.lists),R0=home.inv.map(it=>[it,JSON.stringify(it.rs||null)]);const [nr,ni]=prepUndoWeek(y,w);bg.remove();toast(nr+ni?`Ångrat: ${nr} reservationer och ${ni} varor borttagna`:'Inget att ångra');keepScroll(()=>render0());};
  bg.querySelector('#ppOk').onclick=()=>{const snapL=JSON.stringify(home.lists),snapR=home.inv.map(it=>[it,JSON.stringify(it.rs||null)]);let nt=0,nb=0;
    for(const o of P.take)if(o.on){o.it.rs=(o.it.rs||[]).filter(r=>!(r.d===o.iso&&r.k===o.k));o.it.rs.push({d:o.iso,k:o.k,a:o.a,s:1,t:o.nm});nt++;}
    if(nt)saveHome('inv',true);
    const L=lkShopList();const ids=[];
    const buy=[];for(const o of buy){const r=shopAddFood(L,cap1(o.n),o.d>=0?o.nm+' · '+D[o.d].toLowerCase():'');if(r[0])ids.push(r[0]);nb++;}
    let nh=0;if(P.hol){const hs=P.hol.items.filter(o=>o.on);for(const o of hs){const r=shopAddFood(L,o.t+((o.q>1||o.u)?' '+fmtQty(o):''),o.oc||'',P.hol.name);if(r[0])ids.push(r[0]);nh++;}}
    if(nb||nh){saveHome('lists',true);try{const o=prepWeekIds(y,w);localStorage.setItem(PREP_IK(y,w),JSON.stringify([...new Set([...o,...ids])]));}catch(e){}}
    {const sk=(()=>{try{return JSON.parse(localStorage.getItem('matsedel-prep-skip')||'{}');}catch(e){return {};}})();const learn=[];for(const o of P.buy)if(!o.on&&o.d>=0){sk[o.n]=(sk[o.n]||0)+1;if(sk[o.n]>=2){const St=prepStaples();if(!St.includes(o.n)){St.push(o.n);learn.push(cap1(o.n));try{localStorage.setItem('matsedel-staples',JSON.stringify(St));}catch(e){}}}}
      try{localStorage.setItem('matsedel-prep-skip',JSON.stringify(sk));}catch(e){}if(learn.length)setTimeout(()=>toast(learn.join(', ')+' räknas nu som alltid hemma'),1800);}
    bg.remove();const msg=[nt?nt+' reserverade i frysen':'',nh?nh+' från '+P.hol.name:''].filter(Boolean).join(' · ')||'Klart';
    toastUndo(msg,()=>{home.lists=JSON.parse(snapL);for(const [it,j] of snapR){const r=JSON.parse(j);if(r)it.rs=r;else delete it.rs;}invIdx=null;try{localStorage.removeItem(PREP_IK(y,w));}catch(e){}saveHome('inv',true);saveHome('lists',true);keepScroll(()=>render0());});keepScroll(()=>render0());};}
function prepStaplesSheet(done){const b2=sheet(`<h2>Alltid hemma</h2><div class="small muted" style="margin:-6px 0 8px">Basvaror som aldrig föreslås att köpa. En per rad.</div><textarea id="stT" rows="12" style="width:100%;box-sizing:border-box">${esc(prepStaples().join('\n'))}</textarea><button type="button" class="btn primary" id="stOk" style="width:100%;margin-top:10px;justify-content:center">Spara</button>`,'Alltid hemma');
  b2.querySelector('#stOk').onclick=()=>{const L=b2.querySelector('#stT').value.split('\n').map(x=>x.trim().toLowerCase()).filter(Boolean);try{localStorage.setItem('matsedel-staples',JSON.stringify(L));}catch(e){}b2.remove();toast('Sparat');done&&done();};}
function prepSweep(){if(!canWrite||!homeOn)return;const td=lkTd();let ch=false;
  for(const it of home.inv){if(!it.rs||!it.rs.length)continue;const keep=[];for(const r of it.rs){const dt=new Date(r.d+'T12:00:00');const iw=isoWeek(dt);const W=getWeek(iw.y,iw.w);const d=(dt.getDay()+6)%7;
      const still=W&&W.m.some(x=>x[0]===d&&(x[1]==='m'||r.s&&(x[1]==='l'||x[1]==='f'))&&famOf(x[2]).key===r.k);if(!still){ch=true;continue;}
      if(r.d<td){ch=true;continue;}keep.push(r);}
    if(keep.length!==it.rs.length){it.rs=keep;ch=true;}if(!it.rs.length)delete it.rs;}
  if(ch){invIdx=null;saveHome('inv');}}
