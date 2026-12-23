/* Matsedel: statistik, arkiv och sök */
function arkTabs(){return `<div class="segtabs" id="arkTabs"><button class="seg${arkMode==='stat'?' on':''}" data-am="stat">Statistik</button><button class="seg${arkMode==='minn'?' on':''}" data-am="minn">Arkiv</button></div>`;}
function arkWireTabs(v){v.querySelectorAll('[data-am]').forEach(b=>b.onclick=()=>{arkMode=b.dataset.am;arkRestore=null;renderArkiv(v);window.scrollTo(0,0);});}
function renderStat(v,years){
  const Y=arkivYear,all=statAll;const cap=cap1;
  let h=arkTabs()+`<div class="yearbar">${years.map(y=>`<button class="ychip${!all&&y===Y?' on':''}" data-syear="${y}">${y}</button>`).join('')}<button class="ychip${all?' on':''}" data-syear="all">Alla år</button></div>`;
  const ym=allMeals().filter(x=>x.s==='m'&&(all||x.cy===Y)&&!isOuting(x));
  if(!ym.length){h+='<div class="card muted small">Inga middagar sparade för det här året än.</div>';}
  else{
    const okG=g=>!['rest','hos','snabb'].includes(g.k)&&g.c!=='ö';
    const G=groupDishes(ym);const first=new Map(mGroups().map(g=>[g.key,Math.min(...g.all.map(x=>x.cy))]));
    const nw=all?0:G.filter(g=>first.get(g.key)===Y).length;const favN=G.filter(g=>rateOf(g.key)==='fav').length;
    const mc=(n,l,k)=>`<button type="button" class="stc" data-stl="${k}"><b>${n}</b><small>${l}</small><span class="stc-go" aria-hidden="true">›</span></button>`;
    if(!all)h+=`<div class="st-pair"><button type="button" class="st-pc" id="kronBtn"><span>✨</span><b>Årskrönika ${Y}</b><small>Året i korthet</small></button><button type="button" class="st-pc" id="vsBtn"><span>⚖️</span><b>År mot år</b><small>Jämför två år</small></button></div>`;
    h+=`<div class="stcards">${mc(ym.length,all?'middagar totalt':'middagar','mid')}${mc(G.length,'unika rätter','uni')}${all?mc(years.length,'år i arkivet','yrs'):mc(Math.round(nw/Math.max(1,G.length)*100)+' %','av rätterna var nya','nya')}${mc(G.filter(g=>g.n>=TOP_MIN(all)&&topOk(g)).length,`rätter lagade ${TOP_MIN(all)}+ gånger`,'fav')}</div>`;
    const bars=(L,icon)=>{const mx=Math.max(1,...L.map(g=>g.n));return L.map(g=>`<button type="button" class="sbar" data-pdish="${esc(g.t)}" data-c="${esc(g.c||'')}"><i>${esc(g.t)}</i><span class="sb-t"><u style="width:${Math.max(6,Math.round(g.n/mx*100))}%"></u></span><em>${g.n}</em></button>`).join('');};
    const top=G.filter(okG).slice(0,5);
    if(top.length)h+=`<div class="card stcard"><h3>Mest lagat</h3>${bars(top)}<button type="button" class="st-all" data-stl="fav">Visa alla ›</button></div>`;
    const kidsG=G.filter(g=>okG(g)&&kidOf(g.key)==='yum').slice(0,5);
    if(kidsG.length)h+=`<div class="card stcard"><h3>Barnens favoriter</h3>${bars(kidsG)}</div>`;
    const newG=all?[]:G.filter(g=>okG(g)&&first.get(g.key)===Y&&g.n>=2).slice(0,5);
    if(newG.length)h+=`<div class="card stcard"><h3>Nya som blev återkommande</h3><p class="hint" style="margin:0 0 4px">Rätter ni lagade första gången ${Y} och sedan gjort om.</p>${bars(newG)}</div>`;
    const cc={};for(const x of ym)cc[x.c]=(cc[x.c]||0)+1;const tot=ym.length;
    h+=`<div class="card stcard"><h3>Vad vi äter</h3><div class="catbar" role="img" aria-label="Fördelning av kategorier">${CAT_ORDER.filter(c=>cc[c]).map(c=>c?`<button type="button" class="dot c-${c} cb-seg" data-scl="${c}" aria-label="${CATS[c]}" style="width:${(cc[c]/tot*100).toFixed(1)}%"></button>`:`<span class="dot c-${c}" style="width:${(cc[c]/tot*100).toFixed(1)}%"></span>`).join('')}</div><div class="catlegend">${CAT_ORDER.filter(c=>cc[c]&&c).map(c=>`<button type="button" data-scl="${c}"><span class="dot c-${c}"></span>${CATS[c]} ${Math.round(cc[c]/tot*100)}%</button>`).join('')}</div></div>`;
    const dd=DAYF.map((n,d)=>{const g=groupDishes(ym.filter(x=>x.d===d)).filter(okG)[0];return g&&g.n>=2?`<button type="button" class="strow" data-pdish="${esc(g.t)}" data-c="${esc(g.c||'')}"><span>${n}</span><b>${esc(g.t)}</b><em>${g.n}×</em></button>`:`<div class="strow st-none"><span>${n}</span><b>Varierat</b><em></em></div>`;}).join('');
    if(dd.includes('data-pdish'))h+=`<div class="card stcard"><h3>Veckodagar</h3><p class="hint" style="margin:0 0 4px">Vanligaste rätten per dag.</p>${dd}</div>`;
    const phs=(home.fb||[]).filter(f=>(f.img||[]).length&&f.y&&(all||String(addDays(isoMonday(f.y,f.w),f.d).getUTCFullYear())===String(Y))).sort((a,b)=>(b.r||0)-(a.r||0)||String(b.at||'').localeCompare(String(a.at||''))).slice(0,9);
    if(phs.length)h+=`<div class="card stcard"><h3>Bilder</h3><div class="fbp-g">${phs.map(f=>{const dt=addDays(isoMonday(f.y,f.w),f.d);return `<button type="button" class="fbp" data-fbp="${esc(f.id)}">${imgTag(f.img[0],'fbp-i')}<span>${esc(f.t||'')} · ${dt.getUTCDate()} ${MONS[dt.getUTCMonth()]}</span></button>`;}).join('')}</div></div>`;
  }
  v.innerHTML=h;arkWireTabs(v);
  v.querySelectorAll('[data-syear]').forEach(b=>b.onclick=()=>{const y=b.dataset.syear;if(y==='all')statAll=true;else{statAll=false;arkivYear=+y;}keepScroll(()=>renderArkiv(v));});
  v.querySelectorAll('[data-pdish]').forEach(b=>b.onclick=()=>dishAct(b.dataset.pdish,b.dataset.c||'',statAll?null:{y:arkivYear}));
  v.querySelectorAll('[data-stl]').forEach(b=>b.onclick=()=>statListPop(b.dataset.stl,v,years));
  v.querySelectorAll('[data-scl]').forEach(b=>b.onclick=()=>statListPop('cat:'+b.dataset.scl,v,years));
  if(arkRestore!=null){const y=arkRestore;arkRestore=null;setTimeout(()=>window.scrollTo(0,y),30);setTimeout(()=>window.scrollTo(0,y),150);}
  {const vb=$('#vsBtn');if(vb)vb.onclick=vsPop;const kb=$('#kronBtn');if(kb)kb.onclick=()=>kronPop(Y,kb);}
  {const on=v.querySelector('.yearbar .ychip.on');if(on)setTimeout(()=>centerChip(on),0);}
}
const ST_SECS=[['k','Kyckling'],['n','Nöt'],['fl','Fläsk'],['f','Fisk'],['v','Vego'],['ute','Äta ute & snabbmat'],['ö','Övrigt']];
function isOuting(x){return x&&x.k==='hos'&&(!x.c||x.c==='ö');}
function stSec(g){if(['rest','snabb'].includes(g.k))return 'ute';return ['k','n','fl','f','v'].includes(g.c)?g.c:'ö';}
const GEN_RX=/^(kyckling|kött|nöt|fläsk|fisk|vego|korv|pasta|ris|potatis|soppa|gryta|sallad|middag|mat|rester|kycklingfilé|köttfärs|färs|lax|biff|kotlett|grilla|grillat)$/i;
function realNew(g){return okSuggest(g)&&!GEN_RX.test((g.t||'').trim());}
function lpDish(g,showN){return `<button type="button" class="stlc" data-pdish="${esc(g.t)}" data-c="${esc(g.c||'')}"><b>${esc(g.t)}</b>${showN?`<em>${g.n}×</em>`:''}</button>`;}
function lpSec(head,cnt,items,open){return `<div class="stl-sec${open?' open':''}"><button type="button" class="stl-h" data-lpt aria-expanded="${open?'true':'false'}"><span class="stl-hn">${head}</span><span class="stl-hc">${cnt}<i class="stl-car" aria-hidden="true">›</i></span></button><div class="stl-grid">${items.join('')}</div></div>`;}
const TOP_MIN=all=>all?10:3;
function topOk(g){return !isOuting(g)&&g.k!=='hos'&&g.k!=='rest'&&!(g.k==='snabb'&&(!g.c||g.c==='ö'))&&!/^(mc ?donalds?|max|burger king|kfc|subway|pizza hut|sushi(bar)?|beställd \w+)$/i.test((g.t||'').trim())&&!GEN_RX.test((g.t||'').trim())&&!/^(restfest|rester|ute|out|take ?away|mackor|macka|varma mackor)$/i.test((g.t||'').trim());}
function lpRank(L){L=[...L].sort((a,b)=>b.n-a.n||a.t.localeCompare(b.t,'sv'));const have=new Set(L.map(stSec));const S=ST_SECS.filter(([k])=>have.has(k));
  return (S.length>1?`<div class="lp-f">${[['','Alla'],...S].map(([k,n],i)=>`<button type="button" class="chip lp-fc${i?'':' on'}" data-lpf="${k}">${k&&k.length<3&&k!=='ö'?`<span class="dot c-${k}"></span>`:''}${n==='Äta ute & snabbmat'?'Äta ute':n}</button>`).join('')}</div>`:'')+lpTop(L);}
