/* Matsedel: snabbredigering */
function festIso(t){const row=t.closest('.wc-row,.m4r,.tdaybox');if(!row)return '';const sw=row.dataset.swap;const el=row.querySelector('[data-qe],[data-pday]');let y=0,w=0,d=+sw;
  if(el){const a=(el.dataset.qe||el.dataset.pday).split('-').map(Number);y=a[0];w=a[1];d=a[2];}else{const g=row.querySelector('[data-go^="v-"]');if(g){const a=g.dataset.go.slice(2).split('-').map(Number);y=a[0];w=a[1];}}
  if(!y||isNaN(d))return '';return addDays(isoMonday(y,w),d).toISOString().slice(0,10);}
const HOL_AUTO=[[/första advent/i,'🎄','1:a advent'],[/andra advent/i,'🎄','2:a advent'],[/tredje advent/i,'🎄','3:e advent'],[/fjärde advent/i,'🎄','4:e advent'],[/lucia/i,'🎄','Lucia'],[/julafton/i,'🎄','Julafton'],[/juldagen/i,'🎄','Juldagen'],[/annandag jul/i,'🎄','Annandag jul'],[/skärtorsdag/i,'🐣','Skärtorsdag'],[/långfredag/i,'🐣','Långfredag'],[/påskafton/i,'🐣','Påskafton'],[/påskdagen/i,'🐣','Påskdagen'],[/annandag påsk/i,'🐣','Annandag påsk']];
function holMergeDupes(){let n=0;const cnt=h=>h.meals.reduce((a,m)=>a+m.groups.reduce((b,g)=>b+g.items.length,0),0)+(h.prep||[]).length+(h.shop||[]).length;
  for(const c of holCatList()){if(c.L[0].bd)continue;const by=new Map();for(const h of c.L){const y=Number(h.y);(by.get(y)||by.set(y,[]).get(y)).push(h);}
    for(const L of by.values()){if(L.length<2)continue;L.sort((a,b)=>cnt(b)-cnt(a));const T=L[0];
      for(const D of L.slice(1)){for(const dm of D.meals||[]){const tm=T.meals.find(t=>(dm.d&&t.d===dm.d)||String(t.t).toLowerCase()===String(dm.t).toLowerCase());if(!tm){T.meals.push(dm);continue;}
          for(const dg of dm.groups||[]){const tg=tm.groups.find(g=>g.k===dg.k)||tm.groups[0];for(const it of dg.items||[])if(!tm.groups.some(g=>g.items.some(i=>famOf(i.t).key===famOf(it.t).key)))tg.items.push(it);}
          if(dm.plan&&dm.plan.length)tm.plan=[...(tm.plan||[]),...dm.plan.filter(x=>!(tm.plan||[]).some(y=>y.id===x.id))];}
        for(const k of ['prep','shop','gifts']){if(D[k]&&D[k].length){T[k]=T[k]||[];for(const x of D[k])if(!T[k].some(y=>y.id===x.id))T[k].push(x);}}
        if(D.ph&&D.ph.length)T.ph=[...new Set([...(T.ph||[]),...D.ph])].slice(0,40);
        if(D.mine)T.mine=true;T.meals.sort((p,q)=>String(p.d||'~').localeCompare(String(q.d||'~')));
        const k=home.hol.indexOf(D);if(k>=0)home.hol.splice(k,1);if(route&&route.view==='hogtid'&&route.id===D.id)route.id=T.id;n++;}}}
  return n;}
