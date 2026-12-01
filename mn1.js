// 27 Nov: natural minor really gives minor progressions, and changing the mode applies at once
const {chromium}=require('playwright');const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h,nm] of [[1440,1000,'d'],[390,844,'m']]){const ctx=await b.newContext({viewport:{width:w,height:h}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(nm+' '+e.message));
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(1300);const H=(f,a)=>p.evaluate(f,a);await H(()=>document.querySelector('#lab nav button[data-tab=progGen]').click());await p.waitForTimeout(400);
const degs=()=>H(()=>[...document.querySelectorAll('#hpResult .hpChord')].map(c=>c.innerText.split('\n')[0].trim()));
const set=(id,v)=>H(([id,v])=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))},[id,v]);
const before=(await degs()).join(' ');await set('hpFamily','axis');await set('hpMode','minor');await p.waitForTimeout(200);
let d=await degs(),st=await H(()=>document.getElementById('hpStatus').textContent);
ok(d[0]!==undefined&&!d.some(x=>/^(6m|4$|4maj|1$|1maj|1\()/.test(x))&&/fresh progression/.test(st),nm+': Natural minor → at once: '+d.join(' ')+' · '+st);
let bad=0,ex=[];for(let i=0;i<12;i++){await H(()=>document.getElementById('hpGenerate').click());d=await degs();if(d.some(x=>/^(1$|1maj|1\(|6m|3m|2m)/.test(x)))bad++;if(i<3)ex.push(d.join(' '))}
ok(bad===0,nm+': 12 four-chord loops in natural minor, none in major · '+ex.join(' | '));
await set('hpFamily','doowop');d=await degs();ok(/^1m/.test(d[0]),nm+': doo-wop in minor starts on 1m · '+d.join(' '));
await H(()=>document.getElementById('hpPrevious').click());await p.waitForTimeout(150);ok((await degs()).join(' ')!==d.join(' '),nm+': ← Previous brings the last one back');
// own chords stay
await H(()=>document.getElementById('hpOwnBtn').click());await H(()=>{const i=document.getElementById('hpOwnIn');i.value='C G Am F';i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))});await p.waitForTimeout(200);
const own=(await degs()).join(' ');await set('hpMode','dorian');st=await H(()=>document.getElementById('hpStatus').textContent);ok((await degs()).join(' ')===own&&/next ↻ Generate/.test(st),nm+': your own chords stay when the mode changes · '+st);
await set('hpMode','major');ok(!await H(()=>document.documentElement.scrollWidth>innerWidth+1),nm+': no sideways scroll');await ctx.close()}
console.log('ERRORS:',errs.length?errs.join(' | '):'none');await b.close()})();
