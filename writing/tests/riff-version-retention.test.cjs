const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const M=require('../dist/assets/riff-model.js'),ui=fs.readFileSync(require.resolve('../dist/assets/riff-lab.js'),'utf8');
// Exercise the real save/snapshot/replace workflow without browser audio or rendering.
const workflow=ui.slice(ui.indexOf(' function saveIdea('),ui.indexOf(' function noteSummary('));
let serial=0;
function setup(count,currentIsSaved=true){
 const events=M.finger(M.parse('C4:1 E4:1 G4:1')),payload={events,arrangement:null,progression:null,key:0,mode:'major',bpm:90},signature=JSON.stringify(payload);
 const current={id:'retention',title:'Retention check',...M.copy(payload)},versions=Array.from({length:count},(_,i)=>({id:'old-'+i,label:'Retained '+i,...M.copy(payload),signature:i===count-1&&currentIsSaved?signature:'older-'+i}));
 const state={current,ideas:[{...M.copy(current),versions}],fingering:{},notation:'degrees'},context={state,M,clone:M.copy,edit:-1,arrEdit:-1,results:[],routes:[],undo:[],uid:()=>String(++serial),now:()=>new Date(0).toISOString(),readIdea:()=>state.current,hasIdea:()=>true,currentTitle:()=>state.current.title,status(){},render(){},stop(){},save(){const idea=state.ideas.find(i=>i.id===state.current.id);if(idea)Object.assign(idea,M.copy(state.current),{versions:idea.versions});}};
 vm.createContext(context);vm.runInContext(workflow,context);return context;
}
const branch=M.finger(M.parse('D4:1 F4:1 A4:1'));
for(const [count,saved] of [[80,true],[80,false],[79,false]]){
 const c=setup(count,saved),original=JSON.stringify(c.state);assert.throws(()=>c.replace(branch,'New branch',null,null,true,true),/version space/);assert.equal(JSON.stringify(c.state),original,'A rejected branch must leave the draft and all history unchanged');assert.equal(c.undo.length,0);
}
for(const [count,saved,expected] of [[79,true,80],[78,false,80],[2,true,3]]){
 const c=setup(count,saved),original=c.state.ideas[0].versions.map(v=>v.id);c.replace(branch,'New branch',null,null,true,true);assert.deepEqual(c.state.ideas[0].versions.slice(0,count).map(v=>v.id),original,'Existing versions must never be trimmed');assert.equal(c.state.ideas[0].versions.length,expected);assert.deepEqual(JSON.parse(JSON.stringify(c.state.current.events)),branch);
}
const full=setup(80,false),before=JSON.stringify(full.state.ideas[0].versions);assert.throws(()=>full.snapshot('Another snapshot'),/80 versions/);assert.equal(JSON.stringify(full.state.ideas[0].versions),before,'Direct snapshots must not remove the original at capacity');
const unchanged=setup(80,true);unchanged.snapshot('Identical snapshot');assert.equal(unchanged.state.ideas[0].versions.length,80,'An identical current version requires no extra slot');
const continued=setup(80,true),old=JSON.stringify(continued.state.ideas[0]);continued.state.current.track={id:'recording-reference'};continued.continueIdea();const child=continued.state.ideas.find(i=>i.id===continued.state.current.id);assert.equal(child.versions.length,1,'Continuing starts with the exact current seed in a fresh collection');assert.equal(child.parentIdeaId,'retention');assert.equal(child.track.id,'recording-reference');assert.equal(continued.state.ideas.find(i=>i.id==='retention').versions.length,80,'The parent collection retains all 80 snapshots');assert.equal(JSON.stringify(continued.state.ideas.find(i=>i.id==='retention').versions),JSON.stringify(JSON.parse(old).versions));continued.replace(branch,'Next development',null,null,true,true);assert.equal(child.versions.length,2,'The new collection really has space for further development');
const fresh=setup(0);fresh.state.current.id=null;fresh.replace(branch,'First branch',null,null,true,true);const item=fresh.state.ideas.find(i=>i.id===fresh.state.current.id);assert.equal(item.versions.length,2,'A new idea retains its original and the selected branch');assert.deepEqual(JSON.parse(JSON.stringify(item.versions[0].events)),M.finger(M.parse('C4:1 E4:1 G4:1')));
console.log('PASS version retention: source and branch capacity is checked before editing; all 80 saved versions remain intact.');
