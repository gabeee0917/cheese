// lk1 — 18 Dec 2026 (Maddie): the Lick library inside Guitar Lab, and its licks as options for a generated progression
// ("taking the licks in context and applying it as an option for the progressions"). Checks every fit the engine finds
// over common progressions: the lick's chord changes land on your bar lines, its chords are your chords, no held note rubs,
// frets stay 0–17. Then Use it, ▶ Hear progression (the lick's notes are played), saved with the progression, desktop and phone.
const {chromium}=require('playwright');let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};const OUT=(process.env.GL_SHOTS||require('os').tmpdir());
(async()=>{const srv=require('http').createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html; charset=utf-8'});require('fs').createReadStream(__dirname+'/current.html').pipe(r)});await new Promise(r=>srv.listen(0,'127.0.0.1',r));const SITE='http://127.0.0.1:'+srv.address().port+'/';
const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const errs=[];
const PROG={settings:{family:'axis',length:'4',color:'sevenths',mode:'major',cadence:'free',notation:'numbers',key:'7',bpm:'90',inversions:false,names:false,loop:false},current:{version:1,atoms:[{r:0,q:'maj'},{r:7,q:'maj'},{r:9,q:'min'},{r:5,q:'maj'}],mode:'major',color:'sevenths',family:'axis',cadence:'free',inversions:false,seed:1},saved:[]};
for(const [nm,w,h] of [['d',1440,1000],['m',390,844]]){
 const ctx=await b.newContext({viewport:{width:w,height:h}});
 await ctx.addInitScript(p=>{if(!sessionStorage.getItem('lk1')){sessionStorage.setItem('lk1','1');localStorage.setItem('guitarlab-home-progressions-v1',p)}},JSON.stringify(PROG));
 const p=await ctx.newPage();p.on('pageerror',e=>errs.push(nm+' PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/file:|net::|favicon/.test(m.text()))errs.push(nm+' console '+m.text().slice(0,160))});
 await p.goto(SITE);await p.waitForTimeout(1500);
 if(nm==='d'){
  // the engine, over common progressions in several keys and modes
  const E=await p.evaluate(()=>{const L=GuitarLabLicks.load(),P=GuitarLabProgressions,mod=n=>((n%12)+12)%12,OPEN=[64,59,55,50,45,40];
   const progs=[['1 5 6 4',[[0,'maj'],[7,'maj'],[9,'min'],[5,'maj']],'major'],['2 5 1',[[2,'m7'],[7,'7'],[0,'maj7'],[0,'maj7']],'major'],['1 4 1 5',[[0,'maj'],[5,'maj'],[0,'maj'],[7,'maj']],'major'],
    ['minor 1 6 7',[[0,'min'],[8,'maj'],[10,'maj'],[0,'min']],'minor'],['blues',[[0,'7'],[5,'7'],[0,'7'],[7,'7']],'mixolydian'],['neo',[[0,'maj7'],[5,'maj7']],'major'],['dorian',[[0,'m7'],[5,'7']],'dorian'],['doo-wop',[[0,'maj'],[9,'min'],[5,'maj'],[7,'maj']],'major']];
   const res={licks:L.length,fits:0,progsWith:0,changes:0,covered:0,land:0,chords:0,rub:0,frets:0,tabs:0,bad:[]};
   for(const [name,ch,mode] of progs)for(const key of [0,4,7,10]){const atoms=ch.map(([r,q])=>({r,q})),n=atoms.length,f=GuitarLabLicks.fits(atoms,key,mode);res.fits+=f.length;if(f.length)res.progsWith++;
    for(let i=0;i<n;i++){res.changes++;if(f.some(x=>x.i===i&&x.m===2))res.covered++}
    for(const x of f){const at=x.cut.segs.map(c=>c.at*x.z);
     // every chord change of the lick lands on a bar line of the progression
     if(at.slice(1).every((a,k)=>Math.abs(x.i*16+x.lead+a-(x.i+k+1)*16)<1e-6))res.land++;else res.bad.push(name+' '+x.Lk.name+' lands off the bar');
     // its chords are your chords (same root, same 3rd)
     if(x.cut.segs.every((c,k)=>{const a=atoms[(x.i+k)%n],iv=P.qualities[a.q][1].map(mod),lq={'':[0,4,7],m:[0,3,7],'7':[0,4,7,10],maj7:[0,4,7,11],m7:[0,3,7,10],'6':[0,4,7,9],m6:[0,3,7,9],aug:[0,4,8],mM7:[0,3,7,11],dim:[0,3,6]}[c.q];return mod(x.Lk.kpc+c.semi+x.T)===mod(key+a.r)&&(iv.includes(4)===lq.includes(4))&&(iv.includes(3)===lq.includes(3))}))res.chords++;else res.bad.push(name+' '+x.Lk.name+' chords differ');
     // no note of a quarter or longer a half step from the root, 3rd or 7th of the chord under it
     let rub=false;for(const e of x.cut.ev){if(e.dur*x.z<4)continue;let k=0;while(k+1<at.length&&at[k+1]<=e.at*x.z+1e-6)k++;const a=atoms[(x.i+k)%n],r=mod(key+a.r),iv=P.qualities[a.q][1].map(mod),g=[0,iv.includes(4)?4:iv.includes(3)?3:null,iv.includes(11)?11:iv.includes(10)?10:null].filter(v=>v!=null);
      for(const nt of e.notes){const rel=mod(OPEN[nt.s-1]+nt.f+nt.b+x.T-r);if(!iv.includes(rel)&&g.some(t=>mod(rel-t)===1||mod(t-rel)===1)){rub=true;res.bad.push(name+' '+x.Lk.name+' holds a rub')}}}
     if(!rub)res.rub++;
     const fs=x.cut.ev.flatMap(e=>e.notes.map(nt=>nt.f+x.c));if(Math.min(...fs)>=0&&Math.max(...fs)<=17)res.frets++;else res.bad.push(x.Lk.name+' frets '+Math.min(...fs)+'-'+Math.max(...fs));
     if(res.tabs<40){const t=GuitarLabLicks.tabOf(x,{atoms,key,mode});if((t.match(/<pre/g)||[]).length===x.m&&/e\|/.test(t))res.tabs++;else res.bad.push(x.Lk.name+' tab')}}}
   return res});
  ok(E.licks>=220,`the generator reads every lick in the Lick library (${E.licks})`);
  ok(E.progsWith===32&&E.covered>=E.changes*0.75,`8 common progressions in 4 keys: ${E.fits} fits, ${E.progsWith}/32 progressions have some, ${E.covered}/${E.changes} chord changes have a lick of their own`);
  ok(E.land===E.fits,`every lick's chord change lands on your bar line (${E.land}/${E.fits})`);
  ok(E.chords===E.fits,`every lick's chords are your chords, same root and same 3rd (${E.chords}/${E.fits})`);
  ok(E.rub===E.fits,`no held note rubs against your chord's root, 3rd or 7th (${E.rub}/${E.fits})`);
  ok(E.frets===E.fits,`every lick sits between fret 0 and 17 (${E.frets}/${E.fits})`);
  ok(E.tabs===40,`tab in your key, one bar per chord (${E.tabs}/40)`+(E.bad.length?': '+[...new Set(E.bad)].slice(0,5).join(' | '):''));
 }
 // the panel in the Progression generator
 await p.evaluate(()=>window.GuitarLabStudio.navigate('progGen'));await p.waitForTimeout(400);
 const pan=await p.evaluate(()=>{const d=document.getElementById('hpLicks');d.open=true;return {count:document.getElementById('hpLickCount').textContent,after:d.previousElementSibling&&d.previousElementSibling.id}});
 await p.waitForTimeout(200);
 const ui=await p.evaluate(()=>({groups:[...document.querySelectorAll('#hpLicks .lkGroup h4')].map(h=>h.textContent),cards:document.querySelectorAll('#hpLicks .lkCard').length}));
 ok(/\d+ licks/.test(pan.count)&&ui.groups.length>=3&&ui.cards>=6,`${nm}: Licks over the changes: ${pan.count}, one group per change (${ui.groups.join(' / ')})`);
 // the tab, then Use it
 await p.evaluate(()=>document.querySelector('#hpLicks .lkGroup [data-lktab]').click());await p.waitForTimeout(150);
 const tab=await p.evaluate(()=>{const t=document.querySelector('#hpLicks .lkTabs');return t&&{bars:t.querySelectorAll('pre').length,head:t.querySelector('.lkBarHead').textContent}});
 ok(tab&&tab.bars>=2&&/· G$/.test(tab.head),`${nm}: the tab opens in G, one bar per chord (${tab&&tab.bars} bars, first ${tab&&tab.head})`);
 ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`${nm}: no sideways scroll with the tab open`);
 const pick=await p.evaluate(()=>{const g=[...document.querySelectorAll('#hpLicks .lkGroup')][1],b=g.querySelector('[data-lkuse]');const name=b.closest('.lkCard').querySelector('b').textContent;b.click();return name});
 await p.waitForTimeout(150);
 const used=await p.evaluate(()=>({st:document.getElementById('hpStatus').textContent,saved:JSON.parse(localStorage.getItem('guitarlab-home-progressions-v1')).current.licks,row:document.querySelector('#hpLicks .lkUsing')?.textContent||''}));
 ok(used.saved.length===1&&used.row.includes(pick)&&/Using /.test(used.st),`${nm}: Use it keeps ${pick} with the progression (${JSON.stringify(used.saved[0])})`);
 // ▶ Hear progression plays the lick's notes over the chords
 const heard=await p.evaluate(async()=>{const C=window.GuitarLabCore,orig=C.pluck,calls=[];C.pluck=(m,t,d,g)=>{calls.push([m,t,g]);return orig(m,t,d,g)};
  const without=async()=>{calls.length=0;document.getElementById('hpPlay').click();await new Promise(r=>setTimeout(r,700));document.getElementById('hpStop').click();return calls.length};
  const a=await without();const keep=window.GuitarLabHome.licks().slice();window.GuitarLabHome.keepLicks([]);const b2=await without();window.GuitarLabHome.keepLicks(keep);C.pluck=orig;return {withLick:a,without:b2}});
 ok(heard.withLick>heard.without+3,`${nm}: ▶ Hear progression plays the lick over the chords (${heard.withLick} notes with it, ${heard.without} without)`);
 if(nm==='d'){
  // with Play it as a fingerpicking pattern, the lick joins the picked part: thumb bass below it, the fingers play the lick
  const pk=await p.evaluate(async()=>{const sel=document.getElementById('hpPickSel'),opt=[...sel.options].find(o=>o.value&&o.value!=='strum');sel.value=opt.value;sel.dispatchEvent(new Event('change',{bubbles:true}));await new Promise(r=>setTimeout(r,200));
   const V=window.GuitarLabVault,orig=V.playExt;let cr=null;V.playExt=(c,o)=>{cr=c;return orig(c,o)};document.getElementById('hpPlay').click();await new Promise(r=>setTimeout(r,1200));document.getElementById('hpStop').click();V.playExt=orig;
   sel.value='strum';sel.dispatchEvent(new Event('change',{bubbles:true}));
   if(!cr)return {none:true};const lk=cr.notes.filter(n=>/^lk/.test(n.id)),pk=cr.notes.filter(n=>!/^lk/.test(n.id));
   const clash=lk.filter(l=>pk.some(q=>Math.abs(q.t-l.t)<.02&&q.s>=Math.min(...lk.filter(x=>Math.abs(x.t-l.t)<2).map(x=>x.s)))).length;
   return {pattern:opt.textContent,lk:lk.length,pk:pk.length,clash,bass:pk.some(q=>lk.some(l=>Math.abs(q.t-l.t)<.02))}});
  ok(pk.lk>=4&&pk.clash===0,`d: with ${pk.pattern}, the lick joins the picked part (${pk.lk} lick notes, ${pk.pk} picked; no picked note on the lick's strings while it plays: ${pk.clash})`);
  // saved with the progression, and still there after a reload
  await p.evaluate(()=>document.getElementById('hpSave').click());await p.waitForTimeout(100);
  await p.reload();await p.waitForTimeout(1500);await p.evaluate(()=>window.GuitarLabStudio.navigate('progGen'));await p.waitForTimeout(300);
  await p.evaluate(()=>{document.getElementById('hpLicks').open=true});await p.waitForTimeout(250);
  const back=await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('guitarlab-home-progressions-v1'));return {cur:s.current.licks.length,saved:(s.saved[0]||{}).licks?.length,row:document.querySelector('#hpLicks .lkUsing')?.textContent||''}});
  ok(back.cur===1&&back.saved===1&&/Remove/.test(back.row),`d: the lick is saved with the progression and still chosen after a reload (${JSON.stringify(back)})`);
  // a new progression starts with no licks; ← Previous brings the one with the lick back
  const gen=await p.evaluate(async()=>{document.getElementById('hpGenerate').click();await new Promise(r=>setTimeout(r,200));const a=window.GuitarLabHome.licks().length;document.getElementById('hpPrevious').click();await new Promise(r=>setTimeout(r,200));return [a,window.GuitarLabHome.licks().length]});
  ok(gen[0]===0&&gen[1]===1,`d: a new progression has no licks, ← Previous brings yours back (${gen})`);
  // Open in Lick library opens that lick, in that key
  const op=await p.evaluate(async()=>{const c=document.querySelector('#hpLicks .lkUseRow span').textContent;const b=document.querySelector('#hpLicks .lkCard [data-lkopen]');const name=b.closest('.lkCard').querySelector('b').textContent;b.click();
   for(let i=0;i<60;i++){await new Promise(r=>setTimeout(r,150));const f=document.querySelector('#licks iframe.glAppFrame');try{const n=f.contentDocument.getElementById('lname');if(n&&n.textContent===name)return {name,shown:n.textContent,key:f.contentDocument.getElementById('key').value,active:document.getElementById('licks').classList.contains('active')}}catch(e){}}return {name}});
  ok(op.shown===op.name&&op.key==='G'&&op.active,`d: Open in Lick library shows ${op.name} in ${op.key}`);
  // the Lick library page: its own saved state goes to guitarlab-licks-v1
  const lp=await p.evaluate(()=>{const f=document.querySelector('#licks iframe.glAppFrame'),d=f.contentDocument;d.getElementById('got').click();const o=JSON.parse(localStorage.getItem('guitarlab-licks-v1')||'{}');return {n:d.querySelectorAll('#list button, #list .row, #list [data-id]').length,got:Object.keys(o.got||{}).length,key:o.s&&o.s.key,old:localStorage.getItem('ll.s'),embed:d.documentElement.dataset.glEmbed,title:getComputedStyle(d.querySelector('.title')).display,w:d.documentElement.scrollWidth<=f.contentWindow.innerWidth+1}});
  ok(lp.got===1&&lp.key==='G'&&lp.old===null&&lp.embed==='licks'&&lp.title==='none'&&lp.w,`d: Lick library page in the site look; Mark as learned saves to guitarlab-licks-v1 (${JSON.stringify(lp)})`);
 }
 await p.screenshot({path:OUT+'/lk1-'+nm+'.png'});
 await ctx.close()}
ok(!errs.length,'no page errors'+(errs.length?': '+errs.slice(0,4).join(' | '):''));
await b.close();srv.close();console.log(fails?`${fails} FAILED`:'ALL PASS');process.exit(fails?1:0)})();
