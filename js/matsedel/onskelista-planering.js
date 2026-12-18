/* Önskelista och planering */
//  soon + planning
const soonIsWish=x=>!!x.w||!!x.by;
const soonIsLink=s=>/^(https?:\/\/|www\.)\S+$/i.test(s)||/^[^\s\/]+\.[a-z]{2,}\/\S*$/i.test(s);
const soonHost=l=>{const h=String(l).replace(/^https?:\/\/(www\.)?/,'').replace(/^www\./,'').split('/')[0];return /instagram/.test(h)?'Instagram':/tiktok/.test(h)?'TikTok':/youtu/.test(h)?'YouTube':h;};

function soonHTML(){let fixed=false;for(const x of home.soon){if(!x.c){const c=catFor(x.t);if(c){x.c=c;fixed=true;}}if(x.kind!=='ny'){x.kind='ny';fixed=true;}}if(fixed&&canWrite)setTimeout(()=>saveHome('soon'),0);
  const src=x=>{if(x.link){const hst=String(x.link).replace(/^https?:\/\/(www\.)?/,'').split('/')[0];return /instagram/.test(hst)?'Instagram':/tiktok/.test(hst)?'TikTok':/youtu/.test(hst)?'YouTube':hst;}return '';};
  const row=x=>{const s=[x.by&&!fbMine(x.by)?fbNm(x.by)+' önskar':'',x.sn||src(x),x.min?x.min+' min':'',x.note||''].filter(Boolean).join(' · ');return `<div class="wrow wrow2">${dartHTML(x.t,x.c||'','wr-art')}<button class="wr-b" data-soonedit="${x.id}"><b>${esc(x.t)}</b>${s?`<span class="wr-n">${esc(s)}</span>`:''}${provaRec(x)?'<span class="wr-kb">I Kokboken ›</span>':''}</button>${x.link?`<a class="wr-l" href="${esc(okLink(x.link)||'#')}" target="_blank" rel="noopener" aria-label="Öppna länken">🔗</a>`:''}${canWrite?`<button type="button" class="wr-plan" data-plan-dish="${esc(x.t)}" data-c="${x.c||''}">Planera in</button><button class="wdel" data-soondel="${x.id}" aria-label="Ta bort ${esc(x.t)}" title="Ta bort">✕</button>`:''}</div>${x.ing||x.steps?`<details class="wr-rec"><summary>Visa recept</summary><div class="aip-ing">${String(x.ing||'').split('\n').filter(Boolean).map(l=>`<div>${esc(l)}</div>`).join('')}</div><ol class="aip-st">${String(x.steps||'').split('\n').filter(Boolean).map(l=>`<li>${esc(l)}</li>`).join('')}</ol>${canWrite?`<button type="button" class="btn small" data-soonrec="${x.id}">Gör till eget recept</button>`:''}</details>`:''}`;};
  const sv=home.soon.filter(x=>!soonIsWish(x)&&!x.pg);
  const fl=sv.slice().reverse();
  const list=fl.length?`<div class="wq-body">${fl.map(row).join('')}</div>`:`<p class="hint">${sv.length?'Inget i den här gruppen.':'Inget sparat än. Lägg till en länk eller ett recept ni vill prova laga.'}</p>`;
  const bridge=`<button type="button" class="on-look" data-towish><span class="on-ic">💭</span><span class="on-t"><b>Önskemål från familjen</b><small>${(n=>n?n+' väntar · ':'')(home.soon.filter(soonIsWish).length)}Matsedel → Önska middag</small></span><span class="on-ch">›</span></button>`;
  return `${pgRowsHTML()}<div class="card wishcard wc-ny">${canWrite?`<div class="wq-hero"><small>ATT PROVA</small><b>Vad vill ni prova laga?</b></div><form class="wqadd" data-wq="ny"><div class="wq-r"><input class="wq-a" placeholder="Klistra in en länk eller skriv ett namn" autocomplete="off" enterkeyhint="next"><button class="btn small primary">Lägg till</button></div><div class="wq-more" hidden><span class="wq-src"></span><label class="wq-ol"></label><input class="wq-o" autocomplete="off" enterkeyhint="done"></div></form>`:''}${list}</div>${bridge}`;}
const DISH_IC=[[/pizza/,'🍕'],[/taco|tortilla|quesadilla|nacho|fajita/,'🌮'],[/burrito|wrap/,'🌯'],[/sushi|poké|poke/,'🍣'],[/ramen|nudl|noodle|pad thai|yakisoba|udon|pho/,'🍜'],[/curry|tikka|masala|korma|dahl|dal\b|vindaloo|butter chicken/,'🍛'],[/soppa|soup|buljong/,'🍲'],[/pannkak|crêpe|crepe|plättar|våffl/,'🥞'],[/hamburg|burgare|burger/,'🍔'],[/kebab|gyros|falafel|souvlaki|pita/,'🥙'],[/dumpling|gyoza|dim sum|wonton/,'🥟'],[/jätteräk|räk|scampi|skaldjur|krabba|hummer|musslor/,'🍤'],[/lasagne|pasta|spaghetti|carbonara|penne|tagliatelle|makaron|gnocchi|ravioli|tortellini|bolognese|köttfärssås/,'🍝'],[/sallad|salad/,'🥗'],[/paj|pie|quiche/,'🥧'],[/korv|hot ?dog|prinskorv|falukorv|chorizo/,'🌭'],[/lax|torsk|sej|fisk|fish|tonfisk|kolja|rödspätta|sill|strömming/,'🐟'],[/kyckling|chicken|kalkon|nugget/,'🍗'],[/fläsk|bacon|karré|kotlett|revben|pulled pork|skinka|kassler/,'🥓'],[/biff|stek|entrecote|oxfilé|steak|högrev|kalops|gryta|stroganoff/,'🥩'],[/köttbull|järpar|frikadell/,'🧆'],[/wok|stekt ris|fried rice/,'🥡'],[/ris\b|risotto|paella/,'🍚'],[/omelett|ägg|frittata/,'🍳'],[/macka|smörgås|toast|panini|sandwich/,'🥪'],[/pommes|fish and chips|fish & chips/,'🍟'],[/potatis|gratäng|mos\b|rösti|janssons/,'🥔'],[/ost|halloumi|fondue/,'🧀'],[/grönsak|vego|veg|quorn|tofu|bön|linser|kikärt/,'🥦']];
function dishIcon(t,c){const s=(t||'').toLowerCase();for(const [rx,ic] of DISH_IC)if(rx.test(s))return ic;return CAT_ICON[c]||'🍽️';}
function catFor(t){const r0=catFor0b(t);const g0=guessCat(t);return (r0==='f'&&['n','k','fl'].includes(g0))?g0:r0;}
let _cfIx=null;
function catIdx(){const am=allMeals();if(_cfIx&&_cfIx.am===am)return _cfIx;const byKey=new Map();for(const x of am){if(x.s!=='m'||!x.c)continue;const k=famOf(x.t).key;let o=byKey.get(k);if(!o)byKey.set(k,o={});o[x.c]=(o[x.c]||0)+1;}const names=new Map();for(const x of dishNames())if(x.c){const l=x.t.toLowerCase();if(!names.has(l))names.set(l,x.c);}return _cfIx={am,byKey,names};}
function catFor0b(t){const ix=catIdx();const l=t.trim().toLowerCase();const hit=ix.names.get(l);if(hit)return hit;const o=ix.byKey.get(famOf(t).key);if(o)return Object.entries(o).sort((a,b)=>b[1]-a[1])[0][0];return guessCat(t);}
function wishToRec(name,link,note){link=(link||'').trim();note=(note||'').trim();if(!link&&!note)return;const k=famOf(name).key;let r=recOf(k);
  if(!r){r={k,t:name,tags:[],link:'',note:''};home.rec.push(r);}
  if(link&&!r.link)r.link=link;if(note&&!(r.note||'').includes(note))r.note=((r.note||'')+(r.note?'\n':'')+note).trim();saveHome('rec');}
function wishSeenTs(){try{return localStorage.getItem('matsedel-wish-seen')||'';}catch(e){return '';}}


document.addEventListener('click',e=>{if(e.target.closest('[data-wishpop]')){e.preventDefault();go('prova');}});
function renderProva(v){const nI=home.soon.filter(x=>!soonIsWish(x)&&!x.pg).length;setHeader('Att prova',nI+(nI===1?' rätt':' rätter'));
  const draw=()=>{const y0=window.scrollY;v.innerHTML=soonHTML();
    bindSoon(v,draw);
    v.querySelectorAll('[data-soonrec]').forEach(b=>b.onclick=()=>{const x=home.soon.find(z=>z.id===b.dataset.soonrec);if(!x)return;
      openRecipeForm({kind:'rec',title:x.t,src:{t:x.t,k:famOf(x.t).key,tags:[],ing:x.ing||'',steps:x.steps||'',port:x.port||'4',time:x.min?x.min+' min':'',link:x.link||'',note:x.note||'',rv:x.c||'',own:true,meal:'middag'},after:()=>{home.soon=home.soon.filter(z=>z.id!==x.id);saveHome('soon',true);try{rkVer++;}catch(e){}render();}});});
    window.scrollTo(0,y0);};
  draw();}
