/* Matsedel: redigera en vecka */
/* Högtidsdagar i veckoplaneringen */
const BIG_DAYS=[[/julafton/i,'Julafton','🎄','jul'],[/nyårsafton/i,'Nyårsafton','🎆','nyår'],[/påskafton/i,'Påskafton','🐣','påsk'],[/midsommarafton/i,'Midsommarafton','🌸','midsommar']];
const ADVENT_FIKA=['Lussekatter','Pepparkakor','Saffranskladdkaka'];
function bigDay(y,w,d){const dt=addDays(isoMonday(y,w),d);const h=holidays(dt.getUTCFullYear())[mdOf(dt)];const f=festFor(y,w,d,getWeek(y,w));const nm=(h?h[1]:'')+' '+((f&&f.t)||'');
  const b=BIG_DAYS.find(z=>z[0].test(nm));return b?{name:b[1],ic:b[2],word:b[3]}:null;}
function adventName(dt){const m=dt.getUTCMonth(),n=dt.getUTCDate();if(dt.getUTCDay()!==0||!((m===10&&n>=27)||(m===11&&n<=24)))return '';
  const x=new Date(Date.UTC(dt.getUTCFullYear(),11,24));x.setUTCDate(24-x.getUTCDay());const nr=4-Math.round((x-dt)/6048e5);return ['Första','Andra','Tredje','Fjärde'][nr-1]+' advent';}
// fasta festförslag: de tre första som inte redan står i veckan visas, resten tar över om någon används
const BIG_SUGG={
  jul:[['Julskinka med senapsgriljering','fl'],['Gravad lax med hovmästarsås','f'],['Revbensspjäll med rödkål','fl'],['Janssons frestelse','f'],['Julbord med sill och köttbullar','fl'],['Helstekt fläskkarré med äppelsky','fl']],
  nyår:[['Oxfilé med rödvinssås och potatisgratäng','n'],['Hummersoppa','f'],['Råbiff med pommes frites','n'],['Pilgrimsmusslor med blomkålspuré','f'],['Hjortstek med kantarellsås','n'],['Ankbröst med portvinssås','k']],
  påsk:[['Lammstek med vitlök och rosmarin','n'],['Gravad lax med dillstuvad potatis','f'],['Påskbuffé med sill, ägg och lax','f'],['Lammracks med potatisgratäng','n'],['Ägghalvor med räkor och löjrom','f'],['Vårkyckling med färskpotatis','k']],
  midsommar:[['Sill med nypotatis och gräddfil','f'],['Grillad lax med färskpotatis och romsås','f'],['Midsommartårta med jordgubbar','v'],['Västerbottensostpaj med löjrom','v'],['Grillad entrecôte med bearnaisesås','n'],['Räkor med aioli och bröd','f']]};
function bigDaySugg(word){const used=new Set(editing.days.flatMap(D=>D.rows.map(r=>famOf(r.full??r.t??'').key)));
  return (BIG_SUGG[word]||[]).filter(([t])=>!used.has(famOf(t).key)).slice(0,3).map(([t,c])=>({t,c}));}
// spara veckan och gå till högtidsplaneringen för dagen
function edOpenHol(d){const {y,w}=editing;const iso=addDays(isoMonday(y,w),d).toISOString().slice(0,10);const hm=holMealOn(iso);const big=bigDay(y,w,d);
  saveEdit(()=>{if(hm){holOccH=hm.H.id;holOcc=hm.m.id;holOccName=hm.m.t.toLowerCase();holDet=true;holMoveMode=false;holMemEdit=false;holFold.clear();holTab='food';go('hogtid-'+hm.H.id);return;}
    const c=big&&holCatList().find(c=>!c.L[0].bd&&(c.L[0].ic===big.ic||c.L[0].t.toLowerCase().includes(big.word)));if(c)holGoDay(c.L,iso,'- '+big.name);else go('hogtider');});}

/* Osparade ändringar: veckan jämförs (som den skulle sparas) med hur den såg ut när planeringen öppnades.
   Flikraden, go() och telefonens bakåtknapp frågar med edAsk innan ändringarna kastas. */
function edSnap(){if(!editing)return '';const keep=editing.days;try{editing.days=JSON.parse(JSON.stringify(keep));for(const D of editing.days)D.rows=D.rows.filter(r=>!(r.s==='m'&&r.sug&&!r.sug.ok));return JSON.stringify(editingToWeek());}catch(e){return '';}finally{editing.days=keep;}}
function edDirty(){return !!(editing&&editing.snap&&!editing._skip&&canWrite&&edSnap()!==editing.snap);}
function edAsk(onDiscard,onSaved){if(document.querySelector('.ed-ask'))return;const day=editing&&editing.only!==null;
  const bg=sheetModal(`<h2>Spara ändringarna?</h2><p class="hint">Du har ändrat i ${day?'dagen':'veckan'} men inte sparat.</p><div class="tagbtns"><button class="btn" id="edaNo">Släng</button><button class="btn" data-close>Fortsätt planera</button><button class="btn primary" id="edaYes">Spara</button></div>`,'Spara ändringarna?');bg.classList.add('ed-ask');
  bg.querySelector('#edaNo').onclick=()=>{bg.remove();if(editing)editing._skip=true;onDiscard();};
  bg.querySelector('#edaYes').onclick=()=>{bg.remove();const wasDay=day;saveEdit(()=>{toast(wasDay?'Dagen är sparad':'Veckan är sparad');(onSaved||onDiscard)();});};}

function startEdit(y,w,only){
  const prevEd=editing;const W=getWeek(y,w);
  editScroll=window.scrollY;
  editing={y,w,only:only??null,tag:(W&&W.tag)||'',before:new Set((W?W.m:[]).filter(x=>x[1]==='m').map(x=>x[2].toLowerCase())),
    days:[...Array(7)].map((_,d)=>{const f=festFor(y,w,d,W,true);return {note:(W&&W.n&&W.n[d])||'',fest:f?{...f}:null,hadRep:!!(f&&f.rep),
      rows:(W?W.m.filter(x=>x[0]===d):[]).map(x=>({s:x[1],t:x[2],c:x[3]||'',k:x[4]||'',n:x[5]||'',tb:[...(x[6]||[])],sa:[...(x[7]||[])],gr:[...(x[8]||[])],ml:x[9]||'',mn:x[10]||'',iu:x[11]||null,iu0:x[11]||null,pi:x[12]||0,t0:x[2],auto:true}))};})};
  editing.iuRows=editing.days.flatMap((D,d)=>D.rows.filter(r=>r.iu0).map(r=>({r,d})));
  for(const d of editing.days)if(!d.rows.some(r=>r.s==='m'))d.rows.unshift({s:'m',t:'',c:'',k:'',tb:[],sa:[],gr:[],auto:true});
  if(prevEd&&prevEd._layer&&!prevEd._popped)editing._layer=true;else{editing._layer=true;layerOpen();}
  if(editing.only===null&&canWrite&&!prevEd)autoSuggest();
  editing.snap=edSnap();
  render();window.scrollTo(0,0);updateBack();
}

function weekCats(){const c={};if(!editing)return c;for(const D of editing.days)for(const r of D.rows)if(r.s==='m'&&r.t.trim()){const k=r.c||guessCat(r.t);c[k]=(c[k]||0)+1;}return c;}
const JUL_RX=/jul|julmust|skinka|prinskorv|janssons|revbensspjäll|lutfisk|risgrynsgröt|gröt|rödkål|grönkål|långkål|sylta|dopp i grytan|vörtbröd|saffran|gravad lax|kålpudding|pepparkak|glögg|lussekatt|lingon/i;
const SUN_RX=/stek|gryta|kalops|köttbullar|pannbiff|lasagne|helstekt|ugnsstekt kyckling|kyckling i ugn|sunday|roast|fläskfilé|fläskytterfil|pulled|gratäng|cottage pie|shepherd|wallenberg|ossobuco|boeuf|bourguignon|coq au vin|carbonnade|lammstek|rostbiff|stuvning|skomakarlåda|kåldolm|janssons|pot roast|grytstek|älg|vilt|långkok|högrev|pannkak|paj\b/i;
const JUL_NEW=[['Julmustkyckling','k'],['Julmustglaserad fläskkarré med rödkål','fl'],['Janssons frestelse med prinskorv','fl'],['Julskinkpaj med senapskräm','fl'],['Köttbullar med rödkål och potatismos','n'],['Grönkålssoppa med ägghalvor','v'],['Julig pyttipanna med rödbetor','fl'],['Ugnsbakad lax med pepparrotssås','f'],['Kålpudding med lingon och gräddsås','n'],['Revbensspjäll med senap och rödkål','fl'],['Dopp i grytan med vörtbröd','fl'],['Julkorv med stuvad grönkål','fl'],['Risgrynsgröt med skinksmörgås','fl']];
const SUN_NEW=[['Söndagsstek med gräddsås och gelé','n'],['Helstekt kyckling med rotfrukter','k'],['Kalops med rödbetor','n'],['Boeuf bourguignon med potatismos','n'],['Fläskfilé i ugn med kantarellsås','fl'],['Långkok på högrev med polenta','n'],['Kåldolmar med gräddsås','n'],['Coq au vin med potatismos','k'],['Skomakarlåda med pommes duchesse','n'],['Lammstek med rosmarinpotatis','n']];
function julTime(dt){const m=dt.getUTCMonth(),d=dt.getUTCDate();return (m===10&&d>=27)||m===11||(m===0&&d<=6);}
function moodBoost(t,d){if(d===null||d===undefined||!editing)return 0;const dt=addDays(isoMonday(editing.y,editing.w),d);let b=0;if(d===6&&SUN_RX.test(t))b+=3;if(julTime(dt)&&JUL_RX.test(t))b+=3;return b;}
function moodSugHTML(d,dt,ctx){const inWeek=ctx?ctx.keys:new Set(editing.days.flatMap(D=>D.rows.map(r=>famOf(r.t||'').key)));const known=new Set(allMeals().map(x=>famOf(x.t).key));
  const groups=mainGroups().filter(okSuggest).filter(g=>!inWeek.has(g.key));
  const shuffle=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(x=>x[1]);
  const sect=(lbl,rx,news,cls)=>{const hist=groups.filter(g=>rx.test(g.t)).map(g=>({g,s:Math.log(1+g.n)+(rateOf(g.key)==='fav'?2:0)+Math.random()*2})).sort((a,b)=>b.s-a.s).slice(0,5).map(o=>[o.g.t,o.g.c,false]);
    const nw=shuffle(news.filter(n=>!known.has(famOf(n[0]).key))).slice(0,hist.length>=4?2:4).map(n=>[n[0],n[1],true]);const all=[...hist,...nw];if(!all.length)return '';
    return `<div class="ps-l">${lbl}</div><div class="wrapchips" style="margin-bottom:10px">${all.map(([t,c,isNew])=>isNew?`<span class="chipw"><button class="chip ${cls}" data-moodpick="${esc(t)}" data-c="${c||''}">${esc(t)} <span class="newtag">ny</span></button>${gLink(t)}</span>`:`<button class="chip ${cls}" data-moodpick="${esc(t)}" data-c="${c||''}">${esc(t)}</button>`).join('')}</div>`;};
  let h='';if(julTime(dt))h+=sect('🎄 Juligt',JUL_RX,JUL_NEW,'mchip-jul');if(d===6)h+=sect('🕯️ Söndagsmiddag',SUN_RX,SUN_NEW,'mchip-sun');
  if(d===5){const fest=groups.filter(g=>FESTIVE_RX.test(g.t)).slice(0,5);if(fest.length)h+=`<div class="ps-l">🥂 Lite festligare</div><div class="wrapchips" style="margin-bottom:10px">${fest.map(g=>`<button class="chip mchip-sun" data-moodpick="${esc(g.t)}" data-c="${g.c||''}">${esc(g.t)}</button>`).join('')}</div>`;}
  return h;}
