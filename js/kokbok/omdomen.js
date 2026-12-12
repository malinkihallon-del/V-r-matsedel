/* Kokboken: gemensamt lager för omdömen (betyg och kommentarer)
   Grunden är ett omdöme per person och tillfälle i home.fb: {u, y, w, d, k, t, r, c, img, at}.
   r sparas som 0–3 (3 = favorit, 2 = bra, 1 = inte igen) och visas som 'fav' / 'ok' / 'no'.
   Äldre betyg för hela rätten ligger kvar i home.rate (rateOf/kidOf) och räknas som "äldre betyg" utan person. */
const OM_R={1:'no',2:'ok',3:'fav'},OM_N={no:1,ok:2,fav:3};
const omRName=r=>OM_R[r]||(OM_N[r]?r:'');
// är omdömet mitt? Utan vald person på enheten gäller id:t "me"
const omMine=u=>meId?fbMine(u):u==='me';
// ett omdöme på en rad som visas: {id, u, who, y, w, d, t, k, r, c, img, at, mine}
function omRow(f){return {id:f.id,n:!!f.n,v:f.v||'',u:f.u,who:fbWho(f.u),y:f.y,w:f.w,d:f.d,t:f.t,k:f.k,r:OM_R[f.r]||'',c:f.c||'',img:f.img||[],at:f.at||'',mine:omMine(f.u)};}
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
  return `<div class="om-row"><span class="om-pill${o.r?' r-'+o.r:''}">${o.r?RATE[o.r][0]+' ':''}${esc(omName(o))}</span>${o.c?`<span class="om-q">”${esc(o.c)}”</span>`:''}${o.v?`<small class="om-v">${esc(o.t)}</small>`:''}${dt?`<small>${dt.getUTCDate()} ${MONS[dt.getUTCMonth()]}${dt.getUTCFullYear()!==today.getFullYear()?' '+dt.getUTCFullYear():''}</small>`:''}${edit&&o.mine&&canWrite?`<button type="button" class="om-ed" data-omed="${esc(o.id)}" aria-label="Ändra omdömet">✎</button>`:''}</div>`;}
// mine = mitt omdöme för just den här dagen (redigeras direkt i fältet och visas därför inte i listan)
function omBlockHTML(y,w,d,k,t,mine){
  const here=o=>o.y===y&&o.w===w&&o.d===d;const all=omOf(k).filter(o=>!(mine&&o.id===mine.id));
  const L=[...all.filter(here),...all.filter(o=>!here(o))].slice(0,4);
  return `<div class="om-blk">${L.length?`<div class="om-list">${L.map(o=>omRowHTML(o)).join('')}</div>`:(canWrite?'':'<p class="dsh-no">Inga kommentarer än</p>')}${canWrite?`<div class="rbox">${myRateHTML({y,w,d,k,t})}${kidBtns(k,t)}</div>${mine&&mine.c?`<textarea class="dsh-c" maxlength="500" rows="2" aria-label="Din kommentar">${esc(mine.c)}</textarea>`:'<button type="button" class="dsh-cadd">+ Lägg till kommentar</button>'}`:''}</div>`;}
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
function omCardHTML(g){const a=omSumHTML(g),b=omDishHTML(g),c=omHistHTML(g);if(!a&&!b&&!c)return '';return `<div class="card om-card"><div class="rt-h">Omdömen</div>${a}${b}${c}</div>`;}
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
    omSave(0,0,0,k,t,{r:OM_N[r]||0});rerenderNow();return;}
  const fb=e.target.closest('[data-omf]');if(fb){omFilt[fb.closest('[data-omk]').dataset.omk]=fb.dataset.omf;rerenderNow();return;}
  const ed=e.target.closest('[data-omed]');if(ed){e.preventDefault();omEdit(ed.dataset.omed,rerenderNow);}});
document.addEventListener('change',e=>{const ta=e.target.closest&&e.target.closest('[data-omdc]');if(!ta||!canWrite)return;const g=ta.closest('[data-omd]');omSave(0,0,0,g.dataset.omd,g.dataset.omt,{c:ta.value.trim().slice(0,500)});toast('Kommentaren är sparad');rerenderNow();});
