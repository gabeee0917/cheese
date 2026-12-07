(()=>{'use strict';
/* ===== Practice ideas: a searchable library of ways to practice with every tool ===== */
const W=window,D=document,$=id=>D.getElementById(id);if(!$('practice'))return;
const el=(t,c,x)=>{const e=D.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
/* Practice ideas: every part of Guitar Lab turned into things to practice.
   I(id, page, skills, level 1-3, minutes, title, goal, steps, harder, check, go, extra search words) */
const SKILLS={shapes:'Chords & shapes',fretboard:'Fretboard knowledge',theory:'Theory & harmony',lead:'Fills & lead lines',rhythm:'Rhythm & timing',ear:'Ear training',improv:'Improvising',writing:'Songwriting & arranging',singing:'Singing & playing',technique:'Technique',styles:'Genres & styles'};
const PAGES_P={explorer:'Find chord shapes',voicings:'My chord library',transLab:'Fills between chords',harmonic:'What chord next?',jam:'Chord jam (mic)',harmonizer:'Harmonize a melody',backing:'Backing tracks',ear:'Ear training',rhythm:'Rhythm & singing',progressions:'Progression generator',earStudio:'Ear studio',keyChain:'Key Chain',theoryQuiz:'Theory Quizzer',overview:'Home',multi:'Several tools'};
const LEVELS_P={1:'Beginner',2:'Intermediate',3:'Advanced'};
const IDEAS=[];
const I=(id,page,skills,lvl,min,t,goal,steps,harder,check,go,kw='')=>IDEAS.push({id,page,skills,lvl,min,t,goal,steps,harder,check,go,kw});

/* ================= Find chord shapes ================= */
I('ex-five-places','explorer',['shapes','fretboard'],1,15,'One chord in five places',
 'Play the same chord all over the neck so you are never stuck in one position.',
 ['Open Find chord shapes with C major and press Show shapes.','Switch on CAGED zones (Full detail) and look at where each shape sits on the big neck.','Pick one shape from each zone: open, around fret 3, fret 5, fret 8 and fret 10.','Play them in order up the neck, four strums each, then back down.','Say the degree in the bass of each one out loud (1, 3 or 5).'],
 ['Do it with A minor, then with G7.','Use a backing track on one chord and change position every bar without stopping.','Do it with your eyes closed after the first pass.'],
 'You can move through all five positions in time at 80 BPM without a gap.',
 {tab:'explorer',view:'full',ex:{root:0,q:'maj',caged:true}},'caged positions up the neck barre');
I('ex-top-note','explorer',['shapes','writing'],2,10,'Pick shapes by their top note',
 'The highest note of a chord is what people hear as melody. Choose voicings on purpose.',
 ['Show the shapes for G major.','Tap tiles and find one with the 1 on top, one with the 3 on top and one with the 5 on top.','Play them in the order 1 → 3 → 5 on top: you just played a tiny melody with chords.','Now do the same for C major and D major.','Play G → C → D → G choosing shapes whose top notes move by step.'],
 ['Do a whole progression where the top note never jumps more than 2 frets.','Sing the top note while you strum.'],
 'You can play a 4-chord progression with a smooth top line and name each top note as a degree.',
 {tab:'explorer',ex:{root:7,q:'maj'}},'melody voicing soprano top voice');
I('ex-drop2','explorer',['shapes','theory','styles'],3,20,'Drop-2 seventh chords on the top four strings',
 'Learn the four inversions of a 7th chord on one string set; this is how jazz and soul players comp.',
 ['In Full detail set Voicing family to Drop-2 and String set to Top four.','Show the shapes for C major 7 and find the four inversions (bass note 1, 3, 5 and 7).','Play them in order up the neck and back.','Do the same for D minor 7 and G7.','Play D minor 7 → G7 → C major 7 using the closest inversion each time.'],
 ['Do it on the Middle four string set.','Play the 2–5–1 in three different areas of the neck.','Add a backing track (Jazz swing) and comp in four to the bar.'],
 'You can play a 2–5–1 with drop-2 shapes in at least two neck areas without looking anything up.',
 {tab:'explorer',view:'full',ex:{root:0,q:'maj7',family:'drop2',strings:'top4'}},'jazz comping inversions 251 two five one');
I('ex-shells','explorer',['shapes','theory','styles'],2,15,'Shell voicings: root, 3 and 7',
 'Three-note shells are the backbone of jazz and blues rhythm guitar. They are easy to hold and leave room for everyone else.',
 ['In Full detail set Voicing family to Shell / guide tones.','Show the shapes for G7 and find a shell with the root on the low E string and one with the root on the A string.','Do the same for C major 7 and D minor 7.','Play a 2–5–1 in C (D minor 7 → G7 → C major 7) with shells, moving as little as possible.','Notice that the 3 and 7 barely move between chords.'],
 ['Play a 12-bar blues in G using only shells.','Play shells over the Jazz swing backing track with the guitar part switched off.'],
 'You can play shells for any 7th chord with the root on the 6th or 5th string.',
 {tab:'explorer',view:'full',ex:{root:7,q:'7',family:'shell'}},'guide tones freddie green jazz blues');
I('ex-triads-top3','explorer',['shapes','fretboard'],2,15,'Triads on the top three strings',
 'Small triad shapes are everywhere in pop, funk and R&B guitar. They let you play any chord anywhere.',
 ['In Full detail set Voicing family to Triads and String set to Top three.','Show the shapes for D major: you should see three inversions.','Play them up the neck: 1 on top, then 3 on top, then 5 on top.','Do the same for G major and A major.','Play D → G → A staying in one area of the neck.'],
 ['Do it on the D G B strings (Top four, family Triads).','Play the same progression with minor triads: B minor, E minor, F♯ minor.'],
 'You can find a major and a minor triad on the top three strings anywhere, quickly.',
 {tab:'explorer',view:'full',ex:{root:2,q:'maj',family:'triad',strings:'top3'}},'inversions funk pop small shapes');
I('ex-open-colors','explorer',['shapes','styles'],1,10,'Ringing open-string colors',
 'Open strings ringing against fretted notes give the big, shimmering sound of acoustic pop and folk.',
 ['Set Open strings to Only open shapes.','Show the shapes for D, then A, then E major.','Find shapes that say "2 open" or "3 open" on the tile, and let every string ring.','Listen for the color notes (9, 6 or sus) the open strings add.','Write a 4-chord progression using only these ringing shapes.'],
 ['Use a capo-style approach: try the same shapes in a different key with Prefer open shapes.','Fingerpick each chord slowly so every string rings.'],
 'You know at least two ringing alternatives for D, A and E.',
 {tab:'explorer',ex:{root:2,q:'maj',open:'only'}},'drone acoustic folk shimmer');
I('ex-rootless','explorer',['shapes','styles'],3,15,'Rootless color chords',
 'When a bass player has the root, guitarists leave it out and keep the colors. This is the neo-soul sound.',
 ['In Full detail set Voicing family to Rootless colors.','Show the shapes for C major 9 and A minor 9.','Play each one and name its degrees on the big neck.','Play A minor 9 → D9 → G major 9 using rootless shapes.','Put on the Neo-soul backing track with the guitar switched off and comp along.'],
 ['Try the same with 13th chords.','Play the chords as two-note fragments: only the 3 and 7.'],
 'You can play a 2–5–1 with rootless shapes over a bass line and it sounds full.',
 {tab:'explorer',view:'full',ex:{root:9,q:'m9',family:'rootless'}},'neo soul r&b extended 9th');
I('ex-easy-first','explorer',['shapes'],1,10,'Easiest grip for every chord in a song',
 'For a beginner, the fastest way to play a song is the easiest version of each chord.',
 ['Choose a song you want to play and write down its chords.','In Full detail set Difficulty to Easy and Maximum fret span to 3 frets.','Show the shapes for each chord and pick the easiest.','Save each one to your library with the song name.','Play through the song slowly with those shapes.'],
 ['Swap one easy shape for an intermediate one each week.'],
 'You can play the whole song without stopping, even slowly.',
 {tab:'explorer',view:'full',ex:{root:5,q:'maj',difficulty:'easy',span:'3'}},'beginner simple song chords');
I('ex-one-area','explorer',['shapes','fretboard'],2,15,'Stay in one area of the neck',
 'Good players change chords without jumping around. Learn to find every chord in one position.',
 ['In Full detail set Neck area to Frets 4 – 10.','Show the shapes for G, E minor, C and D one at a time.','Pick a shape for each that stays between frets 4 and 10.','Play G → E minor → C → D four times without leaving that area.','Do it again in the High area (frets 8 – 17).'],
 ['Do it with 7th chords.','Play a whole backing track (Pop) without leaving the area.'],
 'You can play the progression in two different areas of the neck.',
 {tab:'explorer',view:'full',ex:{root:7,q:'maj',area:'mid'}},'position playing barre');
I('ex-closest','explorer',['shapes','theory'],2,10,'Find the closest next voicing',
 'Moving as few fingers as possible between chords is called voice leading. It makes changes smooth and easy.',
 ['In Full detail, show the shapes for D minor 7 and tap one.','Use Find closest next voicing with G7 as the next chord.','Look at which notes move and which stay; play the pair slowly.','Then find the closest C major 7 from that G7.','Play the three chords as a loop.'],
 ['Change the priority to Color tones and compare.','Send the pair to Fills between chords and write a fill between them.'],
 'You can explain which finger moves between the chords and why it sounds smooth.',
 {tab:'explorer',view:'full',ex:{root:2,q:'m7'}},'voice leading smooth minimal motion');
I('ex-ear-degrees','explorer',['ear','shapes'],2,10,'Hear which degree is in the bass',
 'Inversions change how a chord feels. Train your ear to hear the bass note.',
 ['Show the shapes for C major.','Tap a tile with 1 in the bass, then one with 3 in the bass, then one with 5 in the bass.','Close your eyes, tap tiles at random and guess the bass degree before looking.','Repeat with A minor.'],
 ['Do it with 7th chords (bass can also be the 7).'],
 'You get 8 out of 10 bass degrees right.',
 {tab:'explorer',ex:{root:0,q:'maj'}},'inversion bass note slash chord');
I('ex-sus-add9','explorer',['shapes','writing'],1,10,'Sus and add9 colors',
 'Sus and add9 chords soften plain major chords. They are the sound of modern acoustic pop.',
 ['Show the shapes for D sus 4, then D sus 2, then D add 9.','Play D → D sus 4 → D, then D → D sus 2 → D.','Do the same with A and E.','Write a 4-chord progression where one chord is always sus or add9.'],
 ['Use sus chords as the last chord of a phrase instead of resolving.','Try 7sus4 → 7 → 1 (for example A7sus4 → A7 → D).'],
 'You can decorate any open major chord with a sus or add9 version.',
 {tab:'explorer',ex:{root:2,q:'sus4'}},'suspended added ninth decoration');
I('ex-extensions','explorer',['shapes','theory','ear'],2,15,'7, 9 and 13: hear the colors',
 'Learn what each extension adds so you can choose chords by sound.',
 ['Show the shapes for G7 and play one.','Show G9 and G13 and play shapes in the same area.','Describe each in one word (bluesy, smooth, bright).','Do the same with C major 7 → C major 9 and A minor 7 → A minor 9 → A minor 11.'],
 ['Play a funk vamp on E9 and switch between E9 and E13.','Use the Neo-soul backing track with 9ths & extensions.'],
 'You can hear the difference between a 7 and a 9 chord without looking.',
 {tab:'explorer',ex:{root:7,q:'9'}},'extended chords ninth thirteenth');
I('ex-dictionary','explorer',['shapes'],1,15,'Build your own chord dictionary',
 'Save the shapes you actually like so you can find them in seconds later.',
 ['Pick one chord type each day (major, minor, 7, major 7, minor 7).','Show shapes for it in your favorite key and play every tile.','Save your three favorites to My chord library with clear names.','At the end of the week, play all saved shapes in a row.'],
 ['Save one shape in every area of the neck for each chord type.'],
 'Your library has at least 15 shapes you can play from memory.',
 {tab:'explorer',ex:{root:0,q:'maj7'}},'save voicings library favorites');
I('ex-hear-key','explorer',['theory','fretboard'],2,15,'See the key around a chord',
 'Seeing the scale around a chord shape tells you which notes to add or solo with.',
 ['In Full detail set a reference key and scale (try G major).','Show the shapes for E minor and tap one.','Look at the big neck: it is now drawn against that key and scale, so you can see which scale notes sit next to your shape.','Play the chord, then two scale notes near it, then the chord again.','Try it with C major and D major in the same key.'],
 ['Switch the scale to Dorian and hear what changes.'],
 'You can add one scale note to any chord shape and come back.',
 {tab:'explorer',view:'full',ex:{root:4,q:'min'}},'scale around chord embellish');

/* ================= My chord library ================= */
I('vo-design','voicings',['shapes','writing'],2,15,'Design your own voicing',
 'Change one note of a standard shape to create a new color, and save it.',
 ['Open My chord library and load C major.','Move one finger: try lifting the 1st string to open (add the 3) or adding fret 3 on the B string (adds the 2).','Play chord after each change and listen.','When you like one, name it (for example "C add9 open") and press Save as new voicing.','Make two more variations of other chords the same way.'],
 ['Design a voicing with the melody note on top for a song you know.'],
 'You have saved three voicings you made yourself.',
 {tab:'voicings',vo:{root:0,q:'maj'}},'custom edit shape create');
I('vo-one-finger','voicings',['shapes','technique'],1,10,'One-finger chord changes',
 'Chords that share fingers are easy to switch between. Find and save pairs.',
 ['Load G major in the library and play it.','Edit it so only one finger moves to make E minor or C add9.','Save both shapes with names like "G pair 1" and "G pair 2".','Practice switching between them 20 times in a row.'],
 ['Find a pair for D and A, and for C and A minor.'],
 'You can switch between your pair for a full minute without a buzz.',
 {tab:'voicings',vo:{root:7,q:'maj'}},'chord changes anchor finger');
I('vo-open-versions','voicings',['shapes'],1,10,'Open-string versions',
 'Most chords have a version where open strings ring. Find them with the open-string list.',
 ['Load a chord such as A major or E minor.','Look at Open-string versions and tap each one to load it.','Play each and compare how much it rings.','Save the one you like best.'],
 ['Do this for every chord in a song you know.'],
 'You have a ringing alternative for the chords you play most.',
 {tab:'voicings',vo:{root:9,q:'maj'}},'ringing drone');
I('vo-review','voicings',['shapes'],1,10,'Weekly library review',
 'A short weekly check keeps your library useful and in your fingers.',
 ['Play every custom shape in your library once.','Delete the ones you never use (Delete selected custom needs two clicks).','Rename any shape whose name does not tell you what it is.','In Full detail, use Export backup to keep a copy.'],
 ['Group names by song or style, for example "Neo – Am9 rootless".'],
 'Every shape in your library has a clear name and you can play it.',
 {tab:'voicings'},'backup export tidy');

/* ================= Fills between chords ================= */
I('ts-degree','transLab',['lead','theory'],1,10,'Start a fill on a chosen degree',
 'Pick where a fill starts and hear how it leads into the next chord.',
 ['Open Fills between chords and pick two chords, for example C → A minor.','In Phrase length & feel set Launch from degree to 3.','Press Generate a new fill and play it a few times.','Change the starting degree to 5, then 1, and compare.'],
 ['Play each fill over a 2-bar loop of the two chords.'],
 'You can say which degree a fill starts on and where it lands.',
 {tab:'transLab',ts:{from:[0,'maj'],to:[9,'min'],tech:'voice',start:'2',count:4},gen:true},'launch degree start note');
I('as-melody-check','earStudio',['ear','singing'],2,10,'Sing a melody with no root',
 'Sing a few random degrees with nothing played first, and see how close every note and every move was.',
 ['In Ear studio, Sing has opened on the Melody checker.','Read the degrees and the moves between them (↑ m3, ↓ m2). Hear the line in your head before you sing.','Press 🎤 Sing, sing the first note anywhere comfortable and hold it until its bar fills: that note sets your key.','Sing each next note and hold it. The meter’s centre line is where the note should be; it says go higher or lower.','Read the result: which moves were in tune, and which way the others were off. Press ► Hear it to compare.'],
 ['Set Notes in a melody to 5 and Leaps to Either way, up to an octave.','Hide the moves, so each interval comes from the degrees alone.','Judge each note From your first note, so drifting counts too.'],
 'Three melodies in a row come back In tune all the way.',
 {tab:'earStudio',app:{view:'sing',clicks:['#singModes [data-smode="melody"]']}},'melody checker sing degrees no root intervals pitch mic cents relative pitch ear');
I('as-sing-test','earStudio',['ear','singing'],1,10,'Sing degrees against a root',
 'Hear a root, then sing the degree it asks for and hold it in tune.',
 ['In Ear studio, Sing has opened on the Sing test.','Press ► Root (or turn the drone on) and listen.','Press 🎤 Sing and sing the degree shown; hold it until the bar fills.','After five, the root changes. Open Options to choose the degrees and how many notes.'],
 ['Raise Notes each time to 3.','Switch the drone off and only play the root once.'],
 'Five in a row in tune on one root.',
 {tab:'earStudio',app:{view:'sing',clicks:['#singModes [data-smode="root"]']}},'sing test root degree drone sing ear');
I('as-drone','earStudio',['ear','improv'],1,10,'Play over the drone',
 'Hear every note you play as a degree of the key, with nothing but a drone underneath.',
 ['In Ear studio, Sounds has opened on the Soundboard. Choose a key and turn on Drone.','Play up and down the major scale on your guitar over it, naming each degree.','Pick one degree and arpeggiate its chord in the key, then move to another.','Sing a note, then find it on the guitar.'],
 ['Turn on Chords and play each chord from the board, then on your guitar.','Change the key every two minutes.'],
 'You can say the degree of any note you play over the drone.',
 {tab:'earStudio',app:{view:'sounds',clicks:['#sndTabPad']}},'drone soundboard key improvise degrees ear');
I('as-keychain','keyChain',['theory','writing','shapes'],2,15,'Modulate three times with Key Chain',
 'Play a progression, take a key change, play the next progression in the new key, and keep going.',
 ['Play the progression in the key shown, building every chord yourself.','Pick one of the three ways to modulate. Work out the bridge chords before you turn on Show examples.','Play the bridge and the new progression without stopping.','Do it three times in a row, then press Back to retrace the chain.'],
 ['Turn off Show chord names and play from the degrees alone.','Turn on Advanced moves and take a diminished or Neapolitan pivot.'],
 'You can play through three key changes in a row without stopping.',
 {tab:'keyChain'},'key chain keychain modulation key change bridge pivot truck driver progression');
I('as-quiz','theoryQuiz',['theory','fretboard'],1,10,'A ten-minute theory quiz',
 'Keep keys, degrees and chords instant, and find the keys that are slower.',
 ['Open Theory Quizzer and pick Medium (Easy to start).','Answer each question; jot your working when you are unsure, and read the checker.','After a pass, open Stats and note your two weakest keys.','Open those keys in Explore, read their chords, then quiz again.'],
 ['Turn on Quick-fire.','Pick Hard, then God mode.'],
 'Your weakest key in Stats is above 80%.',
 {tab:'theoryQuiz',app:{view:'quiz'}},'theory quiz key fluency degrees chords intervals keys stats gooby goober');

I('ts-chain-tray','transLab',['lead','theory'],2,15,'Turn your chord tray into one melody',
 'Stop going chord, fill, chord, fill: hear one line that travels through the whole progression.',
 ['In Chord shapes, add three or four shapes to the chord tray (for example C, A minor, F, G).','Press Connect them with a melody. It opens Fills & connections and writes a line through every change.','Press Play and listen with the chords: each fill starts on the note where the last one landed.','Learn the first link, then add the next one, until you can play the whole line.','Press Another take and compare where each version lands on every chord.'],
 ['Switch off “Keep one idea running through” and hear how much the repeated shape was holding it together.','Set Bars for each chord to 2 and Melody notes per chord to 8.','Improvise your own line through the same chords, landing on the same notes the studio chose.'],
 'You can play a connected line through four chords without stopping between them.',
 {tab:'transLab'},'connect progression continuous melody tray chain whole');
I('ts-chain-song','transLab',['lead','theory','styles'],2,20,'Connect the changes of a song you know',
 'Type the chords of a real song and get a melody that walks through them, then make it yours.',
 ['Scroll to Connect a whole progression and choose Type chords.','Type the chords in order, for example Am7 D7 Gmaj7 Cmaj7 F♯m7♭5 B7 Em.','Press Connect the progression, then Play.','Pick the link you like least and press Work on this link; develop it with the moves above.','Reconnect and keep the version you like in the notebook.'],
 ['Land every link on the 3 (Targets & harmony, Land the melody on).','Try the same chords with three different moods.'],
 'You can name the note each link lands on and its degree in the chord.',
 {tab:'transLab'},'song changes chords typed connect chain jazz standard');
I('ts-one-note','transLab',['lead','ear'],1,10,'Change one note at a time',
 'Learn how each sound is made by changing a phrase one note at a time and hearing the difference.',
 ['Generate a fill you like and press Play with Loop phrase on.','Set Each repeat to “changes one note”.','Every pass, one note moves. Say which note changed and whether you like it better.','When you hear a version you like, stop and save it in the notebook.'],
 ['Play along with the loop and follow each change on your guitar.','Turn on Hide the tab (challenge) and find the changed note by ear.'],
 'You can hear which note changed on most passes.',
 {tab:'transLab'},'one note at a time loop change ear slow practice');
I('ts-six-ways','transLab',['lead','theory'],2,15,'One idea, six ways',
 'Real players reuse one idea in many forms. Practise the moves that turn one phrase into six.',
 ['Generate a short fill (6 to 8 melody attacks).','Play it, then press Mirror it and play the new version.','Undo, then try Move it up a step, Shift the rhythm, Fill in the leaps and Thin it out, playing each one.','Save the two versions you like most in the notebook.'],
 ['Do the moves yourself first, then check with the button.','Chain three moves in a row and see how far the idea can travel and still sound related.'],
 'You can play a phrase and three developed versions of it from memory.',
 {tab:'transLab'},'develop motif mirror sequence variation rhythm');
I('hp-swap','progressions',['theory','ear'],1,10,'Swap one chord and hear what changes',
 'Learn what substitutions do by changing one chord in a progression and keeping the rest.',
 ['In Progression generator, generate a four-chord progression and press Hear progression.','Press ↻ Swap under the third chord. It lists the chords that could go there, grouped by what they do (new colour, shares its notes, leans into the next chord, darker or brighter, a bass that walks).','Tap ▶ on a few: each one plays between the chords around it. Press Use on the one you like, then Hear progression.','Keep the version you like and press Save progression.'],
 ['Swap two chords and hear how much the progression can change.','Turn on Show guitar grips and play the new version yourself.'],
 'You can explain why your chosen swap works, using its label.',
 {tab:'progressions'},'substitution swap relative tritone reharmonise progression');
I('hp-pick','progressions',['rhythm','styles'],2,20,'Fingerpick a progression from the tab',
 'Hear your chords as one flowing guitar part, then learn it: the thumb keeps going and every change is joined.',
 ['In Progression generator, start from a feeling (Dreamy or Warm and hopeful), then set Play it as → Travis picking.','Press ▶ Hear progression and follow the thumb: it never stops, and the bass walks or steps into the next chord.','Open Fingerpicking & arpeggios and press Show the tab. Learn the first bar slowly: p is your thumb, i and m your index and middle fingers.','Read How the changes connect. For one change, choose Hammer into it or Walk the bass, and hear the difference.','Play it with the recording, then press Open in Riff Vault to keep it and loop the hard bar.'],
 ['Play the same chords as Bossa nova (nylon), then as Ringing cascade: same chords, a different song.','Press ✎ Write a melody over it: the picking keeps playing under your line.','Choose Clawhammer roll and hum over it: the sparse top leaves room for a voice.'],
 'You can fingerpick a four-chord progression without stopping between the chords.',
 {tab:'progressions'},'fingerpicking fingerstyle travis picking arpeggio arpeggiator bossa nova clawhammer pattern tab thumb');
I('hp-band','progressions',['rhythm','lead'],1,15,'From a random progression to a jam',
 'Generate something new, learn its grips, then play over it with a full band.',
 ['In Progression generator, generate a progression and turn on Show guitar grips.','Play the grips yourself until the changes are smooth.','Press Play it with the band and choose a genre.','Solo over it, landing on a chord tone at each change.'],
 ['Press Connect it with a melody and learn the composed line before you improvise.'],
 'You can play the grips in time with the band for two loops.',
 {tab:'progressions'},'jam band backing random progression grips');
I('wh-next-note','harmonizer',['writing','lead'],1,15,'Write a melody one choice at a time',
 'The site offers a few next notes; you pick one, skip them or go your own way. The rings keep you moving, the line stays yours.',
 ['In the Melody harmonizer, press Clear and tap your first note on the neck.','Tick Ideas for the next note above the neck. Up to five dashed rings show where the line could go, with the reasons under the neck.','Hum each ring before you tap it. Pick the one you can already hear, or tap a note that has no ring.','Write eight notes this way, then press ▶ Play and listen without stopping.','Change the one note you like least by hand.'],
 ['Write the next eight notes with the box unticked, then tick it again and see how often you landed on a ring anyway.','For a whole phrase, only take rings marked step or like before.'],
 'You have an 8 to 16 note phrase you can sing back, with some notes the rings never suggested.',
 {tab:'harmonizer',check:['hzSuggChk']},'write melody next note ideas suggestions help compose own phrase');
I('wh-cell','harmonizer',['writing','lead'],2,20,'Grow a phrase from three notes of your own',
 'Write a tiny idea yourself, then hear what it could turn into. A phrase built from one small idea sounds like it belongs together.',
 ['Tap three or four notes you like on the neck. A rhythm you can sing helps.','Drag a box round them on the tab to select them.','Write & develop has opened on Motif. Try Answer, Up a step and Upside down, and hear each one after your idea.','Add the one you like after your idea.','Change its last note yourself so it lands where you want.'],
 ['Make four bars from the same idea: the idea, a change, the idea again, a new ending.','Use Twice as slow on the idea and play it under the original as a bass line.'],
 'Your phrase uses one idea at least three times without sounding copied and pasted.',
 {tab:'harmonizer',openD:['hzIdeas'],tap:[['#hzIdeas',['I have a short idea','Motif']]]},'motif cell develop idea phrase grow write melody help');
I('wh-land','harmonizer',['writing','lead','theory'],2,15,'Pick where you land, then find the way there',
 'You choose the destination. The site shows a few roads there; you take one and make it yours.',
 ['Write the start of a phrase, then click the tab where the next part should begin.','Write & develop has opened on Lead to a note. Tap the note you want to land on (the 3 or 5 of the next chord is a good first choice) and how long the run should take.','Try Scale run, Chromatic approach and Surround it, and hear each one.','Keep one, then change its rhythm so it sounds like you, not an exercise.'],
 ['Land on the 7 or the 9 of the chord instead and hear the extra colour.','Do it twice in one phrase: once landing on a long note, once on a short one.'],
 'You can say why your phrase lands where it does, and the run into it has your rhythm.',
 {tab:'harmonizer',openD:['hzIdeas'],tap:[['#hzIdeas',['I know where I want to land','Lead to a note']]]},'lead to a note target landing approach run write melody help');
I('wh-rhythm','harmonizer',['writing','rhythm','singing'],1,15,'Rhythm first, notes second',
 'Catchy melodies are mostly rhythm. Tap the rhythm you hear, then choose every pitch yourself.',
 ['Write & develop has opened on Rhythm first. Press ● Start tapping and, after the count-in, tap the rhythm you hear in your head (Space or the pad; hold for long notes).','Your rhythm appears as "?" notes on the tab.','Tap the neck to give each "?" a pitch, in order. Sing each one before you tap it.','Play it back and fix the one pitch that sounds wrong.'],
 ['Keep the rhythm and give it completely different pitches for a second phrase that answers the first.','Tap a rhythm that starts just after the beat.'],
 'You have a phrase whose rhythm you could clap and recognise without the notes.',
 {tab:'harmonizer',openD:['hzIdeas'],tap:[['#hzIdeas',['I hear the rhythm','Rhythm first']]]},'rhythm first tap rhythm then notes vocal melody write help');
I('wh-vocal','harmonizer',['writing','singing'],2,20,'A vocal line that doesn’t copy the guitar',
 'Hear what an independent second line sounds like against your guitar part, then sing your own.',
 ['Put your guitar motif on the tab (tap it on the neck, or bring it in from the Riff Vault).','Harmony line has opened. Choose Counter-melody and press Add to the whole line.','Play it. Notice where the new line goes up while yours goes down, and where it holds still while yours moves.','Press Remove. Sing your own line over the motif doing the same thing: hold when the guitar moves, move when it holds.','Use Hum it if you want your sung line turned into notes.'],
 ['Start your vocal line half a bar after the guitar motif starts.','Make the vocal line move mostly by step while the guitar leaps.'],
 'Your vocal line and the guitar part move differently, and you can sing yours while playing the guitar part.',
 {tab:'harmonizer',openD:['hzHL']},'vocal line counter melody independent sing guitar part write help');
I('wh-melody-chords','harmonizer',['writing','theory','shapes'],2,20,'Let a slow melody choose connected chords',
 'A held or stepwise line pulls chords that move smoothly underneath. You choose from the options and swap what you don’t love.',
 ['Write a slow line, one note per bar, moving mostly by step (for example 3 3 2 2 1 1 7 1).','Set Where chords fall to Once per bar.','Look through Borrowed and Chromatic. Options named walking bass or line cliché in the option bar are the most connected.','Read In short at the top of Why this works to see what holds it together.','Press Swap chord on the chord you like least and pick from Same note, different feeling.'],
 ['Hold one note for four bars and listen to how many different chords can sit under it.','Play the chosen chords with the band and sing the slow line over them.'],
 'You have a four- to eight-chord progression you chose yourself that moves smoothly under a line you wrote.',
 {tab:'harmonizer'},'chords from melody connected progression smooth walking bass line cliche swap chord help');
I('wh-smooth','explorer',['shapes','writing','theory'],1,15,'Make your chords flow into each other',
 'Chords sound connected when most notes stay or move a step. Let the tray re-voice your progression, then see what changed.',
 ['In Chord shapes, find each chord of your progression and press + Add … shape to put it in the chord tray.','Press ▶ Play the tray and open How the voices move under the tray.','Press Smooth the voice leading, play it again and read How the voices move once more.','Find the notes that stay put between chords and the ones that move one or two frets.','Press Undo, then change one shape yourself so it keeps a note from the chord before.'],
 ['Find one note that can stay on top through the whole progression.','Press Connect them with a melody and keep only the notes that land on each change.'],
 'Every change in How the voices move says smooth, or you know exactly why one jumps.',
 {tab:'explorer',focus:'exProgression'},'smooth voice leading connected chords flow tray progression common notes help');
I('wh-sketch','progressions',['writing','theory'],1,15,'Start from a sketch, end with your own',
 'Use a random progression only as a first draft: keep what sounds like you and swap the rest.',
 ['Choose what to explore and four chords, then press Generate.','Play it and keep at least one chord you like.','Press ↻ Swap under at least two other chords until each change feels right to you.','Press Show guitar grips and play the shapes yourself.','Press Play it with the band and sing or play a melody over it.'],
 ['Swap only the last chord three times and decide which ending suits your song.','Write the degrees in your notebook and play the progression in another key.'],
 'At least half the chords are ones you chose, and you can play the changes without stopping.',
 {tab:'progressions'},'random progression sketch draft swap your own write help');
I('wh-what-next','harmonic',['writing','theory'],2,15,'What comes after this chord?',
 'Stuck after a section? Put the circle on the chord you’re stuck on and hear the moves before you choose.',
 ['Set your key and the chord you’re on in the Harmony map. The Neon circle view has opened.','The You’re on card lists moves from that chord, grouped by family. Tap a row to hear the move.','Hear at least five before choosing, and play each one on your guitar.','Turn on ✚ Tap chords to build a progression and tap the next two or three chords.','Play it on the circle, then play it straight into your song.'],
 ['Pick one move from each family and decide which one fits the feeling of your lyric.','Tap another key on the circle and use Plan a key change for a bridge.'],
 'You chose the next two or three chords by ear and can say why the first one works.',
 {tab:'harmonic',hm:{view:'neon'}},'what chord next stuck section transition neon circle moves write help');
I('wh-steal','transLab',['lead','writing'],1,10,'Steal three notes from a fill',
 'Let the Fill Studio throw ideas at you. Keep only a seed and write the rest yourself.',
 ['Pick chord A and chord B (two chords from your song) and a mood.','Press ✦ Generate fill, then Another idea → until one opens in a way you like.','Keep only its first three notes, or just its rhythm, and play them on your guitar.','Finish the phrase yourself so it lands on a note of chord B.','If you want more ideas, loop it with Each repeat set to change one note and play along.'],
 ['Steal only the rhythm of one idea and the first note of another.','Use your finished phrase as the hook of a section.'],
 'You have a fill that starts with three borrowed notes and ends with notes you chose.',
 {tab:'transLab'},'fill seed steal three notes idea write help');
I('sf-melody-over','harmonizer',['writing','lead','theory'],1,20,'Write a melody over your own progression',
 'Start from chords you like and find a melody that ties them together, with a reason for every note.',
 ['In the Progression generator, make a progression you like (or open a saved one) and press Write a melody over it →. In the Melody harmonizer, Your chords now sit above the tab.','Press ▶ Hear the chords and hum over the loop for a minute before you look at any ideas.','Open ✦ Melody ideas. Hear Joined-up line and One note, new colours with your chords.','Press Use it on the one closest to what you hummed.','Change at least two notes yourself: tap a note, then tap the neck where the lit dots are (the chord under the cursor).','Play it with ▶ Play set to With my chords.'],
 ['Use Long notes: the bones, then fill each gap with Lead to a note.','Try the same progression with Question and answer and sing the answer half before you hear it.'],
 'You can play your melody over your chords, and you changed at least two of its notes yourself.',
 {tab:'harmonizer',openD:['hzIdeas'],tap:[['#hzIdeas',['I have chords, I need a melody','Melody over my chords']]]},'write melody over chords progression your chords melody ideas guide tones connected line songwriting');
I('sf-one-note','harmonizer',['writing','theory','ear'],1,10,'One note, new colours',
 'Hear how one held note changes meaning over each chord: the fastest way to feel what the 3, 5, 7 and 9 sound like.',
 ['Load chords under the Melody harmonizer (Write a melody over it → from the Progression generator, or type them in Melody over my chords).','Open ✦ Melody ideas and hear One note, new colours.','Read the note chips: the same note is the 5 of one chord and the 9 of the next. Sing it while the chords change under you.','Press Use it, then move one of the held notes a step to see which chord it rubs against.'],
 ['Try the High range so the held note sits on the B or high E string.','Play your chords on the guitar and hold the note on the top string yourself.'],
 'You can name what the held note is over each chord without looking.',
 {tab:'harmonizer',openD:['hzIdeas'],tap:[['#hzIdeas',['I have chords, I need a melody','Melody over my chords']]]},'common tone pedal held note colour 3 5 7 9 over chords melody');
I('sf-bones','harmonizer',['writing','lead'],2,20,'From the bones to a melody',
 'Pick one note per chord, then join them up your own way: the method many songwriters use to make a melody feel connected.',
 ['With Your chords loaded, open ✦ Melody ideas and set Rhythm to Long notes: the bones.','Use the Joined-up line. These long notes are the targets: the 3rd or 7th of each chord.','Click a gap between two notes and open Lead to a note: aim at the next long note and try Scale run, Chromatic approach and Surround it.','Keep one idea per gap, then shorten the long notes so the line breathes.','Play it With my chords and fix the one spot that sounds like an exercise.'],
 ['Fill the gaps by ear instead: tap the neck yourself, staying on lit dots on the beat.','Use Rhythm first to tap a rhythm, then give the "?" notes the bones as their pitches.'],
 'Your melody hits the planned target note at each chord change, with your own notes in between.',
 {tab:'harmonizer',openD:['hzIdeas'],tap:[['#hzIdeas',['I have chords, I need a melody','Melody over my chords']]]},'skeleton bones targets guide tone line fill in lead to a note melody over chords connected');
I('ts-land-3','transLab',['lead','theory','ear'],1,10,'Land every fill on the 3',
 'The 3 of a chord is its strongest color note. Landing on it makes fills sound intentional.',
 ['Set chord A to G and chord B to C.','Set Land on to 3.','Generate a fill, play it, then play C and hear the landing note inside the chord.','Generate five fills and play each one; they all land on E, the 3 of C.','Now set Land on to 5, then Root, and compare.'],
 ['Land on the 7 with a 7th chord as chord B (for example G → C major 7).','Sing the landing note before you play the fill.'],
 'You can find the 3 of chord B on the neck before you play the fill.',
 {tab:'transLab',ts:{from:[7,'maj'],to:[0,'maj'],tech:'voice',land:'3',count:4},gen:true},'target note chord tone landing third');
I('ts-guide','transLab',['lead','theory','styles'],2,15,'Guide tones: the 7 falls to the 3',
 'In a 5 → 1 move the 7 of the first chord falls a half step to the 3 of the next. It is the most important sound in jazz.',
 ['Set chord A to G7 and chord B to C major.','Choose Voice-leading and set Land on to 3.','Generate fills until the explanation says "guide tone: the 7 of G7 falls to the 3".','Play it slowly and hold the last two notes (F to E).','Do the same with D7 → G and A7 → D.'],
 ['Do it with the Jazz lines player style.','Play the guide tones only (7 then 3) over the Jazz swing backing track.'],
 'You can find the 7 → 3 move between any dominant 7 chord and its 1.',
 {tab:'transLab',ts:{from:[7,'7'],to:[0,'maj'],tech:'voice',land:'3',count:4},gen:true},'guide tone resolution 7 to 3 jazz');
I('ts-legato','transLab',['lead','technique'],2,15,'Hammer-on and pull-off fills',
 'Legato fills sound smooth and quick because you pick only the first note on each string.',
 ['Choose Hammer-ons & pull-offs.','Set Attacks to 6 and Rhythmic feel to Sixteenth notes.','Generate a fill, set Speed to 50% and play along with it.','Look for h and p in the tab: only pick the notes without them.','Raise the speed to 75%, then 100%.'],
 ['Use 8 attacks.','Play the same fill with every note picked, then legato, and compare.'],
 'The hammered and pulled notes are as loud as the picked ones.',
 {tab:'transLab',ts:{from:[9,'min'],to:[2,'min'],tech:'legato',count:6,feel:'sixteenths'},gen:true},'legato hammer pull technique');
I('ts-slides','transLab',['lead','technique'],2,10,'Slide into the next chord',
 'Slides move your hand to a new position while the note keeps singing.',
 ['Choose Slides and set Attacks to 4.','Generate and look for / (slide up) and \\ (slide down) in the tab.','Practice each slide by itself: keep pressure on the string the whole way.','Play the whole fill and land on chord B.'],
 ['Use 6 attacks and the Exploratory neck travel setting so slides get longer.'],
 'Slides arrive exactly on the target fret, in time.',
 {tab:'transLab',ts:{from:[4,'min'],to:[0,'maj'],tech:'slides',count:4},gen:true},'slide position shift');
I('ts-bends','transLab',['lead','technique','ear'],2,15,'Bend into chord tones in tune',
 'A bend that lands in tune on a chord tone is the most vocal sound on the guitar.',
 ['Choose Bends.','Generate and find a note like 7b9 in the tab: pick fret 7 and bend it up to the pitch of fret 9.','Before bending, play fret 9 to hear the target, then bend to match it.','Play the whole fill and land on chord B.'],
 ['Add vibrato on the last note.','Use the Blues phrasing player style and the Blues shuffle backing track.'],
 'Your bends land on the same pitch as the fretted target note.',
 {tab:'transLab',ts:{from:[9,'7'],to:[2,'7'],tech:'bends',count:4},gen:true},'bend in tune vibrato blues');
I('ts-sixths','transLab',['lead','styles','technique'],2,15,'Soul and country 6ths',
 'Two notes a 6th apart, sliding through the key, are the sound of soul and country guitar.',
 ['Choose 6ths (Double-stops) and set chord A to C and chord B to F.','Generate and play a few fills.','Notice the strings: the notes are on skipped strings (G and high e, or D and B).','Mute the string in between with the finger playing the lower note.','Play it over a 1 → 4 loop.'],
 ['Try the Country 6ths player style.','Use the Motown / soul backing track.'],
 'You can play a 6th double-stop on any chord tone on the G and e strings.',
 {tab:'transLab',ts:{from:[0,'maj'],to:[5,'maj'],tech:'sixths',count:4},gen:true},'double stop soul country curtis mayfield');
I('ts-moving','transLab',['lead','styles','technique'],3,15,'Moving double-stops (Mayer / Hendrix)',
 'Hold one finger down while the other hammers, pulls or slides. It turns chords into melodies.',
 ['Choose Moving double-stops and set chord A to E major, chord B to A major.','Generate and look for (8): that note is held while the other note moves.','Play slowly: keep the held note ringing through the hammer-on.','Generate more until you find one that starts with a sus note hammering to the 3.'],
 ['Play it over the Neo-soul backing track on 1 → 4.','Make up your own with the same moves.'],
 'The held note keeps ringing clearly while the other note moves.',
 {tab:'transLab',ts:{from:[4,'maj'],to:[9,'maj'],tech:'movingds',count:6},gen:true},'little wing hendrix mayer double stop embellishment');
I('ts-chromatic','transLab',['lead','theory'],2,10,'Approach from a half step away',
 'A chromatic approach note one fret away makes the landing note feel inevitable.',
 ['Choose Chromatic.','Generate and find the note marked "Chromatic note, resolving a half-step".','Play just the last two notes many times.','Then play the whole fill.'],
 ['Look for enclosures: one note above, one below, then the target.'],
 'You can approach any chord tone from one fret above or below.',
 {tab:'transLab',ts:{from:[2,'m7'],to:[7,'7'],tech:'chromatic',count:5},gen:true},'enclosure approach note jazz');
I('ts-arpeggio','transLab',['lead','theory','fretboard'],2,10,'Arpeggio the change',
 'Spell chord A, then chord B: the change is heard inside the line.',
 ['Choose Arpeggios and set Attacks to 6.','Generate and read "Why this passage works": it names each chord tone.','Play it and say the degrees as you go.','Do it with a minor chord to a major chord.'],
 ['Use 8 attacks so each chord gets a full arpeggio.'],
 'You can play the 1, 3 and 5 of each chord in one area of the neck.',
 {tab:'transLab',ts:{from:[9,'min'],to:[5,'maj'],tech:'arpeggio',count:6},gen:true},'arpeggio chord tones sweep');
I('ts-pedal','transLab',['lead','technique','styles'],2,15,'Pedal tone fingerstyle fill',
 'One note rings every other attack while a melody moves against it: a fingerstyle classic.',
 ['Choose Pedal tone and set Attacks to 6.','Generate and find the repeating note (the pedal).','Play the pedal with your thumb or middle finger, the melody with another finger.','Keep the pedal note the same volume every time.'],
 ['Use 8 attacks and the Triplet feel.'],
 'The pedal note is even and the melody stands out.',
 {tab:'transLab',ts:{from:[2,'maj'],to:[7,'maj'],tech:'pedal',count:6},gen:true},'drone fingerpicking');
I('ts-triads','transLab',['shapes','lead'],2,15,'Triad inversion fills',
 'Move small three-note triads between chords, with passing chords from the key.',
 ['Choose Triad inversions and set Attacks to 4.','Generate and read the chord names in the explanation (passing chords are marked).','Play each triad as a quick strum on three strings.','Try Land on 3 so the last triad has the 3 on top.'],
 ['Use the R&B feel: Sixteenth notes and 6 attacks.'],
 'You can play the fill and name each triad.',
 {tab:'transLab',ts:{from:[0,'maj'],to:[9,'min'],tech:'triads',count:4},gen:true},'inversions passing chord');
I('ts-challenge','transLab',['ear','lead'],2,15,'Learn a fill by ear (Challenge mode)',
 'Hiding the tab forces your ear to do the work, which makes fills stick.',
 ['Generate any fill and turn on Challenge mode: the tab disappears.','Play it at 75% speed and find the first note on your guitar.','Find the rest note by note.','Press Reveal / hide tab to check.'],
 ['Do it with 6-attack fills.','Write down the degrees before checking.'],
 'You can play a 4-note fill by ear in under five minutes.',
 {tab:'transLab',ts:{from:[7,'maj'],to:[4,'min'],tech:'voice',count:4},gen:true,click:['tsChallenge']},'transcribe ear challenge');
I('ts-three-rhythms','transLab',['rhythm','lead'],2,10,'Same fill, three rhythms',
 'Rhythm changes how a fill feels more than the notes do.',
 ['Generate a fill with Rhythmic feel set to Straight eighths and play it.','Change the feel to Syncopated and generate again; then Triplet feel.','Play each one with the metronome on (Phrase length & feel).','Pick the feel you like best for the song you are learning.'],
 ['Clap the rhythm of each before playing it.'],
 'You can clap and play the fill in all three feels.',
 {tab:'transLab',ts:{from:[0,'maj'],to:[7,'maj'],tech:'voice',count:5,feel:'syncopated'},gen:true},'syncopation triplet feel groove');
I('ts-blues','transLab',['lead','styles'],2,15,'Blues phrasing (B.B. King / SRV)',
 'Triplet feel, the minor pentatonic, a bend and a curl into the next chord.',
 ['Choose Player styles, then Blues phrasing.','Set chord A to A7 and chord B to D7.','Generate fills and play them with a strong swing.','Add vibrato to the last note.'],
 ['Play a fill at the end of every 2 bars over the Blues shuffle backing track in A.'],
 'Your fills swing and land on time on the next chord.',
 {tab:'transLab',ts:{from:[9,'7'],to:[2,'7'],tech:'bl',count:5},gen:true},'bb king stevie ray vaughan pentatonic');
I('ts-jazz','transLab',['lead','styles','theory'],3,15,'Jazz lines with enclosures',
 'Chord tones on the beats, chromatic notes between, and a landing on the 3 or 7.',
 ['Choose Player styles, then Jazz lines.','Set chord A to D minor 7 and chord B to G7.','Generate and play with a swing feel; read why each note works.','Do the same for G7 → C major 7.'],
 ['Chain the two fills into one 2–5–1 line.','Use 8 attacks.'],
 'You can play a short 2–5–1 line that lands on the 3 of the 1 chord.',
 {tab:'transLab',ts:{from:[2,'m7'],to:[7,'7'],tech:'jz',count:6},gen:true},'bebop wes montgomery joe pass enclosure');
I('ts-country','transLab',['lead','styles'],2,10,'Country 6ths over a thumb bass',
 'Chet Atkins style: a thumb bass with 6ths sliding on top.',
 ['Choose Player styles, then Country 6ths.','Set G → C and generate.','Play the bass note with your thumb or pick and the 6th with your fingers.','Play over the Country / folk backing track.'],
 ['Use the Syncopated feel.'],
 'Bass and double-stop sound together and in time.',
 {tab:'transLab',ts:{from:[7,'maj'],to:[0,'maj'],tech:'ct',count:4},gen:true},'chet atkins hybrid picking');
I('ts-walk','transLab',['lead','styles','fretboard'],1,10,'Folk bass walk between chords',
 'Walk the bass from one chord root to the next, James Taylor style.',
 ['Choose Player styles, then Folk bass walk.','Set G → C and generate; the notes are on the low strings.','Play the walk with your thumb and strum the chord on top when you land.','Try Land on 3 to walk to the 3 of the chord instead (a first inversion).'],
 ['Walk between every chord of a 1 → 4 → 5 progression.'],
 'You can walk the bass up or down between any two open chords.',
 {tab:'transLab',ts:{from:[7,'maj'],to:[0,'maj'],tech:'wk',count:4},gen:true},'walking bass line folk james taylor');
I('ts-neo','transLab',['lead','styles','technique'],3,15,'Neo-soul double-stop fills',
 'Hammer from a sus note to the 3 inside a double-stop, then slide into the next chord.',
 ['Choose Player styles, then Neo-soul double-stops.','Set A minor 7 → D9 and generate.','Play in sixteenths, slowly at first.','Find the fill that starts with a suspended note hammering to the 3.'],
 ['Use the Neo-soul backing track on the same chords and play a fill every 2 bars.'],
 'Your hammer-ons sound even and the held note keeps ringing.',
 {tab:'transLab',ts:{from:[9,'m7'],to:[2,'9'],tech:'ns',count:6},gen:true},'isaiah sharkey john mayer neo soul');
I('ts-fingerstyle','transLab',['lead','styles','technique'],2,15,'Fingerstyle melody with a thumb bass',
 'Tommy Emmanuel and Cole Teeple style: a singing melody on top, the bass on the beats.',
 ['Choose Player styles, then Fingerstyle melody.','Set C → G and generate.','Play the bass notes with your thumb and the melody with your fingers.','Keep the thumb steady even when the melody hammers or pulls.'],
 ['Play it over the Ballad backing track with the guitar switched off.'],
 'The bass stays steady while the melody sings.',
 {tab:'transLab',ts:{from:[0,'maj'],to:[7,'maj'],tech:'fs',count:5},gen:true},'tommy emmanuel travis picking');
I('ts-octaves','transLab',['lead','technique','styles'],3,10,'Wes-style octaves',
 'Play the melody doubled an octave below on skipped strings.',
 ['Choose Octaves and generate.','Use your 1st and 3rd or 4th finger; mute the string between with the 1st finger.','Strum all the strings lightly: only the two notes should sound.','Play it over a jazz or soul groove.'],
 ['Try 6 attacks with Syncopated feel.'],
 'Only the two octave notes sound, never the string between.',
 {tab:'transLab',ts:{from:[2,'m7'],to:[7,'7'],tech:'octaves',count:4},gen:true},'wes montgomery octave muting');
I('ts-own','transLab',['lead','writing'],2,15,'Make a fill your own',
 'The fills here are a starting point. Change one thing and keep the result.',
 ['Generate a fill you like.','Change one note, the rhythm of one note, or add a slide.','Play your version 10 times so it becomes yours.','Press Save this phrase to keep the original as a reference.'],
 ['Write three versions of the same fill: calm, busy and bluesy.'],
 'You have a fill you can play from memory that you changed yourself.',
 {tab:'transLab',ts:{from:[0,'maj'],to:[5,'maj'],tech:'voice',count:5},gen:true},'create variation vocabulary');
I('ts-diminished','transLab',['lead','theory'],3,10,'Passing diminished color',
 'A diminished arpeggio a half step under the target root creates tension that pulls hard into the next chord.',
 ['Choose Diminished and set C → A minor.','Generate and read which notes come from the passing diminished chord.','Play the fill and hold the last note to hear the release.'],
 ['Try Secondary 5 on the same chords and compare.'],
 'You can hear the tension and release in the fill.',
 {tab:'transLab',ts:{from:[0,'maj'],to:[9,'min'],tech:'diminished',count:5},gen:true},'diminished passing tension');
I('ts-secondary','transLab',['lead','theory'],3,10,'Secondary 5: borrow the 5 of the next chord',
 'Outline the dominant chord that pulls into chord B, for a strong forward push.',
 ['Choose Secondary 5 and set C → F.','Generate: the line uses notes of C7 (the 5 of F).','When chord A already is the 5 of B (G7 → C), the line uses the tritone substitute; read the explanation.'],
 ['Use it over the Jazz swing backing track.'],
 'You can name the dominant chord the fill is outlining.',
 {tab:'transLab',ts:{from:[0,'maj'],to:[5,'maj'],tech:'secondary',count:5},gen:true},'secondary dominant tritone substitution');
I('ts-rhythm-motif','transLab',['rhythm','lead','writing'],2,10,'Rhythmic motifs',
 'A short cell repeated up or down the key is easy to remember and sounds like a hook.',
 ['Choose Rhythmic motifs and set Attacks to 7.','Generate and listen for the repeating 2 or 3-note cell and the breath after it.','Play it, then make up your own cell with the same rhythm.'],
 ['Sing the motif before you play it.'],
 'You can repeat the motif from memory and move it to a new starting note.',
 {tab:'transLab',ts:{from:[7,'maj'],to:[0,'maj'],tech:'rhythm',count:7},gen:true},'motif sequence hook');
I('ts-all-90','transLab',['lead'],1,20,'Ten fills in ten minutes',
 'Step through the list of fills for one chord pair and keep the ones you like.',
 ['Pick two chords from a song you play.','Press Generate ten times, playing each fill twice at 75% speed.','Save the two you like most.','Play your two favorites in the song.'],
 ['Do it with a different technique each day of the week.'],
 'You have two new fills you use in a real song.',
 {tab:'transLab',ts:{from:[2,'maj'],to:[7,'maj'],tech:'voice',count:4},gen:true},'vocabulary quick');

/* ================= What chord next? ================= */
I('hm-cycle','harmonic',['theory','shapes','rhythm'],2,15,'2–5–1 round the circle',
 'The most common chord move in music, in every key, at a steady tempo.',
 ['Open What chord next? and start the 2–5–1 round the circle drill (Full detail).','Play each 2–5–1 as it comes, two bars per chord.','Start with chord names shown, then switch to Degrees only and work out the chords yourself.'],
 ['Go anticlockwise.','Use 1 bar per chord.','Use only drop-2 or shell shapes.'],
 'You can play through all 12 keys without stopping.',
 {tab:'harmonic',view:'full',hm:{fn:'cycle'}},'two five one ii v i circle of fifths all keys');
I('hm-sus','harmonic',['theory','writing'],1,10,'Sus chords as moves',
 'Use sus chords for vamps and soft landings instead of always resolving.',
 ['Open the sus focus on the map.','Tap the sus moves to hear them.','Play 1 → 4sus → 4 and 5sus → 5 → 1 in your key.','Use one sus move in a song you are writing.'],
 ['Try 7sus4 chords in a soul groove.'],
 'You can use a sus chord to delay a resolution on purpose.',
 {tab:'harmonic',hm:{fn:'sus'}},'suspended vamp');
I('hm-minor4','harmonic',['theory','writing','ear'],2,10,'Borrowed color: the minor 4',
 'The minor 4 chord, borrowed from the minor key, is the bittersweet sound of countless ballads.',
 ['Set the home key to C major and center the map on F (the 4 chord).','Find F minor in the borrowed color family and tap it to hear the move.','Play C → F → F minor → C.','Use the Ballad backing track with the progression 1 – 3 – 4 – minor 4.'],
 ['Find the ♭6 and ♭7 borrowed chords too (A♭ and B♭ in C).'],
 'You can hear and play a borrowed minor 4 in any key.',
 {tab:'harmonic',hm:{key:0,mode:'major',root:5,q:'maj'}},'modal interchange borrowed chord iv minor four');
I('hm-pathways','harmonic',['theory'],1,15,'Every chord in the key and its job',
 'See how all the chords of a key connect, so you can write and learn songs faster.',
 ['Choose Diatonic pathways.','Set a key you use often (G major is a good start).','Play each chord and say its job: home, away or tension.','Play home → away → tension → home with any chords you like.'],
 ['Do it in a minor key.'],
 'You can name the 1, 4, 5 and 6 chords of three keys without thinking.',
 {tab:'harmonic',hm:{key:7,mode:'major',root:7,q:'maj',view:'paths'}},'diatonic chords function home away tension');
I('hm-neon','harmonic',['theory','fretboard'],2,15,'Key tour on the circle',
 'Move between neighboring keys on the circle of fifths: they share almost all their notes.',
 ['Choose the Neon circle view.','Find C, G and D: neighbors on the circle.','Play 1 → 4 → 5 → 1 in C, then in G, then in D.','Notice which chord you keep each time (the 5 of one key is the 1 of the next).'],
 ['Do it anticlockwise: C, F, B♭.'],
 'You can find the 1, 4 and 5 of any key from the circle.',
 {tab:'harmonic',hm:{key:0,mode:'major',root:0,q:'maj',view:'neon'}},'circle of fifths keys neighboring');
I('hm-next','harmonic',['writing','theory'],2,15,'Choose the next chord with scores',
 'Use the Pull, Smooth and Color scores to pick chords on purpose.',
 ['Open Where should I go next? and start from a chord in your song.','Compare three candidates and read their scores.','Pick the one with the most Pull for a chorus, the most Color for a bridge.','Write a 4-bar progression this way and play it.'],
 ['Ask it to suggest a spread and try all of them.'],
 'You can explain why you picked each chord.',
 {tab:'harmonic',hm:{key:0,mode:'major',root:0,q:'maj'},focus:'wnSuggest'},'songwriting next chord pull smooth color');
I('hm-builder','harmonic',['writing','theory'],1,15,'Build a progression and play it',
 'Use the progression path builder to put a progression together and hear it at your tempo.',
 ['Pick a preset like 1–6–2–5–1, or add chords from the map.','Set the tempo and press play.','Strum along with it, then play it alone.','Rebuild it in Backing tracks to jam over it with a band.'],
 ['Make an 8-chord progression with one borrowed chord.'],
 'You have a progression you can play from memory.',
 {tab:'harmonic',hm:{key:0,mode:'major',root:0,q:'maj'},focus:'hmPlayRoute'},'progression builder path');
I('hm-vl','harmonic',['theory','shapes','ear'],3,15,'Voice-leading lab: guide tones only',
 'Strip chords down to the 3 and 7 and hear how they move.',
 ['In Full detail open the voice-leading lab.','Set chord A to D minor 7 and chord B to G7.','Turn on guide tones only and play the move.','Find the guide tones on your guitar: two notes per chord.','Do it for G7 → C major 7.'],
 ['Play a whole 12-bar blues with guide tones only.'],
 'You can find the 3 and 7 of any 7th chord quickly.',
 {tab:'harmonic',view:'full',focus:'vlPlay'},'guide tones voice leading lab');
I('hm-modulate','harmonic',['theory','writing'],3,15,'Change key with a pivot chord',
 'A pivot chord belongs to both keys and makes a key change sound natural.',
 ['In Full detail open the modulation routes.','Choose from C major to G major and look at the pivot chords.','Play a few bars in C, the pivot, then a few bars in G.','Try C to A minor and C to F.'],
 ['Use a key change in a song you are writing.'],
 'You can move from one key to another smoothly.',
 {tab:'harmonic',view:'full',focus:'modGo'},'modulation key change pivot');
I('hm-tritone','harmonic',['theory','styles'],3,10,'Substitution swap',
 'Replace a dominant chord with its tritone substitute for a chromatic bass line.',
 ['Center the map on G7 in C major.','Find D♭7 in the substitution family and tap it.','Play D minor 7 → D♭7 → C major 7 and hear the bass move by half steps.','Compare it with D minor 7 → G7 → C major 7.'],
 ['Use it in a jazz blues.'],
 'You can find the tritone sub of any dominant 7 chord.',
 {tab:'harmonic',hm:{key:0,mode:'major',root:7,q:'7'}},'tritone substitution jazz');
I('hm-lessons','harmonic',['theory'],1,10,'Learn the language of the map',
 'The short lesson series explains what the colors and lines mean.',
 ['Open the Learn the language guide on the map page.','Read one lesson a day and try the example it gives.','After each lesson, play two chord moves from that family.'],
 [],
 'You can explain the six connection families in your own words.',
 {tab:'harmonic',focus:'hmGuideNext'},'lesson guide beginner');
I('hm-compare','harmonic',['theory','ear'],2,10,'Compare two chords',
 'See and hear what two chords share and where they differ.',
 ['In Full detail use the compare tool on two chords, for example C major 7 and E minor 7.','Read the shared notes, then play both.','Try A minor 7 vs C major 6 (same notes!).'],
 ['Find three pairs that share three notes.'],
 'You understand why some chords can replace each other.',
 {tab:'harmonic',view:'full',focus:'hmCompareA'},'shared tones relative substitute');

/* ================= Chord jam ================= */
I('jam-follow','jam',['shapes','writing','ear'],1,15,'Follow the suggestions',
 'Play a chord, let the jam suggest the next one, and play it. Eight chords become a song idea.',
 ['Open Chord jam, choose Songwriter style and Basic voicings.','Press Start listening and strum a chord you know.','Play the suggested chord, in any shape.','Keep going for 8 chords, then press Play last 8.'],
 ['Switch to Complex voicings.','Strum a steady rhythm the whole time.'],
 'You can play 8 suggested chords in a row without stopping the rhythm.',
 {tab:'jam',jam:{style:'song',colour:'tri'}},'mic microphone songwriting chord progression');
I('jam-smooth','jam',['shapes','theory'],2,15,'Smooth voice leading jam',
 'Let the jam pick chords that move as little as possible, and match it with your shapes.',
 ['Choose Smooth voice leading.','For each suggestion, find a shape where your top note stays the same or moves one fret.','Read which notes move in the suggestion card.'],
 ['Use only shapes on the top four strings.'],
 'Your changes sound connected, not jumpy.',
 {tab:'jam',jam:{style:'smooth',colour:'sev'}},'voice leading jam');
I('jam-colour','jam',['theory','writing'],2,15,'Borrowed and color chords',
 'Get familiar with ♭6, ♭7, minor 4 and other borrowed sounds by playing them in context.',
 ['Choose Borrowed & color chords.','Play along and read the reason for each suggestion.','Write down every borrowed chord it suggests and where it went next.'],
 ['Use one of those moves in your own song.'],
 'You can name and play three borrowed chords in your favorite key.',
 {tab:'jam',jam:{style:'colour',colour:'tri'}},'borrowed chords modal interchange');
I('jam-jazz','jam',['styles','shapes','theory'],3,20,'Jazz moves with complex grips',
 'Practice 2–5–1s, secondary dominants and tritone subs with real 7th-chord shapes.',
 ['Choose Jazz moves and Complex voicings.','Play each suggestion with the grip it shows, then try your own.','Notice when it plays a 2–5–1 into a new chord.'],
 ['Switch to Advanced voicings (9ths, 13ths, altered).'],
 'You can follow 8 jazz moves without stopping.',
 {tab:'jam',jam:{style:'jazz',colour:'sev'}},'jazz 251 secondary dominant');
I('jam-strum','jam',['rhythm','shapes'],2,15,'Keep strumming through the changes',
 'The jam follows 16th strumming and muted chucks, so practice changing chords without breaking the rhythm.',
 ['Choose any style and start listening.','Strum steady 16ths (down-up) with some muted chucks.','Change chords exactly on beat 1 without stopping your hand.'],
 ['Use the click from Rhythm & singing at the same time.'],
 'Your strumming hand never stops, even during changes.',
 {tab:'jam',jam:{style:'song',colour:'tri'}},'strumming chord changes timing');
I('jam-song','jam',['writing'],1,20,'Turn a jam into a song',
 'Use the jam as a co-writer, then send the chords to a backing track.',
 ['Play 8 chords following the suggestions (Phrase length 8 in Full detail).','Press Play last 8 to hear them; keep the ones you like.','Press Backing track from this.','Hum a melody over the backing track and record it on your phone.'],
 ['Write lyrics for the first 4 bars.'],
 'You have a chord progression and a melody idea saved.',
 {tab:'jam',jam:{style:'mix',colour:'tri',phrase:'8'}},'songwriting co-writer backing track');
I('jam-advanced','jam',['shapes','styles'],3,15,'Advanced voicings sprint',
 'Use the jam to drill 9th, 13th and altered chord grips.',
 ['Choose Advanced voicings and any style.','Play every suggestion with the grip shown.','Save any grip you did not know to your library.'],
 ['Play each grip in two places on the neck.'],
 'You learn three new extended grips in one session.',
 {tab:'jam',jam:{style:'jazz',colour:'adv'}},'extended chords grips');
I('jam-nomic','jam',['theory','writing'],1,10,'Jam without a microphone',
 'Use "Tell it your chord" when you cannot use the mic.',
 ['Pick your chord with Tell it your chord and press Set.','Play the suggestion on your guitar, then press I played it.','Continue for 8 chords.'],
 [],
 'You get chord ideas even without the mic.',
 {tab:'jam',jam:{style:'song',colour:'tri'},focus:'jamRoot'},'no mic manual');
I('jam-key','jam',['theory'],2,10,'Stay in one key',
 'Set the key yourself and learn which chords live in it.',
 ['Set the Key to the key of a song you know.','Follow Songwriter suggestions and notice which chords repeat.','Write down the chords you played and their degrees.'],
 ['Do the same in the relative minor key.'],
 'You can list the main chords of the key.',
 {tab:'jam',jam:{style:'song',key:'7|major',colour:'tri'}},'key diatonic');

/* ================= Harmonize a melody ================= */
I('hz-cadence','harmonizer',['theory','writing','shapes'],1,10,'Harmonize a three-note cadence',
 'Put chords under 3 → 2 → 1, the simplest melodic ending there is.',
 ['Open Harmonize a melody and load the preset 3 · 2 · 1.','Press Harmonize and play the result.','Play each grip and sing the melody note on top.','Press Another option and compare.'],
 ['Try it in a minor key.'],
 'You can play the chord melody and sing the top notes.',
 {tab:'harmonizer',hz:{key:0,mode:'major',preset:'3 2 1:2'},click:['hzGo']},'chord melody cadence');
I('hz-six-styles','harmonizer',['theory','writing'],2,15,'Same melody, six harmony styles',
 'Hear how Diatonic, Borrowed, Chromatic, Jazz, Planing and Pedal harmony change one melody.',
 ['Load the preset 5 · 6 · 5 · 3 and press Harmonize.','Switch between the style tabs and play each version.','Describe each in one word.','Pick a favorite and save it.'],
 ['Use your own melody.'],
 'You can say which style you would use for a happy, a sad and a mysterious song.',
 {tab:'harmonizer',hz:{key:0,mode:'major',preset:'5 6 5 3:2'},click:['hzGo']},'reharmonization styles');
I('hz-song','harmonizer',['writing','shapes','singing'],2,20,'Arrange a tune you know',
 'Turn a simple melody into a chord melody you can play solo.',
 ['Type the degrees of a simple tune, for example 1 1 5 5 6 6 5:2 4 4 3 3 2 2 1:2.','Set Where chords fall to Once per bar and press Harmonize.','Play it slowly, letting the melody ring on top.','Use the grip arrows to make the shapes easier.'],
 ['Set chords on every note for a richer arrangement.','Add a bass note between melody notes.'],
 'You can play the whole tune as a chord melody.',
 {tab:'harmonizer',hz:{key:0,mode:'major',rhythm:'bar'},focus:'hzText'},'chord melody arrangement twinkle');
I('hz-shells','harmonizer',['shapes','styles'],2,15,'Shell and fragment textures',
 'Lighter textures sound more professional when you play with others.',
 ['Harmonize any melody, then set Voicing texture to Shells.','Play it, then try Fragments and Dyads.','Choose the texture that leaves the melody clearest.'],
 ['Play with the Jazz swing backing track.'],
 'You can play the same harmony in three textures.',
 {tab:'harmonizer',hz:{key:0,mode:'major',preset:'1 3 5 6 5 3:2',texture:'shell'},click:['hzGo']},'shell texture dyads');
I('hz-sing','harmonizer',['singing','ear'],2,10,'Sing the melody over your chords',
 'Singing the top note while you play trains your ear and your coordination.',
 ['Harmonize a preset line.','Play each chord and sing its top note.','Play the chords and sing the melody straight through.','Now hum a harmony a 3 below the melody.'],
 [],
 'You can sing the melody in tune while playing every chord.',
 {tab:'harmonizer',hz:{key:7,mode:'major',preset:'3 4 5 6 5:2'},click:['hzGo']},'singing harmony pitch');
I('hz-passing','harmonizer',['theory','writing'],2,10,'Chord tones and passing notes',
 'Not every melody note needs its own chord. Learn which notes can pass.',
 ['Load 5 · 4 · 3 · 2 · 1 and set Where chords fall to Every 2 beats.','Harmonize and see which notes get chords and which pass.','Play it and listen to the passing notes moving over a held chord.'],
 ['Use Manual and choose the chord points yourself.'],
 'You can tell a chord tone from a passing note by ear.',
 {tab:'harmonizer',hz:{key:0,mode:'major',preset:'5 4 3 2 1:2',rhythm:'beat2'},click:['hzGo']},'passing notes non chord tones');
I('hz-position','harmonizer',['fretboard','shapes'],3,15,'Chord melody up the neck',
 'Play the same arrangement in a higher position for a sweeter sound.',
 ['Harmonize a melody with Neck position set to Frets 7 – 12.','Play it, then try Frets 10 – 17.','Compare the sound and pick one for your arrangement.'],
 [],
 'You can play a chord melody above the 7th fret.',
 {tab:'harmonizer',hz:{key:0,mode:'major',preset:'1 2 3 5:2',pos:'high'},click:['hzGo']},'position high neck');
I('hz-chromatic','harmonizer',['theory','styles'],3,15,'Harmonize a chromatic melody',
 'Melody notes outside the key need special chords. See what the harmonizer chooses.',
 ['Load the chromatic preset (3 · ♯4 · 5 · 6 · 5 · ♭3 · 2).','Harmonize in the Chromatic and Jazz styles.','Read "Why this works" for each outside note.'],
 [],
 'You can explain how an outside melody note gets its chord.',
 {tab:'harmonizer',hz:{key:0,mode:'major',preset:'3:2 #4 5:2 6 5:2 b3:2 2'},click:['hzGo']},'chromatic reharmonization');

/* ================= Backing tracks ================= */
I('bt-target3','backing',['improv','theory','ear'],1,15,'Target the 3 of every chord',
 'Hitting the 3 on each chord change is the quickest way to make a solo follow the harmony.',
 ['Open Backing tracks with Pop in G and press Play.','Watch the Playing now card: it shows the notes to aim for.','Play only the 3 of each chord, on beat 1 of its bar.','Then add one note before it, then two.'],
 ['Target the 7 as well (choose 7th chords).','Do it without looking at the card.'],
 'You land on the 3 of every chord in time.',
 {tab:'backing',bt:{genre:'pop',key:7}},'target notes chord tones soloing');
I('bt-pentatonic','backing',['improv','fretboard'],1,15,'Pentatonic box over pop',
 'The major pentatonic fits almost any pop progression. Make it musical.',
 ['Play the Pop track in G major.','Use the G major pentatonic (1 2 3 5 6) in one box.','Play short phrases of 3–5 notes and leave space between them.','End phrases on the 1 or the 3.'],
 ['Move to the next box up the neck.','Use only two strings.'],
 'Your phrases sound like answers, not scales.',
 {tab:'backing',bt:{genre:'pop',key:7}},'pentatonic scale improvisation');
I('bt-12bar','backing',['styles','improv','rhythm'],1,20,'The 12-bar blues form',
 'Know where you are in the 12 bars without counting.',
 ['Choose Blues shuffle and the 12-bar blues in A.','Play the chords (A7, D7, E7) with a shuffle strum and the guitar part switched off.','Say the bar numbers out loud for one chorus.','Then solo with the A minor pentatonic and change phrase at bar 5 and bar 9.'],
 ['Use the quick change version.','Play the shuffle riff instead of chords.'],
 'You can feel the change to bar 5 and bar 9 coming.',
 {tab:'backing',bt:{genre:'blues',key:9,prog:'b12',parts:{gtr:false}}},'twelve bar blues shuffle form');
I('bt-be-guitarist','backing',['rhythm','shapes','styles'],1,20,'Be the guitarist',
 'Switch the guitar off and play the rhythm part yourself with the band.',
 ['Pick a genre and switch the Guitar part off.','Look at the guitar part pattern and try to copy it.','Play the chords in time with the drums and bass for the whole loop.'],
 ['Switch genres every loop.','Use the speed trainer.'],
 'You stay in time for three loops without stopping.',
 {tab:'backing',bt:{genre:'pop',key:0,parts:{gtr:false}}},'rhythm guitar comping play along');
I('bt-be-bassist','backing',['rhythm','fretboard'],2,15,'Be the bass player',
 'Switch the bass off and play roots on the low strings. Great for fretboard knowledge.',
 ['Choose Motown / soul and switch the Bass part off.','Play the root of each chord on the E or A string, in eighths.','Add the 5 and an approach note into the next chord.'],
 ['Try the Jazz swing track and walk four notes per bar.'],
 'You find every root without looking.',
 {tab:'backing',bt:{genre:'motown',key:5,parts:{bass:false}}},'bass line roots walking');
I('bt-trainer','backing',['rhythm','technique'],2,20,'Speed trainer',
 'Let the track speed up by itself as you get comfortable.',
 ['In Full detail turn on Speed up as I go: add 4 BPM every 2 loops.','Start at a tempo where your strumming or riff is easy.','Keep playing until it gets hard, then note the BPM.'],
 ['Start 10 BPM higher tomorrow.'],
 'Your top tempo goes up week by week.',
 {tab:'backing',view:'full',bt:{genre:'rock',key:4,trainer:true}},'tempo speed metronome build speed');
I('bt-swing','backing',['rhythm','styles'],2,15,'Learn to swing',
 'Swung eighths are long-short. Feel them before you solo with them.',
 ['Choose Jazz swing (or Blues shuffle).','Play a scale in eighths along with the ride cymbal: long-short, long-short.','In Full detail move the Swing slider and hear the difference.'],
 ['Play a straight phrase, then the same phrase swung.'],
 'Your eighths line up with the ride cymbal.',
 {tab:'backing',bt:{genre:'jazz',key:5}},'swing feel shuffle triplet');
I('bt-neosoul','backing',['styles','shapes','improv'],3,20,'Neo-soul comping',
 'Extended chords, laid-back timing and little decorations.',
 ['Choose Neo-soul / R&B and switch the Guitar off.','Comp with 9th and 11th shapes (Find chord shapes, Rootless colors).','Play behind the beat to match the drums.','Add a hammer-on decoration once per bar.'],
 ['Add double-stop fills from Fills between chords (Neo-soul double-stops).'],
 'Your comping sounds relaxed and sits behind the beat.',
 {tab:'backing',bt:{genre:'neosoul',key:2,parts:{gtr:false}}},'neo soul rnb extended chords comping');
I('bt-funk','backing',['rhythm','styles','technique'],2,20,'Funk 16th chops',
 'Tight 16th strumming with muted scratches between chords.',
 ['Choose Funk and switch the Guitar off.','Keep your hand moving in 16ths all the time.','Play the chord only on a few of them; mute the rest by relaxing the fretting hand.','Use a 9th chord shape on the top strings.'],
 ['Play only on the "e" and "a" of each beat.'],
 'Your strumming hand never stops and the chops are short and tight.',
 {tab:'backing',bt:{genre:'funk',key:4,parts:{gtr:false}}},'funk sixteenth muting chicken scratch');
I('bt-reggae','backing',['rhythm','styles'],1,15,'Reggae offbeat skank',
 'Short chords on the "and" of each beat, with space everywhere else.',
 ['Choose Reggae and switch the Guitar off.','Play short down-strokes only on beats 2 and 4 (the skank).','Cut each chord short by lifting your fretting fingers.'],
 ['Play the double skank (two quick strums).'],
 'Your chords are short and exactly on the offbeat.',
 {tab:'backing',bt:{genre:'reggae',key:2,parts:{gtr:false}}},'reggae skank offbeat');
I('bt-bossa','backing',['styles','rhythm','shapes'],3,20,'Bossa nova comping',
 'Thumb on the bass, fingers on the chord, in a gentle syncopated pattern.',
 ['Choose Bossa nova and switch the Guitar off.','Play the root with your thumb on beats 1 and 3.','Pluck the top three strings together with your fingers in the syncopated spots.','Use 7th-chord shapes.'],
 ['Try the 1 – 2(7) – 2 – ♭2(7) progression.'],
 'Thumb and fingers stay independent for a full loop.',
 {tab:'backing',bt:{genre:'bossa',key:2,parts:{gtr:false}}},'bossa nova joao gilberto nylon');
I('bt-ballad','backing',['technique','styles'],1,15,'6/8 fingerpicking ballad',
 'Arpeggios in 6/8 feel: six notes per bar, counted in two.',
 ['Choose Ballad (6/8) and switch the Guitar off.','Pick bass – 3 – 2 – 1 – 2 – 3 on each chord.','Count "1-2-3-4-5-6" with the accent on 1 and 4.'],
 ['Add a melody note on top on beat 4.'],
 'Your arpeggios are even and the accents are on 1 and 4.',
 {tab:'backing',bt:{genre:'ballad',key:7,parts:{gtr:false}}},'fingerpicking arpeggio six eight');
I('bt-lofi','backing',['improv','styles'],2,15,'Lo-fi chill improvising',
 'A slow, dusty groove to practice playing less and leaving space.',
 ['Choose Lo-fi hip hop and press Play.','Play only two-note phrases, then rest for a bar.','Use the scale shown in the Playing now card.'],
 ['Try playing only on the offbeats.'],
 'Your solo has as much space as notes.',
 {tab:'backing',bt:{genre:'lofi',key:5}},'lofi chill space');
I('bt-metal','backing',['rhythm','technique','styles'],2,15,'Metal gallops',
 'Palm-muted gallop rhythm (one-two-three, one-two-three) locked with the kick.',
 ['Choose Hard rock / metal and switch the Guitar off.','Palm-mute the low E string and play the gallop rhythm.','Lock your picking with the double kick.'],
 ['Use the speed trainer to build tempo.'],
 'Your gallop stays tight at the track tempo.',
 {tab:'backing',bt:{genre:'metal',key:4,parts:{gtr:false}}},'metal gallop palm mute downpicking');
I('bt-progression','backing',['writing','theory'],1,15,'Write a progression and loop it',
 'Use the chord chart as a sketchpad for your own songs.',
 ['Choose a genre and press Clear.','Add chords with + Add chord and set their degree and length.','Play the loop and change one chord at a time until you like it.','Save it in My tracks (Full detail).'],
 ['Use one borrowed chord.','Make one chord last half a bar.'],
 'You have a saved track of your own progression.',
 {tab:'backing',bt:{genre:'pop',key:0}},'songwriting chord chart custom progression');
I('bt-call','backing',['improv','ear'],2,15,'Call and response',
 'Play a 2-bar phrase, then answer it in the next 2 bars.',
 ['Choose any genre and press Play.','In bars 1–2 play a short phrase (the call).','In bars 3–4 play an answer that ends on the 1.','Repeat with a new call each time.'],
 ['Make the answer start like the call and end differently.'],
 'Your solo sounds like a conversation.',
 {tab:'backing',bt:{genre:'blues',key:4}},'call and response phrasing');
I('bt-dorian','backing',['improv','theory','styles'],2,20,'One-chord Dorian vamp',
 'A minor funk vamp is the perfect place to hear the bright 6 of the Dorian scale.',
 ['Choose Funk with the Minor funk: 1 – 4 (Dorian) progression.','Solo with the minor pentatonic first.','Add the 2 and the natural 6 (Dorian) and listen to them on the 4 chord.'],
 ['Play only the 6 and the ♭3 for a whole loop.'],
 'You can hear and use the natural 6.',
 {tab:'backing',bt:{genre:'funk',key:2,mode:'dorian',prog:'fm'}},'dorian mode modal funk');
I('bt-chordtones','backing',['improv','fretboard','theory'],2,20,'Chord tones only',
 'Solo with only the 1, 3 and 5 of each chord. It sounds melodic and teaches the fretboard.',
 ['Choose Pop or Motown in any key.','Find the 1, 3 and 5 of each chord in one area of the neck.','Improvise using only those notes, changing with each chord.'],
 ['Add the 7 (choose 7th chords).'],
 'You never play a note outside the current chord.',
 {tab:'backing',bt:{genre:'motown',key:0}},'arpeggios chord tones soloing');
I('bt-rhythm-values','backing',['rhythm'],1,10,'Whole, half, quarter, eighth',
 'Play each chord in different note values to lock in with the drums.',
 ['Choose Pop at 80 BPM with the guitar off.','Play one strum per bar for a loop, then two, then four, then eight.','Keep your strumming hand moving down-up even when you do not hit the strings.'],
 ['Add 16ths.'],
 'You can switch note values without losing time.',
 {tab:'backing',bt:{genre:'pop',key:7,parts:{gtr:false},bpm:80}},'note values counting strumming');
I('bt-country','backing',['styles','rhythm'],2,15,'Country boom-chick',
 'Bass note, then strum: the backbone of country and folk.',
 ['Choose Country / folk and switch the Guitar off.','Pick the root on beat 1, strum the top strings on 2, the 5 on 3, strum on 4.','Add a bass walk between chords.'],
 ['Use the Folk bass walk from Fills between chords.'],
 'Your bass notes and strums alternate evenly.',
 {tab:'backing',bt:{genre:'country',key:7,parts:{gtr:false}}},'boom chick alternating bass');
I('bt-waltz','backing',['rhythm','styles'],1,10,'Play in three',
 'Waltz time: one strong beat and two light ones.',
 ['Choose Waltz (3/4) and switch the Guitar off.','Play bass on 1 and strum on 2 and 3.','Count out loud "ONE two three".'],
 [],
 'You feel the bar in three without counting.',
 {tab:'backing',bt:{genre:'waltz',key:2,parts:{gtr:false}}},'three four waltz time signature');
I('bt-disco','backing',['rhythm','styles'],2,15,'Disco 16th chops',
 'Muted 16ths with chord stabs, over four on the floor.',
 ['Choose Disco / house and switch the Guitar off.','Play muted 16ths and open up the chord on the offbeats.','Use a small triad on the top strings.'],
 [],
 'Your 16ths are steady for a whole loop.',
 {tab:'backing',bt:{genre:'dance',key:9,parts:{gtr:false}}},'disco nile rodgers chops house');
I('bt-keys-only','backing',['improv','shapes'],2,15,'Duet with the keys',
 'Turn everything off except keys and play a melody over the chords.',
 ['Choose Neo-soul and switch off drums and bass, keep keys on.','Play a slow melody using chord tones.','Then turn the drums on again and keep the same melody.'],
 [],
 'Your melody fits the chords even without drums.',
 {tab:'backing',bt:{genre:'neosoul',key:5,parts:{drums:false,bass:false,keys:true}}},'duet piano rhodes melody');
I('bt-record','backing',['improv','writing'],2,20,'Record yourself over a track',
 'Listening back is the fastest way to hear what to fix.',
 ['On your GitHub Pages copy, export a backing track as a WAV (Full detail).','Play it on a speaker and record yourself on your phone.','Listen back for timing and note choice; write down one thing to fix.'],
 [],
 'You have one recording a week to compare over time.',
 {tab:'backing',view:'full',bt:{genre:'pop',key:7}},'record export wav');

/* ================= Ear training ================= */
I('ear-15','ear',['ear'],1,10,'Degrees 1 to 5 only',
 'Start with the first five notes of the scale: they are in almost every melody.',
 ['Open Ear training with Notes used set to Degrees 1–5 only and length 3.','Press New melody, listen, and tap the degrees you heard.','Sing each note back before you answer.'],
 ['Length 4, then 5.'],
 'You get 8 out of 10 melodies right.',
 {tab:'ear',ear:{range:'low',len:'3',level:'easy'}},'scale degrees melodic dictation beginner');
I('ear-start1','ear',['ear'],1,5,'Always start on 1',
 'Starting from home makes every other note easier to hear.',
 ['Turn on Always start on 1.','Answer five melodies.','Then turn it off and answer five more.'],
 [],
 'You hear the first note even when it is not 1.',
 {tab:'ear',ear:{start1:true,range:'scale',len:'4'}},'tonic reference');
I('ear-sing','ear',['ear','singing'],1,10,'Sing it before you tap it',
 'Singing connects your ear to your voice; you will remember the sounds of degrees much faster.',
 ['Press New melody and listen once.','Sing the melody back.','Sing it again with degree numbers instead of words.','Then tap your answer.'],
 [],
 'You can sing short melodies back in tune.',
 {tab:'ear',ear:{range:'scale',len:'4',level:'easy'}},'solfege singing degrees');
I('ear-leaps','ear',['ear'],2,10,'Wider leaps',
 'Real melodies jump. Train the bigger intervals.',
 ['Set Movement to Wider leaps.','Answer ten melodies.','For each mistake, play the two notes on your guitar.'],
 [],
 'You can hear a jump from 1 to 5 or 3 to 6.',
 {tab:'ear',ear:{level:'hard',range:'scale',len:'4'}},'intervals leaps');
I('ear-minor','ear',['ear'],2,10,'Minor key melodies',
 'Hear the ♭3, ♭6 and ♭7 of the minor scale.',
 ['Set Scale to Natural minor.','Answer ten melodies.','Notice the darker 3 and how 1 still feels like home.'],
 [],
 'You can tell a minor melody from a major one.',
 {tab:'ear',ear:{scale:'minor',range:'scale',len:'4'}},'minor scale aeolian');
I('ear-chromatic','ear',['ear'],3,10,'Notes outside the scale',
 'Hear chromatic notes like ♯4 and ♭7 in a major key.',
 ['Set Notes used to Scale + chromatic.','Answer melodies slowly; replay as often as you like.'],
 [],
 'You catch most chromatic notes.',
 {tab:'ear',ear:{range:'chromatic',len:'4'}},'chromatic notes');
I('ear-moves','ear',['ear','theory'],1,10,'Hear chord moves',
 'Tell 5 → 1 from 4 → 1, and spot the deceptive 5 → 6.',
 ['Open Harmony · chord moves and press New question.','Listen to the 1 chord, then the move, and pick it.','Press Hear my answer if you were wrong and compare.'],
 ['Use 7th chords.'],
 'You get 8 out of 10 moves right.',
 {tab:'ear',ear:{harm:true,flavour:'triads'}},'cadence chord progression ear');
I('ear-voices','ear',['ear','theory'],3,10,'See the voices of a move',
 'After answering a chord-move question, see how each voice moved.',
 ['Answer a chord-move question.','Press See the voices to open it in the voice-leading lab.','Play the move voice by voice.'],
 [],
 'You can sing the top voice of the move.',
 {tab:'ear',ear:{harm:true}},'voice leading ear');
I('ear-streak','ear',['ear'],1,5,'Five-minute daily ear streak',
 'Five minutes a day beats an hour once a week.',
 ['Do five melody questions and five chord-move questions every day.','Keep a tally of right answers.','Raise the difficulty when you get 9 out of 10.'],
 [],
 'You practiced ear training seven days in a row.',
 {tab:'ear',ear:{range:'low',len:'3'}},'daily habit streak');

/* ================= Rhythm & singing ================= */
I('rh-grid','rhythm',['rhythm'],1,10,'Strum the grid',
 'Read the 16-step grid and strum it with the right hand direction.',
 ['Open Rhythm & singing and press Play loop.','Follow the top row: D is a down strum, U is up.','Keep your hand moving down-up on every step, touching the strings only where there is a hit.'],
 ['Press New patterns and sight-read a new one.'],
 'You can play any new pattern after two listens.',
 {tab:'rhythm',rh:{density:'0.52',voice:'off',hear:'both'}},'strumming pattern 16th grid');
I('rh-click','rhythm',['rhythm','singing'],2,15,'Click only: do both parts',
 'Play the strum and sing the voice rhythm yourself over just a click.',
 ['Set What you hear to Click only.','Strum the top row and sing (or tap) the bottom row.','Slow the tempo down until it works, then speed up.'],
 [],
 'You keep both parts going for four loops.',
 {tab:'rhythm',rh:{hear:'click',voice:'with'}},'independence click metronome');
I('rh-against','rhythm',['singing','rhythm'],3,15,'Voice against the strum',
 'The hardest and most useful skill for singer-guitarists: the voice does its own rhythm.',
 ['Set Voice rhythm to Against the strum and What you hear to Strum only.','Sing the voice row on one note while the strum plays.','Then strum yourself and sing the voice row.'],
 ['Sing real lyrics on the voice rhythm.'],
 'Your strum stays steady while your voice syncopates.',
 {tab:'rhythm',rh:{voice:'against',hear:'strum'}},'singing while playing independence');
I('rh-busy','rhythm',['rhythm','technique'],2,10,'Busy 16ths at a slow tempo',
 'Dense patterns are easier slow. Build accuracy first, then speed.',
 ['Set Strum density to Busy and tempo to 60.','Play each pattern four times perfectly.','Raise the tempo by 5 BPM each time.'],
 [],
 'You can play busy patterns at 90 BPM.',
 {tab:'rhythm',rh:{density:'0.73',bpm:60,voice:'off'}},'sixteenth strumming accuracy');
I('rh-count','rhythm',['rhythm'],1,5,'Count it out loud',
 'Counting "1 e & a" out loud locks the rhythm in your body.',
 ['Play the loop and count "1 e & a 2 e & a…" out loud.','Clap only the hits while counting.','Then strum them.'],
 [],
 'You can say where every hit falls in the bar.',
 {tab:'rhythm',rh:{density:'0.30',voice:'off'}},'counting subdivisions');
I('rh-make','rhythm',['rhythm','writing'],2,10,'Make your own pattern',
 'Tap cells to build a strum that fits a song you are learning.',
 ['Start from a sparse pattern and tap cells to add or remove hits.','Play it with the loop until it feels good.','Use it over a backing track.'],
 [],
 'You have a pattern of your own for one song.',
 {tab:'rhythm',rh:{density:'0.30',voice:'off'}},'custom strumming pattern');
I('rh-sing-song','rhythm',['singing','rhythm'],2,15,'Sing a real song over the pattern',
 'Use a pattern that matches a song you know and sing it.',
 ['Find a strum pattern close to the song.','Play it and sing the first verse.','If the voice pulls your strum off, go back to Voice only and practice the voice rhythm first.'],
 [],
 'You can sing a full verse without the strum stopping.',
 {tab:'rhythm',rh:{voice:'with',hear:'voice'}},'singing playing song');

/* ================= Across several tools ================= */
I('multi-shape-fill-track','multi',['lead','shapes','improv'],2,30,'Shape → fill → backing track',
 'Connect three tools into one real musical result.',
 ['In Find chord shapes, pick a G shape and press Use as transition start.','In Fills between chords, choose C as chord B and generate a fill you like.','In Backing tracks, set a 1 → 4 vamp in G and play your fill at the end of every 2 bars.'],
 ['Do it for all the changes of a 4-chord progression.'],
 'You can play your fill in time with a band.',
 {tab:'explorer',ex:{root:7,q:'maj'}},'workflow combine');
I('multi-jam-track','multi',['writing','improv'],1,30,'Jam → track → solo',
 'Write chords with the jam, turn them into a track and solo over them.',
 ['In Chord jam, play 8 chords following the suggestions.','Press Backing track from this.','Pick a genre and solo over your own progression.'],
 [],
 'You have soloed over a progression you wrote.',
 {tab:'jam',jam:{style:'song',colour:'tri'}},'workflow songwriting');
I('multi-map-track','multi',['writing','theory'],2,25,'Map → backing track',
 'Design a progression on the map, then hear it with a band.',
 ['In What chord next?, build a 4-chord route.','In Backing tracks, enter the same chords in the chart.','Choose a genre that fits and play over it.'],
 [],
 'Your progression works with drums and bass.',
 {tab:'harmonic',hm:{key:0,mode:'major',root:0,q:'maj'}},'workflow progression');
I('multi-key-week','multi',['fretboard','theory'],2,20,'Key of the week',
 'Use one key in every tool for a week to really learn it.',
 ['Pick a key you rarely use (E♭ or B are good).','Each day use it in one tool: shapes, fills, map, backing track, ear training.','At the end of the week, solo and comp in that key without looking.'],
 [],
 'You can play the 1, 4, 5 and 6 chords and the pentatonic in that key from memory.',
 {tab:'backing',bt:{genre:'pop',key:3}},'all keys rotation');
I('multi-song','multi',['writing','lead','shapes'],2,30,'Learn a song properly',
 'Use the tools to learn a song beyond just its chords.',
 ['Find the best shapes for each chord in Find chord shapes.','Write a fill for the most important change in Fills between chords.','Rebuild the progression in Backing tracks and play the song with the band.','Practice singing over the strum in Rhythm & singing.'],
 [],
 'You can play and sing the song with fills.',
 {tab:'explorer',ex:{root:7,q:'maj'}},'repertoire song learning');
I('multi-ear-map','multi',['ear','theory'],2,15,'Hear it, then see it',
 'After an ear question, look at the same move on the map to connect sound and theory.',
 ['In Ear training, answer a chord-move question.','Press See the voices to open the move in the voice-leading lab.','Play the move on your guitar, voice by voice.'],
 [],
 'You can play the chord moves you hear.',
 {tab:'ear',ear:{harm:true}},'ear theory connection');
I('multi-helper','multi',['theory'],1,5,'Ask the helper to set things up',
 'The helper can open tools and set controls for you; use it to save time.',
 ['Open the Help button.','Ask, for example, "Make a neo-soul fill from Cmaj7 to Am9" or "Blues backing track in A".','Follow the steps it gives.'],
 [],
 'You get to practicing faster.',
 {tab:'overview'},'assistant gemini');
I('multi-primer','overview',['theory'],1,5,'Theory in 2 minutes, daily',
 'Review degrees, chords and chord jobs with sound, every day for a week.',
 ['On Home open Theory in 2 minutes.','Tap each degree and chord button and say what you hear.','Play 1 → 4 → 5 → 1 on your guitar in C, then in G.'],
 [],
 'You can explain degrees and chord jobs to a friend.',
 {tab:'overview',open:'primer'},'basics beginner theory');

/* ================= Technique and warm-ups (using the site's sounds and tracks) ================= */
I('tq-changes','backing',['technique','shapes'],1,10,'One-minute chord changes',
 'Count how many clean changes you can make between two chords in a minute.',
 ['Choose two chords you find hard (for example C and G).','Set a backing track on those two chords at a slow tempo.','Change on every bar for one minute and count the changes.','Write the number down and beat it tomorrow.'],
 ['Change every two beats.'],
 'You beat your number three days in a row.',
 {tab:'backing',bt:{genre:'pop',key:0,bpm:70}},'chord change speed beginner');
I('tq-barre','backing',['technique','shapes'],2,10,'Barre chord stamina',
 'Hold barre chords through a whole loop without buzz.',
 ['Choose a progression of barre chords (F, B♭ minor, C).','Play the Pop track and strum barre chords for a full loop.','Relax your hand between strums; squeeze only when strumming.'],
 [],
 'All strings ring clearly for a whole loop.',
 {tab:'backing',bt:{genre:'pop',key:5}},'barre chord strength buzz');
I('tq-spider','backing',['technique'],1,5,'Finger warm-up over a groove',
 'A 1-2-3-4 finger exercise is less boring over a drum groove.',
 ['Choose any genre with only drums on.','Play frets 1-2-3-4 on each string in eighths, moving up one fret per string.','Keep every note the same volume.'],
 [],
 'You can play the warm-up in time at the track tempo.',
 {tab:'backing',bt:{genre:'rock',key:4,parts:{bass:false,gtr:false,keys:false}}},'warm up spider chromatic exercise');
I('tq-vibrato','transLab',['technique','lead'],2,10,'Vibrato on landing notes',
 'Vibrato on the last note of a fill makes it sing.',
 ['Generate any fill and play it slowly.','On the landing note, add a slow, even vibrato.','Try a narrow vibrato, then a wide one.'],
 [],
 'Your vibrato is even and in tune.',
 {tab:'transLab',ts:{from:[9,'min'],to:[4,'min'],tech:'voice',count:4},gen:true},'vibrato expression');
I('tq-mute','backing',['technique','rhythm'],2,10,'Palm muting',
 'Control palm muting with a rock track.',
 ['Choose Rock and switch the Guitar off.','Play power chords with the side of your picking hand resting on the strings near the bridge.','Alternate muted and open chords every bar.'],
 [],
 'Muted chords are tight and open ones ring.',
 {tab:'backing',bt:{genre:'rock',key:4,parts:{gtr:false}}},'palm mute power chords');
I('tq-alt','transLab',['technique','lead'],2,10,'Alternate picking fills',
 'Pick every note of a fill with strict down-up picking.',
 ['Generate a 6-attack fill in sixteenths.','Pick every note (ignore the h and p) with down-up alternate picking.','Use the metronome and 50% speed, then increase.'],
 [],
 'Every note is even at 100% speed.',
 {tab:'transLab',ts:{from:[0,'maj'],to:[9,'min'],tech:'voice',count:6,feel:'sixteenths'},gen:true},'alternate picking accuracy');

/* ================= more ideas ================= */
I('vo-song-set','voicings',['shapes','writing'],1,15,'A shape set for one song',
 'Save the exact voicings for a song so you play it the same way every time.',
 ['Pick a song and list its chords.','For each chord, load it in My chord library and adjust it until it sounds right in the song.','Save each with the song name first, for example "Wonderwall – Em7".','Play the song using only your saved set.'],
 ['Make a second set higher up the neck for a second guitar part.'],
 'Every chord of the song is saved and you can find it by name.',
 {tab:'voicings',vo:{root:4,q:'m7'}},'song set arrangement');
I('vo-move','voicings',['fretboard','shapes'],1,10,'Move one shape through every key',
 'Movable shapes give you any key with one grip. Learn to name them as you move.',
 ['Load a barre shape, for example F major (root on the low E string).','Play it, then slide it up one fret at a time.','Say the chord name at each fret: F, F♯, G, A♭…','Do the same with a minor shape rooted on the A string.'],
 ['Name the chords going down as well.'],
 'You can find any major or minor barre chord by its root.',
 {tab:'voicings',vo:{root:5,q:'maj'}},'barre movable transpose');
I('ex-minor7','explorer',['shapes','fretboard'],2,15,'Minor 7 shapes everywhere',
 'Minor 7 chords are in almost every style. Know at least four shapes.',
 ['Show the shapes for A minor 7.','Find one with the root on the low E, one on the A string, one on the D string, and one small shape on the top strings.','Play them in a row, then play them in a different order.'],
 ['Do it for D minor 7 and E minor 7 too.'],
 'You can play A minor 7 in four places.',
 {tab:'explorer',ex:{root:9,q:'m7'}},'minor seventh shapes');
I('ex-power','explorer',['shapes','technique','styles'],1,10,'Power chords and their moves',
 'Two- and three-note power chords are the backbone of rock.',
 ['Show the shapes for E power chord (Power chord quality).','Find the shape on the low E and on the A string.','Play E5 → G5 → A5 → C5 with clean muting.','Then play the Rock backing track with the guitar off.'],
 ['Add palm muting on the eighths.'],
 'Only the strings you want sound, every time.',
 {tab:'explorer',ex:{root:4,q:'5'}},'rock power chord fifth');
I('ex-dim','explorer',['shapes','theory'],2,10,'Diminished 7: one shape, four names',
 'A diminished 7 chord repeats every 3 frets. Learn one shape and you know four chords.',
 ['Show the shapes for B diminished 7 and play one.','Move it up 3 frets: it is the same notes (D, F, A♭, B in a new order).','Move it up 3 more, and 3 more.','Use one as a passing chord: C → C♯°7 → D minor.'],
 [],
 'You can use a diminished 7 as a passing chord between two chords a whole step apart.',
 {tab:'explorer',ex:{root:11,q:'dim7'}},'diminished seventh symmetric passing chord');
I('ex-69','explorer',['shapes','styles'],2,10,'6/9 chords for endings',
 'The 6/9 chord is the classic jazz and bossa ending: sweet and settled.',
 ['Show the shapes for C 6/9.','Play C major 7 then C 6/9 and compare.','End a 2–5–1 on a 6/9 chord.'],
 [],
 'You have a 6/9 shape ready for the last chord of a song.',
 {tab:'explorer',ex:{root:0,q:'6/9'}},'six nine ending bossa jazz');
I('ex-stretch','explorer',['technique','shapes'],3,10,'Wide stretches, safely',
 'Some beautiful voicings need a 5-fret stretch. Build it slowly.',
 ['In Full detail set Maximum fret span to 5 frets and Difficulty to Advanced.','Show shapes for a chord you like and pick a wide one.','Place the fingers one at a time, then hold for 10 seconds; rest; repeat three times.','Try the same shape higher on the neck first, where frets are closer.'],
 ['Move the shape lower one fret per day.'],
 'You can hold the shape without pain and every note rings.',
 {tab:'explorer',view:'full',ex:{root:0,q:'maj9',difficulty:'advanced',span:'5'}},'stretch hand span');
I('ts-minor','transLab',['lead','theory'],2,10,'Fills in a minor key',
 'In minor keys the 5 chord is often major (E7 in A minor). Hear the leading note.',
 ['Set chord A to E7 and chord B to A minor.','Generate and look for G♯ (the 3 of E7) resolving up to A.','Then try A minor → D minor and D minor → E7.'],
 ['Use the Chromatic technique on the same chords.'],
 'You can hear the G♯ pulling into A.',
 {tab:'transLab',ts:{from:[4,'7'],to:[9,'min'],tech:'voice',count:4,land:'r'},gen:true},'harmonic minor leading tone');
I('ts-land-root','transLab',['lead','writing'],1,10,'End a song on the root',
 'Landing on the root of the 1 chord is how songs end. Make your last fill sound final.',
 ['Set chord A to G (the 5) and chord B to C (the 1).','Set Land on to Root.','Generate a few fills and pick the one that sounds most final.','Hold the last note and let the C chord ring.'],
 [],
 'You have a fill to end songs in C, and you can move it to G.',
 {tab:'transLab',ts:{from:[7,'maj'],to:[0,'maj'],tech:'voice',count:5,land:'r'},gen:true},'ending outro final');
I('ts-top-land','transLab',['lead','shapes'],2,10,'Land on the top note of the next grip',
 'Landing on the highest note of the next chord shape makes the fill flow straight into the chord.',
 ['Set Land on to Top note of grip B.','Generate a fill, then play it and strum chord B straight after.','Notice the last note of the fill is the top of the chord you strum.'],
 [],
 'Your fill and the next strum sound like one gesture.',
 {tab:'transLab',ts:{from:[2,'maj'],to:[7,'maj'],tech:'voice',count:4,land:'top'},gen:true},'top note melody');
I('ts-ladder','transLab',['lead','rhythm'],2,15,'Attack ladder: 3, 4, 6, 8',
 'Learn to fill short and long gaps: the same two chords with more and more notes.',
 ['Set two chords and generate with Attacks set to 3; play it.','Change Attacks to 4, then 6, then 8, generating each time.','Notice where each fill starts so it still lands on chord B.'],
 [],
 'You can fill half a bar, one bar and two bars.',
 {tab:'transLab',ts:{from:[9,'min'],to:[5,'maj'],tech:'voice',count:3},gen:true},'length phrase gap');
I('ts-five-tech','transLab',['lead'],2,20,'One change, five techniques',
 'Hear how much the technique changes a fill over the same two chords.',
 ['Set C → A minor.','Generate one fill each with Voice-leading, Slides, Bends, 6ths and Triad inversions.','Pick the one that fits the song you are playing.'],
 [],
 'You can say which technique you would use for a soft song and a bluesy one.',
 {tab:'transLab',ts:{from:[0,'maj'],to:[9,'min'],tech:'voice',count:4},gen:true},'compare techniques');
I('hm-relative','harmonic',['theory'],1,10,'Relative minor: same notes, new home',
 'C major and A minor share every note. What changes is where home is.',
 ['Set the home key to C major and play C → F → G → C.','Switch to A minor and play A minor → D minor → E → A minor.','Notice the chords are almost the same; the home chord changes the mood.'],
 [],
 'You can find the relative minor of any major key (the 6).',
 {tab:'harmonic',hm:{key:0,mode:'major',root:0,q:'maj'}},'relative minor major');
I('hm-secondary','harmonic',['theory','writing'],2,15,'The 5 of every chord',
 'Any chord can be approached by its own 5 chord. This is a secondary dominant.',
 ['Center the map on A minor in C major.','Find E7 in the functional pull family: the 5 of A minor.','Play C → E7 → A minor.','Do the same for D minor (A7) and F (C7).'],
 [],
 'You can add a secondary dominant before any chord in a song.',
 {tab:'harmonic',hm:{key:0,mode:'major',root:9,q:'min'}},'secondary dominant five of');
I('hm-analyze','harmonic',['theory','ear','writing'],2,20,'Analyze a song you know',
 'Put a song\'s chords into the route builder and read why they work.',
 ['Set the song\'s key.','Add its chords to the progression path builder one by one.','For each move, read the family (inside the key, borrowed, pull…).','Write one sentence about why the chorus feels different from the verse.'],
 [],
 'You can explain the harmony of one song you love.',
 {tab:'harmonic',hm:{key:7,mode:'major',root:7,q:'maj'},focus:'hmPlayRoute'},'analysis song harmony');
I('jam-ends','jam',['ear','theory','writing'],2,15,'Hear phrase endings',
 'The jam heads for a 5 or a 1 at the end of each phrase. Learn to feel cadences.',
 ['Play 8 chords following the suggestions.','Notice the chord at the end of each 4: it is usually the 5 (open ending) or the 1 (closed).','Say "open" or "closed" before the jam shows it.'],
 [],
 'You can predict where a phrase wants to land.',
 {tab:'jam',jam:{style:'song',colour:'tri'}},'cadence phrase ending');
I('jam-three','jam',['ear','writing'],1,10,'Three ideas, one chord',
 'Use Another idea to compare different next chords and choose by ear.',
 ['Play a chord and look at the suggestion.','Press Another idea twice and press Hear the move for each.','Pick the one you like best and play it.'],
 [],
 'You choose next chords by sound, not just by theory.',
 {tab:'jam',jam:{style:'mix',colour:'tri'}},'another idea compare');
I('jam-lead','jam',['writing','theory'],2,15,'Lead the jam somewhere new',
 'Play something other than the suggestion and see how the jam follows you.',
 ['In Full detail make sure it follows you when you play something else.','Play the suggestion twice, then play a chord of your own.','See how the next suggestions adapt to your choice.'],
 [],
 'You and the jam write a progression together.',
 {tab:'jam',view:'full',jam:{style:'song',colour:'sev',follow:true}},'follow improvise');
I('hz-manual','harmonizer',['writing','theory'],3,15,'Choose your own chord points',
 'Decide which melody notes get a new chord: it is how arrangers think.',
 ['Enter a melody and set Where chords fall to Manual.','Choose a chord only on the long notes and the first note of each bar.','Harmonize and play it. Then move one chord point and compare.'],
 [],
 'You can explain why you put chords where you did.',
 {tab:'harmonizer',hz:{key:0,mode:'major',preset:'1 3 5 6 5 3:2',rhythm:'manual'}},'arranging chord rhythm');
I('hz-bass','harmonizer',['shapes','technique'],2,15,'Bass + melody texture',
 'Two parts only, bass and melody, is a beautiful fingerstyle sound.',
 ['Harmonize a preset line with Voicing texture set to Bass + melody.','Play the bass with your thumb and the melody with your fingers.','Let both notes ring through each other.'],
 [],
 'The bass and melody both ring clearly.',
 {tab:'harmonizer',hz:{key:7,mode:'major',preset:'5 6 5 3:2',texture:'bass'},click:['hzGo']},'fingerstyle two voices');
I('hz-minor','harmonizer',['theory','writing'],2,10,'Harmonize in minor',
 'Minor-key melodies get different chords. Hear what changes.',
 ['Set the scale to Natural minor and load 5 · 4 · 3 · 2 · 1.','Harmonize and play it.','Switch to the Borrowed style and compare.'],
 [],
 'You can harmonize a short minor melody.',
 {tab:'harmonizer',hz:{key:9,mode:'minor',preset:'5 4 3 2 1:2'},click:['hzGo']},'minor key harmony');
I('bt-mixo','backing',['improv','theory','styles'],2,15,'Mixolydian over a dominant vamp',
 'A one-chord funk vamp on a dominant 7 is the home of the Mixolydian sound (major with a ♭7).',
 ['Choose Funk with the One-chord vamp progression.','Solo with the major pentatonic, then add the 4 and the ♭7.','Land phrases on the 3 and the ♭7.'],
 [],
 'You can hear and use the ♭7 over a dominant chord.',
 {tab:'backing',bt:{genre:'funk',key:7,prog:'f1'}},'mixolydian mode dominant vamp');
I('bt-colors','backing',['shapes','ear'],2,15,'Same progression, five chord types',
 'Change Chord types and hear one progression as triads, 7ths, 9ths, sus and power chords.',
 ['Choose Pop and press Play.','Change Chord types to 7th chords, then 9ths & extensions, then Sus & add9, then Power chords.','Comp along with each, using the shapes shown in the Playing now card.'],
 [],
 'You can play one progression in three chord types.',
 {tab:'backing',bt:{genre:'pop',key:7}},'chord types extensions colors');
I('bt-128','backing',['rhythm','styles'],2,15,'Slow 12/8 shuffle',
 'Four beats, each split into three: the feel of slow blues and soul ballads.',
 ['Choose Blues shuffle and set Time signature to 12/8 (Full detail).','Count "1-trip-let 2-trip-let…" out loud.','Strum on each "1" and play a fill in the triplets of bar 4.'],
 [],
 'You feel the triplets without counting.',
 {tab:'backing',view:'full',bt:{genre:'blues',key:9}},'twelve eight triplet feel slow blues');
I('bt-ladder','backing',['rhythm','technique'],1,15,'Tempo ladder',
 'Play the same part at 60, 80, 100 and 120 BPM to make it solid at every speed.',
 ['Pick a genre and switch your part off.','Play a full loop at 60 BPM, then 80, 100 and 120.','Go back to the last tempo that was clean and play it three times.'],
 [],
 'Your part is clean at every step of the ladder.',
 {tab:'backing',bt:{genre:'pop',key:7,parts:{gtr:false},bpm:60}},'tempo ladder speed');
I('bt-genre-tour','backing',['styles','rhythm'],2,20,'One progression, five genres',
 'Edit a progression, then change genre: your chords stay, the band changes.',
 ['Write a 4-chord progression in the chart.','Switch genre to Rock, Funk, Reggae, Bossa nova and Neo-soul one by one.','Comp along in each style with the guitar switched off.'],
 [],
 'You can play your progression convincingly in three styles.',
 {tab:'backing',bt:{genre:'pop',key:0,parts:{gtr:false}}},'style genre versatility');
I('bt-jazzblues','backing',['improv','theory','styles'],3,20,'Guide-tone solo over a jazz blues',
 'Play only the 3 and 7 of each chord through a jazz blues; it outlines every change.',
 ['Choose Jazz swing with the Jazz blues progression.','For each chord, find its 3 and 7 near the 5th fret.','Play half notes: 3 then 7 on each chord, moving to the nearest guide tone.'],
 ['Add one chromatic note before each guide tone.'],
 'You can play guide tones through all 12 bars.',
 {tab:'backing',bt:{genre:'jazz',key:5,prog:'jb'}},'jazz blues guide tones');
I('bt-minorblues','backing',['improv','styles'],2,20,'Minor blues',
 'A darker blues for long, singing phrases.',
 ['Choose Blues shuffle with the Minor 12-bar blues in A.','Solo with A minor pentatonic; add the ♭6 (F) over the ♭6 chord.','Play fewer notes and bend more.'],
 [],
 'You can play a full chorus that follows the changes.',
 {tab:'backing',bt:{genre:'blues',key:9,prog:'bm12',mode:'minor'}},'minor blues');
I('bt-andalusian','backing',['rhythm','styles','theory'],2,15,'The Andalusian cadence',
 '1 – ♭7 – ♭6 – 5 in minor: flamenco, rock and metal all use it.',
 ['Choose Hard rock / metal with the Minor: 1 – ♭7 – ♭6 – 5 progression.','Play power chords on each, then full chords.','Solo with the minor scale and play the major 3 over the 5 chord.'],
 [],
 'You can play and recognize the progression.',
 {tab:'backing',bt:{genre:'metal',key:9,prog:'m2'}},'andalusian flamenco minor descending');
I('ear-guitar','ear',['ear','fretboard'],2,10,'Find it on the guitar first',
 'Before tapping an answer, find the melody on your guitar. It links ear and fretboard.',
 ['Press New melody and listen.','Find the notes on your guitar in the key shown.','Then tap the degrees and reveal.'],
 [],
 'You can play back a 4-note melody on the guitar.',
 {tab:'ear',ear:{range:'scale',len:'4'}},'play by ear transcription');
I('ear-noref','ear',['ear'],3,10,'No key reference',
 'Turn off the 1 – 4 – 5 – 1 reference and find home yourself.',
 ['Turn off the key reference.','Press New melody and decide where 1 is before answering.','Turn it back on if you get stuck.'],
 [],
 'You can find the key center from the melody alone.',
 {tab:'ear',ear:{range:'scale',len:'4',ref:false}},'tonal center relative pitch');
I('ear-7ths','ear',['ear','theory'],2,10,'Chord moves with 7th chords',
 'Seventh chords make the moves richer and a little harder to hear.',
 ['In Harmony · chord moves, set the chords to 7th chords.','Answer ten questions.','Use Hear my answer to compare when you miss.'],
 [],
 'You get 8 out of 10 with 7th chords.',
 {tab:'ear',ear:{harm:true,flavour:'sevenths'}},'seventh chords cadence ear');
I('rh-mute','rhythm',['rhythm','technique'],2,10,'Add muted chucks',
 'Fill the gaps of a pattern with muted strums for a percussive groove.',
 ['Play a sparse pattern with Play loop.','Keep your hand moving and strum the empty steps with your fretting hand relaxed (muted).','Accent the real hits.'],
 [],
 'The groove sounds full and the hits stand out.',
 {tab:'rhythm',rh:{density:'0.30',voice:'off'}},'percussive muting chuck');
I('rh-ladder','rhythm',['rhythm'],1,10,'Rhythm tempo ladder',
 'Play one pattern at five tempos.',
 ['Set the tempo to 60 and play a pattern four times.','Go up by 10 BPM each time to 100.','Note the tempo where it starts to get messy.'],
 [],
 'Your patterns stay clean at 100 BPM.',
 {tab:'rhythm',rh:{bpm:60,voice:'off'}},'tempo speed strumming');
I('tq-travis','backing',['technique','styles'],2,20,'Travis picking with a band',
 'Alternating thumb bass with fingers on top, over a country groove.',
 ['Choose Country / folk and switch the Guitar off.','Thumb alternates between the root and another bass string on every beat.','Fingers add notes on the "ands".','Keep the thumb steady even if the fingers miss.'],
 [],
 'Your thumb never stops for a whole loop.',
 {tab:'backing',bt:{genre:'country',key:0,parts:{gtr:false},bpm:90}},'travis picking fingerstyle thumb');
I('tq-hybrid','transLab',['technique','styles'],3,15,'Hybrid picking',
 'Pick with the pick and pluck with your middle finger at the same time: the country 6ths secret.',
 ['Choose the Country 6ths player style and generate.','Play the lower note with the pick and the higher note with your middle finger.','Use the metronome at 75% speed.'],
 [],
 'Both notes sound together, evenly.',
 {tab:'transLab',ts:{from:[7,'maj'],to:[0,'maj'],tech:'ct',count:4},gen:true},'hybrid picking chicken picking');

const BYID=Object.fromEntries(IDEAS.map(x=>[x.id,x]));
/* ---------- routines: ideas in a sensible order ---------- */
const ROUTINES=[
 {id:'first',t:'Your first week with Guitar Lab',who:'Beginners, or anyone new to the site',min:'15–20 min a day',days:[['Day 1 · the basics',['multi-primer','ex-easy-first']],['Day 2 · ringing chords',['ex-open-colors','bt-be-guitarist']],['Day 3 · rhythm',['rh-count','rh-grid']],['Day 4 · ear',['ear-15','ear-start1']],['Day 5 · writing',['jam-follow']],['Day 6 · first fills',['ts-degree','ts-land-3']],['Day 7 · first solo',['bt-target3','bt-pentatonic','bt-ladder']]]},
 {id:'daily20',t:'A daily 20-minute routine',who:'Anyone who wants steady progress',min:'20 min',days:[['5 min · warm up',['tq-spider','rh-count']],['5 min · a shape',['ex-triads-top3','ex-five-places','ex-sus-add9']],['5 min · a fill',['ts-land-3','ts-legato','ts-slides']],['5 min · play along',['bt-target3','bt-be-guitarist','bt-call']]],note:'Rotate through the options in each slot day by day.'},
 {id:'blues',t:'Blues in two weeks',who:'Players who know a few chords',min:'20–30 min a day',days:[['Week 1 · the form',['bt-12bar','ex-shells','bt-swing']],['Week 1 · the voice',['ts-bends','tq-vibrato','ts-blues']],['Week 2 · phrasing',['bt-call','bt-pentatonic','ts-chromatic']],['Week 2 · put it together',['bt-minorblues','bt-128','bt-record']]]},
 {id:'neo',t:'Neo-soul in a month',who:'Intermediate players into R&B, John Mayer, Isaiah Sharkey',min:'30 min a day',days:[['Week 1 · the chords',['ex-rootless','ex-extensions','ex-triads-top3']],['Week 2 · decorations',['ts-moving','ts-neo','ts-legato']],['Week 3 · the groove',['bt-neosoul','bt-keys-only']],['Week 4 · your own vocabulary',['jam-advanced','ts-own','hm-vl']]]},
 {id:'jazz',t:'Jazz guitar starter',who:'Players who want to comp and solo over changes',min:'30 min a day',days:[['Shells and drop-2',['ex-shells','ex-drop2']],['2–5–1s everywhere',['hm-cycle','jam-jazz']],['Guide tones',['ts-guide','hm-vl']],['Lines',['ts-jazz','ts-chromatic','bt-swing']],['Walking and comping',['bt-be-bassist','hz-shells']],['Put it together',['bt-jazzblues','ex-69']]]},
 {id:'writer',t:'Songwriter week',who:'Anyone writing their own songs',min:'20–40 min a day',days:[['Day 1 · co-write with the jam',['jam-song']],['Day 2 · choose chords on purpose',['hm-next','hm-pathways']],['Day 3 · borrowed color',['hm-minor4','jam-colour']],['Day 4 · sketch a progression',['hm-builder','bt-progression']],['Day 5 · a melody',['hz-song','hz-passing']],['Day 6 · colors and inversions',['ex-sus-add9','ex-top-note']],['Day 7 · demo it',['multi-jam-track','bt-genre-tour','bt-record']]]},
 {id:'timing',t:'Timing boot camp',who:'Anyone whose rhythm drifts',min:'15 min a day',days:[['Count and clap',['rh-count','rh-grid']],['Note values',['bt-rhythm-values']],['Faster, cleaner',['rh-busy','bt-trainer']],['Grooves',['bt-funk','bt-reggae','bt-waltz','rh-mute']],['Ladders',['rh-ladder','bt-ladder']]]},
 {id:'ear10',t:'Ear training in 10 days',who:'Everyone: ears improve fastest with short daily work',min:'10 min a day',days:[['Days 1–2',['ear-15','ear-sing']],['Days 3–4',['ear-start1','ear-moves']],['Days 5–6',['ear-minor','ex-ear-degrees']],['Days 7–8',['ear-leaps','ts-challenge']],['Days 9–10',['ear-chromatic','ear-voices','ear-noref']]]},
 {id:'fret',t:'Fretboard freedom',who:'Players stuck in one position',min:'20 min a day',days:[['Shapes everywhere',['ex-five-places','ex-one-area']],['Small shapes',['ex-triads-top3']],['Notes under the chords',['bt-be-bassist','bt-chordtones']],['Lines through the changes',['ts-arpeggio','multi-key-week']],['Movable shapes',['vo-move','ex-minor7','ex-dim']]]},
 {id:'singer',t:'Singer-guitarist',who:'Anyone who sings while they play',min:'15–20 min a day',days:[['Rhythm independence',['rh-click','rh-against']],['Real songs',['rh-sing-song','bt-be-guitarist']],['Pitch',['ear-sing','hz-sing']]]},
 {id:'helper',t:'Write with a little help',who:'Songwriters who want ideas to choose from, not finished parts',min:'15–20 min a day',days:[['A melody you steer',['wh-next-note','wh-rhythm','wh-cell']],['Where it lands',['wh-land','wh-steal']],['Chords that flow',['wh-smooth','wh-sketch','wh-what-next']],['Melody and chords together',['wh-melody-chords','wh-vocal']]],note:'Every idea here offers choices; the picking and changing is yours.'}];
const TOOLS=[
 ['explorer','Every way to play any chord, filtered the way you need.',['Learning new chords and positions','Finding easier or more colorful versions','Seeing degrees and the key on the neck']],
 ['voicings','Your own collection of shapes, edited and saved.',['Keeping the shapes you like','Designing your own voicings','Reviewing what you know']],
 ['transLab','Searched, musical fills between any two chords, in 17 techniques and 6 player styles.',['Lead vocabulary and technique','Connecting chords in songs','Learning by ear with Challenge mode']],
 ['harmonic','A map of every useful chord move, with lessons and drills.',['Understanding why progressions work','Writing songs','2–5–1s and key changes']],
 ['jam','Strum a chord and get a musical next chord, live from the mic.',['Writing ideas','Chord changes under pressure','Learning new moves in context']],
 ['harmonizer','Put chords under a melody with the melody on top.',['Chord melody','Reharmonization','Arranging songs for solo guitar']],
 ['backing','A real band in any genre, key and progression.',['Improvising and soloing','Rhythm guitar and timing','Hearing your own progressions']],
 ['ear','Melodies and chord moves to identify by ear.',['Playing what you hear','Learning songs faster','Relative pitch']],
 ['rhythm','A strum grid and a vocal rhythm to coordinate.',['Strumming accuracy','Singing while playing','Counting subdivisions']]];
/* ---------- saved progress (this browser only) ---------- */
const KEY='gl-practice-v1';let ST={done:{},star:{},seg:'ideas'};try{const o=JSON.parse(localStorage.getItem(KEY)||'null');if(o&&typeof o==='object')ST=Object.assign(ST,o)}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(ST))}catch(e){}};
/* ---------- search ---------- */
const norm=s=>String(s||'').toLowerCase().replace(/♭/g,'b').replace(/♯/g,'#').replace(/[–—]/g,'-').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^a-z0-9#\-\s&]/g,' ').replace(/\s+/g,' ').trim();
const SYN={'251':['2-5-1','2 5 1','two five one'],'ii':['2'],'v':['5'],'neo':['neo-soul','neosoul','neo soul'],'neosoul':['neo-soul','neo soul'],'rnb':['neo-soul','r&b','soul'],'r&b':['neo-soul','soul'],'solo':['solo','improvis','pentatonic','target'],'soloing':['solo','improvis'],'improv':['improvis'],'improvise':['improvis'],'strum':['strum','rhythm'],'strumming':['strum'],'lick':['fill','lead','line'],'licks':['fill','lead','line'],'riff':['fill','riff','lead'],'voicing':['voicing','shape'],'voicings':['voicing','shape'],'grip':['shape','grip'],'grips':['shape','grip'],'chord':['chord'],'scale':['scale','pentatonic','dorian'],'scales':['scale','pentatonic'],'beginner':['beginner','easy','basic'],'easy':['easy','beginner'],'hard':['advanced','harder'],'advanced':['advanced'],'fingerpicking':['fingerstyle','fingerpick','arpeggio','thumb'],'fingerstyle':['fingerstyle','fingerpick'],'sing':['sing','voice','vocal'],'singing':['singing','sing','voice'],'vocal':['sing','voice'],'timing':['timing','tempo','metronome','in time','click'],'metronome':['metronome','click','tempo'],'tempo':['tempo','bpm','speed'],'speed':['speed','tempo','faster'],'hammer':['hammer','legato'],'hammer-on':['hammer','legato'],'pull':['pull','legato'],'legato':['legato','hammer'],'bend':['bend'],'bending':['bend'],'slide':['slide'],'theory':['theory','degree','harmony'],'harmony':['harmony','harmon'],'ear':['ear','hear','listen'],'listening':['ear','hear','listen'],'fretboard':['fretboard','neck','position'],'neck':['neck','fretboard','position'],'barre':['barre','barre chord'],'jazz':['jazz','swing','2-5-1','shell'],'blues':['blues','shuffle','12-bar'],'funk':['funk','16th'],'country':['country','boom-chick'],'metal':['metal','gallop'],'rock':['rock','power'],'pop':['pop'],'reggae':['reggae','skank'],'bossa':['bossa'],'lofi':['lo-fi','lofi'],'lo-fi':['lo-fi','lofi'],'write':['writ','song'],'songwriting':['songwrit','song','writ'],'song':['song'],'warm':['warm'],'warmup':['warm-up','warm up'],'mic':['mic','jam'],'triads':['triad'],'triad':['triad'],'arpeggio':['arpeggio'],'arpeggios':['arpeggio'],'caged':['caged'],'inversion':['inversion'],'inversions':['inversion'],'mayer':['mayer'],'hendrix':['hendrix'],'double-stop':['double-stop','double stop','6ths','3rds'],'doublestop':['double-stop'],'6ths':['6ths','sixth'],'sixths':['6ths'],'octave':['octave'],'octaves':['octave'],'mode':['mode','dorian','modal'],'modes':['mode','dorian','modal'],'dorian':['dorian'],'borrowed':['borrowed'],'modulation':['modulat','key change'],'key':['key'],'guide':['guide'],'chromatic':['chromatic'],'pedal':['pedal'],'walking':['walk'],'bass':['bass'],'drums':['drum'],'record':['record'],'daily':['daily','routine'],'routine':['routine','daily']};
const fieldsOf=x=>[[norm(x.t),5],[norm(x.kw),3],[norm(x.goal),2],[norm(PAGES_P[x.page]+' '+x.skills.map(s=>SKILLS[s]).join(' ')+' '+LEVELS_P[x.lvl]),2],[norm(x.steps.join(' ')+' '+x.harder.join(' ')+' '+x.check),1]];
IDEAS.forEach(x=>x._f=fieldsOf(x));
function score(x,q){const toks=norm(q).split(' ').filter(Boolean);if(!toks.length)return 1;let total=0;
  for(const t of toks){const alts=[t,...(SYN[t]||[])].map(norm);let best=0;for(const [f,w] of x._f){for(const a of alts){if(!a)continue;let i=f.indexOf(a);while(i>0&&f[i-1]!==' '&&f[i-1]!=='-'&&f[i-1]!=='/')i=f.indexOf(a,i+1);if(i<0)continue;const v=w*(a===t?1:.8);if(v>best)best=v}}if(!best)return 0;total+=best}
  return total}
