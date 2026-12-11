/* Honour the requested harmonic destination before local path scores.
   This ranks available endings; it neither invents chords nor rewrites a melody.
   A destination alone does not establish a complete cadence: see research/2026-12-11-ending-policy.md. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.GuitarLabEndingPolicy=api})(typeof window!=='undefined'?window:null,function(){
 'use strict';const pc=n=>((n%12)+12)%12;
 function rank(ch,options={}){
  if(options.open||options.unpitched||!ch||!Number.isFinite(ch.r)||!Number.isFinite(options.melody)||!['major','minor'].includes(options.mode||'major'))return 0;
  const root=pc(ch.r),K=pc(options.key||0),tones=new Set((options.pitches||[]).map(p=>pc(p-root))),
   melody=pc(options.melody-root),bass=pc((ch.b??root)-root),third=options.mode==='minor'?3:4;
  const triad=t=>[0,t,7].every(x=>tones.has(x)),member=t=>[0,t,7].includes(melody)&&[0,t,7].includes(bass);
  if(root===K&&triad(third)&&member(third)&&!(tones.has(4)&&tones.has(10)))return 2;
  if(root===pc(K+7)&&triad(4)&&member(4))return 1;
  return 0;
 }
 function select(candidates,wanted){let best=null;
  for(const c of candidates){if(!Number.isFinite(c.s))continue;
   if(!best||c.tier>best.tier||(c.tier===best.tier&&
    ((c.f===wanted&&best.f!==wanted)||((c.f===wanted)===(best.f===wanted)&&c.s>best.s))))best=c;
  }return best;
 }
 return {rank,select};
});
