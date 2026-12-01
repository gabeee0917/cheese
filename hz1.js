const {chromium}=require('playwright');
const STD=[40,45,50,55,59,64];
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const errs=[];
const p=await b.newPage({viewport:{width:1440,height:900}});p.on('pageerror',e=>errs.push('PAGEERR '+e.message+' '+(e.stack||'').split('\n')[1]));p.on('console',m=>{if(m.type()==='error')errs.push('console '+m.text())});
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(1800);
await p.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());await p.waitForTimeout(400);
const info=()=>p.evaluate(()=>{const {hz,opt}=GuitarLabHzDebug();return {arr:hz.arr,style:hz.style,slots:opt?opt.slots.length:0,shapes:opt?opt.slots.reduce((a,s)=>a+(s.shapes?s.shapes.length:0),0):0,kinds:opt?opt.slots.flatMap(s=>(s.shapes||[]).map(x=>x.kind)).join(' '):'',chips:[...document.querySelectorAll('.hzArrChip')].map(c=>c.textContent+(c.classList.contains('on')?'*':'')).join(' | ')}});
console.log('init:',JSON.stringify(await info()));
// invariant checker over all styles and options for the current line + texture
const check=()=>p.evaluate((STD)=>{const {hz,ensure}=GuitarLabHzDebug();Object.values(hz.opts).forEach(l=>(l||[]).forEach(ensure));const bad=[];let shapes=0;
 for(const st of Object.keys(hz.opts))for(const [oi,o] of (hz.opts[st]||[]).entries()){const notes=o.segs.flatMap(s=>s.notes);let ni=0;
  o.slots.forEach(s=>(s.shapes||[]).forEach(sh=>{const n=notes[ni++];shapes++;const mel=STD[sh.mel]+sh.frets[sh.mel];if(mel!==n.m)bad.push(`${st}#${oi} note${ni}: melody ${mel}≠${n.m}`);
   sh.frets.forEach((f,s)=>{if(f==null||s===sh.mel)return;if(f<0||f>20)bad.push('fret range');if(STD[s]+f>=mel)bad.push(`${st}#${oi} note${ni}: voice above melody`)});
   const fr=sh.frets.filter(f=>f!=null&&f>0);if(fr.length&&Math.max(...fr)-Math.min(...fr)>4&&o.pedal===undefined)bad.push(`${st}#${oi} note${ni}: span ${Math.max(...fr)-Math.min(...fr)} ${sh.frets.join(',')}`)}))
  if(o.slots.some(s=>!s.shapes)&&hz.arr!=='classic')bad.push(st+'#'+oi+': missing shapes')}
 return {shapes,bad:bad.slice(0,8),nbad:bad.length}},STD);
const setLine=async(txt,rhythm,mode)=>{if(mode)await p.selectOption('#hzMode',mode);await p.evaluate(t=>{document.getElementById('hzText').value=t;document.getElementById('hzApply').click()},txt);if(rhythm){await p.selectOption('#hzRhythm',rhythm)}await p.waitForTimeout(250)};
const lines=[['3 2 1:2','note'],['5 6 5 3 2 1 2 3 1:2','bar'],['3:2 #4 5:2 6 5:2 b3:2 2','note'],['1 2 3 4 5 6 7 8 7 6 5 4 3 2 1:2','beat2'],['5 3 1 6 5 4 3 2 1:4','bar']];
for(const tex of ['smart','full','triad','shell','dyad','frag','bass']){
 await p.evaluate(t=>{[...document.querySelectorAll('.hzArrChip')].find(c=>c.textContent===({smart:'Smart mix',full:'Full chords',triad:'Triads',shell:'Shells',dyad:'3rds & 6ths',frag:'Fragments',bass:'Bass + melody'})[t]).click()},tex);await p.waitForTimeout(150);
 let tot=0,nb=0,ex=[];for(const [l,r] of lines){await setLine(l,r);const c=await check();tot+=c.shapes;nb+=c.nbad;ex.push(...c.bad.slice(0,2))}
 const k=await info();console.log(tex.padEnd(6),'shapes checked',tot,'problems',nb,ex.slice(0,3).join(' ; '),'| kinds(last):',k.kinds.split(' ').reduce((a,x)=>(a[x]=(a[x]||0)+1,a),{}))}
