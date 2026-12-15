/* Real neck (13 Dec 2026, Maddie): the Fretboard Explorer drawn as a real guitar neck — ebony board, nickel frets, a bone nut,
   pearl inlays, real string gauges, a 3D tilt, glowing note beads and the string ringing from where you fret it.
   It is a look on the same buttons, so tapping, keyboard, labels, the scale overlay and every analysis work exactly as before.
   Full screen: the neck fills the screen (made for a phone held sideways; on a phone held upright it turns sideways so it still
   works with the screen locked upright), fitting as many frets as the width allows (− + zoom), with ‹ › to move along the neck.
   Play: the neck as a touch guitar — tap, hold several notes at once, or drag across the strings to strum; marked notes stay.
   Sound: volume, let ring, tone, echo, reverb for the notes you tap, and a drone on the root.
   All choices are settings (guitarlab-neck-look-v1); the Explorer's own saved notes and discoveries are never touched. */
(()=>{'use strict';const W=window,D=document,KEY='guitarlab-neck-look-v1';
const FX0={vol:1,sus:'normal',tone:.7,echo:0,verb:.25,dNote:'root',dFifth:true,dVol:.5};
let o={look:'real',flip:false,names:false,mode:'mark',zoom:1,fx:{...FX0}};
try{const x=JSON.parse(localStorage.getItem(KEY)||'null');if(x&&typeof x==='object'){if(x.look==='diagram'||x.look==='real')o.look=x.look;o.flip=!!x.flip;o.names=!!x.names;if(x.mode==='play'||x.mode==='mark')o.mode=x.mode;if(typeof x.zoom==='number'&&x.zoom>=.6&&x.zoom<=1.8)o.zoom=x.zoom;
 if(x.fx&&typeof x.fx==='object')for(const k of Object.keys(FX0)){const v=x.fx[k];if(typeof v===typeof FX0[k])o.fx[k]=v}}}catch(e){}
const ui={full:false,win:0,n:12,panel:'',last:null,drone:false,info:false,infoTop:0};   // this visit only
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}};
const real=()=>o.look==='real'||ui.full;
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const M=()=>W.GuitarLabFretModel,NN=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
function cls(){return (real()?'rn-real'+(o.flip?' rn-flip':'')+(o.names?' rn-names':''):'')+(o.mode==='play'?' rn-play':'')}
const ZOOMS=[.7,.85,1,1.2,1.45,1.75],zi=()=>{let i=ZOOMS.findIndex(z=>Math.abs(z-o.zoom)<.01);return i<0?2:i};
const modeSeg=()=>seg('What a tap does',[['mode:mark','Mark','Tap to mark notes and see what they are'],['mode:play','Play','Play it like a guitar: tap or hold several notes at once, drag across the strings to strum']],'mode:'+o.mode);
const zoomBtns=()=>`<span class="rn-zoom" role="group" aria-label="Zoom"><button type="button" class="rn-btn" data-nk="zoom:-1" aria-label="Zoom out" ${zi()<=0?'disabled':''}>−</button><button type="button" class="rn-btn" data-nk="zoom:1" aria-label="Zoom in" ${zi()>=ZOOMS.length-1?'disabled':''}>+</button></span>`;
const seg=(name,items,cur)=>`<div class="rn-seg" role="group" aria-label="${name}">${items.map(([v,t,tip])=>`<button type="button" data-nk="${v}" aria-pressed="${v===cur}"${tip?` title="${tip}"`:''}>${t}</button>`).join('')}</div>`;
/* ---------- the bar above the neck ---------- */
function bar(){if(ui.full)return fsBar();
 return `<div class="rn-bar">${seg('How the neck looks',[['look:real','Real neck'],['look:diagram','Diagram']],'look:'+o.look)}`+
  (real()?seg('Which string is on top',[['flip:0','Like tab','High e string on top, as in tab'],['flip:1','As you look down at it','Low E string on top, as you see the neck when you look down at your guitar']],'flip:'+(o.flip?1:0))+`<label class="rn-check"><input type="checkbox" id="nkNames" ${o.names?'checked':''}> Show every note name</label>`:'')+
  (real()?modeSeg()+zoomBtns():'')+`<button type="button" class="rn-btn" data-nk="panel:sound" aria-expanded="${ui.panel==='sound'}">♪ Sound${ui.drone?' · drone on':''}</button><button type="button" class="rn-btn rn-go" data-nk="full:1">⤢ Full screen</button></div>`+(ui.panel==='sound'?soundPanel():'')}
