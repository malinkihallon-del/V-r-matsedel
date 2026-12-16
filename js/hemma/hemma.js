/* Hemma: startsidan för lagret */
function hmRow(it){return `<div class="irow2${invStale(it)?' stale':''}"><button type="button" class="ir-main" data-invitem="${it.id}"><span class="ir-dot" style="background:${INV_COL[it.cat]?INV_COL[it.cat][1]:'#888'}"></span><span class="ir-t">${esc(invName(it.t))}${it.p?` <i class="ir-p">${esc(it.p)}</i>`:''}${invIsOld(it)?' <em class="soonb">använd snart</em>':''}${it.rs&&it.rs.length?`<small class="ir-rs">🔖 till ${it.rs.map(r=>DAYS3[(new Date(r.d+'T12:00').getDay()+6)%7].toLowerCase()).join(', ')}</small>`:''}${it.loc!==invTab?`<small>${esc(INV_LOC[it.loc][1])}</small>`:''}</span></button>${invStep(it)}</div>`;}
function renderHemma(v){{const seen=new Set();let ch=false;for(const it of home.inv){if(!it.id||seen.has(it.id)){it.id=uid();ch=true;}seen.add(it.id);}
  let mg='';try{mg=localStorage.getItem('matsedel-inv-mig')||'';}catch(e){}
  if(canWrite&&mg!=='2'){for(const it of home.inv){if(it.q===1&&!it.u){const p=parseInv(it.t);if(p.t!==it.t&&(p.q!==1||p.u)){it.t=p.t;it.q=p.q;it.u=p.u;ch=true;}}
      const g=guessInvCat(it.t);if(g===it.cat)continue;const auto=!it.cs&&(it.cat==='ovr'||it.cat===guessInvCat0(it.t));if(auto||(g==='tillb'&&['ovr','fardig','gron'].includes(it.cat))){it.cat=g;ch=true;}}
    try{localStorage.setItem('matsedel-inv-mig','2');}catch(e){}}
  if(canWrite){let m3='';try{m3=localStorage.getItem('matsedel-inv-mig3')||'';}catch(e){}if(!m3){for(const it of home.inv){const m=/^(.+?)\s*x\s*(\d+)$/i.exec(it.t);if(m&&/^(g|kg|hg|ml|dl|l|cl)$/i.test(it.u||'')&&!it.p){it.p=String(it.q).replace('.',',')+' '+it.u.toLowerCase();it.t=m[1].trim();it.q=+m[2];it.u='';ch=true;}
      else if(it.loc==='frys'&&!it.u&&!it.p&&INV_PKG.test(it.t)){it.u='påse';ch=true;}}try{localStorage.setItem('matsedel-inv-mig3','1');}catch(e){}}
    let m4='';try{m4=localStorage.getItem('matsedel-inv-mig4')||'';}catch(e){}if(!m4){for(const it of home.inv){if(it.p||/^(g|kg|hg|ml|dl|cl|l|liter)$/i.test(it.u||''))continue;const m=/^(\d+(?:[.,]\d+)?)\s*(g|kg|hg|ml|dl|cl|l)\s+(.+)$/i.exec(it.t)||/^(.+?)\s+(\d+(?:[.,]\d+)?)\s*(g|kg|hg|ml|dl|cl|l)$/i.exec(it.t);if(!m)continue;
        const lead=/^\d/.test(it.t);const num=lead?m[1]:m[2],un=lead?m[2]:m[3],nm=lead?m[3]:m[1];it.p=num.replace('.',',')+' '+un.toLowerCase();it.t=nm.trim().charAt(0).toUpperCase()+nm.trim().slice(1);ch=true;}
      try{localStorage.setItem('matsedel-inv-mig4','1');}catch(e){}}}
  if(ch)saveHome('inv');}
  const L=home.inv.filter(x=>x.loc===invTab);setHeader('🏠 Hemma',home.inv.length?`${L.length} ${L.length===1?'sak':'saker'} i ${HM_LN[invTab]}`:'Frys, kyl och skafferi');
  const cnt={};for(const it of home.inv)cnt[it.loc]=(cnt[it.loc]||0)+1;
  const ago=hmAgo(invTab);
  const cats=INV_GRP.map(([g])=>[g,L.filter(x=>invGrp(x)[0]===g)]).filter(([,l])=>l.length);
  if(hmCat&&!cats.some(([c])=>c===hmCat))hmCat=null;
  let h=`<div class="hm-sh hk-top"><span class="hk-tt"><b>Hemma</b><small>${home.inv.length} ${home.inv.length===1?'sak':'saker'}</small></span><span class="hm-hb"><button type="button" class="hm-ib" id="hmSrch" aria-label="Sök">⌕</button>${canWrite?'<button type="button" class="hm-ib pl" id="hmDump" aria-label="Lägg till">+</button>':''}</span></div>`;
  h+=`<div class="hm-qr" id="hmQr" hidden><div class="hm-q"><i aria-hidden="true">⌕</i><input id="hmQ" type="search" placeholder="Har vi …?" autocomplete="off" enterkeyhint="search"></div></div><div id="hmRes"></div>`;
  h+=hmToolsHTML()+hmAskHTML()+hmDoorsHTML(cnt);
  h+=`<div id="hmMain">`;
  {const dg=canWrite?hmDupGroups(invTab):[];if(dg.length)h+=`<button type="button" class="hm-dup" id="hmDupAll">${dg.length===1?esc(invName(dg[0][0].t))+' ligger på '+dg[0].length+' rader ('+dg[0].map(x=>esc(fmtQty(x))).join(' och ')+')':dg.length+' varor ligger på flera rader'}. <b>Slå ihop ›</b></button>`;}
  let vm='cirklar';
  const HD='';let hero='';
  if(hmShut){}else if(!cats.length)h+=HD+`<div class="card"><div class="small muted">Inget i ${HM_LN[invTab]} än. Tryck på <b>+</b> och skriv det du hittar, en sak per rad. Slarvigt går bra.</div></div>`;
  else h+=HD+hmShelvesHTML(L,invTab);
  h+=kgPillHTML();h+=`</div>`;
  v.innerHTML=`<div class="invpage"><div id="invcard">${h}</div></div>`;const rer=()=>keepScroll(()=>renderHemma(v));bindInv(v,rer);hmBindShelves(v,rer);hmBindDoors(v,rer);{const da=v.querySelector('#hmDupAll');if(da)da.onclick=()=>hmDupChain(invTab,rer);}
  v.querySelectorAll('[data-hmc]').forEach(b=>b.onclick=()=>hmGroupSheet(b.dataset.hmc,invTab,rer));
  const q=v.querySelector('#hmQ'),R=v.querySelector('#hmRes'),M=v.querySelector('#hmMain');
  q.oninput=()=>{const t=q.value.trim().toLowerCase();M.hidden=!!t;if(!t){R.innerHTML='';return;}const m=home.inv.filter(x=>x.t.toLowerCase().includes(t)||(INV_CAT[x.cat]||'').toLowerCase().includes(t));
    const where=[...new Set(m.map(x=>x.loc))];R.innerHTML=m.length?`<div class="hm-ans">Ja, det finns${where.length===1?' i '+HM_LN[where[0]]:''}.${where.map(l=>hmAgo(l)?` <small>${HM_LN[l].charAt(0).toUpperCase()+HM_LN[l].slice(1)} kollad ${hmAgo(l)}.</small>`:'').join('')}</div><div class="card invlist hm-list">${m.map(hmRow).join('')}</div>`:`<div class="hm-ans">Hittar inget som heter "${esc(q.value.trim())}".${hmAgo('frys')?` <small>Frysen kollad ${hmAgo('frys')}.</small>`:''}</div>`;
    R.querySelectorAll('[data-invitem]').forEach(b=>b.onclick=()=>{const it=home.inv.find(x=>x.id===b.dataset.invitem);if(it)openInvItem(it,rer);});
    R.querySelectorAll('[data-iadj]').forEach(b=>b.onclick=e=>{e.stopPropagation();invAdjUI(b.dataset.iadj,+b.dataset.dir,()=>{const v0=q.value;rer();const q2=$('#hmQ');if(q2){q2.value=v0;q2.oninput();}});});};
  {const dn=canWrite?hmDupGroups(invTab).length:0;
    hdrMenu([{t:hmFridge?'Visa som varor':'Kylskåpsvy',fn:()=>{hmFridge=!hmFridge;try{localStorage.setItem('matsedel-hm-skap',hmFridge?'1':'0')}catch(e){}rer();}},...(canWrite?[dn?{t:`Slå ihop dubbletter (${dn})`,fn:()=>hmDupChain(invTab,rer)}:null,{t:'Lägg till från kvitto',fn:()=>openReceipt(rer)},L.length?{t:`Frågerunda i ${HM_LN[invTab]}`,fn:()=>hmRoundSheet(invTab,rer)}:null]:[])]);}
  {const sb=v.querySelector('#hmSrch'),qr=v.querySelector('#hmQr'),qi=v.querySelector('#hmQ'),shut=()=>{qr.hidden=true;qi.value='';qi.oninput();};
    if(sb)sb.onclick=()=>{if(!qr.hidden){shut();return;}const c=v.querySelector('.ie-card');if(c)c.remove();qr.hidden=false;qi.focus();};
    const dp=v.querySelector('#hmDump');if(dp)dp.onclick=()=>{const c=v.querySelector('.ie-card');if(c){c.remove();return;}if(!qr.hidden)shut();hmDumpSheet(invTab,rer);};}
  v.querySelectorAll('[data-hmvy]').forEach(b=>b.onclick=()=>{try{localStorage.setItem('matsedel-hm-vy',b.dataset.hmvy)}catch(e){}rer();});
  }
