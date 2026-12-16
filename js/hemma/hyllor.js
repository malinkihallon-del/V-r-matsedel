/* Hemma: skåpvy med hyllor för Kyl, Frys och Skafferi. Varje vara står på en hylla med ett utklippt foto.
   Ikonerna ligger i bilder/hemma/ och gäller även liknande varor (nyckelord i HM_AL). */
// namn: [fil, största bredd, största höjd] i px
const HM_IC={
  'Alaska pollock':['alaska_pollock_n',112,80],
  'Bacon':['bacon_n',112,80],
  'Avokado':['avokado_n3',104,88],'Champinjoner':['champinjoner_n3',104,88],'Ingefära':['ingefara_n3',98,90],'Purjolök':['purjolok_n3',96,94],
  'Chips':['chips_n3',82,102],'Glass':['glass_n7',104,86],'Juice':['juice_n3',46,108],'Läsk':['lask_n3',36,106],
  'Lasagne':['lasagne_n3',110,84],'Knäckebröd':['knackebrod_n3',62,104],'Vitlöksbröd':['vitloksbrod_n7',114,78],
  'Kanelbullar':['kanelbullar_n6',108,80],
  'Haricots verts':['haricots_n7',112,74],'Pannkakor':['pannkakor_n7',110,78],'Hamburgare':['hamburgare_n7',92,84],
  'Soppa':['soppa_n8',96,84],'Gryta':['gryta_n8',96,84],'Currygryta':['curry_n8',96,84],'Gratäng':['gratang_n8',96,84],
  'Spenat':['spenat_n9',108,80],'Hackad vitlök':['vitlok_hackad_n9',110,78],
  'Koriander':['koriander_n9',100,86],'Persilja':['persilja_n9',100,86],'Dill':['dill_n9',106,84],'Basilika':['basilika_n9',102,86],
  'Banan':['banan_n',108,88],
  'Björnbär':['bjornbar_n',104,78],
  'Blomkål':['blomkal_n',104,88],'Grönkål':['gronkal_n',110,88],'Brysselkål':['brysselkal_n',110,80],
  'Blåbär':['blabar_n',104,78],
  'Broccoli':['broccoli2',97,92],
  'Chicken tenders':['chicken_tenders_n',110,80],
  'Chili cheese tops':['tillbehor_n5',112,72],
  'Creme fraiche':['creme_fraiche_n',84,78],'Gräddfil':['graddfil_n',84,78],
  'English muffins':['english_muffins_n6',110,78],
  'Falukorv':['falukorv_n',112,80],
  'Fetaost':['fetaost_n',110,76],
  'Fiskpinnar':['fiskpinnar_n',110,80],
  'Fläskfilé':['flaskfile_n',112,80],
  'Fläskfärs':['flaskfars_n',112,80],
  'Fläskkarré':['flaskkarre_n',112,80],
  'Fläskstek':['flaskstek_n',112,84],
  'Frallor':['frallor',104,76],
  'Färskost med vitlök':['farskost_med_vitlok3',104,88],
  'Getost':['getost_n',110,80],
  'Grillkorv':['wienerkorv_n',112,80],'Chorizo':['grillkorv_n',112,80],
  'Grädde':['gradde_n',64,94],
  'Gurka':['gurka',112,72],
  'Hallon':['hallon_n',104,78],
  'Hamburgerbröd':['hamburgerbrod_n6',108,80],
  'Hel kyckling':['hel_kyckling_n',110,90],
  'Jordgubbar':['jordgubbar_n',104,80],
  'Jätteräkor':['jatterakor_n',108,82],
  'Korv':['korv_n',112,80],
  'Korvbröd':['korvbrod_n6',112,78],
  'Kroketter':['potatis_klyft_n4',112,78],'Potatisbullar':['potatisbullar_n4',112,80],
  'Kycklingfilé':['kycklingfile_n',112,80],
  'Kycklingfärs':['kycklingfars_n',112,80],
  'Kycklinginnerfilé':['kycklinginnerfile_n',112,80],
  'Kycklinglårfilé':['kycklinglarfile_n',112,80],
  'Köttbullar':['kottbullar_n',106,84],
  'Köttfärs':['kottfars_n',112,80],
  'Köttfärssås':['kottfarssas_n8',96,84],
  'Lax':['lax_n',112,80],
  'Limpa':['limpa_n6',112,80],
  'Lökringar':['tillbehor_n5',112,72],
  'Lövbiff':['lovbiff_n',112,80],
  'Majs':['majs_n4',108,76],'Majs på burk':['majs_burk_n4',74,88],
  'Majskolvar':['majskolvar_n',108,80],
  'Mango':['mango_n',100,80],
  'Mjölk':['mjolk_n',50,110],'Havremjölk':['havredryck_n3',48,108],
  'Morötter':['morotter',112,78],
  'Naanbröd':['naanbrod_n6',112,74],
  'Nötstek':['notstek_n',112,84],
  'Ost':['ost_n',108,84],
  'Paprika':['paprika',104,82],
  'Passionsfrukt':['passionsfrukt_n',108,80],
  'Philadelphia':['philadelphia3',112,86],
  'Pizza':['pizza_n',112,80],
  'Citron':['citron',104,76],
  'Äpple':['apple',104,76],
  'Apelsin':['apelsin',104,76],
  'Kaffe':['kaffe_n3',72,102],
  'Te':['te_n',108,72],
  'Flingor':['flingor_n',72,102],
  'Nötter':['notter_n',70,100],
  'Choklad':['choklad',100,92],
  'Honung':['honung',80,96],
  'Nudlar':['nudlar_n',84,100],
  'Buljong':['buljong_kott_n2',104,64],'Grönsaksbuljong':['buljong_gronsak_n2',104,64],'Kycklingbuljong':['buljong_kyckling_n2',104,64],
  'Krydda':['krydda_n',48,96],
  'Pastasås':['pastasas_n',66,100],'Ketchup':['ketchup_n2',48,106],
  'Sojasås':['sojasas_n3',38,106],
  'Senap':['senap_n',66,98],'Majonnäs':['majonnas_n2',66,98],
  'Pasta':['pasta_n',61,106],'Penne':['penne_n',61,106],'Makaroner':['makaroner_n',61,106],'Tortillas':['tortillas_n6',112,76],'Tacosås':['tacosas_n3',60,104],
  'Spaghetti':['spaghetti_n',48,106],
  'Ris':['ris3',60,106],
  'Vetemjöl':['vetemjol3',66,106],
  'Socker':['socker_n3',74,102],
  'Havregryn':['havregryn_n',80,106],
  'Tomater på burk':['tomater_n',64,106],
  'Bönor i tomatsås':['bonor_n2',72,106],'Kidneybönor':['kidneybonor3',69,106],'Kikärtor':['kikartor4',62,106],
  'Kokosmjölk':['kokosmjolk4',68,106],
  'Olivolja':['olivolja_n',36,106],
  'Sylt':['sylt_n',66,98],
  'Tonfisk':['tonfisk4',100,82],
  'Potatis':['potatis2',104,75],
  'Lök':['lok',104,80],'Rödlök':['rodlok_n',108,84],'Schalottenlök':['schalottenlok_n',110,78],
  'Vitlök':['vitlok',104,80],
  'Polarbröd':['polarbrod_n6',104,82],
  'Pommes':['pommes_n4',112,78],
  'Prinskorv':['prinskorv_n',106,80],
  'Rester':['rester',100,70],
  'Riven ost':['riven_prastost_n10',110,76],'Riven cheddar & mozzarella':['riven_cheddar_n10',110,76],
  'Rostbröd':['rostbrod_n6',96,86],
  'Ryggbiff':['ryggbiff_n',112,80],
  'Sallad':['sallad',100,90],
  'Skinka tunt skivad':['skinka_tunt_skivad_n',112,80],
  'Skinksås':['skinksas_n8',96,84],
  'Smör':['smor_n',108,82],
  'Sockerärtor':['sockerartor_n',108,80],
  'Surdegsbröd':['surdegsbrod',112,80],
  'Tomat':['tomat',104,76],
  'Wienerkorv':['wienerkorv_n',112,80],
  'Wookgrönsaker':['wookgronsaker_n4',110,80],
  'Yoghurt':['yoghurt_n',52,108],
  'Ägg':['agg',100,92],
  'Älgskav':['algskav_n',112,80],
  'Ärtor':['artor_n4',108,74]
};
const HM_ICL={};for(const k in HM_IC)HM_ICL[k.toLowerCase()]=k;
// Ikoner med flera varianter. Valet följer varans id, så samma vara behåller sin bild.
const HM_ALT={};
// Nyckelord → ikon. Första träffen vinner, så det specifika står före det allmänna.
const HM_AL=[
  [/köttfärssås|bolognese|kötts[åa]s/,'Köttfärssås'],
  [/skinks[åa]s|pasta med skinka|carbonara|gräddsås|kycklingsås|svampsås/,'Skinksås'],
  [/soppa/,'Soppa'],
  [/(kyckling|grönsaks|räk|lins|kikärts|fisk)curry|curry ?gryta|curry med/,'Currygryta'],
  [/gryta|kalops|gulasch|chili con/,'Gryta'],
  [/(?<!fisk)gratäng(?!ost)/,'Gratäng'],
  [/haricot|gröna bönor/,'Haricots verts'],
  [/(pannkak(?!s?mix|smjöl)|plättar|crêpe|crepe)/,'Pannkakor'],
  [/(?<!fisk|kyckling)burgare/,'Hamburgare'],
  [/lasagne(?!platt)/,'Lasagne'],
  [/vitlöksbröd|vitlöksbaguette/,'Vitlöksbröd'],
  [/knäcke|wasa(?!bi)/,'Knäckebröd'],
  [/glass(?!nudl)/,'Glass'],
  [/(?<!choklad)chips/,'Chips'],
  [/juice/,'Juice'],
  [/(^|[^f])läsk|coca|fanta|sprite|julmust|(^|\s)cola/,'Läsk'],
  [/avokado(?!olja)|guacamole/,'Avokado'],
  [/purjo/,'Purjolök'],
  [/champinjon|svamp(?!.*(buljong|fond|sås))/,'Champinjoner'],
  [/(?<!malen )ingefär(?!.*pulver)/,'Ingefära'],
  [/^(fryst |färsk |hackad |blad|baby)*spenat$/,'Spenat'],
  [/^(fryst |färsk |hackad )*koriander$/,'Koriander'],
  [/^(fryst |färsk |hackad |krus|blad)*persilja$/,'Persilja'],
  [/^(fryst |färsk |hackad )*dill$/,'Dill'],
  [/^(fryst |färsk |hackad )*basilika$/,'Basilika'],
  [/kokosmjölk|kokosgrädde/,'Kokosmjölk'],
  [/havremjölk|havredryck|barista|oatly/,'Havremjölk'],
  [/(kyckling|höns).*(buljong|fond)/,'Kycklingbuljong'],
  [/(grönsak|svamp).*(buljong|fond)/,'Grönsaksbuljong'],
  [/buljong/,'Buljong'],
  [/vetemjöl|mjöl(?!k)|bakpulver|maizena/,'Vetemjöl'],
  [/spaghetti|spagetti/,'Spaghetti'],
  [/makaron/,'Makaroner'],
  [/penne/,'Penne'],
  [/pasta|tagliatelle|linguine|fusilli|farfalle|tortellini|lasagneplattor/,'Pasta'],
  [/\bris\b|basmati|jasmin|risotto|arborio|couscous|bulgur|quinoa/,'Ris'],
  [/socker|sirap|vaniljsocker/,'Socker'],
  [/havregryn|gryn|müsli|musli/,'Havregryn'],
  [/krossad|passerad|passata|tomatpur|tomater på burk|burktomat|hela tomater|konserverade tomater/,'Tomater på burk'],
  [/vita bönor|bönor i tomat|baked beans|beanz/,'Bönor i tomatsås'],
  [/kidney|böna|bönor/,'Kidneybönor'],
  [/kikärt|linser/,'Kikärtor'],
  [/olja|vinäger|ättika/,'Olivolja'],
  [/sylt|marmelad|\bjam\b/,'Sylt'],
  [/tonfisk|sardin|ansjovis/,'Tonfisk'],
  [/vitlök/,'Vitlök'],
  [/lökring/,'Lökringar'],
  [/rödlök/,'Rödlök'],
  [/(sch|sh|ch)ar?lott/,'Schalottenlök'],
  [/lök/,'Lök'],
  [/potatisbull|rårak/,'Potatisbullar'],
  [/krokett|dauphine|klyftpotatis|potatisklyft|klyftis|crispers/,'Kroketter'],
  [/pommes|dippers/,'Pommes'],
  [/potatis(?!bull|krokett)/,'Potatis'],
  [/ketchup/,'Ketchup'],
  [/pastas[åa]s|tomats[åa]s|chilisås|grillsås|bbq/,'Pastasås'],
  [/soja|teriyaki|ostronsås|worcester/,'Sojasås'],
  [/majonnäs/,'Majonnäs'],
  [/senap|dijon|remoulad|dressing/,'Senap'],
  [/pulver|krydd|\bsalt\b|oregano|timjan|kanel(?!bull)|kummin|curry|örter/,'Krydda'],
  [/buljong|fond/,'Buljong'],
  [/nudl|ramen/,'Nudlar'],
  [/honung/,'Honung'],
  [/choklad|kakao|godis/,'Choklad'],
  [/(^|\s)nötter|mandel|cashew|valnöt|jordnöt|hasselnöt|solroskärn/,'Nötter'],
  [/flingor|cornflakes|cheerios/,'Flingor'],
  [/(^|\s)te(\s|$)|tepåsar|chai/,'Te'],
  [/kaffe|espresso/,'Kaffe'],
  [/citron|lime/,'Citron'],
  [/apelsin|clementin|mandarin|grapefrukt/,'Apelsin'],
  [/äpple|päron/,'Äpple'],
  [/klyft/,'Kroketter'],
  [/korvbröd|hotdogbröd|hot dog ?bröd/,'Korvbröd'],
  [/hamburgerbröd|burgarbröd|briochebröd|brioche/,'Hamburgerbröd'],
  [/english muffin|engelska muffins|muffins|tekakor/,'English muffins'],
  [/original ?rost|rostbröd|toast|formbröd|frukostbröd/,'Rostbröd'],
  [/limpa|pågen|skogaholm|rågbröd|vörtbröd|kavring/,'Limpa'],
  [/polar|rågkaka|runda mackor|tunnbröd/,'Polarbröd'],
  [/surdeg|lantbröd|bondbröd|ciabatta|baguette|ljust bröd|formbakat/,'Surdegsbröd'],
  [/kanelbull|kanelsnäck|bulle med kanel/,'Kanelbullar'],
  [/frall|kaiser|småfranska|lunchbröd|semmel|mjuka bröd|bullar/,'Frallor'],
  [/tortilla|wrap/,'Tortillas'],
  [/taco ?sås|tacosås|taco sauce|salsa/,'Tacosås'],
  [/naan|pita|chapati|flatbread/,'Naanbröd'],
  [/kycklingfärs|kalkonfärs/,'Kycklingfärs'],
  [/fläskfärs|blandfärs/,'Fläskfärs'],
  [/köttfärs|nötfärs|färs/,'Köttfärs'],
  [/ryggbiff|entrec|oxfil[eé]|rostbiff|biff|nötfil[eé]|filé av nöt/,'Ryggbiff'],
  [/lövbiff|biffstrimlor|wokstrimlor/,'Lövbiff'],
  [/fläskfil[eé]|fläskytterfil[eé]|ytterfil[eé]|julskinka|skinkstek/,'Fläskfilé'],
  [/bacon|pancetta|sidfläsk|späck/,'Bacon'],
  [/skinka|pålägg|salami|prosciutto|kalkonbröst/,'Skinka tunt skivad'],
  [/fläskkarré|karré|kotlett|fläsk|revben|kassler/,'Fläskkarré'],
  [/nötstek|oxstek|högrev|fransyska|flankstek|innanlår|ytterlår|grytbitar|gryta|bog|bringa|skank|oxsvans/,'Nötstek'],
  [/älgskav|skav|renskav|strimlad/,'Älgskav'],
  [/prinskorv|cocktailkorv/,'Prinskorv'],
  [/wiener|frankfurter/,'Wienerkorv'],
  [/falukorv|stroganoffkorv|kabanoss/,'Falukorv'],
  [/chorizo|bratwurst|salsiccia|medwurst|merguez|cumberland|knackkorv|lammkorv|currywurst|bockwurst|weisswurst|vitkorv|nduja|salami/,'Chorizo'],
  [/grillkorv|bratwurst|salsiccia|medwurst|chorizo|korv/,'Grillkorv'],
  [/tender|nuggets|nugget|schnitzel|panerad kyckling/,'Chicken tenders'],
  [/innerfil/,'Kycklinginnerfilé'],
  [/lårfil|kycklinglår|klubba|kycklingben|vingar/,'Kycklinglårfilé'],
  [/hel kyckling|grillkyckling|hel kalkon/,'Hel kyckling'],
  [/kyckling|kalkon/,'Kycklingfilé'],
  [/fiskpinn|fiskgratäng|fiskburgare/,'Fiskpinnar'],
  [/pollock|torsk|sej|vitling|kolja|rödspätta|fiskfil[eé]/,'Alaska pollock'],
  [/lax|röding|öring|makrill|sill/,'Lax'],
  [/räk|scampi|havskräft|mussla|skaldjur|kräft/,'Jätteräkor'],
  [/köttbull|frikadell/,'Köttbullar'],
  [/pizza(?!ost)|pirog|paj|quiche/,'Pizza'],
  [/pommes|stekpotatis|rösti|hasselback/,'Pommes'],
  [/lökring/,'Lökringar'],
  [/chili cheese|jalapeño|cheese tops/,'Chili cheese tops'],
  [/wok|grönsaksblandning|grönsaksmix|blandade grönsaker|pannagrönsaker|ratatouille/,'Wookgrönsaker'],
  [/sockerärt|sugarsnaps|edamame|haricot/,'Sockerärtor'],
  [/ärt|böna|bönor/,'Ärtor'],
  [/majskolv/,'Majskolvar'],
  [/burkmajs|majs.*(burk|konserv)/,'Majs på burk'],
  [/majs/,'Majs'],
  [/grönkål|svartkål/,'Grönkål'],
  [/brysselkål/,'Brysselkål'],
  [/blomkål|vitkål|rödkål|spetskål|kål/,'Blomkål'],
  [/broccoli/,'Broccoli'],
  [/gurka|squash|zucchini/,'Gurka'],
  [/paprika|chili|peppar/,'Paprika'],
  [/sallad|isberg|romansallad|spenat|ruccola|bladspenat/,'Sallad'],
  [/morot|morötter|rotfrukt|rödbet|palsternack|selleri|kålrot/,'Morötter'],
  [/tomat|körsbärstomat|cherry/,'Tomat'],
  [/jordgubb|smultron/,'Jordgubbar'],
  [/björnbär/,'Björnbär'],
  [/blåbär|blabär/,'Blåbär'],
  [/mango|ananas|persika|exotisk/,'Mango'],
  [/passion|kiwi|granatäpple/,'Passionsfrukt'],
  [/banan|äpple|päron|apelsin/,'Banan'],
  [/hallon|vinbär|lingon|tranbär|bär/,'Hallon'],
  [/mjölk|havredryck|havremjölk|sojadryck|filmjölk|kefir|dryck/,'Mjölk'],
  [/yoghurt|yogurt|kvarg|\bfil\b/,'Yoghurt'],
  [/smör|margarin|bregott|matfett/,'Smör'],
  [/feta|halloumi|salladsost/,'Fetaost'],
  [/getost|chèvre|chevre|brie|camembert|blåmögel|gorgonzola/,'Getost'],
  [/(rive[nt]|rivna).*(cheddar|mozzarella)|(cheddar|mozzarella).*(rive[nt]|rivna)/,'Riven cheddar & mozzarella'],
  [/riven|rivet|pizzaost/,'Riven ost'],
  [/philadelphia|cream cheese|färskost(?!.*(vitlök|örter|gräslök|chili|kryddost))/,'Philadelphia'],
  [/färskost|kryddost/,'Färskost med vitlök'],
  [/gräddfil/,'Gräddfil'],
  [/creme|crème|fraiche|sur ?grädde/,'Creme fraiche'],
  [/grädde|vispgrädde/,'Grädde'],
  [/ägg/,'Ägg'],
  [/\b\w*ost\b|cheddar|mozzarella|gouda|parmesan|ostskivor|herrgård/,'Ost']
];
// Egna ikonval sparas för familjen i home.tg som ic:varans namn>ikon (ikonens namn i HM_IC, varianter som Namn#1)
const hmIcNm=t=>invName(t).toLowerCase().replace(/>/g,' ');
const HM_ICOLD={'Krossade tomater':'Tomater på burk'};
function hmIcByKey(k){let [n,i]=String(k).split('#');n=HM_ICOLD[n]||n;return i?(HM_ALT[n]||[])[+i]||null:HM_IC[n]||null;}
function hmIcMine(t){const p='ic:'+hmIcNm(t)+'>';for(const z of home.tg||[])if(z.startsWith(p))return z.slice(p.length);return '';}
function hmIcSet(t,k){const p='ic:'+hmIcNm(t)+'>';home.tg=(home.tg||[]).filter(z=>!z.startsWith(p));if(k)home.tg.push(p+k);saveHome('tg',true);}
function hmIcChoices(){const M=new Map();
  for(const k in HM_IC){const f=HM_IC[k][0],e=M.get(f);if(e)e.q+=' '+k.toLowerCase();else M.set(f,{k,f,n:k,q:k.toLowerCase()});}
  for(const k in HM_ALT)HM_ALT[k].forEach((a,i)=>{if(i&&!M.has(a[0]))M.set(a[0],{k:k+'#'+i,f:a[0],n:k,q:k.toLowerCase()});});
  return [...M.values()].sort((a,b)=>a.n.localeCompare(b.n,'sv'));}
