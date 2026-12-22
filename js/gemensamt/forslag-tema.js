/* Veckoförslag och temaval */
function holMood(y,w,d){const f=festFor(y,w,d,getWeek(y,w));const nm=((f&&f.t)||(editing&&editing.days[d].fest&&editing.days[d].fest.t)||'').toLowerCase();if(!nm)return null;
  if(/julafton|juldagen|annandag jul/.test(nm))return {rx:new RegExp(JUL_RX.source+'|skinka|köttbullar|revben|sill|gravad','i'),news:JUL_NEW,lbl:'🎄 Julmat · '+(f&&f.t||'jul')};
  if(/nyårsafton/.test(nm))return {rx:FESTIVE_RX,news:NEW_DISHES.filter(n=>FESTIVE_RX.test(n[0])),lbl:'🎆 Nyårsmiddag'};
  if(/påskafton|påskdagen|annandag påsk/.test(nm))return {rx:/lamm|ägg|sill|lax|gravad|påsk|janssons|rökt|skinka/i,news:PASK_NEW,lbl:'🐣 Påskmat · '+f.t};
  if(/midsommarafton/.test(nm))return {rx:/sill|nypotatis|gravad|lax|jordgubb|räk|midsommar|rökt/i,news:MID_NEW,lbl:'🌸 Midsommarmat'};
  return null;}
