import os as _glos;GLROOT=_glos.environ.get('GL_ROOT') or _glos.path.dirname(_glos.path.dirname(_glos.path.abspath(__file__)))  # repo root, wherever it is cloned
"""Embed Helvetica (Maddie's font files) for every letter on the site, plus a tiny symbol font (DejaVu, free licence) for the music symbols and arrows Helvetica doesn't have."""
import base64,io,re
from fontTools.ttLib import TTFont
from fontTools import subset
F=GLROOT+'/font/'
def woff2(path,unicodes=None,text=None):
    f=TTFont(path);o=subset.Options();o.flavor='woff2';o.layout_features=['*'];o.name_IDs=['*'];o.notdef_outline=True;o.glyph_names=False;o.hinting=True
    sub=subset.Subsetter(o)
    if unicodes:sub.populate(unicodes=unicodes)
    if text:sub.populate(text=text)
    sub.subset(f);b=io.BytesIO();f.flavor='woff2';f.save(b);return base64.b64encode(b.getvalue()).decode()
def mono(path):
    """Helvetica letterforms on a fixed grid, so ASCII tabs keep their columns."""
    from fontTools.pens.ttGlyphPen import TTGlyphPen
    from fontTools.pens.transformPen import TransformPen
    f=TTFont(path);o=subset.Options();o.layout_features=[];o.hinting=False;o.notdef_outline=True;o.glyph_names=True;o.name_IDs=['*']
    sub=subset.Subsetter(o);sub.populate(unicodes=list(range(0x20,0x7F))+[0xA0,0xB7,0xB0,0x2013,0x2014,0x2019,0x201C,0x201D,0x2022,0x2026]);sub.subset(f)
    W=f['hmtx'][f.getBestCmap()[ord('0')]][0];gs=f.getGlyphSet();glyf=f['glyf']
    for name in f.getGlyphOrder():
        adv,_=f['hmtx'][name];sc=min(1,W*.9/adv) if adv else 1;dx=(W-adv*sc)/2
        pen=TTGlyphPen(None);gs[name].draw(TransformPen(pen,(sc,0,0,1,dx,0)));g=pen.glyph();glyf[name]=g;g.recalcBounds(glyf)
        f['hmtx'][name]=(W,getattr(g,'xMin',0) or 0)
    for t in ('kern','GPOS','hdmx','LTSH','VDMX'):
        if t in f:del f[t]
    f['post'].isFixedPitch=1;f['hhea'].advanceWidthMax=W;f['OS/2'].xAvgCharWidth=W
    b=io.BytesIO();f.flavor='woff2';f.save(b);return base64.b64encode(b.getvalue()).decode()
R=[]
for a,b in [(0x20,0x24F),(0x300,0x36F),(0x370,0x3FF),(0x2000,0x206F),(0x20A0,0x20CF),(0x2100,0x214F),(0x2150,0x218F),(0x2190,0x21FF),(0x2200,0x22FF),(0x25A0,0x25FF),(0xFB00,0xFB06)]:R+=range(a,b+1)
faces=[('Helvetica.ttf',400,'normal'),('Helvetica-Bold.ttf',700,'normal'),('Helvetica-Oblique.ttf',400,'italic'),('Helvetica-BoldOblique.ttf',700,'italic')]
css=[]
for fn,w,st in faces:
    css.append(f"@font-face{{font-family:GLHelvetica;src:url(data:font/woff2;base64,{woff2(F+fn,unicodes=R)}) format('woff2');font-weight:{'100 599' if w==400 else '600 1000'};font-style:{st};font-display:block}}")
SYM='⅓⅔⅙⅛←↑→↓↔↕↗↘↳↶↷↻⇄≡⊓⋯⌂⌘■▴▶▷▸▾◀○★☆♩♫♭♯⚙✓✕✗✚✦✱⟲●◆▲▼♪♬⏸⏵↺↩⇧⌥⌫✎✚＋'
css.append(f"@font-face{{font-family:GLSymbols;src:url(data:font/woff2;base64,{woff2('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',text=SYM)}) format('woff2');font-weight:100 599;font-display:block}}")
css.append(f"@font-face{{font-family:GLSymbols;src:url(data:font/woff2;base64,{woff2('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',text=SYM)}) format('woff2');font-weight:600 1000;font-display:block}}")
css.append(f"@font-face{{font-family:GLSymbols2;src:url(data:font/woff2;base64,{woff2('/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf',text='⤢')}) format('woff2');font-display:block}}")
css.append(f"@font-face{{font-family:GLHelveticaMono;src:url(data:font/woff2;base64,{mono(F+'Helvetica.ttf')}) format('woff2');font-weight:100 599;font-display:block}}")
css.append(f"@font-face{{font-family:GLHelveticaMono;src:url(data:font/woff2;base64,{mono(F+'Helvetica-Bold.ttf')}) format('woff2');font-weight:600 1000;font-display:block}}")
STACK="GLHelvetica,GLSymbols,GLSymbols2,Helvetica,Arial,sans-serif"
MONO="GLHelveticaMono,GLHelvetica,GLSymbols,GLSymbols2,Helvetica,Arial,sans-serif"
css.append(":root{--gl-font:"+STACK+";--gl-mono:"+MONO+"}")
open(F+'fonts.css','w').write('\n'.join(css))
open(F+'stacks.txt','w').write(STACK+'\n'+MONO)
print('css bytes',sum(len(c) for c in css))
