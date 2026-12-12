/* Kokboken: måttomvandling av ingredienser (original, g/msk/tsk, dl). Visar bara omräknat; originalet ändras först när man sparar. */
// enhet -> [typ, antal ml eller gram]; v = volym, w = vikt
const MT_U=[[/^(?:cups?|koppar?|kopp)$/,'v',240],[/^(?:tablespoons?|tbsp?s?|tbs)$/,'v',15],[/^(?:teaspoons?|tsp)$/,'v',5],[/^(?:fl\.?\s?oz|fluid ounces?)$/,'v',30],[/^pints?$/,'v',473],[/^quarts?$/,'v',946],
  [/^dl$/,'v',100],[/^cl$/,'v',10],[/^ml$/,'v',1],[/^(?:l|liters?|litres?)$/,'v',1000],[/^msk$/,'v',15],[/^tsk$/,'v',5],[/^krm$/,'v',1],
  [/^(?:oz|ounces?)$/,'w',28.35],[/^(?:lbs?|pounds?)$/,'w',454],[/^sticks?$/,'w',113],[/^(?:g|gram)$/,'w',1],[/^kg$/,'w',1000],[/^hg$/,'w',100]];
// gram per dl för vanliga ingredienser (mest bakning). Okända ingredienser räknas inte om till gram.
const MT_D=[[/florsocker|powdered sugar|icing sugar|confectioner/,55],[/farinsocker|\bfarin\b|brunt socker|brown sugar|muscovado|demerara/,90],[/socker|sugar/,85],
  [/mandelmjöl|almond flour|almond meal/,45],[/kokosmjöl|coconut flour/,55],[/majsstärkelse|maizena|cornstarch|corn starch|potatismjöl/,60],[/majsmjöl|cornmeal|polenta/,70],
  [/mannagryn|semolina/,75],[/vetemjöl|flour|mjöl(?!k)/,60],[/havregryn|rolled oats|oats/,35],[/panko/,30],[/ströbröd|breadcrumbs|bread crumbs/,45],[/kakao|cocoa/,45],
  [/chokladchips|chocolate chips|chokladbitar|chocolate chunks|hackad choklad|chopped chocolate/,65],
  [/kokosmjölk|coconut milk|filmjölk|buttermilk|mjölk|milk|grädde|cream|vatten|water|yoghurt|yogurt|gräddfil|sour cream|kvarg|keso|cottage|mascarpone|ricotta|färskost|crème fraîche|creme fraiche|buljong|broth|stock|juice|saft|vin\b|wine|kaffe|coffee/,100],
  [/smör|butter/,95],[/olja|oil/,90],[/honung|honey|sirap|syrup|agave/,140],[/sylt|marmelad|\bjam\b|marmalade/,120],
  [/\bris\b|rice/,80],[/couscous|bulgur|quinoa/,75],[/linser|lentils/,80],
  [/mandel|almond|valnöt|walnut|hasselnöt|hazelnut|pecan|cashew|peanuts|jordnötter|pistage|pistachio|nötter/,60],
  [/sesam|sesame|linfrö|flaxseed|chia/,65],[/solroskärnor|sunflower seeds|pumpafrö|pumpkin seeds/,55],[/riven kokos|kokos|coconut/,40],
  [/parmesan|riven ost|grated cheese|shredded cheese|mozzarella|cheddar/,45],[/russin|raisins/,70],[/blåbär|blueberr/,60],[/hallon|raspberr/,50]];
const mtDens=s=>{s=String(s||'').toLowerCase();for(const [rx,d] of MT_D)if(rx.test(s))return d;return 0;};
const mtNum=x=>String(Math.round(x*10)/10).replace('.',',');
const mtHalf=x=>{const r=Math.round(x*2)/2;return ((Math.floor(r)||'')+(r%1?'½':''))||'0';};
const mtVol=a=>{const mx=Math.max(...a);
  if(mx>=100)return a.map(x=>mtNum(x/100)).join('–')+' dl';
  if(mx>=15)return a.map(x=>mtHalf(x/15)).join('–')+' msk';
  if(mx>=2.4)return a.map(x=>mtHalf(x/5)).join('–')+' tsk';
  return a.map(x=>Math.max(1,Math.round(x))).join('–')+' krm';};
