import os as _glos;GLROOT=_glos.environ.get('GL_ROOT') or _glos.path.dirname(_glos.path.dirname(_glos.path.abspath(__file__)))  # repo root, wherever it is cloned
import sys
p=GLROOT+'/current.html'
s=open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(a[:80],s.count(a));s=s.replace(a,b)
# 1 route + custom + navigate hook + stop-all
rep("['Your collection',[['voicings','My chord library','chord'],","['Your collection',[['vault','Riff Vault','pen'],['voicings','My chord library','chord'],")
rep("const custom=['fretExplorer','today','session','mastery','fretboard','guide','notebook','progress','settings'];","const custom=['fretExplorer','today','session','mastery','fretboard','guide','notebook','progress','settings','vault'];")
rep("if(id==='guide')renderGuide();try{localStorage.setItem('guitarlab-last-tab',id);}","if(id==='guide')renderGuide();if(id==='vault')W.GuitarLabVault?.render();try{localStorage.setItem('guitarlab-last-tab',id);}")
rep("function stopAll(){stopMetronome();cancelPhrase();stopTuner();try{W.GuitarLabBacking?.stop();","function stopAll(){stopMetronome();cancelPhrase();stopTuner();try{W.GuitarLabVault?.stop();W.GuitarLabBacking?.stop();")
# 2 search
rep("const PAGE={fretExplorer:'Fretboard Explorer',","const PAGE={vault:'Riff Vault',fretExplorer:'Fretboard Explorer',")
rep("const PDESC={fretExplorer:","const PDESC={vault:'Write tab for your own riffs and songs, add lyrics and comments, and hear it played back with hammer-ons, slides, bends and more.',fretExplorer:")
rep("const ALIAS={fretExplorer:","const ALIAS={vault:'riff vault tab tablature write tab editor creations my songs my riffs compose composer songwriting lyrics comments hammer-on pull-off slide bend vibrato legato trove chest',fretExplorer:")
# 3 module
s=s.replace('<script data-source="assets/studio.js">','<script data-source="assets/shared-vault-storage.js">'+open(GLROOT+'/writing/assets/vault-storage.js',encoding='utf-8').read()+'</script>\n<script data-source="assets/studio.js">',1)
core=''.join(open(GLROOT+'/vault/'+f,encoding='utf-8').read() for f in ['vault-core.js','vault-lib.js','vault-editor.js','vault-panel.js','vault-audio.js','vault-text.js'])
css=open(GLROOT+'/vault/vault.css',encoding='utf-8').read()
block='<style data-source="assets/riff-vault.css">\n'+css+'\n</style>\n<script data-source="assets/riff-vault.js">\n'+core+'\n</script>\n'
anchor='<style data-source="assets/scroll-hints.css">'
assert s.count(anchor)==1
s=s.replace(anchor,block+anchor)
# 4 what's new
a="window.GL_UPDATES=[\n";assert s.count(a)==1
s=s.replace(a,a+""" {v:'2026-11-08b',date:'8 Nov 2026',title:'Neon circle: keys and pictures',items:[
  ['Arrow keys','Tab to the circle, then use ← → to go round a ring, ↑ ↓ to switch between the outer and inner rings, Enter to play a chord and Home to jump back home.'],
  ['Save picture','A new button on the circle saves a sharp PNG of the whole circle, captioned with your home key.'],
  ['Easier for everyone','Screen readers now hear each chord’s degree from home, and the pulsing animation is skipped if your device asks for less motion.']
 ]},
 {v:'2026-11-08a',date:'8 Nov 2026',title:'Neon circle: ear game',items:[
  ['Where did it go?','In Harmony map → Neon circle, press 🎧 Ear game. You hear your home chord, then a move; tap the chord on the circle where it landed.'],
  ['Three levels','Next door (4, 5 and the relative minor), inside the key, then borrowed chords. Works in major and minor home keys.'],
  ['Learn from misses','After each answer the circle shows the move, tells you what it does, and you can tap any lit chord to hear home → it and compare. Your score and best run are saved.']
 ]},
 {v:'2026-11-07e',date:'7 Nov 2026',title:'Riff Vault: neck view and speed builder',items:[
  ['Neck view','Under the tab, a guitar neck lights up the notes as they play and shows the selected notes when you stop. Click a fret on it to add that note, or to move the selected note there.'],
  ['Build up speed','Click a section name and choose Build up speed: it loops the section from 60% and gets a little faster each time round until full speed.'],
  ['Slash chords','Chord names like D/F♯ or C/G now put that bass note at the bottom when you add them to the tab.']
 ]},
 {v:'2026-11-07d',date:'7 Nov 2026',title:'Louder metronome',items:[
  ['Louder, clearer click','The metronome is much louder and has a sharper click, so you can hear it over an acoustic or an amp. The volume slider next to it still sets the level.'],
  ['Same click in the Riff Vault','The Vault’s Click and count-in now use the same sound and follow the same volume slider.']
 ]},
 {v:'2026-11-07c',date:'7 Nov 2026',title:'Riff Vault: easier start, chords and sections',items:[
  ['Getting started','A blank tab now tells you how to begin, and the New creation form can open an example riff that shows off hammer-ons, slides, bends, lyrics and a comment.'],
  ['Chords onto the tab','Click a chord name in the Chords lane to put its shape on the tab: held, strummed on the beat, down-up, or picked one string at a time. Your own shapes from My chord library are offered too.'],
  ['Practise a section','Click a section name to play it or loop it on its own.']
 ]},
 {v:'2026-11-07b',date:'7 Nov 2026',title:'Riff Vault (first draft)',items:[
  ['Riff Vault','A new page under “Your collection” for your own creations. It stays empty until you make something.'],
  ['Write tab','Click the tab and type fret numbers, or double-click to add notes. Drag notes to move them, drag their tail to change length. Snap to the grid, or turn snap off and place notes to the millisecond.'],
  ['Every technique','Hammer-ons, pull-offs, slides (legato, shift, in and out), taps, trills, grace notes, bends (½ to 2 tones, release, pre-bend), vibrato, whammy, palm mutes, dead and ghost notes, accents, let ring, harmonics (natural, artificial, pinch, tapped), pick strokes, tremolo picking, rakes, strums and arpeggios, slap and pop.'],
  ['Hear it','▶ Play uses real guitar recordings (acoustic, clean, jazz, nylon or crunch), with hammer-ons, slides and bends played legato. Loop any passage, slow it down, add a count-in or a click.'],
  ['Notes above the tab','Lanes for sections, chord names and lyrics, plus Word-style comments: drag across a passage and write a note about it.']
 ]},
""")
open(p,'w',encoding='utf-8').write(s)
print('ok', len(s))
