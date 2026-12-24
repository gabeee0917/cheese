// nr1 — Fretboard Explorer: explore with no root (25 Dec 2026, Maddie). Root → "None · just the notes" shows note names only: no root ring,
// no degrees, the tag says No root; it is kept after a reload and in a saved discovery; choosing a root, a scale or a harmony brings one back.
const {chromium}=require('playwright');let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h,nm] of [[1440,1000,'d'],[390,844,'m']]){const ctx=await b.newContext({viewport:{width:w,height:h}});const p=await ctx.newPage();p.on('pageerror',e=>errs.push(nm+' '+e.message));
 await p.goto('file://'+__dirname+'/current.html');await p.waitForTimeout(1500);const H=(f,a)=>p.evaluate(f,a);
 const open=async()=>{await H(()=>window.GuitarLabStudio.navigate('fretExplorer'));await p.waitForTimeout(600)};await open();
 const set=(id,v)=>H(([id,v])=>{const s=document.getElementById(id);s.value=v;s.dispatchEvent(new Event('change',{bubbles:true}))},[id,v]);
 await H(()=>document.querySelector('[data-fx-action="clear"]').click());await p.waitForTimeout(150);
 for(const pt of ['4:3','3:2','2:0']){await H(pt=>document.querySelector(`[data-fx-point="${pt}"]`).click(),pt);await p.waitForTimeout(80)}
 const opts=await H(()=>[...document.getElementById('fx-root').options].map(o=>o.value+'='+o.textContent));
 ok(opts[0]==='auto=Auto · lowest pitch'&&opts[1]==='none=None · just the notes'&&opts.length===14,`${nm}: Root offers Auto, None · just the notes, and the 12 notes (${opts.length})`);
 const look=()=>H(()=>({tag:document.querySelector('.s-tag').textContent,ring:document.querySelectorAll('.fx-cell.fx-root').length,small:document.querySelectorAll('.fx-cell small').length,
  deg:[...document.querySelectorAll('.fx-notes button span')].map(s=>s.textContent).join('|'),names:document.querySelector('[data-fx-point="2:5"] span').textContent,root:document.getElementById('fx-root').value,
  aria:document.querySelector('[data-fx-point="2:5"]').getAttribute('aria-label')}));
 const before=await look();ok(before.ring>0&&before.small>0&&/reference/.test(before.tag),`${nm}: with Auto there is a root and degrees (${before.tag}, ${before.ring} root cells)`);
 await set('fx-root','none');await p.waitForTimeout(150);let a=await look();
 ok(a.tag==='No root'&&a.ring===0&&a.small===0&&a.deg.replace(/\|/g,'')===''&&a.names==='G'&&!/relative to/.test(a.aria),`${nm}: None shows just the notes: no root, no degrees, tag “${a.tag}”, fret 5 on the D string reads ${a.names}`);
 await set('fx-labels','degrees');await p.waitForTimeout(150);a=await look();ok(a.names==='G'&&a.small===0,`${nm}: even with Labels: Degrees it shows note names (nothing to count from)`);await set('fx-labels','both');
 if(nm==='d'){
  await p.reload();await p.waitForTimeout(1500);await open();a=await look();ok(a.root==='none'&&a.tag==='No root',`kept after reloading (${a.root})`);
  await H(()=>{document.getElementById('fx-save-name').value='no root test';document.querySelector('[data-fx-action="save"]').click()});await p.waitForTimeout(150);
  const sv=await H(()=>JSON.parse(localStorage.getItem('guitarlab-fret-explorer-v1')).saved[0]);ok(sv.name==='no root test'&&sv.noRoot===true&&sv.root===null,'a saved discovery remembers no root ('+JSON.stringify({root:sv.root,noRoot:sv.noRoot})+')');
  await H(()=>document.querySelector('[data-fx-action="undo"]').click());await p.waitForTimeout(150);
  await set('fx-root','7');await p.waitForTimeout(150);a=await look();ok(a.root==='7'&&a.tag==='G reference'&&a.ring>0,`picking G brings a root back (${a.tag})`);
  await set('fx-root','none');await p.waitForTimeout(150);await H(()=>document.querySelector('[data-fx-root]').click());await p.waitForTimeout(150);a=await look();
  ok(a.root!=='none'&&a.tag!=='No root','tapping a harmony or a root view brings a root back ('+a.tag+')');
  await set('fx-root','none');await p.waitForTimeout(150);await set('fx-overlay','major');await p.waitForTimeout(150);a=await look();ok(a.root!=='none','choosing a scale overlay brings a root back');
  await set('fx-overlay','none');await set('fx-root','none');await p.waitForTimeout(150);
  await H(()=>document.querySelector('[data-fx-action="undo"]').click());await p.waitForTimeout(150);a=await look();ok(a.root!=='none','Undo steps back out of None');
  // an older saved state (no noRoot field) still reads as before
  await H(()=>{const k='guitarlab-fret-explorer-v1',x=JSON.parse(localStorage.getItem(k));delete x.noRoot;x.root=2;localStorage.setItem(k,JSON.stringify(x))});await p.reload();await p.waitForTimeout(1500);await open();
  a=await look();ok(a.root==='2'&&a.tag==='D reference','an older saved state (root D, no noRoot) still reads as before');
 }
 const sw=await H(()=>document.documentElement.scrollWidth-innerWidth);ok(sw<=0,`${nm}: no sideways scroll (${sw})`);
 await ctx.close()}
ok(!errs.length,'no page errors'+(errs.length?': '+errs.slice(0,3).join(' | '):''));
await b.close();console.log(fails?'ERRORS: '+fails:'ERRORS: none');process.exit(fails?1:0)})();
