/* Kokboken: betyg, varianter och receptkort */
// ---------- v10: betyg, receptbok, fyll veckan ----------
const RATE={fav:['❤️','Jättegott'],ok:['👍','Bra'],no:['👎','Inte igen']};
const REC_TAGS=[['snabb','⏱️ Snabb'],['barn','👶 Barnfavorit'],['frys','🧊 Går att frysa'],['gaster','🥂 Till gäster'],['matlada','🍱 Bra matlåda']];/* äldre taggar, visas inte längre */
const KID={yum:['😋','gillar'],ok:['🙂','okej'],no:['😖','vill inte ha']};
let rateMap=null;
function rateItem(k){if(!rateMap){rateMap=new Map();for(const r of home.rate)rateMap.set(r.k,r);}return rateMap.get(k)||null;}
function rateOf(k){const r=rateItem(k);return r&&r.r||'';}
function kidOf(k){const r=rateItem(k);return r&&r.kid||'';}
// ----- betyg per lagad variant -----
const vkOf=t=>String(t||'').toLowerCase().replace(/\s+/g,' ').trim();
function dishVks(k){const g=groupDishes(allMeals().filter(x=>x.s!=='l'&&x.s!=='f')).find(z=>z.key===k);return g?[...new Set(g.all.map(x=>vkOf(x.t)))]:[];}
// namnet räknas som variant om rätten faktiskt lagats under det
function rateVk(k,t){const v=vkOf(t);return dishVks(k).includes(v)?v:'';}
function rateVal(k,vk){const it=rateItem(k);if(!it)return {r:'',kid:''};const o=vk?(it.vars&&it.vars[vk])||{}:it.vars?{r:it.r0,kid:it.kid0}:it;return {r:o.r||'',kid:o.kid||''};}
function rateKeep(it){return !!(it.r||it.kid||it.c||it.vars||it.nf);}
// sammanväg: en bra variant räcker, "inte igen" för hela rätten först när alla varianter fått det
function rateRoll(it){if(!it.vars)return;const V=Object.values(it.vars);if(!V.length){it.r=it.r0||'';it.kid=it.kid0||'';delete it.vars;delete it.r0;delete it.kid0;return;}
  const has=r=>V.some(v=>v.r===r);const allNo=()=>{const L=dishVks(it.k);return L.length>0&&L.every(x=>it.vars[x]&&it.vars[x].r==='no');};
  it.r=has('fav')?'fav':has('ok')?'ok':it.r0||(allNo()?'no':'');it.kid=V.some(v=>v.kid==='yum')?'yum':it.kid0||'';}
function rateWrite(k,t,vk,patch){let it=home.rate.find(x=>x.k===k);if(!it){it={k,t,r:'',kid:''};home.rate.push(it);}
  if(vk){if(!it.vars){it.vars={};it.r0=it.r||'';it.kid0=it.kid||'';}const v={r:'',kid:'',...it.vars[vk],...patch,t};if(v.r||v.kid)it.vars[vk]=v;else delete it.vars[vk];}
  else if(it.vars){if('r' in patch)it.r0=patch.r;if('kid' in patch)it.kid0=patch.kid;}
  else Object.assign(it,patch);
  rateRoll(it);if(!rateKeep(it))home.rate=home.rate.filter(x=>x!==it);rateMap=null;saveHome('rate');}
function setKid(k,t,v){const vk=rateVk(k,t);rateWrite(k,t,vk,{kid:rateVal(k,vk).kid===v?'':v});}
function kidBtns(k,t,sm,vk){const on=rateVal(k,vk||rateVk(k,t)).kid==='yum';return `<span class="kidbar" ${rateData(k,t,vk)}><button type="button" class="rkid${on?' on':''}" data-kid="yum" aria-pressed="${on}"><span class="rkbox">${on?'✓':''}</span>Barnen gillar 😋</button></span>`;}
function kidLiked(k){const r=recOf(k);return kidOf(k)==='yum'||(r&&(r.tags||[]).includes('barn'));}
function recOf(k){return home.rec.find(r=>r.k===k)||null;}
function recsOf(k){return home.rec.filter(r=>r.k===k);}
const rvSel={},rtTabFor={};let vTidy=false;
document.addEventListener('click',e=>{const b=e.target.closest('.vr-add[data-rvnew]');if(!b||!canWrite)return;e.preventDefault();const gk=(b.closest('[data-gk]')||{dataset:{}}).dataset.gk||(route&&route.slug?(home.rec.find(r=>slug(r.k)===route.slug)||{}).k:'');if(!gk)return;const rs=recsOf(gk);if(!rs.length)return;
  openRecipeForm({src:null,kind:'rec',title:rs[0].t+' – ',forceKey:gk,mount:$('#view'),after:()=>{rvSel[gk]=recsOf(gk).length-1;render();}});});
