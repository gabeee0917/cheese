import os as _glos;GLROOT=_glos.environ.get('GL_ROOT') or _glos.path.dirname(_glos.path.dirname(_glos.path.abspath(__file__)))  # repo root, wherever it is cloned
# Chord dictionary (1 Dec 2026, v80): every common chord type in Chord shapes and the chord-name search, grouped menus,
# a playable standard grip for each new type, and "your chord types" for anything else typed (saved in
# guitarlab-chord-types-v1, never removed). Old chord types, their standard shapes and every saved shape are unchanged.
import os
D=os.path.dirname(os.path.abspath(__file__))
p=GLROOT+'/current.html'
s=open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(a[:90],s.count(a));s=s.replace(a,b)
core=open(D+'/core-add.js',encoding='utf-8').read()
finder=open(D+'/finder-add.js',encoding='utf-8').read()
# core (Chord shapes library + the shared chord dictionary)
rep("const storeName='guitarlab-voicings-v1';let library={},storageOK=true;",core+"const storeName='guitarlab-voicings-v1';let library={},storageOK=true;")
rep("function persist(){try{localStorage.setItem(storeName,JSON.stringify(library))",
    "for(const k of Object.keys(library)){const q=String(k).split('|')[1];if(q&&q.startsWith('pc:')&&!CHORDS[q])try{registerType(q,null,null)}catch(e){}}\n"
    "function persist(){try{localStorage.setItem(storeName,JSON.stringify(library))")
rep("function chordName(r,q){return ROOTS[r]+(","function chordName(r,q){if(SYM[q]!==undefined)return ROOTS[r]+SYM[q];return ROOTS[r]+(")
rep("function factoryShape(r,q){if(q==='custom')return customBase(r);",
    "function factoryShape(r,q){if(q==='custom')return customBase(r);if(!BASE[q]&&!EBASE[q]){const a=autoShape(r,q);if(a)return a}")
rep("populateSelect($('quality'),qualityPairs,'m9');","populateSelect($('quality'),qualityPairs,'m9');groupQualitySelect($('quality'));")
rep("window.GuitarLabCore={stopRhythm,",
    "window.GuitarLabCore={SYM,BASIC_Q,qualityGroups,groupQualitySelect,addQuality,mustTones,hasMust,autoShape,pcKey,chordTypesKey:TYPES_KEY,stopRhythm,")
# chord-name search
rep("  function parseChordSymbol(input){",finder+"  function parseChordSymbol(input){")
rep("    const q=ALIASES.get(compactQuality(qualityRaw));",
    "    const q=ALIASES.get(compactQuality(caseFix(qualityRaw)))||resolveQuality(qualityRaw);")
rep("    const quality=Object.hasOwn(QUALITY_TEXT,q)?QUALITY_TEXT[q]:String(q||'');",
    "    const C0=typeof window!=='undefined'&&window.GuitarLabCore;\n"
    "    const quality=Object.hasOwn(QUALITY_TEXT,q)?QUALITY_TEXT[q]:(C0&&C0.SYM&&C0.SYM[q])||String(q||'');")
rep("${say(r)} ${names[q]||q}","${say(r)} ${names[q]||spokenOf(q)}")
rep("  function resolveQuality(raw){",
    "  function spokenOf(q){const C=core();const l=String((C&&C.LABELS&&C.LABELS[q])||QUALITY_TEXT[q]||q).split(' · ')[0];return l.replace(/\\([^)]*\\)/g,' ').replace(/♭/g,' flat ').replace(/♯/g,' sharp ').replace(/°/g,' diminished ').replace(/\\s+/g,' ').trim().toLowerCase()}\n"
    "  function resolveQuality(raw){")
rep("Try maj7, m9, 6add9, sus4, 7♭9, m11, or 13.","Try maj7, m9, add4, 6add9, sus4, 7♭9, m11, or 13.")
# Find chord shapes: a grip must hold the tones that make the chord (an Eadd4 grip has its A). Falls back if too few.
rep("let list=[...found.values()].sort((a,b)=>b.score-a.score),selected=[],bins=new Map();",
    "let list=[...found.values()].sort((a,b)=>b.score-a.score);if(C.hasMust&&(family==='any'||family==='spread')){const kept=list.filter(v=>C.hasMust(r,q,v.info.unique));if(kept.length>=6)list=kept}let selected=[],bins=new Map();")
# the fill shuffler keeps drawing from the chord types it always used
rep("const chords=qPairs.map(([q])=>({q,label:C.LABELS[q],intervals:",
    "const chords=qPairs.filter(([q])=>!C.BASIC_Q||C.BASIC_Q.has(q)).map(([q])=>({q,label:C.LABELS[q],intervals:")
# the rest of the site knows which new types are minor and which are dominant
NEWMIN=",'mmaj7','mmaj9','m6/9','madd4','m7add11','m7#5','m9b5','mb6','m7b9'"
rep("['min','m6','m7','m9','m11','m13','m7b5','dim7','madd9']","['min','m6','m7','m9','m11','m13','m7b5','dim7','madd9'"+NEWMIN+"]",2)
rep("['min','m6','m7','m9','m11','m13','madd9','m7b5','dim7','mmaj7']","['min','m6','m7','m9','m11','m13','madd9','m7b5','dim7','mmaj7'"+NEWMIN.replace(",'mmaj7'","")+"]",2)
rep("DOMQ=new Set(['7','9','11','13','7b9','7#9','7sus4','7#5'])",
    "DOMQ=new Set(['7','9','11','13','7b9','7#9','7sus4','7#5','7b5','7sus2','9sus4','13sus4','7add11','7/6','9#5','9b5','9#11','13#11','13b9','13#9','7#11','7b13','7b9#9','7b5b9','7#5b9','7b5#9','7#5#9','7b9#11','7#9b13','7alt'])",2)
# Economical shapes (20 Dec 2026): chord-type boxes and the most economical movable shape with the root on each string
econ_js=open(D+'/econ.js',encoding='utf-8').read();econ_css=open(D+'/econ.css',encoding='utf-8').read()
rep("</head>","<style data-source=\"chords/econ.css\">"+econ_css+"</style>\n</head>")
rep("</body>","<script data-source=\"chords/econ.js\">"+econ_js+"</script>\n</body>")
# group every full chord-type menu (Chord shapes, Find chord shapes, Fills, What chord next, voice leading)
rep("</body>","<script data-source=\"chords/group.js\">(()=>{const run=()=>{const C=window.GuitarLabCore;if(!C||!C.groupQualitySelect)return;document.querySelectorAll('select').forEach(el=>{try{C.groupQualitySelect(el)}catch(e){}})};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run();setTimeout(run,1500)})();</script>\n</body>")
open(p,'w',encoding='utf-8').write(s)
print('chords ok',len(s))
