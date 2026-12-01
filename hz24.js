// Find my key (melody harmonizer)
const {chromium}=require('playwright');
const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h,nm] of [[1440,1000,'d'],[390,844,'m']]){
const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>errs.push(nm+' PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));p.on('console',m=>{if(m.type()==='error'&&!/file:/.test(m.text()))errs.push(nm+' console '+m.text())});
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(1800);await p.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());await p.waitForTimeout(300);
const H=(f,a)=>p.evaluate(f,a);
const line=(txt,key,mode)=>H(([txt,key,mode])=>{const set=(id,v)=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))};set('hzKey',String(key));set('hzMode',mode);document.getElementById('hzText').value=txt;document.getElementById('hzApply').click()},[txt,key,mode]);
const box=()=>H(()=>{const b=document.getElementById('hzKeyFind');return {txt:b.innerText.replace(/\s+/g,' ').trim(),card:!!b.querySelector('.hzKFCard'),hint:!!b.querySelector('.hzKFHint'),btns:[...b.querySelectorAll('button')].map(x=>x.textContent),key:document.getElementById('hzKey').value,mode:document.getElementById('hzMode').value,ms:GuitarLabHzDebug().hz.notes.map(n=>n.m).join(','),text:document.getElementById('hzText').value}});
const click=t=>H(t=>{const x=[...document.querySelectorAll('#hzKeyFind button')].find(b=>b.textContent===t||b.textContent.startsWith(t));if(!x)return false;x.click();return true},t);
// 1 an in-key line: just the button, no nudge
await line('1 1 5 5 6 6 5:2 4 4 3 3 2 2 1:2',0,'major');let s=await box();
ok(!s.card&&s.btns.join()==='Find my key',nm+': in-key line shows only the Find my key button '+JSON.stringify(s.btns));
await click('Find my key');s=await box();ok(s.card&&/C major fits best/.test(s.txt)&&/ends on C, the home note/.test(s.txt),nm+': Find my key says C major fits best and why · '+s.txt.slice(0,160));
ok(!s.btns.some(t=>/^Use /.test(t)),nm+': no Use button when the key already fits');
await click('✕');s=await box();ok(!s.card,nm+': ✕ closes it');
// 2 a D major line typed while the key is C: nudge, then Use keeps every note
await line('2 3 #4 5 6 7 #8 9 #8 7 6 5 #4 3 2:2',0,'major');s=await box();
ok(s.hint&&/look like D major/.test(s.txt)&&/outside C major/.test(s.txt),nm+': off-key line gets a gentle nudge · '+s.txt.slice(0,170));
const before=s.ms;await click('Use D major');s=await box();
ok(s.key==='2'&&s.mode==='major',nm+': Use D major sets the key');ok(s.ms===before,nm+': notes did not move ('+s.ms.slice(0,40)+')');
ok(/^1 2 3 4 5 6 7 /.test(s.text),nm+': degrees now read in D: '+s.text.slice(0,30));ok(!s.card,nm+': nudge gone after choosing');
// 3 Keep: nudge goes away and stays away for that line
await line('2 3 #4 5 6 7 #8 9 #8 7 6 5 #4 3 2:2',0,'major');s=await box();ok(s.hint,nm+': nudge again for a new off-key line');
await click('Keep C major');await H(()=>GuitarLabHzDebug().compute&&document.getElementById('hzApply').click());s=await box();ok(!s.card&&s.key==='0',nm+': Keep C major hides it and it does not come back');
// 4 a Dorian line
await line('1 2 b3 4 5 6 5 4 3 4 1:2'.replace(' 3 ',' b3 '),2,'major');await click('Find my key');s=await box();
ok(/D Dorian/.test(s.txt)&&/bright 6/.test(s.txt),nm+': Dorian line → D Dorian with its colour note · '+s.txt.slice(0,200));
await click('Use D Dorian');s=await box();ok(s.mode==='dorian'&&s.key==='2',nm+': Use D Dorian sets Scale to Dorian');
// 5 minor with a raised 7 (typed in C): suggests A minor
await line('6 1 2 3 4 3 2 7 5 7 1 7 6 #5 6:2',0,'major');await click('Find my key');s=await box();
ok(/Sounds like A minor/.test(s.txt)&&/raised 7/.test(s.txt),nm+': raised-7 line → A minor · '+s.txt.slice(0,180));
await click('Use A minor');s=await box();ok(s.key==='9'&&s.mode==='minor',nm+': Use A minor');
// 6 too few notes
await line('1 2 3',0,'major');await click('Find my key');s=await box();ok(/at least 4 notes/.test(s.txt),nm+': under 4 notes asks for more');await click('✕');
// 7 harmonize still works after a key change
await line('2 3 #4 5 6 7 #8 9 #8 7 6 5 #4 3 2:2',0,'major');await click('Use D major');
const opts=await H(()=>{const D=GuitarLabHzDebug();D.compute();return (D.hz.opts.diatonic||[]).length});ok(opts>0,nm+': harmonizes in the new key ('+opts+' options)');
ok(!await H(()=>document.documentElement.scrollWidth>innerWidth+1),nm+': no sideways scroll');
await H(()=>document.getElementById('hzKeyFind').scrollIntoView({block:'center'}));await line('2 3 #4 5 6 7 #8 9 #8 7 6 5 #4 3 2:2',0,'major');await p.waitForTimeout(150);
await p.screenshot({path:`${process.env.GL_SHOTS||require('os').tmpdir()}/kf_${nm}.png`});
await p.close()}
ok(!errs.length,'no errors '+errs.join(' | '));await b.close()})();
