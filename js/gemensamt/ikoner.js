/* Linjeikoner: byter emojis i gränssnittet mot enfärgade SVG-ikoner i samma stil som bottenmenyn.
   Lagrad data (t.ex. listornas ikonval) ändras inte, bara det som visas. */
const IKON={
'❤':'M12 20.5S3.5 15.4 3.5 9.2A4.6 4.6 0 0 1 12 6.6a4.6 4.6 0 0 1 8.5 2.6c0 6.2-8.5 11.3-8.5 11.3Z',
'👍':'M7 11v9H4v-9h3Zm0 0 4-7.5a2 2 0 0 1 2.7 2.2L13 9.5h5.5a2 2 0 0 1 2 2.4l-1.3 6.5a2 2 0 0 1-2 1.6H7',
'👎':'M17 13V4h3v9h-3Zm0 0-4 7.500a2 2 0 0 1-2.7-2.2l.7-3.8H5.5a2 2 0 0 1-2-2.4l1.300-6.5a2 2 0 0 1 2-1.6H17',
'😋':'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM8.5 9.5h.01M15.5 9.5h.01M7.500 13.500c1 2 2.6 3 4.500 3s3.500-1 4.500-3M13.500 16v1.200a1.600 1.600 0 0 0 3.200 0v-2',
'🙂':'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM8.5 9.5h.01M15.5 9.5h.01M8 14c1 1.500 2.400 2.200 4 2.200s3-.7 4-2.200',
'😕':'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18ZM8.5 9.5h.01M15.5 9.5h.01M8.500 16c1-.8 2.200-1.200 3.500-1.200s2.500.4 3.500 1.200',
 '✨':'M11 3l1.8 5.2L18 10l-5.2 1.8L11 17l-1.8-5.2L4 10l5.2-1.8z M18 15v6M15 18h6',
 '📷':'M4 8h3l2-3h6l2 3h3v11H4z M12 10a3.5 3.5 0 1 0 0 7 3.5 3.5 0 1 0 0-7z',
 '📝':'M5 3h14v18H5z M8.5 8h7M8.5 12h7M8.5 16h4',
 '🗒':'M5 3h14v18H5z M8.5 8h7M8.5 12h7M8.5 16h4',
 '📋':'M9 4H6v17h12V4h-3 M9 3h6v3H9z M9 11h6M9 15h6',
 '🔔':'M6 17v-6a6 6 0 0 1 12 0v6l2 1.5H4z M10 21h4',
 '👕':'M8 4L3 7l2 4 2-1v10h10V10l2 1 2-4-5-3a4 3 0 0 1-8 0z',
 '📚':'M4 4h4v16H4z M8 6h4v14H8z M14 6l4-1 3 14-4 1z',
 '📖':'M12 6c-2-2-5-2-9-1v14c4-1 7-1 9 1 2-2 5-2 9-1V5c-4-1-7-1-9 1z M12 6v14',
 '📅':'M4 5h16v16H4z M4 10h16M8 3v4M16 3v4',
 '🎒':'M6 9a6 6 0 0 1 12 0v11H6z M9 4h6M9 14h6v6H9z',
 '🔖':'M6 3h12v18l-6-4-6 4z',
 '🔗':'M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1 M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1',
 '💭':'M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1.1 5.8L12 16.9 6.7 19.6l1.1-5.8L3.5 9.7l5.9-.8z',
 '💡':'M9 18h6 M10 21h4 M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z',
 '🔍':'M10 4a6 6 0 1 0 0 12 6 6 0 1 0 0-12z M15 15l5 5',
 '🔎':'M10 4a6 6 0 1 0 0 12 6 6 0 1 0 0-12z M15 15l5 5',
 '🏠':'M3 11l9-7 9 7 M5 10v10h14V10 M10 20v-6h4v6',
 '⚙':'M12 9a3 3 0 1 0 0 6 3 3 0 1 0 0-6z M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1',
 '🧹':'M19 3l-7 8 M9 10l5 4-3 7-8-5z M7 15l-2 2',
 '🛒':'M3 4h2l2.5 11h10L20 7H6 M9 20h.01M17 20h.01',
 '🧳':'M5 8h14v12H5z M9 8V4h6v4 M9 12v4M15 12v4',
 '🎁':'M4 9h16v4H4z M5 13v8h14v-8 M12 9v12 M12 9C8 9 6 3 12 6c6-3 4 3 0 3',
 '🎄':'M12 3l5 6h-3l4 5h-3l4 4H5l4-4H6l4-5H7z M12 18v3',
 '🎉':'M4 21l5-14 8 8z M14 6l1-3M18 9l3-2M19 14h2',
 '🚗':'M4 17v-5l2-5h12l2 5v5z M4 12h16 M7 17v2M17 17v2',
 '🛠':'M15 4a5 5 0 0 0-5 7l-7 7 3 3 7-7a5 5 0 0 0 7-6l-3 3-3-3z',
 '🌱':'M12 21v-9 M12 12C12 8 9 6 4 6c0 4 3 6 8 6z M12 14c0-4 3-6 8-6 0 4-3 6-8 6z',
 '🩺':'M9 4h6v5h5v6h-5v5H9v-5H4V9h5z',
 '💳':'M3 6h18v12H3z M3 10h18 M7 15h4',
 '🐾':'M12 12c3 0 6 4 5 7s-3 1-5 1-4 2-5-1 2-7 5-7z M6 10h.01M10 6h.01M14 6h.01M18 10h.01',
 '🧸':'M12 6a7 7 0 1 0 0 14 7 7 0 1 0 0-14z M7 8a2.5 2.5 0 1 1 1-4M17 8a2.5 2.5 0 1 0-1-4 M9.5 12h.01M14.5 12h.01M10 16h4',
 '🍽':'M7 3v18 M4 3v5a3 3 0 0 0 6 0V3 M18 3c-2 1-3 4-3 8h3v10',
 '📞':'M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4c0 1-1 2-2 2A17 17 0 0 1 3 5c0-1 1-2 2-2z',
 '📦':'M3 7l9-4 9 4v10l-9 4-9-4z M3 7l9 4 9-4 M12 11v10',
 '🧺':'M3 10h18l-2 10H5z M8 10l3-6M16 10l-3-6M9 14v2M15 14v2',
 '🪴':'M7 14h10l-1.5 7h-7z M12 14V8 M12 9C9 9 7 7 7 4c3 0 5 2 5 5z M12 11c3 0 5-2 5-5-3 0-5 2-5 5z',
 '🛏':'M3 5v15M3 16h18v4 M3 12h18v4 M7 9h4v3H7z M21 16v-4a3 3 0 0 0-3-3h-7',
 '🧼':'M4 11h16v8H4z M8 6h.01M13 4h.01M16 7h.01',
 '✈':'M10 21l1-6-8-3 1-2 8 1 4-7a2 2 0 0 1 3 2l-4 7 1 8-2 1-3-6z',
 '⭐':'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z',
 '🌭':'M4.500 19.500c-1.500-1.500-1.500-3.500 0-5L15 4c1.500-1.500 3.500-1.500 5 0s1.500 3.500 0 5L9.500 19.500c-1.500 1.500-3.500 1.500-5 0z M9 9l6 6',
 '🥩':'M5 12c0-4 3-7 8-7 4 0 6 2 6 5 0 5-4 9-9 9-3 0-5-3-5-7z M13 10a2 2 0 1 0 0 4 2 2 0 1 0 0-4z',
 '🍗':'M15.500 3.500a5 5 0 0 1 4 7.500 5 5 0 0 1-6.500 1.500L7 18.500 M7 18.500l-2-.5-.5 2 2 .5 M7 18.500l.5 2',
 '🐟':'M3 12c3-5 9-6 13-3l5-3v12l-5-3c-4 3-10 2-13-3z M7.500 11h.01',
 '🍕':'M4 7c5-3.500 11-3.500 16 0L12 21z M9 10h.01 M14 10.500h.01 M12 15h.01',
 '🍟':'M6 10h12l-1.500 11h-9z M8 10V4 M11 10V3 M14 10V4 M17 10V5',
 '🥛':'M8 3h8l1 5v13H7V8z M7 8h10 M7 13h10',
 '🥦':'M12 21v-6 M8 15h8 M7 15a3.500 3.500 0 0 1-1-6.500 3.500 3.500 0 0 1 6-2.500 3.500 3.500 0 0 1 6 2.500 3.500 3.500 0 0 1-1 6.500',
 '🍞':'M6 10v10h12V10 M4 10a4 4 0 0 1 3-6.500h10A4 4 0 0 1 20 10',
 '🍱':'M3 6h18v13H3z M3 11h18 M12 11v8',
 '🧀':'M3 18V9l18-4v7 M3 18h18v-6 M8 13h.01 M14 14h.01',
 '🍚':'M3 12h18a9 9 0 0 1-18 0z M8 12a4 4 0 0 1 8 0',
 '🍲':'M4 11h16v3a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6z M2 11h20 M9 7c0-1 1-1 1-2 M14 7c0-1 1-1 1-2',
 '✅':'M4 4h16v16H4z M8 12l3 3 5-6'};
