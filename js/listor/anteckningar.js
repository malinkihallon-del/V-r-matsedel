/* Listor: läxor, lappar och inklistring */
function lkSchoolCard(){for(const l of home.lists)if(l.kind==='laxa')lkHwNorm(l);const H=home.lists.filter(x=>x.kind==='hand'),X=home.lists.find(x=>x.kind==='laxa');if(!H.length&&!X)return '';
  const td=lkTd();const ev=[];for(const l of H)for(const e of l.ev||[])if(e.d&&e.d>td)ev.push({l,e});ev.sort((a,b)=>a.e.d.localeCompare(b.e.d));
  const main=H[0];const n=ev.length;
  const info=iso=>{const [y,m,d]=iso.split('-').map(Number);const dt=new Date(y,m-1,d);const t0=new Date(today);t0.setHours(0,0,0,0);const k=Math.round((dt-t0)/864e5);return {d,wd:lkWD[dt.getDay()],mon:lkMON[m-1],k,tag:k===0?'idag':k===1?'i morgon':'om '+k+' dagar'};};
  const card=(go,chip,bg,t,sub,tag)=>`<button type="button" class="lk-sv ev-r" data-lkgo="${go}"><span class="lk-svc" style="background:${bg}">${chip}</span><span class="lk-svb"><b>${t}</b>${sub?`<small>${sub}</small>`:''}</span>${tag?`<em class="${tag==='idag'||tag==='i morgon'?'hot':''}">${tag}</em>`:''}</button>`;
  let o=`<div class="lk-nl lk-sw"><div class="hm-sh"><h3>${main?esc(main.t):'Skolan'}</h3>${main?`<button type="button" class="lk-more" data-lkgo="${main.id}">${n?n+' kommande ':''}›</button>`:''}</div><div class="lk-cards">`;
  if(X&&X.hw&&(X.hw.p||X.hw.s||X.hw.q)&&X.hw.dt!==lkTd())o+=card(X.id,'📚','#E6F1FB',esc(X.hw.p||'Veckans läxa'),esc(X.hw.wk||'Läxa'),'');
  o+=ev.slice(0,3).map(u=>{const f=info(u.e.d);return card(u.l.id,`<b>${f.d}</b><small>${esc(f.mon)}</small>`,u.e.w==='f'?'#EAF3DE':'#FAEEDA',esc(u.e.t),[u.e.w?esc(LK_W[u.e.w]):'',u.e.tk?'🎒 '+esc(u.e.tk):''].filter(Boolean).join(' · '),f.tag);}).join('');
  if(!n&&!(X&&X.hw&&(X.hw.p||X.hw.s||X.hw.q)))o+='<div class="small muted" style="padding:8px 2px">Inget kommande.</div>';
  return o+'</div>'+(canWrite?'<div class="lk-sadd2"><button type="button" data-lknew="laxa">+ Läxa</button><button type="button" data-lknew="hand">+ Händelse</button></div>':'')+'</div>';}
const LK_W={s:'Skolan',f:'Förskolan'};
function lkAddKind(k,name){const l={id:uid(),t:name.slice(0,60),ic:k==='laxa'?'📚':'📅',kind:k,...(k==='laxa'?{hw:lkHwClean(null)}:{ev:[]}),items:[]};home.lists.push(l);lkTodoEnsure().items.push({id:uid(),t:'',ln:l.id});saveHome('lists');return l;}
// ----- Läxor som flik inne i Skola & förskola -----
const lkLaxa=()=>home.lists.find(x=>x.kind==='laxa')||null;
function lkSkSeg(){if(!lkLaxa()&&!canWrite)return '';return `<div class="lk-seg" role="tablist"><button type="button" role="tab" data-sktab="h" class="${lkSkTab==='h'?'on':''}">Händelser</button><button type="button" role="tab" data-sktab="l" class="${lkSkTab==='l'?'on':''}">Läxor</button></div>`;}
function lkSkBind(v){v.querySelectorAll('[data-sktab]').forEach(b=>b.onclick=()=>{const t=b.dataset.sktab;if(t===lkSkTab)return;if(t==='l'&&!lkLaxa()&&canWrite)lkAddKind('laxa','Läxor');lkSkTab=t;keepScroll(()=>render0());});}
function lkSkLaxa(v,l){let X=lkLaxa();if(!X){lkSkTab='h';return renderHand(v,l);}
  renderLaxa(v,X);setHeader(l.t,(X.hw&&X.hw.wk)||'Läxor');v.insertAdjacentHTML('afterbegin',lkSkSeg());lkSkBind(v);lkHdrList(l,()=>keepScroll(()=>render0()));}
