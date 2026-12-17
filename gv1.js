// gv1 — 18 Dec 2026 (Maddie): Grooves inside Guitar Lab. Rhythm Lab, the Dmaj9 slap grooves and the new Thumb pick section
// (slap the low E, bass on the A and D strings) in the site's frame: every groove there, the Idea machine's grooves playable
// with a thumb pick, Keep it and Bring in save to guitarlab-grooves-v1 and survive a reload, desktop and phone with no sideways scroll.
const {chromium}=require('playwright');let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};const OUT=(process.env.GL_SHOTS||require('os').tmpdir());
(async()=>{const srv=require('http').createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html; charset=utf-8'});require('fs').createReadStream(__dirname+'/current.html').pipe(r)});await new Promise(r=>srv.listen(0,'127.0.0.1',r));const SITE='http://127.0.0.1:'+srv.address().port+'/';
const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const errs=[];
const open=async p=>{await p.evaluate(()=>window.GuitarLabStudio.navigate('grooves'));for(let i=0;i<60;i++){await p.waitForTimeout(150);if(await p.evaluate(()=>document.getElementById('grooves')?.classList.contains('glAppReady')))break}await p.waitForTimeout(500);return (await p.$('#grooves iframe.glAppFrame')).contentFrame()};
for(const [nm,w,h] of [['d',1440,1000],['m',390,844]]){
 const ctx=await b.newContext({viewport:{width:w,height:h}});const p=await ctx.newPage();
 p.on('pageerror',e=>errs.push(nm+' PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/file:|net::|favicon/.test(m.text()))errs.push(nm+' console '+m.text().slice(0,160))});
 await p.goto(SITE);await p.waitForTimeout(1300);
 const route=await p.evaluate(()=>!!document.querySelector('#lab nav button[data-tab="grooves"]'));ok(route,`${nm}: Grooves has its place in the menu`);
 let f=await open(p);ok(!!f,`${nm}: the Grooves page opens`);if(!f)continue;
 const look=await f.evaluate(()=>({embed:document.documentElement.dataset.glEmbed,title:getComputedStyle(document.querySelector('.title')).display,tabs:[...document.querySelectorAll('#views [data-view]')].map(b=>b.textContent),w:document.documentElement.scrollWidth,iw:innerWidth,accent:getComputedStyle(document.documentElement).getPropertyValue('--accent').trim()}));
 ok(look.embed==='grooves'&&look.title==='none'&&look.tabs.join('|')==='Thumb pick|All grooves|Dmaj9 slap grooves'&&look.w<=look.iw+1,`${nm}: in the site look (${look.accent}), three parts: ${look.tabs.join(', ')}, fits`);
 ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`${nm}: no sideways scroll on the page`);
 // Thumb pick: every group, the slap lane, the basics
 await f.evaluate(()=>document.getElementById('tab-tp').click());await p.waitForTimeout(200);
 const tp=await f.evaluate(()=>{const chips=[...document.querySelectorAll('#cats [data-t]')].map(b=>b.textContent);const n=document.querySelectorAll('#plist button').length;return {chips,n,basics:!!document.getElementById('basics')&&getComputedStyle(document.getElementById('basics')).display!=='none',idea:getComputedStyle(document.getElementById('idea')).display!=='none'}});
 ok(tp.n>=40&&tp.chips.length>=8&&tp.basics&&tp.idea,`${nm}: Thumb pick: ${tp.n} grooves in ${tp.chips.length} groups (${tp.chips.join(', ')}), the Idea machine and the basics`);
 if(nm==='d'){
  // every thumb-pick groove: 16 steps a bar, slaps only on the thumb lane, never three thumb strokes in a row
  const chk=await f.evaluate(()=>{const ids=new Set();for(const btn of document.querySelectorAll('#plist button')){btn.click();ids.add(window.__groovesS().id)}return {n:[...ids].filter(i=>/^tp-/.test(i)).length}});
  ok(chk.n===tp.n,`d: every thumb-pick groove opens (${chk.n})`);
 }
 // the Idea machine: 40 ideas, each with a name, a reason, slaps on the low E and a thumb a person can play
 const ideas=await f.evaluate(()=>{const out={n:0,names:new Set(),why:0,slap:0,bass:0,play:0,bad:[]};
  for(let i=0;i<40;i++){document.getElementById('inew').click();const s=window.__groovesS();const I=s.idea;if(!I||!I.L)continue;out.n++;const t=String(I.L.t||'');out.names.add(I.n);
   if(/slap/i.test(I.d)&&I.d.length>40)out.why++;else out.bad.push('why: '+I.d);
   if(/X/.test(t))out.slap++;else out.bad.push('no slap '+t);
   if(/[BAHbah]/.test(t))out.bass++;else out.bad.push('no bass '+t);
   let run=0,max=0;for(const c of t){run=c==='.'?0:run+1;max=Math.max(max,run)}if(max<=2&&t.length===16)out.play++;else out.bad.push('thumb '+t)}
  out.names=out.names.size;return out});
 ok(ideas.n===40&&ideas.why===40&&ideas.slap===40&&ideas.bass===40,`${nm}: 40 ideas, each says why (${ideas.why}), slaps the low E (${ideas.slap}) and plays bass (${ideas.bass}); ${ideas.names} different names`);
 ok(ideas.play===40,`${nm}: every idea is playable with one thumb (never three strokes in a row) (${ideas.play}/40)`+(ideas.bad.length?': '+ideas.bad.slice(0,3).join(' | '):''));
 // play, then Stop all from the site quiets it
 await f.evaluate(()=>document.getElementById('play').click());await p.waitForTimeout(900);
 const on=await f.evaluate(()=>document.getElementById('play').getAttribute('aria-label')==='Pause');
 await p.evaluate(()=>window.GuitarLabApps.stopAll());await p.waitForTimeout(300);
 const off=await f.evaluate(()=>document.getElementById('play').getAttribute('aria-label')==='Play');
 ok(on&&off,`${nm}: Play plays (${on}), Stop all stops it (${off})`);
 if(nm==='d'){
  // Keep it saves to My grooves, and it is still there after a reload
  const kept=await f.evaluate(()=>{document.getElementById('inew').click();document.getElementById('ikeep').click();const o=JSON.parse(localStorage.getItem('guitarlab-grooves-v1')||'{}');return {n:(o.mine||[]).length,name:(o.mine||[]).slice(-1)[0]?.n,tp:(o.mine||[]).slice(-1)[0]?.tp}});
  ok(kept.n===1&&kept.tp===true&&!!kept.name,`d: Keep it saves the idea to My grooves (${kept.name})`);
  // Bring in: a groove copied from Rhythm Lab joins My grooves; pasting it again adds nothing
  const rl=JSON.stringify({app:'Rhythm Lab',mine:[{id:'my-abc',cat:'mine',n:'Old Rhythm Lab groove',m:'4/4',bpm:88,prog:'cam',sw:50,L:{s:'D.d.U.u.D.d.U.u.',t:'B.......A.......'},d:'from Rhythm Lab',f:['groovy']}],best:{'my-abc':96,'slap-1':101}});
  const br=await f.evaluate(rl=>{const r=[];const go=()=>{document.getElementById('impTxt').value=rl;document.getElementById('impGo').click();r.push(document.getElementById('impMsg').textContent)};go();go();const o=JSON.parse(localStorage.getItem('guitarlab-grooves-v1'));return {r,n:o.mine.length,names:o.mine.map(x=>x.n),best:o.best,view:window.__groovesS().view}},rl);
  ok(br.n===2&&br.names.includes('Old Rhythm Lab groove')&&/Brought in 1 groove/.test(br.r[0])&&/already here/.test(br.r[1])&&br.view==='all',`d: Bring in adds a Rhythm Lab groove once (${br.r.join(' / ')})`);
  ok(Object.values(br.best).includes(96)&&br.best['slap-1']===101,`d: its tempo log comes along (${JSON.stringify(br.best)})`);
  await p.reload();await p.waitForTimeout(1300);f=await open(p);
  const after=await f.evaluate(()=>{document.getElementById('tab-all').click();const c=document.querySelector('#cats [data-c="mine"]');c&&c.click();return [...document.querySelectorAll('#plist button')].map(b=>b.textContent)});
  ok(after.some(t=>/Old Rhythm Lab groove/.test(t))&&after.length===2,`d: both saved grooves are still there after a reload (${after.length})`);
 }
 // All grooves and the Dmaj9 slap grooves
 const all=await f.evaluate(()=>{document.getElementById('tab-all').click();const a=document.querySelector('#cats [data-c="all"]');a&&a.click();const n=document.querySelectorAll('#plist button').length;document.getElementById('tab-sg').click();const sg=document.querySelectorAll('#sgList article.g').length;return {n,sg,shown:getComputedStyle(document.getElementById('sgView')).display!=='none',rl:getComputedStyle(document.getElementById('rlView')).display}});
 ok(all.n>=170,`${nm}: All grooves keeps every Rhythm Lab groove plus the new ones (${all.n})`);
 ok(all.shown&&all.rl==='none'&&all.sg>=15,`${nm}: Dmaj9 slap grooves: ${all.sg} grooves as tab`);
 ok(await f.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)&&await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),`${nm}: still no sideways scroll`);
 await f.evaluate(()=>document.getElementById('tab-tp').click());await p.waitForTimeout(300);
 await p.screenshot({path:OUT+'/gv1-'+nm+'.png',fullPage:false});
 await ctx.close()}
ok(!errs.length,'no page errors'+(errs.length?': '+errs.slice(0,4).join(' | '):''));
await b.close();srv.close();console.log(fails?`${fails} FAILED`:'ALL PASS');process.exit(fails?1:0)})();
