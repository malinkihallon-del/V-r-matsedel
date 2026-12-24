/* Kokboken: receptlistan */
function recItems(){const am=allMeals();if(rkCache&&rkCache.am===am&&rkCache.v===rkVer)return rkCache.items;const items=recItems0();rkCache={am,v:rkVer,items};return items;}
function isDone(x){const cur=NOW.y*100+NOW.w,xw=x.y*100+x.w,td=(today.getDay()+6)%7;if(xw>cur)return false;if(xw===cur){if(x.d>td)return false;if(x.d===td&&new Date().getHours()<16)return false;}return true;}
function lastDone(g){let b=null;for(const x of g.all){if(!isDone(x))continue;const v=(x.y*1000+x.w*10+x.d)*1000+(x.ix||0)*10;if(!b||v>b.v)b={y:x.y,w:x.w,d:x.d,v};}return b;}
function sideLastMap(){const am=allMeals();const ck=rkVer+'|'+((home.tg||[]).length)+'|'+((home.rec||[]).length)+'|'+((home.dm||[]).length);if(sideLastMap.c&&sideLastMap.c.am===am&&sideLastMap.c.ck===ck)return sideLastMap.c.m;const m=new Map(),tm=new Map();for(const x of am){if(!isDone(x))continue;const ex=[x.t,...(x.tb||[]),...(x.sa||[]),...(x.gr||[])].filter(z=>typeof z==='string'&&z.trim());for(const [j,t] of ex.entries()){const k=famOf(t).key;const v=(x.y*1000+x.w*10+x.d)*1000+((x.s==='m'?500:0)+Math.min(49,x.ix||0)*10+Math.min(9,j));const b=m.get(k);if(!b||v>b.v)m.set(k,{y:x.y,w:x.w,d:x.d,v});const nn=' '+String(t).toLowerCase().replace(/[^a-zåäöéè0-9 ]+/g,' ').replace(/\s+/g,' ').trim()+' ';const tb2=tm.get(nn);if(!tb2||v>tb2.v)tm.set(nn,{y:x.y,w:x.w,d:x.d,v});}}m.tm=tm;sideLastMap.c={am,m,ck};return m;}
function bestLast(a,b){return !a?(b||null):(!b?a:(b.v>a.v?b:a));}
function recItems0(){const groups=mGroups();const gm=new Map(groups.map(g=>[g.key,g]));const seen=new Set();const out=[];
  const mkRec=(key,t,rec)=>{const g=gm.get(key);const kid=kidOf(key)==='yum'||kidLiked(key);const rate=rateOf(key);
    const has=!!(rec&&(rec.ing||rec.steps||rec.link||rec.book||rec.note));
    out.push({kind:'rec',key,t,rec,meal:(rec&&rec.meal)||'middag',meals:mealsOf(rec).length?mealsOf(rec):['middag'],rvx:[...new Set(recsOf(key).flatMap(rvsOf))],c:(rec&&rec.rv)||(g?g.c:catFor(t))||'',cs:(()=>{const l=[...new Set(recsOf(key).flatMap(rvsOf))];return l.length?l:[(g?g.c:catFor(t))||''];})(),kok:(rec&&rec.kok)||KOK_MAP[guessKok(t)]||'',egen:(rec&&rec.egen)||[],rate,kid,has,n:g?g.n:0,last:(()=>{let L=null;const sm=sideLastMap();for(const k of aliasFrom(key))L=bestLast(L,sm.get(k));{const nt=' '+String(t).toLowerCase().replace(/[^a-zåäöéè0-9 ]+/g,' ').replace(/\s+/g,' ').trim()+' ';if(nt.length>=7&&sm.tm)for(const [n,bb] of sm.tm){if(n===nt||(nt.length>=11&&n.startsWith(nt)))L=bestLast(L,bb);}}return L;})(),ico:rec&&rec.ico,go:slug(key),
      txt:[t,rec&&rec.ing,rec&&rec.note,rec&&rec.kok,(rec&&rec.egen||[]).map(id=>(RF_EGEN.find(z=>z[0]===id)||[0,''])[1]).join(' '),(mealsOf(rec).length?mealsOf(rec):['middag']).map(rfMealName).join(' ')].join(' ').toLowerCase()});};
  // oprövade recept (Prova) är egna kort längst ner och tar aldrig över rätten de hör till: Meatball subs döljer inte Köttbullar
  const recT=k=>recsOf(k).find(x=>!x.untested)||null;
  for(const r of home.rec){if(r.untested||!(r.ing||r.steps||r.link||r.book||r.note||r.own)||seen.has(r.k))continue;seen.add(r.k);const rs=recsOf(r.k).filter(x=>!x.untested);const sm=rs.length>1?rvStem(rs):'';
    /* flera varianter: först den ni fäst, sedan den vars namn passar säsongen som gäller nu, annars den första */
    let pk=null;if(rs.length>1)try{const pn=pinOf(r.k);pk=(pn&&rs.find(x=>x.t===pn))||null;if(!pk){const nw=szNow();pk=rs.find(x=>szGuess(x.t,null).some(z=>nw.includes(z)))||null;}}catch(e){}
    if(pk&&(pk!==r||(rs.length>1&&pinOf(r.k)===pk.t)))mkRec(r.k,pk.t,pk);else mkRec(r.k,sm||r.t,r);}
  for(const r of home.rate){if((r.r==='fav'||r.r==='ok')&&!seen.has(r.k)&&!hidHas(r.t)){seen.add(r.k);mkRec(r.k,r.t,recT(r.k));}}
  for(const g of groups){if(seen.has(g.key)||NOSUGGEST.test(g.t))continue;seen.add(g.key);mkRec(g.key,g.t,recT(g.key));}
  for(const h of home.hol)for(const m of h.meals)for(const g of m.groups){if(g.k!=='m'&&g.k!=='b')continue;for(const i of g.items){const t=String(i.t||'').trim();if(!t||NOSUGGEST.test(t))continue;const key=famOf(t).key;if(seen.has(key))continue;seen.add(key);const r0=recT(key);mkRec(key,t,r0);out[out.length-1].hol=true;if(!(r0&&r0.meal)){const it=out[out.length-1];it.meal=g.k==='b'?'sott':({plock:'plock',kallt:'plock',sas:'sos',till:'till',bak:'sott',dryck:'plock'}[holDishCat(t,g)]||'middag');it.meals=[it.meal];}}}
  for(const r of home.rec)if(r.untested&&recHas(r)){mkRec(r.k,r.t,r);out[out.length-1].pv=true;}
  try{for(const it of out){const r0=it.rec;let at=0;if(r0){at=Number(r0.mt)||Number(r0.at)||0;}it.add=at;it.ai=r0?home.rec.indexOf(r0):-1;it.made=Math.max(0,...recsOf(it.key).map(r=>Number(r.at)||0));}}catch(e){}
  try{const T=new Set(home.tg||[]);for(const it of out){const k=it.key;it.sz=szOf(k,it.t,it.rec,T);it.jul=it.sz.includes('jul');if(T.has('fest:'+k)||(it.egen||[]).includes('fest'))it.fest=true;if((it.egen||[]).includes('lee'))it.lee=true;}}catch(e){}
  try{compUsage(out,gm);}catch(e){}
  return out;}
