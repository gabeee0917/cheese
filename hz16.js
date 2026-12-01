// next-note ideas on the neck
const {chromium}=require('playwright');
const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);
(async()=>{const b=await chromium.launch();const errs=[];
for(const [vw,vh,tag] of [[1440,1000,'d'],[390,844,'m']]){
const p=await b.newPage({viewport:{width:vw,height:vh}});p.on('pageerror',e=>errs.push(tag+' PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/file:/.test(m.text()))errs.push(tag+' console '+m.text())});
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(1800);await p.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());await p.waitForTimeout(300);
const H=(f,a)=>p.evaluate(f,a);
await H(()=>{document.getElementById('hzText').value='1 2 3 4 5 7';document.getElementById('hzApply').click()});await p.waitForTimeout(200);
await H(()=>{const D=GuitarLabHzDebug();D.sel([]);const t=D.timing();D.hz.cur={t:t.at(-1).t+t.at(-1).n.len,s:4}});await H(()=>{const c=document.querySelector('#hzSuggChk input')||document.getElementById('hzSuggChk');c.click()});await p.waitForTimeout(150);
const g=await H(()=>({n:document.querySelectorAll('#hzNeck .nk-sugg').length,hint:document.getElementById('hzNeckHint').textContent}));
ok(g.n>=3,`${g.n} ideas on the neck`);console.log('   ',g.hint.slice(g.hint.indexOf('Ideas')));
ok(/1 = 1 \((resolves|home)/.test(g.hint),'after 7, the top idea is 1 (resolves/home)');
const top=await H(()=>{const c=document.querySelector('#hzNeck .nk-sugg.top circle');return {cx:+c.getAttribute('cx'),cy:+c.getAttribute('cy')}});
await p.locator('#hzNeck').scrollIntoViewIfNeeded();await p.waitForTimeout(300);const pt=await H(t=>{const svg=document.getElementById('hzNeck'),g=JSON.parse(svg.dataset.geo),bb=svg.getBoundingClientRect(),q=bb.width/g.Wd;return {x:bb.left+t.cx*q,y:bb.top+t.cy*q}},top);
const n0=await H(()=>GuitarLabHzDebug().hz.notes.length);await p.mouse.click(pt.x,pt.y);await p.waitForTimeout(150);
console.log('   after tap:',await H(()=>{const h=GuitarLabHzDebug().hz;return h.notes.length+' '+h.notes.map(n=>n.m).join(',')+' st:'+document.getElementById('hzStatus').textContent.slice(0,80)}),n0,JSON.stringify(pt),JSON.stringify(top));ok(await H(()=>GuitarLabHzDebug().hz.notes.length)===n0+1&&await H(()=>GuitarLabHzDebug().hz.notes.at(-1).m%12===0),'tapping the top idea adds it');
await p.locator('#hzNeck').screenshot({path:`shots/h16_sugg_${tag}.png`});
ok(!await H(()=>document.documentElement.scrollWidth>innerWidth+1),tag+': no sideways scroll');await p.close()}
ok(errs.length===0,'no errors '+errs.join(' | '));await b.close()})();
