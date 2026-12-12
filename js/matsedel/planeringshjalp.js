/* Matsedel: Hjälp mig planera (val, sökning och förslag) */
const PH_STOP=new Set('något nåt ngt med och eller vi vill ha äta middag till en ett sugen sugna på god gott som har hemma använda upp behöver rätt mat gärna lite för idag kväll ikväll the'.split(' '));
const PH_FAST=/^(snabb\w*|enkel|enkelt|fort|kvick\w*|vardag\w*|minuter|min|15|20|30)$/,PH_SLOW=/^(långkok\w*|länge|söndag\w*|mustig\w*|helg\w*)$/,PH_KID=/^(barn\w*)$/;
const PH_TYPES=[[/^gryt/,/gryta|stew|casserole|ragu|ragù|kalops|curry|chili/i],[/^sopp/,/soppa|soup|chowder/i],[/^pasta|^spag/,/pasta|spag|lasagn|penne|noodle|carbonara|macaroni|makaron/i],[/^gratäng/,/gratäng|gratin|bake|lasagn/i],[/^wok/,/wok|stir.?fry/i],[/^paj/,/paj|pie|quiche/i],[/^sallad/,/sallad|salad/i],[/^curry/,/curry|korma|tikka|masala/i],[/^pizza/,/pizza/i],[/^tacos?$/,/taco|burrito|quesadilla|fajita/i]];
// råvaror: [ordet man skriver, vad som räknas som träff, närmaste släkting om inget hittas, släktingens namn]
const PH_ING=[[/^kyckling|^chicken/,/kyckling|chicken/i],[/^högrev|^märgpipa|^grytbit|^oxbringa/,/högrev|chuck|brisket|grytbit/i,/nöt|beef|biff|oxe/i,'nötkött'],[/färs$|^mince/,/färs|mince|köttbull|burger|bolognese/i],[/^nöt|^biff|^beef/,/nöt|beef|biff|steak|oxfil/i],[/^fläsk|^karré|^kassler/,/fläsk|pork|karré|kassler/i],[/^bacon/,/bacon/i],[/^korv/,/korv|sausage|chorizo/i],[/^lax/,/(^|[^a-zåäö])lax|salmon/i,/fisk|fish/i,'fisk'],[/^torsk|^sej|^kolja|^vitfisk/,/torsk|vitfisk|(^|[^a-zåäö])sej|kolja|cod/i,/fisk|fish/i,'fisk'],[/^räk/,/räk|shrimp|prawn|scampi/i],[/^fisk/,/fisk|fish|lax|salmon|torsk|(^|[^a-zåäö])sej|kolja/i],[/^veg/,/veg|halloumi|tofu|quorn|linser|kikärt|bön/i],[/^potatis/,/potatis|potato/i],[/^ris$/,/(^|[^a-zåäö])(ris|rice|risotto)/i],[/^svamp|^champinjon|^kantarell/,/svamp|champinjon|kantarell|mushroom/i]];
const PH_SLOWRX=/långkok|gryta|kalops|ragu|ragù|bourguignon|stew|casserole|braise|slow|pulled|grytstek|fläskstek|söndagsstek|oxstek|ossobuco|cassoulet/i,PH_QUICKRX=/snabb|quick|(15|20|30).?min|wok|stir.?fry|pasta|spaghetti|taco|wrap|quesadilla|omelett|korv|toast|macka|nudl|noodle/i;
function phParse(q){const o={fast:false,slow:false,kid:false,types:[],ings:[]};
  for(const w of String(q||'').toLowerCase().split(/[^a-zåäöé0-9]+/).filter(Boolean)){
    if(PH_STOP.has(w))continue;if(PH_FAST.test(w)){o.fast=true;continue;}if(PH_SLOW.test(w)){o.slow=true;continue;}if(PH_KID.test(w)){o.kid=true;continue;}
    const g=PH_ING.find(x=>x[0].test(w));if(g){o.ings.push({w,rx:g[1],alt:g[2],altName:g[3]});continue;}
    const t=PH_TYPES.find(x=>x[0].test(w));if(t){o.types.push(t[1]);continue;}
    if(w.length<3)continue;const stem=w.length>4?w.replace(/(or|ar|er|en|n)$/,''):w;o.ings.push({w,rx:new RegExp('(^|[^a-zåäö])'+stem,'i')});}
  return o;}
