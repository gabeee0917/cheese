const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const source=fs.readFileSync('dist/assets/studio.js','utf8');
const mod=(n,m=12)=>(n%m+m)%m;
const ctx={W:{},mod,Float32Array,Math};
vm.createContext(ctx);
vm.runInContext(source.slice(source.indexOf('const KEYS='),source.indexOf('if(!KEYS.includes')),ctx);
const M=ctx.W.GuitarLabMusic;
let checks=0;
const pitchOf=name=>{const natural={C:0,D:2,E:4,F:5,G:7,A:9,B:11};return mod(natural[name[0]]+[...name.slice(1)].reduce((n,c)=>n+(c==='♯'?1:c==='♭'?-1:0),0));};
for(const key of M.KEYS)for(const [id,scale] of Object.entries(M.SCALES)){
 const notes=M.scaleNotes(key,id);
 assert.equal(notes.length,scale.steps.length);
 notes.forEach((note,i)=>{assert.equal(pitchOf(note),mod(M.rootPc(key)+scale.steps[i]),`${key} ${id}: ${note}`);checks++;});
 const chords=M.diatonic(key,id);
 assert.equal(chords.length,scale.steps.length===7?7:0);
 for(const chord of chords){assert.equal(new Set(chord.pcs).size,3);assert.deepEqual(Array.from(chord.notes,pitchOf),Array.from(chord.pcs));checks++;}
}
assert.deepEqual(Array.from(M.scaleNotes('F♯','major')),['F♯','G♯','A♯','B','C♯','D♯','E♯']);
assert.equal(M.diatonic('C','harmonic')[4].name,'G');
assert.equal(M.diatonic('C','harmonic')[6].name,'B°');
assert.equal(M.diatonic('C','minor')[4].name,'Gm');
assert.equal(M.diatonic('C','major')[6].name,'B°');
assert.equal(M.spelledPitch(60,'B♯'),'B♯3');
assert.equal(M.spelledPitch(59,'C♭'),'C♭4');
assert.equal(M.spelledPitch(65,'E♯'),'E♯4');
const pitchSource=source.slice(source.indexOf('function detectPitch('),source.indexOf('W.GuitarLabPitch='));
vm.runInContext(pitchSource,ctx);
for(const rate of [44100,48000])for(const f of [55,65.406,73.416,82.407,110,146.832,195.998,246.942,329.628,440,659.255]){
 const wave=Float32Array.from({length:4096},(_,i)=>.3*Math.sin(2*Math.PI*f*i/rate)+.08*Math.sin(4*Math.PI*f*i/rate));
 const result=ctx.detectPitch(wave,rate);
 assert.ok(result,`Pitch detection failed at ${f} Hz`);
 const cents=1200*Math.log2(result/f);
 assert.ok(Math.abs(cents)<3,`${f} Hz at ${rate}: error ${cents.toFixed(2)} cents`);checks++;
}
assert.equal(ctx.detectPitch(new Float32Array(4096),48000),null);
vm.runInContext(source.slice(source.indexOf('function validBackup('),source.indexOf('async function exportBackup(')),ctx);
assert.throws(()=>ctx.validBackup({}),/backup/);
assert.throws(()=>ctx.validBackup({app:'Guitar Lab Studio',version:1,studio:{notes:[],sessions:[{id:'x',title:'bad',minutes:-1,date:new Date().toISOString()}]}}),/invalid session/);
const sample={app:'Guitar Lab Studio',version:1,studio:{notes:[{id:'x',title:'Idea',body:'C F G',date:new Date().toISOString()}],sessions:[]}};
assert.equal(ctx.validBackup(sample),sample);
console.log(`PASS: ${checks} scale-spelling, chord-tone and pitch-detection cases; enharmonic octaves; backup validation.`);
