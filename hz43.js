// Compare written breaths through the built app and its real sample player.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');
const {renderPhrase, scoreReference, phraseJoins} = require('./hz42.js');

const bank = require('./harm/fixtures/familiar-melodies.json').melodies;
const config = process.env.HZ43_SCORE_REFERENCE;
const scores = config && JSON.parse(fs.readFileSync(config, 'utf8'));
const jingle = {...bank.find(m => m.id === 'jingle-bells-maddock-verse'), pauses: [[5, 5.5]], ...scores?.maddock};
const styles = ['diatonic', 'borrowed', 'chromatic', 'jazz', 'pedal'];
const viewKey = 'guitarlab-hz-view';
const oldView = {tone: 'clean', strum: 'pluck', ringAll: false, legacyView: {keep: true}};
const seed = {...JSON.parse(fs.readFileSync('ds-seed.json', 'utf8')), [viewKey]: JSON.stringify(oldView)};
const mix = {sampleRate: 44100, deterministic: true, chordGain: .7};
const epsilon = 1e-6;

async function load(page, melody, custom = false) {
  await page.evaluate(({melody, custom}) => {
    const debug = GuitarLabHzDebug();
    const {hz} = debug;
    hz.lock = false;
    if (custom) {
      const strings = [40, 45, 50, 55, 59, 64];
      hz.notes = melody.notes.map(note => {
        const s = note.m >= 64 ? 5 : note.m >= 59 ? 4 : 3;
        return {...note, s, f: note.m - strings[s]};
      });
      hz.lead = melody.lead;
      hz.ts = melody.ts;
      hz.example = null;
      document.getElementById('hzKey').value = String(melody.key);
      document.getElementById('hzMode').value = melody.mode;
    } else GuitarLabHzExamples.load(melody.id);
    for (const [id, value] of Object.entries({hzBpm: '80', hzRhythm: 'beat2bar', hzVocab: 'sevenths', hzEnding: 'home', hzPos: 'any'})) {
      document.getElementById(id).value = value;
    }
    document.getElementById('hzOpen').checked = true;
    Object.assign(hz, {arr: 'smart', voice: 'top', style: 'diatonic'});
    Object.assign(hz.view, {ringAll: false, strum: 'pluck', tone: 'clean', speed: 1, chordGain: .7});
    debug.compute();
  }, {melody, custom});
}

const chordEvents = c => c.notes.filter(n => n.chord);
const authoredEvents = c => c.notes.filter(n => !n.chord);
const during = (c, [from, to]) => chordEvents(c).filter(n => n.t < to - epsilon && n.t + n.d > from + epsilon);
const store = page => page.evaluate(() => Object.fromEntries(Object.entries(localStorage)));
const getCreation = page => page.evaluate(() => GuitarLabSongflow.creation('full'));
const view = page => page.evaluate(key => JSON.parse(localStorage.getItem(key)), viewKey);

async function take(page, release) {
  return page.evaluate(release => {
    const d = GuitarLabHzDebug();
    d.hz.view.chordRests = release;
    d.ensure(d.opt);
    const spans = d.opt.slots.flatMap(slot => slot.shapes.filter(Boolean).map(shape => {
      const frets = shape.frets.filter(f => f > 0);
      return frets.length ? Math.max(...frets) - Math.min(...frets) : 0;
    }));
    return {
      creation: GuitarLabSongflow.creation('full'),
      slots: d.opt.segs.map(({beat}, i) => {
        const {r, q, b} = d.opt.slots[i].ch;
        return [beat, r, q, b ?? r];
      }),
      maxFretSpan: Math.max(0, ...spans)
    };
  }, release);
}

function checkWritten(c, melody) {
  let time = melody.lead;
  const expected = melody.notes.map(note => {
    const event = [note.m, time, note.len, note.vel ?? .82, note.acc || 0];
    time += note.len + (note.gap || 0);
    return event;
  });
  assert.deepEqual(authoredEvents(c).map(n => [c.tuning[n.s] + c.capo + n.f, n.t, n.d, n.v, n.x.acc || 0]), expected);
  assert.equal(c.bpm, 80);
  assert.equal(c.tone, 'clean');
}

function windows(melody) {
  return {...mix, windows: melody.pauses.map(([a, b]) => [(a + b) / 2, b])};
}

