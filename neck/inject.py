import os as _glos;GLROOT=_glos.environ.get('GL_ROOT') or _glos.path.dirname(_glos.path.dirname(_glos.path.abspath(__file__)))  # repo root, wherever it is cloned
# Real neck look for the Fretboard Explorer (13 Dec 2026, Maddie): a black ebony neck with frets, a nut, inlays, real string
# gauges, a 3D tilt and glowing note beads, on the same buttons, so every tap and analysis works as before. Setting only.
import os
D=os.path.dirname(os.path.abspath(__file__))
p=GLROOT+'/current.html'
s=open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(a[:90],s.count(a));s=s.replace(a,b)
# fret widths narrow up the neck (half the real taper, so the high frets stay easy to tap)
w=[round(76*2**(-(f-1)/24)) for f in range(1,25)]
Z=lambda px:f'calc({px}px * var(--nkZ,1))'  # − + zoom scales the frets
css=open(D+'/neck.css',encoding='utf-8').read().replace('@COLS@','40px '+Z(56)+' '+' '.join(Z(x) for x in w)).replace('min-width:@MINW@px','min-width:calc(54px + '+str(56+sum(w))+'px * var(--nkZ,1))')
# rows (high e on top in the markup), string gauges and windings, inlays between the strings
G={0:3.6,1:3.0,2:2.5,3:1.9,4:1.4,5:1.1}
plain='linear-gradient(180deg,#7d7d7d,#f7f7f7 38%,#c9c9c9 62%,#5f5f5f)'
wound='repeating-linear-gradient(90deg,#c7b48c 0 1px,#7a6847 1px 2px)'
gloss='linear-gradient(180deg,rgba(0,0,0,.35),rgba(255,255,255,.55) 38%,rgba(255,255,255,.1) 62%,rgba(0,0,0,.45))'
for st in range(6):
    sel=f'#fretExplorer .rn-real [data-fx-point^="{st}:"]'
    css+=f'\n{sel}{{--nkRow:{5-st};--nkG:{G[st]}px;--nkStr:{wound if st<=2 else plain};'+(f'--nkStr2:{gloss}' if st<=2 else '')+'}'
pearl='radial-gradient(circle at 50% {y},#fbf8f1 0,#ebe5d8 3px,#d2cab8 6px,#ada593 8px,rgba(0,0,0,.4) 9px,transparent 10.5px)'
def inlay(st,f,y):
    return f'\n#fretExplorer .rn-real [data-fx-point="{st}:{f}"]{{--nkInlay:{pearl.format(y=y)}}}'
for f in [3,5,7,9,15,17,19,21]:
    css+=inlay(3,f,'100%')+inlay(2,f,'0%')
for f in [12,24]:
    css+=inlay(4,f,'100%')+inlay(3,f,'0%')+inlay(2,f,'100%')+inlay(1,f,'0%')
# the binding along both edges of the board
css+='\n#fretExplorer .rn-real [data-fx-point^="5:"]{box-shadow:inset 0 2px 0 #d9ceb2,inset 0 3px 0 rgba(0,0,0,.5)}#fretExplorer .rn-real [data-fx-point^="0:"]{box-shadow:inset 0 -2px 0 #d9ceb2,inset 0 -3px 0 rgba(0,0,0,.5)}'
css+='\n#fretExplorer .rn-real [data-fx-point^="5:"]:hover{box-shadow:inset 0 2px 0 #d9ceb2,inset 0 3px 0 rgba(0,0,0,.5)}#fretExplorer .rn-real [data-fx-point^="0:"]:hover{box-shadow:inset 0 -2px 0 #d9ceb2,inset 0 -3px 0 rgba(0,0,0,.5)}'
js=open(D+'/neck.js',encoding='utf-8').read()
# site search finds it
rep("fretExplorer:'fretboard explorer note inspector relationships combinations interval chords scale catalogue learn shape'","fretExplorer:'fretboard explorer note inspector relationships combinations interval chords scale catalogue learn shape real neck guitar neck 3d ebony fretboard without my guitar'")
# notes the Explorer plays go through the neck's sound (volume, let ring, tone, echo, reverb); the shared guitar engine
# gains an optional output (old callers unchanged). The writing studio copy, added later in the build, keeps its own.
rep("function pluck(midi,at,duration=.85,gain=.34){","function pluck(midi,at,duration=.85,gain=.34,dest){")
rep("source.connect(amp).connect(audioCtx.destination);source.start(t);source.stop(t+duration+1.3);return source}","source.connect(amp).connect(dest||audioCtx.destination);source.start(t);source.stop(t+duration+1.3);return source}")
rep("notes.forEach((m,i)=>W.GuitarLabCore.pluck(m,t+(arp?i*.26:i*.018),1.2,.22))","notes.forEach((m,i)=>(W.GuitarLabNeckLook?.pluck||W.GuitarLabCore.pluck)(m,t+(arp?i*.26:i*.018),1.2,.22))")
rep("el.querySelector('.fx-neck-scroll').scrollLeft=neckScroll;","el.querySelector('.fx-neck-scroll').scrollLeft=neckScroll;W.GuitarLabNeckLook?.after?.(el);")
# the Explorer draws the look and its switches on every render
rep('<div class="fx-neck-scroll"><div class="fx-neck">','${W.GuitarLabNeckLook?W.GuitarLabNeckLook.bar():\'\'}<div class="fx-neck-scroll ${W.GuitarLabNeckLook?W.GuitarLabNeckLook.cls():\'\'}"><div class="fx-neck">')
rep('</body>','<style data-source="neck/neck.css">\n'+css+'\n</style>\n<script data-source="neck/neck.js">\n'+js+'\n</script>\n</body>')
open(p,'w',encoding='utf-8').write(s)
print('neck ok',len(s))