const phMin=s=>{const t=String(s||'');const h=t.match(/(\d+)\s*(tim|h)/i),m=t.match(/(\d+)\s*min/i);return (h?+h[1]*60:0)+(m?+m[1]:0);};
function phPool(){const own=recItems().filter(it=>rkMealOf(it.meal)==='middag'&&it.rate!=='no'&&(it.rec||(it.n||0)>=2)).map(it=>({t:it.t,txt:it.t+' '+((it.rec&&it.rec.ing)||''),min:phMin(it.rec&&it.rec.time),c:it.c||'',link:(it.rec&&it.rec.link)||'',go:it.has?it.go:'',own:true,n:it.n||0,fav:it.rate==='fav',kid:!!it.kid}));
  const seen=new Set(own.map(x=>x.t.toLowerCase()));
  return own.concat(RLIB.filter(r=>!seen.has(r.t.toLowerCase())).map(r=>({t:r.t,txt:r.t+' '+r.i,min:r.m,c:r.c,link:r.u,src:r.s})));}
// returnerar alla träffar i ordning, plus en rad om vad som fick släppas
function phSearch(q){const o=phParse(q),pool=phPool();let note='';
  const timeOk=x=>{if(o.fast){if(x.min)return x.min<=35;return PH_QUICKRX.test(x.t)&&!PH_SLOWRX.test(x.t);}if(o.slow)return x.min>=60||PH_SLOWRX.test(x.t);return true;};
  const typeOk=x=>!o.types.length||o.types.some(rx=>rx.test(x.t));
  let ings=o.ings.map(i=>({...i}));
  for(const i of ings)if(!pool.some(x=>i.rx.test(x.txt))){if(i.alt){note=`Hittade inget med ${i.w}. Här är annat med ${i.altName}.`;i.rx=i.alt;}else{note=`Hittade inget med ”${i.w}”.`;i.skip=true;}}
  ings=ings.filter(i=>!i.skip);
  if(o.ings.length&&!ings.length&&!o.fast&&!o.slow&&!o.types.length&&!o.kid)return {list:[],note,o};
  let L=pool.filter(x=>ings.every(i=>i.rx.test(x.txt)));
  let F=L.filter(x=>timeOk(x)&&typeOk(x));
  if(!F.length&&L.length&&(o.fast||o.slow||o.types.length)){F=L.filter(typeOk);if(!F.length)F=L;note=(note?note+' ':'')+'Inget passade allt ni skrev, så här är det närmaste.';}
  const score=x=>(x.own?3:0)+(x.fav?2:0)+(o.kid&&(x.kid||x.fav)?4:0)+Math.min(2,Math.log(1+(x.n||0)))+(o.fast&&x.min&&x.min<=30?2:0)+Math.random()*3;
  const S=F.map(x=>[score(x),x]).sort((a,b)=>b[0]-a[0]).map(p=>p[1]);
  // blanda så att både era egna och nya tips syns
  const A=S.filter(x=>x.own),B=S.filter(x=>!x.own),list=[];while(A.length||B.length){list.push(...A.splice(0,3),...B.splice(0,3));}
  if(o.fast&&list.some(x=>!x.min))note=(note?note+' ':'')+'Tiden står inte på alla recept, så kolla innan ni börjar.';
  return {list,note,o};}
function phMenu(v){const {y,w}=editing;
  const bg=sheetModal(`<h2>Hjälp mig planera</h2><div class="ph-opts"><button type="button" class="ph-opt" data-ph="skriv"><b>Jag vet vad vi vill äta</b><span>Skriv alla dagar på en gång</span></button><button type="button" class="ph-opt" data-ph="sok"><b>Ge oss förslag</b><span>Sök bland era recept och receptbanken</span></button><button type="button" class="ph-opt" data-ph="prep"><b>Vad behöver vi förbereda?</b><span>Se vad som kan tinas eller göras i förväg</span></button></div>`,'Hjälp mig planera');
  bg.querySelectorAll('[data-ph]').forEach(b=>b.onclick=()=>{const k=b.dataset.ph;bg.remove();
    if(k==='sok'){phSheet(v);return;}
    if(k==='prep'){saveEdit(()=>setTimeout(()=>prepSheet(y,w),250));return;}
    const ff=$('#fpFold');if(!ff)return;ff.open=true;planFold.fp=true;setTimeout(()=>{const t=$('#fpT');if(t){t.focus();ff.scrollIntoView({block:'center',behavior:'smooth'});}},80);});}