function provaRec(x){if(x.rk==='-')return null;if(x.rk){const r=recOf(x.rk);if(r)return r;}
  const r0=recOf(famOf(x.t).key);if(r0)return r0;
  const tk=s=>String(s||'').toLowerCase().replace(/[^a-zåäöéè0-9 ]+/g,' ').split(/\s+/).filter(Boolean),a=tk(x.t);if(a.length<2&&!a.length)return null;
  const hit=new Map();for(const r of home.rec){if(!r.t||hit.has(r.k))continue;const b=tk(r.t),sh=a.length<=b.length?a:b,lo=a.length<=b.length?b:a;if(sh.length>=2&&sh.every(w=>lo.includes(w)))hit.set(r.k,r);}
  return hit.size===1?[...hit.values()][0]:null;}
function provaInfo(x,rer){const r=provaRec(x),key=r?r.k:famOf(x.t).key;const hasR=!!r;
  const lines=t=>String(t||'').split('\n').map(l=>l.trim()).filter(Boolean);
  const ing=lines((r&&r.ing)||x.ing),stN=lines((r&&r.steps)||x.steps).length;const link=okLink(x.link||(r&&r.link)||'')||'';const time=(r&&r.time)||(x.min?x.min+' min':'');
  const bg=sheetModal(`<h2>${esc(x.t)}</h2><div class="pv-meta">${link?`<span>${esc(soonHost(link))}</span>`:''}${hasR?'<span>I Kokboken</span>':''}${stN?`<span>${stN} steg</span>`:''}${time?`<span>${esc(time)}</span>`:''}</div>
    ${ing.length?'<div class="pv-ing"><b>Ingredienser</b><div id="pvI"></div></div>':''}${x.note?`<p class="pv-note">${esc(x.note)}</p>`:''}${!ing.length&&!hasR?'<p class="hint">Inget recept sparat än, bara länken. Gör den till ett eget recept när ni har provat.</p>':''}
    <div class="pv-acts">${hasR?'<button type="button" class="btn primary" data-pv="open">Öppna receptet</button>':link?`<a class="btn primary" href="${esc(link)}" target="_blank" rel="noopener">Öppna länken ↗</a>`:''}${canWrite?'<button type="button" class="btn" data-pv="plan">Planera in</button>':''}${hasR&&link?`<a class="pv-l" href="${esc(link)}" target="_blank" rel="noopener">Öppna länken ↗</a>`:''}${canWrite&&!hasR?'<button type="button" class="pv-l" data-pv="link">Koppla till recept i Kokboken</button>':''}${canWrite&&hasR?'<button type="button" class="pv-l" data-pv="link">Fel recept? Byt</button><button type="button" class="pv-l" data-pv="unlink">Ta bort koppling</button>':''}${canWrite?'<button type="button" class="pv-l" data-pv="edit">Redigera</button><button type="button" class="pv-l pv-d" data-pv="del">Ta bort</button>':''}</div>`,x.t);
  bg.classList.add('pA');let open=false;const box=bg.querySelector('#pvI');
  const draw=()=>{if(!box)return;box.innerHTML=ing.length<=3?esc(ing.join(' · ')):open?`<ul class="pv-il">${ing.map(l=>`<li>${esc(l)}</li>`).join('')}</ul><span class="pv-m">Visa färre ▴</span>`:`${esc(ing.slice(0,3).join(' · '))} <span class="pv-m">+${ing.length-3} till ▾</span>`;};
  draw();if(box&&ing.length>3){box.parentElement.style.cursor='pointer';box.parentElement.onclick=()=>{open=!open;draw();};}
  bg.querySelectorAll('[data-pv]').forEach(b=>b.onclick=()=>{const k=b.dataset.pv;bg.remove();
    if(k==='open')go(slug(key));else if(k==='plan')planDish(x.t,x.c||'');else if(k==='edit')openWishEdit(x,rer);else if(k==='link')kbPickSheet(rc=>{x.rk=rc.k;saveHome('soon');if(rer)rer();provaInfo(x,rer);});else if(k==='unlink'){x.rk='-';saveHome('soon');if(rer)rer();provaInfo(x,rer);}else if(k==='del'){const d=document.querySelector(`[data-soondel="${x.id}"]`);if(d)d.click();}});}
function wishSimple(){const bg=sheet(`<h2>💭 Önska en rätt</h2><div class="small muted" style="margin:-6px 0 12px">Den hamnar på önskelistan, så kan den planeras in längre fram.</div>
  <input id="wsT" type="text" maxlength="100" placeholder="Vad är du sugen på?" autocomplete="off" enterkeyhint="next" style="width:100%;box-sizing:border-box;font-size:17px">
  <input id="wsN" type="text" maxlength="300" placeholder="Kommentar (om du vill)" autocomplete="off" enterkeyhint="done" style="width:100%;box-sizing:border-box;margin-top:8px">
  <button type="button" class="btn primary" id="wsOk" style="width:100%;margin-top:10px;justify-content:center">Lägg till</button><div id="wsL"></div>`,'Önska');
  const ti=bg.querySelector('#wsT'),ni=bg.querySelector('#wsN'),L=bg.querySelector('#wsL');
  const draw=()=>{const l=home.soon||[];L.innerHTML=l.length?`<div class="lk-st" style="margin-top:16px">Redan på listan</div><div class="ws-list">${l.map(x=>`<span class="ws-i">${esc(x.t)}${fbMine(x.by)?`<button type="button" data-wsx="${x.id}" aria-label="Ta bort">✕</button>`:''}</span>`).join('')}</div>`:'';
    L.querySelectorAll('[data-wsx]').forEach(b=>b.onclick=()=>{home.soon=home.soon.filter(z=>z.id!==b.dataset.wsx);saveHome('soon',true);draw();});};
  const add=()=>{const t=cap1(ti.value.trim()).slice(0,100);if(!t){ti.focus();return;}if(soonAdd(t,'',{w:1,note:ni.value.trim().slice(0,300)})){saveHome('soon',true);toast(t+' är önskad 💭');ti.value='';ni.value='';draw();ti.focus();}};
  bg.querySelector('#wsOk').onclick=add;ti.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();ni.focus();}};ni.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();add();}};
  draw();setTimeout(()=>ti.focus(),80);}