function lpTop(L){return `<ol class="lp-top-l">${L.map((g,i)=>`<li data-sec="${stSec(g)}"><button type="button" class="stlc" data-pdish="${esc(g.t)}" data-c="${esc(g.c||'')}"><span class="lp-rk">${i+1}</span><span class="dot c-${g.c||''}"></span><b>${esc(g.t)}</b><em>${g.n}×</em></button></li>`).join('')}</ol>`;}
function listPop(title,sub,body,Y,extra){
  const bg=sheet(`<div class="lp-head"><div class="pophead"><div class="ptitle" style="text-align:left;font-size:20px">${title}</div><button data-close class="lp-x" aria-label="Stäng">✕</button></div><p class="muted small" style="margin:-6px 2px 0">${sub}</p></div><div class="stlist">${body}</div>`,title);bg.classList.add('pA');
  bg.querySelectorAll('[data-pdish]').forEach(b=>b.onclick=()=>dishAct(b.dataset.pdish,b.dataset.c||'',Y?{y:Y}:null));
  {const f=bg.querySelector('.stlist .lp-f');if(f){f.classList.add('in-head');bg.querySelector('.lp-head').appendChild(f);}}
  bg.querySelectorAll('[data-lpf]').forEach(b=>b.onclick=()=>{const k=b.dataset.lpf;bg.querySelectorAll('[data-lpf]').forEach(x=>x.classList.toggle('on',x===b));let n=0;bg.querySelectorAll('.lp-top-l li').forEach(li=>{const on=!k||li.dataset.sec===k;li.hidden=!on;if(on){n++;const r=li.querySelector('.lp-rk');if(r)r.textContent=n;}});});
  bg.querySelectorAll('[data-lpt]').forEach(b=>b.onclick=()=>{const s=b.closest('.stl-sec');const o=s.classList.toggle('open');b.setAttribute('aria-expanded',o?'true':'false');});
  if(extra)extra(bg);return bg;}
function statListPop(kind,v,years){
  const Y=arkivYear,all=statAll;const yl=all?'alla år':String(Y);
  const ym=allMeals().filter(x=>x.s==='m'&&(all||x.cy===Y)&&!isOuting(x));const G=groupDishes(ym).filter(g=>!isOuting(g));
  let title='',sub='',body='';
  if(kind==='mid'){title=`${ym.length} middagar`;sub=`Det här åt ni ${yl} – mest först`;body=lpRank(G);}
  else if(kind==='uni'){title=`${G.length} unika rätter`;sub=`Varje rätt räknas en gång · ${yl}`;body=lpRank(G);}
  else if(kind==='nya'){const first=new Map(mGroups().map(g=>[g.key,Math.min(...g.all.map(x=>x.cy))]));const L=G.filter(g=>first.get(g.key)===Y&&realNew(g));
    title=`${L.length} nya rätter`;sub=`Lagade för första gången ${Y}`;body=L.length?lpRank(L):'<p class="hint">Inga nya rätter.</p>';}
  else if(kind==='fav'){const L=G.filter(g=>g.n>=TOP_MIN(all)&&topOk(g)).sort((a,b)=>b.n-a.n);title='Mest lagat';sub=`Rätter ni ätit minst ${TOP_MIN(all)} gånger · ${yl}`;body=L.length?lpRank(L):'<p class="hint">Ingen rätt har lagats så många gånger.</p>';}
  else if(kind==='yrs'){title=`${years.length} år i arkivet`;sub='Tryck på ett år för att se dess statistik';
    body=`<div class="stl-grid">${years.map(y=>{const n=allMeals().filter(x=>x.s==='m'&&x.cy===y&&!isOuting(x)).length;return `<button type="button" class="stlc" data-sy="${y}"><b>${y}</b><em>${n} middagar</em></button>`;}).join('')}</div>`;}
  else if(kind.startsWith('cat:')){const c=kind.slice(4);const L=G.filter(g=>(g.c||'')===c);const n=ym.filter(x=>(x.c||'')===c).length;
    title=`${CATS[c]||'Övrigt'}`;sub=`${n} middagar · ${L.length} unika rätter · ${yl}`;body=L.length?lpSec(`<span class="dot c-${c}"></span>${CATS[c]||'Övrigt'}`,`${L.length} rätter`,L.map(g=>lpDish(g)),true):'<p class="hint">Inga rätter.</p>';}
  listPop(title,sub,body,all?null:Y,bg=>bg.querySelectorAll('[data-sy]').forEach(b=>b.onclick=()=>{statAll=false;arkivYear=+b.dataset.sy;bg.remove();keepScroll(()=>renderArkiv(v));}));
}
function renderArkiv(v){
  if(arkReopen){const rf=arkReopen;arkReopen=null;if(arkBack)setTimeout(rf,80);}arkBack=false;
  const ws=allWeeks();const years=[...new Set(ws.map(x=>x.y))].sort((a,b)=>b-a);
  if(!arkivYear||!years.includes(arkivYear))arkivYear=years[0];
  if(searchQ.trim()&&v.id!=='onArk')arkMode='minn';
  const emb=v.id==='onArk';if(!emb)hdrMenu(canWrite?[(()=>{const n=betygPending().length;return n?{t:'Betygsätt gamla rätter ('+n+')',fn:()=>go('betyg')}:null;})()]:[]);
  if(arkMode==='stat'&&v.id!=='onArk'){setHeader('Statistik',(years.length?`${ws.length} veckor sedan ${years[years.length-1]}`:'Inga veckor än'));renderStat(v,years);return;}
  const Y=arkivYear;const cap=cap1;
  const ym=allMeals().filter(x=>x.y===Y&&x.s==='m');const yw=ws.filter(o=>o.y===Y&&o.m.some(x=>x[1]==='m'));
  if(!emb)setHeader('Arkiv',(years.length?`${ws.length} veckor sedan ${years[years.length-1]}`:'Inga veckor än'));
  const yb=`<div class="yearbar">${years.map(y=>`<button class="ychip${y===Y?' on':''}" data-year="${y}">${y}</button>`).join('')}</div>`;
  const dH=`<div class="card arkpick" id="arkD"${searchQ.trim()?' hidden':''}><h3>Välj datum</h3><div class="dpick"><select id="dpd" aria-label="Dag">${[...Array(31)].map((_,i)=>`<option value="${i+1}"${i+1===today.getDate()?' selected':''}>${i+1}</option>`).join('')}</select><select id="dpm" aria-label="Månad">${MON.map((n,i)=>`<option value="${i+1}"${i===today.getMonth()?' selected':''}>${cap(n)}</option>`).join('')}</select><button class="btn" id="dpgo">Visa</button></div></div>`;
  const wH=`<div class="card arkpick" id="arkW"${searchQ.trim()?' hidden':''}><h3>Vecka för vecka</h3><div class="wpick">${[...Array(52)].map((_,i)=>`<button class="wp${i+1===NOW.w?' on':''}" data-wk="${i+1}">${i+1}</button>`).join('')}</div></div>`;
  const ymAll=allMeals().filter(x=>x.s==='m'&&x.y===Y&&!isOuting(x)); // utan restaurangbesök, som korten
  const mH=`<div class="card arkpick" id="arkM"${searchQ.trim()?' hidden':''}><h3>Månad för månad</h3><div class="mpick">${MON.map((_,m)=>{const n=ymAll.filter(x=>weekMonth(x.y,x.w)===m).length;return `<button class="mp${Y===NOW.y&&m===today.getMonth()?' on':''}${n?'':' none'}" data-mo="${m}">${cap(MON[m]).slice(0,3)}<small>${n?n+' middagar':'–'}</small></button>`;}).join('')}</div></div>`;
  const sH=`<div class="card sokcard"><div class="search"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="10" cy="10" r="7"/><path d="m21 21-6-6"/></svg><input id="q" type="text" enterkeyhint="search" placeholder="${sokPh()}" autocomplete="off" value="${esc(searchQ)}"><button class="qx" id="qx" aria-label="Rensa sökning"${searchQ.trim()?'':' hidden'}>✕</button></div><div class="recent" id="recent" hidden></div></div><div class="sokbar" id="sokbar"${searchQ.trim()?'':' hidden'}><span>Visar sökresultat</span><button class="btn small primary" id="sokClear">✕ Stäng sökning</button></div><div id="sres"></div>`;
  const tabs=`<div class="segtabs tb-tabs" id="arkTb"${searchQ.trim()?' hidden':''}>${[['m','Månader'],['w','Veckor'],['d','Datum']].map(([k,l])=>`<button class="seg${arkPick===k?' on':''}" data-tb="${k}">${l}</button>`).join('')}</div>`;
  let h=(emb?'':arkTabs())+sH.replace('<div id="sres"></div>','')+`<div id="tbYears"${searchQ.trim()?' hidden':''}>${yb}</div>`+tabs+(arkPick==='w'?wH:arkPick==='d'?dH:mH)+'<div id="sres"></div>';
  v.innerHTML=h;arkWireTabs(v);
  {const q=$('#q');const bar=$('#sokbar');const sc=()=>{const e=document.querySelector('.sokcard');if(e)e.scrollIntoView({block:'start'});};
  const sync=()=>{const on=!!searchQ.trim();['arkW','arkM','arkD','arkTb','tbYears'].forEach(i=>{const e=$('#'+i);if(e)e.hidden=on;});bar.hidden=!on;$('#qx').hidden=!on;drawRecent();};
  const clr=()=>{searchQ='';q.value='';sync();drawSok();sc();};
  $('#sokClear').onclick=clr;$('#qx').onclick=clr;
  q.oninput=()=>{const was=!!sokWas;sokWas=!!q.value.trim();searchQ=q.value;sync();drawSok();if(!was&&sokWas)sc();clearTimeout(sokTimer);sokTimer=setTimeout(()=>{if(searchQ.trim()&&$('#sres .res, #sres .yearblock'))pushRecent(searchQ);},1500);};sokWas=!!searchQ.trim();drawSok();drawRecent();}
  v.querySelectorAll('[data-year]').forEach(b=>b.onclick=()=>{arkivYear=+b.dataset.year;arkRestore=null;keepScroll(()=>renderArkiv(v));});
  v.querySelectorAll('[data-tb]').forEach(b=>b.onclick=()=>{arkPick=b.dataset.tb;try{localStorage.setItem('matsedel-tbpick',arkPick)}catch(e){}keepScroll(()=>renderArkiv(v));});
  v.querySelectorAll('[data-wk]').forEach(b=>b.onclick=()=>weekPop(+b.dataset.wk));{const g=$('#dpgo');if(g)g.onclick=()=>datePop(+$('#dpm').value,+$('#dpd').value);}
  v.querySelectorAll('[data-mo]').forEach(b=>b.onclick=()=>monthPop(Y,+b.dataset.mo));
  {const on=v.querySelector('.yearbar .ychip.on');if(on)setTimeout(()=>centerChip(on),0);}
  if(arkRestore!=null){const y=arkRestore;arkRestore=null;setTimeout(()=>window.scrollTo(0,y),30);setTimeout(()=>window.scrollTo(0,y),150);}
}
let vsB=null,arkPick='m';try{arkPick=localStorage.getItem('matsedel-tbpick')||'m';}catch(e){}
function vsPop(){const years=[...new Set(allWeeks().map(o=>o.y))].sort((a,b)=>b-a);const A0=arkivYear||years[0];const B0=vsB&&years.includes(vsB)&&vsB!==A0?vsB:(years.includes(A0-1)?A0-1:years.find(z=>z!==A0));
  const bg=sheet(`<div class="pophead"><div class="pnav"><select id="vsA" aria-label="År 1">${years.map(y=>`<option value="${y}"${y===A0?' selected':''}>${y}</option>`).join('')}</select><span class="muted">mot</span><select id="vsB" aria-label="År 2">${years.map(y=>`<option value="${y}"${y===B0?' selected':''}>${y}</option>`).join('')}</select></div><button data-close aria-label="Stäng">✕</button></div><div id="vsbody"></div>`,'År mot år');bg.classList.add('pA');
  const a=bg.querySelector('#vsA'),b=bg.querySelector('#vsB');const dv=()=>{vsB=+b.value;bg.querySelector('#vsbody').innerHTML=yearVs(+a.value,+b.value);bg.querySelectorAll('[data-go]').forEach(x=>x.addEventListener('click',()=>{arkRestore=window.scrollY;bg.remove();},true));};a.onchange=b.onchange=dv;dv();}