/* hopslagna recept (flera varianter under en nyckel) visas som egna rader i listan; receptsidan visar alla kopplade */
function rkSplit(items){const out=[];for(const it of items){const rs=recsOf(it.key);const own=rs.filter(x=>recOwnText(x)&&!x.untested);if(it.pv||rs.length<2||own.length<2){out.push(it);continue;}
  for(const r of own){out.push({...it,t:r.t,rec:r,vx:rs.indexOf(r),ico:r.ico,meal:r.meal||it.meal,meals:mealsOf(r).length?mealsOf(r):it.meals,rvx:rvsOf(r).length?rvsOf(r):it.rvx,c:r.rv||it.c,cs:rvsOf(r).length?rvsOf(r):it.cs,kok:r.kok||it.kok,egen:r.egen||it.egen,add:Number(r.mt)||Number(r.at)||0,ai:home.rec.indexOf(r),has:true,
    txt:[r.t,r.ing,r.note,r.kok,(mealsOf(r).length?mealsOf(r):['middag']).map(rfMealName).join(' ')].join(' ').toLowerCase()});}}
  return out;}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-vx]');if(b&&b.dataset.vk)rvSel[b.dataset.vk]=+b.dataset.vx;},true);
function rkGuessMeal(t){const s=String(t).toLowerCase();if(/kaka|kakor|tårta|muffin|glass|paj\b|pudding|dessert|choklad|kladd|mousse|cheesecake|knäck|godis|marängsvamp|semla|pepparkak/.test(s)&&!/bulle|bröd/.test(s))return 'sott';if(/bröd|limpa|focaccia|scones|bulle|bullar|bagel|frallor|pizzadeg|lussekatt/.test(s))return 'bak';if(/potatismos|potatisgratäng|klyftpotatis|coleslaw|rostad potatis|hasselback|pommes|potatissallad|pastasallad|rotfrukter|couscous|bulgur|tabbouleh|ugnsrostade grönsaker|grillade grönsaker/.test(s)&&!/ med | och /.test(s))return 'till';if(/sås|dressing|dipp|sylt|aioli|remoulad|chutney/.test(s))return 'sos';if(/plock|tapas|chark|snacks|bruschetta|nachos|ostbricka|tilltugg/.test(s))return 'plock';if(/frukost|gröt|filmjölk|müsli|yoghurt|smoothie|våffl|pannkak/.test(s))return 'frukost';return 'middag';}
function rkMealOpts(it,sel){const L=RF_MEAL.map(([k,,n])=>[k,n]);return L.map(([k,n])=>`<option value="${k}"${sel===k?' selected':''}>${esc(n)}</option>`).join('');}
function rkRename(it,v){const old=it.t;v=v.slice(0,100);
  const rs=recsOf(it.key),stem=rs.length>1?rvStem(rs):'';
  if(stem){const s=stem.toLowerCase();for(const r of rs){const t=String(r.t||''),low=t.toLowerCase();if(low.startsWith(s))r.t=(v+t.slice(s.length)).slice(0,100);else if(low.endsWith(s))r.t=(t.slice(0,t.length-s.length)+v).slice(0,100);r.mt=Date.now();}}
  else if(rs.length)rs[0].t=v;else home.rec.push({k:it.key,t:v,tags:[],link:'',note:'',own:true,meal:rkMealOf(it.meal)});
  home.hid=home.hid.filter(x=>x.t!==hidNorm(v));if(hidNorm(old)!==hidNorm(v)&&!hidHas(old))home.hid.push({t:hidNorm(old)});saveHome('hid');saveHome('rec');
  let ch=false;for(const h of home.hol)for(const m of h.meals)for(const g of m.groups)for(const i of g.items)if(String(i.t).trim().toLowerCase()===old.trim().toLowerCase()){i.t=v;ch=true;}if(ch){holLast=JSON.stringify(home.hol);saveHome('hol');}}
function rkSetMeal(it,v){let r=home.rec.find(z=>z.k===it.key);if(!r){r={k:it.key,t:it.t,tags:[],link:'',note:'',own:true};home.rec.push(r);}r.meal=v;saveHome('rec');}
const RK_CH=[['fav','♥ Favoriter'],['barn','Barnen gillar'],['rec','Med recept'],['c:k','Kyckling'],['c:n','Nöt'],['c:fl','Fläsk'],['c:f','Fisk'],['c:v','Vego'],['m:bak','Bröd & bak'],['m:sott','Sötsaker'],['x:godis','Godis'],['m:plock','Plock'],['m:frukost','Frukost'],['x:otest','Oprövade'],['x:sas','I säsong nu'],['x:jul','Julmat'],['x:fest','Festligt'],['x:lee','Lee'],['m:till','Tillbehör'],['m:sos','Såser']];
/* rätten hör till en måltidstyp, eller till en huvudråvara. Utan Middag räknas bara råvaror som valts på receptet, inte gissade */
const rkInMeal=(it,m)=>it.meals.some(x=>rkMealOf(x)===m);
const rkHasRv=(it,c)=>(it.meals.includes('middag')?it.cs:it.rvx).includes(c);
const rkSubMeals=it=>it.meals.filter(m=>m!=='middag').map(m=>rfMealName(m).split(' ')[0]);
function rkAgo(t){const d=Math.round((today-new Date(t).setHours(12,0,0,0))/864e5);return 'tillagd '+(d<1?'idag':d<2?'igår':d<14?'för '+d+' dagar sedan':d<60?'för '+Math.round(d/7)+' veckor sedan':'för '+Math.round(d/30)+' månader sedan');}
const RK_ICON={k:'🍗',n:'🥩',fl:'🥓',f:'🐟',v:'🥦',bak:'🍞',sott:'🍰',plock:'🧀',frukost:'🥞',till:'🥔',sos:'🥣'};
function rkArt(it){try{if(it.rec&&it.rec.noart)return '';const c=rkMealOf(it.meal)==='middag'?(it.c||''):'';const a=dishArt(it.t,c);if(!a)return '';return dartHTML(it.t,c,'rk-dart');}catch(e){return '';}}
function rkThumb(it,big,ov,txt){const r=it.rec;const c=rkMealOf(it.meal)==='middag'?(it.c||''):'';let fid=null;if(!(r&&r.img&&r.img[0])){const f=fbLatest(it.key);if(f)fid=f.img[0];}return `<span class="rk-th tk-${c}${r&&r.untested?' rk-un':''}">${r&&r.img&&r.img[0]?imgTag(r.img[0]):fid?imgTag(fid):(rkArt(it))||`${big?`<span class="rk-ico">${RK_ICON[rkMealOf(it.meal)!=='middag'?rkMealOf(it.meal):(it.c||'')]||'🍽️'}</span>`:`<span class="rk-ini">${esc((it.t||'?').trim().charAt(0).toUpperCase())}</span>`}`}${ov?rkOv(it,!!txt):''}${txt||''}</span>`;}
const RK_IC=[['c:k','🐔','Kyckling'],['c:n','🐄','Nöt'],['c:fl','🐷','Fläsk'],['c:f','🐟','Fisk'],['c:v','🥕','Vego'],['m:bak','🥐','Bröd & bak'],['m:sott','🍰','Sötsaker'],['x:godis','🍬','Godis'],['m:plock','🧀','Plock'],['m:frukost','🥞','Frukost'],['m:till','🥔','Tillbehör'],['m:sos','🥣','Såser'],['x:lee','L','Lee'],['x:otest','','Oprövade']];
const RK_ARTN={'c:v':'Rotfrukter','m:bak':'Bröd','m:sott':'Sockerkaka','x:godis':'Godis'};
function rkArtBy(n){const i=DISH_ART.findIndex(a=>a[0]===n);if(i<0)return '';const a=DISH_ART[i];return DISH_PHOTO[n]?`<span class="dart dph dph-${i}" role="img" aria-label="${esc(n)}"></span>`:'';}
const rkGodis=it=>{try{const a=dishArt(it.t,'');return !!a&&a[0]==='Godis';}catch(e){return false;}};
const RK_SORT=['Mest lagat','Senast lagat','A–Ö','Senast ändrade','Senast öppnade','Senast tillagd'];
const rkOpenMap=()=>{try{return JSON.parse(localStorage.getItem('matsedel-opened')||'{}')||{};}catch(e){return {};}};
const rkOpenMark=k=>{if(!k)return;try{const m=rkOpenMap();m[k]=Date.now();const e=Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,300);localStorage.setItem('matsedel-opened',JSON.stringify(Object.fromEntries(e)));}catch(x){}};
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target&&e.target.type==='search'){e.preventDefault();e.target.blur();}});
function addSx(){document.querySelectorAll('input[type=search]').forEach(i=>{if(i.nextElementSibling&&i.nextElementSibling.classList.contains('sx'))return;const b=document.createElement('button');b.type='button';b.className='sx';b.setAttribute('aria-label','Rensa sökningen');b.textContent='✕';b.hidden=!i.value;i.after(b);});}
document.addEventListener('input',e=>{const i=e.target;if(i&&i.type==='search'&&i.nextElementSibling&&i.nextElementSibling.classList.contains('sx'))i.nextElementSibling.hidden=!i.value;});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.sx');if(!b)return;const i=b.previousElementSibling;if(!i)return;i.value='';b.hidden=true;i.dispatchEvent(new Event('input',{bubbles:true}));});
{let t=0;new MutationObserver(()=>{clearTimeout(t);t=setTimeout(addSx,30);}).observe(document.body,{childList:true,subtree:true});}
const RK_TAKE=/mc ?donald|\bkfc\b|max burgers|five guys|o'?learys|\bmax\b|burger ?king|\bbk\b|subway|pizzeria|pizza ?hut|domino|sushi|\bthai|hämtmat|take ?away|takeout|restaurang|beställ|foodora|wolt|uber ?eats|\bute\b|äta ute|\bhos \w|kalas|bortrest|\bresa\b|semester|rester|kebab ?(tallrik|rulle)|gatukök|grillen|korvkiosk/i;
const rkNoList=()=>{try{return JSON.parse(localStorage.getItem('matsedel-rsug-no')||'[]')}catch(e){return []}};
function rkNoSug(t,k){if(pgFind(t))return true;if(/hem(ma)?gjord/i.test(t))return rkNoList().includes(k);return RK_TAKE.test(t)||rkNoList().includes(k);}
// Rätter ni åt de senaste dagarna som inte har något recept (högst 3)
function rkSugList(){const sg=[],seen=new Set();for(let i=new Date().getHours()>=16?0:1;i<=8&&sg.length<3;i++){const dt=addDays(today,-i);const iw=isoWeek(dt);const W=getWeek(iw.y,iw.w);if(!W)continue;const d=(dt.getDay()+6)%7;
  for(const x of W.m.filter(x=>x[0]===d&&x[1]==='m')){const k=famOf(x[2]).key;if(seen.has(k)||recOf(k)||sg.length>=3||rkNoSug(x[2],k))continue;seen.add(k);sg.push({t:x[2],k,w:i===0?'idag':i===1?'igår':DAYN[d].toLowerCase()});}}
  return sg;}
