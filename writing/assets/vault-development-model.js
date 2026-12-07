/* Original-idea development shared by the visual timeline and Riff Lab. */
((root,make)=>{const api=make(typeof module==='object'&&module.exports?require('./riff-model.js'):root.GuitarLabRiffModel,typeof module==='object'&&module.exports?require('./riff-dialogue.js'):root.GuitarLabDialogue,typeof module==='object'&&module.exports?require('./vault-chord-lane.js'):root.GuitarLabChordLane,typeof module==='object'&&module.exports?require('./vault-thumb-groove.js'):root.GuitarLabThumbGroove);if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.GuitarLabVaultModel=api;})(typeof window!=='undefined'?window:null,(M,D,L,G)=>{
 'use strict';const copy=M.copy,mod=M.mod,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),record=x=>x&&typeof x==='object'&&!Array.isArray(x),finite=x=>['string','number'].includes(typeof x)&&String(x).trim()!==''&&Number.isFinite(+x),uid=()=>Math.random().toString(36).slice(2,9)+Date.now().toString(36),safeId=(x,p)=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(x)?x:p+uid();
 const tones=['clean','bright','warm','nylon','crunch'],booleans=['leg','tap','hfn','tr','grace','pm','dead','ghost','stac','lr','swell','perc','rake','slap','pop','thumbSlap'],enums={sharedPercKind:['slap','palm','knock'],brush:['d','u'],sl:['legato','shift'],slin:['below','above'],slout:['down','up'],bend:['bend','br','pb','pbr','brb','uni'],wh:['dip','dive','vib'],harm:['N','A','P','T'],pick:['d','u'],strum:['down','up','arpU','arpD','brushDown','brushUp'],gt:['h','s','n'],role:['melody','bass','inner','countermelody']},numbers={bamt:[.25,4],vib:[1,2],acc:[1,2],trf:[0,30],gf:[0,30],trem:[2,64],sid:[.1,12],sit:[.005,1],slt:[.005,1],sot:[.005,1],bs:[0,.95],brt:[.02,1],brl:[.05,.98],brr:[.02,.95],vd:[0,.95],vdep:[5,150],vr:[2,12]};
 function techniques(x){const out={};if(!record(x))return out;for(const k of booleans)if(x[k]===true||x[k]===1)out[k]=true;for(const [k,choices]of Object.entries(enums))if(choices.includes(x[k]))out[k]=x[k];for(const [k,[a,b]]of Object.entries(numbers))if(finite(x[k]))out[k]=clamp(+x[k],a,b);return out;}
 function sanitizeNote(n){if(!record(n)||!finite(n.s)||!Number.isInteger(+n.s)||+n.s<0||+n.s>5||!finite(n.f)||!Number.isInteger(+n.f)||+n.f<0||+n.f>30||!finite(n.t)||+n.t<0||+n.t>65536||!finite(n.d)||+n.d<.01||+n.d>64)return null;const x=techniques(n.x);if(x.thumbSlap)x.perc=true;return{id:safeId(n.id,'n'),s:x.thumbSlap?0:+n.s,f:x.thumbSlap?0:+n.f,t:+n.t,d:+n.d,v:finite(n.v)?clamp(+n.v,.05,1):.8,x};}
 function sanitize(c){if(!record(c))return null;const num=(x,d,a,b)=>finite(x)?clamp(+x,a,b):d,unique=rows=>{const seen=new Set();for(const r of rows){if(seen.has(r.id))r.id='u'+uid();seen.add(r.id);}return rows;},o={id:safeId(c.id,'rv'),name:String(c.name||'Untitled idea').slice(0,80),created:num(c.created,Date.now(),0,9e15),updated:num(c.updated,Date.now(),0,9e15),bpm:Math.round(num(c.bpm,90,20,400)),ts:[Math.round(num(c.ts?.[0],4,1,16)),[2,4,8,16].includes(+c.ts?.[1])?+c.ts[1]:4],tuning:Array.isArray(c.tuning)&&c.tuning.length===6&&c.tuning.every(finite)?c.tuning.map(n=>Math.round(clamp(+n,20,90))):[...M.TUNING],tuningName:String(c.tuningName||'Standard').slice(0,40),capo:Math.round(num(c.capo,0,0,12)),tone:tones.includes(c.tone)?c.tone:'clean',bars:Math.round(num(c.bars,8,1,999)),notes:unique((Array.isArray(c.notes)?c.notes:[]).slice(0,20000).map(sanitizeNote).filter(Boolean)),marks:[],comments:[],view:{zoom:num(c.view?.zoom,120,16,900),snap:[1,.5,1/3,.25,1/6,.125,1/12,.0625,0].some(n=>Math.abs(n-(+c.view?.snap))<1e-6)?+c.view.snap:.25,scroll:num(c.view?.scroll,0,0,6e7)}};
  o.marks=unique((Array.isArray(c.marks)?c.marks:[]).slice(0,2000).filter(m=>record(m)&&['section','chord','lyric'].includes(m.lane)&&finite(m.t)&&+m.t>=0&&+m.t<=65536).map(m=>({id:safeId(m.id,'m'),lane:m.lane,t:+m.t,text:String(m.text||'').slice(0,200)})));
  o.comments=unique((Array.isArray(c.comments)?c.comments:[]).slice(0,2000).filter(m=>record(m)&&finite(m.t0)&&finite(m.t1)&&Math.min(+m.t0,+m.t1)>=0&&Math.max(+m.t0,+m.t1)<=65536).map(m=>({id:safeId(m.id,'c'),t0:Math.min(+m.t0,+m.t1),t1:Math.max(+m.t0,+m.t1),text:String(m.text||'').slice(0,4000),color:/^#[0-9a-f]{6}$/i.test(m.color)?m.color:'#FFC857',created:num(m.created,Date.now(),0,9e15)})));
  if(record(c.lab)){const lab={};if(Number.isInteger(c.lab.key)&&c.lab.key>=0&&c.lab.key<12)lab.key=c.lab.key;if(Object.hasOwn(M.MODES,c.lab.mode))lab.mode=c.lab.mode;if(Array.isArray(c.lab.progression))try{M.validateHarmonyRoute(c.lab.progression,{empty:true});lab.progression=copy(c.lab.progression);}catch{}for(const k of ['sourceId','sourceName','sourceKind','branchLabel'])if(typeof c.lab[k]==='string')lab[k]=c.lab[k].slice(0,120);for(const k of ['settings','recipe'])if(record(c.lab[k])&&JSON.stringify(c.lab[k]).length<120000)lab[k]=copy(c.lab[k]);o.lab=lab;}
  return o;
 }
 function source(c,{ids=null,line='all',convert=false,keepPositions=false}={}){const creation=sanitize(c);if(!creation)throw Error('Open a riff first.');if(Array.isArray(ids)&&!ids.length)throw Error('Select notes on the timeline, or choose The whole riff.');const selected=ids?.length?new Set(ids):null,all=creation.notes.filter(n=>(!selected||selected.has(n.id))&&!n.x.dead&&!n.x.perc).sort((a,b)=>a.t-b.t||a.s-b.s);if(!all.length)throw Error('Add pitched notes or select a melodic phrase.');let notes=all;if(line==='top'){const onsets=new Map();for(const n of all){const old=onsets.get(n.t);if(!old||creation.tuning[n.s]+n.f>creation.tuning[old.s]+old.f)onsets.set(n.t,n);}notes=[...onsets.values()];}const offset=selected?Math.min(...notes.map(n=>n.t)):0,standard=creation.capo===0&&creation.tuning.every((n,i)=>n===M.TUNING[i]);let events=notes.map(n=>({id:n.id,midi:creation.tuning[n.s]+creation.capo+n.f,beat:n.t-offset,duration:n.d,velocity:n.v,string:n.s,fret:n.f,vault:{id:n.id,x:copy(n.x),midi:creation.tuning[n.s]+creation.capo+n.f,string:n.s,fret:n.f}}));
  if(!standard&&!convert&&!keepPositions)throw Error('Enable Map pitches to standard tuning for these development sketches. The original tuning and capo stay in your source riff.');if(events.length>256)throw Error('Select a shorter phrase of up to 256 notes for development.');if(events.some(e=>e.midi<40||e.midi>88||e.beat>512||e.duration<.0625||e.duration>32))throw Error('For development, select E2–E6 pitches, starts within 512 beats, and lengths from 1/16 to 32 beats. The complete riff stays in the visual editor.');M.validate(events);
  if(!keepPositions&&(!standard||events.some(e=>e.fret>24))){if(events.some((e,i)=>i&&events[i-1].beat+events[i-1].duration>e.beat+1e-7))throw Error('Select one non-overlapping line before mapping it to standard tuning.');events=M.finger(events);}const length=M.span(events),progression=creation.lab?.progression?.filter(c=>c.beat<offset+length&&c.beat+c.duration>offset).map(c=>({...copy(c),beat:Math.max(offset,c.beat)-offset,duration:Math.min(offset+length,c.beat+c.duration)-Math.max(offset,c.beat)}))||null;
  const markerHarmony=L?.read(creation.marks,offset,offset+length);
  return{creation,events,progression,markerHarmony,offset,selected:!!selected,line,standard,length,...(keepPositions?{nativePositions:true}:{}),chosen:notes.length,available:all.length,ignored:creation.notes.length-notes.length};
 }
 const chordName=c=>M.chordName(c)+(Number.isInteger(c.bass)&&c.bass!==c.r?'/'+M.NAMES[c.bass]:''),tuple=e=>JSON.stringify([e.midi,+e.beat.toFixed(6),+e.duration.toFixed(6)]);
 function changedEvents(a,b){const counts=new Map();for(const e of a.filter(e=>e.midi!==null)){const k=tuple(e);counts.set(k,(counts.get(k)||0)+1);}return b.filter(e=>{if(e.midi===null)return false;const k=tuple(e),n=counts.get(k)||0;if(n){counts.set(k,n-1);return false;}return true;});}
 function signature(r){const line=(r.arrangement?.events||r.events).filter(e=>e.midi!==null).map(e=>[e.midi,+e.beat.toFixed(6),+e.duration.toFixed(6)]).sort((a,b)=>a[1]-b[1]||a[0]-b[0]||a[2]-b[2]);return JSON.stringify([line,M.recolourSignature([],r.progression||[])]);}
 function difference(a,b){const added=changedEvents(a.events,b.events),removed=changedEvents(b.events,a.events),ac=a.progression||[],bc=b.progression||[],times=[...new Set([...ac,...bc].flatMap(c=>[c.beat,c.beat+c.duration]))].sort((a,b)=>a-b),harmony=[];for(let i=0;i<times.length-1;i++){const start=times[i],end=times[i+1],at=cs=>cs.filter(c=>c.beat<end-1e-7&&c.beat+c.duration>start+1e-7).map(c=>JSON.stringify([[...new Set(c.pcs)].sort((a,b)=>a-b),c.bass??c.r])).sort().join('|');if(at(ac)!==at(bc))harmony.push({beat:start,duration:end-start});}const changed=[...added,...removed,...harmony];return{added,removed,harmony,start:changed.length?Math.min(...changed.map(e=>e.beat)):0,end:changed.length?Math.max(...changed.map(e=>e.beat+e.duration)):M.span(b.events)};}
 // Every written chord gets an audible grip. For a pickup, work back from the
 // destination voicing so common notes can stay on their strings.
 function chordVoices(events,chords,{towards=null}={}) {
  const out=[],compact=Array.isArray(towards),spread=compact?3:5;
  let previous=towards||[];
  for(const [ci,c] of chords.entries()){
   const duration=Math.max(.0625,c.duration*.86);
   const held=events.filter(e=>e.midi!==null&&e.beat<c.beat+duration&&e.beat+e.duration>c.beat);
   const blocked=new Set(held.map(e=>e.string)),heldStops=held.filter(n=>n.fret>0);
   const lead=held.length?Math.min(...held.map(e=>e.midi)):72,bass=c.bass??c.r;
   const pcs=[...new Set([...c.pcs,bass])],formula=c.intervals||M.QUALITIES[c.q]||[];
   const weight=pc=>1+([3,4,10,11].includes(mod(pc-c.r))?2:0)+(formula.some(n=>n>12&&mod(n)===mod(pc-c.r))?2:0);
   const heldFingers=new Set(heldStops.map(n=>n.string)).size;
   // The lead may supply a third, seventh or tension, but only while it really sustains.
   const leadTones=new Set(held.filter(n=>n.beat<=c.beat+1e-7&&n.beat+n.duration>=c.beat+duration-1e-7).map(n=>mod(n.midi)));
   const defining=compact?c.pcs.filter(pc=>pc!==mod(c.r+7)&&!leadTones.has(pc)):[];
   const previousStops=previous.filter(n=>n.fret>0).map(n=>n.fret);
   let best=null;
   for(let win=0;win<=(compact?24:17);win++){
    if(compact&&heldStops.some(n=>n.fret<win||n.fret>win+spread))continue;
    let beam=[{notes:[],seen:[],score:0}];
    for(let string=0;string<6;string++){
     if(blocked.has(string))continue;
     const choices=[null];
     for(let fret=0;fret<=24;fret++){
      const midi=M.TUNING[string]+fret;
      if((fret===0||fret>=win&&fret<=win+spread)&&pcs.includes(mod(midi))&&midi<lead)
       choices.push({midi,string,fret});
     }
     const next=[];
     for(const p of beam)for(const n of choices){
      if(n&&p.notes.length>=4)continue;
      const notes=n?[...p.notes,n]:p.notes;
      if(compact&&heldFingers+notes.filter(t=>t.fret>0).length>4)continue;
      const seen=n?[...new Set([...p.seen,mod(n.midi)])]:p.seen;
      const low=notes.length?mod(Math.min(...notes.map(t=>t.midi))):null;
      const move=n&&previous.length?Math.min(...previous.map(a=>Math.abs(a.midi-n.midi))):0;
      let score=seen.reduce((sum,pc)=>sum+weight(pc)*7,0)+notes.length*1.5-(notes.length-seen.length)*10-
       (low!==null&&low!==bass?9:0)-notes.reduce((sum,t)=>sum+(t.fret?Math.abs(t.fret-win-2)*.06:0),0)-move*.08;
      if(compact){
       score-=defining.filter(pc=>!seen.includes(pc)).length*14;
       score-=seen.filter(pc=>leadTones.has(pc)&&pc!==bass).length*4;
       const stops=notes.filter(t=>t.fret>0).map(t=>t.fret);
       if(stops.length&&previousStops.length)
        score-=Math.abs((Math.max(...stops)+Math.min(...stops)-Math.max(...previousStops)-Math.min(...previousStops))/2)*1.5;
       if(previous.length)for(const voice of notes){
        const motion=Math.min(...previous.map(to=>Math.abs(to.midi-voice.midi)+.4*Math.abs(to.string-voice.string)));
        score-=motion*.45;
       }
      }
      next.push({notes,seen,score});
     }
     beam=next.sort((a,b)=>b.score-a.score).slice(0,80);
    }
    for(const p of beam)if(p.notes.length>=2&&(!compact||p.seen.length>=2&&defining.every(pc=>p.seen.includes(pc)))&&
     mod(Math.min(...p.notes.map(n=>n.midi)))===bass&&(!best||p.score>best.score))best=p;
   }
   if(!best)throw Error(compact?'This pickup has no four-fret grip below the ringing melody. Try another approach, a higher melody line, or a release pickup.':
    'No chord grip fits below this fixed melody without reusing its strings. Move the melody higher or use the harmonizer’s melody-in-bass setting.');
   previous=best.notes;
   for(const [i,n] of best.notes.entries())out.push({...n,id:(compact?'pickup':'hc')+ci+'-'+i,beat:c.beat,duration,velocity:mod(n.midi)===bass?.4:.3,role:mod(n.midi)===bass?'bass':'inner'});
  }
  return out;
 }
 function arrangePickup(result,base,source) {
  const bed=base.filter(e=>e.role==='bass'||e.role==='inner');
  const destination=bed.filter(e=>Math.abs(e.beat-result.bridge.end)<1e-7);
  const melody=result.events.filter(e=>e.midi!==null);
  const held=M.ringingStrings(melody,source.length,source.creation.bpm,{articulated:true});
  const pickup=chordVoices(held,[...result.bridge.chords].reverse(),{towards:destination});
  const events=[...melody.map(e=>({...copy(e),role:'melody'})),...copy(bed),...pickup].sort((a,b)=>a.beat-b.beat||a.midi-b.midi);
  return {kind:'chord-pickup',title:result.title,events,chords:copy(result.progression),why:result.why};
 }

 function material(r,{accompany=false}={}){if(r.arrangement)return copy(r.arrangement.events);return accompany&&r.progression?.length?[...copy(r.events),...chordVoices(r.events,r.progression)].sort((a,b)=>a.beat-b.beat||a.midi-b.midi):copy(r.events);}
 function branchName(sourceName, title, suffix='') {
  const source = String(sourceName || 'Untitled idea'), label = String(title || 'Development');
  const shorten = (value,room) => value.length <= room ? value : value.slice(0,room-1).replace(/[\uD800-\uDBFF]$/,'').trimEnd()+'…';
  const room = 80 - ' · '.length - suffix.length;
  const take = shorten(label,room-Math.min(12,source.length));
  return shorten(source,room-take.length)+' · '+take+suffix;
 }
 function fromResult(s,r,{key=0,mode='major',seed=1,accompany=false,harmonySource}={}){
  const native=r.nativePositions||r.connection?.position;
  const instrument=native?{tuning:s.creation.tuning,capo:s.creation.capo,tuningName:s.creation.tuningName}:{tuning:M.TUNING,capo:0,tuningName:'Standard'};
  const line=material(r,{accompany}),notes=line.filter(e=>e.midi!==null).map((e,i)=>{
   const assigned=Number.isInteger(e.string)&&Number.isInteger(e.fret)&&instrument.tuning[e.string]+instrument.capo+e.fret===e.midi;
   if(native&&!assigned)throw Error('This note cannot keep its assigned fret in the source tuning.');
   const p=assigned?e:M.positions(e.midi)[0];if(!p)throw Error('A generated note is outside the guitar range.');const v=e.vault,keep=v&&v.midi===e.midi&&v.string===p.string&&v.fret===p.fret;return{id:'d'+i,s:p.string,f:p.fret,t:e.beat,d:e.duration,v:e.velocity??.7,x:{...(keep?copy(v.x):{}),role:e.role||'melody'}};});
  // Percussion has a real Vault lane. Its s=0, f=0 coordinates never mean a pitched E.
  const slaps=r.thumbGroove?.slaps||r.slapNotes;
  if(slaps?.length){
   for(const [i,n] of slaps.entries())notes.push({...copy(n),id:'slap'+i});
   notes.sort((a,b)=>a.t-b.t||a.s-b.s);
  }
  return sanitize({name:branchName(s.creation.name,r.title),bpm:s.creation.bpm,ts:s.creation.ts,...instrument,tone:s.creation.tone,bars:Math.max(1,Math.ceil(Math.max(M.span(line),M.span(r.progression||[]))/(s.creation.ts[0]*4/s.creation.ts[1]))),notes,marks:[...(r.sections||[]).map(x=>({lane:'section',t:x.start??x.beat??0,text:x.title||x.label})),...(r.progression?.length&&L?L.marksFor(r.progression,M.span(line),chordName):(r.progression||[]).map(c=>({lane:'chord',t:c.beat,text:chordName(c)})))],lab:{key,mode,progression:r.progression||[],sourceId:s.creation.id,sourceName:s.creation.name,sourceKind:'vault',branchLabel:r.title,recipe:{...copy(r.development||{}),...(harmonySource?{harmonySource}:{}),seed,sourceOffset:s.offset,line:s.line,selected:s.events.map(e=>e.id),accompany}}});}
 function fromIdea(idea,{arrangement=true}={}){M.validate(idea.events);const source={creation:{id:idea.id||'draft',name:idea.title||'My idea',bpm:idea.bpm||90,ts:[4,4],tone:'clean'},offset:0,line:'all',events:idea.events},part=arrangement&&idea.arrangement?{events:M.arrangementLayers(idea.arrangement).flatMap(l=>l.events)}:null,c=fromResult(source,{events:idea.events,arrangement:part,progression:idea.progression,title:'Visual copy'},{key:idea.key,mode:idea.mode});c.name=(idea.title||'My idea').slice(0,80);c.lab.sourceKind='riff-lab';return c;}
 function defaultHarmony(c){return c?.lab?.progression?.length?'chosen':c?.marks?.some(m=>m.lane==='chord')?'markers':'suggest';}
 function chooseHarmony(s,o={}){
  const use=o.harmony||defaultHarmony(s.creation);
  if(use==='none')return null;
  if(use==='markers'){
   const lane=s.markerHarmony;
   if(lane?.error)throw Error(lane.error);
   if(!lane?.chords.length&&!(o.family==='landing'&&o.destination==='fret'&&lane?.available))throw Error('No written chord sounds in this passage. Extend the selection, add a chord mark, or choose another harmony source.');
   return copy(lane.chords);
  }
  if(s.progression?.length&&use!=='suggest')return copy(s.progression);
  if(use==='chosen'&&o.family==='landing'&&o.destination==='fret'&&s.creation?.lab?.progression?.length)return [];
  if(use==='chosen'&&s.creation?.lab?.progression?.length)throw Error('The saved route has no chord in this passage. Change the selection or choose another harmony source.');
  return copy(M.harmonies(s.events,{key:+o.key||0,mode:o.mode||'major',vocabulary:o.palette||'colour',count:+o.chordCount||4,seed:713,intent:o.intent||'fit'})[0]?.chords||null);}
 function availableFrets(c,string){
  return Array.from({length:25},(_,f)=>f).filter(f=>{
   const pitch=c.tuning[string]+c.capo+f;
   return pitch>=40&&pitch<=88;
  });
 }
 function landingPosition(s,o={}){
  const end=s.events.at(-1).beat,last=s.events.filter(n=>n.beat===end).reduce((a,b)=>a.midi>=b.midi?a:b);
  const c=s.creation,string=Number(o.fretString??last.vault?.string??last.string),frets=availableFrets(c,string);
  if(!Number.isInteger(string)||!frets.length)throw Error('Choose a landing string with a playable note between E2 and E6.');
  const nearest=frets.reduce((a,b)=>Math.abs(c.tuning[string]+c.capo+b-last.midi)<Math.abs(c.tuning[string]+c.capo+a-last.midi)?b:a);
  const fret=Number(o.fretNumber??nearest);
  if(!frets.includes(fret))throw Error('Choose a fret on this string within the E2–E6 range.');
  return {tuning:copy(c.tuning),capo:c.capo,string,fret,midi:c.tuning[string]+c.capo+fret};
 }
 function landingReference(s,o){
  const p=landingPosition(s,o),length=Math.max(.5,s.creation.bpm/90);
  return {creation:{...s.creation,notes:[{id:'target',s:p.string,f:p.fret,t:0,d:length,v:.74,x:{}}],marks:[],comments:[]},length,position:p};
 }
 function landingHarmony(s,use,route,end){
  if(use==='none')return null;
  if(use==='markers'){
   const lane=L.read(s.creation.marks,s.offset,s.offset+end);
   if(lane.error)throw Error(lane.error);
   return lane.chords;
  }
  if(use==='chosen'){
   return (s.creation.lab?.progression||[]).filter(c=>c.beat<s.offset+end&&c.beat+c.duration>s.offset).map(c=>{
    const from=Math.max(s.offset,c.beat);
    return {...copy(c),beat:from-s.offset,duration:Math.min(c.beat+c.duration,s.offset+end)-from};
   });
  }
  if(!route?.length)return null;
  const proposed=route.filter(c=>c.beat<end).map(c=>({...copy(c),duration:Math.min(c.duration,end-c.beat)}));
  if(proposed.length)proposed.at(-1).duration=end-proposed.at(-1).beat;
  return proposed;
 }
 function generate(s,o={},history=[]){
  const pinned=o.family==='landing'&&o.destination==='fret';
  if(pinned&&!s.standard&&!s.nativePositions)s=source(s.creation,{line:s.line,ids:s.selected?s.events.map(e=>e.vault.id):null,keepPositions:true});
  const family=o.family||'mix',paced=family==='answer'&&o.method==='pace',modernAnswer=family==='answer'&&D&&(o.method==null||o.method==='mix'||Object.hasOwn(D.methods,o.method)),harmonySource=o.harmony||defaultHarmony(s.creation),chords=pinned&&harmonySource==='markers'?landingHarmony(s,harmonySource,null,s.length):harmonySource==='markers'||s.progression?.length||modernAnswer||paced||pinned||['mix','melody','fill','harmony','recolour','bridge','counter','texture'].includes(family)?chooseHarmony(s,o):null,events=s.events,options={key:+o.key||0,mode:o.mode||'major',seed:+o.seed||1,level:o.level||'balanced',groove:o.groove||'mixed',target:o.target==='free'?null:Number(o.target??0),fingering:{},exclude:history.map(h=>h.engine).filter(Boolean)},seen=new Set(history.map(h=>h.sound)),ideas=[];let notice='',baseMaterial;
  const thumb=family==='texture'&&o.method==='thumb-groove';
  const meeting=family==='counter'&&o.method==='gaps'&&o.replyEnding==='meet';
  const octave=family==='counter'&&o.method==='imitation'&&o.echoPitches==='octave';
  const pickupSearch=family==='bridge'&&Object.hasOwn(M.bridgePickups,o.space),triedPickups=new Set();
  const entrances=octave?(o.octaveEntry==null||o.octaveEntry==='compare'?[.25,.5,1,2]:[Number(o.octaveEntry)]):null;
  for(let attempt=0;attempt<(paced||meeting||thumb?1:entrances?.length??6)&&ideas.length<4;attempt++){const p={...options,chords,...(harmonySource==='markers'?{cycleLength:s.length}:{}),seed:options.seed+attempt*7919,exclude:[...options.exclude,...triedPickups,...ideas.map(r=>r.engineSignature).filter(Boolean)]};let b;
   if(family==='melody')b=M.melodyBranches(events,{...p,method:o.method||'mix',opening:o.opening||'first',landing:o.landing||'keep',maxLeap:+o.leap||7});
   else if(family==='rhythm')b=M.rhythmBranches(events,{...p,method:o.method||'mix',unit:+o.unit||.25,anchors:o.anchors||'both'});
   else if(paced)b=D.pacedAnswers(events,{...p,figure:o.paceFigure,contrast:o.paceContrast,pivot:o.pacePivot,gap:o.gap});
   else if(modernAnswer)b=D.answers(events,{...p,method:o.method||'mix',rhythm:o.answerRhythm||'related',target:o.target==null||o.target==='free'?null:Number(o.target),gap:Number(o.gap??.5),maxLeap:+o.leap||7});
   else if(['answer','section'].includes(family))b=M.motifBranches(events,{...p,form:family==='answer'?'call-answer':o.form||'repeat-grow',development:o.method||'mix',gap:Number(o.gap??.5)});
   else if(family==='fill')b=M.gapFills(events,{...p,method:o.method||'mix',gapIndex:+o.gapIndex||0,notes:+o.attacks||4,feel:o.fillGroove||o.groove||'mixed',approach:o.approach||'any',maxLeap:+o.leap||7,entry:+o.entry||0});
   else if(pinned)b=M.connectionRoutes(events,{...p,chords:null,steps:Number(o.attacks??4),approach:o.approach||'any',feel:o.fretFeel||'source',gap:Number(o.gap??.5),landingPosition:landingPosition(s,o),touch:o.fretTouch||'legato',bpm:s.creation.bpm});
   else if(family==='landing')b=M.connectionRoutes(events,{...p,steps:+o.attacks||4,approach:o.approach||'any',feel:o.groove||'mixed',gap:+o.gap||0,target:+o.target||0});
   else if(family==='counter')b=M.countermelodyIdeas(events,chords,{...p,method:o.method||'mix',density:o.density||'balanced',register:o.register||'below',bpm:s.creation.bpm,replyEnding:o.replyEnding,returnAt:o.returnAt,pickupTiming:o.pickupTiming,echoPitches:octave?'octave':'chord',entry:entrances?entrances[attempt]:Number(o.entry??.5)});
   else if(thumb)b=G.generate(s,chords,o);
   else if(family==='texture')b=M.textureIdeas(events,chords,{...p,method:o.method||'mix',density:o.density||'balanced',entry:+o.entry||0,reach:+o.reach||5,innerTiming:o.innerTiming,pulseTiming:o.pulseTiming,bpm:s.creation.bpm});
   else if(family==='recolour')b=M.recolourChord(events,chords,{...p,method:o.method||'mix',targetIndex:+o.chordIndex||0,palette:o.palette||'colour',bassMode:o.bass||'original',minimumSupport:+o.support||0});
   else if(family==='bridge')b=M.harmonyBridges(events,chords,{...p,method:o.method||'mix',targetIndex:+o.chordIndex||1,bpm:s.creation.bpm,space:o.space||'half',timing:'varied',minimumSupport:+o.support||0});
   else if(family==='harmony')b={ideas:M.harmonies(events,{...p,count:+o.chordCount||4,vocabulary:o.palette||'colour',intent:o.intent||'fit'}).filter(r=>M.recolourSignature(events,r.chords)!==M.recolourSignature(events,chords||[])).map(r=>({...M.writtenHarmony(events,r.chords,{previous:chords,key:p.key,mode:p.mode,title:r.profile?.title||'Another harmonic route'}),why:r.profile?.reason||'Another harmonic meaning for your own melody.'}))};
   else b=M.developIdeas(events,{...p,family:'mix'});
   notice=b.notice||notice;
   for(const candidate of b.ideas||[]){
    let r=candidate;
    if(pinned)r={...r,progression:landingHarmony(s,harmonySource,chords,M.span(r.events))};
    let sound=thumb?'thumb:'+r.signature+JSON.stringify(r.thumbGroove.slaps.map(n=>[n.t,n.v])):signature(r);
    if(pickupSearch&&r.signature)triedPickups.add(r.signature);
    if(seen.has(sound)||sound===signature({events,progression:chords}))continue;
    seen.add(sound);
    try{
     const accompany=!pinned&&(['harmony','recolour','bridge'].includes(family)||o.accompany===true);
     // The original chord voicings are identical in all four comparisons.
     if(!baseMaterial){
      const notes=events.filter(e=>e.midi!==null);
      const original=r.bridge?.pickup
       ? [...copy(events),...chordVoices(M.ringingStrings(notes,s.length,s.creation.bpm,{articulated:true}),chords)].sort((a,b)=>a.beat-b.beat||a.midi-b.midi)
       : material({events,progression:chords},{accompany});
      baseMaterial={events:original,progression:chords};
     }
     const base=baseMaterial;
     if(r.bridge?.pickup){
      r={...r,arrangement:arrangePickup(r,base.events,s)};
      sound='pickup:'+signature({events:r.arrangement.events,progression:[]});
      if(seen.has(sound))continue;
      seen.add(sound);
     }
     const creation=fromResult(s,r,{key:p.key,mode:p.mode,seed:p.seed,accompany,harmonySource});
     const audible={events:creation.notes.map(n=>({midi:n.x.thumbSlap?null:creation.tuning[n.s]+creation.capo+n.f,beat:n.t,duration:n.d,string:n.s,fret:n.f,role:n.x.role})),progression:r.progression||null};
     const delta=difference(base,audible);
     if(!delta.added.length&&!delta.removed.length)continue;
     ideas.push({...r,creation,audible,delta,engineSignature:r.signature||null,soundSignature:sound,source:base,
      originalCreation:fromResult(s,{events:base.events,progression:chords,title:'Original phrase',nativePositions:pinned,slapNotes:r.thumbGroove?.origin==='written'?r.thumbGroove.slaps:null},{key:p.key,mode:p.mode}),sourceSketch:s});
     if(ideas.length===4)break;
    }catch(e){notice=e.message;}
   }
  }
  if(pickupSearch&&ideas.length&&ideas.length<4)
   notice=ideas.length+' distinct playable pickup'+(ideas.length===1?' fits':'s fit')+' this melody and arrival. Change the approach or chord-tone support to hear more.';
  if(meeting||thumb)return {ideas,chords,source:s,notice};
  if(paced)return {ideas,chords,source:s,notice:notice||(ideas.length
   ? 'Compare the timings at one tempo. The two accent shifts keep the figure’s original length.'
   : 'These timings have already been compared. Choose another figure, contrast or turning note.')};
  if(octave&&ideas.length){
   const message=entrances.length===1?'One octave echo fits this entrance. Change the entrance to hear a different overlap.':
    (ideas.length===4?'All four entrances fit':ideas.length===1?'One entrance fits':ideas.length+' entrances fit')+' this phrase. Hear each with riff context to compare where the voices meet.';
   return{ideas,chords,source:s,notice:message};
  }
  return{ideas,chords,source:s,notice:ideas.length<4?notice||'These controls allow fewer fresh alternatives. Change the method or loosen a constraint.':''};
 }
 function excerpt(c,start=0,end=Infinity,{only=null}={}){const out=copy(c);out.notes=(only||out.notes).filter(n=>n.t<end&&n.t+n.d>start).map(n=>({...n,t:Math.max(start,n.t)-start,d:Math.min(end,n.t+n.d)-Math.max(start,n.t)})).filter(n=>n.d>=.01);out.marks=out.marks.filter(m=>m.t>=start&&m.t<end).map(m=>({...m,t:m.t-start}));out.comments=[];out.bars=Math.max(1,Math.ceil((Number.isFinite(end)?end-start:Math.max(1,...out.notes.map(n=>n.t+n.d)))/(out.ts[0]*4/out.ts[1])));return out;}
 // Hear just the approach pair and the written arrival, with their original spacing.
 function enclosureAudition(r) {
  if (r.gapFill?.method !== 'turn') return null;
  const c = r.creation, arrival = r.gapFill.right.event;
  const events = [...r.gapFill.events.slice(-2),arrival];
  const notes = events.map(e => c.notes.find(n => n.s===e.string && n.f===e.fret &&
    Math.abs(n.t-e.beat)<1e-7 && Math.abs(n.d-e.duration)<1e-7) ||
    c.notes.find(n => c.tuning[n.s]+c.capo+n.f===e.midi && Math.abs(n.t-e.beat)<1e-7 && Math.abs(n.d-e.duration)<1e-7));
  if (notes.some(note => !note)) return null;
  const start = events[0].beat, end = arrival.beat + Math.min(1,arrival.duration);
  return {creation:excerpt(c,start,end,{only:notes}),length:end-start};
 }
 // Find the lowest reference bass below the melody on a free string.
 function referenceBassPosition(notes,pc,span=Infinity){
  const blocked=new Set(notes.map(n=>n.s)),ceiling=notes.length?Math.min(...notes.map(n=>M.TUNING[n.s]+n.f)):89;
  const heldFrets=notes.filter(n=>n.f>0).map(n=>n.f);
  for(let midi=40+mod(pc-40);midi<ceiling;midi+=12){
   const positions=M.positions(midi).filter(p=>!blocked.has(p.string)&&
    (!p.fret||!heldFrets.length||Math.max(p.fret,...heldFrets)-Math.min(p.fret,...heldFrets)<=span));
   if(positions.length)return positions.sort((a,b)=>a.fret-b.fret)[0];
  }
  return null;
 }
 // A short reference for the actual bass under this part of the melody.
 function writtenBass(s,index,withPhrase=false){
  const route=chooseHarmony(s,{harmony:'markers'}),cell=route[index];
  if(!cell)throw Error('Choose a written chord in this passage.');
  const length=Math.min(2,cell.duration),start=cell.beat,end=start+length;
  const c=fromResult(s,{events:s.events,title:'Written bass'});
  const preview=excerpt(c,start,end),notes=withPhrase?preview.notes:[];
  const pc=cell.bass??cell.r,position=referenceBassPosition(notes,pc);
  if(!position)throw Error('This bass cannot sound below the selected notes on a free string. Hear the bass alone or select the upper melody.');
  preview.notes=[{id:'referenceBass',s:position.string,f:position.fret,t:0,d:length,v:.68,x:{role:'bass'}},...notes];
  return {creation:preview,length,name:chordName(cell),bass:M.NAMES[pc]};
 }
 function pulseHits(result) {
  if (!result.texture?.pulseTiming) return [];
  const grouped = new Map();
  for (const event of result.texture?.events || []) {
   if (!Number.isFinite(event.cueBeat)) continue;
   if (!grouped.has(event.cueBeat)) grouped.set(event.cueBeat,[]);
   grouped.get(event.cueBeat).push(event);
  }
  return [...grouped.values()];
 }
 function pulseAudition(result, index) {
  const events = pulseHits(result)[index];
  if (!events?.length) throw Error('Choose a chord hit from this take.');
  const c = result.creation, keys = new Set(events.map(e=>[e.string,e.fret,e.beat,e.role].join('/')));
  const notes = c.notes.filter(n=>keys.has([n.s,n.f,n.t,n.x.role].join('/')));
  const hit = events[0].cueBeat, release = Math.max(...notes.map(n=>n.t+n.d));
  const start = Math.max(0,hit-1,events[0].sourceBeat-.25);
  const end = Math.min(result.sourceSketch.length,release+.75);
  return {alone:excerpt(c,hit,release,{only:notes}),context:excerpt(c,start,end),
   aloneLength:release-hit,contextLength:end-start,start,end};
 }
 // Clip what the guitar actually sustains, including notes attacked before the comparison.
 function soundingExcerpt(creation,start,end,sourceNotes=creation.notes,gate=M.ringingStrings){
  const notes=[...sourceNotes].sort((a,b)=>a.t-b.t);
  const total=Math.max(end,...notes.map(n=>n.t+n.d))+8;
  const events=notes.map(n=>({beat:n.t,duration:n.d,string:n.s,vault:{x:n.x}}));
  const sounding=gate(events,total,creation.bpm,{articulated:true});
  const audible=notes.map((n,i)=>({...n,d:sounding[i].duration,x:{...n.x,stac:false,lr:false}}));
  return excerpt(creation,start,end,{only:audible});
 }
 // Hold the written landing pitches at matched levels. Even a bass that changes
 // a few milliseconds after the attack gets a usable ear-training reference.
 function paceLandings(r, sourceNote, replyNote) {
  const out = {landing:null, landingComparison:null};
  if (!sourceNote || !replyNote || !r.progression?.length) return out;
  const c = r.creation, beatsPerSecond = c.bpm / 60;
  const length = .65 * beatsPerSecond;
  function reference(note, chord) {
   const melody = {id:'landingMelody',s:note.s,f:note.f,t:0,d:length,v:.7,x:{role:'melody'}};
   const notes = [melody], pc = chord ? chord.bass ?? chord.r : null;
   if (chord) {
    const bass = referenceBassPosition([note],pc,3);
    if (!bass) return null;
    notes.unshift({id:'landingBass',s:bass.string,f:bass.fret,t:0,d:length,v:.52,x:{role:'bass'}});
   }
   const creation = {bpm:c.bpm,ts:[...c.ts],tone:c.tone,tuning:[...c.tuning],capo:c.capo,notes};
   return {creation,length,chord:chord ? chordName(chord) : null,bass:chord ? M.NAMES[pc] : null};
  }
  const chord = r.pace.landing.chord, answer = reference(replyNote,chord);
  if (!answer) return out;
  if (chord) out.landing = answer;
  const sourceChord = r.progression.find(ch => sourceNote.t >= ch.beat-1e-7 && sourceNote.t < ch.beat+ch.duration-1e-7);
  if ((sourceChord?.bass ?? sourceChord?.r) === (chord?.bass ?? chord?.r)) return out;
  const original = reference(sourceNote,sourceChord);
  if (!original) return out;

  const offset = length + .3 * beatsPerSecond;
  const second = answer.creation.notes.map(n => ({...n,id:'reply-'+n.id,t:offset}));
  out.landingComparison = {
   creation:{...original.creation,notes:[...original.creation.notes,...second]},length:offset+length,
   originalBass:original.bass,answerBass:answer.bass
  };
  return out;
 }
 // Slaps are attacks. Starting halfway into a saved hit must not trigger it again.
 function thumbClip(c,start,end,include=()=>true){
  const originalTimes=new Map(c.notes.filter(n=>n.x.thumbSlap).map(n=>[n.id,n.t]));
  const clip=soundingExcerpt(c,start,end,c.notes,M.replyGates);
  clip.notes=clip.notes.filter(n=>(!n.x.thumbSlap||originalTimes.get(n.id)>=start-1e-7)&&include(n));
  return clip;
 }
 function thumbAudition(r,index=null){
  const groove=r.thumbGroove,groups=groove?.groups;
  const subset=index===null?groups:[groups?.[index]];
  if(!subset?.length||!subset[0])throw Error('Choose a slap with a playable chord gesture.');
  const c=r.creation,first=subset[0].beat,end=subset.at(-1).end,start=Math.max(0,first-.5);
  const added=n=>n.x.role==='inner',addedNotes=c.notes.filter(n=>added(n)&&n.t>=first-1e-7&&n.t<end-1e-7);
  const firstString=Math.min(...addedNotes.map(n=>n.t));
  const lastSlap=groove.slaps.at(-1),grooveStart=index===null?groove.slaps[0].t:first;
  const grooveEnd=index===null?Math.max(end,Math.min(r.sourceSketch.length,lastSlap.t+Math.max(.07*c.bpm/60,lastSlap.d))):end;
  return {alone:thumbClip(c,firstString,end,added),aloneLength:end-firstString,
   groove:thumbClip(c,grooveStart,grooveEnd,n=>added(n)||n.x.thumbSlap),grooveLength:grooveEnd-grooveStart,
   context:thumbClip(c,start,end,()=>true),contextLength:end-start,
   original:thumbClip(r.originalCreation,start,end,()=>true),originalLength:end-start,full:copy(c),start,end};
 }
 function auditions(r){
  const c=r.creation,d=r.delta;
  if(r.thumbGroove)return thumbAudition(r);
  if(r.connection?.position){
   const route=r.connection.events,entry=route[0].beat,last=route.at(-1),end=last.beat+last.duration;
   const source=r.sourceSketch,at=source.events.at(-1).beat;
   const start=Math.max(0,source.length-1.5,Math.min(at,entry-.5));
   const alone=excerpt(c,entry,end,{only:c.notes.filter(n=>n.t>=entry-1e-7)});
   const penult=route.at(-2),endingStart=penult.beat;
   const handoff=soundingExcerpt(c,start,end,c.notes,M.replyGates),original=r.originalCreation;
   return {alone,aloneLength:end-entry,context:handoff,contextLength:end-start,
    original:soundingExcerpt(original,start,source.length,original.notes,M.replyGates),originalLength:source.length-start,
    ending:excerpt(c,endingStart,end,{only:c.notes.filter(n=>n.t>=endingStart-1e-7)}),endingLength:end-endingStart,full:copy(c),start,end};
  }
  if(r.meeting){
   const m=r.meeting,start=Math.max(m.leadBeat,m.gapStart-1),end=m.end;
   const clip=(creation,beat)=>soundingExcerpt(creation,beat,end,creation.notes,M.replyGates);
   const answer=c.notes.filter(n=>n.x.role==='countermelody');
   return {alone:excerpt(c,m.entry,end,{only:answer}),aloneLength:end-m.entry,
    context:clip(c,start),contextLength:end-start,
    original:clip(r.originalCreation,start),originalLength:end-start,
    meeting:clip(c,m.arrival),meetingLength:end-m.arrival,full:copy(c),start,end};
  }
  if(r.pace){
   const p=r.pace,entry=p.answerStart,end=entry+p.duration;
   const call=r.sourceSketch.events.filter(e=>e.midi!==null);
   const start=Math.max(call[0].beat,Math.min(call.at(-1).beat,r.sourceSketch.length-1));
   const reply=c.notes.filter(n=>n.x.role==='melody'&&n.t>=entry-1e-7);
   const motif=r.originalCreation.notes.filter(n=>n.x.role==='melody'&&n.t>=p.start-1e-7&&n.t<p.end-1e-7);
   return {alone:soundingExcerpt(c,entry,end,reply),aloneLength:p.duration,
    context:soundingExcerpt(c,start,end),contextLength:end-start,
    original:soundingExcerpt(r.originalCreation,p.start,p.end,motif),originalLength:p.end-p.start,
    ...paceLandings(r,motif.at(-1),reply.at(-1)),full:copy(c),start,end};
  }
  if(r.bridge?.pickup){
   const {entry,arrival,gapStart}=r.bridge.pickup;
   const start=Math.max(gapStart,entry-.5),end=arrival+Math.min(1,r.bridge.destination.duration);
   const pickupNotes=c.notes.filter(n=>n.x.role!=='melody'&&n.t>=entry-1e-7&&n.t<arrival-1e-7);
   return {alone:excerpt(c,entry,arrival,{only:pickupNotes}),context:soundingExcerpt(c,start,end),
    original:soundingExcerpt(r.originalCreation,start,end),full:copy(c),aloneLength:arrival-entry,
    originalLength:end-start,contextLength:end-start,start,end};
  }
  let start=Math.max(0,d.start-1),end=Math.max(start+.0625,Math.min(Math.max(...c.notes.map(n=>n.t+n.d)),d.end+1));
  if(r.gapFill){
   const {left,right}=r.gapFill;
   start=Math.min(start,left.event.beat);
   end=Math.max(end,right.event.beat+Math.min(1,right.event.duration));
  }else if(r.development?.echoPitches==='octave'){
   start=r.sourceSketch.events.find(e=>e.midi!==null).beat;
  }else if(r.development?.kind==='source-dialogue'){
   const call=r.sourceSketch.events.filter(e=>e.midi!==null);
   start=Math.min(start,call.at(-1).beat);
  }
  const added=new Set(d.added.map(tuple)),harmonic=d.harmony.length&&['written-harmony','recolour','harmony-bridge'].includes(r.development?.kind),notes=c.notes.filter(n=>harmonic?n.x.role!=='melody'&&d.harmony.some(w=>n.t<w.beat+w.duration&&n.t+n.d>w.beat):added.has(tuple({midi:c.tuning[n.s]+c.capo+n.f,beat:n.t,duration:n.d}))),changeStart=notes.length?Math.min(...notes.map(n=>n.t)):d.start,changeEnd=notes.length?Math.max(...notes.map(n=>n.t+n.d)):d.end,extended=d.start>=r.sourceSketch.length-1e-7,originalStart=extended?0:start,originalEnd=extended?r.sourceSketch.length:end;
  return{enclosure:enclosureAudition(r),alone:excerpt(c,changeStart,changeEnd,{only:notes}),context:excerpt(c,start,end),original:excerpt(r.originalCreation||c,originalStart,originalEnd),full:copy(c),aloneLength:changeEnd-changeStart,contextLength:end-start,originalLength:originalEnd-originalStart,start,end};
 }
 return{availableFrets,landingPosition,landingReference,thumbAudition,thumbClip,writtenSlaps:G?.writtenSlaps,thumbMeter:G?.meter,sanitizeNote,sanitize,techniques,source,signature,difference,chordVoices,material,branchName,fromResult,fromIdea,defaultHarmony,chooseHarmony,writtenBass,generate,excerpt,auditions,pulseHits,pulseAudition,changedEvents,chordName};
});
