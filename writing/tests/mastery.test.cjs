const assert=require('node:assert/strict');
const M=require('../dist/assets/mastery-data.js');

const fresh=M.fresh();
assert.equal(M.progress(fresh).percent,0);
assert.equal(M.progress(fresh).unassessed,M.SKILLS.length);
assert.equal(M.SKILLS.length,153);
assert.equal(M.SKILLS.reduce((n,s)=>n+s.checks.length,0),612);
assert.equal(new Set(M.SKILLS.map(s=>s.id)).size,M.SKILLS.length);
for(const skill of M.SKILLS){
 assert.equal(skill.checks.length,4);
 assert.ok(M.DOMAINS.some(d=>d.id===skill.domain&&d.groups.includes(skill.group)));
 for(const checkpoint of skill.checks)assert.ok(checkpoint.length>30,skill.id+': a concrete milestone is required');
}

const id='interval-recipe',only=[M.SKILLS.find(s=>s.id===id)];
fresh.records[id]={...M.record(),checks:[1,1,1,1],updatedAt:'2026-11-01T12:00:00Z',reviewedAt:'2026-11-01T12:00:00Z'};
assert.equal(M.progress(fresh,only).percent,50,'practising grants half credit');
assert.equal(M.progress(fresh).percent,.3,'a small improvement is still visible on the large map');
assert.equal(M.progress(fresh,only).fluent,0);
fresh.records[id].checks=[2,1,0,0];
assert.equal(M.progress(fresh,only).percent,37.5,'independent milestone levels preserve exact partial progress');
fresh.records[id].checks=[2,2,2,2];
assert.equal(M.progress(fresh,only).percent,100);
assert.equal(M.progress(fresh,only).fluent,1);
assert.equal(M.status(fresh.records[id]),'Complete');
assert.equal(M.status(M.record()),'Unassessed');
assert.equal(M.due(fresh.records[id],Date.parse('2026-11-14T12:00:00Z')),false);
assert.equal(M.due(fresh.records[id],Date.parse('2026-11-15T12:00:00Z')),true);
assert.deepEqual(fresh.records[id].checks,[2,2,2,2],'a review reminder must not erase progress');

const persisted=M.validate(JSON.parse(JSON.stringify(fresh)));
assert.deepEqual(persisted.records[id].checks,[2,2,2,2],'export and import preserve all ratings');
const newer=M.fresh();
newer.records[id]={...M.record(),checks:[1,0,0,0],notes:'I reassessed this honestly.',updatedAt:'2026-11-02T12:00:00Z'};
const merged=M.merge(fresh,newer);
assert.deepEqual(merged.records[id].checks,[1,0,0,0],'newer honest downgrades beat older maximum scores');
assert.equal(merged.records[id].notes,'I reassessed this honestly.');
assert.deepEqual(M.merge(merged,fresh).records[id].checks,[1,0,0,0],'an older backup cannot undo newer evidence');

const custom={id:'custom-test',domain:'writing',title:'One original song',checks:['Explain the main musical idea.','Play every section at a steady tempo.','Recall the complete form tomorrow.','Record a full demo without restarting.'],prompt:'Make a whole take.',archived:false};
newer.custom.push(custom);
newer.entries.push({id:'entry-test',skillId:custom.id,date:'2026-11-02T12:00:00Z',body:'A useful observation. <script>text stays text</script>',outcome:'steady',minutes:10,bpm:'80',keys:'C and F'});
const withCustom=M.merge(merged,newer);
assert.equal(M.allSkills(withCustom).length,154);
assert.equal(M.merge(withCustom,newer).entries.length,1,'merging the same backup twice does not duplicate the journal');
withCustom.custom[0].archived=true;
assert.equal(M.allSkills(withCustom).length,153,'archiving a custom skill removes it from the denominator');
assert.equal(withCustom.entries.length,1,'archiving preserves journal evidence');
assert.throws(()=>M.validate({version:1,records:{},custom:[{...custom,checks:['vague']}],entries:[]}));
assert.throws(()=>M.validate({version:2,records:{},custom:[],entries:[]}));
const poison=JSON.parse('{"version":1,"records":{"__proto__":{"checks":[2,2,2,2]}},"custom":[],"entries":[]}');
assert.deepEqual(M.validate(poison).records,{});
const invalid=M.normalizeRecord({checks:[true,9,2,-1],bpm:'Infinity',confidence:7,notes:'safe'});
assert.deepEqual(invalid.checks,[0,0,2,0]);
assert.equal(invalid.confidence,0);
assert.equal(invalid.bpm,'');
console.log('PASS skill-map scoring, zero baseline, review retention, portable persistence, safe merge and curriculum integrity');
