// bk1 — the Settings backup carries all saved work and brings it back in an empty browser (v73).
const {chromium}=require('playwright');const fs=require('fs');const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);
const seed=JSON.parse(fs.readFileSync(__dirname+'/ds-seed.json','utf8'));
seed['ear.progress.v1']=JSON.stringify({DSKEEP:'ear progress'});seed['gooby.progress.v1']=JSON.stringify({DSKEEP:'quiz progress'});seed['keychain.v2']=JSON.stringify({DSKEEP:'keychain progress'});
(async()=>{const b=await chromium.launch();const errs=[];const url='file://'+__dirname+'/current.html';
// 1. a browser full of saved work: export the backup
let ctx=await b.newContext({viewport:{width:1440,height:900}});let p=await ctx.newPage();p.on('pageerror',e=>errs.push('PAGEERR '+e.message));
await ctx.addInitScript(seed=>{if(!sessionStorage.getItem('bkSeeded')){localStorage.clear();for(const [k,v] of Object.entries(seed))localStorage.setItem(k,v);sessionStorage.setItem('bkSeeded','1')}},seed);await p.goto(url);await p.waitForTimeout(2000);
await p.evaluate(()=>{window.glSaveBackupZip=async()=>'unavailable';window.glSave=async blob=>{window.__bk=await blob.text()}});/* the .json fallback; the .zip is tested in bz1.js */
await p.evaluate(()=>window.GuitarLabStudio.exportBackup());await p.waitForTimeout(800);
const bk=await p.evaluate(()=>window.__bk);ok(!!bk,'backup made ('+(bk||'').length+' characters)');await ctx.close();
const data=JSON.parse(bk);const keys=Object.keys(data.legacy||{});
const userKeys=Object.keys(seed).filter(k=>!/gemini|zz-not|guitarlab-studio-v1|guitarlab-mastery-v1|guitarlab-last-tab|guitarlab-view/.test(k));
const missing=userKeys.filter(k=>!(k in data.legacy));
ok(!missing.length,`backup holds every saved key (${keys.length} kept${missing.length?'; missing '+missing.join(', '):''})`);
ok(!keys.some(k=>/gemini|apikey|token/i.test(k))&&!bk.includes('DSKEEP-api-key'),'no API keys go into the backup file');
ok(/DSKEEP note/.test(JSON.stringify(data.studio))&&/DSKEEP mastery note/.test(JSON.stringify(data.mastery)),'notebook, sessions and Skill map are in it');
// 2. a new, empty browser: restore it
ctx=await b.newContext({viewport:{width:1440,height:900}});p=await ctx.newPage();p.on('pageerror',e=>errs.push('PAGEERR '+e.message));
await p.goto(url);await p.waitForTimeout(1500);fs.writeFileSync((process.env.GL_SHOTS||require('os').tmpdir())+'/bk.json',bk);
await p.evaluate(()=>{const el=document.querySelector('[data-tab="settings"]');el&&el.click()});await p.waitForTimeout(500);
await p.setInputFiles('#studio-import-file',(process.env.GL_SHOTS||require('os').tmpdir())+'/bk.json');await p.waitForTimeout(800);
const q=await p.evaluate(()=>document.getElementById('confirm-text')?.textContent||'');console.log('   '+q.slice(0,140));
await p.evaluate(()=>document.getElementById('confirm-action').click());await p.waitForTimeout(800);await p.reload();await p.waitForTimeout(2000);
const after=await p.evaluate(()=>{const o={};for(const k of Object.keys(localStorage))o[k]=localStorage.getItem(k);return o});
const lost=[];for(const k of Object.keys(seed).filter(k=>!/gemini|zz-not|guitarlab-last-tab|guitarlab-view/.test(k)))for(const m of new Set((seed[k].match(/DSKEEP[^"\\]*/g)||[])))if(!(after[k]||'').includes(m))lost.push(k+': '+m);
ok(!lost.length,'restored in an empty browser: every saved item is back'+(lost.length?' — lost '+lost.join(' · '):''));
for(const [t,m] of [['vault','DSKEEP riff one'],['harmonizer','DSKEEP melody one'],['backing','DSKEEP track'],['notebook','DSKEEP note']]){await p.evaluate(t=>{const el=document.querySelector(`[data-tab="${t}"]`);el&&el.click()},t);await p.waitForTimeout(500);
 ok(await p.evaluate(([t,m])=>{const h=document.getElementById(t)||document.body;return h.textContent.includes(m)||[...h.querySelectorAll('option')].some(o=>o.textContent.includes(m))},[t,m]),`${t} shows “${m}” after the restore`)}
// 3. restoring into a browser that already has work never overwrites it
await p.evaluate(()=>{const v=JSON.parse(localStorage.getItem('guitarlab-vault-v1'));v.items[0].name='DSKEEP newer local riff';localStorage.setItem('guitarlab-vault-v1',JSON.stringify(v))});await p.reload();await p.waitForTimeout(1500);
await p.evaluate(()=>{const el=document.querySelector('[data-tab="settings"]');el&&el.click()});await p.waitForTimeout(400);
await p.setInputFiles('#studio-import-file',(process.env.GL_SHOTS||require('os').tmpdir())+'/bk.json');await p.waitForTimeout(600);await p.evaluate(()=>document.getElementById('confirm-action').click());await p.waitForTimeout(600);
ok(await p.evaluate(()=>localStorage.getItem('guitarlab-vault-v1').includes('DSKEEP newer local riff')),'restoring an older backup never overwrites what this browser already has');
console.log('ERRORS:',errs.length?errs.join(' | '):'none');await b.close()})();
