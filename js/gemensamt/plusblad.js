/* +-knappen mitt i flikraden: skriv snabbt ner något i en lista eller en anteckning.
   Ovanför rutan står alltid vart det hamnar ("Läggs i …"), inget gissas i smyg. Senaste valet minns.
   Under rutan ligger det som används mer sällan (Frysen, Arkiv, Önska middag, Inställningar).
   På översikterna är ⋯ dold (body.ovw); sidornas egna val ligger på sidorna själva. */
const PL_LAST='matsedel-plus-mal';
const PL_IC={
  frys:'M6 3h12v18H6z M6 10h12 M9 6v1.5 M9 13v3',
  arkiv:'M3 5h18v4H3z M5 9v10h14V9 M10 13h4',
  onska:'M12 20s-7-4.400-7-10a4 4 0 0 1 7-2.600A4 4 0 0 1 19 10c0 5.600-7 10-7 10z',
  inst:'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M19 12h2 M3 12h2 M12 3v2 M12 19v2 M17 7l1.400-1.400 M5.600 18.400 7 17 M17 17l1.400 1.400 M5.600 5.600 7 7',
  kopia:'M5 3h11l3 3v15H5z M8 3v5h7V3 M8 21v-7h8v7'
};
const plSvg=d=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
function plTargets(){return [{k:'kop',t:'Att köpa'},{k:'todo',t:'Att göra'},...smPlain().filter(L=>!/^att köpa$/i.test(L.t)).map(L=>({k:'l:'+L.id,t:L.t})),{k:'note',t:'Anteckning'}];}
function plusOpen(){
  const T=plTargets();let cur='';try{cur=localStorage.getItem(PL_LAST)||'';}catch(e){}if(!T.some(x=>x.k===cur))cur='kop';
  // inne i en lista: den listan är förvald
  {const L=route&&route.view==='lista'?lkById(route.id):null;const k=!L?'':L.id==='todo'?'todo':L.kind||L.tpl?'':/^att köpa$/i.test(L.t)?'kop':'l:'+L.id;if(k&&T.some(x=>x.k===k))cur=k;}
  const due=canWrite&&typeof bkDue==='function'&&bkDue();
  const more=[['frys','Frysen',()=>go('hemma')],['arkiv','Arkiv',()=>go('arkiv')],['onska','Önska',()=>go('onska')],['inst','Inställningar',()=>openTheme()]];
  const bg=sheetModal(`<div class="pl-grab" aria-hidden="true"></div>

    <div class="pl-wr" id="plWr"><div class="pl-to">Läggs i <button type="button" class="pl-chip" id="plTo" aria-expanded="false"></button></div>
    <div class="pl-opts" id="plOpts" hidden>${T.map((x,i)=>`<button type="button" data-pk="${i}">${esc(x.t)}</button>`).join('')}</div>
    <div class="sm-row pl-row"><label for="plT" class="sr">Vad vill du skriva ner?</label><textarea id="plT" rows="1"></textarea><button type="button" class="sm-send" id="plGo" aria-label="Lägg till">↑</button></div>
    <div class="pl-hint" id="plHint"></div></div>
    ${due?`<button type="button" class="pl-due" id="plBk">${plSvg(PL_IC.kopia)}Dags att säkerhetskopiera</button>`:''}
    <div class="pl-grid">${more.map(([k,t],i)=>`<button type="button" data-pm="${i}"><span>${plSvg(PL_IC[k])}</span>${t}</button>`).join('')}</div>`,'Skriv ner');
  bg.classList.add('pl-bg');
  // bladet ligger kvar nertill och lyfts ovanför tangentbordet
  {const vv=window.visualViewport;if(vv){const fit=()=>{if(!bg.isConnected){vv.removeEventListener('resize',fit);vv.removeEventListener('scroll',fit);return;}const kb=Math.max(0,window.innerHeight-vv.height-vv.offsetTop);bg.style.paddingBottom=kb>40?kb+'px':'';};vv.addEventListener('resize',fit);vv.addEventListener('scroll',fit);}}
  // öppet blad: flikraden ligger kvar ovanpå och + vrids till ×
  plSet(true);{const r0=bg.remove;bg.remove=function(){plSet(false);return r0.call(this);};}
  const ta=bg.querySelector('#plT'),chip=bg.querySelector('#plTo'),opts=bg.querySelector('#plOpts'),wr=bg.querySelector('#plWr');
  ta.addEventListener('focus',()=>{if(!wr.classList.contains('on')){wr.classList.add('on');draw();}});
  wr.addEventListener('focusout',()=>{setTimeout(()=>{if(bg.isConnected&&!wr.contains(document.activeElement)&&!ta.value.trim()&&opts.hidden){wr.classList.remove('on');ta.style.height='';draw();}},150);});
  const draw=()=>{const x=T.find(z=>z.k===cur);chip.innerHTML=esc(x.t)+' <span aria-hidden="true">▾</span>';
    opts.querySelectorAll('[data-pk]').forEach(b=>b.classList.toggle('on',T[+b.dataset.pk].k===cur));
    // ihopfälld: en diskret rad som ändå säger vart det hamnar; utfälld när man trycker i den
    ta.placeholder=!wr.classList.contains('on')?'Vad vill du skriva ner?':cur==='note'?'Rubrik på första raden, sedan fri text …':cur==='kop'?'T.ex. grädde':'Skriv här …';
    bg.querySelector('#plHint').textContent=cur==='note'?'Arket öppnas så att du kan skriva vidare.':'En sak per rad blir flera punkter.';};
  draw();
  chip.onclick=()=>{opts.hidden=!opts.hidden;chip.setAttribute('aria-expanded',String(!opts.hidden));};
  opts.querySelectorAll('[data-pk]').forEach(b=>b.onclick=()=>{cur=T[+b.dataset.pk].k;try{localStorage.setItem(PL_LAST,cur);}catch(e){}opts.hidden=true;chip.setAttribute('aria-expanded','false');draw();ta.focus();});
  ta.addEventListener('input',()=>{ta.style.height='auto';ta.style.height=Math.min(220,ta.scrollHeight+2)+'px';});
  ta.onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&cur!=='note'&&!ta.value.includes('\n')){e.preventDefault();add();}};
  const add=()=>{const nz=ta.value.split('\n').map(x=>x.trim()).filter(Boolean);if(!nz.length){ta.focus();return;}
    if(!canWrite){toast('Du kan bara läsa här');return;}
    bg.remove();const rer=()=>keepScroll(render);
    if(cur==='note'){const l={id:uid(),t:nz[0].slice(0,60),kind:'note',txt:nz.slice(1).join('\n').slice(0,20000),items:[]};home.lists.push(l);lkTodoEnsure().items.push({id:uid(),t:'',ln:l.id});saveHome('lists');go('lista-'+l.id);return;}
    smSave(nz.map(t=>({t,dest:cur})),rer,true);
    if(nz.length>1){const x=T.find(z=>z.k===cur);const d=document.querySelector('.toast.act');if(d&&d.firstChild&&d.firstChild.nodeType===3)d.firstChild.textContent=nz.length+' saker i '+x.t;}};
  bg.querySelector('#plGo').onclick=add;
  bg.querySelectorAll('[data-pm]').forEach(b=>b.onclick=()=>{bg.remove();more[+b.dataset.pm][2]();});
  {const k=bg.querySelector('#plBk');if(k)k.onclick=()=>{bg.remove();exportBackup();};}
}
function plSet(on){document.body.classList.toggle('pl-open',on);const b=document.getElementById('tbPlus');if(b)b.setAttribute('aria-label',on?'Stäng':'Skriv ner');
  if(on){const t=document.querySelector('.tabbar');if(t)document.documentElement.style.setProperty('--tbh',(t.offsetHeight-(parseFloat(getComputedStyle(t).paddingBottom)||0))+'px');}}
{const b=document.getElementById('tbPlus');if(b)b.onclick=()=>{const o=document.querySelector('.sheetbg.pl-bg');if(o){o.remove();return;}histDrop();document.querySelectorAll('.sheetbg').forEach(x=>{x._popped=true;x.remove();});plusOpen();};}
// Översikter (inte inne i en lista, högtid eller ett recept): ⋯ döljs, valen nås via +.
AFTER_VIEW.push(()=>{const B=document.body.classList;if(!document.querySelector('.sheetbg.pl-bg'))plSet(false);B.toggle('ovw',!editing&&!B.contains('lv')&&!B.contains('hh')&&!B.contains('rp'));B.toggle('lkin',!editing&&route.view==='lista');if(editing||route.view!=='hogtid'||!route.id)B.remove('hlin');
  const p=document.getElementById('tbPlus');if(p)p.classList.toggle('bk-due',!!(canWrite&&typeof bkDue==='function'&&bkDue()));});
