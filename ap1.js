// Ear studio (with the Melody checker), Key Chain, Theory Quizzer as site pages; Connect it with a melody labels
const {chromium}=require('playwright');
const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);
const SHOT=(process.env.GL_SHOTS||require('os').tmpdir())+'/';
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h,nm] of [[1440,1000,'d'],[390,844,'m']]){
const ctx=await b.newContext({viewport:{width:w,height:h}});
// every frame reports its errors to the test
await ctx.addInitScript(()=>{window.addEventListener('error',e=>{try{(window.top.__frameErrs=window.top.__frameErrs||[]).push((window.__GL_EMBED||'site')+': '+e.message)}catch(x){}})});
const p=await ctx.newPage();p.on('pageerror',e=>errs.push(nm+' PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/file:|net::/.test(m.text()))errs.push(nm+' console '+m.text().slice(0,160))});
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(1500);
const H=(f,a)=>p.evaluate(f,a);const tab=t=>H(t=>document.querySelector('#lab nav button[data-tab='+t+']').click(),t);
const frameOf=async id=>{const fh=await p.$('#'+id+' iframe');return fh.contentFrame()};
const noSide=async()=>!await H(()=>document.documentElement.scrollWidth>innerWidth+1);
// 1 sidebar and pages
ok(await H(()=>['keyChain','earStudio','theoryQuiz'].every(t=>document.querySelector('#lab nav button[data-tab='+t+']'))),nm+': three new pages in the navigation');
ok(await H(()=>!document.querySelector('#earStudio iframe').getAttribute('srcdoc')),nm+': nothing loads until you open a page');
ok(await H(()=>['earStudio','keyChain','theoryQuiz'].every(t=>document.querySelector('.goalCard[data-go='+t+']'))),nm+': Home has a goal card for each new page');
ok(await H(()=>/Ear studio/.test(document.querySelector('#ear .glAppSee')?.textContent||'')),nm+': Ear training points to Ear studio');
// 2 Ear studio opens, fits, is themed
await tab('earStudio');await p.waitForTimeout(2600);
let F=await frameOf('earStudio');
const t1=await H(()=>{const pg=document.getElementById('earStudio'),f=pg.querySelector('iframe'),d=f.contentDocument;return {ready:pg.classList.contains('glAppReady'),fh:f.getBoundingClientRect().height,bh:d.body.getBoundingClientRect().height,accent:d.documentElement.style.getPropertyValue('--accent'),site:getComputedStyle(document.documentElement).getPropertyValue('--accent').trim(),font:getComputedStyle(d.body).fontFamily,title:getComputedStyle(d.querySelector('.top .title')).display,crumb:document.getElementById('studio-crumb')&&document.getElementById('studio-crumb').textContent}});
ok(t1.ready&&Math.abs(t1.fh-t1.bh)<3,nm+': Ear studio loads and the frame is exactly as tall as the tool ('+Math.round(t1.fh)+'px)');
ok(t1.accent===t1.site&&/GLHelvetica/.test(t1.font)&&t1.title==='none',nm+': the site accent (Midnight since 14 Dec), Helvetica, no second title · '+t1.accent+' '+t1.font.slice(0,20));
ok(await noSide(),nm+': no sideways scroll on Ear studio');
ok(await F.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),nm+': nothing inside Ear studio is wider than the page');
const tabsFit=await F.evaluate(()=>{const s=document.querySelector('.top > .seg');return s.scrollWidth<=s.clientWidth+1});ok(tabsFit,nm+': all seven Ear tabs fit');
// 3 the jump chips open the Melody checker
await H(()=>[...document.querySelectorAll('#earStudio .glAppJump button')].find(b=>b.textContent==='Melody checker').click());await p.waitForTimeout(700);
let st=await F.evaluate(()=>({pane:!document.getElementById('mcPane').hidden,stPane:document.getElementById('stPane').hidden,chips:document.querySelectorAll('#mcTarget .st-chip').length,moves:[...document.querySelectorAll('#mcTarget .mc-move')].map(m=>m.textContent),sub:document.getElementById('mcSub').textContent,first:document.getElementById('mcFirst').hidden,state:window.EarMelody.state()}));
ok(st.pane&&st.stPane&&st.chips===3&&st.moves.length===2,nm+': Melody checker opens with 3 degrees and 2 moves · '+st.state.q.degs.join(' ')+' · '+st.moves.join(' '));
ok(/No root/.test(st.sub)&&st.first,nm+': nothing plays first, and there is no first-note button · '+st.sub);
ok(st.state.q.pos.every((x,i)=>!i||Math.abs(x-st.state.q.pos[i-1])<=6),nm+': moves go the nearest way (a tritone at most)');
ok(await F.evaluate(()=>!window.EarTest.st()||!window.EarTest.st().o.drone),nm+': no drone under the Melody checker');
// 4 sing it: free first note, one note in tune, one a half step out
// Feed on the browser clock, stopping when this note is accepted. Per-frame
// IPC lengthens a hold; continuing after acceptance sings it into the next step.
const feed=(midi,ms)=>F.evaluate(({midi,ms})=>new Promise(resolve=>{
  const end=performance.now()+ms,step=window.EarMelody.state().q.step;
  const finish=()=>{clearInterval(tick);clearTimeout(deadline);resolve()};
  const frame=()=>{
    if(performance.now()>=end)return finish();
    window.EarMelody.frame(midi);
    const q=window.EarMelody.state().q;
    if(q.step!==step||q.phase!=='listen')finish();
  };
  const tick=setInterval(frame,25),deadline=setTimeout(finish,ms);
  frame();
}),{midi,ms});
await F.evaluate(()=>window.EarMelody.listen());await p.waitForTimeout(100);
await feed(57.13,650);
st=await F.evaluate(()=>window.EarMelody.state());
ok(st.q.step===1&&Math.abs(st.q.sung[0]-57.13)<0.02,nm+': holding any note sets the key (first note at '+(st.q.sung[0]||0).toFixed(2)+')');
const t1m=await F.evaluate(()=>window.EarMelody.target(1));
ok(Math.abs(t1m-(57.13+st.q.pos[1]-st.q.pos[0]))<1e-6,nm+': the next note is measured from what you sang · target '+t1m.toFixed(2));
if(nm==='m'||nm==='d'){await feed(t1m+0.04,120);await F.evaluate(()=>document.getElementById('mcMeter').scrollIntoView({block:'center'}));await p.waitForTimeout(150);try{const fh=await p.$('#earStudio iframe');const bb=await F.evaluate(()=>{const r=document.querySelector('.mc-card').getBoundingClientRect();return {y:r.top,h:r.height}});const fb=await fh.boundingBox();await p.screenshot({path:SHOT+'mc_live_'+nm+'.png',clip:{x:0,y:Math.max(0,fb.y+bb.y-60),width:w,height:Math.min(h,bb.h+140)}})}catch(e){console.log('shot',e.message)}}
await feed(t1m+0.08,600);
st=await F.evaluate(()=>window.EarMelody.state());ok(st.q.step===2&&st.q.done[1]===true,nm+': second note sung 8¢ sharp counts as in tune');
const t2m=await F.evaluate(()=>window.EarMelody.target(2));
await feed(t2m+1.05,500);await F.evaluate(()=>window.EarMelody.done());await p.waitForTimeout(150);
st=await F.evaluate(()=>window.EarMelody.state());
const fb=await F.evaluate(()=>document.getElementById('mcFeedback').innerText);
ok(st.q.phase==='done'&&st.q.result.steps[2].off===1&&!st.q.result.ok,nm+': a note a half step high is marked as such');
ok(/1 of 2 in tune/.test(fb)&&/set the key/.test(fb)&&/wanted (up|down)/.test(fb)&&/you (went|stayed)/.test(fb),nm+': feedback names every note and move · '+fb.replace(/\s+/g,' ').slice(0,170));
ok(Object.keys(st.tally).length>=1&&st.score.n===1,nm+': the tally of moves and the score update');
if(nm==='m'||nm==='d'){await F.evaluate(()=>document.getElementById('mcFeedback').scrollIntoView({block:'center'}));await p.waitForTimeout(150);try{const fh=await p.$('#earStudio iframe');const fbx=await fh.boundingBox();const r=await F.evaluate(()=>{const a=document.querySelector('.mc-card').getBoundingClientRect(),c=document.getElementById('mcFeedback').getBoundingClientRect();return {y:Math.min(a.top,c.top),b:Math.max(a.bottom,c.bottom)}});await p.screenshot({path:SHOT+'mc_done_'+nm+'.png',clip:{x:0,y:Math.max(0,fbx.y+r.y-20),width:w,height:Math.min(h,r.b-r.y+40)}})}catch(e){console.log('shot',e.message)}}
// 5 options: hear the first note; judge from the first note; 5 notes, wide leaps
await F.evaluate(()=>window.EarMelody.set({start:'given',judge:'first',len:5,leaps:'wide'}));await p.waitForTimeout(150);
st=await F.evaluate(()=>({s:window.EarMelody.state(),first:document.getElementById('mcFirst').hidden,t0:window.EarMelody.target(0),chips:document.querySelectorAll('#mcTarget .st-chip').length}));
ok(!st.first&&st.t0===st.s.q.midis[0]&&st.chips===5,nm+': Hear the first note shows ► First note, and 5-note melodies work');
await F.evaluate(()=>window.EarMelody.listen());await feed(st.s.q.midis[0]+0.1,550);
const tFirst=await F.evaluate(()=>{const s=window.EarMelody.state();return {t:window.EarMelody.target(3),want:s.q.sung[0]+s.q.pos[3]-s.q.pos[0]}});
ok(Math.abs(tFirst.t-tFirst.want)<1e-6,nm+': From your first note judges note 4 against the first note');
await F.evaluate(()=>{document.getElementById('mcOpts').open=true});await p.waitForTimeout(150);
const opts=await F.evaluate(()=>document.getElementById('mcOptsBody').innerText);ok(/Degrees to use/.test(opts)&&/Before you sing/.test(opts)&&/Your moves/.test(opts),nm+': options list the degrees, the start, and your moves');
await F.evaluate(()=>window.EarMelody.set({start:'free',judge:'step',len:3,leaps:'near'}));
ok(await F.evaluate(()=>{const v=JSON.parse(localStorage.getItem('ear.melody.v1'));return v.mode==='melody'&&v.o.len===3}),nm+': the checker remembers its mode and options');
// 6 Sing test still there; Stop all quiets without errors
await F.evaluate(()=>document.querySelector('#singModes [data-smode="root"]').click());await p.waitForTimeout(200);
ok(await F.evaluate(()=>!document.getElementById('stPane').hidden&&document.getElementById('stRootName').textContent.length>0),nm+': Sing test is back with its root');
await H(()=>document.getElementById('stop-all').click());await p.waitForTimeout(100);
// 7 other Ear views render
for(const v of ['warm','pitch','sounds','stats','settings','train']){await F.evaluate(v=>document.getElementById('tab-'+v).click(),v);await p.waitForTimeout(250)}
ok(await noSide(),nm+': every Ear view fits the page width');
const app=await F.evaluate(()=>/Install Ear|Works offline/.test(document.getElementById('view-settings').innerText));ok(!app,nm+': no separate install section inside Guitar Lab');
// 8 Key Chain
await tab('keyChain');await p.waitForTimeout(1500);F=await frameOf('keyChain');
const kc0=await F.evaluate(()=>document.getElementById('key-name').textContent);
await F.evaluate(()=>document.getElementById('next').click());await F.evaluate(()=>document.querySelector('#opts [data-opt="0"]').click());await p.waitForTimeout(150);
const kc1=await F.evaluate(()=>({key:document.getElementById('key-name').textContent,via:document.getElementById('via').textContent,back:!document.getElementById('back').disabled}));
ok(kc1.key!==kc0&&/from/.test(kc1.via)&&kc1.back,nm+': Key Chain modulates · '+kc0+' → '+kc1.key+' ('+kc1.via+')');
await F.evaluate(()=>document.querySelector('#ex-toggle [data-sw="examples"]').click());await p.waitForTimeout(100);
ok(await F.evaluate(()=>document.querySelectorAll('#opts .ex').length===3),nm+': Show examples writes the bridge chords');
await F.evaluate(()=>document.querySelector('#ex-toggle [data-sw="examples"]').click());
ok(await noSide()&&await F.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),nm+': Key Chain fits');
// 9 Theory Quizzer
await tab('theoryQuiz');await p.waitForTimeout(1600);F=await frameOf('theoryQuiz');
const qz=await F.evaluate(()=>({title:document.title,text:document.body.innerText}));
ok(qz.title==='Theory Quizzer'&&!/gooby/i.test(qz.text),nm+': renamed Theory Quizzer, no Gooby Goober on screen');
await F.evaluate(()=>{const b=[...document.querySelectorAll('.level-btn')].find(x=>/Medium/.test(x.textContent));b&&b.click()});await p.waitForTimeout(300);
const q1=await F.evaluate(()=>({hidden:document.getElementById('quizBody').hidden,hero:document.getElementById('qHero').textContent}));
ok(!q1.hidden&&q1.hero.length>0,nm+': a quiz question appears · '+q1.hero.slice(0,30));
for(const v of ['explore','progress','settings','quiz']){await F.evaluate(v=>document.getElementById('tab-'+v).click(),v);await p.waitForTimeout(250)}
ok(await noSide()&&await F.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),nm+': every Theory Quizzer view fits');
// 10 Practice library: Set it up opens the Melody checker
await tab('practice');await p.waitForTimeout(300);
await H(()=>{const s=document.getElementById('prSearch');s.value='melody checker';s.dispatchEvent(new Event('input',{bubbles:true}))});await p.waitForTimeout(300);
const pr=await H(()=>{const card=document.querySelector('#prList [data-id="as-melody-check"]');if(!card)return 'no card';let bt=[...card.querySelectorAll('button')].find(x=>/^Set it up/.test(x.textContent.trim()));if(!bt){card.querySelector('summary,button,.prHead')?.click();bt=[...card.querySelectorAll('button')].find(x=>/^Set it up/.test(x.textContent.trim()))}if(!bt)return 'no button';bt.click();return 'ok'});
await p.waitForTimeout(1200);F=await frameOf('earStudio');
const pr2=await F.evaluate(()=>!document.getElementById('view-sing').hidden&&!document.getElementById('mcPane').hidden);
ok(pr==='ok'&&pr2,nm+': Practice idea “Sing a melody with no root” sets up the Melody checker ('+pr+')');
// 11 the helper and the search know the pages
ok(await H(()=>{const g=window.GuitarLabHelper;return g&&g.PAGES&&g.PAGES.earStudio==='Ear studio'&&g.GUIDE.some(x=>x[0]==='theoryQuiz')}),nm+': help guide and helper know the new pages');
// 12 Connect it with a melody: the progression's own chords, no template
await tab('progGen');await p.waitForTimeout(300);
await H(()=>{const b=[...document.querySelectorAll('#hpGenerator button')].find(x=>/Generate progression/.test(x.textContent));b&&b.click()});await p.waitForTimeout(250);
const names=await H(()=>[...document.querySelectorAll('#hpResult .hpChordWrap')].map(c=>c.querySelector('.hpChordName,b,strong')?.textContent));
const gen=await H(()=>window.GuitarLabHome.get().atoms.map(a=>a.label));
await H(()=>{const b=[...document.querySelectorAll('button')].find(x=>/Connect it with a melody/.test(x.textContent));b&&b.click()});await p.waitForTimeout(900);
const cn=await H(()=>({title:document.getElementById('tsPhraseTitle').textContent,note:document.getElementById('mfChainNote')&&!document.getElementById('mfChainNote').hidden&&document.getElementById('mfChainNote').textContent,chips:[...document.querySelectorAll('#mfChainChords .mfChainChip b')].map(b=>b.textContent)}));
ok(cn.title===gen.join(' → ')&&cn.chips.join()===gen.join(),nm+': the melody page names the progression by its own chords · '+cn.title);
ok(cn.note&&cn.note.includes(gen[0]+' → '+gen[1])&&/Progression generator/.test(cn.note),nm+': Your progression note says where it came from and which link A and B hold');
(await H(()=>window.__frameErrs||[])).forEach(e=>errs.push(nm+' FRAME '+e));
await ctx.close()}
ok(!errs.length,'no errors '+errs.join(' | '));await b.close()})();
