import os as _glos;GLROOT=_glos.environ.get('GL_ROOT') or _glos.path.dirname(_glos.path.dirname(_glos.path.abspath(__file__)))  # repo root, wherever it is cloned
# Data safety (29 Nov 2026, v73): the Settings backup now carries every saved thing, not only the guitarlab-* keys.
# Adds the gl-* keys (saved Backing band tracks, Practice library ticks, band settings, jam style) and the embedded tools'
# progress (Ear studio, Theory Quizzer, Key Chain). Restoring still only fills keys this browser does not have yet.
# Never exports API keys or tokens. Runs last.
p=GLROOT+'/current.html'
s=open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(a[:90],s.count(a));s=s.replace(a,b)
SAVE="/^(guitarlab[-_]|gl-|ear\\.(progress|melody|singtest|sounds|practice)|gooby\\.progress|keychain|fret-recall-scores)/i"
SECRET="/token|secret|credential|gemini|apikey|api-key|helper[-.]settings/i"
rep("/^guitarlab[-_]/i.test(k)&&!/key|token|secret|credential|gemini|helper-settings/i.test(k)){out[k]=localStorage.getItem(k);}",
    SAVE+".test(k)&&!"+SECRET+".test(k)){out[k]=localStorage.getItem(k);}")
# Restore: a key this browser lacks is filled in; a key it has keeps everything it has, and saved collections (riffs,
# progressions, melodies, versions, grips, recipes, phrases, bookmarks, tracks, chord shapes, tunings, favourites,
# practice ticks) gain the backup's items they do not already hold. Then the page reloads so no open page writes old state back.
rep("if(/^guitarlab[-_]/i.test(k)&&k!==KEY&&k!==RUNKEY&&!/key|token|secret|credential|gemini/i.test(k)&&typeof v==='string'&&!localStorage.getItem(k))localStorage.setItem(k,v);",
    "if("+SAVE+".test(k)&&k!==KEY&&k!==RUNKEY&&!"+SECRET+".test(k)&&typeof v==='string'){const cur=localStorage.getItem(k);if(!cur)localStorage.setItem(k,v);else{const m=glMergeSaved(k,cur,v);if(m)localStorage.setItem(k,m)}}")
rep("toast('Backup merged. Reload to activate any restored legacy lab material.')",
    "toast('Backup restored. Reloading so every page shows it…');Promise.resolve(W.glRestorePending&&W.glRestorePending()).catch(()=>{}).finally(()=>setTimeout(()=>{try{location.reload()}catch(e){}},1400))")
# Full backup as one .zip (2 Dec 2026, v82): the restore file + a readable tab of every riff + chord shapes as text + the
# backing recording (IndexedDB, never in the .json before) + README. Restore reads .zip or .json. Settings shows the last
# backup, how much is saved and whether the browser may clear it; persistent storage is requested.
rep("async function exportBackup(){try{const data={app:'Guitar Lab Studio',version:1,exported:new Date().toISOString(),studio:state,mastery:W.GuitarLabMastery?.getState(),legacy:legacyBackup()};await W.glSave(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),`guitar-lab-backup-${localDate(new Date())}.json`,'application/json');toast('Backup prepared. Keep it somewhere you can find again.');}",
    "async function exportBackup(){try{const data={app:'Guitar Lab Studio',version:1,exported:new Date().toISOString(),studio:state,mastery:W.GuitarLabMastery?.getState(),legacy:legacyBackup()};const zr=W.glSaveBackupZip?await W.glSaveBackupZip(data,localDate(new Date())):'unavailable';if(zr==='saved'){toast('Backup saved: one .zip with everything. Keep it somewhere safe, like a cloud folder.');try{renderSettings()}catch(e){}return}if(zr==='declined'){toast('Backup not saved.');return}await W.glSave(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),`guitar-lab-backup-${localDate(new Date())}.json`,'application/json');try{localStorage.setItem('gl-last-full-backup',new Date().toISOString())}catch(e){}toast('Backup prepared. Keep it somewhere you can find again.');try{renderSettings()}catch(e){}}")
rep("<p>Your skill map, milestones, skill journals, sessions, notes, goals and saved lab material are stored in this browser. Export a backup before moving devices or clearing browser data. API keys and other credentials are excluded.</p>",
    "<p>Everything you make (riffs, chord shapes, progressions, melodies, practice, notes and settings) saves in this browser as you work. Export full backup downloads all of it as one .zip, with a readable tab of every riff, your chord shapes as text and your backing recording. Restore takes that .zip (or an older .json backup) and adds what this browser does not have yet. API keys and other credentials are never included.</p>")
rep('<input type="file" id="studio-import-file" accept="application/json,.json" hidden>','<input type="file" id="studio-import-file" accept="application/json,.json,application/zip,.zip" hidden>')
rep("${storageOK?'Saving is available in this browser.':'Browser storage is currently unavailable. Export to keep your work.'}</div>",
    "${storageOK?'Everything saves in this browser as you work.':'Browser storage is currently unavailable. Export to keep your work.'}${W.glStoreInfoText?'<br>'+W.glStoreInfoText():''}</div>")
