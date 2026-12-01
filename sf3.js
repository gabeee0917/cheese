// v62: each chord in Your chords can have its own length
const {chromium}=require('playwright');
let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log((c?'PASS ':'FAIL ')+m)};
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h,nm] of [[1440,1000,'d'],[390,844,'m']]){
const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>errs.push(nm+' PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/file:/.test(m.text()))errs.push(nm+' console '+m.text())});
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(1500);
const H=(f,a)=>p.evaluate(f,a);
await H(()=>document.querySelector('#lab nav button[data-tab=harmonizer]').click());await p.waitForTimeout(300);
await H(()=>{const G=window.GuitarLabGrips,pp=G.parse('Cmaj7 Am7 Fmaj7 G7');GuitarLabSongflow.load({chords:pp.chords.map(c=>({r:c.r,q:c.q,pcs:G.intervals(c.q).map(x=>(c.r+x)%12),label:G.name(c.r,c.q,c.bass)})),src:'Typed'})});await p.waitForTimeout(200);
const st=()=>H(()=>({one:document.getElementById('hzPBOne')&&[...document.getElementById('hzPBOne').options].map(o=>o.text),oneV:document.getElementById('hzPBOne')&&document.getElementById('hzPBOne').selectedOptions[0].text,all:document.getElementById('hzPBLen').selectedOptions[0].text,chips:[...document.querySelectorAll('.hzPBChip small')].map(x=>x.textContent),lens:GuitarLabSongflow.state().chords.map(c=>c.len)}));
let s=await st();ok(s.one&&s.one.length===5&&s.oneV==='Cmaj7: 1 bar'&&s.all==='1 bar each',nm+': a length control for one chord: '+JSON.stringify(s.one));
await H(()=>document.querySelectorAll('.hzPBChip')[3].click());await p.waitForTimeout(150);
s=await st();ok(s.oneV==='G7: 1 bar',nm+': tapping a chord picks it: '+s.oneV);
await H(()=>{const e=document.getElementById('hzPBOne');e.value=e.options[1].value;e.dispatchEvent(new Event('change',{bubbles:true}))});await p.waitForTimeout(200);
s=await st();const say=await H(()=>document.getElementById('hzStatus').textContent);
ok(s.lens.join(',')==='4,4,4,2'&&s.all==='Mixed lengths'&&s.chips[3]==='5 · ½ bar'&&/G7 now lasts ½ bar: it passes by quickly/.test(say),nm+': only G7 changes: '+JSON.stringify(s)+' '+say);
await H(()=>document.querySelectorAll('.hzPBChip')[0].click());await H(()=>{const e=document.getElementById('hzPBOne');e.value=e.options[3].value;e.dispatchEvent(new Event('change',{bubbles:true}))});await p.waitForTimeout(200);
s=await st();ok(s.lens.join(',')==='8,4,4,2',nm+': Cmaj7 now 2 bars: '+s.lens);
await H(()=>GuitarLabSongflow.use('join'));await p.waitForTimeout(200);
const tm=await H(()=>{const hz=GuitarLabHzDebug().hz;return GuitarLabSongflow.occ?null:null});
const ideas=await H(()=>{const st=GuitarLabSongflow.state();const occ=[];let t=0;st.chords.forEach(c=>{occ.push(t);t+=c.len});const tl=[];let tt=0;GuitarLabHzDebug().hz.notes.forEach(n=>{tl.push(tt);tt+=n.d||0});return {occ,n:GuitarLabHzDebug().hz.notes.length}});
ok(ideas.n>=4,nm+': ideas still build over mixed lengths ('+ideas.n+' notes)');
await H(()=>{const e=document.getElementById('hzPBLen');e.value=e.options[1].value;e.dispatchEvent(new Event('change',{bubbles:true}))});await p.waitForTimeout(200);
s=await st();ok(s.lens.every(x=>x===4)&&s.all==='1 bar each',nm+': "1 bar each" still sets them all');
ok(!await H(()=>document.documentElement.scrollWidth>innerWidth+1),nm+': no sideways scroll');
await H(()=>{const e=document.getElementById('hzPBOne');window.scrollTo(0,e.getBoundingClientRect().top+scrollY-120)});await p.waitForTimeout(300);await p.screenshot({path:'shots/sf3_'+nm+'.png'});
await p.close()}
console.log('ERRORS:',errs.length?errs.slice(0,8):'none');console.log(fails?fails+' FAILED':'ALL PASS');await b.close()})();
