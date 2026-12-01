const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const errs=[];
const p=await b.newPage({viewport:{width:1440,height:1000}});p.on('pageerror',e=>errs.push('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));p.on('console',m=>{if(m.type()==='error')errs.push('console '+m.text())});
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(1800);await p.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());await p.waitForTimeout(300);
const N=()=>p.evaluate(()=>{const {hz,compute}=GuitarLabHzDebug();const {K}={K:0};return hz.notes.map(n=>`${n.m}s${n.s}f${n.f}`+(n.with?'{'+n.with.map(e=>`${e.m}s${e.s}f${e.f}${e.gen?'g':''}${e.len!==n.len?'L'+e.len:''}`).join(',')+'}':'')).join(' | ')});
const ivs=()=>p.evaluate(()=>GuitarLabHzDebug().hz.notes.map(n=>n.with?n.with.map(e=>n.m-e.m).join('/'):'-').join(' '));
const S=()=>p.evaluate(()=>document.getElementById('hzStatus').textContent);
const set=async(js)=>{await p.evaluate(js);await p.waitForTimeout(80)};
await set(()=>{document.getElementById('hzText').value='5 6 5 3 2 1:2 3 4 5:2';document.getElementById('hzApply').click()});
await p.click('#hzHL summary');await p.waitForTimeout(100);
const hl=async(js,label)=>{await p.evaluate(js);await p.waitForTimeout(60);await p.click('#hzHL button:has-text("Add to the whole line")');await p.waitForTimeout(150);console.log(label.padEnd(26),'intervals:',await ivs(),'|',(await S()).slice(0,170))};
await hl(()=>{},'3rds below in key');
await hl(()=>{document.querySelector('#hzHLDir [data-v="above"]').click()},'3rds above');
await hl(()=>{document.querySelector('#hzHLDir [data-v="below"]').click();document.querySelector('#hzHLIvl [data-v="6"]').click()},'6ths below (smooth)');
await hl(()=>{document.getElementById('hzHLSmooth').click()},'6ths below (not smooth)');
await hl(()=>{document.getElementById('hzHLSmooth').click();document.querySelector('#hzHLIvl [data-v="10"]').click()},'10ths below');
await hl(()=>{document.querySelector('#hzHLMode [data-v="fixed"]').click();document.querySelector('#hzHLFix [data-v="M3"]').click()},'fixed major 3rds below');
await hl(()=>{document.querySelector('#hzHLFix [data-v="P5"]').click()},'fixed 5ths below');
await p.click('#hzGo');await p.waitForTimeout(400);
await hl(()=>{document.querySelector('#hzHLMode [data-v="chord"]').click()},'from the chord');
await hl(()=>{document.getElementById('hzHLHold').click()},'chord, no holding');
await hl(()=>{document.getElementById('hzHLHold').click();const s=document.getElementById('hzHLSkip');s.value='1';s.dispatchEvent(new Event('change'))},'chord, skip < 1 beat');
console.log('notes:',await N());
// two-note limit: ring a note under note 2, then harmonize
await set(()=>{const s=document.getElementById('hzHLSkip');s.value='0';s.dispatchEvent(new Event('change'));document.querySelector('#hzHLMode [data-v="key"]').click();document.querySelector('#hzHLIvl [data-v="3"]').click()});
await p.click('#hzHL button:has-text("Remove")');await set(()=>{const {hz}=GuitarLabHzDebug();hz.notes[0].with=[{s:hz.notes[0].s-2,f:hz.notes[0].m-12-[40,45,50,55,59,64][hz.notes[0].s-2]>=0?hz.notes[0].m-12-[40,45,50,55,59,64][hz.notes[0].s-2]:0,m:hz.notes[0].m-12,len:2.5}];document.getElementById('hzRhythm').dispatchEvent(new Event('change'))});
await p.click('#hzHL button:has-text("Add to the whole line")');await p.waitForTimeout(150);console.log('ringing note counts:',await ivs(),'|',await S());
// selective: select notes 4-6 only
await p.click('#hzHL button:has-text("Remove")');await set(()=>{const {hz}=GuitarLabHzDebug();delete hz.notes[0].with;hz.selObjs=new Set([hz.notes[3],hz.notes[4],hz.notes[5]]);hz.sel=5;document.getElementById('hzRhythm').dispatchEvent(new Event('change'))});
await p.click('#hzHL button:has-text("Add to the selected notes")');await p.waitForTimeout(150);console.log('selected phrase only:',await ivs());
// playable: every pair within 4 frets, on separate strings
console.log('playable:',await p.evaluate(()=>{const {hz}=GuitarLabHzDebug();let ok=0,tot=0;hz.notes.forEach(n=>{(n.with||[]).forEach(e=>{tot++;const fr=[n.f,e.f].filter(f=>f>0);if(e.s!==n.s&&(fr.length<2||Math.max(...fr)-Math.min(...fr)<=4))ok++})});return ok+'/'+tot}));
// other position
await set(()=>{const {hz}=GuitarLabHzDebug();hz.selObjs=new Set([hz.notes[3]]);hz.sel=3;document.getElementById('hzRhythm').dispatchEvent(new Event('change'))});
for(let k=0;k<3;k++){await p.click('#hzHL button:has-text("Other position")');await p.waitForTimeout(80);console.log('other position:',(await N()).split(' | ')[3],'|',await S())}
// lock
await p.click('#hzLock');await p.waitForTimeout(60);await p.locator('#hzTL').focus();await p.keyboard.press('ArrowUp');await p.waitForTimeout(60);console.log('locked transpose:',await S());
const bb=await p.locator('#hzTLSvg .tl-note:not(.x)[data-i="2"] .tl-box').boundingBox();await p.mouse.move(bb.x+8,bb.y+8);await p.mouse.down();await p.mouse.move(bb.x+60,bb.y+8,{steps:5});await p.mouse.up();await p.waitForTimeout(100);console.log('locked drag:',await S());
await p.click('#hzHL button:has-text("Add to the whole line")');await p.waitForTimeout(100);console.log('harmony while locked:',(await S()).slice(0,80));await p.click('#hzLock');
// arrangement keeps the harmony notes
await p.click('#hzGo');await p.waitForTimeout(400);console.log('arrangement keeps harmony:',await p.evaluate(()=>{const {opt,ensure}=GuitarLabHzDebug();ensure(opt);let ok=0,t=0;opt.segs.forEach((seg,i)=>seg.notes.forEach((n,k)=>{const sh=opt.slots[i].shapes[k];if(!n.with)return;t++;if(n.with.every(e=>sh.frets[e.s]===e.f))ok++}));return ok+'/'+t}));
await p.locator('#hzTLScroll').scrollIntoViewIfNeeded();await p.screenshot({path:'shots/h10_tab.png'});await p.locator('#hzHL').scrollIntoViewIfNeeded();await p.screenshot({path:'shots/h10_card.png'});
console.log('ERRORS:');console.log(errs.length?errs.join('\n'):'none');await b.close()})();
