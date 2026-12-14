/* Start av appen (läses in sist av app-filerna) */
/* ⋯ på alla vyer: de som inte själva anropat hdrMenu() får en meny med bara Inställningar (receptvyn har egen i rattsida.js). Ligger sist så den körs efter övriga render0-omslag. */
{const _r0=render0;render0=function(){const r=_r0.apply(this,arguments);try{if(hdrItems===null&&!document.body.classList.contains("rp")&&typeof hdrMenu==="function")hdrMenu([]);}catch(e){}return r;};}
async function loadArchive(){
  try{const data=window.ARKIV;
    for(const W of data){W.m=W.m.map(x=>[x[0],x[1],normT(x[2]),x[3],x[4]||'',x[5]||'']);archive.set(key(W.y,W.w),W);}
    const known=new Set();for(const W of archive.values())for(const x of W.m)if(x[1]==='m'&&!x[2].includes('/'))known.add(famOf(x[2]).key);
    for(const W of archive.values()){const out=[];for(const x of W.m){const parts=x[1]==='m'?splitSlash(x[2],known):null;if(parts)for(const p of parts)out.push([x[0],x[1],cap1(p),catFor0(p,x[3]),x[4],x[5]]);else out.push(x);}W.m=out;}
    cache=null;window._arcOk=1;
  }catch(e){$('#view').innerHTML='<div class="card">Arkivet kunde inte laddas. Ladda om sidan.</div>';dbState='fel-arkiv';return;}
  parseHash();
}
async function initDb(){
  try{
    let user=null;
    if(window.claude&&window.claude.use){db=await window.claude.use('db');user=await window.claude.use('user');}
    // utanför Claude (eller utan databas där): spara i webbläsaren
    if(!db){db=synkDb();user=null;}
    if(!db){dbState='ingen';render();return;}
    let cw=null;try{cw=user?await user.can('data.write'):null;}catch(e){}
    try{if(user){meOwner=!!(await user.isOwner());meId=await user.id();fbUser=user;}}catch(e){}
    canWrite=cw!==false;
    // bilder som ritades innan databasen var redo hämtas nu, annars blir de vita
    document.querySelectorAll('img[data-img]:not([src])').forEach(i=>loadImg(i.dataset.img));
    const timer=setTimeout(()=>{if(dbState==='laddar'){dbState='långsam';}},10000);
    // omritning väntar tills inget öppet står i vägen
    let pending=false;
    const soft=()=>{pending=!!(editing||inputFocused()||document.querySelector('.sheetbg,.rfinline,.ie-card'));if(!pending)keepScroll(render);};
    setInterval(()=>{if(pending)soft();},1500);
    db.collection('weeks').onSnapshot(snap=>{
      if(!snap.metadata.fromCache){clearTimeout(timer);dbState='ok';sunKick();fbKick();setTimeout(()=>{try{prepSweep();}catch(e){}},2500);}
      const nm=new Map();
      for(const doc of snap.docs){const c=cleanWeek(doc.data());if(c)nm.set(key(c.y,c.w),c);}
      overrides=nm;cache=null;mirror();soft();
    },err=>{clearTimeout(timer);dbState='ingen';if(!editing)render();});
    db.collection('home').onSnapshot(snap=>{let ch=false;
      if(!snap.metadata.fromCache){const d=snap.docs.find(z=>z.id==='dm');if(d){const b=d.data();if(b)dmLoad(b.items);}dmReady=true;}
      for(const doc of snap.docs){const id=doc.id;if(!['inv','soon','fest','shop','rate','rec','extra','hid','hol','hcat','lists','tk','tg','ai','fb','wfb'].includes(id)||homeDirty[id])continue;const b=doc.data();if(!b||!Array.isArray(b.items))continue;if(homeAt[id]&&typeof b.at==='string'&&b.at<homeAt[id])continue;
        const c=cleanHome({[id]:b.items})[id];if(JSON.stringify(c)!==JSON.stringify(home[id])){home[id]=syReconcile(home[id],c);ch=true;rkVer++;cache=null;holFC=null;if(id==='inv')invIdx=null;if(id==='rate')rateMap=null;}}
      if(mergeAfterLoad(!snap.metadata.fromCache&&!homeDirty.rec&&!homeDirty.rate&&snap.docs.some(d=>d.id==='extra')))ch=true;
      if(!snap.metadata.fromCache)dmSync();
      if(ch){mirror();soft();}
    },()=>{});
    synkStart();
  }catch(e){dbState='ingen';render();}
}
loadMirror();loadArchive();initDb();

