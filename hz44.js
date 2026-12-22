// Source-fixed blues and control phrases through the built app and guitar player.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');
const {renderPhrase, scoreReference, phraseJoins} = require('./hz42.js');

const source = require('./harm/fixtures/handy-first-strain.json');
const bank = require('./harm/fixtures/familiar-melodies.json').melodies;
const controls = [bank[1], bank.find(m => m.id === 'jingle-bells-maddock-verse')];
const styles = ['diatonic', 'borrowed', 'chromatic', 'jazz', 'pedal'];
const config = process.env.HZ44_SCORE_REFERENCE;
const references = config ? JSON.parse(fs.readFileSync(config, 'utf8')) : {};
const seed = JSON.parse(fs.readFileSync('ds-seed.json', 'utf8'));
const mix = {sampleRate: 44100, deterministic: true, chordGain: .7};

function strain({bars, ...metadata}) {
  const notes = [];
  let measureEnd = metadata.lead;
  for (const bar of bars) {
    assert.equal(bar.reduce((t, [, len]) => t + len, 0), 2);
    for (const [m, len, connection] of bar) {
      if (m == null) {
        notes.at(-1).gap = (notes.at(-1).gap || 0) + len;
        continue;
      }
      const note = {m, len};
      if (connection === 'tie') note.conn = 'tie';
      if (connection === 'slur') note.conn = 'h';
      if (Number.isFinite(connection)) note.graceMidi = connection;
      notes.push(note);
    }
    measureEnd += 2;
  }
  assert.equal(measureEnd, metadata.phraseEnds.at(-1));
  return {...metadata, notes};
}
const handy = strain(source);
assert.equal(handy.notes.length, 34);
assert.equal(handy.notes.filter(n => n.conn === 'tie').length, 5);

function expectedMelody(melody) {
  let t = melody.lead;
  const events = [];
  melody.notes.forEach((n, i) => {
    if (melody.notes[i-1]?.conn === 'tie') events.at(-1).d = t + n.len - events.at(-1).t;
    else events.push({m: n.m, t, d: n.len, leg: n.conn === 'h', acc: n.acc || 0, grace: n.graceMidi ?? null});
    t += n.len + (n.gap || 0);
  });
  return events;
}

const pitch = (c, n) => c.tuning[n.s] + c.capo + n.f;
const pc = m => ((m % 12) + 12) % 12;
const melodyEvents = c => c.notes.filter(n => !n.chord).map(n => ({
  m: pitch(c, n), t: n.t, d: n.d, leg: !!n.x.leg, acc: n.x.acc || 0,
  grace: n.x.grace ? c.tuning[n.s] + c.capo + n.x.gf : null
}));
const accompaniment = (c, beat) => c.notes.filter(n => n.chord && n.t <= beat && n.t + n.d > beat)
  .map(n => pitch(c,n)).sort((a,b) => a-b);
const snapshot = page => page.evaluate(() => Object.fromEntries(Object.entries(localStorage)));

async function load(page, melody, {vocab = 'sevenths', ending = 'home'} = {}) {
  await page.evaluate(({m, preset, vocab, ending}) => {
    const {hz, compute} = GuitarLabHzDebug();
    hz.lock = false;
    if (preset) GuitarLabHzExamples.load(m.id);
    else {
      const tuning = [40,45,50,55,59,64];
      hz.notes = m.notes.map(({graceMidi, ...n}) => {
        const s = n.m >= 64 ? 5 : n.m >= 59 ? 4 : 3;
        const pos = {...n, s, f: n.m - tuning[s]};
        if (graceMidi != null) pos.x = {grace: true, gf: graceMidi - tuning[s], gt: 'n'};
        return pos;
      });
      hz.lead = m.lead;
      hz.ts = m.ts.slice();
      hz.example = null;
      document.getElementById('hzKey').value = String(m.key);
      document.getElementById('hzMode').value = m.mode;
    }
    const fields = {hzBpm: '80', hzRhythm: 'beat2bar', hzVocab: vocab, hzEnding: ending, hzPos: 'any'};
    for (const [id, value] of Object.entries(fields)) document.getElementById(id).value = value;
    document.getElementById('hzOpen').checked = true;
    Object.assign(hz, {idx: {}, arr: 'smart', voice: 'top', style: 'diatonic'});
    Object.assign(hz.view, {ringAll: false, strum: 'pluck', tone: 'clean', speed: 1, chordGain: .7, chordRests: false});
    compute();
  }, {m: melody, preset: controls.includes(melody), vocab, ending});
}

