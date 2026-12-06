const assert = require('node:assert/strict');
const M = require('../dist/assets/fret-explorer-model.js');
for (let root=0; root<12; root++) {
  for (const [suffix,,tones] of M.CHORDS) {
    const a=M.analyze(tones.map(t=>48+root+t),root);
    assert(a.matches.some(c=>c.r===root&&c.suffix===suffix&&c.exact));
  }
}
const six=M.analyze([42,45,50,57,59,64],2);
assert(six.matches.some(c=>c.symbol==='D6/9/F♯'&&c.exact));
assert.equal(six.bass,6);
assert.equal(six.root,2);
assert(M.analyze([43,53,57,60],7).matches.some(c=>c.symbol==='G9sus4'&&c.missing.includes(2)));
assert(M.analyze([50,56,61,64,68],1).matches.some(c=>c.symbol==='C♯m/D'&&c.pedal));
assert.equal(M.interval(60,63).name,'Minor third');
assert.equal(M.interval(60,75).name,'Minor third + 1 octave');
assert.equal(M.interval(75,60).direction,'down');
assert.equal(M.interval(60,84).name,'2 octaves');
assert.deepEqual(M.analyze([]).matches,[]);
assert(M.analyze([48,51],0).matches.every(c=>c.exact));
for(const s of six.scales) assert(six.pcs.every(p=>s.ints.includes(M.mod(p-s.r))));
// The learning browser must enumerate, not rank away, possible completions.
const natural={C:0,D:2,E:4,F:5,G:7,A:9,B:11};
const pitch=label=>M.mod(natural[label[0]]+[...label.slice(1)].reduce((n,c)=>n+(c==='♯'?1:c==='♭'?-1:0),0));
for(let root=0;root<12;root++){
 for(let index=0;index<M.CHORDS.length;index++){
  const [, ,ints]=M.CHORDS[index],tones=M.chordTones(root,index);
  assert.equal(tones.length,ints.length);
  tones.forEach((t,i)=>{
   assert.equal(pitch(t.name),M.mod(root+ints[i]),`spelling ${M.N[root]} ${M.CHORDS[index][0]} ${t.degree}`);
   assert(M.ROLE_NAMES[t.degree],`missing role name ${t.degree}`);
  });
 }
 for(const [name,ints] of M.SCALES){
  const tones=M.scaleTones(root,name);
  assert.equal(tones.length,ints.length);
  tones.forEach((t,i)=>assert.equal(pitch(t.name),M.mod(root+ints[i])));
 }
 const all=M.catalogue([48+root],root);
 const expected=M.CHORDS.reduce((n,c)=>n+c[2].length,0);
 assert.equal(all.length,expected,'a single note must expose every containing formula in all roots');
 assert(all.every(c=>c.formula.includes(root)&&!c.pedal));
 assert.equal(new Set(all.map(c=>c.id)).size,all.length);
 const rel=M.relationships(root);
 assert.equal(rel.length,12);
 assert.deepEqual(new Set(rel.map(r=>r.r)),new Set(Array.from({length:12},(_,i)=>i)));
 for(const row of rel)for(const c of row.examples)assert(M.chordTones(c.r,c.index).some(t=>t.pc===root&&t.degree===c.degree));
}
for(let p=0;p<12;p++)for(let q=p+1;q<12;q++){
 const result=M.catalogue([48+p,48+q]);
 const expected=[];
 for(let r=0;r<12;r++)M.CHORDS.forEach((c,i)=>{
  if([p,q].every(n=>c[2].some(t=>M.mod(r+t)===n)))expected.push(r+':'+i);
 });
 assert.deepEqual(new Set(result.map(c=>c.id)),new Set(expected));
 assert(result.every(c=>!c.pedal),'two notes must not invent an upper chord and pedal bass');
}
const cMinor=M.catalogue([48,51],0).find(c=>c.r===0&&c.suffix==='m');
assert.deepEqual(cMinor.missing.map(t=>t.name),['G']);
assert.equal(M.spellDegree(1,'3'),'E♯');
assert.equal(M.spellDegree(3,'♭♭7'),'D♭♭');
assert.equal(M.spellDegree(8,'♯5'),'E');
assert(M.catalogue([50,56,61,64,68],1).some(c=>c.symbol==='C♯m/D'&&c.pedal));
assert(!M.catalogue([50,56,61,62,64,68],1).some(c=>c.symbol==='C♯m/D'&&c.pedal),'a repeated non-chord bass above is not just a separate bass voice');
assert.deepEqual(M.catalogue([]),[]);
assert.deepEqual(M.catalogue(Array.from({length:12},(_,i)=>48+i)),[]);
console.log('PASS all chord templates and scale spellings in 12 roots; exhaustive single-note and dyad completions; pedal constraints; note roles; compound intervals');