const INV_GRP=[['protein','Protein'],['gront','Grönt'],['mejeri','Mejeri'],['brod','Bröd & bakat'],['tillb','Tillbehör'],['farr','Rester & färdigmat'],['ovr','Övrigt']];
const INV_GDOT={protein:'kott',gront:'gron',mejeri:'mejeri',brod:'brod',tillb:'tillb',farr:'fardig',ovr:'ovr'};
const INV_PTAB={flask:'Kött',farss:'Kött',kott:'Kött',kyckling:'Kyckling',fisk:'Fisk'};
const INV_PROT_RX=/kött|korv|kyckl|chicken|fisk|lax|torsk|räk|skinka|bacon|nugget|tender|biff|färs|burgare|schnitzel|panerad|pytt|skav|filé|revben|kalkon|anka|lamm|renstek|älg|sill|tonfisk/i;
function invGrp(it){const c=it.cat;if(INV_PTAB[c])return ['protein',INV_PTAB[c]];if(c==='fardig')return INV_PROT_RX.test(it.t)?['protein','Färdigt']:['farr',''];if(c==='rest')return ['farr',''];if(c==='gron')return ['gront',''];if(c==='mejeri')return ['mejeri',''];if(c==='brod')return ['brod',''];if(c==='tillb')return ['tillb',''];return ['ovr',''];}
// Grupplistan: en låda per sort med rutor (ikon, namn, mängd). Tryck på en ruta öppnar ett blad med stepper
const HM_TI={kyckling:'<path d="M14 4c3-1 6 2 5 5-1 2-3 3-5 3l-6 6a2.5 2.5 0 1 1-3-3l-1-1a2.5 2.5 0 1 1 3-3l6-6z"/>',fisk:'<path d="M3 12c3-5 9-6 13-2l5-3v10l-5-3c-4 4-10 3-13-2z"/><circle cx="8" cy="11" r=".6"/>',kott:'<path d="M5 9c1-4 6-5 10-3 4 2 5 6 3 9-2 4-8 4-11 2-3-1-3-5-2-8z"/><circle cx="12" cy="12" r="2"/>',flask:'<path d="M4 15 15 4l5 5L9 20z"/><path d="M8 11l5 5"/>',gron:'<path d="M12 21c-5 0-8-4-8-9 4 0 8 1 8 9zM12 21c5 0 8-4 8-9-4 0-8 1-8 9z"/><path d="M12 21V9"/>',mejeri:'<path d="M3 17 21 8v9H3zM3 17l8-4 10-5"/>',brod:'<path d="M5 11a7 5 0 0 1 14 0v8H5z"/><path d="M9 11v3M13 11v3"/>',gen:'<path d="M5 8h14l-1 12H6zM8 8a4 4 0 0 1 8 0"/>'};
function hmTI(it){const k=HM_TI[it.cat]?it.cat:it.cat==='farss'?'kott':it.cat==='tillb'||it.cat==='fardig'||it.cat==='rest'?'gen':'gen';const c=INV_COL[it.cat]||INV_COL.ovr;return `<span class="hm-ti" style="background:${c[0]};color:${c[1]}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${HM_TI[k]}</svg></span>`;}
function hmTile(it){const c=INV_COL[it.cat]||INV_COL.ovr;const sub=[it.p?esc(it.p):'',invIsOld(it)?'<em class="soonb">använd snart</em>':invStale(it)?'kanske slut?':'',it.rs&&it.rs.length?'till '+it.rs.map(r=>DAYS3[(new Date(r.d+'T12:00').getDay()+6)%7].toLowerCase()).join(', '):''].filter(Boolean).join(' · ');
  return `<button type="button" class="hm-t${invStale(it)?' stale':''}" data-hmt="${it.id}">${hmTI(it)}<span class="hm-tn">${esc(invName(it.t))}</span><span class="hm-tq" style="background:${c[1]}">${esc(fmtQ0(it))}</span>${sub?`<small>${sub}</small>`:''}</button>`;}
