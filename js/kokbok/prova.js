/* Prova: recept ni inte lagat än. En länk blir ett vanligt recept med märket untested; det syns bara här (och i sökningen)
   tills ni ätit rätten och gett den Bra eller Jättegott. Rätter utan länk ligger i home.soon (inte önskade) som enkla rader
   under "Utan länk" och blir recept när de får en länk. På gång finns inte längre: det som låg där flyttas hit (provaMigrate). */
// receptet är oprövat så länge märket finns. Familjens betyg på rätten räknas inte: Meatball subs hör till Köttbullar men är inte provat för att Köttbullar fått Bra.
// Märket försvinner bara när någon ger just det här receptet Bra eller Jättegott (provaRated sätter då tried)
function provaUntried(r){return !!(r&&r.untested);}
const provaIdeas=()=>(home.soon||[]).filter(x=>!soonIsWish(x)&&!x.link);
function provaItems(){return recItems().filter(it=>it.rec&&recHas(it.rec)&&provaUntried(it.rec,it.rate));}
// rätten har stått i matsedeln en dag som har passerat (efter att receptet sparades)
// senaste dag (före idag) då exakt den här rätten stod i matsedeln, eller tom sträng
function provaLastIso(t){const n=String(t||"").trim().toLowerCase(),td=isoDay();let b="";if(!n)return b;
  for(const W of allWeeks())for(const x of W.m){if(x[1]!=="m"||String(x[2]||"").trim().toLowerCase()!==n)continue;const iso=isoDay(addDays(isoMonday(W.y,W.w),x[0]));if(iso<td&&iso>b)b=iso;}return b;}
function provaAte(r){const p=provaLastIso(r.t);return !!p&&(!r.at||p>=isoDay(new Date(Number(r.at)||0)));}
// en länk blir ett recept: oprövat om rätten aldrig ätits, annars direkt i Kokboken. Finns länken redan används det receptet
// bara Tillbehör och Såser gissas: Kokbokens gissning tar Purjolökspaj för en sötsak
const r0pvSos=()=>{try{return localStorage.getItem('matsedel-pvsos1')==='1';}catch(e){return true;}};
const provaMeal=t=>{const g=rkGuessMeal(t);return g==='till'||g==='sos'?g:'middag';};
function provaAddLink(url,t,extra){extra=extra||{};const lk=soonLinkKey(url);
  const same=home.rec.find(z=>z.link&&soonLinkKey(z.link)===lk);if(same)return {r:same,dup:true};
  t=cap1(String(t||plSlugTitle(url)||'Nytt recept').trim()).slice(0,100);const k=famOf(t).key;
  // samma rätt med samma namn är en dubblett; ett nytt recept i en känd rätt (Meatball subs i Köttbullar) blir ett eget recept
  const ex0=recsOf(k).find(z=>z.t.toLowerCase()===t.toLowerCase())||null,ex=ex0||(recsOf(k).some(recHas)?null:recOf(k));if(ex&&recHas(ex)){if(!ex.link){ex.link=url;ex.mt=Date.now();saveHome('rec');}return {r:ex,dup:true};}
  const r=ex||{k,t,tags:[]};Object.assign(r,{t:r.t||t,link:url,note:extra.note||r.note||'',own:true,meal:r.meal||provaMeal(t),// Tillbehör och Såser gissas från namnet
    rv:r.rv||catFor(t)||'',at:Date.now()});
  if(extra.img&&extra.img.length)r.img=[...extra.img];
  if(extra.kok===true||provaLastIso(t))delete r.untested;else r.untested=true;
  if(!ex)home.rec.push(r);saveHome('rec');try{rkVer++;}catch(e){}return {r};}