(function(){const _r=render;
function evShop(){const sb=window._holSb||[];const re=()=>{const v=$('#view');if(v&&route.view==='hogtid'&&!route.id)renderHogtiderList(v);};
  if(sb.length===1){holShopSheet(sb[0].inst.id,'',re);return;}
  const b2=sheet(`<h2>🛒 Inköpslistor</h2><div style="display:flex;flex-direction:column;gap:8px">${sb.map(o=>`<button type="button" class="btn hl-shopbtn" data-hs="${o.inst.id}">🛒 ${esc(o.inst.t)}${o.n?' · '+o.n+' kvar':''}</button>`).join('')}</div><div class="tagbtns"><button class="btn" data-close>Stäng</button></div>`,'Inköpslistor');
  b2.querySelectorAll('[data-hs]').forEach(b=>b.onclick=()=>{b2.remove();holShopSheet(b.dataset.hs,'',re);});}
function evFab(){let W=document.getElementById('evWrap'),b=document.getElementById('evFab'),k=document.getElementById('evCart');
  const off=()=>{if(W)W.hidden=true;document.body.classList.remove('ev-hol');};
  try{if(typeof home==='undefined'||editing){off();return;}const onHol=route.view==='hogtid'&&route.id&&route.id!=='kbd';
    let best=null;if(home.hol&&home.hol.length)for(const c of holCatList()){const f=c.L[0];if(!c.nd)continue;const n=isoDiff(c.nd,isoNow());const win=f.ic==='🎄'?61:31;if(n>=0&&n<=win&&(!best||n<best.n))best={c,n,f};}
    const sb=(route.view==='hogtid'&&!route.id&&window._holSb)||[];
    if(onHol&&best){const H=holById(route.id);const ty=holTarget(best.c.L);if(H&&best.c.L.includes(H)&&(H.y===ty||!holReal(best.c.L.find(x=>x.y===ty))))best=null;}if(onHol&&!best){off();return;}
    if(!sb.length){off();return;}
    if(!W){W=document.createElement('div');W.id='evWrap';W.innerHTML='<button type="button" id="evCart" class="ev-cart"></button><span class="ev-sep" aria-hidden="true"></span><button type="button" id="evFab" class="hl-fab sm"></button>';document.body.appendChild(W);
      b=W.querySelector('#evFab');k=W.querySelector('#evCart');
      b.onclick=()=>{const x=b._c;if(x){holStartClosed=true;holOccH='';holOpenCat(x);}};k.onclick=evShop;}
    W.hidden=false;
    if(best&&route.view==='hogtid'&&!route.id&&sb.length)best=null;
    if(false&&best){b.hidden=false;b._c=best.c.L;b.textContent=best.f.ic||'🎄';b.setAttribute('aria-label',holCatName(best.f,best.c.L)+' · '+(best.n===0?'idag':'om '+best.n+' dagar')+'. Öppna planeringen');b.title=b.getAttribute('aria-label');}else b.hidden=true;
    const nAll=sb.reduce((a,o)=>a+o.n,0);
    if(sb.length){k.hidden=false;k.innerHTML=`🛒${nAll?`<b>${nAll}</b>`:''}`;k.setAttribute('aria-label','Inköpslista'+(nAll?', '+nAll+' kvar':''));}else k.hidden=true;
    document.body.classList.toggle('ev-hol',!!onHol);W.classList.toggle('pill',!!(sb.length&&best));W.classList.toggle('solo-cart',!!(sb.length&&!best));
  }catch(e){off();}}
document.addEventListener('click',e=>{const c=e.target.closest&&e.target.closest('[data-hd]');if(c){const m=(c.dataset.go||'').match(/^v-(\d+)-(\d+)$/);if(m){window.hlDay={y:+m[1],w:+m[2],d:+c.dataset.hd,t:Date.now()};if(c.dataset.hk){try{const mk=chipMarks();mk[c.dataset.hk]=m[1]+'-'+m[2]+'-'+c.dataset.hd;localStorage.setItem('matsedel-chipmark',JSON.stringify(mk));}catch(e){}}}}},true);
function dayPing(){const H=window.hlDay;if(!H)return;if(Date.now()-H.t>4000){window.hlDay=null;return;}
  const el=document.querySelector(`[data-pday="${H.y}-${H.w}-${H.d}"],[data-qe="${H.y}-${H.w}-${H.d}"]`);const row=el&&el.closest('.wc-row,.m4r,.tdaybox,.tdl');if(!row)return;window.hlDay=null;
  try{row.scrollIntoView({block:'center'});}catch(e){}row.classList.add('daymark');
  const t0=Date.now();const off=()=>{document.querySelectorAll('.daymark').forEach(r=>r.classList.remove('daymark'));['pointerdown','keydown','wheel','touchmove'].forEach(ev=>document.removeEventListener(ev,h,true));};
  const h=e=>{if(Date.now()-t0<900)return;off();};['pointerdown','keydown','wheel','touchmove'].forEach(ev=>document.addEventListener(ev,h,true));}
render=function(){const r=_r.apply(this,arguments);evFab();dayPing();return r;};})();