const HM_PEN='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg>';
const HM_AUTO='<svg viewBox="0 0 24 24" width="38" height="38" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z"/></svg>';
function hmIcPick(it,done){const nm=invName(it.t),cur=hmIcMine(it.t),C=hmIcChoices(),cf=cur&&(hmIcByKey(cur)||[])[0];
  const el=document.createElement('div');el.className='hi-bg';
  el.innerHTML=`<div class="hi-sh" role="dialog" aria-label="Välj ikon"><div class="hi-hd"><i class="hi-gr"></i><button type="button" class="hi-x" aria-label="Stäng">×</button><h3>Välj ikon</h3><p>Gäller alla varor som heter ${esc(nm)}, hos hela familjen</p><input type="search" placeholder="Sök, t.ex. bröd" aria-label="Sök ikon" autocomplete="off"></div><div class="hi-g"></div></div>`;
  const g=el.querySelector('.hi-g'),s=el.querySelector('input');
  const grid=()=>{const q=s.value.trim().toLowerCase(),L=C.filter(c=>!q||c.q.includes(q));
    g.innerHTML=(q?'':`<button type="button" class="hi-o${cf?'':' on'}" data-k=""><span class="hi-au">${HM_AUTO}</span>Automatisk</button>`)+L.map(c=>`<button type="button" class="hi-o${c.f===cf?' on':''}" data-k="${esc(c.k)}"><img alt="" loading="lazy" src="bilder/hemma/${c.f}.png">${esc(c.n)}</button>`).join('')||'<div class="hi-no">Ingen ikon heter så. Prova ett annat ord.</div>';};
  const esck=e=>{if(!el.isConnected){document.removeEventListener('keydown',esck,true);return;}if(e.key==='Escape'){e.stopPropagation();el.remove();}};
  s.oninput=grid;
  el.onclick=e=>{if(e.target===el||e.target.closest('.hi-x')){el.remove();return;}
    const b=e.target.closest('.hi-o');if(!b)return;const k=b.dataset.k,was=cur;hmIcSet(it.t,k);el.remove();done();
    if(k!==was)toast(k?nm+' har fått en ny ikon':nm+' väljer ikon automatiskt igen');};
  document.addEventListener('keydown',esck,true);
  grid();document.body.appendChild(el);}