function soonAddU(t,c){if(soonAdd(t,c,{w:1})){const id=home.soon[home.soon.length-1].id;toastUndo(t+' lagd på önskelistan',()=>{home.soon=home.soon.filter(x=>x.id!==id);saveHome('soon');if(typeof render==='function')keepScroll(render);});return true;}return false;}
const wishLbl=t=>home.soon.some(x=>x.t.toLowerCase()===String(t).trim().toLowerCase())?'✓ I önskelistan':'💭 Önskelistan';
function wishOn(t){const n=String(t).trim().toLowerCase();return (home.soon||[]).some(x=>String(x.t).toLowerCase()===n);}
function wishBtn(t,c,cls){const on=wishOn(t);return `<button type="button" class="${cls||'btn'} ab-ic${on?' on':''}" data-soon-dish="${esc(t)}" data-c="${esc(c||'')}" aria-label="Önskelistan">💭 <span class="wb-t">${on?'Önskad':'Önska'}</span></button>`;}
function wbLbl(s){const l=s.querySelector('.wb-t');if(l)l.textContent=s.classList.contains('on')?'Önskad':'Önska';}
function soonAdd(t,c,extra){t=t.trim();if(!t)return false;if(!c)c=catFor(t);if(home.soon.some(s=>s.t.toLowerCase()===t.toLowerCase())){toast(t+' finns redan i Att prova');return false;}home.soon.push({id:uid(),t,c:c||'',kind:'ny',note:'',link:'',who:'',w:0,...(extra||{}),...(meId&&(!meOwner||!fbUser)&&(extra&&extra.w)?{by:meId,at:new Date().toISOString()}:{})});saveHome('soon');return true;}
function openWishEdit(x,after,presetKind,float){const isNew=!x;x=x||{t:'',kind:'ny',note:'',link:'',who:'',c:''};let kind='ny';
  const bg=sheet(`<h2>${isNew?'💭 Till önskelistan':'💭 '+esc(x.t)}</h2><label class="fl">Rätt<input id="wT" placeholder="t.ex. Thai röd curry" value="${esc(x.t)}" autocomplete="off"></label>
  ${isNew&&!x.note&&!x.link?'<button class="linkbtn" id="wMore" type="button">+ Anteckning eller länk</button>':''}<div id="wMoreBox"${isNew&&!x.note&&!x.link?' hidden':''}><label class="fl">Anteckning <span class="flh">valfritt</span><textarea id="wN" rows="3" placeholder="t.ex. såg på Instagram, utan koriander">${esc(x.note||'')}</textarea></label>
  <label class="fl">Länk <span class="flh">valfritt</span><input id="wL" type="url" inputmode="url" placeholder="https://…" value="${esc(x.link||'')}"></label></div>
  ${!isNew&&canWrite?'<button class="btn primary" id="wPlan" style="width:100%;margin:4px 0 10px">📅 Lägg på en dag</button>':''}<div class="tagbtns">${isNew?'<button class="btn" data-close>Avbryt</button>':'<button class="btn" id="wDel">Ta bort</button>'}<button class="btn primary" id="wOk">Spara</button></div>`,'Önskelistan',float);
  const wp=bg.querySelector('#wPlan');if(wp)wp.onclick=()=>{const t=bg.querySelector('#wT').value.trim()||x.t;let l=bg.querySelector('#wL').value.trim();if(l&&!/^https?:\/\//i.test(l))l='https://'+l;const n=bg.querySelector('#wN').value.trim().slice(0,300);Object.assign(x,{t:cap1(t).slice(0,100),note:n,link:okLink(l)});saveHome('soon');bg.remove();after&&after();openPlanPicker(x.t,x.c,{fromSoon:x.id,noSoon:true,ml:x.link||'',mn:x.note||''});};
  const wm=bg.querySelector('#wMore');if(wm)wm.onclick=()=>{wm.remove();bg.querySelector('#wMoreBox').hidden=false;bg.querySelector('#wN').focus();};
  const ok=()=>{const t=bg.querySelector('#wT').value.trim();if(!t){bg.querySelector('#wT').focus();return;}let l=bg.querySelector('#wL').value.trim();if(l&&!/^https?:\/\//i.test(l))l='https://'+l;
    const d={t:cap1(t).slice(0,100),kind,note:bg.querySelector('#wN').value.trim().slice(0,300),link:okLink(l),who:''};
    if(isNew){if(!soonAdd(d.t,'',{...d,w:1}))return;}else{Object.assign(x,d);if(!x.c)x.c=catFor(x.t);saveHome('soon');}
    bg.remove();toast('Sparat i önskelistan');after&&after();};
  bg.querySelector('#wOk').onclick=ok;bg.querySelector('#wT').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();ok();}};
  const del=bg.querySelector('#wDel');if(del)del.onclick=()=>{home.soon=home.soon.filter(z=>z!==x);saveHome('soon');bg.remove();toast('Borttagen');after&&after();};
  if(isNew)setTimeout(()=>bg.querySelector('#wT').focus(),60);}
function bindSoon(v,rer){
  v.querySelectorAll('[data-towish]').forEach(b=>b.onclick=()=>{if(typeof onReset==='function')onReset();go('onskelista');});

  v.querySelectorAll('[data-wq]').forEach(f=>{const a=f.querySelector('.wq-a'),mo=f.querySelector('.wq-more'),o=f.querySelector('.wq-o'),sr=f.querySelector('.wq-src'),ol=f.querySelector('.wq-ol');let mode='';
    const upd=()=>{const t=a.value.trim();if(!t){mo.hidden=true;mode='';return;}const m=soonIsLink(t)?'l':'n';if(m!==mode){mode=m;o.value='';}mo.hidden=false;
      if(m==='l'){sr.textContent='Länk från '+soonHost(t);ol.textContent='Vad heter rätten?';o.placeholder='t.ex. Krämig citronpasta';}else{sr.textContent='Rätt: '+t;ol.textContent='Länk (om ni har en)';o.placeholder='Klistra in länk, valfritt';}};
    a.addEventListener('input',upd);
    f.onsubmit=e=>{e.preventDefault();const t=a.value.trim(),w=o.value.trim();if(!t){a.focus();return;}
      const aL=soonIsLink(t);let lk=aL?t:w,name=aL?w:t;
      if(!aL&&lk&&!soonIsLink(lk)){toast('Länken ser inte rätt ut');o.focus();return;}
      if(!name){upd();o.focus();toast('Vad heter rätten?');return;}
      let lkOk='';if(lk){lkOk=okLink(/^[a-z]+:/i.test(lk)?lk:'https://'+lk)||'';if(!lkOk){toast('Länken ser inte rätt ut');return;}}
      name=cap1(name).slice(0,100);
      if(soonAdd(name,'',{kind:'ny',link:lkOk,note:'',w:0})){toast(name+' tillagd');rer();const ni=document.querySelector('[data-wq] .wq-a');if(ni)ni.focus({preventScroll:true});}};});
  v.querySelectorAll('[data-soonedit]').forEach(b=>b.onclick=()=>{const x=home.soon.find(z=>z.id===b.dataset.soonedit);if(x)provaInfo(x,rer);});
  v.querySelectorAll('[data-soondel]').forEach(b=>b.onclick=e=>{e.stopPropagation();const x=home.soon.find(z=>z.id===b.dataset.soondel);if(!x)return;const k=home.soon.indexOf(x);home.soon=home.soon.filter(z=>z!==x);saveHome('soon');rer();toastUndo(x.t+' borttagen',()=>{home.soon.splice(Math.min(k,home.soon.length),0,x);saveHome('soon');rer();});});
}
function askPlaceMode(y,w,d,name){return new Promise(res=>{const W=getWeek(y,w);const ex=W?W.m.filter(x=>x[0]===d&&x[1]==='m'):[];if(!ex.length){res('add');return;}
  const bg=sheet(`<h2>${DAYN[d]} har redan en middag</h2><p class="hint" style="margin-top:0">${ex.map(x=>esc(x[2])).join(' / ')}</p><div class="tagbtns" style="flex-direction:column;align-items:stretch"><button class="btn primary" data-m="replace">↔ Ersätt med ${esc(name)}</button><button class="btn" data-m="add">➕ Lägg till som extra måltid</button><button class="btn" data-m="lunch">🥪 Lägg in som lunch</button><button class="btn" data-m="">Avbryt</button></div>`,'Ersätt eller lägg till');
  bg.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>{bg.remove();res(b.dataset.m||null);});});}
async function addMealTo(y,w,d,name,c,opts={}){const W=getWeek(y,w)||{m:[],n:{}};let m=W.m.map(a=>[...a]);if(opts.mode==='replace')m=m.filter(x=>!(x[0]===d&&x[1]==='m'));
  m.push([d,opts.mode==='lunch'?'l':'m',name,c||guessCat(name),'','',opts.tb||[],opts.sa||[],opts.gr||[],opts.ml||'',opts.mn||'']);sortM(m);await writeWeek(y,w,m,{...(W.n||{})});pgOnPlan(name);}
function askWith(y,w,d,name,pw){
  const bg=sheet(`<h2>Lägg till något till?</h2><p class="hint" style="margin-top:0">Passar med ${esc(name)}</p>${pw.map((x,i)=>`<label class="rk-chk" style="display:flex;margin:6px 0"><input type="checkbox" data-aw="${i}"><span>${esc(x.t)}</span></label>`).join('')}<div class="tagbtns"><button class="btn" data-close>Nej tack</button><button class="btn primary" id="awGo">Lägg till</button></div>`,'Lägg till');
  bg.querySelector('#awGo').onclick=async()=>{const pick=[...bg.querySelectorAll('[data-aw]')].filter(c=>c.checked).map(c=>pw[+c.dataset.aw]);bg.remove();if(!pick.length)return;
    try{const W=getWeek(y,w)||{m:[],n:{}};const m=W.m.map(a=>[...a]);const row=[...m].reverse().find(x=>x[0]===d&&x[1]!=='n'&&x[2]===name);if(!row)return;
      for(const q of pick){const i=q.k==='sa'?7:6;row[i]=[...(row[i]||[]),q.t];}
      await writeWeek(y,w,m,{...(W.n||{})});toast('Tillagt');if(!editing)keepScroll(render);}catch(e){toast(errMsg(e),4000);}};}
function planDish(name,c,opts){
  if(!canWrite){toast('Du har inte behörighet att ändra matsedeln');return;}
  if(planTarget){const {y,w,d}=planTarget;
    askPlaceMode(y,w,d,name).then(mode=>{if(!mode)return null;planTarget=null;return addMealTo(y,w,d,name,c,{mode});}).then(r=>{if(r===null)return;toast(`${name} lagd på ${DAYN[d].toLowerCase()}`);go('v-'+y+'-'+w);askUseInv([name]);if(opts&&opts.pw&&opts.pw.length)askWith(y,w,d,name,opts.pw);}).catch(e=>toast(errMsg(e),4000));return;}
  openPlanPicker(name,c,opts||{});}
function weekPicker(ws,wi){return `<div class="segtabs wsel">${ws.map((o,i)=>`<button class="seg${i===wi?' on':''}" data-wi="${i}">v. ${o.w}${o.y===NOW.y&&o.w===NOW.w?' · nu':''}</button>`).join('')}</div>`;}
function dayRows(y,w,skip){const W=getWeek(y,w);const mon=isoMonday(y,w);let h='';
  for(let d=0;d<7;d++){const ms=W?W.m.filter(x=>x[0]===d&&x[1]==='m'):[];const dt=addDays(mon,d);const past=y*1000+w*10+d<NOW.y*1000+NOW.w*10+((today.getDay()+6)%7);
    const isSkip=skip&&skip.y===y&&skip.w===w&&skip.d===d;
    h+=`<button class="pprow${past?' past':''}" data-pd="${d}"${isSkip?' disabled':''}><span class="wd">${DAYS3[d]} <span>${dt.getUTCDate()} ${MONS[dt.getUTCMonth()]}</span></span><span class="wt">${ms.length?ms.map(x=>esc(x[2])).join(' / '):'<span class="muted">Ledigt</span>'}</span></button>`;}
  return h;}