function lkEvParse(raw){const L=String(raw||'').replace(/\r/g,'').split('\n').map(x=>x.trim()).filter(Boolean);if(!L.length)return [];
  const hdr=x=>/^(hej|hallå|kära|god |hälsning|mvh|vänliga|välkomna|här kommer)|[!:]$|^[-–•]|nedräkning|kommande|datum/i.test(x);
  const clean=(line,span)=>(line.slice(0,span[0])+' '+line.slice(span[1])).replace(/\b(mån|tis|ons|tors|fre|lör|sön)(dag|d)?\b\.?(\s*den)?/ig,' ').replace(/^[\s:–\-,.;|]+|[\s:–\-,.;|]+$/g,'').replace(/\s{2,}/g,' ');
  const TK=/^(ta med|med sig|ta gärna med|glöm inte)\b[:\s]*(.*)$/i;
  const out=[];let tq=[],run=[],cur=null;
  const pair=()=>{if(tq.length&&run.length){const k=Math.min(tq.length,run.length);const ts=tq.slice(-k);for(let j=0;j<k;j++)if(!run[j].t)run[j].t=ts[j];tq=tq.slice(0,tq.length-k);}};
  for(const line of L){const dm=lkDateFrom(line)||lkRelDate(line);
    if(dm){const t=clean(line,dm.span);const e={t,d:dm.iso,x:[],tk:''};out.push(e);cur=e;if(!t)run.push(e);else{pair();run=[];}continue;}
    const tk=line.match(TK);
    if(run.length){pair();const last=run[run.length-1];run=[];if(!last.t&&!tk){last.t=line;cur=last;continue;}}
    if(tk&&cur){cur.tk=(cur.tk?cur.tk+'; ':'')+tk[2].replace(/[.\s]+$/,'');continue;}
    if(!cur){if(!hdr(line))tq.push(line);continue;}
    cur.x.push(line);}
  pair();
  if(!out.length){const t=L[0].slice(0,120);let tk='';const xs=L.slice(1).filter(l=>{const m=l.match(TK);if(m){tk=m[2].replace(/[.\s]+$/,'');return false;}return true;});return [{id:uid(),t,d:'',x:xs.join('\n'),tk}];}
  if(tq.length)out[0].x.unshift(...tq);
  const strip=t=>String(t||'').replace(/\s*\b(på|i|för|med)?\s*(fsk|förskolan|förskola|skolan)\b\s*/ig,' ').replace(/\s{2,}/g,' ').replace(/^[\s:–\-,.]+|[\s:–\-,.]+$/g,'').trim();
  return out.map(e=>({id:uid(),t:lkTidy(strip(e.t)).slice(0,120),d:e.d,x:e.x.join('\n').slice(0,2000),tk:(e.tk||'').slice(0,300)}));}
let lkEvEd=null,lkEvF='',lkOldOpen=false;
function lkEvPaste(l,rer){lkPaste(rer,{kind:'hand',target:l.id});}
function lkDetect(raw){const L=String(raw||'').split('\n').map(x=>x.trim()).filter(Boolean);const nd=L.filter(x=>lkDateFrom(x)).length;
  const hw=/fr[åa]gor|kapitel|\bsid(\.|orna|a)?\s*\d|läsebok|läs\s+(texten|kapitel|sid|boken)/i.test(raw);
  const ns=L.filter(x=>lkShopParse(x,false)).length;return hw&&nd<=2?'laxa':nd>=1?'hand':ns&&ns>=Math.ceil(L.length/2)?'kop':'todo';}
function lkWho(raw){const f=/förskol|\bfsk\b|avdelning|pedagog/i.test(raw),sc=/\bskol(a|an)\b|\bklass|lärare|fritids|läsebok/i.test(raw);return f&&!sc?'f':sc&&!f?'s':'';}
function lkHandTarget(id){if(id){const t=lkById(id);if(t)return t;}const H=home.lists.filter(x=>x.kind==='hand');return H.find(x=>/skola|förskola/i.test(x.t))||H[0]||null;}
function lkPaste(rer,o){o=o||{};
  const bg=sheet(`<h2>Klistra in</h2><textarea id="pzRaw" rows="9" placeholder="Klistra in vad som helst: ett skolbrev, en läxa, temadagar eller några saker att göra. Appen sorterar åt dig." style="width:100%;box-sizing:border-box"></textarea><button type="button" class="btn primary" id="pzGo" style="width:100%;margin-top:10px">Fortsätt ›</button>${o.manual?'<div class="qesub"><button type="button" class="qelink" id="pzMan">Skriv själv i stället ›</button><span></span></div>':''}`,'Klistra in');
  {const mb=bg.querySelector('#pzMan');if(mb)mb.onclick=()=>{bg.remove();o.manual();};}
  if(o.raw)bg.querySelector('#pzRaw').value=o.raw;
  bg.querySelector('#pzGo').onclick=()=>{const raw=bg.querySelector('#pzRaw').value;if(!raw.trim()){toast('Klistra in något först');return;}bg.remove();lkPastePreview(rer,raw,o.kind||lkDetect(raw),o);};}
