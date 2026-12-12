/* Hemma: frys, kyl och skafferi */

//  inventory
const INV_LOC={frys:['❄️','Frys'],kyl:['🧊','Kyl'],skafferi:['🥫','Skafferi']};
const INV_CAT={flask:'Fläsk & korv',farss:'Köttfärs',kyckling:'Kyckling & kalkon',kott:'Nöt & annat kött',fisk:'Fisk',fardig:'Färdigmat',tillb:'Tillbehör',mejeri:'Mejeri',gron:'Grönsaker',brod:'Bröd',rest:'Rester & Matlådor',ovr:'Övrigt'};
const INV_COL={fardig:['#FAEEDA','#BA7517'],tillb:['#FBF3D5','#8A6A10'],kott:['#FBEAF0','#72243E'],flask:['#FBEAF0','#993556'],farss:['#FAECE7','#993C1D'],kyckling:['#FAEEDA','#854F0B'],mejeri:['#EEEDFE','#3C3489'],gron:['#EAF3DE','#27500A'],brod:['#F3E6DC','#5C3317'],rest:['#E1F5EE','#085041'],fisk:['#E6F1FB','#0C447C'],ovr:['#F1EFE8','#444441']};
const INV_CAT_IC={fardig:'🍕',tillb:'🍟',flask:'🌭',farss:'🥩',kyckling:'🍗',fisk:'🐟',mejeri:'🥛',kott:'🥩',gron:'🥦',brod:'🍞',rest:'🍱',ovr:'📦'};
const INV_RX0=[['fardig',/pizza(?!deg|bott|sås|krydd)|lökring|panerad|nugget|pirog|dumpling|gyoza|vårrull|färdigrätt|färdigmat|crispy|strips|fish ?(?:and|&) ?chips/],['fisk',/(?<![a-zåäö])(lax|torsk|fisk|sej|tonfisk|räk|räkor|scampi|sill|makrill|kolja|rödspätta|abborre|gös|öring|skaldjur|musslor|krabba|fiskpinn|fiskgratäng|fiskbull|surimi|pangasius|panerad fisk|pollock|alaska|hoki|havskatt|rödtunga|piggvar|hälleflundra|flundra|stekt fisk|skarpsill|strömming|ansjovis|kaviar|ostron|hummer|bläckfisk|calamari|fiskfilé)/],['rest',/rest|matlåd|låda|lådor|portion|soppa|gryta|lasagne|köttfärssås|skinksås|bolognese|ragu|ragù|currysås|gräddsås|kantarellsås|svampsås|stuvning|pyttipanna|chili|dahl|gulasch|kalops|stroganoff|hemgjord|hemlagad|tomatsås|ostsås|bearnaise|(?<!soja|fisk|ostron|chili|sweet chili |soy |worcester)sås$/],['brod',/bröd|bulle|bullar|baguette|tortilla|pita|naan|limpa|fralla|frallor|croissant|pizzadeg|pizzabott|kaka|kakor|bagel/],['mejeri',/mjölk|filmjölk|yoghurt|kvarg|keso|kesella|grädde|gräddfil|cr[eèé]me fraiche|smör|bregott|margarin|(?<![a-zåäö])ost(?![a-zåäö])|ost |cheddar|brie|mozzarella|parmesan|feta|prästost|herrgård|grevé|(?<![a-zåäö])ägg(?![a-zåäö])|ägg |crème|creme/],['farss',/färs(?!sås|k)|köttbull|hamburgare|burgare/],['kyckling',/(?<!korv)kyckling(?![a-zåäö]*korv)|kalkon|anka(?![a-zåäö])|nugget/],['flask',/korv|wurst|chorizo|salsicc|salsiccia|merguez|kabanoss|cabanoss|wiener|isterband|salami|mortadella|bacon|skinka|kassler|fläsk|karré|revben|kotlett|pancetta|prosciutto|lufttorkad|pork|hot ?dog|medwurst|leverpastej/],['kott',/fransyska|kyckling|kött|färs(?!k)|fläsk|bacon|korv|lax|torsk|fisk|räk|biff|filé|file|kassler|skinka|lamm|högrev|kotlett|entrecote|sej|tonfisk|scampi|köttbull|nugget|schnitzel|hamburgare|burgare|pulled|revben|kalkon|anka|älg|vilt|kalv/],['gron',/ärt|bön|majs|broccoli|spenat|grönsak|bär|wok|morot|morötter|paprika|lök|blomkål|sparris|svamp|potatis|pommes|rotfrukt|zucchini|tomat|gurka|sallad|frukt|mango|edamame|grönkål|purjo|squash|pumpa/]];
const INV_RX=[
 ['tillb',/krokett|pommes|potatisvåffl|potatisbull|klyftpotatis|ugnspotatis|hasselback|rösti|röstitrian|potatisgratäng|potatismos|(?<![a-zåäö])mos(?![a-zåäö])|lökring|majskolv|stekt potatis|smashed|tater ?tots|frites/],
 ['fardig',/pizza(?!deg|bott|sås|krydd)|panerad(?! fisk)|nugget|tenders|pirog|dumpling|gyoza|vårrull|färdigrätt|färdigmat|crispy|fish ?(?:and|&) ?chips|köttbull|vegobull|falafel|pannkak|plättar|piroger|kåldolm|wraps? |burrito|enchilada|piroshki|empanada|quiche|paj(?![a-zåäö])/],
 ['fisk',/lax|torsk|fisk|(?<![a-zåäö])sej|tonfisk|räk|scampi|sill|makrill|kolja|rödspätta|abborre|gös|öring|skaldjur|mussl|krabba|surimi|pangasius|pollock|alaska|hoki|havskatt|rödtunga|piggvar|hälleflundra|flundra|strömming|ansjovis|kaviar|ostron|hummer|bläckfisk|calamari|kräft|kammussl/],
 ['farss',/färs(?!sås|k)|hamburgare|burgare/],
 ['rest',/rest|matlåd|låda|lådor|portion|soppa|gryta|köttfärssås|skinksås|bolognese|ragu|ragù|currysås|gräddsås|kantarellsås|svampsås|stuvning|pyttipanna|chili con|(?<![a-zåäö])chili(?![a-zåäö ])|dahl|gulasch|kalops|stroganoff|hemgjord|hemlagad|tomatsås|ostsås|bearnaise|(?<!soja|fisk|ostron|chili|sweet chili |soy |worcester)sås$/],
 ['brod',/bröd|(?<!kött|vego|fisk|kyckling|potatis|falafel)bulle|(?<!kött|vego|fisk|kyckling|potatis|falafel)bullar|baguette|tortilla|pita|naan|limpa|fralla|frallor|croissant|pizzadeg|pizzabott|(?<!pann)kaka|(?<!pann)kakor|bagel|scones|muffin/],
 ['mejeri',/mjölk|yoghurt|kvarg|keso|kesella|grädde|gräddfil|cr[eèé]me fraiche|(?<![a-zåäö])smör(?!deg)|bregott|margarin|(?<![a-zåäör])ost(?![a-zåäö])|(?<=[a-zåäö])ost(?![a-zåäö])|ostbit|ostar|cheddar|brie|mozzarella|parmesan|feta|halloumi|prästost|herrgård|grevé|(?<![a-zåäö])ägg(?![a-zåäö])|crème|creme/],
 ['kyckling',/(?<!korv)kyckling(?![a-zåäö]*korv)|kalkon|anka(?![a-zåäö])|chicken/],
 ['flask',/korv|wurst|chorizo|salsicc|merguez|kabanoss|cabanoss|wiener|isterband|salami|mortadella|bacon|skinka|kassler|fläsk|karré|revben|kotlett|pancetta|prosciutto|lufttorkad|pork|hot ?dog|medwurst|leverpastej/],
 ['kott',/fransyska|kött|biff|filé|file|lamm|högrev|entrecote|schnitzel|pulled|älg|vilt|kalv|oxfilé|rostbiff|bog|grytbitar/],
 ['gron',/ärt|bön|majs|broccoli|spenat|grönsak|bär|hallon|jordgubb|lingon|wok|morot|morötter|paprika|lök|blomkål|sparris|svamp|potatis|rotfrukt|zucchini|tomat|gurka|sallad|frukt|mango|ananas|edamame|grönkål|purjo|squash|pumpa|avokado/]];