function fsBar(){const end=winEnd();
 return `<div class="rn-fsbar"><button type="button" class="rn-btn rn-x" data-nk="full:0" aria-label="Close full screen">✕</button>
 <div class="rn-win"><button type="button" class="rn-btn" data-nk="win:-1" aria-label="Lower frets" ${ui.win<=0?'disabled':''}>‹</button><span class="rn-wl">${ui.win===0?'Open–'+end:'Frets '+ui.win+'–'+end}</span><button type="button" class="rn-btn" data-nk="win:1" aria-label="Higher frets" ${end>=24?'disabled':''}>›</button></div>
 ${zoomBtns()}${modeSeg()}
 <button type="button" class="rn-btn" data-nk="panel:root" aria-expanded="${ui.panel==='root'}">Root: ${esc(rootName())}</button>
 <button type="button" class="rn-btn" data-nk="panel:scale" aria-expanded="${ui.panel==='scale'}" title="Scale overlay: ${esc(scaleName(true))}">${esc(scaleLabel())}</button>
 <span class="rn-sp"></span>
 <button type="button" class="rn-btn" data-nk="info:1" title="What your notes can be: every way the note fits, chords and scales (Enter)" aria-label="What your notes can be">ⓘ</button>
 <button type="button" class="rn-btn" data-fx-action="chord" title="Hear the marked notes together">▶</button>
 <button type="button" class="rn-btn" data-fx-action="undo" title="Undo">↶</button>
 <button type="button" class="rn-btn" data-fx-action="clear" title="Clear the notes">Clear</button>
 <button type="button" class="rn-btn${ui.drone?' rn-on':''}" data-nk="panel:sound" aria-expanded="${ui.panel==='sound'}" title="View and sound: string order, note names, volume, echo, reverb, drone">♪</button></div>
 <div class="rn-read" aria-live="polite">${readout()}</div>${ui.panel==='sound'?soundPanel(true):ui.panel==='root'?rootPanel():ui.panel==='scale'?scalePanel():''}<div class="rn-turn">Turn your phone sideways</div>`}
function rootSel(){return D.getElementById('fx-root')}
function rootPc(){const s=rootSel();if(s&&s.value!=='auto')return +s.value;const a=analysis();return a&&a.root!=null?a.root:null}
function rootName(){const s=rootSel();if(!s||s.value==='auto'){const r=rootPc();return 'Auto'+(r==null?'':' ('+NN[r]+')')}return NN[+s.value]}
function rootPanel(){const s=rootSel(),cur=s?s.value:'auto';return `<div class="rn-pop rn-rootpop" role="group" aria-label="Reference root"><p>Reference root: the note everything is measured from.</p><div class="rn-grid">${[['auto','Auto']].concat(NN.map((n,i)=>[String(i),n])).map(([v,t])=>`<button type="button" class="rn-btn" data-nk="root:${v}" aria-pressed="${v===cur}">${t}</button>`).join('')}</div></div>`}
/* the scale overlay in full screen (15 Dec 2026, Maddie): change the scale without leaving full screen; it works the Explorer's own Scale overlay menu */
function scaleSel(){return D.getElementById('fx-overlay')}
const SC_SHORT={'Major / Ionian':'Major','Natural minor / Aeolian':'Minor','Harmonic minor':'Harm. minor','Melodic minor':'Mel. minor','Major pentatonic':'Maj. pent.','Minor pentatonic':'Min. pent.','Half-whole diminished':'Dim.'};
function scaleName(full){const s=scaleSel();if(!s||s.value==='none')return full?'none':'None';return full?s.value:(SC_SHORT[s.value]||s.value)}
function scaleLabel(){return 'Scale: '+scaleName()}
function scalePanel(){const s=scaleSel();if(!s)return '';const r=rootPc();
 return `<div class="rn-pop rn-scalepop" role="group" aria-label="Scale overlay"><p>Scale overlay: the notes of the scale from the root glow on the neck${r==null?'. Pick a Root (or mark a note) to see it.':' (root '+NN[r]+').'}</p><div class="rn-scgrid">${[...s.options].map((op,i)=>`<button type="button" class="rn-btn" data-nk="scale:${i}" aria-pressed="${i===s.selectedIndex}">${esc(op.value==='none'?'No overlay':op.textContent)}</button>`).join('')}</div></div>`}
