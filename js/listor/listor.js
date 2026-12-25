/* Listor: listor och smart inmatning */
// ===== Listor =====
document.addEventListener('click',e=>{if(!lkOpen||!e.target.closest)return;if(e.target.closest('.lk-i.op,.sheetbg,.toast'))return;lkOpen=null;if(route.tab==='listor')keepScroll(()=>render0());},true);
const lkById=id=>home.lists.find(l=>l.id===id);
const lkTodoList=()=>home.lists.find(l=>l.id==='todo');
const lkCount=l=>{const it=l.items.filter(i=>!i.hd&&!i.ln);return {all:it.length,left:it.filter(i=>!i.done).length};};
// ----- Nytt i listorna: en lista som någon annan ändrat hamnar först med NY tills den öppnas -----
const LK_MT='matsedel-lk-mt';let lkSig=null,lkIdagOpen=null,lkSkTab='h',lkSkOpen=false,lkSkWant=null;
const lkSigOf=l=>JSON.stringify([l.id==='todo'?l.items.filter(i=>!i.ln):l.items,l.txt,l.ev,l.hw]);
function lkSigAll(){const o={};for(const l of home.lists)o[l.id]=lkSigOf(l);lkSig=o;}
function lkStamp(){if(!lkSig||!meId)return;for(const l of home.lists){const s=lkSigOf(l);if(lkSig[l.id]===undefined){lkSig[l.id]=s;continue;}if(lkSig[l.id]!==s){l.mt=Date.now();l.mb=meId;lkSig[l.id]=s;}}}
const lkSeenMap=()=>{try{return JSON.parse(localStorage.getItem(LK_MT)||'{}')}catch(e){return {}}};
const lkIsNew=l=>!!(l.mt&&l.mb&&l.mb!==meId&&Date.now()-l.mt<3*864e5&&l.mt>(lkSeenMap()[l.id]||0));
function lkSeen(l){if(!l||!l.mt)return;const m=lkSeenMap();if(m[l.id]===l.mt)return;m[l.id]=l.mt;try{localStorage.setItem(LK_MT,JSON.stringify(m))}catch(e){}}
function lkAgo(t){const m=Math.round((Date.now()-t)/6e4);return m<1?'nyss':m<60?'för '+m+' min sedan':m<1440?'för '+Math.round(m/60)+' tim sedan':'igår';}
let lkOpen=null,lkAdd=null,lkOpenList=null,lkNewList=false,lkMove=false,lkEdit=null;
document.addEventListener('click',e=>{if(!lkEdit)return;const t=e.target;if(t.closest('.lk-sec.ed,.lk-ebar,.toast,.sheetbg'))return;lkEdit=null;if(t.closest('[data-tab],#backBtn'))return;e.preventDefault();e.stopPropagation();keepScroll(()=>render0());},true);
const lkOpenDone=new Set(); // Att köpa: kategorier där allt är avbockat fälls ihop av sig själva; här ligger de man själv fällt ut igen
const lkFold=new Set((()=>{try{return JSON.parse(localStorage.getItem('matsedel-lk-fold')||'[]')}catch(e){return []}})());
const lkAllDone=id=>{const t=lkById(id);const c=t?lkCount(t):null;return !!(c&&c.all&&!c.left);};
const lkIso=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
function lkDue(dd){if(!dd)return null;const t=lkIso(today),tm=lkIso(addDays(today,1));if(dd===t)return {t:'Idag',c:'now'};if(dd===tm)return {t:'I morgon',c:''};const d=new Date(dd+'T12:00:00');const n=d.toLocaleDateString('sv-SE',{weekday:'short',day:'numeric',month:'short'}).replace('.','');return dd<t?{t:'Försenad · '+n,c:'late'}:{t:n,c:''};}
function lkTodoEnsure(){let t=lkTodoList();if(!t){t={id:'todo',t:'Att göra',items:[]};home.lists.push(t);}return t;}
function lkLinks(){const t=lkTodoList();let ch=false;const ids=new Set(home.lists.filter(l=>l.id!=='todo').map(l=>l.id));const T=lkTodoEnsure();for(const id of ids)if(!T.items.some(i=>i.ln===id)){T.items.push({id:uid(),t:'',ln:id});ch=true;}const n=T.items.length;T.items=T.items.filter(i=>!i.ln||ids.has(i.ln));if(T.items.length!==n)ch=true;if(ch)saveHome('lists');return T;}
function lkEnsure(l){if(!home.lists.includes(l))home.lists.push(l);}
const LK_IC=[['🧹',/städ|rengör|damm|dammsug|moppa/],['👕',/kläd|plagg|tvätt|garderob/],['🛒',/handla|inköp|mat\b|ica|willys|coop/],['🧳',/pack|resa|semester|flyg|hotell/],['🎁',/present|julklapp|klapp/],['🎄',/\bjul/],['🎉',/födelse|kalas|fest|bjud/],['🎒',/skola|läxa|förskola|dagis/],['🚗',/\bbil|verkstad|däck|besiktning/],['🛠️',/fixa|renover|verktyg|laga|byggs/],['🌱',/trädgård|odla|plant|blom/],['🩺',/läkare|tandläk|vård|apotek|recept/],['💳',/ekonomi|räkning|betala|bank|skatt/],['🐾',/hund|katt|djur/],['🧸',/barn(?!kläd)|leksak/],['📞',/ring|samtal|kontakta/],['📚',/bok|läs|bibliotek/]];
function lkGuessIc(t){const n=String(t).toLowerCase();for(const [ic,rx] of LK_IC)if(rx.test(n))return ic;return '';}
function lkAddList(t){t=String(t||'').trim();if(!t)return null;const hw=/^(hem)?läx(a|or)$/i.test(t);const l={id:uid(),t:(hw?t.charAt(0).toUpperCase()+t.slice(1).toLowerCase():t).slice(0,60),ic:hw?'📚':(lkGuessIc(t)||'📝'),...(hw?{kind:'laxa',hw:lkHwClean(null)}:{}),items:[]};home.lists.push(l);lkTodoEnsure().items.push({id:uid(),t:'',ln:l.id});saveHome('lists');return l;}
function lkRow(l,i){if(i.ln){const t=lkById(i.ln);if(!t)return '';const c=lkCount(t);return `<div class="lk-i lk-ln${lkAllDone(t.id)?' d':''}" data-id="${i.id}"><button type="button" class="lk-tx lk-lnk" data-lkgo="${t.id}"><span><span class="lk-t">${esc(t.t)}</span><small>${t.kind==='laxa'?esc((t.hw&&(t.hw.wk+(t.hw.p?' · '+(t.hw.p.length>34?t.hw.p.slice(0,34)+'…':t.hw.p):'')))||'Tom'):t.kind==='note'?'Anteckning'+(()=>{const L=(t.txt||'').split('\n').map(x=>x.trim()).filter(Boolean);if(L[0]&&L[0].slice(0,60)===t.t)L.shift();return L[0]?' · '+esc(L[0].slice(0,40))+(L[0].length>40||L.length>1?'…':''):'';})():t.kind==='hand'?(lkEvUp(t).length?lkEvUp(t).length+' kommande':'Inget kommande'):'Lista · '+(c.all?(c.left?c.left+' kvar':'klart ✓'):'tom')}</small></span><span class="lk-cnt">›</span></button>${lkMove?`<button type="button" class="lk-x" data-lkrm="${i.id}" aria-label="Ta bort listan">×</button><span class="lk-h" aria-label="Flytta">⋮⋮</span>`:''}</div>`;}
  const op=lkOpen===i.id&&canWrite&&!lkMove;
  const cb=`<button type="button" class="lk-box" data-lkck="${i.id}" aria-label="${i.done?'Ångra ibockning':'Bocka av'}">${i.done?'✓':''}</button>`;const pen=`<button type="button" class="lk-pen lk-rp" data-lkit="${i.id}" aria-label="Redigera"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg></button>`;
  if(!op)return `<div class="lk-i${i.done?' d':''}" data-id="${i.id}">${cb}<button type="button" class="lk-tx" ${l.id==='todo'?`data-lkit="${i.id}" aria-label="Öppna"`:`data-lkck="${i.id}" aria-label="${i.done?'Ångra ibockning':'Bocka av'}"`}><span class="lk-t">${esc(i.t)}</span>${i.dd&&!i.done?(d=>`<span class="lk-pill ${d.c}">${d.t}</span>`)(lkDue(i.dd)):''}${i.note?`<small>${esc(i.note)}</small>`:''}</button>${lkMove?`<button type="button" class="lk-x" data-lkrm="${i.id}" aria-label="Ta bort">×</button><span class="lk-h" aria-label="Flytta">⋮⋮</span>`:''}</div>`;
  return `<div class="lk-i op${i.done?' d':''}" data-id="${i.id}">${cb}<div class="lk-ed"><input type="text" class="lk-ti" maxlength="120" data-lked="${i.id}" value="${esc(i.t)}" enterkeyhint="next"><input type="text" class="lk-ni" maxlength="200" data-lkno="${i.id}" value="${esc(i.note||'')}" placeholder="Kommentar, t.ex. köpt på H&M" enterkeyhint="done"><div class="lk-chp"><button type="button" data-lkdd="${i.id}|today"${i.dd===lkIso(today)?' class="on"':''}>Idag</button><button type="button" data-lkdd="${i.id}|tom"${i.dd===lkIso(addDays(today,1))?' class="on"':''}>I morgon</button><label class="lk-dtl"><input type="date" data-lkdate="${i.id}" value="${i.dd||''}" aria-label="Datum"></label>${i.dd?`<button type="button" data-lkdd="${i.id}|x">Utan datum</button>`:''}</div><div class="lk-act"><button type="button" class="lk-ab" data-lkdel="${i.id}">Ta bort</button><button type="button" class="lk-ab" data-lkmv="${i.id}">Flytta …</button><button type="button" class="lk-ab go" data-lkcl="1">Klar</button></div></div></div>`;}
function lkSecsHTML(l,withHeads,noPlus){const secs=[{h:null,items:[]}];for(const i of l.items){if(i.hd&&withHeads)secs.push({h:i,items:[]});else if(!i.hd)secs[secs.length-1].items.push(i);}
  const showFirst=secs.length===1||secs[0].items.length>0;let h='',hEnd='';// Att köpa: kategorier där allt är avbockat hamnar längst ner
  secs.forEach((S,si)=>{if(si===0&&!showFirst)return;if(noPlus===true&&S.h&&!S.items.length&&!lkMove&&lkEdit!=='all')return;const dn=i=>i.ln?lkAllDone(i.ln):i.done;const pend=S.items.filter(i=>!dn(i));const iso=lkIso(today);const lift=l.id==='todo'?pend.filter(i=>i.dd&&i.dd<=iso).sort((a,b)=>a.dd<b.dd?-1:a.dd>b.dd?1:0):[];const sorted=[...lift,...pend.filter(i=>!lift.includes(i)),...S.items.filter(dn)];const key=l.id+'|'+(S.h?S.h.id:'');const ed=!lkMove&&(lkEdit==='all'||(!!S.h&&lkEdit===S.h.id));const autoF=!!S.h&&!l.kind&&/^att köpa$/i.test(l.t)&&S.items.length>0&&S.items.every(dn);if(S.h&&!autoF)lkOpenDone.delete(S.h.id);const fold=!!S.h&&(lkFold.has(S.h.id)||(autoF&&!lkOpenDone.has(S.h.id)))&&!lkMove&&!ed;
    if(ed){const ok='<button type="button" class="lk-pen lk-ok" data-lkdone aria-label="Klar">✓</button>';
      h+=`<div class="lk-sec ed"${S.h?` data-hid="${S.h.id}"`:''}>${S.h?`<div class="lk-hd ed"><input type="text" class="lk-ein lk-eh" maxlength="80" data-eid="${S.h.id}" value="${esc(S.h.t)}" enterkeyhint="next">${lkEdit==='all'?'':ok}</div>`:''}${S.items.map(i=>{if(i.ln){const t=lkById(i.ln);return t?`<div class="lk-i lk-ln lk-er" data-id="${i.id}"><span class="lk-tx"><span class="lk-t">${esc(t.t)}</span></span><button type="button" class="lk-x" data-lkrm="${i.id}" aria-label="Ta bort listan">×</button></div>`:'';}
        return `<div class="lk-i lk-er${i.done?' d':''}" data-id="${i.id}"><input type="text" class="lk-ein" maxlength="120" data-eid="${i.id}" value="${esc(i.t)}" enterkeyhint="next"><button type="button" class="lk-x" data-lkrm="${i.id}" aria-label="Ta bort">×</button></div>`;}).join('')}${S.h?`<button type="button" class="lk-rmh" data-lkrmh="${S.h.id}">Ta bort rubrik</button>`:''}</div>`;return;}
    const sh=`<div class="lk-sec"${S.h?` data-hid="${S.h.id}"`:''}>${S.h?`<div class="lk-hd${fold?' f':''}"><button type="button" class="lk-hdt" data-lkfold="${S.h.id}" aria-expanded="${!fold}"><span class="lk-chev">›</span><span>${esc(S.h.t)}</span>${fold?`<span class="lk-fc">${S.items.length}</span>`:''}</button>${canWrite&&!lkMove?`<button type="button" class="lk-pen" data-lkhd="${S.h.id}" aria-label="Redigera rubrik"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg></button>`:''}</div>`:''}${fold?'':sorted.map(i=>lkRow(l,i)).join('')}${canWrite&&!fold&&noPlus!==true&&!(noPlus==='first'&&!S.h)&&!lkMove?(lkAdd===key?`<div class="lk-add"><input type="text" maxlength="120" enterkeyhint="done" placeholder="Lägg till …" autocomplete="off" data-lkadd="${S.h?S.h.id:''}" data-lkkey="${key}"></div>`:`<div class="gf-plw"><button type="button" class="lk-addb" data-lkplus="${key}">+ Lägg till${S.h?' under '+esc(S.h.t):''}</button></div>`):''}${lkMove?'<div class="lk-dz"></div>':''}</div>`;if(autoF&&!lkMove)hEnd+=sh;else h+=sh;});h+=hEnd;
  if(lkEdit==='all'&&!lkMove)h=`<div class="lk-ebar"><span class="small muted">Skriv direkt i raderna, × tar bort</span><button type="button" class="btn small go" data-lkdone>Klar</button></div>`+h;
  return h;}