function mGroups(){const am=allMeals();if(mGroups.c&&mGroups.c.am===am)return mGroups.c.g;const g=groupDishes(am.filter(x=>x.s==='m'));mGroups.c={am,g};return g;}
function suggCtx(y,w){const groups=mGroups();return {y,w,mon:isoMonday(y,w),groups,gm:new Map(groups.map(g=>[g.key,g]))};}
function suggPick(ctx,d,kind,T,cats){
  const {y,w,mon,groups,gm}=ctx;const fo=festOK(d);
  if(kind!=='new'&&holMealOn(addDays(mon,d).toISOString().slice(0,10)))return null;
  const liked=g=>{const r=rateOf(g.key);return r==='fav'||r==='ok'||kidLiked(g.key);};
  const base=g=>okSuggest(g)&&!NOSUGGEST.test(g.t)&&!['rest','hos','snabb'].includes(g.k)&&rateOf(g.key)!=='no'&&kidOf(g.key)!=='no';
  const pick1=a=>a.length?a[Math.floor(Math.random()*a.length)]:null;
  const mk=(g,kd,extra)=>g?{key:g.key||famOf(g.t).key,t:g.t,c:g.c||'',kind:kd,...(extra||{})}:null;
  if(kind==='fest'||kind==='sun'||kind==='hol'){
    const jul=d===6&&julTime(addDays(mon,d));
    const md=kind==='hol'?holMood(y,w,d):d===5?{rx:FESTIVE_RX,news:NEW_DISHES.filter(n=>FESTIVE_RX.test(n[0])),lbl:'🎉 Festligare lördag'}:{rx:jul?new RegExp(SUN_RX.source+'|'+JUL_RX.source,'i'):SUN_RX,news:jul?JUL_NEW:SUN_NEW,lbl:jul?'🎄 Juligt söndagsmys':'🍽️ Söndagsklassiker'};
    const hist=groups.filter(g=>base(g)&&md.rx.test(g.t)&&fo(g)&&!T.has(g.key)&&!(g.last&&weekAge(g.last)<3)).map(g=>({g,s:Math.log(1+g.n)+(rateOf(g.key)==='fav'?3:liked(g)?1.5:0)+Math.random()*2})).sort((a,b)=>b.s-a.s).slice(0,4);
    if(hist.length)return mk(pick1(hist).g,kind,{lbl:md.lbl});
    const n=pick1(md.news.filter(n=>{const k=famOf(n[0]).key;return !gm.has(k)&&!T.has(k)&&fo({t:n[0],c:n[1]});}));
    if(n)return mk({t:n[0],c:n[1]},'new',{lbl:'✨ Ny '+(kind==='fest'?'festrätt':kind==='hol'?'högtidsrätt':'söndagsrätt')+' · aldrig lagat',link:true});}
  if(kind==='new'){const n=pick1(newIdeaPool().filter(x=>!T.has(famOf(x.t).key)&&fo(x)));if(n)return mk(n,'new',{lbl:'✨ Ny · aldrig lagat',link:true});}
  if(kind==='old'){const g=pick1(groups.filter(g=>base(g)&&liked(g)&&fo(g)&&!T.has(g.key)&&weekAge(g.last)>52));if(g)return mk(g,'old',{lbl:'🕰️ Bortglömd · senast för '+Math.round(weekAge(g.last)/4.33)+' mån sedan'});}
  const M=thuDate(y,w).getMonth();
  const favs=groups.filter(g=>base(g)&&rateOf(g.key)==='fav'&&fo(g)&&!T.has(g.key)&&!(g.last&&weekAge(g.last)<3)).map(g=>({g,s:(kidOf(g.key)==='yum'?1.5:0)+Math.min(g.all.filter(x=>Math.abs(weekMonth(x.y,x.w)-M)%11<=1).length,4)+Math.min(weekAge(g.last),30)/10-(cats[g.c]||0)*2.5+Math.random()*4})).sort((a,b)=>b.s-a.s);
  if(favs.length){const f=favs[Math.floor(Math.random()*Math.min(3,favs.length))].g;return mk(f,'fav',{lbl:'❤️ Favorit'+(f.last?' · senast för '+Math.max(1,weekAge(f.last))+' v sedan':'')});}
  return mk(pick1(groups.filter(g=>base(g)&&liked(g)&&fo(g)&&!T.has(g.key)&&!(g.last&&weekAge(g.last)<3))),'fav',{lbl:'👍 Bra'});
}
// fyller tomma dagar (eller byter förslag) i pågående veckoplanering
function autoSuggest(onlyDay){
  if(!editing||!canWrite)return 0;const {y,w}=editing;const cur=y===NOW.y&&w===NOW.w;const td=(today.getDay()+6)%7;
  const mRows=d=>editing.days[d].rows.filter(r=>r.s==='m');
  const isEmpty=d=>mRows(d).every(r=>!(r.full??r.t).trim());const isSug=d=>mRows(d).some(r=>r.sug);
  const targets=onlyDay!==undefined?[onlyDay]:[0,1,2,3,4,5,6].filter(d=>(!cur||d>=td)&&!holMealOn(addDays(isoMonday(y,w),d).toISOString().slice(0,10))&&!bigDay(y,w,d)&&(isEmpty(d)||mRows(d).some(r=>r.sug&&!r.sug.ok)));
  if(!targets.length)return 0;const ctx=suggCtx(y,w);
  const T=new Set();editing.days.forEach((D,d)=>{if(targets.includes(d))return;D.rows.filter(r=>r.s==='m').forEach(r=>{const t=(r.full??r.t).trim();if(t)T.add(famOf(t).key);});});
  const isHolX=d=>!!holMood(y,w,d);const kd={};const free=targets.filter(d=>d<5&&!isHolX(d)).sort(()=>Math.random()-.5);
  const isHol=d=>!!holMood(y,w,d);
  for(const d of targets)kd[d]=isHol(d)?'hol':d===5?'fest':d===6?'sun':'fav';
  if(onlyDay!==undefined){const old=mRows(onlyDay).find(r=>r.sug);if(onlyDay<5&&!isHolX(onlyDay)){if(old&&old.sug.kind==='new')kd[onlyDay]='new';else if(old&&old.sug.kind==='old')kd[onlyDay]='old';}}
  else{if(free.length>=3){kd[free[0]]='new';kd[free[1]]='old';}else if(free.length===2)kd[free[0]]='new';}
  const cats={};let n=0;
  for(const d of targets){const g=suggPick(ctx,d,kd[d],T,cats);if(!g)continue;
    const D=editing.days[d];D.rows=D.rows.filter(r=>r.s!=='m'||!r.sug);
    const r=fillDay(d,g.t,g.c);r.sug={kind:g.kind,lbl:g.lbl,link:!!g.link};T.add(g.key);cats[g.c]=(cats[g.c]||0)+1;n++;}
  return n;}
function onSwipe(el,left,right,skip){if(!el)return;let x0=null,y0=0,t0=0;
  el.addEventListener('touchstart',e=>{x0=null;if(e.touches.length!==1||(skip&&e.target.closest(skip)))return;x0=e.touches[0].clientX;y0=e.touches[0].clientY;t0=Date.now();},{passive:true});
  el.addEventListener('touchend',e=>{if(x0===null)return;const t=e.changedTouches[0];const dx=t.clientX-x0,dy=t.clientY-y0;x0=null;
    if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.3&&Date.now()-t0<1000){if(dx<0)left();else right();}},{passive:true});}

