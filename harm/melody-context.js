/* A step into a non-chord tone is not, by itself, a passing tone.
   Compare the approach and departure against chord-tone anchors without rewriting the melody.
   Sources and the conservative scoring policy: research/2026-12-10-non-chord-context.md. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.GuitarLabMelodyContext=api})(typeof window!=='undefined'?window:null,function(){
 'use strict';
 const pc=m=>((m%12)+12)%12,step=d=>Math.abs(d)>=1&&Math.abs(d)<=2;
 const tied=n=>n&&(n.conn==='tie'||(!n.conn&&n.tie));
 const pitched=n=>n&&Number.isFinite(n.m)&&!n.ph&&!(n.x&&(n.x.dead||n.x.perc));
 function analyse(notes,index,options={}){
  const n=notes[index],a=notes[index-1],b=notes[index+1],beat=options.beatLength??1;
  const pcs=new Set((options.chordPcs||[]).map(pc)),ct=x=>pitched(x)&&pcs.has(pc(x.m));
  let onset=options.startBeat||0;for(let k=0;k<index;k++)onset+=notes[k].len+(notes[k].gap||0);
  const pulse=onset/beat,explicit=!!(n&&n.acc),accented=explicit||Math.abs(pulse-Math.round(pulse))<1e-6;
  const result={kind:'unconfirmed',accented,explicit,beats:n?n.len/beat:0};
  if(!pitched(n))return {...result,reason:'unpitched'};
  if(ct(n))return {...result,kind:'chord'};
  if(!a||!b)return {...result,reason:'edge'};
  if((a.gap||0)>1e-6||(n.gap||0)>1e-6)return {...result,reason:'rest'};
  if(tied(a)||tied(n))return {...result,reason:'tie'};
  if(!ct(a)||!ct(b))return {...result,reason:'anchors'};
  const incoming=n.m-a.m,outgoing=b.m-n.m;
  // A short, weak incomplete neighbor can leap in and resolve by semitone
  // onto the next pulse. Keep it distinct from a two-sided passing tone.
  // Source and scope: research/2026-12-25-chromatic-approaches.md.
  const resolveAt=onset+n.len;
  if(!accented&&Number.isFinite(beat)&&beat>0&&n.len>0&&n.len<=beat*.5&&b.len>=n.len&&
   Math.abs(a.gap||0)<1e-6&&Math.abs(n.gap||0)<1e-6&&Math.abs(incoming)>2&&Math.abs(outgoing)===1&&
   Math.abs(resolveAt/beat-Math.round(resolveAt/beat))<1e-6)
   return {...result,kind:'approach',reason:'resolved',resolution:index+1,onset,resolveAt};
  if(!step(incoming)||!step(outgoing))return {...result,reason:'motion'};
  const kind=Math.sign(incoming)===Math.sign(outgoing)?'passing':a.m===b.m?'neighbor':'unconfirmed';
  return {...result,kind,reason:kind==='unconfirmed'?'motion':'resolved',resolution:index+1,
   relativeLength:n.len/Math.max(1e-6,Math.min(a.len,b.len))};
 }
 function penalty(notes,index,options={}){
  if(!notes[index])return 0;
  const a=analyse(notes,index,options);
  // Preserve the older treatment of unpitched events; this change concerns pitched melody only.
  if(a.reason==='unpitched')return index&&Math.abs(notes[index].m-notes[index-1].m)<=2?0:-2.5;
  if(a.kind==='chord')return 0;
  if(a.kind==='approach')return -.5;
  if(a.kind==='passing'||a.kind==='neighbor'){const cost=Math.min(4,
   .5*Math.max(0,a.beats-1)+.35*Math.max(0,a.relativeLength-1)+(a.accented?.35:0)+(a.explicit?.4:0));return cost?-cost:0}
  // Keep deliberate dissonance available, but stop giving an unconfirmed step a free pass.
  return -Math.min(5,2.5+.5*Math.max(0,a.beats-1)+(a.explicit?.5:0));
 }
 function key(segs,beatLength){return JSON.stringify([beatLength,segs.map(s=>[s.beat,s.beats,s.notes.map(n=>[
  n.m,n.len,n.gap||0,n.acc||0,n.conn||(n.tie?'tie':''),!!n.ph,!!(n.x&&n.x.dead),!!(n.x&&n.x.perc),
  (n.with||[]).filter(e=>!e.gen).map(e=>e.m)])])])}
 // Describe a separately attacked anticipation at a known chord change.
 function anticipation(notes, index, options = {}) {
  const approach = notes[index - 1];
  const early = notes[index];
  const arrival = notes[index + 1];
  const beat = options.beatLength ?? 1;
  if (![approach, early, arrival].every(n => pitched(n) && Number.isFinite(n.len) && n.len > 0)) return null;
  if (!Number.isFinite(beat) || beat <= 0 || early.acc || early.len >= beat - 1e-6) return null;

  const linked = n => tied(n) || n.leg || ['h', 'sl', 'ss'].includes(n.conn) || n.x?.leg || n.x?.sl;
  if ([approach, early].some(n => linked(n) || Math.abs(n.gap || 0) > 1e-6)) return null;
  if (!step(early.m - approach.m) || arrival.m !== early.m) return null;

  const before = new Set((options.chordPcs || []).map(pc));
  const after = new Set((options.nextChordPcs || []).map(pc));
  if (!before.has(pc(approach.m)) || before.has(pc(early.m)) || !after.has(pc(arrival.m))) return null;

  let onset = options.startBeat ?? 0;
  for (let i = 0; i < index; i++) onset += notes[i].len + (notes[i].gap || 0);
  const resolveAt = onset + early.len;
  const onBeat = t => Math.abs(t / beat - Math.round(t / beat)) < 1e-6;
  if (!Number.isFinite(onset) || onBeat(onset) || !onBeat(resolveAt)) return null;

  return {kind: 'anticipation', index, resolution: index + 1, onset, resolveAt, beatsBefore: early.len / beat};
 }
 return {analyse,penalty,key,anticipation};
});