const IKON_RX=new RegExp('('+Object.keys(IKON).join('|')+')️?','gu');
function ikonSvg(e){return `<svg class="ikon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${IKON[e]}"/></svg>`;}
function ikonText(n){const t=n.nodeValue;IKON_RX.lastIndex=0;if(!IKON_RX.test(t))return;const p=n.parentNode;
  if(!p||p.closest('textarea,script,style,svg,[contenteditable]'))return;
  // i <option> går det inte att rita, där tas tecknet bara bort
  if(p.nodeName==='OPTION'){n.nodeValue=t.replace(IKON_RX,'').trim();return;}
  const f=document.createDocumentFragment();t.split(IKON_RX).forEach((s,i)=>{if(i%2){const w=document.createElement('span');w.innerHTML=ikonSvg(s);f.appendChild(w.firstChild);}else if(s)f.appendChild(document.createTextNode(s));});
  p.replaceChild(f,n);}
function ikonByt(el){if(el.nodeType===3){ikonText(el);return;}if(el.nodeType!==1)return;
  for(const x of [el,...el.querySelectorAll('[placeholder]')])if(x.placeholder){IKON_RX.lastIndex=0;if(IKON_RX.test(x.placeholder))x.placeholder=x.placeholder.replace(IKON_RX,'').trim();}
  const w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT),L=[];while(w.nextNode())L.push(w.currentNode);L.forEach(ikonText);}
new MutationObserver(ms=>{for(const m of ms){if(m.type==='childList')m.addedNodes.forEach(n=>{if(n.isConnected)ikonByt(n);});else if(m.type==='attributes')ikonByt(m.target);else if(m.target.isConnected)ikonText(m.target);}})
  .observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:['placeholder']});
ikonByt(document.body);
