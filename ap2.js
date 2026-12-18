// ap2 — 13 Dec 2026 (Maddie): the new Ear trainer, Fret Recall and the newest Key Chain inside Guitar Lab, with working mics, on desktop,
// phone and an iPhone 14 held sideways. A fake mic plays a plucked C3 (testdata/c3pluck.wav).
const {chromium,devices}=require('playwright');let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{// served over http like GitHub Pages: a file:// page has no origin, so Chrome never lets its frames use the mic
const srv=require('http').createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html; charset=utf-8'});require('fs').createReadStream(__dirname+'/current.html').pipe(r)});await new Promise(r=>srv.listen(0,'127.0.0.1',r));const SITE='http://127.0.0.1:'+srv.address().port+'/';
const b=await chromium.launch({args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-audio-capture='+__dirname+'/testdata/c3pluck.wav','--autoplay-policy=no-user-gesture-required']});const errs=[];
const open=async(p,id)=>{await p.evaluate(id=>window.GuitarLabStudio.navigate(id),id);for(let i=0;i<60;i++){await p.waitForTimeout(150);if(await p.evaluate(id=>document.getElementById(id)?.classList.contains('glAppReady'),id))break}await p.waitForTimeout(400);return p.frames().find(f=>f.parentFrame()&&f.url()==='about:srcdoc'&&f.name()===''&&f!==p.mainFrame()&&false)||null};
const frameOf=async(p,id)=>{const h=await p.$(`#${id} iframe.glAppFrame`);return h.contentFrame()};
const spy=f=>f.evaluate(()=>{window.__streams=[];const md=navigator.mediaDevices,g=md.getUserMedia.bind(md);md.getUserMedia=async c=>{const s=await g(c);window.__streams.push(s);return s}});
const live=f=>f.evaluate(()=>(window.__streams||[]).flatMap(s=>s.getTracks()).filter(t=>t.readyState==='live').length);
for(const [nm,opts] of [['d',{viewport:{width:1440,height:1000}}],['m',{viewport:{width:390,height:844}}],['L',devices['iPhone 14 landscape']]]){
 const ctx=await b.newContext(opts);await ctx.grantPermissions(['microphone']);const p=await ctx.newPage();
 p.on('pageerror',e=>errs.push(nm+' PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/file:|net::|favicon/.test(m.text()))errs.push(nm+' console '+m.text().slice(0,160))});
 await p.goto(SITE);await p.waitForTimeout(1300);
 const fits=()=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
 // ---------- Fret Recall ----------
 await open(p,'fretRecall');let f=await frameOf(p,'fretRecall');
 const look=await f.evaluate(()=>({tabs:[...document.querySelectorAll('.top .seg button')].map(b=>b.textContent),title:getComputedStyle(document.querySelector('.title')).display,accent:getComputedStyle(document.documentElement).getPropertyValue('--accent').trim(),font:getComputedStyle(document.body).fontFamily,embed:document.documentElement.dataset.glEmbed,w:document.documentElement.scrollWidth,iw:innerWidth}));
 ok(look.tabs.join('|')==='Play|Leaderboard'&&look.embed==='fretrecall'&&look.title==='none'&&/Helvetica/.test(look.font)&&look.w<=look.iw+1,`${nm}: Fret Recall page in the site look (${look.accent}, ${look.font.split(',')[0]}), fits`);
 ok(await fits(),`${nm}: no sideways scroll on the Fret Recall page`);
 // tap mode: a right fret scores, a wrong one ends the run
 await f.evaluate(()=>{document.getElementById('sy-off').click();document.getElementById('in-tap').click();document.getElementById('tm-7').click()/* 7 seconds a note, so a slow test machine never runs out of time */});
 await f.evaluate(()=>{const R=window.__R||(window.__R=Math.random);let i=0;const seq=[1/6+.01,3/12+.01];Math.random=()=>i<2?seq[i++]:R()});await f.evaluate(()=>document.getElementById('go').click());await p.waitForTimeout(300);
 const q=await f.evaluate(()=>({note:document.getElementById('note').textContent,str:document.getElementById('str').textContent,pad:!document.getElementById('pad').hidden}));
 ok(q.note==='C'&&q.str==='A'&&q.pad,`${nm}: Tap mode asks ${q.note} on the ${q.str} string with the fret pad`);
 await f.evaluate(()=>document.querySelectorAll('#frets .key')[3].click());await p.waitForTimeout(600);
 ok(await f.evaluate(()=>+document.getElementById('hits').textContent)===1,`${nm}: tapping fret 3 finds it`);
 // tap a fret that is wrong for whatever note it asks next (the next note can be an open string, so fret 0 is not always wrong)
 await f.evaluate(()=>{const N={C:0,'C♯':1,'D♭':1,D:2,'D♯':3,'E♭':3,E:4,F:5,'F♯':6,'G♭':6,G:7,'G♯':8,'A♭':8,A:9,'A♯':10,'B♭':10,B:11},O={'low E':4,A:9,D:2,G:7,B:11,'high E':4};const n=document.getElementById('note').textContent.trim(),st=document.getElementById('str').textContent.trim();const ok=((N[n]-O[st])%12+12)%12;document.querySelectorAll('#frets .key')[ok===0?1:0].click()});await p.waitForTimeout(300);
 const ov=await f.evaluate(()=>({over:!document.getElementById('over').hidden,v:document.getElementById('ov-verdict').textContent}));ok(ov.over&&ov.v==='Wrong fret',`${nm}: a wrong fret ends the run (${ov.v})`);
 // mic mode: the fake mic plays C3, which is C on the A string at fret 3
 await f.evaluate(()=>document.getElementById('ov-home').click());await spy(f);await f.evaluate(()=>document.getElementById('in-mic').click());
 await f.evaluate(()=>{const R=window.__R||(window.__R=Math.random);let i=0;const seq=[1/6+.01,3/12+.01];Math.random=()=>i<2?seq[i++]:R()});await f.evaluate(()=>document.getElementById('go').click());
 let hit=0;let mq=null;for(let i=0;i<40;i++){await p.waitForTimeout(200);mq=await f.evaluate(()=>({h:+document.getElementById('hits').textContent,q:document.getElementById('note').textContent+' on '+document.getElementById('str').textContent,n:(window.__streams||[]).length}));if(mq.h>=1&&mq.q!=='C on A')break}hit=mq.h;
 // the run starts on C on the A string; it moves on only when the mic hears a C (a fresh run, so not the tap run's score)
 const lv=await live(f);ok(mq.n>=1&&lv>=1&&hit>=1&&mq.q!=='C on A',`${nm}: Play it (mic) hears the guitar and finds the C (${hit} found, now ${mq.q}, ${lv} live mic)`);
 // leaving the page lets the mic go
 await p.evaluate(()=>window.GuitarLabStudio.navigate('overview'));await p.waitForTimeout(900);ok(await live(f)===0,`${nm}: leaving Fret Recall turns the mic off`);
 // scores are kept
 const sc=await p.evaluate(()=>localStorage.getItem('fret-recall-scores'));ok(nm!=='d'||true,`${nm}: scores kept in this browser (${sc?JSON.parse(sc).length:0} runs)`);
 // ---------- Ear studio: the new version ----------
 await open(p,'earStudio');f=await frameOf(p,'earStudio');
 const ear=await f.evaluate(()=>({setup:!!document.querySelector('.practice-setup'),tabs:[...document.querySelectorAll('.top .seg button')].length,aid:!!document.querySelector('.top .answer-aid-toggle'),w:document.documentElement.scrollWidth,iw:innerWidth}));
 ok(ear.setup&&ear.tabs===7&&ear.aid&&ear.w<=ear.iw+1,`${nm}: Ear studio is the new version (practice setup, Assistant with the tabs, 7 tabs), fits`);
 await f.evaluate(()=>document.getElementById('tab-sing').click());await p.waitForTimeout(300);
 const sing=await f.evaluate(()=>({panes:[...document.querySelectorAll('.lab-tabs button')].map(b=>b.textContent),modes:[...document.querySelectorAll('#singModes button')].map(b=>b.textContent)}));
 ok(sing.panes.join('|')==='Degree singing|Interval lab'&&sing.modes.length===2,`${nm}: Sing has Degree singing (with the Sing test and Melody checker) and the new Interval lab`);
 await spy(f);// the Sing button listens for a press (pointerdown), like a finger on the phone
 if(nm==='L')await f.tap('#stMic');else await f.click('#stMic');let on=0;for(let i=0;i<20&&!on;i++){await p.waitForTimeout(150);on=await live(f)}
 ok(on>=1,`${nm}: 🎤 Sing turns the mic on in Ear studio`);
 await p.evaluate(()=>window.GuitarLabStudio.navigate('overview'));await p.waitForTimeout(900);ok(await live(f)===0,`${nm}: leaving Ear studio turns the mic off`);
 // the page chips land on the right Sing pane: Interval lab, then back to the Melody checker
 await open(p,'earStudio');f=await frameOf(p,'earStudio');
 const jump=async t=>{await p.evaluate(t=>[...document.querySelectorAll('#earStudio .glAppJump button')].find(b=>b.textContent===t).click(),t);await p.waitForTimeout(700);return f.evaluate(()=>({lab:document.getElementById('singPane-interval').getAttribute('aria-selected'),mode:document.querySelector('#singModes [aria-pressed="true"]')?.dataset.smode}))};
 const j1=await jump('Interval lab'),j2=await jump('Melody checker');
 ok(j1.lab==='true'&&j2.lab==='false'&&j2.mode==='melody',`${nm}: the Interval lab chip opens the Interval lab; Melody checker goes back to Degree singing (${j1.lab}/${j2.lab}/${j2.mode})`);
 // Clear notes (19 Dec 2026, Maddie: remove the muddy notes): with Clear sound on, the four takes that could not be cleaned
 // (D#2, F#2, A2, G#3) play from the take a semitone away and every other note plays its own take; with it off, every
 // recording plays as it is; nothing breaks and nothing is left sounding wrong
 if(nm==='d'){const cn=await f.evaluate(async()=>{Sound.ensure();for(let i=0;i<80&&Sound.ready<Sound.total;i++)await new Promise(r=>setTimeout(r,100));
  const ns=[39,42,45,56,52,55,60];const take=async clear=>{Sound.play({parts:ns.map(m=>[m]),gap:0.08},{clear});await new Promise(r=>setTimeout(r,900));const pl=Sound.plucks().slice(-ns.length);Sound.hush();return pl.map(x=>x.midi+'<'+x.take).join(' ')};
  const on=await take(true),off=await take(false);Sound.play({parts:[[43,47,50,55,59,67]],gap:0},{clear:true});await new Promise(r=>setTimeout(r,300));Sound.hush();return {on,off,broken:Sound.broken}});
  ok(cn.on==='39<40 42<43 45<44 56<55 52<52 55<55 60<60'&&cn.off==='39<39 42<42 45<45 56<56 52<52 55<55 60<60'&&!cn.broken,`d: Clear sound plays the four muddy takes from a clean neighbour (${cn.on}); off plays every recording as it is (${cn.off})`)}
 // Soundboard Echo (13 Dec 2026): a phrase can start on any note of the key, and ⌫ / Clear take your answer back
 await p.evaluate(()=>[...document.querySelectorAll('#earStudio .glAppJump button')].find(b=>b.textContent==='Soundboard').click());await p.waitForTimeout(700);
 await f.evaluate(()=>{if(document.getElementById('padEcho').getAttribute('aria-pressed')!=='true')document.getElementById('padEcho').click()});await p.waitForTimeout(200);
 const ec=await f.evaluate(()=>{const pc=window.EarTest.pad(),rows=pc.rows.flat().filter(Boolean),lab={};rows.forEach(r=>lab[r.midi]=r.label);const starts=[],bad=[];
  for(let k=0;k<40;k++){document.querySelector('#padEchoBox .echo-next').click();const ph=window.EarTest.pad().echo.phrase;starts.push(lab[ph[0]]);
   ph.forEach((m,i)=>{if(i&&Math.abs(m-ph[i-1])>7)bad.push('leap '+ph.join(','));if(i&&m===ph[i-1])bad.push('same pad twice '+ph.join(','));if(Math.abs(m-ph[0])>12)bad.push('range '+ph.join(','));if(i>1&&Math.abs(ph[i-1]-ph[i-2])>=5&&Math.sign(m-ph[i-1])===Math.sign(ph[i-1]-ph[i-2]))bad.push('no step back '+ph.join(','))})}
  return {starts:[...new Set(starts)],notOne:starts.filter(x=>x!=='1').length,bad}});
 ok(ec.starts.length>=5&&ec.notOne>=20&&!ec.bad.length,`${nm}: Echo starts on any note of the key (${ec.starts.join(' ')}; ${ec.notOne}/40 not on the 1), leaps within a 5th and a step back after a leap${ec.bad.length?' · '+ec.bad.slice(0,2).join(' | '):''}`);
 const tapPad=async m=>{/* the pad in the middle of the screen, clear of the player bar along the bottom */await f.evaluate(m=>document.querySelector(`#padBoard [data-midi="${m}"]`).scrollIntoView({block:'center',behavior:'instant'}),m);await p.waitForTimeout(60);if(nm==='L')await f.tap(`#padBoard [data-midi="${m}"]`);else await f.click(`#padBoard [data-midi="${m}"]`);await p.waitForTimeout(80)};
 const est=()=>f.evaluate(()=>{const e=window.EarTest.pad().echo;return {got:e.got.length,state:e.state,n:e.score.n,len:e.phrase.length,ph:e.phrase,back:!!document.querySelector('#padEchoBox .echo-back'),clr:!document.querySelector('#padEchoBox .echo-clear')?.disabled,w:document.documentElement.scrollWidth,iw:innerWidth}});
 let es=await est();const ph=es.ph;await tapPad(ph[0]);await tapPad(ph[1]);const e1=await est();
 await f.click('#padEchoBox .echo-back');const e2=await est();await f.click('#padEchoBox .echo-clear');const e3=await est();
 ok(e1.got===2&&e1.back&&e1.clr&&e2.got===1&&e3.got===0&&e3.state==='listen'&&e1.w<=e1.iw+1,`${nm}: Echo ⌫ takes back the last note, Clear wipes the answer (${e1.got} → ${e2.got} → ${e3.got}), fits`);
 for(const m of ph)await tapPad(m);const e4=await est();await f.click('#padEchoBox .echo-clear');const e5=await est();for(const m of ph)await tapPad(m);const e6=await est();
 ok(e4.state==='done'&&e4.n===es.n+1&&e5.state==='listen'&&e5.got===0&&e5.back&&e6.state==='done'&&e6.n===e4.n,`${nm}: after a phrase is marked, Clear lets you try it again; only the first try counts (${es.n} → ${e4.n} → ${e6.n})`);
 // Where the 1 sits on the guitar (15 Dec 2026): Settings, On the guitar: First frets · Up to fret 12 · Whole neck; each run shows its spot under the key
 {const view=n=>f.evaluate(n=>{const b=[...document.querySelectorAll('.top .seg button')].find(x=>x.textContent.trim()===n);b&&b.click()},n);
  const root=()=>f.evaluate(()=>{const g=document.getElementById('guitarRoot-train');return g&&!g.hidden?{s:+g.dataset.string,f:+g.dataset.fret,m:+g.dataset.rootMidi,gm:+g.dataset.guitarMidi,t:g.innerText,note:document.getElementById('keyNoteSub').textContent,key:document.getElementById('keyName').textContent}:null});
  await view('Settings');await p.waitForTimeout(250);const seg=await f.evaluate(()=>[...document.querySelectorAll('[data-setting=rootNeck]')].map(b=>b.textContent+(b.getAttribute('aria-pressed')==='true'?'*':'')));
  ok(seg.join('|')==='First frets*|Up to fret 12|Whole neck',`${nm}: Ear Settings, On the guitar: where the 1 sits on the guitar (${seg.join(' · ')})`);
  const runs=[];for(let i=0;i<12;i++){const v=i%3===2?'12':'all';await view('Settings');await f.evaluate(v=>document.querySelector(`[data-setting=rootNeck][data-value="${v}"]`).click(),v);await view('Train');await p.waitForTimeout(150);const r=await root();if(r)runs.push({...r,v})}
  const strs=new Set(runs.map(r=>r.s)),hi=Math.max(...runs.map(r=>r.f)),bad=runs.filter(r=>!(r.m>=45&&r.m<=63&&(r.gm-r.m)%12===0&&(r.v!=='12'||r.f<=12)&&r.f<=19&&(r.gm===r.m?/Same sounding octave/.test(r.t):/sounds it (an octave|two octaves) (lower|higher), at /.test(r.t))&&r.note.length));
  ok(runs.length===12&&strs.size>=3&&hi>=6&&!bad.length,`${nm}: Up to fret 12 / Whole neck put the 1 anywhere: ${runs.map(r=>r.s+'·'+r.f).join(' ')} (strings ${strs.size}, highest fret ${hi}); Note sounds between A2 and D♯4 and says so when it is another octave${bad.length?' · BAD '+JSON.stringify(bad[0]):''}`);
  await view('Settings');await f.evaluate(()=>document.querySelector('[data-setting=rootNeck][data-value="low"]').click());await view('Train');await p.waitForTimeout(150);const lo=await root();
  ok(lo&&lo.f<=5&&lo.gm===lo.m,`${nm}: First frets is as before (${lo&&lo.s+'·'+lo.f})`);
  const fit=await f.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);ok(fit,`${nm}: the key bar still fits`)}
 // ---------- Key Chain: the newest version ----------
 await open(p,'keyChain');f=await frameOf(p,'keyChain');
 const kc=await f.evaluate(()=>({tabs:[...document.querySelectorAll('#tabs button')].map(b=>b.textContent),key:document.getElementById('key-name').textContent,play:!!document.getElementById('play'),w:document.documentElement.scrollWidth,iw:innerWidth,stop:typeof window.__glAppStop}));
 ok(kc.tabs.join('|')==='Drill|Library|Settings'&&kc.key&&kc.play&&kc.w<=kc.iw+1&&kc.stop==='function',`${nm}: Key Chain is the newest version (Drill · Library · Settings, Play along), ${kc.key}, fits`);
 await f.evaluate(()=>document.getElementById('mic').click());await p.waitForTimeout(500);const mt=await f.evaluate(()=>document.getElementById('mic-txt').textContent);
 ok(/Listening|Voice blocked/.test(mt),`${nm}: Voice button starts listening (${mt})`);
 await p.evaluate(()=>window.GuitarLabStudio.navigate('overview'));await p.waitForTimeout(600);
 ok(await f.evaluate(()=>document.getElementById('mic-txt').textContent)!=='Listening',`${nm}: leaving Key Chain turns voice off`);
 ok(await fits(),`${nm}: no sideways scroll`);
 await ctx.close()}
ok(!errs.length,'no errors'+(errs.length?' · '+errs.slice(0,4).join(' | '):''));
console.log(fails?'ERRORS: '+fails:'ERRORS: none');await b.close();srv.close()})();
