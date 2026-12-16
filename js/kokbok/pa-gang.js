/* På gång: rätter som har fått en dag och som man samlar anteckningar, bild och länk på tills de blir recept.
   De ligger i home.soon med pg:1. Att prova är samma lista utan flaggan (inte inplanerade än). */
function pgFind(name){const n=String(name||'').trim().toLowerCase();if(!n)return null;
  const L=(home.soon||[]).filter(x=>x.pg&&!soonIsWish(x));if(!L.length)return null;
  return L.find(x=>x.t.trim().toLowerCase()===n)||L.find(x=>famOf(x.t).key===famOf(name).key)||null;}
function pgHasRec(x){const r=provaRec(x);return !!r&&recHas(r);}
// Idéer som just planerats in: finns receptet redan försvinner idén (länk och anteckning följer med), annars flyttar den till På gång
function soonPlanned(ids){let ch=false;home.soon=home.soon.filter(s=>{if(!ids.has(s.id)||soonIsWish(s))return true;ch=true;if(pgHasRec(s)){wishToRec(s.t,s.link,s.note);return false;}s.pg=1;return true;});if(ch)saveHome('soon');}
function pgOnPlan(name){const n=String(name||'').trim().toLowerCase();const x=home.soon.find(s=>!s.pg&&!soonIsWish(s)&&s.t.trim().toLowerCase()===n);if(x&&!pgHasRec(x)){x.pg=1;saveHome('soon');}}
function pgAsk(name,extra){const n=name.trim();if(!canWrite||!n||recHas(recOf(famOf(n).key))||pgFind(n)||home.soon.some(s=>s.t.trim().toLowerCase()===n.toLowerCase()))return;
  const bg=sheetModal(`<div class="pg-ask"><h2>Spara som idé?</h2><p>${esc(n)} finns inte som recept än. Sparar du den kan du samla anteckningar, bild och receptidéer på den.</p><button type="button" class="btn primary" data-pgyes>Spara som idé</button><button type="button" class="btn" data-close>Inte den här gången</button></div>`,'Spara som idé',true);
  bg.querySelector('[data-pgyes]').onclick=()=>{bg.remove();if(soonAdd(n,'',{pg:1,...(extra||{})}))toast('Sparad under På gång i Kokboken');};}
function pgRowsHTML(){const L=(home.soon||[]).filter(x=>x.pg&&!soonIsWish(x)).slice().reverse();if(!L.length)return '';
  return `<div class="pg-sec"><h3>På gång</h3><div class="pg-rows">${L.map(x=>`<button type="button" class="pg-row" data-pgopen="${esc(x.id)}">${x.img&&x.img[0]?`<span class="pg-th">${imgTag(x.img[0])}</span>`:''}<span class="pg-t"><b>${esc(x.t)}</b>${x.note?`<small>${esc(x.note.split('\n')[0])}</small>`:''}</span><span class="pg-ch">›</span></button>`).join('')}</div></div>`;}
function pgRedraw(){const v=document.querySelector('#view');if(!v)return;
  v.querySelectorAll('.pg-sec').forEach(s=>{const h=pgRowsHTML();if(h)s.outerHTML=h;else s.remove();});}