let holSyncRef=null,holSyncT=0,holMergeDone=false;
function holAutoSync(){clearTimeout(holSyncT);holSyncT=setTimeout(holAutoSyncRun,1200);}
function holAutoSyncRun(){if(!canWrite||!home.hol||!home.hol.length||!allWeeks().length)return;const am0=allMeals();if(holSyncRef===am0)return;holSyncRef=am0;let n=0;
  try{if(!holMergeDone){holMergeDone=true;const dm=holMergeDupes();if(dm){holSave(true);cache=null;rkVer++;}}{const H=home.hol.find(x=>x.id==='46d6d1a0f07b');if(H){const miss=['mxd57glczqf3','mxd57gxv7e5c'].filter(i=>!(H.ph||[]).includes(i));if(miss.length){H.ph=[...(H.ph||[]),...miss];holSave(true);}}}const by=new Map();
    for(const x of [/* matsedelns rätter läggs inte i högtidens meny */]){if(x.hol||(x.s!=='m'&&x.s!=='e'))continue;const iso=fbDate(x);const H0=holidays(+iso.slice(0,4))[iso.slice(5)];if(!H0)continue;const a=HOL_AUTO.find(z=>z[0].test(H0[1]));if(!a)continue;let e=by.get(iso);if(!e)by.set(iso,e={iso,a,L:[]});e.L.push(x);}
    for(const e of by.values()){const c=holCatList().find(c=>c.L[0].ic===e.a[1]&&!c.L[0].bd);if(!c)continue;const yy=+e.iso.slice(0,4);let H=c.L.find(x=>x.meals.some(m=>m.d===e.iso))||c.L.find(x=>Number(x.y)===yy);
      if(!H){H=holMakeYear(c.L,yy);H.mine=true;}
      let m=H.meals.find(z=>z.d===e.iso);let ch=false;if(!m){m={id:uid(),t:e.a[2],d:e.iso,groups:holMkGroups(e.a[2],H.ic)};H.meals.push(m);H.meals.sort((p,q)=>String(p.d||'~').localeCompare(String(q.d||'~')));ch=true;}
      const has=new Set();for(const g of m.groups)for(const i of g.items)has.add(famOf(i.t).key);
      const g0=m.groups.find(g=>g.k==='m')||m.groups.find(g=>g.k!=='g'&&g.k!=='a')||m.groups[0];
      if(g0)for(const x of e.L){const md=medText([0,0,'','','','',x.tb,x.sa,x.gr]),ft=(String(x.t).trim()+(md?' '+md:'')).slice(0,100),k=famOf(x.t).key,sk=e.iso+'|'+x.s;if((H.skip||[]).includes(sk))continue;const old=m.groups.flatMap(g=>g.items).find(i=>i.src===sk);if(old){if(old.t!==ft){old.t=ft;has.add(k);ch=true;}continue;}if(has.has(k))continue;has.add(k);g0.items.push({id:uid(),t:ft,st:0,done:false,who:'',link:'',src:sk});ch=true;}
      if(ch)n++;}
    if(n){holLast=JSON.stringify(home.hol);saveHome('hol');holSyncRef=null;if(route&&/^hogtid/.test(route.view||'')&&!document.querySelector('.sheetbg,.ie-card,input:focus,textarea:focus,.hl-ypop:not([hidden]),.ra2-menu:not([hidden])'))keepScroll(()=>render0());if(n>1)toast('Lade in '+n+' högtidsmiddagar i Högtider');}}catch(e){}}
function holGoDay(L,iso,txt){if(!iso){holOpenCat(L);return;}const yy=+iso.slice(0,4);let H=L.find(x=>x.meals.some(m=>m.d===iso))||L.find(x=>x.y===yy);
  if(!H&&canWrite){H=holMakeYear(L,yy);H.mine=true;holSave();}if(!H){holOpenCat(L);return;}
  const nm=String(txt||'').replace(/^\S+\s/,'').toLowerCase().trim();let m=H.meals.find(z=>z.d===iso)||H.meals.find(z=>nm&&z.t.toLowerCase().replace(/[^a-zåäö]/g,'')===nm.replace(/[^a-zåäö]/g,''));
  if(!m&&canWrite&&iso){let nn=String(txt||'').replace(/^\S+\s/,'').trim();if(/advent/i.test(nn)){const k=/första|1/i.test(nn)?'1:a':/andra|2/i.test(nn)?'2:a':/tredje|3/i.test(nn)?'3:e':'4:e';nn=k+' advent';}
    if(nn&&!H.meals.some(z=>z.t.toLowerCase()===nn.toLowerCase())){m={id:uid(),t:nn.charAt(0).toUpperCase()+nn.slice(1),d:iso,groups:holMkGroups(nn,H.ic)};{const g0=m.groups.find(g=>g.k==='m')||m.groups.find(g=>g.k!=='g'&&g.k!=='a')||m.groups[0];const seen=new Set();if(g0)for(const x of [/* matsedelns rätter läggs inte i högtidens meny */]){if(x.hol||(x.s!=='m'&&x.s!=='e')||fbDate(x)!==iso)continue;const k=famOf(x.t).key;if(seen.has(k))continue;seen.add(k);g0.items.push({id:uid(),t:x.t,st:0,done:false,who:'',link:''});}}H.meals.push(m);H.meals.sort((p,q)=>String(p.d||'~').localeCompare(String(q.d||'~')));holSave();}
    else if(nn)m=H.meals.find(z=>z.t.toLowerCase()===nn.toLowerCase())||null;}
  holOccH=H.id;holOcc=m?m.id:'';holOccName=m?m.t.toLowerCase():'';holDet=true;holMoveMode=false;holMemEdit=false;holFold.clear();holTab='food';go('hogtid-'+H.id);}
