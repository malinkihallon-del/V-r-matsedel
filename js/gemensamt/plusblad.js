/* +-knappen mitt i flikraden: skriv snabbt ner något i Att köpa, en önskan eller en anteckning.
   Trycker man i rutan dyker tre piller upp ovanför (Att köpa · Önska · Anteckning). Tom ruta visar små tips på vad den kan (tryck så fylls de i),
   och medan man skriver står det vad som händer ("Blir 3 saker i Att köpa"). Senaste valet minns.
   Matsedeln är inget eget piller: står det "Tacos fredag" föreslås Planera … i stället?, som läser dagen eller en tryckt dag och lägger in rätten direkt med Ångra.
   En klistrad länk ger förslaget Spara som recept, Lägg i Att prova eller som text/önskan.
   Under rutan ligger cirklarna Frysen, Inköp och Önska; Arkiv och Inställningar är små ikoner uppe till höger.
   På översikterna är ⋯ dold (body.ovw); sidornas egna val ligger på sidorna själva. */
const PL_IC={
  kop:'M3 4h2.500l2.200 11h10.300l2-8H6.200 M9 20h.010 M17 20h.010',
  tid:'M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16z M12 9v4l2.500 2 M9 2h6',
  frys:'M6 3h12v18H6z M6 10h12 M9 6v1.5 M9 13v3',
  arkiv:'M3 5h18v4H3z M5 9v10h14V9 M10 13h4',
  onska:'M12 3.500l2.600 5.300 5.800.800-4.200 4.100 1 5.800L12 16.800 6.800 19.500l1-5.800-4.200-4.100 5.800-.800z',
  inst:'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M19.4 15a1.650 1.650 0 0 0 .330 1.820l.060.060a2 2 0 1 1-2.830 2.830l-.060-.060a1.650 1.650 0 0 0-1.820-.330 1.650 1.650 0 0 0-1 1.510V21a2 2 0 1 1-4 0v-.090A1.650 1.650 0 0 0 9 19.400a1.650 1.650 0 0 0-1.820.330l-.060.060a2 2 0 1 1-2.830-2.830l.060-.060A1.650 1.650 0 0 0 4.680 15a1.650 1.650 0 0 0-1.510-1H3a2 2 0 1 1 0-4h.090A1.650 1.650 0 0 0 4.600 9a1.650 1.650 0 0 0-.330-1.820l-.060-.060a2 2 0 1 1 2.830-2.830l.060.060A1.650 1.650 0 0 0 9 4.680a1.650 1.650 0 0 0 1-1.510V3a2 2 0 1 1 4 0v.090a1.650 1.650 0 0 0 1 1.510 1.650 1.650 0 0 0 1.820-.330l.060-.060a2 2 0 1 1 2.830 2.830l-.060.060A1.650 1.650 0 0 0 19.400 9a1.650 1.650 0 0 0 1.510 1H21a2 2 0 1 1 0 4h-.090a1.650 1.650 0 0 0-1.510 1z',
  lista:'M9 6h11 M9 12h11 M9 18h11 M4.500 6h.010 M4.500 12h.010 M4.500 18h.010',
  dag:'M4 6h16v14H4z M4 10h16 M9 3v5 M15 3v5',
  lank:'M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1 M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1',
  ark:'M6 3h9l3 3v15H6z M9 9h6 M9 13h6 M9 17h4',
  kopia:'M5 3h11l3 3v15H5z M8 3v5h7V3 M8 21v-7h8v7',
  prova:'M7.500 14.500a4 4 0 0 1-.600-7.950A5.500 5.500 0 0 1 17.400 6.600 4.300 4.300 0 0 1 17 14.500z M7.500 17.100a1.300 1.300 0 1 0 0 2.600 1.300 1.300 0 1 0 0-2.600z M4.600 20.400a.800.800 0 1 0 0 1.600.800.800 0 1 0 0-1.600z'
};
const plSvg=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
// Matsedeln är dold (hide): den nås bara via Planera … i stället? och visas då som ett fjärde piller
function plTargets(){return [{k:'kop',t:'Att köpa'},{k:'onska',t:'Önska'},{k:'note',t:'Anteckning'},{k:'mat',t:'Matsedeln',hide:1}];}
// Tips i den tomma rutan: [ikon, text, exempel som fylls i]
const PL_TIPS={kop:[['lista','<b>grädde, mjölk</b> blir två saker','grädde, mjölk']],
  onska:[['lank','<b>Klistra in en receptlänk</b> så hamnar den i Prova eller önskas','']],
  note:[['ark','<b>Första raden</b> blir rubriken, sedan fri text','']]};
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
  const T=plTargets();let cur='kop';// Att köpa är alltid förvalt
  // inne i Att köpa eller på Önska: det valet är förvalt
  const due=canWrite&&typeof bkDue==='function'&&bkDue();
  const more=[['frys','Frysen',()=>plGo('listor','hemma')],['kop','Inköp',()=>plGo('listor','lista-'+lkShopList().id)],['onska','Önskelistan',()=>plGo('vecka','onska')],['prova','Prova',()=>plGo('recept','prova')]];
  // Den dag en högtidsmåltid har en tidsplan: Tidsplan som femte cirkel (alla på en rad, egen ton)
  {const T=typeof holTpToday==='function'&&holTpToday();if(T)more.push(['tid','Tidsplan',()=>holTpGo(T.H.id,T.m.id)]);}
  const bg=sheetModal(`<div class="pl-grab" aria-hidden="true"></div>
    <div class="pl-cor"><button type="button" data-pc="arkiv" aria-label="Arkiv">${plSvg(PL_IC.arkiv)}</button><button type="button" data-pc="inst" aria-label="Inställningar">${plSvg(PL_IC.inst)}</button></div>
    <div class="pl-wr" id="plWr"><div class="pl-pk" id="plPk" role="group" aria-label="Vart det hamnar"></div>
    <div class="sm-row pl-row"><label for="plT" class="sr">Vad vill du skriva ner?</label><textarea id="plT" rows="1"></textarea><button type="button" class="pl-ark" id="plArk" hidden>${plSvg(PL_IC.ark)}Öppna arket</button><button type="button" class="sm-send" id="plGo" aria-label="Lägg till">↑</button></div>
    <div id="plX"></div><div class="pl-hint" id="plHint"></div></div>
    ${due?`<button type="button" class="pl-due" id="plBk">${plSvg(PL_IC.kopia)}Dags att säkerhetskopiera</button>`:''}
    <div class="pl-grid${more.length>4?' pl-g5':''}">${more.map(([k,t],i)=>`<button type="button" data-pm="${i}"${k==='tid'?' class="pl-tid"':''}><span>${plSvg(PL_IC[k])}</span>${t}</button>`).join('')}</div>`,'Skriv ner');
  bg.classList.add('pl-bg');
  // svep ner: från strecket, eller var som helst på bladet när det inte är scrollat (inte i skrivrutan)
  {const sh=bg.querySelector('.sheet');let y0=0,t0=0,dy=0,on=false;
    sh.addEventListener('touchstart',e=>{const g=e.target.closest('.pl-grab');if(e.touches.length>1||(!g&&(sh.scrollTop>0||e.target.closest('textarea,input,.pl-pk,.pl-days'))))return;on=true;y0=e.touches[0].clientY;t0=Date.now();dy=0;},{passive:true});
    sh.addEventListener('touchmove',e=>{if(!on)return;dy=e.touches[0].clientY-y0;if(dy<=0){sh.style.transform='';return;}if(e.cancelable)e.preventDefault();sh.style.transition='none';sh.style.animation='none';sh.style.transform=`translateY(${dy}px)`;},{passive:false});
    const end=()=>{if(!on)return;on=false;const v=dy/Math.max(1,Date.now()-t0);if(dy>Math.min(110,sh.offsetHeight*.3)||(dy>30&&v>.6)){document.activeElement&&document.activeElement.blur&&document.activeElement.blur();sh.style.animation='';bg.remove();return;}
      if(dy>0){sh.style.transition='transform .22s cubic-bezier(.2,.8,.25,1)';sh.style.transform='';setTimeout(()=>{sh.style.transition='';},240);}};
    sh.addEventListener('touchend',end);sh.addEventListener('touchcancel',end);}
  // bladet ligger kvar nertill och lyfts ovanför tangentbordet
  {const vv=window.visualViewport;if(vv){const fit=()=>{if(!bg.isConnected){vv.removeEventListener('resize',fit);vv.removeEventListener('scroll',fit);return;}const kb=Math.max(0,window.innerHeight-vv.height-vv.offsetTop);bg.style.paddingBottom=kb>40?kb+'px':'';};vv.addEventListener('resize',fit);vv.addEventListener('scroll',fit);}}
  // öppet blad: flikraden ligger kvar ovanpå och + vrids till ×
  plSet(true);{const r0=bg.remove;bg.remove=function(){plSet(false);return r0.call(this);};}
  const ta=bg.querySelector('#plT'),pk=bg.querySelector('#plPk'),wr=bg.querySelector('#plWr');
  ta.addEventListener('focus',()=>{if(!wr.classList.contains('on')){wr.classList.add('on');draw();}});
  wr.addEventListener('focusout',()=>{setTimeout(()=>{if(bg.isConnected&&!wr.contains(document.activeElement)&&!ta.value.trim()&&cur!=='mat'){wr.classList.remove('on');ta.style.height='';draw();}},150);});
  const X=bg.querySelector('#plX'),hint=bg.querySelector('#plHint');
  const days=plDays();let day=null,mode='byt',lk=null,P=null,sugs=[];
  // vad som står i rutan: länk, dag i slutet ("Tacos fredag") och rätten utan dagen
  const parse=()=>{const v=ta.value.trim(),one=!v.includes('\n');const um=cur!=='note'&&cur!=='frys'&&v.match(/https?:\/\/\S+/i);const url=um?okLink(um[0].replace(/[)\].,!?»"']+$/,'')):'';
    const dw=one&&!url?plDayWord(v):null;const dish=cap1(dw?v.slice(0,dw.cut):v);return {v,one,url,dw,dish,di:cur==='mat'?(dw?dw.i:day):null};};
  const pool=()=>{if(P)return P;const seen=new Set();return P=recPool().filter(x=>{if(!x.t||!recHas(x))return false;const id=x.k+'|'+x.t.trim().toLowerCase();return !seen.has(id)&&seen.add(id);});};
  // Appen gissar målet medan man skriver (en rätt som finns i Kokboken blir en önskan, ett långt stycke en anteckning, resten Att köpa).
  // Pillret följer gissningen; trycker man på ett piller gäller det och gissningen slutar tills bladet öppnas igen
  let auto=true;
  const guess=()=>{const v=ta.value.trim();if(!v||/https?:\/\//i.test(v))return 'kop';if(v.includes('\n')||v.length>50||v.split(/\s+/).length>=7)return 'note';
    // Önska: två ord eller fler som inte är en känd vara ("gul lök" är en vara, "kyckling i curry" en rätt), eller ett ord som liknar ett recept i Kokboken.
    // Siffror och mått (2 st, 500 g) och flera saker med komma är alltid Att köpa
    const nz=plSplit(v);if(nz.length!==1)return 'kop';const lo=nz[0].trim().toLowerCase();if(/\d|\b(st|g|kg|hg|dl|cl|ml|l|liter|paket|pkt|burk|burkar|flaska|flaskor|påse)\b/.test(lo))return 'kop';
    if(pool().some(r=>String(r.t).trim().toLowerCase()===lo)||/ (i|med|och|på|à|al|alla|och) /.test(' '+lo.replace(/ +/g,'  ')+' ')&&lo.includes(' '))return 'onska';const vara=typeof shopDept==='function'&&shopDept(lo)!=='Övrigt';if(vara)return 'kop';
    if(lo.split(/\s+/).length>=2)return 'onska';return lo.length>=4&&pool().some(r=>String(r.t).toLowerCase().includes(lo))?'onska':'kop';};
  const draw=()=>{if(auto&&cur!=='mat')cur=guess();const x=T.find(z=>z.k===cur),S=parse(),open=wr.classList.contains('on');
    // pillren: Att köpa · Önska · Anteckning, och Matsedeln bara när den är vald (via Planera … i stället?)
    pk.innerHTML=T.filter(z=>!z.hide||z.k===cur).map(z=>`<button type="button" data-pk="${z.k}" class="${z.k===cur?'on':''}" aria-pressed="${z.k===cur}">${esc(z.t+(z.k==='mat'&&S.di!=null?' · '+days[S.di].short:''))}</button>`).join('');
    // ihopfälld: en diskret rad som ändå säger vart det hamnar; utfälld när man trycker i den
    ta.placeholder=!open?(cur==='note'?'Skriv en ny anteckning …':cur==='onska'?'Önska en middag …':'Skriv ner i '+x.t+' …'):cur==='note'?'Rubrik på första raden, sedan fri text …':cur==='kop'?'T.ex. grädde':cur==='onska'?'Vad vill du äta? T.ex. lasagne':cur==='mat'?'T.ex. Tacos fredag':'Skriv här …';
    hint.textContent=cur==='mat'&&!S.url&&S.di==null?'Skriv rätten och dagen, t.ex. Tacos fredag, eller tryck på en dag.':'';
    let h='';
    if(S.url){// en länk: förslag att spara receptet, sidan läses in under tiden
      if(!lk||lk.url!==S.url){const L=lk={url:S.url,host:S.url.replace(/^https?:\/\/(www\.)?/i,'').split(/[/?#]/)[0],t:plSlugTitle(S.url),st:'load'};
        L.p=rfFetchPage(L.url).then(r=>{if(r.p&&(r.p.ing.length||r.p.steps)){L.res=r.p;L.st='ok';}else L.st='fail';const t=delTitle((r.p&&r.p.title)||r.title,L.url);if(t)L.t=t;}).catch(()=>{L.st='fail';}).then(()=>{if(lk===L&&bg.isConnected)draw();});}
      const k=soonLinkKey(lk.url),dr=(home.rec||[]).find(r=>r.link&&soonLinkKey(r.link)===k);
      h=`<div class="pl-lk"><div class="pl-lkh">${dr?'Finns redan i Kokboken':lk.st==='load'?'Läser in receptet …':lk.st==='ok'?'Receptet hittades':'Länk'} · ${esc(lk.host)}</div><div class="pl-lkt">${esc(dr?dr.t:lk.t||lk.host)}</div>
        ${dr?`<button type="button" class="pl-lkr" data-plopen>Öppna receptet</button>${cur==='onska'?'<div class="pl-lkb"><button type="button" data-plwish>Önska den</button></div>':''}`:`<button type="button" class="pl-lkr" ${cur==='onska'?'data-plwish>Önska den':'data-plprova>Lägg i Prova'}</button><div class="pl-lkb"><button type="button" ${cur==='onska'?'data-plprova>Lägg i Prova':'data-plwish>Önska den'}</button>${cur!=='onska'?`<button type="button" class="pl-lktx" data-pltxt>Som text i ${esc(cur==='mat'?'Att köpa':x.t)}</button>`:''}</div>`}</div>`;}
    else if(cur==='mat'){const lo=S.dish.toLowerCase();sugs=lo.length>1?pool().filter(r=>String(r.t).toLowerCase().includes(lo)&&String(r.t).trim().toLowerCase()!==lo).sort((a,b)=>String(a.t).toLowerCase().indexOf(lo)-String(b.t).toLowerCase().indexOf(lo)).slice(0,3):[];
      if(sugs.length)h+=`<div class="pl-sug"><small>Ur Kokboken</small>${sugs.map((r,i)=>`<button type="button" data-plsug="${i}">${esc(r.t)}</button>`).join('')}</div>`;
      h+=`<div class="pl-days">${days.map((D,i)=>`<button type="button" data-plday="${i}" class="${i===S.di?'on':''}${D.mains.length?' has':''}" aria-pressed="${i===S.di}" aria-label="${esc(D.long+(D.mains.length?', '+D.mains.join(' / '):''))}"><small>${PL_DS[D.d]}</small><b>${D.n}</b><i></i></button>`).join('')}</div>`;
      const D=S.di!=null&&days[S.di];if(D&&D.mains.length)h+=`<div class="pl-taken">${esc(cap1(DAYN[D.d])+' har redan '+D.mains.join(' / '))}.</div><div class="pl-mseg"><button type="button" data-plmode="byt" class="${mode==='byt'?'on':''}">Byt ut</button><button type="button" data-plmode="add" class="${mode==='add'?'on':''}">Lägg till som andra rätt</button></div>`;}
    else if(open&&!S.v){// tom ruta: små tips på vad den kan, ett tryck fyller i exemplet
      h=`<div class="pl-tips">${PL_TIPS[cur].map(([ic,tx,ex],i)=>ex?`<button type="button" data-pltip="${i}"><i>${plSvg(PL_IC[ic])}</i><span>${tx}</span></button>`:`<div><i>${plSvg(PL_IC[ic])}</i><span>${tx}</span></div>`).join('')}</div>`;}
    else if(S.v){// medan man skriver: vad det blir
      const nz=cur==='note'?[]:plSplit(S.v),more=n=>n>8?`<span class="pl-pvm">+ ${n-8} till</span>`:'';
      if(cur==='note'){const L=S.v.split('\n'),r=L.slice(1).filter(l=>l.trim()).length;h=`<div class="pl-pv"><small>Ny anteckning</small><div><span>${esc(L[0].trim().slice(0,60))}</span>${r?`<span class="pl-pvm">+ ${r} rad${r>1?'er':''} text</span>`:''}</div></div>`;}
      else h=`<div class="pl-pv"><small>${cur==='onska'?(nz.length>1?'Blir '+nz.length+' önskningar':'Hamnar i Önskelistan'):'Blir '+nz.length+(nz.length===1?' sak':' saker')+' i '+esc(x.t)}</small><div>${nz.slice(0,8).map(t=>`<span>${esc(cap1(t))}</span>`).join('')}${more(nz.length)}</div></div>`;
      if(S.dw&&S.dish&&cur!=='note')h+=`<button type="button" class="pl-sw" data-plsw>${plSvg(PL_IC.dag)}<span>Planera <b>${esc(S.dish)}</b> på ${esc(DAYN[days[S.dw.i].d].toLowerCase())} i stället?</span></button>`;}
    {const k=bg.querySelector('#plArk'),on=cur==='note'&&open&&!!S.v;k.hidden=!on;ta.classList.toggle('pl-tark',on);}
    X.innerHTML=h;};
  draw();
  // pillren tar inte fokus från rutan, så tangentbordet ligger kvar
  pk.addEventListener('pointerdown',e=>{if(e.target.closest('[data-pk]'))e.preventDefault();});
  pk.addEventListener('click',e=>{const b=e.target.closest('[data-pk]');if(!b)return;auto=false;cur=b.dataset.pk;day=null;draw();ta.focus();});
  const grow=()=>{ta.style.height='auto';ta.style.height=Math.min(220,ta.scrollHeight+2)+'px';};
  ta.addEventListener('input',()=>{draw();grow();});
  ta.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&cur!=='note'&&!ta.value.includes('\n')){e.preventDefault();add(false,cur!=='mat'&&!parse().url);}};
  // knapparna under rutan tar inte fokus från den, så tangentbordet ligger kvar
  X.addEventListener('pointerdown',e=>{if(e.target.closest('[data-plday],[data-plsug],[data-plmode],[data-plsw],[data-pltip]'))e.preventDefault();});
  X.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const S=parse();
    if(b.dataset.pltip!==undefined){ta.value=PL_TIPS[cur][+b.dataset.pltip][2];grow();draw();ta.focus();const e=ta.value.length;ta.setSelectionRange(e,e);}
    else if(b.dataset.plday!==undefined){day=+b.dataset.plday;if(S.dw)ta.value=S.dish;draw();}
    else if(b.dataset.plsug!==undefined){const r=sugs[+b.dataset.plsug];if(r){ta.value=r.t.trim()+(S.dw?ta.value.trim().slice(S.dw.cut):'');grow();draw();}}
    else if(b.dataset.plmode){mode=b.dataset.plmode;draw();}
    else if(b.dataset.plsw!==undefined){auto=false;cur='mat';day=null;draw();ta.focus();}
    else if(b.dataset.pltxt!==undefined)add(true);
    else if(b.dataset.plopen!==undefined){const k=soonLinkKey(lk.url),dr=(home.rec||[]).find(r=>r.link&&soonLinkKey(r.link)===k);bg.remove();if(dr)go(slug(dr.k));}
    else if(b.dataset.plprova!==undefined||b.dataset.plwish!==undefined){if(!canWrite){toast('Du kan bara läsa här');return;}const L=lk,wish=b.dataset.plwish!==undefined;bg.remove();
      // länken blir ett recept i Prova (eller i Kokboken om rätten redan ätits); Önska den önskar också receptet
      const done=()=>{const snapS=JSON.stringify(home.soon);const o=provaAddLink(L.url,provaTitle(L.t,L.url));let w=false;
        if(wish){w=onWishAdd(o.r.t,{link:L.url});if(w)saveHome('soon',true);}
        keepScroll(render);
        if(o.dup&&!w){toast(o.r.t+(provaUntried(o.r,rateOf(o.r.k))?' ligger redan i Prova':' finns redan i Kokboken'));return;}
        toastUndo(o.r.t+(wish?' önskad':'')+(o.dup?'':o.r.untested?(wish?' och lagd i Prova':' lagd i Prova'):(wish?' och sparad i Kokboken':' sparad i Kokboken')),()=>{if(!o.dup){home.rec=home.rec.filter(z=>z!==o.r);saveHome('rec');try{rkVer++;}catch(e){}}if(w){home.soon=JSON.parse(snapS);saveHome('soon',true);}keepScroll(render);});};
      if(L.st==='load'){toast('Läser in …');L.p.then(done);}else done();}
    else if(b.dataset.plrec!==undefined){if(!canWrite){toast('Du kan bara läsa här');return;}const L=lk;bg.remove();
      const open=()=>{if(L.st==='ok')openRecipeAdd({pre:L.res,url:L.url,name:cap1(L.t||''),kok:true});else openRecipeAdd({srcLink:L.url,kok:true});};
      if(L.st==='load'){toast('Läser in receptet …');L.p.then(open);}else open();}});
  // Matsedeln: rätten läggs in direkt på dagen, med Ångra
  const plan=async S=>{const D=days[S.di];if(!S.dish){toast('Skriv vad ni ska äta');ta.focus();return;}
    const lo=S.dish.toLowerCase(),rc=pool().find(r=>String(r.t).trim().toLowerCase()===lo);const name=rc?kbName(rc):S.dish;
    const old=getWeek(D.y,D.w),snap=old?{m:old.m.map(a=>[...a]),n:{...(old.n||{})},tag:old.tag||'',f:old.f||{}}:null;const rep=D.mains.length&&mode==='byt';
    bg.remove();
    try{await addMealTo(D.y,D.w,D.d,name,rc&&rc.rv,{mode:rep?'replace':'add',ml:rc&&rc.link||''});keepScroll(render);
      toastUndo(name+' på '+D.long+(D.mains.length?(rep?' i stället för '+D.mains.join(' / '):' som andra rätt'):''),async()=>{try{await writeWeek(D.y,D.w,snap?snap.m:[],snap?snap.n:{},snap?snap.tag:'',snap?snap.f:{});keepScroll(render);}catch(e){toast(errMsg(e),4000);}});}
    catch(e){toast(errMsg(e),4000);}};
  const add=(asText,stay,openIt)=>{let nz=ta.value.split('\n').map(x=>x.trim()).filter(Boolean);
    if(openIt&&!nz.length){if(!canWrite){toast('Du kan bara läsa här');return;}bg.remove();const l={id:uid(),t:'Anteckning',kind:'note',txt:'',items:[],nw:1};home.lists.push(l);lkTodoEnsure().items.push({id:uid(),t:'',ln:l.id});saveHome('lists');lkNoteFocus=true;go('lista-'+l.id);return;}
    if(!nz.length){ta.focus();return;}
    if(!canWrite){toast('Du kan bara läsa här');return;}
    const S=parse();if(cur==='mat'&&!asText){if(S.di==null){toast('Välj en dag');return;}plan(S);return;}
    if(S.url&&!asText){const p=bg.querySelector('.pl-lkr');if(p){p.click();return;}} // en länk: ↑ och Enter gör det förvalda (Lägg i Prova eller Önska den)
    const dest=cur==='mat'?'kop':cur; // en länk "som text" när Matsedeln är vald hamnar i Att köpa
    if(dest!=='note'&&!S.url)nz=plSplit(ta.value);
    // Enter: saken sparas och rutan töms, så att man kan skriva nästa
    if(stay&&dest!=='note'){ta.value='';grow();draw();ta.focus();}else bg.remove();const rer=()=>keepScroll(render);
    // Anteckning: ↑ sparar den (med Ångra), Öppna arket sparar och öppnar den
    if(dest==='note'){const l={id:uid(),t:nz[0].slice(0,60),kind:'note',txt:nz.slice(1).join('\n').slice(0,20000),items:[]};home.lists.push(l);lkTodoEnsure().items.push({id:uid(),t:'',ln:l.id});saveHome('lists');
      if(openIt){go('lista-'+l.id);return;}rer();
      toastUndo(l.t+' sparad bland anteckningarna',()=>{home.lists=home.lists.filter(x=>x.id!==l.id);const T0=lkTodoEnsure();T0.items=T0.items.filter(i=>i.ln!==l.id);saveHome('lists');rer();});return;}
    // Önska: varje rad eller sak med komma blir en önskan (en länk blir en önskan med länken), med Ångra
    if(dest==='onska'){const ids=[];const L=S.url&&lk&&lk.url===S.url?lk:null;
      for(const t of L?[cap1(L.t||L.host).slice(0,100)]:nz.map(t=>cap1(t).slice(0,100)))if(soonAdd(t,'',{w:1,...(L?{link:L.url}:{})}))ids.push(home.soon[home.soon.length-1].id);
      if(!ids.length)return;saveHome('soon',true);rer();const t0=home.soon.find(x=>x.id===ids[0]).t;
      toastUndo(ids.length>1?ids.length+' önskningar på önskelistan':t0+' lagd på önskelistan',()=>{home.soon=home.soon.filter(x=>!ids.includes(x.id));saveHome('soon');rer();});return;}
    smSave(nz.map(t=>({t,dest})),rer,true);
    if(nz.length>1){const x=T.find(z=>z.k===dest);const s=document.querySelector('.toast.act>span');if(s&&x)s.textContent=nz.length+' saker i '+x.t;}};
  bg.querySelector('#plGo').onclick=()=>add();
  {const k=bg.querySelector('#plArk');k.onpointerdown=e=>e.preventDefault();k.onclick=()=>add(false,false,true);}
  bg.querySelectorAll('[data-pm]').forEach(b=>b.onclick=()=>{bg.remove();more[+b.dataset.pm][2]();});
  bg.querySelectorAll('[data-pc]').forEach(b=>b.onclick=()=>{bg.remove();if(b.dataset.pc==='arkiv')go('arkiv');else openTheme();});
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
// Genvägarna under rutan: bakåt hamnar på fliken de hör till (Prova → Kokboken, Inköp och Frysen → Listor, Önskelistan → Matsedel),
// inte på sidan man råkade stå på. Historiken blir … → fliken → sidan (bladets eget historiksteg återanvänds om det finns).
function plGo(parent,h){const c=curHash();if(c===parent||c===h){go(h);return;}
  histDrop();try{history.replaceState(history.state,'','#'+parent);}catch(e){go(h);return;}
  go(h);const t=navStack[navStack.length-1];if(t&&t.h===parent)t.y=0;}
