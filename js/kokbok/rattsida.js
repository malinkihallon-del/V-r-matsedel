/* Sidan för en rätt */
function mealName(x){const n=(x.nt||'').trim();return n&&/^(med|och|&|with)\s/i.test(n)&&!/\s(med|with)\s/i.test(x.t)?x.t.trim()+' '+n:x.t;}
function groupDishes(list){
  const g=new Map();
  const parts=t=>{const ps=t.split(/\s*\/\s*/).map(z=>z.trim()).filter(Boolean);return ps.length>1&&ps.every(z=>z.split(/\s+/).length>=2&&z.length>=6)?ps:[t];};
  for(const x of list){for(const nm of parts(mealName(x))){const f=famOf(nm);let e=g.get(f.key);
    if(!e){e={key:f.key,names:{},c:{},k:x.k,n:0,last:x,all:[],vars:new Set()};g.set(f.key,e);}
    e.names[nm]=(e.names[nm]||0)+1;e.n++;e.all.push(x);e.vars.add(nm.toLowerCase().replace(/\s+/g,' ').trim());
    if(x.c)e.c[x.c]=(e.c[x.c]||0)+1;
    if(x.y*100+x.w+x.d/10>e.last.y*100+e.last.w+e.last.d/10)e.last=x;}}
  const out=[...g.values()];
  const tsc=([t,n])=>n+(/\s(med|och)\s/.test(t)?.4:0)-(/\s/.test(t)?0:.6)-(/\b(with|and)\b/i.test(t)?.3:0);
  for(const e of out){e.t=Object.entries(e.names).sort((a,b)=>tsc(b)-tsc(a))[0][0];const cs=Object.entries(e.c).sort((a,b)=>b[1]-a[1]);e.c=cs.length?cs[0][0]:'';{const ri=rateItem(e.key);if(ri&&ri.c)e.c=ri.c;}e.nv=e.vars.size;famIndex.set(slug(e.key),e.key);}
  return out.sort((a,b)=>b.n-a.n||(b.last.y*100+b.last.w)-(a.last.y*100+a.last.w));
}
const famIndex=new Map();
function dishRow(g,cnt){
  return `<div class="res"><button class="link" data-dact="${esc(g.t)}" data-c="${g.c||''}" data-key="${slug(g.key)}"><div class="t">${esc(g.t)}</div>${cnt?`<div class="meta">${g.n} ${g.n===1?'gång':'gånger'} · senast ${g.last.y}${rateOf(g.key)==='fav'?' · <span class="favlbl">favorit</span>':''}</div>`:rateOf(g.key)==='fav'?`<div class="meta"><span class="favlbl">favorit</span></div>`:''}</button>${g.c?pill(g.c):''}</div>`;
}
const SIDE_RX=[['Ris',/\bris\b|rice|jasminris|basmati/],['Pasta',/pasta|spaghetti|penne|tagliatelle|fusilli|makaron/],['Potatisgratäng',/gratäng/],['Potatismos',/potatismos|\bmos\b|mash/],['Pommes',/pommes|fries|klyftpotatis|wedges/],['Potatis',/potatis|potatoes|\bpotato/],['Bröd',/bröd|bread|naan|pita|tortilla/],['Sallad',/sallad|salad|coleslaw/],['Bulgur',/bulgur|couscous/],['Nudlar',/nudlar|noodles/]];
const SAUCE_RX=[['Bea',/\bbea\b|bearnaise|béarnaise/],['Vitlökssås',/vitlökssås|garlic sauce|aioli/],['Currysås',/curry/],['Gräddsås',/gräddsås|cream sauce|gravy|brunsås/],['Äggsås',/äggsås/],['Tzatziki',/tzatziki|tsatsiki/],['Pepparsås',/pepparsås|pepper sauce/],['Rödvinssås',/rödvinssås|red wine/],['Hollandaise',/hollandaise/]];
function compHits(id,own){const out=[];try{const C=compCands();const td=(today.getDay()+6)%7;const past=x=>!(x.y*100+x.w>NOW.y*100+NOW.w||(x.y===NOW.y&&x.w===NOW.w&&x.d>td));
  for(const x of allMeals()){if((x.s!=='m'&&x.s!=='e')||!past(x))continue;let hit=false;
    if(own&&famOf(mealName(x)).key===own)hit=true;
    if(!hit&&C.length&&x.s==='m')for(const z of compSegs(x)){const c=recFind(z,C);if(c&&c.id===id){hit=true;break;}}
    if(hit)out.push(x);}
  if(id.startsWith('k:')){const key=id.slice(2);for(const r of home.rec){if(!(r.with||[]).includes(id))continue;for(const x of groupDishes(allMeals().filter(z=>z.s==='m')).filter(g=>g.key===r.k).flatMap(g=>g.all))if(past(x)&&!out.includes(x))out.push(x);}}
  else{for(const r of home.rec){if(!(r.with||[]).includes(id))continue;for(const x of groupDishes(allMeals().filter(z=>z.s==='m')).filter(g=>g.key===r.k).flatMap(g=>g.all))if(past(x)&&!out.includes(x))out.push(x);}}}catch(e){}
  return out.sort((a,b)=>(b.y*1000+b.w*10+b.d)-(a.y*1000+a.w*10+a.d));}
function compStatsHTML(id,own,zero){const L=compHits(id,own);if(!L.length)return zero?`<div class="card rt-stat"><div class="rt-h">Så ofta lagas den</div><p class="muted" style="margin:4px 0 0">Inte registrerad i matsedeln än.</p></div>`:'';
  const dtOf=x=>addDays(isoMonday(x.y,x.w),x.d);const l=L[0];const wd={};const py={};for(const x of L){const dd=dtOf(x);const wi=(dd.getUTCDay()+6)%7;wd[wi]=(wd[wi]||0)+1;py[dd.getUTCFullYear()]=(py[dd.getUTCFullYear()]||0)+1;}
  const topD=+Object.entries(wd).sort((a,b)=>b[1]-a[1])[0][0];const yrs=[];for(let y=NOW.y-4;y<=NOW.y;y++)yrs.push(y);const mx5=Math.max(1,...yrs.map(y=>py[y]||0));
  return `<div class="card rt-stat"><div class="rt-h">Så ofta lagas den</div><div class="rt-3"><div><b>${L.length}</b><small>gånger totalt</small></div><div><b>${DAYN[topD].toLowerCase()}</b><small>vanligast</small></div><div><b>v. ${l.w}</b><small>senast${l.y!==NOW.y?' '+l.y:''}</small></div></div><div class="rt-bars">${yrs.map(y=>{const c=py[y]||0;return `<div class="rt-b${y===NOW.y?' now':''}"><span class="n">${c||''}</span><span class="b" style="height:${c?Math.max(6,Math.round(c/mx5*70)):2}px"></span><span class="y">${y}</span></div>`;}).join('')}</div><div class="rt-bl">Gånger per år · de fem senaste åren</div></div><details class="rt-fold alldates"><summary>Alla datum · ${L.length}<i>▾</i></summary><div class="dlist">${L.map(x=>{const dt=dtOf(x);return `<button class="drow" data-go="v-${x.y}-${x.w}" data-hd="${x.d}"><span class="dd">${DAYS3[x.d].toLowerCase()} ${dt.getUTCDate()} ${MONS[dt.getUTCMonth()]} ${dt.getUTCFullYear()}</span><span class="dt">${esc(mealName(x))}${holTag(x)}</span></button>`;}).join('')}</div></details>`;}