function bindQE(v){if(!canWrite)return;v.querySelectorAll('[data-qe]').forEach(el=>el.onclick=e=>{if(e.target.closest('a'))return;e.stopPropagation();e.preventDefault();const [y,w,d]=el.dataset.qe.split('-').map(Number);quickEdit(el,y,w,d);});}
function quickEdit(el,y,w,d){
  if(qeBusy||document.querySelector('.qesheet'))return;
  const W=getWeek(y,w)||{m:[],n:{}};const mains=W.m.filter(x=>x[0]===d&&x[1]==='m');const dt=addDays(isoMonday(y,w),d);
  const val=mains.map(x=>{const m=medText(x);return x[2]+(m?' '+m:'');}).join(' / ');const exOld=W.m.filter(x=>x[0]===d&&x[1]==='e').map(x=>x[2]);const luRows=W.m.filter(x=>x[0]===d&&x[1]==='l');const luOld=luRows.map(x=>x[2]).join(' / ');
  const bg=sheet(`<div class="qehead"><div class="qeh-t"><b>${DAYN[d]} ${dt.getUTCDate()} ${MONS[dt.getUTCMonth()]}</b><span class="muted small">vecka ${w}</span></div><button type="button" class="btn small" id="qeWeek">Hela veckan ›</button></div><textarea class="qe" rows="3" placeholder="Vad blir det? T.ex. fläskstek med potatis, broccoli och gravy" aria-label="Middag ${DAYN[d].toLowerCase()}" enterkeyhint="done">${esc(val)}</textarea><div class="qeac"></div><div class="qetools"><button type="button" class="btn small" id="qeKb">📖 Kokboken</button><button type="button" class="btn small" id="qeSugBtn">💡 Idéer</button><button type="button" class="btn small" id="qeRoll">✨ Slumpa</button>${mains[0]?`<button type="button" class="btn small" id="qeRec">📖 ${recOf(famOf(mains[0][2]).key)?'Recept':'Rätten'}</button>`:''}<button type="button" class="btn small" id="qeUndo" hidden aria-label="Ångra" title="Ångra">↶</button></div><button type="button" class="qelink" id="qeQuiz" style="margin:0 0 6px">✨ Vet ni inte vad ni är sugna på?</button><div class="sugline qeline" id="qeLine" hidden></div><div id="qeSug" hidden></div><details class="qemore"${luOld?' open':''} id="qeLu0"><summary>＋ Lunch</summary><input id="qeLu" placeholder="t.ex. mackor, soppa från igår" value="${esc(luOld)}" autocomplete="off"></details><details class="qemore"${exOld.length?' open':''} id="qeEx"><summary>＋ Extra rätt idag</summary><input id="qeEt" placeholder="t.ex. sausage rolls, köttbullar, cheeselog" value="${esc(exOld.join(', '))}" autocomplete="off"></details><details class="qemore"${mains[0]&&(mains[0][9]||mains[0][10])?' open':''}><summary>🔗 Länk och anteckning</summary><div class="qelrow"><input id="qeL" type="url" inputmode="url" placeholder="Länk till receptet, https://…" value="${esc(mains[0]&&mains[0][9]||'')}"><a id="qeLo" class="btn small" target="_blank" rel="noopener" hidden>Öppna ›</a><button type="button" id="qeLx" class="btn small" aria-label="Ta bort länken" hidden>✕</button></div><input id="qeN" placeholder="Anteckning, t.ex. dubbel sats sås" value="${esc(mains[0]&&mains[0][10]||'')}"></details><div class="qebtns2"><button class="btn primary" id="qeOk">Spara</button><div class="qesub"><button type="button" class="qelink" id="qeDet">Planera i detalj ›</button><button type="button" class="qelink" data-close>Avbryt</button></div></div>`,'Skriv middag');
  bg.querySelector('.sheet').classList.add('qesheet');
  const inp=bg.querySelector('textarea');setTimeout(()=>{inp.focus();inp.setSelectionRange(inp.value.length,inp.value.length);},60);
  const hints={};for(const x of mains){for(const t of x[6]||[])hints[t.toLowerCase()]='tb';for(const t of x[7]||[])hints[t.toLowerCase()]='sa';for(const t of x[8]||[])hints[t.toLowerCase()]='gr';}
  const ac=bg.querySelector('.qeac');let soonId=null,soonName='';
  const undo=[];const ub=bg.querySelector('#qeUndo'),ql=bg.querySelector('#qeLine');
  const lnk=()=>bg.querySelector('#qeL');const setVal=v=>{if(inp.value!==v){undo.push({v:inp.value,l:lnk()?lnk().value:''});if(undo.length>20)undo.shift();}inp.value=v;ub.hidden=!undo.length;};
  ub.onclick=()=>{if(!undo.length)return;const u=undo.pop();inp.value=u.v;if(lnk()){lnk().value=u.l;if(bg._syncL)bg._syncL();}ub.hidden=!undo.length;ql.hidden=true;soonId=null;inp.focus();};
  inp.oninput=()=>{const q=inp.value.trim().toLowerCase();{const as=/\//.test(q)?null:accSeg(inp.value);if(as){ac.innerHTML=accSugHTML(as);ac.querySelectorAll('[data-acc]').forEach(b=>{b.onmousedown=e=>e.preventDefault();b.onclick=()=>{const rc=recPool().find(z=>z.k===b.dataset.acc);if(!rc)return;setVal(as.head+rc.t.charAt(0).toLowerCase()+rc.t.slice(1));ac.innerHTML='';inp.focus();};});return;}}
    if(q.length<2||/ med |\//.test(q)){ac.innerHTML='';return;}
    const l=dishNames().filter(x=>x.t.toLowerCase().includes(q)&&x.t.toLowerCase()!==q).sort((a,b)=>(b.t.toLowerCase().startsWith(q)-a.t.toLowerCase().startsWith(q))||b.n-a.n).slice(0,5);
    const lq=new Set(l.map(x=>x.t.toLowerCase()));const rl=recPool().filter(rc=>rc.t&&recHas(rc)&&rc.t.toLowerCase().includes(q)&&rc.t.toLowerCase()!==q&&!lq.has(rc.t.toLowerCase())).sort((a,b)=>(b.t.toLowerCase().startsWith(q)-a.t.toLowerCase().startsWith(q))||String(a.t).localeCompare(String(b.t),'sv')).slice(0,3);
    ac.innerHTML=rl.map(rc=>`<button class="acrow" data-actr="${esc(rc.k)}"><i class="ml-l" style="margin:0 6px 0 0;opacity:.7"></i>${esc(rc.t)} <span class="muted small">recept</span></button>`).join('')+l.map(x=>`<button class="acrow" data-act="${esc(x.t)}">${esc(x.t)}${hasRecIc(x.t)}</button>`).join('');
    ac.querySelectorAll('[data-actr]').forEach(b=>{b.onmousedown=e=>e.preventDefault();b.onclick=()=>{const rc=recPool().find(z=>z.k===b.dataset.actr);if(!rc)return;const t2=rc.t.trim();const k0=famOf0(t2).key;if(k0&&k0!==rc.k&&!rc.x){home.tg=(home.tg||[]).filter(z=>!z.startsWith('al:'+k0+'>'));home.tg.push('al:'+k0+'>'+rc.k);saveHome('tg');mGroups.c=null;rkVer++;}setVal(t2);ac.innerHTML='';inp.focus();};});
    ac.querySelectorAll('[data-act]').forEach(b=>{b.onmousedown=e=>e.preventDefault();b.onclick=()=>{setVal(b.dataset.act);ac.innerHTML='';inp.focus();};});};
  const commit=async()=>{
    const t=inp.value.trim();let ql=bg.querySelector('#qeL').value.trim();if(ql&&!/^https?:\/\//i.test(ql))ql='https://'+ql;ql=okLink(ql);const qn=bg.querySelector('#qeN').value.trim().slice(0,300);
    const exNew=[...new Set(String(bg.querySelector('#qeEt').value||'').split(/[,\n;]+/).map(z=>cap1(z.trim()).slice(0,60)).filter(Boolean))].slice(0,12);
    const luT=String(bg.querySelector('#qeLu').value||'').trim();
    if(t===val&&ql===((mains[0]&&mains[0][9])||'')&&qn===((mains[0]&&mains[0][10])||'')&&exNew.join('|')===exOld.join('|')&&luT===luOld){bg.remove();return;}
    const others=W.m.filter(x=>!(x[0]===d&&(x[1]==='m'||x[1]==='e'||x[1]==='l'))).map(a=>[...a]);
    const luNew=luT===luOld?luRows.map(a=>[...a]):luT.split(/\s*\/\s*/).filter(Boolean).slice(0,4).map(z=>{const t2=cap1(z.slice(0,80));const o=luRows.find(r=>r[2].toLowerCase()===t2.toLowerCase());return o?[...o]:[d,'l',t2,'','','',[],[],[]];});
    const newM=t?t.split(/\s*\/\s*/).filter(Boolean).map(s=>{const p=parseDish(s,hints)||{t:cap1(s),tb:[],sa:[],gr:[]};const old=mains.find(x=>x[2].toLowerCase()===p.t.toLowerCase());
      const oldF=mains.find(x=>x[11]&&famOf(x[2]).key===famOf(p.t).key);
      return [d,'m',p.t,old?old[3]:catFor(p.t),old?old[4]:'',old?old[5]:'',p.tb,p.sa,p.gr,old?old[9]||'':'',old?old[10]||'':'',oldF?oldF[11]:null];}):[];
    const giveBack=mains.filter(x=>x[11]&&!newM.some(n=>n[11]===x[11]));
    for(const n of newM)if(mains.some(o=>o[12]&&o[2].toLowerCase()===n[2].toLowerCase()))n[12]=1;
    if(newM[0]){newM[0][9]=ql;newM[0][10]=qn;}
    const m=sortM([...others,...newM,...luNew,...exNew.map(z=>[d,'e',z,'','','',[],[],[]])]);const origM=W.m.map(a=>[...a]);
    qeBusy=true;bg.querySelector('#qeOk').disabled=true;
    try{await writeWeek(y,w,m,{...(W.n||{})});if(soonId&&t.toLowerCase().includes(soonName)){soonPlanned(new Set([soonId]));}bg.remove();
      if(giveBack.length){for(const x of giveBack)invPut({t:x[11].t,q:1,u:x[11].u||''},x[11].loc);saveHome('inv');}
      toastUndo((t?'Sparat':'Borttaget')+(giveBack.length?` · lade tillbaka ${joinSv(giveBack.map(x=>x[11].t.toLowerCase()))}`:''),async()=>{await writeWeek(y,w,origM,{...(W.n||{})});if(!editing)keepScroll(render);});
      const fresh=newM.filter(x=>!mains.some(o=>o[2].toLowerCase()===x[2].toLowerCase())).map(x=>x[2]);if(fresh.length)setTimeout(()=>askUseInv(fresh),300);}
    catch(e){toast(errMsg(e),4000);bg.querySelector('#qeOk').disabled=false;if(e&&e.code==='invalid_argument')canWrite=false;}
    finally{qeBusy=false;if(!editing)keepScroll(render);}};
  inp.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();commit();}};
  {const le=bg.querySelector('#qeL'),lo=bg.querySelector('#qeLo');const lx=bg.querySelector('#qeLx');const syncL=()=>{const v=le.value.trim();const u=okLink(/^https?:\/\//i.test(v)?v:v?'https://'+v:'');lo.hidden=!u;lx.hidden=!v;if(u)lo.href=u;};lx.onclick=()=>{le.value='';syncL();};le.addEventListener('input',syncL);bg._syncL=syncL;syncL();}
  bg.querySelector('#qeOk').onclick=commit;
  bg.querySelector('#qeKb').onclick=()=>kbPickSheet(rc=>{setVal(kbName(rc));soonId=null;ac.innerHTML='';const le=lnk();if(le&&rc.link){le.value=rc.link;bg.querySelector('.qemore').open=true;if(bg._syncL)bg._syncL();}});
  {const rb=bg.querySelector('#qeRec');if(rb)rb.onclick=()=>{const t0=mains[0][2],k=famOf(t0).key;if(!recOf(k)&&canWrite){home.rec.push({k,t:t0,tags:[],link:'',note:'',own:true});saveHome('rec');}bg.remove();go(slug(k));};}
  bg.querySelector('#qeDet').onclick=()=>{bg.remove();openDayEdit(y,w,d,null);};
  bg.querySelector('#qeWeek').onclick=()=>{bg.remove();startEdit(y,w);};
  {const sug=bg.querySelector('#qeSug'),sb=bg.querySelector('#qeSugBtn');
   const cats={};for(const x of W.m)if(x[1]==='m'){const k=x[3]||guessCat(x[2]);cats[k]=(cats[k]||0)+1;}
   const sctx={y,w,d,cats,names:new Set(W.m.filter(x=>x[1]==='m').map(x=>x[2].trim().toLowerCase())),keys:new Set(W.m.filter(x=>x[1]==='m').map(x=>famOf(x[2]).key))};
   const dayKeys=()=>new Set(W.m.filter(x=>x[1]==='m'&&x[0]!==d).map(x=>famOf(x[2]).key));
   const roll=()=>{const rc=suggCtx(y,w);const T=dayKeys();const cur=famOf(inp.value.trim()).key;if(cur)T.add(cur);
     const kinds=holMood(y,w,d)?['hol']:d===5?['fest']:d===6?['sun']:['fav','fav','new','old'];
     let g=null;for(let i=0;i<6&&!g;i++)g=suggPick(rc,d,kinds[Math.floor(Math.random()*kinds.length)],T,cats);
     if(!g){toast('Hittade inget nytt förslag just nu');return;}
     setVal(g.t);soonId=null;ac.innerHTML='';{const le=lnk();if(le){le.value=recLink(g.t);const dt2=bg.querySelector('.qemore');if(dt2)dt2.open=true;if(bg._syncL)bg._syncL();}}};
   bg.querySelector('#qeRoll').onclick=roll;
   let nIdeas=null,oIdeas=null;
   
   
   let seen=new Set();
   const next=()=>{let all=historySuggestions(40,null,sctx).filter(o=>!seen.has(o.g.key));if(all.length<6){seen=new Set();all=historySuggestions(40,null,sctx);}const out=all.slice(0,6);out.forEach(o=>seen.add(o.g.key));return out;};
   const rows=l=>l.length?l.map(({g})=>`<button type="button" class="sugrow" data-qn="${esc(g.t)}"><span class="sg-t"><b>${esc(g.t)}</b></span>${rateOf(g.key)==='fav'?'<small class="sg-fav">favorit</small>':''}</button>`).join(''):'<div class="muted small" style="padding:8px 0">Inga förslag just nu.</div>';
   const use=(name,soon)=>{setVal(name);ql.hidden=true;ac.innerHTML='';soonId=soon?soon.id:null;soonName=soon?soon.t.toLowerCase():'';
     if(soon){const L=bg.querySelector('#qeL'),N=bg.querySelector('#qeN');if(soon.link&&!L.value)L.value=soon.link;if(soon.note&&!N.value)N.value=soon.note;if(soon.link||soon.note)bg.querySelector('.qemore').open=true;}
     sug.hidden=true;sb.classList.remove('on');};
   {const q0=bg.querySelector('#qeQuiz');if(q0)q0.onclick=()=>ideaQuiz(n=>use(n));}
   const bind=root=>{root.querySelectorAll('[data-qn]').forEach(b=>b.onclick=()=>use(b.dataset.qn));};
   const qSeasonBuild=()=>{const sd=sbDay,sf=sugFilt;sbDay=d;sugFilt={c:'',k:''};seasonPicks=null;try{buildSeasonPicks({y,w});}finally{sbDay=sd;sugFilt=sf;}};
   const qSeasonHTML=()=>{const {s,items}=seasonPicks;return `<div class="card seasonbox" id="qSeason"><div class="sb-head"><div><div class="sb-t">${THEMES[s][0]} ${SEASON_NAME[s]}ens idéer</div><div class="small muted">Förslag för ${DAYN[d].toLowerCase()}</div></div><button type="button" class="btn small" id="qSbRef" aria-label="Fyra nya förslag">↻ Nya</button></div><div class="sb-grid">${items.map((it,i)=>{const t=it.g?it.g.t:it.t;return `<div class="scard"><button type="button" class="sc-one" data-qsone="${i}" aria-label="Byt ut det här förslaget" title="Byt förslag">↻</button><span class="sc-why">${it.why}</span><span class="sc-name">${esc(t)}</span><span class="sc-sub">${it.sub||''}</span><span class="sc-act"><button type="button" class="btn small primary" data-qspick="${esc(t)}">Välj</button></span></div>`;}).join('')}</div></div>`;};
   const bindSeason=()=>{const box=sug.querySelector('#qSeason');if(!box)return;
     box.querySelector('#qSbRef').onclick=()=>{qSeasonBuild();box.outerHTML=qSeasonHTML();bindSeason();};
     box.querySelectorAll('[data-qsone]').forEach(b=>b.onclick=()=>{const i=+b.dataset.qsone;const old=seasonPicks.items[i];const nw=pickSeason(old.kind,old.key);if(nw)seasonPicks.items[i]=nw;box.outerHTML=qSeasonHTML();bindSeason();});
     box.querySelectorAll('[data-qspick]').forEach(b=>b.onclick=()=>use(b.dataset.qspick));};
   const draw=()=>{const soonH=home.soon.length?`<div class="ps-l">💭 Önskelistan</div><div class="wrapchips">${home.soon.map(x=>`<button type="button" class="chip wchip-ny" data-qs="${x.id}">${esc(x.t)}</button>`).join('')}</div>`:'';
     qSeasonBuild();
     sug.innerHTML='<button type="button" class="btn browse" data-qbrowse style="margin:2px 0 12px">🔎 Bläddra i alla filter & kök →</button>'+soonH+moodSugHTML(d,addDays(isoMonday(y,w),d),sctx)+qSeasonHTML()+`<button type="button" class="id-qb" id="qQuiz" style="margin-top:10px"><span>✨</span><span><b>Vet ni inte vad ni är sugna på?</b><small>Tre snabba frågor, tre förslag</small></span><i>›</i></button>${(()=>{const M=thuDate(y,w).getMonth();const seas=seasonFit(allMeals().filter(x=>x.s==='m'),M).filter(g=>!dayKeys().has(g.key)).slice(0,12);return seas.length?`<div class="ps-l" style="margin-top:14px">${(SEASON_ICONS[document.body.dataset.season]||['🍂'])[0]} Säsong · ${MON[M]}</div><div class="id-row">${seas.map(g=>`<div class="id-rc"><span class="dot c-${g.c||''}"></span><span class="id-rn"><span class="sc-name">${esc(g.t)}</span>${rateOf(g.key)==='fav'?'<small class="favlbl">favorit</small>':''}</span><button type="button" class="sc-add" data-qn="${esc(g.t)}">Välj ›</button></div>`).join('')}</div>`:'';})()}<div hidden><div id="qExtra"></div><div id="qhist"></div><button type="button" id="qMore"></button></div>`;
     {const qq=sug.querySelector('#qQuiz');if(qq)qq.onclick=()=>ideaQuiz(n=>use(n));}
     const bx=()=>{const X=sug.querySelector('#qExtra');X.innerHTML='';bind(sug);
       const a=X.querySelector('#qNewAll');if(a)a.onclick=()=>{nIdeas=null;bx();};const o=X.querySelector('#qOldAll');if(o)o.onclick=()=>{oIdeas=null;bx();};
       X.querySelectorAll('[data-qnone]').forEach(b=>b.onclick=()=>{const pool=newIdeaPool().filter(x=>!dayKeys().has(famOf(x.t).key));const old=pool.find(x=>x.t===b.dataset.qnone);const a2=pool.filter(x=>x.c===(old&&old.c)&&!nIdeas.includes(x.t));if(!a2.length){toast('Inga fler förslag i den kategorin just nu');return;}nIdeas[nIdeas.indexOf(b.dataset.qnone)]=a2[Math.floor(Math.random()*a2.length)].t;bx();});};
     bx();
     sug.querySelector('[data-qbrowse]').onclick=()=>{bg.remove();planTarget={y,w,d};go('ideer');};
     bind(sug);bindSeason();sug.querySelectorAll('[data-moodpick]').forEach(b=>b.onclick=()=>use(b.dataset.moodpick));sug.querySelectorAll('[data-qs]').forEach(b=>b.onclick=()=>{const x=home.soon.find(z=>z.id===b.dataset.qs);if(x)use(x.t,x);});
     sug.querySelector('#qMore').onclick=()=>{const L=sug.querySelector('#qhist');L.innerHTML=rows(next());bind(L);};};
   sb.onclick=()=>{sug.hidden=true;openSuggest(d,null,{y,w,ctx:sctx,after:bg.querySelector('.qetools'),onPick:(name,c,sid)=>{use(name,sid?home.soon.find(z=>z.id===sid):null);try{inp.focus();}catch(e){}}});};}
}

const SA_KNOWN=/^(bea|béa|bearnaise|béarnaise|bearnaisesås|vitlökssås|currysås|curry ?sås|gräddsås|äggsås|tzatziki|tsatsiki|aioli|pepparsås|rödvinssås|hollandaise|hollandaisesås|sweet ?chili(sås)?|majonnäs|majo|mayo|dressing|salsa|guacamole|guaca|raita|chimichurri|brunsås|svampsås|gravy|ketchup|senap|kantarellsås|ostsås|bbq-?sås|teriyakisås|jordnötssås|sataysås|pesto|remoulad|remouladsås|dillsås|smörsås|citronsås|vitvinssås|skysås|sky|hoisinsås|tacosås|chilimajo|srirachamajo|gräddfil|creme fraiche|crème fraiche|smält smör|skirat smör|brynt smör)$/i;
const TB_RX=/(potatis|mos$|pommes|gratäng|klyftor|wedges|frites|rösti|^ris$|ris$|jasminris|basmati|pasta|spaghetti|penne|tagliatelle|fusilli|nudlar|^bröd$|bröd$|baguette|naan|pita|tortilla|bulgur|couscous|quinoa|polenta|bao|tacoskal|makaroner|gnocchi)/i;
const GR_RX=/(morot|morötter|broccoli|sallad|haricot|ärtor|sockerärt|sugar ?snap|majs|rotfrukt|grönsak|sparris|blomkål|brysselkål|spenat|zucchini|squash|tomat|gurka|paprika|svamp|champinjon|kantarell|kål$|vitkål|rödkål|grönkål|bönor|edamame|pak ?choi|pumpa|rödbet|palsternack|avokado|slaw|selleri|fänkål|aubergine|lök|primör|coleslaw|wokgrönsak)/i;
const TB_EXTRA=/^(gelé|.*gelé|sylt|.*sylt|lingon|rårörda lingon|lingonsylt|chutney|.*chutney|pickles|inlagd gurka|saltgurka|smörgåsgurka|pressgurka|äppelmos|picklad .*|inlagd .*|rostat bröd|vitlöksbröd|knäckebröd)$/i;
const PROT_RX=/kyckling|kött|färs|fläsk|bacon|korv|lax|torsk|fisk|räk|biff|skinka|kassler|lamm|tonfisk|halloumi|feta|tofu|quorn|kikärt|linser|ägg|scampi|mussl|chorizo|salami|pancetta|prosciutto|kalkon|anka|chicken|beef|pork|^ost$|ost$|svamp och/i;
function parseDish(s,hints){
  const m=s.match(/^(.+?)\s+med\s+(.+)$/i);if(!m)return null;
  const main=m[1].trim();if(!main)return null;
  const parts=m[2].split(/\s*,\s*|\s+och\s+|\s+samt\s+|\s*&\s*|\s*\+\s*/).map(x=>x.trim()).filter(Boolean);if(!parts.length)return null;
  const out={t:cap1(main),tb:[],sa:[],gr:[]};const unk=[];let known=0;
  const opt=(list,p)=>list.find(o=>o.toLowerCase()===p.toLowerCase());
  const put=(k,val)=>{if(!out[k].includes(val))out[k].push(val);};
  for(const p of parts){const lp=p.toLowerCase();let k=hints&&hints[lp],v=null;
    if(!k){if((v=opt(SA_OPTS,p))||SA_KNOWN.test(lp))k='sa';else if((v=opt(TB_OPTS,p))||TB_EXTRA.test(lp)||TB_RX.test(lp))k='tb';else if((v=opt(GR_OPTS,p))||GR_RX.test(lp))k='gr';}
    if(!k){unk.push(p);continue;}
    known++;put(k,v||(/^(bea|béa|bearnaise|béarnaise)$/.test(lp)?'Bea':cap1(p)));}
  if(unk.length){if(!known||unk.some(p=>PROT_RX.test(p)))return null;for(const p of unk)put(/s[åa]s$/i.test(p)?'sa':'tb',cap1(p));}
  return out;}
function parseRow(r){if(!r||r.s!=='m'||!r.t)return false;const hints={};for(const k of ['tb','sa','gr'])for(const t of r[k]||[])hints[t.toLowerCase()]=k;
  const p=parseDish(r.t.trim(),hints);if(!p)return false;r.t=p.t;for(const k of ['tb','sa','gr']){r[k]=r[k]||[];for(const x of p[k])if(!r[k].includes(x))r[k].push(x);}
  if(r.auto||!r.c){r.c=guessCat(r.t);}return true;}
function rowArr(r){return [0,'m',r.t,r.c,r.k,r.n,r.tb||[],r.sa||[],r.gr||[]];}

function fullOf(r){const m=medText(rowArr(r));return r.t+(m&&r.t?' '+m:'');}
function applyFull(r){if(r.full===undefined)return;const text=r.full.trim();delete r.full;const hints={};for(const k of ['tb','sa','gr'])for(const t of r[k]||[])hints[t.toLowerCase()]=k;
  const p=text?parseDish(text,hints):null;if(p){r.t=p.t;r.tb=p.tb;r.sa=p.sa;r.gr=p.gr;}else{r.t=text?cap1(text):'';r.tb=[];r.sa=[];r.gr=[];}if(r.auto||!r.c)r.c=guessCat(r.t);}