// namnet från sidan, eller från adressen om sidan inte gav något vettigt
function provaTitle(t,url){t=String(t||'').trim();return cap1(t&&!PROVA_BAD.test(t)&&!/^https?:/i.test(t)?t:plSlugTitle(url)||'Nytt recept').slice(0,100);}
// hämtar rättens namn från sidan innan receptet sparas (faller tillbaka på adressen)
async function provaLinkTitle(url){try{const p=await rfFetchPage(url);const t=delTitle((p.p&&p.p.title)||p.title,url);return t&&!PROVA_BAD.test(t)?t:plSlugTitle(url);}catch(e){return plSlugTitle(url);}}
const PROVA_BAD=/^[^a-zåäöéèü0-9]|matinspiration|startsida|kunde inte hittas|hittades inte|not found|\b404\b|page not|error|access denied|forbidden|just a moment|attention required/i;// felsidor ger inget namn
// Att prova med länk och allt under På gång blir recept, en gång
function provaMigrate(){if(!canWrite||!home||!home.soon)return;let ch=false;
  for(const x of [...home.soon]){if(soonIsWish(x)||!(x.pg||x.link))continue;const k=famOf(x.t).key;const r0=provaRec(x)||recOf(k);
    if(r0&&recHas(r0)){wishToRec(r0.t,x.link,x.note);if(x.img&&x.img.length&&!(r0.img||[]).length)r0.img=[...x.img];}
    else{const r=r0||{k,t:x.t,tags:[]};Object.assign(r,{link:okLink(x.link||'')||'',note:x.note||'',ing:x.ing||'',steps:x.steps||'',port:String(x.port||'4'),own:true,meal:'middag',rv:x.c||catFor(x.t)||'',at:Date.now()});
      if(x.min)r.time=x.min+' min';if(x.img&&x.img.length)r.img=[...x.img];if(!provaLastIso(x.t))r.untested=true;if(!r0)home.rec.push(r);}
    home.soon=home.soon.filter(z=>z!==x);ch=true;}
  if(ch)saveHome('soon');
  // engångslagning: märket togs felaktigt bort när rätten i familjen (t.ex. Köttbullar) hade betyg. Ett länkrecept som aldrig ätits under sitt eget namn
  // och inte fått eget betyg (tried) blir oprövat igen; pvfix gör att det bara sker en gång per recept, även på andra enheter
  let cr=ch;for(const r of home.rec||[])if(!r.untested&&!r.tried&&!r.pvfix&&r.link&&/^(fav|ok)$/.test(rateOf(r.k)||rateOf(famOf(r.t).key))&&!provaLastIso(r.t)){r.untested=true;r.pvfix=1;cr=true;}
  // oprövade recept som sparades som middag men heter som ett tillbehör eller en sås får rätt måltid (t.ex. Hasselbackspotatis → Tillbehör)
  for(const r of home.rec||[])if(r.untested&&(r.meal||'middag')==='middag'&&!(r.meals&&r.meals.length>1)){const g=provaMeal(r.t);if(g!=='middag'){r.meal=g;if(r.meals)r.meals=[g];cr=true;}}
  // en gång: rätter som hamnade i Såser bara för att namnet slutar på sås (Oxfilé & balsamicosås, köttfärssås) blir middag igen
  if(!r0pvSos()){for(const r of home.rec||[])if(r.untested&&r.meal==='sos'&&provaMeal(r.t)==='middag'){r.meal='middag';if(r.meals)r.meals=r.meals.map(x=>x==='sos'?'middag':x);cr=true;}if((home.rec||[]).length)try{localStorage.setItem('matsedel-pvsos1','1');}catch(e){}}
  if(cr){saveHome('rec');try{rkVer++;}catch(e){}}}
let pvCat='';// vald kategori i Prova (samma piller som i Kokboken, bara de som har något här)
const PV_SORT=[['ny','Senast tillagd'],['gl','Äldst tillagd'],['ao','A–Ö']];let pvSort=null;// sorteringen i Prova (sparas i localStorage)
const PV_CATS=['c:k','c:n','c:fl','c:f','c:v','m:till','m:sos','m:bak','m:sott','m:frukost','m:plock'];
const pvIn=(it,k)=>k.startsWith('c:')?rkHasRv(it,k.slice(2)):rkInMeal(it,k.slice(2));
const pvIdeaIn=(x,k)=>k==='c:'+(x.c||catFor(x.t)||'');
let pvQ='';// sökningen i Prova
const pvLc=s=>String(s||'').toLowerCase();
// Lägger en länk i Prova (eller önskar den också, som i plusbladet). Returnerar när det är klart
async function provaAddUrl(url,name,wish,after){toast('Läser in …');const t=name||await provaLinkTitle(url);const snapS=JSON.stringify(home.soon);
  const o=provaAddLink(url,t);let w=false;if(wish){w=onWishAdd(o.r.t,{link:url});if(w)saveHome('soon',true);}after();
  if(o.dup&&!w){toast(o.r.t+(provaUntried(o.r,rateOf(o.r.k))?' ligger redan i Prova':' finns redan i Kokboken'));return;}
  toastUndo(o.r.t+(wish?' önskad':'')+(o.dup?'':o.r.untested?(wish?' och lagd i Prova':' lagd i Prova'):(wish?' och sparad i Kokboken':' sparad i Kokboken')),()=>{if(!o.dup){home.rec=home.rec.filter(z=>z!==o.r);saveHome('rec');try{rkVer++;}catch(e){}}if(w){home.soon=JSON.parse(snapS);saveHome('soon',true);}after();});}
