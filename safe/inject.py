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
SAVE="/^(guitarlab[-_]|gl-|ear\\.(progress|melody|singtest|sounds)|gooby\\.progress|keychain)/i"
SECRET="/token|secret|credential|gemini|apikey|api-key|helper[-.]settings/i"
rep("/^guitarlab[-_]/i.test(k)&&!/key|token|secret|credential|gemini|helper-settings/i.test(k)){out[k]=localStorage.getItem(k);}",
    SAVE+".test(k)&&!"+SECRET+".test(k)){out[k]=localStorage.getItem(k);}")
# Restore: a key this browser lacks is filled in; a key it has keeps everything it has, and saved collections (riffs,
# progressions, melodies, versions, grips, recipes, phrases, bookmarks, tracks, chord shapes, tunings, favourites,
# practice ticks) gain the backup's items they do not already hold. Then the page reloads so no open page writes old state back.
rep("if(/^guitarlab[-_]/i.test(k)&&k!==KEY&&k!==RUNKEY&&!/key|token|secret|credential|gemini/i.test(k)&&typeof v==='string'&&!localStorage.getItem(k))localStorage.setItem(k,v);",
    "if("+SAVE+".test(k)&&k!==KEY&&k!==RUNKEY&&!"+SECRET+".test(k)&&typeof v==='string'){const cur=localStorage.getItem(k);if(!cur)localStorage.setItem(k,v);else{const m=glMergeSaved(k,cur,v);if(m)localStorage.setItem(k,m)}}")
rep("toast('Backup merged. Reload to activate any restored legacy lab material.')",
    "toast('Backup restored. Reloading so every page shows it…');setTimeout(()=>{try{location.reload()}catch(e){}},1400)")
MERGE=r"""/* backup restore: keep everything here, add the backup's saved items this browser does not have yet (29 Nov 2026) */
function glMergeSaved(k,cur,inc){let a,b;try{a=JSON.parse(cur);b=JSON.parse(inc)}catch(e){return null}
 const obj=o=>o&&typeof o==='object'&&!Array.isArray(o),sig=x=>x&&typeof x==='object'&&x.id!=null?'id:'+x.id:JSON.stringify(x);
 const uni=(x,y,f=sig)=>{if(!Array.isArray(x))return Array.isArray(y)?y:x;if(!Array.isArray(y))return x;const seen=new Set(x.map(f));return x.concat(y.filter(i=>{const s=f(i);if(seen.has(s))return false;seen.add(s);return true}))};
 const both=f=>obj(a)&&obj(b)?f():null,list=f=>Array.isArray(a)&&Array.isArray(b)?uni(a,b,f):null;
 const R={'guitarlab-home-progressions-v1':()=>both(()=>({...a,saved:uni(a.saved,b.saved,p=>JSON.stringify([(p&&p.atoms||[]).map(c=>[c.r,c.q,c.bass??null]),p&&p.key]))})),
  'gl-practice-v1':()=>both(()=>({...a,done:{...(obj(b.done)?b.done:{}),...(obj(a.done)?a.done:{})},star:{...(obj(b.star)?b.star:{}),...(obj(a.star)?a.star:{})}})),
  'guitarlab-vault-v1':()=>both(()=>({...a,items:uni(a.items,b.items)})),
  'guitarlab-hmap-v1':()=>both(()=>({...a,bookmarks:uni(a.bookmarks,b.bookmarks)})),
  'gl-backing-tracks-v1':()=>both(()=>({...b,...a})),
  'guitarlab-backing-library-v1':()=>both(()=>({...a,favourites:uni(a.favourites,b.favourites)})),
  'guitarlab-voicings-v1':()=>both(()=>{const o={...a};for(const [ck,l] of Object.entries(b))o[ck]=uni(a[ck]||[],l);return o}),
  'guitarlab-hz-versions':()=>list(v=>v&&v.name+'|'+v.at),
  'guitarlab-chord-types-v1':()=>both(()=>({...b,...a})),
  'guitarlab-riff-kept-v1':()=>both(()=>{const o={...a};for(const [r,l] of Object.entries(b))o[r]=uni(Array.isArray(a[r])?a[r]:[],l,x=>x&&x.k);return o})};
 for(const k2 of ['guitarlab-hz-saves','guitarlab-fill-grips-v1','guitarlab-fill-recipes-v1','guitarlab-pro-phrases-v1','guitarlab-tunings'])R[k2]=()=>list();
 const f=R[k];if(!f)return null;const m=f();if(m==null)return null;const out=JSON.stringify(m);return out===cur?null:out}
"""
rep("async function prepareImport(file){",MERGE+"async function prepareImport(file){")
open(p,'w',encoding='utf-8').write(s)
print('safe ok',len(s))