function lkDrag(root,l,rer){const startDrag=(row,touch)=>{row.classList.add('lk-drag');const tp=ev=>{if(ev.cancelable)ev.preventDefault();};if(touch)document.addEventListener('touchmove',tp,{passive:false});
    const mv=ev=>{const anchors=[...root.querySelectorAll('.lk-i,.lk-dz')].filter(c=>c!==row);let bf=null;for(const c of anchors){const b=c.getBoundingClientRect();if(ev.clientY<b.top+b.height/2){bf=c;break;}}
      if(bf){if(bf!==row.nextElementSibling)bf.parentNode.insertBefore(row,bf);}else{const dz=[...root.querySelectorAll('.lk-dz')].pop();if(dz&&dz.previousElementSibling!==row)dz.parentNode.insertBefore(row,dz);}
      if(ev.clientY<150)window.scrollBy(0,-10);else if(ev.clientY>window.innerHeight-130)window.scrollBy(0,10);};
    const up=()=>{document.removeEventListener('touchmove',tp);window.removeEventListener('pointermove',mv);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);row.classList.remove('lk-drag');
      const by=Object.fromEntries(l.items.map(x=>[x.id,x]));const out=[];root.querySelectorAll('.lk-sec').forEach(sec=>{if(sec.dataset.hid&&by[sec.dataset.hid])out.push(by[sec.dataset.hid]);sec.querySelectorAll('.lk-i').forEach(r=>{if(by[r.dataset.id])out.push(by[r.dataset.id]);});});
      const fz=root.querySelector('.lk-i[data-id="frys"]');if(fz){let n=fz.nextElementSibling;while(n&&!(n.classList.contains('lk-i')&&by[n.dataset.id]))n=n.nextElementSibling;l.frB=n?n.dataset.id:'';}// Ordna listor: Frysen ligger före den listan (tomt = sist)
      if(new Set(out).size===out.length){for(const x of l.items)if(!out.includes(x))out.push(x);lkEnsure(l);l.items=out;saveHome('lists');}rer();};
    window.addEventListener('pointermove',mv);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);};
  root.querySelectorAll('.lk-h').forEach(h=>h.addEventListener('pointerdown',e=>{e.preventDefault();startDrag(h.closest('.lk-i'),false);}));return startDrag;}
function lkBind(root,l,rer){const startDrag=lkDrag(root,l,rer);
  root.querySelectorAll('[data-lkhd]').forEach(b=>b.onclick=()=>{lkEdit=b.dataset.lkhd;lkAdd=null;rer();});
  root.querySelectorAll('[data-lkdone]').forEach(b=>b.onclick=()=>{lkEdit=null;rer();});
  root.querySelectorAll('[data-eid]').forEach(inp=>{inp.oninput=()=>{const it=l.items.find(x=>x.id===inp.dataset.eid);const t=inp.value.trim();if(it&&t){it.t=t.slice(0,inp.classList.contains('lk-eh')?80:120);saveHome('lists');}};
    inp.onblur=()=>{const it=l.items.find(x=>x.id===inp.dataset.eid);if(it&&!inp.value.trim())inp.value=it.t;};
    inp.onkeydown=e=>{if(e.key!=='Enter')return;e.preventDefault();const all=[...root.querySelectorAll('[data-eid]')];const k=all.indexOf(inp);if(k<all.length-1)all[k+1].focus();else inp.blur();};});
  root.querySelectorAll('[data-lkrmh]').forEach(b=>b.onclick=()=>{const hd=l.items.find(x=>x.id===b.dataset.lkrmh);if(!hd)return;const k=l.items.indexOf(hd);l.items.splice(k,1);lkEdit=null;saveHome('lists');rer();toastUndo('Rubriken borttagen (sakerna ligger kvar)',()=>{l.items.splice(Math.min(k,l.items.length),0,hd);saveHome('lists');rer();});});
  const find=id=>l.items.find(x=>x.id===id);
  root.querySelectorAll('[data-lkck]').forEach(b=>b.onclick=()=>{if(!canWrite)return;const it=find(b.dataset.lkck);if(!it)return;lkEnsure(l);it.done=!it.done;if(it.done)it.dn=new Date().toISOString().slice(0,10);else delete it.dn;saveHome('lists');rer();if(it.done)toastUndo(it.t+' avbockad',()=>{it.done=false;delete it.dn;saveHome('lists');rer();});});
  root.querySelectorAll('[data-lkgo]').forEach(b=>b.onclick=()=>{if(lkMove)return;go('lista-'+b.dataset.lkgo);});
  root.querySelectorAll('[data-lknew]').forEach(b=>b.onclick=()=>{if(lkMove)return;lkSmartSheet(rer,{mode:'main',force:b.dataset.lknew});});
  root.querySelectorAll('[data-lkit]').forEach(b=>b.onclick=()=>{if(!canWrite||lkMove)return;lkOpen=b.dataset.lkit;lkAdd=null;rer();setTimeout(()=>{const x=root.querySelector('.lk-ti');if(x){x.focus();}},30);});
  root.querySelectorAll('[data-lked]').forEach(i=>{const it=find(i.dataset.lked);if(!it)return;i.oninput=()=>{lkEnsure(l);it.t=i.value.slice(0,120)||it.t;saveHome('lists');};i.onchange=()=>{if(!i.value.trim())i.value=it.t;};i.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();const n=i.parentNode.querySelector('.lk-ni');if(n)n.focus();}};});
  root.querySelectorAll('[data-lkno]').forEach(i=>{const it=find(i.dataset.lkno);if(!it)return;i.oninput=()=>{lkEnsure(l);it.note=i.value.slice(0,200);saveHome('lists');};i.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();lkOpen=null;rer();}};});
  root.querySelectorAll('[data-lkdd]').forEach(b=>b.onclick=()=>{const [id,k]=b.dataset.lkdd.split('|');const it=find(id);if(!it)return;lkEnsure(l);if(k==='x')delete it.dd;else it.dd=lkIso(k==='today'?today:addDays(today,1));saveHome('lists');rer();});
  root.querySelectorAll('[data-lkdate]').forEach(i=>i.onchange=()=>{const it=find(i.dataset.lkdate);if(!it)return;lkEnsure(l);if(i.value)it.dd=i.value;else delete it.dd;saveHome('lists');rer();});
  root.querySelectorAll('[data-lkmv]').forEach(b=>b.onclick=()=>{const it=find(b.dataset.lkmv);if(it)lkMoveSheet(l,it,rer);});
  root.querySelectorAll('[data-lkfold]').forEach(b=>b.onclick=()=>{const id=b.dataset.lkfold;if(b.getAttribute('aria-expanded')==='false'){lkFold.delete(id);lkOpenDone.add(id);}else{lkFold.add(id);lkOpenDone.delete(id);}try{localStorage.setItem('matsedel-lk-fold',JSON.stringify([...lkFold]))}catch(e){}rer();});
  const rmIt=(id,b)=>{const it=find(id);if(!it)return;if(it.ln){lkDeleteList(it,rer,b);return;}const k=l.items.indexOf(it);l.items.splice(k,1);saveHome('lists');rer();toastUndo(it.t+' borttagen',()=>{l.items.splice(Math.min(k,l.items.length),0,it);saveHome('lists');rer();});};
  root.querySelectorAll('[data-lkrm]').forEach(b=>b.onclick=()=>rmIt(b.dataset.lkrm,b));
  if(!lkMove)swipeDel(root,'.lk-i[data-id]:not(.op):not(.lk-ln)',el=>rmIt(el.dataset.id));
  if(canWrite&&!lkMove)root.querySelectorAll('.lk-i[data-id]:not(.op):not(.lk-er)').forEach(row=>{let x0=0,y0=0,dx=0,on=false,lock=0,tm=0;
    row.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button)return;x0=e.clientX;y0=e.clientY;dx=0;on=true;lock=0;clearTimeout(tm);if(e.target.closest('.lk-pen'))return;tm=setTimeout(()=>{if(!on||lock)return;on=false;lock=3;try{navigator.vibrate&&navigator.vibrate(12)}catch(_){}const kc=ev=>{ev.stopPropagation();ev.preventDefault();};row.addEventListener('click',kc,true);setTimeout(()=>row.removeEventListener('click',kc,true),900);startDrag(row,true);},380);});
    row.addEventListener('contextmenu',e=>e.preventDefault());
    row.addEventListener('pointermove',e=>{if(!on)return;const mx=e.clientX-x0,my=e.clientY-y0;if(!lock){if(Math.abs(mx)>8||Math.abs(my)>8)clearTimeout(tm);if(Math.abs(mx)>10&&Math.abs(mx)>Math.abs(my)*1.5){lock=1;try{row.setPointerCapture(e.pointerId)}catch(_){}}else if(Math.abs(my)>10){lock=2;}}
      if(lock!==1)return;dx=Math.min(0,mx);row.style.transform=`translateX(${dx}px)`;row.style.opacity=String(Math.max(.35,1-Math.abs(dx)/260));row.classList.toggle('lk-sw',dx<-90);});
    const end=()=>{clearTimeout(tm);if(!on)return;on=false;if(lock!==1)return;row.style.transition='transform .15s,opacity .15s';
      const sw=()=>{row.style.pointerEvents='none';};
      if(dx<-90&&row.classList.contains('lk-ln')){row.style.transform='';row.style.opacity='';row.classList.remove('lk-sw');rmIt(row.dataset.id);}
      else if(dx<-90){row.style.transform='translateX(-110%)';row.style.opacity='0';setTimeout(()=>rmIt(row.dataset.id),140);}
      else{row.style.transform='';row.style.opacity='';row.classList.remove('lk-sw');}
      const kc=ev=>{ev.stopPropagation();ev.preventDefault();};row.addEventListener('click',kc,true);setTimeout(()=>row.removeEventListener('click',kc,true),80);};
    row.addEventListener('pointerup',end);row.addEventListener('pointercancel',end);});
  root.querySelectorAll('[data-lkcl]').forEach(b=>b.onclick=()=>{lkOpen=null;rer();});
  root.querySelectorAll('[data-lkdel]').forEach(b=>b.onclick=()=>{const it=find(b.dataset.lkdel);if(!it)return;const k=l.items.indexOf(it);l.items.splice(k,1);lkOpen=null;saveHome('lists');rer();toastUndo('Borttagen',()=>{l.items.splice(Math.min(k,l.items.length),0,it);saveHome('lists');rer();});});
  root.querySelectorAll('[data-lkplus]').forEach(b=>b.onclick=()=>{lkAdd=b.dataset.lkplus;lkOpen=null;rer();setTimeout(()=>{const x=root.querySelector('[data-lkadd]');if(x)x.focus();},30);});
  root.querySelectorAll('[data-lkadd]').forEach(inp=>{inp.onblur=()=>{if(!inp.value.trim())setTimeout(()=>{if(lkAdd===inp.dataset.lkkey){lkAdd=null;rer();}},160);};
    const isShop=!l.kind&&/^att köpa$/i.test(l.t);
    inp.addEventListener('paste',e=>{const tx=(e.clipboardData||window.clipboardData).getData('text');if(!/\n/.test(tx.trim()))return;e.preventDefault();const lines=tx.split(/\r?\n/).map(x=>x.replace(/^[\s\-•*▪☐□]+/,'').trim()).filter(Boolean);if(!lines.length)return;const hd0=inp.dataset.lkadd;
      for(const ln of lines){if(isShop){const sp=lkShopParse(ln,false);if(sp&&sp.t){lkShopAdd(l,sp.t,sp.s);continue;}if(!hd0){shopAddFood(l,ln,'');continue;}}const it={id:uid(),t:lkTidy(ln).slice(0,120),done:false,note:''};if(!hd0){let k=l.items.findIndex(x=>x.hd);if(k<0)k=l.items.length;l.items.splice(k,0,it);}else{const hi=l.items.findIndex(x=>x.id===hd0);let k=l.items.findIndex((x,ix)=>ix>hi&&x.hd);if(k<0)k=l.items.length;l.items.splice(k,0,it);}}
      saveHome('lists');toast(lines.length+' rader inlagda');rer();});
    inp.onkeydown=e=>{if(e.key!=='Enter')return;e.preventDefault();const t=inp.value.trim();if(!t){inp.blur();return;}const hd=inp.dataset.lkadd;lkEnsure(l);
      if(isShop&&!hd){const sp=lkShopParse(t,false);if(sp&&sp.t&&sp.s&&sp.s!=='Övrigt')lkShopAdd(l,sp.t,sp.s);else shopAddFood(l,t,'');saveHome('lists');rer();setTimeout(()=>{const nx=root.querySelector('[data-lkadd]');if(nx)nx.focus();},30);return;}
      const it={id:uid(),t:lkTidy(t).slice(0,120),done:false,note:''};
      if(!hd){let k=l.items.findIndex(x=>x.hd);if(k<0)k=l.items.length;l.items.splice(k,0,it);}else{const hi=l.items.findIndex(x=>x.id===hd);let k=l.items.findIndex((x,ix)=>ix>hi&&x.hd);if(k<0)k=l.items.length;l.items.splice(k,0,it);}
      saveHome('lists');rer();setTimeout(()=>{const nx=root.querySelector('[data-lkadd]');if(nx)nx.focus();},30);};});
}
function lkTidyAll(){if(!canWrite)return;let k='';try{k=localStorage.getItem('matsedel-tidy-3')||'';}catch(e){}if(k)return;let ch=false;
  for(const l of home.lists){if(l.kind&&l.kind!=='hand')continue;for(const i of l.items||[]){if(i.hd||i.ln||!i.t)continue;const n=lkClean(i.t);if(n!==i.t){i.t=n.charAt(0).toUpperCase()+n.slice(1);ch=true;}}
    if(l.kind==='hand')for(const e of l.ev||[]){const n=lkClean(e.t||'');if(n&&n!==e.t){e.t=n.charAt(0).toUpperCase()+n.slice(1);ch=true;}}}
  try{localStorage.setItem('matsedel-tidy-3','1');}catch(e){}if(ch)saveHome('lists');}
