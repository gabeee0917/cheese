const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const catalog = require('../dist/assets/chord-shape-catalog.js');
const parser = require('../dist/assets/voicing-finder.js');
const tuning=[40,45,50,55,59,64];
const signature=shape=>shape.map(f=>f===null?'x':f).join('-');
const context={};vm.createContext(context);
const core=fs.readFileSync(require.resolve('../dist/assets/legacy-3.js'),'utf8');
const composer=fs.readFileSync(require.resolve('../dist/assets/phrase-composer.js'),'utf8');
vm.runInContext(core.slice(core.indexOf('const DEG='),core.indexOf('const mod='))+';this.vocab=CHORDS;this.names=LABELS;',context);
vm.runInContext(composer.slice(composer.indexOf('const qualities='),composer.indexOf('const families='))+';this.extra=qualities;',context);
const shared={GuitarLabCore:{CHORDS:context.vocab,LABELS:context.names,DEG:vm.runInContext('DEG',context)},GuitarLabProgressions:{qualities:context.extra}};
vm.runInNewContext(fs.readFileSync(require.resolve('../dist/assets/chord-vocabulary.js'),'utf8'),{window:shared,document:{getElementById:()=>null}});
const vocabulary=shared.GuitarLabCore.CHORDS;

// Independent minimum cover of the stopped strings by legal single fingers and barres.
function minimumFingers(shape){
  let target=0;const masks=[];
  for(let i=0;i<6;i++){
    const fret=shape[i];if(!(fret>0))continue;
    target|=1<<i;let covered=0;
    for(let j=i;j<6;j++){
      if(shape[j]!==null && shape[j]<fret)break;
      if(shape[j]===fret){covered|=1<<j;masks.push(covered);}
    }
  }
  const distance=new Int8Array(64).fill(7);distance[0]=0;
  for(let m=0;m<64;m++)for(const finger of masks)distance[m|finger]=Math.min(distance[m|finger],distance[m]+1);
  return distance[target];
}
function naive(o){
  const answers=[],shape=[];
  function visit(s){
    if(s<6){
      const policy=o.strings?.[s]||'any',options=[null,0];
      for(let f=Math.max(1,o.low||0);f<=o.high;f++)options.push(f);
      for(const f of options){
        if(policy==='mute'&&f!==null || policy==='open'&&f!==0 || policy==='sound'&&f===null ||
            policy==='fret'&&!(f>0) || Number(policy)>0&&f!==Number(policy))continue;
        shape[s]=f;visit(s+1);
      }
      return;
    }
    const pitches=shape.flatMap((f,s)=>f===null?[]:[tuning[s]+f]);
    const pcs=new Set(pitches.map(m=>m%12));
    const used=o.tones.filter(pc=>pcs.has(pc)).length;
    if(o.partial?used<2:used<o.tones.length)return;
    if([...pcs].some(pc=>!o.tones.includes(pc)&&pc!==o.bass))return;
    if(o.bass!=null && Math.min(...pitches)%12!==o.bass)return;
    const fretted=shape.filter(f=>f>0);
    if(o.voices && pitches.length!==o.voices || Math.max(...fretted)-Math.min(...fretted)+1>(o.reach??4) || minimumFingers(shape)>4)return;
    if(o.open==='none' && shape.includes(0) || o.open==='only' && !shape.includes(0))return;
    answers.push(signature(shape));
  }
  visit(0);return answers.sort();
}

