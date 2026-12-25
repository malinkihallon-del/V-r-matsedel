// ===== Frysen (ersätter Hemma-vyn, nås via + → Frysen) =====
// Överst en rad att skriva i (Enter lägger till, komma ger flera saker), under den listan sorterad efter nyckelord med − och + på varje rad.
// Varje sak sparas som en vanlig vara i home.inv (loc:'frys') så att planeringshjälp, Idéer m.m. fortfarande ser vad som finns.
// raw = texten som skrevs (2 lövbiff 300 g); fl/fp = plats från den gamla skrivrutan, styr bara ordningen. Kyl och skafferi ligger kvar orörda i home.inv.
const FR_CATS=[ // första träffen vinner: fisk före kött (laxfilé), färdigmat före grönsaker och bröd (kålpudding, kroppkakor)
  ['Fisk & skaldjur',/fisk|lax|torsk|räk|sej|kolja|skaldjur|musslor|kräft|tonfisk|sill|rödspätt|pangasius|kummel|pollock|alaska|scampi|hummer|krabba|bläckfisk|calamari|salmon|shrimp|prawn/i],
  ['Kött & chark',/kött(?!färssås)|färs(?!sås)|korv|bacon|skinka|fläsk|biff|kotlett|kyckl|kalkon|lamm|vilt|älg|hjort|rådjur|stek|filé|file|schnitzel|burgare|chorizo|salami|nugget|kebab|pulled|späck|revben|spare|entrecote|högrev|lever|vingar|wings|chicken|tenders|beef|pork|bratwurst|prosciutto|pancetta/i],
  ['Färdigmat & rester',/rest|soppa|gryta|lasagne|pizza(?!deg)|pannkak|köttbull|färdig|låda|lådor|pytt|pirog|dumpling|gyoza|vårrull|piroger|matlåda|chili|bolognese|köttfärssås|gratäng|sås|kålpudding|kåldolm|kroppkak|pölsa|tacos|burrito|enchilada|wrap|nudlar|noodles/i],
  ['Grönsaker',/ärt|bön|majs|spenat|broccoli|grönsak|wok|lök|morot|potatis|pommes|blomkål|paprika|svamp|kantarell|sallad|purjo|zucchini|rotfrukt|klyftor|edamame|örter|persilja|dill|gräslök|basilika|ingefära|vitlök|krokett|rösti|hasselback|kål|squash|aubergine|tomat|sparris|fries|peas/i],
  ['Bär & frukt',/bär|lingon|jordgubb|hallon|mango|frukt|äpple|banan|ananas|persika|rabarber|smoothie|vindruv|körsbär|plommon/i],
  ['Bröd & bak',/bröd|bulle|bullar|deg|kaka|kakor|tortilla|bagel|croissant|fralla|frallor|limpa|baguette|scones|muffin|semla|semlor|lussekatt|pepparkak|tårta|smördeg|wienerbröd|kanelbull|macka|mackor|naan|pita|tunnbröd|våffl/i],
  ['Glass & dessert',/glass|sorbet|dessert|isglass|pinne|struts|cheesecake|paj|brûlée|brulee/i],
  ['Smör, ost & mejeri',/smör|ost|grädde|mjölk|yoghurt|keso|ägg|cheddar|mozzarella|parmesan|halloumi|feta|riven|crème|creme|kvarg/i]
];
const FR_OVR='Övrigt';
function frCat(t){const s=String(t||'');for(const [n,rx] of FR_CATS)if(rx.test(s))return n;return FR_OVR;}
const frCatOf=it=>it.fc||frCat(it.raw||it.t); // fc = kategori som valts för hand i redigeringsbladet
const frItems=()=>home.inv.filter(x=>x.loc==='frys').map((x,i)=>[x,i]).sort((a,b)=>((a[0].fl??1e4+a[1])-(b[0].fl??1e4+b[1]))||((a[0].fp||0)-(b[0].fp||0))).map(z=>z[0]);
// "blandfärs 1 förp 200 g" läses som 1 förp (med 200 g i namnet), inte som 200 g, så att den kan räknas med − och +
const frNorm=r=>r.replace(/^(.+?)\s+(\d+(?:,\d+)?)\s*(förp|förpackning(?:ar)?|påse|påsar|burk|burkar|paket|pkt)\.?\s+(\d+(?:[,.]\d+)?\s*(?:g|kg|hg|ml|cl|dl|l))$/i,"$2 $3 $1 $4");
function frRaw(it){if(it.raw)return frNorm(it.raw);const n=invName(it.t).toLowerCase(),q=String(Math.round(it.q*100)/100).replace('.',',');const u=it.u&&!/^(st|styck|stycken)$/i.test(it.u)?it.u:'';return (u?n+' '+q+' '+u:(it.q!==1?q+' ':'')+n)+(it.p?' '+it.p:'');}
// Raden i listan: namnet med stor bokstav, mängden för sig (8 → "8", 1 förp 200 g → "1 förp · 200 g")
function frShow(it){const P=parseInv(frRaw(it));const q=String(Math.round(P.q*100)/100).replace('.',',');const ex=[];
  const nm=P.t.replace(/\s+(\d+(?:[,.]\d+)?\s*(?:g|kg|hg|ml|cl|dl|l|förp|förpackning(?:ar)?|st|påse|påsar|burk|burkar|bitar|port)\b\.?)/gi,(m,x)=>{ex.push(x.trim());return '';}).trim()||P.t; // mängd som skrivits efter namnet flyttas till grått
  return [nm.charAt(0).toUpperCase()+nm.slice(1),[P.q!==1||P.u?q+(P.u?' '+P.u:''):'',...ex,P.p||''].filter(Boolean).join(' · '),P,ex];}
