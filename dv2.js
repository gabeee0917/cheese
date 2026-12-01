// v68 Riff Vault: Answer it / Vary it / Build a section
const {chromium}=require('playwright');const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);
const SHOT=(process.env.GL_SHOTS||require('os').tmpdir())+'/';
const T=[40,45,50,55,59,64],at=m=>{for(let s=5;s>=0;s--){const f=m-T[s];if(f>=0&&f<=4)return {s,f}}};
let t=0;const RIFF={name:'Little motif',bpm:88,ts:[4,4],tuning:T,tuningName:'Standard',capo:0,tone:'clean',marks:[],bars:4,notes:[[64,1],[67,1],[64,1],[62,1],[60,2],[62,1],[64,1]].map(([m,d],i)=>{const n={id:'n'+i,...at(m),t,d,v:.8,x:{}};t+=d;return n})};
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h,nm] of [[1440,1000,'d'],[390,844,'m']]){const ctx=await b.newContext({viewport:{width:w,height:h}});const p=await ctx.newPage();
p.on('pageerror',e=>errs.push(nm+' PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/file:|net::/.test(m.text()))errs.push(nm+' console '+m.text().slice(0,160))});
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(1500);const H=(f,a)=>p.evaluate(f,a);
const id=await H(r=>window.GuitarLabVault.importCreation(r),RIFF);await H(()=>document.querySelector('#lab nav button[data-tab=vault]').click());await p.waitForTimeout(400);await H(id=>window.GuitarLabVault.open(id),id);await p.waitForTimeout(400);
await H(()=>document.getElementById('rvTurn').click());await p.waitForTimeout(300);
let s=await H(()=>({tabs:[...document.querySelectorAll('#rvTurnHost .rtTab')].map(b=>b.textContent+(b.classList.contains('on')?'*':'')).join(' | '),cards:[...document.querySelectorAll('#rvTurnHost .rtDev b')].map(b=>b.textContent),hint:document.querySelector('#rvTurnHost .rtHint')?.textContent,shape:document.querySelectorAll('#rvTurnHost .rtShape .b rect').length}));
ok(/Answer it\*/.test(s.tabs)&&s.cards.length>=4&&s.shape>0,nm+': opens on Answer it · '+s.tabs+' · '+s.cards.join(', '));
console.log('   '+s.hint);
// hear an answer
await H(()=>document.querySelector('#rvTurnHost .rtDev .rtMini').click());await p.waitForTimeout(1200);
s=await H(()=>({p:window.GuitarLabVault.isPlayingExt(),msg:document.querySelector('#rvTurnHost .rtStatus').textContent,b:document.querySelector('#rvTurnHost .rtDev .rtMini').textContent}));
ok(s.p&&s.b==='■ Stop'&&/just “/.test(s.msg),nm+': ▶ plays just the answer (default) · '+s.msg);
await H(()=>document.querySelector('#rvTurnHost .rtDev .rtMini').click());await p.waitForTimeout(150);ok(!await H(()=>window.GuitarLabVault.isPlayingExt()),nm+': ■ stops it');
// add after my riff, then undo
const n0=await H(id=>window.GuitarLabVault.get(id).notes.length,id);
await H(()=>document.querySelector('#rvTurnHost .rtDev .rtAdd').click());await p.waitForTimeout(400);
s=await H(id=>{const c=window.GuitarLabVault.get(id);return {n:c.notes.length,last:Math.max(...c.notes.map(n=>n.t)),sec:c.marks.filter(m=>m.lane==='section').map(m=>m.t+':'+m.text).join(),msg:document.querySelector('#rvTurnHost .rtStatus').textContent,bars:c.bars}},id);
ok(s.n>n0&&s.last>=8&&/Same start/.test(s.sec),nm+': Add after my riff puts it on the tab at bar 3 · '+s.n+' notes · '+s.sec+' · '+s.msg.slice(0,60));
s=await H(()=>[...document.querySelectorAll('#rvTurnHost .rtDev b')].length);ok(s>=3,nm+': the panel re-reads the longer riff ('+s+' answers for it)');
await H(()=>document.getElementById('rvUndo').click());await p.waitForTimeout(300);
ok(await H(id=>window.GuitarLabVault.get(id).notes.length,id)===n0,nm+': ↶ Undo takes it back');
// vary
await H(()=>[...document.querySelectorAll('#rvTurnHost .rtTab')].find(b=>b.dataset.tab==='vary').click());await p.waitForTimeout(200);
s=await H(()=>[...document.querySelectorAll('#rvTurnHost .rtDev b')].map(b=>b.textContent));ok(s.length>=4,nm+': Vary it · '+s.join(', '));
// sections: save as a new riff, then use as my riff
await H(()=>[...document.querySelectorAll('#rvTurnHost .rtTab')].find(b=>b.dataset.tab==='section').click());await p.waitForTimeout(200);
s=await H(()=>[...document.querySelectorAll('#rvTurnHost .rtDev')].map(c=>c.querySelector('b').textContent+' ('+c.querySelector('.rtDevHead span').textContent+')'));ok(s.length>=4,nm+': Build a section · '+s.join(', '));
const nList=await H(()=>window.GuitarLabVault.list().length);
await H(()=>[...[...document.querySelectorAll('#rvTurnHost .rtDev')][1].querySelectorAll('.rtDevActs button')].find(b=>/Save as a new riff/.test(b.textContent)).click());await p.waitForTimeout(500);
s=await H(()=>{const l=window.GuitarLabVault.list(),c=window.GuitarLabVault.get(l[0].id);return {n:l.length,name:c.name,notes:c.notes.length,title:document.getElementById('rvTitle').value}});
ok(s.n===nList+1&&/sentence/.test(s.name)&&s.title===s.name,nm+': Save as a new riff opens “'+s.name+'” ('+s.notes+' notes)');
ok(await H(id=>window.GuitarLabVault.get(id).notes.length,id)===n0,nm+': the original is unchanged');
await H(id=>window.GuitarLabVault.open(id),id);await p.waitForTimeout(300);await H(()=>document.getElementById('rvTurn').click());await p.waitForTimeout(200);
await H(()=>[...document.querySelectorAll('#rvTurnHost .rtTab')].find(b=>b.dataset.tab==='section').click());await p.waitForTimeout(150);
await H(()=>document.querySelector('#rvTurnHost .rtDev .rtAdd').click());await p.waitForTimeout(400);
s=await H(id=>{const c=window.GuitarLabVault.get(id);return {n:c.notes.length,end:Math.max(...c.notes.map(n=>n.t+n.d)),bars:c.bars}},id);ok(s.n===13&&s.end===16,nm+': Use as my riff makes the question & answer the riff ('+s.n+' notes, '+s.end+' beats)');
await H(()=>document.getElementById('rvUndo').click());await p.waitForTimeout(200);ok(await H(id=>window.GuitarLabVault.get(id).notes.length,id)===n0,nm+': ↶ Undo again');
// fingerpick tab still there
await H(()=>[...document.querySelectorAll('#rvTurnHost .rtTab')].find(b=>b.dataset.tab==='pick').click());await p.waitForTimeout(200);
s=await H(()=>({fits:document.querySelectorAll('#rvTurnHost .rtFit').length,moods:document.querySelectorAll('#rvTurnHost .rtMood').length}));ok(s.fits>=3&&s.moods===6,nm+': Fingerpick it still has its chords and moods');
ok(!await H(()=>document.documentElement.scrollWidth>innerWidth+1),nm+': no sideways scroll');
await H(()=>[...document.querySelectorAll('#rvTurnHost .rtTab')].find(b=>b.dataset.tab==='answer').click());await H(()=>document.getElementById('rvTurnHost').scrollIntoView({block:'start'}));await p.waitForTimeout(250);await p.screenshot({path:SHOT+'dv-'+nm+'.png'});
await ctx.close()}
console.log('ERRORS:',errs.length?errs.join(' | '):'none');await b.close()})();