function openPlanPicker(name,c,opts={}){
  const ws=opts.weeks||nextWeeks(4);let wi=opts.wi||0;
  const bg=sheet(`${opts.back?'<div style="margin-bottom:8px"><button class="btn small" data-close>‹ Tillbaka</button></div>':''}<h2>📅 Planera in</h2><div class="pp-dish">${CAT_ICON[c||guessCat(name)]||'🥘'} <b>${esc(name)}</b> ${invBadge(name)}</div><div id="ppw"></div><div id="ppd"></div>${opts.noSoon?'':`<div style="text-align:center;margin-top:12px"><button class="btn" id="ppSoon">💭 Spara i önskelistan istället</button></div>`}`,'Planera in');
  const draw=()=>{const {y,w}=ws[wi];bg.querySelector('#ppw').innerHTML=weekPicker(ws,wi);bg.querySelector('#ppd').innerHTML=dayRows(y,w);
    bg.querySelectorAll('[data-wi]').forEach(b=>b.onclick=()=>{wi=+b.dataset.wi;draw();});
    bg.querySelectorAll('[data-pd]').forEach(b=>b.onclick=async()=>{const d=+b.dataset.pd;const mode=await askPlaceMode(y,w,d,name);if(!mode)return;bg.remove();if(opts.parent)opts.parent.remove();
      try{await addMealTo(y,w,d,name,c,{...opts,mode});toast(`${name} lagd på ${DAYN[d].toLowerCase()} v. ${w}`);
        if(opts.fromSoon){if(home.soon.some(s=>s.id===opts.fromSoon&&soonIsWish(s)))wishToRec(name,opts.ml,opts.mn);soonPlanned(new Set([opts.fromSoon]));}
        if(!editing)keepScroll(render);askUseInv([name]);if(opts.pw&&opts.pw.length)askWith(y,w,d,name,opts.pw);}catch(e){toast(errMsg(e),4000);if(e&&e.code==='invalid_argument')canWrite=false;}});};
  draw();const sb=bg.querySelector('#ppSoon');if(sb)sb.onclick=()=>{bg.remove();if(soonAdd(name,c,{w:1}))toast(name+' sparad i önskelistan');if(!editing)keepScroll(render);};
}
document.addEventListener('click',e=>{const da=e.target.closest('[data-dact]');if(da){e.preventDefault();e.stopPropagation();dishAct(da.dataset.dact,da.dataset.c||'');return;}
  const p=e.target.closest('[data-plan-dish]');if(p){e.preventDefault();e.stopPropagation();{let pw=[];try{pw=JSON.parse(p.dataset.pw||'[]');}catch(_){}planDish(p.dataset.planDish,p.dataset.c||'',pw.length?{pw}:undefined);}}
  const s=e.target.closest('[data-soon-dish]');if(s){e.preventDefault();e.stopPropagation();if(s.classList.contains('ab-ic')&&s.classList.contains('on')){const nm=s.dataset.soonDish.trim().toLowerCase();const gone=home.soon.filter(x=>x.t.toLowerCase()===nm);if(gone.length){home.soon=home.soon.filter(x=>!gone.includes(x));saveHome('soon');s.classList.remove('on');wbLbl(s);toast('Borttagen från önskelistan');}else{s.classList.remove('on');wbLbl(s);}return;}if(soonAddU(s.dataset.soonDish,s.dataset.c||'')){if(s.classList.contains('ab-ic')){s.classList.add('on');wbLbl(s);toast('På önskelistan');}else s.textContent='✓ I önskelistan';}}},true);

//  new dishes
const NEW_DISHES=[
 ['Sparrisrisotto med citron','v','var'],['Ugnslax med rabarber och ingefära','f','var'],['Kycklingspett med tzatziki och primörer','k','var'],['Nässelsoppa med ägghalvor','v','var'],['Färsk ärtsoppa med mynta','v','var'],['Rostbiff med färskpotatis och pepparrotskräm','n','var'],['Fläskfilé med ramslökssmör','fl','var'],['Laxburgare med dillmajonnäs','f','var'],['Pasta primavera','v','var'],['Tandoorikyckling med raita','k','var'],['Röd thaicurry med räkor','f','var'],['Ramslökspasta med burrata','v','var'],['Lammkotletter med rosmarinpotatis','n','var'],['Citronkyckling med orzo','k','var'],['Torskrygg med äggsås och spenat','f','var'],['Grön shakshuka','v','var'],['Kycklingcaesarsallad','k','var'],['Sparris med hollandaise och skinka','fl','var'],['Vårrullar med sötsur sås','fl','var'],['Pad thai med kyckling','k','var'],['Laxsoppa med dill','f','var'],['Gnocchi med sparris och citron','v','var'],['Spenat- och fetapaj','v','var'],['Fiskgryta med saffran','f','var'],['Kyckling piccata','k','var'],['Ärtrisotto med bacon','fl','var'],['Kalvschnitzel med kapris','n','var'],['Lax teriyaki med sesamris','f','var'],['Pokébowl med lax','f','var'],['Kycklingwraps med mango','k','var'],['Bao buns med fläsksida','fl','var'],['Sötpotatis- och linssoppa','v','var'],['Fläskfilé med primörer och chimichurri','fl','var'],['Halloumi- och sparrissallad','v','var'],['Biff Lindström','n','var'],['Kycklinglasagne med spenat','k','var'],['Vegetarisk paella','v','var'],['Fish and chips med ärtpuré','f','var'],['Laxpasta med citron och spenat','f','var'],['Örtkyckling med potatissallad','k','var'],['Pasta med gröna ärtor och pancetta','fl','var'],['Kycklingsallad med jordgubbar och fetaost','k','sommar'],['Grillad halloumi med vattenmelon och mynta','v','sommar'],['Fisktacos med limeslaw','f','sommar'],['Grillspett med fläskkarré och majskolvar','fl','sommar'],['Gazpacho med krutonger','v','sommar'],['Räkpasta med chili och citron','f','sommar'],['Smashburgare med picklad rödlök','n','sommar'],['Pasta med burrata och tomater','v','sommar'],['Kycklingsouvlaki med pitabröd','k','sommar'],['Grillad entrecôte med chimichurri','n','sommar'],['Koreanska bulgogi-tacos','n','sommar'],['Grillad lax med potatissallad','f','sommar'],['Panzanella med grillad kyckling','k','sommar'],['Pulled pork-burgare med coleslaw','fl','sommar'],['Halloumiburgare med avokado','v','sommar'],['Vitello tonnato','n','sommar'],['Kycklingklubbor med BBQ-glaze','k','sommar'],['Majs- och bönsallad med grillad halloumi','v','sommar'],['Pasta alla Norma','v','sommar'],['Moules frites','f','sommar'],['Pastasallad med pesto och soltorkade tomater','v','sommar'],['Grillad fläskkarré med kall sås','fl','sommar'],['Thailändsk biffsallad med lime','n','sommar'],['Ceviche med tortillachips','f','sommar'],['Grönsaksspett med tzatziki','v','sommar'],['Kyckling yakitori','k','sommar'],['Lammfärsbiffar med fetaost','n','sommar'],['Tomatpaj med getost','v','sommar'],['Fiskburgare med remoulad','f','sommar'],['Kycklingfajitas','k','sommar'],['Högrevsburgare med cheddar','n','sommar'],['Melon med prosciutto och mozzarella','fl','sommar'],['Sushibowl','f','sommar'],['Rostbiff med potatissallad','n','sommar'],['Chili- och limeräkor med ris','f','sommar'],['Pizza på grillen','v','sommar'],['Grillkorv med potatissallad','fl','sommar'],['Niçoisesallad med tonfisk','f','sommar'],['Kycklingsallad med mango och cashew','k','sommar'],['Grillad kycklingfilé med chimichurri','k','sommar'],['Zucchinibiffar med tzatziki','v','sommar'],['Svamprisotto med timjan','v','host'],['Pumpasoppa med rostade frön','v','host'],['Högrevsgryta med rotfrukter','n','host'],['Kyckling med äpple, salvia och ugnsrotfrukter','k','host'],['Kantarelltoast med västerbottensost','v','host'],['Fläskkarré med äpplen och lingon','fl','host'],['Linsgryta med sötpotatis och kokos','v','host'],['Torsk med brynt smör och pepparrot','f','host'],['Gnocchi med salvia och brynt smör','v','host'],['Moussaka','n','host'],['Chili sin carne','v','host'],['Kåldolmar','n','host'],['Älgfärsbiffar med lingon','n','host'],['Kycklinggryta med svamp och dragon','k','host'],['Pasta med kantareller och bacon','fl','host'],['Ugnsbakad lax med rotfrukter','f','host'],['Gulaschsoppa','n','host'],['Pumparisotto','v','host'],['Fiskgryta med fänkål','f','host'],['Lasagne med butternutpumpa','v','host'],['Pulled beef med rotfruktsmos','n','host'],['Kycklinglår med äpplen och cider','k','host'],['Ärtsoppa med fläsk','fl','host'],['Svampstroganoff','v','host'],['Viltgryta med enbär','n','host'],['Ostgratinerad torsk med broccoli','f','host'],['Grönkålsrisotto med bacon','fl','host'],['Lammgryta med aprikoser','n','host'],['Pasta med salsiccia och svamp','fl','host'],['Fläskfilé med rotfruktsgratäng','fl','host'],['Rödbetsbiffar med fetaost','v','host'],['Thailändsk kokossoppa med kyckling','k','host'],['Laxgratäng med dill','f','host'],['Fransk löksoppa','v','host'],['Kycklinglasagne med svamp','k','host'],['Stekt strömming med potatismos','f','host'],['Korv stroganoff med ris','fl','host'],['Kycklingpaj med purjolök','k','host'],['Bönchili med majsbröd','v','host'],['Kålpudding med lingon','n','host'],['Koreansk kycklinggryta','k','host'],['Kalops med rödbetor','n','vinter'],['Citronkyckling i ugn med vitlök','k','vinter'],['Boeuf bourguignon','n','vinter'],['Raggmunk med fläsk och lingon','fl','vinter'],['Fiskgratäng med räkor och dill','f','vinter'],['Ramen med sojaägg','fl','vinter'],['Shepherd’s pie','n','vinter'],['Pulled chicken med coleslaw','k','vinter'],['Ossobuco med risotto','n','vinter'],['Kycklingcurry med kokos','k','vinter'],['Pyttipanna med rödbetor','n','vinter'],['Ugnsbakad lax med senapssås','f','vinter'],['Chili con carne','n','vinter'],['Ärtsoppa med pannkakor','fl','vinter'],['Köttbullar med potatismos och gräddsås','n','vinter'],['Fläsklägg med rotmos','fl','vinter'],['Kycklingsoppa med nudlar','k','vinter'],['Pasta carbonara','fl','vinter'],['Fiskgryta med aioli','f','vinter'],['Kyckling cacciatore','k','vinter'],['Revbensspjäll med klyftpotatis','fl','vinter'],['Mac and cheese med bacon','fl','vinter'],['Tomatsoppa med grillad ostmacka','v','vinter'],['Sötpotatis- och kikärtscurry','v','vinter'],['Pannbiff med lök','n','vinter'],['Gulasch med potatismos','n','vinter'],['Ugnspannkaka med fläsk','fl','vinter'],['Laxlåda med purjolök','f','vinter'],['Kycklinggryta med chorizo','k','vinter'],['Skånsk kalops','n','vinter'],['Fisksoppa med saffran','f','vinter'],['Kyckling med jordnötssås','k','vinter'],['Pastagratäng med skinka','fl','vinter'],['Dal med naan','v','vinter'],['Torsk med äggsås och potatis','f','vinter'],['Biffgryta med svamp','n','vinter'],['Kyckling korma','k','vinter'],['Fläskfilé i ugn med gräddsås','fl','vinter'],['Ugnsrostad blomkål med tahini','v','vinter'],['Vegetarisk lasagne med spenat','v','vinter'],['Kycklingpotpie','k','vinter'],['Revbensspjäll med rödkål','fl','jul'],['Janssons frestelse med prinskorv','fl','jul'],['Grönkålspaj med ädelost','v','jul'],['Glöggravad lax med senapssås','f','jul'],['Julskinksgratäng','fl','jul'],['Köttbullar i gräddsås med rödbetssallad','n','jul'],['Svamprisotto med tryffel','v','jul'],['Julskinka med potatis och senap','fl','jul'],['Lutfisk med vit sås','f','jul'],['Prinskorv med rödbetssallad','fl','jul'],['Julkorv med potatismos','fl','jul'],['Pepparkaksglaserad fläskfilé','fl','jul'],['Ankbröst med apelsinsås och rödkål','k','jul'],['Kalkon med tranbärssås','k','jul'],['Julpizza med skinka och grönkål','fl','jul'],['Sillpotatis med ägghalvor','f','jul'],['Kroppkakor med lingon','fl','jul'],['Grönkålssoppa med ägg','v','jul'],['Laxpudding med smält smör','f','jul'],['Julpytt med skinka','fl','jul'],['Risgrynsgröt med skinksmörgås','fl','jul'],['Västerbottenpaj med löjrom','f','jul'],['Rödkålslasagne med anka','k','jul'],['Julig kycklinggryta med glögg','k','jul'],['Saffransrisotto med räkor','f','jul']];
