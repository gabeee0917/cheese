import os as _glos;GLROOT=_glos.environ.get('GL_ROOT') or _glos.path.dirname(_glos.path.dirname(_glos.path.abspath(__file__)))  # repo root, wherever it is cloned
# Grooves (18 Dec 2026): Rhythm Lab, Slap Grooves and the new Thumb pick section, one page of the site.
# Runs right after apps/inject.py and uses the same frame: the bridge first, the site theme last.
# The tool itself is grooves/grooves.html; its saved grooves live in localStorage 'guitarlab-grooves-v1'.
import json
G = GLROOT + '/grooves/'
A = GLROOT + '/apps/'
P = GLROOT + '/current.html'
rd = lambda f: open(f, encoding='utf-8').read()

# ---------- the tool, in the site's frame ----------
src = rd(G + 'grooves.html')
BRIDGE, THEME, LAYOUT = rd(A + 'bridge.js'), rd(A + 'theme.css'), rd(A + 'layout.css')
EXTRA = '''
/* Grooves inside Guitar Lab: the playhead and the step shading take the site's accent. */
:root[data-gl-embed] { --ph: color-mix(in srgb, var(--accent) 18%, var(--surface)); --shade: color-mix(in srgb, var(--ink) 4%, var(--surface)); }
[data-gl-embed] .top { margin-bottom: 12px !important; }
[data-gl-embed] .views { margin: 0; }
'''
assert src.count('<head>\n') == 1 and src.count('</head>') == 1
src = src.replace('<head>\n', '<head>\n<script>window.__GL_EMBED="grooves";</script>\n<script data-gl="bridge">\n' + BRIDGE + '\n</script>\n')
i = src.rfind('</head>')
src = src[:i] + '<style data-gl="theme">\n' + THEME + '\n' + LAYOUT + '\n' + EXTRA + '\n</style>\n' + src[i:]

# ---------- the site ----------
s = rd(P)
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a))
    s = s.replace(a, b)

def js_str(t):
    return json.dumps(t, ensure_ascii=False).replace('</', '<\\/').replace('<!--', '<\\!--').replace('\u2028', '\\u2028').replace('\u2029', '\\u2029')

# 1 sidebar: the legacy tab button and the Play & train route, with a pick icon
rep('<button role="tab" data-tab="backing" aria-selected="false">Backing tracks</button>',
    '<button role="tab" data-tab="backing" aria-selected="false">Backing tracks</button><button role="tab" data-tab="grooves" aria-selected="false">Grooves</button>')
rep("['rhythm','Rhythm & singing','metro'],", "['grooves','Grooves','pick'],['rhythm','Rhythm & singing','metro'],")
i = s.find("home:'<path")
j = s.find(",headphones:'", i)
assert i > 0 and j > 0
s = s[:j] + ",pick:'<path d=\"M10 17.5C6.6 14.2 4 9.8 4 6.4 4 4 6.8 2.5 10 2.5s6 1.5 6 3.9c0 3.4-2.6 7.8-6 11.1Z\"/><path d=\"M7.5 7.5h5\"/>'" + s[j:]

# 2 the page
jumps = [('Thumb pick', {'view': 'tp'}), ('All grooves', {'view': 'all'}), ('Dmaj9 slap grooves', {'view': 'sg'})]
jb = ''.join('<button type="button" data-app-go=\'' + json.dumps(o) + '\'>' + t + '</button>' for t, o in jumps)
steps = ['Thumb pick: pick a groove, press Play and loop it slowly until the slap sits in the pocket, then speed it up.',
         'Idea machine: choose a feel and what the fingers do, then New idea. Keep it saves the idea to My grooves.',
         'Tap any step to hear it. Copy &amp; edit makes a groove yours; New groove starts from an empty grid.',
         'All grooves has the strums, fingerpicking and percussive grooves; Dmaj9 slap grooves are written out as tab.']