// Text → delar, en per rad eller med komma (men inte decimalkomma, 0,5)
function frParts(txt){const P=[];String(txt||'').split('\n').map(l=>l.split(/,(?!\d)/).map(x=>x.trim()).filter(Boolean)).filter(r=>r.length).forEach((r,fl)=>r.forEach((raw,fp)=>P.push({raw:raw.slice(0,80),fl,fp})));return P;}
// Kategorierna är hopfällda (namn och antal); ett tryck fäller ut och det minns appen. Det som skrivs i rutan söker också: träffarna visas uppfällda
let frOpen=new Set();try{frOpen=new Set(JSON.parse(localStorage.getItem('matsedel-fropen')||'[]'));}catch(e){}
const frQ=s=>{const p=frParts(s);if(p.length!==1)return '';const r=parseInv(p[0].raw);return String(r.t||p[0].raw).toLowerCase().trim();};
function frGroupsHTML(q){const L=frItems();if(!L.length)return `<div class="fr-empty">Frysen är tom. Skriv det ni har i raden ovanför.</div>`;
  const G={};for(const it of L){const c=frCatOf(it);(G[c]=G[c]||[]).push(it);}
  const hit=it=>!q||frShow(it)[0].toLowerCase().includes(q)||String(it.raw||it.t).toLowerCase().includes(q);
  const h=[...FR_CATS.map(c=>c[0]),FR_OVR].filter(n=>G[n]).map(n=>{const m=G[n].filter(hit);if(q&&!m.length)return '';const op=!!q||frOpen.has(n);
    return `<section class="fr-g${op?' op':''}"><button type="button" class="fr-gh" data-frcat="${esc(n)}" aria-expanded="${op}"><h3>${esc(n)}</h3><span>${q?m.length+' av '+G[n].length:G[n].length}</span><i class="fr-cv" aria-hidden="true">›</i></button>${op?m.map(frRowHTML).join(''):''}</section>`;}).join('');
  return h||`<div class="fr-empty">Inget i frysen heter så. Tryck Enter för att lägga till.</div>`;}