function cvApply(c,n){c.dataset.p=n;const pn=c.querySelector('.cv-pn');if(pn)pn.textContent=n;const f=n/(+c.dataset.p0);c.querySelectorAll('.cv-i').forEach(li=>{li.firstChild.innerHTML=rfIt(esc(mattConv(rfScale(li.dataset.o,f),c.dataset.mt||'orig')));});}
const ABAR_TEST='<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/></svg>',ABAR_OK='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="m8.5 12.3 2.4 2.4 4.6-5"/></svg>';
const ABAR_CAL='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="3"/><path d="M8 3v4M16 3v4M4 10h16"/></svg>';
const ABAR_LAMP='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1.1 5.8L12 16.9 6.7 19.6l1.1-5.8L3.5 9.7l5.9-.8z"/></svg>';
// Receptsidans knappar: Börja laga, Planera in och Önska under titeln, pennan uppe till höger på bilden (ingen ⋯).
// Lagade idag ligger överst i fliken Historik, Laga flera och Visa i Kokboken som piller längst ner i Recept.
const ABAR_PEN='<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>';
const ABAR_CHEF='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3c1.918 0 3.52 1.35 3.91 3.151a4 4 0 0 1 2.09 7.723l0 1.126h-12v-1.126a4 4 0 0 1 2.09-7.723a4.002 4.002 0 0 1 3.91-3.151z"/><path d="M6.161 17.009l11.839-.009"/><path d="M6 21h12"/></svg>';
function abarHTML(o){const nm=esc(o.name||''),c=esc(o.c||'');const on=canWrite&&String(wishLbl(o.name||'')).startsWith('✓');
  if(!canWrite&&!o.cook)return '';
  const pd=canWrite&&o.name?rpPlannedAt(o.name):null;
  return `<span class="abar abar-h" id="abar">${o.cook?`<button type="button" class="rp-cook" data-cookmode>${ABAR_CHEF}Börja laga</button>`:''}${canWrite&&o.name?`<button type="button" class="ab-ic rp-planb${pd?' on pl':''}" data-rpplan aria-expanded="${!!(rpPlanOp&&rpPlanOp.name===o.name)}" aria-label="${pd?'Planerad '+esc(pd.long)+'. Tryck för att flytta':'Planera in'}">${ABAR_CAL}${pd?`<span>${esc(pd.short)}</span>`:''}</button>`:''}${canWrite?`<button type="button" class="ab-ic${on?' on':''}" data-soon-dish="${nm}" data-c="${c}" aria-label="${on?'På önskelistan':'Lägg på önskelistan'}">${ABAR_LAMP}</button>`:''}</span>${o.edit?`<span class="abar abar-tr" id="abartr"><button type="button" class="ab-ic ab-more ab-pen" data-bedit aria-label="Redigera receptet">${ABAR_PEN}</button></span>`:''}`;}
function abarDraw(v,o){window.__abarTr=o.tr||null;document.body.classList.add('hd-slim');document.querySelectorAll('#abar,#abarw,#abarm,#abarf,#abartr,#rpWith,#rpPlan,#rpFoot,#rpMade').forEach(x=>x.remove());const ic=v.querySelector('#rpIc'),ov=v.querySelector('#rpHero');const t=ic||document.querySelector('#title');let H=abarHTML(o);let TR='';{const m=H.match(/<span class="abar abar-tr"[\s\S]*?<\/button><\/span>/);if(m){TR=m[0];H=H.replace(m[0],'');}}{const m=H.match(/<button type="button" class="ab-fab"[\s\S]*?<\/button>/);if(m){H=H.replace(m[0],'');v.insertAdjacentHTML('afterbegin',`<span class="abar" id="abarf">${m[0]}</span>`);}}const k=H.indexOf('<div class="abar-m"');if(t)t.insertAdjacentHTML('beforeend',k<0?H:H.slice(0,k));
  if(ic&&o.wn)ic.insertAdjacentHTML('beforeend',`<button type="button" class="ab-ic rp-with" id="rpWith" data-rvwith aria-label="Passar med"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.6"/></svg><b>${o.wn}</b></button>`);
  if(TR){if(ov)ov.insertAdjacentHTML('beforeend',TR);else{v.insertAdjacentHTML('afterbegin',TR);const rc=v.querySelector('.rv-chips');const tr=v.querySelector('#abartr');if(rc)rc.style.paddingRight='44px';else if(tr)tr.classList.add('solo');}}
  if(k>=0)(ov||v).insertAdjacentHTML(ov?'beforeend':'afterbegin',H.slice(k));
  if(o.with&&!ic)v.insertAdjacentHTML('afterbegin',`<div class="abar-w" id="abarw">${o.with}</div>`);
  if(ic)rpSync(v,o);rpExtras(v,o);}
document.addEventListener('click',e=>{const a=e.target.closest('.abar,#abarm');const open=document.querySelector('#abarm .ra2-menu:not([hidden])');
  if(!a){if(open)open.hidden=true;return;}
  const m=document.querySelector('#abarm .ra2-menu');
  if(e.target.closest('[data-ramore]')){if(m)m.hidden=!m.hidden;return;}
  if(e.target.closest('[data-cookmode]')){e.preventDefault();const rr=window.__cookR;const cc=document.querySelector('.cook[data-p]');if(rr)openCookMode(rr,cc?+cc.dataset.p:undefined);return;}
  if(e.target.closest('.ra2-menu button')&&m)m.hidden=true;
  if(e.target.closest('[data-bset]')){openTheme();return;}
  if(e.target.closest('[data-rvdel]')){if(window.__abarDel)window.__abarDel();return;}
  if(e.target.closest('[data-bedit]')){if(window.__abarEdit)window.__abarEdit();}});
// ----- kommentarer och betyg per lagad variant -----
const vOpen=new Set(),vFold=new Set();
// vilken variant en kommentar hör till: sparad variant, annars måltiden den dagen, annars namnet
function fbVk(f,g){if(f.v)return f.v;const x=f.y&&g.all.find(z=>z.y===f.y&&z.w===f.w&&z.d===f.d);if(x)return vkOf(x.t);const n=vkOf(f.t);return g.all.some(z=>vkOf(z.t)===n)?n:'';}
function fbRowHTML(f){const dt=f.y?addDays(isoMonday(f.y,f.w),f.d):f.at?new Date(f.at):null;return `<div><b>${fbMine(f.u)?(f.n?'Till nästa gång':'Du'):esc(fbNm(f.u))}:</b> ${fbLine(f)}${dt?` <small>${dt.getUTCDate()} ${MONS[dt.getUTCMonth()]}</small>`:''}</div>`;}
// variantens kommentarer visas i historiken under Omdömen, här finns bara betyget och fältet för en ny kommentar
function vFbHTML(g,e,vk,L){return `${canWrite?`<div class="rbox om-blk" style="margin-top:8px">${rateBtns(g.key,e.t,0,vk)}${kidBtns(g.key,e.t,0,vk)}</div><form data-vcf="${esc(vk)}" data-vt="${esc(e.t)}" style="display:flex;gap:6px;margin-top:8px"><input class="qeinput" maxlength="500" placeholder="Kommentar om den här varianten" aria-label="Kommentar om ${esc(e.t)}" style="flex:1;min-width:0"><button type="submit" class="btn small">Spara</button></form>`:''}`;}
function vMark(g,vk,L){const s=rateVal(g.key,vk);return [s.r?RATE[s.r][0]:'',s.kid==='yum'?'😋':'',L.some(f=>f.c)?'💬':''].filter(Boolean).join(' ');}
function oldRateHTML(g){const s=rateVal(g.key,'');if(!s.r&&!s.kid)return '';return `<div class="sumline"><span class="muted small">Tidigare betyg för hela rätten</span> ${[s.r?RATE[s.r][0]+' '+RATE[s.r][1]:'',s.kid==='yum'?'😋 Barnen gillar':''].filter(Boolean).join(' · ')}${canWrite?' <button type="button" class="gf-lnk" id="oldRate">Ta bort</button>':''}</div>`;}
// Rubriken på receptsidan: eget namn om ni valt ett, annars det gemensamma namnet för varianterna
function dishRn(k){const p='rn:'+k+'=';const z=(home.tg||[]).find(x=>x.startsWith(p));return z?z.slice(p.length):'';}
// Variant som ni fäst för att visas på kortet i Kokboken (varianten pekas ut med sitt namn)
function pinOf(k){const p='pin:'+k+'=';const z=(home.tg||[]).find(x=>x.startsWith(p));return z?z.slice(p.length):'';}
function dishHead(k,fb){const own=dishRn(k);if(own)return own;const rs=recsOf(k);if(!rs.length)return fb;
  if(rs.length>1&&rvParts(rs).p>0){const s=rvStem(rs).replace(/[\s(,–-]+$/,'').replace(/\s+(med|och|på|i|&)$/i,'');if(s)return s;}
  return String(rs[0].t||'').trim()||fb;}
function dishTitle(k,fb,sub){setHeader(dishHead(k,fb),sub);
  try{const T=new Set(home.tg||[]),rs0=recsOf(k);const ph=szPill([...new Set((rs0.length?rs0:[null]).flatMap(r=>szOf(k,r?r.t:fb,r,T)))],true);if(ph)$('#subtitle').insertAdjacentHTML('beforeend',ph);}catch(e){}
}
// Byt rubrik: eget namn på receptsidan (rubriken ligger i receptsidans topp, rpMount)
function dishRename(t,k,fb){
  t.onclick=()=>{if(t.isContentEditable)return;const old=t.textContent;t.contentEditable='plaintext-only';if(!t.isContentEditable)t.contentEditable='true';t.focus();try{const r=document.createRange();r.selectNodeContents(t);const q=getSelection();q.removeAllRanges();q.addRange(r);}catch(e){}
    const done=()=>{t.onblur=null;t.onkeydown=null;t.contentEditable='false';const n=t.textContent.replace(/\s+/g,' ').trim().slice(0,60);if(n===old){t.textContent=old;return;}
      const p='rn:'+k+'=';home.tg=(home.tg||[]).filter(z=>!z.startsWith(p));if(n)home.tg.push(p+n);saveHome('tg',true);t.textContent=dishHead(k,fb);toast(n?'Rubriken är ändrad':'Rubriken följer receptets namn igen');};
    t.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();t.blur();}if(e.key==='Escape'){t.textContent=old;t.blur();}};t.onblur=done;};}
