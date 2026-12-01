// 25 Nov: Fills & connections shows just the tab; Why this passage works folded; Reveal tab jumps to it
const {chromium}=require('playwright');const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);const SHOT=(process.env.GL_SHOTS||require('os').tmpdir())+'/';
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h,nm] of [[1440,1000,'d'],[390,844,'m']]){const ctx=await b.newContext({viewport:{width:w,height:h}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(nm+' '+e.message));
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(1300);const H=(f,a)=>p.evaluate(f,a);await H(()=>document.querySelector('#lab nav button[data-tab=transLab]').click());await p.waitForTimeout(400);
await H(()=>document.getElementById('tsGenerate').click());await p.waitForTimeout(900);
const st=()=>H(()=>{const t=document.getElementById('tsTab'),r=t.getBoundingClientRect(),d=document.getElementById('tsWhy');return {btn:document.getElementById('tsReveal').textContent,cells:t.querySelectorAll('.tabCell:not(.isEmpty)').length,nums:[...t.querySelectorAll('.tabCell:not(.isEmpty)')].map(x=>x.textContent).join('').replace(/\D/g,'').length,inView:r.top<innerHeight&&r.bottom>0,why:d&&!d.open,whyTxt:document.getElementById('tsExplanation').innerText.slice(0,40)}});
let s=await st();ok(s.btn==='Hide tab'&&s.nums>0&&s.why&&s.whyTxt==='',nm+': the tab shows; Why this passage works is folded away ('+s.btn+')');
await H(()=>document.getElementById('tsReveal').click());await p.waitForTimeout(300);s=await st();ok(s.btn==='Reveal tab',nm+': Hide tab hides it → button says Reveal tab ('+s.nums+' fret digits left)');
await H(()=>window.scrollTo(0,document.body.scrollHeight));await H(()=>document.getElementById('tsReveal').click());await p.waitForTimeout(700);s=await st();ok(s.btn==='Hide tab'&&s.nums>0&&s.inView,nm+': Reveal tab shows it and jumps to it');
await H(()=>{const d=document.getElementById('tsWhy');d.open=true});await p.waitForTimeout(100);s=await H(()=>document.getElementById('tsExplanation').innerText.slice(0,60));ok(s.length>10,nm+': open Why this passage works when you want it · '+s);await H(()=>{document.getElementById('tsWhy').open=false});
await H(()=>document.getElementById('tsChallenge').click());await p.waitForTimeout(200);s=await st();ok(s.btn==='Reveal tab',nm+': challenge mode hides the tab · '+s.btn);
await H(()=>window.scrollTo(0,0));await H(()=>document.getElementById('tsReveal').click());await p.waitForTimeout(700);s=await st();ok(s.btn==='Hide tab'&&s.inView&&s.nums>0,nm+': Reveal tab in challenge mode jumps to the tab');
await H(()=>document.getElementById('tsChallenge').click());
ok(!await H(()=>document.documentElement.scrollWidth>innerWidth+1),nm+': no sideways scroll');await H(()=>document.getElementById('tsReveal').scrollIntoView({block:'end'}));await p.waitForTimeout(200);await p.screenshot({path:SHOT+'rv-'+nm+'.png'});await ctx.close()}
console.log('ERRORS:',errs.length?errs.join(' | '):'none');await b.close()})();
