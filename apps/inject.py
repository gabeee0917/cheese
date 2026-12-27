import os as _glos;GLROOT=_glos.environ.get('GL_ROOT') or _glos.path.dirname(_glos.path.dirname(_glos.path.abspath(__file__)))  # repo root, wherever it is cloned
# Ear studio, Key Chain and Theory Quizzer (Maddie's three artifacts) as pages of the site.
# Runs last, after font/inject.py, so the tools' own sources are never rewritten by the font pass.
# The original sources are kept untouched in apps/src/*.orig.html; every change to them is made here.
import json, re
A = GLROOT+'/apps/'
P = GLROOT+'/current.html'
rd = lambda f: open(A + f, encoding='utf-8').read()

def patcher(src):
    box = {'s': src}
    def rep(a, b, cnt=1):
        n = box['s'].count(a)
        assert n == cnt, (a[:90], n)
        box['s'] = box['s'].replace(a, b)
    return box, rep

BRIDGE, THEME, LAYOUT = rd('bridge.js'), rd('theme.css'), rd('layout.css')

def wrap(name, src, extra_css='', theme_at_end=False):
    """Bridge first in <head>, the site theme last."""
    box, rep = patcher(src)
    head = '<head>\n' if '<head>\n' in box['s'] else '<head>'
    rep(head, head + ('' if head.endswith('\n') else '\n') + '<script>window.__GL_EMBED=' + json.dumps(name) + ';</script>\n<script data-gl="bridge">\n' + BRIDGE + '\n</script>\n')
    i = box['s'].rfind('</body>' if theme_at_end else '</head>')
    assert i > 0
    box['s'] = box['s'][:i] + '<style data-gl="theme">\n' + THEME + '\n' + LAYOUT + '\n' + extra_css + '\n</style>\n' + box['s'][i:]
    return box['s']

# ---------- Ear studio ----------
box, rep = patcher(rd('src/ear.orig.html'))
rep('<title>Ear · Listen, sing, understand</title>', '<title>Ear studio</title>')
# Train: question on the left, answering on the right (wide screens)
rep('      <div class="keybar" id="keybar">', '      <div class="gl-cols"><div class="gl-col gl-a">\n      <div class="keybar" id="keybar">')
rep('        <div class="q-voicing" id="qVoicing" hidden></div>\n      </div>\n\n      <div id="inputArea">',
    '        <div class="q-voicing" id="qVoicing" hidden></div>\n      </div>\n      </div><div class="gl-col gl-b">\n      <div id="inputArea">')
rep('      <p class="loading" id="loading" hidden></p>\n    </section>', '      <p class="loading" id="loading" hidden></p>\n      </div></div>\n    </section>')
# Sing: the Sing test and the new Melody checker
rep('    <section id="view-sing" role="tabpanel" aria-labelledby="tab-sing" hidden>\n      <div class="keybar st-rootbar" id="stRootBar">',
    '    <section id="view-sing" role="tabpanel" aria-labelledby="tab-sing" hidden>\n'
    '      <div class="seg wide sing-modes" id="singModes" role="group" aria-label="What to sing">\n'
    '        <button type="button" data-smode="root" aria-pressed="true">Sing test · from the root</button>\n'
    '        <button type="button" data-smode="melody" aria-pressed="false">Melody checker · no root</button>\n'
    '      </div>\n'
    '      <div id="stPane"><div class="gl-cols"><div class="gl-col gl-a">\n      <div class="keybar st-rootbar" id="stRootBar">')
rep('      <div class="st-actions" id="stActions">', '      </div><div class="gl-col gl-b">\n      <div class="st-actions" id="stActions">')
rep('        <div id="stOptsBody"></div>\n      </details>\n    </section>',
    '        <div id="stOptsBody"></div>\n      </details>\n      </div></div></div>\n' + rd('ear-melody.html') + '    </section>')
# Pitch and Warm-up runs
rep('      <div id="pitchRun" hidden>\n', '      <div id="pitchRun" hidden><div class="gl-cols"><div class="gl-col gl-a">\n')
rep('        <div class="pad" id="pitchPad"></div>', '        </div><div class="gl-col gl-b">\n        <div class="pad" id="pitchPad"></div>')
rep('        <div class="feedback" id="pitchFeedback" aria-live="polite" hidden></div>\n      </div>',
    '        <div class="feedback" id="pitchFeedback" aria-live="polite" hidden></div>\n      </div></div></div>')
rep('      <div id="warmRun" hidden>\n', '      <div id="warmRun" hidden><div class="gl-cols"><div class="gl-col gl-a">\n')
rep('        <div class="pad" id="warmPad"></div>', '        </div><div class="gl-col gl-b">\n        <div class="pad" id="warmPad"></div>')
rep('        <div class="feedback" id="warmFeedback" aria-live="polite" hidden></div>\n      </div>',
    '        <div class="feedback" id="warmFeedback" aria-live="polite" hidden></div>\n      </div></div></div>')
# Melody checker code, inside the app, before the views
rep('  /* ---------- Views ---------- */\n  function showView(v) {', rd('ear-melody.js') + '\n  /* ---------- Views ---------- */\n  function showView(v) {')
rep("    if (v === 'sing') { if (growth.pane === 'degree') stShow(); else renderInterval(); }", "    if (v === 'sing') { if (growth.pane === 'degree') singViewShow(); else renderInterval(); }")
rep("if(pane==='interval'){if(!intervalState.q)intervalNext();else renderInterval();}else if(!quiet&&S.view==='sing')stShow();", "if(pane==='interval'){if(!intervalState.q)intervalNext();else renderInterval();}else if(!quiet&&S.view==='sing')singViewShow();")
# the Assistant switch floats at the bottom of the screen in the stand-alone app; inside the site the tool is as tall as its content,
# so it sits with the tabs at the top instead
rep("    document.body.append(toggle);\n    const settings=group('Assistant');", "    (window.__GL_EMBED&&document.querySelector('.top')||document.body).append(toggle);\n    const settings=group('Assistant');")
rep("    else if (S.view === 'sing' && growth.pane === 'degree' && S.st && S.st.o.drone) want = [S.st.rootMidi, S.st.rootMidi + 12];",
    "    else if (S.view === 'sing' && growth.pane === 'degree' && S.st && S.st.o.drone && singMode() !== 'melody') want = [S.st.rootMidi, S.st.rootMidi + 12];")
