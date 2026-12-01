// H10 variations, H11 motif, H12 lead to a note, H13 fingering
const {chromium}=require('playwright');
const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const errs=[];
for(const [vw,vh,tag] of [[1440,1000,'d'],[390,844,'m']]){
const p=await b.newPage({viewport:{width:vw,height:vh}});p.on('pageerror',e=>errs.push(tag+' PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));p.on('console',m=>{if(m.type()==='error'&&!/file:/.test(m.text()))errs.push(tag+' console '+m.text())});
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(1800);await p.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());await p.waitForTimeout(300);
await p.evaluate(()=>{document.getElementById('hzText').value='5 3 1 5 6:2 5 3 2 1:2';document.getElementById('hzApply').click()});await p.waitForTimeout(300);
const H=(f,a)=>p.evaluate(f,a);
const st=()=>H(()=>JSON.stringify(GuitarLabHzDebug().hz.notes.map(n=>[n.m,n.len,n.s,n.f])));
const end=()=>H(()=>{const t=GuitarLabHzDebug().timing();return +(t.at(-1).t+t.at(-1).n.len).toFixed(3)});
await H(()=>{const d=document.getElementById('hzIdeas');d.open=true;d.scrollIntoView({block:'start'})});await p.waitForTimeout(150);
const tabs=await H(()=>[...document.querySelectorAll('#hzIdTabs .hzTechTab')].map(b=>b.dataset.k).join(','));ok(tabs.split(',').length===9&&tabs.startsWith('chords,'),'all tools shown: '+tabs);
const tab=async k=>{await p.click(`#hzIdTabs .hzTechTab[data-k="${k}"]`);await p.waitForTimeout(150)};
const cards=()=>H(()=>[...document.querySelectorAll('#hzIdPane .hzGalCard')].map(c=>c.querySelector('.hzGalTop b').textContent+' | '+c.querySelector('.hzGalTags').textContent));
const cardBtn=async(i,lab)=>{await H(([i,lab])=>{const c=document.querySelectorAll('#hzIdPane .hzGalCard')[i];[...c.querySelectorAll('button')].find(b=>b.textContent.includes(lab)).click()},[i,lab]);await p.waitForTimeout(200)};
// ---- variations
await tab('var');const s0=await st(),e0=await end();
await p.click('#hzIdPane >> text=Make 4 variations');await p.waitForTimeout(200);
let cs=await cards();ok(cs.length>=3,`variations made: ${cs.length}`);cs.forEach(c=>console.log('    '+c));
await cardBtn(0,'Hear');await p.waitForTimeout(250);
ok(await H(()=>!!GuitarLabHzDebug().hz.playing)&&(await st())===s0,'Hear plays it without changing the line');
await H(()=>document.getElementById('hzEdPlay')&&GuitarLabHzDebug().hz.playing&&document.getElementById('hzEdPlay').click());await p.waitForTimeout(100);
if(tag==='d')await p.locator('#hzIdeas').screenshot({path:'shots/h10_var.png'});
await cardBtn(0,'Use it');const s1=await st(),e1=await end();
ok(s1!==s0&&Math.abs(e1-e0)<1e-3,`Use it swaps the phrase in, same length (${e0} → ${e1} beats)`);
await p.keyboard.press('Escape');await H(()=>document.getElementById('hzTL').focus());await p.keyboard.press('Control+z');await p.waitForTimeout(150);ok((await st())===s0,'Undo brings the original back');
// ending only
await H(()=>{[...document.querySelectorAll('#hzIdPane .hzChip')].forEach(b=>{const t=b.textContent.replace('✓ ','');if(['Rhythm','Pitches'].includes(t)&&b.classList.contains('on'))b.click()})});await p.waitForTimeout(100);
await H(()=>{const b=[...document.querySelectorAll('#hzIdPane .hzChip')].find(b=>b.textContent.replace('✓ ','')==='Ending');if(!b.classList.contains('on'))b.click()});await p.waitForTimeout(100);
await H(()=>{const b=[...document.querySelectorAll('#hzIdPane .hzChip')].filter(b=>['Rhythm','Pitches'].includes(b.textContent.replace('✓ ',''))&&b.classList.contains('on'));b.forEach(x=>x.click())});await p.waitForTimeout(100);
await H(()=>{const b=[...document.querySelectorAll('#hzIdPane button')].find(b=>/Make 4 variations|4 more/.test(b.textContent));b.click()});await p.waitForTimeout(150);
cs=await cards();ok(cs.length>=1&&cs.every(c=>/Ends on|Steps|Lands early/.test(c)),'Ending only: only the ending changes '+JSON.stringify(cs.map(c=>c.split(' | ')[1])));
// all kinds bold on phone width too
// ---- motif
await H(()=>{const D=GuitarLabHzDebug();D.sel(D.hz.notes.slice(0,3))});await tab('motif');
cs=await cards();ok(cs.length>=9,`motif ideas: ${cs.length} (${cs.map(c=>c.split(' | ')[0]).join(', ')})`);
const n0=await H(()=>GuitarLabHzDebug().hz.notes.length);const mot=await H(()=>GuitarLabHzDebug().hz.notes.slice(0,3).map(n=>n.m));
const iUp=cs.findIndex(c=>c.startsWith('Up a step'));await cardBtn(iUp,'Add after it');
const after=await H(()=>{const h=GuitarLabHzDebug().hz;return {n:h.notes.length,m:h.notes.slice(3,6).map(n=>n.m)}});
ok(after.n===n0+3,'“Up a step” added 3 notes after the motif '+JSON.stringify(mot)+' → '+JSON.stringify(after.m));
if(tag==='d')await p.locator('#hzIdeas').screenshot({path:'shots/h11_motif.png'});
// ---- lead to a note
await H(()=>{const D=GuitarLabHzDebug();D.sel([D.hz.notes[2]])});await tab('lead');
const chips=await H(()=>[...document.querySelectorAll('#hzIdPane .hzChip')].map(b=>b.textContent));ok(chips.length>=3,'targets offered: '+chips.join(' / '));
await H(()=>document.querySelector('#hzIdPane .hzChip').click());await p.waitForTimeout(150);
cs=await cards();ok(cs.length>=3,`ways in: ${cs.length}`);cs.forEach(c=>console.log('    '+c));
const n1=await H(()=>GuitarLabHzDebug().hz.notes.length);await cardBtn(0,'Add it');
const n2=await H(()=>GuitarLabHzDebug().hz.notes.length);ok(n2>n1,`added ${n2-n1} notes after note 3`);
// neck target
await p.click('#hzIdPane >> text=Another note: tap it on the neck');await p.locator('#hzNeck').scrollIntoViewIfNeeded();
const c=await H(([s,f])=>{const svg=document.getElementById('hzNeck'),g=JSON.parse(svg.dataset.geo),bb=svg.getBoundingClientRect(),q=bb.width/g.Wd;const x=f===0?g.L-18:g.L+(f-.5)*g.FW,y=g.TP+(5-s)*g.SG;return {x:bb.left+x*q,y:bb.top+y*q}},[4,5]);
const nb=await H(()=>GuitarLabHzDebug().hz.notes.length);await p.mouse.click(c.x,c.y);await p.waitForTimeout(150);
ok(await H(()=>GuitarLabHzDebug().hz.notes.length)===nb&&await H(()=>GuitarLabHzDebug().hz.leadOpt.tgt===64),'tapping the neck sets the target (doesn’t add a note)');
if(tag==='d'){await H(()=>document.getElementById('hzIdeas').scrollIntoView({block:'start'}));await p.locator('#hzIdeas').screenshot({path:'shots/h12_lead.png'})}
// ---- fingering
await H(()=>GuitarLabHzDebug().sel([]));await tab('fing');
cs=await cards();ok(cs.length>=2,`fingerings: ${cs.map(c=>c.split(' | ')[0]).join(', ')}`);
const pm=await H(()=>GuitarLabHzDebug().hz.notes.map(n=>n.m).join());const pos0=await H(()=>GuitarLabHzDebug().hz.notes.map(n=>n.s+'.'+n.f).join());
await cardBtn(1,'Use it');
const pm2=await H(()=>GuitarLabHzDebug().hz.notes.map(n=>n.m).join()),pos1=await H(()=>GuitarLabHzDebug().hz.notes.map(n=>n.s+'.'+n.f).join());
ok(pm===pm2&&pos0!==pos1,'fingering changed, same notes');
const okPos=await H(()=>{const tu=[40,45,50,55,59,64];return GuitarLabHzDebug().hz.notes.every(n=>n.s==null||tu[n.s]+n.f===n.m||(n.x&&n.x.harm))});ok(okPos,'every note is where its pitch is');
await p.locator('#hzIdeas').screenshot({path:`shots/h13_fing_${tag}.png`});
const sideways=await H(()=>document.documentElement.scrollWidth>innerWidth+1);ok(!sideways,tag+': no sideways scroll');
await p.close()}
ok(errs.length===0,'no errors '+errs.join(' | '));
await b.close()})();
