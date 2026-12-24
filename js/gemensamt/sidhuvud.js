/* Sidhuvudet på översikterna (Matsedel, Kokboken, Högtider, Listor): ljust och luftigt, utan färgfält och partiklar.
   En handskriven hälsning som roterar (Matsedel följer tiden på dygnet), rubriken, och små piller med datum och
   nedräkning till nästa helgdag (bara när det är högst två veckor kvar). En tunn linjesymbol i hörnet följer säsong och högtid.
   Ritas i #hdD (index.html) och syns när body har klassen hd-d. Inne i vyer gäller det vanliga sidhuvudet. */
const HD_SYM={
  snow:'M60 28v64M32 44l56 32M32 76l56-32M54 34l6 6 6-6M54 86l6-6 6 6M36 52l8-1-2-8M84 68l-8 1 2 8M36 68l8 1-2 8M84 52l-8-1 2-8',
  sun:'M74 60a14 14 0 1 1-28 0a14 14 0 1 1 28 0M60 26v12M60 82v12M26 60h12M82 60h12M36 36l8 8M76 76l8 8M36 84l8-8M76 44l8-8',
  leaf:'M34 88C32 54 54 34 90 32c2 36-20 58-56 56zM34 88l38-38M52 70h14M62 60V46',
  sprout:'M60 96V54M60 70c-15 0-23-8-25-23 15 0 23 8 25 23zM60 58c2-16 12-25 27-25-2 16-12 25-27 25z',
  egg:'M60 30c-16 0-26 26-26 40a26 26 0 0 0 52 0c0-14-10-40-26-40zM36 68l8-6 8 6 8-6 8 6 8-6 8 6',
  heart:'M60 90S30 72 30 50a15 15 0 0 1 30-6 15 15 0 0 1 30 6c0 22-30 40-30 40z',
  candle:'M50 92V56h20v36zM60 56v-8M60 48c-5-6-2-12 0-17 2 5 5 11 0 17zM40 92h40',
  flame:'M60 94c-14 0-23-10-23-22 0-15 12-21 15-36 8 6 10 14 8 23 4-2 6-6 6-11 9 8 17 15 17 25 0 12-9 21-23 21z',
  spark:'M60 28v24M60 68v24M28 60h24M68 60h24M43 43l7 7M70 70l7 7M43 77l7-7M70 50l7-7'
};
const HD_HI={
  recept:['Vad lagar vi?','Något gott idag?','Sugen på något nytt?','Dags att laga mat?','Bläddra och bli sugen'],
  hogtid:['Något att se fram emot','Snart är det dags','Fira tillsammans','Planera i god tid'],
  listor:['Allt på ett ställe','Inget glöms bort','Bocka av i lugn och ro','Ordning och reda']
};
function hdSymKey(){const th=document.body.dataset.theme||'',s=document.body.dataset.season||'';
  if(th==='lucia')return 'candle';if(today.getMonth()===10&&!/^advent/.test(th))return 'leaf';if(th==='nyar')return 'spark';if(th==='hjartan')return 'heart';if(th==='valborg')return 'flame'; // november: löv (advent får snö)
  const b=/^(jul|vinter|advent)/.test(th)?'vinter':/^pask/.test(th)?'pask':/^var/.test(th)?'var':/^sommar/.test(th)?'sommar':/^host/.test(th)?'host':s;
  return {vinter:'snow',jul:'snow',pask:'egg',var:'sprout',sommar:'sun',host:'leaf'}[b]||'snow';}
// närmaste helgdag inom två veckor: de stora först (julafton, påskafton, midsommar …), annars vilken som helst
function hdNext(){let any=null;for(let i=0;i<=14;i++){const dt=new Date(today);dt.setDate(today.getDate()+i);
    const x=holidays(dt.getFullYear())[String(dt.getMonth()+1).padStart(2,'0')+'-'+String(dt.getDate()).padStart(2,'0')];
    if(!x)continue;if(x[2])return {t:x[1],n:i};if(!any)any={t:x[1],n:i};}
  return any;}
function hdHello(tab,nx){
  if(htBd)return 'Grattis '+htBd+'!';
  if(nx&&nx.n===0){const f=[[/jul/i,'God jul!'],[/påsk/i,'Glad påsk!'],[/midsommar/i,'Glad midsommar!'],[/nyår/i,'Gott nytt år!']].find(z=>z[0].test(nx.t));if(f)return f[1];}
  if(tab==='vecka'){const h=new Date().getHours();return h<5?'God natt':h<10?'God morgon!':h<17?'Hej!':'God kväll!';}
  const L=HD_HI[tab]||[''];const doy=Math.round((new Date(today.getFullYear(),today.getMonth(),today.getDate())-new Date(today.getFullYear(),0,1))/864e5);return L[doy%L.length];}
function hdHTML(){const tab=route.tab;const nx=hdNext();
  const title={vecka:'Matsedel',recept:'Kokboken',hogtid:'Högtider',listor:'Listor'}[tab]||'';
  const wd=['Sön','Mån','Tis','Ons','Tors','Fre','Lör'][today.getDay()],mo=['jan','feb','mar','apr','maj','jun','jul','aug','sep','okt','nov','dec'][today.getMonth()];
  const pills=[nx&&tab!=='hogtid'?`<span class="hd-pill on">${esc(nx.n===0?'Idag: '+nx.t:nx.n===1?nx.t+' i morgon':nx.t+' om '+nx.n+' dagar')}</span>`:''].join('');
  // Kokboken: det lilla reglaget Kokboken | Prova längst till höger på raden med nedräkningen (Prova är ett läge i Kokboken, #prova)
  const vx=tab==='recept'?(()=>{const p=route.view==='prova',n=typeof provaCount==='function'?provaCount():0;return `<span class="hd-vx" role="tablist" aria-label="Visa"><button type="button" role="tab" data-kbm="recept" aria-selected="${!p}"${p?'':' class="on"'}>Kokboken</button><button type="button" role="tab" data-kbm="prova" aria-selected="${p}"${p?' class="on"':''}>Prova${n?`<small>${n}</small>`:''}</button></span>`;})():'';
  return `<svg class="hd-sym" viewBox="0 0 120 120" aria-hidden="true"><path d="${HD_SYM[hdSymKey()]}"/></svg><div class="hd-hi">${esc(hdHello(tab,nx))}</div><h1 class="hd-t">${title}</h1>${pills||vx?`<div class="hd-pills">${pills}${vx}</div>`:''}`;}
AFTER_VIEW.push(()=>{const on=!editing&&!!route&&((route.tab==='vecka'&&route.view==='month')||(route.tab==='recept'&&(route.view==='recept'||route.view==='prova'))||route.view==='listor'||(route.view==='hogtid'&&!route.id));
  document.body.classList.toggle('hd-d',on);if(!on)return;const el=document.getElementById('hdD');if(!el)return;const h=hdHTML();if(el._h!==h){el._h=h;el.innerHTML=h;}});
// växla mellan Kokboken och Prova utan att bygga på historiken
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-kbm]');if(!b)return;e.preventDefault();const to=b.dataset.kbm;if(curHash()!==to)goReplace(to);});
