/* Frysens lagerlogik: tolka varor, nyckelord, kategorier och förslag på rätter av det som finns i frysen.
   (Det som blev kvar av Hemma-vyn: skåp, hyllor, matkorg och kvittoläsning är borttagna.) */

const INV_LOC={frys:['❄️','Frys'],kyl:['🧊','Kyl'],skafferi:['🥫','Skafferi']};
const INV_CAT={flask:'Fläsk & korv',farss:'Köttfärs',kyckling:'Kyckling & kalkon',kott:'Nöt & annat kött',fisk:'Fisk',fardig:'Färdigmat',tillb:'Tillbehör',mejeri:'Mejeri',gron:'Grönsaker',brod:'Bröd',rest:'Rester & Matlådor',ovr:'Övrigt'};
const INV_RX=[
 ['tillb',/krokett|pommes|potatisvåffl|potatisbull|klyftpotatis|ugnspotatis|hasselback|rösti|röstitrian|potatisgratäng|potatismos|(?<![a-zåäö])mos(?![a-zåäö])|lökring|majskolv|stekt potatis|smashed|tater ?tots|frites/],
 ['fardig',/pizza(?!deg|bott|sås|krydd)|panerad(?! fisk)|nugget|tenders|pirog|dumpling|gyoza|vårrull|färdigrätt|färdigmat|crispy|fish ?(?:and|&) ?chips|köttbull|vegobull|falafel|pannkak|plättar|piroger|kåldolm|wraps? |burrito|enchilada|piroshki|empanada|quiche|paj(?![a-zåäö])/],
 ['fisk',/lax|torsk|fisk|(?<![a-zåäö])sej|tonfisk|räk|scampi|sill|makrill|kolja|rödspätta|abborre|gös|öring|skaldjur|mussl|krabba|surimi|pangasius|pollock|alaska|hoki|havskatt|rödtunga|piggvar|hälleflundra|flundra|strömming|ansjovis|kaviar|ostron|hummer|bläckfisk|calamari|kräft|kammussl/],
 ['farss',/färs(?!sås|k)|hamburgare|burgare/],
 ['rest',/rest|matlåd|låda|lådor|portion|soppa|gryta|köttfärssås|skinksås|bolognese|ragu|ragù|currysås|gräddsås|kantarellsås|svampsås|stuvning|pyttipanna|chili con|(?<![a-zåäö])chili(?![a-zåäö ])|dahl|gulasch|kalops|stroganoff|hemgjord|hemlagad|tomatsås|ostsås|bearnaise|(?<!soja|fisk|ostron|chili|sweet chili |soy |worcester)sås$/],
 ['brod',/bröd|(?<!kött|vego|fisk|kyckling|potatis|falafel)bulle|(?<!kött|vego|fisk|kyckling|potatis|falafel)bullar|baguette|tortilla|pita|naan|limpa|fralla|frallor|croissant|pizzadeg|pizzabott|(?<!pann)kaka|(?<!pann)kakor|bagel|scones|muffin/],
 ['mejeri',/mjölk|yoghurt|kvarg|keso|kesella|grädde|gräddfil|cr[eèé]me fraiche|(?<![a-zåäö])smör(?!deg)|bregott|margarin|(?<![a-zåäör])ost(?![a-zåäö])|(?<=[a-zåäö])ost(?![a-zåäö])|ostbit|ostar|cheddar|brie|mozzarella|parmesan|feta|halloumi|prästost|herrgård|grevé|(?<![a-zåäö])ägg(?![a-zåäö])|crème|creme/],
 ['kyckling',/(?<!korv)kyckling(?![a-zåäö]*korv)|kalkon|anka(?![a-zåäö])|chicken/],
 ['flask',/korv|wurst|chorizo|salsicc|merguez|kabanoss|cabanoss|wiener|isterband|salami|mortadella|bacon|skinka|kassler|fläsk|späck|karré|revben|kotlett|pancetta|prosciutto|lufttorkad|pork|hot ?dog|medwurst|leverpastej/],
 ['kott',/fransyska|kött|biff|filé|file|lamm|högrev|entrecote|schnitzel|pulled|älg|vilt|kalv|oxfilé|rostbiff|bog|grytbitar/],
 ['gron',/ärt|bön|majs|broccoli|spenat|grönsak|bär|hallon|jordgubb|lingon|wok|morot|morötter|paprika|lök|blomkål|sparris|svamp|potatis|rotfrukt|zucchini|tomat|gurka|sallad|frukt|mango|ananas|edamame|grönkål|purjo|squash|pumpa|avokado/]];