/* ---------- filters ---------- */
const F={skill:new Set(),page:new Set(),lvl:new Set(),time:new Set(),show:new Set()};
const TIMES={short:[0,10,'10 min or less'],mid:[11,20,'15–20 min'],long:[21,99,'30 min or more']};
function passes(x){if(F.skill.size&&!x.skills.some(s=>F.skill.has(s)))return false;if(F.page.size&&!F.page.has(x.page))return false;if(F.lvl.size&&!F.lvl.has(String(x.lvl)))return false;
  if(F.time.size&&![...F.time].some(k=>x.min>=TIMES[k][0]&&x.min<=TIMES[k][1]))return false;if(F.show.has('star')&&!ST.star[x.id])return false;if(F.show.has('todo')&&ST.done[x.id])return false;return true}
/* ---------- setting a tool up ---------- */
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
function openTab(t){const b=D.querySelector('#lab nav button[data-tab="'+t+'"]');if(b)b.click();W.scrollTo({top:0,behavior:'auto'})}
function setVal(id,v){const e=$(id);if(!e||v==null)return;if(e.type==='checkbox')e.checked=!!v;else{if(e.tagName==='SELECT'&&![...e.options].some(o=>o.value===String(v)))return;e.value=String(v)}e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}
function press(sel){const e=sel.includes('[')||sel.startsWith('#')?D.querySelector(sel):$(sel);if(e&&!e.disabled)e.click();return e}
function flash(e){if(!e)return;const box=e.closest('label,.field,.panel,details,section')||e;if(box.tagName==='DETAILS')box.open=true;let d=box.parentElement;while(d){if(d.tagName==='DETAILS')d.open=true;d=d.parentElement}
  box.scrollIntoView({block:'center',behavior:'smooth'});box.classList.add('prFlash');setTimeout(()=>box.classList.remove('prFlash'),2600)}