function pgOpen(id){const x=home.soon.find(z=>z.id===id);if(!x)return;const W=canWrite,ro=W?'':' readonly';
  const bg=sheetModal(`<h2>${esc(x.t)}</h2><p class="pg-sub">på gång</p><div id="pgPic"></div>
    <label class="pg-l" for="pgIng">Vi brukar ta</label><textarea id="pgIng" rows="3" maxlength="3000" placeholder="En sak per rad"${ro}>${esc(x.ing||'')}</textarea>
    <label class="pg-l" for="pgNote">Anteckningar</label><textarea id="pgNote" rows="6" maxlength="4000" placeholder="Receptidéer, vad ni vill ändra, vad barnen tyckte …"${ro}>${esc(x.note||'')}</textarea>
    <label class="pg-l" for="pgLink">Länk och inspiration</label><input id="pgLink" type="url" inputmode="url" placeholder="Klistra in en länk" autocomplete="off" value="${esc(x.link||'')}"${ro}>
    ${okLink(x.link)?`<a class="pg-go" href="${esc(okLink(x.link))}" target="_blank" rel="noopener">Öppna länken ↗</a>`:''}
    ${W?`<div class="pg-acts"><button type="button" class="btn primary" data-pg="plan">Planera in</button><button type="button" class="btn" data-pg="rec">Gör till recept</button></div><button type="button" class="pg-del" data-pg="del">Ta bort idén</button>`:''}`,x.t,true);
  bg.classList.add('pg-bg');
  const q=s=>bg.querySelector(s);let tm=0,dirty=false;
  const save=()=>{clearTimeout(tm);if(!W||!dirty||!home.soon.includes(x))return;dirty=false;
    const ing=q('#pgIng').value.trim(),lk=q('#pgLink').value.trim();if(ing)x.ing=ing;else delete x.ing;x.note=q('#pgNote').value.trim();
    if(!lk||okLink(lk))x.link=okLink(lk);saveHome('soon');pgRedraw();};
  bg.addEventListener('input',e=>{if(!e.target.matches('#pgIng,#pgNote,#pgLink'))return;dirty=true;clearTimeout(tm);tm=setTimeout(save,600);});
  bg.addEventListener('change',save);
  const rm=bg.remove.bind(bg);bg.remove=()=>{save();rm();};
  const pic=()=>{const p=q('#pgPic'),i=x.img&&x.img[0];
    p.innerHTML=i?`<div class="pg-pic">${imgTag(i)}${W?'<span class="pg-pb"><button type="button" data-pg="photo">Byt bild</button><button type="button" data-pg="nophoto">Ta bort</button></span>':''}</div>`:W&&db?'<button type="button" class="pg-pic none" data-pg="photo">+ Lägg till bild</button>':'';};
  pic();
  let sure=false;
  bg.addEventListener('click',e=>{const b=e.target.closest('[data-pg]');if(!b||!W)return;const a=b.dataset.pg;
    if(a==='photo'){const inp=document.createElement('input');inp.type='file';inp.accept='image/*';
      inp.onchange=async()=>{const f=inp.files&&inp.files[0];if(!f)return;try{toast('Sparar bilden…');const nid=await storeImg(f,famOf(x.t).key);for(const o of x.img||[])db&&db.doc('bilder/'+o).delete().catch(()=>{});x.img=[nid];saveHome('soon');pic();pgRedraw();toast('Bilden är sparad');}catch(err){toast(err&&err.message==='för stor'?'Bilden är för stor':errMsg(err));}};
      inp.click();}
    else if(a==='nophoto'){for(const o of x.img||[])db&&db.doc('bilder/'+o).delete().catch(()=>{});delete x.img;saveHome('soon');pic();pgRedraw();}
    else if(a==='plan'){bg.remove();document.querySelectorAll('.kg-bg').forEach(z=>z.remove());planDish(x.t,x.c||'');}
    else if(a==='rec'){bg.remove();document.querySelectorAll('.kg-bg,.sheetbg').forEach(z=>z.remove());
      openRecipeForm({kind:'rec',title:x.t,src:{t:x.t,k:famOf(x.t).key,tags:[],ing:x.ing||'',steps:x.steps||'',port:x.port||'4',link:x.link||'',note:(x.note||'').slice(0,1500),img:[...(x.img||[])],rv:x.c||'',own:true,meal:'middag'},after:()=>{home.soon=home.soon.filter(z=>z.id!==x.id);saveHome('soon',true);try{rkVer++;}catch(e){}render();}});}
    else if(a==='del'){if(!sure){sure=true;b.textContent='Är du säker? Anteckningar och bild tas bort';b.classList.add('sure');return;}
      for(const o of x.img||[])db&&db.doc('bilder/'+o).delete().catch(()=>{});dirty=false;home.soon=home.soon.filter(z=>z!==x);saveHome('soon',true);bg.remove();toast('Idén är borttagen');keepScroll(()=>render0());}});}
// En gemensam lyssnare för alla vägar in: Kokboken, Att prova, korgen och matsedeln
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-pgopen]');if(!b)return;e.preventDefault();e.stopPropagation();pgOpen(b.dataset.pgopen);},true);