function historySuggestions(n,filt,ctx){
  const M=thuDate(ctx?ctx.y:editing.y,ctx?ctx.w:editing.w).getMonth();const wc=ctx?ctx.cats:weekCats();const inWeek=ctx?ctx.names:new Set(editing.days.flatMap(D=>D.rows.map(r=>r.t.trim().toLowerCase())));const dayX=ctx?ctx.d:sbDay;
  let groups=mainGroups().filter(g=>!['rest','hos','snabb'].includes(g.k)&&g.c!=='ö'&&!NOSUGGEST.test(g.t)&&rateOf(g.key)!=='no'&&!inWeek.has(g.t.toLowerCase()));
  groups=groups.filter(festOK(dayX));if(filt&&filt.c)groups=groups.filter(g=>g.c===filt.c);if(filt&&filt.cs&&filt.cs.size)groups=groups.filter(g=>filt.cs.has(g.c));if(filt&&filt.k)groups=groups.filter(g=>g.k===filt.k);
  const scored=groups.map(g=>{const seas=g.all.filter(x=>Math.abs(weekMonth(x.y,x.w)-M)%11<=1).length;const age=weekAge(g.last);
    let sc=Math.log(1+g.n)*1.5+Math.min(seas,6)*0.8+(age<3?-15:age<8?-6:age>26?2:0)+(g.c&&!wc[g.c]?2:0)-(wc[g.c]||0)*1.5+(rateOf(g.key)==='fav'?2.5:0)+(kidOf(g.key)==='yum'?1:0)+moodBoost(g.t,dayX)+Math.random()*4;return {g,sc,seas,age};});
  scored.sort((a,b)=>b.sc-a.sc);return scored.slice(0,n);
}
const FP_DAYS={måndag:0,mån:0,tisdag:1,tis:1,onsdag:2,ons:2,torsdag:3,tors:3,fredag:4,fre:4,lördag:5,lör:5,söndag:6,sön:6};
function fpClean(t){let x=t.trim(),p;
  const pre=[/^[\s,.:;!–-]+/,/^(?:och|samt|sen|sedan|så|då|men|plus)\b\s*/i,/^(?:på|i|till)\s+(?=\S)/i,
    /^(?:jag|vi)\s+(?:vill|ska|skulle|kommer)\s+/i,/^(?:vill|ska|skulle|kommer|kan)\s+(?:jag|vi|ni)\s+/i,/^(?:gärna\s+|att\s+|vi\s+|ni\s+|ska\s+|kan\s+|nog\s+)+/i,
    /^(?:äta|ha|laga|göra|köra|testa|prova)\s+/i,/^(?:blir det|det blir|äter vi|kör vi|tar vi|lagar vi|gör vi|blir)\s+/i,/^(?:gärna|kanske|typ|lite)\s+/i];
  do{p=x;for(const r of pre)x=x.replace(r,'');}while(x!==p);
  do{p=x;x=x.replace(/[\s,.;:!?–-]+$/,'').replace(/\s+(?:och|samt|sen|sedan|så|på|i|till|men)$/i,'');}while(x!==p);
  return x?cap1(x).slice(0,120):'';}
function parseFreePlan(text){const out=[];if(!text||!text.trim())return out;
  const rx=/(?<![\wåäö])(måndag|tisdag|onsdag|torsdag|fredag|lördag|söndag|mån|tis|ons|tors|fre|lör|sön)(?:en|ens|ar|s)?(?![\wåäö])/gi;const ms=[...text.matchAll(rx)];if(!ms.length)return out;
  const lead=text.slice(0,ms[0].index);
  const post=!!fpClean(lead.replace(/(?:\b(?:till|som|för)\s+)?\b(?:lunch|middag|kvällsmat)(?:en)?\s*(?:på|i)?\s*$/i,'').replace(/\b(?:på|i)\s*$/i,''));
  const segs=ms.map(()=>''),pre=ms.map(()=>null);
  if(post){// "tacos på måndag, lasagne på tisdag"
    const sep=/\s*(?:[,.;]|\bsamt\b|\boch\b|\bsen\b|\bsedan\b)\s*/i;
    segs[0]=lead;
    for(let i=0;i<ms.length;i++){const a=ms[i].index+ms[i][0].length,b=i+1<ms.length?ms[i+1].index:text.length;let chunk=text.slice(a,b);
      if(i+1<ms.length){const m=chunk.match(sep);if(m){segs[i]+=' '+chunk.slice(0,m.index);segs[i+1]=chunk.slice(m.index+m[0].length);}else segs[i+1]=chunk;}
      else segs[i]+=' '+chunk;}
    for(let i=0;i<ms.length;i++)segs[i]=segs[i].replace(/\s*\b(?:på|i)\s*$/i,'');
    // put trailing "samt …" back in order: dish before day first, then text after
  }else{
    for(let i=0;i<ms.length;i++)segs[i]=text.slice(ms[i].index+ms[i][0].length,i+1<ms.length?ms[i+1].index:text.length);
    const tail=/(?:\b(?:till|som|för)\s+)?\b(lunch|middag|kvällsmat)(?:en)?\s*(?:på|i)?\s*$/i;
    {const t0=lead.match(tail);if(t0)pre[0]=/^lunch/i.test(t0[1])?'l':'m';}
    for(let i=0;i+1<segs.length;i++){const t=segs[i].match(tail);if(t){pre[i+1]=/^lunch/i.test(t[1])?'l':'m';segs[i]=segs[i].slice(0,t.index);}}}
  let wait=[];
  ms.forEach((m,i)=>{const d=FP_DAYS[m[1].toLowerCase()];const items=fpSlots(segs[i],pre[i]);
    if(!items.length){wait.push(d);return;}for(const dd of [...wait,d])for(const it of items)out.push({d:dd,...it});wait=[];});
  return out;}
const FP_FILL=/[.,;]?\s*(?:och\s+|sen\s+|samt\s+)?(?:fyll|lägg in favoriter på|fyll i)\s+(?:i\s+)?(?:de\s+|alla\s+)?(?:övriga|resten av|resterande|lediga|andra|tomma|resten)(?:\s+(?:av\s+)?(?:dagar(?:na)?|veckan))?(?:\s+med\s+(?:favoriter|förslag|favoriträtter))?[.!]?/i;
const FP_CLEAR=/\b(?:rensa|töm|tömma|nollställ|börja om)(?:\s+(?:hela\s+)?veckan)?\b[.!,]?/i;
function fpDish(t){const m=t.match(/^([^,]+),\s*(.+)$/);if(m&&!/\s(med|with)\s/i.test(m[1]))return m[1]+' med '+m[2].replace(/,\s*/g,', ');return t;}
function fpSlots(seg,pend){const res=[];const mk=/(?:\b(?:till|som|på|i|för)\s+)?\b(lunch(?:en)?|middag(?:en)?|kvällsmat(?:en)?|kvällen)\b/gi;let last=0,pending=pend||null,m;
  while((m=mk.exec(seg))){const slot=/^lunch/i.test(m[1])?'l':'m';let before=fpClean(seg.slice(last,m.index));
    if(pending&&before){const parts=seg.slice(last,m.index).split(/\s+och\s+(?=[^]*$)/i);if(parts.length>1){const a=fpClean(parts.slice(0,-1).join(' och ')),b=fpClean(parts[parts.length-1]);if(a)res.push({s:pending,t:a});if(b)res.push({s:slot,t:b});pending=null;}else{res.push({s:pending,t:before});pending=null;}}
    else if(before)res.push({s:slot,t:before});else pending=slot;last=m.index+m[0].length;}
  const rest=fpClean(seg.slice(last));if(rest)res.push({s:pending||'m',t:rest});
  return res.map(r=>{let t=r.t,use=null;const m=t.match(FP_FROM);if(m){use=m[1]?(FP_LOCW[m[1].toLowerCase()]||'any'):'any';t=fpClean(t.replace(FP_FROM,' '));}return {...r,t:fpDish(t),use};}).filter(r=>r.t);}
const FP_FROM=/\s*\b(?:från|ur|i|som finns i|vi har i)\s+(frysen|frys|kylen|kyl|kylskåpet|skafferiet|skafferi|hemma|förrådet)(?![a-zåäö])|\s*\b(?:hemifrån|(?:som\s+)?vi\s+har\s+hemma)(?![a-zåäö])/i;
const FP_LOCW={frysen:'frys',frys:'frys',kylen:'kyl',kyl:'kyl',kylskåpet:'kyl',skafferiet:'skafferi',skafferi:'skafferi',förrådet:'skafferi',hemma:'any'};
function invFind(name,loc){const s=name.toLowerCase();const L=home.inv.filter(it=>!loc||loc==='any'||it.loc===loc);
  let best=null,bs=0;for(const it of L){const t=it.t.toLowerCase();let sc=0;if(s===t)sc=10;else if(s.includes(t)||t.includes(s))sc=6;else if(invKeys(it).some(r=>r.test(s)))sc=3;if(sc>bs){bs=sc;best=it;}}return best;}
// "från frysen" i fritexten tas bara bort ur rättens namn: frysen ändras aldrig av sig själv, bara när man skriver i den
function fpUse(){}
let fpMsgs=[];
// Välj recept ur Kokboken (används i veckoplaneringen, snabbredigeringen och dagkortet)
function kbName(rc){const t=rc.t.trim();const k0=famOf0(t).key;if(k0&&k0!==rc.k&&!rc.x){home.tg=(home.tg||[]).filter(z=>!z.startsWith('al:'+k0+'>'));home.tg.push('al:'+k0+'>'+rc.k);saveHome('tg');mGroups.c=null;rkVer++;}return t;}
function kbPickSheet(onPick){const seen=new Set();const L=recPool().filter(r=>{if(!r.t||!recHas(r))return false;const id=r.k+'|'+r.t.trim().toLowerCase();return !seen.has(id)&&seen.add(id);}).sort((a,b)=>String(a.t).localeCompare(String(b.t),'sv'));
  const bg=sheetModal(`<h2>Välj ur Kokboken</h2><input id="kbQ" class="ra-in" type="search" placeholder="Sök recept" autocomplete="off"><div id="kbL" class="kb-list"></div><div class="tagbtns"><button class="btn" data-close>Avbryt</button></div>`,'Välj ur Kokboken');
  let cur=[];const draw=()=>{const q=bg.querySelector('#kbQ').value.trim().toLowerCase();cur=L.filter(r=>!q||String(r.t).toLowerCase().includes(q)).slice(0,60);
    bg.querySelector('#kbL').innerHTML=cur.length?cur.map((r,i)=>`<button type="button" class="pk-r" data-kbi="${i}">${r.img&&r.img[0]?`<span class="dart dart-ph pk-ra">${imgTag(r.img[0])}</span>`:dartHTML(r.t,r.rv||'','pk-ra')}<span class="pk-rt"><b>${esc(r.t)}</b></span></button>`).join(''):`<div class="small muted" style="padding:10px 2px">${L.length?'Inga recept hittades.':'Kokboken har inga recept än.'}</div>`;};
  bg.querySelector('#kbQ').oninput=draw;draw();
  bg.addEventListener('click',e=>{const b=e.target.closest('[data-kbi]');if(!b)return;const rc=cur[+b.dataset.kbi];bg.remove();if(rc)onPick(rc);});}