function hmItemSheet(it,rer){const c=INV_COL[it.cat]||INV_COL.ovr;
  const bg=sheetModal(`<div class="hm-ih">${hmTI(it)}<div><b>${esc(invName(it.t))}</b><small>${esc(INV_CAT[it.cat]||'')} · ${esc(HM_LN[it.loc]||'')}</small></div></div><div class="hm-big">${canWrite?`<span class="ir-st"><button type="button" class="ir-sb" data-iadj="${it.id}" data-dir="-1" aria-label="Minska">−</button><span class="ir-q">${esc(fmtQ0(it))}</span><button type="button" class="ir-sb" data-iadj="${it.id}" data-dir="1" aria-label="Öka">+</button></span>`:`<span class="ir-q">${esc(fmtQ0(it))}</span>`}</div><div class="tagbtns">${canWrite?'<button type="button" class="btn" id="hiGone">Slut</button>':''}<button type="button" class="btn primary" id="hiMore">Mer</button></div>`,'Vara');
  bg.querySelectorAll('[data-iadj]').forEach(b=>b.onclick=e=>{e.stopPropagation();invAdjUI(it.id,+b.dataset.dir,rer);if(!home.inv.includes(it)){bg.remove();return;}const t=document.querySelector('[data-hmt="'+it.id+'"] .hm-tq');if(t)t.textContent=fmtQ0(it);});
  const g=bg.querySelector('#hiGone');if(g)g.onclick=()=>{const ix=home.inv.indexOf(it),q0=it.q;home.inv=home.inv.filter(x=>x!==it);saveHome('inv');bg.remove();rer();toastUndo(it.t+' är slut',()=>{it.q=q0;home.inv.splice(Math.min(ix,home.inv.length),0,it);saveHome('inv');rer();});};
  bg.querySelector('#hiMore').onclick=()=>{bg.remove();openInvItem(it,rer);};}
function hmGroupSheet(g,loc,rer){const T=INV_GRP.find(z=>z[0]===g)[1];let tab='',opn='';const bg=sheet(`<h2>${esc(T)}</h2><div class="hm-cs" id="hcB"></div>`,T);const B=bg.querySelector('#hcB');
  const draw=()=>{const all=home.inv.filter(x=>x.loc===loc&&invGrp(x)[0]===g);if(!all.length){bg._hmGone=true;bg.remove();return;}
    const tabs=g==='protein'?['Kött','Kyckling','Fisk','Färdigt'].filter(t=>all.some(x=>invGrp(x)[1]===t)):[];if(tab&&!tabs.includes(tab))tab='';
    const l=all.filter(x=>!tab||invGrp(x)[1]===tab).sort((a,b)=>invName(a.t).localeCompare(invName(b.t),'sv',{numeric:true}));
    const dn={};for(const it of all){const k=invName(it.t).toLowerCase()+'|'+(it.p||'');(dn[k]=dn[k]||[]).push(it);}const dups=Object.values(dn).filter(x=>x.length>1);
    B.innerHTML=`${tabs.length>1?`<div class="hm-tabs"><button type="button" class="chip${tab?'':' on'}" data-ht="">Alla</button>${tabs.map(t=>`<button type="button" class="chip${tab===t?' on':''}" data-ht="${t}">${t}</button>`).join('')}</div>`:''}${canWrite?dups.map(x=>`<button type="button" class="hm-dup" data-hmdup="${x.map(y=>y.id).join(',')}">${esc(invName(x[0].t))} finns ${x.length} gånger (${x.map(y=>esc(fmtQty(y))).join(' och ')}). <b>Slå ihop ›</b></button>`).join(''):''}${(g==='protein'&&!tab?['Kött','Kyckling','Fisk','Färdigt'].map(t=>[t,l.filter(x=>invGrp(x)[1]===t)]).filter(z=>z[1].length):[['',l]]).map(([t,L])=>`<div class="hm-box${t?' hm-b'+({Kött:'k',Kyckling:'c',Fisk:'f'}[t]||'x'):''}">${t?`<div class="hm-bh">${t}<span>${L.length} ${L.length===1?'sort':'sorter'}</span></div>`:''}<div class="hm-g">${L.map(hmTile).join('')}</div></div>`).join('')}`;
    const re2=()=>hmKeepSheet(bg,()=>{rer();draw();});
    B.querySelectorAll('[data-ht]').forEach(b=>b.onclick=()=>{tab=b.dataset.ht;draw();});
    B.querySelectorAll('[data-hmdup]').forEach((b,k)=>b.onclick=()=>hmMergeSheet(dups[k],re2));
    B.querySelectorAll('[data-hmt]').forEach(b=>b.onclick=()=>{const it=home.inv.find(x=>x.id===b.dataset.hmt);if(it)hmItemSheet(it,re2);});};
  draw();}
function hmDupGroups(loc){const dn={};for(const it of home.inv.filter(x=>x.loc===loc)){const k=invName(it.t).toLowerCase()+'|'+(it.p||'');(dn[k]=dn[k]||[]).push(it);}return Object.values(dn).filter(g=>g.length>1);}
function hmDupChain(loc,rer){if(!canWrite)return;const G=hmDupGroups(loc);if(!G.length)return;hmMergeSheet(G[0],()=>{rer();setTimeout(()=>hmDupChain(loc,rer),250);});}
function hmMergeSheet(G,rer){if(G.length<2)return;const uk=x=>!x.u||INV_PK.test(x.u)?'st':x.u;const sum=k=>Math.round(G.filter(x=>uk(x)===uk(k)).reduce((a,x)=>a+x.q,0)*100)/100;let keep=G.find(x=>uk(x)==='st')||G[0];const nm=invName(G[0].t);let q=sum(keep);
  const bg=sheet(`<h2>Slå ihop ${esc(nm)}</h2><div class="small muted" style="margin:-4px 2px 10px">Hur vill du räkna? Välj ett sätt och ställ in hur mycket som finns totalt.</div><div class="lk-chips" id="mgU"></div><div class="hr-st" style="margin:14px 0 16px"><button type="button" data-mq="-1" aria-label="Färre">−</button><b id="mgQ"></b><button type="button" data-mq="1" aria-label="Fler">+</button></div><button type="button" class="btn primary" id="mgOk" style="width:100%">Slå ihop</button>`,'Slå ihop');
  const draw=()=>{bg.querySelector('#mgU').innerHTML=G.filter((x,k)=>G.findIndex(y=>uk(y)===uk(x))===k).map(x=>`<button type="button" data-mu="${G.indexOf(x)}" class="${uk(x)===uk(keep)?'on':''}">I ${esc(uk(x))}</button>`).join('');bg.querySelector('#mgQ').textContent=fmtQty({...keep,q});
    bg.querySelectorAll('[data-mu]').forEach(b=>b.onclick=()=>{keep=G[+b.dataset.mu];q=sum(keep);draw();});};
  draw();bg.querySelectorAll('[data-mq]').forEach(b=>b.onclick=()=>{const d=+b.dataset.mq;const nq=invNextQ(keep,q,d);if(nq<=0)return;q=nq;draw();});
  bg.querySelector('#mgOk').onclick=()=>{const before=home.inv.slice();const k0=keep,oq=keep.q;keep.q=q;home.inv=home.inv.filter(x=>x===keep||!G.includes(x));saveHome('inv');bg.remove();rer();toastUndo(nm+' ihopslagen',()=>{home.inv=before;k0.q=oq;saveHome('inv');rer();});};}
