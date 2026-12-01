const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const errs=[];
const p=await b.newPage({viewport:{width:1440,height:900}});p.on('pageerror',e=>errs.push('PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));p.on('console',m=>{if(m.type()==='error'||m.type()==='warning')errs.push('console '+m.text())});
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(1800);
await p.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());await p.waitForTimeout(400);
console.log('bar:',await p.evaluate(()=>document.getElementById('hzEdBar')&&document.getElementById('hzEdBar').innerText.replace(/\s+/g,' ')));
await p.evaluate(()=>{document.getElementById('hzText').value='5 6 5 3 2 1:2';document.getElementById('hzApply').click()});await p.waitForTimeout(400);
await p.locator('#hzTLScroll').scrollIntoViewIfNeeded();await p.screenshot({path:'shots/h8_a.png'});
console.log('ERRORS:');console.log(errs.length?errs.join('\n'):'none');await b.close()})();