function rvParts(rs){const tk=rs.map(r=>String(r.t||'').replace(/\s[–—-]\s/g,' ').split(/\s+/).filter(Boolean));const lo=tk.map(a=>a.map(x=>x.toLowerCase()));const mn=Math.min(...tk.map(a=>a.length));let p=0;while(p<mn-0&&lo.every(a=>a[p]===lo[0][p]))p++;let sf=0;while(sf<mn-p&&lo.every(a=>a[a.length-1-sf]===lo[0][lo[0].length-1-sf]))sf++;
  const stem=(p>0?tk[0].slice(0,p):sf>0?tk[0].slice(tk[0].length-sf):[]).join(' ');const rest=tk.map(a=>(p>0?a.slice(p):a.slice(0,a.length-sf)).join(' '));return {tk,p,sf,stem,rest};}
function rvStem(rs){if(rs.length<2)return '';const P=rvParts(rs);const s=P.stem;return s?s.charAt(0).toUpperCase()+s.slice(1):'';}
function rvReorder(key,from,to){const rs=recsOf(key);if(from===to||!rs[from]||!rs[to])return;const cur=rs[rvSel[key]||0],slots=rs.map(r=>home.rec.indexOf(r)),m=rs.slice(),x=m.splice(from,1)[0];m.splice(to,0,x);m.forEach((r,i)=>{home.rec[slots[i]]=r;r.mt=Date.now();});rvSel[key]=Math.max(0,m.indexOf(cur));saveHome('rec');keepScroll(()=>render());}
(function(){let dragT=0;
  document.addEventListener('click',e=>{if(Date.now()-dragT<400&&e.target.closest&&e.target.closest('.rv-chips .rschip')){e.stopPropagation();e.preventDefault();}},true);
  document.addEventListener('pointerdown',e=>{const t=e.target.closest&&e.target.closest('.rv-chips .rschip[data-rvi]');if(!t||!canWrite)return;const chips=[...t.parentElement.querySelectorAll('.rschip[data-rvi]')],from=chips.indexOf(t);if(chips.length<2||from<0)return;
    const sx=e.clientX,rects=chips.map(x=>x.getBoundingClientRect());let on=false,tgt=from;
    const mv=ev=>{const dx=ev.clientX-sx;if(!on){if(Math.abs(dx)<8)return;on=true;try{t.setPointerCapture(e.pointerId);}catch(x){}t.classList.add('drag');}
      t.style.transform=`translateX(${dx}px)`;const cx=rects[from].left+rects[from].width/2+dx;let best=from,bd=1e9;rects.forEach((r,i)=>{const d=Math.abs(r.left+r.width/2-cx);if(d<bd){bd=d;best=i;}});
      if(best!==tgt){tgt=best;chips.forEach((x,i)=>{if(i===from)return;let slot=i;if(from<tgt&&i>from&&i<=tgt)slot=i-1;else if(from>tgt&&i<from&&i>=tgt)slot=i+1;x.style.transition='transform .15s';x.style.transform=slot===i?'':`translateX(${rects[slot].left-rects[i].left}px)`;});}
      ev.preventDefault();};
    const up=()=>{window.removeEventListener('pointermove',mv);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);if(!on)return;dragT=Date.now();t.classList.remove('drag');
      if(tgt!==from){const key=(home.rec.find(r=>slug(r.k)===(route&&route.slug))||{}).k;if(key){rvReorder(key,from,tgt);return;}}
      t.style.transform='';chips.forEach(x=>{x.style.transform='';});};
    window.addEventListener('pointermove',mv,{passive:false});window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);});})();
function rvLabel(rs,i){const P=rvParts(rs);const L=P.rest.map(x=>x?x.charAt(0).toUpperCase()+x.slice(1):'Vanlig');if(new Set(L).size<L.length||!P.stem)return String(rs[i].t||'').trim()||'Vanlig';return L[i];}
function rvName(rs,i){if(rs.length<2)return rs[0].t;const P=rvParts(rs);const L=rvLabel(rs,i);if(!P.stem)return rs[i].t;if(!P.rest[i])return rvStem(rs);return P.p>0?rvStem(rs)+' ('+L+')':String(rs[i].t||'');}
function setDishCat(k,t,c){let it=home.rate.find(x=>x.k===k);if(!it){it={k,t,r:'',kid:''};home.rate.push(it);}if(c)it.c=c;else delete it.c;if(!rateKeep(it))home.rate=home.rate.filter(x=>x!==it);rateMap=null;dnFor=null;seasonPicks=null;saveHome('rate');}
function setRate(k,t,r){const vk=rateVk(k,t);rateWrite(k,t,vk,{r:(!r||rateVal(k,vk).r===r)?'':r});}
const rateData=(k,t,vk)=>`data-rk="${esc(k)}" data-rt="${esc(t)}" data-vk="${esc(vk||rateVk(k,t))}"`;
function rateBtns(k,t,sm,vk){const cur=rateVal(k,vk||rateVk(k,t)).r;return `<span class="rseg" role="group" aria-label="Betyg" ${rateData(k,t,vk)}>${['no','ok','fav'].map(r=>`<button type="button" class="rs r-${r}${cur===r?' on':''}" data-rv="${r}" aria-pressed="${cur===r}">${RATE[r][0]}<span>${RATE[r][1]}</span></button>`).join('')}</span>`;}
function rerenderNow(){if(editing)keepScroll(()=>renderEdit($('#view')));else keepScroll(render);}
// Betyg och "Barnen gillar" sparas direkt vid trycket
document.addEventListener('click',e=>{const b=e.target.closest('[data-kid],[data-rv]');if(!b)return;e.preventDefault();e.stopPropagation();
  const g=b.closest('[data-rk]');if(!g||!canWrite)return;const k=g.dataset.rk,t=g.dataset.rt,vk=g.dataset.vk;
  const on=!b.classList.contains('on');
  if(b.dataset.kid){b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);const bx=b.querySelector('.rkbox');if(bx)bx.textContent=on?'✓':'';rateWrite(k,t,vk,{kid:on?'yum':''});toast(on?'😋 Sparat: barnen gillar':'Borttaget');}
  else{const r=on?b.dataset.rv:'';g.querySelectorAll('.rs').forEach(x=>{const o=on&&x===b;x.classList.toggle('on',o);x.setAttribute('aria-pressed',o);});rateWrite(k,t,vk,{r});if(!b.closest(".vcard,[data-rprompt]"))omSave(0,0,0,k,t,{r:OM_N[r]||0});
    toast(r==='fav'?`❤️ ${t} sparad i kokboken`:r==='ok'?`👍 ${t}: bra`:r==='no'?`👎 ${t} föreslås inte mer`:'Betyget borttaget');
    const card=b.closest('[data-rprompt]');if(card&&r)rpOpen.add(card.dataset.rprompt);}
  if(b.closest('#view [data-vc]'))rerenderNow();},true);
