import os as _glos;GLROOT=_glos.environ.get('GL_ROOT') or _glos.path.dirname(_glos.path.dirname(_glos.path.abspath(__file__)))  # repo root, wherever it is cloned
import sys
import json
p=GLROOT+'/current.html'
s=open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(a[:90],s.count(a));s=s.replace(a,b)
H=GLROOT+'/harm/'
rep("txt+=` Root moves ${ROOTMOVE[mod(n.ch.r-s.ch.r)]}${fa&&fb&&fa!==fb?` (${fa} → ${fb})`:''}.`}}","txt+=n.ch.r===s.ch.r?` Same root, new colour${s.ch.q!==n.ch.q?` (${C.chordName(n.ch.r,n.ch.q)})`:''}.`:` Root moves ${ROOTMOVE[mod(n.ch.r-s.ch.r)]}${fa&&fb&&fa!==fb?` (${fa} → ${fb})`:''}.`}}")
# modes: Dorian, Phrygian, Lydian, Mixolydian (helpers in legacy-patch.js)
rep('<select id="hzMode"><option value="major">Major</option><option value="minor">Natural minor</option></select>','<select id="hzMode"><option value="major">Major</option><option value="minor">Natural minor</option><option value="dorian">Dorian (minor with a bright 6)</option><option value="phrygian">Phrygian (minor with a dark ♭2)</option><option value="lydian">Lydian (major with a floating ♯4)</option><option value="mixolydian">Mixolydian (major with a bluesy ♭7)</option></select>')
rep("function hzKey(){return {K:+$('hzKey').value,mode:$('hzMode').value}}","function hzKeyOld(){return {K:+$('hzKey').value,mode:$('hzMode').value}}")
rep("const degSemis=mode=>mode==='minor'?MIN:MAJ;","const degSemis=mode=>hzScale(mode);")
rep("const Q=HZQ[style==='jazz'?'colour':vocab],kp=keyPcs(K,mode),steps=degSemis(mode);const kinds=mode==='minor'?['min','hd','maj','min','min','maj','maj']:['maj','min','min','maj','dom','min','hd'];","const Q=HZQ[style==='jazz'?'colour':vocab],kp=hzKP(K,mode),steps=degSemis(mode);const kinds=hzKinds(mode);")
rep("steps=degSemis(mode),vocab=$('hzVocab').value,Q=HZQ[vocab==='colour'?'sevenths':vocab],kp=keyPcs(K,mode);const kinds=mode==='minor'?['min','hd','maj','min','min','maj','maj']:['maj','min','min','maj','dom','min','hd'];","steps=degSemis(mode),vocab=$('hzVocab').value,Q=HZQ[vocab==='colour'?'sevenths':vocab],kp=hzKP(K,mode);const kinds=hzKinds(mode);")
rep("function hzSave(opt){const {K,mode}=hzKey();","function hzSave(opt){const {K,modal:mode}=hzKey();")
rep("if(mode==='minor')pool.push({r:mod(K+7),q:style==='jazz'?'7b9':Q.dom,cat:'diatonic',deg:'5',target:K,note:'harmonic-minor 5'});","if(mode==='minor'&&hzModal()==='minor')pool.push({r:mod(K+7),q:style==='jazz'?'7b9':Q.dom,cat:'diatonic',deg:'5',target:K,note:'harmonic-minor 5'});")
rep("`Option ${(hz.idx[hz.style]||0)+1} of ${opts.length}${opt&&opt.edited?' · edited':''}`","`Option ${(hz.idx[hz.style]||0)+1} of ${opts.length}${opt&&opt.edited?' · edited':opt&&opt.tag?' · '+opt.tag:''}`")
# 0 two more chord qualities for the harmonizer's line clichés: minor-major 7 (Am → Am(maj7) → Am7 → Am6) and 7♯5 (the augmented 5 chord)
rep("aug:['1','3','♯5'],custom:['1','♭3','♭7','9']};","aug:['1','3','♯5'],mmaj7:['1','♭3','5','7'],'7#5':['1','3','♯5','♭7'],custom:['1','♭3','♭7','9']};")
rep("q==='dim7'?'°7':q)};","q==='dim7'?'°7':q==='mmaj7'?'m(maj7)':q==='7#5'?'7♯5':q)};")
rep("'7#9':'Dominant 7 ♯9',aug:'Augmented',add9:'Add 9',","'7#9':'Dominant 7 ♯9',aug:'Augmented',mmaj7:'Minor-major 7','7#5':'Augmented 7',add9:'Add 9',")
rep("'7b9':'7♭9','7#9':'7♯9',aug:'aug'\n","'7b9':'7♭9','7#9':'7♯9',aug:'aug',mmaj7:'m(maj7)','7#5':'7♯5'\n")
rep("'7#9':'dominant seven sharp nine',aug:'augmented'};","'7#9':'dominant seven sharp nine',aug:'augmented',mmaj7:'minor major seven','7#5':'augmented seven'};")
s=s.replace("m7b5:'o',dim7:'o',aug:'+','5':'5'};","m7b5:'o',dim7:'o',aug:'+',mmaj7:'m','7#5':'D','5':'5'};")
rep("aug:[null,3,2,1,1,null],add9:","aug:[null,3,2,1,1,null],mmaj7:[null,3,1,0,0,null],'7#5':[null,3,2,3,1,4],add9:")
rep("const DOMQ=new Set(['7','9','11','13','7b9','7#9','7sus4']);","const DOMQ=new Set(['7','9','11','13','7b9','7#9','7sus4','7#5']);")
rep("const isMinQ=q=>['min','m6','m7','m9','m11','m13','madd9','m7b5','dim7'].includes(q);","const isMinQ=q=>['min','m6','m7','m9','m11','m13','madd9','m7b5','dim7','mmaj7'].includes(q);")
eng=open(H+'arrange.js',encoding='utf-8').read()
grid=open(H+'rhythm-grid.js',encoding='utf-8').read()
melody_context=open(H+'melody-context.js',encoding='utf-8').read()
ending_policy=open(H+'ending-policy.js',encoding='utf-8').read()
css=open(H+'harm.css',encoding='utf-8').read()
examples=json.load(open(H+'fixtures/familiar-melodies.json',encoding='utf-8'))['melodies']
patch='const HZ_FAMILIAR='+json.dumps(examples,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')+';\n'
patch+='\n'.join(open(H+f,encoding='utf-8').read() for f in ['legacy-patch.js','editor.js','tech.js','play.js','hline.js','ideas.js','vary.js','backing.js','hum.js','suggest.js','harmony.js','keyfind.js','songflow.js','examples.js'])
rep("fillSel($('hzPreset'),PRESETS,'');","fillSel($('hzPreset'),PRESETS,'');hzInitExamples();")
rep("const v=$('hzPreset').value;if(!v)return;const {mode}=hzKey();","const v=$('hzPreset').value;if(!v)return;if(v.startsWith('example:')){hzLoadExample(v.slice(8));$('hzPreset').value='';return}hz.example=null;hzExampleInfo();const {mode}=hzKey();")
# 1 engine + css before the legacy harmony module
anchor='<script data-source="assets/legacy-6.js">'
rep(anchor,'<style data-source="assets/melody-harmonizer.css">\n'+css+'\n</style>\n<script data-source="assets/melody-arrange.js">\n'+eng+'\n</script>\n<script data-source="assets/harmonic-grid.js">\n'+grid+'\n</script>\n<script data-source="assets/melody-context.js">\n'+melody_context+'\n</script>\n<script data-source="assets/ending-policy.js">\n'+ending_policy+'\n</script>\n'+anchor)
rep("(Math.abs(seg.notes[k].m-seg.notes[k-1].m)<=2?0:-2.5)","hzNonChordPenalty(ch,seg,k)")
# 2b melody editor: rests, ties, legato, short, accent + longer lines
rep("function parseLine(txt){","function parseLineOld(txt){")
rep("function hzAddSemi(semi){","function hzAddSemiOld(semi){")
rep("function hzLineText(){","function hzLineTextOld(){")
rep("function hzRenderMel(){","function hzRenderMelOld(){")
rep("function hzSegments(){","function hzSegmentsOld(){")
# renames for the new editor / player (inside legacy-6 only)
_a=s.index('<script data-source="assets/legacy-6.js">');_b=s.index('</script>',_a);_L=s[_a:_b]
for _x,_y in [("function stopAll(){","function stopAllOld(){"),("T=C.TUNING,","T=C.TUNING.slice(),"),("function hzChanged(){","function hzChangedOld(){"),("function hzRender(){","function hzRenderOld(){"),("async function hzPlay(opt){","async function hzPlayOld(opt){"),("async function hzPlayMel(){","async function hzPlayMelOld(){"),("async function hzPlayOne(opt,i){","async function hzPlayOneOld(opt,i){")]:
    assert _L.count(_x)==1,(_x,_L.count(_x));_L=_L.replace(_x,_y)
s=s[:_a]+_L+s[_b:]
rep('<option value="bar">Once per bar (4 beats)</option>','<option value="bar">Once per bar</option>')
rep('<div class="fields2"><label class="field"><span>Chord vocabulary</span>','<label class="field"><span>Ending</span><select id="hzEnding"><option value="home" selected>Land home on 1</option><option value="open">Leave it open (sus, add9, 4, 6…)</option></select></label>\n  <div class="fields2"><label class="field"><span>Chord vocabulary</span>')
rep("function segWeight(ch,seg,i,n,style,K){","function segWeightOld(ch,seg,i,n,style,K){")
for _o,_n in [("function dpRun(style,segs,penal){","function dpRunOld(style,segs,penal){"),("function kbest(style,segs,max=6){","function kbestOld(style,segs,max=6){"),("function hzPool(K,mode,style,vocab){","function hzPoolOld(K,mode,style,vocab){"),("function hzTrans(p,c,K,mode){","function hzTransOld(p,c,K,mode){"),("function slotName(s,opt){","function slotNameOld(s,opt){"),("function swapPanel(opt,i){","function swapPanelOld(opt,i){"),("const CATTXT=(c)=>","const CATTXTOld=(c)=>"),("function pedalOpts(segs){","function pedalOptsOld(segs){")]:
    rep(_o,_n)
rep("const LENS=[[.5,'½ beat']","const LENS_OLD=[[.5,'½ beat']")
rep("if(hz.notes.length>=16){$('hzStatus').textContent='16 notes maximum.';return}","if(hz.notes.length>=48){$('hzStatus').textContent='48 notes maximum for now.';return}")
rep('<span class="eyebrow">Your line · click a note to edit it</span>','<span class="eyebrow">Your line · tap the neck to add notes, drag them on the tab</span>')
rep('<p class="micro">● = a chord starts on this note. The number is its length in beats.</p>','<p class="micro">● above the tab = a chord starts on that note. Gaps are rests. Arcs are ties and legato.</p>')
REST_ICO='<svg class="hzRestIco" viewBox="0 0 10 22" aria-hidden="true"><path d="M3 1l5 6-3.5 3.5L9 16c-2.6-1-5.2-.2-3.4 3.8-3.6-1.8-3.8-6 .2-6.2L1 7.8 4.6 4z"/></svg>'
rep("'Add chromatic degree '+DN(s))));pad.append(sub)}","'Add chromatic degree '+DN(s))));pad.append(sub);const rb=btn('','hzRestBtn',()=>hzAddRest(),'Add a rest (silence) after the selected or last note');rb.innerHTML='"+REST_ICO+"<span>Rest</span>';pad.append(rb)}")
rep("hz.notes=r.notes;hz.sel=-1;","hz.notes=r.notes;hz.lead=r.lead||0;hz.selRest=null;hz.sel=-1;",2)
rep("let tt=t;seg.notes.forEach(n=>{const x=C.pluck(n.m,tt+.03,n.len*beat*.95,.44);if(x)srcs.push(x);tt+=n.len*beat});","let tt=t;seg.notes.forEach(n=>{hzPluckMel(n,tt+.03,beat);tt+=(n.len+(n.gap||0))*beat});")
rep("if(!ctx||token!==hz.playToken)return;const beat=60/+$('hzBpm').value;let t=ctx.currentTime+.1;","if(!ctx||token!==hz.playToken)return;const beat=60/+$('hzBpm').value;let t=ctx.currentTime+.1+(hz.lead||0)*beat;")
rep("let tt=t+.05;seg.notes.forEach(n=>{const x=C.pluck(n.m,tt,Math.max(.4,n.len*beat*.95),.42);if(x)srcs.push(x);tt+=n.len*beat})","let tt=t+.05;seg.notes.forEach(n=>{hzPluckMel(n,tt,beat);tt+=(n.len+(n.gap||0))*beat})")
rep("let t=ctx.currentTime+.08;hz.notes.forEach(n=>{const s=C.pluck(n.m,t,n.len*beat*.95,.42);if(s)srcs.push(s);t+=n.len*beat})","let t=ctx.currentTime+.08+(hz.lead||0)*beat;hz.notes.forEach(n=>{hzPluckMel(n,t,beat);t+=(n.len+(n.gap||0))*beat})")
rep("notes:hz.notes.map(n=>({m:n.m,len:n.len,chord:!!n.chord})),","notes:hz.notes.map(n=>({m:n.m,len:n.len,chord:!!n.chord,gap:n.gap||0,tie:!!n.tie,leg:!!n.leg,conn:n.conn,s:n.s,f:n.f,slin:n.slin,slout:n.slout,bend:n.bend,vib:n.vib||undefined,st:!!n.st,acc:n.acc||undefined,bt:n.bt,ph:n.ph||undefined,ring:n.ring||undefined,vel:n.vel,x:n.x?JSON.parse(JSON.stringify(n.x)):undefined,with:n.with&&n.with.length?n.with.map(e=>({s:e.s,f:e.f,m:e.m,len:e.len,gen:e.gen||undefined})):undefined,melPick:n.melPick||undefined})),lead:hz.lead||0,ts:hzTS(),voice:hzVoice(),")
rep("hz.notes=sv.notes.map(n=>({...n}));","hz.notes=sv.notes.map(n=>({...n,with:n.with?n.with.map(e=>({...e})):undefined,x:n.x?JSON.parse(JSON.stringify(n.x)):undefined,_m:undefined}));hz.lead=sv.lead||0;hz.ts=Array.isArray(sv.ts)?sv.ts.slice():[4,4];hz.selRest=null;hz.selX=null;hz.stackArm=null;")
rep("$('hzNoteDel').addEventListener('click',()=>{if(hz.sel>=0){hz.notes.splice(hz.sel,1);hz.sel=-1;hzChanged()}});","$('hzNoteDel').addEventListener('click',()=>{if(hz.sel>=0){hz.notes.splice(hz.sel,1);hz.sel=-1;hzChanged()}});hzInitArt();")
rep("Type degrees with spaces. <b>b</b>/<b>#</b> for flats/sharps, <b>8</b> = 1 an octave up, <b>'</b> = up an octave, <b>:2</b> = 2 beats long.</p>",
    "Type degrees with spaces. <b>b</b>/<b>#</b> for flats/sharps, <b>8</b> = 1 an octave up, <b>'</b> = up an octave, <b>:2</b> = 2 beats long, <b>:1/3</b> = a triplet. <b>r</b> = a rest (<b>r:2</b> for 2 beats). After a note: <b>-</b> tie into the next, <b>~</b> hammer-on / pull-off, <b>/</b> slide, <b>!</b> short, <b>&gt;</b> accent. <b>5+3</b> = notes at the same time (<b>,</b> = an octave lower).</p>")
rep("Type or tap a melody and Guitar Lab puts chords underneath it, with the melody always on top of the grip so you can play tune and harmony together.","Tap your melody on the neck and Guitar Lab turns every note into a chord shape you can play, with the melody on top, in the middle or on the bottom.")
rep('placeholder="e.g. 3 2 1:2  ·  5 b3 #4 8"','placeholder="e.g. 3 2 1:2  ·  5:2- 5 3~ 2 r 1:2"')
# 2 legacy-6 patches
rep("let opts=id==='planing'?planingOpts():id==='pedal'?pedalOpts(segs):kbest(id,segs,6);","let opts=id==='yours'?hzYoursOpts():id==='planing'?planingOpts():id==='pedal'?pedalOpts(segs):kbest(id,segs,6);")
rep('function voiceOption(opt,style){','function voiceOptionClassic(opt,style){')
rep('/* ---------- compute + render ---------- */',patch+'\n/* ---------- compute + render ---------- */')
rep('function hzTab(opt){const {K}=hzKey();const cols=[];','function hzTabClassic(opt){const {K}=hzKey();const cols=[];')
a="c.append(glyphLabelled(s.v.frets,s.v.top));";i=s.find(a);assert i>0 and s.count(a)==1
e=s.find("c.append(vnav);",i);assert e>0 and e-i<900;e+=len("c.append(vnav);")
orig=s[i:e]
s=s[:i]+"if(s.shapes){c.append(el('em','',`melody = ${s.d}${s.ext?' (tension)':''}`),hzShapeStrip(opt,s,i))}else{"+orig+"}"+s[e:]
rep("if(!opt){box.append(el('p','micro','No harmonization found in this style for this line.'));return}","if(!opt){box.append(el('p','micro','No harmonization found in this style for this line.'));return}box.append(hzArrRow());")
rep("const st=HZSTYLES.find(s=>s.id===hz.style),opts=hz.opts[hz.style]||[],opt=curOpt();","const st=HZSTYLES.find(s=>s.id===hz.style),opts=hz.opts[hz.style]||[],opt=curOpt();hzEnsure(opt);")
rep("why.append(ul);box.append(why);","if(opt.arr){const at=hzArrWhy(opt);if(at)ul.append(el('li','',at))}why.append(ul);box.append(why);")
rep("strumAt(s.v.frets,t,Math.max(1.2,seg.beats*beat),.15,n=>n.m!==mel);","if(s.shapes)hzStrumShapes(ctx,s,seg,t,beat,null);else strumAt(s.v.frets,t,Math.max(1.2,seg.beats*beat),.15,n=>n.m!==mel);")
rep("strumAt(s.v.frets,t,seg.beats*beat*1.05,.14,n=>n.m!==mel);","if(s.shapes)hzStrumShapes(ctx,s,seg,t,beat,token);else strumAt(s.v.frets,t,seg.beats*beat*1.05,.14,n=>n.m!==mel);")
rep("function hzMarkPlaying(i){document.querySelectorAll('#hzRow .hzCard').forEach(c=>c.classList.toggle('playing',+c.dataset.i===i))}","function hzMarkPlaying(i){document.querySelectorAll('#hzRow .hzCard').forEach(c=>c.classList.toggle('playing',+c.dataset.i===i));if(i<0)hzMarkNote(-1)}")
rep("s.vi=0;opt.edited=true;voiceOption(opt,hz.style);","s.vi=0;opt.edited=true;opt.locks={};voiceOption(opt,hz.style);")
rep("slots:opt.slots.map(s=>({ch:s.ch,d:s.d,ext:s.ext,frets:s.v.frets,top:s.v.top,topFret:s.v.topFret,desc:s.v.desc,tex:s.v.tex}))",
    "slots:opt.slots.map(s=>({ch:s.ch,d:s.d,ext:s.ext,frets:s.v.frets,top:s.v.top,topFret:s.v.topFret,desc:s.v.desc,tex:s.v.tex,shapes:s.shapes?s.shapes.map(x=>({frets:x.frets,mel:x.mel,top:x.mel,topFret:x.topFret,held:x.held,kind:x.kind,desc:x.desc,melDeg:x.melDeg,chName:x.chName,passing:x.passing,avg:x.avg,tex:x.tex,key:x.key})):null}))")
rep("style:hz.style,pedal:opt.pedal,role:opt.role,","style:hz.style,arr:opt.arr?hzArrTex():'classic',pedal:opt.pedal,role:opt.role,")
rep("return {ch:s.ch,d:s.d,ext:s.ext,alts:[v],vi:0,v}}),pedal:sv.pedal,role:sv.role,edited:true,saved:true};",
    "return {ch:s.ch,d:s.d,ext:s.ext,alts:[v],vi:0,v,savedShapes:s.shapes||null}}),pedal:sv.pedal,role:sv.role,edited:true,saved:true,savedArr:sv.arr||'classic'};hzArrange(opt);")
# 3 what's new
a="window.GL_UPDATES=[\n";assert s.count(a)==1
s=s.replace(a,a+""" {v:'2026-12-13-inner-voices',date:'13 Dec 2026',title:'Inner notes that stay connected',items:[
  ['Connect the notes inside a chord','Melody harmonizer now recognises repeated inner pitches when the next grip adds or releases a voice. Changes of density have a small cost, helping the notes inside the chords connect. Your melody and chosen harmony stay fixed.'],
  ['Keep your own choices','A requested home ending also prefers a supported root or third in the bass. Open endings, explicit bass notes, written notes and locked grips stay available. Bottom melody keeps its existing upper-voice approach.']]},
 {v:'2026-12-12-bass-register',date:'12 Dec 2026',title:'A steadier bass under your melody',items:[
  ['Listen through the chord joins','Melody harmonizer: generated grips now prefer a steadier bass register when a reachable alternative is available. Ordinary fourths and fifths stay possible, and your melody and selected chord route stay fixed.'],
  ['Your choices stay yours','A large leap is still available when you lock its grip. A melody in the Bottom voice keeps its written line.']]},
 {v:'2026-12-11-endings',date:'11 Dec 2026',title:'Your ending choice stays in charge',items:[
  ['Home when the line supports it','Melody harmonizer: Land home on 1 now prefers an available home arrival before local transition scores, with a compatible 5 or other ending when needed. Your melody stays fixed. Walking bass and sequence alternatives keep that destination too.'],
  ['Open colours stay open','Leave it open keeps its existing choices. Modal settings keep their current approach instead of inheriting the new major/minor ending priority.']]},
 {v:'2026-12-10-melody-context',date:'10 Dec 2026',title:'Passing notes need somewhere to go',items:[
  ['Keep the line, support its shape','Melody harmonizer now checks both sides of a passing or neighbor note, including across chord windows. A note that holds unresolved, leaps away or is separated by a rest no longer gets the same free pass just because it arrived by step. Chord choices consider note length and accent; your melody stays fixed.'],
  ['A pedal bass still needs a finger','Suggested pedal grips now count the fretted bass in their four-fret reach limit. Your own written notes and voicings stay as you made them.']]},
 {v:'2026-12-09-familiar',date:'9 Dec 2026',title:'Familiar melodies to compare',items:[
  ['One melody, different harmony','Melody harmonizer: the preset picker now includes source-checked Ode to Joy, Amazing Grace and the Jingle Bells verse. Compare Diatonic, Borrowed, Pedal and Jazz while the notes, pickup, rests and metre stay fixed. Each starting example links to its score source.'],
  ['Your line comes back','Loading an example is undoable, including your previous key, metre, manual chord rhythm, edited chords and guitar grips. Tempo, sound and your saved items stay as set. A locked line stays locked.']]},
 {v:'2026-12-08-harmony-grid',date:'8 Dec 2026',title:'Harmony follows held and offbeat melodies',items:[
  ['Chord changes keep their place','Melody harmonizer: Every 2 beats and Once per bar now begin a new chord slot on the first written note after a crossed boundary, even when a held note or rest skipped the exact beat. The melody keeps its pitches, timing and ties.'],
  ['Let one note ring over new chords','To change harmony during a held note, use Let chords move under long notes. It makes tied pieces so the melody can keep ringing while you choose the chords underneath.']]},
 {v:'2026-12-07c',date:'7 Dec 2026',title:'Fills that flow from chord to chord',items:[
  ['Lands where the next chord is','Fills and connections, Simple view: a genre fill now lands within a few frets of the top of the next chord shape, so the chord sounds like where the line arrived instead of an octave away.'],
  ['Leaves from the first chord','The fill starts close to the top note of the chord before it, so the line grows out of that chord.'],
  ['No back and forth','Lines no longer wobble between the same two notes (x y x y) unless the fill is a trill.']]},
 {v:'2026-12-07b',date:'7 Dec 2026',title:'Genre fills that do what they say',items:[
  ['The technique it names is in it','Fills and connections, Simple view: when a fill is named for Slides, Hammer-ons and pull-offs or Bends, it now has one, in the best spot: a slide into a held or landing note, a hammer-on between quick notes, a bend up into the next step. Before, most fills named Slides had no slide.'],
  ['The scale it names holds its notes','A fill named for a scale now lands on a note of that scale, choosing another of the genre scales when the landing needs it (D Dorian instead of D minor pentatonic for a fill that lands on B over G).'],
  ['Passing notes named','Chromatic walk-ups and jazz passing notes outside the scale are now named in the line under the fill.']]},
 {v:'2026-12-07-shared-writing',date:'7 Dec 2026',title:'Your writing tools together',items:[
  ['Writing studio','Open Writing studio from the sidebar, or Develop in writing studio beside an open Riff Vault creation. It includes the additional call and response, exact-fret landings, written harmony, second voices, textures, audio alignment and version workbench.'],
  ['Keep the take you choose','Play developments alone or with the source. Keep in shared Vault makes an editable copy in the main collection. Pin a lick before asking for more routes to the same fret.'],
  ['Move saved work safely','Settings, Keep a copy, Restore backup accepts full backups from either edition. Different riffs sharing an ID become imported copies. Full backups include both workspaces and any archived conflicting values.']
  ]},
 {v:'2026-12-07a',date:'7 Dec 2026',title:'A chain that flows',items:[
  ['Lead into each part','Riff Vault, Turn into, Your chain: tick Lead into each part and the last beat or two of every part becomes a short run into the first note of the next one, the way the fill into the repeat leads back into your riff. Chord parts get the 5 chord or a bass walk instead. The arrow on a part shows it leads in.'],
  ['Your parts stay yours','Everything before the lead-in plays exactly as on its card. A part that starts after a rest keeps its breath. Untick it to hear every part as it was. Save as a new riff keeps the lead-ins.']]},
 {v:'2026-12-06d',date:'6 Dec 2026',title:'Chain your riff ideas together',items:[
  ['+ Chain on every idea','Riff Vault, Turn into: every card on Answer it, Vary it, Build a section, Key and mode, Add a part and Song parts has + Chain. The first one starts a chain after your riff; add ideas from any tab and they play one after another as one passage.'],
  ['Your chain','A bar at the top of each tab lists the parts in order with their bars. Move them with the arrows, take one out, or put your riff back in. Play the chain hears it all, every part starting on a bar line.'],
  ['Keep it','Save as a new riff keeps the chain as its own riff with every part marked and your percussion under your riff; your riff stays as it is. Use as my riff puts it on your tab instead (Undo takes it back).']]},
 {v:'2026-12-06c',date:'6 Dec 2026',title:'Fills between your own chords',items:[
  ['My chords in the Simple view','Fills and connections, Simple view, Chords: New each time or My chords. With My chords every genre writes its fill between Chord A and Chord B as you set them in Detailed (your own grips too), in their key, around your shapes on the neck.'],
  ['Tap where it starts and ends','With My chords a fretboard shows your start (filled dots) and end (rings). Tap one note, two, three or a whole chord for where it starts, press Next, then tap where it ends and press Connect them. The fill starts on a note you tapped and lands on one. Swap and Clear are there too.'],
  ['Your chords stay yours','A New each time fill no longer loses the chords you set in Detailed: pick My chords again and they come back.'],
  ['Fill only starts straight away','Hear Fill only, Melody only or Bass and harmony only now start on the first note, with no wait where chord A would ring.'],
  ['Detailed follows Single notes','With Notes at once on Single notes, a double-stop texture left in the Detailed settings (like Octave melody) is played as a single line. Pick one yourself and Notes at once switches to As the genre plays.']]},
 {v:'2026-12-06b',date:'6 Dec 2026',title:'Fills as single-note lines',items:[
  ['Single notes by default','Fills and connections now play one note at a time. Soul, neo-soul, gospel and jazz fills used to stack two notes in most of their moments; now they are single lines that move by step and leap, change direction and use hammer-ons, slides and bends. Folk, country, bossa and Spanish keep a soft thumb bass under the line.'],
  ['Notes at once','A new choice in the Simple view and beside Randomize all: Single notes, A few double-stops, or As the genre plays (the old sound). Your pick is remembered.'],
  ['More interesting lines first','With Single notes, the fill that comes up first is the one with the most going on: more different notes, turns and slides.']]},
 {v:'2026-12-06a',date:'6 Dec 2026',title:'Fills played legato, fuller intros',items:[
  ['Fills played legato','In A fill into the repeat, notes of the run that sit on the same string close together are now hammered on or pulled off, the way you would play a quick run, and drawn that way on the tab.'],
  ['Intros for sparse riffs','A riff that is mostly a pickup and rests used to get an intro of one or two notes. Now the intro uses the whole riff, softly, ending on the 5.']]},
 {v:'2026-12-05c',date:'5 Dec 2026',title:'A fill into the repeat',items:[
  ['Fills where your riff loops','Riff Vault, Turn into, Build a section has A fill into the repeat: your riff twice, and the first time its last beat or two become a short lick that leads back into its first note, so the repeat is pulled in rather than just starting again.'],
  ['Four kinds','A quick run up or down the scale, a line that comes from above and slips in from a half step below, or a climb through the 5 chord. The first one you see is the one that joins your last note most smoothly; the circle arrow tries the others.'],
  ['Chord riffs','For strummed chords: the 5 of your first chord struck on the last beat (so the repeat lands like 5 to 1), or the bass walking up or down into it.'],
  ['Under the hand','Each run is fingered in one place, near where your hand is and where your riff starts again. Use as my riff puts it on your tab; Undo takes it back.']]},
 {v:'2026-12-05b',date:'5 Dec 2026',title:'Theory Quizzer: your own modes',items:[
  ['Make a mode','On the Quiz tab, + Make your own mode (under All, Intervals, Keys and Chords) opens Settings, My modes. Name it, start from Intervals, Keys, Chords, a preset or the drills you have on, then switch drills on or off group by group.'],
  ['Its difficulty','A mode can keep its own difficulty (Easy, Medium, Hard, God or your Custom dials), or Any to use whatever you have picked.'],
  ['Saved','Save mode keeps it with your quiz progress, so it is still there after reloading and goes into your full backup. Save and start goes straight to it.'],
  ['Change or delete','Use, Edit and Delete sit next to each mode in Settings. Delete asks first, and Bring it back undoes it.']]},
 {v:'2026-12-05a',date:'5 Dec 2026',title:'Song parts, rechecked',items:[
  ['Choruses for riffs like the F spread one','A line with a chord or two in it now gets a real chorus: the whole riff lifted, your spread shape moved up with it and the hammer-on kept, landing on the 1. Before, it only held the same high chord four times.'],
  ['Landing on the real 1 chord','When an idea ends on a chord that is upside down (a small triad high on the neck, for example), the chord itself now lands on the 1 chord, not a chord that only has the 1 in the bass. High-triad choruses end on the 1 chord in root position.'],
  ['Parts lead into the next one','The intro, the pre-chorus and the bridge now pick the 5 they end on close to where the next part starts, so the joins in the whole song are smoother.']]},
 {v:'2026-12-04d',date:'4 Dec 2026',title:'Song parts from your riff',items:[
  ['Song parts','Riff Vault, Turn into, has a new Song parts tab: an intro, a pre-chorus, a chorus, a bridge and an outro, all grown from your riff, each with a reason and more takes on the circle arrow.'],
  ['Intro','The first half of your riff, getting louder and ending on the 5, so your riff comes in like the answer. Put before my riff puts it at the start and moves your riff, its marks and its percussion later; Undo takes it back.'],
  ['Pre-chorus and chorus','The pre-chorus climbs and stops on the 5. The chorus is your riff higher up with longer notes, landing on the 1. Chord riffs get your chords struck on every beat, or small triads high on the neck.'],
  ['Bridge and outro','The bridge moves your riff to the 6 (or the relative major in a minor key), the 4 or the 2, twice as slow, ending on the 5. The outro slows down and ends on the 1 chord, strummed and left ringing.'],
  ['The whole song','Intro, verse, pre-chorus, chorus, verse, chorus, bridge, chorus, outro, with your riff as every verse exactly as you play it. The circle arrow tries a shorter form. Save as a new song sketch keeps your riff as it is and saves the song with its parts marked on the tab.']]},
 {v:'2026-12-04c',date:'4 Dec 2026',title:'Fingerstyle percussion and index brushes in the Riff Vault',items:[
  ['Perc. row','A new row sits under the tab. Tap it to add a thumb slap. Tap a hit to make it a palm hit or a body knock, set how hard it is, hear it, copy it to the same spot in every bar, or delete it. Drag a hit to move it.'],
  ['Index brush','Techniques has a new Fingerstyle group. Select one note or a whole chord and press Index brush down or up. The notes roll quickly in that direction with a light nail click, and the tab shows an arrow marked i.'],
  ['Percussive hit','The percussive hit on a string moved into the Fingerstyle group, so all your fingerstyle marks are in one place.'],
  ['Text tab','Copied and saved text tabs show brushes above the strings and a P row for the hits, with a key at the bottom.']]},
 {v:'2026-12-04b',date:'4 Dec 2026',title:'Deselect everything in one tap',items:[
  ['Riff Vault','A Deselect button sits next to Loop and Snap. It lights up when notes, a mark or a comment are selected, and one tap selects nothing. Esc still works too.'],
  ['Melody harmonizer','Deselect sits next to Undo and Redo, and More, Edit has Deselect all beside Select all.'],
  ['Fills and connections','Build my own grip has Clear all, which mutes every string. While the strings are all muted it turns into Bring it back.'],
  ['Progression generator','The Shape editor has Clear the neck. Nothing changes until you press Use this shape.'],
  ['Already there','Fretboard Explorer has Clear notes and My chord library has Mute all strings.']]},
"""+""" {v:'2026-12-04a',date:'4 Dec 2026',title:'Add a part, rechecked: a melody on top',items:[
  ['A melody on top','Riffs that sit low (bass lines, chord shapes like your F spread riff, chugs) now get a slow singing line on the free high strings: a note of the chord under it every half bar, holding the notes two chords share, or the 3rd of each chord. It always stays above the riff and near your hand.'],
  ['Sliding 3rds','When your riff slides or hammers into a note, its harmony now slides or hammers along on its own string, like sliding 3rds. A bent note stays single.'],
  ['No rubs, no jumps','The bass never plays a half step against a riff note, and no added note sends your hand more than 5 frets from where it just was.']]},
"""+""" {v:'2026-12-03d',date:'3 Dec 2026',title:'Riff Vault: add a part to your riff',items:[
  ['Add a part','Turn into has a new tab, Add a part: a second voice your guitar plays with your riff, on the same tab. Your riff stays exactly as you play it; the new voice goes on free strings, only where your hand can reach it.'],
  ['Harmony','A harmony in 3rds, sweet 6ths below, a 3rd below or wide 10ths, taken from the key, played as double-stops. Fast notes stay single.'],
  ['Bass and drone','A bass line under it: the chords your riff implies give your thumb the root on beat 1, root and 5th, or an alternating thumb. A drone under it: your open low string on the 1 or 5, held, pulsing in 8ths or on every beat.'],
  ['Together','Play plays your riff and the new voice together. Add to my riff puts the voice on your tab (Undo takes it back), or Save as a new riff keeps both as a new riff.']]},
"""+""" {v:'2026-12-03c',date:'3 Dec 2026',title:'Fills by genre sound more like the genre',items:[
  ['Blues and rock bend','Blues fills now bend into a note most of the time (about 8 in 10, it was about 1 in 10), and rock more often too. A bend goes up into a note a half or whole step above the one before, the way blues players do it.'],
  ['Fingerpicked genres get their thumb','On Medium and Hard, folk, country, bossa nova and Spanish fills use their own fingerpicked textures, with a bass note from the thumb under the melody. Country can bend like a pedal steel.'],
  ['The best example first','Of the ideas made for each fill, the one that sounds most like the genre comes first: a bend in blues, a ♭2 in Spanish, a thumb bass in bossa nova, open strings in folk. Another idea goes on through the rest.'],
  ['Keep it','☆ Keep it in the Simple panel puts the fill in your phrase notebook, named for its genre, key and chords.']]},
"""+""" {v:'2026-12-03b',date:'3 Dec 2026',title:'Fills by genre: a Simple view',items:[
  ['Simple or Detailed','Fills and connections now opens in Simple: pick a genre and you get a fill in that style. Detailed, at the top of the page, has every option it had before, set to whatever made your last fill.'],
  ['14 genres','Blues, rock, funk, soul, neo-soul, gospel, jazz, bossa nova, folk, country, pop, dreamy, dark and cinematic, and Spanish, plus Surprise me. Each genre has its own chord moves, keys, scales, rhythms, techniques, players and tempos, so every New fill is a different idea in that style.'],
  ['Only a few options','Key, scale (the ones that suit the genre come first), how hard, how long, and Open position (open chords, frets 0 to 4). Under it: Play, Another idea for more over the same chords, and the tab.'],
  ['Scales hold','When you choose a scale, every note of the fill now stays in it, in Detailed too.']]},
"""+""" {v:'2026-12-03a',date:'3 Dec 2026',title:'Riff ideas, rechecked',items:[
  ['Muted notes follow their note','In every Turn into idea, a muted note that echoes the note before it now sits on that note string and fret wherever the note moves, so a funk riff keeps its scratch under your fingers instead of on another string.'],
  ['Harmonics change key with your riff','In Key and mode, natural harmonics move with the riff: the harmonic that sounds the new note, or one from the new key chord, so they never clash with the new key and never send your hand up the neck.'],
  ['A short reply lands closer','A short reply now lands on the 1 nearest the note just before it (no leap of a 6th into it), and says exactly how far its second time moved: a step or a 3rd.']]},
"""+""" {v:'2026-12-02d',date:'2 Dec 2026',title:'Your riff in another key or mode',items:[
  ['Key and mode','Riff Vault, Turn into now has a Key and mode tab: your riff moved to start on the 4 or the 5 (↻ for the other direction), in the relative key, and in the parallel key and the modes: Dorian, Mixolydian and Lydian for a major riff, Dorian, Phrygian and harmonic minor for a minor one.'],
  ['It says what changes','Each card names the notes that change and why it feels different, for example F Mixolydian: 7 → ♭7 (E → E♭), the ending loses its pull home, so it feels loose and bluesy. A mode that would change nothing in your riff is left out.'],
  ['Your approach notes stay','A quick note a half step below the next one, like your open E hammered onto F, stays as you play it in every mode, and chords change with the mode (C major becomes C minor in the parallel minor).'],
  ['Tabs on a phone','The Turn into tabs no longer squeeze into each other on a phone: the row slides sideways and keeps the tab you are on in view.']]},
"""+""" {v:'2026-12-02c',date:'2 Dec 2026',title:'Fills: pick the scale',items:[
  ['Scale for the line','Fills and connections, Targets and harmony now starts with Scale for the line: Major or minor pentatonic, the blues scales, major, natural minor, harmonic and melodic minor, the modes (Dorian, Mixolydian, Lydian, Phrygian, Locrian) and jazz colours (bebop, Lydian dominant, altered, whole tone, diminished). It used to be called Passing-note palette, further down.'],
  ['The whole line stays in it','Pick a scale and every note of the fill comes from it, including the note it lands on: a note of chord B that is in the scale. A line under the menu names the scale and its notes in your key, for example A minor pentatonic: A C D E G.'],
  ['Built on the key, chord A or chord B','Build the scale on the key, on the chord the fill starts from, or on the chord it lands on (A minor pentatonic over Am, then D minor pentatonic over D7, and so on). Choose Let the chords own notes in too if you want the chord tones as well.']]},
"""+""" {v:'2026-12-02b',date:'2 Dec 2026',title:'Back up everything as one .zip',items:[
  ['One file with everything','Settings, Keep a copy, Export full backup now downloads one .zip: the restore file with all your riffs, chord shapes, progressions, melodies, fills, practice, notes and settings, plus a readable tab of every riff, your chord shapes as text, and your backing recording from the Melody harmonizer (that one was never in the old backup).'],
  ['Restore takes the .zip','Restore backup takes the .zip (even one your computer unzipped and zipped again) or an older .json. It only adds what this browser does not have yet, so nothing already here is lost.'],
  ['See where you stand','Keep a copy now shows when you last backed up, how much is saved in this browser, and whether the browser has agreed not to clear it on its own.']]},
"""+""" {v:'2026-12-02a',date:'2 Dec 2026',title:'Riff ideas, rechecked',items:[
  ['Comes home, even when yours already does','If your riff already ends on the 1, Same start, comes home used to vanish (it would just be your riff again). Now its second half comes back a 3rd higher or lower and steps into the 1 another way, so every riff gets this answer (↻ for more takes).'],
  ['Smoother landings','When an idea lands on the 1 (tails, echoes, the endings of sections), it now picks the 1 just above or below that keeps the last notes close and inside your riff range, instead of leaping a 7th up into it. No more two of the same note right before the 1.'],
  ['Chord shapes stay near your hand','A shape far up the neck now costs more than moving it one string set over, so in a riff like your F spread triad the B part plays its Dm as the same spread shape around the 5th fret instead of jumping to the 10th.']]},
"""+""" {v:'2026-12-01d',date:'1 Dec 2026',title:'Every chord in Chord shapes',items:[
  ['Eadd4 and every other chord','Chord shapes now knows 76 chord types instead of 30: add4 and madd4 (add11), sus2sus4, 7sus2, 9sus4, 13sus4, m7add11, 7add11, 6sus2, m6/9, maj7sus4, 7♭5, maj7♯5, maj7♯11, 9♯11, 13♯11, the altered dominants (7♭9♯9, 7♯5♯9, 7alt and more) and the rest. Each one has a standard grip that holds the notes that make it, like the open Eadd4 (0 0 2 1 0 0) and Cadd4 (x 3 3 0 1 0).'],
  ['Type it however you write it','The chord-name search reads eadd4, E(add11), CM7 (capital M is major), CmM7, C-7, CΔ7, Cø, C7+5, C7(♭9,♯9), C7alt and plain words like C minor add four.'],
  ['Your own chord types','Type a chord that is not on the list, like C7♭9sus4, and it becomes one of your chord types: it gets grips, you can save shapes for it in My chord library, and it stays in the menus after you reload.'],
  ['Grouped menus','The chord type menus are grouped (Sus & add, 6ths, 7ths, 9ths, 11ths & 13ths, Altered dominants) so the longer list stays easy to scan. Find chord shapes only lists grips that hold the notes that make the chord, so every Eadd4 grip has its A.']]},
"""+""" {v:'2026-12-01c',date:'1 Dec 2026',title:'Tails, echoes and answers in the gaps',items:[
  ['Its tail, walked down','A new answer takes the last few notes of your riff and plays them again a step lower each time until they land on the 1 (↻: a step higher each time, or down in 3rds): a sequence keeps a riff going without just repeating it.'],
  ['An echo of its ending','After a breath, the end of your riff comes back softer, twice, the second time landing on the 1 (↻: an octave up or down).'],
  ['Answers in the gaps','A new section plays your riff, then again with little replies wherever it holds a note or rests: its opening comes back a 3rd above (or below) the note it answers, quieter, like a second guitar or your voice answering it.']]},
"""+""" {v:'2026-12-01b',date:'1 Dec 2026',title:'Rhythm moves',items:[
  ['The same notes, a new rhythm','Vary it has a new card with five takes (↻): Swung (off-beat eighths come a little later), 3 + 3 + 2 (the tresillo push), Dotted (long-short pairs), Straight eighths (a running line) and Twice as fast, twice. Hammer-ons and slides still join, and dead notes keep their place.'],
  ['Your rhythm, new notes','Another new card keeps your exact rhythm and gives it new notes: on one note (a pedal, lifting to the 5 at the end), up the home chord, stepping down to the 1, or climbing. For chord riffs it keeps your strumming and shapes and moves them through a progression, one chord per bar (1 6 4 5, 1 4 5 4, 6 4 1 5 or 1 5 6 4).']]},
"""+""" {v:'2026-12-01a',date:'1 Dec 2026',title:'Dead notes and harmonics stay in the groove',items:[
  ['Your rhythm, kept','Dead notes, body hits and natural harmonics in a riff used to vanish from every Turn into… idea. Now they keep their place in the rhythm: a funky riff stays funky when it answers, moves or slows down (dead notes are muted where your hand is), and harmonics stay on their fret because they cannot move.'],
  ['Techniques travel further','Palm mutes, staccato, rakes, tremolo, slaps, pops, taps, whammy, pinch and artificial harmonics now come along to the new notes, and a bend that would go out of the key becomes a half-step or whole-step bend that lands on a note of the key.']]},
"""+""" {v:'2026-11-30c',date:'30 Nov 2026',title:'Chord riffs play like chord riffs',items:[
  ['Your shapes, open chords','When an idea needs a chord you already play in the riff, Turn into… uses your own shape. Other chords come as the open chords you would actually play (or a shape from My chord library), so an open-position riff stays in open position, and a shape that moves keeps its strings: your F spread triad stays a spread triad, and the low E still hammers on.'],
  ['Home means the home chord','Answers and sections that come home now end on the 1 chord (a C, Am, F, G strum comes home through F to C), and the step into the ending no longer turns a chord diminished.'],
  ['New for chord riffs','A new last chord ends on the 5, the 4, the 6 or the 2 chord (↻ for each), and Same chords, higher up plays your chords as small triads on the top strings, each moving as little as possible: a second guitar part above yours.']]},
"""+""" {v:'2026-11-30b',date:'30 Nov 2026',title:'Another take, and keep the ones you like',items:[
  ['↻ on every idea','In the Riff Vault, every card in Answer it, Vary it and Build a section has a ↻ button: the same idea done another way, played straight away. Same start, comes home keeps more or less of your riff and lands from above or below; a step lower or higher can become a 3rd or a 5th, or come home to the 1; Ornamented can use passing notes, neighbour notes or grace-note hammer-ons; Half a beat later can be a quarter beat late or pushed into each bar; a build-up can climb by 3rds; a B part can start on the 4, the 6 or the 2. The card says which take you are on, and the page remembers it for that riff.'],
  ['♡ Keep','Press ♡ on a take you like and it stays at the top of its tab under Kept, with ▶, Add after my riff and Save as a new riff, even after you change your riff. Press ♥ again to let it go. Kept takes are part of your saved work and go into the full backup.']]},
"""+""" {v:'2026-11-30a',date:'30 Nov 2026',title:'Turn into… rechecked',items:[
  ['Riffs with chords','If you strum or pick chords in a riff, Turn into… now reads the chords you play: Fingerpick it offers The chords you play first, and the key comes from your shapes too (a C, Am, F, G strum is in C, and an F spread triad with the low E hammered into F reads as F major). Chords move as whole shapes that fit the hand, power chords stay power chords, and chord riffs are not turned upside down.'],
  ['Answers that land','Every answer and section that says it comes home now lands on the 1 on a strong beat, upside-down ideas stay on the guitar near where you play, and a step lower or higher becomes a 3rd when a step would sound diminished.'],
  ['Your techniques come along','Hammer-ons, slides, bends and vibrato carry over to the new notes when they still work, a new last note stays close to the note before it, and The bones and the bass line no longer jump around.']]},
"""+""" {v:'2026-11-29a',date:'29 Nov 2026',title:'Hear just the new part',items:[
  ['▶ plays: Just the new part','In the Riff Vault, ✦ Turn into… (Answer it, Vary it, Build a section) has a new switch above the cards. Just the new part skips your riff and plays only what each idea adds: the answer, the variation, or the rest of a section from where your riff ends. With my riff plays it the old way, your riff first. The page remembers which one you like.'],
  ['Your saved work stays put','Every update now runs a safety check first: it loads a full set of saved riffs, chord shapes, melodies, versions, progressions, grips, recipes, phrases, bookmarks, tracks, notes and skill progress, uses every page and every Reset, and only goes out if all of it is still there.'],
  ['A backup that holds everything','Settings, Export full backup now also keeps your Backing band tracks, Practice library ticks and your progress in Ear studio, Theory Quizzer and Key Chain. Restoring it on another browser or computer adds your saved riffs, progressions, melodies and shapes to whatever is already there and never replaces anything, then reloads so every page shows them.']]},
"""+""" {v:'2026-11-27a',date:'27 Nov 2026',title:'Minor really means minor',items:[
  ['Minor-key styles','In the Progression generator, Four-chord pop loops, Fifties & doo-wop, Neo-soul colours, Line cliché and Blues used to stay in major whatever the mode. In natural minor (and the other minor-type modes) they now give their minor versions: 1m ♭6 ♭3 ♭7 loops, 1m ♭6 4m 5, the minor 2 5 1, a cliché on the minor 1 or 4, and a minor blues.'],
  ['Changes apply at once','Changing the mode, style, colour, length or ending now makes a fresh progression straight away (← Previous brings the last one back). Chords you typed, built around a riff or opened from Saved are left alone; the setting waits for the next ↻ Generate.']]},
 {v:'2026-11-25c',date:'25 Nov 2026',title:'Write your own progression',items:[
  ['✎ Write your own','In the Progression generator, ✎ Write your own (next to Generate) takes chord names (C Am F G7, G/B, B♭maj7) or degrees in the key (1 6 4 5, or with a type: 2m7 57 1maj7). It works out the key from names, loads your chords as the progression, and then ↻ Swap, Shape, + Add a chord, Play it as and Save progression all work on it.'],
  ['Type any chord','The ↻ Swap panel now has “Or type any chord”, so one chord can be anything you like (B♭maj7, F♯m, ♭7, 2m7), not only the suggestions. ← Previous puts it back.']]},
 {v:'2026-11-25b',date:'25 Nov 2026',title:'Fills: just the tab',items:[
  ['Just the tab','In Fills & connections the note-by-note “Why this passage works” is folded into one line under the tab (open it only if you want it). The tab button now says what it will do: Hide tab while the tab shows, Reveal tab when it is hidden, and Reveal tab jumps straight to the tab.']]},
 {v:'2026-11-25a',date:'25 Nov 2026',title:'↺ Reset, and Open-position fills',items:[
  ['↺ Reset','The Progression generator, Fills & connections, Melody harmonizer, Harmony map, Chord shapes and Backing band have ↺ Reset at the top, next to Workspace detail. It asks first, then puts the page back to how it opens the first time. Saved progressions, melodies, grips, recipes, bookmarks, tracks and the Riff Vault are never touched; in the generator ← Previous and in the harmonizer ↶ Undo bring back what you had.'],
  ['Open-position fills','A new section at the top of Fills & connections: pick a key (C, G, D, A, E, Am, Em, Dm), a move between open chords (each with its meaning, like D → G · 5 → 1, home) and a feel (hammer-ons & pull-offs, ringing open strings, fingerpicked, neighbours & turns, a bass walk or an open-string drone). Every note stays between the nut and fret 4 with Open-string embellishments on; Shuffle picks for you.']]},
 {v:'2026-11-24b',date:'24 Nov 2026',title:'Grow your riff: answer it, vary it, build a section',items:[
  ['Answer it','In the Riff Vault, ✦ Turn into… now opens on Answer it: Same start, comes home (your shape, moved so it lands on the 1 on a strong beat), a step lower or higher (call and response), upside down, or a short reply. ▶ plays your riff, then the answer; Add after my riff puts it on the tab (↶ Undo takes it back), or Save as a new riff.'],
  ['Vary it and Build a section','Vary it: a new last note, half a beat later, ornamented, the bones, up a step, twice as slow, an octave up or down. Build a section (your riff inside): question & answer, a sentence, a build-up, A A B A, or a B part made from the same notes. Each card shows the shape and says why, in scale degrees.'],
  ['On the other pages','Melody harmonizer: Write & develop → Motif now also has Same start comes home, A short reply and Grow it into a sentence / build-up / A A B A, so you can harmonize the whole section. Progression generator: Build around a riff has Build on, to fit chords to your riff plus its answer or a whole section.']]},
 {v:'2026-11-24a',date:'24 Nov 2026',title:'Randomize all, made musical',items:[
  ['One idea, everything fitting it','Randomize all in Fills & connections now picks a style (folk fingerpicking, country, soul, slow blues, jazz 2 → 5, dreamy colour, bossa, rock anthem, neo-soul, dark & cinematic, funk or Spanish), a key that suits it and a chord move that means something there (5 → 1, 4 → 4m, ♭6 → ♭7, the Andalusian ♭6 → 5 …), then the mood, player, technique, texture, rhythm, colour and tempo that go with that style.'],
  ['Real shapes, kept in the key','Both chords are real shapes close together on the neck, with open strings for the styles that use them, and their 7ths and 9ths stay inside the key (blues keeps its ♭7s). The line under the buttons says what it picked and why. Easy, Medium, Hard and Complex still set how hard it is.']]},
 {v:'2026-11-23c',date:'23 Nov 2026',title:'One sound at a time · + Add a chord',items:[
  ['One sound at a time','In Build around a riff, ▶ on a set of chords now stops anything else first (Hear progression, your picking), only that card shows ■ Stop, and the chord you are hearing lights up. ▶ on another card switches straight to it.'],
  ['+ Add a chord','At the end of any progression in the generator: it adds a chord and opens its Swap choices so you pick which. Remove this chord is in the Swap panel. ▶ With my riff repeats your riff over however many chords there are.']]},
 {v:'2026-11-23b',date:'23 Nov 2026',title:'Turn a riff into a fingerpicked section',items:[
  ['✦ Turn into… in the Riff Vault','Open any riff and press ✦ Turn into…. It reads the key and fits chords under your notes in four flavours (Simple, Colourful, Moody, Over a drone), each chord with its reason (your E and G are its 3 and 5). Choose Once, Twice (the first time asks, the second answers) or Four times (new chords on the repeats).'],
  ['Pick a mood, keep your riff on top','Warm & rolling, Flowing, Hypnotic, Tender, Floating or Sighing (Waltzing and 6/8 for riffs in 3 or 6): the picking plays under your riff and never above it or on its string. ▶ to hear, then Save as a new riff: your original stays as it is.'],
  ['Build around a riff in the Progression generator','Use these chords in the Progression generator →, or open Build around a riff there and choose any riff. Use puts the chords in the generator, where you can swap them and Play it as any picking; ▶ With my riff plays your riff on top.']]},
 {v:'2026-11-23a',date:'23 Nov 2026',title:'Open-string embellishments in your fills',items:[
  ['Open strings first','Fills & connections has a new tick box under Texture: Open-string embellishments. Fills then lean on the notes the open strings can play, with hammer-ons from an open string, pull-offs back to one, and an open chord tone left ringing under the line (never below the bass of the chord). It is also in Fretboard & touch → Open strings, and Connect a whole progression and Randomize all keep it on.'],
  ['Try it on a vamp','Put C in A and G in B, key of C, tick the box and press Another idea a few times: each idea is a different open-position embellishment between the two chords. Why this passage works names each one: the open string, the hammer-on or pull-off, and which degree rings underneath. It works best in keys that share the open strings (C, G, D, A, E, Am, Em).']]},
 {v:'2026-11-22b',date:'22 Nov 2026',title:'Fingerpicking & arpeggios for your chords',items:[
  ['Play it as','In the Progression generator, Play it as (next to ▶ Hear progression) turns your chords into one flowing guitar part. There are 11 fingerpicking patterns (Travis picking, Travis with a tune on top, Clawhammer roll, Thumb and brush, Rocking drone, a 6/8 ballad, Hammer-on sighs, Bossa nova, a 3/4 waltz, Ringing cascade, Rolling 3+3+2) and 5 arpeggios (Up and down, Shimmering sixteenths, Wide piano spread, Interlocking loops, Outside in), each with what it feels like and who it echoes.'],
  ['Seamless, not chord to chord','The shapes keep shared notes on the same string so they ring through the change, the thumb keeps a moving bass, and every change is joined on purpose: a walking bass, a half-step lead-in, a hammer-on, arriving early, a hint of the next chord, a little fill or a breath. Fingerpicking & arpeggios (under the tempo) lists every change with its reason, and you can pick a different one for any change. Bar 2 of each phrase moves the top voice, long chords move a voice inside (the line cliché), and when it doesn’t loop it walks home, slows down and rolls the last chord.'],
  ['Tab, Riff Vault and the other pages','Show the tab draws the part with the picking fingers under each note (p thumb, i index, m middle, a ring); Copy as text and Open in Riff Vault keep it. The same choice plays under your line in the Melody harmonizer (the menu under Your chords) and under your fills in Fills & connections (Chords, next to Hear), always below the melody and off its strings. Write a melodic fill for this change → opens that change in Fills & connections.']]},
 {v:'2026-11-22a',date:'22 Nov 2026',title:'Give each chord its own length',items:[
  ['One chord at a time','Under Your chords in the Melody harmonizer, a new menu sets how long one chord lasts: ¼ bar, ½ bar, 1, 2 or 4 bars. Tap a chord above to pick it. Give home 2 bars to settle on, or make the 5 a quick ½ bar on the way back. Each chord shows its length when they differ, and the length menu says Mixed lengths.'],
  ['Ideas follow it','Melody ideas, Hear the chords, the chord lane and ▶ Play follow the new lengths, so a long chord gets a long note with a lead-in near its end. The "½ / 1 / 2 bars each" menu still sets them all at once.']]},
 {v:'2026-11-21g',date:'21 Nov 2026',title:'How your line sits on your chords',items:[
  ['Check your line','In the Melody harmonizer, with your chords under the tab, Write & develop → Melody over my chords now starts with How your line sits on these chords: how many chord changes land on a note of the chord (and how many on its 3rd or 7th), any strong note that rubs against its chord, and your range and high point. Below it, every note on a change, on a strong beat or held long, with what it is over its chord.'],
  ['What to try','Where a strong note rubs (like the 4 over a major chord), it suggests the nearest chord note to try (the 3, a half step down), or you can keep the rub. Tap a note in the list to select it on the tab, then tap the neck to change it; the check updates as you edit.']]},
 {v:'2026-11-21f',date:'21 Nov 2026',title:'Swap with a reason',items:[
  ['Swap shows your choices','↻ Swap under any chord in the Progression generator now opens the chords that could go in that spot, grouped by what they do: Same chord, new colour · Shares its notes · Leans into what comes next · Darker or brighter · A bass that walks. Each one says why, ▶ plays it between the chords around it, and Use swaps it in (← Previous puts the old one back). ↻ Just pick one for me still swaps without choosing.'],
  ['Plain degrees in the reasons','The reasons under the chords now use plain degrees (the 6, the minor 4, Pulls into the 6) instead of 6m-style labels.']]},
 {v:'2026-11-21e',date:'21 Nov 2026',title:'Progressions with meaning',items:[
  ['Start from a feeling','In the Progression generator: Warm and hopeful, Bittersweet, Dreamy, Driving, Dark and tense, Soulful, Floating, or Surprise me. Each one sets the kind of movement, the colours, the mode and the ending that go together, and generates. Tap it again for another kind (Warm and hopeful: pop loops, doo-wop, classic movement, gospel turns); ↻ Generate gives another one like it; change any setting yourself and it’s yours again.'],
  ['What each chord does','Under every chord, its job in plain words: Home, Away from home, Tension, Home’s sad twin, Bittersweet minor 4, Cinematic ♭6, Pulls into the 6, Sets up the 5… plus the notes it keeps from the chord before. Tap a chord (or hover it) for the whole reason: what it is in the key, where it’s heading, what it keeps, how the bass moves and what its colour adds.'],
  ['How it moves','Under the progression, its whole journey in one line (Home → home’s sad twin → away from home → tension) and how it ends: 5 → 1 a full stop, 4 → 1 the gentle amen, ♭7 → 1 the rock lift, the 5 a half stop, the 6 a deceptive ending, or a loop back to the start.']]},
 {v:'2026-11-21d',date:'21 Nov 2026',title:'Write a melody over your progression',items:[
  ['✎ Write a melody over it','In the Progression generator, ✎ Write a melody over it → opens the Melody harmonizer with your chords (and your own shapes) under the tab. You can also bring in your chord tray, type chords, or reuse the chords of a harmonization from Write & develop → Melody over my chords.'],
  ['Your chords under the tab','Chord blocks sit above the tab (repeats faded) and the neck lights the notes of the chord under the cursor, with its 3rd and 7th ringed. ▶ Hear the chords loops them so you can hum over them. ▶ Play has a new With my chords mode: your shapes, and wherever your tune needs those strings, the chord’s root, 3rd and 7th on the strings below it, so the tune always sits on top. Ideas for the next note now knows which chord is coming and suggests landing on its 3rd or 7th.'],
  ['Melody ideas, each with a reason','✦ Melody ideas writes seven different lines over your chords: Joined-up line (3rds and 7ths moving by step, so the chords connect), One note, new colours (one note held while each chord gives it a new job), Climb to a high point (about 8 bars up to one peak and back down), Question and answer (an 8-bar period: the answer starts like the question and lands home as your progression comes round), Falling line, Rising line and Your colours (9s, 6s, maj7s, 11s). Every note says what it is over its chord, and every in-between note says why it’s there: a passing note, a step around the next note, or the next note arriving a beat early. ↻ Another gives a clearly different line of the same kind.'],
  ['Long notes, lead-ins or two per chord','Choose the rhythm (long notes: the bones; a lead-in to each change; two notes per chord) and the range (low, middle, high). Hear an idea with your chords, Use it (or Add after your line), then make it yours. Typed chords get their key from the chords themselves: the chord the loop starts on, the chords that fit, and 7th chords pointing home.'],
  ['Your chords in the results','Once there is a line, a Your chords tab shows what each melody note does over your chord, with the chord shapes; Swap chord there changes the chord in your progression too.']]},
 {v:'2026-11-21b',date:'21 Nov 2026',title:'Your own shapes in saved progressions',items:[
  ['✎ Shape under every chord','In the Progression generator, ✎ Shape opens a picker for that chord: the voice-led shape, the standard shape, your My chord library shapes, shapes from your chord tray, and one at each part of the neck. Or tap the little neck to set every string yourself (tap a fret again, or the string name, to mute it). It says which notes you have and points out anything that isn’t in the chord.'],
  ['Saved with the progression','Use this shape puts it on the chord card (marked your shape). Save progression keeps your shapes with it, and saving the same progression again updates it instead of making a copy. Load brings the shapes back in the key you chose them in, a different listening key moves them up or down the neck, and Connect it with a melody plays through your shapes.']]},
 {v:'2026-11-21a',date:'21 Nov 2026',title:'Write with a little help',items:[
  ['A new routine in the Practice library','Write with a little help gathers ten ideas where the site offers choices and you do the writing: next-note ideas, growing a phrase from three notes of your own, picking where you land, rhythm first, a vocal line that doesn’t copy the guitar, chords that flow, a random sketch you make your own, what comes after a chord, and stealing three notes from a fill. Set it up opens the right tool and panel, and the steps follow you there.'],
  ['How the voices move','Under the chord tray in Chord shapes, a fold shows each change: which notes stay, which move a half step or a step, and which jump, with smooth, some jumps or jumpy for each change (and back to the start when there are three or more). Press Smooth the voice leading and watch it change.']]},
 {v:'2026-11-20d',date:'20 Nov 2026',title:'Melody harmonizer: changing the key, safely',items:[
  ['Notes at the same time move too','Changing the Key moved your melody but left stacked notes and harmony-line notes behind, so 5+3+1 turned into 5+2+♭7. Now the whole stack moves with the melody.'],
  ['The shortest way','A new key moves your line by at most 6 semitones, so C to B goes down a half step instead of up a 7th, and a note right under Key and Scale says what happened.'],
  ['Undo for key and scale','↶ Undo (or Ctrl+Z, or the Undo in that note) now puts the key and your notes back, and undoes Scale changes and Find my key’s Use too.']]},
 {v:'2026-11-20c',date:'20 Nov 2026',title:'Melody harmonizer: Find my key',items:[
  ['Find my key','A new button under Key and Scale listens to your line and tells you which key it sits in, and why: how many notes fit, where it lands home, and for modes the note that gives them away (“the B, the bright 6, is what makes it Dorian rather than plain minor”). Use it changes the key and scale without moving a single note, so the degree numbers and chords follow your melody. A raised 7 counts as normal in minor.'],
  ['A gentle nudge','If you’ve tapped in a line and many of its notes fall outside the key you chose, a small card says which key they fit, with Use or Keep. Keep means it won’t ask again for that line.'],
  ['Very high notes no longer break the tab','A note too high to reach on the guitar (for example typed with an extra octave mark) used to stop the tab from drawing; it now just shows as out of reach.']]},
 {v:'2026-11-20b',date:'20 Nov 2026',title:'Fills & connections: Generate is where you need it',items:[
  ['✦ Generate fill sits in the composer','The Generate button had ended up at the bottom of the chord column, out of sight. It is now in Make it a phrase, right under the mood and settings, next to Randomize all and ← Previous idea (on a phone the bar stays at the bottom of the composer as you scroll). Challenge mode is back in the phrase notebook.'],
  ['Develop moves wait for a phrase','Mirror it, Reverse the middle and the other development moves stay greyed out until there is a phrase to develop, and their messages now show under the Generate button instead of inside the closed My studio box.'],
  ['Clearer How to use it','Pick chord A and chord B, pick a mood or a starting idea, press ✦ Generate fill, then Another idea → for more or develop the one you like. The empty “Choose a style” step in the chord column is gone, since style now lives in the composer.']]},
 {v:'2026-11-20a',date:'20 Nov 2026',title:'Your 19 Nov additions, brought into this studio',items:[
  ['Progression generator','A new page under Explore: random chord progressions in scale degrees from 28 harmonic families (pop loops, doo-wop, Andalusian, line cliché, neo-soul, pedal point, minor 2–5–1, ♭6–♭7–1 and more), 2–16 chords, 49 chord colours, any major, minor or mode. ↻ Swap any chord, show voice-led grips, save, then Connect it with a melody or Play it with the band.'],
  ['Chord tray in Chord shapes','Keep the exact shapes you choose (slash bass included) in a tray beside the search: reorder, remove, undo, ▶ Play the tray, Smooth the voice leading, or Connect them with a melody. It stays between visits.'],
  ['Musical Fill Studio','Fills & connections now has the full composer: 24 moods, 34 themes, 41 techniques, 53 guitarist influences, 20 rhythm feels, custom A/B grips with a saved grip bank, targets and landing controls, a phrase timeline and note editor, 16 development moves, endless “Another idea”, loop “Each repeat”, Randomize all with difficulty levels, a phrase notebook, and bigger tab numbers.'],
  ['Connect a whole progression','Write one continuous melody through the chord tray, the Progression generator or chords you type (Cmaj7 Am7 Dm9 G7(b9)); each fill starts where the last one landed, and the chords play under the line.'],
  ['Six new practice ideas','Turn your tray into one melody, connect a song’s changes, change one note at a time, one idea six ways, swap one chord, and from a random progression to a jam.']]},
 {v:'2026-11-10a',date:'10 Nov 2026',title:'Melody harmonizer: each option in a sentence, richer 3-part chords',items:[
  ['In short','“Why this works” now opens with one sentence that sums up the option: how it starts, where its colour comes from (borrowed chords, chords that lean into the next one, a moving or walking bass, a line cliché) and how it lands (“5 → 1, the strongest landing”, “♭7 → 1, the bright Beatles landing”, “4 → 1, the gentle Amen landing”, or a half cadence on 5).'],
  ['3-part harmony: choose the chord notes','Harmony line → 2 voices → From the chord has a new Chord notes choice: Root, 3, 5 (plain and settled), 3 & 7 (the two notes that say what kind of chord it is: the smooth shells of jazz and Bacharach) or Colours (the 9, 11 and 13 under your melody: dreamy, like Jobim, Joni Mitchell and Radiohead).'],
  ['Steadier chords under added harmony','Adding a harmony line no longer nudges the chords it was built from, so the voices always match the chords shown.']]},
 {v:'2026-11-09w',date:'9 Nov 2026',title:'Melody harmonizer: walking bass options',items:[
  ['Walking bass','Diatonic, Borrowed and Chromatic now include an option where the bass walks down (or up) by step under the whole line, with the chords chosen to fit it: C – G/B – Am – Am/G – F – C/E, the sound of Dear Prudence, While My Guitar Gently Weeps and A Whiter Shade of Pale (or the rising gospel and Motown walk-up). It still starts and lands home.'],
  ['Options say what they are','Special options are named next to the option number: “Option 3 of 6 · walking bass (down)”, “· line cliché” or “· follows your sequence”.']]},
 {v:'2026-11-09v',date:'9 Nov 2026',title:'Melody harmonizer: modes',items:[
  ['Four new scales','Scale now has Dorian (minor with a bright 6: Scarborough Fair, Eleanor Rigby, Oye Como Va), Phrygian (minor with a dark ♭2: Pyramid Song, flamenco), Lydian (major with a floating ♯4: film-score wonder) and Mixolydian (major with a bluesy ♭7: Norwegian Wood, Hey Jude’s coda). Diatonic options use only that mode’s chords (Dorian’s major 4, Mixolydian’s ♭7, Lydian’s major 2, Phrygian’s ♭2), and the other styles colour around them. The note pad and the neck show the mode’s notes, and saved lines remember it.']]},
 {v:'2026-11-09u',date:'9 Nov 2026',title:'Melody harmonizer: chords that move under long notes',items:[
  ['✂ Let chords move under long notes','A new button under Where chords fall splits every long note into tied pieces on the chord grid (every 2 beats, or every bar), so the harmony can change while the note rings on. The melody sounds exactly the same; the chords underneath recolour it, the way Jobim, Brian Wilson and Radiohead do. Undo puts it back. (For one note, Swap chord → ✂ still works.)']]},
 {v:'2026-11-09t',date:'9 Nov 2026',title:'Melody harmonizer: line clichés, new 3-part shapes, spread harmony',items:[
  ['Line clichés','When your melody walks down by semitones from the 1 (A G♯ G F♯) or up from the 5 (G G♯ A B♭), Borrowed, Chromatic and Jazz now offer the classic held-root cliché as one of the options: Am → Am(maj7) → Am7 → Am6 (Michelle, the bridge of Something), C → Cmaj7 → C7 → C6, or C → C+ → C6 → C7. The same moves can also happen in an inner voice under a different melody.'],
  ['Two new chord types','Minor-major 7 (Am(maj7), dark and dreamy) and the augmented 7 (G7♯5, its raised 5th pulls up into home, like Oh! Darling). They appear in Chromatic and Jazz and in Swap chord.'],
  ['More 3-part shapes','Harmony line → 2 voices → Fixed interval has two new shapes: 6th chords (a 4th and a 6th under every note, gliding first-inversion triads, a Beatles backing-vocal favourite) and Clusters (a 2nd and a 5th, the close rub of Joni Mitchell and Radiohead).'],
  ['Spread-out harmony','A new Spacing choice for 3-part harmony: Close keeps all three notes within an octave (This Boy, Because); Spread out moves the middle voice an octave away so the notes ring across the strings (Simon & Garfunkel, fingerpicked folk).']]},
 {v:'2026-11-09s',date:'9 Nov 2026',title:'Melody harmonizer: phrases, leaning notes and pop chord moves',items:[
  ['Every phrase gets a cadence','A long note or a rest in the middle of your melody now counts as the end of a phrase, and the harmony lands there: home on 1, or on the 5 chord when the note is 2, 5 or 7. Phrases can be any length, the way Bacharach writes them, and each new phrase starts close to home.'],
  ['Leaning notes (appoggiaturas)','A short note on the beat that steps onto a longer chord note can now sit outside the chord, the little rub the Beatles use in This Boy and In My Life. The chord card says so: “F leans onto E, the 3 of Cmaj7”.'],
  ['Pop chord moves','Outside Jazz, 1 → 5 and 4 → 1 are now as natural as the circle of 5ths, and a chord may hold for a second slot, so the plain options sound more like the Beatles, Paul Simon and folk songs and less like a chain of 2–5–1s.'],
  ['Less back and forth','Options no longer swing between the same two roots (C – G – C – G or B♭9 – C – B♭9 – C), and Jazz leans less on the ♭7 backdoor chord.']]},
 {v:'2026-11-09r',date:'9 Nov 2026',title:'Melody harmonizer: 4ths & clusters, steadier phrases',items:[
  ['4ths & clusters','A new chord-shape style (Chord shapes → 4ths & clusters) puts three notes under each melody note stacked in 4ths, or with a close 2nd rubbing inside, using the chord’s colour notes (9, 11, 13). It’s the floating, open sound of Joni Mitchell, David Crosby, Jobim and Radiohead, and many of the shapes use open strings.'],
  ['Phrases start home and end on a real cadence','Like the Beatles, Paul Simon and Jobim do when they reharmonise, the colour now goes in the middle of a phrase: the first chord is usually home (or close to it) and the last is home, or the 5 chord when the tune stops on 2 or 7 (like Ode to Joy). Jazz no longer opens on a chain of dominants, and lines never end on a diminished chord.'],
  ['Out-of-key notes get a chord that fits','When a melody note is outside the key (a C♯ in A minor, say), the harmonizer now borrows the nearest chord that holds it (A or A7) instead of clashing.'],
  ['Moving basses that go somewhere','Bass lines that keep walking in one direction are preferred over ones that wobble up and down, so the moving-bass options sound like real lines (Am – Am7/G – F – E).'],
  ['Fewer sus chords in Diatonic','The plain Diatonic options now save the sus chords for when the melody really sits on the 2 or 4, and a line only ends on a sus chord if its last note is the suspended note.']]},
 {v:'2026-11-09q',date:'9 Nov 2026',title:'Melody harmonizer: ringing colours and surprise landings',items:[
  ['Open strings that ring as colours','With Prefer open strings on, a high open string can now ring as a colour note (the 9, 6 or 11) on top of the chord, the shimmering, unresolved sound of Joni Mitchell, Nick Drake and Crosby. It’s used sparingly and never in the bass.'],
  ['Surprise landings','After the 5 chord, the harmonizer now likes to land somewhere unexpected some of the time: the 6 minor or the borrowed ♭6 (a deceptive cadence, like In My Life and Something).']]},
 {v:'2026-11-09p',date:'9 Nov 2026',title:'Melody harmonizer: the feeling on every chord card',items:[
  ['How each note feels','Every chord card now shows how the melody note feels over that chord (Warm, stable · Dreamy, delicate · Floating, unresolved…), the same families as Swap chord, so you can hear and read why a chord changes the mood.']]},
 {v:'2026-11-09o',date:'9 Nov 2026',title:'Melody harmonizer: counter-melody',items:[
  ['Counter-melody','Harmony line → Harmony from → Counter-melody writes a second line of its own under (or over) yours: it holds when your melody moves quickly, moves when your melody holds, prefers wide 6ths and 10ths so it has room, takes passing notes on short notes and moves against your line where it can, like the Canticle line in Scarborough Fair.']]},
 {v:'2026-11-09n',date:'9 Nov 2026',title:'Melody harmonizer: one note, new meanings',items:[
  ['Repeated notes get new meanings','When your melody repeats or holds the same note, the harmonizer now prefers chords that change what that note is (the 3, then the 7, then the 9…) and lets the bass step between them, the way Brian Wilson and Radiohead recolour a held note.'],
  ['Colour on long notes','In Borrowed, Chromatic and Jazz, long notes in the middle of a phrase lean towards being the major 7, 9, 6, 11 or 13 of the chord, the lush sound of Stevie Wonder, Jobim and Bacharach. Short notes stay simple.'],
  ['Smoother chord changes','Outside Diatonic, chords that share notes with the one before are preferred, so the harmony glides.'],
  ['Minor-key moves','Minor keys know the falling 1 → ♭7 → ♭6 → 5 (the Andalusian move) and the major 5 back home.'],
  ['Ringing open strings','With Prefer open strings on, shapes that keep the same open string ringing from chord to chord are preferred, like Nick Drake and Joni Mitchell.'],
  ['Solid first and last chords','The first and last chords now stay in root position unless you choose an open ending.']]},
 {v:'2026-11-09m',date:'9 Nov 2026',title:'Melody harmonizer: chords over other bass notes, lament basses, 2–5s, and 4× faster',items:[
  ['Chords over a different bass','Borrowed, Chromatic and Jazz now try chords over a bass note that isn’t in the chord: the 4 chord over the 5 (F/G, the soft “11” sound of Bacharach and Stevie Wonder), the 2 over the 5, the ♭7 over the 1 (a floating, modal home) and the 5 over the 4 (a lifting, Lydian sound).'],
  ['Lament basses','The bass can now step down under a chord that stays put (Am – Am/G – Am/F♯), the descending line of “While My Guitar Gently Weeps” and Elliott Smith’s “Waltz #2”.'],
  ['2–5s into any chord','Chromatic can now approach a chord of the key with its own 2 and 5, the way Stevie Wonder and Jobim lead into a chord.'],
  ['Much faster','Harmonizing a long line is about 4 times faster, so edits feel instant again.']]},
 {v:'2026-11-09l',date:'9 Nov 2026',title:'Melody harmonizer: chord cards you can read at a glance',items:[
  ['Melody notes by name','Each chord card now starts with the melody notes by name and degree (Melody E (3)), says what the note is in the chord (E is the 3 of Cmaj7) and which degree of the key the chord is on.'],
  ['Hover any dot','Hover a dot on any chord diagram to see the note, its degree in the key, its role in the chord and where it is played (C · 1 of the key · the root of Cmaj7 · A string fret 3). The little label under each diagram shows the melody note and degree too.']]},
 {v:'2026-11-09k',date:'9 Nov 2026',title:'Melody harmonizer: sequences, open endings, two chords under one note',items:[
  ['Chords that follow your sequences','When your melody repeats a figure a step (or more) higher or lower, one of the options now moves the chords with it, the way Stevie Wonder’s Overjoyed does. Look for the option that follows your sequence.'],
  ['Leave the ending open','New setting under Where chords fall: Ending → Leave it open. Instead of landing hard on 1, the last chord becomes a sus or added-9 home chord, the 4, the 6 or a borrowed chord: the unresolved endings of Joni Mitchell, Radiohead and Nick Drake.'],
  ['Two chords under one long note','In Swap chord, long notes get “✂ Change the chord halfway through this note”. The melody keeps ringing (tied) while a second chord comes in under it: one note, two meanings.'],
  ['Less back-and-forth','The harmonizer now avoids ping-ponging between the same two chords (C G C G…) when your melody keeps moving.']]},
 {v:'2026-11-09j',date:'9 Nov 2026',title:'Melody harmonizer: 3-part harmony and open triads',items:[
  ['3-part harmony','Harmony line → Voices → 2 voices gives every note two harmony notes: close triads from the key (the This Boy / Because sound), parallel shapes (major or minor triads, stacked 4ths, sus2) or notes from the chord. Put both voices below the melody, one above and one below, or both above. Every shape is checked to fit your hand on 3 strings.'],
  ['Open triads','A new way to play the chords: Open triads spread three notes wide across the strings (a low note, a middle note and the melody) so the chord rings like fingerpicked folk guitar.'],
  ['Smoother inner voices','Triads, 3rds & 6ths, fragments and open triads now pick shapes whose inner notes move as little as possible from chord to chord, keeping common notes where they are, the way a good vocal group or Brian Wilson voices a progression.']]},
 {v:'2026-11-09i',date:'9 Nov 2026',title:'Melody harmonizer: same note, different feeling, and a bass that moves',items:[
  ['Same note, different feeling','Swap chord now shows every chord that fits under the note, grouped by what the note becomes and how it feels: Home, Warm, Tender, Settled, Sweet, Dreamy, Soulful, Restless, Airy, Floating, Spacious, Shimmering, Lush, Uneasy, Tense and Clash. ★ marks the best fits with the chords either side. Tap one to hear it under your note.'],
  ['A bass that moves','The harmonizer now uses inversions (slash chords like G/B and C/E) when they let the bass walk by step under your melody, the way Brian Wilson and Elliott Smith do. In Swap chord you can also pick the bass yourself: root, 3, 5 or 7.'],
  ['Richer, smarter chords','Every style knows more: the minor 4 after the major 4 (In My Life, Creep), ♭6 → ♭7 → 1, the minor 5 brightening to major (Nude), an inner line sliding 1 → 7 → ♭7 → 6 inside a chord (Something), sus2 / sus4 / add9 colours when your note is the 2, 4 or 9, the floating 7sus4, minor 6, chromatic mediants and the dark ♭2. Your first options stay close to what they were; the extra variety shows up as you step through the options.'],
  ['Why this works names the move','The explanation under the chords now names what is happening: the bass walking, a line cliché, a borrowed chord, a chromatic mediant, a suspension resolving.'],
  ['☆ Save on the toolbar','Save is now on the toolbar next to Play. It saves your melody with its chords to My chord melodies (left column), even if you haven’t pressed Harmonize yet.']]},
 {v:'2026-11-09h',date:'9 Nov 2026',title:'Melody harmonizer: calmer Write & develop',items:[
  ['What do you want to do?','Open Write & develop and pick what you need in plain words (“I can sing it”, “My phrase sounds samey”, “It’s awkward to play”…) instead of guessing which of 8 tools it is. “← All ideas” takes you back.'],
  ['Grouped tools','The 8 tools sit in three groups: Get it in (Hum it, Rhythm first, Backing track), Grow it (Variations, Motif, Lead to a note) and Make it easy (Fingering, Versions).'],
  ['Tab and neck together','Write & develop now sits under the neck, so the tab and the neck you write with are right next to each other.']]},
 {v:'2026-11-09g',date:'9 Nov 2026',title:'Melody harmonizer: ideas for the next note',items:[
  ['Ideas on the neck','Tick “Ideas for the next note” above the neck. Up to 5 dashed rings show good next notes for the cursor, numbered best first, and the line under the neck says why: a step, the chord note on a strong beat, home (1), a note that resolves (7 → 1, 4 → 3), a step back after a leap, or the same move you made earlier in the line.'],
  ['Tap to add','Tap a ringed fret to add it at the cursor. The ideas update after every note.']]},
 {v:'2026-11-09f',date:'9 Nov 2026',title:'Melody harmonizer: play over your own recording, and hum your melody in',items:[
  ['Backing track','Write & develop → Backing track: bring in a recording of your song (MP3, WAV, M4A or a phone voice memo). It plays in time with your line, loops with it, and its waveform sits under the tab. It stays in this browser.'],
  ['Line it up','Click the waveform where bar 1 should be, drag the waveform under the tab, nudge it, or press Tap along: tap beat 1 and then every beat, and Guitar Lab sets where bar 1 is and measures the tempo (one click to match it).'],
  ['Hum it','Write & develop → Hum it: press Sing it now, wait for the count-in and sing or hum your melody. Guitar Lab hears the notes, snaps them to the key and the beat, and puts them in the best octave for guitar. No microphone? Bring in a voice memo instead.'],
  ['Check before adding','You see and hear what it heard first, then add it at the end, at the cursor, or as your whole line.']]},
 {v:'2026-11-09e',date:'9 Nov 2026',title:'Melody harmonizer: variations, motifs, leading to a note, whole-phrase fingering',items:[
  ['Variations','Write & develop → Variations: choose what can change (rhythm, pitches, ending, ornaments, register), how much, and what to keep. You get 4 versions of the phrase, each the same length so it drops straight in. Hear each one in place, then Use it or Add after.'],
  ['Develop a motif','Select 2–12 notes and open Motif: repeat it, move it up or down a step or a 3rd, turn it upside down, play it backwards, twice as slow or fast, answer it, extend it, or build a whole phrase from it.'],
  ['Lead to a note','Pick a note to aim for (a chord note, or tap any note on the neck), how long to take and the note value. You get a scale run, a chromatic approach, a surround (enclosure), an arpeggio and more, all landing on your note.'],
  ['Whole-phrase fingering','Fingering shows the same notes in different places on the neck: least moving, one position, along the strings, low with open strings, or higher up. Each card shows the path on a little neck; Use it moves every note at once.']]},
 {v:'2026-11-09d',date:'9 Nov 2026',title:'Real acoustic guitar, notes that ring over each other, rhythm first, versions, Helvetica',items:[
  ['A real acoustic guitar','The guitar is now recorded steel-string acoustic notes, not a synth. Notes bloom and fade like a real string, quiet notes are softer and darker, and there is a light room sound.'],
  ['Notes ring over each other','Drag the right edge of a note past the next ones: it keeps ringing while they play on other strings (the faint tail shows how long). Hold Shift while dragging to push the later notes along instead. “Let ring” in the toolbar (on by default) lets every note ring until its string is played again.'],
  ['Slide-in circle','Choose “Slide in from” and a circle appears on the note’s pitch curve: drag it to set when the slide lands. Pick how many frets it slides from.'],
  ['Tap the rhythm first','Write & develop → Rhythm first: press Start, wait for the count-in, tap the rhythm (Space, any key, or the pad; hold for long notes), press Done. Then tap the neck to give each “?” note its pitch. You can also copy a rhythm onto other notes.'],
  ['Versions A/B','Write & develop → Versions: save a version, change the line, save another, and flip between them, even while it plays. Rename or update them any time.'],
  ['Helvetica everywhere','Every letter on the site is Helvetica: menus, the Harmony map, tabs (a fixed-width Helvetica so the columns still line up), hover hints and drop-down lists.']]},
 {v:'2026-11-09c',date:'9 Nov 2026',title:'Melody harmonizer: shape bends, slides and vibrato',items:[
  ['Timing inside the note','Select a note with a bend, vibrato or slide: a little pitch curve appears under the techniques. Drag its dots to choose when the bend starts, how fast it rises, when it releases, when vibrato kicks in and when a slide goes.'],
  ['Vibrato feel','Set the vibrato depth (light to wide) and speed.'],
  ['Slide-in length','Quick, medium, long or very long slides into a note.'],
  ['You hear it exactly','Playback and every audition follow your timing, and the tab shows where the bend and vibrato start.']]},
 {v:'2026-11-09b',date:'9 Nov 2026',title:'Melody harmonizer: harmony line (double-stops)',items:[
  ['A second voice','Open “Harmony line” under the tab: 3rds, 4ths, 5ths, 6ths, octaves or 10ths in the key, a fixed interval, or notes from the chord underneath. Below or above, and an octave further away if you like.'],
  ['Moves smoothly','It can swap 3rds and 6ths to move less, and hold a note while the melody moves. Notes already ringing count as the second note.'],
  ['Only where you want it','Select a phrase and add it just there, skip short or passing notes, and remove it any time. Your melody never changes; lock it with 🔒 while you work on the harmony.'],
  ['Fits your hand','Every pair is on neighbouring strings within 4 frets. “⇄ Other position” shows the same notes somewhere else on the neck.']]},
 {v:'2026-11-09a',date:'9 Nov 2026',title:'Melody harmonizer: drag anything, every technique, real guitar sound',items:[
  ['Drag everything','Drag notes in time and across strings, stretch or trim either end, drag a box around several notes and move them together, Alt-drag to copy. No more choosing note lengths: new notes follow the last length you stretched.'],
  ['Zoom','− / + / Fit, Ctrl+scroll or pinch. The snap gets finer as you zoom in (or pick a grid, triplets or snap off).'],
  ['Every technique','Hammer-ons, pull-offs, slides, every kind of bend, vibrato, whammy, palm mute, dead and ghost notes, harmonics, tremolo, rakes, taps, grace notes, trills, fingering and a volume for each note.'],
  ['Neck you can drag','Drag a fret up onto the tab to drop a note exactly there, drag the selected note along the neck, see your whole line on the neck, or show the chord’s notes.'],
  ['Hear it for real','Plays with the Riff Vault’s guitar sound: from the cursor, looped sections (drag on the ruler), slower, with click and count-in, and it keeps playing while you edit.'],
  ['Chords, time and tuning','Drag chord changes in the lane above the tab, pick any time signature, tuning and capo, and send it all to the Riff Vault or bring a Vault tab in.']]},
 {v:'2026-11-08h',date:'8 Nov 2026',title:'Melody harmonizer: notes at the same time',items:[
  ['Stack notes','Click a note, press “＋ Add notes at the same time”, then tap frets on other strings: double-stops and chords right in your line. Or put the cursor on a note and tap (or type) a fret on another string.'],
  ['Let notes ring','Drag the end of a stacked note to let it ring on under the next notes, like a held bass note.'],
  ['Your notes are kept','Every arrangement keeps the notes you wrote and builds the chord around them (or plays them exactly as written). The chords picked fit all your notes, not just the melody.'],
  ['Which one is the melody','The bold box is the melody (the highest note by default). Click another note in the stack and press “Make this the melody” to change it.']]},
 {v:'2026-11-08g',date:'8 Nov 2026',title:'Melody harmonizer: one-click pull-offs',items:[
  ['Separate Pull-off button','Hammer-on and Pull-off are now their own buttons (shortcuts H and P).'],
  ['Adds the note for you','Click the last note and press Pull-off, Hammer-on, Slide or Tie: the next note is added on the same string, already joined. Tap the neck to change where it goes.'],
  ['Stays on the string','Changing a joined note on the neck keeps it on the same string, so the pull-off or slide still works.']]},
 {v:'2026-11-08f',date:'8 Nov 2026',title:'Melody harmonizer: hammer-ons, pull-offs, slides, bends and vibrato',items:[
  ['Choose the technique','Click a note on the tab. Under “Into the next note” pick Hammer-on (Pull-off when it goes down), Slide, Shift slide or Tie. Under “On this note” add Slide in, Slide out, Bend, Vibrato, Short or Accent.'],
  ['Drawn on the tab','Arcs with H or P, slide lines, bend arrows with ½ or full, and vibrato waves, like the Riff Vault.'],
  ['Heard and played right','Slides glide, hammer-ons and pull-offs aren’t picked, bends rise into the note and vibrato wobbles. Hammer-ons and slides keep the melody on one string in the chord shapes too.'],
  ['Shortcuts','With a note selected: H hammer-on, P pull-off, S slide, T tie, B bend, V vibrato.']
 ]},
 {v:'2026-11-08e',date:'8 Nov 2026',title:'Melody harmonizer: tap your melody on the neck',items:[
  ['Melody tab','Your line is now a tab timeline like the Riff Vault. Notes sit at their real times, gaps are rests, and arcs show ties and legato.'],
  ['Tap the neck','The neck under the tab shows your key’s scale degrees. Tap a fret to add that note at the cursor, or to change the selected note.'],
  ['Drag to edit','Drag a note to move it (up or down a string too), drag its end to change the length. Pick the length for new notes above the tab.'],
  ['Keys too','Click the tab and type fret numbers like in the Riff Vault. Arrows move the cursor, Delete removes a note, Ctrl+Z undoes. Typing degrees is still there under “Type it instead”.']
 ]},
 {v:'2026-11-08d',date:'8 Nov 2026',title:'Melody harmonizer: rests, ties, legato and where the melody sits',items:[
  ['Melody on top, middle or bottom','Under “How to play it”, choose where the melody sits in every shape. Each chord card also has a Melody here switch for single notes.'],
  ['Rests and silence','Press Rest on the pad, or type r (r:2 for two beats). Click a rest to change its length.'],
  ['Ties, legato, short and accent','Select a note for Tie, Legato, Short and Accent buttons, or type - ~ ! > after a note. Legato notes keep the shape down and show as h/p in the tab.'],
  ['More lengths','Quarter beats, triplets (:1/3), 2½, 6 and 8 beats, and lines up to 48 notes.']
 ]},
 {v:'2026-11-08c',date:'8 Nov 2026',title:'Melody harmonizer: a shape for every note',items:[
  ['Every note harmonized','Before, only the first note of each chord got a grip and the rest were single notes. Now every melody note gets its own shape, picked so your hand moves as little as possible.'],
  ['How to play it','Choose Smart mix, Full chords, Triads, Shells, 3rds & 6ths, Fragments or Bass + melody above the chord cards. First note only keeps the old way.'],
  ['Passing notes too','Notes that aren’t in the chord get a passing chord, the next chord early, or you hold the chord down and move only the melody.'],
  ['Pick any shape','Each chord card shows a small diagram for every note. Click one to hear it, and use ‹ › to try other shapes for that note.']
 ]},
""")
# Practice library: "Write with a little help" (Maddie 20 Nov: tools that help him write, not write it for him)
rep("{tab:'progGen'},'jam band backing random progression grips');\n","{tab:'progGen'},'jam band backing random progression grips');\n"+open(GLROOT+'/harm/practice-write.js',encoding='utf-8').read()+open(GLROOT+'/harm/practice-songflow.js',encoding='utf-8').read())
rep("['Pitch',['ear-sing','hz-sing']]]}];","['Pitch',['ear-sing','hz-sing']]]},\n {id:'helper',t:'Write with a little help',who:'Songwriters who want ideas to choose from, not finished parts',min:'15–20 min a day',days:[['A melody you steer',['wh-next-note','wh-rhythm','wh-cell']],['Where it lands',['wh-land','wh-steal']],['Chords that flow',['wh-smooth','wh-sketch','wh-what-next']],['Melody and chords together',['wh-melody-chords','wh-vocal']]],note:'Every idea here offers choices; the picking and changing is yours.'}];")
rep("if(go.open==='primer'){const p=$('primer');if(p){p.open=true;flash(p)}}","if(go.open==='primer'){const p=$('primer');if(p){p.open=true;flash(p)}}\n  for(const id of go.openD||[]){const d=$(id);if(d)d.open=true}\n  for(const [sel,txt] of go.tap||[]){await sleep(60);const r=D.querySelector(sel),bs=r?[...r.querySelectorAll('button')]:[];let b=null;for(const t of [].concat(txt)){b=bs.find(x=>x.textContent.includes(t));if(b)break}if(b)b.click()}\n  for(const id of go.check||[]){const c=$(id);if(c&&!c.checked)c.click()}\n  if(go.openD&&go.openD[0]){await sleep(80);const d=$(go.openD[0]);if(d)d.scrollIntoView({block:'start',behavior:'smooth'})}\n  else if(go.check&&go.check[0]){await sleep(80);const c=$(go.check[0]);if(c)c.scrollIntoView({block:'center',behavior:'smooth'})}")
# Find my key: help guide + search
rep("['harmonizer','Harmonize a melody (Melody harmonizer)',['","['harmonizer','Harmonize a melody (Melody harmonizer)',['Not sure of the key? Find my key (under Key and Scale) listens to your line and suggests the key and scale it sits in (major, minor or a mode), with the reason; Use it changes the key without moving any of your notes. If many of your notes fall outside the key you chose, a gentle note offers the key they fit. Choosing another Key yourself moves the whole line there the shortest way (stacked and harmony notes too); Undo puts the key and notes back, and works for Scale changes as well.','")
rep("harmonizer:'harmonizer melody harmonizer harmonize a melody chord melody arrange reharmonize","harmonizer:'harmonizer melody harmonizer harmonize a melody chord melody arrange reharmonize find my key which key detect key what key is my melody in")
# Key select: move the line the shortest way, take stacked and harmony notes along, say what happened, undoable
rep("$('hzKey').addEventListener('change',()=>{const K=+$('hzKey').value,d=K-hz.lastK;hz.notes.forEach(n=>{n.m+=d;while(n.m>84)n.m-=12;while(n.m<52)n.m+=12});hz.lastK=K;hzChanged()});",
 "$('hzKey').addEventListener('change',()=>{const K=+$('hzKey').value;let d=K-hz.lastK;d=((d+6)%12+12)%12-6;if(!d){hz.lastK=K;hzChanged();return}hzSnapshot(hz.lastK);hz.notes.forEach(n=>{const o=n.m;n.m+=d;while(n.m>84)n.m-=12;while(n.m<52)n.m+=12;const dd=n.m-o;(n.with||[]).forEach(e=>{e.m+=dd});if(n._m!=null)n._m+=dd});hz.lastK=K;hzChanged();if(hz.notes.length){const nm=$('hzKey').selectedOptions[0]?.textContent.trim()||'';const t=`Moved your line ${d>0?'up':'down'} ${Math.abs(d)} semitone${Math.abs(d)===1?'':'s'} into ${nm}.`;hzSay(t+' Undo puts it back; to keep the notes and only change the key, use Find my key.');hz.kfNote=t+' To keep your notes where they were, undo and use Find my key.';hzKfRender()}});")
# Find my key: box under Key / Scale
rep('<option value="mixolydian">Mixolydian (major with a bluesy ♭7)</option></select></label></div>','<option value="mixolydian">Mixolydian (major with a bluesy ♭7)</option></select></label></div>\n  <div id="hzKeyFind" class="hzKF" aria-live="polite"></div>')

open(p,'w',encoding='utf-8').write(s)
print('ok',len(s))