// En rätt utan länk hamnar under Utan länk
function provaAddText(s,after){const t=cap1(String(s).trim()).slice(0,100);if(!t)return false;if(soonAdd(t,'',{kind:'ny',w:0})){saveHome('soon');after();toast(t+' lagd i Prova');return true;}return false;}
const provaUrlIn=s=>{const um=String(s||'').match(/https?:\/\/\S+|www\.\S+/i);if(!um)return null;const url=okLink(/^www\./i.test(um[0])?'https://'+um[0]:um[0].replace(/[)\].,!?»"']+$/,''));return url?{url,name:String(s).replace(um[0],'').trim()}:{bad:true};};
// + i Prova: klistra in en länk (Lägg i Prova förvalt, Önska den) eller skriv en rätt, och Skriv ett eget recept
function provaAddSheet(after){const bg=sheetModal(`<h2>Lägg i Prova</h2><input id="pvA" placeholder="Klistra in en länk eller skriv en rätt" autocomplete="off" enterkeyhint="done" maxlength="400" style="width:100%;box-sizing:border-box"><div class="pv-ab"><button type="button" class="btn primary" id="pvAok">Lägg i Prova</button><button type="button" class="btn" id="pvAw" hidden>Önska den</button></div><button type="button" class="pv-aown" id="pvAown">Skriv ett eget recept</button>`,'Lägg i Prova');
  const inp=bg.querySelector('#pvA'),w=bg.querySelector('#pvAw');setTimeout(()=>inp.focus(),60);
  inp.oninput=()=>{const u=provaUrlIn(inp.value);w.hidden=!(u&&u.url);};
  const ok=wish=>{const s=inp.value.trim();if(!s){inp.focus();return;}const u=provaUrlIn(s);if(u&&u.bad){toast('Länken ser inte rätt ut');inp.focus();return;}
    bg.remove();if(u)provaAddUrl(u.url,u.name,wish,after);else provaAddText(s,after);};
  bg.querySelector('#pvAok').onclick=()=>ok(false);w.onclick=()=>ok(true);inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();ok(false);}};
  bg.querySelector('#pvAown').onclick=()=>{bg.remove();openRecipeAdd({});};}
