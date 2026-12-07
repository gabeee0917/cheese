
/* Sideways-scrolling areas (fretboards, maps, chip rows): fade the edge that has more, and on phones say "swipe" until the first swipe. */
(()=>{'use strict';const D=document,KEY='guitarlab-swipe-learned';
const SEL='.atlas-board-scroll,.fx-neck-scroll,.neckShell,.hmCanvas,.hzRow,.boardScroll,.prChipGroup';
const PIN_SEL='.atlas-board-scroll,.fx-neck-scroll,.neckShell,.boardScroll';
const HINT_SEL='.atlas-board-scroll,.fx-neck-scroll,.neckShell,.hmCanvas,.boardScroll';
let learned=false;try{learned=localStorage.getItem(KEY)==='1'}catch(e){}
const label=el=>el.matches('.hmCanvas')?'Swipe to see the whole map':el.matches('.hzRow')?'Swipe to see the whole melody':'Swipe to see more frets';
function update(el){const over=el.scrollWidth>el.clientWidth+8;el.classList.toggle('gl-sx',over);
 el.classList.toggle('gl-more-l',over&&el.scrollLeft>4);el.classList.toggle('gl-more-r',over&&el.scrollLeft+el.clientWidth<el.scrollWidth-4);
 const h=el._glHint;if(h)h.classList.toggle('on',over&&!learned)}
function learn(){if(learned)return;learned=true;try{localStorage.setItem(KEY,'1')}catch(e){}D.querySelectorAll('.gl-swipe').forEach(h=>h.classList.remove('on'))}
const ro=new ResizeObserver(es=>es.forEach(e=>update(e.target)));
function pinBg(el){const lab=el.querySelector('.atlas-string-name,.fx-string,.neckString,table.fb tr>th:first-child');const clear=c=>!c||c==='transparent'||/rgba\([^)]*,\s*0\)$/.test(c);let own=null,n=lab?lab.parentElement:el;
 while(n&&n!==D.documentElement){const c=getComputedStyle(n).backgroundColor;if(!clear(c)){own=c;break}n=n.parentElement}
 if(own&&!/rgba/.test(own))el.style.setProperty('--gl-pin-bg',own);else el.style.removeProperty('--gl-pin-bg')}
new MutationObserver(()=>requestAnimationFrame(()=>D.querySelectorAll('.gl-pinned').forEach(pinBg))).observe(D.documentElement,{attributes:true,attributeFilter:['data-theme']});
function wire(el){if(el._glSx)return;el._glSx=1;if(el.matches(PIN_SEL)){el.classList.add('gl-pinned');pinBg(el)}
 if(el.matches(HINT_SEL)&&!learned){const h=D.createElement('div');h.className='gl-swipe';h.setAttribute('aria-hidden','true');h.innerHTML=label(el)+' <svg viewBox="0 0 20 20"><path d="M4 10h12m-5-5 5 5-5 5"/></svg>';el.after(h);el._glHint=h}
 let t;el.addEventListener('scroll',()=>{if(el.scrollLeft>20&&el._glHint)learn();cancelAnimationFrame(t);t=requestAnimationFrame(()=>update(el))},{passive:true});
 ro.observe(el);if(el.firstElementChild)ro.observe(el.firstElementChild);update(el)}
function scan(){D.querySelectorAll(SEL).forEach(wire)}
let q=0;new MutationObserver(()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;scan();D.querySelectorAll('.gl-sx,'+SEL).forEach(el=>el._glSx&&update(el))})}).observe(D.body,{childList:true,subtree:true});
scan();
})();