const mtG1=x=>x<50?Math.round(x):x<100?Math.round(x/5)*5:Math.round(x/10)*10;
const mtGram=a=>{const mx=Math.max(...a);return mx>=1000?a.map(x=>mtNum(x/1000)).join('–')+' kg':a.map(mtG1).join('–')+' g';};
function mattConv(line,mode){
  if(!mode||mode==='orig')return line;
  const bul=String(line).match(/^(?:[-•]\s*|\*\s+)/),pre=bul?bul[0]:'',s=String(line).slice(pre.length);
  let out=s;const q=rfParseQty(s);
  if(q&&q.vals.every(isFinite)){
    const m=s.slice(q.len).match(/^\s*(fl\.?\s?oz|fluid ounces?|[A-Za-zÅÄÖåäö]+)\.?(?=\s|$|[,;)])\s*([\s\S]*)$/);
    const u=m&&MT_U.find(z=>z[0].test(m[1].toLowerCase()));
    if(u){const rest=m[2].replace(/^of\s+/i,''),d=mtDens(rest),n=q.vals.map(v=>v*u[2]);let t='';
      if(u[1]==='v'){
        if(d&&((mtButter(rest)&&Math.max(...n)>=15)||(mode==='g'&&Math.max(...n)>=50)))t=mtGram(n.map(x=>x/100*d));
        else t=mtVol(n);
      }else{
        const ml=d?n.map(x=>x/d*100):null;
        if(mode==='dl'&&ml&&!mtButter(rest)&&Math.max(...ml)>=100&&/^(?:g|gram|kg|hg)$/.test(m[1].toLowerCase()))t=mtVol(ml);
        else t=mtGram(n);
      }
      out=(t+' '+rest).trim();}}
  out=out.replace(/(\d+(?:[.,]\d+)?)\s*(?:oz|ounces?)\b/gi,(x,v)=>mtGram([parseFloat(v.replace(',','.'))*28.35])).replace(/(\d+(?:[.,]\d+)?)\s*(?:lbs?|pounds?)\b/gi,(x,v)=>mtGram([parseFloat(v.replace(',','.'))*454]));
  return pre+out;}
const MT_MODES=[['orig','Original'],['g','g, msk, tsk'],['dl','dl']];
const mtButter=s=>/(^|[^a-zåäö])(smör|butter)(?!milk)/i.test(s)&&!/peanut|jordnöt|nötsmör|almond butter|mandelsmör|cocoa butter|kakaosmör/i.test(s);
function mattBarHTML(){return `<div class="cv-mt" role="group" aria-label="Mått">${MT_MODES.map(([k,l])=>`<button type="button" class="chip${k==='orig'?' on':''}" data-cvm="${k}">${l}</button>`).join('')}${canWrite?'<button type="button" class="cv-msave" data-cvmsave hidden>Spara omräknat</button>':''}</div>`;}
function mattSet(c,mode){c.dataset.mt=mode;c.querySelectorAll('[data-cvm]').forEach(b=>b.classList.toggle('on',b.dataset.cvm===mode));const sv=c.querySelector('[data-cvmsave]');if(sv)sv.hidden=mode==='orig';cvApply(c,+c.dataset.p);}
// Skriver in de omräknade raderna i receptet (med ångra)
function mattSave(c,r){const mode=c.dataset.mt||'orig';if(mode==='orig'||!r||!canWrite)return;const before=r.ing;
  r.ing=(r.ing||'').split('\n').map(l=>{const t=l.trim();return !t||/^#/.test(t)?l:mattConv(t,mode);}).join('\n');r.mt=Date.now();saveHome('rec');keepScroll(render);
  toastUndo('Måtten sparade',()=>{r.ing=before;saveHome('rec');keepScroll(render);});}
