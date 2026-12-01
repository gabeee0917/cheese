import os as _glos;GLROOT=_glos.environ.get('GL_ROOT') or _glos.path.dirname(_glos.path.dirname(_glos.path.abspath(__file__)))  # repo root, wherever it is cloned
"""Helvetica on every letter of Guitar Lab.

Run after harm/inject.py. It
 1. points every font list in the page (CSS, inline styles, SVG attributes, canvas text) at GLHelvetica,
    and every monospaced list at GLHelveticaMono (Helvetica letterforms on a fixed grid, so ASCII tabs keep their columns),
 2. adds the embedded fonts (font/fonts.css) plus override rules last in <head>,
 3. patches canvas text and the picture exports so they use the same fonts.
"""
import re
P = GLROOT+'/current.html'
F = GLROOT+'/font/'
s = open(P, encoding='utf-8').read()
assert 'data-source="assets/fonts.css"' not in s, 'fonts already injected'
STACK, MONO = open(F + 'stacks.txt').read().split('\n')[:2]
FAM = re.compile(r'serif|sans-serif|monospace|system-ui|Georgia|Helvetica|Inter|Arial|Menlo|Segoe|apple-system|ui-rounded', re.I)

def pick(v):
    return MONO if re.search(r'monospace|Mono|Menlo|Consolas', v) else STACK

n = {'vars': 0, 'family': 0, 'short': 0, 'canvas': 0, 'attr': 0, 'plus': 0}
# 1a. the site's own font variables
def var(m):
    n['vars'] += 1
    return m.group(1) + STACK
s = re.sub(r'(--font(?:-round)?:)\s*[^;}]+', var, s)
# 1b. font-family declarations (CSS + inline styles in JS strings)
def fam(m):
    v = m.group(2)
    if not FAM.search(v) or v.strip().startswith(('var(', 'inherit')):
        return m.group(0)
    n['family'] += 1
    return m.group(1) + pick(v)
s = re.sub(r'(font-family:\s*)([^;}"\'`!]+)', fam, s)
# 1c. font shorthands: keep style/weight/size, swap the families
def short(m):
    v = m.group(2)
    mm = re.match(r'(.*?\d(?:px|pt|em|rem|%)(?:/[\d.]+(?:px|em|rem|%)?)?\s+)(.+)$', v)
    if not mm or not FAM.search(mm.group(2)):
        return m.group(0)
    n['short'] += 1
    return m.group(1) + mm.group(1) + pick(mm.group(2))
s = re.sub(r'((?<![-\w])font:\s*)([^;}"\'`!]+)', short, s)
# 1d. canvas text set in script
def canv(m):
    n['canvas'] += 1
    v = m.group(3)
    mm = re.match(r'(.*?\d(?:px|pt|em)\s+)(.+)$', v)
    return m.group(1) + m.group(2) + (mm.group(1) + pick(mm.group(2)) if mm else v) + m.group(2)
s = re.sub(r'(\.font\s*=\s*)([\'"])([^\'"]*)\2', canv, s)
# 1e. picture exports that stamp a family onto SVG text
c = s.count("'font-family','Helvetica'")
s = s.replace("'font-family','Helvetica'", "'font-family','" + STACK + "'")
n['attr'] = c
# 1f. full-width plus signs become a normal Helvetica +
n['plus'] = s.count('＋')
s = s.replace('＋ ', '+ ').replace('＋', '+')