function guessInvCat0(t){const s=t.toLowerCase();for(const [c,rx] of INV_RX0)if(rx.test(s))return c;return 'ovr';}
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
function invUnitKey(it){const u=(it.u||'').toLowerCase();if(!u||/^(st|styck|stycken)$/.test(u))return 'st';if(/^(påse|påsar)$/.test(u))return 'påse';if(/^(förp|förpackning|förpackningar|frp|pkt|paket|pack)$/.test(u))return 'förp';if(/^burk/.test(u))return 'burk';return u;}
const INV_PKG=/skav|strimlor|wokmix|\bwok\b|grönsaksblandning|pommes|fiskpinnar|kroketter|ärtor|majs|spenat|hallon|blåbär|jordgubb|bär\b|panerad|nuggets?/i;
function stepOf(it){if(it.u==='g'||it.u==='gram'||it.u==='ml')return 100;if(it.u==='kg'||it.u==='l'||it.u==='liter')return 0.5;return it.q%1&&it.q<1?0.5:1;}
const INV_PK=/^(st|styck|stycken|förp|förpackning|förpackningar|frp|pkt|paket|pack|påse|påsar)$/i;
const fmtQ0=it=>fmtQty({...it,p:''});
function fmtQty(it){const q=Math.round(it.q*100)/100;const u0=(it.u||'').toLowerCase();const u=/^(förp|förpackning|förpackningar|frp)$/.test(u0)?'förp':/^(pkt|paket|pack)$/.test(u0)?'pkt':/^(påse|påsar)$/.test(u0)?(q===1?'påse':'påsar'):/^(låda|lådor)$/.test(u0)?(q===1?'låda':'lådor'):it.u&&!INV_PK.test(it.u)?it.u:'st';return String(q).replace('.',',')+' '+u+(it.p?' à '+it.p:'');}
const invName=t=>String(t).replace(/^(\d+(?:[,.]\d+)?)\s*(g|kg|hg|dl|cl|ml|l)(?![a-zåäö])/i,'$1 $2');
const INV_STOP=/^(fryst|frysta|färsk|färska|bit|bitar|paket|portion|portioner|rest|rester|hel|hela|liten|stor|stora|små|till|från|eller)$/;
function invKeys(it){const s=it.t.toLowerCase();const keys=[];
  if(it.cat!=='brod')for(const [,rx] of ING)if(rx.test(s))keys.push(rx);
  for(const w of s.split(/[^a-zåäöéü]+/))if(w.length>=4&&!INV_STOP.test(w))keys.push(new RegExp(w.slice(0,Math.max(4,w.length-2))));
  return keys;}
function invMatch(name){if(!homeOn||!home.inv.length||!name)return null;if(!invIdx)invIdx=home.inv.map(it=>[it,invKeys(it)]);const s=name.toLowerCase();for(const [it,ks] of invIdx)if(ks.some(r=>r.test(s)))return it;return null;}
function invBadge(){return '';}
// Alla varor hemma (frys, kyl och skafferi) som passar texten
function invAll(text){if(!homeOn||!home.inv.length||!text)return [];if(!invIdx)invIdx=home.inv.map(it=>[it,invKeys(it)]);const s=String(text).toLowerCase(),seen=new Set(),o=[];
  for(const [it,ks] of invIdx){const n=invName(it.t).toLowerCase();if(!seen.has(n)&&ks.some(r=>r.test(s))){seen.add(n);o.push(it);}}return o;}
