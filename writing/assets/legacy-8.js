
(()=>{'use strict';
/* Guitar Lab v15 — clarity layer: Simple/Full view, glossary, theory primer. */
const lab=document.getElementById('lab');if(!lab)return;const $=id=>document.getElementById(id);const C=window.GuitarLabCore;

/* ---------- Simple / Full detail ---------- */
const ADV=[()=>$('exKey')&&$('exKey').closest('.fields2'),()=>$('exTheory'),()=>$('exComparePanel'),()=>$('exCompare'),()=>$('exCaged')&&$('exCaged').closest('label'),
 ()=>$('tsKey')&&$('tsKey').closest('.fields2'),()=>$('tsKeyNote'),()=>$('tsExportPhrase'),
 ()=>document.querySelector('#harmonic .hmAnnotModeLabel'),()=>$('hmExportSvg'),()=>document.querySelector('#harmonic .hmBranchGuide'),()=>document.querySelector('#harmonic .hmCompareWrap'),()=>document.querySelector('#harmonic .hmDetailGrid'),()=>$('vlPanel'),()=>$('cycleDrill'),()=>$('hmBookmarks')&&$('hmBookmarks').closest('.panel'),()=>$('hmSaveView'),
 ()=>$('hzPos')&&$('hzPos').closest('label'),
 ()=>$('degreePalette')&&$('degreePalette').closest('.section'),()=>$('fretboardHint'),()=>$('fretboardHint')&&$('fretboardHint').previousElementSibling,()=>$('fretboardHint')&&$('fretboardHint').nextElementSibling];
ADV.forEach(f=>{try{const e=f();if(e)e.classList.add('adv')}catch(_){}});
function setView(v,announce){lab.classList.toggle('simple',v==='simple');document.querySelectorAll('[data-view]').forEach(b=>{b.classList.toggle('on',b.dataset.view===v);b.setAttribute('aria-pressed',String(b.dataset.view===v))});try{localStorage.setItem('guitarlab-view',v)}catch(e){}
 if(announce){const t=$('viewNote');if(t){t.textContent=v==='simple'?'Simple view: advanced panels are hidden.':'Full detail: every panel and setting is showing.';clearTimeout(setView.t);setView.t=setTimeout(()=>t.textContent='',3500)}}}
function viewPresets(v){const am=$('hmAnnotMode');if(am){am.value=v==='simple'?'focus':'all';am.dispatchEvent(new Event('change'))}const lim=$('hmLimit');const want=v==='simple'?'8':'14';if(lim&&lim.value!==want){lim.value=want;lim.dispatchEvent(new Event('change'))}}
let view='simple';try{view=localStorage.getItem('guitarlab-view')||'simple'}catch(e){}setView(view,false);viewPresets(view);
if(view==='simple'){const st=document.querySelector('#tsVocabMode button[data-vm="styles"]');if(st)st.click()}
document.querySelectorAll('[data-view]').forEach(b=>b.addEventListener('click',()=>{setView(b.dataset.view,true);viewPresets(b.dataset.view)}));

/* ---------- Glossary ---------- */
const G={
 degree:['Scale degree','A note\'s number in the key. 1 is home, 5 is five notes up the scale. ♭3 means a semitone below the normal 3. Numbers make every idea work in any key.'],
 key:['Key','The set of seven notes a song mostly uses, named after its home note (1). C major uses C D E F G A B.'],
 root:['Root','The note a chord is named after. In a C chord, C is the root (the chord\'s 1).'],
 quality:['Chord quality','The chord\'s type: major (bright), minor (darker), 7 (tense, wants to move), maj7 (soft, dreamy), sus (open, unresolved) and so on.'],
 triad:['Triad','The basic three-note chord: 1, 3 and 5. Every bigger chord is a triad with extra notes added.'],
 inversion:['Inversion','Which chord note is lowest. Root position has the 1 at the bottom, 1st inversion has the 3, 2nd inversion has the 5. Same chord, different flavour and fingering.'],
 voicing:['Voicing / shape','One particular way to play a chord on the neck: which strings, which frets, which notes on top. One chord has dozens of voicings.'],
 open:['Open string','A string played without fretting it. Open strings ring longer and make shapes sound wide and bright.'],
 guide:['Guide tones','The 3 and the 7 of a chord. They say what kind of chord it is, so they matter most when moving between chords.'],
 dominant:['Dominant (5 chord)','The chord built on the 5 of the key, usually with a ♭7 (e.g. G7 in C). It sounds tense and pulls strongly back to 1.'],
 function:['Chord function','The job a chord does: home (1, 6, 3), away (4, 2) or tension (5, 7). Thinking in jobs makes it easy to pick the next chord.'],
 diatonic:['Diatonic / in the key','Built only from the seven notes of the key. Diatonic chords always sound like they belong.'],
 borrowed:['Borrowed chord','A chord taken from the parallel key (e.g. C minor while in C major). Same job, different colour, often bittersweet.'],
 secondary:['Secondary dominant','A dominant chord that points at a chord other than 1. A7 is the "5 of D", so it makes D (the 2 chord) feel like a brief home.'],
 tritone:['Tritone sub','Swapping a 5 chord for the dominant a semitone above the target (D♭7 instead of G7 going to C). Same tension, smoother bass.'],
 diminished:['Diminished chord','A tense, stacked-minor-3rds chord. Placed a semitone under a chord, it pulls straight into it.'],
 sus:['Sus chord','A chord with the 3 swapped for a 2 or 4. It sounds open and unresolved, great for vamping or a soft lead-in.'],
 chromatic:['Chromatic','Using notes outside the key, usually a semitone away from a target note, to add tension before landing.'],
 voiceleading:['Voice-leading','How each note of one chord moves to the next chord. Good voice-leading means small moves and shared notes, so changes sound smooth.'],
 doublestop:['Double-stop','Two notes played together, usually on neighbouring strings. Half way between a melody and a chord.'],
 embellish:['Embellishment','Decoration around a melody note: neighbour notes, slides, hammer-ons and pull-offs.'],
 fill:['Fill','A short melodic phrase played between two chords, like a guitarist answering the singer.'],
 extension:['Extensions (9, 11, 13)','Extra notes stacked above the 7 that add colour. A maj9 is a maj7 with the 9 (the 2 an octave up) added.'],
 shell:['Shell voicing','A compact voicing built around the 3rd and 7th, often with the root. These notes establish the chord quality while leaving room for a melody.'],
 fragment:['Fragment','A small chord without the root, just the colour notes under the melody. Good over a bass player or for fast passages.'],
 texture:['Voicing texture','How thick each chord is: full grips, shells, fragments, two-note dyads, or just bass and melody.'],
 chordrhythm:['Where chords fall','Which melody notes get a chord underneath. The notes in between are passing notes over the held chord.'],
 pedal:['Pedal','The bass holds one note while the harmony above it changes, building tension until it lines up again.'],
 planing:['Planing','Moving one chord shape along the key under every melody note, so the whole hand position slides.'],
 circle:['Circle of fifths','All 12 keys arranged so neighbours share six of their seven notes. Adjacent major keys differ by just one note. The smoothness of a key change also depends on the actual voicings and melody.'],
 modulation:['Modulation','Changing key in the middle of a piece. A pivot chord that belongs to both keys makes it smooth.'],
 pentatonic:['Pentatonic scale','The common major and minor pentatonics are five-note scales without semitone steps. Major: 1 2 3 5 6. Minor: 1 ♭3 4 5 ♭7. Phrasing and chord tones still matter.'],
 cadence:['Cadence','A chord move that feels like the end of a phrase. 5 → 1 is the strongest; 4 → 1 is softer.'],
 enclosure:['Enclosure','A jazz move: play the notes just above and just below a target before landing on it.'],
 hammer:['Hammer-on / pull-off / slide','Ways to sound a note without picking it: hammer a finger down, pull it off, or slide along the string. Marked h, p and / in the tab.']};
const TERMS=[['Chord quality','quality'],['Quality','quality'],['Next quality','quality'],['Voicing','voicing'],['Voicing family','voicing'],['Open strings','open'],['Open-string versions','open'],['Triad shapes','triad'],['Triad inversions','inversion'],['Key for the fill','key'],['Launch from degree','degree'],['Reference key','key'],['Home key','key'],
 ['Voice-leading','voiceleading'],['Chromatic','chromatic'],['Double-stops','doublestop'],['Diminished','diminished'],['Secondary 5','secondary'],['Embellishments','embellish'],['Inside the key','diatonic'],['Functional pull','dominant'],['Borrowed colour','borrowed'],['Substitutions','tritone'],['Suspended colour','sus'],['Voice-leading lab','voiceleading'],['Where should I go next?','function'],['Neon circle','circle'],['Modulation pathways','modulation'],
 ['Voicing texture','texture'],['Chord vocabulary','extension'],['Where chords fall','chordrhythm'],['Pedal','pedal'],['Planing','planing'],['Borrowed','borrowed'],['Diatonic','diatonic'],['Neo-soul double-stops','doublestop'],['Jazz lines','enclosure'],['Blues phrasing','pentatonic'],['Chord-move trainer','cadence'],['Degree ear trainer','degree'],];
const TMAP=new Map(TERMS);
function annotate(root){root.querySelectorAll('span,b,h2,h3,h4,.eyebrow').forEach(e=>{if(e.dataset.term||e.dataset.hint||e.children.length)return;const t=(e.textContent||'').trim();const k=TMAP.get(t);if(!k||!G[k])return;if(e.closest('button')){e.dataset.hint=k;e.classList.add('termHint');const b=e.closest('button');if(!b.title)b.title=G[k][0]+': '+G[k][1];return}e.dataset.term=k;e.classList.add('term');e.tabIndex=0;e.setAttribute('role','button');e.setAttribute('aria-label',t+': what does this mean?')})}
annotate(lab);let annT=0;new MutationObserver(()=>{clearTimeout(annT);annT=setTimeout(()=>annotate(lab),120)}).observe(lab,{childList:true,subtree:true});
const pop=document.createElement('div');pop.className='termPop';pop.hidden=true;pop.setAttribute('role','dialog');pop.innerHTML='<b></b><p></p><button type="button" class="termClose" aria-label="Close">×</button>';lab.append(pop);
function showTerm(el){const k=el.dataset.term;if(!G[k])return;pop.querySelector('b').textContent=G[k][0];pop.querySelector('p').textContent=G[k][1];pop.hidden=false;const r=el.getBoundingClientRect(),lr=lab.getBoundingClientRect();const w=Math.min(300,window.innerWidth-32);pop.style.width=w+'px';let x=r.left-lr.left;x=Math.max(8,Math.min(x,lab.clientWidth-w-8));pop.style.left=x+'px';pop.style.top=(r.bottom-lr.top+8)+'px';pop.dataset.for=k}
document.addEventListener('click',e=>{const t=e.target.closest('[data-term]');if(t&&lab.contains(t)){showTerm(t);if(!t.closest('label'))e.stopPropagation();return}if(!e.target.closest('.termPop'))pop.hidden=true},true);
pop.querySelector('.termClose').addEventListener('click',()=>pop.hidden=true);document.addEventListener('keydown',e=>{if(e.key==='Escape')pop.hidden=true;if((e.key==='Enter'||e.key===' ')&&e.target.dataset&&e.target.dataset.term&&!e.target.closest('button')){e.preventDefault();showTerm(e.target)}});
const gl=$('glossaryList');if(gl){Object.entries(G).sort((a,b)=>a[1][0].localeCompare(b[1][0])).forEach(([k,[t,d]])=>{const row=document.createElement('div');row.className='glossRow';row.innerHTML='<b></b><span></span>';row.querySelector('b').textContent=t;row.querySelector('span').textContent=d;gl.append(row)})}

/* ---------- Theory primer (sound) ---------- */
async function ready(){try{await C.prepareAudio();return C.getAudioCtx()}catch(e){const s=$('primerStatus');if(s)s.textContent=e.message;return null}}
const MAJ=[0,2,4,5,7,9,11];
document.querySelectorAll('[data-pdeg]').forEach(b=>b.addEventListener('click',async()=>{const ctx=await ready();if(!ctx)return;const d=+b.dataset.pdeg;C.pluck(60,ctx.currentTime+.02,.5,.22);C.pluck(60+(d===8?12:MAJ[d-1]),ctx.currentTime+.45,.9,.4);$('primerStatus').textContent=`1 then ${d===8?'8 (1 an octave up)':d}: hear how far it sits from home.`}));
document.querySelectorAll('[data-pchord]').forEach(b=>b.addEventListener('click',async()=>{const ctx=await ready();if(!ctx)return;const [r,q]=b.dataset.pchord.split('|');const fr=C.factoryShape(+r,q);C.strum(fr,ctx.currentTime+.03,1.3,.22);$('primerStatus').textContent=b.dataset.say||''}));
const prog=$('primerProg');if(prog)prog.addEventListener('click',async()=>{const ctx=await ready();if(!ctx)return;[[0,'maj','1 · home'],[5,'maj','4 · away'],[7,'7','5 · tension'],[0,'maj','1 · home again']].forEach(([r,q,lab2],i)=>{const t=ctx.currentTime+.05+i*1.1;C.strum(C.factoryShape(r,q),t,1.05,.22);setTimeout(()=>{$('primerStatus').textContent=lab2},i*1100)})});
const scaleBtn=$('primerScale');if(scaleBtn)scaleBtn.addEventListener('click',async()=>{const ctx=await ready();if(!ctx)return;[0,2,4,5,7,9,11,12].forEach((s,i)=>{C.pluck(60+s,ctx.currentTime+.05+i*.32,.5,.36);setTimeout(()=>{document.querySelectorAll('[data-pdeg]').forEach(x=>x.classList.toggle('on',+x.dataset.pdeg===i+1))},i*320)});setTimeout(()=>document.querySelectorAll('[data-pdeg]').forEach(x=>x.classList.remove('on')),2800)});
document.querySelectorAll('[data-open-primer]').forEach(b=>b.addEventListener('click',()=>{const p=$('primer');if(p){p.open=true;p.scrollIntoView({behavior:'smooth',block:'start'})}}));
})();

