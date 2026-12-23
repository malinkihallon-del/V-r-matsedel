/* Matsedel: planera en vecka som en tidigare.
   Från Arkivets veckovy (Planera en vecka så här: välj en av de tre närmaste veckorna) och från veckoredigeringen
   (Hämta från en tidigare vecka: välj en gammal vecka, middagarna läggs in i det som redigeras och sparas med Spara).
   Dagar som redan är planerade och restaurangbesök är urbockade från början. Lunch och anteckningar följer bara med om man väljer det. */
const cwOut=x=>x[4]==='hos'&&(!x[3]||x[3]==='ö');
const cwWk=(y,w)=>y*100+w;
function cwAhead(){const c=isoWeek(today);let {y,w}=c;const out=[];for(let i=0;i<3;i++){w++;if(w>weeksInYear(y)){y++;w=1;}out.push({y,w});}return out;}
// det som kopieras från en dag: middagarna (utan restaurangbesök, om det finns annat), övriga måltider och anteckningen
function cwDay(S,d){const all=S?S.m.filter(x=>x[0]===d):[];const mains=all.filter(x=>x[1]==='m'&&String(x[2]||'').trim());const real=mains.filter(x=>!cwOut(x));
  return {mains:real.length?real:mains,out:mains.length>0&&!real.length,other:all.filter(x=>x[1]!=='m'&&String(x[2]||'').trim()),note:(S&&S.n&&S.n[d])||''};}
// det som redan är planerat i målveckan (förslag som inte godkänts räknas inte)
function cwHad(t,d){if(t.edit)return editing.days[d].rows.filter(r=>r.s==='m'&&!(r.sug&&!r.sug.ok)&&String(r.full??r.t).trim()).map(r=>String(r.full??r.t).trim());
  const T=getWeek(t.y,t.w);return T?T.m.filter(x=>x[0]===d&&x[1]==='m'&&String(x[2]||'').trim()).map(x=>x[2]):[];}
const cwCopy=(d,x)=>[d,x[1],x[2],x[3]||'',x[4]||'',x[5]||'',[...(x[6]||[])],[...(x[7]||[])],[...(x[8]||[])],x[9]||'',x[10]||'',null];

function openCopyWeek(sy,sw,edit){
  const S=getWeek(sy,sw);if(!S||!S.m.some(x=>x[1]==='m'))return toast('Veckan har inga middagar');
  const T3=edit?[{y:editing.y,w:editing.w,edit:true}]:cwAhead();let ti=0,lunch=false,chk=[];
  const days=[...Array(7)].map((_,d)=>cwDay(S,d));
  const reset=()=>{const t=T3[ti];chk=days.map((D,d)=>D.mains.length>0&&!D.out&&!cwHad(t,d).length);};reset();
  const bg=sheetModal('','Planera som vecka '+sw);const sh=bg.querySelector('.sheet');sh.classList.add('cw-sheet');
  const draw=()=>{const t=T3[ti],mon=isoMonday(t.y,t.w);const n=chk.filter(Boolean).length;
    const rows=days.map((D,d)=>{const dt=addDays(mon,d),had=cwHad(t,d),f=festFor(t.y,t.w,d),can=D.mains.length>0||(lunch&&(D.other.length||D.note));const on=chk[d]&&can;
      const sub=had.length?(on?'Ersätter ':'Har redan ')+had.join(', '):D.out?'Restaurangbesök':lunch&&D.other.length?D.other.map(x=>(SLOT_N[x[1]]||'')+(x[1]==='p'?'':' · ')+x[2]).join(', '):'';
      return `<button type="button" class="cw-row${on?' on':''}" data-cwd="${d}"${can?'':' disabled'}><span class="cw-ck" aria-hidden="true">${on?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>':''}</span>
        <span class="cw-dt"><b>${DAYS3[d]}</b>${dt.getUTCDate()} ${MONS[dt.getUTCMonth()]}</span><span class="cw-t">${f?`<i>${esc(f.t||FEST_NAME[f.ic]||'')}</i>`:''}<span>${D.mains.length?esc(D.mains.map(x=>x[2]).join(', ')):'–'}</span>${sub?`<small>${esc(sub)}</small>`:''}</span></button>`;}).join('');
    const tl=t.edit?'v. '+t.w:(ti===0?'nästa vecka':'v. '+t.w);
    sh.innerHTML=`<button type="button" class="sh-x" aria-label="Stäng" data-close><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      <h2 class="cw-h">${edit?'Hämta från vecka '+sw:'Planera som vecka '+sw}</h2><p class="cw-hint">${edit?'Middagarna läggs in i vecka '+t.w+'. Inget sparas förrän du trycker på Spara.':'Vilken vecka ska få samma middagar?'}</p>
      ${edit?'':`<div class="cw-chips">${T3.map((x,i)=>`<button type="button" class="cw-chip${i===ti?' on':''}" data-cwt="${i}"><b>${i===0?'Nästa vecka':'v. '+x.w}</b><span>${fmtRange(x.y,x.w)}</span></button>`).join('')}</div>`}
      <div class="cw-list">${rows}</div>
      <button type="button" class="cw-sw${lunch?' on':''}" id="cwL" role="switch" aria-checked="${lunch}"><span></span>Ta med lunch och anteckningar</button>
      <button type="button" class="btn primary cw-go" id="cwGo"${n?'':' disabled'}>${n?(edit?'Hämta ':'Lägg in ')+n+(n===1?' dag':' dagar')+(edit?'':' i '+tl):'Välj minst en dag'}</button>`;
    sh.querySelectorAll('[data-cwt]').forEach(b=>b.onclick=()=>{ti=+b.dataset.cwt;reset();draw();});
    sh.querySelectorAll('[data-cwd]').forEach(b=>b.onclick=()=>{const d=+b.dataset.cwd;chk[d]=!chk[d];draw();});
    sh.querySelector('#cwL').onclick=()=>{lunch=!lunch;draw();};
    sh.querySelector('#cwGo').onclick=()=>{const sel=chk.map((c,d)=>c&&(days[d].mains.length||(lunch&&(days[d].other.length||days[d].note)))).map((c,d)=>c?d:-1).filter(d=>d>=0);if(!sel.length)return;
      bg.remove();if(edit)cwIntoEdit(days,sel,lunch);else cwIntoWeek(T3[ti],days,sel,lunch);};};
  draw();
}
// Arkivet: skrivs direkt till målveckan, med Ångra
async function cwIntoWeek(t,days,sel,lunch){const old=getWeek(t.y,t.w);const m=(old?old.m:[]).map(x=>[...x]),n={...((old&&old.n)||{})};
  const keep=m.filter(x=>!(sel.includes(x[0])&&x[1]==='m'));
  for(const d of sel){const D=days[d];for(const x of D.mains)keep.push(cwCopy(d,x));
    if(lunch){for(const x of D.other)if(!keep.some(z=>z[0]===d&&z[1]===x[1]&&z[2]===x[2]))keep.push(cwCopy(d,x));if(D.note&&!n[d])n[d]=D.note;}}
  try{await writeWeek(t.y,t.w,keep,n);}catch(e){toast(errMsg(e));return;}
  go('v-'+t.y+'-'+t.w);const k=sel.length;
  toastUndo(k+(k===1?' dag':' dagar')+' inlagda i vecka '+t.w,async()=>{try{await writeWeek(t.y,t.w,old?old.m:[],(old&&old.n)||{});keepScroll(render);}catch(e){toast(errMsg(e));}});}