function yearVs(A,B){
  const all=allMeals().filter(x=>x.s==='m');const gm=groupDishes(all);const ok=g=>!['rest','hos','snabb'].includes(g.k)&&g.c!=='ö'&&okSuggest(g);
  const cnt=(g,y)=>g.all.filter(x=>x.cy===y).length;const first=g=>Math.min(...g.all.map(x=>x.cy));
  const st=y=>{const ms=all.filter(x=>x.cy===y&&!isOuting(x));const gs=gm.filter(g=>cnt(g,y)>0);return {n:ms.length,d:gs.length,nw:gs.filter(g=>first(g)===y).length,top:gs.filter(ok).sort((p,q)=>cnt(q,y)-cnt(p,y))[0],cc:ms.reduce((o,x)=>(o[x.c]=(o[x.c]||0)+1,o),{})};};
  if(A===B)return '<p class="muted small">Välj två olika år.</p>';
  const a=st(A),b=st(B);
  const newA=gm.filter(g=>ok(g)&&first(g)===A&&cnt(g,A)>0).sort((p,q)=>cnt(q,A)-cnt(p,A)).slice(0,4);
  const gone=gm.filter(g=>ok(g)&&cnt(g,B)>=2&&cnt(g,A)===0).sort((p,q)=>cnt(q,B)-cnt(p,B)).slice(0,4);
  const mv=gm.filter(ok).map(g=>({g,a:cnt(g,A),b:cnt(g,B)})).filter(o=>o.a+o.b>=4);
  const up=[...mv].sort((p,q)=>(q.a-q.b)-(p.a-p.b))[0],down=[...mv].sort((p,q)=>(p.a-p.b)-(q.a-q.b))[0];
  const row=(l,x,y)=>`<div class="vsr"><span class="vsl">${l}</span><b>${x}</b><b>${y}</b></div>`;
  const bar=st2=>{const t=st2.n||1;return `<div class="catbar">${CAT_ORDER.filter(c=>st2.cc[c]).map(c=>`<span class="dot c-${c}" style="width:${(st2.cc[c]/t*100).toFixed(1)}%"></span>`).join('')}</div>`;};
  const chips=(l,list,n)=>list.length?`<div class="vsblk"><div class="muted small">${l}</div><div class="wrapchips">${list.map(g=>`<button class="chip" data-dact="${esc(g.t)}" data-c="${g.c||''}">${esc(g.t)}<span class="n">${n(g)}</span></button>`).join('')}</div></div>`:'';
  return `<div class="vstab"><div class="vsr vsh"><span></span><b>${A}</b><b>${B}</b></div>${row('Middagar',a.n,b.n)}${row('Unika rätter',a.d,b.d)}${row('Nya rätter',a.nw,b.nw)}${row('Mest lagad',a.top?esc(a.top.t):'–',b.top?esc(b.top.t):'–')}</div>
  <div class="vsbars"><div class="muted small">${A}</div>${bar(a)}<div class="muted small" style="margin-top:6px">${B}</div>${bar(b)}</div>
  ${chips(`🌱 Nya i ${A}`,newA,g=>cnt(g,A)+'×')}${chips(`👋 Fanns ${B}, saknas ${A}`,gone,g=>cnt(g,B)+'×')}
  ${up&&up.a>up.b?`<div class="vsblk"><div class="muted small">📈 Största uppgången</div><button class="chip" data-dact="${esc(up.g.t)}" data-c="${up.g.c||''}">${esc(up.g.t)}<span class="n">${up.b}× → ${up.a}×</span></button></div>`:''}${down&&down.b>down.a?`<div class="vsblk"><div class="muted small">📉 Största tappet</div><button class="chip" data-dact="${esc(down.g.t)}" data-c="${down.g.c||''}">${esc(down.g.t)}<span class="n">${down.b}× → ${down.a}×</span></button></div>`:''}`;}