const frFq=x=>String(Math.round(x*100)/100).replace('.',',');
const FR_MET=/^(g|kg|hg|gram|ml|cl|dl|l|liter)$/i; // mått i gram och liter räknas inte med − och +
// Raden: namnet med en grå rad under (förp · 200 g) och antalet med − och + till höger
function frRowHTML(it){const [nm,,P,ex]=frShow(it);const met=FR_MET.test(P.u||'');
  const sub=[met?frFq(P.q)+' '+P.u:P.u,...ex,P.p||''].filter(Boolean).join(' · ');
  const st=met?'':canWrite?`<div class="fr-st"><button type="button" data-frq="${esc(it.id)}" data-d="-1" aria-label="En ${esc(nm)} mindre">−</button><b>${frFq(P.q)}</b><button type="button" data-frq="${esc(it.id)}" data-d="1" aria-label="En ${esc(nm)} till">+</button></div>`:`<b class="fr-qn">${frFq(P.q)}</b>`;
  return `<div class="fr-row"><button type="button" class="fr-nm" data-fred="${esc(it.id)}"${canWrite?'':' disabled'}><span>${esc(nm)}</span>${sub?`<small>${esc(sub)}</small>`:''}</button>${st}</div>`;}
// Nytt antal: texten byggs om så att den fortfarande går att läsa (2 lövbiff 300 g)
function frSetQ(it,q){const P=parseInv(frRaw(it));const nm=P.t.toLowerCase()+(P.p?' '+P.p:''),u=P.u;
  const raw=(u?nm+' '+frFq(q)+' '+u:(q!==1||/\d/.test(nm)?frFq(q)+' ':'')+nm).slice(0,80);const r=parseInv(raw);
  it.raw=raw;it.t=r.t;it.q=r.q;it.u=r.u;if(r.p)it.p=r.p;else delete it.p;it.d=isoDay();}
// Lägg till rader (en sak per rad eller med komma). Finns samma sak redan läggs antalet ihop.
function frAdd(lines){let n=0;for(const raw0 of lines.flatMap(l=>frParts(l).map(p=>frNorm(p.raw)))){const r=parseInv(raw0);if(!r.t)continue;n++;
    const k=r.t.toLowerCase(),same=!FR_MET.test(r.u||'')&&!r.p&&frItems().find(o=>{const P=parseInv(frRaw(o));return P.t.toLowerCase()===k&&(P.u||'')===(r.u||'')&&!P.p;});
    if(same){frSetQ(same,parseInv(frRaw(same)).q+r.q);continue;}
    const it={id:uid(),loc:'frys',d:isoDay(),raw:raw0,t:r.t,q:r.q,u:r.u,cat:guessInvCat(r.t)};if(r.p)it.p=r.p;home.inv.push(it);}
  return n;}
