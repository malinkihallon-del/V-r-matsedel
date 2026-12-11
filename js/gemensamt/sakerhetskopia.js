/* Säkerhetskopia */
function bkSettings(){const o={};for(const k of BK_KEYS){try{const v=localStorage.getItem(k);if(v!==null)o[k]=v;}catch(e){}}return o;}
function bkSummary(){const hol=home.hol||[];return {weeks:allWeeks().length,rate:home.rate.length,rec:Recipes.count(),hol:hol.length,occ:hol.reduce((a,h)=>a+h.meals.length,0),inv:home.inv.length,soon:home.soon.length};}
function bkTs(){try{return localStorage.getItem('matsedel-bk-ts')||'';}catch(e){return '';}}
function bkWhen(iso){if(!iso)return 'Ingen backup än';const d=new Date(iso);if(isNaN(d))return 'Ingen backup än';const t=d.toTimeString().slice(0,5);const a=isoDay(d),n=isoDay(),y=isoDay(new Date(Date.now()-864e5));if(a===n)return 'idag kl '+t;if(a===y)return 'igår kl '+t;return d.getDate()+' '+MONS[d.getMonth()]+(d.getFullYear()!==new Date().getFullYear()?' '+d.getFullYear():'')+' kl '+t;}
function bkDue(){const has=overrides.size||home.rec.length||home.rate.length||home.hol.length;if(!has)return false;let ts=bkTs();if(!ts){try{const d=localStorage.getItem('matsedel-bk-at');if(d)ts=d+'T12:00';}catch(e){}}if(!ts)return true;return (Date.now()-new Date(ts).getTime())/864e5>14;}
function updateBkDot(){const d=$('#bkDot');if(d)d.hidden=!(canWrite&&bkDue());}
async function exportBackup(){
  const bilder={};for(const id of [...Recipes.all(),...(home.fb||[]),...(home.hol||[]).map(h=>({img:h.ph||[]}))].flatMap(r=>r.img||[])){try{if(!imgCache.has(id)&&db){const sn=await db.doc('bilder/'+id).get();const d=sn&&typeof sn.data==='function'?sn.data():sn;if(d&&d.data)imgCache.set(id,d.data);}if(imgCache.has(id))bilder[id]=imgCache.get(id);}catch(e){}}
  const data=JSON.stringify({app:'var-matsedel',v:3,exported:new Date().toISOString(),weeks:allWeeks().map(W=>({y:W.y,w:W.w,m:W.m,n:W.n||{},tag:W.tag||'',f:W.f||{}})),home,settings:bkSettings(),bilder},null,0);
  const done=()=>{try{localStorage.setItem('matsedel-bk-at',isoDay());localStorage.setItem('matsedel-bk-ts',new Date().toISOString());localStorage.removeItem('matsedel-bk-snooze');}catch(e){}updateBkDot();if(window._bkRefresh)window._bkRefresh();if(route.view==='month'&&!editing)keepScroll(render);};
  const name=`var-matsedel-backup-${isoDay()}.json`;
  try{const dl=window.claude&&window.claude.use?await window.claude.use('downloads'):null;
    if(dl){await dl.save({filename:name,data});toast('Backupen är sparad');done();return true;}}
  catch(e){if(e&&e.code==='declined'){toast('Ingen backup sparades');return false;}if(e&&e.code==='rate_limited'){toast('Vänta lite och försök igen');return false;}}
  try{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.download=name;document.body.appendChild(a);a.click();done();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},1000);return true;}catch(e){toast('Det gick inte att spara filen här');return false;}
}
const STABS=c=>`<div class="gf-sw" style="margin:4px 0 12px"><button type="button" class="${c==='t'?'on':''}" data-stab="t">🎨 Utseende</button><button type="button" class="${c==='b'?'on':''}" data-stab="b">💾 Data och backup</button></div>`;
const stabBind=(bg,c)=>bg.addEventListener('click',e=>{const t=e.target.closest('[data-stab]');if(!t||t.dataset.stab===c)return;bg.remove();(t.dataset.stab==='t'?openTheme:openBackup)();});
function openBackup(){
  const draw=()=>{const S=bkSummary();return `<h2>Inställningar</h2>${STABS('b')}<p class="hint" style="margin:0 2px 6px">Allt ni lagt in sparas i en enda JSON-fil som går att flytta mellan enheter eller återställa när som helst.</p>
  <div id="vemBox"></div>
  <div id="syBox"></div>
  <p class="small" id="bkLast" style="margin:4px 2px 8px"><b>Senaste backup:</b> ${esc(bkWhen(bkTs()))}</p>
  <button class="btn primary" id="bkExp2" style="width:100%">⬇️ Spara backup nu</button>
  <div class="card" style="margin-top:10px"><div class="small muted">Det här ingår</div><div class="bk-sum"><div><b>${S.weeks}</b>veckomatsedlar</div><div><b>${S.rec}</b>egna recept</div><div><b>${S.rate}</b>betygsatta rätter</div><div><b>${S.hol}</b>högtider · ${S.occ} tillfällen</div></div><div class="small muted">Dessutom önskelista (${S.soon}), hemmalager (${S.inv}), inköpslistor, receptbilder, färgtema och inställningar.</div></div>

  <button class="btn" id="bkImp2" style="width:100%;margin-top:8px"${canWrite?'':' disabled'}>⬆️ Återställ från JSON-fil</button><input type="file" id="bkFile2" accept="application/json,.json" hidden>
  <div id="bkMsg2" class="small" style="margin:8px 2px;min-height:18px"></div><div class="tagbtns"><button class="btn" data-close>Stäng</button></div>`;};
  const bg=sheet(draw(),'Säkerhetskopia');stabBind(bg,'b');syBox(bg.querySelector('#syBox'));vemBox(bg.querySelector('#vemBox'));
  const bind=()=>{const msg=bg.querySelector('#bkMsg2');
    bg.querySelector('#bkExp2').onclick=async()=>{const b=bg.querySelector('#bkExp2');b.disabled=true;msg.textContent='Samlar ihop allt…';await exportBackup();b.disabled=false;msg.textContent='';};
    const fi=bg.querySelector('#bkFile2');bg.querySelector('#bkImp2').onclick=()=>fi.click();
    fi.onchange=async()=>{const file=fi.files&&fi.files[0];fi.value='';if(!file)return;let data;
      try{data=JSON.parse(await file.text());}catch(e){msg.textContent='Filen kunde inte läsas som JSON. Välj en backup som appen har sparat. Inget har ändrats.';return;}
      if(!data||data.app!=='var-matsedel'||!Array.isArray(data.weeks)){msg.textContent='Det här verkar inte vara en backup från Vår matsedel. Inget har ändrats.';return;}
      try{if(data.home)cleanHome(data.home);}catch(e){msg.textContent='Backupen verkar vara skadad. Inget har ändrats.';return;}
      bg.remove();importBackup(data);};};
  window._bkRefresh=()=>{if(!document.body.contains(bg)){window._bkRefresh=null;return;}const l=bg.querySelector('#bkLast');if(l)l.innerHTML='<b>Senaste backup:</b> '+esc(bkWhen(bkTs()));};
  bind();}
