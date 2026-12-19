import os as _glos;GLROOT=_glos.environ.get('GL_ROOT') or _glos.path.dirname(_glos.path.dirname(_glos.path.abspath(__file__)))  # repo root, wherever it is cloned
# Metronome volume (14 Dec 2026, Maddie): louder click through a limiter, the slider up to 200% and on phones too, and a boost
# while a tool has the mic open on an iPhone. The volume is a setting (state.metro.volume), so nothing saved changes.
import os
D=os.path.dirname(os.path.abspath(__file__))
p=GLROOT+'/current.html'
s=open(p,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    assert s.count(a)==cnt,(a[:90],s.count(a));s=s.replace(a,b)
# the slider reaches 200% (values above 100% go through the limiter, so they get louder without crackling)
rep('min="0" max="1" step=".01" value="${clamp(+state.metro.volume||.45,0,1)}" aria-label="Metronome volume"','min="0" max="2" step=".01" value="${clamp(+state.metro.volume||.45,0,2)}" aria-label="Metronome volume, up to 200 percent"')
# the click: the same sine body and bright attack, a little louder, plus a short high tick that cuts through an acoustic guitar,
# all into one metronome bus with a limiter (no clipping at 200%), louder again while a mic is open on an iPhone
old=s[s.find('function metroClick(at,kind=\'beat\',vol){'):s.find('W.GuitarLabMetroClick=metroClick;')]
assert old.startswith('function metroClick') and old.count('function metroClick')==1
new=r'''function metroBus(ctx){if(ctx.__glMetroBus)return ctx.__glMetroBus;const sh=ctx.createWaveShaper(),n=2048,cv=new Float32Array(n);for(let i=0;i<n;i++){const x=(i/(n-1))*2-1;cv[i]=Math.tanh(1.5*x*3)*.97}sh.curve=cv;sh.oversample='2x';const pre=ctx.createGain();pre.gain.value=1/3;pre.connect(sh);sh.connect(ctx.destination);ctx.__glMetroBus=pre;return pre}
function metroClick(at,kind='beat',vol){const ctx=C.getAudioCtx();if(!ctx)return null;const raw=clamp(vol==null?+state.metro.volume:+vol,0,2);if(raw<.0005)return null;const v=Math.pow(raw,1.15)*1.3*(W.GuitarLabMic?.boost?.()||1);
 const peak=({accent:.72,beat:.52,sub:.22}[kind]||.52)*v,f=({accent:1800,beat:1320,sub:1100}[kind]||1320),t=Math.max(at,ctx.currentTime+.001),out=ctx.createGain();out.connect(metroBus(ctx));
 const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,peak),t+.002);const dk=.06+.06*Math.min(1,Math.max(0,raw-1));g.gain.exponentialRampToValueAtTime(.0001,t+dk);o.connect(g).connect(out);o.start(t);o.stop(t+dk+.02);
 const o2=ctx.createOscillator(),g2=ctx.createGain();o2.type='triangle';o2.frequency.setValueAtTime(f*2.5,t);g2.gain.setValueAtTime(.0001,t);g2.gain.exponentialRampToValueAtTime(Math.max(.0002,peak*.3),t+.001);g2.gain.exponentialRampToValueAtTime(.0001,t+.018);o2.connect(g2).connect(out);o2.start(t);o2.stop(t+.03);
 if(raw>.6){const o3=ctx.createOscillator(),g3=ctx.createGain(),hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=2400;o3.type='square';o3.frequency.setValueAtTime(f*1.75,t);g3.gain.setValueAtTime(.0001,t);g3.gain.exponentialRampToValueAtTime(Math.max(.0002,peak*.16*Math.min(1,(raw-.6)/.6)),t+.001);g3.gain.exponentialRampToValueAtTime(.0001,t+.012);o3.connect(hp).connect(g3).connect(out);o3.start(t);o3.stop(t+.02)}
 o.addEventListener('ended',()=>{try{out.disconnect()}catch(e){}});return o}
'''
s=s.replace(old,new)
js=open(D+'/metro.js',encoding='utf-8').read();css=open(D+'/metro.css',encoding='utf-8').read()
# sound on iPhone Safari (19 Dec 2026): the keeper runs first in the head, before anything makes an audio context
keep=open(D+'/sound-keeper.js',encoding='utf-8').read()
rep('<head><meta charset="utf-8">','<head><meta charset="utf-8"><script data-source="metro/sound-keeper.js">'+keep+'</script>')
i=s.rfind('</body>');s=s[:i]+'<style data-source="metro/metro.css">'+css+'</style><script data-source="metro/metro.js">'+js+'</script>'+s[i:]
open(p,'w',encoding='utf-8').write(s)
print('metro ok')
