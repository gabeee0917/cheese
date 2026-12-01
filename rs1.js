// 25 Nov: ↺ Reset on tool pages + Open-position fills
const {chromium}=require('playwright');const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);
const SHOT=(process.env.GL_SHOTS||require('os').tmpdir())+'/';
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h,nm] of [[1440,1000,'d'],[390,844,'m']]){const ctx=await b.newContext({viewport:{width:w,height:h}});const p=await ctx.newPage();
p.on('pageerror',e=>errs.push(nm+' PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/file:|net::/.test(m.text()))errs.push(nm+' console '+m.text().slice(0,160))});
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(1500);const H=(f,a)=>p.evaluate(f,a);
const tab=async t=>{await H(t=>document.querySelector(`#lab nav button[data-tab=${t}]`).click(),t);await p.waitForTimeout(500)};
const reset=async()=>{await H(()=>document.getElementById('glResetBtn').click());await p.waitForTimeout(100);const q=await H(()=>document.getElementById('glResetQ').textContent);await H(()=>document.getElementById('glResetGo').click());await p.waitForTimeout(700);return q};
// --- Open-position fills
await tab('transLab');
let s=await H(()=>{const d=document.getElementById('mfOpenPos');return {has:!!d,sum:d&&d.querySelector('summary').textContent}});ok(s.has,nm+': Open-position fills section · '+(s.sum||'').slice(0,80));
await H(()=>{const d=document.getElementById('mfOpenPos');d.open=true});await p.waitForTimeout(100);
s=await H(()=>({keys:[...document.querySelectorAll('#mfOpenPos .mfOpRow')[0].querySelectorAll('.mfOpChip b')].map(b=>b.textContent).join(' '),moves:[...document.querySelectorAll('#mfOpenPos .mfOpRow')[1].querySelectorAll('.mfOpChip')].map(b=>b.textContent).join(' | '),feels:document.querySelectorAll('#mfOpenPos .mfOpRow')[2].querySelectorAll('.mfOpChip').length}));
ok(/C G D A E Am Em Dm/.test(s.keys)&&s.feels===6,nm+': keys '+s.keys+' · moves in C: '+s.moves);
await H(()=>[...document.querySelectorAll('#mfOpenPos .mfOpRow')[0].querySelectorAll('.mfOpChip')].find(b=>b.textContent==='G').click());
await H(()=>[...document.querySelectorAll('#mfOpenPos .mfOpRow')[1].querySelectorAll('.mfOpChip')].find(b=>/^D → G/.test(b.textContent)).click());
await H(()=>[...document.querySelectorAll('#mfOpenPos .mfOpRow')[2].querySelectorAll('.mfOpChip')].find(b=>/Ringing/.test(b.textContent)).click());
for(let k=0;k<3;k++){await H(k=>document.getElementById(k?'mfResultNext':'mfOpGo')?.click(),k);await p.waitForTimeout(900);
 s=await H(()=>({st:document.getElementById('tsGenerateStatus').textContent,key:document.getElementById('tsKey').value,open:document.getElementById('mfOpen').value,max:document.getElementById('mfMaxFret').value,tech:document.getElementById('mfTechnique').value,
  from:document.getElementById('tsFromRoot').value+'/'+document.getElementById('tsFromQuality').value,to:document.getElementById('tsToRoot').value+'/'+document.getElementById('tsToQuality').value,
  frets:[...document.querySelectorAll('#tsTab .tabCell:not(.isEmpty)')].flatMap(x=>(x.textContent.match(/\d+/g)||[]).map(Number))}));
 ok(s.key==='7|major'&&s.open==='feature'&&s.max==='4'&&s.tech==='campanella'&&s.from==='2/maj'&&s.to==='7/maj'&&s.frets.length>3&&Math.max(...s.frets)<=4,nm+': '+(k?'Another idea':'Make')+' · frets '+s.frets.join(',')+' · '+s.st.slice(0,110))}
await H(()=>document.getElementById('mfOpShuffle').click());await p.waitForTimeout(900);s=await H(()=>document.getElementById('tsGenerateStatus').textContent);ok(/^Open position in /.test(s),nm+': Shuffle · '+s.slice(0,100));
// --- Reset on Fills & connections
ok(await H(()=>!document.getElementById('glResetBtn').hidden&&!document.querySelector('.glReset').hidden),nm+': ↺ Reset shows on Fills & connections');
await H(()=>{const m=document.getElementById('mfMood');m.value='dark';m.dispatchEvent(new Event('change'))});
const q=await reset();
s=await H(()=>({mood:document.getElementById('mfMood').value,key:document.getElementById('tsKey').value,a:document.getElementById('tsFromRoot').value+'/'+document.getElementById('tsFromQuality').value,b:document.getElementById('tsToRoot').value+'/'+document.getElementById('tsToQuality').value,open:document.getElementById('mfOpen').value,max:document.getElementById('mfMaxFret').value,done:document.getElementById('glResetDone').textContent,opKey:document.querySelector('#mfOpenPos .mfOpChip.on b').textContent}));
ok(s.mood==='wistful'&&s.key==='auto'&&s.a==='0/maj7'&&s.b==='9/m9'&&s.open==='allow'&&s.max==='17'&&s.opKey==='C',nm+': Reset → Cmaj7 → Am9, wistful, frets 0–17 · asked: “'+q+'” · '+s.done);
// --- Progression generator
await tab('progGen');await H(()=>{const f=document.getElementById('hpFamily');f.value=f.options[3].value;f.dispatchEvent(new Event('change'))});await H(()=>{const x=document.getElementById('hpPickSel');x.value='travis';x.dispatchEvent(new Event('change'))});
const before=await H(()=>[...document.querySelectorAll('#hpResult .hpChord')].map(b=>b.textContent.trim()).join(' '));await reset();
s=await H(()=>({fam:document.getElementById('hpFamily').value,pick:document.getElementById('hpPickSel').value,st:document.getElementById('hpStatus').textContent,n:document.querySelectorAll('#hpResult .hpChord').length}));
ok(s.fam==='axis'&&s.pick==='strum'&&s.n>=2&&/Previous/.test(s.st),nm+': generator reset · '+s.st.slice(0,90));
await H(()=>document.getElementById('hpPrevious').click());await p.waitForTimeout(200);ok(await H(()=>[...document.querySelectorAll('#hpResult .hpChord')].map(b=>b.textContent.trim()).join(' '))===before,nm+': ← Previous brings back the one you had');
// --- Melody harmonizer
await tab('harmonizer');await H(()=>{const k=document.getElementById('hzKey');k.value='7';k.dispatchEvent(new Event('change'))});await H(()=>{const t=document.getElementById('hzText');t.value='5 6 5 3';document.getElementById('hzApply').click()});await p.waitForTimeout(200);
await reset();s=await H(()=>({key:document.getElementById('hzKey').value,txt:document.getElementById('hzText').value,st:document.getElementById('hzStatus').textContent}));ok(s.key==='0'&&s.txt==='3 2 1:2'&&/defaults/.test(s.st),nm+': harmonizer reset · '+s.st.slice(0,90));
// --- Harmony map, Chord shapes, Backing band
await tab('harmonic');await H(()=>{const k=document.getElementById('hmKey');k.value='5';k.dispatchEvent(new Event('change'))});await reset();ok(await H(()=>document.getElementById('hmKey').value)==='0',nm+': Harmony map reset');
await tab('explorer');await H(()=>{const k=document.getElementById('exDifficulty');k.value=k.options[0].value;k.dispatchEvent(new Event('change'))});await reset();ok(await H(()=>document.getElementById('exDifficulty').value)==='intermediate',nm+': Chord shapes reset');
await tab('backing');await H(()=>{const k=document.getElementById('btTempo');k.value='140';k.dispatchEvent(new Event('input'));k.dispatchEvent(new Event('change'))});await reset();ok(await H(()=>document.getElementById('btTempo').value)==='100',nm+': Backing band reset');
// --- not on pages without a reset; cancel works
await tab('vault');ok(await H(()=>document.querySelector('.glReset').hidden),nm+': no Reset on the Riff Vault');
await tab('progGen');await H(()=>document.getElementById('glResetBtn').click());await H(()=>document.getElementById('glResetNo').click());ok(await H(()=>document.getElementById('glResetAsk').hidden&&!document.getElementById('glResetBtn').hidden),nm+': Cancel leaves everything');
ok(!await H(()=>document.documentElement.scrollWidth>innerWidth+1),nm+': no sideways scroll');
await tab('transLab');await H(()=>{document.getElementById('mfOpenPos').open=true;document.getElementById('glResetBtn').click();window.scrollTo(0,0)});await p.waitForTimeout(200);await p.screenshot({path:SHOT+'rs-'+nm+'.png'});
await ctx.close()}
console.log('ERRORS:',errs.length?errs.join(' | '):'none');await b.close()})();