// minor
await setLine('1 2 b3 4 5 b3 1:2','note','minor');console.log('minor:',JSON.stringify((await check())));await p.selectOption('#hzMode','major');
// timing for a long line, every note
await p.evaluate(()=>[...document.querySelectorAll('.hzArrChip')].find(c=>c.textContent==='Smart mix').click());
await p.evaluate(()=>{document.getElementById('hzText').value='1 2 3 4 5 6 7 8 7 6 5 4 3 2 1:2';document.getElementById('hzApply').click()});await p.selectOption('#hzRhythm','note');
const ms=await p.evaluate(()=>{const t=performance.now();GuitarLabHzDebug().compute();const all=performance.now();const {hz,ensure}=GuitarLabHzDebug();Object.values(hz.opts).forEach(l=>(l||[]).forEach(ensure));return Math.round(all-t)+' (render) / '+Math.round(performance.now()-t)+' (every option)'});console.log('compute 16 notes x all styles:',ms,'ms');
await p.selectOption('#hzRhythm','bar');const ms2=await p.evaluate(()=>{const t=performance.now();GuitarLabHzDebug().compute();return Math.round(performance.now()-t)});console.log('compute (per bar):',ms2,'ms');
// cards UI
await setLine('5 6 5 3 2 1 2 3 1:2','bar');
console.log('cards:',await p.evaluate(()=>[...document.querySelectorAll('#hzRow .hzCard')].map(c=>c.querySelectorAll('.hzShape').length).join(',')));
await p.locator('#hzResults').scrollIntoViewIfNeeded();await p.screenshot({path:'shots/h1_cards.png'});
await p.click('#hzRow .hzCard:nth-child(1) .hzShape:nth-child(2)');await p.waitForTimeout(200);
const before=await p.evaluate(()=>document.querySelector('#hzRow .hzCard:nth-child(1) .hzVNav span')?.textContent);
await p.click('#hzRow .hzCard:nth-child(1) .hzVNav button:last-child');await p.waitForTimeout(250);
console.log('alt nav:',before,'->',await p.evaluate(()=>document.querySelector('#hzRow .hzCard.on .hzVNav span')?.textContent));
console.log('check after lock:',JSON.stringify(await check()));
// tab
console.log('tab:\n'+await p.evaluate(()=>document.querySelector('.hzTabPre').textContent));
console.log('why:',await p.evaluate(()=>[...document.querySelectorAll('.hzWhy li')].map(l=>l.textContent).filter(t=>t.startsWith('Every melody')).join('')));
// play
await p.click('#hzResults .hzCtrl .btn.primary');await p.waitForTimeout(1600);console.log('playing shape marked:',await p.evaluate(()=>document.querySelectorAll('.hzShape.playing').length));await p.click('#hzResults .hzCtrl .btn:nth-child(2)');
// save + load
await p.click('#hzResults button:has-text("☆ Save")');await p.waitForTimeout(200);const saved=await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('guitarlab-hz-saves')||'[]')[0];return s?{arr:s.arr,shapes:s.slots.map(x=>x.shapes?x.shapes.length:0).join(',')}:null});console.log('saved:',JSON.stringify(saved));
await p.evaluate(()=>document.querySelector('#hzSaves .savedRow button').click());await p.waitForTimeout(300);console.log('after load:',JSON.stringify(await info()),'| status:',await p.evaluate(()=>document.getElementById('hzStatus').textContent));
// classic
await p.evaluate(()=>[...document.querySelectorAll('.hzArrChip')].find(c=>c.textContent==='First note only').click());await p.waitForTimeout(200);
console.log('classic: strips',await p.evaluate(()=>document.querySelectorAll('.hzStrip').length),'glyphs',await p.evaluate(()=>document.querySelectorAll('#hzRow .cbWrap').length));
await p.evaluate(()=>[...document.querySelectorAll('.hzArrChip')].find(c=>c.textContent==='Smart mix').click());
// phone
const m=await b.newPage({viewport:{width:390,height:844}});m.on('pageerror',e=>errs.push('M '+e.message));
await m.goto('file://'+process.cwd()+'/current.html');await m.waitForTimeout(1800);await m.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());await m.waitForTimeout(300);
await m.evaluate(()=>{document.getElementById('hzText').value='5 6 5 3 2 1 2 3 1:2';document.getElementById('hzApply').click()});await m.selectOption('#hzRhythm','bar');await m.waitForTimeout(300);
await m.locator('.hzArr').scrollIntoViewIfNeeded();await m.screenshot({path:'shots/h1_phone.png'});console.log('phone sideways:',await m.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1));
console.log('ERRORS:');console.log(errs.length?errs.join('\n'):'none');await b.close()})();