// Ett samlat kort överst i Kokboken: en rad per fråga (Spara recept, Granska säsongsmat), varje rad öppnar ett blad
function rkAskHTML(){const sg=canWrite?rkSugList():[],nz=typeof szAskN==='function'?szAskN():0;if(!sg.length&&!nz)return '';
  const row=(a,ic,t,s,n)=>`<button type="button" class="rk-ask-r" ${a}>${ikonSvg(ic)}<span class="rk-ask-b"><b>${t}</b><small>${s}</small></span>${n?`<span class="rk-ask-n">${n}</span>`:''}<span class="rk-ask-ch" aria-hidden="true">›</span></button>`;
  const nm=sg.map(g=>g.t);const s1=nm.length<=2?nm.join(' och '):nm.slice(0,2).join(', ')+' och '+(nm.length-2)+' till';
  return `<div class="card rk-ask">${sg.length?row('data-rkask="sug"','🔖','Spara recept på det ni åt',esc(s1),sg.length):''}${nz?row('data-szrev','🌱','Granska säsongsmat','Jag har gissat på '+nz+(nz===1?' rätt':' rätter')+', titta igenom',0):''}</div>`;}
function rkTopHTML(){return rkAskHTML()+fbCardHTML();}
function rkTopBind(list){const b=$('#rbody').querySelector('[data-rkask="sug"]');if(b)b.onclick=e=>{e.stopPropagation();rkSugSheet(list);};}
function rkSugSheet(list){const sg=rkSugList();if(!sg.length)return;
  const html=`<h2>Spara recepten</h2><p class="hint" style="margin-top:-4px">Rätter ni åt nyligen som inte har något recept i Kokboken än.</p><div class="rk-sl">${sg.map((g,k)=>`<div class="rk-br"><span class="rk-bn">${esc(g.t)} <small>${g.w}</small></span><button type="button" class="rk-sv" data-rsug="${k}">Spara</button><button type="button" class="rk-sx" data-rsx="${esc(g.k)}" aria-label="Inte ett recept">Dölj</button></div>`).join('')}</div>`;
  const card=$('#rbody').querySelector('.rk-ask');let hid=0;const bg=card&&typeof inlineWrap==='function'?inlineWrap(html,card):sheet(html,'Spara recepten');if(card&&typeof ieScroll==='function')ieScroll(bg);
  bg.addEventListener('click',e=>{if(e.target.closest('[data-close]')&&hid)keepScroll(list);});
  bg.querySelectorAll('[data-rsug]').forEach(b=>b.onclick=()=>{const g=sg[+b.dataset.rsug];bg.remove();if(g)openRecipeAdd({title:famOf(g.t).name||g.t,forceKey:g.k,after:()=>render0()});});
  bg.querySelectorAll('[data-rsx]').forEach(b=>b.onclick=()=>{const L=rkNoList();L.push(b.dataset.rsx);try{localStorage.setItem('matsedel-rsug-no',JSON.stringify(L.slice(-200)))}catch(e){}b.closest('.rk-br').remove();toast('Föreslås inte igen');hid=1;if(!bg.querySelector('.rk-br')){bg.remove();keepScroll(list);}});}function renderRecept(v){
  provaMigrate();setHeader('📖 Kokboken','');if(!rk.on)rk.on=new Set();if(!rk.init){rk.init=1;rk.browse=true;rk.on.add('rec');}if(rk.grid==null){try{rk.grid=localStorage.getItem('matsedel-rkgrid')!=='0';}catch(e){rk.grid=false;}}if(rk.sort==null){rk.sort=1;try{const z=localStorage.getItem('matsedel-rksort');if(z!=null)rk.sort=+z||0;}catch(e){}if(![1,2,3,5].includes(rk.sort))rk.sort=1;}
  v.innerHTML=`<div class="rk2-top"><label class="rk-search rk2-s"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="m21 21-6-6"/></svg><input id="rkQ" type="search" placeholder="Vad vill ni äta?" autocomplete="off" value="${esc(rk.q)}"></label>${(()=>{const n=provaCount();return `<button type="button" class="rk2-prova" data-wishpop aria-label="Prova${n?': '+n+(n===1?' rätt':' rätter'):''}"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.5 14.5a4 4 0 0 1-.6-7.95A5.5 5.5 0 0 1 17.4 6.6 4.3 4.3 0 0 1 17 14.5z"/><circle cx="7.5" cy="18.4" r="1.3"/><circle cx="4.6" cy="21.2" r=".8"/></svg><span>Prova</span>${n?`<b>${n}</b>`:''}</button>`;})()}${canWrite?'<button type="button" class="rk2-prova rk2-new" id="rkNew" aria-label="Nytt recept"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>':''}</div><div class="rk2-ch" id="rkCh"></div><div class="rk2-bar"><span id="rkCnt"></span><span class="rk2-bt"><button type="button" class="rk2-sort" id="rkSort"></button></span></div><div id="rbody"></div>`;
  setTimeout(rkTitleFixOffer,400);
  const nw=$('#rkNew');if(nw)nw.onclick=()=>openRecipeAdd({}); // stora rutan direkt (länk eller text), som blad med ×
  {const rq=$('#rkQuiz');if(rq)rq.onclick=()=>ideaQuiz();}
  hdrMenu([]); // Inspiration-knappen är borttagen (användes inte); sidan finns kvar i ideer.js
  const qi=$('#rkQ');const RS=()=>{try{return JSON.parse(localStorage.getItem('matsedel-rsearch')||'[]').filter(x=>typeof x==='string');}catch(e){return [];}};
  const rsSave=q=>{q=q.trim();if(q.length<2)return;try{localStorage.setItem('matsedel-rsearch',JSON.stringify([q,...RS().filter(x=>x.toLowerCase()!==q.toLowerCase())].slice(0,5)));}catch(e){}};
  const rsBox=document.createElement('div');rsBox.className='rk-rs';rsBox.hidden=true;v.querySelector('.rk2-top').after(rsBox);
  const rsShow=()=>{const L=RS();if(qi.value||!L.length){rsBox.hidden=true;return;}rsBox.innerHTML=`<div class="rk-rsh"><span>Senast sökta</span><button type="button" data-rsclr>Rensa</button></div><div class="rk-rsc">${L.map(x=>`<button type="button" data-rsq="${esc(x)}">${esc(x)}</button>`).join('')}</div>`;rsBox.hidden=false;};
  rsBox.addEventListener('pointerdown',e=>e.preventDefault());
  rsBox.addEventListener('click',e=>{const c=e.target.closest('[data-rsclr]');if(c){try{localStorage.removeItem('matsedel-rsearch');}catch(x){}rsBox.hidden=true;return;}const b=e.target.closest('[data-rsq]');if(b){qi.value=b.dataset.rsq;rk.q=qi.value;rk.lim=40;rsBox.hidden=true;qi.blur();list();}});
  let rsT=0;qi.addEventListener('focus',()=>{clearTimeout(rsT);rsShow();});qi.addEventListener('blur',()=>{rsSave(qi.value);rsT=setTimeout(()=>{rsBox.hidden=true;},150);});
  qi.oninput=()=>{rk.q=qi.value;rk.lim=40;rsShow();list();};
  $('#rkSort').onclick=()=>{const bg=sheet(`<h2>Sortera</h2><div class="hl-mlist">${[1,5,3,2].map(k=>`<button type="button" class="hl-mi" data-sk="${k}"><span>${RK_SORT[k]}${rk.sort===k?' ✓':''}</span></button>`).join('')}</div><div class="tagbtns"><button class="btn" data-close>Stäng</button></div>`,'Sortera');bg.querySelectorAll('[data-sk]').forEach(b=>b.onclick=()=>{rk.sort=+b.dataset.sk;try{localStorage.setItem('matsedel-rksort',rk.sort)}catch(e){}bg.remove();keepScroll(list);});};
  rk.grid=true; // bara rutnätet (titeln under bilden)
  const list=()=>{const items=rkSplit(recItems());const q=rk.q.trim().toLowerCase();const on=rk.on;on.add('rec');rk.all=true;rk.browse=true;
    {const gb=$('#rkGrid');if(gb)gb.innerHTML=rk.grid?'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>':'<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>';
      let ic=v.querySelector('#rkIc');if(!ic){ic=document.createElement('div');ic.id='rkIc';ic.className='rk-pills';$('#rkCh').before(ic);}
      // En rad med piller ersätter cirklarna och Kategori-knappen. Ett val i taget; tryck igen för Alla.
      const isR=it=>it.rate!=='no'&&!!(it.rec&&(it.rec.ing||it.rec.steps||it.rec.link||it.rec.book))&&!provaUntried(it.rec,it.rate);const R0=items.filter(isR);
      const has=k=>(k==='x:sas'&&canWrite)||R0.some(it=>k==='fav'?it.rate==='fav':k==='barn'?!!it.kid:k==='x:jul'?!!it.jul:k==='x:fest'?!!it.fest:k==='x:sas'?szCur(it.sz):k==='x:otest'?!!it.rec.untested:k==='x:lee'?!!it.lee:k==='x:godis'?rkGodis(it):k.startsWith('c:')?rkHasRv(it,k.slice(2)):rkInMeal(it,k.slice(2)));
      const lab=k=>(RK_IC.find(z=>z[0]===k)||[])[2]||{fav:'Favoriter',barn:'Barnen gillar','x:jul':'Jul','x:fest':'Fest','x:sas':'Säsongsmat'}[k]||k;
      // Raden visar huvudkategorierna; resten ligger under Fler (ett valt Fler-val syns som eget piller)
      const PK=[...(meId==='lee'?['x:lee']:[]),'c:k','c:n','c:fl','c:f','c:v','m:till','m:sos','m:bak','m:sott'],PM=['x:jul','x:fest','x:sas','x:godis','m:frukost','m:plock','barn',...(meId==='lee'?[]:['x:lee'])];const PMh=PM.filter(has);
      const FK=k=>k==='fav'||k==='barn'||k==='rare'||k.startsWith('c:')||k.startsWith('m:')||k.startsWith('x:');
      const cur=[...on].find(FK)||'';
      ic.innerHTML=`<button type="button" class="rk-pl${cur?'':' on'}" data-ik="">Alla</button>`+[...PK.filter(k=>k===cur||has(k)),...(PM.includes(cur)?[cur]:[])].map(k=>`<button type="button" class="rk-pl${k===cur?' on':''}" data-ik="${k}">${esc(lab(k))}</button>`).join('')+(PMh.length?'<button type="button" class="rk-pl rk-plm" id="rkMore2">Fler ▾</button>':'');
      ic.querySelectorAll('[data-ik]').forEach(b=>b.onclick=()=>{const k=b.dataset.ik;for(const x of [...on])if(FK(x))on.delete(x);if(k&&k!==cur)on.add(k);rk.browse=true;rk.lim=40;keepScroll(list);});
      {const mb=ic.querySelector('#rkMore2');if(mb)mb.onclick=()=>{const bg=sheetModal(`<h2>Fler kategorier</h2><div class="rk-plw">${PMh.map(k=>`<button type="button" class="rk-pl${k===cur?' on':''}" data-mk="${k}">${esc(lab(k))}</button>`).join('')}</div>`,'Fler kategorier');
        bg.querySelectorAll('[data-mk]').forEach(b=>b.onclick=()=>{const k=b.dataset.mk;for(const x of [...on])if(FK(x))on.delete(x);if(k!==cur)on.add(k);rk.browse=true;rk.lim=40;bg.remove();keepScroll(list);});};}
      {const o=ic.querySelector('.rk-pl.on');if(o&&o.dataset.ik)requestAnimationFrame(()=>{ic.scrollLeft=o.offsetLeft-ic.clientWidth/2+o.clientWidth/2;});}}
    const core=it=>it.hol||(it.rec&&it.rec.own)||it.has||it.rate==='fav'||it.rate==='ok'||it.kid||(it.n||0)>=2;
    const cs=[...on].filter(k=>k.startsWith('c:')).map(k=>k.slice(2)),mm=[...on].filter(k=>k.startsWith('m:')).map(k=>k.slice(2));
    const isRec=it=>!!(it.rec&&(it.rec.ing||it.rec.steps||it.rec.link||it.rec.book));
    const ok=it=>(!!q||!provaUntried(it.rec,it.rate))&&(!on.has('fav')||it.rate==='fav')&&(!on.has('barn')||it.kid)&&(!on.has('rec')||isRec(it))&&(!cs.length||cs.some(c=>rkHasRv(it,c)))&&(!mm.length||mm.some(m=>rkInMeal(it,m)))&&(!q||q.split(/\s+/).every(w=>it.txt.includes(w)))&&(!on.has('x:godis')||rkGodis(it))&&(!on.has('x:otest')||(isRec(it)&&it.rec.untested))&&(!on.has('x:sas')||szCur(it.sz))&&(!on.has('x:jul')||it.jul)&&(!on.has('x:fest')||it.fest)&&(!on.has('x:lee')||it.lee)&&(!on.has('rare')||!core(it))&&(rk.all||q||on.has('rare')||core(it))&&it.rate!=='no';
    const ov=!rk.browse&&!q&&!on.size;const ch0=$('#rkCh'),bar0=v.querySelector('.rk2-bar');ch0.hidden=false;bar0.hidden=ov;{const rq=$('#rkQuiz');if(rq)rq.hidden=!ov;}{const rb=$('#rbody');if(rb){rb.classList.remove('rk-fade');void rb.offsetWidth;rb.classList.add('rk-fade');}}
    if(ov){ch0.innerHTML='<button type="button" class="rk2-c" id="rkFil">Kategori ▾</button>';ch0.querySelector('#rkFil').onclick=()=>{rk.browse=true;rk.lim=40;list();setTimeout(()=>{const f=$('#rkFil');if(f)f.click();},0);};
      const base=items.filter(it=>it.rate!=='no');const mid=base.filter(it=>rkMealOf(it.meal)==='middag');
      const top=mid.filter(core).sort((a,b)=>(b.n||0)-(a.n||0)).slice(0,3);
      const topIds=new Set(top.map(x=>x.go));
      const miss=mid.filter(it=>!topIds.has(it.go)&&(it.rate==='fav'||(it.n||0)>=8)&&it.last&&weekAge(it.last)>=10&&weekAge(it.last)<=104).sort((a,b)=>(b.rate==='fav')-(a.rate==='fav')||(b.n||0)-(a.n||0)).slice(0,3);
      const r=(it,sub)=>`<button type="button" class="rk2-r" data-go="${it.go}">${rkThumb(it)}<span class="rk2-b"><b>${esc(it.t)}${it.rate==='fav'?'<i class="rk2-fav"> ♥</i>':''}</b><small>${sub}</small></span><i class="rk2-ar">›</i></button>`;
      const cnt=k=>base.filter(it=>{const o=on;return false;}).length;
      const tiles=[['fav','Favoriter',base.filter(it=>it.rate==='fav').length,'rätter'],['barn','Barnen gillar',base.filter(it=>it.kid).length,'rätter'],
        ...RK_CH.filter(c=>c[0].startsWith('c:')).map(([k,l])=>[k,l,mid.filter(it=>it.cs.includes(k.slice(2))&&core(it)).length,'rätter']),
        ...RK_CH.filter(c=>c[0].startsWith('m:')).map(([k,l])=>[k,l,base.filter(it=>rkInMeal(it,k.slice(2))&&core(it)).length,''])].filter(t=>t[2]);
      const nAll=base.filter(core).length,nRare=base.filter(it=>!core(it)).length;
      const recs=base.filter(isRec).sort((a,b)=>(b.n||0)-(a.n||0)||a.t.localeCompare(b.t,'sv'));
      const rsub=it=>{const R=it.rec||{};return [R.ing?'Ingredienser':'',R.steps?'Gör så här':'',R.link&&!R.ing?'Länk':'',R.book?'Kokbok':'',(()=>{const c=recsOf(it.key).length;return c>1?c+' varianter':'';})(),isRec(it)&&it.rec.untested?'Inte testad än':it.n?it.n+'× lagad':''].filter(Boolean).join(' · ');};
      $('#rbody').innerHTML=`${canWrite?(()=>{const sg=[],seen=new Set();for(let i=new Date().getHours()>=16?0:1;i<=8&&sg.length<3;i++){const dt=addDays(today,-i);const iw=isoWeek(dt);const W=getWeek(iw.y,iw.w);if(!W)continue;const d=(dt.getDay()+6)%7;
            for(const x of W.m.filter(x=>x[0]===d&&x[1]==='m')){const k=famOf(x[2]).key;if(seen.has(k)||recOf(k)||sg.length>=3||rkNoSug(x[2],k))continue;seen.add(k);sg.push({t:x[2],k,w:i===0?'idag':i===1?'igår':DAYN[d].toLowerCase()});}}
if(!sg.length)return '';return `<div class="rk-ban"><div class="rk-bt">Spara receptet på det ni åt nyligen?</div>${sg.map((g,k)=>`<div class="rk-br"><span class="rk-bn">${esc(g.t)} <small>${g.w}</small></span><button type="button" class="rk-sv" data-rsug="${k}">Spara</button><button type="button" class="rk-sx" data-rsx="${esc(g.k)}" aria-label="Inte ett recept">Dölj</button></div>`).join('')}</div>`;})():''}`+fbCardHTML()+`<div class="lk-st">Våra recept <span class="rk-cnt">${recs.length}</span></div>${recs.length?`<div class="card rk2-list">${recs.slice(0,8).map(it=>r(it,rsub(it))).join('')}</div>${recs.length>8?`<button type="button" class="qelink" data-rkt="rec" style="margin-top:4px">Alla ${recs.length} recept ›</button>`:''}`:(canWrite?'<button type="button" class="qelink" id="rkAddRec">+ Nytt recept: klistra in från en sida eller skriv själv ›</button>':'')}
        <div class="rk-foot"><button type="button" class="qelink" id="rkAllL">Bläddra bland alla rätter ni ätit ›</button></div>
        <div hidden><div class="hm-tiles">${tiles.map(([k,l,n,u])=>`<button type="button" class="hm-tile${k.startsWith('c:')?'':' nod'}" data-rkt="${k}">${k.startsWith('c:')?`<span class="dot c-${k.slice(2)}" style="grid-row:1/3"></span>`:''}<b>${esc(l.replace('♥ ',''))}</b><small>${n} ${u||(n===1?'st':'st')}</small></button>`).join('')}</div>
        </div>`;
      {const ar=$('#rkAddRec');if(ar)ar.onclick=()=>openRecipeAdd({});}
      {const sgL=[];for(let i=new Date().getHours()>=16?0:1;i<=8&&sgL.length<3;i++){const dt=addDays(today,-i);const iw=isoWeek(dt);const W=getWeek(iw.y,iw.w);if(!W)continue;const d=(dt.getDay()+6)%7;for(const x of W.m.filter(x=>x[0]===d&&x[1]==='m')){const k=famOf(x[2]).key;if(sgL.some(g=>g.k===k)||recOf(k)||sgL.length>=3||rkNoSug(x[2],k))continue;sgL.push({t:x[2],k});}}
       $('#rbody').querySelectorAll('[data-rsx]').forEach(b=>b.onclick=()=>{const L=rkNoList();L.push(b.dataset.rsx);try{localStorage.setItem('matsedel-rsug-no',JSON.stringify(L.slice(-200)))}catch(e){}keepScroll(list);toast('Föreslås inte igen');});
       $('#rbody').querySelectorAll('[data-rsug]').forEach(b=>b.onclick=()=>{const g=sgL[+b.dataset.rsug];if(g)openRecipeAdd({title:famOf(g.t).name||g.t,forceKey:g.k,after:()=>render0()});});}
      $('#rbody').querySelectorAll('[data-rkt]').forEach(b=>b.onclick=()=>{on.clear();on.add(b.dataset.rkt);rk.lim=40;window.scrollTo(0,0);list();});
      $('#rkAllL').onclick=()=>{rk.browse=true;rk.lim=40;window.scrollTo(0,0);list();};
      {const rr=$('#rkRare');if(rr)rr.onclick=()=>{on.clear();on.add('rare');rk.lim=40;window.scrollTo(0,0);list();};}
      return;}
    const L=items.filter(ok);const lw=it=>it.last?(it.last.v||((it.last.y*1000+it.last.w*10+it.last.d)*1000)):0;
    {const OM=rkOpenMap();var opnd=it=>OM[it.key]||0;}
    L.sort(rk.sort===5?(a,b)=>(b.made||0)-(a.made||0)||(b.ai??-1)-(a.ai??-1)||a.t.localeCompare(b.t,'sv'):rk.sort===4?(a,b)=>opnd(b)-opnd(a)||lw(b)-lw(a)||a.t.localeCompare(b.t,'sv'):rk.sort===3?(a,b)=>(b.add||0)-(a.add||0)||(b.ai||-1)-(a.ai||-1)||a.t.localeCompare(b.t,'sv'):rk.sort===2?(a,b)=>a.t.localeCompare(b.t,'sv'):rk.sort===1?(a,b)=>lw(b)-lw(a)||(b.n||0)-(a.n||0):(a,b)=>(b.n||0)-(a.n||0)||a.t.localeCompare(b.t,'sv'));
    if(q)L.sort((a,b)=>(String(a.t).toLowerCase().includes(q)?0:1)-(String(b.t).toLowerCase().includes(q)?0:1));
    const ch=$('#rkCh');const sl=ch.scrollLeft;
    const flab=k=>k==='rare'?'Sällan lagade':((RK_CH.find(c=>c[0]===k)||[k,k])[1]).replace('♥ ','');
    const nOn=[...on].filter(k=>k!=='rec');
    ch.innerHTML='';ch.hidden=true; // ersatt av pillerraden (#rkIc)
    {const fb=$('#rkFil');if(fb)fb.onclick=()=>{const SEC=[['Visa',['fav','barn','x:sas','x:otest','rare']],['Kött, fisk och vego',['c:k','c:n','c:fl','c:f','c:v']],['Högtid',['x:jul','x:fest']],['Lee',['x:lee']],['Annat än middag',['m:bak','m:sott','x:godis','m:plock','m:frukost','m:till','m:sos']]];
      const bg=sheet(`<h2>Kategori</h2>${SEC.map(([t,ks])=>`<div class="lk-st" style="margin-top:6px">${t}</div><div class="wrapchips">${ks.map(k=>`<button type="button" class="chip${on.has(k)?' on':''}" data-fk="${k}">${esc(flab(k))}</button>`).join('')}</div>`).join('')}${canWrite?'<div class="lk-st" style="margin-top:10px">Säsongsmat</div><button type="button" class="chip" data-szrev>Granska vad som är säsongsmat</button>':''}<div class="tagbtns"><button class="btn" id="fkClr">Rensa</button><button class="btn primary" data-close>Klar</button></div>`,'Kategori');
      bg.querySelectorAll('[data-fk]').forEach(b=>b.onclick=()=>{const k=b.dataset.fk;on.has(k)?on.delete(k):on.add(k);rk.browse=true;rk.lim=40;b.classList.toggle('on',on.has(k));keepScroll(list);});
      bg.querySelector('#fkClr').onclick=()=>{const had=on.has('rec');on.clear();if(had)on.add('rec');rk.browse=true;bg.querySelectorAll('[data-fk]').forEach(b=>b.classList.remove('on'));keepScroll(list);};};}
    ch.querySelectorAll('[data-rkc]').forEach(b=>b.onclick=()=>{const k=b.dataset.rkc;if(k==='__rec'){on.add('rec');rk.lim=40;keepScroll(list);return;}if(k==='__all'){on.delete('rec');rk.browse=true;rk.lim=40;keepScroll(list);return;}if(!k){on.clear();rk.browse=true;}else{on.has(k)?on.delete(k):on.add(k);if(!on.size)rk.browse=true;}rk.lim=40;keepScroll(list);});
    $('#rkCnt').textContent=L.length+(L.length===1?' rätt':' rätter');$('#rkSort').textContent='Sortera: '+RK_SORT[rk.sort]+' ▾';

    const vis=L.slice(0,rk.lim);
    const gcard=it=>{const un=it.rec&&(it.rec.ing||it.rec.steps||it.rec.link||it.rec.book)&&provaUntried(it.rec,it.rate);const pc=(it.cs||[]).map(c=>(RK_IC.find(z=>z[0]==='c:'+c)||[])[2]).find(Boolean);const meta=[pc,...rkSubMeals(it)].filter(Boolean).join(' · ');return `<button type="button" class="rk-gc rk-gc2" data-go="${it.go}"${it.vx!=null?` data-vk="${esc(it.key)}" data-vx="${it.vx}"`:''}>${rkThumb(it,false,true,'')}<span class="rk-gt"><b>${esc(it.t)}</b>${meta?`<small>${esc(meta)}</small>`:''}</span></button>`;};
    const row=it=>{const meta=[rk.sort===3&&it.add?rkAgo(it.add):'',rk.sort===5&&it.made?rkAgo(it.made):'',...rkSubMeals(it),it.kid?'😋':''].filter(Boolean).join(' · ');
      return `<button type="button" class="rk2-r" data-go="${it.go}"${it.vx!=null?` data-vk="${esc(it.key)}" data-vx="${it.vx}"`:''}>${rkThumb(it)}<span class="rk2-b"><b>${esc(it.t)}</b>${meta?`<small>${meta}</small>`:''}</span><i class="rk2-ar">›</i></button>`;};
    {const top=q?'':rkDraftHTML()+(on.has('x:sas')&&canWrite?'<button type="button" class="qelink" data-szrev style="margin:0 0 10px">Granska vad som är säsongsmat ›</button>':'')+rkTopHTML();const tgo=['jul','fest'].find(t=>on.has('x:'+t)&&canWrite&&!(home.tg||[]).some(z=>z.startsWith(t+':')));$('#rbody').innerHTML=top+(tgo?`<button type="button" class="rk-wl" data-tgpick="${tgo}"><span>Välj ${tgo==='jul'?'julmat':'festliga rätter'} från era högtider</span><span class="rk-wr">›</span></button>`:'')+(vis.length?(rk.grid?`<div class="rk-grid">${vis.map(gcard).join('')}</div>`:`<div class="card rk2-list">${vis.map(row).join('')}</div>`)+`${L.length>vis.length?`<button class="btn" id="rkMore" style="width:100%;margin-top:10px">Visa fler (${L.length-vis.length})</button>`:''}`:`<div class="card muted small" style="text-align:center;padding:18px">${q?`Inget recept heter så.<div class="rk-none-b"><button type="button" class="btn" id="rkArk">Sök i Arkivet</button>${canWrite?'<button type="button" class="btn" id="rkNew">+ Nytt recept</button>':''}</div>`:`Inga rätter matchar. ${[...on].some(k=>k!=='rec')?'Prova att ta bort ett filter.':''}`}</div>`);if(top)rkTopBind(list);}
    // Tom sökning: sök vidare i Arkivet (allt ni ätit) eller skapa ett recept med namnet
    {const ra=$('#rkArk');if(ra)ra.onclick=()=>{searchQ=rk.q.trim();arkBack=true;arkMode='minn';go('arkiv');};const rn=$('#rkNew');if(rn)rn.onclick=()=>openRecipeAdd({title:cap1(rk.q.trim())});}
    {const tp=$('#rbody').querySelector('[data-tgpick]');if(tp)tp.onclick=()=>tgPick(tp.dataset.tgpick,()=>keepScroll(list));}
    const mo=$('#rkMore');if(mo)mo.onclick=()=>{rk.lim+=40;keepScroll(list);};};
  list();
}
function renderExtra(v){const r0=home.rec.find(z=>z.fromExtra===route.id);if(r0){goReplace(slug(r0.k));return;}setHeader('Hittades inte','');v.innerHTML='<div class="card">Det här finns inte längre.</div>';}
// ----- snabbgenomgång -----
let betygList=null,betygPos=0,betygVk='';
const betygSeen=new Set((()=>{try{return JSON.parse(localStorage.getItem('betygSeen')||'[]');}catch(e){return [];}})());
function betygSave(){try{localStorage.setItem('betygSeen',JSON.stringify([...betygSeen]));}catch(e){}}
function betygEaten(x){const m=isoMonday(x.y,x.w);const d=addDays(m,x.d);const dd=new Date(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate(),19);return dd<=new Date();}
const BETYG_SIDE=/^(kokt[a]?|stekt[a]?|ugnsstekt[a]?|rostad[e]?|mosad|färsk[a]?|råstekt[a]?|pressad|bakad[e]?)?\s*(potatis|potatismos|potatisgratäng|pommes( frites)?|klyftpotatis|ris|basmatiris|jasminris|bulgur|couscous|sås|bearnaisesås|vitlökssås|grönsaker|sallad|gurksallad|tomatsallad|broccoli|bönor|majs|kroketter|stuvad spenat|stuvade grönsaker|lingonsylt|gurka|äggsås|smör|brynt smör|pasta|nudlar)$/i;
function betygPool(){return groupDishes(allMeals().filter(x=>x.s==='m'&&betygEaten(x))).filter(g=>!['rest','hos','snabb'].includes(g.k)&&g.c!=='ö'&&!NOSUGGEST.test(g.t)&&g.n>=2&&!/^sunday dinner$|\bosv\b/i.test(g.t)&&!BETYG_SIDE.test(g.t.trim())&&!(()=>{try{const n=compNorm(g.t);return compCands().some(c=>c.kind==='extra'&&c.n===n);}catch(e){return false;}})());}
function betygPending(){const P=betygPool();
  try{if(!localStorage.getItem('betygSeenV2')){P.forEach(g=>betygSeen.add(g.key));betygSave();localStorage.setItem('betygSeenV2','1');}}catch(e){}
  return P.filter(g=>!rateOf(g.key)&&!kidOf(g.key)&&!betygSeen.has(g.key));}
