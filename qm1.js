// qm1 — 5 Dec 2026 (Maddie): Theory Quizzer, your own modes. Make a mode (name, its drills, a difficulty), save it, pick it
// beside All / Intervals / Keys / Chords, change it, delete it (and bring it back); it stays after reloading. Desktop + phone.
const {chromium}=require('playwright');let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};const OUT=(process.env.GL_SHOTS||require('os').tmpdir());
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h,nm] of [[1440,1000,'d'],[390,844,'m']]){const ctx=await b.newContext({viewport:{width:w,height:h}});
 await ctx.addInitScript(()=>{window.addEventListener('error',e=>{try{(window.top.__frameErrs=window.top.__frameErrs||[]).push((window.__GL_EMBED||'site')+': '+e.message)}catch(x){}})});
 const p=await ctx.newPage();p.on('pageerror',e=>errs.push(nm+' PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/file:|net::/.test(m.text()))errs.push(nm+' console '+m.text().slice(0,160))});
 const H=(f,a)=>p.evaluate(f,a);
 const open=async()=>{await p.goto('file://'+__dirname+'/current.html');await p.waitForTimeout(1500);await H(()=>document.querySelector('#lab nav button[data-tab=theoryQuiz]').click());await p.waitForTimeout(1800);const fh=await p.$('#theoryQuiz iframe');return fh.contentFrame()};
 let F=await open();const E=(f,a)=>F.evaluate(f,a);
 const stored=()=>H(()=>{try{return (JSON.parse(localStorage.getItem('gooby.progress.v1')||'{}').settings||{})}catch(e){return {}}});
 await E(()=>{const b=[...document.querySelectorAll('.level-btn')].find(x=>/Medium/.test(x.textContent));b&&b.click()});await p.waitForTimeout(300);
 // 1 the Quiz tab offers to make one
 const chip=await E(()=>{const c=[...document.querySelectorAll('#secBar .my-chip')];return c.map(x=>x.textContent)});
 ok(chip.length===1&&chip[0]==='+ Make your own mode',`${nm}: under All · Intervals · Keys · Chords: “${chip.join(' | ')}”`);
 await E(()=>document.querySelector('#secBar .my-new').click());await p.waitForTimeout(500);
 const ed=await E(()=>({set:!document.getElementById('view-settings').hidden,ed:!document.getElementById('myModeEd').hidden,title:document.querySelector('#myModeEd .my-ed-title').textContent,groups:document.querySelectorAll('#myModeEd .my-dg').length,from:[...document.querySelectorAll('#myModeEd .my-from .preset')].map(b=>b.textContent)}));
 ok(ed.set&&ed.ed&&ed.title==='A new mode'&&ed.groups>=5&&ed.from.includes('Intervals')&&ed.from.includes('Nothing'),`${nm}: it opens Settings → My modes with a new mode: ${ed.groups} drill groups, start from ${ed.from.slice(0,4).join(', ')}…`);
 // 2 an empty mode is refused
 await E(()=>[...document.querySelectorAll('#myModeEd .my-from .preset')].find(b=>b.textContent==='Nothing').click());await p.waitForTimeout(150);
 await E(()=>document.querySelector('#myModeEd .my-save').click());await p.waitForTimeout(150);
 ok(await E(()=>!document.getElementById('myModeErr').hidden&&/at least one drill/.test(document.getElementById('myModeErr').textContent)),`${nm}: a mode with no drills is not saved (it says why)`);
 // 3 name it, start from Intervals, add one more drill, pick Hard, save
 await F.fill('#myModeName','Neck and intervals');
 await E(()=>[...document.querySelectorAll('#myModeEd .my-from .preset')].find(b=>b.textContent==='Intervals').click());await p.waitForTimeout(150);
 const t1=await E(()=>document.getElementById('myModeTotal').textContent);
 const extra=await E(()=>{const g=[...document.querySelectorAll('#myModeEd .my-dg')].find(x=>x.querySelector('.dg-count').textContent.startsWith('0 of'));g.open=true;const row=g.querySelector('.row');row.click();return {grp:g.dataset.mygroup,name:row.querySelector('.row-label').textContent,count:g.querySelector('.dg-count').textContent}});
 const t2=await E(()=>document.getElementById('myModeTotal').textContent);
 ok(/^5 drills/.test(t1)&&/^6 drills/.test(t2)&&/^1 of/.test(extra.count),`${nm}: start from Intervals (${t1}), add “${extra.name}” from ${extra.grp} (${t2})`);
 await E(()=>document.querySelector('#myModeEd [data-mylevel="hard"]').click());await p.waitForTimeout(150);
 ok(await E(()=>document.getElementById('myModeName').value)==='Neck and intervals',`${nm}: the name stays while you change things`);
 await E(()=>document.querySelector('#myModeEd .my-save').click());await p.waitForTimeout(400);
 const row=await E(()=>{const r=document.querySelector('#myModeList .my-row');return r&&{label:r.querySelector('.row-label').textContent,sub:r.querySelector('.row-sub').textContent,msg:document.querySelector('#myModeList .my-msg')?.textContent||''}});
 ok(row&&row.label==='Neck and intervals'&&/^6 drills · Hard: /.test(row.sub)&&/Saved/.test(row.msg),`${nm}: saved: “${row&&row.label}” · ${row&&row.sub.slice(0,60)}`);
 await p.waitForTimeout(1800);let st=await stored();const mode=(st.modes||[])[0];
 ok(mode&&mode.name==='Neck and intervals'&&mode.drills.length===6&&mode.level==='hard',`${nm}: kept in your saved progress (gooby.progress.v1): ${mode&&mode.drills.join(', ')}`);
 // 4 the same name twice is refused
 await E(()=>document.getElementById('myModeAdd').click());await p.waitForTimeout(200);await F.fill('#myModeName','neck and intervals');
 await E(()=>document.querySelector('#myModeEd .my-save').click());await p.waitForTimeout(150);
 ok(await E(()=>/already have a mode with that name/.test(document.getElementById('myModeErr').textContent)),`${nm}: a second mode with the same name is refused`);
 await E(()=>document.querySelector('#myModeEd .my-cancel').click());await p.waitForTimeout(150);
 // 5 pick it on the Quiz tab: only its drills come up, at Hard
 await E(()=>document.getElementById('tab-quiz').click());await p.waitForTimeout(300);
 const names=await E(()=>{const st=JSON.parse(localStorage.getItem('gooby.progress.v1')).settings;return st.modes[0].drills.map(id=>(typeof Quiz!=='undefined'&&Quiz.DRILL[id])?Quiz.DRILL[id].name:id)});
 const chips2=await E(()=>[...document.querySelectorAll('#secBar .my-chip')].map(x=>x.textContent));
 ok(chips2.join('|')==='Neck and intervals|+ New mode',`${nm}: the Quiz tab shows your mode: ${chips2.join(' · ')}`);
 const seen=new Set();let allIn=true;
 for(let i=0;i<8;i++){await E(()=>document.querySelector('#secBar [data-section="all"]').click());await p.waitForTimeout(80);await E(()=>document.querySelector('#secBar [data-mymode]').click());await p.waitForTimeout(120);
  const d=await E(()=>document.getElementById('qDrill').textContent);seen.add(d);if(!names.includes(d))allIn=false}
 const lv=await E(()=>({chip:document.getElementById('levelChip').textContent,pressed:document.querySelector('#secBar [data-mymode]').getAttribute('aria-pressed'),built:[...document.querySelectorAll('#secBar .sec-seg button')].some(b=>b.getAttribute('aria-pressed')==='true')}));
 ok(allIn&&seen.size>=2&&lv.pressed==='true'&&!lv.built,`${nm}: picking it asks only its drills (${[...seen].join(', ')})`);
 ok(/Hard/.test(lv.chip),`${nm}: and switches the difficulty to Hard (“${lv.chip}”)`);
 // 6 after reloading it is still there and still picked
 await p.waitForTimeout(1800);F=await open();
 const back=await E(()=>({chips:[...document.querySelectorAll('#secBar .my-chip')].map(x=>x.textContent+':'+x.getAttribute('aria-pressed'))}));
 ok(back.chips[0]==='Neck and intervals:true',`${nm}: after reloading: ${back.chips.join(' · ')}`);
 // 7 change it: rename, Any difficulty
 await E(()=>document.getElementById('tab-settings').click());await p.waitForTimeout(200);
 await E(()=>document.querySelector('#myModeList .my-edit').click());await p.waitForTimeout(300);
 ok(await E(()=>document.querySelector('#myModeEd .my-ed-title').textContent==='Change this mode'&&document.getElementById('myModeName').value==='Neck and intervals'&&/^6 drills/.test(document.getElementById('myModeTotal').textContent)),`${nm}: Edit opens it with its name and 6 drills`);
 await F.fill('#myModeName','Intervals plus');await E(()=>document.querySelector('#myModeEd [data-mylevel="null"]').click());await p.waitForTimeout(100);
 await E(()=>document.querySelector('#myModeEd .my-save').click());await p.waitForTimeout(1900);st=await stored();
 ok(st.modes.length===1&&st.modes[0].name==='Intervals plus'&&st.modes[0].level===null&&st.modes[0].id===mode.id&&st.section==='my:'+mode.id,`${nm}: Save changes renames it (same mode, still picked, any difficulty)`);
 // 8 delete asks first, then ↶ Bring it back
 await E(()=>document.querySelector('#myModeList .my-del').click());await p.waitForTimeout(150);
 ok(await E(()=>/Delete it\?/.test(document.querySelector('#myModeList .my-row').textContent)),`${nm}: Delete asks first`);
 await E(()=>document.querySelector('#myModeList .my-del-yes').click());await p.waitForTimeout(1900);st=await stored();
 const gone=await E(()=>({rows:document.querySelectorAll('#myModeList .my-row').length,msg:document.querySelector('#myModeList .my-msg')?.textContent||''}));
 ok(gone.rows===0&&/Deleted “Intervals plus”/.test(gone.msg)&&st.modes.length===0&&st.section==='all',`${nm}: deleted (back to All): “${gone.msg.trim()}”`);
 await E(()=>document.querySelector('#myModeList .my-back').click());await p.waitForTimeout(1900);st=await stored();
 ok(st.modes.length===1&&st.modes[0].name==='Intervals plus'&&st.modes[0].drills.length===6&&st.section==='my:'+mode.id,`${nm}: ↶ Bring it back restores it, still picked`);
 // 9 Save and start makes a second one and goes straight to it
 await E(()=>document.getElementById('myModeAdd').click());await p.waitForTimeout(200);await F.fill('#myModeName','Chord spelling');
 await E(()=>[...document.querySelectorAll('#myModeEd .my-from .preset')].find(b=>b.textContent==='Chords').click());await p.waitForTimeout(100);
 await E(()=>document.querySelector('#myModeEd .my-save-start').click());await p.waitForTimeout(500);
 const ss=await E(()=>({quiz:!document.getElementById('view-quiz').hidden,chips:[...document.querySelectorAll('#secBar .my-chip')].map(x=>x.textContent+(x.getAttribute('aria-pressed')==='true'?'*':''))}));
 ok(ss.quiz&&ss.chips.join('|')==='Intervals plus|Chord spelling*|+ New mode',`${nm}: Save and start: ${ss.chips.join(' · ')}`);
 // 10 fits the screen
 for(const v of ['settings','quiz']){await E(v=>document.getElementById('tab-'+v).click(),v);await p.waitForTimeout(250);
  ok(!await H(()=>document.documentElement.scrollWidth>innerWidth+1)&&await E(()=>document.documentElement.scrollWidth<=innerWidth+1),`${nm}: ${v} fits, no sideways scroll`)}
 await E(()=>document.getElementById('tab-settings').click());await p.waitForTimeout(200);await E(()=>document.getElementById('myModes').scrollIntoView({block:'start'}));await p.waitForTimeout(300);await p.screenshot({path:OUT+'/qm1-'+nm+'.png'});
 const fe=await H(()=>window.__frameErrs||[]);fe.forEach(x=>errs.push(nm+' frame '+x));
 await ctx.close()}
ok(!errs.length,'no errors'+(errs.length?' · '+errs.slice(0,4).join(' | '):''));
console.log(fails?'ERRORS: '+fails:'ERRORS: none');await b.close()})();
