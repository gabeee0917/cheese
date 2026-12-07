const test = require('node:test');
const assert = require('node:assert/strict');
const V = require('../dist/assets/vault-development-model.js');
const D = require('../dist/assets/riff-dialogue.js');
const M = require('../dist/assets/riff-model.js');
const P = require('../dist/assets/vault-placement-model.js');

function study(rows) {
  return {id:'exercise',name:'Timing exercise',bpm:96,
    notes:rows.map(([t,d,s,f,v,x={}],i)=>({id:'n'+i,t,d,s,f,v,x})),
    marks:[[0,'Am7/E'],[1.75,'D7/F#'],[2.875,'N.C.'],[3.25,'Gmaj7/B']].map(([t,text],i)=>({id:'m'+i,lane:'chord',t,text})),
    comments:[{id:'note',t0:0,t1:1,text:'Keep this',created:1}]};
}
const clipped=study([[.25,.25,4,5,.63],[.75,.125,4,7,.42,{ghost:1}],[1,.375,4,8,.75],[1.625,.375,5,5,.88,{acc:2}],
  [2.375,.25,5,7,.68],[2.875,.25,5,5,.67],[3.5,.5,4,8,.73]]);
const sustained=study([[0,1,5,7,.69],[1.125,.5,5,5,.65],[1.875,1,5,3,.82,{acc:2}],[3.125,.25,5,1,.53],[3.625,.375,5,0,.68]]);
const options={family:'answer',method:'pace',harmony:'markers',gap:.5};
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-7,a+' != '+b);
const fieldNotes=(c,from,end)=>c.notes.filter(n=>n.t>=from-1e-7&&n.t<end-1e-7);
const tune=n=>[n.s,n.f,n.v,n.x.acc,n.x.ghost];
const hearing=c=>c.notes.map(n=>[n.t,n.d,n.s,n.f]);
const noteHad=(c,n)=>assert.deepEqual(c.notes.find(v=>v.id===n.id),n);

test('four timings use one exact motif, its own pulse and a source-specific accent',()=>{
  for(const [c,pitch,shift] of [[clipped,69,.6875],[sustained,67,.9375]]){
    const before=JSON.stringify(c),s=V.source(c),{ideas}=V.generate(s,options);
    assert.deepEqual(ideas.map(r=>r.pace.shape),['short','long','early','late']);
    assert.equal(new Set(ideas.map(r=>JSON.stringify(hearing(V.auditions(r).alone)))).size,4);
    assert.equal(new Set(ideas.map(r=>r.creation.name)).size,4);
    for(const r of ideas){
      const p=r.pace,section=r.sections[1],original=s.creation.notes,reply=fieldNotes(r.creation,section.beat,Infinity);
      assert.deepEqual(r.events.slice(0,s.events.length),s.events);
      assert.deepEqual(reply.map(tune),original.map(tune));
      assert.equal(r.creation.bpm,c.bpm);
      assert.equal(p.turnMidi,pitch);
      close(p.answerStart,s.length+.5);
      close(reply[0].t,p.answerStart);
      close(p.duration,M.span(r.events)-p.answerStart);
      const relative=p.sourceTurn-p.start,len=p.end-p.start;
      if(p.shape==='early'||p.shape==='late'){
        close(p.duration,len);
        close(p.turnBeat-p.answerStart-relative,p.shape==='early'?-shift:shift);
      }else{
        const ratio=p.shape==='short'?.5:2;
        for(let i=0;i<reply.length;i++){
          close(reply[i].t-p.answerStart,(original[i].t-p.start)*ratio);
          close(reply[i].d,original[i].d*ratio);
        }
      }
      const clips=V.auditions(r);
      assert.equal(clips.alone.notes.length,original.length);
      assert.deepEqual(clips.alone.notes.map(tune),clips.original.notes.map(tune));
      close(clips.originalLength,len);close(clips.aloneLength,p.duration);
      assert.ok(clips.context.notes.some(n=>n.t< p.answerStart-clips.start));
      assert.ok(clips.context.notes.some(n=>Math.abs(n.t-(p.answerStart-clips.start))<1e-7));
      assert.equal(r.delta.removed.length,0);
      M.validateHarmonyRoute(r.progression);
    }
    assert.equal(JSON.stringify(c),before);
  }
});

test('both fixed-length takes follow an edited accent even when the notes and rhythm stay identical',()=>{
  const c=structuredClone(clipped);delete c.notes[3].x.acc;c.notes[4].x.acc=2;
  const early=riff=>V.generate(V.source(riff),options).ideas.find(r=>r.pace.shape==='early');
  const a=early(clipped),b=early(c);
  assert.equal(a.pace.turnMidi,69);assert.equal(b.pace.turnMidi,71);
  assert.notDeepEqual(hearing(V.auditions(a).alone),hearing(V.auditions(b).alone));
  const fixed=V.generate(V.source(c),{...options,pacePivot:'1',paceContrast:'gentle'}).ideas;
  close(fixed[2].pace.sourceTurn,.75);
  close(fixed[0].pace.duration,3.75*2/3);
  close(fixed[1].pace.duration,3.75*1.5);
  close(fixed[2].pace.turnBeat-fixed[2].pace.answerStart,(.75-.25)*2/3);
  assert.equal(fixed[2].creation.lab.recipe.pivot,'1');
});