rep('    buildSingTest();\n    buildSounds();', '    buildSingTest();\n    buildMelodyCheck();\n    buildSounds();')
# Inside Guitar Lab there is nothing to install: the site is the app.
rep('  function appSettings(v) {\n', '  function appSettings(v) {\n    if (window.__GL_EMBED) return;\n')
rep("display_name: 'Gooby Goober voice'", "display_name: 'Guitar Lab voice'", 2)
box['s'] = box['s'].replace('Ear from your GitHub Pages site', 'Guitar Lab from your GitHub Pages site')
rep('Kept in this browser and sent only to Google — if Gooby Goober is on the same site, it already has it.', 'Kept in this browser and sent only to Google. Theory Quizzer uses the same key.')
box['s'] = box['s'].replace("x.font = '600 11px -apple-system, system-ui, sans-serif';", "x.font = '600 11px GLHelvetica, Helvetica, Arial, sans-serif';")
# Soundboard Echo (13 Dec 2026, Maddie): a phrase can start on any note of the key, not only near the 1, and mixes steps with
# skips and the odd 4th or 5th, so any combination of degrees comes up. ⌫ takes back the last note and Clear wipes the answer
# (after a phrase is marked, Clear lets you try the same one again; only the first try counts in the score).
rep("""    let i = 0;
    all.forEach((n, j) => {
      const strong = n.d === 0 || n.d === 2 || n.d === 4;
      const bestStrong = all[i].d === 0 || all[i].d === 2 || all[i].d === 4;
      if (strong && (!bestStrong || Math.abs(n.midi - mid) < Math.abs(all[i].midi - mid))) i = j;
    });
    const out = [all[i]];
    while (out.length < P.echoLen) {
      const step = Math.random() < 0.7 ? (Math.random() < 0.5 ? 1 : -1) : (Math.random() < 0.5 ? 2 : -2);
      let j = i + step;
      if (j < 0 || j >= all.length) j = i - step;
      i = Math.max(0, Math.min(all.length - 1, j));
      out.push(all[i]);
    }""", """    // any note of the key near the middle of the board can start the phrase (never the same start twice running)
    const last = P.echo && P.echo.phrase && P.echo.phrase[0] ? P.echo.phrase[0].midi : null;
    let near = all.map((n, j) => j).filter(j => Math.abs(all[j].midi - mid) <= 9);
    if (near.length > 1) near = near.filter(j => all[j].midi !== last);
    let i = near.length ? near[Math.floor(Math.random() * near.length)] : Math.floor(all.length / 2);
    const first = all[i].midi;
    const out = [all[i]];
    while (out.length < P.echoLen) {
      // mostly steps and 3rds, sometimes a 4th or 5th; a jump is followed by a step back the other way, as singers do
      const r = Math.random(), prevJump = out.length > 1 ? out[out.length - 1].midi - out[out.length - 2].midi : 0;
      let size = r < 0.5 ? 1 : r < 0.8 ? 2 : r < 0.92 ? 3 : 4;
      let dir = Math.random() < 0.5 ? 1 : -1;
      if (Math.abs(prevJump) >= 5) { size = 1; dir = prevJump > 0 ? -1 : 1; }
      let j = i + dir * size;
      // stay on the board and within about an octave of the first note
      if (j < 0 || j >= all.length || Math.abs(all[j].midi - first) > 12) j = i - dir * size;
      if (j < 0 || j >= all.length || Math.abs(all[j].midi - first) > 12) j = i - dir;
      // never the same pad twice in a row
      if (j < 0 || j >= all.length || j === i) j = i > 0 ? i - 1 : i + 1;
      i = Math.max(0, Math.min(all.length - 1, j));
      out.push(all[i]);
    }""")
rep("""      e.score.n++;
      if (e.marks.every(m => m === 'ok')) e.score.c++;
      e.state = 'done';""", """      if (!e.counted) { e.counted = true; e.score.n++; if (e.marks.every(m => m === 'ok')) e.score.c++; }
      e.state = 'done';""")
rep("""  function renderEcho() {
    const P = S.snd, box = $('#padEchoBox'), e = P.echo;""", """  function echoClear(all) {
    const e = S.snd.echo;
    if (!e || !e.got.length) return;
    if (all || e.state === 'done') e.got = []; else e.got.pop();
    e.marks = null;
    e.state = 'listen';
    renderEcho();
  }
  function renderEcho() {
    const P = S.snd, box = $('#padEchoBox'), e = P.echo;""")
rep("""        : `Copy the ${e.phrase.length} notes on the pads.`));""", """        : `Copy the ${e.phrase.length} notes on the pads. It can start on any note of the key.`));""")
rep("""    btns.append(button('btn text', 'Show me', () => playEcho(true)));
    btns.append(button('btn primary echo-next', e.state === 'done' ? 'Next' : 'Skip', newEcho));""", """    btns.append(button('btn text', 'Show me', () => playEcho(true)));
    if (e.state !== 'done') {
      const back = button('btn text echo-back', '⌫', () => echoClear(false));
      back.setAttribute('aria-label', 'Take back the last note');
      back.title = 'Take back the last note';
      back.disabled = !e.got.length;
      btns.append(back);
    }
    const clr = button('btn text echo-clear', 'Clear', () => echoClear(true));
    clr.title = e.state === 'done' ? 'Clear your answer and try the same phrase again' : 'Clear your answer';
    clr.disabled = !e.got.length;
    btns.append(clr);
    btns.append(button('btn primary echo-next', e.state === 'done' ? 'Next' : 'Skip', newEcho));""")
# The 1 anywhere on the neck (15 Dec 2026, Maddie): Settings, On the guitar: First frets (as before) · Up to fret 12 · Whole neck.
# Each run puts the key's 1 on a random string and fret, shows that spot under the key, and sounds the run in its octave
# when that octave is between A2 and D#4 (the recorded guitar stops at D5 and the notes above the 1 need room), else the nearest octave that is.
rep("singTol: 50, singHear: false, guitarAnswer: false,", "singTol: 50, singHear: false, guitarAnswer: false, rootNeck: 'low',")
rep("if ([25, 50].includes(+d.singTol)) s.singTol = +d.singTol;", "if ([25, 50].includes(+d.singTol)) s.singTol = +d.singTol;\n    if (['low', '12', 'all'].includes(d.rootNeck)) s.rootNeck = d.rootNeck;")
rep("const noteMidi = (key, deg) => near(T.pc(key.tonic), NOTE_CENTRE) + T.MODES[key.mode].steps[deg];",
    "const noteMidi = (key, deg) => near(T.pc(key.tonic), NOTE_CENTRE) + (key.oct || 0) + T.MODES[key.mode].steps[deg];")
rep("Math.abs(m - NOTE_CENTRE) <= MIX_BAND", "Math.abs(m - NOTE_CENTRE - (key.oct || 0)) <= MIX_BAND")
rep("const key = pre ? pre.run.key : T.makeKey(mode, +slot);", "const key = pre ? pre.run.key : glRunKey(T.makeKey(mode, +slot));")
rep("key = T.makeKey(m, +sl);", "key = glRunKey(T.makeKey(m, +sl));")
rep("  function startRun(pre) {", """  /* Guitar Lab (15 Dec 2026): where the run's 1 sits on the neck. First frets = as before (the lowest place it can be played).
     Up to fret 12 / Whole neck (to fret 19): any string and fret that plays it, a different string from the run before;
     the run sounds in that octave when it is between A2 and D#4, else in the nearest octave that is, so every note above the 1 is a recording. */
  let glLastSpot = null;
  function glRunKey(key) {
    const where = S.settings.rootNeck;
    if (!key || (where !== '12' && where !== 'all')) return key;
    const pc = T.pc(key.tonic), top = where === 'all' ? 19 : 12, spots = [];
    V.OPEN.forEach((open, s) => { for (let f = 0; f <= top; f++) if ((open + f) % 12 === pc) spots.push({ s, f, m: open + f }); });
    if (!spots.length) return key;
    const fresh = spots.filter(p => !glLastSpot || p.s !== glLastSpot.s), pool = fresh.length ? fresh : spots;
    const spot = pool[Math.floor(Math.random() * pool.length)];
    glLastSpot = spot;
    const base = D.noteMidi(key, 0);
    let play = spot.m;
    while (play > 63) play -= 12;
    while (play < 45) play += 12;
    key.spot = spot;
    key.oct = play - base;
    return key;
  }
  function startRun(pre) {""")
