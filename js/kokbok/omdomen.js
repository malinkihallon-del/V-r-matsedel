/* Kokboken: gemensamt lager för omdömen (betyg och kommentarer)
   Grunden är ett omdöme per person och tillfälle i home.fb: {u, y, w, d, k, t, r, c, img, at}.
   r sparas som 0–3 (3 = favorit, 2 = bra, 1 = inte igen) och visas som 'fav' / 'ok' / 'no'.
   Äldre betyg för hela rätten ligger kvar i home.rate (rateOf/kidOf) och räknas som "äldre betyg" utan person. */
const OM_R={1:'no',2:'ok',3:'fav'},OM_N={no:1,ok:2,fav:3};
const omRName=r=>OM_R[r]||(OM_N[r]?r:'');
// är omdömet mitt? Utan vald person på enheten gäller id:t "me"
const omMine=u=>meId?fbMine(u):u==='me';
// ett omdöme på en rad som visas: {id, u, who, y, w, d, t, k, r, c, img, at, mine}
function omRow(f){return {id:f.id,n:!!f.n,v:f.v||'',u:f.u,who:fbWho(f.u),y:f.y,w:f.w,d:f.d,t:f.t,k:f.k,r:OM_R[f.r]||'',c:f.c||'',p:f.p||'',pn:f.pn||'',img:f.img||[],at:f.at||'',mine:omMine(f.u)};}
// sorteringsnyckel: datumet för middagen, eller när omdömet sparades om det saknar datum
const omTs=o=>(o.y?addDays(isoMonday(o.y,o.w),o.d).toISOString().slice(0,10):o.at.slice(0,10))+o.at;
// alla omdömen om rätten, nyast först (med "till nästa gång"-anteckningar, märkta n)
function omOf(k){const KS=aliasFrom(k);return (home.fb||[]).filter(f=>KS.includes(f.k)&&(f.r||f.c||(f.img||[]).length)).map(omRow).sort((a,b)=>omTs(b).localeCompare(omTs(a)));}
// sammanfattning för rätten: senaste betyget per person ({malin:'fav', lee:'ok'}), äldre betyg för hela rätten och barnens
function omSummary(k){const L=omOf(k);const by={};for(const o of L)if(o.r&&!by[o.who])by[o.who]=o.r;
  return {by,old:rateVal(k,'').r,kid:kidOf(k)==='yum',n:L.length};}
// mitt omdöme om en viss middag (samma dag och rätt), eller null
function omMineAt(y,w,d,k,t){return (home.fb||[]).find(f=>!f.n&&!f.v&&omMine(f.u)&&f.y===y&&f.w===w&&f.d===d&&(f.k===k||f.t===t))||null;}
// sparar mitt omdöme om en middag. patch kan ha r (0–3), c och img. Tomt omdöme tas bort.
function omSave(y,w,d,k,t,patch){let f=omMineAt(y,w,d,k,t);
  if(!f){f={id:uid(),u:meId||'me',y,w,d,t:String(t).slice(0,100),k,r:0,c:''};(home.fb=home.fb||[]).push(f);}
  Object.assign(f,patch,{at:new Date().toISOString()});
  if(!f.r&&!f.c&&!(f.img||[]).length){home.fb=home.fb.filter(z=>z!==f);f=null;}
  if('r' in patch)omRollup(k,t,y);
  saveHome('fb',true);return f;}
// rättens (eller varianten) betyg räknas fram ur personernas senaste betyg: en favorit eller ett bra räcker,
// "inte igen" gäller först när alla som betygsatt sagt det. Betyg utan datum hör till hela rätten, annars till varianten (middagens namn).
function omCombine(by){const R=Object.values(by);if(!R.length)return '';return R.includes('fav')?'fav':R.includes('ok')?'ok':R.every(r=>r==='no')?'no':'';}
function omRollup(k,t,y){const vk=y?vkOf(t):'',by={};
  for(const o of omOf(k)){if(!o.r||o.n||o.v||(o.y?vkOf(o.t):'')!==vk||by[o.who])continue;by[o.who]=o.r;}
  const r=omCombine(by);if(r!==rateVal(k,vk).r)rateWrite(k,t,vk,{r});}
