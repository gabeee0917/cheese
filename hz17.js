// H17 harmony engine: moving bass, mixture, clichés, colours, palette
const {chromium}=require('playwright');
const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);
const LINES=[['3:2 3:2 3:2 3:2','C','major'],['1 b7 b6 5:2','A','minor'],['3 2 1:2','C','major'],['5 6 5 3:2','C','major'],['3 4 5 6 5:2','G','major'],['1 7 6 5 4 3 2 1:2','C','major'],['5:2 3 2 1:2 7 1:2','D','major'],['1 3 5 4 3 2 1','A','minor']];
(async()=>{const b=await chromium.launch();const errs=[];
const p=await b.newPage({viewport:{width:1440,height:1000}});p.on('pageerror',e=>errs.push('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));p.on('console',m=>{if(m.type()==='error'&&!/file:/.test(m.text()))errs.push('console '+m.text())});
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(1800);await p.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());await p.waitForTimeout(300);
const H=(f,a)=>p.evaluate(f,a);let slashSeen=0,devSeen=0;
for(const [line,key,mode] of LINES){
 const t0=Date.now();
 const res=await H(([line,key,mode])=>{const R=['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'];document.getElementById('hzKey').value=String(R.indexOf(key));document.getElementById('hzKey').dispatchEvent(new Event('change',{bubbles:true}));document.getElementById('hzMode').value=mode;document.getElementById('hzMode').dispatchEvent(new Event('change',{bubbles:true}));
  document.getElementById('hzText').value=line;document.getElementById('hzApply').click();const D=GuitarLabHzDebug();D.compute&&D.compute();const out={};for(const st of ['diatonic','borrowed','chromatic','jazz']){out[st]=(D.hz.opts[st]||[]).slice(0,3).map(o=>o.slots.map(s=>{const C=window.GuitarLabCore;return (document.querySelector('#hzResults')&&0)||C.chordName(s.ch.r,s.ch.q)+(s.ch.b!=null&&s.ch.b!==s.ch.r?'/'+C.ROOTS[s.ch.b]:'')}).join(' '))}return out},[line,key,mode]);
 console.log(`\n${key} ${mode}: ${line}  (${Date.now()-t0} ms)`);for(const st in res){res[st].forEach((o,k)=>console.log(`  ${st.padEnd(9)} ${k+1}: ${o}`));slashSeen+=res[st].join(' ').split('/').length-1}
}
ok(slashSeen>0,`slash chords appear (${slashSeen})`);
// why text device lines
await H(()=>{const D=GuitarLabHzDebug();D.hz.style='chromatic';document.getElementById('hzText').value='1 7 6 5 4 3 2 1:2';document.getElementById('hzKey').value='0';document.getElementById('hzKey').dispatchEvent(new Event('change',{bubbles:true}));document.getElementById('hzMode').value='major';document.getElementById('hzMode').dispatchEvent(new Event('change',{bubbles:true}));document.getElementById('hzApply').click()});await p.waitForTimeout(300);
const why=await H(()=>[...document.querySelectorAll('#hzResults .hzWhy li')].map(l=>l.textContent).join('\n'));console.log('\nWHY:\n'+why);
ok(/walks|climbs|line cliché|borrowed|mediant|suspension/.test(why),'why names the devices');
// shapes: the lowest note of each slash-chord shape is the bass
const bassOK=await H(()=>{const D=GuitarLabHzDebug(),opt=D.opt;D.ensure&&D.ensure(opt);const T=window.GuitarLabCore.TUNING;let n=0,bad=[];(opt.slots||[]).forEach(s=>{if(s.ch.b==null||!s.shapes)return;s.shapes.forEach(sh=>{if(sh.kind==='held'||sh.kind==='single')return;const ps=sh.frets.map((f,k)=>f==null?null:T[k]+f).filter(x=>x!=null);const lo=Math.min(...ps);n++;if(((lo%12)+12)%12!==s.ch.b&&sh.mel!==sh.frets.findIndex(f=>f!=null))bad.push(sh.key)})});return {n,bad}});
ok(bassOK.bad.length===0,'slash-chord shapes have the bass note lowest '+JSON.stringify(bassOK));
// palette
await H(()=>{const b=[...document.querySelectorAll('#hzResults .hzActs button')].find(x=>/Swap chord/.test(x.textContent));b.click()});await p.waitForTimeout(200);
const pal=await H(()=>{const P=document.querySelector('#hzResults .hzPal');if(!P)return null;return {fams:[...P.querySelectorAll('.hzPalFam .hzPalHead b')].map(x=>x.textContent),chips:P.querySelectorAll('.hzPalChip').length,stars:P.querySelectorAll('.hzPalChip.star').length,bass:P.querySelectorAll('.hzPalBass .hzSegBtn').length}});
ok(pal&&pal.fams.length>=8&&pal.stars===3,'palette groups the chords by feeling '+JSON.stringify(pal));
await p.locator('#hzResults .hzPal').screenshot({path:'shots/h17_palette.png'});
const before=await H(()=>{const o=GuitarLabHzDebug().opt;return o.slots[0].ch.r+'|'+o.slots[0].ch.q});
await H(()=>{const c=[...document.querySelectorAll('#hzResults .hzPal .hzPal-dreamy .hzPalChip, #hzResults .hzPal .hzPal-airy .hzPalChip')].find(x=>!x.classList.contains('cur'));c.click()});await p.waitForTimeout(250);
const after=await H(()=>{const o=GuitarLabHzDebug().opt;return o.slots[0].ch.r+'|'+o.slots[0].ch.q});ok(before!==after,'tapping a chord in the palette puts it under the note ('+before+' → '+after+')');
// bass buttons (the palette stays open after picking)
await H(()=>{if(!document.querySelector('#hzResults .hzPal')){const b=[...document.querySelectorAll('#hzResults .hzActs button')].find(x=>/Swap chord/.test(x.textContent));b.click()}});await p.waitForTimeout(150);
const nb=await H(()=>{const bs=[...document.querySelectorAll('#hzResults .hzPalBass .hzSegBtn')];if(bs.length<2)return null;bs[1].click();return true});await p.waitForTimeout(250);
ok(nb&&await H(()=>GuitarLabHzDebug().opt.slots[0].ch.b!=null),'bass buttons make a slash chord');
const nm=await H(()=>document.querySelector('#hzResults .hzCard .hzName').textContent);ok(/\//.test(nm),'card shows the slash name: '+nm);
// toolbar save
const ns=await H(()=>{const L=()=>{try{return JSON.parse(localStorage.getItem('guitarlab-hz-saves')||'[]').length}catch(e){return -1}};const n0=L();document.getElementById('hzEdSave').click();return {n0,n1:L(),st:document.getElementById('hzStatus').textContent}});
ok(ns.n1>ns.n0,'toolbar ☆ Save saves the line: '+ns.st);
// phone
const m=await b.newPage({viewport:{width:390,height:844}});m.on('pageerror',e=>errs.push('m PAGEERR '+e.message));await m.goto('file://'+process.cwd()+'/current.html');await m.waitForTimeout(1800);await m.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());await m.waitForTimeout(300);
await m.evaluate(()=>{document.getElementById('hzText').value='3 2 1:2';document.getElementById('hzApply').click()});await m.waitForTimeout(300);await m.evaluate(()=>{const b=[...document.querySelectorAll('#hzResults .hzActs button')].find(x=>/Swap chord/.test(x.textContent));b.click()});await m.waitForTimeout(200);
await m.locator('#hzResults .hzPal').screenshot({path:'shots/h17_palette_m.png'});ok(!await m.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),'phone: no sideways scroll');
ok(errs.length===0,'no errors '+errs.join(' | '));await b.close()})();