rep("renderGuitarRoot($('#keybar'),'train',n,T.name(key.tonic),'Note');", "renderGuitarRoot($('#keybar'),'train',n,T.name(key.tonic),'Note',key.spot);")
rep("function renderGuitarRoot(anchor,id,midi,name,reference) {", "function renderGuitarRoot(anchor,id,midi,name,reference,prefer) {")
rep("const signature=name+':'+midi+':'+reference;", "const signature=name+':'+midi+':'+reference+(prefer?':'+prefer.s+'/'+prefer.f:'');")
rep("box.hidden=false;box.dataset.signature=signature;", """box.hidden=false;box.dataset.signature=signature;
    if(prefer){
      /* the run's own spot on the neck (Settings, Register: Where the 1 sits on the guitar) */
      box.dataset.rootMidi=String(midi);box.dataset.guitarMidi=String(prefer.m);box.dataset.string=String(6-prefer.s);box.dataset.fret=String(prefer.f);
      box.replaceChildren();
      const head=el('p','guitar-root-head');
      head.append(el('strong','','Root '+rootPitchLabel(name,prefer.m)),el('span','','Standard tuning'));
      box.append(head,el('p','guitar-root-spot',guitarRootSpot(prefer)));
      const also=(guitarRootPlacement(prefer.m)||{spots:[]}).spots.filter(p=>p.s!==prefer.s&&p.f<=19).slice(0,2);
      if(also.length)box.append(el('p','guitar-root-also','Also: '+also.map(guitarRootSpot).join(' · ')));
      if(prefer.m===midi)box.append(el('p','guitar-root-match','Same sounding octave as '+reference+'.'));
      else{const k=Math.round((prefer.m-midi)/12),n=Math.abs(k);box.append(el('p','guitar-root-octave',reference+' sounds it '+(n===1?'an octave':'two octaves')+' '+(k>0?'lower':'higher')+', at '+rootPitchLabel(name,midi)+', so every note in the run is one of the trainer’s guitar recordings.'));}
      return;
    }""")
rep("    v.append(g0);\n    const g = group('Chord voicings');", """    g0.append(el('p', 'subhead', 'Where the 1 sits on the guitar'));
    g0.append(segmented('rootNeck', [['low', 'First frets'], ['12', 'Up to fret 12'], ['all', 'Whole neck']]));
    g0.append(el('p', 'group-note',
      'Each run shows where its 1 is on the neck, under the key. First frets: the lowest place it can be played, '
      + 'as before. Up to fret 12 and Whole neck (to fret 19): any string and fret, a different string each run, and '
      + 'the run sounds in that octave when the recordings reach it (else an octave or two away, and the key says so). '
      + 'Starts with the next run.'));
    v.append(g0);
    const g = group('Chord voicings');""")
# Clear notes (19 Dec 2026, Maddie: "remove all the muddy notes ... it just doesn't sound accurate at all"). Measured on
# every take, through the Clear sound chain: the 150-500 Hz band sat 17-28 dB above the 1.5-6 kHz band on E3-B3, D#2-F#2
# and A#2, against 9-13 dB on C3-D#3 and 0-10 dB from D4 up, so exactly the notes a run lives on (the key's 1 sits near
# G3) were the muddy ones. With Clear sound on, each of those takes gets its own correction (a dip at 260 Hz and a shelf
# above 1.8 kHz, sized to bring it in line with its clear neighbours, with its loudness put back), and four takes that no
# correction could save (D#2 and F#2 too dark, A2 beating and 5 cents flat, G#3 the darkest of all) are played from the
# next take, a semitone away. Clear sound off still plays every recording untouched.
rep("'Less boom from the acoustic, and each chord stops when the next one starts. Off plays the raw recordings'",
    "'Less boom from the acoustic, the muddy notes cleaned up (each dark take evened out with its neighbours, the four worst played from the next take), and each chord stops when the next one starts. Off plays the raw recordings'")
rep("  const TRIM = typeof GUITAR_CLEAR === 'object' ? GUITAR_CLEAR : {};", """  const TRIM = typeof GUITAR_CLEAR === 'object' ? GUITAR_CLEAR : {};
  /* Clear notes: per take, [dip at 260 Hz, shelf above 1.8 kHz] in dB, the level that keeps it as loud as before, and
     the takes played from a neighbour a semitone away. Only with Clear sound on. */
  const NOTE_EQ = {"38":[-5.5,0.5],"39":[-6.0,10.0],"40":[-5.0,6.0],"41":[-5.5,9.0],"42":[-6.0,10.0],"43":[-5.5,4.0],"44":[-5.5,0.5],"45":[-0.5,1.0],"46":[-6.0,3.5],"47":[-6.0,0.0],"49":[0.0,0.5],"51":[-2.5,0.5],"52":[-6.0,10.0],"53":[-5.5,10.0],"54":[-4.5,10.0],"55":[-5.5,6.5],"56":[-6.0,10.0],"57":[-5.5,0.5],"58":[-5.5,1.0],"59":[-5.0,3.0],"60":[-2.0,0.0],"68":[0.0,1.0]};
  const NOTE_TRIM = {"38":2.341,"39":2.322,"40":2.105,"41":2.094,"42":2.132,"43":2.183,"44":1.944,"45":1.504,"46":2.313,"47":2.16,"49":1.321,"51":1.591,"52":1.907,"53":1.742,"54":1.736,"55":2.374,"56":2.854,"57":2.564,"58":2.345,"59":2.224,"60":1.446,"68":1.114};
  const NOTE_SUB = { 39: 40, 42: 43, 45: 44, 56: 55 };
  function noteEq(a, k) {
    const q = NOTE_EQ[k];
    if (!q) return null;
    const dip = a.createBiquadFilter();
    dip.type = 'peaking'; dip.frequency.value = 260; dip.Q.value = 0.7; dip.gain.value = q[0];
    const lift = a.createBiquadFilter();
    lift.type = 'highshelf'; lift.frequency.value = 1800; lift.gain.value = q[1];
    dip.connect(lift);
    return { in: dip, out: lift };
  }""")
rep("""    const m = Math.max(LOW, Math.min(HIGH, Math.round(midi)));
    const buf = samples.get(m);
    const src = a.createBufferSource();
    let off = cents, st = null;
    if (buf) {
      st = setTake(src, buf, m, sus, FIX[m] || 0);
      off = (FIX[m] || 0) + cents;""", """    const m = Math.max(LOW, Math.min(HIGH, Math.round(midi)));
    const tk = chain && chain.clear && NOTE_SUB[m] && samples.get(NOTE_SUB[m]) ? NOTE_SUB[m] : m;
    const buf = samples.get(tk);
    const src = a.createBufferSource();
    let off = cents, st = null;
    if (buf) {
      st = setTake(src, buf, tk, sus, FIX[tk] || 0);
      off = (m - tk) * 100 + (FIX[tk] || 0) + cents;""")
rep("""    const trim = buf && chain.clear ? (TRIM[m] || 1) : 1;
    g.gain.value = gain * (buf ? trim : 0.74) * (0.94 + Math.random() * 0.12);
    const lp = susFilter(a, st);
    (lp ? src.connect(lp).connect(g) : src.connect(g)).connect(buf ? chain.acoustic : chain.model);""", """    const trim = buf && chain.clear ? (NOTE_TRIM[tk] || TRIM[tk] || 1) : 1;
    g.gain.value = gain * (buf ? trim : 0.74) * (0.94 + Math.random() * 0.12);
    const lp = susFilter(a, st);
    const eq = buf && chain.clear ? noteEq(a, tk) : null;
    let head = lp ? src.connect(lp) : src;
    if (eq) { head.connect(eq.in); head = eq.out; }
    head.connect(g).connect(buf ? chain.acoustic : chain.model);""")
rep("    const rec = { src, g, tag: tag || 'note', inst: 'guitar', midi: m, take: m, from: m, off, holdKey: hold && st ? hold : null };",
    "    const rec = { src, g, tag: tag || 'note', inst: 'guitar', midi: m, take: tk, from: m, off, holdKey: hold && st ? hold : null };")
# Random melody on the Soundboard (21 Dec 2026, Maddie): a melody of 2 to 8 notes, played without saying what it is; work it out
# by ear, then Reveal. Leans toward the moves between degrees heard least (counted with the Soundboard settings, ear.sounds.v1).
rep('<button type="button" class="tool-toggle" id="padEcho" aria-pressed="false">Echo</button>',
    '<button type="button" class="tool-toggle" id="padEcho" aria-pressed="false">Echo</button>\n          <button type="button" class="tool-toggle" id="padRand" aria-pressed="false">Random</button>')
rep('<div class="pad-echo" id="padEchoBox" hidden></div>',
    '<div class="pad-echo" id="padEchoBox" hidden></div>\n        <div class="pad-echo pad-rand" id="padRandBox" hidden></div>')