// ----- omdömesblocket (visas i dagrutan, och snart fler ställen) -----
const omName=o=>o.n?'Till nästa gång':o.mine?'Du':fbNm(o.u);
function omRowHTML(o,edit){const dt=o.y?addDays(isoMonday(o.y,o.w),o.d):o.at?new Date(o.at):null;
  return `<div class="om-row"><span class="om-pill${o.r?' r-'+o.r:''}">${o.r?RATE[o.r][0]+' ':''}${esc(omName(o))}</span>${o.c?`<span class="om-q">”${esc(o.c)}”</span>`:''}${o.v?`<small class="om-v">${esc(o.t)}</small>`:''}${o.p?`<small class="om-v">del av ${esc(o.pn||'måltiden')}</small>`:''}${dt?`<small>${dt.getUTCDate()} ${MONS[dt.getUTCMonth()]}${dt.getUTCFullYear()!==today.getFullYear()?' '+dt.getUTCFullYear():''}</small>`:''}${edit&&o.mine&&canWrite?`<button type="button" class="om-ed" data-omed="${esc(o.id)}" aria-label="Ändra omdömet">✎</button>`:''}</div>`;}
// mine = mitt omdöme för just den här dagen (redigeras direkt i fältet och visas därför inte i listan)
function omBlockHTML(y,w,d,k,t,mine,x){
  const here=o=>o.y===y&&o.w===w&&o.d===d;const all=omOf(k).filter(o=>!(mine&&o.id===mine.id));
  const L=[...all.filter(here),...all.filter(o=>!here(o))].slice(0,4);
  return `<div class="om-blk">${L.length?`<div class="om-list">${L.map(o=>omRowHTML(o)).join('')}</div>`:(canWrite?'':'<p class="dsh-no">Inga kommentarer än</p>')}${canWrite?`<div class="rbox">${myRateHTML({y,w,d,k,t})}${kidBtns(k,t)}</div>${mine&&mine.c?`<textarea class="dsh-c" maxlength="500" rows="2" aria-label="Din kommentar">${esc(mine.c)}</textarea>`:'<button type="button" class="dsh-cadd">+ Lägg till kommentar</button>'}${omImgHTML(y,w,d,k,t,mine)}${x?ompHTML(y,w,d,k,famOf(t).name||t,x):''}`:''}</div>`;}
// ----- rättssidan: sammanfattning, mitt omdöme om rätten och historik med alla personers omdömen -----
const omFilt={};
const omWhoName=w=>(typeof VEM!=='undefined'&&VEM[w])||w;
function omSumHTML(g){const s=omSummary(g.key);const P=Object.entries(s.by).map(([w,r])=>`<span class="om-pill r-${r}">${RATE[r][0]} ${esc(omWhoName(w))}</span>`);
  if(s.old)P.push(`<span class="om-pill r-${s.old}">${RATE[s.old][0]} Äldre betyg</span>`);if(s.kid)P.push('<span class="om-pill">😋 Barnen gillar</span>');
  return P.length?`<div class="om-sum">${P.join('')}</div>`:'';}
// mitt omdöme om rätten som helhet sparas utan datum (y, w, d = 0)
function omDishHTML(g){if(!canWrite)return '';const mine=omMineAt(0,0,0,g.key,g.t),cur=mine?OM_R[mine.r]||'':'';
  return `<div class="om-blk om-mine" data-omd="${esc(g.key)}" data-omt="${esc(g.t)}"><small class="k">Ditt omdöme om rätten</small><div class="rseg">${['no','ok','fav'].map(r=>`<button type="button" class="rs r-${r}${cur===r?' on':''}" data-omdr="${r}" aria-pressed="${cur===r}">${RATE[r][0]}<span>${RATE[r][1]}</span></button>`).join('')}</div><div class="rbox">${kidBtns(g.key,g.t)}</div><textarea class="dsh-c" data-omdc maxlength="500" rows="2" aria-label="Din kommentar om rätten" placeholder="Kommentar om rätten …">${esc(mine&&mine.c||'')}</textarea></div>`;}