async function compare(page, melody, style, render) {
  const old = await take(page, false);
  const released = await take(page, true);
  checkWritten(old.creation, melody);
  assert.deepEqual(authoredEvents(released.creation), authoredEvents(old.creation));
  assert.deepEqual(released.slots, old.slots);
  assert.equal(released.maxFretSpan, old.maxFretSpan);
  assert.ok(chordEvents(released.creation).length, melody.id + ' ' + style + ' has accompaniment');
  assert.ok(old.maxFretSpan <= 4);
  const carries = melody.pauses.map(gap => during(old.creation, gap).length);
  assert.deepEqual(melody.pauses.map(gap => during(released.creation, gap).length), melody.pauses.map(() => 0));
  const returns = melody.pauses.map(([, b]) => chordEvents(released.creation).filter(n => n.t === b).length);
  if (style === 'diatonic') assert.ok(carries[0] && returns[0], melody.id + ' releases and re-enters');
  const audio = render ? await renderPhrase(page, old.creation, windows(melody)) : null;
  const releasedAudio = render ? await renderPhrase(page, released.creation, windows(melody)) : null;
  if (audio) {
    for (const result of [audio, releasedAudio]) assert.ok(result.peak > 1e-5 && result.nonfinite === 0);
    if (style === 'diatonic') assert.ok(releasedAudio.windows[0] < audio.windows[0], 'The app render leaves more space in the rest');
  }
  return {melody: melody.id, style, carries, returns, slots: old.slots, maxFretSpan: old.maxFretSpan, audio, releasedAudio,
    joins: phraseJoins(released.creation, melody.phraseEnds)};
}

async function compareReference(page, melody) {
  const fixed = scoreReference(await getCreation(page), melody.voices);
  const carries = melody.pauses.map(gap => during(fixed, gap).length);
  assert.equal(carries[0] > 0, melody.id === jingle.id);
  const audio = await renderPhrase(page, fixed, windows(melody));
  assert.ok(audio.nonfinite === 0 && audio.peak > 1e-5);
  return {melody: melody.id, carries, audio, joins: phraseJoins(fixed, melody.phraseEnds)};
}

async function checkRegression(page) {
  const melody = {lead: 0, ts: [4, 4], key: 0, mode: 'major', notes: [{m: 64, len: 1}, {m: 62, len: 1, acc: 2}, {m: 60, len: 2}]};
  await load(page, melody, true);
  const old = (await take(page, false)).creation;
  assert.deepEqual((await take(page, true)).creation, old);
  checkWritten(old, melody);

  // A same-pitch tie in an older line may explicitly span a nominal gap.
  melody.notes.splice(1, 1, {m: 62, len: .5, gap: .5, conn: 'tie', acc: 2}, {m: 62, len: .5});
  await load(page, melody, true);
  const tied = (await take(page, false)).creation;
  assert.deepEqual((await take(page, true)).creation, tied);
  assert.equal(authoredEvents(tied)[1].d, 1.5);

  const fixture = {...old, bpm: 160, notes: [
    {id: 'bass', s: 0, f: 3, t: 0, d: .0625, v: .5, x: {strum: 'arpU'}, chord: true},
    {id: 'treble', s: 5, f: 3, t: 0, d: .0625, v: .5, x: {strum: 'arpU'}, chord: true}
  ]};
  const ordinary = await renderPhrase(page, fixture, {...mix, captureAttacks: true});
  for (const n of fixture.notes) n.x.cutAtRest = true;
  const released = await renderPhrase(page, fixture, {...mix, captureAttacks: true});
  assert.deepEqual(ordinary.attacks, [.05, .125]);
  assert.deepEqual(released.attacks, [.05]);
  return {ordinaryRollAttacks: ordinary.attacks, releasedRollAttacks: released.attacks, cutoff: .05 + .0625 * 60 / fixture.bpm};
}

