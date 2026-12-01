// 25 Nov: ✎ Write your own progression + type any chord in Swap, then Save
const {chromium}=require('playwright');const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);const SHOT=(process.env.GL_SHOTS||require('os').tmpdir())+'/';
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h,nm] of [[1440,1000,'d'],[390,844,'m']]){const ctx=await b.newContext({viewport:{width:w,height:h}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(nm+' '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/file:|net::/.test(m.text()))errs.push(nm+' console '+m.text().slice(0,140))});
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(1300);const H=(f,a)=>p.evaluate(f,a);await H(()=>document.querySelector('#lab nav button[data-tab=progGen]').click());await p.waitForTimeout(400);
const chords=()=>H(()=>[...document.querySelectorAll('#hpResult .hpChord')].map(b=>b.querySelector('b,strong,.hpChordName')?b.querySelector('b,strong,.hpChordName').textContent.trim():b.textContent.trim().split('\n')[0]).join(' | '));
const use=async t=>{await H(t=>{const i=document.getElementById('hpOwnIn');i.value=t;i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))},t);await p.waitForTimeout(250);return H(()=>({st:document.getElementById('hpStatus').textContent,msg:document.getElementById('hpOwnMsg').textContent,key:document.getElementById('hpKey').selectedOptions[0].textContent,mode:document.getElementById('hpMode').value,n:document.querySelectorAll('#hpResult .hpChord').length}))};
await H(()=>document.getElementById('hpOwnBtn').click());let s=await H(()=>({open:!document.getElementById('hpOwn').hidden,pre:document.getElementById('hpOwnIn').value}));ok(s.open&&s.pre.split(' ').length>=2,nm+': ✎ Write your own opens with the current chords to edit · '+s.pre);
s=await use('G D Em C');ok(s.n===4&&s.mode==='major'&&/^G/.test(s.key)&&/Your progression/.test(s.st),nm+': names: G D Em C → '+s.key+' '+s.mode+' · '+s.st.slice(0,90));
s=await use('Am F C G');ok(s.n===4&&s.mode==='minor'&&/^A/.test(s.key),nm+': Am F C G reads as '+s.key+' '+s.mode);
await H(()=>{const k=document.getElementById('hpKey');k.value='2';k.dispatchEvent(new Event('change'));const m=document.getElementById('hpMode');m.value='major';m.dispatchEvent(new Event('change'))});
s=await use('1 6 4 5');ok(s.n===4&&/D/.test(s.key)&&/D · Bm · G · A/.test(s.st),nm+': degrees 1 6 4 5 in D → '+s.st.slice(0,70));
s=await use('2m7 57 1maj7 b7');ok(s.n===4&&/Em7 · A7 · Dmaj7 · C/.test(s.st),nm+': degrees with types 2m7 57 1maj7 ♭7 → '+s.st.slice(0,80));
s=await use('C G/B Am Fmaj7 Bbmaj7');ok(s.n===5&&/G\/B/.test(s.st),nm+': slash chords and B♭maj7 → '+s.st.slice(0,90));
s=await use('C Xyz');ok(/can't read “Xyz”/.test(s.msg),nm+': a typo is pointed out · '+s.msg);s=await use('C');ok(/at least 2/.test(s.msg),nm+': one chord is not enough');
s=await use('G Em C D');
// type any chord in the Swap panel
await H(()=>document.querySelector('#hpResult [aria-label="Choose another chord for chord 4"]').click());
await p.waitForTimeout(200);ok(await H(()=>!!document.getElementById('hpSwTypeIn')),nm+': the Swap panel has “Or type any chord”');
await H(()=>{const i=document.getElementById('hpSwTypeIn');i.value='Bb';i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}))});await p.waitForTimeout(200);
s=await H(()=>document.getElementById('hpStatus').textContent);ok(/is now B♭/.test(s),nm+': typed B♭ replaces that chord · '+s);
// save it
const n0=await H(()=>document.querySelectorAll('#hpSaved > *').length);await H(()=>document.getElementById('hpSave').click());await p.waitForTimeout(200);
s=await H(()=>({n:document.querySelectorAll('#hpSaved > *').length,cnt:document.getElementById('hpSavedCount').textContent,st:document.getElementById('hpStatus').textContent}));ok(s.n>n0||/1/.test(s.cnt),nm+': Save progression keeps it · '+s.cnt+' · '+s.st.slice(0,80));
ok(!await H(()=>document.documentElement.scrollWidth>innerWidth+1),nm+': no sideways scroll');await H(()=>document.getElementById('hpOwn').scrollIntoView({block:'start'}));await p.waitForTimeout(150);await p.screenshot({path:SHOT+'wo-'+nm+'.png'});await ctx.close()}
console.log('ERRORS:',errs.length?errs.join(' | '):'none');await b.close()})();