rep("binst: 'guitar', drone: false, chords: false, echoLen: 4,",
    "binst: 'guitar', drone: false, chords: false, echoLen: 4,\n      // Random melody: notes each, start on the 1, and how often each move between degrees has been heard.\n      rLen: 4, rFrom1: false, rCov: {},")
rep("if ([3, 4, 5, 6].includes(v.echoLen)) d.echoLen = v.echoLen;",
    """if ([3, 4, 5, 6].includes(v.echoLen)) d.echoLen = v.echoLen;
        if ([2, 3, 4, 5, 6, 7, 8].includes(v.rLen)) d.rLen = v.rLen;
        if (typeof v.rFrom1 === 'boolean') d.rFrom1 = v.rFrom1;
        if (v.rCov && typeof v.rCov === 'object') Object.keys(v.rCov).slice(0, 600).forEach(k => {
          const n = v.rCov[k];
          if (typeof k === 'string' && k.length <= 8 && Number.isInteger(n) && n > 0) d.rCov[k] = Math.min(n, 1e6);
        });""")
rep("return Object.assign(d, { lit: null, litTimer: 0, last: null, tune: [], playing: null, echo: null, sing: null });",
    "return Object.assign(d, { lit: null, litTimer: 0, last: null, tune: [], playing: null, echo: null, sing: null, rand: null });")
rep("sustain, susSecs } = S.snd;", "sustain, susSecs, rLen, rFrom1, rCov } = S.snd;")
rep("sustain, susSecs }));", "sustain, susSecs, rLen, rFrom1, rCov }));")
rep("  /* ---------- Sing over the drone ----------", rd('ear-random.js') + "  /* ---------- Sing over the drone ----------")
rep("$('#padEcho').addEventListener('click', () => { if (P.echo) { P.echo = null; renderEcho(); } else newEcho(); });",
    """$('#padEcho').addEventListener('click', () => { if (P.echo) { P.echo = null; renderEcho(); } else { if (P.rand) { P.rand = null; renderRand(); } newEcho(); } });
    $('#padRand').addEventListener('click', () => { if (P.rand) { P.rand = null; renderRand(); } else { if (P.echo) { P.echo = null; renderEcho(); } newRand(); } });""")
rep("    if (P.echo && P.echo.key !== P.pmode + P.ppc + P.binst) P.echo = null;\n    renderEcho();",
    "    if (P.echo && P.echo.key !== P.pmode + P.ppc + P.binst) P.echo = null;\n    renderEcho();\n    if (P.rand && P.rand.key !== P.pmode + P.ppc + P.binst + (P.chrom ? 'c' : '')) P.rand = null;\n    renderRand();")
rep("        echo: S.snd.echo ? { state: S.snd.echo.state,",
    "        rand: S.snd.rand ? { notes: S.snd.rand.notes.map(n => ({ midi: n.midi, label: n.label })), shown: S.snd.rand.shown } : null,\n        rLen: S.snd.rLen, rFrom1: S.snd.rFrom1, rCov: Object.assign({}, S.snd.rCov || {}), chrom: S.snd.chrom,\n        echo: S.snd.echo ? { state: S.snd.echo.state,")
# Practise one key in both major and minor (23 Dec 2026, Maddie): 'both:<major slot>' practises that major key and the minor key on the
# same 1 (C major and C minor). The minor slot with the same tonic is the major slot + 9. Old saved choices (all, major:N, minor:N) read as before.
rep("""  function allKeyIds() {
    if (growth.studyKey !== 'all') return [growth.studyKey];""",
    """  /* One key in both major and minor: 'both:<major slot>' is that major key and the minor key on the same 1. */
  const parallelMinorSlot = s => (s + 9) % 12;
  function studyKeyIds(k) {
    const [m, sl] = String(k).split(':');
    return m === 'both' ? ['major:' + sl, 'minor:' + parallelMinorSlot(+sl)] : [k];
  }
  function studyKeyLabel(k, full) {
    const [m, sl] = String(k).split(':');
    if (m === 'both') return T.slotLabel('major', +sl) + ' major + ' + T.slotLabel('minor', parallelMinorSlot(+sl)) + ' minor';
    return T.slotLabel(m, +sl) + (full ? ' ' + m : '');
  }
  function allKeyIds() {
    if (growth.studyKey !== 'all') return studyKeyIds(growth.studyKey);""")
rep("if (x.studyKey === 'all' || /^(major|minor):([0-9]|1[01])$/.test(x.studyKey)) out.studyKey=x.studyKey;",
    "if (x.studyKey === 'all' || /^(major|minor|both):([0-9]|1[01])$/.test(x.studyKey)) out.studyKey=x.studyKey;")
rep("summary.textContent='Practice · '+name+(growth.studyKey==='all'?'': ' · '+T.slotLabel(...[growth.studyKey.split(':')[0],+growth.studyKey.split(':')[1]]));",
    "summary.textContent='Practice · '+name+(growth.studyKey==='all'?'': ' · '+studyKeyLabel(growth.studyKey));")
rep("const keys=[['all','All selected keys']];for(const m of ['major','minor'])for(let i=0;i<12;i++)keys.push([m+':'+i,T.slotLabel(m,i)+' '+m]);",
    "const keys=[['all','All selected keys']];for(const m of ['major','minor'])for(let i=0;i<12;i++)keys.push([m+':'+i,T.slotLabel(m,i)+' '+m]);for(let i=0;i<12;i++)keys.push(['both:'+i,studyKeyLabel('both:'+i)]);")
# Soundboard volumes (28 Dec 2026, Maddie: "one volume slider for the echo, one for the drone, one for the notes, so they're all
# separated ... sometimes the drone's too loud, sometimes the notes are too quiet"). Three sliders under the Soundboard's tools:
# Notes (the pads and chords you tap, and Your melody played back), Echo (the phrase Echo plays for you to copy, and Random's and
# Sing's, which work the same way) and Drone. 100% is the old sound; Notes and Echo go to 150%, the drone (quiet to start with) to
# 200%. Saved with the other Soundboard settings in ear.sounds.v1; an old save without them reads as 100%.
rep("  function droneStart(notes, level) {", "  function droneStart(notes, level, vol) {")
rep("    out.gain.linearRampToValueAtTime(DRONE_LEVEL[level] || DRONE_LEVEL.soft, now + 1.1);",
    "    out.gain.linearRampToValueAtTime((DRONE_LEVEL[level] || DRONE_LEVEL.soft) * (vol == null ? 1 : vol), now + 1.1);")
rep("    droneRec = { notes: notes.slice(), level, out, oscs };", "    droneRec = { notes: notes.slice(), level, vol: vol == null ? 1 : vol, out, oscs };")
rep("""  function drone(notes, level) {
    if (!notes || !notes.length) { droneStop(); return; }
    const want = notes.slice().sort((x, y) => x - y);
    if (droneRec && droneRec.level === level && droneRec.notes.join() === want.join()) return;""",
    """  function drone(notes, level, vol) {
    if (!notes || !notes.length) { droneStop(); return; }
    const want = notes.slice().sort((x, y) => x - y), v = vol == null ? 1 : vol;
    if (droneRec && droneRec.level === level && droneRec.notes.join() === want.join()) {
      // Same drone, new volume: glide to it rather than restarting the swell.
      if (Math.abs(droneRec.vol - v) > 0.001 && ac) {
        try {
          const g = droneRec.out.gain, now = ac.currentTime;
          g.cancelScheduledValues(now); g.setValueAtTime(g.value, now);
          g.linearRampToValueAtTime((DRONE_LEVEL[level] || DRONE_LEVEL.soft) * v, now + 0.12);
          droneRec.vol = v;
        } catch (e) { /* gone already */ }
      }
      return;
    }""")