function guessInvCat(t){const s=t.toLowerCase();for(const [c,rx] of INV_RX)if(rx.test(s))return c;return 'ovr';}
const UNITS='st|stycken|pkt|paket|förp|förpackning|förpackningar|frp|burk|burkar|påse|påsar|kg|hg|g|gram|l|liter|dl|cl|ml|bit|bitar|skiva|skivor|port|portion|portioner|låda|lådor|matlåda|matlådor|limpa|limpor|flaska|flaskor|tub|tuber|ask|askar|kartong|kartonger|tetra|tetror|rulle|rullar|knippe|knippen|huvud|huvuden|klyfta|klyftor|nät|tråg|back|backar|kruka|krukor|pack|fat|glas|dunk|hink|kassar|kasse|bunt|tärning|tärningar|bägare|tråg';
function parseInv(s){s=s.trim().replace(/\s+/g,' ').replace(/½/g,'0,5').replace(/^en halv /i,'0,5 ').replace(/^halv /i,'0,5 ').replace(/^(en|ett) /i,'1 ').replace(/^två /i,'2 ').replace(/^tre /i,'3 ');let q=1,u='',t=s,m,pk='';const fp=(n,un)=>String(n).replace('.',',')+' '+un.toLowerCase().replace(/^gram$/,'g').replace(/^liter$/,'l');
  if((m=s.match(new RegExp('^(\\d+)\\s*('+UNITS+')?\\s*(?:x|×|à|á)\\s*(\\d+(?:[.,]\\d+)?)\\s*(g|kg|hg|gram|ml|cl|dl|l|liter)\\b\\.?\\s+(.+)$','i')))){q=+m[1];u=(m[2]||'').toLowerCase();if(u==='st')u='';t=m[5].trim();return {t:t.charAt(0).toUpperCase()+t.slice(1),q:q>0?q:1,u,p:fp(m[3].replace(',','.'),m[4])};}
  if((m=s.match(new RegExp('^(.+?)\\s+(\\d+)\\s*('+UNITS+')?\\s*(?:x|×|à|á)\\s*(\\d+(?:[.,]\\d+)?)\\s*(g|kg|hg|gram|ml|cl|dl|l|liter)$','i')))){q=+m[2];u=(m[3]||'').toLowerCase();if(u==='st')u='';t=m[1].trim();return {t:t.charAt(0).toUpperCase()+t.slice(1),q:q>0?q:1,u,p:fp(m[4].replace(',','.'),m[5])};}
  if((m=s.match(new RegExp('^(\\d+(?:[.,]\\d+)?)\\s*('+UNITS+')?\\.?\\s+(.+)$','i')))){q=parseFloat(m[1].replace(',','.'));u=(m[2]||'').toLowerCase();if(u==='st')u='';t=m[3];}
  else if((m=s.match(new RegExp('^(.+?)\\s+x?\\s*(\\d+(?:[.,]\\d+)?)\\s*('+UNITS+')?\\.?$','i')))){t=m[1];q=parseFloat(m[2].replace(',','.'));u=(m[3]||'').toLowerCase();if(u==='st')u='';}
  else if((m=s.match(new RegExp('^(.+?)\\s+(\\d+(?:[.,]\\d+)?)\\s*('+UNITS+')\\.?\\s+(.+)$','i')))){t=m[1]+' '+m[4];q=parseFloat(m[2].replace(',','.'));u=m[3].toLowerCase();if(u==='st')u='';}
  if(u&&/^(g|kg|hg|gram|ml|cl|dl|l|liter)$/.test(u)&&(m=t.match(/^(.+?)\s*x\s*(\d+)$/i))){t=m[1];pk=fp(q,u);q=+m[2];u='';}
  t=t.trim();return {t:t.charAt(0).toUpperCase()+t.slice(1),q:q>0?q:1,u,p:pk};}
