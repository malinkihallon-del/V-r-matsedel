/* Säsongsmat: vilka säsonger en rätt passar, vilka som gäller just nu, pillen på korten och genomgången.
   Appen gissar försiktigt utifrån namn och ingredienser. Egna val sparas som taggar i home.tg:
   'sz+:säsong:nyckel' = lägg till, 'sz-:säsong:nyckel' = ta bort (vinner över gissningen). */
const SZ={jul:'Julmat',pask:'Påskmat',midsommar:'Midsommarmat',nyar:'Nyårsmat',vinter:'Vintermat',var:'Vårmat',sommar:'Sommarmat',host:'Höstmat'};
const SZ_SHORT={jul:'Jul',pask:'Påsk',midsommar:'Midsommar',nyar:'Nyår',vinter:'Vinter',var:'Vår',sommar:'Sommar',host:'Höst'};
const SZ_ORDER=['jul','pask','midsommar','nyar','vinter','var','sommar','host'];/* högtider först: de går före årstiden */
const SZ_T={jul:/\bjul|knäck|pepparkak|lussekatt|glögg|risgrynsgröt|janssons|prinskorv|lutfisk|marsipan|sillsallad|dopp i grytan/,
  pask:/påsk|lamm|äggost|gravlax|gravad lax/,
  midsommar:/midsommar|nypotatis|jordgubb|matjes|gravlax|gravad lax|sillgrund|\bsill\b/,
  nyar:/nyår|skagen|räkcocktail|hummer|ostron|champagne/,
  vinter:/grönkål|svartkål|palsternack|kålrot|rödbet|ärtsoppa|kåldolm|gulasch|vinter/,
  var:/sparris|rabarber|nässl|ramslök|vårlök/,
  sommar:/jordgubb|gazpacho|sommar|melon|bärpaj|majskolv|caprese|hallon/,
  host:/kantarell|karljohan|svamp|pumpa|äppel|älg|vilt|rådjur|plommon|päron/};
const SZ_I={vinter:/grönkål|palsternack|kålrot/,var:/sparris|rabarber|nässl|ramslök/,sommar:/jordgubb/,host:/kantarell|karljohan|pumpa|älg|vilt/,pask:/\blamm/,midsommar:/jordgubb|nypotatis/};
function szGuess(title,rec){const t=String(title||'').toLowerCase(),a=t+' '+String((rec&&rec.ing)||'').toLowerCase();return SZ_ORDER.filter(k=>SZ_T[k].test(t)||(SZ_I[k]&&SZ_I[k].test(a)));}
/* gissning + gamla Julmat-markeringar + egna val */
function szBase(key,title,rec,tg){const s=new Set(szGuess(title,rec));if(tg.has('jul:'+key)||((rec&&rec.egen)||[]).includes('jul'))s.add('jul');return s;}
function szOf(key,title,rec,tg){if(rec&&Array.isArray(rec.sz))return SZ_ORDER.filter(z=>rec.sz.includes(z));/* receptets egna val vinner */const s=szBase(key,title,rec,tg);for(const z of SZ_ORDER){if(tg.has('sz+:'+z+':'+key))s.add(z);if(tg.has('sz-:'+z+':'+key))s.delete(z);}return [...s];}
function szSet(key,title,rec,z,on){if(rec&&home.rec.includes(rec)){const cur=szOf(key,title,rec,new Set(home.tg||[]));rec.sz=SZ_ORDER.filter(x=>x===z?on:cur.includes(x));rec.mt=Date.now();saveHome('rec');rkVer++;return;}const tg=new Set(home.tg||[]);const auto=szBase(key,title,rec,tg).has(z);
  home.tg=(home.tg||[]).filter(x=>x!=='sz+:'+z+':'+key&&x!=='sz-:'+z+':'+key);
  if(on&&!auto)home.tg.push('sz+:'+z+':'+key);if(!on&&auto)home.tg.push('sz-:'+z+':'+key);
  saveHome('tg');rkVer++;}
