// Helvetica hover hints + Helvetica drop-down lists (desktop + phone)
const {chromium,devices}=require('playwright');
const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);
(async()=>{const b=await chromium.launch();
{const p=await b.newPage({viewport:{width:1440,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(2200);
 const cdp=await p.context().newCDPSession(p);await cdp.send('DOM.enable');await cdp.send('CSS.enable');
 const fontsOf=async sel=>{const {root}=await cdp.send('DOM.getDocument',{depth:-1});const {nodeId}=await cdp.send('DOM.querySelector',{nodeId:root.nodeId,selector:sel});if(!nodeId)return 'none';const r=await cdp.send('CSS.getPlatformFontsForNode',{nodeId});return r.fonts.map(f=>f.familyName+(f.isCustomFont?'':'(SYSTEM)')).join(',')};
 ok(await p.evaluate(()=>document.querySelectorAll('body [title]').length)===0,'no native title tooltips left');
 ok(await p.evaluate(()=>document.querySelectorAll('[data-gl-title]').length)>20,'hints kept as data-gl-title');
 // the harmonic map tab
 await p.evaluate(()=>document.querySelector('[data-tab="harmonic"]').click());await p.waitForTimeout(700);
 const r=await p.evaluate(()=>{const s=document.getElementById('hmKey');s.scrollIntoView({block:'center'});const b=s.getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2,v:s.value,n:s.options.length}});
 await p.mouse.click(r.x,r.y);await p.waitForTimeout(250);
 const pk=await p.evaluate(()=>{const g=document.getElementById('glPick');return g&&{rows:g.querySelectorAll('.glPickRow').length,cur:(g.querySelector('.cur')||{}).textContent,vis:g.getBoundingClientRect().height>20}});
 ok(pk&&pk.vis&&pk.rows===r.n,'key list opens as a Helvetica list ('+JSON.stringify(pk)+')');
 ok((await fontsOf('#glPick .glPickRow')).startsWith('Helvetica'),'list rows drawn in Helvetica: '+await fontsOf('#glPick .glPickRow'));
 await p.screenshot({path:'shots/pick_d.png'});
 let changed=await p.evaluate(()=>{window.__chg=0;document.getElementById('hmKey').addEventListener('change',()=>window.__chg++,{once:true});const rows=[...document.querySelectorAll('#glPick .glPickRow')];const t=rows.find(x=>!x.classList.contains('cur')&&!x.classList.contains('off'));const b=t.getBoundingClientRect();return {x:b.x+10,y:b.y+b.height/2,want:t.textContent}});
 await p.mouse.click(changed.x,changed.y);await p.waitForTimeout(300);
 const after=await p.evaluate(()=>({v:document.getElementById('hmKey').selectedOptions[0].textContent,chg:window.__chg,open:!!document.getElementById('glPick')}));
 ok(after.v===changed.want&&after.chg===1&&!after.open,'picking a row sets the value and fires change ('+JSON.stringify(after)+')');
 // keyboard
 await p.focus('#hmMode');await p.keyboard.press('Enter');await p.waitForTimeout(150);ok(await p.evaluate(()=>!!document.getElementById('glPick')),'Enter opens the list');
 const before=await p.evaluate(()=>document.getElementById('hmMode').selectedIndex);await p.keyboard.press('ArrowDown');await p.keyboard.press('Enter');await p.waitForTimeout(150);
 ok(await p.evaluate(b=>document.getElementById('hmMode').selectedIndex!==b&&!document.getElementById('glPick'),before),'arrow + Enter picks the next one');
 await p.keyboard.press('Space');await p.waitForTimeout(100);await p.keyboard.press('Escape');ok(await p.evaluate(()=>!document.getElementById('glPick')),'Esc closes');
 // hover hint
 const hb=await p.evaluate(()=>{const e=[...document.querySelectorAll('[data-gl-title]')].find(x=>x.getBoundingClientRect().width>8&&x.getBoundingClientRect().top>60&&x.getBoundingClientRect().bottom<880);e.scrollIntoView({block:'center'});const b=e.getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2,t:e.getAttribute('data-gl-title')}});
 await p.mouse.move(hb.x,hb.y);await p.waitForTimeout(700);
 const tip=await p.evaluate(()=>{const t=document.getElementById('glTip');return t&&{on:t.classList.contains('on'),txt:t.textContent}});
 ok(tip&&tip.on&&tip.txt===hb.t,'hover hint shows the title text');ok((await fontsOf('#glTip')).startsWith('Helvetica'),'hint drawn in Helvetica: '+await fontsOf('#glTip'));
 await p.screenshot({path:'shots/tip_d.png',clip:{x:Math.max(0,hb.x-260),y:Math.max(0,hb.y-80),width:520,height:200}});
 await p.mouse.move(5,5);await p.waitForTimeout(200);ok(await p.evaluate(()=>!document.getElementById('glTip').classList.contains('on')),'hint hides when you move away');
 // el.title still readable / writable by code
 ok(await p.evaluate(()=>{const b=document.createElement('button');document.body.append(b);b.title='Hello';const r=b.title==='Hello'&&b.getAttribute('data-gl-title')==='Hello'&&!b.hasAttribute('title');b.remove();return r}),'code can still read and write .title');
 // harmonizer More popover: tuning list stays inside an open popover
 await p.evaluate(()=>document.querySelector('[data-tab="harmonizer"]').click());await p.waitForTimeout(800);
 const more=await p.evaluate(()=>{const d=document.getElementById('hzEdMore');d.scrollIntoView({block:'center'});d.open=true;const s=[...d.querySelectorAll('select')].find(x=>x.getBoundingClientRect().width>0);if(!s)return null;const b=s.getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2,id:s.id||s.className,n:s.options.length}});
 if(more){await p.mouse.click(more.x,more.y);await p.waitForTimeout(300);const pr=await p.evaluate(()=>{const g=document.getElementById('glPick');const rows=g?[...g.querySelectorAll('.glPickRow:not(.cur):not(.off)')]:[];const t=rows[1]||rows[0];if(!t)return null;const b=t.getBoundingClientRect();return {x:b.x+10,y:b.y+b.height/2,n:g.querySelectorAll('.glPickRow').length}});
  ok(pr&&pr.n>1,'select inside the More menu opens ('+more.id+', '+(pr&&pr.n)+' rows)');if(pr){await p.mouse.click(pr.x,pr.y);await p.waitForTimeout(300)}}
 ok(errs.filter(e=>!/file:/.test(e)).length===0,'no errors '+errs.join(' | '));await p.close()}
{const ctx=await b.newContext({...devices['iPhone 13']});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(2200);
 await p.evaluate(()=>document.querySelector('[data-tab="harmonic"]').click());await p.waitForTimeout(700);
 await p.evaluate(()=>document.getElementById('hmKey').scrollIntoView({block:'center'}));await p.waitForTimeout(600);const r=await p.evaluate(()=>{const s=document.getElementById('hmKey');const b=s.getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2}});
 await p.touchscreen.tap(r.x,r.y);await p.waitForTimeout(350);
 const sh=await p.evaluate(()=>{const g=document.getElementById('glPick');return g&&{sheet:g.classList.contains('sheet'),ov:!!document.getElementById('glPickOv'),bottom:Math.round(innerHeight-g.getBoundingClientRect().bottom),head:(g.querySelector('.glPickHead')||{}).textContent}});
 ok(sh&&sh.sheet&&sh.ov&&sh.bottom<=1,'phone: tap opens a bottom sheet '+JSON.stringify(sh));
 await p.screenshot({path:'shots/pick_m.png'});
 await p.touchscreen.tap(195,60);await p.waitForTimeout(300);ok(await p.evaluate(()=>!document.getElementById('glPick')&&!document.getElementById('glPickOv')),'phone: tapping outside closes it');
 {const r2=await p.evaluate(()=>{const s=document.getElementById('hmKey');const b=s.getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2}});await p.touchscreen.tap(r2.x,r2.y);}await p.waitForTimeout(350);
 const t=await p.evaluate(()=>{const rows=[...document.querySelectorAll('#glPick .glPickRow:not(.cur)')];const x=rows[2];x.scrollIntoView({block:'nearest'});const b=x.getBoundingClientRect();return {x:b.x+30,y:b.y+b.height/2,want:x.textContent}});
 await p.touchscreen.tap(t.x,t.y);await p.waitForTimeout(300);
 ok(await p.evaluate(w=>document.getElementById('hmKey').selectedOptions[0].textContent===w&&!document.getElementById('glPick'),t.want),'phone: tapping a row picks it');
 ok(errs.length===0,'phone: no errors '+errs.join(' | '));await ctx.close()}
await b.close()})();