/* what the marked notes are */
const midiOf=(()=>{let map=null;return name=>{if(!map){map={};const m=M();if(m)for(let k=16;k<=112;k++)map[m.note(k)]=k}return map[name]}})();
function points(){return [...D.querySelectorAll('#fretExplorer .fx-cell.selected')].map(c=>({k:c.dataset.fxPoint,lab:c.getAttribute('aria-label')||''}))}
function analysis(){const m=M();if(!m)return null;const ms=points().map(p=>midiOf(p.lab.split(',')[0])).filter(v=>v!=null);if(!ms.length)return null;const s=rootSel(),r=s&&s.value!=='auto'?+s.value:null;try{return m.analyze(ms,r)}catch(e){return null}}
function readout(){if(o.mode==='play')return playRead();const pts=points(),m=M();if(!pts.length)return 'Tap a string to play a note. Tap a marked note again to take it off.';
 const p=pts.find(x=>x.k===ui.last)||pts[pts.length-1],bits=p.lab.split(','),nm=bits[0].trim(),where=(bits[1]||'').trim()+(bits[2]?', '+bits[2].trim():''),rel=bits.slice(3).join(',').trim();
 const a=analysis(),top=a&&a.matches&&a.matches[0];let s=`<b>${esc(nm)}</b> · ${esc(where)}`+(rel?` · ${esc(rel.replace(/ relative to /,' of '))}`:'');
 if(pts.length>1)s+=` <span>· ${pts.length} notes${top&&!(top.missing||[]).length?' · '+esc(top.symbol):''}</span>`;return s}
/* ---------- full screen ---------- */
const TAPER=f=>76*Math.pow(2,-(f-1)/24);
function winEnd(){return Math.min(24,ui.win===0?ui.n:ui.win+ui.n-1)}
let undo=[];
function fsOn(on){const el=D.getElementById('fretExplorer');if(!el)return;ui.full=on;ui.panel='';if(!on)ui.info=false;
 D.documentElement.classList.toggle('rn-fs-on',on);el.classList.toggle('rn-fs',on);
 if(on){undo=[];for(let a=el;a&&a!==D.documentElement;a=a.parentElement){const cs=getComputedStyle(a);if(cs.transform!=='none'||cs.filter!=='none'||cs.perspective!=='none'||(cs.backdropFilter&&cs.backdropFilter!=='none')||/transform|filter/.test(cs.willChange)||/paint|layout|strict|content/.test(cs.contain)||(cs.containerType&&cs.containerType!=='normal')){undo.push([a,a.getAttribute('style')]);a.style.setProperty('transform','none','important');a.style.setProperty('filter','none','important');a.style.setProperty('perspective','none','important');a.style.setProperty('will-change','auto','important');a.style.setProperty('contain','none','important');a.style.setProperty('animation','none','important')}}}
 else{undo.forEach(([a,s])=>s==null?a.removeAttribute('style'):a.setAttribute('style',s));undo=[];D.getElementById('nkWinStyle')?.remove()}
 clearInterval(fsT);if(on)fsT=setInterval(()=>{const e=D.getElementById('fretExplorer');if(!e||getComputedStyle(e).display==='none'||e.closest('[hidden]'))fsOn(false)},700);
 redraw()}