rep("droneStart(want, level); return; }", "droneStart(want, level, v); return; }", 2)
rep("    Sound.drone(want, S.settings.droneLevel);",
    "    Sound.drone(want, S.settings.droneLevel, S.view === 'sounds' && P && P.pane === 'pad' && P.drone && P.vDrone != null ? P.vDrone : 1);")
rep("        if (style) gain *= styleGain(style, i, notes.length);",
    "        if (style) gain *= styleGain(style, i, notes.length);\n        if (o.vol != null) gain *= Math.max(0, Math.min(2, o.vol));")
rep("playSpec({ parts: [[midi]], exact: true, inst: P.binst }, { lead: 0.008, tag: 'note', sustain: true,",
    "playSpec({ parts: [[midi]], exact: true, inst: P.binst }, { vol: P.vNote, lead: 0.008, tag: 'note', sustain: true,")
rep("    playSpec(tuneSpec(times), { lead });", "    playSpec(tuneSpec(times), { lead, vol: S.snd.vNote });")
rep("playSpec({ parts: [e.notes], inst: chordInst(P.binst) }, { lead: 0.008, tag: 'chord', sustain: 'all',",
    "playSpec({ parts: [e.notes], inst: chordInst(P.binst) }, { vol: P.vNote, lead: 0.008, tag: 'chord', sustain: 'all',")
rep("playSpec({ parts: e.phrase.map(n => [n.midi]), gap, mono: true, inst: P.binst }, { lead, tag: 'note' });",
    "playSpec({ parts: e.phrase.map(n => [n.midi]), gap, mono: true, inst: P.binst }, { lead, tag: 'note', vol: P.vEcho });")
rep("playSpec({ parts: ms.map(m => [m]), gap: SING_GAP, mono: true, inst: P.binst }, { lead, tag: 'note' });",
    "playSpec({ parts: ms.map(m => [m]), gap: SING_GAP, mono: true, inst: P.binst }, { lead, tag: 'note', vol: P.vEcho });")
rep("playSpec({ parts: [[m]], exact: true, inst: P.binst }, { lead: 0.01, tag: 'note' });",
    "playSpec({ parts: [[m]], exact: true, inst: P.binst }, { lead: 0.01, tag: 'note', vol: P.vEcho });")
rep("rLen: 4, rFrom1: false, rCov: {},", "rLen: 4, rFrom1: false, rCov: {},\n      // Volumes: the pads you tap, the phrase Echo / Random / Sing plays, the drone (1 = 100%).\n      vNote: 1, vEcho: 1, vDrone: 1,")
rep("        if ([2, 3, 4, 5, 6, 7, 8].includes(v.rLen)) d.rLen = v.rLen;",
    "        if ([2, 3, 4, 5, 6, 7, 8].includes(v.rLen)) d.rLen = v.rLen;\n        for (const [k, hi] of [['vNote', 1.5], ['vEcho', 1.5], ['vDrone', 2]]) if (typeof v[k] === 'number' && v[k] >= 0 && v[k] <= hi) d[k] = Math.round(v[k] * 100) / 100;")
rep("sustain, susSecs, rLen, rFrom1, rCov } = S.snd;", "sustain, susSecs, rLen, rFrom1, rCov, vNote, vEcho, vDrone } = S.snd;")
rep("sustain, susSecs, rLen, rFrom1, rCov }));", "sustain, susSecs, rLen, rFrom1, rCov, vNote, vEcho, vDrone }));")
rep("""        </div>
        <div class="pad-sing" id="padSingBox" hidden></div>""", """        </div>
        <div class="pad-vols" id="padVols" role="group" aria-label="Volumes">
          <label class="pad-vol"><span>Notes</span><input type="range" id="padVolNote" min="0" max="150" step="5" value="100" aria-label="Notes volume"><output id="padVolNoteOut">100%</output></label>
          <label class="pad-vol"><span>Echo</span><input type="range" id="padVolEcho" min="0" max="150" step="5" value="100" aria-label="Echo volume"><output id="padVolEchoOut">100%</output></label>
          <label class="pad-vol"><span>Drone</span><input type="range" id="padVolDrone" min="0" max="200" step="5" value="100" aria-label="Drone volume"><output id="padVolDroneOut">100%</output></label>
        </div>
        <div class="pad-sing" id="padSingBox" hidden></div>""")
rep(".pad-chords { margin-top: 10px; }", """.pad-vols { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 16px; margin: -4px 0 12px; }
.pad-vol { display: flex; align-items: center; gap: 7px; flex: 1 1 200px; min-width: 0; font-size: 12px; font-weight: 600; color: var(--ink); }
.pad-vol span { min-width: 40px; }
.pad-vol input { flex: 1; min-width: 60px; accent-color: var(--accent); }
.pad-vol output { min-width: 38px; text-align: right; font-size: 11px; font-weight: 500; font-variant-numeric: tabular-nums; opacity: .75; }
.pad-chords { margin-top: 10px; }""")
rep("    $('#padDrone').setAttribute('aria-pressed', String(!!P.drone));\n    $('#padChrom')",
    "    $('#padDrone').setAttribute('aria-pressed', String(!!P.drone));\n    padVolShow();\n    $('#padChrom')")
rep("    $('#padDrone').addEventListener('click', () => { P.drone = !P.drone; sndSave(); renderBoardExtras(); });",
    """    $('#padDrone').addEventListener('click', () => { P.drone = !P.drone; sndSave(); renderBoardExtras(); });
    // The three volume sliders: they act while you drag (the drone follows at once) and are saved when you let go.
    [['padVolNote', 'vNote'], ['padVolEcho', 'vEcho'], ['padVolDrone', 'vDrone']].forEach(([id, k]) => {
      const inp = $('#' + id);
      if (!inp) return;
      inp.addEventListener('input', () => { P[k] = Math.round(+inp.value) / 100; padVolShow(); if (k === 'vDrone') syncDrone(); });
      inp.addEventListener('change', () => sndSave());
    });""")
rep("  function renderHeld() {", """  function padVolShow() {
    const P = S.snd;
    [['padVolNote', 'vNote'], ['padVolEcho', 'vEcho'], ['padVolDrone', 'vDrone']].forEach(([id, k]) => {
      const inp = $('#' + id), out = $('#' + id + 'Out'), pc = Math.round((P[k] == null ? 1 : P[k]) * 100);
      if (inp && document.activeElement !== inp) inp.value = pc;
      if (out) out.textContent = pc + '%';
    });
  }
  function renderHeld() {""")

EAR = wrap('ear', box['s'], rd('ear-melody.css') + '\n' + rd('ear-embed.css') + '\n' + rd('ear-random.css'))

# ---------- Theory Quizzer (was Gooby Goober) ----------
box, rep = patcher(rd('src/quiz.orig.html'))
rep('<title>Gooby Goober</title>', '<title>Theory Quizzer</title>')
rep('<h1 class="title">Gooby Goober</h1>', '<h1 class="title">Theory Quizzer</h1>')
rep("You are the answer checker in Gooby Goober,", "You are the answer checker in Theory Quizzer,")
rep("display_name: 'Gooby Goober voice'", "display_name: 'Guitar Lab voice'", 2)
rep('      <div id="quizBody">\n      <div class="pass">', '      <div id="quizBody"><div class="gl-cols"><div class="gl-col gl-a">\n      <div class="pass">')
rep('        <div class="q-clock" id="qClock" hidden><i id="qClockFill"></i></div>\n      </div>\n\n      <div id="inputArea">',
    '        <div class="q-clock" id="qClock" hidden><i id="qClockFill"></i></div>\n      </div>\n      </div><div class="gl-col gl-b">\n      <div id="inputArea">')
rep('      <div class="review" id="review" hidden></div>\n      </div>\n    </section>',
    '      <div class="review" id="review" hidden></div>\n      </div></div></div>\n    </section>')
