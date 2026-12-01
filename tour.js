const {chromium}=require('playwright');
const tabs=['vault','today','session','mastery','fretboard','fretExplorer','explorer','harmonic','progGen','transLab','harmonizer','backing','ear','rhythm','jam','voicings','practice','guide','notebook','progress','overview','settings'];
(async()=>{const b=await chromium.launch();
for(const [vw,vh,tag] of [[1440,900,'d'],[390,844,'m']]){
const p=await b.newPage({viewport:{width:vw,height:vh}});const errs=[];
p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error')errs.push('console '+m.text())});
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(2000);
for(const t of tabs){errs.length=0;
 await p.evaluate(t=>{const el=document.querySelector(`[data-tab="${t}"]`);el&&el.click();},t);await p.waitForTimeout(600);
 const info=await p.evaluate(()=>{const W=document.documentElement.clientWidth;const over=[...document.querySelectorAll('body *')].filter(e=>{const r=e.getBoundingClientRect();return r.width>0&&r.right>W+2&&getComputedStyle(e).position!=='fixed'&&!e.closest('[style*=overflow],.mm-tabs')}).slice(0,4).map(e=>e.tagName+'.'+(e.className.baseVal??e.className).toString().slice(0,40)+' r='+Math.round(e.getBoundingClientRect().right));return {h:document.documentElement.scrollHeight,sx:document.documentElement.scrollWidth>W,over}});
 await p.screenshot({path:`shots/${tag}_${t}.png`,fullPage:tag==='d'});
 console.log(tag,t,JSON.stringify(info),errs.join(' | '));}
await p.close();}
await b.close();})();