function hmIconOf(it){const own=hmIcMine(it.t),O=own&&hmIcByKey(own);if(O)return O;
  const n=invName(it.t);let k=HM_ICL[n.toLowerCase()];
  if(!k){const l=n.toLowerCase();for(const [rx,nm] of (it.cat==='rest'?HM_AL.slice(0,6):HM_AL))if(rx.test(l)){k=nm;break;}}
  if(!k&&it.cat==='rest')k=/curry|korma|tikka/i.test(n)?'Currygryta':'Rester';
  if(!k&&it.cat==='tillb')k='Lökringar';
  if(k==='Majs'&&it.loc==='skafferi')k='Majs på burk';
  if(k==='Spenat'&&it.loc&&it.loc!=='frys')k='Sallad';
  if(k==='Vitlök'&&it.loc==='frys')k='Hackad vitlök';
  if(it.loc==='skafferi'&&['Koriander','Persilja','Dill','Basilika'].includes(k))k='Krydda';
  const A=HM_ALT[k];
  if(A){let h=0;for(const c of String(it.id||n))h=(h*31+c.charCodeAt(0))>>>0;return A[h%A.length];}
  return k?HM_IC[k]:null;}
// Vilka ikoner som hör till vilken grupp. Används för förslagen i popupen: grupp → bild och bild → grupp
const HM_ICAT={
  flask:['Bacon','Fläskkarré','Fläskfilé','Fläskstek','Falukorv','Korv','Wienerkorv','Chorizo','Prinskorv','Skinka tunt skivad'],
  farss:['Köttfärs','Hamburgare','Fläskfärs','Kycklingfärs'],
  kyckling:['Kycklingfilé','Kycklinginnerfilé','Kycklinglårfilé','Hel kyckling','Kycklingfärs'],
  kott:['Ryggbiff','Lövbiff','Nötstek','Älgskav'],
  fisk:['Lax','Alaska pollock','Fiskpinnar','Jätteräkor','Tonfisk'],
  fardig:['Pizza','Pannkakor','Lasagne','Köttbullar','Chicken tenders','Fiskpinnar'],
  tillb:['Pommes','Kroketter','Potatisbullar','Lökringar','Chili cheese tops','Majskolvar'],
  mejeri:['Mjölk','Riven cheddar & mozzarella','Havremjölk','Yoghurt','Grädde','Gräddfil','Creme fraiche','Smör','Ost','Riven ost','Fetaost','Getost','Philadelphia','Färskost med vitlök','Ägg'],
  gron:['Potatis','Spenat','Hackad vitlök','Koriander','Persilja','Dill','Basilika','Haricots verts','Morötter','Avokado','Champinjoner','Ingefära','Lök','Purjolök','Rödlök','Schalottenlök','Vitlök','Tomat','Gurka','Paprika','Sallad','Broccoli','Blomkål','Grönkål','Brysselkål','Ärtor','Sockerärtor','Majs','Majskolvar','Wookgrönsaker','Hallon','Jordgubbar','Blåbär','Björnbär','Mango','Passionsfrukt','Banan','Äpple','Citron','Apelsin'],
  brod:['Rostbröd','Kanelbullar','Knäckebröd','Vitlöksbröd','Limpa','Surdegsbröd','Frallor','Polarbröd','Korvbröd','Hamburgerbröd','English muffins','Naanbröd','Tortillas']
};
const hmCatFiles=c=>new Set((HM_ICAT[c]||[]).flatMap(k=>(HM_ALT[k]||[HM_IC[k]]).map(a=>a[0])));
const hmCatOfFile=f=>Object.keys(HM_ICAT).find(c=>hmCatFiles(c).has(f))||'';
// Hyllor i den ordning de visas
const HM_SH=[['rester','Rester & färdigmat'],['kott','Kött'],['farss','Köttfärs'],['kyckling','Kyckling'],['fisk','Fisk'],['fardigt','Färdigt'],['mejeri','Mejeri'],['gront','Grönt'],['frukt','Frukt & bär'],['brod','Bröd & bakat'],['tillb','Tillbehör'],['ovr','Övrigt']];
const HM_FRUKT=/hallon|jordgubb|björnbär|blåbär|lingon|vinbär|smultron|mango|ananas|persika|passion|banan|äpple|päron|apelsin|kiwi|frukt|bär\b/i;
function hmShelfKey(it){const [g,sub]=invGrp(it);
  if(it.cat==='farss'||(g==='protein'&&sub==='Kött'&&/färs/i.test(it.t)))return 'farss';
  if(g==='protein')return sub==='Kyckling'?'kyckling':sub==='Fisk'?'fisk':sub==='Färdigt'?'fardigt':'kott';
  if(g==='gront')return HM_FRUKT.test(it.t)?'frukt':'gront';
  if(g==='farr')return 'rester';
  return g;}