# My modes (Dec 2026): your own sections beside All, Intervals, Keys and Chords, made and saved in Settings
rep("    section: 'all',\n    cfams:", "    section: 'all',\n    modes: [],\n    cfams:")
rep("  /* ---------- Views ---------- */", rd('quiz-modes.js') + "  /* ---------- Views ---------- */")
rep("const curSection = () => SECTIONS[S.settings.section] || null;", "const curSection = () => SECTIONS[S.settings.section] || myModeSection();")
rep("    const on = ids.filter(id => S.settings.drills[id]);\n    return on.length ? on : ids;", "    const on = sec.mine ? ids : ids.filter(id => S.settings.drills[id]);\n    return on.length ? on : ids;")
rep("    box.append(seg);\n    if (S.settings.section !== 'chords') return;", "    box.append(seg);\n    box.append(myModesRow());\n    if (S.settings.section !== 'chords') return;")
rep("    if (S.settings.section === id || !SECTION_IDS.includes(id)) return;\n    S.settings.section = id;\n",
    "    if (S.settings.section === id || !isSectionId(id)) return;\n    S.settings.section = id;\n"
    "    const mm = myMode();\n    if (mm && mm.level && mm.level !== S.settings.level) { S.settings.level = mm.level; buildKeyBag(); buildTypeBag(); renderLevelChip(); refreshCustom(); }\n")
rep("    if (SECTION_IDS.includes(d.section)) s.section = d.section;",
    "    s.modes = sanitizeModes(d.modes);\n    if (SECTION_IDS.includes(d.section) || (typeof d.section === 'string' && d.section.startsWith(MY) && s.modes.some(m => MY + m.id === d.section))) s.section = d.section;\n    const mm0 = s.modes.find(m => MY + m.id === s.section);\n    if (mm0 && mm0.level) s.level = mm0.level;")
rep("    v.append(g0);\n    timerSettings(v);", "    v.append(g0);\n    myModesSettings(v);\n    timerSettings(v);")
# your modes also show once your saved progress has loaded
rep("    refreshCustom();\n  }\n  function touched() {", "    refreshCustom();\n    renderModeList();\n  }\n  function touched() {")
QUIZ = wrap('quiz', box['s'], rd('quiz-modes.css'))

# ---------- Key Chain ----------
box, rep = patcher(rd('src/keychain.orig.html'))
# Drill (13 Dec 2026, the newest Key Chain): the key and progression on the left, where to modulate and progress on the right (wide screens)
rep('    <section class="card" id="c-key">', '    <div class="gl-cols"><div class="gl-col gl-a">\n    <section class="card" id="c-key">')
rep('    <div class="group-head"><span class="group-title">Modulate to</span>', '    </div><div class="gl-col gl-b">\n    <div class="group-head"><span class="group-title">Modulate to</span>')
rep('    <section class="card" id="stats"></section>\n  </section>', '    <section class="card" id="stats"></section>\n    </div></div>\n  </section>')
# Inside Guitar Lab the tool is always in a frame; whether the Claude app is around is the real question.
rep("const framed = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();", "const framed = !!window.claude;")
rep("Open the page on its own (e.g. on GitHub Pages) to use voice.", "Open Guitar Lab from your GitHub Pages site in Safari or Chrome to use voice.")
rep("/* ---------- go ---------- */\ncur = fresh();", "/* Guitar Lab: Stop all, and leaving the page, turn voice and play-along off */\nwindow.__glAppStop = () => { try { if (listening) stopVoice(false); } catch (e) {} try { stopPlay(); } catch (e) {} };\n/* ---------- go ---------- */\ncur = fresh();")
KC = wrap('keychain', box['s'])

# ---------- Fret Recall (13 Dec 2026) ----------
box, rep = patcher(rd('src/fretrecall.orig.html'))
# the start screen: the card on the left, the choices on the right (wide screens)
rep('    <div id="start">\n      <div class="qcard">', '    <div id="start"><div class="gl-cols"><div class="gl-col gl-a">\n      <div class="qcard">')
rep('      </div>\n      <div class="group">\n        <div class="group-title">Mode</div>', '      </div>\n      </div><div class="gl-col gl-b">\n      <div class="group">\n        <div class="group-title">Mode</div>')
rep('      <p class="status" id="best-line"></p>\n    </div>', '      <p class="status" id="best-line"></p>\n    </div></div></div>')
box['s'] = box['s'].replace('Open this site directly in Safari or Chrome', 'Open Guitar Lab from your GitHub Pages site in Safari or Chrome')
# Guitar Lab: Stop all, and leaving the page, end the run and let the mic go
# a run that ends closes the mic (the next run opens it again), so an iPhone plays at full loudness between runs (14 Dec 2026)
rep("  function endRun(why, tapped) {\n    if (!S.running) return;\n    S.running = false;\n    cancelAnimationFrame(S.raf);\n    hush();\n", "  function endRun(why, tapped) {\n    if (!S.running) return;\n    S.running = false;\n    cancelAnimationFrame(S.raf);\n    hush();\n    try { releaseMic(); if (IOS) setSession('playback'); } catch (e) {}\n")
rep("  $('go').onclick = startRun;", "  window.__glAppStop = () => { try { if (S.running) endRun('quit'); } catch (e) {} try { hush(); releaseMic(); } catch (e) {} };\n  $('go').onclick = startRun;")
FR = wrap('fretrecall', box['s'], rd('fretrecall.css'), theme_at_end=True)

for n, t in (('ear', EAR), ('quiz', QUIZ), ('keychain', KC), ('fretrecall', FR)):
    open(A + 'build/' + n + '.html', 'w', encoding='utf-8').write(t)

# ---------- the site ----------
s = open(P, encoding='utf-8').read()
def rep(a, b, cnt=1):
    global s
    assert s.count(a) == cnt, (a[:90], s.count(a))
    s = s.replace(a, b)

def js_str(t):
    return json.dumps(t, ensure_ascii=False).replace('</', '<\\/').replace('<!--', '<\\!--').replace('\u2028', '\\u2028').replace('\u2029', '\\u2029')

# 1 sidebar: legacy tab buttons (the old switcher wires them) and studio routes
rep('<button role="tab" data-tab="progGen" aria-selected="false">Progression generator</button>',
    '<button role="tab" data-tab="progGen" aria-selected="false">Progression generator</button><button role="tab" data-tab="keyChain" aria-selected="false">Key Chain</button><button role="tab" data-tab="fretRecall" aria-selected="false">Fret Recall</button><button role="tab" data-tab="earStudio" aria-selected="false">Ear studio</button><button role="tab" data-tab="theoryQuiz" aria-selected="false">Theory Quizzer</button>')
rep("['progGen','Progression generator','music'],", "['progGen','Progression generator','music'],['keyChain','Key Chain','repeat'],")
rep("['ear','Ear training','headphones'],", "['ear','Ear training','headphones'],['earStudio','Ear studio','ear'],['fretRecall','Fret Recall','neck'],['theoryQuiz','Theory Quizzer','check'],")
# an ear icon for the studio's sidebar set (same line style as headphones)
i = s.find("home:'<path")
j = s.find(",headphones:'", i)
assert j > 0
rep_ear = ",ear:'<path d=\"M6 8a5 5 0 1 1 9 3c-1.2 1.6-2.6 2.2-2.6 4a2.5 2.5 0 0 1-4.6 1.3\"/><path d=\"M8.5 8.2a2 2 0 1 1 3.4 1.5\"/>'"
s = s[:j] + rep_ear + s[j:]