// Varorna som en rätt kan använda: efter namnet och receptets ingredienser. Använd snart först.
function invUses(name,first){const rc=recOf(famOf(name).key);const L=invAll(name+' '+((rc&&rc.ing)||''));if(first&&!L.includes(first))L.unshift(first);return L.sort((a,b)=>(invIsOld(b)?1:0)-(invIsOld(a)?1:0)).slice(0,4);}
const invCatOpen=new Set();
let invTab='frys',invPill='alla',invOpen=true,viewMode='1',homeOn=false;
homeOn=true;try{homeOn=localStorage.getItem('matsedel-hemma')!=='0';}catch(e){}
try{invOpen=localStorage.getItem('matsedel-inv-open')!=='0';invTab=localStorage.getItem('matsedel-inv-tab')||'frys';if(!INV_LOC[invTab])invTab='frys';viewMode=localStorage.getItem('matsedel-vy')||'1';}catch(e){}
function isoDay(dt){dt=dt||new Date();return dt.getFullYear()+'-'+String(dt.getMonth()+1).padStart(2,'0')+'-'+String(dt.getDate()).padStart(2,'0');}
function invPut(p,loc){const ex=home.inv.find(x=>x.loc===loc&&x.t.toLowerCase()===p.t.toLowerCase()&&(x.u||'')===(p.u||'')&&(x.p||'')===(p.p||''));
  if(ex)ex.q+=p.q;else home.inv.push({id:uid(),t:p.t,q:p.q,u:p.u||(loc==='frys'&&INV_PKG.test(p.t)?'påse':''),p:p.p||'',loc,cat:guessInvCat(p.t),d:isoDay()});}
