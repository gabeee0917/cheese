// Progression generator: your own shapes per chord, saved with the progression
const {chromium}=require('playwright');
const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);
const SHOT=(process.env.GL_SHOTS||require('os').tmpdir())+'/';
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h,nm] of [[1440,1000,'d'],[390,844,'m']]){
const ctx=await b.newContext({viewport:{width:w,height:h}});

const p=await ctx.newPage();p.on('pageerror',e=>errs.push(nm+' PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/file:/.test(m.text()))errs.push(nm+' console '+m.text())});
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(800);await p.evaluate(()=>localStorage.setItem('guitarlab-home-progressions-v1',JSON.stringify({settings:{key:'0',notation:'numbers'},saved:[],current:{family:'everything',mode:'major',cadence:'resolve',atoms:[{r:0,q:'maj',bass:null,reason:'home'},{r:9,q:'min',bass:null,reason:'relative minor'},{r:5,q:'maj',bass:null,reason:'4'},{r:7,q:'maj',bass:null,reason:'5'}]}})));await p.reload();await p.waitForTimeout(1800);
const H=(f,a)=>p.evaluate(f,a);await H(()=>document.querySelector('[data-tab=progGen]').click());await p.waitForTimeout(300);
const shapeBtn=i=>H(i=>document.querySelectorAll('#hpResult .hpShapeBtn')[i].click(),i);
const ed=()=>H(()=>{const e=document.getElementById('hpShapeEd');return e&&!e.hidden?{head:e.querySelector('.hpShapeHead b').textContent,cands:[...e.querySelectorAll('.hpShapeCand')].map(c=>c.querySelector('small').textContent+' '+c.querySelector('.hpShapeFr').textContent),cells:e.querySelectorAll('.hpSN-c').length,fit:e.querySelector('.hpShapeFit').textContent,fitCls:e.querySelector('.hpShapeFit').className}:null});
const cell=(s,f)=>H(([s,f])=>{const rows=5-s;document.querySelectorAll('#hpShapeEd .hpSN-c')[rows*16+f].click()},[s,f]);
const mute=s=>H(s=>document.querySelectorAll('#hpShapeEd .hpSN-s')[5-s].click(),s);
const click=t=>H(t=>{const b=[...document.querySelectorAll('#hpShapeEd button,#hpGenerator button')].find(x=>x.textContent.trim()===t);if(!b)return false;b.click();return true},t);
const status=()=>H(()=>document.getElementById('hpStatus').textContent);
ok(await H(()=>document.querySelectorAll('#hpResult .hpShapeBtn').length===4),nm+': every chord has a ✎ Shape button');
// 1 open the editor on chord 1 (C)
await shapeBtn(0);await p.waitForTimeout(200);let e=await ed();
ok(e&&/chord 1 · C/.test(e.head)&&e.cands.length>=4&&e.cells===96,nm+': editor opens with '+(e&&e.cands.length)+' shapes to pick and a 6×16 neck · '+(e&&e.cands.slice(0,4).join(' | ')));
// 2 set x32010 by hand
await mute(0);for(const [s,f] of [[1,3],[2,2],[3,0],[4,1],[5,0]]){const cur=await H(s=>{const c=[...document.querySelectorAll('#hpShapeEd .hpSN-c')].slice((5-s)*16,(5-s)*16+16);return c.findIndex(x=>x.classList.contains('on'))},s);if(cur!==f)await cell(s,f)}
e=await ed();ok(/^x 3 2 0 1 0/.test(e.fit)&&/good/.test(e.fitCls),nm+': string-by-string shape x32010 fits C · '+e.fit);
await click('Use this shape');await p.waitForTimeout(150);
let card=await H(()=>document.querySelectorAll('#hpResult .hpChordWrap')[0].textContent);
ok(/your shape/.test(card)&&/x 3 2 0 1 0/.test(card),nm+': chord 1 card shows your shape · '+card.replace(/\s+/g,' ').slice(0,80));
ok(await H(()=>!document.getElementById('hpShapeEd')||document.getElementById('hpShapeEd').hidden),nm+': editor closes after Use');
// 3 a wrong note is pointed out
await shapeBtn(1);await p.waitForTimeout(150);await cell(5,2);e=await ed();
ok(/Not in Am: F♯/.test(e.fit)&&/warn/.test(e.fitCls),nm+': a note outside the chord is pointed out · '+e.fit);
await click('Cancel');
// 4 save with shapes
await click('Save progression');await p.waitForTimeout(100);
ok(/with your 1 shape/.test(await status()),nm+': Save keeps your shape · '+(await status()));
let row=await H(()=>document.getElementById('hpSaved').textContent);ok(/your shapes for 1 of 4/.test(row),nm+': saved list marks it · '+row.replace(/\s+/g,' ').slice(0,80));
// 5 pick a candidate for chord 3 and save again → updates the same entry
await shapeBtn(2);await p.waitForTimeout(150);
await H(()=>{const c=[...document.querySelectorAll('#hpShapeEd .hpShapeCand')].find(x=>/Around fret|Standard shape/.test(x.textContent));c.click()});await click('Use this shape');await click('Save progression');await p.waitForTimeout(100);
ok(/Updated your saved progression with your 2 shapes/.test(await status())&&await H(()=>document.querySelectorAll('#hpSaved .hpSavedRow').length===1),nm+': saving again updates the same saved progression · '+(await status()));
// 6 generate something else, then load the saved one back
await click('↻ Generate progression');await p.waitForTimeout(150);
await H(()=>[...document.querySelectorAll('#hpSaved button')].find(b=>b.textContent==='Load').click());await p.waitForTimeout(150);
card=await H(()=>document.querySelectorAll('#hpResult .hpChordWrap')[0].textContent);ok(/x 3 2 0 1 0/.test(card)&&/your shape/.test(card),nm+': loading the saved progression brings your shapes back');
// 7 another listening key moves your shape with it; Fills & connections gets it
await H(()=>{const k=document.getElementById('hpKey');k.value='2';k.dispatchEvent(new Event('change',{bubbles:true}))});await p.waitForTimeout(150);
card=await H(()=>document.querySelectorAll('#hpResult .hpChordWrap')[0].textContent);ok(/x 5 4 2 3 2/.test(card),nm+': in D your C shape moves up 2 frets · '+card.replace(/\s+/g,' ').slice(0,60));
const home=await H(()=>window.GuitarLabHome.get());ok(home&&home.atoms[0].frets&&home.atoms[0].frets.join()===',5,4,2,3,2'&&!home.atoms[1].frets,nm+': Connect it with a melody gets your shapes');
await H(()=>{const k=document.getElementById('hpKey');k.value='0';k.dispatchEvent(new Event('change',{bubbles:true}))});
// 8 hear it (no errors), then back to automatic
await click('▶ Hear progression');await p.waitForTimeout(600);await click('■ Stop');
await shapeBtn(0);await p.waitForTimeout(150);
if(nm==='m'||nm==='d'){await H(()=>document.getElementById('hpShapeEd').scrollIntoView({block:'start'}));await p.waitForTimeout(100);try{await p.locator('#hpShapeEd').screenshot({path:SHOT+'pgshape_'+nm+'.png',timeout:6000})}catch(x){}}
ok(!await H(()=>document.documentElement.scrollWidth>innerWidth+1),nm+': no sideways scroll with the editor open');
await click('Back to automatic');await p.waitForTimeout(100);card=await H(()=>document.querySelectorAll('#hpResult .hpChordWrap')[0].textContent);ok(!/your shape/.test(card),nm+': Back to automatic removes it');
// 9 reload keeps the current progression's shapes
await p.reload();await p.waitForTimeout(1600);await H(()=>document.querySelector('[data-tab=progGen]').click());await p.waitForTimeout(200);
const third=await H(()=>document.querySelectorAll('#hpResult .hpChordWrap')[2].textContent);ok(/your shape/.test(third),nm+': after a reload chord 3 still has your shape');
await ctx.close()}
ok(!errs.length,'no errors '+errs.join(' | '));await b.close()})();
