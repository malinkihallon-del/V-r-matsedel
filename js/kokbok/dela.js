/* Kokboken: Dela till Vår matsedel.
   Delar man en sida från webbläsaren (eller en annan app) till den installerade appen öppnas den med ?du=länk&dt=rubrik&dx=text (share_target i manifest.json).
   Ett blad läser in receptet och låter en välja: Spara som recept, Lägg i Att prova eller önska till middag. */
let delat=null;
(function(){const q=new URLSearchParams(location.search);if(!q.has('du')&&!q.has('dx')&&!q.has('dt'))return;
  const txt=String(q.get('dx')||''),m=(String(q.get('du')||'')+' '+txt).match(/https?:\/\/\S+/i);
  let url=m?m[0].replace(/[)\].,!?»"']+$/,''):'';
  // rubriken: det som följde med, annars texten utan länken
  let t=String(q.get('dt')||'').trim()||txt.replace(url,'').trim();
  delat={url:okLink(url),t:delTitle(t,url)};
  // adressen städas och Kokboken ritas bakom bladet (start.js läser adressen efter den här filen)
  try{history.replaceState(null,'',location.pathname+'#recept');}catch(e){}
  addEventListener('load',()=>setTimeout(()=>{const d=delat;delat=null;if(d)openDela(d);},350));})();