async function setup(x){const go=x.go||{};
  if(go.view){const b=D.querySelector('[data-view="'+go.view+'"]');if(b&&!b.classList.contains('on'))b.click()}
  openTab(go.tab||x.page);await sleep(80);
  try{
  if(go.ex){const e=go.ex;const B={open:'any',strings:'all',family:'any',difficulty:'intermediate',span:'4',area:'all'};
    setVal('exRoot',e.root);setVal('exQuality',e.q);setVal('exOpen',e.open||B.open);setVal('exStrings',e.strings||B.strings);setVal('exFamily',e.family||B.family);setVal('exDifficulty',e.difficulty||B.difficulty);setVal('exSpan',e.span||B.span);setVal('exArea',e.area||B.area);setVal('exCaged',!!e.caged);await sleep(30);press('exFind')}
  if(go.vo){setVal('root',go.vo.root);setVal('quality',go.vo.q)}
  if(go.ts){const t=go.ts;setVal('tsFromRoot',t.from[0]);setVal('tsFromQuality',t.from[1]);setVal('tsToRoot',t.to[0]);setVal('tsToQuality',t.to[1]);await sleep(30);
    const style=['fs','ns','jz','bl','ct','wk'].includes(t.tech);press('#tsVocabMode button[data-vm="'+(style?'styles':'tech')+'"]');press('[data-tech="'+t.tech+'"]');
    setVal('tsCount',t.count||4);setVal('tsLand',t.land||'any');setVal('tsFeel',t.feel||'straight');setVal('tsStartDeg',t.start||'auto');setVal('tsMotion','balanced');setVal('tsReach','5');
    const ch=$('tsChallenge');if(ch&&/exit/i.test(ch.textContent)&&!(go.click||[]).includes('tsChallenge'))ch.click();
    if(go.gen)press('tsGenerate')}
  if(go.hm){const h=go.hm;if(h.key!=null)setVal('hmKey',h.key);if(h.mode)setVal('hmMode',h.mode);if(h.root!=null)setVal('hmRoot',h.root);if(h.q)setVal('hmQuality',h.q);await sleep(40);
    if(h.view)press({paths:'hmViewPaths',neon:'hmViewNeon',center:'hmViewCenter'}[h.view]);const HM=W.GuitarLabHarmonicMap;if(h.fn==='cycle'&&HM)HM.openCycle();if(h.fn==='sus'&&HM)HM.focusSus()}
  if(go.jam){const j=go.jam;setVal('jamStyle',j.style);setVal('jamKey',j.key||'auto');setVal('jamColour',j.colour);if(j.phrase)setVal('jamPhrase',j.phrase);if(j.follow!=null)setVal('jamFollow',j.follow)}
  if(go.hz){const h=go.hz;setVal('hzKey',h.key);setVal('hzMode',h.mode);setVal('hzRhythm',h.rhythm||'note');setVal('hzVocab',h.vocab||'sevenths');setVal('hzTexture',h.texture||'auto');setVal('hzPos',h.pos||'any');if(h.preset)setVal('hzPreset',h.preset);await sleep(30)}
  if(go.bt){const B=W.GuitarLabBacking,b=go.bt;if(B){if(B.P.playing)B.stop();B.applyGenre(b.genre);const S=B.S;['drums','bass','gtr'].forEach(k=>{S.parts[k].on=true;S.parts[k].vol=S.parts[k].vol||.8});if(b.key!=null)S.key=b.key;if(b.prog&&B.PROGS[b.prog])B.loadPreset(b.prog);if(b.mode)S.mode=b.mode;
      Object.entries(b.parts||{}).forEach(([k,v])=>{if(S.parts[k])S.parts[k].on=v});Object.entries(b.tones||{}).forEach(([k,v])=>{if(S.parts[k])S.parts[k].tone=v});if(b.bpm)S.bpm=b.bpm;if(b.trainer){S.trainer.on=true;if(S.trainer.max<=S.bpm)S.trainer.max=S.bpm+30}B.renderAll()}}
  if(go.ear){const e=go.ear;if(e.harm){if(e.flavour)setVal('ehFlavour',e.flavour);const t=$('ehNew');if(t)flash(t)}else{setVal('earScale',e.scale||'major');setVal('earRange',e.range||'scale');setVal('earLen',e.len||'4');setVal('earLevel',e.level||'easy');setVal('earStart1',!!e.start1);setVal('earRef',e.ref!==false)}}
  if(go.rh){const r=go.rh;if(r.bpm)setVal('bpm',r.bpm);if(r.density)setVal('density',r.density);if(r.voice)setVal('voiceStyle',r.voice);if(r.hear)setVal('hearMode',r.hear)}
  if(go.open==='primer'){const p=$('primer');if(p){p.open=true;flash(p)}}
  if(go.app&&window.GuitarLabApps)await GuitarLabApps.go(go.tab||x.page,go.app);
  for(const id of go.openD||[]){const d=$(id);if(d)d.open=true}
  for(const [sel,txt] of go.tap||[]){await sleep(60);const r=D.querySelector(sel),bs=r?[...r.querySelectorAll('button')]:[];let b=null;for(const t of [].concat(txt)){b=bs.find(x=>x.textContent.includes(t));if(b)break}if(b)b.click()}
  for(const id of go.check||[]){const c=$(id);if(c&&!c.checked)c.click()}
  if(go.openD&&go.openD[0]){await sleep(80);const d=$(go.openD[0]);if(d)d.scrollIntoView({block:'start',behavior:'smooth'})}
  else if(go.check&&go.check[0]){await sleep(80);const c=$(go.check[0]);if(c)c.scrollIntoView({block:'center',behavior:'smooth'})}
  for(const c of go.click||[]){await sleep(40);press(c)}
  if(go.focus){await sleep(120);flash($(go.focus))}
  }catch(err){console.warn('Practice setup',err)}
  coach(x)}
