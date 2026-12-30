/* Mechanical authored-voice reach audit, independent of the placement search.
   This measures fretted span, not finger assignment or a listening verdict.
   The player's short same-string grace rearticulation is retained. */
module.exports=function sourceReach(c,{source,speed=1,includeChords=false,from=-Infinity,to=Infinity}={}){
 const phases=[],protectedNotes=new Set((source?.notes||[]).flatMap((n,i)=>n.ring>n.len?[i]:[]));
 const lead=Math.min(.075/(60/c.bpm/speed),.45);
 for(const n of c.notes.filter(n=>includeChords||!n.chord)){
  phases.push({s:n.s,f:n.f,a:n.t,b:n.t+n.d,hold:protectedNotes.has(n.ni),ni:n.ni});
  if(n.x?.grace&&n.x.gt==='n')phases.push({s:n.s,f:n.x.gf,a:n.t-lead,b:n.t,grace:true,ni:n.ni});
 }
 const boundaries=[...new Set(phases.flatMap(p=>[p.a,p.b]).concat([from,to]).filter(Number.isFinite))].sort((a,b)=>a-b);let maxSpan=0,worst=null;const collisions=[];
 for(let i=1;i<boundaries.length;i++){
  const t=(boundaries[i-1]+boundaries[i])/2;if(t<from||t>=to)continue;const active=phases.filter(p=>p.a<=t&&p.b>t),fretted=active.filter(p=>p.f>0);
  const span=fretted.length?Math.max(...fretted.map(p=>p.f))-Math.min(...fretted.map(p=>p.f)):0;
  if(span>maxSpan){maxSpan=span;worst={from:boundaries[i-1],to:boundaries[i],notes:active}}
  for(const p of active.filter(p=>p.hold))for(const q of active)if(q!==p&&p.s===q.s)collisions.push({t,held:p.ni,incoming:q.ni,grace:!!q.grace});
 }
 return {maxSpan,worst,collisions};
};
