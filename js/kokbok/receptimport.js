/* Kokboken: tolka och importera recept */
// ===== egna recept: formulär, import, laga mat-vy =====

function rfStripNum(l){let p;do{p=l;l=l.replace(/^(?:steg\s*)?\d+\s*[.):]\s*/i,'');}while(l!==p);return l.trim();}
function rfTitleCase(t){t=t.toLowerCase();return t.charAt(0).toUpperCase()+t.slice(1);}
const RF_JUNK=/^(?:(?:cups?|metric|us|imperial|us customary|print|pin|save|scale|share|rate|jump to recipe|print recipe|pin recipe|save recipe|1x|2x|3x|ingredients?|instructions?|method|gör så här|directions?|notes?)\s*(?:[|\/·,]\s*)?)+:?$/i;
function rfSumHTML(S){const t=[[rfMealName(S.meal),'']];if(S.meal==='middag')for(const v of S.rvs)t.push([(RF_RV.find(z=>z[0]===v)||['',''])[1],'rv:'+v]);if(S.kok)t.push([S.kok,'kok']);for(const e of S.egen)t.push([(RF_EGEN.find(z=>z[0]===e)||['',''])[1].replace(/^[^\p{L}]+/u,''),'e:'+e]);return t.map(([x,k])=>`<span class="rf-t">${esc(x)}${k?`<button type="button" data-rfx="${k}" aria-label="Ta bort ${esc(x)}">×</button>`:''}</span>`).join('');}
function rfAuto(S){const title=S.title||'',ing=S.ing.join(' '),all=(title+' '+ing+' '+S.steps+' '+S.temp+' '+S.note).toLowerCase(),tl=title.toLowerCase().replace(/pannkak\w*/g,'');
  let meal='middag';
  if(/bulle|bullar|bröd|fralla|limpa|focaccia|ciabatta|baguette|scones|croissant|bagel|\bdeg\b|knäcke|kex\b/.test(tl))meal='bak';
  else if(/tårta|(?<!pann)kaka|kakor|muffins|brownie|cheesecake|kladd|dessert|glass|mousse|pudding|pannacotta|choklad|godis|kräm\b|paj\b/.test(tl))meal='sott';
  else if(/gröt|frukost|müsli|granola|overnight|smoothie|yoghurt|äggröra/.test(tl))meal='frukost';
  else if(/(sås|dressing|aioli|majonnäs|pesto|chutney|relish|marinad|salsa|guacamole|tzatziki|hummus|vinägrett)$/.test(tl.trim())&&!PROT_RX.test(tl))meal='sas';
  else if(/plock|tapas|ostbricka|tilltugg|crostini|bruschetta|nachos|snacks|\bdip\b/.test(tl))meal='plock';
  const cnt=(rx,w)=>{let n=(tl.match(rx)||[]).length*3;n+=Math.min(3,(ing.toLowerCase().match(rx)||[]).length)*w;return n;};
  const sc={fl:cnt(/pork|ham\b|sausage|fläsk|bacon|skinka|korv|kassler|revben|karré|pancetta|chorizo|prosciutto|isterband|sidfläsk/g,1),
    n:cnt(/beef|mince|nöt|köttfärs|(?<!fläsk)färs|biff|entrecote|oxfilé|högrev|lamm|kalv|flankstek|köttbull/g,1),
    k:cnt(/kyckling|kalkon|anka|chicken|turkey/g,1),f:cnt(/salmon|prawn|shrimp|tuna|cod\b|lax|torsk|sej|fisk|räk|skaldjur|tonfisk|mussl|krabba|röding|sill|scampi|kolja|makrill|hummer/g,1),
    v:cnt(/vegetarisk|vego|halloumi|tofu|quorn|linser|kikärt|bönor|falafel|svamp/g,1)};
  let rv='';let best=0;for(const k of ['fl','n','k','f','v']){if(sc[k]>best){best=sc[k];rv=k;}}
  {const gt=guessCat(title);if(['fl','n','k','f','v'].includes(gt))rv=gt;}
  if(!rv&&meal==='middag'&&ing.trim()&&!PROT_RX.test(ing.toLowerCase()))rv='v';
  const egen=[];const time=S.time;
  if(/snabb|vardagsmiddag|på 15|på 20/.test((title+' '+S.note).toLowerCase())||time===RF_TIME[0])egen.push('snabb');
  if(/långkok|slow cook|pulled|ragu|bourguignon|osso|timmar|3 tim|4 tim/.test(all)||time===RF_TIME[2])egen.push('lang');
  if(/airfryer|air fryer|frityrugn/.test(all))egen.push('air');
  if(/sous vide|tryckkokare|instant pot|multikokare/.test(all))egen.push('sous');
  if(/frysvänlig|går bra att frysa|kan frysas|frysa in/.test(all))egen.push('frys');
  if(/festlig|jul|nyår|påsk|midsommar|gäster|oxfilé|hummer|wellington|tårta|buffé/.test(all))egen.push('fest');
  return {meal,rv,egen,kok:KOK_MAP[guessKok(title+' '+ing)]||''};}

