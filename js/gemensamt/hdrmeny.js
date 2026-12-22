/* Rubrikmeny: ⋯ uppe till höger som ersätter kugghjulet i de vyer som anropar hdrMenu().
   Menyn nollställs varje gång en vy ritas (render0), så vyer utan egen meny får bara Inställningar.
   När det är dags för säkerhetskopia syns en prick på ⋯ och valet ligger överst i menyn.
   Inställningar ligger alltid sist och öppnar samma blad som kugghjulet. */
let hdrItems=null;
function hdrMenuClose(){const m=document.getElementById('hdrMenu');if(m)m.remove();const b=document.getElementById('hdrMore');if(b)b.setAttribute('aria-expanded','false');}
function hdrMenuClear(){hdrItems=null;document.body.classList.remove('hm','hm-none');hdrMenuClose();}
// items: [{t:'Text',fn:()=>{},danger:1}, '-' (avdelare)]. Falska värden hoppas över.
// Utan egna val (bara Inställningar) döljs ⋯ helt (body.hm-none); Inställningar och säkerhetskopian nås via +.
function hdrMenu(items){hdrItems=(items||[]).filter(Boolean);document.body.classList.add('hm');document.body.classList.toggle('hm-none',!hdrItems.some(x=>x!=='-'));hdrMenuClose();updateBkDot();}
function hdrMenuOpen(){hdrMenuClose();const b=document.getElementById('hdrMore');if(!b||!hdrItems)return;
  const due=canWrite&&bkDue();const all=[due?{t:'Säkerhetskopiera nu',fn:()=>exportBackup(),due:1}:null,...hdrItems].filter(Boolean);if(all.length&&all[all.length-1]!=='-')all.push('-');all.push({t:'Inställningar',fn:()=>openTheme()});
  const m=document.createElement('div');m.id='hdrMenu';m.className='hdr-menu';m.setAttribute('role','menu');
  m.innerHTML=all.map((x,i)=>x==='-'?'<hr>':`<button type="button" role="menuitem" data-hi="${i}"${x.danger?' class="dg"':x.due?' class="due"':''}>${esc(x.t)}</button>`).join('');
  const r=b.getBoundingClientRect();m.style.top=(r.bottom+6)+'px';m.style.maxHeight=Math.max(120,window.innerHeight-r.bottom-18)+'px';
  document.body.appendChild(m);b.setAttribute('aria-expanded','true');
  m.onclick=e=>{const k=e.target.closest('[data-hi]');if(!k)return;const x=all[+k.dataset.hi];hdrMenuClose();if(x&&x.fn)x.fn();};}
{const b=document.getElementById('hdrMore');if(b)b.onclick=e=>{e.stopPropagation();if(document.getElementById('hdrMenu'))hdrMenuClose();else hdrMenuOpen();};}
document.addEventListener('click',e=>{if(!e.target.closest('#hdrMenu,#hdrMore'))hdrMenuClose();});
window.addEventListener('scroll',hdrMenuClose,{passive:true});
