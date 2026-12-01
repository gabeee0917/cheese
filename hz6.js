const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const errs=[];
const p=await b.newPage({viewport:{width:1440,height:900}});p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('console '+m.text())});
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(1800);
await p.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());await p.waitForTimeout(300);
await p.click('#hzClear');await p.waitForTimeout(150);
const N=()=>p.evaluate(()=>GuitarLabHzDebug().hz.notes.map(n=>`${n.m}s${n.s}f${n.f}${n.conn?'['+n.conn+']':''}`).join(' | '));
const S=()=>p.evaluate(()=>document.getElementById('hzStatus').textContent);
const neck=async(s,f)=>{await p.locator('#hzNeck').scrollIntoViewIfNeeded();const bb=await p.locator('#hzNeck').boundingBox();const g=await p.evaluate(()=>JSON.parse(document.getElementById('hzNeck').dataset.geo));const vb=await p.evaluate(()=>{const v=document.getElementById('hzNeck').getAttribute('viewBox').split(' ').map(Number);return {width:v[2],height:v[3]}});const sx=bb.width/vb.width,sy=bb.height/vb.height;const x=f===0?g.L-17:g.L+(f-.5)*g.FW,y=g.TP+(5-s)*g.SG;await p.mouse.click(bb.x+x*sx,bb.y+y*sy);await p.waitForTimeout(120)};
const pick=async k=>{await p.locator('#hzTLSvg').scrollIntoViewIfNeeded();const bb=await p.locator(`#hzTLSvg .tl-note[data-i="${k}"] .tl-box`).boundingBox();await p.mouse.click(bb.x+bb.width/2,bb.y+bb.height/2);await p.waitForTimeout(120)};
const labels=()=>p.evaluate(()=>[...document.querySelectorAll('#hzArtRow [data-conn]')].map(b=>b.textContent+(b.disabled?'(off)':'')+(b.classList.contains('on')?'*':'')).join(' | '));
// his flow: one note, select it, press Pull-off
await p.locator('#hzNeck').scrollIntoViewIfNeeded();await neck(4,5);console.log('one note:',await N());
await pick(0);console.log('buttons on last note:',await labels());
await p.click('#hzArtRow [data-conn="p"]');await p.waitForTimeout(150);console.log('pull-off ->',await S());console.log('  ',await N());
console.log('  tab arcs:',await p.evaluate(()=>[...document.querySelectorAll('#hzTLSvg .tl-hp')].map(t=>t.textContent).join(',')),'selected:',await p.evaluate(()=>GuitarLabHzDebug().hz.sel));
// change the target on the neck: tap another string -> stays on B string
await neck(3,2);console.log('tap G string fret 2 for note 2 ->',await S());console.log('  ',await N());
await neck(4,2);console.log('tap B fret 2 ->',await N());
// note 2 now last: hammer adds
await p.click('#hzArtRow [data-conn="h"]');await p.waitForTimeout(150);console.log('hammer ->',await S());console.log('  ',await N());
await pick(1);console.log('note 2 buttons:',await labels());
await pick(0);console.log('note 1 buttons:',await labels());await p.click('#hzArtRow [data-conn="h"]');await p.waitForTimeout(120);console.log('hammer on a lower next ->',await S());
// keys
await pick(2);await p.keyboard.press('p');await p.waitForTimeout(150);console.log('P on last ->',await S());console.log('  ',await N());
await p.keyboard.press('s');await p.waitForTimeout(150);console.log('S on new last ->',await S());console.log('  ',await N());
await pick(0);await p.keyboard.press('p');await p.waitForTimeout(120);console.log('P on active pull-off ->',await S());await p.keyboard.press('p');await p.waitForTimeout(120);console.log('P again ->',await S());
// open string pull-off refused
await p.click('#hzClear');await neck(5,0);await pick(0);await p.click('#hzArtRow [data-conn="p"]');await p.waitForTimeout(120);console.log('open pull-off ->',await S());
await p.click('#hzArtRow [data-conn="tie"]');await p.waitForTimeout(120);console.log('tie on last ->',await S(),await N());
await p.click('#hzPlayMel');await p.waitForTimeout(1200);
await p.click('#hzClear');await neck(4,5);await pick(0);await p.click('#hzArtRow [data-conn="p"]');await p.waitForTimeout(150);await p.locator('#hzNoteTools').scrollIntoViewIfNeeded();await p.screenshot({path:'shots/h6_pull.png'});
const m=await b.newPage({viewport:{width:390,height:844}});m.on('pageerror',e=>errs.push('M '+e.message));await m.goto('file://'+process.cwd()+'/current.html');await m.waitForTimeout(1600);await m.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());await m.waitForTimeout(300);await m.evaluate(()=>{const {hz}=GuitarLabHzDebug();hz.sel=0;document.getElementById('hzRhythm').dispatchEvent(new Event('change'))});await m.waitForTimeout(200);await m.locator('#hzArtRow').scrollIntoViewIfNeeded();await m.screenshot({path:'shots/h6_phone.png'});console.log('phone sideways:',await m.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1));
console.log('ERRORS:');console.log(errs.length?errs.join('\n'):'none');await b.close()})();