const RC_SKIP=/^(?:moms\w*|före moms|avser|summa|totalt?|att betala|betalat|betalning|mottaget|kontant|växel|kort|kortbetalning|bankkort|kreditkort|debit|visa|mastercard|maestro|amex|swish|moms|varav moms|exkl|inkl|netto|brutto|org\.?\s*nr|organisationsnummer|kvitto|kvittonr|kvitto ?nummer|kassa|kassör|kassanr|butik|datum|tid|ref|referens|terminal|köp|godkänt|spara kvittot|tack|välkommen|öppet|öppettider|tel|telefon|www|http|e-post|medlem|stammis|bonus|poäng|erbjudande|rabatt|prisnedsättning|medlemspris|kampanj|avrundning|öresavrundning|pant|retur|returpant|antal varor|antal|art\.?nr|artikel|beskrivning|belopp|pris|st-pris|jmf|jfr|jfrpris|jmfpris|jämf|jämförpris|handla online|leverans|plockavgift|serviceavgift|leveransavgift)\b/i;
const RC_NONFOOD=/kattgodis|hundgodis|\bkatt|\bhund|dusch|tvättmedel|tvättserv|tvättlapp|tvättkul|tvättäkta|diskmedel|disktab|maskindisk|sköljmedel|toalettpapper|toapapper|hushållspapper|hushållsrulle|servett|näsduk|blöj|våtservett|tandkräm|tandborst|tandtråd|schampo|balsam|duschtvål|tvål|handtvål|deodorant|\bdeo\b|rakhyvel|rakblad|batteri|glödlamp|\blampa\b|bärkasse|\bkasse\b|plastkasse|papperskasse|soppåse|sopsäck|fryspåse|plastpåse|folie|plastfolie|aluminiumfolie|bakplåtspapper|stearinljus|värmeljus|\bljus\b|tändsticka|kattmat|hundmat|kattsand|kattströ|djurmat|\bblomm|tulpan|\bros(or)?\b|tidning|presentkort|frimärk|plåster|alvedon|ipren|panodil|tabletter|rengöring|allrengöring|wc-|wc rent|spray|svampduk|disksvamp|handduk|bomull|tops|bindor|tampong|trosskydd|kondom|snus|cigarett|tobak|lotter|triss|\bspel\b|leksak|strumpor|sockor|grillkol|tändvätska|kol\b|engångs|plastbestick|papperstallrik|mugg|sugrör|lim|tejp|penna|kort ?spel/i;
const RC_ABBR=[[/\bkycklfil/gi,'kycklingfil'],[/\bkyckl\.?(?![a-zåäöé])/gi,'kyckling'],[/\bkycklingfil[eé](?![a-zåäöé])/gi,'kycklingfilé'],[/\bblandf\.?(?![a-zåäöé])/gi,'blandfärs'],[/\bnötf\.?(?![a-zåäöé])/gi,'nötfärs'],[/\bfläskf\.?(?![a-zåäöé])/gi,'fläskfärs'],[/\bmellanmj\.?(?![a-zåäöé])/gi,'mellanmjölk'],[/\bstandmj\.?(?![a-zåäöé])/gi,'standardmjölk'],[/\blättmj\.?(?![a-zåäöé])/gi,'lättmjölk'],[/\bmatl\.?\s*grädde\b|\bmatlagn\.?\s*grädde(?![a-zåäöé])/gi,'matlagningsgrädde'],[/\bvisp\.?\s*grädde(?![a-zåäöé])/gi,'vispgrädde'],[/\bcr[eè]me\s*fr\.?\b|\bcr fraiche(?![a-zåäöé])/gi,'crème fraiche'],[/\bpotat\.?(?![a-zåäöé])/gi,'potatis'],[/\bgul lök(?![a-zåäöé])/gi,'gul lök'],[/\bfrukostfl\.?(?![a-zåäöé])/gi,'frukostflingor'],[/\bkrossade tom\.?\b|\bkr\.?\s*tomater(?![a-zåäöé])/gi,'krossade tomater'],[/\bpastasås(?![a-zåäöé])/gi,'pastasås'],[/\bfil\.(?![a-zåäöé])/gi,'filé'],[/\bfrysta?(?![a-zåäöé])/gi,'fryst']];
const RC_BRAND=/\b(ica|ica basic|ica selection|gb|ica i love eco|i love eco|garant|eldorado|coop|coop änglamark|änglamark|xtra|x-tra|willys|hemköp|familjefavoriter|smart|basic|selection|eko|ekologisk|krav|sv(enskt)?|sverige|imp|import|sweden|svensk|arla|scan|findus|felix|kronfågel|guldfågeln|lantmännen|pågen|skogaholm|polarbröd|garant eko|zeta|barilla|knorr|santa maria|kungsörnen|dafgårds|gooh|kavli|abba|valio|skånemejerier|norrmejerier|favorit)\b/gi;
const RC_FRYS=/\bfryst|frysta|\bglass|isglass|fiskpinnar|fiskgratäng|pommes|klyftpotatis|wokgrönsaker|grönsaksblandning|frysta bär|hallon fryst|blåbär fryst|ärtor|majs fryst|spenat fryst|frozen|pizza(?! ?(deg|sås|kit|mjöl))|kycklingnugget|nuggets|köttbullar fryst|pannkakor fryst|gyoza|dumpling/i;
const RC_KYL=/mjölk|filmjölk|yoghurt|kvarg|keso|grädde|cr[eèé]me|gräddfil|smör|bregott|margarin|(?<![a-zåäö])ost|halloumi|feta|mozzarella|parmesan|cheddar|brie|ägg|kyckling|färs|korv|bacon|skinka|salami|pålägg|kassler|fläsk|nöt|biff|entrecote|högrev|lamm|lax|torsk|fisk|räk|sill|kaviar|tofu|quorn|juice|hummus|tzatziki|sallad|gurka|tomat|paprika|broccoli|blomkål|zucchini|sockerärt|purjo|spenat|ruccola|örter|dill|persilja|koriander|basilika|citron|lime|bär|vindruv|jäst|tortilla(?! ?chips)|färsk pasta|pesto|dressing|majonnäs|senap/i;
const RC_SKAF=/fralla|frallor|bröd|bulle|bullar|limpa|baguette|krossade|kondenserad|karamelliserad|kaffe|rost\b|bryggkaffe|passerade|burk|konserv|torkad|soltorkad|pasta|spaghetti|makaroner|nudlar|\bris\b|basmati|jasmin|mjöl(?!k)|socker|kaffe|\bte\b|flingor|müsli|havregryn|buljong|krydd|olja|vinäger|ketchup|sylt|nötter|chips|kex|godis|choklad|bönor|kikärt|linser|kokosmjölk|tacosås|tacokrydd|knäcke|tortillachips|honung|\bsalt\b|peppar/i;
const RC_BIG=/kyckling|färs|korv|bacon|fläsk|nöt(?!ter)|biff|lax|torsk|fisk|räk|lamm|kassler|högrev|entrecote|fil[eé]|kotlett|revben|halloumi|quorn|tofu|matlåd|köttbull|hamburgare|schnitzel|pulled|kalkon|anka|vilt|älg|julskinka|grytbitar|kycklingklubb|steak|oxfil|kalv|scampi|musslor|sej|kolja/i;
function rcGuessLoc(t){if(RC_FRYS.test(t))return 'frys';if(RC_SKAF.test(t))return 'skafferi';if(RC_KYL.test(t))return 'kyl';return 'skafferi';}
function rcCleanName(raw){let t=' '+raw+' ';
  t=t.replace(/\b\d{8,14}\b/g,' ').replace(/\*/g,' ').replace(/\b[sml]\/[sml]\b/gi,' ').replace(/\b\d+-?p\b/gi,' ');
  for(const [rx,r] of RC_ABBR)t=t.replace(rx,r);
  t=t.replace(/\b\d+(?:[.,]\d+)?\s*(?:g|gr|kg|hg|l|dl|cl|ml|st|p|pack|pk|x\d+)\b\.?/gi,' ').replace(/\b\d+(?:[.,]\d+)?\s*%/g,' ').replace(/\b\d+-?p(?:ack)?\b/gi,' ');
  t=t.replace(/([a-zåäöé])(\d)/gi,'$1 $2').replace(/(\d)([a-zåäöé]{2,})/gi,'$1 $2');
  t=t.split(/\s+/).filter(w=>w&&!/\d/.test(w)&&!/^(kr|st|x|à|á|a|pris|sek|kg|g|hg|l|dl|cl|ml|%|:-|-|–|\*|=|@|st\/kr|kr\/kg|kr\/st|jmf|jmfpris|ord|ordpris|nu|pant)$/i.test(w)).join(' ');
  t=t.replace(/(?<![a-zåäöé])(coo|cook|jordg|jordgu|mjö|ns|fraic|frai|chokl|vanil|hall|blåb|kyck|potat|grönsa)(?![a-zåäöé])/gi,w=>({coo:'cookies',cook:'cookies',jordg:'jordgubb',jordgu:'jordgubb',mjö:'mjölk',ns:'normalsaltat',fraic:'fraiche',frai:'fraiche',chokl:'choklad',vanil:'vanilj',hall:'hallon',blåb:'blåbär',kyck:'kyckling',potat:'potatis',grönsa:'grönsaker'})[w.toLowerCase()]||w);
  {const nb=t.replace(RC_BRAND,' ').replace(/\s+/g,' ').trim();if(nb.length>=3)t=nb;}
  t=t.replace(/[\/|#]+/g,' ').replace(/\s+[-–]\s+/g,' ').replace(/\s+/g,' ').trim().replace(/^[-–.,\s]+|[-–.,\s]+$/g,'');
  if(!t||t.length<2||/^\d+$/.test(t))return '';t=t.toLowerCase();return t.charAt(0).toUpperCase()+t.slice(1);}
function parseReceipt(text){const items=[],skipped=[];let last=null;
  for(let line of text.split(/\r?\n/)){const raw=line.trim();if(!raw)continue;let l=raw.replace(/^\*+\s*/,'').replace(/\t/g,'  ').replace(/([a-zåäöé%])(\d)/gi,'$1 $2');
    let m;
    {const l0=raw.replace(/^[*•·\-–]+\s*/,'').replace(/&amp;/g,'&');const pi=l0.search(/\((?:\d+[.,]\d+\s*kr\s*\/\s*(?:st|kg)\.?|\d+[.,]\d+\s*kg)\)/i);
     if(pi>0){let q=1;const mq=l0.slice(pi).match(/\)\s*(\d+)\s+\d[\d ]*[.,]\d{2}\s*kr/i);if(mq)q=Math.max(1,+mq[1]);
       let nm=l0.slice(0,pi);const cut=nm.search(/\s(?:ca\s+)?\d+(?:[.,\/-]\d+)?\s*(?:g|gram|kg|hg|ml|cl|dl|l|p|-p|st|pack|portioner|per)(?![a-zåäöé])/i);if(cut>0)nm=nm.slice(0,cut);
       nm=nm.replace(/\b(klass\s*\d?|ekologisk|krav)\b/gi,' ');const t=rcCleanName(nm);
       if(!t){skipped.push({raw,why:'okänd rad'});continue;}
       if(RC_NONFOOD.test(l0)){skipped.push({raw,t,why:'inte mat'});last=null;continue;}
       const ex=items.find(x=>x.t.toLowerCase()===t.toLowerCase());if(ex){ex.q+=q;last=ex;continue;}
       const loc=rcGuessLoc(t);const big=loc==='frys'||RC_BIG.test(t);last={t,q,loc,on:big,small:!big};items.push(last);continue;}}
    // quantity / weight lines that belong to the previous item
    if((m=l.match(/^(\d+(?:[.,]\d+)?)\s*(st|kg|x)\b\s*[*x@]?\s*\d+[.,]\d{2}/i))&&last&&!/[a-zåäö]{3,}/i.test(l.replace(/\b(st|kg|kr)\b/gi,''))){if(/st|x/i.test(m[2]))last.q=Math.max(1,Math.round(parseFloat(m[1].replace(',','.'))));continue;}
    if(/^[-–]?\s*\d+[.,]\d{2}\s*(kr)?\s*$/i.test(l)||/^[\d\s.,:\-–*%kr\/=]+$/i.test(l)){continue;}
    if(/^(ica|coop|willys|hemköp|lidl|city ?gross|netto|tempo|matöppet|mathem)\b/i.test(l)&&!/\d+[.,]\d{2}/.test(l)){skipped.push({raw,why:'pris/info'});continue;}
    if(/\s-\d+[.,]\d{2}\s*(kr)?\s*$/i.test(l)||(/\d+\s*kr\s*\/\s*(st|kg)|\b\d+\s*f(ör)?\s*\d+\s*kr\b/i.test(l)&&!/\s\d+[.,]\d{2}\s*(kr)?\s*$/i.test(l.replace(/\d+\s*kr\s*\/\s*(st|kg)\.?/gi,'')))){skipped.push({raw,why:'pris/info'});continue;}
    if(RC_SKIP.test(l)||/^[-–]\s*\d/.test(l)||/\b(rabatt|erbj|nedsatt|kampanj|för \d+(?:[.,]\d+)?\s*kr|medlemspris)\b/i.test(l)||/^\d+\s*för\s*\d+/i.test(l)){skipped.push({raw,why:'pris/info'});continue;}
    let q=1;{const ms=l.match(/\s(\d+(?:[.,]\d+)?)\s*(st|kg)\b/i);if(ms&&/\d{5,}|\d+[.,]\d{2}/.test(l.slice(0,ms.index+1))){if(ms[2].toLowerCase()==='st')q=Math.max(1,Math.round(parseFloat(ms[1].replace(',','.'))));const cut=l.search(/\s(\d{5,}|\d+[.,]\d{2})(?![\d])/);l=l.slice(0,cut>0?cut:ms.index);}}
    {const mq=l.match(/(?:^|\s)(\d{1,2})\s*(?:st\s*)?[*x×]\s*\d+[.,]\d{2}/i);if(mq){q=+mq[1];l=l.slice(0,mq.index);}}
    if((m=l.match(/^(.*?[a-zåäöé].*?)\s{2,}(\d+(?:[.,]\d+)?)\s*(st|kg)\b/i))){l=m[1];if(m[3].toLowerCase()==='st')q=Math.max(1,Math.round(parseFloat(m[2].replace(',','.'))));}
    else if((m=l.match(/^(\d+)\s*(?:st|x)\s+(.+)$/i))){q=+m[1];l=m[2];}
    else if((m=l.match(/^(.*?[a-zåäöé].*?)\s{2,}(\d{1,2})\s{2,}-?\d+[.,]\d{2}/i))){l=m[1];q=Math.max(1,+m[2]);}
    l=l.replace(/(\s+[-–]?\d+(?:[.,]\d+)?\s*(?:kr|:-|sek)?)+\s*[a-z]?\s*$/i,'').replace(/\s{2,}.*$/,'');
    const t=rcCleanName(l);if(!t){skipped.push({raw,why:'okänd rad'});continue;}
    if(RC_NONFOOD.test(raw)){skipped.push({raw,t,why:'inte mat'});last=null;continue;}
    const ex=items.find(x=>x.t.toLowerCase()===t.toLowerCase());if(ex){ex.q+=q;last=ex;continue;}
    const loc=rcGuessLoc(t);const t2=loc==='frys'?cap1(t.replace(/\s*\bfrysta?\b\s*/i,' ').trim()||t):t;const big=loc==='frys'||RC_BIG.test(t2);last={t:t2,q,loc,on:big,small:!big};items.push(last);}
  return {items,skipped};}
function openReceipt(after){let R=null;
  const bg=sheet(`<h2>🧾 Lägg in från kvitto</h2><div id="rcBody"></div>`,'Kvitto');bg.querySelector('.sheet').classList.add('tall');const B=bg.querySelector('#rcBody');
  const step1=(val)=>{B.innerHTML=`<p class="hint" style="margin-top:0">Öppna kvittot i ICA-, Coop- eller Willys-appen, markera allt och kopiera. Klistra sedan in här. Priser, pant och sånt som inte är mat sorteras bort.</p><textarea id="rcT" class="rctext" rows="9" placeholder="Klistra in kvittot här…">${esc(val||'')}</textarea><div class="tagbtns"><button class="btn" data-close>Avbryt</button><button class="btn primary" id="rcGo">Tolka kvittot ›</button></div>`;
    B.querySelector('#rcGo').onclick=()=>{const v=B.querySelector('#rcT').value;if(!v.trim()){B.querySelector('#rcT').focus();return;}R=parseReceipt(v);R.src=v;if(!R.items.length&&!R.skipped.length){toast('Hittade inga varor i texten');return;}step2();};
    setTimeout(()=>{const t=B.querySelector('#rcT');if(t&&!val)t.focus();},80);};
  const step2=()=>{const on=R.items.filter(x=>x.on);const big=R.items.map((x,i)=>[x,i]).filter(([x])=>!x.small);const small=R.items.map((x,i)=>[x,i]).filter(([x])=>x.small);const sk=R.skipped.filter(x=>x.t);
    const row=([x,i])=>`<div class="rcrow${x.on?'':' off'}"><input class="rcname" data-rn="${i}" value="${esc(x.t)}" aria-label="Namn"><div class="rcctl"><input class="rcq" data-rq="${i}" inputmode="decimal" value="${String(x.q).replace('.',',')}" aria-label="Antal"><div class="rcloc">${Object.entries(INV_LOC).map(([k,[ic,n]])=>`<button class="${x.loc===k?'on':''}" data-rl="${i}" data-loc="${k}" aria-label="${n}">${INV_SVG[k]}<span>${n}</span></button>`).join('')}</div><button class="rcx" data-rx="${i}" aria-label="${x.on?'Ta bort':'Ta med'}">${x.on?'×':'↩'}</button></div></div>`;
    B.innerHTML=`<p class="hint" style="margin-top:0">${big.length?`${big.length} större ${big.length===1?'vara':'varor'} att hålla koll på. Rätta namn och antal och välj var de ska ligga.`:'Inga större varor hittades. Välj småsaker nedan om du vill ta med något.'}</p>
    <div class="rclist">${big.map(row).join('')}</div>
    ${small.length?`<details class="rcskip"${small.some(([x])=>x.on)?' open':''}><summary>Småsaker som inte följs (${small.length})</summary><p class="hint" style="margin:6px 0">Mjölk, pålägg, bröd och liknande som tar slut fort. Tryck + om du ändå vill ha med något.</p>${small.map(([x,i])=>x.on?row([x,i]):`<div class="rcsk"><span>${esc(x.t)}</span><button class="btn small" data-rs="${i}">+ Ta med</button></div>`).join('')}</details>`:''}
    ${sk.length?`<details class="rcskip"><summary>Bortsorterat som inte mat (${sk.length})</summary>${sk.map(x=>`<div class="rcsk"><span>${esc(x.t)}</span><button class="btn small" data-radd="${R.skipped.indexOf(x)}">+ Ta med</button></div>`).join('')}</details>`:''}
    <div class="tagbtns"><button class="btn" id="rcBack">‹ Tillbaka</button><button class="btn primary" id="rcSave"${on.length?'':' disabled'}>Lägg in ${on.length} ${on.length===1?'vara':'varor'}</button></div>`;
    B.querySelectorAll('[data-rs]').forEach(b=>b.onclick=()=>{R.items[+b.dataset.rs].on=true;step2();});
    B.querySelectorAll('[data-rn]').forEach(i=>i.oninput=()=>{const x=R.items[+i.dataset.rn];x.t=i.value;});
    B.querySelectorAll('[data-rq]').forEach(i=>i.oninput=()=>{const x=R.items[+i.dataset.rq];const q=parseFloat(i.value.replace(',','.'));if(q>0)x.q=q;});
    B.querySelectorAll('[data-rl]').forEach(b=>b.onclick=()=>{R.items[+b.dataset.rl].loc=b.dataset.loc;b.parentNode.querySelectorAll('button').forEach(z=>z.classList.toggle('on',z===b));});
    B.querySelectorAll('[data-rx]').forEach(b=>b.onclick=()=>{const x=R.items[+b.dataset.rx];x.on=!x.on;step2();});
    B.querySelectorAll('[data-radd]').forEach(b=>b.onclick=()=>{const x=R.skipped[+b.dataset.radd];R.skipped.splice(+b.dataset.radd,1);R.items.push({t:x.t,q:1,loc:rcGuessLoc(x.t),on:true});step2();});
    B.querySelector('#rcBack').onclick=()=>step1(R.src);
    B.querySelector('#rcSave').onclick=()=>{const L=R.items.filter(x=>x.on&&x.t.trim());for(const x of L)invPut({t:cap1(x.t.trim()),q:x.q,u:''},x.loc);saveHome('inv');invIdx=null;bg.remove();
      const per={};for(const x of L)per[x.loc]=(per[x.loc]||0)+1;toast(`Lade in ${L.length} varor: `+Object.entries(per).map(([k,n])=>`${n} i ${INV_LOC[k][1].toLowerCase()}`).join(', '));after&&after();};};
  step1('');}
function invAdd(text){const p=parseInv(text);if(!p.t)return false;invPut(p,invTab);saveHome('inv');return true;}
function invNextQ(it,q,dir){const st=stepOf(it);if(st!==1&&!(st===0.5&&!(it.u==='kg'||it.u==='l'||it.u==='liter')))return Math.max(0,Math.round((q+dir*st)*100)/100);
  const half=q%1||INV_HALF.test(invName(it.t));return dir<0?Math.max(0,half?(q%1?Math.floor(q):q-0.5):q-1):(q%1?Math.ceil(q):q+1);}
const INV_HALF=/falukorv|kassler|skinka|^ost|\bost\b|ost$|limpa|bröd|baguette|ciabatta|kål|melon|gurka|purjo|paprika|pumpa|citron|lime|avokado|glass|tårta|kaka|paj/i;
function invAdj(id,dir){const it=home.inv.find(x=>x.id===id);if(!it)return;it.q=invNextQ(it,it.q,dir);
  if(it.q<=0){home.inv=home.inv.filter(x=>x!==it);outOf(it);}saveHome('inv');}
function outOf(it){toast(`${it.t} är slut`);}
const INV_OLD={kyl:5};
function invAgeDays(it){if(!it.d)return null;const [y,m,d]=it.d.split('-').map(Number);return Math.floor((new Date(today.getFullYear(),today.getMonth(),today.getDate())-new Date(y,m-1,d))/864e5);}
function invAgeTxt(it){if(it.loc==='frys')return '';const n=invAgeDays(it);if(n===null)return '';if(n<=0)return 'inlagd idag';if(n===1)return 'inlagd igår';const [,m,d]=it.d.split('-').map(Number);return `inlagd ${d} ${MONS[m-1]}${n>=60?` · ${Math.round(n/30)} mån`:''}`;}
function invIsOld(it){const n=invAgeDays(it);return n!==null&&INV_OLD[it.loc]!==undefined&&n>=INV_OLD[it.loc];}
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
  const all=groups.map(g=>{const it=invMatch(g.t);if(!it)return null;const age=invAgeDays(it)||0;const U=invUses(g.t,it);return {g,it,sc:Math.log(1+g.n)*1.5+(U.some(invIsOld)?6:0)+(new Set(U.map(x=>x.loc)).size-1)*2+Math.min(age,120)/30+(weekAge(g.last)<3?-8:0)+Math.random()*4};}).filter(Boolean).sort((a,b)=>b.sc-a.sc);
  const out=[],used=new Map();for(const o of all){const n=used.get(o.it.id)||0;if(n>=1&&out.length<4)continue;used.set(o.it.id,n+1);out.push(o);if(out.length>=4)break;}
  if(out.length<4)for(const o of all)if(!out.includes(o)&&out.length<4)out.push(o);
  return out;}