let forceRec=false;let arkRestore=null,sokWas=false,arkReopen=null,arkBack=false;
function drawRecent(){const h=$('#recent');if(!h)return;const rec=recentSearches();if(searchQ.trim()||!rec.length){h.hidden=true;h.innerHTML='';return;}
  h.hidden=false;h.innerHTML=`<span class="rl">Senaste</span>${rec.map(x=>`<span class="chip rchip"><button data-rq="${esc(x)}">${esc(x)}</button><button class="rdel" data-rdel="${esc(x)}" aria-label="Ta bort ${esc(x)}">×</button></span>`).join('')}<button class="rclear" id="rclear">Rensa</button>`;
  h.querySelectorAll('[data-rq]').forEach(b=>b.onclick=()=>{const q=$('#q');q.value=b.dataset.rq;q.dispatchEvent(new Event('input'));});
  h.querySelectorAll('[data-rdel]').forEach(b=>b.onclick=()=>{try{localStorage.setItem('matsedel-sok',JSON.stringify(recentSearches().filter(z=>z!==b.dataset.rdel)))}catch(e){}drawRecent();});
  $('#rclear').onclick=()=>{try{localStorage.removeItem('matsedel-sok')}catch(e){}drawRecent();toast('Senaste sökningar rensade');};}
function weekCard(o,title,sub){
  const rows=[0,1,2,3,4,5,6].map(d=>{const ms=o?o.m.filter(x=>x[0]===d&&x[1]==='m'):[];const f=o?festFor(o.y,o.w,d,o):null;return `<div class="pr"><span class="dn">${DAYS3[d]}</span><span>${festLbl(f)}${ms.length?ms.map(x=>`<button class="pdish" data-pdish="${esc(x[2])}" data-c="${x[3]||''}">${mealHTML(x)}</button>`).join(' / '):(f?'':'<span class="muted">–</span>')}</span></div>`;}).join('');
  return o&&o.m.some(x=>x[1]==='m')?`<div class="popyr"><button class="py" data-go="aw-${o.y}-${o.w}"><b>${title}</b><span>${sub} ›</span></button>${rows}</div>`:'';}
function dayWeekPop(y,w,d,bg){
  const o=getWeek(y,w);const html=popHead(`<button data-dw="-1" aria-label="Föregående vecka">‹</button><b class="dw-t">Vecka ${w} · ${y}</b><button data-dw="1" aria-label="Nästa vecka">›</button>`)+
    (o&&o.m.some(x=>x[1]==='m')?weekCard(o,`Vecka ${w}`,fmtRange(y,w)):'<p class="muted" style="text-align:center;padding:20px 0">Ingen matsedel sparad den veckan.</p>')+
    `<button type="button" class="btn dw-go" data-dwgo>Visa i matsedeln ›</button>`;
  if(bg&&bg.isConnected)bg.querySelector('.sheet').innerHTML=html;else{bg=sheet(html,`Vecka ${w}`);bg.classList.add('pA');}
  const rows=bg.querySelectorAll('.popyr .pr');if(d!=null&&rows[d])rows[d].classList.add('pr-hl');
  bg.querySelectorAll('[data-dw]').forEach(b=>b.onclick=()=>{let yy=y,ww=w+ +b.dataset.dw;if(ww<1){yy--;ww=weeksInYear(yy);}else if(ww>weeksInYear(yy)){yy++;ww=1;}dayWeekPop(yy,ww,null,bg);});
  bg.querySelector('[data-dwgo]').onclick=()=>{arkRestore=window.scrollY;document.querySelectorAll('.sheetbg').forEach(z=>z.remove());if(d!=null)window.hlDay={y,w,d,t:Date.now()};go('v-'+y+'-'+w);};
  bg.querySelectorAll('.popyr [data-go]').forEach(b=>b.addEventListener('click',e=>{e.preventDefault();e.stopImmediatePropagation();bg.querySelector('[data-dwgo]').click();},true));
  popWire(bg);bg.querySelector('.sheet').classList.remove('wide');}
document.addEventListener('click',e=>{const c=e.target.closest&&e.target.closest('.sheet .wchip[data-hd]');if(!c)return;const m=(c.dataset.go||'').match(/^v-(\d+)-(\d+)$/);if(!m)return;
  e.preventDefault();e.stopImmediatePropagation();dayWeekPop(+m[1],+m[2],+c.dataset.hd);},true);