/* ----- Receptsidans topp: bild som sidhuvud, titelkort, varianter och flikar (Recept, Omdömen, Historik) ----- */
const rpTabFor={};
function rvChipsHTML(rs,sel){return `<div class="rv-chips">${rs.map((x,i)=>`<button type="button" class="chip rschip${i===sel?' on':''}" data-rvi="${i}">${esc(rvLabel(rs,i))}</button>`).join('')}</div>`;}
function rpShell(key,P1,P2,P3){const tab=rpTabFor[key]||'r';
  const pane=(id,h,x)=>`<div class="rp-pane" data-pane="${id}"${x||''}${tab===id?'':' hidden'}>${h}</div>`;
  return `<div class="rp-hero" id="rpHero"><div id="rpMedia"></div></div><div class="rp-card"><h1 class="rp-t" id="rpT" lang="sv"></h1><div class="rp-meta" id="rpMeta" hidden></div><div class="rp-ic" id="rpIc"></div></div>
  <div class="rp-sticky"><div id="rpVar" hidden></div><div class="rp-tabs" role="tablist">${[['r','Recept'],['o','Omdömen'],['h','Historik']].map(([id,l])=>`<button type="button" class="rp-tab${id===tab?' on':''}" data-rp="${id}" role="tab">${l}</button>`).join('')}</div></div>
  ${pane('r',P1,' id="rpPaneR"')}${pane('o',P2||'<div class="card muted">Inga omdömen än.</div>')}${pane('h',P3)}`;}
function rpMount(v,key,fb){document.body.classList.add('rp');v.dataset.rpk=key;
  const t=v.querySelector('#rpT');if(t){t.textContent=dishHead(key,fb);if(canWrite&&recsOf(key).length){t.classList.add('ttl-ed');dishRename(t,key,fb);}}
  const sp=document.querySelector('#subtitle .sz-pill');window.__rpPill=sp?sp.outerHTML:'';
  v.querySelectorAll('.rp-tab').forEach(b=>b.onclick=()=>{rpTabFor[key]=b.dataset.rp;rpTabApply(v);});}
function rpTabApply(v){const key=v.dataset.rpk,tab=rpTabFor[key]||'r';
  v.querySelectorAll('.rp-tab').forEach(b=>b.classList.toggle('on',b.dataset.rp===tab));
  v.querySelectorAll('.rp-pane').forEach(p=>p.hidden=p.dataset.pane!==tab);
  const vb=v.querySelector('#rpVar');if(vb)vb.hidden=tab!=='r'||!vb.firstChild;}
// Egenskaper och rättens historik överst i fliken Historik
function rpFactsHTML(r,sub){const eg=((r&&r.egen)||[]).map(id=>(RF_EGEN.find(z=>z[0]===id)||[0,''])[1].replace(/^[^\p{L}]+/u,'')).filter(Boolean);if(!eg.length&&!sub)return '';
  return `<div class="card rp-facts">${eg.length?`<div class="rt-h">Egenskaper</div><div class="wrapchips">${eg.map(x=>`<span class="chip">${esc(x)}</span>`).join('')}</div>`:''}${sub?`<div class="muted"${eg.length?' style="margin-top:10px"':''}>${esc(sub)}</div>`:''}</div>`;}
function rtPane(g){const md=document.querySelector('#rpMedia');if(md)md.innerHTML='';$('#rtRec').innerHTML=recPaneHTML(g);}
// Bilden (eller ikonen, eller knappen Lägg till bild) flyttas från receptkortet upp till sidans topp
function rpHero(v){const hero=v.querySelector('#rpHero'),md=v.querySelector('#rpMedia');if(!hero||!md)return;
  const src=v.querySelector('#rpPaneR .rc-imgs,#rpPaneR .rc-artw,#rpPaneR .rc-addimg');if(src)md.appendChild(src);
  hero.className='rp-hero'+(md.querySelector('.rc-imgs')?'':md.querySelector('.rc-artw')?' art':' none');}
function rpSync(v,o){const r=o.tr||null;const m=v.querySelector('#rpMeta');
  if(m){const p=[r&&r.time?esc(r.time):'',r&&r.port?esc(String(r.port))+' port':'',r&&r.kok?esc(r.kok):''].filter(Boolean);m.innerHTML=p.join(' · ')+(window.__rpPill||'');m.hidden=!m.innerHTML;}
  const vb=v.querySelector('#rpVar');if(vb){const rs=o.rs||[];vb.innerHTML=rs.length>1?rvChipsHTML(rs,o.sel||0):'';rpTabApply(v);}
  rpHero(v);}
