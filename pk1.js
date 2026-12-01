// v63: Progression generator — fingerpicking & arpeggios
const {chromium}=require('playwright');
let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log((c?'PASS ':'FAIL ')+m)};
const PROG=a=>({settings:{key:'0',notation:'numbers',names:true,family:'everything',color:'all',mode:'any',cadence:'surprise',length:'4',bpm:'84'},saved:[],current:{family:'axis',mode:a.mode||'major',cadence:a.cadence||'free',atoms:a.atoms}});
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const errs=[];
for(const [w,h,nm] of [[1440,1000,'d'],[390,844,'m']]){
const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>errs.push(nm+' PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));p.on('console',m=>{if(m.type()==='error'&&!/file:/.test(m.text()))errs.push(nm+' console '+m.text())});
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(1400);
const H=(f,a)=>p.evaluate(f,a);
await H(s=>{localStorage.setItem('guitarlab-home-progressions-v1',JSON.stringify(s));localStorage.removeItem('guitarlab-picking-v1')},PROG({atoms:[{r:0,q:'maj',bass:null},{r:9,q:'min',bass:null},{r:5,q:'maj',bass:null},{r:7,q:'maj',bass:null}]}));
await p.reload();await p.waitForTimeout(1500);await H(()=>document.querySelector('#lab nav button[data-tab=progGen]').click());await p.waitForTimeout(300);
const s0=await H(()=>({sel:!!document.getElementById('hpPickSel'),val:document.getElementById('hpPickSel').value,groups:[...document.querySelectorAll('#hpPickSel optgroup')].map(g=>g.label+':'+g.children.length),inListen:!!document.querySelector('.hpListen #hpPickSel'),det:!!document.getElementById('hpPick'),now:document.getElementById('hpPickNow').textContent}));
ok(s0.sel&&s0.inListen&&s0.val==='strum'&&s0.groups.join()==='Fingerpicking:11,Arpeggios:5'&&s0.det&&s0.now==='Strummed chords',nm+': Play it as sits by ▶ Hear progression, strummed by default '+JSON.stringify(s0));
// choose Travis from the select
await H(()=>{const s=document.getElementById('hpPickSel');s.value='travis';s.dispatchEvent(new Event('change',{bubbles:true}))});await p.waitForTimeout(200);
const s1=await H(()=>({st:document.getElementById('hpStatus').textContent,now:document.getElementById('hpPickNow').textContent,store:JSON.parse(localStorage.getItem('guitarlab-picking-v1')).pattern}));
ok(/Your chords now play as Travis picking/.test(s1.st)&&s1.now==='Travis picking'&&s1.store==='travis',nm+': choosing Travis is remembered and named: '+s1.st.slice(0,90));
// play: the vault guitar plays it and the chords light up in turn
await H(()=>document.getElementById('hpPlay').click());await p.waitForTimeout(2200);
const s2=await H(()=>({playing:window.GuitarLabVault.isPlayingExt(),lit:[...document.querySelectorAll('#hpResult .hpChord.isPlaying')].map(b=>b.dataset.index),btn:document.getElementById('hpPlay').textContent,st:document.getElementById('hpStatus').textContent}));
ok(s2.playing&&s2.lit.length===1&&s2.btn==='Playing…'&&/^Playing Travis picking in C · 84 BPM/.test(s2.st),nm+': ▶ Hear progression plays it picked, with the chord lit: '+JSON.stringify(s2).slice(0,160));
await H(()=>document.getElementById('hpStop').click());await p.waitForTimeout(200);
ok(!await H(()=>window.GuitarLabVault.isPlayingExt())&&await H(()=>document.querySelectorAll('#hpResult .hpChord.isPlaying').length)===0,nm+': ■ Stop stops it');
// the panel
await H(()=>{const d=document.getElementById('hpPick');d.open=true;d.dispatchEvent(new Event('toggle'))});await p.waitForTimeout(250);
const s3=await H(()=>{const r=document.querySelector('#hpPickBody .pkPanel');return {now:r.querySelector('.pkNow b').textContent,cards:[...r.querySelectorAll('.pkOpt')].length,inUse:r.querySelector('.pkOpt.now .pkMain b').textContent,changes:[...r.querySelectorAll('.pkChange')].map(li=>li.querySelector('.pkCh b').textContent+' :: '+li.querySelector('.pkWhy').textContent),sels:r.querySelectorAll('.pkDevSel').length}});
ok(s3.now==='Now: Travis picking'&&s3.cards===16&&s3.inUse==='Travis picking',nm+': the panel shows 16 patterns with Travis in use');
ok(s3.changes.length===4&&/^G → C · to finish :: The bass walks up: G → A → B → C into C\./.test(s3.changes[3])&&/^C → Am :: The bass walks down: C → B → A into Am\./.test(s3.changes[0])&&/^Am → F :: The bass walks down: A → G → F into F\./.test(s3.changes[1])&&s3.sels===4,nm+': each change says how it connects:\n   '+s3.changes.join('\n   '));
// change one connection
await H(()=>{const s=document.querySelectorAll('#hpPickBody .pkDevSel')[0];s.value='hammer';s.dispatchEvent(new Event('change',{bubbles:true}))});await p.waitForTimeout(150);
const s4=await H(()=>document.querySelectorAll('#hpPickBody .pkWhy')[0].textContent);
ok(/Hammers on from B \(the 2\) to C \(the ♭3\) as Am arrives/.test(s4),nm+': picking a connection for one change: '+s4);
// tab
await H(()=>[...document.querySelectorAll('#hpPickBody button')].find(b=>/Show the tab/.test(b.textContent)).click());await p.waitForTimeout(150);
const tab=await H(()=>{const t=document.querySelector('#hpPickBody .pkTab'),v=t.querySelector('.pkTabView');return {hidden:t.hidden,sys:v.querySelectorAll('.pkSys').length,strings:[...v.querySelectorAll('.pkSys:first-child .pkTR.s .n')].map(x=>x.textContent).join(''),chords:[...v.querySelectorAll('.pkTR.ch .c')].map(x=>x.textContent).filter(Boolean).join(' '),fing:[...v.querySelectorAll('.pkTR.fg span')].map(x=>x.textContent).join(''),ham:[...v.querySelectorAll('.pkTR.s .f small')].length,frets:[...v.querySelectorAll('.pkTR.s .f')].length,copy:!document.querySelector('#hpPickBody .pkCopy').hidden,sideways:v.scrollWidth>v.clientWidth+1}});
ok(!tab.hidden&&tab.strings==='eBGDAE'&&/^C Am F G C$/.test(tab.chords)&&/pm/.test(tab.fing)&&/i/.test(tab.fing)&&tab.ham>=1&&tab.frets>30&&tab.copy&&!tab.sideways,nm+': Show the tab draws six strings, chord names, the picking fingers and the hammer-on '+JSON.stringify(tab).slice(0,160));
// preview another pattern from its card
await H(()=>document.querySelector('#hpPickBody .pkOpt[data-pat=bossa] .pkHear').click());await p.waitForTimeout(1500);
const s5=await H(()=>({on:document.querySelector('#hpPickBody .pkOpt[data-pat=bossa]').classList.contains('isPlaying'),st:document.getElementById('hpStatus').textContent,still:JSON.parse(localStorage.getItem('guitarlab-picking-v1')).pattern}));
ok(s5.on&&/^Hearing Bossa nova/.test(s5.st)&&s5.still==='travis',nm+': ▶ on a card previews it without choosing it');
await H(()=>document.getElementById('hpStop').click());
// use bossa: tempo moves into its range
await H(()=>document.querySelector('#hpPickBody .pkOpt[data-pat=bossa] .pkUse').click());await p.waitForTimeout(200);
const s6=await H(()=>({bpm:document.getElementById('hpBpm').value,st:document.getElementById('hpStatus').textContent,sel:document.getElementById('hpPickSel').value,inUse:document.querySelector('#hpPickBody .pkOpt.now').dataset.pat}));
ok(s6.bpm==='96'&&/Tempo set to 96 BPM/.test(s6.st)&&s6.sel==='bossa'&&s6.inUse==='bossa',nm+': Use picks it everywhere and fits the tempo: '+s6.st);
// Riff Vault
const before=await H(()=>window.GuitarLabVault.list().length);
await H(()=>document.querySelector('#hpPickBody .pkVault').click());await p.waitForTimeout(500);
const v=await H(()=>{const l=window.GuitarLabVault.list();const c=window.GuitarLabVault.get(l[0].id);return {n:l.length,name:c.name,marks:c.marks.filter(m=>m.lane==='chord').map(m=>m.text).join(' '),notes:c.notes.length,tab:document.querySelector('#lab nav button[data-tab=vault]').getAttribute('aria-selected')}});
ok(v.n===before+1&&/^C Am F G · Bossa nova/.test(v.name)&&/^C Am F G/.test(v.marks)&&v.notes>20&&v.tab==='true',nm+': Open in Riff Vault saves the part as a tab with chord names: '+v.name);
await H(()=>document.querySelector('#lab nav button[data-tab=progGen]').click());await p.waitForTimeout(200);
// back to strummed
await H(()=>{const s=document.getElementById('hpPickSel');s.value='strum';s.dispatchEvent(new Event('change',{bubbles:true}))});await p.waitForTimeout(150);
ok(await H(()=>document.getElementById('hpPickNow').textContent)==='Strummed chords'&&await H(()=>document.querySelector('#hpPickBody .pkNow b').textContent)==='Now: strummed chords',nm+': back to strummed chords');
ok(!await H(()=>document.documentElement.scrollWidth>innerWidth+1),nm+': no sideways scroll');
await H(()=>{const s=document.getElementById('hpPickSel');s.value='travis';s.dispatchEvent(new Event('change',{bubbles:true}))});await p.waitForTimeout(150);
await H(()=>{const e=document.getElementById('hpPick');window.scrollTo(0,e.getBoundingClientRect().top+scrollY-140)});await p.waitForTimeout(400);await p.screenshot({path:'shots/pk1_'+nm+'.png'});
await p.close()}
console.log('ERRORS:',errs.length?errs.slice(0,8):'none');console.log(fails?fails+' FAILED':'ALL PASS');await b.close()})();