function importBackup(data){
  if(!data||data.app!=='var-matsedel'||!Array.isArray(data.weeks)){toast('Det här är ingen backup från appen');return;}
  const norm=W=>JSON.stringify({m:(W.m||[]).map(x=>[x[0],x[1],x[2],x[3]||'',x[4]||'',x[5]||'',x[6]||[],x[7]||[],x[8]||[],x[9]||'',x[10]||'',x[11]||null]),n:W.n||{},tag:W.tag||'',f:W.f||{}});
  const diff=[];for(const raw of data.weeks){const W=cleanWeek(raw);if(!W)continue;const cur=getWeek(W.y,W.w);if(!cur&&!W.m.length)continue;if(!cur||norm(cur)!==norm(W))diff.push(W);}
  const hm=data.home?cleanHome(data.home):null;
  const dd=String(data.exported||'').slice(0,10);
  const bg=sheet(`<h2>⬆️ Återställ backup</h2><p>Hittade backup från <b>${esc(dd||'okänt datum')}</b>: ${data.weeks.length} veckor${hm?`, ${hm.rate.length} betygsatta rätter, ${hm.rec.length+hm.extra.length} egna recept och ${hm.hol.length} högtider`:''}.</p><p><b>Vill du ersätta nuvarande data?</b></p><p class="small muted">${diff.length} ${diff.length===1?'vecka skiljer':'veckor skiljer'} sig från det som finns nu och skrivs över${hm?'. Recept, betyg, önskelista, hemmalager, inköpslistor, högtider och inställningar ersätts av backupens':''}. Veckor som bara finns här lämnas orörda.${data.bilder?` Bilder: ${Object.keys(data.bilder).length}.`:''}</p><div class="tagbtns"><button class="btn" data-close>Avbryt</button><button class="btn primary" id="impGo">Ja, återställ backup</button></div><div id="impMsg" class="small muted"></div>`,'Återställ');
  bg.querySelector('#impGo').onclick=async()=>{const b=bg.querySelector('#impGo');b.disabled=true;const msg=bg.querySelector('#impMsg');let i=0;
    try{for(const W of diff){await writeWeek(W.y,W.w,W.m,W.n,W.tag,W.f);i++;msg.textContent=`Sparar ${i} av ${diff.length}…`;}
      if(hm){mergeExtras(hm);home=hm;invIdx=null;for(const p of ['inv','soon','fest','shop','rate','rec','extra','hid','hol','hcat','lists','tk','tg','ai','fb','wfb'])saveHome(p,true);rateMap=null;}
      let lost=0;
      if(data.bilder&&db)for(const [id,d] of Object.entries(data.bilder))if(/^[\w-]{4,40}$/.test(id)&&typeof d==='string'&&d.startsWith('data:image/')){try{await db.doc('bilder/'+id).set({data:d,at:new Date().toISOString()});imgCache.set(id,d);}catch(e){lost++;}}
      if(data.settings&&typeof data.settings==='object'){for(const k of BK_KEYS){const v=data.settings[k];if(typeof v==='string'){try{localStorage.setItem(k,v);}catch(e){}}}try{themePref=localStorage.getItem('matsedel-tema')||'auto';variantPref=JSON.parse(localStorage.getItem('matsedel-varianter')||'{}')||{};homeOn=localStorage.getItem('matsedel-hemma')!=='0';viewMode=localStorage.getItem('matsedel-vy')||viewMode;}catch(e){}applyTheme();}
      try{localStorage.setItem('matsedel-bk-ts',new Date().toISOString());}catch(e){}updateBkDot();
      bg.remove();toast(lost?`Backupen är importerad, men ${lost} bilder fick inte plats`:'Backupen är importerad');render();}
    catch(e){msg.textContent=errMsg(e)+` (${i} av ${diff.length} sparade)`;b.disabled=false;}};
}


let qeBusy=false;
document.addEventListener('click',e=>{const t=e.target.closest('[data-hgo]');if(!t)return;let ic=t.dataset.hgo;if(/långfredag|skärtorsdag/i.test(t.textContent))ic='🐣';else if(/advent|lucia|trettondedag|uppesittar/i.test(t.textContent))ic='🎄';const c=holCatList().find(c=>c.L[0].ic===ic&&!c.L[0].bd);if(!c)return;e.stopImmediatePropagation();e.preventDefault();holGoDay(c.L,t.dataset.hiso||festIso(t),t.textContent);},true);