function renderProva(v){provaMigrate();
  // överst samma sökrad som i Kokboken: rutan söker i Prova, + lägger till. En länk som klistras in i rutan läggs i Prova direkt
  v.innerHTML=`<div class="rk2-top pv-top"><label class="rk-search rk2-s"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="m21 21-6-6"/></svg><input id="pvIn" type="search" placeholder="Sök i Prova" autocomplete="off" enterkeyhint="search" value="${esc(pvQ)}"></label>${canWrite?'<button type="button" class="rk2-prova rk2-new" id="pvNew" aria-label="Lägg i Prova"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>':''}</div><div id="pvBody"></div>`;
  const B=v.querySelector('#pvBody');
  const draw=()=>{const y0=window.scrollY;const q=pvLc(pvQ.trim());const R0=provaItems(),N0=provaIdeas().slice().reverse();
    const cats=PV_CATS.filter(k=>R0.some(it=>pvIn(it,k))||N0.some(x=>pvIdeaIn(x,k)));if(pvCat&&!cats.includes(pvCat))pvCat='';
    if(pvSort==null){try{pvSort=localStorage.getItem('matsedel-pvsort')||'ny';}catch(e){pvSort='ny';}}
    const hitR=it=>!q||pvLc(it.t).includes(q)||pvLc(it.rec.link&&soonHost(it.rec.link)).includes(q),hitN=x=>!q||pvLc(x.t).includes(q)||pvLc(x.note).includes(q);
    const R=(pvCat?R0.filter(it=>pvIn(it,pvCat)):R0.slice()).filter(hitR).sort(pvSort==='ao'?(a,b)=>a.t.localeCompare(b.t,'sv'):pvSort==='gl'?(a,b)=>(a.add||0)-(b.add||0)||a.t.localeCompare(b.t,'sv'):(a,b)=>(b.add||0)-(a.add||0)||a.t.localeCompare(b.t,'sv')),N=(pvCat?N0.filter(x=>pvIdeaIn(x,pvCat)):N0).filter(hitN);const chX=(v.querySelector('.pv-ch')||{}).scrollLeft||0;
    setHeader('📖 Kokboken',''); // Prova är ett läge i Kokboken: reglaget Kokboken | Prova ligger i sidhuvudet (sidhuvud.js)
    // samma kort som i Kokboken (bilden överst, titeln under med kategori och sidan receptet kommer från); bara Ätit, inget betyg får ett piller
    const card=it=>{const ate=provaAte(it.rec);const pc=(it.cs||[]).map(c=>(RK_IC.find(z=>z[0]==='c:'+c)||[])[2]).find(Boolean);const meta=[pc,...rkSubMeals(it),it.rec.link?soonHost(it.rec.link):''].filter(Boolean).join(' · ');
      return `<button type="button" class="rk-gc rk-gc2 pv-gc" data-pvgo="${esc(it.key)}">${rkThumb(it,false,false,ate?'<span class="pv-bd ate">Ätit, inget betyg</span>':'')}<span class="rk-gt"><b>${esc(it.t)}</b>${meta?`<small>${esc(meta)}</small>`:''}</span></button>`;};
    const lab=k=>(RK_IC.find(z=>z[0]===k)||[])[2]||k;
    const sl=(PV_SORT.find(s=>s[0]===pvSort)||PV_SORT[0])[1];
    const pills=(cats.length>1?`<div class="rk2-ch pv-ch"><button type="button" class="rk-pl${pvCat?'':' on'}" data-pvc="">Alla</button>${cats.map(k=>`<button type="button" class="rk-pl${k===pvCat?' on':''}" data-pvc="${k}">${esc(lab(k))}</button>`).join('')}</div>`:'')+(R.length+N.length?`<div class="rk2-bar pv-bar"><span>${R.length} recept${N.length?' · '+N.length+' utan länk':''}</span>${R.length>1?`<span class="rk2-bt"><button type="button" class="rk2-sort" data-pvsort>Sortera: ${sl} ▾</button></span>`:''}</div>`:'');
    const idea=x=>{const s=[x.by&&!fbMine(x.by)?fbNm(x.by)+' vill prova':'',x.note||''].filter(Boolean).join(' · ');return `<div class="pv-r">${dartHTML(x.t,x.c||'','wr-art')}<button type="button" class="pv-rt" data-soonedit="${x.id}"><b>${esc(x.t)}</b>${s?`<small>${esc(s)}</small>`:''}</button>${canWrite?`<button type="button" class="pv-al" data-pvlink="${x.id}">${PL_IC&&PL_IC.lank?plSvg(PL_IC.lank):''}Lägg till länk</button>`:''}</div>`;};
    B.innerHTML=`${pills}${R.length?`<div class="rk-grid pv-grid">${R.map(card).join('')}</div>`:''}
    ${N.length?`<div class="pv-h"><b>Utan länk</b><span>blir recept när de får en länk</span></div><div class="pv-list">${N.map(idea).join('')}</div>`:''}
    ${q&&!R.length&&!N.length?`<p class="hint pv-em">Inget i Prova heter så.</p>${canWrite?`<button type="button" class="pv-addq" data-pvaddq>+ Lägg ${esc(cap1(pvQ.trim()))} i Prova</button>`:''}`:!R0.length&&!N0.length?'<p class="hint pv-em">Tryck på + för att klistra in en länk till ett recept ni vill prova, eller skriva namnet på en rätt.</p>':q?'':`<p class="pv-tip">Flytta ett recept till Kokboken från receptsidan när ni har provat det.</p>`}`;
    bindSoon(B,draw);{const ch=v.querySelector('.pv-ch');if(ch)ch.scrollLeft=chX;}window.scrollTo(0,y0);};
  const clearQ=()=>{pvQ='';const i=v.querySelector('#pvIn');if(i)i.value='';draw();};
  v.onclick=e=>{const t=e.target;let b;
    if(t.closest('#pvNew')){provaAddSheet(clearQ);return;}
    if(t.closest('[data-pvaddq]')){provaAddText(pvQ,clearQ);return;}
    if(b=t.closest('[data-pvc]')){pvCat=b.dataset.pvc;draw();return;}
    if(t.closest('[data-pvsort]')){const bg=sheet(`<h2>Sortera</h2><div class="hl-mlist">${PV_SORT.map(([k,l])=>`<button type="button" class="hl-mi" data-pvsk="${k}"><span>${l}${pvSort===k?' ✓':''}</span></button>`).join('')}</div><div class="tagbtns"><button class="btn" data-close>Stäng</button></div>`,'Sortera');bg.querySelectorAll('[data-pvsk]').forEach(x=>x.onclick=()=>{pvSort=x.dataset.pvsk;try{localStorage.setItem('matsedel-pvsort',pvSort)}catch(e){}bg.remove();draw();});return;}
    if(b=t.closest('[data-pvgo]')){go(slug(b.dataset.pvgo));return;}
    if(b=t.closest('[data-pvlink]')){const x=home.soon.find(z=>z.id===b.dataset.pvlink);if(!x)return;
      const bg=sheetModal(`<h2>Länk till ${esc(x.t)}</h2><input id="pvL" type="url" inputmode="url" placeholder="Klistra in länken" style="width:100%;box-sizing:border-box"><div class="tagbtns" style="margin-top:12px"><button class="btn" data-close>Avbryt</button><button class="btn primary" id="pvLok">Spara som recept</button></div>`,'Lägg till länk');
      const inp=bg.querySelector('#pvL');setTimeout(()=>inp.focus(),60);
      const ok=()=>{let l=inp.value.trim();if(l&&!/^https?:\/\//i.test(l))l='https://'+l;const url=okLink(l);if(!url){toast('Länken ser inte rätt ut');inp.focus();return;}
        const o=provaAddLink(url,x.t,{note:x.note,img:x.img});home.soon=home.soon.filter(z=>z!==x);saveHome('soon');bg.remove();draw();toast(o.dup?'Länken lades på '+o.r.t:x.t+' är nu ett recept i Prova');};
      bg.querySelector('#pvLok').onclick=ok;inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();ok();}};
      const c=bg.querySelector('[data-close]');if(c)c.onclick=()=>bg.remove();return;}};
  // Sökningen: listan ritas om medan man skriver. En inklistrad länk läggs i Prova direkt (som + och Lägg i Prova)
  v.oninput=e=>{if(e.target.id!=='pvIn')return;const s=e.target.value,u=provaUrlIn(s);
    if(u&&u.url&&canWrite){e.target.value='';pvQ='';e.target.blur();provaAddUrl(u.url,u.name,false,draw);return;}pvQ=s;draw();};
  v.onkeydown=e=>{if(e.key==='Enter'&&e.target.id==='pvIn'){e.preventDefault();e.target.blur();}};
  draw();}