def page(pid, name, eyebrow, intro, steps, jumps, see):
    jb = ''.join('<button type="button" data-app-go=\'' + json.dumps(o) + '\'>' + t + '</button>' for t, o in jumps)
    return ('<div id="' + pid + '" role="tabpanel" class="tab studioTab glAppPage">\n'
            ' <div class="studioIntro"><div><div class="eyebrow">' + eyebrow + '</div><h2>' + name + '</h2><p>' + intro + '</p>'
            + ('<div class="glAppJump" role="group" aria-label="Go to">' + jb + '</div>' if jb else '')
            + ('<p class="glAppSee">' + see + '</p>' if see else '') + '</div>'
            '<div class="studioCallout"><b>How to use it</b><ol>' + ''.join('<li>' + x + '</li>' for x in steps) + '</ol></div></div>\n'
            ' <div class="glAppHost"><iframe class="glAppFrame" title="' + name + '" allow="microphone; autoplay; screen-wake-lock; clipboard-write"></iframe>'
            '<div class="glAppWait" role="status">Opening ' + name + '…</div></div>\n</div>\n')

pages = page('earStudio', 'Ear studio', 'Train your ear',
    'Your full ear trainer: degrees, chords and progressions in a key, a slow warm-up, notes named cold, singing against a root, the Melody checker, where you sing a few degrees with no root and see how close each note was, and the Interval lab for intervals up and down. Sounds has every interval and key to tap through, plus the soundboard and its drone.',
    ['Train: press ► Play, then answer with the keypad (or out loud).', 'Sing → Melody checker: sing the degrees with nothing played first; the meter shows how far off you are.', 'Sounds → Soundboard for the drone and the key’s notes.', 'Settings chooses drills, keys, sounds and her voice.'],
    [('Train', {'view': 'train'}), ('Melody checker', {'view': 'sing', 'clicks': ['#singPane-degree', '#singModes [data-smode="melody"]']}), ('Sing test', {'view': 'sing', 'clicks': ['#singPane-degree', '#singModes [data-smode="root"]']}), ('Interval lab', {'view': 'sing', 'clicks': ['#singPane-interval']}),
     ('Pitch', {'view': 'pitch'}), ('Soundboard', {'view': 'sounds', 'clicks': ['#sndTabPad']}), ('Stats', {'view': 'stats'})],
    'Also here: <button type="button" data-open-tab="ear">Ear training</button> for degree melodies and chord moves with the guitar neck.')
pages += page('keyChain', 'Key Chain', 'Connect keys',
    'A progression in scale degrees, then three ways into a new key: pivot chords, 2–5–1s, truck-driver lifts, pedal points, borrowed and diminished pivots and more. Build the chords yourself on the guitar; turn on examples when you want the bridge chords worked out.',
    ['Play the progression in the key shown.', 'Pick a way to modulate: 1, 2 or 3 (or say “option 2”).', 'Next progression for a new loop; Back undoes.', 'Show examples gives the bridge chords for these keys.'],
    [], 'Goes well with: <button type="button" data-open-tab="progGen">Progression generator</button> · <button type="button" data-open-tab="harmonic">Harmony map</button>')
pages += page('fretRecall', 'Fret Recall', 'Know the neck',
    'A note and a string, a few seconds to find it. Play it on your guitar (the mic hears it) or tap the fret. The faster you find it, the bigger the multiplier; one miss ends the run. Singing mode gives you a note to sing and hold instead, with no clock.',
    ['Pick Game or Singing, the timer, and whether the note is read out.', 'Input: Play it (mic) to answer on your guitar, or Tap the fret when you have no guitar.', 'Start: the first note has no clock, so you can get set.', 'Leaderboard keeps your top 10, each with the timer it used.'],
    [('Play', {'view': 'play'}), ('Leaderboard', {'view': 'scores'})],
    'Goes well with: <button type="button" data-route="fretExplorer">Fretboard Explorer</button> (Real neck, Play) · <button type="button" data-route="earStudio">Ear studio</button>')
pages += page('theoryQuiz', 'Theory Quizzer', 'Quiz yourself',
    'Key fluency on demand: notes, degrees, chords, intervals and progressions in every key, at the difficulty you pick, with a box for your working and a checker that reads it. Explore lays out any key in full, and Stats shows your weak keys.',
    ['Pick a difficulty (Quick-fire puts each question on the clock).', 'Answer by tapping, typing or out loud; jot your working.', 'Explore shows any key: chords, colours, the neck, modes.', 'Stats shows which keys need work.'],
    [('Quiz', {'view': 'quiz'}), ('Explore', {'view': 'explore'}), ('Stats', {'view': 'progress'}), ('Settings', {'view': 'settings'})], '')
rep('<div id="transLab" class="tab studioTab">', pages + '<div id="transLab" class="tab studioTab">')

# 2 styles, the tools' sources, and the host script (end of body, after the site's own scripts)
rep('<style data-source="assets/studio.css">', '<style data-source="assets/apps.css">\n' + rd('host.css') + '\n</style>\n<style data-source="assets/studio.css">')
i = s.rfind('</body>')
assert i > 0
s = (s[:i] + '<script data-source="assets/apps-src.js">window.GL_APP_SRC={ear:' + js_str(EAR) + ',quiz:' + js_str(QUIZ) + ',keychain:' + js_str(KC) + ',fretrecall:' + js_str(FR) + '};</script>\n'
     '<script data-source="assets/apps.js">\n' + rd('host.js') + '\n</script>\n' + s[i:])

# 3 site search
rep("const PAGE={vault:'Riff Vault',progGen:'Progression generator',", "const PAGE={vault:'Riff Vault',earStudio:'Ear studio',fretRecall:'Fret Recall',keyChain:'Key Chain',theoryQuiz:'Theory Quizzer',progGen:'Progression generator',")
rep("const PDESC={progGen:", "const PDESC={fretRecall:'Find the note on the string before the clock runs out: play it (the mic hears your guitar) or tap the fret; a multiplier for speed, one life, a top-10 leaderboard per timer; Singing mode to sing and hold a note.',earStudio:'Your ear trainer: degrees, chords and progressions by ear, a warm-up, naming notes cold, the Sing test, the Melody checker (sing degrees with no root, graded in cents), every interval and key, the soundboard and drone, stats and settings.',"
    "keyChain:'Progressions in scale degrees and three ways to modulate into a new key each time: pivot chords, 2–5–1s, truck driver, pedal point, borrowed and diminished pivots, with worked examples.',"
    "theoryQuiz:'Theory quiz (was Gooby Goober): notes, degrees, chords and intervals in every key at four difficulties plus custom, quick-fire, an answer checker, key explorer and stats.',progGen:")
rep("const ALIAS={progGen:", "const ALIAS={fretRecall:'fret recall note finding find the note fretboard notes memorise neck notes game leaderboard mic timer multiplier recall',earStudio:'ear studio ear trainer ear artifact sing test melody checker sing degrees no root relative pitch intervals cents mic pitch warm-up warm up drone soundboard sounds stats',"
    "keyChain:'key chain keychain studio modulation modulate key change bridge pivot chord truck driver pedal point 2-5-1 next key',"
    "theoryQuiz:'theory quizzer quiz gooby goober key fluency degrees chords intervals keys explore modes caged difficulty god mode quick-fire stats',progGen:")