test('fragment controls, selected off-grid passages and stored technique data survive a save and a second development',()=>{
  const c=structuredClone(clipped);
  c.notes.forEach(n=>n.t+=.037);
  c.notes[4].x={pick:'u',vib:1};
  const s=V.source(c,{ids:c.notes.slice(1).map(n=>n.id)});
  for(const [scope,indices] of [['opening',[1,2,3]],['ending',[4,5,6]],['accent',[2,3,4]]]){
    const r=V.generate(s,{...options,paceFigure:scope,paceContrast:'gentle'}).ideas[1];
    const expected=indices.map(i=>s.creation.notes[i]),a=V.auditions(r),part=r.creation;
    assert.equal(a.alone.notes.length,3);
    assert.deepEqual(a.original.notes.map(tune),expected.map(tune));
    close(a.originalLength,expected[2].t+expected[2].d-expected[0].t);
    close(r.pace.start+s.offset,expected[0].t);
    for(let i=0;i<3;i++){close(a.alone.notes[i].t,(expected[i].t-expected[0].t)*1.5);assert.deepEqual(fieldNotes(part,r.pace.answerStart,Infinity)[i].x,{...expected[i].x,role:'melody'});}
    assert.deepEqual(V.sanitize(JSON.parse(JSON.stringify(part))).lab.recipe,part.lab.recipe);
    const replyIds=part.notes.filter(n=>n.t>=r.pace.answerStart).map(n=>n.id);
    const next=V.generate(V.source(part,{ids:replyIds}),{...options,harmony:'chosen',paceFigure:'whole'});
    assert.ok(next.ideas.length);assert.equal(next.ideas[0].pace.count,3);
  }
});

test('the landing bass follows the chord at the new attack, including slash bass, explicit silence and guitar limits',()=>{
  const quick=V.generate(V.source(clipped),options).ideas;
  const a=V.auditions(quick[0]).landing;
  assert.equal(a.chord,'D7/F♯');assert.equal(a.bass,'F♯');assert.equal(a.creation.notes.length,2);
  const [bass,lead]=a.creation.notes;
  assert.equal((M.TUNING[bass.s]+bass.f)%12,6);
  assert.ok(M.TUNING[bass.s]+bass.f<M.TUNING[lead.s]+lead.f);
  assert.notEqual(bass.s,lead.s);
  assert.ok(!bass.f||!lead.f||Math.abs(bass.f-lead.f)<=3);
  assert.ok(quick.every(r=>r.creation.notes.every(n=>n.x.role==='melody')),'Preview bass never gets saved as a new part');
  assert.equal(quick[1].pace.landing.chord,null);
  assert.equal(V.auditions(quick[1]).landing,null);
  const slow=V.generate(V.source(sustained),options).ideas;
  assert.equal(V.auditions(slow[2]).landing.chord,'Gmaj7/B');
  assert.equal(V.auditions(slow[3]).landing.chord,'Am7/E');
  const low=study([[0,.5,0,3,.7],[.75,.5,0,0,.8]]);
  for(const r of V.generate(V.source(low),options).ideas)assert.equal(V.auditions(r).landing,null);
});

test('old saved chord routes, independent Chords lanes, comments and original note IDs survive full-riff placement',()=>{
  for(const mirror of [true,false]){
    const c=structuredClone(sustained),route=V.chooseHarmony(V.source(c)).map((ch,i)=>({...ch,annotation:'cell'+i}));
    c.lab={progression:structuredClone(route)};
    if(!mirror)c.marks[0].text='Cadd9';
    const old=JSON.stringify(c),s=V.source(c);
    const r=V.generate(s,{...options,harmony:'chosen',paceFigure:'ending'}).ideas[0];
    const full=P.place(s,r).creation;
    assert.deepEqual(full.lab.progression.slice(0,route.length),route);
    assert.ok(full.lab.progression.length>route.length);
    assert.deepEqual(full.comments,s.creation.comments);
    for(const mark of s.creation.marks)assert.deepEqual(full.marks.find(m=>m.id===mark.id),mark);
    assert.equal(full.marks.filter(m=>m.lane==='chord').length>c.marks.length,mirror);
    for(const n of s.creation.notes)noteHad(full,n);
    assert.equal(JSON.stringify(c),old);
  }
  const c=structuredClone(sustained);
  c.lab={progression:V.chooseHarmony(V.source(c)).concat({beat:4.5,duration:1,r:1,q:'maj',pcs:[1,5,8]})};
  const s=V.source(c),r=V.generate(s,{...options,harmony:'chosen'}).ideas[0];
  assert.throws(()=>P.place(s,r),/later saved harmony/);
  const withLater=structuredClone(clipped);withLater.notes.push({id:'later',s:2,f:0,t:4.75,d:.5,v:.75,x:{}});
  const part=V.source(withLater,{ids:clipped.notes.map(n=>n.id)});
  assert.throws(()=>P.place(part,V.generate(part,options).ideas[0]),/later notes/);
});

