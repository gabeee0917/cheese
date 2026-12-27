// Check the real UI, saved bytes, whole-phrase renders and both layouts.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');

const bank = require('./harm/fixtures/familiar-melodies.json').melodies;
const regression = {
  id: 'earlier-3-2-1',
  lead: 0,
  notes: [{m: 64, len: 1}, {m: 62, len: 1}, {m: 60, len: 2}]
};
const sourceFile = process.env.HZ42_SCORE_REFERENCE;
const references = sourceFile ? JSON.parse(fs.readFileSync(sourceFile, 'utf8')).referenceVoices : {};
const compareGrids = process.argv.includes('--compare-grids');
const compareHolds = process.argv.includes('--compare-holds');
const compareLevels = process.argv.includes('--compare-levels');
const rhythms = compareGrids ? ['beat2', 'beat2bar'] : compareHolds || compareLevels ? ['beat2bar'] : ['beat2'];
const styles = sourceFile || compareGrids || compareHolds || compareLevels ? ['diatonic', 'borrowed', 'chromatic', 'jazz', 'pedal'] : ['diatonic', 'jazz', 'pedal'];
const greensleeves = bank.find(m => m.id.startsWith('greensleeves'));
const melodies = [...bank.slice(0, 2), ...(compareGrids || compareHolds || compareLevels ? [greensleeves] : []), regression];
const seed = JSON.parse(fs.readFileSync('ds-seed.json', 'utf8'));

async function loadMelody(page, melody) {
  await page.evaluate(({id, regression}) => {
    const debug = GuitarLabHzDebug();
    const hz = debug.hz;
    hz.lock = false;
    if (id === regression.id) {
      hz.notes = regression.notes.map(note => ({...note, s: 4, f: note.m - 59}));
      hz.lead = 0;
      hz.ts = [4, 4];
      hz.example = null;
      document.getElementById('hzKey').value = '0';
      document.getElementById('hzMode').value = 'major';
    } else {
      GuitarLabHzExamples.load(id);
    }
    const settings = {hzRhythm: 'beat2', hzVocab: 'sevenths', hzEnding: 'home', hzBpm: '80', hzPos: 'any'};
    for (const [key, value] of Object.entries(settings)) document.getElementById(key).value = value;
    document.getElementById('hzOpen').checked = true;
    hz.arr = 'smart';
    hz.voice = 'top';
    hz.style = 'diatonic';
    Object.assign(hz.view, {ringAll: false, strum: 'pluck', tone: 'clean', speed: 1});
    debug.compute();
  }, {id: melody.id, regression});
}

function snapshot(page) {
  return page.evaluate(() => {
    const {hz, opt} = GuitarLabHzDebug();
    return JSON.stringify({
      notes: hz.notes,
      chosen: opt.slots.map(slot => ({ch: slot.ch, shapes: slot.shapes})),
      locks: opt.locks || {},
      hist: hz.hist,
      fut: hz.fut,
      store: Object.fromEntries(Object.entries(localStorage))
    });
  });
}

function scoreReference(creation, voices) {
  const melody = creation.notes.filter(note => note.ni != null);
  const pitch = note => creation.tuning[note.s] + creation.capo + note.f;
  assert.deepEqual(melody.map(n => [pitch(n), n.t, n.d]), voices.soprano.map(n => [n.m, n.t, n.len]));
  const singerStrings = new Set(melody.map(note => note.s));
  const openStrings = creation.tuning.map((_, string) => string).filter(string => !singerStrings.has(string));
  const parts = voices.parts || [voices.bass, voices.tenor, voices.alto].filter(Boolean);
  const fretFor = (note, string) => note.m - creation.tuning[string] - creation.capo;
  function placeParts(index, available) {
    if (index === parts.length) return [];
    for (const string of available) {
      if (!parts[index].every(note => fretFor(note, string) >= 0 && fretFor(note, string) <= 20)) continue;
      const rest = placeParts(index + 1, available.filter(value => value !== string));
      if (rest) return [string, ...rest];
    }
    return null;
  }
  const strings = placeParts(0, openStrings);
  assert.ok(strings, 'The score voices need separate guitar lines in range');
  const accompaniment = parts.flatMap((part, i) => part.map((note, j) => ({
    id: 'score-' + i + '-' + j, s: strings[i], f: fretFor(note, strings[i]), t: note.t,
    d: note.len, v: .5, x: {}, chord: true
  })));
  return {...creation, notes: [...melody, ...accompaniment]};
}

function phraseJoins(creation, ends) {
  const melody = creation.notes.filter(note => note.ni != null);
  return ends.map(end => ({
    end,
    arrivals: melody.filter(note => note.t < end).slice(-3).map(note => ({
      beat: note.t,
      melody: creation.tuning[note.s] + creation.capo + note.f,
      accompaniment: creation.notes.filter(other => other.chord && other.t <= note.t && other.t + other.d > note.t)
        .map(other => creation.tuning[other.s] + creation.capo + other.f).sort((a, b) => a - b)
    }))
  }));
}

