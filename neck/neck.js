/* Real neck (13 Dec 2026, Maddie): the Fretboard Explorer drawn as a real guitar neck — ebony board, nickel frets, a bone nut,
   pearl inlays, real string gauges, a 3D tilt, glowing note beads and the string ringing from where you fret it.
   It is a look on the same buttons, so tapping, keyboard, labels, the scale overlay and every analysis work exactly as before.
   The choice is a setting (guitarlab-neck-look-v1); the Explorer's own saved notes and discoveries are never touched. */
(()=>{'use strict';const W=window,D=document,KEY='guitarlab-neck-look-v1';
let o={look:'real',flip:false,names:false};
try{const x=JSON.parse(localStorage.getItem(KEY)||'null');if(x&&typeof x==='object'){if(x.look==='diagram'||x.look==='real')o.look=x.look;o.flip=!!x.flip;o.names=!!x.names}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}};
const real=()=>o.look==='real';
function cls(){return real()?'nk-real'+(o.flip?' nk-flip':'')+(o.names?' nk-names':''):''}
function bar(){return `<div class="nk-bar"><div class="nk-seg" role="group" aria-label="How the neck looks"><button type="button" data-nk="look:real" aria-pressed="${real()}">Real neck</button><button type="button" data-nk="look:diagram" aria-pressed="${!real()}">Diagram</button></div>`+
 (real()?`<div class="nk-seg" role="group" aria-label="Which string is on top"><button type="button" data-nk="flip:0" aria-pressed="${!o.flip}" title="High e string on top, as in tab">Like tab</button><button type="button" data-nk="flip:1" aria-pressed="${o.flip}" title="Low E string on top, as you see the neck when you look down at your guitar">As you look down at it</button></div><label class="nk-check"><input type="checkbox" id="nkNames" ${o.names?'checked':''}> Show every note name</label>`:'')+`</div>`}
function redraw(){W.GuitarLabFretExplorer?.render?.()}
/* the string rings from where it is fretted to the bridge */
const timers=new Map();
function ring(s,f,delay=0){if(!real())return;const go=()=>{const cells=[];for(let k=Math.max(1,f+1);k<=24;k++){const c=D.querySelector(`.nk-real [data-fx-point="${s}:${k}"]`);if(c)cells.push(c)}
  const hit=D.querySelector(`.nk-real [data-fx-point="${s}:${f}"]`);[...cells,hit].forEach(c=>{if(!c)return;c.classList.remove('nkx-ring','nkx-hit');void c.offsetWidth});cells.forEach(c=>c.classList.add('nkx-ring'));hit?.classList.add('nkx-hit');
  clearTimeout(timers.get(s));timers.set(s,setTimeout(()=>D.querySelectorAll(`.nk-real [data-fx-point^="${s}:"]`).forEach(c=>c.classList.remove('nkx-ring','nkx-hit')),1800))};
 delay?setTimeout(go,delay):go()}
const selectedPoints=()=>[...D.querySelectorAll('.nk-real .fx-cell.selected')].map(c=>c.dataset.fxPoint.split(':').map(Number));
D.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 const k=b.dataset.nk;if(k){const [n,v]=k.split(':');if(n==='look')o.look=v;if(n==='flip')o.flip=v==='1';save();redraw();return}
 if(!real())return;
 if(b.dataset.fxPoint){const [s,f]=b.dataset.fxPoint.split(':').map(Number);if(D.querySelector(`[data-fx-point="${s}:${f}"]`)?.classList.contains('selected'))ring(s,f);return}
 if(b.dataset.fxInspect){const [s,f]=b.dataset.fxInspect.split(':').map(Number);ring(s,f);return}
 const act=b.dataset.fxAction;if(act==='chord'||act==='arp'){const tun=selectedPoints().sort((a,c)=>a[0]-c[0]||a[1]-c[1]);tun.forEach(([s,f],i)=>ring(s,f,act==='arp'?i*260:i*18))}
});
D.addEventListener('change',e=>{if(e.target.id==='nkNames'){o.names=e.target.checked;save();redraw()}});
/* with low E on top, the up and down arrows still move up and down on the screen */
D.addEventListener('keydown',e=>{if(!real()||!o.flip||(e.key!=='ArrowUp'&&e.key!=='ArrowDown'))return;const b=e.target.closest&&e.target.closest('[data-fx-point]');if(!b)return;
 let [s,f]=b.dataset.fxPoint.split(':').map(Number);s=e.key==='ArrowUp'?Math.max(0,s-1):Math.min(5,s+1);e.preventDefault();e.stopPropagation();D.querySelector(`[data-fx-point="${s}:${f}"]`)?.focus()},true);
W.GuitarLabNeckLook={cls,bar,get:()=>({...o}),ring};
})();