// Hyllornas läge: hopfällda hyllor minns vi per dörr, tätt läge gäller alla
let hmFridge=(()=>{try{return localStorage.getItem('matsedel-hm-skap')==='1'}catch(e){return false}})();
// Antal som går att räkna (inte gram, liter och liknande)
const hmWt=it=>/^(g|gram|kg|hg|ml|dl|cl|l|liter)$/i.test(it.u||'');
// Reservationer som fortfarande gäller: dagen har inte passerat och rätten står kvar i matsedeln
function hmRes(it){if(!it.rs||!it.rs.length)return [];const td=isoDay();
  return it.rs.filter(r=>{if(r.d<td)return false;const dt=new Date(r.d+'T12:00:00'),iw=isoWeek(dt),W=getWeek(iw.y,iw.w),d=(dt.getDay()+6)%7;return !!W&&W.m.some(x=>x[0]===d&&(x[1]==='m'||r.s&&(x[1]==='l'||x[1]==='f'))&&famOf(x[2]).key===r.k);}).sort((a,b)=>a.d<b.d?-1:1);}
const hmResN=L=>Math.round(L.reduce((a,r)=>a+r.a,0)*100)/100;
const hmWd=iso=>(new Date(iso+'T12:00:00').getDay()+6)%7;
// Veckodag, och datumet med om det är nästa vecka eller senare
const hmWhen=(iso,long)=>{const t=new Date(),sun=isoDay(new Date(t.getFullYear(),t.getMonth(),t.getDate()+6-(t.getDay()+6)%7));return (long?DAYN:DAYS3)[hmWd(iso)].toLowerCase()+(iso>sun?' '+(+iso.slice(8)):'');};
function hmResLabel(it,L){if(!L.length)return '';const n=hmResN(L),ds=[...new Set(L.map(r=>hmWhen(r.d)))].join(', ');return (!hmWt(it)&&n<it.q?hpNum(n)+' till ':'')+ds;}
function hmItemHTML(it){const ic=hmIconOf(it),R=hmRes(it),lb=hmResLabel(it,R);
  const w=invName(it.t).length>12?130:(ic&&ic[1]>92?119:92);
  const pic=ic?`<img class="hk-ph" alt="" loading="lazy" src="bilder/hemma/${ic[0]}.png" style="max-width:${ic[1]}px;max-height:${ic[2]}px">`:`<span class="hk-ln">${hmTI(it).replace('hm-ti','hm-ti hk-ti')}</span>`;
  return `<button type="button" class="hk-it${kgHas(it.id)?' sel':''}${R.length&&hmResN(R)>=it.q?' busy':''}" data-hmt="${it.id}" style="width:${w}px"><span class="hk-bx"><span class="hk-sd"></span>${pic}${invIsOld(it)?'<i class="hk-old" title="Använd snart"></i>':''}<span class="hk-ck">✓</span></span><span class="hk-nm"><span>${esc(invName(it.t))}</span>${!hmWt(it)&&it.q>1?`<i class="hk-nq">·${hpNum(it.q)}</i>`:''}</span>${lb?`<span class="hk-res">${esc(lb)}</span>`:''}<span class="hk-q hm-tq">${esc(fmtQ0(it))}</span></button>`;}