function omHistHTML(g){const L=omOf(g.key);if(!L.length)return '';const who=[...new Set(L.map(o=>o.who))],F=who.includes(omFilt[g.key])?omFilt[g.key]:'';
  const V=F?L.filter(o=>o.who===F):L;
  return `<div class="om-hist" data-omk="${esc(g.key)}">${who.length>1?`<div class="om-tabs">${['',...who].map(w=>`<button type="button" class="om-tab${F===w?' on':''}" data-omf="${esc(w)}">${w?esc(omWhoName(w)):'Alla'}</button>`).join('')}</div>`:''}<div class="om-list">${V.slice(0,8).map(o=>omRowHTML(o,true)).join('')}</div>${V.length>8?`<details class="om-more"><summary>Visa alla ${V.length}</summary><div class="om-list">${V.slice(8).map(o=>omRowHTML(o,true)).join('')}</div></details>`:''}</div>`;}
function omCardHTML(g){const a=omSumHTML(g),b=omDishHTML(g),c=omHistHTML(g),e=omPartsHTML(g);if(!a&&!b&&!c&&!e)return '';return `<div class="card om-card"><div class="rt-h">Omdömen</div>${a}${b}${c}${e}</div>`;}
// ändra eller ta bort ett eget omdöme
function omEdit(id,after){const f=(home.fb||[]).find(z=>z.id===id);if(!f||!canWrite)return;let r=OM_R[f.r]||'';
  const bg=sheetModal(`<h2>Ändra omdömet</h2><div class="small muted" style="margin:-6px 0 10px">${esc(f.t)}</div><div class="om-blk"><div class="rseg">${['no','ok','fav'].map(x=>`<button type="button" class="rs r-${x}${r===x?' on':''}" data-oer="${x}">${RATE[x][0]}<span>${RATE[x][1]}</span></button>`).join('')}</div></div><textarea id="omEc" rows="3" maxlength="500" style="width:100%;box-sizing:border-box;margin-top:10px">${esc(f.c||'')}</textarea><button type="button" class="btn primary" id="omEok" style="width:100%;margin-top:10px;justify-content:center">Spara</button><button type="button" class="sun-later" id="omEdel">Ta bort omdömet</button>`,'Ändra omdömet');
  bg.querySelectorAll('[data-oer]').forEach(b=>b.onclick=()=>{r=r===b.dataset.oer?'':b.dataset.oer;bg.querySelectorAll('[data-oer]').forEach(z=>z.classList.toggle('on',z.dataset.oer===r));});
  const done=()=>{saveHome('fb',true);bg.remove();after();};
  bg.querySelector('#omEok').onclick=()=>{f.r=OM_N[r]||0;f.c=bg.querySelector('#omEc').value.trim().slice(0,500);f.at=new Date().toISOString();
    if(!f.r&&!f.c&&!(f.img||[]).length)home.fb=home.fb.filter(z=>z!==f);omRollup(f.k,f.t,f.y);done();};
  bg.querySelector('#omEdel').onclick=()=>{home.fb=home.fb.filter(z=>z!==f);omRollup(f.k,f.t,f.y);done();};}
document.addEventListener('click',e=>{
  const rb=e.target.closest('[data-omdr]');if(rb&&canWrite){e.preventDefault();const g=rb.closest('[data-omd]'),k=g.dataset.omd,t=g.dataset.omt,on=!rb.classList.contains('on'),r=on?rb.dataset.omdr:'';
    omSave(0,0,0,k,t,{r:OM_N[r]||0});rerenderNow();provaRated(k,r,t);return;}
  const fb=e.target.closest('[data-omf]');if(fb){omFilt[fb.closest('[data-omk]').dataset.omk]=fb.dataset.omf;rerenderNow();return;}
  const ed=e.target.closest('[data-omed]');if(ed){e.preventDefault();omEdit(ed.dataset.omed,rerenderNow);}});