/* Listornas ikoncirklar är enfärgade i temats --soft (färg betyder något att fira) */
function lkSubTx(t){const c=lkCount(t);return t.kind==='laxa'?esc((t.hw&&(t.hw.wk+(t.hw.p?' · '+(t.hw.p.length>30?t.hw.p.slice(0,30)+'…':t.hw.p):'')))||'Tom'):t.kind==='note'?'Anteckning':t.kind==='hand'?(lkEvUp(t).length?lkEvUp(t).length+' kommande':'Inget kommande'):(c.all?(c.left?c.left+' kvar':'Allt klart ✓'):'Tom lista');}
const LK_POS={};// listans plats på översikten, så att ikonen vid rubriken får samma automatiska färg
function lkListsHTML(links){
  const T0=lkTodoList();// Att göra syns bara när den har något i sig (den är stammen som de andra listorna hänger i och kan inte tas bort)
  let its=[T0&&T0.items.some(i=>!i.ln&&!i.hd)?T0:null,...links.map(i=>lkById(i.ln))].filter(Boolean);{const nw=its.filter(lkIsNew).sort((a,b)=>b.mt-a.mt);its=[...nw,...its.filter(x=>!nw.includes(x))];}
  // Frysen står bland korten: sist, eller före den lista man flyttat den till (Att göra-listans frB)
  const fb=links.find(i=>i.id===lkTodoEnsure().frB);let fk=fb?its.indexOf(lkById(fb.ln)):-1;if(fk<0)fk=its.length;
  const ic=t=>t.ic||(t.kind==='laxa'?'🎒':t.kind==='hand'?'📅':t.kind==='note'?'📝':'📋');
  const col=(i,t)=>'lc'+(t&&typeof t.lc==='number'?t.lc:i%5);// ikonens färg: vald under Ikon och färg (l.lc), annars efter listans plats, fem toner ur temat
  return `<div class="lk-cards">${its.map((t,ix)=>(ix===fk?frCardHTML():'')+(()=>{LK_POS[t.id]=ix;const c=t.kind?{all:0,left:0}:lkCount(t);const pct=c.all?Math.round((c.all-c.left)/c.all*100):0;return `<button type="button" class="lk-cd${lkIsNew(t)?' nw':''}" data-lkgo="${t.id}"><span class="lk-ci ${col(ix,t)}">${esc(ic(t))}</span><span class="lk-cb"><span class="lk-cr"><b>${esc(t.t)}</b></span><small>${lkIsNew(t)?`<span class="lk-nw">NY</span> ${esc((typeof VEM!=='undefined'&&VEM[t.mb])||'Någon')} ändrade ${lkAgo(t.mt)}`:lkSubTx(t)}</small>${c.all?`<i class="lk-pb"><i style="width:${pct}%"></i></i>`:''}</span></button>`;})()).join('')}${fk>=its.length?frCardHTML():''}</div>`;}
function renderListor(v){lkSkOpen=false;lkTidyAll();setTimeout(hwFixMaybe,500);if(lkOpenList!=='todo'){lkOpen=null;lkAdd=null;lkMove=false;lkEdit=null;lkOpenList='todo';}
  const todo=lkLinks();const left=todo.items.filter(i=>!i.hd&&!i.ln&&!i.done).length;
  setHeader('Listor',left?`${left} att göra`:'Snabba anteckningar');
  // Dagens händelser visas bara här uppe; morgondagens står i listan Skola & förskola nedanför
  const TD=lkTodayShown();{const sk=lkTd()+'|'+TD.map(x=>x.id).join(',');if(lkIdagOpen===null){let nw=false;try{nw=!!TD.length&&localStorage.getItem('matsedel-lk-seen')!==sk;}catch(e){}lkIdagOpen=nw;}try{localStorage.setItem('matsedel-lk-seen',sk);}catch(e){}}
  const has=todo.items.some(i=>!i.hd);const tpls=home.lists.filter(l=>l.tpl);
  let h='';const LT=lkTabNow();
  h+=lkSegHTML(LT);
  if(LT==='l'&&TD.length&&!lkMove)h+=`<div class="lk-nl"><button type="button" class="lk-idk" data-lkidag aria-expanded="${!!lkIdagOpen}"><span class="lk-idt">${TD.some(x=>x.when==='I morgon')?(TD.some(x=>x.when==='Idag')?'Idag och i morgon':'I morgon'):'Idag'}</span><span class="lk-idn">${TD.length}</span><span class="lk-idc">${lkIdagOpen?'⌃':'⌄'}</span></button>${lkIdagOpen?`<div class="card lk-idag">${TD.map(x=>`<button type="button" class="lk-idr ev-r" data-lkidr="${x.id}"><span class="lk-svb"><b>${esc(x.t)}</b>${x.sub?`<small>${esc(x.sub)}</small>`:''}</span><em class="hot">${esc(x.when.toLowerCase())}</em></button>`).join('')}</div>`:''}</div>`;
  {for(const x of home.lists)if(x.kind==='hand'&&x.t==='Händelser')x.t='Skola & förskola';
   {const em=home.lists.filter(x=>(x.kind==='note'&&x.nw&&!(x.txt||'').trim())||(x.nwl&&!x.items.length&&x.t===LK_NEWT));if(em.length&&canWrite){home.lists=home.lists.filter(x=>!em.includes(x));const ids=new Set(em.map(x=>x.id));todo.items=todo.items.filter(i=>!(i.ln&&ids.has(i.ln)));saveHome('lists');}}
   const plain=todo.items.filter(i=>!i.ln),links=todo.items.filter(i=>{if(!i.ln)return false;const t=lkById(i.ln);return !!t&&!(t.kind==='laxa'&&lkHandTarget());});
   h+=(LT==='a'?lkNotesHTML(links.filter(i=>lkById(i.ln).kind==='note')):`<div class="lk-nl">${lkMove?lkListsMoveHTML(links.filter(i=>lkById(i.ln).kind!=='note')):lkListsHTML(links.filter(i=>lkById(i.ln).kind!=='note'))}</div>${lkActsHTML(links)}`);
   }
  v.innerHTML=h;const rer=()=>keepScroll(()=>render0());
  lkBind(v,todo,rer);lkSegBind(v,rer);
  const q=v.querySelector('#lkQ');if(q)q.onkeydown=e=>{if(e.key!=='Enter')return;e.preventDefault();const t=q.value.trim();if(!t)return;const T=lkTodoEnsure();T.items.push({id:uid(),t:t.slice(0,120),done:false,note:''});saveHome('lists');rer();setTimeout(()=>{const x=$('#lkQ');if(x)x.focus();},30);};
  
  if(canWrite&&!lkMove)lkFab(v,()=>lkSmartSheet(rer,{mode:'main'}));
  v.querySelectorAll('[data-lkidag]').forEach(b=>b.onclick=()=>{lkIdagOpen=!lkIdagOpen;rer();});
  v.querySelectorAll('[data-lkidr]').forEach(b=>b.onclick=()=>{const x=lkToday().find(z=>z.id===b.dataset.lkidr);if(!x)return;lkIdSheet(x,rer);});
  {const sb=v.querySelector("#lkSort");if(sb)sb.onclick=()=>lkSmartSheet(rer,{mode:"main"});const sc=v.querySelector("#lkSchool");if(sc)sc.onclick=()=>lkSmartSheet(rer,{mode:"hand"});}
  v.querySelectorAll('[data-lkkind]').forEach(b=>b.onclick=()=>{const k=b.dataset.lkkind;const nm=(($('#lkNew')||{}).value||'').trim()||(k==='laxa'?'Läxor':'Händelser');const l=lkAddKind(k,nm);lkNewList=false;go('lista-'+l.id);});
  const ni=v.querySelector('#lkNew');if(ni){ni.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();const l=lkAddList(ni.value);lkNewList=false;if(l)go('lista-'+l.id);}};}
  v.querySelectorAll('[data-lktpl]').forEach(b=>b.onclick=()=>{const t=lkById(b.dataset.lktpl);if(!t)return;const nm=($('#lkNew')||{}).value||'';const l=lkFromTpl(t);if(nm.trim())l.t=nm.trim().slice(0,60);lkNewList=false;saveHome('lists');go('lista-'+l.id);});
  lkHdrOver(todo,rer);
  {const si=v.querySelector('#lkSI');if(si)si.onclick=()=>{const o=document.getElementById('lkS'),w=o&&o.closest('.ie-card,.sheetbg');if(w){w.remove();si.classList.remove('on');return;}lkSearchSheet();si.classList.add('on');};}
  const mf=v.querySelector('#lkMoveOff');if(mf)mf.onclick=()=>{lkMove=false;rer();};}
function lkTitleEdit(l){if(!canWrite)return;setTimeout(()=>{const t=$('#title');if(!t||!document.body.contains(t))return;t.classList.add('t-ed');
  t.onclick=()=>{if(t.isContentEditable)return;const old=t.textContent;t.contentEditable='plaintext-only';if(!t.isContentEditable)t.contentEditable='true';t.focus();try{const r=document.createRange();r.selectNodeContents(t);const q=getSelection();q.removeAllRanges();q.addRange(r);}catch(e){}
    const done=()=>{t.onblur=null;t.onkeydown=null;t.contentEditable='false';const v=t.textContent.replace(/\s+/g,' ').trim().slice(0,60);if(!v||v===old){t.textContent=old;return;}l.t=v;if(l.nwl){delete l.nwl;const g=lkGuessIc(v);if(g&&l.ic==='📝')l.ic=g;}saveHome('lists');t.textContent=v;if(old!==LK_NEWT)toast('Namnet är ändrat');else keepScroll(()=>render0());};
    t.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();t.blur();}if(e.key==='Escape'){t.textContent=old;t.blur();}};t.onblur=done;};},0);}
