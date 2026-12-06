/* Musical idea model. Shared by the editor, transformations, guitar tab and playback. */
((root,factory)=>{const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.GuitarLabRiffModel=api;})(typeof window!=='undefined'?window:null,()=>{
 'use strict';
 const mod=(x,n=12)=>(x%n+n)%n,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),copy=x=>JSON.parse(JSON.stringify(x));
 const TUNING=[40,45,50,55,59,64],NAMES=['C','D♭','D','E♭','E','F','F♯','G','A♭','A','B♭','B'],DEGREES=['1','♭2','2','♭3','3','4','♯4','5','♭6','6','♭7','7'];
 const MODES={major:[0,2,4,5,7,9,11],minor:[0,2,3,5,7,8,10],dorian:[0,2,3,5,7,9,10],mixolydian:[0,2,4,5,7,9,10],lydian:[0,2,4,6,7,9,11],harmonic:[0,2,3,5,7,8,11]};
 const QUALITIES={maj:[0,4,7],min:[0,3,7],dim:[0,3,6],aug:[0,4,8],sus2:[0,2,7],sus4:[0,5,7],'5':[0,7],'6':[0,4,7,9],m6:[0,3,7,9],'6/9':[0,4,7,9,14],add9:[0,4,7,14],madd9:[0,3,7,14],maj7:[0,4,7,11],m7:[0,3,7,10],'7':[0,4,7,10],m7b5:[0,3,6,10],dim7:[0,3,6,9],maj9:[0,4,7,11,14],m9:[0,3,7,10,14],'9':[0,4,7,10,14],'7sus4':[0,5,7,10],'7b9':[0,4,7,10,13],'7#9':[0,4,7,10,15]};
 const suffix={maj:'',min:'m',dim:'°',aug:'+',maj7:'maj7',m7:'m7',m7b5:'m7♭5',dim7:'°7'};
 const noteName=m=>NAMES[mod(m)]+(Math.floor(m/12)-1),degree=(m,key)=>DEGREES[mod(m-key)],chordName=c=>NAMES[mod(c.r)]+(suffix[c.q]??c.q);
 const rng=seed=>{let x=(+seed>>>0)||1;return()=>{x+=0x6D2B79F5;let t=x;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
 function validate(events){if(!Array.isArray(events)||!events.length||events.length>256)throw Error('Use between 1 and 256 notes or rests.');let prior=-1;for(const e of events){if(!e||!Number.isFinite(e.beat)||e.beat<0||e.beat>512||e.beat<prior||!Number.isFinite(e.duration)||e.duration<.0625||e.duration>32||(e.midi!==null&&(!Number.isInteger(e.midi)||e.midi<40||e.midi>88)))throw Error('That idea contains an invalid pitch or timing value.');prior=e.beat;}if(!events.some(e=>e.midi!==null))throw Error('Add at least one sounding note.');return true;}
 const span=events=>Math.max(0,...events.map(e=>e.beat+e.duration));
 function parse(text,{key=0,octave=4,duration=.5}={}){
  const words=String(text).trim().replace(/♯/g,'#').replace(/♭/g,'b').replace(/[′’]/g,"'").split(/[\s;]+/).filter(Boolean);if(!words.length)throw Error('Enter a few notes or degrees first.');if(words.length>128)throw Error('Start with up to 128 notes or rests.');let beat=0;
  const events=words.map((word,index)=>{const positioned=word.split('@');if(positioned.length>2)throw Error('Use at most one @start-beat for a note.');if(positioned.length===2){const at=Number(positioned[1]);if(!Number.isFinite(at)||at<0)throw Error('Start beats must be positive numbers or zero.');beat=at;}const parts=positioned[0].split(':');if(parts.length>2)throw Error('Use pitch:beats, for example 3:0.5.');const len=parts[1]===undefined?Number(duration):Number(parts[1]);if(!Number.isFinite(len)||len<.0625||len>16)throw Error('Durations must be between 0.0625 and 16 beats.');let token=parts[0],midi=null;
   if(!/^(r|rest|-)$/i.test(token)){let n=token.match(/^([A-Ga-g])([#b]?)(-?\d)?$/);if(n){const nat={C:0,D:2,E:4,F:5,G:7,A:9,B:11};midi=12*(Number(n[3]??octave)+1)+nat[n[1].toUpperCase()]+(n[2]==='#'?1:n[2]==='b'?-1:0);}else{n=token.match(/^([b#]?)(1[0-3]|[1-9])(['’,]*)$/);if(!n)throw Error('Unrecognised note “'+word+'”. Try 1 2 b3 5, or C4 D4 Eb4 G4.');const d=+n[2]-1,diat=[0,2,4,5,7,9,11];midi=12*(octave+1)+Number(key)+diat[d%7]+12*Math.floor(d/7)+(n[1]==='#'?1:n[1]==='b'?-1:0)+12*([...n[3]].filter(c=>c!==',').length-[...n[3]].filter(c=>c===',').length);}}
   if(midi!==null&&(midi<40||midi>88))throw Error('“'+word+'” falls outside this guitar editor’s E2–E6 range. Use a different octave.');const e={midi,beat,duration:len,velocity:.75,id:'n'+index};beat+=len;return e;
  });validate(events);return events;
 }
 function text(events,key=0,notation='degrees'){let cursor=0;return events.map(e=>{let p=e.midi===null?'r':notation==='notes'?noteName(e.midi):degree(e.midi,key);if(e.midi!==null&&notation!=='notes'){const root=60+Number(key),base=root+mod(e.midi-root),oct=Math.round((e.midi-base)/12);p+=oct>0?"'".repeat(oct):','.repeat(-oct);}const at=Math.abs(e.beat-cursor)>.001?'@'+Number(e.beat.toFixed(3)):'';cursor=e.beat+e.duration;return p+':'+Number(e.duration.toFixed(3))+at;}).join(' ');}

 function positions(midi,options={}){if(midi===null)return[];const min=Number(options.minFret??0),max=Number(options.maxFret??24),allowed={all:[0,1,2,3,4,5],top:[3,4,5],middle:[1,2,3,4],low:[0,1,2],single:[Number(options.string??4)]}[options.strings||'all']||[0,1,2,3,4,5];return allowed.map(string=>({string,fret:midi-TUNING[string]})).filter(x=>x.fret>=min&&x.fret<=max&&(!options.noOpen||x.fret!==0));}
 function finger(events,options={}){validate(events);const sounding=events.filter(e=>e.midi!==null);let layers=[];for(let i=0;i<sounding.length;i++){const e=sounding[i],pos=positions(e.midi,options);if(!pos.length)throw Error(noteName(e.midi)+' cannot be played with those string/fret limits. Widen the range.');const layer=pos.map(p=>{const base=p.fret===0?(options.preferOpen?-1:0):Math.abs(p.fret-(+options.position||5))*.12;let cost=base,prev=-1;if(i){cost=Infinity;layers[i-1].forEach((a,j)=>{const transition=Math.abs(a.fret-p.fret)*.9+Math.abs(a.string-p.string)*1.1+(Math.abs(a.fret-p.fret)>5?3:0);const c=a.cost+transition+base;if(c<cost){cost=c;prev=j;}});}return{...p,cost,prev};});layers.push(layer);}let j=layers.at(-1).reduce((best,p,i,a)=>p.cost<a[best].cost?i:best,0),choices=[];for(let i=layers.length-1;i>=0;i--){choices[i]=layers[i][j];j=choices[i].prev;}let i=0;return events.map(e=>e.midi===null?{...e,string:null,fret:null}:{...e,string:choices[i].string,fret:choices[i++].fret});}
 function scaleIndex(m,key,mode){const scale=MODES[mode]||MODES.major;let best={index:0,distance:Infinity};for(let i=-14;i<35;i++){const pitch=60+Number(key)+12*Math.floor(i/7)+scale[mod(i,7)],distance=Math.abs(pitch-m);if(distance<best.distance)best={index:i,distance};}return best.index;}
 const scalePitch=(i,key,mode)=>60+Number(key)+12*Math.floor(i/7)+(MODES[mode]||MODES.major)[mod(i,7)];
 const fitRange=m=>{while(m<40)m+=12;while(m>88)m-=12;return m;};
 function variation(events,kind,{key=0,mode='major',seed=1,target=0}={}){validate(events);let out=copy(events),why='',rand=rng(seed),sounding=out.filter(e=>e.midi!==null),first=sounding[0].midi;
  if(kind==='answer'){const answer=copy(events),total=span(events);answer.forEach((e,i)=>{e.beat+=total;if(e.midi!==null&&i>=answer.length/2)e.midi=fitRange(scalePitch(scaleIndex(e.midi,key,mode)-1,key,mode));});const end=answer.filter(e=>e.midi!==null).at(-1);end.midi=nearestPc(end.midi,Number(key));out=out.concat(answer);why='Repeated the question, lowered the second half, and settled the answer on the tonic.';}
  else if(kind==='sequence'){const amount=rand()<.5?1:2;out.forEach(e=>{if(e.midi!==null)e.midi=fitRange(scalePitch(scaleIndex(e.midi,key,mode)+amount,key,mode));});why='Moved the contour '+amount+' scale step'+(amount>1?'s':'')+' through the current mode.';}
  else if(kind==='invert'){const centre=scaleIndex(first,key,mode);out.forEach(e=>{if(e.midi!==null)e.midi=fitRange(scalePitch(2*centre-scaleIndex(e.midi,key,mode),key,mode));});why='Kept the first pitch and reflected the contour: upward movement now answers downward.';}
  else if(kind==='reverse'){const pitches=out.map(e=>e.midi).reverse();out.forEach((e,i)=>e.midi=pitches[i]);why='Reversed the pitch order while retaining the original timing.';}
  else if(kind==='rhythm'){let beat=0;out.forEach((e,i)=>{e.duration=[.75,.25,.5,.5][mod(i+Number(seed),4)];e.beat=beat;beat+=e.duration;});why='Kept the exact pitch order and changed the durations into a contrasting rhythmic cell.';}
  else if(kind==='syncopate'){out.forEach((e,i)=>{if(i%2){e.beat+=.25;e.duration=Math.max(.125,e.duration-.25);}else if(i+1<out.length)e.duration=Math.max(.125,e.duration-.125);});why='Delayed alternate attacks by a sixteenth-note subdivision, creating a push against the pulse.';}
  else if(kind==='space'){out.forEach((e,i)=>{if(i%3===1)e.midi=null;});why='Replaced some interior notes with rests, leaving the phrase’s timing and ending intact.';}
  else if(kind==='stretch'){out.forEach(e=>{e.beat*=2;e.duration*=2;});why='Doubled the durations so the same idea has more room to breathe.';}
  else if(kind==='compress'){out.forEach(e=>{e.beat/=2;e.duration=Math.max(.0625,e.duration/2);});why='Halved the durations, turning the idea into a more compact gesture.';}
  else if(kind==='register'){const change=first>67?-12:12;out.forEach(e=>{if(e.midi!==null)e.midi=fitRange(e.midi+change);});why='Moved the phrase by an octave; its interval identity is retained.';}
  else if(kind==='ending'){const last=sounding.at(-1),pc=mod(Number(key)+Number(target));last.midi=nearestPc(last.midi,pc);if(sounding.length>1){const before=sounding.at(-2);before.midi=fitRange(last.midi+(rand()<.5?-2:2));}why='Kept the opening and aimed the final two notes at '+DEGREES[mod(target)]+' of the key.';}
  else if(kind==='ornament'){out=out.flatMap((e,i)=>{if(e.midi===null||e.duration<.5||i%3!==1)return[e];return[{...e,midi:fitRange(scalePitch(scaleIndex(e.midi,key,mode)-1,key,mode)),duration:e.duration/3},{...e,beat:e.beat+e.duration/3,duration:e.duration*2/3,articulation:'hammer'}];});why='Approached selected notes from a scale neighbour, then resolved to the original melody.';}
  else throw Error('Choose a supported variation.');
  out=out.sort((a,b)=>a.beat-b.beat).map((e,i)=>({...e,id:'n'+i}));validate(out);return{events:out,why,kind};
 }
 function nearestPc(m,pc){const candidates=[-24,-12,0,12,24].map(o=>m+mod(pc-m)+o).filter(x=>x>=40&&x<=88);return candidates.sort((a,b)=>Math.abs(a-m)-Math.abs(b-m))[0];}
 function lead(events,target,{key=0,mode='major',steps=4,approach='scale'}={}){validate(events);const out=copy(events),last=out.filter(e=>e.midi!==null).at(-1),goal=nearestPc(last.midi,mod(Number(key)+Number(target)));let beat=span(events),prev=last.midi;for(let i=1;i<=steps;i++){let midi;if(i===steps)midi=goal;else if(i===steps-1&&approach==='chromatic')midi=goal-1;else{const a=scaleIndex(last.midi,key,mode),b=scaleIndex(goal,key,mode);midi=scalePitch(Math.round(a+(b-a)*i/steps),key,mode);if(midi===prev&&i<steps-1)midi=scalePitch(scaleIndex(midi,key,mode)+(i%2?1:-1),key,mode);}out.push({midi:fitRange(midi),beat,duration:i===steps?1:.5,velocity:.72});beat+=i===steps?1:.5;prev=midi;}return{events:out,why:'Kept your complete idea and added a '+steps+'-note route into '+DEGREES[mod(target)]+'. '+(approach==='chromatic'?'The final approach is a semitone below the destination.':'The approach follows the selected scale.')};}
 function chordToneRole(chord,pc){const iv=mod(pc-chord.r),q=String(chord.q||''),formula=Array.isArray(QUALITIES[q])?QUALITIES[q]:chord.intervals||[],interval=formula.filter(i=>mod(i)===iv).at(-1),labels={0:'1',1:'♭2',2:'2',3:'♭3',4:'3',5:'4',6:'♭5',7:'5',8:'♯5',9:'6',10:'♭7',11:'7',13:'♭9',14:'9',15:'♯9',17:'11',18:'♯11',20:'♭13',21:'13'};
  // Older imported routes can have pitch classes and a quality, without intervals.
  const inferred=iv===6&&q.includes('#11')?'♯11':iv===6&&q.includes('b5')?'♭5':iv===8&&q.includes('b13')?'♭13':iv===9&&q.includes('13')?'13':iv===5&&q.includes('11')&&!q.includes('sus4')?'11':iv===1&&q.includes('b9')?'♭9':iv===3&&q.includes('#9')?'♯9':iv===2&&(/9|11|13/.test(q)||q==='quintal')&&!q.includes('sus2')?'9':DEGREES[iv];
  return q==='dim7'&&iv===9?'♭♭7':labels[interval]??inferred;
 }
 const gapFillMethods={path:'Connect with mode notes',turn:'Circle the next note',fragment:'Recall an earlier fragment',chord:'Visit the chosen chord tones'};
 function melodyGaps(events){
  validate(events);const notes=events.map((event,index)=>({event,index})).filter(x=>x.event.midi!==null).sort((a,b)=>a.event.beat-b.event.beat||b.event.midi-a.event.midi),gaps=[];let left=notes[0],end=left.event.beat+left.event.duration;
  for(const item of notes.slice(1)){const e=item.event;if(e.beat>end+1e-7){if(e.beat-end>=.125-1e-7)gaps.push({id:left.index+':'+item.index+':'+end+':'+e.beat,start:end,end:e.beat,left:copy(left),right:copy(item)});left=item;end=e.beat+e.duration;}else if(e.beat+e.duration>end+1e-7||Math.abs(e.beat+e.duration-end)<1e-7&&e.midi>left.event.midi){left=item;end=e.beat+e.duration;}}
  return gaps;
 }
 function gapFillSignature(result){return recolourSignature(result.events,result.progression||[]);}
 // Take the most recent attacks, counting a simultaneous grip as one pulse.
 function leadInCell(earlier,count){
  const attacks=[];
  for(const {event} of earlier){
   const last=attacks.at(-1);
   if(last && Math.abs(last.beat-event.beat)<1e-7){
    if(event.duration>last.duration)attacks[attacks.length-1]=event;
   }else attacks.push(event);
  }
  const phrase=attacks.slice(-count);
  if(phrase.length<2)return null;
  return phrase.map((event,i)=>{
   const spacing=phrase[i+1]?phrase[i+1].beat-event.beat:event.duration;
   const touch=event.vault?.x||{};
   const velocity=(event.velocity??.75)*(touch.acc===2?1.6:touch.acc?1.32:1)*(touch.ghost ? .35 : 1);
   return {spacing,gate:Math.min(1,event.duration/spacing),velocity:Math.max(.05,Math.min(1,velocity))};
  });
 }
 // Plan the last two notes first so that the written landing completes an enclosure.
 function planEnclosure(earlier, left, target, modePool, endings, count, leap, approach) {
  // Follow the top pitch at each attack, including a melody played over a longer-held note.
  const attacks = new Map();
  for (const {event} of earlier) {
   if (!attacks.has(event.beat) || attacks.get(event.beat) < event.midi) {
    attacks.set(event.beat, event.midi);
   }
  }
  const line = [...attacks].sort((a,b) => a[0] - b[0]).map(entry => entry[1]);
  const lastPitch = line.at(-1);
  const steps = line.slice(1).map((midi,i) => midi - line[i]).filter(step => step !== 0);
  const lastStep = steps.at(-1) || 0;
  const direction = Math.sign(lastStep || target - lastPitch);
  const prefixLength = count - 2;
  const prefixPool = modePool.filter(pitch => pitch !== target);
  const pairs = [];
  for (const last of endings) {
   const side = Math.sign(last - target);
   if (Math.abs(last - target) > 3 || (approach === 'any' && direction && side !== -direction)) continue;
   // Enclose with the nearest playable mode neighbour on the other side.
   const first = modePool.filter(pitch => Math.sign(pitch - target) === -side && Math.abs(pitch - target) <= 3)
    .sort((a,b) => Math.abs(a-target) - Math.abs(b-target))[0];
   if (first === undefined || Math.abs(first-last) > leap) continue;
   // Work backwards so every prefix position can still reach the enclosure.
   const reachable = Array(prefixLength + 1);
   reachable[prefixLength] = [first];
   for (let i = prefixLength - 1; i >= 0; i--) {
    reachable[i] = prefixPool.filter(pitch => reachable[i+1].some(next => Math.abs(pitch-next) <= leap));
   }
   if (reachable[0].some(pitch => Math.abs(pitch-left.midi) <= leap)) pairs.push({first,last,reachable});
  }
  return {pairs,steps,lastStep,lastPitch};
 }

 function writeEnclosure(plan, left, count, leap, attempt, pick) {
  const pair = pick(plan.pairs), pitches = [], prefixLength = count - 2;
  const gestures = ['recall','reflect','walk'];
  const gesture = gestures[attempt % gestures.length];
  for (let i = 0; i < prefixLength; i++) {
   const previous = pitches.at(-1) ?? left;
   const toward = (pair.first - previous) / (prefixLength - i + 1);
   const steps = plan.steps;
   const step = steps.length ? steps[mod(steps.length-prefixLength+i,steps.length)] : toward;
   const desired = previous + (gesture === 'walk' ? toward : (gesture === 'reflect' ? -step : step));
   const reachable = pair.reachable[i].filter(pitch => Math.abs(pitch-previous) <= leap);
   const moving = reachable.filter(pitch => pitch !== previous && (i < prefixLength-1 || pitch !== pair.first));
   const options = moving.length ? moving : reachable;
   const score = pitch => Math.abs(pitch-desired) + .25 * Math.abs(pitch-(previous+toward)) + (pitch===previous ? 1 : 0);
   options.sort((a,b) => score(a) - score(b) || a-b);
   pitches.push(pick(options.filter(p => score(p) <= score(options[0]) + .75)));
  }
  return [...pitches, pair.first, pair.last];
 }
 function describeEnclosure(plan, pitches, target, followLead) {
  const resolution = [...pitches.slice(-2), target].map(noteName).join(' → ');
  const summary = resolution + '. The last two fill notes surround your written landing.';
  if (!followLead) return summary;
  if (plan.lastStep) {
   const motion = plan.lastStep > 0 ? 'rise' : 'fall';
   return summary + ' The final step follows the ' + motion + ' from ' +
    noteName(plan.lastPitch-plan.lastStep) + ' to ' + noteName(plan.lastPitch) + ' before the gap.';
  }
  if (plan.lastPitch === target) return summary + ' The lead-in stays on the landing pitch, so either direction can resolve it.';
  return summary + ' The lead-in stays on ' + noteName(plan.lastPitch) + '. The final step moves ' +
   (target > plan.lastPitch ? 'up' : 'down') + ' toward the written arrival.';
 }
 function enclosureTitle(pitches, slots, arrival, language) {
  const line = pitches.map(noteName).join('–') + ' into ' + noteName(arrival.midi);
  if (language === 'lead-in') return line + ' · riff rhythm';
  const spans = slots.map((slot,i) => (slots[i+1]?.beat ?? arrival.beat) - slot.beat);
  const shortest = Math.min(...spans), longest = Math.max(...spans);
  let pattern = 'even';
  if (longest-shortest > 1e-6) {
   const middle = (shortest+longest)/2;
   const lengths = spans.map(span => span < middle ? 'short' : 'long');
   // Name the repeating cell once, even for a six- or eight-note pickup.
   const period = lengths.findIndex((_,i) => lengths.every((value,j) => value === lengths[j%(i+1)])) + 1;
   pattern = lengths.slice(0,period).join('–');
  }
  const gate = slots[0].duration/spans[0];
  const release = gate < .65 ? 'staccato' : gate < .9 ? 'detached' : 'held';
  return line + ' · ' + pattern + ', ' + release;
 }
 function gapFills(events,options={}){
  validate(events);const {key=0,mode='major',gapIndex=0,method='mix',notes=4,feel='mixed',approach='any',entry=0,maxLeap=7,seed=1,fingering={}}=options,n=Number(notes),tonic=Number(key),index=Number(gapIndex),delay=Number(entry),leap=Number(maxLeap),eps=1e-7;
  if(!Number.isInteger(tonic)||tonic<0||tonic>11||!Object.hasOwn(MODES,mode)||method!=='mix'&&!Object.hasOwn(gapFillMethods,method)||!Number.isInteger(n)||n<2||n>8||!['mixed','straight','syncopated','lilt','space','lead-in'].includes(feel)||!['any','scale','below','above'].includes(approach)||![0,.25,.5].includes(delay)||![5,7,12].includes(leap)||!Number.isFinite(Number(seed)))throw Error('Choose supported fill notes, method, rhythm, entry, approach and leap limits.');
  const source=copy(events),gaps=melodyGaps(source);if(!gaps.length)return{ideas:[],notice:'No internal sounding gap is available. Shorten a note or add a rest between two entries, or use a connection after the ending.'};if(!Number.isInteger(index)||index<0||index>=gaps.length)throw Error('Choose a gap in the current melody.');
  const gap=gaps[index],left=gap.left.event,right=gap.right.event,start=gap.start,end=gap.end,first=start+(end-start)*delay,chords=copy(options.chords||null);
  if(chords&&(!Array.isArray(chords)||chords.length>512||chords.some((c,i)=>!c||!Number.isInteger(c.r)||c.r<0||c.r>11||typeof c.q!=='string'||!Array.isArray(c.pcs)||!c.pcs.length||c.pcs.some(pc=>!Number.isInteger(pc)||pc<0||pc>11)||!Number.isFinite(c.beat)||c.beat<0||!Number.isFinite(c.duration)||c.duration<=0||c.bass!=null&&(!Number.isInteger(c.bass)||c.bass<0||c.bass>11)||i&&chords[i-1].beat+chords[i-1].duration>c.beat+eps)))throw Error('Choose a valid, non-overlapping harmonic route before writing a fill against it.');
  const retained=[];for(const e of source){if(e.midi!==null||e.beat>=end-eps||e.beat+e.duration<=start+eps){retained.push(copy(e));continue;}for(const [at,until,tail]of [[e.beat,Math.min(start,e.beat+e.duration),false],[Math.max(end,e.beat),e.beat+e.duration,true]])if(until-at>eps){if(until-at<.0625-eps)return{ideas:[],notice:'A rest crossing this gap would leave a fragment shorter than 1/16 beat. Adjust that rest boundary first; your source is unchanged.'};retained.push({...copy(e),beat:at,duration:until-at,...(tail&&e.id?{id:e.id+'-gap-tail'}:{})});}}
  if(retained.length+n>256)return{ideas:[],notice:'This fill would exceed 256 events. Use fewer fill notes or a shorter source.'};
  if((end-first)/n<.0625-eps)return{ideas:[],notice:'Those notes do not fit inside this gap after the selected entry. Use fewer notes or an earlier entry.'};
  if(method==='fragment'&&n<3)return{ideas:[],notice:'Recalling a fragment needs at least three fill notes: two source-derived notes and a final approach.'};
  if(method==='chord'&&!chords?.length)return{ideas:[],notice:'Choose harmony before a chord-tone fill, or try mode notes, a turn or a source fragment.'};
  const random=rng(seed),pick=a=>a[Math.floor(random()*a.length)],pool=Array.from({length:49},(_,i)=>40+i),inside=m=>MODES[mode].includes(mod(m-tonic)),guitarPool=pool.filter(m=>positions(m,fingering).length),modePool=guitarPool.filter(inside),lower=modePool.filter(m=>m<right.midi).sort((a,b)=>b-a),upper=modePool.filter(m=>m>right.midi),approaches=approach==='below'?[right.midi-1]:approach==='above'?[right.midi+1]:approach==='scale'?[lower[0],upper[0]]:[lower[0],upper[0],right.midi-1,right.midi+1],endings=[...new Set(approaches)].filter(m=>Number.isInteger(m)&&m>=40&&m<=88&&m!==right.midi&&Math.abs(m-right.midi)<=leap&&positions(m,fingering).length),names=Object.keys(gapFillMethods),order=method==='mix'?names.map((_,i)=>names[mod(Math.trunc(Number(seed))+i,names.length)]):[method],pools=new Map(order.map(name=>[name,[]])),seen=new Set([gapFillSignature({events:source,progression:chords}),...(options.exclude||[])]),generated=new Set(seen),earlier=source.map((e,i)=>({event:e,index:i})).filter(x=>x.event.midi!==null&&x.event.beat+x.event.duration<=start+eps);
  const leadCell=feel==='lead-in'?leadInCell(earlier,n):null;
  if(feel==='lead-in'&&!leadCell)return{ideas:[],notice:'Borrowing the lead-in needs two distinct attacks before this gap. Choose a later gap or another rhythmic language.'};
  let leadSlots=null;
  if(leadCell){
   const cycle=Array.from({length:n},(_,i)=>leadCell[i%leadCell.length]);
   const scale=(end-first)/cycle.reduce((sum,pulse)=>sum+pulse.spacing,0);
   let at=first;
   leadSlots=cycle.map(pulse=>{
    const span=pulse.spacing*scale,slot={beat:at,duration:span*pulse.gate,velocity:pulse.velocity};
    at+=span;
    return slot;
   });
   if(leadSlots.some(e=>e.duration<.0625||e.duration>32))return{ideas:[],notice:'The borrowed rhythm has a note too short or long for this gap. Change the note count, entry or gap.'};
  }
  if(!endings.length)return{ideas:[],notice:'No approach note fits the selected mode, leap or guitar limits. Widen the range or choose another approach.'};
  const enclosure = order.includes('turn') ? planEnclosure(earlier,left,right.midi,modePool,endings,n,leap,approach) : null;
  if (method === 'turn' && !enclosure.pairs.length) return {ideas:[],notice:'A two-sided enclosure needs a reachable neighbour above and below this landing. Try another approach direction, a wider leap, a different gap or more connecting notes.'};
  const support=(slot,midi)=>{const context=melodyContext({...slot,midi},chords,tonic);return context.covered>=slot.duration-eps&&context.segments.every(s=>s.chord.pcs.includes(mod(midi)));},near=(values,desired,previous)=>values.filter(m=>Math.abs(m-previous)<=leap).sort((a,b)=>Math.abs(a-desired)-Math.abs(b-desired)).slice(0,4);
  for(let attempt=0;attempt<320;attempt++){
   const kind=order[attempt%order.length];if(pools.get(kind).length>=12||kind==='turn'&&!enclosure.pairs.length||kind==='fragment'&&(n<3||earlier.length<2)||kind==='chord'&&!chords?.length)continue;
   const language=feel==='mixed'?['straight','syncopated','lilt','space'][Math.floor(attempt/order.length)%4]:feel;
   let slots=leadSlots;
   if(!slots){
    const weights={straight:[1],syncopated:[1.5,.5,.5,1.5],lilt:[1.5,.5],space:[1,2,1,2]}[language];
    const rotation=Math.floor(random()*weights.length);
    const cell=Array.from({length:n},(_,i)=>weights[(i+rotation)%weights.length]);
    const unit=(end-first)/cell.reduce((a,b)=>a+b,0),release=language==='space'?.5:pick([.75,1]);
    let beat=first;
    slots=cell.map(weight=>{
     const length=unit*weight,slot={beat,duration:length*release,velocity:.68};
     beat+=length;
     return slot;
    });
   }
   const turn = kind === 'turn' ? writeEnclosure(enclosure,left.midi,n,leap,Math.floor(attempt/order.length),pick) : null;
   const before=turn ? turn.at(-1) : pick(endings);
   const added=slots.map((slot,i)=>({id:'gap-'+seed+'-'+attempt+'-'+i,midi:before,...slot}));
   if(added.some(e=>e.duration<.0625-eps||e.duration>32||e.beat>512))continue;
   const pitches=turn ? turn.slice(0,-1) : [];let fragment=null;
   if(kind==='fragment'){
    const size=Math.min(n-1,earlier.length,pick([2,3])),offset=Math.floor(random()*(earlier.length-size+1)),germ=earlier.slice(offset,offset+size),base=pick(near(guitarPool,left.midi,left.midi));if(base===undefined)continue;
    pitches.push(...germ.map(x=>base+x.event.midi-germ[0].event.midi));fragment={sourceIndices:germ.map(x=>x.index),original:germ.map(x=>copy(x.event)),count:size,transpose:base-germ[0].event.midi};
   }
   for(let i=pitches.length;i<n-1;i++){
    const previous=pitches.at(-1)??left.midi,desired=left.midi+(before-left.midi)*(i+1)/n;
    let choices=kind==='chord'?guitarPool.filter(m=>support(added[i],m)):modePool;
    choices=near(choices,desired,previous);if(!choices.length)break;pitches.push(pick(choices));
   }
   pitches.push(before);if(pitches.length!==n||new Set(pitches).size<2||pitches.some((m,i)=>!Number.isInteger(m)||m<40||m>88||i<n-1&&(kind==='path'||kind==='turn'||kind==='fragment'&&i>=fragment.count)&&!inside(m)||!positions(m,fingering).length||Math.abs(m-(i?pitches[i-1]:left.midi))>leap)||Math.abs(pitches.at(-1)-right.midi)>leap)continue;
   if(kind==='chord'&&pitches.slice(0,-1).some((m,i)=>!support(added[i],m)))continue;
   added.forEach((e,i)=>e.midi=pitches[i]);let placed;try{placed=finger(added,{...fingering,position:left.fret??fingering.position});}catch{continue;}
   const line=retained.concat(placed).sort((a,b)=>a.beat-b.beat||(a.midi??-1)-(b.midi??-1));try{validate(line);}catch{continue;}
   const actualApproach=before===right.midi-1?'Semitone from below':before===right.midi+1?'Semitone from above':'Nearby note from the selected mode',reasons={path:'Notes from your selected mode connect the released note to the next entry.',turn:turn ? describeEnclosure(enclosure,turn,right.midi,approach==='any') : '',fragment:'The first '+fragment?.count+' notes keep the exact semitone contour of an earlier part of your own idea, transposed '+(fragment?.transpose||0)+' semitone'+(Math.abs(fragment?.transpose||0)===1?'':'s')+'. A new ending leads into the fixed arrival.',chord:'Every fill note before the final approach belongs to the chosen harmony throughout its full sustain. The approach may add a deliberate tension.'},result={events:line,progression:copy(chords),arrangement:null,title:turn ? enclosureTitle(pitches,slots,right,language) : gapFillMethods[kind]+' · '+n+'-note fill',kept:'Every original sounding note, timing value and guitar position; all outside silence and the exact chosen harmony',changed:n+' new notes inside beats '+Number((start+1).toFixed(3))+'–'+Number((end+1).toFixed(3))+'; rests inside this gap are rewritten',why:reasons[kind]+' '+(leadCell?'The fill fits the spacing, releases and emphasis of the preceding '+leadCell.length+' attacks into the available silence. ':'')+actualApproach+' into '+noteName(right.midi)+' at its original beat. '+(delay?'The first '+Math.round(delay*100)+'% of the gap stays empty.':'The fill begins when the previous note releases.'),gapFill:{method:kind,gapIndex:index,id:gap.id,start,end,left:copy(gap.left),right:copy(gap.right),entry:first,events:copy(placed),original:copy(source),language,approach:actualApproach,fragment},development:{family:'fill',label:gapFillMethods[kind],kind:'gap-fill',method:kind,gapIndex:index,gapId:gap.id,notes:n,feel,approach,entry:delay,maxLeap:leap,key:tonic,mode,seed:Number(seed),attempt}};
   const signature=gapFillSignature(result);if(generated.has(signature))continue;generated.add(signature);result.signature=signature;pools.get(kind).push(result);
  }
  const ideas=[];for(let round=0;round<12&&ideas.length<4;round++)for(const name of order){const result=pools.get(name)[round];if(result){ideas.push(result);if(ideas.length===4)break;}}
  return{ideas,notice:ideas.length<4&&method==='turn'?'These settings have fewer distinct enclosures. Change the rhythmic language, approach direction or number of notes to hear more.':ideas.length<4?'Fewer fresh fills fit this gap, approach and guitar range. Try fewer notes, an earlier entry, another method or a wider leap. Fragment fills need earlier material; chord-tone fills need chosen harmony.':''};
 }
 // A chord supplies one rhythmic cue and one note of melodic contour.
 function connectionAttacks(notes){
  const upper=new Map();
  for(const note of notes)if(!upper.has(note.beat)||upper.get(note.beat).midi<note.midi)upper.set(note.beat,note);
  return [...upper.values()];
 }
 function connectionRhythm(events,bpm) {
  const notes=events.filter(e=>e.midi!==null);
  const tail=connectionAttacks(replyGates(notes,span(events),bpm)).slice(-4),last=tail.at(-1);
  const cells=tail.slice(0,-1).map((note,i)=>({note,step:tail[i+1].beat-note.beat}));
  if(!cells.length)cells.push({note:last,step:clamp(last.duration/2,.25,1)});
  const minBeat=Math.max(.0625,.065*bpm/60),shortest=Math.min(...cells.map(c=>c.step));
  const longest=Math.max(...cells.map(c=>c.step)),scale=Math.max(minBeat/shortest,Math.min(1,4/longest));
  if(longest*scale>4+1e-7)throw Error('The last attacks mix a very long delay with very short notes. Choose an even pulse or select a shorter figure.');
  return {cells:cells.map(({note,step})=>{
   const spacing=step*scale,written=Math.min(step,note.duration)*scale;
   return {spacing,gate:clamp(written,.0625,spacing),velocity:note.velocity??.72,
    accent:note.vault?.x?.acc,ghost:note.vault?.x?.ghost};
  }),single:tail.length===1,scale,last};
 }

 // Four routes to one sounding pitch: a run, an enclosure, a sequence or an early arrival.
 function fretApproachPitches(germ,goal,before,count,profile,key,mode,variant){
  const index=m=>scaleIndex(m,key,mode),pitch=i=>scalePitch(i,key,mode);
  const last=germ.at(-1).midi,from=index(last),to=index(before),home=index(goal);
  const up=before<goal?1:-1,limit=count-2,indices=germ.map(n=>index(n.midi));
  const steps=indices.slice(1).map((v,i)=>v-indices[i]);
  if(profile===1){
   const across=home+up*(variant%2?2:1);
   const lead=Array.from({length:limit},(_,i)=>Math.round(from+(across-from)*(i+1)/limit));
   // A nearby destination can leave spare attacks. Turn around the repeated pitch
   // in the direction of the riff's last motion, keeping the final enclosure intact.
   const motion=Math.sign(steps.findLast(step=>step!==0))||up;
   for(let i=lead.length-2;i>=0;i--){
    if(lead[i]!==lead[i+1])continue;
    let side=variant%4<2?motion:-motion;
    if(lead[i+2]===lead[i]+side)side=-side;
    const neighbour=pitch(lead[i]+side);
    if(neighbour<40||neighbour>88)side=-side;
    lead[i]+=side;
   }
   return lead.map(pitch);
  }
  const sequence=Array(limit);
  let landing=to;
  for(let i=limit-1;i>=0;i--){
   const offset=limit-1-i;
   const step=steps.length?steps[mod(steps.length-1-offset,steps.length)]:up;
   landing-=clamp(step,-4,4);sequence[i]=landing;
  }
  return Array.from({length:limit},(_,i)=>{
   const left=limit-i,frac=(i+1)/(limit+1);
   const walk=Math.abs(to-from)>limit+1?Math.round(from+(to-from)*frac):to-up*left;
   if(profile===0)return pitch(walk+(variant&&i===0?-up:0));
   if(profile===2){
    if(steps.some(Boolean))return pitch(sequence[i]+(variant&&i===0?-up:0));
    return i%2===0?last:pitch(walk+up);
   }
   if(i===0)return goal;
   const side=variant%2?-up:up,arc=Math.min(i,limit-i,3);
   return pitch(home+side*arc);
  });
 }

 // Choose the whole path back from a physical landing. Positions use the riff's tuning.
 function fingerToLanding(notes,previous,target,touch,bpm) {
  const starts=Number.isInteger(previous.string)?[previous]:target.tuning.map((open,string)=>({string,fret:previous.midi-open-target.capo})).filter(p=>p.fret>=0&&p.fret<=24);
  let layer=starts.map(position=>({position,cost:0,path:[],pickBeat:previous.beat,low:Infinity,high:0}));
  for(let i=0;i<notes.length;i++){
   const note=notes[i],before=i?notes[i-1]:previous;
   const choices=i===notes.length-1?[target]:target.tuning.map((open,string)=>({string,fret:note.midi-open-target.capo}))
    .filter(p=>p.fret>=0&&p.fret<=24);
   const next=[];
   for(const choice of choices){
    let best=null;
    for(const candidate of layer){
     const prev=candidate.position,shift=prev.fret&&choice.fret?Math.abs(prev.fret-choice.fret):0;
     const distance=Math.abs(prev.string-choice.string),seconds=(note.beat-before.beat)*60/bpm;
     // Fast fretted passages must cross strings or change position in small steps.
     if(shift>Math.max(4,Math.min(24,Math.floor(seconds*22))))continue;
     const interval=Math.abs(choice.fret-prev.fret);
     // A slur shares one plucked string. Reattack after a long sustain or a hand shift.
     const low=choice.fret?Math.min(candidate.low,choice.fret):candidate.low;
     const high=Math.max(candidate.high,choice.fret),sincePick=(note.beat-candidate.pickBeat)*60/bpm;
     const linked=i>0&&touch==='legato'&&!distance&&interval>0&&interval<=3&&sincePick<=1.2&&high-low<=3&&
      note.beat<=before.beat+before.duration+1e-7&&!note.vault.x.acc&&!note.vault.x.ghost&&!before.vault.x.ghost;
     const cost=candidate.cost+shift*.85+distance*1.25+Math.max(0,shift-3)*1.4+
      Math.abs(choice.fret-target.fret)*.045-(linked?3.3:0);
     if(!best||cost<best.cost)best={position:choice,cost,pickBeat:linked?candidate.pickBeat:note.beat,
      low:linked?low:choice.fret||Infinity,high:linked?high:choice.fret,
      path:[...candidate.path,{string:choice.string,fret:choice.fret,linked}]};
    }
    if(best)next.push(best);
   }
   if(!next.length)return null;
   layer=next;
  }
  const path=layer[0].path;
  return notes.map((note,i)=>{
   const {string,fret}=path[i],x={...note.vault.x};
   if(path[i+1]?.linked)x.leg=true;
   return {...note,string,fret,vault:{string,fret,midi:note.midi,x}};
  });
 }
 function connectionRoutes(events,options={}){
  validate(events);
  const {key=0,mode='major',target=0,chord=null,tone=null,steps=4,approach='scale',feel='mixed',gap=0,seed=1,fingering={}}=options,n=Number(steps),space=Number(gap);
  if(!Number.isInteger(n)||n<2||n>8)throw Error('Choose a connection of 2 to 8 notes.');
  if(events.length+n>256)throw Error('This idea is too long for another connection. Use a shorter seed.');
  if(!Number.isFinite(space)||space<0||space>4)throw Error('Leave between 0 and 4 beats before the connection.');
  if(!['scale','chromatic','above','any'].includes(approach))throw Error('Choose a supported final approach.');
  const fixed=options.landingPosition,touch=options.touch||'legato',bpm=Number(options.bpm)||96;
  if(fixed&&(!Array.isArray(fixed.tuning)||fixed.tuning.length!==6||!fixed.tuning.every(Number.isInteger)||
   !Number.isInteger(fixed.capo)||fixed.capo<0||fixed.capo>12||!Number.isInteger(fixed.string)||fixed.string<0||fixed.string>5||
   !Number.isInteger(fixed.fret)||fixed.fret<0||fixed.fret>24||!['picked','legato'].includes(touch)))throw Error('Choose a guitar string, a fret from 0 to 24, and a picking style.');
  const exactMidi=fixed?fixed.tuning[fixed.string]+fixed.capo+fixed.fret:null;
  if(fixed&&(exactMidi<40||exactMidi>88))throw Error('Choose a landing that sounds between E2 and E6.');
  if(!['mixed','straight','syncopated','lilt'].includes(feel)&&!(fixed&&feel==='source'))throw Error('Choose a supported rhythmic feel.');
  if(!Number.isInteger(Number(target))||Number(target)<0||Number(target)>11)throw Error('Choose a destination degree from the key.');
  const source=copy(events),notes=source.filter(e=>e.midi!==null),lastBeat=notes.at(-1).beat;
  const last=fixed?notes.filter(e=>e.beat===lastBeat).reduce((a,b)=>a.midi>=b.midi?a:b):notes.at(-1);
  const rhythm=feel==='source'?connectionRhythm(source,bpm):null,melodicTail=fixed?connectionAttacks(notes).slice(-4):null;
  const sourceEnd=Math.max(span(source),span(options.chords||[])),start=sourceEnd+space,random=rng(seed),pick=a=>a[Math.floor(random()*a.length)],scale=MODES[mode]||MODES.major,inside=m=>scale.includes(mod(m-Number(key)));
  let destinationChord=null;
  if(chord){
   const r=Number(chord.r),formula=Array.isArray(QUALITIES[chord.q])?QUALITIES[chord.q]:chord.intervals,validFormula=Array.isArray(formula)&&formula.length&&formula.every(i=>Number.isInteger(i)&&i>=0&&i<=36),pcs=validFormula?formula.map(i=>mod(r+i)):chord.pcs;
   if(!Number.isInteger(r)||r<0||r>11||typeof chord.q!=='string'||!Array.isArray(pcs)||!pcs.length||pcs.some(p=>!Number.isInteger(p)||p<0||p>11))throw Error('Choose a supported destination chord.');
   destinationChord={r,q:chord.q,pcs:[...new Set(pcs)],...(validFormula?{intervals:copy(formula)}:{})};
   if(tone!==null&&!destinationChord.pcs.includes(mod(r+Number(tone))))throw Error('That chord does not contain the selected landing tone. Choose another chord tone.');
  }
  const targetPcs=destinationChord?(tone===null?destinationChord.pcs:[mod(destinationChord.r+Number(tone))]):[mod(Number(key)+Number(target))],targets=Array.from({length:49},(_,i)=>i+40).filter(m=>(fixed?m===exactMidi:targetPcs.includes(mod(m)))&&positions(m,fingering).length).sort((a,b)=>Math.abs(a-last.midi)-Math.abs(b-last.midi)),seen=new Set(options.exclude||[]),ideas=[];
  if(!targets.length)return{ideas:[],notice:'No destination note fits these guitar limits. Widen the fret or string range.'};
  const neighbours=goal=>{const below=Array.from({length:goal-40},(_,i)=>i+40).filter(inside).at(-1),above=Array.from({length:88-goal},(_,i)=>goal+i+1).find(inside);return[below,above].filter(Number.isInteger);};
  let lastError='';
  const byProfile=new Map(),alternates=[];
  for(let attempt=0;attempt<96&&(fixed?byProfile.size:ideas.length)<4;attempt++){
   const profile=attempt%4,near=targets.filter(m=>Math.abs(m-last.midi)<=12),goal=pick((near.length?near:targets).slice(0,profile===0?2:4)),modeNeighbours=neighbours(goal);let approachUsed=approach;
   if(approachUsed==='any')approachUsed=profile===1?pick(['chromatic','above']):'scale';
   const before=approachUsed==='chromatic'?goal-1:approachUsed==='above'?goal+1:pick(modeNeighbours);
   if(!Number.isInteger(before)||before<40||before>88||!positions(before,fingering).length)continue;
   const from=scaleIndex(last.midi,key,mode),to=scaleIndex(before,key,mode),germ=notes.slice(-Math.min(4,notes.length)),germIndices=germ.map(e=>scaleIndex(e.midi,key,mode));
   const pitches=fixed?fretApproachPitches(melodicTail,goal,before,n,profile,key,mode,Math.floor(attempt/4)):[];
   for(let i=0;!fixed&&i<n-2;i++){
    let midi;
    if(profile===0){const turn=attempt>=4&&i===0?pick([-1,0,1]):0;midi=scalePitch(Math.round(from+(to-from)*(i+1)/(n-1))+turn,key,mode);}
    if(profile===1){const candidates=neighbours(goal);midi=candidates[(i+Math.floor(attempt/4))%candidates.length];}
    if(profile===2&&destinationChord){const desired=last.midi+(goal-last.midi)*(i+1)/(n-1),pool=Array.from({length:49},(_,j)=>j+40).filter(m=>destinationChord.pcs.includes(mod(m))&&Math.abs(m-desired)<=7&&positions(m,fingering).length).sort((a,b)=>Math.abs(a-desired)-Math.abs(b-desired));midi=pick(pool.slice(0,3));}
    if(profile===2&&!destinationChord){const relative=germIndices[i%germ.length]-germIndices.at(-1),octave=attempt>=4?pick([-1,0,1]):0;midi=scalePitch(scaleIndex(goal,key,mode)+relative+octave,key,mode);}
    if(profile===3)midi=i===0?goal:pick(modeNeighbours);
    pitches.push(midi);
   }
   pitches.push(before,goal);
   if(pitches.some(m=>!Number.isInteger(m)||m<40||m>88)||pitches.some((m,i)=>Math.abs(m-(i?pitches[i-1]:last.midi))>12))continue;
   const language=feel==='mixed'?['straight','lilt','syncopated','syncopated'][profile]:feel,unit=pick([.25,.5,.5,1]),cells={straight:[1,1,1,1],syncopated:[1.5,.5,.5,1.5],lilt:[1.5,.5]},cell=cells[language]||cells.straight,rotation=Math.floor(random()*cell.length),release=pick([1,1.5,2]);let at=start;
   let added=pitches.map((midi,i)=>{
    const final=i===n-1,cue=rhythm?.cells[i%rhythm.cells.length],x={};
    if(cue?.accent&&!final&&(!rhythm.single||i===0))x.acc=cue.accent;
    if(cue?.ghost&&!final&&(!rhythm.single||i===0))x.ghost=true;
    if(final&&rhythm?.last.vault?.x?.acc)x.acc=rhythm.last.vault.x.acc;
    if(final&&rhythm?.last.vault?.x?.ghost)x.ghost=true;
    const duration=final?(rhythm?clamp(rhythm.last.duration,.25,2):release):cue?cue.gate:unit*cell[(i+rotation)%cell.length];
    const velocity=final?(rhythm?.last.velocity??.78):(cue?.velocity??.67);
    const e={id:'connection-'+attempt+'-'+i,midi,beat:at,duration,velocity,...(fixed?{vault:{x}}:{})};
    at+=cue&&!final?cue.spacing:duration;
    return e;
   });
   try{
    if(fixed){
     added=fingerToLanding(added,last,fixed,touch,bpm);
     if(!added){lastError='The hand cannot reach this fret with these notes at this tempo. Choose more notes, a nearer fret or a different rhythm.';continue;}
     validate(source.concat(added));
    }else{
     // Keep the tab the solver actually chose for the new notes. Source fingering is authored.
     added=finger(source.concat(added),fingering).slice(source.length);
    }
   }catch(error){lastError=error.message;continue;}
   const arrival=added.at(-1),line=source.concat(added);
   let progression=options.chords?.length?copy(options.chords):null;
   if(progression){progression=progression.filter(c=>c.beat<arrival.beat).map(c=>({...c,duration:Math.min(c.duration,arrival.beat-c.beat)}));const final=progression.at(-1);if(final&&final.beat+final.duration<arrival.beat)final.duration=arrival.beat-final.beat;}
   if(destinationChord){const arrivalChord={...copy(destinationChord),beat:arrival.beat,duration:arrival.duration,degree:degree(destinationChord.r,key),inside:destinationChord.pcs.every(p=>scale.includes(mod(p-key))),why:'The connection lands on '+chordToneRole(destinationChord,goal)+' of this chord.'};progression=[...(progression||[]),arrivalChord];}
   else if(progression?.length)progression.at(-1).duration=arrival.beat+arrival.duration-progression.at(-1).beat;
   const titles=['Step towards the landing','A neighbour-note detour',destinationChord?'Visit the next chord first':'Borrow your riff’s contour','Touch the landing, then return'],reasons=['A short modal path steers towards the destination.', 'Scale neighbours give the ending a small turn.',destinationChord?'Early notes use tones of the next chord; the last approach releases into the chosen landing.':'A fragment of your own contour supplies the connecting line before its ending is redirected.','The destination is heard early, then revisited after a neighbouring note.'],finalStep=approachUsed==='chromatic'?'A semitone from below.':approachUsed==='above'?'A semitone from above.':'A neighbouring note from the selected mode.';
   const result={events:line,progression,arrangement:null,title:n===2?'Compact connection · '+added[0].duration+'-beat approach':titles[profile],kept:'Every original melody note, rest and timing value',changed:n+' added notes with '+({straight:'an even pulse',syncopated:'short–long displacement',lilt:'long–short phrasing'}[language]),why:(n===2?'A compact approach and landing.':reasons[profile])+' '+finalStep,sections:[{label:'A',title:'Your idea',explanation:'Every original event stays exactly where it was.',beat:0,duration:sourceEnd},{label:'B',title:'Connection and arrival',explanation:'The new notes lead into the marked destination.',beat:start,duration:at-start}],connection:{start,events:copy(added),destination:{midi:goal,pc:mod(goal),degree:degree(goal,key),chord:destinationChord?copy(destinationChord):null,role:destinationChord?chordToneRole(destinationChord,goal):null,beat:arrival.beat},approach:approachUsed,profile,feel:language},development:{family:'fill',kind:'connection',seed:Number(seed),steps:n,target:Number(target),chord:destinationChord,tone,approach:approachUsed,feel:language,gap:space}};
   if(fixed){
    const label=noteName(exactMidi)+' · string '+(6-fixed.string)+', fret '+fixed.fret;
    const links=added.filter(e=>e.vault.x.leg).length;
    result.connection.position={string:fixed.string,fret:fixed.fret,midi:exactMidi};
    result.connection.links=links;
    result.connection.phrasing=rhythm?(rhythm.single?'The held attack supplies a pulse.':'The last '+rhythm.cells.length+' spaces between attacks supply the rhythm and the rests.')+
     (Math.abs(rhythm.scale-1)>.0001?' The spacing is scaled together to fit the tempo.':''):'The new notes use the selected groove.';
    result.changed=n+' new notes lead to '+label+'. '+result.connection.phrasing;
    const hasContour=melodicTail.some(e=>e.midi!==last.midi);
    const names=['Walk into the fret','Surround the landing',hasContour?'Sequence your ending':'Return to your starting note','Touch the target early'];
    result.title=n===2?noteName(added[0].midi)+' into '+noteName(exactMidi):names[profile];
    const explanations=['The run moves through the mode towards the final approach.',
     'Visit the other side of the target before the final approach resolves.',
     hasContour?'The direction and size of your last melodic steps shape this run. Wide leaps are narrowed.':'Return to the held pitch between the approach notes.',
     'Play the target early, leave it and return to it on the final attack.'];
    result.why=(n===2?'A short pickup into the chosen fret.':explanations[profile])+' '+finalStep;
    result.development={...result.development,kind:'fret-landing',position:copy(result.connection.position),touch,target:mod(exactMidi-key),feel};
   }
   const signature=musicalSignature(result);if(seen.has(signature))continue;seen.add(signature);result.signature=signature;
   if(!fixed)ideas.push(result);
   else if(!byProfile.has(profile))byProfile.set(profile,result);
   else if(alternates.length<4)alternates.push(result);
  }
  if(fixed)ideas.push(...[...byProfile.entries()].sort(([a],[b])=>a-b).map(([,r])=>r),...alternates.slice(0,4-byProfile.size));
  return{ideas,notice:ideas.length<4?(lastError||'Fewer fresh routes fit this destination and these guitar limits. Try a longer connection or a different approach.') : ''};
 }
 const ideaLinkMethods={step:'Walk towards B',source:'Borrow A’s ending',destination:'Hint at B’s opening',turn:'Circle B’s first note'};
 function linkIdeas(events,destination,options={}){
  validate(events);validate(destination);
  const {key=0,mode='major',method='mix',length=2,attacks=4,feel='mixed',approach='any',harmony='hold',chords=null,destinationChords=null,seed=1,fingering={}}=options,duration=Number(length),n=Number(attacks);
  if(!Number.isInteger(Number(key))||Number(key)<0||Number(key)>11||!MODES[mode])throw Error('Choose a supported key and mode for the fill.');
  if(!Number.isFinite(duration)||duration<.5||duration>8||Math.abs(duration*16-Math.round(duration*16))>1e-6)throw Error('Use a fill of ½ to 8 beats on a sixteenth-beat grid.');
  if(!Number.isInteger(n)||n<3||n>8||duration*16<n)throw Error('Fit 3 to 8 attacks into the fill, with at least 1/16 beat per attack.');
  if(method!=='mix'&&!Object.hasOwn(ideaLinkMethods,method)||!['mixed','straight','syncopated','lilt'].includes(feel)||!['any','scale','chromatic','above'].includes(approach)||!['hold','anticipate','none'].includes(harmony))throw Error('Choose supported fill, rhythm, approach and harmony settings.');
  function checkChords(route){if(route==null)return;let end=0;if(!Array.isArray(route)||route.length>512)throw Error('Use a valid saved harmonic route.');for(const c of route){if(!c||!Number.isInteger(c.r)||c.r<0||c.r>11||typeof c.q!=='string'||!Array.isArray(c.pcs)||!c.pcs.length||c.pcs.some(p=>!Number.isInteger(p)||p<0||p>11)||!Number.isFinite(c.beat)||!Number.isFinite(c.beat)||c.beat<end-1e-6||!Number.isFinite(c.duration)||c.duration<.0625||c.beat+c.duration>512)throw Error('A saved harmonic route has invalid or overlapping chord timing. Edit that route before linking it.');end=c.beat+c.duration;}}
  checkChords(chords);checkChords(destinationChords);
  const source=copy(events),next=copy(destination),aNotes=source.filter(e=>e.midi!==null),bNotes=next.filter(e=>e.midi!==null),last=aNotes.at(-1).midi,goal=bNotes[0].midi,start=Math.max(span(source),span(chords||[])),bStart=start+duration,bLength=Math.max(span(next),span(destinationChords||[])),total=bStart+bLength,random=rng(seed),pick=a=>a[Math.floor(random()*a.length)],methods=Object.keys(ideaLinkMethods),seen=new Set(options.exclude||[]),ideas=[];
  if(total>512||source.length+next.length+n>256)throw Error('These ideas are too long to link in one sketch. Choose a shorter version or fewer fill notes.');
  if((chords?.length||0)+(destinationChords?.length||0)+(harmony==='none'?0:1)>512)throw Error('These harmonic routes are too long to combine. Choose a shorter version.');
  const shifted=(offset)=>next.map((e,i)=>({...copy(e),id:'linked-B-'+i,beat:e.beat+offset})),moveChords=offset=>(destinationChords||[]).map(c=>({...copy(c),beat:c.beat+offset})),direct={events:source.concat(shifted(start)),progression:chords?.length||destinationChords?.length?[...copy(chords||[]),...moveChords(start)]:null};
  const neighbours=()=>Array.from({length:49},(_,i)=>40+i).filter(m=>MODES[mode].includes(mod(m-Number(key)))&&m!==goal).sort((a,b)=>Math.abs(a-goal)-Math.abs(b-goal)).filter((m,i,a)=>i===0||Math.sign(m-goal)!==Math.sign(a[0]-goal)).slice(0,2);
  let lastError='';
  for(let attempt=0;attempt<160&&ideas.length<4;attempt++){
   const kind=method==='mix'?methods[mod(Math.trunc(Number(seed))+attempt,methods.length)]:method;if(method==='mix'&&ideas.some(r=>r.link.method===kind))continue;
   const near=neighbours(),finalApproach=approach==='any'?pick(['scale','chromatic','above']):approach,before=finalApproach==='chromatic'?goal-1:finalApproach==='above'?goal+1:pick(near),pitches=[];
   if(!Number.isInteger(before)||before<40||before>88)continue;
   const from=scaleIndex(last,key,mode),to=scaleIndex(before,key,mode),tail=aNotes.slice(-Math.min(aNotes.length,2+attempt%3)),head=bNotes.slice(0,Math.min(bNotes.length,2+attempt%3)),headOctave=pick([-12,0,0,12]);
   for(let i=0;i<n-1;i++){
    let midi;
    if(kind==='step')midi=scalePitch(Math.round(from+(to-from)*(i+1)/n)+(attempt>=4&&i===Math.floor((n-1)/2)?pick([-1,0,1]):0),key,mode);
    if(kind==='source')midi=scalePitch(to+scaleIndex(tail[i%tail.length].midi,key,mode)-scaleIndex(tail.at(-1).midi,key,mode)+pick([-1,0,0,1]),key,mode);
    if(kind==='destination')midi=head[(i+Math.floor(attempt/4))%head.length].midi+headOctave;
    if(kind==='turn')midi=i===0?goal:pick([goal,...near]);
    pitches.push(midi);
   }
   pitches.push(before);
   if(pitches.some((m,i)=>!Number.isInteger(m)||m<40||m>88||Math.abs(m-(i?pitches[i-1]:last))>12))continue;
   const language=feel==='mixed'?pick(['straight','syncopated','lilt']):feel,units=Math.round(duration*16),pickup=language==='syncopated'&&units>n+2&&random()<.6?2:0,weights=pitches.map((_,i)=>({straight:[1],syncopated:[3,1,1,3],lilt:[2,1]}[language])[(i+Math.floor(attempt/4))%({straight:1,syncopated:4,lilt:2}[language])]),spare=units-pickup-n,sum=weights.reduce((a,b)=>a+b,0),allocation=weights.map(w=>1+Math.floor(spare*w/sum));let remainder=units-pickup-allocation.reduce((a,b)=>a+b,0);
   for(let i=0;remainder;i++,remainder--)allocation[(i+attempt)%n]++;
   let at=start+pickup/16;let fill=pitches.map((midi,i)=>{const e={midi,beat:at,duration:allocation[i]/16,velocity:i===n-1?.68:.72,id:'link-fill-'+attempt+'-'+i};at+=e.duration;return e;});
   try{
    fill=finger(fill,fingering);if(pickup)fill.unshift({midi:null,beat:start,duration:pickup/16,id:'link-pickup'});
    const line=source.concat(fill,shifted(bStart));validate(line);
    const held=harmony==='hold'?chords?.at(-1):harmony==='anticipate'?destinationChords?.[0]:null,under=held?[{...copy(held),beat:start,duration,why:harmony==='hold'?'The last harmony of A continues under the added fill.':'B’s first harmony is introduced during the added fill.'}]:[],progression=chords?.length||destinationChords?.length?[...copy(chords||[]),...under,...moveChords(bStart)]:null,why={step:'A modal path aims towards B’s first sounding pitch.',source:'A small contour from the end of A supplies the fill, redirected towards B.',destination:'Notes from the beginning of B appear early, sometimes in another octave, to prepare its entry.',turn:'B’s opening pitch is heard early, then circled before it returns.'}[kind]+' '+(finalApproach==='scale'?'The last fill note is a neighbouring pitch from the chosen mode.':finalApproach==='chromatic'?'The last fill note is a semitone below B’s opening.':'The last fill note is a semitone above B’s opening.'),entry={midi:goal,beat:bStart+bNotes[0].beat,duration:bNotes[0].duration};
    const result={events:line,arrangement:null,progression,title:ideaLinkMethods[kind],why:why+(bNotes[0].beat?' B retains its original '+Number(bNotes[0].beat.toFixed(3))+'-beat lead-in after the fill.':''),kept:'Every note, rest and stored position in A and B; B’s internal timing and both chosen harmonic routes',changed:n+' fill attacks inside '+duration+' beats; B follows at beat '+Number((bStart+1).toFixed(3))+(held?' with '+(harmony==='hold'?'A’s final':'B’s first')+' chord under the fill':' with no added chord under the fill'),sections:[{label:'A',title:'Your current idea',explanation:'Original melody and harmony keep their timing.',beat:0,duration:start},{label:'Fill',title:ideaLinkMethods[kind],explanation:'Only this connecting passage is newly written.',beat:start,duration},{label:'B',title:'Your saved destination',explanation:'Original pitches, relative timing and positions return after the fill.',beat:bStart,duration:bLength}],link:{method:kind,start,end:bStart,sourceCount:source.length,fillCount:fill.length,destinationCount:next.length,entry,total,direct,approach:finalApproach,feel:language,harmonyAdded:held?copy(under[0]):null},development:{family:'fill',kind:'idea-link',label:ideaLinkMethods[kind],seed:Number(seed),attempt,key:Number(key),mode,method:kind,length:duration,attacks:n,feel:language,approach:finalApproach,harmony}};
    const signature=harmonicBridgeSignature(line,progression||[]);if(seen.has(signature))continue;seen.add(signature);result.signature=signature;ideas.push(result);
   }catch(error){lastError=error.message;}
  }
  return{ideas,notice:ideas.length<4?(lastError||'Fewer fresh links fit both melodies and these limits. Try more fill attacks, another method or wider guitar limits.'):''};
 }
 function motifForm(events,{key=0,mode='major',seed=1,target=0,form='repeat-grow',development='ending'}={}){validate(events);const source=copy(events),length=span(source),names={ending:'new destination',sequence:'scale sequence',invert:'inverted contour',space:'more breathing room',register:'new register'},explain={original:'The original notes and rhythm are untouched.',repeat:'An exact repeat establishes the idea before it changes.',ending:'The rhythm and opening stay fixed; only the final two pitches aim at the chosen degree.',sequence:'The same contour and rhythm move through the selected mode.',invert:'The same rhythm remains while the melodic direction is reflected.',space:'The timing grid remains, but selected attacks become rests.',register:'The exact intervals and rhythm move by an octave.'};if(!names[development])throw Error('Choose a supported motif development.');
  const change=(input,kind,s)=>variation(input,kind,{key,mode,seed:s,target}).events,plans={
   'call-answer':[{label:'A',kind:'original'},{label:'B',kind:development}],
   'repeat-grow':[{label:'A',kind:'original'},{label:'A',kind:'repeat'},{label:'A′',kind:development}],
   'verse-shape':[{label:'A',kind:'original'},{label:'A′',kind:development},{label:'B',kind:development==='sequence'?'invert':'sequence'},{label:'A″',kind:'ending'}],
   'rising-build':[{label:'A',kind:'original'},{label:'A′',kind:'sequence'},{label:'A″',kind:'sequence-chain'},{label:'C',kind:'ending-chain'}]
  },plan=plans[form];if(!plan)throw Error('Choose a supported motif form.');if(source.length*plan.length>256)throw Error('This motif is too long for that form. Use a shorter seed or a two-part call and answer.');let prior=source,output=[],sections=[];
  plan.forEach((part,index)=>{let cell;if(part.kind==='original'||part.kind==='repeat')cell=copy(source);else if(part.kind==='sequence-chain')cell=change(prior,'sequence',Number(seed)+index);else if(part.kind==='ending-chain')cell=change(prior,'ending',Number(seed)+index);else cell=change(source,part.kind,Number(seed)+index);prior=cell;const offset=index*length;output.push(...cell.map(e=>({...e,beat:e.beat+offset,id:'m'+index+'-'+String(e.id??'n')})));const kind=part.kind.replace('-chain','');sections.push({label:part.label,kind,title:kind==='original'?'Original idea':kind==='repeat'?'Exact repeat':names[kind],beat:offset,duration:length,explanation:explain[kind]});});output.sort((a,b)=>a.beat-b.beat);validate(output);const formNames={'call-answer':'Call and response','repeat-grow':'Repeat, then develop','verse-shape':'A–A′–B–A″ song shape','rising-build':'Rising four-part build'};return{events:output,sections,form,development,why:formNames[form]+' keeps the motif recognisable across '+plan.length+' sections. '+explain[development]};
 }
 const motifForms={'call-answer':'A–B · call and response','repeat-grow':'A–A–A′ · repeat, then develop','verse-shape':'A–A′–B–A″ · song-like return','rising-build':'A–A′–A″–C · rising build'};
 const motifDevelopments={ending:'New ending, same opening',sequence:'Sequence through the mode',invert:'Reflect the contour',space:'Create breathing room',register:'Move notes by an octave',rhythm:'Give the motif a new rhythm',fragment:'Grow a smaller fragment',ornament:'Add neighbour-note detail'};
 function motifBranches(events,options={}){
  validate(events);
  const {key=0,mode='major',form='repeat-grow',development='mix',level='balanced',groove='mixed',gap=.5,target=0,seed=1,fingering={}}=options,breath=Number(gap),amount={subtle:1,balanced:2,adventurous:3}[level],landing=target===null?null:Number(target);
  if(!motifForms[form]||development!=='mix'&&!motifDevelopments[development])throw Error('Choose a supported phrase shape and development.');
  if(!amount||!['mixed','straight','syncopated','lilt'].includes(groove))throw Error('Choose a supported melodic distance and rhythm language.');
  if(!Number.isFinite(breath)||breath<0||breath>4||breath>0&&breath<.0625)throw Error('Join sections directly, or leave between 1/16 and 4 beats between them.');
  if(landing!==null&&(!Number.isInteger(landing)||landing<0||landing>11))throw Error('Choose a landing degree from the key.');
  const source=copy(events),length=span(source),count=form==='call-answer'?2:form==='repeat-grow'?3:4,total=count*length+(count-1)*breath,random=rng(seed),pick=list=>list[Math.floor(random()*list.length)],kinds=Object.keys(motifDevelopments),seen=new Set(options.exclude||[]),ideas=[],sourceSignature=musicalSignature({events:source});
  if(source.length*count+(breath?count-1:0)>256||total>512)throw Error('This seed is too long for that form. Try a shorter motif, less breathing space, or two-part call and response.');
  const explanations={ending:'The opening and rhythm stay in place while the last two pitches find another ending.',sequence:'The same attack grid moves through the selected mode.',invert:'The contour is reflected around a varied modal centre; the rhythm stays in place.',space:'Some inner attacks become rests, or selected notes release earlier.',register:'Octave shifts move all or part of the motif into another register; the attack grid stays in place.',rhythm:'The sounding-note and rest order stay in place with new spacing inside the section.',fragment:'A small piece from the source becomes repeated, fitted units inside the section.',ornament:'Neighbour notes grow out of held source notes without moving their original attacks.'};
  const validPosition=e=>e.midi===null||Number.isInteger(e.string)&&e.string>=0&&e.string<6&&Number.isInteger(e.fret)&&e.fret>=0&&e.fret<=24&&TUNING[e.string]+e.fret===e.midi;
  let lastError='';
  function develop(input,kind,recipe,up=0){
   const rand=rng(recipe),choose=list=>list[Math.floor(rand()*list.length)];let cell=copy(input),notes=cell.filter(e=>e.midi!==null);
   if(['rhythm','fragment','ornament'].includes(kind)){const method={rhythm:'rhythm',fragment:'fragment',ornament:'ornament'}[kind],batch=passageVariations(input,{key,mode,seed:recipe,method,level,groove,anchors:false,fingering});if(!batch.ideas.length)throw Error(batch.notice);cell=copy(batch.ideas[recipe%batch.ideas.length].events);}
   else if(kind==='sequence'||kind==='sequence-up'){const step=up||choose([-amount,-1,1,amount]);for(const e of notes)e.midi=scalePitch(scaleIndex(e.midi,key,mode)+step,key,mode);}
   else if(kind==='invert'){const centre=scaleIndex(notes[0].midi,key,mode)+choose(Array.from({length:amount*2+1},(_,i)=>i-amount));for(const e of notes)e.midi=scalePitch(2*centre-scaleIndex(e.midi,key,mode),key,mode);}
   else if(kind==='register'){const shift=choose([-12,12]),begin=choose(amount===1?[Math.floor(notes.length/2)]:[0,Math.floor(notes.length/2)]);notes.slice(begin).forEach(e=>e.midi+=shift);}
   else if(kind==='space'){const eligible=notes.slice(1,-1),chosen=eligible.filter(()=>rand()<amount*.23);if(!chosen.length&&eligible.length)chosen.push(choose(eligible));if(chosen.length&&rand()<.65)chosen.forEach(e=>e.midi=null);else{const held=notes.filter(e=>e.duration>=.125);if(!held.length)throw Error('These attacks leave no room for shorter releases. Try a longer motif or a different development.');const e=choose(held);e.duration=Math.max(.0625,e.duration*choose([.375,.5,.625,.75]));}}
   else if(kind==='ending'){const last=notes.at(-1),goal=nearestPc(last.midi,mod(Number(key)+(landing??choose([0,2,4,7,9])))),steps=choose([-3,-2,-1,1,2,3]);last.midi=goal;if(notes.length>1)notes.at(-2).midi=rand()<.5?goal+Math.sign(steps):scalePitch(scaleIndex(goal,key,mode)+steps,key,mode);}
   validate(cell);return cell;
  }
  for(let attempt=0;attempt<128&&ideas.length<4;attempt++){
   const kind=development==='mix'?kinds[mod(Math.trunc(Number(seed))+attempt,kinds.length)]:development;
   if(development==='mix'&&ideas.some(r=>r.motif.method===kind))continue;
   const recipe=(Number(seed)+attempt*7919)>>>0,goal=landing??pick([0,2,4,7,9]),contrast=pick(kinds.filter(k=>k!==kind)),plans=form==='call-answer'?[['A','original'],['B',kind]]:form==='repeat-grow'?[['A','original'],['A','repeat'],['A′',kind]]:form==='verse-shape'?[['A','original'],['A′',kind],['B',contrast],['A″',kind]]:[['A','original'],['A′','sequence-up'],['A″','sequence-up'],['C',kind]],output=[],sections=[],cellSignatures=new Set([sourceSignature]);
   let prior=source;
   try{
    for(let section=0;section<plans.length;section++){
     const [label,method]=plans[section],unchanged=method==='original'||method==='repeat',final=section===plans.length-1,offset=section*(length+breath),input=form==='rising-build'&&section>1?prior:source;let cell;
     if(unchanged)cell=copy(source);
     else{
      for(let trial=0;trial<24;trial++){
       let candidate=develop(input,method,(recipe+section*97+trial*3571)>>>0,method==='sequence-up'?1+mod(recipe+trial,amount):0),notes=candidate.filter(e=>e.midi!==null);
       if(final)notes.at(-1).midi=nearestPc(notes.at(-1).midi,mod(Number(key)+goal));
       // Every section has its own fixed slot. Preserve the source's trailing silence too.
       let at=span(candidate);if(length-at>.000001&&length-at<.0625){const tail=candidate.findLast(e=>Math.abs(e.beat+e.duration-at)<.000001);tail.duration+=length-at;at=length;}while(length-at>=.0625-.000001){const duration=Math.max(.0625,Math.min(32,length-at));candidate.push({midi:null,beat:at,duration});at+=duration;}
       candidate.sort((a,b)=>a.beat-b.beat);validate(candidate);if(candidate.some(e=>e.beat+e.duration>length+.000001))throw Error('This development cannot fit its section. Try another approach.');
       const signature=musicalSignature({events:candidate});if(cellSignatures.has(signature))continue;
       candidate=candidate.every(validPosition)?candidate:finger(candidate,fingering);cellSignatures.add(signature);cell=candidate;break;
      }
      if(!cell)throw Error('These limits do not leave a distinct development. Try another method, a longer seed or a wider guitar range.');
     }
     const eventStart=output.length,eventsInCell=cell.map((e,i)=>section?{...copy(e),beat:e.beat+offset,id:'motif-'+attempt+'-'+section+'-'+i}:copy(e));output.push(...eventsInCell);prior=cell;
     const explanation=unchanged?(method==='original'?'Your complete source, with every field and guitar position retained.':'The exact source music and guitar positions repeat after the chosen breathing space.'):(method==='sequence-up'?'The preceding contour rises through the mode on the same attack grid.':explanations[method])+(final?' The last sounding note lands on '+DEGREES[goal]+' of the key.':'');
     sections.push({label,kind:method,title:method==='original'?'Original idea':method==='repeat'?'Exact repeat':method==='sequence-up'?'Rising modal sequence':motifDevelopments[method],explanation,beat:offset,duration:length,eventStart,eventCount:cell.length});
     if(!final&&breath)output.push({midi:null,beat:offset+length,duration:breath,id:'motif-gap-'+section});
    }
    if(output.length>256)throw Error('This development needs more than 256 events. Try a smaller seed or less added detail.');validate(output);
    const progression=options.chords?.length?extendProgression(options.chords,total,options.cycleLength):null,result={events:output,progression,arrangement:null,sections,title:motifForms[form].split(' · ')[0]+' · '+motifDevelopments[kind],why:'Your exact opening becomes a '+plans.length+'-section phrase. '+(form==='rising-build'?'The middle sections rise; your selected method shapes the final section.':form==='verse-shape'?'The B section contrasts with a different method before the source returns in developed form.':'Repetition gives the development something recognisable to answer.'),kept:'The complete original opening, exact repeats, section lengths and source-derived material',changed:'Developed sections, a '+DEGREES[goal]+' landing and '+breath+' beats of breathing space between sections',motif:{form,method:kind,length,gap:breath,sourceCount:source.length,landing:goal},development:{family:'fragment',label:motifDevelopments[kind],kind:'motif-branches',form,method:kind,level,groove,gap:breath,target:landing,landing:goal,contrast,sectionKinds:sections.map(s=>s.kind),key:Number(key),mode,seed:Number(seed),attempt,recipeSeed:recipe}};
    const signature=musicalSignature(result);if(seen.has(signature))continue;seen.add(signature);result.signature=signature;ideas.push(result);
   }catch(error){lastError=error.message;}
  }
  return{ideas,notice:ideas.length<4?(lastError||'Fewer fresh phrases fit these settings. Try a different method, more distance or a longer seed.'):''};
 }
 function candidates({key=0,mode='major',vocabulary='colour'}={}){const scale=MODES[mode]||MODES.major,result=[];for(let root=0;root<12;root++)for(const [q,ints]of Object.entries(QUALITIES)){const pcs=[...new Set(ints.map(i=>mod(root+i)))],inside=pcs.every(p=>scale.includes(mod(p-key))),basic=['maj','min','dim'].includes(q),seventh=['maj7','m7','7','m7b5'].includes(q);if(vocabulary==='diatonic'&&(!inside||!basic&&!seventh))continue;if(vocabulary==='colour'&&!inside&&!(scale.includes(mod(root-key))&&['7','7sus4','m6','sus4'].includes(q))&&![3,5,8,10].includes(mod(root-key)))continue;if(vocabulary==='jazz'&&!['maj7','m7','7','m7b5','dim7','maj9','m9','9','7b9','7#9'].includes(q))continue;result.push({r:root,q,pcs,inside,degree:degree(root,key)});}return result;}
 function voiceLeadDistance(a,b){const one=a.pcs.reduce((sum,pc)=>sum+Math.min(...b.pcs.map(next=>Math.min(mod(pc-next),mod(next-pc)))),0)/a.pcs.length,two=b.pcs.reduce((sum,pc)=>sum+Math.min(...a.pcs.map(prev=>Math.min(mod(pc-prev),mod(prev-pc)))),0)/b.pcs.length;return(one+two)/2;}
 function routeMetrics(path,key){const chords=path.chords,moves=chords.slice(1).map((c,i)=>mod(c.r-chords[i].r)),links=chords.slice(1).map((c,i)=>voiceLeadDistance(chords[i],c)),last=chords.at(-1),before=chords.at(-2),intoHome=before&&mod(last.r-before.r)===5&&mod(last.r-key)===0;return{melodyFit:Number(chords.reduce((n,c)=>n+c.fit,0).toFixed(2)),voiceLeading:Number((links.reduce((a,b)=>a+b,0)/Math.max(1,links.length)).toFixed(2)),borrowed:chords.filter(c=>!c.inside).length,complexity:Number((chords.reduce((n,c)=>n+c.pcs.length,0)/chords.length).toFixed(2)),forward:moves.filter(m=>[1,2,5,7,10,11].includes(m)).length,cadence:(mod(last.r-key)===0?1:0)+(intoHome?1:0)};}
 function harmonies(events,options={}){validate(events);const {key=0,mode='major',vocabulary='colour',count=4,seed=1,intent='fit'}=options,n=clamp(Number(count)||4,2,8),total=Math.max(4,Math.ceil(span(events)/4)*4),length=total/n,pool=candidates(options),random=rng(seed);let beam=[{chords:[],score:0}];
  for(let slot=0;slot<n;slot++){const at=slot*length,end=at+length,notes=events.filter(e=>e.midi!==null&&e.beat<end&&e.beat+e.duration>at);const ranked=pool.map(c=>{let score=c.inside?1:0;for(const e of notes){const duration=Math.min(end,e.beat+e.duration)-Math.max(at,e.beat),strong=mod(e.beat,2)<.01?1.35:1,iv=mod(e.midi-c.r);score+=duration*strong*(c.pcs.includes(mod(e.midi))?2.1:[2,5,9].includes(iv)?.6:[1,6,8].includes(iv)?-1.25:-.3);}if(slot===0&&mod(c.r-key)===0)score+=1;if(slot===n-1&&mod(c.r-key)===0)score+=1.6;score+=random()*.75;return{...c,beat:at,duration:length,fit:score};}).sort((a,b)=>b.fit-a.fit).slice(0,24);
   const next=[];for(const path of beam)for(const c of ranked){const prev=path.chords.at(-1),movement=prev?mod(c.r-prev.r):0,transition=!prev?0:prev.r===c.r&&prev.q===c.q?-2.8:movement===5?1.1:[1,2,10,11].includes(movement)?.65:movement===0?.15:0;next.push({chords:[...path.chords,c],score:path.score+c.fit+transition});}beam=next.sort((a,b)=>b.score-a.score).slice(0,160);
  }
  const unique=[],seen=new Set();for(const p of beam){const sig=p.chords.map(c=>c.r+':'+c.q).join('|'),distinct=new Set(p.chords.map(c=>c.r+':'+c.q)).size;if(seen.has(sig)||distinct<2)continue;seen.add(sig);unique.push({...p,signature:sig,metrics:routeMetrics(p,key)});}const profiles={fit:{title:'Closest melody fit',reason:'Prioritises the chords that explain your long notes and strong beats most clearly.',rank:p=>p.score},smooth:{title:'Smoothest voice-leading',reason:'Keeps common tones and minimises movement between each chord’s pitch collection.',rank:p=>p.score-p.metrics.voiceLeading*2.2},colour:{title:'Boldest colour',reason:'Favours borrowed harmony, richer extensions and a different emotional shade.',rank:p=>p.score+p.metrics.borrowed*3+p.metrics.complexity*.8},resolution:{title:'Strongest journey home',reason:'Favours directed root movement and a convincing arrival on the home harmony.',rank:p=>p.score+p.metrics.cadence*4+p.metrics.forward*.55}};const requested=profiles[intent]?intent:'fit',order=[requested,...Object.keys(profiles).filter(k=>k!==requested)],used=new Set(),chosen=[];for(const keyName of order){const best=unique.filter(p=>!used.has(p.signature)).sort((a,b)=>profiles[keyName].rank(b)-profiles[keyName].rank(a))[0];if(!best)continue;used.add(best.signature);chosen.push({...best,profile:{key:keyName,title:profiles[keyName].title,reason:profiles[keyName].reason}});}for(const p of unique){if(chosen.length===4)break;if(!used.has(p.signature)){used.add(p.signature);chosen.push({...p,profile:{key:'fit',title:'Alternative melody fit',reason:'A distinct route that still supports the weighted melody notes.'}});}}return chosen.slice(0,4).map(p=>({...p,chords:p.chords.map(c=>({...c,why:(c.inside?'Inside the selected mode. ':'Borrowed or chromatic colour. ')+events.filter(e=>e.midi!==null&&e.beat>=c.beat&&e.beat<c.beat+c.duration).map(e=>degree(e.midi,c.r)).filter((x,i,a)=>a.indexOf(x)===i).join(' · ')+' in the melody.'}))}));
 }
 function atChord(chords,beat){return chords.find(c=>beat>=c.beat&&beat<c.beat+c.duration)||chords.at(-1);}
 function accompanyingPosition(midi,lead,occupied,options={}){return positions(midi,options).filter(p=>!occupied.has(p.string)).sort((a,b)=>(Math.abs(a.fret-(lead?.fret??5))+.5*Math.abs(a.string-(lead?.string??3)))-(Math.abs(b.fret-(lead?.fret??5))+.5*Math.abs(b.string-(lead?.string??3))))[0];}
 function arrange(events,chords,kind='fingerpick',options={}){if(!chords?.length)throw Error('Choose a harmonic route first.');const main=finger(events,options),layers=main.filter(e=>e.midi!==null).map(e=>({...e,role:'melody'})),total=span(main),pulse=kind==='sparse'?1:.5,random=rng(options.seed||1),varied=options.seed!==undefined,motion=Number(options.variant)||0;let previous=null;
  for(let beat=0;beat<total-.001;beat+=pulse){const chord=atChord(chords,beat),lead=main.filter(e=>e.midi!==null&&e.beat<=beat).at(-1)||main.find(e=>e.midi!==null),simultaneous=layers.filter(e=>Math.abs(e.beat-beat)<.01),held=main.filter(e=>e.midi!==null&&e.beat<beat&&e.beat+e.duration>beat),occupied=new Set([...simultaneous,...held].map(e=>e.string));let pc,role;
   if(kind==='countermelody'){if(varied?(motion===1?mod(beat,1)<.01:motion===2?mod(beat,2)<.99:mod(beat,1)>.01):mod(beat,1)>.01)continue;const direction=options.above?1:-1,centre=previous===null?lead.midi+direction*5:previous+(motion===3?(random()<.5?-2:2):0),targets=chord.pcs.map(p=>nearestPc(centre,p)).filter(m=>options.above?m>lead.midi:m<lead.midi);const choices=targets.map(midi=>({midi,cost:Math.abs(midi-centre)+(varied?random()*3:0)})).sort((a,b)=>a.cost-b.cost);for(const {midi}of choices){const p=accompanyingPosition(midi,lead,occupied,options);if(!p)continue;layers.push({midi,beat,duration:varied&&motion===2?1.3:.4+(varied?random()*.4:.45),velocity:.48,role:'countermelody',...p});previous=midi;break;}continue;}
   const down=mod(beat,2)<.01;if(varied&&!down&&(options.pattern==='offbeat'?mod(beat,1)<.01:random()<(kind==='sparse'?.4:.18)))continue;role=down?'bass':'inner';pc=down?(options.pattern==='alternating'&&mod(beat,4)>0?mod(chord.r+7):chord.r):chord.pcs[varied?Math.floor(random()*chord.pcs.length):1+mod(Math.round(beat*2),Math.max(1,chord.pcs.length-1))];const possible=[];for(let midi=40;midi<lead.midi-(role==='bass'?7:1);midi++){if(mod(midi)!==pc)continue;const p=accompanyingPosition(midi,lead,occupied,{...options,strings:'all'});if(!p||role==='bass'&&p.string>2)continue;const fretted=[...simultaneous.map(e=>e.fret),p.fret].filter(f=>f>0);if(fretted.length&&Math.max(...fretted)-Math.min(...fretted)>5)continue;possible.push({midi,...p,cost:Math.abs(p.fret-lead.fret)+Math.abs(midi-(role==='bass'?45:lead.midi-6))*.25+(varied?random()*1.5:0)});}possible.sort((a,b)=>a.cost-b.cost);if(possible.length){const n=possible[0];layers.push({...n,beat,duration:kind==='sparse'?1.5:.7,velocity:role==='bass'?.45:.34,role});}
  }return{kind,events:layers.sort((a,b)=>a.beat-b.beat||(a.midi-b.midi)),chords:copy(chords),why:kind==='countermelody'?'Your original melody is retained. A quieter second line chooses chord tones in a contrasting register.':'Your melody stays intact. Lower strings supply '+(options.pattern==='alternating'?'alternating root/fifth bass':'a root-based bass')+' and inner chord notes fill selected spaces.'};
 }
 const recolourMethods={root:'Keep the root, change its colour',common:'Keep common tones, change the root',mode:'Try another chord from this mode',borrow:'Borrow from a parallel mode',dominant:'Aim a dominant at the next chord'};
 function recolourSignature(events,chords){
  const cells=[];for(const c of chords){const identity=JSON.stringify([[...new Set(c.pcs)].sort((a,b)=>a-b),mod(c.bass??c.r)]),last=cells.at(-1);if(last&&last.identity===identity&&Math.abs(last.beat+last.duration-c.beat)<1e-6)last.duration+=c.duration;else cells.push({identity,beat:c.beat,duration:c.duration});}
  return JSON.stringify([events.filter(e=>e.midi!==null).map(e=>[e.midi,Number(e.beat.toFixed(6)),Number(e.duration.toFixed(6))]),cells.map(c=>[c.identity,c.beat,c.duration])]);
 }
 function recolourChord(events,chords,options={}){
  validate(events);
  const {key=0,mode='major',targetIndex=0,method='mix',palette='colour',bassMode='original',minimumSupport=0,seed=1}=options,index=Number(targetIndex),minimum=Number(minimumSupport),eps=1e-6;
  if(!Number.isInteger(Number(key))||Number(key)<0||Number(key)>11||!Object.hasOwn(MODES,mode))throw Error('Choose a valid key and mode.');
  if(!Array.isArray(chords)||!chords.length||chords.length>512)throw Error('Choose a harmonic route before replacing one chord.');
  for(let i=0;i<chords.length;i++){const c=chords[i];if(!c||!Number.isInteger(c.r)||c.r<0||c.r>11||typeof c.q!=='string'||!Array.isArray(c.pcs)||!c.pcs.length||c.pcs.some(p=>!Number.isInteger(p)||p<0||p>11)||!Number.isFinite(c.beat)||c.beat<0||!Number.isFinite(c.duration)||c.duration<.0625||c.beat+c.duration>4096||c.bass!=null&&(!Number.isInteger(c.bass)||c.bass<0||c.bass>11)||i&&chords[i-1].beat+chords[i-1].duration>c.beat+eps)throw Error('Use valid, non-overlapping chords in time order. The current route is unchanged.');}
  if(!Number.isInteger(index)||index<0||index>=chords.length)throw Error('Choose a chord in the current route.');
  if(method!=='mix'&&!Object.hasOwn(recolourMethods,method))throw Error('Choose a supported chord-replacement approach.');
  if(!['diatonic','colour','jazz','chromatic'].includes(palette)||!['original','pedal','root'].includes(bassMode))throw Error('Choose a supported chord palette and bass option.');
  if(!Number.isFinite(minimum)||minimum<0||minimum>100)throw Error('Choose chord-tone support between 0 and 100 percent.');
  if(!Number.isFinite(Number(seed)))throw Error('Choose a finite recipe seed.');
  const source=copy(events),original=copy(chords),from=original[index],previous=original[index-1],next=original[index+1],start=from.beat,end=start+from.duration,oldPcs=[...new Set(from.pcs)].sort((a,b)=>a-b),before=melodySupport(source,[from],start,end),random=rng(seed),seen=new Set([recolourSignature(source,original),...(options.exclude||[])]),names=Object.keys(recolourMethods),methods=method==='mix'?names.map((_,i)=>names[mod(Math.trunc(Number(seed)||0)+i,names.length)]):[method],pools=new Map(methods.map(n=>[n,[]]));
  const neighbours=[previous,next].filter(Boolean),movement=c=>neighbours.length?Number((neighbours.reduce((sum,n)=>sum+voiceLeadDistance(c,n),0)/neighbours.length).toFixed(3)):null,sourceMovement=movement(from),bassBefore=from.bass??from.r,modeNames={major:'major',minor:'natural minor',dorian:'Dorian',mixolydian:'Mixolydian',lydian:'Lydian',harmonic:'harmonic minor'};
  for(const candidate of candidates({key:Number(key),mode,vocabulary:palette})){
   const pcs=[...new Set(candidate.pcs)].sort((a,b)=>a-b);if(JSON.stringify(pcs)===JSON.stringify(oldPcs))continue;
   const common=pcs.filter(pc=>oldPcs.includes(pc)),removed=oldPcs.filter(pc=>!pcs.includes(pc)),added=pcs.filter(pc=>!oldPcs.includes(pc)),parallel=Object.entries(MODES).filter(([name,scale])=>name!==mode&&!candidate.inside&&pcs.every(pc=>scale.includes(mod(pc-Number(key))))).map(([name])=>name),dominantKind=next&&candidate.pcs.includes(mod(candidate.r+4))&&candidate.pcs.includes(mod(candidate.r+10))?(candidate.r===mod(next.r+7)?'fifth':candidate.r===mod(next.r+1)?'tritone':null):null;
   const matching={root:candidate.r===from.r,common:candidate.r!==from.r&&common.length>=2,mode:candidate.inside,borrow:parallel.length>0,dominant:!!dominantKind};
   for(const name of methods){if(!matching[name])continue;
    const chord={...copy(from),r:candidate.r,q:candidate.q,pcs:copy(candidate.pcs),intervals:copy(QUALITIES[candidate.q]),inside:candidate.inside,degree:degree(candidate.r,Number(key))};delete chord.fit;delete chord.bridgeRole;delete chord.why;
    if(bassMode==='pedal')chord.bass=bassBefore;else if(bassMode==='root')delete chord.bass;
    const bassAfter=chord.bass??chord.r,progression=copy(original);progression[index]=chord;
    const signature=recolourSignature(source,progression);if(seen.has(signature))continue;
    const support=melodySupport(source,[chord],start,end);if(support.sounding&&support.matched/support.sounding*100+eps<minimum)continue;
    const notes=common.map(pc=>NAMES[pc]).join(', '),reasons={root:'The '+NAMES[from.r]+' root stays while its chord tones change. Hear how the same melody reacts to another quality or extension.',common:'The new root keeps '+common.length+' pitch classes from '+chordName(from)+' ('+notes+'). Shared tones can connect the colours; this does not promise the same harmonic function.',mode:'Every chord tone belongs to '+NAMES[Number(key)]+' '+modeNames[mode]+'. The melody and time slot stay fixed while another chord from that collection takes over.',borrow:'These chord tones fit parallel '+parallel.map(m=>modeNames[m]).join(' / ')+', with at least one tone outside the selected mode. This is a local colour experiment, not an automatic modulation.',dominant:dominantKind==='tritone'?'A dominant rooted a semitone above '+(next?chordName(next):'the next chord')+' supplies the guide-tone tritone of its usual dominant. Listen for the different root approach.':'A dominant rooted a fifth above '+(next?chordName(next):'the next chord')+' points towards that following root without moving its entry.'};
    const ordinaryNext=next&&next.pcs.includes(mod(next.r+7))&&(next.pcs.includes(mod(next.r+3))||next.pcs.includes(mod(next.r+4))),bassReason=bassMode==='pedal'?' The old bass '+NAMES[bassBefore]+' stays as a pedal'+(!pcs.includes(bassBefore)?' outside the new chord-tone collection':'')+'.':Number.isInteger(chord.bass)?' The existing slash bass '+NAMES[chord.bass]+' stays'+(!pcs.includes(chord.bass)?' as a non-chord pedal':'')+'.':' The bass follows the replacement root.';
    const why=reasons[name]+(name==='dominant'&&!ordinaryNext?' The next chord is not an ordinary major/minor triad, so treat this as a root-based experiment.':'')+bassReason;
    chord.why=why;support.cells[0].chord=copy(chord);
    const result={events:copy(source),progression,arrangement:null,title:chordName(chord)+(Number.isInteger(chord.bass)&&chord.bass!==chord.r?'/'+NAMES[chord.bass]:'')+' · '+recolourMethods[name],why,kept:'Every melody event, rest, timing value and guitar position; every other chord and its timing',changed:chordName(from)+' becomes '+chordName(chord)+' for the same '+Number(from.duration.toFixed(3))+' beat'+(from.duration===1?'':'s')+(bassAfter!==bassBefore?'; bass '+NAMES[bassBefore]+' becomes '+NAMES[bassAfter]:'; bass stays '+NAMES[bassBefore]),recolour:{method:name,targetIndex:index,start,end,from:copy(from),to:copy(chord),next:copy(next||null),common,removed,added,parallel,dominantKind,before,support,bassBefore,bassAfter,movementBefore:sourceMovement,movementAfter:movement(chord)},development:{family:'harmony',label:recolourMethods[name],kind:'recolour',method:name,targetIndex:index,palette,bassMode,minimumSupport:minimum,key:Number(key),mode,seed:Number(seed)},signature};
    pools.get(name).push({result,rank:(support.percent??50)*.65+common.length*1.7-(movement(chord)??0)*1.5+random()*14});
   }
  }
  for(const pool of pools.values())pool.sort((a,b)=>b.rank-a.rank);
  const ideas=[],used=new Set(seen),take=name=>{const item=pools.get(name).find(x=>!used.has(x.result.signature));if(item){ideas.push(item.result);used.add(item.result.signature);}};
  if(method==='mix'){for(const name of methods){take(name);if(ideas.length===4)break;}}else for(let i=0;i<4;i++)take(method);
  return{ideas,notice:ideas.length<4?'Fewer fresh chord colours fit this palette, approach and support limit. Try a broader palette, another approach or a lower support limit. A dominant approach needs a following chord.':''};
 }
 const bridgeMethods={dominant:'Give the destination its dominant',iiV:'Prepare it with a ii–V',tritone:'Approach with a tritone substitute',diminished:'Lead in by diminished harmony',plagal:'Try a plagal colour'};
 function harmonicBridgeSignature(events,chords){
  const cells=[];for(const c of chords){const pcs=[...new Set(c.pcs)].sort((a,b)=>a-b),previous=cells.at(-1),identity=JSON.stringify(pcs);if(previous&&previous.identity===identity&&Math.abs(previous.beat+previous.duration-c.beat)<.000001)previous.duration+=c.duration;else cells.push({identity,beat:c.beat,duration:c.duration});}
  return JSON.stringify([events.map(e=>[e.midi,Number(e.beat.toFixed(5)),Number(e.duration.toFixed(5))]),cells.map(c=>[c.identity,Number(c.beat.toFixed(5)),Number(c.duration.toFixed(5))])]);
 }
 // A written harmony route is separate from the current music until explicitly adopted.
 function validateHarmonyRoute(chords,{empty=false}={}){
  if(!Array.isArray(chords)||chords.length>512||!empty&&!chords.length)throw Error('Write at least one chord, with no more than 512 chord cells.');
  for(let i=0;i<chords.length;i++){
   const c=chords[i];
   if(!c||!Number.isInteger(c.r)||c.r<0||c.r>11||typeof c.q!=='string'||!c.q.trim()||!Array.isArray(c.pcs)||!c.pcs.length||c.pcs.some(pc=>!Number.isInteger(pc)||pc<0||pc>11)||c.bass!=null&&(!Number.isInteger(c.bass)||c.bass<0||c.bass>11))throw Error('Chord '+(i+1)+' needs a root, a quality, actual chord notes and a valid bass note.');
   if(!Number.isFinite(c.beat)||c.beat<0||!Number.isFinite(c.duration)||c.duration<.0625||c.beat+c.duration>544+1e-7)throw Error('Chord '+(i+1)+' needs a positive length of at least 1/16 beat, ending by beat 545.');
   if(i&&chords[i-1].beat+chords[i-1].duration>c.beat+1e-7)throw Error('Chords '+i+' and '+(i+1)+' overlap. Shorten one or move its start; silent gaps are allowed.');
  }
  return true;
 }
 function editHarmonyRoute(chords,index,values,{key=0,mode='major',qualities={}}={}){
  if(!Array.isArray(chords)||!Number.isInteger(index)||index<0||index>chords.length||chords.length>512||index===chords.length&&chords.length===512)throw Error('Choose an existing chord, or add a chord to a route with fewer than 512 cells.');
  if(!Number.isInteger(key)||key<0||key>11||!Object.hasOwn(MODES,mode))throw Error('Choose a supported key and mode.');
  const numeric=(value,name)=>{if(!['number','string'].includes(typeof value)||String(value).trim()===''||!Number.isFinite(Number(value)))throw Error('Enter a number for '+name+'.');return Number(value);},r=numeric(values.r,'the chord root'),beat=numeric(values.beat,'the start beat'),duration=numeric(values.duration,'the chord length'),q=values.q,bass=values.bass==null||values.bass===''?null:numeric(values.bass,'the bass note'),original=chords[index],sameQuality=!!original&&original.q===q;
  let next=original?copy(original):{};
  if(!sameQuality){
   const formula=Object.hasOwn(qualities,q)?qualities[q]:Object.hasOwn(QUALITIES,q)?QUALITIES[q]:null;
   if(!Array.isArray(formula)||!formula.length||formula.some(n=>!Number.isInteger(n)||n<0||n>36))throw Error('Choose a supported chord quality. An imported collection can be kept or transposed using its existing quality.');
   next={...next,r,q,pcs:[...new Set(formula.map(n=>mod(r+n)))],intervals:copy(formula)};
  }else if(r!==original.r){next.r=r;next.pcs=original.pcs.map(pc=>mod(pc+r-original.r));}
  if(!original||r!==original.r||!sameQuality){next.degree=degree(r,key);next.inside=next.pcs.every(pc=>MODES[mode].includes(mod(pc-key)));next.why='Written in your own harmony route.';}
  if(bass!==null)next.bass=bass;else if(original?.bass!=null)delete next.bass;
  next.beat=beat;next.duration=duration;
  const out=copy(chords);out[index]=next;out.sort((a,b)=>a.beat-b.beat);validateHarmonyRoute(out);
  return{chords:out,index:out.indexOf(next)};
 }
 function harmonyRouteReport(events,chords,key=0){
  validate(events);validateHarmonyRoute(chords);const end=span(events),support=melodySupport(events,chords,0,Math.max(end,span(chords))),noteTime=events.reduce((n,e)=>n+(e.midi===null?0:e.duration),0),gaps=[];let cursor=0;
  for(const c of chords){if(c.beat>cursor+1e-7&&cursor<end)gaps.push({beat:cursor,duration:Math.min(c.beat,end)-cursor});cursor=c.beat+c.duration;}
  if(cursor<end-1e-7)gaps.push({beat:cursor,duration:end-cursor});
  const transitions=chords.slice(1).map((c,i)=>{const before=chords[i],a=before.bass??before.r,b=c.bass??c.r;return{from:i,to:i+1,common:[...new Set(before.pcs)].filter(pc=>c.pcs.includes(pc)),bassBefore:a,bassAfter:b,bassDistance:Math.min(mod(b-a),mod(a-b)),gap:Math.max(0,c.beat-before.beat-before.duration)};});
  return{support,noteTime,uncovered:Math.max(0,noteTime-support.sounding),gaps,transitions,melodyEnd:end,routeEnd:span(chords),tail:Math.max(0,span(chords)-end)};
 }
 function writtenHarmony(events,chords,{previous=null,key=0,mode='major',title='My harmony route'}={}){
  const report=harmonyRouteReport(events,chords,key);if(previous?.length){validateHarmonyRoute(previous);if(recolourSignature(events,previous)===recolourSignature(events,chords))throw Error('This draft has the same sounding chords, timing and bass as your chosen route. Change a chord, bass or timing before keeping another branch.');}
  const label=String(title).trim().slice(0,90)||'My harmony route';
  return{title:label,events:copy(events),arrangement:null,progression:copy(chords),routeEdit:{report,original:copy(previous)},kept:'Every melody note, rest, attack, length and stored guitar position. Your source arrangement remains in its saved version.',changed:chords.length+' chosen chord cell'+(chords.length===1?'':'s')+', with your roots, qualities, bass notes and timing.',why:'Your melody stays fixed while the harmony tells a different story. Inspect held notes through every chord, compare the routes, then use Another melody or Fingerpick to develop a favourite.',signature:recolourSignature(events,chords),development:{family:'harmony',kind:'written-harmony',label:'Your own harmony',recipe:{version:1,key,mode,chords:copy(chords)}}};
 }
 function melodySupport(events,chords,start,end){
  let sounding=0,matched=0;const cells=[];
  for(const chord of chords){const from=Math.max(start,chord.beat),to=Math.min(end,chord.beat+chord.duration);if(to<=from+.000001)continue;const notes=[];
   for(const e of events){if(e.midi===null)continue;const at=Math.max(from,e.beat),until=Math.min(to,e.beat+e.duration);if(until<=at+.000001)continue;const chordTone=chord.pcs.includes(mod(e.midi)),length=until-at;sounding+=length;if(chordTone)matched+=length;notes.push({midi:e.midi,beat:at,duration:length,chordTone,role:chordToneRole(chord,e.midi)});}
   cells.push({chord:copy(chord),beat:from,duration:to-from,notes});
  }
  return{percent:sounding?Number((matched/sounding*100).toFixed(1)):null,sounding,matched,cells};
 }
 const bridgePickups = {
  'gap-auto':'Let my phrase cue a pickup',
  'gap-release':'Wait for my melody to release',
  'gap-held':'Put the change under a held note'
 };
 function bridgeRoom(previous,destination,choice='half') {
  const gap=Math.max(0,destination.beat-previous.beat-previous.duration);
  const pickup=Object.hasOwn(bridgePickups,choice);
  if(gap>1e-6)return {gap,space:pickup?choice:'keep-gap'};
  return {gap:0,space:pickup||choice==='keep-gap'?'half':choice};
 }
 function pickupWindow(events,previous,destination,space,bpm) {
  const gapStart=previous.beat+previous.duration,arrival=destination.beat;
  const earliest=Math.max(gapStart+(arrival-gapStart)/2,arrival-2);
  const minCell=Math.max(.125,(Number(bpm)||90)/600);
  if(arrival<=gapStart+1e-7)throw Error('This pair has no harmonic break. Use space in the preceding chord.');
  if(arrival-earliest<minCell-1e-7)throw Error('The break is too short at this tempo for a chord pickup that leaves the first half open.');
  const notes=events.filter(n=>n.midi!==null).sort((a,b)=>a.beat-b.beat);
  const sounding=ringingStrings(notes,Math.max(span(events),arrival),bpm,{articulated:true});
  const local=sounding.filter(n=>n.beat<arrival-1e-7&&n.beat+n.duration>gapStart+1e-7);
  const sustained=local.filter(n=>n.beat+n.duration>=arrival-1e-7);
  let entry=earliest,cue='space',note=null;
  if(sustained.length){
   if(space==='gap-release')throw Error('Your melody is still sounding at this chord change. Try a held-note pickup or keep the break.');
   const ready=sustained.filter(n=>arrival-Math.max(earliest,n.beat)>=minCell-1e-7);
   // Prefer the most recent held attack that has enough room, then its upper voice.
   note=ready.sort((a,b)=>b.beat-a.beat||b.midi-a.midi)[0];
   if(!note)throw Error('The held note enters too close to this chord change for a pickup at this tempo.');
   entry=Math.max(earliest,note.beat);cue='held';
  }else{
   if(space==='gap-held')throw Error('No melody note sustains to this change. Try a release pickup or keep the break.');
   if(local.length){
    note=local.reduce((a,b)=>a.beat+a.duration>b.beat+b.duration?a:b);
    entry=Math.max(earliest,note.beat+note.duration);cue='release';
   }
   if(arrival-entry<minCell-1e-7)throw Error('There is too little space after the last melody release at this tempo. Keep the break or choose another change.');
  }
  const pickup={gapStart,entry,arrival,cue,melodyMidi:note?.midi??null,
   melodyBeat:note?.beat??null,release:note?note.beat+note.duration:null,openBeats:entry-gapStart};
  return {pickup,sounding,minCell};
 }

 function harmonyBridges(events,chords,options={}){
  validate(events);
  const {key=0,mode='major',targetIndex=1,space='half',method='mix',timing='varied',minimumSupport=0,seed=1}=options,index=Number(targetIndex),minimum=Number(minimumSupport);
  if(!Array.isArray(chords)||chords.length<2||chords.length>510)throw Error('Choose a harmonic route with at least two chords and room for a connecting chord.');
  for(let i=0;i<chords.length;i++){const c=chords[i];if(!c||!Number.isInteger(c.r)||c.r<0||c.r>11||typeof c.q!=='string'||!Array.isArray(c.pcs)||!c.pcs.length||c.pcs.some(p=>!Number.isInteger(p)||p<0||p>11)||!Number.isFinite(c.beat)||c.beat<0||!Number.isFinite(c.duration)||c.duration<.0625||i&&chords[i-1].beat+chords[i-1].duration>c.beat+.000001)throw Error('The harmonic route must contain valid chords in time order without overlaps.');}
  if(!Number.isInteger(index)||index<1||index>=chords.length)throw Error('Choose a destination after the first chord.');
  if(method!=='mix'&&!bridgeMethods[method])throw Error('Choose a supported harmonic approach.');
  if(!['even','late','varied'].includes(timing))throw Error('Choose a supported harmonic timing.');
  if(!Number.isFinite(minimum)||minimum<0||minimum>100)throw Error('Choose melody support between 0 and 100 percent.');
  const source=copy(events),original=copy(chords),previous=original[index-1],destination=original[index],boundary=destination.beat;
  const usingBreak=Object.hasOwn(bridgePickups,space);
  if(!usingBreak&&Math.abs(previous.beat+previous.duration-boundary)>.000001)
   throw Error('This chord change contains a gap. Choose a pickup in the written break, or a directly adjoining pair.');
  const breakPlan=usingBreak?pickupWindow(source,previous,destination,space,options.bpm):null;
  const length=usingBreak?boundary-breakPlan.pickup.entry:space==='half'?previous.duration/2:space==='whole'?previous.duration:Number(space);
  if(!usingBreak&&(!Number.isFinite(length)||length<.0625||length>previous.duration+.000001))
   throw Error('The approach must fit inside the preceding chord. Choose its half or whole duration, or a shorter number of beats.');
  const start=usingBreak?breakPlan.pickup.entry:boundary-length,analysis=breakPlan?.sounding||source;
  const before=melodySupport(analysis,original,start,boundary),random=rng(seed),minor=destination.pcs.includes(mod(destination.r+3))&&!destination.pcs.includes(mod(destination.r+4)),tonal=destination.pcs.includes(mod(destination.r+7))&&(minor||destination.pcs.includes(mod(destination.r+4))),names=Object.keys(bridgeMethods),methods=method==='mix'?names.map((_,i)=>names[mod(Math.trunc(Number(seed))+i,names.length)]):[method],seen=new Set([harmonicBridgeSignature(source,original),...(options.exclude||[])]),pools=new Map(methods.map(name=>[name,[]]));
  const formulas={...QUALITIES,'7b5':[0,4,6,10],'7#11':[0,4,7,10,18]},dominants=['7','9','7b9','7#9'],make=(root,q,role)=>{const intervals=formulas[q],r=mod(root),pcs=[...new Set(intervals.map(n=>mod(r+n)))];return{r,q,pcs,intervals:copy(intervals),degree:degree(r,key),inside:pcs.every(pc=>(MODES[mode]||MODES.major).includes(mod(pc-key))),bridgeRole:role};};
  const blueprints=name=>{
   const r=destination.r,label=chordName(destination);
   if(name==='dominant')return dominants.map(q=>[make(r+7,q,'V of '+label)]);
   if(name==='iiV')return(minor?['m7b5']:['m7','m9']).flatMap(q=>dominants.map(v=>[make(r+2,q,(minor?'iiø':'ii')+' of '+label),make(r+7,v,'V of '+label)]));
   if(name==='tritone')return['7','9','7b5','7#11'].map(q=>[make(r+1,q,'subV of '+label)]);
   if(name==='diminished')return['dim','dim7'].map(q=>[make(r-1,q,'Leading-tone approach to '+label)]);
   return['maj','6','add9','min','m6','madd9'].map(q=>[make(r+5,q,(q.startsWith('m')&&q!=='maj'?'iv':'IV')+' of '+label)]).concat([['maj','min'],['6','m6'],['add9','madd9']].map(pair=>pair.map((q,i)=>make(r+5,q,(i?'iv':'IV')+' of '+label))));
  };
  const starts=usingBreak?[0]:timing==='varied'?[0,.25,.5]:timing==='late'?[.5]:[0],splits=timing==='varied'?[.25,.5,.75]:[.5];
  for(const name of methods)for(const plan of blueprints(name))for(const delay of starts)for(const split of plan.length===1?[1]:splits){
   const entry=start+length*delay,available=boundary-entry,prefixLength=entry-previous.beat,parts=plan.length===1?[available]:[available*split,available*(1-split)];if(parts.some(n=>n<(breakPlan?.minCell??.0625)-1e-7)||!usingBreak&&prefixLength>.000001&&prefixLength<.0625-.000001)continue;
   let at=entry;const added=plan.map((c,i)=>{const chord={...copy(c),beat:at,duration:parts[i]};at+=parts[i];return chord;}),prefix=usingBreak?[copy(previous)]:entry>previous.beat+.000001?[{...copy(previous),duration:entry-previous.beat}]:[],progression=original.slice(0,index-1).concat(prefix,added,original.slice(index)),signature=harmonicBridgeSignature(source,progression);
   if(seen.has(signature))continue;const support=melodySupport(analysis,progression,start,boundary);if(support.sounding&&support.matched/support.sounding*100+.000001<minimum)continue;
   seen.add(signature);const targetName=chordName(destination)+(Number.isInteger(destination.bass)&&destination.bass!==destination.r?'/'+NAMES[destination.bass]:''),reasons={dominant:'A dominant rooted a fifth above '+targetName+' gives that destination a directed pull. Different sevenths and tensions change its colour.',iiV:(minor?'A half-diminished ii and dominant':'A minor ii and dominant')+' form a short preparation into '+targetName+'. The original arrival stays at its own beat.',tritone:'A dominant a semitone above '+targetName+' substitutes for its usual dominant. Their thirds and sevenths form the same tritone; the roots approach the destination differently.',diminished:'The root rises a semitone into '+targetName+'. The diminished triad or seventh gives the approach a different set of moving tones.',plagal:'Harmony rooted a fourth above the destination supplies a plagal colour. Major, minor and major-to-minor versions change the inner-note movement.'},why=reasons[name]+(!tonal?' This destination has no ordinary major/minor triad, so hear this as a root-based colour experiment.':'');
   const pickup=breakPlan?.pickup;
   const cueText=pickup?(pickup.cue==='held'?'Let '+noteName(pickup.melodyMidi)+' ring while the harmony changes.':
    pickup.cue==='release'?'The pickup waits for your '+noteName(pickup.melodyMidi)+' to release.':'The melody leaves this break open.')+
    ' The first '+Number(pickup.openBeats.toFixed(3))+' beats of the break stay unharmonised.':'';
   const splitLabel=added.length===2?' · '+(split===.5?'even pair':split>.5?'long–short':'short–long'):'';
   const title=pickup?added.map(chordName).join(' – ')+' into '+targetName+splitLabel:bridgeMethods[name]+' · '+added.map(chordName).join(' – ');
   const result={events:copy(source),progression,arrangement:null,title,why:cueText?cueText+' '+why:why,kept:'Every melody note, rest, timing value and stored guitar position; the destination chord and all harmony outside the chosen window',changed:added.length+' approach chord'+(added.length===1?'':'s')+' before '+targetName+', with '+Number((boundary-entry).toFixed(3))+' beats of new harmony',bridge:{method:name,targetIndex:index,start,end:boundary,...(pickup?{pickup}:{}),destination:copy(destination),chords:copy(added),original:[copy(previous),copy(destination)],before,support},development:{family:'harmony',label:bridgeMethods[name],kind:'bridge',method:name,targetIndex:index,space,timing,...(pickup?{pickup:copy(pickup)}:{}),minimumSupport:minimum,key:Number(key),mode,seed:Number(seed)},signature};
   pools.get(name).push({result,rank:(support.percent??50)+random()*8-added.length*.1});
  }
  for(const pool of pools.values())pool.sort((a,b)=>b.rank-a.rank);
  const ideas=[];if(method==='mix'){for(const name of methods){const item=pools.get(name).shift();if(item)ideas.push(item.result);if(ideas.length===4)break;}}else ideas.push(...pools.get(method).slice(0,4).map(item=>item.result));
  const limited=usingBreak?'Try a one-chord approach, a lower chord-tone support threshold, or a longer break.':'Fewer fresh approaches fit this timing and melody-support limit. Try varied timing, a wider window, another approach, or a lower support threshold.';
  return{ideas,notice:ideas.length<4?limited:''};
 }
 const textureMethods={broken:'Broken-chord flow',alternating:'Alternating thumb',offbeat:'Offbeat dyads',sparse:'Space and ringing tones',pulse:'Short chord pulses'};
 function textureSignature(result){const line=copy(result.arrangement?.events||result.events).sort((a,b)=>a.beat-b.beat||a.midi-b.midi||a.duration-b.duration);return harmonicBridgeSignature(line,result.progression||[]);}
 // Keep bass on its grid. Delay upper attacks to the release, and merge
 // attacks that would otherwise pile up at the same edge of a short rest.
 function textureRestSlots(slots,gaps){
  const byBeat=new Map();
  function slotAt(beat){
   if(!byBeat.has(beat))byBeat.set(beat,{beat,bass:false,inners:0});
   return byBeat.get(beat);
  }
  for(const slot of slots){
   if(slot.bass)slotAt(slot.beat).bass=true;
   if(!slot.inners)continue;
   const gap=gaps.find(g=>slot.beat>=g.left.event.beat && slot.beat<g.end);
   if(!gap)continue;
   const beat=Math.max(slot.beat,gap.start);
   if(gap.end-beat<.0625)continue;
   const answer=slotAt(beat);
   answer.inners=Math.max(answer.inners,slot.inners);
   answer.releaseBy=gap.end;
  }
  return [...byBeat.values()];
 }
 // Reserve a string through the written sustain and any let-ring tail the Vault player adds.
 function ringingStrings(notes, total, bpm, {articulated=false}={}) {
  const tail = Math.min(8, (Number(bpm) || 90) / 10);
  return notes.map(note => {
   const technique = note.vault?.x || {};
   if (!articulated && !technique.lr) return note;
   const next = Number.isInteger(note.string) && notes.find(n => n.string === note.string && n.beat > note.beat);
   const gate = note.duration * (technique.stac ? .45 : 1);
   const end = Math.min(next?.beat ?? total, total, note.beat + gate + (technique.lr ? tail : 0));
   return {...note, duration: end - note.beat};
  });
 }
 const pulseGestures = [
  {name:'Clipped chord',description:'Strike bass and chord together and release early.'},
  {name:'Held chord',description:'Keep the same attack and give the chord more of the available space.'},
  {name:'Bass then chord',description:'Play the bass on the cue, then answer it with upper chord tones.'},
  {name:'Chord then bass',description:'Place the upper chord tones on the cue and let the bass follow.'}
 ];
 function phrasePulseCues(notes, occupied, total, delay, activity, timing, chordAt) {
  const attacks = [];
  for (const [i,note] of notes.entries()) {
   const touch = note.vault?.x || {};
   const level = (note.velocity ?? .75) * (touch.acc === 2 ? 1.6 : touch.acc ? 1.32 : 1) * (touch.ghost ? .35 : 1);
   const release = note.beat + occupied[i].duration;
   const group = attacks.at(-1);
   if (!group || Math.abs(group.beat - note.beat) > 1e-7) {
    attacks.push({beat:note.beat, reference:note, level, release});
   } else {
    group.release = Math.max(group.release,release);
    if (level > group.level || level === group.level && note.midi > group.reference.midi) {
     group.reference = note;
     group.level = level;
    }
   }
  }
  const eligible = [];
  let soundingUntil = 0;
  for (const [i,attack] of attacks.entries()) {
   soundingUntil = Math.max(soundingUntil,attack.release);
   const beat = timing === 'with' ? attack.beat : soundingUntil;
   const next = attacks[i+1]?.beat ?? total;
   if (beat < delay - 1e-7 || beat >= next - 1e-7) continue;
   const chord = chordAt(beat);
   if (!chord) continue;
   const end = Math.min(next, total, chord.beat + chord.duration);
   if (end - beat >= .0625 - 1e-7) eligible.push({...attack,beat,end});
  }
  // Rank locally so an emphatic opening cannot use up the budget for the entire phrase.
  const width = [4,2,1][activity], selected = [];
  for (let i=0; i<eligible.length; i+=width) {
   selected.push(eligible.slice(i,i+width).reduce((a,b) => a.level >= b.level ? a : b));
  }
  const stride = Math.max(1,Math.ceil(selected.length/32));
  return {cues:selected.filter((_,i) => i%stride===0), sampled:stride>1};
 }
 function phrasePulseSlots(cues, gesture, timing) {
  const slots = [];
  for (const cue of cues) {
   const room = cue.end - cue.beat;
   const played = cue.reference.duration * (cue.reference.vault?.x?.stac ? .45 : 1);
   const space = timing === 'with' ? Math.min(room,Math.max(.0625,played)) : room;
   const add = (offset,length,bass,inners) => slots.push({
    beat:cue.beat+offset, gate:length, bass, inners, reference:cue.reference, level:cue.level, cueBeat:cue.beat
   });
   if (gesture < 2) {
    const length = gesture === 0 ? Math.min(.18,space*.35) : Math.min(.875,space*.88);
    add(0,Math.min(room,Math.max(.0625,length)),true,2);
   } else {
    if (space < .125 - 1e-7) continue;
    const step = Math.min(.25,Math.max(.0625,space/3));
    const first = Math.max(.0625,step*.8);
    add(0,first,gesture===2,gesture===3 ? 2 : 0);
    add(step,Math.max(.0625,Math.min(.625,(space-step)*.8)),gesture===3,gesture===2 ? 2 : 0);
   }
  }
  return slots;
 }
 function textureIdeas(events,chords,options={}){
  validate(events);
  const {method='mix',density='balanced',groove='mixed',entry=0,reach=5,seed=1,fingering={}}=options,delay=Number(entry),spread=Number(reach),activity={sparse:0,balanced:1,flowing:2}[density];
  if(method!=='mix'&&!Object.hasOwn(textureMethods,method)||activity===undefined||!['mixed','straight','syncopated','lilt'].includes(groove))throw Error('Choose a supported texture, activity and rhythm language.');
  if(!Number.isFinite(delay)||delay<0||delay>8||![3,5,7].includes(spread))throw Error('Choose an entry from 0 to 8 beats and a fret spread of 3, 5 or 7.');
  if(!Array.isArray(chords)||!chords.length||chords.length>512)throw Error('Choose a harmonic route before exploring guitar textures.');
  let harmonyEnd=0;for(const c of chords){if(!c||!Number.isInteger(c.r)||c.r<0||c.r>11||typeof c.q!=='string'||!Array.isArray(c.pcs)||!c.pcs.length||c.pcs.some(p=>!Number.isInteger(p)||p<0||p>11)||c.bass!=null&&(!Number.isInteger(c.bass)||c.bass<0||c.bass>11)||!Number.isFinite(c.beat)||c.beat<harmonyEnd-1e-6||!Number.isFinite(c.duration)||c.duration<.0625)throw Error('This harmonic route has invalid or overlapping cells. Edit the route before arranging it.');harmonyEnd=c.beat+c.duration;}
  const source=copy(events),total=span(source),valid=e=>Number.isInteger(e.string)&&e.string>=0&&e.string<6&&Number.isInteger(e.fret)&&e.fret>=0&&e.fret<=24&&TUNING[e.string]+e.fret===e.midi;
  const placed=source.some(e=>e.midi!==null&&!valid(e))?finger(source,fingering):source,main=placed.map((e,i)=>source[i].midi===null||valid(source[i])?copy(source[i]):copy(e)),notes=main.filter(e=>e.midi!==null),chordAt=beat=>chords.find(c=>beat>=c.beat-1e-6&&beat<c.beat+c.duration-1e-6),overlap=(a,b)=>a.beat<b.beat+b.duration-1e-6&&b.beat<a.beat+a.duration-1e-6;
  const leadAt=beat=>{const held=notes.filter(e=>e.beat<=beat+1e-6&&e.beat+e.duration>beat+1e-6);return held.length?held.reduce((a,b)=>a.midi<b.midi?a:b):notes.filter(e=>e.beat<=beat).at(-1)||notes[0];},random=rng(seed),pick=a=>a[Math.floor(random()*a.length)],methods=Object.keys(textureMethods),ideas=[],seen=new Set(options.exclude||[]);
  if(total>512)throw Error('Use a melody ending within 512 beats for these guitar sketches.');
  if(delay>=total-.0625)return{ideas,notice:'The accompaniment enters after this melody ends. Choose an earlier entry or extend the melody.'};
  const phrasePulse = method === 'pulse' && ['with','after'].includes(options.pulseTiming);
  const timing = options.pulseTiming;
  const occupied = phrasePulse ? ringingStrings(notes,total,options.bpm) : notes;
  const cuePlan = phrasePulse ? phrasePulseCues(notes,occupied,total,delay,activity,timing,chordAt) : null;
  if (phrasePulse && !cuePlan.cues.length) return {ideas,notice:timing === 'after'
   ? 'No written rest fits a chord hit after this entry. Shorten a note, release a let-ring string, or choose With my accents.'
   : 'No melody attack has room for a chord hit here. Choose an earlier entry or a longer harmonic route.'};
  const restOnly=!phrasePulse && options.innerTiming==='rests';
  const gaps=restOnly?melodyGaps(main):[];
  if(restOnly&&!gaps.length)return{ideas,notice:'This melody has no internal written rest of at least an eighth of a beat. Shorten a note or set Upper chord notes to Follow the groove.'};
  let lastError='';
  for(let attempt=0;attempt<(phrasePulse?20:128)&&ideas.length<4;attempt++){
   const gesture = attempt % pulseGestures.length;
   if (phrasePulse && ideas.some(r=>r.texture.pulseGesture===gesture)) continue;
   const kind=method==='mix'?methods[mod(Math.trunc(Number(seed))+attempt,methods.length)]:method;if(method==='mix'&&ideas.some(r=>r.texture.method===kind))continue;
   const language=groove==='mixed'?pick(['straight','syncopated','lilt']):groove,slots=[],shift=language==='straight'?.5:language==='lilt'?2/3:pick([.25,.75]),phase=pick([0,.25,.5]),bassAlternateStart=attempt%2;
   for(let block=0;!phrasePulse&&block<total;block+=4){
    const map=new Map(),put=(beat,bass=false,inners=0)=>{if(beat<delay-1e-6||beat>=total-.0625+1e-6)return;const k=Number(beat.toFixed(6)),old=map.get(k)||{beat:k,bass:false,inners:0};old.bass=old.bass||bass;old.inners=Math.max(old.inners,inners);map.set(k,old);};
    if(kind==='alternating'){for(let i=0;i<4;i++){put(block+i,true);if(activity||i%2===attempt%2)put(block+i+shift,false,1);}}
    if(kind==='broken'){put(block,true);put(block+2,true);for(let i=0;i<4;i++){if(activity||i%2===attempt%2)put(block+i+shift,false,1);if(activity===2&&i%2===attempt%2)put(block+i+.875,false,1);}}
    if(kind==='offbeat'){put(block,true);put(block+2,true);for(let i=0;i<4;i++)if(activity||i%2===attempt%2)put(block+i+shift,false,2);}
    if(kind==='sparse'){put(block,true);put(block+1+phase,false,1);if(activity>0)put(block+3+phase,false,1);if(activity===2)put(block+2+shift,false,1);}
    if(kind==='pulse'){for(let i=0;i<4;i++)if(activity||i%2===0)put(block+i+(i%2&&language!=='straight'?shift-.5:0),i%2===0,2);if(activity===2)put(block+3+shift,false,2);}
    slots.push(...map.values());
   }
   const pattern=phrasePulse?phrasePulseSlots(cuePlan.cues,gesture,timing):restOnly?textureRestSlots(slots,gaps):slots;
   pattern.sort((a,b)=>a.beat-b.beat);const stride=phrasePulse?1:Math.max(1,Math.ceil(pattern.length/32)),timeline=pattern.filter((_,i)=>i%stride===0),added=[];let requested=0,bassIndex=0;
   for(let i=0;i<timeline.length;i++){
    const slot=timeline[i],chord=chordAt(slot.beat);if(!chord)continue;const ref=slot.reference||leadAt(slot.beat),group=[];
    const roles=[...(slot.bass?['bass']:[]),...Array(slot.inners).fill('inner')];requested+=roles.length;
    const heardPcs = phrasePulse ? new Set([
     mod(chord.bass??chord.r), ...occupied.filter(e=>e.beat<=slot.beat+1e-7 && e.beat+e.duration>slot.beat+1e-7).map(e=>mod(e.midi)),
     ...added.filter(e=>e.cueBeat===slot.cueBeat).map(e=>mod(e.midi))
    ]) : null;
    for(const role of roles){
     const anchor=Number.isInteger(chord.bass)?chord.bass:chord.r,alternatePc=chord.pcs.includes(mod(chord.r+7))&&mod(chord.r+7)!==anchor?mod(chord.r+7):chord.pcs.find(pc=>pc!==anchor)??anchor,pc=role==='bass'?(kind==='alternating'&&(bassIndex++ + bassAlternateStart)%2?alternatePc:anchor):null;
     const desired=slot.gate??(kind==='sparse'?pick([1,1.5,2]):kind==='pulse'?pick([.125,.25,.375]):role==='bass'?pick([.35,.5,.75]):pick([.25,.375,.5,.75])),end=Math.min(total,chord.beat+chord.duration,slot.beat+desired,role==='inner'?(slot.releaseBy??Infinity):Infinity),active=occupied.filter(e=>e.beat<=slot.beat+1e-6&&e.beat+e.duration>slot.beat+1e-6),heldAdded=added.filter(e=>e.beat<=slot.beat+1e-6&&e.beat+e.duration>slot.beat+1e-6),candidates=[];
     for(let midi=40;midi<=88;midi++){
      if(!chord.pcs.includes(mod(midi))&&!(role==='bass'&&Number.isInteger(chord.bass)&&mod(midi)===chord.bass)||pc!==null&&mod(midi)!==pc||midi>(active.length?Math.min(...active.map(e=>e.midi)):ref.midi)-3||group.some(e=>e.midi===midi))continue;
      for(const p of positions(midi,fingering)){
       if(role==='bass'&&p.string>2||[...active,...heldAdded].some(e=>e.string===p.string))continue;
       const frets=[...active,...heldAdded,p].map(e=>e.fret).filter(f=>f>0);if(frets.length&&Math.max(...frets)-Math.min(...frets)>spread)continue;
       let until=end;
       for(const e of occupied)if(e.beat>slot.beat+1e-6&&(e.string===p.string||midi>e.midi-3))until=Math.min(until,e.beat);
       const length=until-slot.beat;if(length<.0625-1e-6)continue;
       // A future fretted melody note must also be reachable for the whole sustain.
       const during=occupied.filter(e=>overlap(e,{beat:slot.beat,duration:length})),allFrets=[...during,...heldAdded,p].map(e=>e.fret).filter(f=>f>0);if(allFrets.length&&Math.max(...allFrets)-Math.min(...allFrets)>(phrasePulse?3:spread))continue;
       if(phrasePulse && new Set([...during,...heldAdded,p].filter(n=>n.fret>0).map(n=>n.string)).size>4)continue;
       if(phrasePulse && role==='inner' && group.some(n=>n.role==='bass' && midi<=n.midi))continue;
       const previous=added.filter(e=>e.role===role).at(-1),centre=role==='bass'?ref.midi-17:ref.midi-7,voiceMotion=previous?Math.abs(midi-previous.midi)*.2:0;
       // In a small grip the third and seventh can define the harmony with only two upper strings.
       let colourCost=0;
       if(heardPcs && role==='inner'){
        const interval=mod(midi-chord.r);
        const defining=[3,4,10,11].includes(interval) || (chord.q.startsWith('sus') && [2,5].includes(interval));
        colourCost=(heardPcs.has(mod(midi))?8:0)-(defining?2.5:0);
       }
       candidates.push({midi,...p,duration:Math.max(.0625,length),cost:colourCost+Math.abs(midi-centre)*.25+Math.abs(p.fret-(previous?.fret??ref.fret??Number(fingering.position??5)))*.35+voiceMotion+random()*pick([1.5,3,5])});
      }
     }
     candidates.sort((a,b)=>a.cost-b.cost);const chosen=candidates[0];if(!chosen)continue;
     const event={id:'texture-'+attempt+'-'+added.length,midi:chosen.midi,string:chosen.string,fret:chosen.fret,beat:slot.beat,duration:chosen.duration,velocity:phrasePulse?clamp(slot.level*(role==='bass'?.53:.39),.05,.82):role==='bass'?.43:.32,role,...(phrasePulse?{sourceBeat:ref.beat,sourceMidi:ref.midi,cueBeat:slot.cueBeat}:{}),chord:chordName(chord)+(Number.isInteger(chord.bass)&&chord.bass!==chord.r?'/'+NAMES[chord.bass]:''),chordRole:chordToneRole(chord,chosen.midi)+(role==='bass'&&Number.isInteger(chord.bass)&&mod(chosen.midi)===chord.bass?' · chosen bass':'')};added.push(event);group.push(event);heardPcs?.add(mod(event.midi));
    }
   }
   if (phrasePulse) {
    // Never advertise a split hit if only its first half can be played.
    const complete=new Set();
    for(const cue of cuePlan.cues){
     const group=added.filter(n=>n.cueBeat===cue.beat),bass=group.find(n=>n.role==='bass');
     const upper=group.filter(n=>n.role==='inner');
     if(bass && upper.length && upper.every(n=>n.midi>bass.midi) && upper.some(n=>mod(n.midi)!==mod(bass.midi)))complete.add(cue.beat);
    }
    for(let i=added.length-1;i>=0;i--)if(!complete.has(added[i].cueBeat))added.splice(i,1);
   }
   added.sort((a,b)=>a.beat-b.beat||a.midi-b.midi);
   const bass=added.filter(e=>e.role==='bass'),inner=added.filter(e=>e.role==='inner'),pairs=inner.some(e=>inner.some(other=>other!==e&&Math.abs(e.beat-other.beat)<1e-6));
   if(!added.length||restOnly&&!inner.length||kind!=='sparse'&&(!bass.length||!inner.length)||kind==='alternating'&&(bass.length<2||new Set(bass.map(e=>mod(e.midi))).size<2)||!phrasePulse&&['offbeat','pulse'].includes(kind)&&!pairs){lastError=phrasePulse?'No complete chord hit fits under these notes within four consecutive frets. Try Answer in my rests, move the melody higher or change the harmony.':'This texture cannot fit enough lower chord tones around the held melody with these fret/string limits. Try another texture, a wider reach or different source positions.';continue;}
   const reasons={broken:'Bass marks the pulse while single chord tones weave between it.',alternating:'A regular thumb alternates the chosen bass (or root) with the fifth where available, or another chord tone. Inner entries vary around it; impossible attacks are omitted.',offbeat:'Two-note chord colours answer on offbeat entries over a lighter bass.',sparse:'Fewer attacks and longer releases leave the melody room to speak. Held notes stop before a conflicting chord, guitar string or melodic entry.',pulse:'Short two-note chord groups supply a rhythmic pulse while the melody stays in front.'},arrangement={kind:'texture',events:[...main.filter(e=>e.midi!==null).map(e=>({...copy(e),role:'melody'})),...added].sort((a,b)=>a.beat-b.beat||a.midi-b.midi),chords:copy(chords),why:reasons[kind]},result={events:copy(source),progression:copy(chords),arrangement,title:textureMethods[kind],kept:'Every melody event, rest, timing value and stored position; your chosen harmony',changed:added.length+' added bass/inner attacks with '+language+' delivery',why:restOnly?'The bass follows the groove. Upper chord tones enter in the written rests and release by the next melody attack.':reasons[kind],texture:{method:kind,events:copy(added),density,groove:language,entry:delay,reach:spread,considered:requested,omitted:requested-added.length,sampled:stride>1},development:{family:'fingerpick',kind:'texture',...(restOnly?{innerTiming:'rests'}:{}),label:textureMethods[kind],method:kind,density,groove:language,entry:delay,reach:spread,seed:Number(seed),attempt}};
   if (phrasePulse) {
    const label=pulseGestures[gesture].name;
    const place=timing==='with'?'with the accents':'in the rests';
    const hits=new Set(added.map(n=>n.cueBeat)).size;
    const firstGrip=added.filter(e=>e.cueBeat===added[0].cueBeat).map(e=>noteName(e.midi)).join('–');
    result.title=label+' · '+place+' · '+firstGrip;
    result.why=pulseGestures[gesture].description+' '+(timing==='with'
     ? 'The chord follows the timing and strength of your selected attacks.'
     : 'Each answer starts at a release and ends before the melody returns.');
    result.changed=hits+(hits===1?' chord hit':' chord hits')+' '+place+'. The first follows '+noteName(added[0].sourceMidi)+' on phrase beat '+Number((added[0].sourceBeat+1).toFixed(3))+'.';
    if(hits<cuePlan.cues.length)result.changed+=' '+(cuePlan.cues.length-hits)+' of the chosen cues could not fit this gesture.';
    result.arrangement.why=result.why;
    Object.assign(result.texture,{pulseGesture:gesture,pulseTiming:timing,groove:'phrase',reach:3,sampled:cuePlan.sampled,cues:hits});
    Object.assign(result.development,{pulseGesture:gesture,pulseTiming:timing,label:result.title,groove:'phrase',reach:3});
   }
   const signature=textureSignature(result);if(seen.has(signature))continue;seen.add(signature);result.signature=signature;ideas.push(result);
  }
  return{ideas,notice:ideas.length<4?(lastError||'Fewer fresh textures fit this melody and these limits. Try a different texture, activity or guitar range.'):''};
 }
 // Follow the Vault player's written note gates. A later attack closes the same string.
 function replyGates(notes,total,bpm){
  const bps=(Number(bpm)||90)/60,ends=Array(notes.length),nextBeat=new Map();
  const order=notes.map((n,i)=>i).sort((a,b)=>notes[a].beat-notes[b].beat);
  // Read simultaneous attacks together so one stroke cannot choke its own onset.
  for(let end=order.length;end>0;){
   const beat=notes[order[end-1]].beat;
   let start=end-1;while(start>0&&notes[order[start-1]].beat===beat)start--;
   for(let j=start;j<end;j++){
    const i=order[j],n=notes[i],x=n.vault?.x||{};
    const next=Number.isInteger(n.string)?nextBeat.get(n.string):undefined;
    const written=beat+n.duration*(x.stac?.45:1);
    let release=x.lr?Math.min(next??written+8,written+6*bps):written;
    if(next!==undefined){
     release=Math.min(release,next);
     if((x.leg||x.sl==='legato')&&next<=beat+n.duration+1e-7)release=next;
    }
    if(x.pm)release=Math.min(release,beat+Math.max(.09*bps,Math.min(.24*bps,n.duration)));
    ends[i]={...n,duration:Math.min(release,total)-beat};
   }
   for(let j=start;j<end;j++)nextBeat.set(notes[order[j]].string,beat);
   end=start;
  }
  return ends;
 }
 // Map the union of sounding notes, so a ringing string can cover another voice's rest.
 function replySpaces(events,bpm=90) {
  validate(events);
  const notes=events.filter(e=>e.midi!==null).sort((a,b)=>a.beat-b.beat),total=span(events);
  const occupied=replyGates(notes,total,bpm);
  const gaps=[];
  let release=0,left=null;
  for(const note of [...occupied].sort((a,b)=>a.beat-b.beat||b.midi-a.midi)){
   if(note.beat>release+1e-7)gaps.push({start:release,end:note.beat,left,right:note});
   const end=note.beat+note.duration;
   if(end>release+1e-7 || Math.abs(end-release)<1e-7 && (!left || note.midi>left.midi)){
    release=end;left=note;
   }
  }
  if(total>release+1e-7)gaps.push({start:release,end:total,left,right:null});
  return {occupied,gaps};
 }

 // Approach a chord tone by step in the rest. The melody and counterline then
 // meet on the written return, in an imperfect consonance selected by the player.
 function meetReturningMelody(source,main,chords,spaces,options) {
  const {register='below',key=0,mode='major',returnAt='longest',pickupTiming='match',fingering={}}=options;
  const bps=(Number(options.bpm)||90)/60,minimum=Math.max(.0625,.07*bps),eps=1e-7;
  if(!Object.hasOwn(MODES,mode)||!['match','release','late'].includes(pickupTiming))throw Error('Choose a supported mode and pickup timing.');
  const gaps=spaces.gaps.filter(g=>g.left&&g.right&&g.end-g.start>=minimum-eps);
  const empty=notice=>({ideas:[],notice});
  if(!gaps.length)return empty('No internal rest has room for a pickup. Shorten a release, lift a ringing string, or select a longer phrase.');
  const gap=returnAt==='longest'?gaps.reduce((a,b)=>b.end-b.start>a.end-a.start?b:a):
   gaps.find(g=>Math.abs(g.end-Number(returnAt))<eps);
  if(!gap)return empty('That return is outside the current phrase. Choose another returning note.');
  const arrival=gap.end,lead=gap.right,space=arrival-gap.start;
  const width=Math.min(space,pickupTiming==='release'?space:pickupTiming==='late'?space/4:Math.min(gap.left.duration,2));
  if(width<minimum-eps||width>32)return empty('That pickup is outside the playable length range. Choose another pickup timing or another rest.');
  const entry=arrival-width;
  const chordAt=t=>chords.find(c=>t>=c.beat-eps&&t<c.beat+c.duration-eps);
  const before=chordAt(entry),dest=chordAt(arrival);
  if(chords.length&&(!before||!dest))return empty('The pickup or the returning note is in a written chord break. Choose a different return or move the pickup.');
  const nextAttack=spaces.occupied.find(n=>n.beat>arrival+eps)?.beat??Infinity;
  const hold=Math.min(1,lead.duration,nextAttack-arrival,dest?dest.beat+dest.duration-arrival:Infinity);
  const pickupLength=Math.min(width,before?before.beat+before.duration-entry:Infinity);
  if(Math.min(hold,pickupLength)<minimum-eps)return empty('There is too little room to sound both the pickup and the landing before the next attack or chord change.');
  const withLead=spaces.occupied.filter(n=>n.beat<=arrival+eps&&n.beat+n.duration>arrival+eps);
  const sign=register==='above'?1:-1,inMode=m=>MODES[mode].includes(mod(m-key));
  const pitchName=c=>c?chordName(c)+(c.bass!=null&&c.bass!==c.r?'/'+NAMES[c.bass]:''):'';
  const role=(m,c)=>c?chordToneRole(c,m):degree(m,key);
  const responseTouch=n=>{
   const x=n.vault?.x||{};
   return clamp((n.velocity??.75)*(x.acc===2?1.6:x.acc?1.32:1)*(x.ghost?.35:1)*.67,.05,.9);
  };
  const ideas=[],seen=new Set(options.exclude||[]);
  for(const intervals of [[3,4],[8,9]])for(const direction of [1,-1]){
   const candidates=[];
   for(const semitones of intervals){
    const target=lead.midi+sign*semitones;
    if(target<40||target>88||!(dest?dest.pcs.includes(mod(target)):inMode(target)))continue;
    if(withLead.some(n=>sign*(target-n.midi)<=0))continue;
    const step=[1,2].find(d=>inMode(target-direction*d));
    if(!step)continue;
    const approach=target-direction*step;
    if(approach<40||approach>88)continue;
    for(const land of positions(target,fingering)){
     if(withLead.some(n=>n.string===land.string))continue;
     const frets=[land.fret,...withLead.map(n=>n.fret)].filter(f=>f>0);
     if(frets.length>4||frets.length&&Math.max(...frets)-Math.min(...frets)>3)continue;
     for(const pickup of positions(approach,fingering)){
      if(pickup.fret&&land.fret&&Math.abs(pickup.fret-land.fret)>3)continue;
      const cost=(inMode(target)?0:1)+(before && !before.pcs.includes(mod(approach)) ? .8 : 0)
       +Math.abs(pickup.string-land.string)*.6+Math.abs(pickup.fret-land.fret)*.18
       +Math.abs(pickup.fret-(gap.left.fret??5))*.13+Math.abs(land.fret-(lead.fret??5))*.17;
      candidates.push({target,approach,land,pickup,semitones,cost});
     }
    }
   }
   candidates.sort((a,b)=>a.cost-b.cost);
   if(!candidates.length)continue;
   const {target,approach,land,pickup,semitones}=candidates[0];
   const interval={3:'minor third',4:'major third',8:'minor sixth',9:'major sixth'}[semitones];
   const title=noteName(approach)+' → '+noteName(target)+' · '+interval+' '+register+' '+noteName(lead.midi);
   const make=(id,midi,pos,beat,duration,ref,chord,relationship)=>({id,midi,...pos,beat,duration,
    velocity:responseTouch(ref),role:'countermelody',sourceBeat:ref.beat,sourceMidi:ref.midi,chord:pitchName(chord),chordRole:role(midi,chord),relationship});
   const voice=[make('reply-pickup',approach,pickup,entry,pickupLength,gap.left,before,'Step into the return'),
    make('reply-landing',target,land,arrival,hold,lead,dest,interval+' '+register+' the returning note')];
   const why=noteName(approach)+' approaches '+noteName(target)+' by '+stepName(approach,target)+'. '+noteName(lead.midi)+' returns on that attack'+(dest?' over '+pitchName(dest):'')+'.';
   const meeting={entry,arrival,end:arrival+hold,leadBeat:gap.left.beat,gapStart:gap.start,leadMidi:lead.midi,
    pickupMidi:approach,landingMidi:target,interval,register,pickupTiming};
   const arrangement={kind:'countermelody',events:[...main.filter(e=>e.midi!==null).map(e=>({...copy(e),role:'melody'})),...voice].sort((a,b)=>a.beat-b.beat||a.midi-b.midi),chords:copy(chords),why};
   const result={events:copy(source),progression:copy(chords),arrangement,title,why,meeting,
    kept:'Your melody, fingering, rests and chosen harmony.',changed:'One note answers in the rest. A second joins the returning melody.',
    dialogue:{method:'gaps',events:copy(voice),entry,register,considered:2,omitted:0},
    development:{family:'countermelody',kind:'gaps',replyEnding:'meet',label:title,returnAt:arrival,pickupTiming,register,interval,key,mode}};
   result.signature=musicalSignature(result);
   if(!seen.has(result.signature)){seen.add(result.signature);ideas.push(result);}
  }
  return {ideas,notice:ideas.length?ideas.length+' playable '+(ideas.length===1?'landing':'landings')+' at this return. Compare the third and sixth wherever both fit.':
   'No new third or sixth fits the returning note, harmony and free guitar strings. Try the other register or choose another return.'};
 }
 function stepName(from,to){return (Math.abs(to-from)===1?'a semitone':'a whole tone')+(to>from?' up':' down');}

 const counterMethods={gaps:'Reply in the silences',contrary:'Move in opposite directions',imitation:'Echo your own contour',anchor:'Keep a repeating anchor'};
 function countermelodyIdeas(events,chords,options={}){
  validate(events);
  const {key=0,mode='major',method='mix',register='below',density='balanced',entry=.5,seed=1,fingering={}}=options,delay=Number(entry);
  const exact=method==='imitation'&&options.echoPitches==='octave';
  const meeting=method==='gaps'&&options.replyEnding==='meet';
  if((exact||meeting)&&chords==null)chords=[];
  if(method!=='mix'&&!counterMethods[method])throw Error('Choose a supported second-voice approach.');
  if(!['above','below'].includes(register)||!['sparse','balanced','flowing'].includes(density))throw Error('Choose a supported register and activity level.');
  if(!meeting&&(!Number.isFinite(delay)||delay<.0625||delay>8))throw Error('Choose an entry delay between 1/16 and 8 beats.');
  if(!Array.isArray(chords)||(!exact&&!meeting&&!chords.length)||chords.length>512||chords.some(c=>!c||!Number.isInteger(c.r)||c.r<0||c.r>11||typeof c.q!=='string'||!Number.isFinite(c.beat)||c.beat<0||!Number.isFinite(c.duration)||c.duration<.0625||!Array.isArray(c.pcs)||!c.pcs.length||c.pcs.some(pc=>!Number.isInteger(pc)||pc<0||pc>11)))throw Error('Choose a valid harmonic route before adding a second voice.');
  const source=copy(events),total=span(source),validPosition=e=>Number.isInteger(e.string)&&e.string>=0&&e.string<6&&Number.isInteger(e.fret)&&e.fret>=0&&e.fret<=24&&TUNING[e.string]+e.fret===e.midi;
  let main=source;
  if(source.some(e=>e.midi!==null&&!validPosition(e))){const placed=finger(source,fingering);main=placed.map((e,i)=>source[i].midi===null||validPosition(source[i])?copy(source[i]):e);}
  const notes=main.filter(e=>e.midi!==null),harmony=copy(chords).sort((a,b)=>a.beat-b.beat),chordAt=beat=>harmony.find(c=>beat>=c.beat-.000001&&beat<c.beat+c.duration-.000001),overlap=(a,b)=>a.beat<b.beat+b.duration-.000001&&b.beat<a.beat+a.duration-.000001;
  const outer=list=>list.reduce((a,b)=>(register==='above'?b.midi>a.midi:b.midi<a.midi)?b:a),leadAt=beat=>{const active=notes.filter(e=>e.beat<=beat+.000001&&e.beat+e.duration>beat+.000001);return active.length?outer(active):notes.filter(e=>e.beat<=beat+.000001).at(-1)||notes[0];};
  const spaces=replySpaces(main,options.bpm),gaps=spaces.gaps;
  if(meeting)return meetReturningMelody(source,main,harmony,spaces,options);
  const attacks=notes.filter((e,i)=>!i||e.beat!==notes[i-1].beat).map(e=>leadAt(e.beat)),random=rng(seed),pick=list=>list[Math.floor(random()*list.length)],methods=Object.keys(counterMethods),ideas=[],seen=new Set(options.exclude||[]),activity={sparse:0,balanced:1,flowing:2}[density],direction=register==='above'?1:-1;
  // Imitate the highest fresh attack, even when a lower pedal is still ringing.
  const melodyAttacks=[];
  for(const note of notes){
   const last=melodyAttacks.at(-1);
   if(!last||last.beat!==note.beat)melodyAttacks.push(note);
   else if(note.midi>last.midi)melodyAttacks[melodyAttacks.length-1]=note;
  }
  // A new voice must leave room for the original guitar's let-ring tails.
  const echoOccupancy=ringingStrings(notes,total,options.bpm);
  if(delay>total-.0625)return{ideas,notice:'The entry falls after this sketch ends. Choose an earlier entry or extend your original idea.'};
  let lastError='';
  for(let attempt=0;attempt<(exact?1:128)&&ideas.length<4;attempt++){
   const kind=method==='mix'?methods[mod(Math.trunc(Number(seed))+attempt,methods.length)]:method;
   if(method==='mix'&&ideas.some(r=>r.dialogue.method===kind))continue;
   if(kind==='gaps'&&!gaps.some(g=>g.end-Math.max(g.start,delay)>=.0625)){lastError='No sounding gap is available after the entry. Shorten a release, add a rest, or choose another approach.';continue;}
   const flavour=Math.floor(attempt/4),phase=pick([0,.125,.25]),slots=[];
   if(kind==='gaps'){
    const unit=pick(activity===0?[.5,1]:activity===1?[.25,.5]:[.125,.25,.5]);
    for(const gap of gaps){const start=Math.max(gap.start,delay)+Math.min(phase,(gap.end-Math.max(gap.start,delay))/3);for(let at=start;at<gap.end-.0625+.000001&&slots.length<1024;at+=unit)slots.push({beat:at,end:Math.min(gap.end,at+unit),reference:leadAt(at)});}
   }else if(kind==='imitation'){
    const keepEvery=activity===0?2:1,parity=activity===0?flavour%2:0;
    melodyAttacks.forEach((note,i)=>{if(i%keepEvery===parity&&note.beat+delay<total-.0625+.000001)slots.push({beat:note.beat+delay,end:Math.min(total,note.beat+delay+note.duration),reference:leadAt(note.beat+delay),echo:note});});
   }else if(kind==='contrary'){
    attacks.filter(e=>e.beat>=delay-.000001).forEach((note,i)=>{if(activity||i%2===flavour%2)slots.push({beat:note.beat,end:total,reference:note});});
   }else{
    const unit=[2,1,.5][activity],offset=delay+phase;
    for(let at=offset;at<total-.0625+.000001&&slots.length<1024;at+=unit)slots.push({beat:at,end:Math.min(total,at+unit),reference:leadAt(at)});
   }
   // Bound long sketches without piling all of their added notes at the beginning.
   const stride=Math.max(1,Math.ceil(slots.length/128)),timeline=slots.filter((_,i)=>i%stride===0&&slots[i].beat<=512),voice=[];
   let contraryMoves=0;
   const transposition=direction*pick([2,4,5,7]),baseOffset=direction*pick([5,7,9,12]);
   for(let i=0;i<timeline.length;i++){
    const slot=timeline[i],chord=chordAt(slot.beat);if(!chord&&!exact)continue;
    const touch=slot.echo?.vault?.x||{};
    // Use the Vault player's staccato gate and dynamic markings once, on the new attack.
    const gate=slot.echo?slot.echo.duration*(touch.stac?.45:1):Infinity;
    const available=Math.min(32,slot.end-slot.beat,(timeline[i+1]?.beat??total)-slot.beat,
     exact?Infinity:chord.beat+chord.duration-slot.beat,gate);
    const length=slot.echo?available:available*pick(kind==='anchor'?[.65,.85,1]:[.65,.8,1]);
    const velocity=slot.echo?clamp((slot.echo.velocity??.8)*.6*(touch.acc===2?1.6:touch.acc?1.32:1)*(touch.ghost?.35:1),.05,1):.48;
    if(length<.0625-.000001)continue;
    const event={beat:slot.beat,duration:Math.max(.0625,length)},active=(slot.echo?echoOccupancy:kind==='gaps'?spaces.occupied:notes).filter(n=>overlap(n,event)),reference=slot.reference,previous=voice.at(-1),motion=previous?Math.sign(reference.midi-previous.sourceMidi):0;
    const target=exact?slot.echo.midi+12*direction:kind==='imitation'?scalePitch(scaleIndex(slot.echo.midi,key,mode)+transposition,key,mode):kind==='anchor'&&previous?previous.midi:kind==='contrary'&&previous?previous.midi-motion*pick([1,2,3]):previous?previous.midi+pick([-2,-1,1,2]):reference.midi+baseOffset;
    const candidates=[];
    for(let midi=40;midi<=88;midi++){
     if((exact?midi!==target:!chord.pcs.includes(mod(midi)))||previous&&Math.abs(midi-previous.midi)>12)continue;
     const against=exact||active.length?active:[reference];
     if(against.some(n=>register==='above'?midi<n.midi+3:midi>n.midi-3))continue;
     if(kind==='contrary'&&previous&&motion&&Math.sign(midi-previous.midi)!==-motion)continue;
     for(const p of positions(midi,fingering)){
      if(active.some(n=>n.string===p.string))continue;
      const fretted=[...active.map(n=>n.fret),p.fret].filter(f=>f>0);if(fretted.length&&Math.max(...fretted)-Math.min(...fretted)>5)continue;
      const anchorCost=kind==='anchor'&&previous&&midi!==previous.midi?50:0,clash=active.some(n=>[1,2,6,10,11].includes(mod(midi-n.midi)))?2:0;
      candidates.push({midi,...p,cost:anchorCost+Math.abs(midi-target)*1.8+(previous?Math.abs(midi-previous.midi)*.35:0)+Math.abs(p.fret-(previous?.fret??reference.fret??Number(fingering.position??5)))*.25+clash+(exact?0:random()*2.2)});
     }
    }
    candidates.sort((a,b)=>a.cost-b.cost);const chosen=candidates[0];if(!chosen)continue;
    const relation=kind==='gaps'?'In a sounding gap':kind==='imitation'?'Echo of beat '+Number((slot.echo.beat+1).toFixed(3)):kind==='contrary'&&previous&&motion?'Opposite to the melody':kind==='anchor'&&previous&&previous.midi===chosen.midi?'Anchor repeated':'Chord-tone entry';
    if(kind==='contrary'&&previous&&motion)contraryMoves++;
    voice.push({id:'voice-'+attempt+'-'+i,midi:chosen.midi,string:chosen.string,fret:chosen.fret,...event,velocity,role:'countermelody',sourceMidi:slot.echo?.midi??reference.midi,sourceBeat:slot.echo?.beat??reference.beat,relationship:relation,chordRole:chord?chordToneRole(chord,chosen.midi):'',chord:chord?chordName(chord):''});
   }
   if(exact&&!slots.length){lastError='The delayed attacks fall past the phrase ending. Choose an earlier entrance or a longer phrase.';continue;}
   if(!voice.length){lastError=exact?'No octave echo fits this entrance on a free string in the chosen register. Try an earlier entrance, switch above or below, or fit the echo to chord tones.':'No second voice fits this entry, register and guitar range. Try the other register, an earlier entry, or wider fret/string limits.';continue;}
   if(kind==='contrary'&&!contraryMoves){lastError='No opposite movement fits these notes and positions. Try a longer moving melody, the other register, or a different approach.';continue;}
   const reasons={gaps:'The reply uses actual silence after your notes release. It never plays over a held melody note.',contrary:'When the source moves between added attacks, the second line moves the other way. Entries that cannot fit are left out.',imitation:'The echo follows your attacks, accents, ghosts and short releases '+delay+' beats later. Its pitches follow the chord sounding at each entry.',anchor:'A repeated chord tone holds its place while your melody moves. The anchor changes only when harmony, register or guitar positions require it.'};
   let title=counterMethods[kind];
   if(exact){
    const when=({0.25:'¼ beat',0.5:'½ beat',1:'1 beat',2:'2 beats'})[delay]||delay+' beats';
    title='Octave '+register+' · '+when+' later'+(density==='sparse'?' · alternate attacks':'');
    const picked=density==='sparse'?Math.ceil(melodyAttacks.length/2):melodyAttacks.length;
    const late=picked-slots.length,blocked=timeline.length-voice.length;
    const details=[];
    if(density==='sparse')details.push('It follows every other attack.');
    if(late)details.push(late+(late===1?' attack falls':' attacks fall')+' too late to sound inside the phrase.');
    if(slots.length>timeline.length)details.push('A long phrase is sampled across its full length.');
    if(blocked)details.push(blocked+(blocked===1?' entry is':' entries are')+' omitted for timing, register or guitar fingering.');
    reasons.imitation=voice.length+' of '+melodyAttacks.length+' source attacks return one octave '+register+', '+when+' later. The echo keeps passing notes, accents, short releases and rests, and ends inside your phrase.'+(details.length?' '+details.join(' '):'');
   }
   const arrangement={kind:'countermelody',events:[...main.filter(e=>e.midi!==null).map(e=>({...copy(e),role:'melody'})),...voice].sort((a,b)=>a.beat-b.beat||a.midi-b.midi),chords:copy(chords),why:reasons[kind]},result={events:copy(source),progression:copy(chords),arrangement,title,kept:'Every source melody note, rest, timing value and stored guitar position'+(chords.length?', plus your chosen harmony':''),changed:'A second voice '+register+' the original, with '+voice.length+' added attacks',why:reasons[kind],dialogue:{method:kind,events:copy(voice),entry:delay,register,density,considered:timeline.length,omitted:timeline.length-voice.length},development:{family:'countermelody',label:title,kind,...(kind==='imitation'?{echoPitches:exact?'octave':'chord'}:{}),register,density,entry:delay,key:Number(key),mode,seed:Number(seed)}};
   const signature=musicalSignature(result);if(seen.has(signature))continue;seen.add(signature);result.signature=signature;ideas.push(result);
  }
  return{ideas,notice:exact?(ideas.length?'':lastError):ideas.length<4?(lastError||'Fewer fresh second voices fit this sketch. Change the approach, activity, entry or register to explore further.'):''};
 }
 function arrangementLayers(arrangement,{includeMuted=false}={}){if(!arrangement?.events)return[];const muted=new Set(arrangement.mutedRoles||[]),order=['melody','countermelody','bass','inner'];return order.map(role=>({role,muted:muted.has(role),events:arrangement.events.map((event,index)=>({...event,index})).filter(event=>event.role===role&&(includeMuted||!muted.has(role)))})).filter(layer=>layer.events.length);}
 function editArrangementEvent(arrangement,index,patch={}){if(!arrangement?.events?.[index])throw Error('Choose an arrangement note to edit.');const out=copy(arrangement),event=out.events[index];if(event.role==='melody')throw Error('Edit the original melody in Notes & fretboard.');const next={...event,...patch};for(const key of ['beat','duration','velocity','string','fret'])next[key]=Number(next[key]);if(!Number.isFinite(next.beat)||next.beat<0||next.beat>512)throw Error('Start beat must be between 0 and 512.');if(!Number.isFinite(next.duration)||next.duration<.0625||next.duration>32)throw Error('Length must be between 1/16 and 32 beats.');if(!Number.isFinite(next.velocity)||next.velocity<.1||next.velocity>1)throw Error('Touch must be between 10% and 100%.');if(!Number.isInteger(next.string)||next.string<0||next.string>5)throw Error('Choose one of the six guitar strings.');if(!Number.isInteger(next.fret)||next.fret<0||next.fret>24)throw Error('Fret must be between 0 and 24.');next.midi=TUNING[next.string]+next.fret;if(next.midi<40||next.midi>88)throw Error('That position is outside the supported guitar range.');if(out.events.some((other,i)=>i!==index&&Math.abs(other.beat-next.beat)<.001&&other.string===next.string))throw Error('That string already has a note at this beat. Move one attack or choose another string.');out.events[index]=next;out.events.sort((a,b)=>a.beat-b.beat||(a.midi-b.midi));return out;}
 const developmentFamilies={answer:'Call and response',fill:'Licks between phrases',melody:'Melodic alternatives',rhythm:'New rhythmic phrasing',fragment:'Develop a small fragment',space:'Space and release lengths',harmony:'Different harmonic meanings',countermelody:'A second melodic voice',fingerpick:'Guitar textures'};
 // Identity is the sounding music, not labels, event IDs, velocity or guitar position.
 function musicalSignature(result){const line=result.arrangement?.events||result.events;return JSON.stringify([line.map(e=>[e.midi,Number(e.beat.toFixed(5)),Number(e.duration.toFixed(5)),e.role||'melody']),result.progression?.map(c=>[c.r,c.q,c.beat,c.duration])||null]);}
 function extendProgression(chords,total,cycleLength){
  if(!chords?.length)return null;
  const cycle=Math.max(span(chords),Number.isFinite(cycleLength)?cycleLength:0);
  if(!cycle)return copy(chords);
  const out=[];
  for(let start=0;start<total-.001;start+=cycle)for(const c of chords){
   const beat=start+c.beat,duration=Math.min(c.duration,total-beat);
   if(duration<.0625)continue;
   if(out.length>=512)throw Error('Use a shorter idea to repeat this harmonic route.');
   out.push({...copy(c),beat,duration});
  }
  return out;
 }
 function developIdeas(events,options={}){
  validate(events);const {key=0,mode='major',seed=1,family='mix',level='balanced',groove='mixed',target=null}=options;
  if(family!=='mix'&&!developmentFamilies[family])throw Error('Choose a development direction.');
  if(family==='fill'&&melodyGaps(events).length)return gapFills(events,{...options,gapIndex:options.fillGap??0,notes:options.fillNotes??({subtle:2,balanced:4,adventurous:6}[level]||4),method:options.fillMethod||'mix',feel:options.fillFeel||groove,approach:options.fillApproach||'any',entry:options.fillEntry??0,maxLeap:options.fillLeap??7});
  if(family==='rhythm')return rhythmBranches(events,{...options,method:options.rhythmMethod||'mix',unit:options.rhythmUnit??.25,anchors:options.rhythmAnchors||'both'});
  if(family==='melody')return melodyBranches(events,{...options,method:options.melodyMethod||'mix',opening:options.melodyOpening||'first',landing:options.melodyLanding??'keep',maxLeap:Number(options.melodyLeap??7)});
  const amount={subtle:1,balanced:2,adventurous:3}[level]||2,random=rng(seed),source=copy(events),sounding=source.filter(e=>e.midi!==null),total=span(source),first=sounding[0],last=sounding.at(-1),pick=values=>values[Math.floor(random()*values.length)],shift=(m,n)=>fitRange(scalePitch(scaleIndex(m,key,mode)+n,key,mode)),clean=line=>line.sort((a,b)=>a.beat-b.beat||(a.midi??0)-(b.midi??0)).map((e,i)=>({...e,id:'d'+i}));
  const sourceSignature=musicalSignature({events:source,progression:options.chords||null}),seen=new Set([sourceSignature,...(options.exclude||[])]),ideas=[],families=Object.keys(developmentFamilies),start=mod(Number(seed),families.length);let harmonicPaths=null,lastError='';
  const retime=line=>{let at=0;const avg=span(line)/line.length,unit=clamp(Math.round(avg*2)/4,.125,2),cells={straight:[1,1,2,2,3,4],syncopated:[3,1,1,3,2,2],lilt:[2,1,2,1,4,2]},language=groove==='mixed'?pick(Object.keys(cells)):groove,cell=cells[language]||cells.straight,offset=Math.floor(random()*cell.length);return line.map((e,i)=>{const length=clamp(unit*cell[mod(i+offset,cell.length)]*(amount===3&&random()<.25?.5:1),.0625,32),n={...e,beat:at,duration:length};at+=length;return n;});};
  const alter=(line,flavour=0)=>{const out=copy(line),notes=out.filter(e=>e.midi!==null),keep=notes.length>1?Math.max(1,Math.floor(notes.length*(amount===1?.6:.3))):0,indices=notes.map((_,i)=>i).slice(flavour===0?Math.max(keep,notes.length-2):keep),count=Math.max(1,Math.ceil(indices.length*amount/3));for(let i=indices.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[indices[i],indices[j]]=[indices[j],indices[i]];}indices.slice(0,count).forEach(index=>{const e=notes[index],steps=pick(flavour===1||amount===1?[-1,1]:flavour===3?[-amount-1,amount+1]:[-2,-1,1,2]);e.midi=flavour===2?fitRange(scalePitch(2*scaleIndex(notes[0].midi,key,mode)-scaleIndex(e.midi,key,mode),key,mode)):shift(e.midi,steps);});if(target!==null)notes.at(-1).midi=nearestPc(notes.at(-1).midi,mod(Number(key)+Number(target)));return out;};
  for(let attempt=0;attempt<96&&ideas.length<4;attempt++){
   const kind=family==='mix'?families[mod(start+attempt,families.length)]:family;if(family==='mix'&&ideas.some(r=>r.development.family===kind))continue;
   const flavour=mod(attempt,4),generationSeed=(Number(seed)+attempt*7919)>>>0;let line=copy(source),arrangement=null,progression=copy(options.chords||null),sections=null,dialogue=null,texture=null,textureRecipe=null,rhythm=null,rhythmRecipe=null,melodic=null,melodyRecipe=null,gapFill=null,gapRecipe=null,title='',kept='',changed='',why='';
   try{
    if(kind==='melody'){const batch=melodyBranches(source,{...options,seed:generationSeed,method:options.melodyMethod||'mix',opening:options.melodyOpening||'first',landing:options.melodyLanding??'keep',maxLeap:Number(options.melodyLeap??7),exclude:[...seen]}),branch=batch.ideas[0];if(!branch)throw Error(batch.notice);line=branch.events;({melodic,title,kept,changed,why}=branch);melodyRecipe=branch.development;}
    if(kind==='rhythm'){const batch=rhythmBranches(source,{...options,seed:generationSeed,method:options.rhythmMethod||'mix',unit:options.rhythmUnit??.25,anchors:options.rhythmAnchors||'both',exclude:[...seen]}),branch=batch.ideas[0];if(!branch)throw Error(batch.notice);line=branch.events;({rhythm,title,kept,changed,why}=branch);rhythmRecipe=branch.development;}
    if(kind==='answer'){
     if(source.length*2>256)throw Error('Use up to 128 events for a full call and response.');
     let reply=alter(source,flavour);if(flavour===1)reply=reply.slice(Math.floor(reply.length/2));if(flavour===2){const centre=scaleIndex(first.midi,key,mode);reply=reply.map(e=>e.midi===null?e:{...e,midi:fitRange(scalePitch(2*centre-scaleIndex(e.midi,key,mode),key,mode))});}if(flavour===3)reply=retime(reply);
     const origin=reply[0].beat;reply=reply.map(e=>({...e,beat:e.beat-origin}));const note=reply.filter(e=>e.midi!==null).at(-1);if(!note)continue;note.midi=nearestPc(note.midi,mod(Number(key)+Number(target??pick([0,2,4,7,9]))));const gap=pick([.25,.5,1]),offset=total+gap;line=source.concat(reply.map(e=>({...e,beat:e.beat+offset})));sections=[{label:'A',title:'Your exact call',explanation:'Every original note, rest and timing value is retained.',beat:0,duration:total},{label:'B',title:['Related answer','Short reply','Opposite contour','New rhythmic answer'][flavour],explanation:'The reply grows from your notes, with a fresh contour, ending or delivery.',beat:offset,duration:span(reply)}];title=['Answer with a new ending','Let a short reply speak','Answer in the opposite direction','Answer with a new rhythm'][flavour];kept='Your complete original phrase';changed='A reply after a breathing gap';why='Repeat the identity, then let the reply respond. The silence between them makes the exchange audible.';
    }
    if(kind==='fill'&&melodyGaps(source).length){const gaps=melodyGaps(source),gapIndex=attempt%gaps.length,notes=Math.max(2,Math.min(amount===1?2:amount===3?6:4,Math.floor((gaps[gapIndex].end-gaps[gapIndex].start)/.125))),batch=gapFills(source,{...options,seed:generationSeed,gapIndex,notes,feel:groove,exclude:[...seen]}),branch=batch.ideas[0];if(!branch)throw Error(batch.notice);({events:line,progression,gapFill,title,kept,changed,why}=branch);gapRecipe=branch.development;}else if(kind==='fill'){
     const gaps=[];let covered=0;for(const note of sounding){if(note.beat-covered>=.25)gaps.push({at:covered,end:note.beat,to:note.midi});covered=Math.max(covered,note.beat+note.duration);}if(total-covered>=.25)gaps.push({at:covered,end:total,to:nearestPc(last.midi,mod(Number(key)+Number(target??0)))});
     const gap=gaps.length?pick(gaps):{at:total+.25,end:total+.25+pick([1,1.5,2]),to:nearestPc(last.midi,mod(Number(key)+Number(target??0)))};const before=sounding.filter(e=>e.beat+e.duration<=gap.at+.001).at(-1)||first,n=Math.min(pick(amount===1?[2,3]:[3,4,5,6]),Math.floor((gap.end-gap.at)/.125),256-source.length);if(n<2)throw Error('This idea is too full for a connecting lick. Use a shorter phrase.');const length=(gap.end-gap.at)/n,from=scaleIndex(before.midi,key,mode),to=scaleIndex(gap.to,key,mode);const fill=Array.from({length:n},(_,i)=>({midi:i===n-1?gap.to:shift(scalePitch(Math.round(from+(to-from)*(i+1)/n),key,mode),i===0?pick([-1,0,1]):pick([-1,0,0,1])),beat:gap.at+i*length,duration:Math.max(.0625,length*.85),velocity:.62}));
     line=source.filter(e=>e.midi!==null||e.beat+e.duration<=gap.at||e.beat>=gap.end).concat(fill);title=n+'-note '+(gaps.length?'fill':'turnaround')+' towards '+degree(gap.to,key);kept='All original sounding notes and their timing';changed=gaps.length?'New notes inside an existing gap':'A short extension after the ending';why='A quiet connecting line approaches '+degree(gap.to,key)+' rather than adding unrelated notes. '+(gaps.length?'Your melody attacks stay put.':'No gap was available, so the lick follows the phrase.');
    }
    if(kind==='fragment'){
     const size=Math.min(source.length,pick([2,3,4])),begin=flavour===1?source.length-size:flavour===2?Math.floor((source.length-size)/2):0,fragment=copy(source.slice(begin,begin+size)),origin=fragment[0].beat;fragment.forEach(e=>e.beat-=origin);if(!fragment.some(e=>e.midi!==null))continue;const length=span(fragment),repeats=amount===1?2:pick([2,3,4]),step=pick([-amount,-1,1,amount]),gap=pick([0,.25,.5]);line=[];sections=[];for(let repeat=0;repeat<repeats;repeat++){line.push(...fragment.map(e=>({...e,beat:e.beat+repeat*(length+gap),midi:e.midi===null?null:repeat?shift(e.midi,repeat*step):e.midi})));sections.push({label:repeat?'A'+repeat:'A',title:repeat?'Sequence '+(step>0?'up':'down'):'Source fragment',explanation:repeat?'The same small rhythmic shape moves through the mode.':'A recognisable piece is lifted directly from your idea.',beat:repeat*(length+gap),duration:length});}title=(begin===0?'Opening':'Inner / ending')+' fragment, '+(step>0?'rising':'falling');kept='A source fragment and its rhythm';changed='Its register and scale position on each repeat';why='A small piece can become a build or a transition. Each repeat has a clear direction instead of a new unrelated tune.';
    }
    if(kind==='space'){
     const removable=source.map((e,i)=>({e,i})).filter(({e})=>e.midi!==null&&e!==first&&e!==last),remove=new Set(removable.filter(()=>random()<amount*.22).map(({i})=>i));if(!remove.size&&removable.length)remove.add(pick(removable).i);line=source.map((e,i)=>remove.has(i)?{...e,midi:null}:e);if(!remove.size||flavour>1){const eligible=line.filter(e=>e.midi!==null&&e.duration>=.125);if(!eligible.length)continue;const e=pick(eligible);e.duration=Math.max(.0625,e.duration*pick([.375,.5,.625,.75]));}title=['Leave a hole for a reply','Let the endpoints speak','A shorter, quieter gesture','Make space for the harmony'][flavour];kept='The opening pitch, ending pitch and attack grid';changed='Selected interior attacks or release lengths';why='Silence gives the next note meaning and creates room for a vocal, chord, or answering lick.';
    }
    if(kind==='harmony'){
     if(!harmonicPaths||attempt%4===0)harmonicPaths=harmonies(source,{...options,count:options.count||4,seed:generationSeed});const path=harmonicPaths[mod(attempt,Math.max(1,harmonicPaths.length))];if(!path)continue;progression=path.chords;title=path.profile.title;kept='Your exact melody and rhythm';changed='The chords and their emotional context';why=path.profile.reason+' '+path.chords.map(chordName).join(' · ');
    }
    if(kind==='countermelody'){
     const chords=options.chords?.length?options.chords:(harmonicPaths||(harmonicPaths=harmonies(source,{...options,seed:generationSeed})))[0]?.chords;if(!chords?.length)continue;
     const batch=countermelodyIdeas(source,chords,{key,mode,seed:generationSeed,method:Object.keys(counterMethods)[flavour],register:options.above?'above':'below',density:{subtle:'sparse',balanced:'balanced',adventurous:'flowing'}[level]||'balanced',entry:.5,fingering:options.fingering||{},exclude:[...seen]}),branch=batch.ideas[0];
     if(!branch)throw Error(batch.notice);({arrangement,progression,dialogue,title,kept,changed,why}=branch);
    }
    if(kind==='fingerpick'){
     const chords=options.chords?.length?options.chords:(harmonicPaths||(harmonicPaths=harmonies(source,{...options,seed:generationSeed})))[0]?.chords;if(!chords?.length)continue;
     const batch=textureIdeas(source,chords,{seed:generationSeed,method:Object.keys(textureMethods)[attempt%5],density:{subtle:'sparse',balanced:'balanced',adventurous:'flowing'}[level]||'balanced',groove,fingering:options.fingering||{},exclude:[...seen]}),branch=batch.ideas[0];if(!branch)throw Error(batch.notice);({arrangement,progression,texture,title,kept,changed,why}=branch);textureRecipe=branch.development;
    }
    line=dialogue||texture?copy(source):rhythm||melodic||gapFill?copy(line):clean(line);validate(line);if(!dialogue&&!texture&&!rhythm&&!melodic&&!gapFill)finger(line,options.fingering||{});if(progression&&!texture&&!rhythm&&!melodic&&!gapFill&&span(line)>span(progression)+.001)progression=extendProgression(progression,span(line),options.cycleLength);const result={events:line,arrangement,progression,sections,dialogue,texture,rhythm,melodic,gapFill,title,kept,changed,why,development:{family:kind,level,groove,seed:generationSeed,sourceNotes:source.length,...(dialogue?{kind:dialogue.method,register:dialogue.register,density:dialogue.density,entry:dialogue.entry}:{}),...(textureRecipe||{}),...(rhythmRecipe||{}),...(melodyRecipe||{}),...(gapRecipe||{})}},signature=gapFill?gapFillSignature(result):melodic?melodySignature(result):rhythm?rhythmSignature(result):texture?textureSignature(result):musicalSignature(result);if(seen.has(signature))continue;seen.add(signature);result.signature=signature;ideas.push(result);
   }catch(error){lastError=error.message;}
  }
  return{ideas,notice:ideas.length<4?(lastError||'These limits allow fewer fresh alternatives. Change the direction or distance to explore further.'):''};
 }
 const melodyMethods={neighbours:'Step into a nearby note',sequence:'Move a small shape through the mode',reflect:'Reflect part of the contour',harmony:'Find chord-tone anchors',ending:'Find another route to the ending'};
 function melodySignature(result){return harmonicBridgeSignature(result.events.filter(e=>e.midi!==null),result.progression||[]);}
 function melodyContext(event,chords,key=0){
  if(event.midi===null)return{degree:null,segments:[],covered:0,uncovered:0};
  const segments=[];let covered=0;
  for(const chord of chords||[]){const beat=Math.max(event.beat,chord.beat),end=Math.min(event.beat+event.duration,chord.beat+chord.duration);if(end<=beat+1e-7)continue;const duration=end-beat;covered+=duration;segments.push({beat,duration,chord:copy(chord),role:chordToneRole(chord,mod(event.midi)),chordTone:chord.pcs.includes(mod(event.midi))});}
  return{degree:degree(event.midi,key),segments,covered,uncovered:Math.max(0,event.duration-covered)};
 }
 function melodyBranches(events,options={}){
  validate(events);
  const {key=0,mode='major',method='mix',level='balanced',opening='first',landing='keep',maxLeap=7,seed=1,fingering={}}=options,amount={subtle:1,balanced:2,adventurous:3}[level],leap=Number(maxLeap),tonic=Number(key),fixedDegree=landing!=='keep'&&landing!=='explore',epsilon=1e-7;
  if(!Number.isInteger(tonic)||tonic<0||tonic>11||!Object.hasOwn(MODES,mode)||method!=='mix'&&!Object.hasOwn(melodyMethods,method)||!Number.isInteger(amount)||!['none','first','two','half'].includes(opening)||![5,7,12].includes(leap)||fixedDegree&&(!['string','number'].includes(typeof landing)||String(landing).trim()===''||!Number.isInteger(Number(landing))||Number(landing)<0||Number(landing)>11))throw Error('Choose a supported melody approach, opening, landing, mode and new-leap limit.');
  const source=copy(events),chords=copy(options.chords||null),scope=options.from!==undefined||options.to!==undefined,bounds=passageBounds(source,options.from??0,options.to??source.length-1),selected=source.slice(bounds.from,bounds.to+1),indices=selected.map((e,i)=>e.midi===null?-1:i).filter(i=>i>=0),notes=indices.map(i=>selected[i]),lastIndex=indices.at(-1),protectCount={none:0,first:1,two:Math.min(2,notes.length),half:Math.ceil(notes.length/2)}[opening],locked=new Set(indices.slice(0,protectCount)),distance={subtle:3,balanced:7,adventurous:12}[level],budget=Math.max(1,Math.ceil(notes.length*{subtle:.25,balanced:.5,adventurous:.75}[level]));
  if(notes.some((e,i)=>i+1<notes.length&&e.beat+e.duration>notes[i+1].beat+epsilon)||source.some((e,i)=>i<bounds.from&&e.midi!==null&&e.beat+e.duration>bounds.start+epsilon))return{ideas:[],notice:'Choose one non-overlapping melody line, or a passage without a held note crossing its boundary. The workshop keeps your exact rhythm rather than separating simultaneous voices.'};
  if(chords&&(!Array.isArray(chords)||chords.length>512||chords.some((c,i)=>!c||!Number.isInteger(c.r)||c.r<0||c.r>11||!Array.isArray(c.pcs)||!c.pcs.length||c.pcs.some(pc=>!Number.isInteger(pc)||pc<0||pc>11)||!Number.isFinite(c.beat)||c.beat<0||!Number.isFinite(c.duration)||c.duration<=0||i&&chords[i-1].beat+chords[i-1].duration>c.beat+epsilon)))throw Error('Choose a valid, non-overlapping harmonic route before exploring melody against it.');
  if(landing==='keep')locked.add(lastIndex);
  const desiredPc=fixedDegree?mod(tonic+Number(landing)):null;
  if(locked.has(lastIndex)&&(landing==='explore'||fixedDegree&&mod(selected[lastIndex].midi)!==desiredPc))return{ideas:[],notice:'The protected opening includes the final note. Keep its original landing, protect fewer opening notes, or select a longer phrase.'};
  const random=rng(seed),pick=a=>a[Math.floor(random()*a.length)],shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;},names=Object.keys(melodyMethods),seen=new Set([melodySignature({events:source,progression:chords}),...(options.exclude||[])]),ideas=[],contexts=selected.map(e=>melodyContext(e,chords,tonic)),pool=Array.from({length:49},(_,i)=>i+40),inMode=m=>MODES[mode].includes(mod(m-tonic)),validPosition=e=>Number.isInteger(e.string)&&e.string>=0&&e.string<6&&Number.isInteger(e.fret)&&e.fret>=0&&e.fret<=24&&TUNING[e.string]+e.fret===e.midi;
  const pitchPools=new Map(indices.map(i=>[i,pool.filter(m=>Math.abs(m-selected[i].midi)<=distance&&positions(m,fingering).length)])),support=(index,midi)=>{const c=contexts[index];return c.covered?c.segments.reduce((sum,s)=>sum+(s.chord.pcs.includes(mod(midi))?s.duration:0),0)/c.covered:null;};
  const allSounding=source.map((e,i)=>e.midi===null?-1:i).filter(i=>i>=0),beforeSupport=melodySupport(selected,chords||[],bounds.start,bounds.end).percent;
  let lastError='';
  for(let attempt=0;attempt<240&&ideas.length<4;attempt++){
   const kind=method==='mix'?names[mod(Math.trunc(Number(seed))+attempt,names.length)]:method;if(method==='mix'&&ideas.some(r=>r.melodic.method===kind))continue;
   let changed=copy(selected),sequenceStep=null,reflectionCentre=null;const reasons={};
   try{
    // Choose a destination first, so approaches can work backwards towards it.
    if(!locked.has(lastIndex)){
     const goals=pitchPools.get(lastIndex).filter(m=>fixedDegree?mod(m)===desiredPc:landing==='explore'?inMode(m)&&m!==selected[lastIndex].midi:m===selected[lastIndex].midi);
     if(!goals.length)throw Error('No requested landing fits the melodic distance and guitar limits. Widen the range, use a greater distance, or keep the original arrival.');
     changed[lastIndex].midi=pick(goals.sort((a,b)=>Math.abs(a-selected[lastIndex].midi)-Math.abs(b-selected[lastIndex].midi)).slice(0,3));reasons[lastIndex]=fixedDegree?'Chosen landing degree '+DEGREES[Number(landing)]:'Another arrival from the current mode';
    }
    const used=changed[lastIndex].midi!==selected[lastIndex].midi?1:0,available=indices.filter(i=>!locked.has(i)&&i!==lastIndex),room=budget-used;
    if(kind==='ending'){
     const tail=available.slice(-Math.min(Math.max(1,room),amount+1)),take=tail.slice(-Math.max(1,Math.min(tail.length,pick([1,2,amount+1]))));
     if(room>0)for(const i of take.reverse()){
      const nextIndex=indices[indices.indexOf(i)+1],goal=changed[nextIndex].midi,candidates=pitchPools.get(i).filter(m=>inMode(m)&&m!==selected[i].midi&&Math.abs(m-goal)>=1&&Math.abs(m-goal)<=3);
      if(!candidates.length)continue;changed[i].midi=pick(candidates);reasons[i]='A modal step into '+noteName(goal);
     }
    }else if(kind==='sequence'||kind==='reflect'){
     if(room>0&&available.length){
      const size=kind==='sequence'?Math.min(room,available.length,pick([2,3,room])):Math.min(room,pick([1,2,3,room]));if(kind==='sequence'&&size<2)throw Error('A modal shape needs at least two unprotected notes. Protect fewer opening notes or select a longer phrase.');const start=Math.floor(random()*Math.max(1,available.length-size+1)),block=available.slice(start,start+size),delta=pick(amount===1?[-1,1]:amount===2?[-2,-1,1,2]:[-3,-2,-1,1,2,3]);
      sequenceStep=kind==='sequence'?delta:null;
      const reference=selected[indices[Math.max(0,indices.indexOf(block[0])-1)]].midi,centre=scaleIndex(reference,tonic,mode)+pick(amount===1?[0]:[-1,0,1]);reflectionCentre=kind==='reflect'?scalePitch(centre,tonic,mode):null;
      for(const i of block){const index=scaleIndex(selected[i].midi,tonic,mode),midi=scalePitch(kind==='sequence'?index+delta:2*centre-index,tonic,mode);if(!pitchPools.get(i).includes(midi)||midi===selected[i].midi)continue;changed[i].midi=midi;reasons[i]=kind==='sequence'?'Moved '+Math.abs(delta)+' modal step'+(Math.abs(delta)===1?'':'s')+(delta>0?' up':' down'):'Contour reflected around '+noteName(reflectionCentre);}
     }
    }else if(kind==='neighbours'){
     if(room>0)for(const i of shuffle(available).slice(0,room).sort((a,b)=>b-a)){
      const nextIndex=indices[indices.indexOf(i)+1],goal=changed[nextIndex].midi,modal=pool.filter(inMode),below=modal.filter(m=>m<goal).at(-1),above=modal.find(m=>m>goal),candidates=[below,above].filter(m=>pitchPools.get(i).includes(m)&&m!==selected[i].midi);
      if(!candidates.length)continue;changed[i].midi=pick(candidates);reasons[i]='A nearby modal approach '+(changed[i].midi<goal?'below ':'above ')+noteName(goal);
     }
    }else if(kind==='harmony'){
     if(!chords?.length)throw Error('Choose harmony first to search for chord-tone anchors. The other melodic approaches work without a chosen route.');
     const eligible=available.filter(i=>contexts[i].covered>epsilon),ranked=shuffle(eligible).sort((a,b)=>selected[b].duration-selected[a].duration+(attempt%3===1?Math.round(selected[b].beat)%2-Math.round(selected[a].beat)%2:0));
     if(room>0)for(const i of ranked.slice(0,room)){
      const originalSupport=support(i,selected[i].midi),candidates=pitchPools.get(i).filter(m=>m!==selected[i].midi&&support(i,m)>=Math.max(.5,originalSupport)-epsilon).sort((a,b)=>support(i,b)-support(i,a)||Math.abs(a-selected[i].midi)-Math.abs(b-selected[i].midi));
      if(!candidates.length)continue;changed[i].midi=pick(candidates.slice(0,4));reasons[i]='Chord tone for '+Number((support(i,changed[i].midi)*100).toFixed(1))+'% of its covered duration';
     }
    }
    const moved=indices.filter(i=>changed[i].midi!==selected[i].midi);
    if(!moved.length)throw Error('The protected notes leave no different pitches that fit. Protect fewer opening notes or use a longer phrase.');
    if(moved.length>budget)continue;
    if(kind==='sequence'&&moved.filter(i=>reasons[i]?.startsWith('Moved ')).length<2)throw Error('No modal shape fits these protected pitches and guitar limits. Widen the distance or protect fewer notes.');
    if(kind==='neighbours'&&!moved.some(i=>reasons[i]?.startsWith('A nearby modal approach')))throw Error('No new modal approach fits beside these protected pitches. Widen the distance or choose another approach.');
    const reflected=new Set(moved.filter(i=>reasons[i]?.startsWith('Contour reflected')));
    if(kind==='reflect'&&!indices.some((i,j)=>j&&(reflected.has(i)||reflected.has(indices[j-1]))&&((selected[i].midi-selected[indices[j-1]].midi)*(changed[i].midi-changed[indices[j-1]].midi)<0)))throw Error('No reflected motion fits the protected notes and distance. Loosen the opening, widen the distance or choose another approach.');
    if(kind==='harmony'&&!moved.some(i=>i!==lastIndex&&support(i,changed[i].midi)!==null&&support(i,changed[i].midi)>=.5-epsilon))throw Error('No inner chord-tone anchor fits this phrase and these limits. Choose a longer covered passage or widen the distance.');
    const line=source.slice(0,bounds.from).concat(changed,source.slice(bounds.to+1)),changedGlobal=new Set(moved.map(i=>i+bounds.from));
    if(allSounding.some((i,j)=>j&&(changedGlobal.has(i)||changedGlobal.has(allSounding[j-1]))&&Math.abs(line[i].midi-line[allSounding[j-1]].midi)>leap))throw Error('The new pitches would exceed your new-leap limit at a join. Widen that limit, choose a different landing or protect fewer notes.');
    // Unchanged stored positions are fixed; only changed or unplaced notes need a new position.
    let prior=source.slice(0,bounds.from).filter(e=>e.midi!==null).at(-1);
    changed=changed.map((e,i)=>{
     if(e.midi===null)return e;if(e.midi===selected[i].midi&&validPosition(e)){prior=e;return e;}
     const next=changed.slice(i+1).find((n,j)=>n.midi!==null&&n.midi===selected[i+j+1].midi&&validPosition(n)),choices=positions(e.midi,fingering).sort((a,b)=>{const cost=p=>Math.abs(p.fret-(prior?.fret??Number(fingering.position??5)))+.7*Math.abs(p.string-(prior?.string??3))+(next?Math.abs(p.fret-next.fret)*.2:0);return cost(a)-cost(b);});if(!choices.length)throw Error('No guitar position fits the changed pitches. Widen your string or fret range.');prior={...e,...choices[0]};return prior;
    });
    const placed=source.slice(0,bounds.from).concat(changed,source.slice(bounds.to+1));validate(placed);
    const result={events:placed,progression:copy(chords),arrangement:null,title:kind==='ending'&&moved.length===1&&moved[0]===lastIndex?'Another landing on the same rhythm':melodyMethods[kind],kept:'Every attack, length and rest; '+protectCount+' opening note'+(protectCount===1?'':'s')+(landing==='keep'?' and the original landing':'')+'; your exact harmony'+(scope?'; every outside event':''),changed:moved.length+' of '+notes.length+' pitches · new leaps at most '+leap+' semitones',why:({neighbours:'Selected pitches approach a later note from the next mode tone above or below. The original attack grid stays intact; these are approaches, not a claim that every note is a classical neighbour tone.',sequence:'A small source shape moves by a consistent number of modal steps. Protected notes frame the change; the rhythm still identifies your idea.',reflect:'Part of the line turns in the opposite direction around a modal centre. At least one original movement is actually reversed; protected pitches remain where they were.',harmony:'Selected inner notes target chord tones for at least half of their covered duration, without reducing their own original chord-tone share. Held notes are checked across every chord change. Other notes may keep their expressive tensions.',ending:'The ending is approached through nearby mode tones on your existing rhythm. Your landing is kept, explored or chosen explicitly; the opening still frames the idea.'})[kind],melodic:{...bounds,method:kind,original:copy(selected),events:copy(changed),locked:[...locked],changed:moved,contexts:changed.map(e=>melodyContext(e,chords,tonic)),reasons,sequenceStep,reflectionCentre,support:{before:beforeSupport,after:melodySupport(changed,chords||[],bounds.start,bounds.end).percent},arrival:copy(changed[lastIndex])},development:{family:'melody',kind:'melody-workshop',label:melodyMethods[kind],method,approach:kind,key:tonic,mode,level,opening,landing,maxLeap:leap,from:bounds.from,to:bounds.to,seed:Number(seed),attempt}};
    if(scope)result.passage={...bounds,method:'melody',original:copy(selected),events:copy(changed),anchors:landing==='keep'&&protectCount>0};
    const signature=melodySignature(result);if(seen.has(signature))continue;seen.add(signature);result.signature=signature;ideas.push(result);
   }catch(error){lastError=error.message;}
  }
  return{ideas,notice:ideas.length<4?(lastError||'Fewer fresh melodies fit these protected pitches, distance and guitar limits. Try another approach, fewer protected opening notes, or a greater distance.'):''};
 }
 const rhythmMethods={push:'Anticipate selected attacks',pull:'Lay selected attacks back',pairs:'Long–short conversations',groups:'Uneven pulse groups',releases:'Space and sustain'};
 // Rest-only edits, names, touch and fingerings do not qualify as a fresh rhythm.
 function rhythmSignature(result){return harmonicBridgeSignature(result.events.filter(e=>e.midi!==null),result.progression||[]);}
 function rhythmBranches(events,options={}){
  validate(events);
  const {method='mix',level='balanced',unit=.25,anchors='both',groove='mixed',seed=1,fingering={}}=options,step=Number(unit),amount={subtle:1,balanced:2,adventurous:3}[level];
  if(method!=='mix'&&!Object.hasOwn(rhythmMethods,method)||!Number.isInteger(amount)||![.125,.25,.5].includes(step)||!['both','start','end','none'].includes(anchors)||!['mixed','straight','syncopated','lilt'].includes(groove))throw Error('Choose a supported rhythm method, distance, unit and timing protection.');
  const source=copy(events),scope=options.from!==undefined||options.to!==undefined,bounds=passageBounds(source,options.from??0,options.to??source.length-1),selected=source.slice(bounds.from,bounds.to+1),end=span(selected),notes=selected.map((e,i)=>e.midi===null?-1:i).filter(i=>i>=0),n=selected.length,minimum=.0625,epsilon=1e-7;
  if(selected.some((e,i)=>i+1<n&&e.beat+e.duration>selected[i+1].beat+epsilon)||source.some((e,i)=>i<bounds.from&&e.midi!==null&&e.beat+e.duration>bounds.start+epsilon))return{ideas:[],notice:'This rhythm workshop reshapes one non-overlapping line. Select a passage without simultaneous notes or a held note crossing its boundary, or shorten those notes first.'};
  if(end>512+epsilon)return{ideas:[],notice:'Choose a phrase ending within 512 beats.'};
  const locked=new Set();if(anchors==='both'||anchors==='start')locked.add(notes[0]);if(anchors==='both'||anchors==='end')locked.add(notes.at(-1));
  const originalAt=selected.map(e=>e.beat).concat(end),originalSlots=selected.map((e,i)=>originalAt[i+1]-e.beat),random=rng(seed),pick=a=>a[Math.floor(random()*a.length)],shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;},methods=Object.keys(rhythmMethods),seen=new Set([rhythmSignature({events:source,progression:options.chords||null}),...(options.exclude||[])]),ideas=[];
  let lastError='';
  for(let attempt=0;attempt<200&&ideas.length<4;attempt++){
   const kind=method==='mix'?methods[mod(Math.trunc(Number(seed))+attempt,methods.length)]:method;if(method==='mix'&&ideas.some(r=>r.rhythm.method===kind))continue;
   const at=originalAt.slice(),minima=selected.map((e,i)=>locked.has(i)?e.duration:minimum),fixed=new Set([0,n,...locked]),language=groove==='mixed'?pick(['straight','syncopated','lilt']):groove;let cell=null;
   try{
    if(kind==='push'||kind==='pull'){
     // Explicit rests remain full, fixed breathing windows for displacement.
     selected.forEach((e,i)=>{if(e.midi===null){fixed.add(i);minima[i]=e.duration;}});
     const eligible=notes.filter(i=>!fixed.has(i)),count=Math.max(1,Math.ceil(eligible.length*amount/3)),indices=attempt%3===0?eligible.filter((_,i)=>i%2===Math.floor(attempt/3)%2):attempt%3===1?eligible.slice(pick(eligible.map((_,i)=>i)),eligible.length):shuffle(eligible).slice(0,count);
     if(!eligible.length)throw Error('Protected timing leaves no attacks to move. Select more notes or loosen timing protection.');
     for(const i of indices)at[i]+=(kind==='push'?-1:1)*step*pick(amount===1?[1]:amount===2?[1,2]:[1,2,3]);
     const knots=[...fixed].sort((a,b)=>a-b);
     for(let k=1;k<knots.length;k++){
      const left=knots[k-1],right=knots[k];let edge=originalAt[left];const earliest={};for(let i=left+1;i<right;i++){edge+=minima[i-1];earliest[i]=edge;}
      edge=originalAt[right];const latest={};for(let i=right-1;i>left;i--){edge-=minima[i];latest[i]=edge;}
      if(kind==='push')for(let i=left+1;i<right;i++)at[i]=clamp(at[i],at[i-1]+minima[i-1],latest[i]);
      else for(let i=right-1;i>left;i--)at[i]=clamp(at[i],earliest[i],at[i+1]-minima[i]);
     }
    }
    if(kind==='pairs'||kind==='groups'){
     cell=kind==='pairs'?pick(language==='lilt'?[[2,1],[3,1],[2,1,2,1]]:language==='syncopated'?[[1,3],[1,2],[1,3,2,2]]:[[2,1],[1,2],[3,1],[1,3]]):pick(language==='straight'?[[3,3,2],[2,2,3],[3,2,2]]:language==='lilt'?[[3,2,3],[3,3,2],[2,3,2]]:[[3,3,2],[2,3,3],[3,2,3],[3,3,3,3,2,2]]);
     const phase=Math.floor(random()*cell.length),knots=[...fixed].sort((a,b)=>a-b),blend={subtle:.35,balanced:.65,adventurous:1}[level];
     for(let k=1;k<knots.length;k++){
      const left=knots[k-1],right=knots[k],length=originalAt[right]-originalAt[left],base=minima.slice(left,right).map(v=>Math.ceil((v-epsilon)/step)*step),free=length-base.reduce((a,b)=>a+b,0);
      if(right-left<2||free<step-epsilon)continue;
      const weights=base.map((_,j)=>cell[mod(left+j+phase,cell.length)]),sum=weights.reduce((a,b)=>a+b,0),preferred=base.map((v,j)=>Math.max(0,originalSlots[left+j]-v)*(1-blend)+free*weights[j]/sum*blend),norm=preferred.reduce((a,b)=>a+b,0),units=Math.floor((free+epsilon)/step),raw=preferred.map(w=>units*w/norm),allocation=raw.map(Math.floor),order=shuffle(raw.map((v,j)=>({j,remainder:v-allocation[j]}))).sort((a,b)=>b.remainder-a.remainder);
      for(let u=units-allocation.reduce((a,b)=>a+b,0),j=0;u>0;u--,j++)allocation[order[j%order.length].j]++;
      const slots=base.map((v,j)=>v+allocation[j]*step);slots[slots.length-1]+=free-units*step;
      let cursor=originalAt[left];for(let i=left;i<right;i++){at[i]=cursor;cursor+=slots[i-left];}at[right]=originalAt[right];
     }
    }
    let changed=selected.map((e,i)=>{const slot=at[i+1]-at[i],duration=locked.has(i)||kind==='releases'||e.midi===null&&(kind==='push'||kind==='pull')?e.duration:i===n-1?end-at[i]:clamp(slot*e.duration/originalSlots[i],minimum,32);return{...copy(e),beat:at[i],duration};});
    if(kind==='releases'){
     const eligible=notes.filter(i=>!locked.has(i)&&i<n-1&&originalSlots[i]>=.125),chosen=shuffle(eligible).slice(0,Math.max(1,Math.ceil(eligible.length*amount/3)));
     if(!chosen.length)throw Error('No unprotected note has room for a different release. Select more notes or loosen timing protection.');
     for(const i of chosen){const e=changed[i],slot=originalSlots[i];e.duration=attempt%3===2&&slot-e.duration>=minimum?Math.min(32,slot):Math.max(minimum,e.duration*pick([.25,.5,.75]));}
    }
    changed.forEach((e,i)=>{if(e.duration<minimum-epsilon||e.duration>32+epsilon||e.beat+e.duration>at[i+1]+epsilon)throw Error('These timing anchors and this rhythm unit leave too little room. Use a smaller unit or protect fewer endpoints.');if(locked.has(i)&&(e.beat!==selected[i].beat||e.duration!==selected[i].duration))throw Error('Protected timing must remain exact.');});
    if(!changed.some((e,i)=>e.midi!==null&&(Math.abs(e.beat-selected[i].beat)>=Math.min(step/2,.0625)-epsilon||Math.abs(e.duration-selected[i].duration)>=minimum-epsilon)))continue;
    const needsPlacement=changed.some(e=>e.midi!==null&&!(Number.isInteger(e.string)&&e.string>=0&&e.string<6&&Number.isInteger(e.fret)&&e.fret>=0&&e.fret<=24&&TUNING[e.string]+e.fret===e.midi));
    if(needsPlacement){const placed=finger(changed.filter(e=>e.midi!==null&&!(Number.isInteger(e.string)&&e.string>=0&&e.string<6&&Number.isInteger(e.fret)&&e.fret>=0&&e.fret<=24&&TUNING[e.string]+e.fret===e.midi)),fingering);let cursor=0;changed=changed.map((e,i)=>e.midi===null||Number.isInteger(e.string)&&e.string>=0&&e.string<6&&Number.isInteger(e.fret)&&e.fret>=0&&e.fret<=24&&TUNING[e.string]+e.fret===e.midi?e:{...e,...{string:placed[cursor].string,fret:placed[cursor++].fret}});}
    const line=source.slice(0,bounds.from).concat(changed,source.slice(bounds.to+1));validate(line);
    const shifted=changed.filter((e,i)=>e.midi!==null&&Math.abs(e.beat-selected[i].beat)>epsilon).length,released=changed.filter((e,i)=>e.midi!==null&&Math.abs(e.duration-selected[i].duration)>epsilon).length,explain={push:'Selected attacks arrive earlier. Adjacent releases adapt so the line stays separate and the protected arrival still lands on time.',pull:'Selected attacks arrive later. The phrase keeps its place while the inner delivery leans back.',pairs:'Long and short pulse weights reshape the spacing between attacks. The cell is fitted between protected timings rather than imposed as strict swing.',groups:'Uneven pulse weights suggest groups across the regular beat. The cell is fitted to the available span, so these are grouping experiments rather than a claim of a specific meter or clave.',releases:'Attack times stay exact. Selected notes release earlier, or ring into an existing gap, changing how much silence surrounds the line.'},result={events:line,arrangement:null,progression:copy(options.chords||null),title:rhythmMethods[kind],kept:'Every pitch, note/rest order and stored guitar position; the phrase ending and chosen harmony'+(scope?'; every event outside the passage':''),changed:shifted+' moved attack'+(shifted===1?'':'s')+' · '+released+' changed note length'+(released===1?'':'s'),why:explain[kind],rhythm:{...bounds,end,length:bounds.end-bounds.start,method:kind,original:copy(selected),events:copy(changed),locked:[...locked],shifted,released,unit:step,cell:cell?copy(cell):null},development:{family:'rhythm',kind:'rhythm-workshop',label:rhythmMethods[kind],method,approach:kind,level,unit:step,anchors,groove,language,from:bounds.from,to:bounds.to,seed:Number(seed),attempt}};
    if(scope)result.passage={...bounds,method:'rhythm',original:copy(selected),events:copy(changed),anchors:anchors!=='none'};
    const signature=rhythmSignature(result);if(seen.has(signature))continue;seen.add(signature);result.signature=signature;ideas.push(result);
   }catch(error){lastError=error.message;}
  }
  return{ideas,notice:ideas.length<4?(lastError||'Fewer fresh rhythms fit these notes, timing anchors and unit. Try a smaller unit, protect fewer endpoints, or select a longer phrase.'):''};
 }
 const passageMethods={melody:'New pitches, same rhythm',rhythm:'Same notes, new rhythm',ornament:'Neighbour and passing detail',space:'Space and shorter releases',fragment:'Build from a small fragment',approach:'Another approach to the ending'};
 function passageBounds(events,from=0,to=events.length-1){
  validate(events);from=Number(from);to=Number(to);
  if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||to<from||to>=events.length)throw Error('Choose a valid first and last event for the passage.');
  if(from>0&&Math.abs(events[from-1].beat-events[from].beat)<.000001||to+1<events.length&&Math.abs(events[to].beat-events[to+1].beat)<.000001)throw Error('Include every event on a shared beat at the edge of the passage.');
  const start=events[from].beat,end=to+1<events.length?events[to+1].beat:span(events),selected=events.slice(from,to+1);
  if(end<=start)throw Error('Choose a passage with some time between its boundaries.');
  if(selected.some(e=>e.beat+e.duration>end+.000001))throw Error('A selected event extends into the next event. Include that next event in the passage, or shorten the held note first.');
  if(!selected.some(e=>e.midi!==null))throw Error('Include at least one sounding note in the passage.');
  return{from,to,start,end,length:end-start};
 }
 function passageVariations(events,options={}){
  const {from=0,to=events.length-1,key=0,mode='major',method='mix',level='balanced',groove='mixed',anchors=true,seed=1,fingering={}}=options,bounds=passageBounds(events,from,to),source=copy(events),selected=source.slice(bounds.from,bounds.to+1),outside=source.filter((_,i)=>i<bounds.from||i>bounds.to),notes=selected.filter(e=>e.midi!==null),first=notes[0].midi,last=notes.at(-1).midi,amount={subtle:1,balanced:2,adventurous:3}[level]||2,random=rng(seed),pick=a=>a[Math.floor(random()*a.length)],shift=(m,steps)=>scalePitch(scaleIndex(m,key,mode)+steps,key,mode),methods=Object.keys(passageMethods),seen=new Set([musicalSignature({events:source,progression:options.chords||null}),...(options.exclude||[])]),ideas=[];
  if(method!=='mix'&&!passageMethods[method])throw Error('Choose a supported passage development.');
  if(!['mixed','straight','syncopated','lilt'].includes(groove))throw Error('Choose a supported rhythm language.');
  const shuffled=values=>{const list=values.slice();for(let i=list.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[list[i],list[j]]=[list[j],list[i]];}return list;};
  const overlap=(a,b)=>a.beat<b.beat+b.duration-.000001&&b.beat<a.beat+a.duration-.000001;
  function place(line){
   const placed=[];let prior=null;
   for(const event of line){
    if(event.midi===null){placed.push({...event,string:null,fret:null});continue;}
    const held=[...outside,...placed].filter(e=>e.midi!==null&&Number.isInteger(e.string)&&overlap(event,e)),choices=positions(event.midi,fingering).filter(p=>!held.some(e=>e.string===p.string));
    choices.sort((a,b)=>{const cost=p=>Math.abs(p.fret-(prior?.fret??Number(fingering.position??5)))+.7*Math.abs(p.string-(prior?.string??3))+(event.string===p.string&&event.fret===p.fret?-1:0);return cost(a)-cost(b);});
    if(!choices.length)throw Error('No guitar position fits this passage without interrupting a held note. Widen the string or fret limits.');
    prior=choices[0];placed.push({...event,...prior});
   }
   return placed;
  }
  function fillEnd(line){let at=Math.max(bounds.start,...line.map(e=>e.beat+e.duration));while(bounds.end-at>=.0625-.000001){const duration=Math.min(32,bounds.end-at);line.push({midi:null,beat:at,duration});at+=duration;}return line;}
  let lastError='';
  for(let attempt=0;attempt<160&&ideas.length<4;attempt++){
   const kind=method==='mix'?methods[mod(Math.trunc(Number(seed))+attempt,methods.length)]:method;if(method==='mix'&&ideas.some(r=>r.passage.method===kind))continue;
   let changed=copy(selected),why='',preserved='',changedText='';const flavour=attempt%4;
   try{
    if(kind==='melody'){
     const sounding=changed.filter(e=>e.midi!==null),eligible=sounding.map((_,i)=>i).filter(i=>!anchors||i>0&&i<sounding.length-1),chosen=shuffled(eligible).slice(0,Math.max(1,Math.ceil(eligible.length*amount/3))),delta=pick([-amount,-1,1,amount]);
     if(!chosen.length)throw Error('Protecting both pitches leaves no inside notes to change. Select a longer passage or turn off pitch protection.');
     for(const index of chosen){const e=sounding[index];e.midi=flavour===2?scalePitch(2*scaleIndex(first,key,mode)-scaleIndex(e.midi,key,mode),key,mode):shift(e.midi,flavour===0?pick([-1,1]):flavour===3?pick([-amount-1,amount+1]):delta);}
     why='Change a neighbour, move a small group through the mode, or turn part of the contour. The original attack grid stays intact.';preserved='Every onset, duration and rest in the passage';changedText='Selected pitches inside the passage';
    }
    if(kind==='rhythm'){
     const language=groove==='mixed'?pick(['straight','syncopated','lilt']):groove,cells={straight:[1,1,2,2,4],syncopated:[3,1,1,3,2],lilt:[2,1,2,1,4]},cell=cells[language],offset=Math.floor(random()*cell.length),count=changed.length;
     let quantum=.125;if(Math.floor(bounds.length/quantum+.000001)<count)quantum=.0625;const units=Math.floor(bounds.length/quantum+.000001),pickup=units>count+2&&flavour===3?1:0,spare=units-count-pickup;
     if(spare<0)throw Error('There is too little time for that many separate attacks. Select a longer passage.');
     const average=bounds.length/count,weights=changed.map((e,i)=>cell[(i+offset)%cell.length]*amount+Math.max(.25,((changed[i+1]?.beat??bounds.end)-e.beat)/average)*(3-amount)*2),sum=weights.reduce((a,b)=>a+b,0),allocation=weights.map(w=>Math.floor(spare*w/sum)),remainder=spare-allocation.reduce((a,b)=>a+b,0);shuffled(allocation.map((_,i)=>i)).slice(0,remainder).forEach(i=>allocation[i]++);
     let at=bounds.start+pickup*quantum;changed=changed.map((e,i)=>{const slot=(1+allocation[i])*quantum,duration=Math.min(32,i===count-1?bounds.end-at:slot);const n={...e,beat:at,duration};at+=slot;return n;});
     why='The sounding notes and rests keep their order, but their spacing changes inside the same time slot. The following phrase starts at its original beat.';preserved='The original sounding-note order';changedText=({straight:'Even and longer pulse groups',syncopated:'Short–long rhythmic cells',lilt:'Long–short phrasing'}[language])+' inside a fixed boundary';
    }
    if(kind==='ornament'){
     const eligible=changed.map((e,i)=>({e,i,length:Math.min(e.duration,(changed[i+1]?.beat??bounds.end)-e.beat)})).filter(({e,length})=>e.midi!==null&&length>=.25),chosen=new Set(shuffled(eligible).slice(0,amount).map(item=>item.i));
     if(!chosen.size)throw Error('No held note has room for an ornament here. Select a longer note or try new pitches.');
     changed=changed.flatMap((e,i)=>{if(!chosen.has(i))return[e];const length=eligible.find(item=>item.i===i).length,next=selected.slice(i+1).find(n=>n.midi!==null),direction=next&&next.midi!==e.midi?Math.sign(next.midi-e.midi):pick([-1,1]),neighbour=shift(e.midi,flavour%2?direction:-direction),returning=flavour%2===0||anchors&&e===changed.filter(n=>n.midi!==null).at(-1);
      if(returning)return[{...e,duration:length/2},{midi:neighbour,beat:e.beat+length/2,duration:length/4,velocity:.62},{midi:e.midi,beat:e.beat+length*3/4,duration:length/4,velocity:e.velocity??.75}];
      return[{...e,duration:length/2},{midi:neighbour,beat:e.beat+length/2,duration:length/2,velocity:.65}];});
     why='Small neighbours or approach notes grow out of held notes. Original note attacks stay in place, and the added detail stays inside the passage.';preserved='The pitch and onset of each original sounding attack';changedText='Shorter releases with added connecting notes';
    }
    if(kind==='space'){
     const sounding=changed.filter(e=>e.midi!==null),eligible=sounding.map((_,i)=>i).filter(i=>!anchors||i>0&&i<sounding.length-1),remove=shuffled(eligible).slice(0,Math.min(sounding.length-1,Math.max(1,Math.floor(sounding.length*amount/4))));
     if(remove.length&&flavour<2)remove.forEach(index=>sounding[index].midi=null);
     else{const held=sounding.filter(e=>e.duration>=.125);if(!held.length)throw Error('These notes are already too short to create more space. Try a longer passage.');const event=pick(held);event.duration=Math.max(.0625,event.duration*pick([.375,.5,.625,.75]));}
     why='A missing attack or earlier release can make the remaining notes speak more clearly. The pulse and the next phrase stay in place.';preserved='The passage’s attack grid and surrounding music';changedText='Selected inside attacks become rests, or release earlier';
    }
    if(kind==='fragment'){
     const size=Math.min(selected.length,pick(amount===1?[2,3]:[1,2,3])),fragment=selected.slice(0,size),fragmentSpan=Math.max(...fragment.map(e=>e.beat+e.duration))-bounds.start,repeats=pick(amount===1?[2]:[2,3,4]),slot=bounds.length/repeats;
     if(!fragment.some(e=>e.midi!==null))throw Error('This fragment begins with only rests. Start the passage on a sounding note.');
     changed=[];for(let repeat=0;repeat<repeats;repeat++){const step=repeat===0?0:pick([-1,0,1])*amount;for(const e of fragment){const offset=(e.beat-bounds.start)/fragmentSpan*slot;changed.push({...e,midi:e.midi===null?null:repeat===0?e.midi:shift(e.midi,step),beat:bounds.start+repeat*slot+offset,duration:Math.min(32,e.duration/fragmentSpan*slot)});}}
     why='A small piece from the opening becomes a repeated hook. It is fitted into the existing slot, so material after the passage does not move.';preserved='An opening fragment and the surrounding timeline';changedText='Fragment repetition, scale position and local phrasing';
    }
    if(kind==='approach'){
     const sounding=changed.filter(e=>e.midi!==null),indices=sounding.map((_,i)=>i).filter(i=>i<sounding.length-1&&(!anchors||i>0)),chosen=indices.slice(-Math.min(amount+1,indices.length));
     if(!chosen.length)throw Error('There are no approach notes between the protected pitches. Select at least three sounding notes or turn off pitch protection.');
     chosen.forEach((index,i)=>{const distance=chosen.length-i+(i<chosen.length-1?pick([0,1,2]):0),direction=flavour%2?1:-1;sounding[index].midi=flavour>=2&&i===chosen.length-1?last+direction:shift(last,direction*distance);});
     why='Keep the final note as the destination and try a different approach into it. The last step can be modal or chromatic.';preserved='The original timing and final landing pitch';changedText='The pitches immediately before the ending';
    }
    changed.sort((a,b)=>a.beat-b.beat);const sounding=changed.filter(e=>e.midi!==null);if(!sounding.length)continue;
    if(anchors){sounding[0].midi=first;sounding.at(-1).midi=last;}
    changed=fillEnd(changed).sort((a,b)=>a.beat-b.beat);
    if(changed.some(e=>e.beat<bounds.start-.000001||e.beat+e.duration>bounds.end+.000001))throw Error('That development cannot fit inside the selected time slot. Select a longer passage.');
    if(source.length-selected.length+changed.length>256)throw Error('This development would exceed 256 events. Select a smaller passage.');
    changed=place(changed).map((e,i)=>({...e,id:'passage-'+attempt+'-'+i}));
    const line=source.slice(0,bounds.from).concat(changed,source.slice(bounds.to+1));validate(line);
    const result={events:line,progression:copy(options.chords||null),arrangement:null,title:passageMethods[kind]+' · events '+(bounds.from+1)+'–'+(bounds.to+1),why,kept:'Every event outside the passage is untouched. '+preserved+(anchors?'; first and last sounding pitches stay fixed.':'.'),changed:changedText,passage:{...bounds,method:kind,original:copy(selected),events:copy(changed),anchors:!!anchors},development:{family:'passage',label:passageMethods[kind],kind,from:bounds.from,to:bounds.to,anchors:!!anchors,level,groove,key:Number(key),mode,seed:Number(seed)}};
    const signature=musicalSignature(result);if(seen.has(signature))continue;seen.add(signature);result.signature=signature;ideas.push(result);
   }catch(error){lastError=error.message;}
  }
  return{ideas,notice:ideas.length<4?(lastError||'Fewer fresh changes fit this passage. Try another method, widen the selection, or turn off pitch protection.') : ''};
 }
 const stableJson=value=>Array.isArray(value)?'['+value.map(stableJson).join(',')+']':value&&typeof value==='object'?'{'+Object.keys(value).sort().map(k=>JSON.stringify(k)+':'+stableJson(value[k])).join(',')+'}':JSON.stringify(value);
 function versionPayload(version,fallback={}){return{events:copy(version.events||[]),arrangement:copy(version.arrangement??null),progression:copy(version.progression??null),key:version.key??fallback.key??0,mode:version.mode??fallback.mode??'major',bpm:version.bpm??fallback.bpm??90};}
 function sameVersionSnapshot(a,b,fallback={}){return stableJson(versionPayload(a,fallback))===stableJson(versionPayload(b,fallback));}
 function mergeVersionHistories(existing,incoming,{limit=80,fallback={}}={}){
  const out=copy(existing),ids=new Map(out.map(v=>[v.id,v]));
  for(const v of incoming){const prior=ids.get(v.id);if(prior){if(!sameVersionSnapshot(prior,v,fallback))throw Error('This backup contains a different take with an existing version ID. Use Import as new ideas to retain both collections.');continue;}out.push(copy(v));ids.set(v.id,v);}
  if(out.length>limit)throw Error('Merging would exceed '+limit+' versions in an idea. No histories were trimmed. Use Import as new ideas to keep both collections.');return out;
 }
 function compareVersions(a,b){
  validate(a.events);validate(b.events);
  const eps=1e-6,round=x=>Number(x.toFixed(6)),sorted=events=>copy(events.filter(e=>e.midi!==null)).sort((x,y)=>x.beat-y.beat||x.midi-y.midi||x.duration-y.duration),left=sorted(a.events),right=sorted(b.events),n=left.length,m=right.length,gap=1.2,dp=Array.from({length:n+1},()=>Array(m+1).fill(0));
  for(let i=0;i<=n;i++)dp[i][0]=i*gap;for(let j=0;j<=m;j++)dp[0][j]=j*gap;
  const cost=(x,y)=>(x.midi===y.midi?0:1)+Math.min(2,Math.abs(x.beat-y.beat))*.15+Math.min(2,Math.abs(x.duration-y.duration))*.05;
  for(let i=1;i<=n;i++)for(let j=1;j<=m;j++)dp[i][j]=Math.min(dp[i-1][j-1]+cost(left[i-1],right[j-1]),dp[i-1][j]+gap,dp[i][j-1]+gap);
  const rows=[];let i=n,j=m;
  while(i||j){if(i&&j&&Math.abs(dp[i][j]-dp[i-1][j-1]-cost(left[i-1],right[j-1]))<eps){rows.push({before:left[--i],after:right[--j]});}else if(i&&Math.abs(dp[i][j]-dp[i-1][j]-gap)<eps)rows.push({before:left[--i],after:null});else rows.push({before:null,after:right[--j]});}rows.reverse();
  const counts={pitch:0,onset:0,length:0,added:0,removed:0,positions:0,touch:0},ranges=[];
  const mark=e=>{if(e)ranges.push([e.beat,e.beat+e.duration]);};
  for(const row of rows){const x=row.before,y=row.after;if(!x){row.kind='added';counts.added++;mark(y);continue;}if(!y){row.kind='removed';counts.removed++;mark(x);continue;}row.pitch=x.midi!==y.midi;row.onset=Math.abs(x.beat-y.beat)>eps;row.length=Math.abs(x.duration-y.duration)>eps;row.kind=row.pitch||row.onset||row.length?'changed':'same';counts.pitch+=+row.pitch;counts.onset+=+row.onset;counts.length+=+row.length;const position=e=>Number.isInteger(e.string)&&e.string>=0&&e.string<6&&Number.isInteger(e.fret)&&e.fret>=0&&e.fret<=24&&TUNING[e.string]+e.fret===e.midi?e.string+'/'+e.fret:null;row.position=x.midi===y.midi&&position(x)!==position(y);row.touch=Math.abs((x.velocity??.7)-(y.velocity??.7))>eps;counts.positions+=+row.position;counts.touch+=+row.touch;if(row.kind!=='same'){mark(x);mark(y);}}
  const chordIdentity=c=>c?JSON.stringify([[...new Set(c.pcs)].sort((x,y)=>x-y),Number.isInteger(c.bass)?mod(c.bass):null]):null,ca=a.progression||[],cb=b.progression||[];
  for(const chords of [ca,cb])if(!Array.isArray(chords)||chords.length>512||chords.some((c,k)=>!Array.isArray(c?.pcs)||!c.pcs.length||c.pcs.some(p=>!Number.isInteger(p)||p<0||p>11)||!Number.isFinite(c.beat)||c.beat<0||!Number.isFinite(c.duration)||c.duration<=0||k&&chords[k-1].beat+chords[k-1].duration>c.beat+eps))throw Error('A saved harmonic route has invalid or overlapping cells. The saved takes remain intact.');
  const edges=[...new Set([...ca,...cb].flatMap(c=>[c.beat,c.beat+c.duration]))].sort((x,y)=>x-y),harmony=[];
  for(let k=1;k<edges.length;k++){const start=edges[k-1],end=edges[k],at=(start+end)/2,before=ca.find(c=>c.beat<=at&&c.beat+c.duration>at)||null,after=cb.find(c=>c.beat<=at&&c.beat+c.duration>at)||null;if(chordIdentity(before)===chordIdentity(after))continue;const prior=harmony.at(-1);if(prior&&Math.abs(prior.end-start)<eps&&chordIdentity(prior.before)===chordIdentity(before)&&chordIdentity(prior.after)===chordIdentity(after))prior.end=end;else harmony.push({start,end,before:copy(before),after:copy(after)});ranges.push([start,end]);}
  const parts=v=>v.arrangement?sorted(arrangementLayers(v.arrangement).filter(l=>l.role!=='melody').flatMap(l=>l.events)):[],pa=parts(a),pb=parts(b),noteKey=e=>JSON.stringify([e.midi,round(e.beat),round(e.duration)]);
  const subtract=(x,y)=>{const pool=new Map();for(const e of y){const k=noteKey(e);pool.set(k,(pool.get(k)||0)+1);}return x.filter(e=>{const k=noteKey(e),left=pool.get(k)||0;if(left){pool.set(k,left-1);return false;}return true;});},removedParts=subtract(pa,pb),addedParts=subtract(pb,pa);[...removedParts,...addedParts].forEach(mark);
  const timeline=Math.max(span(a.events),span(b.events),span(ca),span(cb),span(a.arrangement?.events||[]),span(b.arrangement?.events||[])),window=ranges.length?{start:Math.max(0,Math.min(...ranges.map(r=>r[0]))-1),end:Math.min(timeline,Math.max(...ranges.map(r=>r[1]))+1)}:null;
  return{rows,counts,harmony,parts:{added:addedParts,removed:removedParts},window,sameMelody:rows.every(r=>r.kind==='same'),sameHarmony:!harmony.length,sameParts:!addedParts.length&&!removedParts.length,tempoChanged:(a.bpm??90)!==(b.bpm??90),keyChanged:(a.key??0)!==(b.key??0)||(a.mode??'major')!==(b.mode??'major'),timeline};
 }
 function versionExcerpt(version,start=0,end=null,{melodyOnly=false}={}){
  validate(version.events);const chords=version.progression||[],total=Math.max(span(version.events),span(chords),span(version.arrangement?.events||[]));end=end??total;
  if(!Number.isFinite(start)||!Number.isFinite(end)||start<0||end<=start||end>4096)throw Error('Choose a valid comparison window.');
  const clip=line=>copy(line.filter(e=>e.beat<end&&e.beat+e.duration>start)).map(e=>({...e,beat:Math.max(start,e.beat)-start,duration:Math.min(end,e.beat+e.duration)-Math.max(start,e.beat)}));
  return{events:clip(!melodyOnly&&version.arrangement?arrangementLayers(version.arrangement).flatMap(l=>l.events):version.events),chords:!melodyOnly&&!version.arrangement?clip(chords):[],length:end-start};
 }
 const variants=['rhythm','ending','answer','sequence','invert','reverse','space','stretch','compress','register','ornament','syncopate'];
 return{TUNING,NAMES,DEGREES,MODES,QUALITIES,mod,copy,rng,noteName,degree,chordName,parse,text,validate,span,positions,finger,variation,lead,chordToneRole,gapFillMethods,melodyGaps,gapFillSignature,gapFills,connectionRoutes,ideaLinkMethods,linkIdeas,motifForm,motifForms,motifDevelopments,motifBranches,harmonies,arrange,recolourMethods,recolourSignature,recolourChord,bridgeMethods,bridgePickups,bridgeRoom,ringingStrings,harmonicBridgeSignature,validateHarmonyRoute,editHarmonyRoute,harmonyRouteReport,writtenHarmony,melodySupport,harmonyBridges,counterMethods,countermelodyIdeas,replySpaces,replyGates,textureMethods,textureIdeas,textureSignature,rhythmMethods,rhythmBranches,rhythmSignature,melodyMethods,melodyBranches,melodySignature,melodyContext,versionPayload,sameVersionSnapshot,mergeVersionHistories,compareVersions,versionExcerpt,arrangementLayers,editArrangementEvent,developmentFamilies,musicalSignature,developIdeas,extendProgression,passageMethods,passageBounds,passageVariations,variants};
});
