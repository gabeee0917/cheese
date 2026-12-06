/* A shared, source-preserving writing workshop inside the visual Riff Vault. */
(()=>{'use strict';const W=window,D=document,M=W.GuitarLabRiffModel,V=W.GuitarLabVaultModel,P=W.GuitarLabVaultPlacement,A=W.GuitarLabDialogue;if(!M||!V)return;const copy=M.copy,esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),n=x=>Number(x.toFixed(3));
 const families={mix:'Four different directions',answer:'Write a musical answer',melody:'Change melodic notes',rhythm:'Reshape the rhythm',fill:'Fill a gap inside the riff',landing:'Connect to a landing note',section:'Grow a whole section',harmony:'Try different harmonic meanings',recolour:'Recolour one chord',bridge:'Connect two chosen chords',counter:'Write a second voice',texture:'Arrange it as guitar parts'},methods={melody:M.melodyMethods,rhythm:M.rhythmMethods,fill:M.gapFillMethods,answer:{...A?.methods,...(A?.pacedAnswers?{pace:'Echo my motif at a new pace'}:{}),...Object.fromEntries(Object.entries(M.motifDevelopments).map(([k,v])=>[k,'Motif · '+v]))},section:M.motifDevelopments,recolour:M.recolourMethods,bridge:M.bridgeMethods,counter:M.counterMethods,texture:{...M.textureMethods,...(V.writtenSlaps?{'thumb-groove':'Arrange around thumb slaps'}:{})}};let active=null;
 const field=(label,key,options,value)=>`<label>${label}<select aria-label="${esc(label)}" id="vd-${key}" data-vd-setting="${key}">${options.map(([v,label])=>`<option value="${esc(v)}" ${String(v)===String(value)?'selected':''}>${esc(label)}</option>`).join('')}</select></label>`,btn=(label,action,attrs='',primary=false)=>`<button type="button" class="s-btn${primary?' primary':''}" data-vd="${action}" ${attrs}>${label}</button>`;
 function stop(){W.GuitarLabVault?.stopExt();active?.native?.stop();}
 function sourceChanged(id){if(active?.id!==id)return;stop();active.results=[];active.pinnedLick=null;if(active.root.isConnected)active.redraw?.();const box=active.root.querySelector('.vd-results');if(box)box.innerHTML='<p class="vd-notice">The source changed. Explore it again to hear developments of the current notes.</p>';}
 function panel(root,context){stop();active?.abort?.abort();const initial=context.riff();if(!initial)return{stop};const settings={family:'answer',method:'mix',scope:context.selection().length>1?'selection':'whole',line:'top',key:initial.lab?.key??0,mode:initial.lab?.mode||'major',level:'balanced',groove:'mixed',harmony:V.defaultHarmony(initial),opening:'first',landing:'keep',leap:7,unit:.25,anchors:'both',form:'repeat-grow',gap:.5,target:'free',answerRhythm:'related',density:'balanced',register:'below',entry:0,reach:5,chordIndex:0,chordCount:4,palette:'colour',intent:'fit',support:0,bass:'original',space:'half',attacks:4,gapIndex:0,approach:'any',convert:false,...initial.lab?.settings},state={root,context,id:initial.id,settings,results:[],freshCount:0,pinnedLick:null,history:[],seed:Date.now()%1e8,native:null,sourceKey:'',abort:new AbortController()};active=state;
 const isFretLanding=()=>settings.family==='landing'&&settings.destination==='fret';
 const isPace=()=>settings.family==='answer'&&settings.method==='pace';
 const isRestReply=()=>settings.family==='counter'&&settings.method==='gaps';
 const meetsReturn=()=>isRestReply()&&settings.replyEnding==='meet';
 const isEcho=()=>settings.family==='counter'&&settings.method==='imitation',isOctave=()=>isEcho()&&settings.echoPitches==='octave';
 const thumbGroove=()=>settings.family==='texture'&&settings.method==='thumb-groove';
 const isPulse=()=>settings.family==='texture'&&settings.method==='pulse',phrasePulse=()=>isPulse()&&['with','after'].includes(settings.pulseTiming);
 const say=(message,error=false)=>{const el=root.querySelector('.vd-status');if(el){el.textContent=message;el.classList.toggle('error',error);}},persist=()=>{const c=context.riff();if(c)W.GuitarLabVault.setLab({...c.lab,settings:copy(settings)});},getSource=()=>V.source(context.riff(),{ids:settings.scope==='selection'?context.selection():null,line:settings.line,convert:settings.convert,keepPositions:isFretLanding()});
 function render(){let source=null,error='',chords=null;try{source=getSource();}catch(e){error=e.message;}const f=settings.family,dialogue=f==='answer'&&A&&(settings.method==='mix'||Object.hasOwn(A.methods,settings.method)),harmonic=source?.markerHarmony?.available||settings.harmony==='markers'||dialogue||isPace()||isFretLanding()||['harmony','recolour','bridge','counter','texture','melody','fill'].includes(f);try{if(source&&harmonic)chords=V.chooseHarmony(source,settings);}catch(e){error=e.message;}
 const other=source?source.ignored-(thumbGroove()?V.writtenSlaps(source).length:0):0;
 const info=source?`${source.chosen} melody notes · ${n(source.length)} beats${source.offset?' · source starts at beat '+n(source.offset+1):''}${other?' · '+other+(other===1?' other note stays':' other notes stay')+' in the original':''}`:error;let controls='';
 if(methods[f])controls+=field('Approach','method',[['mix','Contrast four approaches'],...Object.entries(methods[f])],settings.method);
 let fretHelp='';
 if(f==='landing'){
  controls+=field('Aim for','destination',[['degree','A scale degree'],['fret','An exact string and fret']],settings.destination||'degree');
  if(isFretLanding()&&source){
   const guitar=source.creation,strings=guitar.tuning.map((open,string)=>[string,'String '+(6-string)+' · '+M.noteName(open+guitar.capo)]).reverse()
    .filter(([string])=>V.availableFrets(guitar,string).length);
   if(settings.fretString!=null&&!strings.some(([s])=>s===Number(settings.fretString)))delete settings.fretString;
   const natural=V.landingPosition(source,{fretString:settings.fretString}),frets=V.availableFrets(guitar,natural.string);
   if(settings.fretNumber!=null&&!frets.includes(Number(settings.fretNumber)))delete settings.fretNumber;
   const pos=V.landingPosition(source,settings);
   controls+=field('Landing string','fretString',strings,pos.string)+
    field('Landing fret','fretNumber',frets.map(f=>[f,(f?'Fret '+f:'Open')+' · '+M.noteName(guitar.tuning[pos.string]+guitar.capo+f)]),pos.fret);
   controls+=field('Lick rhythm','fretFeel',[['source','Borrow my last attacks'],['straight','Even pulse'],['syncopated','Offbeat energy'],['lilt','Long–short movement']],settings.fretFeel||'source')+
    field('Picking','fretTouch',[['legato','Link nearby notes with hammer-ons and pull-offs'],['picked','Pick every note']],settings.fretTouch||'legato');
   fretHelp='Every lick ends on '+M.noteName(pos.midi)+' at string '+(6-pos.string)+', fret '+pos.fret+'. '+(guitar.capo?'Frets count from capo '+guitar.capo+'. ':'')+'To hear a starting dyad in the handoff, choose All pitched notes in that scope.';
  }
 }
 let thumbHelp='';
 if(thumbGroove()&&source){
  const hits=V.writtenSlaps(source),m=V.thumbMeter(source.creation.ts);
  if(hits.length)thumbHelp=hits.length+' written thumb '+(hits.length===1?'slap supplies':'slaps supply')+' the timing and strength of the groove.';
  else {
   const backbeat=m.pulses===1?'First pulse':m.pulses===2?'Second pulse':m.pulses===4?'Pulses 2 and 4':'Even-numbered pulses';
   controls+=field('Thumb pulse','thumbPulse',[['backbeat',backbeat],['every','Every pulse'],['downbeat','Start of each bar']],settings.thumbPulse||'backbeat');
   thumbHelp='This passage has no written thumb slaps. Preview a thumb part in '+source.creation.ts.join('/')+' ('+m.pulses+' main '+(m.pulses===1?'pulse':'pulses')+' per bar). A sounding sixth string takes priority.';
  }
  controls+=field('Put chord gestures on','thumbCues',[['all','Every available slap'],['strong','Strongest slap in each bar']],settings.thumbCues||'all');
  controls+=field('Between hits','thumbFeel',[['release','Listen for a melody rest'],['even','Halfway through the space'],['lilt','Two-thirds through the space']],settings.thumbFeel||'release');
  controls+=field('Prefer these chord tones','thumbColour',[['guide','Third and seventh'],['root','Root and third'],['colour','An extension and the third']],settings.thumbColour||'guide');
 }
 if(isRestReply()){
  controls+=field('When my melody returns','replyEnding',[['leave','Leave the return to my melody'],['meet','Meet it in thirds or sixths']],settings.replyEnding||'leave');
  if(meetsReturn()&&source){
   const min=Math.max(.0625,.07*source.creation.bpm/60);
   const gaps=M.replySpaces(source.events,source.creation.bpm).gaps.filter(g=>g.left&&g.right&&g.end-g.start>=min-1e-7);
   const returns=gaps.map(g=>[String(g.end),M.noteName(g.right.midi)+' · riff beat '+n(source.offset+g.end+1)+' · '+n(g.end-g.start)+' beats of space']);
   if(!returns.some(([beat])=>beat===String(settings.returnAt)))settings.returnAt='longest';
   controls+=field('Returning note','returnAt',[['longest','After the longest rest'],...returns],settings.returnAt);
   controls+=field('Pickup timing','pickupTiming',[['match','Match the released note'],['release','Start when the melody releases'],['late','Use the last quarter of the rest']],settings.pickupTiming||'match');
   if(!returns.length)error='This phrase needs a rest between two notes. Try a longer selection or shorten a note’s release.';
  }
 }
 if(isPace()&&source){
  try{
   const profile=A.profile(source.events),cell=A.paceFigure(profile,settings.paceFigure);
   if(settings.pacePivot!=='auto'&&!(Number(settings.pacePivot)>=1&&Number(settings.pacePivot)<cell.notes.length))settings.pacePivot='auto';
   if(profile.notes.length>3)controls+=field('Motif to echo','paceFigure',Object.entries(A.paceFigures),cell.figure);
   controls+=field('Timing contrast','paceContrast',[['bold','Bold · half or twice as long'],['gentle','Gentle · two-thirds or one-and-a-half times as long']],settings.paceContrast||'bold');
   const turnOptions=cell.notes.slice(1).map((note,i)=>[i+1,M.noteName(note.midi)+' · riff beat '+n(source.offset+note.beat+1)]);
   controls+=field('Turning note for early and late takes','pacePivot',
    [['auto','Follow my emphasis · '+M.noteName(cell.notes[cell.autoPivot].midi)],...turnOptions],settings.pacePivot);
  }catch(e){error=e.message;}
 }
 if(isPulse())controls+=field('Place chord hits','pulseTiming',[['grid','Follow the groove'],['with','With my accents'],['after','Answer in my rests']],settings.pulseTiming||'grid');
 if(!isFretLanding()&&!thumbGroove()&&!phrasePulse()&&!dialogue&&!isPace()&&['answer','section','mix','texture','fill','landing'].includes(f))controls+=field('Rhythmic language',f==='fill'?'fillGroove':'groove',[...(f==='fill'?[['lead-in','Borrow the rhythm before the gap']]:[]),['mixed','Vary the delivery'],['straight','Even pulse'],['syncopated','Offbeat energy'],['lilt','Long–short movement']],f==='fill'?(settings.fillGroove||settings.groove):settings.groove);
 if(f==='melody')controls+=field('Keep the opening','opening',[['first','First note'],['two','First two notes'],['half','First half'],['none','Let it move']],settings.opening)+field('Melodic landing','landing',[['keep','Keep the exact final pitch'],['explore','Explore mode notes'],...M.DEGREES.map((d,i)=>[i,'Land on '+d])],settings.landing);
 if(dialogue)controls+=field('Reply rhythm','answerRhythm',[['related','Let the approach shape the rhythm'],['keep','Keep exact attacks, rests and lengths']],settings.answerRhythm);
 if(dialogue||['melody','fill'].includes(f))controls+=field('Largest new leap','leap',[[5,'Up to a fourth · 5 semitones'],[7,'Up to a fifth · 7 semitones'],[12,'Up to an octave']],settings.leap);
 if(f==='rhythm')controls+=field('Rhythm unit','unit',[[.125,'32nd-note steps'],[.25,'Sixteenth-note steps'],[.5,'Eighth-note steps']],settings.unit)+field('Protect the timing','anchors',[['both','Opening and landing'],['start','Opening'],['end','Landing'],['none','Neither']],settings.anchors);
 if(f==='section')controls+=field('Section shape','form',Object.entries(M.motifForms),settings.form);
 if(['section','answer','landing'].includes(f))controls+=field('Space between phrases','gap',[[0,'Join directly'],[.25,'A quarter beat'],[.5,'Half a beat'],[1,'One beat'],[2,'Two beats']],settings.gap);
 if(['section','answer','landing'].includes(f)&&!isPace()&&!isFretLanding())controls+=field('Final degree','target',[...(f==='landing'?[]:[['free',dialogue?'Follow harmony / settle naturally':'Let the phrase decide']]),...M.DEGREES.map((d,i)=>[i,d])],settings.target);
 if(['fill','landing'].includes(f))controls+=field('New notes','attacks',[[2,'2 notes'],[3,'3 notes'],[4,'4 notes'],[6,'6 notes'],[8,'8 notes']],settings.attacks)+field('Approach the arrival','approach',[['any',f==='fill'&&settings.method==='turn'?'Follow the last melodic step':'Explore nearby approaches'],['scale','Nearby mode note'],[f==='fill'?'below':'chromatic','Semitone from below'],['above','Semitone from above']],settings.approach);
 if(f==='fill'&&source)controls+=field('Fill this silence','gapIndex',M.melodyGaps(source.events).map((g,i)=>[i,`${n(g.start+1)}–${n(g.end+1)} · ${M.noteName(g.left.event.midi)} to ${M.noteName(g.right.event.midi)}`]),settings.gapIndex);
 if(!thumbGroove()&&['counter','texture'].includes(f)){
  const delays=[[.25,'A quarter beat'],[.5,'Half a beat'],[1,'One beat'],[2,'Two beats']];
  if(isEcho()){
   controls+=field('Echo pitches','echoPitches',[['chord','Fit to chord tones'],['octave','Keep the exact octave']],settings.echoPitches||'chord');
   controls+=field('Echo attacks','density',[['balanced','Every attack'],['sparse','Every other attack']],settings.density==='sparse'?'sparse':'balanced');
  }else if(phrasePulse()){
   controls+=field('Which cues to use','density',[['sparse','Strongest in each group of four'],['balanced','Strongest in each pair'],['flowing','Every available cue']],settings.density);
  }else if(!meetsReturn())controls+=field('Activity','density',[['sparse','Sparse · leave room'],['balanced','Balanced'],['flowing','Flowing']],settings.density);
  if(!meetsReturn())controls+=isOctave()?field('Octave entrance','octaveEntry',[['compare','Compare four entrances'],...delays],settings.octaveEntry??'compare'):
   field('Entry delay','entry',[...(f==='counter'?[]:[[0,'At the opening']]),...delays],settings.entry);
 }
 if(f==='counter')controls+=field('Put the new voice','register',[['below','Below the melody'],['above','Above the melody']],settings.register);
 if(f==='texture'&&!thumbGroove()&&!phrasePulse())controls+=field('Upper chord notes','innerTiming',[['groove','Follow the groove'],['rests','Answer in the melody rests']],settings.innerTiming||'groove')+field('Hand span','reach',[[3,'Compact · 3 frets'],[5,'Normal · 5 frets'],[7,'Wide · 7 frets']],settings.reach);
 if(harmonic)controls+=field('Harmony underneath','harmony',[...(source?.creation.lab?.progression?.length?[['chosen','Keep the chosen route']]:[]),...(source?.markerHarmony?.available||settings.harmony==='markers'?[['markers','Follow my Chords lane']]:[]),['suggest','Suggest a matching route'],...(isOctave()||meetsReturn()||!['recolour','bridge','counter','texture'].includes(f)?[['none',meetsReturn()?'Use key and mode only':'Melody alone']]:[])],settings.harmony);
 if(harmonic&&(settings.harmony==='suggest'||['harmony','recolour'].includes(f)))controls+=field('Chord vocabulary','palette',[['diatonic','Inside the mode'],['colour','Borrowed colours too'],['jazz','Sevenths, ninths and tensions'],['chromatic','Every supported root']],settings.palette);
 if(f==='harmony'||settings.harmony==='suggest'&&['texture','counter'].includes(f))controls+=field('Lead the harmony with','intent',[['fit','Melody fit'],['smooth','Smoother movement'],['colour','A new colour'],['resolution','A journey home']],settings.intent)+field('Chord count','chordCount',[[2,'2 chords'],[4,'4 chords'],[6,'6 chords'],[8,'8 chords']],settings.chordCount);
 let room=null;
 if(f==='bridge'&&chords?.length>=2){
  settings.chordIndex=Math.max(1,Math.min(chords.length-1,Number(settings.chordIndex)||1));
  room=M.bridgeRoom(chords[settings.chordIndex-1],chords[settings.chordIndex],settings.space);
  settings.space=room.space;
 }
 if(['recolour','bridge'].includes(f)&&chords)controls+=field(f==='bridge'?'Arrive at this chord':'Change this chord','chordIndex',chords.map((c,i)=>[i,`${i+1} · ${V.chordName(c)} · riff beat ${n((source?.offset||0)+c.beat+1)}`]).filter(([i])=>f!=='bridge'||i>0),settings.chordIndex)+field('Chord-tone support','support',[[0,'Allow deliberate tensions'],[50,'At least 50%'],[75,'At least 75%'],[100,'Every sounding note']],settings.support);
 if(f==='recolour')controls+=field('Bass choice','bass',[['original','Keep a slash bass; otherwise follow the root'],['pedal','Hold the current bass as a pedal'],['root','Follow the new root']],settings.bass);
 if(f==='bridge')controls+=field('Space for the approach','space',room?.gap?
  [['keep-gap','Keep this break open'],...Object.entries(M.bridgePickups)]:
  [['half','Last half of the previous chord'],['whole','Whole previous chord']],settings.space);
 const breakHelp=room?.gap?'<p class="vd-muted">'+n(room.gap)+' beats separate these chords. A pickup uses at most the last two beats and always leaves the first half of the break open.</p>':'';
 const pickupActions=room?.gap?(room.space==='keep-gap'?
  btn('Explore chord pickups','generate',' disabled',true):
  btn('Explore chord pickups','generate','',true)+btn('More pickups','generate')):'';
 const prompt=isFretLanding()?'Choose a string and fret. Compare the routes there or play just the last two notes.':thumbGroove()?'Compare a down-brush, a two-string pluck, a split double-stop and a brush with a picked answer.':meetsReturn()?'Choose a rest. Hear the new voice step into a third or sixth as your melody comes back.':isPace()?'Compare the same pitches and accents at one song tempo. Early and late takes move the turning note and keep the final release on its beat.':room?.gap?(room.space==='keep-gap'?'Choose a pickup under Space for the approach to hear a new connection.':
  'Hear the pickup alone or with the chord it leads into. Each take keeps your melody and the arrival beat.'):'';

 const written=settings.harmony==='markers'&&source?.markerHarmony?.available;
 const showLane=(source?.markerHarmony?.available||settings.harmony==='markers')&&harmonic;
 const laneHelp=showLane?'<p class="vd-muted">Double-click the Chords lane in the timeline to write a symbol. Each chord lasts until the next mark. Write N.C. where the harmony drops out.</p>':'';
 let routeView='';
 if(written&&chords?.length){
  const bounds=[...new Set([0,...chords.flatMap(c=>[c.beat,c.beat+c.duration]),source.length])].sort((a,b)=>a-b);
  const cells=bounds.slice(0,-1).map((t,i)=>{
   const cell=chords.find(c=>Math.abs(c.beat-t)<1e-7);
   return '<span><strong>'+esc(cell?V.chordName(cell):'N.C.')+'</strong><small>Riff beat '+n(source.offset+t+1)+' · '+n(bounds[i+1]-t)+' beats</small></span>';
  }).join('');
  const choices=chords.map((c,i)=>'<option value="'+i+'">'+esc(V.chordName(c))+' · riff beat '+n(source.offset+c.beat+1)+'</option>').join('');
  routeView='<div class="vd-route" aria-label="Written chord changes">'+cells+'</div><details class="vd-controls"><summary>Hear a written bass change</summary><div class="vd-fields"><label>Written chord<select data-vd-bass-index aria-label="Written chord">'+choices+'</select></label></div><div class="vd-actions">'+btn('Hear bass','written-bass')+btn('Hear bass with my phrase','written-context')+'</div><p class="vd-muted">Hear up to two beats from the chord change. A slash sets the bass note.</p></details>';
 }else if(chords?.length){
  routeView='<div class="vd-route" aria-label="Harmony for these sketches">'+chords.map(c=>'<span><strong>'+esc(V.chordName(c))+'</strong><small>Root '+esc(M.degree(c.r,+settings.key))+' · beat '+n(c.beat+1)+'</small></span>').join('')+'</div>';
 }
 root.innerHTML=`<section class="vd-workshop" aria-labelledby="vd-title"><div class="vd-heading"><div><span class="s-kicker">Your riff is the starting point</span><h2 id="vd-title">Hear where this idea could go.</h2><p>Protect what makes it yours. Change a musical decision, hear the useful passage, then keep an editable branch.</p></div>${btn('Close workshop','close')}</div><div class="vd-source">${esc(info)}<span>Every result is a new sketch. Your original riff stays intact.</span></div><div class="vd-fields">${field('Develop','family',Object.entries(families),f)}${field('Use notes from','scope',[['whole','The whole riff'],['selection','My selected notes']],settings.scope)}${field('Melody line','line',[['top','Highest note at each attack'],['all','All pitched notes in that scope']],settings.line)}${field('Reference key','key',M.NAMES.map((name,i)=>[i,name]),settings.key)}${field('Mode for new material','mode',Object.keys(M.MODES).map(k=>[k,{major:'Major',minor:'Natural minor',harmonic:'Harmonic minor'}[k]||k[0].toUpperCase()+k.slice(1)]),settings.mode)}${isFretLanding()||thumbGroove()||isEcho()||isPace()||meetsReturn()||phrasePulse()||f==='bridge'?'':field('Amount of change','level',[['subtle','Small steps'],['balanced','Develop the idea'],['adventurous','Explore further']],settings.level)}</div><details class="vd-controls" open><summary>Shape the musical choices</summary><div class="vd-fields">${controls}</div>${fretHelp?'<p class="vd-muted">'+esc(fretHelp)+'</p>':''}${thumbHelp?'<p class="vd-muted">'+esc(thumbHelp)+'</p>':''}${breakHelp}${laneHelp}${isFretLanding()?'':`<label class="vd-check"><input type="checkbox" data-vd-check="convert" ${settings.convert?'checked':''}> Map pitches from another tuning or capo into standard tuning for these sketches</label>`}<p class="vd-muted">Selected-note sketches start at their first selected beat. Other notes stay in the original. Fixed openings, arrivals, attacks and lengths stay exact when the method promises it. Constraints guide the new notes and their guitar positions; unsupported combinations give guidance.</p></details>${routeView}<div class="vd-actions">${isFretLanding()?btn(state.results.length?'More routes to this fret':'Find routes to this fret','generate',error?' disabled':'',true)+btn('Hear target note','fret-reference',source?'':' disabled'):thumbGroove()?btn('Compare slap grooves','generate',error?' disabled':'',true):meetsReturn()?btn('Compare landing intervals','generate',error?' disabled':'',true):isPace()?btn('Compare motif timings','generate',error?' disabled':'',true):pickupActions||(phrasePulse()?btn('Explore chord hits','generate','',true)+btn('More voicings','generate'):isOctave()?btn((settings.octaveEntry??'compare')==='compare'?'Compare entrances':'Build octave echo','generate','',true):btn('Explore four developments','generate','',true)+btn('Another four','generate'))}${btn('Hear the source phrase','source')}${btn('Stop','stop')}${btn('Open in full workbench','workbench')}</div><p class="vd-status" role="status" aria-live="polite">${esc(error||prompt||(phrasePulse()?'Choose where the chords enter, then compare clipped, held and split attacks. Added grips fit within four consecutive frets.':isOctave()?'An earlier entrance brings the voices closer together. A later one lets the melody speak first.':'Another search changes actual notes, timing, harmony or texture.'))}</p><div class="vd-results"></div><details class="vd-native"><summary>More chord-fit, picking and motif explorations</summary><p class="vd-muted">The alternate version’s arrangement browser is available here too. Each saved result becomes a new riff beside the source.</p><div class="vd-native-host"></div></details></section>`;
 state.native?.stop();state.native=null;root.querySelector('.vd-native').addEventListener('toggle',e=>{if(!e.currentTarget.open||state.native||!W.GuitarLabVaultTools)return;state.native=W.GuitarLabVaultTools.panel(root.querySelector('.vd-native-host'),{mode:'vault',riffId:state.id,riff:context.riff,tab:'answer',onSave:c=>{const id=W.GuitarLabVault.importCreation(c);say(id?'Saved a new riff beside the source.':'Could not save this riff.');},onAdd:(item,m)=>{const c=W.GuitarLabMotif.build(context.riff(),item,{m}),id=W.GuitarLabVault.importCreation(c);say(id?'Saved “'+c.name+'” as a new riff.':'No branch was saved.');},toGen:(f,an,id)=>W.GuitarLabGenHook?.loadRiff(f,an,id)});});cards();}
 function fullPlan(r){
  if(!P||!r)throw Error('Explore a development first.');
  const current=context.riff(),source=r.sourceSketch.creation;
  if(!current||['id','name','notes','marks','comments','tuning','capo','bpm','ts'].some(k=>JSON.stringify(current[k])!==JSON.stringify(source[k]))||JSON.stringify(current.lab?.progression)!==JSON.stringify(source.lab?.progression))throw Error('The source riff changed. Explore it again before placing this branch.');
  if(!r.fullPlan)r.fullPlan=P.place(r.sourceSketch,r,{reach:placementReach(r)});
  return r.fullPlan;
 }
 function placementReach(r){if(r.thumbGroove||r.connection?.position)return 3;return +(r.placeReach||(r.texture?.pulseTiming?3:settings.reach)||5);}
 function placementMarkup(r,i){return !P?'':`<details class="vd-placement" data-placement-index="${i}" ${r.placementOpen?'open':''}><summary>Hear and keep this inside the full riff</summary><p>${r.connection?.position?'Append this lick to a new copy with its exact fingering.':r.thumbGroove?'Add the new guitar part to a copy of the complete riff. Written slaps keep their original timing and strength.':r.pace?'Add the answer after the call in a new copy. Your existing notes, written changes and comments stay in place.':'Replace the workshop melody in a new copy. Keep the other guitar parts, percussion and phrases at their original beats, along with lyrics and comments.'}</p>${r.thumbGroove||r.connection?.position?'':`<label class="vd-placement-reach">New-note fret span<select data-vd-place-reach="${i}">${[[3,'Compact · 3 frets'],[5,'Normal · 5 frets'],[7,'Wide · 7 frets'],[12,'Very wide · 12 frets']].map(([v,t])=>`<option value="${v}" ${placementReach(r)===v?'selected':''}>${t}</option>`).join('')}</select></label>`}<div class="vd-placement-body"></div></details>`;}
 function drawPlacement(details,r,i){const body=details.querySelector('.vd-placement-body');try{
  const plan=fullPlan(r),p=plan.placement,a=P.auditions(plan),attr=`data-index="${i}"`;
  body.innerHTML=`<p class="vd-placement-summary">${p.preservedNotes} other note${p.preservedNotes===1?'':'s'} kept · ${p.reusedNotes} melody note${p.reusedNotes===1?'':'s'} unchanged · ${plan.newIds.length} developed attack${plan.newIds.length===1?'':'s'} fitted${p.newPositions?' · '+p.newPositions+' new guitar position'+(p.newPositions===1?'':'s'):''}</p><p class="vd-muted">The complete copy keeps ${esc(plan.creation.tuningName)}${plan.creation.capo?' with capo '+plan.creation.capo:''}, ${plan.creation.bpm} BPM and the original meter. No later notes move.${p.extendedBeats?' This ending adds '+n(p.extendedBeats)+' beats.':''} ${r.connection?.position&&(r.sourceSketch.creation.lab?.progression?.length||r.sourceSketch.creation.marks.some(m=>m.lane==='chord'))?'Your chord labels and saved progression keep their original timing.':'Chord labels in the developed passage follow the sketch when it includes harmony.'} Kept guitar parts retain their pitches. New notes respect the selected span; an already wider kept grip is retained without widening it. Fitting checks strings and frets, not every hand movement.</p><div class="vd-listening-window">Full-riff comparison: beats ${n(a.start+1)}–${n(a.end+1)} · includes all the kept parts sounding here</div><div class="vd-actions">${btn('Hear full riff with development','place-hear',attr)}${btn('Compare the join in the full riff','place-compare',attr)}${btn('Stop','stop')}${W.GuitarLabWritingChild?btn('Keep complete riff in shared Vault','place-shared',attr):''}${btn(r.fullSavedId?'Complete riff saved':'Save complete riff','place-save',attr+(r.fullSavedId?' disabled':''),true)}${btn(r.fullSavedId?'Open complete riff':'Edit complete riff','place-open',attr)}</div><p class="vd-muted">Your original and any isolated sketches remain separate. ${r.connection?.position?'Every added note keeps its string, fret and picking technique.':'The new notes keep their pitches and rhythm; their string positions may change to fit around the kept parts. Position-specific effects are reset on moved new notes.'}</p>`;
 }catch(e){body.innerHTML='<p class="vd-placement-error" role="status">'+esc(e.message)+'</p><p class="vd-muted">The isolated sketch and its listening/saving controls remain available above. Your original riff is unchanged.</p>';}}
 function wirePlacements(){for(const details of root.querySelectorAll('[data-placement-index]')){const i=+details.dataset.placementIndex,r=state.results[i];details.addEventListener('toggle',()=>{r.placementOpen=details.open;if(details.open)drawPlacement(details,r,i);});if(details.open)drawPlacement(details,r,i);}}
 function dialogueMarkup(r){const d=r.dialogue;if(!d||r.development?.kind!=='source-dialogue')return '';const steps=d.method==='accent'?`${d.recalledNotes} opening notes recall the interval steps after the prominent source point. `:d.method==='contrary'?`${d.oppositeSteps} non-repeated steps turn against the source contour. `:d.method==='tail'?`The opening ${d.fragment.count} notes recall source notes ${d.fragment.begin+1}–${d.fragment.begin+d.fragment.count}, with their interval steps intact. `:d.method==='rhyme'?`${d.openingNotes} opening pitch${d.openingNotes===1?' is':'es are'} shared. `:'';return `<details class="vd-dialogue"><summary>How this reply follows your phrase</summary><p>${esc(steps)}${d.gridKept?'The answer keeps the source’s relative attack times, note lengths and silences.':'The answer changes the attack pattern or note lengths.'} ${d.sourceCount} source attacks become ${d.answerCount} reply attacks. The strongest source point, from velocity, accent and length, is ${esc(M.noteName(d.peakMidi))} at source beat ${n(d.peakBeat+1)}.</p><p class="vd-muted">${esc(d.rhythmExplanation)}. The reply starts at beat ${n(d.answerStart+1)}. ${d.sourceLead?'The source’s '+n(d.sourceLead)+'-beat lead-in is kept in the call, then omitted from the reply so the gap control is exact.':''} Landing notes follow the chord sounding at their release, or a stable mode degree when there is no route. A selected final degree overrides that choice.</p><div class="vd-note-list">${d.links.map(l=>`<div><strong>${esc(M.noteName(l.midi))} · reply beat ${n(l.beat+1)}</strong><span>Draws on source note ${l.sourceIndex+1}: ${esc(M.noteName(l.sourceMidi))} at beat ${n(l.sourceBeat+1)}${l.touchIndex!==l.sourceIndex?' · emphasis from source note '+(l.touchIndex+1):''}</span></div>`).join('')}</div><p class="vd-muted">Composition ideas: shared or contrasting openings and a more settled answer, as discussed in <a href="https://musictheory.pugetsound.edu/mt21c/PeriodForm.html" target="_blank" rel="noopener">Music Theory for the 21st-Century Classroom</a>; source-based variation, as explored in <a href="https://learningmusic.ableton.com/make-melodies/ride-variations.html" target="_blank" rel="noopener">Ableton Learning Music</a>. These are original sketches for your ear to judge; a chord-tone ending alone does not establish a classical cadence.</p></details>`;}
 function pulseMarkup(result,index){
  const hits=V.pulseHits(result);
  if(!hits.length)return '';
  const options=hits.map((events,i)=>{
   const first=events[0],pitches=events.map(e=>M.noteName(e.midi)).join(' · ');
   const text='Beat '+n(first.cueBeat+1)+' · '+first.chord+' ('+pitches+')';
   return '<option value="'+i+'">'+esc(text)+'</option>';
  });
  const attr='data-index="'+index+'"';
  return '<details class="vd-controls"><summary>Hear one chord hit</summary><label>Chord hit<select data-vd-hit>'+options.join('')+'</select></label><div class="vd-actions">'+
   btn('Hear this hit','pulse-alone',attr)+btn('Hear this hit with melody','pulse-context',attr)+btn('Stop','stop')+
   '</div><p class="vd-muted">With melody includes up to one beat before the chord. A split hit includes both parts.</p></details>';
 }
 function thumbCount(s,beat){
  const [count,unit]=s.creation.ts,subdivision=4/unit,bar=count*subdivision,time=s.offset+beat;
  const measure=Math.floor((time+1e-7)/bar);
  return 'Bar '+(measure+1)+' · count '+n(1+Math.max(0,time-measure*bar)/subdivision);
 }
 function fretMarkup(r,index){
  const route=r.connection,position=route?.position;
  if(!position)return '';
  const notes=route.events,arrival=notes.at(-1),attr='data-index="'+index+'"',chord=(r.progression||[]).find(c=>c.beat<=arrival.beat+1e-7&&c.beat+c.duration>arrival.beat+1e-7);
  const use=r.creation.lab?.recipe?.harmonySource;
  const harmony=chord?' · '+V.chordName(chord)+' · '+M.chordToneRole(chord,position.midi):
   use==='markers'?' · no written chord here':use==='chosen'?' · outside the saved progression':'';
  const rows=notes.map((e,i)=>{
   const prev=notes[i-1],action=prev?.vault.x.leg?(e.fret>prev.fret?'Hammer on':'Pull off'):'Pick';
   return '<div><strong>'+action+' · '+esc(M.noteName(e.midi))+'</strong><span>String '+(6-e.string)+', fret '+e.fret+' · riff beat '+n(r.sourceSketch.offset+e.beat+1)+'</span></div>';
  }).join('');
  return '<details class="vd-controls"><summary>Fingering and picking</summary><p>Land on '+esc(M.noteName(position.midi))+' · string '+(6-position.string)+', fret '+position.fret+esc(harmony)+'.</p><div class="vd-note-list">'+rows+'</div>'+
   (route.links?'<div class="vd-actions">'+btn('Hear picked, then linked','fret-touch',attr)+'</div>':r.development.touch==='legato'?'<p>Pick each note here. Rests, accents, hand shifts and long holds can call for a fresh attack.</p>':'')+'</details>';
 }
 function thumbMarkup(r,index){
  const g=r.thumbGroove;if(!g)return '';
  const choices=g.groups.map((cue,i)=>{
   const events=r.texture.events.filter(e=>Math.abs(e.cueBeat-cue.beat)<1e-7);
   const strokes=[...new Set(events.map(e=>e.beat))].map(beat=>events.filter(e=>e.beat===beat).map(e=>M.noteName(e.midi)).join(' + '));
   return '<option value="'+i+'">'+thumbCount(r.sourceSketch,cue.beat)+' · '+esc(strokes.join(' then '))+' · '+esc(cue.cue)+'</option>';
  });
  const attr='data-index="'+index+'"';
  return '<details class="vd-controls"><summary>Hear one thumb-and-strings exchange</summary><label>Thumb cue<select data-vd-thumb-index aria-label="Thumb cue">'+choices.join('')+'</select></label><div class="vd-actions">'+
   btn('Hear this groove','thumb-cue',attr)+btn('Hear this groove with my notes','thumb-cue-context',attr)+btn('Stop','stop')+'</div></details>';
 }
 function paceMarkup(r,a,index){
  if(!r.pace)return '';
  const p=r.pace,offset=r.sourceSketch.offset,landing=p.landing,chord=landing.chord;
  const name=esc(M.noteName(landing.midi)),route=r.progression?.length;
  const phrase=chord?name+' lands over '+esc(V.chordName(chord))+' ('+esc(M.chordToneRole(chord,M.mod(landing.midi)))+').':
   route?name+' lands in a break in the harmony.':name+' ends the answer.';
  const attr='data-index="'+index+'"',pair=a.landingComparison;
  const bassLabel=bass=>bass?esc(bass)+' bass':'melody alone';
  const reference=a.landing?btn('Hear landing with '+esc(a.landing.bass)+' bass','pace-landing',attr):'';
  const compare=pair?btn('Compare original and answer landings','pace-compare-landings',attr):'';
  const help=pair?'Original · '+bassLabel(pair.originalBass)+'. Answer · '+bassLabel(pair.answerBass)+'. Both hold '+name+'.':
   'The preview holds '+name+' with the bass sounding at its attack.';
  return '<p class="vd-muted">Source motif · '+p.count+' notes from riff beat '+n(offset+p.start+1)+' to '+n(offset+p.end+1)+'. '+phrase+'</p>'+
   (reference||compare?'<div class="vd-actions">'+reference+compare+'</div><p class="vd-muted">'+help+'</p>':'');
 }
 function ideaLabel(index){
  return state.results[index]===state.pinnedLick?'Pinned lick':'Idea '+(index+1);
 }
 function compareChoices(index){
  if(state.results.length<2)return '';
  const options=state.results.map((r,i)=>i===index?'':`<option value="${i}" ${r===state.pinnedLick?'selected':''}>${ideaLabel(i)} · ${esc(r.title)}</option>`).join('');
  return `<details class="vd-controls"><summary>Compare two ideas by ear</summary><div class="vd-fields"><label>After ${ideaLabel(index).toLowerCase()}, play<select data-vd-peer>${options}</select></label><label>Listen to<select data-vd-listen><option value="alone">Developments alone</option>${state.results[index]?.thumbGroove?'<option value="groove">Thumb and strings</option>':''}<option value="context">Each with riff context</option></select></label></div><div class="vd-actions">${btn('Play both ideas','pair',`data-index="${index}"`)}${btn('Stop','stop')}</div><p role="status" aria-live="polite" data-vd-pair-status></p></details>`;
 }
 function cards(){const box=root.querySelector('.vd-results');if(!box)return;box.innerHTML=state.results.map((r,i)=>{const a=V.auditions(r),rows=r.delta.added.slice(0,80),attr=`data-index="${i}"`;return`<article class="vd-result"><span class="s-kicker">${esc(families[settings.family])}</span><h3>${ideaLabel(i)} · ${esc(r.title)}</h3><p>${esc(r.why)}</p><dl><div><dt>Kept</dt><dd>${esc(r.kept||'The source phrase remains recognisable; your original riff stays in the Vault.')}</dd></div><div><dt>Changed</dt><dd>${esc(r.changed||'The musical direction shown in this sketch.')}</dd></div></dl><div class="vd-listening-window">${r.meeting?'Pickup on riff beat '+n(r.sourceSketch.offset+r.meeting.entry+1)+' · '+esc(M.noteName(r.meeting.leadMidi))+' returns on beat '+n(r.sourceSketch.offset+r.meeting.arrival+1):'Development: beats '+n(r.delta.start+1)+'–'+n(r.delta.end+1)+' · context starts at beat '+n(a.start+1)}</div><div class="vd-actions">${btn(r.connection?.position?'Hear lick alone':r.thumbGroove?'Hear the added strings alone':r.meeting?'Hear the reply alone':r.pace?'Hear answer alone':r.bridge?.pickup?'Hear pickup alone':'Hear development alone','hear-alone',attr+(a.alone.notes.length?'':' disabled'))}${a.ending?btn('Hear the last two notes','fret-ending',attr):''}${a.enclosure?btn('Hear the two notes resolve','hear-enclosure',attr):''}${r.thumbGroove?btn('Hear thumb and strings','thumb-part',attr):''}${a.meeting?btn('Hear the two voices meet','return-dyad',attr):''}${btn(r.connection?.position?'Hear the handoff':r.thumbGroove?'Hear with my riff':r.meeting?'Hear the exchange':r.pace?'Hear the handoff':r.bridge?.pickup?'Hear pickup into '+esc(V.chordName(r.bridge.destination)):'Hear with riff context','hear-context',attr)}${btn(r.pace?'Original motif, then answer':'Original, then developed passage','hear-compare',attr)}${btn('Hear full version','hear-full',attr)}${btn('Stop','stop')}</div>${r.connection?.position?btn(r===state.pinnedLick?'Unpin this lick':'Pin for comparison','pin-lick',attr+' aria-pressed="'+(r===state.pinnedLick)+'"'):''}${fretMarkup(r,i)}${thumbMarkup(r,i)}${paceMarkup(r,a,i)}${pulseMarkup(r,i)}${compareChoices(i)}<details><summary>Inspect the new notes and their musical role</summary><p class="vd-muted">${r.delta.added.length} changed or added attacks · ${r.delta.removed.length} previous attacks replaced or omitted · ${r.delta.harmony.length} changed harmonic windows. Counts describe note data, not quality. The context preview clips held notes into the useful passage.</p><div class="vd-note-list">${rows.map(e=>{const roles=M.melodyContext(e,r.progression||[],+settings.key),echo=r.dialogue?.method==='imitation'&&r.dialogue.events.find(v=>v.midi===e.midi&&Math.abs(v.beat-e.beat)<1e-7);return`<div><strong>${esc(M.noteName(e.midi))} · ${esc(M.degree(e.midi,+settings.key))}</strong><span>beat ${n(e.beat+1)} · ${n(e.duration)} beats · string ${6-e.string}, fret ${e.fret}</span>${echo?'<small>Echoes '+esc(M.noteName(echo.sourceMidi))+' from beat '+n(echo.sourceBeat+1)+'</small>':''}<small>${roles.segments.map(s=>esc(V.chordName(s.chord))+': '+esc(s.role)+(s.chordTone?' · chord tone':' · outside chord collection')).join('; ')||'No chosen chord sounds here'}</small></div>`;}).join('')||'<p>This branch removes sounding material. Hear it with the riff context.</p>'}</div><p class="vd-muted">The editable copy contains ${r.creation.notes.length} notes. Articulations stay on unchanged pitches and positions; pitch-specific effects incompatible with a changed note are reset.</p></details><div class="vd-actions">${W.GuitarLabWritingChild?btn('Keep in shared Vault','shared-save',attr):''}${btn(r.savedId?'Branch saved':'Save as a new riff','save',attr+(r.savedId?' disabled':''),true)}${btn(r.savedId?'Open saved branch':'Edit a copy on the timeline','open',attr)}${btn('Develop this branch further','continue',attr)}${btn(r.thumbGroove||r.connection?.position?'Compare pitches in Versions':'Compare in Versions','compare-versions',attr)}</div>${dialogueMarkup(r)}${placementMarkup(r,i)}</article>`;}).join('');wirePlacements();}
 state.redraw=render;
 root.addEventListener('change',e=>{if(e.target.dataset.vdPlaceReach!=null){stop();const i=+e.target.dataset.vdPlaceReach,r=state.results[i];if(r){r.placeReach=+e.target.value;r.fullPlan=null;r.fullSavedId=null;drawPlacement(e.target.closest('[data-placement-index]'),r,i);}return;}const key=e.target.dataset.vdSetting,check=e.target.dataset.vdCheck;if(!key&&!check)return;stop();if(key)settings[key]=e.target.value;else settings[check]=e.target.checked;if(isPace()&&['paceFigure','scope','line'].includes(key))settings.pacePivot='auto';if(key==='family'){settings.method='mix';settings.entry=settings.family==='counter'?.5:0;settings.chordIndex=settings.family==='bridge'?1:0;settings.approach='any';if(settings.family==='landing'&&settings.target==='free')settings.target=0;}if(!isOctave()&&!meetsReturn()&&settings.harmony==='none'&&['counter','texture','bridge','recolour'].includes(settings.family))settings.harmony=V.defaultHarmony(context.riff());state.results=[];state.pinnedLick=null;persist();render();},{signal:state.abort.signal});
 root.addEventListener('click',async e=>{const b=e.target.closest('[data-vd]');if(!b||b.disabled)return;const action=b.dataset.vd,r=state.results[+b.dataset.index];try{
  if(action==='close'){stop();context.close();return;}if(action==='stop'){stop();say('Playback stopped.');return;}
  if(action==='pin-lick'&&r?.connection?.position){
   stop();
   const pin=state.pinnedLick!==r;
   state.pinnedLick=pin?r:null;
   state.results=state.results.slice(0,state.freshCount);
   cards();
   const index=Math.max(0,state.results.indexOf(r));
   root.querySelector('[data-vd="pin-lick"][data-index="'+index+'"]')?.focus();
   say(pin?'Pinned “'+r.title+'”. Request more routes with these settings, then compare any take with your pinned lick.':'Lick unpinned.');
   return;
  }
  if(action==='shared-save'){stop();W.GuitarLabWritingChild.keep(r.creation);say('Kept a copy in the shared Vault.');return;}
  if(action==='generate'){
   stop();
   const s=getSource(),pickup=settings.family==='bridge'&&Object.hasOwn(M.bridgePickups,settings.space);
   const route=settings.harmony==='markers'?s.markerHarmony?.chords:s.progression;
   const search=[settings.harmony,V.signature({events:s.events,progression:route})];
   if(pickup)search.push(settings.method,settings.space,settings.chordIndex,settings.support,s.offset,s.creation.bpm,
    s.events.map(n=>[n.string,n.fret,!!n.vault?.x?.lr,!!n.vault?.x?.stac]));
   if(isFretLanding())search.push('fret',V.landingPosition(s,settings),settings.fretFeel,settings.fretTouch,settings.approach,settings.attacks,settings.gap,settings.key,settings.mode,settings.palette,s.offset,s.creation.bpm,s.events,s.creation.marks,s.creation.lab?.progression);
   if(isPace())search.push('pace',settings.paceFigure,settings.paceContrast,settings.pacePivot,settings.gap,s.offset,s.creation.bpm,
    s.events.map(n=>[n.string,n.fret,n.velocity,n.vault?.x]));
   if(meetsReturn())search.push('return',settings.returnAt,settings.pickupTiming,settings.register,settings.key,settings.mode,settings.palette,s.offset,s.creation.bpm,
    s.events.map(n=>[n.string,n.fret,n.velocity,n.vault?.x]));
   if(thumbGroove())search.push('thumb',settings.thumbPulse,settings.thumbCues,settings.thumbFeel,settings.thumbColour,settings.key,settings.mode,settings.palette,s.offset,s.length,s.creation.ts,s.creation.bpm,s.creation.notes);
   const key=JSON.stringify(search);
   if(thumbGroove()&&key===state.sourceKey&&state.results.length){
    say('These grooves are ready to compare or save. Change the timing or preferred chord tones for another take.');return;
   }
   if(meetsReturn()&&key===state.sourceKey&&state.results.length){
    say('These landings are ready to play or save. Change the returning note, pickup timing or register to try a different exchange.');return;
   }
   if(isPace()&&key===state.sourceKey&&state.results.length){
    say('These timings are ready to play or save. Choose another motif, contrast or turning note for a different comparison.');return;
   }
   if(key!==state.sourceKey){state.sourceKey=key;state.history=[];state.results=[];state.pinnedLick=null;}
   if(!pickup&&!isFretLanding())state.results=[];
   cards();
   const history=state.pinnedLick?[...state.history,{engine:state.pinnedLick.engineSignature,sound:state.pinnedLick.soundSignature}]:state.history;
   const batch=V.generate(s,{...settings,seed:++state.seed},thumbGroove()||isOctave()||isPace()||meetsReturn()?[]:history);
   if(!batch.ideas.length){
    if(isFretLanding()&&state.results.length){say('You have heard the routes found with these settings. Keep any of these takes or change the approach, rhythm or note count.');return;}
    if(pickup&&state.results.length){say('No further playable pickups surfaced with these settings. You can still play or save the current takes, or change the approach or chord-tone support.');return;}
    throw Error(batch.notice||'No fresh result fits these controls. Try another method or loosen a constraint.');
   }
   state.results=batch.ideas;
   if(isFretLanding()){
    state.freshCount=batch.ideas.length;
    if(state.pinnedLick)state.results=[...batch.ideas,state.pinnedLick];
    b.textContent='More routes to this fret';
   }
   state.history.push(...batch.ideas.map(r=>({sound:r.soundSignature,engine:r.engineSignature})));
   state.history=state.history.slice(-180);persist();cards();
   say(batch.notice||(isFretLanding()&&state.pinnedLick?'Your pinned lick is beside the new routes. Open Compare two ideas by ear to hear them together.':'Four new musical directions. Hear the development alone, with the riff around it, or in the full version. Keep several siblings before choosing.'));
   return;
  }
  if(action==='written-bass'||action==='written-context'){
   stop();const index=Number(root.querySelector('[data-vd-bass-index]')?.value||0),sample=V.writtenBass(getSource(),index,action==='written-context');
   if(await W.GuitarLabVault.playExt(sample.creation,{to:sample.length,onError:m=>say(m,true)}))say('Playing '+sample.bass+' under '+sample.name+(action==='written-context'?' with your selected phrase.':'.'));
   return;
  }
  if(action==='fret-reference'){
   stop();const a=V.landingReference(getSource(),settings),p=a.position;
   await W.GuitarLabVault.playExt(a.creation,{to:a.length,onStart:()=>say('Playing '+M.noteName(p.midi)+' on string '+(6-p.string)+', fret '+p.fret+'.'),onError:msg=>say(msg,true)});return;
  }
  if(action==='fret-ending'||action==='fret-touch'){
   stop();const a=V.auditions(r);
   let c=a.ending,length=a.endingLength,msg='Playing the approach and landing.';
   if(action==='fret-touch'){
    const picked=copy(a.alone),offset=a.aloneLength+.35*r.creation.bpm/60;
    for(const n of picked.notes)delete n.x.leg;
    picked.notes.push(...a.alone.notes.map(n=>({...copy(n),id:'linked-'+n.id,t:n.t+offset})));
    c=picked;length=offset+a.aloneLength;msg='Playing the same lick picked, then with hammer-ons and pull-offs.';
   }
   await W.GuitarLabVault.playExt(c,{to:length,onStart:()=>say(msg),onError:m=>say(m,true)});return;
  }
  if(action==='source'){stop();const s=getSource(),c=V.fromResult(s,{events:s.events,nativePositions:isFretLanding(),progression:s.progression,title:'Source',slapNotes:thumbGroove()?V.writtenSlaps(s):null},{key:+settings.key,mode:settings.mode});await W.GuitarLabVault.playExt(c,{to:s.length});return;}
  if(action==='workbench'){stop();W.GuitarLabRiff.importVault(context.riff(),settings.scope==='selection'?context.selection():null,{line:settings.line,convert:settings.convert,key:+settings.key,mode:settings.mode,harmony:settings.harmony,palette:settings.palette,chordCount:settings.chordCount,intent:settings.intent});return;}
  if(action.startsWith('place-')){
   stop();const plan=fullPlan(r),a=P.auditions(plan);
   if(action==='place-shared'){W.GuitarLabWritingChild.keep(plan.creation);say('Kept the complete riff in the shared Vault.');return;}
   if(action==='place-hear'||action==='place-compare'){
    let c=a.full,length=a.fullLength;
    if(action==='place-compare'){c=copy(a.original);const offset=a.length+1;c.notes=[...c.notes.map((v,i)=>({...v,id:'pa'+i})),...a.developed.notes.map((v,i)=>({...v,id:'pb'+i,t:v.t+offset}))];length=2*a.length+1;}
    const played=await W.GuitarLabVault.playExt(c,{to:length,onError:message=>say(message,true)});if(played)say(action==='place-compare'?'Original join, then developed join, with all the kept parts.':'Playing the complete riff copy with this development.');return;
   }
   if(action==='place-save'||action==='place-open'){
    if(!r.fullSavedId)r.fullSavedId=W.GuitarLabVault.importCreation(plan.creation);
    if(!r.fullSavedId)throw Error('The complete riff could not be saved. Export a backup or free browser storage, then try again.');
    cards();say('Saved the complete riff as a new creation. Your source, other branches and sketches are unchanged.');if(action==='place-open')W.GuitarLabVault.open(r.fullSavedId);return;
   }
  }
  if(action==='compare-versions'){stop();W.GuitarLabRiff.keepVaultBranch(r.sourceSketch,r,{key:+settings.key,mode:settings.mode});return;}
  if(action==='thumb-part'||action==='thumb-cue'||action==='thumb-cue-context'){
   stop();
   const index=action==='thumb-part'?null:Number(b.closest('details').querySelector('[data-vd-thumb-index]').value);
   const a=V.thumbAudition(r,index),mode=action==='thumb-cue-context'?'context':'groove';
   if(await W.GuitarLabVault.playExt(a[mode],{to:a[mode+'Length'],onError:msg=>say(msg,true)}))
    say(index===null?'Playing thumb and strings.':'Playing '+thumbCount(r.sourceSketch,r.thumbGroove.groups[index].beat).toLowerCase()+'.');
   return;
  }
  if(action==='pulse-alone'||action==='pulse-context'){
   stop();
   const hit=Number(b.closest('details').querySelector('[data-vd-hit]').value);
   const clip=V.pulseAudition(r,hit),mode=action==='pulse-alone'?'alone':'context';
   if(await W.GuitarLabVault.playExt(clip[mode],{to:clip[mode+'Length'],onError:message=>say(message,true)}))
    say('Playing hit '+(hit+1)+(mode==='alone'?' alone.':' with the melody.'));
   return;
  }
  if(action==='pair'){
   stop();
   const panel=b.closest('details'),peer=Number(panel.querySelector('[data-vd-peer]').value);
   const mode=panel.querySelector('[data-vd-listen]').value,status=panel.querySelector('[data-vd-pair-status]');
   const pair=[+b.dataset.index,peer].map(index=>({index,audio:V.auditions(state.results[index])}));
   if(pair.some(({audio})=>!audio[mode].notes.length)){status.textContent='One development is silent. Choose Each with riff context.';return;}
   const play=async position=>{
    const {index,audio}=pair[position];
    await W.GuitarLabVault.playExt(audio[mode],{
     to:audio[mode+'Length'],
     onStart:()=>{status.textContent='Playing '+ideaLabel(index).toLowerCase()+(position?' · second of two':' · first of two');},
     onError:message=>{status.textContent=message;},
     onEnd:completed=>{
      if(!completed){status.textContent='Comparison stopped.';return;}
      if(position===0&&panel.isConnected&&state.results[+b.dataset.index]===r){void play(1);return;}
      status.textContent='Comparison finished.';
     }
    });
   };
   await play(0);return;
  }
  if(action==='pace-landing'||action==='pace-compare-landings'){
   stop();
   const compare=action==='pace-compare-landings',a=V.auditions(r),clip=compare?a.landingComparison:a.landing;
   if(!clip)throw Error('Choose a landing with a playable bass reference.');
   const status=compare?'Playing the original landing, then the answer.':'Playing the held landing over '+clip.chord+'.';
   await W.GuitarLabVault.playExt(clip.creation,{to:clip.length,onStart:()=>say(status),onError:msg=>say(msg,true)});return;
  }
  if(action==='return-dyad'){
   stop();const a=V.auditions(r);
   await W.GuitarLabVault.playExt(a.meeting,{to:a.meetingLength,onStart:()=>say('Playing '+r.meeting.interval+' '+r.meeting.register+' '+M.noteName(r.meeting.leadMidi)+'.'),onError:msg=>say(msg,true)});return;
  }
  if(action==='hear-enclosure'){
   stop();const clip=V.auditions(r).enclosure;
   if(!clip)throw Error('Generate a two-sided fill for this preview.');
   const names=clip.creation.notes.map(n=>M.noteName(clip.creation.tuning[n.s]+clip.creation.capo+n.f)).join(' → ');
   await W.GuitarLabVault.playExt(clip.creation,{to:clip.length,
    onStart:()=>say('Playing '+names+'.'),onEnd:finished=>{if(finished)say('Resolution preview finished.');},
    onError:message=>say(message,true)});return;
  }
  if(action.startsWith('hear-')){stop();const a=V.auditions(r);let c=action==='hear-alone'?a.alone:action==='hear-context'?a.context:a.full,length=action==='hear-alone'?a.aloneLength:action==='hear-context'?a.contextLength:null;if(action==='hear-compare'){c=copy(a.original);const second=r.pace?a.alone:a.context,offset=a.originalLength+1;c.notes=[...c.notes.map((n,i)=>({...n,id:'a'+i,x:{...n.x,lr:false}})),...second.notes.map((n,i)=>({...n,id:'b'+i,t:n.t+offset,x:{...n.x,lr:false}}))];length=offset+(r.pace?a.aloneLength:a.contextLength);}if(!c.notes.length)throw Error('This change creates silence. Hear it with the riff context.');await W.GuitarLabVault.playExt(c,{...(length?{to:length}:{}),onError:message=>say(message,true)});return;}
  if(['save','open','continue'].includes(action)){stop();if(!r.savedId)r.savedId=W.GuitarLabVault.importCreation(r.creation);if(!r.savedId)throw Error('Could not save this branch.');cards();say('Saved “'+r.creation.name+'” beside the source. The original riff is unchanged.');if(action!=='save'){W.GuitarLabVault.open(r.savedId);if(action==='continue')D.getElementById('rvTurn')?.click();}return;}
 }catch(err){say(err.message,true);}},{signal:state.abort.signal});render();return{stop,draw:()=>{state.results=[];state.pinnedLick=null;render();}};}
 W.GuitarLabVaultDevelop={panel,stop,sourceChanged};
})();
