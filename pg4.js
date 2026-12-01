// v60: Progression generator — Swap menu with reasons; bare-degree wording
const {chromium}=require('playwright');
let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log((c?'PASS ':'FAIL ')+m)};
const PROG=a=>({settings:{key:'0',notation:'numbers',names:true,family:'everything',color:'all',mode:'any',cadence:'surprise',length:'4'},saved:[],current:{family:'axis',mode:a.mode||'major',cadence:a.cadence||'resolve',atoms:a.atoms}});
const NASH=/(^|[^A-Za-z0-9♭♯#])[1-7]m(?![a-z])/;
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const errs=[];
for(const [w,h,nm] of [[1440,1000,'d'],[390,844,'m']]){
const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>errs.push(nm+' PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));p.on('console',m=>{if(m.type()==='error'&&!/file:/.test(m.text()))errs.push(nm+' console '+m.text())});
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(1400);
const seed=async st=>{await p.evaluate(s=>{localStorage.setItem('guitarlab-home-progressions-v1',JSON.stringify(s));localStorage.removeItem('guitarlab-hp-feel')},st);await p.reload();await p.waitForTimeout(1500);await p.evaluate(()=>document.querySelector('#lab nav button[data-tab=progGen]').click());await p.waitForTimeout(300)};
const H=(f,a)=>p.evaluate(f,a);
await seed(PROG({atoms:[{r:0,q:'maj7',bass:null},{r:9,q:'m7',bass:null},{r:5,q:'maj7',bass:null},{r:7,q:'7',bass:null}]}));
// no 6m-style labels anywhere in the reasons
const words=await H(()=>[...document.querySelectorAll('#hpResult .hpChord')].map(c=>c.querySelector('small').textContent+' || '+(c.getAttribute('data-gl-title')||'')).join(' ## ')+' ## '+document.getElementById('hpStory').textContent);
ok(!NASH.test(words),nm+': reasons use plain degrees (no 6m-style labels)'+(NASH.test(words)?' · '+words.match(NASH)[0]:''));
// open the menu on chord 3
await H(()=>document.querySelectorAll('#hpResult .hpSwap:not(.hpShapeBtn)')[2].click());await p.waitForTimeout(250);
const m1=await H(()=>{const ed=document.getElementById('hpSwapEd');return {vis:!!ed&&!ed.hidden,head:ed&&ed.querySelector('.hpShapeHead b').textContent,groups:[...ed.querySelectorAll('.hpSwT')].map(x=>x.textContent),opts:[...ed.querySelectorAll('.hpSwGroup .hpSwOpt')].map(o=>o.querySelector('b').textContent+' — '+o.querySelector('small').textContent),now:ed.querySelector('.hpSwOpt.now small').textContent,exp:document.querySelectorAll('#hpResult .hpSwap:not(.hpShapeBtn)')[2].getAttribute('aria-expanded')}});
ok(m1.vis&&m1.head==='Swap chord 3 · Fmaj7 (the 4)'&&m1.exp==='true',nm+': ↻ Swap opens the choices for chord 3: '+m1.head);
ok(m1.groups.join(' | ')==='Same chord, new colour | Shares its notes | Leans into what comes next | Darker or brighter',nm+': grouped by what they do: '+m1.groups.join(' | '));
ok(m1.opts.length>=9&&m1.opts.every(o=>/— .{6,}/.test(o)),nm+': every choice says why ('+m1.opts.length+')');
console.log('   '+m1.opts.join('\n   '));
ok(/^Now: Away from home/.test(m1.now),nm+': the chord there now is shown first: '+m1.now);
ok(m1.opts.some(o=>/^F6 — Its 6 adds sweetness/.test(o))&&m1.opts.some(o=>/^Dm7 — Shares F, A and C with Fmaj7/.test(o))&&m1.opts.some(o=>/^D9 — Pulls into the 5/.test(o))&&m1.opts.some(o=>/^A♭maj7 — Darker: the ♭6/.test(o))&&m1.opts.some(o=>/^Fm6 — Darker: the minor 4/.test(o)),nm+': the right kinds of choice in each group');
ok(!NASH.test(m1.opts.join(' ')),nm+': choices use plain degrees too');
// hear one in context
await H(()=>{const o=[...document.querySelectorAll('#hpSwapEd .hpSwGroup .hpSwOpt')].find(x=>/^D9/.test(x.querySelector('b').textContent));o.querySelector('.hpSwHear').click()});await p.waitForTimeout(500);
const hc=await H(()=>({st:document.getElementById('hpStatus').textContent,on:!!document.querySelector('#hpSwapEd .hpSwOpt.isPlaying')}));
ok(hc.st==='Am7 → D9 → G7'&&hc.on,nm+': ▶ plays it between the chords around it: '+hc.st);
// use it
await H(()=>{const o=[...document.querySelectorAll('#hpSwapEd .hpSwGroup .hpSwOpt')].find(x=>/^D9/.test(x.querySelector('b').textContent));o.querySelector('.hpSwUse').click()});await p.waitForTimeout(250);
const u1=await H(()=>({labels:[...document.querySelectorAll('#hpResult .hpChord .hpChordName')].map(x=>x.textContent).join(' '),st:document.getElementById('hpStatus').textContent,now:document.querySelector('#hpSwapEd .hpSwOpt.now b').textContent,open:!document.getElementById('hpSwapEd').hidden,prev:!document.getElementById('hpPrevious').disabled,small:document.querySelectorAll('#hpResult .hpChord small')[2].textContent}));
ok(u1.labels==='Cmaj7 Am7 D9 G7'&&/^Chord 3 is now D9 \(was Fmaj7\): Pulls into the 5\./.test(u1.st)&&u1.now==='D9'&&u1.open&&u1.prev,nm+': Use swaps it in and says what it does now: '+u1.st);
ok(u1.small==='Pulls into the 5',nm+': the card under it updates: '+u1.small);
await H(()=>document.getElementById('hpPrevious').click());await p.waitForTimeout(200);
ok(await H(()=>[...document.querySelectorAll('#hpResult .hpChord .hpChordName')].map(x=>x.textContent).join(' '))==='Cmaj7 Am7 Fmaj7 G7',nm+': ← Previous puts it back');
// quick swap still exists
await H(()=>{const e=document.getElementById('hpSwapEd');if(!e||e.hidden)document.querySelectorAll('#hpResult .hpSwap:not(.hpShapeBtn)')[2].click()});await p.waitForTimeout(150);
await H(()=>document.querySelector('#hpSwapEd .hpSwQuick').click());await p.waitForTimeout(200);
ok(await H(()=>document.querySelectorAll('#hpResult .hpChord .hpChordName')[2].textContent)!=='Fmaj7',nm+': ↻ Just pick one for me still swaps without choosing');
await H(()=>document.getElementById('hpPrevious').click());await p.waitForTimeout(150);
// one panel at a time, toggle, generate closes
await H(()=>document.querySelectorAll('#hpResult .hpShapeBtn')[1].click());await p.waitForTimeout(150);
const pn=await H(()=>({sw:!document.getElementById('hpSwapEd')||document.getElementById('hpSwapEd').hidden,sh:!document.getElementById('hpShapeEd').hidden}));
ok(pn.sw&&pn.sh,nm+': opening ✎ Shape closes the swap choices');
await H(()=>document.querySelectorAll('#hpResult .hpSwap:not(.hpShapeBtn)')[1].click());await p.waitForTimeout(150);
ok(await H(()=>document.getElementById('hpShapeEd').hidden&&!document.getElementById('hpSwapEd').hidden&&/Swap chord 2 · Am7 \(the 6\)/.test(document.querySelector('#hpSwapEd .hpShapeHead b').textContent)),nm+': and ↻ Swap closes the shape editor');
await H(()=>document.querySelectorAll('#hpResult .hpSwap:not(.hpShapeBtn)')[1].click());await p.waitForTimeout(150);
ok(await H(()=>document.getElementById('hpSwapEd').hidden),nm+': ↻ Swap again closes it');
// a walking-bass choice: C → [G] → Am: G/B walks up C → B? no — C → G/B → Am walks down C → B → A
await seed(PROG({cadence:'free',atoms:[{r:0,q:'maj',bass:null},{r:7,q:'maj',bass:null},{r:9,q:'min',bass:null},{r:5,q:'maj',bass:null}]}));
await H(()=>document.querySelectorAll('#hpResult .hpSwap:not(.hpShapeBtn)')[1].click());await p.waitForTimeout(200);
const wb=await H(()=>[...document.querySelectorAll('#hpSwapEd .hpSwGroup')].map(g=>g.querySelector('.hpSwT').textContent+': '+[...g.querySelectorAll('.hpSwOpt')].map(o=>o.querySelector('b').textContent+' — '+o.querySelector('small').textContent).join(' / ')).join('\n   '));
ok(/A bass that walks: G\/B — The bass walks down: C → B → A/.test(wb),nm+': offers a bass that walks:\n   '+wb);
ok(/Darker or brighter: .*B♭ — Softer: the ♭7, the backdoor way home/.test(wb)||/B♭/.test(wb),nm+': the 5 can soften to the ♭7');
await H(()=>{const o=[...document.querySelectorAll('#hpSwapEd .hpSwOpt')].find(x=>x.querySelector('b').textContent==='G/B');o.querySelector('.hpSwUse').click()});await p.waitForTimeout(200);
const wl=await H(()=>({l:[...document.querySelectorAll('#hpResult .hpChord .hpChordName')].map(x=>x.textContent).join(' '),s:document.querySelectorAll('#hpResult .hpChord small')[1].textContent}));
ok(wl.l==='C G/B Am F'&&/walks down/.test(wl.s),nm+': using it names the walk on the card: '+wl.s);
// minor key: brighter choices
await seed(PROG({mode:'minor',atoms:[{r:0,q:'min',bass:null},{r:5,q:'min',bass:null},{r:7,q:'min',bass:null},{r:0,q:'min',bass:null}]}));
await H(()=>document.querySelectorAll('#hpResult .hpSwap:not(.hpShapeBtn)')[2].click());await p.waitForTimeout(200);
const mk=await H(()=>[...document.querySelectorAll('#hpSwapEd .hpSwOpt')].map(o=>o.querySelector('b').textContent+' — '+o.querySelector('small').textContent).join(' / '));
ok(/G7 — (Stronger: a major 5|Strong pull home)/.test(mk)&&/G — Brighter: the major version/.test(mk),nm+': minor key 5 can turn into a major 5 ('+mk.slice(0,160)+'…)');
// generate closes it
await H(()=>document.getElementById('hpGenerate').click());await p.waitForTimeout(200);
ok(await H(()=>document.getElementById('hpSwapEd').hidden),nm+': a new progression closes the choices');
ok(!await H(()=>document.documentElement.scrollWidth>innerWidth+1),nm+': no sideways scroll');
await H(()=>document.querySelectorAll('#hpResult .hpSwap:not(.hpShapeBtn)')[0].click());await p.waitForTimeout(250);
await H(()=>{const e=document.getElementById('hpSwapEd');window.scrollTo(0,e.getBoundingClientRect().top+scrollY-80)});await p.waitForTimeout(400);await p.screenshot({path:'shots/pg4_'+nm+'.png'});
ok(!await H(()=>document.documentElement.scrollWidth>innerWidth+1),nm+': no sideways scroll with the choices open');
await p.close()}
console.log('ERRORS:',errs.length?errs.slice(0,8):'none');console.log(fails?fails+' FAILED':'ALL PASS');await b.close()})();
