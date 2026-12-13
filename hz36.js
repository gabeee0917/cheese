// Source versions are fixed benchmarks; choosing harmony must not rewrite their modal/chromatic melody.
const test=require('node:test'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const bank=require('./harm/fixtures/familiar-melodies.json').melodies,{segment}=require('./harm/rhythm-grid.js');
const shanty=bank.find(m=>m.id==='drunken-sailor-terry-verse'),green=bank.find(m=>m.id==='greensleeves-fontaine-verse');
const timeline=m=>{let t=m.lead;return m.notes.map(n=>{const start=t;t+=n.len+(n.gap||0);return {m:n.m,t:start,end:t,len:n.len}})};
test('Terry verse: the repeated figure and Dorian sixth retain the score pitches and subdivisions',()=>{
 assert.equal(shanty.mode,'dorian');assert.equal(shanty.key,2);assert.deepEqual(shanty.ts,[2,4]);assert.equal(shanty.lead,0);
 assert.equal(shanty.notes.length,36);assert.deepEqual(shanty.notes.slice(0,6).map(n=>n.len),[.5,.25,.25,.5,.25,.25]);
 const sixth=timeline(shanty)[27];assert.deepEqual(sixth,{m:71,t:10.5,end:11,len:.5});
 assert.deepEqual(timeline(shanty).slice(-2).map(n=>[n.m,n.t,n.len]),[[62,14,1],[62,15,1]]);
 assert.ok(shanty.notes.every(n=>!n.conn&&!n.tie&&!n.gap&&!n.acc));
});
test('The 2/4 shanty uses identical bar/two-beat boundaries without changing any attacks',()=>{
 for(const mode of ['bar','beat2'])assert.deepEqual(segment(shanty.notes,{mode,lead:0,barBeats:2}).map(s=>s.beat),[0,2,4,6,8,10,12,14]);
 assert.deepEqual(shanty.phraseEnds,[4,8,12,16]);
});
test('Fontaine verse: written F, G, F-sharp and G-sharp coexist in the same A-minor melody',()=>{
 assert.equal(green.key,9);assert.equal(green.mode,'minor');assert.equal(green.notes.length,38);
 for(const pitch of [66,67,68,77])assert.ok(green.notes.some(n=>n.m===pitch));
 assert.deepEqual(green.notes.slice(30,36).map(n=>[n.m,n.len]),[[72,1.5],[71,.5],[69,1],[68,1.5],[66,.5],[68,1]]);
 assert.deepEqual(green.notes.slice(-2),[{m:69,len:3},{m:69,len:3}]);
});
test('Greensleeves keeps its written pickup, phrase join and separate final dotted-half attacks',()=>{
 assert.deepEqual(green.ts,[3,4]);assert.equal(green.lead,2);assert.deepEqual(green.phraseEnds,[26,51]);
 const times=timeline(green);assert.deepEqual(times[0],{m:69,t:2,end:3,len:1});
 assert.deepEqual(times[18],{m:64,t:24,end:26,len:2});assert.deepEqual(times[19],{m:69,t:26,end:27,len:1});
 assert.deepEqual(times.slice(-2).map(n=>n.t),[45,48]);assert.equal(times.at(-1).end,51);
 assert.ok(green.notes.every(n=>!n.conn&&!n.tie&&!n.gap&&!n.acc));
});
test('The earlier three source-verified melodies retain every musical event and profile',()=>{
 const hashes={
  'ode-to-joy-chubb-opening':'b9c37b558d2950a1f78ad5ad1d4f622f5c57036596c24fbc871fc2c275cda1ba',
  'amazing-grace-new-britain-dunlop':'259e7544ce24fe07f83d372e9c83fa1b32f371e29e64127675543c0df1fc152b',
  'jingle-bells-maddock-verse':'258ff9ed06023fd1afd6da6630a918ac74a250a64729a38d6e1f668c4acf4897'};
 for(const [id,expected]of Object.entries(hashes)){const m=bank.find(m=>m.id===id);
  const musical={key:m.key,mode:m.mode,ts:m.ts,lead:m.lead,phraseEnds:m.phraseEnds,notes:m.notes};
  assert.equal(crypto.createHash('sha256').update(JSON.stringify(musical)).digest('hex'),expected);
 }
});
