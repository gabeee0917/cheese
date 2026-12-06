/* Guitar Lab skill curriculum and portable progress model. */
((root,factory)=>{const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;if(root)root.GuitarLabMasteryModel=api;})(typeof window!=='undefined'?window:null,()=>{'use strict';
const DOMAINS=[
 ['harmony','Theory & harmony','Understand why the chords move.','map','Harmony foundations','Chromatic harmony','Colour & direction'],
 ['fretboard','Fretboard fluency','See notes, degrees and relationships anywhere.','neck','Find your bearings','Connect the neck','Think in relationships'],
 ['chords','Chords & voice leading','Turn chord symbols into musical choices.','chord','Build your vocabulary','Control the voices','Shape the harmony'],
 ['rhythm','Rhythm & groove','Make time feel dependable and musical.','metro','Own the pulse','Shape the groove','Independent rhythms'],
 ['technique','Technique & touch','Play with clarity, control and a sound you choose.','hand','Clean fundamentals','Picking & articulation','Fingerstyle & expression'],
 ['ear','Ear & inner hearing','Hear it, hold it, then find it.','ear','Pitch relationships','Musical recognition','Ear to instrument'],
 ['melody','Melody & improvisation','Make phrases that sound like you.','wave','Build a phrase','Follow the harmony','Develop a solo'],
 ['repertoire','Songs & performance','Turn practice into finished music.','book','Learn a song','Make it reliable','Perform & connect'],
 ['writing','Songwriting & arranging','Keep ideas and develop them into songs.','pen','Capture the idea','Build the song','Arrange & finish'],
 ['musicianship','Musicianship & practice','Build the habits and tools around the playing.','spark','Read & communicate','Record & listen','Practise with intention']
].map(([id,title,description,icon,...groups])=>({id,title,description,icon,groups}));

// Each skill has four independent, self-assessed milestones: understand, play,
// recall, and apply. No quiz, timer or remembered profile marks these for you.
const SKILLS=[];
function add(domain,group,id,title,level,route,checks,prompt){SKILLS.push({id,domain,group:DOMAINS.find(d=>d.id===domain).groups[group],title,level,route,checks,prompt});}
const s=add;
s('harmony',0,'interval-recipe','Intervals & chord formulas','Foundation','explorer',[
 'Explain 1, ♭3, 3, 5, ♭7 and 7 relative to a chosen root.',
 'Build major, minor, diminished and augmented triads from their formulas.',
 'Name the notes of a requested triad in three keys without a diagram.',
 'Change one interval in a chord and use the changed colour in a progression.'
],'Take C–E–G. Move only E to E♭, then only G to G♭. Say what changed and hear the result.');
s('harmony',0,'diatonic-harmony','Diatonic chords & scale degrees','Foundation','fretboard',[
 'Explain how stacking alternate scale notes builds the seven diatonic triads.',
 'Play I–ii–iii–IV–V–vi–vii° in a major key with nearby grips.',
 'Recall each chord’s quality and its three degrees of the key.',
 'Write a four-chord progression in two keys using Roman numerals.'
],'In C, play vi as 6–1–3, IV as 4–6–1, I as 1–3–5 and V as 5–7–2.');
s('harmony',0,'tonal-function','Function, cadences & resolution','Foundation','harmonic',[
 'Describe tonic, predominant and dominant roles in a tonal phrase.',
 'Play ii–V–I, IV–I and V–vi and compare their endings.',
 'Find the leading tone and seventh in V7 and sing their usual resolutions.',
 'Choose a cadence to give your own phrase either closure or an open ending.'
],'Play Dm7–G7–Cmaj7. Follow B→C and F→E, then replace Cmaj7 with Am7.');
s('harmony',0,'minor-harmony','Minor keys & the major V','Developing','harmonic',[
 'Distinguish natural minor, harmonic minor and melodic minor by their changed degrees.',
 'Compare Em–Am with E7–Am and locate the G♯ in E7.',
 'Build iiø7–V7–i in three minor keys from note names.',
 'Use a raised seventh for a minor-key resolution and relax it elsewhere.'
],'Compare Gm–Am with A7–Dm in D minor. Hear what the C♯ contributes.');
s('harmony',1,'secondary-dominants','Secondary dominants','Developing','harmonic',[
 'Explain V7/ii as the dominant of ii, rather than a chord from the home scale.',
 'Play Cmaj7–A7–Dm7–G7 and track C♯ resolving to D.',
 'Find the dominant of any diatonic destination in three home keys.',
 'Insert one secondary dominant into a progression and resolve its altered note.'
],'Choose the chord you want to reach first. Build its V7, then connect the voices.');
s('harmony',1,'tritone-substitution','Tritone substitutions','Expanding','harmonic',[
 'Explain the enharmonically shared guide-tone tritone of G7 and D♭7.',
 'Compare Dm7–G7–Cmaj7 with Dm7–D♭7–Cmaj7.',
 'Find the substitute dominant a tritone from V7 in three keys.',
 'Use a substitute dominant while keeping the melody and resolution convincing.'
],'Listen to the bass D–G–C versus D–D♭–C. Keep F→E in the top voices.');
s('harmony',1,'diminished-function','Diminished passing & dominant sounds','Expanding','harmonic',[
 'Explain diminished-seventh symmetry and why enharmonic spelling depends on context.',
 'Play a leading-tone diminished seventh into its target, then a chromatic passing dim7.',
 'Locate the 3, 5, ♭7 and ♭9 of a dominant inside its rootless dim7 structure.',
 'Use a dim7 approach in a song and explain which voice resolves where.'
],'Compare Bdim7→C with G7♭9→C. B–D–F–A♭ supplies the rootless dominant colour.');
s('harmony',1,'modal-interchange','Borrowed chords & backdoor movement','Developing','harmonic',[
 'Distinguish borrowing from a parallel mode from changing to the relative minor.',
 'Play C–F–Fm–C and C–B♭7–C, listening to the changed tones.',
 'Name the home-key degrees altered by iv, ♭VI and ♭VII.',
 'Borrow one chord in an original progression while preserving the intended melody.'
],'Keep C as home. Contrast F→C with Fm→C, then try a B♭7→C landing.');
s('harmony',2,'suspended-dominants','Suspended dominants & upper structures','Expanding','explorer',[
 'Explain Dm7/G as G9sus4 and F/G as G9sus4(no5).',
 'Play G–F–A–C, then G–F–B and hear the effect of adding the leading-tone tritone.',
 'Identify the lowest pitch and explain how the same collection can take a different name.',
 'Use a suspended dominant for a soft resolution, or hold it as a stable vamp.'
],'Compare F/G→Cmaj7 with G7→Cmaj7. In F/G there is no B–F tritone.');
s('harmony',2,'pedal-ambiguity','Pedal tones, slash basses & ambiguity','Developing','explorer',[
 'Distinguish a chord-tone inversion from a non-chord slash bass or pedal.',
 'Play three upper chords over one sustained bass without accidentally changing that bass.',
 'Name the notes of D6add9/F♯ and identify F♯ as the third in the bass.',
 'Write a short pedal-based passage and choose whether it resolves or stays suspended.'
],'Find D6add9/F♯ in Chord Shapes. Compare its F♯ bass with a D-root voicing.');
s('harmony',2,'modal-quartal','Modal & quartal harmony','Expanding','fretboard',[
 'Explain why a mode needs an audible home and why quartal voicings use fourths.',
 'Compare D Aeolian and D Dorian over D, emphasizing ♭6 versus 6.',
 'Build and name a stack of fourths from three starting pitches.',
 'Make an eight-bar modal vamp whose characteristic note can be heard.'
],'Keep D as a drone. Let B versus B♭ change the colour without moving home.');
s('harmony',2,'modulation','Tonicization & modulation','Expanding','harmonic',[
 'Distinguish a temporary target chord from an established new tonic.',
 'Move from C to G using a common chord and a cadence in G.',
 'Explain a direct, pivot-chord and dominant-led key change in note names.',
 'Write a key change and make the new tonic clear through melody and cadence.'
],'Try C–Am–D7–G. Then continue in G long enough to establish the new home.');
s('harmony',2,'nonfunctional','Planing & nonfunctional harmony','Expanding','harmonizer',[
 'Explain why some chord successions are organized by colour or voice motion rather than V–I.',
 'Move one chord shape in parallel and name the resulting chords.',
 'Distinguish exact chromatic planing from diatonic parallel movement.',
 'Use a parallel passage deliberately and connect it to the rest of a song.'
],'Slide a major-seventh grip in parallel. Record which voice or shared colour gives continuity.');
s('harmony',2,'reharmonization','Reharmonize a melody','Expanding','harmonizer',[
 'Identify melody notes that must be supported or treated as intentional tensions.',
 'Harmonize the same four-bar melody with a simple diatonic progression.',
 'Offer a borrowed, secondary-dominant and pedal alternative under the same phrase.',
 'Choose one alternative by listening and explain its emotional and voice-leading effect.'
],'Keep the tune fixed. Change one chord at a time and sing through every version.');

s('fretboard',0,'note-locations','Note names across all strings','Foundation','fretboard',[
 'Name the open strings and explain the 12-fret octave.',
 'Find every occurrence of one chosen pitch through fret 12.',
 'Find 12 random note-and-string requests without counting from the nut.',
 'Name notes while playing a melody across at least three strings.'
],'Pick a pitch, find it everywhere, then connect those locations with a tiny phrase.');
s('fretboard',0,'octave-links','Octave shapes & the B-string shift','Foundation','fretboard',[
 'Explain how standard tuning changes between G and B.',
 'Connect octave shapes from low E to high e for three roots.',
 'Find an octave above or below random notes without a fretboard chart.',
 'Use octave links to move a melody into another register.'
],'Choose a random root. Follow its octaves, then play the surrounding third and fifth.');
s('fretboard',0,'interval-shapes','Intervals from any root','Developing','fretboard',[
 'Explain the difference between a fretboard shape and a named interval.',
 'Find 3, ♭3, 5, 6, ♭7 and 7 from roots on multiple strings.',
 'Answer random interval requests across the G–B boundary.',
 'Use interval targets from an unfamiliar root while improvising.'
],'Stop on a random note. Find its major third, fifth and minor seventh before continuing.');
s('fretboard',1,'major-neck','Major scale across the neck','Foundation','fretboard',[
 'Explain W–W–H–W–W–W–H and where the scale’s half steps lie.',
 'Connect a major scale through low, middle and high registers.',
 'Start from random scale degrees and name them without restarting at 1.',
 'Transpose the connected map to three unrelated keys.'
],'Walk the neck in D, pause on random notes and say both the note name and key degree.');
s('fretboard',1,'minor-modes','Minor scales & modal intervals','Developing','fretboard',[
 'Explain relative minor versus parallel minor and recall Aeolian’s ♭3, ♭6 and ♭7.',
 'Play major, natural minor and Dorian from the same tonic.',
 'Find each mode’s characteristic intervals without changing the root.',
 'Use a mode over a matching vamp and resolve to its tonic.'
],'Use one root and one register. Change only the degrees that distinguish the scales.');
s('fretboard',1,'pentatonic-links','Pentatonic maps & added colours','Foundation','fretboard',[
 'Name major and minor pentatonic formulas.',
 'Connect pentatonic phrases horizontally and vertically in two keys.',
 'Locate omitted scale degrees beside familiar pentatonic notes.',
 'Add one diatonic colour tone without losing the phrase’s rhythmic shape.'
],'Use your full major-scale map. Remove 4 and 7, then add either back deliberately.');
s('fretboard',2,'diatonic-triad-walk','The full-neck diatonic triad walk','Developing','fretboard',[
 'Name each diatonic triad using degrees of the home key.',
 'Play a triad on each scale degree on every adjacent three-string set.',
 'Choose the nearest inversion instead of returning to one memorized position.',
 'Turn the triad walk into a connected melody in three keys.'
],'In C, see Dm as 2–4–6 and Am as 6–1–3. Keep those identities as you move.');
s('fretboard',2,'arpeggio-map','Seventh arpeggios & chord-tone maps','Developing','fretboard',[
 'Distinguish chord degrees from degrees of the home key.',
 'Map maj7, m7 and 7 arpeggios in two octaves.',
 'Locate a chord’s third and seventh near a randomly chosen fretboard note.',
 'Follow a progression using nearby arpeggio tones across position changes.'
],'For each chord, locate its nearest third before playing any run or scale.');

s('chords',0,'open-chords','Open chords & clean changes','Foundation','explorer',[
 'Identify each sounding and muted string in common open grips.',
 'Play major, minor, sus and add9 open shapes with every intended note clear.',
 'Change between four chosen grips without losing the pulse.',
 'Use the grips in a whole song with controlled dynamics.'
],'Pick two real song chords. Isolate the exact moment the fingers release and arrive.');
s('chords',0,'moveable-chords','Barres & moveable voicings','Foundation','explorer',[
 'Explain how a moveable shape gets its root and name.',
 'Play E- and A-root major/minor grips without unwanted ringing.',
 'Find the same chord in three neck areas from root locations.',
 'Choose a compact or full grip to suit the arrangement.'
],'Move a chord by note name, then choose the smallest useful version of that chord.');
s('chords',0,'triad-inversions','Triad inversions on every string set','Developing','explorer',[
 'Explain root position, first inversion and second inversion by the lowest pitch.',
 'Play all three major and minor inversions on each adjacent three-string set.',
 'Name the bass and top voice of a random inversion.',
 'Connect two chords through their nearest triad voices.'
],'Alternate C and F triads. Keep the top voice as still as possible.');
s('chords',1,'seventh-shells','Seventh chords & shell voicings','Developing','explorer',[
 'Recall maj7, m7, 7, m7♭5 and dim7 formulas.',
 'Play root–third–seventh shells and add the fifth when useful.',
 'Find a requested quality from a random root without a chord chart.',
 'Comp through ii–V–I in three keys using shells.'
],'Compare Cmaj7, C7 and Cm7 while keeping the root fixed. Hear each changed voice.');
s('chords',1,'extensions','Extensions, additions & omissions','Developing','explorer',[
 'Explain add9 versus 9, 6/9 versus maj9, and extension versus alteration.',
 'Play 6, 6/9, maj9, m9 and 13 voicings and name their actual notes.',
 'Identify omitted roots or fifths without mistaking them for new chord formulas.',
 'Choose an extension that supports a melody note in a progression.'
],'Compare Dadd9, D6/9 and Dmaj9. Keep track of 6 versus 7.');
s('chords',1,'guide-tones','Guide tones & economical voice leading','Developing','transLab',[
 'Explain why thirds and sevenths often clarify seventh-chord quality.',
 'Play only thirds and sevenths through ii–V–I.',
 'Find common tones and semitone resolutions before changing the whole grip.',
 'Comp through a progression with deliberate, minimal upper-voice motion.'
],'Keep F while Dm7 becomes G7, then let it resolve to E in Cmaj7.');
s('chords',2,'drop-spread','Drop-2 & spread voicings','Expanding','explorer',[
 'Explain the drop-2 operation on a close-position seventh chord.',
 'Play four inversions of one drop-2 seventh family on a connected string set.',
 'Name the ordered voices of a grip rather than identifying it by appearance.',
 'Choose close or spread voicings to control register and clarity.'
],'Take a four-note close voicing. Lower its second-highest voice an octave and locate it.');
s('chords',2,'top-bass-lines','Independent bass & top-voice lines','Expanding','harmonizer',[
 'Distinguish bass motion from soprano motion and inner-voice movement.',
 'Keep a common top note while changing three chords beneath it.',
 'Find an inversion that preserves a requested bass or melody pitch.',
 'Arrange a four-bar passage with intentional bass and melody lines.'
],'Choose a melody note first, then find two harmonies that can keep it on top.');

s('rhythm',0,'steady-pulse','Steady pulse & bar awareness','Foundation','rhythm',[
 'Count beats and bars in 4/4 without confusing beat and subdivision.',
 'Keep simple quarter and eighth notes steady for one minute.',
 'Re-enter on beat 1 after two silent bars without an audible reset.',
 'Play a complete progression with consistent bar lengths.'
],'Count aloud while leaving whole-bar gaps. Notice whether you rush the silence.');
s('rhythm',0,'subdivision','Eighths, sixteenths & triplets','Foundation','rhythm',[
 'Explain how eighths, sixteenths and triplets divide one beat.',
 'Count and play each subdivision cleanly at a personal comfortable tempo.',
 'Switch subdivisions while the quarter-note pulse stays unchanged.',
 'Use subdivision changes in a phrase without accidentally changing tempo.'
],'Hold one click rate. Move from eighths to triplets to sixteenths and back.');
s('rhythm',0,'sixteenth-strum','Continuous sixteenth-note strumming','Developing','rhythm',[
 'Count 1-e-&-a and map down/up motion to the grid.',
 'Keep the hand moving while selectively sounding or missing strings.',
 'Maintain even subdivisions across chord changes at a recorded clean BPM.',
 'Use accents, gaps and palm muting in a full musical groove.'
],'Use your clean tempo first. Make three different grooves without changing the hand’s pulse.');
s('rhythm',1,'syncopation','Syncopation, ties & rests','Developing','rhythm',[
 'Explain an offbeat accent and a note tied across a beat.',
 'Clap a syncopated one-bar pattern while counting every beat.',
 'Play the pattern from memory with clear rests and no shortened ties.',
 'Move a familiar riff’s accents to create a contrasting section.'
],'Play one short phrase, then begin it an eighth note later without moving beat 1.');
s('rhythm',1,'time-feel','Swing, shuffle & straight feel','Developing','backing',[
 'Distinguish straight subdivision, swing and a triplet-based shuffle.',
 'Play the same short figure with straight and swung eighths.',
 'Hear which feel a backing groove uses before joining it.',
 'Keep the band’s feel consistent through fills and chord changes.'
],'Use one two-note riff. Let the backing groove change how you place its second note.');
s('rhythm',1,'meter','3/4, 6/8 & phrase length','Developing','rhythm',[
 'Explain three quarter-note beats in 3/4 versus two dotted-quarter beats in 6/8.',
 'Play a two-bar pattern in each meter with the correct grouping.',
 'Locate the next downbeat while a phrase crosses the bar line.',
 'Arrange the same melody in two meters without losing its identity.'
],'Count 3/4 as 1-2-3 and 6/8 as 1-la-li 2-la-li. Accent the larger pulse.');
s('rhythm',2,'sparse-click','Sparse clicks & internal time','Expanding','rhythm',[
 'Explain how a sparse click changes what you must supply internally.',
 'Keep a groove with fewer metronome clicks at a comfortable tempo.',
 'Stay oriented when clicks represent beats 2 and 4, counting before entering.',
 'Record a gap-click exercise and note where your timing drifts.'
],'Only reduce clicks when the full pulse is comfortable. Keep the subdivision alive in rests.');
s('rhythm',2,'voice-independence','Singing while playing & rhythmic independence','Developing','rhythm',[
 'Separate a guitar rhythm and vocal rhythm by clapping or speaking them alone.',
 'Maintain a simple guitar pattern while speaking lyrics in rhythm.',
 'Sing a familiar phrase while changing chords without pausing either part.',
 'Perform a whole verse where the vocal phrasing differs from the guitar accents.'
],'Simplify the guitar to its pulse, add the vocal, then restore one rhythmic detail at a time.');

s('technique',0,'clean-fretting','Clean fretting & economical movement','Foundation','practice',[
 'Identify fretting position, release and pressure as separate controls.',
 'Sound each note in a simple grip without buzz or accidental muting.',
 'Repeat a slow finger-independence pattern with consistent sound and free movement.',
 'Use the same control in a real chord change or phrase.'
],'Play the smallest useful movement slowly. Judge the sound and comfort, not the stretch.');
s('technique',0,'muting','Muting & noise control','Foundation','practice',[
 'Explain which strings each hand is responsible for silencing.',
 'Play a three-string phrase while lower and higher unused strings stay quiet.',
 'Switch strings without open-string bursts or release noise.',
 'Record a louder or amplified phrase and keep deliberate rests clean.'
],'Record a scale slowly with silence after every note. Listen to the releases.');
s('technique',0,'dynamic-touch','Dynamics, attack & tone','Foundation','practice',[
 'Describe how pick angle, position and attack change the sound.',
 'Play one phrase quietly, moderately and loudly with comparable timing.',
 'Accent a chosen voice in a chord without overplaying every string.',
 'Shape a phrase’s rise and fall using touch rather than only volume controls.'
],'Use one chord. Make its top voice stand out, then its bass, keeping the other voices softer.');
s('technique',1,'alternate-picking','Alternate picking & string crossings','Developing','practice',[
 'Explain down/up alternation and inside versus outside string crossings.',
 'Play a short alternating pattern across three strings with even attacks.',
 'Repeat it from either pick direction at a recorded clean BPM.',
 'Use controlled alternate picking in a melodic phrase with string changes.'
],'Choose a crossing that catches. Loop only the two notes around that crossing first.');
s('technique',1,'legato','Hammer-ons, pull-offs & slides','Developing','transLab',[
 'Distinguish picked attacks, hammer-ons, pull-offs and slides by sound and motion.',
 'Connect a two-note figure with each articulation at even volume.',
 'Keep the pulse and mute unused strings during a longer legato phrase.',
 'Use two articulations deliberately in a motif rather than at random.'
],'Record a picked version and a legato version of one tiny phrase. Compare their phrasing.');
s('technique',1,'hybrid-double-stops','Hybrid picking & double-stops','Developing','transLab',[
 'Identify which note is played by the pick, middle and ring fingers.',
 'Balance pick and finger attacks on separated strings.',
 'Move thirds or sixths smoothly, including double-stop hammer-ons or pull-offs.',
 'Answer a chord with a hybrid-picked fill and return in time.'
],'Vamp between two chords and leave one beat for a small double-stop answer.');
s('technique',2,'fingerstyle','Fingerstyle & alternating thumb','Developing','practice',[
 'Separate thumb bass and finger melody roles in a simple pattern.',
 'Keep an alternating bass steady while plucking a repeating treble figure.',
 'Change the melody rhythm without interrupting the thumb pulse.',
 'Play a complete fingerstyle section with clear bass and melody balance.'
],'Hold an easy chord. Keep the thumb unchanged and alter only one treble attack.');
s('technique',2,'bends-vibrato','Bends, vibrato & pitch control','Developing','practice',[
 'Define the target pitch of a bend and the centre of a vibrato.',
 'Match a bend to a previously sounded target and return it cleanly.',
 'Maintain deliberate vibrato width and timing on a sustained note.',
 'Use pitch inflection to shape a phrase with accurate destinations.'
],'Sound the target first. Bend to what you hear, then compare the recording.');
s('technique',2,'finger-strum','Finger strumming & percussive control','Developing','rhythm',[
 'Identify a finger-strumming approach that produces a clear, repeatable attack.',
 'Balance downstrokes and upstrokes without relying on a pick.',
 'Add a muted or percussive stroke while preserving the subdivision.',
 'Use the technique in a full verse or chorus with contrasting dynamics.'
],'Record a gentle strum and a muted groove. Choose the motion that gives the sound you want.');

s('ear',0,'pitch-match','Pitch matching & inner hearing','Foundation','ear',[
 'Distinguish matching a pitch from naming its note.',
 'Hear, pause, then hum or sing a short pitch before touching the instrument.',
 'Find the remembered pitch on guitar in more than one register.',
 'Use inner hearing to choose the next note of an original phrase.'
],'Listen once, wait two seconds, sing it, then find it. The guitar is part of the answer.');
s('ear',0,'interval-hearing','Intervals across registers','Developing','ear',[
 'Name an interval’s size and quality relative to a reference pitch.',
 'Sing and find thirds, fourths, fifths and sevenths from a given root.',
 'Recognize the same interval in different registers and directions.',
 'Use an interval you heard to begin a phrase elsewhere on the neck.'
],'Repeat one interval low, middle and high. Compare the relationship rather than the timbre.');
s('ear',0,'degree-hearing','Scale degrees against a tonic','Developing','ear',[
 'Explain why degree hearing needs a tonal reference.',
 'Sing 1–3–5 and 1–4–7–1 against an established tonic.',
 'Find short heard degree patterns on guitar before checking the answer.',
 'Keep the tonic in mind through a phrase that does not begin on 1.'
],'Establish home first. Hear two or three notes, sing them and play them before revealing labels.');
s('ear',1,'quality-hearing','Chord-quality recognition','Developing','explorer',[
 'Explain the changing intervals in major, minor, maj7, m7 and dominant 7 chords.',
 'Compare qualities on one root and sing the tone that changes.',
 'Identify qualities in unfamiliar voicings and registers.',
 'Find a usable guitar voicing for a quality heard in a song.'
],'Keep the root fixed and compare Cmaj7, C7 and Cm7. Listen to the moving voice.');
s('ear',1,'bass-function-ear','Bass motion & harmonic function by ear','Developing','ear',[
 'Separate the bass line from chord colour and melody.',
 'Sing the bass movement of a short two- or three-chord loop.',
 'Find its root motion on one guitar string before naming the progression.',
 'Reconstruct a short progression and check its home and cadence by listening.'
],'Ignore chord quality for the first pass. Find the bass movement, then add harmony.');
s('ear',1,'rhythm-ear','Rhythmic memory & transcription','Developing','rhythm',[
 'Distinguish a phrase’s rhythm from its pitch contour.',
 'Clap back a one-bar figure after hearing it once.',
 'Retain ties and rests after a short silent delay.',
 'Transfer the rhythm to different notes and keep its identity.'
],'Tap a heard rhythm on one string before worrying about its pitches.');
s('ear',2,'melody-transcribe','Melody transcription on guitar','Developing','ear',[
 'Describe a melody’s contour and likely tonal centre.',
 'Reproduce a short phrase on guitar before revealing its notes.',
 'Retain a longer phrase by hearing it in smaller musical chunks.',
 'Transcribe one complete melodic passage with rhythm and phrasing.'
],'Work on two to four notes. Sing, locate, verify and repeat before extending the phrase.');
s('ear',2,'head-to-hand','From imagined melody to the fretboard','Expanding','backing',[
 'Hold a short imagined phrase before playing it.',
 'Sing a phrase and locate its opening notes without running a scale first.',
 'Reproduce the phrase in a second position or key.',
 'Improvise a call and answer guided by inner hearing, including deliberate space.'
],'Sing a tiny answer over a vamp, stop, then find exactly that answer on the guitar.');

s('melody',0,'motif','Motifs & rhythmic identity','Foundation','backing',[
 'Identify the repeated note or rhythm that makes a motif recognizable.',
 'Create a two-bar motif using only three or four notes.',
 'Repeat it accurately and alter only its ending, register or rhythm.',
 'Build an eight-bar passage that develops the motif without abandoning it.'
],'Make one small idea worth repeating. Keep its rhythm and vary one feature.');
s('melody',0,'phrase-space','Phrasing, rests & call and response','Developing','backing',[
 'Identify the start, peak, breath and ending of a short phrase.',
 'Play a two-bar call followed by a two-bar answer.',
 'Leave rests while staying aware of the progression and pulse.',
 'Record a chorus whose phrases have clear shapes and space between them.'
],'Answer a short phrase with fewer notes. Let the final note and the silence do some work.');
s('melody',1,'third-targets','Targeting thirds & sevenths','Developing','backing',[
 'Name each progression chord’s third and seventh in note names or degrees.',
 'Land on the nearest third when each chord changes.',
 'Find a different third in another register without losing the form.',
 'Connect targets with short phrases whose landing notes remain clear.'
],'Play only one third per chord for a chorus. Add a tiny approach on the next pass.');
s('melody',1,'chromatic-approach','Passing notes & chromatic enclosures','Expanding','transLab',[
 'Distinguish a stable target from a passing or neighbour tone.',
 'Approach a target from a semitone above and below.',
 'Play an enclosure at several fretboard locations with a clear resolution.',
 'Place an enclosure rhythmically so the chord-tone arrival is intentional.'
],'Choose the target before the passing note. Hear the landing more strongly than the approach.');
s('melody',1,'double-stop-lines','Melodic thirds, sixths & chord fragments','Developing','transLab',[
 'Explain why the interval quality changes inside a diatonic harmonized line.',
 'Play a scale passage in thirds and sixths on chosen string pairs.',
 'Find nearby fragments that connect two chords.',
 'Use a short double-stop answer between chord attacks without overfilling.'
],'Hold the groove, then add just two harmonized melody notes as an answer.');
s('melody',2,'solo-arc','Solo development & form','Expanding','backing',[
 'Plan contrast through density, register, dynamics and repetition.',
 'Stay oriented through one complete progression without watching chord labels.',
 'Recall your strongest motif and bring it back later in the form.',
 'Record a complete solo with a beginning, development and deliberate ending.'
],'Use fewer notes in the first chorus. Save one register or texture for later.');
s('melody',2,'melody-over-riff','Independent melody over a guitar riff','Developing','notebook',[
 'Separate the riff’s notes from the longer harmonic background.',
 'Sustain a simple vocal or instrumental line while the riff continues.',
 'Create a contrasting rhythm rather than automatically copying the riff.',
 'Write and retain a four-bar independent melody over your own guitar motif.'
],'Reduce the riff to held chords, sing a tiny line, then restore the riff underneath it.');

s('repertoire',0,'learn-form','Learn the form & harmony of a song','Foundation','notebook',[
 'Map the sections, bar counts and main harmonic loop.',
 'Play the chords and rhythm through each section slowly.',
 'Recall the order and transitions without checking a chart.',
 'Play the whole song with the correct form and a consistent pulse.'
],'Write a one-line form map before adding every ornament.');
s('repertoire',0,'learn-by-ear','Learn a song or passage by ear','Developing','ear',[
 'Locate the tonal centre and main bass movement by listening.',
 'Work out a short passage on guitar before opening a tab.',
 'Recall its notes, rhythm and articulation after a break.',
 'Play along and correct your version using the recording as reference.'
],'Transcribe the shortest useful phrase first. Verify timing as carefully as pitch.');
s('repertoire',1,'song-reliability','Memory, transitions & recovery','Developing','practice',[
 'Identify the exact transitions that fail during a full run.',
 'Start from multiple landmarks rather than always from the beginning.',
 'Recall the song on another day and resume after an intentional interruption.',
 'Finish a complete take after a small mistake without restarting.'
],'Practise the entry into the chorus, then begin from the bridge with no run-up.');
s('repertoire',1,'sing-play-song','A complete guitar-and-vocal performance','Developing','rhythm',[
 'Choose a key and guitar texture that support the vocal phrase.',
 'Sing and play each section with simplified accompaniment.',
 'Restore the important guitar detail while retaining independent vocal phrasing.',
 'Record or perform one whole song with planned breaths, dynamics and transitions.'
],'Keep the accompaniment simple enough to finish the song. Add detail after the full take works.');
s('repertoire',2,'performance','Performing & playing with others','Expanding','backing',[
 'Know the starting tempo, key, count-in and ending.',
 'Play through a set or song while following an external pulse.',
 'Recover from a missed change and follow an audible cue.',
 'Complete a performance or collaboration and write one specific improvement afterward.'
],'Record a no-restart take. Evaluate the musical flow before individual mistakes.');

s('writing',0,'idea-capture','Capture an idea before it disappears','Foundation','notebook',[
 'Identify the motif, harmony or rhythm that makes the idea worth keeping.',
 'Record or describe the phrase with enough detail to reproduce it.',
 'Return another day and reconstruct it from your record.',
 'Create a second phrase that answers or develops the original idea.'
],'Keep a voice memo or note with the key, opening notes and rhythm cue.');
s('writing',0,'vocal-melody','Write a singable melody','Developing','notebook',[
 'Identify the melody’s central register and strongest lyric stresses.',
 'Sing a short melody over simple held harmony before adding busy accompaniment.',
 'Recall the phrase from a recording and reproduce its rhythm and contour.',
 'Fit lyrics to the melody while preserving natural phrasing and a comfortable key.'
],'Use a few plain words or vowel sounds first. Keep the melody small enough to remember.');
s('writing',1,'section-contrast','Verse, chorus & section contrast','Developing','notebook',[
 'Describe which musical feature changes when a new section arrives.',
 'Write two sections with different rhythmic density, register or texture.',
 'Play the transition and return without losing the song’s central motif.',
 'Choose contrast that supports the lyric or emotional direction of the song.'
],'Keep one familiar element and change two others. Compare a delicate verse with a stronger pulse.');
s('writing',1,'lyrics-prosody','Lyrics, stress & melodic prosody','Developing','notebook',[
 'Identify the words and syllables that carry the phrase’s meaning.',
 'Speak the line naturally, then sing it with compatible stresses.',
 'Keep the intended meaning when adjusting syllable length or placement.',
 'Revise a complete verse so its language and melodic rhythm support each other.'
],'Speak the line once. Mark the important words before deciding which notes to lengthen.');
s('writing',2,'arrangement','Arrange guitar, bass & response parts','Expanding','harmonizer',[
 'Assign a role to bass, harmony, melody and any response instrument.',
 'Write a response that leaves room for the original motif or vocal.',
 'Play or hear each part alone and explain what it contributes.',
 'Arrange a section with deliberate register, dynamics and space.'
],'Try a two-note piano response after the guitar phrase. Leave some gaps completely open.');
s('writing',2,'finish-song','Finish a song & make a demo','Developing','notebook',[
 'Choose the complete form and define a realistic finished version.',
 'Play every section, including transitions and ending.',
 'Reproduce the whole arrangement from a form map on another day.',
 'Keep a complete demo and write the next revision as a finite list.'
],'Finish a simple voice-and-guitar version before adding every production idea.');

s('musicianship',0,'notation','Read rhythm, tab & chord charts','Foundation','guide',[
 'Explain fret numbers, rests, note lengths and repeat signs you encounter.',
 'Play a short written rhythm or tab without losing the beat.',
 'Read a chord chart and keep track of bars and section repeats.',
 'Write a short phrase or chart clearly enough for your future self or another player.'
],'Write the rhythm as carefully as the frets. A list of notes alone is not the whole phrase.');
s('musicianship',0,'transpose-communicate','Transpose & communicate with musicians','Developing','fretboard',[
 'Explain concert key, Roman numerals and how a capo changes sounding pitch.',
 'Transpose a progression into two new keys without changing its relationships.',
 'Give a clear count-in and describe the form using bars and section names.',
 'Share a usable chart and play it in the requested key.'
],'Turn a familiar progression into numerals. Play it elsewhere before rewriting every chord.');
s('musicianship',1,'recording','Record a clear take','Foundation','notebook',[
 'Identify the correct input, monitoring path and a signal level that does not clip.',
 'Record a guitar or vocal take with audible detail and no unintended feedback.',
 'Repeat the setup and compare two takes at a similar playback level.',
 'Export and keep a labelled demo with a useful note about the performance.'
],'Record 20 seconds, play it back and check noise, clipping and balance before a long take.');
s('musicianship',1,'critical-listening','Listen critically without losing the music','Developing','notebook',[
 'Separate timing, pitch, tone, phrasing and arrangement observations.',
 'Listen to a recording once for musical flow and once for one technical detail.',
 'Name one repeatable strength and one specific limiting issue.',
 'Make a targeted revision and compare it with the original take.'
],'Choose one issue per pass. Write a concrete observation instead of “that sounded bad”.');
s('musicianship',2,'deliberate-practice','Diagnose & design a useful practice block','Foundation','session',[
 'Describe a difficulty as a specific movement, sound or decision.',
 'Isolate it into a short repeatable exercise at a manageable pace.',
 'Change one variable and check whether the improvement transfers.',
 'Return the exercise to a real phrase or song and log what changed.'
],'Reduce the task until you can hear exactly what is failing, then rebuild the musical context.');
s('musicianship',2,'retention','Retention, review & honest self-assessment','Foundation','mastery',[
 'Distinguish recognition, slow execution and independent musical use.',
 'Rate a skill honestly and record the conditions in which it worked.',
 'Retest it after a break, in a different key or without a diagram.',
 'Update your status and next step when a skill is fluent, rusty or no longer a priority.'
],'Pick one old skill before one new skill. Mark what you can do today, not what you once did.');

// Longer-term branches. Each describes an observable action, with no compulsory
// speed target or claim that completing a syllabus measures all of musicianship.
s('harmony',0,'circle-fifths','Circle of fifths & key signatures','Foundation','harmonic',[
 'Explain clockwise fifths, counterclockwise fourths and the order of sharps and flats.',
 'Play ii–V–I in C, F, B♭ and E♭ while naming the destination first.',
 'Recall all twelve tonic destinations without a circle diagram.',
 'Cycle a musical phrase through all twelve keys and retain its function.'
],'Practise destinations first. Do not let a chain of familiar grips replace knowing the current key.');
s('harmony',0,'harmonic-rhythm','Harmonic rhythm & phrase structure','Developing','harmonic',[
 'Count how long each chord lasts independently of how busy the strumming is.',
 'Play one progression with one, two and four beats per chord.',
 'Identify the chord-change points in an unfamiliar eight-bar excerpt.',
 'Use a faster or slower harmonic rhythm to shape a transition between sections.'
],'Keep the guitar rhythm fixed while changing how frequently the harmony moves.');
s('harmony',1,'dominant-chains','Dominant chains & nested ii–V movement','Expanding','harmonic',[
 'Explain a chain such as E7–A7–D7–G7–C by each local destination.',
 'Play that chain with compact guide-tone voicings at a steady pace.',
 'Insert the ii chord before a chosen temporary dominant in three keys.',
 'Use a short dominant chain to reach a planned chord in an arrangement.'
],'Name what the next dominant points to before touching the grip.');
s('harmony',1,'minor-iv-line','Minor iv & chromatic inner lines','Developing','transLab',[
 'Locate 6–♭6–5 in the home key and relate it to IV–iv–I.',
 'Play C–Cmaj7–C7–F and track the inner line C–B–B♭–A.',
 'Find the same line cliché in two other keys without moving every voice together.',
 'Write a four-chord passage driven by one semitone inner line.'
],'Hum only the moving line while the other chord notes sustain.');
s('harmony',1,'neapolitan','Neapolitan colour & predominant chromaticism','Expanding','harmonic',[
 'Explain a major chord on ♭2 as a possible predominant colour in a minor key.',
 'Play Dm–E♭/G–A7–Dm and identify each actual bass note.',
 'Trace G→E and B♭→A into A7 in that example.',
 'Use a ♭II colour before a dominant in an original minor-key phrase.'
],'Listen to the E♭ chord as preparation for A7, rather than treating every chromatic chord as a new key.');
s('harmony',1,'altered-dominants','Altered dominants & tension resolution','Expanding','explorer',[
 'Distinguish ♭9, ♯9, ♯11 and ♭13 from the dominant’s 3 and ♭7.',
 'Compare G7, G7♭9 and G7♯9 resolving to a C chord.',
 'Locate and resolve the altered tone by semitone where the destination supports it.',
 'Select a dominant alteration that agrees with a fixed melody and intended destination.'
],'Add one tension at a time. Record its note name and where it moves.');
s('harmony',2,'upper-triads','Upper-structure triads over a dominant','Expanding','explorer',[
 'Separate an upper triad’s own root from its intervals above the bass chord.',
 'Play D major above a C7 shell and identify 9, ♯11 and 13.',
 'Build one upper-triad colour over two other dominant roots from note names.',
 'Use an upper structure under a melody without obscuring the dominant function.'
],'Keep C–E–B♭ as the context and add D–F♯–A above it. Name both layers.');
s('harmony',2,'common-tone-dim','Common-tone diminished & chromatic neighbours','Expanding','harmonic',[
 'Distinguish a common-tone diminished embellishment from a leading-tone dominant function.',
 'Play C–Cdim7–C and follow the held C against the moving other tones.',
 'Find which voices move by semitone back to the home chord.',
 'Embellish a stable chord with a diminished neighbour and return smoothly.'
],'Hold the common pitch and let the other voices create the tension and return.');
s('harmony',2,'mediants','Chromatic mediants & third-related colour','Expanding','harmonic',[
 'Describe third-related major or minor roots without assuming a functional cadence.',
 'Compare C–E♭ and C–E and list their shared or moving pitch classes.',
 'Find compact voicings for three third-related chord pairs.',
 'Use a third-related shift in a section transition with intentional melody motion.'
],'Follow one shared tone through a root change by a third. Let the other voices explain the colour.');
s('harmony',2,'harmonic-analysis','Analyze a complete song’s harmony','Expanding','notebook',[
 'Map the key, chord symbols, bass line and harmonic rhythm of a whole song.',
 'Play each section while identifying its strongest cadences or tonal centres.',
 'Explain each chromatic chord using context, admitting alternatives where the root is ambiguous.',
 'Borrow one specific harmonic device from the analysis in your own piece.'
],'Analyze what you can hear and play. Use labels to explain the musical event, not replace it.');

s('fretboard',0,'enharmonics','Enharmonic names & practical spelling','Developing','fretboard',[
 'Explain why F♯ and G♭ can sound alike while having different written functions.',
 'Spell all seven notes of F♯ major and D♭ major using each letter once.',
 'Locate E♯, C♭ and B♯ on the neck without changing their harmonic labels.',
 'Write chord tones with spellings that reveal thirds and sevenths correctly.'
],'Spell a scale first, then verify its sounding pitches on the guitar.');
s('fretboard',1,'single-string','Single-string & horizontal navigation','Developing','fretboard',[
 'Name the semitone and whole-tone gaps of a chosen scale on one string.',
 'Play a melody across an octave on one string with accurate shifts.',
 'Find the nearest version of that melody on a second string.',
 'Blend horizontal shifts and adjacent-string playing in a connected phrase.'
],'Play a phrase on B only. Re-find it on G, noticing the shift in available frets.');
s('fretboard',2,'harmonic-melodic-map','Harmonic & melodic minor on the neck','Expanding','fretboard',[
 'Recall natural minor’s changes needed for harmonic and ascending melodic minor.',
 'Play the three collections from one tonic in two octaves.',
 'Find the major seventh and raised sixth near several tonic locations.',
 'Use each changed note over a matching chord and resolve with intention.'
],'Keep A as home. Compare F–G, F–G♯ and F♯–G♯ in the same register.');
s('fretboard',2,'random-access','Random access across keys & registers','Expanding','fretboard',[
 'Describe a note by pitch name, key degree and current chord role.',
 'Find ten random chord-tone requests in different neck areas.',
 'Change keys and continue from the nearest useful note rather than the nut.',
 'Improvise through changing keys while keeping those three identities connected.'
],'Say “E: 3 in C, 5 in Am” and locate it in two registers before continuing.');

s('chords',0,'sus-relationships','Sus2, sus4 & root reinterpretation','Developing','explorer',[
 'Explain how a suspended chord replaces the third with 2 or 4.',
 'Play Csus2 and Gsus4 and identify their shared C–D–G collection.',
 'Use the bass or melodic context to distinguish their perceived roots.',
 'Resolve or sustain a suspension deliberately in a progression.'
],'Keep C–D–G in the upper register and change the bass between C and G.');
s('chords',0,'sixth-minor-sixth','Sixth chords & minor-sixth voicings','Developing','explorer',[
 'Spell 6 and m6 from their roots and distinguish them from seventh chords.',
 'Play C6 and Am7 with the same pitch collection but different bass emphasis.',
 'Find two m6 grips from note names in three keys.',
 'Use a sixth chord as a stable tonic colour or a moving voice in a song.'
],'Compare C–E–G–A over C with A–C–E–G over A. Listen to the bass context.');
s('chords',1,'rootless-comping','Rootless comping with a bass part','Expanding','backing',[
 'Explain which voices supply chord identity when the root is assigned to the bass.',
 'Play two rootless ii–V–I voicing sets with clear thirds and sevenths.',
 'Name the actual pitches and extensions in each grip.',
 'Comp with a backing bass and keep the middle register uncluttered.'
],'Let the backing bass supply roots. Use two to four deliberate upper voices.');
s('chords',1,'dominant-sus-motion','Dominant sus-to-third voice motion','Developing','explorer',[
 'Locate 4 and 3 inside a 7sus4 and dominant-7 pair.',
 'Play D7sus4→D7 with only G→F♯ changing where possible.',
 'Move the same suspension resolution to three roots.',
 'Place the resolution at a chosen rhythmic moment within a progression.'
],'Hold the bass and seventh while the fourth settles to the third.');
s('chords',2,'drop-three','Drop-3 & wide-register seventh chords','Expanding','explorer',[
 'Explain lowering the third-highest note of a four-note close voicing by an octave.',
 'Construct one drop-3 family from actual pitches and find playable grips.',
 'Name the bass and inversion across four versions of that family.',
 'Use a wider voicing when it supports clarity and leaves room for the melody.'
],'Write the original four pitches in order before performing the drop operation.');
s('chords',2,'chord-melody','Chord melody with the tune on top','Expanding','harmonizer',[
 'Separate the melody note, bass role and optional inner chord tones.',
 'Harmonize a four-bar melody with its tune as the highest sounding voice.',
 'Keep that top voice audible while changing grips.',
 'Perform a complete short chord-melody arrangement with phrasing and space.'
],'Protect the melody first. Remove an inner voice whenever it makes the tune harder to hear.');
s('chords',2,'walking-bass-chords','Moving bass beneath chord fragments','Expanding','transLab',[
 'Name each bass note as root, chord tone or intentional approach tone.',
 'Play a two-bar bass line beneath sparse chord attacks.',
 'Keep the bass pulse steady when upper voices enter off the beat.',
 'Accompany a full progression with independent bass and chord rhythms.'
],'Use only two upper notes at first and give the bass a clear destination.');
s('chords',2,'voicing-selection','Choose voicings for an arrangement','Expanding','explorer',[
 'Explain why note count, register, doubling and spacing affect clarity.',
 'Play a progression as full grips, triads, shells and rootless fragments.',
 'Recall two contrasting options for each chord in the progression.',
 'Choose each voicing based on melody, bass and other instruments, then record the result.'
],'Use a smaller grip when another instrument already supplies the notes you would double.');

s('rhythm',0,'accents','Accent control within the subdivision','Developing','rhythm',[
 'Distinguish the underlying pulse from which subdivisions are accented.',
 'Accent each of the four sixteenth positions in turn over a steady beat.',
 'Keep unaccented strokes even when the accent moves.',
 'Create two contrasting grooves using the same notes and tempo.'
],'Repeat one bar four times, shifting only the accent by one sixteenth each time.');
s('rhythm',0,'rests-release','Note length, release & rhythmic silence','Foundation','rhythm',[
 'Explain how the end of a note contributes to rhythm.',
 'Play short, sustained and tied versions of one figure with exact releases.',
 'Preserve silent subdivisions while the hands stop sounding.',
 'Use note length to distinguish a verse groove from a chorus groove.'
],'Record only the chord attacks and releases. Check that the rests have their full length.');
s('rhythm',1,'odd-meter','Odd meters & additive grouping','Expanding','rhythm',[
 'Explain 5/4 as 3+2 or 2+3 and 7/8 as a deliberate grouping of eighths.',
 'Clap and play a repeated 5/4 figure without adding an accidental beat.',
 'Switch between two groupings while keeping the same subdivision.',
 'Write a short riff in 7/8 and retain its grouping through chord changes.'
],'Clap 2+2+3 in seven eighths. Let the groups become a phrase rather than a counting puzzle.');
s('rhythm',1,'tuplets','Tuplets & precise subdivision changes','Expanding','rhythm',[
 'Explain a triplet and quintuplet as an equal division of a defined time span.',
 'Alternate two equal eighths and three equal triplets within one beat.',
 'Return to the original subdivision without changing the pulse.',
 'Use a short tuplet fill that lands exactly on the next downbeat.'
],'Keep the quarter-note click fixed. Start with twos and threes before extending the division.');
s('rhythm',1,'groove-placement','Ahead, on & behind the beat','Expanding','backing',[
 'Distinguish intentional placement from drifting tempo.',
 'Record one simple groove centered on a steady backing pulse.',
 'Create slightly earlier and later attacks while keeping bar lengths stable.',
 'Choose a placement that supports the band and sustain it through a section.'
],'Compare recordings against the same groove. Preserve the subdivision even when placing attacks differently.');
s('rhythm',2,'three-over-two','Three against two & cross-rhythm','Expanding','rhythm',[
 'Locate two evenly spaced attacks and three evenly spaced attacks over the same span.',
 'Tap 3:2 with hands or voice using a shared six-part grid.',
 'Keep one part unchanged while starting or stopping the other.',
 'Use a short cross-rhythm and return clearly to the main phrase.'
],'Use a common six-subdivision grid first, then hear the two larger pulses.');
s('rhythm',2,'displacement','Motif displacement across the bar','Expanding','backing',[
 'Explain displacement as moving a phrase’s start while preserving its internal rhythm.',
 'Play a motif on beat 1, then on the & of 1.',
 'Stay aware of beat 1 while the motif crosses the bar line.',
 'Return the motif to its original placement as an audible resolution.'
],'Count the form aloud before moving the motif. Keep the backing chords as landmarks.');
s('rhythm',2,'tempo-ladder','Build a clean tempo range','Developing','practice',[
 'Define the exact pattern and subdivision so BPM comparisons mean the same thing.',
 'Record a clean baseline tempo with even tone and relaxed movement.',
 'Repeat the result on another day before raising the target.',
 'Transfer the higher clean tempo into a real passage and log the verified BPM.'
],'Raise only when the whole pattern remains controlled. Record subdivision and duration beside the number.');

s('technique',0,'chord-finger-release','Chord-change anchors & finger release','Foundation','explorer',[
 'Identify which fingers remain, move together or release in a specific chord change.',
 'Loop only the transition at a pace where every intended note speaks.',
 'Enter the change from either chord without a preparatory pause.',
 'Play the transition in a song while maintaining the original rhythm.'
],'Practise the last beat before the change and the first beat after it as one unit.');
s('technique',0,'string-skipping','String skipping & pick accuracy','Developing','practice',[
 'Map which unused string must be crossed and muted in a skip pattern.',
 'Play a repeating E–D–A–G string pattern at a controlled pace.',
 'Start the pattern from either pick direction without hitting the skipped string.',
 'Use a skip in a real arpeggio while keeping the tone balanced.'
],'Make the skipped string quiet even when your pick touches it lightly.');
s('technique',1,'economy-picking','Economy picking & directional changes','Expanding','practice',[
 'Explain economy picking compared with strict alternate picking.',
 'Play a short odd-notes-per-string pattern with deliberate directional strokes.',
 'Switch back to alternate picking without losing the phrase’s rhythm.',
 'Choose a picking approach for one passage based on clean, repeatable sound.'
],'Use the same phrase for both approaches. Compare control before speed.');
s('technique',1,'sweep-arpeggios','Controlled sweep arpeggios','Expanding','practice',[
 'Distinguish a sequence of separated arpeggio notes from an uncontrolled chord strum.',
 'Sweep a slow three-string triad while releasing each note cleanly.',
 'Reverse direction and shift inversion without overlapping unwanted notes.',
 'Use a short sweep as part of a phrase with a clear rhythmic ending.'
],'Listen for individual note lengths. Stop the pattern whenever the strings blur together.');
s('technique',1,'tremolo','Tremolo picking & sustained articulation','Expanding','practice',[
 'Describe the repeatable hand motion and rhythmic grouping you will use.',
 'Repeat one note evenly for a short measured passage.',
 'Cross to another string while retaining even attacks.',
 'Use tremolo for a melodic peak and return to ordinary articulation cleanly.'
],'Record a short burst and a longer hold. Count the grouping instead of chasing an unmeasured maximum.');
s('technique',2,'fingerstyle-voices','Bring out a melody inside fingerstyle','Expanding','practice',[
 'Identify bass, inner accompaniment and melody notes within one fingerstyle bar.',
 'Play the melody louder than the accompaniment without speeding up.',
 'Keep inner notes softer when the melody moves to another string.',
 'Perform a whole fingerstyle section with a clearly audible melodic line.'
],'Play the melody alone first, then add each accompaniment voice beneath its existing phrasing.');
s('technique',2,'natural-harmonics','Natural harmonics & ringing control','Developing','practice',[
 'Explain the lightly touched nodes at frets 12, 7 and 5.',
 'Sound clear natural harmonics while releasing the touching finger.',
 'Select and mute individual harmonics without accidental open strings.',
 'Use a harmonic as a deliberate texture or ending in a piece.'
],'Compare the fretted note and harmonic at fret 12. Listen to the octave relationship.');
s('technique',2,'bottleneck-slide','Slide playing & intonation','Expanding','practice',[
 'Explain placing a slide above the fret wire and how tuning affects chord layouts.',
 'Match a sustained slide note to a previously sounded target.',
 'Mute behind and beside the slide while moving between targets.',
 'Play a short slide melody with accurate landings and controlled vibrato.'
],'Start with one string and clear target notes before attempting whole slide chords.');
s('technique',2,'acoustic-electric','Transfer technique between acoustic & electric','Developing','practice',[
 'Identify differences in attack, sustain and noise between your instruments.',
 'Play the same passage on both with comparable rhythmic clarity.',
 'Adjust muting and touch without relying on unnecessary fretting pressure.',
 'Record both versions and choose the articulation that suits each instrument.'
],'Transfer one existing phrase. Keep the musical intention and adapt the amount of effort and muting.');

s('ear',0,'harmony-simultaneous','Hear melodic & simultaneous intervals','Developing','ear',[
 'Distinguish intervals heard in sequence from two pitches sounding together.',
 'Sing each note of a simultaneous third, fourth or fifth after hearing it.',
 'Find both notes on guitar in more than one register.',
 'Use the heard interval to reconstruct a double-stop in a recording.'
],'Alternate a broken interval and the same two notes together. Keep the relationship in your ear.');
s('ear',0,'sing-arpeggios','Sing chord tones & arpeggios','Developing','explorer',[
 'Name the formula of the chord you are about to sing.',
 'Sing its root, third, fifth and seventh after a reference chord.',
 'Start from a chord tone other than the root without losing the harmony.',
 'Sing a target before playing it over a changing progression.'
],'Sound a shell, sing the missing fifth or ninth, then verify it on guitar.');
s('ear',1,'inversion-ear','Hear bass notes & inversions','Developing','explorer',[
 'Explain why the lowest sounding chord tone determines inversion.',
 'Sing the bass of major triads in three inversions.',
 'Identify the inversion while upper voices use different registers or spacings.',
 'Recreate a heard inversion with a playable grip.'
],'Listen to the lowest note before naming the chord’s inversion.');
s('ear',1,'tension-ear','Hear extensions & altered tensions','Expanding','explorer',[
 'Identify which added note distinguishes 6, maj7, add9 and ♭9 colours.',
 'Sing the extension against a held root or chord shell.',
 'Recognize the colour when the added tone is placed in another register.',
 'Find and use a heard extension in a song or original progression.'
],'Keep the shell fixed and add one colour at a time.');
s('ear',1,'cadence-ear','Hear cadences & borrowed harmony','Expanding','harmonic',[
 'Describe the difference between full closure, half cadence and deceptive arrival.',
 'Compare V–I, IV–I, V–vi and iv–I by ear.',
 'Find an unfamiliar cadence on guitar without first seeing its symbols.',
 'Identify and reproduce one cadence or borrowed move in a real song.'
],'Hold the tonic in memory while comparing several endings.');
s('ear',2,'polyphonic-listening','Follow one voice inside a chord texture','Expanding','transLab',[
 'Identify a bass, top or inner voice as an independent line.',
 'Sing only that line through a short three-chord passage.',
 'Reconstruct its pitches while the other voices continue sounding.',
 'Use the line to choose your own connected voicings.'
],'Start with the highest voice, then repeat while listening only to the bass.');
s('ear',2,'full-transcription','Transcribe a complete musical excerpt','Expanding','notebook',[
 'Define the form, meter and tonal centre of the excerpt.',
 'Transcribe its main melody and bass with accurate rhythm.',
 'Infer the chord quality from remaining tones and verify against the recording.',
 'Perform and annotate the full excerpt, including uncertainties you checked.'
],'Build the transcription in layers: form, pulse, bass, melody, then inner harmony.');
s('ear',2,'timbre-transfer','Recognize ideas across instruments & octaves','Expanding','ear',[
 'Separate interval or melodic identity from the sound of a particular instrument.',
 'Reproduce a sung or piano phrase on guitar.',
 'Recognize it shifted by an octave or played with another tone.',
 'Learn a short phrase from an unfamiliar timbre without depending on perfect pitch.'
],'Hum the phrase between hearing it and playing it to retain the relationship through the timbre change.');

s('melody',0,'contour','Melodic contour & landing points','Foundation','backing',[
 'Describe a phrase’s contour as rising, falling, arching or repeated.',
 'Create three different contours with the same limited note set.',
 'Recall each contour and its ending after a short break.',
 'Choose a contour that supports a lyric or phrase direction.'
],'Keep the rhythm identical while changing only the phrase’s highest note and ending.');
s('melody',0,'rhythmic-motifs','Develop a solo with rhythm first','Developing','backing',[
 'Identify a rhythmic cell without referring to its pitches.',
 'Improvise a chorus using only one or two notes and a strong rhythmic idea.',
 'Keep the same rhythm while changing target notes over the chords.',
 'Build contrast through rests, ties and accents before increasing note count.'
],'Let one rhythm survive several chord changes. Choose the pitches afterward.');
s('melody',1,'triad-soloing','Triad-based soloing through changes','Developing','backing',[
 'Name the triad tones for each chord in the progression.',
 'Outline each chord using only a nearby triad inversion.',
 'Connect inversions without returning to one root-position shape.',
 'Make a melodic chorus where the harmony is audible without block chords.'
],'Use only three notes for each chord and give them a musical rhythm.');
s('melody',1,'blues-language','Blues vocabulary, bends & major/minor colour','Developing','backing',[
 'Explain the difference between major third, minor third and expressive pitch inflection.',
 'Play a twelve-bar blues while tracking I, IV and V.',
 'Resolve phrases differently when each chord arrives.',
 'Use major/minor colour and bends with accurate targets and a coherent rhythmic vocabulary.'
],'Hear the chord before bending. Aim the phrase at a chord tone rather than one box pattern.');
s('melody',1,'modal-improv','Modal improvisation with a clear tonic','Expanding','backing',[
 'Name the chosen mode’s characteristic degree relative to its tonic.',
 'Build a phrase around that degree over a stable modal vamp.',
 'Keep the tonic audible through phrasing instead of implying another home.',
 'Develop a complete chorus that uses modal colour with deliberate resolution.'
],'Use a drone or simple vamp and contrast the characteristic note with the tonic.');
s('melody',2,'sequence-development','Sequences, augmentation & diminution','Expanding','backing',[
 'Explain moving a motif by degree and stretching or compressing its duration.',
 'Sequence a short motif through three diatonic starting notes.',
 'Play the motif with double and half durations while the pulse stays fixed.',
 'Use one development device in a longer solo without losing the original idea.'
],'Keep the motif recognizable while changing just one dimension at a time.');
s('melody',2,'outside-resolution','Outside colour with a planned return','Expanding','backing',[
 'Distinguish intentional tension from losing the key or form.',
 'Move a tiny motif a semitone away, then return it to a chord-tone landing.',
 'Retain the rhythm and target location during the displaced phrase.',
 'Use a brief outside gesture in a chorus with an audible, deliberate resolution.'
],'Choose the return note and beat before creating the tension.');
s('melody',2,'personal-vocabulary','Build & transform your own phrase vocabulary','Expanding','notebook',[
 'Identify the harmonic context and target note of a phrase you like.',
 'Learn it in two positions and three keys.',
 'Recall and alter its rhythm, entry point and ending.',
 'Use a transformed version spontaneously in a different progression.'
],'Keep the phrase’s musical reason alongside its fret numbers.');

s('repertoire',0,'rhythm-part','Learn the exact rhythm-guitar part','Developing','rhythm',[
 'Map accents, note lengths and rests rather than only chord symbols.',
 'Play a short section with the recording’s actual rhythmic shape.',
 'Recall its groove while changing chords at a stable tempo.',
 'Perform the complete part with intended texture and dynamics.'
],'Listen to when chords stop sounding as closely as when they begin.');
s('repertoire',1,'fingerstyle-piece','Learn a complete fingerstyle piece','Developing','practice',[
 'Separate melody, bass and accompaniment voices in the arrangement.',
 'Learn each short section slowly with correct note order.',
 'Join sections while maintaining melody balance and steady bass.',
 'Record a full take with musical phrasing rather than isolated correct bars.'
],'Learn the melody alone before returning it to the full pattern.');
s('repertoire',1,'lead-part','Learn a solo with its phrasing','Developing','notebook',[
 'Identify the chord context and main destination notes of the solo.',
 'Learn the notes, bends, slides, rhythms and rests of a short passage.',
 'Recall it from landmarks and reproduce its articulations at a suitable tempo.',
 'Perform the whole passage and create a personal variation from it.'
],'Retain the space and articulation, not just the pitch sequence.');
s('repertoire',2,'set-building','Build & maintain a small performance set','Developing','notebook',[
 'Choose a finite set with keys, tempos, tunings and clear song endings.',
 'Play each song individually without stopping.',
 'Rehearse the whole running order including count-ins and between-song changes.',
 'Keep the set performance-ready through periodic complete runs.'
],'Begin with three songs you can finish and plan exactly how each ends.');
s('repertoire',2,'arrange-cover','Make your own arrangement of a known song','Expanding','harmonizer',[
 'Identify the melody, form and harmonic features that make the song recognizable.',
 'Create a new guitar texture while retaining those essential features.',
 'Keep the melody clear through changed voicings or register.',
 'Perform a complete personal arrangement and explain the choices you made.'
],'Change the accompaniment first while preserving the melody’s rhythm and strongest notes.');

s('writing',0,'bassline-writing','Write a bass line with harmonic direction','Developing','notebook',[
 'Name roots, inversions and possible approach tones in your progression.',
 'Write a four-bar bass line with clear arrivals on the main chords.',
 'Sing the line independently of the upper harmony.',
 'Choose upper voicings that support the bass motion in a finished section.'
],'Hum the bass before adding chord grips. Let it have its own contour.');
s('writing',0,'harmonic-palette','Develop one coherent harmonic palette','Developing','harmonic',[
 'Identify a song’s home, recurring chord colours and strongest contrast.',
 'Create a short progression using a deliberate limited palette.',
 'Recall and vary it without replacing every chord with an unrelated colour.',
 'Extend the palette for a new section while preserving the song’s identity.'
],'Keep one recurring colour or voice-leading idea even when introducing a new chord.');
s('writing',1,'hooks','Write & test a memorable hook','Developing','notebook',[
 'Identify the rhythmic or melodic feature that makes the hook recognizable.',
 'Sing or play a short hook and repeat it consistently.',
 'Recall it later without replaying the original recording first.',
 'Build a chorus or instrumental section around it with supporting contrast.'
],'Keep the first version short enough to remember after walking away.');
s('writing',1,'transitions','Write transitions, pickups & turnarounds','Developing','notebook',[
 'Identify the destination chord, register and energy of the incoming section.',
 'Create a pickup, fill or held note that leads into that destination.',
 'Repeat the transition without adding or dropping beats accidentally.',
 'Use a turnaround to return to the motif or next verse with clear direction.'
],'Play only the final two bars and the first two bars of the next section.');
s('writing',1,'bridges','Write a bridge with a clear role','Expanding','notebook',[
 'Describe what the bridge changes and why the song needs it.',
 'Write a contrasting section using harmony, texture, register or point of view.',
 'Return convincingly to the final chorus or another chosen destination.',
 'Record the bridge in the whole form and remove anything that weakens its role.'
],'Choose one contrast that makes the returning section feel different when it comes back.');
s('writing',2,'countermelody','Countermelody & independent response parts','Expanding','harmonizer',[
 'Distinguish a countermelody from simply doubling the main melody.',
 'Write a short second line with contrasting rhythm and controlled register.',
 'Sing or play either part while hearing the other.',
 'Use both lines together without masking the main phrase or lyric.'
],'Let the second line move where the main line rests, then test overlaps by ear.');
s('writing',2,'production-arrangement','Arrange a demo in layers','Developing','notebook',[
 'Assign a musical job to each track before recording it.',
 'Build a section from a clear rhythm and harmonic foundation.',
 'Remove or mute layers and identify which are actually necessary.',
 'Complete a rough demo whose sections have intentional density and contrast.'
],'Add a part only when you can describe what it contributes to the song.');
s('writing',2,'revision-finishing','Revise, finish & archive your work','Developing','notebook',[
 'Define a finite revision list from a complete playback.',
 'Improve one chosen issue while keeping an earlier version.',
 'Compare the full versions without endlessly revising isolated details.',
 'Export a dated finished demo with chords, form and next-version notes.'
],'Give the revision a clear endpoint: one lyric, one transition and one complete new take.');

s('musicianship',0,'tuning-capo','Tuning, capo & basic instrument readiness','Foundation','fretboard',[
 'Identify standard tuning and how a capo transposes sounding pitch.',
 'Tune all strings and check a fretted octave against the open note.',
 'Name sounding chords from a capo position rather than only the grip shape.',
 'Prepare the instrument and intended tuning before a recording or performance.'
],'With a capo on 2, name the sounding pitch of each open-shape chord you use.');
s('musicianship',0,'lead-sheets','Read lead sheets & navigate form','Developing','guide',[
 'Interpret chord symbols, bar counts, repeats, first/second endings and a coda when present.',
 'Follow a simple chart through a complete form at a steady pulse.',
 'Re-enter at a named section or rehearsal letter without starting over.',
 'Create a concise usable chart for one of your own songs.'
],'Test the chart by using it after a few days, without relying on the original recording.');
s('musicianship',1,'tone-chain','Signal chain, gain & musical tone','Developing','notebook',[
 'Describe the roles of guitar, interface or amp, processing and monitoring.',
 'Set clean input gain without clipping while retaining useful dynamics.',
 'Repeat a saved tone and compare effects at similar listening levels.',
 'Choose processing that supports the performance and leaves the intended notes clear.'
],'Start with a clear dry sound, add one effect, then compare at a similar output level.');
s('musicianship',1,'timing-review','Review recording timing & dynamics','Developing','notebook',[
 'Define the timing or dynamic feature you want to evaluate in a take.',
 'Record a short reference passage against a click or backing groove.',
 'Identify recurring early/late changes or uneven attacks from repeated listens.',
 'Practise the specific cause and compare a new complete take.'
],'Listen to chord-change arrivals, not only the notes between them.');
s('musicianship',2,'practice-design','Balance maintenance, growth & music','Developing','session',[
 'Separate a current limitation, a retained skill and a musical project.',
 'Build a practice block that includes one of each without too many goals.',
 'Follow the plan for several sessions and record which task transferred to music.',
 'Revise the plan from evidence rather than adding exercises indefinitely.'
],'Choose one thing to improve, one to retain and one song to enjoy or finish.');
s('musicianship',2,'collaboration','Listen, cue & leave space in a group','Expanding','backing',[
 'Identify the rhythmic, bass and melodic roles already present in an ensemble.',
 'Play a smaller part that fits those roles without doubling everything.',
 'Respond to an audible cue for a break, dynamic change or ending.',
 'Complete a group performance or collaboration and reflect on listening and communication.'
],'Comp sparsely with the backing band. Let a bass part and drum groove continue without filling every gap.');

const CHECK_LABELS=['Understand it','Play it','Recall it','Use it'];
const STAGES=['Not started','Practising','Complete'];
const fresh=()=>({version:1,records:{},custom:[],entries:[]});
const record=()=>({checks:[0,0,0,0],focus:false,confidence:0,bpm:'',targetBpm:'',keys:'',blocker:'',next:'',notes:'',draft:{body:'',outcome:'steady',minutes:''},updatedAt:null,reviewedAt:null});
const dateOK=v=>typeof v==='string'&&Number.isFinite(Date.parse(v));
const text=(v,max)=>typeof v==='string'?v.slice(0,max):'';
const object=v=>v&&typeof v==='object'&&!Array.isArray(v);
const safeId=v=>typeof v==='string'&&/^[a-z0-9][a-z0-9_-]{0,99}$/i.test(v)&&!['__proto__','constructor','prototype'].includes(v);
function normalizeRecord(raw){const r=record();if(!object(raw))return r;for(let i=0;i<4;i++)r.checks[i]=[0,1,2].includes(raw.checks?.[i])?raw.checks[i]:0;r.focus=raw.focus===true;r.confidence=Number.isInteger(raw.confidence)&&raw.confidence>=0&&raw.confidence<=5?raw.confidence:0;for(const k of ['bpm','targetBpm'])r[k]=Number.isFinite(+raw[k])&&+raw[k]>0&&+raw[k]<=400?String(+raw[k]):'';for(const k of ['keys','blocker','next','notes'])r[k]=text(raw[k],k==='notes'?6000:1000);if(object(raw.draft))r.draft={body:text(raw.draft.body,6000),outcome:['steady','breakthrough','stuck','review'].includes(raw.draft.outcome)?raw.draft.outcome:'steady',minutes:Number.isFinite(+raw.draft.minutes)&&+raw.draft.minutes>0&&+raw.draft.minutes<=720?String(+raw.draft.minutes):''};r.updatedAt=dateOK(raw.updatedAt)?raw.updatedAt:null;r.reviewedAt=dateOK(raw.reviewedAt)?raw.reviewedAt:null;return r;}
function validate(raw){
 if(!object(raw)||raw.version!==1||!object(raw.records)||!Array.isArray(raw.custom)||!Array.isArray(raw.entries))throw Error('Choose a valid Guitar Lab skill-map backup.');
 if(raw.custom.length>500||raw.entries.length>20000||Object.keys(raw.records).length>1500)throw Error('This skill-map backup has too much data.');
 const out=fresh(),ids=new Set(SKILLS.map(s=>s.id));
 for(const c of raw.custom){if(!object(c)||!safeId(c.id)||ids.has(c.id)||!DOMAINS.some(d=>d.id===c.domain)||typeof c.title!=='string'||!c.title.trim()||!Array.isArray(c.checks)||c.checks.length!==4||c.checks.some(x=>typeof x!=='string'||!x.trim()))throw Error('The backup contains an invalid custom skill.');ids.add(c.id);out.custom.push({id:c.id,domain:c.domain,group:'Your own skills',title:c.title.trim().slice(0,100),level:'Personal',route:'practice',checks:c.checks.map(x=>x.slice(0,700)),prompt:text(c.prompt,1000),archived:c.archived===true});}
 for(const [id,r] of Object.entries(raw.records))if(safeId(id)&&ids.has(id))out.records[id]=normalizeRecord(r);
 const entries=new Set();for(const e of raw.entries){if(!object(e)||!safeId(e.id)||entries.has(e.id)||!ids.has(e.skillId)||!dateOK(e.date)||typeof e.body!=='string'||!['breakthrough','steady','stuck','review'].includes(e.outcome))throw Error('The backup contains an invalid journal entry.');entries.add(e.id);out.entries.push({id:e.id,skillId:e.skillId,date:e.date,body:e.body.slice(0,6000),outcome:e.outcome,minutes:Number.isFinite(+e.minutes)&&+e.minutes>=0&&+e.minutes<=720?+e.minutes:0,bpm:Number.isFinite(+e.bpm)&&+e.bpm>0&&+e.bpm<=400?String(+e.bpm):'',keys:text(e.keys,200)});}
 return out;
}
function allSkills(state){return [...SKILLS,...(state?.custom||[]).filter(x=>!x.archived)];}
function progress(state,skills=allSkills(state)){let units=0,fluent=0,started=0,focus=0,weak=0;for(const s of skills){const r=normalizeRecord(state.records[s.id]);const sum=r.checks.reduce((a,b)=>a+b,0);units+=sum;fluent+=sum===8?1:0;started+=sum>0||r.confidence>0?1:0;focus+=r.focus?1:0;weak+=r.confidence>0&&r.confidence<=2?1:0;}return{units,max:skills.length*8,percent:skills.length?Number((units/(skills.length*8)*100).toFixed(1)):0,fluent,started,unassessed:skills.length-started,focus,weak,total:skills.length};}
function due(r,now=Date.now()){const x=normalizeRecord(r);return x.checks.some(v=>v>0)&&dateOK(x.reviewedAt)&&now-Date.parse(x.reviewedAt)>=14*86400000;}
function status(r){const x=normalizeRecord(r),sum=x.checks.reduce((a,b)=>a+b,0);return sum===8?'Complete':sum?'Practising':x.confidence?'Assessed · not started':'Unassessed';}
function merge(local,incoming){const a=validate(local),b=validate(incoming),out=JSON.parse(JSON.stringify(a));const customIds=new Set(out.custom.map(s=>s.id));for(const s of b.custom)if(!customIds.has(s.id)){out.custom.push(s);customIds.add(s.id);}for(const [id,r] of Object.entries(b.records)){const old=out.records[id];if(!old||Date.parse(r.updatedAt||'1970-01-01T00:00:00Z')>Date.parse(old.updatedAt||'1970-01-01T00:00:00Z'))out.records[id]=r;}const entryIds=new Set(out.entries.map(e=>e.id));for(const e of b.entries)if(!entryIds.has(e.id)){out.entries.push(e);entryIds.add(e.id);}return validate(out);}
return {DOMAINS,SKILLS,CHECK_LABELS,STAGES,fresh,record,normalizeRecord,validate,allSkills,progress,due,status,merge};
});