function renderRecOnly(v,r){const key=r.k;const rsAll=recsOf(key);if(rsAll.length>1)r=rsAll[Math.min(rvSel[key]||0,rsAll.length-1)]||r;dishTitle(key,r.t,[mealsOf(r).filter(m=>m!=='middag').map(rfMealName).join(' och '),rvsOf(r).map(c=>CATS[c]).join(' och '),r.kok].filter(Boolean).join(' · '));
  let h='';
  h+=rsAll.length>1||(canWrite&&rsAll.length)?recCardHTML({key,t:r.t,c:r.rv||'',all:[]}):recBody(r,canWrite,undefined,{act:1,c:r.rv||'',gk:key});
  if(canWrite&&!recsOf(key).some(recOwnText))h+=`<div class="rt-none"><span>Finns receptet redan?</span><button type="button" id="rtLink">Koppla till recept</button></div>`;
  if(canWrite&&recsOf(key).some(recOwnText))h+=`<div class="rt-none"><span>Finns en annan variant som eget kort?</span><button type="button" id="rtMerge">Slå ihop med annat recept</button></div>`;
  const P2=`<div class="card"><div class="rt-h">Betyg</div><div class="rbox om-blk">${rateBtns(key,r.t)}${kidBtns(key,r.t)}</div></div>`;
  v.innerHTML=rpShell(key,h,P2,rpFactsHTML(r,'')+compStatsHTML('k:'+key,key));rpMount(v,key,r.t);
  const doEdit=()=>openRecipeForm({src:r,kind:'rec',mount:v,g:{key,t:r.t,c:r.rv||'',all:[]},newVar:rpNewVar(v,key),after:()=>{const r2=home.rec.find(x=>x.k===key)||r;if(slug(r2.k)===route.slug)renderRatt(v);else go('recept');}});window.__abarEdit=doEdit;window.__abarDel=()=>rfDelSheet(r,()=>goReplace('recept'));
  abarDraw(v,{rs:rsAll,sel:rsAll.length>1?Math.min(rvSel[key]||0,rsAll.length-1):0,nv:canWrite&&rsAll.length>0,tr:r,name:r.t,c:r.rv||'',cook:!!(r.ing||r.steps),edit:canWrite,done:canWrite,del:canWrite&&home.rec.includes(r),variants:canWrite&&recOwnText(r),merge:canWrite&&recOwnText(r)});
  {const mg=v.querySelector('[data-rvmerge]');if(mg)mg.onclick=()=>recMergeSheet(key,r.t);}
  v.querySelectorAll('[data-rvi]').forEach(b=>b.onclick=()=>{rvSel[key]=+b.dataset.rvi;keepScroll(()=>renderRecOnly(v,r));});
  const re=$('#recEdit');if(re)re.onclick=doEdit;
  const rl=v.querySelector('#rtLink');if(rl)rl.onclick=()=>recLinkSheet(key,r.t);
  const rm=v.querySelector('#rtMerge');if(rm)rm.onclick=()=>recMergeSheet(key,r.t);}
// sista utvägen: recept eller betyg som matchar länken via namnet
function findDishBySlug(sl){
  const hit=t=>t&&(slug(String(t))===sl||slug(famOf(String(t)).key)===sl);
  const rec=home.rec.find(r=>hit(r.t));if(rec)return rec;
  const rt=home.rate.find(r=>slug(r.k)===sl||hit(r.t));
  return rt?{k:rt.k,t:rt.t,tags:[],link:'',note:'',own:true}:null;}