/* ---------- the coach card that follows you to the tool ---------- */
let coachX=null;
function coach(x){coachX=x;let c=$('prCoach');if(!c){c=el('aside','prCoach');c.id='prCoach';c.setAttribute('aria-label','Practice steps');D.getElementById('lab').append(c)}
  c.replaceChildren();c.hidden=false;c.classList.remove('min');
  const head=el('div','prCoachHead');const t=el('button','prCoachTitle');t.type='button';t.append(el('small','','Practicing'),el('b','',x.t));t.addEventListener('click',()=>c.classList.toggle('min'));
  const mn=el('button','prCoachX prCoachMin','–');mn.type='button';mn.setAttribute('aria-label','Minimize practice card');mn.addEventListener('click',()=>c.classList.toggle('min'));
  const close=el('button','prCoachX','×');close.type='button';close.setAttribute('aria-label','Close practice card');close.addEventListener('click',()=>{c.hidden=true});head.append(t,mn,close);c.append(head);
  const body=el('div','prCoachBody');const ol=el('ol','prCoachSteps');x.steps.forEach((s,i)=>{const li=el('li');const lab=el('label');const cb=el('input');cb.type='checkbox';lab.append(cb,el('span','',s));li.append(lab);ol.append(li)});body.append(ol);
  if(x.check){const p=el('p','prCoachCheck');p.append(el('b','','Goal: '),D.createTextNode(x.check));body.append(p)}
  const row=el('div','prCoachRow');const done=el('button','btn small primary',ST.done[x.id]?'✓ Done':'Mark done');done.type='button';done.addEventListener('click',()=>{ST.done[x.id]=new Date().toISOString().slice(0,10);save();done.textContent='✓ Done';render()});
  const back=el('button','btn small','◀ All ideas');back.type='button';back.addEventListener('click',()=>{openTab('practice');showIdea(x.id)});row.append(done,back);body.append(row);c.append(body)}
