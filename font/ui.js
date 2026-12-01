/* Guitar Lab — the last letters the browser draws itself.
   1. Hover hints: native title tooltips use the system font, so titles become data-gl-title and show in a Helvetica tooltip.
   2. Drop-down lists: native pickers use the system font, so every <select> opens a Helvetica list instead.
   The <select> elements stay real: their value, change events and keyboard use work exactly as before. */
(function(){
'use strict';
const SVGNS='http://www.w3.org/2000/svg';
/* ---------- 1. hover hints ---------- */
const TD=Object.getOwnPropertyDescriptor(HTMLElement.prototype,'title');
function setAria(el,t){if(!el.hasAttribute('aria-label')||el.getAttribute('data-gl-aria')){const txt=(el.textContent||'').trim();if(el.getAttribute('data-gl-aria')||txt.length<=2){if(t){el.setAttribute('aria-label',t);el.setAttribute('data-gl-aria','1')}}}}
function take(el){if(el.nodeType!==1)return;
  if(el.hasAttribute('title')&&el.localName!=='title'){const t=el.getAttribute('title');el.removeAttribute('title');if(t){el.setAttribute('data-gl-title',t);setAria(el,t)}else el.removeAttribute('data-gl-title')}
  if(el.namespaceURI===SVGNS&&el.localName==='title'&&el.parentNode&&el.parentNode.nodeType===1){const p=el.parentNode,t=el.textContent.trim();el.remove();if(t){p.setAttribute('data-gl-title',t);if(!p.hasAttribute('aria-label'))p.setAttribute('aria-label',t)}}}
function sweep(root){if(!root||root.nodeType!==1)return;take(root);root.querySelectorAll('[title],svg title').forEach(take)}
try{if(TD&&TD.get)Object.defineProperty(HTMLElement.prototype,'title',{configurable:true,enumerable:TD.enumerable,get(){const v=this.getAttribute('data-gl-title');return v!=null?v:TD.get.call(this)},set(v){v=v==null?'':String(v);if(v){this.setAttribute('data-gl-title',v);setAria(this,v)}else{this.removeAttribute('data-gl-title');if(this.getAttribute('data-gl-aria')){this.removeAttribute('aria-label');this.removeAttribute('data-gl-aria')}}if(this.hasAttribute('title'))this.removeAttribute('title');if(tipEl&&tipEl._for===this)tipText(v)}})}catch(e){}
let tipEl=null,tipTimer=0,tipFor=null,lastXY=[0,0];
function tipText(v){if(!tipEl)return;if(!v){hideTip();return}tipEl.textContent=v}
function hideTip(){clearTimeout(tipTimer);tipTimer=0;tipFor=null;if(tipEl){tipEl.classList.remove('on');tipEl._for=null}}
function showTip(el){const t=el.getAttribute('data-gl-title');if(!t||!el.isConnected)return;
  if(!tipEl){tipEl=document.createElement('div');tipEl.id='glTip';tipEl.setAttribute('role','tooltip')}
  const host=hostFor(el);if(tipEl.parentNode!==host)host.append(tipEl);
  tipEl.textContent=t;tipEl._for=el;tipEl.style.left='0px';tipEl.style.top='0px';tipEl.classList.add('on');
  const r=el.getBoundingClientRect(),w=tipEl.offsetWidth,h=tipEl.offsetHeight,W=innerWidth,H=innerHeight;
  let x=r.width>0?r.left+r.width/2-w/2:lastXY[0]-w/2,y=r.height>0?r.bottom+8:lastXY[1]+18;
  if(y+h>H-6)y=(r.height>0?r.top:lastXY[1])-h-8;x=Math.max(6,Math.min(W-w-6,x));y=Math.max(6,y);place(tipEl,x,y)}
function place(node,x,y){node.style.left=x+'px';node.style.top=y+'px';const b=node.getBoundingClientRect();const dx=b.left-x,dy=b.top-y;if(Math.abs(dx)>.5||Math.abs(dy)>.5){node.style.left=(x-dx)+'px';node.style.top=(y-dy)+'px'}}
function hostFor(el){const d=el.closest&&el.closest('dialog[open]');if(d)return d;const f=document.fullscreenElement;if(f&&f.contains(el))return f;return document.body}
document.addEventListener('pointerover',e=>{if(e.pointerType==='touch')return;lastXY=[e.clientX,e.clientY];const el=e.target.closest&&e.target.closest('[data-gl-title]');if(el===tipFor)return;hideTip();if(!el||pick)return;tipFor=el;tipTimer=setTimeout(()=>{if(tipFor===el)showTip(el)},480)},true);
document.addEventListener('pointerout',e=>{if(!tipFor)return;const to=e.relatedTarget;if(to&&tipFor.contains(to))return;hideTip()},true);
['pointerdown','keydown','wheel'].forEach(t=>document.addEventListener(t,hideTip,true));addEventListener('scroll',hideTip,true);addEventListener('blur',hideTip);
/* ---------- 2. drop-down lists ---------- */
let pick=null;
function usable(s){return s&&s.localName==='select'&&!s.multiple&&!(s.size>1)&&!s.disabled&&!s.matches('[data-gl-native]')}
function labelOf(s){const l=s.getAttribute('aria-label')||s.getAttribute('data-gl-title');if(l)return l;const lab=s.closest('label');if(lab){const c=lab.cloneNode(true);c.querySelectorAll('select,option,input,button').forEach(x=>x.remove());const t=c.textContent.trim();if(t)return t}if(s.id){const f=document.querySelector(`label[for="${CSS.escape(s.id)}"]`);if(f)return f.textContent.trim()}return ''}
function closePick(refocus){if(!pick)return;const p=pick;pick=null;p.el.remove();if(p.ov)p.ov.remove();removeEventListener('resize',onWin);removeEventListener('scroll',onScroll,true);if(refocus!==false)try{p.s.focus({preventScroll:true})}catch(e){}}
function onWin(){closePick(false)}
function onScroll(e){if(!pick||pick.el.contains(e.target)||performance.now()-pick.at<350)return;const t=e.target;if(t===document||t===document.documentElement||t===document.body||t.contains&&t.contains(pick.s))closePick(false)}
function reveal(r,mid){if(!pick||!r)return;const R=pick.el,top=r.offsetTop,h=r.offsetHeight;if(mid)R.scrollTop=Math.max(0,top-(R.clientHeight-h)/2);else if(top<R.scrollTop+4)R.scrollTop=top-4;else if(top+h>R.scrollTop+R.clientHeight-4)R.scrollTop=top+h-R.clientHeight+4}
function choose(s,i){if(i<0||!s.options[i]||s.options[i].disabled)return;const changed=s.selectedIndex!==i;s.selectedIndex=i;closePick();if(changed){s.dispatchEvent(new Event('input',{bubbles:true}));s.dispatchEvent(new Event('change',{bubbles:true}))}}
function openPick(s){if(pick&&pick.s===s){if(performance.now()-pick.at>400)closePick();return}closePick(false);hideTip();if(!usable(s)||!s.isConnected||!s.options.length)return;
  const root=document.createElement('div');root.id='glPick';root.setAttribute('role','listbox');root.tabIndex=-1;
  const phone=innerWidth<600||matchMedia('(pointer:coarse)').matches&&innerWidth<820;if(phone)root.classList.add('sheet');
  const head=labelOf(s);if(phone&&head){const h=document.createElement('div');h.className='glPickHead';h.textContent=head;root.append(h)}
  const list=document.createElement('div');list.className='glPickList';root.append(list);
  const rows=[];let grp=null;
  [...s.options].forEach((o,i)=>{if(o.hidden||o.style.display==='none')return;const g=o.parentNode&&o.parentNode.localName==='optgroup'?o.parentNode:null;
    if(g!==grp){grp=g;if(g){const gh=document.createElement('div');gh.className='glPickGrp';gh.textContent=g.label;list.append(gh)}}
    const r=document.createElement('div');r.className='glPickRow'+(g?' in':'')+(i===s.selectedIndex?' cur':'')+(o.disabled||g&&g.disabled?' off':'');r.setAttribute('role','option');r.setAttribute('aria-selected',i===s.selectedIndex?'true':'false');r.dataset.i=i;
    r.textContent=o.label||o.textContent;list.append(r);rows.push(r)});
  if(!rows.length)return;
  root.addEventListener('pointerdown',e=>{e.stopPropagation()});root.addEventListener('mousedown',e=>{e.preventDefault();e.stopPropagation()});
  root.addEventListener('click',e=>{e.stopPropagation();const r=e.target.closest('.glPickRow');if(r&&!r.classList.contains('off'))choose(s,+r.dataset.i)});
  root.addEventListener('pointermove',e=>{const r=e.target.closest('.glPickRow');if(r&&!r.classList.contains('off'))hl(r)});
  const host=hostFor(s);let ov=null;if(phone){ov=document.createElement('div');ov.id='glPickOv';['pointerdown','mousedown','touchstart'].forEach(t=>ov.addEventListener(t,e=>{e.stopPropagation();if(e.cancelable&&t!=='touchstart')e.preventDefault()},{passive:false}));ov.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();closePick()});host.append(ov)}host.append(root);
  pick={s,el:root,ov,rows,hi:-1,typed:'',tt:0,at:performance.now()};
  const cur=rows.find(r=>r.classList.contains('cur'))||rows.find(r=>!r.classList.contains('off'));hl(cur,true);
  if(!phone){const r=s.getBoundingClientRect(),W=innerWidth,H=innerHeight;root.style.minWidth=Math.max(r.width,140)+'px';root.style.maxWidth=Math.min(W-16,Math.max(r.width,420))+'px';
    const h=Math.min(root.scrollHeight,360),below=H-r.bottom-10,above=r.top-10;let y=below>=Math.min(h,200)||below>=above?r.bottom+4:r.top-4-Math.min(h,above);
    root.style.maxHeight=Math.max(120,(y>r.top?below:above))+'px';let x=Math.min(r.left,W-root.offsetWidth-8);place(root,Math.max(8,x),Math.max(8,y))}
  if(cur)reveal(cur,true);
  addEventListener('resize',onWin);addEventListener('scroll',onScroll,true)}
