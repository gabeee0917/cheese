// Checks the fonts Chrome actually used to draw every visible piece of text, tab by tab.
const {chromium}=require('playwright');
const tabs=['home','vault','today','session','mastery','fretboard','fretExplorer','explorer','harmonic','transLab','harmonizer','backing','ear','rhythm','jam','voicings','practice','guide','notebook','progress','overview','settings'];
(async()=>{const b=await chromium.launch();
for(const [vw,vh,tag] of [[1440,900,'d'],[390,844,'m']]){
const p=await b.newPage({viewport:{width:vw,height:vh}});const errs=[];
p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('console '+m.text())});
await p.goto('file://'+process.cwd()+'/'+(process.env.F||'current.html'));await p.waitForTimeout(2200);
const cdp=await p.context().newCDPSession(p);await cdp.send('DOM.enable');await cdp.send('CSS.enable');
const bad={},used={};let checked=0;
for(const t of tabs){
 if(t!=='home')await p.evaluate(t=>{const el=document.querySelector(`[data-tab="${t}"]`);el&&el.click();},t);await p.waitForTimeout(700);
 if(t==='harmonizer')await p.evaluate(()=>{document.querySelectorAll('#hzRun,[id^=hzHarm]').forEach(b=>{});const b=[...document.querySelectorAll('button')].find(b=>/^Harmoni[sz]e/.test(b.textContent.trim()));b&&b.click()});
 await p.evaluate(()=>document.querySelectorAll('details').forEach(d=>d.open=true));await p.waitForTimeout(400);
 const n=await p.evaluate(()=>{let k=0;document.querySelectorAll('[data-fchk]').forEach(e=>e.removeAttribute('data-fchk'));
  for(const e of document.querySelectorAll('body *')){if(e.closest('script,style,noscript,template'))continue;
   const own=[...e.childNodes].some(c=>c.nodeType===3&&c.textContent.trim());const inp=/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(e.tagName)&&(e.value||e.placeholder);
   if(!own&&!inp)continue;const r=e.getClientRects();if(!r.length||r[0].width===0)continue;e.setAttribute('data-fchk',k++)}return k});
 const {root}=await cdp.send('DOM.getDocument',{depth:-1});const {nodeIds}=await cdp.send('DOM.querySelectorAll',{nodeId:root.nodeId,selector:'[data-fchk]'});
 for(const id of nodeIds){let r;try{r=await cdp.send('CSS.getPlatformFontsForNode',{nodeId:id})}catch(e){continue}checked++;
  for(const f of r.fonts){const key=f.familyName+(f.isCustomFont?' (embedded)':' (SYSTEM)');used[key]=(used[key]||0)+f.glyphCount;
   if(!f.isCustomFont){const {outerHTML}=await cdp.send('DOM.getOuterHTML',{nodeId:id});const txt=outerHTML.replace(/<[^>]+>/g,'').trim().slice(0,60);(bad[t]=bad[t]||new Set()).add(f.familyName+': '+txt)}}}
}
console.log(tag,'elements checked',checked);console.log(' fonts used:',JSON.stringify(used));
for(const t in bad)console.log(' SYSTEM font on',t,[...bad[t]].slice(0,12));
console.log(' errors:',errs.length,errs.slice(0,5).join(' | '));
await p.close();}
await b.close();})();