/* ---------- rendering ---------- */
let SEG=ST.seg||'ideas';const open=new Set();
function hl(text,q){const toks=norm(q).split(' ').filter(t=>t.length>1);const frag=D.createDocumentFragment();if(!toks.length){frag.append(text);return frag}
  const lower=String(text).toLowerCase().replace(/♭/g,'b').replace(/♯/g,'#');let i=0;const marks=[];toks.forEach(t=>{let j=lower.indexOf(t);while(j>=0){marks.push([j,j+t.length]);j=lower.indexOf(t,j+t.length)}});marks.sort((a,b)=>a[0]-b[0]);
  for(const [a,b] of marks){if(a<i)continue;frag.append(text.slice(i,a));frag.append(el('mark','',text.slice(a,b)));i=b}frag.append(text.slice(i));return frag}
function card(x,q){const art=el('article','prCard'+(ST.done[x.id]?' done':''));art.dataset.id=x.id;const isOpen=open.has(x.id);
  const head=el('button','prHead');head.type='button';head.setAttribute('aria-expanded',String(isOpen));
  const top=el('span','prTopRow');const tt=el('span','prTitle');tt.append(hl(x.t,q));top.append(tt);if(ST.star[x.id])top.append(el('span','prStarMark','★'));if(ST.done[x.id])top.append(el('span','prDoneMark','✓'));
  const meta=el('span','prMetaRow');meta.append(el('span','prTool',PAGES_P[x.page]),el('span','prLvl l'+x.lvl,LEVELS_P[x.lvl]),el('span','prTime',x.min+' min'));
  const goal=el('span','prGoal');goal.append(hl(x.goal,q));head.append(top,meta,goal);art.append(head);
  const body=el('div','prBody');body.hidden=!isOpen;
  const ol=el('ol','prSteps');x.steps.forEach(s=>{const li=el('li');li.append(hl(s,q));ol.append(li)});body.append(ol);
  if(x.harder.length){const h=el('div','prHarder');h.append(el('b','','Make it harder'));const ul=el('ul');x.harder.forEach(s=>ul.append(el('li','',s)));h.append(ul);body.append(h)}
  if(x.check){const p=el('p','prCheck');p.append(el('b','','You have it when '),D.createTextNode(x.check.charAt(0).toLowerCase()+x.check.slice(1)));body.append(p)}
  const sk=el('div','prSkills');x.skills.forEach(s=>{const b=el('button','prChip',SKILLS[s]);b.type='button';b.addEventListener('click',()=>{F.skill.clear();F.skill.add(s);syncChips();render()});sk.append(b)});body.append(sk);
  const row=el('div','buttonRow prBtns');const g=el('button','btn primary',x.page==='multi'||x.page==='overview'?'Set it up →':'Set it up in '+PAGES_P[(x.go&&x.go.tab)||x.page]+' →');g.type='button';g.addEventListener('click',()=>setup(x));
  const st=el('button','btn',ST.star[x.id]?'★ Starred':'☆ Star');st.type='button';st.addEventListener('click',()=>{if(ST.star[x.id])delete ST.star[x.id];else ST.star[x.id]=1;save();render()});
  const dn=el('button','btn ghost',ST.done[x.id]?'✓ Done '+ST.done[x.id]:'Mark done');dn.type='button';dn.addEventListener('click',()=>{if(ST.done[x.id])delete ST.done[x.id];else ST.done[x.id]=new Date().toISOString().slice(0,10);save();render()});
  row.append(g,st,dn);body.append(row);art.append(body);
  head.addEventListener('click',()=>{const o=body.hidden;body.hidden=!o;head.setAttribute('aria-expanded',String(o));if(o)open.add(x.id);else open.delete(x.id)});
  return art}