function lkPastePreview(rer,raw,kind,o){
  const bg=sheet(`<h2>Det här hittade jag</h2><div class="small muted" id="pzHint" style="margin:-4px 2px 6px"></div><div class="lk-chips pz-k" style="margin:4px 0 10px"></div><div id="pzB"></div><button type="button" class="btn primary" id="pzOk" style="width:100%;margin-top:12px">Lägg in</button><div class="qesub"><button type="button" class="qelink" id="pzBack">‹ Ändra texten</button><button type="button" class="qelink" data-close>Avbryt</button></div>`,'Förhandsvisning');
  const B=bg.querySelector('#pzB');let st={};
  const K={laxa:'📚 Läxa',hand:'📅 Datum & händelser',kop:'🛍️ Att köpa',todo:'✓ Att göra'};
  const draw=()=>{bg.querySelector('#pzHint').textContent='Stämmer det? Rätta direkt i fälten.'+(kind==='hand'?' ▲▼ flyttar ett namn till dagen ovanför eller under.':kind==='kop'?' Skriv butik där den saknas.':'');bg.querySelector('.pz-k').innerHTML=Object.keys(K).map(k=>`<button type="button" data-pk="${k}" class="${k===kind?'on':''}">${K[k]}</button>`).join('');
    bg.querySelectorAll('[data-pk]').forEach(b=>b.onclick=()=>{kind=b.dataset.pk;draw();});
    if(kind==='laxa'){const r=st.laxa||(st.laxa=lkHwParse(raw)||{wk:lkWkNow(),dt:'',p:'',s:'',q:''});const t=home.lists.find(x=>x.kind==='laxa');
      B.innerHTML=`<div class="pz-to">Läggs i <b>${esc(t?t.t:'Läxor')}</b>${t?'':' (skapas nu)'}</div><div class="hw"><label class="hw-l">Vecka</label><input id="pzW" value="${esc(r.wk)}"><label class="hw-l">Kapitel / sidor</label><input id="pzP" value="${esc(r.p)}"><label class="hw-l">Sammanfattning</label><textarea id="pzS" rows="4">${esc(r.s)}</textarea><label class="hw-l">Diskussionsfrågor (en per rad)</label><textarea id="pzQ" rows="5">${esc(r.q)}</textarea></div>`;
      const sv=()=>{r.wk=B.querySelector('#pzW').value;r.p=B.querySelector('#pzP').value;r.s=B.querySelector('#pzS').value;r.q=B.querySelector('#pzQ').value;};B.querySelectorAll('input,textarea').forEach(x=>x.oninput=sv);}
    else if(kind==='hand'){if(!st.hand){st.hand=lkEvParse(raw);st.w=lkWho(raw);}const E=st.hand;const t=lkHandTarget(o.target);
      B.innerHTML=`<div class="pz-to">Läggs i <b>${esc(t?t.t:'Skola & förskola')}</b>${t?'':' (skapas nu)'}</div><div class="small muted" style="margin:8px 2px 4px">Gäller</div><div class="lk-chips" style="margin:0 0 8px">${[['s','Skolan'],['f','Förskolan'],['','Båda']].map(([k,n])=>`<button type="button" data-pw="${k}" class="${st.w===k?'on':''}">${n}</button>`).join('')}</div>
        ${E.map((e,k)=>`<div class="pz-ev"><input type="date" data-pd="${k}" value="${e.d}"><input type="text" data-pt="${k}" maxlength="120" value="${esc(e.t)}" placeholder="Namn saknas" class="${e.t?'':'miss'}"><span class="pz-mv"><button type="button" data-pu="${k}" aria-label="Flytta namnet upp"${k?'':' disabled'}>▲</button><button type="button" data-pn="${k}" aria-label="Flytta namnet ner"${k<E.length-1?'':' disabled'}>▼</button></span><button type="button" class="lk-x" data-px="${k}" aria-label="Ta bort">×</button>${e.tk||e.x?`<div class="pz-sub">${e.tk?'🎒 '+esc(e.tk):''}${e.tk&&e.x?' · ':''}${e.x?esc(e.x.split('\n')[0].slice(0,60))+(e.x.length>60?'…':''):''}</div>`:''}</div>`).join('')||'<div class="small muted">Inga poster.</div>'}`;
      B.querySelectorAll('[data-pw]').forEach(b=>b.onclick=()=>{st.w=b.dataset.pw;draw();});
      B.querySelectorAll('[data-pd]').forEach(x=>x.oninput=()=>{E[+x.dataset.pd].d=x.value;});
      B.querySelectorAll('[data-pt]').forEach(x=>x.oninput=()=>{E[+x.dataset.pt].t=x.value;x.classList.toggle('miss',!x.value.trim());});
      const shift=(k,dir)=>{const n=E.length;let j=k+dir;while(j>=0&&j<n&&E[j].t.trim())j+=dir;
        if(j<0||j>=n){const a=E[k],b=E[k+dir];if(!b)return;[a.t,b.t]=[b.t,a.t];draw();return;}
        for(let i=j;i!==k;i-=dir)E[i].t=E[i-dir].t;E[k].t='';draw();};
      B.querySelectorAll('[data-pn]').forEach(b=>b.onclick=()=>shift(+b.dataset.pn,1));
      B.querySelectorAll('[data-pu]').forEach(b=>b.onclick=()=>shift(+b.dataset.pu,-1));
      B.querySelectorAll('[data-px]').forEach(b=>b.onclick=()=>{E.splice(+b.dataset.px,1);draw();});}
    else if(kind==='kop'){if(!st.kop)st.kop=String(raw).split('\n').map(x=>x.trim()).filter(x=>x&&!/^(köp|handla|att köpa)\s*:?$/i.test(x)).map(x=>lkShopParse(x,true)||{t:x.replace(/^\s*([-•*]|\d+[.)])\s*/,''),s:''}).slice(0,60);const T=st.kop;const ex=home.lists.find(x=>!x.kind&&!x.tpl&&/^att köpa$/i.test(x.t));
      B.innerHTML=`<div class="pz-to">Läggs i <b>Att köpa</b>${ex?'':' (skapas nu)'}, sorterat per butik</div><datalist id="lkStL">${LK_STORES.map(x=>`<option value="${esc(x)}">`).join('')}</datalist>${T.map((e,k)=>`<div class="pz-ev pz-kop"><input type="text" data-kt="${k}" maxlength="120" value="${esc(e.t)}"><input type="text" data-ks="${k}" list="lkStL" maxlength="40" value="${esc(e.s)}" placeholder="Butik?" class="${e.s?'':'miss'}"><button type="button" class="lk-x" data-px="${k}" aria-label="Ta bort">×</button></div>`).join('')}`;
      B.querySelectorAll('[data-kt]').forEach(x=>x.oninput=()=>{T[+x.dataset.kt].t=x.value;});
      B.querySelectorAll('[data-ks]').forEach(x=>x.oninput=()=>{T[+x.dataset.ks].s=x.value;x.classList.toggle('miss',!x.value.trim());});
      B.querySelectorAll('[data-px]').forEach(b=>b.onclick=()=>{T.splice(+b.dataset.px,1);draw();});}
    else{if(!st.todo)st.todo=String(raw).split('\n').map(x=>x.replace(/^\s*([-•*]|\d+[.)])\s*/,'').trim()).filter(Boolean).slice(0,40);const T=st.todo;
      B.innerHTML=`<div class="pz-to">Läggs i <b>Att göra</b></div>${T.map((t,k)=>`<div class="pz-ev"><input type="text" data-pt="${k}" maxlength="120" value="${esc(t)}" style="grid-column:1/4">${(()=>{const r=lkTodoDate(t);return r?`<small class="pz-dd" style="grid-column:1/4;color:var(--muted);padding-left:4px">📅 ${esc(lkDLabel(r.dd))}</small>`:'';})()}<button type="button" class="lk-x" data-px="${k}" aria-label="Ta bort">×</button></div>`).join('')}`;
      B.querySelectorAll('[data-pt]').forEach(x=>x.oninput=()=>{T[+x.dataset.pt]=x.value;});
      B.querySelectorAll('[data-px]').forEach(b=>b.onclick=()=>{T.splice(+b.dataset.px,1);draw();});}};
  draw();
  bg.querySelector('#pzBack').onclick=()=>{bg.remove();lkPaste(rer,{...o,raw});};
  bg.querySelector('#pzOk').onclick=()=>{
    if(kind==='laxa'){const r=st.laxa;if(!(r.p||r.s||r.q).trim()){toast('Inget att lägga in');return;}let t=home.lists.find(x=>x.kind==='laxa');if(!t)t=lkAddKind('laxa','Läxor');t.hw=lkHwClean(t.hw);
      const top=lkHwInsert(t,{wk:r.wk.trim()||lkWkNow(),dt:r.dt||'',p:r.p.trim(),s:r.s.trim(),q:r.q.trim()});lkHwEd=false;saveHome('lists');bg.remove();go('lista-'+t.id);toast(top?'Läxan inlagd':'Inlagd under Tidigare veckor (den är äldre)');return;}
    if(kind==='hand'){const E=st.hand.filter(e=>e.t.trim()||e.d);if(!E.length){toast('Inget att lägga in');return;}let t=lkHandTarget(o.target);if(!t)t=lkAddKind('hand','Skola & förskola');t.ev=t.ev||[];const add=[];
      for(const e of E){const n={id:uid(),t:lkTidy(e.t.trim()||'Händelse').slice(0,120),d:e.d||'',x:e.x||'',tk:e.tk||'',...(st.w?{w:st.w}:{})};if(t.ev.some(x=>x.d===n.d&&x.t.toLowerCase()===n.t.toLowerCase()))continue;t.ev.push(n);add.push(n.id);}
      saveHome('lists');bg.remove();go('lista-'+t.id);toastUndo(add.length+(add.length===1?' post inlagd':' poster inlagda'),()=>{t.ev=t.ev.filter(x=>!add.includes(x.id));saveHome('lists');render0();});return;}
    if(kind==='kop'){const T=st.kop.filter(e=>e.t.trim());if(!T.length){toast('Inget att lägga in');return;}const L=lkShopList();const ids=[],hs=[];
      for(const e of T){const [id,nh]=lkShopAdd(L,e.t.trim(),lkStore(e.s)||lkTidy(e.s.trim()));ids.push(id);if(nh)hs.push(nh);}saveHome('lists');bg.remove();go('lista-'+L.id);
      toastUndo(ids.length+(ids.length===1?' sak':' saker')+' i Att köpa',()=>{L.items=L.items.filter(x=>!ids.includes(x.id)&&!hs.includes(x.id));saveHome('lists');render0();});return;}
    const T=st.todo.map(x=>x.trim()).filter(Boolean);if(!T.length){toast('Inget att lägga in');return;}const L=lkTodoEnsure();const add=T.map(t=>({id:uid(),t:t.slice(0,120),done:false,note:''}));add.forEach(it=>lkPut(L,'',it));
    bg.remove();rer();toastUndo(add.length+(add.length===1?' sak':' saker')+' i Att göra',()=>{const ids=add.map(x=>x.id);L.items=L.items.filter(x=>!ids.includes(x.id));saveHome('lists');rer();});};}
