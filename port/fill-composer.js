
/* Guitar Lab's phrase composer. Original motifs, target-led voice leading,
   rhythm and fingering are generated together; no song transcriptions. */
;(function(root){'use strict';
const mod=(n,m=12)=>(n%m+m)%m,clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),uniq=a=>[...new Set(a)];
const pcNames=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const degreeNames=['1','♭2','2','♭3','3','4','♯4','5','♭6','6','♭7','7'];
const midiName=(m,context)=>{const sharp=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'],flat=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'];const relative=context?mod(Number(context.key)+(context.mode==='minor'?3:0)):null,names=relative===null?pcNames:[1,2,4,6,7,9,11].includes(relative)?sharp:flat;return names[mod(m)]+(Math.floor(m/12)-1)};
const rngFor=seed=>{let n=(seed>>>0)||1;return()=>{n+=0x6D2B79F5;let t=n;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
const choose=(a,r)=>a[Math.floor(r()*a.length)];
const moods=[
 ['wistful','Wistful','A falling answer, a little suspension and room to linger.',{forms:['sigh','answer','neighbour'],space:.68,gate:.8,curve:'fall',tension:.18}],
 ['warm','Warm','Gentle chord tones, close intervals and soft, rounded endings.',{forms:['answer','hook','arch'],space:.4,gate:.88,curve:'arch',tension:.08}],
 ['hopeful','Hopeful','An upward thought that settles rather than keeps climbing.',{forms:['rise','arch','sequence'],space:.35,gate:.8,curve:'rise',tension:.12}],
 ['tender','Tender','Small gestures, quiet attacks and a vulnerable resolution.',{forms:['neighbour','sigh','hook'],space:.78,gate:.82,curve:'fall',tension:0}],
 ['dreamy','Dreamy','Ringing colours, suspended motion and an unhurried contour.',{forms:['pedal','arch','suspension'],space:.6,gate:1.2,curve:'arch',tension:.18}],
 ['soulful','Soulful','A vocal-shaped hook with a little push and pull.',{forms:['answer','hook','turn'],space:.5,gate:.83,curve:'arch',tension:.18}],
 ['bluesy','Bluesy','Repeated calls, bent approaches and an answer with character.',{forms:['hook','answer','sigh'],space:.6,gate:.85,curve:'fall',tension:.3}],
 ['playful','Playful','Short replies, lifted accents and a small surprise.',{forms:['question','sequence','turn'],space:.3,gate:.58,curve:'arch',tension:.15}],
 ['dark','Dark','A low register, descending thought and a restrained attack.',{forms:['fall','sigh','pedal'],space:.58,gate:.9,curve:'fall',tension:.25,register:'low'}],
 ['tense','Tense','A close approach or enclosure makes the arrival count.',{forms:['enclosure','suspension','climb'],space:.3,gate:.72,curve:'rise',tension:.65}],
 ['triumphant','Triumphant','A clear upward gesture and a confident, sustained landing.',{forms:['rise','arch','sequence'],space:.25,gate:.92,curve:'rise',tension:.12}],
 ['restless','Restless','Displaced accents and a repeating idea that keeps changing.',{forms:['sequence','question','angular'],space:.25,gate:.62,curve:'arch',tension:.4}],
 ['meditative','Meditative','A repeating anchor, long tones and patient movement.',{forms:['pedal','hook','neighbour'],space:.85,gate:1.12,curve:'flat',tension:0}],
 ['bittersweet','Bittersweet','A bright opening answered by a softer downward line.',{forms:['answer','arch','sigh'],space:.6,gate:.9,curve:'arch',tension:.22}],
 ['nostalgic','Nostalgic','A familiar shape, said twice, with a softer second time.',{forms:['sentence','period','echo'],space:.55,gate:.9,curve:'fall',tension:.12}],
 ['yearning','Yearning','Reaching upward, holding on, then letting go.',{forms:['suspension','rise','breath'],space:.5,gate:1,curve:'rise',tension:.28}],
 ['mysterious','Mysterious','Unexpected colours, a low start and an unresolved middle.',{forms:['inversion','pedalhigh','zigzag'],space:.55,gate:.95,curve:'flat',tension:.45,register:'low'}],
 ['laidback','Laid back','Few notes, behind the beat, nothing to prove.',{forms:['breath','answer','hook'],space:.8,gate:.78,curve:'fall',tension:.1}],
 ['uplifting','Uplifting','A gospel-style lift: rising steps and a full, warm landing.',{forms:['rise','motifladder','period'],space:.35,gate:.92,curve:'rise',tension:.2}],
 ['cinematic','Cinematic','Wide intervals, long notes and a sense of scale.',{forms:['arpsweep','octave','breath'],space:.5,gate:1.15,curve:'arch',tension:.15}],
 ['groovy','Groovy','A rhythmic cell that locks in and then twists.',{forms:['hook','zigzag','sequence'],space:.3,gate:.55,curve:'flat',tension:.25}],
 ['lonely','Lonely','A single voice, a lot of air and a quiet arrival.',{forms:['breath','sigh','echo'],space:.88,gate:1.05,curve:'fall',tension:.08}],
 ['floating','Floating','Ringing colours that hover before they settle.',{forms:['pedalhigh','arpsweep','suspension'],space:.6,gate:1.25,curve:'arch',tension:.2,register:'high'}],
 ['urgent','Urgent','Dense, driving and pointed straight at B.',{forms:['run','climb','motifladder'],space:.12,gate:.6,curve:'rise',tension:.4}]
].map(([id,name,description,recipe])=>({id,name,description,...recipe}));
const forms=[
 ['auto','Let the mood choose','Choose an appropriate phrase structure each time.'],
 ['answer','Call & answer','State a short idea, leave a breath, then change its ending.'],
 ['hook','Repeat & develop','A recognisable three-note hook returns with a new resolution.'],
 ['sigh','Falling sigh','Lean above a stable note, then soften down into it.'],
 ['neighbour','Step away & return','Leave a note by a step, return, then turn toward B.'],
 ['arch','Rise, peak & settle','One high point gives the phrase a beginning, middle and end.'],
 ['valley','Dip & recover','A lower middle section makes the arrival feel lifted.'],
 ['rise','Lift into B','A rising thought, with a step or turn before the final note.'],
 ['fall','Descend into B','A falling contour that stops on an intentional note.'],
 ['question','Question & reply','An open first thought gets a shorter, firmer answer.'],
 ['sequence','Sequence a cell','Move a small melodic cell through the scale.'],
 ['turn','Turn around a note','An upper and lower neighbour decorate one anchor.'],
 ['enclosure','Circle the target','Approach the final note from opposite sides.'],
 ['suspension','Delay the resolution','Hold a step above the destination, then let it fall.'],
 ['pedal','Anchor & wander','Return to an anchor between moving melody notes.'],
 ['climb','Build the tension','A gradual climb and a small release at the destination.'],
 ['cascade','Flowing cascade','A descending figure in overlapping three-note cells.'],
 ['angular','Wide leap, small reply','Answer a distinctive leap with a close, singable turn.'],
 ['bassreply','Bass answers melody','A melody phrase answered by a lower-register voice.'],
 ['contrary','Contrary lines','A melody and bass move in different directions.'],
 ['crosspick','Crosspicked chord song','An arpeggiated chord fragment becomes a melody.'],
 ['sentence','Idea, repeat, extend','Say a short idea, repeat it, then let it run on into B.'],
 ['period','Question, then the same question answered','Two halves that start alike; the second one closes.'],
 ['echo','Idea and its echo','A short idea, then the same idea an octave away.'],
 ['inversion','Idea and its mirror','The answer turns the opening upside down.'],
 ['zigzag','Zigzag climb','Up two, back one: a saw-tooth line that steadily travels.'],
 ['pedalhigh','High anchor','A high note keeps returning above a moving line.'],
 ['trill','Shake, then resolve','Alternate two neighbouring notes, then break away into B.'],
 ['motifladder','Motif up a ladder','A three-note cell restated on higher and higher steps.'],
 ['pentroll','Pentatonic roll','Rolling three-note groups through a pentatonic shape.'],
 ['run','Scale run into B','One continuous run that arrives right on the change.'],
 ['arpsweep','Arpeggio sweep','Sweep up through the chord, then step down to B.'],
 ['octave','Octave displacement','Some notes jump an octave to make a plain line sing.'],
 ['breath','One long note, short reply','Say one note and let it ring; answer with a quick turn into B.'],
 ['guide','Guide-tone line','Thirds and sevenths only: the line that outlines the changes.']
].map(([id,name,description])=>({id,name,description}));
const techniques=[
 ['blend','Musical blend','Melody','Let the phrase choose its ornaments.'],
 ['voice','Voice-leading','Melody','Guide tones, shared notes and close arrivals.'],
 ['chromatic','Approaches & enclosures','Melody','Brief chromatic notes resolve by a semitone.'],
 ['legato','Hammer-ons & pull-offs','Melody','Small groups on the same string.'],
 ['slides','Slides & position shifts','Melody','Move into a note along the string.'],
 ['bends','Vocal bends','Melody','Bend to an actual target pitch.'],
 ['arpeggio','Arpeggio connections','Melody','Hear the chord inside the line.'],
 ['embellish','Neighbours & turns','Melody','Decorate an anchor, then leave it.'],
 ['double','Moving thirds','Harmony','A close second voice under the melody.'],
 ['sixths','Moving sixths','Harmony','A wider, singing two-note texture.'],
 ['fourths','Open fourths','Harmony','Open pairs with a consonant final arrival.'],
 ['movingds','Hold one, move one','Harmony','One finger rings while its neighbour changes.'],
 ['octaves','Octave melody','Harmony','A single melody doubled below.'],
 ['triads','Triad fragments','Harmony','Three-note fragments with melodic top notes.'],
 ['shells','Guide-tone shells','Harmony','A melody with the chord’s defining inner voice.'],
 ['pedal','Pedal & melody','Accompanied','One anchor keeps returning beneath the phrase.'],
 ['fs','Thumb & melody','Accompanied','A quiet bass supports a separate top line.'],
 ['ct','Country sixths & thumb','Accompanied','Singing sixths over alternating bass.'],
 ['wk','Walking bass','Accompanied','Low notes lead into B while upper notes respond.'],
 ['counterpoint','Two moving voices','Accompanied','Bass and melody have separate directions.'],
 ['campanella','Ringing string changes','Accompanied','Move between strings so tones overlap.'],
 ['rhythm','Rhythmic hook','Character','Repeat a small idea with deliberate accents.'],
 ['jz','Swinging chord-tone line','Character','Swing, close approaches and guide-tone arrivals.'],
 ['bl','Blues conversation','Character','Repeated calls, blue notes and bent replies.'],
 ['ns','Soul chord ornaments','Character','Double-stops, inner movement and legato.'],
 ['diminished','Diminished approach','Harmony','A brief diminished collection aims at B.'],
 ['secondary','Dominant approach to B','Harmony','The dominant of B gives the ending a pull.'],
 ['crosspick','Crosspicked fragments','Accompanied','Broken chord notes across several strings.'],
 ['harmonics','Natural harmonic chimes','Character','Real nodes at frets 5, 7 and 12; a smaller pitch pool.'],
 ['ornate','Trills & grace notes','Melody','Quick grace notes and short trills decorate the longer notes.'],
 ['sweep','Sweep arpeggios','Melody','One chord tone per string, swept in one direction.'],
 ['stringskip','String-skipping intervals','Melody','Wider intervals by skipping a string; a more open line.'],
 ['walkup','Chromatic walk into B','Melody','The last notes walk chromatically into the target.'],
 ['guidetone','Guide-tone line','Melody','Thirds and sevenths carry the line from chord to chord.'],
 ['tenths','Tenths with a skipped string','Harmony','A wide, warm interval pair across a skipped string.'],
 ['spread','Spread triads','Harmony','Triad tones spread across non-neighbouring strings.'],
 ['dyadslides','Sliding double-stops','Harmony','Two-note shapes that slide into place.'],
 ['chordmelody','Chord melody','Accompanied','Fuller chords under the melody on the strong beats.'],
 ['roll','Banjo-style rolls','Accompanied','Ringing notes on other strings roll between the melody notes.'],
 ['oblique','Pedal-steel bends','Character','One note holds while its neighbour bends against it.'],
 ['pentseq','Pentatonic sequences','Character','Three- and four-note pentatonic groups moving through the shape.']
].map(([id,name,family,description])=>({id,name,family,description}));
/* Profiles are collections of musical decisions, not transcribed artist licks. */
const profiles=[
 ['own','Your own voice','A balanced melodic starting point.',{}],
 ['gilmour','David Gilmour','Space, an expressive approach and one sustained high point.',{forms:['sigh','arch'],art:'bends',rhythm:'spacious',leap:5,space:.75}],
 ['bb','B.B. King','A short repeated call and a vocal answer.',{forms:['hook','answer'],art:'bends',rhythm:'triplet',palette:'blues',space:.7}],
 ['srv','Stevie Ray Vaughan','A blues cell, triplet propulsion and a firm landing.',{forms:['sequence','answer'],art:'mixed',rhythm:'triplet',palette:'blues',leap:7}],
 ['mayer','John Mayer','A small soul hook with a relaxed, syncopated reply.',{forms:['hook','answer'],art:'legato',rhythm:'pocket',texture:'thirds',space:.5}],
 ['hendrix','Jimi Hendrix','Chord fragments with one voice moving inside them.',{forms:['neighbour','turn'],art:'legato',texture:'moving',rhythm:'syncopated'}],
 ['mayfield','Curtis Mayfield','Sweet upper voices, graceful sixths and a gentle response.',{forms:['answer','rise'],texture:'sixths',rhythm:'pocket',art:'slides'}],
 ['knopfler','Mark Knopfler','A conversational motif, displaced accents and clean space.',{forms:['question','hook'],rhythm:'syncopated',art:'mixed',space:.55}],
 ['drake','Nick Drake','Ringing voices and suspended folk colours, here in standard tuning.',{forms:['pedal','suspension'],texture:'fingerstyle',rhythm:'lilt',art:'legato',space:.6}],
 ['simon','Paul Simon','A melodic bass response under a syncopated top line.',{forms:['bassreply','answer'],texture:'counterpoint',rhythm:'lilt',space:.4}],
 ['taylor','James Taylor','Gentle inner movement and a connected fingerpicked phrase.',{forms:['neighbour','answer'],texture:'fingerstyle',art:'legato',rhythm:'song'}],
 ['atkins','Chet Atkins','Alternating thumb bass and a clear upper melody.',{forms:['answer','hook'],texture:'alternating',rhythm:'straight',space:.3}],
 ['emmanuel','Tommy Emmanuel','A melody that speaks over a steady, quieter thumb.',{forms:['answer','arch'],texture:'alternating',art:'mixed',rhythm:'song'}],
 ['travis','Merle Travis','A repeating thumb pulse with short, syncopated treble answers.',{forms:['hook','question'],texture:'alternating',rhythm:'syncopated',space:.35}],
 ['watson','Doc Watson','An acoustic melody, clear pulse and direct chord-tone ending.',{forms:['rise','answer'],texture:'fingerstyle',palette:'majorPent',rhythm:'straight'}],
 ['rice','Tony Rice','Crosspicked chord fragments and a fluid acoustic response.',{forms:['crosspick','cascade'],texture:'crosspick',art:'picked',rhythm:'straight',leap:7}],
 ['wes','Wes Montgomery','A compact swinging hook doubled in octaves.',{forms:['hook','sequence'],texture:'octaves',rhythm:'swing',art:'slides'}],
 ['pass','Joe Pass','A chord-tone melody answered by compact harmonic voices.',{forms:['answer','bassreply'],texture:'shells',rhythm:'swing',tension:.35}],
 ['django','Django Reinhardt','An arpeggiated opening and a chromatic closing turn.',{forms:['crosspick','turn'],rhythm:'swing',art:'picked',palette:'harmonicMinor',leap:9,tension:.35}],
 ['christian','Charlie Christian','A clear swinging motif that outlines the changing chord.',{forms:['hook','sequence'],rhythm:'swing',art:'picked',space:.4}],
 ['green','Grant Green','A repeated rhythmic idea with economical chord-tone movement.',{forms:['hook','question'],rhythm:'pocket',palette:'minorPent',art:'picked'}],
 ['benson','George Benson','A vocal-shaped swing line and an ornamented resolution.',{forms:['answer','turn'],rhythm:'swing',art:'mixed',tension:.3}],
 ['metheny','Pat Metheny','A lyrical arch, a wider interval and a stepwise answer.',{forms:['arch','angular'],leap:9,art:'mixed',space:.5}],
 ['lage','Julian Lage','An open interval, a developed motif and a clear acoustic touch.',{forms:['angular','answer'],leap:9,art:'picked',texture:'shells',space:.55}],
 ['ford','Robben Ford','Develop a short hook, then give its final note harmonic purpose.',{forms:['hook','sequence'],rhythm:'pocket',art:'mixed',tension:.35}],
 ['carlton','Larry Carlton','Guide-tone direction, a singing turn and a little chromatic colour.',{forms:['answer','enclosure'],art:'mixed',rhythm:'pocket',tension:.35}],
 ['johnson','Eric Johnson','Pentatonic cells that climb and fall into a clear destination.',{forms:['cascade','sequence'],palette:'majorPent',art:'legato',rhythm:'sixteenths',leap:9}],
 ['beck','Jeff Beck','Pitch inflection, a sustained note and an understated reply.',{forms:['sigh','question'],art:'bends',rhythm:'spacious',space:.75,leap:7}],
 ['santana','Carlos Santana','A sustained melodic arch with a warm Dorian colour.',{forms:['arch','rise'],palette:'dorian',art:'bends',space:.55}],
 ['paco','Paco de Lucía','A close Phrygian colour and a nimble descending response.',{forms:['cascade','answer'],palette:'phrygian',rhythm:'sixteenths',art:'picked'}],
 ['gilberto','João Gilberto','A quiet bass voice and a lightly displaced chord response.',{forms:['answer','bassreply'],texture:'shells',rhythm:'bossa',space:.6}],
 ['asato','Mateus Asato','A singing upper line, legato turns and close double-stops.',{forms:['arch','turn'],texture:'thirds',art:'legato',rhythm:'syncopated'}],
 ['sharkey','Isaiah Sharkey','Moving inner voices and a chromatic soul-flavoured answer.',{forms:['neighbour','enclosure'],texture:'moving',art:'legato',rhythm:'pocket',tension:.4}],
 ['lettieri','Mark Lettieri','A tight motif, clipped accents and rhythmic displacement.',{forms:['hook','question'],texture:'fourths',rhythm:'funk',art:'picked',space:.35}],
 ['mckee','Andy McKee','A ringing top line with a separate bass response.',{forms:['arch','contrary'],texture:'counterpoint',art:'legato',rhythm:'lilt'}],
 ['holdsworth','Allan Holdsworth','Wide connected intervals followed by a small resolution.',{forms:['angular','arch'],art:'legato',palette:'melodicMinor',leap:12,tension:.3}],
 ['greenwood','Jonny Greenwood','An angular repeated cell and an unsettled middle.',{forms:['angular','pedal'],texture:'fourths',rhythm:'displaced',leap:9,tension:.45}],
 ['martinTaylor','Martin Taylor','A top melody with independent moving inner and bass voices.',{forms:['contrary','answer'],texture:'counterpoint',rhythm:'swing',art:'mixed'}],
 ['teeple','Cole Teeple','A chord that stays put while the top strings sing a small melody.',{forms:['pedalhigh','neighbour','answer'],texture:'chordmelody',art:'legato',rhythm:'lilt',space:.55}],
 ['frusciante','John Frusciante','Sparse double-stops, a hammered colour and a lot of feel.',{forms:['breath','hook'],texture:'sixths',art:'legato',rhythm:'syncopated',space:.6}],
 ['rodgers','Nile Rodgers','Clipped, bright chord stabs and a rhythmic answer.',{forms:['hook','zigzag'],texture:'triads',art:'picked',rhythm:'funk',space:.3}],
 ['wong','Cory Wong','Tight sixteenth-note hooks with clean chord fragments.',{forms:['hook','sequence'],texture:'spread',art:'picked',rhythm:'funk',space:.25}],
 ['henson','Tim Henson','Hybrid-picked arpeggios and wide, bright intervals.',{forms:['arpsweep','zigzag'],texture:'roll',art:'legato',rhythm:'sixteenths',leap:12}],
 ['nito','Ichika Nito','Ringing extended colours and gentle, flowing legato.',{forms:['pedalhigh','arpsweep'],texture:'ringing',art:'legato',rhythm:'lilt',palette:'lydian'}],
 ['trucks','Derek Trucks','A vocal slide-like line with long, singing approaches.',{forms:['sigh','arch'],art:'slides',rhythm:'spacious',palette:'mixolydian',space:.6}],
 ['albertKing','Albert King','Few notes, big bends and a lot of space.',{forms:['breath','hook'],art:'bends',rhythm:'spacious',palette:'blues',space:.8}],
 ['burrell','Kenny Burrell','A relaxed blues-jazz line with bluesy turns.',{forms:['answer','turn'],rhythm:'swing',palette:'majorBlues',art:'mixed',tension:.3}],
 ['martino','Pat Martino','Long minor lines and steady, flowing eighth notes.',{forms:['run','sequence'],rhythm:'swing',palette:'dorian',art:'picked',space:.15}],
 ['cropper','Steve Cropper','A short, perfectly placed double-stop answer.',{forms:['question','hook'],texture:'sixths',art:'slides',rhythm:'pocket',space:.55}],
 ['frisell','Bill Frisell','Plain notes, unusual intervals and lots of air.',{forms:['inversion','breath'],texture:'fourths',rhythm:'spacious',leap:9,space:.7,tension:.35}],
 ['tuttle','Molly Tuttle','Crosspicked rolls with a bright bluegrass drive.',{forms:['pentroll','crosspick'],texture:'crosspick',art:'picked',rhythm:'straight',palette:'majorPent'}],
 ['buckingham','Lindsey Buckingham','Fingerpicked rolls with a melody poking through.',{forms:['answer','pentroll'],texture:'roll',art:'picked',rhythm:'syncopated'}],
 ['prince','Prince','Funky chord pushes, then a soaring held note.',{forms:['hook','breath'],texture:'triads',art:'bends',rhythm:'push',tension:.3}]
].map(([id,name,description,recipe])=>({id,name,description,...recipe}));
const palettes=[['auto','Follow the key'],['major','Major scale'],['minor','Natural minor'],['majorPent','Major pentatonic'],['minorPent','Minor pentatonic'],['blues','Minor blues'],['dorian','Dorian'],['mixolydian','Mixolydian'],['lydian','Lydian'],['phrygian','Phrygian'],['harmonicMinor','Harmonic minor'],['melodicMinor','Melodic minor'],['majorBlues','Major blues'],['bebopDominant','Bebop dominant'],['bebopMajor','Bebop major'],['lydianDominant','Lydian dominant'],['phrygianDominant','Phrygian dominant'],['altered','Altered'],['wholeTone','Whole tone'],['diminished','Half-whole diminished'],['hirajoshi','Hirajoshi (Japanese pentatonic)'],['locrian','Locrian'],['chord','Chord tones only'],['chromatic','Chromatic approaches']];
const scaleSteps={major:[0,2,4,5,7,9,11],minor:[0,2,3,5,7,8,10],majorPent:[0,2,4,7,9],minorPent:[0,3,5,7,10],blues:[0,3,5,6,7,10],dorian:[0,2,3,5,7,9,10],mixolydian:[0,2,4,5,7,9,10],lydian:[0,2,4,6,7,9,11],phrygian:[0,1,3,5,7,8,10],harmonicMinor:[0,2,3,5,7,8,11],melodicMinor:[0,2,3,5,7,9,11],majorBlues:[0,2,3,4,7,9],bebopDominant:[0,2,4,5,7,9,10,11],bebopMajor:[0,2,4,5,7,8,9,11],lydianDominant:[0,2,4,6,7,9,10],phrygianDominant:[0,1,4,5,7,8,10],altered:[0,1,3,4,6,8,10],wholeTone:[0,2,4,6,8,10],diminished:[0,1,3,4,6,7,9,10],hirajoshi:[0,2,3,7,8],locrian:[0,1,3,5,6,8,10]};
const rhythms=[['auto','Let the mood / influence choose'],['song','Singing phrase'],['straight','Even eighths'],['syncopated','Offbeat conversation'],['pocket','Soul pocket'],['sixteenths','Sixteenth-note flow'],['triplet','Triplet groups'],['swing','Swing eighths'],['spacious','Long thought, short reply'],['dotted','Dotted gesture'],['lilt','Acoustic lilt'],['bossa','Bossa-style displacement'],['funk','Clipped funk hook'],['displaced','Displaced repeating cell'],['shuffle','Shuffle · long-short triplets'],['hemiola','Hemiola · groups of three'],['clave','Clave · 3-2 placement'],['push','Pushes · notes arrive early'],['halftime','Half-time · wide and heavy'],['gallop','Gallop · one long, two short'],['quartertrip','Quarter-note triplets']];
const textures=[['auto','Follow technique / influence'],['single','One singing line'],['thirds','Melody in thirds'],['sixths','Melody in sixths'],['fourths','Open fourths'],['octaves','Octave melody'],['moving','Hold one, move one'],['triads','Three-note fragments'],['shells','Guide-tone fragments'],['fingerstyle','Melody + bass'],['alternating','Alternating thumb'],['pedal','Drone + melody'],['counterpoint','Two moving voices'],['crosspick','Broken chord fragments'],['ringing','Ringing string changes'],['tenths','Tenths across a skipped string'],['spread','Spread triads'],['chordmelody','Chord melody'],['roll','Banjo-style rolls'],['oblique','Hold above, bend below']];
const presets=[
 ['Wistful acoustic',{mood:'wistful',artist:'drake',form:'answer',tech:'fs',texture:'fingerstyle',count:'8',space:'65',bpm:'78'}],
 ['A small idea, beautifully answered',{mood:'tender',artist:'own',form:'hook',tech:'voice',count:'6',space:'75',bpm:'72'}],
 ['Soulful chord conversation',{mood:'soulful',artist:'mayer',form:'answer',tech:'movingds',count:'8',rhythm:'pocket',bpm:'84'}],
 ['Sweet moving sixths',{mood:'warm',artist:'mayfield',tech:'sixths',count:'7',art:'slides',bpm:'88'}],
 ['Slow vocal blues',{mood:'bluesy',artist:'bb',tech:'bl',count:'6',form:'answer',rhythm:'triplet',space:'70',bpm:'68'}],
 ['A hook with a jazz ending',{mood:'soulful',artist:'ford',tech:'chromatic',form:'hook',count:'8',approach:'enclose',bpm:'92'}],
 ['Swinging octaves',{mood:'playful',artist:'wes',tech:'octaves',form:'sequence',count:'8',rhythm:'swing',bpm:'108'}],
 ['Thumb and singing melody',{mood:'hopeful',artist:'emmanuel',tech:'fs',texture:'alternating',count:'9',bpm:'92'}],
 ['Dreamlike ringing colours',{mood:'dreamy',artist:'own',tech:'campanella',texture:'ringing',form:'suspension',count:'7',palette:'lydian',bpm:'74'}],
 ['Dark descending line',{mood:'dark',artist:'own',tech:'voice',form:'fall',register:'low',count:'7',bpm:'76'}],
 ['Open acoustic intervals',{mood:'bittersweet',artist:'lage',tech:'shells',form:'angular',count:'8',bpm:'86'}],
 ['Counterpoint sketch',{mood:'warm',artist:'martinTaylor',tech:'counterpoint',form:'contrary',count:'8',bars:'2',bpm:'94'}],
 ['A quiet bossa answer',{mood:'tender',artist:'gilberto',tech:'shells',rhythm:'bossa',count:'7',bpm:'96'}],
 ['Restless repeating shape',{mood:'restless',artist:'greenwood',tech:'fourths',form:'angular',rhythm:'displaced',count:'9',bpm:'102'}],
 ['Flowing pentatonic cells',{mood:'hopeful',artist:'johnson',tech:'legato',form:'cascade',count:'12',rhythm:'sixteenths',bars:'2',bpm:'96'}],
 ['Bluegrass crosspicking',{mood:'playful',artist:'rice',tech:'crosspick',form:'crosspick',count:'10',bars:'2',rhythm:'straight',bpm:'104'}],
 ['Suspension, then release',{mood:'tense',artist:'carlton',tech:'chromatic',form:'suspension',approach:'above',count:'8',bpm:'82'}],
 ['One low voice, one high voice',{mood:'meditative',artist:'simon',tech:'counterpoint',form:'bassreply',bars:'2',count:'8',bpm:'76'}],
 ['Static chord, singing top line',{mood:'warm',artist:'teeple',tech:'chordmelody',form:'pedalhigh',count:'8',rhythm:'lilt',bpm:'80'}],
 ['Guide tones through the change',{mood:'soulful',artist:'own',tech:'guidetone',form:'guide',count:'6',rhythm:'song',bpm:'84'}],
 ['Spread triads, slow and wide',{mood:'cinematic',artist:'own',tech:'spread',form:'arpsweep',count:'6',bars:'2',rhythm:'halftime',bpm:'70'}],
 ['Tenths that sing',{mood:'nostalgic',artist:'own',tech:'tenths',form:'period',count:'7',rhythm:'lilt',bpm:'82'}],
 ['Banjo-style roll',{mood:'hopeful',artist:'buckingham',tech:'roll',form:'answer',count:'6',bars:'2',rhythm:'straight',bpm:'96'}],
 ['Pedal-steel country bend',{mood:'lonely',artist:'own',tech:'oblique',form:'sigh',count:'5',art:'bends',rhythm:'spacious',bpm:'72'}],
 ['Chromatic walk-up',{mood:'urgent',artist:'own',tech:'walkup',form:'run',count:'8',rhythm:'straight',bpm:'100'}],
 ['Trills and grace notes',{mood:'playful',artist:'own',tech:'ornate',form:'trill',count:'8',rhythm:'song',bpm:'88'}],
 ['Shuffle blues answer',{mood:'bluesy',artist:'albertKing',tech:'bl',form:'breath',count:'6',rhythm:'shuffle',bpm:'84'}],
 ['Hemiola pentatonic',{mood:'restless',artist:'johnson',tech:'pentseq',form:'pentroll',count:'9',rhythm:'hemiola',bars:'2',bpm:'92'}],
 ['Clave conversation',{mood:'groovy',artist:'own',tech:'voice',form:'sentence',count:'7',rhythm:'clave',bars:'2',bpm:'100'}],
 ['Echo an octave down',{mood:'nostalgic',artist:'own',tech:'voice',form:'echo',count:'8',bars:'2',rhythm:'song',bpm:'84'}],
 ['Mirror image',{mood:'mysterious',artist:'frisell',tech:'stringskip',form:'inversion',count:'8',rhythm:'spacious',bpm:'76'}],
 ['Sweep and settle',{mood:'triumphant',artist:'henson',tech:'sweep',form:'arpsweep',count:'8',rhythm:'sixteenths',bpm:'90'}],
 ['Funky pushes',{mood:'groovy',artist:'prince',tech:'rhythm',form:'hook',count:'7',rhythm:'push',bpm:'98'}],
 ['Sliding double-stops',{mood:'soulful',artist:'cropper',tech:'dyadslides',form:'question',count:'6',rhythm:'pocket',bpm:'86'}]
].map(([name,settings])=>({name,settings}));
const cells={sentence:[0,2,1,0,2,1,3,2],period:[0,1,2,1,0,1,-1,0],echo:[2,1,0,1,2,1,0,1],inversion:[0,2,3,1,0,-2,-3,-1],zigzag:[0,2,1,3,2,4,3,5],pedalhigh:[4,0,4,1,4,2,4,1],trill:[0,1,0,1,0,1,0,-1],motifladder:[0,1,2,1,2,3,2,3],pentroll:[0,1,2,1,2,3,2,3],octave:[0,1,2,1,0,2,1,0],breath:[0,0,1,0,2,1,0,0],answer:[0,2,1,0,2,1,-1,0],hook:[0,0,2,1,0,0,2,-1],sigh:[1,0,0,2,1,0,-1,0],neighbour:[0,1,0,-1,0,2,1,0],arch:[0,1,3,4,3,2,1,0],valley:[0,-1,-3,-2,-1,1,2,0],rise:[0,1,2,1,3,4,3,4],fall:[4,3,2,3,1,2,1,0],question:[0,2,1,3,0,2,1,0],sequence:[0,2,1,1,3,2,2,4],turn:[0,1,0,-1,0,2,1,0],enclosure:[0,2,1,0,2,1,-1,0],suspension:[0,1,2,1,1,1,1,0],pedal:[0,2,0,3,0,1,0,2],climb:[0,1,2,3,2,3,4,3],cascade:[4,3,2,3,2,1,2,1],angular:[0,4,3,2,1,4,3,2],bassreply:[0,2,1,0,-3,-2,-1,0],contrary:[0,1,3,2,4,3,2,1],crosspick:[0,2,4,2,1,3,4,2]};
const defaults={mood:'wistful',artist:'own',form:'auto',tech:'voice',texture:'auto',palette:'auto',scaleRoot:'key',scaleNotes:'strict',rhythm:'auto',art:'auto',count:8,bars:1,meter:'4',space:55,tension:15,ornament:45,variation:50,register:'auto',motion:'balanced',target:'any',approach:'auto',launch:'auto',minFret:0,maxFret:17,strings:'all',open:'allow',stretch:4,reach:5,placement:'auto',bassLevel:45,touch:20,motif:'',feature:'off',featureAt:'.5'};
function parseMotif(text,key=0,mode='major',max=4){
 const words=String(text||'').trim().split(/[\s,]+/).filter(Boolean);if(words.length>max)return{error:'Use up to four seed notes; the composer will develop them into a longer phrase.'};const notes=[];
 for(const word of words){const m=word.match(/^([b#♭♯]?)([1-7])('?)$/);if(!m)return{error:'Write seed notes as scale degrees, for example 3 2 1, b3, #4 or 1\'.'};const steps=m[1]?scaleSteps.major:scaleSteps[mode]||scaleSteps.major,iv=steps[+m[2]-1]+(/[b♭]/.test(m[1])?-1:/[#♯]/.test(m[1])?1:0);notes.push({pc:mod(key+iv),iv,octave:m[3]?12:0})}
 return{notes};
}
function chordPcs(c){return new Set((c.pcs||c.customPcs||[]).map(p=>mod(p)))}
/* Open-string embellishments: the line leans on notes the open strings can play, and the fingering lets them ring. */
const openFeature=c=>c.open==='feature'&&c.tech!=='harmonics',openSet=c=>new Set(c.tuning||[40,45,50,55,59,64]),OPEN_STR=['low E','A','D','G','B','high E'];
function chordNotes(c,tuning){return c.frets.map((f,s)=>f===null?null:{m:tuning[s]+f,s,f}).filter(Boolean)}
function normalise(raw){const c={...defaults,...raw};for(const k of ['count','bars','space','tension','ornament','variation','minFret','maxFret','stretch','reach','bassLevel','touch'])c[k]=Number(c[k]);c.count=clamp(Math.round(c.count),3,24);c.bars=clamp(Math.round(c.bars),1,4);c.minFret=clamp(Math.round(c.minFret),0,24);c.maxFret=clamp(Math.round(c.maxFret),0,24);return c}
function notePool(c,tuning,tech){
 let strings=c.strings==='top3'?[3,4,5]:c.strings==='middle'?[1,2,3,4]:c.strings==='low'?[0,1,2]:/^s[0-5]$/.test(c.strings)?[+c.strings[1]]:[0,1,2,3,4,5];
 let notes=[];for(const s of strings)for(let f=c.minFret;f<=c.maxFret;f++){
  if(c.open==='avoid'&&f===0)continue;
  if(tech==='harmonics'){if([5,7,12].includes(f))notes.push({s,f,m:tuning[s]+(f===5?24:f===7?19:12),harmonic:true});}
  else notes.push({s,f,m:tuning[s]+f});
 }
 return notes;
}
function pitchLadder(pcs,min=28,max=100){let out=[];for(let m=min;m<=max;m++)if(pcs.has(mod(m)))out.push(m);return out}
function nearIndex(list,m){let best=0;for(let i=1;i<list.length;i++)if(Math.abs(list[i]-m)<Math.abs(list[best]-m))best=i;return best}
function targets(c,B,from,to,pool){
 const actual=chordPcs(B),top=Math.max(...chordNotes(B,c.tuning).map(n=>n.m));let pcs=actual;
 if(c.target==='top')return uniq(pool.filter(n=>n.m===top).map(n=>n.m));
 if(c.target==='bass'){const low=Math.min(...chordNotes(B,c.tuning).map(n=>n.m));return uniq(pool.filter(n=>n.m===low).map(n=>n.m));}
 if(c.target==='r')pcs=new Set([B.r]);
 else if(c.target.startsWith('pc:'))pcs=new Set([+c.target.slice(3)]);
 else if(c.target.startsWith('iv:'))pcs=new Set([mod(B.r+(+c.target.slice(3)))]);
 else if(c.target==='3')pcs=new Set([...(B.third!=null?[mod(B.r+B.third)]:[])]);
 else if(c.target==='5')pcs=new Set([...(B.fifth!=null?[mod(B.r+B.fifth)]:[])]);
 else if(c.target==='7')pcs=new Set([...(B.seventh!=null?[mod(B.r+B.seventh)]:[])]);
 const center=c.register==='low'?50:c.register==='middle'?62:c.register==='high'?76:top;
 return uniq(pool.filter(n=>pcs.has(mod(n.m))).map(n=>n.m)).sort((a,b)=>Math.abs(a-center)-Math.abs(b-center)).slice(0,5);
}
function timing(c,profile,mood,random,form){
 const feel=c.rhythm==='auto'?(profile.rhythm||(c.tech==='jz'?'swing':c.tech==='bl'?'triplet':mood.id==='bluesy'?'triplet':'song')):c.rhythm;
 const pulse=Number(c.meter)||4,trip=['triplet','shuffle','quartertrip'].includes(feel)||c.meter==='2',sub=trip?3:4,total=c.bars*pulse,slots=Math.round(total*sub),N=c.count;
 let first=c.placement==='pickup1'?slots-sub:c.placement==='pickup2'?slots-2*sub:c.placement==='start'?0:Math.max(0,slots-Math.max(N+2,Math.ceil(N*1.6)));
 if(feel==='hemiola'&&c.placement==='auto')first=Math.max(0,Math.min(first,slots-3*(N-1)-sub));
 if(slots-first<N-1)return {error:N+' melody attacks do not fit this pickup. Use fewer notes, a longer phrase, or an earlier start.'};
 let remaining=slots-first-(N-1),weights=[];
 for(let i=0;i<N-1;i++){
  let w=1;
  if(['song','pocket','syncopated','bossa','funk','displaced','lilt'].includes(feel))w=[2,1,1,3,1,2,1][i%7];
  if(feel==='spacious')w=i===Math.floor((N-1)/2)-1?9:i%3===0?3:1;
  if(feel==='dotted')w=i%2===0?3:1;
  if(feel==='shuffle')w=i%2?1:2;
  if(feel==='quartertrip')w=2;
  if(feel==='clave')w=[3,3,4,2,4][i%5];
  if(feel==='halftime')w=[4,2,4,2][i%4];
  if(feel==='gallop')w=[2,1,1][i%3];
  if(feel==='push')w=[2,1,1,3][i%4];
  if(['answer','question','bassreply'].includes(form)&&i===Math.floor(N/2)-1)w+=3+c.space/15;
  if(form==='hook'&&i%3===2)w+=2+c.space/25;
  weights.push(w);
 }
 const gaps=Array(N-1).fill(1);
 if(feel==='hemiola'&&remaining>=2*(N-1)){gaps.fill(3);gaps[Math.floor((N-1)/2)]+=remaining-2*(N-1);remaining=0}
 // Distribute available grid positions according to a phrase rhythm, preserving the downbeat.
 while(remaining-->0){let best=-Infinity,ix=0;weights.forEach((w,i)=>{const v=w/(gaps[i]+.5)+(random()-.5)*.12;if(v>best){best=v;ix=i}});gaps[ix]++}
 /* S2 (13 Dec 2026, Simple fills): a rhythm you can hear come back, and a breath where the genre breathes. The line repeats a
    2- or 3-note rhythm cell with long and short notes in it (long-short-short, long-short, short-short-long...), the way a
    player repeats a figure; in genres that breathe, the gap after the first statement grows by half a beat or more so the
    answer comes after a breath. Only for genre fills (c.cellRhythm); Detailed keeps its own rhythm. */
 let cell=null,breathAt=-1;
 if(c.cellRhythm&&N>=4&&(c.placement||'auto')==='auto'&&!['hemiola','clave','quartertrip','gallop'].includes(feel)){
  const n=N-1,CELLS=sub===3?[[2,1],[1,2],[2,1,3],[1,1,4]]
   :['funk','sixteenths'].includes(feel)?[[1,1,2],[2,1,1],[1,2,1],[3,1]]
   :['spacious','halftime'].includes(feel)?[[4,2],[6,2],[4,2,2],[2,4]]
   :feel==='swing'?[[2,2,4],[4,2,2],[4,2],[2,4]]
   :feel==='bossa'?[[3,3,2],[3,1],[2,3,3]]
   :feel==='straight'?[[2,2,4],[4,2,2],[2,1,1],[4,2],[2,4]]
   :feel==='dotted'?[[3,1]]
   :[[2,1,1],[3,1],[1,1,2],[3,3,2],[2,4]];
  const breathes=!['funk','jazz','spanish'].includes(String(c.cellRhythm)),fits=[];
  for(const cl of CELLS){const L=cl.length;if(2*L>n)continue;
   // each statement is the whole cell; between statements a joining gap (the cell's longest), and the middle joint is the breath;
   // when that does not fit the bars, the same cell without the breath, then without the joins
   const J=Math.max(...cl);
   for(const way of ['breath','joins','plain']){if(way==='breath'&&!breathes)continue;
    const g=[],joins=[];
    if(way!=='plain'&&2*L+1<=n)while(g.length<n){for(const v of cl)if(g.length<n)g.push(v);if(g.length<n){joins.push(g.length);g.push(J)}}
    else if(way==='plain')for(let i=0;i<n;i++)g.push(cl[i%L]);
    else continue;
    const b=way==='breath'&&joins.length?joins[Math.floor((joins.length-1)/2)]:-1;
    if(way==='breath'&&b<0)continue;
    if(b>=0)g[b]+=2;
    const sum=g.reduce((x,y)=>x+y,0);if(sum<=slots){fits.push({cl,g,b,sum});break}}}
  const best=fits.some(f=>f.b>=0)?fits.filter(f=>f.b>=0):fits;
  if(best.length){const pick=best[Math.floor(random()*best.length)];cell=pick.cl;breathAt=pick.b;pick.g.forEach((v,i)=>gaps[i]=v);first=slots-pick.sum}
 }
 let pos=first,beats=[pos/sub];for(const g of gaps){pos+=g;beats.push(pos/sub)}
 /* swing moves an off-beat 8th late, but not when a 16th follows it inside the same beat: that left a 1/12-beat flam (21 Dec 2026, fills audit) */
 if(feel==='swing'){const b0=beats.slice();beats=b0.map((b,i)=>i===N-1?b:Math.abs(mod(b,1)-.5)<.02&&!(b0[i+1]!=null&&b0[i+1]<Math.floor(b+.02)+1-.02)?b+1/6:b)}
 if(!cell&&['syncopated','bossa','funk','displaced','pocket'].includes(feel))for(let i=1;i<N-1;i++){
  const shift=feel==='bossa'?[0,.25,0,-.25][i%4]:i%3===1?.25:0;
  beats[i]=clamp(beats[i]+shift,beats[i-1]+1/sub,beats[i+1]-1/sub);
 }
 if(feel==='push'&&!cell)for(let i=1;i<N-1;i++){const b=beats[i];if(Math.abs(b-Math.round(b))<.01&&b-.5>beats[i-1]+.2)beats[i]=b-.5}
 if(beats.some((b,i)=>i>0&&b<=beats[i-1]+.001))return{error:'This rhythm needs more space. Increase the phrase length or reduce melody attacks.'};
 const space=c.space/100,gate=clamp(mood.gate-space*.3+(feel==='halftime'?.15:0),.36,1.3);
 /* a short note still speaks (21 Dec 2026, fills audit): the gate never cuts a note below about a fifth of a beat (95–125 ms at funk tempos) unless the next note comes sooner */
 const durs=beats.map((b,i)=>{if(i===N-1)return Math.max(.75,pulse/3);const io=beats[i+1]-b;return Math.max(.08,io*(feel==='funk'?.48:gate),Math.min(io*.85,.19))});
 // the breath: the note before it lets go at least half a beat before the answer starts
 if(breathAt>=0)durs[breathAt]=Math.min(durs[breathAt],Math.max(.08,beats[breathAt+1]-beats[breathAt]-.5));
 /* the push (18 Dec 2026, fills plan S4): where the genre anticipates the change (bossa, pop, soul, gospel; funk and neo-soul by a 16th), the landing note
    arrives that much before chord B and is held into it; a 'push' feel nearly always does it; never with a swing feel or your own tapped landing */
 let pushed=0;if(c.anticipate&&!c.exactEnds&&feel!=='swing'&&N>2){const a=c.anticipate;if(random()<(feel==='push'?.85:(c.anticipateP??.4))){
  /* the whole phrase moves that much earlier when it can (its rhythm stays as it is), else only the landing when there is room */
  if(beats[0]-a>=-1e-9){beats=beats.map(b=>+(b-a).toFixed(4));durs[N-1]+=a;pushed=a}
  else if(beats[N-1]-a>beats[N-2]+Math.max(1/sub,.25)){beats[N-1]=+(beats[N-1]-a).toFixed(4);durs[N-1]+=a;pushed=a}}}
 return {beats,durs,land:total,feel,pulse,cell,breath:breathAt>=0,pushed};
}
function candidateLine(c,A,B,available,scale,profile,mood,form,R,random,variation){
 const N=c.count,ap=chordPcs(A),bp=chordPcs(B),pitches=uniq(available.map(n=>n.m)),inPal=m=>scale.has(mod(m))||(!c.strictScale&&(ap.has(mod(m))||bp.has(mod(m))));let finals=targets(c,B,A,B,available);
 /* exactEnds (6 Dec 2026, Simple view, My chords): land on a note you tapped for B, the exact pitch (the one the landing rule wants when it is there) */
 if(c.exactEnds){const g=uniq(chordNotes(B,c.tuning).map(n=>n.m)).filter(m=>pitches.includes(m)),want=g.filter(m=>finals.some(x=>mod(x)===mod(m)));finals=want.length?want:g}
 if(!finals.length)return null;
 if(c.strictScale&&!c.exactEnds&&['any','top','bass'].includes(String(c.target))){const inS=finals.filter(m=>scale.has(mod(m)));if(inS.length)finals=inS}
 /* flow (7 Dec 2026, Simple fills plan S2): with the register left to the chords, the line lands within a 4th of the top of chord B's shape
    (so the chord that follows sounds like where the line arrived, not an octave away) and leaves from within a 4th of chord A's top voice */
 const finalsAll=finals.slice();
 if(c.register==='auto'&&!c.exactEnds){const bTop=Math.max(...chordNotes(B,c.tuning).map(n=>n.m)),nearF=finals.filter(m=>Math.abs(m-bTop)<=5);if(nearF.length)finals=nearF}
 const openF=openFeature(c),openM=openSet(c),openFinals=openF?finals.filter(m=>openM.has(m)):[];
 let target=openFinals.length&&variation%3!==2?openFinals[(variation+Math.floor(random()*openFinals.length))%openFinals.length]:finals[(variation+Math.floor(random()*finals.length))%finals.length],sourceNotes=chordNotes(A,c.tuning),center=c.register==='low'?50:c.register==='middle'?62:c.register==='high'?76:Math.max(...sourceNotes.map(n=>n.m));
 /* c.closeNotes (15 Dec 2026, genre fills, fills plan S3): a closing lick into chord B, semitones from B's root (or the key), the last one the landing note;
    the line's last notes play it exactly, ending on the landing note */
 const closeK=c.closeNotes?.length&&!c.exactEnds?c.closeNotes.length:0,closeAt=i=>closeK>0&&i>=N-closeK&&i<N-1,closeWant=i=>target+c.closeNotes[i-(N-closeK)]-c.closeNotes[closeK-1];
 if(closeK&&N<closeK+2)return null;
 let starts=pitches.filter(m=>ap.has(mod(m))&&Math.abs(m-center)<=10);
 const keySteps=scaleSteps[c.keyMode]||scaleSteps.major;
 if(c.launch==='top')starts=pitches.filter(m=>m===Math.max(...sourceNotes.map(n=>n.m)));
 else if(c.launch==='bass')starts=pitches.filter(m=>m===Math.min(...sourceNotes.map(n=>n.m)));
 else if(c.launch==='r')starts=pitches.filter(m=>mod(m)===A.r);
 else if(c.launch.startsWith('key:'))starts=pitches.filter(m=>mod(m)===mod(c.key+keySteps[+c.launch.slice(4)]));
 else if(c.launch.startsWith('m:'))starts=pitches.filter(m=>m===+c.launch.slice(2));
 if(c.strictScale&&c.launch==='auto'){const inS=starts.filter(m=>scale.has(mod(m)));if(inS.length)starts=inS}
 if(c.seedNotes?.length){const first=c.seedNotes[0];starts=(c.launch==='auto'?pitches:starts).filter(m=>mod(m)===first.pc&&Math.abs(m-center-first.octave)<=12)}
 /* 20 Dec 2026: an opening lick starts where all of its notes are on the neck and the line still has room to reach the landing note from its last one */
 if(c.seedOpen&&c.seedNotes?.length){const f0=c.seedNotes[0],l0=c.seedNotes.at(-1),lp=c.motion==='smooth'?5:c.motion==='bold'?12:profile.leap||7,room=(N-1-c.seedNotes.length)*lp-1,on=starts.filter(s0=>c.seedNotes.every(n=>pitches.includes(s0+(n.iv-f0.iv)+(n.octave-f0.octave)))),ok=on.filter(s0=>Math.abs(s0+(l0.iv-f0.iv)+(l0.octave-f0.octave)-target)<=room);if(ok.length)starts=ok;else if(on.length){starts=on;
  /* ...and when no start lets it, the landing note moves an octave (or to another note of the chord) so the line can reach it from the lick's last note
     (3 Jan 2027 recheck: a pop hook said twice ended a 9th or an octave from the landing and leapt there, 65 67 69 72 65 67 69 72 62 60) */
  const endOf=s0=>s0+(l0.iv-f0.iv)+(l0.octave-f0.octave),alt=finalsAll.filter(t=>!closeK&&on.some(s0=>Math.abs(endOf(s0)-t)<=room)).sort((a,b)=>(mod(a)!==mod(target))-(mod(b)!==mod(target))||Math.abs(a-target)-Math.abs(b-target));
  if(alt.length){target=alt[0];const ok2=on.filter(s0=>Math.abs(endOf(s0)-target)<=room);if(ok2.length)starts=ok2}}}
 if(c.exactEnds)starts=uniq(chordNotes(A,c.tuning).map(n=>n.m)).filter(m=>pitches.includes(m));
 if(!starts.length)return null;
 if(c.register==='auto'&&c.launch==='auto'&&!c.exactEnds&&(!c.seedNotes?.length||c.seedOpen)){const near=starts.filter(m=>Math.abs(m-center)<=5);if(near.length)starts=near}
 starts.sort((a,b)=>Math.abs(a-center)-(openF&&openM.has(a)?5:0)-(Math.abs(b-center)-(openF&&openM.has(b)?5:0)));const start=starts[(variation+Math.floor(random()*Math.min(4,starts.length)))%Math.min(4,starts.length)];
 /* the opening lick's first note is this start note, so the two lick rules below (a rub on a beat, a note outside the chord on a beat that does not step into a chord note) apply to it too (22 Dec 2026) */
 if(c.seedOpen&&c.seedNotes?.length>1&&!ap.has(mod(start))&&Math.abs(R.beats[0]-Math.round(R.beats[0]))<.04){const nx=c.seedNotes[1];if((R.durs[0]>=.45&&[1,-1].some(d=>ap.has(mod(start+d))))||!ap.has(mod(start+(nx.iv-c.seedNotes[0].iv)+(nx.octave-c.seedNotes[0].octave))))return null}
 let ladder=pitchLadder(new Set(c.strictScale?[...scale]:[...scale,...ap,...bp])),si=nearIndex(ladder,start),ti=nearIndex(ladder,target),cell=cells[form]||cells.answer;
 const tension=c.palette==='chord'?0:Math.max(c.palette==='chromatic'?.55:0,c.tension/100),approach=c.approach==='auto'?(c.strictScale?'step':form==='enclosure'?'enclose':form==='suspension'?'above':c.tech==='walkup'?(variation%2?'above':'below'):c.tech==='chromatic'||c.tech==='jz'?'enclose':'step'):c.approach;
 let beam=[{line:[start],cost:0}];const wide=['echo','octave'].includes(form)||c.tech==='stringskip'||c.bassFunk/* the funk octave bass jumps an octave (1 Jan 2027) */,maxLeap=Math.max(wide?12:0,c.motion==='smooth'?5:c.motion==='bold'?12:profile.leap||7);
 const guideOf=ch=>{const r=ch.r,g=new Set();if(ch.third!=null)g.add(mod(r+ch.third));if(ch.seventh!=null)g.add(mod(r+ch.seventh));if(g.size<2&&ch.fifth!=null)g.add(mod(r+ch.fifth));if(!g.size)chordPcs(ch).forEach(x=>g.add(x));return g};
 const walkDir=variation%2?-1:1;
 for(let i=1;i<N;i++){
  const phase=i/(N-1),ci=Math.floor(i*cell.length/N),offset=cell[Math.min(cell.length-1,ci)],firstOffset=cell[0];
  let desired;
  if(['hook','answer','question','sequence','pedal','turn','neighbour','sentence','period','echo','inversion','zigzag','pedalhigh','trill','motifladder','pentroll','octave','breath'].includes(form)){
   const shift=form==='sequence'?Math.floor(i/3):form==='motifladder'?Math.floor(i/3):0;
   desired=ladder[clamp(si+offset-firstOffset+shift,0,ladder.length-1)];
   if(form==='echo'&&i>=Math.floor(N/2)&&i<N-2)desired+=desired>66?-12:12;
   if(form==='octave'&&i%3===1&&i<N-2)desired+=desired>70?-12:12;
   if(i>=N-3)desired=desired*(1-(i-(N-3))/3)+target*((i-(N-3))/3);
  }else{
   let arc=form==='arch'?Math.sin(phase*Math.PI)*4:form==='valley'?-Math.sin(phase*Math.PI)*4:form==='angular'?(i%4===1?5:0):form==='climb'?phase*3:0;
   if(form==='sigh')arc=Math.max(0,2-phase*5);
   if(form==='fall'||form==='cascade')arc=(1-phase)*3;
   if(form==='rise')arc=-(1-phase)*2;
   if(form==='arpsweep')arc=phase<.6?phase/.6*5:5*(1-phase)/.4;
   if(form==='run'||form==='guide')arc=0;
   desired=ladder[clamp(Math.round(si+(ti-si)*phase+arc+(variation%3-1)),0,ladder.length-1)];
  }
  /* 20 Dec 2026: after an opening lick the line carries on from its last note and eases back to the planned shape over three notes */
  if(c.seedOpen&&c.seedNotes?.length&&i>=c.seedNotes.length&&i<N-1){const f0=c.seedNotes[0],l0=c.seedNotes.at(-1),end=start+(l0.iv-f0.iv)+(l0.octave-f0.octave),w=Math.min(1,(i-c.seedNotes.length+1)/3);desired=end+(desired-end)*w}
  let options=i===N-1?[target]:pitches.filter(m=>Math.abs(m-desired)<=7&&inPal(m));
  /* c.seedOpen (genre fills' opening lick, 14 Dec 2026): the seed notes open the line, then it goes its own way (no restating) */
  if(c.seedNotes?.length&&i<N-2&&!(c.seedOpen&&i>=c.seedNotes.length)){const motif=c.seedNotes[i%c.seedNotes.length],want=start+(motif.iv-c.seedNotes[0].iv)+(motif.octave-c.seedNotes[0].octave);if(i<c.seedNotes.length){options=pitches.filter(m=>m===want)}else{desired=want+(form==='sequence'?Math.floor(i/c.seedNotes.length)*2:0);options=pitches.filter(m=>Math.abs(m-desired)<=4&&inPal(m))}}
  if(c.palette==='chord'&&i<N-1)options=options.filter(m=>(c.harmony==='anticipate'&&phase>.65?bp:ap).has(mod(m)));
  if((c.tech==='arpeggio'||c.tech==='crosspick'||form==='crosspick'||c.tech==='sweep'||(form==='arpsweep'&&phase<.6))&&i<N-1)options=options.filter(m=>(phase>.65?bp:ap).has(mod(m)));
  if((c.tech==='guidetone'||form==='guide')&&i<N-1){const g=guideOf(phase>.6?B:A),near=pitches.filter(m=>g.has(mod(m))&&Math.abs(m-desired)<=7);if(near.length)options=near}
  if(c.tech==='walkup'&&i>=N-4&&i<N-1){const w=pitches.filter(m=>m===target-walkDir*(N-1-i));if(w.length)options=w}
  if(c.seedShape?.length&&!c.seedNotes?.length&&i<c.seedShape.length&&i<N-2){const want=start+c.seedShape[i],near=pitches.filter(m=>Math.abs(m-want)<=1&&(scale.has(mod(m))||(!c.strictScale&&ap.has(mod(m))))).sort((a,b)=>Math.abs(a-want)-Math.abs(b-want));if(near.length)options=near.slice(0,2)}
  if(c.tech==='diminished'&&i>Math.floor(N/2)&&i<N-1)options=pitches.filter(m=>[0,3,6,9].includes(mod(m-(B.r-1)))&&Math.abs(m-desired)<9);
  if(c.tech==='secondary'&&i>Math.floor(N/2)&&i<N-1)options=pitches.filter(m=>[0,4,7,10].includes(mod(m-(B.r+7)))&&Math.abs(m-desired)<9);
  if(i===N-2&&!closeAt(i)&&approach!=='free'&&!(c.tech==='walkup'&&options.length===1&&Math.abs(options[0]-target)===1)){
   let close=pitches.filter(m=>approach==='below'?m===target-1:approach==='above'?m===target+1||m===target+2:approach==='enclose'?Math.abs(m-target)===1:Math.abs(m-target)>0&&Math.abs(m-target)<=2&&inPal(m));
   if(c.palette==='chord')close=close.filter(m=>ap.has(mod(m))||bp.has(mod(m)));
   if(close.length)options=close;else if(c.approach!=='auto'&&c.approach!=='free')return null;
  }
  if(i===N-3&&!closeAt(i)&&approach==='enclose'&&c.palette!=='chord')options=uniq([...options,...pitches.filter(m=>m===target+1||m===target+2)]);
  if(tension>.3&&i<N-2&&i%4===2)options=uniq([...options,...pitches.filter(m=>Math.abs(m-desired)<=2)]);
  /* 20 Dec 2026: a genre fill's opening lick (c.seedOpen, up to 5 notes for a bebop line) is the lick itself, so its notes stand even where the technique would pick others (guide tones, chord tones, a diminished run) */
  if(c.seedNotes?.length&&i<c.seedNotes.length){const motif=c.seedNotes[i],want=start+(motif.iv-c.seedNotes[0].iv)+(motif.octave-c.seedNotes[0].octave);options=c.seedOpen?pitches.filter(m=>m===want):options.filter(m=>m===want);
   /* ...but in a rhythm where none of its notes that rub a half step against chord A sits on a beat for an 8th or longer (the bebop rule: chord notes on the beats); the next rhythm is tried instead */
   if(c.seedOpen&&!ap.has(mod(want))&&[1,-1].some(d=>ap.has(mod(want+d)))&&Math.abs(R.beats[i]-Math.round(R.beats[i]))<.04&&R.durs[i]>=.45)return null
   /* ...and a lick note outside chord A on a beat must step straight into a chord note: the G-run's 2 → ♭3 → 3 puts the 2 off the beat so ♭3 → 3 lands on it (22 Dec 2026) */
   if(c.seedOpen&&!ap.has(mod(want))&&Math.abs(R.beats[i]-Math.round(R.beats[i]))<.04){const nx=c.seedNotes[i+1];if(nx&&!ap.has(mod(start+(nx.iv-c.seedNotes[0].iv)+(nx.octave-c.seedNotes[0].octave))))return null}}
  if(c.feature!=='off'&&i===clamp(Math.round((N-1)*Number(c.featureAt)),1,N-2)){const pc=c.feature.startsWith('key:')?mod(c.key+keySteps[+c.feature.slice(4)]):mod(Number(c.feature.replace('pc:','')));options=(c.seedNotes?.length&&i<c.seedNotes.length?options:pitches).filter(m=>mod(m)===pc&&Math.abs(m-desired)<=12)}
  // a chosen scale holds for the inner notes too (tension colours, guide tones, walk-ups and approach chords included) whenever an in-scale choice exists
  if(c.strictScale&&i<N-1){const f=options.filter(inPal);if(f.length)options=f}
  if(closeAt(i))options=pitches.filter(m=>m===closeWant(i));
  /* a closing-lick note outside chord A that falls on a beat must step into the next lick note, and that one must belong to chord A or be the landing; else
     try another rhythm (25 Dec 2026, fills plan S8: the blues-scale fall and the ♭3 → 3 → 1 curl put a ♭6 or a ♭3 of chord A on the beat and then leapt) */
  if(closeAt(i)&&!ap.has(mod(closeWant(i)))&&Math.abs(R.beats[i]-Math.round(R.beats[i]))<.04){const nx=i+1===N-1?target:closeWant(i+1);if(Math.abs(nx-closeWant(i))>2||!(i+1===N-1||ap.has(mod(nx))))return null}
  if(!options.length)return null;
  options=options.sort((a,b)=>Math.abs(a-desired)-Math.abs(b-desired)).slice(0,14);
  let next=[];
  for(const p of beam)for(const m of options){
   const prev=p.line.at(-1),jump=m-prev,abs=Math.abs(jump);if(abs>maxLeap)continue;
   const context=c.harmony==='anticipate'&&phase>.65?bp:ap,inside=context.has(mod(m)),known=scale.has(mod(m))||inside;
   const strong=Math.abs(R.beats[i]-Math.round(R.beats[i]))<.04;
   let cost=p.cost+Math.abs(m-desired)*.45+(c.tech==='stringskip'?(abs<=2?.5:abs<=9?0:2):abs<=2?0:abs<=4?.6:abs<=7?1.6:3);
   /* genre fills (13 Dec 2026): the repeating rhythm puts notes on fixed beats, so a chord tone on the beat counts for more */
   if(!inside&&i<N-1)cost+=strong?(c.cellRhythm?2.6:1.4):.1;
   if(openF&&i<N-1&&openM.has(m)&&known){cost-=inside?.85:.55;if(openM.has(prev)&&i>1&&openM.has(p.line[i-2])&&m===p.line[i-2])cost+=1.6}
   if(!known)cost+=1.7*(1-tension)+(R.durs[i]>.45?2:0);
   /* a leap wider than a 5th is answered by a step back the other way (17 Dec 2026 recheck: rock and blues at Hard fell a 7th and kept falling into the landing) */
   {const pj=p.line.length>1?prev-p.line.at(-2):0;if(Math.abs(pj)>7&&(Math.sign(jump)===Math.sign(pj)||abs>4))cost+=2.5}
   if(abs===0)cost+=['hook','pedal','suspension','breath','pedalhigh'].includes(form)?.15:2.4;
   if(i>1){const before=p.line[i-2],prior=prev-before;if(Math.abs(prior)>=5&&!(abs<=2&&Math.sign(jump)!==Math.sign(prior)))cost+=2;
    if(!scale.has(mod(prev))&&!ap.has(mod(prev))&&!bp.has(mod(prev))&&abs!==1)cost+=5;
    if(m===before&&abs>0&&!['hook','pedal','neighbour','turn'].includes(form))cost+=.6;
    /* flow: no x y x y back-and-forth (a trill is the only place for it) */if(i>=3&&m===before&&prev===p.line[i-3]&&m!==prev&&form!=='trill'&&c.tech!=='trills')cost+=3;
    /* a suspension holds a note; in genre fills it is not struck a fourth time in a row (26 Dec 2026 recheck: dreamy B B B B B) */
    if(i>=3&&m===prev&&prev===before)cost+=form==='suspension'&&!(c.cellRhythm&&p.line[i-3]===m)?.3:4;
   }
   const half=Math.floor(N/2);
   if(['hook','answer','question'].includes(form)&&i>=half&&i<N-2){const j=i-half;if(j>0){const old=p.line[j]-p.line[j-1];cost+=Math.abs(jump-old)*.7}}
   if(form==='pedal'&&i%2===0&&i<N-1)cost+=Math.abs(m-start)*.8;
   /* one clear high point (13 Dec 2026, genre fills, S2): going back up to the top note already reached, after leaving it, costs */
   if(c.cellRhythm&&i>1&&i<N-1&&m!==prev&&m===Math.max(...p.line))cost+=1.5;
   if(i===N-1)cost+=(abs===0?2:abs<=2?-1:2)+(bp.has(mod(m))?-.7:1);
   if(i===N-1&&approach==='enclose'&&i>1&&!closeK){const a=p.line.at(-2);if((a-target)*(prev-target)>=0)cost+=6;else cost-=2}
   next.push({line:p.line.concat(m),cost});
  }
  next.sort((a,b)=>a.cost-b.cost);const seen=new Set();beam=next.filter(p=>{const key=p.line.slice(-3).join(',');if(seen.has(key))return false;seen.add(key);return true}).slice(0,32);
  if(!beam.length)return null;
 }
 const pick=beam[Math.min(beam.length-1,variation%3)];
 if(uniq(pick.line).length<Math.min(3,N-1))pick.cost+=10;
 return {...pick,target,form,approach};
}
function finger(c,line,pool,A,B,profile){
 const aNotes=chordNotes(A,c.tuning),bNotes=chordNotes(B,c.tuning),mean=ns=>ns.filter(n=>n.f>0).reduce((s,n,_,a)=>s+n.f/Math.max(a.length,1),0),startF=mean(aNotes),endF=mean(bNotes);
 const options=line.map(m=>pool.filter(n=>n.m===m));if(options.some(x=>!x.length))return null;
 if(c.exactEnds){const pin=(i,ns)=>{const hit=options[i].filter(n=>ns.some(b=>b.s===n.s&&b.f===n.f));if(hit.length)options[i]=hit};pin(0,aNotes);pin(line.length-1,bNotes)}
 let beam=options[0].map(n=>({pos:[n],lo:n.f>0?n.f:99,hi:n.f>0?n.f:-99,spanC:0,cost:Math.abs((n.f||startF)-startF)*.2+(n.s<2&&c.register!=='low'?1.5:0)+(c.open==='feature'&&n.f===0?-1.2:0)}));
 /* one hand position (14 Dec 2026, genre fills, S6): a third of the genre fills crept over 6-9 frets one step at a time.
    Stretching the whole fill beyond 4 frets now costs, so the line stays where one hand can play it (open strings are free). */
 /* 23 Dec 2026 (S6): one fret past that (a 5-fret span, a shift of the hand) cost so little that 1 genre fill in 8 still needed one; it costs twice as much now */
 const over=(lo,hi)=>Math.max(0,hi-lo-4),spanW=c.cellRhythm?3.4:0;
 const legato=c.art==='legato'||c.tech==='legato'||profile.art==='legato',ring=c.tech==='campanella'||c.tech==='crosspick'||c.texture==='ringing'||c.texture==='crosspick';
 for(let i=1;i<line.length;i++){
  const next=[];for(const p of beam)for(const n of options[i]){const q=p.pos.at(-1),df=n.f&&q.f?Math.abs(n.f-q.f):0,ds=Math.abs(n.s-q.s);
   if(df>c.reach&&n.s!==q.s)continue;
   let cost=p.cost+df*.4+ds*.38+(df>4?1.5:0)+(ds>2?.9:0);
   if(legato&&n.s===q.s&&df>0&&df<=c.stretch)cost-=.7;
   if(ring)cost+=n.s===q.s?1.8:-.5;
   if(c.tech==='sweep')cost+=ds===1?-.7:ds===0?1.6:.9;
   if(c.tech==='stringskip')cost+=ds===2?-.9:ds===0?.2:.5;
   if(c.open==='prefer')cost+=n.f===0?-.8:.1;
   if(c.open==='feature'){cost+=n.f===0?-1.6:n.f>5?(n.f-5)*.35:0;if(q.f===0&&n.s!==q.s)cost-=.35}
   if(i===line.length-1)cost+=bNotes.some(b=>b.s===n.s&&b.f===n.f)?-1:Math.abs((n.f||endF)-endF)*.2;
   const lo=n.f>0?Math.min(p.lo,n.f):p.lo,hi=n.f>0?Math.max(p.hi,n.f):p.hi,sc=spanW&&hi>=lo?(over(lo,hi)-(p.hi>=p.lo?over(p.lo,p.hi):0))*spanW:0;cost+=sc;
   next.push({pos:p.pos.concat(n),cost,lo,hi,spanC:p.spanC+sc});
  }
  next.sort((a,b)=>a.cost-b.cost);beam=next.slice(0,24);if(!beam.length)return null;
 }
 return beam[0];
}
function textureFor(c,profile,form){if(c.texture!=='auto')return c.texture;
 return ({tenths:'tenths',spread:'spread',chordmelody:'chordmelody',roll:'roll',oblique:'oblique',dyadslides:'sixths',double:'thirds',sixths:'sixths',fourths:'fourths',movingds:'moving',octaves:'octaves',triads:'triads',shells:'shells',pedal:'pedal',fs:'fingerstyle',ct:'alternating',wk:'basswalk',counterpoint:'counterpoint',ns:'moving',campanella:'ringing',crosspick:'crosspick'})[c.tech]||(form==='contrary'?'counterpoint':form==='bassreply'?'counterpoint':profile.texture)||'single';}
function fits(notes,stretch){const f=notes.filter(n=>n.f>0).map(n=>n.f);return new Set(notes.map(n=>n.s)).size===notes.length&&(!f.length||Math.max(...f)-Math.min(...f)<=stretch)}
/* the technique a fill is named for is in it (7 Dec 2026, accuracy: 15 of 16 fills named Slides had no slide, 9 of 13 named
   Hammer-ons & pull-offs had none). When the ornaments left it out, the best spot gets it: two notes close in pitch, the second
   moved onto the first one's string (a slide into a held or landing note; a hammer-on or pull-off between quick notes; a bend up
   into a note a half or whole step above). Only single notes; the fingering stays within reach of the next note. */
function keepTech(events,c,art,pool){const mel=events.map(e=>({e,n:e.notes.find(x=>x.role==='melody')})).filter(x=>x.n);if(mel.length<2)return;
 const tech=c.tech,wants=[];if(tech==='slides'||art==='slides')wants.push('slide');if(tech==='legato'||art==='legato')wants.push('leg');if(['bends','bl','oblique'].includes(tech)||art==='bends')wants.push('bend');
 const has={slide:g=>g==='/'||g==='\\',leg:g=>g==='h'||g==='p',bend:g=>/^b\d/.test(g)},at=(s,f)=>pool.find(p=>p.s===s&&p.f===f&&!p.harmonic);
 /* 15 Dec 2026 recheck: the technique the fill is named for (c.tech) goes first, and when no note is free for it, it may take a note that carries one of the other two */
 const main=tech==='slides'?'slide':tech==='legato'?'leg':['bends','bl','oblique'].includes(tech)?'bend':null;if(main&&wants.includes(main)){wants.splice(wants.indexOf(main),1);wants.unshift(main)}
 const other=(g,kind)=>!!g&&/^(b\d|h|p|\/|\\)$/.test(g)&&!has[kind](g);
 /* one hand position (16 Dec 2026 recheck): a bend or hammer-on put in here never stretches the fill past 5 frets (or past what it already spans); a slide may move the hand */
 const spanWith=(b,f2)=>{const fs=mel.map(x=>x===b?f2:x.n.f).filter(f=>f>0);return fs.length?Math.max(...fs)-Math.min(...fs):0},span0=spanWith(null,0),reach=(kind,b,f2)=>kind==='slide'||spanWith(b,f2)<=Math.max(c.cellRhythm?4:5,span0);/* genre fills: 4 frets, one hand (23 Dec 2026, S6) */
 for(const kind of wants){if(mel.some(x=>has[kind](x.n.g||'')))continue;let best=null;
  const scan=relax=>{for(let i=1;i<mel.length;i++){const a=mel[i-1],b=mel[i],nx=mel[i+1];if(b.e.notes.length!==1||a.e.notes.length!==1||(b.n.g&&!(relax&&other(b.n.g,kind)))||b.n.harmonic||a.n.harmonic)continue;const d=b.n.m-a.n.m,ad=Math.abs(d),last=i===mel.length-1,long=(b.e.duration||0)>=.5;let s2,f2,sc=0;
   if(kind==='bend'){if(!(d>=1&&d<=2)||b.n.s<2||b.n.f-d<Math.max(1,c.minFret))continue;s2=b.n.s;f2=b.n.f-d;sc=(last?3:0)+(long?2:0)+(d===2?.5:0)}
   else{if(kind==='slide'&&!(ad>=1&&ad<=5&&a.n.f>0))continue;if(kind==='leg'&&!(ad>=1&&ad<=4))continue;s2=a.n.s;f2=a.n.f+d;if(f2<(kind==='slide'?1:0)||f2>Math.max(c.maxFret,a.n.f)+1)continue;if(kind==='leg'&&(f2===0&&d>0||a.n.f===0&&d<0))continue;
    sc=(b.n.s===a.n.s?2:0)+(kind==='slide'?(last?3:0)+(long?1.5:0)+(ad>=2&&ad<=3?1:0):((a.e.duration||1)<=.5?2:0)+(ad<=2?1:0)+(d>0?.3:0))}
   if(c.exactEnds&&last&&s2!==b.n.s)continue;/* a landing note you tapped stays on its string */
   const p=at(s2,f2);if(!p||p.m!==(kind==='bend'?b.n.m-d:b.n.m))continue;
   if(nx&&nx.n.f>0&&f2>0&&Math.abs(nx.n.f-f2)>4)continue;if(!reach(kind,b,f2))continue;if(!best||sc>best.sc)best={b,s2,f2,d,sc,from:a}}};scan(false);
  /* a bend needs no note a step below it before (15 Dec 2026): the note itself is fretted a step lower and bent up into, on a held or landing note first */
  if(!best&&kind==='bend')for(let i=1;i<mel.length;i++){const b=mel[i],nx=mel[i+1];if(b.e.notes.length!==1||b.n.g||b.n.harmonic||b.n.s<2)continue;const last=i===mel.length-1,long=(b.e.duration||0)>=.5;if(c.exactEnds&&last)continue;/* a landing note you tapped is played where you tapped it */
   for(const d of [2,1]){const f2=b.n.f-d;if(f2<Math.max(1,c.minFret))continue;const p=at(b.n.s,f2);if(!p||p.m!==b.n.m-d)continue;if(nx&&nx.n.f>0&&Math.abs(nx.n.f-f2)>4)continue;if(!reach('bend',b,f2))continue;const sc=(last?3:0)+(long?2:0)+(d===2?.5:0);if(!best||sc>best.sc)best={b,s2:b.n.s,f2,d,sc,from:mel[i-1]};break}}
  if(!best&&kind===main)scan(true);
  if(!best)continue;const n=best.b.n,{d}=best;if(n.g){n.g='';delete n.from;best.b.e.purpose=(best.b.e.purpose||'').replace(/ · (bent up [^·]*into it|slid into from fret \d+|hammered on|pulled off)/,'')}
  if(kind==='bend'){n.f=best.f2;n.g='b'+d;n.vibrato=n.vibrato||14;best.b.e.purpose+=' · bent up '+(d===2?'a whole step':'a half step')+' into it'}
  else{n.s=best.s2;n.f=best.f2;if(kind==='slide'){n.g=d>0?'/':'\\';n.from=best.from.n.m;best.b.e.purpose+=' · slid into from fret '+best.from.n.f}else{n.g=d>0?'h':'p';best.b.e.purpose+=d>0?' · hammered on':' · pulled off'}}}}
function enrich(c,A,B,main,R,form,profile,scale,pool,random){
 const openF=openFeature(c),texture=textureFor(c,profile,form),Apcs=chordPcs(A),Bpcs=chordPcs(B),events=[],mood=moods.find(m=>m.id===c.mood)||moods[0],art=c.art==='auto'?(c.tech==='ornate'?'ornate':c.tech==='oblique'?'bends':c.tech==='dyadslides'?'slides':c.tech==='legato'?'legato':c.tech==='slides'?'slides':c.tech==='bends'||c.tech==='bl'?'bends':profile.art||'mixed'):c.art;
 let flicks=0;/* neo-soul flicks in this fill (20 Dec 2026) */
 for(let i=0;i<main.length;i++){
  const original=main[i],n={...original,role:'melody'},last=i===main.length-1,context=last?Bpcs:(c.harmony==='anticipate'&&i>main.length*.65?Bpcs:Apcs),r=last?B.r:A.r;
  const prev=main[i-1],orn=c.ornament/100;
  if(prev&&!n.harmonic&&random()<orn+(art==='picked'?-.8:.2)){
   const same=n.s===prev.s,df=n.f-prev.f;
   if(['legato','mixed'].includes(art)&&same&&df!==0&&Math.abs(df)<=c.stretch&&Math.abs(df)<=4)n.g=df>0?'h':'p';
   if(['slides','mixed'].includes(art)&&same&&n.f>0&&prev.f>0&&Math.abs(df)>=1&&Math.abs(df)<=7&&(art==='slides'||last)){n.g=df>0?'/':'\\';n.from=prev.m;}
  }
  // Bends (3 Dec 2026): a note a half or whole step above the one before, held or landing, is bent up into from there; the
  // middle and the last note may be bent up a half step. Before, a bend needed the ornament roll as well and came in about 1 fill in 10.
  if(art==='bends'&&texture!=='octaves'&&prev&&!n.harmonic&&!n.g&&n.s>=2&&n.f>=2&&!(c.exactEnds&&last)){/* a landing note you tapped is played where you tapped it (16 Dec 2026) */const up=n.m-prev.m,step=up>=1&&up<=2,spot=last||i===Math.floor(main.length/2)||(step&&R.durs[i]>=.55);
   if(spot&&random()<(step?.7:.4)+orn*.3){const amount=step?up:1;/* one hand position (16 Dec 2026): fretting it lower for the bend never stretches the fill past 5 frets */const fs=main.map((x,j)=>j===i?n.f-amount:x.f).filter(f=>f>0),f0=main.map(x=>x.f).filter(f=>f>0),sp=a=>a.length?Math.max(...a)-Math.min(...a):0;if(n.f-amount>=Math.max(1,c.minFret)&&sp(fs)<=Math.max(c.cellRhythm?4:5,sp(f0))){n.f-=amount;n.g='b'+amount;}}}
  if(art==='ornate'&&!n.harmonic&&!n.g){const up=pool.filter(p=>p.s===n.s&&p.m>n.m&&p.m<=n.m+2&&(scale.has(mod(p.m))||(!c.strictScale&&context.has(mod(p.m))))).sort((a,b)=>a.m-b.m)[0],down=pool.filter(p=>p.s===n.s&&p.m<n.m&&p.m>=n.m-2&&p.f>0&&(scale.has(mod(p.m))||(!c.strictScale&&context.has(mod(p.m))))).sort((a,b)=>b.m-a.m)[0];
   if(R.durs[i]>=.55&&up&&!last&&random()<.35+orn*.5){n.g='tr';n.tm=up.m;n.tf=up.f}
   else if(down&&random()<.2+orn*.45){n.g='gr';n.gm=down.m;n.gf=down.f}}
  /* neo-soul flick (20 Dec 2026, fills plan S3): on a held note in the middle of the line, a quick hammer-on to the scale note
     just above and a pull-off straight back (note-up-note, like a fast triplet), the D'Angelo / Isaiah Sharkey ornament.
     The Simple view's neo-soul genre only, one a fill (two in a long fill), the upper note on the same string within 3 frets, a whole step or a minor 3rd (pentatonic) before a half step. */
  if(c.cellRhythm==='neosoul'&&!c.exactEnds&&flicks<(main.length>=9?2:1)&&i>0&&!last&&!n.g&&!n.harmonic&&n.f>0&&R.durs[i]>=.5&&random()<.75){const up=pool.filter(p=>p.s===n.s&&!p.harmonic&&p.m>n.m&&p.m<=n.m+3&&p.f-n.f<=3&&scale.has(mod(p.m))).sort((a,b)=>({2:0,3:1,1:2})[a.m-n.m]-({2:0,3:1,1:2})[b.m-n.m])[0];/* a whole step or a minor 3rd up, the pentatonic flick, before a half step */
   const fs=main.map(x=>x.f).filter(f=>f>0),wide=up?Math.max(up.f,...fs)-Math.min(...fs):99;if(up&&wide<=Math.max(5,Math.max(...fs)-Math.min(...fs))){n.g='fl';n.tm=up.m;n.tf=up.f;flicks++}}
  if(art==='vibrato'||(art==='bends'&&(last||R.durs[i]>.65)))n.vibrato=14;
  // Open strings: a hammer-on from the open string, or a pull-off back to it, is the most natural open-position ornament.
  let openNote='';
  if(openF&&prev&&!n.harmonic&&!prev.harmonic&&n.s===prev.s&&n.m!==prev.m&&(prev.f===0||n.f===0)&&Math.abs(n.f-prev.f)<=4&&art!=='picked'&&(!n.g||n.g==='h'||n.g==='p')&&random()<.55+orn*.4){n.g=n.f>prev.f?'h':'p';delete n.from;openNote=n.g==='h'?'Hammer-on from the open '+OPEN_STR[n.s]+' string':'Pull-off to the open '+OPEN_STR[n.s]+' string'}
  let notes=[n],moving=texture==='moving'||texture==='oblique',wanted=texture==='thirds'?[3,4]:texture==='sixths'?[8,9]:texture==='fourths'?[5]:texture==='octaves'?[12]:texture==='tenths'?[15,16]:texture==='moving'?[3,4,5,7]:texture==='oblique'?[3,4,5,7,8,9]:[];
  if(wanted.length){
   let pairs=pool.filter(p=>!p.harmonic&&p.s<n.s&&wanted.includes(n.m-p.m)&&(last?Bpcs.has(mod(p.m)):scale.has(mod(p.m))||context.has(mod(p.m)))&&fits([p,n],c.stretch));
   if(moving&&i&&events.at(-1)?.notes.length>1){const held=events.at(-1).notes.find(x=>x.role==='harmony');pairs.sort((a,b)=>(a.m===held?.m?-3:0)-(b.m===held?.m?-3:0)||Math.abs(a.f-n.f)-Math.abs(b.f-n.f))}
   else pairs.sort((a,b)=>Math.abs(a.f-n.f)-Math.abs(b.f-n.f));
   if(texture==='tenths')pairs=pairs.filter(p=>n.s-p.s>=2);
   if(pairs.length){const h={...pairs[0],role:'harmony'},old=events.at(-1)?.notes.find(x=>x.s===h.s&&x.m===h.m);if(moving&&old)h.hold=true;notes.unshift(h)}
  }
  if(texture==='spread'){const first=pool.filter(p=>!p.harmonic&&p.s<=n.s-2&&context.has(mod(p.m))&&mod(p.m)!==mod(n.m)&&fits([p,n],c.stretch+1)).sort((a,b)=>(n.s-a.s===2?0:n.s-a.s===3?1:3)+Math.abs(a.f-n.f)*.3-((n.s-b.s===2?0:n.s-b.s===3?1:3)+Math.abs(b.f-n.f)*.3))[0];
   if(first){notes.unshift({...first,role:'harmony'});const second=pool.filter(p=>!p.harmonic&&p.s<first.s&&context.has(mod(p.m))&&mod(p.m)!==mod(n.m)&&mod(p.m)!==mod(first.m)&&fits([p,first,n],c.stretch+1)).sort((a,b)=>(first.s-a.s===1?0:-1)-(first.s-b.s===1?0:-1)||Math.abs(a.f-n.f)-Math.abs(b.f-n.f))[0];if(second)notes.unshift({...second,role:'harmony'})}}
  if(texture==='chordmelody'&&(i===0||last||Math.abs(R.beats[i]-Math.round(R.beats[i]))<.04)){const options=pool.filter(p=>!p.harmonic&&p.s<n.s&&context.has(mod(p.m))).sort((a,b)=>Math.abs(a.f-n.f)-Math.abs(b.f-n.f)||b.s-a.s);
   for(const p of options){if(notes.length>=4)break;if(!notes.some(x=>x.s===p.s)&&(notes.length<3?!notes.some(x=>mod(x.m)===mod(p.m)):true)&&fits([...notes,p],c.stretch))notes.unshift({...p,role:'harmony'})}}
  if(['triads','shells'].includes(texture)){
   const options=pool.filter(p=>p.s<n.s&&context.has(mod(p.m))&&!notes.some(x=>x.s===p.s)).sort((a,b)=>Math.abs(a.f-n.f)-Math.abs(b.f-n.f));
   for(const p of options){if(notes.length>=(texture==='triads'?3:2))break;if(!notes.some(x=>mod(x.m)===mod(p.m))&&fits([...notes,p],c.stretch))notes.unshift({...p,role:'harmony'})}
  }
  // ...and an open string that is a chord tone rings under the melody, the way open-position players let them sound.
  let ringNote='';
  if(openF&&c.ringUnder!==false&&notes.length===1&&!n.harmonic&&(i===0||last||n.f>0&&(Math.abs(R.beats[i]-Math.round(R.beats[i]))<.04&&random()<.55+orn*.35))){
   const ringCtx=last?Bpcs:context,nextS=main[i+1]?.s,floor=Math.min(...chordNotes(last||c.harmony==='anticipate'&&i>main.length*.65?B:A,c.tuning).map(x=>x.m)),cand=pool.filter(p=>p.f===0&&p.m>=floor&&!p.harmonic&&p.s!==n.s&&p.s!==nextS&&p.m<n.m&&ringCtx.has(mod(p.m))&&![1,11].includes(mod(n.m-p.m))&&n.m-p.m<=19)
    .sort((a,b)=>(Math.abs(n.s-a.s)===1?0:Math.abs(n.s-a.s)===2?.6:1.4)+(mod(a.m)===mod(n.m)?.9:0)-((Math.abs(n.s-b.s)===1?0:Math.abs(n.s-b.s)===2?.6:1.4)+(mod(b.m)===mod(n.m)?.9:0)));
   if(cand.length){const o=cand[0],until=main[i+2]?R.beats[i+2]-R.beats[i]:R.land-R.beats[i]+1;notes.unshift({...o,role:'harmony',ring:clamp(until,.75,3),openRing:true});ringNote='open '+OPEN_STR[o.s]+' rings under it ('+degreeNames[mod(o.m-r)]+')'}
  }
  const gap=last?1:R.beats[i+1]-R.beats[i],velocity=clamp(.69+(i===0||last?.13:0)+(i===Math.floor(main.length/2)?.06:0)+(random()-.5)*c.touch/180,.35,1);
  const relation=degreeNames[mod(n.m-r)],isChord=context.has(mod(n.m));
  let purpose=last?'Arrival: '+(B.label||'B')+' · '+relation+(Bpcs.has(mod(n.m))?' chord tone':' added colour'):i===0?'Opening idea · '+(isChord?'A chord tone '+relation:'chosen starting note'):i===Math.floor(main.length/2)?'Answer / development · '+(isChord?'chord tone':'passing colour'):isChord?'Chord tone '+relation:!scale.has(mod(n.m))?'Chromatic approach · release into a neighbour':'Scale step / neighbour';
  if(i>0&&i<main.length-1&&main[i-1].m===main[i+1]?.m)purpose='Neighbour: step away and return';
  if(openF&&n.f===0&&!openNote&&!last)purpose='Open '+OPEN_STR[n.s]+' string · '+(isChord?'chord tone '+relation:'scale note '+relation)+', left to ring';
  if(openNote)purpose=openNote+' · '+(isChord?'chord tone '+relation:'scale note '+relation)+(last?' · arrival on '+(B.label||'B'):'');
  if(ringNote)purpose+=' · '+ringNote;
  if(n.g==='fl')purpose+=' · flicked: hammered on to fret '+n.tf+' and pulled straight back';
  const event={notes,purpose,beat:R.beats[i],duration:texture==='ringing'?Math.min(2,gap*1.65):R.durs[i],velocity,playOffset:last?0:(random()-.5)*Math.min(.045,c.touch/1500),v2:true,composer:true,land:R.land,melodyIndex:i,section:last?'arrival':i<main.length/2?'idea':'answer'};
  events.push(event);
 }
 keepTech(events,c,art,pool);
 if(texture==='roll'){const step=['triplet','shuffle','quartertrip'].includes(R.feel)||R.pulse===2?1/3:.5;let alt=0;
  for(let i=0;i<main.length-1;i++){const a=events[i],m0=main[i],ctx=(c.harmony==='anticipate'&&i>main.length*.65)?Bpcs:Apcs;
   for(let t=R.beats[i]+step;t<R.beats[i+1]-.05;t+=step){const used=new Set([m0.s,main[i+1].s]),opts=pool.filter(p=>!p.harmonic&&!used.has(p.s)&&ctx.has(mod(p.m))&&p.s>=2&&Math.abs((p.f||m0.f)-m0.f)<=3).sort((x,y)=>Math.abs(x.f-m0.f)-Math.abs(y.f-m0.f));
    if(!opts.length)continue;const pick=opts[(alt++)%Math.min(3,opts.length)];events.push({notes:[{...pick,role:'harmony'}],purpose:'Roll · a ringing chord tone between melody notes',beat:Math.round(t*12)/12,duration:Math.min(1.2,step*2.5),velocity:.5,v2:true,composer:true,land:R.land,section:'roll'})}}}
 // An independent bass has its own pulse; it is not tied to every melody attack.
 if(['fingerstyle','alternating','pedal','counterpoint','basswalk'].includes(texture)){
  const lowA=chordNotes(A,c.tuning).sort((a,b)=>a.m-b.m)[0],lowB=chordNotes(B,c.tuning).sort((a,b)=>a.m-b.m)[0];let prevBass=lowA?.m||40;
  const step=texture==='fingerstyle'||texture==='pedal'?2:1;
  for(let beat=0;beat<R.land;beat+=step){
   const phase=beat/R.land,ctx=phase>.75&&c.harmony==='anticipate'?Bpcs:Apcs;
   let bassPcs=texture==='pedal'?new Set([mod(lowA.m)]):texture==='counterpoint'||texture==='basswalk'?new Set([...scale,...ctx]):ctx;
   const melodyDirection=Math.sign(main.at(-1).m-main[0].m)||1;
   let desired=texture==='alternating'?(Math.round(beat)%2?lowA.m+7:lowA.m):form==='contrary'?lowA.m-melodyDirection*phase*5:texture==='counterpoint'||texture==='basswalk'?lowA.m+(lowB.m-lowA.m)*phase:lowA.m;
   const near=events.find(e=>Math.abs(e.beat-beat)<.015),ref=near?.notes||events.reduce((a,e)=>Math.abs(e.beat-beat)<Math.abs(a.beat-beat)?e:a,events[0]).notes;
   const bass=pool.filter(n=>!n.harmonic&&n.s<=2&&n.m<=57&&bassPcs.has(mod(n.m))&&n.m<Math.min(...ref.map(p=>p.m))&&fits([...ref,n],c.stretch)).sort((a,b)=>Math.abs(a.m-desired)+Math.abs(a.m-prevBass)*.15-(a.f===0?.2:0)-(Math.abs(b.m-desired)+Math.abs(b.m-prevBass)*.15-(b.f===0?.2:0)))[0];
   if(!bass)continue;prevBass=bass.m;const note={...bass,role:'bass'};
   if(near){near.notes.unshift(note);near.purpose+=' · supporting bass'}else events.push({notes:[note],purpose:'Independent bass '+midiName(bass.m),beat,duration:step*.72,velocity:.65*c.bassLevel/60,v2:true,composer:true,land:R.land,section:'bass'});
  }
 }
 /* pedal-steel bends (20 Dec 2026, fills plan S3): in the Simple view's country genre one held note becomes a steel-guitar
    move: a note on the G or B string bends up into a chord tone while the string above holds another one. Under a held 5 the 2
    bends up to the 3; under a held 3 the 7 bends up a half step to the 1; under a held 1 the 4 bends up to the 5. A 3 played on
    the G or B string is bent up into from the 2 with the 5 added above. The landing is tried first, then the longest held notes
    over the first chord. Only a single note, never one already bent, slid or hammered, and the shape stays in one hand position. */
 if(c.cellRhythm==='country'&&!c.exactEnds&&random()<.85){
  const tun=c.tuning||[40,45,50,55,59,64],mel=main.map(x=>x.f).filter(f=>f>0),hand=f=>mel.length?Math.max(...mel,...f)-Math.min(...mel,...f)<=Math.max(5,Math.max(...mel)-Math.min(...mel)):true;
  const cand=events.filter(e=>e.melodyIndex!=null&&(e.melodyIndex===main.length-1||(e.duration>=.5&&e.melodyIndex>0))).sort((a,b)=>(b.melodyIndex===main.length-1)-(a.melodyIndex===main.length-1)||b.duration-a.duration);
  for(const le of cand){
   const n=le.notes.find(x=>x.role==='melody'),ch=le.melodyIndex===main.length-1?B:A,pcs=chordPcs(ch);
   const third=pcs.has(mod(ch.r+4))?4:pcs.has(mod(ch.r+3))?3:0,t3=third===4?'3':'♭3';
   if(!n||!third||!pcs.has(mod(ch.r+7))||n.g||n.harmonic||le.notes.filter(x=>x.role!=='bass').length!==1)continue;
   const iv=mod(n.m-ch.r);let done='';
   /* held note on top: [its interval, the bent note's target below it, bend amount, words] */
   const under=iv===7?[7-third,third-2,'the 2 bent up to the '+t3+' under the 5']:iv===third?[third,1,'the 7 bent up a half step to the 1 under the '+t3]:iv===0?[5,2,'the 4 bent up to the 5 under the 1']:null;
   if(under&&(n.s===4||n.s===5)){const st=n.s-1,m=n.m-under[0],f=m-under[1]-tun[st];
    if(f>=2&&f<=(c.maxFret||15)&&Math.abs(f-n.f)<=3&&hand([f,n.f])){le.notes.unshift({s:st,f,m,g:'b'+under[1],role:'harmony',vibrato:0});done=under[2]}}
   if(!done&&iv===third&&(n.s===3||n.s===4)){const amt=third-2,st=n.s+1,m=n.m+(7-third),f=m-tun[st],fb=n.f-amt;
    if(fb>=2&&f>=1&&f<=(c.maxFret||15)&&Math.abs(f-fb)<=3&&hand([f,fb])&&!le.notes.some(x=>x.s===st)){n.f=fb;n.g='b'+amt;delete n.vibrato;le.notes.push({s:st,f,m,role:'harmony',vibrato:0});done='the 2 bent up to the '+t3+' with the 5 ringing above'}}
   if(done){le.pedalSteel=done;le.purpose+=' · pedal-steel bend: '+done;break}}
 }
 /* ghost notes (19 Dec 2026, fills plan S4): in a funk 16th groove the picking hand never stops; a muted scratch on the string
    of the next note, a 16th before it, makes the 16ths felt (Nile Rodgers, Cory Wong). Only on the e or a of a beat, only
    where nothing is sounding, never before a hammer, pull, slide or bend; at most three. Played as a short click, x in the tab.
    The funk feel anywhere, and the Simple view's funk genre in its 16th feels too. */
 if((R.feel==='funk'||(c.cellRhythm==='funk'&&['sixteenths','syncopated','push'].includes(R.feel)))&&!c.exactEnds){
  const mel=events.filter(e=>e.melodyIndex!=null).sort((a,b)=>a.beat-b.beat);let k=0;
  for(let i=1;i<mel.length&&k<3;i++){
   const e=mel[i],p=mel[i-1],at=Math.round((e.beat-.25)*4)/4,pos=((at%1)+1)%1;
   if(Math.abs((e.beat-.25)*4-Math.round((e.beat-.25)*4))>.02||!(Math.abs(pos-.25)<.01||Math.abs(pos-.75)<.01))continue;
   if(at<p.beat+(p.duration||0)-.01||events.some(x=>Math.abs(x.beat-at)<.2))continue;
   const n=e.notes.find(x=>x.role==='melody');if(!n||n.g||n.harmonic||n.hold)continue;
   if(random()>.6)continue;
   events.push({notes:[{...n,role:'ghost',ghost:true,g:'',vibrato:0,ring:0}],purpose:'Ghost note: a muted scratch on the next note’s string',beat:at,duration:.1,velocity:.3,v2:true,composer:true,land:R.land,section:'ghost'});k++}
 }
 events.sort((a,b)=>a.beat-b.beat);return{events,texture,art};
}
const TECH_FORMS={pentseq:['pentroll','sequence','motifladder'],walkup:['run','climb','rise'],sweep:['arpsweep','arch'],guidetone:['guide','answer'],ornate:['trill','turn','answer'],stringskip:['angular','inversion','zigzag'],roll:['answer','pentroll'],chordmelody:['pedalhigh','answer','neighbour']};
function prepare(raw){
 const c=normalise(raw),A=c.from,B=c.to;
 if(!A||!B||!Array.isArray(A.frets)||!Array.isArray(B.frets)||!A.frets.some(f=>f!==null)||!B.frets.some(f=>f!==null))return{error:'Give both A and B at least one sounding note. A single note is a valid endpoint.'};
 if(c.minFret>c.maxFret)return{error:'The first fret must be at or below the last fret.'};
 c.tuning=c.tuning||[40,45,50,55,59,64];c.key=Number(c.key)||0;c.keyMode=c.keyMode||'major';
 const motif=parseMotif(c.motif,c.key,c.keyMode,c.seedOpen?(c.seedRepeat?8:5):4);/* a pop hook played twice is up to 8 seed notes (21 Dec 2026) */if(motif.error)return{error:motif.error};c.seedNotes=motif.notes;if(c.seedNotes.length&&c.count<c.seedNotes.length+2)return{error:'Use at least '+(c.seedNotes.length+2)+' melody attacks so the seed has room to resolve.'};
 const mood=moods.find(m=>m.id===c.mood)||moods[0],profile=profiles.find(p=>p.id===c.artist)||profiles[0];
 const palette=c.palette==='auto'?(profile.palette||(c.tech==='bl'?'blues':c.tech==='pentseq'?(c.keyMode==='minor'?'minorPent':'majorPent'):c.keyMode)):c.palette;
 /* 2 Dec 2026: a scale you pick yourself is the line's whole note set (built on the key, or on chord A or B); the line lands on a note of B inside it */
 const named=c.palette!=='auto'&&!!scaleSteps[c.palette],sroot=named&&c.scaleRoot==='A'?A.r:named&&c.scaleRoot==='B'?B.r:c.key;c.strictScale=named&&c.scaleNotes!=='loose';c.scaleRootPc=sroot;
 const scale=new Set((scaleSteps[palette]||scaleSteps[c.keyMode]||scaleSteps.major).map(d=>mod(sroot+d)));
 if(palette==='chord'){scale.clear();[...chordPcs(A),...chordPcs(B)].forEach(p=>scale.add(p))}
 const pool=notePool(c,c.tuning,c.tech),supportPool=notePool({...c,strings:'all'},c.tuning,c.tech);if(!pool.length)return{error:'No playable notes are available in this string / fret window.'};
 return{c,A,B,mood,profile,palette,scale,pool,supportPool};
}
/* scale note names a guitarist would write: one letter per note in 7-note scales, else the flats or sharps of its key */
function spellScale(root,steps,context){const LET='CDEFGAB',NAT=[0,2,4,5,7,9,11],SH=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'],FL=['C','D♭','D','E♭','E','F','G♭','G','A♭','A','B♭','B'];
 const minorish=steps.includes(3)&&!steps.includes(4),flat=minorish?[5,10,3,8,1,6].includes(mod(root+3)):[5,10,3,8,1].includes(mod(root)),rn=(flat?FL:SH)[mod(root)],pcs=steps.map(d=>mod(root+d));
 if(steps.length===7){const li=LET.indexOf(rn[0]),out=[];for(let i=0;i<7;i++){const L=(li+i)%7,diff=((pcs[i]-NAT[L])%12+18)%12-6;if(Math.abs(diff)>1){out.length=0;break}out.push(LET[L]+(diff===1?'♯':diff===-1?'♭':''))}if(out.length===7)return out}
 // other sizes (pentatonics, blues, bebop, whole tone, diminished): each degree on its own letter where it reads naturally
 // (the ♭3 and ♭5 of a blues scale, the ♯4 and ♯5 of whole tone); simple flats/sharps if that needs E♯, B♯, C♭ or F♭
 {const li=LET.indexOf(rn[0]),off=d=>({0:0,1:1,2:1,3:2,4:2,5:3,6:steps.includes(5)&&steps.includes(7)?4:3,7:4,8:steps.includes(7)?5:4,9:5,10:6,11:6})[d],out=[];
  for(let i=0;i<pcs.length;i++){const L=(li+off(mod(steps[i])))%7,diff=((pcs[i]-NAT[L])%12+18)%12-6;if(Math.abs(diff)>1){out.length=0;break}out.push(LET[L]+(diff===1?'♯':diff===-1?'♭':''))}
  if(out.length===pcs.length&&!out.some(n=>/^(E♯|B♯|C♭|F♭)$/.test(n)))return out}
 return pcs.map((pc,i)=>i===0?rn:(flat?FL:SH)[pc])}
function summarise(P,form,R,result,seed){const {c,A,B,mood,profile,palette}=P,formDef=forms.find(f=>f.id===form),melody=result.events.filter(e=>e.melodyIndex!=null),notes=melody.map(e=>e.notes.find(n=>n.role==='melody'));
 const target=notes.at(-1),start=notes[0],gaps=R.beats.slice(1).filter((b,i)=>b-R.beats[i]>.6).length;
 const named=c.palette!=='auto'&&!!scaleSteps[c.palette];
 return{scaleName:named?spellScale(c.scaleRootPc,scaleSteps[c.palette],{key:c.key,mode:c.keyMode})[0]+' '+((palettes.find(x=>x[0]===c.palette)||[,''])[1]).replace(/^Major scale$/,'major').replace(/^Natural minor$/,'natural minor').toLowerCase():'',scaleNotes:named?spellScale(c.scaleRootPc,scaleSteps[c.palette],{key:c.key,mode:c.keyMode}):[],scaleStrict:!!c.strictScale,scaleOpened:!!c.scaleOpened,mood:mood.name,artist:profile.name,form:formDef?.name||form,formId:form,rhythm:R.feel,texture:result.texture,art:result.art,start:midiName(start.m,{key:c.key,mode:c.keyMode}),target:midiName(target.m,{key:c.key,mode:c.keyMode}),targetDegree:B.toneLabels?.[mod(target.m-B.r)]||degreeNames[mod(target.m-B.r)],land:R.land,pulse:R.pulse,palette,breaths:gaps,cell:R.cell||null,cellBreath:!!R.breath,pushed:R.pushed||0,melodyCount:notes.length,seed,description:formDef?.description||'',pitchLine:notes.map(n=>n.m),rhythmLine:melody.map(e=>e.beat),config:{...c,variants:undefined,from:undefined,to:undefined,tuning:undefined}}}
/* Rebuild a phrase from an exact melody line and rhythm: used by the development tools (mirror, sequence, change one note...). */
function realize(raw,line,R0,form0){
 const P=prepare(raw);if(P.error)return{error:P.error};const {c,A,B,profile,scale,pool,supportPool}=P;
 const R={beats:R0.beats.slice(),durs:R0.durs.slice(),land:R0.land,feel:R0.feel||'song',pulse:R0.pulse||4,pushed:R0.pushed||0},form=form0||c.form||'answer';
 if(line.length!==R.beats.length)return{error:'The melody and rhythm do not match.'};
 const pos=finger(c,line,pool,A,B,profile);if(!pos)return{error:'That version is not playable inside your fret window and stretch. Try another move.'};
 const random=rngFor((Number(c.seed)||1)+line.reduce((a,m)=>a*31+m,7)),result=enrich(c,A,B,pos.pos,R,form,profile,scale,supportPool,random);
 const summary=summarise(P,form,R,result,c.seed);result.events.forEach(e=>e.summary=undefined);result.events[0].summary=summary;return{events:result.events,summary}}
/* Every playable pitch for a config, and the scale it uses: the development tools stay inside the same musical world. */
function world(raw){const P=prepare(raw);if(P.error)return{error:P.error};return{pitches:uniq(P.pool.map(n=>n.m)).sort((a,b)=>a-b),scale:[...P.scale],A:[...chordPcs(P.A)],B:[...chordPcs(P.B)],palette:P.palette}}
function compose(raw){
 const P=prepare(raw);if(P.error)return{variants:[],error:P.error};
 const {c,A,B,mood,profile,palette,scale,pool,supportPool}=P;if(raw.__opened)c.scaleOpened=true;delete c.keepScale;
 /* the folk bass run (28 Dec 2026, fills plan S8): the bass walks by step from chord A's bass note into chord B's, on the low strings, the way
    folk and country players walk G A B into C. Both bass notes must be the chords' roots; the steps are notes of the fill's scale (1 to 3 of them,
    the route with fewest steps, A's root taken an octave up or down if that is closer); the walk is the closing lick and the line lands on B's bass note */
 if(c.bassRun){const lo=ch=>Math.min(...chordNotes(ch,c.tuning).map(n=>n.m)),a=lo(A),b=lo(B),have=new Set(pool.map(n=>n.m));let walk=null;
  /* a step that rubs against the chord it is played over goes the other way: a half step above A's root (F under E) or either side of A's 3rd
     (E F G A under E major: G against G♯); a half step below the root is the classic passing note (C B A G under C) and stays */
  const ap0=chordPcs(A),a3=[3,4].map(x=>mod(A.r+x)).filter(p=>ap0.has(p)),clash=m=>mod(mod(m)-A.r)===1||a3.some(p=>{const d=mod(mod(m)-p);return d===1||d===11});
  if(mod(a)===A.r&&mod(b)===B.r){const inS=m=>scale.has(mod(m))&&have.has(m)&&!clash(m),between=(x,y)=>{const o=[],d=x<y?1:-1;for(let m=x+d;m!==y;m+=d)if(inS(m))o.push(m);return o};
   const opts=[];for(const a2 of [a,a+12,a-12]){if(a2===b||!have.has(a2)||Math.abs(a2-b)>7)continue;const st=between(a2,b);if(st.length>=1&&st.length<=3)opts.push([a2,...st,b])}
   const byLen=(x,y)=>x.length-y.length||Math.abs(x[0]-b)-Math.abs(y[0]-b);opts.sort(byLen);
   /* gospel (29 Dec 2026): the walk-up by half step. A rise of 2 or 3 semitones goes chromatically (F F♯ G into G, C C♯ D into Dm), and a
      rising walk whose last step is a whole step slips the half step in before the root (F G A B♭ C → F G A B C). For gospel such a route
      comes first; the passing half step is not checked against chord A, since it is quick and leads straight into the root. */
   if(c.bassChrom){const chrom=[];
    for(const a2 of [a,a+12,a-12]){if(!have.has(a2)||a2>=b||b-a2<2||b-a2>3)continue;const r=[];for(let m=a2;m<=b;m++)r.push(m);if(r.every(m=>have.has(m)))chrom.push(r)}
    for(const o of opts){const k=o.length;if(k<=4&&o[k-1]>o[0]&&o[k-1]-o[k-2]===2&&have.has(b-1))chrom.push([...o.slice(0,-1),b-1,b])}
    chrom.sort(byLen);if(chrom.length)opts.unshift(chrom[0])}
   walk=opts[0]||null;
   /* jazz (30 Dec 2026): a walking bass line instead of a scale walk: A's root, then A's chord tones heading toward B, then a half step above
      or below B's root, then B's root (D F A A♭ into G7). Steps stay within a 4th; the classic four notes
      (root, two chord tones, approach) come first, then three or five; the approach is a passing note and is not checked against chord A */
   if(c.bassJazz){const cts=[...chordPcs(A)],jw=[];
    for(const a2 of [a,a+12,a-12])for(const ap of [b-1,b+1]){if(!have.has(a2)||!have.has(ap)||a2===ap||Math.abs(a2-ap)>12)continue;const d=ap>a2?1:-1,mid=[];
     for(let m=a2+d;m!==ap;m+=d)if(have.has(m)&&cts.includes(mod(m))&&Math.abs(m-ap)>=2)mid.push(m);
     const pick=mid.length<=2?mid:[mid[Math.floor(mid.length/3)],mid[Math.floor(2*mid.length/3)]],r=[a2,...pick,ap,b];
     // a root already next to the target does not drop past it and come back (A♭ F♯ G): it walks down its own chord from an octave up instead
     if(r.length>=3&&!(r.length===3&&Math.abs(a2-b)<=2)&&r.every((m,i)=>!i||Math.abs(m-r[i-1])<=5))jw.push(r)}
    jw.sort((x,y)=>Math.abs(x.length-5)-Math.abs(y.length-5)||Math.abs(x[0]-b)-Math.abs(y[0]-b));walk=jw[0]||null}
   /* bossa (31 Dec 2026): the bossa bass, A's root and its 5th (below if it fits, the way the thumb rocks root to 5th in bossa), then a half
      step above or below B's root into it; when the 5th is already a step from B's root it goes straight there (C G A into Am7). The 5th must be
      in chord A; the half step is a quick passing note, as in the jazz walk */
   if(c.bassBossa){const cts=chordPcs(A),bw=[];
    for(const a2 of [a,a+12,a-12])for(const f of [a2-5,a2+7]){if(!have.has(a2)||!have.has(f)||!cts.has(mod(f))||f===b)continue;let r=null;
     if(Math.abs(f-b)<=2)r=[a2,f,b];else{const ap=f<b?b-1:b+1;if(have.has(ap)&&Math.abs(f-ap)<=5)r=[a2,f,ap,b]}
     if(r&&r.every((m,i)=>!i||Math.abs(m-r[i-1])<=7))bw.push(r)}
    bw.sort((x,y)=>(y.length-x.length)||((x[1]<x[0]?0:1)-(y[1]<y[0]?0:1))||Math.abs(x[0]-b)-Math.abs(y[0]-b));walk=bw[0]||null}
   /* funk (1 Jan 2027): the funk octave bass, A's root, its octave, ♭7 and 5 (E E D B), then B's root by a step or a half step above or below
      it (E E D B A into A7). The 5 must be in chord A, the ♭7 in chord A or the fill's scale; when the 5 is B's root the line drops straight onto it */
   if(c.bassFunk){const cts=chordPcs(A),fw=[];
    for(const a2 of [a,a-12]){const o=a2+12,s7=a2+10,f5=a2+7;
     if(![a2,o,s7,f5].every(m=>have.has(m))||!cts.has(mod(f5))||!(cts.has(mod(s7))||scale.has(mod(s7))))continue;let r=null;
     if(f5===b)r=[a2,o,s7,b];else if(Math.abs(f5-b)<=2)r=[a2,o,s7,f5,b];else{const ap=f5<b?b-1:b+1;if(have.has(ap)&&Math.abs(f5-ap)<=5)r=[a2,o,s7,f5,ap,b]}
     if(r)fw.push(r)}
    fw.sort((x,y)=>Math.abs(x.length-5)-Math.abs(y.length-5)||y[0]-x[0]);walk=fw[0]||null}
   /* soul (1 Jan 2027): the Motown walk-up, A's root, up its chord (3rd, or 3rd and 5th) to a note 1 to 3 half steps under B's root, then by half
      steps into it (C E F F♯ G into G, C E G G♯ A into Am, D F F♯ G into G); at least four notes, so a 3rd a half step under B's root alone does not count */
   if(c.bassSoul){const cts=chordPcs(A),sw=[];
    for(const a2 of [a,a-12,a+12]){if(!have.has(a2))continue;const t3=[a2+4,a2+3].find(m=>cts.has(mod(m))),t5=cts.has(mod(a2+7))?a2+7:null;if(t3==null)continue;
     for(const t of [t3,t5]){if(t==null)continue;const d=b-t;if(d<1||d>3)continue;const r=[a2];if(t===t5)r.push(t3);r.push(t);for(let m=t+1;m<b;m++)r.push(m);r.push(b);
      if(r.length>=4&&r.every(m=>have.has(m)))sw.push(r)}}
    sw.sort((x,y)=>Math.abs(x.length-5)-Math.abs(y.length-5)||Math.abs(x[0]-b)-Math.abs(y[0]-b));walk=sw[0]||null}}
  if(!walk)return{variants:[],error:'No bass run fits these chords.'};
  c.closeNotes=walk.map(m=>m-b);c.target='bass';c.register='low';c.launch='bass';c.bassWalk=walk;if(c.count<walk.length+2)c.count=walk.length+2}
 /* genre fills (26 Dec 2026, fills plan S8): the mood's shapes join the player's, so a genre is not mostly one shape (folk was answer in 10 of 20: three of its four players list it) */
 const formsUsed=c.form==='auto'?(c.seedNotes.length&&!c.seedOpen?['hook','answer','sequence']:TECH_FORMS[c.tech]||(c.cellRhythm&&profile.forms&&mood.forms?profile.forms.concat(mood.forms):profile.forms||mood.forms)).concat(openFeature(c)&&!c.seedNotes.length?['pedal','pedalhigh']:[]).filter((f,i,a)=>a.indexOf(f)===i):[c.form],variants=[],seen=new Set(),attempts=clamp(c.variants||48,8,96),seed=Number(c.seed)||1;
 let lastError='These targets and fretboard choices do not make a playable phrase. Try clearing the interior target or seed, choosing more time, or widening the fret window.';
 for(let v=0;v<attempts*2&&variants.length<Math.min(attempts,48);v++){
  /* an echo needs room (31 Dec 2026, fills audit): the idea's octave echo gets the notes between the middle and the last two, so under 9 notes it
     is one or two notes, a lone dip of an octave and straight back up; chosen by itself (auto) it is passed over then, picked by hand it stays */
  if(formsUsed[v%formsUsed.length]==='echo'&&Number(c.count)<9&&formsUsed.some(f=>f!=='echo'))continue;
  const random=rngFor(seed+v*7919),form=formsUsed[v%formsUsed.length];let R=timing(c,profile,mood,random,form);if(R.error){lastError=R.error;continue}
  /* a hook played twice keeps its rhythm the second time (21 Dec 2026): the gaps between its notes repeat, or this rhythm is passed over */
  if(c.seedRepeat&&c.seedNotes?.length>=4){const L=c.seedNotes.length/2,b=R.beats||[],d=R.durs||[],q=x=>Math.round(x*4)/4;
   /* copy the first statement's rhythm onto the second, from the beat (or half beat) it starts on, if it fits before the next note */
   if(b.length>=2*L+1){const st=Math.max(q(b[L]),b[L-1]+Math.min(.5,b[1]-b[0])),sh=st-b[0],fits=b[L-1]+sh<b[2*L]-.24&&st>=b[L-1]+.24;
    if(fits){for(let i=0;i<L;i++){b[L+i]=b[i]+sh;d[L+i]=i<L-1?d[i]:Math.min(d[i],b[2*L]-b[L+i]-.02)}}}
   if(b.length<2*L+1||[...Array(L-1).keys()].some(i=>Math.abs((b[i+1]-b[i])-(b[L+i+1]-b[L+i]))>.02)||b[L]-b[L-1]<.24){lastError='The hook does not fit twice in this rhythm.';continue}}
  let phrase=candidateLine({...c,palette},A,B,pool,scale,profile,mood,form,R,random,v);if(!phrase)continue;
  /* a suspension holds its note (27 Dec 2026 recheck: neo-soul and dreamy restruck it, D E E A A A F♯ A B): in genre fills the same pitch
     struck again straight after is tied into one longer note, so the line holds, then lets it fall; the landing is never tied */
  if(c.cellRhythm&&form==='suspension'&&R.beats&&R.durs&&phrase.line.length===R.beats.length){const L=phrase.line,b=R.beats,d=R.durs,keep=[0],dd=d.slice();
   for(let i=1;i<L.length;i++){const k=keep[keep.length-1];if(i<L.length-1&&L[i]===L[k])dd[k]=Math.max(dd[k],b[i]+d[i]-b[k]);else keep.push(i)}
   if(keep.length<L.length&&keep.length>=3){phrase={...phrase,line:keep.map(i=>L[i])};R={...R,beats:keep.map(i=>b[i]),durs:keep.map(i=>dd[i]),tied:L.length-keep.length}}}
  const pos=finger(c,phrase.line,pool,A,B,profile);if(!pos)continue;
  const result=enrich(c,A,B,pos.pos,R,form,profile,scale,supportPool,random);
  const key=JSON.stringify(result.events.map(e=>[e.beat,...e.notes.map(n=>[n.m,n.s,n.f,n.g||''])]));if(seen.has(key))continue;seen.add(key);
  const summary=summarise(P,form,R,result,seed+v*7919);
  result.events.forEach(e=>e.summary=undefined);result.events[0].summary=summary;
  variants.push({events:result.events,summary,cost:phrase.cost+(pos.cost-(pos.spanC||0))*.25});
 }
 /* raw.keepScale (15 Dec 2026): a genre lick that only fits by leaving the chosen scale is dropped by the caller instead */if(!variants.length&&c.strictScale&&!raw.__strictRetry&&!raw.keepScale)return compose({...raw,scaleNotes:'loose',__strictRetry:true,__opened:true});
 variants.sort((a,b)=>a.cost-b.cost);
 // Interleave contours and endings so Next explores ideas rather than tiny near-duplicates.
 const arranged=[],remaining=variants.slice();while(remaining.length){let ix=remaining.findIndex(v=>!arranged.length||v.summary.formId!==arranged.at(-1).summary.formId||v.summary.target!==arranged.at(-1).summary.target);if(ix<0)ix=0;arranged.push(remaining.splice(ix,1)[0])}
 return{variants:arranged,error:arranged.length?'':lastError,config:c};
}
root.GuitarLabComposer={compose,realize,world,timing:(raw,form)=>{const P=prepare(raw);if(P.error)return P;return timing(P.c,P.profile,P.mood,rngFor(Number(P.c.seed)||1),form||'answer')},normalise,defaults,scaleSteps,cells,moods,forms,techniques,profiles,palettes,rhythms,textures,presets,pcNames,midiName,spellScale,degreeNames,rngFor,chordPcs,parseMotif};
})(typeof window!=='undefined'?window:globalThis);

/* Random musical directions, bounded by playing difficulty and checked by the composer. */
(function(root){
'use strict';
const MC=root.GuitarLabComposer,mod=n=>((n%12)+12)%12;
const levels={
 easy:{name:'Easy',count:[3,6],bars:[1,2],bpm:[55,86],position:7,stretch:[2,3],reach:[3],space:[40,85],tension:[0,15],ornament:[0,20],touch:[0,30],seedMax:2,qualities:['maj','min','5','sus2','sus4'],tech:['voice','arpeggio','embellish','legato','slides','pedal','guidetone','walkup'],texture:['single'],rhythm:['song','straight','lilt','spacious','halftime'],art:['picked','legato'],palette:['auto','majorPent','minorPent','chord'],motion:['smooth']},
 medium:{name:'Medium',count:[6,10],bars:[1,2],bpm:[65,115],position:12,stretch:[3,4],reach:[3,5],space:[25,70],tension:[5,40],ornament:[15,55],touch:[0,50],seedMax:3,qualities:['maj','min','5','sus2','sus4','6','m6','maj7','m7','7','add9','madd9','maj9','m9'],texture:['single','thirds','sixths','octaves','moving','shells','pedal','tenths','spread'],rhythm:['song','straight','lilt','spacious','syncopated','pocket','swing','triplet','dotted','shuffle','halftime','gallop','push'],art:['auto','picked','legato','slides','vibrato'],motion:['smooth','balanced']},
 hard:{name:'Hard',count:[10,16],bars:[2,3],bpm:[80,145],position:19,stretch:[4,5],reach:[5,8],space:[10,60],tension:[20,75],ornament:[35,85],touch:[10,75],seedMax:4,motion:['balanced','bold']},
 complex:{name:'Complex',count:[14,24],bars:[2,4],bpm:[90,175],position:24,stretch:[5,7],reach:[8],space:[0,50],tension:[40,100],ornament:[60,100],touch:[15,100],seedMax:4,texture:['thirds','sixths','fourths','moving','triads','shells','fingerstyle','alternating','pedal','counterpoint','crosspick','ringing','tenths','spread','chordmelody','roll','oblique'],motion:['balanced','bold']}
};
function draw(options={}){
 const level0=levels[options.level]||levels.medium,level=options.open==='feature'?{...level0,position:Math.min(level0.position,7)}:level0,R=MC.rngFor(options.seed||1),pick=a=>a[Math.floor(R()*a.length)],integer=(a,b)=>a+Math.floor(R()*(b-a+1)),range=a=>integer(a[0],a[1]);
 const catalog=options.chords||[],qualities=catalog.filter(c=>!level.qualities||level.qualities.includes(c.q)),available=qualities.length?qualities:catalog;
 if(!available.length)throw Error('No chord vocabulary is available to randomize.');
 const stretch=pick(level.stretch),reach=pick(level.reach),texture=pick(level.texture||MC.textures.map(x=>x[0])),tech=pick((level.tech||MC.techniques.map(x=>x.id)).filter(id=>MC.techniques.some(t=>t.id===id)));
 function grip(){
  const saved=(options.grips||[]).filter(g=>{const fs=g.frets?.filter(f=>f!==null)||[],stopped=fs.filter(f=>f>0);return fs.length&&fs.every(f=>f>=0&&f<=level.position)&&(!stopped.length||Math.max(...stopped)-Math.min(...stopped)<=stretch)&&(!level.qualities||available.some(c=>c.q===g.q))});
  if(saved.length&&R()<.12){const g=pick(saved),known=catalog.find(c=>c.q===g.q),custom=!!g.custom||!known,pcs=custom?[...new Set(g.frets.flatMap((f,s)=>f===null?[]:[mod([40,45,50,55,59,64][s]+f)]))]:known.intervals.map(i=>mod(g.r+i));return {...g,q:known?g.q:'maj',custom,frets:g.frets.slice(),pcs}}
  const chord=pick(available),r=integer(0,11),pcs=chord.intervals.map(i=>mod(r+i)),name=MC.pcNames[r]+(chord.label||chord.q),shapes=(options.getShapes?.(r,chord.q)||[]).filter(s=>{
   if(!s.frets||!s.frets.some(f=>f!==null)||s.frets.some(f=>f!==null&&(f<0||f>level.position)))return false;
   const stopped=s.frets.filter(f=>f>0);return !stopped.length||Math.max(...stopped)-Math.min(...stopped)<=stretch;
  });
  if(shapes.length&&R()<.55)return {r,q:chord.q,custom:false,frets:pick(shapes).frets.slice(),label:name,pcs};
  const anchor=integer(0,Math.max(0,level.position-stretch)),frets=Array(6).fill(null),strings=[0,1,2,3,4,5],size=integer(1,options.level==='easy'?3:options.level==='medium'?4:6);
  for(let i=strings.length-1;i>0;i--){const j=integer(0,i);[strings[i],strings[j]]=[strings[j],strings[i]]}
  for(const s of strings){const choices=[];for(let f=anchor;f<=Math.min(level.position,anchor+stretch);f++)if(pcs.includes(mod([40,45,50,55,59,64][s]+f)))choices.push(f);if(choices.length)frets[s]=pick(choices);if(frets.filter(f=>f!==null).length>=size)break}
  if(frets.every(f=>f===null)){const s=integer(0,5);frets[s]=integer(anchor,Math.min(level.position,anchor+stretch))}
  const actual=[...new Set(frets.flatMap((f,s)=>f===null?[]:[mod([40,45,50,55,59,64][s]+f)]))],notes=frets.flatMap((f,s)=>f===null?[]:[[40,45,50,55,59,64][s]+f]);
  return {r,q:chord.q,custom:true,frets,pcs:actual,label:notes.length===1?MC.midiName(notes[0]):'Custom '+MC.pcNames[r]+' grip'};
 }
 const from=grip(),to=grip(),key=integer(0,11),keyMode=pick(['major','minor']),mood=pick(MC.moods).id,artist=pick(MC.profiles).id,form=pick(MC.forms).id;
 const rhythm=pick(level.rhythm||MC.rhythms.map(x=>x[0])),meter=pick(['4','3','2']),sub=rhythm==='triplet'||meter==='2'?3:4;
 const bars=pick(Array.from({length:level.bars[1]-level.bars[0]+1},(_,i)=>i+level.bars[0]).filter(b=>b*Number(meter)*sub>=level.count[0]-1));
 const placements=['auto','start','pickup2','pickup1'].filter(p=>(p==='pickup1'?sub:p==='pickup2'?sub*2:bars*Number(meter)*sub)>=level.count[0]-1),placement=pick(placements);
 const capacity=placement==='pickup1'?sub:placement==='pickup2'?sub*2:bars*Number(meter)*sub,count=integer(level.count[0],Math.min(level.count[1],capacity+1));
 let strings=pick(['all','top3','middle','low','s5','s4','s3','s2','s1','s0']);
 if(texture!=='single'&&/^s/.test(strings))strings=pick(['all','top3','middle','low']);
 const used=[...from.frets,...to.frets].filter(f=>f!==null),bottom=Math.min(...used),top=Math.max(...used),minFret=integer(0,bottom),highFloor=Math.min(24,Math.max(top,minFret+4)),maxFret=integer(highFloor,Math.max(highFloor,Math.min(24,Math.max(top+2,level.position))));
 const open=options.open||pick(['allow','prefer','avoid']),tuning=[40,45,50,55,59,64],stringIds=strings==='top3'?[3,4,5]:strings==='middle'?[1,2,3,4]:strings==='low'?[0,1,2]:/^s/.test(strings)?[+strings[1]]:[0,1,2,3,4,5],pool=[];
 for(const s of stringIds)for(let f=minFret;f<=maxFret;f++){if(open==='avoid'&&f===0)continue;if(tech==='harmonics'){if([5,7,12].includes(f))pool.push(tuning[s]+(f===5?24:f===7?19:12))}else pool.push(tuning[s]+f)}
 const pcs=new Set(pool.map(mod)),fromNotes=from.frets.flatMap((f,s)=>f===null?[]:[tuning[s]+f]),toNotes=to.frets.flatMap((f,s)=>f===null?[]:[tuning[s]+f]),keySteps=keyMode==='minor'?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11];
 const launches=['auto',...(pool.includes(Math.max(...fromNotes))?['top']:[]),...(pool.includes(Math.min(...fromNotes))?['bass']:[]),...(pcs.has(from.r)?['r']:[]),...keySteps.flatMap((iv,i)=>pcs.has(mod(key+iv))?['key:'+i]:[])];
 const targets=[...(to.pcs.some(pc=>pcs.has(pc))?['any']:[]),...(pool.includes(Math.max(...toNotes))?['top']:[]),...(pool.includes(Math.min(...toNotes))?['bass']:[]),...to.pcs.flatMap(pc=>pcs.has(pc)?['iv:'+mod(pc-to.r)]:[]),...[2,5,9].flatMap(iv=>pcs.has(mod(to.r+iv))?['col:'+iv]:[])];
 const motifs=['1 2','3 2','5 3','6 5','1 2 3','3 2 1','5 3 2','6 5 3','1 2 3 2','3 2 1 2','5 6 5 3','1 b3 4 3'],motif=R()<.3?pick(motifs.filter(m=>m.split(' ').length<=Math.min(level.seedMax,count-2))):'';
 const settings={mood,artist,form,tech,texture,palette:pick(level.palette||MC.palettes.map(x=>x[0])),rhythm,art:pick(level.art||['auto','picked','legato','slides','bends','vibrato','mixed','ornate']),count,bars,meter,space:range(level.space),tension:range(level.tension),ornament:range(level.ornament),variation:MC.defaults.variation,register:pick(['auto','low','middle','high']),motion:pick(level.motion),target:targets.length?pick(targets):'any',approach:pick(tech==='harmonics'?['auto','free']:['auto','step','below','above','enclose','free']),launch:motif?'auto':pick(launches),minFret,maxFret,strings,open,stretch,reach,placement,bassLevel:integer(15,85),touch:range(level.touch),motif,feature:pick(['off','off','off',...keySteps.map((_,i)=>'key:'+i),...Array.from(pcs,pc=>'pc:'+pc)]),featureAt:pick(['.25','.5','.75'])};
 return {level:options.level||'medium',settings,from,to,key,keyMode,keyValue:key+'|'+keyMode,bpm:range(level.bpm),seed:integer(1,1e9)};
}
/* ---------- Musical shuffle (24 Nov 2026): one musical idea, everything chosen to fit it ----------
   A style (its moods, players, techniques, textures, rhythms, colour, tempo and usual keys), a chord move that means
   something in a key (5 → 1 home, 4 → 4m, ♭6 → ♭7 …) played as real shapes near each other, and a target on the
   arrival chord that suits the move. The difficulty level still sets how many notes, how fast and how far up the neck. */
const SUF={maj:'',min:'m','5':'5','6':'6',m6:'m6',maj7:'maj7',m7:'m7','7':'7',maj9:'maj9',m9:'m9','9':'9',sus2:'sus2',sus4:'sus4','6/9':'6/9','7sus4':'7sus4',madd9:'m(add9)',add9:'add9',m7b5:'m7♭5',dim:'dim'};
const KEYN={major:['C','D♭','D','E♭','E','F','F♯','G','A♭','A','B♭','B'],minor:['C','C♯','D','E♭','E','F','F♯','G','G♯','A','B♭','B']};
// chord names spelt from the key's own letters (C♯m in E major, not D♭m)
const LET='CDEFGAB',NAT={C:0,D:2,E:4,F:5,G:7,A:9,B:11},STEP=[0,1,1,2,2,3,3,4,5,5,6,6];
function spellIn(pc,key,mode){const kn=KEYN[mode][mod(key)],L=LET.indexOf(kn[0]),letter=LET[(L+STEP[mod(pc-key)])%7],acc=mod(pc-NAT[letter]+6)-6;return Math.abs(acc)>1?KEYN.major[mod(pc)]:letter+(acc===1?'♯':acc===-1?'♭':'')}
// chord roles: M = major-sounding, m = minor-sounding, D = dominant (leads home)
const MOVES={
 home:{mode:'major',a:[7,'D'],b:[0,'M'],name:'5 → 1',why:'the strongest way home',target:['iv:0','iv:4']},
 lift:{mode:'major',a:[0,'M'],b:[5,'M'],name:'1 → 4',why:'home opening up',target:['iv:4','iv:0','col:2']},
 away:{mode:'major',a:[0,'M'],b:[7,'M'],name:'1 → 5',why:'stepping out, building tension',target:['iv:4','iv:7']},
 amen:{mode:'major',a:[5,'M'],b:[0,'M'],name:'4 → 1',why:'the soft “amen” home',target:['iv:4','iv:0']},
 twin:{mode:'major',a:[0,'M'],b:[9,'m'],name:'1 → 6',why:'home to its sad twin',target:['iv:3','iv:0']},
 climb:{mode:'major',a:[5,'M'],b:[7,'D'],name:'4 → 5',why:'the climb before home',target:['iv:4','iv:10']},
 twofive:{mode:'major',a:[2,'m'],b:[7,'D'],name:'2 → 5',why:'the jazz and soul approach',target:['iv:4','iv:10']},
 popdrop:{mode:'major',a:[9,'m'],b:[5,'M'],name:'6 → 4',why:'the pop slide down',target:['iv:4','iv:7']},
 borrow:{mode:'major',a:[5,'M'],b:[5,'m'],name:'4 → 4m',why:'the borrowed minor 4: one note falls and it aches',target:['iv:3']},
 hero:{mode:'major',a:[8,'M'],b:[10,'M'],name:'♭6 → ♭7',why:'the heroic lift',target:['iv:4','iv:0']},
 mixo:{mode:'major',a:[10,'M'],b:[0,'M'],name:'♭7 → 1',why:'the rock-and-folk way home',target:['iv:0','iv:4']},
 turn:{mode:'major',a:[7,'D'],b:[9,'m'],name:'5 → 6',why:'it promises home and turns away',target:['iv:0','iv:3']},
 soulstep:{mode:'major',a:[5,'M'],b:[4,'m'],name:'4 → 3',why:'a soulful step down',target:['iv:3','iv:7']},
 circle:{mode:'major',a:[4,'m'],b:[9,'m'],name:'3 → 6',why:'round the circle of 5ths',target:['iv:3','iv:0']},
 lydlift:{mode:'major',a:[0,'M'],b:[2,'M'],name:'1 → 2',why:'the major 2: a lydian, floating lift',target:['iv:4','iv:0']},
 minhome:{mode:'minor',a:[7,'D'],b:[0,'m'],name:'5 → 1',why:'the major 5 pulls home in minor',target:['iv:0','iv:3']},
 andal:{mode:'minor',a:[8,'M'],b:[7,'D'],name:'♭6 → 5',why:'the Andalusian fall',target:['iv:4','iv:0']},
 minhero:{mode:'minor',a:[8,'M'],b:[10,'M'],name:'♭6 → ♭7',why:'the lift out of minor',target:['iv:4','iv:0']},
 minmixo:{mode:'minor',a:[10,'M'],b:[0,'m'],name:'♭7 → 1',why:'the rock way home in minor',target:['iv:0','iv:3']},
 minfour:{mode:'minor',a:[0,'m'],b:[5,'m'],name:'1 → 4',why:'minor to minor, the blues of minor keys',target:['iv:3','iv:0']},
 dorian:{mode:'minor',a:[0,'m'],b:[5,'M'],name:'1 → 4 (major)',why:'the major 4: Dorian brightness',target:['iv:4','iv:0']},
 relmaj:{mode:'minor',a:[0,'m'],b:[3,'M'],name:'1 → ♭3',why:'minor opening to its relative major',target:['iv:4','iv:0']},
 phryg:{mode:'minor',a:[1,'M'],b:[0,'m'],name:'♭2 → 1',why:'the ♭2 slides home, dark and Spanish',target:['iv:0','iv:3']},
 /* Spanish moves (16 Dec 2026, fills plan S5): the Andalusian fall step by step, the Phrygian rocking and the Spanish half cadence */
 andalstart:{mode:'minor',a:[0,'m'],b:[10,'M'],name:'1 → ♭7',why:'the Andalusian fall begins, a whole step down',target:['iv:4','iv:0']},
 andalmid:{mode:'minor',a:[10,'M'],b:[8,'M'],name:'♭7 → ♭6',why:'the middle of the Andalusian fall',target:['iv:4','iv:0']},
 minfive:{mode:'minor',a:[5,'m'],b:[7,'D'],name:'4 → 5',why:'the minor 4 rising to the major 5, the Spanish half cadence',target:['iv:4','iv:10']},
 phrygup:{mode:'minor',a:[0,'m'],b:[1,'M'],name:'1 → ♭2',why:'home lifting a half step to the ♭2, the Phrygian rocking',target:['iv:4','iv:0']},
 /* film scores (22 Dec 2026, fills plan S5) */
 minsix:{mode:'minor',a:[0,'m'],b:[8,'M'],name:'1 → ♭6',why:'minor home sinking to the ♭6, the film-score sigh',target:['iv:4','iv:0']},
 blues14:{mode:'major',a:[0,'D'],b:[5,'D'],name:'1 → 4',why:'the blues move to the 4',target:['iv:4','iv:10']},
 blues51:{mode:'major',a:[7,'D'],b:[5,'D'],name:'5 → 4',why:'the blues turnaround falling back',target:['iv:4','iv:0']}};
const STYLES=[
 {id:'folk',name:'Folk fingerpicking',moods:['wistful','warm','nostalgic','tender','hopeful'],artists:['drake','simon','taylor','buckingham'],tech:['fs','campanella','voice','embellish','arpeggio','legato'],texture:['fingerstyle','alternating','ringing','single'],rhythm:['song','lilt','straight'],art:['legato','picked'],palette:['auto','majorPent'],bpm:[70,100],keys:{major:[7,0,2,9,4],minor:[4,9,2]},moves:['lift','amen','away','twin','popdrop','home','minfour','relmaj','minhome'],M:['maj','add9','sus2','maj7'],m:['min','m7','madd9'],D:['maj','7','sus4'],open:'prefer',space:[50,80]},
 {id:'country',name:'Country picking',moods:['playful','hopeful','warm','uplifting'],artists:['atkins','travis','watson','rice','tuttle','emmanuel'],tech:['fs','walkup','embellish','crosspick','pedal','oblique'],texture:['alternating','fingerstyle','crosspick','single'],rhythm:['straight','song','gallop'],art:['picked','legato','slides','bends'],palette:['majorPent','auto','majorBlues'],bpm:[88,130],keys:{major:[7,0,2,9,4,5,10]}/* + F and B♭, the western swing and fiddle keys (22 Dec 2026, S5) */,moves:['lift','away','home','amen','climb','twin','turn'],/* + 1 → 6 and 5 → 6, the ballad turns (22 Dec 2026, S5) */M:['maj','6'],m:['min'],D:['7','maj'],open:'prefer',space:[25,60]},
 {id:'soul',name:'Soul pocket',moods:['soulful','laidback','groovy','warm'],artists:['mayfield','cropper','mayer','sharkey'],tech:['sixths','movingds','double','embellish','slides','voice'],texture:['sixths','thirds','moving','single'],rhythm:['pocket','syncopated','push'],art:['slides','legato'],palette:['auto','majorPent','majorBlues'],bpm:[70,98],keys:{major:[3,8,5,10,0,7,2]},moves:['soulstep','twofive','lift','amen','circle','home'],M:['maj7','maj','6','maj9'],m:['m7','m9','min'],D:['7','9','7sus4'],open:'allow',space:[35,70]},
 {id:'blues',name:'Slow blues',moods:['bluesy','soulful','lonely','yearning'],artists:['bb','albertKing','srv','trucks','mayer','ford'],tech:['bl','bends','slides','voice'],texture:['single','single','sixths'],rhythm:['triplet','shuffle','swing'],art:['bends','bends','bends','slides'],palette:['blues','minorPent','majorBlues'],bpm:[58,88],keys:{major:[9,4,7,0,10]},moves:['blues14','blues51','home','amen','away'],/* + 4 → 1 and the 1 → 5 turnaround (22 Dec 2026, S5) */M:['7','9'],m:['m7'],D:['7','9'],open:'allow',space:[45,80],tension:[20,55]},
 {id:'jazz',name:'Jazz 2 → 5',moods:['soulful','playful','laidback','bittersweet'],artists:['wes','pass','green','benson','burrell','martino','christian'],tech:['jz','chromatic','guidetone','octaves','shells','voice'],texture:['single','octaves','shells'],rhythm:['swing','swing','swing','straight','triplet'],art:['picked','legato'],palette:['auto','bebopDominant','chord'],approach:['enclose','below','step'],bpm:[96,160],keys:{major:[5,10,3,0,7]},moves:['twofive','home','circle','turn'],M:['maj7','6','maj9','6/9'],m:['m7','m9'],D:['7','9','13','7b9'],open:'avoid',space:[20,55],tension:[30,70]},
 {id:'dream',name:'Dreamy colour',moods:['dreamy','floating','meditative','yearning'],artists:['own','frisell','metheny','greenwood','lage'],tech:['campanella','harmonics','voice','arpeggio','spread'],texture:['ringing','spread','single'],rhythm:['spacious','halftime','lilt'],art:['legato','vibrato'],palette:['lydian','majorPent','auto'],bpm:[58,84],keys:{major:[4,9,2,7,0,11]},moves:['lydlift','lift','amen','twin','popdrop','borrow'],/* + the borrowed minor 4 (22 Dec 2026, S5) */M:['maj7','maj9','add9','sus2','6/9'],m:['m9','madd9','m7'],D:['sus4','7sus4','maj'],open:'prefer',space:[60,90],tension:[5,35]},
 {id:'bossa',name:'Bossa nova',moods:['laidback','bittersweet','warm','nostalgic'],artists:['gilberto','lage','metheny'],tech:['fs','voice','chromatic','guidetone'],texture:['fingerstyle','alternating','single'],rhythm:['bossa','syncopated'],art:['legato','picked'],palette:['auto','chord'],bpm:[110,140],keys:{major:[0,5,2,7,10,3,9]}/* + E♭ and A (22 Dec 2026, S5) */,moves:['twofive','home','circle','soulstep','twin','borrow'],/* + 1 → 6 and the borrowed minor 4, both everywhere in Jobim (22 Dec 2026, S5) */M:['maj7','6','6/9','maj9'],m:['m7','m9'],D:['7','9','7b9'],open:'allow',space:[35,65]},
 {id:'anthem',name:'Rock anthem',moods:['triumphant','uplifting','yearning','cinematic'],artists:['gilmour','santana','beck','hendrix','knopfler'],tech:['bends','slides','voice','pentseq'],texture:['single','single','octaves'],rhythm:['straight','song','halftime'],art:['bends','bends','vibrato'],palette:['majorPent','minorPent','auto'],bpm:[68,112],keys:{major:[4,9,2,7,0],minor:[4,9,2,11]},moves:['hero','mixo','climb','popdrop','away','minhero','minmixo'],M:['maj','5','sus4','add9'],m:['min','m7'],D:['maj','sus4'],open:'allow',space:[30,65]},
 {id:'neosoul',name:'Neo-soul',moods:['soulful','dreamy','yearning','laidback'],artists:['asato','teeple','sharkey','lettieri','mayer','henson'],tech:['double','embellish','slides','legato','triads','movingds'],texture:['moving','thirds','triads','single'],rhythm:['pocket','syncopated','displaced','push'],art:['slides','legato','ornate'],palette:['auto','majorPent','dorian'],bpm:[66,94],keys:{major:[3,8,1,4,11,6]},moves:['soulstep','twofive','circle','lift','borrow','twin','amen'],/* + 1 → 6 and 4 → 1 (22 Dec 2026, S5) */M:['maj9','maj7','add9','6/9'],m:['m9','m7','m11'],D:['9','13','7sus4'],open:'allow',space:[30,65],tension:[20,55]},
 {id:'dark',name:'Dark & cinematic',moods:['dark','mysterious','cinematic','tense','lonely'],artists:['own','greenwood','gilmour','frisell'],tech:['voice','arpeggio','pedal','chromatic','campanella'],texture:['single','pedal','ringing','spread'],rhythm:['spacious','halftime','straight'],art:['legato','vibrato','picked'],palette:['harmonicMinor','auto','phrygian'],fit:true,bpm:[56,86],keys:{minor:[4,9,2,11,0,7]},moves:['andal','minhome','minfour','minhero','phryg','relmaj','minsix'],/* + 1 → ♭3 and 1 → ♭6 (22 Dec 2026, S5) */M:['maj','maj7','add9'],m:['min','madd9','m7'],D:['maj','7','7b9'],open:'allow',space:[50,85],tension:[25,70]},
 {id:'funk',name:'Funk groove',moods:['groovy','playful','restless'],artists:['rodgers','wong','prince','frusciante','lettieri'],tech:['rhythm','double','sixths','embellish'],texture:['single','thirds','sixths'],rhythm:['funk','sixteenths','syncopated'],art:['picked','slides'],palette:['dorian','minorPent','mixolydian'],bpm:[92,116],keys:{minor:[4,9,2,7]},moves:['dorian','minfour','minmixo'],M:['7','9','maj'],m:['m7','m9'],D:['7','9'],open:'allow',space:[20,50]},
 {id:'spanish',name:'Spanish colour',moods:['tense','dark','cinematic','mysterious'],artists:['paco','own'],tech:['voice','arpeggio','chromatic','fs'],texture:['single','fingerstyle'],rhythm:['triplet','triplet','hemiola','straight'],art:['picked','legato'],palette:['phrygianDominant','phrygian','harmonicMinor','minor'],fit:true,bpm:[84,130],keys:{minor:[4,9,2,11,6,7]},moves:['phryg','andal','minhome','andalstart','andalmid','minfive','phrygup'],M:['maj','maj7'],m:['min','m7'],D:['maj','7'],open:'prefer',space:[25,60]}];
/* ---------- Simple view (3 Dec 2026): genres ----------
   Six more styles (shuffle blues, rock riffing, funk in major, gospel, pop, minor jazz), and GENRES: what the Simple view of
   Fills & connections offers. Each genre is one or more styles (their moods, players, techniques, textures, rhythms, colours,
   tempos, keys and chord moves are the genre's vocabulary) plus the scales that suit it, best first. */
STYLES.push(
 {id:'shuffle',name:'Shuffle blues',moods:['bluesy','groovy','playful','restless'],artists:['srv','albertKing','bb','ford','hendrix'],tech:['bl','bends','pentseq','slides','double'],texture:['single','single','thirds','sixths'],rhythm:['shuffle','triplet','swing'],art:['bends','bends','bends','slides'],palette:['blues','minorPent','majorBlues'],bpm:[92,132],keys:{major:[4,9,7,0,2],minor:[9,4,2,7]},moves:['blues14','blues51','home','amen','away','minfour','minhome','minmixo'],M:['7','9'],m:['m7','min'],D:['7','9'],open:'allow',space:[30,65],tension:[20,55],free:true},
 {id:'rock',name:'Rock riffing',moods:['restless','urgent','triumphant','groovy'],artists:['hendrix','gilmour','frusciante','srv','beck','santana'],tech:['bends','pentseq','slides','double','fourths','legato','octaves'],texture:['single','single','octaves','fourths','thirds'],rhythm:['straight','push','syncopated','sixteenths','halftime'],art:['bends','bends','bends','vibrato','slides'],palette:['minorPent','blues','majorPent','mixolydian'],bpm:[96,140],keys:{major:[4,9,2,7,0],minor:[4,9,2,7,11]},moves:['mixo','hero','away','lift','climb','minmixo','minhero','minfour','relmaj'],M:['5','maj','sus4','add9'],m:['5','min','m7'],D:['5','maj','7'],open:'allow',space:[20,55],tension:[15,50]},
 {id:'funkmaj',name:'Funk in major',moods:['groovy','playful','uplifting'],artists:['rodgers','wong','prince','cropper','mayfield'],tech:['rhythm','double','sixths','embellish','slides','movingds'],texture:['single','thirds','sixths'],rhythm:['funk','sixteenths','syncopated','push'],art:['picked','slides'],palette:['majorPent','mixolydian','majorBlues'],bpm:[96,120],keys:{major:[4,9,2,7,0]},moves:['lift','mixo','twofive','blues14','climb'],M:['9','7','maj7','6','maj'],m:['m7','m9'],D:['9','7','13'],open:'allow',space:[20,50],free:true},
 {id:'gospel',name:'Gospel',moods:['soulful','uplifting','warm','triumphant'],artists:['mayfield','sharkey','cropper','mayer'],tech:['sixths','chromatic','walkup','embellish','double','voice'],texture:['sixths','thirds','single'],rhythm:['pocket','triplet','swing','push'],art:['slides','legato'],palette:['majorBlues','majorPent','auto'],bpm:[66,96],keys:{major:[5,10,3,8,0,7]},moves:['amen','soulstep','home','twofive','circle','borrow','lift'],M:['maj7','6','maj9','add9','6/9','maj'],m:['m7','m9'],D:['7','9','13','7sus4'],open:'allow',space:[30,65],tension:[15,45]},
 {id:'pop',name:'Pop melody',moods:['hopeful','uplifting','warm','nostalgic','bittersweet'],artists:['mayer','buckingham','knopfler','own'],tech:['voice','embellish','slides','legato','arpeggio','double'],texture:['single','single','thirds','sixths'],rhythm:['song','syncopated','push','straight'],art:['slides','legato','picked'],palette:['majorPent','auto','major'],bpm:[84,120],keys:{major:[0,7,2,9,4,5],minor:[9,4,2]},moves:['popdrop','lift','away','twin','climb','home','amen','relmaj','minhero','minmixo'],M:['maj','add9','sus2','maj7'],m:['min','m7'],D:['maj','sus4','7'],open:'allow',space:[35,70]},
 {id:'jazzminor',name:'Minor jazz',moods:['bittersweet','mysterious','soulful','laidback'],artists:['wes','pass','green','martino','django','benson'],tech:['jz','chromatic','guidetone','octaves','voice','diminished'],texture:['single','octaves','shells'],rhythm:['swing','swing','swing','straight','triplet'],art:['picked','legato'],palette:['melodicMinor','harmonicMinor','chord','dorian'],approach:['enclose','below','step'],bpm:[96,160],keys:{minor:[9,2,7,0,5]},moves:['minhome','minfour','andal','relmaj'],M:['maj7','6'],m:['m7','m9','m6'],D:['7','7b9','9'],open:'avoid',space:[20,55],tension:[30,70]});
const GENRES=[
 {id:'blues',name:'Blues',sub:'bends, shuffle, the ♭7',styles:['blues','shuffle'],scales:['blues','minorPent','majorBlues','majorPent','mixolydian','dorian'],why:'call-and-response phrases, bends into the ♭3 and 5, the ♭7 everywhere'},
 {id:'rock',name:'Rock',sub:'pentatonic, bends, power',styles:['rock','anthem'],scales:['minorPent','majorPent','blues','mixolydian','dorian','minor'],why:'pentatonic shapes, bends and big ♭7 → 1 and ♭6 → ♭7 moves'},
 {id:'funk',name:'Funk',sub:'16ths, double-stops',styles:['funk','funkmaj'],scales:['dorian','minorPent','mixolydian','blues','majorPent'],why:'short clipped 16th hooks, double-stops and 9th chords'},
 {id:'soul',name:'Soul & R&B',sub:'6ths, slides, pocket',styles:['soul'],scales:['majorPent','majorBlues','major','mixolydian','dorian'],why:'sliding 6ths and 3rds sitting in the pocket'},
 {id:'neosoul',name:'Neo-soul',sub:'9ths, hammer-ons',styles:['neosoul'],scales:['dorian','majorPent','major','lydian','minorPent'],why:'lush 9ths, hammer-on ornaments and moving double-stops'},
 {id:'gospel',name:'Gospel',sub:'6ths, walk-ups, amen',styles:['gospel'],scales:['majorBlues','majorPent','major','mixolydian'],why:'church 6ths, walk-ups and the 4 → 1 amen'},
 {id:'jazz',name:'Jazz',sub:'2 → 5 → 1, swing',styles:['jazz','jazzminor'],scales:['bebopDominant','bebopMajor','chord','major','melodicMinor','altered','diminished'],why:'chord-tone lines with enclosures over 2 → 5 → 1'},
 {id:'bossa',name:'Bossa nova',sub:'thumb and melody',styles:['bossa'],scales:['major','chord','lydian','dorian','melodicMinor'],why:'a thumb bass under a soft syncopated melody, 7ths and 9ths'},
 {id:'folk',name:'Folk',sub:'fingerpicked, open strings',styles:['folk'],scales:['majorPent','major','minorPent','minor','mixolydian','dorian'],why:'fingerpicked lines with open strings ringing'},
 {id:'country',name:'Country',sub:'twang, walk-ups',styles:['country'],scales:['majorPent','majorBlues','major','mixolydian'],why:'major-pentatonic twang, bass walk-ups and crosspicking'},
 {id:'pop',name:'Pop',sub:'singing lines, hooks',styles:['pop'],scales:['majorPent','major','minorPent','minor'],why:'short singable hooks over the familiar pop moves'},
 {id:'dreamy',name:'Dreamy',sub:'ringing, spacious',styles:['dream'],scales:['lydian','majorPent','major','hirajoshi','wholeTone'],why:'ringing strings, open colours and lots of space'},
 {id:'cinematic',name:'Dark & cinematic',sub:'minor, tension',styles:['dark'],scales:['harmonicMinor','phrygian','minor','hirajoshi','diminished'],why:'minor-key tension, pedal notes and the ♭6 → 5 fall'},
 {id:'spanish',name:'Spanish',sub:'♭2, flamenco colour',styles:['spanish'],scales:['phrygianDominant','phrygian','harmonicMinor','minor'],why:'the ♭2 sliding home and the flamenco scale'}];
/* techniques and textures that put two or more notes together (6 Dec 2026, Notes at once) */
const DS_TECH=['tenths','spread','chordmelody','oblique','dyadslides','double','sixths','fourths','movingds','octaves','triads','shells','ns'],DS_TEX=['thirds','sixths','fourths','octaves','moving','triads','shells','tenths','spread','chordmelody','oblique'],BASS_TEX=['fingerstyle','alternating','pedal','counterpoint','basswalk'];
function drawMusical(options={}){
 const level0=levels[options.level]||levels.medium,level1=options.open==='feature'?{...level0,position:Math.min(level0.position,7)}:level0,level=options.levelOver?{...level1,...options.levelOver}:level1,R=MC.rngFor(options.seed||1),pick=a=>a[Math.floor(R()*a.length)],integer=(a,b)=>a+Math.floor(R()*(b-a+1)),range=a=>integer(a[0],a[1]);
 const catalog=options.chords||[],has=q=>catalog.some(c=>c.q===q),easy=options.level==='easy',T6=[40,45,50,55,59,64];
 const inter=(want,allowed)=>{const w=(want||[]).filter(x=>!allowed||allowed.includes(x));return w.length?w:null};
 const fits=STYLES.filter(x=>inter(x.rhythm,level.rhythm)&&(!level.tech||inter(x.tech,level.tech))),style=options.styleDef||(options.style?STYLES.find(x=>x.id===options.style)||pick(fits):pick(fits.length?fits:STYLES)),modes=Object.keys(style.keys),
  keyMode=options.keyMode==='major'||options.keyMode==='minor'?options.keyMode:pick(modes),keyList=(options.keysOver&&options.keysOver[keyMode])||style.keys[keyMode]||[0,7,2,9,4],key=options.key!=null?mod(options.key):pick(keyList);
 /* 6 Dec 2026: options.ends = {from,to}: your own chords (Chord A and Chord B from Detailed, any grip, even one note) instead of a chord move the style picks */
 const ends=options.ends&&options.ends.from&&options.ends.to&&Array.isArray(options.ends.from.frets)&&Array.isArray(options.ends.to.frets)?options.ends:null;
 const moveIds=ends?[]:style.moves.filter(id=>MOVES[id].mode===keyMode),move=ends?{name:'Your chords',why:'as you set them in Detailed',target:['iv:4','iv:3','iv:0','iv:7']}:MOVES[pick(moveIds.length?moveIds:Object.keys(MOVES).filter(id=>MOVES[id].mode===keyMode))];
 // qualities for each role, simpler when the level is easy
 const scale=new Set((keyMode==='minor'?[0,2,3,5,7,8,10,11]:[0,2,4,5,7,9,11]).map(i=>mod(key+i)));
 // colours (7ths, 9ths, 6ths) stay in the key; the triad itself may be borrowed when the move says so. Blues keeps its ♭7s.
 const inKey=(q,r)=>{if(style.id==='blues'||style.free)return true;const c=catalog.find(x=>x.q===q);if(!c)return false;return c.intervals.filter(i=>![0,3,4,7].includes(mod(i))&&!(q==='sus2'&&mod(i)===2)&&!(q==='sus4'&&mod(i)===5)&&!(q==='7sus4'&&mod(i)===5)).every(i=>scale.has(mod(r+i)))};
 const roleQ=(role,r)=>{let l=(style[role]||['maj']).filter(has).filter(q=>r==null||inKey(q,r));if(easy)l=l.filter(q=>['maj','min','7','sus2','sus4','5','6'].includes(q));if(level.qualities)l=l.filter(q=>level.qualities.includes(q)||(q==='7'&&!easy));if(!l.length)l=[role==='m'?'min':role==='D'?(has('7')?'7':'maj'):'maj'].filter(has);return l};
 const shapesFor=(r,q)=>(options.getShapes?.(r,q)||[]).filter(sh=>sh.frets&&sh.frets.some(f=>f!==null)&&sh.frets.every(f=>f===null||(f>=0&&f<=level.position))&&(()=>{const st=sh.frets.filter(f=>f>0);return !st.length||Math.max(...st)-Math.min(...st)<=Math.max(...level.stretch)})());
 const pos=fr=>{const st=fr.filter(f=>f>0);return st.length?Math.min(...st):0},opens=fr=>fr.filter(f=>f===0).length;
 /* the scale fits both chords (16 Dec 2026, styles marked fit: Spanish, dark): the style's scales ('auto' = the key's own), counted from the key,
    or Phrygian dominant from a chord's root; each with how many notes of the two chords it leaves out */
 const fitPals=style.fit?(inter(style.palette,level.palette)||['auto']).filter(p=>keyMode==='minor'?!['majorPent','majorBlues','major','lydian','mixolydian','bebopMajor','bebopDominant'].includes(p):!['minor','harmonicMinor','melodicMinor','phrygian','phrygianDominant','dorian','locrian'].includes(p)):[];
 const stp=p=>(MC.scaleSteps&&MC.scaleSteps[p==='auto'?(keyMode==='minor'?'minor':'major'):p])||null,qpcs=(r,q)=>{const k=catalog.find(c=>c.q===q);return k?k.intervals.map(i=>mod(r+i)):[r]};
 const scaleFits=(fa,fb)=>{const need=[...new Set([...fa.pcs,...fb.pcs].map(x=>mod(x)))],c=[];for(const p of fitPals){const st=stp(p);if(!st)continue;for(const [rk,r] of [['key',key],['A',fa.r],['B',fb.r]]){if(rk!=='key'&&p!=='phrygianDominant')continue;const sc=new Set(st.map(d=>mod(r+d)));if(!c.some(x=>x[0]===p&&x[2]===r))c.push([p,rk,r,need.filter(x=>!sc.has(x)).length])}}return c};
 // choose qualities and shapes for both chords together: close on the neck, open strings when the style likes them (and, for fit styles, chords one of its scales holds together)
 let best=null;if(!ends)for(let t=0;t<10;t++){const ra=mod(key+move.a[0]),rb=mod(key+move.b[0]),qa=pick(roleQ(move.a[1],ra)),qb=pick(roleQ(move.b[1],rb)),A=shapesFor(ra,qa),B=shapesFor(rb,qb);if(!A.length||!B.length)continue;
  if(style.fit&&!scaleFits({r:ra,pcs:qpcs(ra,qa)},{r:rb,pcs:qpcs(rb,qb)}).some(x=>!x[3]))continue;
  for(const sa of A.slice(0,14))for(const sb of B.slice(0,14)){const cost=Math.abs(pos(sa.frets)-pos(sb.frets))+(style.open==='prefer'?-.6*(opens(sa.frets)+opens(sb.frets)):style.open==='avoid'?.5*(opens(sa.frets)+opens(sb.frets)):0)+(sa.frets.filter(f=>f!==null).length<3||sb.frets.filter(f=>f!==null).length<3?2:0)+R()*1.2;
   if(!best||cost<best.cost)best={cost,qa,qb,ra,rb,sa,sb}}if(best&&t>2)break}
 if(!best&&!ends)return null;
 const mk=(r,q,sh)=>{const known=catalog.find(c=>c.q===q);return {r,q,custom:false,frets:sh.frets.slice(),label:spellIn(r,key,keyMode)+(SUF[q]??q),pcs:known?known.intervals.map(i=>mod(r+i)):[...new Set(sh.frets.flatMap((f,s)=>f===null?[]:[mod(T6[s]+f)]))]}};
 const from=ends?{...ends.from,frets:ends.from.frets.slice()}:mk(best.ra,best.qa,best.sa),to=ends?{...ends.to,frets:ends.to.frets.slice()}:mk(best.rb,best.qb,best.sb);
 /* notes at once (6 Dec 2026): 'single' keeps every fill a single-note line (fingerpicked styles keep their thumb bass), 'few' lets a double-stop texture through now and then, 'genre' plays the style as it is */
 const stacks=options.stacks==='single'||options.stacks==='few'?options.stacks:'genre',thumb=['folk','country','bossa','spanish'].includes(style.id);
 const keepDS=stacks==='genre'||(stacks==='few'&&R()<.3),lineTech=l=>keepDS?l:(l.filter(id=>!DS_TECH.includes(id)).length?l.filter(id=>!DS_TECH.includes(id)):['voice']),lineTex=l=>keepDS?l:(l.filter(x=>!DS_TEX.includes(x)&&(thumb||stacks==='genre'||!BASS_TEX.includes(x))).length?l.filter(x=>!DS_TEX.includes(x)&&(thumb||!BASS_TEX.includes(x))):['single']);
 const tech=pick(lineTech(inter(style.tech,level.tech)||style.tech.filter(id=>MC.techniques.some(t=>t.id===id)))),texture=pick(lineTex(inter(style.texture,level.texture)||level.texture||['single'])),rhythm=pick(inter(style.rhythm,level.rhythm)||level.rhythm||['song']),art=pick(inter(style.art,level.art)||level.art||['auto']);
 const palSuits=p=>keyMode==='minor'?!['majorPent','majorBlues','major','lydian','mixolydian','bebopMajor','bebopDominant'].includes(p):!['minor','harmonicMinor','melodicMinor','phrygian','phrygianDominant','dorian','locrian'].includes(p),palList=(inter(style.palette,level.palette)||['auto']).filter(palSuits),palette0=options.palette||pick(palList.length?palList:['auto']),mood=pick(style.moods.filter(id=>MC.moods.some(m=>m.id===id))),artist=pick(style.artists.filter(id=>MC.profiles.some(p=>p.id===id)).concat(['own']));
 const meter=rhythm==='bossa'||rhythm==='funk'||rhythm==='sixteenths'?'4':style.id==='folk'&&R()<.25?'3':'4',sub=rhythm==='triplet'?3:4;
 const bars=pick(Array.from({length:level.bars[1]-level.bars[0]+1},(_,i)=>i+level.bars[0]).filter(b=>b*Number(meter)*sub>=level.count[0]-1));
 const count=integer(level.count[0],Math.min(level.count[1],bars*Number(meter)*sub+1));
 const used0=[...from.frets,...to.frets].filter(f=>f!==null),used=ends&&used0.some(f=>f>0)?used0.filter(f=>f>0):used0,bottom=Math.min(...used),top=Math.max(...used),minFret=Math.max(0,bottom-(style.open==='prefer'?bottom:2)),maxFret=Math.min(24,Math.max(top+4,minFret+5,style.open==='prefer'?5:0));
 const lo=(a,b)=>[Math.max(a[0],b[0]),Math.max(Math.max(a[0],b[0]),Math.min(a[1],b[1]))],bpmR=lo(options.level==='easy'?style.bpm.map(x=>Math.round(x*.75)):options.level==='hard'?[Math.round((style.bpm[0]+style.bpm[1])/2),style.bpm[1]]:style.bpm,level.bpm),/* tempo per level (24 Dec 2026, fills plan S6): Easy is slower than the genre's usual floor (bossa sat at 110 and rock at 96 on Easy, a 16th note quicker than 0.17 s; now the genre's range at three quarters, at most 86 BPM); Hard takes the faster half of the genre's range (it was no faster than Medium) */tension=style.tension?lo(style.tension,level.tension):level.tension,space=lo(style.space,level.space);
 const toPcs=new Set(to.pcs),targets0=move.target.filter(t=>toPcs.has(mod(to.r+(+t.slice(3)))));
 /* the scale a fill is named for holds the note it lands on (7 Dec 2026, accuracy: a D minor pentatonic fill landing on B over G).
    Another of the style's scales that holds it (D Dorian there), else a landing note of B the scale holds. */
 const stepsOf=p=>(MC.scaleSteps&&MC.scaleSteps[p])||null,holds=(p,t,r=key)=>{const st=stepsOf(p);return !st||st.some(d=>mod(r+d)===mod(to.r+(+t.slice(3))))};
 /* the scale fits both chords (16 Dec 2026, Spanish, fills plan S5): a style marked fit takes one of its scales that holds every note of chord A and chord B,
    counted from the key, or Phrygian dominant from the major chord's root (E Phrygian dominant over F → E in A minor: the flamenco name for those notes) */
 let fit=null;if(style.fit&&!options.palette&&!ends){const c=scaleFits(from,to);
  /* a scale that holds every note of both chords */
  const least=Math.min(...c.map(x=>x[3]));if(c.length)fit=pick(c.filter(x=>x[3]===least));
  /* chords no scale of the style can hold together (E7 → Am7 needs both G♯ and G): draw again (callers retry) */
  if(fit&&fit[3]>0)return null}
 let palette=fit?fit[0]:palette0;let sroot=fit?fit[2]:key;if(!fit&&!options.palette&&targets0.length&&!targets0.some(t=>holds(palette,t))){const alt=(palList.length?palList:[]).filter(p=>targets0.some(t=>holds(p,t)));if(alt.length)palette=pick(alt)}
 /* no scale against the chords (17 Dec 2026 recheck): a named scale never holds the half-step neighbour of a chord tone instead of the tone (C Mixolydian's B♭ against G7's B,
    G melodic minor's F♯ against Gm7's F). It is counted from chord A's or B's root instead (G Mixolydian over Dm7 → G7), or another of the style's scales is taken;
    minor pentatonic and blues scales keep their blue notes (the idiom), and if nothing fits the first choice stays */
 let reroot=null;{const BLUE=new Set(['minorPent','blues','majorBlues']),ct=new Set([...from.pcs,...to.pcs].map(x=>mod(x))),
  clash=(p,r)=>{const st=stp(p);if(!st)return 0;const sc=new Set(st.map(d=>mod(r+d)));return [...ct].filter(x=>!sc.has(x)&&[x-1,x+1].some(y=>sc.has(mod(y))&&!ct.has(mod(y)))).length};
  if(!fit&&!options.palette&&!ends&&!BLUE.has(palette)&&clash(palette,key)>0){const c=[];
   for(const p of [palette,...palList.filter(q=>q!==palette)]){if(BLUE.has(p)||!stp(p))continue;for(const [rk,r] of [['key',key],['A',from.r],['B',to.r]]){if(rk!=='key'&&p==='auto')continue;if(c.some(x=>x[0]===p&&x[2]===r))continue;
    if(!clash(p,r)&&(!targets0.length||targets0.some(t=>holds(p,t,r))))c.push([p,rk,r,(p===palette?0:1)+(rk==='key'?0:1)])}}
   if(c.length){const lo=Math.min(...c.map(x=>x[3]));reroot=pick(c.filter(x=>x[3]===lo));palette=reroot[0];sroot=reroot[2]}}}
 const targets=targets0.filter(t=>holds(palette,t,sroot));
 const open=options.open||style.open||'allow';
 const settings={mood,artist:keepDS||!(MC.profiles.find(p=>p.id===artist)||{}).texture||!DS_TEX.includes((MC.profiles.find(p=>p.id===artist)||{}).texture)?artist:'own',ringUnder:keepDS,form:'auto',tech,texture,palette,rhythm,art,count,bars,meter,space:range(space),tension:range(tension),ornament:range(level.ornament),variation:MC.defaults.variation,register:'auto',motion:pick(level.motion),
  target:targets.length?pick(targets):'any',approach:pick(style.approach||['auto','auto','step']),launch:'auto',minFret,maxFret,strings:'all',open,stretch:pick(level.stretch),reach:pick(level.reach),placement:'auto',bassLevel:integer(25,65),touch:range(level.touch),motif:'',feature:'off',featureAt:'.5',...(fit&&fit[1]!=='key'?{scaleRoot:fit[1]}:reroot&&reroot[1]!=='key'?{scaleRoot:reroot[1]}:{})};
 const story={style:style.name,styleId:style.id,move:move.name,why:move.why,key:KEYN[keyMode][key]+' '+keyMode,from:from.label,to:to.label,mood:(MC.moods.find(m=>m.id===mood)||{}).name||mood,artist:(MC.profiles.find(p=>p.id===settings.artist)||{}).name||settings.artist};
 return {level:options.level||'medium',settings,from,to,key,keyMode,keyValue:key+'|'+keyMode,bpm:range(bpmR),seed:integer(1,1e9),story};
}
function drawAny(options={}){if(options.wild)return draw(options);for(let k=0;k<8;k++){try{const m=drawMusical({...options,seed:(Number(options.seed)||1)+k*104729});if(m)return m}catch(e){}}return draw(options)}
root.GuitarLabRandomizer={draw:drawAny,drawWild:draw,drawMusical,levels,styles:STYLES,moves:MOVES,genres:GENRES,spellIn,stacked:{tech:DS_TECH,texture:DS_TEX,bass:BASS_TEX}};
})(typeof window!=='undefined'?window:globalThis);

/* A generative harmonic vocabulary, rather than a catalogue claiming every song. */
(function(root){
'use strict';
const mod=n=>(n%12+12)%12,DN=['1','♭2','2','♭3','3','4','♭5','5','♭6','6','♭7','7'],RN=['I','♭II','II','♭III','III','IV','♭V','V','♭VI','VI','♭VII','VII'];
const modes={major:[0,2,4,5,7,9,11],minor:[0,2,3,5,7,8,10],dorian:[0,2,3,5,7,9,10],phrygian:[0,1,3,5,7,8,10],lydian:[0,2,4,6,7,9,11],mixolydian:[0,2,4,5,7,9,10],locrian:[0,1,3,5,6,8,10],harmonicMinor:[0,2,3,5,7,8,11],melodicMinor:[0,2,3,5,7,9,11]};
const qualities={
 maj:['',[0,4,7],'triad'],min:['m',[0,3,7],'triad'],dim:['dim',[0,3,6],'triad'],aug:['aug',[0,4,8],'triad'],'5':['5',[0,7],'triad'],sus2:['sus2',[0,2,7],'triad'],sus4:['sus4',[0,5,7],'triad'],
 '6':['6',[0,4,7,9],'seventh'],m6:['m6',[0,3,7,9],'seventh'],'6/9':['6/9',[0,4,7,9,14],'extension'],'m6/9':['m6/9',[0,3,7,9,14],'extension'],
 maj7:['maj7',[0,4,7,11],'seventh'],m7:['m7',[0,3,7,10],'seventh'],'7':['7',[0,4,7,10],'seventh'],mMaj7:['m(maj7)',[0,3,7,11],'seventh'],dim7:['dim7',[0,3,6,9],'seventh'],m7b5:['m7(♭5)',[0,3,6,10],'seventh'],'7sus4':['7sus4',[0,5,7,10],'seventh'],'7sus2':['7sus2',[0,2,7,10],'seventh'],
 'maj7#5':['maj7(♯5)',[0,4,8,11],'altered'],'7#5':['7(♯5)',[0,4,8,10],'altered'],'7b5':['7(♭5)',[0,4,6,10],'altered'],add9:['add9',[0,4,7,14],'extension'],madd9:['m(add9)',[0,3,7,14],'extension'],add11:['add11',[0,4,7,17],'extension'],madd11:['m(add11)',[0,3,7,17],'extension'],
 maj9:['maj9',[0,4,7,11,14],'extension'],m9:['m9',[0,3,7,10,14],'extension'],'9':['9',[0,4,7,10,14],'extension'],mMaj9:['m(maj9)',[0,3,7,11,14],'extension'],'9sus4':['9sus4',[0,5,7,10,14],'extension'],'maj7#11':['maj7(♯11)',[0,4,7,11,18],'extension'],
 maj13:['maj13',[0,4,7,11,14,21],'extension'],m13:['m13',[0,3,7,10,14,21],'extension'],'13':['13',[0,4,7,10,14,21],'extension'],m11:['m11',[0,3,7,10,14,17],'extension'],'11':['11',[0,4,7,10,14,17],'extension'],'13sus4':['13sus4',[0,5,7,10,14,21],'extension'],
 '7b9':['7(♭9)',[0,4,7,10,13],'altered'],'7#9':['7(♯9)',[0,4,7,10,15],'altered'],'7#11':['7(♯11)',[0,4,7,10,18],'altered'],'7b13':['7(♭13)',[0,4,7,10,20],'altered'],'7b9#11':['7(♭9,♯11)',[0,4,7,10,13,18],'altered'],'7#9b13':['7(♯9,♭13)',[0,4,7,10,15,20],'altered'],alt:['7alt',[0,4,8,10,13,15],'altered'],quartal:['(4ths)',[0,5,10],'open'],quintal:['(5ths)',[0,7,14],'open'],cluster:['(cluster)',[0,2,4],'open'],'add#11':['add♯11',[0,4,7,18],'extension']
};
const families={functional:['Functional movement','Home, departure, tension and return, with varied routes.'],modal:['Modal vamps','A tonal centre with colours drawn from a particular mode.'],borrowed:['Borrowed chords','Colours from parallel major, minor and modes.'],secondary:['Secondary dominants','Dominant chords temporarily aim at another chord.'],tritone:['Tritone substitutions','Dominants a semitone above their destinations.'],diminished:['Diminished passing chords','Leading diminished chords connect nearby destinations.'],mediants:['Third-related harmony','Roots move by major or minor thirds.'],planing:['Parallel chord colours','One chord quality moves to different roots.'],bassline:['Moving bass / slash chords','An independent bass line changes the colour underneath.'],blues:['Blues & rock movement','Tonic, fourth, fifth and dominant colours.'],gospel:['Plagal & gospel colours','Plagal movement, minor-four colour and passing chords.'],backdoor:['Backdoor resolutions','Minor-four and flat-seven dominant colours return to one.'],flatTwo:['Flat-two colour','The flat-two chord creates Phrygian or chromatic pull.'],augmented:['Augmented colours','Symmetrical augmented chords and third-related roots.'],sequence:['Fifths sequences','Chains of fifth-related roots create forward motion.'],
 axis:['Four-chord pop loops','The 1, 5, 6, 4 family and its rotations, the backbone of countless songs.'],doowop:['Fifties & doo-wop','1, 6, 4, 5 and its cousins: warm, circular and singable.'],andalusian:['Andalusian descent','A minor tonic stepping down through ♭7 and ♭6 to a major 5.'],
 cliche:['Line cliché','One chord held while a single inner voice moves chromatically.'],coltrane:['Major-thirds cycle','Keys a major third apart, each reached through its own dominant.'],neosoul:['Neo-soul colours','2 to 5 to 1 with ninths, elevenths and chromatic slides.'],
 pedalPoint:['Pedal point','Chords change above one repeated bass note.'],deceptive:['Deceptive cadences','The 5 chord promises 1, then lands somewhere else.'],minor251:['Minor 2-5-1','A half-diminished 2 and a dark dominant into a minor 1.'],
 picardy:['Minor with a major ending','A minor progression that ends on a bright major 1.'],mario:['♭6, ♭7, 1 lift','The heroic ♭6, ♭7, 1 rise borrowed from minor.'],circle:['Diatonic circle','Every chord in the key, each a fifth below the last.'],
 free:['Anything goes','Any of the twelve roots, any chord colour, any order.']};
function rng(seed){let a=seed>>>0;return()=>{a+=0x6D2B79F5;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
function allowed(color){return Object.keys(qualities).filter(q=>color==='simple'?qualities[q][2]==='triad':color==='sevenths'?['triad','seventh'].includes(qualities[q][2]):color==='extended'?qualities[q][2]!=='triad':true)}
function label(c,notation='numbers'){
 const [suffix,ivs]=qualities[c.q],minor=ivs.includes(3),dim=c.q==='dim'||c.q==='dim7',half=c.q==='m7b5';let degree=notation==='roman'?RN[mod(c.r)]:DN[mod(c.r)],quality=suffix;
 if(notation==='roman'){if(minor)degree=degree.toLowerCase();if(dim)quality=c.q==='dim7'?'°7':'°';else if(half)quality='ø7';else if(minor)quality=quality.replace(/^m/,'');if(c.q==='aug')quality='+'}
 if(notation==='numbers'&&/^\d/.test(quality))quality='('+quality.replace(/[()]/g,'')+')';
 return degree+quality+(c.bass!=null&&mod(c.bass)!==mod(c.r)?'/'+(notation==='roman'?RN[mod(c.bass)]:DN[mod(c.bass)]):'');
}
function generate(raw={}){
 const R=rng(raw.seed??Math.floor(Math.random()*4294967295)),pick=a=>a[Math.floor(R()*a.length)],n=raw.length==='random'?2+Math.floor(R()*7):Math.max(2,Math.min(16,Math.round(+raw.length)||4)),mode=Object.hasOwn(modes,raw.mode)?raw.mode:pick(Object.keys(modes)),scale=modes[mode],color=['simple','sevenths','extended','all'].includes(raw.color)?raw.color:'all',vocab=allowed(color),family=Object.hasOwn(families,raw.family)?raw.family:pick(Object.keys(families)),cadence=raw.cadence==='surprise'||!raw.cadence?pick(['resolve','open','loop','free']):raw.cadence;
 const choose=(choices,fallback='maj')=>pick(choices.filter(q=>vocab.includes(q)))||(vocab.includes(fallback)?fallback:pick(vocab));
 const minorKey=scale.includes(3)&&!scale.includes(4),hasLead=scale.includes(11);
 const tonic=()=>({r:0,q:choose(mode==='major'||mode==='lydian'||mode==='mixolydian'?['maj','maj7','maj9','6','6/9','maj13']:['min','m7','m9','m6','m11','m13'],'min')});
 function diatonic(index){index=(index%7+7)%7;const r=scale[index],fits=vocab.filter(q=>qualities[q][1].every(iv=>scale.includes(mod(r+iv)))),basic=[0,2,4].map(i=>mod(scale[(index+i)%7]-r)),matches=fits.filter(q=>basic.every(iv=>qualities[q][1].map(mod).includes(iv)));return{r,q:pick(matches.length?matches:fits.length?fits:vocab),source:mode}}
 const transitions=[[1,2,3,4,5],[4,6,3],[5,3,1],[0,1,4,5],[0,5,2],[1,3,4],[0,2,5]],path=[];let degree=R()<.65?0:Math.floor(R()*7);
 for(let i=0;i<n;i++){path.push(diatonic(degree));degree=pick(transitions[degree])}
 let atoms=path;
 if(family==='modal'){const characteristic={dorian:5,phrygian:1,lydian:3,mixolydian:6,locrian:4,harmonicMinor:6,melodicMinor:5,major:3,minor:5}[mode];atoms=Array.from({length:n},(_,i)=>diatonic(i%2?pick([characteristic,3,4]):0))}
 if(family==='borrowed')atoms=atoms.map((c,i)=>{if(i===0||R()<.35)return c;const parallel=pick(Object.keys(modes).filter(m=>m!==mode)),p=modes[parallel],r=pick(p),fits=vocab.filter(q=>qualities[q][1].every(iv=>p.includes(mod(r+iv))));return{r,q:pick(fits.length?fits:vocab),source:parallel}});
 const dom=()=>choose(['7','9','13','7b9','7#9','7#11','7b13','7b9#11','7#9b13','alt','7sus4'],'maj');
 if(['secondary','tritone','diminished'].includes(family))for(let i=n-2;i>=0;i-=2)atoms[i]={r:mod(atoms[i+1].r+(family==='secondary'?7:family==='tritone'?1:-1)),q:family==='diminished'?choose(['dim','dim7'],'dim'):dom()};
 if(family==='mediants'){let r=pick([0,...scale]);atoms=Array.from({length:n},()=>{const c={r,q:choose(['maj','min','maj7','m7','maj9','m9','mMaj7','maj7#11'])};r=mod(r+pick([3,4,8,9]));return c})}
 if(family==='planing'){const q=pick(vocab),step=pick([1,2,3,4,5,7,10,11]),start=Math.floor(R()*12);atoms=Array.from({length:n},(_,i)=>({r:mod(start+i*step),q}))}
 if(family==='bassline'){let bass=pick([0,7,9]),step=pick([1,2,-1,-2]);atoms=atoms.map(c=>{const a={...c,bass};bass=mod(bass+step);return a})}
 if(family==='blues'&&minorKey){/* minor blues: 1m7 and 4m7, a 5(7) or ♭6(7) turnaround */const pattern=pick([[0,0,5,0,7,5,0,7],[0,5,0,0,5,5,0,0,8,7,0,7],[0,0,5,0,8,7,0,0]]);atoms=Array.from({length:n},(_,i)=>{const r=pattern[i%pattern.length];return {r,q:r===0||r===5?choose(['m7','m9','m6','min'],'m7'):r===8?choose(['7','9','maj7'],'7'):choose(['7','7#9','7b9','9'],'7')}})}
 else if(family==='blues'){const pattern=pick([[0,0,5,0,7,5,0,7],[0,5,0,0,5,5,0,7,5,0,7,7],[0,3,5,0,10,5,0,7]]);atoms=Array.from({length:n},(_,i)=>({r:pattern[i%pattern.length],q:dom()}))}
 if(family==='gospel'){const pattern=pick([[0,5,5,0],[0,9,2,7],[0,5,10,0],[0,2,5,0]]);atoms=Array.from({length:n},(_,i)=>{const r=pattern[i%pattern.length];return{r,q:r===0?tonic().q:r===5?choose(['maj','min','m6','m7','m9','6']):r===10?dom():diatonic(Math.max(0,scale.indexOf(r))).q}})}
 if(family==='backdoor'){atoms[n-1]=tonic();atoms[n-2]={r:10,q:dom()};if(n>2)atoms[n-3]={r:5,q:choose(['min','m7','m9','m6'],'min')}}
 if(family==='flatTwo'){atoms[n-1]=tonic();atoms[n-2]={r:1,q:choose(['maj','maj7','maj9','maj7#11'])};if(n>2){atoms[n-3]=atoms[n-2];atoms[n-2]={r:7,q:dom()}}}
 if(family==='augmented'){const start=pick([0,1,2,3]),step=pick([4,8]);atoms=Array.from({length:n},(_,i)=>({r:mod(start+i*step),q:choose(['aug','maj7#5'],'aug')}))}
 if(family==='sequence'){const start=Math.floor(R()*12);atoms=Array.from({length:n},(_,i)=>({r:mod(start-i*7),q:choose(['7','9','13','m7','m9','maj7','maj9','maj','min'])}))}
 if(family==='free')atoms=Array.from({length:n},()=>({r:Math.floor(R()*12),q:pick(vocab)}));
 const majorish=['maj','maj7','maj9','6','add9','6/9','maj13'],minorish=['min','m7','m9','m11','m6'],cyc=(pat,f)=>Array.from({length:n},(_,i)=>f(pat[i%pat.length],i));
 if(family==='axis'){if(minorKey){/* the same loop in a minor key: 1m ♭6 ♭3 ♭7 and its rotations (Am F C G) */const rot=pick([[0,8,3,10],[8,3,10,0],[0,3,10,8],[0,10,8,10],[0,8,10,3]]);atoms=cyc(rot,r=>({r,q:r===0?choose(minorish,'min'):r===10?choose(['maj','7','sus4','add9'],'maj'):choose(['maj','maj7','add9','6','maj9'],'maj')}))}
  else{const rot=pick([[0,7,9,5],[9,5,0,7],[0,9,5,7],[5,0,7,9],[0,5,9,7]]);atoms=cyc(rot,r=>({r,q:r===9?choose(minorish,'min'):r===7?choose(['maj','7','sus4','add9','maj'],'maj'):choose(majorish)}))}}
 if(family==='doowop'){if(minorKey){/* minor cousins: 1m ♭6 4m 5, 1m ♭6 ♭3 5, 1m ♭3 4m 5; the 5 is minor in natural minor, major where the mode has the 7 */const pat=pick([[0,8,5,7],[0,8,3,7],[0,3,5,7]]);atoms=cyc(pat,r=>({r,q:r===0||r===5?choose(minorish,'min'):r===7?(hasLead?choose(['7','maj','7b9'],'7'):choose(['min','m7'],'min')):choose(['maj','maj7','6','add9'],'maj')}))}
  else{const pat=pick([[0,9,5,7],[0,9,2,7],[0,4,5,7]]);atoms=cyc(pat,r=>({r,q:r===9||r===2||r===4?choose(minorish,'min'):r===7?choose(['7','maj','9','13'],'maj'):choose(majorish)}))}}
 if(family==='andalusian'){const pat=[0,10,8,7];atoms=cyc(pat,r=>({r,q:r===0?choose(minorish,'min'):r===7?choose(['maj','7','7b9','7b13'],'maj'):choose(['maj','maj7','add9','maj9'])}))}
 if(family==='cliche'){const ML=['min','mMaj7','m7','m6'],line=minorKey?(R()<.65?ML:pick([['maj','maj7#5','6','7#5'],['maj','maj7','7','6']])):pick([ML,['maj','maj7#5','6','7#5'],['maj','maj7','7','6']]),r0=minorKey?(line===ML?pick([0,0,5]):pick([8,3])):pick([0,9,2,5]);atoms=Array.from({length:n},(_,i)=>({r:i<4||n<=4?r0:(i%4===0?mod(r0+5):r0),q:vocab.includes(line[i%4])?line[i%4]:choose(line,'maj')}))}
 if(family==='coltrane'){const keys=[0,8,4];atoms=Array.from({length:n},(_,i)=>{const k=keys[Math.floor(i/2)%3];return i%2?{r:k,q:choose(majorish)}:{r:mod(k+7),q:dom()}});atoms[0]={r:0,q:choose(majorish)}}
 if(family==='neosoul'&&minorKey){/* minor 2-5-1 with colour: 2m7♭5 5(7♯9) 1m9, 4m9 5 1m, ♭6maj7 5 1m, 1m9 4m9 ♭7(9) ♭3maj7 */const pat=pick([[2,7,0,0],[5,7,0,0],[8,7,0,0],[0,5,10,3]]);atoms=cyc(pat,r=>({r,q:r===2?choose(['m7b5','m7'],'m7b5'):r===7?choose(['7#9','7b9','9sus4','7'],'7'):r===10?choose(['9','13','7sus4'],'7'):r===3||r===8?choose(['maj7','maj9','6/9'],'maj7'):choose(['m9','m11','m7'],'m7')}))}
 else if(family==='neosoul'){const pat=pick([[2,7,0,0],[5,4,2,1],[2,1,0,9],[0,5,4,3]]);atoms=cyc(pat,r=>({r,q:r===7?choose(['9','13','9sus4','7#9'],'7'):r===1||r===3?choose(['maj7','maj9','7#11','maj7#11'],'maj7'):[2,4,9].includes(r)?choose(['m9','m11','m7'],'m7'):choose(['maj9','maj7','6/9','maj13'],'maj7')}))}
 if(family==='pedalPoint'){const b=pick([0,7]);atoms=atoms.map(c=>({...c,bass:b}))}
 if(family==='deceptive'){for(let i=1;i<n;i+=3){atoms[i]={r:7,q:dom()};if(i+1<n)atoms[i+1]={r:pick([9,8,3,5]),q:choose(i%2?minorish:majorish)}}}
 if(family==='minor251'){const pat=[2,7,0,0];atoms=cyc(pat,r=>({r,q:r===2?choose(['m7b5','dim'],'min'):r===7?choose(['7b9','7#9','alt','7b13'],'7'):choose(['min','m7','m9','m6','mMaj7'],'min')}));if(n>2)atoms[n-1]={r:0,q:choose(['min','m7','m9','m6','mMaj7'],'min')}}
 if(family==='picardy'){const pat=pick([[0,5,8,7],[0,8,3,7],[0,10,8,7],[0,5,10,7]]);atoms=cyc(pat,r=>({r,q:r===0||r===5?choose(minorish,'min'):r===7?choose(['7','7b9','maj','7b13'],'maj'):choose(majorish)}));atoms[n-1]={r:0,q:choose(majorish)}}
 if(family==='mario'){atoms[n-1]={r:0,q:choose(majorish)};if(n>1)atoms[n-2]={r:10,q:choose(['maj','add9','maj7','7'],'maj')};if(n>2)atoms[n-3]={r:8,q:choose(['maj','maj7','add9','maj9'],'maj')}}
 if(family==='circle'){const order=[0,3,6,2,5,1,4];let s0=Math.floor(R()*7);atoms=Array.from({length:n},(_,i)=>diatonic(order[(s0+i)%7]))}
 if(raw.inversions&&family!=='bassline')atoms=atoms.map(c=>R()<.35?{...c,bass:mod(c.r+pick(qualities[c.q][1]))}:c);
 if(cadence==='resolve'&&!['picardy','mario','andalusian','minor251'].includes(family))atoms[n-1]=tonic();
 const fixedEnd=['picardy','mario','backdoor','flatTwo','minor251','andalusian'].includes(family);
 if(cadence==='open'&&!fixedEnd)atoms[n-1]={r:pick([1,2,5,7,10,11]),q:pick(vocab)};
 if(cadence==='loop'&&!fixedEnd)atoms[n-1]={r:mod(atoms[0].r+pick([7,1])),q:dom()};
 // the ending may have replaced the chord an approach chord was aiming at: aim it again (21 Nov)
 if(['secondary','tritone','diminished'].includes(family)&&n>=2&&(n-2)%2===(n-2)%2){const t=atoms[n-1];atoms[n-2]={...atoms[n-2],r:mod(t.r+(family==='secondary'?7:family==='tritone'?1:-1))}}
 function relation(c,i){const next=atoms[i+1]||(cadence==='loop'?atoms[0]:null),ivs=qualities[c.q][1].map(mod),dominant=ivs.includes(4)&&ivs.includes(10);
  if(next&&dominant&&mod(c.r-next.r)===7)return '5 of '+label(next)+' · dominant pull';
  if(next&&dominant&&mod(c.r-next.r)===1)return 'Tritone approach to '+label(next);
  if(next&&['dim','dim7'].includes(c.q)&&mod(c.r-next.r)===11)return 'Leading diminished into '+label(next);
  if(c.bass!=null&&c.bass!==c.r)return 'Bass on '+DN[mod(c.bass)];
  if(c.source&&c.source!==mode)return 'Parallel '+c.source.replace(/([A-Z])/g,' $1').toLowerCase()+' colour';
  if(ivs.every(iv=>scale.includes(mod(c.r+iv))))return 'Inside '+mode.replace(/([A-Z])/g,' $1').toLowerCase();
  if(i&&atoms[i-1].q===c.q)return 'Parallel chord colour';
  return scale.includes(c.r)?'Altered chord colour':'Chromatic root colour';
 }
 atoms=atoms.map((c,i)=>({...c,reason:relation(c,i)}));
 return{version:1,atoms,mode,color,family,cadence,inversions:!!raw.inversions,seed:raw.seed??null,title:families[family][0],description:families[family][1]};
}
function voice(c,key=0,previous=[]){
 const ivs=qualities[c.q][1],rootMidi=48+mod(+key+c.r),upper=ivs.slice(0,6),candidates=[];
 for(let shift=-12;shift<=12;shift+=12)for(let inv=0;inv<upper.length;inv++){
  const notes=upper.map((v,i)=>rootMidi+v+shift+(i<inv?12:0)).sort((a,b)=>a-b);if(notes.some(m=>m<45||m>88))continue;
  const cost=notes.reduce((s,m)=>s+(previous.length?Math.min(...previous.map(p=>Math.abs(p-m))):Math.abs(m-64)*.3),0)+(notes.at(-1)-notes[0])*.08;
  candidates.push({notes,cost});
 }
 const chosen=candidates.sort((a,b)=>a.cost-b.cost)[0]?.notes||upper.map(i=>rootMidi+i),bass=36+mod(+key+(c.bass??c.r));
 return[bass,...chosen.filter(m=>m>bass)];
}
root.GuitarLabProgressions={generate,label,voice,qualities,families,modes,degrees:DN,rng};
})(typeof window!=='undefined'?window:globalThis);

/* Guitar grips for any chord: a playable voicing search with voice leading, plus chord-name parsing. */
(function(root){
'use strict';
const mod=n=>(n%12+12)%12,T=[40,45,50,55,59,64],NAMES=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const LETTER={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const SUF={'':'maj',M:'maj',maj:'maj',ma:'maj',m:'min',min:'min',mi:'min','-':'min',dim:'dim','°':'dim',o:'dim',aug:'aug','+':'aug','5':'5',sus2:'sus2',sus4:'sus4',sus:'sus4','2':'sus2','4':'sus4',
 '6':'6',m6:'m6','-6':'m6','69':'6/9','6/9':'6/9',m69:'m6/9','m6/9':'m6/9',maj7:'maj7',M7:'maj7','Δ':'maj7','Δ7':'maj7',ma7:'maj7',j7:'maj7',m7:'m7',min7:'m7','-7':'m7',mi7:'m7','7':'7',dom7:'7',
 mmaj7:'mMaj7',mM7:'mMaj7','m(maj7)':'mMaj7',minmaj7:'mMaj7',dim7:'dim7','°7':'dim7',o7:'dim7',m7b5:'m7b5','ø':'m7b5','ø7':'m7b5','-7b5':'m7b5',min7b5:'m7b5','7sus4':'7sus4','7sus':'7sus4','7sus2':'7sus2',
 'maj7#5':'maj7#5','7#5':'7#5','7+':'7#5',aug7:'7#5','+7':'7#5','7b5':'7b5',add9:'add9',add2:'add9',madd9:'madd9',madd2:'madd9',add11:'add11',add4:'add11',madd11:'madd11',maj9:'maj9',M9:'maj9','Δ9':'maj9',m9:'m9',min9:'m9','-9':'m9','9':'9',
 mmaj9:'mMaj9',mM9:'mMaj9','9sus4':'9sus4','9sus':'9sus4','maj7#11':'maj7#11','Δ#11':'maj7#11',maj13:'maj13',M13:'maj13',m13:'m13','-13':'m13','13':'13',m11:'m11','-11':'m11',min11:'m11','11':'11','13sus4':'13sus4','13sus':'13sus4',
 '7b9':'7b9','7#9':'7#9','7#11':'7#11','7b13':'7b13','7b9#11':'7b9#11','7#9b13':'7#9b13',alt:'alt','7alt':'alt','add#11':'add#11','maj#11':'add#11'};
const APP={maj:'maj',min:'min',dim:'dim7',aug:'aug','5':'5',sus2:'sus2',sus4:'sus4','6':'6',m6:'m6','6/9':'6','m6/9':'m6',maj7:'maj7',m7:'m7','7':'7',mMaj7:'min',dim7:'dim7',m7b5:'m7b5','7sus4':'7sus4','7sus2':'7sus4','maj7#5':'maj7','7#5':'7','7b5':'7',add9:'add9',madd9:'madd9',add11:'maj',madd11:'min',maj9:'maj9',m9:'m9','9':'9',mMaj9:'m9','9sus4':'7sus4','maj7#11':'maj7',maj13:'maj13',m13:'m13','13':'13',m11:'m11','11':'11','13sus4':'7sus4','7b9':'7b9','7#9':'7#9','7#11':'7','7b13':'7','7b9#11':'7b9','7#9b13':'7#9',alt:'7#9',quartal:'sus4',quintal:'5',cluster:'add9','add#11':'maj'};
const Q=()=>root.GuitarLabProgressions?.qualities||{};
function intervals(q){const d=Q()[q];return d?[...new Set(d[1].map(mod))]:[0,4,7]}
function parseOne(tok){const t=String(tok).trim().replace(/♯/g,'#').replace(/♭/g,'b');const m=t.match(/^([A-Ga-g])([#b]?)(.*?)(?:\/([A-Ga-g])([#b]?))?$/);if(!m)return null;
 const r=mod(LETTER[m[1].toUpperCase()]+(m[2]==='#'?1:m[2]==='b'?-1:0));let suf=m[3].replace(/[()\s,]/g,'');
 let q=SUF[suf]??SUF[suf.replace(/^maj/i,'maj').replace(/^min/i,'min')]??(suf[0]!=='M'?SUF[suf.toLowerCase()]:undefined);
 if(q===undefined)return null;const bass=m[4]?mod(LETTER[m[4].toUpperCase()]+(m[5]==='#'?1:m[5]==='b'?-1:0)):null;
 return{r,q,bass:bass!=null&&bass!==r?bass:null,text:t}}
function parse(text){const out=[],bad=[];String(text||'').split(/[\s,|;→>]+/).filter(Boolean).forEach(w=>{const c=parseOne(w);if(c)out.push(c);else bad.push(w)});return{chords:out,bad}}
function name(r,q,bass){const d=Q()[q];return NAMES[mod(r)]+(d?d[0]:q)+(bass!=null&&mod(bass)!==mod(r)?'/'+NAMES[mod(bass)]:'')}
const cache=new Map();
/* Search every 4-fret window for a grip that holds the chord's defining notes, has the right bass, fits four fingers,
   and moves as little as possible from the previous grip. */
function grip(o){const r=mod(o.r),ivs=o.pcs?null:intervals(o.q),pcs=o.pcs?[...new Set(o.pcs.map(mod))]:ivs.map(i=>mod(r+i)),bass=o.bass!=null?mod(o.bass):r,prev=o.prev||null,maxFret=o.maxFret??12;
 const key=[r,pcs.join('.'),bass,prev?prev.join('.'):'',maxFret,o.notes||''].join('|');if(cache.has(key))return cache.get(key).slice();
 const has=i=>pcs.includes(mod(r+i)),third=has(4)?mod(r+4):has(3)?mod(r+3):null,seventh=has(11)?mod(r+11):has(10)?mod(r+10):has(9)&&!has(2)?mod(r+9):null,fifth=has(7)?mod(r+7):has(6)?mod(r+6):has(8)?mod(r+8):null;
 const colours=pcs.filter(p=>p!==r&&p!==third&&p!==seventh&&p!==fifth&&p!==bass),want=Math.min(o.notes||4,Math.max(pcs.length,3));
 const prevNotes=prev?prev.map((f,s)=>f==null?null:T[s]+f).filter(x=>x!=null):[],prevMean=prevNotes.length?prevNotes.reduce((a,b)=>a+b,0)/prevNotes.length:60;
 let best=null,bestCost=1e9;
 for(let b=0;b<=maxFret-3;b++){
  const cand=[0,1,2,3,4,5].map(s=>{const l=[null];if(b<=4&&pcs.includes(mod(T[s])))l.push(0);for(let f=Math.max(1,b);f<=b+3;f++)if(pcs.includes(mod(T[s]+f)))l.push(f);return l});
  const fr=Array(6).fill(null);
  const walk=s=>{if(s===6){score();return}for(const f of cand[s]){fr[s]=f;walk(s+1)}};
  const score=()=>{const ss=[];for(let s=0;s<6;s++)if(fr[s]!=null)ss.push(s);const n=ss.length;if(n<Math.min(3,pcs.length)||n>5)return;
   const low=T[ss[0]]+fr[ss[0]];if(mod(low)!==bass)return;let gaps=0;for(let k=1;k<n;k++)gaps+=ss[k]-ss[k-1]-1;if(gaps>1)return;
   const fretted=ss.filter(s=>fr[s]>0).map(s=>fr[s]);if(fretted.length){const lo=Math.min(...fretted),hi=Math.max(...fretted);if(hi-lo>3)return;const atLo=fretted.filter(f=>f===lo).length;if(fretted.length-(atLo>1?atLo-1:0)>4)return}
   const got=new Set(ss.map(s=>mod(T[s]+fr[s])));let cost=0;if(third!=null&&!got.has(third))cost+=7;if(seventh!=null&&!got.has(seventh))cost+=5;if(!got.has(r)&&bass===r)cost+=3;colours.forEach(p=>{if(!got.has(p))cost+=2.2});if(fifth!=null&&!got.has(fifth))cost+=.4;
   cost+=Math.abs(n-want)*.7+gaps*1.2+b*.12;const notes=ss.map(s=>T[s]+fr[s]),top=notes.at(-1);if(top>79)cost+=(top-79)*.4;
   if(prevNotes.length){let d=0;for(const m of notes)d+=Math.min(...prevNotes.map(p=>Math.abs(p-m)));cost+=d*.18+Math.abs(notes.reduce((a,x)=>a+x,0)/n-prevMean)*.08}
   if(cost<bestCost){bestCost=cost;best=fr.slice()}};
  walk(0)}
 if(!best){const f=Array(6).fill(null);for(let s=0;s<6;s++){for(let k=0;k<=12;k++)if(pcs.includes(mod(T[s]+k))){f[s]=k;break}}best=f}
 cache.set(key,best.slice());return best}
root.GuitarLabGrips={grip,parse,parseOne,name,intervals,appQuality:q=>APP[q]||'maj',NAMES};
})(typeof window!=='undefined'?window:globalThis);

