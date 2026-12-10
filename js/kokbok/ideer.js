/* Idéer och förslag */
function weekAge(x){return (NOW.y*53+NOW.w)-(x.y*53+x.w);}
function ideaCatOK(x){return !ideaCat.length||ideaCat.some(c=>c==='hemma'?!!invMatch(x.t):x.c===c);}
function ideaFiltered(){
  const rxs=ideaIng.map(n=>(ING.find(i=>i[0]===n)||[])[1]).filter(Boolean);const words=ideaText.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return allMeals().filter(x=>x.s==='m'&&ideaCatOK(x)&&(!ideaKok.length||ideaKok.includes(x.k))&&(!rxs.length||rxs.some(rx=>rx.test(x.t.toLowerCase())))&&words.every(w=>x.t.toLowerCase().includes(w)));
}
function ideaPh(){const ms=allMeals();const ings=ING.map(([n,rx])=>[n,ms.filter(x=>rx.test(x.t.toLowerCase())).length]).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0].toLowerCase());return ings.length>=3?`T.ex. ${ings[0]}, ${ings[1]} eller ${ings[2]}`:'Sök på rätt eller ingrediens';}
const FIT_WINTER=/gryta|soppa|gratäng|stuv|ugnsstek|lasagne|raggmunk|pyttipanna|stroganoff|kassler|revben|köttbullar|korv med mos|ärtsoppa|janssons|bakad potatis|chili|curry|risotto|lövbiff|fläskfilé|rotfrukt|färslimpa|wallenbergare|pannbiff|dhansak|pasta.*(ugn|gratin)|ugnspannkak|stek med|biff|köttfärssås|tikka|korma|kalops|bruna bönor|flygande jacob|kycklinggryta|svamp|potatisgratäng|fisk(gratäng|gryta)/i;
const FIT_SPRING=/sparris|ägg|lax|pasta|sallad|fisk|quiche|paj|wok|kyckling|pannkak|räk|risotto|gratäng|tacos|omelett|halloumi|ugnspannkak|färsk/i;
const FIT_SUMMER=/grill|sallad|wrap|räk|burgare|tacos|halloumi|kebab|pasta|fisk|lax|spett|färsk|nudel|sushi|poké|bowl|fajitas|kycklingsallad|tonfisk|melon|ceviche|baguette|panini/i;
const FIT_AUTUMN=/svamp|kantarell|gryta|soppa|pumpa|paj|rotfrukt|lövbiff|korv|potatis|gratäng|köttbullar|lasagne|chili|curry|kyckling|biff|pasta|stek|färs|bönor|linser/i;
const FIT_NOT=/fiskpinn|fiskpinnar|nuggets|pommes|korv med bröd|fryspizza|hamburgare med pommes|^(pasta|ris|potatis)$|pytt i panna med|plock|mackor/i;
function fitOk(g,M){const winter=(M>=10||M<=1);const rx=winter?FIT_WINTER:M<=4?FIT_SPRING:M<=7?FIT_SUMMER:FIT_AUTUMN;return rx.test(g.t)&&!FIT_NOT.test(g.t)&&!(winter&&/sallad|grill|wrap|sushi|poké|ceviche|melon/i.test(g.t));}
function seasonFit(meals,M){const rx=(M>=10||M<=1)?FIT_WINTER:M<=4?FIT_SPRING:M<=7?FIT_SUMMER:FIT_AUTUMN;
  const winter=(M>=10||M<=1);const light=/sallad|grill|wrap|sushi|poké|ceviche|melon/i;
  let l=groupDishes(meals).filter(g=>g.n>=2&&!['rest','hos','snabb'].includes(g.k)&&g.c!=='ö'&&!NOSUGGEST.test(g.t)&&rx.test(g.t)&&!FIT_NOT.test(g.t)&&!(winter&&light.test(g.t)));
  l=l.slice(0,36);const seed=today.getFullYear()*400+today.getMonth()*31+today.getDate();
  l=l.map((g,i)=>[g,(phHash(g.key)+seed)%97]).sort((a,b)=>a[1]-b[1]).map(x=>x[0]);return l.slice(0,12);}
let ifOpen=false;
let ideaFrysI=0,ideaSeasAll=false;
const IQ_CRX={f:/lax|torsk|fisk|räk|sill|tonfisk|sej|kolja|mussl|skaldjur|sushi|salmon|cod|shrimp|prawn|tuna|kräft|krabb|hälleflundra|rödspätta|abborre|gös|röding/i,k:/kyckling|chicken|kalkon|turkey/i,v:/vego|vegetar|halloumi|bön|lins|tofu|quorn|falafel|veg|kikärt|svamp|grönsak/i,n:/färs|nöt|biff|fläsk|bacon|korv|skinka|kött|beef|pork|lamm|kassler|entrecote|oxfilé|högrev/i};
function iqNewRow(t,c,why){return `<button type="button" class="id-sr" data-iqd="${esc(t)}" data-c="${c||''}"><span class="dot c-${c||''}"></span><span class="id-st"><b>${esc(t)}</b><small>${why?esc(why)+' · ':''}<a class="glink-t" href="${recLink(t)}" target="_blank" rel="noopener">Vad är det? ↗</a></small></span><i>Lägg in ›</i></button>`;}
async function iqClaude(mood,c){const S=await smGetSample();if(!S)throw new Error('none');const fav=mainGroups().filter(g=>rateOf(g.key)==='fav'||fbLoves(g.key)).slice(0,30).map(g=>g.t);const known=mainGroups().slice(0,150).map(g=>g.t);
  const M={snabb:'snabbt och enkelt (under 30 min)',mys:'mysigt',varm:'värmande',smak:'smakrikt och kryddigt'};const C={k:'kyckling',n:'kött',f:'fisk',v:'vegetariskt'};
  const r=await S.json(`Föreslå 3 middagar som en svensk barnfamilj INTE redan lagar. Ikväll vill de ha: ${M[mood]||'vad som helst'}${c?', med '+C[c]:''}. Det är ${MON[new Date().getMonth()]}. De gillar till exempel: ${fav.join(', ')}. Undvik dessa som de redan lagar: ${known.join(', ')}. Vardagsvänligt, inte för avancerat, gärna lite olika varandra. Svara ENDAST med JSON: {"ideas":[{"name":"kort svenskt namn på rätten","cat":"k|n|fl|f|v","why":"max 6 ord varför"}]}`,{modelTier:'quick',cache:false});
  const A=(r&&r.ideas||[]).filter(o=>o&&typeof o.name==='string').slice(0,3).map(o=>({t:cap1(o.name.trim()).slice(0,80),c:['k','n','fl','f','v'].includes(o.cat)?o.cat:'',why:typeof o.why==='string'?o.why.slice(0,60):''}));if(!A.length)throw new Error('empty');return A;}