rep("if(file.size>25*1024*1024)throw Error('Choose a backup smaller than 25 MB.');const data=validBackup(JSON.parse(await file.text()));",
    "if(file.size>(/\\.zip$/i.test(file.name||'')?400:25)*1024*1024)throw Error('Choose a backup smaller than 25 MB.');const data=validBackup(W.glReadBackupFile?await W.glReadBackupFile(file):JSON.parse(await file.text()));")
rep("</body>","<script data-source=\"writing/recordings.js\">"+open(GLROOT+'/writing/recordings.js',encoding='utf-8').read()+"</script>\n<script data-source=\"assets/backup-zip.js\">"+open(GLROOT+'/safe/backup-zip.js',encoding='utf-8').read()+"</script>\n</body>")
MERGE=r"""/* backup restore: keep everything here, add the backup's saved items this browser does not have yet (29 Nov 2026) */
function glMergeSaved(k,cur,inc){let a,b;try{a=JSON.parse(cur);b=JSON.parse(inc)}catch(e){return null}
 const obj=o=>o&&typeof o==='object'&&!Array.isArray(o),sig=x=>x&&typeof x==='object'&&x.id!=null?'id:'+x.id:JSON.stringify(x);
 const uni=(x,y,f=sig)=>{if(!Array.isArray(x))return Array.isArray(y)?y:x;if(!Array.isArray(y))return x;const seen=new Set(x.map(f));return x.concat(y.filter(i=>{const s=f(i);if(seen.has(s))return false;seen.add(s);return true}))};
 const both=f=>obj(a)&&obj(b)?f():null,list=f=>Array.isArray(a)&&Array.isArray(b)?uni(a,b,f):null;
 const R={'guitarlab-writing-data-v1':()=>both(()=>{const o={...a,values:{...a.values}};for(const [k,v] of Object.entries(b.values||{}))o.values[k]=glMergeSaved(k,o.values[k],v)||o.values[k]||v;return o}),
  'guitarlab-home-progressions-v1':()=>both(()=>({...a,saved:uni(a.saved,b.saved,p=>JSON.stringify([(p&&p.atoms||[]).map(c=>[c.r,c.q,c.bass??null]),p&&p.key]))})),
  'gl-practice-v1':()=>both(()=>({...a,done:{...(obj(b.done)?b.done:{}),...(obj(a.done)?a.done:{})},star:{...(obj(b.star)?b.star:{}),...(obj(a.star)?a.star:{})}})),
  'guitarlab-vault-v1':()=>both(()=>({...a,items:uni(a.items,b.items)})),
  'guitarlab-hmap-v1':()=>both(()=>({...a,bookmarks:uni(a.bookmarks,b.bookmarks)})),
  'gl-backing-tracks-v1':()=>both(()=>({...b,...a})),
  'guitarlab-backing-library-v1':()=>both(()=>({...a,favourites:uni(a.favourites,b.favourites)})),
  'guitarlab-voicings-v1':()=>both(()=>{const o={...a};for(const [ck,l] of Object.entries(b))o[ck]=uni(a[ck]||[],l);return o}),
  'guitarlab-hz-versions':()=>list(v=>v&&v.name+'|'+v.at),
  'guitarlab-chord-types-v1':()=>both(()=>({...b,...a})),
  /* Fret Recall: your scores from the backup join the ones here (13 Dec 2026) */
  'fret-recall-scores':()=>list(r=>r&&r.t),
  'guitarlab-riff-kept-v1':()=>both(()=>{const o={...a};for(const [r,l] of Object.entries(b))o[r]=uni(Array.isArray(a[r])?a[r]:[],l,x=>x&&x.k);return o}),
  /* Grooves: your own grooves from the backup join the ones here, and each groove keeps its best tempo (18 Dec 2026) */
  'guitarlab-grooves-v1':()=>both(()=>{const ba=obj(a.best)?a.best:{},bb=obj(b.best)?b.best:{},best={...bb,...ba};for(const [id,v] of Object.entries(bb))if(+v>(+ba[id]||0))best[id]=v;return {...a,mine:uni(Array.isArray(a.mine)?a.mine:[],Array.isArray(b.mine)?b.mine:[]),best}}),
  /* Lick library: licks marked as learned in the backup join the ones here (18 Dec 2026) */
  'guitarlab-licks-v1':()=>both(()=>({...a,got:{...(obj(b.got)?b.got:{}),...(obj(a.got)?a.got:{})}})),
  /* Theory Quizzer: your own modes from the backup join the ones here (Dec 2026) */
  'gooby.progress.v1':()=>both(()=>obj(b.settings)&&Array.isArray(b.settings.modes)&&b.settings.modes.length?{...a,settings:{...(obj(a.settings)?a.settings:{}),modes:uni(obj(a.settings)&&Array.isArray(a.settings.modes)?a.settings.modes:[],b.settings.modes)}}:a)};
 for(const k2 of ['guitarlab-hz-saves','guitarlab-fill-grips-v1','guitarlab-fill-recipes-v1','guitarlab-pro-phrases-v1','guitarlab-tunings'])R[k2]=()=>list();
 const f=R[k];if(!f)return null;const m=f();if(m==null)return null;const out=JSON.stringify(m);return out===cur?null:out}
"""
rep("async function prepareImport(file){",MERGE+"async function prepareImport(file){")
open(p,'w',encoding='utf-8').write(s)
print('safe ok',len(s))
