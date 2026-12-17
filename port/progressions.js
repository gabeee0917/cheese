
(()=>{'use strict';
const P=window.GuitarLabProgressions,C=window.GuitarLabCore,$=id=>document.getElementById(id),host=$('hpGenerator');if(!P||!host)return;
const settingsIds={family:'hpFamily',length:'hpLength',color:'hpColor',mode:'hpMode',cadence:'hpCadence',notation:'hpNotation',key:'hpKey',bpm:'hpBpm'},storeKey='guitarlab-home-progressions-v1',clone=x=>JSON.parse(JSON.stringify(x));
let riffPlaying=false,riffUI=null,current=null,saved=[],history=[],removed=null,sources=[],timers=[],session=0,picking=false,pkUI=null;
const valid=p=>p&&Array.isArray(p.atoms)&&p.atoms.length>=2&&p.atoms.length<=16&&p.atoms.every(c=>c&&Number.isInteger(c.r)&&c.r>=0&&c.r<12&&Object.hasOwn(P.qualities,c.q)&&(c.bass==null||Number.isInteger(c.bass)&&c.bass>=0&&c.bass<12));
function read(){const v=Object.fromEntries(Object.entries(settingsIds).map(([k,id])=>[k,$(id).value]));return{...v,inversions:$('hpInversions').checked,names:$('hpNames').checked,loop:$('hpLoop').checked}}
function apply(v={}){for(const [k,id]of Object.entries(settingsIds)){const e=$(id);if(v[k]==null)continue;if(e.tagName==='SELECT'&&![...e.options].some(o=>o.value===String(v[k])))continue;e.value=String(v[k])}for(const [key,id]of [['inversions','hpInversions'],['names','hpNames'],['loop','hpLoop']])if(v[key]!=null)$(id).checked=!!v[key]}
function persist(){try{localStorage.setItem(storeKey,JSON.stringify({settings:read(),current,saved}));return true}catch(e){$('hpStatus').textContent='Kept for this visit. Export saved progressions to keep a copy.';return false}}
for(const [id,[name]]of Object.entries(P.families))$('hpFamily').append(new Option(name,id));
const keyNames=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];keyNames.forEach((name,i)=>$('hpKey').append(new Option(name,String(i))));
function pitchName(degree,key){const letters='CDEFGAB',naturals={C:0,D:2,E:4,F:5,G:7,A:9,B:11},root=keyNames[key][0],d=+P.degrees[degree].match(/[1-7]/)[0],letter=letters[(letters.indexOf(root)+d-1)%7],delta=(key+degree-naturals[letter]+12)%12;return letter+(delta===1?'♯':delta===2?'♯♯':delta===11?'♭':delta===10?'♭♭':'')}
function chordName(c){const key=+$('hpKey').value||0;return pitchName(c.r,key)+P.qualities[c.q][0]+(c.bass!=null&&c.bass!==c.r?'/'+pitchName(c.bass,key):'')}
const G=window.GuitarLabGrips,T6=[40,45,50,55,59,64];
/* Guitar grips for the progression, each one chosen to move as little as possible from the last. */
const cleanFrets=f=>Array.isArray(f)&&f.length===6&&f.every(x=>x===null||(Number.isInteger(x)&&x>=0&&x<=24))&&f.some(x=>x!==null)?f.slice():null;
/* a shape chosen in one listening key, moved to another (the nearer way, frets 0–20) */
function moveShape(f,d){d=((d%12)+12)%12;if(!d)return f.slice();const opts=[d,d-12].map(sh=>f.map(x=>x==null?null:x+sh)).filter(g=>g.every(x=>x==null||(x>=0&&x<=20)));return opts.length?opts.sort((a,b)=>Math.abs(a.find(x=>x!=null)-f.find(x=>x!=null))-Math.abs(b.find(x=>x!=null)-f.find(x=>x!=null)))[0]:f.map(x=>x==null?null:x+d)}
function shapeOf(c,key){const f=cleanFrets(c&&c.frets);return f?moveShape(f,key-(Number.isInteger(c.fk)?c.fk:key)):null}
function gripsFor(p=current,all=false){if(!p)return null;const want=(all||$('hpGrips')?.checked)&&!!G,key=+$('hpKey').value||0;let prev=null,any=false;const out=p.atoms.map(c=>{let f=shapeOf(c,key);if(f)any=true;else if(want){const r=(key+c.r)%12,bass=c.bass!=null?(key+c.bass)%12:null;f=G.grip({r,q:c.q,bass,prev})}if(f)prev=f;return f});return any||want?out:null}
/* Alternatives for one chord: other colours of the same chord, relatives, substitutes and approach chords into the next one. */
function alternatives(i){const c=current.atoms[i],next=current.atoms[i+1]||current.atoms[0],iv=P.qualities[c.q][1].map(x=>x%12),dom=iv.includes(4)&&iv.includes(10),min=iv.includes(3)&&!iv.includes(4),dim=iv.includes(3)&&iv.includes(6),out=[],add=(r,q,why)=>{r=(r%12+12)%12;if(P.qualities[q]&&!(r===c.r&&q===c.q)&&!out.some(o=>o.r===r&&o.q===q))out.push({r,q,why,bass:null})};
 const colours=dim?['dim','dim7','m7b5']:dom?['7','9','13','7sus4','7b9','7#9','7#11','alt']:min?['min','m7','m9','m6','m11','madd9']:['maj','maj7','6','add9','maj9','6/9','maj7#11','sus2'];colours.forEach(q=>add(c.r,q,'another colour of the same chord'));
 if(dom){add(c.r+6,'7','tritone substitute');add(c.r+6,'9','tritone substitute')}
 if(!min&&!dom&&!dim){add(c.r+9,'m7','relative minor');add(c.r+4,'m7','shares two notes (mediant)');add(c.r,'m7','borrowed from the parallel minor')}
 if(min){add(c.r+3,'maj7','relative major');add(c.r+8,'maj7','shares two notes (submediant)');add(c.r,'maj7','borrowed from the parallel major')}
 if(next){add(next.r+7,'7','dominant of the next chord');add(next.r+1,'7','tritone approach to the next chord');add(next.r-1,'dim7','diminished approach to the next chord');add(next.r+2,'m7','2 of the next chord')}
 return out}
const swapAt={};
function swap(i){if(!current)return;stop();shapeEd=null;const alts=alternatives(i);if(!alts.length)return;const k=(swapAt[i]=((swapAt[i]??-1)+1)%alts.length),a=alts[k];history.push(clone(current));history=history.slice(-20);
 current.atoms[i]={r:a.r,q:a.q,bass:null,reason:'Swapped in: '+a.why};render();persist();play(i);$('hpStatus').textContent='Chord '+(i+1)+' is now '+P.label(current.atoms[i],$('hpNotation').value)+' ('+a.why+'). Tap ↻ Swap again for another option, or ← Previous to go back.'}
function degreeLine(p=current){return p?p.atoms.map(c=>P.label(c,$('hpNotation').value)).join(' → '):''}
function render(){
 const box=$('hpResult');box.replaceChildren();riffSync();if(!current)return;const grips=gripsFor();box.classList.toggle('hasGrips',!!grips&&grips.some(Boolean));
 current.atoms.forEach((c,i)=>{const b=document.createElement('button');b.type='button';b.className='hpChord';b.dataset.index=i;const mean=meaningOf(current,i);b.setAttribute('aria-label',mean.long+' Hear this chord.');b.title=mean.long;const degree=document.createElement('strong');degree.textContent=P.label(c,$('hpNotation').value);const name=document.createElement('span');name.className='hpChordName';name.hidden=!$('hpNames').checked;name.textContent=chordName(c);const reason=document.createElement('small');reason.textContent=mean.short;b.append(degree,name,reason);if(grips&&grips[i]&&window.glChordBox){const g=document.createElement('span');g.className='hpGrip'+(cleanFrets(c.frets)?' isYours':'');g.append(window.glChordBox(grips[i]));const t=document.createElement('small');t.className='hpGripFrets';t.textContent=grips[i].map(f=>f==null?'x':f).join(' ');g.append(t);if(cleanFrets(c.frets)){const y=document.createElement('em');y.className='hpYours';y.textContent='your shape';g.append(y)}b.append(g)}b.addEventListener('click',()=>play(i));const wrap=document.createElement('div');wrap.className='hpChordWrap';const sw=document.createElement('button');sw.type='button';sw.className='hpSwap'+(swapEd&&swapEd.i===i?' on':'');sw.textContent='↻ Swap';sw.title='See the chords that could go here, and what each one does';sw.setAttribute('aria-label','Choose another chord for chord '+(i+1));sw.setAttribute('aria-expanded',String(!!(swapEd&&swapEd.i===i)));sw.addEventListener('click',()=>openSwap(i));wrap.append(b,shapeRow(i,sw));box.append(wrap);if(i<current.atoms.length-1){const arrow=document.createElement('span');arrow.className='hpArrow';arrow.textContent='→';arrow.setAttribute('aria-hidden','true');box.append(arrow)}});
 if(current.atoms.length<16){const add=document.createElement('button');add.type='button';add.className='hpAddChord';add.id='hpAddChord';add.textContent='+ Add a chord';add.title='Add a chord at the end; its Swap choices open so you can pick which';add.addEventListener('click',addChord);box.append(add)}
 const family=P.families[current.family],ending={resolve:'Returns to 1.',open:'An open ending.',loop:'The final chord points back to the start.',free:'No ending constraint.'}[current.cadence]||'';
 const st=storyOf(current),fl=FEELS.find(x=>x.id===current.feel&&x.id!=='any');$('hpStory').textContent=(fl?fl.name+' · ':'')+(family?family[0]+': '+family[1]:'Your saved progression.')+' How it moves: '+st.arc+'. '+st.ending+' In '+MODE_WORD(current.mode)+'.';$('hpPrevious').disabled=!history.length;
 renderShapeEd();renderSwapEd();if(pkUI&&document.getElementById('hpPick')?.open)pkUI.refresh();
 /* 18 Dec 2026: Licks over the changes (licks/prog-licks.js) */try{window.GuitarLabProgLicks&&window.GuitarLabProgLicks.refresh()}catch(e){}
}
function generate(){stop();shapeEd=null;swapEd=null;if(current)history.push(clone(current));history=history.slice(-20);current=P.generate({...read(),seed:Math.floor(Math.random()*4294967295)});if(feel)current.feel=feel.id;render();persist();$('hpStatus').textContent='New progression · '+current.atoms.length+' chords. Tap a degree to hear that chord.'}
function load(p){if(!valid(p))return;stop();if(current)history.push(clone(current));history=history.slice(-20);current=clone(p);current.fixed=true;if(Number.isInteger(p.key)&&p.atoms.some(c=>cleanFrets(c.frets)))$('hpKey').value=String(p.key);apply({family:p.family,mode:p.mode,color:p.color,cadence:p.cadence,inversions:p.inversions,length:String(p.atoms.length)});render();persist();$('hpStatus').textContent='Loaded the exact saved progression.'}
function renderSaved(){const box=$('hpSaved');box.replaceChildren();$('hpSavedCount').textContent=saved.length+' saved';if(!saved.length){const p=document.createElement('p');p.className='micro';p.textContent='Save the progressions you want to come back to.';box.append(p)}
 saved.forEach((p,i)=>{const row=document.createElement('div');row.className='hpSavedRow';const text=document.createElement('span');text.textContent=degreeLine(p);const mine=p.atoms.filter(c=>cleanFrets(c.frets)).length;if(mine){const y=document.createElement('em');y.className='hpYours';y.textContent=mine===p.atoms.length?'your shapes':'your shapes for '+mine+' of '+p.atoms.length;text.append(' ',y)}const actions=document.createElement('div');actions.className='buttonRow';for(const [name,action]of [['Load',()=>load(p)],['Hear',()=>{load(p);play()}],['Remove',()=>{removed={entry:clone(p),index:i};saved.splice(i,1);persist();renderSaved();$('hpUndoRemove').hidden=false;$('hpStatus').textContent='Progression removed. Undo is available below.'}]]){const b=document.createElement('button');b.type='button';b.className='btn small';b.textContent=name;b.addEventListener('click',action);actions.append(b)}row.append(text,actions);box.append(row)})}
function stop(){session++;try{window.GuitarLabProgLicks&&window.GuitarLabProgLicks.stopPreview()}catch(e){}if(riffUI&&riffUI.stopPanel)riffUI.stopPanel();if(riffPlaying){riffPlaying=false;try{window.GuitarLabVault&&window.GuitarLabVault.stopExt()}catch(e){}riffSync()}if(picking){picking=false;try{window.GuitarLabPicking&&window.GuitarLabPicking.stop()}catch(e){}}for(const source of sources)try{source.stop()}catch(e){}sources=[];for(const timer of timers)clearTimeout(timer);timers=[];host.querySelectorAll('.hpChord.isPlaying').forEach(b=>b.classList.remove('isPlaying'));$('hpPlay').textContent='▶ Hear progression'}
async function play(single=null,again=false){
 if(!current)return;if(single==null&&window.GuitarLabPicking&&window.GuitarLabPicking.active())return playPicked();stop();const token=session;if(!C){$('hpStatus').textContent='Audio is unavailable in this browser.';return}
 const sequence=single==null?current.atoms:[current.atoms[single]],key=+$('hpKey').value||0,bpm=Math.max(40,Math.min(180,+$('hpBpm').value||84));$('hpBpm').value=bpm;$('hpStatus').textContent='Preparing the guitar…';
 try{await C.prepareAudio();if(token!==session)return;const ctx=C.getAudioCtx(),start=ctx.currentTime+.08,bar=4*60/bpm;let previous=[];
  const grips=gripsFor();
  if(single==null&&window.GuitarLabProgLicks)try{sources.push(...window.GuitarLabProgLicks.schedule({ctx,start,bar,key,again,loop:$('hpLoop').checked}))}catch(e){}
  sequence.forEach((c,i)=>{const at=start+i*bar,g=grips?grips[single==null?i:single]:null,notes=g?g.map((f,s)=>f==null?null:T6[s]+f).filter(m=>m!=null):P.voice(c,key,previous);previous=notes.slice(1);notes.forEach((m,j)=>{const source=C.pluck(m,at+j*.018,Math.max(.3,bar*.9),j===0?.2:.2/Math.sqrt(notes.length-1));if(source)sources.push(source)});timers.push(setTimeout(()=>{if(token!==session)return;host.querySelectorAll('.hpChord').forEach(b=>b.classList.toggle('isPlaying',+b.dataset.index===(single??i)))},Math.max(0,(at-ctx.currentTime)*1000)))});
  $('hpPlay').textContent='Playing…';$('hpStatus').textContent=single!=null?meaningOf(current,single).long:'Playing in '+keyNames[key]+' · '+bpm+' BPM.';
  timers.push(setTimeout(()=>{if(token!==session)return;if(single==null&&$('hpLoop').checked){play(null,true);return}stop();if(single==null)$('hpStatus').textContent='Finished. Keep the movement you like and make it your own.'},Math.max(0,(start+sequence.length*bar-ctx.currentTime)*1000)));
 }catch(e){stop();$('hpStatus').textContent='Audio could not start. Try Hear progression again.'}
}
$('hpGenerate').addEventListener('click',generate);$('hpPrevious').addEventListener('click',()=>{if(!history.length)return;stop();current=history.pop();render();persist();$('hpStatus').textContent='Previous progression restored.'});$('hpPlay').addEventListener('click',()=>play());$('hpStop').addEventListener('click',()=>{stop();$('hpStatus').textContent='Stopped.'});
$('hpCopy').addEventListener('click',async()=>{const text=degreeLine();if(!text)return;try{await navigator.clipboard.writeText(text);$('hpStatus').textContent='Copied: '+text}catch(e){const el=document.createElement('textarea');el.value=text;el.setAttribute('aria-label','Progression degrees to copy');host.append(el);el.select();const copied=document.execCommand('copy');if(copied)el.remove();$('hpStatus').textContent=copied?'Copied: '+text:'Select and copy the degrees from the text box.'}});
$('hpSave').addEventListener('click',()=>{if(!current)return;const signature=p=>JSON.stringify(p.atoms.map(c=>[c.r,c.q,c.bass??null])),shapes=p=>JSON.stringify([p.atoms.map(c=>cleanFrets(c.frets)?[c.frets,c.fk]:null),p.licks||[]]),entry=clone(current),mine=current.atoms.filter(c=>cleanFrets(c.frets)).length;entry.key=+$('hpKey').value||0;
 const at=saved.findIndex(p=>signature(p)===signature(current));if(at>=0){if(shapes(saved[at])===shapes(current)){$('hpStatus').textContent='This progression is already saved'+(mine?' with these shapes.':'.');return}saved[at]=entry;const ok=persist();renderSaved();if(ok)$('hpStatus').textContent='Updated your saved progression with '+(mine?'your '+mine+' shape'+(mine>1?'s':''):'automatic shapes')+((entry.licks||[]).length?' and '+entry.licks.length+' lick'+(entry.licks.length>1?'s':''):'')+'.';return}
 saved.unshift(entry);saved=saved.slice(0,100);const ok=persist();renderSaved();if(ok)$('hpStatus').textContent=mine?'Saved this progression with your '+mine+' shape'+(mine>1?'s':'')+'.':'Saved this exact progression.'});
$('hpUndoRemove').addEventListener('click',()=>{if(!removed)return;saved.splice(removed.index,0,removed.entry);removed=null;$('hpUndoRemove').hidden=true;persist();renderSaved();$('hpStatus').textContent='Progression restored.'});
$('hpExport').addEventListener('click',()=>{const text=JSON.stringify({app:'Guitar Lab progressions',version:1,current,saved,settings:read()},null,2);if(typeof window.glSave==='function')window.glSave(text,'guitar-lab-progressions.json','application/json');else{const url=URL.createObjectURL(new Blob([text],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='guitar-lab-progressions.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}$('hpStatus').textContent='Exported your progressions.'});
for(const id of Object.values(settingsIds).concat(['hpInversions','hpNames','hpLoop']))$(id).addEventListener('change',()=>{stop();if(['hpNotation','hpNames','hpKey'].includes(id)){render();renderSaved()}
 else if(['hpMode','hpFamily','hpColor','hpLength','hpCadence'].includes(id)){const el=$(id),what=el.tagName==='SELECT'&&el.selectedOptions[0]?el.selectedOptions[0].textContent.trim():'';
  /* 27 Nov: a new mode, style, colour, length or ending makes a fresh progression at once (← Previous brings the last one back); your own, riff-built or saved chords are left alone */
  if(current&&current.fixed)$('hpStatus').textContent=`${what||'That setting'} is set for the next ↻ Generate progression. Your chords above stay as they are.`;
  else{generate();$('hpStatus').textContent=`${what?what+': ':''}a fresh progression. ← Previous brings back the last one.`}}
 else if(!['hpLoop','hpBpm'].includes(id))$('hpStatus').textContent='Settings ready. Generate a progression to apply them.';persist()});
document.querySelectorAll('#lab nav button[data-tab]').forEach(b=>b.addEventListener('click',()=>{if(b.dataset.tab!=='progGen')stop()}));window.addEventListener('pagehide',stop);
const HP_DEFAULT=read(),HP_GRIPS=$('hpGrips')?$('hpGrips').checked:false;
try{const data=JSON.parse(localStorage.getItem(storeKey)||'null');if(data){saved=Array.isArray(data.saved)?data.saved.filter(valid).slice(0,100):[];if(valid(data.current))current=data.current;apply(data.settings)}}catch(e){}
/* Hand the progression to other pages: a connected melody in Fills, or a full band in Backing tracks. */
window.GuitarLabHome={licks:()=>current?(Array.isArray(current.licks)?current.licks:(current.licks=[])):null,keepLicks:l=>{if(!current)return false;current.licks=l;return persist()},isPicking:()=>!!(window.GuitarLabPicking&&window.GuitarLabPicking.active()),get:()=>{if(!current)return null;const key=+$('hpKey').value||0;return{atoms:current.atoms.map(c=>{const a=clone(c),f=shapeOf(c,key);delete a.fk;if(f)a.frets=f;else delete a.frets;a.label=chordName(c);return a}),key,mode:current.mode}}};
(function extras(){const row=$('hpSave').parentElement,names=$('hpNames').closest('label');
 if(names){const l=document.createElement('label');l.className=names.className;l.innerHTML='<input type="checkbox" id="hpGrips"> Show guitar grips (voice-led)';names.after(l);try{$('hpGrips').checked=localStorage.getItem('guitarlab-home-grips')==='1'}catch(e){}
  $('hpGrips').addEventListener('change',()=>{try{localStorage.setItem('guitarlab-home-grips',$('hpGrips').checked?'1':'0')}catch(e){}render()})}
 const mk=(id,text,title,fn)=>{const b=document.createElement('button');b.type='button';b.className='btn';b.id=id;b.textContent=text;b.title=title;b.addEventListener('click',fn);row.append(b);return b};
 mk('hpMelody','✎ Write a melody over it →','Open the Melody harmonizer with these chords under the tab: the chord under the cursor lights up on the neck, and Melody ideas suggests lines built on the chords',()=>{if(!current)return;stop();if(!window.GuitarLabSongflow||!window.GuitarLabSongflow.fromGenerator())$('hpStatus').textContent='The Melody harmonizer isn’t ready yet.'});
 mk('hpConnect','Connect it with a melody →','Open Fills & connections and write one continuous melody through these chords',()=>{if(!current)return;stop();window.GuitarLabFillChain?.open('home')});
 mk('hpBand','Play it with the band →','Load these chords into the Backing band in this key',()=>{const B=window.GuitarLabBacking;if(!current||!B)return;stop();const key=+$('hpKey').value||0,minorish=['minor','dorian','phrygian','harmonicMinor','melodicMinor','locrian'].includes(current.mode);
  B.S.key=key;B.S.mode=minorish?(current.mode==='dorian'?'dorian':'minor'):(current.mode==='mixolydian'?'mixolydian':'major');B.S.prog=current.atoms.map(c=>({deg:P.degrees[c.r]==='♭5'?'♯4':P.degrees[c.r],q:G?G.appQuality(c.q):'auto',bars:1}));B.S.sel=0;
  try{B.renderAll()}catch(e){}document.querySelector('#lab nav button[data-tab="backing"]')?.click();$('hpStatus').textContent='Loaded into the Backing band.'})})();

/* ---------- Fingerpicking & arpeggios (22 Nov): the progression as one flowing guitar part ---------- */
const PK=window.GuitarLabPicking;
function pkChords(){const key=+$('hpKey').value||0;return current?current.atoms.map(c=>({r:(key+c.r)%12,pcs:chordPcs(c,key),bass:c.bass!=null?(key+c.bass)%12:null,label:chordName(c),frets:shapeOf(c,key)||null})):[]}
function pkInput(pattern){if(!current)return null;const key=+$('hpKey').value||0,loop=$('hpLoop').checked;return {chords:pkChords(),key,mode:current.mode,keyName:keyNames[key],bpm:Math.max(40,Math.min(180,+$('hpBpm').value||84)),pattern,loop,passes:loop&&current.atoms.length<=4?2:1}}
function pkMark(id){if(pkUI)pkUI.mark(id)}
async function playPicked(o={}){if(!current||!PK)return;stop();const token=session,inp=pkInput(o.pattern);if(!inp)return;if(o.preview){inp.loop=false;inp.passes=1}
 const res=PK.perform(inp);if(!res){$('hpStatus').textContent='Make a progression first.';return}const p=PK.pattern(res.pattern),key=inp.key;$('hpStatus').textContent='Preparing the guitar…';pkMark(o.preview?res.pattern:null);
 picking=true;const ok=await PK.play(res,{name:degreeLine(),onPos:q=>{if(token!==session)return;const t=res.loop?q%res.loopLen:q,oc=res.occ.find(x=>t>=x.t0-1e-6&&t<x.t1-1e-6),i=oc?oc.i:-1;host.querySelectorAll('.hpChord').forEach(b=>b.classList.toggle('isPlaying',+b.dataset.index===i))},
  onEnd:()=>{if(token!==session)return;picking=false;host.querySelectorAll('.hpChord.isPlaying').forEach(b=>b.classList.remove('isPlaying'));$('hpPlay').textContent='▶ Hear progression';pkMark(null);$('hpStatus').textContent='Finished. Open the tab below to play it yourself.'},onError:m=>{if(token===session)$('hpStatus').textContent=m}});
 if(token!==session)return;if(!ok){picking=false;pkMark(null);return}$('hpPlay').textContent='Playing…';
 $('hpStatus').textContent=`${o.preview?'Hearing':'Playing'} ${p.name} in ${keyNames[key]} · ${inp.bpm} BPM${res.loop?' · looping':''}. ${p.why}`}
function pkFitTempo(id){const p=PK&&PK.pattern(id);if(!p)return '';const b=+$('hpBpm').value||84;if(b>=p.tempo[0]&&b<=p.tempo[1])return '';const nb=b<p.tempo[0]?p.tempo[0]:p.tempo[1];$('hpBpm').value=nb;persist();return ` Tempo set to ${nb} BPM: it sits at ${p.tempo[0]}–${p.tempo[1]}.`}
function pkSummary(){const n=$('hpPickNow'),p=PK&&PK.pattern(PK.get().pattern);if(n){n.textContent=p?p.name:'Strummed chords';n.classList.toggle('pkNowName',!!p)}}
function pkToFill(i,j){const H=window.GuitarLabFillChain;if(!current||!H||!H.pair)return;stop();const key=+$('hpKey').value||0,res=PK.perform(pkInput()),mk=k=>{const a=current.atoms[k],r=(key+a.r)%12,v=res&&res.voicings[k];return {r,q:G?G.appQuality(a.q):'maj',frets:(shapeOf(a,key)||(v&&v.base)||G.grip({r,q:a.q,bass:a.bass!=null?(key+a.bass)%12:null})).slice(),custom:true,label:chordName(a)}};H.pair(mk(i),mk(j))}
(function pkInit(){if(!PK)return;const lis=document.querySelector('#hpGenerator .hpListen');if(!lis)return;
 const l=document.createElement('label');l.className='pkPlayAs';l.append('Play it as ',PK.select({id:'hpPickSel',onChange:id=>{stop();const t=pkFitTempo(id);pkSummary();$('hpStatus').textContent=(id==='strum'?'Back to strummed chords.':`Your chords now play as ${PK.pattern(id).name}. Press ▶ Hear progression, or open Fingerpicking & arpeggios below to see how each change connects.`)+t;if(pkUI)pkUI.render()}}));lis.append(l);
 const d=document.createElement('details');d.className='mfDetail pkDetail';d.id='hpPick';d.innerHTML='<summary><span>Fingerpicking & arpeggios <small>Play your chords as one flowing guitar part, see how every change connects, and read the tab.</small></span><span class="pkNowWrap"><span id="hpPickNow">Strummed chords</span></span></summary><div class="mfDetailBody" id="hpPickBody"></div>';lis.after(d);
 const mount=()=>{if(pkUI){pkUI.render();return}pkUI=PK.panel({input:()=>pkInput(),play:()=>playPicked(),stop:()=>{stop();$('hpStatus').textContent='Stopped.'},preview:(id)=>playPicked({pattern:id,preview:true}),
   onUse:id=>{stop();const t=pkFitTempo(id);pkSummary();$('hpStatus').textContent=(id==='strum'?'Back to strummed chords.':`Your chords now play as ${PK.pattern(id).name}.`)+t},onChange:()=>{if(picking)playPicked()},status:m=>{$('hpStatus').textContent=m},title:()=>current?current.atoms.map(c=>chordName(c)).join(' '):'',
   extra:[['✎ Write a melody over it →',()=>$('hpMelody').click(),'Open the Melody harmonizer with these chords; the same picking plays under your line'],['Connect it with a melody →',()=>$('hpConnect').click(),'Open Fills & connections: one melody through these chords, with this picking under it']],toFill:pkToFill});$('hpPickBody').append(pkUI.el)};
 d.addEventListener('toggle',()=>{if(d.open)mount()});pkSummary();
 document.addEventListener('gl:picking',()=>{pkSummary()})})();

/* ---------- Your own shapes (21 Nov): pick a shape for any chord, or set it string by string; saved with the progression ---------- */
const STR_NAMES=['E','A','D','G','B','e'];let shapeEd=null;
function chordPcs(c,key){const r=(key+c.r)%12;return G?G.intervals(c.q).map(x=>(r+x)%12):[r,(r+4)%12,(r+7)%12]}
function noteOf(pc,key){const d=((pc-key)%12+12)%12,num=[1,2,2,3,3,4,4,5,6,6,7,7][d],L='CDEFGAB',NAT={C:0,D:2,E:4,F:5,G:7,A:9,B:11},letter=L[(L.indexOf(keyNames[key][0])+num-1)%7],delta=((pc-NAT[letter])%12+12)%12;return letter+(delta===1?'♯':delta===11?'♭':delta===2?'♯♯':delta===10?'♭♭':'')}
function positions(r,pcs,bass){const out=[],T=T6,has=i=>pcs.includes((r+i)%12),third=has(4)?(r+4)%12:has(3)?(r+3)%12:null,seventh=has(11)?(r+11)%12:has(10)?(r+10)%12:null,fifth=has(7)?(r+7)%12:has(6)?(r+6)%12:has(8)?(r+8)%12:null,colours=pcs.filter(p=>p!==r&&p!==third&&p!==seventh&&p!==fifth&&p!==bass);
 for(let b=0;b<=12;b++){const cand=[0,1,2,3,4,5].map(s=>{const l=[null];if(b<=3&&pcs.includes(T[s]%12))l.push(0);for(let f=Math.max(1,b);f<=b+3;f++)if(pcs.includes((T[s]+f)%12))l.push(f);return l});const fr=Array(6).fill(null);let best=null,bc=1e9;
  const walk=s=>{if(s===6){const ss=[];for(let k=0;k<6;k++)if(fr[k]!=null)ss.push(k);const n=ss.length;if(n<Math.min(3,pcs.length)||n<3)return;if((T[ss[0]]+fr[ss[0]])%12!==bass)return;let gaps=0;for(let k=1;k<n;k++)gaps+=ss[k]-ss[k-1]-1;if(gaps>1)return;
    const fd=ss.filter(k=>fr[k]>0).map(k=>fr[k]);if(fd.length){const lo=Math.min(...fd),hi=Math.max(...fd);if(hi-lo>3)return;const atLo=fd.filter(f=>f===lo).length;if(fd.length-(atLo>1?atLo-1:0)>4)return}
    const got=new Set(ss.map(k=>(T[k]+fr[k])%12));let cost=0;if(third!=null&&!got.has(third))cost+=7;if(seventh!=null&&!got.has(seventh))cost+=5;if(!got.has(r))cost+=3;colours.forEach(p=>{if(!got.has(p))cost+=2.2});if(fifth!=null&&!got.has(fifth))cost+=.4;cost+=Math.abs(n-5)*.5+gaps*1.2;const top=T[ss[n-1]]+fr[ss[n-1]];if(top>79)cost+=(top-79)*.4;
    if(cost<bc){bc=cost;best=fr.slice()}return}for(const f of cand[s]){fr[s]=f;walk(s+1)}};walk(0);
  if(best&&bc<6&&!out.some(o=>o.f.join()===best.join())){const fd=best.filter(x=>x>0),lo=fd.length?Math.min(...fd):0;out.push({f:best,label:lo<=3&&best.some(x=>x===0)?'Open position':'Around fret '+lo})}}
 return out}
function trayShapes(){try{const a=JSON.parse(localStorage.getItem('guitarlab-explorer-progression-v1')||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}}
function candidates(i){const key=+$('hpKey').value||0,c=current.atoms[i],r=(key+c.r)%12,bass=c.bass!=null?(key+c.bass)%12:r,pcs=chordPcs(c,key),out=[],add=(f,label)=>{f=cleanFrets(f);if(!f||out.some(o=>o.f.join()===f.join()))return;out.push({f,label})};
 const mine=shapeOf(c,key);if(mine)add(mine,'Your shape');
 if(G){let prev=null;const g=gripsFor(current,true);if(i>0&&g)prev=g[i-1];add(G.grip({r,q:c.q,bass:c.bass!=null?bass:null,prev}),'Voice-led')}
 if(C&&C.options&&G){const aq=G.appQuality(c.q);if(aq===c.q&&C.CHORDS&&C.CHORDS[aq]&&bass===r)try{C.options(r,aq).forEach(o=>add(o.frets,o.factory?'Standard shape':'My chord library · '+o.name))}catch(e){}}
 trayShapes().forEach(x=>{const f=cleanFrets(x.frets);if(!f)return;const got=f.map((v,s)=>v==null?null:(T6[s]+v)%12).filter(v=>v!=null);if(!got.every(p=>pcs.includes(p))||!got.includes(r))return;const low=f.findIndex(v=>v!=null);if((T6[low]+f[low])%12!==bass)return;add(f,'From your chord tray')});
 positions(r,pcs,bass).forEach(o=>add(o.f,o.label));const seen={};out.forEach(o=>{seen[o.label]=(seen[o.label]||0)+1;if(seen[o.label]>1)o.label+=' · '+seen[o.label]});return out.slice(0,16)}
function shapeFit(f,c,key){const pcs=chordPcs(c,key),r=(key+c.r)%12,bass=c.bass!=null?(key+c.bass)%12:r,notes=f.map((v,s)=>v==null?null:T6[s]+v).filter(v=>v!=null);if(!notes.length)return{ok:false,text:'Tap at least three strings.'};
 const got=[...new Set(notes.map(m=>m%12))],extra=got.filter(p=>!pcs.includes(p)),missing=pcs.filter(p=>!got.includes(p)),role=p=>({0:'root',3:'3',4:'3',7:'5',6:'♭5',8:'♯5',10:'7',11:'7',9:'6',2:'9',1:'♭9',5:'11'})[((p-r)%12+12)%12]||'',parts=[];
 parts.push('Notes: '+[...new Set(notes.map(m=>noteOf(m%12,key)))].join(' '));
 if(extra.length)parts.push('Not in '+chordName(c)+': '+extra.map(p=>noteOf(p,key)).join(', '));
 const miss=missing.filter(p=>['3','7','root'].includes(role(p)));if(miss.length)parts.push('Missing the '+miss.map(p=>role(p)+' ('+noteOf(p,key)+')').join(' and '));
 if(notes.length&&Math.min(...notes)%12!==bass)parts.push('Lowest note is '+noteOf(Math.min(...notes)%12,key)+', so it sounds over '+noteOf(Math.min(...notes)%12,key)+' in the bass');
 return{ok:!extra.length,fits:!extra.length&&!miss.length,text:parts.join(' · ')}}
function hearFrets(f){if(!C||!f)return;stop();C.prepareAudio().then(()=>{const ctx=C.getAudioCtx(),t=ctx.currentTime+.05,notes=f.map((v,s)=>v==null?null:T6[s]+v).filter(v=>v!=null);notes.forEach((m,j)=>{const src=C.pluck(m,t+j*.03,1.6,j===0?.22:.22/Math.sqrt(Math.max(1,notes.length-1)));if(src)sources.push(src)})}).catch(()=>{})}
function shapeRow(i,sw){const row=document.createElement('div');row.className='hpChordTools';const b=document.createElement('button');b.type='button';b.className='hpSwap hpShapeBtn'+(shapeEd&&shapeEd.i===i?' on':'');const yours=!!cleanFrets(current.atoms[i].frets);b.textContent=yours?'✎ Your shape':'✎ Shape';b.title='Choose the exact shape for this chord, or set it string by string';b.setAttribute('aria-label','Choose the shape for chord '+(i+1));b.setAttribute('aria-expanded',String(!!(shapeEd&&shapeEd.i===i)));b.addEventListener('click',()=>openShape(i));row.append(sw,b);return row}
function openShape(i){if(shapeEd&&shapeEd.i===i){shapeEd=null;render();return}swapEd=null;const key=+$('hpKey').value||0,c=current.atoms[i],g=gripsFor(current,true);shapeEd={i,f:(shapeOf(c,key)||(g&&g[i])||Array(6).fill(null)).slice(),cands:null};render();const ed=$('hpShapeEd');if(ed)ed.scrollIntoView({block:'nearest',behavior:'smooth'})}
function renderShapeEd(){let ed=$('hpShapeEd');if(!ed){ed=document.createElement('div');ed.id='hpShapeEd';ed.className='hpShapeEd';$('hpResult').after(ed)}ed.replaceChildren();if(!shapeEd||!current||!current.atoms[shapeEd.i]){ed.hidden=true;shapeEd=null;return}ed.hidden=false;
 const i=shapeEd.i,c=current.atoms[i],key=+$('hpKey').value||0,el=(t,cl,tx)=>{const e=document.createElement(t);if(cl)e.className=cl;if(tx!=null)e.textContent=tx;return e},btn=(tx,cl,fn,title)=>{const b=el('button',cl,tx);b.type='button';if(title)b.title=title;b.addEventListener('click',fn);return b};
 if(!shapeEd.cands)shapeEd.cands=candidates(i);
 const head=el('div','hpShapeHead');head.append(el('b','','Shape for chord '+(i+1)+' · '+chordName(c)+' ('+P.label(c,$('hpNotation').value)+')'),btn('✕','hpShapeX',()=>{shapeEd=null;render()},'Close'));ed.append(head);
 ed.append(el('p','micro','Pick a shape, or tap the neck below to set each string yourself. It’s saved with the progression when you press Save progression.'));
 const pick=el('div','hpShapePick');shapeEd.cands.forEach(o=>{const b=el('button','hpShapeCand'+(o.f.join()===shapeEd.f.join()?' on':''));b.type='button';if(window.glChordBox)b.append(window.glChordBox(o.f));b.append(el('small','',o.label),el('span','hpShapeFr',o.f.map(x=>x==null?'x':x).join(' ')));b.addEventListener('click',()=>{shapeEd.f=o.f.slice();hearFrets(shapeEd.f);renderShapeEd()});pick.append(b)});ed.append(pick);
 // the neck: high e at the top, like tab
 const neckWrap=el('div','hpShapeNeckWrap'),neck=el('div','hpShapeNeck');neck.setAttribute('role','group');neck.setAttribute('aria-label','Set the shape string by string');
 neck.append(el('span','hpSN-h',''));for(let f=0;f<=15;f++)neck.append(el('span','hpSN-h'+([3,5,7,9,12,15].includes(f)?' mk':''),f===0?'open':String(f)));
 for(let s=5;s>=0;s--){const cur=shapeEd.f[s];const mute=btn(cur==null?'x':STR_NAMES[s],'hpSN-s'+(cur==null?' muted':''),()=>{shapeEd.f[s]=null;renderShapeEd()},cur==null?STR_NAMES[s]+' string is muted':'Mute the '+STR_NAMES[s]+' string');mute.setAttribute('aria-label',cur==null?STR_NAMES[s]+' string muted':'Mute '+STR_NAMES[s]+' string');neck.append(mute);
  for(let f=0;f<=15;f++){const m=T6[s]+f,on=cur===f,cell=btn(on?noteOf(m%12,key):'','hpSN-c'+(on?' on':'')+(f===0?' open':''),()=>{shapeEd.f[s]=shapeEd.f[s]===f?null:f;C&&C.prepareAudio().then(()=>{if(shapeEd.f[s]!=null)C.pluck(m,C.getAudioCtx().currentTime+.02,.9,.3)}).catch(()=>{});renderShapeEd()},STR_NAMES[s]+' string, '+(f?'fret '+f:'open')+': '+noteOf(m%12,key));cell.setAttribute('aria-pressed',String(on));neck.append(cell)}}
 neckWrap.append(neck);ed.append(neckWrap);
 const fit=shapeFit(shapeEd.f,c,key);ed.append(el('p','hpShapeFit'+(fit.fits?' good':fit.ok?'':' warn'),shapeEd.f.map(x=>x==null?'x':x).join(' ')+' · '+fit.text));
 const acts=el('div','buttonRow hpShapeActs');acts.append(btn('▶ Hear','btn small',()=>hearFrets(shapeEd.f)),btn('Clear the neck','btn small',()=>{shapeEd.f=Array(6).fill(null);renderShapeEd();$('hpStatus').textContent='Neck cleared. Tap the frets you want; nothing changes until Use this shape.'},'Mute every string and start again'),btn('Use this shape','btn small primary',()=>{const f=cleanFrets(shapeEd.f);if(!f||f.filter(x=>x!=null).length<2){$('hpStatus').textContent='Set at least two strings first.';return}history.push(clone(current));history=history.slice(-20);current.atoms[i].frets=f;current.atoms[i].fk=key;shapeEd=null;render();persist();$('hpStatus').textContent='Chord '+(i+1)+' now uses your shape ('+f.map(x=>x==null?'x':x).join(' ')+'). Press Save progression to keep it with your saved progressions.'}));
 if(cleanFrets(c.frets))acts.append(btn('Back to automatic','btn small',()=>{history.push(clone(current));history=history.slice(-20);delete current.atoms[i].frets;delete current.atoms[i].fk;shapeEd=null;render();persist();$('hpStatus').textContent='Chord '+(i+1)+' is back to an automatic shape.'}));
 acts.append(btn('Cancel','btn small',()=>{shapeEd=null;render()}));ed.append(acts)}

/* ---------- What each chord does (21 Nov, songflow): its job in the key, where it's heading, what it keeps ---------- */
const MAJF=['major','lydian','mixolydian'];
const famOf=p=>MAJF.includes(p&&p.mode)?'major':'minor';
const ivOf=c=>P.qualities[c.q][1].map(x=>((x%12)+12)%12);
const pcsOf=c=>[...new Set(ivOf(c).map(x=>(c.r+x)%12))];
function kindOf(c){const iv=new Set(ivOf(c));if(iv.has(3)&&iv.has(6)&&!iv.has(7)&&!iv.has(4))return 'dim';if(iv.has(4)&&iv.has(10))return 'dom';if(iv.has(4)&&iv.has(8)&&!iv.has(7))return 'aug';if(iv.has(4))return 'maj';if(iv.has(3))return 'min';return iv.has(10)?'dom':'sus'}
/* [function, short, long]: T home, S away, D tension, C colour */
const ROLE={major:{
 0:{maj:['T','Home','the 1 chord: home, where everything settles'],sus:['T','Home, open','the 1 chord without its 3rd: home, but open'],dom:['T','Home, bluesy','the 1 chord with a ♭7: home with a bluesy edge'],min:['S','Home turned minor','the 1 chord made minor, borrowed from the parallel minor: a sudden shadow'],aug:['D','Home, restless','the 1 chord with a ♯5: home, but restless and leaning on'],dim:['C','A shadow of home','a diminished chord on the 1: a passing shadow']},
 2:{min:['S','Sets up the 5','the 2 chord (minor): a step away from home that leads naturally to the 5'],maj:['D','Bright 2','a major 2: the 5 of the 5, bright and pushing on toward the 5'],dom:['D','Pushes to the 5','a 2 with a ♭7: the 5 of the 5, it pushes on toward the 5'],dim:['S','Darker 2','the 2 with a ♭5, borrowed from minor: a darker way into the 5'],sus:['S','Open 2','the 2 without its 3rd: open and unresolved']},
 4:{min:['T','Between the 1 and the 6','the 3 chord (minor): it shares two notes with the 1, a softer stand-in for home'],maj:['D','Lifts to the 6','a major 3: the 5 of the 6 chord, it pushes toward the relative minor'],dom:['D','Pulls to the 6','a 3 with a ♭7: the 5 of the 6 chord, it pulls into the relative minor']},
 5:{maj:['S','Away from home','the 4 chord: it moves away from home and opens up'],sus:['S','Away, open','the 4 without its 3rd: away from home, and open'],min:['S','Bittersweet minor 4','the minor 4, borrowed from the parallel minor: a bittersweet shade of the 4'],dom:['S','Bluesy 4','the 4 with a ♭7: the sound of the blues'],dim:['C','Passing','a diminished chord on the 4: a passing chord']},
 7:{maj:['D','Tension','the 5 chord: tension that wants to go home'],dom:['D','Tension','the 5 chord with its ♭7: the strongest pull home'],sus:['D','Tension, held back','the 5 chord with a sus: tension that waits before it resolves'],min:['S','Soft 5','the minor 5, borrowed from Mixolydian: a softer 5 with little pull'],aug:['D','Tension, pushing','the 5 with a ♯5: extra push toward home']},
 9:{min:['T',"Home’s sad twin",'the 6 chord: the relative minor, home’s sadder twin (it shares two notes with the 1)'],maj:['D','Pulls to the 2','a major 6: the 5 of the 2 chord, it pulls there'],dom:['D','Pulls to the 2','a 6 with a ♭7: the 5 of the 2 chord, it pulls there']},
 11:{dim:['D','Leans up to 1','the 7 with a ♭5: tense, and its root leans up a half step to the 1'],min:['C','Bright minor 7','a minor chord on the 7 (from Lydian): bright and floating'],maj:['C','Far-off 7','a major chord on the 7: far from home']},
 10:{maj:['S','♭7 lift','the ♭7, borrowed from Mixolydian: the rock-and-folk lift that comes back to 1'],dom:['S','♭7 backdoor','the ♭7 with its own ♭7: the backdoor way home'],sus:['S','♭7, open','the ♭7 without its 3rd: open']},
 8:{maj:['S','Cinematic ♭6','the ♭6, borrowed from minor: dark and cinematic'],dom:['D','Bluesy ♭6','the ♭6 with a ♭7: bluesy, a half step above the 5']},
 3:{maj:['S','Bold ♭3','the ♭3, borrowed from minor: bluesy and bold'],dom:['D','Bluesy ♭3','the ♭3 with a ♭7: bluesy']},
 1:{maj:['D','Dark ♭2','the ♭2: a dark chord a half step above home that slides down to it'],dom:['D','Slides to 1','the ♭2 with a ♭7: a stand-in for the 5 that slides down to 1']},
 6:{dim:['D','Passing','a diminished chord on ♯4: it leans up to the 5']}},
minor:{
 0:{min:['T','Home','the 1 chord: home, in minor'],maj:['T','Bright 1','a major 1 in a minor key: a sudden brightening, borrowed from major'],sus:['T','Home, open','the 1 without its 3rd: home, and open'],dom:['S','Home, pushing to 4','the 1 with a major 3rd and ♭7: home, pushing toward the 4']},
 2:{dim:['S','Sets up the 5','the 2 with a ♭5: in minor, the natural way into the 5'],min:['S','Sets up the 5','a minor 2 (a Dorian colour): it leads toward the 5'],maj:['D','Bright 2','a major 2: bright, pushing toward the 5'],dom:['D','Pushes to the 5','a 2 with a ♭7: the 5 of the 5']},
 1:{maj:['S','Dark ♭2','the ♭2: the Phrygian colour, dark and close to home'],dom:['D','Slides to 1','the ♭2 with a ♭7: it slides down to 1']},
 3:{maj:['T','Brighter home','the ♭3: the relative major, a brighter home'],aug:['D','Restless ♭3','the ♭3 with a ♯5: restless (from harmonic minor)'],dom:['D','Pulls to ♭6','the ♭3 with a ♭7: the 5 of the ♭6']},
 5:{min:['S','Deeper minor 4','the minor 4: deeper and sadder'],maj:['S','Lifting 4','a major 4 (the Dorian colour): a hopeful turn in minor'],dom:['S','Lifting 4','a major 4 with a ♭7: the Dorian lift']},
 7:{maj:['D','Strong pull home','a major 5 (from harmonic minor): its 3rd leans hard into home'],dom:['D','Strong pull home','a major 5 with a ♭7: the strongest pull home in minor'],min:['D','Soft 5','a minor 5: a soft, modal 5 with little pull'],sus:['D','Tension, held back','the 5 with a sus: tension that waits']},
 8:{maj:['S','Warm ♭6','the ♭6: warm and wistful'],dom:['S','Bluesy ♭6','the ♭6 with a ♭7']},
 10:{maj:['D','A step below home','the ♭7: a step below home, it can lead back to 1, on to the ♭3, or down to the ♭6'],dom:['D','Leads to ♭3','the ♭7 with a ♭7: the 5 of the ♭3']},
 11:{dim:['D','Leans up to 1','the 7 with a ♭5 (from harmonic minor): it leans up to home']},
 9:{min:['S','Dorian 6','the 6 (Dorian): a bright note in a minor key'],dim:['S','Passing 6','the 6 with a ♭5: a passing chord']},
 6:{dim:['D','Passing','a diminished chord on ♯4: it leans up to the 5']}}};
const COLOUR={maj7:'its maj7 adds a dreamy colour',maj9:'its maj7 and 9 make it lush',maj13:'its 13 makes it rich and lush','6':'its 6 adds sweetness','6/9':'its 6 and 9 make it open and sweet',add9:'its 9 makes it airy',madd9:'its 9 softens it',add11:'its 11 hangs over it','add#11':'its ♯11 makes it shimmer',madd11:'its 11 makes it open',m7:'its ♭7 makes it mellow',m9:'its 9 softens it',m11:'its 11 makes it open and modern',m13:'its 13 adds warmth',m6:'its 6 adds a Dorian brightness','m6/9':'its 6 and 9 make it soft and bright','9':'its 9 adds warmth','11':'its 11 makes it hang','13':'its 13 adds a rich, soulful colour','7b9':'its ♭9 darkens the pull','7#9':'its ♯9 makes it gritty','7#11':'its ♯11 makes it shimmer','7b13':'its ♭13 darkens it','7b9#11':'its ♭9 and ♯11 make it tense','7#9b13':'its ♯9 and ♭13 make it tense and dark',alt:'its altered notes add as much tension as possible',sus2:'with no 3rd it hangs, open and unresolved',sus4:'its 4 hangs, wanting to fall to the 3','7sus4':'its 4 hangs before the pull','7sus2':'its 2 keeps it open','9sus4':'it hangs, soft and modern','13sus4':'it hangs, soft and rich',mMaj7:'its maj7 over a minor chord sounds mysterious',mMaj9:'its maj7 over a minor chord sounds mysterious','maj7#11':'its ♯11 makes it float (the Lydian sound)','maj7#5':'its ♯5 makes it glow and lean on',dim7:'stacked minor 3rds make it tense and symmetrical',m7b5:'its ♭5 makes it fragile',aug:'its ♯5 makes it restless','7#5':'its ♯5 pushes it on','7b5':'its ♭5 makes it slippery','5':'no 3rd: neither major nor minor',quartal:'stacked 4ths: open and modern',quintal:'stacked 5ths: wide and open',cluster:'a cluster of close notes: rich and tense'};
const LUSH=['maj7','maj9','maj13','6','6/9','add9','maj7#11'];
/* a note of chord c, spelled from the chord's own root (F♯ and A♯ in Bmaj7, not G♭ and B♭) */
function noteIn(c,pc,key){const iv=new Set(ivOf(c)),i=((pc-c.r)%12+12)%12,num={0:1,1:2,2:2,3:iv.has(4)?2:3,4:3,5:4,6:iv.has(7)?4:5,7:5,8:iv.has(7)?6:5,9:6,10:7,11:7}[i],L='CDEFGAB',NAT={C:0,D:2,E:4,F:5,G:7,A:9,B:11},rl=pitchName(c.r,key)[0],letter=L[(L.indexOf(rl)+num-1)%7],d=((key+pc-NAT[letter])%12+12)%12;
 return letter+(d===1?'♯':d===2?'♯♯':d===11?'♭':d===10?'♭♭':'')}
function roleOf(c,fam,p){const t=ROLE[fam][c.r],k=kindOf(c);let r=t&&(t[k]||(k==='sus'||k==='aug'?t.maj:null)||(k==='dom'?t.maj:null));
 if(r&&c.r===1&&k==='maj'&&LUSH.includes(c.q))r=['D','Lush ♭2','the ♭2 with a '+P.qualities[c.q][0]+': a lush chord a half step above home that slides down into it'];
 if(r)return r;const sc=P.modes[p&&p.mode]||P.modes.major,inKey=pcsOf(c).every(x=>sc.includes(x));
 if(inKey)return ['C','From the key',`a chord from the key itself (${String(p&&p.mode||'major').replace(/([A-Z])/g,' $1').toLowerCase()}), a less common one`];
 if(c.source&&P.modes[c.source]&&c.source!==(p&&p.mode))return ['C','Borrowed colour',`a colour borrowed from ${c.source.replace(/([A-Z])/g,' $1').toLowerCase()}`];
 return ['C','Outside colour','a colour from outside the key']}
function headingOf(c,n,lab0,fam){if(!n)return null;const lab=x=>'the '+P.degrees[x.r];const k=kindOf(c),nk=kindOf(n),d=((c.r-n.r)%12+12)%12;
 if(fam==='minor'&&c.r===10&&n.r===0&&k!=='dom')return ['D','Leads home','It steps straight up to home: the modal way back to 1.'];
 if(k==='dom'&&d===7&&n.r!==0)return ['D','Pulls into '+lab(n),`It works as the 5 of ${lab(n)}: its 3rd and ♭7 lean into it.`];
 if(k==='dom'&&d===1)return ['D','Slides into '+lab(n),`It sits a half step above ${lab(n)} and slides down into it.`];
 if(k==='dim'&&(d===11||(c.q==='dim7'&&[2,5,8].includes(d))))return ['D','Leans into '+lab(n),d===11?`Its root is a half step below ${lab(n)} and leans up into it.`:`One of its notes is a half step below ${lab(n)}’s root and leans up into it (a diminished 7th works from any of its four notes).`];
 if(k==='min'&&d===7&&nk==='dom')return ['S','Sets up '+lab(n),`With ${lab(n)} it makes a 2–5 pair: it leads into it the way a 2 chord leads into a 5.`];
 if(c.r===n.r&&c.q!==n.q)return [null,null,`The next chord keeps this root and changes its colour.`];
 return null}
function meaningOf(p,i){const fam=famOf(p),a=p.atoms,c=a[i],prev=a[i-1]||null,loops=p.cadence==='loop'||p.cadence==='free',next=a[i+1]||(loops?a[0]:null),N=$('hpNotation').value,lab=x=>P.label(x,N),key=+$('hpKey').value||0;
 const role=roleOf(c,fam,p),head=headingOf(c,next,lab,fam),fn=head&&head[0]?head[0]:role[0],short=head&&head[1]?head[1]:role[1];
 const keep=prev?pcsOf(c).filter(x=>pcsOf(prev).includes(x)).map(x=>noteIn(c,x,key)):[],bs=x=>x.bass!=null?x.bass:x.r,bd=prev?((bs(c)-bs(prev))%12+12)%12:0;
 const decep=prev&&prev.r===7&&kindOf(prev)!=='min'&&c.r!==0&&c.r!==7&&!head,stp=(x,y)=>{const d=((bs(y)-bs(x))%12+12)%12;return d===1||d===2?1:d===10||d===11?-1:0},walk=prev&&next&&stp(prev,c)!==0&&stp(prev,c)===stp(c,next)?stp(prev,c):0;
 let carry='';if(decep)carry=' · deceptive';else if(walk)carry=walk>0?' · walks up':' · walks down';else if(!head&&keep.length>=2)carry=' · keeps '+keep.slice(0,2).join(' and ');
 const parts=[`${chordName(c)} is ${role[2]}.`];if(head)parts.push(head[2]);
 if(prev){if(keep.length)parts.push(`It keeps ${keep.length===1?keep[0]:keep.slice(0,-1).join(', ')+' and '+keep.at(-1)} from ${chordName(prev)}${keep.length>=2?', so it moves smoothly':''}.`);else parts.push(`It shares no notes with ${chordName(prev)}: a bold change.`);
  if(decep)parts.push(`After ${chordName(prev)} promised home, it lands here instead: a deceptive move.`);
  {const ri=((c.r-prev.r)%12+12)%12;if([3,4,8,9].includes(ri)&&role[0]==='C')parts.push(`Its root is a ${ri===3||ri===9?'minor':'major'} 3rd away from ${chordName(prev)}: a third-related move that shifts the colour.`)}
  if(walk)parts.push(`The bass walks ${walk>0?'up':'down'} by step through it (${chordName(prev)} → ${chordName(c)} → ${chordName(next)}): a line you can hear, which is what makes it flow.`);else if(bd===1||bd===2)parts.push('The bass steps up.');else if(bd===10||bd===11)parts.push('The bass steps down.');else if(bd===5&&!c.bass&&!prev.bass)parts.push('The root falls a 5th: the strongest move there is.')}
 if(COLOUR[c.q])parts.push(COLOUR[c.q][0].toUpperCase()+COLOUR[c.q].slice(1)+'.');
 if(c.bass!=null&&c.bass!==c.r)parts.push(`The ${pitchName(c.bass,key)} in the bass gives it a different floor.`);
 return {fn,short:short+carry,word:short,long:parts.join(' ')}}
function endingOf(p){const fam=famOf(p),a=p.atoms,n=a.length,L=a[n-1],Pn=a[n-2],lab=x=>P.label(x,$('hpNotation').value);
 if(L.r!==0&&headingOf(L,a[0],lab,fam))return 'The last chord leads straight back to the start, so it loops.';
 if((p.cadence==='loop'||p.cadence==='free')&&L.r!==0&&a[0].r===0){const k=kindOf(L);
  if(L.r===7&&k!=='min')return 'When it comes round, the 5 pulls back to 1: it loops.';if(L.r===5)return 'When it comes round, the 4 leads back to 1 (the gentle amen move): it loops.';
  if(L.r===10)return 'When it comes round, the ♭7 lifts back to 1: it loops.';if(L.r===9&&k==='min')return 'When it comes round, the 6 drifts back to 1: it loops.';return 'It comes back round to the start: it loops.'}
 if((p.cadence==='loop'||p.cadence==='free')&&L.r!==0&&a[0].r!==0){const f=a[0];
  if(L.r===7&&kindOf(L)!=='min'&&f.r===9&&kindOf(f)==='min')return 'When it comes round, the 5 lands on the 6 instead of home: a deceptive loop.';
  return `When it comes round, the ${P.degrees[L.r]} goes back to the ${P.degrees[f.r]}: it loops without ever quite landing at home.`}
 if(p.cadence==='loop'&&L.r!==0)return 'The last chord leads back to the start, so it loops.';
 if(L.r===0){const d=Pn?Pn.r:null,k=Pn?kindOf(Pn):'';
  if(d===7&&k!=='min')return '5 → 1 at the end: a full stop at home.';if(d===7)return 'A soft 5 → 1 at the end: home, gently.';
  if(d===5&&k==='min')return 'Minor 4 → 1 at the end: a bittersweet way home.';if(d===5)return '4 → 1 at the end: the gentle “amen” way home.';
  if(d===10)return fam==='major'?'♭7 → 1 at the end: the rock-and-folk lift home.':'♭7 → 1 at the end: the modal way home.';if(d===8)return '♭6 → 1 at the end: a dark, cinematic way home.';
  if(d===1)return '♭2 → 1 at the end: a dark slide home.';if(d===11)return '7 → 1 at the end: it leans up into home.';if(d===2)return '2 → 1 at the end: a soft step home.';
  return 'It ends at home.'}
 if(L.r===7)return 'It ends on the 5: a half stop that asks to go on.';
 if(fam==='major'&&L.r===9&&kindOf(L)==='min')return 'It ends on the 6 instead of home: a wistful, deceptive ending.';
 if(fam==='minor'&&L.r===3)return 'It ends on the ♭3: the brighter, relative home.';
 return 'It ends away from home: open, ready for whatever comes next.'}
function storyOf(p){const ms=p.atoms.map((c,i)=>meaningOf(p,i)),arc=ms.map((m,i)=>i?m.word.charAt(0).toLowerCase()+m.word.slice(1):m.word).join(' → ');return {arc,ending:endingOf(p)}}
/* ---------- Swap menu (22 Nov, songflow A3): the chords that could go here, grouped by what they do ---------- */
const FAVQ={maj:['maj7','6','add9','maj9','6/9','sus2','maj7#11','maj13'],min:['m7','m9','m11','m6','madd9','m13'],dom:['9','13','7sus4','9sus4','7','7b9','7#9','7#11'],dim:['m7b5','dim7','dim'],aug:['aug','maj7#5','7#5'],sus:['sus2','sus4','7sus4','add9']};
const degWord=r=>'the '+P.degrees[((r%12)+12)%12];
function diatonicAt(sc,d,sev){const at=k=>sc[(d+k)%7]+(d+k>=7?12:0),r=sc[d],t=at(2)-r,f=at(4)-r,s=at(6)-r;
 const tri={'4,7':'maj','3,7':'min','3,6':'dim','4,8':'aug'}[t+','+f],sv={'4,7,11':'maj7','3,7,10':'m7','4,7,10':'7','3,6,10':'m7b5','3,6,9':'dim7','3,7,11':'mMaj7','4,8,11':'maj7#5'}[t+','+f+','+s];
 const q=sev&&sv?sv:tri;return q?{r,q,bass:null}:null}
function swapOptions(i){const p=current,a=p.atoms,c=a[i],loops=p.cadence==='loop'||p.cadence==='free',n=a[i+1]||(loops?a[0]:null),pr=a[i-1]||(loops&&a.length>1?a[a.length-1]:null);
 const sc=P.modes[p.mode]||P.modes.major,fam=famOf(p),k=kindOf(c),key=+$('hpKey').value||0,sev=ivOf(c).some(x=>x===10||x===11||x===9);
 const seen=new Set([c.r+':'+c.q+':'+(c.bass??'')]),mk=(r,q,bass=null)=>{r=((r%12)+12)%12;const id=r+':'+q+':'+(bass??'');if(!P.qualities[q]||seen.has(id))return null;seen.add(id);return {r,q,bass}};
 const inKey=o=>pcsOf(o).every(x=>sc.includes(x)),names=x=>x.length>1?x.slice(0,-1).join(', ')+' and '+x.at(-1):x[0],groups=[];
 const trial=o=>{const t={...p,atoms:a.map((x,j)=>j===i?{...o}:x)};return meaningOf(t,i)};
 // 1 the same chord in another colour (the key's own colours first, his favourites first)
 {const opts=(FAVQ[k]||[]).map(q=>mk(c.r,q,c.bass)).filter(Boolean).map(o=>({o,k:(inKey(o)?0:1)})).sort((x,y)=>x.k-y.k).slice(0,3).map(x=>x.o);
  opts.forEach(o=>o.why=COLOUR[o.q]?COLOUR[o.q].charAt(0).toUpperCase()+COLOUR[o.q].slice(1):'Another colour of the same chord');if(opts.length)groups.push({t:'Same chord, new colour',d:'Same job in the progression, a different shade.',opts})}
 // 2 chords from the key that share notes with it (substitutes)
 if(sc.length===7){const mine=pcsOf(c),opts=[];for(let d=0;d<7;d++){const o=diatonicAt(sc,d,sev);if(!o||o.r===c.r)continue;const com=pcsOf(o).filter(x=>mine.includes(x));if(com.length<2)continue;const m=mk(o.r,o.q);if(!m)continue;m.com=com.length;m.why=`Shares ${names(com.map(x=>noteIn(c,x,key)))} with ${chordName(c)} · ${trial(m).word}`;opts.push(m)}
  opts.sort((x,y)=>y.com-x.com);if(opts.length)groups.push({t:'Shares its notes',d:'Chords from the key with two or more notes in common: they can stand in for it.',opts:opts.slice(0,3)})}
 // 3 lean into the next chord
 if(n&&!(n.r===c.r)){const opts=[],nk=kindOf(n),dq=['9','13'].includes(c.q)||P.qualities['9']&&sev?'9':'7';
  [[n.r+7,dq],[n.r+1,'7'],[n.r-1,'dim7']].forEach(([r,q])=>{const o=mk(r,q);if(o)opts.push(o)});if(nk==='dom'){const o=mk(n.r+7,'m7');if(o)opts.unshift(o)}
  opts.forEach(o=>{const m=trial(o);o.why=m.word})
  if(opts.length)groups.push({t:'Leans into what comes next',d:`Chords that pull toward ${chordName(n)} (${degWord(n.r)}), so the change lands harder.`,opts:opts.slice(0,3)})}
 // 4 darker or brighter: borrowed from the parallel key
 {const opts=[],add=(r,q,w)=>{const o=mk(r,q);if(o){o.why=w;opts.push(o)}},maj=['maj','maj7','6','add9','maj9','6/9','sus2'].includes(c.q)||k==='maj',minq=k==='min';
  if(maj&&c.r!==0&&!(fam==='major'&&c.r===5))add(c.r,sev?'m7':'min',`Darker: the minor version · ${trial({r:c.r,q:sev?'m7':'min',bass:null}).word}`);
  if(minq)add(c.r,sev?'maj7':'maj',`Brighter: the major version · ${trial({r:c.r,q:sev?'maj7':'maj',bass:null}).word}`);
  if(fam==='major'){if(c.r===5||c.r===2){add(8,sev?'maj7':'maj','Darker: the ♭6, borrowed from minor · cinematic');add(5,sev?'m6':'min','Darker: the minor 4 · bittersweet')}
   if(c.r===7){add(10,sev?'7':'maj','Softer: the ♭7, the backdoor way home');add(7,'7sus4','Holds back: the 5 with a sus, tension that waits')}
   if(c.r===9)add(8,sev?'maj7':'maj','Darker: the ♭6, borrowed from minor');if(c.r===4)add(3,sev?'maj7':'maj','Bolder: the ♭3, borrowed from minor')}
  else{if(c.r===5)add(5,sev?'7':'maj','Brighter: a major 4, the Dorian lift');if(c.r===7&&k==='min')add(7,'7','Stronger: a major 5, it pulls hard into home');if(c.r===8)add(1,sev?'maj7':'maj','Darker: the ♭2, the Phrygian colour')}
  if(opts.length)groups.push({t:'Darker or brighter',d:'Borrowed from the parallel key: the same spot with a different light on it.',opts:opts.slice(0,2)})}
 // 5 a bass that walks: one of its own notes in the bass, a step from the bass before and after
 if(pr&&n){const bs=x=>x.bass!=null?x.bass:x.r,st=(x,y)=>{const d=((y-x)%12+12)%12;return d===1||d===2?1:d===10||d===11?-1:0},opts=[];
  pcsOf(c).forEach(t=>{if(t===c.r)return;const a1=st(bs(pr),t),a2=st(t,bs(n));if(a1&&a2&&a1===a2){const o=mk(c.r,c.q,t);if(o){o.why=`The bass walks ${a1>0?'up':'down'}: ${pitchName(bs(pr),key)} → ${noteIn(c,t,key)} → ${pitchName(bs(n),key)}`;opts.push(o)}}});
  if(c.bass!=null&&c.bass!==c.r){const o=mk(c.r,c.q,null);if(o){o.why='Back to its root in the bass';opts.push(o)}}
  if(opts.length)groups.push({t:'A bass that walks',d:'The same chord with another of its notes at the bottom, so the bass moves by step.',opts:opts.slice(0,2)})}
 return groups}
let swapEd=null,ctxSession=0;
function openSwap(i){if(swapEd&&swapEd.i===i){swapEd=null;render();return}shapeEd=null;swapEd={i};render();const ed=$('hpSwapEd');if(ed)ed.scrollIntoView({block:'nearest',behavior:'smooth'})}
function voiceOf(c,key,prev){const f=shapeOf(c,key);return f?f.map((v,s)=>v==null?null:T6[s]+v).filter(m=>m!=null):P.voice(c,key,prev)}
/* hear the swap where it lives: the chord before, the choice, the chord after (2 beats each) */
async function playCtx(i,o,btn){if(!current||!C)return;stop();const token=session,a=current.atoms,loops=current.cadence==='loop'||current.cadence==='free',seq=[a[i-1]||(loops&&a.length>1?a[a.length-1]:null),o,a[i+1]||(loops?a[0]:null)].filter(Boolean),key=+$('hpKey').value||0,bpm=Math.max(40,Math.min(180,+$('hpBpm').value||84));
 try{await C.prepareAudio();if(token!==session)return;const ctx=C.getAudioCtx(),start=ctx.currentTime+.06,beat=60/bpm,len=2*beat;let prev=[];
  seq.forEach((c,k)=>{const at=start+k*len,notes=voiceOf(c,key,prev);prev=notes.slice(1);notes.forEach((m,j)=>{const s=C.pluck(m,at+j*.018,Math.max(.3,len*.95),j===0?.2:.2/Math.sqrt(notes.length-1));if(s)sources.push(s)})});
  host.querySelectorAll('.hpSwOpt.isPlaying').forEach(x=>x.classList.remove('isPlaying'));const card=btn&&btn.closest('.hpSwOpt');if(card)card.classList.add('isPlaying');
  timers.push(setTimeout(()=>{if(token===session&&card)card.classList.remove('isPlaying')},(seq.length*len+.3)*1000));
  $('hpStatus').textContent=seq.map(c=>chordName(c)).join(' → ')+(o===a[i]?' (as it is now)':'')}catch(e){$('hpStatus').textContent='Audio is unavailable in this browser.'}}
/* + Add a chord (23 Nov): a new chord at the end, the best-ranked choice for that spot, with its Swap choices open so you pick */
function addChord(){if(!current||current.atoms.length>=16)return;history.push(clone(current));history=history.slice(-20);const i=current.atoms.length;current.atoms.push({...clone(current.atoms[i-1]),reason:''});
 let pick=null;try{for(const g of swapOptions(i)){if(g.opts&&g.opts.length){pick=g.opts[0];break}}}catch(e){}if(pick)current.atoms[i]={r:pick.r,q:pick.q,bass:pick.bass??null,reason:'Added: '+(pick.why||'')};
 swapEd={i};shapeEd=null;render();persist();const ed=$('hpSwapEd');if(ed)ed.scrollIntoView({block:'nearest',behavior:'smooth'});
 $('hpStatus').textContent=`Added chord ${i+1}: ${chordName(current.atoms[i])}${pick&&pick.why?' ('+pick.why.replace(/\.$/,'')+')':''}. Pick a different one below, or ← Previous to take it out.`}
function removeChord(i){if(!current||current.atoms.length<=2)return;history.push(clone(current));history=history.slice(-20);const was=chordName(current.atoms[i]);current.atoms.splice(i,1);swapEd=null;shapeEd=null;render();persist();$('hpStatus').textContent=`Removed chord ${i+1} (${was}). ← Previous puts it back.`}
function useSwap(i,o){history.push(clone(current));history=history.slice(-20);const was=chordName(current.atoms[i]);current.atoms[i]={r:o.r,q:o.q,bass:o.bass??null,reason:'Swapped in: '+(o.why||'')};render();persist();const m=meaningOf(current,i);$('hpStatus').textContent=`Chord ${i+1} is now ${chordName(current.atoms[i])} (was ${was}): ${m.short}. ← Previous puts it back.`}
function renderSwapEd(){let ed=$('hpSwapEd');if(!ed){ed=document.createElement('div');ed.id='hpSwapEd';ed.className='hpShapeEd hpSwapEd';$('hpResult').after(ed)}ed.replaceChildren();if(!swapEd||!current||!current.atoms[swapEd.i]){ed.hidden=true;swapEd=null;return}ed.hidden=false;
 const i=swapEd.i,c=current.atoms[i],el=(t,cl,tx)=>{const e=document.createElement(t);if(cl)e.className=cl;if(tx!=null)e.textContent=tx;return e},btn=(tx,cl,fn,title)=>{const b=el('button',cl,tx);b.type='button';if(title){b.title=title;b.setAttribute('aria-label',title)}b.addEventListener('click',fn);return b};
 const head=el('div','hpShapeHead');head.append(el('b','',`Swap chord ${i+1} · ${chordName(c)} (${degWord(c.r)})`),btn('✕','hpShapeX',()=>{swapEd=null;render()},'Close'));ed.append(head);
 {const tr=document.createElement('div');tr.className='hpSwType';tr.innerHTML='<label for="hpSwTypeIn">Or type any chord</label><input id="hpSwTypeIn" type="text" autocomplete="off" spellcheck="false" placeholder="B♭maj7, F♯m, ♭7, 2m7"><button type="button" class="btn small" id="hpSwTypeGo">Use</button><span class="micro" id="hpSwTypeMsg"></span>';ed.append(tr);
  const go=()=>swapTyped(i,$('hpSwTypeIn').value);tr.querySelector('#hpSwTypeGo').addEventListener('click',go);tr.querySelector('#hpSwTypeIn').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();go()}})}
 if(current.atoms.length>2){const rm=btn('Remove this chord','hpSwRemove',()=>removeChord(i),`Take chord ${i+1} out of the progression`);rm.id='hpSwRemove';head.querySelector('.hpShapeX').before(rm)}
 const now=meaningOf(current,i),opt=(o,isNow)=>{const card=el('div','hpSwOpt'+(isNow?' now':''));const main=btn('','hpSwMain',e=>playCtx(i,o,e.currentTarget),`Hear ${chordName(o)} between the chords around it`);main.append(el('b','',chordName(o)),el('span','hpSwDeg',degWord(o.r)),el('small','',isNow?'Now: '+now.short:o.why));card.append(main);
  const acts=el('div','hpSwActs');acts.append(btn('▶','hpSwHear',e=>playCtx(i,o,e.currentTarget),`Hear ${chordName(o)} in the progression`));if(!isNow)acts.append(btn('Use','hpSwUse',()=>useSwap(i,o),`Use ${chordName(o)} as chord ${i+1}`));card.append(acts);return card};
 ed.append(el('p','micro','Each choice plays between the chords around it. Use keeps it (← Previous puts the old one back).'));
 const top=el('div','hpSwRow');top.append(opt(c,true));const quick=btn('↻ Just pick one for me','hpSwQuick',()=>swap(i),'Swap in the next alternative without choosing');top.append(quick);ed.append(top);
 swapOptions(i).forEach(g=>{const sec=el('div','hpSwGroup');sec.append(el('div','hpSwT',g.t),el('p','micro',g.d));const row=el('div','hpSwRow');g.opts.forEach(o=>row.append(opt(o,false)));sec.append(row);ed.append(sec)})}
/* ---------- Start from a feeling (21 Nov, songflow): each feeling picks a family, colours, mode and ending that go together ---------- */
const FEELS=[
 {id:'warm',name:'Warm and hopeful',why:'familiar major movement that keeps coming home',v:[['axis','sevenths','major','free'],['doowop','sevenths','major','free'],['functional','sevenths','major','resolve'],['gospel','sevenths','major','resolve']]},
 {id:'bitter',name:'Bittersweet',why:'minor shadows in a major key, and minor keys that brighten',v:[['backdoor','sevenths','major','resolve'],['deceptive','sevenths','major','resolve'],['cliche','sevenths','minor','free'],['picardy','sevenths','minor','resolve']]},
 {id:'dreamy',name:'Dreamy',why:'maj7s and 9ths, and roots that drift',v:[['mediants','extended','major','free'],['modal','extended','lydian','free'],['axis','extended','major','free'],['neosoul','extended','major','free']]},
 {id:'drive',name:'Driving',why:'plain, strong chords and rock moves',v:[['axis','simple','major','free'],['blues','simple','mixolydian','free'],['mario','simple','major','resolve'],['functional','simple','mixolydian','resolve']]},
 {id:'dark',name:'Dark and tense',why:'minor keys with a strong pull',v:[['andalusian','sevenths','minor','resolve'],['minor251','sevenths','minor','resolve'],['flatTwo','sevenths','phrygian','resolve'],['diminished','sevenths','harmonicMinor','resolve']]},
 {id:'soul',name:'Soulful',why:'2–5s, gospel turns, 9ths and 13ths',v:[['neosoul','extended','major','free'],['gospel','extended','major','resolve'],['secondary','extended','major','resolve'],['backdoor','extended','major','resolve']]},
 {id:'float',name:'Floating',why:'one home and a mode’s colour, in no hurry',v:[['modal','extended','dorian','free'],['modal','extended','lydian','free'],['pedalPoint','sevenths','mixolydian','free'],['modal','sevenths','mixolydian','free']]},
 {id:'any',name:'Surprise me',why:'any family, colour, mode and ending',v:[['everything','all','any','surprise']]}];
const FEEL_KEY='guitarlab-hp-feel';let feel=null;try{const f=JSON.parse(localStorage.getItem(FEEL_KEY)||'null');if(f&&FEELS.some(x=>x.id===f.id))feel={id:f.id,k:Math.max(0,+f.k||0)}}catch(e){}
function feelStore(){try{if(feel)localStorage.setItem(FEEL_KEY,JSON.stringify(feel));else localStorage.removeItem(FEEL_KEY)}catch(e){}}
function feelApply(f,k){const [family,color,mode,cadence]=f.v[k%f.v.length];apply({family,color,mode,cadence})}
function feelMark(){host.querySelectorAll('.hpFeelChip').forEach(b=>{const on=!!feel&&b.dataset.feel===feel.id;b.classList.toggle('primary',on);b.setAttribute('aria-pressed',String(on))})}
const MODE_WORD=m=>String(m||'major').replace(/([A-Z])/g,' $1').toLowerCase();
function feelSay(f){const s=read(),fam=P.families[current&&current.family]||P.families[s.family];return `${f.name}: ${fam?fam[0].toLowerCase():'anything'} in ${MODE_WORD(current&&current.mode||s.mode)}. ${current?endingOf(current)+' ':''}${f.v.length>1?`Tap ${f.name} again for another kind of ${f.name.toLowerCase()}, or ↻ Generate for another progression like this.`:'Tap ↻ Generate for another.'}`}
function feelPick(id){const f=FEELS.find(x=>x.id===id);if(!f)return;const k=feel&&feel.id===id?(feel.k+1)%f.v.length:0;feel={id,k};feelStore();feelApply(f,k);feelMark();generate();$('hpStatus').textContent=feelSay(f)}
(function feelBox(){const lead=host.querySelector('.hpLead');if(!lead)return;const box=document.createElement('div');box.className='hpFeel';box.id='hpFeel';const t=document.createElement('span');t.className='hpFeelLab';t.textContent='Start from a feeling';const row=document.createElement('div');row.className='hpFeelChips';row.setAttribute('role','group');row.setAttribute('aria-label','Start from a feeling');
 FEELS.forEach(f=>{const b=document.createElement('button');b.type='button';b.className='btn small hpFeelChip';b.dataset.feel=f.id;b.textContent=f.name;b.title=`${f.name}: ${f.why}. Tap again for another kind.`;b.addEventListener('click',()=>feelPick(f.id));row.append(b)});
 box.append(t,row);lead.after(box);
 // choosing any of these yourself leaves the feeling
 ['hpFamily','hpColor','hpMode','hpCadence'].forEach(id=>$(id).addEventListener('change',()=>{if(feel){feel=null;feelStore();feelMark()}}));
 feelMark()})();
/* ---------- ✎ Write your own (25 Nov 2026): type chord names or degrees; it becomes the progression, so Swap, Shape, + Add a chord, Play it as and Save all work ---------- */
const OWN_MAJ=[0,2,4,5,7,9,11],m12=x=>((x%12)+12)%12,OWN_HELP='Chord names (C, Am7, G/B, B♭maj7) or degrees in the key (1 6 4 5; add a type if you want: 2m7, 57, 1maj7). Up to 16. Then Save progression keeps it.';
function ownQual(root,mode){const sc=P.modes[mode]||OWN_MAJ,i=sc.indexOf(root);if(i<0)return 'maj';const t=m12(sc[(i+2)%7]-root),f=m12(sc[(i+4)%7]-root);return t===3?(f===6?'dim':'min'):'maj'}
function ownTok(t,kind){const F=window.GuitarLabVoicingFinder,acc=x=>/[b♭]/.test(x)?-1:/[#♯]/.test(x)?1:0;const m=t.match(/^([b♭#♯]?)([1-7])([^/]*)(?:\/([b♭#♯]?)([1-7]))?$/);
 if(m){let q=null;if(m[3]){const pr=F&&F.parseChordSymbol('C'+m[3]);if(!pr||!pr.ok)return {err:`I can't read “${t}”.`};q=pr.q}return {kind:'deg',deg:m12(OWN_MAJ[m[2]-1]+acc(m[1])),q,bass:m[5]?m12(OWN_MAJ[m[5]-1]+acc(m[4])):null,tok:t}}
 const pr=F&&F.parseChordSymbol(t);if(!pr||!pr.ok)return {err:`I can't read “${t}”. Try names like C, Am7, G/B or degrees like 1 6 4 5.`};return {kind:'name',r:pr.r,q:pr.q,bass:pr.bass,tok:t}}
function ownParse(text){const toks=String(text||'').replace(/[|,]/g,' ').split(/\s+/).filter(t=>t&&!/^[-–—→>]+$/.test(t));if(!toks.length)return {err:'Type some chords first, like C Am F G or 1 6 4 5.'};
 const list=[];for(const t of toks){const x=ownTok(t);if(x.err)return x;list.push(x)}const kinds=new Set(list.map(x=>x.kind));if(kinds.size>1)return {err:'Use chord names or degrees, not both in one line.'};
 if(list.length<2)return {err:'Type at least 2 chords.'};if(list.length>16)return {err:'16 chords at most.'};const bad=list.find(x=>x.q&&!P.qualities[x.q]);if(bad)return {err:`“${bad.tok}” isn't a chord type the generator plays yet; try a simpler version of it.`};return {kind:[...kinds][0],list}}
function ownKey(list){const isMin=q=>{const iv=(P.qualities[q]||[])[1]||[];return iv.includes(3)&&!iv.includes(4)};let best=null;
 for(const mode of ['major','minor'])for(let k=0;k<12;k++){const sc=P.modes[mode].map(x=>(x+k)%12);let s=0;list.forEach(c=>{const pcs=((P.qualities[c.q]||[])[1]||[0]).map(x=>(c.r+x)%12);s+=pcs.every(x=>sc.includes(x))?2:sc.includes(c.r)?1:0});
  const f=list[0],l=list.at(-1);if(f.r===k&&(mode==='minor')===isMin(f.q))s+=1.5;if(l.r===k&&(mode==='minor')===isMin(l.q))s+=1;if(mode==='major')s+=.1;if(!best||s>best.s)best={s,k,mode}}return best}
function ownAtom(x,key,mode){if(x.kind==='deg'){const a={r:x.deg,q:x.q||ownQual(x.deg,mode)};if(x.bass!=null&&x.bass!==a.r)a.bass=x.bass;return a}const a={r:m12(x.r-key),q:x.q};if(x.bass!=null&&m12(x.bass-key)!==a.r)a.bass=m12(x.bass-key);return a}
function useOwn(text){const r=ownParse(text),msg=$('hpOwnMsg');if(r.err){msg.textContent=r.err;msg.classList.add('err');return false}msg.classList.remove('err');msg.textContent=OWN_HELP;stop();
 let key=+$('hpKey').value||0,mode=$('hpMode').value;if(!P.modes[mode])mode='major';if(r.kind==='name'){const k=ownKey(r.list);key=k.k;mode=k.mode}
 const atoms=r.list.map(x=>({...ownAtom(x,key,mode),reason:'Your chord'}));$('hpKey').value=String(key);if([...$('hpMode').options].some(o=>o.value===mode))$('hpMode').value=mode;
 load({atoms,mode,own:true});const kn=$('hpKey').selectedOptions[0]?$('hpKey').selectedOptions[0].textContent:'';
 $('hpStatus').textContent=`Your progression${r.kind==='name'?' (it sounds like '+kn+' '+(mode==='minor'?'minor':'major')+')':''}: ${atoms.map(c=>chordName(c)).join(' · ')}. Save progression keeps it; ↻ Swap, + Add a chord and Play it as all work on it.`;return true}
function ownInit(){const acts=document.querySelector('#hpGenerator .hpActions');if(!acts||$('hpOwnBtn'))return;const b=document.createElement('button');b.type='button';b.className='btn';b.id='hpOwnBtn';b.textContent='✎ Write your own';b.setAttribute('aria-expanded','false');
 $('hpGenerate').after(b);const box=document.createElement('div');box.className='hpOwn';box.id='hpOwn';box.hidden=true;
 box.innerHTML='<label for="hpOwnIn">Your chords</label><div class="hpOwnRow"><input id="hpOwnIn" type="text" autocomplete="off" spellcheck="false" placeholder="C Am F G7   or   1 6 4 5"><button type="button" class="btn primary small" id="hpOwnUse">Use these chords</button></div><p class="micro" id="hpOwnMsg"></p>';
 acts.after(box);$('hpOwnMsg').textContent=OWN_HELP;b.addEventListener('click',()=>{box.hidden=!box.hidden;b.setAttribute('aria-expanded',String(!box.hidden));if(!box.hidden){const i=$('hpOwnIn');if(current&&!i.value)i.value=current.atoms.map(c=>chordName(c)).join(' ');i.focus();i.select()}});
 $('hpOwnUse').addEventListener('click',()=>useOwn($('hpOwnIn').value));$('hpOwnIn').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();useOwn($('hpOwnIn').value)}})}
ownInit();
/* any chord, typed, in the Swap panel */
function swapTyped(i,text){const x=ownTok(String(text||'').trim());const say=$('hpSwTypeMsg');if(!text||x.err){if(say)say.textContent=x.err||'Type a chord, like B♭maj7 or ♭7.';return}if(x.q&&!P.qualities[x.q]){if(say)say.textContent='That chord type isn’t one the generator plays yet.';return}
 const key=+$('hpKey').value||0,mode=P.modes[current.mode]?current.mode:'major';history.push(clone(current));history=history.slice(-20);current.atoms[i]={...ownAtom(x,key,mode),reason:'Your choice'};swapEd=null;render();persist();$('hpStatus').textContent=`Chord ${i+1} is now ${chordName(current.atoms[i])}. ← Previous puts it back.`}
/* ---------- Build around a riff (v65): chords fitted to a Riff Vault riff, and ▶ With my riff ---------- */
function stopKeepPanel(){const k=riffUI&&riffUI.stopPanel;if(riffUI)riffUI.stopPanel=null;try{stop()}finally{if(riffUI)riffUI.stopPanel=k}}
function riffSync(){if(!riffUI)return;const r=current&&current.riff;riffUI.hb.hidden=!r;riffUI.hb.textContent=riffPlaying?'■ Stop':'▶ With my riff';riffUI.hb.title=r?`Play “${r.name}” on top of these chords`:'';const n=$('hpRiffNow');if(n)n.textContent=r?`Built around “${r.name}”`:''}
function riffPerBar(f,an){const out=[];const n=Math.round(f.len/an.bq);for(let b=0;b<n;b++){const t=b*an.bq;let ch=f.chords[0];f.chords.forEach(c=>{if(c.t<=t+1e-6)ch=c});out.push(ch)}return out}
function useRiff(f,an,id){const m12=x=>((x%12)+12)%12,per=(f.perBar||riffPerBar(f,an)).slice(0,16);let atoms=per.map(c=>{const a={r:m12(c.r-f.key),q:P.qualities[c.q]?c.q:'maj'};if(c.bass!=null&&m12(c.bass-f.key)!==a.r)a.bass=m12(c.bass-f.key);return a});
 if(atoms.length<2)atoms=atoms.concat(atoms.map(x=>({...x})));$('hpKey').value=String(f.key);$('hpBpm').value=String(Math.max(40,Math.min(180,an.bpm)));const ms=$('hpMode');if([...ms.options].some(o=>o.value===f.mode))ms.value=f.mode;
 load({atoms,mode:f.mode,riff:{id,name:an.name,flavour:f.name,mode:f.mode,build:an.build||''}});$('hpStatus').textContent=`${f.name} chords for “${an.name}”: ${atoms.map(c=>chordName(c)).join(' · ')}. ▶ With my riff plays it on top; tap any chord to swap it, and Play it as works too.`;riffSync()}
async function hearWithRiff(){if(riffPlaying){stop();$('hpStatus').textContent='Stopped.';return}if(!current||!current.riff)return;const V=window.GuitarLabVault,R=window.GuitarLabRiff;let c=V&&V.get(current.riff.id);if(c&&current.riff.build&&window.GuitarLabMotif){try{const D=window.GuitarLabMotif,r=D.develop(c),it=r&&r.items.find(i=>i.id===current.riff.build);if(it)c=D.build(c,it,{m:r.m})}catch(e){}}
 if(!c||!R){$('hpStatus').textContent='That riff is no longer in your Riff Vault.';return}const an=R.analyze(c);if(!an)return;stop();const token=session,key=+$('hpKey').value||0,mode=current.riff.mode==='minor'?'minor':'major',bpm=Math.max(40,Math.min(180,+$('hpBpm').value||an.bpm));
 const f={chords:pkChords().map(ch=>({r:ch.r,pcs:ch.pcs,bass:ch.bass,label:ch.label,len:an.bq})),key,mode,passes:1,name:'Your'},pattern=PK&&PK.active()?PK.get().pattern:'strum',arr=R.arrange(an,f,{pattern,bpm,ending:!$('hpLoop').checked});if(!arr)return;
 const cr=R.withEffects(c,an,R.creationOf(an,f,arr,{bpm}));riffPlaying=true;riffSync();$('hpStatus').textContent=`Playing “${an.name}” over ${f.chords.map(x=>x.label).join(' · ')}${pattern!=='strum'&&PK?' as '+PK.pattern(pattern).name:''}.`;
 const host=$('hpResult'),n=f.chords.length,light=i=>host.querySelectorAll('.hpChord').forEach(b=>b.classList.toggle('isPlaying',i!=null&&+b.dataset.index===i));
 const ok=await V.playExt(cr,{loop:$('hpLoop').checked,onPos:q=>{if(token!==session)return;light(Math.min(n-1,Math.floor(q/an.bq+1e-6)))},onEnd:()=>{if(token!==session)return;light(null);riffPlaying=false;riffSync()}});if(!ok&&token===session){riffPlaying=false;riffSync()}}
/* ↺ Reset (25 Nov): the controls as on first open, the warm feel, strummed playback, a fresh progression. Saved ones stay; ← Previous brings back the last. */
(window.GuitarLabResets=window.GuitarLabResets||{}).progGen={name:'Progression generator',keeps:'Your saved progressions stay, and ← Previous brings back the one you had.',fn:()=>{stop();if(riffUI&&riffUI.d)riffUI.d.open=false;
 apply(HP_DEFAULT);if($('hpGrips'))$('hpGrips').checked=HP_GRIPS;feel={id:'warm',k:0};feelApply(FEELS[0],0);feelMark();try{localStorage.setItem(FEEL_KEY,JSON.stringify(feel))}catch(e){}
 try{if(PK&&PK.set)PK.set({pattern:'strum'});const ps=$('hpPickSel');if(ps)ps.value='strum'}catch(e){}generate();$('hpStatus').textContent='Back to the defaults: a fresh progression. Your saved ones are still here, and ← Previous brings back the one you had.'}};
(function riffInit(){const R=window.GuitarLabRiff,res=$('hpResult');if(!R||!res)return;
 const d=document.createElement('details');d.className='mfDetail pkDetail hpRiffD';d.id='hpRiffD';d.innerHTML='<summary><span>Build around a riff <small>Pick a riff from your Riff Vault and get chords fitted to its notes, with the reason for each.</small></span><span class="pkNowWrap"><span id="hpRiffNow"></span></span></summary><div class="mfDetailBody" id="hpRiffBody"></div>';res.before(d);
 let ui=null;const mount=()=>{if(ui)return ui;ui=R.panel($('hpRiffBody'),{mode:'gen',riffId:current&&current.riff?current.riff.id:null,riff:id=>{const V=window.GuitarLabVault;return id&&V?V.get(id):null},pattern:()=>PK&&PK.active()?PK.get().pattern:'strum',onUse:(f,an,id)=>{useRiff(f,an,id)},stopOthers:()=>stopKeepPanel(),status:m=>{$('hpStatus').textContent=m}});return ui};
 d.addEventListener('toggle',()=>{if(d.open)mount();else if(ui)ui.stop()});
 const hb=document.createElement('button');hb.type='button';hb.className='btn small';hb.id='hpRiffHear';hb.hidden=true;hb.addEventListener('click',hearWithRiff);$('hpStop').after(hb);
 riffUI={d,hb,stopPanel:()=>{if(ui&&ui.state.playing)ui.stop()}};window.GuitarLabGenHook={loadRiff:(f,an,id)=>{const nav=document.querySelector('#lab nav button[data-tab=progGen]');if(nav)nav.click();useRiff(f,an,id);d.open=true;mount().setRiff(id);setTimeout(()=>d.scrollIntoView({block:'start'}),80)}};riffSync()})();
if(!feel)try{if(!localStorage.getItem(storeKey)){feel={id:'warm',k:0};feelApply(FEELS[0],0);feelMark()}}catch(e){}
if(current)render();else generate();renderSaved();
})();