import os
# GL_PUBLIC=1 (the GitHub build) or no private font file: system Helvetica/Arial instead of the embedded Helvetica
PUBLIC = os.environ.get('GL_PUBLIC') == '1' or not os.path.exists(F + 'fonts.css')
css = open(F + ('fonts-public.css' if PUBLIC else 'fonts.css'), encoding='utf-8').read()
Z = 'html:not(#glZ)'
rules = f"""
*,:root,html,body{{--font:{STACK}!important;--font-round:{STACK}!important}}
{Z},{Z} body,{Z} body *,{Z} body *::before,{Z} body *::after,{Z} body *::placeholder,{Z} body *::marker,{Z} body *::file-selector-button,{Z} body svg,{Z} body svg *{{font-family:{STACK}!important}}
{Z}:not(#glZ) body :is(pre,pre *,code,code *,.hzTabPre,.hzTabPre *,.glSaveBox textarea,.rv-shape,.rv-shape *,.gl-mono,.gl-mono *){{font-family:{MONO}!important;font-variant-ligatures:none}}
"""
style = '<style data-source="assets/fonts.css" id="glFontsCss">' + css + rules + '</style>'
style += '<style data-source="assets/gl-ui.css">' + open(F + 'ui.css', encoding='utf-8').read() + '</style>'
ui = '<script data-source="assets/gl-ui.js">' + open(F + 'ui.js', encoding='utf-8').read() + '</script>'
early = """<script data-source="assets/font-hooks.js">(function(){
var STACK=%r,MONO=%r;
function fix(v){try{v=String(v);var m=v.match(/^(.*?\\d(?:\\.\\d+)?(?:px|pt|em|rem|%%)(?:\\/\\S+)?\\s+)(.+)$/);if(m&&!/GLHelvetica/.test(m[2]))v=m[1]+(/monospace|Mono|Menlo|Consolas/i.test(m[2])?MONO:STACK)}catch(e){}return v}
try{var P=CanvasRenderingContext2D.prototype,d=Object.getOwnPropertyDescriptor(P,'font');if(d&&d.set)Object.defineProperty(P,'font',{configurable:true,enumerable:d.enumerable,get:function(){return d.get.call(this)},set:function(v){d.set.call(this,fix(v))}})}catch(e){}
try{if(window.OffscreenCanvasRenderingContext2D){var Q=OffscreenCanvasRenderingContext2D.prototype,q=Object.getOwnPropertyDescriptor(Q,'font');if(q&&q.set)Object.defineProperty(Q,'font',{configurable:true,get:function(){return q.get.call(this)},set:function(v){q.set.call(this,fix(v))}})}}catch(e){}
// Saved pictures carry the fonts with them, so the exported SVG / PNG shows the same Helvetica.
try{var S=XMLSerializer.prototype,ser=S.serializeToString;S.serializeToString=function(node){try{if(node&&node.localName==='svg'&&node.namespaceURI==='http://www.w3.org/2000/svg'&&!node.querySelector('style[data-gl-fonts]')){var src=document.getElementById('glFontsCss');if(src){var faces=(src.textContent.match(/@font-face\\{[^}]*\\}/g)||[]).join('');var c=node.cloneNode(true),st=document.createElementNS('http://www.w3.org/2000/svg','style');st.setAttribute('data-gl-fonts','');st.textContent=faces+'text,tspan,textPath,foreignObject *{font-family:'+STACK+'!important}';c.insertBefore(st,c.firstChild);return ser.call(this,c)}}}catch(e){}return ser.call(this,node)}}catch(e){}
// Re-lay out text measured before the fonts finished loading.
try{document.fonts&&document.fonts.ready.then(function(){setTimeout(function(){window.dispatchEvent(new Event('resize'))},30)})}catch(e){}
window.GL_FONT={STACK:STACK,MONO:MONO};
})();</script>""" % (STACK, MONO)
# credits for the sounds and the symbol font
OLD = 'Acoustic guitar samples from <a href="https://github.com/nbrosowsky/tonejs-instruments" target="_blank" rel="noopener">tonejs-instruments</a>, licensed <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener">CC BY 3.0</a>.'
NEW = ('Acoustic guitar samples: University of Iowa Electronic Music Studios recordings via <a href="https://github.com/nbrosowsky/tonejs-instruments" target="_blank" rel="noopener">tonejs-instruments</a>, licensed <a href="https://creativecommons.org/licenses/by/3.0/" target="_blank" rel="noopener">CC BY 3.0</a>; '
       'the highest notes from the MusyngKite soundfont in <a href="https://github.com/gleitz/midi-js-soundfonts" target="_blank" rel="noopener">midi-js-soundfonts</a>, licensed <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener">CC BY-SA 3.0</a>. '
       'Music symbols and arrows use <a href="https://dejavu-fonts.github.io/License.html" target="_blank" rel="noopener">DejaVu fonts</a>.')
if OLD in s:
    s = s.replace(OLD, NEW); n['credits'] = 1
# early hooks go first in <head>, the style goes last
i = s.index('<head>') + len('<head>')
k = s.index('>', s.index('<meta charset', i)) + 1 if '<meta charset' in s[i:i + 400] else i
s = s[:k] + early + s[k:]
h = s.index('</head>')
s = s[:h] + style + s[h:]
b = s.index('</body>')
s = s[:b] + ui + s[b:]
open(P, 'w', encoding='utf-8').write(s)
print('fonts injected', n, 'bytes', len(s))