# 4 help guide
rep("['overview','Home',['Home has a goal card for each tool;",
    "['earStudio','Ear studio',['Train asks degrees, chords, progressions and moves in a key, one run per key, with Chord and Note references you can tap any time, a keypad, out-loud answers and the AI checker.','Warm-up takes one key slowly with nothing counted; Pitch names a note cold, against the clock if you like.','Sing → Sing test: sing degrees against a root you can hear (► Root or the drone). Sing → Melody checker: random degrees such as 2 4 3 or 5 6 7 1 4 with no root played; the first note you hold sets the key, and every note after it is graded in cents, with each move (↑ m3, ↓ m2) marked in or out of tune. Options choose the degrees, how many notes, whether you hear the first note, how wide the leaps are and whether each note is judged from the one before or from your first note.','Sounds: every interval and key to tap through, and the Soundboard with its drone, chords, echo game, slides and saved tunes (export as MIDI).','Stats and Settings keep your progress and choices in this browser. The mic needs the site opened from GitHub Pages; inside the Claude app, Check without mic works.']],\n"
    "  ['fretRecall','Fret Recall',['A note and a string appear (and are read out); find it before the clock runs out. Play it (mic) hears your guitar; Tap the fret works without one. Faster finds score more; a miss or running out of time ends the run.','Timer 1 to 7 seconds; the leaderboard compares runs at the same timer. Singing mode: no clock, sing the note and hold it in the green.']],\n  ['keyChain','Key Chain',['A key and a progression in scale degrees (names optional). Next progression gives another in the same key; Back undoes.','Modulate to lists three keys with a way to get there: pivot chord, dominant approach, 2–5–1, truck driver, direct jump, plagal, sus, sequence, pedal point, common tone, chromatic slide, relative and parallel switches, plus colour and advanced moves (dominant chain, backdoor, borrowed pivot, tritone sub, deceptive turn, diminished, augmented, augmented 6th and Neapolitan pivots).','Show examples writes the bridge chords for these exact keys. Settings choose minor keys, chromatic chords, advanced moves and chord names; Progression styles skip whole styles.','Keys: Space or → next progression, 1 2 3 take a move, K a random one, S shuffle, E examples, ← back. Voice commands work where the browser allows the mic.']],\n"
    "  ['theoryQuiz','Theory Quizzer',['Theory Quizzer is the key fluency quiz that was called Gooby Goober. Pick Easy, Medium, Hard, God mode or Custom; Quick-fire puts every question on a clock.','Sections: All, Intervals, Keys or Chords, or a mode of your own (make and save them in Settings, My modes), and chord-type chips choose what comes up. Answer by tapping or typing, and use Working to jot your reasoning: the checker reads it.','Explore shows any key: signature, relative and parallel, every chord in the key, borrowed colours, secondary dominants, the neck, the CAGED chain, modes and common progressions.','Stats shows a heat map of your keys; Settings has the drills, presets, backup and her voice.']],\n"
    "  ['overview','Home',['Home has a goal card for each tool;")

# 5 practice library: the pages, the ideas, and opening a part of a tool from Set it up
rep("progGen:'Progression generator',overview:'Home',multi:'Several tools'}", "progGen:'Progression generator',earStudio:'Ear studio',fretRecall:'Fret Recall',keyChain:'Key Chain',theoryQuiz:'Theory Quizzer',overview:'Home',multi:'Several tools'}")
anchor = " {tab:'transLab',ts:{from:[0,'maj'],to:[9,'min'],tech:'voice',start:'2',count:4},gen:true},'launch degree start note');\n"
rep(anchor, anchor + rd('practice-apps.js') + '\n')
rep("  for(const id of go.openD||[]){const d=$(id);if(d)d.open=true}", "  if(go.app&&window.GuitarLabApps)await GuitarLabApps.go(go.tab||x.page,go.app);\n  for(const id of go.openD||[]){const d=$(id);if(d)d.open=true}")

# 5b the site helper can open the new pages too
rep("const PAGES={overview:'Home',practice:", "const PAGES={overview:'Home',earStudio:'Ear studio',fretRecall:'Fret Recall',keyChain:'Key Chain',theoryQuiz:'Theory Quizzer',progGen:'Progression generator',practice:")
rep("const ALIASES={overview:[", "const ALIASES={fretRecall:['fret recall','find the note','note game'],earStudio:['ear studio','ear trainer','melody checker','sing test','soundboard'],keyChain:['key chain','keychain','modulat'],theoryQuiz:['theory quiz','quizzer','gooby','quiz me'],progGen:['progression generator','random progression','generate a progression'],overview:[")

# 6 What's new
a = " {v:'2026-11-21b'"
rep(a, rd('whatsnew.js') + a)
# help guide: Your chords in the harmonizer and the generator
rep("['harmonizer','Harmonize a melody (Melody harmonizer)',['", "['harmonizer','Harmonize a melody (Melody harmonizer)',['Under Your chords, the playing menu (Strummed chords or a fingerpicking or arpeggio pattern) sets how your chords play under your line: the picking stays below your melody and off its strings, and thins out when the melody is busy. The second length menu sets how long one chord lasts (tap a chord to pick it), so home can last 2 bars and the 5 only half a bar. How your line sits on these chords (Write & develop → Melody over my chords) counts how many changes land on a chord note, points out strong notes that rub against their chord with a note to try instead, and shows your range and high point; tap a note in its list to select it.','Write a melody over a progression: ✎ Write a melody over it in the Progression generator (or Write & develop → Melody over my chords: your chord tray, typed chords, or this harmonization’s chords) puts Your chords above the tab. The neck lights the notes of the chord under the cursor (3rd and 7th ringed), ▶ Hear the chords loops them, ▶ Play → With my chords plays your line over them, and ✦ Melody ideas offers seven lines built on the chords (Joined-up line, One note new colours, Climb to a high point, Question and answer, Falling line, Rising line, Your colours) with a reason for every note. Each chord: ½, 1 or 2 bars. The Your chords tab in the results shows what each melody note does over your chord.','")
rep("['progGen','Progression generator',['Random chord progressions", "['progGen','Progression generator',['Play it as (next to ▶ Hear progression) plays your chords fingerpicked or arpeggiated: 16 patterns, each with what it feels like and who it echoes. Fingerpicking & arpeggios, below the tempo, shows how every change is connected (a walking bass, a half-step lead-in, a hammer-on, arriving early, a hint of the next chord, a little fill or a breath) and lets you choose each one. It also shows the tab with the picking fingers under it; Open in Riff Vault keeps it, and Write a melodic fill for this change opens it in Fills & connections.','Start from a feeling (Warm and hopeful, Bittersweet, Dreamy, Driving, Dark and tense, Soulful, Floating) sets the movement, colours, mode and ending that go together; under every chord it says what that chord does, and How it moves sums up the journey and the ending.','↻ Swap under a chord lists the chords that could go in that spot, grouped by what they do (new colour, shares its notes, leans into what comes next, darker or brighter, a bass that walks); ▶ plays each one between the chords around it and Use swaps it in.','✎ Write a melody over it opens the Melody harmonizer with these chords (and your own shapes) under the tab, ready for melody ideas.','Random chord progressions")

# 6b the existing Ear training page points to Ear studio
rep('by sound alone. Then find them on the guitar.</p>', 'by sound alone. Then find them on the guitar.</p><p class="glAppSee">The full ear trainer, with the Sing test and the new Melody checker, is in <button type="button" data-open-tab="earStudio">Ear studio</button>.</p>')

# 6c Home: a goal card for each new page
a = '<span>Name notes and chord moves by sound, then find them on the neck.</span></button>'
rep(a, a + '\n    <button class="goalCard" data-go="earStudio"><span class="lvl">Beginner friendly</span><b>Sing and hear degrees</b><span>Ear studio: drills, a drone, and the Melody checker that grades your singing with no root played.</span></button>')
a = '<b>Work out what chord comes next</b><span>See where a chord can go, why, and hear each move.</span></button>'
rep(a, a + '\n    <button class="goalCard" data-go="keyChain"><span class="lvl mid">Some theory</span><b>Change key smoothly</b><span>Key Chain: a progression, then three ways into a new key, with the bridge chords when you want them.</span></button>'
    '\n    <button class="goalCard" data-go="theoryQuiz"><span class="lvl mid">Some theory</span><b>Quiz my theory</b><span>Theory Quizzer: keys, degrees, chords and intervals at the difficulty you pick.</span></button>')

# 7 small links in the intros: data-open-tab opens another page of the site
i = s.rfind('</body>')
s = s[:i] + "<script>document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-open-tab]');if(!b)return;e.preventDefault();const n=document.querySelector('#lab nav button[data-tab=\"'+b.dataset.openTab+'\"]');if(n){n.click();window.scrollTo({top:0})}});</script>\n" + s[i:]

open(P, 'w', encoding='utf-8').write(s)
print('apps ok', len(EAR), len(QUIZ), len(KC), len(s))