const INV_PK=/^(st|styck|stycken|förp|förpackning|förpackningar|frp|pkt|paket|pack|påse|påsar)$/i;
function fmtQty(it){const q=Math.round(it.q*100)/100;const u0=(it.u||'').toLowerCase();const u=/^(förp|förpackning|förpackningar|frp)$/.test(u0)?'förp':/^(pkt|paket|pack)$/.test(u0)?'pkt':/^(påse|påsar)$/.test(u0)?(q===1?'påse':'påsar'):/^(låda|lådor)$/.test(u0)?(q===1?'låda':'lådor'):it.u&&!INV_PK.test(it.u)?it.u:'st';return String(q).replace('.',',')+' '+u+(it.p?' à '+it.p:'');}
const invFixT=t=>String(t).normalize('NFC').replace(/(^|[^a-zåäöé])(a)(lgskav)/gi,(m,p,a,r)=>p+(a==='A'?'Ä':'ä')+r);
const invName=t=>invFixT(t).replace(/^(\d+(?:[,.]\d+)?)\s*(g|kg|hg|dl|cl|ml|l)(?![a-zåäö])/i,'$1 $2');
const INV_STOP=/^(fryst|frysta|färsk|färska|bit|bitar|paket|portion|portioner|rest|rester|hel|hela|liten|stor|stora|små|till|från|eller)$/;
function invKeys(it){const s=it.t.toLowerCase();const keys=[];
  if(it.cat!=='brod')for(const [,rx] of ING)if(rx.test(s))keys.push(rx);
  for(const w of s.split(/[^a-zåäöéü]+/))if(w.length>=4&&!INV_STOP.test(w))keys.push(new RegExp(w.slice(0,Math.max(4,w.length-2))));
  return keys;}
function invMatch(name){if(!homeOn||!home.inv.length||!name)return null;if(!invIdx)invIdx=home.inv.map(it=>[it,invKeys(it)]);const s=name.toLowerCase();for(const [it,ks] of invIdx)if(ks.some(r=>r.test(s)))return it;return null;}
function invBadge(){return '';}
// Alla varor i frysen som passar texten
function invAll(text){if(!homeOn||!home.inv.length||!text)return [];if(!invIdx)invIdx=home.inv.map(it=>[it,invKeys(it)]);const s=String(text).toLowerCase(),seen=new Set(),o=[];
  for(const [it,ks] of invIdx){const n=invName(it.t).toLowerCase();if(!seen.has(n)&&ks.some(r=>r.test(s))){seen.add(n);o.push(it);}}return o;}
// Varorna som en rätt kan använda: efter namnet och receptets ingredienser.
function invUses(name,first){const rc=recOf(famOf(name).key);const L=invAll(name+' '+((rc&&rc.ing)||''));if(first&&!L.includes(first))L.unshift(first);return L.slice(0,4);}
let viewMode='1',homeOn=true;
try{viewMode=localStorage.getItem('matsedel-vy')||'1';}catch(e){}
function isoDay(dt){dt=dt||today;return dt.getFullYear()+'-'+String(dt.getMonth()+1).padStart(2,'0')+'-'+String(dt.getDate()).padStart(2,'0');}
function invAgeDays(it){if(!it.d)return null;const [y,m,d]=it.d.split('-').map(Number);return Math.floor((new Date(today.getFullYear(),today.getMonth(),today.getDate())-new Date(y,m-1,d))/864e5);}
const INV_NEW=[['Korvgryta med paprika och ris','fl'],['Ugnskorv med potatis och rotfrukter','fl'],['Korvpytt med rödbetor och stekt ägg','fl'],['Currywurst med pommes','fl'],['Korv- och linssoppa','fl'],['Pasta med korv, tomat och grädde','fl'],['Korvwok med nudlar','fl'],
 ['Kycklingwok med cashew','k'],['Kycklinggryta med kokosmjölk','k'],['Kycklingtacos med mango','k'],['Ugnskyckling med citron och vitlök','k'],['Krämig kycklingpasta med soltorkade tomater','k'],['Kycklingsoppa med nudlar','k'],
 ['Fiskpinnar i tortilla med coleslaw','f'],['Fisktacos med limemajonnäs','f'],['Lax i ugn med pesto','f'],['Räkpasta med vitlök och chili','f'],['Torsk med äggsås','f'],['Fiskgratäng med spenat','f'],
 ['Köttfärslimpa med gräddsås','n'],['Chili sin carne','v'],['Köttfärsgratäng med potatis','n'],['Tacopaj','n'],['Biffar à la Lindström','n'],['Moussaka','n'],['Lasagne med spenat','n'],['Kåldolmar','n'],
 ['Köttbullar i tomatsås med pasta','n'],['Köttbullar med currysås och ris','n'],['Pyttipanna med köttbullar','n'],
 ['Carbonara med bacon','fl'],['Baconlindad fläskfilé','fl'],['Pannkakor med bacon och lingon','fl'],['Ugnsomelett med bacon','fl'],
 ['Kroketter med ugnsbakad kyckling','k'],['Potatisvåfflor med laxröra','f'],['Pommes med hemgjord burgare','n'],['Lövbiff med rödvinssås','n'],['Wraps med lövbiff och tzatziki','n'],
 ['Halloumi med bulgursallad','v'],['Grönsakssoppa med ost och bröd','v'],['Pasta med broccoli och parmesan','v'],['Blomkålsgratäng','v'],['Majsplättar med avokado','v'],['Naanpizza','v'],['Quesadillas med det som finns','v']];