function fillDay(d,name,c){
  const D=editing.days[d];
  if(editing.bytD===d){editing.bytD=null;const o=D.rows.find(r=>r.s==='m'&&(r.full??r.t).trim());if(o){Object.assign(o,{t:'',c:'',k:'',tb:[],sa:[],gr:[],auto:true,ml:'',mn:''});delete o.full;delete o.sug;delete o.fromSoon;}}
  let r=D.rows.find(r=>r.s==='m'&&!r.t.trim());
  if(!r){r={s:'m',t:'',c:'',k:'',tb:[],sa:[],gr:[],auto:true};D.rows.push(r);}
  r.t=name;r.c=c||guessCat(name);r.auto=false;return r;
}
let sugFilt={c:'',k:''};
let _kk=null,_kkN=-1;function knownKeys(){const L=dishNames();if(!_kk||_kkN!==L.length){_kk=new Set(L.map(x=>famOf(x.t).key));_kkN=L.length;}return _kk;}
// Hemma till en dag: samma utfällda panel som Idéer, med rätter av det som finns och varorna som knappar
function edHemma(d,v,ext){
  const host=ext?ext.after&&ext.after.parentElement:v.querySelector(`.edday.compact[data-eday="${d}"]`)||(editing.only!==null?v.querySelector('.edday'):null);if(!host)return false;
  const old=(ext?host:v).querySelector('.idp');if(old){const same=old.parentElement===host&&old.dataset.k==='hem';old.remove();if(same)return true;}
  let tab='laga',q='',item='',laga=null,cur=[];
  const nm=it=>invName(it.t),uses=L=>[...new Set(L.map(x=>nm(x).toLowerCase()))].slice(0,3).join(', ');
  const dishes=()=>mainGroups().filter(okSuggest).map(g=>({g,L:invMatchAll(g.t)})).filter(o=>o.L.length).sort((a,b)=>b.g.n-a.g.n);
  const grpIt=o=>({t:o.g.t,c:o.g.c||guessCat(o.g.t),sub:'Använder '+uses(o.L)});
  const newIt=n=>({t:n.t,c:n.c||guessCat(n.t),sub:'Nytt · använder '+nm(n.it).toLowerCase()});
  const rows=L=>L.map(x=>{cur.push(x);return `<button type="button" class="idp-r" data-idi="${cur.length-1}">${dartHTML(x.t,x.c,'idp-art')}<span class="idp-t"><b>${esc(x.t)}</b>${x.sub?`<small>${esc(x.sub)}</small>`:''}</span><span class="idp-p" aria-hidden="true">+</span></button>`;}).join('');
  const own=t=>`<button type="button" class="idp-q" data-idown="${esc(t)}">+ Lägg in bara ”${esc(t)}”</button>`;
  const list=()=>{cur=[];
    if(!home.inv.length)return '<div class="idp-e">Inget inlagt i frysen än. Skriv in det ni har under + → Frysen, så får ni förslag på vad som kan lagas.</div>';
    const s=q.trim().toLowerCase();
    if(s){const L=dishes().filter(o=>o.g.t.toLowerCase().includes(s)||o.L.some(x=>nm(x).toLowerCase().includes(s))).slice(0,20);
      const it=[...new Set(home.inv.map(nm))].filter(t=>t.toLowerCase().includes(s)).slice(0,4);
      return rows(L.map(grpIt))+it.map(own).join('')||'<div class="idp-e">Inget i frysen som matchar.</div>';}
    if(tab==='laga'){if(!laga)laga=[...invCookIdeas().map(o=>grpIt({g:o.g,L:invUses(o.g.t,o.it)})),...invNewIdeas([]).map(newIt)];
      return laga.length?rows(laga):'<div class="idp-e">Hittade inga rätter som passar det ni har. Titta under Det ni har.</div>';}
    if(item){const L=dishes().filter(o=>o.L.some(x=>nm(x)===item)).slice(0,12);
      return `<div class="idp-its one"><button type="button" class="on" data-iditem="" aria-label="Tillbaka till alla varor">${esc(item)} ×</button></div>`+(L.length?rows(L.map(grpIt)):'<div class="idp-e">Inga rätter ni brukar laga med den.</div>')+own(item);}
    return ['kyl','frys','skafferi'].map(k=>{const N=[...new Set(home.inv.filter(x=>x.loc===k).map(nm))].sort((a,b)=>a.localeCompare(b,'sv'));
      return N.length?`<div class="idp-h">${INV_LOC[k][1]}</div><div class="idp-its">${N.map(t=>`<button type="button" data-iditem="${esc(t)}">${esc(t)}</button>`).join('')}</div>`:'';}).join('');};
  const p=document.createElement('div');p.className='idp';p.dataset.k='hem';
  p.innerHTML=`<div class="idp-in"><div class="idp-top"><input type="text" class="idp-s" placeholder="Har vi …?" autocomplete="off" enterkeyhint="search"><button type="button" class="idp-x" data-idclose aria-label="Stäng">×</button></div>
    <div class="idp-tabs">${[['laga','Det här kan ni laga'],['har','Det ni har']].map(([k,l])=>`<button type="button" class="${tab===k?'on':''}" data-idtab="${k}">${l}</button>`).join('')}</div><div class="idp-list"></div></div>`;
  const box=p.querySelector('.idp-list'),draw=()=>{box.innerHTML=list();};
  const pick=(t,c)=>{p.remove();if(ext){ext.onPick(t,c);return;}const r=fillDay(d,t,c);delete r.full;delete r.sug;parseRow(r);keepScroll(()=>renderEdit(v));toast(t+' tillagd på '+DAYN[d].toLowerCase());};
  p.addEventListener('focusin',e=>e.stopPropagation());
  p.addEventListener('click',e=>{e.stopPropagation();const t=e.target;let b;
    if(t.closest('[data-idclose]')){p.remove();return;}
    if(b=t.closest('[data-idtab]')){tab=b.dataset.idtab;q='';item='';p.querySelector('.idp-s').value='';p.querySelectorAll('[data-idtab]').forEach(z=>z.classList.toggle('on',z===b));draw();return;}
    if(b=t.closest('[data-iditem]')){item=b.dataset.iditem;draw();return;}
    if(b=t.closest('[data-idown]')){const x=b.dataset.idown;pick(x,guessCat(x));return;}
    if((b=t.closest('[data-idi]'))&&cur[+b.dataset.idi]){const x=cur[+b.dataset.idi];pick(x.t,x.c);}});
  p.addEventListener('input',e=>{if(!e.target.matches('.idp-s'))return;q=e.target.value;p.querySelector('.idp-tabs').hidden=!!q.trim();draw();});
  draw();if(ext)ext.after.after(p);else host.appendChild(p);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{p.classList.add('open');if(ext)setTimeout(()=>{if(p.isConnected)p.scrollIntoView({block:'nearest',behavior:'smooth'});},320);else window.scrollBy({top:host.getBoundingClientRect().top-12,behavior:'smooth'});}));
  return true;}
// Idéer till en dag, med önskemål först. Fälls ut i dagkortet i veckoplaneringen, och under ext.after i snabbredigeringen och på förstasidan
function edIdeas(d,v,ext){
  const host=ext?ext.after&&ext.after.parentElement:v.querySelector(`.edday.compact[data-eday="${d}"]`)||(editing.only!==null?v.querySelector('.edday'):null);if(!host)return false;
  const old=(ext?host:v).querySelector('.idp');if(old){const same=old.parentElement===host&&!old.dataset.k;old.remove();if(same)return true;}
  const dt=addDays(isoMonday(ext?ext.y:editing.y,ext?ext.w:editing.w),d);
  const used=ext?ext.ctx.keys:new Set(editing.days.flatMap(D=>D.rows.filter(r=>r.s==='m').map(r=>String(r.full??r.t).trim()).filter(Boolean).map(t=>famOf(t).key)));
  const free=(home.soon||[]).filter(x=>!used.has(famOf(x.t).key));
  const onsk=()=>free.filter(soonIsWish),mina=()=>free.filter(x=>!soonIsWish(x));
  let tab=onsk().length?'onsk':mina().length?'mina':'mer',q='';
  const cs=new Set(),seen=new Set();let hist=null;
  const who=x=>x.by&&!fbMine(x.by)?fbNm(x.by)+' önskar':'Du önskar';
  const soonIt=x=>({t:x.t,c:x.c||guessCat(x.t),sub:[soonIsWish(x)?who(x):'Att prova',x.note||x.sn||(x.link?'länk sparad':'')].filter(Boolean).join(' · '),id:x.id});
  const grpIt=g=>({t:g.t,c:g.c||'',sub:[g.c?CATS[g.c]:'',rateOf(g.key)==='fav'?'favorit':''].filter(Boolean).join(' · ')});
  let cur=[];
  const rows=L=>L.map(x=>{cur.push(x);return `<button type="button" class="idp-r" data-idi="${cur.length-1}">${dartHTML(x.t,x.c,'idp-art')}<span class="idp-t"><b>${esc(x.t)}</b>${x.sub?`<small>${esc(x.sub)}</small>`:''}</span><span class="idp-p" aria-hidden="true">+</span></button>`;}).join('');
  const nextHist=()=>{const F={c:'',k:'',cs};let L=historySuggestions(60,F,ext&&ext.ctx).filter(o=>!seen.has(o.g.key));if(!L.length){seen.clear();L=historySuggestions(60,F,ext&&ext.ctx);}L=L.slice(0,6);L.forEach(o=>seen.add(o.g.key));hist=L.map(o=>grpIt(o.g));};
  const list=()=>{cur=[];const s=q.trim().toLowerCase();
    if(s){const got=new Set();const L=[...(home.soon||[]).filter(x=>x.t.toLowerCase().includes(s)).map(soonIt),
        ...mainGroups().filter(g=>!['rest','hos','snabb'].includes(g.k)&&g.c!=='ö'&&rateOf(g.key)!=='no'&&(g.t.toLowerCase().includes(s)||[...g.vars].some(z=>z.includes(s)))).sort((a,b)=>b.n-a.n).map(grpIt)]
        .filter(x=>{const k=x.t.toLowerCase();return !got.has(k)&&got.add(k);}).slice(0,30);
      return rows(L)+`<button type="button" class="idp-q" data-idown>+ Lägg in ”${esc(q.trim())}” som det står</button>`;}
    if(tab==='onsk'){const L=onsk();return L.length?rows(L.map(soonIt)):'<div class="idp-e">Inga önskemål att planera in just nu.</div>';}
    if(tab==='mina'){const L=mina();return L.length?rows(L.map(soonIt)):'<div class="idp-e">Inga sparade idéer än. Det ni sparar för att prova hamnar här.</div>';}
    const M=dt.getUTCMonth();
    const seas=seasonFit(allMeals().filter(x=>x.s==='m'),M).filter(g=>!used.has(famOf(g.t).key)&&(!cs.size||cs.has(g.c))).slice(0,4).map(grpIt);
    if(!hist)nextHist();
    return `<div class="idp-cats">${CAT_ORDER.filter(c=>c&&c!=='ö').map(c=>`<button type="button" class="${cs.has(c)?'on':''}" data-idc="${c}" aria-pressed="${cs.has(c)}"><span class="dot c-${c}"></span>${CATS[c]}</button>`).join('')}</div>`
      +(seas.length?`<div class="idp-h">Säsong · ${MON[M]}</div>${rows(seas)}`:'')
      +(hist.length?`<div class="idp-h">Lagat förut<button type="button" data-idmore>Visa andra</button></div>${rows(hist)}`:'<div class="idp-e">Inga tidigare rätter med de sorterna.</div>')
      +'<button type="button" class="idp-q" data-idquiz>Vet ni inte? Svara på tre snabba frågor ›</button>';};
  const p=document.createElement('div');p.className='idp';
  const n=k=>{const c=(k==='onsk'?onsk():mina()).length;return c?` <i>${c}</i>`:'';};
  p.innerHTML=`<div class="idp-in"><div class="idp-top"><input type="text" class="idp-s" placeholder="Sök rätt eller råvara" autocomplete="off" enterkeyhint="search"><button type="button" class="idp-x" data-idclose aria-label="Stäng">×</button></div>
    <div class="idp-tabs">${[['onsk','Önskemål'+n('onsk')],['mina','Mina idéer'+n('mina')],['mer','Mer']].map(([k,l])=>`<button type="button" class="${tab===k?'on':''}" data-idtab="${k}">${l}</button>`).join('')}</div><div class="idp-list"></div></div>`;
  const box=p.querySelector('.idp-list'),draw=()=>{box.innerHTML=list();};
  const pick=x=>{p.remove();if(ext){ext.onPick(x.t,x.c,x.id);return;}const r=fillDay(d,x.t,x.c);delete r.full;delete r.sug;
    if(x.id){const z=home.soon.find(s=>s.id===x.id);if(z){r.fromSoon=z.id;r.ml=r.ml||z.link||'';r.mn=r.mn||z.note||'';}}
    parseRow(r);keepScroll(()=>renderEdit(v));toast(x.t+' tillagd på '+DAYN[d].toLowerCase());};
  p.addEventListener('focusin',e=>e.stopPropagation());
  p.addEventListener('click',e=>{e.stopPropagation();const t=e.target;let b;
    if(t.closest('[data-idclose]')){p.remove();return;}
    if(b=t.closest('[data-idtab]')){tab=b.dataset.idtab;q='';p.querySelector('.idp-s').value='';p.querySelectorAll('[data-idtab]').forEach(z=>z.classList.toggle('on',z===b));draw();return;}
    if(b=t.closest('[data-idc]')){const c=b.dataset.idc;if(!cs.delete(c))cs.add(c);seen.clear();hist=null;draw();return;}
    if(t.closest('[data-idmore]')){nextHist();draw();return;}
    if(t.closest('[data-idquiz]')){ideaQuiz(nm=>{const g=mainGroups().find(z=>z.t===nm);pick({t:nm,c:g?g.c||'':''});});return;}
    if(t.closest('[data-idown]')){pick({t:q.trim(),c:guessCat(q.trim())});return;}
    if((b=t.closest('[data-idi]'))&&cur[+b.dataset.idi])pick(cur[+b.dataset.idi]);});
  p.addEventListener('input',e=>{if(!e.target.matches('.idp-s'))return;q=e.target.value;p.querySelector('.idp-tabs').hidden=!!q.trim();draw();});
  draw();if(ext)ext.after.after(p);else host.appendChild(p);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{p.classList.add('open');if(ext)setTimeout(()=>{if(p.isConnected)p.scrollIntoView({block:'nearest',behavior:'smooth'});},320);else window.scrollBy({top:host.getBoundingClientRect().top-12,behavior:'smooth'});}));
  const ids=[...new Set(onsk().map(x=>x.by).filter(id=>id&&fbNames[id]===undefined))];
  if(ids.length)Promise.all(ids.map(fbName)).then(()=>{if(p.isConnected)draw();});
  return true;}