function renderRatt(v){
  try{const k0=famIndex.get(route.slug)||(home.rec.find(x=>slug(x.k)===route.slug)||{}).k;rkOpenMark(k0);}catch(e){}
  const all=allMeals();const groups=groupDishes(all.filter(x=>x.s!=='l'&&x.s!=='f'));
  const key=famIndex.get(route.slug);const g=groups.find(x=>x.key===key)||(home.rec.some(x=>slug(x.k)===route.slug)?undefined:groupDishes(all).find(x=>x.key===key));
  if(!g){const rr0=home.rec.find(x=>slug(x.k)===route.slug);if(rr0){renderRecOnly(v,rr0);return;}}
  if(!g){const hd=holDishBySlug(route.slug);if(hd){const r={k:hd.key,t:hd.t,tags:[],link:'',note:'',own:true};home.rec.push(r);saveHome('rec');renderRecOnly(v,r);return;}}
  if(!g){const r=findDishBySlug(route.slug);if(r){renderRecOnly(v,r);return;}}
  if(!g){setHeader('Rätten hittades inte','');v.innerHTML=`<div class="card">Den här rätten finns inte längre.</div>`;return;}

  const list=[...g.all].sort((a,b)=>(b.y*1000+b.w*10+b.d)-(a.y*1000+a.w*10+a.d));
  const l=lastDone(g);const age=l?weekAge(l):0;
  const ago=!l?'':age<=0?'den här veckan':age===1?'förra veckan':age<52?`${age} veckor sedan`:`${Math.floor(age/52)} år sedan`;
  let sub='';{const kid=kidOf(g.key)==='yum'||kidLiked(g.key);sub=[`${g.n} ${g.n===1?'gång':'gånger'}`,ago?'senast '+ago:'',kid?'barnen gillar':''].filter(Boolean).join(' · ');dishTitle(g.key,g.t,sub);}
  const wd=[0,0,0,0,0,0,0];for(const x of g.all)wd[x.d]++;const topD=wd.indexOf(Math.max(...wd));
  const sc={},sa={};for(const x of g.all){const s=x.t.toLowerCase();const seen=new Set();
    for(const t of [...(x.tb||[]),...(x.gr||[])])seen.add(t);for(const [n,rx] of SIDE_RX)if(rx.test(s))seen.add(n);for(const t of seen)sc[t]=(sc[t]||0)+1;
    const ss=new Set(x.sa||[]);for(const [n,rx] of SAUCE_RX)if(rx.test(s))ss.add(n);for(const t of ss)sa[t]=(sa[t]||0)+1;}
  const accs=new Map();for(const x of g.all)for(const t of [...(x.tb||[]),...(x.sa||[]),...(x.gr||[])]){const rc=accRec(t);if(rc){const e=accs.get(rc.k)||{rc,n:0};e.n++;accs.set(rc.k,e);}}
  const top=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([n,c])=>`${esc(lc1(n))} <span class="muted">(${c})</span>`).join(', ');
  const py={};for(const x of g.all)py[x.y]=(py[x.y]||0)+1;const ys=Object.keys(py).map(Number);const y0=Math.min(...ys);const mx=Math.max(...Object.values(py));
  let h='';
  const rr=recOf(g.key),hasRec=!!(rr&&recHas(rr));const curTab=rtTabFor[g.key]||(hasRec?'r':'h');
  if(hasRec)h+=recCardHTML(g);
  if(canWrite&&!recsOf(g.key).some(recOwnText))h+=`<div class="rt-none"><span>${hasRec?'Inget eget recept än':'Inget recept än'}</span><button type="button" id="rtImp">Klistra in</button><i>·</i><button type="button" id="rtOwn">Skriv eget</button><i>·</i><button type="button" id="rtLink">Koppla till recept</button></div>`;
  if(canWrite&&recsOf(g.key).some(recOwnText))h+=`<div class="rt-none"><span>Finns en annan variant som eget kort?</span><button type="button" id="rtMerge">Slå ihop med annat recept</button></div>`;
  const P1=h;h='';
  const fbV=new Map();for(const f of fbOf(g.key)){const k=fbVk(f,g);if(!fbV.has(k))fbV.set(k,[]);fbV.get(k).push(f);}
  h+=omCardHTML(g);
  h+=fbPhotosHTML(g.key);
  const P2=h;h='';
  {const yrs=[];for(let y=NOW.y-4;y<=NOW.y;y++)yrs.push(y);const mx5=Math.max(1,...yrs.map(y=>py[y]||0));
  h+=`<div class="card rt-stat"><div class="rt-h">Så ofta lagas den</div><div class="rt-3"><div><b>${g.n}</b><small>gånger totalt</small></div><div><b>${DAYN[topD].toLowerCase()}</b><small>vanligast</small></div><div><b>${l?'v. '+l.w:'–'}</b><small>senast${l&&l.y!==NOW.y?' '+l.y:''}</small></div></div>`;
  if(Object.keys(sc).length)h+=`<div class="sumline"><span class="muted small">Oftast med</span> ${top(sc)}</div>`;
  if(accs.size)h+=`<div class="sumline"><span class="muted small">Tillbehör med recept</span> ${[...accs.values()].sort((a,b)=>b.n-a.n).slice(0,6).map(e=>`<button type="button" class="accl" data-ar="${esc(accRoute(e.rc))}">${esc(e.rc.t)}<i class="ml-l"></i></button>`).join(' ')}</div>`;
  h+=`<div class="rt-bars">${yrs.map(y=>{const c=py[y]||0;return `<div class="rt-b${y===NOW.y?' now':''}"><span class="n">${c||''}</span><span class="b" style="height:${c?Math.max(6,Math.round(c/mx5*70)):2}px"></span><span class="y">${y}</span></div>`;}).join('')}</div><div class="rt-bl">Gånger per år · de fem senaste åren</div></div>`;}
  const vm=new Map();
  for(const x of g.all){const k=x.t.toLowerCase().replace(/\s+/g,' ').trim();let e=vm.get(k);if(!e)vm.set(k,e={t:x.t,c:x.c,list:[]});e.list.push(x);}
  const vs=[...vm.values()].map(e=>{e.list.sort((a,b)=>(b.y*100+b.w)-(a.y*100+a.w)||b.d-a.d);return e;}).sort((a,b)=>b.list.length-a.list.length||(b.list[0].y*100+b.list[0].w)-(a.list[0].y*100+a.list[0].w));
  const vsAll=vs,vsVis=vs.filter(e=>!hidHas(e.t)),vsHid=vs.filter(e=>hidHas(e.t));
  if(vsAll.length){h+=`<details class="rt-fold" id="vFold"${vTidy||vFold.has(g.key)?' open':''}><summary>Varianter, betyg och kommentarer · ${vsVis.length}<i>▾</i></summary><div class="rt-fb">${oldRateHTML(g)}${canWrite&&vsAll.length>1?`<div style="text-align:right;margin-bottom:6px"><button type="button" class="gf-lnk" id="vTidy">${vTidy?'Klar':'Städa varianter'}</button></div>`:''}`;
    if(vTidy){h+=`<p class="hint" style="margin:2px 2px 8px">Kryssa bort varianter du inte vill se. De försvinner här och ur förslagen, men finns kvar i arkivet.</p><div class="card vt-list">${vsVis.map(e=>`<div class="vt-row"><span class="t">${esc(e.t)}</span><span class="vn">${e.list.length}×</span><button type="button" class="vt-x" data-vhide="${esc(hidNorm(e.t))}" aria-label="Dölj ${esc(e.t)}">✕</button></div>`).join('')||'<div class="muted small" style="padding:8px 0">Inga kvar.</div>'}</div>`;
      if(vsHid.length)h+=`<details class="card fold"><summary><b>Dolda varianter</b> <span class="muted small">${vsHid.length}</span></summary><div class="wrapchips" style="margin-top:8px">${vsHid.map(e=>`<button type="button" class="chip" data-vshow="${esc(hidNorm(e.t))}">↶ ${esc(e.t)}</button>`).join('')}</div></details>`;}
    else if(vsVis.length){h+=`<div class="vgrid">`;
    const vcard=e=>{const vk=vkOf(e.t),L=fbV.get(vk)||[],id=g.key+'|'+vk;return `<details class="vcard" data-vc="${esc(vk)}"${vOpen.has(id)?' open':''}><summary><span class="t">${esc(e.t)}</span><span class="vn">${vMark(g,vk,L)} ${e.list.length}×</span></summary><div class="wchips">${e.list.map(x=>`<button class="wchip" data-go="v-${x.y}-${x.w}" data-hd="${x.d}">${DAYS3[x.d].toLowerCase()} v. ${x.w} · ${x.y}</button>`).join('')}</div><div class="vc-act">${canWrite?`<button class="btn small" data-plan-dish="${esc(e.t)}" data-c="${e.c}">+ Planera in den här</button>`:''}${wishBtn(e.t,e.c,'btn small')}</div>${vFbHTML(g,e,vk,L)}</details>`;};
    h+=vsVis.slice(0,6).map(vcard).join('');if(vsVis.length>6)h+=`<details class="morevars"><summary class="btn small">Visa alla ${vsVis.length} varianter</summary><div class="vgrid" style="margin-top:8px">${vsVis.slice(6).map(vcard).join('')}</div><button class="btn small morefewer" type="button" style="margin-top:8px">Visa färre</button></details>`;
    h+=`</div>`;}h+=`</div></details>`;}
  h+=`<details class="rt-fold alldates"><summary>Alla datum · ${list.length}<i>▾</i></summary><div class="dlist">${list.map(x=>{const dt=addDays(isoMonday(x.y,x.w),x.d);return `<button class="drow" data-go="v-${x.y}-${x.w}" data-hd="${x.d}"><span class="dd">${DAYS3[x.d].toLowerCase()} ${dt.getUTCDate()} ${MONS[dt.getUTCMonth()]} ${x.y}</span><span class="dt">${esc(x.t)}${holTag(x)}</span></button>`;}).join('')}</div></details>`;
  v.innerHTML=rpShell(g.key,P1,P2,rpFactsHTML(recOf(g.key),kidOf(g.key)==='yum'||kidLiked(g.key)?'Barnen gillar den':'')+h);rpMount(v,g.key,g.t);
  {const fd=v.querySelector('#vFold');if(fd)fd.addEventListener('toggle',()=>{fd.open?vFold.add(g.key):vFold.delete(g.key);});}
  v.querySelectorAll('[data-vc]').forEach(d=>d.addEventListener('toggle',()=>{const id=g.key+'|'+d.dataset.vc;d.open?vOpen.add(id):vOpen.delete(id);}));
  v.querySelectorAll('[data-vcf]').forEach(f=>f.onsubmit=e=>{e.preventDefault();const c=f.querySelector('input').value.trim();if(!c)return;(home.fb=home.fb||[]).push({id:uid(),u:meId||'me',y:0,w:0,d:0,t:f.dataset.vt.slice(0,100),k:g.key,r:0,c:c.slice(0,500),v:f.dataset.vcf,at:new Date().toISOString()});saveHome('fb',true);toast('Kommentaren är sparad');keepScroll(()=>renderRatt(v));});
  {const ob=v.querySelector('#oldRate');if(ob)ob.onclick=()=>{rateWrite(g.key,g.t,'',{r:'',kid:''});keepScroll(()=>renderRatt(v));};}
  v.querySelectorAll('.rt-tab').forEach(b=>b.onclick=()=>{v.querySelectorAll('.rt-tab').forEach(x=>x.classList.toggle('on',x===b));v.querySelectorAll('.rt-pane').forEach(p=>p.hidden=p.dataset.pane!==b.dataset.rt);rtTabFor[g.key]=b.dataset.rt;});
  {const rl=v.querySelector('#rtLink');if(rl)rl.onclick=()=>recLinkSheet(g.key,g.t);}
  v.querySelectorAll('#rtMerge,[data-rvmerge]').forEach(b=>b.onclick=()=>recMergeSheet(g.key,g.t));
  v.querySelectorAll('[data-ar]').forEach(b=>b.onclick=()=>go(b.dataset.ar));
  const ri=v.querySelector('#rtImp'),ro=v.querySelector('#rtOwn');const openF=imp=>{openRecipeForm({src:recOf(g.key)||null,kind:'rec',title:g.t,mount:imp?null:v,after:()=>renderRatt(v)});if(imp)setTimeout(()=>{const x=document.querySelector('[data-rfimp]');if(x)x.click();},120);};
  if(ri)ri.onclick=()=>openRecipeAdd({title:g.t,forceKey:g.key,after:()=>renderRatt(v)});if(ro)ro.onclick=()=>openF(false);
  const vt=v.querySelector('#vTidy');if(vt)vt.onclick=()=>{vTidy=!vTidy;keepScroll(()=>renderRatt(v));};
  v.querySelectorAll('[data-vhide]').forEach(b=>b.onclick=()=>{const k=b.dataset.vhide;home.hid.push({t:k});saveHome('hid');toastUndo('Variant dold',()=>{home.hid=home.hid.filter(x=>x.t!==k);saveHome('hid');keepScroll(()=>renderRatt(v));});keepScroll(()=>renderRatt(v));});
  v.querySelectorAll('[data-vshow]').forEach(b=>b.onclick=()=>{const k=b.dataset.vshow;home.hid=home.hid.filter(x=>x.t!==k);saveHome('hid');keepScroll(()=>renderRatt(v));});
  v.querySelectorAll('.morefewer').forEach(b=>b.onclick=()=>{const d=b.closest('details');d.open=false;d.scrollIntoView({block:'center'});});
  const editCur=()=>{const rs=recsOf(g.key);openRecipeForm({src:rs[rvSel[g.key]||0]||null,kind:'rec',title:g.t,mount:v,g,newVar:rpNewVar(v,g.key),after:()=>renderRatt(v)});};
  const drawBar=()=>{const rs=recsOf(g.key),cp=compOf(g),sg=canWrite?compSug(g):[];const sel=rvSel[g.key]||0;const own=sel<rs.length||!rs.length;const cur=sel<rs.length?rs[sel]:(cp[sel-rs.length]||{}).rec;window.__abarEdit=editCur;window.__abarDel=()=>rfDelSheet(rs[sel],()=>render0());
    abarDraw(v,{tr:sel<rs.length?rs[sel]:null,name:(rs.length>1&&sel<rs.length)?rvName(rs,sel):((rs[0]&&rs[0].t)||g.t),pw:cp.map(c=>({t:c.t,k:mealsOf(c.rec).includes('sos')||/sås|bea\b|dressing|dipp|majonn|remoulad|raita|tzatziki/i.test(c.t)?'sa':'tb'})),wn:sel<rs.length?cp.length+sg.length:0,rs,sel,nv:canWrite&&rs.length>0,ca:canWrite&&rs.length>0,c:g.c||'',cook:!!(cur&&(cur.ing||cur.steps)),edit:canWrite&&own,done:canWrite,variants:canWrite&&own,merge:canWrite&&recsOf(g.key).some(recOwnText),del:canWrite&&sel<rs.length&&own,multi:rs.length>1&&own,pin:rs.length>1&&sel<rs.length&&pinOf(g.key)===rs[sel].t});};
  const setSel=n=>{rvSel[g.key]=n;rtPane(g);bindRec();};
  const withSheet=()=>{const cp=compOf(g),sg=canWrite?compSug(g):[];if(!cp.length&&!sg.length)return;
    const bg=sheet(`<h2>Passar med</h2><div class="rpw-l">${cp.map(c=>`<div class="rpw-r"><button type="button" class="rpw-go" data-cgo="${slug(c.rec.k)}"><b>${esc(c.t)}</b><span>›</span></button>${canWrite?`<button type="button" class="rpw-x" data-cx="${esc(c.id)}" aria-label="Ta bort kopplingen till ${esc(c.t)}">×</button>`:''}</div>`).join('')}</div>${sg.length?`<div class="fl">Förslag</div><p class="hint" style="margin:0 0 6px">Gissat från vad som serverats med rätten. Behåll dem som stämmer.</p><div class="rpw-l">${sg.map(c=>`<div class="rpw-r rpw-s"><button type="button" class="rpw-go" data-cgo="${slug(c.rec.k)}"><b>${esc(c.t)}</b><span>›</span></button><button type="button" class="rpw-keep" data-ckeep="${esc(c.id)}">Behåll</button><button type="button" class="rpw-x" data-cno="${esc(c.id)}" aria-label="Visa inte ${esc(c.t)} som förslag">×</button></div>`).join('')}</div>`:''}${canWrite?'<button type="button" class="btn rpw-add" data-cadd>+ Koppla ett annat recept</button>':''}`,'Passar med');
    bg.querySelectorAll('[data-cgo]').forEach(x=>x.onclick=()=>{bg.remove();go(x.dataset.cgo);});
    bg.querySelectorAll('[data-cx]').forEach(x=>x.onclick=()=>{const id=x.dataset.cx;const rs0=recsOf(g.key);for(const r of rs0)r.with=(r.with||[]).filter(z=>z!==id);if(rs0[0])rs0[0].wo=[...new Set([...(rs0[0].wo||[]),id])];saveHome('rec');rvSel[g.key]=0;bg.remove();rtPane(g);bindRec();toast('Kopplingen är borttagen');});
    const after=m=>{saveHome('rec');rvSel[g.key]=0;bg.remove();rtPane(g);bindRec();drawBar();toast(m);};
    bg.querySelectorAll('[data-ckeep]').forEach(x=>x.onclick=()=>{const id=x.dataset.ckeep,r0=recsOf(g.key)[0];if(!r0)return;r0.with=[...new Set([...(r0.with||[]),id])];r0.wo=(r0.wo||[]).filter(z=>z!==id);after('Kopplingen är sparad');});
    bg.querySelectorAll('[data-cno]').forEach(x=>x.onclick=()=>{const id=x.dataset.cno,r0=recsOf(g.key)[0];if(!r0)return;r0.wo=[...new Set([...(r0.wo||[]),id])];after('Visas inte som förslag');});
    const ad=bg.querySelector('[data-cadd]');if(ad)ad.onclick=()=>{bg.remove();compPick(g,()=>{rtPane(g);bindRec();});};};
  const bindRec=()=>{drawBar();
    v.querySelectorAll('[data-rvwith]').forEach(b=>b.onclick=withSheet);v.querySelectorAll('[data-compadd]').forEach(b=>b.onclick=()=>compPick(g,()=>{rtPane(g);bindRec();}));const re=$('#recEdit');if(re)re.onclick=editCur;
    v.querySelectorAll('[data-rvi]').forEach(b=>b.onclick=()=>{rvSel[g.key]=+b.dataset.rvi;rtPane(g);bindRec();});
    v.querySelectorAll('[data-compgo]').forEach(b=>b.onclick=()=>go(b.dataset.compgo));
    v.querySelectorAll('[data-compx]').forEach(b=>b.onclick=()=>{const id=b.dataset.compx;{const rs0=recsOf(g.key);for(const r of rs0)r.with=(r.with||[]).filter(z=>z!==id);if(rs0[0])rs0[0].wo=[...new Set([...(rs0[0].wo||[]),id])];}saveHome('rec');rvSel[g.key]=0;rtPane(g);bindRec();toast('Kopplingen är borttagen');});
    {const ca=v.querySelector('#compAdd');if(ca)ca.onclick=()=>compPick(g,()=>{rtPane(g);bindRec();});}
    const pn=v.querySelector('[data-rvpin]');if(pn)pn.onclick=()=>{const rs=recsOf(g.key),r=rs[rvSel[g.key]||0];if(!r)return;const on=pinOf(g.key)===r.t;home.tg=(home.tg||[]).filter(x=>!x.startsWith('pin:'+g.key+'='));if(!on)home.tg.push('pin:'+g.key+'='+r.t);saveHome('tg');rkVer++;toast(on?'Kokboken väljer variant själv igen':'”'+r.t+'” visas i Kokboken');drawBar();};
    const mu=v.querySelector('[data-rvmulti]');if(mu)mu.onclick=()=>{const rs=recsOf(g.key);const bg=sheet(`<h2>Laga flera tillsammans</h2><p class="hint" style="margin-top:0">Välj vilka recept som ska med. De visas i samma matlagningsläge.</p>${rs.map((x,i)=>`<label class="rk-chk" style="display:flex;margin:6px 0"><input type="checkbox" data-mk="${i}" checked><span>${esc(x.t)}</span></label>`).join('')}<div class="tagbtns"><button class="btn" data-close>Avbryt</button><button class="btn primary" id="mkGo">🍳 Starta</button></div>`,'Laga flera');
      bg.querySelector('#mkGo').onclick=()=>{const pick=[...bg.querySelectorAll('[data-mk]')].filter(c=>c.checked).map(c=>rs[+c.dataset.mk]);if(!pick.length)return;bg.remove();openCookMode({t:pick.map(x=>x.t).join(' + '),port:pick[0].port,ing:pick.map(x=>'# '+x.t+'\n'+(x.ing||'')).join('\n'),steps:pick.map(x=>'# '+x.t+'\n'+(x.steps||'')).join('\n'),temp:pick.map(x=>x.temp?x.t+': '+x.temp:'').filter(Boolean).join(' · '),note:pick.map(x=>x.note?x.t+': '+x.note:'').filter(Boolean).join('\n')});};};
    const nv=v.querySelector('[data-rvnew]:not(.vr-add)');if(nv)nv.onclick=()=>openRecipeForm({src:null,kind:'rec',title:g.t+' – ',forceKey:g.key,mount:v,after:()=>{rvSel[g.key]=recsOf(g.key).length-1;renderRatt(v);}});};
  bindRec();
  {const nRs=()=>recsOf(g.key).length;onSwipe(v.querySelector('#rpPaneR'),()=>{const q=rvSel[g.key]||0;if(nRs()>1&&q<nRs()-1)setSel(q+1);},()=>{const q=rvSel[g.key]||0;if(nRs()>1&&q>0)setSel(q-1);},'.rc-gal,.rv-chips,input,textarea,.cv-stp');}
}
const CAT_ICON={k:'🐔',n:'🐄',fl:'🐷',f:'🐟',v:'🥕','ö':'🍽️','':'🥘'};
const FLAG=(inner)=>`<svg class="flag" viewBox="0 0 30 20" aria-hidden="true"><defs><clipPath id="fr"><rect width="30" height="20" rx="3"/></clipPath></defs><g clip-path="url(#fr)">${inner}</g><rect width="30" height="20" rx="3" fill="none" stroke="rgba(0,0,0,.12)"/></svg>`;
const KOK_ICON={
 sve:FLAG('<rect width="30" height="20" fill="#006aa7"/><rect x="9" width="4" height="20" fill="#fecc00"/><rect y="8" width="30" height="4" fill="#fecc00"/>'),
 eng:FLAG('<rect width="30" height="20" fill="#012169"/><path d="M0 0L30 20M30 0L0 20" stroke="#fff" stroke-width="4"/><path d="M0 0L30 20M30 0L0 20" stroke="#c8102e" stroke-width="1.6"/><path d="M15 0V20M0 10H30" stroke="#fff" stroke-width="6"/><path d="M15 0V20M0 10H30" stroke="#c8102e" stroke-width="3.4"/>'),
 usa:FLAG('<rect width="30" height="20" fill="#fff"/>'+[0,2,4,6,8,10,12].map(i=>`<rect y="${i*20/13*2/2*1}" width="30" height="1.54" fill="#b22234" transform="translate(0 ${i*1.54})"/>`).join('')+'<rect width="13" height="10.8" fill="#3c3b6e"/>'+[[2,2],[5,2],[8,2],[11,2],[3.5,4.5],[6.5,4.5],[9.5,4.5],[2,7],[5,7],[8,7],[11,7],[3.5,9.3],[6.5,9.3],[9.5,9.3]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r=".55" fill="#fff"/>`).join('')),
 fra:FLAG('<rect width="10" height="20" fill="#0055a4"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#ef4135"/>'),
 ita:FLAG('<rect width="10" height="20" fill="#009246"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#ce2b37"/>'),
 indiskt:FLAG('<rect width="30" height="6.7" fill="#ff9933"/><rect y="6.7" width="30" height="6.6" fill="#fff"/><rect y="13.3" width="30" height="6.7" fill="#138808"/><circle cx="15" cy="10" r="2.4" fill="none" stroke="#000080" stroke-width=".8"/>'),
 thai:FLAG('<rect width="30" height="20" fill="#a51931"/><rect y="3.33" width="30" height="13.33" fill="#f4f5f8"/><rect y="6.67" width="30" height="6.67" fill="#2d2a4a"/>'),
 japkor:FLAG('<rect width="30" height="20" fill="#fff"/><circle cx="15" cy="10" r="5.4" fill="#bc002d"/>'),
 kina:'🥡',mex:'🌮',
 medel:`<svg class="flag" viewBox="0 0 30 20" aria-hidden="true"><path d="M4 16 C 10 10, 18 6, 27 4" stroke="#6b7d3a" stroke-width="1.6" fill="none" stroke-linecap="round"/><ellipse cx="11" cy="9" rx="4" ry="1.8" fill="#8aa04a" transform="rotate(-35 11 9)"/><ellipse cx="20" cy="4.5" rx="4" ry="1.8" fill="#8aa04a" transform="rotate(-15 20 4.5)"/><ellipse cx="13" cy="14.5" rx="3" ry="3.8" fill="#556b2f"/><ellipse cx="22" cy="10" rx="3" ry="3.8" fill="#6f8f3a"/></svg>`,
 snabb:'🍔',rest:'🍷',hos:'🏡'};

const ING_ICON={'Kyckling':'🍗','Köttfärs':'🥩','Köttbullar':'🍡','Biff & stek':'🥩','Bacon':'🥓','Korv':'🌭','Skinka & kassler':'🐖','Fläskfilé & karré':'🐷','Pulled pork':'🥪','Lamm':'🐑','Lax':'🍣','Torsk':'🐟','Tonfisk':'🐠','Räkor':'🍤','Fisk (övrig)':'🎣','Quorn':'🌱','Halloumi':'🧀','Fetaost':'🧀','Linser':'🥣','Bönor':'🥫','Kikärtor':'🧆','Ägg':'🥚','Spenat':'🥬','Broccoli':'🥦','Blomkål':'🥦','Zucchini':'🥒','Paprika':'🌶️','Svamp':'🍄','Morötter':'🥕','Sötpotatis':'🍠','Pumpa':'🎃','Potatis':'🥔','Ris':'🍚','Pasta':'🍝','Nudlar':'🍜','Tacos & wraps':'🌮','Pizza':'🍕','Soppa':'🍲','Gryta':'🥘','Curry':'🍛','Gratäng':'🥧','Wok':'🥢','Sallad':'🥗','Hamburgare':'🍔','Kokosmjölk':'🥥','Naan':'🍞','Äta ute & hämtmat':'🍽️'};
const SEASON_ICONS={jul:['🎄','⭐','🎁','🕯️','❄️','🎅'],vinter:['❄️','⛄','🧣','☕','🕯️','🧤'],var:['🌷','🌸','🌼','🐝','🌱','🦋'],pask:['🐣','🥚','🌷','🐰','🐥','🌼'],sommar:['☀️','🌼','🍓','🌊','🍉','⛵'],host:['🍂','🍁','🎃','🍄','🍎','🌰']};

AFTER_VIEW.push(()=>{try{const ed=!!document.querySelector('#view .rp-ehero');document.body.classList.toggle('rp',ed||!!document.querySelector('#view #rpHero'));document.body.classList.toggle('rp-edit',ed);}catch(e){}});
// Tillbaka syns alltid på receptsidan; utan historik går den till Kokboken
{const _ub=updateBack;updateBack=function(){const r=_ub.apply(this,arguments);try{if(document.body.classList.contains('rp')&&!editing){const b=$('#backBtn');if(b)b.hidden=false;}}catch(e){}return r;};}
{const _bk=back;back=function(){if(document.body.classList.contains('rp')&&!editing&&!navStack.length){goReplace('recept');return;}return _bk.apply(this,arguments);};}
// Scrollar man förbi bilden får knapparna uppe en egen bakgrund så att de inte hamnar över texten
window.addEventListener('scroll',()=>{if(document.body.classList.contains('rp'))document.body.classList.toggle('rp-scr',window.scrollY>150);else document.body.classList.remove('rp-scr');},{passive:true});

// Standardbild (tom tallrik) där ingen bild eller ikon finns
setTimeout(()=>{try{const i=DISH_ART.findIndex(x=>x[0]==='Ingen bild');if(i<0)return;const st=document.createElement('style');st.textContent=`.dph-${i}{background:center/cover url("bilder/standard.jpg")!important}`;document.head.appendChild(st);}catch(e){}},0);

// ----- Planera in direkt på receptsidan, med samma dagrad som i Önska middag -----
let rpPlanOp=null;// {name, wk: 0 den här veckan / 1 nästa, pd: vald upptagen dag}
// Första gången rätten står i matsedeln de närmaste två veckorna
function rpPlannedAt(name){const key=famOf(name).key;for(let i=0;i<14;i++){const dt=new Date(today);dt.setDate(today.getDate()+i);const {y,w}=isoWeek(dt),d=(dt.getDay()+6)%7,W=getWeek(y,w);
  const row=W&&W.m.find(x=>x[0]===d&&x[1]==='m'&&famOf(String(x[2]||'')).key===key);
  if(row)return {y,w,d,i,row,long:i?DAYN[d].toLowerCase()+' '+dt.getDate()+' '+MONS[dt.getMonth()]:'idag',short:i?cap1(PL_DS[d])+' '+dt.getDate():'Idag'};}return null;}
function rpPlanHTML(){const o=window.__rpPlanO;if(!rpPlanOp||!o)return '';const from=rpPlannedAt(o.name),key=famOf(o.name).key,days=onOpDays(rpPlanOp.wk);
  const here=D=>!!from&&from.y===D.y&&from.w===D.w&&from.d===D.d;
  let h=`<div class="rp-plh"><b>${from?'Flytta':'Planera in'}</b><button type="button" class="rp-plx" data-rpplx aria-label="Stäng">×</button></div>
  <div class="on-wk"><button type="button" data-rpwk="0"${rpPlanOp.wk?'':' disabled'}>‹ Förra</button><b>${rpPlanOp.wk?'Nästa vecka':'Den här veckan'}</b><button type="button" data-rpwk="1"${rpPlanOp.wk?' disabled':''}>Nästa ›</button></div>
  <div class="pl-days">${days.map(D=>`<button type="button" data-rppday="${D.i}" class="${D.i===rpPlanOp.pd?'on':''}${D.mains.length?' has':''}" aria-pressed="${D.i===rpPlanOp.pd}" aria-label="${esc(D.long+(D.mains.length?', '+D.mains.join(' / '):''))}"${here(D)?' disabled':''}><small>${D.i?PL_DS[D.d]:'idag'}</small><b>${D.n}</b><i></i></button>`).join('')}</div>`;
  const D=rpPlanOp.pd!=null&&days.find(z=>z.i===rpPlanOp.pd);
  if(D){const other=D.mains.filter(m=>famOf(m).key!==key);h+=`<div class="pl-taken">${esc(cap1(D.long))} har redan <b>${esc(other.join(' / '))}</b>.</div><div class="on-opm"><button type="button" class="p" data-rpopm="replace">Byt ut</button><button type="button" data-rpopm="add">Lägg till som andra rätt</button></div>`;}
  if(from)h+='<button type="button" class="on-oprm" data-rpprm>Ta bort från matsedeln</button>';
  return h;}
function rpPlanPaint(){const ic=document.querySelector('#rpIc');let p=document.querySelector('#rpPlan');
  if(!rpPlanOp){if(p)p.remove();}else{if(!p&&ic){ic.insertAdjacentHTML('afterend','<div class="rp-plan" id="rpPlan"></div>');p=document.querySelector('#rpPlan');}if(p)p.innerHTML=rpPlanHTML();}
  const b=document.querySelector('[data-rpplan]');if(b)b.setAttribute('aria-expanded',String(!!rpPlanOp));}
// Det som hör till knapparna men ligger på andra ställen på sidan: dagraden, Lagade idag i Historik och pillren längst ner i Recept
function rpExtras(v,o){window.__rpPlanO=canWrite&&o.name?{name:o.name,c:o.c||'',pw:o.pw||[]}:null;
  if(rpPlanOp&&(!window.__rpPlanO||rpPlanOp.name!==o.name))rpPlanOp=null;
  if(rpPlanOp)rpPlanPaint();
  const ph=v.querySelector('.rp-pane[data-pane="h"]');if(ph&&o.done&&o.name)ph.insertAdjacentHTML('afterbegin',`<button type="button" class="rp-made" id="rpMade" data-recdone="${esc(o.name)}">+ Vi lagade den idag</button>`);
  const ft=[o.multi?'<button type="button" data-rvmulti>Laga flera tillsammans</button>':'',o.multi&&canWrite?`<button type="button" data-rvpin>${o.pin?'Visa inte längre i Kokboken':'Visa den här i Kokboken'}</button>`:''].filter(Boolean);
  const pr=v.querySelector('#rpPaneR');if(pr&&ft.length)pr.insertAdjacentHTML('beforeend',`<div class="rp-foot" id="rpFoot">${ft.join('')}</div>`);}
async function rpPlace(o,D,mode){const f=rpPlannedAt(o.name);
  try{const undo=await onPlace(o.name,o.c,D.y,D.w,D.d,mode,f?{y:f.y,w:f.w,d:f.d,row:f.row}:null);rpPlanOp=null;
    toastUndo(o.name+(f?' flyttad till ':' lagd på ')+D.long,async()=>{try{await undo();}catch(er){toast(errMsg(er),4000);}keepScroll(render);});keepScroll(render);
    if(!f&&o.pw&&o.pw.length)askWith(D.y,D.w,D.d,o.name,o.pw);}catch(er){toast(errMsg(er),4000);}}
document.addEventListener('click',e=>{const t=e.target;if(!t.closest)return;const o=window.__rpPlanO;let b;
  if(t.closest('[data-rpplan]')){e.preventDefault();if(!o||!canWrite)return;if(rpPlanOp)rpPlanOp=null;else{const f=rpPlannedAt(o.name);rpPlanOp={name:o.name,wk:f&&f.i>6?1:0,pd:null};}rpPlanPaint();return;}
  if(!rpPlanOp||!o)return;
  if(t.closest('[data-rpplx]')){rpPlanOp=null;rpPlanPaint();return;}
  if(b=t.closest('[data-rpwk]')){rpPlanOp.wk=+b.dataset.rpwk;rpPlanOp.pd=null;rpPlanPaint();return;}
  if(b=t.closest('[data-rppday]')){const D=onOpDays(rpPlanOp.wk).find(z=>z.i===+b.dataset.rppday);if(!D)return;
    if(D.mains.some(m=>famOf(m).key!==famOf(o.name).key)){rpPlanOp.pd=rpPlanOp.pd===D.i?null:D.i;rpPlanPaint();return;}
    rpPlace(o,D,'add');return;}
  if(b=t.closest('[data-rpopm]')){const D=rpPlanOp.pd!=null&&onOpDays(rpPlanOp.wk).find(z=>z.i===rpPlanOp.pd);if(D)rpPlace(o,D,b.dataset.rpopm);return;}
  if(t.closest('[data-rpprm]')){const f=rpPlannedAt(o.name);if(!f)return;
    (async()=>{try{const snap=onWk(f.y,f.w);const m0=snap.m.filter(x=>!(x[0]===f.row[0]&&x[1]===f.row[1]&&x[2]===f.row[2]));await writeWeek(f.y,f.w,m0,snap.n,snap.tag,snap.f);rpPlanOp=null;
      toastUndo(o.name+' borttagen ur matsedeln',async()=>{try{await writeWeek(f.y,f.w,snap.m,snap.n,snap.tag,snap.f);}catch(er){toast(errMsg(er),4000);}keepScroll(render);});keepScroll(render);}catch(er){toast(errMsg(er),4000);}})();}});
// Lägg till en variant från redigeringen: receptet är redan sparat, och den nya varianten öppnas med samma egenskaper
function rpNewVar(v,key){return (name,like)=>openRecipeForm({src:null,kind:'rec',title:name,forceKey:key,like,mount:v,after:()=>{const i=recsOf(key).findIndex(r=>r.t===name);if(i>=0)rvSel[key]=i;renderRatt(v);}});}