const IQ_MOOD={varm:/gryta|soppa|stew|curry|gratäng|lasagne|chili|ragu|kalops|stroganoff|mos|paj|bake|risotto|köttbull|pytt/i,smak:/curry|tikka|masala|korma|thai|chili|taco|kebab|shawarma|kimchi|bulgogi|satay|jerk|cajun|harissa|sriracha|fajita|nacho|tandoori|pad thai|vindaloo|massaman|birria|piri/i,snabb:/pasta|spaghetti|tacos|korv|omelett|wok|soppa|pannkak|fiskpinn|wrap|quesadilla|nudl|carbonara|toast|macka|burrito|pytt|ägg|gnocchi|risotto|stekt ris/i,mys:/gryta|lasagne|stek|gratäng|pizza|hamburgare|tacos|ugn|paj|köttbull|stroganoff|grill|biff|schnitzel|cordon|fondue|mos/i,nytt:/sallad|lax|fisk|torsk|bowl|grönsak|soppa|lins|bön|wok|poke|quinoa|bulgur|kikärt|ugnsbakad|rödspätta|räk/i};
function ideaQuiz(onPick){const Q=[['Vad känns rätt ikväll?',[['snabb','⚡ Snabbt & enkelt'],['mys','🕯️ Mysigt'],['varm','🍲 Något värmande'],['smak','🌶️ Smakrikt & kryddigt'],['','Spelar ingen roll']]],['Vad är ni sugna på?',[['k','🍗 Kyckling'],['n','🥩 Kött'],['f','🐟 Fisk'],['v','🥦 Vego'],['','Vad som helst']]],['Favorit eller omväxling?',[['fav','❤️ En säker favorit'],['old','🌱 Något vi inte ätit på länge'],['new','✨ Något helt nytt'],['','Spelar ingen roll']]]];
  const A=[];const shown=new Set();const bg=sheet(`<h2>Vad är ni sugna på?</h2><div id="iqB"></div>`,'Frågelek');const B=bg.querySelector('#iqB');
  const res=()=>{const [mood,c,kid]=A;let pool=mainGroups().filter(okSuggest).filter(g=>weekAge(g.last)>=2&&!RK_TAKE.test(g.t));
    const cOK=x=>c==='n'?(x==='n'||x==='fl'):x===c;
    if(c){pool=pool.filter(g=>cOK(g.c)||g.all.some(x=>cOK(x.c))).map(g=>{if(cOK(g.c))return g;const cnt={};for(const x of g.all)if(cOK(x.c)){const nm=mealName(x);cnt[nm]=(cnt[nm]||0)+1;}const rx=IQ_CRX[c];const ok=Object.entries(cnt).filter(([nm])=>!rx||rx.test(nm)).sort((a,b)=>b[1]-a[1]);if(!ok.length)return null;const vn=ok[0][0];return {...g,t:vn,vbase:g.t,c:c==='n'?'n':c};}).filter(Boolean);}if(kid==='fav'){const f=pool.filter(g=>rateOf(g.key||famOf(g.t).key)==='fav'||kidOf(g.key||famOf(g.t).key)==='yum');if(f.length>=3)pool=f;}if(kid==='old'){const f=pool.filter(g=>weekAge(g.last)>=12);if(f.length>=3)pool=f;}
    if(kid==='new'){const cm=x=>!c||(c==='n'?(x==='n'||x==='fl'):x===c);let N=newForSeason(season(new Date())).filter(n=>cm(n[1])&&!shown.has(n[0]));if(mood){const m=N.filter(n=>IQ_MOOD[mood].test(n[0]));if(m.length>=3)N=m;}if(N.length<3){shown.clear();N=newForSeason(season(new Date())).filter(n=>cm(n[1]));}
      const top=N.map(n=>[Math.random(),n]).sort((a,b)=>a[0]-b[0]).slice(0,3).map(x=>x[1]);top.forEach(n=>shown.add(n[0]));
      B.innerHTML=`<div class="hr-p" style="margin-bottom:8px">Tre nya idéer</div><div class="card id-sl" style="margin:0" id="iqNw">${top.map(n=>iqNewRow(n[0],n[1],'')).join('')}</div><div class="qesub"><button type="button" class="qelink" id="iqAgain">↻ Andra förslag</button>${smOn()?'<button type="button" class="qelink" id="iqAi">✨ Fråga Claude</button>':''}<button type="button" class="qelink" id="iqRe">Börja om</button></div>`;
      const bindN=()=>B.querySelectorAll('[data-iqd]').forEach(x=>x.onclick=e=>{if(e.target.closest('a'))return;bg.remove();if(onPick)onPick(x.dataset.iqd);else dishAct(x.dataset.iqd,x.dataset.c||'');});bindN();
      B.querySelector('#iqAgain').onclick=res;B.querySelector('#iqRe').onclick=()=>{A.length=0;shown.clear();draw();};
      {const ai=B.querySelector('#iqAi');if(ai)ai.onclick=async()=>{ai.disabled=true;ai.textContent='✨ Tänker …';try{const L=await iqClaude(mood,c);B.querySelector('#iqNw').innerHTML=L.map(o=>iqNewRow(o.t,o.c,o.why)).join('');B.querySelector('.hr-p').textContent='Tre idéer från Claude';bindN();ai.textContent='✨ Fråga igen';}catch(e){ai.textContent='Claude svarade inte – prova igen';}ai.disabled=false;};}
      return;}
    let p2=mood?pool.filter(g=>IQ_MOOD[mood].test(g.t)):pool;if(p2.length<3)p2=pool;{let p3=p2.filter(g=>!shown.has(g.t));if(p3.length<3&&mood)p3=p3.concat(pool.filter(g=>!shown.has(g.t)&&!p3.includes(g)));if(p3.length)p2=p3;else shown.clear();}
    const sc=g=>Math.log(1+g.n)+(rateOf(g.key||famOf(g.t).key)==='fav'?2:0)+Math.random()*2.5;const top=p2.map(g=>[sc(g),g]).sort((a,b)=>b[0]-a[0]).slice(0,3).map(x=>x[1]);top.forEach(g=>shown.add(g.t));
    B.innerHTML=top.length?`<div class="hr-p" style="margin-bottom:8px">Tre förslag till er</div><div class="card id-sl" style="margin:0">${top.map(g=>`<button type="button" class="id-sr" data-iqd="${esc(g.t)}" data-c="${g.c||''}"><span class="dot c-${g.c||''}"></span><span class="id-st"><b>${esc(g.t)}</b><small>${g.vbase?'variant av '+esc(g.vbase)+' · ':''}${g.last?'senast '+esc(agoTxt(weekAge(g.last))):''}</small></span><i>Lägg in ›</i></button>`).join('')}</div><div class="qesub"><button type="button" class="qelink" id="iqAgain">↻ Andra förslag</button><button type="button" class="qelink" id="iqRe">Börja om</button></div>`:`<p class="hint">Hittade inget som passar. Prova att svara "Spelar ingen roll" någonstans.</p><button type="button" class="qelink" id="iqRe">Börja om</button>`;
    const ag=B.querySelector('#iqAgain');if(ag)ag.onclick=res;B.querySelector('#iqRe').onclick=()=>{A.length=0;shown.clear();draw();};
    B.querySelectorAll('[data-iqd]').forEach(x=>x.onclick=()=>{bg.remove();if(onPick)onPick(x.dataset.iqd);else dishAct(x.dataset.iqd,x.dataset.c||'');});};
  const draw=()=>{const k=A.length;if(k>=Q.length){res();return;}const [q,o]=Q[k];B.innerHTML=`<div class="hr-p">${k+1} av ${Q.length}</div><div class="hr-bar"><i style="width:${Math.round(k/Q.length*100)}%"></i></div><div class="hr-n" style="font-size:20px;margin-bottom:14px">${q}</div><div class="iq-o">${o.map(([v,l])=>`<button type="button" class="btn" data-iq="${v}">${l}</button>`).join('')}</div>`;
    B.querySelectorAll('[data-iq]').forEach(b=>b.onclick=()=>{A.push(b.dataset.iq);draw();});};
  draw();}