function renderLista(v){let l=lkById(route.id);if(!l){setHeader('Hittades inte','');v.innerHTML='<div class="card">Den här listan finns inte längre.</div>';return;}
  if(l.kind==='laxa'){const H=lkHandTarget();if(H){lkSkWant='l';l=H;}}
  if(l.kind==='hand'){if(!lkSkOpen)lkSkTab=lkSkWant||'h';lkSkOpen=true;lkSkWant=null;}else lkSkOpen=false;
  lkSeen(l);if(l.id!=='todo')lkTitleEdit(l);lkHeadIc(l);
  if(lkNewFocus===l.id){lkNewFocus=null;setTimeout(()=>{const t=$('#title');if(t)t.click();},80);}// ny lista: rubriken markerad, så det man skriver blir namnet
  if(l.kind==='laxa')return renderLaxa(v,l);
  if(l.kind==='hand')return renderHand(v,l);
  if(l.kind==='note')return renderNote(v,l);
  if(lkOpenList!==l.id){lkOpen=null;lkAdd=null;lkMove=false;lkEdit=null;lkOpenList=l.id;}
  const c=lkCount(l);setHeader(l.t,c.all?(c.left?`${c.left} kvar av ${c.all}`:'Allt klart ✓'):'Tom lista');
  {const t=$('#title');t.textContent=l.t;}
  const V=l.id==='todo'?{...l,items:l.items.filter(i=>!i.ln)}:l;
  const empty=!V.items.length;
  const nd=canWrite&&!lkMove?V.items.filter(i=>!i.hd&&i.done).length:0;
  let h=nd?`<div class="lk-ctop" style="margin:0 0 10px"><div class="small muted" style="flex:1">${nd} avbockad${nd===1?'':'e'}</div><button type="button" class="btn small" id="lkClr">Rensa klara</button></div>`:'';
  h+=`<div class="card lk-card2${!l.kind&&/^att köpa$/i.test(l.t)?' lk-shop':''}">`;
  if(canWrite)h+=lkMove?`<div class="lk-ctop"><div class="small muted" style="flex:1">Dra i handtagen för att flytta, × tar bort</div><button type="button" class="btn small go" id="lkMoveOff">Klar</button></div>`:'';
  const isShop=!l.kind&&/^att köpa$/i.test(l.t);
  const firstBtn=empty&&!isShop&&canWrite&&!lkMove&&lkAdd!==l.id+'|';
  h+=empty&&!isShop?(firstBtn?`<button type="button" class="lk-first" data-lkplus="${l.id}|">+ Lägg till första punkten</button>${(T=>T.length&&l.nwl?`<div class="small muted" style="margin:14px 2px 6px">Eller starta från en mall</div><div class="lk-chips">${T.map(t=>`<button type="button" data-lkuse="${t.id}">${esc(t.t)}</button>`).join("")}</div>`:"")(home.lists.filter(x=>x.tpl))}`:canWrite?'':`<div class="small muted" style="padding:6px 4px 10px">Listan är tom.</div>`):lkSecsHTML(V,true,isShop?true:'first');
  if(canWrite&&!lkMove&&!firstBtn)h+=lkAdd===l.id+'|'?`<div class="lk-add"><input type="text" maxlength="120" enterkeyhint="done" placeholder="Lägg till … (flera rader går bra)" autocomplete="off" data-lkadd="" data-lkkey="${l.id}|"></div>`:`<div class="gf-plw" style="position:relative;display:flex;justify-content:center;align-items:center;min-height:44px">${isShop||!l.items.some(i=>i.hd)||(l.items[0]&&!l.items[0].hd)?`<button type="button" class="lk-addb" data-lkplus="${l.id}|">+ Lägg till${l.items.some(i=>i.hd)&&!isShop?' överst':''}</button>`:''}${!isShop?'<button type="button" class="lk-addb" id="lkHead">+ Ny rubrik</button>':''}${isShop?`<button type="button" class="qelink" id="shopHol" style="position:absolute;right:2px;top:50%;transform:translateY(-50%);margin:0">Från högtid ›</button>`:''}</div>`;
  h+=`</div>`;
  v.innerHTML=h;const rer=()=>keepScroll(()=>render0());
  lkBind(v,l,rer);{const sh=v.querySelector('#shopHol');if(sh)sh.onclick=()=>prepHolSheet(rer);}
  const q=v.querySelector('#lkQ');if(q){q.onkeydown=e=>{if(e.key!=='Enter')return;e.preventDefault();const t=q.value.trim();if(!t)return;let k=l.items.findIndex(x=>x.hd);if(k<0)k=l.items.length;l.items.splice(k,0,{id:uid(),t:lkTidy(t).slice(0,120),done:false,note:''});saveHome('lists');rer();setTimeout(()=>{const x=$('#lkQ');if(x)x.focus();},30);};}
  const hb=v.querySelector('#lkHead');if(hb)hb.onclick=()=>lkHeadSheet(l,null,rer);
  v.querySelectorAll('[data-lkuse]').forEach(b=>b.onclick=()=>{const t=lkById(b.dataset.lkuse);if(t){lkUseTpl(l,t);rer();}});
  const mf=v.querySelector('#lkMoveOff');if(mf)mf.onclick=()=>{lkMove=false;rer();};
  lkHdrList(l,rer);
  {const cb=v.querySelector('#lkClr');if(cb)cb.onclick=()=>lkClearDone(l,rer);}
  // ikonen vid rubriken öppnar Ikon och färg (lkHeadIc)
}
function lkFab(v,fn){if(!canWrite)return;const fb=document.createElement('button');fb.type='button';fb.className='lk-fab';fb.setAttribute('aria-label','Lägg till');fb.textContent='+';fb.onclick=fn;v.appendChild(fb);}
// Ta bort en lista (Ordna listor): första trycket på × gör krysset mörkt och ber om ett tryck till, andra trycket tar bort med Ångra
function lkDeleteList(link,rer,btn){const t=lkById(link.ln);if(!t)return;
  if(btn&&!btn.classList.contains('arm')){document.querySelectorAll('.lk-x.arm').forEach(x=>{x.classList.remove('arm');const r=x.closest('.lk-i');if(r)r.classList.remove('arm');});
    btn.classList.add('arm');const row=btn.closest('.lk-i');if(row)row.classList.add('arm');btn.setAttribute('aria-label','Tryck igen för att ta bort '+t.t);
    clearTimeout(lkDeleteList.tm);lkDeleteList.tm=setTimeout(()=>{btn.classList.remove('arm');if(row)row.classList.remove('arm');btn.setAttribute('aria-label','Ta bort '+t.t);},4000);return;}
  clearTimeout(lkDeleteList.tm);const T=lkTodoList();const li=home.lists.indexOf(t),ki=T.items.indexOf(link);home.lists.splice(li,1);T.items.splice(ki,1);saveHome('lists');rer();toastUndo(t.t+' borttagen',()=>{home.lists.splice(Math.min(li,home.lists.length),0,t);T.items.splice(Math.min(ki,T.items.length),0,link);saveHome('lists');rer();});}
function lkPickList(title,cb,skipId){const T=lkTodoEnsure();const L=[T,...home.lists.filter(x=>x.id!=='todo'&&!x.tpl&&!x.kind)];
  const bg=sheet(`<h2>${esc(title)}</h2><div class="lk-menu" style="flex-direction:column;align-items:stretch">${L.filter(x=>x.id!==skipId).map(x=>`<button type="button" class="btn" data-pl="${x.id}">${x.id==='todo'?'Att göra (huvudlistan)':esc(x.t)}</button>`).join('')}</div><div class="lk-ctop" style="margin:12px 0 0"><input type="text" id="lkPN" maxlength="60" enterkeyhint="done" placeholder="+ Ny lista, skriv namn och tryck Enter" autocomplete="off"></div>`,'Välj lista');
  {const pn=bg.querySelector('#lkPN');pn.onkeydown=e=>{if(e.key!=='Enter')return;e.preventDefault();const nl=lkAddList(pn.value);if(!nl)return;bg.remove();cb(nl,'');};}
  bg.querySelectorAll('[data-pl]').forEach(b=>b.onclick=()=>{const x=L.find(z=>z.id===b.dataset.pl);bg.remove();const hs=x.items.filter(i=>i.hd);if(!hs.length)return cb(x,'');
    const b2=sheet(`<h2>Under vilken rubrik?</h2><div class="lk-menu" style="flex-direction:column;align-items:stretch"><button type="button" class="btn" data-hh="">Utan rubrik</button>${hs.map(hh=>`<button type="button" class="btn" data-hh="${hh.id}">${esc(hh.t)}</button>`).join('')}</div>`,'Rubrik');b2.querySelectorAll('[data-hh]').forEach(q=>q.onclick=()=>{b2.remove();cb(x,q.dataset.hh);});});}
function lkTidy(t){t=String(t||'').replace(/\s+/g,' ').trim();if(!t)return t;const y=today.getFullYear();
  t=t.replace(/(^|[\s,(])(?:at\s+)?(\d{1,2})(?:[:.](\d{2}))?\s*(am|pm|a\.m\.|p\.m\.)(?=$|[\s,.!)])/gi,(m,a,h,mi,ap)=>{h=+h;if(h<1||h>12)return m;const pm=/^p/i.test(ap);const H=pm?(h===12?12:h+12):(h===12?0:h);return a+'kl '+H+(mi&&mi!=='00'?'.'+mi:'');});
  t=t.replace(/\bkl\.?\s*(\d{1,2})(?:[:.]?(\d{2}))?\b/gi,(m,h,mi)=>+h<24&&(!mi||+mi<60)?'kl '+(+h)+(mi?'.'+mi:''):m);
  t=t.replace(/(^|[\s,])([01]\d|2[0-3])[:.]?([0-5]\d)(?=$|[\s,.!])/g,(m,a,h,mi)=>{const n=+(h+mi);if(!/[:.]/.test(m)&&(n===y||n===y+1))return m;return a+'kl '+(+h)+'.'+mi;}).replace(/\bkl kl /gi,'kl ');
  t=lkClean(t);
  return t.charAt(0).toUpperCase()+t.slice(1);}
const LK_KEEP=/^(IKEA|ICA|LEGO|WIFI|USB|UEFA|HEMTEX|JYSK|SMS|TV|NASA)$/;
function lkClean(t){const L=t.replace(/[^A-Za-zÅÄÖåäöé]/g,'');if(L.length>=6&&L===L.toUpperCase())t=t.toLowerCase();else t=t.replace(/\b([A-ZÅÄÖ]{4,})\b/g,w=>LK_KEEP.test(w)?w:w.toLowerCase());
  const en=/\b(the|and|to|from|early|late|next|get|remember|finishes|finish|picked|up|school|kit|bring|needs?)\b/i.test(t);
  t=t.replace(/\b(alfie|millie|malin|lee)(s?)\b/gi,(m,n,sx)=>n.charAt(0).toUpperCase()+n.slice(1).toLowerCase()+(sx?(en?"'s":'s'):''));
  t=t.replace(/\s+([!?.,:;])/g,'$1').replace(/([!?])\1+/g,'$1').replace(/\s{2,}/g,' ').trim();return t;}
const LK_STORES=['Biltema','Rusta','Clas Ohlson','Jula','IKEA','Bauhaus','Hornbach','Byggmax','Granngården','Plantagen','Blomsterlandet','Hemtex','Jysk','Åhléns','Lindex','H&M','KappAhl','Cubus','Gina Tricot','Stadium','Intersport','XXL','Lekia','BR Leksaker','Toys R Us','Normal','Dollarstore','Ö&B','Søstrene Grene','Panduro','Kjell & Co','Elgiganten','MediaMarkt','NetOnNet','Apoteket','Apotek Hjärtat','Kronans Apotek','Apotek','Systembolaget','Lyko','Kicks','Granit','Flying Tiger','Willys','Coop','ICA','Lidl','Hemköp','City Gross','Amazon','Adlibris','Bokus','Akademibokhandeln','Babyshop','Polarn O. Pyret','Ellos','Zalando','Rusta','Teknikmagasinet','Busfrö','Didriksons','Naturkompaniet','Jollyroom','Lekmer','Temu','Shein','Wish','Mio','Hööks','Arken Zoo','Zoo.se','Blocket','Tradera','Postnord'];
const lkNorm=x=>String(x||'').toLowerCase().replace(/[^a-zåäöø0-9&]/g,'');
const LK_STN=Object.fromEntries(LK_STORES.map(x=>[lkNorm(x),x]).concat([['clasohlsson','Clas Ohlson'],['claesohlson','Clas Ohlson'],['clas','Clas Ohlson'],['kjell','Kjell & Co'],['kjellco','Kjell & Co'],['hm','H&M'],['ob','Ö&B'],['ochb','Ö&B'],['systemet','Systembolaget'],['bolaget','Systembolaget'],['apoteket','Apoteket'],['tiger','Flying Tiger'],['sostrene','Søstrene Grene'],['söstrenegrene','Søstrene Grene'],['elgiganten','Elgiganten'],['ica','ICA'],['ikea','IKEA'],['xxl','XXL'],['polarn','Polarn O. Pyret'],['polarnopyret','Polarn O. Pyret']]));
const lkStore=x=>LK_STN[lkNorm(x)]||'';
function lkShopParse(line,loose){let t=String(line||'').replace(/^\s*([-•*]|\d+[.)])\s*/,'').trim();if(!t)return null;
  let m=t.match(/^([^:]{2,30}):\s*(.+)$/);if(m&&lkStore(m[1]))return {t:m[2].trim(),s:lkStore(m[1])};
  m=t.match(/^(.+?)\s+(?:på|hos|från|i|via)\s+([^,]{2,30})$/i);if(m){const st=lkStore(m[2]);if(st)return {t:m[1].trim(),s:st};if(loose&&m[2].split(/\s+/).length<=3)return {t:m[1].trim(),s:m[2].trim().replace(/^./,c=>c.toUpperCase())};}
  const w=t.split(/\s+/);for(let k=Math.min(3,w.length-1);k>=1;k--){const st=lkStore(w.slice(-k).join(' '));if(st)return {t:w.slice(0,-k).join(' ').replace(/[\s,:–-]+$/,''),s:st};}
  return null;}
