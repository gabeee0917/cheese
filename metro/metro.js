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
 /* the slider: a percent beside it, and on phones the speaker button opens it above the bar */
 function wire(){
  const tr=D.querySelector('.studio-transport'),sl=D.getElementById('metro-volume'),ic=tr&&tr.querySelector('.metro-volume-icon');
  if(!tr||!sl||!ic||tr.dataset.glVol)return;tr.dataset.glVol='1';
  const pct=D.createElement('b');pct.className='metro-vol-pct';pct.setAttribute('aria-hidden','true');sl.after(pct);
  const show=()=>{const v=Math.round(+sl.value*100);pct.textContent=v+'%';sl.setAttribute('aria-valuetext',v+' percent'+(v>100?', extra loud':''))};
  sl.addEventListener('input',show);show();
  ic.setAttribute('role','button');ic.tabIndex=0;ic.setAttribute('aria-label','Metronome volume');ic.setAttribute('aria-expanded','false');
  const open=on=>{tr.classList.toggle('vol-open',on);ic.setAttribute('aria-expanded',on?'true':'false');if(on)try{sl.focus({preventScroll:true})}catch(e){}};
  const toggle=e=>{e.preventDefault();open(!tr.classList.contains('vol-open'))};
  ic.addEventListener('click',toggle);ic.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')toggle(e)});
  D.addEventListener('pointerdown',e=>{if(tr.classList.contains('vol-open')&&!e.target.closest('.transport-end'))open(false)},true);
  D.addEventListener('keydown',e=>{if(e.key==='Escape'&&tr.classList.contains('vol-open'))open(false)});
  // once a visit: say why the click got louder while a mic is open (the studio's own toast line)
  let told=false;
  const play=D.getElementById('metro-play');if(play)play.addEventListener('click',()=>{if(told||!(Mic.boost()>1))return;told=true;
   setTimeout(()=>{const el=D.getElementById('studio-toast');if(!el)return;el.textContent='Your mic is on, so the iPhone plays through its call speaker. The click is turned up to make up for it; headphones or a Bluetooth speaker are louder still.';el.classList.add('on');clearTimeout(Mic._t);Mic._t=setTimeout(()=>el.classList.remove('on'),6000)},300)});
 }
 if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',wire);else wire();
 setTimeout(wire,1500);
})();
