// sg1 — v91 Riff Vault ✦ Turn into… → Song parts (R9): an intro to put before the riff, a pre-chorus, a chorus, a bridge and an
// outro to put after it, and the whole song with the riff as the verse (saved as a new creation with its parts marked).
// Engine checks on the whole corpus + the panel, desktop + phone.
const {chromium}=require('playwright');let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};const OUT=(process.env.GL_SHOTS||require('os').tmpdir());
(async()=>{const b=await chromium.launch();const errs=[];
// 1 engine, every corpus riff
{const p=await b.newPage();p.on('pageerror',e=>errs.push('PAGEERR '+e.message));await p.goto('file://'+__dirname+'/current.html');await p.waitForTimeout(1500);await p.addScriptTag({path:__dirname+'/riff/corpus.js'});
 const r=await p.evaluate(()=>{const D=GuitarLabMotif,mod=x=>((x%12)+12)%12,res={introFull:0,riffs:0,have:{},n:0,why:0,intro5:0,introN:0,pre5:0,preN:0,cho1:0,choN:0,choHi:0,choHiN:0,br5:0,brN:0,outN:0,outChord:0,outRing:0,allN:0,allMarks:0,verseKept:0,verseN:0,bad:[]};
  for(const c of GL_RIFF_CORPUS){const r=D.develop(c);if(!r)continue;res.riffs++;const m=r.m,K=r.K,T=m.tune,P=n=>T[n.s]+n.f,hit=n=>n.x&&(n.x.dead||n.x.perc||(n.x.harm&&n.x.harm!=='A'&&n.x.harm!=='P'));
   const riffTop=(()=>{const g={};(c.notes||[]).filter(n=>!hit(n)).forEach(n=>{const k=(n.t-m.t0).toFixed(3);g[k]=Math.max(g[k]||0,P(n))});return Object.values(g)})(),rMean=riffTop.reduce((a,b)=>a+b,0)/riffTop.length,isChordRiff=m.ev.some(e=>e.ps.length>=3);
   for(const id of ['song-intro','song-pre','song-chorus','song-bridge','song-outro','song-all'])for(const it of D.takesOf(c,id)){res.n++;res.have[id]=(res.have[id]||0)+1;if(/\w/.test(it.why)&&!/\b(I|II|IV|V|VI)\b|\b\dm\b/.test(it.why))res.why++;
    const ns=it.notes.filter(n=>!hit(n)),lastT=Math.max(...ns.map(n=>n.t)),last=ns.filter(n=>Math.abs(n.t-lastT)<.01),lo=Math.min(...last.map(P)),hi=Math.max(...last.map(P)),deg=x=>mod(x-K.key);
    /* where it ends: a line by its top note, a chord or power chord by its bass */const pw=last.length===2&&[7,12,19].includes(hi-lo),endDeg=last.length>=3||pw?deg(lo):deg(hi),five=mod(r.K.mode==='minor'?7:7);
    if(id==='song-intro'){res.introN++;if(endDeg===7)res.intro5++;else res.bad.push(c.tag+' intro ends '+endDeg);/* v95: an intro has something in it, even for a riff that is mostly rests */if(new Set(ns.map(n=>n.t.toFixed(3))).size>=3)res.introFull++;else res.bad.push(c.tag+' intro v'+it.v+' only '+new Set(ns.map(n=>n.t.toFixed(3))).size+' notes')}
    if(id==='song-pre'){res.preN++;if(endDeg===7)res.pre5++;else res.bad.push(c.tag+' pre ends '+endDeg)}
    if(id==='song-chorus'){res.choN++;if(endDeg===0)res.cho1++;else res.bad.push(c.tag+' chorus ends '+endDeg);
     if(!isChordRiff){res.choHiN++;const g={};ns.forEach(n=>{const k=n.t.toFixed(3);g[k]=Math.max(g[k]||0,P(n))});const tp=Object.values(g),mean=tp.reduce((a,b)=>a+b,0)/tp.length;if(mean>rMean+1)res.choHi++;else res.bad.push(c.tag+' chorus not higher '+mean.toFixed(1)+' vs '+rMean.toFixed(1))}}
    if(id==='song-bridge'){res.brN++;if(endDeg===7)res.br5++;else res.bad.push(c.tag+' bridge ends '+endDeg)}
    if(id==='song-outro'||id==='song-all'){if(id==='song-outro')res.outN++;const pcs=new Set(last.map(n=>deg(P(n))));
     if(last.length>=2&&deg(lo)===0&&(pcs.has(3)||pcs.has(4)||pcs.has(7))){if(id==='song-outro')res.outChord++}else res.bad.push(c.tag+' '+id+' last chord '+[...pcs].join(','));
     if(last.every(n=>n.x&&n.x.lr&&n.x.strum)){if(id==='song-outro')res.outRing++}else res.bad.push(c.tag+' '+id+' last chord not ringing')}
    if(id==='song-all'){res.allN++;const names=(it.marks||[]).map(x=>x.text);if(['Intro','Verse','Chorus','Outro'].every(x=>names.includes(x))&&it.marks.every((x,i,a)=>!i||x.t>a[i-1].t))res.allMarks++;else res.bad.push(c.tag+' song marks '+names.join(','));
     /* every verse is your riff, exactly as you play it */const have=new Set(it.notes.map(n=>n.s+'|'+n.f+'|'+n.t.toFixed(3)));(it.riffAt||[]).forEach(at=>{res.verseN++;if((c.notes||[]).every(n=>have.has(n.s+'|'+n.f+'|'+(+(n.t-m.t0+at)).toFixed(3))))res.verseKept++;else res.bad.push(c.tag+' verse at '+at+' changed')})}}}
  return res});
 const H=r.have;ok(r.riffs===14&&['song-intro','song-pre','song-chorus','song-bridge','song-outro','song-all'].every(id=>(H[id]||0)>=14),`corpus: song parts for all ${r.riffs} riffs (${Object.entries(H).map(([k,v])=>k.replace('song-','')+' '+v).join(', ')} takes)`);
 ok(r.why===r.n,`every take says why, in bare degrees (${r.why}/${r.n})`);
 ok(r.intro5===r.introN,`intros end on the 5, so the riff comes in like the answer (${r.intro5}/${r.introN})`);
 ok(r.introFull===r.introN,`every intro has at least 3 notes, even for a riff that is mostly rests (${r.introFull}/${r.introN})`);
 ok(r.pre5===r.preN,`pre-choruses end on the 5 (${r.pre5}/${r.preN})`);
 ok(r.cho1===r.choN&&r.choHi===r.choHiN,`choruses land on the 1 (${r.cho1}/${r.choN}) and sit higher than the riff (${r.choHi}/${r.choHiN} line riffs)`);
 ok(r.br5===r.brN,`bridges end on the 5, ready to go back (${r.br5}/${r.brN})`);
 ok(r.outChord===r.outN&&r.outRing===r.outN,`outros end on the 1 chord (${r.outChord}/${r.outN}), struck and left ringing (${r.outRing}/${r.outN})`);
 ok(r.allMarks===r.allN&&r.verseN>0&&r.verseKept===r.verseN,`the whole song marks its parts (${r.allMarks}/${r.allN}) and every verse is the riff exactly (${r.verseKept}/${r.verseN})`);
 /* v92: a line with a chord or two in it (the F spread riff) gets a lifted line for its chorus, its spread shape moved up, not the same held chord over and over */
 const hc=await p.evaluate(()=>{const c=GL_RIFF_CORPUS.find(x=>x.tag==='his'),r=GuitarLabMotif.develop(c),it=r.items.find(x=>x.id==='song-chorus'),T=r.m.tune,g={};it.notes.forEach(n=>{const k=n.t.toFixed(3);(g[k]=g[k]||[]).push(T[n.s]+n.f)});const ev=Object.values(g);return {n:ev.length,chords:ev.filter(x=>x.length>=3).length,singles:ev.filter(x=>x.length===1).length,shapes:new Set(ev.filter(x=>x.length>=3).map(x=>x.sort().join())).size,why:it.why}});
 ok(hc.n>=10&&hc.chords>=2&&hc.singles>=6,`a riff like the F spread one: its chorus lifts the whole line, spread shape included (${hc.n} moments: ${hc.chords} chords, ${hc.singles} single notes) · ${hc.why.slice(0,60)}`);
 ok(!r.bad.length,'nothing off: '+[...new Set(r.bad)].slice(0,14).join(' | '));await p.close()}
// 2 the panel
for(const [w,h,nm] of [[1440,1000,'d'],[390,844,'m']]){const ctx=await b.newContext({viewport:{width:w,height:h}});const p=await ctx.newPage();
 p.on('pageerror',e=>errs.push(nm+' PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/file:|net::/.test(m.text()))errs.push(nm+' console '+m.text().slice(0,160))});
 await p.goto('file://'+__dirname+'/current.html');await p.waitForTimeout(1500);await p.addScriptTag({path:__dirname+'/riff/corpus.js'});const H=(f,a)=>p.evaluate(f,a);
 await H(()=>{const V=window.GuitarLabVault,orig=V.playExt;window.__cr=[];V.playExt=(cr,o)=>{window.__cr.push(cr);return orig(cr,o)}});
 /* a riff like his F spread one, with a thumb slap in the percussion row */
 const id=await H(()=>{const c=JSON.parse(JSON.stringify(window.GL_RIFF_CORPUS.find(x=>x.tag==='minor')));c.perc=[{id:'pk1',t:1,k:'slap',v:.85}];return window.GuitarLabVault.importCreation(c)});
 const get=()=>H(id=>window.GuitarLabVault.get(id),id);const before=await get();
 await H(()=>document.querySelector('#lab nav button[data-tab=vault]').click());await p.waitForTimeout(300);await H(id=>window.GuitarLabVault.open(id),id);await p.waitForTimeout(300);await H(()=>document.getElementById('rvTurn').click());await p.waitForTimeout(400);
 const tabs=await H(()=>[...document.querySelectorAll('#rvTurnHost .rtTab')].map(b=>b.textContent));
 ok(tabs.includes('Song parts')&&tabs.indexOf('Song parts')===tabs.length-2,`${nm}: tabs ${tabs.join(' · ')}`);
 await H(()=>document.querySelector('#rvTurnHost .rtTab[data-tab=song]').click());await p.waitForTimeout(600);
 const cards=()=>H(()=>[...document.querySelectorAll('#rvTurnHost .rtDevs:not(.rtKeptRow) .rtDev')].map(c=>({name:c.querySelector('b').textContent,head:c.querySelector('.rtDevHead span').textContent,why:c.querySelector('.rtDevWhy').textContent,k:c.querySelector('[data-rt=hear]').dataset.k,add:c.querySelector('.rtAdd')?.textContent||'',save:[...c.querySelectorAll('button')].map(x=>x.textContent).find(t=>/^Save/.test(t))})));
 let cs=await cards();
 ok(cs.map(c=>c.name).join('|')==='An intro|A pre-chorus|A chorus|A bridge|An outro|The whole song',`${nm}: cards ${cs.map(c=>c.name).join(' · ')}`);
 const intro=cs[0],song=cs[5];
 ok(/goes before your riff/.test(intro.head)&&intro.add==='Put before my riff'&&cs.slice(1,5).every(c=>c.add==='Add after my riff'),`${nm}: the intro goes before your riff (“${intro.add}”), the rest after it`);
 ok(/your riff is the verse/.test(song.head)&&!song.add&&song.save==='Save as a new song sketch'&&/Intro · Verse · /.test(song.why),`${nm}: the whole song: “${song.head}”, only “${song.save}”: ${song.why.slice(0,90)}`);
 // ▶: just the intro, or the intro then your riff
 const play=async k=>{await H(k=>{window.__cr=[];document.querySelector(`#rvTurnHost .rtDevs:not(.rtKeptRow) [data-k="${k}"]`).click()},k);await p.waitForTimeout(400);const cr=await H(()=>window.__cr[0]&&{n:window.__cr[0].notes.length,t0:Math.min(...window.__cr[0].notes.map(n=>n.t)),t1:Math.max(...window.__cr[0].notes.map(n=>n.t)),marks:(window.__cr[0].marks||[]).map(x=>x.text)});await H(()=>window.GuitarLabVault.stopExt&&window.GuitarLabVault.stopExt());await H(()=>document.querySelectorAll('#rvTurnHost [data-rt=hear]').forEach(b=>{if(/Stop/.test(b.textContent))b.click()}));await p.waitForTimeout(150);return cr};
 await H(()=>{const b=document.querySelector('#rvTurnHost [data-rthear="new"]');if(b&&!b.classList.contains('on'))b.click()});await p.waitForTimeout(250);
 const lenI=await H(()=>{const D=window.GuitarLabMotif,c=window.GuitarLabVault.get(document.querySelector('#rvEd')?.dataset.id||'')||null;return null});
 const it0=await H(id=>{const D=window.GuitarLabMotif,c=window.GuitarLabVault.get(id),r=D.develop(c),it=r.items.find(x=>x.id==='song-intro');return {len:it.len,n:it.notes.length,riff:c.notes.length}},id);
 let cr=await play(intro.k);ok(cr&&cr.n===it0.n&&cr.t0<.01&&cr.t1<it0.len,`${nm}: ▶ Just the new part plays only the intro (${cr&&cr.n} notes)`);
 await H(()=>document.querySelector('#rvTurnHost [data-rthear="all"]').click());await p.waitForTimeout(250);cs=await cards();
 cr=await play(cs[0].k);ok(cr&&cr.n===it0.n+it0.riff&&cr.marks.includes('An intro'),`${nm}: ▶ With my riff plays the intro, then your riff (${cr&&cr.n} notes)`);
 cr=await play(cs[5].k);ok(cr&&cr.n>3*it0.riff&&['Intro','Verse','Chorus','Outro'].every(x=>cr.marks.includes(x)),`${nm}: ▶ the whole song plays whole, parts marked (${cr&&cr.n} notes, ${cr&&cr.marks.length} marks)`);
 // Put before my riff: your riff moves later by the intro's length, nothing lost; ↶ Undo puts it back
 await H(()=>[...document.querySelectorAll('#rvTurnHost .rtDevs:not(.rtKeptRow) .rtDev')].find(c=>c.querySelector('b').textContent==='An intro').querySelector('.rtAdd').click());await p.waitForTimeout(400);
 let c=await get();const L=it0.len,moved=before.notes.every(n=>c.notes.some(q=>q.s===n.s&&q.f===n.f&&Math.abs(q.t-(n.t+L))<1e-3)),secs=c.marks.filter(x=>x.lane==='section').map(x=>x.text+'@'+x.t);
 ok(moved&&c.notes.length===before.notes.length+it0.n&&c.notes.filter(n=>n.t<L-1e-3).length===it0.n,`${nm}: Put before my riff: your ${before.notes.length} notes move ${L} beats later, the intro's ${it0.n} notes go first`);
 ok(c.perc.length===1&&Math.abs(c.perc[0].t-(1+L))<1e-3&&secs.includes('An intro@0')&&secs.includes('Your riff@'+L),`${nm}: the thumb slap moves with your riff (beat ${c.perc[0].t}), parts marked: ${secs.join(', ')}`);
 await H(()=>document.getElementById('rvUndo').click());await p.waitForTimeout(300);c=await get();
 ok(JSON.stringify(c.notes.map(n=>[n.s,n.f,n.t]))===JSON.stringify(before.notes.map(n=>[n.s,n.f,n.t]))&&c.perc[0].t===1&&JSON.stringify(c.marks)===JSON.stringify(before.marks),`${nm}: ↶ Undo puts your riff back exactly`);
 // ↻ on the whole song: another form
 await H(()=>{const b=document.querySelector('#rvTurnHost .rtDevs:not(.rtKeptRow) [data-take="song-all"]');b&&b.click()});await p.waitForTimeout(700);await H(()=>document.querySelectorAll('#rvTurnHost [data-rt=hear]').forEach(b=>{if(/Stop/.test(b.textContent))b.click()}));
 cs=await cards();const s2=cs.find(c=>c.name==='The whole song');ok(s2&&/take 2 of 3/.test(s2.head)&&s2.why!==song.why&&/Intro · Verse · Chorus · Verse · Chorus · Outro/.test(s2.why),`${nm}: ↻ gives another form: ${s2&&s2.why.slice(0,60)}`);
 // ↻ on the chorus changes it inside the whole song too
 const ch1=cs.find(c=>c.name==='A chorus').why,sw1=s2.why,sig1=await H(id=>{const D=window.GuitarLabMotif,c=window.GuitarLabVault.get(id),tk=JSON.parse(localStorage.getItem('guitarlab-riff-takes-v1')||'{}')[id]||{};return D.develop(c,{takes:tk}).items.find(x=>x.id==='song-all').sig},id);
 await H(()=>{const b=document.querySelector('#rvTurnHost .rtDevs:not(.rtKeptRow) [data-take="song-chorus"]');b&&b.click()});await p.waitForTimeout(700);await H(()=>document.querySelectorAll('#rvTurnHost [data-rt=hear]').forEach(b=>{if(/Stop/.test(b.textContent))b.click()}));
 const sig2=await H(id=>{const D=window.GuitarLabMotif,c=window.GuitarLabVault.get(id),tk=JSON.parse(localStorage.getItem('guitarlab-riff-takes-v1')||'{}')[id]||{};return D.develop(c,{takes:tk}).items.find(x=>x.id==='song-all').sig},id);
 cs=await cards();ok(cs.find(c=>c.name==='A chorus').why!==ch1&&sig2!==sig1,`${nm}: ↻ on the chorus changes the chorus in the whole song too`);
 // Save as a new song sketch: a new creation with the parts marked; your riff unchanged
 const n0=await H(()=>window.GuitarLabVault.list().length);
 await H(()=>[...document.querySelectorAll('#rvTurnHost .rtDevs:not(.rtKeptRow) .rtDev')].find(c=>c.querySelector('b').textContent==='The whole song').querySelectorAll('button').forEach(b=>{if(b.textContent==='Save as a new song sketch')b.click()}));await p.waitForTimeout(600);
 const sv=await H(()=>{const l=window.GuitarLabVault.list(),x=l[l.length-1]||l[0];return {n:l.length,all:l.map(i=>window.GuitarLabVault.get(i.id))}});const nw=sv.all.find(x=>x.id!==id&&/whole song/i.test(x.name));
 ok(sv.n===n0+1&&nw&&['Intro','Verse','Chorus','Outro'].every(t=>nw.marks.some(x=>x.lane==='section'&&x.text===t))&&nw.bars>=12,`${nm}: Save as a new song sketch → “${nw&&nw.name}”, ${nw&&nw.bars} bars, ${nw&&nw.marks.filter(x=>x.lane==='section').length} parts marked`);
 ok(nw&&nw.perc.length>=2&&nw.perc.every(h=>h.k==='slap'),`${nm}: your thumb slap comes with every verse (${nw&&nw.perc.length} hits)`);
 c=await get();ok(JSON.stringify(c.notes)===JSON.stringify(before.notes)&&JSON.stringify(c.perc)===JSON.stringify(before.perc),`${nm}: your riff itself is unchanged`);
 // ♡ Keep the whole song
 await H(id=>window.GuitarLabVault.open(id),id);await p.waitForTimeout(300);await H(()=>document.getElementById('rvTurn').click());await p.waitForTimeout(400);await H(()=>document.querySelector('#rvTurnHost .rtTab[data-tab=song]').click());await p.waitForTimeout(500);
 await H(()=>[...document.querySelectorAll('#rvTurnHost .rtDevs:not(.rtKeptRow) .rtDev')].find(c=>c.querySelector('b').textContent==='The whole song').querySelector('.rtKeep').click());await p.waitForTimeout(400);
 const kc=await H(()=>{const k=document.querySelector('#rvTurnHost .rtKeptRow .rtDev');return k&&{name:k.querySelector('b').textContent,add:!!k.querySelector('.rtAdd'),save:[...k.querySelectorAll('button')].some(b=>b.textContent==='Save as a new song sketch')}});
 ok(kc&&/The whole song/.test(kc.name)&&!kc.add&&kc.save,`${nm}: ♡ Keep: the whole song sits in ♥ Kept, still only “Save as a new song sketch”`);
 ok(!await H(()=>document.documentElement.scrollWidth>innerWidth+1),`${nm}: no sideways scroll`);
 await H(()=>document.querySelector('#rvTurnHost .rtDevs:not(.rtKeptRow)').scrollIntoView({block:'start'}));await p.screenshot({path:OUT+'/sg1-'+nm+'.png'});
 await ctx.close()}
ok(!errs.length,'no errors'+(errs.length?' · '+errs.slice(0,4).join(' | '):''));
console.log(fails?'ERRORS: '+fails:'ERRORS: none');await b.close()})();
