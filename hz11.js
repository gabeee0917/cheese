const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const errs=[];
const p=await b.newPage({viewport:{width:1440,height:1000}});p.on('pageerror',e=>errs.push('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));p.on('console',m=>{if(m.type()==='error')errs.push('console '+m.text())});
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(1800);await p.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());await p.waitForTimeout(300);
await p.evaluate(()=>{document.getElementById('hzText').value='5:2 6:2 5 3 2 1:2';document.getElementById('hzApply').click()});await p.waitForTimeout(300);
const X=()=>p.evaluate(()=>JSON.stringify(GuitarLabHzDebug().hz.notes[GuitarLabHzDebug().hz.sel].x||{}));
const sel=async i=>{const L=p.locator(`#hzTLSvg .tl-note:not(.x)[data-i="${i}"] .tl-box`).first();await L.scrollIntoViewIfNeeded();const bb=await L.boundingBox();await p.mouse.click(bb.x+8,bb.y+8);await p.waitForTimeout(120)};
await sel(0);await p.click('#hzArtRow .hzTechTab[data-tg="bend"]');await p.click('#hzTechRow [data-art="br"]');await p.waitForTimeout(100);await p.click('#hzTechRow [data-art="vib"]');await p.waitForTimeout(100);
console.log('editor shown:',await p.evaluate(()=>!!document.getElementById('hzGestSvg')),'handles:',await p.evaluate(()=>[...document.querySelectorAll('#hzGestSvg .gs-h')].map(h=>h.dataset.k).join(',')));
const drag=async(k,dx)=>{await p.locator('#hzGestSvg').scrollIntoViewIfNeeded();await p.waitForTimeout(50);const c=await p.locator(`#hzGestSvg .gs-h[data-k="${k}"] circle`).boundingBox();const cx=c.x+c.width/2,cy=c.y+c.height/2;await p.mouse.move(cx,cy);await p.mouse.down();await p.mouse.move(cx+dx/2,cy,{steps:3});await p.mouse.move(cx+dx,cy,{steps:3});await p.mouse.up();await p.waitForTimeout(150)};
await p.locator('#hzGestSvg').scrollIntoViewIfNeeded();await drag('bs',40);console.log('bend start dragged:',await X());await drag('pk',40);console.log('peak dragged:',await X());await drag('rl',-20);await drag('re',30);console.log('release dragged:',await X());await drag('vd',60);console.log('vibrato start:',await X());
const sl=await p.locator('.hzGestSl input').first();await sl.fill('100');await sl.dispatchEvent('change');const sp=p.locator('.hzGestSl input').nth(1);await sp.fill('8');await sp.dispatchEvent('change');console.log('depth+speed:',await X());
await p.click('.hzGestHead button:has-text("Reset")');await p.waitForTimeout(100);console.log('reset:',await X());
// slide in + slide out + slide to next
await sel(2);await p.click('#hzArtRow .hzTechTab[data-tg="common"]');await p.click('#hzTechRow [data-art="slin"]');await p.click('#hzTechRow [data-art="slout"]');await p.waitForTimeout(80);console.log('slide in/out handles:',await p.evaluate(()=>[...document.querySelectorAll('#hzGestSvg .gs-h')].map(h=>h.dataset.k).join(',')),'| slide-in chips:',await p.evaluate(()=>[...document.querySelectorAll('#hzTechExtra .hzExRow')].map(r=>r.textContent).join(' / ')));
await p.click('#hzTechExtra button:has-text("Long")');await p.waitForTimeout(80);await drag('so',-40);console.log('slide timing:',await X());
await sel(3);await p.click('#hzArtRow [data-conn="sl"]');await p.waitForTimeout(100);await sel(3);console.log('slide-to-next handle:',await p.evaluate(()=>[...document.querySelectorAll('#hzGestSvg .gs-h')].map(h=>h.dataset.k).join(',')));await drag('sl',-50);console.log('slide-to-next timing:',await X());
// creation carries the timing to the engine; play it
console.log('creation x:',await p.evaluate(()=>{const c=hzCreationDebug?0:0;return 0}).catch(()=>'n/a'));
await p.click('#hzEdPlay');await p.waitForTimeout(2500);await p.click('#hzEdPlay');
await p.locator('#hzGestSvg').scrollIntoViewIfNeeded();await p.screenshot({path:'shots/h11_gest.png'});
console.log('ERRORS:');console.log(errs.length?errs.join('\n'):'none');await b.close()})();
