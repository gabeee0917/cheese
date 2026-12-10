// The requested tonal arrival precedes transition-score bonuses; open/modal settings retain their scoring.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const E=require('./harm/ending-policy.js');
const opts=(melody=60,extra={})=>({key:0,mode:'major',melody,pitches:[0,4,7],...extra});
test('A supported tonic triad can close on 1, 3 or 5, including colour chords',()=>{
 for(const melody of [60,64,67])for(const pitches of [[0,4,7],[0,4,7,11],[0,2,4,7,9]])
  assert.equal(E.rank({r:0},opts(melody,{pitches})),2);
});
test('Amazing Grace: D over G/B is a supported inverted home arrival',()=>{
 assert.equal(E.rank({r:7,b:11},{key:7,mode:'major',melody:74,pitches:[7,11,2]}),2);
});
test('Minor tonic arrivals retain the minor third',()=>{
 for(const melody of [69,72,76])assert.equal(E.rank({r:9},{key:9,mode:'minor',melody,pitches:[9,0,4,7]}),2);
 assert.equal(E.rank({r:9},{key:9,mode:'minor',melody:69,pitches:[9,1,4]}),0);
});
test('Ode to Joy: an ending on 2 can arrive on the compatible dominant',()=>{
 assert.equal(E.rank({r:2},{key:7,mode:'major',melody:69,pitches:[2,6,9]}),1);
 assert.equal(E.rank({r:7},{key:7,mode:'major',melody:69,pitches:[7,11,2,9]}),0);
});
test('Leading-tone and dominant-root endings can use a major dominant',()=>{
 for(const melody of [67,71,74])assert.equal(E.rank({r:7},opts(melody,{pitches:[7,11,2,5]})),1);
 assert.equal(E.rank({r:7},opts(65,{pitches:[7,11,2,5]})),0);
 assert.equal(E.rank({r:7},opts(74,{pitches:[7,10,2]})),0);
});
test('Suspended, diminished, augmented and dominant-tonic colours are not relabelled as plain tonic arrivals',()=>{
 for(const pitches of [[0,2,7],[0,5,7],[0,3,6],[0,4,8],[0,4,7,10]])
  assert.equal(E.rank({r:0},opts(60,{pitches})),0);
});
test('An outside bass note does not masquerade as a tonic-triad arrival',()=>{
 assert.equal(E.rank({r:0,b:10},opts()),0);
 assert.equal(E.rank({r:0,b:4},opts()),2);assert.equal(E.rank({r:0,b:7},opts()),2);
});
test('A requested home destination beats an arbitrarily larger local path score',()=>{
 const home={j:0,f:0,s:-100,tier:2},away={j:1,f:1,s:1000,tier:0};
 assert.strictEqual(E.select([away,home],1),home);
});
test('Style diversity and then path score choose between equally compatible endings',()=>{
 const wanted={j:0,f:1,s:10,tier:2},other={j:1,f:0,s:100,tier:2},better={j:2,f:1,s:20,tier:2};
 assert.strictEqual(E.select([other,wanted],1),wanted);assert.strictEqual(E.select([wanted,better,other],1),better);
});
test('When home is unavailable, use an available dominant before less directed candidates',()=>{
 const dom={j:0,f:0,s:-20,tier:1},other={j:1,f:1,s:100,tier:0};assert.strictEqual(E.select([other,dom],1),dom);
});
test('Unsupported tonal endings retain existing style/score fallback without inventing a chord',()=>{
 const a={j:0,f:0,s:90,tier:0},b={j:1,f:1,s:10,tier:0};assert.strictEqual(E.select([a,b],1),b);
 assert.equal(E.select([],0),null);assert.equal(E.rank(null,opts()),0);
});
test('Open and modal profiles bypass the new tonal priority',()=>{
 assert.equal(E.rank({r:0},opts(60,{open:true})),0);
 for(const mode of ['dorian','phrygian','lydian','mixolydian'])assert.equal(E.rank({r:0},opts(60,{mode})),0);
});
test('An unpitched final event is not mistaken for a melodic home arrival',()=>{
 assert.equal(E.rank({r:0},opts(60,{unpitched:true})),0);
});
test('Tonal ranking transposes without melody, key or song-name special cases',()=>{
 for(let shift=-12;shift<12;shift++){
  assert.equal(E.rank({r:shift},opts(60+shift,{key:shift,pitches:[shift,shift+4,shift+7]})),2);
 }
});
test('Ranking and selection retain all original input fields',()=>{
 const ch=Object.freeze({r:0,b:4,future:'keep'}),o=Object.freeze(opts()),a=Object.freeze({f:0,s:1,tier:2,future:'keep'});
 E.rank(ch,o);assert.strictEqual(E.select(Object.freeze([a]),0),a);assert.equal(ch.future,'keep');
});
test('Actual template guard refuses to replace a supported home ending with a weaker one',()=>{
 const source=fs.readFileSync('harm/harmony.js','utf8'),ctx=vm.createContext({window:{GuitarLabEndingPolicy:E},
  hzKey:()=>({K:0,mode:'major'}),hzModal:()=> 'major',hzOpenEnd:()=>false,
  pcsOf:(r,q)=>(q==='maj'?[0,4,7]:[0,3,7,10]).map(x=>(r+x)%12)});
 for(const name of ['hzEndingTier','hzKeepsEnding','hzBestEndings'])vm.runInContext(source.split('\n').find(l=>l.startsWith('function '+name+'(')),ctx);
 const option=(r,q)=>({slots:[{ch:{r,q}}],segs:[{notes:[{m:60}]}]}),home=option(0,'maj'),away=option(9,'m7');
 assert.equal(ctx.hzKeepsEnding(away,home),false);assert.equal(ctx.hzKeepsEnding(home,home),true);
 const original=[away,home];assert.strictEqual(ctx.hzBestEndings(original)[0],home);assert.equal(original.length,2);
 const muted=option(0,'maj');muted.segs[0].notes[0].x={perc:'slap'};assert.equal(ctx.hzEndingTier(muted.slots[0].ch,muted.segs[0],0,'major'),0);
 ctx.hzOpenEnd=()=>true;assert.equal(ctx.hzKeepsEnding(away,home),true);
 assert.strictEqual(ctx.hzBestEndings(original),original);
});
test('Built module is loaded before selection and all three automatic template routes check the ending',()=>{
 const html=fs.readFileSync('current.html','utf8'),p=html.indexOf('data-source="assets/ending-policy.js"');
 assert.ok(p>=0&&p<html.indexOf('data-source="assets/legacy-6.js"'));
 assert.ok(html.includes('GuitarLabEndingPolicy.select(terminal,want)'));
 for(const candidate of ['wb','cl','sq'])assert.ok(html.includes('hzKeepsEnding('+candidate+',out[0])'));
});