function swipeDel(root,sel,onDel,onKeep){if(!canWrite)return;root.querySelectorAll(sel).forEach(el=>{let x0=0,y0=0,dx=0,lock=0,id=null;el.style.touchAction='pan-y';
  el.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button>0)return;x0=e.clientX;y0=e.clientY;dx=0;lock=0;id=e.pointerId;});
  el.addEventListener('pointermove',e=>{if(id!==e.pointerId)return;const mx=e.clientX-x0,my=e.clientY-y0;if(!lock){if(Math.abs(mx)>10&&Math.abs(mx)>Math.abs(my)*1.5){lock=1;el.classList.add('sw-on');try{el.setPointerCapture(id);}catch(_){}}else if(Math.abs(my)>10)lock=2;}
    if(lock===1){dx=onKeep?mx:Math.min(0,mx);el.classList.toggle('sw-r',dx>0);el.style.transition='none';el.style.transform='translateX('+dx+'px)';}});
  const end=e=>{if(id!==e.pointerId)return;id=null;if(lock===1){el.style.transition='transform .18s,opacity .18s';if(dx<-90){el.style.transform='translateX(-110%)';el.style.opacity='0';el._sw=Date.now();setTimeout(()=>onDel(el),180);}else if(onKeep&&dx>90){el.style.transform='translateX(110%)';el.style.opacity='0';el._sw=Date.now();setTimeout(()=>onKeep(el),180);}else{el.style.transform='';setTimeout(()=>el.classList.remove('sw-on'),200);}}};
  el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
  el.addEventListener('click',e=>{if(lock===1||(el._sw&&Date.now()-el._sw<500)){e.stopImmediatePropagation();e.preventDefault();}},true);});}
