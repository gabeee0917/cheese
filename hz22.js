// H29: modes
const {chromium}=require('playwright');
const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);
(async()=>{const b=await chromium.launch();const errs=[];
const p=await b.newPage({viewport:{width:1440,height:1000}});p.on('pageerror',e=>errs.push('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));p.on('console',m=>{if(m.type()==='error'&&!/file:/.test(m.text()))errs.push('console '+m.text())});
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(1800);await p.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());await p.waitForTimeout(300);
const H=(f,a)=>p.evaluate(f,a);
const run=(line,key,mode)=>H(([line,key,mode])=>{const R=['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'];const set=(id,v)=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))};set('hzKey',String(R.indexOf(key)));set('hzMode',mode);set('hzRhythm','note');
 document.getElementById('hzText').value=line;document.getElementById('hzApply').click();const D=GuitarLabHzDebug();D.compute();const K=R.indexOf(key),mod=x=>((x%12)+12)%12;const out={pad:[...document.querySelectorAll('#hzPad button')].slice(0,7).map(b=>b.textContent)};
 for(const st of ['diatonic','borrowed','jazz'])out[st]=(D.hz.opts[st]||[]).map(o=>o.slots.map(s=>({x:mod(s.ch.r-K),q:s.ch.q,pcs:window.GuitarLabCore.CHORDS[s.ch.q].map(d=>mod(s.ch.r+window.GuitarLabCore.DEG[d]-K)),b:s.ch.b,clash:!!s.clash})));return out},[line,key,mode]);
ok(await H(()=>[...document.querySelectorAll('#hzMode option')].map(o=>o.value).join()==='major,minor,dorian,phrygian,lydian,mixolydian'),'Scale offers the four modes');
const SC={dorian:[0,2,3,5,7,9,10],phrygian:[0,1,3,5,7,8,10],lydian:[0,2,4,6,7,9,11],mixolydian:[0,2,4,5,7,9,10]},PAD={dorian:'1 2 ♭3 4 5 6 ♭7',phrygian:'1 ♭2 ♭3 4 5 ♭6 ♭7',lydian:'1 2 3 ♯4 5 6 7',mixolydian:'1 2 3 4 5 6 ♭7'};
const LINES={dorian:['1 b3 4 5 6 5 4 b3 1:2','D'],phrygian:['1 b2 1 b7 1 b2 b3 1:2','E'],lydian:['1 2 3 #4 5:2 #4 3 1:2','F'],mixolydian:['5 b7 1 2 1 b7 5:2 1:2','G']};
const SIG={dorian:[5,'maj'],phrygian:[1,'maj'],lydian:[2,'maj'],mixolydian:[10,'maj']};
for(const md of Object.keys(SC)){const [l,k]=LINES[md];const r=await run(l,k,md);
 ok(r.pad.join(' ')===PAD[md],`${md}: the note pad shows the mode (${r.pad.join(' ')})`);
 const dia=r.diatonic.flat();ok(dia.every(c=>c.pcs.every(x=>SC[md].includes(x))),`${md}: Diatonic uses only the mode’s notes`);
 const [sx]=SIG[md];ok(r.diatonic.some(o=>o.some(c=>c.x===sx&&!['min','m7','m9','m7b5','dim7'].includes(c.q))),`${md}: its signature chord appears (degree ${sx} major)`);
 ok(r.diatonic.slice(0,2).every(o=>o.at(-1).x===0),`${md}: options 1–2 end on 1`);}
// walking bass option
const wk=await H(()=>{const R=['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'];const set=(id,v)=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))};set('hzKey','0');set('hzMode','major');set('hzRhythm','note');document.getElementById('hzText').value='5 6 5 3:2 5 6 5 3:2 1 2 3:2';document.getElementById('hzApply').click();const D=GuitarLabHzDebug();D.compute();const mod=x=>((x%12)+12)%12;const out={};
 for(const st of ['diatonic','borrowed','chromatic']){const k=(D.hz.opts[st]||[]).findIndex(o=>o.walk);if(k<0){out[st]=null;continue}const o=D.hz.opts[st][k];const bl=o.slots.map(s=>s.ch.b!=null?s.ch.b:s.ch.r);let steps=0;for(let i=1;i<bl.length;i++){const d=mod(bl[i]-bl[i-1]+6)-6;if(d&&Math.sign(d)===o.walk&&Math.abs(d)<=2)steps++}out[st]={k,steps,n:bl.length,last:o.slots.at(-1).ch,first:o.slots[0].ch.cat}}
 D.hz.style='diatonic';const k=out.diatonic?out.diatonic.k:0;D.hz.idx.diatonic=k;return out});
console.log('   walking:',JSON.stringify(wk));
ok(['diatonic','borrowed','chromatic'].every(st=>wk[st]&&wk[st].steps>=wk[st].n*0.6),'each style offers a walking-bass option whose bass mostly steps one way');
ok(['diatonic','borrowed','chromatic'].every(st=>wk[st].last.r===0&&wk[st].last.b==null),'the walking bass lands home in root position');
await H(()=>{const D=GuitarLabHzDebug();D.compute&&0;document.getElementById('hzApply').click()});await p.waitForTimeout(200);
const lab=await H(()=>{const D=GuitarLabHzDebug();const st=D.hz.style;const k=(D.hz.opts[st]||[]).findIndex(o=>o.walk);D.hz.idx[st]=k;const nx=[...document.querySelectorAll('.hzOptNav button')].pop();nx.click();for(let i=0;i<8;i++){if(/walking bass/.test(document.querySelector('.hzOptNav span').textContent))break;nx.click()}return document.querySelector('.hzOptNav span').textContent});
ok(/walking bass/.test(lab),'the option is named: '+lab);
// saved lines keep the mode
await run('1 b3 4 5 6 5 4 b3 1:2','D','dorian');const sv=await H(()=>{document.getElementById('hzEdSave').click();const a=JSON.parse(localStorage.getItem('guitarlab-hz-saves')||'[]');return a[0]&&a[0].mode});ok(sv==='dorian','a saved line remembers Dorian');
// major and minor behave as before
const r2=await run('3 2 1:2','C','major');ok(r2.diatonic[0].map(c=>c.x).join()==='0,7,0','C major unchanged (1 5 1)');
const m=await b.newPage({viewport:{width:390,height:844}});m.on('pageerror',e=>errs.push('m PAGEERR '+e.message));await m.goto('file://'+process.cwd()+'/current.html');await m.waitForTimeout(1800);await m.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());await m.waitForTimeout(300);
await m.evaluate(()=>{const e=document.getElementById('hzMode');e.value='lydian';e.dispatchEvent(new Event('change',{bubbles:true}))});await m.waitForTimeout(200);ok(!await m.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),'phone: no sideways scroll');
ok(errs.length===0,'no errors '+errs.join(' | '));await b.close()})();
