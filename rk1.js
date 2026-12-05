// rk1 — recheck every Riff Vault ✦ Turn into… development option against the riff corpus (riff/corpus.js).
// Prints one line per riff × option with the problems found, then totals. `node rk1.js` (add --all to list clean items too).
const {chromium}=require('playwright');const ALL=process.argv.includes('--all');const JSONOUT=process.argv.includes('--json');
(async()=>{const b=await chromium.launch();const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+__dirname+'/current.html');await p.waitForTimeout(1500);await p.addScriptTag({path:__dirname+'/riff/corpus.js'});
const R=await p.evaluate(()=>{const D=window.GuitarLabMotif,RT=window.GuitarLabRiff,mod=x=>((x%12)+12)%12;const SC={major:[0,2,4,5,7,9,11],minor:[0,2,3,5,7,8,10]};
 const DEG=['1','♭2','2','♭3','3','4','♯4','5','♭6','6','♭7','7'];
 const out=[];
 for(const c of window.GL_RIFF_CORPUS){const isHitN=n=>!!(n.x&&(n.x.dead||n.x.perc||(n.x.harm&&n.x.harm!=='A'&&n.x.harm!=='P')));const tune=c.tuning,P=n=>tune[n.s]+n.f;const d=D.develop(c,{});if(!d){out.push({riff:c.name,err:'develop returned null'});continue}
  const {m,K}=d;const inKey=pc=>SC[K.mode].includes(mod(pc-K.key));const riffPcs=new Set(c.notes.map(n=>mod(P(n))));
  const riffTech=c.notes.filter(n=>!isHitN(n)&&n.x&&Object.keys(n.x).length).length,riffMaxStack=Math.max(...Object.values(c.notes.filter(n=>!isHitN(n)).reduce((a,n)=>{a[n.t]=(a[n.t]||0)+1;return a},{})));
  const strongAt=(t)=>{const bq=m.bq,pos=((t%bq)+bq)%bq;return pos<1e-6||pos>bq-1e-6||(m.ts[0]%2===0&&Math.abs(pos-bq/2)<1e-6)};
  const ons=[...new Set(c.notes.filter(n=>!isHitN(n)).map(n=>n.t-m.t0))].sort((a,b)=>a-b),riffStrong2=ons.some(t=>t>=m.L/2-1e-6&&strongAt(t));
  const rTop=ons.map(t=>Math.max(...c.notes.filter(n=>!isHitN(n)&&Math.abs(n.t-m.t0-t)<1e-6).map(P)));let riffLeap=0;for(let i=1;i<rTop.length;i++)riffLeap=Math.max(riffLeap,Math.abs(rTop[i]-rTop[i-1]));riffLeap=Math.max(riffLeap,Math.abs(rTop.at(-1)-rTop[0]));/* the riff repeats, so its jump back to the start counts */
  const row={riff:c.name,key:DEG[0]+'='+['C','D♭','D','E♭','E','F','F♯','G','A♭','A','B♭','B'][K.key]+' '+K.mode,L:m.L,bars:m.bars,n:d.items.length,items:[]};
  const ids=d.items.map(x=>x.id);
  const chk=(it)=>{const nsAll=it.notes,ns=nsAll.filter(n=>!isHitN(n)),iss=[];/* hits (dead notes, natural harmonics) stay as the riff had them: pitch checks skip them */
   if(!ns.length){iss.push('empty');return {id:it.id,iss}}
   // frets and hand
   if(ns.some(n=>n.f<0||n.f>19))iss.push('fret out of range');
   const byT={};ns.forEach(n=>{(byT[n.t]=byT[n.t]||[]).push(n)});const evs=Object.entries(byT).map(([t,g])=>({t:+t,g})).sort((a,b)=>a.t-b.t);
   let wide=0,clash=0;evs.forEach(e=>{const fr=e.g.map(n=>n.f).filter(f=>f>0);if(fr.length&&Math.max(...fr)-Math.min(...fr)>4)wide++;if(new Set(e.g.map(n=>n.s)).size<e.g.length)clash++});
   if(wide)iss.push(`${wide} shape(s) wider than 4 frets`);if(clash)iss.push('two notes on one string');
   // jumps of hand position between consecutive events
   /* song parts (v91): each part, and each phrase inside a part, may start somewhere new (the whole song marks its parts) */const cutsAll=(it.marks||[]).map(x=>x.t).concat(it.cuts||[]),partAt=(t,t0)=>cutsAll.some(x=>x>(t0==null?t-1e-6:t0+1e-6)&&x<=t+1e-6)||(it.group==='song'&&it.phrase&&(Math.abs(t/it.phrase-Math.round(t/it.phrase))<1e-6||(t0!=null&&Math.floor((t+1e-6)/it.phrase)>Math.floor((t0+1e-6)/it.phrase))));/* a part or phrase starts between the last event and this one */
   let jumps=0,prev=null,pt=null;evs.forEach(e=>{const fr=e.g.map(n=>n.f).filter(f=>f>0);if(!fr.length)return;const c0=fr.reduce((a,b)=>a+b,0)/fr.length;if(prev!=null&&Math.abs(c0-prev)>7&&!partAt(e.t,pt))jumps++;prev=c0;pt=e.t});if(jumps)iss.push(`${jumps} big hand jump(s)`);
   // top line leaps
   const topl=evs.map(e=>Math.max(...e.g.map(P)));let big=0;const lim=Math.max(9,riffLeap+2);for(let i=1;i<topl.length;i++){const seg=(it.includes&&Math.abs(evs[i].t/m.L-Math.round(evs[i].t/m.L))<1e-6)||partAt(evs[i].t,evs[i-1].t);/* a new phrase of a section may start anywhere */const ending=evs[i].g.length>=3&&evs[i].g.every(n=>n.x&&n.x.lr&&n.x.strum);/* an outro's last chord is struck as a chord, not a melodic leap */if(!seg&&!ending&&Math.abs(topl[i]-topl[i-1])>lim)big++}if(big&&!it.part)iss.push(`${big} leap(s) bigger than any in the riff`);/* Add a part (v88): the top line mixes two voices (a drone or bass starting alone), and your riff is unchanged */
   // key: notes outside the riff's own notes and the key
   const powUpper=n=>{const g=byT[n.t].map(P),lb=Math.min(...g);return g.length>=2&&g.every(p=>[0,7,12,19,24].includes(p-lb))&&P(n)>lb};/* a power chord's 5th is always a perfect 5th */
   /* Key & mode ideas (v84) are checked against their own key or mode; a moved riff against its moved notes */const KK=it.K&&Array.isArray(it.K.steps)?it.K:null,inK=pc=>KK?KK.steps.includes(mod(pc-KK.key)):inKey(pc),rp=KK&&/^mood-[45]$/.test(it.id)?new Set([...riffPcs].map(pc=>mod(pc+KK.key-K.key))):riffPcs;
   /* a short note that slides a half step into the very next note is an approach note (the fill's chromatic step, a minor key's leading tone), not a wrong note (v94) */
   const approach=n=>{if(n.d>1.01)return false;const nx=ns.filter(q=>q.t>n.t+1e-3);if(!nx.length)return false;const t1=Math.min(...nx.map(q=>q.t));return nx.some(q=>Math.abs(q.t-t1)<1e-3&&Math.abs(P(q)-P(n))===1)};
   const out1=ns.filter(n=>!inK(P(n))&&!rp.has(mod(P(n)))&&!powUpper(n)&&!approach(n)).length;if(out1)iss.push(`${out1} note(s) outside key and riff`);
   // stacks kept: every event of the source with k notes should come out with k notes
   if(riffMaxStack>1&&it.group!=='vary'&&!['ans-short','ans-tail','ans-echo'].includes(it.id)){const maxOut=Math.max(...evs.map(e=>e.g.length));if(maxOut<Math.min(riffMaxStack,Math.max(3,riffMaxStack-1)))iss.push(`shapes thinned (${riffMaxStack}→${maxOut} notes)`)}
   // length and timing
   const end=Math.max(...ns.map(n=>n.t+n.d));if(end>it.len+1e-3)iss.push(`rings past its length (${end.toFixed(2)} > ${it.len})`);
   if(Math.abs(it.len%m.bq)>1e-6)iss.push('length not whole bars');
   // last note claims
   const lastT=Math.max(...ns.map(n=>n.t)),lg=ns.filter(n=>n.t===lastT).map(P),lb=Math.min(...lg),isPow=lg.length>=2&&lg.every(p=>[0,7,12,19,24].includes(p-lb)),lastTop=isPow||lg.length>=3?lb:Math.max(...lg),/* a chord counts by its bass */lastDeg=DEG[mod(lastTop-K.key)];
   const wantHome=['ans-home','ans-mirror','ans-short','sec-period','sec-sentence','sec-build','sec-aaba'].includes(it.id);
   if(wantHome&&lastDeg!=='1')iss.push(`says home but ends on ${lastDeg}`);if(it.id==='sec-b'&&lastDeg!=='5')iss.push(`B part should end on 5, ends on ${lastDeg}`);
   // the final home note on a strong beat
   if(wantHome){const pos=((lastT%m.bq)+m.bq)%m.bq;if(!strongAt(lastT)&&riffStrong2)iss.push(`home lands off the beat (beat ${(pos+1).toFixed(2)})`)}
   // techniques: joins (leg/sl) need the next note on the same string, a higher/lower fret
   let broken=0;ns.forEach(n=>{if(n.x&&(n.x.leg||n.x.sl)){const nx=ns.filter(q=>q.s===n.s&&q.t>n.t+1e-6).sort((a,b)=>a.t-b.t)[0];if(!nx||nx.f===n.f||nx.t-(n.t+n.d)>0.05)broken++}});if(broken)iss.push(`${broken} broken hammer/slide join(s)`);
   if(c.tag==='chords'&&it.id!=='var-octup'&&!(it.group==='mood'&&!/^mood-[45]$/.test(it.id))){/* a new mode can need a chord with no open shape (C minor's A♭): moved riffs still stay open (v84) */const hi=evs.filter(e=>e.g.length>=3&&Math.max(...e.g.map(n=>n.f))>5).length;if(hi)iss.push(`${hi} chord(s) out of open position`)}/* an open-position chord riff stays in open position (v76) */
   {const isHit=n=>n.x&&(n.x.dead||n.x.perc||(n.x.harm&&n.x.harm!=='A'&&n.x.harm!=='P'));const rh=c.notes.filter(isHit).length,ih=nsAll.filter(isHit).length;const PART=['ans-short','ans-tail','ans-echo','song-intro','song-chorus','song-outro'];/* the intro uses its first half, the chorus its main beats, the fading outro its tail *//* these use only a piece of the riff */
    if(rh&&!ih&&!['var-bones','var-octup','var-octdown',...PART].includes(it.id)&&it.name!=='Straight eighths')iss.push('dead notes / hits lost');
    const byTS={};nsAll.forEach(n=>{const k=n.s+'|'+n.t.toFixed(3);byTS[k]=(byTS[k]||0)+1});if(Object.values(byTS).some(x=>x>1))iss.push('a hit on top of a note');}/* v77 */
   const tech=ns.filter(n=>n.x&&Object.keys(n.x).length).length;if(riffTech&&!tech&&!['var-bones','var-octup','ans-short','ans-tail','ans-echo','song-chorus'].includes(it.id))iss.push('all techniques lost');/* the bones drops ornaments on purpose */
   // same as another item of the same group?
   return {id:it.id,name:it.name,notes:ns.length,len:it.len,last:lastDeg,tech,iss,why:it.why}};
  for(const it of d.items)row.items.push(chk(it));
  // every take of every option (↻ Another): the same checks
  row.takes=[];for(const id of [...new Set(d.items.map(x=>x.id))]){const L=D.takesOf(c,id);row.takes.push({id,n:L.length,bad:L.map(t=>({v:t.v,name:t.name,iss:chk(t).iss})).filter(x=>x.iss.length)})}
  row.missing=['ans-home','ans-down','ans-up','ans-mirror','ans-short','var-end','var-push','var-orn','var-bones','var-step','var-slow','sec-period','sec-sentence','sec-build','sec-aaba','sec-b'].filter(x=>!ids.includes(x));
  out.push(row)}
 return out});
let total=0,bad=0;const byId={};
for(const r of R){if(r.err){console.log('!!',r.riff,r.err);continue}
 console.log(`\n# ${r.riff} — ${r.key}, ${r.bars} bar(s), ${r.n} options${r.missing.length?' · missing: '+r.missing.join(' '):''}`);
 for(const it of r.items){total++;byId[it.id]=byId[it.id]||{n:0,bad:0};byId[it.id].n++;if(it.iss.length){bad++;byId[it.id].bad++}
  if(it.iss.length||ALL)console.log(`  ${it.iss.length?'✗':'✓'} ${it.id.padEnd(13)} ${String(it.notes).padStart(3)} notes, ends ${it.last}${it.iss.length?' — '+it.iss.join('; '):''}`)}}
console.log(`\nTOTAL ${total} options, ${bad} with problems`);
let tk=0,tkBad=0,tkHard=[];R.forEach(r=>(r.takes||[]).forEach(t=>{tk+=t.n;tkBad+=t.bad.length;t.bad.forEach(b=>{b.iss.forEach(x=>{if(/empty|out of range|one string|broken|says home|should end|outside key|past its length|not whole bars|all techniques lost|hits lost|hit on top/.test(x))tkHard.push(`${r.riff} ${t.id} take ${b.v} (${b.name}): ${x}`)})})}));
console.log(`TAKES ${tk} takes across all options, ${tkBad} with problems, ${tkHard.length} hard`);
if(process.argv.includes('--takes'))R.forEach(r=>(r.takes||[]).forEach(t=>t.bad.forEach(b=>console.log(`  take ${r.riff.split(' (')[0]} ${t.id} v${b.v} ${b.name}: ${b.iss.join('; ')}`))));tkHard.forEach(x=>console.log('FAIL take: '+x));
const single=R.flatMap(r=>(r.takes||[]).filter(t=>t.n<2&&!/var-slow|var-oct/.test(t.id)).map(t=>r.riff.split(' (')[0]+' '+t.id));console.log('only one take: '+(single.join(', ')||'none'));
if(tkBad>Math.max(8,tk*.06))console.log(`FAIL ${tkBad} takes with problems (max ${Math.max(8,Math.round(tk*.06))})`);console.log(Object.entries(byId).map(([k,v])=>`${k} ${v.bad}/${v.n}`).join(' · '));
if(JSONOUT)require('fs').writeFileSync(__dirname+'/rk1.json',JSON.stringify(R,null,1));
// regression gate: hard errors fail; soft ones (leaps, thinned shapes) may be at most 3 in the whole corpus
const hard=[];R.forEach(r=>(r.items||[]).forEach(it=>it.iss.forEach(x=>{if(/empty|out of range|one string|broken|says home|should end|outside key|past its length|not whole bars|all techniques lost|hits lost|hit on top/.test(x))hard.push(r.riff+' '+it.id+': '+x)})));
hard.forEach(x=>console.log('FAIL '+x));if(bad>3)console.log(`FAIL ${bad} options with problems (max 3)`);
const keysWant={'F spread triad + hammer-on':'F major','Bass motif (A minor)':'A minor','Open-string E':'E major','Syncopated 16ths (D)':'D major','Pickup and rests (G)':'G major','Chord strums (C)':'C major','Minor line (E minor)':'E minor','Waltz (G, 3/4)':'G major','Lilt (D, 6/8)':'D major','Bends and slides (A minor)':'A minor','One-bar chug (E)':'E minor','Four-bar melody (C)':'C major','Funk with dead notes (E minor)':'E minor','Harmonics and a line (E)':'E major'};
R.forEach(r=>{const k=(r.key||'').replace(/^1=/,'');if(keysWant[r.riff]&&k!==keysWant[r.riff])console.log(`FAIL key of ${r.riff}: ${k}, want ${keysWant[r.riff]}`)});
// the panel: a chord riff shows the chords it plays, the renamed answers read right, at 1440 and 390
for(const [w,h] of [[1440,1000],[390,844]]){const q=await b.newPage({viewport:{width:w,height:h}});q.on('pageerror',e=>errs.push(e.message));await q.goto('file://'+__dirname+'/current.html');await q.waitForTimeout(1500);await q.addScriptTag({path:__dirname+'/riff/corpus.js'});
 const r=await q.evaluate(async()=>{const c=window.GL_RIFF_CORPUS.find(x=>x.tag==='chords');const id=window.GuitarLabVault.importCreation(c);document.querySelector('#lab nav button[data-tab=vault]').click();await new Promise(r=>setTimeout(r,400));window.GuitarLabVault.open(id);await new Promise(r=>setTimeout(r,400));
  document.getElementById('rvTurn').click();await new Promise(r=>setTimeout(r,300));const tab=t=>{const b=document.querySelector('#rvTurnHost .rtTab[data-tab='+t+']');b&&b.click()};tab('pick');await new Promise(r=>setTimeout(r,500));
  const fits=[...document.querySelectorAll('#rvTurnHost .rtFit b')].map(b=>b.textContent);const chords=document.querySelector('#rvTurnHost .rtFit .rtCh')?.textContent||'';tab('answer');await new Promise(r=>setTimeout(r,300));
  const ans=[...document.querySelectorAll('#rvTurnHost .rtDev b')].map(b=>b.textContent);return {fits,chords,ans,sx:document.documentElement.scrollWidth>innerWidth+1}});
 console.log((r.fits[0]==='The chords you play'&&/C.*Am.*F.*G/.test(r.chords)?'PASS':'FAIL')+` ${w}: chord riff → first chord choice “${r.fits[0]}”: ${r.chords.trim()}`);
 console.log((r.ans.length>=3&&!r.ans.includes('Upside down, home on 1')?'PASS':'FAIL')+` ${w}: answers for a chord riff: ${r.ans.join(' · ')}`);
 console.log((!r.sx?'PASS':'FAIL')+` ${w}: no sideways scroll`);await q.close()}
console.log('ERRORS:',errs.length?errs.join(' | '):'none');await b.close()})();