function results(){const q=$('prSearch').value;let list=IDEAS.filter(passes).map(x=>({x,s:score(x,q)})).filter(r=>r.s>0);if(norm(q))list.sort((a,b)=>b.s-a.s||a.x.lvl-b.x.lvl);return{q,list:list.map(r=>r.x)}}
const prExpanded=new Set();
function render(){const {q,list}=results();const box=$('prList');box.replaceChildren();
  const doneN=Object.keys(ST.done).filter(k=>BYID[k]).length;$('prCount').textContent=`${list.length} of ${IDEAS.length} ideas${norm(q)?' match "'+q.trim()+'"':''} · ${doneN} done · ${Object.keys(ST.star).filter(k=>BYID[k]).length} starred`;
  if(!list.length){const p=el('div','prEmpty');p.append(el('b','','Nothing matches yet.'),el('p','','Try a broader word, clear a filter, or one of these: '));['neo-soul','barre','2-5-1','timing','fingerpicking','blues','ear'].forEach(w=>{const b=el('button','prChip',w);b.type='button';b.addEventListener('click',()=>{$('prSearch').value=w;clearFilters();render()});p.append(b)});box.append(p);return}
  if(!norm(q)&&!anyFilter()){const groups={};list.forEach(x=>(groups[x.page]=groups[x.page]||[]).push(x));Object.keys(PAGES_P).forEach(pg=>{if(!groups[pg])return;const all=groups[pg],LIM=4,isOpen=prExpanded.has(pg)||all.length<=LIM+1;const h=el('h3','prGroupHead',PAGES_P[pg]);h.append(el('small','',' · '+all.length));box.append(h);(isOpen?all:all.slice(0,LIM)).forEach(x=>box.append(card(x,q)));if(all.length>LIM+1){const m=el('button','prMore',isOpen?'Show fewer':`Show all ${all.length} ideas for ${PAGES_P[pg]}`);m.type='button';m.setAttribute('aria-expanded',String(isOpen));m.addEventListener('click',()=>{if(isOpen){prExpanded.delete(pg);render();h.scrollIntoView({block:'start',behavior:'smooth'})}else{prExpanded.add(pg);render()}});box.append(m)}})}
  else list.forEach(x=>box.append(card(x,q)))}