let fsT=0;
function fit(){const el=D.getElementById('fretExplorer');if(!el||!ui.full)return;const sc=el.querySelector('.fx-neck-scroll');if(!sc)return;
 const Wd=sc.clientWidth-16,Hd=sc.clientHeight,lab=32,open=46;
 const rowH=Math.max(30,Math.min(66,Math.floor((Hd-34)/6.3)));el.style.setProperty('--nkFsH',rowH+'px');
 const avail0=Wd-lab-(ui.win===0?open:0);let n=Math.max(3,Math.min(24,Math.round(avail0/(58*o.zoom))));
 if(ui.win>0){n=Math.min(n,25-ui.win);if(ui.win+n-1>24)ui.win=Math.max(1,25-n)}ui.n=n;
 const fr=[];if(ui.win===0)for(let f=1;f<=Math.min(24,n);f++)fr.push(f);else for(let f=ui.win;f<=Math.min(24,ui.win+n-1);f++)fr.push(f);
 const sum=fr.reduce((a,f)=>a+TAPER(f),0),k=avail0/sum,cols=[lab+'px'].concat(ui.win===0?[open+'px']:[]).concat(fr.map(f=>(TAPER(f)*k).toFixed(1)+'px')).join(' ');
 const show=new Set(fr);if(ui.win===0)show.add(0);
 let css=`#fretExplorer.rn-fs .fx-neck{grid-template-columns:${cols}!important}`;for(let f=0;f<=24;f++)if(!show.has(f))css+=`#fretExplorer.rn-fs .fx-neck>:nth-child(26n+${2+f}){display:none}`;
 let st=D.getElementById('nkWinStyle');if(!st){st=D.createElement('style');st.id='nkWinStyle';D.head.appendChild(st)}st.textContent=css;
 const wl=el.querySelector('.rn-wl');if(wl)wl.textContent=ui.win===0?'Open–'+winEnd():'Frets '+ui.win+'–'+winEnd();
 el.querySelectorAll('[data-nk="win:1"]').forEach(b=>b.disabled=winEnd()>=24);el.querySelectorAll('[data-nk="win:-1"]').forEach(b=>b.disabled=ui.win<=0)}
function move(dir){const step=Math.max(3,ui.n-3);if(dir>0)ui.win=ui.win===0?Math.min(24,Math.max(1,ui.n-1)):Math.min(25-ui.n,ui.win+step);else ui.win=ui.win-step<=1?0:ui.win-step;ui.win=Math.max(0,ui.win);redraw()}
function redraw(){W.GuitarLabFretExplorer?.render?.()}
function after(el){el.style.setProperty('--nkZ',String(o.zoom));if(ui.full){if(!el.classList.contains('rn-fs'))el.classList.add('rn-fs');fit()}
 /* the bar is drawn before the new neck exists, so the parts that read the neck are filled in now */
 const rb=el.querySelector('[data-nk="panel:root"]');if(rb)rb.textContent='Root: '+rootName();const sb=el.querySelector('[data-nk="panel:scale"]');if(sb){sb.textContent=scaleLabel();sb.title='Scale overlay: '+scaleName(true)}refreshRead();const dl=el.querySelector('.rn-dnl');if(dl)dl.textContent=o.fx.dNote==='root'?'Root ('+NN[droneNote()]+')':NN[+o.fx.dNote];
 el.querySelectorAll('[data-nk^="root:"]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.nk.slice(5)===(rootSel()?.value||'auto'))));droneFollow();infoAfter(el)}
/* the info window (15 Dec 2026, Maddie): in full screen, Enter (or ⓘ) lays the Explorer's note inspector and analysis over the neck;
   Backspace (or ✕ / Esc) goes back to the neck. They are the Explorer's own live panels, moved in after each redraw, so every button works. */
function setInfo(on){ui.info=!!on&&ui.full;if(!ui.info)ui.infoTop=0;redraw();if(ui.info)setTimeout(()=>D.querySelector('#fretExplorer .rn-info')?.focus({preventScroll:true}),30);else setTimeout(()=>D.querySelector('#fretExplorer [data-nk="info:1"]')?.focus({preventScroll:true}),30)}
function infoAfter(el){if(!ui.full||!ui.info)return;const col=el.querySelector('.fl-neck-column');if(!col)return;
 const pts=points(),r=rootPc(),box=D.createElement('div');box.className='rn-info';box.tabIndex=-1;box.setAttribute('role','dialog');box.setAttribute('aria-label','What your notes can be');
 box.innerHTML=`<div class="rn-info-head"><b>What your notes can be</b><span>${pts.length?pts.length+' note'+(pts.length>1?'s':'')+(r!=null?' · root '+NN[r]:''):'Mark a note on the neck first'} · Backspace goes back to the neck</span><button type="button" class="s-btn small" data-nk="info:0">⌫ Back to the neck</button></div><div class="rn-info-body"></div>`;
 const body=box.querySelector('.rn-info-body'),ins=el.querySelector('.fl-inspector'),ws=el.querySelector('.fx-workspace');if(ins)body.append(ins);if(ws)body.append(ws);
 col.append(box);body.scrollTop=ui.infoTop;body.addEventListener('scroll',()=>{ui.infoTop=body.scrollTop},{passive:true})}
/* ---------- the string rings from where it is fretted to the bridge ---------- */
const timers=new Map();
function ring(s,f,delay=0){if(!real())return;const go=()=>{const cells=[];for(let k=Math.max(1,f+1);k<=24;k++){const c=D.querySelector(`.rn-real [data-fx-point="${s}:${k}"]`);if(c)cells.push(c)}
  const hit=D.querySelector(`.rn-real [data-fx-point="${s}:${f}"]`);[...cells,hit].forEach(c=>{if(!c)return;c.classList.remove('nkx-ring','nkx-hit');void c.offsetWidth});cells.forEach(c=>c.classList.add('nkx-ring'));hit?.classList.add('nkx-hit');
  clearTimeout(timers.get(s));timers.set(s,setTimeout(()=>D.querySelectorAll(`.rn-real [data-fx-point^="${s}:"]`).forEach(c=>c.classList.remove('nkx-ring','nkx-hit')),1800))};
 delay?setTimeout(go,delay):go()}
/* ---------- sound: volume, let ring, tone, echo, reverb, drone ---------- */
const A={c:null};
function ctx(){try{return W.GuitarLabCore.getAudioCtx()}catch(e){return null}}
function bpm(){const v=+(D.getElementById('metro-bpm')?.value||85);return v>=30&&v<=400?v:85}
function impulse(c,sec){const r=c.sampleRate,len=Math.floor(r*sec),b=c.createBuffer(2,len,r);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.6)}return b}
function chain(){const c=ctx();if(!c)return null;if(A.c===c&&A.in)return A.in;A.c=c;
 A.in=c.createGain();A.tone=c.createBiquadFilter();A.tone.type='lowpass';A.tone.Q.value=.5;A.dry=c.createGain();
 A.dSend=c.createGain();A.dly=c.createDelay(2);A.fb=c.createGain();A.dFil=c.createBiquadFilter();A.dFil.type='lowpass';A.dFil.frequency.value=3200;A.dOut=c.createGain();
 A.vSend=c.createGain();A.verb=c.createConvolver();A.verb.buffer=impulse(c,2.8);A.vOut=c.createGain();
 A.in.connect(A.tone);A.tone.connect(A.dry).connect(c.destination);
 A.tone.connect(A.dSend).connect(A.dly);A.dly.connect(A.dFil).connect(A.fb).connect(A.dly);A.dFil.connect(A.dOut).connect(c.destination);
 A.tone.connect(A.vSend).connect(A.verb).connect(A.vOut).connect(c.destination);A.dOut.connect(A.vSend);
 apply();return A.in}
