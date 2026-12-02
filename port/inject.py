import os as _glos;GLROOT=_glos.environ.get('GL_ROOT') or _glos.path.dirname(_glos.path.dirname(_glos.path.abspath(__file__)))  # repo root, wherever it is cloned
# Port of Maddie's 19 Nov additions (other "Guitar Lab" artifact, v13) into this site.
# Runs after vault/inject.py and before harm/inject.py.
p=GLROOT+'/current.html'
P=GLROOT+'/port/'
s=open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(a[:90],s.count(a));s=s.replace(a,b)
rd=lambda f:open(P+f,encoding='utf-8').read()

# 1 sidebar page: Progression generator (legacy tab so the old tab switcher wires it)
rep('<button role="tab" data-tab="harmonic" aria-selected="false">','<button role="tab" data-tab="progGen" aria-selected="false">Progression generator</button><button role="tab" data-tab="harmonic" aria-selected="false">')
rep("['harmonic','Harmony map','map'],","['harmonic','Harmony map','map'],['progGen','Progression generator','music'],")
page=('<div id="progGen" role="tabpanel" class="tab studioTab">\n'
 ' <div class="studioIntro"><div><div class="eyebrow">Connect chords</div><h2>Progression generator</h2>'
 '<p>Random chord progressions in scale degrees: familiar loops, borrowed colours and chromatic surprises. Swap any chord for another, see voice-led grips, then turn it into a melody or play it with the band.</p></div>'
 '<div class="studioCallout"><b>How to use it</b><ol><li>Choose what to explore and how many chords.</li><li>Press Generate.</li><li>Tap a chord to hear it; ↻ Swap tries another.</li><li>Connect it with a melody, or play it with the band.</li></ol></div></div>\n'
 +rd('gen-markup.html')+'\n</div>\n')
rep('<div id="transLab" class="tab studioTab">',page+'<div id="transLab" class="tab studioTab">')

# 2 chord tray beside the chord search (Chord shapes)
rep('<p class="micro" id="exSearchStatus" aria-live="polite"></p>','<p class="micro" id="exSearchStatus" aria-live="polite"></p>\n      '+rd('tray-markup.html'))

# 3 styles (before studio.css so the studio theme still applies on top)
rep('<style data-source="assets/studio.css">','<style data-source="assets/fill-studio.css">\n'+rd('fill-studio.css')+'\n</style>\n<style data-source="assets/studio.css">')

# 4 composer + merged chord shapes / fills module
a='<script data-source="assets/legacy-4.js">';i=s.find(a);assert i>0;j=s.find('</script>',i)
# 3 Dec 2026: the Simple view (fills by genre) runs inside legacy-4's module, after everything else in it
leg=rd('legacy-4.js');k=leg.rfind('})();');assert k>0
leg=leg[:k]+rd('simple-fills.js')+'\n'+leg[k:]
s=s[:i]+'<script data-source="assets/fill-composer.js">\n'+rd('fill-composer.js')+'\n</script>\n'+a+'\n'+leg+'\n'+s[j:]

# 5 progression generator script (after site search)
gen=rd('progressions.js')
rep('<script data-source="assets/mastery-data.js">','<script data-source="assets/progressions.js">\n'+gen+'\n</script>\n<script data-source="assets/mastery-data.js">')

# 6 practice ideas: six new ideas + the new page group
rep(" {tab:'transLab',ts:{from:[0,'maj'],to:[9,'min'],tech:'voice',start:'2',count:4},gen:true},'launch degree start note');\n"," {tab:'transLab',ts:{from:[0,'maj'],to:[9,'min'],tech:'voice',start:'2',count:4},gen:true},'launch degree start note');\n"+rd('ideas.js')+'\n')
rep("rhythm:'Rhythm & singing',overview:'Home',multi:'Several tools'}","rhythm:'Rhythm & singing',progGen:'Progression generator',overview:'Home',multi:'Several tools'}")