function lkShopList(){return home.lists.find(x=>!x.kind&&!x.tpl&&/^att köpa$/i.test(x.t))||lkAddList('Att köpa');}
const SHOP_DEPT={flask:'Kött & fisk',farss:'Kött & fisk',kyckling:'Kött & fisk',kott:'Kött & fisk',fisk:'Kött & fisk',mejeri:'Mejeri & ägg',gron:'Frukt & grönt',brod:'Bröd',fardig:'Frys & färdigmat',tillb:'Skafferi',ovr:'Övrigt'};
const SHOP_ORDER=['Frukt & grönt','Bröd','Kött & fisk','Mejeri & ägg','Frys & färdigmat','Skafferi','Övrigt'];
function shopDept(name){if(/banan|äpple|äpplen|päron|apelsin|clementin|citron|lime\b|druv|melon|bär\b|jordgubb|blåbär|hallon|frukt|avokado|mango|kiwi|ananas|persika|plommon|sallad|tomat|gurka|paprika|lök|morot|potatis|broccoli|blomkål|spenat|svamp|champinjon|squash|purjo|ingefära|vitlök|örter|koriander|persilja|basilika/i.test(name))return 'Frukt & grönt';return SHOP_DEPT[guessInvCat(name)]||'Övrigt';}
function shopHead(L,name,hol){let hd=L.items.find(x=>x.hd&&x.t.toLowerCase()===name.toLowerCase());if(hd)return hd;hd={id:uid(),t:name,hd:1};
  if(!hol){const mine=SHOP_ORDER.indexOf(name);let k=-1;if(mine>=0)k=L.items.findIndex(x=>x.hd&&(SHOP_ORDER.indexOf(x.t)<0||SHOP_ORDER.indexOf(x.t)>mine));if(k>=0)L.items.splice(k,0,hd);else L.items.push(hd);}else L.items.push(hd);return hd;}
function shopAddFood(L,t,tag,hol){const text=lkTidy(t).slice(0,120);if(!text)return [null,null];
  const ex=L.items.find(x=>!x.hd&&!x.done&&String(x.t).toLowerCase()===text.toLowerCase());
  if(ex){if(tag&&!(ex.note||'').includes(tag))ex.note=((ex.note?ex.note+', ':'')+tag).slice(0,200);return [ex.id,null];}
  const hd=shopHead(L,hol||shopDept(text),!!hol);const it={id:uid(),t:text,done:false,note:tag||''};lkPut(L,hd.id,it);return [it.id,hd.id];}
function lkNonFood(){const x=home.lists.find(z=>!z.kind&&!z.tpl&&/^(handla|övriga inköp)/i.test(z.t));if(x){if(/^handla/i.test(x.t)){x.t='Övriga inköp';saveHome('lists');}return x;}return lkAddList('Övriga inköp');}
function lkShopAdd(L,t,st){if(!st||st==='Övrigt')return shopAddFood(L,t,'');if(L===lkShopList())L=lkNonFood();let hd=L.items.find(x=>x.hd&&x.t.toLowerCase()===st.toLowerCase());let nh=null;if(!hd){hd={id:uid(),t:st,hd:1};L.items.push(hd);nh=hd.id;}const it={id:uid(),t:lkTidy(t).slice(0,120),done:false,note:''};lkPut(L,hd.id,it);return [it.id,nh];}

const LK_WDX=[['sön','sunday','sun'],['mån','monday','mon'],['tis','tuesday','tue'],['ons','wednesday','wed'],['tor','thursday','thu'],['fre','friday','fri'],['lör','saturday','sat']];
const LK_ENM=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
function lkRelDate(txt){const s=String(txt||'');const low=s.toLowerCase();const now=new Date(today);now.setHours(0,0,0,0);const at=(n,m)=>({iso:lkIso(new Date(now.getTime()+n*864e5)),span:[m.index,m.index+m[0].length]});let m;
  if((m=/\b(?:(?:on|the)\s+)?(\d{1,2})(?:st|nd|rd|th)?\s+(?:of\s+)?(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?|\b(?:on\s+)?(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})(?:st|nd|rd|th)?\b/i.exec(s))){const d=+(m[1]||m[4]),mo=LK_ENM.indexOf((m[2]||m[3]).toLowerCase().slice(0,3));if(mo>=0&&d>=1&&d<=31){let dt=new Date(now.getFullYear(),mo,d);if((now-dt)/864e5>200)dt=new Date(now.getFullYear()+1,mo,d);return {iso:lkIso(dt),span:[m.index,m.index+m[0].length]};}}
  if((m=/(?:^|\s)(?:i\s*övermorgon|day after tomorrow)(?=$|[\s,.!?])/i.exec(low)))return at(2,m);
  if((m=/(?:^|\s)(?:i\s*morgon|imorgon|imorrn|tomorrow|tmrw)(?=$|[\s,.!?])/i.exec(low)))return at(1,m);
  if((m=/(?:^|\s)(?:i\s*dag|idag|ikväll|i\s*kväll|today|tonight)(?=$|[\s,.!?])/i.exec(low)))return at(0,m);
  const rx=/(?:^|\s)(?:(nästa|next|på|this|on|till|until|by|den här|denna|kommande)\s+)?(sön|mån|tis|ons|tors?|fre|lör|sunday|monday|tuesday|wednesday|thursday|friday|saturday)(dag|day)?(?:en|s)?(?=$|[\s,.!?])/i;
  if((m=rx.exec(low))){const w=m[2].slice(0,3);const k=LK_WDX.findIndex(z=>z[0]===w||z[2]===w);if(k>=0){let n=(k-now.getDay()+7)%7;if(/nästa|next/.test(m[1]||'')){const nm=((8-now.getDay())%7)||7;n=nm+((k+6)%7);}else if(n===0&&/till|until|by/.test(m[1]||''))n=7;return at(n,m);}}
  if((m=/(?:^|\s)(?:next week|nästa vecka|nästa veckan)(?=$|[\s,.!?])/i.exec(low))){const nm=((8-now.getDay())%7)||7;return {iso:lkIso(new Date(now.getTime()+nm*864e5)),span:[m.index,m.index]};}
  return null;}
function lkTodoDate(t){const r=lkRelDate(t);if(!r)return null;const tt=(t.slice(0,r.span[0])+' '+t.slice(r.span[1])).replace(/\s{2,}/g,' ').replace(/^[\s:–\-,.;]+|[\s:–\-,.;]+$/g,'').trim();return {dd:r.iso,t:tt||t};}
function lkPut(x,hd,it){if(x&&x.id==='todo'&&it&&it.t&&!it.ln&&!it.hd&&!it.dd){const r=lkTodoDate(it.t)||(()=>{const a=lkDateFrom(it.t);return a?{dd:a.iso,t:(it.t.slice(0,a.span[0])+' '+it.t.slice(a.span[1])).replace(/\s{2,}/g,' ').trim()||it.t}:null;})();if(r){it.dd=r.dd;it.t=r.t;}}if(it&&it.t&&!it.ln&&!it.hd)it.t=lkTidy(it.t);lkEnsure(x);if(!hd){let k=x.items.findIndex(z=>z.hd);if(k<0)k=x.items.length;x.items.splice(k,0,it);}else{const hi=x.items.findIndex(z=>z.id===hd);let k=x.items.findIndex((z,ix)=>ix>hi&&z.hd);if(k<0)k=x.items.length;x.items.splice(k,0,it);}saveHome('lists');}
function lkMoveSheet(l,it,rer){lkPickList('Flytta till …',(x,hd)=>{const k=l.items.indexOf(it);if(k>=0)l.items.splice(k,1);lkOpen=null;lkPut(x,hd,it);rer();toast('Flyttad till '+(x.id==='todo'?'Att göra':x.t));},l.id);}
function lkSearchSheet(){const bg=sheet(`<h2>Sök i listorna</h2><div class="lk-srow"><input id="lkS" type="search" placeholder="Sök punkt eller kommentar …" autocomplete="off"></div><div id="lkSr"></div>`,'Sök');const inp=bg.querySelector('#lkS'),R=bg.querySelector('#lkSr');
  const run=()=>{const q=inp.value.trim().toLowerCase();if(!q){R.innerHTML='';return;}const hits=[];for(const l of home.lists)for(const i of l.items)if(!i.hd&&!i.ln&&((i.t||'').toLowerCase().includes(q)||(i.note||'').toLowerCase().includes(q)))hits.push({l,i});
    R.innerHTML=hits.length?hits.slice(0,40).map((h,k)=>`<button type="button" class="irow2 ir-main" data-sh="${k}" style="width:100%;border-bottom:1px solid var(--line)"><span class="ir-t">${i2(h.i)}<small>${esc(h.l.id==='todo'?'Att göra':h.l.t)}${h.i.done?' · klar':''}</small></span></button>`).join(''):'<p class="hint">Inga träffar.</p>';
    R.querySelectorAll('[data-sh]').forEach(b=>b.onclick=()=>{const h=hits[+b.dataset.sh];bg.remove();if(h.l.id==='todo')go('listor');else go('lista-'+h.l.id);});};
  const i2=i=>esc(i.t);inp.oninput=run;inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();inp.blur();}};setTimeout(()=>inp.focus(),60);}
function lkHwClean(w){w=w||{};const t=(v,n)=>typeof v==='string'?v.slice(0,n):'';const dt=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)?v:'';return {wk:t(w.wk,40),dt:dt(w.dt),p:t(w.p,160),s:t(w.s,3000),q:t(w.q,3000),old:(Array.isArray(w.old)?w.old:[]).slice(0,80).map(o=>({wk:t(o&&o.wk,40),dt:dt(o&&o.dt),p:t(o&&o.p,160),s:t(o&&o.s,3000),q:t(o&&o.q,3000)}))};}
const lkWkNow=()=>{const d=today;const t=new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()));const dn=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-dn);const y0=new Date(Date.UTC(t.getUTCFullYear(),0,1));return 'Vecka '+Math.ceil(((t-y0)/864e5+1)/7);};
let lkHwEd=false;

// ----- smart inmatning i Listor
function smPlain(){return home.lists.filter(x=>!x.kind&&!x.tpl&&x.id!=='todo');}
const SM_SCH=/skol|\bfsk\b|förskol|school|nursery|preschool|kindergarten|fritids|klass|lucia|temadag|utflykt|ta med|bring|pick(ed)? ?up|hämta|lämna|drop ?off|\bpe\b|gympa|idrott|föräldramöte|utvecklingssamtal|parents'? evening/i;
const SM_HW=/\bläx(a|an|or)\b|homework|\bsid(\.|a|or|orna)?\s*\d|\bpages?\s*\d|läsebok|reading book/i;
const SM_BUY=/^(köp|köpa|handla|buy|pick up some)\s+/i;
function smSplit(txt){const out=[];for(const line of String(txt||'').replace(/\r/g,'').split('\n')){const l=line.replace(/^\s*([-•*]|\d+[.)])\s*/,'').trim();if(!l)continue;const parts=l.split(/\s*[;,]\s+(?=[^\d])|\s+(?:and also|och sen|och så)\s+/i).map(x=>x.trim()).filter(Boolean);out.push(...(parts.length>1?parts:[l]));}return out;}
function smWhoOf(t){const f=/förskol|\bfsk\b|nursery|preschool|kindergarten/i.test(t),sc=/\bskol(a|an)\b|school|fritids|klass/i.test(t);return f&&!sc?'f':sc&&!f?'s':'';}
function smRule(txt,mode){const rows=[];const P=smPlain();
  {const m=String(txt).match(/^\s*(anteckning|note|notes)\s*[:\-–]?\s*([\s\S]*)$/i);if(m){const L=m[2].split('\n');return [{t:lkTidy(L[0]||'Anteckning').slice(0,60),dest:'note',txt:L.slice(1).join('\n').trim()}];}}
  {const m=String(txt).match(/^\s*(ny lista|new list|skapa lista|lista)\s*[:\-–]?\s*([^:\n]+)(?:[:\n]([\s\S]*))?$/i);if(m&&/^(ny lista|new list|skapa lista)/i.test(m[1])){return [{t:lkTidy(m[2].trim()).slice(0,60),dest:'newlist',items:(m[3]||'').split(/\n|,/).map(x=>x.replace(/^\s*([-•*]|\d+[.)])\s*/,'').trim()).filter(Boolean).slice(0,60)}];}}
  for(const seg of smSplit(txt)){const tk=seg.match(/^(ta med|glöm inte|bring|remember to bring)\b[:\s]*(.*)$/i);const prev=rows[rows.length-1];
    if(tk&&prev&&prev.dest==='hand'){prev.tk=(prev.tk?prev.tk+'; ':'')+tk[2];continue;}
    const dm=lkDateFrom(seg),rm=dm?null:lkRelDate(seg);const d=dm?dm.iso:rm?rm.iso:'';const span=dm?dm.span:rm?rm.span:null;
    const strip=t=>span?(t.slice(0,span[0])+' '+t.slice(span[1])).replace(/\s{2,}/g,' ').replace(/^[\s:–\-,.;]+|[\s:–\-,.;]+$/g,'').trim()||t:t;
    if(SM_HW.test(seg)){rows.push({t:strip(seg),dest:'laxa',d});continue;}
    if(d&&(SM_SCH.test(seg)||mode==='hand')){const tm=strip(seg).match(/^(.*?)[,\s]+(?:ta med|bring|remember to bring)\s+(.+)$/i);const base=tm?tm[1]:strip(seg);rows.push({t:lkTidy(base.replace(/\s*\b(på|i|för|med|at|from)?\s*(fsk|förskolan|förskola|skolan|school|nursery)\b\s*/ig,' ').trim()||base),dest:'hand',d,w:smWhoOf(seg),tk:tm?tm[2]:''});continue;}
    const sp=lkShopParse(seg,false);if(sp&&sp.t){rows.push({t:sp.t.replace(SM_BUY,''),dest:'kop',store:sp.s,d:''});continue;}
    if(SM_BUY.test(seg)){rows.push({t:strip(seg).replace(SM_BUY,''),dest:'kop',store:'',d:''});continue;}
    let hit=null;const low=' '+seg.toLowerCase()+' ';
    for(const L of P){for(const h of L.items.filter(i=>i.hd)){const w=h.t.toLowerCase().trim();if(w.length>=3&&new RegExp('(^|[^a-zåäö])'+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(s|\'s)?([^a-zåäö]|$)').test(low)){hit={dest:'l:'+L.id,hd:h.id};break;}}if(hit)break;
      const lw=L.t.toLowerCase().split(/\s+/).filter(w=>w.length>=4);if(lw.some(w=>low.includes(' '+w)||low.includes(w.slice(0,Math.max(4,w.length-2))))){hit={dest:'l:'+L.id,hd:''};break;}}
    if(hit&&!d){rows.push({t:seg,...hit});continue;}
    if(mode==='hand'){rows.push({t:lkTidy(strip(seg)),dest:'hand',d,w:smWhoOf(seg),tk:''});continue;}
    rows.push({t:strip(seg),dest:'todo',d});}
  return rows.map(r=>({...r,t:lkTidy(r.t).slice(0,120)}));}