function renderBetyg(v){
  if(!betygList){betygList=betygPending();betygPos=0;}
  const L=betygList;const rated=L.filter(g=>rateOf(g.key)).length;
  setHeader('Betygsätt rätter',L.length?`${betygPos+1} av ${L.length} nya rätter`:'');
  let h=L.length?`<div class="bprog"><span style="width:${Math.round(rated/Math.max(1,L.length)*100)}%"></span></div>`:'';
  if(betygPos>=L.length){h+=`<div class="card betygcard done"><div class="bc-ic bc-ok"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z M8 12.5l2.700 2.700L16 9.500"/></svg></div><b>Klart för nu!</b><p class="muted">Inga nya rätter att betygsätta just nu. Nya dyker upp här när ni lagat dem flera gånger.</p><div class="bkp-btns" style="justify-content:center"><button class="btn primary" id="bBack">‹ Tillbaka</button></div></div>`;v.innerHTML=h;const bb=$('#bBack');if(bb)bb.onclick=()=>{if(!L.length){back();return;}betygPos=L.length-1;renderBetyg(v);};return;}
  const g=L[betygPos];const l=g.last;betygSeen.add(g.key);betygSave();
  const vn=new Map([...g.all].sort((a,b)=>(b.y*1000+b.w*10+b.d)-(a.y*1000+a.w*10+a.d)).map(x=>[vkOf(x.t),x.t]).reverse());const vl=[...vn].reverse();const vk=vn.has(betygVk)?betygVk:vl[0][0],vt=vn.get(vk);
  h+=`<div class="card betygcard${slideDir?' in-'+slideDir:''}" id="bcard"><div class="bc-pos">${betygPos+1} / ${L.length}</div><div class="bc-ic">${dishIcon(g.t,g.c)}</div><div class="bc-t">${esc(g.t)}</div><div class="bc-s">${[g.k?KOKN[g.k]:'',g.c?CATS[g.c]:''].filter(Boolean).join(' · ')}${g.nv>1?`${g.k||g.c?' · ':''}<button class="varlink" id="bVars">Varianter ›</button>`:''}</div>${vl.length>1?`<label class="fl">Vilken variant?<select id="bVk">${vl.map(([k,t])=>`<option value="${esc(k)}"${k===vk?' selected':''}>${esc(t)}</option>`).join('')}</select></label>`:''}<div class="rbox om-blk">${rateBtns(g.key,vt,0,vk)}${kidBtns(g.key,vt,0,vk)}</div><div class="bc-nav"><button class="btn small" id="bPrev"${betygPos?'':' disabled'}>‹ Förra</button><button class="linkbtn" id="bSkip">Hoppa över</button><button class="btn small primary" id="bNext">Nästa ›</button></div></div>`;
  h+=`<p class="hint" style="text-align:center">De mest lagade rätterna kommer först. Betygen sparas direkt, så du kan sluta när du vill.</p>`;
  v.innerHTML=h;slideDir='';
  const go=dir=>{const c=$('#bcard');if(dir>0)betygPos++;else if(betygPos>0)betygPos--;else return;if(c)c.classList.add(dir>0?'out-l':'out-r');slideDir=dir>0?'r':'l';setTimeout(()=>renderBetyg(v),180);};
  {const s=$('#bVk');if(s)s.onchange=()=>{betygVk=s.value;renderBetyg(v);};}
  $('#bPrev').onclick=()=>go(-1);$('#bNext').onclick=()=>go(1);$('#bSkip').onclick=()=>go(1);
  {const bv=$('#bVars');if(bv)bv.onclick=e=>{e.stopPropagation();const ns=Object.entries(g.names).sort((a,b)=>b[1]-a[1]);sheet(`<h2>${esc(g.t)}</h2><p class="hint" style="margin-top:0">Varianter som räknas som samma rätt</p><div class="card varlist">${ns.map(([t,n])=>`<div class="vrow"><span>${esc(t)}</span><span class="muted small">${n} ${n===1?'gång':'gånger'}</span></div>`).join('')}</div><div class="tagbtns"><button class="btn" data-go="${slug(g.key)}" data-close>Visa alla veckor</button><button class="btn primary" data-close>Stäng</button></div>`,'Varianter');};}
  v.querySelectorAll('[data-bq]').forEach(b=>b.onclick=()=>{const k=b.dataset.bq;
    if(k==='kid')setKid(g.key,g.t,'yum');else setRate(g.key,g.t,k);
    if((k==='ok'||k==='no')&&rateOf(g.key)===k){go(1);return;}
    renderBetyg(v);});
  onSwipe($('#bcard'),()=>go(1),()=>go(-1));
  window.betygNext=()=>go(1);
}
// ----- veckoförslag (används av Planera hel vecka) -----
const PASK_NEW=[['Lammstek med vitlök och rosmarin','n'],['Gravad lax med hovmästarsås','f'],['Äggröra med rökt lax och sill','f'],['Lammracks med potatisgratäng','n'],['Påskbuffé med sill, ägg och lax','f'],['Vårkyckling med färskpotatis','k']];
const MID_NEW=[['Sill med nypotatis och gräddfil','f'],['Gravlax med dillstuvad potatis','f'],['Grillad lax med färskpotatis','f'],['Midsommarpaj med västerbottensost','v'],['Räkor med aioli och nypotatis','f'],['Jordgubbstårta och grillad kyckling','k']];
/* Engångsfråga: rätta versaler i befintliga receptrubriker (samma regler som vid inläsning) */
function rkTitleFixOffer(){if(!canWrite||document.querySelector('.sheetbg'))return;try{if(localStorage.getItem('matsedel-titlefix'))return;}catch(e){return;}
  const done=()=>{try{localStorage.setItem('matsedel-titlefix','1');}catch(e){}};
  const L=(home.rec||[]).filter(r=>r&&r.t&&rfTitleName(r.t)!==r.t);if(!L.length){done();return;}
  const bg=sheet(`<h2>Rätta versaler i rubriker?</h2><p class="hint" style="margin-top:0">${L.length} ${L.length===1?'receptrubrik':'receptrubriker'} kan få stor bokstav på viktiga ord, så att de följer samma stil som inlästa recept. Småord som med, och och i behåller liten bokstav.</p><div class="card">${L.slice(0,5).map(r=>`<div class="small" style="padding:4px 0">${esc(r.t)} <span class="muted">→</span> <b>${esc(rfTitleName(r.t))}</b></div>`).join('')}${L.length>5?`<div class="small muted" style="padding:4px 0">och ${L.length-5} till</div>`:''}</div><div class="tagbtns"><button class="btn" id="tfNo" data-close>Behåll som de är</button><button class="btn primary" id="tfYes">Rätta alla</button></div>`,'Rubriker');
  bg.querySelector('#tfNo').addEventListener('click',done);
  bg.querySelector('#tfYes').onclick=()=>{L.forEach(r=>{r.t=rfTitleName(r.t).slice(0,100);});saveHome('rec');try{rkVer++;}catch(e){}done();bg.remove();toast(L.length+' rubriker rättade');keepScroll(render);};}