/* vilka säsonger som gäller ett visst datum, högtider före årstid */
function szNow(dt){dt=dt||new Date();const Y=dt.getFullYear(),d0=new Date(Y,dt.getMonth(),dt.getDate()),dd=(a,b)=>Math.round((a-b)/864e5);const out=[];
  const e=easterSunday(Y);if(dd(d0,e)>=-21&&dd(d0,e)<=1)out.push('pask');
  {const a4=new Date(Y,11,24);a4.setDate(24-a4.getDay());const a1=new Date(a4.getFullYear(),a4.getMonth(),a4.getDate()-21);if(d0>=a1&&d0<=new Date(Y,11,26))out.push('jul');}
  {let ms=new Date(Y,5,19);while(ms.getDay()!==5)ms.setDate(ms.getDate()+1);if(dd(d0,ms)>=-21&&dd(d0,ms)<=1)out.push('midsommar');}
  if((dt.getMonth()===11&&dt.getDate()>=17)||(dt.getMonth()===0&&dt.getDate()<=1))out.push('nyar');
  const m=dt.getMonth();out.push(m>=11||m<=1?'vinter':m<=4?'var':m<=7?'sommar':'host');
  return SZ_ORDER.filter(k=>out.includes(k));}
function szCur(sz){const act=szNow();return act.find(z=>(sz||[]).includes(z))||'';}
/* pillen: bara en, bara om rätten passar säsongen som gäller nu */
function szPill(sz,small){const s=szCur(sz);return s?`<span class="sz-pill sz-${s}${small?' sm':''}">${SZ[s]}</span>`:'';}
let szMapC=null;
function szMap(){const v=rkVer+'|'+(home.tg||[]).length;if(szMapC&&szMapC.v===v)return szMapC.m;const m=new Map();try{for(const it of recItems())m.set(it.key,it.sz||[]);}catch(e){}szMapC={v,m};return m;}
function szPillSm(name){try{return szPill(szMap().get(famOf(name).key),true);}catch(e){return '';}}
const szCore=it=>it.kind==='rec'&&(it.hol||(it.rec&&it.rec.own)||it.has||it.rate==='fav'||it.rate==='ok'||it.kid||(it.n||0)>=2);
/* tips-ruta överst i Kokboken tills man har tittat på gissningarna */
const szSeen=()=>{try{return localStorage.getItem('matsedel-sz-granskad')==='1';}catch(e){return true;}};
function szBanner(){if(!canWrite||szSeen())return '';let n=0;try{n=recItems().filter(it=>szCore(it)&&it.sz&&it.sz.length).length;}catch(e){}if(!n)return '';
  return `<div class="card sz-ban"><div><b>Säsongsmat</b><div class="small muted">Jag har gissat vilka av era rätter som är säsongsmat. Titta igenom och ändra.</div></div><button type="button" class="btn small" data-szrev>Granska</button><button type="button" class="sz-x" data-szx aria-label="Dölj">×</button></div>`;}
function szSheet(){try{localStorage.setItem('matsedel-sz-granskad','1');}catch(e){}
  let all=false;const bg=sheet(`<h2>Säsongsmat</h2><p class="hint" style="margin-top:0">Tryck för att slå på eller av. Pillen visas bara när säsongen gäller, och högtider visas några veckor före.</p><div id="szL"></div><div class="tagbtns"><button class="btn" id="szAll">Visa alla rätter</button><button class="btn primary" data-close>Klar</button></div>`,'Säsongsmat');
  const draw=()=>{const L=recItems().filter(it=>szCore(it)&&(all||(it.sz&&it.sz.length))).sort((a,b)=>String(a.t).localeCompare(String(b.t),'sv'));
    bg.querySelector('#szL').innerHTML=L.length?L.map(it=>`<div class="sz-r"><b>${esc(it.t)}</b><div class="wrapchips">${SZ_ORDER.map(z=>`<button type="button" class="chip${it.sz.includes(z)?' on':''}" data-szk="${esc(it.key)}" data-szs="${z}">${SZ[z]}</button>`).join('')}</div></div>`).join(''):'<div class="muted small" style="padding:8px 0">Inga rätter har gissats som säsongsmat. Tryck på Visa alla rätter för att markera själv.</div>';
    bg.querySelector('#szAll').textContent=all?'Bara gissade':'Visa alla rätter';};
  bg.querySelector('#szAll').onclick=()=>{all=!all;draw();};
  bg.addEventListener('click',e=>{const b=e.target.closest('[data-szk]');if(!b)return;if(!canWrite){toast('Du har inte behörighet att ändra');return;}
    const it=recItems().find(x=>x.key===b.dataset.szk);if(!it)return;const on=!b.classList.contains('on');szSet(it.key,it.t,it.rec,b.dataset.szs,on);b.classList.toggle('on',on);});
  draw();}
document.addEventListener('click',e=>{if(e.target.closest('[data-szrev]')){e.preventDefault();szSheet();return;}
  if(e.target.closest('[data-szx]')){try{localStorage.setItem('matsedel-sz-granskad','1');}catch(x){}const c=e.target.closest('.sz-ban');if(c)c.remove();}});
