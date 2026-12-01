// H25: phrase frame, out-of-key notes, 4ths & clusters
const {chromium}=require('playwright');
const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);
(async()=>{const b=await chromium.launch();const errs=[];
const p=await b.newPage({viewport:{width:1440,height:1000}});p.on('pageerror',e=>errs.push('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));p.on('console',m=>{if(m.type()==='error'&&!/file:/.test(m.text()))errs.push('console '+m.text())});
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(1800);await p.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());await p.waitForTimeout(300);
const H=(f,a)=>p.evaluate(f,a);
const run=(line,key,mode,rh)=>H(([line,key,mode,rh])=>{const R=['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'];const set=(id,v)=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))};set('hzKey',String(R.indexOf(key)));set('hzMode',mode);set('hzRhythm',rh);
 document.getElementById('hzText').value=line;document.getElementById('hzApply').click();const D=GuitarLabHzDebug();D.compute();const K=R.indexOf(key),mod=x=>((x%12)+12)%12,C=window.GuitarLabCore;const out={};
 for(const st of ['diatonic','borrowed','chromatic','jazz'])out[st]=(D.hz.opts[st]||[]).map(o=>o.slots.map(s=>({x:mod(s.ch.r-K),q:s.ch.q,cat:s.ch.cat,b:s.ch.b,name:C.chordName(s.ch.r,s.ch.q),clash:!!s.clash})));return out},[line,key,mode,rh]);
