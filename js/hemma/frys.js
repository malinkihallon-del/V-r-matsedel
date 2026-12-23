// ===== Frysinventering (ersätter Hemma-vyn, nås via + → Frysen) =====
// Skrivrutan ÄR hela listan: man skriver slarvigt, en sak per rad eller med komma, och listan under sorteras efter nyckelord.
// Varje sak sparas som en vanlig vara i home.inv (loc:'frys') så att planeringshjälp, Idéer m.m. fortfarande ser vad som finns.
// raw = texten som skrevs, fl/fp = rad och plats på raden, så att rutan kan byggas upp igen. Kyl och skafferi ligger kvar orörda i home.inv.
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
function frRaw(it){if(it.raw)return it.raw;const n=invName(it.t).toLowerCase(),q=String(Math.round(it.q*100)/100).replace('.',',');const u=it.u&&!/^(st|styck|stycken)$/i.test(it.u)?it.u:'';return (u?n+' '+q+' '+u:(it.q!==1?q+' ':'')+n)+(it.p?' '+it.p:'');}
// Raden i listan: namnet med stor bokstav, mängden för sig (8 → "8", 1 förp 200 g → "1 förp · 200 g")
function frShow(it){const P=parseInv(frRaw(it));const q=String(Math.round(P.q*100)/100).replace('.',',');const ex=[];
  const nm=P.t.replace(/\s+(\d+(?:[,.]\d+)?\s*(?:g|kg|hg|ml|cl|dl|l|förp|förpackning(?:ar)?|st|påse|påsar|burk|burkar|bitar|port)\b\.?)/gi,(m,x)=>{ex.push(x.trim());return '';}).trim()||P.t; // mängd som skrivits efter namnet flyttas till grått
  return [nm.charAt(0).toUpperCase()+nm.slice(1),[P.q!==1||P.u?q+(P.u?' '+P.u:''):'',...ex,P.p||''].filter(Boolean).join(' · ')];}
function frText(){const rows=[];for(const it of frItems()){const l=it.fl??rows.length;(rows[l]=rows[l]||[]).push(frRaw(it));}return rows.filter(Boolean).map(r=>r.join(', ')).join('\n');}
// Rutans text → delar med rad och plats. Komma delar, men inte decimalkomma (0,5).
function frParts(txt){const P=[];String(txt||'').split('\n').map(l=>l.split(/,(?!\d)/).map(x=>x.trim()).filter(Boolean)).filter(r=>r.length).forEach((r,fl)=>r.forEach((raw,fp)=>P.push({raw:raw.slice(0,80),fl,fp})));return P;}
function frApply(txt){const P=frParts(txt),old=frItems(),used=new Set(),out=[];const key=s=>s.toLowerCase().replace(/\s+/g,' ');
  const fill=(it,p)=>{const r=parseInv(p.raw);it.raw=p.raw;it.t=r.t;it.q=r.q;it.u=r.u;if(r.p)it.p=r.p;else delete it.p;if(!it.cs)it.cat=guessInvCat(r.t);};
  const pend=[];
  for(const p of P){const it=old.find(o=>!used.has(o)&&key(frRaw(o))===key(p.raw));if(it){used.add(it);it.fl=p.fl;it.fp=p.fp;if(!it.raw)it.raw=p.raw;out.push(it);}else pend.push(p);}
  for(const p of pend){let it=old.find(o=>!used.has(o)&&o.fl===p.fl&&(o.fp||0)===p.fp); // samma plats: man håller på att skriva om den, behåll varan
    if(it){used.add(it);fill(it,p);}else{it={id:uid(),loc:'frys',d:isoDay()};fill(it,p);}it.fl=p.fl;it.fp=p.fp;out.push(it);}
  const keep=home.inv.filter(x=>x.loc!=='frys');const ch=old.length!==out.length||old.some(o=>!used.has(o))||pend.length;
  home.inv=keep.concat(out);return ch;}
function frGroupsHTML(){const L=frItems();if(!L.length)return `<div class="fr-empty">Frysen är tom. Skriv det ni har i rutan ovanför.</div>`;
  const G={};for(const it of L){const c=frCatOf(it);(G[c]=G[c]||[]).push(it);}
  return [...FR_CATS.map(c=>c[0]),FR_OVR].filter(n=>G[n]).map(n=>`<section class="fr-g"><div class="fr-gh"><h3>${esc(n)}</h3><span>${G[n].length}</span></div>${G[n].map(it=>(()=>{const [nm,am]=frShow(it);return `<button type="button" class="fr-it" data-fred="${esc(it.id)}"${canWrite?'':' disabled'}><span class="fr-tt">${esc(nm)}</span>${am?`<span class="fr-am">${esc(am)}</span>`:''}</button>`;})()).join('')}</section>`).join('');}
