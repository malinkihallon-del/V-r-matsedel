/* Kokboken: lägg till och redigera recept */
function openRecipeAdd(o){o=o||{};const bg=sheet('','Nytt recept');const sh=bg.querySelector('.sheet');sh.classList.add('tall','ra-sheet');
  let P=null,orig=null,conn=true,sv=false,dl=false,busy='',err='';const cache={};
  const EN_RX=/\b(the|and|cups?|tbsp|tsp|large|chopped|minced|into|with|until|heat|add)\b/gi,US_RX=/\b(cups?|oz|ounces?|tbsp|tablespoons?|tsp|teaspoons?|lbs?|pounds?|°F|fahrenheit)\b/i;
  const allTx=()=>P?[P.title,...P.ing,P.steps].join('\n'):'';
  const matchG=()=>{const k=o.forceKey||famOf(P.title||o.title||'').key;const g=mGroups().find(x=>x.key===k);return g?{k,t:g.t,n:g.n}:o.forceKey?{k,t:o.title,n:0}:null;};
  const step1=()=>{sh.innerHTML=`<h2>${o.title?'Recept till '+esc(o.title):'Nytt recept'}</h2><button type="button" class="ra-own ra-top" id="raImg">📷 Från skärmdump ›</button><input type="file" id="raFile" accept="image/*" multiple hidden><textarea id="raT" rows="6" class="ra-in" placeholder="Håll in här och välj Klistra in …"></textarea><div class="ra-hint">Öppna receptet, markera all text och kopiera. Klistra sedan in här.</div><textarea id="raCh" rows="2" class="ra-in" style="min-height:0;margin-top:10px" placeholder="Dina ändringar (valfritt) – t.ex. 2 dl ketchup räcker, tillsätt 400 g krossade tomater"></textarea><div class="rf-ksm" style="margin-top:8px"><button type="button" class="qelink" id="raSm"></button><span class="small muted" id="raSmH"></span></div><div id="raMsg" class="ra-err"></div><button type="button" class="btn primary ra-go" id="raGo" disabled>Läs in receptet</button><button type="button" class="ra-own" id="raOwn">eller skriv eget ›</button>`;
    {const sb=sh.querySelector('#raSm'),sh2=sh.querySelector('#raSmH');const pt=()=>{sb.textContent='✨ Claude: '+(smOn()?'På':'Av');sh2.textContent=smOn()?'läser in dina ändringar och gör kortversionen':'allt görs utan Claude';};pt();sb.onclick=()=>{try{localStorage.setItem(SM_K,smOn()?'0':'1');}catch(e){}pt();};}
    const T=sh.querySelector('#raT'),G=sh.querySelector('#raGo'),M=sh.querySelector('#raMsg');let shots=[];T.oninput=()=>{G.disabled=!T.value.trim()&&!shots.length;};
    sh.querySelector('#raOwn').onclick=()=>{bg.remove();openRecipeForm({src:null,kind:'rec',title:o.title,forceKey:o.forceKey,after:o.after});};
    {const BI=sh.querySelector('#raImg'),FI=sh.querySelector('#raFile');BI.onclick=()=>FI.click();
      FI.onchange=()=>{const fl=[...FI.files].filter(f=>/^image\//.test(f.type)).slice(0,6);FI.value='';if(!fl.length)return;shots=fl;BI.textContent='📷 '+fl.length+(fl.length===1?' skärmdump vald':' skärmdumpar valda')+' · byt ›';G.disabled=false;M.textContent='';sh.querySelector('#raCh').focus();toast('Skriv gärna dina ändringar och tryck Läs in receptet');};
      const runShots=async()=>{const fl=shots;const BI=sh.querySelector('#raImg');
        M.textContent='';G.disabled=true;BI.disabled=true;const t0=G.textContent;G.textContent='Claude läser skärmdumparna …';
        const fail=m=>{M.textContent=m;G.disabled=false;BI.disabled=false;G.textContent=t0;};
        try{const R=await rfShotsRecipe(fl,((sh.querySelector('#raCh')||{}).value||'').trim());
          P={title:String(o.title||R.title||'').slice(0,100),ing:R.ing,steps:R.steps,port:R.port,min:R.min,link:''};
          orig=JSON.parse(JSON.stringify(P));sv=false;dl=false;
          {const en=(allTx().match(EN_RX)||[]).length;if(en<8){bg.remove();openRecipeForm({src:null,kind:'rec',title:o.title||P.title,forceKey:o.forceKey,after:o.after,prefill:P,changes:''});toast('Kolla att allt stämmer – du kan ändra fritt');return;}}
          step2();
        }catch(e){fail(rfShotsErr(e));}};sh._runShots=runShots;}
    G.onclick=async()=>{const txt=T.value.trim();if(!txt&&shots.length){sh._runShots();return;}if(!txt)return;M.textContent='';
      if(/^https?:\/\/\S+$/i.test(txt)){G.disabled=true;G.textContent='Hämtar receptet…';const p=await rfFetchRecipe(txt);G.disabled=false;G.textContent='Läs in receptet';
        if(p&&(p.ing.length||p.steps)){P={title:o.title||p.title||'',ing:p.ing.map(rfClean).filter(Boolean),steps:(p.steps||'').split('\n').map(x=>rfStripNum(rfClean(x))).filter(Boolean).join('\n'),port:p.port||'',min:p.min||0,link:txt};}
        else{M.textContent='Länkar kan inte hämtas härifrån. Kopiera texten på receptsidan och klistra in den här i stället.';return;}}
      else{const p=parseRecipeText(txt);if(!p||(!p.ing.length&&!p.steps)){M.textContent='Jag hittade inget recept i texten. Ta med ingredienser och instruktioner.';return;}
        P={title:o.title||p.title||'',ing:p.ing.map(rfClean).filter(Boolean),steps:(p.steps||'').split('\n').map(x=>rfStripNum(rfClean(x))).filter(Boolean).join('\n'),port:p.port||'',min:p.min||0,link:p.link||''};}
      orig=JSON.parse(JSON.stringify(P));sv=false;dl=false;
      {const en=(allTx().match(EN_RX)||[]).length;const ch=(sh.querySelector('#raCh')||{}).value||'';if(en<8||ch.trim()){bg.remove();openRecipeForm({src:null,kind:'rec',title:o.title||P.title,forceKey:o.forceKey,after:o.after,prefill:P,changes:ch.trim()});return;}}
      step2();};
    setTimeout(()=>T.focus(),80);};
  const ai=async()=>{const k=(sv?'s':'')+(dl?'d':'');if(!k){P={...JSON.parse(JSON.stringify(orig)),title:P.title};step2();return;}if(cache[k]){P=JSON.parse(JSON.stringify(cache[k]));step2();return;}
    busy='Gör om receptet…';err='';step2();let sample=null;try{sample=await window.claude.use('sample');}catch(e){}
    if(!sample){busy='';err='Den här funktionen finns inte här just nu.';sv=dl=false;step2();return;}
    const want=[sv?'Översätt allt till naturlig svenska (titel, ingredienser, steg).':'Behåll språket.',dl?'Gör om amerikanska mått (cups, oz, lb, tbsp, tsp, °F) till svenska mått: dl, g, msk, tsk, krm, °C. Avrunda rimligt.':'Behåll måtten som de är.'].join(' ');
    try{const r=await sample.json(`Du hjälper en svensk familj att spara ett recept. ${want} Ändra inget annat, lägg inte till eller ta bort ingredienser eller steg. Svara bara med JSON på formen {"title":string,"ing":[string],"steps":[string]}.\n\nRecept:\n${JSON.stringify({title:orig.title,ing:orig.ing,steps:orig.steps.split('\n')})}`,{modelTier:'quick'});
      if(!r||!Array.isArray(r.ing))throw new Error('format');P={...orig,title:String(r.title||orig.title).slice(0,100),ing:r.ing.map(x=>String(x).slice(0,200)).filter(Boolean),steps:(Array.isArray(r.steps)?r.steps:[]).map(x=>String(x).slice(0,600)).filter(Boolean).join('\n')||orig.steps};cache[k]=JSON.parse(JSON.stringify(P));busy='';}
    catch(e){busy='';err=e&&e.code==='not_granted'?'Claude fick inte hjälpa till den här gången.':e&&e.code==='rate_limited'?'För många förfrågningar just nu. Prova igen om en stund.':'Det gick inte att göra om receptet. Prova igen.';if(sv&&!cache[k])sv=sv;}
    step2();};
  const step2=()=>{const g=matchG();const isEn=(orig?[orig.title,...orig.ing,orig.steps].join(' '):'').match(EN_RX);const showSv=(isEn&&isEn.length>=3)||sv,showDl=US_RX.test(orig?[...orig.ing,orig.steps].join(' '):'')||dl;
    const host=P.link?P.link.replace(/^https?:\/\/(www\.)?/,'').split('/')[0]:'';const meta=[P.port?P.port+' portioner':'',P.min?P.min+' min':'',host].filter(Boolean).join(' · ');
    sh.innerHTML=`<div class="ra-h"><button type="button" class="hl-fmb" id="raBack">‹ Tillbaka</button><b>Granska</b><span></span></div>
    <div class="ra-card"><input class="ra-title" id="raTitle" value="${esc(P.title)}" placeholder="Vad heter receptet?" aria-label="Receptets namn">${meta?`<div class="ra-meta">${esc(meta)}</div>`:''}
    ${g?`<button type="button" class="ra-conn${conn?' on':''}" id="raConn"><span>Koppla till <b>${esc(g.t)}</b>${g.n?` · lagad ${g.n} ${g.n===1?'gång':'gånger'}`:''}</span><i>${conn?'✓':''}</i></button>`:''}
    ${showSv||showDl?`<div class="ra-tg">${showSv?`<button type="button" class="${sv?'on':''}" id="raSv"${busy?' disabled':''}>Översätt till svenska</button>`:''}${showDl?`<button type="button" class="${dl?'on':''}" id="raDl"${busy?' disabled':''}>Gör om till dl/msk</button>`:''}</div>`:''}
    ${busy?`<div class="ra-busy">${esc(busy)}</div>`:''}${err?`<div class="ra-err">${esc(err)}</div>`:''}
    <div class="ra-sec"><b>Ingredienser</b><button type="button" class="gf-lnk" data-raedit>Ändra</button></div>${P.ing.map(x=>`<div class="ra-ing">${esc(x)}</div>`).join('')||'<div class="muted small">Inga hittades</div>'}
    <div class="ra-sec"><b>Gör så här</b><button type="button" class="gf-lnk" data-raedit>Ändra</button></div>${(()=>{let rn=0;return P.steps.split('\n').filter(Boolean).map(x=>/^#/.test(x)?`<div class="ra-sh">${esc(x.replace(/^#+\s*/,''))}</div>`:`<div class="ra-st"><b>${++rn}</b><span>${esc(x)}</span></div>`).join('')||'<div class="muted small">Inga steg hittades</div>';})()}</div>
    <div class="hl-stk"><button type="button" class="btn primary" id="raSave" style="width:100%"${busy?' disabled':''}>Spara recept</button></div>`;sh.scrollTop=0;
    const ti=sh.querySelector('#raTitle');ti.oninput=()=>{P.title=ti.value;};ti.onchange=()=>{if(!o.forceKey)step2();};
    sh.querySelector('#raBack').onclick=step1;const c=sh.querySelector('#raConn');if(c)c.onclick=()=>{conn=!conn;step2();};
    const a=sh.querySelector('#raSv');if(a)a.onclick=()=>{sv=!sv;ai();};const b=sh.querySelector('#raDl');if(b)b.onclick=()=>{dl=!dl;ai();};
    sh.querySelectorAll('[data-raedit]').forEach(x=>x.onclick=()=>{const g2=matchG();bg.remove();openRecipeForm({src:{t:P.title,ing:P.ing.join('\n'),steps:P.steps,port:P.port?String(P.port):'4',time:rfTimeFromMin(P.min),link:P.link||''},kind:'rec',title:P.title,forceKey:conn&&g2?g2.k:o.forceKey,after:o.after});});
    sh.querySelector('#raSave').onclick=()=>{const t0=cap1(String(P.title||'').trim()).slice(0,100);if(!t0){toast('Skriv vad receptet heter');ti.focus();return;}const g2=matchG();const k=conn&&g2?g2.k:famOf(t0).key;
      const prev=home.rec.find(x=>x.k===k&&!(x.ing||x.steps))||null;const meal=g2&&conn?'middag':rkGuessMeal(t0);
      const n={...(prev||{}),k,t:t0,tags:(prev&&prev.tags)||[],own:true,meal,rv:(prev&&prev.rv)||catFor(t0)||'',kok:(prev&&prev.kok)||KOK_MAP[guessKok(t0)]||'',port:String(P.port||'4').slice(0,10),time:rfTimeFromMin(P.min),ing:P.ing.join('\n').slice(0,3000),steps:P.steps.slice(0,5000),link:okLink(P.link||'')||(prev&&prev.link)||'',note:(prev&&prev.note)||''};
      if(!n.at)n.at=Date.now();home.rec=home.rec.filter(x=>x!==prev);home.rec.push(n);saveHome('rec');try{rkVer++;}catch(e){}
      sh.innerHTML=`<div class="ra-done"><div class="ra-ok"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div><h2>Sparat i Kokboken</h2><p>${g2&&conn&&g2.n?`Receptet ligger nu på ${esc(g2.t)}, bredvid de ${g2.n} gånger ni lagat den.`:'Receptet finns nu i Kokboken.'}</p><button type="button" class="btn primary" id="raOpen" style="width:100%">Öppna receptet</button></div>`;
      sh.querySelector('#raOpen').onclick=()=>{bg.remove();if(o.after&&o.forceKey)o.after();else go(slug(k));};};};
  step1();}
function openRecipeImport(onApply){const bg=sheet(`<h2>✨ Importera recept</h2><p class="hint" style="margin-top:0">Klistra in en webbadress eller hela receptet som text, så fyller jag i formuläret åt dig.</p><textarea id="riT" rows="10" class="qeinput" placeholder="https://…  eller klistra in hela recepttexten här" style="width:100%;box-sizing:border-box"></textarea><div class="rf-ksm"><button type="button" class="qelink" id="riSm"></button><span class="small muted" id="riSmH"></span></div><textarea id="riCh" rows="2" class="qeinput" style="width:100%;box-sizing:border-box;margin-top:8px" placeholder="Dina ändringar (valfritt) – t.ex. halvera mängderna, byt grädde mot havregrädde"></textarea><div id="riMsg" class="hint"></div><button type="button" class="qelink" id="riImg">📷 Eller välj skärmdumpar av receptet</button><input type="file" id="riFile" accept="image/*" multiple hidden><div class="tagbtns"><button class="btn" data-close>Avbryt</button><button class="btn primary" id="riGo">Tolka recept</button></div>`,'Importera recept');
  {const sb=bg.querySelector('#riSm'),hh=bg.querySelector('#riSmH');const pt=()=>{sb.textContent='✨ Claude: '+(smOn()?'På':'Av');hh.textContent=smOn()?'gör också en kortversion':'delar bara upp texten';};pt();sb.onclick=()=>{try{localStorage.setItem(SM_K,smOn()?'0':'1');}catch(e){}pt();};}
  bg.querySelector('.sheet').classList.add('tall');const T=bg.querySelector('#riT'),M=bg.querySelector('#riMsg'),B=bg.querySelector('#riGo');const CH=()=>((bg.querySelector('#riCh')||{}).value||'').trim();setTimeout(()=>T.focus(),60);
  {const BI=bg.querySelector('#riImg'),FI=bg.querySelector('#riFile');BI.onclick=()=>FI.click();
    FI.onchange=async()=>{const fl=[...FI.files].filter(f=>/^image\//.test(f.type)).slice(0,6);FI.value='';if(!fl.length)return;M.textContent='Claude läser skärmdumparna …';BI.disabled=true;B.disabled=true;
      try{const R=await rfShotsRecipe(fl,(bg.querySelector('#riCh').value||'').trim());bg.remove();onApply({title:R.title,port:R.port,min:R.min,ing:R.ing,steps:R.steps,temp:R.temp},`✨ Receptet är inläst från skärmdumparna: ${R.ing.length} ingredienser och ${R.steps?R.steps.split('\n').length:0} steg. Kolla att allt stämmer.`);}
      catch(e){M.textContent=rfShotsErr(e);BI.disabled=false;B.disabled=false;}};}
  B.onclick=async()=>{const txt=T.value.trim();if(!txt){T.focus();return;}
    if(/^https?:\/\/\S+$/i.test(txt)){B.disabled=true;M.textContent='Hämtar receptet…';const p=await rfFetchRecipe(txt);B.disabled=false;
      if(p&&(p.ing.length||p.steps)){bg.remove();onApply({...p,link:txt},'✨ Receptet hämtades från sidan. Kolla att allt stämmer.',CH());}
      else{bg.remove();onApply({link:txt},'Sajten tillät inte automatisk hämtning – kopiera bara texten på receptsidan och klistra in den här så delar jag upp den åt dig!');}return;}
    const p=parseRecipeText(txt);if(!p||(!p.ing.length&&!p.steps&&!p.title)){M.textContent='Jag hittade inget recept i texten. Prova att klistra in ingredienser och instruktioner.';return;}
    const ch1=CH();bg.remove();onApply(p,`✨ Receptet är tolkat: ${p.ing.length} ingredienser och ${p.steps?p.steps.split('\n').length:0} steg. Kolla att allt stämmer.`,ch1);};}
function rfDeg(t){return String(t||'').replace(/(\d+)\s*(?:°\s*c\b|°|grader|grad|c\b)(?!\s*°)/gi,'$1°C').replace(/(\d+)\s*°C\s*varmluft/gi,'$1°C varmluft');}
function rfDraftGet(){try{return JSON.parse(localStorage.getItem('matsedel-rf-draft')||'null')}catch(e){return null}}
function rfDraftClear(){try{localStorage.removeItem('matsedel-rf-draft')}catch(e){}}
function rfSnap(S){return {title:S.title,ing:S.ing,steps:S.steps,temp:S.temp,note:S.note,time:S.time,link:S.link,book:S.book,port:S.port,meal:S.meal,rvs:S.rvs,kok:S.kok,egen:S.egen,adj:S.adj||'',kort:S.kort,ico:S.ico};}
function rfDraftBind(sh,S,collect,idf,paint){let tm=0;const has=x=>x&&(String(x.title||'').trim()||(x.ing||[]).some(z=>String(z).trim())||String(x.steps||'').trim()||String(x.note||'').trim());
  const save=()=>{clearTimeout(tm);tm=setTimeout(()=>{try{if(S.dead)return;collect();if(!has(S))return;localStorage.setItem('matsedel-rf-draft',JSON.stringify({id:idf(),ts:Date.now(),S:rfSnap(S)}));}catch(e){}},60);};
  sh.addEventListener('input',save);sh.addEventListener('change',save);sh.addEventListener('focusout',save);{const fl=()=>{if(document.body.contains(sh)&&!S.dead){clearTimeout(tm);try{collect();if(has(S))localStorage.setItem('matsedel-rf-draft',JSON.stringify({id:idf(),ts:Date.now(),S:rfSnap(S)}));}catch(e){}}};addEventListener('pagehide',fl);document.addEventListener('visibilitychange',()=>{if(document.hidden)fl();});}
  const d=rfDraftGet();if(!d||d.id!==idf()||Date.now()-d.ts>14*864e5||!has(d.S))return;
  const same=JSON.stringify({...rfSnap(S),adj:''})===JSON.stringify({...rfSnap({...S,...d.S}),adj:''})&&!d.S.adj;if(same)return;
  setTimeout(()=>{if(!sh.isConnected)return;const orig=JSON.parse(JSON.stringify(rfSnap(S)));Object.assign(S,JSON.parse(JSON.stringify(d.S)));if(!S.ing||!S.ing.length)S.ing=[''];S.open.ing=true;S.open.steps=true;paint();
    const b=document.createElement('div');b.className='rf-draft';const mins=Math.round((Date.now()-d.ts)/6e4);b.innerHTML=`<span>📝 Dina osparade ändringar från ${mins<1?'nyss':mins<60?mins+' min sedan':Math.round(mins/60)+' tim sedan'} är tillbaka.</span><button type="button" class="btn small">Börja om</button>`;
    b.querySelector('button').onclick=()=>{Object.assign(S,orig);if(!S.ing||!S.ing.length)S.ing=[''];try{localStorage.removeItem('matsedel-rf-draft');}catch(e){}paint();toast('Tillbaka till sparad version');};(sh.querySelector('.rfbar')?sh.querySelector('.rfbar').after(b):sh.prepend(b));},30);}
function openRecipeForm(o){o=o||{};const src=o.src||null;const kind=o.kind||'rec';
  const S={kort:'',open:{},tagOpen:false,title:(src&&src.t)||o.title||'',meal:'middag',rvs:[],kok:'',egen:[],port:'4',time:'',ing:[''],steps:'',temp:'',note:'',link:'',book:'',ico:'',img:[],tip:'',stepsFull:''};const touch={};
  const removed=[];let cur=src;
  const load=(r,k)=>{cur=r;S.meal=r.meal||'middag';S.rvs=r.rv?[...rvsOf(r)]:[catFor(r.t)].filter(Boolean);S.kok=r.kok||'';S.egen=[...(r.egen||[])];S.port=r.port||'4';S.time=r.time||'';S.ing=(r.ing||'').split('\n').map(x=>x.trim()).filter(Boolean);if(!S.ing.length)S.ing=[''];S.steps=(r.steps||'').split('\n').filter(Boolean).join('\n');S.temp=r.temp||'';S.kort=r.kort||'';S.note=r.note||'';S.link=r.link||'';S.book=r.book||'';S.ico=r.ico||'';S.img=[...(r.img||[])];touch.meal=touch.rv=touch.kok=touch.egen=true;};
  if(src)load(src,kind);else if(S.title){S.rvs=[catFor(S.title)].filter(Boolean);S.kok=KOK_MAP[guessKok(S.title)]||'';}
  if(!o.mount&&(o.kind||'rec')==='rec'&&!document.querySelector('.sheetbg,.ie-card')&&$('#view'))o.mount=$('#view');
  const inl=!!o.mount;let bg,sh;
  if(inl){setHeader(src?'Redigera recept':'Nytt recept',src&&src.t?src.t:'');bg=document.createElement('div');bg.className='rfinline';sh=document.createElement('div');sh.className='rfsheet rfin';bg.appendChild(sh);o.mount.innerHTML='';o.mount.appendChild(bg);try{window.scrollTo(0,0);}catch(e){}}
  else{bg=sheet('','Recept');sh=bg.querySelector('.sheet');sh.classList.add('tall','rfsheet');}
  const q=s=>sh.querySelector(s);
  const collect=()=>{if(!q('#rfT'))return;S.title=q('#rfT').value;S.ing=[...sh.querySelectorAll('.rfing .rfv')].map(i=>i.value);if(!S.ing.length)S.ing=[''];S.steps=q('#rfSteps').value;S.kort=q('#rfKort')?q('#rfKort').value:S.kort;S.adj=q('#rfAdj')?q('#rfAdj').value:(S.adj||'');[['#rfTemp','temp'],['#rfNote','note'],['#rfTime','time'],['#rfLink','link'],['#rfBook','book']].forEach(([i,k])=>{const e=q(i);if(e)S[k]=e.value;});};
  const chips=(arr,sel,attr,multi)=>arr.map(([id,lab])=>`<button type="button" class="chip${(multi?sel.includes(id):sel===id)?' on':''}" data-${attr}="${esc(id)}">${lab}</button>`).join('');
  const tplIn=timeOpts=>`<div class="rfbar"><button type="button" class="rfb-l" data-rfcancel>Avbryt</button><b>${cur?'Redigerar':'Nytt recept'}</b><button type="button" class="btn primary small" data-rfok>Klar</button></div>
    ${S.tip?`<div class="rf-tip">${esc(S.tip)}</div>`:''}
    ${cur?'':'<button type="button" class="rf-lnk" data-rfimp2>Importera från text, länk eller skärmdump</button>'}<div class="rf-nmw"><button type="button" class="rfb-i rf-more" data-rfmore aria-label="Mer">⋯</button><label class="fl">Namn<input id="rfT" autocomplete="off" placeholder="t.ex. Carbonara" value="${esc(S.title)}"></label></div><div id="rfSug" class="rpl"></div><div id="rfLinkInfo" class="hint" style="margin:2px 0 0"></div>
    <div class="rf-qa"><button type="button" class="chip${S.link||S.book?' on':''}" data-rfmm="src">Länk och kokbok</button><button type="button" class="chip${S.note.trim()?' on':''}" data-rfmm="note">Fusklapp</button><button type="button" class="chip${S.temp.trim()?' on':''}" data-rfmm="temp">Ugn och tid</button>${cur?'<button type="button" class="chip" data-rfmm="imp">Importera</button>':''}</div>
    <div class="rc-edimgs">${S.img.map((id,i)=>`<span class="rc-edimg">${imgTag(id)}${i?`<button type="button" class="rc-cov" data-rfcov="${i}" aria-label="Gör till omslagsbild"></button>`:'<span class="rc-cvb">Omslag</span>'}<button type="button" class="rc-crp" data-rfcrop="${i}" aria-label="Beskär och zooma"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2v14a2 2 0 0 0 2 2h14M2 6h14a2 2 0 0 1 2 2v14"/></svg></button><button type="button" data-rfrm="${i}" aria-label="Ta bort bilden">×</button></span>`).join('')}${S.img.length<6&&db?`<label class="rc-add">📷<span>Lägg till bild</span><input type="file" accept="image/*" id="rfFile" hidden></label>`:''}</div>${S.img.length>1?'<div class="rc-dh">Dra bilderna i sidled – den första blir omslag</div>':''}
    <div class="rf-tags"><div class="rf-sum" id="rfSum" data-h="${esc(rfSumHTML(S))}">${rfSumHTML(S)}</div><button type="button" class="btn small" data-rftog>${S.tagOpen?'Klar':'Ändra'}</button></div>
    <div id="rfTagBox"${S.tagOpen?'':' hidden'}>
    <div class="fl">Typ av måltid</div><div class="wrapchips">${chips(RF_MEAL.map(z=>[z[0],z[2]]),S.meal,'rfm')}</div>
    <div id="rfRvBox"${S.meal==='middag'?'':' hidden'}><div class="fl">Huvudråvara <span class="flh">en eller flera</span></div><div class="wrapchips">${chips(RF_RV,S.rvs,'rfrv',true)}</div></div>
    <div class="fl">Kök / stil <span class="flh">valfritt</span></div><div class="wrapchips">${chips(RF_KOK.map(k=>[k,k]),S.kok,'rfk')}</div>
    <div class="fl">Egenskaper</div><div class="wrapchips">${chips(RF_EGEN.map(z=>[z[0],z[1].replace(/^[^\p{L}]+/u,'')]),S.egen,'rfe',true)}</div></div>
    <div class="rf-row3"><div><div class="fl" style="margin-top:0">Portioner</div><div class="cv-stp"><button type="button" data-rfp="-1" aria-label="Färre">−</button><span><b>${esc(S.port||'4')}</b> port</span><button type="button" data-rfp="1" aria-label="Fler">+</button></div></div>
    <label class="fl" style="margin:0;flex:1;min-width:0">Tid<select id="rfTime"><option value="">Välj…</option>${timeOpts.map(t=>`<option${S.time===t?' selected':''}>${esc(t)}</option>`).join('')}</select></label></div>
    <div class="card cv-card" style="margin-top:12px"><div class="cv-h2"><span>Ingredienser</span></div><div class="rfing">${S.ing.map((x,i)=>`<div class="rfi${/^#/.test(x)?' rfi-h':''}"><button type="button" class="rfh" aria-label="Flytta raden">⋮⋮</button><textarea class="rfv" rows="1" placeholder="${i===0?'500 g köttfärs':'Lägg till ingrediens'}" enterkeyhint="next">${esc(x)}</textarea><button type="button" data-rfdel="${i}" aria-label="Ta bort raden">×</button></div>`).join('')}</div>
    <div class="rf-row2"><button type="button" class="rf-lnk" data-rfadd>+ Ingrediens</button><button type="button" class="rf-lnk" data-rfaddh>+ Rubrik</button><button type="button" class="rf-lnk" data-rfpaste>Klistra in lista</button>${S.ing.some(x=>/\((?![^)]*\d)[^)]*\)/.test(x))?'<button type="button" class="rf-lnk" data-rfpar>Ta bort parenteser</button>':''}</div></div>
    <div class="card cv-card"><div class="cv-h2"><span>Gör så här</span></div><textarea id="rfSteps" hidden>${esc(S.steps)}</textarea>
    <div class="rfst">${rfStRows(S,false)}</div>
    <div class="rf-row2"><button type="button" class="rf-lnk" data-rfsadd>+ Steg</button><button type="button" class="rf-lnk" data-rfsaddh>+ Rubrik</button></div></div>
    <button type="button" hidden data-rfimp></button>${cur&&canWrite?'<button type="button" hidden data-rfdelrec></button>':''}`;
  const more=(only)=>{collect();const sf=(title,html,ok)=>{const b2=sheet(`<h2>${title}</h2>${html}<div class="tagbtns"><button class="btn" data-close>Avbryt</button><button class="btn primary" id="sfOk">Klar</button></div>`,title);b2.querySelector('#sfOk').onclick=()=>{ok(b2);b2.remove();sh.dispatchEvent(new Event('input',{bubbles:true}));paint();};};
    const mm={note:()=>sf('Fusklapp',`<textarea id="sfA" rows="6" class="qeinput" style="width:100%;box-sizing:border-box" placeholder="Dubbla såsen, uteslut spiskummin">${esc(S.note)}</textarea>`,b=>{S.note=b.querySelector('#sfA').value;}),
      temp:()=>sf('Ugnstemperatur och tid',`<input id="sfA" class="qeinput" style="width:100%;box-sizing:border-box" placeholder="t.ex. 200°C i 25 min" value="${esc(S.temp)}">`,b=>{S.temp=b.querySelector('#sfA').value;}),
      src:()=>sf('Länk och kokbok',`<label class="fl">Receptlänk<input id="sfA" type="url" inputmode="url" placeholder="https://…" value="${esc(S.link)}"></label><label class="fl">Kokbok och sida<input id="sfB" placeholder="t.ex. Nagi s. 73" value="${esc(S.book)}"></label>`,b=>{S.link=b.querySelector('#sfA').value;S.book=b.querySelector('#sfB').value;}),
      imp:()=>sh.querySelector('[data-rfimp]').click(),del:()=>{const x=sh.querySelector('[data-rfdelrec]');if(x)x.click();}};
    if(only&&mm[only]){mm[only]();return;}
    const b1=sheet(`<h2>Mer</h2><div class="rf-mm"><button data-mm="imp">Importera från text, länk eller skärmdump</button><button data-mm="note">Fusklapp${S.note.trim()?' <span class="flh">ifylld</span>':''}</button><button data-mm="temp">Ugnstemperatur och tid${S.temp.trim()?' <span class="flh">ifylld</span>':''}</button><button data-mm="src">Länk och kokbok${S.link||S.book?' <span class="flh">ifylld</span>':''}</button>${cur&&canWrite?'<button data-mm="del" class="dng">Ta bort receptet</button>':''}</div>`,'Mer');
    b1.querySelectorAll('[data-mm]').forEach(x=>x.onclick=()=>{const k=x.dataset.mm;b1.remove();mm[k]();});};
  const op=(id,has)=>(S.open[id]===undefined?has:S.open[id])?' open':'';const paint=()=>{const top=inl?(window.scrollY||0):sh.scrollTop;const timeOpts=[...RF_TIME,...(S.time&&!RF_TIME.includes(S.time)?[S.time]:[])];
    sh.innerHTML=inl?tplIn(timeOpts):`<h2>📖 ${cur?'Redigera recept':'Nytt recept'}</h2>
    <button type="button" class="btn rf-imp" data-rfimp>✨ Importera från text, länk eller skärmdump</button>
    ${S.tip?`<div class="rf-tip">${esc(S.tip)}</div>`:''}
    <label class="fl">Vad heter receptet?<input id="rfT" autocomplete="off" placeholder="t.ex. Carbonara" value="${esc(S.title)}"></label><div id="rfSug" class="rpl"></div><div id="rfLinkInfo" class="hint" style="margin:2px 0 0"></div>
    <div class="fl">Bilder</div><div class="rc-edimgs">${S.img.map((id,i)=>`<span class="rc-edimg">${imgTag(id)}${i?`<button type="button" class="rc-cov" data-rfcov="${i}" aria-label="Gör till omslagsbild"></button>`:'<span class="rc-cvb">Omslag</span>'}<button type="button" class="rc-crp" data-rfcrop="${i}" aria-label="Beskär och zooma"><svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 2v14a2 2 0 0 0 2 2h14M2 6h14a2 2 0 0 1 2 2v14"/></svg></button><button type="button" data-rfrm="${i}" aria-label="Ta bort bilden">×</button></span>`).join('')}${S.img.length<6&&db?`<label class="rc-add">📷<span>Lägg till bild</span><input type="file" accept="image/*" id="rfFile" hidden></label>`:''}</div>${S.img.length>1?'<div class="rc-dh">Dra bilderna i sidled – den första blir omslag</div>':''}
    <div class="rf-tags"><div class="rf-sum" id="rfSum" data-h="${esc(rfSumHTML(S))}">${rfSumHTML(S)}</div><button type="button" class="btn small" data-rftog>${S.tagOpen?'Klar':'✎ Ändra'}</button></div>
    <div id="rfTagBox"${S.tagOpen?'':' hidden'}>
    <div class="fl">Typ av måltid</div><div class="wrapchips">${chips(RF_MEAL.map(z=>[z[0],z[2]]),S.meal,'rfm')}</div>
    <div id="rfRvBox"${S.meal==='middag'?'':' hidden'}><div class="fl">Huvudråvara <span class="flh">en eller flera</span></div><div class="wrapchips">${chips(RF_RV,S.rvs,'rfrv',true)}</div></div>
    <div class="fl">Kök / stil <span class="flh">valfritt</span></div><div class="wrapchips">${chips(RF_KOK.map(k=>[k,k]),S.kok,'rfk')}</div>
    <div class="fl">Egenskaper</div><div class="wrapchips">${chips(RF_EGEN.map(z=>[z[0],z[1].replace(/^[^\p{L}]+/u,'')]),S.egen,'rfe',true)}</div></div>
    <div class="rf-row3"><div><div class="fl" style="margin-top:0">Portioner</div><div class="cv-stp"><button type="button" data-rfp="-1" aria-label="Färre">−</button><span><b>${esc(S.port||'4')}</b> port</span><button type="button" data-rfp="1" aria-label="Fler">+</button></div></div>
    <label class="fl" style="margin:0;flex:1;min-width:0">Tid<select id="rfTime"><option value="">Välj…</option>${timeOpts.map(t=>`<option${S.time===t?' selected':''}>${esc(t)}</option>`).join('')}</select></label></div>
    <details class="rf-d" data-rfd="ing"${op('ing',S.ing.some(x=>x.trim()))}><summary>🥕 Ingredienser <span class="flh">${S.ing.filter(x=>x.trim()).length?S.ing.filter(x=>x.trim()).length+' rader':'en per rad, # för rubrik'}</span></summary>
    <div class="rfing">${S.ing.map((x,i)=>`<div class="rfi${/^#/.test(x)?' rfi-h':''}"><input class="rfv" value="${esc(x)}" placeholder="${i===0?'500 g köttfärs':'Lägg till ingrediens'}" enterkeyhint="next">${S.ing.length>1?'<button type="button" class="rfh" aria-label="Flytta raden">⋮⋮</button>':''}<button type="button" data-rfdel="${i}" aria-label="Ta bort raden">×</button></div>`).join('')}</div>
    <div class="rf-row2"><button type="button" class="btn small" data-rfadd>+ Rad</button><button type="button" class="btn small" data-rfaddh>+ Rubrik</button><button type="button" class="btn small" data-rfpaste>📋 Klistra in ingredienslista</button>${S.ing.some(x=>/\((?![^)]*\d)[^)]*\)/.test(x))?'<button type="button" class="btn small" data-rfpar>✂️ Ta bort parenteser</button>':''}</div></details>
    <details class="rf-d" data-rfd="steps"${op('steps',S.steps.trim())}><summary>👩‍🍳 Gör så här <span class="flh">${S.steps.trim()?S.steps.split(/\n+/).filter(l=>l.trim()).length+' steg':'varje rad blir ett steg'}</span></summary>
    <textarea id="rfSteps" hidden>${esc(S.steps)}</textarea>
    <div class="rfst">${rfStRows(S,true)}</div>
    <div class="rf-row2"><button type="button" class="btn small" data-rfsadd>+ Steg</button><button type="button" class="btn small" data-rfsaddh>+ Rubrik</button></div>
    <div id="rfStepN" class="hint" style="margin:0" hidden></div>
    <label class="fl">Ugnstemperatur / tillagningstid <span class="flh">valfritt</span><input id="rfTemp" placeholder="t.ex. 200°C i 25 min" value="${esc(S.temp)}"></label></details>
    <details class="rf-d" data-rfd="note"${op('note',S.note.trim())}><summary>📝 Min fusklapp <span class="flh">egna tips och ändringar</span></summary>
    <textarea id="rfNote" rows="3" placeholder="Dubbla såsen, uteslut spiskummin">${esc(S.note)}</textarea></details>
    <details class="rf-src"${S.link||S.book?' open':''}><summary>🔗 Källa <span class="flh">länk, kokbok och sida</span></summary><label class="fl">Receptlänk<input id="rfLink" type="url" inputmode="url" placeholder="https://…" value="${esc(S.link)}"></label>
    <label class="fl">Kokbok och sida<input id="rfBook" placeholder="t.ex. Nagi s. 73" value="${esc(S.book)}"></label></details>
    <div class="tagbtns">${cur&&canWrite?'<button type="button" class="btn" data-rfdelrec>Ta bort</button>':'<button type="button" class="btn" data-close>Avbryt</button>'}<button type="button" class="btn primary" data-rfok>Spara recept</button></div>`;
    if(inl){try{window.scrollTo(0,top);}catch(e){}}else sh.scrollTop=top;stepN();info();rfStFit(sh);};
  const stepN=()=>{const n=(q('#rfSteps')?q('#rfSteps').value:'').split(/\n+/).filter(l=>l.trim()).length;const e=q('#rfStepN');if(e)e.textContent=n?`${n} ${n===1?'steg':'steg'} – numreras automatiskt`:'';};
  const info=()=>{const e=q('#rfLinkInfo');if(!e||S.meal!=='middag')return;const t=(q('#rfT').value||'').trim().toLowerCase();const hit=t&&dishNames().find(x=>x.t.toLowerCase()===t);e.textContent=!t?'':hit?`🔗 Kopplad till rätten i arkivet · lagad ${hit.n} ${hit.n===1?'gång':'gånger'}`:'✨ Ny rätt som inte lagats än';};
  const sync=()=>{sh.querySelectorAll('[data-rfm]').forEach(b=>b.classList.toggle('on',b.dataset.rfm===S.meal));sh.querySelectorAll('[data-rfrv]').forEach(b=>b.classList.toggle('on',S.rvs.includes(b.dataset.rfrv)));sh.querySelectorAll('[data-rfk]').forEach(b=>b.classList.toggle('on',b.dataset.rfk===S.kok));sh.querySelectorAll('[data-rfe]').forEach(b=>b.classList.toggle('on',S.egen.includes(b.dataset.rfe)));const bx=q('#rfRvBox');if(bx)bx.hidden=S.meal!=='middag';const sm=q('#rfSum');if(sm){const h=rfSumHTML(S);if(sm.dataset.h!==h){sm.innerHTML=h;sm.dataset.h=h;}}};
  const autoFill=nc=>{if(nc!==true)collect();const a=rfAuto(S);if(!touch.meal)S.meal=a.meal;if(S.meal!=='middag')S.rvs=[];else if(!touch.rv)S.rvs=[a.rv].filter(Boolean);if(!touch.kok)S.kok=a.kok;if(!touch.egen)S.egen=a.egen;sync();};
  if(!src&&S.title)autoFill();
  const base=JSON.stringify(rfSnap(S));
  paint();setTimeout(()=>{if(!S.title&&q('#rfT'))q('#rfT').focus();},80);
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
    const mv=ev=>{let bf=null;for(const c of box.children){if(c===row)continue;const b=c.getBoundingClientRect();if(ev.clientY<b.top+b.height/2){bf=c;break;}}if(bf!==row.nextElementSibling)box.insertBefore(row,bf);
      if(inl){if(ev.clientY<130)window.scrollBy(0,-14);else if(ev.clientY>innerHeight-140)window.scrollBy(0,14);}else{const sr=sh.getBoundingClientRect();if(ev.clientY<sr.top+70)sh.scrollTop-=12;else if(ev.clientY>sr.bottom-70)sh.scrollTop+=12;}};
    const up=()=>{window.removeEventListener('pointermove',mv);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);document.removeEventListener('touchmove',noTouchScroll,{passive:false});row.classList.remove('rfi-drag');
      if(isIng)S.ing=[...box.querySelectorAll('.rfv')].map(i=>i.value);else S.steps=[...box.querySelectorAll('textarea')].map(t=>{const v=t.value.replace(/\n+/g,' ').trim();return t.dataset.h&&v?'# '+v.replace(/^#+\s*/,''):v;}).filter(Boolean).join('\n');const ix=[...box.children].indexOf(row),y0=row.getBoundingClientRect().top;paint();{const nb=sh.querySelector(isIng?'.rfing':'.rfst'),nr=nb&&nb.children[ix];if(nr){const dd=nr.getBoundingClientRect().top-y0;if(inl)window.scrollBy(0,dd);else sh.scrollTop+=dd;}}sh.dispatchEvent(new Event('input',{bubbles:true}));};
    window.addEventListener('pointermove',mv);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);};
    if(h){e.preventDefault();go();return;}if(e.target.closest('button')||e.target===document.activeElement)return;longPress(e,380,()=>{try{navigator.vibrate&&navigator.vibrate(12);}catch(x){}go();});});
  sh.addEventListener('change',e=>{if(e.target.id==='rfT'||e.target.id==='rfSteps'||e.target.id==='rfTemp'||e.target.id==='rfTime'||e.target.closest('.rfing'))autoFill();});
  sh.addEventListener('input',e=>{if(e.target.closest('.rfst')){rfStSync(sh);rfStFit(sh,e.target);return;}if(e.target.tagName==='TEXTAREA'&&e.target.closest('.rfing'))rfStFit(sh,e.target);if(e.target.closest('.rfing')){const r=e.target.closest('.rfi');if(r)r.classList.toggle('rfi-h',/^#/.test(e.target.value));}if(e.target.id==='rfSteps')stepN();if(e.target.id!=='rfT')return;info();const t=e.target.value.trim().toLowerCase();const L=q('#rfSug');
    if(S.meal!=='middag'||t.length<2){L.innerHTML='';return;}const l=dishNames().filter(x=>x.t.toLowerCase().includes(t)&&x.t.toLowerCase()!==t).slice(0,5);
    L.innerHTML=l.map(x=>`<button type="button" class="sugrow" data-rfpick="${esc(x.t)}"><span class="sg-t"><b>${esc(x.t)}</b>${recHas(recOf(famOf(x.t).key))?'<span>Har recept</span>':'<span>Finns i arkivet</span>'}</span></button>`).join('');});
  sh.addEventListener('toggle',e=>{const id=e.target.dataset&&e.target.dataset.rfd;if(id)S.open[id]=e.target.open;},true);
  sh.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.closest('.rfing')){e.preventDefault();collect();const i=[...sh.querySelectorAll('.rfing .rfv')].indexOf(e.target);S.ing.splice(i+1,0,'');paint();setTimeout(()=>{const n=sh.querySelectorAll('.rfing .rfv')[i+1];if(n)n.focus();},30);}});
  sh.addEventListener('change',async e=>{if(e.target.id!=='rfFile')return;const f=e.target.files&&e.target.files[0];if(!f)return;collect();const lab=e.target.closest('.rc-add');lab.classList.add('busy');lab.querySelector('span').textContent='Sparar…';
    try{S.img.push(await storeImg(f,famOf(S.title||'recept').key));}catch(er){toast('Bilden kunde inte sparas. Prova en mindre bild.');}paint();});
  const apply=(p,tip)=>{collect();if(p.title)S.title=p.title;if(p.port)S.port=String(p.port);if(p.min)S.time=rfTimeFromMin(p.min);if(p.ing&&p.ing.length)S.ing=p.ing.map(rfClean).map(rfParen).filter(Boolean);if(p.steps){const full=p.steps.split('\n').map(rfClean).filter(Boolean).join('\n');S.steps=full;S.stepsFull='';}if(p.temp)S.temp=p.temp;if(p.link)S.link=p.link;S.tip=tip||'';
    S.open.ing=S.open.steps=undefined;autoFill(true);paint();};
  const save=()=>{collect();const t=cap1(S.title.replace(/\s+[–—-]*\s*$/,'')).slice(0,100);if(!t){toast('Skriv vad receptet heter');q('#rfT').focus();return;}
    let link=S.link.trim();if(link&&!/^https?:\/\//i.test(link))link='https://'+link;
    const base={port:String(S.port||'').slice(0,10),time:S.time.slice(0,30),ing:S.ing.map(x=>x.trim()).filter(Boolean).join('\n').slice(0,3000),steps:rfDeg(S.steps.split(/\n+/).map(l=>rfStripNum(l.trim())).filter(Boolean).join('\n')).slice(0,5000),note:rfDeg(S.note.trim()).slice(0,1500),link:okLink(link),book:S.book.trim().slice(0,120),img:S.img,kok:S.kok,egen:S.egen,temp:rfDeg(S.temp.trim()).slice(0,40),ico:S.ico,kort:rfDeg(S.kort.trim()).slice(0,3000)};
    {const prev=home.rec.includes(cur)?cur:null;const k=(prev&&prev.k)||o.forceKey||famOf(t).key;const n={...(prev||{}),...base,k,t,meal:S.meal,rv:S.meal==='middag'?S.rvs[0]||'':'',rvs:S.meal==='middag'&&S.rvs.length>1?[...S.rvs]:undefined,tags:(prev&&prev.tags)||[],own:true};if(k!==famOf(t).key)n.vr=true;else delete n.vr;
      if(!n.at)n.at=(prev&&prev.at)||Date.now();Recipes.put(n,{to:'rec',prev,cur,dup:x=>x.k===k&&String(x.t).toLowerCase()===t.toLowerCase()});}
    for(const id of removed)db&&db.doc('bilder/'+id).delete().catch(()=>{});
    S.dead=true;rfDraftClear();bg.remove();toast('Receptet är sparat');if(o.after)o.after();else keepScroll(render);};
  rfDraftBind(sh,S,collect,()=>cur&&home.rec.includes(cur)?'id:'+(cur.k||cur.t):'new:'+String(o.title||o.forceKey||'').trim().toLowerCase(),()=>paint());
  bg.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!sh.contains(b))return;
    if(b.hasAttribute('data-close'))return;
    const d=b.dataset;
    if('rfok' in d){save();return;}
    if('rfmore' in d){more();return;}
    if('rfmm' in d){more(d.rfmm);return;}
    if('rfimp2' in d){collect();sh.querySelector('[data-rfimp]').click();return;}
    if('rfcancel' in d){collect();const fin=()=>{S.dead=true;rfDraftClear();bg.remove();if(o.after)o.after();else keepScroll(render);};
      if(JSON.stringify(rfSnap(S))===base){fin();return;}
      const b2=sheet(`<h2>Kasta ändringarna?</h2><p class="hint" style="margin-top:0">Det du ändrat sparas inte.</p><div class="tagbtns"><button class="btn" data-close>Fortsätt redigera</button><button class="btn primary" id="rfKast">Kasta</button></div>`,'Kasta');b2.querySelector('#rfKast').onclick=()=>{b2.remove();fin();};return;}
    if('rfadj' in d){const ch=(q('#rfAdj').value||'').trim();if(!ch)return;collect();
      if(!smOn()){S.note=(S.note?S.note+'\n':'')+ch;S.adj='';toast('Sparat under Bra att veta – slå på Claude för att ändra receptet');paint();return;}
      b.disabled=true;b.textContent='Uppdaterar …';
      rfApplyChanges(S,ch).then(r=>{if(r){S.ing=r.ing;S.steps=r.steps;S.adj='';S.open.ing=true;S.open.steps=true;S.tip='✨ Ändringen är inlagd – kolla att det blev rätt.';}else{S.adj=ch;S.tip='Det gick inte att uppdatera – försök igen med andra ord.';}if(sh.isConnected)paint();}).catch(()=>{S.adj=ch;S.tip='Claude svarade inte – försök igen.';if(sh.isConnected)paint();});return;}
    if('rfx' in d){collect();const k=d.rfx;if(k.startsWith('rv:')){touch.rv=true;S.rvs=S.rvs.filter(x=>x!==k.slice(3));}else if(k==='kok'){touch.kok=true;S.kok='';}else if(k.startsWith('e:')){touch.egen=true;S.egen=S.egen.filter(x=>x!==k.slice(2));}paint();return;}
    if('rftog' in d){collect();S.tagOpen=!S.tagOpen;paint();return;}
    if('rfimp' in d){collect();openRecipeImport((p,tip,ch)=>{apply(p,tip);S.open.ing=false;S.open.steps=false;paint();if(ch)runCh(ch);});return;}
    if('rfpar' in d){collect();let n=0;S.ing=S.ing.map(x=>{const y=rfParen(x);if(y!==x)n++;return y;});toast(n?n+' rader förenklade':'Inget att ta bort');paint();return;}
    if('rfshort' in d){collect();const f=S.steps;const sh=rfShorten(f);if(sh!==f){S.stepsFull=f;S.steps=sh;}paint();return;}
    if('rforig' in d){collect();S.steps=S.stepsFull||S.steps;S.stepsFull='';paint();return;}
    if('rfdelrec' in d){const b2=sheet(`<h2>Ta bort ${esc(cur.t)}?</h2><p class="hint">Receptet och bilderna försvinner.</p><div class="tagbtns"><button class="btn" data-close>Avbryt</button><button class="btn primary" id="rfDelOk">Ta bort</button></div>`,'Ta bort');
      b2.querySelector('#rfDelOk').onclick=()=>{for(const id of cur.img||[])db&&db.doc('bilder/'+id).delete().catch(()=>{});Recipes.remove(cur);b2.remove();bg.remove();toast('Receptet är borttaget');keepScroll(render);};return;}
    if('rfpick' in d){const name=d.rfpick;const ex=recOf(famOf(name).key);collect();if(ex&&recHas(ex)){load(ex,'rec');}else{S.title=name;if(!touch.rv&&catFor(name))S.rvs=[catFor(name)];}autoFill(true);paint();return;}
    collect();
    if('rfm' in d){touch.meal=true;S.meal=d.rfm;if(S.meal!=='middag')S.rvs=[];}
    else if('rfrv' in d){touch.rv=true;S.rvs=S.rvs.includes(d.rfrv)?S.rvs.filter(x=>x!==d.rfrv):[...S.rvs,d.rfrv];}
    else if('rfk' in d){touch.kok=true;S.kok=S.kok===d.rfk?'':d.rfk;}
    else if('rfe' in d){touch.egen=true;const i=S.egen.indexOf(d.rfe);if(i>=0)S.egen.splice(i,1);else S.egen.push(d.rfe);}
    else if('rfp' in d)S.port=String(Math.max(1,Math.min(99,(parseInt(S.port)||4)+(+d.rfp))));
    else if('rfdel' in d){S.ing.splice(+d.rfdel,1);if(!S.ing.length)S.ing=[''];}
    else if('rfaddh' in d){S.open.ing=true;S.ing.push('# ');paint();setTimeout(()=>{const l=sh.querySelectorAll('.rfing .rfv');if(l.length){const x=l[l.length-1];x.focus();x.setSelectionRange(2,2);}},30);return;}
    else if('rfsadd' in d){S.open.steps=true;S.steps=(S.steps.trim()?S.steps.trim()+'\n':'')+'…';paint();setTimeout(()=>{const l=sh.querySelectorAll('.rfst textarea');if(l.length){const x=l[l.length-1];x.value='';x.focus();rfStSync(sh);}},30);return;}
    else if('rfsaddh' in d){S.open.steps=true;S.steps=(S.steps.trim()?S.steps.trim()+'\n':'')+'# …';paint();setTimeout(()=>{const l=sh.querySelectorAll('.rfst textarea');if(l.length){const x=l[l.length-1];x.value='';x.focus();rfStSync(sh);}},30);return;}
    else if('rfsdel' in d){const L=S.steps.split('\n').filter(l=>l.trim());L.splice(+d.rfsdel,1);S.steps=L.join('\n');}
    else if('rfsup' in d){const L=S.steps.split('\n').filter(l=>l.trim());const k=+d.rfsup;if(k>0){[L[k-1],L[k]]=[L[k],L[k-1]];S.steps=L.join('\n');}}
    else if('rfkort' in d){rfShortUI(sh,S);return;}
    else if('rfsm' in d){try{localStorage.setItem(SM_K,smOn()?'0':'1');}catch(e){}toast(smOn()?'Claude är på':'Claude är av');paint();return;}
    else if('rfadd' in d){S.open.ing=true;S.ing.push('');paint();setTimeout(()=>{const l=sh.querySelectorAll('.rfing .rfv');if(l.length)l[l.length-1].focus();},30);return;}
    else if('rfcov' in d){const i=+d.rfcov;if(i>0){const x=S.img.splice(i,1)[0];S.img.unshift(x);}}
    else if('rfcrop' in d){const i=+d.rfcrop;openCrop(S.img[i],async nid=>{removed.push(S.img[i]);S.img[i]=nid;paint();});return;}
    else if('rfrm' in d){removed.push(S.img[+d.rfrm]);S.img.splice(+d.rfrm,1);}
    else if('rfpaste' in d){const b2=sheet(`<h2>📋 Klistra in ingredienslista</h2><p class="hint" style="margin-top:0">Klistra in flera rader på en gång, så blir varje rad en ingrediens.</p><textarea id="rpT" rows="9" class="qeinput" style="width:100%;box-sizing:border-box" placeholder="500 g köttfärs&#10;1 gul lök&#10;2 dl grädde"></textarea><div class="tagbtns"><button class="btn" data-close>Avbryt</button><button class="btn primary" id="rpGo">Dela upp</button></div>`,'Ingredienser');
      setTimeout(()=>b2.querySelector('#rpT').focus(),60);b2.querySelector('#rpGo').onclick=()=>{const l=b2.querySelector('#rpT').value.split(/\r?\n/).map(x=>x.replace(/^[\s\-•*▪☐□▢✓✔]+/,'').replace(/\s+([,.;:])/g,'$1').trim()).filter(x=>x&&!RF_JUNK.test(x)).map(x=>(/[A-ZÅÄÖ]{3}/.test(x)&&x===x.toUpperCase()&&!/\d/.test(x))?'# '+rfTitleCase(x):x);if(l.length){S.ing=[...S.ing.filter(x=>x.trim()),...l];}b2.remove();paint();toast(l.length?`${l.length} ingredienser tillagda`:'Inget att lägga till');};return;}
    paint();});
  if(o.prefill){apply(o.prefill,'✨ Receptet är inläst. Öppna ingredienser och steg för att se allt.');S.open.ing=false;S.open.steps=false;paint();
    runCh(o.changes);}
  async function runCh(ch0){const ch=(ch0||'').trim();
      if(ch){let done=false;if(smOn()){S.tip='✨ Lägger in dina ändringar …';paint();try{const r=await rfApplyChanges(S,ch);if(r){S.ing=r.ing;S.steps=r.steps;S.tip='✨ Dina ändringar är inlagda – kolla att det blev rätt.';done=true;}}catch(e){}}
        if(!done){S.note=(S.note?S.note+'\n':'')+ch;S.tip=smOn()?'Claude svarade inte – ändringarna ligger under Bra att veta.':'Ändringarna ligger under Bra att veta.';}paint();}}
}
function openRecPick(after){openRecipeForm({after});}
