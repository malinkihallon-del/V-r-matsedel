/* Kokboken: lägg till och redigera recept */
// Nytt recept öppnas alltid som blad nerifrån med × (inte som ruta överst på sidan). o.link: bara en rad för en länk.
// Utkast: det som skrivs i rutan Nytt recept sparas medan man skriver och visas som kort i Kokboken tills receptet sparas eller slängs.
// Utkasten ligger i home.draft ([{id,t,ts}]) och delas med familjen via synken. Medan man skriver sparas det först när man slutat skriva en stund.
const RA_DK='matsedel-recept-utkast',RA_DK2='matsedel-recept-utkast2'; // gamla utkast på den här telefonen flyttas in första gången
function raDrafts(){if(!Array.isArray(home.draft))home.draft=[];
  try{let L=JSON.parse(localStorage.getItem(RA_DK2)||'[]')||[];const old=localStorage.getItem(RA_DK);if(old&&old.trim())L.unshift({id:uid(),t:old,ts:Date.now()});
    if(localStorage.getItem(RA_DK2)!==null||old!==null){L=(Array.isArray(L)?L:[]).filter(x=>x&&x.id&&String(x.t||'').trim()&&!home.draft.some(z=>z.id===x.id));if(L.length){home.draft.push(...L.map(x=>({id:String(x.id),t:String(x.t),ts:+x.ts||Date.now()})));saveHome('draft');}localStorage.removeItem(RA_DK2);localStorage.removeItem(RA_DK);}}catch(e){}
  return home.draft.filter(x=>x&&x.id&&String(x.t||'').trim()).sort((a,b)=>(b.ts||0)-(a.ts||0));}
function raDraftGet(id){const d=raDrafts().find(x=>x.id===id);return d?d.t:'';}
let raDT=0;
function raDraftSet(id,t,lazy){if(!id)return;raDrafts();const L=home.draft.filter(x=>x.id!==id);if(t&&t.trim())L.unshift({id,t,ts:Date.now()});home.draft=L;
  clearTimeout(raDT);if(lazy){homeDirty.draft=true;raDT=setTimeout(()=>{raDT=0;saveHome('draft');},1500);}else{raDT=0;saveHome('draft');}}