function frWhen(){const L=frItems();const d=L.reduce((m,x)=>x.d&&x.d>m?x.d:m,'');if(!d)return '';const [y,mo,da]=d.split('-').map(Number);return 'Senast ändrad '+da+' '+MONS[mo-1]+(y!==today.getFullYear()?' '+y:'');}
function renderFrys(v){setHeader('Frysinventering',frWhen());
  const n=frItems().length;
  v.innerHTML=`<div class="fr-page">${canWrite?`<button type="button" class="fr-op" id="frOp"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/></svg>${n?'Skriv eller ändra':'Skriv det som finns i frysen'}</button><div class="fr-wr" id="frWr"><label for="frTx" class="fr-lbl">Skriv slarvigt, en sak per rad eller med komma</label><textarea id="frTx" class="fr-tx" rows="5" placeholder="2 köttfärs, laxbitar&#10;ärtor ½ påse, broccoli&#10;kanelbullar" autocapitalize="sentences">${esc(frText())}</textarea><button type="button" class="fr-ok" id="frOk">Klar</button></div>`:''}
    <div class="fr-head"><h2>I frysen</h2><span id="frN">${n?n+(n===1?' sak':' saker'):''}</span></div><div id="frL">${frGroupsHTML()}</div>
    ${n?`<p class="fr-hint">Appen sorterar efter nyckelord. Tryck på en sak för att ändra antal eller ta ut den.</p>`:''}${n&&canWrite?'<div class="lk-pacts"><button type="button" class="lk-pdel" id="frClrB">Töm frysen</button></div>':''}</div>`;
  hdrMenu([]); // Töm frysen ligger längst ner på sidan
  {const cb=v.querySelector('#frClrB');if(cb)cb.onclick=()=>frClear(v);}
  const ta=v.querySelector('#frTx'),L=v.querySelector('#frL');let tm=0;
  const upd=()=>{const k=frItems().length;const ne=v.querySelector('#frN');if(ne)ne.textContent=k?k+(k===1?' sak':' saker'):'';L.innerHTML=frGroupsHTML();frBind(v,ta);setHeader('Frysinventering',frWhen());};
  const wr=v.querySelector('#frWr'),op=v.querySelector('#frOp');
  // Rutan syns bara medan man skriver; annars en knapp. Tom frys: rutan är öppen direkt.
  function grow(){if(!ta)return;ta.style.height='auto';ta.style.height=Math.max(ta.scrollHeight+2,120)+'px';}
  const show=on=>{if(!wr)return;wr.classList.toggle('on',on);op.hidden=on;if(on)grow();};show(!frItems().length);
  if(op)op.onclick=()=>{show(true);ta.focus();const e=ta.value.length;ta.setSelectionRange(e,e);};
  const fin=()=>{clearTimeout(tm);if(frApply(ta.value)){saveHome('inv');upd();}if(frItems().length)show(false);};
  {const ok=v.querySelector('#frOk');if(ok){ok.onpointerdown=e=>e.preventDefault();ok.onclick=()=>{if(document.activeElement===ta)ta.blur();else fin();};}}
  if(ta){
    ta.addEventListener('input',()=>{grow();clearTimeout(tm);tm=setTimeout(()=>{if(frApply(ta.value)){saveHome('inv');upd();}},450);});
    ta.addEventListener('blur',fin);}
  frBind(v,ta);}
function frBind(v,ta){v.querySelectorAll('[data-fred]').forEach(b=>b.onclick=()=>{if(!canWrite)return;
  if(ta&&frApply(ta.value))saveHome('inv');const it=home.inv.find(x=>x.id===b.dataset.fred);if(it)frEdit(it);});}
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
    const raw=(u?nm+' '+fq(q)+' '+u:(q!==1?fq(q)+' ':'')+nm).slice(0,80);const r=parseInv(raw);
    it.raw=raw;it.t=r.t;it.q=r.q;it.u=r.u;if(r.p)it.p=r.p;else delete it.p;if(!it.cs)it.cat=guessInvCat(r.t);
    const c=bg.querySelector('#frEc').value;if(c!==frCat(raw))it.fc=c;else delete it.fc;it.d=isoDay();
    saveHome('inv');bg.remove();keepScroll(()=>render0());};}function frClear(v){const bg=sheet(`<h2>Töm frysen?</h2><p class="muted" style="margin:0 0 14px">Allt i listan tas bort. Kyl och skafferi påverkas inte.</p><div style="display:flex;gap:8px"><button type="button" class="btn" data-close style="flex:1">Avbryt</button><button type="button" class="btn danger" id="frClr" style="flex:1">Töm</button></div>`,'Töm frysen');
  bg.querySelector('#frClr').onclick=()=>{const was=home.inv.slice();home.inv=home.inv.filter(x=>x.loc!=='frys');saveHome('inv');bg.remove();render0();toastAct('Frysen är tömd','↶ Ångra',()=>{home.inv=was;saveHome('inv');render0();});};}