const rfMealName=id=>(RF_MEAL.find(z=>z[0]===id)||EXTRA_CATS.map(z=>[z[0],z[1],z[2]]).find(z=>z[0]===id)||['','','Övrigt'])[2];
function rfTimeFromMin(m){return !m?'':m<30?RF_TIME[0]:m<=60?RF_TIME[1]:RF_TIME[2];}
function rfDecode(s){try{return new DOMParser().parseFromString(String(s||''),'text/html').body.textContent||'';}catch(e){return String(s||'').replace(/<[^>]+>/g,'');}}
function rfIsoMin(s){if(typeof s!=='string')return 0;const m=s.match(/^P(?:T)?(?:(\d+)H)?(?:(\d+)M)?/i);if(!m)return 0;return (+m[1]||0)*60+(+m[2]||0);}
function rfFindRecipe(j){if(!j)return null;if(Array.isArray(j)){for(const x of j){const f=rfFindRecipe(x);if(f)return f;}return null;}
  if(typeof j!=='object')return null;const t=j['@type'];if(t&&(Array.isArray(t)?t.includes('Recipe'):t==='Recipe'))return j;if(j['@graph'])return rfFindRecipe(j['@graph']);return null;}
function rfFromLD(r){const flat=x=>{if(!x)return [];if(typeof x==='string')return rfDecode(x).split(/\n+/).map(s=>s.trim()).filter(Boolean);if(Array.isArray(x))return x.flatMap(flat);if(x.itemListElement)return flat(x.itemListElement);return flat(x.text||x.name||'');};
  let port='';const y=r.recipeYield;const ys=Array.isArray(y)?y.join(' '):String(y||'');const pm=ys.match(/\d+/);if(pm)port=pm[0];
  const min=rfIsoMin(r.totalTime)||(rfIsoMin(r.prepTime)+rfIsoMin(r.cookTime));
  return {title:rfDecode(r.name||'').trim(),port,min,ing:flat(r.recipeIngredient),steps:flat(r.recipeInstructions).join('\n'),temp:rfTemp((flat(r.recipeInstructions)).join(' '))};}