// betyget på ett recept i Prova: ingenting flyttas av sig självt. Bra eller Jättegott frågar om det ska flyttas till Kokboken (provaAskMove), Inte igen om det ska bort.
// Bara receptet som fick betyget (samma namn, eller receptsidan man står på) räknas, inte andra recept i samma rätt
function provaRated(k,r,t){if(!canWrite||!r)return;const lc=s=>String(s||'').trim().toLowerCase(),pg=(location.hash||'').slice(1);
  const L=(typeof recsOf==='function'?recsOf(k):[recOf(k)]).filter(x=>x&&x.untested&&(lc(x.t)===lc(t)||pg==='ratt-'+slug(x.k)));if(!L.length)return;
  if(r!=='no'){provaAskMove(L[0]);return;}
  const R=L[0];const bg=sheetModal(`<h2>Ta bort ${esc(R.t)}?</h2><p class="hint">Ni ville inte laga den igen. Receptet ligger kvar i Prova om ni behåller det.</p><div class="tagbtns"><button class="btn" data-close>Behåll</button><button class="btn primary" id="pvDelOk">Ta bort receptet</button></div>`);
  bg.querySelector('#pvDelOk').onclick=()=>{bg.remove();const onIt=(location.hash||'').slice(1)==='ratt-'+slug(R.k);for(const x of L)Recipes.remove(x);toast(R.t+' är borttaget');if(onIt)go('prova');else keepScroll(render);};}
