const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const errs=[];
const ctx=await b.newContext({viewport:{width:1440,height:900},acceptDownloads:true});const p=await ctx.newPage();
p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(1800);
await p.evaluate(()=>{document.querySelector('[data-tab=harmonic]').click();document.getElementById('hmViewNeon').click()});await p.waitForTimeout(400);
const act=()=>p.evaluate(()=>{const a=document.activeElement;return a&&a.classList&&a.classList.contains('hmNeonNode')?a.getAttribute('aria-label'):('['+(a&&a.id||a&&a.tagName)+']')});
console.log('tab stops on circle:',await p.evaluate(()=>[...document.querySelectorAll('#hmSvg .hmNeonNode')].filter(n=>n.getAttribute('tabindex')==='0').length),'svg label:',await p.evaluate(()=>document.getElementById('hmSvg').getAttribute('aria-label')));
await p.focus('#hmNeonUpdate');await p.keyboard.press('Shift+Tab');await p.waitForTimeout(100);console.log('shift+tab ->',await act());
console.log('hint:',await p.evaluate(()=>document.getElementById('hmNeonStatus').textContent));
for(const k of ['ArrowRight','ArrowRight','ArrowLeft','ArrowLeft','ArrowLeft','ArrowDown','ArrowDown','ArrowUp','ArrowUp','ArrowUp','Home']){await p.keyboard.press(k);await p.waitForTimeout(60);console.log(' ',k.padEnd(10),'->',await act())}
await p.keyboard.press('ArrowRight');await p.keyboard.press('Enter');await p.waitForTimeout(300);console.log('after Enter (re-render) focus:',await act(),'| selected:',await p.evaluate(()=>[...document.querySelectorAll('#hmSvg .hmNeonNode')].filter(n=>/selected/.test(n.getAttribute('aria-label'))).length));
await p.keyboard.press('ArrowRight');await p.waitForTimeout(80);console.log('keep moving after re-render ->',await act());
// focus ring drawn?
console.log('focus ring stroke:',await p.evaluate(()=>getComputedStyle(document.activeElement.querySelector('.nn-hit')).stroke));
await p.keyboard.press('Tab');console.log('Tab leaves circle ->',await act());
// save picture
await p.screenshot({path:'shots/r16_desk.png'});
const [dl]=await Promise.all([p.waitForEvent('download',{timeout:15000}),p.click('#hmNeonPic')]);await dl.saveAs('shots/r16_neon_pic.png');console.log('download:',dl.suggestedFilename(),'| button:',await p.evaluate(()=>document.querySelector('#hmNeonPic span').textContent));
// minor + labels
await p.selectOption('#hmMode','minor');await p.waitForTimeout(300);console.log('minor labels:',await p.evaluate(()=>[...document.querySelectorAll('#hmSvg .hmNeonNode')].slice(0,4).map(n=>n.getAttribute('aria-label')).join(' | ')));
await p.selectOption('#hmMode','major');
// reduced motion
const rc=await b.newContext({viewport:{width:1440,height:900},reducedMotion:'reduce'});const r=await rc.newPage();r.on('pageerror',e=>errs.push('RM '+e.message));
await r.goto('file://'+process.cwd()+'/current.html');await r.waitForTimeout(1800);await r.evaluate(()=>{document.querySelector('[data-tab=harmonic]').click();document.getElementById('hmViewNeon').click()});await r.waitForTimeout(300);
await r.click('#hmNeonWalkBtn');await r.waitForTimeout(900);console.log('reduced motion: animate elements =',await r.evaluate(()=>document.querySelectorAll('#hmSvg animate').length));
await p.click('#hmNeonWalkBtn');await p.waitForTimeout(900);console.log('normal motion: animate elements =',await p.evaluate(()=>document.querySelectorAll('#hmSvg animate').length));await p.click('#hmNeonWalkBtn');
// phone
const m=await b.newPage({viewport:{width:390,height:844}});m.on('pageerror',e=>errs.push('M '+e.message));
await m.goto('file://'+process.cwd()+'/current.html');await m.waitForTimeout(1800);await m.evaluate(()=>{document.querySelector('[data-tab=harmonic]').click();document.getElementById('hmViewNeon').click()});await m.waitForTimeout(300);
await m.locator('#hmCanvas').scrollIntoViewIfNeeded();await m.screenshot({path:'shots/r16_phone.png'});console.log('phone pic btn:',await m.evaluate(()=>{const r=document.getElementById('hmNeonPic').getBoundingClientRect(),c=document.getElementById('hmCanvas').getBoundingClientRect();return `${Math.round(r.width)}x${Math.round(r.height)} inside canvas: ${r.right<=c.right+1&&r.bottom<=c.bottom+1}`}),'sideways:',await m.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1));
console.log('ERRORS:');console.log(errs.length?errs.join('\n'):'none');await b.close()})();