async function renderPhrase(page, creation, options = {}) {
  return page.evaluate(async ({piece, options}) => {
    const vault = GuitarLabVault;
    const core = GuitarLabCore;
    if (!await vault.readyExt(piece.tone)) throw Error('Guitar samples unavailable');
    const rate = options.sampleRate || 22050;
    const end = Math.max(...piece.notes.map(note => note.t + note.d));
    const seconds = .05 + end * 60 / piece.bpm + 2;
    const audio = new OfflineAudioContext(2, Math.ceil(seconds * rate), rate);
    const attacks = [];
    const gainNodes = [];
    if (options.captureGainEnvelopes) {
      const createGain = audio.createGain.bind(audio);
      audio.createGain = () => {
        const node = createGain(), events = [];
        for (const method of ['setValueAtTime', 'linearRampToValueAtTime', 'exponentialRampToValueAtTime', 'setTargetAtTime', 'cancelScheduledValues']) {
          const call = node.gain[method].bind(node.gain);
          node.gain[method] = (...args) => { events.push({method, args}); return call(...args); };
        }
        gainNodes.push({node, events});
        return node;
      };
    }
    if (options.captureAttacks) {
      const bufferSource = audio.createBufferSource.bind(audio);
      audio.createBufferSource = () => {
        const node = bufferSource();
        const start = node.start.bind(node);
        node.start = (...args) => { attacks.push(args[0]); start(...args); };
        return node;
      };
    }
    const prepareAudio = core.prepareAudio;
    const getAudioContext = core.getAudioCtx;
    const random = Math.random;
    let seed = 20261221;
    core.prepareAudio = async () => {};
    core.getAudioCtx = () => audio;
    audio.resume = async () => {};
    if (options.deterministic) Math.random = () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 2 ** 32);
    let buffer, gainEnvelopes;
    try {
      if (!await vault.schedExt(piece, .05, {spq: 60 / piece.bpm, chordGain: options.chordGain})) throw Error('Scheduling failed');
      // Read constants before DSP starts; an automated parameter's live value
      // after rendering depends on its final processing quantum.
      if (options.captureGainEnvelopes) gainEnvelopes = gainNodes.map(({node, events}) => ({value: node.gain.value, events}));
      buffer = await audio.startRendering();
    } finally {
      core.prepareAudio = prepareAudio;
      core.getAudioCtx = getAudioContext;
      Math.random = random;
    }
    let peak = 0;
    let nonfinite = 0;
    let energy = 0;
    let aboveFullScale = 0;
    const windows = (options.windows || []).map(([from, to]) => ({
      first: Math.ceil((.05 + from * 60 / piece.bpm) * rate),
      last: Math.min(buffer.length, Math.ceil((.05 + to * 60 / piece.bpm) * rate)),
      energy: 0
    }));
    for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
      const samples = buffer.getChannelData(channel);
      for (const sample of samples) {
        if (!Number.isFinite(sample)) nonfinite++;
        if (Math.abs(sample) > 1) aboveFullScale++;
        energy += sample * sample;
        peak = Math.max(peak, Math.abs(sample));
      }
      for (const w of windows) {
        for (let i = w.first; i < w.last; i++) w.energy += samples[i] ** 2;
      }
    }
    return {seconds: buffer.duration, peak, rms: Math.sqrt(energy / (buffer.length * buffer.numberOfChannels)), nonfinite, aboveFullScale,
      windows: windows.map(w => Math.sqrt(w.energy / ((w.last - w.first) * buffer.numberOfChannels))), attacks,
      ...(options.captureGainEnvelopes ? {gainEnvelopes} : {})};
  }, {piece: creation, options});
}

async function renderSetting(page, creation) {
  if (!compareLevels) return renderPhrase(page, creation);
  const chordGain = await page.evaluate(() => GuitarLabHzDebug().hz.view.chordGain);
  assert.ok(chordGain > 0 && chordGain < 1);
  const options = {sampleRate: 44100, deterministic: true};
  const full = await renderPhrase(page, creation, {...options, chordGain: 1});
  const balanced = await renderPhrase(page, creation, {...options, chordGain});
  assert.equal(full.nonfinite, 0);
  assert.ok(full.peak > 1e-5);
  assert.ok(balanced.peak < 1, `Chord level ${chordGain} leaves headroom (peak ${balanced.peak})`);
  return {...balanced, chordGain, full};
}