// Hämta receptet: ett recept som bara är en länk får ingredienser och steg från sidan
document.addEventListener('click',async e=>{const b=e.target.closest&&e.target.closest('[data-pvfetch]');if(!b||!canWrite)return;e.preventDefault();
  const r=home.rec.find(x=>x.k===b.dataset.pvfetch&&x.link);if(!r)return;b.disabled=true;b.textContent='Hämtar receptet …';
  let p=null;try{p=await rfFetchRecipe(r.link);}catch(err){}
  if(!p||!(p.ing&&p.ing.length||p.steps)){b.disabled=false;b.textContent='Hämta receptet';toast('Receptet gick inte att hämta. Öppna länken och klistra in texten under Redigera.',4500);return;}
  const old={ing:r.ing,steps:r.steps,port:r.port,time:r.time};
  r.ing=p.ing.map(rfClean).filter(Boolean).join('\n');r.steps=(p.steps||'').split('\n').map(x=>rfStripNum(rfClean(x))).filter(Boolean).join('\n');
  if(p.port&&!r.port)r.port=String(p.port);if(p.min&&!r.time)r.time=p.min+' min';saveHome('rec');try{rkVer++;}catch(err){}keepScroll(render);
  toastUndo('Receptet är hämtat',()=>{Object.assign(r,old);for(const x in old)if(old[x]===undefined)delete r[x];saveHome('rec');keepScroll(render);});});
// Flytta till Kokboken: det enda som tar ett recept ur Prova (knappen överst på receptkortet och frågan efter Bra eller Jättegott)
function provaMove(r){if(!canWrite||!r||!r.untested)return;delete r.untested;r.tried=1;saveHome('rec');try{rkVer++;}catch(e){}keepScroll(render);
  toastUndo(r.t+' finns nu i Kokboken',()=>{r.untested=true;delete r.tried;saveHome('rec');try{rkVer++;}catch(e){}keepScroll(render);});}
function provaAskMove(r){if(!r)return;const d=document.createElement('div');d.className='toast act';d.innerHTML='<span></span><button type="button">Flytta</button>';
  d.firstChild.textContent='Flytta '+r.t+' till Kokboken?';document.querySelectorAll('.toast').forEach(x=>x.remove());document.body.appendChild(d);
  const t=setTimeout(()=>d.remove(),7000);d.querySelector('button').onclick=()=>{clearTimeout(t);d.remove();provaMove(r);};}
function provaStripHTML(r){if(!r||!r.untested)return '';return `<div class="pv-strip"><span>${esc(r.t)} ligger i Prova</span>${canWrite?`<button type="button" class="pv-del" data-pvdel="${esc(r.k)}" data-pvmt="${esc(r.t)}">Ta bort</button><button type="button" data-pvmove="${esc(r.k)}" data-pvmt="${esc(r.t)}">Flytta till Kokboken</button>`:''}</div>`;}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-pvmove]');if(!b)return;e.preventDefault();
  provaMove(home.rec.find(x=>x.k===b.dataset.pvmove&&x.t===b.dataset.pvmt&&x.untested));});
// Idéer som just planerats in: finns receptet redan försvinner idén (länk och anteckning följer med), annars ligger den kvar i Prova
function soonPlanned(ids){let ch=false;home.soon=home.soon.filter(s=>{if(!ids.has(s.id)||soonIsWish(s))return true;ch=true;const r=provaRec(s);if(r&&recHas(r)){wishToRec(s.t,s.link,s.note);return false;}return true;});if(ch)saveHome('soon');}
// Ta bort ur Prova (knappen i remsan på receptsidan): frågar först, sedan tillbaka till Prova
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-pvdel]');if(!b||!canWrite)return;e.preventDefault();
  const R=home.rec.find(x=>x.k===b.dataset.pvdel&&x.t===b.dataset.pvmt&&x.untested);if(!R)return;
  const bg=sheetModal(`<h2>Ta bort ${esc(R.t)}?</h2><p class="hint">Receptet försvinner ur Prova. Det går inte att ångra.</p><div class="tagbtns"><button class="btn" data-close>Behåll</button><button class="btn primary" id="pvDelOk">Ta bort receptet</button></div>`);
  bg.querySelector('#pvDelOk').onclick=()=>{bg.remove();Recipes.remove(R);toast(R.t+' är borttaget');go('prova');};});
