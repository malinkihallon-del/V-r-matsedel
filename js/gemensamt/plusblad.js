/* +-knappen mitt i flikraden: skriv snabbt ner något i en lista, en anteckning, i frysen eller på matsedeln.
   Ovanför rutan står alltid vart det hamnar ("Läggs i …"), inget gissas i smyg. Senaste valet minns.
   Frysen visar antal och kategori innan man skickar. Matsedeln läser dagen i slutet ("Tacos fredag") eller en tryckt dag, och lägger in rätten direkt med Ångra.
   En klistrad länk ger förslaget Spara som recept eller Lägg i Att prova; står det "Tacos fredag" i en lista föreslås Matsedeln med en knapp.
   Under rutan ligger det som används mer sällan (Frysen, Arkiv, Önska middag, Inställningar).
   På översikterna är ⋯ dold (body.ovw); sidornas egna val ligger på sidorna själva. */
const PL_LAST='matsedel-plus-mal';
const PL_IC={
  kop:'M3 4h2.500l2.200 11h10.300l2-8H6.200 M9 20h.010 M17 20h.010',
  frys:'M6 3h12v18H6z M6 10h12 M9 6v1.5 M9 13v3',
  arkiv:'M3 5h18v4H3z M5 9v10h14V9 M10 13h4',
  onska:'M12 20s-7-4.400-7-10a4 4 0 0 1 7-2.600A4 4 0 0 1 19 10c0 5.600-7 10-7 10z',
  inst:'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M19 12h2 M3 12h2 M12 3v2 M12 19v2 M17 7l1.400-1.400 M5.600 18.400 7 17 M17 17l1.400 1.400 M5.600 5.600 7 7',
  kopia:'M5 3h11l3 3v15H5z M8 3v5h7V3 M8 21v-7h8v7'
};
const plSvg=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
function plTargets(){return [{k:'kop',t:'Att köpa'},{k:'todo',t:'Att göra'},...smPlain().filter(L=>!/^att köpa$/i.test(L.t)).map(L=>({k:'l:'+L.id,t:L.t})),{k:'frys',t:'Frysen'},{k:'mat',t:'Matsedeln'},{k:'note',t:'Anteckning'}];}
// Matsedeln: idag och sex dagar framåt, med det som redan är planerat till middag
const PL_DS=['mån','tis','ons','tor','fre','lör','sön'];
function plDays(){const out=[];for(let i=0;i<7;i++){const dt=new Date(today);dt.setDate(today.getDate()+i);const {y,w}=isoWeek(dt),d=(dt.getDay()+6)%7,W=getWeek(y,w);
  out.push({y,w,d,n:dt.getDate(),short:PL_DS[d]+' '+dt.getDate()+' '+MONS[dt.getMonth()],long:DAYN[d].toLowerCase()+' '+dt.getDate()+' '+MONS[dt.getMonth()],mains:W?W.m.filter(x=>x[0]===d&&x[1]==='m'&&String(x[2]||'').trim()).map(x=>x[2]):[]});}return out;}
// "Tacos fredag", "Tacos på fredag", "pizza ikväll" → dagen (0 = idag) och var rätten slutar
function plDayWord(s){const low=s.toLowerCase(),wd=(today.getDay()+6)%7;
  const W=[['idag',0],['i dag',0],['ikväll',0],['i kväll',0],['imorgon',1],['i morgon',1],...DAYN.map((n,d)=>[n.toLowerCase(),(d-wd+7)%7])];
  for(const [w,i] of W){const m=low.match(new RegExp('(?:^|\\s)(?:på |till )?'+w+'$'));if(m)return {i,cut:s.length-m[0].length};}return null;}