function renderHand(v,l){if(lkOpenList!==l.id){lkOpen=null;lkAdd=null;lkMove=false;lkEdit=null;lkOpenList=l.id;lkEvEd=null;}
  if(lkSkTab==='l'&&(lkLaxa()||canWrite))return lkSkLaxa(v,l);
  l.ev=lkEvClean(l.ev);if(canWrite){let ch=false;for(const e of l.ev)if(!e.d){const r=lkTodoDate(e.t);if(r){e.d=r.dd;e.t=lkTidy(r.t);ch=true;}else{const t2=lkTidy(e.t);if(t2!==e.t){e.t=t2;ch=true;}}}if(ch)saveHome('lists');}const td=lkTd();const hasW=l.ev.some(e=>e.w);if(!hasW)lkEvF='';const fok=e=>!lkEvF||!e.w||e.w===lkEvF;const up=lkEvUp(l).filter(fok);const past=l.ev.filter(e=>e.d&&e.d<td&&fok(e)).sort((a,b)=>b.d.localeCompare(a.d));
  setHeader(l.t,up.length?up.length+' kommande':'Inget kommande');
  const pen=id=>canWrite?`<button type="button" class="lk-pen" data-evpen="${id}" aria-label="Redigera"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg></button>`:'';
  const form=e=>`<div class="ev-f"><input id="evT" type="text" maxlength="120" value="${esc(e.t)}" placeholder="Rubrik" aria-label="Rubrik"><div class="ev-2"><input id="evD" type="date" value="${e.d}" aria-label="Datum"><div class="ev-seg" role="group" aria-label="Gäller">${[['s','Skola'],['f','Fsk'],['','Båda']].map(([k,n])=>`<button type="button" data-ew="${k}" class="${(e.w||'')===k?'on':''}">${n}</button>`).join('')}</div></div><textarea id="evX" rows="2" maxlength="2000" placeholder="Text" aria-label="Text">${esc(e.x)}</textarea><input id="evK" type="text" maxlength="300" value="${esc(e.tk)}" placeholder="Ta med, t.ex. matsäck" aria-label="Ta med"><div class="ev-act"><button type="button" class="qelink" id="evDel">Ta bort</button><button type="button" class="btn primary" id="evOk">Spara</button></div></div>`;
  const row=e=>{const [y,m,d]=(e.d||'0-1-1').split('-').map(Number);const dt=new Date(y,m-1,d);const tdd=new Date(today);tdd.setHours(0,0,0,0);const n=Math.round((dt-tdd)/864e5);
    const sub=[e.w?`<span class="ev-w ${e.w}">${LK_W[e.w]}</span>`:'',e.tk?'🎒 '+esc(e.tk):'',e.x?esc(e.x.split('\n')[0].slice(0,50)):''].filter(Boolean).join(' · ');
    return `<button type="button" class="lk-upr ev-r" ${canWrite?`data-evpen="${e.id}"`:''}><span class="lk-upd">${e.d?esc(lkWD[dt.getDay()]+' '+d+' '+lkMON[m-1])+`<small>${n===0?'idag':n===1?'i morgon':n>1?'om '+n+' dagar':''}</small>`:'Inget datum'}</span><span class="lk-upt">${esc(e.t)}${sub?`<small>${sub}</small>`:''}</span></button>`;};
  const groups=L=>{const o=[];for(const e of L){const k=e.d?lkWkOf(e.d):'Utan datum';let g=o.find(x=>x.k===k);if(!g)o.push(g={k,L:[]});g.L.push(e);}return o.map(g=>`<div class="lk-st">${esc(g.k)}</div><div class="card lk-up">${g.L.map(row).join('')}</div>`).join('');};
  const view=null;
  let h=lkSkSeg();
  if(hasW)h+=`<div class="lk-chips" style="margin:0 0 10px">${[['','Alla'],['s','Skolan'],['f','Förskolan']].map(([k,n])=>`<button type="button" data-ef="${k}" class="${lkEvF===k?'on':''}">${n}</button>`).join('')}</div>`;
  if(canWrite)h+='<button type="button" class="lk-addrow" id="evAdd">+ Lägg till händelse</button>'; // på sidan i stället för en egen rund + (flikraden har redan en)
  h+=groups(up);
  if(!up.length)h+=`<div class="card"><div class="small muted">Tryck på <b>+ Lägg till händelse</b> och klistra in ett skolbrev eller en lista med datum.</div></div>`;
  if(past.length)h+=`<details class="hw-oldwrap"${lkOldOpen?' open':''}><summary class="hw-l" style="margin:16px 4px 6px;cursor:pointer">Tidigare (${past.length})</summary>${groups(past)}</details>`;
  v.innerHTML=h;const rer=()=>keepScroll(()=>render0());
  const q=s=>v.querySelector(s);
  lkSkBind(v);
  if(q('#evPaste'))q('#evPaste').onclick=()=>lkEvPaste(l,rer);
  // Redigeringen fälls ut direkt under raden, och + göms så länge den är öppen
  const evClose=()=>{const f=v.querySelector('.ev-f');if(f)f.remove();v.querySelectorAll('.ev-r.open').forEach(x=>x.classList.remove('open'));const fb=v.querySelector('.lk-fab');if(fb)fb.style.display='';lkEvEd=null;};
  const evOpen=id=>{evClose();const e=l.ev.find(x=>x.id===id);const r=[...v.querySelectorAll('.ev-r[data-evpen]')].find(x=>x.dataset.evpen===id);if(!canWrite||!e||!r)return;lkEvEd=id;r.classList.add('open');r.insertAdjacentHTML('afterend',form(e));const fb=v.querySelector('.lk-fab');if(fb)fb.style.display='none';
    const box=r.nextElementSibling,Q=z=>box.querySelector(z);let ew=e.w||'';
    box.querySelectorAll('[data-ew]').forEach(b=>b.onclick=()=>{ew=b.dataset.ew;box.querySelectorAll('[data-ew]').forEach(x=>x.classList.toggle('on',x===b));});
    Q('#evOk').onclick=()=>{const t=Q('#evT').value.trim();if(!t){toast('Skriv en rubrik');return;}const z=l.ev.find(x=>x.id===id);if(z)Object.assign(z,{t:lkTidy(t).slice(0,120),d:Q('#evD').value||'',x:Q('#evX').value.trim(),tk:Q('#evK').value.trim(),w:ew});l.ev=lkEvClean(l.ev);saveHome('lists');lkEvEd=null;rer();};
    Q('#evDel').onclick=()=>{const k=l.ev.findIndex(x=>x.id===id);if(k<0)return;const z=l.ev.splice(k,1)[0];saveHome('lists');lkEvEd=null;rer();toastUndo('Posten borttagen',()=>{l.ev.splice(Math.min(k,l.ev.length),0,z);saveHome('lists');rer();});};};
  {const od=v.querySelector('.hw-oldwrap');if(od)od.addEventListener('toggle',()=>{lkOldOpen=od.open;});}
  v.querySelectorAll('[data-lkhw]').forEach(b=>b.onclick=()=>go('lista-'+b.dataset.lkhw));
  swipeDel(v,'.ev-r[data-evpen]',el=>{const id=el.dataset.evpen;const k=l.ev.findIndex(x=>x.id===id);if(k<0){rer();return;}const e=l.ev.splice(k,1)[0];saveHome('lists');rer();toastUndo('”'+e.t+'” borttagen',()=>{l.ev.splice(Math.min(k,l.ev.length),0,e);l.ev=lkEvClean(l.ev);saveHome('lists');rer();});});
  v.querySelectorAll('[data-ef]').forEach(b=>b.onclick=()=>{lkEvF=b.dataset.ef;rer();});
  v.querySelectorAll('[data-evpen]').forEach(b=>b.onclick=()=>{if(lkEvEd===b.dataset.evpen){evClose();return;}evOpen(b.dataset.evpen);b.scrollIntoView({block:'nearest',behavior:'smooth'});});
  lkHdrList(l,rer);
  if(q('#evAdd'))q('#evAdd').onclick=()=>lkSmartSheet(rer,{mode:'hand',target:l.id});
  if(lkEvEd)evOpen(lkEvEd);}