function hl(r,scroll){if(!pick||!r)return;pick.rows.forEach(x=>x.classList.toggle('hi',x===r));pick.hi=pick.rows.indexOf(r);if(scroll)reveal(r)}
function step(d){if(!pick)return;const R=pick.rows;let i=pick.hi;for(let k=0;k<R.length;k++){i=Math.max(0,Math.min(R.length-1,i+d));if(!R[i].classList.contains('off'))break;if(i===0||i===R.length-1)break}hl(R[i],true)}
// open on press (mouse, pen, touch) — the native list never appears
document.addEventListener('mousedown',e=>{const s=e.target.closest&&e.target.closest('select');if(!usable(s)||e.button!==0)return;e.preventDefault();try{s.focus({preventScroll:true})}catch(_){}setTimeout(()=>openPick(s),0)},true);
let touch=null;
document.addEventListener('touchstart',e=>{const s=e.target.closest&&e.target.closest('select');touch=usable(s)&&e.touches.length===1?{s,x:e.touches[0].clientX,y:e.touches[0].clientY}:null},{capture:true,passive:true});
document.addEventListener('touchmove',e=>{if(touch&&e.touches[0]&&Math.hypot(e.touches[0].clientX-touch.x,e.touches[0].clientY-touch.y)>10)touch=null},{capture:true,passive:true});
document.addEventListener('touchend',e=>{if(!touch)return;const s=touch.s;touch=null;if(e.cancelable)e.preventDefault();try{s.focus({preventScroll:true})}catch(_){}setTimeout(()=>openPick(s),0)},{capture:true,passive:false});
document.addEventListener('click',e=>{const s=e.target.closest&&e.target.closest('select');if(usable(s)&&e.detail>0)e.preventDefault()},true);
document.addEventListener('pointerdown',e=>{if(pick&&!pick.el.contains(e.target)&&e.target!==pick.ov&&!(e.target.closest&&e.target.closest('select')===pick.s))closePick(false)},true);
document.addEventListener('keydown',e=>{
  if(pick){const k=e.key;
    if(k==='Escape'||k==='Tab'){e.preventDefault();e.stopPropagation();closePick();return}
    if(k==='ArrowDown'||k==='ArrowUp'){e.preventDefault();e.stopPropagation();step(k==='ArrowDown'?1:-1);return}
    if(k==='PageDown'||k==='PageUp'){e.preventDefault();e.stopPropagation();step(k==='PageDown'?8:-8);return}
    if(k==='Home'||k==='End'){e.preventDefault();e.stopPropagation();step(k==='Home'?-1e4:1e4);return}
    if(k==='Enter'||k===' '&&!pick.typed){e.preventDefault();e.stopPropagation();const r=pick.rows[pick.hi];if(r)choose(pick.s,+r.dataset.i);return}
    if(k.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();e.stopPropagation();clearTimeout(pick.tt);pick.typed+=k.toLowerCase();pick.tt=setTimeout(()=>{if(pick)pick.typed=''},700);const r=pick.rows.find(x=>!x.classList.contains('off')&&x.textContent.trim().toLowerCase().startsWith(pick.typed));if(r)hl(r,true)}
    return}
  const s=document.activeElement;if(!usable(s)||e.target!==s)return;
  if(e.key===' '||e.key==='Enter'||e.key==='F4'||e.altKey&&(e.key==='ArrowDown'||e.key==='ArrowUp')){e.preventDefault();openPick(s);return}
  // plain arrows: step the value in place (no native menu), like Windows does
  if((e.key==='ArrowDown'||e.key==='ArrowUp')&&!e.ctrlKey&&!e.metaKey){e.preventDefault();const O=[...s.options];let i=s.selectedIndex,d=e.key==='ArrowDown'?1:-1;for(let j=i+d;j>=0&&j<O.length;j+=d){if(!O[j].disabled&&!O[j].hidden&&!(O[j].parentNode.disabled)){s.selectedIndex=j;s.dispatchEvent(new Event('input',{bubbles:true}));s.dispatchEvent(new Event('change',{bubbles:true}));break}}}
},true);
/* ---------- start ---------- */
function init(){sweep(document.body);new MutationObserver(ms=>{for(const m of ms){if(m.type==='attributes'){if(m.attributeName==='title')take(m.target)}else{m.addedNodes.forEach(n=>{if(n.nodeType===1)sweep(n);else if(n.nodeType===3&&n.parentNode&&n.parentNode.localName==='title'&&n.parentNode.namespaceURI===SVGNS)take(n.parentNode)})}}}).observe(document.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['title']})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
window.GL_UI={openPick,closePick,get open(){return pick&&pick.s}};
})();