function renderIdeer(v){const y0=window.scrollY;try{renderIdeer0(v);}finally{if(y0>0)window.scrollTo(0,y0);}}
function renderIdeer0(v){
  setHeader('Inspiration','Hitta något gott när idéerna tar slut');
  const meals=allMeals().filter(x=>x.s==='m');
  const anyF=ideaCat.length||ideaKok.length||ideaIng.length||ideaText.trim();
  let h=planTarget?'':rkSegHTML('ideer');
  h+=planTarget?`<div class="ptbanner"><span>Väljer middag till ${DAYN[planTarget.d].toLowerCase()} v. ${planTarget.w}</span><button id="ptX">Avbryt</button></div>`:'';
  const fOpen=anyF||ifOpen;
  h+=`<div class="ifilter"><div class="ifrow"><div class="search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="m21 21-6-6"/></svg><input id="iq" type="search" placeholder="${ideaPh()}" value="${esc(ideaText)}"></div><button type="button" class="ifwish" data-wishpop aria-label="Önskelistan${home.soon.length?', '+home.soon.length+' idéer':''}" title="Önskelistan">💭${home.soon.length?`<b>${home.soon.length}</b>`:''}</button><button type="button" class="fbtn ifbtn${anyF?' on':''}" id="fOpen" aria-expanded="${fOpen?'true':'false'}">Filter ${anyF?'<b class="ifn">'+(ideaCat.length+ideaKok.length+ideaIng.length)+'</b> ':''}<i class="ifa">${fOpen?'▴':'▾'}</i></button></div>${anyF?'<div class="ifclr"><button class="btn small" id="clearF">Rensa ✕</button></div>':''}
  <div class="fsel"${fOpen?'':' hidden'}>
   <button class="fbtn${ideaCat.length?' on':''}" id="fCat"><span class="fb-l">Sort</span><span class="fb-v">${ideaCat.length?(ideaCat.length===1?(ideaCat[0]==='hemma'?'🏠 Hemma':CAT_ICON[ideaCat[0]]+' '+CATS[ideaCat[0]]):ideaCat.length+' valda'):'🍽️ Alla'}</span>${ideaCat.length?'<i class="fb-x" aria-label="Ta bort filtret">✕</i>':''}</button>
   <button class="fbtn${ideaKok.length?' on':''}" id="fKok"><span class="fb-l">Kök</span><span class="fb-v">${ideaKok.length?(ideaKok.length===1?(KOK_ICON[ideaKok[0]]||'🌍')+' '+esc(KOKN[ideaKok[0]]):ideaKok.length+' valda'):'🌍 Alla'}</span>${ideaKok.length?'<i class="fb-x" aria-label="Ta bort filtret">✕</i>':''}</button>
   <button class="fbtn${ideaIng.length?' on':''}" id="fIng"><span class="fb-l">Innehåller</span><span class="fb-v">${ideaIng.length?(ideaIng.length===1?(ING_ICON[ideaIng[0]]||'🥄')+' '+esc(ideaIng[0]):ideaIng.length+' valda'):'🥄 Allt'}</span>${ideaIng.length?'<i class="fb-x" aria-label="Ta bort filtret">✕</i>':''}</button>
  </div></div>`;
  if(!anyF&&!planTarget)h+=`<button type="button" class="id-qb" id="idQuiz" style="margin:0 0 12px"><span>✨</span><span><b>Vet ni inte vad ni är sugna på?</b><small>Tre snabba frågor, tre förslag</small></span><i>›</i></button>`;
  h+=seasonBoxHTML();
  if(!anyF){
    h+='<div id="newid" hidden></div>';
    const M=today.getMonth();
    const seas=seasonFit(meals,M);
    if(seas.length)h+=`<div class="lk-st" id="idSeasH" style="margin:4px 6px 8px">${(SEASON_ICONS[document.body.dataset.season]||['🍂'])[0]} Säsong · ${MON[M]}</div><div class="id-row" id="idSeasR">${seas.slice(0,14).map(g=>`<div class="id-rc"><span class="dot c-${g.c||''}"></span><span class="id-rn"><button type="button" class="sc-name sc-link" data-dact="${esc(g.t)}" data-c="${g.c||''}">${esc(g.t)}</button>${rateOf(g.key)==='fav'?'<small class="favlbl">favorit</small>':''}</span>${canWrite?`<button type="button" class="sc-add" data-dact="${esc(g.t)}" data-c="${g.c||''}">Lägg in ›</button>`:''}</div>`).join('')}</div>`;
  }
  const cc={};for(const x of meals)cc[x.c]=(cc[x.c]||0)+1;
  const kc={};for(const x of meals)if(ideaCatOK(x))kc[x.k]=(kc[x.k]||0)+1;
  const base=meals.filter(x=>ideaCatOK(x)&&(!ideaKok.length||ideaKok.includes(x.k)));
  const ings=ING.map(([name,rx])=>[name,base.filter(x=>rx.test(x.t.toLowerCase())).length]).filter(([n,c])=>c>=2||ideaIng.includes(n)).sort((a,b)=>b[1]-a[1]);
  h+=anyF?'':'<div id="forg" hidden></div>';

  h+=`<div id="ires"></div>`;
  v.innerHTML=h;
  const keep=(toTop)=>{const a=$('.ifilter');const t0=toTop?12:(a?Math.max(12,a.getBoundingClientRect().top):12);renderIdeer0(v);const fix=()=>{const b=$('.ifilter');if(b)window.scrollTo(0,Math.max(0,b.getBoundingClientRect().top+window.scrollY-t0));};fix();requestAnimationFrame(fix);setTimeout(fix,80);};
  const rer=keep;
  const pickSheet=(title,opts,arr)=>{let ch=false;const draw=()=>opts.map(([val,ic,n,c])=>{const on=val===''?false:arr.includes(val);return `<button class="fpo${on?' on':''}" data-fv="${esc(val)}"><span>${ic}</span><b>${esc(n)}</b>${c!==undefined?`<small>${c}</small>`:''}<i class="fpck">${on?'✓':''}</i></button>`;}).join('');
    const bg=sheet(`<div class="fphead"><h2>${title}</h2><button class="btn primary small" data-fdone>Visa rätter</button></div><div class="fpick">${draw()}</div>`,title);bg.querySelector('.sheet').classList.add('tall');
    const box=bg.querySelector('.fpick');
    const bind=()=>box.querySelectorAll('[data-fv]').forEach(b=>b.onclick=()=>{const val=b.dataset.fv;ch=true;if(!val)arr.length=0;else{const k=arr.indexOf(val);if(k>=0)arr.splice(k,1);else arr.push(val);}box.innerHTML=draw();bind();});
    bind();let fin=false;const apply=()=>{if(fin)return;fin=true;if(ch)keep(true);};
    bg.querySelector('[data-fdone]').onclick=()=>{bg.remove();apply();};
    bg.addEventListener('click',()=>setTimeout(()=>{if(!document.body.contains(bg))apply();},0));};
  $('#fCat').onclick=e=>{if(e.target.closest('.fb-x')){ideaCat.length=0;keep();return;}pickSheet('Sort',[['','🍽️','Alla'],...CAT_ORDER.filter(c=>cc[c]&&c).map(c=>[c,CAT_ICON[c],CATS[c],cc[c]]),...(homeOn&&home.inv.length?[['hemma','🏠','Finns hemma']]:[])],ideaCat);};
  $('#fKok').onclick=e=>{if(e.target.closest('.fb-x')){ideaKok.length=0;keep();return;}pickSheet('Kök',[['','🌍','Alla'],...KOK_DISPLAY.filter(([k])=>kc[k]).map(([k,n])=>[k,KOK_ICON[k]||'🌍',n,kc[k]])],ideaKok);};
  $('#fIng').onclick=e=>{if(e.target.closest('.fb-x')){ideaIng.length=0;keep();return;}pickSheet('Innehåller',[['','🥄','Allt'],...ings.map(([n,c])=>[n,ING_ICON[n]||'🥄',n,c])],ideaIng);};
  const cf=$('#clearF');if(cf)cf.onclick=()=>{ideaCat.length=0;ideaKok.length=0;ideaIng.length=0;ideaText='';rer();};
  const iq=$('#iq');iq.oninput=()=>{ideaText=iq.value;const f=$('.ifilter');const t0=f?f.getBoundingClientRect().top:0;drawIdeer();if(f)window.scrollTo(0,Math.max(0,f.getBoundingClientRect().top+window.scrollY-t0));};
  const fo=$('#fOpen');if(fo)fo.onclick=()=>{ifOpen=!ifOpen;const fs=$('.fsel');fs.hidden=!ifOpen;fo.setAttribute('aria-expanded',ifOpen);fo.querySelector('.ifa').textContent=ifOpen?'▴':'▾';};
  if(!v._ibf){v._ibf=1;v.addEventListener('click',e=>{const hd=e.target.closest('[data-ibf]');if(!hd||e.target.closest('button,a'))return;const bl=hd.closest('[data-ib]');if(!bl)return;const k=hd.dataset.ibf;const f=!bl.classList.contains('fold');bl.classList.toggle('fold',f);ibSet(k,f);const ar=hd.querySelector('.idar');if(ar)ar.textContent=f?'▸':'▾';});}
  bindSeasonBox(v);
  {const b=$('#idQuiz');if(b)b.onclick=()=>ideaQuiz();}
  const px=$('#ptX');if(px)px.onclick=()=>{const t=planTarget;planTarget=null;go('v-'+t.y+'-'+t.w);};
  drawIdeer();
}
const NOS_RX=/julbord|julmiddag|julafton|jullunch|christmas|easter|påskmiddag|påskbord|påskmat|påskafton|midsommar|thanksgiving|nyårs|adventsplock|kräftskiva|halloween|hotellmiddag|bröllop|lucia|smörgåstårta|restfest|^rester|leftovers|take ?away|^out$|marknad|plockmat|^mackor$|^macka$|^thai(mat)?$|^indian|^indiskt?$|^chinese|^kina|kinamat|^curry$|^pizzas?$|fryspizza|frozen pizza|^food$|^mat$|^sushi$|^kebab$|^pizza.?kebab|^pepe'?s|^nando'?s$|^(korv|sausages?|skinka|julskinka|beans|cod|salmon|laxröra|tonfiskröra|bröd|majs)$/i;
const NOSUGGEST={test:t=>NOS_RX.test(t)||hidHas(t)};
const NEWIDEAS=[['Shakshuka','v',/shakshuka/],['Ramen med ägg','n',/ramen/],['Pad kra pao','fl',/kra ?pao/],['Bibimbap','n',/bibimbap/],['Okonomiyaki','v',/okonomi/],['Mapo tofu','v',/mapo/],['Tikka masala med halloumi','v',/halloumi/],['Lax poke bowl','f',/poke/],['Lax en croûte','f',/en cro/],['Kycklinggyros i ugn','k',/gyros/],['Butter chicken','k',/butter chick/],['Kyckling katsu curry','k',/katsu/],['Teriyakilax med ris','f',/teriyaki/],['Bulgogi','n',/bulgogi/],['Pho','n',/(^|\s)pho(\s|$)/],['Laksa','f',/laksa/],['Gado-gado','v',/gado/],['Falafelbowl med hummus','v',/falafel/],['Moussaka','n',/moussaka/],['Pastitsio','n',/pastitsio/],['Souvlaki med tzatziki','fl',/souvlaki/],['Cacio e pepe','v',/cacio/],['Pasta alla norma','v',/alla norma/],['Gnocchi med brynt smör och salvia','v',/gnocchi/],['Risotto med svamp','v',/risotto/],['Ossobuco','n',/osso ?buco/],['Saltimbocca','fl',/saltimbocca/],['Boeuf bourguignon','n',/bourguignon/],['Quiche lorraine','fl',/quiche/],['Fisksoppa med saffran','f',/bouillabaisse|fisksoppa/],['Ceviche','f',/ceviche/],['Fish tacos','f',/fish tacos/],['Enchiladas','n',/enchilada/],['Chili sin carne med majsbröd','v',/sin carne/],['Jambalaya','k',/jambalaya/],['Pulled jackfruit','v',/jackfruit/],['Ugnsbakad sötpotatis med svarta bönor','v',/sötpotatis.*bönor/],['Stekt halloumi med linssallad','v',/linssallad/],['Zucchinilasagne','v',/zucchinilasagne/],['Kålpudding','n',/kålpudding/],['Raggmunk med fläsk','fl',/raggmunk/],['Gubbröra på knäckebröd','f',/gubbröra/],['Janssons frestelse','f',/jansson/],['Kroppkakor','fl',/kroppkak/],['Fiskgryta med fänkål','f',/fänkål/],['Tandoori kyckling','k',/tandoori/],['Dal makhani','v',/makhani/],['Biryani','k',/biryani/],['Paneer tikka','v',/paneer/],['Bao buns med fläsk','fl',/\bbao\b/],['Dumplings','fl',/dumpling|gyoza/],['Sushiskål','f',/sushi/],['Tom kha gai','k',/tom kha/],['Panang curry','k',/panang/],['Massaman curry','n',/massaman/],['Lammgryta med aprikos','n',/aprikos/],['Marockansk tagine','k',/tagine/],['Harira','v',/harira/],['Shawarma','k',/shawarma/],
['Kyckling saag','k',/saag/],['Kyckling Marbella','k',/marbella/],['Kycklinglår med harissa och couscous','k',/harissa/],['Piri-piri-kyckling','k',/piri/],['Kyckling med tahini och rostad blomkål','k',/tahini/],['Pollo alla cacciatora','k',/cacciatora/],['Hainanese chicken rice','k',/hainan/],['Cajun-kyckling med majs','k',/cajun/],['Kycklingsatay med jordnötssås','k',/satay/],['Kyckling med chorizo och vita bönor','k',/chorizo.*bönor/],
['Stifado','n',/stifado/],['Lahmacun','n',/lahmacun/],['Albóndigas i tomatsås','n',/alb[oó]ndigas/],['Korean beef bowl','n',/korean|beef bowl/],['Carne asada med majstortillas','n',/carne asada/],['Rendang','n',/rendang/],['Lammkotletter med mintsås','n',/lammkotlett/],['Pappardelle med långkokt ragu','n',/pappardelle/],['Kalvschnitzel milanese','n',/milanese/],['Biff Rydberg','n',/rydberg/],['Texmex-lasagne','n',/texmex.*lasagne/],
['Lax med sesamgurka','f',/sesam/],['Torsk med brynt smör och kapris','f',/kapris/],['Räkpasta med vitlök och citron','f',/räkpasta/],['Röding med dillsås','f',/röding/],['Tonfisksallad niçoise','f',/ni[cç]oise/],['Skagenröra på rostat bröd','f',/skagen/],['Laxtacos med mango','f',/lax.?tacos/],['Kokosfisk med ris','f',/kokosfisk/],['Pocherad lax med hollandaise','f',/pocher/],['Hemgjorda fiskburgare','f',/fiskburgare/],['Räkcurry','f',/räkcurry/],['Stekt strömming med potatismos','f',/strömming/],['Musselpasta','f',/mussl/],['Sushi bake','f',/sushi bake/],
['Auberginelasagne','v',/aubergine/],['Halloumiburgare','v',/halloumiburgare/],['Quesadillas med svarta bönor','v',/quesadilla/],['Ugnsbakad pumpa med fetaost','v',/pumpa.*feta/],['Rödbetsrisotto','v',/rödbets/],['Tofu stir-fry med nudlar','v',/tofu/],['Vegetarisk paella','v',/paella/],['Palak paneer','v',/palak/],['Bakad fetaost med pasta','v',/bakad fetaost/],['Majsfritters med avokado','v',/fritters/],['Rotfruktsgratäng','v',/rotfruktsgrat/],['Brysselkålspasta','v',/brysselkål/],['Linssoppa med citron','v',/linssoppa/],['Tortilla española','v',/tortilla espa/]];
NEWIDEAS.push(['Kyckling med citron och timjan','k',/citron.*timjan/],
['Kycklingpasta med soltorkade tomater','k',/soltorkad/],
['Kyckling teriyaki med ris','k',/teriyaki/],
['Kycklingwrap med halloumi','k',/kycklingwrap/],
['Kyckling i färsk tomatsås och mozzarella','k',/mozzarella/],
['Kycklingfajitas','k',/fajita/],
['Kyckling cordon bleu','k',/cordon/],
['Kyckling i currysås med banan','k',/currysås/],
['Kycklingspett med tzatziki','k',/kycklingspett/],
['Kycklinggratäng med broccoli','k',/kycklinggrat/],
['Kyckling Tikka-spett','k',/tikka.?spett/],
['Kycklingnuggets hemgjorda','k',/nuggets/],
['Ugnsstekta kycklingvingar','k',/vingar/],
['Kyckling med bacon och svamp','k',/bacon.*svamp/],
['Kyckling med pesto och mozzarella','k',/kyckling.*pesto/],
['Kycklingsoppa med nudlar','k',/kycklingsoppa/],
['Kyckling med couscous och grönsaker','k',/kyckling.*couscous/],
['Kyckling Alfredo','k',/alfredo/],
['Kyckling Parmigiana','k',/parmigiana/],
['Sweet and sour-kyckling','k',/sweet and sour/],
['Kyckling med mangosalsa','k',/mangosalsa/],
['Kyckling i kokosmjölk med lime','k',/kyckling.*kokos/],
['Kycklingschnitzel med potatissallad','k',/kycklingschnitzel/],
['Kycklingtacos med ananas','k',/kycklingtacos/],
['Kyckling Tandoori','k',/tandoori/],
['Kycklingbowl med ris och avokado','k',/kycklingbowl/],
['Kycklingpaj med purjolök','k',/kycklingpaj/],
['Kycklinglårfiléer med chili och lime','k',/lårfilé.*chili/],
['Hel ugnsstekt kyckling med rotfrukter','k',/hel.*kyckling/],
['Kyckling Jalfrezi','k',/jalfrezi/],
['Lasagne med nötfärs','n',/lasagne/],
['Hamburgare med hemgjord dressing','n',/hamburgare/],
['Köttfärslimpa med brunsås','n',/köttfärslimpa/],
['Chili con carne','n',/chili con carne/],
['Tacopaj','n',/tacopaj/],
['Gulasch med potatis','n',/gulasch/],
['Bolognese med linguine','n',/linguine/],
['Biff stroganoff','n',/stroganoff/],
['Oxfilé med rödvinssås','n',/oxfilé/],
['Flankstek med chimichurri','n',/chimichurri/],
['Pepparstek med gräddsås','n',/pepparstek/],
['Kalops med inlagd gurka','n',/kalops/],
['Raggmunk med stekt fläsk och lingon','n',/raggmunk/],
['Pytt i panna','n',/pytt i panna/],
['Nötfärssås med spaghetti','n',/nötfärssås/],
['Köttbullar med gräddsås och lingon','n',/köttbullar/],
['Fyllda paprikor med nötfärs','n',/fyllda paprika/],
['Enchiladas med nötfärs','n',/enchiladas/],
['Nachos med färssås','n',/nachos/],
['Stekt entrecote med bearnaise','n',/entrecote/],
['Biffsmörgås med lök','n',/biffsmörgås/],
['Kåldolmar','n',/kåldolm/],
['Lammfärsbiffar med fetaost','n',/lammfärs/],
['Thai beef salad','n',/beef salad/],
['Burritos med nötfärs','n',/burrito/],
['Smash burgers','n',/smash/],
['Mexikansk köttfärsgryta','n',/mexikansk.*färs/],
['Ugnsbakad lax med citron','f',/ugnsbakad lax/],
['Fiskgratäng','f',/fiskgrat/],
['Fish and chips','f',/fish and chips/],
['Panerad torsk med remoulade','f',/panerad/],
['Laxpasta med spenat','f',/laxpasta/],
['Lax med teriyakisås','f',/lax.*teriyaki/],
['Torskrygg med ärtpuré','f',/torskrygg/],
['Fiskgryta med saffran','f',/fiskgryta/],
['Rökt lax med pasta och dill','f',/rökt lax/],
['Lax Wellington','f',/wellington/],
['Laxburgare','f',/laxburgare/],
['Stekt sej med persiljesmör','f',/sej/],
['Räkpad thai','f',/pad thai/],
['Fiskcurry med kokos','f',/fiskcurry/],
['Kallrökt lax med potatissallad','f',/kallrökt/],
['Tonfiskpasta','f',/tonfisk/],
['Fisksoppa med aioli','f',/fisksoppa/],
['Laxsoppa','f',/laxsoppa/],
['Kokt torsk med äggsås','f',/äggsås/],
['Rödspätta med remoulade','f',/rödspätta/],
['Fiskpinnar med potatismos','f',/fiskpinnar/],
['Lax med spenatsås','f',/spenatsås/],
['Stekt lax med fänkål','f',/fänkål/],
['Wokad lax med nudlar','f',/wokad lax/],
['Räkwok med grönsaker','f',/räkwok/],
['Vegetarisk lasagne','v',/vegetarisk lasagne/],
['Svampstroganoff','v',/svampstroganoff/],
['Pasta med ricotta och spenat','v',/ricotta/],
['Grönsakscurry med kikärtor','v',/grönsakscurry/],
['Falafel med hummus','v',/falafel/],
['Linsgryta med sötpotatis','v',/linsgryta/],
['Ugnsrostade grönsaker med halloumi','v',/halloumi/],
['Ratatouille','v',/ratatouille/],
['Vegobolognese med linser','v',/vegobolognese/],
['Pasta pesto med bönor','v',/pasta pesto/],
['Blomkålsgratäng','v',/blomkålsgrat/],
['Quiche med spenat och fetaost','v',/quiche/],
['Svartbönsburgare','v',/svartbönsburgare/],
['Pizza margherita','v',/margherita/],
['Majssoppa med nachochips','v',/majssoppa/],
['Spenatpannkakor','v',/spenatpannkak/],
['Chana masala','v',/chana masala/],
['Veggie-tacos med sötpotatis','v',/veggie.?tacos/],
['Fläskfilé med kantarellsås','fl',/fläskfilé.*kantarell/],
['Revbensspjäll med BBQ-sås','fl',/revben/],
['Pulled pork med coleslaw','fl',/pulled pork/],
['Fläskkotlett med äppelmos','fl',/fläskkotlett/],
['Skinkpasta med grädde','fl',/skinkpasta/],
['Fläskpannkaka med lingon','fl',/fläskpannkaka/],
['Isterband med stuvade grönsaker','fl',/isterband/],
['Kassler med potatis och senapssås','fl',/kassler/],
['Pasta carbonara','fl',/carbonara/],
['Korv med potatismos','fl',/korv.*mos/],
['Pannkakor med stekt fläsk','fl',/stekt fläsk/],
['Fläskytterfilé med potatisgratäng','fl',/ytterfilé/],
['Ugnsstekt fläskkarré','fl',/karré/],
['Wokad fläskfilé med grönsaker','fl',/wokad fläsk/],
['Sweet and sour-fläsk','fl',/sweet and sour fläsk/],
['Falukorv med makaroner','fl',/falukorv/],
['Korvgryta med paprika','fl',/korvgryta/],
['Fläskschnitzel med potatissallad','fl',/fläskschnitzel/],
['Griskött i röd curry','fl',/grisk.*curry/],
['Hawaiipizza','fl',/hawaii/],
['Skinkgratäng','fl',/skinkgrat/],
['Bacon och ägg-pannkaka','fl',/bacon.*ägg/],
['Bratwurst med surkål','fl',/bratwurst/],
['Chorizo-pasta','fl',/chorizo.?pasta/],
['Fläskfärsbiffar med lök','fl',/fläskfärs/],
['Gyros med tzatziki','fl',/gyros/],
['Prinskorv med stuvad potatis','fl',/prinskorv/],
['Lövbiff med bearnaise','fl',/lövbiff/],
['Kebabpizza','fl',/kebabpizza/],
['Korv Stroganoff med ris','fl',/stroganoff.*korv/],
['Fläsklägg med rotmos','fl',/fläsklägg/],
['Ärtsoppa med fläsk och pannkakor','fl',/ärtsoppa/],
['Glaserad skinka med potatis','fl',/glaserad skinka/],
['Skinksmörgåstårta','fl',/skinksmörgås/],
['Kotletter i ugn med äpple','fl',/kotlett.*äpple/],
['Stekt sidfläsk med löksås','fl',/sidfläsk/],
['Krispig bacon och potatisgratäng','fl',/krispig bacon/],
['Pasta med bacon och ärtor','fl',/bacon.*ärtor/],
['Fläskfilégryta med paprika','fl',/fläskfilégryta/],
['Plankstek','fl',/plankstek/],
['Korv med bröd och coleslaw','fl',/korvbröd/],
['Tacopizza','fl',/tacopizza/]);
const NEW_WINTER=/stifado|rendang|rotfrukt|brysselkål|linssoppa|pumpa|ragu|hainan|chorizo|saag|bourguignon|ossobuco|moussaka|pastitsio|lammgryta|kålpudding|raggmunk|makhani|harira|fisksoppa|jansson|kroppkak|sin carne|jambalaya|ramen|pho|laksa|tom kha|massaman|biryani|tagine|fänkål/i;
const NEW_SUMMER=/sesam|niçoise|nicoise|satay|cajun|skagen|laxtacos|kokosfisk|piri|sushi bake|räkpasta|ceviche|fish tacos|poke|sushi|gado|falafel|souvlaki|gyros|teriyaki|jackfruit/i;
const recLink=t=>'https://www.google.com/search?q='+encodeURIComponent(t+' recept');
const gLink=t=>`<a class="glink" href="${recLink(t)}" target="_blank" rel="noopener" title="Sök på Google" aria-label="Sök på ${esc(t)} på Google"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6"/><path d="m20 20-5-5"/></svg></a>`;
let newPick=null;
const NEWCATS=['fl','f','n','k','v'];
function pickNew(pool,avoid){const out=[];for(const c of NEWCATS){const a=pool.filter(x=>x.c===c);const fresh=a.filter(x=>!avoid.includes(x.t));const src=fresh.length?fresh:a;if(src.length)out.push(src[Math.floor(Math.random()*src.length)].t);}return out;}
function newIdeaPool(){const txt=allMeals().map(x=>x.t.toLowerCase()).join('\n');const have=new Set(home.soon.map(x=>x.t.toLowerCase()));const M=today.getMonth();const summer=M>=4&&M<=7,winter=M>=10||M<=2;return NEWIDEAS.filter(([n,c,rx])=>!rx.test(txt)&&!have.has(n.toLowerCase())&&!(summer&&NEW_WINTER.test(n))&&!(winter&&NEW_SUMMER.test(n))).map(([n,c])=>({t:n,c}));}
function drawNewIdeas(){const el=$('#newid');if(!el)return;const pool=newIdeaPool();if(!pool.length){el.innerHTML='';return;}
  if(!newPick||newPick.length<1||newPick.some(t=>!pool.find(x=>x.t===t)))newPick=pickNew(pool,[]);
  const items=newPick.map(t=>pool.find(x=>x.t===t)).filter(Boolean);
  el.innerHTML=`<div class="idblock${ibCls('new')}" data-ib="new">${idHead('✨','Helt nya idéer','Aldrig lagat förut – en på varje protein','<button class="btn small" id="newMore" aria-label="Nya förslag">↻ Nya</button>','new')}<div class="card">${items.map(g=>`<div class="res"><div style="flex:1;min-width:0"><button class="link" data-dact="${esc(g.t)}" data-c="${g.c||''}"><div class="t">${esc(g.t)}</div></button><div class="meta" style="margin-top:2px">${guessKok(g.t)&&KOKN[guessKok(g.t)]?KOKN[guessKok(g.t)]+' · ':''}<a class="reclink" href="${recLink(g.t)}" target="_blank" rel="noopener">Recept ›</a></div></div>${g.c?pill(g.c):''}</div>`).join('')}</div></div>`;
  el.querySelectorAll('[data-newone]').forEach(b=>b.onclick=()=>{const t=b.dataset.newone;const old=pool.find(x=>x.t===t);const cur=new Set(newPick);const a=pool.filter(x=>x.c===(old&&old.c)&&!cur.has(x.t));if(!a.length){toast('Inga fler förslag i den kategorin just nu');return;}newPick[newPick.indexOf(t)]=a[Math.floor(Math.random()*a.length)].t;keepScroll(drawNewIdeas);});
  $('#newMore').onclick=()=>{const cur=new Set(newPick);const rest=pool.filter(x=>!cur.has(x.t));newPick=pickNew(pool,[...cur]);keepScroll(drawNewIdeas);};}
