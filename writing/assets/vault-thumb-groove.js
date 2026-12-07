/* Relate a playable pair of guitar strings to the thumb's independent pulse. */
((root,make)=>{
 const api=make(typeof module==='object'&&module.exports?require('./riff-model.js'):root.GuitarLabRiffModel);
 if(typeof module==='object'&&module.exports)module.exports=api;
 if(root)root.GuitarLabThumbGroove=api;
})(typeof window!=='undefined'?window:null,M=>{
 'use strict';
 const EPS=1e-7,clip=(n,lo,hi)=>Math.max(lo,Math.min(hi,n)),copy=M.copy;
 const gestures=[
  {id:'brush',title:'Brush on the slap',first:'brush',description:'Brush two neighbouring strings down with the index as the thumb strikes.'},
  {id:'answer',title:'Pluck between slaps',second:'pair',description:'Let the thumb speak first, then pluck two strings together.'},
  {id:'split',title:'Split the double-stop',first:'low',second:'high',description:'Pluck the lower string with the thumb hit and let the upper string answer it.'},
  {id:'brush-answer',title:'Brush, then answer',first:'brush',second:'high',description:'Brush the pair with the thumb hit, then pick out its upper voice between hits.'}
 ];
 function meter(ts){
  const [count,denominator]=ts,compound=count>=6&&count%3===0&&denominator>=8;
  const pulses=compound?count/3:count;
  return {bar:count*4/denominator,pulse:(compound?3:1)*4/denominator,pulses,compound};
 }
 function writtenSlaps(s){
  return s.creation.notes.filter(n=>n.x.thumbSlap&&n.t>=s.offset-EPS&&n.t<s.offset+s.length-EPS)
   .map(n=>({...copy(n),t:Math.max(0,n.t-s.offset)})).sort((a,b)=>a.t-b.t);
 }
 function occupied(s){
  const c=s.creation,tail=c.bpm/10;
  const notes=c.notes.filter(n=>!n.x.thumbSlap&&n.t<s.offset+s.length&&n.t+n.d+tail>=s.offset);
  if(notes.length>2048)throw Error('Choose a shorter passage with fewer overlapping guitar parts.');
  const local=notes.map(n=>({beat:n.t-s.offset,duration:n.d,string:n.s,fret:n.f,midi:c.tuning[n.s]+c.capo+n.f,vault:{x:n.x}})).sort((a,b)=>a.beat-b.beat);
  const original=M.replyGates(local,s.length,c.bpm);
  const mapped=!s.standard||s.events.some(n=>n.vault&&(n.string!==n.vault.string||n.fret!==n.vault.fret));
  const held=mapped?M.replyGates(s.events,s.length,c.bpm):original;
  return {held,bass:(mapped?[...original,...held]:original).filter(n=>n.string===0)};
 }
 function thumbTrack(s,sourceSlaps,bass,m,pattern){
  if(sourceSlaps.length)return {notes:sourceSlaps,written:true,blocked:0};
  const notes=[]; let blocked=0;
  for(let k=Math.max(0,Math.ceil((s.offset-EPS)/m.pulse));k*m.pulse<s.offset+s.length-EPS;k++){
   const within=k%m.pulses,time=Math.max(0,k*m.pulse-s.offset);
   if(pattern==='downbeat'&&within!==0||pattern==='backbeat'&&m.pulses>1&&within%2===0)continue;
   if(bass.some(n=>n.beat<=time+EPS&&n.beat+n.duration>time+EPS)){blocked++;continue;}
   const duration=Math.min(.125,s.length-time);
   if(duration<.01)continue;
   const nearby=s.events.filter(n=>Math.abs(n.beat-time)<m.pulse*.5);
   const emphasis=Math.max(.5,...nearby.map(n=>(n.velocity??.7)*(n.vault?.x?.acc?1.25:1)*(n.vault?.x?.ghost?.4:1)));
   notes.push({id:'pulse'+k,s:0,f:0,t:time,d:duration,v:clip(.35+.42*emphasis,.35,.9),x:{perc:true,thumbSlap:true}});
  }
  return {notes,written:false,blocked};
 }
 function chosenCues(notes,s,m,policy){
  const unique=notes.filter((n,i)=>!i||Math.abs(n.t-notes[i-1].t)>EPS);
  if(policy!=='strong')return unique;
  const bars=new Map();
  for(const n of unique){
   const bar=Math.floor((n.t+s.offset+EPS)/m.bar),prior=bars.get(bar);
   if(!prior||n.v>prior.v)bars.set(bar,n);
  }
  return [...bars.values()];
 }
 function responseAt(slap,end,gaps,feel,min){
  const width=end-slap.t,mid=slap.t+width/2;
  if(feel==='lilt')return {beat:slap.t+width*2/3,label:'two-thirds through the space'};
  if(feel==='release'){
   const options=gaps.map(g=>({beat:Math.max(g.start,slap.t+width*.25),end:Math.min(end,g.end)}))
    .filter(g=>g.beat>=slap.t+min-EPS&&g.end-g.beat>=min-EPS&&g.beat<=slap.t+width*.85)
    .sort((a,b)=>Math.abs(a.beat-mid)-Math.abs(b.beat-mid));
   if(options.length)return {...options[0],label:'in a melody rest'};
  }
  return {beat:mid,label:'halfway through the space'};
 }

 // Keep the two strings adjacent for the index brush. A pitched low E always belongs to the riff.
 function shapes(chord){
  const rows=M.TUNING.map((base,string)=>Array.from({length:25},(_,fret)=>({midi:base+fret,string,fret}))
   .filter(n=>chord.pcs.includes(M.mod(n.midi))));
  const result=[];
  for(let string=1;string<5;string++)for(const lo of rows[string])for(const hi of rows[string+1]){
   if(hi.midi<=lo.midi||M.mod(hi.midi)===M.mod(lo.midi)||hi.fret&&lo.fret&&Math.abs(hi.fret-lo.fret)>3)continue;
   result.push([lo,hi]);
  }
  return result;
 }
 function gripAt(cache,chord,time,duration,held,lead,previous,colour,stroke,follow){
  const end=time+duration,active=held.filter(n=>n.beat<end-EPS&&n.beat+n.duration>time+EPS);
  // A second downward brush in one onset group would change the roll on the written strings.
  if(held.some(n=>Math.abs(n.beat-time)<EPS&&n.vault?.x?.strum&&
   (stroke==='brush'?n.vault.x.strum==='brushDown':!['brushUp','brushDown'].includes(n.vault.x.strum))))return null;
  const strings=new Set(active.map(n=>n.string)),stops=active.filter(n=>n.fret>0);
  const anchor=active.find(n=>n.fret>0)||lead;
  const quality=chord.pcs.map(pc=>M.mod(pc-chord.r));
  const extensions=(chord.intervals||M.QUALITIES[chord.q]||[]).filter(n=>n>=12||[6,8,9].includes(n)).map(n=>M.mod(n));
  const third=quality.find(i=>[3,4].includes(i))??quality.find(i=>[2,5].includes(i));
  const seventh=quality.find(i=>[10,11].includes(i));
  const preferred=colour==='root'?[0,third??7]:colour==='colour'?[extensions.at(-1)??seventh??7,third??0]:[third??0,seventh??0];
  if(!cache.has(chord))cache.set(chord,shapes(chord));
  let best=null,lowest=Infinity;
  for(const pair of cache.get(chord)){
   if(follow&&(pair[0].string!==previous[0].string||pair[1].midi<=previous[0].midi))continue;
   if(pair.some(n=>strings.has(n.string)))continue;
   const fretted=[...stops,...pair.filter(n=>n.fret>0)],frets=fretted.map(n=>n.fret);
   if(new Set(fretted.map(n=>n.string)).size>4||frets.length&&Math.max(...frets)-Math.min(...frets)>3)continue;
   const roles=pair.map(n=>M.mod(n.midi-chord.r));
   let cost=preferred.filter(i=>!roles.includes(i)).length*7;
   for(const [i,n] of pair.entries()){
    const prev=previous?.[i];
    cost+=Math.abs(n.fret-(anchor?.fret||4))*.25+Math.abs(n.midi-(lead.midi-7+i*4))*.08;
    if(prev)cost+=Math.abs(n.midi-prev.midi)*.24+Math.abs(n.string-prev.string)*.4;
    if(active.some(o=>Math.abs(o.midi-n.midi)===1))cost+=3;
    if(active.some(o=>o.midi===n.midi))cost+=1.5;
   }
   if(cost<lowest){lowest=cost;best=pair;}
  }
  return best;
 }
 function generate(s,chords,options={}){
  if(!chords?.length)throw Error('Choose written chords, a saved progression or a suggested route for the brushed and plucked notes.');
  const feel=options.thumbFeel||'release',pattern=options.thumbPulse||'backbeat',colour=options.thumbColour||'guide';
  if(!['release','even','lilt'].includes(feel)||!['downbeat','backbeat','every'].includes(pattern)||!['root','guide','colour'].includes(colour))throw Error('Choose a supported thumb pulse, response timing and chord colour.');
  const m=meter(s.creation.ts),min=Math.max(.0625,.075*s.creation.bpm/60);
  const {held,bass}=occupied(s),track=thumbTrack(s,writtenSlaps(s),bass,m,pattern);
  if(!track.notes.length)return {ideas:[],notice:track.blocked?'Every proposed slap would interrupt your sixth string. Try another pulse or write a thumb slap where you want the bass to stop.':'There is no pulse inside this passage. Try every pulse, a longer selection, or write a thumb slap on the timeline.'};
  if(track.notes.length>128)throw Error('Choose a shorter passage of up to 128 thumb slaps.');
  const cues=chosenCues(track.notes,s,m,options.thumbCues),gaps=M.replySpaces(s.events,s.creation.bpm).gaps,cache=new Map();
  const chordAt=t=>chords.find(c=>t>=c.beat-EPS&&t<c.beat+c.duration-EPS);
  const ideas=[],seen=new Set();
  for(const gesture of gestures){
   const notes=[],groups=[];let previous=null;
   for(const [i,slap] of cues.entries()){
    const next=track.notes.find(n=>n.t>slap.t+EPS);
    const end=Math.min(next?.t??Infinity,s.length,slap.t+2*m.pulse),width=end-slap.t;
    const reply=responseAt(slap,end,gaps,feel,min),first=gesture.first,second=gesture.second;
    if(second&&(reply.beat-slap.t<min-EPS||end-reply.beat<min-EPS))continue;
    const lead=s.events.reduce((a,b)=>Math.abs(b.beat-slap.t)<Math.abs(a.beat-slap.t)?b:a);
    const added=[];let shape=previous;
    function strike(stroke,beat,limit){
     const chord=chordAt(beat);
     if(!chord)return false;
     const length=Math.min(.55*m.pulse,limit-beat,chord.beat+chord.duration-beat);
     if(length<min-EPS)return false;
     const pair=gripAt(cache,chord,beat,length,held,lead,shape,colour,stroke,added.length>0);
     if(!pair)return false;
     const strings=stroke==='high'?[pair[1]]:stroke==='low'?[pair[0]]:pair;
     for(const p of strings){
      const brush=stroke==='brush',vel=clip(slap.v*(brush?.82:.75),.05,.92);
      added.push({...p,id:'thumb-grip-'+i+'-'+added.length,beat,duration:length,velocity:vel,role:'inner',cueBeat:slap.t,
       chord:M.chordName(chord)+(chord.bass!=null&&chord.bass!==chord.r?'/'+M.NAMES[chord.bass]:''),chordRole:M.chordToneRole(chord,p.midi),vault:{...p,x:brush?{strum:'brushDown'}:{}}});
     }
     shape=pair;
     return true;
    }
    if(first&&!strike(first,slap.t,second?reply.beat:end))continue;
    if(second&&!strike(second,reply.beat,Math.min(end,reply.end??end)))continue;
    previous=shape;notes.push(...added);
    groups.push({beat:slap.t,end:Math.max(...added.map(n=>n.beat+n.duration)),reply:second?reply.beat:null,cue:second?reply.label:'on the slap'});
   }
   if(!groups.length)continue;
   const sound=JSON.stringify(notes.map(n=>[n.midi,n.beat,n.duration,n.vault.x.strum||'pluck']));
   if(seen.has(sound))continue;seen.add(sound);
   const origin=track.written?'written':pattern;
   const melody=s.events.filter(e=>e.midi!==null).map(e=>({...copy(e),role:'melody'}));
   const arrangement={kind:'texture',events:[...melody,...notes].sort((a,b)=>a.beat-b.beat||a.midi-b.midi),chords:copy(chords),why:gesture.description};
   const groove={origin,slaps:track.notes,groups,gesture:gesture.id,blocked:track.blocked};
   const result={events:copy(s.events),progression:copy(chords),arrangement,thumbGroove:groove,title:gesture.title,why:gesture.description,
    kept:track.written?'Your melody and the timing and strength of your written thumb slaps.':'Your melody, its articulations and the pulse of your meter.',
    changed:groups.length+' of '+cues.length+' thumb cues carry '+(groups.length===1?'a chord gesture':'chord gestures')+'. '+(track.blocked?track.blocked+' proposed '+(track.blocked===1?'slap was':'slaps were')+' left out to keep the sixth string sounding.':''),
    texture:{method:'thumb-groove',events:notes},development:{family:'fingerpick',kind:'thumb-groove',label:gesture.title,gesture:gesture.id,thumbFeel:feel,thumbPulse:pattern,thumbColour:colour,thumbCues:options.thumbCues||'all',origin},signature:sound};
   ideas.push(result);
  }
  return {ideas,notice:ideas.length?ideas.length+' playable '+(ideas.length===1?'groove':'grooves')+'. Compare the added strings alone or with the thumb.':'No two neighbouring strings fit the melody, chord and available time at these cues. Try another thumb pulse, response timing, or a less crowded passage.'};
 }
 return {generate,writtenSlaps,meter};
});