let lkNoteFocus=false;const lkNoteHist={};const LK_NBK='matsedel-note-bk';
function renderNote(v,l){if(lkOpenList!==l.id){lkOpen=null;lkAdd=null;lkMove=false;lkEdit=null;lkOpenList=l.id;}
  setHeader('Anteckning','Sparas medan du skriver');const nw=!!l.nw;
  v.innerHTML=`${canWrite?`<div class="lk-ctop" style="margin:0 0 10px"><span class="small muted" id="ntSt" style="flex:1;padding-left:4px"></span><button type="button" class="nt-undo" id="ntUn" disabled>↶ Ångra</button></div>`:''}<div class="card nt-card">${canWrite?`<input id="ntTi" class="nt-ti" type="text" maxlength="60" placeholder="Rubrik" value="${nw?'':esc(l.t)}" autocomplete="off" enterkeyhint="next"><textarea id="ntTx" class="nt-tx" placeholder="Skriv här …">${esc(l.txt||'')}</textarea>`:`<div class="nt-ti nt-tiro">${esc(l.t)}</div><div class="nt-ro">${esc(l.txt||'Tom anteckning').replace(/\n/g,'<br>')}</div>`}</div>`;
  const rer=()=>keepScroll(()=>render0());const ta=v.querySelector('#ntTx'),ti=v.querySelector('#ntTi'),st=v.querySelector('#ntSt');
  if(ta){try{const B=JSON.parse(localStorage.getItem(LK_NBK)||'{}'),k=B[l.id];if(k&&k.txt===(l.txt||'')){delete B[l.id];localStorage.setItem(LK_NBK,JSON.stringify(B));}
    else if(k&&k.txt.trim()){const bn=document.createElement('div');bn.className='nt-bk';bn.innerHTML='<span>Det finns text du skrev som inte hann sparas.</span><button type="button" class="btn primary">Återställ</button><button type="button" class="btn">Nej tack</button>';
      v.querySelector('.nt-card').before(bn);const [r1,r2]=bn.querySelectorAll('button');
      r1.onclick=()=>{l.txt=k.txt;if(k.t)l.t=k.t;saveHome('lists',true);render0();};r2.onclick=()=>{delete B[l.id];try{localStorage.setItem(LK_NBK,JSON.stringify(B));}catch(e){}bn.remove();};}}catch(e){}}
  if(ta){const fit=()=>{ta.style.height='auto';ta.style.height=Math.max(window.innerHeight*0.5,ta.scrollHeight+4)+'px';};fit();let tm=0;
    const H=lkNoteHist[l.id]||(lkNoteHist[l.id]={s:[],at:0});const un=v.querySelector('#ntUn');let last={t:ti.value,x:ta.value};
    const upd=()=>{un.disabled=!H.s.length;};upd();
    const snap=()=>{const now=Date.now(),cur={t:ti.value,x:ta.value};if(now-H.at>1500||last.x.length-cur.x.length>15||last.t.length-cur.t.length>8){H.s.push(last);if(H.s.length>60)H.s.shift();}H.at=now;last=cur;upd();};
    un.onclick=()=>{const p=H.s.pop();if(!p)return;ti.value=p.t;ta.value=p.x;last=p;H.at=0;ti.oninput(true);ta.oninput(true);fit();upd();};
    const bkW=()=>{try{const B=JSON.parse(localStorage.getItem(LK_NBK)||'{}');B[l.id]={t:l.t,txt:l.txt||'',at:Date.now()};localStorage.setItem(LK_NBK,JSON.stringify(B));}catch(e){}};
    const sv=e=>{bkW();const d=e&&e.data;const wb=e===true||!d||/[\s.,!?;:)]$/.test(d)||e.inputType==='insertLineBreak'||/^delete/.test(e.inputType||'');saveHome('lists',wb);st.textContent='Sparar …';clearTimeout(tm);tm=setTimeout(()=>{st.textContent='Sparat ✓';},wb?400:700);};
    ta.oninput=e=>{if(e!==true)snap();fit();l.txt=ta.value.slice(0,20000);if(l.nw&&!ti.value.trim()){const f=ta.value.trim().split('\n')[0].slice(0,60);l.t=f||'Anteckning';}sv(e);};
    ti.oninput=e=>{if(e!==true)snap();const t=ti.value.trim();if(t){l.t=lkTidy(t).slice(0,60);delete l.nw;}else{l.nw=1;l.t=(ta.value.trim().split('\n')[0]||'Anteckning').slice(0,60);}sv(e);};
    ti.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();ta.focus();}};
    if(lkNoteFocus){lkNoteFocus=false;setTimeout(()=>ti.focus(),120);}}
  lkHdrList(l,rer);}