function setHomeWeek(y,w,dir){homeWeek={y,w};const th=thuDate(y,w);route.y=th.getFullYear();route.m=th.getMonth();slideDir=dir||'';}
let slideDir='',chipsLeft=null,calPick=null,calMode='v';try{calMode=localStorage.getItem('matsedel-cal')==='m'?'m':'v';}catch(e){}

// Inställningar: en kort lista med undersidor (Tema, Vem är du?, Säkerhetskopia)
const stRow=(ic,t,s,a)=>`<button type="button" class="st-row" ${a}><span class="st-ic">${ic}</span><span class="st-t"><b>${t}</b><small>${s}</small></span><span class="st-ch">›</span></button>`;
const stBack=t=>`<h2 class="st-h2"><button type="button" class="st-back" data-stback aria-label="Tillbaka till Inställningar">‹</button>${t}</h2>`;
function stBind(bg){bg.addEventListener('click',e=>{if(e.target.closest('[data-stback]')){bg.remove();openTheme();}});}
function themeLabel(){if(themePref==='auto')return 'Följer årstiden';const x=THEMES[themePref];return x?x[1].replace(/tema$/,'')+' · valt av dig':'Valt av dig';}
function bkSub(){const w=bkWhen(bkTs());return w==='Ingen säkerhetskopia än'?w:'Senast '+w;}
function openTheme(){
  const bg=sheet(`<h2>Inställningar</h2>
  <div class="st-g">Utseende</div><div class="st-list">${stRow('🎨','Tema',esc(themeLabel()),'data-st="tema"')}</div>
  ${canWrite&&typeof rkCaseList==='function'&&rkCaseList().length?`<div class="st-g">Kokboken</div><div class="st-list">${stRow('📖','Rätta receptnamn',rkCaseList().length+' recept har Versaler Som På Engelska','data-st="cf"')}</div>`:''}
  <div class="st-g">Säkerhetskopia</div><div class="st-list">${stRow('💾','Säkerhetskopia',esc(bkSub()),'data-st="bk"')}</div>
  <button type="button" class="st-more" data-st="fam">Familj och enhet ›</button>`,'Inställningar');
  bg.addEventListener('click',e=>{const b=e.target.closest('[data-st]');if(!b)return;bg.remove();({tema:openThemePage,bk:openBackup,fam:openFamPage,cf:openCaseFix})[b.dataset.st]();});
}
// Familj och enhet: det man fyller i en gång (Vem är du?, Familjesynk), undanstoppat från Inställningar
function openFamPage(){const sy=typeof syOn==='function'&&syOn();
  const bg=sheet(`<h2 class="st-h2"><button type="button" class="st-back" data-stback aria-label="Tillbaka till Inställningar">‹</button>Familj och enhet</h2><div class="st-list">${fbUser?'':stRow('👤','Vem är du?','Den här enheten: '+esc(VEM[meId]||'inte vald'),'data-fm="vem"')}${stRow('👨‍👩‍👧','Familjesynk',sy?'På · delar med familjen':'Av','data-fm="sy"')}</div>`,'Familj och enhet');stBind(bg);
  bg.addEventListener('click',e=>{const b=e.target.closest('[data-fm]');if(!b)return;bg.remove();({vem:openVemPage,sy:openSyncPage})[b.dataset.fm]();});}
function openSyncPage(){const bg=sheet(`<h2 class="st-h2"><button type="button" class="st-back" data-famback aria-label="Tillbaka">‹</button>Familjesynk</h2><div id="syBox"></div>`,'Familjesynk');
  bg.addEventListener('click',e=>{if(e.target.closest('[data-famback]')){bg.remove();openFamPage();}});syBox(bg.querySelector('#syBox'));}