function chooseStyle(page, style) {
  const name = style[0].toUpperCase() + style.slice(1);
  return page.locator('#hzResults .hzTab').filter({has: page.getByText(name, {exact: true})}).click();
}

async function take(page, melody) {
  const result = await page.evaluate(() => {
    const {opt} = GuitarLabHzDebug();
    const spans = opt.slots.flatMap(s => s.shapes.map(shape => {
      const frets = shape.frets.filter(f => f > 0);
      return frets.length ? Math.max(...frets) - Math.min(...frets) : 0;
    }));
    return {tag: opt.tag, holds: opt.holdStarts, pedal: opt.pedal,
      choices: opt.segs.map((s,i) => [s.beat, opt.slots[i].ch.r, opt.slots[i].ch.q, opt.slots[i].ch.b ?? null]),
      maxSpan: Math.max(0, ...spans), creation: GuitarLabSongflow.creation('full')};
  });
  assert.deepEqual(melodyEvents(result.creation), expectedMelody(melody));
  assert.ok(result.creation.notes.some(n => n.chord));
  assert.equal(result.creation.tone, 'clean');
  assert.equal(result.creation.bpm, 80);
  assert.ok(result.maxSpan <= 4);
  return result;
}

async function another(page) {
  await page.getByRole('button', {name: 'Another option ›', exact: true}).click();
}

async function reportTake(page, melody, label) {
  const {creation, ...harmony} = await take(page, melody);
  const audio = await renderPhrase(page, creation, mix);
  assert.ok(audio.peak > 1e-5 && audio.nonfinite === 0);
  return {melody: melody.id, label, ...harmony, audio, joins: phraseJoins(creation, melody.phraseEnds),
    ...(melody === handy ? {passages: [4.25, 5, 6, 8, 12.25, 13, 14, 16, 20.5, 22].map(t => [t, accompaniment(creation, t)])} : {})};
}

function handyReference(creation) {
  // Guitar-register reduction of the piano's bass and principal chord tones.
  // See the score notes for the octave changes and omitted piano responses.
  const trio = [[43,47,50],[48,52,58],[43,47,50],[43,47,53],
    [48,52,55],[48,52,58],[47,50,55],[43,47,50],
    [50,54,57],[54,57,60],[43,47,50],[43,47,50]];
  const voices = {soprano: expectedMelody(handy).map(n => ({m:n.m,t:n.t,len:n.d}))};
  for (const [column, name] of ['bass','tenor','alto'].entries()) {
    voices[name] = trio.map((part,i) => ({m: part[column], t: handy.lead + 2*i, len: 2}));
  }
  // The second half of bar 10 returns from F♯ to D in the bass.
  voices.bass[9].len = 1;
  voices.bass.splice(10,0,{m:50,t:21,len:1});
  return scoreReference(creation, voices);
}

async function checkAlternate(page, baseline, alt) {
  assert.equal(alt.tag, 'blues return');
  assert.deepEqual(alt.choices.map(s => s[0]), baseline.choices.map(s => s[0]));
  const changes = alt.choices.filter((slot,i) => JSON.stringify(slot) !== JSON.stringify(baseline.choices[i]));
  assert.deepEqual(changes, [[4.25,0,'7',null],[6,7,'maj',null],[8,7,'maj',null],
    [12.25,0,'7',null],[14,7,'maj',null],[16,7,'maj',null]]);
  assert.equal(alt.holds.length, 2);
  for (const t of [5, 13]) assert.ok(accompaniment(alt.creation,t).some(m => pc(m) === 0));
  const nav = page.locator('#hzResults .hzOptNav span');
  await nav.filter({hasText:'blues return'}).waitFor();
  assert.ok((await page.locator('#hzResults .hzWhy').textContent()).includes('gives the 4 chord its ♭7'));
}

