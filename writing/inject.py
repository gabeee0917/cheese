"""Bundle the imported writing edition and its bridge after the shared build."""
from pathlib import Path
import json
import os
import re

ROOT = Path(os.environ.get('GL_ROOT') or Path(__file__).resolve().parent.parent)
HERE = ROOT / 'writing'


def read(name):
    return (HERE / name).read_text(encoding='utf-8')


def script(name, text):
    return '<script data-source="' + name + '">' + re.sub(r'</script', r'<\\/script', text, flags=re.I) + '</script>'


page = (ROOT / 'current.html').read_text(encoding='utf-8')
source = read('index.html')
source = re.sub(r'<link rel="stylesheet" href="([^"]+)">',
                lambda m: '<style data-source="' + m[1] + '">' + read(m[1]) + '</style>', source)
# The writing frame is same-origin with the shared page, so the two biggest assets (the guitar samples and the
# embedded training tools, both copies of what the shared page already carries) come from the parent instead of
# being embedded twice. This keeps the page under the 16 MB limit of the claude.ai copy (Claude, 7 Dec 2026).
SHARED = {'assets/legacy-10.js': 'window.GL_BAND=window.parent&&window.parent!==window&&window.parent.GL_BAND;',
          'assets/embedded-tools.js': 'window.GL_APP_SRC=Object.assign({},window.parent&&window.parent!==window&&window.parent.GL_APP_SRC);'}
source = re.sub(r'<script src="([^"]+)"></script>',
                lambda m: script(m[1], SHARED.get(m[1]) or read(m[1])), source)
# Each embedded training tool shares the writing frame storage, rather than its
# parent edition's browser storage. App data stays in the full backup.
nested = """if(window.GuitarLabWritingChild&&window.GL_APP_SRC){
 const bridge='<script>Object.defineProperty(window,\"localStorage\",{value:window.parent.localStorage});<'+ '/script>';
 for(const key of Object.keys(window.GL_APP_SRC))window.GL_APP_SRC[key]=window.GL_APP_SRC[key].replace('<head>','<head>'+bridge);
}"""
source = source.replace('<script data-source="assets/embedded-tools-host.js">',
                        script('writing-embedded-storage', nested) + '<script data-source="assets/embedded-tools-host.js">', 1)
# Opening a backup inside the companion uses the shared, collision-safe restore.
source = source.replace('async function exportBackup(){try{const data=', 'async function exportBackup(){if(window.parent!==window&&window.parent.GuitarLabWriting)return window.parent.GuitarLabStudio.exportBackup();try{const data=', 1)
needle = 'async function prepareImport(file){'
assert source.count(needle) == 1
source = source.replace(needle, needle + "if(window.GuitarLabWritingChild){window.parent.GuitarLabWriting.close();window.parent.GLSharedRestore(file);return;}")

# Put the merge helper before the shared Studio closes over prepareImport.
anchor = '<script data-source="assets/studio.js">'
assert page.count(anchor) == 1
page = page.replace(anchor, script('writing/shared-data.js', read('shared-data.js')) + anchor)
# Preserve raw stored documents as well as the readable, validated summaries.
backup_fields = 'legacy:legacyBackup()};const zr='
assert page.count(backup_fields) == 1
page = page.replace(backup_fields, 'legacy:legacyBackup(),rawStorage:W.GuitarLabSharedData.snapshot(localStorage)};const zr=')
begin = page.index('function glMergeSaved(')
end = page.index('async function prepareImport(file){', begin)
page = page[:begin] + "function glMergeSaved(k,a,b){return W.GuitarLabSharedData.mergeValue(k,a,b);}\n" + page[end:]
begin = page.index('async function prepareImport(file){')
end = page.index('let pendingImport=null;', begin)
restore = """async function prepareImport(file){
 if(!file)return;
 try{
  if(file.size>(/\\.zip$/i.test(file.name||'')?400:50)*1024*1024)throw Error('Choose a smaller full backup.');
  const data=validBackup(W.glReadBackupFile?await W.glReadBackupFile(file):JSON.parse(await file.text()));
  const plan=W.GuitarLabSharedData.planBackup(localStorage,data);
  showConfirm('Merge this full backup?',plan.collections+' saved collections have additions. Different work sharing an ID becomes an imported copy. Existing preferences stay selected. Both editions are included in future full backups.',()=>{
   try{
    W.GuitarLabSharedData.commit(localStorage,plan);
    /* the Skill map saves what it holds in memory when the page reloads: hand it the restored records too (Claude, 7 Dec 2026) */
    try{const m=plan.writes.find(r=>r.key==='guitarlab-mastery-v1');if(m&&W.GuitarLabMastery&&W.GuitarLabMastery.merge)W.GuitarLabMastery.merge(JSON.parse(m.next));}catch(e){}
    toast('Saved work merged. Reloading the shared lab…');
    Promise.resolve(W.glRestorePending&&W.glRestorePending()).then(()=>setTimeout(()=>location.reload(),500)).catch(e=>toast('Saved work was merged. '+e.message));
   }catch(e){toast(e.message||'The backup could not be saved.');}
  },'Restore & merge');
 }catch(e){toast(e.message||'That file could not be read.');}
}
W.GLSharedRestore=prepareImport;
"""
page = page[:begin] + restore + page[end:]

payload = json.dumps(source, ensure_ascii=False).replace('</', '<\\/')
addition = '<style data-source="writing/host.css">' + read('host.css') + '</style>'
addition += '<script id="writing-source" type="application/json">' + payload + '</script>'
addition += script('writing/host.js', read('host.js'))
page = page.replace('</body>', addition + '</body>')
(ROOT / 'current.html').write_text(page, encoding='utf-8')
print('writing ok', len(page))