function apply(){if(!A.c)return;const t=A.c.currentTime,f=o.fx,set=(p,v)=>{try{p.setTargetAtTime(v,t,.03)}catch(e){p.value=v}};
 set(A.tone.frequency,1400*Math.pow(16000/1400,f.tone));set(A.dry.gain,1);set(A.dSend.gain,f.echo*.75);set(A.fb.gain,.22+f.echo*.38);set(A.dOut.gain,f.echo>0?.9:0);
 A.dly.delayTime.setTargetAtTime(Math.min(1.9,.75*60/bpm()),t,.05);set(A.vSend.gain,f.verb*1.1);set(A.vOut.gain,.55);
 if(A.dg)set(A.dg.gain,droneLevel())}
const SUS={short:.45,normal:1,long:2.6};
function pluck(m,t,dur=1.2,gain=.22){const C=W.GuitarLabCore,inp=chain();return C.pluck(m,t,dur*(SUS[o.fx.sus]||1),gain*o.fx.vol,inp||undefined)}
/* drone: a soft pad on the root (or a note you choose), with its 5th if you like */
function droneNote(){if(o.fx.dNote!=='root')return +o.fx.dNote;const r=rootPc();return r==null?0:r}
const droneLevel=()=>.16*o.fx.dVol;
function droneStart(){const c=ctx();if(!c)return;chain();droneStop(true);const pc=droneNote(),base=36+pc+(pc>7?-12:0),hz=m=>440*Math.pow(2,(m-69)/12),t=c.currentTime;
 const g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,droneLevel()),t+1.4);
 const lp=c.createBiquadFilter();lp.type='lowpass';lp.frequency.value=650;lp.Q.value=.6;const lfo=c.createOscillator(),lg=c.createGain();lfo.frequency.value=.07;lg.gain.value=220;lfo.connect(lg).connect(lp.frequency);
 const voices=[[base,'sawtooth',.5,-4],[base,'sawtooth',.5,5],[base+12,'triangle',.35,0],[base-12,'sine',.55,0]];if(o.fx.dFifth)voices.push([base+7,'sawtooth',.3,2],[base+19,'triangle',.18,-3]);
 const oscs=voices.map(([m,type,lev,det])=>{const os=c.createOscillator(),og=c.createGain();os.type=type;os.frequency.value=hz(m);os.detune.value=det;og.gain.value=lev;os.connect(og).connect(lp);os.start(t);return os});
 lp.connect(g);g.connect(c.destination);if(A.vSend)g.connect(A.vSend);lfo.start(t);A.dg=g;A.dn={oscs,lfo,g,pc,fifth:o.fx.dFifth};ui.drone=true;watch()}
