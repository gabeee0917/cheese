const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const model = require('../dist/assets/vault-development-model.js');
const storage = require('../dist/assets/vault-storage.js');
const alignment = require('../dist/assets/vault-audio-alignment.js');
const audioModel = require('../dist/assets/vault-audio-model.js');
const placement = require('../dist/assets/vault-placement-model.js');
const code = fs.readFileSync(require.resolve('../dist/assets/riff-vault.js'),'utf8');
const note = (id,s,f,t,d=1,x={},v=.8) => ({id,s,f,t,d,x,v});
const hit = (id,t,v=.8) => note(id,0,0,t,.125,{thumbSlap:true,perc:true},v);
const copy = value => JSON.parse(JSON.stringify(value));
const editor = raw => {
  const dom={getElementById:()=>null,querySelectorAll:()=>[],addEventListener(){}};
  const win={GuitarLabVaultStorage:storage,GuitarLabVaultModel:model,GuitarLabCore:{},addEventListener(){}};
  const ctx={window:win,document:dom,localStorage:{getItem:()=>null,setItem(){}},setTimeout(){},clearTimeout(){},cancelAnimationFrame(){},performance:{now:()=>500}};
  const exports=`W.test={compile,playEvent,brushStrings,brushNotes,placeThumbSlap,addNoteAt,undo,redo,paste,copySel,toText,index,putChord,targets,E,V,applyTech,onKey,wireNoteFields,
    enter(c){V.c=c;E.cur={s:0,t:0};E.sel.clear();E.idx=null},
    audio(voiceSpy,noiseSpy){voice=voiceSpy;noiseHit=noiseSpy}
  };`;
  vm.runInNewContext(code.replace(/\}\)\(\);\s*$/,exports+'})();'),ctx);
  const c=model.sanitize(raw);
  win.test.enter(c);
  return {e:win.test,c};
};

test('standalone slaps coexist with bass, can sit in complete silence, and round-trip with undo and copy',()=>{
  const {e,c}=editor({bpm:96,notes:[note('bass',0,7,0,2),note('treble',5,4,0,1)]});
  const original=copy(c.notes);
  e.placeThumbSlap(0);e.placeThumbSlap(0);assert.equal(c.notes.length,3);
  e.placeThumbSlap(3.317);assert.equal(c.notes.length,4);
  assert.deepEqual(copy(c.notes.slice(0,2)),original);
  const second=c.notes.at(-1);assert.equal(second.t,3.317);
  e.undo();assert.equal(c.notes.length,3);e.redo();assert.equal(c.notes.length,4);
  e.E.sel=new Set([c.notes.at(-1).id]);e.copySel(false);e.paste(0);
  assert.equal(c.notes.filter(n=>n.t===0).length,3);
  e.addNoteAt(0,0,9);assert.equal(c.notes.find(n=>n.id==='bass').f,9);
  assert.ok(c.notes.find(n=>n.t===0&&n.x.thumbSlap));assert.equal(c.notes.length,4);
  const json=model.sanitize(copy(c));
  assert.equal(json.notes.filter(n=>n.x.thumbSlap&&n.x.perc).length,2);
  const tab=e.toText(c);assert.match(tab,/^TS\|x/m);assert.match(tab,/^E \|9/m);
  const stamp=JSON.stringify(c.notes);
  const selected=c.notes.filter(n=>n.x.thumbSlap);
  e.E.sel=new Set(selected.map(n=>n.id));
  for(const [key,mods] of [['ArrowUp',{ctrlKey:true}],['ArrowUp',{shiftKey:true}],['9',{}],['=',{}],['x',{}]]){
    e.onKey({key,target:{tagName:'DIV'},...mods,preventDefault(){},stopPropagation(){}});
  }
  assert.equal(JSON.stringify(c.notes),stamp);
});

test('down and up brushes stagger only the chosen voices, including over an independent pluck and slap',()=>{
  for(const [direction,first,last] of [['brushDown','inner','high'],['brushUp','high','inner']]){
    const {e,c}=editor({bpm:96,notes:[note('bass',0,3,0),note('inner',3,2,0,1,{strum:direction}),note('middle',4,1,0,1,{strum:direction}),note('high',5,0,0,1,{strum:direction}),hit('slap',0)]});
    const voices=[],noises=[];e.audio((_,t,m,v,o)=>voices.push({t,m,v,o})&&null,(_,t,opts)=>noises.push({t,...opts}));
    const score=e.compile(c,0,4),offset=id=>score.find(s=>s.chain[0].id===id).off;
    assert.equal(score.length,5);assert.equal(offset('slap'),0);assert.equal(offset('bass'),0);
    assert.equal(offset(first),0);assert.ok(offset('middle')>0&&offset(last)>offset('middle'));
    for(const event of score)e.playEvent(c,event,q=>1+q*.625,5,.625);
    assert.equal(voices.length,4);assert.equal(noises.length,3);
    assert.equal(voices.filter(v=>v.o.attack===.007).length,3);assert.equal(voices.find(v=>v.m===43).o.attack,.003);
    assert.equal(noises[0].t,1);
    assert.match(e.toText(c),direction==='brushDown'?/iv2/:/i\^2/);
  }
});