const anyFilter=()=>Object.values(F).some(s=>s.size);
function clearFilters(){Object.values(F).forEach(s=>s.clear());syncChips()}
function syncChips(){D.querySelectorAll('#prFilters [data-f]').forEach(b=>{const on=F[b.dataset.f].has(b.dataset.v);b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))});$('prClear').hidden=!anyFilter()}
function showIdea(id){if(BYID[id])prExpanded.add(BYID[id].page);setSeg('ideas');$('prSearch').value='';clearFilters();open.add(id);render();const a=D.querySelector('#prList [data-id="'+id+'"]');if(a){a.scrollIntoView({block:'start',behavior:'smooth'});a.classList.add('prFlash');setTimeout(()=>a.classList.remove('prFlash'),2200)}}
function setSeg(s){SEG=s;ST.seg=s;save();D.querySelectorAll('#prSeg button').forEach(b=>{const on=b.dataset.seg===s;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))});['ideas','plan','routines','tools'].forEach(k=>{const p=$('prPane_'+k);if(p)p.hidden=k!==s})}
/* ---------- plan a session ---------- */
function plan(){const total=+$('prPlanMin').value,focus=$('prPlanFocus').value,lvl=$('prPlanLvl').value;const pool=IDEAS.filter(x=>x.page!=='overview'&&(lvl==='any'||String(x.lvl)===lvl||(lvl==='2'&&x.lvl===1)));
  const pick=(f,max,used)=>{const c=pool.filter(x=>!used.has(x.id)&&x.min<=max&&f(x));if(!c.length)return null;const fresh=c.filter(x=>!ST.done[x.id]);const src=fresh.length?fresh:c;return src[Math.floor(Math.random()*src.length)]};
  const used=new Set(),out=[];let left=total;const add=(role,x)=>{if(!x)return;used.add(x.id);out.push([role,x]);left-=x.min};
  add('Warm up',pick(x=>x.skills.includes('technique')||x.skills.includes('rhythm'),Math.min(10,left),used));
  const want=focus==='any'?null:focus;let guard=0;while(left>=10&&guard++<8){const x=pick(x=>(!want||x.skills.includes(want))&&x.page!=='backing'&&(want==='ear'||x.page!=='ear'),Math.min(left-5,20),used);if(!x)break;add(want?SKILLS[want]:'Core',x)}
  if(left>=10)add('Play it with the band',pick(x=>x.page==='backing'&&(!want||x.skills.includes(want)||x.skills.includes('improv')),left,used));
  if(left>=5)add('Ears',pick(x=>x.page==='ear'&&x.min<=left,left,used));
  const box=$('prPlanOut');box.replaceChildren();const sum=out.reduce((a,[,x])=>a+x.min,0);box.append(el('p','prPlanSum',`${out.length} parts · about ${sum} minutes`));
  out.forEach(([role,x],i)=>{const r=el('div','prPlanRow');const n=el('span','prPlanNum',String(i+1));const mid=el('div');mid.append(el('small','',role+' · '+x.min+' min · '+PAGES_P[x.page]),el('b','',x.t),el('span','',x.goal));
    const b=el('button','btn small primary','Set it up');b.type='button';b.addEventListener('click',()=>setup(x));const v=el('button','btn small','Details');v.type='button';v.addEventListener('click',()=>showIdea(x.id));const bx=el('div','prPlanBtns');bx.append(b,v);r.append(n,mid,bx);box.append(r)})}
