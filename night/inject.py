import os as _glos;GLROOT=_glos.environ.get('GL_ROOT') or _glos.path.dirname(_glos.path.dirname(_glos.path.abspath(__file__)))  # repo root, wherever it is cloned
# Midnight look (14 Dec 2026, Maddie): "the sleekest darkest professional but minimal looking palette", for using the site at night.
# A third Appearance in Settings (Midnight, Daylight, After hours). It becomes the look once per browser; Settings can switch back.
# Only colours change. The theme is a setting (state.settings.theme), so nothing saved changes; the one-time switch only
# rewrites the studio settings when they loaded cleanly from this browser.
import os
D=os.path.dirname(os.path.abspath(__file__))
p=GLROOT+'/current.html'
s=open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(a[:90],s.count(a));s=s.replace(a,b)
css=open(D+'/night.css',encoding='utf-8').read();head=open(D+'/night-head.js',encoding='utf-8').read()
# 1) the look is set before the first paint (no white flash at night)
m='<meta name="theme-color" content="#f6f7f2">'
rep(m,m+'<script data-source="night/night-head.js">'+head+'</script>')
i=s.find('</head>');assert 0<i<2000000
s=s[:i]+'<style data-source="night/night.css">'+css+'</style>'+s[i:]
# 2) new browsers start in Midnight
rep("theme:'light',tuning:'standard'","theme:'midnight',tuning:'standard'")
# 3) Midnight is the dark theme plus the Midnight colours
rep("function applyTheme(){D.documentElement.dataset.theme=state.settings.theme==='dark'?'dark':'light';D.querySelector('meta[name=theme-color]')?.setAttribute('content',state.settings.theme==='dark'?'#161e19':'#f6f7f3');}",
    "function applyTheme(){const t=state.settings.theme,mid=t==='midnight';D.documentElement.dataset.theme=(mid||t==='dark')?'dark':'light';if(mid)D.documentElement.dataset.palette='midnight';else delete D.documentElement.dataset.palette;D.querySelector('meta[name=theme-color]')?.setAttribute('content',mid?'#09090b':t==='dark'?'#161e19':'#f6f7f3');}")
# 4) once per browser, switch to Midnight (only rewrites the settings when they loaded cleanly from this browser)
rep("applyTheme();\n\n/* A small, testable music model.",
    "applyTheme();\n/* night: Midnight became the look on 14 Dec 2026, once per browser; Settings can switch back */\ntry{if(!localStorage.getItem('gl-night-once')){const r=JSON.parse(localStorage.getItem(KEY)||'null');localStorage.setItem('gl-night-once','1');if(state.settings.theme!=='midnight'){state.settings.theme='midnight';applyTheme();if(r&&r.version===1&&r.settings&&storageOK)persist();}}}catch(e){}\n\n/* A small, testable music model.")
# 5) Settings: the Appearance choice
rep("""<select name="theme"><option value="light" ${state.settings.theme==='light'?'selected':''}>Daylight · warm & light</option>""",
    """<select name="theme"><option value="midnight" ${state.settings.theme==='midnight'?'selected':''}>Midnight · darkest & minimal</option><option value="light" ${state.settings.theme==='light'?'selected':''}>Daylight · warm & light</option>""")
rep("theme:f.get('theme')==='dark'?'dark':'light',","theme:['dark','midnight'].includes(f.get('theme'))?f.get('theme'):'light',")
open(p,'w',encoding='utf-8').write(s)
print('night ok')