let forgPick=null;function pickForg(all,avoid){const out=[];for(const c of NEWCATS){const a=all.filter(g=>g.c===c);const f=a.filter(g=>!avoid.includes(g.key));const src=f.length?f:a;if(src.length)out.push(src[Math.floor(Math.random()*src.length)].key);}return out;}function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const IB_DEF={};try{if(!localStorage.getItem('ideaFoldV2')){const o=JSON.parse(localStorage.getItem('ideaFold')||'{}');delete o.week;localStorage.setItem('ideaFold',JSON.stringify(o));localStorage.setItem('ideaFoldV2','1');}}catch(e){}
function ibFold(k){try{const o=JSON.parse(localStorage.getItem('ideaFold')||'{}');return k in o?!!o[k]:!!IB_DEF[k];}catch(e){return !!IB_DEF[k];}}
function ibSet(k,v){try{const o=JSON.parse(localStorage.getItem('ideaFold')||'{}');o[k]=v?1:0;localStorage.setItem('ideaFold',JSON.stringify(o));}catch(e){}}
const ibCls=k=>ibFold(k)?' fold':'';
function idHead(ic,t,sub,btn,k){return `<div class="idhead"${k?` data-ibf="${k}"`:''}>${k?`<i class="idar">${ibFold(k)?'▸':'▾'}</i>`:''}<span class="idic">${ic}</span><div class="idtx"><h2>${t}</h2><p>${sub}</p></div>${btn||''}</div>`;}
function drawIdeer(){
  if(!ideaCat.length&&!ideaKok.length&&!ideaIng.length&&!ideaText.trim()){
    const liked=g=>{const r=rateOf(g.key);return r==='fav'||r==='ok'||kidLiked(g.key);};const forgAll=mainGroups().filter(g=>okSuggest(g)&&liked(g)&&weekAge(g.last)>52).sort((a,b)=>(rateOf(b.key)==='fav'?1:0)-(rateOf(a.key)==='fav'?1:0)||b.n-a.n);if(!forgPick||forgPick.some(k=>!forgAll.find(g=>g.key===k)))forgPick=pickForg(forgAll,[]);const forg=forgPick.map(k=>forgAll.find(g=>g.key===k)).filter(Boolean);
    drawNewIdeas();$('#ires').innerHTML='';const fg=$('#forg');if(fg){fg.innerHTML=forg.length?`<div class="idblock${ibCls('forg')}" data-ib="forg">${idHead('🕰️','Bortglömda rätter','Gamla favoriter, en på varje protein',forgAll.length>1?'<button class="btn small" id="forgMore" aria-label="Nya förslag">↻ Nya</button>':'','forg')}<div class="card">${forg.map(g=>dishRow(g)).join('')}</div></div>`:'';const fm=$('#forgMore');if(fm)fm.onclick=()=>{forgPick=pickForg(forgAll,forgPick);keepScroll(drawIdeer);};}return;}
  let groups=groupDishes(ideaFiltered());
  if(ideaSort==='recent')groups.sort((a,b)=>(b.last.y*100+b.last.w)-(a.last.y*100+a.last.w));
  if(ideaSort==='old')groups=groups.filter(g=>g.n>=2).sort((a,b)=>(a.last.y*100+a.last.w)-(b.last.y*100+b.last.w));
  if(ideaSort==='season'){const m=today.getMonth();groups=groups.map(g=>({...g,sn:g.all.filter(x=>Math.abs(weekMonth(x.y,x.w)-m)%11<=1).length})).filter(g=>g.sn>0).sort((a,b)=>b.sn-a.sn);}
  let h=`<div class="sortrow"><span>${groups.length} rätter</span><span>Sortera <select id="isort"><option value="count">Oftast lagade</option><option value="recent">Senast lagade</option><option value="old">Länge sedan</option><option value="season">Brukar lagas nu på året</option></select></span></div>`;
  h+=`<div class="card">${groups.slice(0,200).map(dishRow).join('')||'<div class="muted small">Inga rätter matchar.</div>'}</div>`;
  if(groups.length>200)h+=`<p class="hint">Visar de 200 första. Välj en kategori eller ingrediens för att smalna av.</p>`;
  $('#ires').innerHTML=h;
  $('#isort').value=ideaSort;$('#isort').onchange=e=>{ideaSort=e.target.value;drawIdeer();};
}