const HWFIX_RAW='Läs kapitel Valles verkstad. sid. 48-51 till fredagen den 4/12\n\nLäs texten 3-5ggr eller tills ni tycker att det flyter.\n\nKom ihåg att ta med läseboken på fredagen så att jag kan skriva in i protokollet hur det går.\n\nFrågor till kapitlet:\n\nKlassen ska på studiebesök i en bilverkstad. Samtala om vad en verkstad är och om det finn andra typer av verkstäder än bilverkstäder.\n\nValle har tryckt upp reklamtröjor. Prata om reklam på kläder, har du några kläder med reklam på? Vad är det för budskap eller reklam?\n\nBarnen i boken hamnar i ett dilemma. Alla tre vill ha den magiska kulan. Vem hade egentligen mest rätt till kulan? Hur skulle du ha gjort eller löst problemet?';
function hwFixScan(){const tok=t=>new Set(String(t).toLowerCase().replace(/[^a-zåäö0-9 ]+/g,' ').split(/\s+/).filter(w=>w.length>=4));
  const lines=HWFIX_RAW.split('\n').filter(x=>x.trim()).map(tok);const out=[];
  for(const L of home.lists||[]){if(L.kind==='laxa')continue;
    for(const i of L.items||[]){if(i.hd||!i.t)continue;const a=tok(i.t);if(a.size<2)continue;if(lines.some(b=>{let n=0;a.forEach(w=>{if(b.has(w))n++;});return n/a.size>=0.7;}))out.push({L,id:i.id,t:i.t,ev:false});}
    for(const e of L.ev||[]){if(!e.t)continue;const a=tok(e.t);if(a.size<2)continue;if(lines.some(b=>{let n=0;a.forEach(w=>{if(b.has(w))n++;});return n/a.size>=0.7;}))out.push({L,id:e.id,t:e.t,ev:true});}}
  return out;}
function hwFixMaybe(){try{if(localStorage.getItem('matsedel-hwfix-1')||!canWrite||document.querySelector('.sheetbg,.ie-card'))return;
  const hits=hwFixScan();const has=(home.lists||[]).some(L=>L.kind==='laxa'&&L.hw&&/valles verkstad/i.test((L.hw.p||'')+(L.hw.s||'')+(L.hw.old||[]).map(x=>x.p).join(' ')));
  if(!hits.length){if(!(home.lists||[]).length)return;localStorage.setItem('matsedel-hwfix-1','1');return;}
  const bg=sheet(`<h2>Samla läxan på ett ställe?</h2><p class="hint" style="margin-top:0">Jag hittade ${hits.length} rader som verkar höra till läxan om Valles verkstad. Valda rader tas bort och läxan läggs in som en enda post${has?' (den finns redan, så den läggs inte till igen)':''}.</p><div id="hwfL">${hits.map((h,k)=>`<label class="hwf-r"><input type="checkbox" data-k="${k}" checked><span>${esc(h.t.slice(0,110))}<small> · ${esc(h.L.t||'')}</small></span></label>`).join('')}</div><div class="tagbtns"><button class="btn" id="hwfNo">Behåll</button><button class="btn primary" id="hwfOk">Ta bort och samla</button></div>`,'Läxor');
  bg.querySelector('#hwfNo').onclick=()=>{try{localStorage.setItem('matsedel-hwfix-1','1');}catch(e){}bg.remove();};
  bg.querySelector('#hwfOk').onclick=()=>{const sel=[...bg.querySelectorAll('[data-k]:checked')].map(c=>hits[+c.dataset.k]);
    for(const h of sel){if(h.ev)h.L.ev=(h.L.ev||[]).filter(e=>e.id!==h.id);else h.L.items=(h.L.items||[]).filter(i=>i.id!==h.id);}
    if(!has){const r=lkHwParse(HWFIX_RAW);let X=home.lists.find(x=>x.kind==='laxa');if(!X)X=lkAddList('Läxor');lkHwNorm(X);lkHwInsert(X,{wk:r.wk||lkWkNow(),dt:r.dt||'',p:r.p,s:r.s,q:r.q});}
    try{localStorage.setItem('matsedel-hwfix-1','1');}catch(e){}saveHome('lists');bg.remove();keepScroll(render);toast('Läxan ligger nu samlad');};}catch(e){}}
function smIsHw(raw){const nz=String(raw).split('\n').filter(x=>x.trim());if(nz.length<3)return false;return /(^|\n)\s*fr[åa]gor\b/i.test(raw)||/\bläxa\b/i.test(raw)||(/\bläs\b/i.test(raw)&&/\b(sid\.?|sidor|kapitel)\b/i.test(raw));}
function smDestLbl(r){const dt=r.d?' · '+lkDLabel(r.d).replace(/^(Idag|I morgon) · .*/,'$1').replace(/ · om \d+ dagar/,''):'';
  if(r.dest==='newlist')return '📝 Ny lista'+(r.items&&r.items.length?' · '+r.items.length+' punkter':'');if(r.dest==='note')return '🗒️ Ny anteckning';
  if(r.dest==='todo')return '✓ Att göra'+dt;if(r.dest==='kop')return '🛒 Att köpa'+(r.store?' · '+r.store:'');if(r.dest==='hand')return '📅 Skola & förskola'+dt+(r.w?' · '+LK_W[r.w]:'');if(r.dest==='laxa')return '📚 Läxa'+dt;
  if(r.dest.startsWith('l:')){const L=lkById(r.dest.slice(2));if(!L)return '✓ Att göra';const h=r.hd&&L.items.find(i=>i.id===r.hd);return (L.ic||'📝')+' '+L.t+(h?' › '+h.t:'');}return r.dest;}
function smPick(r,done){const opts=[...(r.dest==='newlist'||r.dest==='note'?[[r.dest,'',smDestLbl(r)]]:[]),['todo','','✓ Att göra'],['kop','','🛒 Att köpa'],...smPlain().filter(L=>!/^att köpa$/i.test(L.t)).flatMap(L=>[['l:'+L.id,'',(L.ic||'📝')+' '+L.t],...L.items.filter(i=>i.hd).map(h=>['l:'+L.id,h.id,'　› '+h.t])]),['hand','','📅 Skola & förskola'],['laxa','','📚 Läxor']];
  const needD=()=>['todo','hand','laxa'].includes(r.dest);
  const bg=sheet(`<h2>Var ska den?</h2><div class="small muted" style="margin:-6px 0 10px">${esc(r.t)}</div><div class="sm-opts">${opts.map(([d,h,l],k)=>`<button type="button" data-k="${k}" class="${r.dest===d&&(r.hd||'')===h?'on':''}">${esc(l)}</button>`).join('')}</div>
    <div id="smDt" style="margin-top:12px"${needD()?'':' hidden'}><div class="small muted">Datum</div><div class="lk-chp" style="margin-top:6px"><button type="button" data-dd="0">Idag</button><button type="button" data-dd="1">I morgon</button><label class="lk-dtl"><input type="date" id="smDi" value="${r.d||''}"></label><button type="button" data-dd="x">Inget</button></div></div>
    <button type="button" class="btn primary" id="smPk" style="width:100%;margin-top:14px;justify-content:center">Klar</button>`,'Välj');
  bg.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const [d,h]=opts[+b.dataset.k];r.dest=d;r.hd=h;if(d==='hand'&&!r.d)r.d=lkTd();bg.querySelectorAll('[data-k]').forEach(z=>z.classList.toggle('on',z===b));bg.querySelector('#smDt').hidden=!needD();});
  bg.querySelectorAll('[data-dd]').forEach(b=>b.onclick=()=>{const k=b.dataset.dd;r.d=k==='x'?'':lkIso(addDays(today,+k));bg.querySelector('#smDi').value=r.d;});
  bg.querySelector('#smDi').onchange=e=>{r.d=e.target.value||'';};
  bg.querySelector('#smPk').onclick=()=>{if(r.dest==='hand'&&!r.d)r.d=lkTd();bg.remove();done();};}
function smSave(rows,rer,direct){const before=JSON.stringify(home.lists);let n=0;
  for(const r of rows){const t=(r.t||'').trim();if(!t)continue;n++;
    if(r.dest==='kop'){lkShopAdd(lkShopList(),t,r.store||'Övrigt');continue;}
    if(r.dest==='newlist'){const L=lkAddList(t);if(L)for(const x of r.items||[])lkPut(L,'',{id:uid(),t:x,done:false,note:''});continue;}
    if(r.dest==='note'){const l={id:uid(),t:t.slice(0,60),kind:'note',txt:(r.txt||'').slice(0,20000),items:[]};home.lists.push(l);lkTodoEnsure().items.push({id:uid(),t:'',ln:l.id});continue;}
    if(r.dest.startsWith('l:')){const L=lkById(r.dest.slice(2));if(L){lkPut(L,r.hd||'',{id:uid(),t,done:false,note:''});continue;}}
    if(r.dest==='hand'){let T=lkHandTarget();if(!T){T={id:uid(),t:'Skola & förskola',ic:'📅',kind:'hand',ev:[],items:[]};home.lists.push(T);lkTodoEnsure().items.push({id:uid(),t:'',ln:T.id});}T.ev=T.ev||[];T.ev.push({id:uid(),t:lkTidy(t).slice(0,120),d:r.d||lkTd(),x:'',tk:r.tk||'',...(r.w?{w:r.w}:{})});continue;}
    if(r.dest==='laxa'){let X=home.lists.find(x=>x.kind==='laxa');if(!X)X=lkAddList('Läxor');lkHwNorm(X);lkHwInsert(X,{wk:r.d?lkWkOf(r.d):lkWkNow(),dt:r.d||'',p:t.slice(0,160),s:'',q:''});continue;}
    lkPut(lkTodoEnsure(),'',{id:uid(),t,done:false,note:'',...(r.d?{dd:r.d}:{})});}
  saveHome('lists');rer();if(!n)return;const undo=()=>{home.lists=cleanHome({lists:JSON.parse(before)}).lists;saveHome('lists');rer();};
  if(direct&&rows.length===1){const r=rows[0];toastUndo('Lades i '+smDestLbl(r).replace(/^\S+\s+/,''),undo);const d=document.querySelector('.toast.act');if(d){d.insertAdjacentHTML('beforeend','<button type="button" class="tch">Ändra</button>');d.querySelector('.tch').onclick=()=>{d.remove();undo();smPick(r,()=>smSave([r],rer,true));};}return;}
  toastUndo(n+(n===1?' sak sorterad':' saker sorterade'),undo);}
function smPreview(rows,rer,raw,mode){
  const bg=sheet(`<h2>Det här hittade jag</h2><div class="small muted" style="margin:-6px 2px 10px">Tryck på platsen för att ändra.</div><div id="smB"></div><button type="button" class="btn primary" id="smOk" style="width:100%;margin-top:12px;justify-content:center">Lägg in</button><div class="qesub"><button type="button" class="qelink" id="smBack">‹ Ändra texten</button><span></span></div>`,'Förhandsvisning');
  const B=bg.querySelector('#smB');
  const draw=()=>{B.innerHTML=rows.map((r,k)=>`<div class="sm-r"><input type="text" data-st="${k}" maxlength="120" value="${esc(r.t)}"><button type="button" class="lk-x" data-sx="${k}" aria-label="Ta bort">×</button><button type="button" class="sm-d" data-sd="${k}">${esc(smDestLbl(r))} <span>▾</span></button>${r.tk?`<div class="sm-tk">🎒 ${esc(r.tk)}</div>`:''}${r.items&&r.items.length?`<div class="sm-tk">${esc(r.items.slice(0,8).join(', '))}${r.items.length>8?' …':''}</div>`:''}${r.dest==='note'&&r.txt?`<div class="sm-tk">${esc(r.txt.slice(0,90))}${r.txt.length>90?'…':''}</div>`:''}</div>`).join('')||'<p class="hint">Inget kvar att lägga in.</p>';
    B.querySelectorAll('[data-st]').forEach(i=>i.oninput=()=>{rows[+i.dataset.st].t=i.value;});
    B.querySelectorAll('[data-sx]').forEach(b=>b.onclick=()=>{rows.splice(+b.dataset.sx,1);draw();});
    B.querySelectorAll('[data-sd]').forEach(b=>b.onclick=()=>smPick(rows[+b.dataset.sd],draw));};
  draw();
  bg.querySelector('#smOk').onclick=()=>{bg.remove();smSave(rows,rer);};
  bg.querySelector('#smBack').onclick=()=>{bg.remove();if(!document.getElementById('lkInl'))lkSmartSheet(rer,{mode,raw});};}