function openThemePage(){
  let sea=themePref==='auto'?(document.body.dataset.season||'jul'):themePref;if(!VARIANTS[sea])sea='jul';
  const bg=sheet(`${stBack('Tema')}<div id="thBody"></div>`,'Tema');stBind(bg);
  const save=()=>{try{localStorage.setItem('matsedel-varianter',JSON.stringify(variantPref));localStorage.setItem('matsedel-tema',themePref)}catch(e){}applyTheme();render();draw();};
  const draw=()=>{const auto=themePref==='auto';const body=bg.querySelector('#thBody');
    body.innerHTML=`<div class="st-list"><div class="st-row st-sw"><span class="st-ic">🗓️</span><span class="st-t"><b>Följ årstiden</b><small>Byts automatiskt. Högtider går alltid före.</small></span><button type="button" class="st-tog${auto?' on':''}" role="switch" aria-checked="${auto}" aria-label="Följ årstiden" id="thAuto"></button></div></div>
    ${auto?'':`<div class="st-g">Välj själv</div><div class="st-list"><div class="st-chips">${Object.entries(THEMES).map(([k,[e,n]])=>`<button type="button" class="${k===themePref?'on':''}" data-se="${k}">${e} ${n.replace(/tema$/,'')}</button>`).join('')}</div></div>`}
    <div class="st-prev st-prev2"><div class="st-pd">${typeof HD_SYM!=='undefined'?`<svg class="st-psym" viewBox="0 0 120 120" aria-hidden="true"><path d="${HD_SYM[hdSymKey()]}"/></svg>`:''}<div class="st-phi">Hej!</div><div class="st-pt">Matsedel</div></div><div class="st-pc">Så här ser sidhuvudet ut med temat.</div></div>
    ${auto?'<div class="st-hint">Stäng av om du vill välja årstid själv.</div>':''}`;
    body.querySelector('#thAuto').onclick=()=>{if(themePref==='auto'){themePref=sea;variantPref[sea]=variantPref[sea]||VARIANTS[sea][0][0];}else themePref='auto';save();};
    body.querySelectorAll('[data-se]').forEach(b=>b.onclick=()=>{sea=b.dataset.se;themePref=sea;save();});
    body.querySelectorAll('[data-pickv]').forEach(b=>b.onclick=()=>{variantPref[sea]=b.dataset.pickv;themePref=sea;save();});};
  draw();
}
function openVemPage(){
  const bg=sheet(`${stBack('Vem är du?')}<div id="vemBox"></div>`,'Vem är du?');bg.addEventListener('click',e=>{if(e.target.closest('[data-stback]')){bg.remove();openFamPage();}});vemBox(bg.querySelector('#vemBox'));
}
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g){e.preventDefault();if(g.hasAttribute('data-rep'))goReplace(g.dataset.go);else go(g.dataset.go);}});
document.querySelectorAll('.tabbar button[data-tab]').forEach(b=>b.onclick=()=>{if(typeof edDirty==='function'&&edDirty()){edAsk(()=>b.onclick());return;}histDrop();editing=null;document.querySelectorAll('.sheetbg').forEach(x=>{x._popped=true;x.remove();});if(b.dataset.tab==='vecka'){try{calMode='v';homeWeek={...NOW};wkSel=(today.getDay()+6)%7;wkSelKey=NOW.y+'-'+NOW.w;calPick=null;}catch(e){}}go(b.dataset.tab==='hogtid'&&typeof holTabHash==='function'?holTabHash():b.dataset.tab);});
$('#backBtn').onclick=back;
setTimeout(updateBkDot,1500);setInterval(updateBkDot,60000);
window.addEventListener('hashchange',parseHash);
applyTheme();