function droneStop(quick){const n=A.dn;if(!n)return;A.dn=null;A.dg=null;const c=A.c,t=c?c.currentTime:0;try{n.g.gain.cancelScheduledValues(t);n.g.gain.setTargetAtTime(.0001,t,quick?.05:.35)}catch(e){}
 setTimeout(()=>{[...n.oscs,n.lfo].forEach(x=>{try{x.stop()}catch(e){}});try{n.g.disconnect()}catch(e){}},quick?300:1800);if(!quick)ui.drone=false}
function droneFollow(){if(!A.dn)return;if(A.dn.pc!==droneNote()||A.dn.fifth!==o.fx.dFifth)droneStart()}
let watchT=0;function watch(){clearInterval(watchT);watchT=setInterval(()=>{const el=D.getElementById('fretExplorer');if(!A.dn){clearInterval(watchT);return}if(!el||!el.offsetParent&&!ui.full){droneStop();refreshBar()}},600)}
function refreshBar(){if(D.getElementById('fretExplorer')?.offsetParent||ui.full)redraw()}
function soundPanel(compact){const f=o.fx,sl=(k,lab,min,max,step,val,tip)=>`<label class="rn-sl"><span>${lab}</span><input type="range" data-nks="${k}" min="${min}" max="${max}" step="${step}" value="${val}" aria-label="${lab}"${tip?` title="${tip}"`:''}></label>`;
 const dn=f.dNote==='root'?'Root ('+NN[droneNote()]+')':NN[+f.dNote];
 return `<div class="rn-pop rn-sound${compact?' rn-fspop':''}" role="group" aria-label="Sound for the notes">`+(compact?`<div class="rn-view">${seg('Which string is on top',[['flip:0','e on top','High e string on top, as in tab'],['flip:1','E on top','Low E string on top, as you look down at your guitar']],'flip:'+(o.flip?1:0))}<button type="button" class="rn-btn" data-nk="names" aria-pressed="${o.names}">Show every note name</button></div>`:'')+`
 <div class="rn-sgrid">${sl('vol','Volume',0,1.6,.05,f.vol)}${sl('tone','Tone · warm to bright',0,1,.02,f.tone)}${sl('echo','Echo · follows the metronome',0,1,.02,f.echo,'Dotted 8ths at the metronome tempo')}${sl('verb','Reverb',0,1,.02,f.verb)}
 <div class="rn-sl"><span>Let ring</span>${seg('Let ring',[['sus:short','Short'],['sus:normal','Normal'],['sus:long','Long']],'sus:'+f.sus)}</div></div>
 <div class="rn-drone"><button type="button" class="rn-btn${ui.drone?' rn-on':''}" data-nk="drone" aria-pressed="${ui.drone}">${ui.drone?'■ Drone on':'▶ Drone'}</button>
 <span class="rn-dn"><button type="button" class="rn-btn" data-nk="dnote:-1" aria-label="Drone note down">‹</button><span class="rn-dnl">${esc(dn)}</span><button type="button" class="rn-btn" data-nk="dnote:1" aria-label="Drone note up">›</button></span>
 <button type="button" class="rn-btn" data-nk="dfifth" aria-pressed="${f.dFifth}">+ 5th</button>${sl('dVol','Drone volume',0,1,.02,f.dVol)}</div>
 <p class="rn-hint">Hum or sing over the drone, then find the note on the neck.</p></div>`}
