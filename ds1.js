// ds1 — Maddie's data must survive every update (standing rule, 29 Nov 2026).
// Loads ds-seed.json (real saved data made by the v72 site: riffs, chord shapes, melodies, versions, progressions, grips,
// recipes, phrases, bookmarks, tracks, notebook, sessions, skill map, tunings, practice ticks, chord tray, helper key, plus
// a key the site does not own) into the NEW build, then uses the site hard: every page at 1440 and 390, every ↺ Reset,
// a new save in each store (so every loader has to write back what it read), the Vault editor and ✦ Turn into…, reloads.
// Then every seeded key must still exist, every DSKEEP item must still be in the same key, every data key must still be
// read by the site (no silent renames), the items must show on their pages, and nothing may call removeItem/clear on them.
const {chromium}=require('playwright');const fs=require('fs');
const seed=JSON.parse(fs.readFileSync(__dirname+'/ds-seed.json','utf8'));
const tabs=['vault','today','session','mastery','fretboard','fretExplorer','explorer','harmonic','progGen','transLab','harmonizer','backing','ear','rhythm','jam','voicings','practice','guide','notebook','progress','overview','settings'];
const marks=v=>(String(v).match(/DSKEEP[^"\\]*/g)||[]);
const fails=[];const bad=m=>{fails.push(m);console.log('FAIL',m)};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1440,height:900}});
await ctx.addInitScript(seed=>{try{if(!sessionStorage.getItem('dsSeeded')){localStorage.clear();for(const [k,v] of Object.entries(seed))localStorage.setItem(k,v);sessionStorage.setItem('dsSeeded','1')}}catch(e){}
 const S=Storage.prototype,gi=S.getItem,ri=S.removeItem,cl=S.clear;let log={};try{log=JSON.parse(sessionStorage.getItem('dsLog')||'{}')}catch(e){}log.g=log.g||{};log.r=log.r||{};
 const keep=()=>{try{S.setItem.call(sessionStorage,'dsLog',JSON.stringify(log))}catch(e){}};
 S.getItem=function(k){if(this===localStorage&&!log.g[k]){log.g[k]=1;keep()}return gi.call(this,k)};
 S.removeItem=function(k){if(this===localStorage){log.r[k]=(log.r[k]||0)+1;keep()}return ri.call(this,k)};
 S.clear=function(){if(this===localStorage){log.r['*clear*']=1;keep()}return cl.call(this)}},seed);
const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push('PAGEERR '+e.message));
const url='file://'+(process.env.DS_BUILD||__dirname+'/current.html');
const tab=t=>p.evaluate(t=>{const el=document.querySelector(`[data-tab="${t}"]`);el&&el.click()},t);
const setv=(id,v)=>p.evaluate(([id,v])=>{const e=document.getElementById(id);if(e){e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}},[id,v]);
const clk=id=>p.evaluate(id=>{const e=document.getElementById(id);if(e)e.click()},id);
const tour=async()=>{for(const t of tabs){await tab(t);await p.waitForTimeout(350)}};
// storage check, run after every step (a wipe that a later save writes back still counts as a wipe)
const arrs=(k,v)=>{let o;try{o=JSON.parse(v)}catch(e){return []}if(Array.isArray(o))return [['',o.length]];if(!o||typeof o!=='object')return [];
 return Object.entries(o).filter(([n,x])=>Array.isArray(x)&&!(k==='guitarlab-hmap-v1'&&n==='route')).map(([n,x])=>[n,x.length])};
let items=0,checks=0,log={};
const verify=async phase=>{checks++;const after=await p.evaluate(()=>{const o={};for(const k of Object.keys(localStorage))o[k]=localStorage.getItem(k);return o});
 log=await p.evaluate(()=>JSON.parse(sessionStorage.getItem('dsLog')||'{}'));items=0;const b2=m=>bad(`[${phase}] ${m}`);
 for(const [k,v] of Object.entries(seed)){
  if(!(k in after)){b2(`key gone: ${k}`);continue}
  const want=marks(v);items+=want.length;const have=after[k];
  for(const m of new Set(want)){const n=want.filter(x=>x===m).length,h=have.split(m).length-1;if(h<n)b2(`${k}: “${m}” ${h}/${n}`)}
  if(log.r[k])b2(`${k} had removeItem called ${log.r[k]}×`);
  // saved collections never shrink (new saves only add); the Harmony map route is that page's work-in-progress, which its Reset clears on purpose
  const now=Object.fromEntries(arrs(k,have));for(const [n,len] of arrs(k,v))if(len&&!((now[n]??-1)>=len))b2(`${k}${n?'.'+n:''}: ${now[n]??'missing'} items, had ${len}`)}
 if(log.r['*clear*'])b2('localStorage.clear() was called')};