// ----- ⋯-menyer i sidhuvudet (se hdrmeny.js) -----
function lkClearDone(l,rer){const rm=l.items.filter(i=>!i.hd&&i.done);if(!rm.length)return;l.items=l.items.filter(i=>i.hd||!i.done);saveHome('lists');rer();toastUndo(rm.length+' rensade',()=>{l.items.push(...rm);saveHome('lists');rer();});}
function lkHdrOver(todo,rer){
  if(lkMove){hdrMenu([{t:'Klar med ordnandet',fn:()=>{lkMove=false;rer();}}]);return;}
  hdrMenu([]);} // Sök, Ny lista och Ordna ligger på sidan (lkSegHTML, lkActsHTML i listor.js)
// Inne i en lista är ⋯ dold (body.lkin, plusblad.js); listans val ligger som piller längst ner (lkPageActs)
function lkHdrList(l,rer){hdrMenu([]);if(!canWrite)return;
  if(l.kind!=='note'&&lkMove)return; // Klar finns på sidan
  const it=[];const plain=!l.kind;const isShop=plain&&/^att köpa$/i.test(l.t);const todo=l.id==='todo';
  if(plain){if(l.items.filter(i=>!i.hd&&!i.ln).length>1)it.push({t:'Ordna rader',fn:()=>{lkMove=true;lkOpen=null;rer();}});
    if(!isShop&&!document.getElementById('lkHead'))it.push({t:'Ny rubrik',fn:()=>lkHeadSheet(l,null,rer)});}
  if(l.kind==='laxa'&&l.hw&&(l.hw.p||l.hw.s||l.hw.q))it.push({t:'Ny vecka',fn:()=>lkHwNewWeek(l,rer)});
  if(l.kind==='hand'&&lkSkTab==='l'){const X=lkLaxa();if(X&&X.hw&&(X.hw.p||X.hw.s||X.hw.q))it.push({t:'Ny vecka',fn:()=>lkHwNewWeek(X,rer)});}
  else if(l.kind==='hand'){const td=lkTd();const old=(l.ev||[]).filter(e=>e.d&&e.d<td);if(old.length)it.push({t:`Rensa gamla händelser (${old.length})`,fn:()=>{l.ev=l.ev.filter(e=>!old.some(o=>o.id===e.id));saveHome('lists');rer();toastUndo(old.length+' rensade',()=>{l.ev.push(...old);saveHome('lists');rer();});}});}
  if(!todo&&l.kind!=='note')it.push({t:'Ikon och färg',fn:()=>lkIconSheet(l,rer)});// anteckningarna visar ingen ikon
  if(!todo)it.push({t:l.kind==='note'?'Ta bort anteckningen':'Ta bort listan',danger:1,fn:()=>lkDelListSheet(l)});
  lkPageActs(it);}
function lkPageActs(it){const v=$('#view');if(!v)return;v.querySelectorAll('.lk-pacts').forEach(x=>x.remove());if(!it.length)return;
  const d=document.createElement('div');d.className='lk-pacts';const nd=it.filter(x=>!x.danger),dg=it.filter(x=>x.danger);
  d.innerHTML=(nd.length?`<div class="lk-acts">${nd.map((x,i)=>`<button type="button" data-pa="${i}">${esc(x.t)}</button>`).join('')}</div>`:'')+dg.map((x,i)=>`<button type="button" class="lk-pdel" data-pd="${i}">${esc(x.t)}</button>`).join('');
  d.querySelectorAll('[data-pa]').forEach(b=>b.onclick=()=>nd[+b.dataset.pa].fn());d.querySelectorAll('[data-pd]').forEach(b=>b.onclick=()=>dg[+b.dataset.pd].fn());v.appendChild(d);}
function lkDelListSheet(l){const n=(l.items||[]).filter(i=>!i.hd).length;const X=l.kind==='hand'?lkLaxa():null;
  const bg=sheet(`<h2>Ta bort ${l.kind==='note'?'anteckningen':'listan'}?</h2><p style="margin:0 0 12px"><b>${esc(l.t)}</b>${X?' och läxorna med all information försvinner.':l.kind?' och all information i den försvinner.':n?` och ${n} ${n===1?'punkt':'punkter'} försvinner.`:' är tom.'}</p><div class="tagbtns"><button class="btn danger" id="lkYes">Ta bort</button><button class="btn" data-close>Avbryt</button></div>`,'Ta bort listan');
  bg.querySelector('#lkYes').onclick=()=>{const before=JSON.stringify(home.lists);const set=[l,...(X?[X]:[])];const T=lkTodoList();
    home.lists=home.lists.filter(x=>!set.includes(x));if(T)T.items=T.items.filter(i=>!set.some(z=>z.id===i.ln));saveHome('lists');bg.remove();go('listor');
    toastUndo((l.kind==='note'?'Anteckningen':'Listan')+' borttagen',()=>{home.lists=cleanHome({lists:JSON.parse(before)}).lists;saveHome('lists');if(route.view==='listor')render0();});};}