function hmRoundSheet(loc,rer){const all=home.inv.filter(x=>x.loc===loc).sort((a,b)=>(a.d||'9').localeCompare(b.d||'9'));if(!all.length)return;const A=hmAsk();const lim=hmFresh();
  const done=all.filter(x=>A[x.id]&&A[x.id]>=lim);let L=all.filter(x=>!(A[x.id]&&A[x.id]>=lim));let base=done.length;if(!L.length){L=all;base=0;}let k=0;const gone=[];const tot=base+L.length;
  const bg=sheet(`<h2>Frågerunda</h2><div id="hrB"></div>`,'Frågerunda');const B=bg.querySelector('#hrB');{const r0=bg.remove;bg.remove=function(){const was=this.isConnected;r0.call(this);if(was)setTimeout(rer,0);};}
  const fin=()=>{hmSetChk(loc);saveHome('inv');bg.remove();rer();if(gone.length)toastUndo(`Klart. ${gone.length} ${gone.length===1?'sak':'saker'} slut`,()=>{for(const [it,ix] of gone.reverse())home.inv.splice(Math.min(ix,home.inv.length),0,it);saveHome('inv');rer();});else toast('Klart. '+HM_LN[loc].charAt(0).toUpperCase()+HM_LN[loc].slice(1)+' är kollad');};
  const draw=()=>{if(k>=L.length){B.innerHTML=`<div class="hr-done">Klart! Fanns det något mer?</div><input id="hrAdd" type="text" placeholder="Skriv en sak och tryck Enter" autocomplete="off" enterkeyhint="done" style="width:100%"><button type="button" class="btn primary" id="hrFin" style="width:100%;margin-top:10px">Klar</button>`;
      const a=B.querySelector('#hrAdd');a.onkeydown=e=>{if(e.key!=='Enter')return;e.preventDefault();const p=parseInv(a.value);if(p.t){invPut(p,loc);toast(p.t+' tillagd');a.value='';}};B.querySelector('#hrFin').onclick=fin;return;}
    const it=L[k];B.innerHTML=`<div class="hr-p">${base+k+1} av ${tot}${base&&!k?' · fortsätter där du slutade':''}</div><div class="hr-bar"><i style="width:${Math.round((base+k)/tot*100)}%"></i></div><div class="hr-q">Finns det kvar?</div><div class="hr-n">${esc(invName(it.t))}</div><div class="hr-s">${it.d?'inlagd '+esc(invShort(it)):''}</div><div class="hr-st"><button type="button" data-hq="-1" aria-label="Färre"${invNextQ(it,it.q,-1)>0?'':' disabled'}>−</button><b>${esc(fmtQty(it))}</b><button type="button" data-hq="1" aria-label="Fler">+</button></div>
      <div class="hr-b"><button type="button" class="btn primary" data-hr="yes">Ja, stämmer</button><button type="button" class="btn" data-hr="gone">Slut</button></div><div class="qesub"><button type="button" class="qelink" data-hr="skip">Vet inte, hoppa över</button><button type="button" class="qelink" data-hr="stop">Avsluta</button></div>`;
    B.querySelectorAll('[data-hq]').forEach(b=>b.onclick=()=>{const d=+b.dataset.hq;const nq=invNextQ(it,it.q,d);if(nq<=0)return;it.q=nq;saveHome('inv');draw();});
    B.querySelectorAll('[data-hr]').forEach(b=>b.onclick=()=>{const a=b.dataset.hr;if(a==='stop'){fin();return;}if(a!=='skip')hmMark(it.id);if(a==='gone'){const ix=home.inv.indexOf(it);if(ix>=0){home.inv.splice(ix,1);gone.push([it,ix]);}}if(a!=='skip')saveHome('inv');k++;draw();});};
  draw();}
function hmPopSheet(html,label){const a=document.querySelector(".hm-sh");if(a){const d=inlineWrap(html,a);ieScroll(d);return d;}return sheet(html,label);}
function hmDumpSheet(loc,rer){const nm=HM_LN[loc];
  const bg=hmPopSheet(`<h2>Lägg till i ${nm}</h2>${(()=>{const have=new Set(home.inv.filter(x=>x.loc===loc).map(x=>invName(x.t).toLowerCase()));const Q=(HD_QUICK[loc]||[]).filter(n=>!have.has(n.toLowerCase()));return Q.length?`<div class="hd-quick">${Q.map(n=>`<button type="button" data-hq="${esc(n)}">${esc(n)}</button>`).join('')}</div>`:'';})()}<textarea id="hdRaw" rows="5" placeholder="2 köttfärs&#10;lax, ngn soppa i påse&#10;glass" style="width:100%;box-sizing:border-box"></textarea><button type="button" class="btn primary" id="hdGo" style="width:100%;margin-top:10px">Lägg till</button>`,'Lägg till');
  {const ta=bg.querySelector('#hdRaw');ta.setAttribute('enterkeyhint','enter');
    bg.querySelectorAll('[data-hq]').forEach(b=>b.onclick=()=>{const n=b.dataset.hq;const L=ta.value.split('\n');const i=L.findIndex(x=>x.trim().toLowerCase()===n.toLowerCase());
      if(i>=0){L.splice(i,1);b.classList.remove('on');}else{if(L.length&&!L[L.length-1].trim())L.pop();L.push(n);b.classList.add('on');}
      ta.value=L.join('\n');});}
  bg.querySelector('#hdGo').onclick=()=>{const raw=bg.querySelector('#hdRaw').value;const P=raw.split(/\n|,|;/).map(x=>x.trim()).filter(Boolean).map(x=>{const p=parseInv(x);return {...p,cat:guessInvCat(p.t)};}).filter(p=>p.t);if(!P.length){toast('Skriv något först');return;}
    if(P.length===1){const before=home.inv.slice();invPut(P[0],loc);saveHome('inv');bg.remove();rer();toastUndo(P[0].t+' tillagd i '+nm,()=>{home.inv=before;saveHome('inv');rer();});return;}
    bg.remove();hmDumpPreview(loc,P,rer);};}