const PH_VARS={
 't.ex. På måndag tacos och på söndag pannkakor till lunch och lax till middag':['t.ex. På tisdag fiskgratäng och på fredag korv stroganoff','t.ex. På torsdag pyttipanna och på lördag lasagne','t.ex. Onsdag soppa till lunch och kycklinggryta till middag','t.ex. På söndag pannkakor till lunch och rostbiff till middag'],
 'Vad firar ni? t.ex. Mormors födelsedag':['Vad firar ni? t.ex. Bröllopsdagen','Vad firar ni? t.ex. Farfars namnsdag','Vad firar ni? t.ex. Kalas för Maja','Vad firar ni? t.ex. Första snön'],
 'Notering (t.ex. hämta paket, gäster)':['Notering (t.ex. träning kl. 18, sen middag)','Notering (t.ex. gäster på lördag)','Notering (t.ex. barnen hos mormor)','Notering (t.ex. handla mjölk på vägen hem)'],
 'Att förbereda, t.ex. tina köttfärs':['Att förbereda, t.ex. ta fram fläskfilé ur frysen','Att förbereda, t.ex. blötlägga bönor','Att förbereda, t.ex. marinera kycklingen','Att förbereda, t.ex. koka ris i förväg'],
 'Huvudrätt, t.ex. Fläskytterfilé':['Huvudrätt, t.ex. Lasagne','Huvudrätt, t.ex. Fiskgratäng','Huvudrätt, t.ex. Köttbullar','Huvudrätt, t.ex. Kycklinggryta','Huvudrätt, t.ex. Tacos'],
 '📝 Anteckning, t.ex. dubbel sats sås':['📝 Anteckning, t.ex. gäster, gör extra','📝 Anteckning, t.ex. baka bröd i förväg','📝 Anteckning, t.ex. ta fram smör i tid','📝 Anteckning, t.ex. barnen gillar den milda'],
 'Anteckning, t.ex. dubbel sats sås':['Anteckning, t.ex. gäster, gör extra','Anteckning, t.ex. baka bröd i förväg','Anteckning, t.ex. ta fram smör i tid','Anteckning, t.ex. barnen gillar den milda'],
 'Vad blir det? T.ex. fläskstek med potatis, broccoli och gravy':['Vad blir det? T.ex. fiskgratäng med dillpotatis och sallad','Vad blir det? T.ex. köttbullar med potatismos, gräddsås och lingon','Vad blir det? T.ex. kyckling med ris, wokade grönsaker och currysås','Vad blir det? T.ex. pasta med köttfärssås och riven ost'],
 '+ Lägg till… t.ex. 2 pkt korvbröd':['+ Lägg till… t.ex. 1 kg potatis','+ Lägg till… t.ex. 3 paket pasta','+ Lägg till… t.ex. 2 liter mjölk','+ Lägg till… t.ex. 1 burk kokosmjölk'],
 '+ Lägg till på listan… t.ex. 2 burkar krossade tomater':['+ Lägg till på listan… t.ex. 500 g köttfärs','+ Lägg till på listan… t.ex. 1 kg potatis','+ Lägg till på listan… t.ex. 2 paket tortillabröd','+ Lägg till på listan… t.ex. 1 gul lök'],
 't.ex. Thai röd curry':['t.ex. Pad thai','t.ex. Chili','t.ex. Fiskgryta','t.ex. Lasagne'],
 't.ex. såg på Instagram, utan koriander':['t.ex. från morfars kokbok','t.ex. testa till helgen, utan sellerirot','t.ex. såg hos grannen, fråga om receptet','t.ex. kan göras dagen innan'],
 'Eget tema, t.ex. Grillvecka':['Eget tema, t.ex. Soppvecka','Eget tema, t.ex. Vegovecka','Eget tema, t.ex. Pastavecka','Eget tema, t.ex. Veckan med rester'],
 't.ex. 30 min':['t.ex. 45 min','t.ex. 1 timme','t.ex. 20 min'],
 't.ex. Nagi s. 73':['t.ex. Mormors receptbok','t.ex. Kokboken s. 52','t.ex. Familjens receptsamling s. 12'],
 'Sök i kokboken':['Sök bland recepten','Sök efter en rätt','Sök, t.ex. lax eller gryta'],
 't.ex. Kycklinggryta':['t.ex. Fiskgryta','t.ex. Tacos','t.ex. Pannkakor','t.ex. Köttfärssås']};
function phHash(s){let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return Math.abs(h);}
function varyPh(){const bucket=Math.floor(Date.now()/90000);document.querySelectorAll('[placeholder]').forEach(el=>{if(el.dataset.phv)return;const o=el.getAttribute('placeholder');const v=PH_VARS[o];if(!v)return;el.dataset.phv='1';const all=[o,...v];el.setAttribute('placeholder',all[Math.floor(Math.random()*all.length)]);});}
try{let _vt=0;new MutationObserver(()=>{if(_vt)return;_vt=setTimeout(()=>{_vt=0;varyPh();},250);}).observe(document.body,{childList:true,subtree:true});varyPh();}catch(e){}

function splitSlash(t,known){if(!t.includes('/'))return null;const parts=t.split(/\s*\/\s*/).map(p=>p.trim()).filter(Boolean);if(parts.length<2)return null;
  if(/\s(med|w\.|with|i|in)\s|\s-\s|\+/i.test(parts[0]))return null;if(parts.some(p=>p.length<4))return null;
  if(!parts.some(p=>known.has(famOf(p).key)))return null;return parts;}
function catFor0(p,c){const g=guessCat(p);return g||c;}