function popHead(inner){return `<div class="pophead"><div class="pnav">${inner}</div><button data-close aria-label="Stäng">✕</button></div>`;}
function recCardBox(name){const k=famOf(name).key;return `<details class="card arkd" style="margin:12px 0 0"${rateOf(k)?' open':''}><summary>⭐ Gör till receptkort</summary><div class="rbox om-blk" style="margin-top:8px">${rateBtns(k,name)}${kidBtns(k,name)}<button class="btn primary rsend" data-rsend="${esc(k)}" data-rt="${esc(name)}">Spara</button></div><button class="btn small" data-toratt="${esc(k)}" style="margin-top:8px">Öppna receptkortet ›</button></details>`;}
function wireRecBox(bg){bg.querySelectorAll('[data-toratt]').forEach(b=>b.onclick=()=>{arkRestore=window.scrollY;document.querySelectorAll('.sheetbg').forEach(x=>x.remove());forceRec=true;go(slug(b.dataset.toratt));setTimeout(()=>{forceRec=false;},500);});}
const chipMarks=()=>{try{return JSON.parse(localStorage.getItem('matsedel-chipmark')||'{}')||{};}catch(e){return {};}};
const pk=(k,x)=>chipMarks()[slug(k)]===x.y+'-'+x.w+'-'+x.d?' picked':'';
function dishAct(name,c,opt){const ED=canWrite;
  const key=famOf(name).key;const full=allMeals().filter(x=>x.s==='m'&&famOf(mealName(x)).key===key).sort((a,b)=>(b.y*1000+b.w*10+b.d)-(a.y*1000+a.w*10+a.d));
  const oY=opt&&opt.y?opt.y:null;const list=oY?full.filter(x=>x.y===oY):full;
  let catOpen=false,varOpen=false;
  const mainHTML=()=>{const rr=recOf(key);const hasR=!!(rr&&(rr.ing||rr.steps||rr.link));const l0=list[0];const ri=rateItem(key)||{};
    const g0=groupDishes(full.length?full:[]).find(z=>z.key===key);const cc=ri.c||(g0&&g0.c)||c||'';
    const vc={};for(const x of full){const nm=mealName(x).trim();if(famOf(nm).key===key)vc[nm]=(vc[nm]||0)+1;}
    const STOP=/^(med|och|i|på|till|stekt|stekta|ugnsbakad|ugnsbakade|ugnsstekt|hemgjord|hemgjorda|kokt|kokta|samt|plus|en|ett|lite|av)$/;
    const tok=nm=>new Set(nm.toLowerCase().replace(/&|\+|,/g,' ').split(/\s+/).map(w=>w.replace(/[^a-zåäöé-]/g,'')).filter(w=>w&&!STOP.test(w)));
    let G=Object.entries(vc).map(([nm,n])=>({nm,n,t:tok(nm),names:{[nm]:n}}));
    const PRX=/lax|torsk|fisk|räk|sill|tonfisk|kyckling|chicken|kalkon|halloumi|quorn|tofu|bön|lins|färs|nöt|biff|fläsk|bacon|korv|skinka|kött|beef|pork|lamm|kassler|chorizo|salsiccia|scampi|musslor/i;
    const sub=(a,b)=>[...a].every(w=>b.has(w)||[...b].some(z=>z.startsWith(w)||w.startsWith(z)))&&![...b].some(z=>!a.has(z)&&![...a].some(w=>z.startsWith(w)||w.startsWith(z))&&PRX.test(z));
    for(let changed=true;changed;){changed=false;for(const a of G){const sup=G.filter(b=>b!==a&&sub(a.t,b.t));if(sup.length){const b=sup.sort((x,y)=>y.n-x.n)[0];b.n+=a.n;Object.assign(b.names,a.names);G=G.filter(z=>z!==a);changed=true;break;}}}
    const vs=G.map(g=>[Object.entries(g.names).sort((a,b)=>b[1]-a[1])[0][0],g.n]).sort((a,b)=>b[1]-a[1]);
    return `<h2 style="margin-bottom:6px">${esc(name)}</h2>
    <div class="da-meta">${ED?`<button type="button" class="da-cat" data-a="cat"><span class="dot c-${cc}"></span>${esc(CATS[cc]||'Ingen kategori')} <i>▾</i></button>`:`<span class="da-cat"><span class="dot c-${cc}"></span>${esc(CATS[cc]||'')}</span>`}<span>${list.length?`Lagad ${list.length} ${list.length===1?'gång':'gånger'} · senast ${agoTxt(weekAge(l0))}`:'Inte lagad än'}</span></div>
    ${catOpen?`<div class="lk-chips da-cats">${CAT_ORDER.filter(k=>k&&k!=='ö').map(k=>`<button type="button" data-setc="${k}" class="${k===cc?'on':''}"><span class="dot c-${k}"></span> ${CATS[k]}</button>`).join('')}</div>`:''}
    <div class="da-row da-main">${ED?'<button class="btn primary da-plan" data-a="plan">📅 Lägg på dag</button>':''}${hasR?`<button class="btn" data-go="${slug(key)}">📖 Recept</button>`:ED?'<button class="btn" data-a="addrec2">📖 + Recept</button>':''}${wishBtn(name,cc)}</div>
    ${fbPhotosHTML(key)}${fbDishHTML(key)}${list.length?`<details class="da-hist"><summary>När ni ätit den ›</summary><div class="popyr" style="margin:8px 0 12px">${(()=>{const by={};for(const x of list)(by[x.y]=by[x.y]||[]).push(x);return Object.keys(by).sort((a,b)=>b-a).map(y=>`<div class="pr"><span class="dn" style="width:38px;font-weight:700;color:var(--head)">${y}</span><span style="display:flex;flex-wrap:wrap;gap:5px">${by[y].map(x=>`<button class="wchip${pk(key,x)}" data-go="v-${x.y}-${x.w}" data-hd="${x.d}" data-hk="${slug(key)}">${DAYS3[x.d].toLowerCase()} v. ${x.w}</button>`).join('')}</span></div>`).join('');})()}</div></details>`:`<div style="text-align:center;margin:2px 0 8px"><a class="glink-t wq-g" href="${recLink(famOf(name).name||name)}" target="_blank" rel="noopener">🔎 Vad är det?</a></div>`}
    ${vs.length>1?`<details class="da-vd"${varOpen?' open':''}><summary>Varianter · ${vs.length}</summary><div class="lk-chips da-vars">${vs.slice(0,4).map(([nm,n])=>`<span class="da-vr"><button type="button" data-var="${esc(nm)}">${esc(nm)} <small>${n}×</small></button><span class="wb-mini ab-ic${wishOn(nm)?' on':''}" data-soon-dish="${esc(nm)}" data-c="${esc(cc)}" role="button" aria-label="Önska ${esc(nm)}">💭</span></span>`).join('')}</div></details>`:''}
    ${!hasR?`<button class="btn pa-w pa-open" data-go="${slug(key)}" data-reopen style="margin-top:6px">Öppna rättens sida ↗</button><p class="hint pa-oh">Öppnas på en egen sida. Bakåt tar dig hit igen.</p>`:''}<button class="btn pa-w" data-close style="margin-top:6px">Stäng</button>`;};
  const histHTML=()=>{const by={};for(const x of list)(by[x.y]=by[x.y]||[]).push(x);const l=list[0];
    return `<div class="pophead"><button data-a="back">‹ Tillbaka</button><div class="ptitle" style="font-size:18px">${esc(name)}</div><button data-close aria-label="Stäng">✕</button></div><p class="muted small" style="margin:-4px 2px 10px">${list.length} ${list.length===1?'gång':'gånger'} · senast ${DAYS3[l.d].toLowerCase()} v. ${l.w} ${l.y}</p><div class="popyr">${Object.keys(by).sort((a,b)=>b-a).map(y=>`<div class="pr"><span class="dn" style="width:38px;font-weight:700;color:var(--head)">${y}</span><span style="display:flex;flex-wrap:wrap;gap:5px">${by[y].map(x=>`<button class="wchip${pk(key,x)}" data-go="v-${x.y}-${x.w}" data-hd="${x.d}" data-hk="${slug(key)}">${DAYS3[x.d].toLowerCase()} v. ${x.w}</button>`).join('')}</span></div>`).join('')}</div>`;};
  const b2=sheet(mainHTML(),name,true);if(opt&&opt.top)b2.classList.add('top');const box=b2.querySelector('.sheet');
  const wire=()=>{wireRecBox(b2);{const dv=box.querySelector('.da-vd');if(dv)dv.ontoggle=()=>{varOpen=dv.open;};}
    const re=()=>{box.innerHTML=mainHTML();wire();};
    {const ca=box.querySelector('[data-a=cat]');if(ca)ca.onclick=()=>{catOpen=!catOpen;re();};}
    box.querySelectorAll('[data-setc]').forEach(b=>b.onclick=()=>{setDishCat(key,name,b.dataset.setc);c=b.dataset.setc;catOpen=false;re();toast(name+' är nu '+CATS[c].toLowerCase());});
    {const a2=box.querySelector('[data-a=addrec2]');if(a2)a2.onclick=()=>{b2.remove();openRecipeAdd({title:name,forceKey:key});};}
    box.querySelectorAll('[data-var]').forEach(b=>b.onclick=()=>{const vn=b.dataset.var;if(planTarget){b2.remove();planDish(vn,c);}else planDish(vn,c,{back:true,parent:b2,noSoon:true});});
    const so=box.querySelector('[data-a=soon]');if(so)so.onclick=()=>{b2.remove();soonAddU(name,c);};
    const ck=box.querySelector('[data-a=cook]');if(ck)ck.onclick=()=>{const r=recOf(key);document.querySelectorAll('.sheetbg').forEach(z=>z.remove());if(r)openCookMode({...r,t:r.t||name});};
    const ar=box.querySelector('[data-a=addrec]');if(ar)ar.onclick=()=>{b2.remove();openRecipeForm({src:null,kind:'rec',title:name});};
    const hs=box.querySelector('[data-a=hist]');if(hs)hs.onclick=()=>{box.innerHTML=histHTML();box.scrollTop=0;wire();};
    const bk=box.querySelector('[data-a=back]');if(bk)bk.onclick=()=>{box.innerHTML=mainHTML();wire();};
    box.querySelectorAll('[data-go]').forEach(x=>x.addEventListener('click',()=>{arkRestore=window.scrollY;if(curHash()==='arkiv')arkReopen=()=>dishAct(name,c,opt);document.querySelectorAll('.sheetbg').forEach(z=>z.remove());},true));
    const pl=box.querySelector('[data-a=plan]');if(pl)pl.onclick=()=>{if(planTarget){b2.remove();planDish(name,c);}else planDish(name,c,{back:true,parent:b2,noSoon:true});};};
  wire();}
function popWire(bg){bg.querySelectorAll('[data-pdish]').forEach(b=>b.onclick=()=>dishAct(b.dataset.pdish,b.dataset.c||''));bg.querySelector('.sheet').classList.add('wide');bg.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>{arkRestore=window.scrollY;bg.remove();},true));bg.querySelector('.sheet').scrollTop=0;}
function weekPop(w,bg){
  const list=allWeeks().filter(o=>o.w===w&&o.m.some(x=>x[1]==='m')).sort((a,b)=>b.y-a.y);
  const html=popHead(`<button data-pw="-1" aria-label="Föregående vecka">‹</button><select id="pwsel" aria-label="Välj vecka">${[...Array(53)].map((_,i)=>`<option value="${i+1}"${i+1===w?' selected':''}>Vecka ${i+1}</option>`).join('')}</select><button data-pw="1" aria-label="Nästa vecka">›</button>`)+
  (list.length?`<div class="popcols">${list.map(o=>weekCard(o,o.y,fmtRange(o.y,o.w))).join('')}</div>`:'<p class="muted" style="text-align:center;padding:20px 0">Ingen matsedel för den veckan i arkivet.</p>');
  if(bg&&bg.isConnected){bg.querySelector('.sheet').innerHTML=html;}else bg=sheet(html,`Vecka ${w}`);bg.classList.add('pA');
  const go2=n=>weekPop(((n-1+53)%53)+1,bg);
  bg.querySelectorAll('[data-pw]').forEach(b=>b.onclick=()=>go2(w+ +b.dataset.pw));
  bg.querySelector('#pwsel').onchange=e=>go2(+e.target.value);
  popWire(bg);}