const HD_U=['','förp','påse','burk','låda','bit','port','kg','hg','g','l','dl','ml','flaska','limpa'];
function hmDumpPreview(loc,P,rer){const nm=HM_LN[loc];const had=home.inv.filter(x=>x.loc===loc).length;let mode='add';
  const bg=sheet(`<h2>Det här hittade jag</h2><div class="small muted" style="margin:-4px 2px 8px">Kolla vara, antal och enhet. Allt går att ändra.</div><div id="hdB"></div>${had?`<div class="fl" style="margin-top:12px">Det som redan ligger i ${nm} (${had} saker)</div><div class="hd-mode"><button type="button" data-hm="add" class="on">Behåll det</button><button type="button" data-hm="rep">Töm först</button></div><div class="small muted" id="hdMh" style="margin:6px 2px 0"></div>`:''}<button type="button" class="btn primary" id="hdOk" style="width:100%;margin-top:12px"></button>`,'Förhandsvisning');
  const B=bg.querySelector('#hdB');const opts=c=>Object.entries(INV_CAT).map(([k,n])=>`<option value="${k}"${k===c?' selected':''}>${esc(n)}</option>`).join('');
  const un=u=>{const l=HD_U.includes(u)?HD_U:[...HD_U,u];return l.map(x=>`<option value="${esc(x)}"${x===u?' selected':''}>${x||'st'}</option>`).join('');};
  const btn=()=>{const n=P.filter(p=>p.t).length;bg.querySelector('#hdOk').textContent='Lägg in '+n+(n===1?' sak':' saker')+' i '+nm;const h=bg.querySelector('#hdMh');if(h)h.textContent=mode==='rep'?`De ${had} som ligger där nu tas bort och ersätts av dessa ${n}.`:`De ${had} som ligger där nu ligger kvar. Finns samma vara redan läggs antalet ihop.`;};
  const draw=()=>{B.innerHTML=P.map((p,k)=>`<div class="hd-r2"><input class="hd-n" data-hn="${k}" value="${esc(p.t)}" aria-label="Vara" placeholder="Vara"><button type="button" class="lk-x" data-hx="${k}" aria-label="Ta bort">×</button><input class="hd-q" inputmode="decimal" data-hq="${k}" value="${esc(String(p.q).replace('.',','))}" aria-label="Antal"><select class="hd-u" data-hu="${k}" aria-label="Enhet">${un(p.u||'')}</select><input class="hd-p" data-hp="${k}" value="${esc(p.p||'')}" placeholder="à 300 g" aria-label="Storlek per förpackning"><select class="hd-c" data-hc="${k}" aria-label="Grupp">${opts(p.cat)}</select></div>`).join('')||'<p class="hint">Inget kvar att lägga in.</p>';
    B.querySelectorAll('[data-hq]').forEach(x=>x.oninput=()=>{const v=parseFloat(x.value.replace(',','.'));P[+x.dataset.hq].q=v>0?v:1;});
    B.querySelectorAll('[data-hu]').forEach(x=>x.onchange=()=>{P[+x.dataset.hu].u=x.value;});
    B.querySelectorAll('[data-hp]').forEach(x=>x.oninput=()=>{P[+x.dataset.hp].p=x.value.replace(/^\s*à\s*/i,'').trim().slice(0,14);});
    B.querySelectorAll('[data-hn]').forEach(x=>x.oninput=()=>{P[+x.dataset.hn].t=x.value.trim();btn();});
    B.querySelectorAll('[data-hc]').forEach(x=>x.onchange=()=>{P[+x.dataset.hc].cat=x.value;P[+x.dataset.hc].cs=true;});
    B.querySelectorAll('[data-hx]').forEach(b=>b.onclick=()=>{P.splice(+b.dataset.hx,1);draw();btn();});};
  draw();btn();
  bg.querySelectorAll('[data-hm]').forEach(b=>b.onclick=()=>{mode=b.dataset.hm;bg.querySelectorAll('[data-hm]').forEach(z=>z.classList.toggle('on',z===b));btn();});
  bg.querySelector('#hdOk').onclick=()=>{const before=home.inv.slice();if(mode==='rep')home.inv=home.inv.filter(x=>x.loc!==loc);
    for(const p of P.filter(p=>p.t)){invPut(p,loc);const it=home.inv.find(x=>x.loc===loc&&x.t.toLowerCase()===p.t.toLowerCase()&&(x.u||'')===(p.u||'')&&(x.p||'')===(p.p||''));if(it){it.cat=p.cat;if(p.cs)it.cs=true;}}
    hmSetChk(loc);saveHome('inv');bg.remove();hmCat=null;rer();setTimeout(()=>hmDupChain(loc,rer),350);toastUndo(P.length+(P.length===1?' sak':' saker')+' i '+nm,()=>{home.inv=before;saveHome('inv');rer();});};}