function openSuggest(d,v,ext){
  if((!ext||ext.after)&&edIdeas(d,v,ext))return;
  const Y0=ext?ext.y:editing.y,W0=ext?ext.w:editing.w,ctx=ext?ext.ctx:undefined;
  const mon=isoMonday(Y0,W0);const dt=addDays(mon,d);sbDay=d;
  const wc=ext?ctx.cats:weekCats();const CS=CAT_ORDER.filter(c=>c&&c!=='ö');
  const miss=CS.filter(c=>!wc[c]);sugFilt={c:'',k:'',cs:new Set(miss)};
  const soonN=home.soon.length;
  const chipsHTML=()=>[...miss,...CS.filter(c=>!miss.includes(c))].map(c=>`<button type="button" class="chip sfc sugc${wc[c]?' has':' miss'}${sugFilt.cs.has(c)?' on':''}" data-sfc="${c}" aria-pressed="${sugFilt.cs.has(c)}"><span class="dot c-${c}"></span>${CATS[c]}${wc[c]?` <span class="n">${wc[c]}</span>`:''}</button>`).join('');
  const bg=(ext&&ext.modal?sheetModal:sheet)(`<div class="sugtop"><div class="sug-h"><div><div class="sug-k">Idéer för</div><div class="sug-d">${DAYN[d]} ${dt.getUTCDate()} ${MONS[dt.getUTCMonth()]}</div></div><button type="button" class="sug-x" data-close aria-label="Stäng">✕</button></div>
  <div class="sug-sr"><label class="sug-q"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m21 21-6-6"/></svg><input id="sugq" type="text" enterkeyhint="search" autocomplete="off" placeholder="Sök rätt eller råvara"></label>${soonN?`<button type="button" class="btn sug-f" data-soonpop aria-label="Önskelistan, ${soonN}">💭 ${soonN}</button>`:''}${ext?'':'<button type="button" class="btn sug-f" data-sbrowse>Filter</button>'}</div></div>
  <div class="sug-miss"><span class="muted small">${miss.length?'Saknas i veckan – tryck för att välja sorter:':'Alla sorter finns med – välj sorter:'}</span><div class="sug-chips" id="sugChips">${chipsHTML()}</div></div>
  <div id="sugRes" hidden></div><div id="sugMain"><div id="sugNew"></div><div id="sugQ"></div><div id="sugQq"></div><div id="sugSeason"></div>${moodSugHTML(d,dt,ctx)}<div id="sugbody"></div><div id="sugExtra"></div></div>`,'Förslag');
  const sh=bg.querySelector('.sheet');sh.classList.add('sugA','tall');
  if(!ext){const yy=editing.y,ww=editing.w;bg.querySelector('[data-sbrowse]').onclick=()=>{bg.remove();sbDay=null;saveEdit(()=>{planTarget={y:yy,w:ww,d};go('ideer');});};}
  bg.addEventListener('click',e=>{if(e.target===bg||e.target.closest('[data-close]'))sbDay=null;},true);
  const pick=(name,c,sid)=>{sbDay=null;if(ext){bg.remove();ext.onPick(name,c,sid);return;}const r=fillDay(d,name,c);if(sid)r.fromSoon=sid;parseRow(r);bg.remove();renderEdit(v);toast(name+' tillagd på '+DAYN[d].toLowerCase());};
  // season box (rendered once)
  const sbox=bg.querySelector('#sugSeason');
  const fixSeason=()=>{sbox.querySelectorAll('.sc-add').forEach(x=>x.remove());if(!ext)return;sbox.querySelectorAll('.scard').forEach(sc=>{const n=sc.querySelector('[data-dact]');if(!n||sc.querySelector('[data-xpick]'))return;const name=n.dataset.dact,c=n.dataset.c||'';const s=document.createElement('span');s.className='sc-name';s.textContent=name;n.replaceWith(s);
      const a=document.createElement('span');a.className='sc-act';a.innerHTML=`<button class="btn small primary" data-xpick>+ Lägg på ${DAYS3[d].toLowerCase()}</button>`;a.firstChild.onclick=()=>pick(name,c);sc.appendChild(a);});};
  seasonPicks=null;sbox.innerHTML=seasonBoxHTML();bindSeasonBox(bg);fixSeason();
  sbox.addEventListener('click',e=>{if(e.target.closest('#sbRefresh,[data-sbone]'))setTimeout(fixSeason,0);});
  {const qb=bg.querySelector('#sugQ');const M=dt.getUTCMonth();const seas=seasonFit(allMeals().filter(x=>x.s==='m'),M).slice(0,12);
   bg.querySelector('#sugQq').innerHTML=`<button type="button" class="id-qb" id="sugQuiz" style="margin:0 0 10px"><span>✨</span><span><b>Vet ni inte vad ni är sugna på?</b><small>Tre snabba frågor, tre förslag</small></span><i>›</i></button>`;
   qb.innerHTML=`${seas.length?`<div class="ps-l" style="margin:4px 2px 8px">${(SEASON_ICONS[document.body.dataset.season]||['🍂'])[0]} Säsong · ${MON[M]}</div><div class="id-row">${seas.map(g=>`<div class="id-rc"><span class="dot c-${g.c||''}"></span><span class="id-rn"><span class="sc-name">${esc(g.t)}</span>${rateOf(g.key)==='fav'?'<small class="favlbl">favorit</small>':''}</span><button type="button" class="sc-add" data-sqp="${esc(g.t)}" data-c="${g.c||''}">Välj ›</button></div>`).join('')}</div>`:''}`;
   bg.querySelector('#sugQuiz').onclick=()=>ideaQuiz(n=>{const g=mainGroups().find(z=>z.t===n);pick(n,g?g.c||'':'');});
   qb.querySelectorAll('[data-sqp]').forEach(b=>b.onclick=()=>pick(b.dataset.sqp,b.dataset.c||''));}
  // search
  {const q=bg.querySelector('#sugq'),res=bg.querySelector('#sugRes'),main=bg.querySelector('#sugMain');let G=null;
   q.oninput=()=>{const s=q.value.trim().toLowerCase();if(!s){res.hidden=true;main.hidden=false;return;}
     if(!G)G=mainGroups().filter(g=>!['rest','hos','snabb'].includes(g.k)&&g.c!=='ö'&&rateOf(g.key)!=='no');
     const L=G.filter(g=>g.t.toLowerCase().includes(s)||[...g.vars].some(v=>v.includes(s))).sort((a,b)=>b.n-a.n).slice(0,30);
     res.innerHTML=`<div class="sug-card"><div class="ps-l">${L.length?L.length+' träffar':'Inga träffar'}</div><div class="sug-grid">${L.map(g=>`<button class="sugrow" data-name="${esc(g.t)}" data-c="${g.c||''}"><span class="dot c-${g.c||''}"></span><span class="sg-t"><b>${esc(g.t)}</b></span></button>`).join('')}</div>${L.length?'':`<button type="button" class="btn small" data-qnew style="margin-top:8px">+ Lägg till ”${esc(q.value.trim())}”</button>`}</div>`;
     res.querySelectorAll('.sugrow').forEach(b=>b.onclick=()=>pick(b.dataset.name,b.dataset.c));const qn=res.querySelector('[data-qnew]');if(qn)qn.onclick=()=>pick(q.value.trim(),'');
     res.hidden=false;main.hidden=true;};}
  bg.querySelectorAll('[data-moodpick]').forEach(b=>b.onclick=()=>pick(b.dataset.moodpick,b.dataset.c||''));
  // wishlist popup
  {const sp=bg.querySelector('[data-soonpop]');if(sp)sp.onclick=()=>{const b2=sheet(`<h2>💭 Önskelistan</h2><p class="hint" style="margin-top:0">Tryck för att lägga på ${DAYN[d].toLowerCase()}.</p>${[['💭 Önskemål',home.soon.filter(soonIsWish)],['💡 Inspiration',home.soon.filter(x=>!soonIsWish(x))]].filter(g=>g[1].length).map(g=>`<div class="wq-gh">${g[0]} · ${g[1].length}</div><div class="sug-grid">${g[1].map(x=>`<button class="sugrow" data-sp="${x.id}"><span class="dot c-${x.c||''}"></span><span class="sg-t"><b>${esc(x.t)}</b>${x.by&&!fbMine(x.by)?`<small>${esc(fbNm(x.by))} önskar</small>`:''}</span></button>`).join('')}</div>`).join('')}<div class="tagbtns"><button class="btn" data-close>Stäng</button></div>`,'Önskelistan');
    b2.querySelectorAll('[data-sp]').forEach(b=>b.onclick=()=>{const x=home.soon.find(z=>z.id===b.dataset.sp);if(!x)return;b2.remove();pick(x.t,x.c,x.id);if(!ext){const r=editing&&editing.days[d].rows.find(z=>z.fromSoon===x.id);if(r){r.ml=r.ml||x.link||'';r.mn=r.mn||x.note||'';}}});};}
  // lists
  const body=bg.querySelector('#sugbody'),nbox=bg.querySelector('#sugNew');
  const F=()=>({c:'',k:sugFilt.k,cs:sugFilt.cs});
  let histSeen=new Set();
  const pickHist=()=>{const n=8;let all=historySuggestions(60,F(),ctx).filter(o=>!histSeen.has(o.g.key));if(all.length<n){histSeen=new Set();all=historySuggestions(60,F(),ctx);}const out=all.slice(0,n);out.forEach(o=>histSeen.add(o.g.key));return out;};
  const histRows=list=>list.length?list.map(({g})=>`<button class="sugrow" data-name="${esc(g.t)}" data-c="${g.c}"><span class="dot c-${g.c||''}"></span><span class="sg-t"><b>${esc(g.t)}</b></span>${rateOf(g.key)==='fav'?'<small class="sg-fav">favorit</small>':''}</button>`).join(''):'<div class="muted small" style="padding:8px 0">Inga tidigare rätter med de sorterna.</div>';
  const newPick=()=>NEW_DISHES.filter(n=>(!sugFilt.cs.size||sugFilt.cs.has(n[1]))).filter(n=>!knownKeys().has(famOf(n[0]).key)).sort(()=>Math.random()-.5).slice(0,4);
  const drawNew=()=>{nbox.innerHTML='';if(true)return;const nw=newPick();nbox.innerHTML=nw.length?`<div class="sug-card" style="margin-top:4px"><div class="sug-ch"><div class="sug-ct">Helt nya idéer</div><button class="btn small" id="moreNew">↻ Andra</button></div><div class="sug-grid">${nw.map(n=>`<div class="sugrow sugrow-n"><button type="button" class="sg-pick" data-name="${esc(n[0])}" data-c="${n[1]}"><span class="dot c-${n[1]}"></span><span class="sg-t"><b>${esc(n[0])}</b></span></button>${gLink(n[0])}</div>`).join('')}</div></div>`:'';
    nbox.querySelectorAll('[data-name]').forEach(b=>b.onclick=()=>pick(b.dataset.name,b.dataset.c));const mn=nbox.querySelector('#moreNew');if(mn)mn.onclick=drawNew;};
  const showHist=()=>{histSeen=new Set();const lbl=[...sugFilt.cs].map(c=>CATS[c].toLowerCase()).join(', ');
    body.innerHTML=`<div class="sug-card"><div class="sug-ch"><div class="sug-ct">Lagat förut${lbl?`<small class="muted" style="font-family:inherit;font-size:13px;font-weight:400"> · ${esc(lbl)}</small>`:''}</div><button class="btn small" id="moreHist">↻ Andra</button></div><div id="histList" class="sug-grid">${histRows(pickHist())}</div></div>`;
    body.querySelectorAll('.sugrow').forEach(b=>b.onclick=()=>pick(b.dataset.name,b.dataset.c));
    body.querySelector('#moreHist').onclick=()=>{const L=body.querySelector('#histList');L.innerHTML=histRows(pickHist());L.querySelectorAll('.sugrow').forEach(b=>b.onclick=()=>pick(b.dataset.name,b.dataset.c));};
    drawNew();};
  {const ex=bg.querySelector('#sugExtra');const G2=mainGroups().filter(okSuggest);const inv=G2.filter(g=>invMatch(g.t)).slice(0,6);
    const notOut=x=>!['rest','hos','snabb'].includes(x[4]||guessKok(x[2]))&&!NOSUGGEST.test(x[2]);
    const others=sameWeekOtherYears(Y0,W0).map(o=>({...o,m:o.m.filter(x=>x[1]==='m'&&notOut(x))})).filter(o=>o.m.length).slice(0,4);
    let h='';if(inv.length)h+=`<div class="sug-card"><div class="sug-ch"><div class="sug-ct">Med det ni har i frysen</div></div><div class="sug-grid">${inv.map(g=>`<button class="sugrow" data-name="${esc(g.t)}" data-c="${g.c||''}"><span class="dot c-${g.c||''}"></span><span class="sg-t"><b>${esc(g.t)}</b></span></button>`).join('')}</div></div>`;
    if(others.length)h+=`<div class="sug-card"><div class="sug-ch"><div class="sug-ct">Vecka ${W0} andra år</div></div>${others.map(o=>`<div class="sug-yr"><b>${o.y}</b><div class="sug-grid">${[...o.m.filter(x=>x[0]===d),...o.m.filter(x=>x[0]!==d)].slice(0,6).map(x=>`<button class="sugrow" data-name="${esc(x[2])}" data-c="${x[3]||''}"><span class="dot c-${x[3]||''}"></span><span class="sg-t"><b>${esc(x[2])}</b>${x[0]===d?` <small class="muted">${DAYS3[d].toLowerCase()}</small>`:''}</span></button>`).join('')}</div></div>`).join('')}</div>`;
    h='';ex.innerHTML=h;ex.querySelectorAll('[data-name]').forEach(b=>b.onclick=()=>pick(b.dataset.name,b.dataset.c));}
  const chips=bg.querySelector('#sugChips');
  chips.onclick=e=>{const b=e.target.closest('[data-sfc]');if(!b)return;const c=b.dataset.sfc;if(sugFilt.cs.has(c))sugFilt.cs.delete(c);else sugFilt.cs.add(c);b.classList.toggle('on',sugFilt.cs.has(c));b.setAttribute('aria-pressed',sugFilt.cs.has(c));showHist();};
  showHist();
}
let editScroll=0;
function kokAutoLabel(t){const g=guessKok(t||'');return 'Kök: '+(g?KOKN[g]+' (auto)':'auto');}
const planFold={fp:false,sb:false};
function edHomeOverview(){
  if(!home.inv.length)return `<div class="pk-home"><div class="small muted">Inget inlagt i frysen än. Skriv in det ni har under + → Frysen, så får ni förslag på vad som kan lagas.</div></div>`;
  const rows=INV_GRP.map(([g,n])=>{const nm=[...new Set(home.inv.filter(x=>invGrp(x)[0]===g).map(x=>invName(x.t)))];return nm.length?`<div class="ph-r"><b>${esc(n)}</b><span>${esc(nm.slice(0,8).join(", "))}${nm.length>8?` <button type="button" class="ph-more" onclick="this.nextElementSibling.hidden=false;this.hidden=true">+${nm.length-8}</button><span hidden>${esc(", "+nm.slice(8).join(", "))}</span>`:""}</span></div>`:"";}).join("");
  return `<div class="pk-home">${rows}</div>`;}