const NEW_MORE=[['Smashed burgers med cheddar och picklad lök','n'],['Koreansk kyckling (dakgangjeong) med ris','k'],['Bao buns med krispig kyckling','k'],['Kycklingshawarma med vitlökssås','k'],['Chicken parmigiana med pasta','k'],['Kyckling satay med jordnötssås','k'],['Honungsvitlökskyckling med ris','k'],['Kycklinglår med citron, oliver och potatis','k'],['Chicken fajita traybake','k'],['Kycklingnuggets i ugn med sötpotatispommes','k'],['Massaman curry med kyckling','k'],['Kycklingkebab i pitabröd','k'],
 ['Birria tacos med dippbuljong','n'],['Philly cheesesteak','n'],['Köttfärspaj med purjo','n'],['Swedish meatball pasta (krämig köttbullspasta)','n'],['Chili cheese fries','n'],['Biffwok med broccoli och ostronsås','n'],['Hachis parmentier (fransk köttfärsgratäng)','n'],['Köttfärssås med linser och fusilli','n'],['Kofta med bulgur och yoghurtsås','n'],['Bulgogi med ris och kimchi','n'],['Kebabgryta med ris','n'],['Lammfärsbiffar med tzatziki','n'],
 ['Fläskfilé med gräddig senapssås','fl'],['Pulled pork tacos med coleslaw','fl'],['Tonkatsu med ris och kål','fl'],['Korv stroganoff med paprika','fl'],['Carbonara med zucchini','fl'],['Gnocchi med salsiccia och grönkål','fl'],['Ugnsbakad kassler med ananas','fl'],['Sticky pork belly med ris','fl'],['Pasta med chorizo och tomat','fl'],['Toad in the hole','fl'],
 ['Fish tacos med mangosalsa','f'],['Laxbowl med ris, edamame och sesam','f'],['Räkwok med nudlar','f'],['Torsk med brynt smör och ärtor','f'],['Fiskpinnar-wraps med remoulad','f'],['Laxpasta med spenat och citron','f'],['Thai fiskkakor med sweet chili','f'],['Räkor i vitlök med bröd','f'],['Sej med curry och ris','f'],['Tonfiskpasta bake med majs','f'],
 ['Halloumiburgare med sötpotatis','v'],['Shakshuka med bröd','v'],['Vegetarisk lasagne med spenat och ricotta','v'],['Svamprisotto','v'],['Linsbolognese','v'],['Falafelbowl med hummus','v'],['Pad thai med tofu','v'],['Gnocchi med tomat och mozzarella','v'],['Tikka masala med kikärtor','v'],['Mac and cheese med broccoli','v'],['Ugnsomelett med potatis och lök','v'],['Vegetarisk chili med majs','v'],['Pizza på pitabröd','v'],['Krämig tomatsoppa med grilled cheese','v']];
function newForSeason(s){const ss=s==='pask'?'var':s;const known=new Set(allMeals().map(x=>famOf(x.t).key));
  return [...NEW_DISHES.filter(n=>n[2]===ss),...NEW_MORE.map(n=>[n[0],n[1],ss])].filter(n=>!known.has(famOf(n[0]).key));}

//  ideas season box
let seasonPicks=null,seasonFor='';
function ideaWeek(){if(editing)return {y:editing.y,w:editing.w};return planTarget?{y:planTarget.y,w:planTarget.w}:NOW;}
function buildSeasonPicks(yw){const fc=(sbDay!==null&&typeof sugFilt!=='undefined'&&sugFilt.c)?sugFilt.c:'';
  const {y,w}=yw||ideaWeek();const dt=thuDate(y,w);const s=season(dt);const M=dt.getMonth();
  let groups=mainGroups().filter(okSuggest).filter(festOK(sbDay));if(fc)groups=groups.filter(g=>g.c===fc);
  const fav=groups.filter(g=>g.n>=2&&fitOk(g,M)&&weekAge(g.last)>3).slice(0,25);
  const sn=g=>g.all.filter(x=>Math.abs(weekMonth(x.y,x.w)-M)%11<=1).length;
  const byS=l=>l.filter(g=>weekAge(g.last)>2).map(g=>({g,s:sn(g)+Math.random()*2})).sort((a,b)=>b.s-a.s).map(o=>o.g);
  const vfav=byS(groups.filter(g=>rateOf(g.key)==='fav'||fbLoves(g.key)));const kfav=byS(groups.filter(g=>kidOf(g.key)==='yum'));
  seasonPicks={s,y,w,pools:{fav,vfav,kfav,nw:newForSeason(s).filter(n=>(!fc||n[1]===fc)&&(festDayOK(sbDay)||!FESTIVE_RX.test(n[0])))},items:[]};seasonFor=y+'-'+w;
  const hasF=homeOn&&home.inv.length&&typeof invCookIdeas==='function'&&invCookIdeas().length;
  for(const k of ['vfav','kfav',hasF?'frys':'fav','nw']){const it=pickSeason(k);if(it)seasonPicks.items.push(it);}}
function pickSeason(kind,skip){const P=seasonPicks.pools;const used=new Set(seasonPicks.items.map(it=>it.key));if(skip)used.add(skip);
  const rnd=a=>a[Math.floor(Math.random()*a.length)];const si=SEASON_ICONS[seasonPicks.s]||SEASON_ICONS.host;
  if(kind==='frys'){const l=invCookIdeas().filter(x=>!used.has(x.g.key));if(!l.length)return pickSeason('fav',skip);const x=rnd(l.slice(0,4));return {kind,key:x.g.key,g:x.g,why:'🧊 Från frysen',sub:'Ni har '+esc(invName(x.it.t).toLowerCase())+' hemma'};}
  if(kind==='nw'){const l=P.nw.filter(n=>!used.has(n[0]));if(!l.length)return pickSeason('fav',skip);const n=rnd(l);return {kind,key:n[0],t:n[0],c:n[1],why:'✨ Nytt att testa',sub:'',isNew:true};}
  if(kind==='vfav'||kind==='kfav'){const pl=P[kind].filter(g=>!used.has(g.key));if(pl.length){const g=rnd(pl.slice(0,12));return {kind,key:g.key,g,why:kind==='vfav'?'❤️ Vuxna gillar':'😋 Barnens favoriter',sub:g.k?KOKN[g.k]:''};}
    const f=pickSeason('fav',skip);if(f){f.kind=kind;f.why=kind==='vfav'?'❤️ Vuxna gillar':'😋 Barnens favoriter';f.sub=kind==='kfav'?'Förslag tills barnen gett rätter 😋':'Förslag tills ni gett rätter ❤️';}return f;}
  const pool=P.fav.filter(g=>!used.has(g.key));if(!pool.length)return null;
  const g=rnd(pool.slice(0,15));
  return {kind,key:g.key,g,why:si[0]+' Säsongsfavorit',sub:g.k?KOKN[g.k]:''};}
