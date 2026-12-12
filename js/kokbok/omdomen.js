/* Kokboken: gemensamt lager för omdömen (betyg och kommentarer)
   Grunden är ett omdöme per person och tillfälle i home.fb: {u, y, w, d, k, t, r, c, img, at}.
   r sparas som 0–3 (3 = favorit, 2 = bra, 1 = inte igen) och visas som 'fav' / 'ok' / 'no'.
   Äldre betyg för hela rätten ligger kvar i home.rate (rateOf/kidOf) och räknas som "äldre betyg" utan person. */
const OM_R={1:'no',2:'ok',3:'fav'},OM_N={no:1,ok:2,fav:3};
const omRName=r=>OM_R[r]||(OM_N[r]?r:'');
// är omdömet mitt? Utan vald person på enheten gäller id:t "me"
const omMine=u=>meId?fbMine(u):u==='me';
// ett omdöme på en rad som visas: {id, u, who, y, w, d, t, k, r, c, img, at, mine}
function omRow(f){return {id:f.id,n:!!f.n,u:f.u,who:fbWho(f.u),y:f.y,w:f.w,d:f.d,t:f.t,k:f.k,r:OM_R[f.r]||'',c:f.c||'',img:f.img||[],at:f.at||'',mine:omMine(f.u)};}
const omTs=o=>o.y?String(o.y*1000+o.w*10+o.d).padStart(8,'0')+o.at:'0'+o.at;
// alla omdömen om rätten, nyast först (med "till nästa gång"-anteckningar, märkta n)
function omOf(k){const KS=aliasFrom(k);return (home.fb||[]).filter(f=>KS.includes(f.k)&&(f.r||f.c||(f.img||[]).length)).map(omRow).sort((a,b)=>omTs(b).localeCompare(omTs(a)));}
// sammanfattning för rätten: senaste betyget per person ({malin:'fav', lee:'ok'}), äldre betyg för hela rätten och barnens
function omSummary(k){const L=omOf(k);const by={};for(const o of L)if(o.r&&!by[o.who])by[o.who]=o.r;
  return {by,old:rateVal(k,'').r,kid:kidOf(k)==='yum',n:L.length};}
// mitt omdöme om en viss middag (samma dag och rätt), eller null
function omMineAt(y,w,d,k,t){return (home.fb||[]).find(f=>!f.n&&omMine(f.u)&&f.y===y&&f.w===w&&f.d===d&&(f.k===k||f.t===t))||null;}
// sparar mitt omdöme om en middag. patch kan ha r (0–3), c och img. Tomt omdöme tas bort.
function omSave(y,w,d,k,t,patch){let f=omMineAt(y,w,d,k,t);
  if(!f){f={id:uid(),u:meId||'me',y,w,d,t:String(t).slice(0,100),k,r:0,c:''};(home.fb=home.fb||[]).push(f);}
  Object.assign(f,patch,{at:new Date().toISOString()});
  if(!f.r&&!f.c&&!(f.img||[]).length){home.fb=home.fb.filter(z=>z!==f);f=null;}
  saveHome('fb',true);return f;}
// ----- omdömesblocket (visas i dagrutan, och snart fler ställen) -----
const omName=o=>o.n?'Till nästa gång':o.mine?'Du':fbNm(o.u);
function omRowHTML(o){const dt=o.y?addDays(isoMonday(o.y,o.w),o.d):o.at?new Date(o.at):null;
  return `<div class="om-row"><span class="om-pill${o.r?' r-'+o.r:''}">${o.r?RATE[o.r][0]+' ':''}${esc(omName(o))}</span>${o.c?`<span class="om-q">”${esc(o.c)}”</span>`:''}${dt?`<small>${dt.getUTCDate()} ${MONS[dt.getUTCMonth()]}</small>`:''}</div>`;}
// mine = mitt omdöme för just den här dagen (redigeras direkt i fältet och visas därför inte i listan)
function omBlockHTML(y,w,d,k,t,mine){
  const here=o=>o.y===y&&o.w===w&&o.d===d;const all=omOf(k).filter(o=>!(mine&&o.id===mine.id));
  const L=[...all.filter(here),...all.filter(o=>!here(o))].slice(0,4);
  return `<div class="om-blk">${L.length?`<div class="om-list">${L.map(omRowHTML).join('')}</div>`:(canWrite?'':'<p class="dsh-no">Inga kommentarer än</p>')}${canWrite?`<div class="rbox">${myRateHTML({y,w,d,k,t})}${kidBtns(k,t)}</div>${mine&&mine.c?`<textarea class="dsh-c" maxlength="500" rows="2" aria-label="Din kommentar">${esc(mine.c)}</textarea>`:'<button type="button" class="dsh-cadd">+ Lägg till kommentar</button>'}`:''}</div>`;}