// veckoredigeringen: läggs in i det som redigeras
function cwIntoEdit(days,sel,lunch){const snap=JSON.stringify(editing.days.map(D=>({rows:D.rows,note:D.note})));
  for(const d of sel){const D=days[d],E=editing.days[d];E.rows=E.rows.filter(r=>r.s!=='m');
    const mk=x=>({s:x[1],t:x[2],c:x[3]||'',k:x[4]||'',n:x[5]||'',tb:[...(x[6]||[])],sa:[...(x[7]||[])],gr:[...(x[8]||[])],ml:x[9]||'',mn:x[10]||'',iu:null,pi:0,auto:true});
    E.rows.unshift(...D.mains.map(mk));
    if(lunch){for(const x of D.other)if(!E.rows.some(r=>r.s===x[1]&&r.t===x[2]))E.rows.push(mk(x));if(D.note&&!E.note)E.note=D.note;}
    if(!E.rows.some(r=>r.s==='m'))E.rows.unshift({s:'m',t:'',c:'',k:'',tb:[],sa:[],gr:[],auto:true});}
  keepScroll(render);const k=sel.length;
  toastUndo(k+(k===1?' dag':' dagar')+' hämtade',()=>{JSON.parse(snap).forEach((x,i)=>{editing.days[i].rows=x.rows;editing.days[i].note=x.note;});keepScroll(render);});}

// veckoredigeringen: välj vilken gammal vecka som ska hämtas
function cwPickSource(){if(!editing)return;const lim=cwWk(editing.y,editing.w);let show=15;
  const keys=new Set([...archive.keys(),...overrides.keys()]);
  const L=[...keys].map(k=>getWeek(...k.split('-').map(Number))||null).filter(W=>W&&cwWk(W.y,W.w)<lim&&W.m.some(x=>x[1]==='m'&&String(x[2]||'').trim()));
  const uniq=[...new Map(L.map(W=>[cwWk(W.y,W.w),W])).values()].sort((a,b)=>cwWk(b.y,b.w)-cwWk(a.y,a.w));
  if(!uniq.length)return toast('Det finns inga tidigare veckor');
  const bg=sheetModal('','Hämta från en tidigare vecka');const sh=bg.querySelector('.sheet');sh.classList.add('cw-sheet');
  const draw=()=>{const cy=editing.y;
    sh.innerHTML=`<button type="button" class="sh-x" aria-label="Stäng" data-close><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      <h2 class="cw-h">Hämta från en tidigare vecka</h2><p class="cw-hint">Välj veckan vars middagar du vill använda igen.</p>
      <div class="cw-list">${uniq.slice(0,show).map(W=>{const ms=W.m.filter(x=>x[1]==='m'&&String(x[2]||'').trim()&&!cwOut(x));
        return `<button type="button" class="cw-wk" data-cwp="${W.y}-${W.w}"><b>Vecka ${W.w}${W.y!==cy?' · '+W.y:''}</b><small>${fmtRange(W.y,W.w)}</small><span>${esc(ms.slice(0,4).map(x=>x[2]).join(', '))}${ms.length>4?' …':''}</span></button>`;}).join('')}</div>
      ${uniq.length>show?'<button type="button" class="cw-more" id="cwMore">Visa fler veckor</button>':''}`;
    sh.querySelectorAll('[data-cwp]').forEach(b=>b.onclick=()=>{const [y,w]=b.dataset.cwp.split('-').map(Number);bg.remove();openCopyWeek(y,w,true);});
    const mo=sh.querySelector('#cwMore');if(mo)mo.onclick=()=>{show+=15;const y=sh.scrollTop;draw();sh.scrollTop=y;};};
  draw();}

document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-cwsrc]');if(!b)return;const [y,w]=b.dataset.cwsrc.split('-').map(Number);openCopyWeek(y,w,false);});
