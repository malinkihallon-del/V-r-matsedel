/* Kokboken: gemensamt lager för omdömen (betyg och kommentarer)
   Grunden är ett omdöme per person och tillfälle i home.fb: {u, y, w, d, k, t, r, c, img, at}.
   r sparas som 0–3 (3 = favorit, 2 = bra, 1 = inte igen) och visas som 'fav' / 'ok' / 'no'.
   Äldre betyg för hela rätten ligger kvar i home.rate (rateOf/kidOf) och räknas som "äldre betyg" utan person. */
const OM_R={1:'no',2:'ok',3:'fav'},OM_N={no:1,ok:2,fav:3};
const omRName=r=>OM_R[r]||(OM_N[r]?r:'');
// är omdömet mitt? Utan vald person på enheten gäller id:t "me"
const omMine=u=>meId?fbMine(u):u==='me';
// ett omdöme på en rad som visas: {id, u, who, y, w, d, t, k, r, c, img, at, mine}
function omRow(f){return {id:f.id,u:f.u,who:fbWho(f.u),y:f.y,w:f.w,d:f.d,t:f.t,k:f.k,r:OM_R[f.r]||'',c:f.c||'',img:f.img||[],at:f.at||'',mine:omMine(f.u)};}
const omTs=o=>o.y?String(o.y*1000+o.w*10+o.d).padStart(8,'0')+o.at:'0'+o.at;
// alla omdömen om rätten, nyast först ("till nästa gång"-anteckningar räknas inte hit)
function omOf(k){const KS=aliasFrom(k);return (home.fb||[]).filter(f=>KS.includes(f.k)&&!f.n&&(f.r||f.c||(f.img||[]).length)).map(omRow).sort((a,b)=>omTs(b).localeCompare(omTs(a)));}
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