await p.goto(url);await p.waitForTimeout(2500);await verify('first load');
// 1. every page, desktop
await tour();await verify('every page');
// 2. every ↺ Reset (asks first; confirm it)
const resets=await p.evaluate(()=>Object.keys(window.GuitarLabResets||{}));
for(const t of resets){await tab(t);await p.waitForTimeout(500);await clk('glResetBtn');await p.waitForTimeout(150);await clk('glResetGo');await p.waitForTimeout(500);await verify('↺ Reset '+t)}
console.log('resets pressed:',resets.join(' '));
// 3. a new save in every store, so each one writes back everything it loaded
await tab('progGen');await p.waitForTimeout(400);await clk('hpGenerate');await p.waitForTimeout(250);await clk('hpSave');await p.waitForTimeout(250);
await tab('harmonizer');await p.waitForTimeout(500);await setv('hzText','1 2 3 5:2');await clk('hzApply');await p.waitForTimeout(500);await setv('hzSaveName','ds new melody');
await p.evaluate(()=>{const b=[...document.querySelectorAll('#harmonizer button')].find(x=>/^☆ Save/.test(x.textContent.trim())&&x.offsetParent);b&&b.click()});await p.waitForTimeout(250);
await tab('transLab');await p.waitForTimeout(500);await clk('mfSaveGripFrom');await setv('mfRecipeName','ds new recipe');await clk('mfSaveRecipe');await clk('tsGenerate');await p.waitForTimeout(800);await clk('tsSavePhrase');await p.waitForTimeout(250);
await tab('harmonic');await p.waitForTimeout(400);await clk('hmSaveView');
await tab('backing');await p.waitForTimeout(400);await setv('btSaveName','ds new track');await clk('btSave');
await tab('explorer');await p.waitForTimeout(500);await setv('exSaveName','ds new shape');await clk('exSave');
await p.evaluate(()=>{const V=window.GuitarLabVault;if(V&&V.importCreation)V.importCreation({name:'ds new riff',bpm:90,ts:[4,4],tuning:[40,45,50,55,59,64],tuningName:'Standard',capo:0,tone:'clean',bars:1,notes:[{s:5,f:3,t:0,d:1,v:.8,x:{}}],marks:[]})});await p.waitForTimeout(600);await verify('new saves');
// 4. the Vault editor: open a seeded riff and its ✦ Turn into… panel
await tab('vault');await p.waitForTimeout(600);
await p.evaluate(()=>{const it=[...document.querySelectorAll('#vault *')].find(e=>e.children.length<4&&/DSKEEP riff one/.test(e.textContent)&&e.closest('button,[role=button],a,.rv-card,li'));const c=it&&(it.closest('button,[role=button],a')||it);c&&c.click()});await p.waitForTimeout(800);
await p.evaluate(()=>{const t=document.querySelector('.rv-turn');t&&t.click()});await p.waitForTimeout(800);await verify('Vault editor');
// 5. reload twice (like opening the updated site again), then every page on a phone
await p.reload();await p.waitForTimeout(2500);await verify('reload');await p.reload();await p.waitForTimeout(2500);
await p.setViewportSize({width:390,height:844});await tour();await verify('phone pages');
for(const [k,v] of Object.entries(seed))if(marks(v).length&&k!=='zz-not-the-site'&&!log.g[k])bad(`${k} is no longer read by the site (renamed key?)`);
// the items show on their pages
await p.setViewportSize({width:1440,height:900});
const show=[['vault','DSKEEP riff one'],['vault','DSKEEP F spread triad'],['harmonizer','DSKEEP melody one'],['harmonizer','DSKEEP melody two'],
 ['transLab','DSKEEP recipe'],['transLab','DSKEEP grip'],['backing','DSKEEP track'],['voicings','DSKEEP F spread'],['voicings','DSKEEP Cmaj7 shape'],['voicings','DSKEEP Eadd4 open'],['voicings','DSKEEP D7b9sus4 grip'],['notebook','DSKEEP note']];
for(const [t,m] of show){await tab(t);await p.waitForTimeout(500);
 const ok=await p.evaluate(([t,m])=>{const host=document.getElementById(t)||document.body;if(host.textContent.includes(m))return true;return [...host.querySelectorAll('select option')].some(o=>o.textContent.includes(m))},[t,m]);
 if(!ok)bad(`${t} page does not show “${m}”`)}
await tab('progGen');await p.waitForTimeout(400);
{const n=+((await p.evaluate(()=>(document.getElementById('hpSavedCount')||{}).textContent||''))).replace(/\D.*$/,'')||0,want=JSON.parse(seed['guitarlab-home-progressions-v1']).saved.length;if(n<want)bad(`progGen shows ${n} saved, had ${want}`)}
if(errs.length)bad('errors: '+errs.join(' | '));
console.log(`seeded keys ${Object.keys(seed).length}, saved items checked ${items} after each of ${checks} steps, removeItem calls on other keys: ${JSON.stringify(log.r)}`);
console.log(fails.length?`DATA SAFETY: ${fails.length} FAIL`:'DATA SAFETY: all saved data kept');
await b.close();process.exit(fails.length?1:0)})();