function edPickSheet(d,tab,v,rr){const mon=isoMonday(editing.y,editing.w),dt=addDays(mon,d);let tb=tab||'fav',q='';let newIdeas=null;
  const G=()=>mainGroups().filter(okSuggest);const mk=g=>({t:g.t,c:g.c||guessCat(g.t),sub:g.n?g.n+'× lagad':''});
  const put=(t,c,more)=>{const r=fillDay(d,t,c);if(more){if(more.ml)r.ml=more.ml;if(more.mn)r.mn=more.mn;if(more.soon)r.fromSoon=more.soon;}parseRow(r);bg.remove();rr();};
  const L={fav:()=>G().filter(g=>rateOf(g.key)==='fav').sort((a,b)=>b.n-a.n).slice(0,24).map(mk),
    rec:()=>G().sort((a,b)=>(b.last.y*100+b.last.w)-(a.last.y*100+a.last.w)).slice(0,24).map(mk),
    frys:()=>{if(!newIdeas)newIdeas=invNewIdeas([]).map(n=>({t:n.t,c:n.c||guessCat(n.t),sub:'Nytt · med '+invName(n.it.t).toLowerCase()}));return invCookIdeas().map(o=>({...mk(o.g),sub:'Använder '+invName(o.it.t)})).concat(newIdeas);},
    nya:()=>(home.soon||[]).slice(0,24).map(x=>({t:x.t,c:x.c||guessCat(x.t),sub:'Att prova',more:{ml:x.link||'',mn:x.note||'',soon:x.id}}))};
  const TABS=[['fav','♥ Favoriter'],['rec','Nyligen'],...(homeOn?[['frys','🧊 Frysen']]:[]),['nya','💭 Att prova']];
  const bg=sheet(`<h2>${DAYN[d]} ${dt.getUTCDate()} ${MONS[dt.getUTCMonth()]}</h2><label class="pk-q"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m21 21-6-6"/></svg><input id="pkQ" type="text" autocomplete="off" enterkeyhint="done" placeholder="Skriv en rätt eller sök i kokboken …"></label><div class="pk-tabs" id="pkT"></div><div id="pkB"></div>`,'Välj rätt');
  {const el=v&&v.querySelector(`[data-eday="${d}"]`);if(el&&!bg.classList.contains('sheetbg')){el.after(bg);if(typeof ieScroll==='function')ieScroll(bg);}}
  let cur=[];
  const draw=()=>{const T=bg.querySelector('#pkT'),B=bg.querySelector('#pkB');
    if(q.trim().length>=1){const ql=q.trim().toLowerCase();T.innerHTML='';
      const names=dishNames().filter(x=>x.t.toLowerCase().includes(ql)&&x.t.toLowerCase()!==ql).sort((a,b)=>(b.t.toLowerCase().startsWith(ql)-a.t.toLowerCase().startsWith(ql))||b.n-a.n).slice(0,8);
      const recs=recPool().filter(rc=>rc.t&&recHas(rc)&&rc.t.toLowerCase().includes(ql)&&!names.some(x=>x.t.toLowerCase()===rc.t.toLowerCase())).slice(0,4);
      cur=[{t:q.trim(),c:guessCat(q.trim()),own:1},...recs.map(rc=>({t:rc.t.trim(),c:rc.rv||guessCat(rc.t),rec:1})),...names.map(x=>({t:x.t,c:x.c,n:x.n}))];
      B.innerHTML=`<div class="pk-rows">${cur.map((x,i)=>`<button type="button" class="pk-r" data-pk="${i}">${x.own?`<span class="pk-plus">+</span>`:dartHTML(x.t,x.c,'pk-ra')}<span class="pk-rt"><b>${x.own?'Lägg på “'+esc(x.t)+'”':esc(x.t)}</b><small>${x.own?'som ny rätt':x.rec?'Kokboken · recept':x.n?x.n+'× lagad':''}</small></span></button>`).join('')}</div>`;}
    else{T.innerHTML=TABS.map(([k,l])=>`<button type="button" class="pk-t${tb===k?' on':''}" data-t="${k}">${l}</button>`).join('')+`<button type="button" class="pk-t" data-t="_ai">✨ Föreslå</button><button type="button" class="pk-t" data-t="_rnd">🎲 Slumpa</button>`;
      cur=(L[tb]||L.fav)();B.innerHTML=(tb==='frys'?edHomeOverview():'')+(cur.length?`<div class="pk-grid">${cur.map((x,i)=>`<button type="button" class="pk-i" data-pk="${i}">${dartHTML(x.t,x.c,'pk-art')}<span>${esc(x.t)}</span></button>`).join('')}</div>`:(tb==='frys'?'':`<div class="small muted" style="padding:14px 2px">Inget här än.</div>`));}
    B.querySelectorAll('[data-pk]').forEach(b=>b.onclick=()=>{const x=cur[+b.dataset.pk];if(x)put(x.t,x.c,x.more);});
    T.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{const k=b.dataset.t;if(k==='_ai'){bg.remove();openSuggest(d,v);return;}if(k==='frys'){bg.remove();if(edHemma(d,v))return;}if(k==='_rnd'){const g=G().filter(x=>x.n>=2);if(!g.length){toast('Inget att slumpa bland än');return;}const x=mk(g[Math.floor(Math.random()*g.length)]);put(x.t,x.c);return;}tb=k;draw();});};
  const qi=bg.querySelector('#pkQ');qi.oninput=()=>{q=qi.value;draw();};qi.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();if(q.trim())put(q.trim(),guessCat(q.trim()));}};
  if(tab==='slump'){tb='fav';const g=G().filter(x=>x.n>=2);if(g.length){const x=mk(g[Math.floor(Math.random()*g.length)]);put(x.t,x.c);return;}}
  draw();}