async function checkUnmixedParts(page) {
  await loadMelody(page, regression);
  const creation = await page.evaluate(() => GuitarLabSongflow.creation('full'));
  const options = {sampleRate: 44100, deterministic: true};
  for (const chord of [false, true]) {
    const part = {...creation, notes: creation.notes.filter(note => !!note.chord === chord)};
    const original = await renderPhrase(page, part, {...options, chordGain: 1});
    const quieter = await renderPhrase(page, part, {...options, chordGain: .7});
    assert.ok(original.peak > 1e-5);
    assert.ok(Math.abs(original.peak - quieter.peak) < 1e-6);
    assert.ok(Math.abs(original.rms - quieter.rms) < 1e-6);
  }
}

async function compareLongerHolds(page, melody, width) {
  await loadMelody(page, melody);
  await page.locator('#hzRhythm').selectOption('beat2bar');
  const stores = () => page.evaluate(() => Object.fromEntries(Object.entries(localStorage)));
  const state = () => page.evaluate(() => {
    const {opt} = GuitarLabHzDebug();
    return {
      chords:opt.slots.map(({ch}) => [ch.r,ch.q,ch.b ?? ch.r]),
      beats:opt.segs.map(s => s.beat),
      heldAt:opt.segs.filter(s => opt.holdStarts?.includes(s.start)).map(s => s.beat),
      creation:GuitarLabSongflow.creation('full')
    };
  });
  const stored = await stores();
  const ordinary = await state();
  await page.getByRole('button', {name:'Another option ›', exact:true}).click();
  await page.getByText(/Option 2 of \d+ · longer chord holds/).waitFor();
  const held = await state();
  assert.ok(held.heldAt.length);
  assert.deepEqual(held.beats, ordinary.beats);
  assert.deepEqual(held.chords.slice(-3), ordinary.chords.slice(-3));
  for (const [i, beat] of held.beats.entries()) {
    if (!held.heldAt.includes(beat)) assert.deepEqual(held.chords[i], ordinary.chords[i]);
  }
  const attacks = take => take.creation.notes.filter(n => n.chord);
  const changes = chords => chords.filter((chord,i) => i && chord.join() !== chords[i-1].join()).length;
  assert.ok(changes(held.chords) < changes(ordinary.chords));
  assert.deepEqual(held.creation.notes.filter(n => n.ni != null), ordinary.creation.notes.filter(n => n.ni != null));
  const quietAt = held.heldAt.filter(beat => attacks(ordinary).some(n => n.t === beat) &&
    !attacks(held).some(n => n.t === beat) && attacks(held).some(n => n.t < beat && n.t + n.d > beat));
  const ringsAt = held.heldAt.filter(beat => attacks(held).some(n => n.t < beat && n.t + n.d > beat));
  assert.deepEqual(await stores(), stored);
  const audio = await renderSetting(page, held.creation);
  assert.ok(audio.peak > 1e-5 && audio.nonfinite === 0);
  assert.ok(!await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1));

  // Save, switch away and restore via the existing Versions control.
  await page.locator('#hzIdeas').evaluate(element => { element.open = true; });
  await page.locator('#hzIdTabs [data-k="ver"]').press('Enter');
  await page.getByRole('button', {name:'+ Save as a new version', exact:true}).click();
  const saved = await stores();
  const before = JSON.parse(stored['guitarlab-hz-versions'] || '[]');
  assert.deepEqual(JSON.parse(saved['guitarlab-hz-versions']).slice(0, before.length), before);
  for (const key of Object.keys(stored)) if (key !== 'guitarlab-hz-versions') assert.equal(saved[key], stored[key]);
  await page.locator('#hzRhythm').selectOption('beat2');
  await page.locator('#hzIdPane .hzVerChip').last().click();
  assert.equal(await page.locator('#hzRhythm').inputValue(), 'beat2bar');
  assert.deepEqual((await state()).creation, held.creation);
  assert.deepEqual(await stores(), saved);
  return {melody:melody.id,width,heldAt:held.heldAt,quietAt,ringsAt,closingJoins:phraseJoins(held.creation,melody.phraseEnds),
    ordinaryChanges:changes(ordinary.chords),alternateChanges:changes(held.chords),
    ordinaryAttacks:attacks(ordinary).length,alternateAttacks:attacks(held).length,audio};
}