function lkSmartSheet(rer,o){o=o||{};const mode=o.mode||'main';const hand=mode==='hand';
  const bodyH=`<div class="sm-row"><textarea id="smT" rows="1" placeholder="${hand?'Vad händer och när? T.ex. Lucia fre 11/12 kl 14.30':'Vad ska läggas till?'}"></textarea><button type="button" class="sm-send" id="smGo" aria-label="Lägg till">↑</button></div>
    ${hand?'':`<div class="sm-alt" id="smTy">${SM_TYPES.filter(t=>t[0]==='newlist'||t[0]==='note').map(([k,n])=>`<button type="button" data-smk="${k}" class="${(o.force||'')===k?'on':''}">${k==='note'?'📝':'📋'} ${k==='note'?'Anteckning':'Ny lista'}</button>`).join('')}<button type="button" class="qelink" id="smHint" hidden></button></div>`}`;const inline=o.inline;const bg=inline?(inline.innerHTML=bodyH,inline):sheet(bodyH,'Lägg till');
  const rm=()=>{if(!inline){bg.remove();return;}const b=bg.querySelector('#smGo');if(b)b.disabled=false;};
  const ta=bg.querySelector('#smT');if(o.raw)ta.value=o.raw;if(!inline)setTimeout(()=>ta.focus(),80);
  let force=hand?'':(o.force||'');
  bg.querySelectorAll('[data-smk]').forEach(b=>b.onclick=()=>{force=force===b.dataset.smk?'':b.dataset.smk;bg.querySelectorAll('[data-smk]').forEach(z=>z.classList.toggle('on',z.dataset.smk===force));hint();});
  const hint=()=>{const h=bg.querySelector('#smHint');if(!h)return;const raw=ta.value;const hw=!force&&raw.trim().length>6&&/\bläxa\b|\bkapitel\b|\bsid\.?\s*\d|\bläs\b.*\b(sid|kapitel|bok)|\bfrågor\b/i.test(raw);h.hidden=!hw;if(hw){h.textContent='Ser ut som en läxa. Tryck här för att lägga den i Läxor ›';h.onclick=()=>{force='laxa';bg.querySelectorAll('[data-smk]').forEach(z=>z.classList.toggle('on',z.dataset.smk===force));hint();};}};
  ta.addEventListener('input',hint);
  ta.addEventListener('input',()=>{ta.style.height='auto';ta.style.height=Math.min(240,ta.scrollHeight+2)+'px';});
  const go=()=>{const raw=ta.value.trim();if(!raw){ta.focus();return;}const btn=bg.querySelector('#smGo');let rows=null;
    if(force){const nz=raw.split('\n').map(x=>x.trim()).filter(Boolean);rm();
      if((force==='laxa'||force==='hand')&&(nz.length>=3||raw.length>350)){lkPastePreview(rer,raw,force,{});return;}
      let R;
      if(force==='newlist')R=[{t:nz[0].slice(0,60),dest:'newlist',items:nz.slice(1).map(x=>x.replace(/^[-–•*]\s*/,'').slice(0,120)).slice(0,60)}];
      else if(force==='note')R=[{t:nz[0].slice(0,60),dest:'note',txt:nz.slice(1).join('\n')}];
      else{R=smRule(raw,mode).map(r=>({...r,dest:force}));for(const r of R){if(force==='kop')r.store=r.store||'Övrigt';if((force==='hand'||force==='laxa')&&!r.d&&force==='hand')r.d=lkTd();}}
      smPreview(R,rer,raw,mode);return;}
    if(smIsHw(raw)){rm();lkPastePreview(rer,raw,'laxa',hand?{target:o.target}:{});return;}
    {const nl=raw.split('\n').filter(x=>x.trim()).length;if((raw.length>350||nl>=6)&&!/^(anteckning|note|ny lista|new list)\b/i.test(raw)){rm();lkPastePreview(rer,raw,hand?'hand':lkDetect(raw),hand?{target:o.target}:{});return;}rows=smRule(raw,mode);}
    if(!document.body.contains(bg))return;rm();
    if(rows.length===1&&mode==='main'&&((rows[0].dest==='todo'&&!rows[0].d)||rows[0].dest==='kop')){smSave(rows,rer,true);return;}
    smPreview(rows,rer,raw,mode);};
  bg.querySelector('#smGo').onclick=go;ta.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!ta.value.includes('\n')&&ta.value.length<80){e.preventDefault();go();}};
}
const SM_TYPES=[['','Auto'],['todo','Att göra'],['kop','Inköp'],['laxa','Läxa'],['hand','Skola & fsk'],['newlist','Lista'],['note','Anteckning']];
const go2=r=>go(r);
function lkHwParse(raw){const lines=String(raw||'').replace(/\r/g,'').split('\n').map(x=>x.trim());const nz=lines.filter(Boolean);if(!nz.length)return null;
  let qi=lines.findIndex(x=>/^fr[åa]gor\b/i.test(x));let q=[],before;
  if(qi>=0){q=lines.slice(qi+1).filter(Boolean);before=lines.slice(0,qi).filter(Boolean);}
  else{q=nz.filter(x=>/\?\s*$/.test(x));before=nz.filter(x=>!/\?\s*$/.test(x));}
  let pi=before.findIndex(x=>/sid|kapitel|sidor/i.test(x));if(pi<0)pi=0;
  let pt=before[pi]||'';const rest=before.filter((x,i)=>i!==pi);
  pt=pt.replace(/^läs\s+/i,'').replace(/[.\s]+$/,'');pt=pt.charAt(0).toUpperCase()+pt.slice(1);
  let wk='';const M='jan feb mar apr maj jun jul aug sep okt nov dec'.split(' ');const m=String(raw).match(/(\d{1,2})\s*[.]?\s*(jan|feb|mar|apr|maj|jun|jul|aug|sep|okt|nov|dec)/i);
  if(m){const d=today;const t=new Date(Date.UTC(d.getFullYear(),M.indexOf(m[2].toLowerCase()),+m[1]));const dn=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-dn);const y0=new Date(Date.UTC(t.getUTCFullYear(),0,1));wk='Vecka '+Math.ceil(((t-y0)/864e5+1)/7);}
  const dd=lkDateFrom(String(raw));return {wk:dd?lkWkOf(dd.iso):wk,dt:dd?dd.iso:'',p:pt.slice(0,160),s:rest.join('\n').slice(0,3000),q:q.join('\n').slice(0,3000)};}
function lkHwPaste(l,rer){lkPaste(rer,{kind:'laxa'});}
function lkHwInsert(l,ne){const w=l.hw;const all=[];if(w.p||w.s||w.q)all.push({wk:w.wk,dt:w.dt||'',p:w.p,s:w.s,q:w.q});all.push(...w.old);
  const dup=all.findIndex(x=>x.wk===ne.wk&&(x.dt||'')===(ne.dt||''));if(dup>=0)all.splice(dup,1);
  all.unshift(ne);const key=x=>x===ne&&!x.dt?'9999':(x.dt||'0000');all.sort((a,b)=>key(b).localeCompare(key(a)));const top=all.shift();w.wk=top.wk;w.dt=top.dt;w.p=top.p;w.s=top.s;w.q=top.q;w.old=all;return top===ne;}
function lkHwNewWeek(l,rer){const w=l.hw;w.old.unshift({wk:w.wk,dt:w.dt||'',p:w.p,s:w.s,q:w.q});w.wk=lkWkNow();w.dt='';w.p='';w.s='';w.q='';lkHwEd=true;saveHome('lists');rer();window.scrollTo(0,0);toastUndo('Ny vecka påbörjad',()=>{const o=w.old.shift();if(o){w.wk=o.wk;w.dt=o.dt||'';w.p=o.p;w.s=o.s;w.q=o.q;}lkHwEd=false;saveHome('lists');rer();});}
function renderLaxa(v,l){lkHwNorm(l);if(lkOpenList!==l.id){lkOpen=null;lkAdd=null;lkMove=false;lkEdit=null;lkOpenList=l.id;lkHwEd=false;}
  l.hw=lkHwClean(l.hw);const w=l.hw;if(!w.wk){w.wk=lkWkNow();}
  setHeader(l.t,w.wk);
  const has=!!(w.p||w.s||w.q);const ed=canWrite&&lkHwEd;
  const qs=t=>String(t||'').split('\n').map(x=>x.replace(/^\s*(\d+[.)]|[-•*])\s*/,'').trim()).filter(Boolean);
  const pen=`<button type="button" class="lk-pen" id="hwEd" aria-label="Redigera"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg></button>`;
  const view=(x,cur)=>`${x.p?`<div class="hw-l">Kapitel / sidor</div><div class="hw-p">${esc(x.p)}</div>`:''}${x.s?`<div class="hw-l">Sammanfattning</div><div class="hw-s">${esc(x.s)}</div>`:''}${qs(x.q).length?`<div class="hw-l">Diskussionsfrågor</div><ol class="hw-q">${qs(x.q).map(q=>`<li>${esc(q)}</li>`).join('')}</ol>`:''}${!x.p&&!x.s&&!x.q?'<div class="small muted" style="margin-top:6px">Ingen läxa inlagd för den här veckan än. Tryck på <b>+ Lägg till läxa</b> när ni fått den, eller på pennan för att skriva själv.</div>':''}`;
  let h=canWrite?'<button type="button" class="lk-addrow" id="hwAdd">+ Lägg till läxa</button>':''; // på sidan i stället för en egen rund +
  h+=`<div class="card hw">${ed?`<label class="hw-l" for="hwW">Vecka</label><input id="hwW" type="text" maxlength="40" value="${esc(w.wk)}"><label class="hw-l" for="hwP">Kapitel / sidor</label><input id="hwP" type="text" maxlength="160" value="${esc(w.p)}" placeholder="t.ex. Kapitel 4, sidorna 32–45"><label class="hw-l" for="hwS">Sammanfattning</label><textarea id="hwS" rows="5" maxlength="3000" placeholder="Vad handlar kapitlet om?">${esc(w.s)}</textarea><label class="hw-l" for="hwQ">Diskussionsfrågor (en per rad)</label><textarea id="hwQ" rows="5" maxlength="3000" placeholder="Varför gjorde …?&#10;Vad tror du händer sedan?">${esc(w.q)}</textarea><button type="button" class="btn primary" id="hwOk" style="width:100%;margin-top:12px">Spara</button>`:`<div class="hw-top"><span class="hw-wk">${esc(w.wk)}</span>${canWrite?pen:''}</div>${view(w)}`}</div>`;
  if(w.old.length)h+=`<div class="hw-l" style="margin:16px 4px 6px">Tidigare veckor</div>${w.old.map((o,k)=>`<details class="card hw-old"><summary>${esc(o.wk||'Tidigare')}${o.p?` · ${esc(o.p)}`:''}</summary>${view(o)}${canWrite?`<button type="button" class="qelink" data-hwrm="${k}">Ta bort veckan</button>`:''}</details>`).join('')}`;
  v.innerHTML=h;const rer=()=>keepScroll(()=>render0());
  const pb=v.querySelector('#hwPaste');if(pb)pb.onclick=()=>lkHwPaste(l,rer);
  const e1=v.querySelector('#hwEd');if(e1)e1.onclick=()=>{lkHwEd=true;rer();};
  const ok=v.querySelector('#hwOk');if(ok)ok.onclick=()=>{w.wk=v.querySelector('#hwW').value.trim()||lkWkNow();w.p=v.querySelector('#hwP').value.trim();w.s=v.querySelector('#hwS').value.trim();w.q=v.querySelector('#hwQ').value.trim();lkHwEd=false;saveHome('lists');rer();};
  v.querySelectorAll('[data-hwrm]').forEach(b=>b.onclick=()=>{const k=+b.dataset.hwrm;const o=w.old.splice(k,1)[0];saveHome('lists');rer();toastUndo('Veckan borttagen',()=>{w.old.splice(Math.min(k,w.old.length),0,o);saveHome('lists');rer();});});
  lkHdrList(l,rer);
  {const ad=v.querySelector('#hwAdd');if(ad)ad.onclick=()=>lkPaste(rer,{kind:'laxa',manual:()=>{lkHwEd=true;rer();window.scrollTo(0,0);}});}}

const lkMON='jan feb mar apr maj jun jul aug sep okt nov dec'.split(' ');
const lkWD=['Sön','Mån','Tis','Ons','Tors','Fre','Lör'];
const lkTd=()=>lkIso(today);
const lkDateRx=/(?:(?:mån|tis|ons|tors|fre|lör|sön)[a-zåä]*\.?,?\s*(?:den\s*)?)?(?:(\d{4})-(\d{2})-(\d{2})|(\d{1,2})\s*[.:]?\s*(jan|feb|mar|apr|maj|jun|jul|aug|sep|okt|nov|dec)[a-zåä]*\.?|(\d{1,2})\/(\d{1,2})(?!\d))/i;
function lkDateFrom(txt){const m=lkDateRx.exec(String(txt||''));if(!m)return null;let y,mo,d;const now=today;
  if(m[1]){y=+m[1];mo=+m[2];d=+m[3];}else{if(m[4]){d=+m[4];mo=lkMON.indexOf(m[5].toLowerCase())+1;}else{d=+m[6];mo=+m[7];}y=now.getFullYear();}
  if(!(mo>=1&&mo<=12&&d>=1&&d<=31))return null;let dt=new Date(y,mo-1,d);if(!m[1]&&(now-dt)/864e5>200)dt=new Date(y+1,mo-1,d);
  return {iso:lkIso(dt),span:[m.index,m.index+m[0].length]};}
