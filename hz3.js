const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const errs=[];
const p=await b.newPage({viewport:{width:1440,height:900}});p.on('pageerror',e=>errs.push('PAGEERR '+e.message+' '+(e.stack||'').split('\n')[1]));p.on('console',m=>{if(m.type()==='error')errs.push('console '+m.text())});
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(1800);
await p.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());await p.waitForTimeout(400);
const st=()=>p.evaluate(()=>{const {hz,opt}=GuitarLabHzDebug();let t=hz.lead||0;return {notes:hz.notes.map(n=>{const s=`${n.m}@${+t.toFixed(2)}x${+n.len.toFixed(2)}${n.leg?'~':''}${n.tie?'-':''}`;t+=n.len+(n.gap||0);return s}).join(' '),cur:hz.cur,sel:hz.sel,cards:document.querySelectorAll('#hzRow .hzCard').length,svgNotes:document.querySelectorAll('#hzTLSvg .tl-note').length,status:document.getElementById('hzStatus').textContent}});
console.log('init:',JSON.stringify(await st()));
console.log('type box folded:',await p.evaluate(()=>{const d=document.querySelector('.hzTypeIt');return d&&!d.open}),'| tools after editor:',await p.evaluate(()=>document.getElementById('hzMelody').nextElementSibling.id));
const neck=async(s,f)=>{const r=await p.evaluate(([s,f])=>{const svg=document.getElementById('hzNeck'),g=JSON.parse(svg.dataset.geo),vb=svg.viewBox.baseVal,bb=svg.getBoundingClientRect();const x=f===0?g.L-17:g.L+(f-.5)*g.FW,y=g.TP+(5-s)*g.SG;return {x:bb.left+x*bb.width/vb.width,y:bb.top+y*bb.height/vb.height}},[s,f]);await p.mouse.click(r.x,r.y);await p.waitForTimeout(200)};
await p.locator('#hzNeck').scrollIntoViewIfNeeded();
await neck(4,1);await neck(4,3);await neck(5,0);console.log('neck adds C D E:',JSON.stringify(await st()));
// select a note on the tab and change it from the neck
const noteBox=async i=>{const bb=await p.locator(`#hzTLSvg .tl-note:not(.x)[data-i="${i}"] .tl-box`).boundingBox();return {x:bb.x+bb.width/2,y:bb.y+bb.height/2}};
await p.locator('#hzTLSvg').scrollIntoViewIfNeeded();let c=await noteBox(3);await p.mouse.click(c.x,c.y);await p.waitForTimeout(150);console.log('selected:',(await st()).sel,'| tools hidden:',await p.evaluate(()=>document.getElementById('hzNoteTools').hidden),'| hint:',await p.evaluate(()=>document.getElementById('hzNeckHint').textContent));
await p.locator('#hzNeck').scrollIntoViewIfNeeded();await neck(4,5);console.log('changed note 4 to E (B5):',(await st()).notes);
// drag note 4 one beat right
await p.locator('#hzTLSvg').scrollIntoViewIfNeeded();c=await noteBox(4);const ppb=await p.evaluate(()=>GuitarLabHzDebug().hz.ppb);await p.mouse.move(c.x,c.y);await p.mouse.down();await p.mouse.move(c.x+ppb*.5,c.y,{steps:4});await p.mouse.move(c.x+ppb,c.y,{steps:4});await p.mouse.up();await p.waitForTimeout(200);console.log('drag onto another note:',(await st()).notes,'|',(await st()).status);c=await noteBox(4);await p.mouse.move(c.x,c.y);await p.mouse.down();await p.mouse.move(c.x+ppb*.25,c.y-22,{steps:3});await p.mouse.move(c.x+ppb*.5,c.y-22,{steps:3});await p.mouse.up();await p.waitForTimeout(200);console.log('drag ½ beat + up a string:',(await st()).notes);
// drag tail of note 0 to 2 beats
const hb=await p.locator('#hzTLSvg .tl-note[data-i="0"] .tl-handle').boundingBox();await p.mouse.move(hb.x+hb.width/2,hb.y+hb.height/2);await p.mouse.down();await p.mouse.move(hb.x+ppb*.6,hb.y+hb.height/2,{steps:4});await p.mouse.move(hb.x+ppb*1.1,hb.y+hb.height/2,{steps:4});await p.mouse.up();await p.waitForTimeout(200);console.log('resize note 1:',(await st()).notes);
// legato arc
c=await noteBox(1);await p.mouse.click(c.x,c.y);await p.waitForTimeout(100);await p.click('#hzArtRow [data-conn="h"]');await p.waitForTimeout(150);console.log('arcs:',await p.evaluate(()=>document.querySelectorAll('#hzTLSvg .tl-arc').length),'hp labels:',await p.evaluate(()=>[...document.querySelectorAll('#hzTLSvg .tl-hp')].map(t=>t.textContent).join(',')));
// keyboard: click empty spot at the end, type 5 then 1 2
const box=await p.locator('#hzTLSvg').boundingBox();const endX=await p.evaluate(()=>{const {hz}=GuitarLabHzDebug();let t=hz.lead||0;hz.notes.forEach(n=>t+=n.len+(n.gap||0));return 44+(t+1)*hz.ppb});
await p.evaluate(()=>{const {hz}=GuitarLabHzDebug();hz.sel=-1;let t=hz.lead||0;hz.notes.forEach(n=>t+=n.len+(n.gap||0));hz.cur={t:t+1,s:5};document.getElementById('hzTL').focus()});await p.waitForTimeout(100);await p.keyboard.press('5');await p.waitForTimeout(950);await p.keyboard.press('1');await p.keyboard.press('2');await p.waitForTimeout(200);console.log('typed 5 then 12 on high e:',(await st()).notes);
// insert rest in the middle
c=await noteBox(2);await p.mouse.click(c.x-30,box.y+68+5*22+30);await p.waitForTimeout(80);
await p.evaluate(()=>{const {hz}=GuitarLabHzDebug();hz.cur.t=2});await p.click('#hzEdMore summary').then(()=>p.click('#hzEdMore button:has-text("Insert rest")'));await p.waitForTimeout(150);console.log('rest at beat 3:',(await st()).notes,'|',(await st()).status);
// delete + undo
c=await noteBox(0);await p.mouse.click(c.x,c.y);await p.keyboard.press('Delete');await p.waitForTimeout(150);console.log('deleted first:',(await st()).notes);
await p.keyboard.press('Control+z');await p.waitForTimeout(150);console.log('ctrl+z:',(await st()).notes);
await p.click('#hzUndo');await p.waitForTimeout(150);console.log('undo button:',(await st()).notes);
// pad adds at cursor
await p.evaluate(()=>{const {hz}=GuitarLabHzDebug();hz.sel=-1;});await p.click('#hzPad button:has-text("5")');await p.waitForTimeout(150);console.log('pad 5:',(await st()).notes,'cards',(await st()).cards);
await p.locator('#hzMelody').scrollIntoViewIfNeeded();await p.screenshot({path:'shots/h3_editor.png'});
// arrangement still fine
console.log('tab head:',await p.evaluate(()=>document.querySelector('.hzTabPre').textContent.split('\n').slice(0,2).join(' / ')));
await p.click('#hzPlayMel');await p.waitForTimeout(700);
// dark
await p.evaluate(()=>document.documentElement.dataset.theme='dark');await p.waitForTimeout(100);await p.screenshot({path:'shots/h3_dark.png'});await p.evaluate(()=>document.documentElement.dataset.theme='light');
// phone
const m=await b.newPage({viewport:{width:390,height:844},hasTouch:true});m.on('pageerror',e=>errs.push('M '+e.message));
await m.goto('file://'+process.cwd()+'/current.html');await m.waitForTimeout(1800);await m.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());await m.waitForTimeout(300);
await m.locator('#hzMelody').scrollIntoViewIfNeeded();await m.screenshot({path:'shots/h3_phone.png'});
const nb=await m.locator('#hzNeck').boundingBox();await m.tap('#hzNeck',{position:{x:Math.min(nb.width-10,40+2.5*40),y:16+19*1}});await m.waitForTimeout(200);console.log('phone neck tap added:',await m.evaluate(()=>GuitarLabHzDebug().hz.notes.length));
console.log('phone sideways:',await m.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1));
console.log('ERRORS:');console.log(errs.length?errs.join('\n'):'none');await b.close()})();