// Ge oss förslag: skriv vad ni är sugna på, välj en rätt och lägg den på en dag i veckan som planeras
function phSheet(v){let res=null,shown=6,pickI=-1;
  const bg=sheetModal(`<h2>Ge oss förslag</h2><label class="small muted" for="phQ">Vad är ni sugna på, eller behöver använda upp? Annars kan du lämna tomt.</label><input id="phQ" class="ra-in ph-q" enterkeyhint="search" autocomplete="off" placeholder="t.ex. något snabbt med kycklingfilé"><button type="button" class="btn primary" id="phGo" style="width:100%;justify-content:center">Föreslå</button><div id="phRes"></div>`,'Ge oss förslag');
  const box=bg.querySelector('#phRes'),inp=bg.querySelector('#phQ');
  if(homeOn&&home.inv.length){const nm=[...new Set(home.inv.filter(x=>x.cat!=='rest'&&(invIsOld(x)||invGrp(x)[0]==='protein')).sort((a,b)=>invIsOld(b)-invIsOld(a)).map(x=>invName(x.t).toLowerCase()))].slice(0,6);
    if(nm.length){const row=document.createElement('div');row.className='hd-quick';row.style.margin='10px 0 18px';row.innerHTML='<small class="muted" style="width:100%">Från hemma:</small>'+nm.map(n=>`<button type="button" data-phh="${esc(n)}">${esc(n)}</button>`).join('');inp.after(row);
      row.querySelectorAll('[data-phh]').forEach(b=>b.onclick=()=>{inp.value='med '+b.dataset.phh;bg.querySelector('#phGo').click();});}}
  const days=i=>`<div class="ph-days">${[0,1,2,3,4,5,6].map(d=>{const r=editing.days[d].rows.find(r=>r.s==='m'&&(r.full??r.t).trim());return `<button type="button" class="chip${r?' has':''}" data-phd="${d}" data-phi="${i}"${r?` title="Ersätter ${esc(r.full??r.t)}"`:''}>${DAYS3[d]} ${addDays(isoMonday(editing.y,editing.w),d).getUTCDate()}${r?' ↻':''}</button>`;}).join('')}</div><div class="small muted">↻ betyder att dagens rätt byts ut.</div>`;
  const draw=()=>{if(!res)return;const L=res.list.slice(0,shown);
    box.innerHTML=(res.note?`<p class="hint">${esc(res.note)}</p>`:'')+(L.length?L.map((x,i)=>`<div class="ph-r"><div class="ph-t"><b>${esc(x.t)}</b><small>${esc([x.own?(x.go?'Ert recept':'Lagat förut'):x.src,x.min?x.min+' min':''].filter(Boolean).join(' · '))}</small></div><div class="ph-a">${x.link?`<a class="qelink" href="${esc(okLink(x.link))}" target="_blank" rel="noopener noreferrer">Recept ↗</a>`:''}<button type="button" class="btn small" data-pha="${i}" aria-expanded="${i===pickI}">Lägg på dag</button></div>${i===pickI?days(i):''}</div>`).join('')+(res.list.length>shown?'<button type="button" class="btn" id="phMore" style="width:100%;justify-content:center">Visa fler</button>':''):'<p class="hint">Inga förslag. Prova ett annat ord, till exempel kyckling, soppa eller snabbt.</p>');
    box.querySelectorAll('[data-pha]').forEach(b=>b.onclick=()=>{pickI=pickI===+b.dataset.pha?-1:+b.dataset.pha;draw();});
    const m=box.querySelector('#phMore');if(m)m.onclick=()=>{shown+=6;draw();};
    box.querySelectorAll('[data-phd]').forEach(b=>b.onclick=()=>{const x=res.list[+b.dataset.phi],d=+b.dataset.phd,D=editing.days[d];
      let r=D.rows.find(r=>r.s==='m');if(!r){r={s:'m'};D.rows.unshift(r);}Object.assign(r,{t:x.t,c:x.c||guessCat(x.t),k:'',n:'',tb:[],sa:[],gr:[],ml:okLink(x.link||''),mn:'',auto:false});delete r.full;delete r.sug;delete r.fromSoon;
      pickI=-1;keepScroll(()=>renderEdit(v));draw();toast(x.t+' på '+DAYN[d].toLowerCase()+'. Tryck Spara när veckan är klar.');});};
  const run=()=>{res=phSearch(inp.value);shown=6;pickI=-1;draw();inp.blur();};
  bg.querySelector('#phGo').onclick=run;inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();run();}};}