function invNewIdeas(skip){if(!home.inv.length)return [];const known=new Set(allMeals().map(x=>famOf(mealName(x)).key));const sk=new Set(skip||[]);
  const L=[...INV_NEW,...NEW_DISHES.map(n=>[n[0],n[1]])].filter(n=>!known.has(famOf(n[0]).key)&&!sk.has(n[0]));
  const IK=home.inv.filter(it=>it.cat!=='rest').map(it=>{const ks=new Set();for(const w of it.t.toLowerCase().split(/[^a-zåäöéü]+/)){if(w.length<4||INV_STOP.test(w))continue;ks.add(w.slice(0,Math.max(4,w.length-2)));if(/korv$/.test(w))ks.add('korv');if(/^kyckling/.test(w))ks.add('kyckling');if(/färs/.test(w))ks.add('färs');if(/^fiskpinn/.test(w))ks.delete('fisk');}return [it,[...ks].map(k=>['korv','kyckling','färs','bacon','lax','räk'].includes(k)?new RegExp(k):new RegExp('(^|[^a-zåäö])'+k))];});
  const im=t=>{const s=t.toLowerCase().replace(/färsk/g,'frsk');for(const [it,ks] of IK)if(ks.some(k=>k.test(s)))return it;return null;};
  const out=[],used=new Set();for(const n of L.map(n=>({n,r:Math.random()})).sort((a,b)=>a.r-b.r).map(o=>o.n)){const it=im(n[0]);if(!it||used.has(it.id))continue;const pr=['flask','farss','kyckling','kott','fisk'].includes(it.cat);if(!pr&&out.filter(o=>!o.pr).length>=1)continue;used.add(it.id);out.push({t:n[0],c:n[1],it,pr});if(out.length>=3)break;}
  return out;}