function invShort(it){const n=invAgeDays(it);if(n===null)return '';if(n<=0)return 'idag';if(n===1)return 'igår';const [,m,d]=it.d.split('-').map(Number);return `${d} ${MONS[m-1]}`;}
function openInvItem(it,rer){const where=k=>INV_LOC[k][1].toLowerCase()+(k==='skafferi'?'et':'en');
  const bg=sheet(`<input class="iname" id="iiT" value="${esc(it.t)}" aria-label="Namn"><p class="hint" style="margin:2px 0 14px">${esc(invAgeTxt(it)||'')}${invIsOld(it)?' · <b class="oldtxt">använd snart</b>':''}</p>
   <div class="istep"><button class="qb big" id="iiM" aria-label="Minska">−</button><span id="iiQ">${fmtQ0(it)}</span><button class="qb big" id="iiP" aria-label="Öka">+</button></div>
   <p class="ii-sum" id="iiS">${esc(fmtQty(it))}</p>
   ${/^(g|kg|hg|ml|dl|cl|l|liter)$/i.test(it.u||'')&&!it.p?`<div class="ii-fix" id="iiFix">Står som ${esc(fmtQ0(it))} totalt. Är det en förpackning? <button type="button" id="iiPkgs">Ja, 1 förp à ${esc(fmtQ0(it))}</button></div>`:''}
   <label class="fl" style="margin-top:10px">Storlek per förpackning<input id="iiPk" value="${esc(it.p||'')}" placeholder="t.ex. 300 g eller 1 kg" maxlength="14"></label>
   <div class="wrapchips ii-pk">${['200 g','250 g','300 g','400 g','500 g','1 kg'].map(s=>`<button type="button" class="chip${(it.p||'')===s?' on':''}" data-ipk="${s}">${s}</button>`).join('')}</div>
   <div class="fl" style="margin-top:14px">Flytta till</div><div class="imove">${Object.keys(INV_LOC).filter(k=>k!==it.loc).map(k=>`<button class="btn" data-imv="${k}">${INV_SVG[k]} ${INV_LOC[k][1]}</button>`).join('')}</div>
   <details class="dmore2" style="margin-top:12px"><summary>Enhet, grupp, lista</summary>
   <div class="fl" style="margin-top:8px">Enhet</div><div class="wrapchips" id="iiU">${['st','påse','förp','burk','kg','g','l'].map(u=>`<button type="button" class="chip${invUnitKey(it)===u?' on':''}" data-iu="${u}">${u}</button>`).join('')}</div>
   <div class="fl" style="margin-top:12px">Grupp</div><div class="icats">${Object.keys(INV_CAT).map(c=>`<button class="chip${it.cat===c?' on':''}" data-icat="${c}">${INV_CAT_IC[c]} ${c==='rest'?'Rester':INV_CAT[c]}</button>`).join('')}</div>
   <div style="margin-top:12px"><button class="btn" data-tolist>＋ Lägg på lista</button></div></details>
   <div class="tagbtns" style="margin-top:16px"><button class="btn danger" id="iiDel">Slut – ta bort</button></div>
   <button class="btn primary" data-close style="width:100%;justify-content:center;margin-top:10px">Klar</button>`,'Vara');
  const q=bg.querySelector('#iiQ');const upd=()=>{q.textContent=fmtQ0(it);const s=bg.querySelector('#iiS');if(s)s.textContent=fmtQty(it);};
  {const pkIn=bg.querySelector('#iiPk');const setPk=v=>{it.p=String(v).replace(/^\s*à\s*/i,'').trim().slice(0,14);pkIn.value=it.p;saveHome('inv');bg.querySelectorAll('[data-ipk]').forEach(z=>z.classList.toggle('on',z.dataset.ipk===it.p));const fx=bg.querySelector('#iiFix');if(fx&&it.p)fx.remove();upd();};
    bg.querySelectorAll('[data-ipk]').forEach(b=>b.onclick=()=>setPk(it.p===b.dataset.ipk?'':b.dataset.ipk));
    const pg=bg.querySelector('#iiPkgs');if(pg)pg.onclick=()=>{const p=String(it.q).replace('.',',')+' '+it.u.toLowerCase();it.q=1;it.u='';setPk(p);bg.querySelectorAll('[data-iu]').forEach(z=>z.classList.toggle('on',z.dataset.iu==='st'));};}
  bg.querySelectorAll('[data-iu]').forEach(b=>b.onclick=()=>{const u=b.dataset.iu;it.u=u==='st'?'':u;saveHome('inv');bg.querySelectorAll('[data-iu]').forEach(z=>z.classList.toggle('on',z===b));upd();});
  const tl=bg.querySelector('[data-tolist]');if(tl)tl.onclick=()=>{bg.remove();lkToList(it.t);};
  bg.querySelector('#iiM').onclick=()=>{const isR=it.cat==='rest',nm0=it.t,c0='';if(it.q-stepOf(it)<=0){bg.querySelector('#iiDel').click();if(isR)setTimeout(()=>offerPlanRest(nm0,c0),50);return;}it.q=Math.round((it.q-stepOf(it))*100)/100;saveHome('inv');upd();if(isR)offerPlanRest(nm0,c0);};
  bg.querySelector('#iiP').onclick=()=>{it.q=Math.round((it.q+stepOf(it))*100)/100;saveHome('inv');upd();};
  {const pk=bg.querySelector('#iiPk');pk.onchange=()=>{it.p=pk.value.replace(/^\s*à\s*/i,'').trim().slice(0,14);saveHome('inv');upd();};}
  const nm=bg.querySelector('#iiT');nm.onchange=()=>{const t=nm.value.trim();if(t&&t!==it.t){it.t=cap1(t);if(!it.cs)it.cat=guessInvCat(t);saveHome('inv');}};
  bg.querySelectorAll('[data-icat]').forEach(b=>b.onclick=()=>{it.cat=b.dataset.icat;it.cs=true;saveHome('inv');bg.querySelectorAll('[data-icat]').forEach(z=>z.classList.toggle('on',z===b));});
  bg.querySelectorAll('[data-imv]').forEach(x=>x.onclick=()=>{it.loc=x.dataset.imv;if(it.loc==='kyl')it.d=isoDay();saveHome('inv');bg.remove();toast(`${it.t} flyttad till ${where(it.loc)}`);rer();});
  bg.querySelector('#iiDel').onclick=()=>{home.inv=home.inv.filter(z=>z!==it);saveHome('inv');bg.remove();outOf(it);rer();};
  const obs=new MutationObserver(()=>{if(!bg.isConnected){obs.disconnect();nm.onchange();rer();}});obs.observe(document.body,{childList:true});}
function bindInv(v,rer){
  const ic=v.querySelector('#invcard');if(!ic)return;
  ic.addEventListener('toggle',()=>{invOpen=ic.open;try{localStorage.setItem('matsedel-inv-open',invOpen?'1':'0')}catch(e){}});
  ic.querySelectorAll('.invacc').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)invCatOpen.add(d.dataset.ic);else invCatOpen.delete(d.dataset.ic);}));
  ic.querySelectorAll('[data-invtab]').forEach(b=>b.onclick=()=>{invTab=b.dataset.invtab;try{localStorage.setItem('matsedel-inv-tab',invTab)}catch(e){}rer();});
  ic.querySelectorAll('[data-invitem]').forEach(b=>b.onclick=()=>{const it=home.inv.find(x=>x.id===b.dataset.invitem);if(it)openInvItem(it,rer);});
  ic.querySelectorAll('[data-iadj]').forEach(b=>b.onclick=e=>{e.stopPropagation();invAdjUI(b.dataset.iadj,+b.dataset.dir,rer);});
  ic.querySelectorAll('.invg').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)invClosed.delete(d.dataset.ig);else invClosed.add(d.dataset.ig);try{localStorage.setItem('matsedel-inv-cl',JSON.stringify([...invClosed]))}catch(e){}}));
  const rco=ic.querySelector('#rcOpen');if(rco)rco.onclick=()=>openReceipt(rer);
  const inp=ic.querySelector('#invIn');if(inp)inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();if(invAdd(inp.value)){rer();const n=$('#invIn');if(n)n.focus();}}};
}
function invMatchAll(name){if(!homeOn||!home.inv.length||!name)return [];if(!invIdx)invIdx=home.inv.map(it=>[it,invKeys(it)]);const s=name.toLowerCase();return invIdx.filter(([it,ks])=>ks.some(r=>r.test(s))).map(([it])=>it);}
const ASK_INV=false;
function askUseInv(names){if(!ASK_INV)return;const rows=[];const seen=new Set();for(const n of names){for(const it of invMatchAll(n).slice(0,6)){if(!seen.has(it.id)){seen.add(it.id);rows.push([it,n]);}}}
  if(!rows.length)return;
  const bg=sheet(`<h2>🏠 Finns hemma</h2><p class="hint" style="margin-top:0">Ska vi ta det ur inventeringen?</p>${rows.map(([it,n])=>`<div class="invask"><div><b>${esc(it.t)}</b><div class="small muted">${fmtQty(it)} i ${INV_LOC[it.loc][1].toLowerCase()}en · till ${esc(n)}</div></div><button class="btn small primary" data-use="${it.id}">Ta ${it.u==='g'?'100 g':it.u==='kg'||it.u==='l'?'0,5':'1'}</button><button class="btn small" data-useall="${it.id}">Allt</button></div>`).join('')}<div style="text-align:center;margin-top:12px"><button class="btn" data-close>Nej tack</button></div>`,'Finns hemma');
  const after=(b)=>{b.closest('.invask').remove();if(!bg.querySelector('.invask'))bg.remove();if(!editing&&route.view==='month')keepScroll(render);};
  bg.querySelectorAll('[data-use]').forEach(b=>b.onclick=()=>{invAdj(b.dataset.use,-1);after(b);});
  bg.querySelectorAll('[data-useall]').forEach(b=>b.onclick=()=>{const it=home.inv.find(x=>x.id===b.dataset.useall);if(it){home.inv=home.inv.filter(x=>x!==it);saveHome('inv');outOf(it);}after(b);});
}

