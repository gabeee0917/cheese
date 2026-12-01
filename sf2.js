// v61: How your line sits on these chords
const {chromium}=require('playwright');
let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log((c?'PASS ':'FAIL ')+m)};
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h,nm] of [[1440,1000,'d'],[390,844,'m']]){
const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>errs.push(nm+' PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/file:/.test(m.text()))errs.push(nm+' console '+m.text())});
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(1500);
const H=(f,a)=>p.evaluate(f,a);
await H(()=>document.querySelector('#lab nav button[data-tab=harmonizer]').click());await p.waitForTimeout(300);
await H(()=>{const G=window.GuitarLabGrips,pp=G.parse('Cmaj7 Am7 Fmaj7 G7');GuitarLabSongflow.load({chords:pp.chords.map(c=>({r:c.r,q:c.q,pcs:G.intervals(c.q).map(x=>(c.r+x)%12),label:G.name(c.r,c.q,c.bass)})),src:'Typed'})});await p.waitForTimeout(200);
const tab=()=>H(()=>{const d=document.getElementById('hzIdeas');d.open=true;const t=[...document.querySelectorAll('#hzIdTabs .hzTechTab')].find(b=>/Melody over my chords/.test(b.textContent));if(t)t.click()});
await H(()=>GuitarLabSongflow.use('join'));await tab();await p.waitForTimeout(300);
const c1=await H(()=>{const b=document.querySelector('#hzIdPane .hzChk');return b&&{sum:b.querySelector('summary').textContent,txt:b.querySelector('p').textContent,items:[...b.querySelectorAll('.hzChkItem')].map(x=>x.className.split(' ')[1]+': '+x.innerText.replace(/\s+/g,' '))}});
ok(c1&&/How your line sits on these chords/.test(c1.sum),nm+': the check sits at the top of Melody over my chords');
ok(c1&&/4 of 4 chord changes land on a note of the chord \(4 on its 3rd or 7th/.test(c1.txt)&&/No strong note fights its chord/.test(c1.txt),nm+': joined-up idea lands every change: '+(c1&&c1.txt.slice(0,160)));
ok(c1&&c1.items.length>=4&&c1.items.some(x=>/^good: Bar 1 · beat 1 .* the 7 of Cmaj7 \(on the change\)/.test(x)),nm+': lists notes with what they are: '+(c1&&c1.items[0]));
// put an F (the 4) on the change to Cmaj7 at the start
await H(()=>{const hz=GuitarLabHzDebug().hz;hz.notes[0].m=65;hz.notes[0].s=null;});await tab();await p.waitForTimeout(250);
const c2=await H(()=>{const b=document.querySelector('#hzIdPane .hzChk');return {txt:b.querySelector('p').textContent,first:b.querySelector('.hzChkItem').className+' '+b.querySelector('.hzChkItem').innerText.replace(/\s+/g,' ')}});
ok(/1 strong note rubs against the chord/.test(c2.txt)&&/3 of 4 chord changes/.test(c2.txt),nm+': a clash is counted: '+c2.txt.slice(0,120));
ok(/bad/.test(c2.first)&&/F over Cmaj7: a half step above Cmaj7’s 3, so it rubs/.test(c2.first)&&/Try E \(the 3\), a half step down/.test(c2.first),nm+': and comes first with what to try: '+c2.first);
await H(()=>document.querySelector('#hzIdPane .hzChkItem.bad').click());await p.waitForTimeout(200);
ok(await H(()=>GuitarLabHzDebug().hz.sel)===0&&/Note 1 selected: F over Cmaj7/.test(await H(()=>document.getElementById('hzStatus').textContent)),nm+': tapping it selects the note');
// fixing it updates the check live
await H(()=>{const hz=GuitarLabHzDebug().hz;hz.notes[0].m=64;});await H(()=>{document.querySelector('#hzIdeas').open=true});await H(()=>GuitarLabHzDebug&&document.querySelector('#hzUndo'));
await tab();await p.waitForTimeout(200);
ok(/No strong note fights its chord/.test(await H(()=>document.querySelector('#hzIdPane .hzChk p').textContent)),nm+': back to a chord note, no rub');
const hp=await H(()=>document.querySelector('#hzIdPane .hzChk p').textContent);ok(/high point|top note/.test(hp),nm+': range and high point: '+hp.slice(-120));
ok(!await H(()=>document.documentElement.scrollWidth>innerWidth+1),nm+': no sideways scroll');
await H(()=>{const e=document.querySelector('#hzIdPane .hzChk');window.scrollTo(0,e.getBoundingClientRect().top+scrollY-80)});await p.waitForTimeout(300);await p.screenshot({path:'shots/sf2_'+nm+'.png'});
await p.close()}
console.log('ERRORS:',errs.length?errs.slice(0,8):'none');console.log(fails?fails+' FAILED':'ALL PASS');await b.close()})();