function raDraftFlush(){if(raDT){clearTimeout(raDT);raDT=0;saveHome('draft');}}
addEventListener('pagehide',raDraftFlush);document.addEventListener('visibilitychange',()=>{if(document.hidden)raDraftFlush();});const RA_X='<button type="button" class="sh-x" data-close aria-label="Stäng"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
function openRecipeAdd(o){o=o||{};const bg=sheetModal('','Nytt recept');{const r0=bg.remove;bg.remove=function(){raDraftFlush();const x=r0.call(this);if(route.view==='recept'&&!editing)setTimeout(()=>{if(!document.querySelector('.sheetbg:not(.sheetbg-g),.ie-card,.rfinline'))keepScroll(()=>render0());},0);return x;};}/* Kokboken ritas om så att utkastkortet syns */const sh=bg.querySelector('.sheet');sh.classList.add('tall','ra-sheet');
  let P=null,conn=true,unt=!o.kok;// Spara i Kokboken: receptet är inte märkt Inte provat
  const EN_RX=/\b(the|and|cups?|tbsp|tsp|large|chopped|minced|into|with|until|heat|add)\b/gi;
  const allTx=()=>P?[P.title,...P.ing,P.steps].join('\n'):'';
  const matchG=()=>{const k=o.forceKey||famOf(P.title||o.title||'').key;const g=mGroups().find(x=>x.key===k);return g?{k,t:g.t,n:g.n}:o.forceKey?{k,t:o.title,n:0}:null;};
  const step1=()=>{sh.classList.add('has-x');sh.innerHTML=RA_X+`<h2>${o.title?'Recept till '+esc(o.title):o.link?'Recept från en länk':'Nytt recept'}</h2>${o.link?'<input id="raT" type="url" class="ra-in ra-url" placeholder="https://…" autocomplete="off" enterkeyhint="go"><div class="ra-hint">Klistra in adressen till receptet.</div>':'<textarea id="raT" rows="6" class="ra-in" placeholder="Klistra in en länk eller receptets text …"></textarea><div class="ra-hint">Kopiera hela receptet (eller länken) och klistra in här.</div>'}<div id="raMsg" class="ra-err"></div><button type="button" class="btn primary ra-go" id="raGo" disabled>Läs in receptet</button><button type="button" class="ra-own" id="raOwn">eller skriv eget ›</button>`;
    const T=sh.querySelector('#raT'),G=sh.querySelector('#raGo'),M=sh.querySelector('#raMsg');const own=!o.title&&!o.link&&!o.forceKey; // bara vanliga Nytt recept har utkast
    const did=own?(o.draftId||uid()):null;if(own){const d=raDraftGet(did);if(d){T.value=d;G.disabled=false;}}
    T.oninput=()=>{G.disabled=!T.value.trim();if(own)raDraftSet(did,T.value,1);};
    sh.querySelector('#raOwn').onclick=()=>{bg.remove();openRecipeForm({src:null,kind:'rec',title:o.title,forceKey:o.forceKey,after:o.after});};
    G.onclick=async()=>{const txt=T.value.trim();if(!txt)return;M.textContent='';
      if(/^https?:\/\/\S+$/i.test(txt)){G.disabled=true;G.textContent='Hämtar receptet…';const p=await rfFetchRecipe(txt);G.disabled=false;G.textContent='Läs in receptet';
        if(p&&(p.ing.length||p.steps)){P={title:o.title||rfTitleName(p.title||''),ing:p.ing.map(rfClean).filter(Boolean),steps:(p.steps||'').split('\n').map(x=>rfStripNum(rfClean(x))).filter(Boolean).join('\n'),port:p.port||'',min:p.min||0,link:txt,drop:[]};}
        else{M.textContent='Länkar kan inte hämtas härifrån. Kopiera texten på receptsidan och klistra in den här i stället.';return;}}
      else{const p=parseRecipeText(txt);if(!p||(!p.ing.length&&!p.steps)){M.textContent='Jag hittade inget recept i texten. Ta med ingredienser och instruktioner.';return;}
        P={title:o.title||rfTitleName(p.title||''),ing:p.ing.map(rfClean).filter(Boolean),steps:(p.steps||'').split('\n').map(x=>rfStripNum(rfClean(x))).filter(Boolean).join('\n'),port:p.port||'',min:p.min||0,link:p.link||o.srcLink||'',drop:p.drop||[]};}
            P.did=did;{const en=(allTx().match(EN_RX)||[]).length;if(en<8){bg.remove();openRecipeForm({src:null,kind:'rec',title:o.title||P.title,forceKey:o.forceKey,after:o.after,prefill:P,draft:did});return;}}
      step2();};
    setTimeout(()=>T.focus(),80);};
  const step2=()=>{const g=matchG();    const host=P.link?P.link.replace(/^https?:\/\/(www\.)?/,'').split('/')[0]:'';const meta=[P.port?P.port+' portioner':'',P.min?P.min+' min':'',host].filter(Boolean).join(' · ');
    sh.innerHTML=`<div class="ra-h"><button type="button" class="hl-fmb" id="raBack">‹ Tillbaka</button><b>Granska</b><span></span></div>
    <div class="ra-card"><input class="ra-title" id="raTitle" value="${esc(P.title)}" placeholder="Vad heter receptet?" aria-label="Receptets namn"><div class="rf-quick"><button type="button" class="rf-qb" id="raCase">Aa<span>Rätta versaler</span></button><button type="button" class="rf-qb${unt?' on':''}" id="raUnt" aria-pressed="${unt?'true':'false'}"><span>Inte testad än</span></button></div>${meta?`<div class="ra-meta">${esc(meta)}</div>`:''}
    ${g?`<button type="button" class="ra-conn${conn?' on':''}" id="raConn"><span>Koppla till <b>${esc(g.t)}</b>${g.n?` · lagad ${g.n} ${g.n===1?'gång':'gånger'}`:''}</span><i>${conn?'✓':''}</i></button>`:''}
    <div class="ra-sec"><b>Ingredienser · ${P.ing.filter(x=>!/^#/.test(x)).length}</b><button type="button" class="gf-lnk" data-raedit>Ändra</button></div>${P.ing.map(x=>`<div class="ra-ing">${esc(x)}</div>`).join('')||'<div class="muted small">Inga hittades</div>'}
    <div class="ra-sec"><b>Gör så här · ${P.steps.split('\n').filter(x=>x&&!/^#/.test(x)).length} steg</b><button type="button" class="gf-lnk" data-raedit>Ändra</button></div>${(()=>{let rn=0;return P.steps.split('\n').filter(Boolean).map(x=>/^#/.test(x)?`<div class="ra-sh">${esc(x.replace(/^#+\s*/,''))}</div>`:`<div class="ra-st"><b>${++rn}</b><span>${esc(x)}</span></div>`).join('')||'<div class="muted small">Inga steg hittades</div>';})()}${(P.drop||[]).length?`<div class="ra-drop"><div class="ra-sec"><b>Såg inte med</b><span class="muted small">Tryck + för att ta med som steg</span></div>${P.drop.map((x,i)=>`<div class="ra-dr"><span>${esc(x)}</span><button type="button" data-radrop="${i}" aria-label="Ta med som steg">+</button></div>`).join('')}</div>`:''}</div>
    <div class="hl-stk"><button type="button" class="btn primary" id="raSave" style="width:100%">Spara recept</button></div>`;sh.scrollTop=0;
    const ti=sh.querySelector('#raTitle');ti.oninput=()=>{P.title=ti.value;};ti.onchange=()=>{if(!o.forceKey)step2();};
    sh.querySelectorAll('[data-radrop]').forEach(x=>x.onclick=()=>{const i=+x.dataset.radrop,l=P.drop[i];if(l==null)return;P.drop.splice(i,1);P.steps=(P.steps?P.steps+'\n':'')+l;const y=sh.scrollTop;step2();sh.scrollTop=y;});
    sh.querySelector('#raCase').onclick=()=>{P.title=rfTitleName(P.title);ti.value=P.title;};sh.querySelector('#raUnt').onclick=()=>{unt=!unt;const y=sh.scrollTop;step2();sh.scrollTop=y;};
    sh.querySelector('#raBack').onclick=step1;const c=sh.querySelector('#raConn');if(c)c.onclick=()=>{conn=!conn;step2();};
    sh.querySelectorAll('[data-raedit]').forEach(x=>x.onclick=()=>{const g2=matchG();bg.remove();openRecipeForm({src:{t:P.title,ing:P.ing.join('\n'),steps:P.steps,port:P.port?String(P.port):'4',time:rfTimeFromMin(P.min),link:P.link||'',untested:unt},kind:'rec',title:P.title,forceKey:conn&&g2?g2.k:o.forceKey,after:o.after});});
    sh.querySelector('#raSave').onclick=()=>{const t0=cap1(String(P.title||'').trim()).slice(0,100);if(!t0){toast('Skriv vad receptet heter');ti.focus();return;}const g2=matchG();const k=conn&&g2?g2.k:famOf(t0).key;
      const prev=home.rec.find(x=>x.k===k&&!(x.ing||x.steps))||null;const meal=g2&&conn?'middag':rkGuessMeal(t0);
      const n={...(prev||{}),k,t:t0,tags:(prev&&prev.tags)||[],own:true,meal,rv:(prev&&prev.rv)||catFor(t0)||'',kok:(prev&&prev.kok)||KOK_MAP[guessKok(t0)]||'',port:String(P.port||'4').slice(0,10),time:rfTimeFromMin(P.min),ing:P.ing.join('\n').slice(0,3000),steps:P.steps.slice(0,5000),link:okLink(P.link||'')||(prev&&prev.link)||'',note:(prev&&prev.note)||''};if(unt)n.untested=true;else delete n.untested;
      if(!n.at)n.at=Date.now();home.rec=home.rec.filter(x=>x!==prev);home.rec.push(n);saveHome('rec');try{rkVer++;}catch(e){}if(P&&P.did)raDraftSet(P.did,'');
      sh.innerHTML=`<div class="ra-done"><div class="ra-ok"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div><h2>Sparat i Kokboken</h2><p>${g2&&conn&&g2.n?`Receptet ligger nu på ${esc(g2.t)}, bredvid de ${g2.n} gånger ni lagat den.`:'Receptet finns nu i Kokboken.'}</p><button type="button" class="btn primary" id="raOpen" style="width:100%">Öppna receptet</button></div>`;
      sh.querySelector('#raOpen').onclick=()=>{bg.remove();if(o.after&&o.forceKey)o.after();else go(slug(k));};};};
  /* Dela till appen (dela.js): receptet är redan hämtat, så Granska visas direkt */
  if(o.pre){const p=o.pre;P={keepT:!!o.name,title:o.name?cap1(o.name):rfTitleName(p.title||''),ing:p.ing.map(rfClean).filter(Boolean),steps:(p.steps||'').split('\n').map(x=>rfStripNum(rfClean(x))).filter(Boolean).join('\n'),port:p.port||'',min:p.min||0,link:o.url||'',drop:p.drop||[]};
    if((allTx().match(EN_RX)||[]).length<8){bg.remove();openRecipeForm({src:null,kind:'rec',title:P.title,after:o.after,prefill:P});return;}step2();}
  else step1();}
function openRecipeImport(onApply){const bg=sheet(`<h2>✨ Importera recept</h2><p class="hint" style="margin-top:0">Klistra in en webbadress eller hela receptet som text, så fyller jag i formuläret åt dig.</p><textarea id="riT" rows="10" class="qeinput" placeholder="https://…  eller klistra in hela recepttexten här" style="width:100%;box-sizing:border-box"></textarea><div id="riMsg" class="hint"></div><div class="tagbtns"><button class="btn" data-close>Avbryt</button><button class="btn primary" id="riGo">Tolka recept</button></div>`,'Importera recept');
  bg.querySelector('.sheet').classList.add('tall');const T=bg.querySelector('#riT'),M=bg.querySelector('#riMsg'),B=bg.querySelector('#riGo');setTimeout(()=>T.focus(),60);
  B.onclick=async()=>{const txt=T.value.trim();if(!txt){T.focus();return;}
    if(/^https?:\/\/\S+$/i.test(txt)){B.disabled=true;M.textContent='Hämtar receptet…';const p=await rfFetchRecipe(txt);B.disabled=false;
      if(p&&(p.ing.length||p.steps)){bg.remove();onApply({...p,link:txt},'✨ Receptet hämtades från sidan. Kolla att allt stämmer.');}
      else{bg.remove();onApply({link:txt},'Sajten tillät inte automatisk hämtning – kopiera bara texten på receptsidan och klistra in den här så delar jag upp den åt dig!');}return;}
    const p=parseRecipeText(txt);if(!p||(!p.ing.length&&!p.steps&&!p.title)){M.textContent='Jag hittade inget recept i texten. Prova att klistra in ingredienser och instruktioner.';return;}
    bg.remove();onApply(p,`✨ Receptet är tolkat: ${p.ing.length} ingredienser och ${p.steps?p.steps.split('\n').length:0} steg. Kolla att allt stämmer.`);};}
function rfIt(h){return String(h).replace(/\*([^*\s](?:[^*]*[^*\s])?)\*/g,'<em>$1</em>');}
function rfDeg(t){return String(t||'').replace(/(\d+)\s*(?:°\s*c\b|°|grader|grad|c\b)(?!\s*°)/gi,'$1°C').replace(/(\d+)\s*°C\s*varmluft/gi,'$1°C varmluft');}
function rfDraftGet(){try{return JSON.parse(localStorage.getItem('matsedel-rf-draft')||'null')}catch(e){return null}}
function rfDraftClear(){try{localStorage.removeItem('matsedel-rf-draft')}catch(e){}}
function rfSnap(S){return {title:S.title,ing:S.ing,steps:S.steps,temp:S.temp,note:S.note,time:S.time,link:S.link,book:S.book,port:S.port,meals:S.meals,rvs:S.rvs,kok:S.kok,egen:S.egen,sz:S.sz?[...S.sz]:undefined,adj:S.adj||'',kort:S.kort,ico:S.ico,untested:!!S.untested};}
function rfDraftBind(sh,S,collect,idf,paint){let tm=0;const has=x=>x&&(String(x.title||'').trim()||(x.ing||[]).some(z=>String(z).trim())||String(x.steps||'').trim()||String(x.note||'').trim());
  const save=()=>{clearTimeout(tm);tm=setTimeout(()=>{try{if(S.dead)return;collect();if(!has(S))return;localStorage.setItem('matsedel-rf-draft',JSON.stringify({id:idf(),ts:Date.now(),S:rfSnap(S)}));}catch(e){}},60);};
  sh.addEventListener('input',save);sh.addEventListener('change',save);sh.addEventListener('focusout',save);{const fl=()=>{if(document.body.contains(sh)&&!S.dead){clearTimeout(tm);try{collect();if(has(S))localStorage.setItem('matsedel-rf-draft',JSON.stringify({id:idf(),ts:Date.now(),S:rfSnap(S)}));}catch(e){}}};addEventListener('pagehide',fl);document.addEventListener('visibilitychange',()=>{if(document.hidden)fl();});}
  const d=rfDraftGet();if(!d||d.id!==idf()||Date.now()-d.ts>14*864e5||!has(d.S))return;
  const same=JSON.stringify({...rfSnap(S),adj:''})===JSON.stringify({...rfSnap({...S,...d.S}),adj:''})&&!d.S.adj;if(same)return;
  setTimeout(()=>{if(!sh.isConnected)return;const orig=JSON.parse(JSON.stringify(rfSnap(S)));Object.assign(S,JSON.parse(JSON.stringify(d.S)));if(!S.ing||!S.ing.length)S.ing=[''];S.open.ing=true;S.open.steps=true;paint();
    const b=document.createElement('div');b.className='rf-draft';const mins=Math.round((Date.now()-d.ts)/6e4);b.innerHTML=`<span>📝 Dina osparade ändringar från ${mins<1?'nyss':mins<60?mins+' min sedan':Math.round(mins/60)+' tim sedan'} är tillbaka.</span><button type="button" class="btn small">Börja om</button>`;
    b.querySelector('button').onclick=()=>{Object.assign(S,orig);if(!S.ing||!S.ing.length)S.ing=[''];try{localStorage.removeItem('matsedel-rf-draft');}catch(e){}paint();toast('Tillbaka till sparad version');};(sh.querySelector('.rfbar')?sh.querySelector('.rfbar').after(b):sh.prepend(b));},30);}
function openRecipeForm(o){o=o||{};const src=o.src||null;const kind=o.kind||'rec';
  const S={kort:'',untested:false,open:{},tagOpen:false,title:(src&&src.t)||o.title||'',meals:['middag'],rvs:[],kok:'',egen:[],port:'4',time:'',ing:[''],steps:'',temp:'',note:'',link:'',book:'',ico:'',img:[],ipos:{},tip:'',stepsFull:''};const touch={};
  const removed=[];let cur=src;
  const load=(r,k)=>{cur=r;S.meals=mealsOf(r).length?[...mealsOf(r)]:['middag'];S.rvs=r.rv?[...rvsOf(r)]:S.meals.includes('middag')?[catFor(r.t)].filter(Boolean):[];S.kok=r.kok||'';S.sz=szOf(r.k||famOf(r.t).key,r.t,r,new Set(home.tg||[]));S.egen=[...(r.egen||[])].filter(x=>x!=='jul');S.port=r.port||'4';S.time=r.time||'';S.ing=(r.ing||'').split('\n').map(x=>x.trim()).filter(Boolean);if(!S.ing.length)S.ing=[''];S.steps=(r.steps||'').split('\n').filter(Boolean).join('\n');S.temp=r.temp||'';S.kort=r.kort||'';S.note=r.note||'';S.link=r.link||'';S.book=r.book||'';S.ico=r.ico||'';S.untested=!!r.untested;S.noart=!!r.noart;S.img=[...(r.img||[])];S.ipos={...(r.ipos||{})};touch.meal=touch.rv=touch.kok=touch.egen=true;};
  if(src)load(src,kind);else if(S.title){S.rvs=[catFor(S.title)].filter(Boolean);S.kok=KOK_MAP[guessKok(S.title)]||'';}
  /* en ny variant får samma egenskaper som receptet den är en variant av */
  if(!src&&o.like){const L=o.like;S.meals=mealsOf(L).length?[...mealsOf(L)]:['middag'];S.rvs=[...rvsOf(L)].filter(Boolean);S.kok=L.kok||'';S.egen=[...(L.egen||[])].filter(x=>x!=='jul');S.port=L.port||'4';S.time=L.time||'';touch.meal=touch.rv=touch.kok=touch.egen=true;}
  if(!o.mount&&(o.kind||'rec')==='rec'&&!document.querySelector('.sheetbg,.ie-card')&&$('#view'))o.mount=$('#view');
  const inl=!!o.mount;let bg,sh;const sy0=window.scrollY||0;
  if(inl){document.body.classList.add('rp','rp-edit');document.body.classList.remove('hd-d','ovw');setHeader(src?'Redigera recept':'Nytt recept',src&&src.t?src.t:'');bg=document.createElement('div');bg.className='rfinline';{const rm=bg.remove.bind(bg);bg.remove=()=>{rm();document.body.classList.remove('rp-edit');if(typeof updateBack==='function')updateBack();};} /* stängs formuläret visas bakåtpilen igen (receptsidan ritas om utan AFTER_VIEW) */sh=document.createElement('div');sh.className='rfsheet rfin';bg.appendChild(sh);o.mount.innerHTML='';o.mount.appendChild(bg);try{window.scrollTo(0,src?sy0:0);}catch(e){}}
  else{bg=sheet('','Recept');sh=bg.querySelector('.sheet');sh.classList.add('tall','rfsheet');}
  const q=s=>sh.querySelector(s);
  const szShow=()=>S.sz||szGuess(S.title,{ing:S.ing.join('\n')});
  const szChip=z=>`<button type="button" class="chip${szShow().includes(z)?' on':''}" data-rfsz="${z}">${SZ_SHORT[z]}</button>`;
  const collect=()=>{if(!q('#rfT'))return;S.title=q('#rfT').value;S.ing=[...sh.querySelectorAll('.rfing .rfv')].map(i=>i.value);if(!S.ing.length)S.ing=[''];S.steps=q('#rfSteps').value;S.kort=q('#rfKort')?q('#rfKort').value:S.kort;[['#rfTemp','temp'],['#rfNote','note'],['#rfTime','time'],['#rfLink','link'],['#rfBook','book']].forEach(([i,k])=>{const e=q(i);if(e)S[k]=e.value;});const ks=q('#rfKokSel');if(ks&&ks.value!==S.kok){S.kok=ks.value;touch.kok=true;}};
  const chips=(arr,sel,attr,multi)=>arr.map(([id,lab])=>`<button type="button" class="chip${(multi?sel.includes(id):sel===id)?' on':''}" data-${attr}="${esc(id)}">${lab}</button>`).join('');
  const ingRow=(x,first)=>`<div class="rfi${/^#/.test(x)?' rfi-h':''}"><button type="button" class="rfh" aria-label="Flytta raden">⋮⋮</button><textarea class="rfv" rows="1" placeholder="${first?'500 g köttfärs':'Lägg till ingrediens'}" enterkeyhint="next">${esc(x)}</textarea><button type="button" data-rfdel aria-label="Ta bort raden">×</button></div>`;
  const artNow=()=>{if(S.noart)return null;if(S.artPick)return DISH_ART.find(x=>x[0]===S.artPick)||null;return dishArt(S.title,S.rvs[0]||'');};
  const heroArt=()=>{const a=artNow();return a?artThumb(a).replace('class="dart','class="dart rc-artimg'):'';};
  const egenHTML=()=>`<div class="fl">Egenskaper</div><div class="wrapchips">${chips(RF_EGEN.filter(z=>z[0]!=='jul').map(z=>[z[0],z[1].replace(/^[^\p{L}]+/u,'')]),S.egen,'rfe',true)}</div>`;
  /* Alla egenskaper samlade överst (inline-läget): måltid, huvudråvara, säsong och övrigt */
  const propPills=()=>{const t=S.meals.map(rfMealName);for(const v of S.rvs)t.push((RF_RV.find(z=>z[0]===v)||["",""])[1]);for(const z of szShow())t.push(SZ_SHORT[z]);for(const e of S.egen)t.push((RF_EGEN.find(z=>z[0]===e)||["",""])[1].replace(/^[^\p{L}]+/u,""));return t.filter(Boolean).map(x=>`<span class="rpe-pill">${esc(x)}</span>`).join("")||`<span class="rpe-none">Inget valt än</span>`;};
  const propsHTML=()=>`<details class="rpe-props" data-rfd="props"${op("props",false)}><summary><span class="rpe-pt">Egenskaper</span><span class="rpe-ps" id="rfPropSum">${propPills()}</span></summary>
    <div class="rpe-pg"><span class="rpe-pl">Typ av måltid <i>en eller flera</i></span><div class="wrapchips">${chips(RF_MEAL.map(z=>[z[0],z[2]]),S.meals,'rfm',true)}</div></div>
    <div class="rpe-pg"><span class="rpe-pl">Huvudråvara <i>valfritt, en eller flera</i></span><div class="wrapchips">${chips(RF_RV,S.rvs,'rfrv',true)}</div></div>
    <div class="rpe-pg"><span class="rpe-pl">Säsong <i>visas som pill på kortet när det är dags</i></span><div class="wrapchips">${SZ_ORDER.map(szChip).join('')}</div></div>
    <div class="rpe-pg"><span class="rpe-pl">Kök</span><div class="wrapchips">${chips(RF_KOK.map(k=>[k,k]),S.kok,'rfk')}</div></div>
    <div class="rpe-pg"><span class="rpe-pl">Övrigt</span><div class="wrapchips">${chips(RF_EGEN.filter(z=>z[0]!=='jul').map(z=>[z[0],z[1].replace(/^[^\p{L}]+/u,'')]),S.egen,'rfe',true)}</div></div></details>`;
  const compact=timeOpts=>`<div class="rpe-facts"><div class="cv-stp"><button type="button" data-rfp="-1" aria-label="Färre">−</button><span><b>${esc(S.port||'4')}</b> port</span><button type="button" data-rfp="1" aria-label="Fler">+</button></div><select id="rfTime" aria-label="Tid"><option value="">Tid…</option>${timeOpts.map(t=>`<option${S.time===t?' selected':''}>${esc(t)}</option>`).join('')}</select></div>${propsHTML()}`;
  /* Namnet Med Versaler Som På Engelska: en liten fråga i stället för en knapp som alltid syns */
  const fixHTML=()=>{const t=String(S.title||'').trim(),n=rfTitleName(t);return t&&n!==t?`<div class="rf-fix"><span>Skriva <b>${esc(n)}</b>?</span><button type="button" data-rfcase>Rätta</button></div>`:'';};
  /* Bilderna överst på receptsidan i redigeringen: den första är omslag, + Bild och Justera ligger på stora bilden */
  const inlImgs=()=>S.img.length?`<div class="rpe-imgs">${S.img.map((id,i)=>`<span class="rpe-im${i?'':' cov'}">${imgTag(id,'',S.ipos[id]||null)}${i?`<button type="button" class="rpe-imc" data-rfcov="${i}">Gör till omslag</button>`:'<span class="rpe-imc">Omslag</span>'}<button type="button" class="rpe-imx" data-rfrm="${i}" aria-label="Ta bort bilden">×</button></span>`).join('')}</div>`:'';
  /* Varianter och Passar med längst ner (bara när ett sparat recept redigeras på receptsidan) */
  const extrasHTML=()=>{const g=o.g,rs=recsOf(g.key),cp=compOf(g),sg=compSug(g);const ini=c=>`<span class="rpe-ci">${esc(String(c.t||'?').trim().charAt(0).toUpperCase())}</span>`;
    return `<div class="rpe-sec"><h3>Varianter</h3><p class="hint">Andra sätt att laga samma rätt. De blir knappar ovanför flikarna på receptsidan.</p><div class="rpe-vl">${rs.length>1?rs.map(r=>`<span class="chip${r===cur?' on':''}">${esc(r.t)}</span>`).join(''):''}<button type="button" class="rpe-addv" data-rfvadd aria-expanded="${!!S.vadd}">+ Lägg till en variant</button></div>
    ${S.vadd?`<div class="rpe-vin"><input id="rfVName" autocomplete="off" placeholder="${esc(g.t)} med …"><button type="button" data-rfvok>Lägg till</button></div><p class="hint">Receptet sparas först. Varianten får samma egenskaper, så du skriver bara det som skiljer.</p>`:''}</div>
    <div class="rpe-sec"><h3>Passar med</h3><p class="hint">Recept som brukar serveras till. De syns under Passar med på receptsidan.</p>${cp.length||sg.length?`<div class="rpe-pm">${cp.map(c=>`<div class="rpe-pr">${ini(c)}<b>${esc(c.t)}</b><button type="button" class="rpe-x" data-rfcx="${esc(c.id)}" aria-label="Ta bort ${esc(c.t)}">×</button></div>`).join('')}${sg.map(c=>`<div class="rpe-pr sg">${ini(c)}<b>${esc(c.t)} <small>förslag</small></b><button type="button" class="rpe-keep" data-rfckeep="${esc(c.id)}">Behåll</button><button type="button" class="rpe-x" data-rfcno="${esc(c.id)}" aria-label="Visa inte ${esc(c.t)} som förslag">×</button></div>`).join('')}</div>`:''}<button type="button" class="rf-lnk rpe-cadd" data-rfcadd>+ Välj ett recept</button></div>`;};
  const tplIn=timeOpts=>`<div class="rfbar"><button type="button" class="rfb-l" data-rfcancel>Avbryt</button><b>${cur?'Redigerar':'Nytt recept'}</b><button type="button" class="btn primary small" data-rfok>Klar</button></div>${inl?`<div class="rp-hero rp-ehero${S.img[0]?'':heroArt()?' art':' none'}">${S.img[0]?imgTag(S.img[0],'rc-hero',S.ipos[S.img[0]]||null):heroArt()?`<div class="rc-artw">${heroArt()}</div>`:''}${db?`<div class="rpe-hb">${S.img.length?`${S.img.length<6?'<label class="rc-add rpe-addb"><span>+ Bild</span><input type="file" accept="image/*" id="rfFile" hidden></label>':''}<button type="button" data-rfcrop="0">Justera</button>`:'<button type="button" data-rfphoto>Egen bild</button><button type="button" data-rfbank>Bildbank</button>'}</div>`:''}</div><div class="rp-card rp-ecard">`:''}
    ${inl?inlImgs():""}${S.tip?`<div class="rf-tip">${esc(S.tip)}</div>`:''}
    <div class="rf-nmw">${cur&&canWrite&&!inl?'<button type="button" class="rfb-i rf-more" data-rfmore aria-label="Mer">⋯</button>':''}<label class="fl">Namn<input id="rfT" autocomplete="off" placeholder="t.ex. Carbonara" value="${esc(S.title)}"></label></div>${cur?'':'<button type="button" class="btn rf-imp" data-rfimp2>Hämta från text eller länk</button>'}<div id="rfSug" class="rpl"></div><div id="rfLinkInfo" class="hint" style="margin:2px 0 0"></div>
    <div id="rfFix">${fixHTML()}</div>${inl?"":`<div class="rf-quick"><button type="button" class="rf-qb${S.untested?' on':''}" data-rftest aria-pressed="${S.untested?'true':'false'}"><span>Inte testad än</span></button></div>`}
    ${inl?compact(timeOpts):''}<div class="rc-edimgs"${inl?" hidden":""}>${S.img.map((id,i)=>`<span class="rc-edimg">${imgTag(id,"",S.ipos[id]||null)}${i?`<button type="button" class="rc-cov" data-rfcov="${i}" aria-label="Gör till omslagsbild"></button>`:'<span class="rc-cvb">Omslag</span>'}<button type="button" class="rc-crp" data-rfcrop="${i}" aria-label="Beskär och zooma"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2v14a2 2 0 0 0 2 2h14M2 6h14a2 2 0 0 1 2 2v14"/></svg></button><button type="button" data-rfrm="${i}" aria-label="Ta bort bilden">×</button></span>`).join('')}${S.img.length<6&&db?`<label class="rc-add">📷<span>Lägg till bild</span><input type="file" accept="image/*" id="rfFile" hidden></label>`:''}</div>${S.img.length>1&&!inl?'<div class="rc-dh">Dra bilderna i sidled – den första blir omslag</div>':''}
    <div class="card cv-card" style="margin-top:12px"><div class="cv-h2"><span>Ingredienser</span><span class="rfk-w" hidden><button type="button" class="rfk" data-rfit aria-label="Kursiv text" title="Kursiv text"><i>K</i></button></span><button type="button" class="rf-cm" data-rfcm aria-label="Fler val för ingredienser">⋯</button></div><div class="rfing">${S.ing.map((x,i)=>ingRow(x,i===0)).join('')}</div>
    <div class="rf-row2"><button type="button" class="rf-lnk" data-rfadd>+ Ingrediens</button><button type="button" class="rf-lnk" data-rfaddh>+ Rubrik</button></div></div>
    <div class="card cv-card"><div class="cv-h2"><span>Gör så här</span><span class="rfk-w" hidden><button type="button" class="rfk" data-rfit aria-label="Kursiv text" title="Kursiv text"><i>K</i></button></span><button type="button" class="rf-cm" data-rfcm2 aria-label="Fler val för stegen">⋯</button></div><textarea id="rfSteps" hidden>${esc(S.steps)}</textarea>
    <div class="rfst">${rfStRows(S,false)}</div>
    <div class="rf-row2"><button type="button" class="rf-lnk" data-rfsadd>+ Steg</button><button type="button" class="rf-lnk" data-rfsaddh>+ Rubrik</button></div></div>
    ${inl?'':`<details class="rf-d" data-rfd="om"${op('om',false)}><summary>Om receptet<span class="rf-s2" id="rfSum">${esc(rfSumText(S))}</span></summary>
    <div class="fl">Typ av måltid <span class="flh">en eller flera</span></div><div class="wrapchips">${chips(RF_MEAL.map(z=>[z[0],z[2]]),S.meals,'rfm',true)}</div>
    <div><div class="fl">Huvudråvara <span class="flh">valfritt, en eller flera</span></div><div class="wrapchips">${chips(RF_RV,S.rvs,'rfrv',true)}</div></div>
    ${inl?'':`<div class="fl">Kök / stil <span class="flh">valfritt</span></div><div class="wrapchips">${chips(RF_KOK.map(k=>[k,k]),S.kok,'rfk')}</div>`}
    <div class="fl">Säsong <span class="flh">visas som pill på kortet när det är dags</span></div><div class="wrapchips">${['vinter','var','sommar','host'].map(szChip).join('')}</div><div class="wrapchips" style="margin-top:6px">${['jul','pask','midsommar','nyar'].map(szChip).join('')}</div>
    ${inl?'':egenHTML()}
    <div class="rf-row3"><div><div class="fl" style="margin-top:0">Portioner</div><div class="cv-stp"><button type="button" data-rfp="-1" aria-label="Färre">−</button><span><b>${esc(S.port||'4')}</b> port</span><button type="button" data-rfp="1" aria-label="Fler">+</button></div></div>
    <label class="fl" style="margin:0;flex:1;min-width:0">Tid<select id="rfTime"><option value="">Välj…</option>${timeOpts.map(t=>`<option${S.time===t?' selected':''}>${esc(t)}</option>`).join('')}</select></label></div></details>`}
    <details class="rf-d" data-rfd="note"${op('note',false)}><summary>Fusklapp${S.note.trim()?'<span class="rf-s2">'+esc(S.note.trim().slice(0,60))+'</span>':''}</summary><textarea id="rfNote" rows="3" placeholder="Dubbla såsen, uteslut spiskummin">${esc(S.note)}</textarea></details>
    <details class="rf-d" data-rfd="src"${op('src',false)}><summary>Länk och kokbok${S.link||S.book?'<span class="rf-s2">'+esc(S.book||S.link.replace(/^https?:\/\/(www\.)?/,'').split('/')[0])+'</span>':''}</summary><label class="fl">Receptlänk<input id="rfLink" type="url" inputmode="url" placeholder="https://…" value="${esc(S.link)}"></label><label class="fl">Kokbok och sida<input id="rfBook" placeholder="t.ex. Nagi s. 73" value="${esc(S.book)}"></label></details>
    <details class="rf-d" data-rfd="temp"${op('temp',false)}><summary>Ugn och tid${S.temp.trim()?'<span class="rf-s2">'+esc(S.temp.trim())+'</span>':''}</summary><input id="rfTemp" class="qeinput" style="width:100%;box-sizing:border-box" placeholder="t.ex. 200°C i 25 min" value="${esc(S.temp)}"></details>

    ${inl?'':'<button type="button" class="btn primary rf-save" data-rfok>Spara recept</button>'}
    ${inl&&cur&&o.g&&canWrite?extrasHTML():''}${inl&&cur&&canWrite?'<button type="button" class="rf-del" data-rfmore>Ta bort receptet</button>':''}${inl?'</div>':''}<button type="button" hidden data-rfpaste></button><button type="button" hidden data-rfpar></button><button type="button" hidden data-rfimp></button>${cur&&canWrite?'<button type="button" hidden data-rfdelrec></button>':''}`;
  const more=()=>{const x=sh.querySelector('[data-rfdelrec]');if(x)x.click();};
  const op=(id,has)=>(S.open[id]===undefined?has:S.open[id])?' open':'';const paint=()=>{const top=inl?(window.scrollY||0):sh.scrollTop;const timeOpts=[...RF_TIME,...(S.time&&!RF_TIME.includes(S.time)?[S.time]:[])];
    sh.innerHTML=tplIn(timeOpts);
    if(inl){try{window.scrollTo(0,top);}catch(e){}}else sh.scrollTop=top;stepN();info();rfStFit(sh);};
  const stepN=()=>{const n=(q('#rfSteps')?q('#rfSteps').value:'').split(/\n+/).filter(l=>l.trim()).length;const e=q('#rfStepN');if(e)e.textContent=n?`${n} ${n===1?'steg':'steg'} – numreras automatiskt`:'';};
  const info=()=>{const e=q('#rfLinkInfo');if(!e)return;if(!S.meals.includes('middag')){e.textContent='';return;}const t=(q('#rfT').value||'').trim().toLowerCase();const hit=t&&dishNames().find(x=>x.t.toLowerCase()===t);e.textContent=!t?'':hit?`🔗 Kopplad till rätten i arkivet · lagad ${hit.n} ${hit.n===1?'gång':'gånger'}`:'✨ Ny rätt som inte lagats än';};
  const sync=()=>{sh.querySelectorAll('[data-rfm]').forEach(b=>b.classList.toggle('on',S.meals.includes(b.dataset.rfm)));sh.querySelectorAll('[data-rfrv]').forEach(b=>b.classList.toggle('on',S.rvs.includes(b.dataset.rfrv)));sh.querySelectorAll('[data-rfk]').forEach(b=>b.classList.toggle('on',b.dataset.rfk===S.kok));sh.querySelectorAll('[data-rfe]').forEach(b=>b.classList.toggle('on',S.egen.includes(b.dataset.rfe)));sh.querySelectorAll('[data-rfsz]').forEach(b=>b.classList.toggle('on',szShow().includes(b.dataset.rfsz)));const sm=q('#rfSum');if(sm)sm.textContent=rfSumText(S);const pp=q('#rfPropSum');if(pp)pp.innerHTML=propPills();};
  const autoFill=nc=>{if(nc!==true)collect();const a=rfAuto(S);if(!touch.meal)S.meals=[a.meal];if(!touch.rv)S.rvs=S.meals.includes('middag')?[a.rv].filter(Boolean):[];if(!touch.kok)S.kok=a.kok;if(!touch.egen)S.egen=a.egen;sync();};
  if(!src&&S.title)autoFill();
  const sig=()=>JSON.stringify([rfSnap(S),S.img,S.noart,S.artPick]);const base=sig();/* bilderna räknas också som ändringar vid Avbryt */
  paint();if(inl&&src){try{window.scrollTo(0,sy0);}catch(e){}}setTimeout(()=>{if(!S.title&&q('#rfT'))q('#rfT').focus();},80);
  {let dragT=0;sh.addEventListener('click',e=>{if(Date.now()-dragT<400&&e.target.closest&&e.target.closest('.rc-edimg')){e.stopPropagation();e.preventDefault();}},true);
  sh.addEventListener('pointerdown',e=>{const t=e.target.closest&&e.target.closest('.rc-edimg');if(!t||(e.target.closest&&e.target.closest('[data-rfrm]')))return;const tiles=[...t.parentElement.querySelectorAll('.rc-edimg')];const from=tiles.indexOf(t);if(tiles.length<2||from<0)return;
    const sx=e.clientX,sy=e.clientY,rects=tiles.map(x=>x.getBoundingClientRect());let on=false,tgt=from;
    const mv=ev=>{const dx=ev.clientX-sx,dy=ev.clientY-sy;if(!on){if(Math.abs(dx)<8&&Math.abs(dy)<8)return;on=true;try{t.setPointerCapture(e.pointerId);}catch(x){}t.classList.add('drag');}
      t.style.transform=`translate(${dx}px,${dy}px) scale(1.06)`;const cx=rects[from].left+rects[from].width/2+dx,cy=rects[from].top+rects[from].height/2+dy;
      let best=from,bd=1e9;rects.forEach((r,i)=>{const d=Math.hypot(r.left+r.width/2-cx,r.top+r.height/2-cy);if(d<bd){bd=d;best=i;}});
      if(best!==tgt){tgt=best;tiles.forEach((x,i)=>{if(i===from)return;let slot=i;if(from<tgt&&i>from&&i<=tgt)slot=i-1;else if(from>tgt&&i<from&&i>=tgt)slot=i+1;x.style.transition='transform .15s';x.style.transform=slot===i?'':`translate(${rects[slot].left-rects[i].left}px,${rects[slot].top-rects[i].top}px)`;});}
      ev.preventDefault();};
    const up=()=>{window.removeEventListener('pointermove',mv);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);if(!on)return;dragT=Date.now();t.classList.remove('drag');if(tgt!==from){collect();const x=S.img.splice(from,1)[0];S.img.splice(tgt,0,x);}paint();};
    window.addEventListener('pointermove',mv,{passive:false});window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);});}
  sh.addEventListener('pointerdown',e=>{const h=e.target.closest&&e.target.closest('.rfh');const row0=e.target.closest&&e.target.closest('.rfi,.rfs');if(!row0)return;const go=()=>{const row=row0,box=row.parentNode;const isIng=box.classList.contains('rfing');collect();row.classList.add('rfi-drag');document.addEventListener('touchmove',noTouchScroll,{passive:false});
    let cy=e.clientY,raf=0;
    const place=y=>{let bf=null;for(const c of box.children){if(c===row)continue;const b=c.getBoundingClientRect();if(y<b.top+b.height/2){bf=c;break;}}if(bf!==row.nextElementSibling)box.insertBefore(row,bf);};
    const mv=ev=>{cy=ev.clientY;place(cy);};
    /* Mjuk bläddring nära kanten: jämn fart per bildruta (högst ca 4 px), inte per pekarrörelse */
    const tick=()=>{let top,bot;if(inl){top=150;bot=innerHeight-130;}else{const sr=sh.getBoundingClientRect();top=sr.top+80;bot=sr.bottom-80;}const Z=90;let v=0;if(cy<top)v=-Math.min(1,(top-cy)/Z)*4;else if(cy>bot)v=Math.min(1,(cy-bot)/Z)*4;if(v){if(inl)window.scrollBy(0,v);else sh.scrollTop+=v;place(cy);}raf=requestAnimationFrame(tick);};
    raf=requestAnimationFrame(tick);
    const up=()=>{cancelAnimationFrame(raf);window.removeEventListener('pointermove',mv);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);document.removeEventListener('touchmove',noTouchScroll,{passive:false});row.classList.remove('rfi-drag');
      if(isIng)S.ing=[...box.querySelectorAll('.rfv')].map(i=>i.value);else S.steps=[...box.querySelectorAll('textarea')].map(t=>{const v=t.value.replace(/\n+/g,' ').trim();return t.dataset.h&&v?'# '+v.replace(/^#+\s*/,''):v;}).filter(Boolean).join('\n');const ix=[...box.children].indexOf(row),y0=row.getBoundingClientRect().top;paint();{const nb=sh.querySelector(isIng?'.rfing':'.rfst'),nr=nb&&nb.children[ix];if(nr){const dd=nr.getBoundingClientRect().top-y0;if(inl)window.scrollBy(0,dd);else sh.scrollTop+=dd;}}sh.dispatchEvent(new Event('input',{bubbles:true}));};
    window.addEventListener('pointermove',mv);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);};
    if(h){e.preventDefault();go();return;}if(e.target.closest('button')||e.target===document.activeElement)return;longPress(e,380,()=>{try{navigator.vibrate&&navigator.vibrate(12);}catch(x){}go();});});
  sh.addEventListener('change',e=>{if(e.target.id==='rfT'||e.target.id==='rfSteps'||e.target.id==='rfTemp'||e.target.id==='rfTime'||e.target.closest('.rfing'))autoFill();});
  let rfLast=null;sh.addEventListener('focusin',e=>{if(e.target.matches('.rfing textarea,.rfst textarea'))rfLast=e.target;});
  sh.addEventListener('mousedown',e=>{if(e.target.closest('[data-rfit]'))e.preventDefault();});
  sh.addEventListener('click',e=>{const kb=e.target.closest('[data-rfit]');if(!kb)return;const ta=kb.closest('.cv-card').contains(rfLast)?rfLast:null;if(!ta){toast('Tryck först i raden du vill ändra');return;}let a=ta.selectionStart,z=ta.selectionEnd;const v=ta.value;if(a===z){a=0;z=v.length;}const seg=v.slice(a,z);if(!seg.trim())return;const m=seg.match(/^(\s*)\*([^*]+)\*(\s*)$/);const nw=m?m[1]+m[2]+m[3]:seg.replace(/^(\s*)(.*?)(\s*)$/s,(x,p,t,s)=>p+'*'+t+'*'+s);ta.value=v.slice(0,a)+nw+v.slice(z);ta.setSelectionRange(a,a+nw.length);ta.dispatchEvent(new Event('input',{bubbles:true}));});
  sh.addEventListener('input',e=>{if(e.target.closest('.rfst')){const t=e.target;if(!t.dataset.h&&/^#/.test(t.value)){t.dataset.h='1';t.value=t.value.replace(/^#+\s*/,'');rfStNum(sh);}rfStSync(sh);rfStFit(sh,t);return;}if(e.target.tagName==='TEXTAREA'&&e.target.closest('.rfing'))rfStFit(sh,e.target);if(e.target.closest('.rfing')){const r=e.target.closest('.rfi');if(r)r.classList.toggle('rfi-h',/^#/.test(e.target.value));}if(e.target.id==='rfSteps')stepN();if(e.target.id!=='rfT')return;info();{const fx=q('#rfFix');if(fx){S.title=e.target.value;fx.innerHTML=fixHTML();}}const t=e.target.value.trim().toLowerCase();const L=q('#rfSug');
    if(!S.meals.includes('middag')||t.length<2){L.innerHTML='';return;}const l=dishNames().filter(x=>x.t.toLowerCase().includes(t)&&x.t.toLowerCase()!==t).slice(0,5);
    L.innerHTML=l.map(x=>`<button type="button" class="sugrow" data-rfpick="${esc(x.t)}"><span class="sg-t"><b>${esc(x.t)}</b>${recHas(recOf(famOf(x.t).key))?'<span>Har recept</span>':'<span>Finns i arkivet</span>'}</span></button>`).join('');});
  sh.addEventListener('toggle',e=>{const id=e.target.dataset&&e.target.dataset.rfd;if(id)S.open[id]=e.target.open;},true);
  /* Rader i ingredienser och steg: Enter ger ny rad direkt (står man mitt i texten flyttas resten till den nya raden), Backspace i tom rad tar bort den, rubrik hamnar där man står */
  let pos=null;const ping=()=>sh.dispatchEvent(new Event('input',{bubbles:true}));
  const caretEnd=t=>{t.focus();try{t.setSelectionRange(t.value.length,t.value.length);}catch(x){}};
  const stRow=(hd,txt)=>{const d=document.createElement('div');d.className='rfs'+(hd?' rfs-hd':'');d.innerHTML=`<button type="button" class="rfh" aria-label="Flytta steget">⋮⋮</button><span class="rfs-n"></span><textarea rows="1" data-h="${hd?1:''}"></textarea><span class="rfs-b"><button type="button" data-rfsdel aria-label="Ta bort">×</button></span>`;d.querySelector('textarea').value=txt||'';return d;};
  const ingEl=x=>{const d=document.createElement('div');d.innerHTML=ingRow(x,false);return d.firstChild;};
  /* Ångra borttagna rader: senast borttagna återställs först, på sin gamla plats */
  const undoS=[];let undoBox=null,undoT=0;
  const undoShow=()=>{clearTimeout(undoT);if(!undoS.length){if(undoBox){undoBox.remove();undoBox=null;}return;}
    if(!undoBox){undoBox=document.createElement('div');undoBox.className='rf-undo';bg.appendChild(undoBox);}
    undoBox.innerHTML=`<button type="button" data-rfundo><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg><span>Ångra borttagning${undoS.length>1?' ('+undoS.length+')':''}</span></button>`;
    undoBox.querySelector('button').onclick=undoRun;undoT=setTimeout(()=>{undoS.length=0;undoShow();},12000);};
  const undoPush=(row,ing)=>{const ta=row.querySelector('textarea');const txt=ta?ta.value:'';if(!txt.trim()||txt.trim()==='#')return;undoS.push({ing,txt,hd:!!(ta&&ta.dataset.h),i:[...row.parentNode.children].indexOf(row)});undoShow();};
  const undoRun=()=>{const u=undoS.pop();if(!u){undoShow();return;}const box=sh.querySelector(u.ing?'.rfing':'.rfst');if(!box){undoShow();return;}
    const lone=box.children.length===1&&!box.querySelector('textarea').value.trim();const row=u.ing?ingEl(u.txt):stRow(u.hd,u.txt);
    box.insertBefore(row,box.children[Math.min(u.i,box.children.length)]||null);if(lone){const old=[...box.children].find(c=>c!==row);if(old)old.remove();}
    if(!u.ing){rfStNum(sh);rfStSync(sh);}rfStFit(sh,row.querySelector('textarea'));ping();undoShow();try{row.scrollIntoView({block:'nearest',behavior:'smooth'});}catch(x){}};
  const addRow=(ing,hd,where,txt)=>{const box=sh.querySelector(ing?'.rfing':'.rfst');if(!box)return;const ref=pos&&pos.ing===ing&&box.contains(pos.el)?pos.el:null;
    if(hd){const c=ref||box.lastElementChild;const t0=c&&c.querySelector('textarea');if(t0&&(!t0.value.trim()||t0.value.trim()==='#')){if(ing){t0.value='# ';c.classList.add('rfi-h');}else{t0.dataset.h='1';t0.value='';rfStNum(sh);rfStSync(sh);}caretEnd(t0);ping();return;}}
    const row=ing?ingEl(hd?'# ':(txt||'')):stRow(hd,txt||'');if(where==='before'&&ref)box.insertBefore(row,ref);else if(where==='after'&&ref)box.insertBefore(row,ref.nextSibling);else box.appendChild(row);
    const ta=row.querySelector('textarea');if(!ing){rfStNum(sh);rfStSync(sh);}if(txt){ta.focus();try{ta.setSelectionRange(0,0);}catch(x){}}else caretEnd(ta);rfStFit(sh,ta);pos={ing,el:row};try{row.scrollIntoView({block:'center',behavior:'smooth'});}catch(x){}ping();};
  sh.addEventListener('focusin',e=>{const r=e.target.closest&&e.target.closest('.rfi,.rfs');if(r)pos={ing:r.classList.contains('rfi'),el:r};});
  sh.addEventListener('keydown',e=>{const t=e.target;if(!t.closest||e.isComposing||t.tagName!=='TEXTAREA')return;const row=t.closest('.rfi,.rfs');if(!row)return;const ing=row.classList.contains('rfi');
    if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();if(!t.value.trim()&&!row.nextElementSibling)return;pos={ing,el:row};
      const rest=t.value.slice(t.selectionEnd);let nx='';if(rest.trim()){nx=rest.replace(/^\s+/,'');t.value=t.value.slice(0,t.selectionStart).replace(/\s+$/,'');rfStFit(sh,t);}addRow(ing,false,'after',nx);return;}
    if(e.key==='Backspace'&&!t.value&&row.parentNode.children.length>1){e.preventDefault();const p=row.previousElementSibling||row.nextElementSibling;row.remove();if(!ing){rfStNum(sh);rfStSync(sh);}ping();caretEnd(p.querySelector('textarea'));}});
  const ingMenu=()=>{const b1=sheet(`<h2>Ingredienser</h2><div class="rf-mm"><button data-mm="paste">Klistra in lista</button><button data-mm="par">Ta bort parenteser</button><button data-mm="it">Kursiv text</button></div><p class="hint" style="margin:8px 0 0">Kursiv text: markera ord i en rad först, annars blir hela raden kursiv.</p>`,'Ingredienser');b1.querySelectorAll('[data-mm]').forEach(x=>x.onclick=()=>{const k=x.dataset.mm;b1.remove();const h=k==='it'?sh.querySelector('.rfing').closest('.cv-card').querySelector('[data-rfit]'):sh.querySelector(k==='paste'?'[data-rfpaste]':'[data-rfpar]');if(h)h.click();});};
  sh.addEventListener('change',async e=>{if(e.target.id!=='rfFile')return;const f=e.target.files&&e.target.files[0];if(!f)return;collect();const lab=e.target.closest('.rc-add');lab.classList.add('busy');lab.querySelector('span').textContent='Sparar…';
    try{S.img.push(await storeImg(f,famOf(S.title||'recept').key));}catch(er){toast('Bilden kunde inte sparas. Prova en mindre bild.');}paint();});
  const apply=(p,tip)=>{collect();if(!cur)S.untested=true;if(p.title)S.title=p.keepT?p.title:rfTitleName(p.title);if(p.port)S.port=String(p.port);if(p.min)S.time=rfTimeFromMin(p.min);if(p.ing&&p.ing.length)S.ing=p.ing.map(rfClean).map(rfParen).filter(Boolean);if(p.steps){const full=p.steps.split('\n').map(rfClean).filter(Boolean).join('\n');S.steps=full;S.stepsFull='';}if(p.temp)S.temp=p.temp;if(p.link)S.link=p.link;S.tip=tip||'';
    S.open.ing=S.open.steps=undefined;autoFill(true);paint();};
  const save=()=>{collect();const t=cap1(S.title.replace(/\s+[–—-]*\s*$/,'')).slice(0,100);if(!t){toast('Skriv vad receptet heter');q('#rfT').focus();return;}if(o.draft)raDraftSet(o.draft,''); /* utkastet i Kokboken är klart */
    let link=S.link.trim();if(link&&!/^https?:\/\//i.test(link))link='https://'+link;
    const base={port:String(S.port||'').slice(0,10),time:S.time.slice(0,30),ing:S.ing.map(x=>x.trim()).filter(Boolean).join('\n').slice(0,3000),steps:rfDeg(S.steps.split(/\n+/).map(l=>rfStripNum(l.trim())).filter(Boolean).join('\n')).slice(0,5000),note:rfDeg(S.note.trim()).slice(0,1500),link:okLink(link),book:S.book.trim().slice(0,120),img:S.img,ipos:Object.fromEntries(Object.entries(S.ipos).filter(([k])=>S.img.includes(k))),kok:S.kok,egen:S.egen,temp:rfDeg(S.temp.trim()).slice(0,40),ico:S.ico,kort:rfDeg(S.kort.trim()).slice(0,3000)};
    {const prev=home.rec.includes(cur)?cur:null;const k=(prev&&prev.k)||o.forceKey||famOf(t).key;const n={...(prev||{}),...base,k,t,meal:S.meals[0],meals:S.meals.length>1?[...S.meals]:undefined,rv:S.rvs[0]||'',rvs:S.rvs.length>1?[...S.rvs]:undefined,tags:(prev&&prev.tags)||[],own:true};if(k!==famOf(t).key)n.vr=true;else delete n.vr;if(S.untested)n.untested=true;else delete n.untested;if(S.noart)n.noart=true;else delete n.noart;
      if(S.sz)n.sz=SZ_ORDER.filter(z=>S.sz.includes(z));/* säsongen sparas på receptet självt, så den följer med samma sparning */
      if(!Object.keys(n.ipos).length)delete n.ipos;if(!n.at&&!prev)n.at=Date.now();Recipes.put(n,{to:'rec',prev,cur,dup:x=>x.k===k&&String(x.t).toLowerCase()===t.toLowerCase()});try{rkVer++;}catch(e){}}
    for(const id of removed)db&&db.doc('bilder/'+id).delete().catch(()=>{});
    if(S.artPick&&!S.noart)artPickSet(t,S.artPick);S.dead=true;rfDraftClear();bg.remove();toast('Receptet är sparat');if(o.after)o.after();else keepScroll(render);};
  rfDraftBind(sh,S,collect,()=>cur&&home.rec.includes(cur)?'id:'+(cur.k||cur.t)+'|'+cur.t:'new:'+String(o.title||o.forceKey||'').trim().toLowerCase(),()=>paint());
  bg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!sh.contains(b))return;
    if(b.hasAttribute('data-close'))return;
    const d=b.dataset;
    if('rfok' in d){save();return;}
    if('rfmore' in d){more();return;}
    if('rfdel' in d){const row=b.closest('.rfi');if(row){const box=row.parentNode;undoPush(row,true);row.remove();if(!box.children.length){collect();S.ing=[''];paint();}else ping();}return;}
    if('rfsdel' in d){const row=b.closest('.rfs');if(row){const box=row.parentNode;undoPush(row,false);row.remove();if(!box.children.length)box.appendChild(stRow(false,''));rfStNum(sh);rfStSync(sh);ping();}return;}
    if('rfcm' in d){ingMenu();return;}
    if('rfcm2' in d){const b1=sheet(`<h2>Gör så här</h2><div class="rf-mm"><button data-mm="it">Kursiv text</button></div><p class="hint" style="margin:8px 0 0">Markera ord i ett steg först, annars blir hela steget kursivt.</p>`,'Gör så här');b1.querySelector('[data-mm]').onclick=()=>{b1.remove();const h=sh.querySelector('.rfst').closest('.cv-card').querySelector('[data-rfit]');if(h)h.click();};return;}
    if('rfvadd' in d){collect();S.vadd=!S.vadd;paint();if(S.vadd)setTimeout(()=>{const x=q('#rfVName');if(x)x.focus();},30);return;}
    if('rfvok' in d){const x=q('#rfVName');const nm=cap1(((x&&x.value)||'').trim()).slice(0,100);if(!nm){if(x)x.focus();return;}
      const a0=o.after,like=cur;o.after=()=>{o.after=a0;if(o.newVar)o.newVar(nm,like);else if(a0)a0();};S.vadd=0;save();if(!S.dead)o.after=a0;return;}
    if('rfcx' in d||'rfckeep' in d||'rfcno' in d){const rs0=recsOf(o.g.key),r0=rs0[0];if(!r0)return;collect();let m='';
      if('rfcx' in d){const id=d.rfcx;for(const r of rs0)r.with=(r.with||[]).filter(z=>z!==id);r0.wo=[...new Set([...(r0.wo||[]),id])];m='Kopplingen är borttagen';}
      else if('rfckeep' in d){const id=d.rfckeep;r0.with=[...new Set([...(r0.with||[]),id])];r0.wo=(r0.wo||[]).filter(z=>z!==id);m='Kopplingen är sparad';}
      else{r0.wo=[...new Set([...(r0.wo||[]),d.rfcno])];m='Visas inte som förslag';}
      saveHome('rec');try{rkVer++;}catch(e){}paint();toast(m);return;}
    if('rfcadd' in d){collect();compPick(o.g,()=>{try{rkVer++;}catch(e){}paint();});return;}
    if('rfadd' in d){addRow(true,false,'end');return;}
    if('rfaddh' in d){addRow(true,true,'before');return;}
    if('rfsadd' in d){addRow(false,false,'end');return;}
    if('rfsaddh' in d){addRow(false,true,'before');return;}
    if('rfimp2' in d){collect();sh.querySelector('[data-rfimp]').click();return;}
    if('rfcancel' in d){collect();const fin=()=>{S.dead=true;rfDraftClear();bg.remove();if(o.after)o.after();else keepScroll(render);};
      if(sig()===base){fin();return;}
      const b2=sheetModal(`<h2>Kasta ändringarna?</h2><p class="hint" style="margin-top:0">Det du ändrat sparas inte.</p><div class="tagbtns"><button class="btn" data-close>Fortsätt redigera</button><button class="btn primary" id="rfKast">Kasta</button></div>`,'Kasta');b2.classList.add('pA');b2.querySelector('#rfKast').onclick=()=>{b2.remove();fin();};return;}
    if('rfx' in d){collect();const k=d.rfx;if(k.startsWith('rv:')){touch.rv=true;S.rvs=S.rvs.filter(x=>x!==k.slice(3));}else if(k==='kok'){touch.kok=true;S.kok='';}else if(k.startsWith('e:')){touch.egen=true;S.egen=S.egen.filter(x=>x!==k.slice(2));}paint();return;}
    if('rfimp' in d){collect();openRecipeImport((p,tip)=>{apply(p,tip);S.open.ing=false;S.open.steps=false;paint();});return;}
    if('rfpar' in d){collect();let n=0;S.ing=S.ing.map(x=>{const y=rfParen(x);if(y!==x)n++;return y;});toast(n?n+' rader förenklade':'Inget att ta bort');paint();return;}
    if('rfshort' in d){collect();const f=S.steps;const sh=rfShorten(f);if(sh!==f){S.stepsFull=f;S.steps=sh;}paint();return;}
    if('rforig' in d){collect();S.steps=S.stepsFull||S.steps;S.stepsFull='';paint();return;}
    if('rfdelrec' in d){rfDelSheet(cur,()=>{bg.remove();keepScroll(render);});return;}
    if('rfpick' in d){const name=d.rfpick;const ex=recOf(famOf(name).key);collect();if(ex&&recHas(ex)){load(ex,'rec');}else{S.title=name;if(!touch.rv&&catFor(name))S.rvs=[catFor(name)];}autoFill(true);paint();return;}
    if('rfbank' in d){collect();const L=DISH_ART.filter(a=>a[0]!=='Ingen bild');const sg=S.title.trim()?dishPicks(S.title,S.rvs[0]||'').filter(a=>a[0]!=='Ingen bild'):[];const cell=a=>`<button type="button" class="bk-b${artNow()&&artNow()[0]===a[0]?' sel':''}" data-bk="${esc(a[0])}">${artThumb(a)}<span>${esc(a[0])}</span></button>`;
      const b2=sheet(`<h2>Bildbank</h2>${sg.length?`<div class="fl">Förslag för ${esc(S.title.trim())}</div><div class="bk-g">${sg.map(cell).join('')}</div>`:''}<div class="fl">Alla bilder</div><div class="bk-g">${L.map(cell).join('')}</div><div class="tagbtns"><button class="btn" data-bk="__none">Ingen ikon</button><button class="btn" data-close>Stäng</button></div>`,'Bildbank');
      b2.addEventListener('click',ev=>{const x=ev.target.closest('[data-bk]');if(!x)return;const v=x.dataset.bk;if(v==='__none'){S.noart=true;S.artPick='';}else{S.noart=false;S.artPick=v;}b2.remove();paint();});return;}
    if('rfphoto' in d){const fi=q('#rfFile');if(fi)fi.click();return;}
    collect();
    if('rfm' in d){touch.meal=true;const l=mealList(S.meals.includes(d.rfm)?S.meals.filter(x=>x!==d.rfm):[...S.meals,d.rfm]);if(l.length)S.meals=l;/* minst en typ. En gissad Vego följer inte med till bakning och tillbehör */if(!touch.rv){if(!S.meals.includes('middag'))S.rvs=S.rvs.filter(x=>x!=='v');touch.rv=S.rvs.length>0;}}
    else if('rfrv' in d){touch.rv=true;S.rvs=S.rvs.includes(d.rfrv)?S.rvs.filter(x=>x!==d.rfrv):[...S.rvs,d.rfrv];}
    else if('rfk' in d){touch.kok=true;S.kok=S.kok===d.rfk?'':d.rfk;}
    else if('rfsz' in d){const c0=szShow();S.sz=c0.includes(d.rfsz)?c0.filter(x=>x!==d.rfsz):[...c0,d.rfsz];}
    else if('rfe' in d){touch.egen=true;const i=S.egen.indexOf(d.rfe);if(i>=0)S.egen.splice(i,1);else S.egen.push(d.rfe);}
    else if('rfcase' in d)S.title=rfTitleName(S.title);
    else if('rftest' in d)S.untested=!S.untested;
    else if('rfp' in d)S.port=String(Math.max(1,Math.min(99,(parseInt(S.port)||4)+(+d.rfp))));
    else if('rfkort' in d){rfShortUI(sh,S);return;}
    else if('rfcov' in d){const i=+d.rfcov;if(i>0){const x=S.img.splice(i,1)[0];S.img.unshift(x);}}
    else if('rfcrop' in d){const id=S.img[+d.rfcrop];if(!id)return;openCrop(id,S.ipos[id]||null,p=>{if(p)S.ipos[id]=p;else delete S.ipos[id];paint();});return;}
    else if('rfrm' in d){const id=S.img[+d.rfrm];removed.push(id);delete S.ipos[id];S.img.splice(+d.rfrm,1);}
    else if('rfpaste' in d){const b2=sheet(`<h2>📋 Klistra in ingredienslista</h2><p class="hint" style="margin-top:0">Klistra in flera rader på en gång, så blir varje rad en ingrediens.</p><textarea id="rpT" rows="9" class="qeinput" style="width:100%;box-sizing:border-box" placeholder="500 g köttfärs&#10;1 gul lök&#10;2 dl grädde"></textarea><div class="tagbtns"><button class="btn" data-close>Avbryt</button><button class="btn primary" id="rpGo">Dela upp</button></div>`,'Ingredienser');
      setTimeout(()=>b2.querySelector('#rpT').focus(),60);b2.querySelector('#rpGo').onclick=()=>{const l=b2.querySelector('#rpT').value.split(/\r?\n/).map(x=>x.replace(/^[\s\-•*▪☐□▢✓✔]+/,'').replace(/\s+([,.;:])/g,'$1').trim()).filter(x=>x&&!RF_JUNK.test(x)).map(x=>(/[A-ZÅÄÖ]{3}/.test(x)&&x===x.toUpperCase()&&!/\d/.test(x))?'# '+rfTitleCase(x):x);if(l.length){S.ing=[...S.ing.filter(x=>x.trim()),...l];}b2.remove();paint();toast(l.length?`${l.length} ingredienser tillagda`:'Inget att lägga till');};return;}
    paint();});
  if(o.prefill){apply(o.prefill,'✨ Receptet är inläst. Kolla att alla steg och ingredienser stämmer.');S.open.ing=false;S.open.steps=false;paint();}
}
// Ta bort ett recept (används av formuläret och av ⋯ på receptsidan)
function rfDelSheet(cur,done){if(!cur)return;const b2=sheetModal(`<h2>Ta bort ${esc(cur.t)}?</h2><p class="hint">Receptet och bilderna försvinner.</p><div class="tagbtns"><button class="btn" data-close>Avbryt</button><button class="btn primary" id="rfDelOk">Ta bort</button></div>`,'Ta bort');
  b2.querySelector('#rfDelOk').onclick=()=>{for(const id of cur.img||[])db&&db.doc('bilder/'+id).delete().catch(()=>{});Recipes.remove(cur);b2.remove();toast('Receptet är borttaget');if(done)done();};return b2;}