/* pillen och remsan på bilden i rutnätet: säsongsmat uppe till vänster, Inte testad än längst ned */
function rkOv(it,g){const r=it.rec;return szPill(it.sz)+(!g&&r&&(r.ing||r.steps||r.link||r.book)&&provaUntried(r,it.rate)?'<span class="rk-strip">Inte testad än</span>':'');}
// Utkastkortet överst i Kokboken (text som skrivits i Nytt recept men inte sparats)
function rkDraftHTML(){if(!canWrite||typeof raDrafts!=='function')return '';return raDrafts().map(x=>{const f=String(x.t).split('\n').map(z=>z.trim()).find(Boolean)||'';
  return `<div class="card rk-draft"><div class="rk-dt"><small>Utkast</small><b>${esc(f.length>60?f.slice(0,60)+'…':f)}</b></div><button type="button" class="rk-dx" data-rkdx="${esc(x.id)}">Släng</button><button type="button" class="rk-dg" data-rkdg="${esc(x.id)}">Fortsätt</button></div>`;}).join('');}
document.addEventListener('click',e=>{const dg=e.target.closest('[data-rkdg]');if(dg){openRecipeAdd({draftId:dg.dataset.rkdg});return;}const dx=e.target.closest('[data-rkdx]');
  if(dx){const id=dx.dataset.rkdx;const bg=sheetModal(`<h2>Släng utkastet?</h2><p class="muted" style="margin:0 0 14px">Texten du skrivit försvinner.</p><div class="tagbtns"><button class="btn" data-close>Avbryt</button><button class="btn danger" id="rkDxY">Släng</button></div>`,'Släng utkastet');
    bg.querySelector('#rkDxY').onclick=()=>{const was=raDraftGet(id);raDraftSet(id,'');bg.remove();render0();toastAct('Utkastet är slängt','↶ Ångra',()=>{raDraftSet(id,was);render0();});};}});

