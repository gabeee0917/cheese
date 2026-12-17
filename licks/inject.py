import os as _glos;GLROOT=_glos.environ.get('GL_ROOT') or _glos.path.dirname(_glos.path.dirname(_glos.path.abspath(__file__)))  # repo root, wherever it is cloned
# Lick library (18 Dec 2026): Maddie's Lick Library artifact as a page of the site, and its licks as options in the
# Progression generator (Licks over the changes, licks/prog-licks.js). Runs right after grooves/inject.py.
# licks/licks.html is the artifact's own page, copied by licks/sync.py each round (it gains licks every night);
# every change to it is made here. Its saved state moves to localStorage 'guitarlab-licks-v1' (in the full backup).
import json
K = GLROOT + '/licks/'
A = GLROOT + '/apps/'
P = GLROOT + '/current.html'
rd = lambda f: open(f, encoding='utf-8').read()

# ---------- the tool ----------
src = rd(K + 'licks.html')
def trep(a, b, cnt=1):
    global src
    assert src.count(a) == cnt, ('licks.html changed: ' + a[:90], src.count(a))
    src = src.replace(a, b)
trep("try { Object.assign(S, JSON.parse(localStorage.getItem('ll.s') || '{}')); } catch (e) {}\ntry { got = JSON.parse(localStorage.getItem('ll.got') || '{}') || {}; } catch (e) {}",
     "/* Guitar Lab: saved under guitarlab-licks-v1, which the full backup keeps */\nconst GLK = 'guitarlab-licks-v1';\nlet glk = null; try { glk = JSON.parse(localStorage.getItem(GLK) || 'null'); } catch (e) {}\n"
     "try { if (glk && glk.s && typeof glk.s === 'object') Object.assign(S, glk.s); } catch (e) {}\ntry { if (glk && glk.got && typeof glk.got === 'object') got = Object.assign({}, glk.got); } catch (e) {}")
trep("function save() { try { localStorage.setItem('ll.s', JSON.stringify(S)); localStorage.setItem('ll.got', JSON.stringify(got)); } catch (e) {} }",
     "function save() { try { localStorage.setItem(GLK, JSON.stringify({ s: S, got })); } catch (e) {} }")
trep("window.lickLibrary = { LIB, place, span, preview, KEYS };",
     "window.lickLibrary = { LIB, place, span, preview, KEYS };\n"
     "/* Guitar Lab: open a lick in a key (from Licks over the changes), and Stop all */\n"
     "window.__glLick = (id, key) => { if (!byId(id)) return false; if (key && KEYS.some(k => k[0] === key) && key !== S.key) setKey(key); select(id); return true; };\n"
     "window.__glAppStop = () => { if (playing) stop(); };")
trep('<title>Lick Library</title>', '<title>Lick library</title>')
BRIDGE, THEME, LAYOUT = rd(A + 'bridge.js'), rd(A + 'theme.css'), rd(A + 'layout.css')
EXTRA = '''
/* Lick library inside Guitar Lab: the lick and its player on the left, the library on the right (wide screens). */
[data-gl-embed] .top { justify-content: flex-end !important; }
@media (min-width: 900px) {
  [data-gl-embed="licks"] .app { display: grid !important; grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr); grid-template-rows: auto auto auto auto 1fr; column-gap: 24px; align-items: start; }
  [data-gl-embed="licks"] .app > .top { grid-column: 1 / -1; }
  [data-gl-embed="licks"] .app > #lick, [data-gl-embed="licks"] .app > section[aria-label="Transport"], [data-gl-embed="licks"] .app > section[aria-label="Settings"], [data-gl-embed="licks"] .app > .foot { grid-column: 1; }
  [data-gl-embed="licks"] .app > section[aria-label="Library"] { grid-column: 2; grid-row: 2 / span 4; }
}
'''
assert src.count('<head>\n') == 1 and src.count('</head>') == 1
src = src.replace('<head>\n', '<head>\n<script>window.__GL_EMBED="licks";</script>\n<script data-gl="bridge">\n' + BRIDGE + '\n</script>\n')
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

# 1 menu: next to Fills between chords
rep('<button role="tab" data-tab="transLab" aria-selected="false">Fills between chords</button>',
    '<button role="tab" data-tab="transLab" aria-selected="false">Fills between chords</button><button role="tab" data-tab="licks" aria-selected="false">Lick library</button>')