document.addEventListener('change',e=>{const ta=e.target.closest&&e.target.closest('[data-omdc]');if(!ta||!canWrite)return;const g=ta.closest('[data-omd]');omSave(0,0,0,g.dataset.omd,g.dataset.omt,{c:ta.value.trim().slice(0,500)});toast('Kommentaren är sparad');rerenderNow();});

// ----- delar av en måltid: bild och kommentar per del (t.ex. Yorkshire puddings i en Roast dinner) -----
// Delarna hämtas ur middagens namn och tillbehör, plus de du lagt till själv. En del med eget recept sparas på receptet
// (k = receptets nyckel), annars på dagen (k = 'del:…'). p/pn pekar tillbaka på måltiden. Inget betyg, bara bild och kommentar.
const OMP={};let ompN=0;
const omSlug=s=>String(s).toLowerCase().replace(/[^a-zåäö0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,40);
// recept med samma namn, även i pluralform (Yorkshire puddings → Yorkshire pudding)
const omPartRec=s=>{const st=v=>v.replace(/(es|s)$/,''),n=st(compNorm(s));return recFind(s)||(n.length>=4?compCands().find(c=>st(c.n)===n):null)||null;};
function omPartsOf(x,pk,pn){const out=[],seen=new Set(),pl=String(pn||'').toLowerCase();
  for(const s of compSegs(x)){const rc=omPartRec(s),key=rc?rc.rec.k:'';if(key&&key===pk)continue;
    const nm=rc?(rc.rec.t||s):s.charAt(0).toUpperCase()+s.slice(1),id=key||'del:'+pk+':'+omSlug(nm);
    if(seen.has(id)||nm.toLowerCase()===pl)continue;seen.add(id);out.push({k:id,t:nm,rec:!!key});}
  return out;}
const omPartMine=(y,w,d,k,pk)=>(home.fb||[]).find(f=>f.p===pk&&f.k===k&&f.y===y&&f.w===w&&f.d===d&&omMine(f.u))||null;
function omPartsAll(c){const L=omPartsOf(c.x,c.pk,c.pn),seen=new Set(L.map(p=>p.k));
  for(const f of home.fb||[])if(f.p===c.pk&&f.y===c.y&&f.w===c.w&&f.d===c.d&&!seen.has(f.k)){seen.add(f.k);L.push({k:f.k,t:f.t,rec:!f.k.startsWith('del:')});}
  return L;}
function omPartSave(c,P,patch){let f=omPartMine(c.y,c.w,c.d,P.k,c.pk);
  if(!f){f={id:uid(),u:meId||'me',y:c.y,w:c.w,d:c.d,t:String(P.t).slice(0,100),k:P.k,p:c.pk,pn:String(c.pn).slice(0,100),r:0,c:''};(home.fb=home.fb||[]).push(f);}
  Object.assign(f,patch,{at:new Date().toISOString()});
  if(!f.c&&!(f.img||[]).length)home.fb=home.fb.filter(z=>z!==f);
  saveHome('fb',true);}
function ompBox(N){const c=OMP[N],P=omPartsAll(c);c.P=P;let n=0;
  const rows=P.map((p,i)=>{const f=omPartMine(c.y,c.w,c.d,p.k,c.pk),im=f&&(f.img||[])[0],has=f&&(f.c||im);if(has)n++;
    return `<button type="button" class="omp-r" data-ompi="${i}">${im?imgTag(im,'omp-i'):'<span class="omp-i omp-0"></span>'}<span class="omp-t"><b>${esc(p.t)}</b>${f&&f.c?`<em class="omp-c">”${esc(f.c)}”</em>`:''}</span><small>${has?'✓ '+[im?'bild':'',f.c?'kommentar':''].filter(Boolean).join(' och '):'Lägg till'}</small></button>`;}).join('');
  return `<details class="omp" data-omp="${N}"${n?' open':''}><summary>Delar i rätten${P.length?' · '+P.length:''}</summary>${rows}<button type="button" class="omp-add" data-ompadd>+ Lägg till del</button></details>`;}
function ompHTML(y,w,d,pk,pn,x){OMP[++ompN]={y,w,d,pk,pn,x};return ompBox(ompN);}
function ompRefresh(N){const old=document.querySelector(`[data-omp="${N}"]`);if(!old)return;const t=document.createElement('div');t.innerHTML=ompBox(N);const nw=t.firstElementChild;if(old.open)nw.open=true;old.replaceWith(nw);}
function ompSheet(N,P){const c=OMP[N],f=omPartMine(c.y,c.w,c.d,P.k,c.pk),old=(f&&f.img||[])[0]||'';let img=old;const dt=addDays(isoMonday(c.y,c.w),c.d);
  const bg=sheet(`<h2>${esc(P.t)}</h2><p class="hint" style="margin-top:0">Del av ${esc(c.pn)} · ${dt.getUTCDate()} ${MONS[dt.getUTCMonth()]}${P.rec?' · sparas också på receptet':''}</p><div class="omp-ph">${img?imgTag(img,'omp-big'):''}</div><button type="button" class="fbe-cam" id="ompCam">${img?'Byt bild':'Ladda upp bild'}</button><textarea id="ompC" rows="3" maxlength="500" style="width:100%;box-sizing:border-box;margin-top:10px" aria-label="Kommentar om ${esc(P.t)}" placeholder="Kommentar om ${esc(P.t.toLowerCase())} …">${esc(f&&f.c||'')}</textarea><button type="button" class="btn primary" id="ompOk" style="width:100%;margin-top:10px;justify-content:center">Spara</button>${f?'<button type="button" class="sun-later" id="ompDel">Ta bort bild och kommentar</button>':''}`,P.t,true);
  const dropImg=id=>{if(id&&db)db.doc('bilder/'+id).delete().catch(()=>{});};
  const done=m=>{bg.remove();ompRefresh(N);toast(m);};
  bg.querySelector('#ompCam').onclick=()=>fbPhoto(id=>{img=id;bg.querySelector('.omp-ph').innerHTML=imgTag(id,'omp-big');bg.querySelector('#ompCam').textContent='Byt bild';});
  bg.querySelector('#ompOk').onclick=()=>{omPartSave(c,P,{c:bg.querySelector('#ompC').value.trim().slice(0,500),img:img?[img]:[]});if(old&&old!==img)dropImg(old);done('Sparat');};
  const dl=bg.querySelector('#ompDel');if(dl)dl.onclick=()=>{omPartSave(c,P,{c:'',img:[]});dropImg(old);done('Borttaget');};}
function ompAdd(N){const c=OMP[N];
  const bg=sheet('<h2>Lägg till del</h2><p class="hint" style="margin-top:0">T.ex. Brysselkål. Finns ett recept med samma namn kopplas delen till det.</p><input id="ompN" maxlength="60" style="width:100%;box-sizing:border-box" placeholder="Namn på delen" aria-label="Namn på delen"><button type="button" class="btn primary" id="ompGo" style="width:100%;margin-top:10px;justify-content:center">Lägg till</button>','Lägg till del',true);
  const inp=bg.querySelector('#ompN'),go=()=>{const nm=inp.value.trim();if(!nm)return;const rc=omPartRec(nm);
    const P=rc?{k:rc.rec.k,t:rc.rec.t||nm,rec:true}:{k:'del:'+c.pk+':'+omSlug(nm),t:nm.charAt(0).toUpperCase()+nm.slice(1),rec:false};bg.remove();ompSheet(N,P);};
  bg.querySelector('#ompGo').onclick=go;inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();go();}};setTimeout(()=>inp.focus(),50);}