// ----- dagen-efter-fråga -----
// frågan står kvar efter betyget (så att man hinner kryssa i barnen) tills man trycker Klar
const rpOpen=new Set(),rpExp=new Set();
function promptSkips(){try{return JSON.parse(localStorage.getItem('matsedel-betyg-skip')||'{}');}catch(e){return {};}}
function skipPrompt(k){const s=promptSkips();s[k]=1;try{localStorage.setItem('matsedel-betyg-skip',JSON.stringify(s))}catch(e){}}
function backupPromptHTML(){if(!canWrite)return '';let at='',sn='';try{at=localStorage.getItem('matsedel-bk-at')||'';sn=localStorage.getItem('matsedel-bk-snooze')||'';}catch(e){}
  const has=overrides.size||home.rec.length||home.rate.length;if(!has)return '';const days=s=>s?Math.floor((Date.now()-new Date(s+'T12:00').getTime())/864e5):9999;
  if(days(at)<14||days(sn)<5)return '';const last=at?(()=>{const [y,m,d]=at.split('-').map(Number);return `${d} ${MONS[m-1]}${y!==today.getFullYear()?' '+y:''}`;})():'';
  return `<div class="bkrow"><span class="bkr-t">Dags för en säkerhetskopia<small>${last?` · senaste ${last}`:''}</small></span><button class="bkr-go" id="bkNow">Spara</button><button class="bkr-x" id="bkLater" aria-label="Inte nu">✕</button></div>`;}
function bindBackupPrompt(v){const a=v.querySelector('#bkNow');if(!a)return;a.onclick=exportBackup;v.querySelector('#bkLater').onclick=()=>{try{localStorage.setItem('matsedel-bk-snooze',isoDay())}catch(e){}keepScroll(render);};}
// mitt eget svar på en viss middag
const MYR={no:1,ok:2,fav:3};
function myFb(y,w,d,k,t){return (home.fb||[]).find(f=>!f.n&&omMine(f.u)&&f.y===y&&f.w===w&&f.d===d&&(f.k===k||f.t===t)&&(f.r||f.c))||null;}
const myData=it=>`data-my="${it.y}|${it.w}|${it.d}" data-mk="${esc(it.k)}" data-mt="${esc(it.t)}"`;
function myRateHTML(it){const f=myFb(it.y,it.w,it.d,it.k,it.t);return `<span class="rseg" role="group" aria-label="Betyg" ${myData(it)}>${['no','ok','fav'].map(r=>{const on=!!f&&f.r===MYR[r];return `<button type="button" class="rs r-${r}${on?' on':''}" data-myrv="${r}" aria-pressed="${on}">${RATE[r][0]}<span>${RATE[r][1]}</span></button>`;}).join('')}</span>`;}
function myNoteHTML(it){const f=myFb(it.y,it.w,it.d,it.k,it.t);return `<input class="qeinput rp-c" ${myData(it)} maxlength="500" placeholder="Kommentar (om du vill)" aria-label="Din kommentar" value="${esc(f?f.c:'')}">`;}
function mySave(el,patch){const [y,w,d]=el.dataset.my.split('|').map(Number),k=el.dataset.mk,t=el.dataset.mt;omSave(y,w,d,k,t,patch);rpOpen.add(k);}
document.addEventListener('click',e=>{const b=e.target.closest('[data-myrv]');if(!b||!canWrite)return;e.preventDefault();const g=b.closest('[data-my]'),on=!b.classList.contains('on'),r=b.dataset.myrv;
  g.querySelectorAll('.rs').forEach(x=>{const o=on&&x===b;x.classList.toggle('on',o);x.setAttribute('aria-pressed',o);});mySave(g,{r:on?MYR[r]:0});
  });
