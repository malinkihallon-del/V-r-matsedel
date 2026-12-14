/* Önska middag: önskelista, favoriter att bläddra bland (med kökfilter) och arkiv */
let onTab='onsk',onKok='',onQ='',onMore=20;const onKeep=new Map(),onOrder=[];// urbockade önskningar står kvar på sin plats tills man lämnar sidan
const ON_KOK={sve:'Husmanskost',ita:'Italienskt',mex:'Tex-Mex',thai:'Thai',indiskt:'Indiskt',japkor:'Asiatiskt',kina:'Asiatiskt',eng:'Brittiskt',usa:'Amerikanskt',fra:'Franskt',medel:'Medelhavet'};
const onKokOf=g=>ON_KOK[g.k]||'Övrigt';
function onReset(){onTab='onsk';onKok='';onQ='';onMore=20;onKeep.clear();onOrder.length=0;}
function onOrderSync(){for(const x of (home.soon||[]).filter(soonIsWish)){const k=x.t.toLowerCase();if(!onOrder.includes(k))onOrder.push(k);}}
const onSub=x=>[x.by&&!fbMine(x.by)?fbNm(x.by)+' önskar':'',x.src==='ai'?'Förslag från planeraren':x.sn||'',x.note||''].filter(Boolean).join(' · ');
function onskaCardHTML(){return `<button type="button" class="on-card" data-onska><span class="on-ic">💡</span><span class="on-t"><b>Önska middag</b><small>Bläddra bland rätter vi lagat och önska</small></span><span class="on-ch">›</span></button>`;}
function onDishes(){
  const rk={fav:0,ok:1};
  return mainGroups().filter(g=>okSuggest(g)&&(rateOf(g.key)==='fav'||rateOf(g.key)==='ok')).sort((a,b)=>rk[rateOf(a.key)]-rk[rateOf(b.key)]||b.n-a.n||a.t.localeCompare(b.t,'sv'));
}
// närmaste kommande dag då rätten står i matsedeln
function onPlannedMap(){const m=new Map();const nk=NOW.y*100+NOW.w,td=isoDay();
  for(const x of allMeals()){if(x.s!=='m'||x.y*100+x.w<nk)continue;const iso=isoDay(addDays(isoMonday(x.y,x.w),x.d));if(iso<td)continue;const k=famOf(mealName(x)).key;const o=m.get(k);if(!o||iso<o.iso)m.set(k,{iso,y:x.y,w:x.w,d:x.d});}
  return m;}
const onDayLbl=p=>{const d=addDays(isoMonday(p.y,p.w),p.d);return DAYN[p.d].slice(0,3)+' '+d.getDate()+' '+MONS[d.getMonth()].toLowerCase().slice(0,3);};
function onRow(t,c,sub,id,pm){const x=id?home.soon.find(z=>z.id===id):null;const on=id?!!(x&&soonIsWish(x)):wishOn(t);
  const p=on&&canWrite&&pm?pm.get(famOf(t).key):null;
  const pill=p?`<button type="button" class="on-pl" data-onweek="${p.y}-${p.w}">📅 ${esc(onDayLbl(p))}</button>`:'';
  const cal=on&&canWrite&&!p&&pm?`<button type="button" class="on-cal" data-onplan="${esc(t)}" data-c="${esc(c||'')}" aria-label="Planera in ${esc(t)}">📅</button>`:'';
  return `<div class="on-row${p?' pl':''}">${dartHTML(t,c||'','wr-art')}<div class="on-dt"><b>${esc(t)}</b>${sub?`<small>${esc(sub)}</small>`:''}${pill}</div><button type="button" class="on-w${on?' d':''}" data-onw="${esc(t)}" data-c="${esc(c||'')}"${id?` data-id="${id}"`:''}>${on?'✓ Önskad':'Önska'}</button>${cal}</div>`;}
function onKokChips(all){const cnt=new Map();for(const g of all)cnt.set(onKokOf(g),(cnt.get(onKokOf(g))||0)+1);
  const ks=[...cnt.entries()].sort((a,b)=>(a[0]==='Övrigt')-(b[0]==='Övrigt')||b[1]-a[1]).map(e=>e[0]);
  return `<div class="on-chips on-kok"><button type="button" class="chip${onKok?'':' on'}" data-onkok="">Alla</button>${ks.map(k=>`<button type="button" class="chip${onKok===k?' on':''}" data-onkok="${esc(k)}">${esc(k)}</button>`).join('')}</div>`;}