function renderEdit(v){
  for(const D of editing.days)for(const r of D.rows)if(r.full!==undefined)applyFull(r);
  const {y,w,only}=editing;const mon=isoMonday(y,w);
  if(only!==null){const dt=addDays(mon,only);setHeader(DAYN[only],`${dt.getUTCDate()} ${MONS[dt.getUTCMonth()]} · vecka ${w} · planerar`);}
  else setHeader(`Vecka ${w}`,`${y} · ${fmtRange(y,w)} · planerar`);
  const prev=w>1?[y,w-1]:[y-1,weeksInYear(y-1)],next=w<weeksInYear(y)?[y,w+1]:[y+1,1];
  let h=`<div class="plhead" style="margin-bottom:8px"><div class="wknav"><button class="wkb" data-wk="${prev[0]}-${prev[1]}" aria-label="Vecka ${prev[1]}">‹ ${prev[1]}</button><button class="wkb" data-wk="${next[0]}-${next[1]}" aria-label="Vecka ${next[1]}">${next[1]} ›</button></div></div>`;
  h+=(only!==null||editing.swp!==undefined)?`<div class="wstrip">${[0,1,2,3,4,5,6].map(d=>{const D=editing.days[d];const t=D.rows.filter(r=>r.s==='m'&&r.t.trim()).map(fullOf).join(' / ');
    return `<button class="ws${d===only?' on':''}${D.fest?' fest':''}${editing.swp===d?' swsel':''}" data-ws="${d}"><span class="wsd">${DAYS3[d]}</span><span class="wsn">${addDays(mon,d).getUTCDate()}</span><span class="wst">${D.fest?D.fest.ic+' ':''}${esc(t)||'<span class="muted">–</span>'}</span>${(()=>{const f0=D.rows.find(r=>r.s==='m'&&(r.full??r.t).trim());return f0?`<span class="ws-art">${dartHTML(f0.full??f0.t,f0.c||'','')}</span>`:'<span class="ws-art ws-pl">+</span>';})()}</button>`;}).join('')}</div>`:'';
  h+=`  ${editing.swp!==undefined?`<p class="hint" style="margin:0 2px 8px">${editing.swp===-1?'Tryck på den dag du vill flytta, sedan på dagen den ska byta plats med.':DAYN[editing.swp]+' vald. Tryck på en annan dag.'}</p>`:''}<div class="wsnav">${only!==null?`<button class="btn small" id="allWeek">‹ Hela veckan</button>`:''}${editing.swp!==undefined?'<button class="btn small" id="edSwap">Klar</button>':''}</div>`;
  if(only===null)h+=`<div class="ed-tabs"><button type="button" id="phBtn">✨ Hjälp mig planera</button></div>`;
  if(only===null)h+=`<details class="card freeplan fold fp-nosum" id="fpFold"${planFold.fp?' open':''}><summary>Skriv vad ni vill äta</summary><div class="small muted" style="margin:0 0 6px">Skriv dag och rätt, som när ni pratar.</div><textarea id="fpT" rows="2" placeholder="tacos på måndag, lax på tisdag">${esc(editing.fp||'')}</textarea><div class="fprow"><button class="btn small primary" id="fpGo">Lägg in</button></div></details>`;
  if(only===null)h+='<div class="edtl">';
  editing.days.forEach((D,d)=>{
    if(only!==null&&d!==only)return;
    const dt=addDays(mon,d);
    if(only===null){
      const fr=D.rows.find(r=>r.s==='m'&&(r.full??r.t).trim());const isT=editing.y===NOW.y&&editing.w===NOW.w&&d===(today.getDay()+6)%7;
      const hm=holMealOn(dt.toISOString().slice(0,10));const big=bigDay(y,w,d);const adv=adventName(dt);const menu=!fr&&!!hm;const bigEmp=!fr&&!hm&&!!big;
      const have=new Set(D.rows.map(r=>String(r.t).trim().toLowerCase())),fl=adv?ADVENT_FIKA.filter(t=>!have.has(t.toLowerCase())):[];
      const fika=fl.length?`<div class="hd-k">Till adventsfikat</div><div class="hd-sugg">${fl.map(t=>`<button type="button" data-fika="${d}" data-t="${esc(t)}">+ ${esc(t)}</button>`).join('')}</div>`:'';
      h+=`<div class="edday compact${D.fest?' fest':''}${hm||big?' hday':''}${fr?'':' emp'}${isT?' tdy':''}${editing.od===d?' open':''}" data-eday="${d}" data-dn="${dt.getUTCDate()}"><div class="h" data-edh="${d}"><span class="hl">${fr?`<span class="ed-art">${dartHTML(fr.full??fr.t,fr.c||'','')}</span>`:menu?`<span class="ed-art pl">${big?big.ic:hm.H.ic}</span>`:`<button type="button" class="ed-art pl" data-pick="${d}" aria-label="Välj rätt">${big?big.ic:'+'}</button>`}<span>${DAYN[d]} ${D.fest?D.fest.ic:''} <span class="muted small" style="font-weight:400">${dt.getUTCDate()} ${MONS[dt.getUTCMonth()]}${big?' · '+big.name:adv?' · '+adv:''}</span></span></span></div>`;
      if(D.note)h+=`<div class="small muted" style="margin:-2px 0 6px">${esc(D.note)}</div>`;
      if(menu)h+=`<div class="hd-menu"><h4>${esc(hm.m.t)}</h4><p>${esc(holMealSum(hm))}</p><button type="button" class="hd-go" data-hdgo="${d}">Öppna menyn ›</button></div>`;
      else if(hm)h+=`<button type="button" class="hd-lk" data-hdgo="${d}">${esc(hm.m.t)} · Öppna menyn ›</button>`;
      D.rows.forEach((r,i)=>{
        if(menu&&!D.own&&r.s==='m')return;
        if(r.s!=='m'){h+=`<div class="edrow"><span class="tag">${SLOT_N[r.s]||'📝'}</span><input type="text" data-d="${d}" data-i="${i}" value="${esc(r.t)}" placeholder="${r.s==='e'?'Extra rätt':SLOT_N[r.s]||'Att förbereda'}"><button class="x" data-xd="${d}" data-xi="${i}" aria-label="Ta bort">×</button></div>`;return;}
        const med=medText(rowArr(r));
        h+=`<div class="edrow mrow${r.sug?(r.sug.ok?' oksug':' issug'):''}"><textarea rows="1" class="dish-in full-in" data-d="${d}" data-i="${i}" placeholder="Vad blir det?" autocomplete="off" enterkeyhint="done">${esc(fullOf(r))}</textarea>${r.sug?'':`<button class="x" data-xd="${d}" data-xi="${i}" aria-label="Ta bort">×</button>`}</div>${r.sug?`<div class="sugline sw k-${r.sug.kind}" data-sugl="${d}"><span>${r.sug.ok?'✓ Godkänt · ':'✨ Förslag · '}${r.sug.lbl||''}${r.sug.link?` · <a href="${recLink(r.t)}" target="_blank" rel="noopener">Recept ›</a>`:''}</span><span class="sugbtns">${r.sug.ok?`<button class="sugr" data-sugun="${d}" aria-label="Ångra godkännande" title="Ångra">↩</button>`:`<button class="sugr ok" data-sugok="${d}" aria-label="Godkänn" title="Godkänn">✓</button><button class="sugr" data-sugr="${d}" aria-label="Nytt förslag" title="Nytt förslag">↻</button>`}<button class="sugr" data-xd="${d}" data-xi="${i}" aria-label="Ta bort förslaget" title="Ta bort">✕</button></span></div>`:''}<div class="ac" data-acd="${d}" data-aci="${i}"></div>${r.ml||r.mn?`<div class="tagline">${r.ml?'🔗 länk sparad ':''}${r.mn?'📝 '+esc(r.mn):''}</div>`:''}`;});
      h+=fr?`<div class="dk-qt pl-qt"><button type="button" data-pmore>+ länk & anteckning</button><button type="button" data-byt="${d}">Byt rätt</button></div><div class="ed-chips pl-src"><button type="button" class="kbbtn" data-kb="${d}">📖 Kokboken</button>${homeOn?`<button type="button" data-pick="${d}|frys">🧊 Frysen</button>`:''}<button type="button" class="sugbtn" data-sug="${d}">💡 Idéer</button></div>${(()=>{const mi=D.rows.findIndex(r=>r.s==='m'&&(r.full??r.t).trim());if(mi<0)return '';const r=D.rows[mi];return `<div class="dmore"><input data-mld="${d}" data-mli="${mi}" type="url" inputmode="url" placeholder="Länk till receptet" value="${esc(r.ml||'')}"><input data-mnd="${d}" data-mni="${mi}" placeholder="Anteckning, t.ex. dubbel sats sås" value="${esc(r.mn||'')}"><select data-cd="${d}" data-ci="${mi}" aria-label="Kategori">${CAT_ORDER.map(c=>`<option value="${c}"${r.c===c?' selected':''}>${c?CATS[c]:'Ingen kategori'}</option>`).join('')}</select></div>`;})()}<div class="dk-qt pl-qt pl-add"><button type="button" data-add="${d}" data-s="m">+ Rätt</button><button type="button" data-add="${d}" data-s="l">+ Lunch</button><button type="button" data-add="${d}" data-s="e">+ Extra</button></div>${fika}</div>`:menu?`<div class="ed-chips hd-quiet">${D.own?'':`<button type="button" data-own="${d}">+ egen rätt</button>`}<button type="button" data-add="${d}" data-s="l">+ Lunch</button><button type="button" data-add="${d}" data-s="e">+ Extra</button></div></div>`:bigEmp?`${(()=>{const S=bigDaySugg(big.word);return S.length?`<div class="hd-k">Passar till ${big.word}</div><div class="hd-sugg">${S.map(x=>`<button type="button" data-hdsug="${d}" data-t="${esc(x.t)}" data-c="${x.c}">${esc(x.t)}</button>`).join('')}</div>`:'';})()}<button type="button" class="hd-go" data-hdgo="${d}">Planera i Högtider ›</button><div class="ed-chips"><button type="button" class="kbbtn" data-kb="${d}">📖 Kokboken</button><button type="button" data-pick="${d}|fav">♥ Favoriter</button>${home.inv.length?`<button type="button" data-pick="${d}|frys">🧊 Frysen</button>`:''}</div><div class="ed-chips hd-quiet"><button type="button" data-add="${d}" data-s="l">+ Lunch</button><button type="button" data-add="${d}" data-s="e">+ Extra</button></div></div>`:`<div class="ed-chips"><button type="button" class="kbbtn" data-kb="${d}">📖 Kokboken</button>${homeOn?`<button type="button" data-pick="${d}|frys">🧊 Frysen</button>`:''}<button type="button" class="sugbtn" data-sug="${d}">💡 Idéer</button></div><div class="ed-chips hd-quiet"><button type="button" data-add="${d}" data-s="l">+ Lunch</button><button type="button" data-add="${d}" data-s="e">+ Extra</button></div>${fika}</div>`;
      return;}
    h+=`<div class="edday${D.fest?' fest':''}">${D.fest?FEST_DECO:''}${(()=>{const f0=D.rows.find(r=>r.s==='m'&&(r.full??r.t).trim());return f0?`<div class="ed-hero">${dartHTML(f0.full??f0.t,f0.c||'','')}</div>`:'';})()}<div class="h"><span>${DAYN[d]}</span><span class="muted small">${dt.getUTCDate()} ${MONS[dt.getUTCMonth()]} ${sbadge(y,w)}</span></div>`;
    h+=`<details class="dfold dfest${D.fest||D.note?' has':''}" data-pf="dt1"${planFold.dt1||D.fest?' open':''}><summary><span>${D.fest||D.note?'🎉 '+esc([(D.fest?(D.fest.ic||'')+' '+(D.fest.t||''):''),D.note?D.note.slice(0,30):''].filter(x=>x.trim()).join(' · ')||'Firande'):'+ Firande'}</span></summary><div class="festrow">${FEST_IC.map(([ic,n])=>`<button class="festbtn${D.fest&&D.fest.ic===ic?' on':''}" data-fd="${d}" data-ic="${ic}" aria-pressed="${D.fest&&D.fest.ic===ic?'true':'false'}"><span class="fe">${ic}</span>${n}</button>`).join('')}</div>`;
    if(D.fest)h+=`<div class="festin"><input data-ftext="${d}" placeholder="Vad firar ni? t.ex. Mormors födelsedag" value="${esc(D.fest.t||'')}"><label class="chk"><input type="checkbox" data-frep="${d}"${D.fest.rep?' checked':''}> Upprepa varje år</label></div>`;
    h+=`<input class="note-in" data-note="${d}" placeholder="Notering (t.ex. hämta paket, gäster)" value="${esc(D.note)}"></details>`;
    D.rows.forEach((r,i)=>{
      if(r.s!=='m'){h+=`<div class="edmeal"><div class="edrow"><span class="tag">${SLOT_N[r.s]||'📝'}</span><input type="text" data-d="${d}" data-i="${i}" value="${esc(r.t)}" placeholder="${r.s==='e'?'Extra rätt':SLOT_N[r.s]||'Att förbereda, t.ex. tina köttfärs'}"><button class="x" data-xd="${d}" data-xi="${i}" aria-label="Ta bort">×</button></div></div>`;return;}
      const med=medText(rowArr(r));
      h+=`<div class="edmeal main"><div class="edrow"><input type="text" class="dish-in" data-d="${d}" data-i="${i}" value="${esc(r.t)}" placeholder="Huvudrätt, t.ex. Fläskytterfilé" autocomplete="off" enterkeyhint="done"><button class="mv mvt" data-mvd="${d}" data-mvi="${i}" aria-label="Flytta eller kopiera" title="Flytta eller kopiera">⇄ Flytta</button><button class="x" data-xd="${d}" data-xi="${i}" aria-label="Ta bort">×</button></div><div class="ac" data-acd="${d}" data-aci="${i}"></div>`;
      if(r.t.trim()&&invMatch(r.t))h+=`<div class="sentence">${invBadge(r.t)}</div>`;
      const sides=[...(r.tb||[]),...(r.gr||[]),...(r.sa||[])].join(', ');const sm=[r.c?CATS[r.c]:'',sides,r.ml?'länk sparad':'lägg till länk',r.mn?'📝':''].filter(Boolean).join(' · ');
      h+=`<details class="dfold dsum" data-pf="dt2"${planFold.dt2?' open':''}><summary><span class="dsum-t">${r.c?`<span class="dot c-${r.c}"></span>`:''}${esc(sm)}</span></summary><div class="tbsa"><div class="tl">Tillbehör</div><div class="wrapchips">${chipsHTML(TB_OPTS,r.tb,d,i,'tb')}</div><div class="tl">Grönsaker</div><div class="wrapchips">${chipsHTML(GR_OPTS,r.gr,d,i,'gr')}</div><div class="tl">Sås</div><div class="wrapchips">${chipsHTML(SA_OPTS,r.sa,d,i,'sa')}</div></div><div class="tl">Länk och anteckning</div><div class="mlrow"><input data-mld="${d}" data-mli="${i}" type="url" inputmode="url" placeholder="🔗 Länk till receptet" value="${esc(r.ml||'')}"><input data-mnd="${d}" data-mni="${i}" placeholder="📝 Anteckning, t.ex. dubbel sats sås" value="${esc(r.mn||'')}"></div>`;
      h+=`<div class="edrow sub"><select data-cd="${d}" data-ci="${i}" aria-label="Kategori">${CAT_ORDER.map(c=>`<option value="${c}"${r.c===c?' selected':''}>${c?CATS[c]:'Ingen kategori'}</option>`).join('')}</select><select data-kd="${d}" data-ki="${i}" aria-label="Kök"><option value="">${kokAutoLabel(r.t)}</option>${KOK_DISPLAY.map(([k,n])=>`<option value="${k}"${r.k===k?' selected':''}>${esc(n)}</option>`).join('')}<option value="-"${r.k==='-'?' selected':''}>Inget kök</option></select></div></details></div>`;
    });
    h+=`<button type="button" class="addone" onclick="this.hidden=true;this.nextElementSibling.hidden=false">+ Lägg till</button><div class="addbtns" hidden><button data-add="${d}" data-s="m">+ Rätt</button><button data-add="${d}" data-s="l">+ Lunch</button><button data-add="${d}" data-s="e">+ Extra</button></div><button type="button" class="addone kbbtn" data-kb="${d}">📖 Välj ur Kokboken</button></div>`;
  });
  if(only===null)h+='</div>';
  if(only!==null)h+=daySugHTML(only);

  // Avbryt och Spara ligger fast uppe i sidhuvudet (i stället för bakåtpilen och ⋯, se body.ved); Rensa veckan ligger i foten
  h+=`<div class="edbar"><button type="button" class="btn" id="cancelEd">Avbryt</button><button type="button" class="btn primary" id="saveEd">Spara</button></div><div id="edErr" class="err"></div>`;
  if(only===null&&canWrite)h+=`<div class="lk-pacts"><div class="lk-acts"><button type="button" id="cwFrom">Hämta från en tidigare vecka</button></div><button type="button" class="lk-pdel" id="clrWk">Rensa veckan</button></div>`;
  v.innerHTML=h;
  v.querySelectorAll('details[data-pf]').forEach(el=>el.addEventListener('toggle',()=>{planFold[el.dataset.pf]=el.open;}));
  {const f1=$('#fpFold'),f2=$('#sbFold');if(f1)f1.addEventListener('toggle',()=>{planFold.fp=f1.open;});if(f2)f2.addEventListener('toggle',()=>{planFold.sb=f2.open;});}
  const rr=()=>keepScroll(()=>renderEdit(v));
  const later=()=>setTimeout(()=>{if(editing&&!inputFocused()&&!document.querySelector('.sheetbg,.ie-card,.idp'))rr();},220);
  v.querySelectorAll('input[data-d],textarea[data-d]').forEach(inp=>{const r=editing.days[+inp.dataset.d].rows[+inp.dataset.i];
    const isFull=inp.classList.contains('full-in');const fit=()=>{if(isFull){inp.style.height='auto';inp.style.height=inp.scrollHeight+'px';}};fit();
    inp.oninput=()=>{fit();if(r.sug){delete r.sug;const sl=v.querySelector(`[data-sugl="${inp.dataset.d}"]`);if(sl)sl.remove();inp.closest('.edrow').classList.remove('issug');}if(isFull)r.full=inp.value;else r.t=inp.value;if(r.s==='p'||r.s==='l'||r.s==='f')return;if(r.auto||!r.c){r.auto=true;r.c=guessCat(r.full??r.t);const sel=v.querySelector(`select[data-cd="${inp.dataset.d}"][data-ci="${inp.dataset.i}"]`);if(sel)sel.value=r.c;}const ks=v.querySelector(`select[data-kd="${inp.dataset.d}"][data-ki="${inp.dataset.i}"]`);if(ks)ks.options[0].textContent=kokAutoLabel(r.t);
      if(inp.classList.contains('dish-in'))showAc(inp,r);};
    if(inp.classList.contains('dish-in')){
      inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();applyFull(r);const ch=parseRow(r);rr();const n=v.querySelector(`input[data-d="${inp.dataset.d}"][data-i="${inp.dataset.i}"]`);if(n&&!ch){n.blur();}}};
      inp.onblur=()=>{setTimeout(()=>{const ac=v.querySelector(`[data-acd="${inp.dataset.d}"][data-aci="${inp.dataset.i}"]`);if(ac)ac.innerHTML='';},180);if(isFull){applyFull(r);return;}if(parseRow(r)){inp.value=r.t;const tl=v.querySelector(`[data-tl="${inp.dataset.d}-${inp.dataset.i}"]`);if(tl)tl.textContent=medText(rowArr(r));later();}};}});
  const showAc=(inp,r)=>{const ac=v.querySelector(`[data-acd="${inp.dataset.d}"][data-aci="${inp.dataset.i}"]`);const q=(r.full??r.t).trim().toLowerCase();
    {const as=accSeg(inp.value);if(as){ac.innerHTML=accSugHTML(as);ac.querySelectorAll('[data-acc]').forEach(b=>{b.onmousedown=e=>e.preventDefault();b.onclick=()=>{const rc=recPool().find(z=>z.k===b.dataset.acc);if(!rc)return;const nv=as.head+rc.t.charAt(0).toLowerCase()+rc.t.slice(1);inp.value=nv;if(r.full!==undefined||inp.classList.contains('full-in'))r.full=nv;else r.t=nv;ac.innerHTML='';inp.focus();};});return;}}
    if(q.length<2||/ med /.test(q)){ac.innerHTML='';return;}const l=dishNames().filter(x=>x.t.toLowerCase().includes(q)&&x.t.toLowerCase()!==q).sort((a,b)=>(b.t.toLowerCase().startsWith(q)-a.t.toLowerCase().startsWith(q))||b.n-a.n).slice(0,6);
    const lq=new Set(l.map(x=>x.t.toLowerCase()));const rl=recPool().filter(rc=>rc.t&&recHas(rc)&&rc.t.toLowerCase().includes(q)&&rc.t.toLowerCase()!==q&&!lq.has(rc.t.toLowerCase())).sort((a,b)=>(b.t.toLowerCase().startsWith(q)-a.t.toLowerCase().startsWith(q))||String(a.t).localeCompare(String(b.t),'sv')).slice(0,3);
    ac.innerHTML=rl.map(rc=>`<button class="acrow" data-actr="${esc(rc.k)}"><i class="ml-l" style="margin:0 6px 0 0;opacity:.7"></i>${esc(rc.t)} <span class="muted small">recept</span></button>`).join('')+l.map(x=>`<button class="acrow" data-act="${esc(x.t)}" data-c="${x.c}">${CAT_ICON[x.c]||'🥘'} ${esc(x.t)}${hasRecIc(x.t)} ${invBadge(x.t)}</button>`).join('');
    ac.querySelectorAll('[data-actr]').forEach(b=>{b.onmousedown=e=>e.preventDefault();b.onclick=()=>{const rc=recPool().find(z=>z.k===b.dataset.actr);if(!rc)return;delete r.full;r.t=rc.t.trim();r.c=rc.rv||guessCat(r.t);r.auto=false;const k0=famOf0(r.t).key;if(k0&&k0!==rc.k&&!rc.x){home.tg=(home.tg||[]).filter(z=>!z.startsWith('al:'+k0+'>'));home.tg.push('al:'+k0+'>'+rc.k);saveHome('tg');mGroups.c=null;rkVer++;}parseRow(r);rr();};});
    ac.querySelectorAll('[data-act]').forEach(b=>{b.onmousedown=e=>e.preventDefault();b.onclick=()=>{delete r.full;r.t=b.dataset.act;r.c=b.dataset.c||guessCat(r.t);r.auto=false;parseRow(r);rr();};});};
  v.querySelectorAll('select[data-kd]').forEach(sel=>sel.onchange=()=>{editing.days[+sel.dataset.kd].rows[+sel.dataset.ki].k=sel.value;});
  v.querySelectorAll('select[data-cd]').forEach(sel=>sel.onchange=()=>{const r=editing.days[+sel.dataset.cd].rows[+sel.dataset.ci];r.c=sel.value;r.auto=false;});
  v.querySelectorAll('[data-note]').forEach(inp=>inp.oninput=()=>{editing.days[+inp.dataset.note].note=inp.value;});
  v.querySelectorAll('[data-mld]').forEach(inp=>inp.oninput=()=>{let l=inp.value.trim();if(l&&!/^https?:\/\//i.test(l))l='https://'+l;editing.days[+inp.dataset.mld].rows[+inp.dataset.mli].ml=l;});
  v.querySelectorAll('[data-mnd]').forEach(inp=>inp.oninput=()=>{editing.days[+inp.dataset.mnd].rows[+inp.dataset.mni].n2=1;editing.days[+inp.dataset.mnd].rows[+inp.dataset.mni].mn=inp.value;});
  v.querySelectorAll('[data-xd]').forEach(b=>b.onclick=()=>{removeRow(+b.dataset.xd,+b.dataset.xi);rr();});
  v.querySelectorAll('[data-mvd]').forEach(b=>b.onclick=()=>openMoveSheet(+b.dataset.mvd,+b.dataset.mvi,v));
  v.querySelectorAll('[data-pmore]').forEach(b=>b.onclick=()=>b.closest('.edday').classList.toggle('more'));
  v.querySelectorAll('[data-byt]').forEach(b=>b.onclick=()=>{const c=b.closest('.edday'),on=c.classList.toggle('byt');editing.bytD=on?+b.dataset.byt:null;b.textContent=on?'Avbryt byte':'Byt rätt';if(!on){const p=c.querySelector('.idp');if(p)p.remove();}});
  v.querySelectorAll('[data-sug]').forEach(b=>b.onclick=()=>openSuggest(+b.dataset.sug,v));
  {const sb=$('#edSwap');if(sb)sb.onclick=()=>{if(editing.swp===undefined)editing.swp=-1;else delete editing.swp;renderEdit(v);};
   if(only===null&&editing.swp!==undefined&&!editing.swpHint){}}
  v.querySelectorAll('[data-ws]').forEach(b=>b.onclick=()=>{const dd=+b.dataset.ws;
    if(editing.swp!==undefined){if(editing.swp===-1){editing.swp=dd;}else if(editing.swp===dd){editing.swp=-1;}else{const a=editing.swp;[editing.days[a],editing.days[dd]]=[editing.days[dd],editing.days[a]];if(editing.iuRows)for(const x of editing.iuRows){if(x.d===a)x.d=dd;else if(x.d===dd)x.d=a;}editing.swp=-1;toast(DAYN[a]+' och '+DAYN[dd].toLowerCase()+' bytte plats');}renderEdit(v);return;}
    editing.wkY=window.scrollY;editing.only=dd;renderEdit(v);window.scrollTo(0,0);});
  dayDrag(v);
  v.querySelectorAll('[data-kb]').forEach(b=>b.onclick=()=>{const d=+b.dataset.kb;kbPickSheet(rc=>{const D=editing.days[d];const r=fillDay(d,kbName(rc),rc.rv);delete r.full;delete r.sug;if(rc.link&&!r.ml)r.ml=rc.link;rr();});});
  v.querySelectorAll('[data-pick]').forEach(b=>b.onclick=()=>{const [dd,tb]=b.dataset.pick.split('|');if(tb==='frys'&&edHemma(+dd,v))return;edPickSheet(+dd,tb||'',v,rr);});
  v.querySelectorAll('.edday.compact[data-eday]').forEach(c=>{const d=+c.dataset.eday;const opn=()=>{v.querySelectorAll('.edday.open').forEach(x=>x.classList.remove('open'));c.classList.add('open');editing.od=d;};
    c.addEventListener('focusin',()=>{if(!c.classList.contains('open'))opn();});
    c.addEventListener('click',e=>{if(e.target.closest('button,a,input,textarea,select,label'))return;try{if(String(getSelection()||'').length)return;}catch(_){}
      if(c.classList.contains('open')){c.classList.remove('open');editing.od=null;const ae=document.activeElement;if(ae&&c.contains(ae)&&ae.blur)ae.blur();}else opn();});});
  v.querySelectorAll('[data-det]').forEach(b=>b.onclick=()=>{if(editing.only===null)editing.wkY=window.scrollY;editing.only=+b.dataset.det;renderEdit(v);window.scrollTo(0,0);});
  const aw=$('#allWeek');if(aw)aw.onclick=()=>{const y=editing.wkY||0;editing.fromDay=editing.only;editing.only=null;renderEdit(v);window.scrollTo(0,y);};
  v.querySelectorAll('[data-wk]').forEach(b=>b.onclick=()=>{const [yy,ww]=b.dataset.wk.split('-').map(Number);const d=editing.only;saveEdit(()=>{startEdit(yy,ww,d);toast('Sparat');});});
  v.querySelectorAll('[data-tg]').forEach(b=>b.onclick=()=>{const r=editing.days[+b.dataset.td].rows[+b.dataset.ti];const arr=r[b.dataset.tg];const val=b.dataset.tv;const ix=arr.indexOf(val);if(ix>=0)arr.splice(ix,1);else arr.push(val);rr();});
  v.querySelectorAll('[data-ax]').forEach(b=>b.onclick=()=>{const i=document.createElement('input');i.className='chipin';i.placeholder=b.dataset.ax==='tb'?'t.ex. Couscous':b.dataset.ax==='gr'?'t.ex. Sugarsnaps':'t.ex. Sweet chili';b.replaceWith(i);i.focus();let done=false;
    const fin=()=>{if(done)return;done=true;const t=i.value.trim();if(t){const r=editing.days[+b.dataset.td].rows[+b.dataset.ti];const arr=r[b.dataset.ax];const T=cap1(t);if(!arr.includes(T))arr.push(T);}rr();};
    i.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();fin();}else if(e.key==='Escape'){done=true;rr();}};i.onblur=fin;});
  v.querySelectorAll('[data-fd]').forEach(b=>b.onclick=()=>{const D=editing.days[+b.dataset.fd];if(D.fest&&D.fest.ic===b.dataset.ic){D.fest=null;}else{D.fest={...(D.fest||{t:'',rep:false}),ic:b.dataset.ic};delete D.fest.fromRep;}rr();});
  v.querySelectorAll('[data-ftext]').forEach(inp=>inp.oninput=()=>{const D=editing.days[+inp.dataset.ftext];D.fest.t=inp.value;delete D.fest.fromRep;});
  v.querySelectorAll('[data-frep]').forEach(c=>c.onchange=()=>{const D=editing.days[+c.dataset.frep];D.fest.rep=c.checked;delete D.fest.fromRep;});
  v.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>{const d=+b.dataset.add;editing.days[d].rows.push({s:b.dataset.s,t:'',c:'',k:'',tb:[],sa:[],gr:[],auto:true});rr();const ins=v.querySelectorAll(`input[data-d="${d}"],textarea[data-d="${d}"]`);ins[ins.length-1].focus();});
  v.querySelectorAll('[data-hdgo]').forEach(b=>b.onclick=()=>edOpenHol(+b.dataset.hdgo));
  v.querySelectorAll('[data-own]').forEach(b=>b.onclick=()=>{const d=+b.dataset.own;editing.days[d].own=true;editing.od=d;rr();const t=v.querySelector(`textarea[data-d="${d}"]`);if(t)t.focus();});
  v.querySelectorAll('[data-hdsug]').forEach(b=>b.onclick=()=>{const r=fillDay(+b.dataset.hdsug,b.dataset.t,b.dataset.c);delete r.full;delete r.sug;rr();});
  v.querySelectorAll('[data-fika]').forEach(b=>b.onclick=()=>{const d=+b.dataset.fika;editing.days[d].rows.push({s:'e',t:b.dataset.t,c:'',k:'',tb:[],sa:[],gr:[],auto:true});editing.od=d;rr();});
  v.querySelectorAll('[data-fill]').forEach(b=>b.onclick=()=>{const r=fillDay(only,b.dataset.fill,b.dataset.c);if(b.dataset.soonid){r.fromSoon=b.dataset.soonid;const x=home.soon.find(z=>z.id===b.dataset.soonid);if(x){r.ml=r.ml||x.link||'';r.mn=r.mn||x.note||'';}}parseRow(r);rr();toast(b.dataset.fill+' tillagd');});
  v.querySelectorAll('[data-more]').forEach(b=>b.onclick=()=>{const t=b.previousElementSibling;if(t)t.classList.add('open');b.remove();});
  {const ds=v.querySelector('[data-dsugall]');if(ds)ds.onclick=()=>openSuggest(only,v);}
  const br=$('#browseIdeas');if(br)br.onclick=()=>{const d=only;saveEdit(()=>{planTarget={y,w,d};go('ideer');});};
  $('#cancelEd').onclick=()=>{const back0=()=>{render();updateBack();window.scrollTo(0,editScroll);};if(edDirty())edAsk(()=>{endEdit();back0();},back0);else{endEdit();back0();}};
  $('#saveEd').onclick=()=>saveEdit();
  {const pb=$('#phBtn');if(pb)pb.onclick=()=>phMenu(v);}
  const fw=$('#fillWeek');if(fw)fw.onclick=()=>{const n=autoSuggest();rr();if(!n)toast('Inga tomma dagar att föreslå för');};
  v.querySelectorAll('[data-sugauto]').forEach(b=>b.onclick=()=>{const n=autoSuggest(+b.dataset.sugauto);rr();if(!n)toast('Hittade inget förslag just nu');});
  v.querySelectorAll('[data-sugr]').forEach(b=>b.onclick=()=>{autoSuggest(+b.dataset.sugr);rr();});
  v.querySelectorAll('[data-sugok]').forEach(b=>b.onclick=()=>{const r=editing.days[+b.dataset.sugok].rows.find(r=>r.sug);if(r)r.sug.ok=true;rr();});
  v.querySelectorAll('[data-sugun]').forEach(b=>b.onclick=()=>{const r=editing.days[+b.dataset.sugun].rows.find(r=>r.sug);if(r)r.sug.ok=false;rr();});
  {const fp=$('#fpT'),fg=$('#fpGo');if(fp){fp.oninput=()=>{editing.fp=fp.value;};const fit=()=>{fp.style.height='auto';fp.style.height=Math.max(fp.scrollHeight,52)+'px';};fp.addEventListener('input',fit);}
   const clearWeek=()=>{for(const D of editing.days){D.rows=[{s:'m',t:'',c:'',k:'',tb:[],sa:[],gr:[],auto:true}];D.note='';}};
   const doClear=()=>{if(!editing.days.some(D=>D.note||D.rows.some(r=>r.s==='m'&&(r.full??r.t).trim())||D.rows.some(r=>r.s!=='m'))){toast('Veckan är redan tom');return;}
     const snap=JSON.stringify(editing.days.map(D=>({rows:D.rows,note:D.note})));clearWeek();rr();
     toastUndo('Veckan är rensad',()=>{JSON.parse(snap).forEach((x,i)=>{editing.days[i].rows=x.rows;editing.days[i].note=x.note;});rr();});};
   const askClear=()=>{if(!editing.days.some(D=>D.note||D.rows.some(r=>r.s==='m'&&(r.full??r.t).trim())||D.rows.some(r=>r.s!=='m'))){toast('Veckan är redan tom');return;}
     const bg=sheetModal(`<h2>Rensa veckan?</h2><p class="hint">Allt ni planerat i vecka ${w} tas bort ur planeringen. Du kan ångra direkt efteråt, och Avbryt kastar alla ändringar.</p><div class="tagbtns"><button class="btn" data-close>Avbryt</button><button class="btn primary" id="clrOk">Rensa veckan</button></div>`,'Rensa veckan');bg.querySelector('#clrOk').onclick=()=>{bg.remove();doClear();};};
   hdrMenu([]);{const cw=$('#clrWk');if(cw)cw.onclick=askClear;const cf=$('#cwFrom');if(cf)cf.onclick=cwPickSource;}
   if(fg)fg.onclick=()=>{let txt=fp.value;const wantFill=FP_FILL.test(txt);txt=txt.replace(FP_FILL,' ');const wantClear=FP_CLEAR.test(txt);txt=txt.replace(FP_CLEAR,' ');
     if(wantClear)clearWeek();
     fpMsgs=[];const L=parseFreePlan(txt);if(!L.length&&!wantFill&&!wantClear){toast('Hittade ingen dag – skriv t.ex. ”tacos på måndag”');fp.focus();return;}
     for(const it of L){const D=editing.days[it.d];if(it.s==='m'){let r=D.rows.find(r=>r.s==='m');if(!r){r={s:'m',t:'',c:'',k:'',tb:[],sa:[],gr:[],auto:true};D.rows.unshift(r);}Object.assign(r,{t:'',tb:[],sa:[],gr:[],c:'',k:'',ml:'',mn:''});delete r.full;delete r.invUse;delete r.sug;r.full=it.t;r.auto=true;applyFull(r);if(!r.c)r.c=guessCat(r.t);if(it.use)fpUse(r,it);}
       else{let r=D.rows.find(r=>r.s==='l'&&!r.t.trim());if(!r){r={s:'l',t:'',c:'',k:''};const mi=D.rows.findIndex(r=>r.s==='m');D.rows.splice(mi+1,0,r);}r.t=it.t;delete r.invUse;if(it.use)fpUse(r,it);}}
     editing.fp='';const days=[...new Set(L.map(x=>x.d))].map(d=>DAYN[d].toLowerCase());rr();if(L.length)toast(`Lade in ${L.length} ${L.length===1?'måltid':'måltider'} på ${days.join(', ')}`+(fpMsgs.length?' · '+fpMsgs.join(' · '):''));else if(wantClear)toast('Veckan är rensad');
     if(wantFill){autoSuggest();rr();}};}
  bindSeasonBox(v);
}
let saving=false;
function errMsg(e){return e&&e.code==='invalid_argument'?'Du har inte behörighet att ändra matsedeln. Be ägaren ge dig redigeringsrätt.':e&&e.code==='quota_exceeded'?'Databasen är full.':e&&e.code==='full'?'Webbläsarens lagring är full. Spara en säkerhetskopia och ta bort några receptbilder.':e&&e.code==='ingen'?'Databasen är inte tillgänglig just nu.':'Det gick inte att spara. Försök igen.';}
async function writeWeek(y,w,m,n,tag,f){
  if(!db)throw {code:'ingen'};const old=getWeek(y,w)||{};
  if(tag===undefined)tag=old.tag||'';if(f===undefined)f=old.f||{};
  const body={y,w,m:m.map(x=>({d:x[0],s:x[1],t:x[2],c:x[3]||'',k:x[4]||'',note:x[5]||'',tb:x[6]||[],sa:x[7]||[],gr:x[8]||[],ml:x[9]||'',mn:x[10]||'',iu:x[11]||null,...(x[12]?{pi:1}:{})})),n,tag,f,at:new Date().toISOString()};
  await db.doc('weeks/'+key(y,w)).set(body);
  overrides.set(key(y,w),{y,w,m,n,tag,f});cache=null;mirror();
}
async function saveEdit(after){
  if(saving)return;const {y,w}=editing;
  const btn=$('#saveEd');saving=true;if(btn){btn.disabled=true;btn.textContent='Sparar…';}
  try{
  for(const D of editing.days){const n0=D.rows.length;D.rows=D.rows.filter(r=>!(r.s==='m'&&r.sug&&!r.sug.ok));if(D.rows.length!==n0&&!D.rows.some(r=>r.s==='m'))D.rows.unshift({s:'m',t:'',c:'',k:'',tb:[],sa:[],gr:[],auto:true});}
  const {m,n,f,tag}=editingToWeek();
    await writeWeek(y,w,m,n,tag,f);
    updateRecurring();
    const used=new Set(editing.days.flatMap(D=>D.rows.filter(r=>r.fromSoon&&r.t.trim()).map(r=>r.fromSoon)));
    if(used.size){home.soon.filter(s=>used.has(s.id)&&soonIsWish(s)).forEach(s=>wishToRec(s.t,s.link,s.note));soonPlanned(used);}
    const wasDay=editing.only!==null;endEdit();
    if(typeof after==='function')after();else{toast((wasDay?'Dagen är sparad':'Veckan är sparad'));render();updateBack();window.scrollTo(0,editScroll);}

  }catch(e){
    console.error(e);if(btn){btn.disabled=false;btn.textContent='Spara';}
    const msg=errMsg(e)+(e&&e.message&&!e.code?' ('+e.message+')':'');const el=$('#edErr');if(el)el.textContent=msg;else toast(msg);if(e&&e.code==='invalid_argument')canWrite=false;
  }finally{saving=false;}
}
