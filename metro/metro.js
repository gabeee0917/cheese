/* Metronome volume (14 Dec 2026, Maddie): the slider goes to 200% and is on phones too (the speaker button opens it), and the
   click gets louder when a page has the mic open on an iPhone (iPhones then play everything through the quieter call speaker). */
(function(){
 const W=window,D=document,isIOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 /* mics open in the tools (Fret Recall, Ear studio, Key Chain) are reported here by their frames (apps/bridge.js) */
 const live=new Map();
 const Mic={
  report(id,n){if(n>0)live.set(id,n);else live.delete(id);const on=Mic.live()>0;D.documentElement.toggleAttribute('data-gl-mic',on);
   // every mic closed: ask the iPhone to play through the loudspeaker again
   if(!on){try{if(navigator.audioSession&&navigator.audioSession.type!=='playback')navigator.audioSession.type='playback'}catch(e){}}
   W.dispatchEvent(new CustomEvent('gl:mic',{detail:{on}}))},
  live(){let n=0;live.forEach(v=>n+=v);return n},
  // how much louder the click plays while a mic is open (iPhone and iPad only: other devices keep their speaker)
  boost(){return isIOS&&Mic.live()>0?2.2:1},
  ios:isIOS
 };
 W.GuitarLabMic=Mic;
 /* the slider gets a percent beside it. Where the bar has no room for everything (950 px and narrower: phones, small
    windows), the speaker button opens a small panel above the bar: click volume (phones), the clicks (Accent 1 · Even ·
    2 & 4) and what each beat holds (quarter notes, 8ths, 16ths, triplets). The panel works the bar's own controls. */
 function wire(){
  const tr=D.querySelector('.studio-transport'),sl=D.getElementById('metro-volume'),ic=tr&&tr.querySelector('.metro-volume-icon'),end=tr&&tr.querySelector('.transport-end');
  if(!tr||!sl||!ic||!end||tr.dataset.glVol)return;tr.dataset.glVol='1';
  const pct=D.createElement('b');pct.className='metro-vol-pct';pct.setAttribute('aria-hidden','true');sl.after(pct);
  const pop=D.createElement('div');pop.className='metro-pop';pop.id='metro-pop';pop.setAttribute('role','dialog');pop.setAttribute('aria-label','Metronome options');
  pop.innerHTML='<div class="mp-row mp-vol"><span class="mp-lab">Click volume <b class="mp-pct"></b></span><input type="range" id="metro-volume-pop" min="0" max="2" step=".01" aria-label="Metronome volume, up to 200 percent"></div>'+
   '<div class="mp-row"><span class="mp-lab">Clicks</span><div class="mp-seg" data-for="metro-accent"><button type="button" data-v="one">Accent 1</button><button type="button" data-v="all">Even</button><button type="button" data-v="backbeat">2 &amp; 4</button></div></div>'+
   '<div class="mp-row"><span class="mp-lab">Each beat</span><div class="mp-seg" data-for="metro-sub"><button type="button" data-v="1">Quarters</button><button type="button" data-v="2">8ths</button><button type="button" data-v="4">16ths</button><button type="button" data-v="3">Triplets</button></div></div>';
  end.appendChild(pop);
  const pv=pop.querySelector('#metro-volume-pop'),ppct=pop.querySelector('.mp-pct');
  const show=()=>{const v=Math.round(+sl.value*100);pct.textContent=v+'%';ppct.textContent=v+'%';if(+pv.value!==+sl.value)pv.value=sl.value;sl.setAttribute('aria-valuetext',v+' percent'+(v>100?', extra loud':''))};
  sl.addEventListener('input',show);pv.addEventListener('input',()=>{sl.value=pv.value;sl.dispatchEvent(new Event('input',{bubbles:true}))});
  const paint=()=>{pop.querySelectorAll('.mp-seg').forEach(g=>{const sel=D.getElementById(g.dataset.for);if(!sel)return;g.classList.toggle('off',!!sel.disabled);
   g.querySelectorAll('button').forEach(b=>{const o=sel.querySelector('option[value="'+b.dataset.v+'"]');b.disabled=!!sel.disabled||!o||!!o.disabled;b.setAttribute('aria-pressed',sel.value===b.dataset.v?'true':'false')})});show()};
  pop.addEventListener('click',e=>{const b=e.target.closest('.mp-seg button');if(!b||b.disabled)return;const sel=D.getElementById(b.closest('.mp-seg').dataset.for);if(!sel)return;sel.value=b.dataset.v;sel.dispatchEvent(new Event('change',{bubbles:true}));paint()});
  ['metro-accent','metro-sub','metro-meter'].forEach(id=>{const el=D.getElementById(id);if(el)el.addEventListener('change',()=>setTimeout(paint,0))});
  show();
  ic.setAttribute('role','button');ic.tabIndex=0;ic.setAttribute('aria-label','Metronome volume and clicks');ic.setAttribute('aria-expanded','false');ic.setAttribute('aria-controls','metro-pop');
  const narrow=()=>W.matchMedia('(max-width: 950px)').matches;
  const open=on=>{tr.classList.toggle('vol-open',on);ic.setAttribute('aria-expanded',on?'true':'false');if(on){paint();try{(pop.querySelector('[aria-pressed="true"]')||pv).focus({preventScroll:true})}catch(e){}}};
  const toggle=e=>{if(!narrow())return;e.preventDefault();open(!tr.classList.contains('vol-open'))};
  ic.addEventListener('click',toggle);ic.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')toggle(e)});
  D.addEventListener('pointerdown',e=>{if(tr.classList.contains('vol-open')&&!e.target.closest('.metro-pop')&&!e.target.closest('.metro-volume-icon'))open(false)},true);
  D.addEventListener('keydown',e=>{if(e.key==='Escape'&&tr.classList.contains('vol-open')){open(false);try{ic.focus()}catch(x){}}});
  W.addEventListener('resize',()=>{if(!narrow()&&tr.classList.contains('vol-open'))open(false)});
  // once a visit: say why the click got louder while a mic is open (the studio's own toast line)
  let told=false;
  const play=D.getElementById('metro-play');if(play)play.addEventListener('click',()=>{if(told||!(Mic.boost()>1))return;told=true;
   setTimeout(()=>{const el=D.getElementById('studio-toast');if(!el)return;el.textContent='Your mic is on, so the iPhone plays through its call speaker. The click is turned up to make up for it; headphones or a Bluetooth speaker are louder still.';el.classList.add('on');clearTimeout(Mic._t);Mic._t=setTimeout(()=>el.classList.remove('on'),6000)},300)});
 }
 if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',wire);else wire();
 setTimeout(wire,1500);
})();
