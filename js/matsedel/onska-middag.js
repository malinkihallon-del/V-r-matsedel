/* Önska middag: bläddra bland rätter ni lagat och sparad inspiration, och tryck Önska */
let onTab='onsk',onFilt='all',onQ='',onMore=40;const onKeep=new Map(),onOrder=[];// urbockade önskningar står kvar tills man lämnar sidan
window.addEventListener('hashchange',()=>{if(location.hash!=='#onska'){onKeep.clear();onOrder.length=0;onTab='onsk';}});
function onOrderSync(){for(const x of (home.soon||[]).filter(soonIsWish)){const k=x.t.toLowerCase();if(!onOrder.includes(k))onOrder.push(k);}}
const onSub=x=>[x.by&&!fbMine(x.by)?fbNm(x.by)+' önskar':'',x.src==='ai'?'Förslag från planeraren':x.sn||'',x.note||''].filter(Boolean).join(' · ');
function onskaCardHTML(){return `<button type="button" class="on-card" data-onska><span class="on-ic">💡</span><span class="on-t"><b>Önska middag</b><small>Bläddra bland rätter vi lagat och önska</small></span><span class="on-ch">›</span></button>`;}
function onDishes(){
  const rk={fav:0,ok:1};
  return mainGroups().filter(g=>okSuggest(g)&&(rateOf(g.key)==='fav'||rateOf(g.key)==='ok')).sort((a,b)=>rk[rateOf(a.key)]-rk[rateOf(b.key)]||b.n-a.n||a.t.localeCompare(b.t,'sv'));
}
function onRow(t,c,sub,id){const on=id?!!(home.soon.find(x=>x.id===id)&&soonIsWish(home.soon.find(x=>x.id===id))):wishOn(t);
  return `<div class="on-row">${dartHTML(t,c||'','wr-art')}<div class="on-dt"><b>${esc(t)}</b>${sub?`<small>${esc(sub)}</small>`:''}</div><button type="button" class="on-w${on?' d':''}" data-onw="${esc(t)}" data-c="${esc(c||'')}"${id?` data-id="${id}"`:''}>${on?'✓ Önskad':'Önska'}</button></div>`;}
function onListHTML(){
  if(onTab==='onsk'){onOrderSync();const m=new Map();for(const x of (home.soon||[]).filter(soonIsWish))m.set(x.t.toLowerCase(),{t:x.t,c:x.c,sub:onSub(x),id:x.id});for(const [k,o] of onKeep)if(!m.has(k))m.set(k,o);
    const rows=onOrder.filter(k=>m.has(k)).map(k=>m.get(k));
    return rows.length?rows.map(o=>onRow(o.t,o.c,o.sub,o.id)).join('')+(canWrite?'<button type="button" class="btn on-more" data-onlist>Planera från önskelistan</button>':''):`<p class="hint">Önskelistan är tom. Tryck Önska på en rätt så hamnar den här.</p>`;}
  const q=onQ.trim().toLowerCase();
  const all=onDishes().filter(g=>(onFilt==='all'||rateOf(g.key)===onFilt)&&(!q||g.t.toLowerCase().includes(q)));
  if(!all.length)return `<p class="hint">${q?'Inga rätter matchar sökningen.':'Inga rätter med det betyget än. Betygsätt middagar så dyker de upp här.'}</p>`;
  const sh=all.slice(0,onMore);
  return sh.map(g=>onRow(g.t,g.c,`Lagad ${g.n} ${g.n===1?'gång':'gånger'} · ${rateOf(g.key)==='fav'?'❤️ Jättegott':'👍 Bra'}`)).join('')+(all.length>sh.length?`<button type="button" class="btn on-more" data-onmore>Visa fler (${all.length-sh.length})</button>`:'');
}
function renderOnska(v){
  setHeader('Önska middag','Bläddra och önska');
  const nL=onDishes().length,nI=(home.soon||[]).filter(x=>x.src||x.link).length;
  const draw=()=>{const y0=window.scrollY;
    v.innerHTML=`<div class="segtabs"><button type="button" class="seg${onTab==='onsk'?' on':''}" data-ontab="onsk">Önskelistan</button><button type="button" class="seg${onTab==='lagat'?' on':''}" data-ontab="lagat">Våra favoriter</button><button type="button" class="seg${onTab==='ark'?' on':''}" data-ontab="ark">Arkiv</button></div>
    ${onTab==='lagat'?`<div class="on-chips"><button type="button" class="chip${onFilt==='all'?' on':''}" data-onf="all">Alla bra</button><button type="button" class="chip${onFilt==='fav'?' on':''}" data-onf="fav">❤️ Jättegoda</button><button type="button" class="chip${onFilt==='ok'?' on':''}" data-onf="ok">👍 Bra</button></div>
    <input class="on-s" id="onQ" type="search" placeholder="Sök, t.ex. lax eller gryta" value="${esc(onQ)}" autocomplete="off" enterkeyhint="search">`:''}
    ${onTab==='onsk'?'<button type="button" class="on-own" data-onown>＋ Egen önskan</button>':''}
    ${onTab==='ark'?'<div id="onArk" class="on-ark"></div>':`<div id="onList">${onListHTML()}</div>`}
    `;
    if(onTab==='ark'){renderArkiv(v.querySelector('#onArk'));setHeader('Önska middag','Bläddra och önska');}
    window.scrollTo(0,y0);};
  const redrawList=()=>{v.querySelector('#onList').innerHTML=onListHTML();};
  v.onclick=e=>{const t=e.target;let b;
    if(b=t.closest('[data-ontab]')){onTab=b.dataset.ontab;onMore=40;draw();return;}
    if(b=t.closest('[data-onf]')){onFilt=b.dataset.onf;onMore=40;draw();return;}
    if(t.closest('[data-onmore]')){onMore+=40;redrawList();return;}
    if(t.closest('[data-onown]')){wishSimple();const bg=[...document.querySelectorAll('.sheetbg')].pop();if(bg){const r=bg.remove;bg.remove=function(){r.call(this);if(v.querySelector('#onList'))redrawList();};}return;}
    if(t.closest('[data-onlist]')){go('prova');return;}
    if(b=t.closest('[data-onw]')){const n=b.dataset.onw,id=b.dataset.id;
      const x=id?home.soon.find(z=>z.id===id):home.soon.find(z=>z.t.toLowerCase()===n.toLowerCase());
      onOrderSync();
      if(x&&soonIsWish(x)){onKeep.set(x.t.toLowerCase(),{t:x.t,c:x.c,sub:onSub(x),id:(x.src||x.link)?x.id:''});if(x.src||x.link){delete x.by;delete x.at;}else home.soon=home.soon.filter(z=>z!==x);saveHome('soon',true);toast('Borttagen från önskelistan');}
      else if(x){x.by=meId||'malin';x.at=new Date().toISOString();saveHome('soon',true);toast(n+' är önskad 💭');}
      else if(soonAdd(n,b.dataset.c||'')){saveHome('soon',true);toast(n+' är önskad 💭');}
      redrawList();}};
  v.oninput=e=>{if(e.target.id==='onQ'){onQ=e.target.value;onMore=40;v.querySelector('#onList').innerHTML=onListHTML();}};
  draw();
}
