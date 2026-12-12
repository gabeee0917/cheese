// Common pitches retain their identity when a chord adds or removes an inner voice.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync('harm/arrange.js','utf8'),start=source.indexOf('const HZ_VLW='),end=source.indexOf('let OPEN_RING=false;',start);
const c=vm.createContext({});vm.runInContext(source.slice(start,end),c);
test('A new middle pitch does not force the two common inner pitches to move',()=>{
 const middle=c.innerMove([50,59],[50,55,59],.2),outer=c.innerMove([50,59],[50,59,65],.2);
 assert.ok(Math.abs(middle-outer)<1e-9);assert.ok(middle<c.innerMove([50,59],[52,57,62],.2));
});
test('Adding or releasing an inner voice is no longer free',()=>{
 const same=c.innerMove([50,59],[50,59],.2),enter=c.innerMove([50,59],[50,55,59],.2),leave=c.innerMove([50,55,59],[50,59],.2);
 assert.ok(enter>same);assert.equal(enter,leave);
});
test('Real inner-register movement differs from an exact common pitch',()=>{
 assert.ok(c.innerMove([55],[67],.2)>c.innerMove([55],[55],.2));
 assert.ok(c.innerMove([55],[56],.2)<c.innerMove([55],[60],.2));
});
test('An upper voice may enter or leave when one side has no inner pitch',()=>{
 assert.ok(c.innerMove([],[59],.2)>0);assert.equal(c.innerMove([],[59],.2),c.innerMove([59],[],.2));
 assert.equal(c.innerMove([],[],.2),0);
});
test('The independent bass is excluded from the upper-voice list',()=>{
 assert.deepEqual(Array.from(c.innerParts({bass:43,inner:[43,50,59]})),[50,59]);
 assert.deepEqual(Array.from(c.innerParts({bass:null,inner:[50,59]})),[50,59]);
});
test('Actual transition scoring rewards retaining common inner pitches at a density change',()=>{
 const a={kind:'triad',voice:'top',bass:43,inner:[43,50,59]},smooth={kind:'triad',voice:'top',bass:47,inner:[47,50,55,59]},away={...smooth,inner:[47,52,57,62]};
 assert.ok(c.voiceMove(a,smooth)<c.voiceMove(a,away));
});
test('Percussion and harmonic-only events do not create fictional moving inner voices',()=>{
 const a={kind:'full',voice:'top',bass:43,inner:[43,50,59]};
 for(const kind of ['dead','harm'])assert.equal(c.voiceMove(a,{kind}),0);
});
test('Lowest-melody scoring retains its prior upper-voice treatment',()=>{
 const a={kind:'triad',voice:'low',inner:[55,59]},b={kind:'triad',voice:'low',inner:[55,59,64]};
 assert.ok(Math.abs(c.voiceMove(a,b)-1.8)<1e-9);
});
test('Pitch matching transposes through all keys without song or chord-name cases',()=>{
 const a=[50,59],b=[50,55,59],base=c.innerMove(a,b,.2);
 for(let n=-24;n<=24;n++)assert.ok(Math.abs(c.innerMove(a.map(p=>p+n),b.map(p=>p+n),.2)-base)<1e-9);
});
test('Matching never reorders or changes the cached pitch lists',()=>{
 const a=Object.freeze([50,59]),b=Object.freeze([50,55,59]);c.innerMove(a,b,.2);
 assert.deepEqual(a,[50,59]);assert.deepEqual(b,[50,55,59]);
});
test('The generated arrangement script contains the actual new matcher',()=>{
 const html=fs.readFileSync('current.html','utf8');assert.ok(html.includes(source.slice(start,end)));
 assert.ok(html.includes('return bass+innerMove(innerParts(a),innerParts(b),w)'));
});
