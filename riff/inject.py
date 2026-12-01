import os as _glos;GLROOT=_glos.environ.get('GL_ROOT') or _glos.path.dirname(_glos.path.dirname(_glos.path.abspath(__file__)))  # repo root, wherever it is cloned
# Riff tools (23 Nov 2026, v65): turn a Riff Vault riff into a fingerpicked section; build a progression around a riff.
# Runs last (after pick/inject.py). The Riff Vault editor and the Progression generator carry their own hooks.
p=GLROOT+'/current.html'
P=GLROOT+'/riff/'
s=open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(a[:90],s.count(a));s=s.replace(a,b)
rd=lambda f:open(P+f,encoding='utf-8').read()
rep('<style data-source="assets/studio.css">','<style data-source="assets/riff.css">\n'+rd('riff.css')+'\n</style>\n<style data-source="assets/studio.css">')
rep('<script data-source="assets/fill-composer.js">','<script data-source="assets/riff-tools.js">\n'+rd('riff-tools.js')+'\n</script>\n<script data-source="assets/riff-develop.js">\n'+rd('develop.js')+'\n</script>\n<script data-source="assets/fill-composer.js">')
open(p,'w',encoding='utf-8').write(s)
print('riff ok',len(s))