/* ---------- events ---------- */
/* ---------- Play: the neck as a touch guitar ---------- */
const ptr=new Map(),strSrc=new Map();let played=[],lastPT='mouse';
const cellOf=t=>t&&t.closest&&t.closest('#fretExplorer .fx-cell[data-fx-point]');
function playCell(c){const k=c.dataset.fxPoint,[s,f]=k.split(':').map(Number),lab=c.getAttribute('aria-label')||'',m=midiOf(lab.split(',')[0]);if(m==null)return;const C=W.GuitarLabCore;
 const go=()=>{const cx=C.getAudioCtx();if(!cx)return;const t=cx.currentTime+.005,old=strSrc.get(s);if(old){try{old.stop(t+.025)}catch(e){}}const src=pluck(m,t,1.2,.24);if(src)strSrc.set(s,src)};
 try{const cx=C.getAudioCtx();if(cx&&cx.state==='running')go();else C.prepareAudio().then(go).catch(()=>{})}catch(e){}
 c.classList.remove('nkx-press');void c.offsetWidth;c.classList.add('nkx-press');clearTimeout(c._nkT);c._nkT=setTimeout(()=>c.classList.remove('nkx-press'),480);ring(s,f);
 const now=performance.now();played=played.filter(p=>now-p.t<1200&&p.s!==s);played.push({s,lab,m,t:now});refreshRead()}
function playRead(){const now=performance.now(),ps=played.filter(p=>now-p.t<1200).sort((a,b)=>a.m-b.m);if(!ps.length)return 'Play: tap a note, hold several at once, or drag across the strings to strum. Your marked notes stay as they are.';
 const m=M(),r=rootSel(),root=r&&r.value!=='auto'?+r.value:null;let chord='';if(m&&new Set(ps.map(p=>p.m%12)).size>=3){try{const a=m.analyze(ps.map(p=>p.m),root),top=a&&a.matches&&a.matches[0];if(top&&!(top.missing||[]).length)chord=top.symbol}catch(e){}}
 const deg=p=>{const rel=p.lab.split(',').slice(3).join(',').trim();return rel?' ('+rel.replace(/ relative to .*/,'')+')':''};
 return '♪ '+ps.map(p=>`<b>${esc(p.lab.split(',')[0])}</b>${esc(deg(p))}`).join(' · ')+(chord?` <span>· ${esc(chord)}</span>`:'')}
D.addEventListener('pointerdown',e=>{lastPT=e.pointerType||'mouse';const c=cellOf(e.target);if(!c)return;
 if(o.mode==='play'){if(e.button>0)return;e.preventDefault();ptr.set(e.pointerId,c.dataset.fxPoint);playCell(c);return}
 /* Mark on a touch screen in full screen: every finger counts at once, as it lands */
 if(ui.full&&e.pointerType!=='mouse'){e.preventDefault();c.click()}},true);
D.addEventListener('pointermove',e=>{if(!ptr.has(e.pointerId))return;const c=cellOf(D.elementFromPoint(e.clientX,e.clientY));if(!c||c.dataset.fxPoint===ptr.get(e.pointerId))return;ptr.set(e.pointerId,c.dataset.fxPoint);playCell(c)},true);
const up=e=>ptr.delete(e.pointerId);D.addEventListener('pointerup',up,true);D.addEventListener('pointercancel',up,true);
D.addEventListener('click',e=>{const c=cellOf(e.target);if(!c)return;
 if(o.mode==='play'){e.stopPropagation();e.preventDefault();if(e.detail===0)playCell(c);return}   // a keyboard press plays it too
 if(ui.full&&e.isTrusted&&lastPT!=='mouse'){e.stopPropagation();e.preventDefault()}},true);