// "Krämig kycklinggryta | Matbloggen" → "Krämig kycklinggryta". Efter – eller - tas slutet bara bort när det är sajtens namn ("Linsgryta - Zeinas Kitchen" från zeinaskitchen.se)
function delTitle(t,url){t=String(t||'').replace(/\s+/g,' ').trim();const lt=x=>String(x||'').toLowerCase().replace(/[^a-z0-9åäö]/g,'');
  const host=lt(String(url||'').replace(/^https?:\/\/(www\.)?/i,'').split(/[/?#]/)[0].replace(/\.[a-z]{2,4}$/i,''));
  const m=t.match(/^(.*\S)\s+([|·•–—-])\s+([^|·•–—]{2,40})$/);if(m){const tail=lt(m[3]);if('|·•'.includes(m[2])||(host.length>=3&&tail&&(host.includes(tail)||tail.includes(host))))t=m[1];}
  return cap1(t.replace(/^recept:?\s*/i,'')).slice(0,100);}
const delKey=t=>String(t||'').trim().toLowerCase();
function openDela(d){
  if(!d.url&&!d.t){toast('Det som delades gick inte att läsa');return;}
  const bg=sheetModal('','Delat till appen');const sh=bg.querySelector('.sheet');sh.classList.add('has-x','dl-sheet');
  const host=d.url?d.url.replace(/^https?:\/\/(www\.)?/,'').split(/[/?#]/)[0]:'';
  let name=d.t,res=null,state=d.url?'load':'fail',wished=false;const mine=new Set(); // det som lagts till härifrån räknas inte som dubblett
  const X='<button type="button" class="sh-x" aria-label="Stäng" data-close><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
  const IC={book:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/></svg>',
    flag:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 21V4"/><path d="M6 4h11l-2 4 2 4H6"/></svg>',
    paste:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="4" width="12" height="17" rx="2"/><path d="M9 4h6v3H9z"/></svg>',
    link:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>'};
  const ch=(id,ic,b,s,pri)=>`<button type="button" class="dl-ch${pri?' pri':''}" id="${id}"><span class="dl-ci">${IC[ic]}</span><span><b>${b}</b>${s?`<small>${s}</small>`:''}</span></button>`;
  // finns den redan? samma länk eller samma namn, i Kokboken eller bland Att prova/önskningar
  const lk=soonLinkKey(d.url);
  const dupRec=()=>(home.rec||[]).find(r=>(lk&&r.link&&soonLinkKey(r.link)===lk)||(r.own&&delKey(r.t)===delKey(name)));
  const dupSoon=()=>(home.soon||[]).find(s=>!mine.has(s.id)&&((lk&&soonLinkKey(s.link)===lk)||delKey(s.t)===delKey(name)));
  const draw=()=>{
    const dr=dupRec(),ds=!dr&&dupSoon();let body='';
    if(dr)body=`<div class="dl-dup"><b>Finns redan i Kokboken</b>${esc(dr.t)}</div>${ch('dlOpenR','book','Öppna receptet','',1)}`;
    else if(ds)body=`<div class="dl-dup"><b>Finns redan i ${esc(soonWhere(ds))}</b>${esc(ds.t)}</div>${ch('dlOpenS','flag','Öppna '+esc(soonWhere(ds)),'',1)}${ch('dlRec','book','Spara i Kokboken ändå',state==='ok'?'':'Klistra in receptets text')}`;
    else if(state==='load')body=`<div class="dl-stat"><span class="dl-spin"></span>Läser in receptet …</div>${ch('dlProva','flag','Lägg i Prova','Receptet hämtas när ni vill')}`;
    else if(state==='ok')body=`<div class="dl-stat"><span class="dl-ok">✓</span>Receptet hittades: ${res.ing.length} ingredienser, ${res.steps.split('\n').filter(Boolean).length} steg</div>
      ${ch('dlProva','flag','Lägg i Prova','Ett recept att prova, inte i Kokboken än',1)}${ch('dlRec','book','Spara i Kokboken','Öppnas ifyllt så att du kan kolla det')}
      <button type="button" class="dl-wish" id="dlWish"${wished?' disabled':''}>${wished?'✓ Lagd på önskelistan':'eller önska den till middag ›'}</button>`;
    else body=`<div class="dl-stat"><span class="dl-warn">!</span>${d.url?'Sidan gick inte att läsa in automatiskt':'Det som delades hade ingen länk'}</div>
      ${ch('dlProva','flag','Lägg i Prova',d.url?'Namnet och länken sparas, receptet kan hämtas sen':'Namnet sparas',1)}${ch('dlRec','paste','Klistra in receptets text','Kopiera texten på sidan, så delar appen upp den')}`;
    sh.innerHTML=X+`<div class="dl-kick">Delat till appen</div><input class="dl-name" id="dlName" value="${esc(name)}" placeholder="Vad heter rätten?" aria-label="Namn på rätten" autocomplete="off" data-notop>
      ${host?`<div class="dl-src">${IC.link}<span>${esc(host)}</span></div>`:''}${body}`;
    const ni=sh.querySelector('#dlName');ni.oninput=()=>{name=ni.value;};ni.onchange=()=>{name=ni.value.trim();draw();};
    const on=(id,fn)=>{const b=sh.querySelector('#'+id);if(b)b.onclick=fn;};
    const nm=()=>{const t=cap1(String(name||'').trim()).slice(0,100);if(!t){toast('Skriv vad rätten heter');ni.focus();}return t;};
    on('dlProva',()=>{const t=nm();if(!t)return;
      if(d.url){const o=provaAddLink(d.url,t);bg.remove();go(o.r.untested?'prova':slug(o.r.k));if(o.dup){toast(o.r.t+' finns redan');return;}toastUndo(o.r.t+(o.r.untested?' lagd i Prova':' sparad i Kokboken'),()=>{home.rec=home.rec.filter(z=>z!==o.r);saveHome('rec');try{rkVer++;}catch(e){}keepScroll(render);});return;}
      if(!soonAdd(t,'',{kind:'ny'}))return;const id=home.soon[home.soon.length-1].id;saveHome('soon');bg.remove();go('prova');
      toastUndo(t+' lagd i Prova',()=>{home.soon=home.soon.filter(x=>x.id!==id);saveHome('soon');keepScroll(render);});});
    on('dlWish',()=>{let t=nm();if(!t)return;if(d.url)t=provaAddLink(d.url,t).r.t;if(soonAdd(t,'',{w:1,link:d.url})){mine.add(home.soon[home.soon.length-1].id);saveHome('soon');wished=true;draw();}});
    on('dlRec',()=>{const t=nm();if(!t)return;bg.remove();if(state==='ok')openRecipeAdd({pre:res,url:d.url,name:t,kok:true});else openRecipeAdd({srcLink:d.url,kok:true});});
    on('dlOpenR',()=>{bg.remove();go(slug(dr.k));});
    on('dlOpenS',()=>{bg.remove();go(soonIsWish(ds)?'onskelista':'prova');});};
  draw();
  if(d.url)rfFetchPage(d.url).then(r=>{if(!bg.isConnected)return;
    const ni=sh.querySelector('#dlName');if(ni)name=ni.value.trim(); // det man hunnit skriva vinner
    if(r.p&&(r.p.ing.length||r.p.steps)){res=r.p;state='ok';if(!name)name=delTitle(r.p.title,d.url);}else state='fail';
    if(!name&&r.title)name=delTitle(r.title,d.url);
    const foc=document.activeElement===ni;draw();if(foc){const n2=sh.querySelector('#dlName');n2.focus();n2.setSelectionRange(n2.value.length,n2.value.length);}});
}