test('a muted low-string hit damps a ringing bass, permits a fresh simultaneous bass, and never becomes a melodic pitch',()=>{
  const {e,c}=editor({tuning:[38,45,50,55,59,64],capo:2,notes:[note('low',0,3,0,4,{lr:true,leg:true}),note('sustain',3,4,0,4),hit('hit',1),note('new',0,7,2),hit('other',2)]});
  const ev=e.compile(c,0,4),get=id=>ev.find(x=>x.chain[0].id===id);
  assert.equal(get('low').choke,1);assert.equal(get('sustain').choke,Infinity);assert.ok(get('new'));assert.equal(get('new').off,get('other').off);
  const inside=e.compile(c,1.05,1.7);assert.deepEqual(copy(inside.map(s=>s.chain[0].id)),['sustain']);
  assert.deepEqual(copy(e.compile(c,1,1.8).filter(x=>x.chain[0].x.thumbSlap).map(x=>x.t)),[1]);
  assert.equal(e.index(c).next.get('low').id,'new');
  for(const tune of [c,{...c,capo:10,tuning:[34,40,44,50,55,59]}]){
    let pitched=0;const layers=[];e.audio(()=>{pitched++},(_,t,opts)=>layers.push(opts));
    e.playEvent(tune,get('hit'),t=>t,Infinity,.6);assert.equal(pitched,0);assert.equal(layers.length,3);
  }
  const source=model.source(c,{ids:['sustain','hit','other'],convert:true});assert.deepEqual(source.events.filter(ev=>ev.midi!=null).map(ev=>ev.midi),[61]);
  assert.throws(()=>model.source({notes:[hit('lonely',2)]}),/pitched/);
});

test('brushes use the actual voicing at the cursor, can restrike held notes, and respect damping and string changes',()=>{
  const {e,c}=editor({bpm:110,notes:[note('thumb',0,3,0,2),note('G',3,4,0,1,{lr:true}),note('B',4,3,.5,.75),note('top',5,2,0,.25),note('G-next',3,7,1.5,.5),hit('backbeat',.75)]});
  const before=JSON.stringify(c),s=e.brushStrings(c,1);
  assert.deepEqual(copy(s.filter(Boolean).map(n=>n.id)),['G','B']);
  const plan=e.brushNotes(s,new Set(['G','B']),1,'brushDown');
  assert.deepEqual(copy(plan.map(n=>[n.s,n.f,n.t,n.d,n.x.strum])),[[3,4,1,.5,'brushDown'],[4,3,1,.25,'brushDown']]);
  assert.ok(plan.every(n=>!n.id&&!n.x.lr));
  const re=e.brushNotes(e.brushStrings(c,.5),new Set(['B']),.5,'brushUp');
  assert.equal(re[0].id,'B');assert.equal(re[0].d,.75);assert.equal(JSON.stringify(c),before);
  assert.deepEqual(copy(e.brushStrings(c,12)),Array(6).fill(null));
});

test('short brushed chords fit high-speed playback and deliberate new strokes break incoming legato',()=>{
  const notes=Array.from({length:6},(_,s)=>note('b'+s,s,2,1,.0625,{strum:'brushDown'}));
  notes.unshift(note('leading',3,1,0,1,{leg:true}),hit('backbeat',1));
  const {e,c}=editor({bpm:400,notes}),spq=60/(400*1.5);
  const results=e.compile(c,0,1.0625,spq);
  assert.equal(results.length,8);
  assert.ok(results.filter(ev=>ev.chain[0].id.startsWith('b')).every(ev=>ev.off<.0625*spq));
  assert.equal(results.find(ev=>ev.chain[0].id==='leading').chain.length,1);
  const sounded=[];e.audio((_,t,m)=>{sounded.push(m)},()=>{});for(const ev of results)e.playEvent(c,ev,q=>1+q*spq,1+1.0625*spq,spq);assert.equal(sounded.length,7);
});

test('voicing replacement, placed branches and alignment keep the independent percussion lane',()=>{
  const {e,c}=editor({name:'QA drop D',bpm:100,tuning:[38,45,50,55,59,64],notes:[
    note('a',3,2,0,.5),note('b',3,4,1,.5),note('c',3,5,2,.5),note('d',3,7,3,.65),hit('beat',1),hit('between',1.5)
  ]});
  const source=model.source(c,{convert:true}),idea=model.generate(source,{family:'melody',method:'sequence',harmony:'none',seed:11}).ideas[0];
  const branch=placement.place(source,idea);
  assert.deepEqual(branch.creation.notes.filter(n=>n.x.thumbSlap).map(n=>n.id),['beat','between']);
  const r=alignment.reference(c);assert.equal(r.groups.length,4);assert.equal(r.groups.flatMap(g=>g.notes).length,4);
  const anchors=r.groups.map(g=>({beat:g.beat,time:.2+g.beat*.5,support:.9,direction:'down'}));
  const analysis={reference:c,anchors,duration:2.5,sourceEnd:r.end,writtenEnd:2.1};
  const out=audioModel.project(analysis,{grid:0,bpm:100}).creation;
  assert.equal(alignment.retime(analysis).notes.find(n=>n.referenceId==='beat').midi,null);
  assert.equal(out.notes.filter(n=>n.x.thumbSlap).length,2);
  const percussion=copy(c.notes.filter(n=>n.x.thumbSlap));
  e.putChord(c,{t:0},[0,2,2,0,0,0],'beats',null);
  assert.deepEqual(copy(c.notes.filter(n=>n.x.thumbSlap)),percussion);
});