async function compareBreath(page, alt, reference) {
  // The score changes to C before the singer re-enters at 10.25.
  const sampleBeat = 10.125, options = {...mix, windows:[[9.875,10.25]]};
  const carry = accompaniment(alt.creation, sampleBeat);
  assert.ok(carry.length);
  await page.evaluate(() => GuitarLabHzDebug().hz.view.chordRests = true);
  const release = await take(page, handy);
  assert.deepEqual(release.choices, alt.choices);
  assert.deepEqual(accompaniment(release.creation, sampleBeat), []);
  await page.evaluate(() => GuitarLabHzDebug().hz.view.chordRests = false);
  const withCarry = await renderPhrase(page, alt.creation, options);
  const withRelease = await renderPhrase(page, release.creation, options);
  const score = accompaniment(reference, sampleBeat);
  assert.ok(score.some(m => pc(m) === 0));
  assert.ok(withRelease.windows[0] < withCarry.windows[0]);
  return {melody:handy.id,label:'breath comparison',beat:sampleBeat,carry,score,
    carryRms:withCarry.windows[0], releaseRms:withRelease.windows[0]};
}

async function checkSavedPlayback(page) {
  await load(page, handy);
  await chooseStyle(page, 'borrowed');
  const original = await take(page, handy);
  await page.locator('#hzIdeas').evaluate(element => { element.open = true; });
  await page.locator('#hzIdTabs [data-k="ver"]').press('Enter');
  const save = page.getByRole('button', {name: '+ Save as a new version', exact: true});
  const before = await snapshot(page);
  await save.click();
  await another(page);
  const alt = await take(page, handy);
  await checkAlternate(page, original, alt);
  await save.click();
  const saved = await snapshot(page);
  const versionKey = 'guitarlab-hz-versions';
  const old = JSON.parse(before[versionKey] || '[]');
  const updated = JSON.parse(saved[versionKey]);
  assert.deepEqual(updated.slice(0, old.length), old);
  assert.equal(updated.length, old.length + 2);
  assert.deepEqual(saved, {...before, [versionKey]: saved[versionKey]});
  assert.ok(await page.evaluate(() => {
    const [a,b] = GuitarLabHzDebug().hz.opts.borrowed;
    return a.slots.every((slot,i) => slot !== b.slots[i] && slot.ch !== b.slots[i].ch);
  }));
  await page.evaluate(() => document.querySelector('#hzResults .hzOptNav button').click());
  assert.deepEqual((await take(page, handy)).creation, original.creation);
  await page.evaluate(() => {
    const play = GuitarLabVault.playExt;
    GuitarLabVault.playExt = (creation, settings) => {
      window.bluesPlayed = {creation, gain:settings.chordGain};
      return play(creation,settings);
    };
  });
  await page.click('#hzVerHear');
  await page.waitForFunction(() => GuitarLabVault.isPlayingExt());
  const {creation, gain, offset} = await page.evaluate(() => ({...window.bluesPlayed, offset:GuitarLabHzDebug().hz.verPreview.pair.offset}));
  assert.equal(gain, .7);
  assert.deepEqual(melodyEvents(creation), [0, offset].flatMap(offset => expectedMelody(handy).map(n => ({...n,t:n.t+offset}))));
  assert.ok(accompaniment(creation, 13 + offset).includes(48));
  await page.getByRole('button', {name:'■ Stop comparison', exact:true}).click();
  assert.deepEqual(await snapshot(page), saved);
  await page.evaluate(() => document.getElementById('hzIdeas').open = false);
}