/* ---------- routines and tool guides ---------- */
function renderRoutines(){const box=$('prRoutineList');box.replaceChildren();ROUTINES.forEach(r=>{const d=el('details','prRoutine');const s=el('summary');const sp=el('span');sp.append(el('b','',r.t),el('small','',r.who+' · '+r.min));s.append(sp);d.append(s);
    const body=el('div','prRoutineBody');if(r.note)body.append(el('p','micro',r.note));r.days.forEach(([lab,ids])=>{const row=el('div','prDay');row.append(el('span','prDayLab',lab));const l=el('div','prDayIdeas');ids.forEach(id=>{const x=BYID[id];if(!x)return;const b=el('button','prIdeaLink'+(ST.done[id]?' done':''));b.type='button';b.append(el('b','',(ST.done[id]?'✓ ':'')+x.t),el('small','',PAGES_P[x.page]+' · '+x.min+' min'));b.addEventListener('click',()=>showIdea(id));l.append(b)});row.append(l);body.append(row)});
    d.append(body);box.append(d)})}
function renderTools(){const box=$('prToolList');box.replaceChildren();TOOLS.forEach(([pg,what,best])=>{const c=el('div','prToolCard');const n=IDEAS.filter(x=>x.page===pg).length;c.append(el('h4','',PAGES_P[pg]),el('p','',what));const ul=el('ul');best.forEach(b=>ul.append(el('li','',b)));c.append(el('small','prBestFor','Best for'),ul);
    const row=el('div','buttonRow');const a=el('button','btn small primary',`Show ${n} ideas`);a.type='button';a.addEventListener('click',()=>{setSeg('ideas');$('prSearch').value='';clearFilters();F.page.add(pg);syncChips();render();$('prList').scrollIntoView({block:'start',behavior:'smooth'})});
    const o=el('button','btn small','Open the page');o.type='button';o.addEventListener('click',()=>openTab(pg));row.append(a,o);c.append(row);box.append(c)})}
/* ---------- build the controls ---------- */
function chips(){const box=$('prFilters');box.replaceChildren();const group=(lab,f,pairs)=>{const g=el('div','prChipGroup');g.append(el('span','prChipLab',lab));pairs.forEach(([v,t])=>{const b=el('button','prChip',t);b.type='button';b.dataset.f=f;b.dataset.v=v;b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>{F[f].has(v)?F[f].delete(v):F[f].add(v);syncChips();render()});g.append(b)});box.append(g)};
  group('Skill','skill',Object.entries(SKILLS));group('Tool','page',Object.entries(PAGES_P).filter(([k])=>k!=='overview'));group('Level','lvl',Object.entries(LEVELS_P));group('Time','time',Object.entries(TIMES).map(([k,v])=>[k,v[2]]));group('Show','show',[['star','★ Starred'],['todo','Not done yet']]);
  const c=el('button','prClear','Clear filters');c.type='button';c.id='prClear';c.hidden=true;c.addEventListener('click',()=>{clearFilters();render()});box.append(c)}
function init(){chips();
  const fs=$('prPlanFocus');fs.append(new Option('Anything','any'));Object.entries(SKILLS).forEach(([k,v])=>fs.append(new Option(v,k)));
  let tmr=0;$('prSearch').addEventListener('input',()=>{clearTimeout(tmr);tmr=setTimeout(()=>{if(SEG!=='ideas')setSeg('ideas');render()},90)});
  $('prSearch').addEventListener('keydown',e=>{if(e.key==='Escape'){e.target.value='';render()}});
  $('prSurprise').addEventListener('click',()=>{const {list}=results();const pool=list.filter(x=>!ST.done[x.id]);const src=pool.length?pool:list;if(!src.length)return;const x=src[Math.floor(Math.random()*src.length)];showIdea(x.id)});
  D.querySelectorAll('#prSeg button').forEach(b=>b.addEventListener('click',()=>setSeg(b.dataset.seg)));
  $('prPlanGo').addEventListener('click',plan);
  $('prTotal').textContent=IDEAS.length;renderRoutines();renderTools();setSeg(SEG);render();if(SEG==='plan')plan()}
init();
W.GuitarLabPractice={IDEAS,ROUTINES,SKILLS,PAGES:PAGES_P,LEVELS:LEVELS_P,setup,showIdea,search:(q)=>IDEAS.map(x=>({x,s:score(x,q)})).filter(r=>r.s>0).sort((a,b)=>b.s-a.s).map(r=>r.x),norm,score};
})();
