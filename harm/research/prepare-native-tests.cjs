/* Synthetic audio for ap2, mt1 and hz15. No recording is needed on a fresh
   checkout. All WAVs stay local and existing files are never replaced. */
const fs = require('node:fs');
const path = require('node:path');
const rate = 48000;
const directory = path.resolve(__dirname, '../../testdata');
const arg = process.argv.find(x => x.startsWith('--output='));

function prepare(file, seconds, sample) {
  if (fs.existsSync(file)) return;
  const frames = rate * seconds, b = Buffer.alloc(44 + frames * 2);
  b.write('RIFF', 0);
  b.writeUInt32LE(b.length - 8, 4);
  b.write('WAVEfmt ', 8);
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(1, 22);
  b.writeUInt32LE(rate, 24);
  b.writeUInt32LE(rate * 2, 28);
  b.writeUInt16LE(2, 32);
  b.writeUInt16LE(16, 34);
  b.write('data', 36);
  b.writeUInt32LE(frames * 2, 40);
  for (let i = 0; i < frames; i++) {
    b.writeInt16LE(Math.round(sample(i / rate) * 32767), 44 + i * 2);
  }
  fs.mkdirSync(path.dirname(file), {recursive: true});
  try {
    fs.writeFileSync(file, b, {flag: 'wx'});
    console.log('Prepared synthetic ' + path.basename(file));
  } catch (e) {
    if (e.code !== 'EEXIST') throw e;
  }
}

const c3 = 440 * 2 ** ((48 - 69) / 12);
prepare(arg ? path.resolve(arg.slice(9)) : path.join(directory, 'c3pluck.wav'), 12, t => {
  const age = t % 1.5, env = Math.min(1, age / .008) * Math.exp(-age);
  return env * (.36 * Math.sin(2 * Math.PI * c3 * t) + .12 * Math.sin(4 * Math.PI * c3 * t)
    + .06 * Math.sin(6 * Math.PI * c3 * t) + .03 * Math.sin(8 * Math.PI * c3 * t));
});

function phrase(sequence, lead, beat, sustain) {
  return time => {
    const t = time - lead, n = Math.floor(t / beat), age = t - n * beat;
    if (n < 0 || n >= sequence.length || age >= sustain) return 0;
    const phase = 2 * Math.PI * 440 * 2 ** ((sequence[n] - 69) / 12) * age;
    const gain = Math.min(1, age / .018, (sustain - age) / .04);
    return gain * (.38 * Math.sin(phase) + .10 * Math.sin(2 * phase) + .04 * Math.sin(3 * phase));
  };
}

// --output is the standalone C3 export. Suite setup also exercises recording
// imports and live pitch capture with a one-bar count-in at 90 BPM.
if (!arg) {
  const melody = [64, 62, 60, 67, 69, 67];
  const bass = Array.from({length: 31}, (_, i) => [48, 55, 52, 55][i % 4]);
  prepare(path.join(directory, 'hum90.wav'), 5, phrase(melody, .10, 60 / 90, .53));
  prepare(path.join(directory, 'hum90_live.wav'), 12, phrase(melody, .15 + 4 * 60 / 90, 60 / 90, .53));
  prepare(path.join(directory, 'backing100.wav'), 20, phrase(bass, 1, 60 / 100, .34));
}