const KG_IC='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 10h16l-1.6 8.2a2 2 0 0 1-2 1.6H7.6a2 2 0 0 1-2-1.6L4 10z"/><path d="M8 10l3-6M16 10l-3-6"/></svg>';
function hmToolsHTML(){return '';}
function hmShelvesHTML(L,loc){const by={};for(const it of L)(by[hmShelfKey(it)]||(by[hmShelfKey(it)]=[])).push(it);
  const sh=HM_SH.filter(([k])=>by[k]);
  return `<div class="hk-cab${hmFridge?'':' dn'}${kgPick?' kp':''}" data-loc="${loc}">${sh.map(([k,T])=>`<div class="hk-sh"><div class="hk-sf"></div><i class="hk-wl"></i><i class="hk-wr"></i><div class="hk-bk"></div><div class="hk-lip"></div><div class="hk-row">${by[k].map(hmItemHTML).join('')}</div><div class="hk-pl"><b>${esc(T)}</b></div></div>`).join('')}</div>`;}
function hmBindShelves(v,rer){kgBind(v,rer);v.querySelectorAll('.hk-it').forEach(b=>b.onclick=()=>{const it=home.inv.find(x=>x.id===b.dataset.hmt);if(!it)return;if(kgPick){kgToggle(it.id);b.classList.toggle('sel',kgHas(it.id));kgRefresh();return;}hmPopup(it,rer);});
  v.querySelectorAll('[data-hmsk]').forEach(b=>b.onclick=()=>{hmFridge=b.dataset.hmsk==='1';try{localStorage.setItem('matsedel-hm-skap',hmFridge?'1':'0')}catch(e){}rer();});}