// på rättens sida: delarna från de dagar rätten serverats
function omPartsHTML(g){const KS=aliasFrom(g.key);const L=(home.fb||[]).filter(f=>f.p&&KS.includes(f.p)&&(f.c||(f.img||[]).length));if(!L.length)return '';
  const by=new Map();for(const f of L){const id=f.y+'-'+f.w+'-'+f.d;if(!by.has(id))by.set(id,[]);by.get(id).push(f);}
  const days=[...by.values()].sort((a,b)=>omTs(b[0]).localeCompare(omTs(a[0]))).slice(0,6);
  return `<div class="omp-hist"><small class="k">Delar</small>${days.map(D=>{const dt=addDays(isoMonday(D[0].y,D[0].w),D[0].d);
    return `<div class="omp-day"><small>${dt.getUTCDate()} ${MONS[dt.getUTCMonth()]}${dt.getUTCFullYear()!==today.getFullYear()?' '+dt.getUTCFullYear():''}</small>${D.map(f=>{const im=(f.img||[])[0];
      return `<div class="omp-hr">${im?`<button type="button" class="omp-th" data-fbp="${esc(f.id)}" aria-label="Visa bilden">${imgTag(im,'omp-i')}</button>`:'<span class="omp-i omp-0"></span>'}<div><b>${esc(f.t)}</b>${f.c?`<div class="om-q">”${esc(f.c)}” <small>${esc(omName({mine:omMine(f.u),u:f.u}))}</small></div>`:''}</div></div>`;}).join('')}</div>`;}).join('')}</div>`;}
