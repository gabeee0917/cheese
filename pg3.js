// v59: Progression generator — start from a feeling; what each chord does; how it moves
const {chromium}=require('playwright');
let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log((c?'PASS ':'FAIL ')+m)};
const PROG=a=>({settings:{key:'0',notation:'numbers',family:'everything',color:'all',mode:'any',cadence:'surprise',length:'4'},saved:[],current:{family:'axis',mode:a.mode||'major',cadence:a.cadence||'resolve',atoms:a.atoms}});
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h,nm] of [[1440,1000,'d'],[390,844,'m']]){
const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>errs.push(nm+' PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));p.on('console',m=>{if(m.type()==='error'&&!/file:/.test(m.text()))errs.push(nm+' console '+m.text())});
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(1400);
const seed=async st=>{await p.evaluate(s=>{localStorage.setItem('guitarlab-home-progressions-v1',JSON.stringify(s));localStorage.removeItem('guitarlab-hp-feel')},st);await p.reload();await p.waitForTimeout(1500);await p.evaluate(()=>document.querySelector('#lab nav button[data-tab=progGen]').click());await p.waitForTimeout(300)};
const H=(f,a)=>p.evaluate(f,a);
await seed(PROG({atoms:[{r:0,q:'maj7',bass:null},{r:9,q:'m7',bass:null},{r:5,q:'maj7',bass:null},{r:7,q:'7',bass:null}]}));
// ---- what each chord does
const cards=await H(()=>[...document.querySelectorAll('#hpResult .hpChord')].map(b=>({s:b.querySelector('small').textContent,t:b.getAttribute('data-gl-title')||b.title||''})));
ok(cards.map(c=>c.s).join(' | ')==='Home | Home’s sad twin · keeps C and E | Away from home · keeps A and C | Tension',nm+': each chord says what it does: '+cards.map(c=>c.s).join(' | '));
ok(/Am7 is the 6 chord: the relative minor/.test(cards[1].t)&&/keeps C, E and G from Cmaj7, so it moves smoothly/.test(cards[1].t)&&/mellow/.test(cards[1].t),nm+': the full reason: '+cards[1].t);
ok(/G7 is the 5 chord with its ♭7: the strongest pull home/.test(cards[3].t)&&/keeps F from Fmaj7/.test(cards[3].t)&&/bass steps up/.test(cards[3].t),nm+': G7 reason: '+cards[3].t);
const story=await H(()=>document.getElementById('hpStory').textContent);
ok(/How it moves: Home → home’s sad twin → away from home → tension\. It ends on the 5: a half stop that asks to go on\. In major\./.test(story),nm+': How it moves: '+story);
await H(()=>document.querySelectorAll('#hpResult .hpChord')[2].click());await p.waitForTimeout(900);
ok(/^Fmaj7 is the 4 chord/.test(await H(()=>document.getElementById('hpStatus').textContent)),nm+': tapping a chord shows its reason in the status line');
await H(()=>document.getElementById('hpStop').click());
// headings: secondary dominant, 2-5, tritone, diminished
await seed(PROG({atoms:[{r:0,q:'maj',bass:null},{r:4,q:'7',bass:null},{r:9,q:'m7',bass:null},{r:2,q:'m7',bass:null},{r:7,q:'7',bass:null},{r:0,q:'maj7',bass:null}]}));
const h2=await H(()=>[...document.querySelectorAll('#hpResult .hpChord small')].map(s=>s.textContent));
ok(h2[1]==='Pulls into the 6'&&h2[3]==='Sets up the 5'&&h2[4]==='Tension · keeps D and F',nm+': where chords are heading: '+h2.join(' | '));
ok(/5 → 1 at the end: a full stop at home\./.test(await H(()=>document.getElementById('hpStory').textContent)),nm+': names the 5 → 1 ending');
await seed(PROG({atoms:[{r:0,q:'maj',bass:null},{r:8,q:'maj',bass:null},{r:10,q:'maj',bass:null},{r:0,q:'maj',bass:null}]}));
const h3=await H(()=>({s:[...document.querySelectorAll('#hpResult .hpChord small')].map(s=>s.textContent),st:document.getElementById('hpStory').textContent}));
ok(h3.s[1]==='Cinematic ♭6'&&h3.s[2]==='♭7 lift · walks up'&&/♭7 → 1 at the end: the rock-and-folk lift home/.test(h3.st),nm+': borrowed ♭6 ♭7 1: '+h3.s.join(' | '));
await seed(PROG({mode:'minor',cadence:'loop',atoms:[{r:0,q:'min',bass:null},{r:8,q:'maj',bass:null},{r:3,q:'maj',bass:null},{r:10,q:'maj',bass:null}]}));
const h4=await H(()=>({s:[...document.querySelectorAll('#hpResult .hpChord small')].map(s=>s.textContent),st:document.getElementById('hpStory').textContent}));
ok(h4.s[0]==='Home'&&/^Warm ♭6/.test(h4.s[1])&&/^Brighter home/.test(h4.s[2])&&/^Leads home/.test(h4.s[3])&&/back to the start, so it loops/.test(h4.st)&&/In minor\./.test(h4.st),nm+': minor key: '+h4.s.join(' | ')+' / '+h4.st.slice(-90));
await seed(PROG({mode:'minor',cadence:'open',atoms:[{r:0,q:'min',bass:null},{r:10,q:'maj',bass:null},{r:8,q:'maj',bass:null},{r:7,q:'7',bass:null}]}));
const h5=await H(()=>({s:[...document.querySelectorAll('#hpResult .hpChord small')].map(s=>s.textContent),t:document.querySelectorAll('#hpResult .hpChord')[1].getAttribute('data-gl-title')||''}));
ok(h5.s.join(' | ')==='Home | A step below home · walks down | Warm ♭6 · walks down | Strong pull home'&&/bass walks down by step through it \(Cm → B♭ → A♭\)/.test(h5.t),nm+': the Andalusian walk is named: '+h5.s.join(' | '));
// ---- start from a feeling
const chips=await H(()=>[...document.querySelectorAll('#hpFeel .hpFeelChip')].map(b=>b.textContent));
ok(chips.length===8&&chips[0]==='Warm and hopeful'&&chips.at(-1)==='Surprise me',nm+': feeling chips: '+chips.join(', '));
await H(()=>document.querySelector('#hpFeel [data-feel=warm]').click());await p.waitForTimeout(250);
const w1=await H(()=>({f:document.getElementById('hpFamily').value,c:document.getElementById('hpColor').value,m:document.getElementById('hpMode').value,e:document.getElementById('hpCadence').value,on:document.querySelector('#hpFeel [data-feel=warm]').getAttribute('aria-pressed'),st:document.getElementById('hpStatus').textContent,story:document.getElementById('hpStory').textContent,n:document.querySelectorAll('#hpResult .hpChord').length}));
ok(w1.f==='axis'&&w1.c==='sevenths'&&w1.m==='major'&&w1.e==='free'&&w1.on==='true'&&w1.n===4,nm+': Warm and hopeful sets pop loops, sevenths, major, its own ending '+JSON.stringify(w1).slice(0,120));
ok(/^Warm and hopeful: four-chord pop loops in major\. (When it comes round|It ends)/.test(w1.st)&&/^Warm and hopeful · /.test(w1.story),nm+': says what it chose: '+w1.st);
await H(()=>document.querySelector('#hpFeel [data-feel=warm]').click());await p.waitForTimeout(250);
ok(await H(()=>document.getElementById('hpFamily').value)==='doowop',nm+': tapping it again gives another kind (doo-wop)');
const gen=await H(()=>{document.getElementById('hpGenerate').click();return document.getElementById('hpFamily').value});
ok(gen==='doowop',nm+': ↻ Generate keeps the same kind');
// every feeling generates something sensible
const all=await H(async()=>{const out={};for(const b of document.querySelectorAll('#hpFeel .hpFeelChip')){for(let k=0;k<4;k++){b.click();await new Promise(r=>setTimeout(r,30));const s=[...document.querySelectorAll('#hpResult .hpChord small')].map(x=>x.textContent);if(s.some(x=>!x))return 'empty reason in '+b.dataset.feel;out[b.dataset.feel]=(out[b.dataset.feel]||0)+1}}return out});
ok(typeof all==='object'&&Object.keys(all).length===8,nm+': every feeling and kind gives reasons for every chord '+JSON.stringify(all));
await H(()=>{const s=document.getElementById('hpFamily');s.value='circle';s.dispatchEvent(new Event('change',{bubbles:true}))});
ok(await H(()=>![...document.querySelectorAll('#hpFeel .hpFeelChip')].some(b=>b.getAttribute('aria-pressed')==='true')),nm+': choosing a setting yourself leaves the feeling');
// reload keeps the feeling choice off / on
await H(()=>document.querySelector('#hpFeel [data-feel=dark]').click());await p.reload();await p.waitForTimeout(1500);await H(()=>document.querySelector('#lab nav button[data-tab=progGen]').click());await p.waitForTimeout(200);
ok(await H(()=>document.querySelector('#hpFeel [data-feel=dark]').getAttribute('aria-pressed'))==='true',nm+': the feeling is remembered');
ok(!await H(()=>document.documentElement.scrollWidth>innerWidth+1),nm+': no sideways scroll');
await H(()=>{const e=document.getElementById('hpFeel');window.scrollTo(0,e.getBoundingClientRect().top+scrollY-80)});await p.waitForTimeout(400);await p.screenshot({path:'shots/pg3_'+nm+'.png'});
await p.close()}
console.log('ERRORS:',errs.length?errs.slice(0,8):'none');console.log(fails?fails+' FAILED':'ALL PASS');await b.close()})();