// Popup för en vara: mitt på skärmen. Siffra med − och + först, resten fälls ut under Mer.
const HP_UNITS=['förp','st','påse','burk'],HP_SIZES=['200 g','250 g','300 g','400 g','500 g','1 kg'];
const hpNum=n=>String(Math.round(n*100)/100).replace('.',',');
function hpTotal(it){const m=/^\s*([\d.,]+)\s*(kg|g|l|dl|ml)\s*$/i.exec(it.p||'');if(!m)return '';let v=parseFloat(m[1].replace(',','.'))*it.q,u=m[2].toLowerCase();if(isNaN(v))return '';if(u==='g'&&v>=1000){v/=1000;u='kg';}if(u==='ml'&&v>=1000){v/=1000;u='l';}return hpNum(v)+' '+u;}
function hmPopup(it,rer){const W=canWrite;let more=false,so=false,sug='';
  // sug: 'ic' = föreslå bilder ur varans grupp, annars gruppen som den valda bilden hör till
  const sugIc=()=>`<div class="hp-sug"><b>Vill du ha en av de här bilderna?</b><div class="hp-sr">${HM_ICAT[it.cat].map(k=>`<button type="button" class="hp-si" data-sk="${esc(k)}" aria-label="${esc(k)}" title="${esc(k)}"><img alt="" src="bilder/hemma/${HM_IC[k][0]}.png"></button>`).join('')}</div><button type="button" class="hp-sn" data-sno>Nej tack</button></div>`;
  const sugCat=()=>`<div class="hp-sug"><b>Ska ${esc(invName(it.t))} flyttas till ${esc(sug==='rest'?'Rester':INV_CAT[sug])}?</b><div class="hp-sa"><button type="button" data-sno>Nej</button><button type="button" class="pri" data-syes>Ja, flytta</button></div></div>`;
  const bg=document.createElement('div');bg.className='hp-bg';
  const picOf=()=>{const ic=hmIconOf(it);return ic?`<img alt="" src="bilder/hemma/${ic[0]}.png" style="max-width:${Math.min(ic[1]*1.3,150)}px;max-height:${Math.min(ic[2]*1.3,106)}px">`:hmTI(it);};
  const unitTxt=()=>fmtQ0(it).replace(/^[\d.,]+\s*/,'');
  const close=()=>{bg.remove();rer();};
  const draw=()=>{const sy=(bg.querySelector('.hp-card')||{}).scrollTop||0,pic=picOf(),wt=/^(g|kg|hg|ml|dl|cl|l|liter)$/i.test(it.u||'')&&!it.p,tot=hpTotal(it);
    bg.innerHTML=`<div class="hp-card" role="dialog" aria-label="${esc(it.t)}"><button type="button" class="hp-x" aria-label="Stäng">×</button>
    <div class="hp-stage" data-loc="${esc(it.loc)}"><i class="hp-sf"></i><i class="hp-lp"></i><i class="hp-sd"></i><span class="hp-pic">${pic}</span>${W?`<button type="button" class="hp-ic" id="hpIc" aria-label="Byt ikon"><i>${HM_PEN}</i></button>`:''}</div>
    ${W?`<input id="hpT" class="hp-t" value="${esc(invName(it.t))}" maxlength="40" aria-label="Namn" autocomplete="off">`:`<h3>${esc(invName(it.t))}</h3>`}<div class="hp-sub">${esc(INV_CAT[it.cat]||'')} · ${esc(HM_LN[it.loc]||'')}</div>${W&&sug&&sug!=='ic'?sugCat():''}
    <div class="hp-q">${W?'<button type="button" class="hp-b" id="hpM" aria-label="Minska">−</button>':''}<span class="hp-n">${W?`<input id="hpQ" type="text" inputmode="decimal" value="${hpNum(it.q)}" aria-label="Antal">`:`<b>${hpNum(it.q)}</b>`}<small>${esc(unitTxt())}</small></span>${W?'<button type="button" class="hp-b" id="hpP" aria-label="Öka">+</button>':''}</div>
    ${hmRes(it).map(r=>`<div class="hp-res">${hmWt(it)?'Tänkt':esc(hpNum(r.a))} till ${r.t?`<b>${esc(r.t)}</b> på`:''} ${hmWhen(r.d,1)}</div>`).join('')}${W&&hmRes(it).length?'<div class="hp-mr"><button type="button" class="hp-mbtn" id="hpFree">Gör den ledig</button></div>':''}${invIsOld(it)?'<div class="hp-res old">Har legat ett tag, använd snart</div>':''}
    ${W?`<div class="hp-mr"><button type="button" class="hp-mbtn" id="hpMer">${more?'Mindre ▴':'Mer ▾'}</button></div>`:''}
    ${more&&W?`<div class="hp-more">${wt?`<div class="hp-fix">Det här står som <b>${esc(fmtQ0(it))}</b>. Är det egentligen en förpackning?<button type="button" id="hpPkg">Ja, 1 förp à ${esc(fmtQ0(it))}</button></div>`:''}
      <div class="hp-l">Räknas i</div><div class="hp-urow">${HP_UNITS.map(u=>`<button type="button" class="hp-uc${invUnitKey(it)===u?' on':''}" data-u="${u}">${u}</button>`).join('')}</div>
      <div class="hp-l">Storlek på en ${esc(unitTxt())}${tot?` <em>= ${esc(tot)}</em>`:''}</div><div class="hp-rs">${HP_SIZES.map(s=>`<button type="button" class="hp-uc${it.p===s?' on':''}" data-pk="${s}">${s}</button>`).join('')}<button type="button" class="hp-uc${it.p&&!HP_SIZES.includes(it.p)?' on':''}" id="hpS">${it.p&&!HP_SIZES.includes(it.p)?'à '+esc(it.p):'Egen …'}</button></div>
      ${so?`<input id="hpPk" class="hp-pk" value="${esc(it.p||'')}" placeholder="t.ex. 300 g eller 1 kg" maxlength="14">`:''}
      ${sug==='ic'?sugIc():''}<div class="hp-l">Grupp</div><div class="hp-rs">${Object.keys(INV_CAT).map(c=>`<button type="button" class="hp-uc${it.cat===c?' on':''}" data-c="${c}">${c==='rest'?'Rester':INV_CAT[c]}</button>`).join('')}</div></div>`:''}
    <div class="hp-act">${W?'<button type="button" class="hp-btn red" id="hpGone">Slut</button>':''}${W&&it.cat==='rest'?'<button type="button" class="hp-btn" id="hpPlan">Planera in</button>':''}<button type="button" class="hp-btn pri" id="hpDone">Klar</button></div></div>`;
    if(sy)bg.querySelector('.hp-card').scrollTop=sy;
    const $=s=>bg.querySelector(s),save=()=>saveHome('inv');
    $('.hp-x').onclick=close;
    $('#hpDone').onclick=close;
    if(!W)return;
    $('#hpIc').onclick=()=>hmIcPick(it,()=>{const k=hmIcMine(it.t),a=k&&hmIcByKey(k),c=a?hmCatOfFile(a[0]):'';sug=c&&!hmCatFiles(it.cat).has(a[0])?c:'';draw();if(sug)bg.querySelector('.hp-card').scrollTop=0;});
    bg.querySelectorAll('[data-sno]').forEach(b=>b.onclick=()=>{sug='';draw();});
    {const y=$('[data-syes]');if(y)y.onclick=()=>{it.cat=sug;it.cs=true;sug='';save();draw();};}
    bg.querySelectorAll('[data-sk]').forEach(b=>b.onclick=()=>{hmIcSet(it.t,b.dataset.sk);sug='';draw();});
    {const ti=$('#hpT');if(ti){ti.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();ti.blur();}};ti.onchange=()=>{const v=ti.value.trim().replace(/\s+/g,' ');if(v&&v!==invName(it.t)){it.t=cap1(v);if(!it.cs)it.cat=guessInvCat(v);sug='';save();}draw();};}}
    {const fr=$('#hpFree');if(fr)fr.onclick=()=>{kgFree(it);draw();toast(invName(it.t)+' är ledig igen');};}
    $('#hpMer').onclick=()=>{more=!more;so=false;draw();};
    const gone=()=>{const ix=home.inv.indexOf(it),q0=it.q,isR=it.cat==='rest',nm0=it.t;home.inv=home.inv.filter(x=>x!==it);save();bg.remove();rer();toastUndo(it.t+' är slut',()=>{it.q=q0;home.inv.splice(Math.min(ix,home.inv.length),0,it);save();rer();});if(isR)setTimeout(()=>offerPlanRest(nm0,''),50);};
    $('#hpGone').onclick=gone;
    {const pl=$('#hpPlan');if(pl)pl.onclick=()=>{bg.remove();rer();planDish(it.t,'');};}
    $('#hpM').onclick=()=>{if(it.q-stepOf(it)<=0){gone();return;}it.q=Math.round((it.q-stepOf(it))*100)/100;save();draw();};
    $('#hpP').onclick=()=>{it.q=Math.round((it.q+stepOf(it))*100)/100;save();draw();};
    {const qi=$('#hpQ');qi.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();qi.blur();}};qi.onfocus=()=>qi.select();qi.onchange=()=>{const v=parseFloat(qi.value.replace(',','.'));if(!isNaN(v)&&v>0){it.q=Math.round(v*100)/100;save();}draw();};}
    if(!more)return;
    const pk=$('#hpPkg');if(pk)pk.onclick=()=>{it.p=(hpNum(it.q)+' '+(it.u||'').toLowerCase()).slice(0,14);it.q=1;it.u='';save();draw();};
    $('#hpS').onclick=()=>{so=!so;draw();};
    bg.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{it.u=b.dataset.u==='st'?'':b.dataset.u;save();draw();});
    {const pi=$('#hpPk');if(pi){pi.onchange=()=>{it.p=pi.value.replace(/^\s*à\s*/i,'').trim().slice(0,14);save();draw();};}}
    bg.querySelectorAll('[data-pk]').forEach(b=>b.onclick=()=>{it.p=it.p===b.dataset.pk?'':b.dataset.pk;save();so=false;draw();});
    bg.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{it.cat=b.dataset.c;it.cs=true;save();const ic=hmIconOf(it);sug=HM_ICAT[it.cat]&&!(ic&&hmCatFiles(it.cat).has(ic[0]))?'ic':'';draw();});};
  bg.addEventListener('click',e=>{if(e.target===bg)close();});
  document.addEventListener('keydown',function k(e){if(!bg.isConnected){document.removeEventListener('keydown',k);return;}if(e.key==='Escape')close();});
  document.body.appendChild(bg);draw();}

/* Skåpsflikarna överst: en per skåp. Tryck på den valda stänger alla */
let hmShut=false;
const HM_DOORS=[['frys','Frys'],['kyl','Kyl'],['skafferi','Skafferi']];
function hmDoorsHTML(cnt){return `<div class="hk-doors">${HM_DOORS.map(([k,n])=>{const on=!hmShut&&invTab===k;
  return `<button type="button" class="hk-door ${k}${on?' on':''}" data-hmdoor="${k}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2.5" width="14" height="19" rx="3"/><path d="M15.5 7v3"/></svg>${n}${cnt[k]?` <small>${cnt[k]}</small>`:''}${typeof kgN==='function'&&kgN(k)?`<i class="hk-dn">${kgN(k)}</i>`:''}</button>`;}).join('')}</div>`;}
function hmBindDoors(v,rer){v.querySelectorAll('[data-hmdoor]').forEach(b=>b.onclick=()=>{const k=b.dataset.hmdoor;const on=!hmShut&&invTab===k;
  hmShut=on;if(!on){invTab=k;try{localStorage.setItem('matsedel-inv-tab',invTab)}catch(e){}}rer();});}
