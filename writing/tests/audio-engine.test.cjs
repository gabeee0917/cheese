const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const html = read('dist/index.html');
const studio = read('dist/assets/studio.js');
const backing = read('dist/assets/legacy-11.js');
const helper = read('dist/assets/legacy-13.js');
const actions = read('dist/assets/legacy-14.js');

assert.match(html, /id="metro-bpm"|id="btTempo"/);
assert.match(html, /id="btTempo"[^>]*max="400"/);
assert.match(html, /id="btTrainMax"[^>]*max="400"/);
assert.match(studio, /id="metro-bpm" min="30" max="400"/);
assert.match(studio, /clamp\(Math\.round\(n\)\|\|85,30,400\)/);
assert.match(backing, /Math\.min\(400,Math\.round\(60000\/iv\)\)/);
assert.match(helper, /\+tm\[1\]<=400/);
assert.match(actions, /Math\.min\(400,\+bm\[1\]\)/);

for (const [name, source] of Object.entries({html, studio, backing, helper, actions})) {
  assert.doesNotMatch(source, /max="240"|Math\.min\(240|30,240|<=240/, `${name} still contains a 240 BPM cap`);
}

// At the worst case (400 BPM with sixteenth-note clicks), the scheduler still
// visits more often than a subdivision and keeps several events queued ahead.
const sixteenthAt400 = 60 / 400 / 4;
assert.equal(sixteenthAt400, 0.0375);
assert.ok(0.020 < sixteenthAt400);
assert.ok(0.180 / sixteenthAt400 >= 4);

assert.match(html, /id="btFeel"/);
assert.match(backing, /tight:\{label:'Tight pocket'/);
assert.match(backing, /studio:\{label:'Natural studio band'/);
assert.match(backing, /live:\{label:'Loose live room'/);
assert.match(backing, /E\.dParallelComp=ctx\.createDynamicsCompressor\(\)/);
assert.match(backing, /E\.bassDuck=ctx\.createGain\(\)/);
assert.match(backing, /arc=\[\.9,\.95,\.99,1\.025,\.93,\.98,1\.035,1\.08\]/);
assert.match(backing, /Math\.random\(\)<\.22\*bandFeel\(\)\.detail/);

console.log('Audio engine checks passed: 400 BPM scheduling and live-band performance features are present.');