// Ode to Joy: half cadence on 5, starts home
let r=await run('3 3 4 5 5 4 3 2 1 1 2 3 3 2 2:2','D','major','beat2');
for(const st of ['diatonic','borrowed','chromatic','jazz']){const o=r[st][0];console.log('  ',st,o.map(c=>c.name).join(' '))}
ok(['diatonic','borrowed','chromatic','jazz'].every(st=>r[st][0][0].x===0),'Ode to Joy: option 1 starts on 1 in every style');
ok(['diatonic','borrowed','chromatic','jazz'].every(st=>[0,7].includes(r[st][0].at(-1).x)),'Ode to Joy: option 1 ends on 1 or 5 in every style');
ok(r.diatonic[0].at(-1).x===7,'Ode to Joy (ends on 2): the plain option stops on the 5 chord');
// jazz never opens on a secondary dominant in options 1–2, nothing ends diminished
const lines=[['5 1:2 3 1 3:2 2 1:2 6, 5,:2 5, 1:2 3 1 3:2 2 5:3','G','major','beat2'],['1 b3:2 4 5 6 5 4 2:2 b7 1 2 b3:2 1 1 7 1 2:2 7 5:2','A','minor','beat2'],['3 2 1:2','C','major','note'],['5 6 5 3:2','C','major','note']];
let jzBad=0,dimEnd=0,susEnd=0,tot=0;
for(const [l,k,m,rh] of lines){const x=await run(l,k,m,rh);for(const st in x){x[st].forEach((o,i)=>{tot++;if(st==='jazz'&&i<2&&['secondary','tritone','iiV','passing'].includes(o[0].cat))jzBad++;if(['dim7','m7b5','aug'].includes(o.at(-1).q))dimEnd++})}}
ok(jzBad===0,'jazz options 1–2 never open on a borrowed dominant ('+jzBad+')');ok(dimEnd===0,`no option ends on a diminished chord (${dimEnd}/${tot})`);
// out-of-key note: C♯ in A minor
r=await run('1 3 5 4 3 2 1','A','minor','note');
ok(r.diatonic.slice(0,3).every(o=>!o[1].clash&&[0].includes(o[1].x)||!o[1].clash),'C♯ in A minor gets a chord that holds it: '+r.diatonic.slice(0,3).map(o=>o[1].name).join(', '));
ok(r.diatonic[0][1].x===0&&!/m/.test(r.diatonic[0][1].q.replace('maj','')),'option 1 borrows A or A7 for the C♯ ('+r.diatonic[0][1].name+')');
// phrase ends inside a line: long notes get a cadence
r=await run('3 4 5:3 5 6 5 4 3:3 2 3 4:3 4 3 2 7, 1:3','C','major','note');console.log('   long notes:',r.diatonic[0].map(c=>c.name).join(' '));
ok([0,7].includes(r.diatonic[0][2].x)&&r.diatonic[0][7].x===0,'phrase ends on long notes get a cadence (5 then home)');
const cnt={};r.jazz[0].forEach(c=>{const k=c.x+c.q;cnt[k]=(cnt[k]||0)+1});ok(Math.max(...Object.values(cnt))<=4,'jazz option 1 doesn’t lean on one chord ('+JSON.stringify(cnt)+')');
// appoggiatura: the last 2-beat slot starts on F then holds E: the line can still land on C
r=await run('3 4 5 1 7 6 5:2 6 7 1 5 4 3:2','C','major','beat2');ok(['diatonic','borrowed','chromatic','jazz'].every(st=>r[st][0].at(-1).x===0),'a leaning note on the last beat still lands home ('+r.diatonic[0].at(-1).name+')');
const lean=await H(()=>[...document.querySelectorAll('#hzRow .hzCard .hzMelRole')].map(x=>x.textContent).find(t=>/leans onto/.test(t)));ok(!!lean,'the card names the leaning note: '+lean);
// 4ths & clusters
await run('3 2 1 2 3 3 3:2 2 2 2:2 3 5 5:2','C','major','note');await p.waitForTimeout(200);
const chip=await H(()=>{const b=[...document.querySelectorAll('.hzArrChip')].find(x=>/4ths/.test(x.textContent));if(!b)return false;b.click();return true});await p.waitForTimeout(400);ok(chip,'4ths & clusters is a chord-shape choice');
const sh=await H(()=>{const D=GuitarLabHzDebug(),opt=D.opt;D.ensure(opt);const T=window.GuitarLabCore.TUNING;const out=[];(opt.slots||[]).forEach(s=>(s.shapes||[]).forEach(x=>{const ps=x.frets.map((f,k)=>f==null?null:T[k]+f).filter(v=>v!=null).sort((a,c)=>a-c);const fr=x.frets.filter(f=>f>0);out.push({kind:x.kind,n:ps.length,iv:ps.slice(1).map((v,i)=>v-ps[i]),span:fr.length?Math.max(...fr)-Math.min(...fr):0,top:ps.at(-1)===x.frets[x.mel]+T[x.mel]})}));return out});
const q=sh.filter(x=>x.kind==='quartal');console.log('   intervals:',q.map(x=>x.iv.join('/')).join(' '));
ok(q.length>=sh.length*.7,`most notes get a 4ths/cluster shape (${q.length}/${sh.length})`);
ok(q.every(x=>x.n===3&&x.span<=4&&x.top),'every 4ths/cluster shape has 3 notes, the melody on top, span ≤ 4');
ok(q.filter(x=>x.iv.some(v=>v===5||v===2)).length>=q.length*.8,'they really are 4ths or clusters');
await p.locator('#hzResults .hzCard').first().screenshot({path:'shots/h25_quartal.png'});
// phone
const m=await b.newPage({viewport:{width:390,height:844}});m.on('pageerror',e=>errs.push('m PAGEERR '+e.message));await m.goto('file://'+process.cwd()+'/current.html');await m.waitForTimeout(1800);await m.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());await m.waitForTimeout(300);
await m.evaluate(()=>{document.getElementById('hzText').value='3 2 1:2';document.getElementById('hzApply').click();const b=[...document.querySelectorAll('.hzArrChip')].find(x=>/4ths/.test(x.textContent));b&&b.click()});await m.waitForTimeout(400);
await m.locator('#hzResults').screenshot({path:'shots/h25_m.png'}).catch(()=>{});ok(!await m.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),'phone: no sideways scroll');
ok(errs.length===0,'no errors '+errs.join(' | '));await b.close()})();
