/* Dagval: dagkort i en remsa som sveps i sidled, med veckan i klartext och pilar som hoppar en vecka.
   Används både i Önskelistan och i Korgen. */
const DV_WKS=6;
function dvDays(wks){const o=[],wd0=(today.getDay()+6)%7,n=7*(wks||DV_WKS)-wd0;
  for(let i=0;i<n;i++){const dt=new Date(today.getFullYear(),today.getMonth(),today.getDate()+i),d=(dt.getDay()+6)%7,{y,w}=isoWeek(dt);o.push({iso:isoDay(dt),dt,y,w,d,wk:Math.floor((i+wd0)/7),t:i===0?'Idag':DAYS3[d],n:dt.getDate()});}
  return o;}
// o.key = vilken remsa det är, o.wks = antal veckor, o.attr(x) = kortets data-attribut, o.sel(x) = vald dag, o.here(x) = dagen rätten står på nu
function dvHTML(o){let h='',wk=-1;
  for(const x of dvDays(o.wks)){
    let lb='';if(x.wk!==wk){wk=x.wk;lb=` data-dvw="${wk===0?'Den här veckan':wk===1?'Nästa vecka':'Vecka '+x.w}"`;}
    const W=getWeek(x.y,x.w),L=W?W.m.filter(r=>r[0]===x.d&&r[1]==='m'&&r[2]&&r[2].trim()).map(r=>r[2]):[];
    const sel=o.sel&&o.sel(x),here=o.here&&o.here(x);
    h+=`<button type="button" class="dv-d${sel?' val':''}${here?' here':''}" ${o.attr(x)}${lb}${here?' disabled':''}>${x.t}<b>${x.n}</b><small>${L.length?esc(mcalShort(L[0])+(L.length>1?' +'+(L.length-1):'')):'ledig'}</small></button>`;}
  return `<div class="dv" data-dv="${esc(o.key)}"><div class="dv-nav"><button type="button" data-dvgo="-1" aria-label="Föregående vecka">‹</button><b></b><button type="button" data-dvgo="1" aria-label="Nästa vecka">›</button></div><div class="dv-s">${h}</div></div>`;}
function dvWeek(dv){const s=dv.querySelector('.dv-s'),S=[...s.querySelectorAll('[data-dvw]')];let i=0;
  S.forEach((b,j)=>{if(b.offsetLeft<=s.scrollLeft+50)i=j;});
  if(s.scrollLeft>0&&s.scrollLeft>=s.scrollWidth-s.clientWidth-4)i=S.length-1;
  dv.querySelector('.dv-nav b').textContent=S[i]?S[i].dataset.dvw:'';
  const [a,z]=dv.querySelectorAll('[data-dvgo]');a.disabled=s.scrollLeft<4;z.disabled=i>=S.length-1;
  return {s,S,i};}
// spara före omritning, återställ efter, så att remsan inte hoppar
function dvSave(root){return new Map([...root.querySelectorAll('[data-dv]')].map(e=>[e.dataset.dv,e.querySelector('.dv-s').scrollLeft]));}
function dvSync(root,saved){root.querySelectorAll('[data-dv]').forEach(dv=>{const s=dv.querySelector('.dv-s');
  if(saved.has(dv.dataset.dv))s.scrollLeft=saved.get(dv.dataset.dv);
  else{const h=s.querySelector('.here');if(h)s.scrollLeft=h.offsetLeft-(s.clientWidth-h.offsetWidth)/2;}
  dvWeek(dv);});}
document.addEventListener('click',e=>{const b=e.target.closest('[data-dvgo]');if(!b)return;e.stopPropagation();
  const {s,S,i}=dvWeek(b.closest('[data-dv]')),t=S[Math.max(0,Math.min(S.length-1,i+ +b.dataset.dvgo))];if(t)s.scrollTo({left:t.offsetLeft,behavior:'smooth'});},true);
document.addEventListener('scroll',e=>{const s=e.target;if(s.classList&&s.classList.contains('dv-s'))dvWeek(s.closest('[data-dv]'));},true);