rep("['transLab','Fills & connections','wave'],", "['transLab','Fills & connections','wave'],['licks','Lick library','book'],")

# 2 the page
steps = ['Pick a key at the top; every lick moves there and sits in the lowest spot it fits.',
         'Press Play: the chords strum under the lick, with a count-in. Slow it down with − until it is clean.',
         'Blue degrees are notes of the chord underneath; the others are passing notes. Tap a column to hear one note.',
         'Mark as learned when it is under your fingers. New licks arrive every night.']
page = ('<div id="licks" role="tabpanel" class="tab studioTab glAppPage">\n'
        ' <div class="studioIntro"><div><div class="eyebrow">Learn the language</div><h2>Lick library</h2>'
        '<p>Licks and connecting phrases from foundations to advanced: double stops, hammer-ons, slides, bends, chord changes, bass lines, soul, neo-soul, folk, blues and fingerstyle, each with what it does in plain words and the degrees it uses. Every lick moves to any key, plays over its own chords, and the library grows every night.</p>'
        '<p class="glAppSee">Over your own chords: <button type="button" data-open-tab="progGen">Progression generator</button> → Licks over the changes lists the licks that fit each change. · <button type="button" data-open-tab="transLab">Fills between chords</button></p></div>'
        '<div class="studioCallout"><b>How to use it</b><ol>' + ''.join('<li>' + x + '</li>' for x in steps) + '</ol></div></div>\n'
        ' <div class="glAppHost"><iframe class="glAppFrame" title="Lick library" allow="autoplay; screen-wake-lock; clipboard-write"></iframe>'
        '<div class="glAppWait" role="status">Opening the Lick library…</div></div>\n</div>\n')
rep('<div id="transLab" class="tab studioTab">', page + '<div id="transLab" class="tab studioTab">')

# 3 the tool's source and the generator's lick panel (after the generator's own script, before the host script)
a = '<script data-source="assets/apps.js">'
rep(a, '<script data-source="assets/licks-src.js">(window.GL_APP_SRC=window.GL_APP_SRC||{}).licks=' + js_str(src) + ';</script>\n'
    '<script data-source="licks/prog-licks.js">\n' + rd(K + 'prog-licks.js') + '\n</script>\n' + a)
rep('<style data-source="assets/studio.css">', '<style data-source="licks/licks.css">\n' + rd(K + 'licks.css') + '\n</style>\n<style data-source="assets/studio.css">')

# 4 site search and the helper
rep("const PAGE={vault:'Riff Vault',", "const PAGE={vault:'Riff Vault',licks:'Lick library',")
rep("const PDESC={grooves:", "const PDESC={licks:'Licks and connecting phrases in any key: double stops, hammer-ons, slides, bends, chord changes, bass lines, soul, neo-soul, folk, blues, fingerstyle, with degrees, tab, tempo and backing chords; new licks every night. In the Progression generator, Licks over the changes lists the licks that fit your chords.',grooves:")
rep("const ALIAS={grooves:", "const ALIAS={licks:'lick library licks lick phrases phrase vocabulary double stops hammer pull slides bends connectors chord changes soul gospel neo-soul jazz hendrix blues country folk fingerstyle licks over the changes',grooves:")
rep("const PAGES={overview:'Home',", "const PAGES={overview:'Home',licks:'Lick library',")
rep("const ALIASES={grooves:[", "const ALIASES={licks:['lick library','licks','lick','licks over the changes'],grooves:[")

# 5 help guide
rep("['grooves','Grooves',['", "['licks','Lick library',['Licks from foundations to advanced, filtered by level and style (double stops, hammer and pull, slides, bends, chord changes, bass lines, Hendrix style, soul and gospel, neo-soul and jazz, folk, blues and country, fingerstyle). Search by name or by degrees, such as ♭3 3.',"
    "'Pick a key at the top and the lick moves there. Play strums the chords under it with a count-in; Loop, Count-in, Backing chords, Click and Tab are in the settings. Blue degrees are notes of the chord underneath.',"
    "'In the Progression generator, Licks over the changes lists the licks whose own chords move the way yours do, moved to your key, with ▶ Hear, Use it (▶ Hear progression then plays it over your chords), the tab and Open in Lick library.']],\n  ['grooves','Grooves',['")

open(P, 'w', encoding='utf-8').write(s)
print('licks ok', len(src), len(s))
