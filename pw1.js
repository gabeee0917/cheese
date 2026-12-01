// Write with a little help: routine + 10 practice ideas + Set it up targets; chord tray "How the voices move"
const {chromium}=require('playwright');
const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);
const SHOT=(process.env.GL_SHOTS||require('os').tmpdir())+'/';
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h,nm] of [[1440,1000,'d'],[390,844,'m']]){
const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>errs.push(nm+' PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/file:/.test(m.text()))errs.push(nm+' console '+m.text())});
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(1800);
const H=(f,a)=>p.evaluate(f,a);const tab=t=>H(t=>document.querySelector('[data-tab='+t+']').click(),t);
// 1 routine listed
await tab('practice');await p.waitForTimeout(300);await H(()=>document.querySelector('#prSeg [data-seg="routines"]').click());await p.waitForTimeout(300);
const rt=await H(()=>document.getElementById('practice').innerText);ok(/Write with a little help/.test(rt)&&/ideas to choose from, not finished parts/.test(rt),nm+': routine Write with a little help is listed');
// 2 search finds the ideas
await H(()=>document.querySelector('#prSeg [data-seg="ideas"]').click());await p.waitForTimeout(200);
await H(()=>{const s=document.getElementById('prSearch');s.value='write help';s.dispatchEvent(new Event('input',{bubbles:true}))});await p.waitForTimeout(300);
const found=await H(()=>[...document.querySelectorAll('#prList [data-id^="wh-"]')].map(e=>e.dataset.id));ok(found.length>=8,nm+': search "write help" finds '+found.length+' of the 10 ideas');
// 3 every Set it up lands in the right place
const cases=[['wh-next-note','harmonizer',()=>document.getElementById('hzSuggChk')?.checked],
 ['wh-cell','harmonizer',()=>document.getElementById('hzIdeas')?.open&&/Answer|Upside down/.test(document.getElementById('hzIdeas').innerText)],
 ['wh-land','harmonizer',()=>document.getElementById('hzIdeas')?.open&&/I know where I want to land/.test(document.getElementById('hzIdeas').innerText)&&/aim for/i.test(document.getElementById('hzIdeas').innerText)],
 ['wh-rhythm','harmonizer',()=>document.getElementById('hzIdeas')?.open&&/Start tapping/.test(document.getElementById('hzIdeas').innerText)],
 ['wh-vocal','harmonizer',()=>document.getElementById('hzHL')?.open],
 ['wh-melody-chords','harmonizer',()=>true],['wh-smooth','explorer',()=>!!document.getElementById('exProgression')],['wh-sketch','progGen',()=>true],
 ['wh-what-next','harmonic',()=>document.getElementById('harmonic').classList.contains('hmNeonMode')],['wh-steal','transLab',()=>true]];
for(const [id,page,chk] of cases){
 await tab('practice');await p.waitForTimeout(150);
 await H(id=>{const s=document.getElementById('prSearch');s.value='write help';s.dispatchEvent(new Event('input',{bubbles:true}))},id);await p.waitForTimeout(200);
 const clicked=await H(id=>{const card=document.querySelector('#prList [data-id="'+id+'"]');if(!card)return 'no card';let b=[...card.querySelectorAll('button')].find(x=>/^Set it up/.test(x.textContent.trim()));if(!b){card.querySelector('summary,button,.prHead')?.click();b=[...card.querySelectorAll('button')].find(x=>/^Set it up/.test(x.textContent.trim()))}if(!b)return 'no button';b.click();return 'ok'},id);
 if(clicked!=='ok'){await H(id=>{const x=window.GuitarLabPractice;},id)}
 await p.waitForTimeout(700);
 const r=await H(([page,chk])=>{const t=document.getElementById(page);const vis=t&&getComputedStyle(t).display!=='none'&&t.offsetHeight>0;const coach=document.getElementById('prCoach');return {vis,coach:!!coach&&!coach.hidden&&coach.innerText.slice(0,60),chk:(new Function('return ('+chk+')()'))()}},[page,chk.toString()]);
 ok(clicked==='ok'&&r.vis&&r.coach&&r.chk,nm+': '+id+' → '+page+' ('+clicked+', coach: '+(r.coach||'none').replace(/\s+/g,' ')+', target ok: '+r.chk+')');
}
// 4 chord tray: How the voices move
await tab('explorer');await p.waitForTimeout(400);
await H(()=>{const c=document.getElementById('exProgressionClear');if(c&&!c.hidden)c.click()});
const setChord=async(r,q)=>{await H(([r,q])=>{const set=(id,v)=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))};set('exRoot',r);set('exQuality',q)},[String(r),q]);await p.waitForTimeout(250);await H(()=>document.getElementById('exProgressionAdd').click());await p.waitForTimeout(100)};
await setChord(0,'maj');await setChord(9,'min');await setChord(5,'maj');await setChord(7,'maj');
const f1=await H(()=>{const d=document.getElementById('exProgressionFlow');return d&&{hidden:d.hidden,sum:d.querySelector('summary').textContent,rows:[...d.querySelectorAll('li')].map(l=>l.textContent.replace(/\s+/g,' '))}});
ok(f1&&!f1.hidden&&f1.rows.length===4&&/How the voices move/.test(f1.sum),nm+': flow panel shows 3 changes + back to the start · '+(f1&&f1.sum));
ok(f1&&f1.rows.every(r=>/(stay|→|adds|drops|Same notes)/.test(r)),nm+': each change says what stays and what moves · '+(f1&&f1.rows[0]));
await H(()=>document.getElementById('exProgressionSmooth').click());await p.waitForTimeout(200);
const f2=await H(()=>{const d=document.getElementById('exProgressionFlow');return {sum:d.querySelector('summary').textContent,smooth:[...d.querySelectorAll('li:not(.loop)')].filter(l=>l.classList.contains('smooth')).length}});
ok(f2.smooth>=2,nm+': after Smooth the voice leading most changes are smooth · '+f2.sum);console.log(await H(()=>[...document.querySelectorAll('#exProgressionFlow li')].map(l=>l.textContent).join(' | ')));
await H(()=>{const d=document.getElementById('exProgressionFlow');d.open=true;d.scrollIntoView({block:'center'})});await p.waitForTimeout(200);
try{await p.locator('#exProgressionFlow').screenshot({path:SHOT+'flow_'+nm+'.png',timeout:6000})}catch(e){console.log('shot skipped',nm)}
await H(()=>document.getElementById('exProgressionClear').click());await p.waitForTimeout(100);
ok(await H(()=>document.getElementById('exProgressionFlow').hidden),nm+': panel hides with fewer than 2 chords');
ok(!await H(()=>document.documentElement.scrollWidth>innerWidth+1),nm+': no sideways scroll');
await p.close()}
ok(!errs.length,'no errors '+errs.join(' | '));await b.close()})();