let sbDay=null;
function bindSeasonBox(root){const sj=root.querySelector('#sbJul');if(sj)sj.onclick=()=>{const c=holCatList().find(c=>/jul/i.test(holCatName(c.L[0],c.L)));if(c)holOpenCat(c.L);else go('hogtider');};
  const sr=root.querySelector('#sbRefresh');if(sr)sr.onclick=()=>{seasonPicks=null;root.querySelector('#seasonbox').outerHTML=seasonBoxHTML();bindSeasonBox(root);};
  root.querySelectorAll('[data-sbone]').forEach(b=>b.onclick=()=>{const i=+b.dataset.sbone;const old=seasonPicks.items[i];const nw=pickSeason(old.kind,old.key);if(nw)seasonPicks.items[i]=nw;root.querySelector('#seasonbox').outerHTML=seasonBoxHTML();bindSeasonBox(root);});
  root.querySelectorAll('[data-edfill]').forEach(b=>b.onclick=()=>{if(!editing)return;const name=b.dataset.edfill,c=b.dataset.c;
    const put0=(d,mode)=>{const D=editing.days[d];let r;
      if(mode==='replace'){D.rows=D.rows.filter(x=>x.s!=='m');D.rows.unshift({s:'m',t:'',c:'',k:'',tb:[],sa:[],gr:[],auto:true});}
      if(mode==='lunch'){r={s:'l',t:name,c:'',k:''};const mi=D.rows.map(x=>x.s).lastIndexOf('m');D.rows.splice(mi+1,0,r);}
      else{if(mode==='add'&&!D.rows.some(x=>x.s==='m'&&!(x.full??x.t).trim()))D.rows.push({s:'m',t:'',c:'',k:'',tb:[],sa:[],gr:[],auto:true});r=fillDay(d,name,c);parseRow(r);}
      keepScroll(()=>renderEdit($('#view')));toast(`${name} tillagd på ${DAYN[d].toLowerCase()}`);};
    const put=d=>{const D=editing.days[d];const ex=D.rows.filter(x=>x.s==='m'&&(x.full??x.t).trim());if(!ex.length){put0(d,'add');return;}
      const bg2=sheet(`<h2>${DAYN[d]} har redan en middag</h2><p class="hint" style="margin-top:0">${ex.map(x=>esc(x.full??fullOf(x))).join(' / ')}</p><div class="tagbtns" style="flex-direction:column;align-items:stretch"><button class="btn primary" data-m="replace">↔ Ersätt med ${esc(name)}</button><button class="btn" data-m="add">➕ Lägg till som extra måltid</button><button class="btn" data-m="lunch">🥪 Lägg in som lunch</button><button class="btn" data-close>Avbryt</button></div>`,'Ersätt eller lägg till');
      bg2.querySelectorAll('[data-m]').forEach(x=>x.onclick=()=>{bg2.remove();put0(d,x.dataset.m);});};
    if(sbDay!==null){const d=sbDay;sbDay=null;const sh=b.closest('.sheetbg');if(sh)sh.remove();put(d);return;}
    if(editing.only!==null){put(editing.only);return;}
    const mon=isoMonday(editing.y,editing.w);
    const bg=sheet(`<h2>Vilken dag?</h2><div class="pp-dish"><b>${esc(name)}</b></div>${[0,1,2,3,4,5,6].map(d=>{const dt=addDays(mon,d);const t=editing.days[d].rows.filter(r=>r.s==='m'&&(r.full??r.t).trim()).map(r=>esc(r.full??fullOf(r))).join(' / ');return `<button class="pprow" data-pd="${d}"><span class="wd">${DAYS3[d]} <span>${dt.getUTCDate()} ${MONS[dt.getUTCMonth()]}</span></span><span class="wt">${t||'<span class="muted">Ledigt</span>'}</span></button>`;}).join('')}`,'Välj dag');
    bg.querySelectorAll('[data-pd]').forEach(x=>x.onclick=()=>{bg.remove();put(+x.dataset.pd);});});}
function seasonBoxHTML(){
  const {y,w}=ideaWeek();const fk=y+'-'+w+'-'+((sbDay!==null&&typeof sugFilt!=='undefined'&&sugFilt.c)||'');if(!seasonPicks||seasonFor!==fk){buildSeasonPicks();seasonFor=fk;}const {s,items}=seasonPicks;
  return `<div class="card seasonbox${editing||planTarget?'':ibCls('sb')}" id="seasonbox" data-ib="sb"><div class="sb-head"${editing||planTarget?'':' data-ibf="sb"'}><div><div class="sb-t">${editing||planTarget?'':`<i class="idar">${ibFold('sb')?'▸':'▾'}</i>`}${THEMES[s][0]} ${SEASON_NAME[s]}ens idéer</div><div class="small muted">Förslag för vecka ${w}${editing&&sbDay!==null?' · '+DAYN[sbDay].toLowerCase():editing&&editing.only!==null?' · '+DAYN[editing.only].toLowerCase():planTarget?' · '+DAYN[planTarget.d].toLowerCase():''}</div></div><button class="btn small" id="sbRefresh" aria-label="Fyra nya förslag">↻ Nya</button></div>
  <div class="sb-grid">${items.map((it,i)=>{const t=it.g?it.g.t:it.t,c=it.g?it.g.c:it.c;return `<div class="scard"><button class="sc-one" data-sbone="${i}" aria-label="Byt ut det här förslaget" title="Byt förslag">↻</button><span class="sc-why">${it.why}</span>${editing?`<span class="sc-name">${esc(t)}</span>`:`<button class="sc-name sc-link" data-dact="${esc(t)}" data-c="${c}">${esc(t)}</button>`}${!editing&&!planTarget&&canWrite?`<button type="button" class="sc-add" data-dact="${esc(t)}" data-c="${c}">Lägg in ›</button>`:''}<span class="sc-sub">${it.sub}${it.isNew?`${it.sub?' · ':''}<a class="glink-t" href="${recLink(t)}" target="_blank" rel="noopener">Vad är det? ↗</a>`:''}</span>${editing?`<span class="sc-act"><button class="btn small primary" data-edfill="${esc(t)}" data-c="${c}">${sbDay!==null?'+ Lägg på '+DAYS3[sbDay].toLowerCase():editing.only!==null?'+ Lägg till':'+ Välj dag'}</button></span>`:''}</div>`;}).join('')}</div></div>`;}

//  planner helpers
let dnCache=null,dnFor=null;
function dishNames(){const am=allMeals();if(dnFor===am)return dnCache;const m=new Map();for(const x of am)if(x.s==='m'&&!NOSUGGEST.test(x.t)){const k=x.t.toLowerCase();const e=m.get(k);if(e)e.n++;else m.set(k,{t:x.t,c:x.c,n:1});}dnFor=am;return dnCache=[...m.values()].sort((a,b)=>b.n-a.n);}
function editingToWeek(){const m=[],n={},f={};
  editing.days.forEach((D,d)=>{for(const r of [...D.rows].sort((a,b)=>'mflep'.indexOf(a.s)-'mflep'.indexOf(b.s))){if(r.s==='m'){applyFull(r);parseRow(r);}const t=r.t.trim();const n0=m.length;if(t)m.push([d,r.s,t,r.s==='p'?'':(r.c||''),r.s==='p'?'':(r.k||''),r.s==='p'?'':(r.n||'').trim(),r.s==='m'?[...(r.tb||[])]:[],r.s==='m'?[...(r.sa||[])]:[],r.s==='m'?[...(r.gr||[])]:[],r.s==='m'?okLink(r.ml||''):'',r.s==='m'?(r.mn||'').trim().slice(0,300):'',r.s!=='p'&&r.iu?r.iu:null]);if(r.pi&&m.length>n0)m[n0][12]=1;}
    if(D.note.trim())n[d]=D.note.trim();
    if(D.fest&&D.fest.ic&&!D.fest.fromRep)f[d]={ic:D.fest.ic,t:(D.fest.t||'').trim(),rep:!!D.fest.rep};});
  return {m,n,f,tag:editing.tag||''};}
function updateRecurring(){const {y,w}=editing;let ch=false;
  editing.days.forEach((D,d)=>{const md=mdOf(addDays(isoMonday(y,w),d));const ix=home.fest.findIndex(x=>x.md===md);
    if(D.fest&&D.fest.ic&&D.fest.rep){const e={md,ic:D.fest.ic,t:(D.fest.t||'').trim(),from:ix>=0?Math.min(home.fest[ix].from||y,y):y};
      if(ix>=0){if(JSON.stringify(home.fest[ix])!==JSON.stringify(e)){home.fest[ix]=e;ch=true;}}else{home.fest.push(e);ch=true;}}
    else if(ix>=0&&D.hadRep){home.fest.splice(ix,1);ch=true;}});
  if(ch)saveHome('fest');}