function monthPop(Y,m,bg){
  const cap=cap1;const ys=[...new Set(allWeeks().map(o=>o.y))].sort((a,b)=>a-b);
  const ws=[];for(let w=1;w<=weeksInYear(Y);w++)if(weekMonth(Y,w)===m)ws.push(w);
  const step=d=>{let mm=m+d,yy=Y;if(mm<0){mm=11;yy--;}if(mm>11){mm=0;yy++;}if(yy<ys[0]||yy>ys[ys.length-1])return;monthPop(yy,mm,bg);};
  const html=popHead(`<select id="pmsel" aria-label="Välj månad">${MON.map((n,i)=>`<option value="${i}"${i===m?' selected':''}>${cap(n)}</option>`).join('')}</select><select id="pysel" aria-label="Välj år">${[...ys].reverse().map(y=>`<option value="${y}"${y===Y?' selected':''}>${y}</option>`).join('')}</select>`)+
  `<div class="popcols">${ws.map(w=>weekCard(getWeek(Y,w),'v. '+w,fmtRange(Y,w))||`<div class="popyr"><button class="py" data-go="aw-${Y}-${w}"><b>v. ${w}</b><span>${fmtRange(Y,w)} ›</span></button><div class="pr"><span class="muted">Ingen matsedel</span></div></div>`).join('')||'<p class="muted">Inga veckor.</p>'}</div>`;
  if(bg&&bg.isConnected){bg.querySelector('.sheet').innerHTML=html;}else bg=sheet(html,`${cap(MON[m])} ${Y}`);bg.classList.add('pA');
  bg.querySelector('#pmsel').onchange=e=>monthPop(Y,+e.target.value,bg);
  bg.querySelector('#pysel').onchange=e=>monthPop(+e.target.value,m,bg);
  popWire(bg);}
function dateRows(mm,dd){const rows=[];for(const o of allWeeks()){for(let d=0;d<7;d++){const dt=addDays(isoMonday(o.y,o.w),d);if(dt.getUTCMonth()!==mm-1||dt.getUTCDate()!==dd)continue;const ms=o.m.filter(x=>x[0]===d&&x[1]==='m');if(ms.length)rows.push({y:dt.getUTCFullYear(),w:o.w,d,ms,o});}}return rows.sort((a,b)=>b.y-a.y);}
function datePop(mm,dd,bg){
  const cap=cap1;const dim=[31,29,31,30,31,30,31,31,30,31,30,31][mm-1];if(dd>dim)dd=dim;
  const rows=dateRows(mm,dd);
  const html=popHead(`<button data-pd="-1" aria-label="Föregående dag">‹</button><select id="pdd" aria-label="Dag">${[...Array(dim)].map((_,i)=>`<option value="${i+1}"${i+1===dd?' selected':''}>${i+1}</option>`).join('')}</select><select id="pdm" aria-label="Månad">${MON.map((n,i)=>`<option value="${i+1}"${i+1===mm?' selected':''}>${cap(n)}</option>`).join('')}</select><button data-pd="1" aria-label="Nästa dag">›</button>`)+
  (rows.length?`<div class="popcols">${rows.map(r=>{const f=festFor(r.o.y,r.w,r.d,r.o);return `<div class="popyr"><button class="py" data-go="v-${r.o.y}-${r.w}" data-hd="${r.d}"><b>${r.y}</b><span>${DAYN[r.d].toLowerCase()} · v. ${r.w} ›</span></button><div class="pr"><span>${festLbl(f)}${r.ms.map(x=>canWrite?`<button class="pdish" data-pdish="${esc(x[2])}" data-c="${x[3]||''}">${mealHTML(x)}</button>`:mealHTML(x)).join(' / ')}</span></div></div>`;}).join('')}</div>`:'<p class="muted" style="text-align:center;padding:20px 0">Ingen matsedel för det datumet i arkivet.</p>');
  if(bg&&bg.isConnected){bg.querySelector('.sheet').innerHTML=html;}else bg=sheet(html,`${dd} ${MON[mm-1]}`);bg.classList.add('pA');
  const step=n=>{const dt=new Date(Date.UTC(2024,mm-1,dd+n));datePop(dt.getUTCMonth()+1,dt.getUTCDate(),bg);};
  bg.querySelectorAll('[data-pd]').forEach(b=>b.onclick=()=>step(+b.dataset.pd));
  bg.querySelector('#pdd').onchange=e=>datePop(mm,+e.target.value,bg);
  bg.querySelector('#pdm').onchange=e=>datePop(+e.target.value,dd,bg);
  popWire(bg);}
let sokCat=null,sokYear=null,sokSort='count',sokTimer=null;
function recentSearches(){try{return JSON.parse(localStorage.getItem('matsedel-sok')||'[]').filter(s=>typeof s==='string').slice(0,8);}catch(e){return [];}}
function pushRecent(q){q=q.trim();if(q.length<2)return;const l=recentSearches().filter(s=>s.toLowerCase()!==q.toLowerCase());l.unshift(q);try{localStorage.setItem('matsedel-sok',JSON.stringify(l.slice(0,8)))}catch(e){}}
function sokPh(){const nx=nextWeeks(2)[1];const top=groupDishes(allMeals().filter(x=>x.s==='m'&&x.y>=NOW.y-1)).filter(okSuggest)[0];const ings=ING.map(([n,rx])=>[n,allMeals().filter(x=>rx.test(x.t.toLowerCase())).length]).sort((a,b)=>b[1]-a[1]);
  return `T.ex. v. ${nx.w}, ${top?top.t.toLowerCase():'tacos'} eller ${ings[0]?ings[0][0].toLowerCase():'kyckling'}`;}
