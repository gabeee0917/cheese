// sc1 — v83 Fills: a scale for the line, at the top of Targets & harmony. Pick Minor pentatonic (or any of 24 scales in
// groups), built on the key / chord A / chord B; every melody note stays in it and it lands on a note of B inside it
// (or "let the chords own notes in too"). The hint names the scale and its notes; the explanation says which scale.
const {chromium}=require('playwright');const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);const OUT=(process.env.GL_SHOTS||require('os').tmpdir());
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h,nm] of [[1440,1000,'d'],[390,844,'m']]){const ctx=await b.newContext({viewport:{width:w,height:h}});const p=await ctx.newPage();
p.on('pageerror',e=>errs.push(nm+' PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/file:|net::/.test(m.text()))errs.push(nm+' console '+m.text().slice(0,160))});
await p.goto('file://'+__dirname+'/current.html');await p.waitForTimeout(1500);const H=(f,a)=>p.evaluate(f,a);
await H(()=>document.querySelector('#lab nav button[data-tab=transLab]').click());await p.waitForTimeout(500);
await H(()=>{const d=document.getElementById('mfTargets');d.open=true;d.scrollIntoView({block:'start'})});await p.waitForTimeout(200);
const ui=await H(()=>{const d=document.getElementById('mfTargets'),first=d.querySelector('.mfDetailBody .mfFields label span');return {first:first&&first.textContent,groups:[...document.querySelectorAll('#mfPalette optgroup')].map(g=>g.label+'('+g.children.length+')'),n:document.querySelectorAll('#mfPalette option').length,builtHidden:document.getElementById('mfScaleRoot').closest('label').hidden,hint:document.getElementById('mfScaleHint').textContent,oldLabel:[...document.querySelectorAll('#transLab label span')].some(x=>/Passing-note palette/.test(x.textContent))}});
ok(/Scale for the line/.test(ui.first)&&ui.groups.length>=5&&ui.n>=24&&!ui.oldLabel,`${nm}: Targets & harmony starts with “${ui.first}”: ${ui.groups.join(' · ')}`);
ok(ui.builtHidden&&/Follows the key/.test(ui.hint),`${nm}: on Follow the key the extra choices hide · “${ui.hint.slice(0,90)}”`);
// chords: Am7 → D7 in A minor (set the key and endpoints through the page's own controls)
const setSel=(id,v)=>H(([id,v])=>{const s=document.getElementById(id);s.value=v;s.dispatchEvent(new Event('change',{bubbles:true}))},[id,v]);
const gen=async()=>{await H(()=>document.getElementById('tsGenerate').click());await p.waitForTimeout(700)};
const check=async(pal,on,label)=>{await setSel('mfPalette',pal);if(on)await setSel('mfScaleRoot',on);await p.waitForTimeout(150);
 const hint=await H(()=>document.getElementById('mfScaleHint').textContent);const res=[];
 for(let k=0;k<6;k++){await gen();const r=await H(()=>{const F=window.GuitarLabFills,ev=F.current(),mel=ev.map(e=>e.notes.find(n=>n.role==='melody')).filter(Boolean).map(n=>n.m),S=F.composer,cfg=F.settings();const sum=ev[0]&&ev[0].summary;return {mel,scale:sum&&sum.scaleNotes,name:sum&&sum.scaleName,strict:sum&&sum.scaleStrict,opened:sum&&sum.scaleOpened,landB:F.landPcs()}});res.push(r);await H(()=>document.getElementById('tsGenerate').click());await p.waitForTimeout(100)}
 return {hint,res}};
const NAMES={'C':0,'C♯':1,'D♭':1,'D':2,'D♯':3,'E♭':3,'E':4,'F':5,'F♯':6,'G♭':6,'G':7,'G♯':8,'A♭':8,'A':9,'A♯':10,'B♭':10,'B':11};
for(const [pal,on] of [['minorPent','key'],['majorPent','key'],['blues','key'],['dorian','B'],['major','A']]){const {hint,res}=await check(pal,on);
 const r0=res.find(r=>r.mel.length);const sc=new Set((r0&&r0.scale||[]).map(n=>NAMES[n]));let tot=0,inS=0,land=0,landB=0;
 for(const r of res){if(!r.mel.length)continue;r.mel.forEach(m=>{tot++;if(sc.has(m%12))inS++});if(sc.has(r.mel.at(-1)%12))land++;if(r.landB.includes(r.mel.at(-1)%12))landB++}
 ok(tot>0&&inS===tot&&land===res.length&&r0.strict,`${nm}: ${r0&&r0.name} (${pal}, built on ${on}): ${inS}/${tot} notes in the scale, lands in it ${land}/${res.length}, on a note of B ${landB}/${res.length} · hint “${hint.slice(0,70)}…”`)}
// the explanation names the scale; loose lets chord tones in
await setSel('mfPalette','minorPent');await setSel('mfScaleRoot','key');await gen();
const ex=await H(()=>document.querySelector('#tsExplanation, .tsExplanation, #tsWhy')?.textContent||document.body.innerText);ok(/Scale: .* minor pentatonic \(.*\)\. Every note of the line is in it\./.test(ex),`${nm}: the explanation names the scale`);
await setSel('mfScaleNotes','loose');await p.waitForTimeout(150);const lh=await H(()=>document.getElementById('mfScaleHint').textContent);await gen();
const lo=await H(()=>{const s=window.GuitarLabFills.current()[0]?.summary;return s&&!s.scaleStrict});ok(/chords own notes may come in/.test(lh)&&lo,`${nm}: “Let the chords own notes in too” loosens it`);
await setSel('mfScaleNotes','strict');
// remembered after reload
await p.reload();await p.waitForTimeout(1500);await H(()=>document.querySelector('#lab nav button[data-tab=transLab]').click());await p.waitForTimeout(400);
const kept=await H(()=>document.getElementById('mfPalette').value);ok(kept==='minorPent',`${nm}: the scale choice is remembered (${kept})`);
await setSel('mfPalette','auto');
ok(!await H(()=>document.documentElement.scrollWidth>innerWidth+1),`${nm}: no sideways scroll`);
await setSel('mfPalette','minorPent');await H(()=>{const d=document.getElementById('mfTargets');d.open=true;d.scrollIntoView({block:'start'})});await p.waitForTimeout(250);await p.screenshot({path:OUT+'/sc1-'+nm+'.png'});
await setSel('mfPalette','auto');await ctx.close()}
console.log('ERRORS:',errs.length?errs.join(' | '):'none');await b.close()})();