function renderFrys(v){setHeader('Frysen','');
  const n=frItems().length,cnt=k=>k?k+(k===1?' sak':' saker'):'';
  v.innerHTML=`<div class="fr-page">${canWrite?`<div class="sm-row fr-add"><label for="frIn" class="sr">Lägg till i frysen</label><input id="frIn" placeholder="Sök eller lägg till, t.ex. 2 köttfärssås" autocomplete="off" enterkeyhint="done" maxlength="400" autocapitalize="sentences"><button type="button" class="sm-send" id="frGo" aria-label="Lägg till">↑</button></div>
    <div class="fr-ah" id="frAh">Enter lägger till. Komma ger flera saker.</div><div class="fr-pv" id="frPv"></div>`:''}
    <div class="fr-head"><h2>I frysen</h2><span id="frN">${cnt(n)}</span></div><div id="frL">${frGroupsHTML()}</div>
    ${n&&canWrite?`<p class="fr-hint">Tryck på namnet för att ändra namn, kategori eller ta ut det.</p><div class="lk-pacts"><button type="button" class="lk-pdel" id="frClrB">Töm frysen</button></div>`:''}</div>`;
  hdrMenu([]); // Töm frysen ligger längst ner på sidan
  {const cb=v.querySelector('#frClrB');if(cb)cb.onclick=()=>frClear(v);}
  const L=v.querySelector('#frL');
  const upd=()=>{const ne=v.querySelector('#frN');if(ne)ne.textContent=cnt(frItems().length);const i0=v.querySelector('#frIn');L.innerHTML=frGroupsHTML(i0?frQ(i0.value):'');frBind(v,upd);};
  const inp=v.querySelector('#frIn');
  if(inp){const pv=v.querySelector('#frPv');
    const ah=v.querySelector('#frAh');
    const prev=()=>{const P=frParts(inp.value);ah.innerHTML=P.length===1?'Enter lägger till <b>'+esc(cap1(parseInv(P[0].raw).t||P[0].raw))+'</b>':P.length>1?'Enter lägger till '+P.length+' saker':'Enter lägger till. Komma ger flera saker.';upd();pv.innerHTML=P.length<2?'':P.slice(0,6).map(p=>{const r=parseInv(p.raw);return `<span>${esc(frFq(r.q)+(r.u?' '+r.u:' ×')+' '+cap1(r.t||p.raw))}<em>${esc(frCat(p.raw))}</em></span>`;}).join('');};
    // Enter: sparas direkt och raden töms, så att man kan skriva nästa
    const add=()=>{const v0=inp.value.trim();if(!v0){inp.focus();return;}const snap=JSON.stringify(home.inv);const k=frAdd([v0]);if(!k)return;
      saveHome('inv');inp.value='';prev();upd();const r=parseInv(frParts(v0)[0].raw);
      toastUndo(k>1?k+' saker i frysen':cap1(r.t)+' i frysen',()=>{home.inv=JSON.parse(snap);saveHome('inv');keepScroll(()=>render0());});};
    inp.addEventListener('input',prev);inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();add();}};
    const go=v.querySelector('#frGo');go.onpointerdown=e=>e.preventDefault();go.onclick=add;}
  frBind(v,upd);}
function frBind(v,upd){v.querySelectorAll('[data-fred]').forEach(b=>b.onclick=()=>{if(!canWrite)return;const it=home.inv.find(x=>x.id===b.dataset.fred);if(it)frEdit(it);});
  v.querySelectorAll('[data-frq]').forEach(b=>{b.onpointerdown=e=>e.preventDefault();b.onclick=()=>{if(!canWrite)return;const it=home.inv.find(x=>x.id===b.dataset.frq);if(!it)return;
    const q=parseInv(frRaw(it)).q,st=q%1?0.5:1,nq=Math.round((q+(+b.dataset.d)*st)*100)/100;
    if(nq<=0){const i=home.inv.indexOf(it);home.inv.splice(i,1);saveHome('inv');upd();const [nm]=frShow(it);
      toastUndo(nm+' är slut och borttagen',()=>{home.inv.splice(Math.min(i,home.inv.length),0,it);saveHome('inv');keepScroll(()=>render0());});return;}
    frSetQ(it,nq);saveHome('inv');upd();};});}