function drawSok(){
  const out=$('#sres');const q=searchQ.trim().toLowerCase();
  const setQ=s=>{searchQ=s;$('#q').value=s;pushRecent(s);drawSok();const sc=document.querySelector('.sokcard');if(sc)sc.scrollIntoView({block:'start'});};
  if(!q){
    if($('#arkTb')){out.innerHTML='';return;}
    const rec=recentSearches();let h='';
    if(rec.length)h+=`<details class="card arkd"><summary>Senaste sökningar</summary><div class="wrapchips" style="margin-top:8px">${rec.map(s=>`<button class="chip" data-q="${esc(s)}">${esc(s)}</button>`).join('')}</div></details>`;
    h+=`<details class="card arkd"><summary>Välj vecka</summary><div class="wpick" style="margin-top:8px">${[...Array(52)].map((_,i)=>`<button class="wp${i+1===NOW.w?' on':''}" data-q="v. ${i+1}">${i+1}</button>`).join('')}</div></details>`;
    out.innerHTML=h;out.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>setQ(b.dataset.q));return;}
  const m=q.match(/^(?:v(?:ecka)?\.?\s*)?(\d{1,2})$/);
  if(m){
    const w=+m[1];const ws=allWeeks().filter(o=>o.w===w&&o.m.length);
    let h=`<p class="hint">Vecka ${w} · ${ws.length} år med matsedel</p>`;
    for(const o of ws){
      h+=`<div class="card yearblock"><div class="yh"><h3>${o.y} </h3><span class="muted small">${fmtRange(o.y,o.w)}</span></div><div class="ywk">`;
      for(let d=0;d<7;d++){const ms=o.m.filter(x=>x[0]===d&&x[1]==='m');const f=festFor(o.y,o.w,d,o);
        h+=`<div class="ywr"><span class="dn">${DAYS3[d]}</span><span class="ywt">${festLbl(f)}${ms.length?ms.map(x=>canWrite?`<button class="pdish" data-dact="${esc(x[2])}" data-c="${x[3]||''}">${mealHTML(x)}</button>`:mealHTML(x)).join(' / '):(f?'':'<span class="muted">–</span>')}</span></div>`;}
      h+=`</div></div>`;
    }
    out.innerHTML=h;return;
  }
  {let dd=0,mm=0,mt;
    if((mt=q.match(/^(\d{1,2})\s*[\/.\-]\s*(\d{1,2})$/))){dd=+mt[1];mm=+mt[2];}
    else if((mt=q.match(/^(\d{1,2})\.?\s*([a-zåäö]{3,9})\.?$/))){dd=+mt[1];mm=MON.findIndex(n=>n===mt[2]||n.slice(0,3)===mt[2].slice(0,3)&&n.startsWith(mt[2]))+1;}
    else if((mt=q.match(/^([a-zåäö]{3,9})\.?\s*(\d{1,2})$/))){dd=+mt[2];mm=MON.findIndex(n=>n===mt[1]||n.slice(0,3)===mt[1].slice(0,3)&&n.startsWith(mt[1]))+1;}
    if(dd>=1&&dd<=31&&mm>=1&&mm<=12){
      const rows=dateRows(mm,dd);
      let h=`<button type="button" class="card dcard" data-datepop="${mm}-${dd}"><span><b>${dd} ${MON[mm-1]}</b><br><span class="muted small">${rows.length} år med matsedel</span></span><span class="muted">Visa ›</span></button>`;
      out.innerHTML=h;out.querySelector('[data-datepop]').onclick=e=>{const [m2,d2]=e.currentTarget.dataset.datepop.split('-').map(Number);datePop(m2,d2);};return;}}
  const words=q.split(/\s+/).filter(Boolean);
  const base=allMeals().filter(x=>{const s=(x.t+' '+(x.tb||[]).join(' ')+' '+(x.sa||[]).join(' ')+' '+(x.gr||[]).join(' ')).toLowerCase();return words.every(wd=>s.includes(wd));});
  const years=[...new Set(base.map(x=>x.y))].sort((a,b)=>b-a);const cc={};for(const x of base)cc[x.c]=(cc[x.c]||0)+1;
  const hits=base.filter(x=>(sokCat===null||x.c===sokCat)&&(sokYear===null||x.y===sokYear));
  let groups=groupDishes(hits);{const am=allMeals();if(!window._famAll||window._famAll.n!==am.length){const mp=new Map();for(const x of am){if(x.s!=='m')continue;const k=famOf(mealName(x)).key;(mp.get(k)||mp.set(k,[]).get(k)).push(x);}window._famAll={n:am.length,mp};}for(const g of groups){const a=window._famAll.mp.get(g.key);if(a&&a.length>=g.n){g.all=a;g.n=a.length;g.last=a.reduce((m,x)=>(x.y*100+x.w+x.d/10>m.y*100+m.w+m.d/10?x:m),a[0]);}}groups.sort((a,b)=>b.n-a.n);}const lk=g=>g.last.y*1000+g.last.w*10+g.last.d;
  if(sokSort==='recent')groups.sort((a,b)=>lk(b)-lk(a));else if(sokSort==='old')groups.sort((a,b)=>lk(a)-lk(b));
  let h=`<div class="sokfilt"><div class="wrapchips"><button class="chip${sokCat===null?' on':''}" data-sc="">Alla</button>${CAT_ORDER.filter(c=>c&&cc[c]).map(c=>`<button class="chip${sokCat===c?' on':''}" data-sc="${c}">${CAT_ICON[c]} ${CATS[c]}</button>`).join('')}</div>
  <div class="sortrow"><span><select id="sy" aria-label="År"><option value="">Alla år</option>${years.map(y=>`<option value="${y}"${sokYear===y?' selected':''}>${y}</option>`).join('')}</select></span><span><select id="ss" aria-label="Sortering"><option value="count">Mest lagade</option><option value="recent">Senast lagade</option><option value="old">Längst sedan vi åt</option></select></span></div></div>`;
  {const nh=hits.filter(x=>words.every(wd=>x.t.toLowerCase().includes(wd)));const S=groups.length===1?groups[0].all:(nh.length?nh:hits);if(S.length){const k=x=>x.y*1000+x.w*10+x.d;const so=[...S].sort((a,b)=>k(a)-k(b));const f=so[0],l=so[so.length-1];
    h+=`<div class="card sokcnt"><div class="sc-n">${S.length} ${S.length===1?'gång':'gånger'}</div><div class="muted small">${f.y===l.y&&f.w===l.w?'vecka '+l.w+' '+l.y:'första gången '+f.y+' · senast v. '+l.w+' '+l.y}${nh.length?'':' · träffar i ingredienser'}</div></div>`;}}
  h+=`<p class="hint">${groups.length} ${groups.length===1?'rätt':'olika rätter'}</p><div class="card">`;
  for(const g of groups.slice(0,150))h+=dishRow(g,true);
  if(!groups.length)h+=`<div class="muted small">Inget hittades. Prova ett kortare ord${sokCat!==null||sokYear!==null?' eller ta bort filtren':''}.</div>`;
  out.innerHTML=h+`</div>`;
  $('#ss').value=sokSort;$('#ss').onchange=e=>{sokSort=e.target.value;drawSok();};
  $('#sy').onchange=e=>{sokYear=e.target.value?+e.target.value:null;drawSok();};
  out.querySelectorAll('[data-sc]').forEach(b=>b.onclick=()=>{sokCat=b.dataset.sc===''?null:b.dataset.sc;drawSok();});
  if($('#arkW')){const bySlug=new Map(groups.map(g=>[slug(g.key),g]));out.querySelectorAll('.res .link').forEach(b=>b.addEventListener('click',e=>{const g=bySlug.get(b.dataset.key);if(!g)return;e.preventDefault();e.stopPropagation();dishPop(g);},true));}
}
function dishPop(g){
  const list=[...g.all].sort((a,b)=>(b.y*1000+b.w*10+b.d)-(a.y*1000+a.w*10+a.d));const l=list[0];const by={};for(const x of list)(by[x.y]=by[x.y]||[]).push(x);
  const r=rateOf(g.key);
  const bg=sheet(`<div class="pophead"><div class="ptitle" style="text-align:left;font-size:20px">${esc(g.t)}</div><button data-close aria-label="Stäng">✕</button></div>
  <p class="muted small" style="margin:-4px 2px 10px">${g.n} ${g.n===1?'gång':'gånger'} · senast ${DAYS3[l.d].toLowerCase()} v. ${l.w} ${l.y}${r==='fav'?' · <span class="favlbl">favorit</span>':''}</p>
  ${(r==='fav'||r==='ok')?`<button class="btn primary" id="toRec" style="width:100%;justify-content:center;margin-bottom:10px">Öppna i kokboken</button>`:''}${recCardBox(g.t)}<div class="popyr" style="margin-top:12px">${Object.keys(by).sort((a,b)=>b-a).map(y=>`<div class="pr"><span class="dn" style="width:38px;font-weight:700;color:var(--head)">${y}</span><span style="display:flex;flex-wrap:wrap;gap:5px">${by[y].map(x=>`<button class="wchip${pk(g.key,x)}" data-go="v-${x.y}-${x.w}" data-hd="${x.d}" data-hk="${slug(g.key)}">${DAYS3[x.d].toLowerCase()} v. ${x.w}</button>`).join('')}</span></div>`).join('')}</div>
`,g.t);
  bg.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>{arkRestore=window.scrollY;bg.remove();},true));
  wireRecBox(bg);const tr=bg.querySelector('#toRec');if(tr)tr.onclick=()=>{arkRestore=window.scrollY;bg.remove();forceRec=true;go(slug(g.key));setTimeout(()=>{forceRec=false;},500);};}