function sameWeekOtherYears(y,w){return allWeeks().filter(o=>o.w===w&&o.y!==y&&o.m.some(x=>x[1]==='m')).sort((a,b)=>b.y-a.y);}
function openMoveSheet(d,i,v){
  const r=editing.days[d].rows[i];if(!r||!r.t.trim()){toast('Skriv en rätt först');return;}
  const ws=nextWeeks(4,{y:editing.y,w:editing.w});let wi=0,mode='move';
  const bg=sheet(`<h2>⇄ ${esc(r.t)}</h2><div class="segtabs"><button class="seg on" data-mode="move">Flytta till…</button><button class="seg" data-mode="copy">Kopiera till…</button></div><div id="mvw"></div><div id="mvd"></div>`,'Flytta eller kopiera');
  bg.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;bg.querySelectorAll('[data-mode]').forEach(x=>x.classList.toggle('on',x===b));});
  const draw=()=>{const {y,w}=ws[wi];bg.querySelector('#mvw').innerHTML=weekPicker(ws,wi);
    let rows=dayRows(y,w,{y:editing.y,w:editing.w,d});
    bg.querySelector('#mvd').innerHTML=rows;
    if(wi===0)bg.querySelectorAll('#mvd [data-pd]').forEach(b=>{const dd=+b.dataset.pd;const t=editing.days[dd].rows.filter(x=>x.s==='m'&&x.t.trim()).map(x=>esc(x.t)).join(' / ');b.querySelector('.wt').innerHTML=t||'<span class="muted">Ledigt</span>';});
    bg.querySelectorAll('[data-wi]').forEach(b=>b.onclick=()=>{wi=+b.dataset.wi;draw();});
    bg.querySelectorAll('[data-pd]').forEach(b=>b.onclick=async()=>{const td=+b.dataset.pd;bg.remove();const copy={...r,tb:[...(r.tb||[])],sa:[...(r.sa||[])],gr:[...(r.gr||[])],auto:false};
      if(wi===0){const T=editing.days[td];const empty=T.rows.find(x=>x.s==='m'&&!x.t.trim());if(empty)Object.assign(empty,copy);else T.rows.push(copy);
        if(mode==='move')removeRow(d,i);toast(`${mode==='move'?'Flyttad':'Kopierad'} till ${DAYN[td].toLowerCase()}. Tryck Spara.`);if(editing.only!==null&&mode==='move')editing.only=td;keepScroll(()=>renderEdit(v));return;}
      const {y,w}=ws[wi];
      try{await addMealTo(y,w,td,r.t.trim(),r.c,{tb:r.tb,sa:r.sa,gr:r.gr,ml:r.ml,mn:r.mn});toast(`${mode==='move'?'Flyttad':'Kopierad'} till ${DAYN[td].toLowerCase()} v. ${w}`);
        if(mode==='move'){removeRow(d,i);await saveEdit();}else keepScroll(()=>renderEdit(v));}catch(e){toast(errMsg(e),4000);}});};
  draw();}
function removeRow(d,i){const D=editing.days[d];D.rows.splice(i,1);if(!D.rows.some(x=>x.s==='m'))D.rows.unshift({s:'m',t:'',c:'',k:'',tb:[],sa:[],gr:[],auto:true});}
function daySugHTML(d){seasonBoxHTML();const items=(seasonPicks&&seasonPicks.items||[]).slice(0,4);
  return `<div class="card dsug"><div class="dsug-h"><b>Idéer för ${DAYN[d].toLowerCase()}</b><button type="button" class="btn small" data-dsugall>Alla idéer ›</button></div><div class="dsug-l">${items.map(it=>{const t=it.g?it.g.t:it.t,c=it.g?it.g.c:it.c;return `<div class="dsug-r"><button type="button" class="dsug-p" data-fill="${esc(t)}" data-c="${c||''}">${dartHTML(t,c||'','dsug-art')}<span><b>${esc(t)}</b><small>${it.why}</small></span><i aria-hidden="true">+</i></button>${it.isNew?gLink(t):''}</div>`;}).join('')}</div></div>`;}
function chipsHTML(opts,sel,d,i,kind){const all=[...opts,...sel.filter(x=>!opts.includes(x))];
  return all.map(o=>`<button class="chip tsx${sel.includes(o)?' on':''}" data-tg="${kind}" data-td="${d}" data-ti="${i}" data-tv="${esc(o)}">${esc(o)}</button>`).join('')+`<button class="chip addx" data-ax="${kind}" data-td="${d}" data-ti="${i}">+ Eget</button>`;}