/* ----- Rätta receptnamn: "Libanesisk Linssoppa" → "Libanesisk linssoppa" (nås från Inställningar när något behöver rättas) -----
   Första ordet behåller sin stora bokstav. Ord i versaler (BBQ, KFC), ord med siffror eller versaler inuti (McDonalds) och kända namn behålls.
   Bara skiftläget ändras, så receptets nyckel och kopplingen till matsedeln påverkas inte. */
const RK_KEEPCAP=/^(Yorkshire|Jansson|Wallenberg|Rydberg|Lindström|Skagen|Toscana|Malin|Lee|Alfie|Millie|Nagi|Sussie)/;
function rkCaseFix(t){let first=true;return String(t||'').replace(/[\p{L}\p{N}][\p{L}\p{N}'’]*/gu,w=>{if(first){first=false;return w;}
  if(w.length<2||/\d/.test(w)||w===w.toUpperCase()||/\p{Lu}/u.test(w.slice(1))||RK_KEEPCAP.test(w)||!/^\p{Lu}/u.test(w))return w;return w.charAt(0).toLowerCase()+w.slice(1);});}
const rkCaseList=()=>(home.rec||[]).filter(r=>r.t&&rkCaseFix(r.t)!==r.t);
function openCaseFix(){const L=rkCaseList();
  const bg=sheet(`${stBack('Rätta receptnamn')}<p class="hint" style="margin:-4px 2px 10px">På svenska skrivs bara första ordet med stor bokstav. Bocka ur det som ska vara kvar, eller ändra texten.</p><div class="cf-list">${L.map((r,i)=>`<label class="cf-row"><input type="checkbox" data-cfc="${i}" checked><span class="cf-b"><input class="cf-in" data-cfi="${i}" value="${esc(rkCaseFix(r.t))}" maxlength="100" autocomplete="off" aria-label="Nytt namn för ${esc(r.t)}"><small>${esc(r.t)}</small></span></label>`).join('')}</div><button type="button" class="btn primary cf-go" id="cfGo">Rätta ${L.length} recept</button>`,'Rätta receptnamn');
  stBind(bg);const go=bg.querySelector('#cfGo');
  const cnt=()=>{const n=bg.querySelectorAll('[data-cfc]:checked').length;go.textContent=n?`Rätta ${n} recept`:'Inget valt';go.disabled=!n;};
  bg.querySelectorAll('[data-cfc]').forEach(c=>c.onchange=cnt);
  bg.querySelectorAll('.cf-in').forEach(x=>x.addEventListener('click',e=>e.preventDefault())); // tryck i rutan ska inte bocka ur
  go.onclick=()=>{const old=[];bg.querySelectorAll('[data-cfc]:checked').forEach(c=>{const i=+c.dataset.cfc,r=L[i];const v=bg.querySelector(`[data-cfi="${i}"]`).value.trim().replace(/\s+/g,' ');if(!v||v===r.t)return;old.push([r,r.t]);r.t=v.slice(0,100);r.mt=Date.now();});
    if(!old.length){bg.remove();return;}saveHome('rec');rkVer++;bg.remove();if(typeof render==='function')keepScroll(render);
    toastUndo(old.length+(old.length===1?' receptnamn rättat':' receptnamn rättade'),()=>{for(const [r,t0] of old){r.t=t0;r.mt=Date.now();}saveHome('rec');rkVer++;if(typeof render==='function')keepScroll(render);});};}
