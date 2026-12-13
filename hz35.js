// Sequence alternatives keep the cadence; initial jazz choices can establish a frame.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const E=require('./harm/ending-policy.js'),source=fs.readFileSync('harm/harmony.js','utf8'),plain=x=>JSON.parse(JSON.stringify(x));
const mod=(x,n=12)=>((x%n)+n)%n,pcs={maj:[0,4,7],maj7:[0,4,7,11],m7:[0,3,7,10],'7':[0,4,7,10]};
function arrival({open=false,key=0,mode='major'}={}){
 const c=vm.createContext({window:{GuitarLabEndingPolicy:E},hzKey:()=>({K:key,mode}),hzModal:()=>mode,hzOpenEnd:()=>open,
  pcsOf:(r,q)=>pcs[q].map(p=>mod(p+r)),hzSameCh:(a,b)=>a.r===b.r&&a.q===b.q});
 for(const name of ['hzEndingTier','hzKeepsEnding'])vm.runInContext(source.split('\n').find(l=>l.startsWith('function '+name+'(')),c);
 vm.runInContext(source.slice(source.indexOf('function hzSequenceArrival('),source.indexOf('function hzSeqOption(')),c);return c;
}
function option(roots,key=0){return {segs:roots.map(()=>({notes:[{m:60+key,len:1,acc:true,future:'retain'}]})),
 slots:roots.map(r=>({ch:{r:mod(r+key),q:r===9?'m7':'maj7'},future:'retain'})),seq:{a:0,b:3,L:3}};}