function renderArkivWeek(v){
  const {y,w}=route;const W=getWeek(y,w);const mon=isoMonday(y,w);
  setHeader(`Vecka ${w}`,`${y} · ${fmtRange(y,w)}`);
  const prev=w>1?[y,w-1]:[y-1,weeksInYear(y-1)],next=w<weeksInYear(y)?[y,w+1]:[y+1,1];
  let h=`<div class="navrow"><button class="btn" data-go="aw-${prev[0]}-${prev[1]}" data-rep>‹ v. ${prev[1]}</button><button class="btn ghost" data-go="arkiv">${y}</button><button class="btn" data-go="aw-${next[0]}-${next[1]}" data-rep>v. ${next[1]} ›</button></div>`;
  if(W&&W.tag)h+=`<div class="tagrow">${tagBadge(W.tag)}</div>`;
  h+=`<div class="card aweek">`;
  for(let d=0;d<7;d++){const ms=W?W.m.filter(x=>x[0]===d):[];const mains=ms.filter(x=>x[1]==='m');const f=festFor(y,w,d,W);const dt=addDays(mon,d);const note=W&&W.n?W.n[d]:'';
    h+=`<div class="awd${festCls(f)}"><div class="awh"><b>${DAYN[d]}</b><span class="muted small">${dt.getUTCDate()} ${MONS[dt.getUTCMonth()]}${note?' · '+esc(note):''}</span></div>${festLbl(f)}`;
    if(!mains.length)h+=`<div class="muted">–</div>`;
    for(const x of mains)h+=`<div class="awm">${x[3]?dot(x[3]):'<span class="dot none"></span>'}<span class="awt">${canWrite?`<button class="pdish" data-dact="${esc(x[2])}" data-c="${x[3]||''}">${mealHTML(x)}</button>`:mealHTML(x)}</span></div>`;
    for(const x of ms.filter(x=>x[1]!=='m'))h+=`<div class="small muted awx">${x[1]==='p'?'📝 ':SLOT_N[x[1]]+' · '}${esc(x[2])}</div>`;
    h+=`</div>`;}
  h+=`</div>`;
  if(!W||!W.m.length)h+=`<p class="hint">Ingen matsedel sparad för den här veckan.</p>`;
  else if(canWrite)h+=`<p class="hint">Tryck på en rätt för att lägga den i er planering.</p>`;
  v.innerHTML=h;
}
function kronBody(Y){
  const all=allMeals().filter(x=>x.s==='m');const ym=all.filter(x=>x.y===Y);
  if(!ym.length)return '';
  const groups=groupDishes(all);const yg=groupDishes(ym.filter(x=>!isOuting(x))).filter(g=>!isOuting(g));
  const first=g=>g.all.reduce((m,x)=>Math.min(m,x.y*100+x.w),1e9);
  const nykom=groups.filter(g=>realNew(g)&&Math.floor(first(g)/100)===Y).map(g=>({g,n:g.all.filter(x=>x.y===Y).length})).sort((a,b)=>b.n-a.n);
  let streak=null;
  for(const g of yg){if(g.c==='ö'||NOSUGGEST.test(g.t))continue;const wk=[...new Set(g.all.map(x=>x.w))].sort((a,b)=>a-b);let run=1,bs=wk[0],best=[1,wk[0],wk[0]];
    for(let i=1;i<wk.length;i++){if(wk[i]===wk[i-1]+1){run++;}else{run=1;bs=wk[i];}if(run>best[0])best=[run,bs,wk[i]];}
    if(!streak||best[0]>streak.n||(best[0]===streak.n&&g.n>streak.g.n))streak={g,n:best[0],a:best[1],b:best[2]};}
  const SEAS=[['❄️ Vinter',[0,1,11]],['🌷 Vår',[2,3,4]],['☀️ Sommar',[5,6,7]],['🍂 Höst',[8,9,10]]];
  const perS=SEAS.map(([n,ms])=>{const gg=groupDishes(ym.filter(x=>ms.includes(weekMonth(x.y,x.w)))).filter(okSuggest);return [n,gg[0]];});
  const FRX=/födelsedag|fyller|kalas|årsdag|bröllop|julafton|nyårsafton|påskafton|midsommarafton|fest|jubileum|examen|student|dop/i;
  const fests=[];for(const W of allWeeks().filter(o=>o.y===Y).sort((a,b)=>a.w-b.w))for(let d=0;d<7;d++){let f=festFor(W.y,W.w,d,W);if(f&&f.hol&&!f.major)f=null;if(f&&f.hol&&!W.m.some(x=>x[0]===d&&x[1]==='m'))f=null;const note=W.n&&W.n[d];
    if(f||(note&&FRX.test(note))){const ms=W.m.filter(x=>x[0]===d&&x[1]==='m');const dt=addDays(isoMonday(W.y,W.w),d);fests.push({ic:f?f.ic:'🎉',t:f?(f.t||FEST_NAME[f.ic]):note,dish:ms.map(mealHTML).join(' / '),dt,y:W.y,w:W.w});}}
  const wkCount=y=>allWeeks().filter(o=>o.y===y&&o.m.some(x=>x[1]==='m')).length;
  const prev=all.filter(x=>x.y===Y-1);const wY=wkCount(Y)||1,wP=wkCount(Y-1)||1;
  const cnt=l=>{const o={};for(const x of l)o[x.c]=(o[x.c]||0)+1;return o;};const cY=cnt(ym),cP=cnt(prev);
  const kys=[...new Set(all.map(x=>x.y))].sort((a,b)=>b-a);
  let h=`<div class="card kronhero"><div class="kh-y">${Y}</div><div class="kh-stats"><button type="button" class="kh-b" data-kl="mid"><b>${ym.filter(x=>!isOuting(x)).length}</b><span>middagar ›</span></button><button type="button" class="kh-b" data-kl="uni"><b>${yg.length}</b><span>unika rätter ›</span></button><button type="button" class="kh-b" data-kl="nya"><b>${nykom.length}</b><span>nykomlingar ›</span></button></div></div>`;
  h+=`<h2 class="sectiontitle">🌟 Årets nykomlingar</h2><p class="hint" style="margin-top:-6px">Rätter ni lagade för första gången ${Y}</p>${nykom.length?`<div class="wrapchips knew">${nykom.map((o,i)=>`<button class="chip kchip${i>=8?' kx':''}" data-kd="${esc(o.g.t)}" data-c="${esc(o.g.c||'')}"><span class="dot c-${o.g.c||''}"></span>${esc(o.g.t)}${o.n>1?`<span class="n">${o.n}</span>`:''}</button>`).join('')}</div>${nykom.length>8?`<button type="button" class="stl-more" data-kmore>Visa alla ${nykom.length} ›</button>`:''}`:'<div class="card muted small">Inga nya rätter i år.</div>'}`;
  h+=`<h2 class="sectiontitle">🗓️ Mest lagat per säsong</h2><div class="kgrid">${perS.map(([n,g])=>`<${g?`button data-kd="${esc(g.t)}" data-c="${esc(g.c||'')}"`:'div'} class="kseas"><span class="small muted">${n}</span><b>${g?esc(g.t):'–'}</b>${g?`<span class="small muted">${g.n} gånger</span>`:''}</${g?'button':'div'}>`).join('')}</div>`;
  h+=`<h2 class="sectiontitle">🎉 Årets festmiddagar</h2>${fests.length?`<div class="card">${fests.map(f=>`<button class="festrow2" data-go="aw-${f.y}-${f.w}"><span class="fi">${f.ic}</span><span><b>${esc(f.t)}</b><span class="small muted"> · ${f.dt.getUTCDate()} ${MONS[f.dt.getUTCMonth()]}</span><div class="small">${f.dish||'<span class="muted">Ingen middag sparad</span>'}</div></span></button>`).join('')}</div>`:'<div class="card muted small">Inga firanden sparade. Markera en dag som firande när du planerar så hamnar den här.</div>'}`;
  if(prev.length){h+=`<h2 class="sectiontitle">📊 Jämfört med ${Y-1}</h2><p class="hint" style="margin-top:-6px">Middagar per vecka med matsedel, så att halva år går att jämföra</p><div class="card">`;
    for(const c of CAT_ORDER.filter(c=>c&&c!=='ö'&&(cY[c]||cP[c]))){const a=(cY[c]||0)/wY,b=(cP[c]||0)/wP;const pct=b?Math.round((a/b-1)*100):null;
      h+=`<div class="cmprow"><span class="dot c-${c}"></span><span class="cn">${CATS[c]}</span><span class="small muted">${a.toFixed(1)} mot ${b.toFixed(1)}/v</span><span class="pct ${pct===null?'':pct>0?'up':pct<0?'down':''}">${pct===null?'ny':(pct>0?'+':'')+pct+' %'}</span></div>`;}
    h+=`</div>`;}
  return h;
}
function kronYears(){return [...new Set(allMeals().filter(x=>x.s==='m').map(x=>x.y))].sort((a,b)=>b-a);}
function kronLists(Y,kind){const all=allMeals().filter(x=>x.s==='m');const ym=all.filter(x=>x.y===Y&&!isOuting(x));
  if(kind==='mid'){const G=groupDishes(ym).filter(g=>!isOuting(g));listPop(`${ym.length} middagar`,`Det här åt ni ${Y} – mest först`,lpRank(G),Y);return;}
  if(kind==='uni'){const G=groupDishes(ym).filter(g=>!isOuting(g));listPop(`${G.length} unika rätter`,`Varje rätt räknas en gång · ${Y}`,lpRank(G),Y);return;}
  const groups=groupDishes(all);const first=g=>g.all.reduce((m,x)=>Math.min(m,x.y*100+x.w),1e9);
  const L=groups.filter(g=>realNew(g)&&Math.floor(first(g)/100)===Y).map(g=>({...g,n:g.all.filter(x=>x.y===Y).length})).sort((a,b)=>b.n-a.n);
  listPop(`${L.length} nykomlingar`,`Rätter ni lagade för första gången ${Y}`,L.length?lpRank(L):'<p class="hint">Inga nya rätter.</p>',Y);}
function kronWire(el,Y,onLeave){
  el.querySelectorAll('[data-kd]').forEach(b=>b.onclick=()=>dishAct(b.dataset.kd,b.dataset.c||'',{y:Y}));
  el.querySelectorAll('[data-kl]').forEach(b=>b.onclick=()=>kronLists(Y,b.dataset.kl));
  el.querySelectorAll('[data-kmore]').forEach(b=>b.onclick=()=>{const w=b.previousElementSibling;if(w)w.classList.add('open');b.remove();});
  el.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>{if(onLeave)onLeave();},true));}
function renderKronika(v){
  const Y=route.y;const ym=allMeals().filter(x=>x.s==='m'&&x.y===Y);
  setHeader(`✨ Årskrönika ${Y}`,`${ym.length} middagar`);
  const b=kronBody(Y);if(!b){v.innerHTML=`<div class="card">Inga middagar sparade för ${Y}.</div>`;return;}
  v.innerHTML=`<div class="yearbar">${kronYears().map(y=>`<button class="ychip${y===Y?' on':''}" data-go="kronika-${y}" data-rep>${y}</button>`).join('')}</div>`+b;
  kronWire(v,Y);setTimeout(()=>{const on=v.querySelector('.yearbar .ychip.on');if(on)centerChip(on);},0);
}
function kronPop(Y0,from){
  const kys=kronYears();let Y=kys.includes(Y0)?Y0:kys[0];
  const rm=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
  const bg=sheet('','Årskrönika');bg.classList.add('krbg');const sh=bg.querySelector('.sheet');sh.classList.add('krsheet');
  bg.classList.add('pA');
  const draw=(dir)=>{
    const i=kys.indexOf(Y);const older=kys[i+1],newer=kys[i-1];
    sh.innerHTML=`<div class="krhead"><span class="krlbl">✨ Årskrönika</span><div class="kryr"><button type="button" class="kra" data-ky="${newer||''}" aria-label="Nyare år"${newer?'':' disabled'}>‹</button><label class="kryl">${Y}<select aria-label="Välj år">${kys.map(y=>`<option value="${y}"${y===Y?' selected':''}>${y}</option>`).join('')}</select></label><button type="button" class="kra" data-ky="${older||''}" aria-label="Äldre år"${older?'':' disabled'}>›</button></div><button type="button" class="krx" data-close aria-label="Stäng">✕</button></div><div class="krbody">${kronBody(Y)||`<div class="card muted small" style="margin-top:14px">Inga middagar sparade för ${Y}.</div>`}</div>`;
    kronWire(sh,Y,()=>{arkRestore=window.scrollY;bg.remove();});
    sh.querySelectorAll('[data-ky]').forEach(b=>b.onclick=()=>{const y=+b.dataset.ky;if(!y)return;const d=y<Y?1:-1;Y=y;draw(d);});
    const se=sh.querySelector('.kryl select');se.onchange=()=>{const y=+se.value;const d=y<Y?1:-1;Y=y;draw(d);};
    if(dir){sh.scrollTop=0;const kb=sh.querySelector('.krbody');if(!rm&&kb.animate)kb.animate([{opacity:0,transform:`translateX(${dir*18}px)`},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'});}
  };
  draw(0);
  if(!rm&&sh.animate){
    const b=sh.getBoundingClientRect();
    if(from){const a=from.getBoundingClientRect();
      const ins=`inset(${Math.max(0,a.top-b.top)}px ${Math.max(0,b.right-a.right)}px ${Math.max(0,b.bottom-a.bottom)}px ${Math.max(0,a.left-b.left)}px round 16px)`;
      sh.style.animation='none';sh.animate([{clipPath:ins},{clipPath:'inset(0px 0px 0px 0px round 24px)'}],{duration:480,easing:'cubic-bezier(.3,.8,.25,1)'});}
    [...sh.querySelectorAll('.krbody > *')].slice(0,8).forEach((el,i)=>el.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:380,delay:200+i*60,easing:'ease-out',fill:'backwards'}));
  }
}

const BK_KEYS=['matsedel-aimodes','matsedel-tema','matsedel-varianter','matsedel-vy','matsedel-inv-open','matsedel-inv-tab'];