test('format limits omit unsupported takes, preserve the valid ones and keep the chosen gap exact',()=>{
  const c=study([[.375,.0625,5,3,.8],[.75,.25,5,5,.8],[1.375,.5,5,7,.8]]);
  const s=V.source(c),batch=V.generate(s,{...options,harmony:'none',gap:0});
  assert.ok(batch.ideas.length>0&&batch.ideas.length<4);assert.match(batch.notice,/Double-time/);
  for(const r of batch.ideas){
    close(r.pace.answerStart,s.length);
    assert.ok(r.events.every(e=>e.duration>=.0625));
    assert.equal(r.progression,null);assert.equal(V.auditions(r).landing,null);
  }
  const e=M.parse('r:.375 E4:.25 r:.375 G4:.5 r:.5');
  const original=D.pacedAnswers(e,{gap:1}).ideas[0];
  assert.deepEqual(original.events.slice(0,e.length),e);
  close(original.pace.answerStart,M.span(e)+1);close(original.pace.duration,(.25+.375+.5)/2);
  assert.equal(new Set(original.events.map(e=>e.id)).size,original.events.length);
  const crowded=Array.from({length:200},(_,i)=>({beat:i/8,duration:.125,r:0,pcs:[0,4,7],q:'maj'}));
  const long=D.pacedAnswers(M.parse('E4:8 G4:8 A4:9'),{chords:crowded,gap:0});
  assert.deepEqual(long.ideas.map(r=>r.pace.shape),['short','early','late']);
  assert.match(long.notice,/512 repeated chord changes.*Half-time/);
  assert.throws(()=>D.pacedAnswers(e,{pivot:0}),/turning note/);
  assert.throws(()=>D.pacedAnswers(e,{figure:'other'}),/whole phrase/);
  assert.throws(()=>D.pacedAnswers(e,{contrast:'other'}),/contrast/);
  assert.throws(()=>D.pacedAnswers(e,{gap:-1}),/gap/);
});

test('local comparisons keep ringing notes inside each clip and exclude earlier calls from the isolated answer',()=>{
  const c=study([[0,.375,3,5,.7,{lr:1}],[1,.5,4,5,.75],[2,.25,5,3,.8,{stac:1}],[3,.5,5,5,.74]]);
  const r=V.generate(V.source(c),{...options,harmony:'none',paceFigure:'ending'}).ideas[0],a=V.auditions(r);
  assert.equal(a.original.notes.length,3);assert.equal(a.alone.notes.length,3);
  assert.ok(a.alone.notes.every(n=>n.t+n.d<=a.aloneLength+1e-7));
  assert.ok(a.context.notes.some(n=>n.s===3&&n.t===0),'The ringing first note is audible through the join');
  close(a.original.notes.find(n=>n.f===3).d,.25*.45);
  close(a.alone.notes.find(n=>n.f===3).d,.25*.45*.5);
});

test('held landing comparisons isolate the bass change at equal duration and touch, including written breaks',()=>{
  for(const bpm of [30,96,400]){
    const c=structuredClone(sustained);
    c.bpm=bpm;
    const batch=V.generate(V.source(c),options).ideas;
    const earlier=V.auditions(batch[2]),later=V.auditions(batch[3]);
    // The written B bass may last for only 0.0404 beats after the early take's last attack.
    const chord=batch[2].pace.landing.chord;
    close(chord.beat+chord.duration-batch[2].pace.landing.beat,.04044117647058876);
    close(earlier.landing.length*60/bpm,.65);
    assert.equal(earlier.landingComparison,null,'Same sounded bass as the original');
    const pair=later.landingComparison;
    assert.equal(pair.originalBass,'B');
    assert.equal(pair.answerBass,'E');
    const ns=pair.creation.notes,tones=ns.map(n=>pair.creation.tuning[n.s]+n.f);
    assert.deepEqual(tones,[47,64,40,64]);
    assert.equal(new Set(ns.map(n=>n.id)).size,4);
    assert.deepEqual(ns.map(n=>n.v),[.52,.7,.52,.7]);
    ns.forEach(n=>close(n.d*60/bpm,.65));
    close((ns[2].t-ns[0].d)*60/bpm,.3);
    close(pair.length*60/bpm,1.6);
    // The reference has its own note records and never lengthens the saved answer.
    const answer=batch[3].creation.notes.at(-1);
    close(later.alone.notes.at(-1).d,answer.d);
    assert.equal(answer.v,c.notes.at(-1).v);
  }
  const gap=V.auditions(V.generate(V.source(clipped),options).ideas[1]);
  assert.equal(gap.landing,null);
  assert.equal(gap.landingComparison.originalBass,'B');
  assert.equal(gap.landingComparison.answerBass,null);
  assert.deepEqual(gap.landingComparison.creation.notes.map(n=>n.x.role),['bass','melody','melody']);
  const noChord=V.generate(V.source(sustained),{...options,harmony:'none'});
  assert.ok(noChord.ideas.every(r=>V.auditions(r).landingComparison===null));
});
