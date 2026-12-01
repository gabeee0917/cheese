// v65 riff tools: Riff Vault → Turn into… (fingerpicked section), → Progression generator, and Build around a riff
const {chromium}=require('playwright');
const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);
const SHOT=(process.env.GL_SHOTS||require('os').tmpdir())+'/';
const T=[40,45,50,55,59,64],at=m=>{for(let s=5;s>=0;s--){const f=m-T[s];if(f>=0&&f<=4)return {s,f}}};
let t=0;const RIFF={name:'Little motif',bpm:88,ts:[4,4],tuning:T,tuningName:'Standard',capo:0,tone:'clean',marks:[],notes:[[64,1],[67,1],[64,1],[62,1],[60,2],[62,1],[64,1]].map(([m,d],i)=>{const n={id:'n'+i,...at(m),t,d,v:.8,x:{}};t+=d;return n})};
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h,nm] of [[1440,1000,'d'],[390,844,'m']]){
const ctx=await b.newContext({viewport:{width:w,height:h}});const p=await ctx.newPage();
p.on('pageerror',e=>errs.push(nm+' PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/file:|net::/.test(m.text()))errs.push(nm+' console '+m.text().slice(0,160))});
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(1500);const H=(f,a)=>p.evaluate(f,a);
const id=await H(r=>window.GuitarLabVault.importCreation(r),RIFF);
await H(()=>document.querySelector('#lab nav button[data-tab=vault]').click());await p.waitForTimeout(500);await H(id=>window.GuitarLabVault.open(id),id);await p.waitForTimeout(500);
// 1 the button and the panel
ok(await H(()=>!!document.getElementById('rvTurn')),nm+': ✦ Turn into… is in the riff’s top bar');
await H(()=>document.getElementById('rvTurn').click());await H(()=>{const t=[...document.querySelectorAll('#rvTurnHost .rtTab')].find(b=>b.dataset.tab==='pick');if(t&&!t.classList.contains('on'))t.click()});await p.waitForTimeout(300);
let s=await H(()=>{const P=document.querySelector('#rvTurnHost .rtPanel');return {open:!document.getElementById('rvTurnHost').hidden,key:document.getElementById('rtKey')?.value,keyTxt:document.getElementById('rtKey')?.selectedOptions[0]?.textContent,len:[...P.querySelectorAll('.rtSegBtn.on')].map(b=>b.textContent).join(),
 fits:[...P.querySelectorAll('.rtFit')].map(c=>c.querySelector('b').textContent+': '+c.querySelector('.rtCh').textContent),why:[...P.querySelectorAll('.rtWhy li')].map(l=>l.textContent).slice(0,3),moods:[...P.querySelectorAll('.rtMood b')].map(b=>b.textContent)}});
ok(s.open&&s.key==='0|major'&&s.len==='Twice'&&s.fits.length>=3&&s.moods.length===6,nm+': panel: key '+s.keyTxt+' · '+s.len+' · '+s.fits.join(' / '));
ok(s.why.length>=3&&/its/.test(s.why[0]),nm+': each chord has its reason · '+s.why.join(' | '));
console.log('   moods: '+s.moods.join(', '));
// 2 length and flavour change the chords
await H(()=>[...document.querySelectorAll('#rvTurnHost .rtSegBtn')].find(b=>b.textContent==='Four times').click());await p.waitForTimeout(200);
s=await H(()=>document.querySelector('#rvTurnHost .rtFit.now .rtCh').textContent);ok(s.split(/\s+/).length>=6,nm+': four times gives a full section · '+s);
await H(()=>[...document.querySelectorAll('#rvTurnHost .rtSegBtn')].find(b=>b.textContent==='Twice').click());
await H(()=>document.querySelectorAll('#rvTurnHost .rtFitMain')[1].click());await p.waitForTimeout(150);
ok(await H(()=>document.querySelectorAll('#rvTurnHost .rtFit')[1].classList.contains('now')),nm+': tapping a chord option selects it');
// 3 hear a mood (▶ on the card) and stop
await H(()=>document.querySelectorAll('#rvTurnHost .rtMood .rtMini')[1].click());await p.waitForTimeout(1500);
s=await H(()=>({p:window.GuitarLabVault.isPlayingExt(),msg:document.querySelector('#rvTurnHost .rtStatus').textContent,now:document.querySelector('#rvTurnHost .rtMood.now b').textContent,btn:document.querySelector('#rvTurnHost .rtHear').textContent}));
ok(s.p&&/Playing/.test(s.msg)&&s.btn==='■ Stop',nm+': ▶ on a mood plays it · '+s.now+' · '+s.msg.slice(0,90));
await H(()=>document.querySelector('#rvTurnHost .rtHear').click());await p.waitForTimeout(200);
ok(!await H(()=>window.GuitarLabVault.isPlayingExt()),nm+': ■ Stop stops it');
// 4 save as a new riff
const before=await H(()=>window.GuitarLabVault.list().length);
await H(()=>[...document.querySelectorAll('#rvTurnHost .rtBtns button')].find(b=>/Save as a new riff/.test(b.textContent)).click());await p.waitForTimeout(600);
s=await H(()=>{const l=window.GuitarLabVault.list(),c=window.GuitarLabVault.get(l[0].id);return {n:l.length,name:c.name,notes:c.notes.length,chords:c.marks.filter(m=>m.lane==='chord').map(m=>m.text).join(' '),sec:(c.marks.find(m=>m.lane==='section')||{}).text,title:document.getElementById('rvTitle').value,tone:c.tone}});
ok(s.n===before+1&&/Little motif · /.test(s.name)&&s.notes>20&&s.chords&&s.title===s.name,nm+': saved and opened: “'+s.name+'” · '+s.notes+' notes · '+s.chords+' · '+s.tone);
console.log('   section: '+s.sec);
ok(await H(id=>window.GuitarLabVault.get(id).notes.length===7,id),nm+': the original riff is unchanged');
// 5 back to the original, hand the chords to the generator
await H(id=>window.GuitarLabVault.open(id),id);await p.waitForTimeout(300);await H(()=>document.getElementById('rvTurn').click());await H(()=>{const t=[...document.querySelectorAll('#rvTurnHost .rtTab')].find(b=>b.dataset.tab==='pick');if(t&&!t.classList.contains('on'))t.click()});await p.waitForTimeout(200);
const want=await H(()=>document.querySelector('#rvTurnHost .rtFit.now .rtCh').textContent.trim());
await H(()=>[...document.querySelectorAll('#rvTurnHost .rtBtns button')].find(b=>/Progression generator/.test(b.textContent)).click());await p.waitForTimeout(700);
s=await H(()=>({tab:document.querySelector('#lab nav button[data-tab=progGen]').getAttribute('aria-current')||document.querySelector('#lab nav button[data-tab=progGen]').className,gen:!!document.getElementById('hpGenerator').offsetParent,
 open:document.getElementById('hpRiffD').open,now:document.getElementById('hpRiffNow').textContent,hear:!document.getElementById('hpRiffHear').hidden,key:document.getElementById('hpKey').value,chords:[...document.querySelectorAll('#hpResult .hpChord')].map(b=>b.textContent.trim()).join(' | '),status:document.getElementById('hpStatus').textContent}));
ok(s.gen&&s.open&&s.hear&&s.key==='0'&&/Little motif/.test(s.now),nm+': the generator opens with the chords loaded · '+s.status.slice(0,120));
console.log('   wanted '+want+' · generator shows '+s.chords.slice(0,200));
// 6 ▶ With my riff
await H(()=>document.getElementById('hpRiffHear').click());await p.waitForTimeout(1500);
s=await H(()=>({p:window.GuitarLabVault.isPlayingExt(),b:document.getElementById('hpRiffHear').textContent,st:document.getElementById('hpStatus').textContent}));
ok(s.p&&s.b==='■ Stop',nm+': ▶ With my riff plays it on top · '+s.st.slice(0,110));
await H(()=>document.getElementById('hpStop').click());await p.waitForTimeout(200);
ok(!await H(()=>window.GuitarLabVault.isPlayingExt())&&await H(()=>document.getElementById('hpRiffHear').textContent==='▶ With my riff'),nm+': ■ Stop stops the riff too');
// 7 Build around a riff in the generator: Use another flavour
s=await H(()=>({sel:document.getElementById('rtRiffSel').value,cards:document.querySelectorAll('#hpRiffBody .rtFit').length}));
ok(s.cards>=3,nm+': the generator panel lists '+s.cards+' fits for the riff');
await H(()=>document.querySelectorAll('#hpRiffBody .rtUse')[2].click());await p.waitForTimeout(300);
s=await H(()=>({chords:[...document.querySelectorAll('#hpResult .hpChord')].map(b=>b.textContent.trim()).join(' | '),st:document.getElementById('hpStatus').textContent}));
ok(/chords for “Little motif”/.test(s.st),nm+': Use loads another fit · '+s.st.slice(0,110));
// 7b one sound at a time (his report 23 Nov): switching cards, the lit chord, Hear progression stops the card and the other way round
await H(()=>document.querySelectorAll('#hpRiffBody .rtFit [data-rt=hear]')[0].click());await p.waitForTimeout(1200);
await H(()=>document.querySelectorAll('#hpRiffBody .rtFit [data-rt=hear]')[2].click());await p.waitForTimeout(1300);
s=await H(()=>({btns:[...document.querySelectorAll('#hpRiffBody .rtFit [data-rt=hear]')].map(b=>b.textContent).join(''),p:window.GuitarLabVault.isPlayingExt(),lit:[...document.querySelectorAll('#hpRiffBody .rtCh span.on')].map(x=>x.dataset.f+':'+x.textContent),st:document.getElementById('hpStatus').textContent}));
ok(s.p&&s.btns==='▶▶■ Stop▶'&&s.lit.length===1&&s.lit[0].startsWith('2:'),nm+': ▶ on another card switches straight to it; only that card shows ■ Stop; its chord lights up ('+s.lit.join()+')');
ok(/riff on top, with soft strummed chords underneath/.test(s.st),nm+': the status says what you’re hearing · '+s.st.slice(0,120));
await H(()=>document.getElementById('hpPlay').click());await p.waitForTimeout(900);
s=await H(()=>({btns:[...document.querySelectorAll('#hpRiffBody .rtFit [data-rt=hear]')].map(b=>b.textContent).join(''),gen:document.getElementById('hpPlay').textContent}));
ok(s.btns==='▶▶▶▶'&&/Playing/.test(s.gen),nm+': ▶ Hear progression stops the card first · '+s.btns+' · '+s.gen);
await H(()=>{const x=document.getElementById('hpPickSel');x.value='travis';x.dispatchEvent(new Event('change'))});await H(()=>document.getElementById('hpPlay').click());await p.waitForTimeout(1200);
await H(()=>document.querySelectorAll('#hpRiffBody .rtFit [data-rt=hear]')[1].click());await p.waitForTimeout(1300);
s=await H(()=>({gen:document.getElementById('hpPlay').textContent,btns:[...document.querySelectorAll('#hpRiffBody .rtFit [data-rt=hear]')].map(b=>b.textContent).join(''),st:document.getElementById('hpStatus').textContent}));
ok(s.gen==='▶ Hear progression'&&s.btns==='▶■ Stop▶▶'&&/Travis/.test(s.st),nm+': picked Hear progression stops when a card plays; the card uses your Play it as · '+s.st.slice(0,90));
await H(()=>document.getElementById('hpStop').click());await H(()=>{const x=document.getElementById('hpPickSel');x.value='strum';x.dispatchEvent(new Event('change'))});
// 7c + Add a chord / Remove this chord
const n0=await H(()=>document.querySelectorAll('#hpResult .hpChord').length);
await H(()=>document.getElementById('hpAddChord').click());await p.waitForTimeout(200);
s=await H(()=>({n:document.querySelectorAll('#hpResult .hpChord').length,ed:!document.getElementById('hpSwapEd').hidden,head:document.querySelector('#hpSwapEd .hpShapeHead b').textContent,st:document.getElementById('hpStatus').textContent}));
ok(s.n===n0+1&&s.ed&&new RegExp('Swap chord '+(n0+1)).test(s.head),nm+': + Add a chord adds one and opens its Swap choices · '+s.st);
await H(()=>document.getElementById('hpRiffHear').click());await p.waitForTimeout(800);ok(await H(()=>window.GuitarLabVault.isPlayingExt()),nm+': ▶ With my riff plays over the longer progression');await H(()=>document.getElementById('hpStop').click());
await H(()=>document.getElementById('hpSwRemove').click());await p.waitForTimeout(150);
s=await H(()=>({n:document.querySelectorAll('#hpResult .hpChord').length,st:document.getElementById('hpStatus').textContent}));ok(s.n===n0,nm+': Remove this chord takes it out · '+s.st);
// 8 picking + riff
await H(()=>{const s=document.getElementById('hpPickSel');s.value='travis';s.dispatchEvent(new Event('change'))});await H(()=>document.getElementById('hpRiffHear').click());await p.waitForTimeout(1500);
s=await H(()=>({p:window.GuitarLabVault.isPlayingExt(),st:document.getElementById('hpStatus').textContent}));ok(s.p&&/Travis/.test(s.st),nm+': with Play it as Travis, the riff plays over the picking · '+s.st.slice(0,100));
await H(()=>document.getElementById('hpStop').click());await H(()=>{const s=document.getElementById('hpPickSel');s.value='strum';s.dispatchEvent(new Event('change'))});
// 9 a new generated progression drops the riff
await H(()=>document.getElementById('hpGenerate').click());await p.waitForTimeout(200);
ok(await H(()=>document.getElementById('hpRiffHear').hidden),nm+': Generate a new one and ▶ With my riff goes away (that progression isn’t built on it)');
ok(!await H(()=>document.documentElement.scrollWidth>innerWidth+1),nm+': no sideways scroll');
await H(()=>{document.getElementById('hpRiffD').scrollIntoView({block:'start'})});await p.waitForTimeout(200);await p.screenshot({path:SHOT+'rf-gen-'+nm+'.png'});
await H(id=>{document.querySelector('#lab nav button[data-tab=vault]').click();window.GuitarLabVault.open(id)},id);await p.waitForTimeout(400);await H(()=>document.getElementById('rvTurn').click());await H(()=>{const t=[...document.querySelectorAll('#rvTurnHost .rtTab')].find(b=>b.dataset.tab==='pick');if(t&&!t.classList.contains('on'))t.click()});await p.waitForTimeout(200);
ok(!await H(()=>document.documentElement.scrollWidth>innerWidth+1),nm+': vault panel: no sideways scroll');
await H(()=>document.getElementById('rvTurnHost').scrollIntoView({block:'start'}));await p.waitForTimeout(200);await p.screenshot({path:SHOT+'rf-vault-'+nm+'.png'});
await ctx.close()}
console.log('ERRORS:',errs.length?errs.join(' | '):'none');await b.close()})();