const INV_SVG={frys:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7M9 4l3 2 3-2M9 20l3-2 3 2"/></svg>',
  kyl:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="2.5"/><path d="M5 10h14M8.5 5.5v2M8.5 13v3"/></svg>',
  skafferi:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M8 3h8M7 6h10l-1 3v10a2 2 0 0 1-2 2h-4a2 2 0 0 1-2-2V9z"/><path d="M8 13h8"/></svg>',
  handla:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 8h14l-1.5 11a2 2 0 0 1-2 1.7h-7a2 2 0 0 1-2-1.7z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>'};
const invClosed=new Set((()=>{try{return JSON.parse(localStorage.getItem('matsedel-inv-cl')||'[]')}catch(e){return []}})());
function toastAct(msg,label,fn,ms){const d=document.createElement('div');d.className='toast act';d.innerHTML='<span></span><button type="button"></button>';d.firstChild.textContent=msg;d.querySelector('button').textContent=label;document.querySelectorAll('.toast').forEach(x=>x.remove());document.body.appendChild(d);const t=setTimeout(()=>d.remove(),ms||5000);d.querySelector('button').onclick=()=>{clearTimeout(t);d.remove();fn();};}
function isPlannedAhead(name){const n=String(name).toLowerCase().trim();if(!n)return false;const td=(today.getDay()+6)%7;for(let k=0;k<6;k++){const iw=isoWeek(addDays(today,7*k));const W=getWeek(iw.y,iw.w);if(!W)continue;for(const x of W.m){if(k===0&&x[0]<td)continue;if(x[1]!=='m'&&x[1]!=='l')continue;const t=String(x[2]).toLowerCase();if(t.includes(n)||n.includes(t))return true;}}return false;}
function offerPlanRest(name,c){if(isPlannedAhead(name)||!canWrite)return;toastAct(name+' är inte inplanerad','Planera in',()=>planDish(name,c||''),6000);}
function invRestSheet(rer){const L=home.inv.filter(x=>x.cat==='rest');
  const bg=sheet(`<h2>Rester & matlådor</h2>${L.length?L.map(it=>`<div class="invask rs-row">${invRowHTML(it,'rest',true)}${canWrite?`<button class="btn small primary" data-rpl="${it.id}">Planera in</button>`:''}</div>`).join(''):'<p class="hint">Inga rester inlagda. Lägg till t.ex. "2 port chili" i listan.</p>'}<div class="tagbtns"><button class="btn" data-close>Stäng</button></div>`,'Rester');
  bg.querySelectorAll('[data-rpl]').forEach(b=>b.onclick=()=>{const it=home.inv.find(x=>x.id===b.dataset.rpl);if(!it)return;bg.remove();planDish(it.t,'');});
  bg.querySelectorAll('[data-iadj]').forEach(b=>b.onclick=e=>{e.stopPropagation();const sy=window.scrollY,sc=bg.classList.contains('sheetbg')?bg.firstElementChild:null,st=sc?sc.scrollTop:0;bg.remove();invAdjUI(b.dataset.iadj,+b.dataset.dir,rer);const nb=invRestSheet(rer);const back=()=>{window.scrollTo(0,sy);const s2=nb&&nb.classList.contains('sheetbg')?nb.firstElementChild:null;if(s2)s2.scrollTop=st;};back();requestAnimationFrame(back);});
  bg.querySelectorAll('[data-invitem]').forEach(b=>b.onclick=()=>{const it=home.inv.find(x=>x.id===b.dataset.invitem);if(it){bg.remove();openInvItem(it,rer);}});return bg;}
function invCookSheet(){const shown=[];
  let grid=false;try{grid=localStorage.getItem('matsedel-ckgrid')==='1';}catch(e){}
  const IC_LIST='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',IC_GRID='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/></svg>';
  const bg=sheet(`<div class="ck-head"><div><h2>Vad kan vi laga?</h2><p class="hint" style="margin:-4px 2px 6px">Utifrån det ni har hemma</p></div><button type="button" class="ck-tg" id="ckTg"></button></div><div id="ckB"></div><button type="button" class="btn" id="ckMore" style="width:100%;margin-top:12px;justify-content:center">↻ Andra förslag</button><div class="tagbtns"><button class="btn" data-close>Stäng</button></div>`,'Laga av hemma');
  const row=(t,c,it,nw)=>`<div class="ck-r"><button type="button" class="ck-m" data-dact="${esc(t)}" data-c="${c||''}">${dartHTML(t,c,'ck-art')}<span class="ck-t"><b>${esc(t)}</b><small>Använder ${invUses(t,it).map(u=>`${esc(invName(u.t).toLowerCase())} (${HM_LN[u.loc]})${invIsOld(u)?' <em class="soonb">använd snart</em>':''}`).join(', ')}</small></span></button>${nw?`<a class="ck-w" href="${recLink(t)}" target="_blank" rel="noopener" aria-label="Vad är ${esc(t)}?">↗</a>`:''}${canWrite?`<button type="button" class="ck-plan" data-plan-dish="${esc(t)}" data-c="${c||''}">Planera in</button>`:''}</div>`;
  const draw=()=>{const cook=invCookIdeas();const nw=invNewIdeas(shown);nw.forEach(n=>shown.push(n.t));
    bg.querySelector('#ckB').innerHTML=(cook.length?`<div class="lk-st" style="margin-top:4px">Från er kokbok</div><div class="cook2">${cook.map(({g,it})=>row(g.t,g.c,it,false)).join('')}</div>`:'')
      +(nw.length?`<div class="lk-st" style="margin-top:14px">✨ Nytt att testa</div><div class="cook2">${nw.map(n=>row(n.t,n.c,n.it,true)).join('')}</div>`:'')
      +(!cook.length&&!nw.length?'<p class="hint">Inga förslag just nu.</p>':'');};
  const gridSet=()=>{bg.querySelector('#ckB').classList.toggle('ck-grid',grid);const b=bg.querySelector('#ckTg');b.innerHTML=grid?IC_LIST:IC_GRID;b.setAttribute('aria-label',grid?'Visa som lista':'Visa som rutnät');};
  bg.querySelector('#ckTg').onclick=()=>{grid=!grid;try{localStorage.setItem('matsedel-ckgrid',grid?'1':'0');}catch(e){}gridSet();};gridSet();
  draw();bg.querySelector('#ckMore').onclick=draw;
  {const hero=document.querySelector('.hm-hero');if(hero&&!bg.classList.contains('sheetbg')){hero.after(bg);if(typeof ieScroll==='function')ieScroll(bg);}}
  bg.addEventListener('click',e=>{if(e.target.closest('a'))return;if(e.target.closest('[data-dact],[data-plan-dish]'))setTimeout(()=>bg.remove(),0);});}
function invStep(it){return canWrite?`<span class="ir-st"><button type="button" class="ir-sb" data-iadj="${it.id}" data-dir="-1" aria-label="Minska">−</button><span class="ir-q">${fmtQ0(it)}</span><button type="button" class="ir-sb" data-iadj="${it.id}" data-dir="1" aria-label="Öka">+</button></span>`:`<span class="ir-q">${fmtQ0(it)}</span>`;}
function invRowHTML(it,c,loc){const old=invIsOld(it);const sub=old?'<span class="old">använd snart</span>':invStale(it)?'<span class="ir-stale">kanske slut?</span>':loc?esc(INV_LOC[it.loc][1]):esc(it.loc==='frys'?'':invShort(it));return `<div class="irow2${old?' old':''}${invStale(it)?' stale':''}"><button type="button" class="ir-main" data-invitem="${it.id}"><span class="ir-dot" style="background:${INV_COL[c||it.cat]?INV_COL[c||it.cat][1]:'#888'}"></span><span class="ir-t">${esc(invName(it.t))}${sub?`<small>${sub}</small>`:''}</span></button>${invStep(it)}</div>`;}
function invAdjUI(id,dir,rer){const it=home.inv.find(x=>x.id===id);if(!it)return;const idx=home.inv.indexOf(it),copy={...it};invAdj(id,dir);
  if(!home.inv.includes(it)){toastUndo(copy.t+' är slut',()=>{home.inv.splice(Math.min(idx,home.inv.length),0,it);it.q=copy.q;saveHome('inv');rer();});if(copy.cat==='rest')setTimeout(()=>offerPlanRest(copy.t,''),1200);}
  else if(dir<0&&it.cat==='rest')offerPlanRest(it.t,'');
  // finns varan kvar ändras bara siffran på plats, så ingenting ritas om och inget hoppar
  if(home.inv.includes(it)){const lbl=fmtQ0(it);let done=false;document.querySelectorAll('[data-iadj="'+id+'"]').forEach(b=>{const q=b.closest('.ir-st')&&b.closest('.ir-st').querySelector('.ir-q');if(q){q.textContent=lbl;done=true;}});if(done)return;}
  rer();}

