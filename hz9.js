const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const errs=[];
const p=await b.newPage({viewport:{width:1440,height:1000}});p.on('pageerror',e=>errs.push('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));p.on('console',m=>{if(m.type()==='error'||(m.type()==='warning'&&!/AudioContext/.test(m.text())))errs.push('console '+m.text())});
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(1800);
await p.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());await p.waitForTimeout(400);
const D=()=>p.evaluate(()=>GuitarLabHzDebug().hz);
const N=()=>p.evaluate(()=>{const {hz}=GuitarLabHzDebug();let t=hz.lead||0;return hz.notes.map(n=>{const s=`${n.m}s${n.s}f${n.f}@${+t.toFixed(3)}x${+n.len.toFixed(3)}`+(n.with?`{${n.with.map(e=>e.m).join(',')}}`:'')+(n.x?JSON.stringify(n.x):'')+(n.bend?`b${n.bend}${n.bt||''}`:'')+(n.vel!=null?`v${n.vel}`:'');t+=n.len+(n.gap||0);return s}).join(' | ')});
const S=()=>p.evaluate(()=>document.getElementById('hzStatus').textContent);
const sel=()=>p.evaluate(()=>{const {hz}=GuitarLabHzDebug();return hz.notes.map((n,i)=>hz.selObjs&&hz.selObjs.has(n)?i:null).filter(x=>x!=null).join(',')});
const geo=()=>p.evaluate(()=>{const r=document.getElementById('hzTLSvg').getBoundingClientRect();const {hz}=GuitarLabHzDebug();return {x:r.left,y:r.top,ppb:hz.ppbNow}});
const T0=async(t,s)=>{const g=await geo();return {x:g.x+46+t*g.ppb,y:g.y+(18+22+16+12)+(5-s)*22}};
const box=async(i,x)=>{const L=p.locator(`#hzTLSvg .tl-note${x!=null?`.x[data-i="${i}"][data-x="${x}"]`:`:not(.x)[data-i="${i}"]`} .tl-box`).first();await L.scrollIntoViewIfNeeded();const bb=await L.boundingBox();return {x:bb.x+bb.width/2,y:bb.y+bb.height/2,r:bb.x+bb.width,bb}};
const drag=async(a,bxy,o={})=>{if(o.mods)for(const k of o.mods)await p.keyboard.down(k);await p.mouse.move(a.x,a.y);await p.mouse.down();await p.mouse.move(a.x+(bxy.x-a.x)/3,a.y+(bxy.y-a.y)/3,{steps:3});await p.mouse.move(bxy.x,bxy.y,{steps:6});await p.mouse.up();if(o.mods)for(const k of o.mods)await p.keyboard.up(k);await p.waitForTimeout(150)};
const neck=async(s,f)=>{await p.locator('#hzNeck').scrollIntoViewIfNeeded();const r=await p.evaluate(([s,f])=>{const svg=document.getElementById('hzNeck'),g=JSON.parse(svg.dataset.geo),bb=svg.getBoundingClientRect(),k=bb.width/g.Wd;const x=f===0?g.L-18:g.L+(f-.5)*g.FW,y=g.TP+(5-s)*g.SG;return {x:bb.left+x*k,y:bb.top+y*k}},[s,f]);return r};
const tapNeck=async(s,f)=>{const q=await neck(s,f);await p.mouse.click(q.x,q.y);await p.waitForTimeout(120)};
await p.click('#hzClear');await p.waitForTimeout(100);
// 1 neck taps, auto length
await tapNeck(4,5);await tapNeck(4,3);await tapNeck(3,5);console.log('1 three taps:',await N());
// 2 resize note 2 longer -> pushes note 3, sticky length
await p.locator('#hzTLScroll').scrollIntoViewIfNeeded();let b1=await box(1);let g=await geo();const rh=await p.locator('#hzTLSvg .tl-note:not(.x)[data-i="1"] .tl-handle[data-side="r"]').boundingBox();await drag({x:rh.x+5,y:rh.y+9},{x:rh.x+5+g.ppb*1,y:rh.y+9});
console.log('2 stretch note 2 by 1 beat:',await N(),'|',await S());
await p.locator('#hzTL').focus();await p.keyboard.press('Escape');await p.evaluate(()=>{const {hz}=GuitarLabHzDebug();let t=hz.lead||0;hz.notes.forEach(n=>t+=n.len+(n.gap||0));hz.cur={t,s:3}});await tapNeck(3,7);console.log('  new note uses sticky length:',await N());
// 3 move note 1 later by half a beat? (collision) move note 4 later by 1 beat
let b3=await box(3);g=await geo();await drag({x:b3.x,y:b3.y},{x:b3.x+g.ppb,y:b3.y});console.log('3 move note 4 a beat later:',await N(),'|',await S());
b3=await box(3);await drag({x:b3.x,y:b3.y},{x:b3.x,y:b3.y-22});console.log('  move up a string:',await N(),'|',await S());
// 4 trim start of note 2
b1=await box(1);await p.mouse.click(b1.x,b1.y);await p.waitForTimeout(100);const lh=await p.locator('#hzTLSvg .tl-note[data-i="1"] .tl-handle.l').boundingBox();g=await geo();await drag({x:lh.x+3,y:lh.y+9},{x:lh.x+3+g.ppb*.5,y:lh.y+9});console.log('4 trim note 2 start:',await N(),'|',await S());
// 5 marquee select notes 1-2, drag both, alt duplicate
let a0=await box(0),a1=await box(1);await drag({x:a0.bb.x-10,y:a0.y-30},{x:a1.r+4,y:a1.y+40});console.log('5 marquee selected:',await sel(),'|',await S());
await p.keyboard.press('Control+c');await p.evaluate(()=>{const {hz}=GuitarLabHzDebug();hz.cur={t:12,s:4}});await p.locator('#hzTL').focus();await p.keyboard.press('Control+v');await p.waitForTimeout(150);console.log('  copy+paste at beat 12:',await N());
await p.keyboard.press('Control+z');await p.waitForTimeout(120);a0=await box(0);a1=await box(1);await p.mouse.click(a0.x,a0.y);await p.keyboard.down('Shift');await p.mouse.click(a1.x,a1.y);await p.keyboard.up('Shift');await p.waitForTimeout(80);console.log('  shift-click select:',await sel());
g=await geo();a0=await box(0);await drag({x:a0.x,y:a0.y},{x:a0.x+g.ppb*8,y:a0.y},{mods:['Alt']});console.log('  alt-drag copies:',await N());
await p.keyboard.press('Control+z');await p.waitForTimeout(100);
// 6 transpose with keys
await p.locator('#hzTL').focus();a0=await box(0);await p.mouse.click(a0.x,a0.y);await p.keyboard.press('ArrowUp');await p.waitForTimeout(80);console.log('6 up a scale step:',(await N()).split(' | ')[0],'|',await S());
await p.keyboard.press('Shift+ArrowDown');await p.keyboard.press('Control+ArrowUp');await p.waitForTimeout(80);console.log('  semitone down, octave up:',(await N()).split(' | ')[0]);await p.keyboard.press('Control+ArrowDown');await p.keyboard.press('Alt+ArrowDown');await p.waitForTimeout(80);console.log('  octave down, string down:',(await N()).split(' | ')[0]);
await p.keyboard.press('ArrowRight');await p.waitForTimeout(60);console.log('  → selects next:',await sel());await p.keyboard.press('Shift+ArrowRight');console.log('  shift → extends:',await sel());
await p.keyboard.press(']');await p.waitForTimeout(80);console.log('  ] longer:',await N());await p.keyboard.press('Control+d');await p.waitForTimeout(100);console.log('  ctrl+d duplicate:',await N());
await p.keyboard.press('Delete');await p.waitForTimeout(80);console.log('  delete selection:',await N());
// 7 quantize 50%
await p.evaluate(()=>{document.getElementById('hzSnapSel').value='0.5';document.getElementById('hzSnapSel').dispatchEvent(new Event('change'))});await p.evaluate(()=>{const {hz}=GuitarLabHzDebug();hz.notes[0].len=1.2;hz.notes[0].gap=.05});await p.evaluate(()=>{document.getElementById('hzQSel').value='0.5';document.getElementById('hzQSel').dispatchEvent(new Event('change'))});
await p.locator('#hzTL').focus();await p.keyboard.press('Escape');await p.keyboard.press('q');await p.waitForTimeout(100);console.log('7 quantize 50%:',await N(),'|',await S());
await p.evaluate(()=>{document.getElementById('hzSnapSel').value='auto';document.getElementById('hzSnapSel').dispatchEvent(new Event('change'))});
// 8 double-click empty -> new note + type fret
await p.keyboard.press('Escape');let q=await T0(10,2);await p.mouse.click(q.x+6,q.y);await p.mouse.click(q.x+6,q.y);await p.waitForTimeout(200);console.log('8 dblclick add, editor:',await p.evaluate(()=>!!document.getElementById('hzFretEdit')));await p.fill('#hzFretEdit','7');await p.keyboard.press('Enter');await p.waitForTimeout(150);console.log('  typed 7:',await N());
// 9 zoom
const z0=await p.evaluate(()=>GuitarLabHzDebug().hz.ppbNow);await p.click('#hzEdBar button[data-gl-title^="Zoom in"]');await p.click('#hzEdBar button[data-gl-title^="Zoom in"]');const z1=await p.evaluate(()=>[GuitarLabHzDebug().hz.ppbNow,document.getElementById('hzZoomVal').textContent]);
const tl=await p.locator('#hzTLScroll').boundingBox();await p.mouse.move(tl.x+300,tl.y+80);await p.keyboard.down('Control');await p.mouse.wheel(0,-200);await p.keyboard.up('Control');await p.waitForTimeout(100);const z2=await p.evaluate(()=>GuitarLabHzDebug().hz.ppbNow);
console.log('9 zoom:',Math.round(z0),'→',z1,'→ ctrl+wheel',Math.round(z2));await p.click('#hzZoomVal');console.log('  fit:',await p.evaluate(()=>document.getElementById('hzZoomVal').textContent));
// 10 ruler loop
g=await geo();await drag({x:g.x+46+g.ppb*1,y:g.y+9},{x:g.x+46+g.ppb*3,y:g.y+9});console.log('10 loop:',JSON.stringify((await D()).loopR),await p.evaluate(()=>GuitarLabHzDebug().hz.view.loop),'|',await S());
// 11 harmonize, chord lane drag
await p.click('#hzGo');await p.waitForTimeout(600);await p.locator('#hzTLScroll').scrollIntoViewIfNeeded();console.log('11 chords:',await p.evaluate(()=>[...document.querySelectorAll('#hzTLSvg .tl-chord text')].map(t=>t.textContent).join(' ')));
const ch=await p.locator('#hzTLSvg .tl-chord[data-seg="2"] rect').boundingBox();g=await geo();if(ch){await drag({x:ch.x+8,y:ch.y+8},{x:ch.x+8+g.ppb*1.2,y:ch.y+8});console.log('  drag chord 3:',await p.evaluate(()=>document.getElementById('hzRhythm').value),'|',await S())}
await p.evaluate(()=>document.querySelector('#hzTLSvg .tl-chord[data-seg="1"]').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:0,clientY:0})));await p.mouse.up();
// 12 volume lane
await p.evaluate(()=>{document.getElementById('hzDynChk').click()});await p.waitForTimeout(100);const dv=await p.locator('#hzTLSvg .tl-dyn[data-i="0"] circle').boundingBox();await drag({x:dv.x+4,y:dv.y+4},{x:dv.x+4,y:dv.y+24});console.log('12 volume drag:',(await N()).split(' | ')[0],'|',await S());
// 13 time signature 3/4 + bar rhythm
await p.evaluate(()=>{const s=document.getElementById('hzTSSel');s.value='3/4';s.dispatchEvent(new Event('change'))});await p.evaluate(()=>{const r=document.getElementById('hzRhythm');r.value='bar';r.dispatchEvent(new Event('change'))});await p.waitForTimeout(200);
console.log('13 3/4 bars:',await p.evaluate(()=>[...document.querySelectorAll('#hzTLSvg .tl-barn')].slice(0,4).map(t=>t.textContent+'@'+Math.round(+t.getAttribute('x'))).join(' ')),'segs:',await p.evaluate(()=>GuitarLabHzDebug().opt.segs.map(s=>s.start).join(',')));
// 14 tuning drop D + capo
await p.evaluate(()=>{const s=document.getElementById('hzTuneSel');s.dispatchEvent(new Event('focus'));const o=[...s.options].find(o=>/Drop D/.test(o.textContent));s.value=o.value;s.dispatchEvent(new Event('change'))});await p.waitForTimeout(250);
console.log('14 drop D:',await N(),'| T:',await p.evaluate(()=>[...document.querySelectorAll('#hzTLSvg .tl-slab')].map(t=>t.textContent).join('')),'|',await S());
console.log('  arrangement pitches ok:',await p.evaluate(()=>{const {hz,opt,ensure}=GuitarLabHzDebug();ensure(opt);const T=[38,45,50,55,59,64];let bad=0,tot=0;opt.segs.forEach((seg,i)=>seg.notes.forEach((n,k)=>{const sh=opt.slots[i].shapes&&opt.slots[i].shapes[k];if(!sh)return;tot++;if(T[sh.mel]+sh.frets[sh.mel]!==n.m&&!(n.x&&(n.x.harm||n.x.dead)))bad++}));return `${tot-bad}/${tot}`}));
await p.evaluate(()=>{const s=document.getElementById('hzCapoSel');s.value='2';s.dispatchEvent(new Event('change'))});await p.waitForTimeout(200);console.log('  capo 2:',(await N()).split(' | ').slice(0,3).join(' | '),'| chip:',await p.evaluate(()=>document.getElementById('hzTuneChip')&&document.getElementById('hzTuneChip').textContent));
await p.evaluate(()=>{const s=document.getElementById('hzTuneSel');s.value='0';s.dispatchEvent(new Event('change'));const c=document.getElementById('hzCapoSel');c.value='0';c.dispatchEvent(new Event('change'))});await p.waitForTimeout(200);
// leave & come back: other tools see standard tuning
console.log('  T outside harmonizer restored:',await p.evaluate(async()=>{document.querySelector('[data-tab=today]').click();await new Promise(r=>setTimeout(r,100));const ok=window.GuitarLabCore.TUNING.join(',');document.querySelector('[data-tab=harmonizer]').click();await new Promise(r=>setTimeout(r,100));return ok}));
// 15 techniques
await p.evaluate(()=>{document.getElementById('hzRhythm').value='note';document.getElementById('hzRhythm').dispatchEvent(new Event('change'));document.getElementById('hzText').value='5 6 5 3 2 1:2';document.getElementById('hzApply').click()});await p.waitForTimeout(300);
await p.locator('#hzTLScroll').scrollIntoViewIfNeeded();a0=await box(0);await p.mouse.click(a0.x,a0.y);
for(const g of ['common','bend','mute','harm','pick','orn','fing']){await p.click(`#hzArtRow .hzTechTab[data-tg="${g}"]`);await p.waitForTimeout(50);console.log('15 group',g,':',await p.evaluate(()=>[...document.querySelectorAll('#hzTechRow button')].map(b=>b.textContent).join(' | ')))}
const tech=async id=>{const g={slin:'common',slout:'common',bend:'bend',br:'bend',pb:'bend',pbr:'bend',brb:'bend',uni:'bend',vib:'common',vib2:'bend',whdip:'bend',pm:'mute',dead:'mute',ghost:'mute',acc2:'mute',lr:'mute',swell:'mute',perc:'mute',hN:'harm',hA:'harm',hP:'harm',hT:'harm',pd:'pick',pu:'pick',trem:'pick',rake:'pick',tap:'pick',hfn:'pick',slap:'pick',pop:'pick',grace:'orn',tr:'orn'}[id];await p.click(`#hzArtRow .hzTechTab[data-tg="${g}"]`);await p.click(`#hzTechRow [data-art="${id}"]`);await p.waitForTimeout(60);return S()};
for(const id of ['hN','hA','hP','hT','hT'])console.log('  ',id,'→',await tech(id),'|',(await N()).split(' | ')[0]);
for(const id of ['bend','bend','bend','br','pb','pbr','brb','uni','uni'])console.log('  ',id,'→',(await N()).split(' | ')[0]+' after:',await tech(id));
for(const id of ['pm','dead','ghost','acc2','lr','swell','perc','perc','pd','pu','trem','rake','tap','hfn','slap','pop','grace','tr','vib2','whdip','slin','slout'])await tech(id);console.log('  many:',(await N()).split(' | ')[0]);
console.log('  extra rows:',await p.evaluate(()=>[...document.querySelectorAll('#hzTechExtra .hzExRow > span')].map(s=>s.textContent).join(', ')));
await p.click('#hzArtRow .hzTechTab[data-tg="fing"]');await p.click('#hzTechRow .hzFingRow:nth-child(1) button:nth-child(3)');await p.click('#hzTechRow .hzFingRow:nth-child(2) button:nth-child(4)');console.log('  fingers:',(await N()).split(' | ')[0]);
console.log('  tab fx:',await p.evaluate(()=>[...document.querySelectorAll('#hzTLSvg .tl-fx')].map(t=>t.textContent).join(' / ')));
// multi apply
await p.keyboard.press('Escape');await p.locator('#hzTL').focus();await p.keyboard.press('Control+a');await p.click('#hzArtRow .hzTechTab[data-tg="mute"]');await p.click('#hzTechRow [data-art="pm"]');await p.waitForTimeout(80);console.log('  palm mute all:',await S(),'| count with pm:',await p.evaluate(()=>GuitarLabHzDebug().hz.notes.filter(n=>n.x&&n.x.pm).length));
const vin=await p.locator('#hzVel');await vin.fill('40');await vin.dispatchEvent('change');console.log('  volume slider 40% all:',await p.evaluate(()=>GuitarLabHzDebug().hz.notes.map(n=>n.vel).join(',')));
// 16 arrangement with dead / harmonic
await p.click('#hzGo');await p.waitForTimeout(500);console.log('16 tab:\n'+await p.evaluate(()=>document.querySelector('.hzTabPre').textContent));
// 17 playback through the guitar engine
await p.locator('#hzTL').focus();await p.keyboard.press('Escape');await p.click('#hzEdPlay');await p.waitForTimeout(1500);console.log('17 playing:',await p.evaluate(()=>JSON.stringify({p:!!GuitarLabHzDebug().hz.playing,ph:document.getElementById('hzPH').style.display,btn:document.getElementById('hzEdPlay').textContent,ext:window.GuitarLabVault.isPlayingExt()})));
// live edit while playing
a0=await box(2);await p.mouse.click(a0.x,a0.y);await p.keyboard.press('ArrowUp');await p.waitForTimeout(500);console.log('  still playing after edit:',await p.evaluate(()=>!!GuitarLabHzDebug().hz.playing&&window.GuitarLabVault.isPlayingExt()));
await p.click('#hzEdPlay');await p.waitForTimeout(200);console.log('  stopped:',await p.evaluate(()=>JSON.stringify({p:!!GuitarLabHzDebug().hz.playing,ext:window.GuitarLabVault.isPlayingExt(),btn:document.getElementById('hzEdPlay').textContent})));
await p.click('#hzEdMode [data-k="full"]');await p.click('#hzEdPlay');await p.waitForTimeout(1500);console.log('  with chords playing:',await p.evaluate(()=>window.GuitarLabVault.isPlayingExt()),'cards marked:',await p.evaluate(()=>document.querySelectorAll('#hzRow .playing, #hzRow .hzShape.playing').length));
await p.click('#hzResults .hzCtrl .btn.primary');await p.waitForTimeout(800);console.log('  results ▶ Play:',await p.evaluate(()=>window.GuitarLabVault.isPlayingExt()));await p.click('#hzResults .hzCtrl .btn:has-text("■ Stop")');await p.waitForTimeout(100);console.log('  results stop:',await p.evaluate(()=>window.GuitarLabVault.isPlayingExt()));
await p.click('#hzPlayMel');await p.waitForTimeout(600);console.log('  melody-only button:',await p.evaluate(()=>window.GuitarLabVault.isPlayingExt()));await p.evaluate(()=>stopAll?0:0).catch(()=>0);await p.click('#hzEdPlay');
// 18 neck drag onto the tab, neck move
await p.keyboard.press('Escape');let nq=await neck(2,7);let tq=await T0(11,2);await drag(nq,{x:tq.x+4,y:tq.y});console.log('18 neck→tab:',(await N()).split(' | ').slice(-2).join(' | '),'|',await S());
a0=await box(0);await p.mouse.click(a0.x,a0.y);await p.waitForTimeout(80);console.log('  sel before neck drag:',await sel(),await p.evaluate(()=>[GuitarLabHzDebug().hz.sel,!!document.getElementById('hzFretEdit')].join()));const n0=await D();const sn=n0.notes[0];nq=await neck(sn.s,sn.f);const nq2=await neck(sn.s,sn.f>18?sn.f-2:sn.f+2);await drag(nq,nq2);console.log('  drag along neck:',(await N()).split(' | ')[0],'|',await S());
const bd=await p.locator('#hzNeck .nk-badge[data-i="3"] rect').boundingBox();await p.mouse.click(bd.x+4,bd.y+4);await p.waitForTimeout(80);console.log('  badge selects:',await sel());
await p.click('#hzNeckLab [data-k="chord"]');await p.waitForTimeout(80);console.log('  chord tones:',await p.evaluate(()=>document.querySelectorAll('#hzNeck .nk-dot.ct').length),await p.evaluate(()=>document.getElementById('hzNeckHint').textContent.slice(-40)));await p.click('#hzNeckLab [data-k="note"]');console.log('  note names:',await p.evaluate(()=>[...document.querySelectorAll('#hzNeck .nk-dot text')].slice(0,5).map(t=>t.textContent).join(',')));await p.click('#hzNeckLab [data-k="deg"]');
// 19 open in vault, bring back
await p.click('#hzEdMore summary');await p.waitForTimeout(80);await p.click('#hzEdMore button:has-text("Open in Riff Vault")');await p.waitForTimeout(700);console.log('19 vault opened:',await p.evaluate(()=>{const st=window.GuitarLabVault._state();return JSON.stringify({view:st.V.view,name:st.V.c&&st.V.c.name,notes:st.V.c&&st.V.c.notes.length,marks:st.V.c&&st.V.c.marks.length})}));
await p.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());await p.waitForTimeout(300);const before=await N();await p.click('#hzClear');
await p.evaluate(()=>{const s=document.getElementById('hzVaultImp');s.dispatchEvent(new Event('focus'));const o=[...s.options].find(o=>/Melody harmonizer/.test(o.textContent));s.value=o.value;s.dispatchEvent(new Event('change'))});await p.waitForTimeout(300);console.log('  brought back:',await S());console.log('  before:',before);console.log('  after :',await N());
// 20 save/load
await p.click('#hzGo');await p.waitForTimeout(500);await p.click('#hzResults button:has-text("☆ Save")');await p.waitForTimeout(100);const sv=await N();await p.click('#hzClear');await p.evaluate(()=>document.querySelector('#hzSaves .savedRow button').click());await p.waitForTimeout(250);console.log('20 save/load same:',sv===await N());
// screenshots
await p.locator('#hzTLScroll').scrollIntoViewIfNeeded();a0=await box(0);await p.mouse.click(a0.x,a0.y);await p.evaluate(()=>window.scrollBy(0,-90));await p.screenshot({path:'shots/h9_desk.png'});await p.locator('#hzNoteTools').scrollIntoViewIfNeeded();await p.screenshot({path:'shots/h9_panel.png'});await p.locator('#hzNeck').scrollIntoViewIfNeeded();await p.screenshot({path:'shots/h9_neck.png'});
await p.click('#hzEdMore summary');await p.locator('#hzEdMore').scrollIntoViewIfNeeded();await p.screenshot({path:'shots/h9_more.png'});
console.log('ERRORS:');console.log(errs.length?errs.join('\n'):'none');await b.close()})();
