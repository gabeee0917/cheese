import os as _glos;GLROOT=_glos.environ.get('GL_ROOT') or _glos.path.dirname(_glos.path.dirname(_glos.path.abspath(__file__)))  # repo root, wherever it is cloned
# ↺ Reset (25 Nov 2026): the shared reset button and the resets for pages without their own hook. Runs last.
p=GLROOT+'/current.html'
P=GLROOT+'/reset/'
s=open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(a[:90],s.count(a));s=s.replace(a,b)
rd=lambda f:open(P+f,encoding='utf-8').read()
rep('<style data-source="assets/studio.css">','<style data-source="assets/reset.css">\n'+rd('reset.css')+'\n</style>\n<style data-source="assets/studio.css">')
rep('</body>','<script data-source="assets/reset.js">\n'+rd('reset.js')+'\n</script>\n</body>')
open(p,'w',encoding='utf-8').write(s)
print('reset ok',len(s))
