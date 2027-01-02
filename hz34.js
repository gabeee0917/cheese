// Ending intent and written rests reach the actual arranger without changing saved grips.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const E=require('./harm/ending-policy.js'),plain=x=>JSON.parse(JSON.stringify(x));
function adapter({mode='major',open=false,edited=false,saved=false}={}){const notes=[{m:67,len:1,gap:.5,s:5,f:3},{m:67,len:2,s:5,f:3}],calls=[];
 const opt={edited,saved,segs:[{notes}],slots:[{ch:{r:7,q:'maj7'},alts:[]}]},hz={notes,style:'diatonic'};
 const c=vm.createContext({window:{GuitarLabArrange:{arrange:inp=>{calls.push(inp);return null}}},console,hz,T:[40,45,50,55,59,64],
  $:id=>id==='hzPos'?{value:'any'}:{checked:false},hzArrTex:()=> 'smart',hzKey:()=>({K:7,mode:mode==='minor'?'minor':'major'}),
  hzModal:()=>mode,hzOpenEnd:()=>open,hzVoice:()=> 'top',hzConn:()=> 'pick',hzTiming:()=>[{t:0},{t:1.5}]});
 const s=fs.readFileSync('harm/legacy-patch.js','utf8');vm.runInContext(s.slice(s.indexOf('function hzTieNotes('),s.indexOf('function voiceOption(')),c);
 return {c,notes,opt,calls};}
test('The real adapter forwards rests, written pitches and durations without editing source notes',()=>{
 const a=adapter(),before=JSON.stringify(a.notes);a.c.hzArrange(a.opt);assert.deepEqual(plain(a.calls[0].notes.map(n=>[n.m,n.len,n.gap])),[[67,1,.5],[67,2,0]]);
 assert.equal(JSON.stringify(a.notes),before);assert.equal(a.calls[0].closeBass,true);
});
test('Open endings and modal profiles do not inherit the new tonal bass preference',()=>{
 for(const options of [{open:true},...['dorian','phrygian','lydian','mixolydian'].map(mode=>({mode}))]){const a=adapter(options);a.c.hzArrange(a.opt);assert.equal(a.calls[0].closeBass,false)}
 const a=adapter({mode:'minor'});a.c.hzArrange(a.opt);assert.equal(a.calls[0].closeBass,true);
});
test('Manually edited and saved routes keep their prior bass-selection intent',()=>{
 for(const options of [{edited:true},{saved:true}]){const a=adapter(options);a.c.hzArrange(a.opt);assert.equal(a.calls[0].closeBass,false)}
});
test('Loading matching saved grips still bypasses generation and retains extra fields',()=>{
 const a=adapter({saved:true}),shape={frets:[3,null,0,0,0,3],mel:5,held:[],future:'retain'};
 a.opt.savedArr='smart';a.opt.slots[0].savedShapes=[shape];const before=JSON.stringify(shape);a.c.hzArrange(a.opt);
 assert.equal(a.calls.length,0);assert.equal(a.opt.slots[0].shapes[0].future,'retain');assert.equal(JSON.stringify(shape),before);
});
function engine(){const core={TUNING:[40,45,50,55,59,64],CHORDS:{maj:['1','3','5'],min:['1','♭3','5'],maj7:['1','3','5','7'],m7:['1','♭3','5','♭7'],m7b5:['1','♭3','♭5','♭7']},
 DEG:{'1':0,'♭3':3,'3':4,'♭5':6,'5':7,'♭7':10,'7':11},degreeName:n=>String(n),chordName:(r,q)=>r+q};
 const c=vm.createContext({window:{GuitarLabCore:core,GuitarLabEndingPolicy:E}});let s=fs.readFileSync('harm/arrange.js','utf8');
 s=s.replace('W.GuitarLabArrange={','W.GuitarLabArrange={homeBassRank,');vm.runInContext(s,c);return c.window.GuitarLabArrange;}
test('A supported tonal home arrival prefers the root or third over the fifth in the bass',()=>{
 const a=engine(),ch={r:7,q:'maj7'};for(const bass of [43,47])assert.equal(a.homeBassRank({bass},ch,7,'major',67),1);
 assert.equal(a.homeBassRank({bass:50},ch,7,'major',67),0);
 assert.equal(a.homeBassRank({bass:57},{r:9,q:'min'},9,'minor',69),1);assert.equal(a.homeBassRank({bass:60},{r:9,q:'min'},9,'minor',69),1);
});
test('The home-bass rank does not label modal, dominant, or unsupported melody arrivals as tonic',()=>{
 const a=engine();assert.equal(a.homeBassRank({bass:43},{r:7,q:'maj7'},7,'dorian',67),0);
 assert.equal(a.homeBassRank({bass:50},{r:2,q:'maj'},7,'major',69),0);
 assert.equal(a.homeBassRank({bass:43},{r:7,q:'maj7'},7,'major',66),0);
});
function input(){return {notes:[{m:69,len:1.5},{m:67,len:.5},{m:67,len:2}],slots:[{r:7,q:'maj7'}],segOf:[{i:0,k:0},{i:0,k:1},{i:0,k:2}],K:7,mode:'major',texture:'smart',voice:'top',tuning:[40,45,50,55,59,64],open:true};}
const bass=(s,T)=>Math.min(...s.frets.flatMap((f,k)=>f==null?[]:[T[k]+f]));
test('Actual top-melody home grip selection retains a supported closing bass without rewriting the line',()=>{
 const a=engine(),inp={...input(),closeBass:true},before=JSON.stringify(inp),out=a.arrange(inp);assert.ok(out);
 assert.ok([7,11].includes(bass(out.shapes.at(-1),inp.tuning)%12));assert.equal(JSON.stringify(inp),before);
 out.shapes.forEach((s,i)=>assert.equal(inp.tuning[s.mel]+s.frets[s.mel],inp.notes[i].m));
});
test('The optional ending input preserves the old default when omitted or set false',()=>{
 const a=engine(),inp=input();assert.deepEqual(plain(a.arrange(inp).shapes),plain(a.arrange({...inp,closeBass:false}).shapes));
});
test('An explicitly locked tonic grip over the fifth remains available',()=>{
 const a=engine(),inp={...input(),closeBass:true,locks:{2:'x.x.0.0.0.3|5'}},out=a.arrange(inp);
 assert.equal(out.shapes.at(-1).key,inp.locks[2]);assert.equal(bass(out.shapes.at(-1),inp.tuning)%12,2);
});
test('Explicit slash bass and pedal choices bypass automatic home-bass priority',()=>{
 const a=engine();for(const choice of [{slots:[{r:7,q:'maj7',b:2}]},{pedal:2}]){const inp={...input(),...choice};
  assert.deepEqual(plain(a.arrange({...inp,closeBass:true}).shapes),plain(a.arrange({...inp,closeBass:false}).shapes));
 }
});
test('The generated page forwards both written rests and the scoped ending intent',()=>{
 const html=fs.readFileSync('current.html','utf8');assert.ok(html.includes('gap:n.gap||0'));
 assert.ok(html.includes("closeBass:!opt.edited&&!opt.saved&&!hzOpenEnd()&&['major','minor'].includes(hzModal())"));
});