// Snabbval vid påfyllning: tryck på det ni ofta har i stället för att skriva
const HD_QUICK={frys:['Köttfärs','Kyckling','Fiskpinnar','Lax','Korv','Pommes','Grönsaksblandning','Ärtor','Köttbullar','Pizza','Bröd','Bär'],
  kyl:['Mjölk','Ost','Smör','Ägg','Gräddfil','Yoghurt','Skinka','Bacon','Tomater','Gurka','Paprika','Sallad'],
  skafferi:['Pasta','Ris','Krossade tomater','Kokosmjölk','Bönor','Linser','Tortillas','Havregryn','Mjöl','Buljong','Potatis','Lök']};

// Mjuk koll: en rad överst i Hemma med det som kan ha gått åt. Fylls på en gång per dag och ligger kvar tills man svarat (sparas per enhet)
let hmAskOpen=false,hmAskPick='',hmAskQ='';
// “Vi använde något annat” sparas för familjen i home.tg som hu:rätt>gissad vara>vald vara
const hmAskNm=it=>invName(it.t).toLowerCase().replace(/>/g,' ');
function hmAskMem(n){const p='hu:'+famOf(n).key+'>',m=new Map();for(const z of home.tg||[])if(z.startsWith(p)){const [a,b]=z.slice(p.length).split('>');if(a&&b)m.set(a,b);}return m;}
function hmAskLearn(n,from,to){const p='hu:'+famOf(n).key+'>',a=hmAskNm(from),b=hmAskNm(to);
  home.tg=(home.tg||[]).filter(z=>!z.startsWith(p+b+'>')).map(z=>z.startsWith(p)&&z.endsWith('>'+a)?z.slice(0,z.length-a.length)+b:z).filter(z=>!z.startsWith(p+a+'>'));
  home.tg.push(p+a+'>'+b);saveHome('tg',true);}
function hmAskChips(){const a=hmAskGet(),cur=home.inv.find(x=>x.id===hmAskPick),taken=new Set(a.map(z=>z.id)),s=hmAskQ.trim().toLowerCase();
  const sc=x=>(x.loc==='skafferi'?4:0)+(cur&&invGrp(x)[0]===invGrp(cur)[0]?0:2);
  const L=home.inv.filter(x=>!taken.has(x.id)&&(!s||invName(x.t).toLowerCase().includes(s))).sort((p,q)=>sc(p)-sc(q)).slice(0,s?12:6);
  return L.length?L.map(x=>`<button type="button" data-hkause="${esc(x.id)}">${esc(invName(x.t))}</button>`).join(''):`<small>${s?'Inget sådant i Hemma.':'Inget annat i Hemma.'}</small>`;}
function hmAskGet(){try{return JSON.parse(localStorage.getItem('matsedel-hm-ask'))||[];}catch(e){return [];}}
function hmAskSet(L){try{localStorage.setItem('matsedel-hm-ask',JSON.stringify(L));}catch(e){}}
function hmAskRows(){
  if(!homeOn||!canWrite||!home.inv.length)return [];
  const P=n=>String(n).padStart(2,'0'),iso=d=>d.getFullYear()+'-'+P(d.getMonth()+1)+'-'+P(d.getDate());
  const ts=iso(today);let last='';try{last=localStorage.getItem('matsedel-hm-chk')||'';}catch(e){}
  if(last!==ts&&allWeeks().length){
    try{localStorage.setItem('matsedel-hm-chk',ts);}catch(e){}
    const wk=new Date(today);wk.setDate(wk.getDate()-7);const from=last&&last>iso(wk)?last:iso(wk);
    const L=hmAskGet().filter(a=>home.inv.some(x=>x.id===a.id)),seen=new Set(L.map(a=>a.id));
    for(const k of [-1,0]){const iw=isoWeek(addDays(today,7*k));const W=getWeek(iw.y,iw.w);if(!W)continue;const mon=isoMonday(iw.y,iw.w);
      for(const x of W.m){const n=String(x[2]||'');if(x[1]!=='m'||!n.trim())continue;const ds=addDays(mon,x[0]).toISOString().slice(0,10);if(ds<from||ds>=ts)continue;
        const mem=hmAskMem(n),used=new Set(mem.values()),add=(it,m)=>{if(it&&!seen.has(it.id)){seen.add(it.id);L.push(m?{id:it.id,n,m:1}:{id:it.id,n});}};
        for(const b of used)add(home.inv.find(z=>hmAskNm(z)===b),1);
        for(const it of invMatchAll(n).filter(z=>z.loc!=='skafferi'&&!mem.has(hmAskNm(z))&&!used.has(hmAskNm(z))).slice(0,3))add(it);}}
    hmAskSet(L);}
  return hmAskGet().map(a=>({it:home.inv.find(x=>x.id===a.id),n:a.n,m:a.m})).filter(r=>r.it);}