function freeze(x){if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x)}return x}
test('A third sequential figure may give way to the complete existing closing phrase',()=>{
 const c=arrival(),base=freeze(option([0,7,0,5,0,7,0,2,0])),seq=freeze(option([0,7,0,11,5,11,9,4,9])),before=JSON.stringify([base,seq]);
 const out=c.hzSequenceArrival(seq,base,[0,3,6]);assert.ok(out);assert.equal(out.seq.cadenceAt,6);
 assert.deepEqual(plain(out.slots.slice(0,6)),plain(seq.slots.slice(0,6)));assert.deepEqual(plain(out.slots.slice(6)),plain(base.slots.slice(6)));
 assert.strictEqual(out.segs,seq.segs);assert.equal(JSON.stringify([base,seq]),before);
});
test('With two repetitions, retain the sequential changes before the supported closing chord',()=>{
 const c=arrival(),base=option([0,7,0,5,7,0]),seq=option([0,7,0,11,5,9]),out=c.hzSequenceArrival(seq,base,[0,3]);
 assert.equal(out.seq.cadenceAt,5);assert.deepEqual(plain(out.slots.slice(3,5)),plain(seq.slots.slice(3,5)));assert.equal(out.slots[5].ch.r,0);
});
test('A cadence repair cannot advertise a duplicate as a new sequence route',()=>{
 const c=arrival(),base=option([0,7,0,5,7,0]),seq=option([0,7,0,5,7,9]);assert.equal(c.hzSequenceArrival(seq,base,[0,3]),null);
});
test('An already compatible sequence keeps its own supported ending',()=>{
 const c=arrival(),base=option([0,7,0,5,7,0]),seq=option([0,7,0,11,5,0]);assert.strictEqual(c.hzSequenceArrival(seq,base,[0,3]),seq);
});
test('Open and modal requests retain a complete sequence without imposing a tonal close',()=>{
 for(const settings of [{open:true},{mode:'dorian'}]){const c=arrival(settings),base=option([0,7,0,5,7,0]),seq=option([0,7,0,11,5,9]);
  assert.strictEqual(c.hzSequenceArrival(seq,base,[0,3]),seq)}
});
test('Cadence preservation transposes through every key and leaves melody events intact',()=>{
 for(let key=0;key<12;key++){const c=arrival({key}),base=option([0,7,0,5,7,0],key),seq=option([0,7,0,11,5,9],key),before=JSON.stringify(seq.segs);
  const out=c.hzSequenceArrival(seq,base,[0,3]);assert.equal(out.slots.at(-1).ch.r,key);assert.equal(JSON.stringify(out.segs),before)}
});
function search({onlyApproach=false,open=false}={}){
 const c=vm.createContext({window:{GuitarLabEndingPolicy:E},hzKey:()=>({K:0,mode:'major'}),hzModal:()=> 'major',hzOpenEnd:()=>open,
  $:()=>({value:'sevenths'}),hzScoreContextKey:()=>'',HZ_ROLE_ADJ:{},HZ_INV_W:{},HZ_SUS:new Set(),HZ_ADD9:new Set(),
  hzPool:()=>[{r:0,q:'maj',cat:'diatonic'},{r:5,q:'7',cat:'secondary'}],hzPhraseEnds:()=>new Set(),
  segWeight:(ch,seg,i)=>onlyApproach&&i===0&&ch.r===0?null:{w:ch.r===5?100:1,d:'1'},hzInvVariants:ch=>[ch],
  hzColourAdj:()=>0,hzFrameAdj:()=>0,hzPhraseAdj:()=>0,hzOpenEndAdj:()=>0,hzTransX:()=>0,hzSameCh:(a,b)=>a.r===b.r,
  isDimQ:q=>q==='dim7',mod,pcsOf:(r,q)=>pcs[q].map(p=>mod(p+r))});
 vm.runInContext('let HZ_CC=null;',c);
 for(const name of ['hzEndingTier','hzStableOpening'])vm.runInContext(source.split('\n').find(l=>l.startsWith('function '+name+'(')),c);
 vm.runInContext(source.slice(source.indexOf('function dpRun('),source.indexOf('function kbest(')),c);return c;
}
const segs=[0,1].map(beat=>({beat,beats:1,notes:[{m:60,len:1}]}));
test('The actual path search can keep a supported home ending and a grounded opening together',()=>{
 const c=search(),loose=c.dpRun('jazz',segs,new Map()),framed=c.dpRun('jazz',segs,new Map(),true);
 assert.equal(loose[0].ch.cat,'secondary');assert.equal(framed[0].ch.cat,'diatonic');assert.equal(framed.at(-1).ch.r,0);
});
test('When only approach chords fit the opening, search retains a playable fallback',()=>{
 const c=search({onlyApproach:true}),out=c.dpRun('jazz',segs,new Map(),true);assert.ok(out);assert.equal(out[0].ch.cat,'secondary');assert.equal(out.at(-1).ch.r,0);
});
test('A grounded opening does not force the last chord home when Leave it open is selected',()=>{
 const c=search({open:true}),out=c.dpRun('jazz',segs,new Map(),true);assert.equal(out[0].ch.cat,'diatonic');assert.equal(out.at(-1).ch.r,5);
});
test('The opening choice stays outside the cached weights, so later adventurous routes remain available',()=>{
 const c=search(),first=c.dpRun('jazz',segs,new Map(),true),later=c.dpRun('jazz',segs,new Map());
 assert.equal(first[0].ch.r,0);assert.equal(later[0].ch.r,5);
});
test('Alternative search tries another model when the first sequence is a duplicate',()=>{
 const one=option([0,7,0]),two=option([0,5,0]),candidate=option([0,2,0]);candidate.seq={a:0,b:1};
 const c=vm.createContext({console,kbestCore:()=>[one,two],hzWalkOption:()=>null,hzClicheOption:()=>null,
  hzSeqOption:(style,segs,base)=>base===one?one:candidate,hzKeepsEnding:()=>true,hzBestEndings:x=>x});
 vm.runInContext(source.split('\n').find(l=>l.startsWith('function kbest(')),c);
 const out=c.kbest('diatonic',one.segs,3);assert.equal(out.length,3);assert.strictEqual(out[1],candidate);
});
test('A later sequence model cannot reintroduce an approach opening as the second Jazz choice',()=>{
 const one=option([0,7,0]),two=option([2,7,0]),later=option([5,7,0]),candidate=option([5,2,0]);
 one.slots[0].ch.cat=two.slots[0].ch.cat='diatonic';later.slots[0].ch.cat=candidate.slots[0].ch.cat='secondary';candidate.seq={a:0,b:1};
 const c=vm.createContext({console,kbestCore:()=>[one,two,later],hzWalkOption:()=>null,hzClicheOption:()=>null,
  hzSeqOption:(style,segs,base)=>base===later?candidate:null,hzKeepsEnding:()=>true,hzBestEndings:x=>x,isDimQ:()=>false});
 for(const name of ['hzStableOpening','kbest'])vm.runInContext(source.split('\n').find(l=>l.startsWith('function '+name+'(')),c);
 const out=c.kbest('jazz',one.segs,3);assert.strictEqual(out[1],two);assert.strictEqual(out[2],later);
});