// Redigera en sak: namn, antal (−/+), kategori och Ta ur frysen. Inget försvinner av ett enda tryck.
function frEdit(it){const P=parseInv(frRaw(it));let q=P.q,u=P.u,p=P.p||'';const nm0=P.t.toLowerCase();const cur=frCatOf(it);
  const fq=x=>String(Math.round(x*100)/100).replace('.',',');
  const bg=sheetModal(`<h2>Ändra</h2><label class="fl">Vad<input id="frEn" value="${esc(nm0+(p?' '+p:''))}" autocomplete="off" maxlength="70"></label>
    <div class="fr-qr"><span>Antal</span><button type="button" class="fr-qb" data-fq="-1" aria-label="En mindre">−</button><b id="frEq"></b><button type="button" class="fr-qb" data-fq="1" aria-label="En till">+</button></div>
    <label class="fl">Kategori<select id="frEc">${[...FR_CATS.map(c=>c[0]),FR_OVR].map(n=>`<option${n===cur?' selected':''}>${esc(n)}</option>`).join('')}</select></label>
    <div class="fr-eb"><button type="button" class="btn fr-out" id="frEo">Ta ur frysen</button><button type="button" class="btn go" id="frEs">Spara</button></div>`,'Ändra');
  const qe=bg.querySelector('#frEq');const showQ=()=>{qe.textContent=q>0?fq(q)+(u?' '+u:''):'Slut';};showQ();
  bg.querySelectorAll('[data-fq]').forEach(x=>x.onclick=()=>{const st=q%1?0.5:1;q=Math.max(0,Math.round((q+(+x.dataset.fq)*st)*100)/100);showQ();});
  const out=()=>{const i=home.inv.indexOf(it);if(i<0)return;home.inv.splice(i,1);saveHome('inv');bg.remove();keepScroll(()=>render0());
    toastAct(frRaw(it)+' är uttagen','↶ Ångra',()=>{home.inv.splice(Math.min(i,home.inv.length),0,it);saveHome('inv');keepScroll(()=>render0());});};
  bg.querySelector('#frEo').onclick=out;
  bg.querySelector('#frEs').onclick=()=>{if(q<=0){out();return;}const nm=bg.querySelector('#frEn').value.trim().replace(/\s+/g,' ');if(!nm){out();return;}
    const raw=(u?nm+' '+fq(q)+' '+u:(q!==1||/\d/.test(nm)?fq(q)+' ':'')+nm).slice(0,80);const r=parseInv(raw);
    it.raw=raw;it.t=r.t;it.q=r.q;it.u=r.u;if(r.p)it.p=r.p;else delete it.p;if(!it.cs)it.cat=guessInvCat(r.t);
    const c=bg.querySelector('#frEc').value;if(c!==frCat(raw))it.fc=c;else delete it.fc;it.d=isoDay();
    saveHome('inv');bg.remove();keepScroll(()=>render0());};}function frClear(v){const bg=sheet(`<h2>Töm frysen?</h2><p class="muted" style="margin:0 0 14px">Allt i listan tas bort. Kyl och skafferi påverkas inte.</p><div style="display:flex;gap:8px"><button type="button" class="btn" data-close style="flex:1">Avbryt</button><button type="button" class="btn danger" id="frClr" style="flex:1">Töm</button></div>`,'Töm frysen');
  bg.querySelector('#frClr').onclick=()=>{const was=home.inv.slice();home.inv=home.inv.filter(x=>x.loc!=='frys');saveHome('inv');bg.remove();render0();toastAct('Frysen är tömd','↶ Ångra',()=>{home.inv=was;saveHome('inv');render0();});};}
// Frysens kort ligger bland listorna på Listor-översikten (sist, om man inte flyttat den med Ordna listor: Att göra-listans frB är listan den ligger före)
const FR_IC='<span class="lk-ci lc0"><svg class="ikon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12v18H6z M6 10h12 M9 6v1.5 M9 13v3"/></svg></span>';
function frCardHTML(){const n=home.inv.filter(x=>x.loc==='frys').length;return `<button type="button" class="lk-cd lk-fz" data-lkfz>${FR_IC}<span class="lk-cb"><span class="lk-cr"><b>Frysen</b></span><small>${n?n+(n===1?' sak':' saker'):'Tom'}</small></span></button>`;}
function frMoveHTML(){return `<div class="lk-i lk-cdm" data-id="frys"><span class="lk-h" aria-label="Flytta">⋮⋮</span>${FR_IC}<span class="lk-cb"><b>Frysen</b></span></div>`;}
// var Frysen ska stå bland korten: före den lista vars länk-id är sparat, annars sist
function frSlot(linkIds){const b=lkTodoEnsure().frB,k=b?linkIds.indexOf(b):-1;return k<0?linkIds.length:k;}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('[data-lkfz]')){e.preventDefault();go('hemma');}});
// fäll ut eller ihop en kategori (inte medan man söker, då är träffarna alltid uppfällda)
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-frcat]');if(!b)return;const i=document.getElementById('frIn');if(i&&frQ(i.value))return;
  const n=b.dataset.frcat;frOpen.has(n)?frOpen.delete(n):frOpen.add(n);try{localStorage.setItem('matsedel-fropen',JSON.stringify([...frOpen]));}catch(err){}
  keepScroll(()=>render0());});
