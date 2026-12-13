/* Enkelt läge: för den som bara vill se matsedeln, önska rätter, läsa recept och kolla listor.
   Gäller bara den här enheten (localStorage). Ingen data ändras, redigeringsverktygen döljs bara. */
let simpleOn=false;try{simpleOn=localStorage.getItem('matsedel-enkel')==='1';}catch(e){}
function simpleApply(){
  document.body.classList.toggle('enkel',simpleOn);
  let f=document.getElementById('ekFab');
  if(simpleOn&&!f){f=document.createElement('button');f.type='button';f.id='ekFab';f.className='ek-fab';f.setAttribute('aria-label','Önska en rätt');f.innerHTML='💭';f.onclick=()=>wishSimple();document.body.appendChild(f);}
  if(f)f.hidden=!simpleOn||!/^(recept|vecka)$/.test(route&&route.tab||'');
}
function simpleSet(on){simpleOn=!!on;try{localStorage.setItem('matsedel-enkel',simpleOn?'1':'0');}catch(e){}simpleApply();render();toast(simpleOn?'Enkelt läge är på':'Enkelt läge är av');}
// tryck på en rätt eller dag i matsedeln öppnar rättkortet (önska, recept) i stället för redigering
document.addEventListener('click',e=>{if(!simpleOn)return;const t=e.target.closest&&e.target.closest('[data-qe],[data-pday],[data-planweek]');if(!t)return;
  e.preventDefault();e.stopImmediatePropagation();
  const m=String(t.dataset.qe||t.dataset.pday||'').match(/^(\d+)-(\d+)-(\d+)$/);if(!m)return;
  const W=getWeek(+m[1],+m[2]);const x=W&&W.m.find(z=>z[0]===+m[3]&&z[1]==='m');if(x)dishAct(x[2],x[3]||'');},true);