//  arkivets veckovy och årskrönikan
function renderArkivWeek(v){
  const {y,w}=route;const W=getWeek(y,w);const mon=isoMonday(y,w);
  setHeader(`Vecka ${w}`,`${y} · ${fmtRange(y,w)}`);
  const prev=w>1?[y,w-1]:[y-1,weeksInYear(y-1)],next=w<weeksInYear(y)?[y,w+1]:[y+1,1];
  let h=`<div class="navrow"><button class="btn" data-go="aw-${prev[0]}-${prev[1]}" data-rep>‹ v. ${prev[1]}</button><button class="btn ghost" data-go="arkiv">${y}</button><button class="btn" data-go="aw-${next[0]}-${next[1]}" data-rep>v. ${next[1]} ›</button></div>`;
  
  h+=`<div class="card aweek">`;
  for(let d=0;d<7;d++){const ms=W?W.m.filter(x=>x[0]===d):[];const mains=ms.filter(x=>x[1]==='m');const f=festFor(y,w,d,W);const dt=addDays(mon,d);const note=W&&W.n?W.n[d]:'';
    h+=`<div class="awd${festCls(f)}"><div class="awh"><b>${DAYN[d]}</b><span class="muted small">${dt.getUTCDate()} ${MONS[dt.getUTCMonth()]}${note?' · '+esc(note):''}</span></div>${festLbl(f)}`;
    if(!mains.length)h+=`<div class="muted">–</div>`;
    for(const x of mains)h+=`<div class="awm">${x[3]?dot(x[3]):'<span class="dot none"></span>'}<span class="awt">${canWrite?`<button class="pdish" data-dact="${esc(x[2])}" data-c="${x[3]||''}">${mealHTML(x)}</button>`:mealHTML(x)}</span></div>`;
    for(const x of ms.filter(x=>x[1]!=='m'))h+=`<div class="small muted awx">${x[1]==='p'?'📝 ':SLOT_N[x[1]]+' · '}${esc(x[2])}</div>`;
    h+=`</div>`;}
  h+=`</div>`;
  if(!W||!W.m.length)h+=`<p class="hint">Ingen matsedel sparad för den här veckan.</p>`;
  else if(canWrite){if(W.m.some(x=>x[1]==='m'))h+=`<button type="button" class="btn primary cw-open" data-cwsrc="${y}-${w}">Planera en vecka så här</button>`; /* kopiera-vecka.js */
    h+=`<p class="hint">Tryck på en rätt för att lägga den i er planering.</p>`;}
  v.innerHTML=h;
}
function kronBody(Y){
  const all=allMeals().filter(x=>x.s==='m');const ym=all.filter(x=>x.cy===Y); // kalenderår, inte veckoår
  if(!ym.length)return '';
  const groups=groupDishes(all);const yg=groupDishes(ym.filter(x=>!isOuting(x))).filter(g=>!isOuting(g));
  const first=g=>g.all.reduce((m,x)=>Math.min(m,x.cy),1e9);
  const nykom=groups.filter(g=>realNew(g)&&first(g)===Y).map(g=>({g,n:g.all.filter(x=>x.cy===Y).length})).sort((a,b)=>b.n-a.n);
  let streak=null;
  for(const g of yg){if(g.c==='ö'||NOSUGGEST.test(g.t))continue;const wk=[...new Set(g.all.map(x=>x.w))].sort((a,b)=>a-b);let run=1,bs=wk[0],best=[1,wk[0],wk[0]];
    for(let i=1;i<wk.length;i++){if(wk[i]===wk[i-1]+1){run++;}else{run=1;bs=wk[i];}if(run>best[0])best=[run,bs,wk[i]];}
    if(!streak||best[0]>streak.n||(best[0]===streak.n&&g.n>streak.g.n))streak={g,n:best[0],a:best[1],b:best[2]};}
  const SEAS=[['Vinter',[0,1,11]],['Vår',[2,3,4]],['Sommar',[5,6,7]],['Höst',[8,9,10]]]; // utan emojis: färg är för högtider
  const perS=SEAS.map(([n,ms])=>{const gg=groupDishes(ym.filter(x=>ms.includes(x.cm))).filter(okSuggest);return [n,gg[0]];});
  const FRX=/födelsedag|fyller|kalas|årsdag|bröllop|julafton|nyårsafton|påskafton|midsommarafton|fest|jubileum|examen|student|dop/i;
  const fests=[];for(const W of allWeeks().filter(o=>Math.abs(o.y-Y)<=1).sort((a,b)=>a.y-b.y||a.w-b.w))for(let d=0;d<7;d++){if(addDays(isoMonday(W.y,W.w),d).getUTCFullYear()!==Y)continue;let f=festFor(W.y,W.w,d,W);if(f&&f.hol&&!f.major)f=null;if(f&&f.hol&&!W.m.some(x=>x[0]===d&&x[1]==='m'))f=null;const note=W.n&&W.n[d];
    if(f||(note&&FRX.test(note))){const ms=W.m.filter(x=>x[0]===d&&x[1]==='m');const dt=addDays(isoMonday(W.y,W.w),d);fests.push({ic:f?f.ic:'🎉',t:f?(f.t||FEST_NAME[f.ic]):note,dish:ms.length?ms.map(mealHTML).join(' / '):(()=>{const hm=holMealOn(dt.toISOString().slice(0,10));return hm?esc(hm.dn.slice(0,3).join(', '))+(hm.dn.length>3?' …':''):'';})(),dt,y:W.y,w:W.w});}}
  const wkCount=y=>allWeeks().filter(o=>o.y===y&&o.m.some(x=>x[1]==='m')).length;
  const prev=all.filter(x=>x.cy===Y-1);const wY=wkCount(Y)||1,wP=wkCount(Y-1)||1;
  const cnt=l=>{const o={};for(const x of l)o[x.c]=(o[x.c]||0)+1;return o;};const cY=cnt(ym),cP=cnt(prev);
  const kys=[...new Set(all.map(x=>x.cy))].sort((a,b)=>b-a);
  let h=`<div class="card kronhero"><div class="kh-y">${Y}</div><div class="kh-stats"><button type="button" class="kh-b" data-kl="mid"><b>${ym.filter(x=>!isOuting(x)).length}</b><span>middagar ›</span></button><button type="button" class="kh-b" data-kl="uni"><b>${yg.length}</b><span>unika rätter ›</span></button><button type="button" class="kh-b" data-kl="nya"><b>${nykom.length}</b><span>nykomlingar ›</span></button></div></div>`;
  h+=`<h2 class="sectiontitle">🌱 Årets nykomlingar</h2><p class="hint" style="margin-top:-6px">Rätter ni lagade för första gången ${Y}</p>${nykom.length?`<div class="wrapchips knew">${nykom.map((o,i)=>`<button class="chip kchip${i>=8?' kx':''}" data-kd="${esc(o.g.t)}" data-c="${esc(o.g.c||'')}"><span class="dot c-${o.g.c||''}"></span>${esc(o.g.t)}${o.n>1?`<span class="n">${o.n}</span>`:''}</button>`).join('')}</div>${nykom.length>8?`<button type="button" class="stl-more" data-kmore>Visa alla ${nykom.length} ›</button>`:''}`:'<div class="card muted small">Inga nya rätter i år.</div>'}`;
  h+=`<h2 class="sectiontitle">🗓️ Mest lagat per säsong</h2><div class="kgrid">${perS.map(([n,g])=>`<${g?`button data-kd="${esc(g.t)}" data-c="${esc(g.c||'')}"`:'div'} class="kseas"><span class="small muted">${n}</span><b>${g?esc(g.t):'–'}</b>${g?`<span class="small muted">${g.n} gånger</span>`:''}</${g?'button':'div'}>`).join('')}</div>`;
  h+=`<h2 class="sectiontitle">🍽 Årets festmiddagar</h2>${fests.length?`<div class="card">${fests.map(f=>`<button class="festrow2" data-go="aw-${f.y}-${f.w}"><span class="fi">${f.ic}</span><span><b>${esc(f.t)}</b><span class="small muted"> · ${f.dt.getUTCDate()} ${MONS[f.dt.getUTCMonth()]}</span><div class="small">${f.dish||'<span class="muted">Ingen middag sparad</span>'}</div></span></button>`).join('')}</div>`:'<div class="card muted small">Inga firanden sparade. Markera en dag som firande när du planerar så hamnar den här.</div>'}`;
  if(prev.length){h+=`<h2 class="sectiontitle">📊 Jämfört med ${Y-1}</h2><p class="hint" style="margin-top:-6px">Middagar per vecka med matsedel, så att halva år går att jämföra</p><div class="card">`;
    for(const c of CAT_ORDER.filter(c=>c&&c!=='ö'&&(cY[c]||cP[c]))){const a=(cY[c]||0)/wY,b=(cP[c]||0)/wP;const pct=b?Math.round((a/b-1)*100):null;
      h+=`<div class="cmprow"><span class="dot c-${c}"></span><span class="cn">${CATS[c]}</span><span class="small muted">${a.toFixed(1)} mot ${b.toFixed(1)}/v</span><span class="pct ${pct===null?'':pct>0?'up':pct<0?'down':''}">${pct===null?'ny':(pct>0?'+':'')+pct+' %'}</span></div>`;}
    h+=`</div>`;}
  return h;
}
function kronYears(){return [...new Set(allMeals().filter(x=>x.s==='m').map(x=>x.cy))].sort((a,b)=>b-a);}
function kronLists(Y,kind){const all=allMeals().filter(x=>x.s==='m');const ym=all.filter(x=>x.cy===Y&&!isOuting(x));
  if(kind==='mid'){const G=groupDishes(ym).filter(g=>!isOuting(g));listPop(`${ym.length} middagar`,`Det här åt ni ${Y} – mest först`,lpRank(G),Y);return;}
  if(kind==='uni'){const G=groupDishes(ym).filter(g=>!isOuting(g));listPop(`${G.length} unika rätter`,`Varje rätt räknas en gång · ${Y}`,lpRank(G),Y);return;}
  const groups=groupDishes(all);const first=g=>g.all.reduce((m,x)=>Math.min(m,x.cy),1e9);
  const L=groups.filter(g=>realNew(g)&&first(g)===Y).map(g=>({...g,n:g.all.filter(x=>x.cy===Y).length})).sort((a,b)=>b.n-a.n);
  listPop(`${L.length} nykomlingar`,`Rätter ni lagade för första gången ${Y}`,L.length?lpRank(L):'<p class="hint">Inga nya rätter.</p>',Y);}
function kronWire(el,Y,onLeave){
  el.querySelectorAll('[data-kd]').forEach(b=>b.onclick=()=>dishAct(b.dataset.kd,b.dataset.c||'',{y:Y}));
  el.querySelectorAll('[data-kl]').forEach(b=>b.onclick=()=>kronLists(Y,b.dataset.kl));
  el.querySelectorAll('[data-kmore]').forEach(b=>b.onclick=()=>{const w=b.previousElementSibling;if(w)w.classList.add('open');b.remove();});
  el.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>{if(onLeave)onLeave();},true));}
function renderKronika(v){
  const Y=route.y;const ym=allMeals().filter(x=>x.s==='m'&&x.cy===Y&&!isOuting(x)); // restaurangbesök räknas inte, som i kortet och Statistik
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