function onListHTML(){
  if(onTab==='onsk'){onOrderSync();const m=new Map();for(const x of (home.soon||[]).filter(soonIsWish))m.set(x.t.toLowerCase(),{t:x.t,c:x.c,sub:onSub(x),id:x.id});for(const [k,o] of onKeep)if(!m.has(k))m.set(k,o);
    const rows=onOrder.filter(k=>m.has(k)).map(k=>m.get(k));const pm=canWrite?onPlannedMap():null;
    return rows.length?rows.map(o=>onRow(o.t,o.c,o.sub,o.id,pm)).join(''):`<p class="hint">Önskelistan är tom. Tryck Önska på en rätt så hamnar den här.</p>`;}
  const q=onQ.trim().toLowerCase();
  const all=onDishes().filter(g=>(!onKok||onKokOf(g)===onKok)&&(!q||g.t.toLowerCase().includes(q)));
  if(!all.length)return `<p class="hint">${q?'Inga rätter matchar sökningen.':'Inga rätter här än. Betygsätt middagar så dyker de upp.'}</p>`;
  const sh=all.slice(0,onMore);
  return sh.map(g=>onRow(g.t,g.c,`Lagad ${g.n} ${g.n===1?'gång':'gånger'} · ${rateOf(g.key)==='fav'?'❤️ Jättegott':'👍 Bra'}`)).join('')+(all.length>sh.length?`<button type="button" class="btn on-more" data-onmore>Visa fler (${all.length-sh.length})</button>`:'');
}
function onUnwish(x){onKeep.set(x.t.toLowerCase(),{t:x.t,c:x.c,sub:onSub(x),id:(x.wf||x.src||x.link)?x.id:''});
  if(x.wf||x.src||x.link){delete x.w;delete x.wf;delete x.by;delete x.at;}else home.soon=home.soon.filter(z=>z!==x);saveHome('soon',true);}
function renderOnska(v){
  setHeader('Önska middag','Bläddra och önska');
  const draw=()=>{const y0=window.scrollY;
    v.innerHTML=`<div class="segtabs"><button type="button" class="seg${onTab==='onsk'?' on':''}" data-ontab="onsk">Önskelistan</button><button type="button" class="seg${onTab==='lagat'?' on':''}" data-ontab="lagat">Våra favoriter</button><button type="button" class="seg${onTab==='ark'?' on':''}" data-ontab="ark">Arkiv</button></div>
    ${onTab==='lagat'?`${onKokChips(onDishes())}
    <input class="on-s" id="onQ" type="search" placeholder="Sök, t.ex. lax eller gryta" value="${esc(onQ)}" autocomplete="off" enterkeyhint="search">`:''}
    ${onTab==='onsk'?'<button type="button" class="on-own" data-onown>＋ Egen önskan</button>':''}
    ${onTab==='ark'?'<div id="onArk" class="on-ark"></div>':`<div id="onList">${onListHTML()}</div>`}
    `;
    if(onTab==='ark'){renderArkiv(v.querySelector('#onArk'));setHeader('Önska middag','Bläddra och önska');}
    window.scrollTo(0,y0);};
  const redrawList=()=>{v.querySelector('#onList').innerHTML=onListHTML();};
  v.onclick=e=>{const t=e.target;let b;
    if(b=t.closest('[data-ontab]')){onTab=b.dataset.ontab;onMore=20;draw();return;}
    if(b=t.closest('[data-onkok]')){onKok=b.dataset.onkok;onMore=20;draw();return;}
    if(t.closest('[data-onmore]')){onMore+=20;redrawList();return;}
    if(b=t.closest('[data-onweek]')){go('v-'+b.dataset.onweek);return;}
    if(b=t.closest('[data-onplan]')){openPlanPicker(b.dataset.onplan,b.dataset.c||'',{noSoon:true});return;}
    if(t.closest('[data-onown]')){wishSimple();const bg=[...document.querySelectorAll('.sheetbg')].pop();if(bg){const r=bg.remove;bg.remove=function(){r.call(this);if(v.querySelector('#onList'))redrawList();};}return;}
    if(b=t.closest('[data-onw]')){const n=b.dataset.onw,id=b.dataset.id;
      const x=id?home.soon.find(z=>z.id===id):home.soon.find(z=>z.t.toLowerCase()===n.toLowerCase());
      onOrderSync();
      if(x&&soonIsWish(x)){onUnwish(x);toast('Borttagen från önskelistan');}
      else if(x){x.w=1;x.wf=1;if(meId&&(!meOwner||!fbUser))x.by=meId;x.at=new Date().toISOString();saveHome('soon',true);toast(n+' är önskad 💭');}
      else if(soonAdd(n,b.dataset.c||'')){saveHome('soon',true);toast(n+' är önskad 💭');}
      redrawList();}};
  v.oninput=e=>{if(e.target.id==='onQ'){onQ=e.target.value;onMore=20;v.querySelector('#onList').innerHTML=onListHTML();}};
  draw();
}