function lkFromTpl(t){const l={id:uid(),t:t.t,ic:t.ic||'📝',...(t.icm?{icm:1}:{}),items:t.items.map(i=>i.hd?{id:uid(),t:i.t,hd:1}:{id:uid(),t:i.t,done:false,note:i.note||''})};home.lists.push(l);lkTodoEnsure().items.push({id:uid(),t:'',ln:l.id});saveHome('lists');return l;}
// Ikon och färg: linjeikoner (inga högtidsemojis, de är i färg) och temats fem toner (lc0–lc4 i stil.css); Automatisk följer listans plats
const LK_EMO=['📝','🧹','👕','🛒','🧳','🎁','🎒','🚗','🛠️','🌱','🩺','💳','🐾','🧸','🍽️','📞','📦','🧺','🪴','🛏️','🧼','📚','✈️','🏠','⭐','❤️','✅','📋','📅'];
const lkIcOf=l=>l.ic||(l.kind==='laxa'?'🎒':l.kind==='hand'?'📅':l.kind==='note'?'📝':'📋');
const lkLcOf=l=>'lc'+(typeof l.lc==='number'?l.lc:((LK_POS[l.id]||0)%5));
function lkIconSheet(l,rer){const bg=sheetModal('<div id="lkIcS"></div>','Ikon och färg');const S=bg.querySelector('#lkIcS');
  const draw=()=>{const c=lkLcOf(l),n=lkSubTx(l);S.innerHTML=`<h2>Ikon och färg</h2><div class="lk-icpv"><span class="lk-ci ${c}">${esc(lkIcOf(l))}</span><span><b>${esc(l.t)}</b><small>${n}</small></span></div>
    <div class="lk-iclb">Färg${typeof l.lc==='number'?'':' <i>Automatisk, efter listans plats</i>'}</div><div class="lk-cols"><button type="button" class="lk-cauto${typeof l.lc==='number'?'':' on'}" data-lc="a" aria-label="Automatisk"></button>${[0,1,2,3,4].map(i=>`<button type="button" class="lk-ci lc${i}${l.lc===i?' on':''}" data-lc="${i}" aria-label="Färg ${i+1}"></button>`).join('')}</div>
    <div class="lk-iclb">Ikon</div><div class="lk-icg">${LK_EMO.map(e=>`<button type="button" class="${e===lkIcOf(l)?'lk-ci '+c+' on':''}" data-em="${e}">${e}</button>`).join('')}</div>
    <button type="button" class="btn primary lk-icok" data-close>Klar</button>`;};
  const save=()=>{saveHome('lists');draw();rer();};
  S.addEventListener('click',e=>{const b=e.target.closest('[data-lc],[data-em]');if(!b)return;
    if(b.dataset.em){l.ic=b.dataset.em;l.icm=1;}else if(b.dataset.lc==='a')delete l.lc;else l.lc=+b.dataset.lc;save();});
  draw();}
// ikonen vid listans rubrik: tryck öppnar Ikon och färg (CSS visar den bara inne i en lista, body.lkin)
function lkHeadIc(l){document.querySelectorAll('#lkIc').forEach(x=>x.remove());if(l.id==='todo'||l.kind==='note')return;const t=$('#title');if(!t)return;
  const b=document.createElement('button');b.type='button';b.id='lkIc';b.className='lk-ci '+lkLcOf(l);b.setAttribute('aria-label','Ikon och färg');b.textContent=lkIcOf(l);
  if(canWrite)b.onclick=()=>lkIconSheet(l,()=>{keepScroll(()=>render0());});else b.disabled=true;t.insertAdjacentElement('beforebegin',b);}
function lkHeadSheet(l,hd,rer){const bg=sheet(`<h2>${hd?'Rubrik':'Ny rubrik'}</h2><input id="lkH" type="text" maxlength="80" value="${esc(hd?hd.t:'')}" placeholder="${/resa|pack|semester/i.test(l.t)?'t.ex. Kläder':/barn|kid/i.test(l.t)?'t.ex. Vinterkläder':'t.ex. Att köpa'}" style="width:100%;margin:4px 0 12px"><div class="tagbtns"><button class="btn go" id="lkSave">${hd?'Spara':'Lägg till'}</button>${hd?'<button class="btn" id="lkDel">Ta bort rubrik</button>':''}</div>`,'Rubrik');
  const save=()=>{const t=bg.querySelector('#lkH').value.trim();if(!t)return;if(hd)hd.t=t.slice(0,80);else l.items.push({id:uid(),t:t.slice(0,80),hd:1});saveHome('lists');bg.remove();rer();};
  bg.querySelector('#lkSave').onclick=save;bg.querySelector('#lkH').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();save();}};
  const d=bg.querySelector('#lkDel');if(d)d.onclick=()=>{const k=l.items.indexOf(hd);l.items.splice(k,1);saveHome('lists');bg.remove();rer();toastUndo('Rubriken borttagen (sakerna ligger kvar)',()=>{l.items.splice(Math.min(k,l.items.length),0,hd);saveHome('lists');rer();});};
  {const sy=window.scrollY,fix=()=>window.scrollTo(0,sy);setTimeout(()=>{bg.querySelector('#lkH').focus({preventScroll:true});fix();},60);[150,350,700].forEach(t=>setTimeout(fix,t));}}

// Anteckningarna som ark i ett rutnät (fliken Anteckningar i Listor); ett tryck öppnar hela arket
// Texten under rubriken på arket: första raden hoppas över när den redan är rubriken
function lkNoteBody(n){const L=(n.txt||'').split('\n');if(L[0]&&L[0].trim().slice(0,60)===(n.t||'').trim())L.shift();return L.join('\n').trim();}
function lkNotesHTML(links){const L=links.map(i=>lkById(i.ln)).filter(Boolean);
  return `<div class="nt-grid">${L.map(n=>`<button type="button" class="nt-tile" data-lkgo="${n.id}"><b>${esc(n.nw&&!(n.txt||'').trim()?'Ny anteckning':n.t||'Anteckning')}</b><span>${esc(lkNoteBody(n).slice(0,200))}</span></button>`).join('')}${canWrite?'<button type="button" class="nt-tile nt-new" data-lknote>+ Nytt ark</button>':''}</div>${!L.length&&!canWrite?'<p class="hint">Inga anteckningar än.</p>':''}`;}