if (require.main === module) (async () => {
  const browser = await chromium.launch({args: ['--autoplay-policy=no-user-gesture-required']});
  const report = [];
  const referenceRenders = [];
  const heldComparisons = [];
  try {
    for (const width of [390, 1440]) {
      const context = await browser.newContext({viewport: {width, height: 900}});
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await context.addInitScript(values => {
        for (const [key, value] of Object.entries(values)) localStorage.setItem(key, value);
      }, seed);
      await page.goto(pathToFileURL(path.resolve('current.html')).href);
      await page.waitForFunction(() => window.GuitarLabHzExamples);
      await page.evaluate(() => document.querySelector('[data-tab=harmonizer]').click());

      for (const melody of melodies) {
        await loadMelody(page, melody);
        for (const rhythm of rhythms) {
          if (rhythm === 'beat2bar') await page.locator('#hzRhythm').selectOption({label:'2 beats within each bar'});
          for (const style of styles) {
            const title = style[0].toUpperCase() + style.slice(1);
            await page.locator('#hzResults .hzTab').filter({has:page.getByText(title,{exact:true})}).click();
            const before = await snapshot(page);
            const why = page.locator('#hzResults .hzWhy');
            await why.evaluate(element => { element.open = true; });
            const annotations = why.locator('.hzAnticipation');
            const early = await annotations.allTextContents();
            if (melody.id === bank[0].id && style === 'diatonic') {
              assert.ok(early.some(text => /reaches G before.*anticipation/.test(text)));
              await page.locator('#hzRow .hzShape[data-ni="28"]').click();
              const descriptions = await page.locator('#hzRow .hzDesc').allTextContents();
              assert.ok(descriptions.some(text => /anticipation/.test(text) && !text.includes('(passing note)')));
              if (process.env.HZ42_SCREENSHOTS && rhythm === 'beat2') {
                await annotations.first().screenshot({
                  path: path.join(process.env.HZ42_SCREENSHOTS, 'anticipation-' + width + '.png')
                });
              }
            } else if (melody.id === regression.id || rhythm === 'beat2' &&
                (melody.id === bank[1].id || melody.id === bank[0].id && ['jazz', 'pedal'].includes(style))) {
              assert.equal(early.length, 0, melody.id + ' ' + style);
            }

            const creation = await page.evaluate(() => GuitarLabSongflow.creation('full'));
            const slots = await page.evaluate(() => {
              const {opt} = GuitarLabHzDebug();
              return opt.segs.map((seg, i) => {
                const ch = opt.slots[i].ch;
                return {beat:seg.beat, root:ch.r, quality:ch.q, bass:ch.b ?? ch.r};
              });
            });
            if (melody.id === bank[1].id) assert.equal(slots.at(-1).beat, rhythm === 'beat2bar' ? 21 : 20);
            assert.equal(creation.bpm, 80);
            assert.equal(creation.tone, 'clean');
            let onset = melody.lead;
            const expected = melody.notes.map(note => {
              const event = [note.m, onset, note.len, note.acc || 0, note.vel ?? .82];
              onset += note.len + (note.gap || 0);
              return event;
            });
            const pitches = creation.notes.filter(note => note.ni != null).map(note => [
              creation.tuning[note.s] + creation.capo + note.f, note.t, note.d, note.x.acc || 0, note.v
            ]);
            assert.deepEqual(pitches, expected);
            assert.ok(creation.notes.some(note => note.chord), 'The full phrase has accompaniment');
            assert.ok(creation.notes.filter(note => note.chord).every(note => note.v === .5 && !note.x.strum));

            const audio = await renderSetting(page, creation);
            assert.equal(audio.nonfinite, 0);
            assert.ok(audio.peak > 1e-5);
            const ends = melody.phraseEnds || [onset];
            const joins = phraseJoins(creation, ends);
            if (width === 1440 && style === 'diatonic' && rhythm === rhythms[0] && references[melody.id]) {
              const reference = scoreReference(creation, references[melody.id]);
              const rendered = await renderSetting(page, reference);
              assert.equal(rendered.nonfinite, 0);
              assert.ok(rendered.peak > 1e-5);
              referenceRenders.push({melody: melody.id, audio: rendered, joins: phraseJoins(reference, ends)});
            }
            assert.equal(await snapshot(page), before, 'Reading the explanation changed editor or stored data');
            assert.ok(!await page.evaluate(() => document.documentElement.scrollWidth > innerWidth + 1));
            report.push({width, melody: melody.id, style, rhythm, slots, early, exactMelodyEvents: true, editorAndStoresUnchanged: true, audio, joins});
          }
        }
      }
      if(compareHolds || compareLevels) {
        for (const melody of [bank[1], greensleeves]) heldComparisons.push(await compareLongerHolds(page, melody, width));
        assert.ok(heldComparisons.some(take => take.width===width&&take.quietAt.length), 'A quieter grip sustains through a short weak slot');
      }
      if (compareLevels) await checkUnmixedParts(page);
      assert.deepEqual(errors, []);
      console.log('PASS anticipations, fixed phrase events, saved bytes, app renders and layout at ' + width);
      await context.close();
    }
    console.log(JSON.stringify({
      nativeComparisons: report,
      referenceRenders,
      heldComparisons,
      audioEngine: 'GuitarLabVault compile/playEvent via native OfflineAudioContext',
      subjectiveListening: false
    }));
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});

module.exports = {renderPhrase, scoreReference, phraseJoins};
