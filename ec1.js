// ec1 — Economical shapes (20 Dec 2026, Maddie): in Chord shapes, a box for every chord type; tapping one shows its most
// economical movable shape with the root on each string, low E to high E. Checks every shape of every type is a real,
// playable shape of that chord with the root on the right string, and the section fits desktop and phone.
const {chromium}=require('playwright');let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h] of [[1440,1000],[390,844]]){const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>errs.push(e.message));
await p.goto('file://'+__dirname+'/current.html');await p.waitForTimeout(1800);
await p.evaluate(()=>document.querySelector('[data-tab="voicings"]').click());await p.waitForTimeout(500);
if(w===1440){
 const r=await p.evaluate(()=>{const C=window.GuitarLabCore,E=window.GuitarLabEconomical,sec=document.getElementById('econShapes');
  const inTab=!!(sec&&sec.closest('#voicings')),chips=[...sec.querySelectorAll('.econChip')].map(b=>b.dataset.q);
  const types=Object.keys(C.CHORDS).filter(q=>q!=='custom'&&C.CHORDS[q].length);const missing=types.filter(q=>!chips.includes(q));
  const T=C.TUNING,mod=x=>((x%12)+12)%12,bad=[];let n=0,drops=0;
  for(const q of types){const N=E.need(q);for(let s=0;s<6;s++){const {list}=E.shapes(q,s);if(!list.length){bad.push(q+'@'+s+' none');continue}
   for(const v of list){n++;const fs=E.place(v.rel,s,0),rootPc=mod(T[s]+fs[s]);const pcs=new Set(C.CHORDS[q].map(d=>mod(rootPc+C.DEG[d])));
    const played=fs.map((f,st)=>f===null?null:mod(T[st]+f));const set=new Set(played.filter(x=>x!==null));
    if(rootPc!==0)bad.push(q+'@'+s+' root not C');
    if([...set].some(x=>!pcs.has(x)))bad.push(q+'@'+s+' outside note');
    const need=N.all.filter(d=>d!==v.dropped).map(d=>mod(rootPc+C.DEG[d]));if(!need.every(x=>set.has(x)))bad.push(q+'@'+s+' missing a tone');if(v.dropped)drops++;
    const fr=fs.filter(f=>f!==null);if(Math.max(...fr)-Math.min(...fr)>5)bad.push(q+'@'+s+' span');if(Math.min(...fr)<1)bad.push(q+'@'+s+' open string');
    if(fs.slice(0,s).some((f,st)=>f!==null&&mod(T[st]+f)===rootPc))bad.push(q+'@'+s+' a lower 1');}}}
  // Frets for a real root: the 1 lands on that note
  const sel=document.getElementById('econRoot');sel.value='7';sel.dispatchEvent(new Event('change'));
  const cards=[...document.querySelectorAll('#econGrid .econCard')];
  const sv=E.shapes('maj7',0).list[0],g=E.place(sv.rel,0,7);
  return {inTab,missing,n,drops,bad:bad.slice(0,8),badN:bad.length,cards:cards.length,dias:document.querySelectorAll('#econGrid svg.econBox').length,roots:document.querySelectorAll('#econGrid .econRootDot').length,fr:document.querySelectorAll('#econGrid .econFr').length,gRoot:mod(T[0]+g[0]),title:document.querySelector('#econShapes .econHead h3').textContent}});
 ok(r.inTab,'Economical shapes sits in Chord shapes (My chord library)');
 ok(r.missing.length===0,'a box for every chord type'+(r.missing.length?': missing '+r.missing.join(','):''));
 ok(r.badN===0,'every shape ('+r.n+') is that chord, root on its string, fretted, span 5 or less'+(r.badN?': '+r.bad.join(' | '):''));
 ok(r.drops<=24,'only the biggest chords leave out a colour note ('+r.drops+' shapes)');
 ok(r.cards===6&&r.dias===6&&r.roots>=6,'six shapes, root on low E to high E, each with its 1 marked');
 ok(r.fr===6&&r.gRoot===7&&/^G/.test(r.title),'Frets for G puts the 1 on G and shows the frets ('+r.title+')');
 // tapping a box changes all six; Another shape cycles
 const r2=await p.evaluate(()=>{const before=document.getElementById('econGrid').textContent;document.querySelector('#econShapes .econChip[data-q="m7b5"]').click();
  const after=document.getElementById('econGrid').textContent,head=document.querySelector('#econShapes .econHead h3').textContent;
  const alt=document.querySelector('#econGrid .econAlt'),t0=alt&&alt.textContent;alt&&alt.click();const t1=document.querySelector('#econGrid .econAlt')&&document.querySelector('#econGrid .econAlt').textContent;
  return {changed:before!==after,head,t0,t1,pressed:document.querySelector('#econShapes .econChip[data-q="m7b5"]').getAttribute('aria-pressed')}});
 ok(r2.changed&&/m7♭5/.test(r2.head)&&r2.pressed==='true','tapping a chord type shows its shapes ('+r2.head+')');
 ok(r2.t0!==r2.t1,'Another shape shows the next one ('+r2.t0+' → '+r2.t1+')');
}
const sw=await p.evaluate(()=>document.documentElement.scrollWidth);ok(sw<=w,w+' px: no sideways scroll ('+sw+')');
const gw=await p.evaluate(()=>{const g=document.getElementById('econGrid').getBoundingClientRect();return Math.round(g.right)});ok(gw<=w,w+' px: the shapes fit the screen');
await p.close()}
ok(errs.length===0,'no page errors'+(errs.length?': '+errs.slice(0,3).join(' | '):''));
console.log(fails?'FAILURES: '+fails:'ALL PASS');await b.close();process.exit(fails?1:0)})().catch(e=>{console.log('FAIL crashed: '+e.message);process.exit(1)});