async function checkScope(page) {
  const picks = () => page.evaluate(() => GuitarLabHzDebug().hz.opts.borrowed.map(o => o.tag));
  const first = strain({...source,bars:source.bars.slice(0,4),phraseEnds:[10]});
  await load(page, first, {vocab:'triads'});
  assert.ok(!(await picks()).includes('blues return'));
  await load(page, {...first,mode:'minor'});
  assert.ok(!(await picks()).includes('blues return'));
  const accented = {...first,notes:first.notes.map(n => n.m===63?{...n,acc:2}:n)};
  await load(page, accented);
  assert.ok(!(await picks()).includes('blues return'), 'A written accent protects the chromatic pickup');
  const stacked = {...first,notes:first.notes.map(n => n.m===70?{...n,with:[{m:66,s:4,f:7,len:n.len}]}:n)};
  await load(page, stacked);
  assert.ok(!(await picks()).includes('blues return'), 'The added chord must also support the written second voice');
  const shifted = {...handy,key:9,notes:handy.notes.map(n => ({...n,m:n.m+2,...(n.graceMidi!=null?{graceMidi:n.graceMidi+2}:{})}))};
  await load(page, shifted, {ending:'open'});
  await chooseStyle(page, 'borrowed');
  const start = await take(page, shifted);
  await another(page);
  const alt = await take(page, shifted);
  assert.equal(alt.tag, 'blues return');
  assert.deepEqual(alt.choices.slice(1,4), [[4.25,2,'7',null],[6,9,'maj',null],[8,9,'maj',null]]);
  assert.deepEqual(alt.choices.at(-1), start.choices.at(-1));
  const regression = {id:'3-2-1',key:0,mode:'major',ts:[4,4],lead:0,notes:[{m:64,len:1},{m:62,len:1,acc:2},{m:60,len:2}]};
  await load(page, regression);
  await chooseStyle(page, 'borrowed');
  assert.ok(!(await picks()).includes('blues return'));
  await take(page, regression);

  await page.evaluate(() => {
    document.getElementById('hzKey').value = '7';
    document.getElementById('hzText').value = '1:2 6:.25 1:.25 b3:.25 2:1.25 1:2';
    document.getElementById('hzApply').click();
  });
  await chooseStyle(page, 'borrowed');
  await another(page);
  await page.locator('#hzResults .hzOptNav span').filter({hasText:'blues return'}).waitFor();
}

(async () => {
  const browser = await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
  const renders = [];
  try {
    for (const width of [390,1440]) {
      const context = await browser.newContext({viewport:{width,height:900}});
      const page = await context.newPage(), errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await context.addInitScript(seed => {
        if (window !== window.top || window.name === 'hz44 seeded') return;
        for (const [key,value] of Object.entries(seed)) localStorage.setItem(key,value);
        window.name = 'hz44 seeded';
      },seed);
      await page.goto(pathToFileURL(path.resolve('current.html')).href);
      await page.waitForFunction(() => window.GuitarLabHzExamples);
      await page.evaluate(() => document.querySelector('[data-tab=harmonizer]').click());
      await checkSavedPlayback(page);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      if (width === 1440) {
        await checkScope(page);
        for (const melody of [handy, ...controls]) {
          await load(page, melody);
          for (const style of styles) {
            await chooseStyle(page, style);
            renders.push(await reportTake(page, melody, style));
          }
          await chooseStyle(page, 'borrowed');
          const standard = await take(page, melody);
          await another(page);
          renders.push(await reportTake(page, melody, 'borrowed alternative'));
          const alt = await take(page, melody);
          assert.notDeepEqual(alt.choices, standard.choices);
          if (melody === handy) await checkAlternate(page, standard, alt);
          else assert.notEqual(alt.tag, 'blues return');
          const reference = melody === handy ? handyReference(alt.creation) :
            references[melody.id] && scoreReference(alt.creation, references[melody.id]);
          if (reference) {
            const audio = await renderPhrase(page, reference, mix);
            assert.ok(audio.peak > 1e-5 && audio.nonfinite === 0);
            renders.push({melody:melody.id,label:'score reference',audio,joins:phraseJoins(reference,melody.phraseEnds)});
          }
          if (melody === handy) {
            const solo = {...alt.creation,notes:alt.creation.notes.filter(n => !n.chord)};
            const {attacks} = await renderPhrase(page, solo, {...mix,captureAttacks:true});
            assert.ok(Math.abs(attacks[0]-1.475)<1e-6 && Math.abs(attacks[1]-1.55)<1e-6, 'The opening A♯ grace precedes B');
            renders.push(await compareBreath(page, alt, reference));
          }
        }
      }
      assert.deepEqual(errors, []);
      console.log(`PASS blues return, fixed melody, saved A/B playback and layout at ${width}`);
      await context.close();
    }
    console.log(JSON.stringify(renders));
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