// rubrik ur adressen tills sidan är inläst: …/kramig-kycklinggryta-med-curry-723456/ → "Kramig kycklinggryta med curry"
function plSlugTitle(url){const p=url.replace(/[?#].*$/,'').split('/').filter(Boolean).pop()||'';const t=decodeURIComponent(p).replace(/\.\w{2,5}$/,'').replace(/[-_]+/g,' ').replace(/\b\d+\b/g,'').replace(/\s+/g,' ').trim();return t&&!/^https?:$/.test(t)&&!/\./.test(t)?cap1(t):'';}
function plusOpen(){
  const T=plTargets();let cur='';try{cur=localStorage.getItem(PL_LAST)||'';}catch(e){}if(!T.some(x=>x.k===cur))cur='kop';
  // inne i en lista: den listan är förvald
  {const L=route&&route.view==='lista'?lkById(route.id):null;const k=!L?'':L.id==='todo'?'todo':L.kind||L.tpl?'':/^att köpa$/i.test(L.t)?'kop':'l:'+L.id;if(k&&T.some(x=>x.k===k))cur=k;}
  const due=canWrite&&typeof bkDue==='function'&&bkDue();
  const more=[['kop','Inköp',()=>go('lista-'+lkShopList().id)],['frys','Frysen',()=>go('hemma')],['arkiv','Arkiv',()=>go('arkiv')],['onska','Önska',()=>go('onska')],['inst','Inställningar',()=>openTheme()]];
  const bg=sheetModal(`<div class="pl-grab" aria-hidden="true"></div>

    <div class="pl-wr" id="plWr"><div class="pl-to">Läggs i <button type="button" class="pl-chip" id="plTo" aria-expanded="false"></button></div>
    <div class="pl-opts" id="plOpts" hidden>${T.map((x,i)=>`<button type="button" data-pk="${i}">${esc(x.t)}</button>`).join('')}</div>
    <div class="sm-row pl-row"><label for="plT" class="sr">Vad vill du skriva ner?</label><textarea id="plT" rows="1"></textarea><button type="button" class="sm-send" id="plGo" aria-label="Lägg till">↑</button></div>
    <div id="plX"></div><div class="pl-hint" id="plHint"></div></div>
    ${due?`<button type="button" class="pl-due" id="plBk">${plSvg(PL_IC.kopia)}Dags att säkerhetskopiera</button>`:''}
    <div class="pl-grid">${more.map(([k,t],i)=>`<button type="button" data-pm="${i}"><span>${plSvg(PL_IC[k])}</span>${t}</button>`).join('')}</div>`,'Skriv ner');
  bg.classList.add('pl-bg');
  // svep ner: från strecket, eller var som helst på bladet när det inte är scrollat (inte i skrivrutan)
  {const sh=bg.querySelector('.sheet');let y0=0,t0=0,dy=0,on=false;
    sh.addEventListener('touchstart',e=>{const g=e.target.closest('.pl-grab');if(e.touches.length>1||(!g&&(sh.scrollTop>0||e.target.closest('textarea,input,.pl-opts,.pl-days'))))return;on=true;y0=e.touches[0].clientY;t0=Date.now();dy=0;},{passive:true});
    sh.addEventListener('touchmove',e=>{if(!on)return;dy=e.touches[0].clientY-y0;if(dy<=0){sh.style.transform='';return;}if(e.cancelable)e.preventDefault();sh.style.transition='none';sh.style.animation='none';sh.style.transform=`translateY(${dy}px)`;},{passive:false});
    const end=()=>{if(!on)return;on=false;const v=dy/Math.max(1,Date.now()-t0);if(dy>Math.min(110,sh.offsetHeight*.3)||(dy>30&&v>.6)){document.activeElement&&document.activeElement.blur&&document.activeElement.blur();sh.style.animation='';bg.remove();return;}
      if(dy>0){sh.style.transition='transform .22s cubic-bezier(.2,.8,.25,1)';sh.style.transform='';setTimeout(()=>{sh.style.transition='';},240);}};
    sh.addEventListener('touchend',end);sh.addEventListener('touchcancel',end);}
  // bladet ligger kvar nertill och lyfts ovanför tangentbordet
  {const vv=window.visualViewport;if(vv){const fit=()=>{if(!bg.isConnected){vv.removeEventListener('resize',fit);vv.removeEventListener('scroll',fit);return;}const kb=Math.max(0,window.innerHeight-vv.height-vv.offsetTop);bg.style.paddingBottom=kb>40?kb+'px':'';};vv.addEventListener('resize',fit);vv.addEventListener('scroll',fit);}}
  // öppet blad: flikraden ligger kvar ovanpå och + vrids till ×
  plSet(true);{const r0=bg.remove;bg.remove=function(){plSet(false);return r0.call(this);};}
  const ta=bg.querySelector('#plT'),chip=bg.querySelector('#plTo'),opts=bg.querySelector('#plOpts'),wr=bg.querySelector('#plWr');
  ta.addEventListener('focus',()=>{if(!wr.classList.contains('on')){wr.classList.add('on');draw();}});
  wr.addEventListener('focusout',()=>{setTimeout(()=>{if(bg.isConnected&&!wr.contains(document.activeElement)&&!ta.value.trim()&&opts.hidden){wr.classList.remove('on');ta.style.height='';draw();}},150);});
  const X=bg.querySelector('#plX'),hint=bg.querySelector('#plHint');
  const days=plDays();let day=null,mode='byt',lk=null,P=null,sugs=[];
  // vad som står i rutan: länk, dag i slutet ("Tacos fredag") och rätten utan dagen
  const parse=()=>{const v=ta.value.trim(),one=!v.includes('\n');const um=cur!=='note'&&cur!=='frys'&&v.match(/https?:\/\/\S+/i);const url=um?okLink(um[0].replace(/[)\].,!?»"']+$/,'')):'';
    const dw=one&&!url?plDayWord(v):null;const dish=cap1(dw?v.slice(0,dw.cut):v);return {v,one,url,dw,dish,di:cur==='mat'?(dw?dw.i:day):null};};
  const pool=()=>{if(P)return P;const seen=new Set();return P=recPool().filter(x=>{if(!x.t||!recHas(x))return false;const id=x.k+'|'+x.t.trim().toLowerCase();return !seen.has(id)&&seen.add(id);});};
  const draw=()=>{const x=T.find(z=>z.k===cur),S=parse();
    chip.innerHTML=esc(x.t+(cur==='mat'&&S.di!=null?' · '+days[S.di].short:''))+' <span aria-hidden="true">▾</span>';
    opts.querySelectorAll('[data-pk]').forEach(b=>b.classList.toggle('on',T[+b.dataset.pk].k===cur));
    // ihopfälld: en diskret rad som ändå säger vart det hamnar; utfälld när man trycker i den
    ta.placeholder=!wr.classList.contains('on')?(cur==='note'?'Skriv en ny anteckning …':'Skriv ner i '+x.t+' …'):cur==='note'?'Rubrik på första raden, sedan fri text …':cur==='kop'?'T.ex. grädde':cur==='frys'?'T.ex. 2 köttfärssås':cur==='mat'?'T.ex. Tacos fredag':'Skriv här …';
    hint.textContent=S.url?'':cur==='note'?'Arket öppnas så att du kan skriva vidare.':cur==='frys'?'Antal först, t.ex. 2 köttfärssås. Kategorin väljs av sig själv och kan ändras i Frysen.':cur==='mat'?(S.di==null?'Skriv rätten och dagen, t.ex. Tacos fredag, eller tryck på en dag.':''):'Enter lägger till, sedan kan du skriva nästa. Komma eller ny rad ger flera.';
    let h='';
    if(S.url){// en länk: förslag att spara receptet, sidan läses in under tiden
      if(!lk||lk.url!==S.url){const L=lk={url:S.url,host:S.url.replace(/^https?:\/\/(www\.)?/i,'').split(/[/?#]/)[0],t:plSlugTitle(S.url),st:'load'};
        L.p=rfFetchPage(L.url).then(r=>{if(r.p&&(r.p.ing.length||r.p.steps)){L.res=r.p;L.st='ok';}else L.st='fail';const t=delTitle((r.p&&r.p.title)||r.title,L.url);if(t)L.t=t;}).catch(()=>{L.st='fail';}).then(()=>{if(lk===L&&bg.isConnected)draw();});}
      const k=soonLinkKey(lk.url),dr=(home.rec||[]).find(r=>r.link&&soonLinkKey(r.link)===k);
      h=`<div class="pl-lk"><div class="pl-lkh">${dr?'Finns redan i Kokboken':lk.st==='load'?'Läser in receptet …':lk.st==='ok'?'Receptet hittades':'Länk'} · ${esc(lk.host)}</div><div class="pl-lkt">${esc(dr?dr.t:lk.t||lk.host)}</div>
        ${dr?`<button type="button" class="pl-lkr" data-plopen>Öppna receptet</button>`:`<button type="button" class="pl-lkr" data-plrec>Spara som recept</button><div class="pl-lkb"><button type="button" data-plprova>Lägg i Att prova</button><button type="button" class="pl-lktx" data-pltxt>Som text i ${esc(x.t)}</button></div>`}</div>`;}
    else if(cur==='frys'&&S.v){h=plSplit(S.v).slice(0,5).map(l=>{const p=parseInv(l),q=String(Math.round(p.q*100)/100).replace('.',',');
      return `<div class="pl-fr"><b>${esc(p.u?q+' '+p.u:q+' ×')}</b><span>${esc(cap1(p.t||l))}</span><em>${esc(frCat(l))}</em></div>`;}).join('');}
    else if(cur==='mat'){const lo=S.dish.toLowerCase();sugs=lo.length>1?pool().filter(r=>String(r.t).toLowerCase().includes(lo)&&String(r.t).trim().toLowerCase()!==lo).sort((a,b)=>String(a.t).toLowerCase().indexOf(lo)-String(b.t).toLowerCase().indexOf(lo)).slice(0,3):[];
      if(sugs.length)h+=`<div class="pl-sug"><small>Ur Kokboken</small>${sugs.map((r,i)=>`<button type="button" data-plsug="${i}">${esc(r.t)}</button>`).join('')}</div>`;
      h+=`<div class="pl-days">${days.map((D,i)=>`<button type="button" data-plday="${i}" class="${i===S.di?'on':''}${D.mains.length?' has':''}" aria-pressed="${i===S.di}" aria-label="${esc(D.long+(D.mains.length?', '+D.mains.join(' / '):''))}"><small>${PL_DS[D.d]}</small><b>${D.n}</b><i></i></button>`).join('')}</div>`;
      const D=S.di!=null&&days[S.di];if(D&&D.mains.length)h+=`<div class="pl-taken">${esc(cap1(DAYN[D.d])+' har redan '+D.mains.join(' / '))}.</div><div class="pl-mseg"><button type="button" data-plmode="byt" class="${mode==='byt'?'on':''}">Byt ut</button><button type="button" data-plmode="add" class="${mode==='add'?'on':''}">Lägg till som andra rätt</button></div>`;}
    else if(S.dw&&S.dish&&cur!=='note')h=`<button type="button" class="pl-sw" data-plsw>${plSvg('M4 6h16v14H4z M4 10h16 M9 3v5 M15 3v5')}<span>Planera <b>${esc(S.dish)}</b> på ${esc(DAYN[days[S.dw.i].d].toLowerCase())} i stället?</span></button>`;
    X.innerHTML=h;};
  draw();
  chip.onclick=()=>{opts.hidden=!opts.hidden;chip.setAttribute('aria-expanded',String(!opts.hidden));};
  opts.querySelectorAll('[data-pk]').forEach(b=>b.onclick=()=>{cur=T[+b.dataset.pk].k;day=null;try{localStorage.setItem(PL_LAST,cur);}catch(e){}opts.hidden=true;chip.setAttribute('aria-expanded','false');draw();ta.focus();});
  const grow=()=>{ta.style.height='auto';ta.style.height=Math.min(220,ta.scrollHeight+2)+'px';};
  ta.addEventListener('input',()=>{grow();draw();});
  ta.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&cur!=='note'&&!ta.value.includes('\n')){e.preventDefault();add(false,cur!=='mat'&&!parse().url);}};
  // knapparna under rutan tar inte fokus från den, så tangentbordet ligger kvar
  X.addEventListener('pointerdown',e=>{if(e.target.closest('[data-plday],[data-plsug],[data-plmode],[data-plsw]'))e.preventDefault();});
  X.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const S=parse();
    if(b.dataset.plday!==undefined){day=+b.dataset.plday;if(S.dw)ta.value=S.dish;draw();}
    else if(b.dataset.plsug!==undefined){const r=sugs[+b.dataset.plsug];if(r){ta.value=r.t.trim()+(S.dw?ta.value.trim().slice(S.dw.cut):'');grow();draw();}}
    else if(b.dataset.plmode){mode=b.dataset.plmode;draw();}
    else if(b.dataset.plsw!==undefined){cur='mat';day=null;draw();ta.focus();}
    else if(b.dataset.pltxt!==undefined)add(true);
    else if(b.dataset.plopen!==undefined){const k=soonLinkKey(lk.url),dr=(home.rec||[]).find(r=>r.link&&soonLinkKey(r.link)===k);bg.remove();if(dr)go(slug(dr.k));}
    else if(b.dataset.plprova!==undefined){if(!canWrite){toast('Du kan bara läsa här');return;}const L=lk,t=cap1(L.t||L.host).slice(0,100);if(!soonAdd(t,'',{link:L.url}))return;const id=home.soon[home.soon.length-1].id;saveHome('soon');bg.remove();
      toastUndo(t+' lagd i Att prova',()=>{home.soon=home.soon.filter(x=>x.id!==id);saveHome('soon');keepScroll(render);});}
    else if(b.dataset.plrec!==undefined){if(!canWrite){toast('Du kan bara läsa här');return;}const L=lk;bg.remove();
      const open=()=>{if(L.st==='ok')openRecipeAdd({pre:L.res,url:L.url,name:cap1(L.t||'')});else openRecipeAdd({srcLink:L.url});};
      if(L.st==='load'){toast('Läser in receptet …');L.p.then(open);}else open();}});
  // Matsedeln: rätten läggs in direkt på dagen, med Ångra
  const plan=async S=>{const D=days[S.di];if(!S.dish){toast('Skriv vad ni ska äta');ta.focus();return;}
    const lo=S.dish.toLowerCase(),rc=pool().find(r=>String(r.t).trim().toLowerCase()===lo);const name=rc?kbName(rc):S.dish;
    const old=getWeek(D.y,D.w),snap=old?{m:old.m.map(a=>[...a]),n:{...(old.n||{})},tag:old.tag||'',f:old.f||{}}:null;const rep=D.mains.length&&mode==='byt';
    bg.remove();
    try{await addMealTo(D.y,D.w,D.d,name,rc&&rc.rv,{mode:rep?'replace':'add',ml:rc&&rc.link||''});keepScroll(render);
      toastUndo(name+' på '+D.long+(D.mains.length?(rep?' i stället för '+D.mains.join(' / '):' som andra rätt'):''),async()=>{try{await writeWeek(D.y,D.w,snap?snap.m:[],snap?snap.n:{},snap?snap.tag:'',snap?snap.f:{});keepScroll(render);}catch(e){toast(errMsg(e),4000);}});}
    catch(e){toast(errMsg(e),4000);}};
  const add=(asText,stay)=>{let nz=ta.value.split('\n').map(x=>x.trim()).filter(Boolean);if(!nz.length){ta.focus();return;}
    if(!canWrite){toast('Du kan bara läsa här');return;}
    const S=parse();if(cur==='mat'&&!asText){if(S.di==null){toast('Välj en dag');return;}plan(S);return;}
    const dest=cur==='mat'?'kop':cur; // en länk "som text" när Matsedeln är vald hamnar i Att köpa
    if(dest!=='note'&&!S.url)nz=plSplit(ta.value);
    // Enter: saken sparas och rutan töms, så att man kan skriva nästa
    if(stay&&dest!=='note'){ta.value='';grow();draw();ta.focus();}else bg.remove();const rer=()=>keepScroll(render);
    if(dest==='note'){const l={id:uid(),t:nz[0].slice(0,60),kind:'note',txt:nz.slice(1).join('\n').slice(0,20000),items:[]};home.lists.push(l);lkTodoEnsure().items.push({id:uid(),t:'',ln:l.id});saveHome('lists');go('lista-'+l.id);return;}
    if(dest==='frys'){const snap=JSON.stringify(home.inv);frApply((frText()+'\n'+nz.join('\n')).trim());saveHome('inv');rer();
      const p=parseInv(nz[0]),q=String(Math.round(p.q*100)/100).replace('.',',');
      toastUndo(nz.length>1?nz.length+' saker i frysen':(p.u?q+' '+p.u+' ':q+' × ')+cap1(p.t||nz[0])+' i frysen',()=>{home.inv=JSON.parse(snap);saveHome('inv');rer();});return;}
    smSave(nz.map(t=>({t,dest})),rer,true);
    if(nz.length>1){const x=T.find(z=>z.k===dest);const s=document.querySelector('.toast.act>span');if(s&&x)s.textContent=nz.length+' saker i '+x.t;}};
  bg.querySelector('#plGo').onclick=()=>add();
  bg.querySelectorAll('[data-pm]').forEach(b=>b.onclick=()=>{bg.remove();more[+b.dataset.pm][2]();});
  {const k=bg.querySelector('#plBk');if(k)k.onclick=()=>{bg.remove();exportBackup();};}
}
// flera saker: en per rad eller med komma emellan (1,5 dl delas inte)
function plSplit(v){return String(v).split(/\n|(?<!\d),|,(?!\d)/).map(x=>x.trim()).filter(Boolean);}
function plSet(on){document.body.classList.toggle('pl-open',on);const b=document.getElementById('tbPlus');if(b)b.setAttribute('aria-label',on?'Stäng':'Skriv ner');
  if(on){const t=document.querySelector('.tabbar');if(t)document.documentElement.style.setProperty('--tbh',(t.offsetHeight-(parseFloat(getComputedStyle(t).paddingBottom)||0))+'px');}}
{const b=document.getElementById('tbPlus');if(b)b.onclick=()=>{const o=document.querySelector('.sheetbg.pl-bg');if(o){o.remove();return;}histDrop();document.querySelectorAll('.sheetbg').forEach(x=>{x._popped=true;x.remove();});plusOpen();};}
// Översikter (inte inne i en lista, högtid eller ett recept): ⋯ döljs, valen nås via +.
AFTER_VIEW.push(()=>{const B=document.body.classList;if(!document.querySelector('.sheetbg.pl-bg'))plSet(false);B.toggle('ovw',!editing&&!B.contains('lv')&&!B.contains('hh')&&!B.contains('rp'));B.toggle('lkin',!editing&&route.view==='lista');if(editing||route.view!=='hogtid'||!route.id)B.remove('hlin');
  const p=document.getElementById('tbPlus');if(p)p.classList.toggle('bk-due',!!(canWrite&&typeof bkDue==='function'&&bkDue()));});
