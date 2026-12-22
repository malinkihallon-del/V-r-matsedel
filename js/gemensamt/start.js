/* Start av appen (läses in sist av app-filerna) */
/* ⋯ på alla vyer: de som inte själva anropat hdrMenu() får en meny med bara Inställningar (receptvyn har egen i rattsida.js). Ligger sist i AFTER_VIEW, så att den körs efter de övriga stegen. */
AFTER_VIEW.push(()=>{if(hdrItems===null&&!document.body.classList.contains("rp"))hdrMenu([]);});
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
      if(!snap.metadata.fromCache){clearTimeout(timer);dbState='ok';sunKick();fbKick();setTimeout(()=>{try{prepSweep();}catch(e){}try{dataFix();}catch(e){}},2500);}
      const nm=new Map();
      for(const doc of snap.docs){const c=cleanWeek(doc.data());if(c)nm.set(key(c.y,c.w),c);}
      overrides=nm;cache=null;mirror();soft();
    },err=>{clearTimeout(timer);dbState='ingen';if(!editing)render();});
    db.collection('home').onSnapshot(snap=>{let ch=false;
      if(!snap.metadata.fromCache){const d=snap.docs.find(z=>z.id==='dm');if(d){const b=d.data();if(b)dmLoad(b.items);}dmReady=true;}
      for(const doc of snap.docs){const id=doc.id;if(!['inv','soon','fest','shop','rate','rec','extra','hid','hol','hcat','lists','tk','tg','ai','fb','wfb','draft'].includes(id)||homeDirty[id])continue;const b=doc.data();if(!b||!Array.isArray(b.items))continue;if(homeAt[id]&&typeof b.at==='string'&&b.at<homeAt[id])continue;
        const c=cleanHome({[id]:b.items})[id];if(JSON.stringify(c)!==JSON.stringify(home[id])){home[id]=syReconcile(home[id],c);ch=true;rkVer++;cache=null;holFC=null;if(id==='inv')invIdx=null;if(id==='rate')rateMap=null;}}
      if(mergeAfterLoad(!snap.metadata.fromCache&&!homeDirty.rec&&!homeDirty.rate&&snap.docs.some(d=>d.id==='extra')))ch=true;
      if(!snap.metadata.fromCache)dmSync();
      if(ch){mirror();soft();}
    },()=>{});
    synkStart();
  }catch(e){dbState='ingen';render();}
}
loadMirror();loadArchive();initDb();

document.addEventListener('click',e=>{const c=e.target.closest&&e.target.closest('[data-hd]');if(c){const m=(c.dataset.go||'').match(/^v-(\d+)-(\d+)$/);if(m){window.hlDay={y:+m[1],w:+m[2],d:+c.dataset.hd,t:Date.now()};if(c.dataset.hk){try{const mk=chipMarks();mk[c.dataset.hk]=m[1]+'-'+m[2]+'-'+c.dataset.hd;localStorage.setItem('matsedel-chipmark',JSON.stringify(mk));}catch(e){}}}}},true);
function dayPing(){const H=window.hlDay;if(!H)return;if(Date.now()-H.t>4000){window.hlDay=null;return;}
  const el=document.querySelector(`[data-pday="${H.y}-${H.w}-${H.d}"],[data-qe="${H.y}-${H.w}-${H.d}"]`);const row=el&&el.closest('.wc-row,.m4r,.tdaybox,.tdl');if(!row)return;window.hlDay=null;
  try{row.scrollIntoView({block:'center'});}catch(e){}row.classList.add('daymark');
  const t0=Date.now();const off=()=>{document.querySelectorAll('.daymark').forEach(r=>r.classList.remove('daymark'));['pointerdown','keydown','wheel','touchmove'].forEach(ev=>document.removeEventListener(ev,h,true));};
  const h=e=>{if(Date.now()-t0<900)return;off();};['pointerdown','keydown','wheel','touchmove'].forEach(ev=>document.addEventListener(ev,h,true));}
AFTER_RENDER.push(dayPing);