document.addEventListener('change',e=>{const i=e.target.closest&&e.target.closest('.rp-c');if(i&&canWrite)mySave(i,{c:i.value.trim().slice(0,500)});});
function ratePromptHTML(){
  if(!canWrite)return '';const sk=promptSkips();const out=[];
  const eve=!!meId&&new Date().getHours()>=17;
  for(const back of [0,1,2]){if(!back&&!eve)continue;const dt=new Date(today.getFullYear(),today.getMonth(),today.getDate()-back);const iw=isoWeek(dt);const W=getWeek(iw.y,iw.w);if(!W)continue;const d=(dt.getDay()+6)%7;
    for(const x of W.m.filter(x=>x[0]===d&&x[1]==='m')){const k=famOf(x[2]).key;const g={k:x[4],c:x[3],t:x[2]};if(!okSuggest(g)||((meId?myFb(iw.y,iw.w,d,k,x[2]):rateVal(k,vkOf(x[2])).r)&&!rpOpen.has(k))||sk[k]||out.some(o=>o.k===k))continue;out.push({y:iw.y,w:iw.w,d,k,t:x[2],when:back===0?'ikväll':back===1?'i går':'i förrgår'});}}
  if(!out.length)return '';const it=out[0];
  const ex=rpExp.has(it.k);
  return `<div class="card rprompt${ex?' open':''}" data-rprompt="${esc(it.k)}"><button class="rx" data-rskip="${esc(it.k)}" aria-label="Inte nu">×</button><button type="button" class="rp-q" data-rpq aria-expanded="${ex}">Hur blev <b>${esc(it.t)}</b> ${it.when}?</button><div class="rp-body"><div class="om-blk"><div class="rbox">${meId?myRateHTML(it):rateBtns(it.k,it.t,0,vkOf(it.t))}${kidBtns(it.k,it.t,0,vkOf(it.t))}</div></div>${meId?myNoteHTML(it)+myPhotoHTML(it):''}<button type="button" class="btn primary rp-ok" data-rskip="${esc(it.k)}">Klar</button></div></div>`;}
function bindRatePrompt(v){v.querySelectorAll('[data-rpq]').forEach(b=>b.onclick=()=>{const c=b.closest('[data-rprompt]'),on=c.classList.toggle('open');b.setAttribute('aria-expanded',on);if(on)rpExp.add(c.dataset.rprompt);else rpExp.delete(c.dataset.rprompt);});v.querySelectorAll('[data-rskip]').forEach(b=>b.onclick=()=>{skipPrompt(b.dataset.rskip);keepScroll(render);});}
// ----- receptkort -----
const imgCache=new Map();const imgWait=new Map();
document.addEventListener('click',e=>{const na=e.target.closest&&e.target.closest('[data-noart]');if(na){e.preventDefault();const r=window.__cookR;if(r&&canWrite){r.noart=true;saveHome('rec');rkVer++;keepScroll(render);}return;}const b=e.target.closest&&e.target.closest('[data-addimg]');if(!b)return;e.preventDefault();const r=window.__cookR;if(!r||!canWrite)return;
  const inp=document.createElement('input');inp.type='file';inp.accept='image/*';inp.style.display='none';document.body.appendChild(inp);
  inp.onchange=async()=>{const f=inp.files&&inp.files[0];inp.remove();if(!f)return;try{toast('Sparar bilden…');const id=await storeImg(f,r.k||'');r.img=[...(r.img||[]),id];saveHome('rec');keepScroll(render);toast('Bilden är sparad');}catch(err){toast(err&&err.message==='för stor'?'Bilden är för stor':errMsg(err));}};
  inp.click();});
function imgGal(ids){if(!ids||!ids.length)return '';if(ids.length===1)return `<div class="rc-imgs">${imgTag(ids[0],'rc-hero')}</div>`;
  return `<div class="rc-imgs rc-galw"><div class="rc-gal">${ids.map(id=>imgTag(id,'rc-hero')).join('')}</div><span class="rc-cnt">1 / ${ids.length}</span></div>`;}
document.addEventListener('scroll',e=>{const g=e.target;if(!g||!g.classList||!g.classList.contains('rc-gal'))return;const n=g.children.length;const i=Math.min(n-1,Math.max(0,Math.round(g.scrollLeft/Math.max(1,g.clientWidth+8))));const c=g.parentNode.querySelector('.rc-cnt');if(c)c.textContent=(i+1)+' / '+n;},true);
function imgTag(id,cls){const src=imgCache.get(id);if(!src)loadImg(id);return `<img class="${cls||''}" data-img="${esc(id)}" alt=""${src?` src="${src}"`:''}>`;}
function loadImg(id){if(imgCache.has(id)||imgWait.has(id)||!db)return;imgWait.set(id,1);
  db.doc('bilder/'+id).get().then(sn=>{const d=sn&&typeof sn.data==='function'?sn.data():sn;if(d&&typeof d.data==='string'&&d.data.startsWith('data:image/')){imgCache.set(id,d.data);document.querySelectorAll(`img[data-img="${CSS.escape(id)}"]`).forEach(i=>i.src=d.data);}}).catch(()=>{}).finally(()=>imgWait.delete(id));}
