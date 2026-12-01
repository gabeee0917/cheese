import os as _glos;GLROOT=_glos.environ.get('GL_ROOT') or _glos.path.dirname(_glos.path.dirname(_glos.path.abspath(__file__)))  # repo root, wherever it is cloned
# Fingerpicking & arpeggios (22 Nov 2026): the shared picking engine and its styles.
# Runs last (after apps/inject.py). The pages that use it (progressions.js, songflow.js, legacy-4.js, vault-text.js)
# carry their own hooks; this only puts the engine and its styles in the page.
p=GLROOT+'/current.html'
P=GLROOT+'/pick/'
s=open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(a[:90],s.count(a));s=s.replace(a,b)
rd=lambda f:open(P+f,encoding='utf-8').read()
rep('<style data-source="assets/studio.css">','<style data-source="assets/picking.css">\n'+rd('picking.css')+'\n</style>\n<style data-source="assets/studio.css">')
rep('<script data-source="assets/fill-composer.js">','<script data-source="assets/picking.js">\n'+rd('picking.js')+'\n</script>\n<script data-source="assets/fill-composer.js">')
open(p,'w',encoding='utf-8').write(s)
print('pick ok',len(s))