function rfTemp(txt){const m=String(txt).match(/(\d{2,3})\s*(?:°\s*C?|grader)(?:[^.\n]{0,30}?(\d+(?:[–-]\d+)?)\s*(min(?:uter)?|tim(?:me|mar)?))?/i);if(!m)return '';return m[1]+'°C'+(m[2]?` i ${m[2]} ${/^min/i.test(m[3])?'min':'tim'}`:'');}
const RF_MEASURE=/\b\d+[\s,.]?\d*\s*(?:g|kg|dl|msk|tsk|st|förp|krm|burk|burkar|cups?|tbsp|tsp|cl|l|ml|port|klyftor?|skivor?|nypor?|näve)\b/i;
const rfParen=l=>String(l).replace(/\s*\((?![^)]*\d)[^)]*\)/g,'').replace(/\s{2,}/g,' ').replace(/\s+([,.])/g,'$1').trim();
function rfClean(l){return String(l).replace(/\s*\(\s*(?:see\s+)?(?:recipe\s+)?notes?\b[^)]*\)/gi,'').replace(/,?\s*\bnotes?\s*\d+(?:\s*(?:[,&]|and)\s*\d+)*/gi,'').replace(/(\d[\d.,]*)\s*(g|kg|ml|l|dl|cl|cm|mm)\s*\/\s*[\d.,½¼¾\/\s-]+\s*(?:oz|lbs?|cups?|fl\.?\s*oz|inch(?:es)?|tbsp|tsp|"|”)/gi,'$1 $2').replace(/\(\s*\)/g,'').replace(/\s+([,.;:)])/g,'$1').replace(/\s{2,}/g,' ').trim();}
function rfShorten(txt){const FILL=/^\s*(this|that|these|it'?s|it is|don'?t|do not|why|tip|note|you can|you'll|you will|if you|feel free|trust me|remember|be sure|make sure|the (?:reason|key|secret)|detta|det |tänk på|obs|tips|du kan|om du|serve immediately|enjoy)/i,WHY=/\b(so that|because|which (?:helps|means|ensures)|this (?:will|helps|ensures)|för att|vilket gör|så att)\b/i;
  return String(txt).split('\n').map(l=>{l=rfClean(l).replace(/^[^–—:]{2,28}\s[–—-]\s+(?=[A-ZÅÄÖ])/,'').replace(/^[^:]{2,28}:\s+(?=[A-ZÅÄÖ])/,'');const ss=l.match(/[^.!?]+[.!?]*/g)||[l];let keep=ss.filter((x,i)=>i===0||!(FILL.test(x)||WHY.test(x)));if(keep.length>2)keep=keep.slice(0,2);
    return keep.join('').replace(/\s*\([^)]{25,}\)/g,'').replace(/,?\s*(?:if desired|if you like|if needed|to taste|and watch as[^.]*|and let it[^.]*)(?=[.,]|$)/gi,'').replace(/\b(?:gently|carefully|thoroughly|really|simply|vigorously|immediately|försiktigt|noggrant)\s+/gi,'').replace(/\s{2,}/g,' ').replace(/\s+([.,])/g,'$1').trim();}).filter(Boolean).join('\n');}
const RF_AMT=/^(?:\d+(?:[\s,.]\d+)?(?:\s*\/\s*\d+)?(?:\s+\d\/\d)?|[½¼¾⅓⅔⅛])(?:\s*[–-]\s*\d+)?(?:\s*(?:g|kg|hg|dl|cl|ml|l|msk|tsk|krm|st|port|förp|burk|burkar|paket|klyftor?|skivor?|nypor?|näve|knippe|kruka|påse|påsar|cm|cups?|tbsp|tsp|oz|lbs?))?\.?$/i;
function rfPairLines(raw){const L=raw.map(l=>String(l).replace(/[ ​]/g,' ').replace(/\s+/g,' ').trim()).filter(Boolean);
  const rSt=/^(gör så här|så här gör du|så gör du|tillagning|instruktioner|metod|gör såhär|directions|instructions|method|steg)\s*:?$/i,rIng=/^(ingredienser|ingredients|du behöver|det här behöver du)\s*:?$/i;
  const stI=L.findIndex(l=>rSt.test(l));const lim=stI<0?L.length:stI;const out=[];
  for(let i=0;i<L.length;i++){let l=L[i];
    if(/^\d{1,3}\s+(?:ingredienser|ingredients)$/i.test(l)){out.push('Ingredienser');continue;}
    if(/^\d[.,]\d\s*\(.*\)$/.test(l)||/^\(?\d[\d\s]*\s*(?:röster|betyg|omdömen|ratings?|votes|reviews?)\)?$/i.test(l))continue;
    if(/^(?:antal )?portioner?$/i.test(l)&&/^\d{1,2}$/.test(L[i+1]||'')){out.push(L[i+1]+' portioner');i++;continue;}
    if(i<lim&&RF_AMT.test(l)&&i+1<lim){const n=L[i+1];if(n&&/\p{L}/u.test(n)&&!RF_AMT.test(n)&&n.length<=80&&!rIng.test(n)&&!rSt.test(n)&&!/^\d/.test(n)){out.push(l+' '+n);i++;continue;}}
    out.push(l);}
  return out;}
function parseRecipeText(text){const rIngH=/^(ingredienser|ingredients|du behöver|det du behöver|det här behöver du|vad du behöver|what you need)\b(?=[^.!?]{0,70}$).*$/i,rStH=/^(gör så här|så här gör du|så gör du|tillagning|instruktioner|metod|gör såhär|directions|instructions|method|steg)\s*:?$/i;
  let raw=String(text).split(/\r?\n/);{const ni=raw.findIndex((l,k)=>k>3&&(/^\s*(?:recipe\s+)?notes?\s*:?\s*$/i.test(l)||/^\s*notes?\s*\d+\s*[:.)]/i.test(l)||/^\s*nutrition(?:al)?(?: facts| information)?\s*:?\s*$/i.test(l)));if(ni>0)raw=raw.slice(0,ni);}
  raw=rfPairLines(raw);const BUL=new Set(raw.filter(l=>/^\s*[▢☐□•\-*▪◦·]\s+\S/.test(l)).map(l=>l.replace(/[\u00a0\u200b]/g,' ').replace(/\s+/g,' ').trim().replace(/^[▢☐□☑✓✔•\-*▪◦·]+\s*/,'').replace(/\s+([,.;:!?])/g,'$1').trim()));
  const lines=raw.map(l=>l.replace(/[\u00a0\u200b]/g,' ').replace(/\s+/g,' ').trim().replace(/^[▢☐□☑✓✔•\-*▪◦·]+\s*/,'').replace(/\s+([,.;:!?])/g,'$1').trim()).filter(l=>l&&!(RF_JUNK.test(l)&&!rIngH.test(l)&&!rStH.test(l))&&!/^\d+\s*[.):]?$/.test(l));if(!lines.length)return null;
  const isCaps=l=>/[A-ZÅÄÖ]{3}/.test(l)&&l===l.toUpperCase()&&!/\d/.test(l)&&l.length<=45;
  for(let i=0;i<lines.length;i++)if(isCaps(lines[i])&&!rIngH.test(lines[i])&&!rStH.test(lines[i])){if(RF_JUNK.test(lines[i]))lines[i]='';else lines[i]='# '+rfTitleCase(lines[i].replace(/:$/,''));}
  for(let i=lines.length-1;i>=0;i--)if(!lines[i])lines.splice(i,1);
  const rIng=rIngH,rSt=/^(gör så här|så här gör du|så gör du|tillagning|instruktioner|metod|gör såhär|directions|instructions|method|steg)\s*:?$/i;
  const stripN=l=>rfStripNum(l.replace(/^[-•*▪]\s*/,''));
  let title='',i0=0;const ing0=/^[\d½¼¾⅓⅔⅛][\d½¼¾⅓⅔⅛\s\/.,–-]*\s*(g|gram|kg|hg|dl|cl|ml|l|liter|msk|tsk|krm|st|stycken|port|förp|paket|påse|påsar|burk|burkar|klyfta|klyftor|skiva|skivor|näve|nypa|cup|cups|tbsp|tsp|oz|lb|pinch|clove|cloves|can|cans)\b/i.test(lines[0]);
  if(!ing0&&!rIng.test(lines[0])&&!rSt.test(lines[0])&&lines[0].length<=100){title=lines[0].replace(/^recept\s*:?\s*/i,'');i0=1;}
  if(/^# /.test(lines[0])){title='';i0=0;}
  const body=lines.slice(i0);const all=lines.join('\n');
  let port='';const pm=all.match(/(\d+)\s*(?:portioner|portion|port\.?|personer|pers\.?)\b/i)||all.match(/(?:portioner|port|ger|antal portioner|serves|makes|yield|servings)\s*:?\s*(\d+)/i);if(pm&&+pm[1]>=1&&+pm[1]<=60)port=pm[1];
  let min=0;for(const l of body.slice(0,14)){if(l.length<=50&&/(\d+)\s*(min|tim|h\b)/i.test(l)&&!/°|grader/.test(l)){const h=l.match(/(\d+(?:[.,]\d+)?)\s*(?:tim|timmar|timme|h)\b/i),m=l.match(/(\d+)\s*min/i);min=(h?Math.round(parseFloat(h[1].replace(',','.'))*60):0)+(m?+m[1]:0);break;}}
  const ingH=body.findIndex(l=>rIng.test(l)),stH=body.findIndex(l=>rSt.test(l));
  const isMeta=l=>/^(serves|makes|yield|servings|prep|cook|total|portioner|port|tid|tillagningstid|total tid|förberedelse|ger|antal)\b/i.test(l)||(l.length<=40&&/^\D*\d+\s*(portioner|port|personer)\b/i.test(l))||(l.length<=40&&/^\D{0,20}\d+\s*(min|tim)/i.test(l)&&!/°/.test(l));
  let ing=[],steps=[];
  const isIng=l=>l.length<=200&&(/^[\d½¼¾⅓⅔⅛]/.test(l)&&!/^\d+\s*[.)]\s+\p{L}{3,}/u.test(l)||RF_MEASURE.test(l));
  const head=l=>!/\d/.test(l)&&l.length<=30&&!/[.!?]$/.test(l);
  if(ingH>=0){let mode='';
    body.forEach((l,k)=>{if(rIng.test(l)){mode='ing';return;}if(rSt.test(l)){mode='st';return;}
      if(isMeta(l))return;
      if(!mode){if(isIng(l))ing.push(l.replace(/^[-•*▪]\s*/,''));return;}
      if(mode==='st'){steps.push(stripN(l));return;}
      if(/^# /.test(l)){ing.push(l);return;}if(BUL.has(l)&&!/:$/.test(l)){ing.push(l);return;}if(isIng(l))ing.push(l.replace(/^[-•*▪]\s*/,''));else if(head(l)&&k<body.length-1&&isIng(body[k+1]||''))ing.push('# '+l.replace(/:$/,''));else if(l.length>40)steps.push(stripN(l));else ing.push(l.replace(/^[-•*▪]\s*/,''));});}
  else{let first=-1;body.forEach((l,k)=>{if(first<0&&isIng(l)&&!isMeta(l))first=k;});
    body.forEach((l,k)=>{if(isMeta(l)||rSt.test(l)||rIng.test(l))return;if(/^# /.test(l)){if(steps.length===0)ing.push(l);return;}if(isIng(l)&&(first<0||k>=first)&&steps.length===0)ing.push(l.replace(/^[-•*▪]\s*/,''));else if(first>=0&&k>first&&head(l)&&steps.length===0&&k<body.length-1&&isIng(body[k+1]||''))ing.push('# '+l.replace(/:$/,''));else if(l.length>=20)steps.push(stripN(l));});}
  {const nk=x=>String(x).toLowerCase().replace(/[^\p{L}\d]/gu,'');const ik=new Set(ing.map(nk));steps=steps.filter(l=>l&&!rSt.test(l)&&!ik.has(nk(l)));}
  ing=ing.map(rfClean).filter(Boolean);steps=steps.map(rfClean).filter(Boolean);
  return {title:title.slice(0,100),port,min,ing,steps:steps.join('\n'),temp:rfTemp(all)};}
async function rfFetchRecipe(url){const ctl=new AbortController();const to=setTimeout(()=>ctl.abort(),9000);
  try{const rs=await fetch('https://api.allorigins.win/raw?url='+encodeURIComponent(url),{signal:ctl.signal});if(!rs.ok)throw new Error('http');const html=await rs.text();
    const re=/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi;let m;while((m=re.exec(html))){try{const f=rfFindRecipe(JSON.parse(m[1].trim()));if(f)return rfFromLD(f);}catch(e){}}return null;}
  catch(e){return null;}finally{clearTimeout(to);}}
function rkTodayHTML(){return '';try{const dt=new Date();const iw=isoWeek(dt);const W=getWeek(iw.y,iw.w);if(!W)return '';const d=(dt.getDay()+6)%7;const seen=new Set(),out=[];
  for(const x of W.m.filter(x=>x[0]===d&&x[1]==='m')){const k=famOf(x[2]).key;if(seen.has(k))continue;const r=recOf(k);if(!r)continue;seen.add(k);out.push(r);}
  if(!out.length)return '';
  return `<div class="rk-today"><div class="rk-tl">På menyn idag</div>${out.map(r=>`<button type="button" class="rk-tr" data-go="${esc(slug(r.k))}"><span>${esc(r.t)}</span><span class="rk-wr">›</span></button>`).join('')}</div>`;}catch(e){return '';}}
(function(){const upd=()=>{const b=document.querySelector('.rfinline .rfbar');if(b)b.classList.toggle('top',window.scrollY<=40);};addEventListener('scroll',upd,{passive:true});try{new MutationObserver(upd).observe(document.body,{childList:true,subtree:true});}catch(e){}})();
function rfShotsErr(e){return e&&e.msg?e.msg:e&&e.code==='not_granted'?'Claude fick inte läsa bilderna den här gången.':e&&e.code==='rate_limited'?'För många förfrågningar just nu. Prova igen om en stund.':'Det gick inte att läsa skärmdumparna. Prova igen.';}
async function rfShotsRecipe(fl,ch){const sample=await smGetSample();let lim=null;try{lim=sample&&sample.limits?await sample.limits():null;}catch(e){}
  if(!sample||!lim||!lim.images)throw {msg:'Bildläsning finns inte här just nu. Klistra in texten i stället.'};
  const blobs=[];for(const f of fl)blobs.push(await rfShrinkImg(f));
  const r=await sample.json(`Du läser skärmdumpar av ett recept (en eller flera bilder i följd) åt en svensk familj. Skriv av receptet så troget som möjligt på originalspråket, hitta inte på något och lägg inte till något som inte syns. Slå ihop bilderna till ett enda recept. Svara bara med JSON på formen {"title":string,"port":number eller "","min":number (total tid i minuter, annars 0),"ing":[string],"steps":[string],"temp":string}. Skriv varje ingrediens på en rad med mängd först. Om ingredienserna är indelade i grupper (t.ex. "Sås"), lägg in en rad som börjar med "# " före gruppen. "steps" är tillagningsstegen i ordning utan nummer.${ch?` Gör dessutom exakt dessa ändringar i receptet och skriv det ändrade receptet: ${JSON.stringify(String(ch).slice(0,500))}`:''}`,{images:blobs,modelTier:'default',cache:false});
  if(!r||!Array.isArray(r.ing)||(!r.ing.length&&!(r.steps||[]).length))throw {msg:'Jag hittade inget recept på bilderna. Prova en tydligare skärmdump.'};
  return {title:String(r.title||'').slice(0,100),ing:r.ing.map(x=>rfClean(String(x).slice(0,200))).filter(Boolean),steps:(Array.isArray(r.steps)?r.steps:[]).map(x=>rfStripNum(rfClean(String(x).slice(0,600)))).filter(Boolean).join('\n'),port:r.port?String(r.port).slice(0,10):'',min:+r.min||0,temp:String(r.temp||'').slice(0,40)};}
async function rfShrinkImg(file){const bm=await createImageBitmap(file);const sc=Math.min(1,1600/Math.max(bm.width,bm.height));const c=document.createElement('canvas');c.width=Math.round(bm.width*sc);c.height=Math.round(bm.height*sc);c.getContext('2d').drawImage(bm,0,0,c.width,c.height);try{bm.close();}catch(e){}return await new Promise((res,rej)=>c.toBlob(b=>b?res(b):rej(new Error('img')),'image/jpeg',0.85));}
