// v67 musical Randomize all (Fills & connections), desktop + phone
const {chromium}=require('playwright');const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h,nm] of [[1440,1000,'d'],[390,844,'m']]){const ctx=await b.newContext({viewport:{width:w,height:h}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(nm+' '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/file:|net::/.test(m.text()))errs.push(nm+' console '+m.text().slice(0,140))});
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(1300);await p.evaluate(()=>document.querySelector('#lab nav button[data-tab=transLab]').click());await p.waitForTimeout(500);
ok(/Picks a style/.test(await p.evaluate(()=>document.getElementById('mfRandomHelp').textContent)),nm+': the help says what Randomize all does');
for(const lv of ['easy','medium','hard','complex']){await p.evaluate(lv=>document.querySelector(`#mfRandomDifficulty [data-level=${lv}]`).click(),lv);
 await p.evaluate(()=>document.getElementById('mfRandomize').click());await p.waitForFunction(()=>document.getElementById('mfRandomize').textContent==='↻ Randomize all',null,{timeout:20000});
 const r=await p.evaluate(()=>({st:document.getElementById('tsGenerateStatus').textContent,ev:document.querySelectorAll('#tsTab *').length}));
 ok(/ in [A-G][♭♯]? (major|minor): .+ → .+ \(.+, .+\)/.test(r.st),nm+' '+lv+': '+r.st.slice(0,130))}
await p.evaluate(()=>{const o=document.getElementById('mfOpenQuick');if(!o.checked)o.click()});await p.evaluate(()=>document.getElementById('mfRandomize').click());await p.waitForFunction(()=>document.getElementById('mfRandomize').textContent==='↻ Randomize all',null,{timeout:20000});
ok(await p.evaluate(()=>document.getElementById('mfOpen').value==='feature'),nm+': open strings stay on through a musical shuffle');
ok(!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),nm+': no sideways scroll');await ctx.close()}
console.log('ERRORS:',errs.length?errs.join(' | '):'none');await b.close()})();