function hmAskHTML(){const R=hmAskRows();if(!R.length)return '';
  return `<div class="wn hka${hmAskOpen?' open':''}"><div class="wn-h"><button type="button" class="wn-q" data-hkatog aria-expanded="${hmAskOpen}"><span class="wn-l"><b>${R.length===1?esc(invName(R[0].it.t)):R.length+' varor'}</b> kan vara slut</span><span class="wn-c" aria-hidden="true">▾</span></button><button type="button" class="wn-x" data-hkaall aria-label="Inte nu">×</button></div><div class="wn-b"><div class="wn-in">${R.map(({it,n,m})=>{const id=esc(it.id),q=fmtQ0(it);return `<div class="hka-w"><div class="wn-r"><span class="wn-t"><b>${esc(invName(it.t))}</b><i>${esc((q?q+' · ':'')+'till '+n)}</i>${m?'<em>Ni brukar ta den här</em>':''}</span>${it.q>1&&!hmWt(it)?`<button type="button" class="hka-m" data-hkadec="${id}" aria-label="En mindre">−1</button>`:''}<button type="button" class="wn-p" data-hkaout="${id}">Slut</button><button type="button" class="wn-x" data-hkakeep="${id}" aria-label="Finns kvar">×</button></div>${hmAskPick===it.id?`<div class="hka-pick"><p>Vad använde ni till ${esc(n)}?</p><input type="text" class="hka-s" placeholder="Sök i Hemma" autocomplete="off" enterkeyhint="search" value="${esc(hmAskQ)}"><div class="hka-cs">${hmAskChips()}</div><button type="button" class="hka-no" data-hkanone>Något vi inte har inlagt</button><button type="button" class="hka-no q" data-hkacancel>Avbryt</button></div>`:`<button type="button" class="hka-an" data-hkaan="${id}">Vi använde något annat</button>`}</div>`;}).join('')}<div class="hka-hint">Gör inget med det som finns kvar.</div></div></div></div>`;}
document.addEventListener('click',e=>{
  const c=e.target.closest&&e.target.closest('.hka');if(!c)return;let b;
  if(b=e.target.closest('[data-hkatog]')){hmAskOpen=c.classList.toggle('open');b.setAttribute('aria-expanded',hmAskOpen);return;}
  const swap=()=>{const h=hmAskHTML();if(h)keepScroll(()=>{c.outerHTML=h;});};
  if(b=e.target.closest('[data-hkaan]')){hmAskPick=b.dataset.hkaan;hmAskQ='';swap();return;}
  if(e.target.closest('[data-hkacancel]')){hmAskPick='';swap();return;}
  const re=()=>{invIdx=null;keepScroll(()=>render0());},L0=hmAskGet();
  const undo=(msg,fn)=>{re();toastUndo(msg,()=>{if(fn)fn();hmAskSet(L0);re();});};
  const drop=id=>hmAskSet(L0.filter(a=>a.id!==id));
  if(e.target.closest('[data-hkanone]')){const id=hmAskPick;hmAskPick='';drop(id);undo('Okej, inget dras av');return;}
  if(b=e.target.closest('[data-hkause]')){const old=home.inv.find(x=>x.id===hmAskPick),it=home.inv.find(x=>x.id===b.dataset.hkause),a=L0.find(z=>z.id===hmAskPick);if(!old||!it||!a)return;
    const tg0=(home.tg||[]).slice();hmAskPick='';hmAskSet(L0.map(z=>z===a?{id:it.id,n:a.n}:z));hmAskLearn(a.n,old,it);
    undo('Jag kommer ihåg: '+invName(it.t)+' till '+a.n,()=>{home.tg=tg0;saveHome('tg',true);});return;}
  if(e.target.closest('[data-hkaall]')){hmAskSet([]);hmAskOpen=false;undo('Okej, inget ändrat');return;}
  if(b=e.target.closest('[data-hkakeep]')){const it=home.inv.find(x=>x.id===b.dataset.hkakeep);drop(b.dataset.hkakeep);undo((it?invName(it.t):'Varan')+' finns kvar');return;}
  if(b=e.target.closest('[data-hkaout]')){const it=home.inv.find(x=>x.id===b.dataset.hkaout);if(!it)return;const i=home.inv.indexOf(it);
    home.inv.splice(i,1);saveHome('inv');drop(it.id);
    undo(invName(it.t)+' borttagen ur Hemma',()=>{if(!home.inv.some(x=>x.id===it.id)){home.inv.splice(Math.min(i,home.inv.length),0,it);saveHome('inv');}});return;}
  if(b=e.target.closest('[data-hkadec]')){const id=b.dataset.hkadec,it=home.inv.find(x=>x.id===id);if(!it||it.q<=1)return;const q0=it.q;
    invAdj(id,-1);undo(invName(it.t)+': '+fmtQ0(it)+' kvar',()=>{const x=home.inv.find(z=>z.id===id);if(x){x.q=q0;saveHome('inv');}});}
});
document.addEventListener('input',e=>{if(!e.target.matches||!e.target.matches('.hka-s'))return;hmAskQ=e.target.value;e.target.parentElement.querySelector('.hka-cs').innerHTML=hmAskChips();});
// Varor som legat orörda länge visas dämpade
function invStale(it){const n=invAgeDays(it);return n!==null&&n>=120&&!invIsOld(it);}

// Välj rätt utifrån vad som finns hemma (används från dagkortet)
function hmPickSheet(onPick){
  const nw=invNewIdeas([]).map(n=>({t:n.t,c:n.c||guessCat(n.t),sub:'Nytt · med '+invName(n.it.t).toLowerCase()}));
  const L=invCookIdeas().map(o=>({t:o.g.t,c:o.g.c||guessCat(o.g.t),sub:'Använder '+invName(o.it.t)})).concat(nw);
  const bg=sheet(`<h2>🏠 Hemma</h2>${edHomeOverview()}${L.length?`<div class="pk-grid">${L.map((x,i)=>`<button type="button" class="pk-i" data-pk="${i}">${dartHTML(x.t,x.c,'pk-art')}<span>${esc(x.t)}</span></button>`).join('')}</div>`:''}<div class="tagbtns"><button class="btn" data-close>Stäng</button></div>`,'Hemma');
  bg.querySelectorAll('[data-pk]').forEach(b=>b.onclick=()=>{const x=L[+b.dataset.pk];if(!x)return;bg.remove();onPick(x.t,x.c);});
  bg.querySelectorAll('[data-hmfill]').forEach(b=>b.onclick=()=>{bg.remove();hmDumpSheet(invTab,()=>hmPickSheet(onPick));});}

// Behåll scrollläget när varor justeras i ett öppet ark (inbäddat i vyn eller som fönster)
function hmKeepSheet(bg,fn){
  const sy=window.scrollY,par=bg.parentNode,inl=!!par&&!bg.classList.contains('sheetbg');
  const sc=bg.classList.contains('sheetbg')?bg.firstElementChild:null,st=sc?sc.scrollTop:0;
  const pv=bg.previousElementSibling,ca=inl&&pv&&pv.matches('.hm-gcirc,.hm-gcs');
  if(inl)par.removeChild(bg);
  fn();
  if(inl&&!bg._hmGone){const an=ca&&document.querySelector('.hm-gcirc,.hm-gcs');if(an)an.after(bg);else par.appendChild(bg);}
  const back=()=>{window.scrollTo(0,sy);if(sc)sc.scrollTop=st;};back();requestAnimationFrame(back);}