page = ('<div id="grooves" role="tabpanel" class="tab studioTab glAppPage">\n'
        ' <div class="studioIntro"><div><div class="eyebrow">Feel the groove</div><h2>Grooves</h2>'
        '<p>Strummed, fingerpicked, percussive and slap grooves on a step grid you can hear and change, plus a Thumb pick section: slap the low E, play the bass on the A and D strings, and let the fingers add the top. The Idea machine writes a new thumb-pick groove whenever you want one and says why it works.</p>'
        '<div class="glAppJump" role="group" aria-label="Go to">' + jb + '</div>'
        '<p class="glAppSee">Goes well with: <button type="button" data-open-tab="rhythm">Rhythm &amp; singing</button> · <button type="button" data-open-tab="backing">Backing tracks</button></p></div>'
        '<div class="studioCallout"><b>How to use it</b><ol>' + ''.join('<li>' + x + '</li>' for x in steps) + '</ol></div></div>\n'
        ' <div class="glAppHost"><iframe class="glAppFrame" title="Grooves" allow="autoplay; screen-wake-lock; clipboard-write"></iframe>'
        '<div class="glAppWait" role="status">Opening Grooves…</div></div>\n</div>\n')
rep('<div id="transLab" class="tab studioTab">', page + '<div id="transLab" class="tab studioTab">')

# 3 the tool's source, next to the others (before the host script runs)
a = '<script data-source="assets/apps.js">'
rep(a, '<script data-source="assets/grooves-src.js">(window.GL_APP_SRC=window.GL_APP_SRC||{}).grooves=' + js_str(src) + ';</script>\n' + a)

# 4 site search and the helper
rep("const PAGE={vault:'Riff Vault',", "const PAGE={vault:'Riff Vault',grooves:'Grooves',")
rep("const PDESC={fretRecall:", "const PDESC={grooves:'Strumming, fingerpicking, percussive and slap grooves on a step grid, the Dmaj9 slap grooves as tab, and a Thumb pick section: slap the low E, bass on the A and D strings, syncopated feels, dynamics drills and an Idea machine that writes new grooves.',fretRecall:")
rep("const ALIAS={fretRecall:", "const ALIAS={grooves:'grooves groove rhythm lab slap grooves thumb pick thumbpick slap low e percussive strumming patterns fingerpicking patterns step grid syncopation syncopated funk neo soul bassy idea machine dmaj9 ghost notes',fretRecall:")
rep("const PAGES={overview:'Home',", "const PAGES={overview:'Home',grooves:'Grooves',")
rep("const ALIASES={fretRecall:[", "const ALIASES={grooves:['grooves','groove','thumb pick','slap groove','rhythm lab','strumming pattern'],fretRecall:[")

# 5 help guide
rep("['earStudio','Ear studio',['Train asks",
    "['grooves','Grooves',['Thumb pick: grooves for a thumb pick, in groups (Foundations, Syncopation, Bass lines, Ghosts & dynamics, Genre feels, Fingers on top, Timing drills). X is the slap on the low E, B, A and H are the bass (the root on the A string, the 5th or the next note up on the D string), a small g is a ghost you barely touch.',"
    "'The Idea machine writes a new thumb-pick groove from a feel (funky, lazy, driving, half-time, sparse) and what the fingers do (thumb only, brushes, plucks), says where the slaps and the bass land and why, and Keep it saves it to My grooves.',"
    "'All grooves: every strum, fingerpicking and percussive groove from Rhythm Lab. Dmaj9 slap grooves: the slap grooves written out as tab, with their own tempo.',"
    "'Tap a step to hear it; Copy & edit or New groove makes one of your own, saved in this browser and in Export full backup.']],\n  ['earStudio','Ear studio',['Train asks")

# 6 the Rhythm & singing page points to Grooves
a = 'so your hands and voice learn to work independently.</p>'
rep(a, a + '<p class="glAppSee">For strumming, fingerpicking, slap and thumb-pick grooves on a step grid, open <button type="button" data-open-tab="grooves">Grooves</button>.</p>')

open(P, 'w', encoding='utf-8').write(s)
print('grooves ok', len(src), len(s))
