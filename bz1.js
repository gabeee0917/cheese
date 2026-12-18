// bz1 — v82 full backup as one .zip: Settings → Export full backup downloads a .zip (restore file + a readable tab of every
// riff + chord shapes as text + the backing recording + README); Restore takes the .zip (also one re-zipped by Windows) or an
// old .json, in an empty browser, and everything comes back. Settings shows the last backup and how much is saved. 1440 + 390.
const {chromium}=require('playwright');const fs=require('fs');const {execFileSync}=require('child_process');const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);
const OUT=(process.env.GL_SHOTS||require('os').tmpdir());const seed=JSON.parse(fs.readFileSync(__dirname+'/ds-seed.json','utf8'));
const url='file://'+__dirname+'/current.html';
(async()=>{const b=await chromium.launch();const errs=[];
const open=async(w,h,seedIt)=>{const ctx=await b.newContext({viewport:{width:w,height:h},acceptDownloads:true});const p=await ctx.newPage();p.on('pageerror',e=>errs.push('PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/file:|net::/.test(m.text()))errs.push('console '+m.text().slice(0,160))});
 if(seedIt)await ctx.addInitScript(seed=>{if(!sessionStorage.getItem('bzSeeded')){localStorage.clear();for(const [k,v] of Object.entries(seed))localStorage.setItem(k,v);sessionStorage.setItem('bzSeeded','1')}},seed);
 await p.goto(url);await p.waitForTimeout(1800);return {ctx,p}};
const settings=async p=>{await p.evaluate(()=>{const el=document.querySelector('[data-tab="settings"]');el&&el.click()});await p.waitForTimeout(500)};
// 1 · a browser full of work + a backing recording: export
let {ctx,p}=await open(1440,900,true);
await p.evaluate(()=>new Promise(res=>{const r=indexedDB.open('guitarlab-hz-backing',1);r.onupgradeneeded=()=>r.result.createObjectStore('t');r.onsuccess=()=>{const db=r.result,tx=db.transaction('t','readwrite');tx.objectStore('t').put({name:'my take.wav',type:'audio/wav',bytes:new Uint8Array([82,73,70,70,1,2,3,4,5,6,7,8,9]).buffer},'cur');tx.oncomplete=()=>{db.close();res()}}}));
await settings(p);
const before=await p.evaluate(()=>document.getElementById('data-message').innerHTML);
ok(/No full backup from this browser yet/.test(before)&&/Saved here: .* MB of the roughly 5 MB/.test(before),'Settings → Keep a copy says no backup yet and how much is saved');
const [dl]=await Promise.all([p.waitForEvent('download'),p.click('#studio-export')]);
const zipPath=OUT+'/bz-backup.zip';await dl.saveAs(zipPath);await p.waitForTimeout(500);
ok(/^guitar-lab-backup-\d{4}-\d\d-\d\d\.zip$/.test(dl.suggestedFilename()),'Export full backup downloads '+dl.suggestedFilename());
const py=`import zipfile,json,sys\nz=zipfile.ZipFile(sys.argv[1]);bad=z.testzip();names=z.namelist();d=json.loads(z.read('guitar-lab-backup.json'));tabs=[n for n in names if n.startswith('riffs/')];t=z.read(tabs[0]).decode() if tabs else '';\nprint(json.dumps({'bad':bad,'names':names,'legacy':len(d.get('legacy',{})),'tab':t[:400],'shapes':z.read('chord-shapes.txt').decode()[:300] if 'chord-shapes.txt' in names else '','rec':len(z.read('recordings/my take.wav')) if 'recordings/my take.wav' in names else 0}))`;
const z=JSON.parse(execFileSync('python3',['-c',py,zipPath]).toString());
ok(z.bad===null&&z.names.includes('guitar-lab-backup.json')&&z.names.includes('README.txt'),`the .zip is valid (every file checks out): ${z.names.length} files`);
const nRiffs=JSON.parse(seed['guitarlab-vault-v1']).items.length;
ok(z.names.filter(n=>n.startsWith('riffs/')).length===nRiffs&&/B\|[-0-9]/.test(z.tab)&&/Tempo/.test(z.tab)&&/DSKEEP/.test(z.tab),`a readable tab for each of the ${nRiffs} riffs:\n${z.tab.split('\n').slice(0,9).map(l=>'      '+l).join('\n')}`);
ok(/DSKEEP Cmaj7 shape|DSKEEP Eadd4 open/.test(z.shapes)&&/Eadd4/.test(z.shapes),`chord shapes as text:\n${z.shapes.split('\n').slice(0,6).map(l=>'      '+l).join('\n')}`);
ok(z.rec===13,'the backing recording is inside (recordings/my take.wav)');
const after=await p.evaluate(()=>document.getElementById('data-message').innerHTML);ok(/Last full backup from this browser: .*\(today\)/.test(after),'Settings now shows the last full backup: today');
await ctx.close();
// 2 · an empty browser: restore the .zip
const restore=async(file,label)=>{const o=await open(1440,900,false);await settings(o.p);await o.p.setInputFiles('#studio-import-file',file);await o.p.locator('#confirm-dialog[open]').waitFor();
 const q=await o.p.evaluate(()=>document.getElementById('confirm-text')?.textContent||'');
 await Promise.all([o.p.waitForEvent('load'),o.p.locator('#confirm-action').click()]);
 const st=await o.p.evaluate(()=>new Promise(res=>{const o={};for(const k of Object.keys(localStorage))o[k]=localStorage.getItem(k);const r=indexedDB.open('guitarlab-hz-backing',1);r.onupgradeneeded=()=>r.result.createObjectStore('t');r.onsuccess=()=>{const db=r.result;const g=db.transaction('t').objectStore('t').get('cur');g.onsuccess=()=>{res({ls:o,rec:g.result?{name:g.result.name,n:g.result.bytes.byteLength}:null});db.close()}}}));
 const lost=[];for(const k of Object.keys(seed).filter(k=>!/gemini|zz-not|guitarlab-last-tab|guitarlab-view/.test(k)))for(const m of new Set((seed[k].match(/DSKEEP[^"\\]*/g)||[])))if(!(st.ls[k]||'').includes(m))lost.push(k+': '+m);
 ok(/Restore this backup/.test(await o.p.evaluate(()=>document.getElementById('confirm-title')?.textContent||'Restore this backup'))&&q.length>0&&!lost.length,`${label}: every saved item is back${lost.length?' — lost '+lost.slice(0,4).join(' · '):''}`);
 await o.ctx.close();return st};
const s1=await restore(zipPath,'restore the .zip in an empty browser');ok(s1.rec&&s1.rec.name==='my take.wav'&&s1.rec.n===13,'… and the backing recording is back too');
// re-zipped by the computer (deflate), and an old .json
const rz=OUT+'/bz-rezipped.zip';execFileSync('python3',['-c',`import zipfile,sys\na=zipfile.ZipFile(sys.argv[1]);b=zipfile.ZipFile(sys.argv[2],'w',zipfile.ZIP_DEFLATED)\nfor n in a.namelist():b.writestr('Guitar Lab backup/'+n,a.read(n))\nb.close()`,zipPath,rz]);
const s2=await restore(rz,'a .zip re-made by Windows (compressed, inside a folder)');ok(s2.rec&&s2.rec.n===13,'… recording back from the re-made .zip');
const js=OUT+'/bz-old.json';execFileSync('python3',['-c',`import zipfile,sys\nopen(sys.argv[2],'wb').write(zipfile.ZipFile(sys.argv[1]).read('guitar-lab-backup.json'))`,zipPath,js]);
await restore(js,'an old .json backup still restores');
// 3 · phone: Keep a copy reads well, no sideways scroll
({ctx,p}=await open(390,844,true));await settings(p);
await p.evaluate(()=>document.getElementById('studio-export').scrollIntoView({block:'center'}));await p.waitForTimeout(300);
ok(!await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),'phone: Settings has no sideways scroll');await p.screenshot({path:OUT+'/bz1-m.png'});await ctx.close();
console.log('ERRORS:',errs.length?errs.join(' | '):'none');await b.close()})();