const lkWkOf=iso=>{const [y,m,d]=iso.split('-').map(Number);const t=new Date(Date.UTC(y,m-1,d));const dn=t.getUTCDay()||7;t.setUTCDate(t.getUTCDate()+4-dn);const y0=new Date(Date.UTC(t.getUTCFullYear(),0,1));return 'Vecka '+Math.ceil(((t-y0)/864e5+1)/7);};
function lkDLabel(iso){if(!iso)return 'Inget datum';const [y,m,d]=iso.split('-').map(Number);const dt=new Date(y,m-1,d);const td=new Date(today);td.setHours(0,0,0,0);const n=Math.round((dt-td)/864e5);const base=lkWD[dt.getDay()]+' '+d+' '+lkMON[m-1];return n===0?'Idag · '+base:n===1?'I morgon · '+base:n>1&&n<=14?base+' · om '+n+' dagar':base;}
function lkEvClean(a){return (Array.isArray(a)?a:[]).slice(0,300).filter(e=>e&&typeof e.t==='string').map(e=>({id:String(e.id||uid()).slice(0,40),t:e.t.slice(0,120),d:typeof e.d==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(e.d)?e.d:'',x:typeof e.x==='string'?e.x.slice(0,2000):'',tk:typeof e.tk==='string'?e.tk.slice(0,300):'',...(e.w==='s'||e.w==='f'?{w:e.w}:{})}));}
const lkEvUp=l=>{const td=lkTd();return (l.ev||[]).filter(e=>!e.d||e.d>=td).sort((a,b)=>(a.d||'9999').localeCompare(b.d||'9999'));};
function lkTodayShown(){return lkToday().filter(x=>!(x.l.kind==='hand'&&x.when==='I morgon'));}
function lkToday(){for(const l of home.lists)if(l.kind==='laxa')lkHwNorm(l);const td=lkTd(),tm=lkIso(addDays(today,1));const o=[];const W=d=>d===td||d===tm;const L=d=>d===td?'Idag':'I morgon';for(const l of home.lists){if(!l.kind&&!l.tpl)for(const i of l.items)if(!i.hd&&!i.ln&&!i.done&&W(i.dd))o.push({id:i.id,t:i.t,l,when:L(i.dd),sub:l.id==='todo'?'Att göra':l.t});
    if(l.kind==='hand')for(const e of l.ev||[])if(W(e.d))o.push({id:e.id,t:e.t,l,when:L(e.d),sub:[LK_W[e.w]||l.t,e.tk?'🎒 '+e.tk:''].filter(Boolean).join(' · ')});
    if(l.kind==='laxa'&&l.hw&&W(l.hw.dt))o.push({id:'hw'+l.id,t:'Läxa'+(l.hw.p?': '+l.hw.p:''),l,when:L(l.hw.dt),sub:l.hw.dt===td?'Ska vara klar idag':'Ska vara klar i morgon – gör den ikväll'});}return o.sort((a,b)=>(a.when==='Idag'?0:1)-(b.when==='Idag'?0:1));}
function lkHwKey(o){if(o.dt)return o.dt;const m=String(o.wk||'').match(/(\d{1,2})/);if(!m)return '';const w=+m[1];const n=today;let y=n.getFullYear();const cw=+(lkWkNow().match(/\d+/)||[0])[0];if(w>cw+8)y--;const t=thuDate(y,w);return lkIso(new Date(t.getFullYear(),t.getMonth(),t.getDate()+1));}
function lkHwNorm(l){if(!l||l.kind!=='laxa')return;l.hw=l.hw&&l.hw.old?l.hw:lkHwClean(l.hw);const w=l.hw;const all=[];if(w.p||w.s||w.q)all.push({wk:w.wk,dt:w.dt||'',p:w.p,s:w.s,q:w.q});all.push(...w.old);
  const before=JSON.stringify([w.wk,w.dt,w.p,w.old.map(o=>o.wk+o.dt+o.p)]);for(const o of all)o.dt=lkHwKey(o);
  const n=new Date(today);n.setHours(0,0,0,0);const mon=new Date(n.getTime()-((n.getDay()+6)%7)*864e5);const thisMon=lkIso(mon),prevMon=lkIso(new Date(mon.getTime()-7*864e5));
  const keep=all.filter(o=>!o.dt||o.dt>=prevMon).sort((a,b)=>(b.dt||'0').localeCompare(a.dt||'0'));
  const cur=keep.length&&keep[0].dt&&keep[0].dt>=thisMon?keep.shift():null;
  if(cur){w.wk=cur.wk;w.dt=cur.dt;w.p=cur.p;w.s=cur.s;w.q=cur.q;}else{w.wk=lkWkNow();w.dt='';w.p='';w.s='';w.q='';}w.old=keep;
  if(JSON.stringify([w.wk,w.dt,w.p,w.old.map(o=>o.wk+o.dt+o.p)])!==before)saveHome('lists');}


// Idag-ruta: visa och ändra en sak som händer idag, eller öppna listan med en diskret markering av raden
function lkIdSheet(x,rer){const isEv=x.l.kind==='hand';const src=isEv?(x.l.ev||[]).find(e=>e.id===x.id):(x.l.items||[]).find(i=>i.id===x.id);const PEN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>';
  const bg=sheet('','Idag',true);bg.classList.add('pA');const sh=bg.firstElementChild||bg;
  const open=()=>{const id=x.id;bg.remove();go('lista-'+x.l.id);let n=0;const tick=()=>{const r=document.querySelector(`[data-evpen="${id}"],.lk-i[data-id="${id}"]`);if(r){r.scrollIntoView({block:'center',behavior:'smooth'});r.classList.add('lk-flash');setTimeout(()=>r.classList.remove('lk-flash'),1800);}else if(++n<8)setTimeout(tick,120);};setTimeout(tick,150);};
  const show=()=>{bg.classList.remove('top');sh.innerHTML=`<div style="display:flex;align-items:center;gap:8px"><h2 style="flex:1;margin:0">${esc(x.t)}</h2>${src&&canWrite&&!x.id.startsWith('hw')?`<button type="button" class="lk-pen" id="lkIdPen" aria-label="Ändra">${PEN}</button>`:''}</div><p class="hint">${esc([x.sub,x.when.toLowerCase()].filter(Boolean).join(' · '))}</p>${src&&src.x?`<p>${esc(src.x)}</p>`:''}<div class="tagbtns"><button class="btn" data-close>Stäng</button><button class="btn primary" id="lkIdGo">Öppna listan</button></div>`;
    sh.querySelector('#lkIdGo').onclick=open;const p=sh.querySelector('#lkIdPen');if(p)p.onclick=edit;};
  const edit=()=>{const d=isEv?src.d:src.dd;sh.innerHTML=`<h2>Ändra</h2><label class="fl">Rubrik<input id="idT" maxlength="120" value="${esc(src.t)}"></label><label class="fl">Datum<input type="date" id="idD" value="${esc(d||'')}"></label>${isEv?`<label class="fl">Anteckning<textarea id="idX" rows="2">${esc(src.x||'')}</textarea></label><label class="fl">Ta med<input id="idK" maxlength="300" value="${esc(src.tk||'')}"></label>`:''}<div class="tagbtns"><button class="btn" id="idNo">Avbryt</button><button class="btn primary" id="idOk">Spara</button></div>`;
    sh.querySelector('#idNo').onclick=show;
    sh.querySelector('#idOk').onclick=()=>{const t=sh.querySelector('#idT').value.trim();if(!t){toast('Skriv en rubrik');return;}const dv=sh.querySelector('#idD').value||'';
      if(isEv){Object.assign(src,{t:lkTidy(t).slice(0,120),d:dv,x:sh.querySelector('#idX').value.trim(),tk:sh.querySelector('#idK').value.trim()});x.l.ev=lkEvClean(x.l.ev);}else{src.t=lkTidy(t).slice(0,120);src.dd=dv;}
      saveHome('lists');bg.remove();if(rer)rer();};};
  show();return bg;}

// ----- Listor-översikten: växlaren Listor | Anteckningar, sök, Ny lista och Ordna ligger på sidan (inte i ⋯ eller +) -----
const LK_TAB='matsedel-lk-tab';
function lkTabNow(){try{return localStorage.getItem(LK_TAB)==='a'?'a':'l';}catch(e){return 'l';}}
function lkSegHTML(t){return `<div class="lk-vx"><div class="lk-vxb" role="tablist" aria-label="Visa"><button type="button" role="tab" data-lktab="l" aria-selected="${t==='l'}"${t==='l'?' class="on"':''}>Listor</button><button type="button" role="tab" data-lktab="a" aria-selected="${t==='a'}"${t==='a'?' class="on"':''}>Anteckningar</button></div><button type="button" class="lk-vxs" id="lkSI" aria-label="Sök i listorna"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></button>${canWrite?`<button type="button" class="lk-vxs" ${t==='a'?'data-lknote aria-label="Ny anteckning"':'data-lknew aria-label="Ny lista"'}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button>`:''}</div>`;}// + längst till höger: Ny lista (eller ny anteckning), sökningen bredvid
function lkActsHTML(links){if(!canWrite)return '';if(lkMove)return `<div class="lk-acts lk-mvb"><span class="small muted">Dra i ⋮⋮ för att flytta, × tar bort</span><button type="button" class="go" id="lkMoveOff">Klar</button></div>`;const n=links.filter(i=>{const t=lkById(i.ln);return t&&t.kind!=='note';}).length;return n?'<div class="lk-acts"><button type="button" data-lkord>Ordna listor</button></div>':'';}// Ny lista ligger som + uppe vid växlaren
function lkSegBind(v,rer){
  v.querySelectorAll('[data-lktab]').forEach(b=>b.onclick=()=>{try{localStorage.setItem(LK_TAB,b.dataset.lktab);}catch(e){}lkNewList=false;lkMove=false;rer();});
  v.querySelectorAll('[data-lknew]').forEach(b=>b.onclick=()=>lkNewSheet());
  v.querySelectorAll('[data-lkord]').forEach(b=>b.onclick=()=>{lkMove=true;lkOpen=null;rer();});
  v.querySelectorAll('[data-lknote]').forEach(b=>b.onclick=()=>{const l={id:uid(),t:'Anteckning',kind:'note',txt:'',items:[],nw:1};home.lists.push(l);lkTodoEnsure().items.push({id:uid(),t:'',ln:l.id});saveHome('lists');lkNoteFocus=true;go('lista-'+l.id);});}
// + Ny lista: listan skapas direkt och öppnas med rubriken markerad (inget blad). Mallar visas i den tomma listan,
// och en lista som lämnas helt orörd (nwl, tom, namnet kvar) städas bort på översikten, som tomma anteckningar
const LK_NEWT='Ny lista';let lkNewFocus=null;
function lkNewSheet(){if(!canWrite)return;const l={id:uid(),t:LK_NEWT,ic:'📝',items:[],nwl:1};home.lists.push(l);lkTodoEnsure().items.push({id:uid(),t:'',ln:l.id});saveHome('lists');lkNewFocus=l.id;go('lista-'+l.id);}
// starta från en mall: den tomma listan får mallens punkter (och namn och ikon om den inte fått något eget namn)
function lkUseTpl(l,t){l.items=t.items.map(i=>i.hd?{id:uid(),t:i.t,hd:1}:{id:uid(),t:i.t,done:false,note:i.note||''});if(l.t===LK_NEWT){l.t=t.t;l.ic=t.ic||l.ic;if(t.icm)l.icm=1;}delete l.nwl;saveHome('lists');}
// Ordna listor sker på plats: samma kort, men med handtag (⋮⋮) och × i stället för att öppna listan. Att göra ligger alltid först.
function lkListsMoveHTML(links){const ic=t=>t.ic||(t.kind==='laxa'?'🎒':t.kind==='hand'?'📅':'📋');const col=(i,t)=>'lc'+(t&&typeof t.lc==='number'?t.lc:i%5);
  const fk=frSlot(links.map(i=>i.id));// Frysen går att flytta men inte ta bort
  return `<div class="lk-cards lk-mv"><div class="lk-sec">${links.map((i,ix)=>{const t=lkById(i.ln);if(!t)return '';return (ix===fk?frMoveHTML():'')+`<div class="lk-i lk-cdm" data-id="${i.id}"><span class="lk-h" aria-label="Flytta">⋮⋮</span><span class="lk-ci ${col(ix,t)}">${esc(ic(t))}</span><span class="lk-cb"><b>${esc(t.t)}</b><small class="lk-armt">Tryck på × igen för att ta bort</small></span><button type="button" class="lk-x" data-lkrm="${i.id}" aria-label="Ta bort ${esc(t.t)}">×</button></div>`;}).join('')}${fk>=links.length?frMoveHTML():''}</div></div>`;}