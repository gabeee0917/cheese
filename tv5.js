const {chromium,devices}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const errs=[];
const hook=p=>{p.on('pageerror',e=>errs.push('PAGEERR '+e.message+' '+(e.stack||'').split('\n')[1]));p.on('console',m=>{if(m.type()==='error')errs.push('console '+m.text())})};
const p=await b.newPage({viewport:{width:1440,height:900}});hook(p);
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(1800);
await p.evaluate(()=>document.querySelector('[data-tab="vault"]').click());await p.waitForTimeout(300);
await p.click('#rvNew');await p.click('#rvNExample');await p.waitForTimeout(500);
const dots=()=>p.evaluate(()=>[...document.querySelectorAll('#rvNeck .rv-nk-dot')].map(g=>g.classList[1]+':'+g.textContent).join(' '));
const S=()=>p.evaluate(()=>{const {V,E}=GuitarLabVault._state();return {n:V.c.notes.length,sel:E.sel.size,cur:E.cur,status:document.getElementById('rvStatus').textContent}});
console.log('neck open:',await p.evaluate(()=>document.getElementById('rvNeckD').open),'idle dots:',await dots());
await p.locator('#rvNeckD').scrollIntoViewIfNeeded();await p.screenshot({path:'shots/r14d_neck_idle.png'});
// neck click geometry
const clickNeck=async(s,f)=>{const r=await p.evaluate(([s,f])=>{const svg=document.getElementById('rvNeck'),vb=svg.viewBox.baseVal,bb=svg.getBoundingClientRect(),L=46,T=14,SG=18,FW=44;const x=f===0?L-16:L+(f-.5)*FW,y=T+(5-s)*SG;return {x:bb.left+x*bb.width/vb.width,y:bb.top+y*bb.height/vb.height}},[s,f]);await p.mouse.click(r.x,r.y);await p.waitForTimeout(200)};
await p.evaluate(()=>{const {E}=GuitarLabVault._state();E.sel.clear();E.cur.t=8;E.cur.s=5});
await clickNeck(5,3);console.log('after neck click (add):',JSON.stringify(await S()),await p.evaluate(()=>{const {V}=GuitarLabVault._state();const n=V.c.notes.find(n=>Math.abs(n.t-8)<1e-6);return n?`s${n.s}f${n.f}`:'none'}));
// move selected
await p.evaluate(()=>{const {V,E}=GuitarLabVault._state();const n=V.c.notes.find(n=>Math.abs(n.t-8)<1e-6);E.sel=new Set([n.id])});
await clickNeck(4,7);console.log('after neck click (move):',await p.evaluate(()=>{const {V}=GuitarLabVault._state();const n=V.c.notes.find(n=>Math.abs(n.t-8)<1e-6);return n?`s${n.s}f${n.f}`:'none'}),(await S()).status);
// playback dots
await p.evaluate(()=>{const {E}=GuitarLabVault._state();E.sel.clear();E.cur.t=0});
await p.click('#rvPlay');let seen=new Set();for(let i=0;i<14;i++){await p.waitForTimeout(160);(await dots()).split(' ').filter(Boolean).forEach(d=>seen.add(d))}
await p.screenshot({path:'shots/r14d_neck_play.png'});await p.click('#rvPlay');
console.log('dots seen while playing:',[...seen].join(' '));
// capo
await p.evaluate(()=>{const {V}=GuitarLabVault._state();V.c.capo=2});await p.evaluate(()=>{const {E}=GuitarLabVault._state();E.sel.clear()});
await p.click('#rvZFit');await p.locator('#rvNeckD').scrollIntoViewIfNeeded();await clickNeck(3,1);console.log('capo click:',(await S()).status);
await p.evaluate(()=>{const {V}=GuitarLabVault._state();V.c.capo=0});
// speed builder
await p.evaluate(()=>{const {V}=GuitarLabVault._state();V.c.bpm=300});
const clickChip=async(lane,t)=>{const box=await p.locator('#rvSvg').boundingBox();const z=await p.evaluate(()=>GuitarLabVault._state().V.c.view.zoom);const sx=await p.evaluate(()=>document.getElementById('rvScroll').scrollLeft);await p.mouse.click(box.x+80+t*z-sx+10,box.y+26+lane*24+12);await p.waitForTimeout(250)};
await p.evaluate(()=>{document.getElementById('rvScroll').scrollLeft=0});await clickChip(0,0);
console.log('section panel has ramp:',!!await p.$('#rvSecRamp'));
await p.click('#rvSecRamp');const st=[];for(let i=0;i<10;i++){await p.waitForTimeout(700);st.push((await S()).status)}
console.log('ramp statuses:',[...new Set(st)].join(' | '));
let back=0;let last=-1;for(let i=0;i<40;i++){await p.waitForTimeout(50);const x=await p.evaluate(()=>{const m=document.getElementById('rvPlayhead').style.transform.match(/translateX\(([\d.]+)px/);return m?+m[1]:0});if(x<last-5)back++;last=x}
console.log('playhead wraps in 2s:',back);
await p.click('#rvPlay');
// slash chords
const chordTest=async(text)=>{await p.evaluate((text)=>{const {V}=GuitarLabVault._state();V.c.marks.find(m=>m.lane==='chord'&&m.t===2).text=text},text);await clickChip(1,2);const shape=await p.evaluate(()=>document.querySelector('#rvPanel .rv-shape')?.textContent||document.querySelector('#rvChShape')?.selectedOptions[0]?.textContent);await p.selectOption('#rvChRhy','hold');await p.click('#rvChAdd');await p.waitForTimeout(150);
 return text+' shape '+shape+' -> '+await p.evaluate(()=>{const {V}=GuitarLabVault._state();return V.c.notes.filter(n=>Math.abs(n.t-2)<1e-6).sort((a,b)=>a.s-b.s).map(n=>`s${n.s}f${n.f}`).join(' ')})};
for(const t of ['D/F#','C/G','G/B','Am/E','C']){console.log(await chordTest(t));await p.waitForTimeout(500)}
// dark
await p.evaluate(()=>{document.documentElement.dataset.theme='dark';document.body.dataset.theme='dark'});await p.waitForTimeout(200);await p.locator('#rvNeckD').scrollIntoViewIfNeeded();await p.screenshot({path:'shots/r14d_dark.png'});
// phone
const m=await b.newPage({...devices['iPhone 13']});hook(m);
await m.goto('file://'+process.cwd()+'/current.html');await m.waitForTimeout(1800);
await m.evaluate(()=>document.querySelector('[data-tab="vault"]').click());await m.waitForTimeout(400);
await m.click('#rvNew');await m.click('#rvNExample');await m.waitForTimeout(500);
console.log('phone neck open by default:',await m.evaluate(()=>document.getElementById('rvNeckD').open));
await m.click('#rvNeckD summary');await m.waitForTimeout(200);await m.locator('#rvNeckD').scrollIntoViewIfNeeded();
await m.screenshot({path:'shots/r14d_phone.png'});
console.log('phone neck dots:',await m.evaluate(()=>document.querySelectorAll('#rvNeck .rv-nk-dot').length),'sideways scroll of page:',await m.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1));
console.log('ERRORS:');console.log(errs.length?errs.join('\n'):'none');await b.close()})();