function invCookIdeas(){
  if(!home.inv.length)return [];const groups=mainGroups().filter(okSuggest);
  const all=groups.map(g=>{const it=invMatch(g.t);if(!it)return null;const age=invAgeDays(it)||0;const U=invUses(g.t,it);return {g,it,sc:Math.log(1+g.n)*1.5+(new Set(U.map(x=>x.loc)).size-1)*2+Math.min(age,120)/30+(weekAge(g.last)<3?-8:0)+Math.random()*4};}).filter(Boolean).sort((a,b)=>b.sc-a.sc);
  const out=[],used=new Map();for(const o of all){const n=used.get(o.it.id)||0;if(n>=1&&out.length<4)continue;used.set(o.it.id,n+1);out.push(o);if(out.length>=4)break;}
  if(out.length<4)for(const o of all)if(!out.includes(o)&&out.length<4)out.push(o);
  return out;}
function invNewIdeas(skip){if(!home.inv.length)return [];const known=new Set(allMeals().map(x=>famOf(mealName(x)).key));const sk=new Set(skip||[]);
  const L=[...INV_NEW,...NEW_DISHES.map(n=>[n[0],n[1]])].filter(n=>!known.has(famOf(n[0]).key)&&!sk.has(n[0]));
  const IK=home.inv.filter(it=>it.cat!=='rest').map(it=>{const ks=new Set();for(const w of it.t.toLowerCase().split(/[^a-zåäöéü]+/)){if(w.length<4||INV_STOP.test(w))continue;ks.add(w.slice(0,Math.max(4,w.length-2)));if(/korv$/.test(w))ks.add('korv');if(/^kyckling/.test(w))ks.add('kyckling');if(/färs/.test(w))ks.add('färs');if(/^fiskpinn/.test(w))ks.delete('fisk');}return [it,[...ks].map(k=>['korv','kyckling','färs','bacon','lax','räk'].includes(k)?new RegExp(k):new RegExp('(^|[^a-zåäö])'+k))];});
  const im=t=>{const s=t.toLowerCase().replace(/färsk/g,'frsk');for(const [it,ks] of IK)if(ks.some(k=>k.test(s)))return it;return null;};
  const out=[],used=new Set();for(const n of L.map(n=>({n,r:Math.random()})).sort((a,b)=>a.r-b.r).map(o=>o.n)){const it=im(n[0]);if(!it||used.has(it.id))continue;const pr=['flask','farss','kyckling','kott','fisk'].includes(it.cat);if(!pr&&out.filter(o=>!o.pr).length>=1)continue;used.add(it.id);out.push({t:n[0],c:n[1],it,pr});if(out.length>=3)break;}
  return out;}
function toastAct(msg,label,fn,ms){const d=document.createElement('div');d.className='toast act';d.innerHTML='<span></span><button type="button"></button>';d.firstChild.textContent=msg;d.querySelector('button').textContent=label;document.querySelectorAll('.toast').forEach(x=>x.remove());document.body.appendChild(d);const t=setTimeout(()=>d.remove(),ms||5000);d.querySelector('button').onclick=()=>{clearTimeout(t);d.remove();fn();};}
const INV_GRP=[['protein','Protein'],['gront','Grönt'],['mejeri','Mejeri'],['brod','Bröd & bakat'],['tillb','Tillbehör'],['farr','Rester & färdigmat'],['ovr','Övrigt']];
const INV_PTAB={flask:'Kött',farss:'Kött',kott:'Kött',kyckling:'Kyckling',fisk:'Fisk'};
const INV_PROT_RX=/kött|korv|kyckl|chicken|fisk|lax|torsk|räk|skinka|bacon|nugget|tender|biff|färs|burgare|schnitzel|panerad|pytt|skav|filé|revben|kalkon|anka|lamm|renstek|älg|sill|tonfisk/i;
function invGrp(it){const c=it.cat;if(INV_PTAB[c])return ['protein',INV_PTAB[c]];if(c==='fardig')return INV_PROT_RX.test(it.t)?['protein','Färdigt']:['farr',''];if(c==='rest')return ['farr',''];if(c==='gron')return ['gront',''];if(c==='mejeri')return ['mejeri',''];if(c==='brod')return ['brod',''];if(c==='tillb')return ['tillb',''];return ['ovr',''];}
function invMatchAll(name){if(!homeOn||!home.inv.length||!name)return [];if(!invIdx)invIdx=home.inv.map(it=>[it,invKeys(it)]);const s=name.toLowerCase();return invIdx.filter(([it,ks])=>ks.some(r=>r.test(s))).map(([it])=>it);}
