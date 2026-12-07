'use strict';

const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const VF=require('../dist/assets/voicing-finder.js');

function expect(input,expected){
  const actual=VF.parseChordSymbol(input);
  assert.equal(actual.ok,true,`${input}: ${actual.error||'did not parse'}`);
  for(const [key,value] of Object.entries(expected))assert.equal(actual[key],value,`${input}: unexpected ${key}`);
  return actual;
}

expect('D6add9/F#',{r:2,q:'6/9',bass:6,canonical:'D6/9/F♯'});
expect('D6 add9 over F sharp',{r:2,q:'6/9',bass:6,canonical:'D6/9/F♯'});
expect('D six add nine over F sharp',{r:2,q:'6/9',bass:6,canonical:'D6/9/F♯'});
expect('D6/9',{r:2,q:'6/9',bass:null,canonical:'D6/9'});
expect('Cmaj9/G',{r:0,q:'maj9',bass:7,canonical:'Cmaj9/G'});
expect('Bb7#9',{r:10,q:'7#9',bass:null,canonical:'B♭7♯9'});
expect('F#m11',{r:6,q:'m11',bass:null,canonical:'F♯m11'});
expect('C/E',{r:0,q:'maj',bass:4,canonical:'C/E'});
expect('B half diminished 7 over D',{r:11,q:'m7b5',bass:2,canonical:'Bm7♭5/D'});
expect('E minor seven',{r:4,q:'m7',bass:null,canonical:'Em7'});

assert.equal(VF.parseNote('G flat'),6);
assert.equal(VF.parseNote('E#'),5);
assert.equal(VF.parseNote('H'),null);
assert.equal(VF.parseChordSymbol('not a chord').ok,false);
assert.match(VF.parseChordSymbol('Cmaj15').error,/not/i);

const html=fs.readFileSync(path.join(__dirname,'../dist/index.html'),'utf8');
assert.match(html,/id="exSymbol"/);
assert.match(html,/id="exBass"/);
assert.match(html,/data-chord-symbol="D6add9\/F#"/);
assert.ok(html.indexOf('assets/voicing-finder.js')<html.indexOf('assets/legacy-4.js'),'parser must load before explorer');

const explorer=fs.readFileSync(path.join(__dirname,'../dist/assets/legacy-4.js'),'utf8');
assert.match(explorer,/info\.bass===bassPc/);
assert.match(explorer,/bass check:/i);
assert.match(explorer,/SpeechRecognition/);

console.log('PASS voicing finder parser, slash-bass UI, and integration checks');