function resizeImg(file,max,q){return new Promise((res,rej)=>{const url=URL.createObjectURL(file);const im=new Image();im.onload=()=>{const s=Math.min(1,max/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.imageSmoothingQuality='high';g.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(url);res(c.toDataURL('image/jpeg',q));};im.onerror=()=>{URL.revokeObjectURL(url);rej(new Error('bild'));};im.src=url;});}
// Alla uppladdade foton komprimeras hårt (de synkas mellan telefonerna): längsta sidan högst 1000 px, mindre om filen ändå blir stor
async function storeImg(file,k){let d=await resizeImg(file,1000,0.72);if(d.length>250000)d=await resizeImg(file,900,0.62);if(d.length>350000)d=await resizeImg(file,760,0.55);if(d.length>700000)throw new Error('för stor');const id=uid();await db.doc('bilder/'+id).set({data:d,k,at:new Date().toISOString()});imgCache.set(id,d);return id;}
function openCrop(id,done){const src=imgCache.get(id);if(!src){loadImg(id);toast('Bilden laddas, försök igen strax');return;}
  const bg=sheet(`<h2>Justera bilden</h2><div class="cr-fr" id="crFr"><img id="crIm" alt="" draggable="false"></div><div class="cr-zr"><span aria-hidden="true">−</span><input type="range" id="crZ" min="100" max="400" value="100" step="1" aria-label="Zoom"><span aria-hidden="true">+</span></div><p class="hint" style="margin:6px 0 0">Ramen visar hur bilden syns i receptet. Dra för att flytta, nyp eller använd reglaget för att zooma.</p><div class="tagbtns"><button class="btn" id="crReset" type="button">Återställ</button><button class="btn" data-close>Avbryt</button><button class="btn primary" id="crOk">Klar</button></div>`,'Justera bilden');
  const fr=bg.querySelector('#crFr'),im=bg.querySelector('#crIm'),zs=bg.querySelector('#crZ');let nw=0,nh=0,z=1,cx=.5,cy=.5;
  /* ramen får samma form som bilden överst på receptsidan (240 px hög, se .rp-hero) */
  const hero=document.querySelector('.rp-hero');fr.style.aspectRatio=((hero&&hero.clientWidth)||Math.min(innerWidth,560))+' / 240';
  const FW=()=>fr.clientWidth||1,FH=()=>fr.clientHeight||1,base=()=>Math.max(FW()/nw,FH()/nh);
  const paint=()=>{if(!nw)return;const s0=base();z=Math.min(4,Math.max(1,z));const s=s0*z;const vw=FW()/s/nw,vh=FH()/s/nh;cx=Math.min(1-vw/2,Math.max(vw/2,cx));cy=Math.min(1-vh/2,Math.max(vh/2,cy));im.style.width=nw*s+'px';im.style.height=nh*s+'px';im.style.left=(FW()/2-cx*nw*s)+'px';im.style.top=(FH()/2-cy*nh*s)+'px';zs.value=Math.round(z*100);};
  im.onload=()=>{nw=im.naturalWidth;nh=im.naturalHeight;paint();};im.src=src;
  zs.oninput=()=>{z=zs.value/100;paint();};bg.querySelector('#crReset').onclick=()=>{z=1;cx=.5;cy=.5;paint();};
  const P=new Map();let ld=0;
  fr.addEventListener('pointerdown',e=>{fr.setPointerCapture(e.pointerId);P.set(e.pointerId,[e.clientX,e.clientY]);ld=0;});
  fr.addEventListener('pointermove',e=>{if(!P.has(e.pointerId))return;const o=P.get(e.pointerId);const n=[e.clientX,e.clientY];
    if(P.size===1){const s=base()*z;cx-=(n[0]-o[0])/(nw*s);cy-=(n[1]-o[1])/(nh*s);P.set(e.pointerId,n);paint();}
    else if(P.size===2){P.set(e.pointerId,n);const q=[...P.values()];const dd=Math.hypot(q[0][0]-q[1][0],q[0][1]-q[1][1]);if(ld)z*=dd/ld;ld=dd;paint();}});
  const up=e=>{P.delete(e.pointerId);ld=0;};fr.addEventListener('pointerup',up);fr.addEventListener('pointercancel',up);
  fr.addEventListener('wheel',e=>{e.preventDefault();z*=e.deltaY<0?1.08:1/1.08;paint();},{passive:false});
  bg.querySelector('#crOk').onclick=async()=>{if(!nw)return;const ok=bg.querySelector('#crOk');ok.disabled=true;try{const s=base()*z;const sw=FW()/s,sh=FH()/s;const sx=cx*nw-sw/2,sy=cy*nh-sh/2;const W=Math.max(200,Math.min(1000,Math.round(sw))),H=Math.round(W*FH()/FW());const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(im,sx,sy,sw,sh,0,0,W,H);let d=c.toDataURL('image/jpeg',.8);if(d.length>700000)d=c.toDataURL('image/jpeg',.62);
      const nid=uid();await db.doc('bilder/'+nid).set({data:d,k:(typeof famOf==='function'?famOf(document.querySelector('#rfT')&&document.querySelector('#rfT').value||'recept').key:'recept'),at:new Date().toISOString()});imgCache.set(nid,d);bg.remove();done(nid);}catch(er){ok.disabled=false;toast('Bilden kunde inte sparas. Försök igen.');}};}
function recHas(r){return r&&(r.link||r.book||r.note||r.ing||r.steps||(r.img||[]).length);}
const compNorm=t=>String(t||'').toLowerCase().replace(/[\u{1F000}-\u{1FAFF}☀-➿️]/gu,'').replace(/[^a-zåäöéè0-9 ]+/g,' ').replace(/\s+/g,' ').trim();
let compC=null,compCk='',compFC=new Map();
function compCands(){const ck=home.rec.length+'|'+rkVer;if(compC&&compCk===ck)return compC;const out=[];
  const add=(id,kind,t,rec,side)=>{const n=compNorm(t);if(!n)return;out.push({id,kind,t,rec,n,words:n.split(' '),side});};
  for(const r of home.rec){if(!recHas(r))continue;add('k:'+r.k,'rec',r.t,r,rkMealOf(r.meal||'middag')!=='middag');}
  compC=out;compCk=ck;compFC=new Map();return out;}
function recFind(seg,C){const n=compNorm(seg);if(n.length<3)return null;C=C||compCands();if(compFC.has(n))return compFC.get(n);
  let r=C.find(c=>c.n===n)||null;
  if(!r){const sw=n.split(' ').filter(w=>w.length>=3);if(sw.length){const m=C.filter(c=>c.side&&c.words.length<=sw.length*2&&sw.every(w=>c.words.some(cw=>cw.startsWith(w))));if(m.length)r=m.sort((a,b)=>a.n.length-b.n.length)[0];}}
  compFC.set(n,r);return r;}
function compSegs(x){const parts=mealName(x).split(/\s+(?:med|och|&|with|and|till)\s+|\s*[,+\/]\s*/i);const out=parts.slice(1);for(const a of [...(x.tb||[]),...(x.sa||[]),...(x.gr||[])])out.push(a);return out.map(z=>String(z).trim()).filter(z=>z.length>=3);}
function compSug(g){return compOf(g,true).filter(c=>!c.man);}
function compOf(g,all){const C=compCands();const out=[],seen=new Set();const rs=recsOf(g.key);
  const wo=new Set(rs.flatMap(r=>r.wo||[]));const push=(c,man)=>{if(!c||!recHas(c.rec)||c.id==='k:'+g.key||seen.has(c.id)||wo.has(c.id))return;seen.add(c.id);out.push({...c,man});};
  for(const r of rs)for(const id of r.with||[])push(C.find(c=>c.id===id),true);
  const rec=[...g.all].sort((a,b)=>(b.y*1000+b.w*10+b.d)-(a.y*1000+a.w*10+a.d)).slice(0,6);
  if(all)for(const x of rec)for(const z of compSegs(x))push(recFind(z,C),false);
  return out;}
function compUsage(out,gm){const C=compCands();if(!C.length)return;const idx=new Map();for(const it of out)idx.set('k:'+it.key,it);
  const td=(today.getDay()+6)%7;const past=x=>!(x.y*100+x.w>NOW.y*100+NOW.w||(x.y===NOW.y&&x.w===NOW.w&&x.d>td));
  const hit=(id,x)=>{const it=idx.get(id);if(!it)return;it.n=(it.n||0)+1;it.comp=(it.comp||0)+1;const vv=(x.y*1000+x.w*10+x.d)*1000+500+Math.min(49,x.ix||0)*10;if(!it.last||(it.last.v||0)<vv)it.last={y:x.y,w:x.w,d:x.d,v:vv};};
  for(const x of allMeals()){if(x.s!=='m'||!past(x))continue;const seen=new Set();for(const z of compSegs(x)){const c=recFind(z,C);if(c&&!seen.has(c.id)){seen.add(c.id);hit(c.id,x);}}}
}
function compPick(g,done){const r=recsOf(g.key)[0];if(!r)return;let q='';
  const bg=sheet(`<h2>Tillbehör med recept</h2><p class="hint" style="margin-top:0">Välj recept som hör ihop med ${esc(r.t)}, till exempel sås eller potatis. De dyker upp som flikar här.</p><input class="hl-sq" id="cpq" placeholder="Sök recept…" autocomplete="off"><div id="cpl" style="margin-top:8px"></div><div class="tagbtns"><button class="btn primary" data-close>Klar</button></div>`,'Tillbehör');
  const draw=()=>{const on=new Set(r.with||[]);const L=compCands().filter(c=>c.id!=='k:'+g.key&&(!q||c.n.includes(q))).sort((a,b)=>(on.has(b.id)-on.has(a.id))||(b.side-a.side)||a.n.localeCompare(b.n,'sv')).slice(0,40);
    bg.querySelector('#cpl').innerHTML=L.map(c=>`<label class="rk-chk" style="display:flex;margin:6px 2px"><input type="checkbox" data-cp="${esc(c.id)}"${on.has(c.id)?' checked':''}><span>${esc(c.t)}</span></label>`).join('')||'<div class="muted small" style="padding:8px">Inga recept hittades.</div>';
    bg.querySelectorAll('[data-cp]').forEach(i=>i.onchange=()=>{const id=i.dataset.cp;const w=new Set(r.with||[]);i.checked?w.add(id):w.delete(id);r.with=[...w];saveHome('rec');done();});};
  bg.querySelector('#cpq').oninput=e=>{q=compNorm(e.target.value);draw();};draw();}
function recPaneHTML(g){const rs=recsOf(g.key);const cp=compOf(g);const tot=rs.length+cp.length;const sel=Math.min(rvSel[g.key]||0,Math.max(0,tot-1));rvSel[g.key]=sel;
  
  const vch='';
  const wrow=sel>=rs.length?`<button type="button" class="rv-with" data-rvi="0"><span>‹</span><span class="rv-wn">Tillbaka till ${esc((rs[0]&&rs[0].t)||g.t)}</span></button>`:'';
  const chips=vch+wrow;
  if(sel>=rs.length&&cp[sel-rs.length]){const c=cp[sel-rs.length];const cr=c.rec;
    return recBody(cr,false,undefined,{act:1,gk:g.key,chips})+`<div class="comp-foot"><button type="button" class="qelink" data-compgo="${slug(cr.k)}">Öppna ${esc(c.t)} ›</button>${canWrite?`<button type="button" class="qelink" data-compx="${esc(c.id)}">Ta bort koppling</button>`:''}</div>`;}
  const r0=rs[sel]||null;
  return (r0&&(r0.ing||r0.steps)?'':chips)+recBody(r0,canWrite,undefined,{act:1,c:g.c||'',chips,gk:g.key,variants:canWrite,multi:rs.length>1});}
document.addEventListener('click',async e=>{const b=e.target.closest('[data-recdone]');if(!b||!canWrite)return;const nm=b.dataset.recdone;const nd=new Date();const iw=isoWeek(nd);const d=(nd.getDay()+6)%7;const W=getWeek(iw.y,iw.w)||{m:[],n:{}};const key=famOf(nm).key;
  if(W.m.some(x=>x[0]===d&&x[1]!=='p'&&famOf(x[2]).key===key)){toast('Det är redan loggat idag');return;}
  const m=W.m.map(a=>[...a]);m.push([d,'e',nm,'','','',[],[],[]]);sortM(m);
  try{await writeWeek(iw.y,iw.w,m,{...(W.n||{})});toast('Loggat: '+nm+' lagades idag');}catch(err){toast(errMsg(err));}});
function recCardHTML(g){return `<div id="rtRec">${recPaneHTML(g)}</div>`;}
function recBody(r,editable,label,o){const has=recHas(r);if(r&&(r.ing||r.steps))return cookHTML(r,editable,label,o);
  let h=`<div class="card reccard"><div class="rc-h"><span class="rc-t">${label||'📖 Receptkort'}</span>${editable?`<button class="btn small" id="recEdit">${has?'Ändra':'+ Fyll på med eget recept'}</button>`:''}</div>`;
  if(!has)return h+`<p class="hint" style="margin:4px 0 0">Skriv ett eget recept, lägg till bilder, en länk, kokbok och sida eller egna tips, så finns allt här nästa gång.</p></div>`;
  const img=r.img||[];
  if(img.length)h+=`${imgGal(img)}`;
  const meta=[r.port?`🍽️ ${esc(r.port)} portioner`:'',r.time?`⏱️ ${esc(r.time)}`:''].filter(Boolean);
  if(meta.length)h+=`<div class="rc-meta">${meta.join('<span>·</span>')}</div>`;
  if(r.ing)h+=`<div class="rc-sec">Ingredienser</div><ul class="rc-ing">${r.ing.split('\n').map(l=>l.trim()).filter(Boolean).map(l=>/^#/.test(l)?`<li class="sub">${esc(l.replace(/^#+\s*/,''))}</li>`:`<li><label><input type="checkbox"><span>${rfIt(esc(l.replace(/^(?:[-•]\s*|\*\s+)/,'')))}</span></label></li>`).join('')}</ul>`;
  if(r.steps)h+=`<div class="rc-sec">Gör så här</div><ol class="rc-steps">${rfDeg(r.steps).split(/\n+/).map(l=>l.trim().replace(/^\d+[.)]\s*/,'')).filter(Boolean).map(l=>/^#/.test(l)?`<li class="rc-sh">${esc(l.replace(/^#+\s*/,''))}</li>`:`<li>${rfIt(esc(l))}</li>`).join('')}</ol>`;
  if(r.link||r.book)h+=`<div class="rc-sec">Källa</div>`;
  if(r.link)h+=`<a class="rc-link" href="${esc(r.link)}" target="_blank" rel="noopener">🔗 ${esc(r.link.replace(/^https?:\/\/(www\.)?/,'').slice(0,48))}${r.link.length>60?'…':''}</a>`;
  if(r.book)h+=`<div class="rc-book">📚 ${esc(r.book)}</div>`;
  if(r.note)h+=`<div class="rc-sec">Anteckningar</div><div class="rc-note">${esc(r.note).replace(/\n/g,'<br>')}</div>`;
  return h+`</div>`;}
// ----- receptboken -----
const EXTRA_CATS=[['sott','🍰','Sötsaker'],['bak','🥐','Bröd & bak'],['plock','🧀','Plock & tilltugg'],['frukost','🥞','Frukost & mellis'],['sas','🥣','Sås & tillbehör'],['dryck','🍹','Drycker'],['ovr','📌','Övrigt']];
let recCats=new Set(),recRates=new Set(),recAll=false;
function dishCats(g){const l=[...new Set(recsOf(g.key).flatMap(rvsOf))];return l.length?l:[g.c];}
function favGroups(){const groups=mGroups();const gm=new Map(groups.map(g=>[g.key,g]));const G=r=>gm.get(r.k)||{key:r.k,t:r.t,c:catFor(r.t),n:0,last:null,nv:1};
  return {gm,G,favs:home.rate.filter(r=>r.r==='fav').map(G),kids:home.rate.filter(r=>r.kid==='yum'||kidLiked(r.k)).map(G),own:[...new Set(home.rec.filter(r=>r.ing||r.steps||r.link||r.book).map(r=>r.k))].map(k=>{const rs=recsOf(k);return G({k,t:(rs.length>1&&rvStem(rs))||rs[0].t});})};}
const CH_COL={'w-onskan':['color-mix(in srgb,var(--soft) 100%,var(--card))','var(--ink)'],'w-ny':['color-mix(in srgb,var(--soft) 100%,var(--card))','var(--ink)'],familj:['color-mix(in srgb,var(--soft) 45%,var(--card))','var(--ink)'],fav:['color-mix(in srgb,var(--soft) 65%,var(--card))','var(--ink)'],barn:['color-mix(in srgb,var(--soft) 55%,var(--card))','var(--ink)'],egna:['color-mix(in srgb,var(--soft) 80%,var(--card))','var(--ink)'],snart:['color-mix(in srgb,var(--soft) 100%,var(--card))','var(--ink)'],'c-k':['#FFF1C2','#6E5100'],'c-n':['#F1E2D6','#6B3418'],'c-fl':['#FBEAF0','#72243E'],'c-f':['#E6F1FB','#0C447C'],'c-v':['#EAF3DE','#27500A'],'x-sott':['color-mix(in srgb,var(--soft) 70%,var(--card))','var(--ink)'],'x-bak':['color-mix(in srgb,var(--soft) 40%,var(--card))','var(--ink)'],'x-plock':['color-mix(in srgb,var(--soft) 50%,var(--card))','var(--ink)'],'x-dryck':['color-mix(in srgb,var(--soft) 45%,var(--card))','var(--ink)'],'x-ovr':['color-mix(in srgb,var(--soft) 85%,var(--card))','var(--ink)'],'x-alla':['color-mix(in srgb,var(--soft) 45%,var(--card))','var(--ink)']};
function chapterLists(){const {favs,kids,own,G}=favGroups();const by=l=>l.slice().sort((a,b)=>(b.n||0)-(a.n||0));
  const fam=favs.filter(g=>kidOf(g.key)==='yum');
  const L={familj:['👨‍👩‍👧‍👦','Hela familjen',by(fam)],fav:['❤️','Vuxnas favoriter',by(favs)],barn:['😋','Barnens favoriter',by(kids)],egna:['📖','Med recept',by(own)]};
  for(const c of CAT_ORDER.filter(c=>c&&c!=='ö'))L['c-'+c]=[CAT_ICON[c],CATS[c],by(favs.filter(g=>dishCats(g).includes(c)))];
  return {L,favs,own,G};}
// bild på middagen från förstasidans fråga
function myPhotoHTML(it){const f=myFb(it.y,it.w,it.d,it.k,it.t)||omMineAt(it.y,it.w,it.d,it.k,it.t);const has=!!(f&&(f.img||[]).length);return `<button type="button" class="fbe-cam" data-omcam ${myData(it)}>${has?'Bild sparad ✓ (byt bild)':'Lägg till bild'}</button>`;}
document.addEventListener('click',e=>{const b=e.target.closest('[data-omcam]');if(!b||!canWrite)return;e.preventDefault();const [y,w,d]=b.dataset.my.split('|').map(Number),k=b.dataset.mk,t=b.dataset.mt;
  fbPhoto(id=>{omSave(y,w,d,k,t,{img:[id]});rpOpen.add(k);b.textContent='Bild sparad ✓ (byt bild)';toast('Bilden är sparad');});});