document.addEventListener('click',e=>{
  const r=e.target.closest('[data-ompi]');if(r){e.preventDefault();const N=r.closest('[data-omp]').dataset.omp,c=OMP[N],P=c&&c.P[+r.dataset.ompi];if(P)ompSheet(N,P);return;}
  const a=e.target.closest('[data-ompadd]');if(a){e.preventDefault();ompAdd(a.closest('[data-omp]').dataset.omp);}});
// bild på dagens middag i efterhand (från dagrutan): visas som liten bild som går att byta eller ta bort
function omImgHTML(y,w,d,k,t,mine){const im=mine&&(mine.img||[])[0],a=`data-dimg data-y="${y}" data-w="${w}" data-d="${d}" data-k="${esc(k)}" data-t="${esc(t)}"`;
  return im?`<div class="om-img"><button type="button" class="omp-th" data-fbp="${esc(mine.id)}" aria-label="Visa bilden">${imgTag(im,'omp-i')}</button><button type="button" class="om-imgb" ${a}>Byt bild</button><button type="button" class="om-imgb" data-dimgx ${a.replace('data-dimg ','')}>Ta bort bilden</button></div>`:`<button type="button" class="om-imgadd" ${a}>+ Lägg till bild</button>`;}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-dimg],[data-dimgx]');if(!b||!canWrite)return;e.preventDefault();e.stopPropagation();
  const y=+b.dataset.y,w=+b.dataset.w,d=+b.dataset.d,k=b.dataset.k,t=b.dataset.t,f0=omMineAt(y,w,d,k,t),old=(f0&&f0.img||[])[0];
  const refresh=()=>{const sh=b.closest('.dsh-r');if(!sh)return;const t0=document.createElement('div');t0.innerHTML=omImgHTML(y,w,d,k,t,omMineAt(y,w,d,k,t));const old0=b.closest('.om-img')||b;old0.replaceWith(t0.firstElementChild);};
  const drop=id=>{if(id&&db)db.doc('bilder/'+id).delete().catch(()=>{});};
  if(b.hasAttribute('data-dimgx')){omSave(y,w,d,k,t,{img:[]});drop(old);refresh();toast('Bilden är borttagen');return;}
  fbPhoto(id=>{omSave(y,w,d,k,t,{img:[id]});if(old)drop(old);refresh();toast('Bilden är sparad');});},true);