test('independent brute force agrees with every catalogue page through smaller fret windows',()=>{
  for(const high of [3,5])for(const bass of [null,4,6])for(const partial of [false,true]){
    const o={tones:[0,4,7],bass,partial,high,low:1,reach:Math.min(high,4),open:partial?'prefer':'any'};
    const found=catalog.create(o),all=[];
    for(let n=0;n<found.total;n+=17)all.push(...found.page(n,17).map(signature));
    assert.equal(new Set(all).size,found.total);
    assert.deepEqual(all.sort(),naive(o));
  }
});
test('open-only, all-fretted barres, skipped strings, drones and fret 24 can all be returned',()=>{
  const query=(tones,strings,other={})=>catalog.create({tones,strings,...other});
  const examples=[
    [[4,7,11,2],['open','mute','open','open','open','open'],[0,null,0,0,0,0]],
    [[5,9,0],['13','15','15','14','13','13'],[13,15,15,14,13,13]],
    [[0,4,7],['open','mute','mute','mute','13','15'],[0,null,null,null,13,15]],
    [[0,4,7],['mute','mute','22','open','mute','24'],[null,null,22,0,null,24]]
  ];
  for(const [tones,strings,expected] of examples){
    const answer=query(tones,strings);assert.equal(answer.total,1);assert.deepEqual(answer.page(),[expected]);
  }
  const pins=['mute','mute','22','open','mute','24'];
  assert.equal(query([0,4,7],pins,{open:'none'}).total,0);
  assert.equal(query([0,4,7],pins,{high:23}).total,0);
});
test('the slash bass follows sounding pitch even when the higher numbered fret crosses another string',()=>{
  const strings=['8','open','mute','open','mute','open']; // C3, A2, G3, E4
  const o={tones:[0,4,7],strings};
  assert.equal(catalog.create({...o,bass:9}).total,1);
  assert.equal(catalog.create({...o,bass:0}).total,0);
  const full=catalog.create({tones:[0,2,4,7,9,10],bass:1});
  assert.equal(full.total,0);
  const partial=catalog.create({tones:[0,2,4,7,9,10],bass:1,partial:true});
  assert.ok(partial.total>3000);
  for(const shape of partial.page(partial.total-11,12)){
    const pitches=shape.flatMap((f,s)=>f===null?[]:[tuning[s]+f]);
    assert.equal(Math.min(...pitches)%12,1);
    assert.ok(new Set(pitches.map(n=>n%12).filter(pc=>pc!==1)).size>=2);
  }
});
test('voice count, reach, per-string pins and open preference agree with exhaustive filtering',()=>{
  for(const open of ['only','none','prefer']) {
    const o={tones:[2,6,9,11,4],bass:6,low:2,high:7,reach:3,voices:4,open,partial:true,strings:['any','2','sound','any','any','any']};
    const c=catalog.create(o),all=c.page(0,c.total);
    assert.deepEqual(all.map(signature).sort(),naive(o));
    if(open==='prefer'){
      const closed=all.findIndex(a=>!a.includes(0));
      if(closed>=0)assert.ok(all.slice(closed).every(a=>!a.includes(0)));
    }
  }
  assert.throws(()=>catalog.create({tones:[0,4,7],low:10,high:5}));
  assert.throws(()=>catalog.create({tones:[0,4,7],reach:5}));
  const c=catalog.create({tones:[0,4,7]});
  assert.equal(c.total,1136);
  assert.deepEqual(c.page(c.total),[]);
  assert.equal(c.page(c.total-1,12).length,1);
});
test('typed search covers the shared dictionary, altered symbols and explicit formulas',()=>{
  for(const [q,degrees] of Object.entries(vocabulary)){
    if(q==='custom')continue;
    const result=parser.parseChordSymbol(parser.formatChordSymbol({r:2,q,bass:6}),vocabulary,context.names);
    assert.ok(result.ok,q);assert.deepEqual(result.degrees,degrees,q);assert.equal(result.bass,6);
  }
  for(const [input,expected] of [['CM7',[0,4,7,11]],['Cadd2',[0,2,4,7]],['Cmaddb6/G',[0,3,7,8]],
    ['Cmaj7(no5)',[0,4,11]],['C7(b9,#11)',[0,1,4,6,7,10]],['D[1,b3,5,b6]/F#',[0,3,7,8]]]){
    const r=parser.parseChordSymbol(input,vocabulary,context.names);assert.ok(r.ok,input);
    assert.deepEqual(Array.from(r.degrees,d=>shared.GuitarLabCore.DEG[d]).sort((a,b)=>a-b),expected,input);
    const saved=parser.resolveQuality(r.q,vocabulary,context.names);assert.deepEqual(saved.degrees,r.degrees);
  }
  for(const bad of ['Cmaj15','C[1,banana]','C7badtext','C<script>'])assert.equal(parser.parseChordSymbol(bad,vocabulary,context.names).ok,false);
});

test('four consecutive frets and four fingers are independent hard limits',()=>{
  for(const [shape,expected] of [
    [[5,null,null,null,8,0],1],[[5,null,null,null,9,0],0],
    [[4,3,2,1,4,3],0],[[1,3,3,2,1,1],1],[[5,7,5,5,5,5],1],[[5,0,5,0,5,0],1]
  ]){
    const o={tones:[...new Set(shape.flatMap((f,s)=>f===null?[]:[(tuning[s]+f)%12]))],
      strings:shape.map(f=>f===null?'mute':f===0?'open':String(f))};
    assert.equal(catalog.create(o).total,expected,signature(shape));
    assert.equal(catalog.fingering(shape).fingers.length,minimumFingers(shape));
  }
  const d=catalog.create({tones:[2,6,9,11,4],bass:6});
  assert.equal(d.total,100);
  for(const shape of d.page(0,d.total)){
    assert.ok(catalog.fingering(shape).positions<=4);
    assert.ok(minimumFingers(shape)<=4);
  }
});