# 7 help guide
rep("['overview','Home',['Home has a goal card for each tool;","['progGen','Progression generator',['Random chord progressions: 28 harmonic families including four-chord pop loops, doo-wop, Andalusian, line cliché, major-thirds cycle, neo-soul, pedal point, deceptive cadences, minor 2-5-1, minor with a major ending, ♭6-♭7-1 and the diatonic circle, in 2 to 16 chords, 49 chord colours and any major, minor or mode.','↻ Swap under any chord tries other colours, relatives, substitutes and approach chords in that spot; ← Previous goes back.','Show guitar grips adds voice-led shapes. Connect it with a melody opens it in Fills & connections; Play it with the band loads it into the Backing band.','✎ Shape under any chord lets you choose its exact shape: pick one (voice-led, the standard shape, your My chord library shapes, shapes from your chord tray, or one at each part of the neck) or tap the neck to set each string yourself. It tells you if a note isn’t in the chord. Save progression keeps your shapes with it (saving again updates it), loading brings them back, and Connect it with a melody uses them.','Save progression keeps it in My saved progressions (export them as a file).']],\n  ['overview','Home',['Home has a goal card for each tool;")
rep("['explorer','Find chord shapes (Voicing Finder)',['","['explorer','Find chord shapes (Voicing Finder)',['The chord tray beside the search keeps your exact shapes, slash bass included. ▶ Play the tray strums them in order, Smooth the voice leading re-voices each chord to move as little as possible (Undo restores yours), and Connect them with a melody writes one continuous fill through the whole tray.','")
rep("['transLab','Fills between chords (Fills & connections)',['","['transLab','Fills between chords (Fills & connections)',['Chords (next to Hear) and Chords under the line (in Connect a whole progression) play the chords as a fingerpicking or arpeggio pattern under your fill, below the melody and off its strings; the picking takes over the bass.','Another idea never runs out: when one batch of ideas is used up, the studio writes a new batch and only keeps lines you have not heard yet.','Develop this phrase has 16 moves: same melody new rhythm, new ending, strip ornaments, Mirror it, Reverse the middle, Move it up or down a step, Change one note, Fill in the leaps, Thin it out, Shift the rhythm, Up or Down an octave, Play it higher or lower on the neck and Add ornaments. Undo change goes back one step.','Loop phrase has an Each repeat setting: play it the same, change one note, develop it a little, or a brand-new idea every time round.','Connect a whole progression (below the composer): take the chord tray, the Progression generator or chords you type (Cmaj7 Am7 Dm9 G7(b9)) and write one continuous melody through all of them. Each fill starts where the last one landed; Keep one idea running through brings the opening shape back at every change. Work on this link opens one pair as A → B.','The composer has 24 moods, 34 phrase themes, 41 techniques, 53 guitarist influences, 20 rhythm feels, 21 passing-note palettes, 19 textures and 34 starting recipes, including spread triads, tenths, chord melody, banjo-style rolls, pedal-steel bends, guide-tone lines, chromatic walk-ups, sweep arpeggios and trills & grace notes.','")

# 8 site search
rep("const PAGE={vault:'Riff Vault',","const PAGE={vault:'Riff Vault',progGen:'Progression generator',")
rep("const PDESC={vault:","const PDESC={progGen:'Random chord progressions in scale degrees from 28 harmonic families, with swaps, voice-led grips, a melody through the changes and the band.',vault:")
rep("const ALIAS={vault:","const ALIAS={progGen:'progression generator random chords chord progression ideas degrees families swap substitute reharmonise pop loop doo-wop andalusian cliché neo-soul home',vault:")

# 9 the studio shell pins Generate into the side panel; the composer places it itself, so only pin what is still there
rep("['tsGenerate','tsPrev','tsChallenge','tsGenerateStatus']);","['tsGenerate','tsPrev','tsChallenge','tsGenerateStatus'].filter(id=>{const e=document.getElementById(id);return e&&e.closest('.studioSide')}));")
rep('<li>Pick chord A and chord B.</li><li>Choose a style or technique.</li><li>Press Generate and listen.</li><li>Play it from the tab.</li>','<li>Pick chord A and chord B.</li><li>Pick a mood, or a starting idea.</li><li>Press ✦ Generate fill and listen.</li><li>Another idea → for more, or develop the one you like.</li>')

# 10 (3 Dec 2026) Simple view: help guide and search know it
rep("['transLab','Fills between chords (Fills & connections)',['","['transLab','Fills between chords (Fills & connections)',['The page opens in Simple: fills by genre. Tap blues, rock, funk, soul, neo-soul, gospel, jazz, bossa nova, folk, country, pop, dreamy, dark and cinematic, Spanish or Surprise me and you get a fill in that style; ✦ New fill gives a different one every time (new chords, key and feel from that genre), Another idea under the tab gives more over the same chords. Key, scale, how hard, how long and Open position are the only options. Detailed, at the top of the page, shows every option, set to whatever made your last fill.','")
rep("transLab:'fills connections licks transition studio transition lines lead tab fills between chords'","transLab:'fills connections licks transition studio transition lines lead tab fills between chords simple fills by genre blues rock funk soul gospel jazz bossa folk country pop dreamy cinematic spanish detailed'")
open(p,'w',encoding='utf-8').write(s)
print('port ok',len(s))