D.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 const k=b.dataset.nk;if(k){const [n,v]=k.split(':');
  if(n==='look')o.look=v;if(n==='flip')o.flip=v==='1';if(n==='names')o.names=!o.names;if(n==='panel')ui.panel=ui.panel===v?'':v;
  if(n==='full'){fsOn(v==='1');return}if(n==='win'){move(+v);return}
  if(n==='mode'){o.mode=v;played=[];ptr.clear()}if(n==='zoom'){const i=Math.max(0,Math.min(ZOOMS.length-1,zi()+(+v)));o.zoom=ZOOMS[i];if(ui.full&&ui.win>0)ui.win=Math.max(1,ui.win)}
  if(n==='root'){ui.panel='';W.GuitarLabFretExplorer?.setRoot?.(v==='auto'?null:+v);save();droneFollow();return}
  if(n==='info'){ui.panel='';setInfo(v==='1');return}
  if(n==='scale'){ui.panel='';const sl=scaleSel();if(sl&&sl.options[+v]){sl.selectedIndex=+v;sl.dispatchEvent(new Event('change',{bubbles:true}))}else redraw();save();return}
  if(n==='sus')o.fx.sus=v;if(n==='drone'){A.dn?droneStop():droneStart()}if(n==='dfifth'){o.fx.dFifth=!o.fx.dFifth;droneFollow()}
  if(n==='dnote'){const order=['root',...NN.map((x,i)=>String(i))];let i=order.indexOf(String(o.fx.dNote));i=(i+(+v)+order.length)%order.length;o.fx.dNote=order[i];droneFollow()}
  save();redraw();return}
 if(!real())return;
 if(b.dataset.fxPoint){const [s,f]=b.dataset.fxPoint.split(':').map(Number);ui.last=b.dataset.fxPoint;if(D.querySelector(`[data-fx-point="${s}:${f}"]`)?.classList.contains('selected'))ring(s,f);if(ui.full)refreshRead();return}
 if(b.dataset.fxInspect){const [s,f]=b.dataset.fxInspect.split(':').map(Number);ring(s,f);return}
 const act=b.dataset.fxAction;if(act==='chord'||act==='arp'){const tun=[...D.querySelectorAll('.rn-real .fx-cell.selected')].map(c=>c.dataset.fxPoint.split(':').map(Number)).sort((a,c)=>a[0]-c[0]||a[1]-c[1]);tun.forEach(([s,f],i)=>ring(s,f,act==='arp'?i*260:i*18))}
});
function refreshRead(){const r=D.querySelector('#fretExplorer .rn-read');if(r)r.innerHTML=readout()}
let saveT=0;D.addEventListener('input',e=>{const k=e.target.dataset&&e.target.dataset.nks;if(!k)return;o.fx[k]=+e.target.value;chain();apply();clearTimeout(saveT);saveT=setTimeout(save,250)});
D.addEventListener('change',e=>{if(e.target.id==='nkNames'){o.names=e.target.checked;save();redraw()}if(e.target.id==='fx-root')setTimeout(droneFollow,0)});
D.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#stop-all')){droneStop();setTimeout(refreshBar,0)}},true);
/* with low E on top, the up and down arrows still move up and down on the screen; Esc leaves full screen */
D.addEventListener('keydown',e=>{
 if(ui.full&&!D.querySelector('dialog[open]')){const t=e.target,typing=t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
  if(e.key==='Enter'&&!typing&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&!(t.closest&&t.closest('.rn-info,.rn-pop,.rn-fsbar'))){e.preventDefault();e.stopPropagation();setInfo(!ui.info);return}
  if(ui.info&&!typing&&(e.key==='Backspace'||e.key==='Escape')){e.preventDefault();e.stopPropagation();setInfo(false);return}}
 if(e.key==='Escape'&&ui.full&&!D.querySelector('dialog[open]')){fsOn(false);return}
 if(!real()||!o.flip||(e.key!=='ArrowUp'&&e.key!=='ArrowDown'))return;const b=e.target.closest&&e.target.closest('[data-fx-point]');if(!b)return;
 let [s,f]=b.dataset.fxPoint.split(':').map(Number);s=e.key==='ArrowUp'?Math.max(0,s-1):Math.min(5,s+1);e.preventDefault();e.stopPropagation();D.querySelector(`[data-fx-point="${s}:${f}"]`)?.focus()},true);
let rz=0;W.addEventListener('resize',()=>{if(!ui.full)return;clearTimeout(rz);rz=setTimeout(fit,80)});
W.GuitarLabNeckLook={cls,bar,after,pluck,ring,playCell,get:()=>({...o,fx:{...o.fx},full:ui.full,win:ui.win,n:ui.n,drone:A.dn?A.dn.pc:null}),full:fsOn,droneStop};
})();
