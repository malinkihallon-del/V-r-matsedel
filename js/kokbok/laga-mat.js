/* Kokboken: laga mat-vyn */
// ----- laga mat-vy -----
const RF_UNI={'½':.5,'¼':.25,'¾':.75,'⅓':1/3,'⅔':2/3,'⅛':.125};
function rfParseQty(s){const m=s.match(/^(\d+(?:[.,]\d+)?\s*[-–]\s*\d+(?:[.,]\d+)?|\d+\s+\d\/\d|\d+\/\d+|\d+(?:[.,]\d+)?\s*[½¼¾⅓⅔⅛]|[½¼¾⅓⅔⅛]|\d+(?:[.,]\d+)?)/);if(!m)return null;const t=m[1];
  const num=x=>{x=x.trim();let mm;if(mm=x.match(/^(\d+)\s+(\d)\/(\d)$/))return +mm[1]+mm[2]/mm[3];if(mm=x.match(/^(\d+)\/(\d+)$/))return mm[1]/mm[2];if(mm=x.match(/^(\d+(?:[.,]\d+)?)\s*([½¼¾⅓⅔⅛])$/))return parseFloat(mm[1].replace(',','.'))+RF_UNI[mm[2]];if(RF_UNI[x])return RF_UNI[x];return parseFloat(x.replace(',','.'));};
  const parts=/^\d+(?:[.,]\d+)?\s*[-–]\s*\d/.test(t)?t.split(/\s*[-–]\s*/):[t];return {vals:parts.map(num),len:m[0].length};}
function rfFmt(x){if(x>=10)return String(Math.round(x));const w=Math.floor(x),f=x-w;const T=[[0,''],[.25,'¼'],[1/3,'⅓'],[.5,'½'],[2/3,'⅔'],[.75,'¾'],[1,'']];let best=T[0];for(const t of T)if(Math.abs(t[0]-f)<Math.abs(best[0]-f))best=t;if(Math.abs(best[0]-f)<.07){const ww=best[0]===1?w+1:w;return (ww?String(ww):'')+(best[0]===1?'':best[1])||'0';}return (Math.round(x*10)/10).toString().replace('.',',');}
function rfScale(line,f){if(f===1)return line;const q=rfParseQty(line);if(!q||q.vals.some(v=>!isFinite(v)))return line;return q.vals.map(v=>rfFmt(v*f)).join('–')+line.slice(q.len);}
document.addEventListener('click',e=>{const t=e.target;const b=t.closest&&t.closest('[data-ingshow],[data-ingok],[data-ingx],[data-ingamt]');if(!b)return;const r=window.__cookR;if(!r||!canWrite)return;e.preventDefault();e.stopPropagation();
  const rr=()=>keepScroll(render);const lines=()=>(r.ing||'').split('\n');
  if(b.dataset.ingshow!==undefined){const f=document.querySelector('.cv-new');if(f){f.scrollIntoView({behavior:'smooth',block:'center'});f.classList.add('cv-flash');setTimeout(()=>f.classList.remove('cv-flash'),1200);}return;}
  const l=b.dataset.ingok??b.dataset.ingx??b.dataset.ingamt;const drop=()=>{r.ingNew=(r.ingNew||[]).filter(x=>String(x).trim()!==l);if(!r.ingNew.length){delete r.ingNew;delete r.ingFrom;}};
  if(b.dataset.ingok!==undefined){drop();saveHome('rec');rr();return;}
  if(b.dataset.ingx!==undefined){const before=r.ing,bn=r.ingNew&&[...r.ingNew],bf=r.ingFrom;const L=lines();const k=L.findIndex(x=>x.trim()===l);if(k>=0)L.splice(k,1);r.ing=L.join('\n');drop();saveHome('rec');rr();
    toastUndo(l+' borttagen',()=>{r.ing=before;if(bn){r.ingNew=bn;r.ingFrom=bf;}saveHome('rec');rr();});return;}
  const Q=['1 st','2 st','1 krm','1 tsk','1 msk','2 msk','1 dl','2 dl','100 g','1 förp'];
  const bg=sheet(`<h2>Mängd för ${esc(l)}</h2><div class="cv-qg">${Q.map(q=>`<button type="button" class="chip" data-q="${q}">${q}</button>`).join('')}</div><form id="cvqf" class="hl-sform" style="margin-top:10px"><input placeholder="Annan mängd, t.ex. 3 msk" autocomplete="off" enterkeyhint="done"><button type="submit" class="btn">OK</button></form><div class="tagbtns"><button class="btn" data-close>Avbryt</button></div>`,'Mängd');
  const set=q=>{q=String(q||'').trim();if(!q)return;const nl=(q+' '+l).slice(0,90);const L=lines();const k=L.findIndex(x=>x.trim()===l);if(k>=0)L[k]=nl;r.ing=L.join('\n');r.ingNew=(r.ingNew||[]).map(x=>String(x).trim()===l?nl:x);saveHome('rec');bg.remove();rr();};
  bg.querySelectorAll('[data-q]').forEach(c=>c.onclick=()=>set(c.dataset.q));bg.querySelector('#cvqf').onsubmit=ev=>{ev.preventDefault();set(bg.querySelector('#cvqf input').value);};},true);
