const test=require('node:test'),assert=require('node:assert/strict');
const {discover,select,classify}=require('./ci-checks.cjs');
test('The native plan keeps the data/backup and new playback checks',()=>{const p=discover();for(const name of['ds1','bz1','hz50','hz52','hz54','ev1'])assert.ok(p.native.some(j=>j.name===name));assert.equal(new Set(p.native.map(j=>j.name)).size,p.native.length);});
test('Four independent shards cover each native check exactly once',()=>{const p=discover(),all=[1,2,3,4].flatMap(i=>select(p,'native',i+'/4').map(j=>j.name));assert.equal(new Set(all).size,all.length);assert.deepEqual(all.sort(),p.native.map(j=>j.name).sort());});
test('Unit groups retain focused, writing and runner checks',()=>{assert.deepEqual(select(discover(),'units').map(j=>j.name),['ci-runner','focused','writing']);});
test('Invalid groups and shard indices cannot silently run no checks',()=>{for(const s of['0/4','5/4','1/0','x'])assert.throws(()=>select(discover(),'native',s));assert.throws(()=>select(discover(),'unknown'));});
test('Nonzero exits fail even without a printed assertion',()=>assert.equal(classify('ds1',1,'').ok,false));
test('Printed failures and ERRORS cannot be masked by exit zero',()=>{assert.equal(classify('ds1',0,'FAIL saved data').ok,false);assert.equal(classify('ev1',0,'ERRORS: 1').ok,false);assert.equal(classify('ev1',0,'ERRORS: none').ok,true);assert.equal(classify('hz54',0,'PAGEERR broken').ok,false);});
test('Only the two identified fontui limitations are allowed and retained',()=>{const s='FAIL hint drawn in Helvetica: Liberation Sans';const r=classify('fontui',0,s);assert.equal(r.ok,true);assert.deepEqual(r.limitations,[s]);assert.equal(classify('ds1',0,s).ok,false);assert.equal(classify('fontui',0,'FAIL picking a row').ok,false);assert.equal(classify('fontui',1,s).ok,false);});

test('File-origin scan warnings remain visible without hiding other browser errors',()=>{const s=' errors: 1 console Unsafe attempt to load URL file:///app';assert.deepEqual(classify('fontchk',0,s).limitations,[s]);assert.equal(classify('fontchk',0,s).ok,true);assert.equal(classify('fontchk',0,' errors: 1 pageerror broken').ok,false);});