async function checkComparison(page) {
  await load(page, jingle);
  await page.locator('#hzIdeas').evaluate(element => { element.open = true; });
  await page.locator('#hzIdTabs [data-k="ver"]').press('Enter');
  for (const style of ['diatonic', 'jazz']) {
    await page.evaluate(style => {
      const d = GuitarLabHzDebug(); d.hz.style = style; d.compute();
    }, style);
    await page.getByRole('button', {name: '+ Save as a new version', exact: true}).click();
  }
  const before = await store(page);
  await page.evaluate(() => {
    const play = GuitarLabVault.playExt;
    GuitarLabVault.playExt = (c, options) => { window.breathPreview = c; return play(c, options); };
  });
  await page.click('#hzVerHear');
  await page.waitForFunction(() => GuitarLabVault.isPlayingExt());
  const {creation, offset} = await page.evaluate(() => ({creation: window.breathPreview, offset: GuitarLabHzDebug().hz.verPreview.pair.offset}));
  const [a, b] = jingle.pauses[0];
  assert.deepEqual([during(creation, [a, b]), during(creation, [a + offset, b + offset])], [[], []]);
  assert.ok(chordEvents(creation).some(n => n.t === b));
  assert.ok(chordEvents(creation).some(n => n.t === b + offset));
  await page.getByRole('button', {name: '■ Stop comparison', exact: true}).click();
  assert.deepEqual(await store(page), before);

  await page.locator('#hzEdMode [data-k="full"]').click();
  await page.locator('#hzEdPlay').click();
  await page.waitForFunction(() => GuitarLabVault.isPlayingExt());
  assert.equal(during(await page.evaluate(() => window.breathPreview), [a, b]).length, 0);
  await page.locator('#hzEdPlay').click();
}

(async () => {
  const browser = await chromium.launch({args: ['--autoplay-policy=no-user-gesture-required']});
  const comparisons = [], references = [];
  let regression;
  try {
    for (const width of [390, 1440]) {
      const context = await browser.newContext({viewport: {width, height: 900}});
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      // Seed from a separate document on the app's test origin (as hz40 does), so a reload can never reseed it.
      const origin = 'http://127.0.0.1', site = origin + '/current.html', setup = origin + '/seed';
      await context.route(setup, r => r.fulfill({contentType: 'text/html', body: '<!doctype html><title>Set up test storage</title>'}));
      await context.route(site, r => r.fulfill({contentType: 'text/html; charset=utf-8', path: path.resolve('current.html')}));
      await page.goto(setup);
      await page.evaluate(seed => { for (const [key, value] of Object.entries(seed)) localStorage.setItem(key, value); }, seed);
      const open = async () => {
        await page.waitForFunction(() => window.GuitarLabHzExamples);
        await page.evaluate(() => document.querySelector('[data-tab=harmonizer]').click());
        await page.locator('#hzEdMore > summary').click();
      };
      await page.goto(site);
      await open();
      const control = page.getByRole('checkbox', {name: 'Release chords at rests'});
      assert.equal(await control.isChecked(), false);
      assert.deepEqual(await view(page), oldView);
      const initial = await store(page);
      await control.check();
      const changed = await view(page);
      assert.equal(changed.chordRests, true);
      for (const [key, value] of Object.entries(oldView)) assert.deepEqual(changed[key], value);
      assert.deepEqual(await store(page), {...initial, [viewKey]: JSON.stringify(changed)});
      await page.reload();
      await open();
      assert.equal(await control.isChecked(), true);
      const box = await control.boundingBox();
      assert.ok(box && box.x >= 0 && box.x + box.width <= width);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await page.locator('#hzEdMore > summary').click();
      await checkComparison(page);

      if (width === 1440) {
        for (const melody of [jingle, ...(scores ? [scores.dunlop] : [])]) {
          await load(page, melody, melody !== jingle);
          const before = await store(page);
          const rendered = [];
          for (const style of scores ? styles : ['diatonic', 'jazz']) {
            await page.locator('#hzResults .hzTab').filter({has: page.getByText(style[0].toUpperCase() + style.slice(1), {exact: true})}).click();
            rendered.push(await compare(page, melody, style, true));
            if (style === 'diatonic' && melody.voices) references.push(await compareReference(page, melody));
          }
          assert.ok(new Set(rendered.map(t => JSON.stringify(t.slots))).size >= (scores ? 3 : 2));
          await page.locator('#hzResults .hzTab').filter({has: page.getByText('Diatonic', {exact: true})}).click();
          await page.getByRole('button', {name: 'Another option ›', exact: true}).click();
          const alternative = await compare(page, melody, 'diatonic alternative', true);
          assert.notDeepEqual(alternative.slots, rendered[0].slots);
          comparisons.push(...rendered, alternative);
          assert.deepEqual(await store(page), before);
        }
        regression = await checkRegression(page);
      }
      assert.deepEqual(errors, []);
      console.log(`PASS rest preference, old saves, ordinary and A/B playback and layout at ${width}`);
      await context.close();
    }
    console.log(JSON.stringify({comparisons, references, regression}, null, 2));
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode = 1; });