function cookHTML(r,editable,label,o){const port=Math.max(1,parseInt(r.port)||4);const ing=(r.ing||'').split('\n').map(l=>l.trim()).filter(Boolean),steps=rfDeg(r.steps||'').split(/\n+/).map(l=>l.trim().replace(/^\d+[.)]\s*/,'')).filter(Boolean);
  const eg=(r.egen||[]).map(id=>(RF_EGEN.find(z=>z[0]===id)||[0,''])[1]).filter(Boolean);
  const meta=[r.time?`⏱️ ${esc(r.time)}`:'',r.port?`${esc(String(r.port))} port`:'',r.kok?esc(r.kok):'',...eg.map(esc)].filter(Boolean);
  let hist='';if(r.k){const g=favGroups().gm.get(r.k);hist=g&&g.n?`🕰️ Lagad ${g.n} ${g.n===1?'gång':'gånger'} · senast ${agoTxt(weekAge(g.last))}`:'Inte lagad än';}
  const src=[hist,r.link?`<a class="rc-link" href="${esc(r.link)}" target="_blank" rel="noopener">🔗 ${esc(r.link.replace(/^https?:\/\/(www\.)?/,'').split('/')[0])}</a>`:'',r.book?`📚 ${esc(r.book)}`:''].filter(Boolean);
  window.__cookR=r;
  const act=!!(o&&o.act);let h;
  if(act){const nm=r.t||'';const img0=r.img||[];const onW=wishLbl(nm).startsWith('✓');
    h=`<div class="cook" data-p0="${port}" data-p="${port}"${o.gk?` data-gk="${esc(o.gk)}"`:''}>`+(o.chips||'')
     +(img0.length?`${imgGal(img0)}`:(()=>{const ar=(!r.noart)&&dishArt(nm,r.rv||'')?dartHTML(nm,r.rv||'','rc-artimg'):'';if(ar)return `<div class="rc-artw">${ar}${editable?'<div class="rc-artb"><button type="button" data-addimg>Lägg till egen bild</button><button type="button" data-noart>Ta bort ikon</button></div>':''}</div>`;return editable?'<button type="button" class="rc-addimg" data-addimg>Lägg till bild</button>':'';})());}
  else h=`<div class="cook" data-p0="${port}" data-p="${port}"><div class="cv-bar">${steps.length||ing.length?`<button type="button" class="btn primary" data-cookmode>🍳 Matlagningsläge</button>`:''}${editable?`<button class="btn" id="recEdit">✎ Redigera</button>`:''}</div>`;
  const NX=r.k&&typeof fbOf==='function'?fbOf(r.k).filter(f=>f.n):[];const nxFor=l=>{const ws=rfIngName(l).split(' ').filter(x=>x.length>=4&&!RF_ADJ.test(x));const f=NX.find(f=>ws.some(x=>f.c.toLowerCase().includes(x.slice(0,Math.max(4,Math.min(x.length-2,6))))));return f?`<small class="cv-nxi">📝 ${esc(f.c)}</small>`:'';};
  if(meta.length)h+=`<div class="cv-tags">${meta.map(m=>`<span${/ port$/.test(m)?' class="cv-port"':''}>${m}</span>`).join('')}</div>`;
  if(r.note||r.temp)h+=`<div class="cv-cheat">${r.note?'<b>💭 Bra att veta</b>':''}${r.temp?`<div class="cv-temp">🌡️ ${esc(rfDeg(r.temp))}</div>`:''}${r.note?`<div>${esc(r.note).replace(/\n/g,'<br>')}</div>`:''}</div>`;
  const img=r.img||[];if(img.length&&!act)h+=`${imgGal(img)}`;
  const nyS=new Set((r.ingNew||[]).map(x=>String(x).trim()).filter(x=>ing.includes(x)));const nyN=canWrite?nyS.size:0;
  if(nyN)h+=`<div class="cv-newb"><span>${nyN} ${nyN===1?'ny ingrediens':'nya ingredienser'}${r.ingFrom?' från '+esc(r.ingFrom):''}</span><button type="button" data-ingshow>Visa ↓</button></div>`;
  const nyLi=l=>{const tx=l.replace(/^(?:[-•]\s*|\*\s+)/,'');const noQ=!holQty(tx);return `<li class="cv-i cv-new" data-o="${esc(tx)}"><span>${rfIt(esc(tx))}</span><em class="cv-ny">ny</em><span class="cv-nyb">${noQ?`<button type="button" class="cv-amt" data-ingamt="${esc(l)}">+ mängd</button>`:''}<button type="button" class="cv-nx" data-ingx="${esc(l)}" aria-label="Ta bort ${esc(tx)}">✕</button><button type="button" class="cv-ok" data-ingok="${esc(l)}">OK</button></span></li>`;};
  if(ing.length)h+=`<div class="card cv-card"><div class="cv-h2"><span>Ingredienser</span><button type="button" class="cv-mtb" data-cvmtoggle aria-label="Räkna om måtten" title="Räkna om måtten"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 17 17 3l4 4L7 21z"/><path d="m7 13 2 2M10 10l2 2M13 7l2 2"/></svg></button><span class="cv-stp"><button type="button" data-cvp="-1" aria-label="Färre portioner">−</button><span><b class="cv-pn">${port}</b> port</span><button type="button" data-cvp="1" aria-label="Fler portioner">+</button></span></div><div class="cv-mw" hidden>${mattBarHTML()}</div><ul class="rc-ing cv-ing">${ing.map(l=>/^#/.test(l)?`<li class="sub">${esc(l.replace(/^#+\s*/,''))}</li>`:nyN&&nyS.has(l)?nyLi(l):`<li class="cv-i" data-o="${esc(l.replace(/^(?:[-•]\s*|\*\s+)/,''))}"><span>${rfIt(esc(l.replace(/^(?:[-•]\s*|\*\s+)/,'')))}</span>${nxFor(l)}</li>`).join('')}</ul><button type="button" class="cv-reset" data-cvreset>Återställ</button></div>`;
  if(steps.length)h+=`<div class="card cv-card"><div class="cv-h2"><span>Gör så här</span></div><ol class="cv-steps">${(()=>{let f=true;return steps.map(l=>/^#/.test(l)?`<li class="cv-sh">${esc(l.replace(/^#+\s*/,''))}</li>`:`<li class="cv-s${f?(f=false,' cur'):''}"><span>${rfIt(esc(l))}</span></li>`).join('');})()}</ol></div>`;
  if(src.length)h+=`<div class="cv-hist">${src.join(' · ')}</div>`;
  if(canWrite&&label)h+=`<div class="cv-act"><button type="button" class="btn primary" data-plan-dish="${esc(r.t||'')}" data-c="${r.k?(catFor(r.t)||''):''}">+ Lägg i matsedeln</button></div>`;
  return h+`</div>`;}
const CM_SUF=['','n','en','et','ar','arna','er','erna','or','orna','na','a','s','t'];
const CM_RULES=[[/buljong/,'buljong'],[/fond$/,'buljong'],[/sötpotatis/,'sötpotatis'],[/potatis$/,'potatis'],[/^vitlök/,'vitlök'],[/^purjo/,'purjo'],[/lök$/,'lök'],[/kokos/,'kokos'],[/mjölk$/,'mjölk'],[/dryck$/,'mjölk'],[/mjöl$/,'mjöl'],[/olja$/,'olja'],[/^(parmesan|cheddar|mozzarella|gruy|emmental|prästost|herrgård|västerbotten|havarti|pecorino|grana)/,'ost'],[/[a-zåäö]ost$|^ost$/,'ost'],[/grädde$/,'grädde'],[/sock(er|r)$/,'socker'],[/^(smör|bregott|margarin|matfett)$/,'smör'],[/färs$/,'färs'],[/kyckling/,'kyckling'],[/^(spaghetti|penne|tagliatelle|fusilli|rigatoni|farfalle|makaron|linguine|pappardelle|skruvar|lasagneplatt)/,'pasta'],[/pasta$/,'pasta'],[/[a-zåäö]ris$|^ris$/,'ris'],[/tomat/,'tomat'],[/bön(or|a)?$/,'bönor'],[/lins(er)?$/,'linser'],[/kikärt/,'kikärter'],[/citron/,'citron'],[/^lime/,'lime'],[/^mor[oö]t/,'morot'],[/vinäger$/,'vinäger'],[/yo(u)?g(h)?urt/,'yoghurt'],[/peppar$/,'peppar'],[/chili/,'chili'],[/paprika$/,'paprika'],[/^majs/,'majs'],[/korv$/,'korv'],[/^skink/,'skinka'],[/ärt(or)?$/,'ärtor'],[/lax$/,'lax']];
const cmCanon=w=>{const m=w.match(/^(.{3,}?)(arna|erna|orna|ar|er|or|en|et|na|n)$/);const B=m?[w,m[1]]:[w];for(const [rx,c] of CM_RULES)if(B.some(b=>rx.test(b)))return c;return w;};
const cmToks=t=>(String(t).toLowerCase().match(/[a-zåäöéü]+/g)||[]).map(cmCanon);
const cmShort=l=>String(l).replace(/\*/g,'').replace(/^(?:[-•]\s*|\*\s+)/,'').replace(/\s*\([^)]*\)/g,'').split(/,\s/)[0].trim();
function cmHas(tk,x){return tk.some(t=>t===x||(t.startsWith(x)&&CM_SUF.includes(t.slice(x.length)))||(t.length>=4&&x.length>t.length&&x.endsWith(t))||['n','en','et','na','arna','erna'].some(u=>t.endsWith(u)&&t.length-u.length>=4&&x.length>t.length-u.length&&x.endsWith(t.slice(0,-u.length)))||(t.length>=5&&x.length>=t.length&&cmHam(x.slice(-t.length),t)));}
function cmHam(a,b){let d=0;for(let i=0;i<a.length;i++)if(a[i]!==b[i]&&++d>1)return false;return true;}
function cmPlan(ingL,stepL){const nm=l=>l.replace(/^#+\s*/,'').trim().toLowerCase();const I=[];let g='';for(const l of ingL){if(/^#/.test(l))g=nm(l);else I.push({l,g});}
  const S=[];g='';for(const l of stepL){if(/^#/.test(l))g=nm(l);else S.push({l,g,t:cmToks(l)});}
  const names=[...new Set(S.map(x=>x.g).filter(Boolean))];const eq=(a,b)=>a&&b&&(a===b||(a.length>=3&&b.includes(a))||(b.length>=3&&a.includes(b)));
  const claim=x=>x?names.find(n=>eq(n,x)):undefined;const claimed=new Set(I.map(i=>claim(i.g)).filter(Boolean));
  const ref=new Map();S.forEach((x,k)=>{const m=x.l.toLowerCase().match(/(?:alla|resten av|övriga)?\s*ingredienser(?:na)?\s+(?:till|för|i)\s+(?:de[nt]\s+|dessa\s+)?([a-zåäö]+)/);if(!m)return;const w=m[1];const gs=[...new Set(I.map(i=>i.g).filter(Boolean))].filter(g=>g.split(/\s+/).some(t=>t.length>=3&&(w.startsWith(t)||t.startsWith(w.slice(0,Math.max(3,w.length-3))))));gs.forEach(g=>{if(!ref.has(g))ref.set(g,k);});});
  return I.map(i=>{if(i.g&&ref.has(i.g))return ref.get(i.g);const cg=claim(i.g);let cand=S.map((x,k)=>k).filter(k=>cg?S[k].g===cg:!claimed.has(S[k].g));if(!cand.length&&!cg)cand=S.map((x,k)=>k);
    const ws=cmToks(rfIngName(i.l)).filter(x=>x.length>=3&&!RF_ADJ.test(x));const hit=ws.length?cand.find(k=>ws.some(x=>cmHas(S[k].t,x))):undefined;
    return hit!==undefined?hit:(cg&&cand.length?cand[0]:-1);});}
function openCookMode(r,pInit){const ing0=(r.ing||'').split('\n').map(l=>l.trim()).filter(Boolean).filter(l=>!/^#/.test(l)),stepsAll=rfDeg(r.steps||'').split(/\n+/).map(l=>l.trim().replace(/^\d+[.)]\s*/,'')).filter(Boolean);
  const stepsOnly=stepsAll.filter(l=>!/^#/.test(l));
  const p0=Math.max(1,parseInt(r.port)||4);let p=pInit||p0;let mt='orig';try{const s=localStorage.getItem('matsedel-matt');if(MT_MODES.some(z=>z[0]===s))mt=s;}catch(e){}
  const auto=cmPlan((r.ing||'').split('\n').map(l=>l.trim()).filter(Boolean),stepsAll);const sm=r.sm||{};
  const where=ing0.map((l,i)=>{const o=sm[l];return Number.isInteger(o)?(o<stepsOnly.length?o:-1):auto[i];});
  const bg=document.createElement('div');bg.className='cmode';document.body.appendChild(bg);document.body.classList.add('noscroll');let wl=null;try{navigator.wakeLock&&navigator.wakeLock.request('screen').then(x=>wl=x).catch(()=>{});}catch(e){}
  const close=()=>{bg.remove();document.body.classList.remove('noscroll');try{wl&&wl.release();}catch(e){}};
  const scale=()=>{const f=p/p0;bg.querySelectorAll('.cv-i').forEach(li=>{li.firstChild.innerHTML=rfIt(esc(mattConv(rfScale(li.dataset.o,f),mt)));});const n=bg.querySelector('.cm-pn');if(n)n.textContent=p;};
  const cur=()=>{const all=[...bg.querySelectorAll('.cv-s')];all.forEach(x=>x.classList.remove('cur'));const nx=all.find(x=>!x.classList.contains('done'));if(nx)nx.classList.add('cur');else{const left=ing0.filter((l,i)=>!bg.querySelector('.cm-dr [data-ci="'+i+'"]').classList.contains('done'));if(left.length)toast(left.length+(left.length===1?' ingrediens kvar: ':' ingredienser kvar: ')+left.slice(0,3).map(cmShort).join(', ')+(left.length>3?'…':''));}};
  const cnt=()=>{const n=bg.querySelectorAll('.cm-dr .cv-i.done').length;const c=bg.querySelector('.cm-cnt');if(c)c.textContent=n+' av '+ing0.length;};
  const chip=i=>`<span class="cv-i cv-chip" data-ci="${i}" data-o="${esc(cmShort(ing0[i]))}"><span>${esc(cmShort(ing0[i]))}</span></span>`;
  let body='',k=-1,first=true,open=false;
  for(const l of stepsAll){if(/^#/.test(l)){if(open)body+='</ol>';body+=`<div class="cv-h3">${esc(l.replace(/^#+\s*/,''))}</div><ol class="cv-steps" style="counter-reset:none">`;open=true;}
    else{k++;if(!open){body+='<ol class="cv-steps">';open=true;}const mine=ing0.map((x,i)=>i).filter(i=>where[i]===k);body+=`<li class="cv-s${first?' cur':''}"><div class="cv-sb"><span>${rfIt(esc(l))}</span>${mine.length?`<div class="cv-sing">${mine.map(chip).join('')}</div>`:''}</div></li>`;first=false;}}
  if(open)body+='</ol>';
  bg.innerHTML=`<div class="cm-top"><button type="button" class="cm-x" data-cmx aria-label="Stäng">✕</button><b>${esc(r.t||'')}</b><span class="cv-stp"><button type="button" data-cmp="-1" aria-label="Färre">−</button><span><b class="cm-pn">${p}</b> port</span><button type="button" data-cmp="1" aria-label="Fler">+</button></span></div>
    <div class="cm-mt" role="group" aria-label="Mått">${MT_MODES.map(([k,l])=>`<button type="button" class="chip${k===mt?' on':''}" data-cmm="${k}">${l}</button>`).join('')}</div>
    <div class="cm-body" style="--x:0">${r.temp||r.note?`<div class="cv-cheat">${r.note?'<b>💭 Bra att veta</b>':''}${r.temp?`<span class="cv-temp">🌡️ ${esc(rfDeg(r.temp))}</span> `:''}${r.note?`<span>${esc(r.note).replace(/\n/g,'<br>')}</span>`:''}</div>`:''}<div class="cm-col">${body}</div></div>
    ${ing0.length?`<div class="cm-dr" hidden><div class="cm-drh">Ingredienser <small>Håll in för att välja steg</small></div>${ing0.map((l,i)=>`<div class="cm-dri"><i class="cm-ck"></i><span class="cv-i" data-ci="${i}" data-o="${esc(l.replace(/^(?:[-•]\s*|\*\s+)/,''))}"><span>${rfIt(esc(l.replace(/^(?:[-•]\s*|\*\s+)/,'')))}</span></span></div>`).join('')}</div><button type="button" class="cm-bar" data-cmall><span>Alla ingredienser</span><span><b class="cm-cnt"></b> ⌃</span></button>`:''}`;
  scale();cnt();
  const setMap=(i,v)=>{if(!home.rec.includes(r)){toast('Kan inte spara för den här rätten');return;}r.sm=Object.assign({},r.sm||{});r.sm[ing0[i]]=v;saveHome('rec');const was=p;close();openCookMode(r,was);bg2();};
  const bg2=()=>{const nb=document.querySelector('.cmode');if(nb)nb.querySelector('[data-cmall]')&&nb.querySelector('[data-cmall]').click();};
  const lp=(el,i)=>{let tm=null,fired=false;el.addEventListener('contextmenu',e=>e.preventDefault());el.addEventListener('pointerdown',e=>{fired=false;longPress(e,480,()=>{fired=true;try{navigator.vibrate&&navigator.vibrate(12);}catch(x){}
    const sh=sheet(`<h2>Visa vid steg</h2><p class="hint" style="margin:0 2px 8px">${esc(cmShort(ing0[i]))}</p><div class="hl-mlist">${stepsOnly.map((t,n)=>`<button type="button" class="hl-mi" data-ms="${n}"><span>${n+1}. ${esc(t.length>48?t.slice(0,48)+'…':t)}</span></button>`).join('')}<button type="button" class="hl-mi" data-ms="-1"><span>Inget steg, bara i listan</span></button></div><div class="tagbtns"><button class="btn" data-close>Avbryt</button></div>`,'Steg');
    sh.querySelectorAll('[data-ms]').forEach(b=>b.onclick=()=>{sh.remove();setMap(i,+b.dataset.ms);});});});
    el.addEventListener('click',e=>{if(fired){e.stopPropagation();e.preventDefault();fired=false;}},true);};
  bg.querySelectorAll('.cm-dri').forEach(row=>lp(row,+row.querySelector('[data-ci]').dataset.ci));
  bg.addEventListener('click',e=>{const t=e.target;if(t.closest('[data-cmx]')){close();return;}const mb=t.closest('[data-cmm]');if(mb){mt=mb.dataset.cmm;try{localStorage.setItem('matsedel-matt',mt);}catch(x){}bg.querySelectorAll('[data-cmm]').forEach(b=>b.classList.toggle('on',b===mb));scale();return;}const pb=t.closest('[data-cmp]');if(pb){p=Math.max(1,Math.min(99,p+(+pb.dataset.cmp)));scale();return;}
    const ba=t.closest('[data-cmall]');if(ba){const d=bg.querySelector('.cm-dr');d.hidden=!d.hidden;ba.classList.toggle('on',!d.hidden);return;}
    const ci=t.closest('[data-ci]');if(ci){const on=!ci.classList.contains('done');bg.querySelectorAll('[data-ci="'+ci.dataset.ci+'"]').forEach(x=>{x.classList.toggle('done',on);const ic=x.parentElement.querySelector&&x.parentElement.classList.contains('cm-dri')?x.parentElement.querySelector('i'):null;if(ic)ic.className='cm-ck'+(on?' on':'');});cnt();bg.querySelectorAll('.cv-s').forEach(sx=>{const cs=sx.querySelectorAll('.cv-chip');if(cs.length)sx.classList.toggle('done',[...cs].every(c=>c.classList.contains('done')));});cur();return;}
    if(t.closest('.cv-sing'))return;
    const st=t.closest('.cv-s');if(st){st.classList.toggle('done');cur();}});}
function agoTxt(a){return a<=0?'den här veckan':a===1?'förra veckan':a<9?`${a} veckor sedan`:a<52?`${Math.round(a/4.33)} månader sedan`:`${Math.floor(a/52)} år sedan`;}
document.addEventListener('click',e=>{const c=e.target.closest('.cook');if(!c)return;
  {const rm=e.target.closest('[data-ramore]');document.querySelectorAll('.ra2-menu').forEach(m=>{if(rm&&rm.parentNode===m.parentNode)m.hidden=!m.hidden;else m.hidden=true;});if(rm)return;}
  const cm=e.target.closest('[data-cookmode]');if(cm){e.preventDefault();const rr=window.__cookR;if(rr)openCookMode(rr);return;}
  const p=e.target.closest('[data-cvp]');if(p){e.preventDefault();const n=Math.max(1,Math.min(99,(+c.dataset.p)+(+p.dataset.cvp)));cvApply(c,n);return;}
  if(e.target.closest('[data-cvreset]')){c.dataset.p=c.dataset.p0;c.querySelector('.cv-pn').textContent=c.dataset.p0;c.querySelectorAll('.cv-i').forEach(li=>{li.classList.remove('done');li.firstChild.innerHTML=rfIt(esc(li.dataset.o));});c.querySelectorAll('.cv-s').forEach(s=>s.classList.remove('done','cur'));const f1=c.querySelector('.cv-s');if(f1)f1.classList.add('cur');mattSet(c,'orig');return;}
  {const tg=e.target.closest('[data-cvmtoggle]');if(tg){e.preventDefault();const w=c.querySelector('.cv-mw');if(w){const open=w.hidden;if(!open)mattSet(c,'orig');w.hidden=!open;tg.classList.toggle('on',open);}return;}}
  {const mb=e.target.closest('[data-cvm]');if(mb){e.preventDefault();mattSet(c,mb.dataset.cvm);return;}if(e.target.closest('[data-cvmsave]')){e.preventDefault();mattSave(c,window.__cookR);return;}}
  const li=e.target.closest('.cv-i');if(li){li.classList.toggle('done');return;}
  const st=e.target.closest('.cv-s');if(st){st.classList.toggle('done');const all=[...c.querySelectorAll('.cv-s')];all.forEach(s=>s.classList.remove('cur'));const nx=all.find(s=>!s.classList.contains('done'));if(nx)nx.classList.add('cur');}});

let rk={q:'',meal:'',fl:{},rv:'',til:'',kok:'',lim:40,on:null,sort:null,all:false,edit:false,rt:'',rf:''};

const rkMealOf=m=>['middag','bak','sott','plock','frukost','sas'].includes(m)?m:'plock';
var rkVer=0,rkCache=null;
const tgHas=(t,k)=>(home.tg||[]).includes(t+':'+k);

document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-tgm]');if(!b||!canWrite)return;e.stopPropagation();const [t,...r]=b.dataset.tgm.split(':');const k=r.join(':');const on=!tgHas(t,k);tgSet(t,k,on);b.querySelector('span').textContent=(t==='jul'?'Julmat':'Festligt')+(on?' ✓':'');},true);
function tgSet(t,k,on){const x=t+':'+k;home.tg=(home.tg||[]).filter(z=>z!==x);if(on)home.tg.push(x);saveHome('tg');rkVer++;}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-tg]');if(!b||!canWrite)return;const [t,...r]=b.dataset.tg.split(':');const k=r.join(':');const on=!b.classList.contains('on');tgSet(t,k,on);b.classList.toggle('on',on);});
function tgPick(tag,done){const items=recItems();const nm=new Map(items.map(i=>[i.key,i]));const C=new Map();
  for(const h of home.hol){if(tag==='jul'&&!(h.ic==='🎄'||/jul|advent|lucia/i.test(h.t||'')))continue;for(const m of h.meals)for(const g of m.groups){if(g.k!=='m'&&g.k!=='b')continue;for(const i of g.items){const t=String(i.t||'').trim();if(!t)continue;const k=famOf(t).key;if(!C.has(k))C.set(k,{k,t:(nm.get(k)&&nm.get(k).t)||t,n:(nm.get(k)&&nm.get(k).n)||0});}}}
  const L=[...C.values()].sort((a,b)=>a.t.localeCompare(b.t,'sv'));const sel=new Set(L.filter(x=>tgHas(tag,x.k)||(!(home.tg||[]).some(z=>z.startsWith(tag+':'))&&x.n<8)).map(x=>x.k));
  const bg=sheet(`<h2>${tag==='jul'?'Julmat':'Festligt'}</h2><p class="hint" style="margin:0 2px 8px">Bocka ur det som inte hör hit. Förslagen kommer från era högtidsmenyer.</p><div class="wrapchips">${L.map(x=>`<button type="button" class="chip${sel.has(x.k)?' on':''}" data-pk="${esc(x.k)}">${esc(x.t)}</button>`).join('')||'<span class="hint">Inga rätter på högtidsmenyerna än.</span>'}</div><div class="tagbtns"><button class="btn" data-close>Avbryt</button><button class="btn primary" id="pkOk">Spara</button></div>`,'Välj');
  bg.querySelectorAll('[data-pk]').forEach(b=>b.onclick=()=>{const k=b.dataset.pk;sel.has(k)?sel.delete(k):sel.add(k);b.classList.toggle('on',sel.has(k));});
  bg.querySelector('#pkOk').onclick=()=>{const cur=new Set(L.map(x=>x.k));home.tg=(home.tg||[]).filter(z=>!(z.startsWith(tag+':')&&cur.has(z.slice(tag.length+1))));for(const k of sel)home.tg.push(tag+':'+k);saveHome('tg');rkVer++;bg.remove();if(done)done();};}
