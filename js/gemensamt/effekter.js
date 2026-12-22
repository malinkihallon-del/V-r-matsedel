/* Tryckeffekter, popup-scroll och tangentbord */
(function(){const SEL='button,a[href],[data-go],[data-pdish],[role=button],.chip,summary,label.chk,select';
document.addEventListener('click',e=>{const el=e.target&&e.target.closest&&e.target.closest(SEL);if(!el||el.disabled||el.closest('.hl-pi,.gf-i2,.hl-pc,.gf-pc .hl-dz,.tb-plus'))return;
  const r=el.getBoundingClientRect();if(!r.width||!r.height||r.width>window.innerWidth*1.2)return;
  const cs=getComputedStyle(el);const fx=document.createElement('div');fx.className='tapfx';
  fx.style.left=r.left+'px';fx.style.top=r.top+'px';fx.style.width=r.width+'px';fx.style.height=r.height+'px';fx.style.borderRadius=cs.borderRadius||'12px';
  document.body.appendChild(fx);setTimeout(()=>fx.remove(),500);
},true);})();
(function(){const open=()=>document.querySelector('.sheetbg:not(.sheetbg-g),.hl-serve');
  const sync=()=>document.documentElement.classList.toggle('poplock',!!open());new MutationObserver(sync).observe(document.body,{childList:true});
  let y0=0,x0=0;document.addEventListener('touchstart',e=>{y0=e.touches[0].clientY;x0=e.touches[0].clientX;},{passive:true});
  document.addEventListener('touchmove',e=>{if(!open()||!e.cancelable)return;const ae=document.activeElement;if(ae&&(/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)||ae.isContentEditable))return;const dy=e.touches[0].clientY-y0,dx=e.touches[0].clientX-x0;if(Math.abs(dx)>Math.abs(dy))return;
    let el=e.target;while(el&&el!==document.body){if(el.nodeType===1){const cs=getComputedStyle(el);if(/(auto|scroll)/.test(cs.overflowY)&&el.scrollHeight>el.clientHeight+1){
      if((dy>0&&el.scrollTop<=0)||(dy<0&&el.scrollTop+el.clientHeight>=el.scrollHeight-1)){e.preventDefault();}return;}
      if(/(auto|scroll)/.test(cs.overflowX)&&el.scrollWidth>el.clientWidth+1&&Math.abs(e.touches[0].clientX)>=0){}}el=el.parentNode;}
    e.preventDefault();},{passive:false});
  document.addEventListener('wheel',e=>{if(!open())return;let el=e.target;while(el&&el!==document.body){if(el.nodeType===1&&/(auto|scroll)/.test(getComputedStyle(el).overflowY)&&el.scrollHeight>el.clientHeight+1)return;el=el.parentNode;}e.preventDefault();},{passive:false});})();
(function(){const vv=window.visualViewport;if(!vv)return;const st=document.documentElement.style;
  const upd=()=>{const kb=Math.max(0,window.innerHeight-vv.height-vv.offsetTop);st.setProperty('--vvh',vv.height+'px');st.setProperty('--kb',kb+'px');document.documentElement.classList.toggle('kbup',kb>80);};
  vv.addEventListener('resize',upd);vv.addEventListener('scroll',upd);upd();
  document.addEventListener('focusin',e=>{const el=e.target;if(!el.closest||!el.closest('.sheet')||!/^(INPUT|TEXTAREA)$/.test(el.tagName))return;setTimeout(()=>{try{el.scrollIntoView({block:'nearest'});}catch(x){}},320);});
  const syncGo=f=>{const i=f.querySelector('input:not([type=time]),textarea');const b=f.querySelector('button[type=submit],.btn');if(i&&b)b.classList.toggle('go',!!i.value.trim());};
  document.addEventListener('input',e=>{const f=e.target.closest&&e.target.closest('form.hl-sform');if(f)syncGo(f);});
  document.addEventListener('submit',e=>{const f=e.target.closest&&e.target.closest('form.hl-sform');if(f)setTimeout(()=>{const g=document.contains(f)?f:null;if(g)syncGo(g);document.querySelectorAll('form.hl-sform').forEach(syncGo);},0);},true);})();

