
(()=>{'use strict';
/* Guitar Lab v11 — harmony module: Where next?, Voice-leading lab, chord-move ear trainer, melody-first harmonizer. */
const C=window.GuitarLabCore;if(!C){console.warn('Harmony module: core missing');return}
const X=()=>window.GuitarLabExplorer,HM=()=>window.GuitarLabHarmonicMap;
const $=id=>document.getElementById(id),mod=C.mod,R=C.ROOTS,T=C.TUNING.slice(),DN=C.degreeName,STR=C.STRINGS;
const chord=(r,q)=>C.chordName(r,q);
const pcsOf=(r,q)=>[...new Set(C.CHORDS[q].map(d=>mod(r+C.DEG[d])))];
const MAJ=[0,2,4,5,7,9,11],MIN=[0,2,3,5,7,8,10];
const DOMQ=new Set(['7','9','11','13','7b9','7#9','7sus4','7#5']);
const isDom=q=>DOMQ.has(q),isDimQ=q=>q==='dim7'||q==='m7b5';
const isMinQ=q=>['min','m6','m7','m9','m11','m13','madd9','m7b5','dim7','mmaj7'].includes(q);
const keyPcs=(K,mode)=>(mode==='minor'?MIN:MAJ).map(x=>mod(K+x));
const kname=(K,mode)=>`${R[K]} ${mode}`;
const clamp=(x,a=0,b=100)=>Math.max(a,Math.min(b,x));
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
const btn=(text,cls,fn,title)=>{const b=el('button',cls||'btn small',text);b.type='button';if(title)b.title=title;if(fn)b.addEventListener('click',fn);return b};
function fillSel(s,items,v){s.replaceChildren();for(const [val,t] of items){const o=document.createElement('option');o.value=val;o.textContent=t;s.append(o)}if(v!==undefined)s.value=String(v)}
const rootPairs=R.map((n,i)=>[i,n]),qPairs=Object.keys(C.CHORDS).filter(q=>q!=='custom').map(q=>[q,C.LABELS[q]]);
const keyPairs=[...R.map((n,i)=>[i+'|major',n+' major']),...R.map((n,i)=>[i+'|minor',n+' minor'])];
const parseKey=v=>{const [k,m]=String(v).split('|');return {K:+k,mode:m||'major'}};
function chordDeg(r,q,m){const iv=mod(m-r);return C.CHORDS[q].find(x=>C.DEG[x]===iv)||DN(iv)}
function guideDegs(q){const d=C.CHORDS[q];const g=d.filter(x=>['3','♭3','7','♭7'].includes(x));if(q==='dim7')g.push('6');if(!d.includes('3')&&!d.includes('♭3')&&d.includes('4'))g.push('4');if(!d.includes('3')&&!d.includes('♭3')&&d.includes('2'))g.push('2');return g}
const isGuide=(r,q,m)=>guideDegs(q).includes(chordDeg(r,q,m));

/* ---------- voicings + audio shared helpers ---------- */
const notesOf=fs=>fs.map((f,s)=>f===null?null:{m:T[s]+f,s,f}).filter(Boolean);
function motion(a,b){const A=notesOf(a).sort((x,y)=>x.m-y.m),B=notesOf(b).sort((x,y)=>x.m-y.m);let best={cost:1e9,pairs:[]};
 const rec=(i,used,pairs,cost)=>{if(cost>=best.cost)return;if(i===A.length){const extra=B.filter((_,j)=>!(used&(1<<j)));const c=cost+extra.length*4;if(c<best.cost)best={cost:c,pairs:[...pairs,...extra.map(y=>({from:null,to:y}))]};return}
  const x=A[i];for(let j=0;j<B.length;j++)if(!(used&(1<<j))){const y=B[j];rec(i+1,used|(1<<j),[...pairs,{from:x,to:y}],cost+Math.abs(y.m-x.m)+Math.abs(y.s-x.s)*.15)}
  rec(i+1,used,[...pairs,{from:x,to:null}],cost+5)};
 rec(0,0,[],0);return best}
const vcache=new Map();
function centre(f){const fr=f.filter(x=>x!==null&&x>0);return fr.length?fr.reduce((a,b)=>a+b,0)/fr.length:0}
function voicingsFor(r,q){const key=r+'|'+q;if(vcache.has(key))return vcache.get(key);let out=[];const ex=X();if(ex)try{out=ex.enumerate(r,q,{family:'any',difficulty:'advanced',strings:'all',span:4,area:'all'}).map(v=>v.frets)}catch(e){}
 const base=C.options(r,q,C.CHORDS[q]).map(v=>v.frets);const seen=new Set();out=[...base,...out].filter(f=>{const k=f.join(',');if(seen.has(k)||notesOf(f).length<3)return false;seen.add(k);return true});vcache.set(key,out);return out}
document.addEventListener('gl:library',()=>vcache.clear());
function bassIsRoot(f,r){const ns=notesOf(f);if(!ns.length)return false;return mod(ns.reduce((a,b)=>a.m<b.m?a:b).m)===r}
function nearest(r,q,prev,{rootBass=false}={}){let list=voicingsFor(r,q);if(rootBass){const rb=list.filter(f=>bassIsRoot(f,r)&&notesOf(f).length>=4);const rb3=list.filter(f=>bassIsRoot(f,r));list=rb.length?rb:rb3.length?rb3:list}
 if(!list.length)return C.factoryShape(r,q);if(!prev)return list.slice().sort((a,b)=>Math.abs(centre(a)-5)-Math.abs(centre(b)-5))[0];
 let best=list[0],bc=1e9;for(const f of list.slice(0,140)){const c=motion(prev,f).cost+Math.abs(centre(f)-centre(prev))*.4;if(c<bc){bc=c;best=f}}return best}
function smooth(chords,opts={}){let prev=null;return chords.map(c=>{const f=c.frets||nearest(c.r,c.q,prev,opts);prev=f;return {...c,frets:f}})}
let srcs=[],timers=[];
function stopAllOld(){srcs.forEach(s=>{try{s.stop()}catch(e){}});srcs=[];timers.forEach(clearTimeout);timers=[]}
async function ready(status){try{await C.prepareAudio();return C.getAudioCtx()}catch(e){if(status)status.textContent=e.message;return null}}
function strumAt(frets,t,dur=1.1,level=.2,only){notesOf(frets).sort((a,b)=>a.s-b.s).filter(n=>!only||only(n)).forEach((n,i)=>{const s=C.pluck(n.m,t+i*.03,dur,level);if(s)srcs.push(s)})}
function at(ctx,t,fn){timers.push(setTimeout(fn,Math.max(0,(t-ctx.currentTime)*1000)))}
async function playSeq(list,{gap=1.15,status,onStep,lead=0}={}){stopAll();const ctx=await ready(status);if(!ctx)return;let t=ctx.currentTime+.08+lead;list.forEach((c,i)=>{strumAt(c.frets,t,gap*.95);if(onStep)at(ctx,t,()=>onStep(i));t+=gap});if(onStep)at(ctx,t,()=>onStep(-1));return t}
function glyph(frets){return window.glChordWrap(frets)}
function goTab(t){const b=document.querySelector('nav button[data-tab="'+t+'"]');if(b)b.click()}

/* =====================================================================
   2 · VOICE-LEADING LAB
   ===================================================================== */
const vl={aOpts:[],bOpts:[],pairs:[],playing:-1};
function gripLabel(f){return f.map(x=>x===null?'x':x).join(' ')}
function vlOptions(side){const r=+$('vl'+side+'Root').value,q=$('vl'+side+'Qual').value;const own=C.options(r,q,C.CHORDS[q]).map(v=>({frets:v.frets,name:v.factory?'Factory grip':'★ '+v.name}));
 const gen=voicingsFor(r,q).filter(f=>!own.some(o=>o.frets.join()===f.join())).slice(0,10).map(f=>({frets:f,name:'Grip · '+gripLabel(f)}));
 return [...own,...gen].filter(o=>notesOf(o.frets).length>=2)}
function vlFill(side,keepFrets){const opts=vlOptions(side);if(side==='B')opts.unshift({auto:true,name:'Closest to A (auto)'});vl[side.toLowerCase()+'Opts']=opts;
 let v=0;if(keepFrets){const i=opts.findIndex(o=>o.frets&&o.frets.join()===keepFrets.join());if(i>=0)v=i;else{opts.splice(side==='B'?1:0,0,{frets:keepFrets,name:'From the map · '+gripLabel(keepFrets)});v=side==='B'?1:0}}
 fillSel($('vl'+side+'Grip'),opts.map((o,i)=>[i,o.name]),v)}
function vlChords(){const A={r:+$('vlARoot').value,q:$('vlAQual').value},B={r:+$('vlBRoot').value,q:$('vlBQual').value};const ao=vl.aOpts[+$('vlAGrip').value]||vl.aOpts[0];A.frets=ao?ao.frets:C.factoryShape(A.r,A.q);const bo=vl.bOpts[+$('vlBGrip').value]||vl.bOpts[0];B.frets=!bo||bo.auto?nearest(B.r,B.q,A.frets):bo.frets;return {A,B}}
function vlRender(){const {A,B}=vlChords(),svgEl=$('vlSvg');const mv=motion(A.frets,B.frets);vl.pairs=mv.pairs.sort((x,y)=>((x.from||x.to).m)-((y.from||y.to).m));const guideOnly=$('vlGuideOnly').checked;
 const all=vl.pairs.flatMap(p=>[p.from,p.to]).filter(Boolean).map(n=>n.m),lo=Math.min(...all)-1,hi=Math.max(...all)+1,H=300,W=860;const Y=m=>H-30-(m-lo)/Math.max(1,hi-lo)*(H-60);
 svgEl.replaceChildren();const NS='http://www.w3.org/2000/svg',S=(n,a,t)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);if(t!==undefined)e.textContent=t;return e};
 svgEl.append(S('rect',{x:0,y:0,width:W,height:H,fill:'var(--fill)'}));
 svgEl.append(S('text',{x:180,y:20,'text-anchor':'middle','font-size':13,'font-weight':800,fill:'var(--ink)'},chord(A.r,A.q)),S('text',{x:680,y:20,'text-anchor':'middle','font-size':13,'font-weight':800,fill:'var(--ink)'},chord(B.r,B.q)));
 vl.pairs.forEach((p,i)=>{const g=(p.from&&isGuide(A.r,A.q,p.from.m))||(p.to&&isGuide(B.r,B.q,p.to.m));const fade=guideOnly&&!g?.15:1;const grp=S('g',{opacity:fade,'data-i':i});
  const y1=p.from?Y(p.from.m):null,y2=p.to?Y(p.to.m):null,col=g?'var(--ink)':'var(--ink-2)';
  if(p.from&&p.to){const path=S('path',{d:`M200 ${y1} C 430 ${y1}, 430 ${y2}, 660 ${y2}`,fill:'none',stroke:col,'stroke-width':g?3.2:1.6,'stroke-dasharray':p.from.m===p.to.m?'':'', id:'vlPath'+i});grp.append(path);
   const d=p.to.m-p.from.m;grp.append(S('rect',{x:405,y:(y1+y2)/2-11,width:50,height:20,rx:6,fill:'var(--surface)',stroke:col}),S('text',{x:430,y:(y1+y2)/2+4,'text-anchor':'middle','font-size':11,'font-weight':800,fill:'var(--ink)'},d===0?'held':(d>0?'+':'−')+Math.abs(d)))}
  else if(p.from)grp.append(S('path',{d:`M200 ${y1} H 360`,stroke:col,'stroke-dasharray':'3 5','stroke-width':1.4,fill:'none'}),S('text',{x:366,y:y1+4,'font-size':10,fill:'var(--ink-2)'},'drops out'));
  else grp.append(S('path',{d:`M500 ${y2} H 660`,stroke:col,'stroke-dasharray':'3 5','stroke-width':1.4,fill:'none'}),S('text',{x:494,y:y2+4,'text-anchor':'end','font-size':10,fill:'var(--ink-2)'},'enters'));
  for(const [n,x,ch,anchor,lx] of [[p.from,180,A,'end',158],[p.to,680,B,'start',702]]){if(!n)continue;const gd=isGuide(ch.r,ch.q,n.m);grp.append(S('circle',{cx:x,cy:Y(n.m),r:gd?13:11,fill:gd?'var(--accent)':'var(--surface)',stroke:gd?'var(--accent)':'var(--ink-2)','stroke-width':2}),S('text',{x,y:Y(n.m)+4,'text-anchor':'middle','font-size':10,'font-weight':800,fill:gd?'var(--accent-ink)':'var(--ink)'},chordDeg(ch.r,ch.q,n.m)),S('text',{x:lx,y:Y(n.m)+4,'text-anchor':anchor,'font-size':11,fill:'var(--ink)'},`${C.noteName(n.m)} · ${STR[n.s]} str fr ${n.f}`))}
  svgEl.append(grp)});
 svgEl.append(S('g',{id:'vlDots'}));
 const rows=$('vlRows');rows.replaceChildren();let held=0,small=0,total=0;
 vl.pairs.forEach((p,i)=>{const g=(p.from&&isGuide(A.r,A.q,p.from.m))||(p.to&&isGuide(B.r,B.q,p.to.m));const row=el('div','vlRow'+(g?' guide':''));row.dataset.i=i;const d=p.from&&p.to?p.to.m-p.from.m:null;if(d===0)held++;else if(d!==null&&Math.abs(d)<=2)small++;if(d!==null)total+=Math.abs(d);
  row.append(el('em','',p.from?STR[p.from.s]:p.to?STR[p.to.s]:''),el('span','',`${p.from?`${C.noteName(p.from.m)} (${chordDeg(A.r,A.q,p.from.m)} of ${chord(A.r,A.q)})`:'—'}  →  ${p.to?`${C.noteName(p.to.m)} (${chordDeg(B.r,B.q,p.to.m)} of ${chord(B.r,B.q)})`:'drops out'}`),el('b','',d===null?'':d===0?'held':`${d>0?'up':'down'} ${Math.abs(d)}`));row.title='Click to hear this voice move';row.style.cursor='pointer';row.addEventListener('click',()=>vlVoice(i));rows.append(row)});
 $('vlSummaryPill').textContent=`${held} held · ${small} move 1–2 · ${total} semitones total`;
 const gA=guideDegs(A.q),gB=guideDegs(B.q);$('vlStatus').textContent=`Dark dots are guide tones (${gA.join(', ')||'none'} of ${chord(A.r,A.q)} → ${gB.join(', ')||'none'} of ${chord(B.r,B.q)}). Try a different grip for B and compare the totals.`}
function vlAnimate(ctx,start,dur){const g=$('vlDots');if(!g)return;g.replaceChildren();const NS='http://www.w3.org/2000/svg';const guideOnly=$('vlGuideOnly').checked;const {A,B}=vlChords();
 const items=vl.pairs.map((p,i)=>{const path=$('vlPath'+i);if(!path)return null;const isG=(p.from&&isGuide(A.r,A.q,p.from.m))||(p.to&&isGuide(B.r,B.q,p.to.m));if(guideOnly&&!isG)return null;const c=document.createElementNS(NS,'circle');c.setAttribute('r',7);c.setAttribute('fill','var(--ink-2)');c.setAttribute('stroke','var(--surface)');c.setAttribute('stroke-width',2);g.append(c);return {c,path,len:path.getTotalLength()}}).filter(Boolean);
 const step=()=>{const now=ctx.currentTime,k=clamp((now-start)/dur,0,1);const e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;for(const it of items){const pt=it.path.getPointAtLength(it.len*e);it.c.setAttribute('cx',pt.x);it.c.setAttribute('cy',pt.y)}if(k<1)requestAnimationFrame(step);else setTimeout(()=>g.replaceChildren(),700)};requestAnimationFrame(step)}
async function vlPlay(){const {A,B}=vlChords(),guideOnly=$('vlGuideOnly').checked;stopAll();const ctx=await ready($('vlStatus'));if(!ctx)return;const t=ctx.currentTime+.08,gap=1.3;
 const onlyA=guideOnly?n=>isGuide(A.r,A.q,n.m):null,onlyB=guideOnly?n=>isGuide(B.r,B.q,n.m):null;strumAt(A.frets,t,gap,.22,onlyA);strumAt(B.frets,t+gap,1.6,.22,onlyB);vlAnimate(ctx,t+.35,gap-.35);
 const tgt=isDom(B.q)&&!B.q.includes('sus')?mod(B.r+5):B.q==='dim7'?mod(B.r+1):null;if($('vlResolve').checked&&tgt!==null){const q=['maj7','maj9','6','maj','6/9'].includes(A.q)||!isMinQ(A.q)?'maj7':'m7';const res=nearest(tgt,q,B.frets);strumAt(res,t+gap*2.2,1.6,.2);$('vlStatus').textContent=`${chord(A.r,A.q)} → ${chord(B.r,B.q)} → ${chord(tgt,q)} (resolution added).`}}
async function vlVoice(i){const p=vl.pairs[i];if(!p)return;stopAll();const ctx=await ready($('vlStatus'));if(!ctx)return;const t=ctx.currentTime+.05;if(p.from){const s=C.pluck(p.from.m,t,.7,.38);if(s)srcs.push(s)}if(p.to){const s=C.pluck(p.to.m,t+.6,.9,.38);if(s)srcs.push(s)}document.querySelectorAll('#vlRows .vlRow').forEach(r=>r.classList.toggle('on',+r.dataset.i===i))}
async function vlVoices(){stopAll();const ctx=await ready($('vlStatus'));if(!ctx)return;const {A,B}=vlChords();const guideOnly=$('vlGuideOnly').checked;let t=ctx.currentTime+.08;
 vl.pairs.forEach((p,i)=>{const g=(p.from&&isGuide(A.r,A.q,p.from.m))||(p.to&&isGuide(B.r,B.q,p.to.m));if(guideOnly&&!g)return;if(p.from){const s=C.pluck(p.from.m,t,.6,.36);if(s)srcs.push(s)}if(p.to){const s=C.pluck(p.to.m,t+.45,.7,.36);if(s)srcs.push(s)}at(ctx,t,()=>document.querySelectorAll('#vlRows .vlRow').forEach(r=>r.classList.toggle('on',+r.dataset.i===i)));t+=1.05});
 at(ctx,t,()=>document.querySelectorAll('#vlRows .vlRow').forEach(r=>r.classList.remove('on')))}
function openVL(a,b,{scroll=true,aFrets,bFrets}={}){$('vlARoot').value=a.r;$('vlAQual').value=a.q;$('vlBRoot').value=b.r;$('vlBQual').value=b.q;vlFill('A',aFrets);vlFill('B',bFrets);vlRender();
 if(scroll){if(!$('harmonic').classList.contains('active'))goTab('harmonic');setTimeout(()=>$('vlPanel').scrollIntoView({behavior:'smooth',block:'start'}),60)}}

/* =====================================================================
   1 · WHERE SHOULD I GO NEXT?
   ===================================================================== */
function fnOf(K,mode,r){const d=mod(r-K);const m=mode==='minor'?{0:'home',3:'home',8:'away',2:'away',5:'away',7:'tension',10:'tension',11:'tension'}:{0:'home',4:'home',9:'home',2:'away',5:'away',8:'away',3:'home',7:'tension',11:'tension',10:'tension'};return m[d]||null}
function pcMotion(pa,pb){let total=0,max=0;const moved=pa.filter(p=>!pb.includes(p));for(const p of moved){let best=12;for(const q of pb){const d=Math.min(mod(q-p),mod(p-q));if(d<best)best=d}total+=best;max=Math.max(max,best)}return {total,max,moved:moved.length}}
const ROOTMOVE={0:'same root',1:'up a semitone',2:'up a step',3:'up a minor 3rd',4:'up a major 3rd',5:'up a 4th (down a 5th)',6:'a tritone',7:'up a 5th (down a 4th)',8:'down a major 3rd',9:'down a minor 3rd',10:'down a step',11:'down a semitone'};
function analyzeMove(K,mode,A,B){const kp=keyPcs(K,mode),pa=pcsOf(A.r,A.q),pb=pcsOf(B.r,B.q),outB=pb.filter(p=>!kp.includes(p));
 const harmonicV=mode==='minor'&&B.r===mod(K+7)&&isDom(B.q)&&outB.every(p=>p===mod(K+11));const inKey=!outB.length||harmonicV;
 const par=(mode==='minor'?MAJ:MIN).map(x=>mod(K+x)),borrowed=!inKey&&!isDom(B.q)&&B.q!=='dim7'&&pb.every(p=>kp.includes(p)||par.includes(p));
 const common=pa.filter(p=>pb.includes(p)),vm=pcMotion(pa,pb),rootIv=mod(B.r-A.r);
 const tags=[],pts=[];let pull=18,colour=8,primary='',newHome=null;
 const aTarget=isDom(A.q)&&!A.q.includes('sus')?mod(A.r+5):A.q==='7sus4'?mod(A.r+5):A.q==='dim7'?mod(A.r+1):null;
 if(aTarget!==null&&B.r===aTarget){pull+=50;tags.push('Resolves');pts.push(`${chord(A.r,A.q)} is a dominant aimed at ${R[aTarget]}: this is exactly where it wanted to go.`)}
 else if(aTarget!==null&&isDom(A.q)&&rootIv===2&&!isDom(B.q)){pull+=22;tags.push('Deceptive');pts.push(`${chord(A.r,A.q)} sets up ${R[aTarget]}, but this lands a step higher instead: the classic deceptive swerve.`)}
 else if(aTarget!==null&&!isDom(B.q)){pull-=6;pts.push(`${chord(A.r,A.q)} is pointing at ${R[aTarget]}; going here instead leaves that tension hanging.`)}
 if(isDom(B.q)&&B.q!=='7sus4'){const tgt=mod(B.r+5);
  if(B.r===mod(K+7)){tags.push('Dominant tension');primary='tension';pull+=26;pts.push(`It's the key's own 5 chord: it builds tension that wants to land on ${R[K]}.`)}
  else if(B.r===mod(A.r+1)&&isDom(B.q)){tags.push('Tritone sub');primary='colour';colour+=30;pull+=10;pts.push(`A tritone-sub style move: ${chord(B.r,B.q)} will slide down a semitone into ${R[mod(B.r-1)]}.`)}
  else if(kp.includes(tgt)||(mode==='major'&&tgt===mod(K+9))){tags.push('New direction');primary='direction';newHome=tgt;pull+=24;colour+=14;pts.push(`${chord(B.r,B.q)} is the 5 chord of ${R[tgt]} (degree ${DN(tgt-K)}). For a moment ${R[tgt]} becomes the target, so the next chord is now expected to be ${R[tgt]}.`)}
  else{tags.push('New direction');primary='direction';newHome=tgt;pull+=20;colour+=24;pts.push(`${chord(B.r,B.q)} points at ${R[tgt]}, which isn't in ${kname(K,mode)}. Follow it and you're changing key.`)}}
 if(B.q==='7sus4'){tags.push('Soft dominant');primary=primary||'tension';pull+=12;pts.push(`A sus dominant: it leans toward ${R[mod(B.r+5)]} without the leading tone, so the pull is gentle.`)}
 if(B.q==='dim7'){const tgt=mod(B.r+1);tags.push('Leading chord');primary=primary||'tension';pull+=22;pts.push(`A diminished 7 a semitone under ${R[tgt]}: it pulls into ${R[tgt]} (the same shape can also resolve to ${[3,6,9].map(o=>R[mod(tgt+o)]).join(', ')}).`)}
 if(inKey){tags.unshift('In the key');primary=primary||'diatonic'}
 else if(borrowed){tags.unshift('Borrowed');primary=primary||'borrowed';colour+=32;pts.push(`Borrows ${outB.map(p=>`${R[p]} (${DN(p-K)})`).join(', ')} from ${R[K]} ${mode==='major'?'minor':'major'}: same kind of job, ${mode==='major'?'darker':'brighter'} colour.`)}
 else if(!isDom(B.q)&&B.q!=='dim7'){tags.unshift('Outside the key');colour+=38;primary=primary||'voice'}
 const fA=fnOf(K,mode,A.r),fB=fnOf(K,mode,B.r);const bIsSecondary=primary==='direction';
 if(fA&&fB&&!bIsSecondary&&!(aTarget!==null&&B.r===aTarget)){const flow={home:{away:18,tension:10,home:4},away:{tension:20,home:10,away:5},tension:{home:22,away:-6,tension:3}}[fA][fB];pull+=flow;
  pts.push({'home>away':`Home → away: opens the progression up.`,'away>tension':`Away → tension: the classic setup. The move home after this will feel earned.`,'tension>home':`Tension → home: resolution.`,'home>tension':`Home → tension straight away: it works, but it skips the setup.`,'away>home':`Away → home without the 5 chord: a softer, plagal-style landing.`,'tension>away':`Tension → away: it steps backwards, and the pull fizzles unless that's what you want.`,'home>home':`Stays in the home zone: it extends home instead of moving the story on.`,'away>away':`Stays in the away zone: it extends the departure.`,'tension>tension':`Tension → tension: it stacks up the pull.`}[fA+'>'+fB])}
 if(rootIv===5){pull+=12;tags.push('Strong root motion');pts.push(`The root goes up a 4th (down a 5th), the strongest-sounding root motion.`)}else if(rootIv===7)pull+=3;
 if(B.q===A.q&&(rootIv===1||rootIv===11)&&!isDom(B.q)){tags.push('Voice-leading move');primary=primary==='diatonic'?primary:'voice';pts.push(`Same shape slid a fret: this is parallel motion, which is colour rather than function.`)}
 const smooth=clamp(100-vm.total*10+common.length*7-(vm.max>3?15:0));
 if(common.length>=2&&vm.max<=2&&pull<48){if(!tags.includes('Voice-leading move'))tags.push('Smooth voice-leading');if(primary!=='direction'&&primary!=='tension'&&primary!=='diatonic')primary='voice';pts.push(`${common.length} shared notes (${common.map(p=>R[p]).join(', ')}); the other${vm.moved===1?'':'s'} move${vm.moved===1?'s':''} by ${vm.max<=1?'a semitone':'a step or less'}. It works mostly because it's smooth, not because it pulls.`)}
 else if(common.length)pts.push(`${common.length} shared note${common.length>1?'s':''}: ${common.map(p=>R[p]).join(', ')}. Root moves ${ROOTMOVE[rootIv]}.`);
 else pts.push(`No shared notes; the root moves ${ROOTMOVE[rootIv]}, so it's a bigger jump.`);
 colour+=outB.length*10+C.CHORDS[B.q].filter(d=>['9','11','13','♭9','♯9','♯11','♭13','6'].includes(d)).length*6;
 pull=clamp(pull);colour=clamp(colour);
 const verdict=pull>=70?'Strong, directed move from here.':pull>=48?'Clear forward motion.':smooth>=70?'Gentle: it runs on smoothness and colour more than pull.':colour>=55?'A colour move: it needs a melody or what comes next to justify it.':'Possible, but it needs a reason (melody, rhythm, or what comes after) to convince.';
 return {tags,pts,pull,smooth,colour,verdict,primary,newHome,inKey,common}}
const wn={cands:[]};
function wnKey(){return parseKey($('wnKey').value)}
function wnFrom(){return {r:+$('wnRoot').value,q:$('wnQual').value}}
function wnRenderChips(){const box=$('wnChips');box.replaceChildren();if(!wn.cands.length)box.append(el('span','micro','No candidates yet: add some, or press Suggest.'));wn.cands.forEach((c,i)=>{const chip=el('span','wnChip',chord(c.r,c.q));chip.append(btn('×','',()=>{wn.cands.splice(i,1);wnRender()},'Remove'));box.append(chip)})}
function wnRender(){wnRenderChips();const {K,mode}=wnKey(),A=wnFrom(),box=$('wnCards');box.replaceChildren();$('wnKeyPill').textContent=`${kname(K,mode)} · on ${chord(A.r,A.q)} (degree ${DN(A.r-K)})`;
 const res=wn.cands.map(B=>({B,a:analyzeMove(K,mode,A,B)}));if(!res.length){$('wnStatus').textContent='';return}
 const best=k=>res.reduce((x,y)=>y.a[k]>x.a[k]?y:x);const bP=best('pull'),bS=best('smooth'),bC=best('colour');
 for(const {B,a} of res){const card=el('div','wnCard'+(B===bP.B?' top':''));const head=el('div','wnHead');head.append(el('b','',chord(B.r,B.q)),el('small','',`degree ${DN(B.r-K)} · ${ROOTMOVE[mod(B.r-A.r)]}`));card.append(head);
  const tags=el('div','wnTags');if(B===bP.B)tags.append(el('span','badge2','Most directed'));if(B===bS.B)tags.append(el('span','badge2','Smoothest'));if(B===bC.B&&bC.a.colour>30)tags.append(el('span','badge2','Most colour'));a.tags.forEach(t=>tags.append(el('span','',t)));card.append(tags);
  const bars=el('div','wnBars');for(const [n,v] of [['Pull',a.pull],['Smooth',a.smooth],['Colour',a.colour]]){const row=el('div','wnBar');const i=el('i');i.style.setProperty('--v',v+'%');row.append(el('span','',n),i,el('span','',String(Math.round(v))));bars.append(row)}card.append(bars);
  card.append(el('div','wnVerdict',a.verdict));const ul=el('ul');a.pts.slice(0,4).forEach(p=>ul.append(el('li','',p)));card.append(ul);
  const row=el('div','buttonRow');row.append(btn('▶ Hear',`btn small primary`,()=>{const seq=smooth([A,B],{rootBass:true});if(a.newHome!==null){const q=keyPcs(K,mode).includes(mod(a.newHome+4))?'maj7':'m7';seq.push({...{r:a.newHome,q},frets:nearest(a.newHome,q,seq[1].frets)})}playSeq(seq,{status:$('wnStatus')});$('wnStatus').textContent=`${seq.map(c=>chord(c.r,c.q)).join(' → ')}${a.newHome!==null?' (with the chord it points to)':''}`},'Hear the move'),
   btn('Voices','btn small',()=>openVL(A,B),'Open in the Voice-leading lab'),btn('Go here next →','btn small',()=>{$('wnRoot').value=B.r;$('wnQual').value=B.q;wn.cands=suggest(K,mode,B);wnRender()},'Make this the chord you are on'));card.append(row);box.append(card)}
 $('wnStatus').textContent='Pull = how strongly it moves the harmony forward from here. Smooth = how little the voices move. Colour = how far it reaches outside plain key sounds.'}
function suggest(K,mode,A){const ext=C.CHORDS[A.q].some(d=>['9','11','13'].includes(d));const kinds=mode==='minor'?['min','hd','maj','min','min','maj','dom']:['maj','min','min','maj','dom','min','hd'];const Q=ext?{maj:'maj9',min:'m9',dom:'9',hd:'m7b5'}:{maj:'maj7',min:'m7',dom:'7',hd:'m7b5'};
 const steps=mode==='minor'?MIN:MAJ,kp=keyPcs(K,mode);const dia=steps.map((s,i)=>{let q=Q[kinds[i]];const r=mod(K+s);if(!pcsOf(r,q).every(p=>kp.includes(p))&&!(mode==='minor'&&i===6))q={maj9:'maj7',m9:'m7','9':'7'}[q]||q;if(mode==='minor'&&i===6)q='7';return {r,q}}).filter(c=>!(c.r===A.r&&c.q===A.q));
 const scored=dia.map(B=>({B,a:analyzeMove(K,mode,A,B)}));const out=[];const add=c=>{if(c&&!out.some(o=>o.r===c.r&&o.q===c.q)&&!(c.r===A.r&&c.q===A.q))out.push(c)};
 add(scored.slice().sort((x,y)=>y.a.pull-x.a.pull)[0]?.B);add(scored.filter(s=>!out.some(o=>o.r===s.B.r)).sort((x,y)=>y.a.smooth-x.a.smooth)[0]?.B);
 const tgt=mod(A.r+5);const secTarget=kp.includes(tgt)&&tgt!==A.r?tgt:mod(K+2);add({r:mod(secTarget+7),q:ext?'9':'7'});
 if(mode==='major')add({r:mod(K+5),q:ext?'m9':'m7'});else add({r:mod(K+5),q:ext?'maj9':'maj7'});
 if(!isDom(A.q))add({r:mod(K+7),q:ext?'9':'7'});else add({r:mod(A.r+6),q:A.q});
 return out.slice(0,5)}
function wnUseMap(){const h=HM();if(!h)return;const s=h.getState();$('wnKey').value=`${s.key}|${s.mode}`;const nc=h.neonChord&&h.neonChord();const c=s.view==='neon'&&nc?nc:s.selected&&s.view==='center'?{r:s.selected.r,q:s.selected.q}:s.focus;$('wnRoot').value=c.r;$('wnQual').value=c.q;wn.cands=suggest(s.key,s.mode,c);wnRender();$('wnStatus').textContent=`Loaded ${chord(c.r,c.q)} from the map, with a suggested spread of moves.`}

/* =====================================================================
   3 · CHORD-MOVE EAR TRAINER
   ===================================================================== */
const EH=[
 {id:'51',g:'Core',name:'5 → 1',seq:[[7,'dom'],[0,'maj']],desc:'Full dominant resolution: tension straight home. The 3 of the 5 chord rises to 1.'},
 {id:'41',g:'Core',name:'4 → 1',seq:[[5,'maj'],[0,'maj']],desc:'Plagal "amen" landing: softer than 5 → 1, with no leading tone.'},
 {id:'251',g:'Core',name:'2 → 5 → 1',seq:[[2,'min'],[7,'dom'],[0,'maj']],desc:'Setup, tension, home: the most common cadence in pop and jazz.'},
 {id:'56',g:'Core',name:'5 → 6 (deceptive)',seq:[[7,'dom'],[9,'min']],desc:'It sets up 1, then lands on the relative minor instead. Listen for the "wait, what?" moment.'},
 {id:'m41',g:'Borrowed',name:'minor 4 → 1',seq:[[5,'min'],[0,'maj']],desc:'Borrowed from the parallel minor: the ♭6 inside the minor 4 falls to 5. Bittersweet.'},
 {id:'b71',g:'Borrowed',name:'♭7 → 1',seq:[[10,'maj'],[0,'maj']],desc:'Borrowed ♭7 rising a whole step home: rock/modal, with no leading tone.'},
 {id:'b6b71',g:'Borrowed',name:'♭6 → ♭7 → 1',seq:[[8,'maj'],[10,'maj'],[0,'maj']],desc:'The "epic" climb: two borrowed chords stepping up into 1.'},
 {id:'5s1',g:'Borrowed',name:'5sus → 1',seq:[[7,'sus7'],[0,'maj']],desc:'Soft dominant: the 4 in the 5 chord is already the home note, so it exhales.'},
 {id:'36',g:'Chromatic',name:'dominant 3 → 6',seq:[[4,'dom'],[9,'min']],desc:'Secondary dominant: the 3 chord turned major/dominant points hard at 6.'},
 {id:'d1',g:'Chromatic',name:'7°7 → 1',seq:[[11,'dim'],[0,'maj']],desc:'Diminished leading chord a semitone under 1: several notes resolve by semitone.'},
 {id:'tt',g:'Chromatic',name:'♭2 → 1 (tritone sub)',seq:[[1,'dom'],[0,'maj']],desc:'Tritone sub for the 5 chord: same tension, but the bass slides down a semitone home.'},
 {id:'vamp',g:'Chromatic',name:'1 → 1sus4 → 1',seq:[[0,'maj'],[0,'sus4'],[0,'maj']],desc:'Sus vamp: only the 3 lifts to 4 and back. The bass never moves.'}];
const EHQ={triads:{maj:'maj',min:'min',dom:'7',dim:'dim7',sus7:'7sus4',sus4:'sus4'},sevenths:{maj:'maj7',min:'m7',dom:'7',dim:'dim7',sus7:'7sus4',sus4:'sus4'}};
const eh={q:null,answered:false,stats:{}};try{eh.stats=JSON.parse(localStorage.getItem('guitarlab-eh-stats')||'{}')||{}}catch(e){}
function ehSave(){try{localStorage.setItem('guitarlab-eh-stats',JSON.stringify(eh.stats))}catch(e){}}
function ehPool(){return EH.filter(m=>{const c=document.querySelector(`#ehPool input[value="${m.id}"]`);return c&&c.checked})}
function ehBuild(move,K){const fl=EHQ[$('ehFlavour').value]||EHQ.sevenths;const vamp=move.id==='vamp';return move.seq.map(([off,kind])=>({r:mod(K+off),q:vamp?EHQ.triads[kind]:fl[kind]}))}
function ehRenderStats(){const box=$('ehStats');box.replaceChildren();const ids=EH.filter(m=>eh.stats[m.id]);if(!ids.length)return;box.append(el('div','eyebrow','Your accuracy by move'));let worst=null;
 ids.forEach(m=>{const s=eh.stats[m.id],p=Math.round(100*s.right/s.total);if(s.total>=3&&(!worst||p<worst.p))worst={m,p};const row=el('div','ehStat');const i=el('i');i.style.setProperty('--v',p+'%');row.append(el('span','',m.name),i,el('span','',`${s.right}/${s.total}`));box.append(row)});
 if(worst&&worst.p<80)box.append(el('p','micro',`Weakest so far: ${worst.m.name}. Try a session with only that and one other move ticked.`));box.append(btn('Reset stats','btn small',()=>{eh.stats={};ehSave();ehRenderStats()}))}
function ehRenderAnswers(){const box=$('ehAnswers');box.replaceChildren();ehPool().forEach(m=>{const b=btn(m.name,'',()=>ehAnswer(m,b));b.dataset.id=m.id;b.disabled=!eh.q||eh.answered;box.append(b)});if(!ehPool().length)box.append(el('p','micro','Tick at least two moves on the left.'))}
async function ehPlay(withRef=true){if(!eh.q)return;const ctx=await ready($('ehStatus'));if(!ctx)return;const seq=[...(withRef&&$('ehRef').checked?[eh.q.ref]:[]),...eh.q.chords];stopAll();let t=ctx.currentTime+.08;seq.forEach((c,i)=>{strumAt(c.frets,t,1.0,.21);t+=(withRef&&$('ehRef').checked&&i===0)?1.7:1.15});$('ehStatus').textContent=withRef&&$('ehRef').checked?'The 1 chord, a pause, then the move.':'The move again.'}
function ehNew(){const pool=ehPool();if(pool.length<2){$('ehStatus').textContent='Tick at least two moves to quiz yourself on.';return}let move=pool[Math.floor(Math.random()*pool.length)];if(eh.q&&pool.length>2&&move.id===eh.q.move.id)move=pool[(pool.indexOf(move)+1)%pool.length];
 const kv=$('ehKey').value,K=kv==='rand'?Math.floor(Math.random()*12):+kv;const chords=ehBuild(move,K);const ref={r:K,q:EHQ[$('ehFlavour').value].maj};const all=smooth([ref,...chords],{rootBass:true});
 eh.q={move,K,ref:all[0],chords:all.slice(1)};eh.answered=false;$('ehPrompt').textContent=kv==='rand'?'Key: hidden. Name the move.':`Key of ${R[K]}. Name the move.`;$('ehResult').replaceChildren();$('ehAfter').hidden=true;ehRenderAnswers();ehPlay(true)}
function ehAnswer(m,b){if(!eh.q||eh.answered)return;eh.answered=true;const ok=m.id===eh.q.move.id;const s=eh.stats[eh.q.move.id]||{right:0,total:0};s.total++;if(ok)s.right++;eh.stats[eh.q.move.id]=s;ehSave();eh.mine=m;
 document.querySelectorAll('#ehAnswers button').forEach(x=>{x.disabled=true;if(x.dataset.id===eh.q.move.id)x.classList.add('right');else if(x===b)x.classList.add('wrong')});
 const res=$('ehResult');res.replaceChildren();res.append(el('b','',ok?'✓ Correct: ':'✗ It was: '),document.createTextNode(`${eh.q.move.name} in ${R[eh.q.K]} major: ${eh.q.chords.map(c=>chord(c.r,c.q)).join(' → ')}.`),el('br'),document.createTextNode(eh.q.move.desc));
 if(!ok){res.append(el('br'),el('br'));res.append(document.createTextNode(`You picked ${m.name}. Press "Hear my answer" to compare the two in the same key.`))}$('ehAfter').hidden=false;$('ehHearMine').hidden=ok;ehRenderStats()}
function ehHearMine(){if(!eh.q||!eh.mine)return;const seq=smooth([eh.q.ref,...ehBuild(eh.mine,eh.q.K)],{rootBass:true});playSeq(seq,{status:$('ehStatus')});$('ehStatus').textContent=`Your answer, ${eh.mine.name}: ${seq.slice(1).map(c=>chord(c.r,c.q)).join(' → ')}.`}
function ehInit(){fillSel($('ehKey'),[['rand','Random each time'],...rootPairs]);const pool=$('ehPool');let g='';EH.forEach((m,i)=>{if(m.g!==g){g=m.g;pool.append(el('div','grp',g.toUpperCase()))}const l=el('label');const c=el('input');c.type='checkbox';c.value=m.id;c.checked=i<5;c.addEventListener('change',ehRenderAnswers);l.append(c,el('span','',m.name));pool.append(l)});ehRenderAnswers();ehRenderStats();
 $('ehNew').addEventListener('click',ehNew);$('ehAgain').addEventListener('click',()=>ehPlay(false));$('ehHome').addEventListener('click',async()=>{const K=eh.q?eh.q.K:(+$('ehKey').value||0);const f=eh.q?eh.q.ref.frets:nearest(K,EHQ[$('ehFlavour').value].maj,null,{rootBass:true});stopAll();const ctx=await ready($('ehStatus'));if(ctx)strumAt(f,ctx.currentTime+.05,1.6,.22)});
 $('ehHearMine').addEventListener('click',ehHearMine);$('ehHearRight').addEventListener('click',()=>ehPlay(true));$('ehToMap').addEventListener('click',()=>{if(!eh.q)return;const c=eh.q.chords,a=c[c.length-2],b=c[c.length-1];openVL(a,b,{aFrets:a.frets,bFrets:b.frets})});
 document.querySelectorAll('[data-earmode]').forEach(b=>b.addEventListener('click',()=>{const h=b.dataset.earmode==='harmony';document.querySelectorAll('[data-earmode]').forEach(x=>x.classList.toggle('on',x===b));$('earMelody').hidden=h;$('earHarmony').hidden=!h}))}

/* =====================================================================
   5 · HARMONIZER — chord-melody workbench
   ===================================================================== */
const HZQ={triads:{maj:'maj',min:'min',dom:'7',hd:'m7b5',dim:'dim7'},sevenths:{maj:'maj7',min:'m7',dom:'7',hd:'m7b5',dim:'dim7'},colour:{maj:'maj9',min:'m9',dom:'9',hd:'m7b5',dim:'dim7'}};
const TEXLABEL={full:'Full grip',shell:'Shell',frag:'Fragment',dyad:'Dyad',bass:'Bass + melody',pedal:'Over the pedal',none:'Melody only'};
const HZSTYLES=[{id:'diatonic',name:'Diatonic',desc:'Only chords from the key. Clear and singable: the baseline to compare everything else with.'},{id:'borrowed',name:'Borrowed',desc:''},{id:'chromatic',name:'Chromatic',desc:'Secondary dominants and passing diminished chords that point at the next chord.'},{id:'jazz',name:'Jazz',desc:'Colour chords, 2–5s, tritone subs and backdoor ♭7s. The melody is allowed to sit on a 9, 11 or 13.'},{id:'planing',name:'Planing',desc:'One shape slid through the key under every melody note. Great for runs, fills and moving lines.'},{id:'pedal',name:'Pedal',desc:'The bass holds one note while the harmony above it changes: tension and release over a drone.'}];
const hz={notes:[],sel:-1,style:'diatonic',opts:{},idx:{},lastK:0,swapAt:-1,selSlot:-1,playToken:0};
let hzSaves=[];try{hzSaves=JSON.parse(localStorage.getItem('guitarlab-hz-saves')||'[]');if(!Array.isArray(hzSaves))hzSaves=[]}catch(e){hzSaves=[]}
const PRESETS=[['','Choose a preset line…'],['3 2 1:2','3 · 2 · 1  (simple cadence)'],['5 6 5 3:2','5 · 6 · 5 · 3'],['1 2 3 5:2','1 · 2 · 3 · 5'],['8 7 6 5:2','8 · 7 · 6 · 5  (descending)'],['3 4 5 6 5:2','3 · 4 · 5 · 6 · 5'],['5 4 3 2 1:2','5 · 4 · 3 · 2 · 1  (scale down)'],['1 3 5 6 5 3:2','1 · 3 · 5 · 6 · 5 · 3'],['6 5 3 2 1:2','6 · 5 · 3 · 2 · 1'],['5:2 3 2 1:2 7 1:2','5 · 3 · 2 · 1 · 7 · 1  (with a lead-in)'],['3:2 #4 5:2 6 5:2 b3:2 2','3 · ♯4 · 5 · 6 · 5 · ♭3 · 2  (chromatic)']];
function hzKeyOld(){return {K:+$('hzKey').value,mode:$('hzMode').value}}
function tonicBase(K){return K<=6?60+K:48+K}
const degSemis=mode=>hzScale(mode);
const LENS_OLD=[[.5,'½ beat'],[1,'1 beat'],[1.5,'1½ beats'],[2,'2 beats'],[3,'3 beats'],[4,'4 beats']];
const combos=(arr,k)=>{const out=[];const rec=(st,acc)=>{if(acc.length===k){out.push(acc.slice());return}for(let i=st;i<arr.length;i++){acc.push(arr[i]);rec(i+1,acc);acc.pop()}};rec(0,[]);return out};

/* ---------- melody editing ---------- */
function nearOct(m,prev){if(prev===undefined)return m;const o=[m-12,m,m+12].filter(x=>x>=52&&x<=84);return o.sort((a,b)=>Math.abs(a-prev)-Math.abs(b-prev))[0]??m}
function hzAddSemiOld(semi){const {K}=hzKey();const base=tonicBase(K)+semi;
 if(hz.sel>=0&&hz.notes[hz.sel]){const prev=hz.sel>0?hz.notes[hz.sel-1].m:undefined;hz.notes[hz.sel].m=nearOct(base,prev??hz.notes[hz.sel].m);pluckNote(hz.notes[hz.sel].m);hzChanged();return}
 if(hz.notes.length>=48){$('hzStatus').textContent='48 notes maximum for now.';return}const prev=hz.notes.length?hz.notes.at(-1).m:undefined;const m=nearOct(base,prev);hz.notes.push({m,len:1,chord:false});pluckNote(m);hzChanged()}
async function pluckNote(m){const ctx=await ready(null);if(ctx){const s=C.pluck(m,ctx.currentTime+.02,.7,.36);if(s)srcs.push(s)}}
function parseLineOld(txt){const {K}=hzKey();const out=[];let prev;for(const tok of String(txt).trim().split(/[\s|]+/).filter(Boolean)){const mm=tok.match(/^([b♭#♯]?)(\d{1,2})(['’]*)(,*)(?::(\d*\.?\d+))?$/);if(!mm)return {error:`Couldn't read “${tok}”. Use degrees like 3, b3, #4, 8, with optional :2 for length.`};
  const n=+mm[2];if(n<1||n>14)return {error:`Degree ${n} is out of range (1–14).`};let semi=MAJ[(n-1)%7]+12*Math.floor((n-1)/7)+(/[b♭]/.test(mm[1])?-1:/[#♯]/.test(mm[1])?1:0);let m=nearOct(tonicBase(K)+mod(semi),prev);if(n>=8&&prev===undefined)m=tonicBase(K)+semi;m+=12*mm[3].length-12*mm[4].length;m=Math.max(48,Math.min(86,m));const len=mm[5]?Math.max(.5,Math.min(8,+mm[5])):1;out.push({m,len,chord:false});prev=m}
 return {notes:out}}
function hzLineTextOld(){const {K}=hzKey();return hz.notes.map(n=>{const d=DN(n.m-K).replace('♭','b').replace('♯','#');return d+(n.len!==1?':'+n.len:'')}).join(' ')}
function hzRenderPad(){const {mode}=hzKey(),pad=$('hzPad');pad.replaceChildren();const steps=degSemis(mode);steps.forEach(s=>pad.append(btn(DN(s),'',()=>hzAddSemi(s),'Add degree '+DN(s))));const sub=el('div','earPad hzChrom');[...Array(12).keys()].filter(s=>!steps.includes(s)).forEach(s=>sub.append(btn(DN(s),'',()=>hzAddSemi(s),'Add chromatic degree '+DN(s))));pad.append(sub);const rb=btn('','hzRestBtn',()=>hzAddRest(),'Add a rest (silence) after the selected or last note');rb.innerHTML='<svg class="hzRestIco" viewBox="0 0 10 22" aria-hidden="true"><path d="M3 1l5 6-3.5 3.5L9 16c-2.6-1-5.2-.2-3.4 3.8-3.6-1.8-3.8-6 .2-6.2L1 7.8 4.6 4z"/></svg><span>Rest</span>';pad.append(rb)}
function hzRenderMelOld(){const box=$('hzMelody'),{K,mode}=hzKey();box.replaceChildren();const segStarts=new Set(hzSegments().map(s=>s.start));
 if(!hz.notes.length){box.append(el('p','hint','Tap degrees on the left, type a line, or choose a preset.'));$('hzLineTitle').textContent='Melody';$('hzNoteTools').hidden=true;return}
 hz.notes.forEach((n,i)=>{const b=btn('','hzNote'+(i===hz.sel?' sel':'')+(segStarts.has(i)?' chordOn':''),()=>{hz.sel=hz.sel===i?-1:i;pluckNote(n.m);hzRenderMel()},`${DN(n.m-K)} · ${C.noteName(n.m)} · ${n.len} beat${n.len===1?'':'s'}${segStarts.has(i)?' · chord here':''}`);b.style.minWidth=(44+Math.min(4,n.len)*14)+'px';
  b.append(el('i','',segStarts.has(i)?'●':''),el('b','',DN(n.m-K)),el('small','',C.noteName(n.m)),el('span','hzLen',n.len===.5?'½':String(n.len)));box.append(b)});
 $('hzLineTitle').textContent=`${R[K]} ${mode}: ${hz.notes.map(n=>DN(n.m-K)).join(' – ')}`;const tools=$('hzNoteTools');tools.hidden=hz.sel<0;
 if(hz.sel>=0){const n=hz.notes[hz.sel];$('hzSelLabel').textContent=`Note ${hz.sel+1}: ${DN(n.m-K)} (${C.noteName(n.m)})`;$('hzLenSel').value=String(n.len);$('hzChordHere').textContent=segStarts.has(hz.sel)?'Chord here ✓':'No chord here';$('hzChordHere').disabled=hz.sel===0}}
function hzFreshLine(){if($('hzRhythm').value==='manual'){$('hzRhythm').value='note';$('hzStatus').textContent='New line loaded, so chords are back on every note. Switch to Manual again to place them yourself.'}}
function hzChangedOld(){hzRenderMel();$('hzText').value=hzLineText();if(hz.notes.length)hzCompute();else{hz.opts={};$('hzResults').replaceChildren()}}

/* ---------- segments (where chords fall) ---------- */
function hzSegmentsOld(){const rm=$('hzRhythm').value;let pos=0;const segs=[];hz.notes.forEach((n,i)=>{let on=i===0;if(i>0){if(rm==='note')on=true;else if(rm==='beat2')on=Math.abs(pos%2)<1e-6;else if(rm==='bar')on=Math.abs(pos%4)<1e-6;else on=!!n.chord}
 if(on||!segs.length)segs.push({start:i,notes:[n],beat:pos});else segs.at(-1).notes.push(n);pos+=n.len});segs.forEach(s=>s.beats=s.notes.reduce((a,n)=>a+n.len,0));return segs}

/* ---------- chord pools + fit ---------- */
function hzFit(ch,m,style){const iv=mod(m-ch.r),pcs=pcsOf(ch.r,ch.q).map(p=>mod(p-ch.r));
 if(pcs.includes(iv)){const d=C.CHORDS[ch.q].find(x=>C.DEG[x]===iv);const w={'1':2,'3':3,'♭3':3,'5':1.6,'7':2.6,'♭7':2.6,'9':2.3,'♭9':1.8,'♯9':1.8,'11':2,'♯11':2.1,'13':2.3,'♭13':1.8,'6':2.3,'2':1.7,'4':1.7,'♭5':1.5,'♯5':1.5}[d]??1.5;return {ok:true,w,d}}
 if(style==='jazz'||style==='any'){let tens={};if(isDom(ch.q))tens={2:'9',9:'13',1:'♭9',3:'♯9',8:'♭13'};else if(isMinQ(ch.q)&&!isDimQ(ch.q))tens={2:'9',5:'11'};else if(['maj7','maj9','maj13','6','6/9','maj'].includes(ch.q))tens={2:'9',9:'13',6:'♯11'};if(tens[iv])return {ok:true,w:2.4,d:tens[iv],ext:true}}
 return {ok:false}}
function hzPoolOld(K,mode,style,vocab){const Q=HZQ[style==='jazz'?'colour':vocab],kp=hzKP(K,mode),steps=degSemis(mode);const kinds=hzKinds(mode);
 const fitQ=(r,kind,want)=>{for(const q of [want,HZQ.sevenths[kind],HZQ.triads[kind]])if(pcsOf(r,q).every(p=>kp.includes(p)))return q;return HZQ.triads[kind]};
 const pool=steps.map((s,i)=>{const r=mod(K+s);const q=fitQ(r,kinds[i],Q[kinds[i]]);const c={r,q,cat:'diatonic',deg:DN(s)};if(isDom(q))c.target=mod(r+5);return c});
 if(mode==='minor'&&hzModal()==='minor')pool.push({r:mod(K+7),q:style==='jazz'?'7b9':Q.dom,cat:'diatonic',deg:'5',target:K,note:'harmonic-minor 5'});
 if(style==='diatonic')return pool;const add=c=>{if(!pool.some(p=>p.r===c.r&&p.q===c.q))pool.push(c)};
 if(style==='borrowed'||style==='jazz'||style==='any'){const B=mode==='major'?[[5,'min'],[8,'maj'],[10,style==='borrowed'?'maj':'dom'],[3,'maj'],[2,'hd']]:(style==='jazz'?[[5,'maj'],[2,'min']]:[[5,'maj'],[0,'maj'],[2,'min']]);B.forEach(([o,kind])=>{const c={r:mod(K+o),q:Q[kind],cat:'borrowed',deg:DN(o)};if(kind==='dom'){c.target=K;c.backdoor=true}add(c)})}
 if(style==='chromatic'||style==='jazz'||style==='any'){const targets=pool.filter(p=>p.cat==='diatonic'&&!isDimQ(p.q)&&!isDom(p.q));targets.forEach(t=>{const minorT=isMinQ(t.q);const dq=style==='jazz'?(minorT?'7b9':'13'):Q.dom;const dr=mod(t.r+7);if(!(dr===mod(K+7)&&t.r===K))add({r:dr,q:dq,cat:'secondary',deg:DN(dr-K),target:t.r});
  if(style!=='jazz')add({r:mod(t.r-1),q:'dim7',cat:'passing',deg:DN(t.r-1-K),target:t.r});if(style!=='chromatic'){add({r:mod(t.r+1),q:'9',cat:'tritone',deg:DN(t.r+1-K),target:t.r});add({r:mod(dr+7),q:minorT?'m7b5':'m9',cat:'iiV',deg:DN(dr+7-K),dom:dr})}})}
 return pool}
function hzTransOld(p,c,K,mode){let s={5:3,9:1.4,2:1.2,10:1,8:1.2,3:.5,7:.4,0:-1.2,1:0,11:.7,4:.3,6:-.4}[mod(c.r-p.r)]??0;if(p.r===c.r&&p.q===c.q)s-=2.6;
 if(p.target!==undefined){if(c.r===p.target)s+=4.6;else s-=2.4}if(p.cat==='iiV'&&c.r===p.dom)s+=3.2;
 const fa=fnOf(K,mode,p.r),fb=fnOf(K,mode,c.r);if(fa&&fb&&!['secondary','tritone','passing'].includes(p.cat)){s+={home:{away:1.3,tension:.6,home:0},away:{tension:1.4,home:.8,away:0},tension:{home:1.4,away:-1,tension:0}}[fa][fb]}
 if(p.cat!=='diatonic'&&c.cat!=='diatonic'&&!(p.target!==undefined&&c.r===p.target)&&!(p.cat==='iiV'&&c.r===p.dom))s-=1.2;return s}
function segWeightOld(ch,seg,i,n,style,K){const f=hzFit(ch,seg.notes[0].m,style);if(!f.ok)return null;let w=f.w*1.4;for(let k=1;k<seg.notes.length;k++){const f2=hzFit(ch,seg.notes[k].m,style);w+=f2.ok?f2.w*.4:(Math.abs(seg.notes[k].m-seg.notes[k-1].m)<=2?0:-2.5)}
 if(ch.cat!=='diatonic')w+=style==='diatonic'?0:1.1;if(f.ext)w+=.6;
 if(i===0){if(ch.r===K&&ch.cat==='diatonic')w+=3;else if(ch.cat!=='diatonic')w-=1.5}
 if(i===n-1){const md=mod(seg.notes.at(-1).m-K);if(ch.r===K&&!isDom(ch.q))w+=4.5;else if(ch.r===mod(K+7)&&[2,7,11].includes(md))w+=.5;else w-=3.5;if(isDom(ch.q)&&ch.r!==mod(K+7))w-=3}
 return {ch,w,d:f.d,ext:!!f.ext}}
function dpRunOld(style,segs,penal){const {K,mode}=hzKey(),vocab=$('hzVocab').value,pool=hzPool(K,mode,style,vocab);
 const cands=segs.map((seg,i)=>{let list=pool.map(ch=>segWeight(ch,seg,i,segs.length,style,K)).filter(Boolean);list.forEach(c=>{c.w-=2.4*(penal.get(i+'|'+c.ch.r+'|'+c.ch.q)||0)});if(!list.length)list=[{ch:pool[0],w:-6,d:'—',ext:false,clash:true}];return list});
 const layers=[cands[0].map(c=>{const o=[null,null];o[c.ch.cat!=='diatonic'?1:0]={s:c.w,back:null};return o})];
 for(let i=1;i<cands.length;i++){layers.push(cands[i].map(c=>{const o=[null,null],sp=c.ch.cat!=='diatonic'?1:0;cands[i-1].forEach((pc,pj)=>{for(let pf=0;pf<2;pf++){const st=layers[i-1][pj][pf];if(!st)continue;const nf=pf||sp,v=st.s+c.w+hzTrans(pc.ch,c.ch,K,mode);if(!o[nf]||v>o[nf].s)o[nf]={s:v,back:[pj,pf]}}});return o}))}
 const want=style==='diatonic'?0:1;let best=null;for(const f of [want,1-want]){layers.at(-1).forEach((o,j)=>{if(o[f]&&(!best||o[f].s>best.s))best={s:o[f].s,j,f}});if(best)break}if(!best)return null;
 const slots=[];let j=best.j,f=best.f;for(let i=cands.length-1;i>=0;i--){const c=cands[i][j];slots.unshift({ch:c.ch,d:c.d,ext:c.ext,clash:!!c.clash});const st=layers[i][j][f];if(!st.back)break;[j,f]=st.back}return slots}
function kbestOld(style,segs,max=6){const out=[],seen=new Set(),penal=new Map();for(let t=0;t<max*3&&out.length<max;t++){const slots=dpRun(style,segs,penal);if(!slots)break;const sig=slots.map(s=>s.ch.r+s.ch.q).join(',');slots.forEach((s,i)=>{const k=i+'|'+s.ch.r+'|'+s.ch.q;penal.set(k,(penal.get(k)||0)+1)});if(seen.has(sig))continue;seen.add(sig);out.push({segs,slots})}return out}
function planingOpts(){const {K,mode}=hzKey(),steps=degSemis(mode),vocab=$('hzVocab').value,Q=HZQ[vocab==='colour'?'sevenths':vocab],kp=hzKP(K,mode);const kinds=hzKinds(mode);
 const segs=hz.notes.map((n,i)=>({start:i,notes:[n],beat:0,beats:n.len}));let pos=0;segs.forEach(s=>{s.beat=pos;pos+=s.beats});
 const roles=[['root',0],['3',2],['5',4]];const res=roles.map(([name,stepsBelow])=>{const slots=hz.notes.map(n=>{const pc=mod(n.m-K),idx=steps.indexOf(pc);if(idx<0)return null;const ri=mod(idx-stepsBelow,7),r=mod(K+steps[ri]);let q=Q[kinds[ri]];if(!pcsOf(r,q).every(p=>kp.includes(p)))q=HZQ.triads[kinds[ri]];const f=hzFit({r,q},n.m,'planing');return {ch:{r,q,cat:'diatonic',deg:DN(steps[ri])},d:f.ok?f.d:'—',ext:false}});
  for(let i=0;i<slots.length;i++)if(!slots[i]){let j=-1;for(let d=1;d<slots.length&&j<0;d++){if(slots[i+d]&&!slots[i+d].chromatic)j=i+d;else if(slots[i-d]&&!slots[i-d].chromatic)j=i-d}const base=j>=0?slots[j]:{ch:{r:K,q:Q.maj}};const off=j>=0?hz.notes[i].m-hz.notes[j].m:0;const ch={r:mod(base.ch.r+off),q:base.ch.q,cat:'planing',deg:DN(base.ch.r+off-K)};const f=hzFit(ch,hz.notes[i].m,'planing');slots[i]={ch,d:f.ok?f.d:'—',ext:false,chromatic:true}}
  let score=0;if(slots[0].ch.r===K)score+=2;if(slots.at(-1).ch.r===K)score+=3;if(name==='root')score+=.5;return {segs,slots,score,role:name}});
 return res.sort((a,b)=>b.score-a.score)}
function pedalOptsOld(segs){const {K}=hzKey();const base=kbest('diatonic',segs,3);const out=[];for(const ped of [K,mod(K+7)])for(const o of base){out.push({segs,slots:o.slots.map(s=>({...s,ch:{...s.ch}})),pedal:ped})}return out.slice(0,6)}

/* ---------- voicing engine: melody always on top ---------- */
function cmVoicings(ch,m,tex,ctx={}){const pcs=pcsOf(ch.r,ch.q),guide=guideDegs(ch.q).map(d=>mod(ch.r+C.DEG[d])),melPc=mod(m);const bassPc=tex==='pedal'?ctx.bassPc:ch.r;const pos=ctx.pos||null,prevAvg=ctx.prevAvg;
 const sizes={full:[3,4],shell:[2],frag:[2],dyad:[1],bass:[1],pedal:[2,3]}[tex]||[2];const out=[];
 for(const top of [5,4,3,2]){const f=m-T[top];if(f<0||f>17)continue;const lower=[...Array(top).keys()];
  for(const k of sizes){if(k>lower.length)continue;for(const combo of combos(lower,k)){
   const needBass=['shell','bass','pedal'].includes(tex);if(needBass&&combo[0]>(tex==='pedal'?1:2))continue;
   const opts=combo.map((s,ci)=>{const o=[],lo=Math.max(0,f-5),hi=Math.min(17,f+5);const ok=mm=>{const pc=mod(mm);if(needBass&&ci===0)return pc===bassPc;return pcs.includes(pc)};for(let ff=lo;ff<=hi;ff++){const mm=T[s]+ff;if(mm<m&&ok(mm))o.push(ff)}if(T[s]<m&&ok(T[s])&&!o.includes(0))o.push(0);if(needBass&&ci===0&&!o.length){for(let ff=0;ff<=12;ff++){const mm=T[s]+ff;if(mm<m&&ok(mm)){o.push(ff);break}}}return o});
   if(opts.some(o=>!o.length))continue;
   const rec=(i,acc)=>{if(i===combo.length){const frs=[...acc,f],strs=[...combo,top],mids=frs.map((x,j)=>T[strs[j]]+x);for(let j=1;j<mids.length;j++)if(mids[j]<=mids[j-1])return;
     const fretted=frs.filter((x,j)=>x>0&&!(needBass&&j===0&&x===0));const upperFr=frs.slice(needBass?1:0).filter(x=>x>0);const allFr=frs.filter(x=>x>0);const span=allFr.length?Math.max(...allFr)-Math.min(...allFr):0;const uSpan=upperFr.length?Math.max(...upperFr)-Math.min(...upperFr):0;if(uSpan>4||span>(needBass?5:4))return;
     const used=new Set(mids.map(x=>mod(x))),lowerPcs=mids.slice(0,-1).map(x=>mod(x));let sc=0;
     const gHave=guide.filter(p=>used.has(p)).length,gNeed=guide.filter(p=>p!==melPc).length;sc+=gHave*5;if(tex==='full'){sc+=used.size*2;if(mod(mids[0])===ch.r)sc+=3;if(gHave<Math.min(2,guide.length))sc-=6}
     if(tex==='shell'){const mid=lowerPcs[1];if(guide.includes(mid))sc+=6;else sc-=8}
     if(tex==='frag'){if(lowerPcs.includes(ch.r))sc-=1.5;if(gNeed&&!lowerPcs.some(p=>guide.includes(p)))sc-=6;if(combo[1]!==top-1||combo[0]!==top-2)sc-=1.2}
     if(tex==='dyad'){const iv=m-mids[0];if(guide.includes(lowerPcs[0]))sc+=4;if([3,4,8,9].includes(iv))sc+=3;else if([5,7].includes(iv))sc+=1;else sc-=2;if(top-combo[0]>2)sc-=2}
     if(tex==='bass'){if(m-mids[0]<7)sc-=6}
     if(tex==='pedal'){if(frs[0]===0)sc+=2;if(!lowerPcs.slice(1).some(p=>guide.includes(p)))sc-=3}
     sc-=span*1.1;if(!needBass)for(let j=1;j<strs.length;j++)sc-=(strs[j]-strs[j-1]-1)*.6;else for(let j=2;j<strs.length;j++)sc-=(strs[j]-strs[j-1]-1)*.6;
     sc+=frs.filter(x=>x===0).length*($('hzOpen')&&$('hzOpen').checked?3.2:.4);sc+=top===5?.6:top===4?.3:0;
     const avg=allFr.length?allFr.reduce((a,b)=>a+b,0)/allFr.length:0;if(pos){if(f<pos[0]||f>pos[1])sc-=Math.min(Math.abs(f-pos[0]),Math.abs(f-pos[1]))*.9;else sc+=2}if(prevAvg!=null)sc-=Math.abs(avg-prevAvg)*.4;else sc-=Math.abs(avg-5)*.15;
     const shape=Array(6).fill(null);strs.forEach((s,j)=>shape[s]=frs[j]);const lowDegs=mids.slice(0,-1).map(x=>{const iv=mod(x-ch.r);return C.CHORDS[ch.q].find(d=>C.DEG[d]===iv)||(tex==='pedal'&&j0(x)?'pedal':DN(iv))});
     out.push({frets:shape,score:sc,tex,top,topFret:f,avg,desc:`${TEXLABEL[tex]}: ${lowDegs.join(' + ')} under the melody`});return}
    for(const x of opts[i]){acc.push(x);rec(i+1,acc);acc.pop()}};const j0=x=>mod(x)===bassPc;rec(0,[])}}}
 const seen=new Set();return out.sort((a,b)=>b.score-a.score).filter(v=>{const k=v.frets.join();if(seen.has(k))return false;seen.add(k);return true}).slice(0,10)}
function texFor(seg,style){const t=$('hzTexture').value;if(style==='pedal')return 'pedal';if(t!=='auto')return t;if(style==='planing')return 'frag';return seg.beats>=2?'full':seg.beats>=1?'shell':'dyad'}
function melodyOnly(m,prevTop){let best=null;for(let s=5;s>=0;s--){const f=m-T[s];if(f<0||f>17)continue;const d=prevTop?Math.abs(f-prevTop.f)+Math.abs(s-prevTop.s)*2:Math.abs(f-5);if(!best||d<best.d)best={s,f,d}}const fr=Array(6).fill(null);if(best)fr[best.s]=best.f;return {frets:fr,score:-99,tex:'none',top:best?best.s:5,topFret:best?best.f:0,avg:best?best.f:0,desc:'Melody only: no grip fits under this note here'}}
function voiceOptionClassic(opt,style){const pos=({any:null,low:[0,5],mid:[4,9],high:[7,12],top:[10,17]})[$('hzPos').value];let prevAvg=null;
 opt.slots.forEach((s,i)=>{const seg=opt.segs[i],m=seg.notes[0].m,tex=texFor(seg,style);const ctx={pos,prevAvg,bassPc:opt.pedal};let alts=cmVoicings(s.ch,m,tex,ctx);
  const others=['full','shell','frag','dyad','bass'].filter(t=>t!==tex&&style!=='pedal');for(const t of others)alts.push(...cmVoicings(s.ch,m,t,ctx).slice(0,3));if(!alts.length)alts=[melodyOnly(m)];
  const seen=new Set();alts=alts.filter(v=>{const k=v.frets.join();if(seen.has(k))return false;seen.add(k);return true});s.alts=alts;if(s.vi===undefined||s.vi>=alts.length)s.vi=0;s.v=alts[s.vi];prevAvg=s.v.avg})}

/* ---------- modes: Dorian, Phrygian, Lydian and Mixolydian ride on the minor or major logic with their own scale ---------- */
const HZ_SCALES={major:[0,2,4,5,7,9,11],minor:[0,2,3,5,7,8,10],dorian:[0,2,3,5,7,9,10],phrygian:[0,1,3,5,7,8,10],lydian:[0,2,4,6,7,9,11],mixolydian:[0,2,4,5,7,9,10]};
function hzFam(m){return ['minor','dorian','phrygian'].includes(m)?'minor':'major'}
function hzModal(){const e=document.getElementById('hzMode');return e&&HZ_SCALES[e.value]?e.value:'major'}
function hzScale(mode){const m=hzModal();return (m===mode||hzFam(m)===mode)?HZ_SCALES[m]:(HZ_SCALES[mode]||HZ_SCALES.major)}
function hzKP(K,mode){return hzScale(mode).map(x=>mod(K+x))}
function hzKinds(mode){const m=hzModal();if(m==='major'||m==='minor'||!(m===mode||hzFam(m)===mode))return hzFam(mode)==='minor'?['min','hd','maj','min','min','maj','maj']:['maj','min','min','maj','dom','min','hd'];const sc=hzScale(mode);
 return sc.map((x,i)=>{const t=mod(sc[(i+2)%7]-x),f=mod(sc[(i+4)%7]-x);if(f===6)return 'hd';if(f!==7)return 'maj';return t===4?(i===4&&hzFam(m)==='major'&&mod(sc[(i+6)%7]-x)===10?'dom':'maj'):'min'})}
function hzKey(){const v=hzModal();return {K:+$('hzKey').value,mode:hzFam(v),modal:v}}
window.GuitarLabHzScale=(K,mode)=>hzKP(K,mode);
/* ---------- every-note arrangement (uses window.GuitarLabArrange) ---------- */
function hzArrTex(){if(!hz.arr){let v=null;try{v=localStorage.getItem('guitarlab-hz-arr')}catch(e){}const A=window.GuitarLabArrange;hz.arr=A&&v&&A.TEXN[v]?v:'smart'}return hz.arr}
function hzArrange(opt){const A=window.GuitarLabArrange,tex=hzArrTex();opt.arr=null;
 const classic=()=>{opt.slots.forEach(s=>{s.shapes=null;if(s.alts&&s.alts.length)s.v=s.alts[Math.min(s.vi||0,s.alts.length-1)]})};
 if(!A||tex==='classic'||!opt.slots.length){classic();return}
 if(opt.saved&&opt.savedArr===tex&&opt.slots.every(s=>s.savedShapes&&s.savedShapes.length)){opt.slots.forEach(s=>{s.shapes=s.savedShapes.map(x=>({...x,held:x.held||[]}));if(s.sel==null||s.sel>=s.shapes.length)s.sel=0;s.v=s.shapes[0]});let ni=0;opt.slots.forEach(s=>s.shapes.forEach(x=>x.ni=ni++));opt.arr={saved:true,alts:[]};return}
 const {K,mode}=hzKey(),notes=[],segOf=[],src=[];opt.segs.forEach((seg,i)=>seg.notes.forEach((n,k)=>{const xx=n.x||{},sp=xx.dead||xx.perc?{s:n.s,f:n.f,kind:'dead'}:xx.harm?{s:n.s,f:n.f,kind:'harm'}:null;notes.push({m:n.m,len:n.len,st:!!n.st||!!xx.pm,special:sp});src.push(n);segOf.push({i,k})}));{const tmA=hzTiming(),ring=[];src.forEach((n,j)=>{const ti=hz.notes.indexOf(n),t=ti>=0?tmA[ti].t:0,own=new Set([n.s,...(n.with||[]).map(e=>e.s)]);for(let r=ring.length-1;r>=0;r--)if(ring[r].end<=t+1e-6||own.has(ring[r].s))ring.splice(r,1);
  const fix=[...(n.with||[]).filter(e=>e.s!=null&&e.f!=null).map(e=>({s:e.s,f:e.f,m:e.m})),...ring.map(r=>({s:r.s,f:r.f,m:r.m,ring:true}))];if(fix.length&&n.s!=null){notes[j].fix=fix;notes[j].melS=n.s}(n.with||[]).forEach(e=>ring.push({s:e.s,f:e.f,m:e.m,end:t+(e.len||n.len)}));if(n.ring>n.len&&!(n.x&&(n.x.dead||n.x.perc||n.x.harm)))ring.push({s:n.s,f:n.f,m:n.m,end:t+n.ring})})}
 notes.forEach((x,j)=>{const p=src[j-1];if(p){const c=hzConn(p);x.legIn=['h','sl','ss'].includes(c)||(c==='tie'&&p.m!==src[j].m);x.tieIn=c==='tie'&&p.m===src[j].m;x.sameStr=['h','sl','ss'].includes(c)}});
 const pos=({any:null,low:[0,5],mid:[4,9],high:[7,12],top:[10,17]})[$('hzPos').value]||null;let res=null;
 try{res=A.arrange({notes,segOf,slots:opt.slots.map(s=>({r:s.ch.r,q:s.ch.q,b:opt.pedal!=null?undefined:s.ch.b})),K,mode,texture:tex,pos,open:!!($('hzOpen')&&$('hzOpen').checked),pedal:opt.pedal,locks:opt.locks||{},voice:hzVoice(),voiceLocks:opt.voiceLocks||{},style:hz.style,tuning:T.slice()})}catch(e){console.warn('Arrangement failed',e);res=null}
 if(!res){classic();return}opt.arr=res;let ni=0;opt.slots.forEach((s,i)=>{s.shapes=opt.segs[i].notes.map(()=>({...res.shapes[ni],ni:ni++}));if(s.sel==null||s.sel>=s.shapes.length)s.sel=0;s.v=s.shapes[0]})}
function voiceOption(opt,style){opt.arrStyle=style;opt.arr=null;opt.slots.forEach(s=>{s.shapes=null});opt.arrDirty=true}
function hzEnsure(opt){if(opt&&opt.arrDirty){opt.arrDirty=false;voiceOptionClassic(opt,opt.arrStyle||hz.style);hzArrange(opt)}}
const HZKINDS={full:['full chord','full chords'],triad:['triad','triads'],open:['open triad','open triads'],shell:['shell','shells'],dyad:['3rd or 6th','3rds and 6ths'],frag:['fragment','fragments'],bass:['bass + melody shape','bass + melody shapes'],held:['held chord (only the melody moves)','held chords (only the melody moves)'],yours:['shape exactly as you wrote it','shapes exactly as you wrote them'],fill:['shape built around your notes','shapes built around your notes'],single:['single note','single notes'],pedal:['shape over the pedal','shapes over the pedal']};
function hzArrWhy(opt){const cnt={};let n=0,pass=0;opt.slots.forEach(s=>(s.shapes||[]).forEach(x=>{cnt[x.kind]=(cnt[x.kind]||0)+1;n++;if(x.passing)pass++}));if(!n)return '';
 const parts=Object.entries(cnt).sort((a,b)=>b[1]-a[1]).map(([k,c])=>`${c} ${(HZKINDS[k]||[k,k])[c===1?0:1]}`);
 return `Every melody note has its own shape: ${parts.join(', ')}.${pass?` ${pass===1?'One passing note gets':pass+' passing notes get'} a passing chord of ${pass===1?'its':'their'} own.`:''} The shapes are picked to keep your hand moving as little as possible.`}
function hzArrRow(){const A=window.GuitarLabArrange,w=el('div','hzArr');if(!A)return w;const cur=hzArrTex();
 const head=el('div','hzArrHead');head.append(el('span','hzArrLab','How to play it'),el('span','hzArrDesc',A.TEXN[cur]?A.TEXN[cur].desc:''));w.append(head);
 const chips=el('div','hzArrChips');chips.setAttribute('role','radiogroup');chips.setAttribute('aria-label','How to play it');
 A.TEX.forEach(t=>{const b=btn(t.name,'hzArrChip'+(t.id===cur?' on':''),()=>{if(hz.arr===t.id)return;hz.arr=t.id;try{localStorage.setItem('guitarlab-hz-arr',t.id)}catch(e){}for(const st of HZSTYLES)(hz.opts[st.id]||[]).forEach(o=>{o.locks={};if(!o.arrDirty)hzArrange(o)});hzRender();$('hzStatus').textContent=`${t.name}: ${t.desc}`},t.desc);b.setAttribute('role','radio');b.setAttribute('aria-checked',String(t.id===cur));chips.append(b)});w.append(chips,hzVoiceRow());return w}
function hzShapeStrip(opt,s,i){const {K}=hzKey(),seg=opt.segs[i],w=el('div','hzStrip'),row=el('div','hzShapes'+(s.shapes.length===1?' one':''));
 s.shapes.forEach((sh,k)=>{const n=seg.notes[k];const b=btn('','hzShape'+(k===s.sel?' on':'')+(sh.kind==='held'?' held':'')+(sh.kind==='single'?' single':''),()=>{s.sel=k;hz.selSlot=i;hzRender();hzPlayShape(sh,n)},`Melody ${DN(n.m-K)}: ${sh.desc}`);b.dataset.ni=sh.ni;
  b.append(window.glChordBox(sh.frets,{top:sh.mel,titles:hzDotTitles(sh.frets,sh.mel,sh.ch||s.ch)}),el('small','',`${hzNoteLetter(n.m)} · ${DN(n.m-K)}`+(sh.chName?` · ${sh.chName}`:'')));row.append(b)});w.append(row);
 const cur=s.shapes[s.sel]||s.shapes[0];w.append(el('small','hzDesc',cur.desc));
 if(window.GuitarLabArrange&&window.GuitarLabArrange.VOICES){const vr=el('div','hzVoiceOne');vr.append(el('small','','Melody here:'));const sg=el('div','hzSeg mini');window.GuitarLabArrange.VOICES.forEach(v=>{const on=(cur.kind==='single'?null:cur.voice)===v.id;const b=btn(v.name,'hzSegBtn'+(on?' on':''),()=>{opt.voiceLocks=opt.voiceLocks||{};if(v.id===hzVoice())delete opt.voiceLocks[cur.ni];else opt.voiceLocks[cur.ni]=v.id;if(opt.locks)delete opt.locks[cur.ni];opt.edited=true;hzArrange(opt);hz.selSlot=i;hzRender();const s2=opt.slots[i],sh2=s2&&s2.shapes&&s2.shapes[s2.sel];if(sh2){hzPlayShape(sh2,seg.notes[s2.sel]);if(sh2.voice!==v.id||sh2.kind==='single')$('hzStatus').textContent=`No good shape puts this note ${v.id==='top'?'on top':v.id==='mid'?'in the middle':'on the bottom'} here. ${v.id==='low'?'Try moving the line down an octave.':'Try another texture.'}`}},`Put the melody ${v.id==='top'?'on top':v.id==='mid'?'in the middle':'on the bottom'} for this note`);b.setAttribute('aria-pressed',String(on));sg.append(b)});vr.append(sg);w.append(vr)}
 const alts=opt.arr&&opt.arr.alts?opt.arr.alts[cur.ni]||[]:[];if(alts.length>1){const ai=Math.max(0,alts.findIndex(a=>a.key===cur.key));const nav=el('div','hzVNav');
  const go=d=>{const a=alts[(ai+d+alts.length)%alts.length];opt.locks=opt.locks||{};opt.locks[cur.ni]=a.key;opt.edited=true;hzArrange(opt);hz.selSlot=i;hzRender();const s2=opt.slots[i],sh2=s2&&s2.shapes&&s2.shapes[s2.sel];if(sh2)hzPlayShape(sh2,seg.notes[s2.sel])};
  nav.append(btn('‹','',()=>go(-1),'Another shape for this note'),el('span','',`shape ${ai+1}/${alts.length}${opt.locks&&opt.locks[cur.ni]?' · your pick':''}`),btn('›','',()=>go(1),'Another shape for this note'));w.append(nav)}
 return w}
async function hzPlayShape(sh,n){stopAll();const ctx=await ready($('hzStatus'));if(!ctx)return;const t=ctx.currentTime+.05,beat=60/+$('hzBpm').value,dur=Math.max(1,(n?n.len:1)*beat);strumAt(sh.frets,t,dur*1.15,.15,x=>x.s!==sh.mel);const x=C.pluck(T[sh.mel]+sh.frets[sh.mel],t+.04,dur,.44);if(x)srcs.push(x)}
function hzStrumShapes(ctx,s,seg,t,beat,token){let tt=t;s.shapes.forEach((sh,k)=>{const n=seg.notes[k];let sus=n.len+(n.gap||0);for(let j=k+1;j<s.shapes.length;j++){if(s.shapes[j].kind==='held')sus+=seg.notes[j].len+(seg.notes[j].gap||0);else break}
  if(sh.kind!=='held')strumAt(sh.frets,tt,Math.max(.5,sus*beat*1.05),.14,x=>x.s!==sh.mel&&!(sh.held||[]).includes(x.s)&&!(n.with||[]).some(e=>e.s===x.s));at(ctx,tt,()=>{if(token==null||token===hz.playToken)hzMarkNote(sh.ni)});tt+=(n.len+(n.gap||0))*beat})}
function hzMarkNote(ni){document.querySelectorAll('#hzRow .hzShape').forEach(b=>b.classList.toggle('playing',+b.dataset.ni===ni))}
function hzTab(opt){if(!opt.slots.length||!opt.slots.every(s=>s.shapes))return hzTabClassic(opt);const {K}=hzKey(),cols=[];let anyHeld=false,prevSh=null,prevN=null;
 if(hz.lead)cols.push({rest:true,len:hz.lead,label:'',deg:'r'});
 opt.slots.forEach((s,i)=>{opt.segs[i].notes.forEach((n,k)=>{const sh=s.shapes[k];if(sh.held&&sh.held.length)anyHeld=true;let pre='',tied=false;if(prevN&&prevSh){const pc=hzConn(prevN);if(pc==='tie'&&prevN.m===n.m)tied=true;else if(['h','sl','ss'].includes(pc)&&prevSh.mel===sh.mel){const a=prevSh.frets[prevSh.mel],b=sh.frets[sh.mel];pre=pc==='h'?(b>a?'h':b<a?'p':''):(b>a?'/':b<a?'\\':'')}}if(!pre&&!tied&&n.slin)pre=n.slin==='b'?'/':'\\';const post=(n.vib?'~':'')+(n.slout?(n.slout==='d'?'\\':'/'):'');
  cols.push({sh,n,len:n.len,label:k===0?slotName(s,opt):(sh.chName?`(${sh.chName})`:''),deg:(n.x&&(n.x.dead||n.x.perc)?'x':DN(n.m-K))+(n.acc?'>':'')+(n.st?'.':''),pre,tied,post,bend:n.bend||0,fx:hzFx(n)});if(n.gap)cols.push({rest:true,len:n.gap,label:'',deg:'r'});prevSh=sh;prevN=n})});
 const cell=(c,st)=>{if(c.rest)return '-';const sh=c.sh,f=sh.frets[st];if(f==null)return '-';if(st===sh.mel){if(c.tied)return `(${f})`;if(c.n&&sh.mel===c.n.s&&f===c.n.f&&(c.n.x||c.n.bend))return c.pre+hzFretLabel(c.n)+c.post;return c.pre+(c.bend>=1?`${f-Math.floor(c.bend)}b${f}`:f)+c.post}return sh.held&&sh.held.includes(st)?`(${f})`:String(f)};
 const w=c=>Math.max(c.rest?2:4,Math.round(c.len*4),c.label.length+1,c.deg.length+2,...[0,1,2,3,4,5].map(st=>cell(c,st).length+2));const lines=[];lines.push('   '+cols.map(c=>c.label.padEnd(w(c))).join(''));
 if(cols.some(c=>c.fx))lines.push('   '+cols.map(c=>(c.fx||'').slice(0,Math.max(0,w(c)-1)).padEnd(w(c))).join(''));
 for(let st=5;st>=0;st--)lines.push((st===5&&hzStdTuning()?'e':hzStrLab(st)).padEnd(2)+'|'+cols.map(c=>('-'+cell(c,st)).padEnd(w(c),'-')).join('')+'|');
 lines.push('   '+cols.map(c=>(' '+c.deg).padEnd(w(c))).join(''));const keys=[];if(anyHeld)keys.push('(5) = keep holding that note');if(cols.some(c=>c.pre==='h'||c.pre==='p'))keys.push('h/p = hammer-on / pull-off');if(cols.some(c=>/[\/\\]/.test(c.pre+c.post)))keys.push('/ \\ = slide');if(cols.some(c=>c.post&&c.post.includes('~')))keys.push('~ = vibrato');if(cols.some(c=>c.bend))keys.push('7b9 = bend from 7 up to 9');if(cols.some(c=>c.n&&c.n.x&&(c.n.x.dead||c.n.x.perc)))keys.push('x = muted');if(cols.some(c=>c.n&&c.n.x&&c.n.x.harm))keys.push('<12> = harmonic');if(!hzStdTuning())lines.unshift(`Tuning: ${hzTuning().name}${hzTuning().capo?` · capo ${hzTuning().capo}`:''}`,'');if(cols.some(c=>c.rest))keys.push('r = rest');if(keys.length)lines.push('',keys.join(' · '));return lines.join('\n')}
window.GuitarLabHzDebug=()=>({hz,opt:curOpt(),compute:hzCompute,ensure:hzEnsure,sel:x=>hzSelectSet(x),del:x=>hzDeleteNotes(x),timing:()=>hzTiming(),probe:(style,i)=>{const segs=hzSegments();dpRun(style,segs,new Map());const L=HZ_CC.v[i];return L.slice(0,14).map(c=>C.chordName(c.ch.r,c.ch.q)+(c.ch.b!=null?'/'+C.ROOTS[c.ch.b]:'')+' '+c.w.toFixed(2)+' '+c.d)},trans:(a,b,style)=>{const {K,mode}=hzKey();return hzTransX(a,b,K,mode,style)}});

/* ---------- melody editor: rests, ties, legato, short notes, accents ---------- */
const LENS=[[.25,'¼ beat'],[1/3,'⅓ beat (triplet)'],[.5,'½ beat'],[2/3,'⅔ beat (triplet)'],[.75,'¾ beat'],[1,'1 beat'],[1.5,'1½ beats'],[2,'2 beats'],[2.5,'2½ beats'],[3,'3 beats'],[4,'4 beats'],[6,'6 beats'],[8,'8 beats']];
const hzNear=(a,b)=>Math.abs(a-b)<1e-6;
function hzLenLabel(l){for(const [v,t] of [[.25,'¼'],[1/3,'⅓'],[.5,'½'],[2/3,'⅔'],[.75,'¾'],[1.5,'1½'],[2.5,'2½'],[4/3,'1⅓']])if(hzNear(l,v))return t;return String(+l.toFixed(2))}
function hzLenTxt(l){const t3=l*3;if(hzNear(t3,Math.round(t3))&&!hzNear(l,Math.round(l*2)/2))return `${Math.round(t3)}/3`;return String(+l.toFixed(3))}
function hzLenNum(t){if(String(t).includes('/')){const [a,b]=String(t).split('/').map(Number);return b?a/b:NaN}return +t}
function parseLine(txt){const {K}=hzKey();const out=[];let prev,lead=0;
 for(const tok of String(txt).trim().split(/[\s|]+/).filter(Boolean)){
  const rm=tok.match(/^[rR](?::(\d*\.?\d+(?:\/\d+)?))?$/);if(rm){const len=rm[1]?hzLenNum(rm[1]):1;if(!(len>0)||len>16)return {error:`Couldn't read the rest “${tok}”. Use r, r:2 or r:1/2.`};if(out.length)out.at(-1).gap=(out.at(-1).gap||0)+len;else lead+=len;continue}
  const mm=tok.match(/^([b♭#♯]?)(\d{1,2})(['’]*)(,*)((?:\+[b♭#♯]?\d{1,2}['’]*,*)*)(?::(\d*\.?\d+(?:\/\d+)?))?([-~!>/]*)$/);if(!mm)return {error:`Couldn't read “${tok}”. Use degrees like 3, b3, #4, 8, :2 for length, r for a rest, - to tie, ~ for legato, ! for short, > for accent.`};
  const n=+mm[2];if(n<1||n>14)return {error:`Degree ${n} is out of range (1–14).`};let semi=MAJ[(n-1)%7]+12*Math.floor((n-1)/7)+(/[b♭]/.test(mm[1])?-1:/[#♯]/.test(mm[1])?1:0);let m=nearOct(tonicBase(K)+mod(semi),prev);if(n>=8&&prev===undefined)m=tonicBase(K)+semi;m+=12*mm[3].length-12*mm[4].length;m=Math.max(48,Math.min(86,m));
  const len=mm[6]?hzLenNum(mm[6]):1;if(!(len>0))return {error:`Couldn't read the length in “${tok}”.`};const fl=mm[7]||'';const note={m,len:Math.max(.25,Math.min(16,len)),chord:false};
  if(mm[5]){const ex=[];for(const xt of mm[5].split('+').filter(Boolean)){const xm=xt.match(/^([b♭#♯]?)(\d{1,2})(['’]*)(,*)$/);const dn=+xm[2];if(dn<1||dn>14)return {error:`Degree ${dn} is out of range (1–14).`};const sx=MAJ[(dn-1)%7]+(/[b♭]/.test(xm[1])?-1:/[#♯]/.test(xm[1])?1:0);let p=m-mod(m-(tonicBase(K)+sx));if(p===m)p-=12;p+=12*xm[3].length-12*xm[4].length;if(p!==m&&p>=40&&p<=88&&!ex.some(e=>e.m===p))ex.push({m:p,len:note.len})}if(ex.length)note.with=ex.slice(0,5)}if(fl.includes('-'))hzSetConn(note,'tie');else if(fl.includes('~'))hzSetConn(note,'h');else if(fl.includes('/'))hzSetConn(note,'sl');if(fl.includes('!'))note.st=true;if(fl.includes('>'))note.acc=true;out.push(note);prev=m}
 if(out.length>96)return {error:'96 notes is the most for one line.'};return {notes:out,lead}}
function hzLineText(){const {K}=hzKey();const parts=[];if(hz.lead)parts.push('r'+(hz.lead!==1?':'+hzLenTxt(hz.lead):''));
 let pvm;hz.notes.forEach(n=>{const ex0=nearOct(tonicBase(K)+mod(n.m-K),pvm),ko=Math.round((n.m-ex0)/12);pvm=n.m;const d=DN(n.m-K).replace('♭','b').replace('♯','#')+(ko>0?"'".repeat(ko):ko<0?','.repeat(-ko):'');{const c=hzConn(n);const xs=hzW(n)?n.with.slice().sort((a,b)=>b.m-a.m).map(e=>{const p0=n.m-mod(n.m-e.m)-(mod(n.m-e.m)===0?12:0),k=Math.round((p0-e.m)/12);return '+'+DN(e.m-K).replace('♭','b').replace('♯','#')+(k>0?','.repeat(k):k<0?"'".repeat(-k):'')}).join(''):'';parts.push(d+xs+(n.len!==1?':'+hzLenTxt(n.len):'')+(c==='tie'?'-':c==='h'?'~':c==='sl'||c==='ss'?'/':'')+(n.st?'!':'')+(n.acc?'>':''))}if(n.gap)parts.push('r'+(n.gap!==1?':'+hzLenTxt(n.gap):''))});return parts.join(' ')}
function hzSegments(){const rm=$('hzRhythm').value;let pos=hz.lead||0;const segs=[];hz.notes.forEach((n,i)=>{let on=i===0;if(i>0){if(rm==='note')on=true;else if(rm==='beat2')on=Math.abs(pos%2)<1e-6;else if(rm==='bar'){const bl=hzBarLen(),r=pos/bl;on=Math.abs(r-Math.round(r))<1e-6}else on=!!n.chord}
 if(on||!segs.length)segs.push({start:i,notes:[n],beat:pos});else segs.at(-1).notes.push(n);pos+=n.len+(n.gap||0)});segs.forEach(s=>s.beats=s.notes.reduce((a,n)=>a+n.len+(n.gap||0),0));return segs}
/* appoggiatura: a short note on the beat that steps onto a longer chord tone (the 4–3 and 9–8 leans of This Boy and In My Life) may sit outside the chord */
function hzAppo(ch,seg,i,n,style,K){const a=seg.notes[0],b=seg.notes[1];if(!b||a.len>1||b.len<a.len||(a.gap||0)>0)return null;const st=Math.abs(b.m-a.m);if(st<1||st>2)return null;const r=segWeightOld(ch,{...seg,notes:seg.notes.slice(1)},i,n,style,K);if(!r)return null;r.w-=.7;r.appo=true;return r}
function segWeight(ch,seg,i,n,style,K){const r=segWeightOld(ch,seg,i,n,style,K)||hzAppo(ch,seg,i,n,style,K);if(!r)return r;let x=0;seg.notes.forEach((nt,k)=>(nt.with||[]).forEach(e=>{if(e.gen)return;const f=hzFit(ch,e.m,style);x+=f.ok?f.w*(k===0?.5:.25):(k===0?-3:-1.5)}));if(x)r.w+=x;return r}
function hzSetLenSel(len){const s=$('hzLenSel');let o=[...s.options].find(x=>hzNear(+x.value,len));if(!o){o=document.createElement('option');o.value=String(len);o.textContent=`${hzLenLabel(len)} beats`;o.dataset.tmp='1';s.append(o)}s.value=o.value}
/* ---------- how each note is played: connections to the next note + techniques on the note ---------- */
function hzConn(n){return n?(n.conn||(n.tie?'tie':n.leg?'h':'pick')):'pick'}
function hzSetConn(n,c){n.conn=c==='pick'?undefined:c;n.tie=c==='tie';n.leg=['h','sl','ss'].includes(c)}
const HZ_CONNS=[['pick','Pick it','','Pick the next note normally'],['h','Hammer-on','H','Hammer onto the next (higher) note on the same string, without picking it. On the last note it adds the next note for you.'],['p','Pull-off','P','Pull off to the next (lower) note on the same string, without picking it. On the last note it adds the next note for you.'],['sl','Slide','S','Slide along the string into the next note without picking it again'],['ss','Shift slide','','Slide into the next note and pick it again when you arrive'],['tie','Tie','T','Hold this note into the next one (only for the same note)']];
function hzConnName(c,n,nx){if(c==='h'&&n&&nx)return nx.m>n.m?'Hammer-on':nx.m<n.m?'Pull-off':'Hammer-on';return (HZ_CONNS.find(x=>x[0]===c)||[])[1]||''}
function hzSameStr(c){return c==='h'||c==='sl'||c==='ss'}
function hzLocked(c){return hzSameStr(c)||c==='tie'}
/* find one string both notes can share for a hammer-on / pull-off / slide (slides need both notes fretted) */
function hzPairStr(i,k,o={}){const n=hz.notes[i],nx=hz.notes[i+1],pv=hz.notes[i-1];const lockN=!o.free&&pv&&hzLocked(hzConn(pv)),lockX=!o.free&&hzLocked(hzConn(nx)),slide=k!=='h'&&!o.open;let best=null;
 for(let s=0;s<6;s++){if(lockN&&s!==n.s||lockX&&s!==nx.s)continue;const fn=n.m-T[s],fx=nx.m-T[s];if(fn<0||fx<0||fn>20||fx>20)continue;if(slide&&(fn===0||fx===0))continue;
  const cost=(s!==n.s?3:0)+(s!==nx.s?2:0)+(k==='h'&&Math.abs(fn-fx)>4?4:0)+Math.abs(s-n.s)*.1;if(!best||cost<best.cost)best={s,fn,fx,cost}}return best}
/* on the last note, Hammer-on / Pull-off / Slide / Tie add the next note on the same string, already joined */
function hzAddJoined(i,k){const n=hz.notes[i],st=$('hzStatus'),{K,mode}=hzKey(),sc=hzScale(mode);if(hz.notes.length>=48){st.textContent='48 notes maximum for now.';return}
 const slide=k==='sl'||k==='ss',dir=k==='p'?-1:1;let m=n.m;if(k!=='tie'){const steps=slide?[2,3,4,1]:[2,1,3];for(const d of steps){const c=n.m+dir*d;if(sc.includes(mod(c-K))){m=c;break}}if(m===n.m)m=n.m+dir*2}
 const f=m-T[n.s];if(n.f===0&&(k==='p'||slide)){st.textContent=`You can’t ${k==='p'?'pull off':'slide'} from an open string. Drag this note onto a lower string (or tap a higher fret for it) first.`;return}
 if(f<0||f>20||slide&&f<1){st.textContent=`There’s no room on the ${hzStrName(n.s)} string to ${k==='p'?'pull off':k==='h'?'hammer on':'slide'} from here.`;return}
 hzSnapshot();n.gap=0;hz.notes.splice(i+1,0,{m,len:n.len,chord:false,s:n.s,f});hzSetConn(n,k==='p'?'h':k);hz.sel=i+1;const cur=hzCursor();cur.t=hzEndBeat();cur.s=n.s;hzChanged();pluckNote(m);
 const nm=k==='p'?'Pull-off':k==='h'?'Hammer-on':k==='tie'?'Tie':k==='ss'?'Shift slide':'Slide';
 st.textContent=k==='tie'?`Tied: note ${i+2} holds the same note. Drag its end to change how long it rings.`:`${nm} added: fret ${n.f} → fret ${f} on the ${hzStrName(n.s)} string. Tap the neck to change where it ${k==='p'?'pulls off':k==='h'?'hammers on':'slides'} to.`}
function hzSetConnSel(k){const i=hz.sel,n=hz.notes[i],nx=hz.notes[i+1],st=$('hzStatus');if(!n)return;if(!nx){if(k!=='pick')hzAddJoined(i,k);return}
 const want=k;let dirNote='';if(k==='p'||k==='h'){if(k==='p'&&nx.m>n.m)dirNote=' (The next note is higher, so it’s a hammer-on.)';if(k==='h'&&nx.m<n.m)dirNote=' (The next note is lower, so it’s a pull-off.)';k='h'}
 if(k==='tie'&&nx.m!==n.m){st.textContent='A tie only joins two of the same note. For different notes use a hammer-on, pull-off or slide.';return}
 const verb=k==='h'?hzConnName('h',n,nx).toLowerCase():k==='ss'?'shift slide':'slide';let mv='';
 if(hzSameStr(k)){if(nx.m===n.m){st.textContent='It’s the same note twice, so there’s nothing to '+(k==='h'?'hammer or pull':'slide')+' to. Use a tie to hold it, or pick it again.';return}
  const p=hzPairStr(i,k);if(!p){st.textContent=hzPairStr(i,k,{open:1})?`A slide needs both notes fretted, and here one of them only fits as an open string. Try a ${nx.m>n.m?'hammer-on':'pull-off'}, or move the line up an octave.`:hzPairStr(i,k,{free:1})?`To ${verb} here, one of these notes would have to leave the string it’s joined to its neighbour on. Set that neighbour to “Pick it” first.`:`These two notes are too far apart to ${verb} on one string.`;return}
  hzSnapshot();const a=p.s!==n.s,b=p.s!==nx.s;n.s=nx.s=p.s;n.f=p.fn;nx.f=p.fx;if(a||b)mv=` ${a&&b?'Both notes':a?'This note':'The next note'} moved onto the ${hzStrName(p.s)} string.`}
 else{hzSnapshot();if(k==='tie'&&nx.s!==n.s){const pv=hz.notes[i-1];if(!hzLocked(hzConn(nx))){nx.s=n.s;nx.f=n.f}else if(!(pv&&hzLocked(hzConn(pv)))){n.s=nx.s;n.f=nx.f}}}
 hzSetConn(n,k);let msg=k==='pick'?'Next note picked normally.':`${hzConnName(k,n,nx)} into note ${i+2}.`+mv+dirNote;if(k==='h'&&Math.abs(nx.f-n.f)>4)msg+=' That’s a big stretch for a hammer-on; a slide might feel better.';hzChanged();st.textContent=msg}
/* a note that needs a fretted finger (bend, vibrato, slide in/out) moves off an open string when it can */
function hzFretSpot(i,minF){const n=hz.notes[i],pv=hz.notes[i-1];if(n.f>=minF)return {s:n.s,f:n.f};if(pv&&hzLocked(hzConn(pv))||hzLocked(hzConn(n)))return null;let best=null;
 for(let s=0;s<6;s++){const f=n.m-T[s];if(f<minF||f>20)continue;const c=Math.abs(s-n.s)+f*.05;if(!best||c<best.c)best={s,f,c}}return best}
/* ---------- notes at the same time: a melody note can carry other notes (n.with) that start with it ---------- */
function hzW(n){return n&&n.with&&n.with.length?n.with:null}
function hzStackNotes(n){return [{s:n.s,f:n.f,m:n.m,mel:true},...(n.with||[])].sort((a,b)=>a.s-b.s)}
function hzSelX(){const n=hz.notes[hz.sel];if(hz.selX==null||!n||hz.selXOf!==n||!n.with||!n.with[hz.selX]){hz.selX=null;return null}return n.with[hz.selX]}
function hzArmed(){const n=hz.notes[hz.sel];return !!n&&hz.stackArm===n}
function hzJoined(i){const n=hz.notes[i],pv=hz.notes[i-1];return !!(pv&&hzSameStr(hzConn(pv))||hzSameStr(hzConn(n)))}
function hzStackDegs(n){const {K}=hzKey();return n.with.slice().sort((a,b)=>b.m-a.m).map(e=>DN(e.m-K))}
/* the highest note of a stack is the melody (lowest when the melody sits on the bottom), unless you picked one */
function hzAutoMel(n,i){if(!hzW(n)||n.melPick||hzJoined(i))return false;const low=hzVoice()==='low';let bi=-1,bm=n.m;n.with.forEach((e,k)=>{if(low?e.m<bm:e.m>bm){bm=e.m;bi=k}});if(bi<0)return false;const e=n.with[bi],o={s:n.s,f:n.f,m:n.m};n.s=e.s;n.f=e.f;n.m=e.m;n._m=n.m;e.s=o.s;e.f=o.f;e.m=o.m;return true}
async function hzPlayStack(n){const ctx=await ready($('hzStatus'));if(!ctx)return;const t=ctx.currentTime+.03;hzStackNotes(n).forEach((x,k)=>{const y=C.pluck(x.m,t+k*.014,.9,x.mel?.42:.32);if(y)srcs.push(y)})}
function hzStackAdd(i,s,f){const n=hz.notes[i],st=$('hzStatus');if(!n)return;const m=T[s]+f,{K}=hzKey();if(s===n.s){hzSetPitch(i,m,s,f);return}
 if(n.with&&n.with.length>=5&&!n.with.some(e=>e.s===s))return;const ex=(n.with||[]).find(e=>e.s===s);hzSnapshot();
 if(ex){ex.f=f;ex.m=m}else{n.with=n.with||[];n.with.push({s,f,m,len:n.len})}n._m=n._m==null?n.m:n._m;const sw=hzAutoMel(n,i);hzChanged();hzPlayStack(n);
 st.textContent=`${ex?'Changed':'Added'} ${DN(m-K)} on the ${hzStrName(s)} string: it plays at the same time as note ${i+1}. ${sw?'It’s the highest note, so it’s the melody now (the bold box).':'The bold box is the melody.'}`}
function hzSetExtra(i,k,s,f){const n=hz.notes[i],e=n&&n.with&&n.with[k],st=$('hzStatus');if(!e)return;if(s===n.s){st.textContent='The melody is on that string. Pick a free string for this note, or use “Make this the melody”.';return}
 if(n.with.some((x,j)=>j!==k&&x.s===s)){st.textContent='Another note of this chord is already on that string.';return}hzSnapshot();e.s=s;e.f=f;e.m=T[s]+f;const sw=hzAutoMel(n,i);if(sw)hz.selX=n.with.indexOf(e)>=0?n.with.indexOf(e):null;hzChanged();hzPlayStack(n);if(sw)st.textContent='That note is higher than the melody now, so they swapped: the bold box is the melody.'}
function hzPlaceAt(s,f){const cur=hzCursor(),o=hzTiming().find(x=>Math.abs(x.t-cur.t)<1e-6),m=T[s]+f;
 if(o&&o.n.s!==s){cur.s=s;hzStackAdd(o.i,s,f);return}
 if(o){hzSetPitch(o.i,m,s,f);cur.t=+(o.t+o.n.len).toFixed(4);hzRenderMel();return}
 hzAddAt(m,s,f)}
function hzMakeMel(){const i=hz.sel,n=hz.notes[i],e=hzSelX(),st=$('hzStatus');if(!e)return;hzSnapshot();let note='';
 if(hzJoined(i)){const pv=hz.notes[i-1];if(pv&&hzSameStr(hzConn(pv)))hzSetConn(pv,'pick');if(hzSameStr(hzConn(n)))hzSetConn(n,'pick');note=' Its hammer-on / slide was on the old melody string, so those notes are picked normally now.'}
 const o={s:n.s,f:n.f,m:n.m};n.s=e.s;n.f=e.f;n.m=e.m;n._m=n.m;e.s=o.s;e.f=o.f;e.m=o.m;n.melPick=true;hz.selX=null;hzChanged();hzPlayStack(n);st.textContent='That note is the melody now: the harmony is built around it.'+note}
function hzSetSelect(sel,len){let o=[...sel.options].find(x=>hzNear(+x.value,len));sel.querySelectorAll('option[data-tmp]').forEach(x=>{if(x!==o)x.remove()});if(!o){o=document.createElement('option');o.value=String(len);o.textContent=`${hzLenLabel(len)} beats`;o.dataset.tmp='1';sel.append(o)}sel.value=o.value}
function hzXRow(){let r=$('hzXRow');if(r)return r;r=el('div','hzXRow');r.id='hzXRow';
 const lab=el('label','field');lab.append(el('span','','Rings for'));const sel=document.createElement('select');sel.id='hzXLen';LENS.forEach(([v,t])=>{const o=document.createElement('option');o.value=String(v);o.textContent=t;sel.append(o)});
 sel.addEventListener('change',()=>{const x=hzSelX(),n=hz.notes[hz.sel];if(!x)return;hzSnapshot();x.len=+sel.value;hzChanged();$('hzStatus').textContent=`This note now rings for ${hzLenLabel(x.len)} beat${x.len===1?'':'s'}${x.len>n.len+(n.gap||0)+1e-6?', on under the next notes':''}.`});lab.append(sel);
 const bs=el('div','buttonRow');bs.append(btn('Make this the melody','btn small',hzMakeMel,'Use this note as the melody: the harmony is built around it'),btn('Delete this note','btn small',hzDeleteSel,'Remove just this note'));r.append(lab,bs);hzArtRow().after(r);return r}
function hzToggleArm(){const n=hz.notes[hz.sel];if(!n)return;hz.stackArm=hzArmed()?null:n;hzRenderMel();$('hzStatus').textContent=hzArmed()?`Tap frets on other strings to add notes that play with note ${hz.sel+1}. Press “Done adding” when you’re finished.`:'Done.'}
/* ---------- visual melody editor: a tab timeline + a neck, like the Riff Vault ---------- */
function hzTiming(){let t=hz.lead||0;return hz.notes.map((n,i)=>{const o={n,i,t};t+=n.len+(n.gap||0);return o})}
function hzEndBeat(){const tm=hzTiming();return Math.max(hz.timelineEnd||0,tm.length?tm.at(-1).t+tm.at(-1).n.len:0)}
function hzCursor(){if(!hz.cur)hz.cur={t:hzEndBeat(),s:4};return hz.cur}
function hzPos(m,prevF,pref){let best=null,bc=1e9;for(let s=0;s<6;s++){const f=m-T[s];if(f<0||f>20)continue;let c=Math.abs(f-(prevF==null?3:prevF))+(f>12?3:0)+(5-s)*.2;if(pref!=null&&s===pref)c-=1.5;if(c<bc){bc=c;best={s,f}}}return best}
function hzRestack(n){const all=[n,...n.with].sort((a,b)=>b.m-a.m),used=new Set(),ref=n.f!=null&&T[n.s]+n.f===n.m?n.f:5;let last=6;const keep=[];
 for(const x of all){let best=null,bc=1e9;for(let s=5;s>=0;s--){if(used.has(s))continue;const f=x.m-T[s];if(f<0||f>20)continue;const c=Math.abs(f-ref)+(s>=last?6:0);if(c<bc){bc=c;best={s,f}}}if(!best){if(x===n){const p=hzPos(n.m,null,n.s);if(p){n.s=p.s;n.f=p.f}}continue}used.add(best.s);last=best.s;x.s=best.s;x.f=best.f;if(x!==n)keep.push(x)}
 n.with=n.with.filter(e=>keep.includes(e)&&e.s!==n.s);if(!n.with.length)delete n.with}
function hzFixPos(){let pf=null;hz.notes.forEach(n=>{const W=hzW(n);
 if(n.x&&n.x.harm){if(n.s==null||n.f==null||hzSoundOf(n.s,n.f,n)!==n.m){let sp=null;for(const s of [n.s??3,0,1,2,3,4,5]){const f=hzFretFor(n,s);if(f!=null){sp={s,f};break}}if(sp){n.s=sp.s;n.f=sp.f}else delete n.x.harm}if(n.x.harm){n._m=n.m;pf=n.f;return}}
 if(W&&n._m!=null&&n.m!==n._m&&(n.m-n._m)%12===0){const d=n.m-n._m;W.forEach(e=>e.m+=d)}
 if(W){const bad=n.s==null||n.f==null||T[n.s]+n.f!==n.m||W.some(e=>e.s==null||e.f==null||T[e.s]+e.f!==e.m);if(bad){const ok=n.s!=null&&[n,...W].every(x=>{const f=x.m-T[x.s];return x.s!=null&&f>=0&&f<=20});if(ok)[n,...W].forEach(x=>x.f=x.m-T[x.s]);else hzRestack(n)}}
 else if(n.s==null||n.f==null||T[n.s]+n.f!==n.m){const p=hzPos(n.m,pf,n.s);if(p){n.s=p.s;n.f=p.f}}if(n.with&&!n.with.length)delete n.with;n._m=n.m;pf=n.f})}
function hzWriteTimeline(list){list=list.filter(x=>x.n.len>0).sort((a,b)=>a.t-b.t);const out=[];
 for(const x of list){const prev=out.at(-1);if(prev&&Math.abs(prev.t-x.t)<1e-6){out[out.length-1]=x;continue}if(prev&&prev.t+prev.n.len>x.t+1e-6){const full=Math.max(prev.n.len,prev.n.ring||0);prev.n.len=Math.max(1/96,+(x.t-prev.t).toFixed(4));if(!hz.cutOverlap&&full>prev.n.len+1e-6)prev.n.ring=+full.toFixed(4)}out.push(x)}
 out.forEach(x=>{if(x.n.ring!=null&&x.n.ring<=x.n.len+1e-6)delete x.n.ring});
 hz.lead=out.length?Math.max(0,+out[0].t.toFixed(4)):0;out.forEach((x,k)=>{const nx=out[k+1];x.n.gap=nx?Math.max(0,+(nx.t-x.t-x.n.len).toFixed(4)):0});hz.notes=out.map(x=>x.n)}
function hzAddAt(m,s,f){if(hzLockBlock())return;if(hz.notes.length>=96){$('hzStatus').textContent='96 notes is the most for one line.';return}hzSnapshot();const cur=hzCursor(),len=hzAutoLen(cur.t);const list=hzTiming().filter(x=>Math.abs(x.t-cur.t)>1e-6);list.push({n:{m,len,chord:false,s,f},t:cur.t});hzWriteTimeline(list);
 hz.sel=-1;hzSelObjs().clear();hz.just=list.find(x=>Math.abs(x.t-cur.t)<1e-6)?.n||null;cur.t=+(cur.t+len).toFixed(4);cur.s=s;hzHear(hz.just||{m,s,f,len});hzChanged();hzScrollToCursor()}
function hzSetPitch(i,m,s,f){const n=hz.notes[i];if(!n)return;if(hzLockBlock()){hzRenderMel();return}hzSnapshot();let msg='';const pv=hz.notes[i-1],nx=hz.notes[i+1],pin=pv&&hzSameStr(hzConn(pv)),pout=nx&&hzSameStr(hzConn(n)),fits=(st,c)=>{const g=m-T[st];return g>=0&&g<=20&&!(c!=='h'&&g<1)?g:null};
 if(pin&&s!==pv.s){const g=fits(pv.s,hzConn(pv));if(g!=null){s=pv.s;f=g;msg=`Kept on the ${hzStrName(s)} string so the ${hzConnName(hzConn(pv),pv,{m}).toLowerCase()} still works.`}else{hzSetConn(pv,'pick');msg='That note can’t be played on the same string as the note before, so it’s picked normally now.'}}
 else if(pout&&s!==nx.s){const g=fits(nx.s,hzConn(n));if(g!=null){s=nx.s;f=g;msg=`Kept on the ${hzStrName(s)} string so the ${hzConnName(hzConn(n),{m},nx).toLowerCase()} still works.`}else{hzSetConn(n,'pick');msg='The next note is no longer on this string, so it’s picked normally now.'}}
 if(hzW(n)&&n.with.some(e=>e.s===s)){hz.hist.pop();$('hzStatus').textContent='Another note of this chord is on that string. Click it to change it, or pick another string.';return}if(n.x&&n.x.harm){delete n.x.harm;msg=(msg?msg+' ':'')+'It’s a normal fretted note now (no harmonic).'}n.m=m;n._m=m;n.s=s;n.f=f;hzHear(n);hzChanged();if(msg)$('hzStatus').textContent=msg}
function hzAddSemi(semi){const {K}=hzKey(),base=tonicBase(K)+semi;if(hz.fill){const nx=hzFillNext();if(nx){const i=hz.notes.indexOf(nx),pv=hz.notes.slice(0,i).reverse().find(q=>!q.ph);const m=nearOct(base,pv?pv.m:undefined),p=hzPos(m,pv?pv.f:null,pv?pv.s:null);if(p&&hzFillWith(p.s,p.f))return}}
 if(hz.sel>=0&&hz.notes[hz.sel]){const n=hz.notes[hz.sel],prev=hz.sel>0?hz.notes[hz.sel-1].m:n.m;const m=nearOct(base,prev);const p=hzPos(m,n.f,n.s);if(p)hzSetPitch(hz.sel,m,p.s,p.f);return}
 const cur=hzCursor(),before=hzTiming().filter(x=>x.t<cur.t-1e-6).at(-1);const m=nearOct(base,before?before.n.m:undefined);const p=hzPos(m,before?before.n.f:null,cur.s);if(p)hzAddAt(m,p.s,p.f)}
function hzInsertRest(){if(hzLockBlock())return;hzSnapshot();const cur=hzCursor(),len=hz.lastLen||1;const tm=hzTiming();tm.forEach(x=>{if(x.t>=cur.t-1e-6)x.t+=len});hzWriteTimeline(tm);cur.t=+(cur.t+len).toFixed(4);hz.sel=-1;hzChanged();hzScrollToCursor();$('hzStatus').textContent=`Rest added: ${hzLenLabel(len)} beat${len===1?'':'s'} of silence. Later notes moved back.`}
function hzDeleteSel(){if(hz.sel<0||!hz.notes[hz.sel])return;const n=hz.notes[hz.sel],xs=hzSelX();if(!xs&&hzLockBlock())return;
 if(xs){hzSnapshot();n.with.splice(hz.selX,1);if(!n.with.length)delete n.with;hz.selX=null;hzChanged();$('hzStatus').textContent='Removed that note. The melody note stays.';return}
 if(hzW(n)){hzSnapshot();const W=n.with;let bi=0;W.forEach((e,k)=>{if(e.m>W[bi].m)bi=k});const e=W.splice(bi,1)[0];n.s=e.s;n.f=e.f;n.m=e.m;n._m=n.m;delete n.melPick;if(!W.length)delete n.with;hzChanged();$('hzStatus').textContent='Removed the melody note. The other notes at that spot stay, and the highest one is the melody now.';return}
 hzSnapshot();const tm=hzTiming();const t=tm[hz.sel].t;tm.splice(hz.sel,1);hzWriteTimeline(tm);hz.sel=-1;hzCursor().t=t;hzChanged()}
function hzAddRest(){hzInsertRest()}
function hzPluckMel(n,t,beat){(n.with||[]).forEach(e=>{const y=C.pluck(e.m,t+.006,Math.max(.15,(e.len||n.len)*beat*.95),n.acc?.44:.32);if(y)srcs.push(y)});const i=hz.notes.indexOf(n),p=i>0?hz.notes[i-1]:null,pc=hzConn(p);if(p&&((pc==='tie'&&p.m===n.m)||pc==='sl'))return;
 // one picked note carries on through ties and legato slides
 const glides=[];let len=n.len,j=i;while(hz.notes[j+1]){const a=hz.notes[j],b=hz.notes[j+1],c=hzConn(a);if(c==='tie'&&a.m===b.m){len+=(a.gap||0)+b.len;j++;continue}if(c==='sl'){glides.push({at:len+(a.gap||0),to:b.m-n.m});len+=(a.gap||0)+b.len;j++;continue}if(c==='ss')glides.push({at:len+(a.gap||0),to:b.m-n.m,end:true});break}
 const last=hz.notes[j],dur=last.st?Math.max(.12,len*beat-last.len*beat*.65):len*beat*.95,gain=n.acc?.62:(pc==='h')?.24:pc==='ss'?.34:.44;const bendFrom=n.bend?n.m-n.bend:null;
 const x=C.pluck(bendFrom!=null?n.m:n.m,t,dur,gain);if(!x)return;srcs.push(x);const d=x.detune;if(!d)return;
 try{d.setValueAtTime(0,t);if(n.slin){d.setValueAtTime(n.slin==='b'?-300:300,t);d.linearRampToValueAtTime(0,t+.09)}if(n.bend){d.setValueAtTime(-100*n.bend,t);d.setValueAtTime(-100*n.bend,t+.06);d.linearRampToValueAtTime(0,t+.22)}
  glides.forEach(g=>{const at=t+g.at*beat;d.setValueAtTime(d.value||0,Math.max(t,at-.07));d.linearRampToValueAtTime(g.to*100,at)});
  const lastBeat=glides.length?glides.at(-1).to*100:0;if(last.slout){const e=t+dur;d.setValueAtTime(lastBeat,Math.max(t+.02,e-.14));d.linearRampToValueAtTime(lastBeat+(last.slout==='d'?-500:500),e)}
  if(n.vib||last.vib){const ctx=C.getAudioCtx&&C.getAudioCtx();if(ctx){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=5.6;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(28,t+.25);o.connect(g).connect(d);o.start(t+.05);o.stop(t+dur+.2);srcs.push(o)}}}catch(e){}}
function hzInitArt(){hzArtRow();const tr=$('hzText')&&$('hzText').closest('.hzTextRow');if(tr&&!tr.closest('details')){const d=document.createElement('details');d.className='hzTypeIt';const sm=document.createElement('summary');sm.textContent='Type it instead';d.append(sm);const hint=tr.nextElementSibling;tr.before(d);d.append(tr);if(hint&&hint.classList.contains('micro'))d.append(hint)}
 ['hzClear','hzApply','hzAllUp','hzAllDown','hzNoteUp','hzNoteDown','hzChordHere'].forEach(id=>{const b=$(id);if(b)b.addEventListener('click',hzSnapshot,true)});['hzPreset','hzLenSel'].forEach(id=>{const b=$(id);if(b)b.addEventListener('change',hzSnapshot,true)});
 const u=$('hzUndo');if(u){const nu=u.cloneNode(true);u.replaceWith(nu);nu.addEventListener('click',hzUndoStep)}
 document.addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey)||e.key.toLowerCase()!=='z'||e.shiftKey)return;const a=document.activeElement;if(!a||!$('harmonizer')||!$('harmonizer').contains(a)||['INPUT','TEXTAREA','SELECT'].includes(a.tagName)||a.id==='hzTL')return;if(!$('hzMelody').offsetParent)return;e.preventDefault();hzUndoStep()});$('hzNoteDel').addEventListener('click',()=>{if(hz.selRest==null)return;if(hz.selRest==='L')hz.lead=0;else if(hz.notes[hz.selRest])hz.notes[hz.selRest].gap=0;hz.selRest=null;hzChanged()});
 $('hzLenSel').addEventListener('change',()=>{if(hz.selRest==null)return;const v=+$('hzLenSel').value;if(hz.selRest==='L')hz.lead=v;else if(hz.notes[hz.selRest])hz.notes[hz.selRest].gap=v;hzChanged()});
 $('hzClear').addEventListener('click',()=>{hz.lead=0;hz.selRest=null;hz.cur={t:0,s:4};hz.selX=null;hz.stackArm=null;hzChanged()});
 $('hzNoteDel').addEventListener('click',e=>{if(hz.selRest!=null)return;if(hz.sel>=0&&hz.notes[hz.sel]){e.stopImmediatePropagation();hzDeleteSel()}},true);
 $('hzLenSel').addEventListener('change',()=>{const n=hz.notes[hz.sel];if(n&&hzW(n)&&hz.selRest==null&&!hzSelX()){const ol=n.len,nl=+$('hzLenSel').value;n.with.forEach(e=>{if(hzNear(e.len,ol))e.len=nl})}},true);}

/* ---------- melody position (top / middle / bottom) ---------- */
function hzVoice(){if(!hz.voice){let v=null;try{v=localStorage.getItem('guitarlab-hz-voice')}catch(e){}hz.voice=['top','mid','low'].includes(v)?v:'top'}return hz.voice}
function hzVoiceRow(){const A=window.GuitarLabArrange,w=el('div','hzVoiceRow');if(!A||!A.VOICES)return w;const cur=hzVoice(),tex=hzArrTex();if(tex==='classic')return w;
 w.append(el('span','hzArrLab','Melody on'));const g=el('div','hzSeg');g.setAttribute('role','radiogroup');g.setAttribute('aria-label','Where the melody sits in each shape');
 A.VOICES.forEach(v=>{const b=btn(v.name,'hzSegBtn'+(v.id===cur?' on':''),()=>{if(hz.voice===v.id)return;hz.voice=v.id;try{localStorage.setItem('guitarlab-hz-voice',v.id)}catch(e){}for(const st of HZSTYLES)(hz.opts[st.id]||[]).forEach(o=>{o.locks={};o.voiceLocks={};if(!o.arrDirty)hzArrange(o)});hzRender();$('hzStatus').textContent=`Melody on ${v.name.toLowerCase()}: ${v.desc}`},v.desc);b.setAttribute('role','radio');b.setAttribute('aria-checked',String(v.id===cur));g.append(b)});w.append(g);
 const vd=A.VOICES.find(v=>v.id===cur);w.append(el('span','hzArrDesc',vd?vd.desc:''));
 if(cur==='low'&&hz.notes.length){const avg=hz.notes.reduce((a,n)=>a+n.m,0)/hz.notes.length;if(avg>=62){const tip=el('p','hzVoiceTip');tip.append(document.createTextNode('Tip: a melody on the bottom works best lower down. '),btn('Move the line down an octave','btn small',()=>$('hzAllDown').click()));w.append(tip)}}
 return w}

/* ===== Melody editor v2: a fully interactive tab + neck =====
   Zoom (buttons, Ctrl+scroll, pinch), snap that follows the zoom, drag notes in time and across strings, stretch or trim
   either end, box-select, Alt-drag to copy, copy/paste, transpose, quantize, double-click to type a fret, a ruler for
   looping, a chord lane you can drag, a volume lane, time signatures, tunings + capo, and a neck you can drag from. */
const HZT={L:46,R:28,RUL:18,CHL:22,FX:16,SG:22};
const hzEsc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const HZ_STD=[40,45,50,55,59,64];
function hzSay(t){const s=$('hzStatus');if(s)s.textContent=t}
function hzView(){if(!hz.view){let v={};try{v=JSON.parse(localStorage.getItem('guitarlab-hz-view')||'{}')||{}}catch(e){}
 hz.view={dyn:!!v.dyn,line:v.line!==false,labels:['deg','note','chord'].includes(v.labels)?v.labels:'deg',tone:['clean','bright','warm','nylon','crunch'].includes(v.tone)?v.tone:'clean',
  strum:['down','up','arpU','arpD','pluck'].includes(v.strum)?v.strum:'down',click:!!v.click,count:!!v.count,speed:[.5,.6,.7,.75,.8,.9,1].includes(+v.speed)?+v.speed:1,follow:v.follow!==false,
  snap:['auto','autot','1','0.5','0.25','0.125','0.0625','t4','t8','t16','off'].includes(v.snap)?v.snap:'auto',mode:v.mode==='full'?'full':'mel',loop:!!v.loop,tg:v.tg||'common',ringAll:v.ringAll!==false,ivl:v.ivl!==false,qs:[1,.75,.5,.25].includes(+v.qs)?+v.qs:1}}return hz.view}
function hzSaveView(){try{localStorage.setItem('guitarlab-hz-view',JSON.stringify(hz.view))}catch(e){}}
/* ---------- time ---------- */
function hzTS(){const t=hz.ts;return Array.isArray(t)&&t.length===2&&t[0]>0&&[2,4,8,16].includes(t[1])?t:[4,4]}
function hzBarLen(){const [n,d]=hzTS();return n*4/d}
function hzBeatLen(){const [n,d]=hzTS();return d===8&&n%3===0&&n>3?1.5:4/d}
function hzGeo(){const v=hzView(),top=HZT.RUL+HZT.CHL+HZT.FX+12,bot=top+5*HZT.SG,degY=bot+22,ivY=bot+35,ex=v.ivl?13:0,dyn=v.dyn,dynTop=bot+34+ex,dynH=dyn?40:0,H0=bot+30+ex+(dyn?dynH+16:0),bkH=hz.bk&&hz.bk.peaks&&v.bkLane!==false?40:0;return {top,bot,degY,ivY,dynTop,dynH,bkTop:H0+2,bkH,H:H0+(bkH?bkH+10:0)}}
function hzIvl(a,b){const d=b-a,ad=Math.abs(d);if(!d)return ['=','the same note'];const nm=ad===1?'½ step':ad===2?'step':ad<=4?'3rd':ad===5?'4th':ad===6?'tritone':ad===7?'5th':ad<=9?'6th':ad<=11?'7th':ad===12?'octave':'octave+';return [(d>0?'↑':'↓')+(ad===1?'½':ad===2?'step':ad===12?'8ve':ad>12?'8ve+':nm),`${d>0?'up':'down'} ${ad<=2?'a ':ad===12?'an ':ad>12?'more than an ':'a '}${ad>12?'octave':nm}`]}
function hzSnap(){const v=hzView(),s=v.snap;if(s==='off')return 0;const fixed={t4:2/3,t8:1/3,t16:1/6};if(fixed[s])return fixed[s];if(s!=='auto'&&s!=='autot')return +s;
 const ppb=hz.ppbNow||40,base=s==='autot'?[2/3,1/3,1/6,1/12]:[1,.5,.25,.125,.0625];let pick=base[0];for(const g of base)if(g*ppb>=14)pick=g;return pick}
function hzQ(t){const g=hzSnap();const r=g?Math.round(t/g)*g:Math.round(t*192)/192;return Math.max(0,+r.toFixed(4))}
function hzMinLen(){return hzSnap()||1/16}
function hzBpmNow(){return +($('hzBpm')&&$('hzBpm').value)||72}
function hzPosLabel(t){const bar=hzBarLen(),bt=hzBeatLen(),b=Math.floor(t/bar+1e-9),beat=(t-b*bar)/bt+1;return `Bar ${b+1} · beat ${+beat.toFixed(2)} · ${(t*60/hzBpmNow()).toFixed(2)} s`}
function hzAutoLen(t){const base=hz.lastLen||1,nx=hzTiming().find(x=>x.t>t+1e-6);if(nx&&nx.t-t<base-1e-6)return Math.max(hzMinLen(),+(nx.t-t).toFixed(4));return base}
/* ---------- tuning + capo (the harmonizer's own; other tools keep standard tuning) ---------- */
function hzTuning(){if(!hz.tune){let v=null;try{v=JSON.parse(localStorage.getItem('guitarlab-hz-tuning')||'null')}catch(e){}
 hz.tune=v&&Array.isArray(v.n)&&v.n.length===6&&v.n.every(x=>x>=20&&x<=90)?{name:String(v.name||'Custom').slice(0,40),n:v.n.map(Number),capo:clamp(Math.round(+v.capo||0),0,12)}:{name:'Standard',n:HZ_STD.slice(),capo:0}}return hz.tune}
function hzStdTuning(){const tu=hzTuning();return !tu.capo&&tu.n.every((m,i)=>m===HZ_STD[i])}
function hzApplyTuning(){const tu=hzTuning(),sec=$('harmonizer'),on=!sec||sec.classList.contains('active')||sec.offsetParent!==null;for(let s=0;s<6;s++)T[s]=on?tu.n[s]+tu.capo:HZ_STD[s]}
function hzSetTuning(name,n,capo){hz.tune={name,n:n.slice(),capo:clamp(capo|0,0,12)};try{localStorage.setItem('guitarlab-hz-tuning',JSON.stringify(hz.tune))}catch(e){}hzApplyTuning();
 hz.notes.forEach(x=>{if(x.x&&x.x.harm)return;if(T[x.s]+x.f!==x.m)x.f=null;(x.with||[]).forEach(e=>{if(T[e.s]+e.f!==e.m)e.f=null})});
 if(!hzStdTuning()&&hz.arr==='classic'){hz.arr='smart';try{localStorage.setItem('guitarlab-hz-arr','smart')}catch(e){}}
 for(const st of HZSTYLES)(hz.opts[st.id]||[]).forEach(o=>{o.locks={};o.arrDirty=true});hzChanged();hzSay(`${name}${hz.tune.capo?`, capo ${hz.tune.capo}`:''}: your notes kept their pitch and moved to frets that fit.`)}
function hzStrLab(s){const m=hzTuning().n[s];return m==null?'':C.noteName(m).replace(/\d/g,'')}
function hzStrName(s){if(s==null||s<0||s>5)return 'no string (out of reach)';const nm=hzStrLab(s);if(hzStdTuning()||hzTuning().n.every((m,i)=>m===HZ_STD[i]))return s===5?'high E':s===0?'low E':nm;const same=hzTuning().n.filter(m=>C.noteName(m).replace(/\d/g,'')===nm).length;return same>1?`${nm} (${6-s}${['th','th','th','rd','nd','st'][s]})`:nm}
/* ---------- sound of a fret (harmonics sound higher than the fret you touch) ---------- */
const HZ_NH={12:12,7:19,5:24,4:28,9:28,16:28,3:31,19:19,24:24};
function hzSoundOf(s,f,n){const h=n&&n.x&&n.x.harm;if(h==='N')return T[s]+(HZ_NH[f]??f);if(h==='A'||h==='T')return T[s]+f+12;if(h==='P')return T[s]+f+19;return T[s]+f}
function hzFretFor(n,s,m){m=m??n.m;const h=n.x&&n.x.harm;if(h==='N'){const off=m-T[s];const k=Object.keys(HZ_NH).map(Number).filter(f=>HZ_NH[f]===off).sort((a,b)=>a-b)[0];return k==null?null:k}
 const f=m-T[s]-(h==='A'||h==='T'?12:h==='P'?19:0);return f>=0&&f<=22?f:null}
/* ---------- selection (several notes) ---------- */
function hzSelObjs(){if(!hz.selObjs)hz.selObjs=new Set();return hz.selObjs}
function hzSyncSel(){const S=hzSelObjs();for(const n of [...S])if(!hz.notes.includes(n))S.delete(n);const p=hz.notes[hz.sel];if(!p){S.clear();hz.sel=-1}else if(!S.has(p)){S.clear();S.add(p)}}
function hzSelNotes(){hzSyncSel();const S=hzSelObjs();return hz.notes.filter(n=>S.has(n))}
function hzSelectOnly(n){const S=hzSelObjs();S.clear();hz.selX=null;if(n&&hz.notes.includes(n)){S.add(n);hz.sel=hz.notes.indexOf(n)}else hz.sel=-1;if(hz.stackArm&&hz.stackArm!==n)hz.stackArm=null}
function hzSelectToggle(n){const S=hzSelObjs();hz.selX=null;hz.stackArm=null;if(S.has(n)){S.delete(n);const f=hz.notes.find(x=>S.has(x));hz.sel=f?hz.notes.indexOf(f):-1}else{S.add(n);hz.sel=hz.notes.indexOf(n)}}
function hzSelectSet(list){const S=hzSelObjs();S.clear();hz.selX=null;hz.stackArm=null;list=list.filter(n=>hz.notes.includes(n));list.forEach(n=>S.add(n));hz.sel=list.length?hz.notes.indexOf(list[list.length-1]):-1}
/* ---------- undo / redo ---------- */
function hzState(){return JSON.stringify({notes:hz.notes,lead:hz.lead||0,ts:hzTS()})}
/* undo steps also remember the key and scale, so a key change can be undone */
function hzStateK(K,mode){return JSON.stringify({notes:hz.notes,lead:hz.lead||0,ts:hzTS(),K:K!=null?String(K):$('hzKey').value,mode:mode||$('hzMode').value,tune:hzTuning(),view:hzView(),prog:hz.prog||null,timelineEnd:hz.timelineEnd||0,sourceRests:hz.sourceRests||[],bpm:hzBpmNow()})}
function hzSnapshot(K,mode){hz.hist=hz.hist||[];hz.hist.push(hzStateK(K,mode));if(hz.hist.length>200)hz.hist.shift();hz.fut=[]}
function hzRestore(st){const o=JSON.parse(st);if(Number.isFinite(o.bpm)){$('hzBpm').value=String(clamp(o.bpm,30,400));$('hzBpmText').textContent=$('hzBpm').value+' BPM';}if(o.tune){hz.tune=o.tune;hzApplyTuning();try{localStorage.setItem('guitarlab-hz-tuning',JSON.stringify(hz.tune))}catch(e){}}if(o.view){hz.view=o.view;hzSaveView()}if('prog' in o){hz.prog=o.prog;hzProgStore();hzProgStyles(!!hz.prog)}hz.timelineEnd=o.timelineEnd||0;hz.sourceRests=o.sourceRests||[];if(o.K!=null&&(o.K!==$('hzKey').value||o.mode!==$('hzMode').value)){$('hzKey').value=o.K;hz.lastK=+o.K;$('hzMode').value=o.mode;hz.lastMode=o.mode;hzRenderPad()}hz.notes=o.notes;hz.lead=o.lead||0;hz.ts=o.ts;hz.sel=-1;hz.selX=null;hzSelObjs().clear();hz.stackArm=null;hzChanged()}
function hzUndoStep(){if(!hz.hist||!hz.hist.length){hzSay('Nothing to undo.');return}hz.fut=hz.fut||[];hz.fut.push(hzStateK());hzRestore(hz.hist.pop());hzSay('Undone.')}
function hzRedoStep(){if(!hz.fut||!hz.fut.length){hzSay('Nothing to redo.');return}hz.hist=hz.hist||[];hz.hist.push(hzStateK());hzRestore(hz.fut.pop());hzSay('Redone.')}
/* ---------- zoom ---------- */
function hzZoom(f,clientX){const sc=$('hzTLScroll');if(!sc)return;const old=hz.ppbNow||40,r=sc.getBoundingClientRect(),ax=clientX==null?sc.clientWidth/2:clientX-r.left,b=(sc.scrollLeft+ax-HZT.L)/old;
 const nw=Math.max(12,Math.min(480,old*f));hz.ppbUser=nw;hzRenderTL();sc.scrollLeft=Math.max(0,b*nw+HZT.L-ax);hzEdSync()}
function hzZoomFit(){hz.ppbUser=null;hzRenderTL();const sc=$('hzTLScroll');if(sc)sc.scrollLeft=0;hzEdSync()}
/* ---------- the editor's frame ---------- */
function hzPop(label,title){const d=document.createElement('details');d.className='hzPop';const sm=document.createElement('summary');sm.className='btn small';sm.textContent=label;sm.title=title||'';const body=el('div','hzPopBody');d.append(sm,body);
 d.addEventListener('toggle',()=>{if(d.open)document.querySelectorAll('#hzMelody details.hzPop[open]').forEach(o=>{if(o!==d)o.open=false})});return [d,body]}
function hzSel(id,opts,val,on,title){const s=document.createElement('select');s.id=id;if(title)s.title=title;opts.forEach(([v,t])=>{const o=document.createElement('option');o.value=String(v);o.textContent=t;s.append(o)});s.value=String(val);s.addEventListener('change',()=>on(s.value,s));return s}
function hzChk(id,label,val,on){const l=el('label','hzChk');const c=document.createElement('input');c.type='checkbox';c.id=id;c.checked=!!val;c.addEventListener('change',()=>on(c.checked));l.append(c,el('span','',label));return l}
function hzBuildEditor(){const box=$('hzMelody');if($('hzTL'))return;box.replaceChildren();const v=hzView();
 const bar=el('div','hzEdBar');bar.id='hzEdBar';
 const g1=el('div','hzEdGrp');const pb=btn('▶ Play','btn small primary hzEdPlay',()=>hzTogglePlay(),'Play from the cursor (Space)');pb.id='hzEdPlay';
 const ms=el('div','hzSeg mini');ms.id='hzEdMode';[['mel','Melody','Hear just your line'],['full','With chords','Hear your line with the chord shapes from the arrangement below'],['prog','With my chords','Hear your line with your own chords strummed under it']].forEach(([k,t,tip])=>{const b=btn(t,'hzSegBtn'+(v.mode===k?' on':''),()=>{v.mode=k;hzSaveView();hzEdSync();if(hz.playing)hzPlayFrom(k)},tip);b.dataset.k=k;ms.append(b)});
 const lb=btn('⟲ Loop','btn small hzEdLoop',()=>{v.loop=!v.loop;hzSaveView();hzEdSync();hzRenderTL();hzSay(v.loop?(hz.loopR?'Looping the marked section.':'Looping. Drag along the ruler (the bar numbers) to mark a section, or select some notes.'):'Loop off.')},'Loop playback. Drag along the ruler above the tab to mark a section');lb.id='hzEdLoop';
 const rgb=btn('Let ring','btn small hzEdLoop',()=>{v.ringAll=!v.ringAll;hzSaveView();hzEdSync();hzSay(v.ringAll?'Let ring: every note keeps sounding until its string is played again, like a real guitar. Drag a note’s end to choose exactly how long it rings.':'Let ring off: notes stop at their length (stretch a note past the next ones to let just that one ring).');if(hz.playing)hzLive()},'Notes keep ringing until their string is played again (like a real guitar)');rgb.id='hzEdRing';const svb=btn('☆ Save','btn small hzEdSave',()=>hzQuickSave(),'Save your melody (and its chords) to My chord melodies');svb.id='hzEdSave';g1.append(pb,ms,lb,rgb,svb);
 const g2=el('div','hzEdGrp');const zv=el('button','btn small hzZoomVal','Fit');zv.type='button';zv.id='hzZoomVal';zv.title='Fit the whole line (0)';zv.addEventListener('click',hzZoomFit);
 g2.append(btn('−','btn small hzIco',()=>hzZoom(1/1.4),'Zoom out (−)'),zv,btn('+','btn small hzIco',()=>hzZoom(1.4),'Zoom in (+). Ctrl+scroll or pinch works too'));
 const g3=el('div','hzEdGrp');
 g3.append(hzSel('hzSnapSel',[['auto','Snap: auto'],['autot','Snap: auto triplets'],['1','Snap: 1 beat'],['0.5','Snap: ½'],['0.25','Snap: ¼'],['0.125','Snap: ⅛'],['0.0625','Snap: 1/16'],['t4','Snap: ⅔ (quarter triplets)'],['t8','Snap: ⅓ (8th triplets)'],['t16','Snap: ⅙ (16th triplets)'],['off','Snap: off (free)']],v.snap,val=>{v.snap=val;hzSaveView();hzRenderTL();hzEdSync();hzSay(val==='off'?'Snap off: notes go exactly where you drop them.':val.startsWith('auto')?'Snap follows the zoom: zoom in for finer steps.':'Snap set.')},'Where dragged notes land. Auto gets finer as you zoom in'),
  hzSel('hzTSSel',[[2,4],[3,4],[4,4],[5,4],[6,4],[7,4],[3,8],[5,8],[6,8],[7,8],[9,8],[12,8],[2,2],[3,2]].map(([a,b])=>[`${a}/${b}`,`${a}/${b}`]),hzTS().join('/'),val=>{const [a,b]=val.split('/').map(Number);hzSnapshot();hz.ts=[a,b];hzChanged();hzSay(`Time signature ${a}/${b}: ${hzBarLen()} beats a bar.`)},'Time signature'));
 const g4=el('div','hzEdGrp');const ub=btn('↶','btn small hzIco',hzUndoStep,'Undo (Ctrl+Z)');ub.id='hzEdUndo';const rb=btn('↷','btn small hzIco',hzRedoStep,'Redo (Ctrl+Shift+Z)');rb.id='hzEdRedo';g4.append(ub,rb);
 const [md,mb]=hzPop('⋯ More','Editing, guitar, playback and view options');md.id='hzEdMore';
 const sec=(t,...kids)=>{const s=el('div','hzPopSec');s.append(el('b','',t));const r=el('div','hzPopRow');r.append(...kids);s.append(r);return s};
 mb.append(sec('Edit',btn('Insert rest','btn small',hzInsertRest,'Silence at the cursor; later notes move back (I)'),btn('Select all','btn small',()=>{hzSelectSet(hz.notes.slice());hzRenderMel()},'Ctrl+A'),btn('Copy','btn small',()=>hzCopySel(false),'Ctrl+C'),btn('Cut','btn small',()=>hzCopySel(true),'Ctrl+X'),btn('Paste','btn small',()=>hzPaste(),'Ctrl+V: pastes at the cursor'),btn('Duplicate','btn small',hzDuplicate,'Ctrl+D: copy the selection right after itself'),btn('Quantize','btn small',hzQuantize,'Q: pull the selected notes (or all) toward the grid'),hzSel('hzQSel',[[1,'Quantize 100%'],[.75,'Quantize 75%'],[.5,'Quantize 50%'],[.25,'Quantize 25%']],v.qs,val=>{v.qs=+val;hzSaveView()},'How strongly Quantize pulls notes onto the grid (lower keeps more of your feel)'),btn('Delete','btn small',()=>hzDeleteNotes(hzSelNotes()),'Delete')),
  sec('Select',hzChk('hzMulti','Tap to select several',hz.multi,c=>{hz.multi=c;hzSay(c?'Tap notes to add or remove them from the selection.':'Tapping a note selects just that note.')})),
  sec('Guitar',hzTuneSel(),hzSel('hzCapoSel',[...Array(13).keys()].map(k=>[k,k?`Capo ${k}`:'No capo']),hzTuning().capo,val=>{const tu=hzTuning();hzSetTuning(tu.name,tu.n,+val)},'Capo: frets are counted from the capo, like normal tab'),
   hzSel('hzToneSel',[['clean','Acoustic steel'],['bright','Clean electric'],['warm','Jazz electric'],['nylon','Nylon'],['crunch','Crunch electric']],v.tone,val=>{v.tone=val;hzSaveView();hzSay('Guitar sound changed.')},'Guitar sound')),
  sec('Playback',hzSel('hzSpeedSel',[[.5,'50% speed'],[.6,'60%'],[.7,'70%'],[.75,'75%'],[.8,'80%'],[.9,'90%'],[1,'100% speed']],v.speed,val=>{v.speed=+val;hzSaveView()},'Practise slower'),
   hzSel('hzStrumSel',[['down','Chords: strum down'],['up','Chords: strum up'],['arpU','Chords: roll up'],['arpD','Chords: roll down'],['pluck','Chords: pluck together']],v.strum,val=>{v.strum=val;hzSaveView()},'How the chord shapes are played under your line'),
   hzChk('hzClickChk','Click',v.click,c=>{v.click=c;hzSaveView()}),hzChk('hzCountChk','Count-in',v.count,c=>{v.count=c;hzSaveView()}),hzChk('hzFollowChk','Follow',v.follow,c=>{v.follow=c;hzSaveView()})),
  sec('View',hzChk('hzDynChk','Volume lane',v.dyn,c=>{v.dyn=c;hzSaveView();hzRenderTL()}),hzChk('hzIvlChk','Interval labels (↑3rd, ↓step)',v.ivl,c=>{v.ivl=c;hzSaveView();hzRenderTL()})),
  sec('Riff Vault',btn('Open in Riff Vault','btn small',()=>hzOpenInVault(),'Copy this line (and the chord shapes, if you’ve harmonized it) into a new Riff Vault tab'),hzVaultImportSel()),
  (()=>{const s=el('div','hzPopSec hzKeys');s.append(el('b','','Shortcuts (click the tab first)'));s.append(el('p','','Space play · digits type a fret · ←/→ cursor or next note · ↑/↓ string, or with notes selected: scale step (Shift: semitone, Ctrl: octave, Alt: string) · Alt+←/→ nudge · [ ] shorter / longer · Ctrl+C/X/V/D/A · Delete · Ctrl+Z / Ctrl+Shift+Z · + − 0 zoom · Enter type a fret · H P S T B R V W M X G A L N . techniques · Q quantize · I rest'));return s})());
 g4.append(md);const pos=el('span','hzEdPos','');pos.id='hzEdPos';
 bar.append(g1,g2,g3,g4,pos);
 const sc=el('div','hzTLScroll');sc.id='hzTLScroll';const tl=el('div','hzTL');tl.id='hzTL';tl.tabIndex=0;tl.setAttribute('role','application');tl.setAttribute('aria-label','Melody tab. Click a note to select it, drag it to move it, drag its ends to change its length. Drag on empty space to select several. Double-click to add a note. Type a fret number to add a note on the cursor string.');
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.id='hzTLSvg';tl.append(svg);sc.append(tl);
 const nh=el('div','hzNeckHead');const lab=el('div','hzSeg mini');lab.id='hzNeckLab';[['deg','Degrees'],['note','Notes'],['chord','Chord tones']].forEach(([k,t])=>{const b=btn(t,'hzSegBtn'+(v.labels===k?' on':''),()=>{v.labels=k;hzSaveView();hzEdSync();hzRenderNeck()},k==='chord'?'Show the notes of the chord under the selected note (or the cursor)':k==='deg'?'Scale degrees of your key':'Note names');b.dataset.k=k;lab.append(b)});
 nh.append(el('span','hzArrLab','Neck'),lab,hzChk('hzLineChk','Show my line',v.line,c=>{v.line=c;hzSaveView();hzRenderNeck()}),hzChk('hzSuggChk','Ideas for the next note',!!v.sugg,c=>{v.sugg=c;hzSaveView();hzRenderNeck()}));
 const nk=el('div','hzNeckWrap');const nsvg=document.createElementNS('http://www.w3.org/2000/svg','svg');nsvg.id='hzNeck';nsvg.setAttribute('role','img');nsvg.setAttribute('aria-label','Guitar neck. Tap a fret to add that note, drag it onto the tab to place it, or drag the selected note along the neck to move it.');nk.append(nsvg);
 const hint=el('p','hzNeckHint','');hint.id='hzNeckHint';
 const tools=$('hzNoteTools');box.append(bar,sc);if(tools){box.append(tools);tools.hidden=false;hzHLCard()}box.append(nh,hint,nk);if(tools)hzIdeasCard();
 svg.addEventListener('pointerdown',hzTLDown);tl.addEventListener('keydown',hzTLKey);nsvg.addEventListener('pointerdown',hzNeckDown);
 sc.addEventListener('wheel',e=>{if(!(e.ctrlKey||e.metaKey))return;e.preventDefault();hzZoom(e.deltaY<0?1.15:1/1.15,e.clientX)},{passive:false});
 let pinch=null;sc.addEventListener('touchstart',e=>{if(e.touches.length===2){const d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);pinch={d,x:(e.touches[0].clientX+e.touches[1].clientX)/2}}},{passive:true});
 sc.addEventListener('touchmove',e=>{if(!pinch||e.touches.length!==2)return;e.preventDefault();const d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);if(Math.abs(d/pinch.d-1)>.06){hzZoom(d/pinch.d,pinch.x);pinch.d=d}},{passive:false});
 sc.addEventListener('touchend',()=>{pinch=null});
 if(!window.__hzPops){window.__hzPops=1;document.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('#glPick,#glPickOv'))return;document.querySelectorAll('#hzMelody details.hzPop[open]').forEach(d=>{if(!d.contains(e.target))d.open=false})},true);document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#hzMelody .hzPopBody button');if(b){const d=b.closest('details.hzPop');if(d)setTimeout(()=>{d.open=false},0)}},true)}
 if(!window.__hzKeys){window.__hzKeys=1;document.addEventListener('keydown',e=>{if(e.key!==' '||e.ctrlKey||e.metaKey)return;const a=document.activeElement,m=$('hzMelody');if(!m||!m.offsetParent||!a||!m.contains(a)||a.id==='hzTL'||['INPUT','TEXTAREA','SELECT','BUTTON','SUMMARY'].includes(a.tagName))return;e.preventDefault();hzTogglePlay()})}
 const secEl=$('harmonizer');if(secEl&&!secEl.__hzObs){secEl.__hzObs=1;new MutationObserver(()=>{hzApplyTuning();if(!secEl.classList.contains('active')&&hz.playing)stopAll()}).observe(secEl,{attributes:true,attributeFilter:['class']})}
 window.addEventListener('resize',()=>{clearTimeout(hz.rsz);hz.rsz=setTimeout(()=>{if($('hzTL')&&$('hzTL').offsetParent){hzRenderTL();hzRenderNeck()}},150)})}
function hzTuneList(){const V=window.GuitarLabVault;return V&&V.tunings?V.tunings():[{name:'Standard',n:HZ_STD}]}
function hzTuneFill(s){const list=hzTuneList(),tu=hzTuning();s.replaceChildren();let idx=list.findIndex(t=>t.n.every((m,i)=>m===tu.n[i]));list.forEach((t,i)=>{const o=document.createElement('option');o.value=String(i);o.textContent=`Tuning: ${t.name}`;s.append(o)});if(idx<0){const o=document.createElement('option');o.value='cur';o.textContent=`Tuning: ${tu.name}`;s.append(o);idx='cur'}s.value=String(idx)}
function hzTuneSel(){const s=hzSel('hzTuneSel',[],'',val=>{if(val==='cur')return;const t=hzTuneList()[+val];if(t)hzSetTuning(t.name,t.n,hzTuning().capo)},'Tuning (your own tunings from the Riff Vault are here too)');hzTuneFill(s);s.addEventListener('focus',()=>hzTuneFill(s));s.addEventListener('pointerdown',()=>hzTuneFill(s));return s}
function hzVaultImportSel(){const s=document.createElement('select');s.id='hzVaultImp';s.title='Bring a Riff Vault tab in as your line';const fill=()=>{const V=window.GuitarLabVault;s.replaceChildren();const o0=document.createElement('option');o0.value='';o0.textContent='Bring in from Riff Vault…';s.append(o0);(V&&V.list?V.list():[]).forEach(c=>{const o=document.createElement('option');o.value=c.id;o.textContent=`${c.name} (${c.notes} notes)`;s.append(o)})};fill();s.addEventListener('focus',fill);s.addEventListener('pointerdown',fill);s.addEventListener('change',()=>{if(s.value)hzFromVault(s.value);s.value=''});return s}
function hzEdSync(){const v=hzView(),pb=$('hzEdPlay');if(!pb)return;pb.textContent=hz.playing?'■ Stop':'▶ Play';pb.setAttribute('aria-label',hz.playing?'Stop (Space)':'Play (Space)');
 document.querySelectorAll('#hzEdMode .hzSegBtn').forEach(b=>{if(b.dataset.k==='prog')b.hidden=!hz.prog;const on=b.dataset.k===(v.mode==='prog'&&!hz.prog?'full':v.mode);b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))});
 const lb=$('hzEdLoop');lb.classList.toggle('on',!!v.loop);lb.setAttribute('aria-pressed',String(!!v.loop));const rg=$('hzEdRing');if(rg){rg.classList.toggle('on',!!v.ringAll);rg.setAttribute('aria-pressed',String(!!v.ringAll))}
 $('hzZoomVal').textContent=hz.ppbUser?Math.round(hz.ppbUser/40*100)+'%':'Fit';$('hzSnapSel').value=v.snap;$('hzTSSel').value=hzTS().join('/');
 $('hzEdUndo').disabled=!(hz.hist&&hz.hist.length);$('hzEdRedo').disabled=!(hz.fut&&hz.fut.length);
 document.querySelectorAll('#hzNeckLab .hzSegBtn').forEach(b=>b.classList.toggle('on',b.dataset.k===v.labels));
 const sel=hzSelNotes(),tm=hzTiming(),pos=$('hzEdPos');if(pos){if(sel.length===1){const o=tm[hz.notes.indexOf(sel[0])];pos.textContent=`${hzPosLabel(o.t)} · ${hzLenLabel(o.n.len)} beat${o.n.len===1?'':'s'}`}else if(sel.length>1)pos.textContent=`${sel.length} notes selected`;else pos.textContent=hzPosLabel(hzCursor().t)}
 const tc=$('hzTuneChip');if(tc)tc.remove();if(!hzStdTuning()){const c=el('span','hzTuneChip',`${hzTuning().name}${hzTuning().capo?` · capo ${hzTuning().capo}`:''}`);c.id='hzTuneChip';$('hzEdBar').append(c)}}
function hzRenderMel(){hzBuildEditor();hzApplyTuning();hzFixPos();hzSyncSel();const {K,mode}=hzKey();
 $('hzLineTitle').textContent=hz.notes.length?`${R[K]} ${mode}: ${hz.notes.map(n=>(n.ph?'?':n.x&&(n.x.dead||n.x.perc)?'x':DN(n.m-K))+(hzW(n)?'+'+hzStackDegs(n).join('+'):'')).join(' – ')}`:'Melody';
 const cur=hzCursor();if(!hz.notes.length)cur.t=Math.min(cur.t,hz.lead||0);else if(cur.t>hzEndBeat()+16)cur.t=hzEndBeat();
 hzRenderTL();hzRenderNeck();$('hzNoteTools').hidden=false;hzSyncTools(new Set(hzSegments().map(s=>s.start)));hzEdSync()}
/* ---------- drawing the tab ---------- */
function hzFretLabel(n){if(n.ph)return '?';const x=n.x||{};if(x.dead||x.perc)return 'x';if(x.harm==='N')return `<${n.f}>`;let f=String(n.f);const b=n.bend;
 if(b&&!x.harm){const bt=n.bt||'bend',ff=b>=1?n.f-Math.floor(b):n.f,am=b<1?'¼':'';f=bt==='pb'?`${ff}pb${n.f}`:bt==='pbr'?`${ff}pb${n.f}r${ff}`:bt==='br'?`${ff}b${n.f}${am}r${ff}`:bt==='brb'?`${ff}b${n.f}r${ff}b${n.f}`:bt==='uni'?`${ff}b${n.f}U`:b<1?`${n.f}b¼`:`${ff}b${n.f}`}
 if(x.harm&&x.harm!=='N')f=`${n.f}<${n.f+(x.harm==='P'?19:12)}>`;if(x.ghost)f=`(${f})`;return f}
function hzFx(n){const x=n.x||{},o=[];if(x.pick)o.push(x.pick==='d'?'⊓':'V');if(x.harm)o.push({N:'N.H.',A:'A.H.',P:'P.H.',T:'T.H.'}[x.harm]);if(x.pm)o.push('P.M.');if(x.lr)o.push('l.r.');if(x.trem)o.push('≡'+(x.trem===32?'32':x.trem===8?'8':''));if(x.tr)o.push(`tr(${x.trf??n.f+2})`);
 if(x.rake)o.push('rake');if(x.tap)o.push('T');if(x.hfn)o.push('H°');if(x.swell)o.push('<');if(x.slap)o.push('S');if(x.pop)o.push('P');if(x.perc)o.push('✱');if(x.wh)o.push(x.wh==='dip'?'w/b dip':x.wh==='dive'?'w/b dive':'w/b ~');if(n.bt==='uni')o.push('U');return o.join(' ')}
function hzRenderTL(){const svg=$('hzTLSvg');if(!svg)return;hzSyncSel();const {K}=hzKey(),tm=hzTiming(),cur=hzCursor(),G=hzGeo(),bar=hzBarLen(),bt=hzBeatLen(),v=hzView();
 const sc=$('hzTLScroll'),avail=Math.max(300,(sc&&sc.clientWidth)||700),end=Math.max(hzEndBeat(),cur.t+1,hz.loopR?hz.loopR[1]:0,G.bkH?hzBkEndBeat():0,hz.prog?hzProgEnd():0);let total=Math.max(2*bar,Math.ceil((end+bar*.5)/bar)*bar);
 const ppb=hz.ppbUser||Math.max(30,Math.min(72,(avail-HZT.L-HZT.R)/total));hz.ppbNow=ppb;hz.ppb=ppb;total=Math.max(total,Math.ceil(((avail-HZT.L-HZT.R)/ppb)/bar)*bar);
 const Wd=Math.round(HZT.L+total*ppb+HZT.R),H=G.H,x=t=>HZT.L+t*ppb,y=s=>G.top+(5-s)*HZT.SG,snap=hzSnap(),grid=snap||(ppb>=60?.25:ppb>=30?.5:1),S=hzSelObjs(),xsel=hzSelX();
 svg.setAttribute('width',Wd);svg.setAttribute('height',H);svg.setAttribute('viewBox',`0 0 ${Wd} ${H}`);let h=`<rect class="tl-bg" x="0" y="0" width="${Wd}" height="${H}"/>`;
 h+=`<rect class="tl-rul" x="${HZT.L-6}" y="0" width="${Wd-HZT.L}" height="${HZT.RUL}" rx="5"><title>Ruler: click to move the cursor, drag to mark a loop</title></rect>`;
 if(hz.loopR)h+=`<rect class="tl-loop${v.loop?' on':''}" x="${x(hz.loopR[0])}" y="1" width="${(hz.loopR[1]-hz.loopR[0])*ppb}" height="${HZT.RUL-2}" rx="4"><title>Loop section (double-click the ruler to clear it)</title></rect><rect class="tl-loopbg${v.loop?' on':''}" x="${x(hz.loopR[0])}" y="${HZT.RUL}" width="${(hz.loopR[1]-hz.loopR[0])*ppb}" height="${G.bot-HZT.RUL+6}"/>`;
 const lines=[];const step=grid*ppb<5?bt:grid;for(let k=0;k*step<=total+1e-6;k++){const b=+(k*step).toFixed(5),isBar=Math.abs(b/bar-Math.round(b/bar))<1e-6,isBeat=Math.abs(b/bt-Math.round(b/bt))<1e-6;lines.push(`<line class="${isBar?'tl-bar':isBeat?'tl-beat':'tl-sub'}" x1="${x(b)}" y1="${isBar?2:isBeat?HZT.RUL-6:G.top-12}" x2="${x(b)}" y2="${y(0)+(isBar?8:4)}"/>`);if(isBar&&b<total-1e-6)lines.push(`<text class="tl-barn" x="${x(b)+4}" y="12">${Math.round(b/bar)+1}</text>`)}h+=lines.join('');
 h+=`<text class="tl-ts" x="6" y="12">${hzTS().join('/')}</text>`;
 // chord lane
 const opt=curOpt(),segStarts=new Set(hzSegments().map(s=>s.start));
 if(hz.prog)h+=hzProgLane(x,total,G);
 else if(opt&&opt.segs&&opt.slots&&opt.segs.length===opt.slots.length&&opt.segs.every(s=>tm[s.start])){opt.segs.forEach((seg,i)=>{const o=tm[seg.start],nm=slotName(opt.slots[i],opt),nx=opt.segs[i+1]&&tm[opt.segs[i+1].start],room=(nx?x(nx.t):1e9)-x(o.t)-2,full=nm.length*6.6+12,w=Math.max(16,Math.min(full,room)),mc=Math.max(1,Math.floor((w-10)/6.6)),shown=nm.length>mc?nm.slice(0,Math.max(1,mc-1))+'…':nm;h+=`<g class="tl-chord${hz.selSlot===i?' on':''}" data-seg="${i}"><rect x="${x(o.t)-3}" y="${HZT.RUL+2}" width="${w}" height="17" rx="6"/><text x="${x(o.t)+3}" y="${HZT.RUL+14.5}">${hzEsc(shown)}</text><title>${hzEsc(nm)}: click to hear it and see its card, drag to move where it starts</title></g>`})}
 else if(tm.length){segStarts.forEach(i=>{const o=tm[i];if(o)h+=`<circle class="tl-chdot" cx="${x(o.t)+8}" cy="${HZT.RUL+11}" r="3.5"/>`});h+=`<text class="tl-chhint" x="${x(tm.at(-1).t+tm.at(-1).n.len)+12}" y="${HZT.RUL+14}">Chords appear here after Harmonize</text>`}
 for(let s=0;s<6;s++)h+=`<line class="tl-str${s===cur.s?' cur':''}" x1="${HZT.L-6}" y1="${y(s)}" x2="${Wd-HZT.R+6}" y2="${y(s)}"/><text class="tl-slab${s===cur.s?' cur':''}" data-s="${s}" x="14" y="${y(s)+4}">${hzStrLab(s)}</text>`;
 if(hzTuning().capo)h+=`<text class="tl-capo" x="6" y="${y(0)+18}">capo ${hzTuning().capo}</text>`;
 h+=`<rect class="tl-cur" x="${x(cur.t)-1}" y="${G.top-12}" width="2" height="${5*HZT.SG+24}" rx="1"/><rect class="tl-curbox" x="${x(cur.t)-1}" y="${y(cur.s)-10}" width="22" height="20" rx="6"/>`;
 const bwOf=n=>Math.max(22,10+hzFretLabel(n).length*7.2);
 // joins between notes
 tm.forEach((o,k)=>{const n=o.n,nx=tm[k+1],c=hzConn(n);if(!nx||c==='pick')return;const x1=x(o.t)-1+bwOf(n),x2=x(nx.t)-1,y1=y(n.s),y2=y(nx.n.s),up=nx.n.m>n.m;
  if(c==='tie'||c==='h'){const yy=Math.min(y1,y2)-14;h+=`<path class="tl-arc" d="M${x1-4} ${yy+6} Q ${(x1+x2)/2} ${yy-8} ${x2+4} ${yy+6}"/>`;if(c==='h')h+=`<text class="tl-hp" x="${(x1+x2)/2}" y="${yy-4}">${up?'H':'P'}</text>`}
  else{h+=`<line class="tl-slide" x1="${x1+2}" y1="${y1+(up?5:-5)}" x2="${x2-2}" y2="${y2+(up?-5:5)}"/><text class="tl-hp" x="${(x1+x2)/2}" y="${Math.min(y1,y2)-11}">${c==='ss'?'S':'sl.'}</text>`}});
 const fxY=HZT.RUL+HZT.CHL+11;
 const cutAt=(k,s)=>{for(let j=k+1;j<tm.length;j++){const q=tm[j];if(q.n.s===s||(q.n.with||[]).some(e=>e.s===s))return q.t}return Infinity};
 tm.forEach(o=>{const n=o.n,i=o.i,rw=n.ring>n.len?Math.max(6,(Math.min(n.ring,cutAt(i,n.s)-o.t))*ppb-4):0,x0=x(o.t),w=Math.max(6,n.len*ppb-4),yy=y(n.s),sel=S.has(n),selM=sel&&!(xsel&&i===hz.sel),Wn=hzW(n),xx=n.x||{},lb=hzFretLabel(n),bw=bwOf(n),hx=Math.max(x0+bw,x0+Math.max(w,n.ring>n.len?(n.ring*ppb-4):0)-10);
  let g=`<g class="tl-grp" data-g="${i}">`;
  const fx0=hzFx(n),nxo=tm[i+1],room=(nxo?x(nxo.t):x0+Math.max(w,120))-x0-4,maxc=Math.max(2,Math.floor(room/5.4)),fx=fx0.length>maxc?fx0.slice(0,maxc-1)+'…':fx0;if(fx){g+=`<text class="tl-fx" x="${x0}" y="${fxY}">${hzEsc(fx)}<title>${hzEsc(fx0)}</title></text>`;if(xx.pm||xx.lr||xx.trem)g+=`<line class="tl-fxline" x1="${x0+Math.min(w,fx.length*5.6+4)}" y1="${fxY-3}" x2="${x0+w}" y2="${fxY-3}"/>`}
  if(n.slin)g+=`<line class="tl-slide" x1="${x0-14}" y1="${yy+(n.slin==='b'?7:-7)}" x2="${x0-3}" y2="${yy+(n.slin==='b'?2:-2)}"/>`;
  if(n.slout){const ex=x0+Math.max(bw,w);g+=`<line class="tl-slide" x1="${ex+2}" y1="${yy+(n.slout==='d'?2:-2)}" x2="${ex+14}" y2="${yy+(n.slout==='d'?8:-8)}"/>`}
  if(n.vib||xx.wh==='vib'){const vx=Math.max(x0+bw+2,x0+w*(xx.vd??0)),ve=Math.max(vx+18,x0+w),amp=n.vib===2||xx.wh==='vib'?6:4;let d=`M${vx} ${yy-12}`;for(let q=vx;q<ve-5;q+=8)d+=` q 2 -${amp} 4 0 q 2 ${amp} 4 0`;g+=`<path class="tl-vib" d="${d}"/>`}
  if(n.bend&&!xx.harm&&!xx.dead){const lab={.5:'¼',1:'½',2:'full',3:'1½',4:'2'}[n.bend]||'',bx=Math.max(x0+bw,x0+w*(xx.bs??0)+4)-bw;g+=`<path class="tl-bend" d="M${bx+bw-4} ${yy-6} Q ${bx+bw+6} ${yy-8} ${bx+bw+8} ${yy-22}"/><path class="tl-bendhd" d="M${bx+bw+4} ${yy-18} L${bx+bw+8} ${yy-24} L${bx+bw+11} ${yy-18}"/><text class="tl-hp" x="${bx+bw+9}" y="${yy-27}">${lab}</text>`;if(n.bt==='br'||n.bt==='pbr'||n.bt==='brb'){const rx=Math.max(bx+bw+12,x0+w*(xx.brl??.6));g+=`<path class="tl-bend" d="M${rx} ${yy-22} Q ${rx+4} ${yy-8} ${rx+10} ${yy-6}"/>`}}
  if(xx.grace){const gf=xx.gf??Math.max(0,n.f-2);g+=`<text class="tl-grace" x="${x0-10}" y="${yy-8}">${gf}</text>`}
  if(Wn){const ys=[yy,...Wn.map(e=>y(e.s))];g+=`<line class="tl-stem" x1="${x0+10}" y1="${Math.min(...ys)}" x2="${x0+10}" y2="${Math.max(...ys)}"/>`;Wn.forEach((e,k)=>{const ew=Math.max(6,(e.len||n.len)*ppb-4),eb=Math.max(22,10+String(e.f).length*7.5),ey=y(e.s),es=i===hz.sel&&hz.selX===k&&xsel===e;g+=`<g class="tl-note x${es?' sel':''}${e.gen?' gen':''}" data-i="${i}" data-x="${k}"><title>${e.gen?'Harmony line':'Played with'} note ${i+1}: ${DN(e.m-K)} (${C.noteName(e.m)}), ${hzStrName(e.s)} string, fret ${e.f}</title><rect class="tl-tail" x="${x0}" y="${ey-3}" width="${ew}" height="6" rx="3"/><rect class="tl-handle" data-side="r" x="${Math.max(x0+eb,x0+ew-10)}" y="${ey-9}" width="10" height="18" rx="4"/><rect class="tl-box" x="${x0-1}" y="${ey-10}" width="${eb}" height="20" rx="6"/><text class="tl-fret" x="${x0-1+eb/2}" y="${ey+4.5}">${e.f}</text></g>`})}
  const cls=['tl-note'];if(selM)cls.push('sel');if(Wn)cls.push('mel');if(xx.dead||xx.perc)cls.push('dead');if(n.ph)cls.push('ph');if(xx.ghost)cls.push('ghost');if(xx.harm)cls.push('harm');if(n===hz.just)cls.push('just');const op=n.vel!=null?Math.max(.45,Math.min(1,.4+n.vel*.7)):1;
  g+=`<g class="${cls.join(' ')}" data-i="${i}"${op<1?` style="opacity:${op.toFixed(2)}"`:''}><title>${hzEsc(hzNoteTip(n,i))}</title>${rw?`<rect class="tl-ringtail" x="${x0}" y="${yy-2}" width="${rw}" height="4" rx="2"/>`:''}<rect class="tl-tail" x="${x0}" y="${yy-3}" width="${w}" height="6" rx="3"/><rect class="tl-handle" data-side="r" x="${hx}" y="${yy-9}" width="10" height="18" rx="4"/>${sel?`<rect class="tl-handle l" data-side="l" x="${x0-7}" y="${yy-9}" width="7" height="18" rx="3"/>`:''}<rect class="tl-box" x="${x0-1}" y="${yy-10}" width="${bw}" height="20" rx="6"/><text class="tl-fret" x="${x0-1+bw/2}" y="${yy+4.5}">${hzEsc(lb)}</text></g>`;
  if(xx.lh||xx.rh)g+=`<text class="tl-fing" x="${x0+bw+1}" y="${yy+15}">${hzEsc([xx.lh,xx.rh].filter(Boolean).join(' '))}</text>`;
  if(n.acc)g+=`<text class="tl-mark" x="${x0+10}" y="${yy-13}">${n.acc===2?'^':'&gt;'}</text>`;if(n.st)g+=`<circle class="tl-dot" cx="${x0+24}" cy="${yy-11}" r="2"/>`;
  g+='</g>';h+=g;
  h+=`<text class="tl-deg${sel?' sel':''}" x="${x0+10}" y="${G.degY}">${n.ph?'?':xx.dead||xx.perc?'x':DN(n.m-K)}</text>`;
  const pn=tm[i-1];if(v.ivl&&pn&&!n.ph&&!pn.n.ph&&!(xx.dead||xx.perc)&&!(pn.n.x&&(pn.n.x.dead||pn.n.x.perc))){const [a,b]=hzIvl(pn.n.m,n.m),mx=(x(pn.t)+x0)/2+10;if(x0-x(pn.t)>=22)h+=`<text class="tl-ivl" x="${mx}" y="${G.ivY}">${a}<title>${b}</title></text>`}
  if(G.dynH){const vel=n.vel??.8,by=G.dynTop+G.dynH,ty=by-vel*G.dynH;h+=`<g class="tl-dyn${sel?' sel':''}" data-i="${i}"><rect x="${x0-2}" y="${G.dynTop-4}" width="16" height="${G.dynH+8}" fill="transparent"/><line x1="${x0+6}" y1="${by}" x2="${x0+6}" y2="${ty}"/><circle cx="${x0+6}" cy="${ty}" r="4.5"/><title>Volume ${Math.round(vel*100)}%: drag up or down</title></g>`}});
 if(G.dynH)h+=`<text class="tl-dynlab" x="4" y="${G.dynTop+G.dynH/2+4}">Vol</text><line class="tl-dynbase" x1="${HZT.L-6}" y1="${G.dynTop+G.dynH}" x2="${Wd-HZT.R}" y2="${G.dynTop+G.dynH}"/>`;
 if(G.bkH)h+=hzBkLane(G,x,Wd,ppb);
 if(!tm.length)h+=`<text class="tl-empty" x="${HZT.L+12}" y="${y(3)-4}">Tap a fret on the neck below (or drag one up here) to start your melody.</text>`;
 h+=`<line id="hzPH" class="tl-ph" x1="0" y1="0" x2="0" y2="${G.bkH?G.H-4:G.bot+10}" style="display:none"/><g id="hzGhost" style="display:none"><rect class="tl-ghost" x="0" y="0" width="24" height="20" rx="6"/><text class="tl-fret" x="12" y="14.5"></text></g>`;
 svg.innerHTML=h}
function hzNoteTip(n,i){const {K}=hzKey(),t=window.hzTechNames?hzTechNames(n):[];return `Note ${i+1}: ${n.ph?'pitch to fill in':n.x&&(n.x.dead||n.x.perc)?'muted':`${DN(n.m-K)} (${C.noteName(n.m)})`}, ${hzStrName(n.s)} string, fret ${n.f} · ${hzLenLabel(n.len)} beat${n.len===1?'':'s'}${n.ring>n.len?`, rings ${hzLenLabel(n.ring)}`:''}${n.vel!=null?` · volume ${Math.round(n.vel*100)}%`:''}${t.length?' · '+t.join(', '):''}. Drag to move, drag the ends to change the length, double-click to type a fret.`}
/* ---------- pointer on the tab ---------- */
function hzTLPoint(e){const svg=$('hzTLSvg'),r=svg.getBoundingClientRect();return {px:e.clientX-r.left,py:e.clientY-r.top}}
function hzTLAt(px,py){const G=hzGeo(),t=hzQ((px-HZT.L)/(hz.ppbNow||40)),s=clamp(5-Math.round((py-G.top)/HZT.SG),0,5);return {t,s}}
function hzWin(mv,up,cancel){const off=()=>{window.removeEventListener('pointermove',mv);window.removeEventListener('pointerup',u);window.removeEventListener('pointercancel',c)};const u=e=>{off();up(e)},c=e=>{off();if(cancel)cancel(e)};window.addEventListener('pointermove',mv);window.addEventListener('pointerup',u);window.addEventListener('pointercancel',c)}
function hzTLDown(e){if(e.button>0)return;hzCloseFretEdit(true);const {px,py}=hzTLPoint(e),G=hzGeo();$('hzTL').focus({preventScroll:true});
 const c=s=>e.target.closest&&e.target.closest(s),handle=c('.tl-handle'),note=c('.tl-note'),chord=c('.tl-chord'),dyn=c('.tl-dyn'),slab=c('.tl-slab'),pch=c('.tl-pch');
 if(pch&&!note){hzProgLaneClick(+pch.dataset.k);return}
 if(slab){hzCursor().s=+slab.dataset.s;hzRenderMel();return}if(c('.tl-bk')){hzBkDrag(e);return}
 if(dyn)return hzDynDrag(e,+dyn.dataset.i);
 if(chord)return hzChordDrag(e,+chord.dataset.seg);
 if(!note&&py<HZT.RUL+1)return hzRulerDrag(e,px);
 if(!note&&py<HZT.RUL+HZT.CHL+2){if(hz.prog)return;return hzChordLaneClick(px)}
 if(note){const i=+note.dataset.i;if(note.dataset.x!=null)return hzExtraDrag(e,i,+note.dataset.x,!!handle);return hzNoteDrag(e,i,handle?handle.dataset.side:null)}
 return hzBgDown(e,px,py)}
function hzNoteDrag(e,i,side){e.preventDefault();const n=hz.notes[i];if(!n)return;const S=hzSelObjs(),add=(e.shiftKey||e.ctrlKey||e.metaKey||hz.multi)&&!side;
 if(add){const was=S.has(n);hzSelectToggle(n);if(was){hzRenderMel();return}}else if(!S.has(n))hzSelectOnly(n);else{hz.sel=i;hz.selX=null}
 const svg=$('hzTLSvg'),ppb=hz.ppbNow||40,st=hzTLPoint(e),tm=hzTiming(),sel=hzSelNotes(),me=tm[i],dup=e.altKey&&!side,push=e.shiftKey;let moved=false,dt=0,ds=0,dl=0;const sound=x=>Math.max(x.len,x.ring||0);
 if(!side)svg.querySelectorAll('.tl-grp').forEach(g=>{if(S.has(hz.notes[+g.dataset.g]))g.classList.add('lift')});
 const grps=[...svg.querySelectorAll('.tl-grp')].filter(g=>S.has(hz.notes[+g.dataset.g]));
 const mv=ev=>{const p=hzTLPoint(ev);if(!moved&&Math.hypot(p.px-st.px,p.py-st.py)<4)return;if(!moved){moved=true;svg.classList.add('dragging')}const dB=(p.px-st.px)/ppb;
  if(side==='r'){const L0=sound(me.n),ne=hzQ(me.t+L0+dB);dl=Math.max(hzMinLen()-L0,ne-(me.t+L0));sel.forEach(x=>{const g=svg.querySelector(`.tl-note[data-i="${hz.notes.indexOf(x)}"]:not(.x)`);const tail=g&&g.querySelector('.tl-tail'),rt=g&&g.querySelector('.tl-ringtail');const nl=Math.max(hzMinLen(),sound(x)+dl);if(tail)tail.setAttribute('width',Math.max(6,Math.min(nl,x.len+(x.gap||0)+(push?99:0))*ppb-4));if(rt)rt.setAttribute('width',Math.max(0,nl*ppb-4));else if(g&&nl>x.len+(x.gap||0)+1e-6&&!push){const r=document.createElementNS('http://www.w3.org/2000/svg','rect');r.setAttribute('class','tl-ringtail');r.setAttribute('x',tail.getAttribute('x'));r.setAttribute('y',+tail.getAttribute('y')+1);r.setAttribute('height',4);r.setAttribute('rx',2);r.setAttribute('width',nl*ppb-4);g.insertBefore(r,tail)}});hzPosNote(`${hzLenLabel(+(L0+dl).toFixed(4))} beats${!push&&me.t+L0+dl>me.t+me.n.len+(me.n.gap||0)+1e-6?' · rings over the next notes':''}`)}
  else if(side==='l'){const ns=Math.min(me.t+me.n.len-hzMinLen(),hzQ(me.t+dB));dt=ns-me.t;grps.forEach(g=>g.setAttribute('transform',`translate(${dt*ppb} 0)`));hzPosNote(hzPosLabel(ns))}
  else{const minT=Math.min(...sel.map(x=>tm[hz.notes.indexOf(x)].t));dt=Math.max(-minT,hzQ(me.t+dB)-me.t);ds=-Math.round((p.py-st.py)/HZT.SG);grps.forEach(g=>g.setAttribute('transform',`translate(${dt*ppb} ${-ds*HZT.SG})`));hzPosNote(hzPosLabel(me.t+dt)+(dup?' · copy':''))}};
 hzWin(mv,()=>{svg.classList.remove('dragging');if(!moved){if(!add&&!side&&hzIsDbl('n'+i,st.px,st.py)){hzRenderMel();hzFretEdit(hz.notes.indexOf(n),null);return}hzHear(n);hzRenderMel();return}if(side==='r')return hzResizeSel(sel,dl,!push);if(side==='l')return hzTrimSel(sel,dt);hzMoveSel(sel,dt,ds,dup)},()=>{svg.classList.remove('dragging');hzRenderMel()})}
function hzPosNote(t){const p=$('hzEdPos');if(p)p.textContent=t}
function hzCloneNote(n){const c=JSON.parse(JSON.stringify(n));delete c._m;return c}
function hzMoveStr(n,ds){if(!ds)return true;const ns=n.s+ds;if(ns<0||ns>5)return false;const f=hzFretFor(n,ns);if(f==null)return false;const W=(n.with||[]).map(e=>({e,s:e.s+ds,f:e.s+ds>=0&&e.s+ds<=5?e.m-T[e.s+ds]:-1}));if(W.some(w=>w.s<0||w.s>5||w.f<0||w.f>22))return false;n.s=ns;n.f=f;W.forEach(w=>{w.e.s=w.s;w.e.f=w.f});return true}
function hzMoveSel(sel,dt,ds,dup){if(!dt&&!ds&&!dup){hzRenderMel();return}if(!dup&&hzLockBlock()){hzRenderMel();return}hzSnapshot();const list=hzTiming(),S=new Set(sel);let warn='';const moving=[];
 if(dup){sel.forEach((n,k)=>{const o=list.find(x=>x.n===n),c=hzCloneNote(n);if(k===sel.length-1)hzSetConn(c,'pick');if(!hzMoveStr(c,ds))warn='Some copies stayed on their string (the note doesn’t fit on the new one).';const e={n:c,t:+(o.t+dt).toFixed(4)};list.push(e);moving.push(e)})}
 else list.forEach(o=>{if(S.has(o.n)){o.t=+(o.t+dt).toFixed(4);if(!hzMoveStr(o.n,ds))warn='Some notes stayed on their string (they don’t fit on the new one).';moving.push(o)}});
 const mv=new Set(moving);let merged=null;
 for(const m of moving){const hit=list.find(o=>!mv.has(o)&&Math.abs(o.t-m.t)<1e-6);if(!hit)continue;
  if(moving.length===1&&!hzW(m.n)&&hit.n.s!==m.n.s&&!(hit.n.with||[]).some(e=>e.s===m.n.s)&&hzSoundOf(m.n.s,m.n.f,m.n)===m.n.m){hit.n.with=hit.n.with||[];hit.n.with.push({s:m.n.s,f:m.n.f,m:m.n.m,len:m.n.len});list.splice(list.indexOf(m),1);merged=hit.n;break}
  hz.hist.pop();hzSay('There’s already a note there. Drop it on a free spot (or on another string of a single note to play them together).');hzRenderMel();return}
 if(ds){list.forEach((o,k)=>{const nx=list.find(q=>q.t>o.t+1e-6&&!list.some(z=>z.t>o.t+1e-6&&z.t<q.t-1e-6));if(nx&&hzSameStr(hzConn(o.n))&&nx.n.s!==o.n.s){hzSetConn(o.n,'pick');warn='A hammer-on or slide was joined across strings, so that note is picked normally now.'}})}
 hzWriteTimeline(list);if(merged){hzSelectOnly(merged);hzChanged();hzSay('Dropped onto another note: they play together now (the bold box is the melody).');return}
 hzSelectSet(moving.map(o=>o.n));hzChanged();hzSay(warn||(dup?`Copied ${moving.length} note${moving.length>1?'s':''}.`:`Moved ${moving.length>1?moving.length+' notes':'the note'}${dt?` ${dt>0?'later':'earlier'} by ${hzLenLabel(Math.abs(+dt.toFixed(4)))} beat${Math.abs(dt)===1?'':'s'}`:''}${ds?`${dt?' and':''} ${Math.abs(ds)} string${Math.abs(ds)>1?'s':''} ${ds>0?'higher':'lower'}`:''}.`))}
function hzResizeSel(sel,dl,noPush){if(Math.abs(dl)<1e-9){hzRenderMel();return}if(hzLockBlock()){hzRenderMel();return}hzSnapshot();const list=hzTiming().sort((a,b)=>a.t-b.t),S=new Set(sel);let pushed=false,rang=0;
 list.forEach((o,k)=>{if(!S.has(o.n))return;const ol=Math.max(o.n.len,o.n.ring||0),nl=Math.max(hzMinLen(),+(ol+dl).toFixed(4)),nx=list[k+1],step=nx?+(nx.t-o.t).toFixed(4):Infinity;(o.n.with||[]).forEach(e=>{if(hzNear(e.len,ol))e.len=nl});
  if(noPush&&nl>step+1e-6){o.n.len=step;o.n.ring=nl;rang++}else{o.n.len=nl;delete o.n.ring}});
 if(!noPush)for(let k=0;k<list.length-1;k++){const a=list[k],b=list[k+1];if(S.has(a.n)&&a.t+a.n.len>b.t+1e-6){const push=+(a.t+a.n.len-b.t).toFixed(4);for(let j=k+1;j<list.length;j++)list[j].t=+(list[j].t+push).toFixed(4);pushed=true}}
 hzWriteTimeline(list);const L1=Math.max(sel[0].len,sel[0].ring||0);if(!rang)hz.lastLen=sel[0].len;hzSelectSet(sel);hzChanged();hzSay(rang?`Rings for ${hzLenLabel(L1)} beat${L1===1?'':'s'}, on over the next notes (it stops if that string is played again). Hold Shift while stretching to push the later notes back instead.`:`${sel.length>1?sel.length+' notes are':'Now'} ${hzLenLabel(L1)} beat${L1===1?'':'s'}${sel.length>1?' each':' long'}.${pushed?' Later notes moved back to make room.':''} New notes will be this long too.`)}
function hzTrimSel(sel,dt){if(Math.abs(dt)<1e-9){hzRenderMel();return}if(hzLockBlock()){hzRenderMel();return}hzSnapshot();const list=hzTiming(),S=new Set(sel);list.forEach(o=>{if(S.has(o.n)){const nl=Math.max(hzMinLen(),+(o.n.len-dt).toFixed(4)),d2=o.n.len-nl;o.t=Math.max(0,+(o.t+d2).toFixed(4));(o.n.with||[]).forEach(e=>{if(hzNear(e.len,o.n.len))e.len=nl});o.n.len=nl}});hzWriteTimeline(list);hzSelectSet(sel);hzChanged();hzSay(`Start moved ${dt>0?'later':'earlier'}; the note still ends in the same place.`)}
function hzExtraDrag(e,i,k,handle){e.preventDefault();const n=hz.notes[i],ex=n&&n.with&&n.with[k];if(!ex)return;hzSelectOnly(n);hz.selX=k;hz.selXOf=n;const t0=hzTiming()[i].t,st=hzTLPoint(e),svg=$('hzTLSvg'),g=svg.querySelector(`.tl-note.x[data-i="${i}"][data-x="${k}"]`);let moved=false,nl=ex.len,ds=0;
 const mv=ev=>{const p=hzTLPoint(ev);if(!moved&&Math.hypot(p.px-st.px,p.py-st.py)<4)return;moved=true;const ppb=hz.ppbNow||40;if(handle){nl=Math.max(hzMinLen(),hzQ((p.px-HZT.L)/ppb)-t0);g.querySelector('.tl-tail').setAttribute('width',Math.max(6,nl*ppb-4));hzPosNote(`rings ${hzLenLabel(+nl.toFixed(4))} beats`)}else{ds=-Math.round((p.py-st.py)/HZT.SG);g.setAttribute('transform',`translate(0 ${-ds*HZT.SG})`)}};
 hzWin(mv,()=>{if(!moved){if(hzIsDbl('x'+i+'.'+k,st.px,st.py)){hzRenderMel();hzFretEdit(i,k);return}hzHear({...ex,x:{}});hzRenderMel();return}if(handle){hzSnapshot();ex.len=+nl.toFixed(4);hzChanged();hzSay(`This note rings for ${hzLenLabel(ex.len)} beat${ex.len===1?'':'s'}${ex.len>n.len+(n.gap||0)+1e-6?', on under the next notes':''}.`);return}
  if(!ds){hzRenderMel();return}const ns=clamp(ex.s+ds,0,5),nf=ex.m-T[ns];if(ns===n.s||n.with.some((x,j)=>j!==k&&x.s===ns)||nf<0||nf>22){hzSay(nf<0||nf>22?'That note can’t be played on that string.':'That string is already used at this spot.');hzRenderMel();return}hzSnapshot();ex.s=ns;ex.f=nf;hzChanged()},()=>hzRenderMel())}
function hzIsDbl(key,px,py){const now=Date.now(),l=hz.lastTap,d=l&&l.key===key&&now-l.t<380&&Math.hypot(px-l.x,py-l.y)<10;hz.lastTap=d?null:{key,t:now,x:px,y:py};return d}
function hzBgDown(e,px,py){const add=e.shiftKey||e.ctrlKey||e.metaKey;if(!add&&hzIsDbl('bg',px,py)){e.preventDefault();hzTLDbl(e);return}
 if(e.pointerType==='touch'){const sx=e.clientX,sy=e.clientY;hzWin(()=>{},ev=>{if(Math.hypot(ev.clientX-sx,ev.clientY-sy)<10)hzBgClick(px,py,add)});return}
 e.preventDefault();const svg=$('hzTLSvg');let rect=null,b=null;
 const mv=ev=>{const p=hzTLPoint(ev);if(!rect&&Math.hypot(p.px-px,p.py-py)<5)return;if(!rect){rect=document.createElementNS('http://www.w3.org/2000/svg','rect');rect.setAttribute('class','tl-marq');svg.append(rect)}const x0=Math.min(px,p.px),y0=Math.min(py,p.py),x1=Math.max(px,p.px),y1=Math.max(py,p.py);b=[x0,y0,x1,y1];rect.setAttribute('x',x0);rect.setAttribute('y',y0);rect.setAttribute('width',x1-x0);rect.setAttribute('height',y1-y0)};
 hzWin(mv,()=>{if(!rect){hzBgClick(px,py,add);return}rect.remove();hzMarquee(b,add)},()=>{if(rect)rect.remove()})}
function hzBgClick(px,py,add){const at=hzTLAt(px-6,py),cur=hzCursor();cur.t=at.t;cur.s=at.s;if(!add)hzSelectOnly(null);hzRenderMel()}
function hzMarquee([x0,y0,x1,y1],add){const G=hzGeo(),ppb=hz.ppbNow||40,X=t=>HZT.L+t*ppb,Y=s=>G.top+(5-s)*HZT.SG;const hit=hzTiming().filter(o=>{const a=X(o.t)-1,b=Math.max(X(o.t)+20,X(o.t+o.n.len));if(b<x0||a>x1)return false;return [o.n.s,...(o.n.with||[]).map(e=>e.s)].some(s=>Y(s)+10>=y0&&Y(s)-10<=y1)}).map(o=>o.n);
 if(add)hzSelectSet([...hzSelNotes(),...hit.filter(n=>!hzSelObjs().has(n))]);else hzSelectSet(hit);hzRenderMel();hzSay(hit.length?`${hzSelNotes().length} note${hzSelNotes().length>1?'s':''} selected: drag one to move them all, or pick a technique below.`:'No notes there.')}
function hzTLDbl(e){const {px,py}=hzTLPoint(e);
 const G=hzGeo();if(py<G.top-14||py>G.bot+14)return;const at=hzTLAt(px-6,py);const n=hzInsertAt(at.t,at.s,hzSmartFret(at.t,at.s));if(n)setTimeout(()=>hzFretEdit(hz.notes.indexOf(n),null,true),0)}
function hzSmartFret(t,s){const {K,mode}=hzKey(),scl=hzScale(mode),prev=hzTiming().filter(o=>o.t<t-1e-6).at(-1),ref=prev?prev.n.m:tonicBase(K);let best=null,bc=1e9;
 for(let f=0;f<=15;f++){const m=T[s]+f;if(!scl.includes(mod(m-K)))continue;const c=Math.abs(m-ref)+(m===ref?1.5:0)+(f>12?2:0);if(c<bc){bc=c;best=f}}return best??0}
/* double-click: type the fret right on the note */
function hzFretEdit(i,k,fresh){hzCloseFretEdit(true);const n=hz.notes[i];if(!n)return;const e=k!=null&&n.with?n.with[k]:null,tgt=e||n,G=hzGeo(),ppb=hz.ppbNow||40,o=hzTiming()[i],tl=$('hzTL');
 const inp=document.createElement('input');inp.type='text';inp.inputMode='numeric';inp.className='hzFretEdit';inp.id='hzFretEdit';inp.value=String(tgt.f);inp.setAttribute('aria-label','Fret number, then Enter');inp.style.left=(HZT.L+o.t*ppb-4)+'px';inp.style.top=(G.top+(5-tgt.s)*HZT.SG-12)+'px';tl.append(inp);inp.focus();inp.select();
 hz.fretEdit={inp,i,k,s:tgt.s,fresh};inp.addEventListener('keydown',ev=>{ev.stopPropagation();if(ev.key==='Enter'){ev.preventDefault();hzCloseFretEdit(false)}else if(ev.key==='Escape'){ev.preventDefault();hzCloseFretEdit(true)}});inp.addEventListener('blur',()=>setTimeout(()=>hzCloseFretEdit(false),0));
 hzSay('Type a fret number and press Enter (Esc to cancel).')}
function hzCloseFretEdit(cancel){const fe=hz.fretEdit;if(!fe)return;hz.fretEdit=null;const v=fe.inp.value.trim();fe.inp.remove();$('hzTL').focus({preventScroll:true});if(cancel||!/^\d{1,2}$/.test(v)){hzRenderMel();return}
 const f=+v;if(f>22){hzSay('Frets go up to 22.');hzRenderMel();return}if(fe.k!=null)hzSetExtra(fe.i,fe.k,fe.s,f);else{const n=hz.notes[fe.i];if(!n)return;if(n.x&&n.x.harm){hzSnapshot();n.f=f;n.m=hzSoundOf(n.s,f,n);n._m=n.m;hzChanged()}else hzSetPitch(fe.i,T[fe.s]+f,fe.s,f)}}
/* ruler: click = cursor, drag = loop section */
function hzRulerDrag(e,px){e.preventDefault();const ppb=hz.ppbNow||40,b0=(px-HZT.L)/ppb,svg=$('hzTLSvg');let band=null,b1=b0;const now=Date.now();if(hz.lastRul&&now-hz.lastRul<330){hz.loopR=null;hz.lastRul=0;hzRenderTL();hzSay('Loop section cleared.');return}hz.lastRul=now;
 hzWin(ev=>{const p=hzTLPoint(ev);b1=(p.px-HZT.L)/ppb;if(!band&&Math.abs(p.px-px)<5)return;if(!band){band=document.createElementNS('http://www.w3.org/2000/svg','rect');band.setAttribute('class','tl-loop on');band.setAttribute('y',1);band.setAttribute('height',HZT.RUL-2);svg.append(band)}const a=hzQ(Math.min(b0,b1)),b=hzQ(Math.max(b0,b1));band.setAttribute('x',HZT.L+a*ppb);band.setAttribute('width',Math.max(2,(b-a)*ppb));hzPosNote(`Loop ${hzPosLabel(a)} → ${hzPosLabel(b)}`)},
 ()=>{if(!band){const cur=hzCursor();cur.t=hzQ(b0);hzSelectOnly(null);hzRenderMel();if(hz.playing)hzPlayFrom(hzView().mode,cur.t);return}const a=hzQ(Math.min(b0,b1)),b=hzQ(Math.max(b0,b1));if(b-a<hzMinLen()){hzRenderTL();return}hz.loopR=[a,b];hzView().loop=true;hzSaveView();hzRenderTL();hzEdSync();hzSay(`Loop: ${hzPosLabel(a)} to ${hzPosLabel(b)}. Press Play. Double-click the ruler to clear it.`);if(hz.playing)hzPlayFrom(hzView().mode)})}
/* chord lane: click a chord to hear it, drag it to move where it starts; click above a note to add or remove a chord change */
function hzManualStarts(starts){hz.notes.forEach((n,k)=>{n.chord=k>0&&starts.has(k)});if($('hzRhythm').value!=='manual')$('hzRhythm').value='manual'}
function hzChordDrag(e,si){e.preventDefault();const opt=curOpt();if(!opt||!opt.segs[si])return;const tm=hzTiming(),seg=opt.segs[si],svg=$('hzTLSvg'),g=svg.querySelector(`.tl-chord[data-seg="${si}"]`),st=hzTLPoint(e),ppb=hz.ppbNow||40;let moved=false,target=seg.start;
 const lo=si>0?opt.segs[si-1].start+1:0,hi=si<opt.segs.length-2?opt.segs[si+2].start-1:tm.length-1;
 hzWin(ev=>{const p=hzTLPoint(ev);if(!moved&&Math.abs(p.px-st.px)<5)return;moved=true;const t=(p.px-HZT.L)/ppb;let best=seg.start,bd=1e9;for(let j=Math.max(1,lo);j<=hi;j++){const d=Math.abs(tm[j].t-t);if(d<bd){bd=d;best=j}}if(si===0)best=0;target=best;g.setAttribute('transform',`translate(${(tm[best].t-tm[seg.start].t)*ppb} 0)`)},
 ()=>{if(!moved){hz.selSlot=si;hzRender();if(typeof hzPlayOne==='function')hzPlayOne(opt,si);return}if(si===0){hzSay('The first chord always starts on the first note.');hzRenderTL();return}if(target===seg.start){hzRenderTL();return}
  hzSnapshot();const starts=new Set(opt.segs.map(s=>s.start));starts.delete(seg.start);const nx=opt.segs[si+1];if(nx&&target>=nx.start)starts.delete(nx.start);starts.add(target);hzManualStarts(starts);hzChanged();hzSay(`The chord change moved to note ${target+1}, and the harmony was re-fitted around it. Chords change where you put them now (“Where chords fall”: Manual).`)})}
function hzChordLaneClick(px){const tm=hzTiming(),ppb=hz.ppbNow||40;let best=-1,bd=14;tm.forEach((o,k)=>{const d=Math.abs(HZT.L+o.t*ppb+8-px);if(d<bd){bd=d;best=k}});if(best<=0){if(best===0)hzSay('The first note always starts a chord.');return}
 hzSnapshot();const starts=new Set(hzSegments().map(s=>s.start));const had=starts.has(best);if(had)starts.delete(best);else starts.add(best);hzManualStarts(starts);hzChanged();hzSay(`${had?'Removed the chord change at':'New chord change at'} note ${best+1}. Chords change where you choose now (“Where chords fall”: Manual).`)}
function hzDynDrag(e,i){e.preventDefault();const n=hz.notes[i];if(!n)return;const G=hzGeo(),S=hzSelObjs(),grp=S.has(n)?hzSelNotes():[n],base=grp.map(x=>x.vel??.8),st=hzTLPoint(e);let moved=false;hzSnapshot();
 const set=py=>{const v0=clamp((G.dynTop+G.dynH-py)/G.dynH,.05,1),d=v0-(n.vel??.8);grp.forEach((x,k)=>{x.vel=+clamp((x===n?v0:base[k]+d),.05,1).toFixed(2)});hzRenderTL();hzPosNote(`Volume ${Math.round(n.vel*100)}%${grp.length>1?` (${grp.length} notes)`:''}`)};
 hzWin(ev=>{const p=hzTLPoint(ev);moved=true;set(p.py)},()=>{if(!moved)set(st.py);hzHear(n);hzRenderMel();hzSay(`Volume ${Math.round(n.vel*100)}%.`)})}
/* ---------- keys ---------- */
function hzTLKey(e){if(hz.fretEdit)return;const k=e.key,lk=k.toLowerCase(),cur=hzCursor(),snap=hzSnap()||.25,ctrl=e.ctrlKey||e.metaKey,sel=hzSelNotes();
 if(ctrl&&lk==='z'){e.preventDefault();if(e.shiftKey)hzRedoStep();else hzUndoStep();return}if(ctrl&&lk==='y'){e.preventDefault();hzRedoStep();return}
 if(ctrl&&lk==='a'){e.preventDefault();hzSelectSet(hz.notes.slice());hzRenderMel();return}if(ctrl&&lk==='c'){e.preventDefault();hzCopySel(false);return}if(ctrl&&lk==='x'){e.preventDefault();hzCopySel(true);return}if(ctrl&&lk==='v'){e.preventDefault();hzPaste();return}if(ctrl&&lk==='d'){e.preventDefault();hzDuplicate();return}
 if(k===' '){e.preventDefault();hzTogglePlay();return}
 if(!ctrl&&(k==='+'||k==='=')){e.preventDefault();hzZoom(1.4);return}if(!ctrl&&(k==='-'||k==='_')){e.preventDefault();hzZoom(1/1.4);return}if(!ctrl&&k==='0'&&!sel.length&&!hz.typeBuf){e.preventDefault();hzZoomFit();return}
 if(/^\d$/.test(k)&&!ctrl){e.preventDefault();const now=Date.now();let f=+k;if(hz.typeBuf&&now-hz.typeBuf.at<800&&hz.typeBuf.v*10+f<=22){f=hz.typeBuf.v*10+f;if(hz.typeBuf.undo)hzUndoStep();hz.typeBuf=null;cur.t=hz.typeBuf0}else{hz.typeBuf={v:f,at:now};hz.typeBuf0=cur.t}
  const m=T[cur.s]+f;if(hz.fill&&hzFillNext()){hzFillWith(cur.s,f);if(hz.typeBuf)hz.typeBuf.undo=true;return}if(hz.sel>=0&&hzSelX())hzSetExtra(hz.sel,hz.selX,cur.s,f);else if(hz.sel>=0&&hzArmed()){hzStackAdd(hz.sel,cur.s,f);if(hz.typeBuf)hz.typeBuf.undo=true}else if(hz.sel>=0)hzSetPitch(hz.sel,m,cur.s,f);else{hzPlaceAt(cur.s,f);if(hz.typeBuf)hz.typeBuf.undo=true}return}
 if(k==='Enter'&&hz.sel>=0){e.preventDefault();hzFretEdit(hz.sel,hzSelX()?hz.selX:null);return}
 if(k==='ArrowLeft'||k==='ArrowRight'){e.preventDefault();const d=k==='ArrowRight'?1:-1;
  if(sel.length&&e.altKey){hzSnapshot();const list=hzTiming(),S=new Set(sel);const minT=Math.min(...list.filter(o=>S.has(o.n)).map(o=>o.t));const dt=d>0?snap:-Math.min(snap,minT);list.forEach(o=>{if(S.has(o.n))o.t=+(o.t+dt).toFixed(4)});if(list.some((o,j)=>list.some((q,jj)=>jj!==j&&Math.abs(q.t-o.t)<1e-6))){hz.hist.pop();hzSay('There’s a note in the way.');return}hzWriteTimeline(list);hzSelectSet(sel);hzChanged();return}
  if(sel.length){const idx=hz.notes.indexOf(d>0?sel.at(-1):sel[0])+d;const nn=hz.notes[idx];if(nn){if(e.shiftKey)hzSelectSet([...sel,nn]);else hzSelectOnly(nn);const o=hzTiming()[idx];cur.t=o.t;cur.s=nn.s;hzHear(nn)}else if(!e.shiftKey){hzSelectOnly(null);if(d>0)cur.t=hzEndBeat()}hzRenderMel();hzScrollToCursor();return}
  cur.t=Math.max(0,+(cur.t+d*snap).toFixed(4));hzRenderMel();hzScrollToCursor();return}
 if(k==='ArrowUp'||k==='ArrowDown'){e.preventDefault();const d=k==='ArrowUp'?1:-1;if(sel.length&&!hzSelX()){if(e.altKey){hzSnapshot();let bad=0;sel.forEach(n=>{if(!hzMoveStr(n,d))bad++});hzChanged();if(bad)hzSay('Some notes can’t go on that string.');return}hzTranspose(sel,d,ctrl?'oct':e.shiftKey?'semi':'scale');return}cur.s=clamp(cur.s+d,0,5);hzRenderMel();return}
 if(k==='['||k===']'){e.preventDefault();if(sel.length)hzResizeSel(sel,(k===']'?1:-1)*snap,false);return}
 if(k==='Delete'||k==='Backspace'){e.preventDefault();if(hzSelX()||sel.length===1)hzDeleteSel();else if(sel.length)hzDeleteNotes(sel);return}
 if(k==='Escape'){if(hz.fill){hz.fill=false;hzSay('Stopped filling pitches.')}hzSelectOnly(null);hz.stackArm=null;hzRenderMel();return}
 if(!ctrl&&!e.altKey&&lk==='i'){e.preventDefault();hzInsertRest();return}
 if(!ctrl&&!e.altKey&&lk==='q'){e.preventDefault();hzQuantize();return}
 if(sel.length&&!hzSelX()&&!ctrl&&!e.altKey){const cm={h:'h',p:'p',s:'sl',t:'tie'};if(cm[lk]&&!e.shiftKey){e.preventDefault();const n=hz.notes[hz.sel],nx=hz.notes[hz.sel+1],c=hzConn(n),act=c==='h'?(nx&&nx.m<n.m?'p':'h'):c;hzSetConnSel(nx&&act===cm[lk]?'pick':cm[lk]);return}
  const tk={b:'bend',r:'br',v:e.shiftKey?'vib2':'vib',w:'vib2',m:'pm',x:'dead',g:'ghost',a:'acc',l:'lr',n:'hN','.':'st'}[lk];if(tk&&window.hzApplyTech){e.preventDefault();hzApplyTech(tk);return}}}
function hzScrollToCursor(){const sc=$('hzTLScroll');if(!sc)return;const x=HZT.L+hzCursor().t*(hz.ppbNow||40);if(x<sc.scrollLeft+40||x>sc.scrollLeft+sc.clientWidth-60)sc.scrollLeft=Math.max(0,x-sc.clientWidth/2)}
/* ---------- editing helpers ---------- */
function hzInsertAt(t,s,f,len){t=Math.max(0,+t.toFixed(4));const tm=hzTiming(),o=tm.find(x=>Math.abs(x.t-t)<1e-6),m=T[s]+f;if(!(o&&o.n.s!==s)&&hzLockBlock())return null;
 if(o){if(o.n.s!==s){hzStackAdd(o.i,s,f);return o.n}hzSetPitch(o.i,m,s,f);return o.n}
 if(hz.notes.length>=96){hzSay('96 notes is the most for one line.');return null}hzSnapshot();const L=len||hzAutoLen(t),n={m,len:L,chord:false,s,f};const list=tm.slice();list.push({n,t});hzWriteTimeline(list);
 hz.just=n;const cur=hzCursor();cur.t=+(t+L).toFixed(4);cur.s=s;hzSelectOnly(null);hzHear(n);hzChanged();return n}
function hzCopySel(cut){const sel=hzSelNotes();if(!sel.length){hzSay('Select some notes first (drag a box around them, or Shift-click).');return}const tm=hzTiming(),t0=Math.min(...sel.map(n=>tm[hz.notes.indexOf(n)].t));
 hz.clip=sel.map(n=>({n:hzCloneNote(n),dt:+(tm[hz.notes.indexOf(n)].t-t0).toFixed(4)}));hz.clipLen=Math.max(...sel.map(n=>{const o=tm[hz.notes.indexOf(n)];return o.t+o.n.len}))-t0;if(cut){hzDeleteNotes(sel);hzSay(`Cut ${sel.length} note${sel.length>1?'s':''}. Put the cursor somewhere and press Ctrl+V.`)}else hzSay(`Copied ${sel.length} note${sel.length>1?'s':''}. Put the cursor somewhere and press Ctrl+V.`)}
function hzPaste(at){if(!hz.clip||!hz.clip.length){hzSay('Nothing copied yet.');return}if(hzLockBlock())return;if(hz.notes.length+hz.clip.length>96){hzSay('That would go past 96 notes.');return}hzSnapshot();const t0=at??hzCursor().t,list=hzTiming(),added=[],L=+(hz.clipLen||0).toFixed(4);let pushed=false;if(list.some(o=>o.t>=t0-1e-6&&o.t<t0+L-1e-6)){list.forEach(o=>{if(o.t>=t0-1e-6){o.t=+(o.t+L).toFixed(4)}});pushed=true}
 hz.clip.forEach(c=>{const n=hzCloneNote(c.n),t=+(t0+c.dt).toFixed(4);const j=list.findIndex(o=>Math.abs(o.t-t)<1e-6);if(j>=0)list.splice(j,1);list.push({n,t});added.push(n)});if(added.length)hzSetConn(added.at(-1),'pick');
 hzWriteTimeline(list);hzSelectSet(added);hzCursor().t=+(t0+hz.clipLen).toFixed(4);hzChanged();hzSay(`Pasted ${added.length} note${added.length>1?'s':''}.${pushed?' Later notes moved back to make room.':''}`)}
function hzDuplicate(){const sel=hzSelNotes();if(!sel.length){hzSay('Select some notes first.');return}const tm=hzTiming(),end=Math.max(...sel.map(n=>{const o=tm[hz.notes.indexOf(n)];return o.t+o.n.len}));hzCopySel(false);hzPaste(end)}
function hzDeleteNotes(sel){if(!sel.length)return;if(hzLockBlock())return;hzSnapshot();const S=new Set(sel),list=hzTiming().filter(o=>!S.has(o.n));hzWriteTimeline(list);hzSelectOnly(null);hzChanged();hzSay(`Deleted ${sel.length} note${sel.length>1?'s':''}.`)}
function hzTranspose(sel,step,how){if(hzLockBlock())return;hzSnapshot();const {K,mode}=hzKey(),scl=hzScale(mode);
 const mv=m=>{if(how==='oct')return m+12*step;if(how==='semi')return m+step;let x=m;do{x+=step}while(!scl.includes(mod(x-K)));return x};let bad=0;
 sel.forEach(n=>{const nm=mv(n.m);if(nm<36||nm>96){bad++;return}n.m=nm;n._m=nm;let f=hzFretFor(n,n.s);if(f==null&&n.x&&n.x.harm){delete n.x.harm;f=hzFretFor(n,n.s)}n.f=f;(n.with||[]).forEach(e=>{e.m=mv(e.m);const g=e.m-T[e.s];e.f=g>=0&&g<=22?g:null})});
 hzChanged();const p=hz.notes[hz.sel];if(p)hzHear(p);hzSay(bad?'Some notes would go off the guitar, so they stayed.':`Moved ${sel.length>1?sel.length+' notes':'the note'} ${step>0?'up':'down'} ${how==='oct'?'an octave':how==='semi'?'a semitone':'a scale step'}.`)}
function hzQuantize(){if(hzLockBlock())return;const sel=hzSelNotes(),S=new Set(sel.length?sel:hz.notes),k=hzView().qs||1,g=hzSnap()||.25;hzSnapshot();const list=hzTiming();list.forEach(o=>{if(!S.has(o.n))return;const t0=o.t,e0=o.t+o.n.len,q=hzQ(t0);o.t=+(t0+(q-t0)*k).toFixed(4);const qe=Math.max(q+g,Math.round(e0/g)*g),ne=e0+(qe-e0)*k;o.n.len=Math.max(1/16,+(ne-o.t).toFixed(4))});
 const seen=new Set();const out=list.filter(o=>{const k=Math.round(o.t*1e4);if(seen.has(k))return false;seen.add(k);return true});hzWriteTimeline(out);hzChanged();hzSay(`${k<1?`Pulled ${Math.round(k*100)}% of the way`:'Snapped'} ${sel.length?'the selected notes':'every note'} ${k<1?'toward':'to'} the ${hzLenLabel(g)}-beat grid. Rests stay rests and grace notes stay attached.`)}
/* ---------- the neck ---------- */
function hzChordAt(){if(hz.prog){const tm=hzTiming(),sel=hz.notes[hz.sel],t=sel&&tm[hz.sel]?tm[hz.sel].t:hzCursor().t,o=hzProgAt(t);return o?{ch:{r:o.c.r,q:o.c.q},pcs:o.c.pcs,c:o.c,name:o.c.label,i:o.i,prog:true}:null}const opt=curOpt();if(!opt||!opt.segs)return null;let i=hz.sel;if(i<0){const t=hzCursor().t,tm=hzTiming();i=tm.filter(o=>o.t<=t+1e-6).length-1;if(i<0)i=0}let si=-1;opt.segs.forEach((s,k)=>{if(s.start<=i)si=k});const sl=opt.slots[si];return sl?{ch:sl.ch,name:slotName(sl,opt),i}:null}
function hzRenderNeck(){const svg=$('hzNeck');if(!svg)return;const v=hzView(),{K,mode}=hzKey(),scl=hzScale(mode),hi=22,L=56,wrap=svg.parentElement,avail=Math.max(320,(wrap&&wrap.clientWidth)||700),FW=Math.max(30,Math.min(46,(avail-L-16)/hi)),TP=18,SG=20,Wd=Math.round(L+hi*FW+16),H=TP+5*SG+28,y=s=>TP+(5-s)*SG,xf=f=>f===0?L-18:L+(f-.5)*FW;
 svg.setAttribute('viewBox',`0 0 ${Wd} ${H}`);svg.setAttribute('width',Wd);svg.setAttribute('height',H);svg.style.setProperty('width',Wd+'px','important');svg.style.setProperty('min-width','0','important');svg.style.setProperty('height',H+'px','important');const cur=hzCursor(),sel=hz.notes[hz.sel],xs=hzSelX(),sp=xs||sel,stk=sel&&hzW(sel)?hzStackNotes(sel).filter(p=>!(p.s===sp.s&&p.f===sp.f)):[];
 const ca=v.labels==='chord'||hz.prog?hzChordAt():null,A=window.GuitarLabArrange,cp=ca?(ca.pcs||(A?A.chordPcs(ca.ch):null)):null,gt=ca&&ca.c?[...hzRoles(ca.c).values()].filter(x=>x.ct&&x.kind==='guide').map(x=>x.pc):[];let h='';
 [3,5,7,9,15,17,19,21].forEach(f=>{h+=`<circle class="nk-inlay" cx="${xf(f)}" cy="${TP+2.5*SG}" r="4"/>`});h+=`<circle class="nk-inlay" cx="${xf(12)}" cy="${TP+1.5*SG}" r="4"/><circle class="nk-inlay" cx="${xf(12)}" cy="${TP+3.5*SG}" r="4"/>`;
 for(let f=1;f<=hi;f++)h+=`<line class="nk-fret" x1="${L+f*FW}" y1="${TP-5}" x2="${L+f*FW}" y2="${y(0)+5}"/>`;h+=`<line class="nk-nut" x1="${L}" y1="${TP-6}" x2="${L}" y2="${y(0)+6}"/>`;if(hzTuning().capo)h+=`<text class="nk-capo" x="${L+3}" y="${TP-8}">capo ${hzTuning().capo}</text>`;
 for(let s=0;s<6;s++)h+=`<line class="nk-str${s===cur.s?' cur':''}" x1="${L-30}" y1="${y(s)}" x2="${Wd-8}" y2="${y(s)}" style="stroke-width:${(.8+(5-s)*.25).toFixed(2)}"/><text class="nk-lab${s===cur.s?' cur':''}" x="12" y="${y(s)+4}">${hzStrLab(s)}</text>`;
 [3,5,7,9,12,15,17,19,21].forEach(f=>{h+=`<text class="nk-num" x="${xf(f)}" y="${H-6}">${f}</text>`});
 if(v.line&&hz.notes.length){const pts=hz.notes.map(n=>[xf(Math.min(n.f,hi)),y(n.s)]);h+=`<polyline class="nk-path" points="${pts.map(p=>p.join(',')).join(' ')}"/>`}
 for(let s=0;s<6;s++)for(let f=0;f<=hi;f++){const p=T[s]+f,semi=mod(p-K),inKey=scl.includes(semi),ct=cp&&cp.includes(mod(p));if(!(inKey||ct))continue;
  const isSel=sp&&sp.s===s&&sp.f===f,isStk=stk.some(q=>q.s===s&&q.f===f);let lab,cl='nk-dot';
  if(ca&&v.labels==='chord'){if(ct){lab=DN(mod(p-ca.ch.r));cl+=' ct'+(mod(p)===ca.ch.r?' root':'')+(gt.includes(mod(p))?' gt':'')}else{lab='';cl+=' faint'}}else if(v.labels==='note'){lab=C.noteName(p).replace(/\d/g,'');if(semi===0)cl+=' root'}else{lab=DN(semi);if(semi===0)cl+=' root'}
  if(ca&&v.labels!=='chord'){cl+=ct?' ct2'+(gt.includes(mod(p))?' gt':''):' off'}
  if(isSel)cl+=' sel';if(isStk)cl+=' stk';h+=`<g class="${cl}"><circle cx="${xf(f)}" cy="${y(s)}" r="${lab?8:3.2}"/>${lab?`<text x="${xf(f)}" y="${y(s)+3.4}">${lab}</text>`:''}</g>`}
 if(sp&&sp.f<=hi&&!scl.includes(mod(sp.m-K))&&!(cp&&cp.includes(mod(sp.m))))h+=`<g class="nk-dot sel"><circle cx="${xf(sp.f)}" cy="${y(sp.s)}" r="8"/><text x="${xf(sp.f)}" y="${y(sp.s)+3.4}">${DN(mod(sp.m-K))}</text></g>`;
 stk.forEach(q=>{if(q.f<=hi&&!scl.includes(mod(q.m-K)))h+=`<g class="nk-dot stk"><circle cx="${xf(q.f)}" cy="${y(q.s)}" r="8"/><text x="${xf(q.f)}" y="${y(q.s)+3.4}">${DN(mod(q.m-K))}</text></g>`});
 if(v.line&&hz.notes.length){const at={};hz.notes.forEach((n,i)=>{const k=n.s+':'+Math.min(n.f,hi);(at[k]=at[k]||[]).push(i)});Object.entries(at).forEach(([k,ids])=>{const [s,f]=k.split(':').map(Number),sl=ids.some(i=>hzSelObjs().has(hz.notes[i]));h+=`<circle class="nk-ring${sl?' sel':''}" cx="${xf(f)}" cy="${y(s)}" r="10.5"/><g class="nk-badge${sl?' sel':''}" data-i="${ids[0]}"><rect x="${xf(f)+6}" y="${y(s)-15}" width="${Math.max(12,String(ids.slice(0,3).map(i=>i+1).join(',')).length*5.6+5)}" height="10" rx="5"/><text x="${xf(f)+8.5}" y="${y(s)-7.4}">${ids.slice(0,3).map(i=>i+1).join(',')}${ids.length>3?'…':''}</text><title>Note${ids.length>1?'s':''} ${ids.map(i=>i+1).join(', ')}: click to select</title></g>`})}
 if(v.sugg&&!xs&&!hzArmed()&&!sel){h+=hzSuggNeck(xf,y,hi);queueMicrotask(()=>{const e=$('hzNeckHint');if(e&&!/Ideas for the next note/.test(e.textContent))e.textContent+=hzSuggHint()})}
 h+=`<circle id="hzNeckPrev" class="nk-prev" cx="-50" cy="-50" r="11"/><circle id="hzNeckPlay" class="nk-play" cx="-50" cy="-50" r="11"/>`;
 svg.innerHTML=h;svg.dataset.geo=JSON.stringify({L,FW,TP,SG,hi,Wd,H});
 const hint=$('hzNeckHint');if(hint)hint.textContent=xs?'Tap a fret to move this note (it still plays with the melody note), or drag it along the neck.':hzArmed()?`Tap frets on other strings to add notes that play with note ${hz.sel+1}.`:sel?`Tap a fret to change note ${hz.sel+1}, or drag its ring along the neck. Drag any fret up onto the tab to add a note exactly there. To add a new note at the cursor, click an empty spot on the tab first.`:`Tap a fret to add a note at the cursor (it’s ${hzLenLabel(hz.lastLen||1)} beat${(hz.lastLen||1)===1?'':'s'} long; stretch any note to change that), or drag a fret up onto the tab to drop it exactly where you want.${ca&&ca.prog?` Lit: the notes of ${ca.name}, the chord under the cursor (ringed: its 3rd and 7th).`:ca?` Showing the notes of ${ca.name}.`:v.labels==='chord'?' Press Harmonize to see chord tones.':''}`}
function hzNeckPos(e){const svg=$('hzNeck'),g=JSON.parse(svg.dataset.geo||'{}'),r=svg.getBoundingClientRect(),k=g.Wd/r.width,px=(e.clientX-r.left)*k,py=(e.clientY-r.top)*k;return {s:clamp(5-Math.round((py-g.TP)/g.SG),0,5),f:px<g.L?0:clamp(Math.floor((px-g.L)/g.FW)+1,1,g.hi),px,py,g}}
function hzNeckXY(s,f){const svg=$('hzNeck'),g=JSON.parse(svg.dataset.geo||'{}');return {x:f===0?g.L-18:g.L+(f-.5)*g.FW,y:g.TP+(5-s)*g.SG}}
function hzNeckPreview(p){const c=$('hzNeckPrev');if(!c)return;if(!p){c.setAttribute('cx',-50);c.setAttribute('cy',-50);return}const q=hzNeckXY(p.s,p.f);c.setAttribute('cx',q.x);c.setAttribute('cy',q.y)}
function hzTabGhost(t,s,f){const g=$('hzGhost');if(!g)return;if(t==null){g.style.display='none';return}const G=hzGeo(),x=HZT.L+t*(hz.ppbNow||40),y=G.top+(5-s)*HZT.SG;g.style.display='';g.setAttribute('transform',`translate(${x-1} ${y-10})`);g.querySelector('text').textContent=f;hzPosNote(hzPosLabel(t))}
function hzNeckDown(e){if(e.button>0)return;const badge=e.target.closest&&e.target.closest('.nk-badge');if(badge){e.preventDefault();const n=hz.notes[+badge.dataset.i];if(n){if(e.shiftKey||e.ctrlKey||e.metaKey||hz.multi)hzSelectToggle(n);else hzSelectOnly(n);const o=hzTiming()[hz.notes.indexOf(n)];if(o){hzCursor().t=o.t;hzCursor().s=n.s}hzHear(n);hzRenderMel();hzScrollToCursor()}return}
 const p0=hzNeckPos(e);if(e.pointerType!=='touch')e.preventDefault();const st={x:e.clientX,y:e.clientY},sel=hz.notes[hz.sel],xs=hzSelX(),tgt=xs||sel,onTgt=!!tgt&&tgt.s===p0.s&&tgt.f===p0.f;let mode=null,hov=null;
 hzWin(ev=>{const dx=ev.clientX-st.x,dy=ev.clientY-st.y;if(!mode){if(Math.hypot(dx,dy)<7)return;mode=onTgt&&!(dy<0&&Math.abs(dy)>Math.abs(dx))?'move':'tab';$('hzNeck').classList.add('dragging')}
  if(mode==='move'){const h2=hzNeckPos(ev);if(!hov||h2.s!==hov.s||h2.f!==hov.f){const now=Date.now();if(!hz.hovAt||now-hz.hovAt>90){hz.hovAt=now;hzHear({s:h2.s,f:h2.f,m:T[h2.s]+h2.f,len:.5,x:{}})}}hov=h2;hzNeckPreview(hov);hzPosNote(`${hzStrName(hov.s)} string, fret ${hov.f}`);return}
  const r=$('hzTLSvg').getBoundingClientRect();if(ev.clientX>=r.left&&ev.clientX<=r.right&&ev.clientY>=r.top-20&&ev.clientY<=r.bottom+20){const t=hzQ((ev.clientX-r.left-HZT.L)/(hz.ppbNow||40));hov={t};hzTabGhost(t,p0.s,p0.f)}else{hov=null;hzTabGhost(null)}},
 ev=>{$('hzNeck').classList.remove('dragging');if(!mode){hzNeckTap(p0.s,p0.f,e);return}
  if(mode==='move'){hzNeckPreview(null);if(hov&&(hov.s!==tgt.s||hov.f!==tgt.f)){if(xs)hzSetExtra(hz.sel,hz.selX,hov.s,hov.f);else{hzSetPitch(hz.sel,T[hov.s]+hov.f,hov.s,hov.f);const {K}=hzKey(),nn=hz.notes[hz.sel];if(nn&&!/Kept on|picked normally|normal fretted/.test($('hzStatus').textContent))hzSay(`Note ${hz.sel+1} is now ${DN(mod(nn.m-K))} (${C.noteName(nn.m)}): ${hzStrName(nn.s)} string, fret ${nn.f}.`)}}else hzRenderMel();return}
  hzTabGhost(null);if(hov&&hov.t!=null){hzInsertAt(hov.t,p0.s,p0.f);hzSay(`Placed at ${hzPosLabel(hov.t)}. Drag its end on the tab to change how long it is.`)}else{hzRenderMel();hzSay('Drop it on the tab to place the note there.')}},
 ()=>{$('hzNeck').classList.remove('dragging');hzNeckPreview(null);hzTabGhost(null)})}
function hzNeckTap(s,f,e){const mm=T[s]+f;if(!(e&&e.altKey)&&hz.leadPick&&hzLeadPickWith(s,f))return;if(!(e&&e.altKey)&&hz.fill&&hzFillWith(s,f))return;if(e&&e.altKey){hzHear({s,f,m:mm,len:1,x:{}});hzSay(`${C.noteName(mm)}: just listening (Alt).`);return}
 if(hz.sel>=0&&hz.notes[hz.sel]){if(hzSelX())hzSetExtra(hz.sel,hz.selX,s,f);else if(hzArmed())hzStackAdd(hz.sel,s,f);else{hzCursor().s=s;hzSetPitch(hz.sel,mm,s,f)}}else{hzCursor().s=s;hzPlaceAt(s,f)}}

/* ===== Every technique on a note (the same set as the Riff Vault), grouped so it stays calm ===== */
const HZ_BAMTS=[1,2,3,4,.5];
function hzBendLab(b){return {.5:'¼',1:'½',2:'full',3:'1½',4:'2'}[b]||''}
function hzXOn(k,v){return n=>!!(n.x&&(v===undefined?n.x[k]:n.x[k]===v))}
function hzXTog(k,v){return (n,on)=>{n.x=n.x||{};if(on)n.x[k]=v===undefined?true:v;else delete n.x[k]}}
const HZ_TECHS={
 slin:{label:'Slide in',tip:'Slide into this note from a few frets below (tap again: from above, again: off)',on:n=>!!n.slin,lab:n=>n.slin==='a'?'Slide in ↘':n.slin==='b'?'Slide in ↗':'Slide in',cyc:n=>n.slin==='b'?'a':n.slin==='a'?null:'b',set:(n,v)=>{n.slin=v||undefined},minF:()=>1,how:v=>`Slide in: start a couple of frets ${v==='b'?'below':'above'} and slide into this note.`},
 slout:{label:'Slide out',tip:'Slide off the end of this note, down the neck (tap again: up, again: off)',on:n=>!!n.slout,lab:n=>n.slout==='u'?'Slide out ↗':n.slout==='d'?'Slide out ↘':'Slide out',cyc:n=>n.slout==='d'?'u':n.slout==='u'?null:'d',set:(n,v)=>{n.slout=v||undefined},minF:()=>1,how:v=>`Slide out: slide ${v==='d'?'down':'up'} the string as the note ends.`},
 bend:{label:'Bend',kbd:'B',tip:'Bend up into this note. Tap again for more: ½ → full → 1½ → 2 → ¼ → off',on:n=>!!n.bend&&(!n.bt||n.bt==='bend'),lab:n=>n.bend&&(!n.bt||n.bt==='bend')?`Bend ${hzBendLab(n.bend)}`:'Bend',cyc:n=>{if(!n.bend||n.bt&&n.bt!=='bend')return 1;const i=HZ_BAMTS.indexOf(n.bend);return i<0||i===HZ_BAMTS.length-1?null:HZ_BAMTS[i+1]},set:(n,v)=>hzSetBend(n,v?'bend':null,v),minF:v=>v>=1?Math.floor(v)+1:1,how:(v,n)=>v>=1?`Bend: fret ${n.f-Math.floor(v)} on the ${hzStrName(n.s)} string, bent up ${v===1?'a half step':v===2?'a whole step':v===3?'1½ steps':'2 steps'} to this note.`:'Quarter bend: nudge the string slightly sharp, a bluesy curl.'},
 br:{label:'Bend & release',kbd:'R',bend:'br',tip:'Bend up, then let it back down to the fretted note'},
 pb:{label:'Pre-bend',bend:'pb',tip:'Bend before you pick, so the note starts already bent'},
 pbr:{label:'Pre-bend & release',bend:'pbr',tip:'Start already bent, then release down to the fretted note'},
 brb:{label:'Bend, release, bend',bend:'brb',tip:'Up, back down, and up again in one pick'},
 uni:{label:'Unison bend',bend:'uni',tip:'Bend this note up to match the same note played on the string above'},
 vib:{label:'Vibrato',kbd:'V',tip:'Gentle, even vibrato',on:n=>!!n.vib&&n.vib!==2,set:(n,on)=>{n.vib=on?1:undefined},minF:()=>1,how:()=>'Vibrato: rock the string gently while it rings.'},
 vib2:{label:'Wide vibrato',kbd:'W',tip:'Big, wide vibrato',on:n=>n.vib===2,set:(n,on)=>{n.vib=on?2:undefined},minF:()=>1,how:()=>'Wide vibrato: big, slow bends back and forth.'},
 whdip:{label:'Whammy dip',tip:'Quick dip down and back up with the whammy bar',on:hzXOn('wh','dip'),set:hzXTog('wh','dip')},
 whdive:{label:'Whammy dive',tip:'Dive the pitch down with the whammy bar',on:hzXOn('wh','dive'),set:hzXTog('wh','dive')},
 whvib:{label:'Whammy vibrato',tip:'Vibrato from the whammy bar: wider and smoother',on:hzXOn('wh','vib'),set:hzXTog('wh','vib')},
 pm:{label:'Palm mute',kbd:'M',tip:'Rest the picking hand on the strings by the bridge: short and chunky',on:hzXOn('pm'),set:hzXTog('pm'),how:()=>'Palm mute: rest the side of your picking hand on the strings near the bridge.'},
 dead:{label:'Dead note',kbd:'X',tip:'Fretting hand muted: a percussive “chk” with no pitch (no harmony under it)',on:hzXOn('dead'),set:(n,on)=>{n.x=n.x||{};if(on){n.x.dead=true;delete n.x.harm;delete n.x.ghost;n.bend=undefined;n.bt=undefined}else delete n.x.dead},how:()=>'Dead note: lay your fretting fingers on the string without pressing, then pick it.'},
 ghost:{label:'Ghost note',kbd:'G',tip:'Played very softly, felt more than heard',on:hzXOn('ghost'),set:hzXTog('ghost')},
 acc:{label:'Accent',kbd:'A',tip:'Play it louder than the notes around it',on:n=>!!n.acc&&n.acc!==2,set:(n,on)=>{n.acc=on?true:undefined}},
 acc2:{label:'Heavy accent',tip:'Play it much harder',on:n=>n.acc===2,set:(n,on)=>{n.acc=on?2:undefined}},
 st:{label:'Short',kbd:'.',tip:'Cut it short (staccato)',on:n=>!!n.st,set:(n,on)=>{n.st=on||undefined}},
 lr:{label:'Let ring',kbd:'L',tip:'Let it sustain until that string is played again',on:hzXOn('lr'),set:hzXTog('lr')},
 swell:{label:'Volume swell',tip:'Fade the note in with the volume knob or a pedal',on:hzXOn('swell'),set:hzXTog('swell')},
 perc:{label:'Percussive hit',tip:'Slap the body or strings for a drum-like hit (no pitch)',on:hzXOn('perc'),set:(n,on)=>{n.x=n.x||{};if(on){n.x.perc=true;delete n.x.harm}else delete n.x.perc}},
 hN:{label:'Natural harmonic',kbd:'N',harm:'N',tip:'Touch the string over the fret wire (12, 7, 5, 4 or 3) without pressing'},
 hA:{label:'Artificial harmonic',harm:'A',tip:'Fret the note and touch 12 frets higher with the picking hand'},
 hP:{label:'Pinch harmonic',harm:'P',tip:'Pick with the edge of your thumb catching the string: a squeal'},
 hT:{label:'Tapped harmonic',harm:'T',tip:'Fret the note and tap 12 frets higher'},
 pd:{label:'Downstroke',sym:'⊓',tip:'Pick down toward the floor',on:hzXOn('pick','d'),set:hzXTog('pick','d')},
 pu:{label:'Upstroke',sym:'V',tip:'Pick up toward the ceiling',on:hzXOn('pick','u'),set:hzXTog('pick','u')},
 trem:{label:'Tremolo picking',tip:'Pick the note rapidly for its whole length (speed below)',on:hzXOn('trem'),set:(n,on)=>{n.x=n.x||{};if(on)n.x.trem=n.x.trem||16;else delete n.x.trem}},
 rake:{label:'Rake',tip:'Drag the pick across muted strings into the note',on:hzXOn('rake'),set:hzXTog('rake')},
 tap:{label:'Tap',tip:'Tap the note with your picking hand instead of picking it',on:hzXOn('tap'),set:hzXTog('tap')},
 hfn:{label:'Hammer from nowhere',tip:'Hammer the note on with the fretting hand without picking first',on:hzXOn('hfn'),set:hzXTog('hfn')},
 slap:{label:'Slap',tip:'Thumb slap: bright and punchy',on:hzXOn('slap'),set:hzXTog('slap')},
 pop:{label:'Pop',tip:'Pull the string so it snaps against the frets',on:hzXOn('pop'),set:hzXTog('pop')},
 grace:{label:'Grace note',tip:'A quick extra note just before the beat that leads into this one (fret and style below)',on:hzXOn('grace'),set:(n,on)=>{n.x=n.x||{};if(on){n.x.grace=true;if(n.x.gf==null)n.x.gf=Math.max(0,n.f-2);if(!n.x.gt)n.x.gt='h'}else{delete n.x.grace;delete n.x.gf;delete n.x.gt}}},
 tr:{label:'Trill',tip:'Rapid hammer-ons and pull-offs between this fret and a trill fret (set below)',on:hzXOn('tr'),set:(n,on)=>{n.x=n.x||{};if(on){n.x.tr=true;if(n.x.trf==null)n.x.trf=Math.min(22,n.f+2)}else{delete n.x.tr;delete n.x.trf}}}};
['br','pb','pbr','brb','uni'].forEach(k=>{const t=HZ_TECHS[k];t.on=n=>!!n.bend&&n.bt===t.bend;t.lab=n=>n.bend&&n.bt===t.bend?`${t.label} ${hzBendLab(n.bend)}`:t.label;t.set=(n,on)=>hzSetBend(n,on?t.bend:null,on?(n.bend&&n.bend>=1?n.bend:2):0);t.minF=v=>v?3:1});
['hN','hA','hP','hT'].forEach(k=>{const t=HZ_TECHS[k];t.on=n=>!!(n.x&&n.x.harm===t.harm)})
const HZ_TGROUPS=[{id:'common',name:'Common',items:['slin','slout','bend','vib','pm','lr','acc','st']},{id:'bend',name:'Bends & vibrato',items:['bend','br','pb','pbr','brb','uni','vib','vib2','whdip','whdive','whvib']},{id:'mute',name:'Mutes & feel',items:['pm','dead','ghost','acc','acc2','st','lr','swell','perc']},{id:'harm',name:'Harmonics',items:['hN','hA','hP','hT']},{id:'pick',name:'Picking',items:['pd','pu','trem','rake','tap','hfn','slap','pop']},{id:'orn',name:'Grace & trill',items:['grace','tr']},{id:'fing',name:'Fingers',items:[]}];
function hzTechOn(n,id){const t=HZ_TECHS[id];return !!(t&&t.on&&t.on(n))}
function hzTechNames(n){const out=[];const seen=new Set();for(const g of HZ_TGROUPS)for(const id of g.items){if(seen.has(id))continue;seen.add(id);if(hzTechOn(n,id))out.push(HZ_TECHS[id].lab?HZ_TECHS[id].lab(n):HZ_TECHS[id].label)}const c=hzConn(n);if(c!=='pick')out.push(c==='h'?'hammer/pull into the next note':c==='tie'?'tied into the next note':c==='ss'?'shift slide into the next note':'slide into the next note');if(n.x&&n.x.lh)out.push(`finger ${n.x.lh}`);if(n.x&&n.x.rh)out.push(`picking finger ${n.x.rh}`);return out}
window.hzTechNames=hzTechNames;
function hzSetBend(n,type,amt){if(!type||!amt){n.bend=undefined;n.bt=undefined;return}if(n.x){delete n.x.harm;delete n.x.dead;delete n.x.perc}n.bend=amt;n.bt=type==='bend'?undefined:type}
/* harmonics: keep the pitch you hear and find where to touch the string */
function hzSetHarm(n,i,type){n.x=n.x||{};if(!type){if(!n.x.harm)return '';delete n.x.harm;const f=n.m-T[n.s];if(f>=0&&f<=12&&!hzJoined(i))n.f=f;else{const p=hzJoined(i)&&f>=0&&f<=22?{s:n.s,f}:hzPos(n.m,null,n.s);if(p){n.s=p.s;n.f=p.f}}return `Harmonic off: fretted normally again (${hzStrName(n.s)} string, fret ${n.f}).`}
 const prev=n.x.harm;delete n.x.harm;n.x.harm=type;delete n.x.dead;delete n.x.perc;n.bend=undefined;n.bt=undefined;const pin=hzJoined(i);
 const tryS=(list,min)=>{for(const s of list){const f=hzFretFor(n,s);if(f!=null&&f>=(min||0))return {s,f}}return null};const near=[0,1,2,3,4,5].sort((a,b)=>Math.abs(a-n.s)-Math.abs(b-n.s)),mn=type==='N'?0:1;let spot=tryS([n.s],mn);if(!spot&&!pin)spot=tryS(near,mn);if(!spot)spot=tryS([n.s])||(!pin&&tryS(near));
 if(!spot&&type==='N'){n.x.harm='A';spot=tryS([n.s])||(!pin&&tryS([0,1,2,3,4,5].sort((a,b)=>Math.abs(a-n.s)-Math.abs(b-n.s))));if(spot){n.s=spot.s;n.f=spot.f;return `This note has no natural harmonic, so it’s an artificial harmonic: fret ${n.f} on the ${hzStrName(n.s)} string and touch fret ${n.f+12}.`}}
 if(!spot){if(prev)n.x.harm=prev;else delete n.x.harm;return 'That harmonic can’t reach this note here. Try moving the line down an octave.'}
 n.s=spot.s;n.f=spot.f;return type==='N'?`Natural harmonic: touch the ${hzStrName(n.s)} string right over fret ${n.f} without pressing.`:type==='A'?`Artificial harmonic: fret ${n.f} and touch fret ${n.f+12} with your picking hand.`:type==='T'?`Tapped harmonic: fret ${n.f} and tap fret ${n.f+12}.`:`Pinch harmonic: pick fret ${n.f} with your thumb edge catching the string.`}
function hzApplyTech(id){const t=HZ_TECHS[id];if(!t)return;const sel=hzSelNotes();if(!sel.length){hzSay('Click a note on the tab first.');return}const prim=hz.notes[hz.sel]&&sel.includes(hz.notes[hz.sel])?hz.notes[hz.sel]:sel[0];
 const cyc=t.cyc?t.cyc(prim):undefined,on=t.cyc?cyc!=null:!hzTechOn(prim,id);hzSnapshot();let msg='',moved=0,stuck=0;
 sel.forEach(n=>{const i=hz.notes.indexOf(n);if(t.harm){const m=hzSetHarm(n,i,on?t.harm:null);if(sel.length===1)msg=m;return}
  const val=t.cyc?cyc:on,need=on&&t.minF?t.minF(val):0;if(need&&n.f<need&&!(n.x&&n.x.harm)){const sp=hzFretSpot(i,need);if(!sp){stuck++;return}if(sp.s!==n.s||sp.f!==n.f){n.s=sp.s;n.f=sp.f;moved++}}
  if(t.bend&&on&&n.x&&n.x.harm)delete n.x.harm;t.set(n,val)});
 sel.forEach(n=>{if(n.x&&!Object.keys(n.x).length)delete n.x});if(stuck===sel.length){hz.hist.pop();hzSay(prim.f===0?`You can’t do a ${t.label.toLowerCase()} on an open string, and ${sel.length>1?'these notes are':'this note is'} joined to a neighbour so ${sel.length>1?'they':'it'} can’t move. Set that join to “Pick it” first.`:`There’s no room for that here. Try a smaller bend, or move the line up an octave.`);return}
 hzChanged();hzHear(prim);const how=t.how&&on?t.how(t.cyc?cyc:on,prim):'';
 hzSay(msg||((moved?`Moved ${moved>1?moved+' notes':'to the '+hzStrName(prim.s)+' string, fret '+prim.f} so you can play it. `:'')+(on?(how||`${t.lab?t.lab(prim):t.label}${sel.length>1?` on ${sel.length} notes`:''}.`):`${t.label} off.`)+(stuck?` ${stuck} note${stuck>1?'s':''} couldn’t take it.`:'')))}
function hzToggleTech(k){const map={slin:'slin',slout:'slout',bend:'bend',vib:'vib',st:'st',acc:'acc'};hzApplyTech(map[k]||k)}
function hzSetX(key,val,label){const sel=hzSelNotes();if(!sel.length)return;hzSnapshot();sel.forEach(n=>{n.x=n.x||{};if(val==null)delete n.x[key];else n.x[key]=val;if(!Object.keys(n.x).length)delete n.x});hzChanged();if(label)hzSay(label)}
function hzSetBendAmt(a){const sel=hzSelNotes().filter(n=>n.bend);if(!sel.length)return;hzSnapshot();let bad=0;sel.forEach(n=>{const i=hz.notes.indexOf(n),need=a>=1?Math.floor(a)+1:1;if(n.f<need){const sp=hzFretSpot(i,need);if(!sp){bad++;return}n.s=sp.s;n.f=sp.f}n.bend=a});hzChanged();hzHear(hz.notes[hz.sel]);hzSay(bad?'Some notes are too low on the neck for that bend.':`Bend amount: ${hzBendLab(a)}${a>=1?' step':''}.`)}
function hzSetVel(v){const sel=hzSelNotes();if(!sel.length)return;sel.forEach(n=>{n.vel=v});hzRenderMel()}
/* ---------- the panel ---------- */
function hzArtRow(){let r=$('hzArtRow');if(r)return r;r=el('div','hzTech');r.id='hzArtRow';
 const g1=el('div','hzTechGrp');g1.append(el('span','hzTechLab','Into the next note'));const seg=el('div','hzSeg hzConnSeg');seg.setAttribute('role','radiogroup');seg.setAttribute('aria-label','How you get to the next note');
 HZ_CONNS.forEach(([k,t,kb,tip])=>{const b=btn('','hzSegBtn',()=>hzSetConnSel(k),tip);b.dataset.conn=k;b.innerHTML=`<span>${t}</span>${kb?`<kbd>${kb}</kbd>`:''}`;b.setAttribute('role','radio');seg.append(b)});g1.append(seg);
 const g2=el('div','hzTechGrp');const head=el('div','hzTechHead');head.append(el('span','hzTechLab','On this note'),el('span','hzTechSum',''));g2.append(head);
 const tabs=el('div','hzTechTabs');tabs.setAttribute('role','tablist');HZ_TGROUPS.forEach(g=>{const b=btn('','hzTechTab',()=>{hzView().tg=g.id;hzSaveView();hzSyncTools(new Set(hzSegments().map(s=>s.start)))},`${g.name} techniques`);b.dataset.tg=g.id;b.setAttribute('role','tab');b.innerHTML=`<span>${g.name}</span><i></i>`;tabs.append(b)});g2.append(tabs);
 const row=el('div','hzTechRow');row.id='hzTechRow';g2.append(row);const extra=el('div','hzTechExtra');extra.id='hzTechExtra';g2.append(extra);
 const vr=el('div','hzVelRow');const vl=el('label','hzVel');vl.append(el('span','','Volume'));const vin=document.createElement('input');vin.type='range';vin.min='5';vin.max='100';vin.id='hzVel';vin.setAttribute('aria-label','Volume of the selected notes');const vv=el('b','','80%');vv.id='hzVelVal';
 vin.addEventListener('pointerdown',()=>hzSnapshot());vin.addEventListener('keydown',()=>hzSnapshot());vin.addEventListener('input',()=>{vv.textContent=vin.value+'%';const sel=hzSelNotes();sel.forEach(n=>{n.vel=+vin.value/100})});vin.addEventListener('change',()=>{hzRenderMel();const p=hz.notes[hz.sel];if(p)hzHear(p)});vl.append(vin,vv);vr.append(vl);g2.append(vr);
 const g3=el('div','hzTechGrp hzStackGrp');g3.append(el('span','hzTechLab','Notes at the same time'));const row3=el('div','hzTechRow');const sb=btn('','btn small hzTechBtn',hzToggleArm,'Add notes on other strings that play together with this one (a double-stop or chord)');sb.id='hzStackBtn';sb.innerHTML='<span>+ Add notes at the same time</span>';const op=btn('⇄ Other position','btn small hzTechBtn',hzOtherPosition,'Same notes, another place on the neck');op.id='hzOtherPos';row3.append(sb,op,el('small','hzStackInfo',''));g3.append(row3);
 r.append(g1,g2,g3);const tools=$('hzNoteTools');tools.querySelector('.hzToolsHead').after(r);return r}
function hzTechButtons(n){const v=hzView(),g=HZ_TGROUPS.find(x=>x.id===v.tg)||HZ_TGROUPS[0],row=$('hzTechRow'),ex=$('hzTechExtra');row.replaceChildren();ex.replaceChildren();
 document.querySelectorAll('#hzArtRow .hzTechTab').forEach(b=>{const gg=HZ_TGROUPS.find(x=>x.id===b.dataset.tg),cnt=gg.id==='fing'?(n.x&&n.x.lh?1:0)+(n.x&&n.x.rh?1:0):gg.items.filter(id=>hzTechOn(n,id)).length,on=gg.id===g.id;b.classList.toggle('on',on);b.setAttribute('aria-selected',String(on));b.querySelector('i').textContent=cnt||''});
 if(g.id==='fing'){const mk=(lab,key,vals)=>{const w=el('div','hzFingRow');w.append(el('span','',lab));vals.forEach(([v,t,tip])=>{const cur=n.x&&n.x[key];const b=btn(t,'btn small hzTechBtn'+((v==null?!cur:cur===v)?' primary':''),()=>hzSetX(key,v,v==null?`${lab}: not set.`:`${lab}: ${tip}.`),tip);w.append(b)});row.append(w)};
  mk('Fretting hand','lh',[[null,'—','no finger set'],['1','1','index'],['2','2','middle'],['3','3','ring'],['4','4','little finger'],['T','T','thumb over the neck']]);mk('Picking hand','rh',[[null,'—','not set'],['p','p','thumb (p)'],['i','i','index (i)'],['m','m','middle (m)'],['a','a','ring (a)'],['c','c','little finger (c)']]);return}
 g.items.forEach(id=>{const t=HZ_TECHS[id],on=hzTechOn(n,id),b=btn('','btn small hzTechBtn'+(on?' primary':''),()=>hzApplyTech(id),t.tip+(t.kbd?` (${t.kbd})`:''));b.dataset.art=id;b.setAttribute('aria-pressed',String(on));b.innerHTML=`<span>${hzEsc(t.lab?t.lab(n):t.label)}</span>${t.kbd?`<kbd>${t.kbd}</kbd>`:''}`;row.append(b)});
 const x=n.x||{};
 if(n.bend){const w=el('div','hzExRow');w.append(el('span','','Bend amount'));[.5,1,2,3,4].forEach(a=>w.append(btn(hzBendLab(a),'btn small'+(n.bend===a?' primary':''),()=>hzSetBendAmt(a),a>=1?`${hzBendLab(a)} step`:'Quarter-tone curl')));ex.append(w)}
 if(x.trem){const w=el('div','hzExRow');w.append(el('span','','Tremolo speed'));[[8,'8ths'],[16,'16ths'],[32,'32nds']].forEach(([v,t])=>w.append(btn(t,'btn small'+(x.trem===v?' primary':''),()=>hzSetX('trem',v,`Tremolo picking in ${t}.`))));ex.append(w)}
 if(x.grace){const w=el('div','hzExRow');w.append(el('span','','Grace note fret'));const gf=x.gf??Math.max(0,n.f-2);w.append(btn('−','btn small hzIco',()=>hzSetX('gf',Math.max(0,gf-1)),'Lower'),el('b','hzExVal',String(gf)),btn('+','btn small hzIco',()=>hzSetX('gf',Math.min(22,gf+1)),'Higher'));const st=el('div','hzSeg mini');[['h','Hammer'],['p','Pull'],['s','Slide'],['n','Picked']].forEach(([v,t])=>st.append(btn(t,'hzSegBtn'+((x.gt||'h')===v?' on':''),()=>hzSetX('gt',v,`Grace note: ${t.toLowerCase()} into the main note.`))));w.append(st);ex.append(w)}
 if(x.tr){const w=el('div','hzExRow');w.append(el('span','','Trill with fret'));const tf=x.trf??n.f+2;w.append(btn('−','btn small hzIco',()=>hzSetX('trf',Math.max(0,tf-1)),'Lower'),el('b','hzExVal',String(tf)),btn('+','btn small hzIco',()=>hzSetX('trf',Math.min(22,tf+1)),'Higher'));ex.append(w)}
 hzGestEditor(n,ex)}
function hzSyncTools(segStarts){const art=hzArtRow(),tools=$('hzNoteTools'),n=hz.notes[hz.sel];hzXRow();const xs=hzSelX(),sel=hzSelNotes();tools.classList.toggle('empty',!n);tools.classList.toggle('xsel',!!(n&&xs));tools.classList.toggle('multi',sel.length>1);const sm=tools.querySelector('.hzToolsHead small');
 if(!n){$('hzSelLabel').textContent=hz.notes.length?'Click a note on the tab (or drag a box around several) to choose how it’s played: hammer-ons, slides, bends, vibrato, harmonics, mutes and more.':'Add a few notes first, then click one to choose how it’s played.';return}
 const {K}=hzKey(),nx=hz.notes[hz.sel+1],c=hzConn(n);
 if(xs){$('hzSelLabel').textContent=`Note ${hz.sel+1}, played with it: ${DN(xs.m-K)} (${C.noteName(xs.m)}), ${hzStrName(xs.s)} string, fret ${xs.f}`;if(sm)sm.textContent='Tap the neck to move this note. Drag its end on the tab to let it ring on under the next notes.';hzSetSelect($('hzXLen'),xs.len||n.len);return}
 if(sm)sm.textContent=sel.length>1?'Techniques and volume apply to every selected note. Drag any of them to move them all.':'Tap the neck to change this note. Drag it on the tab to move it, or drag its ends to change the length. Double-click it to type a fret.'+(hzW(n)?' The bold box is the melody; the other notes play with it.':'');
 {const sb=$('hzStackBtn'),arm=hzArmed();sb.classList.toggle('primary',arm);sb.querySelector('span').textContent=arm?'✓ Done adding':'+ Add notes at the same time';sb.setAttribute('aria-pressed',String(arm));$('hzOtherPos').hidden=!hzW(n);const inf=art.querySelector('.hzStackInfo');inf.textContent=arm?'Tap frets on other strings.':hzW(n)?`Plays with ${hzStackDegs(n).join(' + ')}. Click a note on the tab to change or delete it.`:''}
 const isMute=n.x&&(n.x.dead||n.x.perc);$('hzSelLabel').textContent=sel.length>1?`${sel.length} notes selected (note ${hz.notes.indexOf(sel[0])+1} to ${hz.notes.indexOf(sel.at(-1))+1})`:`Note ${hz.sel+1}: ${isMute?'muted (no pitch)':`${DN(n.m-K)} (${C.noteName(n.m)})`}, ${hzStrName(n.s)} string, ${n.x&&n.x.harm==='N'?'harmonic at':'fret'} ${n.f}`+(hzW(n)?' · the melody':'');
 hzSetLenSel(n.len);$('hzChordHere').textContent=segStarts.has(hz.sel)?'Chord here ✓':'No chord here';$('hzChordHere').disabled=hz.sel===0;
 const up=!nx||nx.m>=n.m;art.querySelectorAll('[data-conn]').forEach(b=>{const k=b.dataset.conn,on=c==='h'?(k==='h'&&up||k==='p'&&!up):k===c;b.classList.toggle('on',on);b.setAttribute('aria-checked',String(on));b.disabled=k==='tie'&&!!nx&&nx.m!==n.m;b.title=!nx&&k!=='pick'?`Adds the next note and joins it with a ${k==='p'?'pull-off':k==='h'?'hammer-on':k==='tie'?'tie':'slide'}`:(HZ_CONNS.find(x=>x[0]===k)||[])[3]||''});
 const names=hzTechNames(n).filter(t=>!/into the next note/.test(t));art.querySelector('.hzTechSum').textContent=names.length?names.join(' · '):'Nothing yet: pick from the groups below.';
 hzTechButtons(n);const vin=$('hzVel');if(vin&&document.activeElement!==vin){const v=Math.round((n.vel??.8)*100);vin.value=v;$('hzVelVal').textContent=v+'%'}}
/* ---------- gesture timing: how a bend, vibrato or slide develops through the note ---------- */
function hzGestOf(n){const x=n.x||{};return {bend:!!(n.bend&&!x.harm&&!x.dead&&!x.perc),vib:!!(n.vib||x.wh==='vib'),slin:!!n.slin,slout:!!n.slout,slide:['sl','ss'].includes(hzConn(n))&&!!hz.notes[hz.notes.indexOf(n)+1]}}
function hzGestVals(n){const bpm=hzBpmNow(),dur=Math.max(.05,n.len*60/bpm),span=Math.max(.05,(n.len+(n.gap||0))*60/bpm),x=n.x||{},bt=n.bt||'bend',dep=x.vdep??(x.wh==='vib'?75:n.vib===2?55:24);
 return {bt,dur,bs:x.bs??Math.min(.5,.025/dur),brt:x.brt??Math.min(.22,dur*.45)/dur,brl:x.brl??(bt==='pbr'?.3:.6),brr:x.brr??(bt==='pbr'?.45:.28),vd:x.vd??Math.min(.12,dur*.3)/dur,vdep:dep,vr:x.vr??(dep>50?4.8:5.7),sot:x.sot??Math.min(.16,dur*.6)/dur,slt:x.slt??Math.min(.12,.5*span)/span,sit:x.sit??.07,sid:x.sid??5}}
function hzGestCurve(n,v,g,t){const A=(n.bend||0)*100;let c=0;
 if(g.slin){const f=Math.min(.6,v.sit/v.dur);if(t<f)c+=(n.slin==='b'?-1:1)*100*v.sid*(1-t/f)}
 if(g.bend){const b=v.bt,up=(a,z)=>t<=a?0:t>=z?A:A*(t-a)/Math.max(.001,z-a),dn=(a,z)=>t<=a?A:t>=z?0:A*(1-(t-a)/Math.max(.001,z-a));
  if(b==='bend'||b==='uni')c+=up(v.bs,v.bs+v.brt);else if(b==='br')c+=t<v.brl?up(v.bs,v.bs+v.brt):dn(v.brl,v.brl+v.brr);else if(b==='pb')c+=A;else if(b==='pbr')c+=dn(v.brl,v.brl+v.brr);else if(b==='brb')c+=t<.28?up(0,.28):t<.4?A:t<.6?dn(.4,.6):up(.6,.85)}
 if(g.vib&&t>=v.vd)c+=v.vdep*Math.sin(2*Math.PI*v.vr*(t-v.vd)*v.dur)*Math.min(1,(t-v.vd)/.15);
 if(g.slout&&t>1-v.sot)c+=(n.slout==='d'?-500:500)*(t-(1-v.sot))/v.sot;
 if(g.slide&&t>1-v.slt){const nx=hz.notes[hz.notes.indexOf(n)+1];if(nx)c+=(nx.m-n.m)*100*(t-(1-v.slt))/v.slt}return c}
function hzGestDraw(n){const svg=$('hzGestSvg');if(!svg)return;const g=hzGestOf(n),v=hzGestVals(n),W=300,H=78,P=14,X=t=>P+t*(W-2*P);const pts=[];let lo=-60,hi=60;for(let k=0;k<=150;k++){const t=k/150,c=hzGestCurve(n,v,g,t);pts.push([t,c]);lo=Math.min(lo,c);hi=Math.max(hi,c)}
 const Y=c=>H-P-(c-lo)/(hi-lo||1)*(H-2*P);let h=`<rect class="gs-bg" x="${P}" y="${P-6}" width="${W-2*P}" height="${H-2*P+12}" rx="8"/><line class="gs-zero" x1="${P}" x2="${W-P}" y1="${Y(0)}" y2="${Y(0)}"/><polyline class="gs-curve" points="${pts.map(([t,c])=>`${X(t).toFixed(1)},${Y(c).toFixed(1)}`).join(' ')}"/>`;
 const H_=[];if(g.bend&&(v.bt==='bend'||v.bt==='uni'||v.bt==='br')){H_.push(['bs',v.bs,0,'Bend starts']);H_.push(['pk',v.bs+v.brt,(n.bend||0)*100,'Bend reaches the note'])}if(g.bend&&(v.bt==='br'||v.bt==='pbr')){H_.push(['rl',v.brl,(n.bend||0)*100,'Release starts']);H_.push(['re',Math.min(1,v.brl+v.brr),0,'Back down'])}
 if(g.slin)H_.push(['si',Math.min(.6,v.sit/v.dur),hzGestCurve(n,v,{...g,slin:false,vib:false},Math.min(.6,v.sit/v.dur)),'Slide in arrives (drag to make the slide longer or shorter)']);if(g.vib)H_.push(['vd',v.vd,hzGestCurve(n,v,{...g,vib:false},v.vd),'Vibrato starts']);if(g.slout)H_.push(['so',1-v.sot,hzGestCurve(n,v,{...g,slout:false,vib:false},1-v.sot),'Slide out starts']);if(g.slide)H_.push(['sl',1-v.slt,hzGestCurve(n,v,{...g,slide:false,vib:false},1-v.slt),'Slide to the next note starts']);
 H_.forEach(([k,t,c,tip])=>{h+=`<g class="gs-h" data-k="${k}"><line x1="${X(t)}" x2="${X(t)}" y1="${P-6}" y2="${H-P+6}"/><circle cx="${X(Math.min(1,Math.max(0,t)))}" cy="${Y(c)}" r="6.5"/><title>${tip}: drag left or right</title></g>`});
 h+=`<text class="gs-t" x="${P}" y="${H-1}">start</text><text class="gs-t" x="${W-P}" y="${H-1}" text-anchor="end">end of note</text>`;svg.innerHTML=h;svg.dataset.geo=JSON.stringify({W,P})}
function hzGestSet(fn){const sel=hzSelNotes().filter(n=>Object.values(hzGestOf(n)).some(Boolean));sel.forEach(n=>{n.x=n.x||{};fn(n.x,n)});}
function hzGestEditor(n,ex){const g=hzGestOf(n);if(!Object.values(g).some(Boolean))return;const w=el('div','hzGest');const head=el('div','hzGestHead');head.append(el('span','hzGestLab','Timing inside the note'),btn('▶ Hear','btn small',()=>hzHear(n),'Hear this note'),btn('Reset','btn small',()=>{hzSnapshot();hzGestSet(x=>{['bs','brt','brl','brr','vd','vdep','vr','sot','slt','sit','sid'].forEach(k=>delete x[k])});hzRenderMel();hzHear(n);hzSay('Timing back to normal.')},'Back to the normal timing'));w.append(head);
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.id='hzGestSvg';svg.setAttribute('viewBox','0 0 300 78');svg.setAttribute('role','img');svg.setAttribute('aria-label','How the pitch moves through the note. Drag the dots to change the timing.');w.append(svg);
 svg.addEventListener('pointerdown',e=>{const hh=e.target.closest&&e.target.closest('.gs-h');if(!hh)return;e.preventDefault();const k=hh.dataset.k,r=svg.getBoundingClientRect(),geo=JSON.parse(svg.dataset.geo);hzSnapshot();
  const mv=ev=>{const t=clamp(((ev.clientX-r.left)*(geo.W/r.width)-geo.P)/(geo.W-2*geo.P),0,1),v=hzGestVals(n);hzGestSet((x,m)=>{const vv=hzGestVals(m);if(k==='bs'){x.bs=+Math.min(t,.95).toFixed(3);if(x.bs+vv.brt>1)x.brt=+Math.max(.02,1-x.bs).toFixed(3)}else if(k==='pk')x.brt=+Math.max(.02,t-(x.bs??vv.bs)).toFixed(3);else if(k==='rl')x.brl=+Math.max(((x.bs??vv.bs)+(x.brt??vv.brt))+.02,Math.min(.98,t)).toFixed(3);else if(k==='re')x.brr=+Math.max(.02,t-(x.brl??vv.brl)).toFixed(3);else if(k==='vd')x.vd=+Math.min(.95,t).toFixed(3);else if(k==='si')x.sit=+clamp(t*vv.dur,.02,.4).toFixed(3);else if(k==='so')x.sot=+Math.max(.03,1-t).toFixed(3);else if(k==='sl')x.slt=+Math.max(.02,Math.min(.98,1-t)).toFixed(3)});hzGestDraw(n);hzPosNote(`${Math.round(t*100)}% of the note`)};
  hzWin(mv,()=>{hzRenderMel();hzHear(n);hzSay('Timing changed. Hear it with ▶ Hear, or play the line.')})});
 if(g.vib){const v=hzGestVals(n),r=el('div','hzExRow');r.append(el('span','','Vibrato'));const mk=(lab,min,max,step,val,key,fmt)=>{const l=el('label','hzGestSl');l.append(el('small','',lab));const i=document.createElement('input');i.type='range';i.min=min;i.max=max;i.step=step;i.value=val;const o=el('b','',fmt(val));i.addEventListener('pointerdown',()=>hzSnapshot());i.addEventListener('input',()=>{o.textContent=fmt(+i.value);hzGestSet(x=>{x[key]=+i.value});hzGestDraw(n)});i.addEventListener('change',()=>{hzRenderMel();hzHear(n)});l.append(i,o);return l};
  r.append(mk('Depth',8,140,1,Math.round(v.vdep),'vdep',x=>x<30?'light':x<70?'medium':'wide'),mk('Speed',2.5,10,.1,+v.vr.toFixed(1),'vr',x=>`${(+x).toFixed(1)}/s`));ex.append(r)}
 if(g.slin){const v=hzGestVals(n),r=el('div','hzExRow');r.append(el('span','','Slide in from'));[[2,'2 frets'],[3,'3 frets'],[5,'5 frets'],[7,'7 frets'],[12,'12 frets']].forEach(([d,t])=>r.append(btn(t,'btn small'+(v.sid===d?' primary':''),()=>{hzSnapshot();hzGestSet(x=>{x.sid=d});hzRenderMel();hzHear(n)},`Start the slide ${t} ${n.slin==='b'?'below':'above'} the note`)));const r2=el('div','hzExRow');r2.append(el('span','','Slide-in length'));[[.04,'Quick'],[.08,'Medium'],[.16,'Long'],[.3,'Very long']].forEach(([s,t])=>r2.append(btn(t,'btn small'+(Math.abs(v.sit-s)<.015?' primary':''),()=>{hzSnapshot();hzGestSet(x=>{x.sit=s});hzRenderMel();hzHear(n)})));ex.append(r,r2)}
 ex.prepend(w);setTimeout(()=>hzGestDraw(n),0)}

/* ===== Hearing it: the Riff Vault's guitar engine plays the line (and the chord shapes) with every technique ===== */
function hzVApi(){const V=window.GuitarLabVault;return V&&V.playExt?V:null}
function hzVX(n){const x={...(n.x||{})};delete x.lh;delete x.rh;if(n.ph)x.dead=true;const c=hzConn(n);if(c==='h')x.leg=true;else if(c==='sl')x.sl='legato';else if(c==='ss')x.sl='shift';
 if(n.slin)x.slin=n.slin==='b'?'below':'above';if(n.slout)x.slout=n.slout==='d'?'down':'up';if(n.bend&&!x.harm&&!x.dead&&!x.perc){x.bend=n.bt||'bend';x.bamt=n.bend}
 if(n.vib)x.vib=n.vib===2?2:1;if(n.st)x.stac=true;if(n.acc)x.acc=n.acc===2?2:1;return x}
function hzVFret(n){const x=n.x||{};if(x.harm||x.dead||x.perc)return n.f;return n.bend>=1?Math.max(0,n.f-Math.floor(n.bend)):n.f}
function hzCreation(mode,opt){const tu=hzTuning(),v=hzView(),tm=hzTiming(),notes=[];let id=0;const nid=()=>'h'+(id++);let jj=0;const j0=k=>{let j=k;while(tm[j+1]&&hzConn(tm[j].n)==='tie'&&tm[j+1].n.m===tm[j].n.m)j++;return j+1};
 for(let k=0;k<tm.length;k++){const {n,t}=tm[k],p=k>0?tm[k-1].n:null;if(p&&hzConn(p)==='tie'&&p.m===n.m)continue;let j=k,d=n.len;while(tm[j+1]&&hzConn(tm[j].n)==='tie'&&tm[j+1].n.m===tm[j].n.m){j++;d=+(tm[j].t+tm[j].n.len-t).toFixed(4)}
  const x=hzVX(n);if(j>k){const lx=hzVX(tm[j].n);['leg','sl','slout','stac'].forEach(q=>{if(lx[q]!=null)x[q]=lx[q];else delete x[q]})}
  {const cut=(()=>{for(let j=j0(k);j<tm.length;j++){const q=tm[j];if(q.n.s===n.s||(q.n.with||[]).some(e=>e.s===n.s))return q.t}return Infinity})();const lastN=tm[j0(k)-1].n;let dd=d;if(n.ring>n.len)dd=Math.max(dd,n.ring);if(v.ringAll&&!n.st&&!(n.x&&(n.x.pm||n.x.dead||n.x.perc))&&hzConn(lastN)==='pick')dd=Math.max(dd,Math.min(6,cut-t));if(hzConn(lastN)==='pick')dd=Math.min(dd,Math.max(d,cut-t));d=dd}
  notes.push({id:nid(),s:n.s,f:hzVFret(n),t,d:Math.max(.02,d),v:clamp(n.vel??.82,.05,1),x,ni:k});
  (n.with||[]).forEach(e=>notes.push({id:nid(),s:e.s,f:e.f,t,d:Math.max(.02,e.len||n.len),v:clamp((n.vel??.82)*.85,.05,1),x:x.pm?{pm:true}:{},ni:k}))}
 if(mode==='prog'&&hz.prog){notes.push(...hzProgChordNotes(0,Math.max(hzEndBeat(),hzProgLen()),notes.slice()))}
 else if(mode==='full'&&opt&&opt.slots&&opt.slots.length&&opt.slots.every(s=>s.shapes)){const shapes=opt.slots.flatMap(s=>s.shapes),act=Array(6).fill(null),endT=hzEndBeat(),own0=notes.slice();
  const ringAt=(s,t)=>own0.some(q=>q.s===s&&q.t<t-1e-6&&q.t+q.d>t+1e-6);const close=(s,t)=>{const a=act[s];if(a){a.d=Math.max(.05,+(t-a.t).toFixed(4));act[s]=null}};
  tm.forEach(({n,t},k)=>{const sh=shapes[k];if(!sh)return;const own=new Set([n.s,...(n.with||[]).map(e=>e.s)]),held=new Set(sh.held||[]),isHeld=sh.kind==='held';
   for(let s=0;s<6;s++){const f=sh.frets[s];if(own.has(s)||f==null||ringAt(s,t)){close(s,t);continue}if(held.has(s)&&!isHeld){close(s,t);continue}
    if(isHeld&&act[s]&&act[s].f===f)continue;close(s,t);const c={id:nid(),s,f,t,d:1,v:.5,x:v.strum==='pluck'?{}:{strum:v.strum},chord:true};act[s]=c;notes.push(c)}});
  for(let s=0;s<6;s++)close(s,endT)}
 return {name:'Melody harmonizer',bpm:hzBpmNow(),ts:hzTS(),tuning:tu.n.slice(),tuningName:tu.name,capo:tu.capo,tone:v.tone,bars:Math.max(1,Math.ceil((Math.max(hzEndBeat(),mode==='prog'&&hz.prog?hzProgEnd():0)+.01)/hzBarLen())),notes}}
async function hzPlayFrom(mode,from,opt,o={}){if(mode==='prog'&&!hz.prog)mode='full';if(!hz.notes.length){if(mode==='prog'&&hz.prog)return hzProgPlay({loop:hzView().loop});hzSay('Add some notes first.');return}const V=hzVApi(),v=hzView();stopAll();
 if(mode==='full'){opt=opt||curOpt();if(!opt){hzCompute();opt=curOpt()}if(opt)hzEnsure(opt);else mode='mel'}
 if(!V){if(mode==='full'&&opt)return hzPlayOld(opt);return hzPlayMelOld()}
 const c=hzCreation(mode,opt),end=Math.max(...c.notes.map(n=>n.t+n.d)),tm=hzTiming();let a=from??hzCursor().t,b=end+.05,loop=o.loop??v.loop,start=null;
 if(o.range){[a,b]=o.range}else if(o.whole){a=0}else if(loop){const sel=hzSelNotes();if(hz.loopR){[a,b]=hz.loopR}else if(sel.length>1){a=Math.min(...sel.map(n=>tm[hz.notes.indexOf(n)].t));b=Math.max(...sel.map(n=>{const q=tm[hz.notes.indexOf(n)];return q.t+q.n.len}))}else{a=0;b=end}}
 if(!o.range&&!loop&&!o.whole){if(a>=end-1e-6)a=0;const under=tm.filter(q=>q.t<=a+1e-6&&q.t+q.n.len>a).map(q=>q.t);if(under.length)a=Math.min(a,...under)}
 if(o.resume!=null&&o.resume>a&&o.resume<b)start=o.resume;
 const tok=(hz.playTok=(hz.playTok||0)+1);hz.playing={mode,opt,a,b,loop,token:tok};hz.playK=-2;hzEdSync();
 const ok=await V.playExt(c,{from:a,to:b,start,loop,speed:v.speed,click:v.click,countIn:o.noCount?false:v.count,onPos:q=>hzOnPos(q,tok),onStart:i=>{if(hz.playing&&hz.playing.token===tok)hzBkStart(i)},onLoop:b=>{if(hz.playing&&hz.playing.token===tok)hzBkLoop(b)},onEnd:()=>{if(hz.playing&&hz.playing.token===tok)hzPlayEnded()},onError:m=>hzSay(m)});
 if(!ok&&hz.playing&&hz.playing.token===tok)hzPlayEnded()}
function hzOnPos(q,tok){if(!hz.playing||hz.playing.token!==tok)return;hz.lastQ=q;const ph=$('hzPH'),ppb=hz.ppbNow||40,x=HZT.L+q*ppb;if(ph){ph.style.display='';ph.setAttribute('transform',`translate(${x} 0)`)}
 const sc=$('hzTLScroll');if(sc&&hzView().follow&&!$('hzTLSvg').classList.contains('dragging')){const vx=x-sc.scrollLeft;if(vx>sc.clientWidth-50||vx<HZT.L-10)sc.scrollLeft=Math.max(0,x-HZT.L-40)}
 const tm=hzTiming();let k=-1;tm.forEach((o,j)=>{if(o.t<=q+1e-6&&q<o.t+o.n.len+(o.n.gap||0))k=j});if(k===hz.playK)return;hz.playK=k;const c=$('hzNeckPlay');
 if(k>=0){const n=tm[k].n,p=hzNeckXY(n.s,Math.min(n.f,22));if(c){c.setAttribute('cx',p.x);c.setAttribute('cy',p.y)}const opt=hz.playing.opt||curOpt();if(opt&&opt.segs&&hz.playing.mode==='full'){let si=-1;opt.segs.forEach((s,i)=>{if(s.start<=k)si=i});if(typeof hzMarkPlaying==='function')hzMarkPlaying(si);hzMarkNote(k)}}
 else if(c){c.setAttribute('cx',-50);c.setAttribute('cy',-50)}}
function hzPlayEnded(){hz.playing=null;hz.playK=-2;const ph=$('hzPH');if(ph)ph.style.display='none';const c=$('hzNeckPlay');if(c){c.setAttribute('cx',-50);c.setAttribute('cy',-50)}if(typeof hzMarkPlaying==='function')hzMarkPlaying(-1);hzMarkNote(-1);hzEdSync()}
function hzTogglePlay(){if(hz.playing){stopAll();return}hzPlayFrom(hzView().mode)}
function stopAll(){stopAllOld();hzBkStop();const V=window.GuitarLabVault;if(V&&V.stopExt)try{V.stopExt()}catch(e){}if(hz.playing)hzPlayEnded()}
/* edits while it plays: carry on from the same spot with the new version */
function hzLive(){if(!hz.playing)return;clearTimeout(hz.liveT);hz.liveT=setTimeout(()=>{const p=hz.playing;if(!p)return;const q=hz.lastQ??p.a;hzPlayFrom(p.mode,p.loop?p.a:q,null,{loop:p.loop,resume:q,noCount:true,range:p.loop?[p.a,p.b]:null})},140)}
function hzChanged(){hzChangedOld();if($('hzTLSvg'))hzRenderTL();hzLive()}
function hzRender(){hzRenderOld();try{hzWhyExtras()}catch(e){console.warn(e)}if($('hzTLSvg')&&$('hzTLSvg').childNodes.length)hzRenderTL()}
/* the old play buttons use the guitar engine now */
async function hzPlay(opt){return hzPlayFrom('full',0,opt,{range:[0,hzEndBeat()+.05],loop:!!hz.loop})}
async function hzPlayMel(){return hzPlayFrom('mel',0,null,{whole:true,loop:false})}
async function hzPlayOne(opt,i){const seg=opt&&opt.segs&&opt.segs[i];if(!seg)return;const tm=hzTiming(),a=tm[seg.start]?tm[seg.start].t:0,nx=opt.segs[i+1],b=nx&&tm[nx.start]?tm[nx.start].t:hzEndBeat();return hzPlayFrom('full',a,opt,{range:[a,b],loop:false,noCount:true})}
/* audition one note (with its technique and any notes played with it) */
function hzHear(n){if(!n||hz.playing)return;const V=hzVApi();if(!V||!V.hearExt){if(n.m!=null)pluckNote(n.m);return}const tu=hzTuning(),x=n.x||n.with||n.bend||n.vib||n.slin||n.slout?hzVX(n):{};delete x.leg;if(x.sl==='legato')delete x.sl;
 const d=Math.min(n.len||1,2),ns=[{id:'a',s:n.s,f:n.bend!=null||n.x?hzVFret(n):n.f,t:0,d,v:n.vel??.82,x}];(n.with||[]).forEach((e,k)=>ns.push({id:'b'+k,s:e.s,f:e.f,t:0,d:Math.min(e.len||d,2),v:.68,x:{}}));
 V.hearExt({bpm:hzBpmNow(),ts:hzTS(),tuning:tu.n,capo:tu.capo,tone:hzView().tone},ns)}
/* ---------- Riff Vault in and out ---------- */
function hzOpenInVault(){const V=hzVApi();if(!V||!V.importCreation){hzSay('The Riff Vault isn’t available.');return}if(!hz.notes.length){hzSay('Add some notes first.');return}
 const opt=curOpt();if(opt)hzEnsure(opt);const full=!!(opt&&opt.slots&&opt.slots.length&&opt.slots.every(s=>s.shapes)),c=hzCreation(full?'full':'mel',opt),{K,mode}=hzKey();
 c.name=`${R[K]} ${mode} line${full?' + chords':''} (Melody harmonizer)`;c.marks=[];if(full){const tm=hzTiming();opt.segs.forEach((seg,i)=>{const o=tm[seg.start];if(o)c.marks.push({lane:'chord',t:o.t,text:slotName(opt.slots[i],opt)})})}
 c.notes.forEach(n=>{delete n.ni;delete n.chord});stopAll();const id=V.importCreation(c);if(!id){hzSay('Couldn’t create the Riff Vault tab.');return}hzSay(`Saved to the Riff Vault as “${c.name}”.`);
 const nb=document.querySelector('[data-tab="vault"]');if(nb){nb.click();setTimeout(()=>{try{V.open(id)}catch(e){}},80)}}
function hzFromVault(id){const V=hzVApi(),c=V&&V.get(id);if(!c){hzSay('Couldn’t find that tab.');return}const ns=(c.notes||[]).slice().sort((a,b)=>a.t-b.t||a.s-b.s);if(!ns.length){hzSay('That tab is empty.');return}
 if(new Set(ns.map(n=>Math.round(n.t*1000))).size>96){hzSay('This riff has more than 96 attacks. Select a shorter melody in Riff Vault and use Develop in workbench → Copy melody to harmonizer. Your current melody and source riff are unchanged.');return}stopAll();hzSnapshot();hz.prog=null;hzProgStore();hzProgStyles(false);hz.timelineEnd=Math.max(...ns.map(n=>n.t+n.d));hz.sourceRests=[];hz.view={...hzView(),ringAll:false};hzSaveView();hz.tune={name:c.tuningName||'Custom',n:c.tuning.slice(),capo:c.capo||0};try{localStorage.setItem('guitarlab-hz-tuning',JSON.stringify(hz.tune))}catch(e){}hzApplyTuning();
 const pitch=n=>{const x=n.x||{},b=T[n.s];if(x.harm==='N')return b+(HZ_NH[n.f]??n.f);if(x.harm==='A'||x.harm==='T')return b+n.f+12;if(x.harm==='P')return b+n.f+19;return b+n.f+(x.bend&&x.bamt>=1?Math.floor(x.bamt):0)};
 const groups=new Map();ns.forEach(n=>{const k=Math.round(n.t*1000);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(n)});const low=hzVoice()==='low',list=[];let dropped=0;
 [...groups.values()].forEach(g=>{const pitched=g.filter(n=>!(n.x&&(n.x.dead||n.x.perc)));const pool=pitched.length?pitched:g;const mel=pool.slice().sort((a,b)=>low?pitch(a)-pitch(b):pitch(b)-pitch(a))[0];const x=mel.x||{};
  const n={m:pitch(mel),len:Math.max(1/16,+mel.d.toFixed(4)),chord:false,s:mel.s,f:x.harm?mel.f:mel.f+(x.bend&&x.bamt>=1?Math.floor(x.bamt):0),vel:mel.v!=null?+mel.v.toFixed(2):undefined,_vx:x};
  if(x.slin)n.slin=x.slin==='below'?'b':'a';if(x.slout)n.slout=x.slout==='down'?'d':'u';if(x.bend){n.bend=x.bamt||2;if(x.bend!=='bend')n.bt=x.bend}if(x.vib)n.vib=x.vib===2?2:1;if(x.stac)n.st=true;if(x.acc)n.acc=x.acc===2?2:true;
  const keep={};['pm','dead','ghost','lr','swell','perc','harm','pick','trem','rake','tap','hfn','slap','pop','wh','grace','gf','gt','tr','trf'].forEach(k=>{if(x[k]!=null&&x[k]!==false)keep[k]=x[k]});if(Object.keys(keep).length)n.x=keep;
  const ex=g.filter(q=>q!==mel&&!(q.x&&(q.x.dead||q.x.perc))&&q.s!==mel.s).slice(0,5).map(q=>({s:q.s,f:q.f,m:T[q.s]+q.f,len:Math.max(1/16,+q.d.toFixed(4))}));if(ex.length)n.with=ex;
  list.push({n,t:+mel.t.toFixed(4)})});
 if(list.length>96){dropped=list.length-96;list.length=96}
 list.forEach((o,k)=>{const x=o.n._vx,nx=list[k+1];delete o.n._vx;if(!nx||nx.n.s!==o.n.s)return;if(x.leg)hzSetConn(o.n,'h');else if(x.sl==='legato')hzSetConn(o.n,'sl');else if(x.sl==='shift')hzSetConn(o.n,'ss')});
 hz.ts=c.ts&&c.ts.length===2?c.ts.slice():[4,4];const bp=$('hzBpm');if(bp){bp.value=String(clamp(c.bpm||90,30,400));bp.dispatchEvent(new Event('input',{bubbles:true}))}
 hzWriteTimeline(list);hzSelectOnly(null);hz.cur={t:hzEndBeat(),s:4};hzChanged();const st=list.filter(o=>o.n.with).length;hzSay(`Brought in “${c.name}”: ${list.length} notes${st?`, ${st} with notes played together`:''}${dropped?` (the first 96; ${dropped} more left out)`:''}. The highest note at each spot is the melody. To grow it into an answer or a whole section: Write & develop → Motif.`)}

/* ===== Harmony line: a second voice under or over the melody (double-stops) =====
   In the key (diatonic), a fixed interval, or from the chord underneath; above or below; smooth movement that can hold a
   note while the melody moves; only where you want it; playable string/fret pairs with other positions; ringing notes
   count toward the two-note limit. The melody itself is never changed (pitch and rhythm). */
function hzHL(){if(!hz.hl){let v={};try{v=JSON.parse(localStorage.getItem('guitarlab-hz-hl')||'{}')||{}}catch(e){}
 hz.hl={voices:v.voices===2?2:1,side3:['below','around','above'].includes(v.side3)?v.side3:'below',fix3:['maj','min','q4','sus2','six3','cl'].includes(v.fix3)?v.fix3:'maj',space:v.space==='open'?'open':'close',pick:['triad','guide','colour'].includes(v.pick)?v.pick:'triad',mode:['key','fixed','chord','counter'].includes(v.mode)?v.mode:'key',ivl:v.ivl||'3',fix:v.fix||'4',dir:v.dir==='above'?'above':'below',wide:!!v.wide,hold:v.hold!==false,smooth:v.smooth!==false,skip:+v.skip||0,skipPass:!!v.skipPass}}return hz.hl}
function hzHLSave(){try{localStorage.setItem('guitarlab-hz-hl',JSON.stringify(hz.hl))}catch(e){}}
const HZ_HL_STEPS={3:2,4:3,5:4,6:5,8:7,10:9};
const HZ_HL_FIX={m3:3,M3:4,P4:5,P5:7,m6:8,M6:9,P8:12};
function hzScalePcs(){const {K,mode}=hzKey();return hzKP(K,mode)}
function hzStepFrom(m,steps,dir){const sc=hzScalePcs();let x=m,c=0;while(c<steps){x+=dir;if(sc.includes(mod(x)))c++;if(Math.abs(x-m)>30)break}return x}
function hzChordOfNote(i){const opt=curOpt();if(!opt||!opt.segs)return null;let si=-1;opt.segs.forEach((s,k)=>{if(s.start<=i)si=k});const sl=opt.slots[si];return sl?sl.ch:null}
const HZ_OK=new Set([3,4,5,7,8,9,12,15,16,19,20,21]);
/* candidate harmony pitches for melody note i */
function hzHLCands(i,n){const h=hzHL(),d=h.dir==='above'?1:-1,m=n.m,out=[];
 if(h.mode==='fixed'){const iv=HZ_HL_FIX[h.fix]||4;out.push(m+d*(iv+(h.wide&&iv<12?12:0)))}
 else if(h.mode==='key'){const st=HZ_HL_STEPS[h.ivl]||2;out.push(hzStepFrom(m,st+(h.wide&&st<7?7:0),d));if(h.smooth&&st!==7){const inv=7-st;if(inv>0)out.push(hzStepFrom(m,inv+(h.wide?7:0),d))}}
 else{const ch=hzChordOfNote(i),A=window.GuitarLabArrange;if(ch&&A){const pcs=A.chordPcs(ch);for(let k=1;k<=24;k++){const p=m+d*k;if(pcs.includes(mod(p))&&mod(p)!==mod(m)&&HZ_OK.has(k)&&(h.wide?k>=12:k<=9))out.push(p)}}if(!out.length){out.push(hzStepFrom(m,2,d));out.push(hzStepFrom(m,5,d))}}
 return [...new Set(out)].filter(p=>p>=T[0]&&p<=T[5]+22&&Math.abs(p-m)!==6&&Math.abs(p-m)%12!==1&&Math.abs(p-m)%12!==11)}
/* where to play a pair of pitches: strings next to each other, hand span ≤ 4 frets */
function hzPairSpots(m,h,fixedMel){const out=[];for(let ms=0;ms<6;ms++){if(fixedMel&&ms!==fixedMel.s)continue;const mf=fixedMel&&ms===fixedMel.s?fixedMel.f:m-T[ms];if(mf<0||mf>22)continue;
 for(let hs=0;hs<6;hs++){if(hs===ms)continue;if((h<m)!==(hs<ms)&&Math.abs(h-m)<12)continue;const hf=h-T[hs];if(hf<0||hf>22)continue;const fr=[mf,hf].filter(f=>f>0),span=fr.length>1?Math.max(...fr)-Math.min(...fr):0;if(span>4)continue;
  const gap=Math.abs(hs-ms);out.push({ms,mf,hs,hf,cost:(gap-1)*2.2+span*.6+(Math.max(mf,hf)>12?2:0)+(mf===0||hf===0?-.3:0)})}}return out.sort((a,b)=>a.cost-b.cost)}
function hzRingAt(t,except){const tm=hzTiming(),out=[];tm.forEach(o=>{if(o.t>=t-1e-6)return;(o.n.with||[]).forEach(e=>{if(e===except)return;if(o.t+(e.len||o.n.len)>t+1e-6)out.push({s:e.s,e,o})});if(o.n.ring>o.n.len&&o.t+o.n.ring>t+1e-6&&!tm.some(q=>q.t>o.t+1e-6&&q.t<=t+1e-6&&(q.n.s===o.n.s||(q.n.with||[]).some(e=>e.s===o.n.s))))out.push({s:o.n.s,ringMel:true,o});if(o.n.x&&o.n.x.lr){const nx=tm.find(q=>q.t>o.t+1e-6&&(q.n.s===o.n.s||(q.n.with||[]).some(e=>e.s===o.n.s)));if(!nx||nx.t>t+1e-6)out.push({s:o.n.s,lr:true,o})}});return out}
function hzAddHarmony(scope){const h=hzHL();if(h.voices===2)return hzAddHarmony3(scope);if(h.mode==='counter')return hzAddCounter(scope);const sel=hzSelNotes(),tm=hzTiming(),targets=new Set(scope==='sel'&&sel.length?sel:hz.notes);if(!hz.notes.length){hzSay('Add a melody first.');return}
 if(h.mode==='chord'&&!curOpt()){hzCompute()}hzSnapshot();let added=0,held=0,skipped=0,moved=0,ring=0,prev=null;const why={};
 tm.forEach(o=>{const n=o.n,i=o.i;if(!targets.has(n)){prev=null;return}n.with=(n.with||[]).filter(e=>!e.gen);if(!n.with.length)delete n.with;
  const x=n.x||{};if(x.dead||x.perc||x.harm){skipped++;why.muted=1;prev=null;return}if(n.len<h.skip-1e-6){skipped++;why.short=1;prev=null;return}
  if(h.skipPass){const ch=hzChordOfNote(i),A=window.GuitarLabArrange;if(ch&&A&&!A.chordPcs(ch).includes(mod(n.m))){skipped++;why.pass=1;prev=null;return}}
  if(hzW(n)){skipped++;why.own=1;prev=null;return}
  const rings=hzRingAt(o.t).filter(r=>r.s!==n.s&&!(prev&&r.e===prev.e));if(rings.length){ring++;prev=null;return}
  const cands=hzHLCands(i,n);if(!cands.length){skipped++;why.none=1;prev=null;return}
  // hold the previous harmony note if it still fits under the new melody note
  if(h.hold&&prev&&prev.e&&prev.e.s!==n.s){const hp=prev.e.m,iv=Math.abs(n.m-hp),side=h.dir==='above'?hp>n.m:hp<n.m,fits=h.mode==='chord'?(()=>{const ch=hzChordOfNote(i),A=window.GuitarLabArrange;return ch&&A&&A.chordPcs(ch).includes(mod(hp))})():hzScalePcs().includes(mod(hp));const fr=[prev.e.f,n.f].filter(f=>f>0),span=fr.length>1?Math.max(...fr)-Math.min(...fr):0;
   if(side&&HZ_OK.has(iv)&&fits&&n.m!==prev.m&&span<=4&&h.mode!=='fixed'){prev.e.len=+(o.t+n.len-prev.t).toFixed(4);held++;prev={...prev,m:n.m};return}}
  // pick the smoothest candidate
  const ref=prev?prev.e.m:null;let best=null;for(const p of cands){const sp=hzPairSpots(n.m,p,hzJoined(i)||hz.lock?{s:n.s,f:n.f}:null);if(!sp.length)continue;const keep=sp.find(q=>q.ms===n.s);const pick=keep&&keep.cost<=sp[0].cost+2.5?keep:sp[0];const c=(ref!=null?Math.abs(p-ref)*.5:0)+cands.indexOf(p)*1.2+pick.cost*.4+(pick.ms!==n.s?3:0);if(!best||c<best.c)best={c,p,sp:pick}}
  if(!best){skipped++;why.reach=1;prev=null;return}if(best.sp.ms!==n.s){n.s=best.sp.ms;n.f=best.sp.mf;moved++}
  const e={s:best.sp.hs,f:best.sp.hf,m:best.p,len:n.len,gen:true};n.with=[...(n.with||[]),e];added++;prev={e,t:o.t,m:n.m}});
 hzChanged();const notes=[];if(why.own)notes.push('notes that already have notes with them were left as they are');if(ring)notes.push(`${ring} note${ring>1?'s':''} already had a note ringing under ${ring>1?'them':'it'} (that counts as the second note)`);if(why.short)notes.push('short notes were skipped');if(why.pass)notes.push('passing notes were skipped');if(why.muted)notes.push('muted notes and harmonics were skipped');if(why.reach)notes.push('some harmony notes couldn’t be reached comfortably');
 hzSay(`Harmony line: ${added} note${added===1?'':'s'} added${held?`, ${held} held while the melody moves`:''}${moved?`, ${moved} melody note${moved>1?'s':''} moved to another string (same pitch) so the pair fits your hand`:''}.${notes.length?' '+notes.join('; ')+'.':''} Click any harmony note to change it, or Remove to clear them.`)}
function hzRemoveHarmony(scope){const sel=hzSelNotes(),targets=new Set(scope==='sel'&&sel.length?sel:hz.notes);let k=0;hzSnapshot();hz.notes.forEach(n=>{if(!targets.has(n)||!n.with)return;const b=n.with.length;n.with=n.with.filter(e=>!e.gen);k+=b-n.with.length;if(!n.with.length)delete n.with});if(!k){hz.hist.pop();hzSay('There’s no harmony line there to remove.');return}hzChanged();hzSay(`Removed ${k} harmony note${k>1?'s':''}. Your melody is untouched.`)}
/* other places on the neck for the same stack (same pitches) */
function hzStackSpots(n){const ps=[n.m,...n.with.map(e=>e.m)],out=[];const rec=(k,used,acc)=>{if(k===ps.length){const fr=acc.map(a=>a.f).filter(f=>f>0),span=fr.length>1?Math.max(...fr)-Math.min(...fr):0;if(span<=4){const avg=fr.length?fr.reduce((a,b)=>a+b,0)/fr.length:0;out.push({acc:acc.slice(),cost:avg+span*.5,key:acc.map(a=>a.s+':'+a.f).join(',')})}return}
 for(let s=0;s<6;s++){if(used&(1<<s))continue;const f=ps[k]-T[s];if(f<0||f>22)continue;acc.push({s,f});rec(k+1,used|(1<<s),acc);acc.pop()}};rec(0,0,[]);return out.sort((a,b)=>a.cost-b.cost)}
function hzOtherPosition(){const n=hz.notes[hz.sel];if(!n||!hzW(n)){hzSay('Select a note that has notes played with it (a double-stop or chord).');return}if(hzJoined(hz.sel)){hzSay('This note is joined to its neighbour by a hammer-on, slide or tie, so it has to stay on its string.');return}
 const sp=hzStackSpots(n);if(sp.length<2){hzSay('That’s the only comfortable place to play these notes.');return}const cur=[n,...n.with].map(x=>x.s+':'+x.f).join(','),i=sp.findIndex(x=>x.key===cur),nx=sp[(i+1)%sp.length];hzSnapshot();
 [n,...n.with].forEach((x,k)=>{x.s=nx.acc[k].s;x.f=nx.acc[k].f});n._m=n.m;hzChanged();hzHear(n);const fr=nx.acc.map(a=>a.f);hzSay(`Position ${(sp.indexOf(nx))+1} of ${sp.length}: frets ${Math.min(...fr)}–${Math.max(...fr)}. Same notes, different place on the neck.`)}
/* lock the melody: you can still change the harmony and how notes are played */
function hzLockBlock(){if(!hz.lock)return false;hzSay('Your line is locked (🔒). Unlock it in the Harmony line box to change the melody; you can still change the harmony notes and techniques.');return true}
function hzHLCard(){let d=$('hzHL');if(d)return d;d=document.createElement('details');d.className='hzHL';d.id='hzHL';const sm=document.createElement('summary');sm.innerHTML='<b>Harmony line</b><span>Add a second voice (double-stops) or two (3-part harmony) under your melody</span>';d.append(sm);
 const body=el('div','hzHLBody');const h=hzHL();const set=(k,v)=>{h[k]=v;hzHLSave();hzHLSync()};
 const seg=(id,opts,key)=>{const g=el('div','hzSeg mini');g.id=id;opts.forEach(([v,t,tip])=>{const b=btn(t,'hzSegBtn',()=>set(key,v),tip);b.dataset.v=v;g.append(b)});return g};
 const row=(lab,...kids)=>{const r=el('div','hzHLRow');r.append(el('span','hzHLLab',lab),...kids);return r};
 body.append(row('Voices',seg('hzHLVoices',[[1,'1 voice','Double-stops: the melody plus one harmony note'],[2,'2 voices','3-part harmony: the melody plus two harmony notes, like the close harmony of This Boy or Because']],'voices')),row('Harmony from',seg('hzHLMode',[['key','In the key','Each note gets the note a 3rd (or 4th, 5th, 6th…) away inside the key: the classic double-stop sound'],['fixed','Fixed interval','The same exact distance every time (parallel): shiny and modern'],['chord','From the chord','A note from the chord underneath each melody note, picked to move smoothly'],['counter','Counter-melody','A second line of its own: it moves when your melody holds and holds when your melody moves, mostly in the opposite direction (Scarborough Fair / Canticle)']],'mode')),
  row('Interval',seg('hzHLIvl',[['3','3rd'],['4','4th'],['5','5th'],['6','6th'],['8','Octave'],['10','10th']],'ivl'),seg('hzHLFix',[['m3','♭3'],['M3','3'],['P4','4'],['P5','5'],['m6','♭6'],['M6','6'],['P8','8']],'fix'),el('small','hzHLChordNote','Chord tones are chosen for you, closest to the last harmony note.')),
  row('Shape',seg('hzHLFix3',[['maj','Major triads','The melody is the 5th of a major triad every time'],['min','Minor triads','The melody is the 5th of a minor triad every time'],['six3','6th chords','A 4th and a 6th under every note: gliding first-inversion triads (the oldest parallel harmony there is, and a Beatles backing-vocal favourite)'],['q4','Stacked 4ths','Two 4ths under every note: open and modern'],['sus2','Sus2 shapes','A 4th and a 5th: hollow and bright'],['cl','Clusters','A 2nd and a 5th under every note: the close rub of Joni Mitchell and Radiohead']],'fix3'),el('small','hzHL3Note','Close triads from the key around every note: the classic 3-part sound.')),
  row('Chord notes',seg('hzHLPick',[['triad','Root, 3, 5','The plain notes of the chord: strong and settled'],['guide','3 & 7','The two notes that say what kind of chord it is (the 3rd and 7th): the rich, smooth shells of jazz and Burt Bacharach'],['colour','Colours','The chord’s colour notes (9, 11, 13) with a 3rd or 7th: dreamy, like Jobim, Joni Mitchell and Radiohead']],'pick')),
  row('Spacing',seg('hzHLSpace',[['close','Close','All three notes within an octave: tight, like This Boy or Because'],['open','Spread out','The middle voice moves an octave away so the three notes spread across the strings: open and ringing, like Simon & Garfunkel or fingerpicked folk']],'space')),
  row('Side',seg('hzHLDir',[['below','Below the melody'],['above','Above the melody']],'dir'),seg('hzHLSide3',[['below','Both below (melody on top)'],['around','One above, one below'],['above','Both above']],'side3'),hzChk('hzHLWide','An octave further away',h.wide,c=>set('wide',c))),
  row('Movement',hzChk('hzHLSmooth','Smooth (switch 3rds↔6ths, 4ths↔5ths to move less)',h.smooth,c=>set('smooth',c)),hzChk('hzHLHold','Hold a note while the melody moves',h.hold,c=>set('hold',c))),
  row('Leave space',hzSel('hzHLSkip',[[0,'Harmonize every note'],[.5,'Skip notes shorter than ½ beat'],[1,'Skip notes shorter than 1 beat'],[2,'Only notes of 2 beats or more']],h.skip,v=>set('skip',+v)),hzChk('hzHLPass','Skip passing notes',h.skipPass,c=>set('skipPass',c))));
 const acts=el('div','hzHLActs');acts.append(btn('Add to the selected notes','btn small primary',()=>hzAddHarmony('sel'),'Harmonize only the notes you’ve selected (drag a box around a phrase)'),btn('Add to the whole line','btn small',()=>hzAddHarmony('all'),'Harmonize every note'),btn('Remove','btn small',()=>hzRemoveHarmony(hzSelNotes().length?'sel':'all'),'Remove the harmony notes (from the selection, or everywhere)'),btn('⇄ Other position','btn small',hzOtherPosition,'Same notes, another place on the neck (for the selected double-stop)'));
 const lk=hzChk('hzLock','🔒 Lock my line',hz.lock,c=>{hz.lock=c;hzSay(c?'Your line is locked: the melody can’t be moved or changed, but harmony notes and techniques still can.':'Your line is unlocked.');hzRenderTL()});acts.append(lk);
 body.append(acts,el('p','hzHLTip','Tip: select a phrase first (drag a box on the tab) to harmonize just that part. Harmony notes are the light boxes; click one to move it, stretch it, or delete it. Notes already ringing count as the second note.'));d.append(body);
 const tools=$('hzNoteTools');tools.after(d);hzHLSync();return d}
function hzHLSync(){const h=hzHL();const on=(id,v)=>{const g=$(id);if(g)g.querySelectorAll('.hzSegBtn').forEach(b=>{b.classList.toggle('on',b.dataset.v===String(v));b.setAttribute('aria-pressed',String(b.dataset.v===String(v)))})};on('hzHLMode',h.mode);on('hzHLIvl',h.ivl);on('hzHLFix',h.fix);on('hzHLDir',h.dir);on('hzHLVoices',h.voices);on('hzHLSide3',h.side3);on('hzHLFix3',h.fix3);on('hzHLSpace',h.space);on('hzHLPick',h.pick);const pkr=$('hzHLPick')&&$('hzHLPick').closest('.hzHLRow');if(pkr)pkr.hidden=!(h.voices===2&&h.mode==='chord');const spr=$('hzHLSpace')&&$('hzHLSpace').closest('.hzHLRow');if(spr)spr.hidden=h.voices!==2;const two=h.voices===2,sh=(id,v)=>{const g=$(id);if(g)g.hidden=!v};sh('hzHLDir',!two);sh('hzHLSide3',two);sh('hzHLFix3',two&&h.mode==='fixed');const n3=document.querySelector('#hzHL .hzHL3Note');if(n3){n3.hidden=!(two&&h.mode==='key');n3.textContent=h.space==='open'?'Triads from the key around every note, spread across the strings so they ring.':'Close triads from the key around every note: the classic 3-part sound.'}const fr=$('hzHLFix3')&&$('hzHLFix3').closest('.hzHLRow');if(fr)fr.hidden=!two||h.mode==='chord';const wd=$('hzHLWide');if(wd)wd.closest('label').hidden=two;const mvr=$('hzHLHold')&&$('hzHLHold').closest('.hzHLRow');if(mvr)mvr.hidden=two;const cb=document.querySelector('#hzHLMode .hzSegBtn[data-v="counter"]');if(cb)cb.hidden=two;if(two&&h.mode==='counter'){h.mode='key';hzHLSave();on('hzHLMode','key')}const ctr=h.mode==='counter'&&!two;const ivr2=$('hzHLIvl')&&$('hzHLIvl').closest('.hzHLRow');if(ctr&&ivr2)ivr2.hidden=true;if(ctr&&mvr)mvr.hidden=true;
 const iv=$('hzHLIvl'),fx=$('hzHLFix'),cn=document.querySelector('#hzHL .hzHLChordNote');if(iv)iv.hidden=h.mode!=='key'||two;if(fx)fx.hidden=h.mode!=='fixed'||two;const ivr=iv&&iv.closest('.hzHLRow');if(ivr)ivr.hidden=two&&h.mode!=='chord'?true:false;if(cn)cn.hidden=h.mode!=='chord';const sm=$('hzHLSmooth');if(sm)sm.closest('label').hidden=h.mode!=='key';const lk=$('hzLock');if(lk)lk.checked=!!hz.lock}
/* ===== 3-part harmony: the melody plus two voices (close harmony, parallel shapes, or from the chord) ===== */
const HZ_FIX3={maj:[-3,-7],min:[-4,-7],six3:[-5,-9],q4:[-5,-10],sus2:[-5,-7],cl:[-2,-7]};
function hzTriadOptions(i,n){const h=hzHL(),base=hzTriadOptionsBase(i,n);if(h.space!=='open')return base;const m=n.m;
 return base.map(o=>{const v=o.v.slice().sort((a,b)=>a-b);let w;if(h.side3==='above')w=[v[0],v[1]+12];else if(h.side3==='around')w=[v[0]-12,v[1]];else w=[v[1]-12,v[0]];return {...o,v:w.sort((a,b)=>a-b)}}).filter(o=>o.v.every(p=>Math.abs(p-m)<=24))}
/* 3-part from the chord: guide tones (3 & 7) or colour notes (9, 11, 13) under the melody */
function hzPickNotes(ch,pcs,mpc,pick){const iv=p=>mod(p-ch.r),has=x=>pcs.some(p=>iv(p)===x),pcOf=x=>mod(ch.r+x);const q=ch.q;
 const third=has(4)?4:has(3)?3:has(5)?5:has(2)?2:null,sev=has(10)?10:has(11)?11:has(9)?9:null;
 const dom=['7','9','11','13','7b9','7#9','7sus4','7#5'].includes(q),min=/^m(?!aj)/.test(q)||q==='min',dim=/dim|b5/.test(q)||q==='aug';
 const ten=dim?[]:dom?[2,9,6]:min?[2,5]:[2,9,6];const okT=x=>ten.includes(x)&&mod(pcOf(x)-mpc)!==1&&mod(mpc-pcOf(x))!==1;
 const pickFrom=(list)=>{const o=[];for(const x of list){if(x==null)continue;const p=pcOf(x);if(p!==mpc&&!o.includes(p)&&mod(p-mpc)!==1&&mod(mpc-p)!==1)o.push(p);if(o.length===2)break}return o.length===2?o:null};
 if(pick==='guide')return pickFrom([third,sev,7,0]);
 return pickFrom([...ten.filter(okT),third,sev])}
function hzTriadOptionsBase(i,n){const h=hzHL(),m=n.m,mpc=mod(m),out=[];const place=(pcs)=>{const others=pcs.filter(p=>p!==mpc);if(others.length<2)return;const [a,b]=others;
  const below=p=>{let x=m-1;while(mod(x)!==p)x--;return x},above=p=>{let x=m+1;while(mod(x)!==p)x++;return x};
  if(h.side3==='below'){const xa=below(a),xb=below(b);const lo=Math.min(xa,xb),hi=Math.max(xa,xb);out.push([lo,hi])}
  else if(h.side3==='above'){const xa=above(a),xb=above(b);out.push([Math.min(xa,xb),Math.max(xa,xb)])}
  else{out.push([below(a),above(b)]);out.push([below(b),above(a)])}};
 if(h.mode==='fixed'){const iv=HZ_FIX3[h.fix3]||HZ_FIX3.maj;const d=h.side3==='above'?-1:1;out.push(iv.map(x=>m+x*d).sort((p,q)=>p-q));return out.map(v=>({v,fit:0}))}
 const ch=h.mode==='chord'?hzChordOfNote(i):null,A=window.GuitarLabArrange;
 if(ch&&A&&h.pick!=='triad'&&h.voices===2){const pcs=A.chordPcs(ch);const g=hzPickNotes(ch,pcs,mpc,h.pick);if(g){place([mpc,...g]);if(out.length)return out.map(v=>({v,fit:2}))}}
 if(ch&&A){const pcs=A.chordPcs(ch);if(pcs.includes(mpc)){const tri=[mpc];const pref=[...pcs].sort((p,q)=>{const r=x=>mod(x-ch.r);const rank={0:0,3:1,4:1,7:2,10:3,11:3,9:3,2:4,5:4}; return (rank[r(p)]??5)-(rank[r(q)]??5)});for(const p of pref){if(tri.length>=3)break;if(!tri.includes(p))tri.push(p)}place(tri);if(pcs.length>3){const alt=[mpc,...pcs.filter(p=>p!==mpc&&p!==ch.r)].slice(0,3);place(alt)}return out.map(v=>({v,fit:2}))}}
 // close triads from the key that contain the melody note
 const sc=hzScalePcs(),{K}=hzKey(),chNow=hzChordOfNote(i),cp=chNow&&A?A.chordPcs(chNow):null;
 sc.forEach(r=>{const idx=sc.indexOf(r),tri=[r,sc[(idx+2)%7],sc[(idx+4)%7]];if(!tri.includes(mpc))return;const before=out.length;place(tri);const dim=mod(tri[1]-r)===3&&mod(tri[2]-r)===6;for(let k=before;k<out.length;k++)out[k]={v:out[k],fit:(cp?tri.filter(p=>cp.includes(p)).length:0)-(dim?1.5:0)+(r===K?.3:0)}});
 return out.map(o=>o.v?o:{v:o,fit:0})}
function hzTrioSpots(m,hs,fixedMel){const pts=[m,...hs].map((p,k)=>({p,k})).sort((a,b)=>a.p-b.p);const out=[];
 const rec=(j,used,acc)=>{if(j===pts.length){const fr=acc.map(x=>x.f).filter(f=>f>0),span=fr.length>1?Math.max(...fr)-Math.min(...fr):0;if(span>4)return;const strs=acc.map(x=>x.s);let gaps=0;for(let q=1;q<strs.length;q++)gaps+=strs[q]-strs[q-1]-1;const mel=acc.find(x=>x.k===0);out.push({acc:acc.slice(),cost:gaps*1.5+span*.6+(Math.max(...acc.map(x=>x.f))>12?2:0)-acc.filter(x=>x.f===0).length*.3,mel});return}
  const lastS=acc.length?acc.at(-1).s:-1;for(let s=lastS+1;s<6;s++){const f=pts[j].p-T[s];if(f<0||f>20)continue;if(pts[j].k===0&&fixedMel&&(s!==fixedMel.s))continue;acc.push({s,f,k:pts[j].k,p:pts[j].p});rec(j+1,used,acc);acc.pop()}};
 rec(0,null,[]);return out.sort((a,b)=>a.cost-b.cost)}
function hzAddHarmony3(scope){const h=hzHL(),sel=hzSelNotes(),tm=hzTiming(),targets=new Set(scope==='sel'&&sel.length?sel:hz.notes);if(!hz.notes.length){hzSay('Add a melody first.');return}
 if(h.mode==='chord'&&!curOpt())hzCompute();hzSnapshot();let added=0,skipped=0,moved=0,ring=0,prev=null;const why={};
 tm.forEach(o=>{const n=o.n,i=o.i;if(!targets.has(n)){prev=null;return}n.with=(n.with||[]).filter(e=>!e.gen);if(!n.with.length)delete n.with;
  const x=n.x||{};if(x.dead||x.perc||x.harm){skipped++;why.muted=1;prev=null;return}if(n.len<h.skip-1e-6){skipped++;why.short=1;prev=null;return}
  if(h.skipPass){const ch=hzChordOfNote(i),A=window.GuitarLabArrange;if(ch&&A&&!A.chordPcs(ch).includes(mod(n.m))){skipped++;why.pass=1;prev=null;return}}
  if(hzW(n)){skipped++;why.own=1;prev=null;return}if(hzRingAt(o.t).filter(r=>r.s!==n.s).length){ring++;prev=null;return}
  const opts=hzTriadOptions(i,n).filter(o2=>o2.v.every(p=>p>=T[0]&&p<=T[5]+20&&Math.abs(p-n.m)%12!==0));if(!opts.length){skipped++;why.none=1;prev=null;return}
  const fixedMel=hzJoined(i)||hz.lock?{s:n.s,f:n.f}:null;let best=null;
  for(const o2 of opts){const sp=hzTrioSpots(n.m,o2.v,fixedMel);if(!sp.length)continue;const keep=sp.find(q=>q.mel.s===n.s);const pick=keep&&keep.cost<=sp[0].cost+2.5?keep:sp[0];
   const lead=prev?o2.v.reduce((a,p,k)=>a+Math.min(7,Math.abs(p-prev.v[k])),0):0;const par=prev&&prev.v.every((p,k)=>o2.v[k]-p===n.m-prev.m)&&h.mode!=='fixed'?.4:0;
   const c=lead*.45+pick.cost*.5-o2.fit*1.2+(pick.mel.s!==n.s?3:0)+par;if(!best||c<best.c)best={c,v:o2.v,sp:pick}}
  if(!best){skipped++;why.reach=1;prev=null;return}if(best.sp.mel.s!==n.s){n.s=best.sp.mel.s;n.f=best.sp.mel.f;moved++}
  const es=best.sp.acc.filter(q=>q.k!==0).map(q=>({s:q.s,f:q.f,m:q.p,len:n.len,gen:true}));n.with=[...(n.with||[]),...es];added++;prev={v:best.v,m:n.m}});
 hzChanged();const notes=[];if(why.own)notes.push('notes that already have notes with them were left as they are');if(ring)notes.push(`${ring} note${ring>1?'s':''} already had a note ringing under ${ring>1?'them':'it'}`);if(why.short)notes.push('short notes were skipped');if(why.pass)notes.push('passing notes were skipped');if(why.muted)notes.push('muted notes and harmonics were skipped');if(why.reach)notes.push('some chords couldn’t be reached comfortably');
 const side={below:'under',around:'around',above:'over'}[h.side3];hzSay(`3-part harmony: ${added} note${added===1?'':'s'} now have two voices ${side} the melody${moved?`, ${moved} melody note${moved>1?'s':''} moved to another string (same pitch) so the shape fits your hand`:''}.${notes.length?' '+notes.join('; ')+'.':''} Click any harmony note to change it, or Remove to clear them.`)}

/* ===== Counter-melody: its own line, moving against yours (Simon & Garfunkel's Canticle, Beatles backing lines) ===== */
function hzAddCounter(scope){const h=hzHL(),sel=hzSelNotes(),tm=hzTiming(),targets=new Set(scope==='sel'&&sel.length?sel:hz.notes);if(!hz.notes.length){hzSay('Add a melody first.');return}
 if(!curOpt())hzCompute();hzSnapshot();const A=window.GuitarLabArrange,d=h.dir==='above'?1:-1;let added=0,held=0,skipped=0,cur=null,pm=null;
 const OKI=new Set([3,4,8,9,15,16,20,21]),FINE=new Set([5,7,12,19]);
 tm.forEach((o,k)=>{const n=o.n,i=o.i;if(!targets.has(n)){cur=null;pm=null;return}n.with=(n.with||[]).filter(e=>!e.gen);if(!n.with.length)delete n.with;
  const x=n.x||{};if(x.dead||x.perc||x.harm||hzW(n)){skipped++;cur=null;pm=n.m;return}if(hzRingAt(o.t).filter(r=>r.s!==n.s&&!(cur&&r.e===cur.e)).length){skipped++;cur=null;pm=n.m;return}
  const ch=hzChordOfNote(i),pcs=ch&&A?A.chordPcs(ch):hzScalePcs(),mv=pm==null?0:n.m-pm;
  // hold: the melody moves (by step, quickly) and the held note still sounds good against it
  if(cur&&cur.e.s!==n.s&&mv!==0&&Math.abs(mv)<=2&&n.len<=1.5){const iv=Math.abs(n.m-cur.p);const fr=[cur.e.f,n.f].filter(f=>f>0),span=fr.length>1?Math.max(...fr)-Math.min(...fr):0;if((OKI.has(iv)||FINE.has(iv))&&iv%12!==0&&span<=4&&(d<0?cur.p<n.m:cur.p>n.m)){cur.e.len=+(o.t+n.len-cur.t).toFixed(4);held++;pm=n.m;return}}
  const cands=[],SC=hzScalePcs();for(let q=n.m+d*3;Math.abs(q-n.m)<=17;q+=d){if(!pcs.includes(mod(q))&&!(SC.includes(mod(q))&&n.len<=1))continue;const iv=Math.abs(q-n.m);if(!(OKI.has(iv)||FINE.has(iv))||iv%12===0)continue;cands.push(q)}
  let best=null;for(const q of cands){const sp=hzPairSpots(n.m,q,hzJoined(i)||hz.lock?{s:n.s,f:n.f}:null);if(!sp.length)continue;const keep=sp.find(z=>z.ms===n.s);const pick=keep&&keep.cost<=sp[0].cost+2.5?keep:sp[0];
   let c=pick.cost*.4+(pick.ms!==n.s?3:0);if(cur){const step=q-cur.p;c+=Math.abs(step)>5?2.5+Math.abs(step)*.2:Math.abs(step)*.25;if(step===0)c+=mv===0?2.6:1.4;if(mv&&step&&Math.sign(step)===-Math.sign(mv))c-=2.6;if(!mv&&step&&Math.abs(step)<=2)c-=.8;if(mv&&step&&Math.sign(step)===Math.sign(mv)&&FINE.has(Math.abs(q-n.m))&&FINE.has(Math.abs(cur.p-pm)))c+=3}
   {const iv=Math.abs(q-n.m);if([8,9,15,16].includes(iv))c-=1.1;else if(OKI.has(iv))c-=.2}if(!pcs.includes(mod(q)))c+=.9;if(!best||c<best.c)best={c,q,sp:pick}}
  if(!best){skipped++;cur=null;pm=n.m;return}if(best.sp.ms!==n.s){n.s=best.sp.ms;n.f=best.sp.mf}
  const e={s:best.sp.hs,f:best.sp.hf,m:best.q,len:n.len,gen:true};n.with=[...(n.with||[]),e];added++;cur={e,p:best.q,t:o.t};pm=n.m});
 hzChanged();hzSay(`Counter-melody: ${added} note${added===1?'':'s'}, ${held} held while your melody moves. It moves mostly against your line; click any of its notes to change it, or Remove to clear it.`)}

/* ===== Ideas: rhythm-first writing, versions, variations, motifs, lead-to suggestions, fingering, backing track, hum it ===== */
const HZ_ID_GROUPS=[['Get it in',['hum','rhythm','back']],['Grow it',['var','motif','lead']],['Make it easy',['fing','ver']]];
const HZ_ID_TABS=[['rhythm','Rhythm first'],['ver','Versions'],['var','Variations'],['motif','Motif'],['lead','Lead to a note'],['fing','Fingering'],['back','Backing track'],['hum','Hum it']];
const HZ_ID_ASK={hum:['I can sing it','Sing or hum it and the notes appear.'],rhythm:['I hear the rhythm','Tap the rhythm, then pick the notes.'],back:['I have a recording of my song','Write your line over it, in time.'],var:['My phrase sounds samey','Get 4 fresh versions of it.'],motif:['I have a short idea','Grow it into a whole phrase.'],lead:['I know where I want to land','A few ways to get to that note.'],fing:['It’s awkward to play','Same notes, easier places on the neck.'],ver:['I want to compare takes','Save versions and flip between them.']};
function hzIdeasCard(){let d=$('hzIdeas');if(d)return d;d=document.createElement('details');d.className='hzHL hzIdeas';d.id='hzIdeas';const sm=document.createElement('summary');sm.innerHTML='<b>Write & develop</b><span>Get a melody in, grow it, and make it easy to play</span>';d.append(sm);
 const body=el('div','hzHLBody');const tabs=el('div','hzIdGroups');tabs.id='hzIdTabs';const pane=el('div','hzIdPane');pane.id='hzIdPane';const T2=Object.fromEntries(HZ_ID_TABS);
 HZ_ID_GROUPS.forEach(([g,ks])=>{const grp=el('div','hzIdGroup');grp.append(el('small','hzIdGLab',g));const row=el('div','hzTechTabs');ks.filter(k=>hzIdFns()[k]).forEach(k=>{const b=btn('','hzTechTab',()=>{hz.idTab=k;hzIdeasRender()},HZ_ID_ASK[k]?HZ_ID_ASK[k][1]:T2[k]);b.dataset.k=k;b.innerHTML=`<span>${T2[k]}</span><i></i>`;row.append(b)});grp.append(row);tabs.append(grp)});body.append(tabs,pane);d.append(body);
 d.addEventListener('toggle',()=>{if(d.open)hzIdeasRender()});const nk=$('hzNeck')&&$('hzNeck').closest('.hzNeckWrap'),hl=$('hzHL');(nk||hl||$('hzNoteTools')).after(d);setTimeout(()=>{try{hzBkRestore()}catch(e){}},400);return d}
function hzIdPicker(pane){pane.append(el('p','hzIdQ','What do you want to do?'));const g=el('div','hzIdPick');HZ_ID_GROUPS.forEach(([,ks])=>ks.filter(k=>hzIdFns()[k]).forEach(k=>{const [q,a]=HZ_ID_ASK[k],T2=Object.fromEntries(HZ_ID_TABS);const b=document.createElement('button');b.type='button';b.className='hzIdCard';b.dataset.k=k;b.innerHTML=`<b>${q}</b><span>${a}</span><small>${T2[k]} →</small>`;b.addEventListener('click',()=>{hz.idTab=k;hzIdeasRender()});g.append(b)}));pane.append(g)}
function hzIdeasRender(){const pane=$('hzIdPane');if(!pane)return;const k=hz.idTab||null;document.querySelectorAll('#hzIdTabs .hzTechTab').forEach(b=>{b.classList.toggle('on',b.dataset.k===k);b.querySelector('i').textContent=b.dataset.k==='ver'&&hzVersions().length?String(hzVersions().length):''});pane.replaceChildren();
 if(!k){hzIdPicker(pane);return}
 const f=hzIdFns()[k];if(HZ_ID_ASK[k]){const top=el('div','hzIdTop');top.append(btn('← All ideas','hzIdBack',()=>{hz.idTab=null;hzIdeasRender()},'Back to the list of ideas'),el('span','hzIdAsk',HZ_ID_ASK[k][0]));pane.append(top)}
 if(typeof f==='function')f(pane);else pane.append(el('p','hzHLTip','Coming next.'))}
function hzIdFns(){return {rhythm:hzId_rhythm,ver:hzId_ver,var:hzId_var,motif:hzId_motif,lead:hzId_lead,fing:hzId_fing,back:hzId_back,hum:hzId_hum}}
const hzRow=(lab,...kids)=>{const r=el('div','hzHLRow');r.append(el('span','hzHLLab',lab),...kids);return r};
const hzP=t=>el('p','hzHLTip',t);
/* ---------- rhythm first ---------- */
function hzId_rhythm(p){const v=hzView();hz.tapOpt=hz.tapOpt||{grid:'0.25',into:'end'};const o=hz.tapOpt;
 p.append(hzP('Tap the rhythm first (Space, any key, or the pad below), then fill in the pitches by tapping the neck. Hold a tap to make a longer note.'),
  hzRow('Snap taps to',hzSel('hzTapGrid',[['0.5','⅛ notes'],['0.25','16th notes'],['t8','8th triplets'],['off','No snap (exactly as tapped)']],o.grid,x=>{o.grid=x},'Where tapped notes land'),hzSel('hzTapInto',[['end','Add after my line'],['cursor','Add at the cursor'],['replace','Replace my line']],o.into,x=>{o.into=x},'Where the tapped rhythm goes')));
 const pad=el('button','hzTapPad',hz.tapRec?'Tap here (or Space)…':'● Start tapping');pad.type='button';pad.id='hzTapPad';pad.addEventListener('pointerdown',e=>{e.preventDefault();if(!hz.tapRec){hzTapStart();return}hzTapDown()});pad.addEventListener('pointerup',()=>hzTapUp());pad.addEventListener('pointercancel',()=>hzTapUp());
 const stop=btn('■ Done','btn small',()=>hzTapStop(),'Finish and fill in the pitches');stop.id='hzTapStop';stop.hidden=!hz.tapRec;p.append(el('div','hzHLActs',''));p.lastChild.append(pad,stop);
 const fill=el('div','hzHLActs');fill.append(btn(hz.fill?'✓ Stop filling':'Fill pitches','btn small'+(hz.fill?' primary':''),()=>hzFillToggle(),'Tap the neck to give each “?” note its pitch, in order'),btn('Copy the rhythm','btn small',hzRhythmCopy,'Copy the timing of the selected notes'),btn('Put it on the selected notes','btn small',hzRhythmOnto,'Give the selected notes the copied rhythm (their pitches stay)'),btn('Add it as new notes','btn small',hzRhythmAsNew,'Add the copied rhythm at the cursor as “?” notes to fill in'));p.append(fill);
 p.append(hzP(hz.rclip?`Copied rhythm: ${hz.rclip.length} notes over ${hzLenLabel(+hz.rclipLen.toFixed(3))} beats.`:'Copy a rhythm: select some notes (drag a box), then “Copy the rhythm”.'))}
async function hzTapStart(){stopAll();const ctx=await ready($('hzStatus'));if(!ctx)return;const bpm=hzBpmNow(),beat=60/bpm,bar=hzBarLen(),bt=hzBeatLen();const t0=ctx.currentTime+.15+bar*beat;
 for(let q=0;q<bar+16*bar;q+=bt){const at=ctx.currentTime+.15+q*beat,acc=Math.abs((q/bar)-Math.round(q/bar))<1e-6;if(window.GuitarLabMetroClick)window.GuitarLabMetroClick(at,acc?'accent':'beat');else if(C.tick)C.tick(at,acc)}
 hz.tapRec={ctx,t0,beat,taps:[],down:null,max:t0+16*bar*beat};hzSay(`Count-in… then tap the rhythm (Space or the pad). Up to 16 bars. Press Done (or Esc) when you’re finished.`);hzIdeasRender();
 hz.tapKey=e=>{if(!hz.tapRec)return;if(e.key==='Escape'){e.preventDefault();hzTapStop();return}if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.key==='Tab')return;e.preventDefault();if(e.type==='keydown')hzTapDown();else hzTapUp()};
 document.addEventListener('keydown',hz.tapKey,true);document.addEventListener('keyup',hz.tapKey,true);hz.tapTimer=setInterval(()=>{if(hz.tapRec&&hz.tapRec.ctx.currentTime>hz.tapRec.max)hzTapStop()},250)}
function hzTapDown(){const r=hz.tapRec;if(!r)return;const now=r.ctx.currentTime;if(now<r.t0-.25*r.beat)return;if(r.down!=null)hzTapUp();r.down={t:now};const pad=$('hzTapPad');if(pad)pad.classList.add('on');if(C.pluck){const x=C.pluck(tonicBase(hzKey().K)+12,now+.005,.18,.25);if(x)srcs.push(x)}}
function hzTapUp(){const r=hz.tapRec;if(!r||!r.down)return;const now=r.ctx.currentTime;r.taps.push({a:r.down.t,b:Math.max(r.down.t+.05,now)});r.down=null;const pad=$('hzTapPad');if(pad)pad.classList.remove('on');hzPosNote(`${r.taps.length} taps`)}
function hzTapStop(){const r=hz.tapRec;if(!r)return;if(r.down)hzTapUp();hz.tapRec=null;clearInterval(hz.tapTimer);document.removeEventListener('keydown',hz.tapKey,true);document.removeEventListener('keyup',hz.tapKey,true);stopAllOld();
 if(!r.taps.length){hzSay('No taps recorded.');hzIdeasRender();return}const o=hz.tapOpt,g=o.grid==='off'?0:o.grid==='t8'?1/3:+o.grid,q=x=>g?Math.round(x/g)*g:Math.round(x*96)/96;
 let ev=r.taps.map(t=>({t:q((t.a-r.t0)/r.beat),d:Math.max(g||1/16,q((t.b-t.a)/r.beat))})).filter(e=>e.t>=-.01);ev.forEach(e=>{e.t=Math.max(0,+e.t.toFixed(4))});const seen=new Set();ev=ev.filter(e=>{const k=Math.round(e.t*1e4);if(seen.has(k))return false;seen.add(k);return true});
 for(let i=0;i<ev.length-1;i++)if(ev[i].t+ev[i].d>ev[i+1].t)ev[i].d=Math.max(g||1/16,+(ev[i+1].t-ev[i].t).toFixed(4));if(!ev.length){hzSay('Those taps were all in the count-in.');hzIdeasRender();return}
 if(hzLockBlock())return;hzSnapshot();const {K}=hzKey(),list=o.into==='replace'?[]:hzTiming(),start=o.into==='replace'?0:o.into==='cursor'?hzCursor().t:Math.ceil(hzEndBeat()/hzBarLen())*hzBarLen(),ev0=ev[0].t,base=hz.notes.length?hz.notes.at(-1).m:tonicBase(K),added=[];
 const shift=o.into==='replace'?0:start-Math.floor(ev0/hzBarLen())*hzBarLen();if(o.into!=='replace'&&list.some(x=>x.t>=start-1e-6)){const L=ev.at(-1).t+ev.at(-1).d-ev0+(ev0-Math.floor(ev0/hzBarLen())*hzBarLen());list.forEach(x=>{if(x.t>=start-1e-6)x.t=+(x.t+L).toFixed(4)})}
 ev.forEach(e=>{const p=hzPos(base,5,4)||{s:4,f:base-T[4]};const n={m:base,len:e.d,chord:false,s:p.s,f:p.f,ph:true};list.push({n,t:+(e.t+shift).toFixed(4)});added.push(n)});
 hzWriteTimeline(list);hzSelectOnly(null);hz.fill=true;hzChanged();hzIdeasRender();hzSay(`Got ${added.length} notes of rhythm (the “?” boxes). Now tap the neck to give each one its pitch, in order${hzFillNext()?`: note ${hz.notes.indexOf(hzFillNext())+1} is first`:''}.`)}
function hzFillNext(){return hz.notes.find(n=>n.ph)||null}
function hzFillToggle(){hz.fill=!hz.fill;if(hz.fill&&!hzFillNext()){hz.fill=false;hzSay('There are no “?” notes to fill. Tap a rhythm first, or add the copied rhythm as new notes.')}else hzSay(hz.fill?'Tap the neck (or type a fret) to give each “?” note its pitch, in order.':'Stopped filling.');hzRenderMel();hzIdeasRender()}
/* called before the neck / typed fret adds a note */
function hzFillWith(s,f){if(!hz.fill)return false;const n=hzFillNext();if(!n){hz.fill=false;return false}hzSnapshot();n.m=T[s]+f;n._m=n.m;n.s=s;n.f=f;delete n.ph;hzHear(n);const nx=hzFillNext();if(!nx)hz.fill=false;hzSelectOnly(null);hzChanged();hzIdeasRender();hzSay(nx?`Note ${hz.notes.indexOf(n)+1} is ${DN(mod(n.m-hzKey().K))}. Next: note ${hz.notes.indexOf(nx)+1}.`:'All pitches filled in. Press Harmonize, or play it.');return true}
function hzRhythmCopy(){const sel=hzSelNotes();if(sel.length<1){hzSay('Select the notes whose rhythm you want (drag a box around them).');return}const tm=hzTiming(),os=sel.map(n=>tm[hz.notes.indexOf(n)]),t0=os[0].t;hz.rclip=os.map(o=>({dt:+(o.t-t0).toFixed(4),len:o.n.len}));hz.rclipLen=os.at(-1).t+os.at(-1).n.len-t0;hzIdeasRender();hzSay(`Copied the rhythm of ${sel.length} notes. Select other notes and “Put it on the selected notes”, or add it as new notes.`)}
function hzRhythmOnto(){if(!hz.rclip){hzSay('Copy a rhythm first.');return}const sel=hzSelNotes();if(!sel.length){hzSay('Select the notes that should take the rhythm.');return}if(hzLockBlock())return;hzSnapshot();const tm=hzTiming(),S=new Set(sel),t0=tm[hz.notes.indexOf(sel[0])].t,R_=hz.rclip,L=hz.rclipLen;
 const others=tm.filter(o=>!S.has(o.n)),moved=sel.map((n,k)=>{const r=R_[k%R_.length],rep=Math.floor(k/R_.length);n.len=r.len;(n.with||[]).forEach(e=>{e.len=r.len});return {n,t:+(t0+rep*L+r.dt).toFixed(4)}});const end=moved.at(-1).t+moved.at(-1).n.len,oldEnd=Math.max(...sel.map(n=>{const o=tm[hz.notes.indexOf(n)];return o.t+o.n.len}));
 others.forEach(o=>{if(o.t>=t0-1e-6&&o.t<oldEnd+1e-6&&!S.has(o.n))o.t=+(end+(o.t-t0)).toFixed(4);else if(o.t>=oldEnd-1e-6)o.t=+(o.t+(end-oldEnd)).toFixed(4)});hzWriteTimeline([...others,...moved]);hzSelectSet(sel);hzChanged();hzSay(`The ${sel.length} selected notes now have the copied rhythm (same pitches).`)}
function hzRhythmAsNew(){if(!hz.rclip){hzSay('Copy a rhythm first.');return}if(hzLockBlock())return;hzSnapshot();const t0=hzCursor().t,list=hzTiming(),L=hz.rclipLen,base=hz.notes.length?hz.notes.at(-1).m:tonicBase(hzKey().K);if(list.some(o=>o.t>=t0-1e-6&&o.t<t0+L-1e-6))list.forEach(o=>{if(o.t>=t0-1e-6)o.t=+(o.t+L).toFixed(4)});
 hz.rclip.forEach(r=>{const p=hzPos(base,5,4)||{s:4,f:base-T[4]};list.push({n:{m:base,len:r.len,chord:false,s:p.s,f:p.f,ph:true},t:+(t0+r.dt).toFixed(4)})});hzWriteTimeline(list);hz.fill=true;hzSelectOnly(null);hzChanged();hzIdeasRender();hzSay('Added the rhythm as “?” notes. Tap the neck to give each one its pitch.')}
/* ---------- versions (A/B) ---------- */
function hzVersions(){if(!hz.vers){let v=[];try{v=JSON.parse(localStorage.getItem('guitarlab-hz-versions')||'[]')||[]}catch(e){}hz.vers=Array.isArray(v)?v.filter(x=>x&&x.state).slice(0,12):[]}return hz.vers}
function hzVerSave(){try{localStorage.setItem('guitarlab-hz-versions',JSON.stringify(hz.vers))}catch(e){hzSay('Couldn’t save versions: browser storage is full.')}}
function hzVerName(i){return String.fromCharCode(65+i)}
function hzVerAdd(){const V=hzVersions();if(!hz.notes.length){hzSay('Add some notes first.');return}if(V.length>=12){hzSay('12 versions is the most. Delete one first.');return}V.push({name:`Version ${hzVerName(V.length)}`,state:hzState(),at:Date.now(),bpm:hzBpmNow()});hz.verCur=V.length-1;hzVerSave();hzIdeasRender();hzSay(`Saved as ${V.at(-1).name}. Change the line, save another, then flip between them (even while it plays).`)}
function hzVerLoad(i){const V=hzVersions(),v=V[i];if(!v)return;if(hz.verCur!=null&&V[hz.verCur]&&hz.verCur!==i&&hzState()!==V[hz.verCur].state)hz.verDirty=true;hzSnapshot();const o=JSON.parse(v.state);hz.notes=o.notes;hz.lead=o.lead||0;hz.ts=o.ts;hzSelectOnly(null);hz.prevVer=hz.verCur;hz.verCur=i;hzChanged();hzIdeasRender();hzSay(`${v.name}${hz.playing?' (still playing)':''}.`)}
function hzVerUpdate(){const V=hzVersions(),i=hz.verCur;if(i==null||!V[i]){hzVerAdd();return}V[i].state=hzState();V[i].at=Date.now();hzVerSave();hzIdeasRender();hzSay(`${V[i].name} updated with your line.`)}
function hzVerFlip(){const V=hzVersions();if(V.length<2){hzSay('Save two versions to flip between them.');return}const a=hz.verCur??V.length-1,b=hz.prevVer!=null&&hz.prevVer!==a&&V[hz.prevVer]?hz.prevVer:(a===V.length-1?V.length-2:V.length-1);hzVerLoad(b)}
function hzId_ver(p){const V=hzVersions();p.append(hzP('Keep several versions of a phrase and switch between them, even while it plays, without undoing anything.'));
 const strip=el('div','hzVerStrip');V.forEach((v,i)=>{const b=btn('','hzVerChip'+(hz.verCur===i?' on':''),()=>hzVerLoad(i),`Switch to ${v.name}`);b.innerHTML=`<b>${hzVerName(i)}</b><span>${hzEsc(v.name.replace(/^Version [A-Z]$/,''))||hzVerSummary(v)}</span>`;strip.append(b)});if(!V.length)strip.append(el('span','hzHLTip','No versions yet.'));p.append(strip);
 const a=el('div','hzHLActs');a.append(btn('+ Save as a new version','btn small primary',hzVerAdd),btn('Update the current one','btn small',hzVerUpdate,'Overwrite the version you’re on with the line as it is now'),btn('⇄ A/B flip','btn small',hzVerFlip,'Jump between the last two versions you used'),hzVerRenameBtn(V),btn('Delete','btn small',()=>{const i=hz.verCur;if(i==null||!V[i])return;V.splice(i,1);hz.verCur=null;hzVerSave();hzIdeasRender();hzSay('Version deleted (your line stays as it is).')},'Delete the current version'));p.append(a)}
function hzVerRenameBtn(V){const rb=btn('Rename','btn small',()=>{const i=hz.verCur;if(i==null||!V[i]){hzSay('Pick or save a version first.');return}const inp=document.createElement('input');inp.className='hzVerName';inp.value=V[i].name;inp.maxLength=40;inp.setAttribute('aria-label','Version name');const done=ok=>{if(inp._d)return;inp._d=1;const n=inp.value.trim();if(ok&&n&&n!==V[i].name){V[i].name=n;hzVerSave();hzSay(`Renamed to ${n}.`)}hzIdeasRender()};inp.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'){e.preventDefault();done(true)}else if(e.key==='Escape'){e.preventDefault();done(false)}});inp.addEventListener('blur',()=>done(true));rb.replaceWith(inp);inp.focus();inp.select()},'Give the current version a name');return rb}
function hzVerSummary(v){try{const o=JSON.parse(v.state),{K}=hzKey();return o.notes.slice(0,6).map(n=>DN(mod(n.m-K))).join(' ')+(o.notes.length>6?' …':'')}catch(e){return ''}}

/* ===== Variations (H10), motif development (H11), lead to a note (H12), phrase fingering (H13) ===== */
function hzRng(seed){let a=(seed>>>0)||1;return ()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hzPickR=(r,a)=>a[Math.floor(r()*a.length)];
function hzClone(o){return JSON.parse(JSON.stringify(o))}
/* the phrase to work on: the selected notes (first to last) or the whole line */
function hzPhrase(minSel){const tm=hzTiming();if(!tm.length)return null;const sel=hzSelNotes();let a=0,b=tm.length-1,whole=true;
 if(sel.length>=(minSel||2)){const ix=sel.map(n=>hz.notes.indexOf(n)).filter(i=>i>=0).sort((x,y)=>x-y);a=ix[0];b=ix.at(-1);whole=a===0&&b===tm.length-1}
 const t0=tm[a].t,t1=Math.max(...tm.slice(a,b+1).map(o=>o.t+o.n.len));
 return {a,b,t0,t1,span:+(t1-t0).toFixed(4),whole,count:b-a+1,ev:tm.slice(a,b+1).map(o=>({m:o.n.m,len:o.n.len,t:+(o.t-t0).toFixed(4),src:o.n,ph:!!o.n.ph}))}}
/* scale + chord helpers */
function hzInScale(m){return hzScalePcs().includes(mod(m))}
function hzDia(m,k){if(!k)return m;const S=hzScalePcs(),d=Math.sign(k);let x=m,n=Math.abs(k);while(n>0){x+=d;if(S.includes(mod(x)))n--}return x}
function hzDiaDist(a,b){if(a===b)return 0;const S=hzScalePcs(),d=Math.sign(b-a);let n=0;for(let x=a+d;d>0?x<=b:x>=b;x+=d)if(S.includes(mod(x)))n++;return d*n}
function hzChordPcsAt(t){if(hz.prog){const o=hzProgAt(t);if(o)return o.c.pcs.slice()}const opt=curOpt(),A=window.GuitarLabArrange,tm=hzTiming();
 if(opt&&opt.segs&&A&&tm.length){let i=tm.filter(o=>o.t<=t+1e-6).length-1;if(i<0)i=0;let si=-1;opt.segs.forEach((s,k)=>{if(s.start<=i)si=k});const sl=opt.slots&&opt.slots[si];if(sl&&sl.ch)try{return A.chordPcs(sl.ch)}catch(e){}}
 const {K,mode}=hzKey();return (mode==='minor'?[0,3,7]:[0,4,7]).map(x=>mod(K+x))}
function hzStrongAt(t){const L=hzBarLen(),q=((t%L)+L)%L;return q<1e-6||(L===4&&Math.abs(q-2)<1e-6)||(L===6&&Math.abs(q-3)<1e-6)}
function hzOnBeat(t){return Math.abs(t-Math.round(t))<1e-6}
const HZ_LO=40,HZ_HI=88;
/* make real notes from events (copying what makes sense from the source notes) and find playable positions */
function hzNotesFromEv(ev,startT){let pf=null,ps=null;return ev.map((e,k)=>{const src=e.src||{};const n=hzClone({...src,with:undefined});
  delete n.ring;if(e.m!==src.m||e.fresh){delete n.bend;delete n.bt;delete n.slin;delete n.slout;if(n.x){delete n.x.harm;delete n.x.sid;delete n.x.gf}if(src.with&&e.m-src.m!==0&&(e.m-src.m)%12===0&&!e.fresh)n.with=src.with.map(w=>({...hzClone(w),m:w.m+(e.m-src.m)}))}else if(src.with)n.with=hzClone(src.with);
  if(e.fresh){delete n.conn;delete n.tie;delete n.leg;delete n.vib;delete n.acc;n.chord=false;if(n.x){['grace','gt','tr','trf','trem','swell'].forEach(q=>delete n.x[q])}}
  if(e.len!==src.len&&n.conn==='tie')delete n.conn;
  n.m=e.m;n._m=e.m;n.len=+e.len.toFixed(4);n.gap=0;if(e.ph)n.ph=true;else delete n.ph;
  if(e.tech)Object.entries(e.tech).forEach(([k2,v])=>{if(k2==='x')n.x={...(n.x||{}),...v};else if(v==null)delete n[k2];else n[k2]=v});
  if(n.x&&!Object.keys(n.x).length)delete n.x;
  const keep=src.s!=null&&src.f!=null&&!e.fresh&&e.m===src.m&&T[src.s]+src.f===e.m;
  if(keep){n.s=src.s;n.f=src.f}else{const p=hzPos(e.m,pf,ps);if(p){n.s=p.s;n.f=p.f}}
  pf=n.f;ps=n.s;return {n,t:+(startT+e.t).toFixed(4)}}).map((o,k,arr)=>{const nx=arr[k+1];if(hzSameStr(hzConn(o.n))&&nx){const f2=nx.n.m-T[o.n.s];if(f2>=0&&f2<=20&&!nx.n.with){nx.n.s=o.n.s;nx.n.f=f2}else delete o.n.conn}return o})}
/* put new phrase notes in place of [a..b] (replace) or after it (add) */
function hzPutPhrase(P,ev,how){if(hzLockBlock())return false;hzSnapshot();const tm=hzTiming(),span=Math.max(...ev.map(e=>e.t+e.len));let list,at;
 if(how==='replace'){const keep=tm.filter((o,i)=>i<P.a||i>P.b);const d=span-P.span;keep.forEach(o=>{if(o.t>=P.t1-1e-6)o.t=+(o.t+d).toFixed(4)});at=P.t0;list=keep}
 else{at=how==='end'?Math.max(P.t1,hzEndBeat()):P.t1;list=tm.map(o=>({...o}));if(how!=='end')list.forEach(o=>{if(o.t>=at-1e-6)o.t=+(o.t+span).toFixed(4)})}
 const add=hzNotesFromEv(ev,at);hzWriteTimeline([...list,...add]);hzSelectSet(add.map(o=>o.n));hzChanged();return add.map(o=>o.n)}
/* hear a candidate in place without changing the line */
function hzAudition(P,ev,how){const keepN=hz.notes,keepL=hz.lead;try{hz.notes=hzClone(hz.notes);const tm=hzTiming(),span=Math.max(...ev.map(e=>e.t+e.len));let list,at;
  if(how==='replace'){list=tm.filter((o,i)=>i<P.a||i>P.b);const d=span-P.span;list.forEach(o=>{if(o.t>=P.t1-1e-6)o.t=+(o.t+d).toFixed(4)});at=P.t0}else{at=how==='end'?Math.max(P.t1,hzEndBeat()):P.t1;list=tm.map(o=>({...o}));if(how!=='end')list.forEach(o=>{if(o.t>=at-1e-6)o.t=+(o.t+span).toFixed(4)})}
  const add=hzNotesFromEv(ev,at);hzWriteTimeline([...list,...add]);const from=how==='replace'?P.t0:Math.max(0,how==='end'?at:P.t0);hzPlayFrom('mel',from,null,{range:[from,at+span+.05],loop:false,noCount:true})}
 catch(e){console.warn(e)}finally{hz.notes=keepN;hz.lead=keepL}}
function hzAuditionOriginal(P){hzPlayFrom('mel',P.t0,null,{range:[P.t0,P.t1+.05],loop:false,noCount:true})}
/* little picture of a phrase: faint original, candidate on top, changed notes in the accent colour */
function hzMiniRoll(ev,orig,W,H){W=W||236;H=H||62;const all=[...ev,...(orig||[])];const lo=Math.min(...all.map(e=>e.m))-1,hi=Math.max(...all.map(e=>e.m))+1,span=Math.max(...all.map(e=>e.t+e.len),.5);
 const X=t=>4+t/span*(W-8),Y=m=>H-5-(m-lo)/Math.max(1,hi-lo)*(H-12);const NS='http://www.w3.org/2000/svg',svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.setAttribute('class','hzMini');svg.setAttribute('aria-hidden','true');
 const bar=hzBarLen();for(let b=bar;b<span-1e-6;b+=bar){const l=document.createElementNS(NS,'line');l.setAttribute('x1',X(b));l.setAttribute('x2',X(b));l.setAttribute('y1',2);l.setAttribute('y2',H-2);l.setAttribute('class','mb');svg.append(l)}
 const key=e=>Math.round(e.t*1e3)+':'+e.m;const O=new Set((orig||[]).map(key));
 (orig||[]).forEach(e=>{const r=document.createElementNS(NS,'rect');r.setAttribute('x',X(e.t));r.setAttribute('y',Y(e.m)-2.5);r.setAttribute('width',Math.max(3,X(e.t+e.len)-X(e.t)-1.5));r.setAttribute('height',5);r.setAttribute('rx',2);r.setAttribute('class','mo');svg.append(r)});
 ev.forEach(e=>{const r=document.createElementNS(NS,'rect');r.setAttribute('x',X(e.t));r.setAttribute('y',Y(e.m)-3);r.setAttribute('width',Math.max(3,X(e.t+e.len)-X(e.t)-1.5));r.setAttribute('height',6);r.setAttribute('rx',2.5);r.setAttribute('class',orig&&!O.has(key(e))?'mn ch':'mn');svg.append(r)});return svg}
function hzCards(p,cands,o){const g=el('div','hzGal');cands.forEach((c,k)=>{const card=el('div','hzGalCard');const top=el('div','hzGalTop');top.append(el('b','',c.name||`Option ${k+1}`),el('span','hzGalMeta',c.meta||''));card.append(top,hzMiniRoll(c.ev,o.orig),el('p','hzGalTags',c.tags&&c.tags.length?c.tags.join(' · '):(c.desc||'')));
  const a=el('div','hzGalActs');a.append(btn('▶ Hear','btn small',()=>o.hear(c),'Hear it in place (your line doesn’t change)'));(o.acts||[]).forEach(([lab,fn,tip,primary])=>a.append(btn(lab,'btn small'+(primary?' primary':''),()=>fn(c),tip)));card.append(a);g.append(card)});p.append(g)}
/* ---------- H10 variations ---------- */
const HZ_VAR_KINDS=[['rhythm','Rhythm'],['pitch','Pitches'],['end','Ending'],['orn','Ornaments'],['reg','Register']];
function hzVOpt(){if(!hz.vOpt){let o=null;try{o=JSON.parse(localStorage.getItem('guitarlab-hz-vary')||'null')}catch(e){}hz.vOpt=Object.assign({kinds:['rhythm','pitch'],amt:'medium',keepFirst:true,keepLast:true,beats:true},o||{})}return hz.vOpt}
function hzVOptSave(){try{localStorage.setItem('guitarlab-hz-vary',JSON.stringify(hz.vOpt))}catch(e){}}
const hzContig=(a,b)=>a&&b&&Math.abs(a.t+a.len-b.t)<1e-4;
function hzFreeIdx(ev,o,P,{end,strongOK=true}={}){return ev.map((e,i)=>i).filter(i=>{if(o.keepFirst&&i===0)return false;if(o.keepLast&&!end&&i===ev.length-1)return false;if(!strongOK&&o.beats&&hzStrongAt(P.t0+ev[i].t))return false;return true})}
const HZ_VOPS={
 rhythm:[
  (ev,P,o,r)=>{const c=ev.map((e,i)=>i).filter(i=>ev[i+1]&&hzContig(ev[i],ev[i+1])&&Math.abs(ev[i].len-ev[i+1].len)>1e-4);if(!c.length)return null;const i=hzPickR(r,c);const a=ev[i],b=ev[i+1];const la=b.len,lb=a.len;a.len=la;b.t=+(a.t+la).toFixed(4);b.len=lb;return {ev,tag:'Long and short swapped'}},
  (ev,P,o,r)=>{const c=ev.map((e,i)=>i).filter(i=>ev[i+1]&&hzContig(ev[i],ev[i+1])&&Math.abs(ev[i].len-ev[i+1].len)<1e-4&&ev[i].len>=.5);if(!c.length)return null;const i=hzPickR(r,c),L=ev[i].len;ev[i].len=+(L*1.5).toFixed(4);ev[i+1].t=+(ev[i+1].t+L*.5).toFixed(4);ev[i+1].len=+(L*.5).toFixed(4);return {ev,tag:'Dotted rhythm'}},
  (ev,P,o,r)=>{const c=ev.map((e,i)=>i).filter(i=>ev[i].len>=.5&&!(o.keepLast&&i===ev.length-1&&ev[i].len<1));if(!c.length)return null;c.sort((x,y)=>ev[y].len-ev[x].len);const i=r()<.6?c[0]:hzPickR(r,c),e=ev[i],h=+(e.len/2).toFixed(4);const nx=ev[i+1];let m2=e.m;if(r()<.55&&nx&&nx.m!==e.m)m2=hzDia(e.m,Math.sign(nx.m-e.m));e.len=h;ev.splice(i+1,0,{m:m2,len:h,t:+(e.t+h).toFixed(4),src:e.src,fresh:true});return {ev,tag:m2===e.m?'Repeated note':'Split into two notes'}},
  (ev,P,o,r)=>{if(ev.length<4)return null;const c=ev.map((e,i)=>i).filter(i=>ev[i+1]&&hzContig(ev[i],ev[i+1])&&!(o.keepLast&&i+1===ev.length-1)&&!(o.keepFirst&&i===0&&false));if(!c.length)return null;const i=hzPickR(r,c);ev[i].len=+(ev[i].len+ev[i+1].len).toFixed(4);ev.splice(i+1,1);return {ev,tag:'Fewer notes'}},
  (ev,P,o,r)=>{const c=ev.map((e,i)=>i).filter(i=>i>0&&hzOnBeat(P.t0+ev[i].t)&&hzContig(ev[i-1],ev[i])&&ev[i-1].len>=.75);if(!c.length)return null;const i=hzPickR(r,c),s=ev[i-1].len>=1?.5:.25;ev[i-1].len=+(ev[i-1].len-s).toFixed(4);ev[i].t=+(ev[i].t-s).toFixed(4);ev[i].len=+(ev[i].len+s).toFixed(4);return {ev,tag:'Pushed ahead of the beat'}},
  (ev,P,o,r)=>{const c=ev.map((e,i)=>i).filter(i=>i<ev.length-1&&ev[i].len>=1);if(!c.length)return null;const i=hzPickR(r,c);ev[i].len=+(ev[i].len/2).toFixed(4);return {ev,tag:'A breath (short rest)'}}],
 pitch:[
  (ev,P,o,r)=>{const c=hzFreeIdx(ev,o,P,{strongOK:false});if(!c.length)return null;const i=hzPickR(r,c),e=ev[i];const d=r()<.5?1:-1;e.m=hzDia(e.m,d);return {ev,tag:'Neighbour notes'}},
  (ev,P,o,r)=>{const c=ev.map((e,i)=>i).filter(i=>ev[i+1]&&hzContig(ev[i],ev[i+1])&&ev[i].len>=.5&&Math.abs(hzDiaDist(ev[i].m,ev[i+1].m))===2);if(!c.length)return null;const i=hzPickR(r,c),e=ev[i],h=+(e.len/2).toFixed(4);e.len=h;ev.splice(i+1,0,{m:hzDia(e.m,Math.sign(ev[i+1].m-e.m)),len:h,t:+(e.t+h).toFixed(4),src:e.src,fresh:true});return {ev,tag:'Passing notes'}},
  (ev,P,o,r)=>{const c=hzFreeIdx(ev,o,P).filter(i=>hzStrongAt(P.t0+ev[i].t)||ev[i].len>=1);if(!c.length)return null;const i=hzPickR(r,c),e=ev[i],pcs=hzChordPcsAt(P.t0+e.t);const opts=[];for(let d=-7;d<=7;d++)if(d&&pcs.includes(mod(e.m+d)))opts.push(e.m+d);if(!opts.length)return null;opts.sort((a,b)=>Math.abs(a-e.m)-Math.abs(b-e.m));e.m=opts[r()<.7?0:Math.min(1,opts.length-1)];return {ev,tag:'Other chord tones'}},
  (ev,P,o,r)=>{const n=ev.length;if(n<3)return null;const w=Math.min(n-1,2+Math.floor(r()*3)),lo=o.keepFirst?1:0,hi=n-(o.keepLast?1:0)-w;if(hi<lo)return null;const s=lo+Math.floor(r()*(hi-lo+1)),d=r()<.5?1:-1;for(let k=s;k<s+w;k++)ev[k].m=hzDia(ev[k].m,d);return {ev,tag:d>0?'Part moved up a step':'Part moved down a step'}},
  (ev,P,o,r)=>{const n=ev.length;if(n<3)return null;const w=Math.min(n-(o.keepFirst?1:0)-(o.keepLast?1:0),3+Math.floor(r()*3));if(w<2)return null;const lo=o.keepFirst?1:0,hi=n-(o.keepLast?1:0)-w;if(hi<lo)return null;const s=lo+Math.floor(r()*(hi-lo+1)),piv=ev[s].m;for(let k=s+1;k<s+w;k++)ev[k].m=hzDia(piv,-hzDiaDist(piv,ev[k].m));return {ev,tag:'Contour turned upside down'}},
  (ev,P,o,r)=>{const c=hzFreeIdx(ev,o,P).filter(i=>i>0&&i<ev.length-1);if(!c.length)return null;const i=hzPickR(r,c),e=ev[i],d=e.m+12<=HZ_HI&&(r()<.5||e.m-12<HZ_LO)?12:-12;if(e.m+d<HZ_LO||e.m+d>HZ_HI)return null;e.m+=d;return {ev,tag:'Octave jump'}}],
 end:[
  (ev,P,o,r)=>{const e=ev.at(-1),pcs=hzChordPcsAt(P.t0+e.t),{K}=hzKey();const opts=[];for(let d=-7;d<=7;d++)if(d&&pcs.includes(mod(e.m+d)))opts.push(e.m+d);if(!opts.length)return null;opts.sort((a,b)=>(mod(a-K)===0?-3:0)+Math.abs(a-e.m)-((mod(b-K)===0?-3:0)+Math.abs(b-e.m)));e.m=opts[r()<.6?0:Math.min(1,opts.length-1)];return {ev,tag:`Ends on ${DN(mod(e.m-K))}`}},
  (ev,P,o,r)=>{const n=ev.length;if(n<2)return null;const p=ev[n-2],e=ev[n-1];if(p.len<.5||!hzContig(p,e))return null;const h=+(p.len/2).toFixed(4);p.len=h;const d=r()<.5?1:-1;ev.splice(n-1,0,{m:hzDia(e.m,d),len:h,t:+(p.t+h).toFixed(4),src:p.src,fresh:true});return {ev,tag:d>0?'Steps down into the last note':'Steps up into the last note'}},
  (ev,P,o,r)=>{const n=ev.length;if(n<2)return null;const p=ev[n-2],e=ev[n-1];if(!hzContig(p,e)||p.len<.75||!hzOnBeat(P.t0+e.t))return null;const s=p.len>=1?.5:.25;p.len=+(p.len-s).toFixed(4);e.t=+(e.t-s).toFixed(4);e.len=+(e.len+s).toFixed(4);return {ev,tag:'Lands early'}}],
 orn:[
  (ev,P,o,r)=>{const c=ev.map((e,i)=>i).filter(i=>ev[i].len>=1&&!ev[i].src?.vib);if(!c.length)return null;c.sort((a,b)=>ev[b].len-ev[a].len);const i=c[0];ev[i].tech={...(ev[i].tech||{}),vib:1};return {ev,tag:'Vibrato on the long note'}},
  (ev,P,o,r)=>{const c=ev.map((e,i)=>i).filter(i=>i>0&&ev[i].m-ev[i-1].m>=3);if(!c.length)return null;const i=hzPickR(r,c);ev[i].tech={...(ev[i].tech||{}),slin:'b',x:{sid:2}};return {ev,tag:'Slide into a note'}},
  (ev,P,o,r)=>{const c=ev.map((e,i)=>i).filter(i=>ev[i+1]&&hzContig(ev[i],ev[i+1])&&Math.abs(ev[i+1].m-ev[i].m)>=1&&Math.abs(ev[i+1].m-ev[i].m)<=3&&!(ev[i].src&&ev[i].src.conn));if(!c.length)return null;const i=hzPickR(r,c);ev[i].tech={...(ev[i].tech||{}),conn:'h'};return {ev,tag:ev[i+1].m>ev[i].m?'Hammer-on':'Pull-off'}},
  (ev,P,o,r)=>{const c=ev.map((e,i)=>i).filter(i=>ev[i].len>=.5&&i>0);if(!c.length)return null;const i=hzPickR(r,c);ev[i].tech={...(ev[i].tech||{}),x:{grace:true,gt:'h',gf:2}};return {ev,tag:'Grace note'}}],
 reg:[
  (ev,P,o,r)=>{const lo=Math.min(...ev.map(e=>e.m)),hi=Math.max(...ev.map(e=>e.m));const up=hi+12<=HZ_HI,dn=lo-12>=HZ_LO;if(!up&&!dn)return null;const d=up&&(!dn||r()<.5)?12:-12;ev.forEach(e=>e.m+=d);return {ev,tag:d>0?'An octave higher':'An octave lower'}}]};
function hzVaryOnce(P,o,r){let ev=P.ev.map(e=>({...e,tech:e.tech?{...e.tech}:undefined}));const tags=[],want={subtle:1,medium:2,bold:4}[o.amt]||2,kinds=o.kinds.filter(k=>HZ_VOPS[k]);if(!kinds.length)return null;
 let tries=0,done=0;const used=new Set();while(done<want&&tries<60){tries++;const k=hzPickR(r,kinds),op=hzPickR(r,HZ_VOPS[k]);if(used.has(op))continue;const before=JSON.stringify(ev.map(e=>[e.m,e.len,e.t,e.tech]));const res=op(ev,P,o,r);if(!res)continue;ev=res.ev;if(JSON.stringify(ev.map(e=>[e.m,e.len,e.t,e.tech]))===before)continue;used.add(op);done++;if(!tags.includes(res.tag))tags.push(res.tag)}
 ev.forEach(e=>{e.len=Math.max(1/8,+e.len.toFixed(4));e.t=+e.t.toFixed(4);if(e.m<HZ_LO)e.m+=12;if(e.m>HZ_HI)e.m-=12});return done?{ev,tags}:null}
function hzVaryMake(P,o,seed){const out=[],seen=new Set([JSON.stringify(P.ev.map(e=>[e.m,e.len,e.t]))]);const r=hzRng(seed);for(let k=0;k<30&&out.length<4;k++){const v=hzVaryOnce(P,o,r);if(!v)continue;const key=JSON.stringify(v.ev.map(e=>[e.m,e.len,e.t,e.tech]));if(seen.has(key))continue;seen.add(key);out.push({...v,name:`Variation ${out.length+1}`,meta:`${v.ev.length} notes`})}return out}
function hzId_var(p){const o=hzVOpt(),P=hzPhrase(2);
 if(!P||P.count<2){p.append(hzP('Add a few notes first, then come back here to make variations of them.'));return}
 p.append(hzP(P.whole?'Varying your whole line. To vary just one phrase, select it first (drag a box around the notes).':`Varying the ${P.count} selected notes.`));
 const chips=el('div','hzChips');HZ_VAR_KINDS.forEach(([k,t])=>{const on=o.kinds.includes(k);chips.append(btn((on?'✓ ':'')+t,'hzChip'+(on?' on':''),()=>{o.kinds=on?o.kinds.filter(x=>x!==k):[...o.kinds,k];if(!o.kinds.length)o.kinds=[k];hzVOptSave();hz.vCands=null;hzIdeasRender()},`Let the ${t.toLowerCase()} change`))});p.append(hzRow('What can change',chips));
 const am=el('div','hzSeg');[['subtle','A little'],['medium','Some'],['bold','A lot']].forEach(([k,t])=>am.append(btn(t,'hzSegBtn'+(o.amt===k?' on':''),()=>{o.amt=k;hzVOptSave();hz.vCands=null;hzIdeasRender()},`How different the variations are: ${t.toLowerCase()}`)));p.append(hzRow('How much',am));
 const kp=el('div','hzChips');[['keepFirst','First note'],['keepLast','Last note'],['beats','Notes on the strong beats']].forEach(([k,t])=>kp.append(btn((o[k]?'✓ ':'')+t,'hzChip'+(o[k]?' on':''),()=>{o[k]=!o[k];hzVOptSave();hz.vCands=null;hzIdeasRender()},`Keep ${t.toLowerCase()} as it is`)));p.append(hzRow('Keep',kp));
 const acts=el('div','hzHLActs');acts.append(btn(hz.vCands?'↻ 4 more':'Make 4 variations','btn small primary',()=>{hz.vSeed=(hz.vSeed||7)+101;hz.vCands=hzVaryMake(P,o,hz.vSeed);hz.vKey=P.a+':'+P.b+':'+hzState().length;if(!hz.vCands.length)hzSay('Couldn’t find a variation with those settings. Let more things change.');hzIdeasRender()},'Every variation keeps the phrase the same length, so it drops straight in'),btn('▶ Hear the original','btn small',()=>hzAuditionOriginal(P),'Hear the phrase as it is now'));p.append(acts);
 if(hz.vCands&&hz.vKey!==P.a+':'+P.b+':'+hzState().length)hz.vCands=null;
 if(hz.vCands&&hz.vCands.length)hzCards(p,hz.vCands,{orig:P.ev,hear:c=>hzAudition(P,c.ev,'replace'),acts:[['Use it',c=>{const n=hzPutPhrase(P,c.ev,'replace');if(n){hz.vCands=null;hzIdeasRender();hzSay(`Swapped in ${c.name.toLowerCase()} (${c.tags.join(', ').toLowerCase()}). Undo (Ctrl+Z) brings the old one back.`)}},'Replace the phrase with this one',true],['Add after',c=>{const n=hzPutPhrase(P,c.ev,'after');if(n){hz.vCands=null;hzIdeasRender();hzSay(`Added ${c.name.toLowerCase()} right after the phrase. The original stays.`)}},'Keep the original and play this straight after it']]})}
/* ---------- H11 motif development ---------- */
function hzMotifDevs(P){const ev=P.ev.map(e=>({m:e.m,len:e.len,t:e.t,src:e.src})),L=P.span,{K}=hzKey(),bar=hzBarLen();const out=[];
 const mk=(name,desc,list)=>{if(list&&list.length)out.push({name,desc,ev:list.map(e=>({...e,len:+e.len.toFixed(4),t:+e.t.toFixed(4)}))})};
 const shift=(list,dt)=>list.map(e=>({...e,t:e.t+dt}));const trans=(list,k)=>list.map(e=>({...e,m:hzDia(e.m,k)}));const pad=Math.ceil(L/ (bar/2)-1e-6)*(bar/2);
 mk('Repeat','The motif again, exactly',ev.map(e=>({...e})));
 mk('Up a step','The same shape, one scale step higher',trans(ev,1));
 mk('Down a step','The same shape, one scale step lower',trans(ev,-1));
 mk('Up a 3rd','The same shape, two scale steps higher',trans(ev,2));
 const piv=ev[0].m;mk('Upside down','Every move goes the other way (inversion)',ev.map(e=>({...e,m:hzDia(piv,-hzDiaDist(piv,e.m))})));
 mk('Backwards','The notes in reverse order, same rhythm',ev.map((e,i)=>({...e,m:ev[ev.length-1-i].m,src:ev[ev.length-1-i].src})));
 mk('Twice as slow','Every note twice as long (augmentation)',ev.map(e=>({...e,t:e.t*2,len:e.len*2})));
 if(ev.every(e=>e.len>=.25)){const h=ev.map(e=>({...e,t:e.t/2,len:e.len/2}));mk('Twice as fast','Double speed, played twice so it fills the same time',[...h,...shift(h,L/2)])}
 if(ev.length>=4){const f=ev.slice(0,Math.ceil(ev.length/2)),fl=Math.max(...f.map(e=>e.t+e.len));mk('First half twice','A fragment of the motif, repeated',[...f,...shift(f.map(e=>({...e})),fl)])}
 {const pcs=hzChordPcsAt(P.t1);const last=ev.at(-1);let tgt=null,bd=99;for(let d=-7;d<=7;d++){const m=last.m+d;if(mod(m-K)===0&&Math.abs(d)<bd){bd=Math.abs(d);tgt=m}}const ans=ev.map((e,i)=>({...e,m:i===0?e.m:hzDia(ev[0].m,-hzDiaDist(ev[0].m,e.m))}));if(tgt!=null)ans[ans.length-1].m=tgt;mk('Answer','Same rhythm, moves the other way and comes home to 1',ans)}
 {const ext=ev.map(e=>({...e}));const e2=ext.at(-1);ext.push({m:hzDia(e2.m,-1),len:Math.max(.5,e2.len),t:e2.t+e2.len,src:e2.src,fresh:true});const ttl=ext.at(-1);let home=ttl.m;for(let d=0;d<=6;d++){if(mod(ttl.m-d-K)===0){home=ttl.m-d;break}if(mod(ttl.m+d-K)===0){home=ttl.m+d;break}}ext.push({m:home,len:Math.max(1,ttl.len),t:ttl.t+ttl.len,src:ttl.src,fresh:true});mk('Extend','The motif plus a short tail that walks home',ext)}
 {const A=ev.map(e=>({...e})),B=shift(trans(ev,1),pad),Cc=shift(ev.map(e=>({...e})),pad*2),last=ev.at(-1);const D=shift(ev.map((e,i)=>({...e,m:i===ev.length-1?(()=>{let h=e.m;for(let d=0;d<=6;d++){if(mod(e.m-d-K)===0){h=e.m-d;break}if(mod(e.m+d-K)===0){h=e.m+d;break}}return h})():e.m})),pad*3);mk('Build a phrase','Motif → up a step → motif → home on 1 (a full phrase from one idea)',[...A,...B,...Cc,...D])}
 // v68: the Riff Vault's development engine — answers that keep your shape, and whole sections grown from the motif (added after it)
 try{const D=window.GuitarLabMotif;if(D){const {K,mode}=hzKey();const NM={'ans-home':'Same start, comes home','ans-short':'A short reply','sec-sentence':'Grow it into a sentence','sec-build':'Grow it into a build-up','sec-aaba':'Grow it into A A B A'};
  D.developPitches(ev.map(e=>({t:e.t,len:e.len,m:e.m})),{key:K,mode,bar}).forEach(x=>{if(!NM[x.id])return;const L=Math.max(1,Math.ceil((Math.max(...ev.map(e=>e.t))+.01)/bar))*bar;let list=x.ev;if(x.includes)list=list.filter(e=>e.t>=L-1e-6).map(e=>({...e,t:e.t-L}));
   if(list.length)mk(NM[x.id],x.includes?x.why.replace(/^Your riff,? ?/,'After your motif: ').replace(/^Your riff three times/,'After your motif: it twice more')+' (Add after it to continue)':x.why.replace(/yours/gi,'your motif'),list.map(e=>({m:e.m,len:e.len,t:e.t,src:ev[Math.min(ev.length-1,0)].src,fresh:true})))})}}catch(e){console.warn('motif engine',e)}
 out.forEach(c=>{const sp=Math.max(...c.ev.map(e=>e.t+e.len));c.meta=`${c.ev.length} notes · ${hzLenLabel(+sp.toFixed(3))} beats`;if(sp<pad-1e-6&&c.name!=='Twice as fast'){}});return out}
function hzId_motif(p){const P=hzPhrase(2);if(!P||P.whole&&hz.notes.length>8||P.count<2||P.count>12){p.append(hzP('Select a short idea, 2 to 12 notes (drag a box around them). Each card below develops it in a different way; add the ones you like after it or at the end.'));if(!hz.notes.length)return;if(!P||P.count>12||P.whole&&hz.notes.length>8)return}
 p.append(hzP(`Your motif: ${P.count} notes, ${hzLenLabel(+P.span.toFixed(3))} beats. Hear each idea in place, then add it.`));
 const acts=el('div','hzHLActs');acts.append(btn('▶ Hear the motif','btn small',()=>hzAuditionOriginal(P),'Hear the selected notes'));p.append(acts);
 hzCards(p,hzMotifDevs(P),{orig:null,hear:c=>hzAudition(P,c.ev,'after'),acts:[['Add after it',c=>{if(hzPutPhrase(P,c.ev,'after')){hzIdeasRender();hzSay(`Added “${c.name}” right after the motif.`)}},'Put this straight after the motif (later notes move along)',true],['Add at the end',c=>{if(hzPutPhrase(P,c.ev,'end')){hzIdeasRender();hzSay(`Added “${c.name}” at the end of your line.`)}},'Put this after the last note']]})}
/* ---------- H12 lead to a note ---------- */
function hzLeadOpt(){return hz.leadOpt||(hz.leadOpt={len:2,sub:.5,end:1,tgt:null})}
function hzLeadStart(){const tm=hzTiming();if(!tm.length)return null;const sel=hzSelNotes();let i=sel.length?Math.max(...sel.map(n=>hz.notes.indexOf(n))):tm.filter(o=>o.t<=hzCursor().t+1e-6).length-1;if(i<0)i=tm.length-1;return {i,o:tm[i],t:tm[i].t+tm[i].n.len}}
function hzLeadTargets(S){const {K}=hzKey(),out=[];const pcs=hzChordPcsAt(S.t+.01),m0=S.o.n.m;pcs.forEach(pc=>{let best=null;for(let m=m0-9;m<=m0+9;m++)if(mod(m)===pc&&m!==m0&&(best==null||Math.abs(m-m0)<Math.abs(best-m0)))best=m;if(best!=null)out.push(best)});return out.sort((a,b)=>a-b).map(m=>({m,lab:`${DN(mod(m-K))} (${C.noteName(m)})`}))}
function hzLeadMake(S,o){const a=S.o.n.m,b=o.tgt,dur=o.len,sub=o.sub,n=Math.max(1,Math.round(dur/sub)),out=[],S2=hzScalePcs(),{K}=hzKey();if(b==null)return out;
 const pcs=hzChordPcsAt(S.t);const line=(name,desc,ms)=>{if(!ms||ms.length!==n)return;const ev=ms.map((m,k)=>({m,len:sub,t:k*sub,src:S.o.n,fresh:true}));if(o.end)ev.push({m:b,len:o.end,t:n*sub,src:S.o.n,fresh:true});const key=ms.join(',');if(out.some(c=>c.key===key))return;out.push({name,desc,ev,key,meta:`${n} notes → ${DN(mod(b-K))}`})};
 const toward=(m,k)=>hzDia(m,k);const dir=Math.sign(b-a)||1;
 // 1 scale run that arrives exactly
 {let ms=[],st=hzDiaDist(a,b);let start=a;if(Math.abs(st)!==n){start=hzDia(b,-dir*n)}for(let k=0;k<n;k++)ms.push(hzDia(start,dir*k));if(Math.abs(hzDiaDist(a,b))!==n&&Math.abs(start-a)>7){}line('Scale run','Walks along the scale and steps into the target',ms)}
 // 2 chromatic approach: scale run, last note a half step below/above
 {let ms=[];const st=hzDia(b,-dir*(n-1));for(let k=0;k<n-1;k++)ms.push(hzDia(st,dir*k));ms.push(b-dir);ms=ms.slice(-n);if(ms.length===n)line('Chromatic approach','Scale steps, then a half step into the target',ms)}
 // 3 enclosure: above, below, (target)
 if(n>=2){const up=hzDia(b,1),dn=b-1,pre=[];const lead=n-2;const st=hzDia(up,lead);for(let k=0;k<lead;k++)pre.push(hzDia(st,-k));line('Surround it','Above the target, then just below it, then the target (an enclosure)',[...pre,up,dn])}
 // 4 arpeggio: chord tones moving toward target
 {const ct=[];for(let m=Math.min(a,b)-12;m<=Math.max(a,b)+12;m++)if(pcs.includes(mod(m)))ct.push(m);let ms=[];let idx=ct.findIndex(m=>dir>0?m>=a:m>a)-(dir>0?0:1);if(dir<0)idx=ct.length-1-ct.slice().reverse().findIndex(m=>m<=a);const bi=ct.indexOf(ct.reduce((p,m)=>Math.abs(m-b)<Math.abs(p-b)?m:p,ct[0]));let s=bi-dir*n;for(let k=0;k<n;k++){const q=ct[s+dir*k];if(q!=null)ms.push(q)}if(ms.length===n&&ms.at(-1)===b)ms[n-1]=b-dir;line('Arpeggio','Chord notes leading to the target',ms)}
 // 5 leap past and step back
 if(n>=2){const ov=hzDia(b,dir*2);const ms=[];const st=hzDia(ov,-dir*(n-1));for(let k=0;k<n;k++)ms.push(hzDia(ov,-dir*k));line('Leap and fall back','Jumps past the target, then steps back into it',ms.slice(0,n))}
 // 6 repeated approach (stay, then step)
 {const ms=Array.from({length:n},(_,k)=>k<n-1?a:hzDia(b,-dir));line('Hold, then step','Stays on your note, then steps in at the last moment',ms)}
 return out.filter(c=>c.ev.every(e=>e.m>=HZ_LO&&e.m<=HZ_HI)).slice(0,5)}
function hzLeadPickWith(s,f){if(!hz.leadPick)return false;hz.leadPick=false;hzLeadOpt().tgt=T[s]+f;hzHear({s,f,m:T[s]+f,len:1,x:{}});hz.leadCands=null;hzIdeasRender();hzSay(`Target: ${C.noteName(T[s]+f)}. Pick one of the ways in below.`);return true}
function hzId_lead(p){const S=hzLeadStart(),o=hzLeadOpt();if(!S){p.append(hzP('Add a note first. Then pick a note to aim for and Guitar Lab shows a few ways to get there.'));return}
 const {K}=hzKey();p.append(hzP(`From ${DN(mod(S.o.n.m-K))} (note ${S.i+1}${hzSelNotes().length?', the selected note':''}), aim for a note and pick a way to get there. The new notes go straight after it.`));
 const tg=el('div','hzChips');hzLeadTargets(S).forEach(t=>tg.append(btn((o.tgt===t.m?'✓ ':'')+t.lab,'hzChip'+(o.tgt===t.m?' on':''),()=>{o.tgt=t.m;hz.leadCands=null;hzIdeasRender()},'A note of the chord here')));
 tg.append(btn(hz.leadPick?'Tap a note on the neck…':'Another note: tap it on the neck','hzChip'+(hz.leadPick?' on':''),()=>{hz.leadPick=!hz.leadPick;hzIdeasRender();if(hz.leadPick){$('hzNeck')&&$('hzNeck').scrollIntoView({block:'center',behavior:'smooth'});hzSay('Tap the note you want to aim for on the neck.')}},'Aim for any note'));
 if(o.tgt!=null&&!hzLeadTargets(S).some(t=>t.m===o.tgt))tg.prepend(el('span','hzChip on',`✓ ${DN(mod(o.tgt-K))} (${C.noteName(o.tgt)})`));p.append(hzRow('Aim for',tg));
 const ln=el('div','hzSeg');[[1,'1 beat'],[2,'2 beats'],[hzBarLen(),'1 bar']].forEach(([v,t])=>ln.append(btn(t,'hzSegBtn'+(o.len===v?' on':''),()=>{o.len=v;hz.leadCands=null;hzIdeasRender()},'How long the way in takes')));p.append(hzRow('Get there in',ln));
 const sb=el('div','hzSeg');[[.5,'8th notes'],[1/3,'Triplets'],[.25,'16th notes'],[1,'Quarter notes']].forEach(([v,t])=>sb.append(btn(t,'hzSegBtn'+(Math.abs(o.sub-v)<1e-6?' on':''),()=>{o.sub=v;hz.leadCands=null;hzIdeasRender()},'The note value of the way in')));p.append(hzRow('Using',sb));
 const en=el('div','hzSeg');[[1,'Land for 1 beat'],[2,'Land for 2 beats'],[0,'Don’t add the target']].forEach(([v,t])=>en.append(btn(t,'hzSegBtn'+(o.end===v?' on':''),()=>{o.end=v;hz.leadCands=null;hzIdeasRender()},'Add the target note itself, and how long it rings')));p.append(hzRow('Then',en));
 if(o.tgt==null){p.append(hzP('Pick a note to aim for.'));return}
 const cands=hzLeadMake(S,o);if(!cands.length){p.append(hzP('No way in fits those settings. Try a longer time or a different note value.'));return}
 const P0={a:S.i,b:S.i,t0:S.o.t,t1:S.t,span:S.o.n.len,ev:[]};
 hzCards(p,cands,{orig:null,hear:c=>hzAudition(P0,c.ev,'after'),acts:[['Add it',c=>{if(hzPutPhrase(P0,c.ev,'after')){hzIdeasRender();hzSay(`Added “${c.name}” after note ${S.i+1}. Later notes moved along to make room.`)}},'Put these notes straight after the starting note',true]]})}
/* ---------- H13 phrase-wide fingering ---------- */
const HZ_FING=[['move','Least moving','Keeps your hand as still as possible'],['box','One position','Stays in one hand position when it can'],['string','Along the strings','Fewer string changes, more sliding along a string'],['low','Low, with open strings','Near the nut, using open strings'],['high','Higher up the neck','Frets 5 to 15, a warmer sound']];
function hzFingCands(n,i){const W=hzW(n);if(W){const sp=hzStackSpots(n);return sp.slice(0,14).map(x=>({s:x.acc[0].s,f:x.acc[0].f,acc:x.acc}))}if(n.x&&n.x.harm)return [{s:n.s,f:n.f}];const out=[];for(let s=0;s<6;s++){const f=n.m-T[s];if(f>=0&&f<=20)out.push({s,f})}return out}
function hzFingSolve(P,style){const ns=P.ev.map(e=>e.src),C2=ns.map((n,i)=>hzFingCands(n,P.a+i));if(C2.some(c=>!c.length))return null;
 const hand=c=>{const fr=(c.acc||[c]).map(x=>x.f).filter(f=>f>0);return fr.length?fr.reduce((a,b)=>a+b,0)/fr.length:null};
 const unit=c=>{const h=hand(c);let k=0;const lo=(c.acc||[c]).map(x=>x.f);if(style==='low')k+=(h||0)*.6-(lo.includes(0)?1.2:0);if(style==='high'){const ff=(c.acc||[c]).map(x=>x.f);k+=ff.some(f=>f<5)?6:0;k+=ff.some(f=>f>15)?3:0}if(style!=='high'&&style!=='low')k+=(h||0)*.03;return k};
 const trans=(p,c,i)=>{const hp=hand(p),hc=hand(c);let k=0;const dh=hp==null||hc==null?0:Math.abs(hc-hp);const ds=Math.abs(c.s-p.s);
  if(style==='move')k+=dh*1.2+ds*.25;else if(style==='box'){k+=(dh>3?dh*2.5:dh*.4)+ds*.15}else if(style==='string')k+=dh*.35+ds*1.6;else k+=dh*.8+ds*.3;
  const pv=ns[i-1];if(pv&&hzSameStr(hzConn(pv))&&c.s!==p.s)k+=60;if(pv&&hzConn(pv)==='tie'&&(c.s!==p.s||c.f!==p.f))k+=60;return k};
 const N=C2.length,cost=C2.map(c=>c.map(()=>1e9)),back=C2.map(c=>c.map(()=>-1));C2[0].forEach((c,j)=>cost[0][j]=unit(c));
 for(let i=1;i<N;i++)C2[i].forEach((c,j)=>{const u=unit(c);C2[i-1].forEach((p,q)=>{const v=cost[i-1][q]+trans(p,c,i)+u;if(v<cost[i][j]){cost[i][j]=v;back[i][j]=q}})});
 let j=cost[N-1].indexOf(Math.min(...cost[N-1]));const pick=[];for(let i=N-1;i>=0;i--){pick[i]=C2[i][j];j=back[i][j]}
 const hs=pick.map(hand).filter(h=>h!=null);let shifts=0;for(let i=1;i<pick.length;i++){const a=hand(pick[i-1]),b=hand(pick[i]);if(a!=null&&b!=null&&Math.abs(a-b)>3)shifts++}
 const frets=pick.flatMap(c=>(c.acc||[c]).map(x=>x.f));return {pick,lo:Math.min(...frets),hi:Math.max(...frets),shifts,strings:new Set(pick.map(c=>c.s)).size,opens:frets.filter(f=>f===0).length}}
function hzFingMini(P,res){const NS='http://www.w3.org/2000/svg',W=236,H=70,lo=Math.max(0,res.lo-1),hi=Math.max(lo+4,res.hi+1),X=f=>8+(f-lo+.5)/(hi-lo+1)*(W-16),Y=s=>8+(5-s)*10.8;const svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.setAttribute('class','hzMini');svg.setAttribute('aria-hidden','true');
 for(let s=0;s<6;s++){const l=document.createElementNS(NS,'line');l.setAttribute('x1',6);l.setAttribute('x2',W-6);l.setAttribute('y1',Y(s));l.setAttribute('y2',Y(s));l.setAttribute('class','mb');svg.append(l)}
 for(let f=lo;f<=hi+1;f++){const l=document.createElementNS(NS,'line');const x=X(f)-(W-16)/(hi-lo+1)/2;l.setAttribute('x1',x);l.setAttribute('x2',x);l.setAttribute('y1',Y(5));l.setAttribute('y2',Y(0));l.setAttribute('class','mb');svg.append(l);if(f<=hi&&(f%12===0||[3,5,7,9,15].includes(f))){const t=document.createElementNS(NS,'text');t.setAttribute('x',X(f));t.setAttribute('y',H-1);t.setAttribute('class','mt');t.textContent=f;svg.append(t)}}
 let d='';res.pick.forEach((c,i)=>{d+=(i?'L':'M')+X(c.f)+' '+Y(c.s)});const pth=document.createElementNS(NS,'path');pth.setAttribute('d',d);pth.setAttribute('class','mp');svg.append(pth);
 res.pick.forEach(c=>(c.acc||[c]).forEach((x,k)=>{const ci=document.createElementNS(NS,'circle');ci.setAttribute('cx',X(x.f));ci.setAttribute('cy',Y(x.s));ci.setAttribute('r',k?3:4);ci.setAttribute('class',k?'md w':'md');svg.append(ci)}));return svg}
function hzId_fing(p){const P=hzPhrase(2);if(!P){p.append(hzP('Add some notes first. Then this finds whole-phrase fingerings: same notes, different places on the neck.'));return}
 p.append(hzP((P.whole?'Re-finger your whole line':`Re-finger the ${P.count} selected notes`)+': the notes stay the same, only where you play them changes. Hammer-ons, slides and ties stay on one string.'));
 const cur={pick:P.ev.map(e=>({s:e.src.s,f:e.src.f,acc:hzW(e.src)?[{s:e.src.s,f:e.src.f},...e.src.with.map(w=>({s:w.s,f:w.f}))]:null}))};{const fr=cur.pick.flatMap(c=>(c.acc||[c]).map(x=>x.f));cur.lo=Math.min(...fr);cur.hi=Math.max(...fr)}
 const sig=r=>r.pick.map(c=>(c.acc||[c]).map(x=>x.s+'.'+x.f).join('+')).join(' ');const seen=new Set([sig(cur)]),cands=[];
 HZ_FING.forEach(([k,name,desc])=>{const r=hzFingSolve(P,k);if(!r)return;const s=sig(r);if(seen.has(s))return;seen.add(s);cands.push({k,name,desc,r})});
 const g=el('div','hzGal');const card=(name,desc,r,isCur)=>{const c=el('div','hzGalCard'+(isCur?' cur':''));const top=el('div','hzGalTop');top.append(el('b','',name),el('span','hzGalMeta',`frets ${r.lo}–${r.hi}`+(r.shifts!=null?` · ${r.shifts} shift${r.shifts===1?'':'s'}`:'')));c.append(top,hzFingMini(P,r),el('p','hzGalTags',desc));
   if(!isCur){const a=el('div','hzGalActs');a.append(btn('Use it','btn small primary',()=>{if(hzLockBlock())return;hzSnapshot();r.pick.forEach((q,i)=>{const n=P.ev[i].src;if(q.acc){n.s=q.acc[0].s;n.f=q.acc[0].f;n.with.forEach((w,k)=>{w.s=q.acc[k+1].s;w.f=q.acc[k+1].f})}else{n.s=q.s;n.f=q.f}});hzChanged();hzIdeasRender();hzSay(`Fingering changed to “${name}” (frets ${r.lo}–${r.hi}). Same notes, same sound; Undo brings the old one back.`)},'Move the notes to these places on the neck'),btn('Show on the neck','btn small',()=>{hzSelectSet(P.ev.map(e=>e.src));$('hzNeck')&&$('hzNeck').scrollIntoView({block:'center',behavior:'smooth'})},'Select the phrase so the neck shows it'));c.append(a)}g.append(c)};
 card('Now','How it’s fingered at the moment',cur,true);cands.forEach(c=>card(c.name,c.desc,c.r,false));p.append(g);if(!cands.length)p.append(hzP('This is already the best fingering for every style.'))}

/* ===== H14 Backing track: write your line over your own recording ===== */
const HZ_BK_DB='guitarlab-hz-backing';
function hzBkIDB(){return new Promise((res,rej)=>{try{const r=indexedDB.open(HZ_BK_DB,1);r.onupgradeneeded=()=>r.result.createObjectStore('t');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}catch(e){rej(e)}})}
async function hzBkIDBDo(mode,fn){try{const db=await hzBkIDB();const out=await new Promise((res,rej)=>{const tx=db.transaction('t',mode),st=tx.objectStore('t');const q=fn(st);tx.oncomplete=()=>res(q&&q.result);tx.onerror=()=>rej(tx.error);tx.onabort=()=>rej(tx.error)});db.close();return out}catch(e){return null}}
const hzBkSaveIDB=rec=>hzBkIDBDo('readwrite',st=>st.put(rec,'cur'));
const hzBkLoadIDB=()=>hzBkIDBDo('readonly',st=>st.get('cur'));
const hzBkClearIDB=()=>hzBkIDBDo('readwrite',st=>st.delete('cur'));
function hzBkSettings(){try{return JSON.parse(localStorage.getItem('guitarlab-hz-bk')||'null')||{}}catch(e){return {}}}
function hzBkSaveSettings(){const B=hz.bk;try{if(!B){localStorage.removeItem('guitarlab-hz-bk');return}localStorage.setItem('guitarlab-hz-bk',JSON.stringify({name:B.name,offset:B.offset,vol:B.vol,on:B.on}))}catch(e){}}
function hzBkTime(s){s=Math.max(0,s);const m=Math.floor(s/60),r=s-m*60;return `${m}:${r<10?'0':''}${r.toFixed(r<10?2:2)}`}
async function hzBkDecode(ab,rate){const AC=window.OfflineAudioContext||window.webkitOfflineAudioContext;const oc=new AC(1,1,rate||44100);return await oc.decodeAudioData(ab.slice(0))}
function hzBkPeaks(buf){const R=100,n=Math.max(1,Math.ceil(buf.duration*R)),out=new Float32Array(n),chs=[];for(let c=0;c<buf.numberOfChannels;c++)chs.push(buf.getChannelData(c));const step=buf.sampleRate/R;let mx=0;
 for(let i=0;i<n;i++){let m=0;const a=Math.floor(i*step),b=Math.min(buf.length,Math.floor((i+1)*step));for(let k=a;k<b;k+=2)for(const d of chs){const v=d[k]<0?-d[k]:d[k];if(v>m)m=v}out[i]=m;if(m>mx)mx=m}
 if(mx>0)for(let i=0;i<n;i++)out[i]=Math.sqrt(out[i]/mx);return out}
function hzBkSpb(){return 60/hzBpmNow()}
function hzBkWhere(){const o=hz.bk?hz.bk.offset:0;return o>=0?`bar 1 of your line starts at ${hzBkTime(o)} in the recording`:`the recording starts ${(-o).toFixed(2)} s after bar 1 of your line`}
function hzBkEndBeat(){const B=hz.bk;return B?Math.max(0,(B.dur-B.offset)/hzBkSpb()):0}
async function hzBkLoadFile(file){if(!file)return;if(file.size>80e6){hzSay('That file is over 80 MB. Use a shorter clip or an MP3.');return}
 hzSay(`Loading “${file.name}”…`);let ab,buf;try{ab=await file.arrayBuffer();buf=await hzBkDecode(ab)}catch(e){hzSay('Couldn’t read that file as audio. Try an MP3, WAV or M4A.');return}
 stopAll();const old=hzBkSettings();hz.bk={name:file.name,dur:buf.duration,buf,peaks:hzBkPeaks(buf),offset:0,vol:old.vol??.8,on:true};hz.bkTapBpm=null;hzBkSaveSettings();hzBkSaveIDB({name:file.name,type:file.type,bytes:ab});
 hzRenderTL();hzIdeasRender();hzSay(`Loaded “${file.name}” (${hzBkTime(buf.duration)}). Now line it up: tap along to the beat, click where bar 1 starts, or drag the waveform under the tab.`)}
let hzBkRestoring=false;
async function hzBkRestore(){if(hz.bk||hzBkRestoring||hz.bkGone)return;hzBkRestoring=true;try{const rec=await hzBkLoadIDB();if(!rec||!rec.bytes||hz.bk)return;const buf=await hzBkDecode(rec.bytes);const st=hzBkSettings();hz.bk={name:rec.name,dur:buf.duration,buf,peaks:hzBkPeaks(buf),offset:+st.offset||0,vol:st.vol??.8,on:st.on!==false};hzRenderTL();if(hz.idTab==='back')hzIdeasRender()}catch(e){}finally{hzBkRestoring=false}}
function hzBkRemove(){stopAll();hz.bk=null;hz.bkGone=true;hzBkSaveSettings();hzBkClearIDB();hzRenderTL();hzIdeasRender();hzSay('Recording removed.')}
/* ---- in time with the guitar (called by the player) ---- */
function hzBkStop(){(hz.bkSrc||[]).forEach(s=>{try{s.stop()}catch(e){}});hz.bkSrc=[];hz.bkInfo=null;hzBkSoloStop(true)}
function hzBkStart(info){(hz.bkSrc||[]).forEach(s=>{try{s.stop()}catch(e){}});hz.bkSrc=[];hz.bkInfo=info;const B=hz.bk;if(!B||!B.buf||!B.on)return;hzBkSched(info,info.base)}
function hzBkLoop(base){if(hz.bkInfo&&hz.bk&&hz.bk.on)hzBkSched(hz.bkInfo,base)}
function hzBkSched(info,base){const B=hz.bk,ctx=info.ctx,spb=hzBkSpb(),rate=info.speed||1;if(!ctx||!B)return;
 const now=ctx.currentTime+.03;let q=info.from,when=base;if(when<now){q=info.from+(now-base)/info.spq;when=now}
 let a=B.offset+q*spb;if(a<0){const qa=-B.offset/spb;if(qa>=info.to)return;when=base+(qa-info.from)*info.spq;a=0}
 if(a>=B.dur)return;const endWhen=base+(info.to-info.from)*info.spq;if(endWhen<=when+.02)return;
 const src=ctx.createBufferSource();src.buffer=B.buf;src.playbackRate.value=rate;const g=ctx.createGain();src.connect(g);g.connect(ctx.destination);
 g.gain.setValueAtTime(0,when);g.gain.linearRampToValueAtTime(B.vol,when+.012);g.gain.setValueAtTime(B.vol,Math.max(when+.015,endWhen-.02));g.gain.linearRampToValueAtTime(0,endWhen);
 src.start(when,a);src.stop(endWhen+.02);(hz.bkSrc=hz.bkSrc||[]).push(src);src.onended=()=>{hz.bkSrc=(hz.bkSrc||[]).filter(x=>x!==src)}}
/* ---- the recording on its own (to check and to tap along) ---- */
async function hzBkSolo(fromSec){const B=hz.bk;if(!B)return;stopAll();const ctx=await ready($('hzStatus'));if(!ctx)return;hzBkSoloStop(true);
 const src=ctx.createBufferSource();src.buffer=B.buf;const g=ctx.createGain();g.gain.value=B.vol;src.connect(g);g.connect(ctx.destination);const when=ctx.currentTime+.05,off=clamp(fromSec,0,Math.max(0,B.dur-.05));src.start(when,off);
 const S={ctx,src,when,off};hz.bkSoloS=S;src.onended=()=>{if(hz.bkSoloS===S){hzBkSoloStop()}};
 const frame=()=>{if(hz.bkSoloS!==S)return;const pos=S.off+(ctx.currentTime-S.when),q=(pos-B.offset)/hzBkSpb(),ph=$('hzPH'),ppb=hz.ppbNow||40;if(ph){if(q>=0){ph.style.display='';ph.setAttribute('transform',`translate(${HZT.L+q*ppb} 0)`);const sc=$('hzTLScroll');if(sc&&hzView().follow){const x=HZT.L+q*ppb,vx=x-sc.scrollLeft;if(vx>sc.clientWidth-50||vx<HZT.L-10)sc.scrollLeft=Math.max(0,x-HZT.L-40)}}else ph.style.display='none'}const mk=$('hzBkOvPh');if(mk)mk.setAttribute('x',(pos/B.dur*600).toFixed(1));requestAnimationFrame(frame)};requestAnimationFrame(frame);hzBkSoloUI()}
function hzBkSoloStop(quiet){const S=hz.bkSoloS;hz.bkSoloS=null;if(S){try{S.src.stop()}catch(e){}const ph=$('hzPH');if(ph&&!hz.playing)ph.style.display='none'}if(hz.bkTap&&!quiet)hzBkTapDone();if(!quiet)hzBkSoloUI()}
function hzBkSoloUI(){const b=$('hzBkSoloBtn');if(b)b.textContent=hz.bkSoloS?'■ Stop':'▶ Play the recording';const m=$('hzBkOvPh');if(m)m.style.display=hz.bkSoloS?'':'none'}
/* ---- tap along: beat 1, then every beat → where bar 1 is + the tempo ---- */
async function hzBkTapStart(){const B=hz.bk;if(!B)return;hz.bkTap={taps:[]};await hzBkSolo(Math.max(0,B.offset>1?B.offset-2:0));if(!hz.bkSoloS){hz.bkTap=null;return}
 hz.bkTapKey=e=>{if(!hz.bkTap)return;if(e.key==='Escape'){e.preventDefault();hzBkTapDone();return}if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.key==='Tab'||/^(INPUT|TEXTAREA|SELECT)$/.test((e.target&&e.target.tagName)||''))return;e.preventDefault();e.stopPropagation();hzBkTapHit()};document.addEventListener('keydown',hz.bkTapKey,true);
 hzIdeasRender();hzSay('Tap on beat 1 of the bar where your line starts, then keep tapping on every beat (Space, any key, or the pad). Press Done when you’ve tapped a few bars.')}
function hzBkTapHit(){const S=hz.bkSoloS,T=hz.bkTap;if(!S||!T)return;const lat=(S.ctx.outputLatency||0)+(S.ctx.baseLatency||0);T.taps.push(+(S.off+(S.ctx.currentTime-S.when)-lat).toFixed(4));const c=$('hzBkTapN');if(c)c.textContent=`${T.taps.length} tap${T.taps.length===1?'':'s'}`;const pad=$('hzBkTapPad');if(pad){pad.classList.add('on');setTimeout(()=>pad.classList.remove('on'),90)}}
function hzBkTapDone(){const T=hz.bkTap;hz.bkTap=null;if(hz.bkTapKey){document.removeEventListener('keydown',hz.bkTapKey,true);hz.bkTapKey=null}if(hz.bkSoloS)hzBkSoloStop(true);hzBkSoloUI();const B=hz.bk;
 if(!B||!T||!T.taps.length){hzIdeasRender();hzSay('No taps, so nothing changed.');return}
 B.offset=T.taps[0];let bpm=null;if(T.taps.length>=4){const iv=[];for(let i=1;i<T.taps.length;i++)iv.push(T.taps[i]-T.taps[i-1]);const s=iv.slice().sort((a,b)=>a-b),med=s[Math.floor(s.length/2)],good=iv.filter(d=>Math.abs(d-med)<med*.25);if(good.length>=2){const avg=good.reduce((a,b)=>a+b,0)/good.length;bpm=Math.round(60/avg);if(bpm<30||bpm>300)bpm=null}}
 hz.bkTapBpm=bpm;hzBkSaveSettings();hzRenderTL();hzIdeasRender();
 hzSay(`Now ${hzBkWhere()}.`+(bpm?(Math.abs(bpm-hzBpmNow())>=2?` Your taps were about ${bpm} BPM (your line is at ${hzBpmNow()}). Press “Use ${bpm} BPM” so they stay together.`:` Your taps match the tempo (${bpm} BPM).`):' Tap at least 4 beats to measure the tempo too.'))}
function hzBkSetBpm(bpm){const i=$('hzBpm');if(!i)return;i.value=bpm;i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}));hz.bkTapBpm=null;hzRenderTL();hzIdeasRender();hzSay(`Tempo set to ${bpm} BPM to match the recording.`)}
function hzBkNudge(sec){const B=hz.bk;if(!B)return;B.offset=+(B.offset-sec).toFixed(3);hzBkSaveSettings();hzRenderTL();hzIdeasRender();hzLive();hzSay(`Now ${hzBkWhere()}.`)}
/* ---- the waveform under the tab ---- */
function hzBkLane(G,x,Wd,ppb){const B=hz.bk,spb=hzBkSpb(),y0=G.bkTop,h=G.bkH,mid=y0+h/2,R=100,P=B.peaks;let path='';
 const x0=Math.max(HZT.L-6,x(-B.offset/spb)),x1=Math.min(Wd-HZT.R,x((B.dur-B.offset)/spb));
 if(x1>x0){const up=[],dn=[];for(let px=Math.floor(x0);px<=x1;px+=2){const a=B.offset+((px-HZT.L)/ppb)*spb,b=B.offset+((px+2-HZT.L)/ppb)*spb;let i0=Math.max(0,Math.floor(a*R)),i1=Math.min(P.length-1,Math.ceil(b*R)),v=0;for(let i=i0;i<=i1;i++)if(P[i]>v)v=P[i];const dy=Math.max(.6,v*(h/2-3));up.push(`${px} ${(mid-dy).toFixed(1)}`);dn.push(`${px} ${(mid+dy).toFixed(1)}`)}path='M'+up.join('L')+'L'+dn.reverse().join('L')+'Z'}
 const z=x(-B.offset/spb);return `<g class="tl-bk${B.on?'':' off'}"><rect class="tl-bkbg" x="${HZT.L-6}" y="${y0}" width="${Math.max(0,Wd-HZT.L-HZT.R+6)}" height="${h}" rx="6"/>${path?`<path class="tl-bkw" d="${path}"/>`:''}${z>HZT.L-6?`<line class="tl-bkst" x1="${z}" y1="${y0+2}" x2="${z}" y2="${y0+h-2}"/>`:''}<text class="tl-bkname" x="${Math.max(HZT.L,z)+4}" y="${y0+11}">${hzEsc(B.name.replace(/\.[a-z0-9]+$/i,''))}${B.on?'':' (muted)'}</text><title>Your recording. Drag it left or right to line it up with the tab (hold Alt for fine steps).</title></g><text class="tl-dynlab" x="4" y="${mid+4}">Rec</text>`}
function hzBkDrag(e){e.preventDefault();const B=hz.bk;if(!B)return;const st=hzTLPoint(e),o0=B.offset,spb=hzBkSpb(),ppb=hz.ppbNow||40;let raf=0,moved=false;
 hzWin(ev=>{const p=hzTLPoint(ev);if(Math.abs(p.px-st.px)>2)moved=true;if(!moved)return;let off=o0-((p.px-st.px)/ppb)*spb;off=ev.altKey?Math.round(off*1000)/1000:Math.round(off*100)/100;B.offset=off;if(!raf)raf=requestAnimationFrame(()=>{raf=0;hzRenderTL()});hzPosNote(B.offset>=0?`Bar 1 at ${hzBkTime(B.offset)}`:`Starts ${(-B.offset).toFixed(2)} s in`)},
  ()=>{if(!moved){hzSay('Drag the recording left or right to line it up with the tab.');return}hzBkSaveSettings();hzRenderTL();if(hz.idTab==='back')hzIdeasRender();hzLive();hzSay(`Lined up: ${hzBkWhere()}.`)})}
/* ---- the tab in Write & develop ---- */
function hzBkOverview(){const B=hz.bk,NS='http://www.w3.org/2000/svg',W=600,H=58,svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.setAttribute('class','hzBkOv');svg.setAttribute('role','img');svg.setAttribute('aria-label','The whole recording. Click where bar 1 of your line should start.');
 const P=B.peaks,n=P.length;let up=[],dn=[];for(let px=0;px<=W;px+=2){const i0=Math.floor(px/W*n),i1=Math.min(n-1,Math.floor((px+2)/W*n));let v=0;for(let i=i0;i<=i1;i++)if(P[i]>v)v=P[i];const dy=Math.max(.5,v*(H/2-4));up.push(`${px} ${(H/2-dy).toFixed(1)}`);dn.push(`${px} ${(H/2+dy).toFixed(1)}`)}
 const pth=document.createElementNS(NS,'path');pth.setAttribute('d','M'+up.join('L')+'L'+dn.reverse().join('L')+'Z');pth.setAttribute('class','w');svg.append(pth);
 const spb=hzBkSpb(),a0=B.offset,a1=B.offset+hzEndBeat()*spb;if(hz.notes.length){const r=document.createElementNS(NS,'rect');r.setAttribute('x',Math.max(0,a0/B.dur*W));r.setAttribute('width',Math.max(2,(Math.min(B.dur,a1)-Math.max(0,a0))/B.dur*W));r.setAttribute('y',2);r.setAttribute('height',H-4);r.setAttribute('rx',4);r.setAttribute('class','line');svg.append(r)}
 const mk=document.createElementNS(NS,'line');mk.setAttribute('x1',a0/B.dur*W);mk.setAttribute('x2',a0/B.dur*W);mk.setAttribute('y1',0);mk.setAttribute('y2',H);mk.setAttribute('class','b1');svg.append(mk);
 const ph=document.createElementNS(NS,'rect');ph.id='hzBkOvPh';ph.setAttribute('x',0);ph.setAttribute('y',0);ph.setAttribute('width',2);ph.setAttribute('height',H);ph.setAttribute('class','ph');ph.style.display=hz.bkSoloS?'':'none';svg.append(ph);
 svg.addEventListener('click',e=>{const r=svg.getBoundingClientRect(),a=clamp((e.clientX-r.left)/r.width*B.dur,0,B.dur);B.offset=+a.toFixed(2);hzBkSaveSettings();hzRenderTL();hzIdeasRender();hzLive();hzSay(`Bar 1 of your line now starts at ${hzBkTime(a)} in the recording.`)});return svg}
function hzId_back(p){const B=hz.bk;const inp=document.createElement('input');inp.type='file';inp.accept='audio/*,.mp3,.wav,.m4a,.aac,.ogg,.oga,.flac,.opus,.webm,video/mp4,.mp4';inp.hidden=true;inp.id='hzBkFile';inp.addEventListener('change',()=>{const f=inp.files&&inp.files[0];inp.value='';hzBkLoadFile(f)});p.append(inp);
 const drop=el('div','hzBkDrop');['dragover','dragenter'].forEach(t=>drop.addEventListener(t,e=>{e.preventDefault();drop.classList.add('on')}));['dragleave','drop'].forEach(t=>drop.addEventListener(t,()=>drop.classList.remove('on')));drop.addEventListener('drop',e=>{e.preventDefault();const f=e.dataTransfer&&e.dataTransfer.files&&e.dataTransfer.files[0];if(f)hzBkLoadFile(f)});
 if(!B){if(hzBkRestoring){p.append(hzP('Loading your recording…'));return}p.append(hzP('Bring in a recording of your song (MP3, WAV, M4A, or a voice memo from your phone) and write your line over it. It plays in time with your line and stays in this browser.'));
  drop.append(btn('Choose a recording…','btn small primary',()=>inp.click(),'Pick an audio file'),el('span','hzHLTip','or drop an audio file here'));p.append(drop);return}
 p.append(hzP(`${B.name} · ${hzBkTime(B.dur)}. Right now ${hzBkWhere()}. Click the waveform where bar 1 should be, tap along, or drag the waveform under the tab.`));
 drop.classList.add('has');drop.append(hzBkOverview());p.append(drop);
 const hear=el('div','hzHLActs');const sb=btn(hz.bkSoloS?'■ Stop':'▶ Play the recording','btn small',()=>{if(hz.bkSoloS){hzBkSoloStop();return}const q=hzCursor().t;hzBkSolo(Math.max(0,B.offset+q*hzBkSpb()))},'Hear the recording on its own, from the cursor');sb.id='hzBkSoloBtn';
 hear.append(sb,btn(B.on?'✓ Plays with my line':'Muted with my line','hzChip'+(B.on?' on':''),()=>{B.on=!B.on;hzBkSaveSettings();hzRenderTL();hzIdeasRender();hzLive()},'Play the recording when you press Play'));
 const vl=document.createElement('label');vl.className='hzGestSl hzBkVol';vl.append(el('small','','Volume'));const vi=document.createElement('input');vi.type='range';vi.min=0;vi.max=1.2;vi.step=.05;vi.value=B.vol;vi.setAttribute('aria-label','Recording volume');vi.addEventListener('input',()=>{B.vol=+vi.value;(hz.bkSrc||[]).length&&hzLive()});vi.addEventListener('change',hzBkSaveSettings);vl.append(vi);hear.append(vl);p.append(hzRow('Hear',hear));
 if(hz.bkTap){const pad=el('button','hzTapPad on2','Tap on every beat');pad.type='button';pad.id='hzBkTapPad';pad.addEventListener('pointerdown',e=>{e.preventDefault();hzBkTapHit()});const n=el('span','hzHLTip',`${hz.bkTap.taps.length} taps`);n.id='hzBkTapN';const done=btn('■ Done','btn small primary',()=>hzBkTapDone(),'Finish tapping');const a=el('div','hzHLActs');a.append(pad,n,done);p.append(hzRow('Tap along',a))}
 else{const lu=el('div','hzHLActs');lu.append(btn('Tap along…','btn small primary',hzBkTapStart,'Play the recording and tap on beat 1, then every beat: sets where bar 1 is and measures the tempo'));
  const sp=hzBkSpb();[['◀ 1 beat',-sp,'Move the recording one beat earlier'],['◀ 0.01 s',-.01,'A hair earlier'],['0.01 s ▶',.01,'A hair later'],['1 beat ▶',sp,'Move the recording one beat later']].forEach(([t,d,tip])=>lu.append(btn(t,'btn small',()=>hzBkNudge(d),tip)));p.append(hzRow('Line it up',lu))}
 if(hz.bkTapBpm&&Math.abs(hz.bkTapBpm-hzBpmNow())>=2){const r=el('div','hzHLActs');r.append(btn(`Use ${hz.bkTapBpm} BPM`,'btn small primary',()=>hzBkSetBpm(hz.bkTapBpm),'Set your line’s tempo to match the recording'),el('span','hzHLTip',`Your line is at ${hzBpmNow()} BPM.`));p.append(hzRow('Tempo',r))}
 const more=el('div','hzHLActs');more.append(btn(hzView().bkLane===false?'Show it under the tab':'✓ Shown under the tab','hzChip'+(hzView().bkLane===false?'':' on'),()=>{const v=hzView();v.bkLane=v.bkLane===false;hzSaveView();hzRenderTL();hzIdeasRender()},'Show the waveform in a lane under the tab'),btn('Replace…','btn small',()=>inp.click(),'Use a different recording'),btn('Remove','btn small',hzBkRemove,'Remove the recording'));p.append(hzRow('Recording',more));
 if(Math.abs(hzView().speed||1)!==1)p.append(hzP('Playing slower or faster also changes the recording’s pitch.'))}

/* ===== H15 Hum it: sing or hum a melody → notes ===== */
const HZ_HUM_SR=16000;
function hzHumOpt(){if(!hz.humOpt){let o=null;try{o=JSON.parse(localStorage.getItem('guitarlab-hz-hum')||'null')}catch(e){}hz.humOpt=Object.assign({snap:true,grid:'0.25',oct:'auto',click:true,put:'end'},o||{})}return hz.humOpt}
function hzHumOptSave(){try{localStorage.setItem('guitarlab-hz-hum',JSON.stringify(hz.humOpt))}catch(e){}}
/* YIN pitch of one frame (x at 16 kHz) → {f (Hz, 0 = none), p (clarity 0..1), rms} */
function hzYin(x){const N=x.length,W=Math.floor(N/2);let rms=0;for(let i=0;i<N;i++)rms+=x[i]*x[i];rms=Math.sqrt(rms/N);if(rms<.003)return {f:0,p:0,rms};
 const tMin=Math.floor(HZ_HUM_SR/1100),tMax=Math.min(W-1,Math.floor(HZ_HUM_SR/65)),d=new Float32Array(tMax+2);
 for(let t=1;t<=tMax+1;t++){let s=0;for(let i=0;i<W;i++){const v=x[i]-x[i+t];s+=v*v}d[t]=s}
 let run=0;d[0]=1;for(let t=1;t<=tMax+1;t++){run+=d[t];d[t]=run?d[t]*t/run:1}
 let tau=-1;for(let t=tMin;t<=tMax;t++){if(d[t]<.12){while(t+1<=tMax&&d[t+1]<d[t])t++;tau=t;break}}
 if(tau<0){let bt=-1,bv=1;for(let t=tMin;t<=tMax;t++)if(d[t]<bv){bv=d[t];bt=t}if(bv>.3)return {f:0,p:0,rms};tau=bt}
 const a=d[tau-1]??d[tau],b=d[tau],c=d[tau+1]??d[tau],den=a+c-2*b,sh=den?(a-c)/(2*den):0;return {f:HZ_HUM_SR/(tau+clamp(sh,-1,1)),p:clamp(1-b,0,1),rms}}
/* frames → notes in beats */
function hzHumFrames(data){const hop=160,win=640,out=[];for(let i=0;i+win<=data.length;i+=hop){const r=hzYin(data.subarray(i,i+win));out.push({t:(i+win/2)/HZ_HUM_SR,...r})}return out}
function hzHumNotes(fr,o,spb,t0){if(!fr.length)return [];const mx=Math.max(...fr.map(f=>f.rms)),thr=Math.max(.006,mx*.08);
 const mid=fr.map(f=>f.f>0&&f.p>.55&&f.rms>thr?69+12*Math.log2(f.f/440):null);
 const sm=mid.map((v,i)=>{if(v==null)return null;const w=[];for(let k=-2;k<=2;k++){const u=mid[i+k];if(u!=null)w.push(u)}w.sort((a,b)=>a-b);return w[Math.floor(w.length/2)]});
 const segs=[],med=a=>{const w=a.slice().sort((x,y)=>x-y);return w[Math.floor(w.length/2)]};let cur=null,gap=0,pend=[];
 const close=endI=>{if(cur){if(endI!=null)cur.b=fr[endI].t;if(cur.ms.length>=4)segs.push(cur)}cur=null;pend=[]};
 const open=(i,vals)=>{cur={a:fr[i].t,b:fr[i].t,ms:vals.slice(),pk:fr[i].rms}};
 for(let i=0;i<sm.length;i++){const v=sm[i];
  if(v==null){if(cur&&++gap>4)close();continue}gap=0;
  if(!cur){open(i,[v]);continue}
  const lo=Math.min(fr[i-1]?.rms??1,fr[i-2]?.rms??1,fr[i-3]?.rms??1);
  if(fr[i].rms>lo*2.2&&lo<cur.pk*.35&&cur.ms.length>=4){close(i-1);open(i,[v]);continue}
  if(Math.abs(v-med(cur.ms))>.6){pend.push(i);const pv=pend.map(k=>sm[k]);if(pend.length>=3&&Math.max(...pv)-Math.min(...pv)<.8){const st=pend[0];close(st-1);open(st,pv);cur.b=fr[i].t}continue}
  if(pend.length){pend.forEach(k=>cur.ms.push(sm[k]));pend=[]}cur.ms.push(v);cur.b=fr[i].t;if(fr[i].rms>cur.pk)cur.pk=fr[i].rms}
 close();
 const {K}=hzKey(),S=hzScalePcs();let notes=segs.map(s=>{const k=s.ms.length,core=s.ms.slice(Math.floor(k*.2),Math.max(Math.floor(k*.2)+1,Math.ceil(k*.8))).sort((a,b)=>a-b);const m=core[Math.floor(core.length/2)];return {a:s.a-.015,b:s.b+.015,mf:m}}).filter(n=>n.b-n.a>=.07);
 if(!notes.length)return [];
 let sh=0;if(o.oct==='auto'){const ms=notes.map(n=>n.mf).sort((a,b)=>a-b),med=ms[Math.floor(ms.length/2)];sh=Math.round((67-med)/12)*12}else sh=+o.oct*12;
 notes.forEach(n=>{let m=Math.round(n.mf+sh);if(o.snap&&!S.includes(mod(m))){const up=m+1,dn=m-1;m=Math.abs(n.mf+sh-up)<Math.abs(n.mf+sh-dn)?up:dn;if(!S.includes(mod(m)))m=S.includes(mod(m+1))?m+1:m-1}n.m=clamp(m,HZ_LO,HZ_HI)});
 const g=o.grid==='off'?0:o.grid==='t8'?1/3:+o.grid,q=x=>g?Math.round(x/g)*g:Math.round(x*48)/48;
 let ev=notes.map(n=>{const a=q((n.a-t0)/spb),b=q((n.b-t0)/spb);return {m:n.m,t:+a.toFixed(4),len:+Math.max(g||1/16,b-a).toFixed(4),fresh:true}}).filter(e=>e.t>-.01);
 const seen=new Map();ev.forEach(e=>{const k=Math.round(e.t*1e3);const p=seen.get(k);if(!p||e.len>p.len)seen.set(k,e)});ev=[...seen.values()].sort((a,b)=>a.t-b.t);
 for(let i=0;i<ev.length-1;i++)if(ev[i].t+ev[i].len>ev[i+1].t)ev[i].len=Math.max(g||1/16,+(ev[i+1].t-ev[i].t).toFixed(4));
 // merge repeated same-pitch notes split by a tiny dip
 const out=[];ev.forEach(e=>{const p=out.at(-1);if(p&&p.m===e.m&&Math.abs(p.t+p.len-e.t)<1e-4&&e.len<=(g||.25)&&false){p.len+=e.len}else out.push(e)});return out}
function hzHumResult(){const H=hz.hum;if(!H||!H.frames)return [];const o=hzHumOpt();let t0=H.t0??0;const spb=60/hzBpmNow();
 if(H.src==='file'||H.free){const first=H.frames.find(f=>f.f>0&&f.p>.55);t0=first?first.t-.03:0;const ev=hzHumNotes(H.frames,o,spb,t0);if(!ev.length)return ev;const s=ev[0].t;ev.forEach(e=>e.t=+(e.t-s).toFixed(4));return ev}
 return hzHumNotes(H.frames,o,spb,t0)}
/* ---- live: microphone ---- */
async function hzHumRec(){if(hz.humRec){hzHumStop();return}const o=hzHumOpt();stopAll();
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){hzHumNoMic('This browser can’t use a microphone here.');return}
 const ctx=await ready($('hzStatus'));if(!ctx)return;let stream;try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}catch(e){hzHumNoMic(e&&e.name==='NotAllowedError'?'The microphone is blocked for this page.':'No microphone was found.');return}
 const srcN=ctx.createMediaStreamSource(stream),an=ctx.createAnalyser();an.fftSize=2048;srcN.connect(an);const sr=ctx.sampleRate,bpm=hzBpmNow(),spb=60/bpm,bar=hzBarLen(),bt=hzBeatLen();
 const start=ctx.currentTime+.15+(o.click?bar*spb:0);if(o.click){for(let q=0;q<bar+64*bar;q+=bt){const at=ctx.currentTime+.15+q*spb,acc=Math.abs(q/bar-Math.round(q/bar))<1e-6;if(window.GuitarLabMetroClick)window.GuitarLabMetroClick(at,acc?'accent':'beat');else if(C.tick)C.tick(at,acc)}}
 const R={ctx,stream,srcN,an,start,click:o.click,frames:[],buf:new Float32Array(an.fftSize),ratio:sr/HZ_HUM_SR,max:start+64*bar*spb};hz.humRec=R;hz.hum=null;
 R.timer=setInterval(()=>{const now=ctx.currentTime;if(now>R.max){hzHumStop();return}an.getFloatTimeDomainData(R.buf);const n=Math.floor(R.buf.length/R.ratio),x=new Float32Array(n);for(let i=0;i<n;i++){const a=Math.floor(i*R.ratio),b=Math.min(R.buf.length,Math.floor((i+1)*R.ratio));let s=0;for(let k=a;k<b;k++)s+=R.buf[k];x[i]=s/Math.max(1,b-a)}
  const y=hzYin(x.subarray(Math.max(0,n-640)));const t=now-.02;if(t>=start-.05)R.frames.push({t:t-start,...y});R.live=y;hzHumDraw()},16);
 hzIdeasRender();hzSay(o.click?'Count-in… then sing or hum your melody in time with the click. Press Stop when you’re done.':'Recording: sing or hum your melody. Press Stop when you’re done.');hzHumDrawLoop()}
function hzHumNoMic(msg){hz.humRec=null;hzSay(msg+' You can record a voice memo on your phone instead and bring it in with “Use a recording…”.');hzIdeasRender()}
function hzHumStop(){const R=hz.humRec;if(!R)return;hz.humRec=null;clearInterval(R.timer);try{R.stream.getTracks().forEach(t=>t.stop())}catch(e){}try{R.srcN.disconnect()}catch(e){}stopAllOld();
 hz.hum={src:'mic',frames:R.frames,t0:0,free:!R.click};const ev=hzHumResult();hzIdeasRender();hzSay(ev.length?`Heard ${ev.length} notes. Check them below, then add them to your line.`:'Didn’t hear any clear notes. Sing a little louder or closer to the microphone, one clear syllable per note (“da da da”).')}
/* ---- a recording (voice memo) ---- */
async function hzHumFile(file){if(!file)return;if(file.size>40e6){hzSay('That file is too long. Use a clip under a few minutes.');return}hzSay(`Listening to “${file.name}”…`);
 try{const ab=await file.arrayBuffer(),buf=await hzBkDecode(ab,HZ_HUM_SR);const d=buf.getChannelData(0);if(buf.duration>300){hzSay('That recording is over 5 minutes. Use a shorter clip.');return}
  await new Promise(r=>setTimeout(r,20));hz.hum={src:'file',frames:hzHumFrames(d),name:file.name};const ev=hzHumResult();hzIdeasRender();hzSay(ev.length?`Heard ${ev.length} notes in “${file.name}”. Check them below, then add them to your line.`:'Didn’t hear any clear notes in that recording.')}catch(e){hzSay('Couldn’t read that file as audio. Try an MP3, WAV or M4A.')}}
/* ---- live pitch picture ---- */
function hzHumDrawLoop(){if(!hz.humRec)return;hzHumDraw();requestAnimationFrame(hzHumDrawLoop)}
function hzHumDraw(){const cv=$('hzHumCv'),R=hz.humRec;if(!cv||!R)return;const dpr=window.devicePixelRatio||1,W=cv.clientWidth||600,H=cv.clientHeight||110;if(cv.width!==Math.round(W*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}const x=cv.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);
 const cs=getComputedStyle(cv),ink=cs.getPropertyValue('--ink').trim()||'#222',acc=cs.getPropertyValue('--accent').trim()||'#2f6',hair=cs.getPropertyValue('--hair').trim()||'#ddd';
 const now=R.ctx.currentTime-R.start,span=8,X=t=>W-6-(now-t)/span*(W-12);const vs=R.frames.filter(f=>f.t>now-span&&f.f>0&&f.p>.55).map(f=>69+12*Math.log2(f.f/440));const c0=vs.length?vs.reduce((a,b)=>a+b,0)/vs.length:57,lo=Math.round(c0)-7,hi=lo+14,Y=m=>H-6-(m-lo)/(hi-lo)*(H-12);
 x.strokeStyle=hair;x.lineWidth=1;x.font='10px GLHelvetica,GLSymbols,GLSymbols2,Helvetica,Arial,sans-serif';x.fillStyle=ink;x.globalAlpha=.55;const {K}=hzKey();let ly=1e9;for(let m=lo;m<=hi;m++){if(!hzInScale(m))continue;x.beginPath();x.moveTo(30,Y(m));x.lineTo(W,Y(m));x.stroke();if(ly-Y(m)>=11){x.fillText(DN(mod(m-K)),6,Y(m)+3.5);ly=Y(m)}}x.globalAlpha=1;
 if(now<0){x.fillStyle=ink;x.font='600 14px GLHelvetica,GLSymbols,GLSymbols2,Helvetica,Arial,sans-serif';x.fillText(`Count-in… ${Math.ceil(-now/(60/hzBpmNow()))}`,40,H/2+5);return}
 const spb=60/hzBpmNow();x.strokeStyle=hair;for(let b=Math.ceil((now-span)/spb);b*spb<=now;b++){if(b<0)continue;const xx=X(b*spb);x.globalAlpha=b%hzBarLen()===0?.9:.35;x.beginPath();x.moveTo(xx,0);x.lineTo(xx,H);x.stroke()}x.globalAlpha=1;
 x.fillStyle=acc;R.frames.forEach(f=>{if(f.t<now-span||!(f.f>0&&f.p>.55))return;const m=69+12*Math.log2(f.f/440);x.fillRect(X(f.t)-1.5,Y(m)-1.5,3,3)});
 const l=R.live;if(l){x.fillStyle=ink;x.font='700 13px GLHelvetica,GLSymbols,GLSymbols2,Helvetica,Arial,sans-serif';x.textAlign='right';x.fillText(l.f>0&&l.p>.55?`${C.noteName(Math.round(69+12*Math.log2(l.f/440)))}`:'…',W-8,16);x.textAlign='left'}}
function hzId_hum(p){const o=hzHumOpt();const inp=document.createElement('input');inp.type='file';inp.accept='audio/*,.mp3,.wav,.m4a,.aac,.ogg,.oga,.flac,.opus,.webm,video/mp4,.mp4';inp.hidden=true;inp.addEventListener('change',()=>{const f=inp.files&&inp.files[0];inp.value='';hzHumFile(f)});p.append(inp);
 p.append(hzP('Sing or hum your melody (one clear “da” per note works best). Guitar Lab hears the notes and writes them in. No microphone here? Record a voice memo on your phone and bring it in.'));
 const a=el('div','hzHLActs');const rb=btn(hz.humRec?'■ Stop':'● Sing it now','btn small primary',hzHumRec,'Record from the microphone, in time with a click');rb.id='hzHumBtn';a.append(rb,btn('Use a recording…','btn small',()=>inp.click(),'Bring in a voice memo or any recording of you singing'));p.append(a);
 if(hz.humRec){const cv=document.createElement('canvas');cv.id='hzHumCv';cv.className='hzHumCv';cv.setAttribute('aria-label','What the microphone hears');p.append(cv);return}
 const opts=el('div','hzChips');[['snap','Snap to the key'],['click','Click while I sing']].forEach(([k,t])=>opts.append(btn((o[k]?'✓ ':'')+t,'hzChip'+(o[k]?' on':''),()=>{o[k]=!o[k];hzHumOptSave();hzIdeasRender()},k==='snap'?'Round each note to the nearest note of the key':'Count in and play a click so the notes land on the beat')));p.append(hzRow('Options',opts));
 const gs=el('div','hzSeg');[['0.5','8th notes'],['0.25','16th notes'],['t8','Triplets'],['off','As sung']].forEach(([k,t])=>gs.append(btn(t,'hzSegBtn'+(o.grid===k?' on':''),()=>{o.grid=k;hzHumOptSave();hzIdeasRender()},'Where the notes snap in time')));p.append(hzRow('Rhythm',gs));
 const os=el('div','hzSeg');[['auto','Best for guitar'],['0','As sung'],['1','Octave up'],['2','2 octaves up']].forEach(([k,t])=>os.append(btn(t,'hzSegBtn'+(o.oct===k?' on':''),()=>{o.oct=k;hzHumOptSave();hzIdeasRender()},'Which octave the notes go in')));p.append(hzRow('Octave',os));
 if(!hz.hum)return;const ev=hzHumResult();if(!ev.length){p.append(hzP('No clear notes in the last take. Try again a little louder, one syllable per note.'));return}
 const {K}=hzKey(),span=Math.max(...ev.map(e=>e.t+e.len));const P0={a:Math.max(0,hz.notes.length-1),b:Math.max(0,hz.notes.length-1),t0:0,t1:hzEndBeat(),span:0,ev:[]};
 const card={name:hz.hum.src==='file'?`From “${hz.hum.name}”`:'What you sang',meta:`${ev.length} notes · ${hzLenLabel(+span.toFixed(3))} beats`,ev,desc:ev.slice(0,12).map(e=>DN(mod(e.m-K))).join(' ')+(ev.length>12?' …':'')};
 const put=how=>{const L=hzEndBeat(),bar=hzBarLen();if(how==='replace'){if(hzLockBlock())return;hzSnapshot();const add=hzNotesFromEv(ev,0);hzWriteTimeline(add);hzSelectSet(add.map(x=>x.n));hzChanged()}else{const at=how==='cursor'?hzCursor().t:Math.ceil(L/bar-1e-6)*bar;const Px={a:hz.notes.length,b:hz.notes.length,t0:at,t1:at,span:0,ev:[]};if(how==='cursor'){Px.t1=at}const tm=hzTiming();if(hzLockBlock())return;hzSnapshot();const list=tm.map(q=>({...q}));list.forEach(q=>{if(q.t>=at-1e-6)q.t=+(q.t+span).toFixed(4)});const add=hzNotesFromEv(ev,at);hzWriteTimeline([...list,...add]);hzSelectSet(add.map(x=>x.n));hzChanged()}hz.hum=null;hzIdeasRender();hzSay(`Added ${ev.length} notes. Fix any note by dragging it or tapping the neck; Undo takes them all out.`)};
 hzCards(p,[card],{orig:null,hear:c=>{const at=Math.ceil(hzEndBeat()/hzBarLen()-1e-6)*hzBarLen();hzAudition({a:0,b:0,t0:at,t1:at,span:0,ev:[]},c.ev,'end')},acts:[['Add at the end',()=>put('end'),'Add after your line',true],['At the cursor',()=>put('cursor'),'Add where the cursor is (later notes move along)'],['Replace my line',()=>put('replace'),'Use only these notes'],['Try again',()=>{hz.hum=null;hzIdeasRender()},'Throw this take away']]})}

/* ===== Ideas for the next note: phrase-aware suggestions on the neck ===== */
function hzSuggest(){const tm=hzTiming(),{K}=hzKey(),S=hzScalePcs(),cur=hzCursor();let t=cur.t;const PO=hz.prog?hzProgAt(t):null,PR=PO?hzRoles(PO.c):null,chg=!!PO&&Math.abs(t-PO.ts)<1e-6,PN=PO?PO.c.label:'';
 const before=tm.filter(o=>o.t<t-1e-6);const prev=before.at(-1),pprev=before.at(-2);const pcs=hzChordPcsAt(t),strong=hzStrongAt(t),bar=hzBarLen(),barStart=Math.abs(t/bar-Math.round(t/bar))<1e-6;
 if(!prev){if(PR){const out=[];PR.forEach(ro=>{if(ro.kind==='colour'&&ro.w<2)return;let m=60+mod(ro.pc-60);if(m<62)m+=12;if(m>76)m-=12;out.push({m,tag:`the ${ro.lab} of ${PN}`,score:ro.w+(ro.kind==='guide'?.8:0)})});return out.sort((a,b)=>b.score-a.score).slice(0,5)}const base=tonicBase(K)+12;return [0,4,7].map((d,k)=>{const m=base+(hzKey().mode==='minor'&&d===4?-1:0)+d;return {m,tag:k?'chord note':'home',score:3-k}})}
 const m0=prev.n.m,dir=pprev?Math.sign(m0-pprev.n.m):0,leap=pprev?Math.abs(m0-pprev.n.m):0,deg0=mod(m0-K),c=[];
 // the same moves as earlier in the line ("like before")
 const ms=before.map(o=>o.n.m);let like=null;if(ms.length>=3){const n=ms.length,i1=hzDiaDist(ms[n-3],ms[n-2]),i2=hzDiaDist(ms[n-2],ms[n-1]);for(let j=n-2;j>=2;j--){if(j+1>=n-1)continue;if(hzDiaDist(ms[j-2],ms[j-1])===i1&&hzDiaDist(ms[j-1],ms[j])===i2&&ms[j+1]!=null){like=hzDia(m0,hzDiaDist(ms[j],ms[j+1]));break}}}
 for(let m=m0-9;m<=m0+9;m++){if(m<HZ_LO||m>HZ_HI)continue;const pc=mod(m),inS=S.includes(pc),ct=pcs.includes(pc);if(!inS&&!ct)continue;const iv=m-m0,ai=Math.abs(iv),d=mod(m-K);let sc=0;const tags=[];
  if(ct){sc+=strong?2:1;tags.push('chord note')}
  if(ai>=1&&ai<=2&&inS){sc+=2.2;if(dir&&Math.sign(iv)===dir){sc+=.6}tags.unshift('step')}
  if(leap>=5&&ai>=1&&ai<=2&&Math.sign(iv)===-dir){sc+=1.6;tags.unshift('leap back')}
  if(d===0){sc+=barStart||strong?1.5:.6;tags.unshift('home')}
  if(deg0===11&&d===0&&iv===1){sc+=2.6;tags.unshift('resolves')}if(deg0===5&&d===4&&iv===-1&&hzKey().mode!=='minor'){sc+=2.1;tags.unshift('resolves')}if(deg0===2&&(d===0||d===4)&&ai<=2){sc+=.8}
  if(like!=null&&m===like){sc+=2.4;tags.unshift('like before')}
  if(PR){const ro=PR.get(pc);if(ro&&chg&&ro.kind==='guide'){sc+=1.3;tags.unshift(`the ${ro.lab} of ${PN}`)}else if(ro&&ro.kind==='colour'&&ro.w>=1.8){sc+=chg?.7:.4;if(!tags.length||tags[0]==='chord note'||tags[0]==='in key')tags.unshift(`colour: the ${ro.lab} of ${PN}`)}else if(ro&&chg&&ro.ct&&tags[0]==='chord note')tags[0]=`the ${ro.lab} of ${PN}`;if(!ro&&(strong||chg)&&hzAvoid(PO.c,m))sc-=1.2}
  if(ai===0){sc+=.2;tags.push('again')}if(ai>7)sc-=1.2;if(ai>=5&&ai<=7&&!ct)sc-=.5;
  if(sc>0)c.push({m,score:+sc.toFixed(2),tag:tags[0]||'in key'})}
 return c.sort((a,b)=>b.score-a.score).slice(0,5)}
function hzSuggNeck(xf,y,hi){const list=hzSuggest();if(!list.length)return '';const tm=hzTiming(),prev=tm.filter(o=>o.t<hzCursor().t-1e-6).at(-1);let pf=prev?prev.n.f:5,ps=prev?prev.n.s:3;let h='<g class="nk-suggs">';
 list.forEach((q,k)=>{const p=hzPos(q.m,pf,ps);if(!p||p.f>hi)return;const x=xf(p.f),yy=y(p.s);h+=`<g class="nk-sugg${k===0?' top':''}"><circle cx="${x}" cy="${yy}" r="11.5"/><circle class="b" cx="${x-10}" cy="${yy+8}" r="5.5"/><text x="${x-10}" y="${yy+10.6}">${k+1}</text><title>Idea ${k+1}: ${DN(mod(q.m-hzKey().K))} (${C.noteName(q.m)}), ${q.tag}. Tap it to add it at the cursor.</title></g>`});return h+'</g>'}

function hzSuggHint(){const L=hzSuggest(),{K}=hzKey();const oct=q=>{const o=L.filter(x=>mod(x.m)===mod(q.m)&&x.m!==q.m);return o.length?(o.every(x=>x.m<q.m)?' higher':' lower'):''};return L.length?' Ideas for the next note: '+L.map((q,k)=>`${k+1} = ${DN(mod(q.m-K))}${oct(q)} (${q.tag})`).join(' · ')+'.':''}

/* ===== H17 · Harmony engine upgrade =====
   Craft drawn from Elliott Smith, Joni Mitchell, Brian Wilson, Stevie Wonder, Nick Drake, Burt Bacharach,
   Antônio Carlos Jobim, Radiohead, Sufjan Stevens, David Crosby, the Beatles and Paul Simon, built into every style:
   · a moving bass: inversions / slash chords chosen so the bass walks by step (God Only Knows, Waltz #2)
   · mixture: the minor 4 after the major 4 (In My Life, Creep), ♭6 → ♭7 → 1, ♭7 → 4, minor 5 → major 5 (Nude)
   · line clichés: an inner line 1 → 7 → ♭7 → 6 inside one chord (Something)
   · colours in the key: sus2, sus4, add9, 7sus4, m(add9), 6/9, m6 (Joni Mitchell, Nick Drake, Radiohead, Sufjan, Bacharach, Jobim)
   · chromatic mediants and the ♭2 (Pyramid Song), resolving suspensions
   · "Same note, different feeling": every chord under a melody note, what the note becomes and how it feels. */
function CATTXT(c){if(c&&c.label)return c.label;return CATTXTOld(c)}
function hzSameCh(a,b){return a.r===b.r&&a.q===b.q}
function hzBassOf(ch){return ch&&ch.b!=null?ch.b:ch?ch.r:0}
const HZ_LET='CDEFGAB',HZ_NAT=[0,2,4,5,7,9,11];
function hzSpellBass(ch){const rn=C.chordName(ch.r,'maj');const L=HZ_LET.indexOf(rn[0]);const iv=mod(ch.b-ch.r);const steps={0:0,1:1,2:1,3:2,4:2,5:3,6:4,7:4,8:5,9:5,10:6,11:6}[iv];const degs=C.CHORDS[ch.q]||[];const d=degs.find(x=>C.DEG[x]===iv)||'';const st=/3/.test(d)?2:/5/.test(d)?4:/7/.test(d)?6:/6|13/.test(d)?5:/2|9/.test(d)?1:/4|11/.test(d)?3:steps;
 const li=(L+st)%7,acc=mod(ch.b-HZ_NAT[li]+6)-6;if(L<0||Math.abs(acc)>2)return R[ch.b];return HZ_LET[li]+(acc===1?'♯':acc===-1?'♭':acc===2?'𝄪':acc===-2?'𝄫':'')}
function slotName(s,opt){const n=slotNameOld(s,opt);const b=s&&s.ch&&s.ch.b;if(b!=null&&b!==s.ch.r&&!(opt&&opt.pedal!=null))return `${n}/${hzSpellBass(s.ch)}`;return n}
const HZ_SUS=new Set(['sus2','sus4','7sus4']),HZ_ADD9=new Set(['add9','madd9','6/9']);
/* ---------- a richer pool for every style ---------- */
function hzPool(K,mode,style,vocab){const pool=hzPoolOld(K,mode,style,vocab);if(style==='planing'||style==='pedal')return pool;
 const kp=hzKP(K,mode),inKey=(r,q)=>pcsOf(r,q).every(p=>kp.includes(p)),has=(r,q)=>pool.some(p=>p.r===r&&p.q===q);
 const add=c=>{if(!has(c.r,c.q))pool.push(c)},o=x=>mod(K+x),maj=mode!=='minor',rich=vocab!=='triads'||style==='jazz';
 // colours that stay in the key (Joni Mitchell's "chords of inquiry", Nick Drake, Radiohead, Crosby): sus2 / sus4 / add9
 const colourRoots=maj?[[0,'1'],[5,'4'],[7,'5'],[2,'2'],[9,'6']]:[[0,'1'],[5,'4'],[7,'5'],[3,'♭3'],[8,'♭6'],[10,'♭7']];
 colourRoots.forEach(([x,dg])=>{const r=o(x);['sus2','sus4'].forEach(q=>{if(inKey(r,q))add({r,q,cat:'diatonic',deg:dg,colour:'sus',label:q==='sus2'?'Suspended 2 (in the key)':'Suspended 4 (in the key)'})});
  if(vocab==='colour'||style==='jazz'){const q=pcsOf(r,'maj').every(p=>kp.includes(p))?'add9':'madd9';if(inKey(r,q))add({r,q,cat:'diatonic',deg:dg,colour:'add9',label:'Added 9 (in the key)'})}});
 if(rich){const v=o(7);if(inKey(v,'7sus4'))add({r:v,q:'7sus4',cat:'diatonic',deg:'5',colour:'sus',label:'5 with a suspended 4 (hovers before it lands)'});
  if(maj&&vocab==='colour'&&inKey(o(0),'6/9'))add({r:o(0),q:'6/9',cat:'diatonic',deg:'1',colour:'add9',label:'6/9 on 1 (in the key)'})}
 if(style==='diatonic')return pool;
 if(style==='borrowed'||style==='jazz'){
  if(maj){add({r:o(7),q:rich?'m7':'min',cat:'borrowed',deg:'5',label:'Minor 5 (borrowed, like Radiohead’s Nude)'});add({r:o(2),q:rich?'7':'maj',cat:'borrowed',deg:'2',label:'Major 2 (borrowed colour)'});
   add({r:o(10),q:rich?'maj7':'maj',cat:'borrowed',deg:'♭7',label:'Borrowed ♭7'});add({r:o(8),q:rich?'maj7':'maj',cat:'borrowed',deg:'♭6',label:'Borrowed ♭6'});add({r:o(5),q:rich?'m6':'min',cat:'borrowed',deg:'4',label:'Minor 4 (borrowed)'})}
  else{add({r:o(5),q:rich?'7':'maj',cat:'borrowed',deg:'4',label:'Major 4 (Dorian)'});add({r:o(0),q:style==='jazz'?'6/9':'maj',cat:'borrowed',deg:'1',label:'Major 1 (a bright ending)'});add({r:o(2),q:rich?'m7':'min',cat:'borrowed',deg:'2',label:'Minor 2 (Dorian)'})}}
 if(!maj&&hzModal()!=='minor'&&style!=='planing'&&style!=='pedal')add({r:o(7),q:rich?(style==='jazz'?'7b9':'7'):'maj',cat:'borrowed',deg:'5',target:o(0),label:'Major 5 (borrowed from harmonic minor: a strong pull home)'});
 if(style==='chromatic'){const Q2=HZQ[vocab]||HZQ.sevenths;pool.filter(p=>p.cat==='diatonic'&&!isDimQ(p.q)&&!isDom(p.q)&&p.r!==o(0)).slice(0,6).forEach(t=>{const dr=mod(t.r+7),ii=mod(dr+7);if(!has(ii,Q2.min))add({r:ii,q:Q2.min,cat:'iiV',deg:DN(mod(ii-K)),dom:dr,label:`2 of ${R[dr]} (a 2–5 into ${R[t.r]})`})})}
 if(style==='chromatic'||style==='jazz'){
  // line cliché qualities on 1 and 6 (Something, Michelle) and the 1 chord as the 5 of 4
  if(maj){[['maj','1'],['maj7','1'],['7','1'],['6','1'],['aug','1']].forEach(([q])=>add({r:o(0),q,cat:'cliche',deg:'1',label:q==='7'?'1 as the 5 of 4 (line cliché)':q==='aug'?'Augmented 1 (the rising cliché 5 → ♯5 → 6)':'Line cliché on 1'}));[['min'],['mmaj7'],['m7'],['m6']].forEach(([q])=>add({r:o(9),q,cat:'cliche',deg:'6',label:q==='mmaj7'?'6 minor-major 7 (the falling minor cliché)':'Line cliché on 6'}))}
  else{[['min'],['mmaj7'],['m7'],['m6']].forEach(([q])=>add({r:o(0),q,cat:'cliche',deg:'1',label:q==='mmaj7'?'Minor-major 7 on 1 (the falling minor cliché, like Michelle and Something)':'Line cliché on 1'}))}
  // the augmented 5: 5 with a raised 5th that pulls up into the 3 of home (Oh! Darling, Bacharach)
  add({r:o(7),q:'7#5',cat:'cliche',deg:'5',target:o(0),label:'Augmented 5 (the raised 5th pulls up into home)'});
  // chromatic mediants and the Phrygian ♭2 (Pyramid Song), ♭3 / ♭6 borrowed major chords
  add({r:o(1),q:rich?'7':'maj',cat:'mediant',deg:'♭2',label:'♭2 chord (a dark half-step lean)'});
  if(maj){add({r:o(3),q:rich?'maj7':'maj',cat:'mediant',deg:'♭3',label:'♭3 chord (chromatic mediant)'});add({r:o(8),q:rich?'maj7':'maj',cat:'mediant',deg:'♭6',label:'♭6 chord (chromatic mediant)'});add({r:o(4),q:'maj',cat:'mediant',deg:'3',label:'Major 3 chord (chromatic mediant)'})}
  else{add({r:o(4),q:'maj',cat:'mediant',deg:'3',label:'Major 3 chord (chromatic mediant)'});add({r:o(9),q:'maj',cat:'mediant',deg:'6',label:'Major 6 chord (chromatic mediant)'})}}
 if(style==='borrowed'||style==='chromatic'||style==='jazz'){const addS=c=>{if(!pool.some(p=>p.r===c.r&&p.q===c.q&&p.b===c.b))pool.push(c)};
  if(maj){addS({r:o(5),q:rich?'maj7':'maj',b:o(7),cat:'slash',deg:'4',label:'4 chord over a 5 in the bass (the soft “11” sound of Bacharach and Stevie Wonder)'});
   addS({r:o(2),q:rich?'m7':'min',b:o(7),cat:'slash',deg:'2',label:'2 chord over a 5 in the bass (a gentle 9sus4)'});
   addS({r:o(10),q:'maj',b:o(0),cat:'slash',deg:'♭7',label:'♭7 chord over the 1 in the bass (a floating, modal home)'});
   addS({r:o(7),q:'maj',b:o(5),cat:'slash',deg:'5',label:'5 chord over a 4 in the bass (a lifting, Lydian sound)'})}
  else{addS({r:o(8),q:rich?'maj7':'maj',b:o(10),cat:'slash',deg:'♭6',label:'♭6 chord over a ♭7 in the bass'});addS({r:o(3),q:'maj',b:o(5),cat:'slash',deg:'♭3',label:'♭3 chord over a 4 in the bass'})}}
 if(style==='jazz'){add({r:o(7),q:'7sus4',cat:'diatonic',deg:'5',colour:'sus',label:'5 with a suspended 4 (Bacharach’s floating dominant)'});add({r:o(2),q:'7sus4',cat:'secondary',deg:'2',target:o(7),colour:'sus',label:'2 as a 7sus4, pointing at 5'});if(maj)add({r:o(0),q:'6/9',cat:'diatonic',deg:'1',colour:'add9',label:'6/9 on 1'});add({r:o(maj?9:0),q:'m6',cat:'diatonic',deg:maj?'6':'1',label:'Minor 6 (bossa colour)'})}
 return pool}
/* ---------- moving bass: inversions ---------- */
const HZ_INV_W={1:1.25,2:2.7,3:2.1,4:2.6};const HZ_NOINV=new Set(['add9','madd9','6/9','6','m6','maj9','m9','9','13','m11','7b9','7#9','dim7','aug','5','sus2','sus4','7sus4']);
function hzInvVariants(ch,style){const out=[ch];if(ch.b!=null)return out;if(!['diatonic','borrowed','chromatic','jazz','any'].includes(style)||HZ_NOINV.has(ch.q))return out;const deg=C.CHORDS[ch.q]||[],pc=d=>mod(ch.r+C.DEG[d]);
 const th=deg.find(d=>d==='3'||d==='♭3'),fi=deg.find(d=>d==='5'||d==='♭5'),se=deg.find(d=>d==='7'||d==='♭7');
 if(th)out.push({...ch,b:pc(th),inv:1});if(fi)out.push({...ch,b:pc(fi),inv:2});if(se&&style!=='diatonic')out.push({...ch,b:pc(se),inv:3});
 if(!se&&style!=='diatonic'&&(ch.q==='maj'||ch.q==='min')){out.push({...ch,b:mod(ch.r+10),inv:4});if(ch.q==='min')out.push({...ch,b:mod(ch.r+9),inv:4})}return out}
const HZ_CL={maj:0,add9:0,maj7:1,maj9:1,'7':2,'9':2,'6':3,'6/9':3,min:10,madd9:10,mmaj7:11,m7:12,m9:12,m6:13};
/* the rising cliché: 5 → ♯5 → 6 → ♭7 inside a major chord (C – C+ – C6 – C7, Elliott Smith, the Beatles, Bacharach) */
const HZ_CLU={maj:0,maj7:0,add9:0,aug:1,'6':2,'7':3,'9':3};
function hzTransX(p,c,K,mode,style){let s=hzTransOld(p,c,K,mode);if(p.cat==='slash'){const pb=mod(p.b-K);if(pb===7&&c.r===K)s+=3;if(pb===0&&mod(p.r-K)===10&&c.r===K)s+=1.4;if(pb===5&&mod(p.r-K)===7&&(mod(c.r-K)===4||mod(c.r-K)===0))s+=1.6}if(c.cat==='slash'&&p.cat==='slash')s-=1;if(p.inv===4&&c.r!==p.r&&mod(hzBassOf(c)-hzBassOf(p)+6)-6===-1)s+=.8;if(p.inv===4&&c.inv===4)s+=.6;const bp=hzBassOf(p),bc=hzBassOf(c),dv=mod(bc-bp+6)-6,ad=Math.abs(dv),pr=mod(p.r-K),cr=mod(c.r-K),maj=mode!=='minor';
 const same=p.r===c.r&&p.q===c.q;if(same&&p.b!==c.b){s+=2.6;if(ad===0)s-=3}
 if(ad>=1&&ad<=2&&!(same&&p.b===c.b))s+=.9+(ad===1&&style!=='diatonic'?.25:0);else if(ad===0&&!same&&(p.b!=null||c.b!=null))s+=.4;
 if(c.b!=null&&ad>2)s-=1.3;if(p.b!=null&&ad>2)s-=1.1;if(c.inv===2&&ad>2)s-=1;if(p.inv===2&&ad>2)s-=1;
 if(p.r===c.r&&!same){const a=HZ_CL[p.q],b=HZ_CL[c.q];if(a!=null&&b!=null&&b===a+1)s+=4.4;const ua=HZ_CLU[p.q],ub=HZ_CLU[c.q];if(ua!=null&&ub!=null&&ub===ua+1&&(p.q==='aug'||c.q==='aug'||ua>=1))s+=4.2;
  if(maj&&cr===5&&!isMinQ(p.q)&&isMinQ(c.q))s+=3.2;if(cr===7&&isMinQ(p.q)&&!isMinQ(c.q))s+=2.6;if(isMinQ(p.q)&&!isMinQ(c.q)&&cr!==7)s+=.9;
  if(HZ_SUS.has(p.q)&&!HZ_SUS.has(c.q))s+=p.q==='sus4'||p.q==='7sus4'?3.4:2.4;if(HZ_ADD9.has(p.q)&&!HZ_ADD9.has(c.q))s+=.6}
 if(p.r!==c.r&&(p.q==='sus4'))s-=1.1;if(p.r!==c.r&&p.q==='7sus4'&&mod(c.r-p.r)!==5)s-=.6;if(HZ_SUS.has(p.q)&&HZ_SUS.has(c.q))s-=.8;
 if(isDom(p.q)&&mod(p.r-K)===7){if(maj&&cr===9&&isMinQ(c.q))s+=.9;if(maj&&cr===8&&!isMinQ(c.q)&&style!=='diatonic')s+=1.4;if(!maj&&cr===8)s+=.9}
 if(maj){if(pr===8&&cr===10&&!isMinQ(p.q)&&!isMinQ(c.q))s+=2.3;if(pr===10&&cr===0)s+=2;if(pr===10&&cr===5)s+=1.5;if(pr===0&&cr===10)s+=.8;if(pr===5&&cr===10)s+=.5}
 else{if(pr===8&&cr===10)s+=1;if(pr===10&&cr===0)s+=1.2}
 if(style!=='diatonic'&&!same){const pa=pcsOf(p.r,p.q),pb2=pcsOf(c.r,c.q);s+=Math.min(.6,pa.filter(x=>pb2.includes(x)).length*.2)}
 if(!maj){if(pr===0&&cr===10)s+=.9;if(pr===10&&cr===8)s+=1.1;if(pr===8&&cr===7&&!isMinQ(c.q))s+=1.5;if(pr===7&&!isMinQ(p.q)&&cr===0&&!isMinQ(c.q))s+=.6}
 const iv=mod(c.r-p.r);if([3,4,8,9].includes(iv)&&(p.cat==='mediant'||c.cat==='mediant'))s+=1.6;if(c.cat==='mediant'&&p.cat==='mediant')s-=1;
 if(cr===mod(pr-1)&&c.r===mod(p.r-1)&&p.cat==='mediant'&&pr===1)s+=1.2;
 /* pop root motion (the Beatles, Simon, folk): 1→5 and 4→1 (plagal) are as natural as the circle of 5ths; a chord may hold for a second slot */
 if(p.backdoor&&c.r===p.target)s-=1.5;
 const BD=window.HZ_BASSDIR||0;if(BD){if(!(same&&p.b===c.b)){if(dv!==0&&Math.sign(dv)===BD&&ad<=2)s+=2.8;else if(dv===0)s-=1.2;else s-=3.2}}
 const TU=Object.assign({up5:1,plagal:.8,same:1.2,up4:-.6},window.HZ_TUNE||{});if(style!=='jazz'){const iv=mod(c.r-p.r);if(iv===7)s+=TU.up5??0;if(cr===0&&pr===5&&!isMinQ(p.q)&&!isMinQ(c.q))s+=TU.plagal??0;if(same&&p.b===c.b&&(style==='diatonic'||style==='borrowed'))s+=TU.same??0;if(iv===5)s+=TU.up4??0}
 return s}
function hzTrans(p,c,K,mode){return hzTransX(p,c,K,mode,'any')}
function hzColourAdj(ch,seg){const pc=mod(seg.notes[0].m-ch.r),long=seg.beats>=1.5;if(HZ_SUS.has(ch.q)){const susPc=ch.q==='sus2'?2:5;return pc===susPc?(long?.5:.1):-2.2}if(ch.q==='add9'||ch.q==='madd9'||ch.q==='6/9')return pc===2?(long?.4:0):-1.8;return 0}
const HZ_TC=new Map();let HZ_CC=null;
function hzTransC(p,c,K,mode,style){const k=style+'|'+K+mode+'|'+p.r+p.q+(p.b??'')+(p.cat||'')+(p.target??'')+(p.dom??'')+'>'+c.r+c.q+(c.b??'')+(c.cat||'')+(c.target??'')+(c.dom??'');let v=HZ_TC.get(k);if(v===undefined){v=hzTransX(p,c,K,mode,style);if(HZ_TC.size>200000)HZ_TC.clear();HZ_TC.set(k,v)}return v}
function dpRun(style,segs,penal){const {K,mode}=hzKey(),vocab=$('hzVocab').value,n=segs.length,ck=style+'|'+K+mode+'|'+vocab+'|'+hzOpenEnd()+'|'+JSON.stringify(window.HZ_TUNE||{})+'|'+(window.HZ_BASSDIR||0)+'|'+segs.map(s=>s.notes.map(x=>x.m+':'+x.len+(x.gap?'_'+x.gap:'')).join(',')+'/'+s.beats).join(';');
 let base=HZ_CC&&HZ_CC.k===ck?HZ_CC.v:null;if(!base){const pool=hzPool(K,mode,style,vocab),PE=hzPhraseEnds(segs);base=segs.map((seg,i)=>{let list=[];pool.forEach(ch0=>{const bw=segWeight(ch0,seg,i,n,style,K);if(!bw)return;const ra=(HZ_ROLE_ADJ[style]||{})[bw.d]||0;hzInvVariants(ch0,style).forEach(ch=>{let w=bw.w+ra+hzColourAdj(ch,seg);
   if(ch.inv){w-=HZ_INV_W[ch.inv];if(i===0)w-=3.2;if(i===n-1&&!hzOpenEnd())w-=4.6;if(mod(seg.notes[0].m)===ch.b)w-=1.8}const openEnd=hzOpenEnd();if(HZ_SUS.has(ch.q)||HZ_ADD9.has(ch.q)){if(i===0)w-=1.6;if(i===n-1&&!openEnd){w-=2.6;const lp=mod(seg.notes.at(-1).m-ch.r),tone=ch.q==='sus2'?2:ch.q==='sus4'||ch.q==='7sus4'?5:2;if(lp!==tone)w-=3}}if(i===n-1&&openEnd)w+=hzOpenEndAdj(ch,K,mode);w+=hzFrameAdj(ch,seg,i,n,style,K,mode,openEnd)+hzPhraseAdj(ch,seg,i,PE,K,mode);if(ch.cat==='cliche'||ch.cat==='mediant')w-=.3;if(ch.cat==='slash'){w-=.6;if(i===0)w-=2.6;if(i===n-1&&!openEnd)w-=4.6}if(style!=='diatonic'&&seg.beats>=2&&i>0&&i<n-1){const d=bw.d;if(['7','9','6','11','♯11','13','2','4'].includes(d))w+=.6;else if(d==='1'&&style==='jazz')w-=.3}
   list.push({ch,w,d:bw.d,ext:bw.ext})})});
  if(!list.length)list=hzOutOfKey(seg,i,n,style,K,mode,vocab);if(!list.length)list=[{ch:pool[0],w:-6,d:'—',ext:false,clash:true}];list.sort((a,b)=>b.w-a.w);return list.slice(0,70)});const reg=new Map();base.forEach(l=>l.forEach(c=>{const k=c.ch.r+'|'+c.ch.q+'|'+(c.ch.b??'')+'|'+(c.ch.cat||'')+'|'+(c.ch.target??'')+'|'+(c.ch.dom??'');let id=reg.get(k);if(id==null){id=reg.size;reg.set(k,id)}c.id=id}));const N=reg.size;HZ_CC={k:ck,v:base,N,tm:new Float64Array(N*N).fill(NaN)}}
 const TM=HZ_CC.tm,NN=HZ_CC.N;
 const cands=base.map((list,i)=>list.map(c=>({...c,w:c.w-(i===0||i===n-1?1.2:2.4)*(penal.get(i+'|'+c.ch.r+'|'+c.ch.q+'|'+(c.ch.b??''))||0)})));
 const rep=segs.map((sg,i)=>i>0&&mod(sg.notes[0].m)===mod(segs[i-1].notes.at(-1).m));
 const layers=[cands[0].map(c=>{const o=[null,null];o[c.ch.cat!=='diatonic'?1:0]={s:c.w,back:null};return o})];
 for(let i=1;i<cands.length;i++){layers.push(cands[i].map(c=>{const o=[null,null],sp=c.ch.cat!=='diatonic'?1:0;cands[i-1].forEach((pc,pj)=>{for(let pf=0;pf<2;pf++){const st=layers[i-1][pj][pf];if(!st)continue;const nf=pf||sp;const ti=pc.id*NN+c.id;let tv=TM[ti];if(tv!==tv){tv=hzTransX(pc.ch,c.ch,K,mode,style);TM[ti]=tv}let v=st.s+c.w+tv;if(rep[i]&&!hzSameCh(pc.ch,c.ch)&&pc.d!==c.d){v+=.9;if(Math.abs(mod(hzBassOf(c.ch)-hzBassOf(pc.ch)+6)-6)<=2)v+=.4}if(st.back&&i>=3){const p2=cands[i-2][st.back[0]],s2=layers[i-2][st.back[0]][st.back[1]];if(s2&&s2.back){const p3=cands[i-3][s2.back[0]];if(hzSameCh(p2.ch,c.ch)&&hzSameCh(p3.ch,pc.ch))v-=2.2;else if(p2.ch.r===c.ch.r&&p3.ch.r===pc.ch.r&&c.ch.r!==pc.ch.r)v-=1.4}}if(st.back){const p2=cands[i-1-1]&&cands[i-2][st.back[0]];if(p2&&p2.ch.r===pc.ch.r&&pc.ch.r===c.ch.r){const L=(x)=>HZ_CL[x.q]??null,U=(x)=>HZ_CLU[x.q]??null;if((L(p2.ch)!=null&&L(pc.ch)===L(p2.ch)+1&&L(c.ch)===L(pc.ch)+1)||(U(p2.ch)!=null&&U(pc.ch)===U(p2.ch)+1&&U(c.ch)===U(pc.ch)+1))v+=1.2}if(p2){const sd=(a,b)=>{const d=mod(b-a+6)-6;return d},d1=sd(hzBassOf(p2.ch),hzBassOf(pc.ch)),d2=sd(hzBassOf(pc.ch),hzBassOf(c.ch));if(d1&&d2&&Math.abs(d1)<=2&&Math.abs(d2)<=2){if(Math.sign(d1)===Math.sign(d2))v+=.5;else if(pc.ch.b!=null||c.ch.b!=null||p2.ch.b!=null)v-=.9}}}if(!o[nf]||v>o[nf].s)o[nf]={s:v,back:[pj,pf]}}});return o}))}
 const want=style==='diatonic'?0:1;let best=null;for(const f of [want,1-want]){layers.at(-1).forEach((o,j)=>{if(o[f]&&(!best||o[f].s>best.s))best={s:o[f].s,j,f}});if(best)break}if(!best)return null;
 const slots=[];let j=best.j,f=best.f;for(let i=cands.length-1;i>=0;i--){const c=cands[i][j];slots.unshift({ch:{...c.ch},d:c.d,ext:c.ext,clash:!!c.clash});const st=layers[i][j][f];if(!st.back)break;[j,f]=st.back}return slots}
function kbest(style,segs,max=6){const out=kbestCore(style,segs,max);try{const wb=hzWalkOption(style,segs);if(wb&&!out.some(o=>o.slots.map(x=>x.ch.r+x.ch.q+(x.ch.b??'')).join()===wb.slots.map(x=>x.ch.r+x.ch.q+(x.ch.b??'')).join())){out.splice(Math.min(2,out.length),0,wb);if(out.length>max)out.pop()}}catch(e){console.warn(e)}try{const cl=hzClicheOption(style,segs,out[0]);if(cl&&!out.some(o=>o.slots.map(x=>x.ch.r+x.ch.q).join()===cl.slots.map(x=>x.ch.r+x.ch.q).join())){out.splice(Math.min(1,out.length),0,cl);if(out.length>max)out.pop()}}catch(e){console.warn(e)}try{let sq=null;for(const base of out.slice(0,4)){sq=hzSeqOption(style,segs,base);if(sq)break}if(sq&&!out.some(o=>o.slots.map(x=>x.ch.r+x.ch.q).join()===sq.slots.map(x=>x.ch.r+x.ch.q).join())){out.splice(Math.min(1,out.length),0,sq);if(out.length>max)out.pop()}}catch(e){console.warn(e)}return out}
function kbestCore(style,segs,max=6){const out=[],seen=new Set(),penal=new Map();for(let t=0;t<max*3&&out.length<max;t++){const slots=dpRun(style,segs,penal);if(!slots)break;const sig=slots.map(s=>s.ch.r+s.ch.q+'/'+(s.ch.b??'')).join(',');slots.forEach((s,i)=>{const k=i+'|'+s.ch.r+'|'+s.ch.q+'|'+(s.ch.b??'');penal.set(k,(penal.get(k)||0)+1)});if(seen.has(sig))continue;seen.add(sig);out.push({segs,slots})}return out}
/* ---------- why: name the device ---------- */
function hzDeviceNote(p,c,K,mode){const bp=hzBassOf(p.ch),bc=hzBassOf(c.ch),dv=mod(bc-bp+6)-6,cr=mod(c.ch.r-K),pr=mod(p.ch.r-K),maj=mode!=='minor',out=[];
 if((p.ch.b!=null||c.ch.b!=null)&&Math.abs(dv)>=1&&Math.abs(dv)<=2)out.push(`the bass ${dv<0?'walks down':'climbs'} ${p.ch.b!=null?hzSpellBass(p.ch):C.chordName(p.ch.r,'maj')} → ${c.ch.b!=null?hzSpellBass(c.ch):C.chordName(c.ch.r,'maj')} by ${Math.abs(dv)===1?'a semitone':'a step'} while the chords change above it (a moving bass, like “God Only Knows” and “Waltz #2”)`);
 if(p.ch.r===c.ch.r){const a=HZ_CL[p.ch.q],b=HZ_CL[c.ch.q],ua=HZ_CLU[p.ch.q],ub=HZ_CLU[c.ch.q];if(a!=null&&b!=null&&b===a+1)out.push(isMinQ(c.ch.q)?'an inner line slides down a semitone inside the same minor chord (the minor line cliché: Michelle, Something’s bridge, Chim Chim Cher-ee)':'an inner line slides down a semitone inside the same chord (a line cliché, like “Something”)');else if(ua!=null&&ub!=null&&ub===ua+1&&(p.ch.q==='aug'||c.ch.q==='aug'||ua>=1))out.push('an inner line climbs a semitone inside the same chord (5 → ♯5 → 6 → ♭7, the rising cliché)');
  if(maj&&cr===5&&!isMinQ(p.ch.q)&&isMinQ(c.ch.q))out.push('the major 4 turns minor: the borrowed minor 4 (“In My Life”, “Creep”)');
  if(cr===7&&isMinQ(p.ch.q)&&!isMinQ(c.ch.q))out.push('the minor 5 brightens to major (like Radiohead’s “Nude”)');
  if(HZ_SUS.has(p.ch.q)&&!HZ_SUS.has(c.ch.q))out.push('the suspension resolves into the chord');}
 if(maj&&pr===8&&cr===10)out.push('♭6 → ♭7 climbs towards home without the 5 chord');if(maj&&pr===10&&cr===0)out.push('the borrowed ♭7 lands home (“In My Life” bridge, “Hey Jude” coda)');
 if(c.ch.cat==='slash')out.push(`${slotName(c,{})} is a chord over a different bass note: the upper notes and the bass pull in different directions, a sound Bacharach, Stevie Wonder and Joni Mitchell love`);if(c.ch.inv===4)out.push('the bass steps down underneath a held chord (a lament bass, like “While My Guitar Gently Weeps” and Elliott Smith)');
 if((p.ch.cat==='mediant'||c.ch.cat==='mediant')&&[3,4,8,9].includes(mod(c.ch.r-p.ch.r)))out.push('a chromatic mediant: roots a 3rd apart with one note in common, a sudden change of light');
 return out}
/* ---------- "Same note, different feeling" ---------- */
const HZ_FEEL=[
 ['home','Home','the note is the root','Solid, final'],['warm','Warm','the note is the 3','Warm, stable'],['tender','Tender','the note is the ♭3 of a minor chord','Tender, bittersweet'],['settled','Settled','the note is the 5','Open, settled'],
 ['sweet','Sweet','the note is the 6','Sweet, nostalgic'],['dreamy','Dreamy','the note is the major 7','Dreamy, delicate'],['soulful','Soulful','the note is the ♭7','Soulful, relaxed'],['bluesy','Restless','the note is the ♭7 of a dominant','Bluesy, wants to move'],
 ['airy','Airy','the note is the 9','Airy, open'],['floating','Floating','the chord is suspended around the note','Floating, unresolved'],['modal','Spacious','the note is the 11 of a minor chord','Spacious, modal'],['shimmer','Shimmering','the note is the ♯11','Shimmering, full of wonder'],
 ['lush','Lush','the note is the 13','Lush, jazzy'],['uneasy','Uneasy','the note is the ♭5 or diminished','Uneasy, searching'],['tense','Tense','the note is an altered tension (♭9, ♯9, ♭13)','Dark, yearning to resolve'],['clash','Clash','the note is outside the chord','Strong chromatic tension: use it briefly']];
const HZ_PQ=['maj','min','sus2','sus4','6','m6','maj7','m7','mmaj7','7','m7b5','dim7','add9','madd9','maj9','m9','9','7sus4','13','m11','6/9','7b9','7#9','7#5','aug'];
function hzRoleOf(r,q,mpc){const iv=mod(mpc-r),degs=C.CHORDS[q]||[],d=degs.find(x=>C.DEG[x]===iv);const dom=isDom(q)||q==='7sus4',min=isMinQ(q)&&!isDimQ(q),majq=['maj','6','6/9','maj7','maj9','add9'].includes(q);
 if(d){if(d==='1')return {fam:'home',d};if(d==='3')return {fam:q==='aug'?'uneasy':'warm',d};if(d==='♭3')return {fam:isDimQ(q)?'uneasy':'tender',d};if(d==='5')return {fam:'settled',d};if(d==='♭5'||d==='♭♭7'||d==='♯5')return {fam:'uneasy',d};
  if(d==='6')return {fam:q==='m6'?'tender':'sweet',d};if(d==='7')return {fam:'dreamy',d};if(d==='♭7')return {fam:dom?'bluesy':'soulful',d};if(d==='9')return {fam:'airy',d};if(d==='2'||d==='4')return {fam:'floating',d};if(d==='11')return {fam:'modal',d};if(d==='13')return {fam:'lush',d};if(d==='♭9'||d==='♯9'||d==='♭13')return {fam:'tense',d,ext:true};return {fam:'settled',d}}
 if(dom&&!q.includes('b9')&&!q.includes('#9')){const t={1:'♭9',2:'9',3:'♯9',8:'♭13',9:'13',6:'♯11'}[iv];if(t&&!(q==='7sus4'&&(iv===3)))return {fam:t==='9'?'airy':t==='13'?'lush':t==='♯11'?'shimmer':'tense',d:t,ext:true}}
 if(min&&q!=='m11'){const t={2:'9',5:'11'}[iv];if(t)return {fam:t==='9'?'airy':'modal',d:t,ext:true}}
 if(majq){const t={2:'9',6:'♯11',9:['maj','add9'].includes(q)?'6':'13'}[iv];if(t&&!(t==='13'&&q.startsWith('6')))return {fam:t==='9'?'airy':t==='♯11'?'shimmer':'sweet',d:t,ext:true}}
 if(dom&&iv===11)return {fam:'clash',d:'7 (against ♭7)',out:true};if(min&&iv===4)return {fam:'clash',d:'3 (against ♭3)',out:true};
 return null}
function hzKeyTag(r,q,K,mode){const kp=hzKP(K,mode),pm=hzKP(K,mode==='minor'?'major':'minor'),pcs=pcsOf(r,q);if(pcs.every(p=>kp.includes(p)))return ['In the key','k'];if(pcs.every(p=>kp.includes(p)||pm.includes(p)))return ['Borrowed','b'];return ['Outside the key','o']}
function hzSongTag(r,q,K,mode,role){const x=mod(r-K),maj=mode!=='minor';
 if(maj&&x===5&&role.d==='7')return '“Overjoyed”: the melody on the major 7 of the 4 chord';
 if(maj&&x===5&&isMinQ(q))return 'the borrowed minor 4 of “In My Life” and “Creep”';if(maj&&x===10&&!isMinQ(q))return 'the borrowed ♭7 of “In My Life” and “Hey Jude”';
 if(maj&&x===8&&!isMinQ(q))return 'the ♭6 colour Radiohead uses in “Nude”';if(x===1&&!isMinQ(q))return 'the dark ♭2 of “Pyramid Song”';if(maj&&x===7&&isMinQ(q))return 'the minor 5 of “Nude”';
 if(q==='sus2')return 'the floating sus2 of “Motion Picture Soundtrack”';if(q==='7sus4')return 'the hovering 7sus4 of “Futile Devices” and Bacharach';if(q==='add9'||q==='madd9')return 'the added-9 ring of Nick Drake’s “River Man”';
 if(q==='dim7')return 'the diminished passing chord of Elliott Smith’s “Waltz #2”';if(maj&&x===0&&q==='7')return 'the 1 → 1 7 → 4 move of “Something” and “This Boy”';if(q==='m6')return 'the minor 6 of bossa nova (Jobim)';
 if(role.fam==='dreamy')return 'Joni Mitchell’s “chords of inquiry” (major 7ths, 9ths, sus)';return ''}
function hzPalette(opt,i){const {K,mode}=hzKey(),seg=opt.segs[i],m=seg.notes[0].m,mpc=mod(m),cur=opt.slots[i],prev=opt.slots[i-1],next=opt.slots[i+1],n=opt.slots.length;const all=[];
 for(let r=0;r<12;r++)for(const q of HZ_PQ){const role=hzRoleOf(r,q,mpc);if(!role)continue;const [kt,kk]=hzKeyTag(r,q,K,mode);let sc=kk==='k'?1.2:kk==='b'?.3:-.6;
  const ch={r,q,cat:kk==='k'?'diatonic':kk==='b'?'borrowed':'mediant',deg:DN(mod(r-K))};if(kk!=='k')ch.label=kk==='b'?'Borrowed':'Outside the key';
  const sw=!role.ext&&!role.out?segWeight(ch,seg,i,n,'any',K):null;sc+=sw?sw.w*.5:role.out?-3:-.6;sc+=hzColourAdj(ch,seg)*.6;sc-=Math.max(0,(C.CHORDS[q]||[]).length-3)*.35;if(['maj','min','7','m7','maj7'].includes(q))sc+=.4;if(prev)sc+=hzTransX(prev.ch,ch,K,mode,'any')*.6;if(next)sc+=hzTransX(ch,next.ch,K,mode,'any')*.6;if(['m11','13','7b9','7#9','maj9','m9','9'].includes(q))sc-=.4;
  all.push({ch,role,sc,kt,kk,song:hzSongTag(r,q,K,mode,role),isCur:r===cur.ch.r&&q===cur.ch.q})}
 const p=el('div','hzSwap hzPal');const {K:_k}=hzKey();p.append(el('div','eyebrow',`Same note, different feeling · melody ${DN(mod(m-K))} (${C.noteName(m).replace(/\d/g,'')}) in slot ${i+1}`),el('p','micro','The melody note stays the same; the chord under it changes what it means. Tap a chord to put it under this note. ★ = fits best with the chords either side.'));
 // bass for the current chord
 const bv=hzInvVariants({...cur.ch,b:undefined,inv:undefined},'any');if(bv.length>1){const row=el('div','hzSeg mini hzPalBass');row.append(el('small','hzPalBassLab',`Bass under ${chord(cur.ch.r,cur.ch.q)}:`));bv.forEach(v=>{const lab=v.b==null?`${C.chordName(v.r,'maj')} (root)`:`${hzSpellBass(v)} (${C.degreeName(mod(v.b-v.r))})`;const b=btn(lab,'hzSegBtn'+(((cur.ch.b??null)===(v.b??null))?' on':''),()=>{cur.ch={...cur.ch,b:v.b,inv:v.inv};if(v.b==null){delete cur.ch.b;delete cur.ch.inv}opt.edited=true;opt.locks={};voiceOption(opt,hz.style);hzRender();hzPlayOne(opt,i)},v.b==null?'Root in the bass':`Put the ${C.degreeName(mod(v.b-v.r))} in the bass (a slash chord) so the bass can walk`);row.append(b)});p.append(row)}
 {const lg=seg.notes.reduce((a,x)=>Math.max(a,x.len),0);if(lg>=1){const r2=el('div','hzHLActs');r2.append(btn('✂ Change the chord halfway through this note','btn small',()=>hzSplitForChord(opt,i),'The melody keeps ringing (tied) while a second chord comes in underneath it: one note, two meanings'));p.append(r2)}}
 const top=new Set(all.filter(x=>!x.isCur&&!x.role.out).sort((a,b)=>b.sc-a.sc).slice(0,3).map(x=>x.ch.r+'|'+x.ch.q));
 const grid=el('div','hzPalGrid');HZ_FEEL.forEach(([fam,name,what,feel])=>{const items=all.filter(x=>x.role.fam===fam).sort((a,b)=>b.sc-a.sc);if(!items.length)return;const box=el('div','hzPalFam hzPal-'+fam);const head=el('div','hzPalHead');head.append(el('b','',name),el('span','',feel));box.append(head,el('small','hzPalWhat',what));
  const chips=el('div','hzPalChips');const show=hz.palMore&&hz.palMore[fam]?items:items.slice(0,6);show.forEach(x=>{const b=btn('','hzPalChip'+(x.isCur?' cur':'')+(top.has(x.ch.r+'|'+x.ch.q)?' star':'')+' k-'+x.kk,()=>{const s=opt.slots[i];s.ch={...x.ch};s.d=x.role.d;s.ext=!!x.role.ext;s.clash=!!x.role.out;s.vi=0;opt.edited=true;opt.locks={};voiceOption(opt,hz.style);hz.selSlot=i;hzRender();hzPlayOne(opt,i)},`${chord(x.ch.r,x.ch.q)}: the melody is its ${x.role.d}. ${x.kt}.${x.song?' '+x.song.charAt(0).toUpperCase()+x.song.slice(1)+'.':''}`);
   b.append(el('b','',(top.has(x.ch.r+'|'+x.ch.q)?'★ ':'')+chord(x.ch.r,x.ch.q)),el('small','',`${x.role.d}${x.kk==='k'?'':x.kk==='b'?' · borrowed':' · outside'}`));chips.append(b)});
  if(items.length>6&&!(hz.palMore&&hz.palMore[fam]))chips.append(btn(`+${items.length-6} more`,'hzPalMore',()=>{hz.palMore={...(hz.palMore||{}),[fam]:true};hzRender()},'Show every chord in this group'));box.append(chips);grid.append(box)});
 p.append(grid,btn('Close','btn small',()=>{hz.swapAt=-1;hz.palMore=null;hzRender()}));return p}
function swapPanel(opt,i){return hzPalette(opt,i)}
/* extra "why" lines for the devices, added after the standard ones */
/* ---------- the option in a sentence: how it starts, where the colour comes from, how it lands ---------- */
function hzCadenceName(p,l,K,mode){const px=mod(p.r-K),maj=mode!=='minor';if(l.r!==K)return '';
 if(px===7)return isMinQ(p.q)?'a soft minor 5 → 1 landing':'5 → 1, the strongest landing';if(px===5)return isMinQ(p.q)&&maj?'minor 4 → 1, the bittersweet landing (In My Life)':'4 → 1, the gentle “Amen” landing';
 if(px===10)return '♭7 → 1, the bright Beatles landing';if(px===8)return '♭6 → 1, a big cinematic landing';if(px===1)return '♭2 → 1, a jazzy slide home';if(px===11)return '7 → 1, a leading-tone step home';if(px===2)return '2 → 1, a gentle step home';if(px===3&&!maj)return '♭3 → 1, a modal landing';return ''}
function hzOptSummary(opt,K,mode){const sl=opt.slots,n=sl.length,parts=[],nm=s=>slotName(s,opt),f=sl[0].ch,l=sl.at(-1).ch;if(!n)return '';
 parts.push(f.r===K&&f.b==null?`Starts home on ${nm(sl[0])}`:`Starts on the ${f.deg||DN(mod(f.r-K))} chord (${nm(sl[0])})`);
 const uniq=(arr)=>[...new Set(arr)];
 const bor=uniq(sl.filter(s=>s.ch.cat==='borrowed'||s.ch.cat==='mediant').map(nm));if(bor.length)parts.push(`borrows ${bor.length>3?bor.length+' colours':bor.join(', ')} from outside the key`);
 const lean=sl.filter(s=>['secondary','iiV','tritone'].includes(s.ch.cat)).length;if(lean)parts.push(`${lean} chord${lean>1?'s lean':' leans'} hard into the next one`);
 if(opt.cliche||sl.some((s,i)=>i&&s.ch.r===sl[i-1].ch.r&&HZ_CL[s.ch.q]!=null&&HZ_CL[sl[i-1].ch.q]===HZ_CL[s.ch.q]-1))parts.push('an inner line slides inside a held chord (a line cliché)');
 if(opt.walk)parts.push(`the bass walks ${opt.walk<0?'down':'up'} step by step`);else{const sb=sl.filter(s=>s.ch.b!=null).length;if(sb)parts.push(`the bass moves under ${sb} chord${sb>1?'s':''}`)}
 if(opt.seq)parts.push('the chords repeat your melody’s sequence');
 const col=sl.filter(s=>HZ_SUS.has(s.ch.q)||HZ_ADD9.has(s.ch.q)).length;if(col)parts.push(col>1?`there are ${col} sus or add9 colours`:'there’s a sus or add9 colour');
 let end;const p=sl[n-2]&&sl[n-2].ch;if(hzOpenEnd()&&!(l.r===K&&l.b==null&&!HZ_SUS.has(l.q)&&!HZ_ADD9.has(l.q)))end=`ends open on ${nm(sl.at(-1))}, so it hangs in the air`;else if(l.r===K){const cad=p?hzCadenceName(p,l,K,mode):'';end=`lands home on ${nm(sl.at(-1))}${cad?` (${cad})`:''}`}else if(mod(l.r-K)===7)end=`stops on the 5 chord (${nm(sl.at(-1))}), a half cadence that wants to go on`;else end=`ends on ${nm(sl.at(-1))}`;
 const body=parts.slice(1);return `${parts[0]}${body.length?', '+body.slice(0,-1).join(', ')+(body.length>1?' and ':'')+body.at(-1):''}, then ${end}.`}
function hzWhyExtras(){try{hzCardsClarity()}catch(e){console.warn(e)}const opt=curOpt(),ul=document.querySelector('#hzResults .hzWhy ul');if(!opt||!ul||ul.dataset.dev)return;ul.dataset.dev='1';const {K,mode}=hzKey();const lis=[...ul.children];
 try{const sm=hzOptSummary(opt,K,mode);if(sm){const pEl=document.createElement('p');pEl.className='hzWhySum';const b=document.createElement('b');b.textContent='In short: ';pEl.append(b,document.createTextNode(sm));ul.before(pEl)}}catch(e){console.warn(e)}
 opt.slots.forEach((s,i)=>{if(i===0)return;const notes=hzDeviceNote(opt.slots[i-1],s,K,mode);if(!notes.length)return;const li=lis[i-1];if(li)li.append(document.createTextNode(` Into ${slotName(s,opt)}: ${notes.join('; ')}.`))})}

function pedalOpts(segs){const o=pedalOptsOld(segs);o.forEach(x=>x.slots.forEach(s=>{delete s.ch.b;delete s.ch.inv}));return o}

/* one Save button on the toolbar: saves the line with its chords (harmonizes first if needed) */
function hzQuickSave(){if(!hz.notes.length){hzSay('Add some notes first, then save.');return}let opt=curOpt();if(!opt||!opt.slots||!opt.slots.length){try{hzCompute()}catch(e){}opt=curOpt()}if(!opt){hzSay('Couldn’t harmonize this line to save it.');return}hzEnsure(opt);hzSave(opt);const n=$('hzSaves');const d=n&&n.closest('details');if(d)d.open=true;hzSay(($('hzStatus').textContent||'Saved.')+' It’s in “My chord melodies” on the left; click it to load it back.')}

/* ---------- a melody note outside the key: borrow the nearest chord that holds it (A or A7 for a C♯ in A minor, like a Picardy or a 5-of-4) ---------- */
function hzOutOfKey(seg,i,n,style,K,mode,vocab){const kp=hzKP(K,mode),Q=vocab==='triads'?['maj','min']:['maj','min','7','m7','6','m6'],out=[];
 for(let r=0;r<12;r++)Q.forEach(q=>{const ch={r,q,cat:'borrowed',deg:DN(mod(r-K)),label:'Borrowed so the out-of-key note fits'};if(isDom(q))ch.target=mod(r+5);const bw=segWeight(ch,seg,i,n,style==='diatonic'?'borrowed':style,K);if(!bw)return;
  const far=pcsOf(r,q).filter(p=>!kp.includes(p)).length;if(far>1)return;out.push({ch,w:bw.w-1.2-1.1*far,d:bw.d,ext:!!bw.ext})});
 return out}
/* ---------- melody role: in the plain styles a melody note that is the root or 5th of its chord is as good as the 3rd (folk, the Beatles, Paul Simon); the 7th is colour, saved for the richer styles ---------- */
const HZ_ROLE_ADJ={diatonic:{'1':.85,'5':.85,'7':-.85,'♭7':-.85,'2':-.4,'4':-.4},borrowed:{'1':.45,'5':.45,'7':-.4,'♭7':-.4}};
/* ---------- phrases inside the line: a long note or a rest ends a phrase, and phrase ends get a cadence (home, or the 5 chord as a half cadence). Phrases can be any length, like Bacharach's ---------- */
function hzPhraseEnds(segs){const all=segs.flatMap(s=>s.notes),lens=all.map(x=>x.len).sort((a,b)=>a-b),med=lens[Math.floor(lens.length/2)]||1,ends=new Set();let last=-1;
 segs.forEach((sg,i)=>{if(i>=segs.length-2)return;const L=sg.notes.at(-1);const long=L.len>=Math.max(1.5,med*1.9)||(L.gap||0)>=.5;if(long&&i-last>=3){ends.add(i);last=i}});return ends}
function hzPhraseAdj(ch,seg,i,PE,K,mode){if(!PE.size)return 0;const x=mod(ch.r-K),maj=mode!=='minor';let w=0;
 if(PE.has(i)){const lm=mod(seg.notes.at(-1).m-K),plain=ch.b==null&&!HZ_SUS.has(ch.q);
  const TU=Object.assign({pe:2.2,peo:1.2},window.HZ_TUNE||{});if(x===0&&plain)w+=TU.pe;else if(x===7&&!isMinQ(ch.q)&&[2,7,11].includes(lm))w+=TU.pe*.85;else if((maj&&x===9&&isMinQ(ch.q))||(!maj&&x===8))w+=.4;else if(x!==0&&x!==7)w-=TU.peo;if(isDimQ(ch.q))w-=2}
 if(PE.has(i-1)){if(x===0&&ch.b==null)w+=.5;else if(['secondary','tritone','passing'].includes(ch.cat))w-=.4}
 return w}
/* ---------- phrase frame: start from home, end on a real cadence (how the Beatles, Simon and Jobim reharmonise: the colour goes in the middle) ---------- */
function hzFrameAdj(ch,seg,i,n,style,K,mode,openEnd){let w=0;const x=mod(ch.r-K),maj=mode!=='minor';
 if(style==='diatonic'&&HZ_SUS.has(ch.q))w-=.8;
 if(i===0&&x===0&&ch.b==null&&!HZ_SUS.has(ch.q)&&!HZ_ADD9.has(ch.q)&&ch.cat!=='cliche')w+=1.2;
 if(i===0&&x===0&&ch.b==null&&ch.cat==='cliche'&&(ch.q==='min'||ch.q==='maj')&&style!=='jazz')w+=2.6;
 if(i===0){const home=maj?{0:0,9:-.3,4:-.4,5:-.6,2:-.7,7:-1}:{0:0,3:-.3,8:-.6,5:-.6,7:-1,10:-1},hv=home[x];w+=hv==null?-2:hv;if(['secondary','tritone','iiV','passing'].includes(ch.cat))w-=2}
 if(i===n-1&&!openEnd){const lm=mod(seg.notes.at(-1).m-K);
  if(x===7&&!isMinQ(ch.q)&&(lm===2||lm===11))w+=2.7;
  if(isDimQ(ch.q)||ch.q==='aug')w-=4;
  if(x===2&&isMinQ(ch.q))w-=1.5;if(x===0&&maj&&isMinQ(ch.q))w-=3}
 return w}
/* ---------- endings: land home, or leave it open (Joni Mitchell, Radiohead, Nick Drake, Crosby) ---------- */
function hzOpenEnd(){const e=$('hzEnding');return !!(e&&e.value==='open')}
function hzOpenEndAdj(ch,K,mode){const x=mod(ch.r-K),maj=mode!=='minor';let w=0;
 if(x===0&&ch.b==null&&!HZ_SUS.has(ch.q)&&!HZ_ADD9.has(ch.q))w-=5;
 if(x===0&&(HZ_SUS.has(ch.q)||HZ_ADD9.has(ch.q)))w+=4.5;if(x===0&&ch.b!=null)w+=3.5;
 if(x!==0)w+=3.5;if(x===5)w+=1.2;if(maj&&x===9)w+=1;if(!maj&&x===8)w+=1;if(maj&&(x===8||x===10)&&!isMinQ(ch.q))w+=1.2;if(x===7&&isDom(ch.q))w-=1.5;return w}
(function(){const go=()=>{const e=$('hzEnding');if(e&&!e.dataset.on){e.dataset.on='1';e.addEventListener('change',()=>{if(hz.notes.length){hzCompute();hzSay(e.value==='open'?'Endings now stay open: a sus or added-9 home chord, the 4, the 6 or a borrowed chord instead of landing hard on 1.':'Endings land home on 1 again.')}})}};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else setTimeout(go,0)})();
/* ---------- sequences: when the melody repeats a figure higher or lower, the chords move with it (Overjoyed) ---------- */
function hzFindSequence(segs){const ms=segs.map(s=>s.notes[0].m),bs=segs.map(s=>s.beats),n=ms.length,S=hzScalePcs();let best=null;
 const dia=m=>{let k=0;for(let x=0;x<mod(m);x++)if(S.includes(x))k++;return k+7*Math.floor(m/12)};
 for(let L=2;L<=5;L++)for(let a=0;a+2*L<=n;a++){for(let b=a+L;b+L<=n;b++){let real=true,tonal=true;for(let k=0;k<L;k++){if(Math.abs(bs[a+k]-bs[b+k])>1e-6){real=tonal=false;break}if(k<L-1){if(ms[a+k+1]-ms[a+k]!==ms[b+k+1]-ms[b+k])real=false;if(dia(ms[a+k+1])-dia(ms[a+k])!==dia(ms[b+k+1])-dia(ms[b+k]))tonal=false}}
   const t=ms[b]-ms[a];if(!t||(!real&&!tonal))continue;const sc=L*2+(real?1:0)-(b-a-L)*.5;if(!best||sc>best.sc)best={a,b,L,t,real,steps:dia(ms[b])-dia(ms[a]),sc}}}
 return best}
/* ---------- line cliché option: when the melody itself walks by semitones over one root (A G♯ G F♯ → Am Am(maj7) Am7 Am6; C B B♭ A → C Cmaj7 C7 C6; G G♯ A B♭ → C C+ C6 C7), offer the held-root cliché ---------- */
const HZ_CLRUNS=[{iv:[0,11,10,9],q:['maj','maj7','7','6'],min:false},{iv:[0,11,10,9],q:['min','mmaj7','m7','m6'],min:true},{iv:[7,8,9,10],q:['maj','aug','6','7'],min:false},{iv:[3,2,1,0],q:['min','min','min','min'],skip:true}];
/* ---------- walking bass option: the bass walks down (or up) by step under the whole line, the chords chosen to fit it (Dear Prudence, While My Guitar Gently Weeps, A Whiter Shade of Pale; up: gospel and Motown) ---------- */
function hzBassLine(slots){return slots.map(s=>hzBassOf(s.ch))}
function hzWalkScore(bl,dir){let steps=0,bad=0;for(let i=1;i<bl.length;i++){const d=mod(bl[i]-bl[i-1]+6)-6;if(d===0)continue;if(Math.sign(d)===dir&&Math.abs(d)<=2)steps++;else bad++}return {steps,bad}}
function hzWalkOption(style,segs){if(!['diatonic','borrowed','chromatic'].includes(style)||segs.length<4)return null;let best=null;
 for(const dir of [-1,1]){window.HZ_BASSDIR=dir;let sl=null;try{sl=dpRun(style,segs,new Map())}finally{window.HZ_BASSDIR=0}if(!sl)continue;{const f=sl[0].ch;if(isDimQ(f.q)||['passing','secondary','tritone','iiV'].includes(f.cat))continue;const {K}=hzKey(),l=sl.at(-1).ch;if(l.r===K&&l.b!=null&&!hzOpenEnd()){delete l.b;delete l.inv}}const sc=hzWalkScore(hzBassLine(sl.slice(0,-1)),dir);if(sc.steps>=Math.min(4,segs.length-1)&&sc.bad<=Math.max(1,Math.floor(segs.length/6))){const v=sc.steps-sc.bad*2+(dir<0?.5:0);if(!best||v>best.v)best={v,sl,dir}}}
 if(!best)return null;return {segs,slots:best.sl,walk:best.dir,tag:best.dir<0?'walking bass (down)':'walking bass (up)'}}
function hzClicheOption(style,segs,base){if(!base||!['chromatic','jazz','borrowed'].includes(style)||segs.length<3)return null;const {K,mode}=hzKey(),kp=hzKP(K,mode),ms=segs.map(x=>mod(x.notes[0].m));
 const G=[];ms.forEach((m,k)=>{if(G.length&&G.at(-1).m===m)G.at(-1).ix.push(k);else G.push({m,ix:[k]})});
 const slots=base.slots.map(x=>({...x,ch:{...x.ch}}));let used=0;
 for(let g=0;g+2<G.length;g++){let hit=null;
  for(const run of HZ_CLRUNS){if(run.skip)continue;for(let start=0;start<=1&&!hit;start++){const L=run.iv.length-start;if(L<3||g+L>G.length)continue;
   for(let r=0;r<12;r++){let okr=true;for(let k=0;k<L;k++)if(mod(G[g+k].m-r)!==run.iv[start+k]){okr=false;break}if(!okr||!kp.includes(r))continue;if(pcsOf(r,run.min?'min':'maj').filter(p=>kp.includes(p)).length<3)continue;if(!hit||mod(r-K)===0)hit={r,run,start,L}}}if(hit)break}
  if(!hit)continue;for(let k=0;k<hit.L;k++){const q=hit.run.q[hit.start+k];G[g+k].ix.forEach(ix=>{slots[ix].ch={r:hit.r,q,cat:'cliche',deg:DN(mod(hit.r-K)),label:'Line cliché: one chord, an inner line walking with your melody'};slots[ix].d=C.CHORDS[q].find(x=>C.DEG[x]===mod(ms[ix]-hit.r))||'1';slots[ix].ext=false;slots[ix].clash=false})}
  used++;g+=hit.L-1}
 if(!used)return null;return {segs,slots,cliche:true,tag:'line cliché'}}
function hzSeqOption(style,segs,base){if(!base||!['diatonic','borrowed','chromatic','jazz'].includes(style))return null;const sq=hzFindSequence(segs);if(!sq)return null;const {K,mode}=hzKey(),kp=hzKP(K,mode),S=hzScalePcs();
 const slots=base.slots.map(s=>({...s,ch:{...s.ch}}));const gap=sq.b-sq.a,ms=segs.map(x=>x.notes[0].m),starts=[sq.a,sq.b];
 const dia=m=>{let k=0;for(let x=0;x<mod(m);x++)if(S.includes(x))k++;return k+7*Math.floor(m/12)};for(let c=sq.b+gap;c+sq.L<=segs.length;c+=gap){const p0=starts.at(-1);let okc=sq.real?ms[c]-ms[p0]===sq.t:dia(ms[c])-dia(ms[p0])===sq.steps;for(let k=0;k<sq.L-1&&okc;k++){if(sq.real?ms[c+k+1]-ms[c+k]!==ms[p0+k+1]-ms[p0+k]:dia(ms[c+k+1])-dia(ms[c+k])!==dia(ms[p0+k+1])-dia(ms[p0+k]))okc=false;if(Math.abs(segs[c+k].beats-segs[p0+k].beats)>1e-6)okc=false}if(!okc)break;starts.push(c)}
 const kinds=hzKinds(mode);
 for(let k=0;k<sq.L;k++){const src=slots[sq.a+k].ch,tgt=sq.b+k;let ch;
  if(sq.real&&style!=='diatonic'){ch={...src,r:mod(src.r+sq.t),b:src.b!=null?mod(src.b+sq.t):undefined,cat:'sequence',deg:DN(mod(src.r+sq.t-K)),label:'Sequence: moves with your melody'};if(ch.b===undefined)delete ch.b}
  else{const idx=S.indexOf(src.r);if(idx<0)return null;const ni=mod(idx+sq.steps,7),r=S[ni];const QV=HZQ[style==='jazz'?'colour':($('hzVocab').value||'sevenths')]||HZQ.sevenths;let q=src.q;if(!pcsOf(r,q).every(p=>kp.includes(p))){q=QV[kinds[ni]];if(!pcsOf(r,q).every(p=>kp.includes(p)))q=HZQ.triads[kinds[ni]]}ch={r,q,cat:style==='diatonic'?'diatonic':'sequence',deg:DN(mod(r-K)),label:'Sequence: moves with your melody (in the key)'};if(style==='diatonic')delete ch.label}
  const seg=segs[tgt],sw=segWeight(ch,seg,tgt,segs.length,style==='diatonic'?'diatonic':'jazz',K);if(!sw)return null;slots[tgt]={ch,d:sw.d,ext:sw.ext,clash:false}}
 if(starts.length>2){for(let r=2;r<starts.length;r++){const prevS=starts[r-1],cur=starts[r];for(let k=0;k<sq.L;k++){const src=slots[prevS+k].ch,t=ms[cur]-ms[prevS];let ch;if(sq.real&&style!=='diatonic'){ch={...src,r:mod(src.r+t),deg:DN(mod(src.r+t-K))};if(src.b!=null)ch.b=mod(src.b+t)}else{const idx=S.indexOf(src.r);if(idx<0)return null;const ni=mod(idx+sq.steps,7),rr=S[ni];let q=src.q;if(!pcsOf(rr,q).every(p=>kp.includes(p))){const QV=HZQ[style==='jazz'?'colour':($('hzVocab').value||'sevenths')]||HZQ.sevenths;q=QV[kinds[ni]];if(!pcsOf(rr,q).every(p=>kp.includes(p)))q=HZQ.triads[kinds[ni]]}ch={...src,r:rr,q,deg:DN(mod(rr-K))};delete ch.b}
   const sw=segWeight(ch,segs[cur+k],cur+k,segs.length,style==='diatonic'?'diatonic':'jazz',K);if(!sw)return null;slots[cur+k]={ch,d:sw.d,ext:sw.ext,clash:false}}}}
 return {segs,slots,seq:sq,tag:'follows your sequence'}}
/* ---------- change the chord halfway through a long note ---------- */
/* ---------- let the harmony move under long notes (Jobim, Brian Wilson, Radiohead): split every long note into tied pieces on the chord grid ---------- */
function hzSplitLong(){if(!hz.notes.length){hzSay('Add a melody first.');return}if(hzLockBlock&&hzLockBlock())return;const rm=$('hzRhythm').value,step=rm==='bar'?hzBarLen():2,tm=hzTiming();
 const plan=[];tm.forEach(o=>{const n=o.n,t=o.t,end=t+n.len;if(n.len<step*1.5-1e-6)return;const cuts=[];for(let c=Math.ceil((t+1e-6)/step)*step;c<end-1+1e-6;c+=step)if(c-t>=1-1e-6)cuts.push(c);if(cuts.length)plan.push({n,t,end,cuts})});
 if(!plan.length){hzSay(`No notes are long enough: a note needs at least ${+(step*1.5).toFixed(2)} beats for the chord to move under it.`);return}
 hzSnapshot();let pieces=0;plan.reverse().forEach(({n,t,end,cuts})=>{const orig=JSON.parse(JSON.stringify(n)),idx=hz.notes.indexOf(n),bounds=[t,...cuts,end],made=[];
  for(let j=0;j<bounds.length-1;j++){const len=+(bounds[j+1]-bounds[j]).toFixed(4);let q;if(j===0){q=n}else{q=JSON.parse(JSON.stringify(orig));delete q.with;delete q.ring;delete q.x;q.chord=true}q.len=len;made.push(q)}
  made.forEach((q,j)=>{if(j<made.length-1){hzSetConn(q,'tie');delete q.gap}else{if(orig.conn!==undefined||orig.tie||orig.leg){q.conn=orig.conn;q.tie=orig.tie;q.leg=orig.leg}else hzSetConn(q,'pick');if(orig.gap)q.gap=orig.gap;else delete q.gap}});
  hz.notes.splice(idx+1,0,...made.slice(1));pieces+=made.length-1});
 if(rm==='note'||rm==='manual'){}hzChanged();hzSay(`${plan.length} long note${plan.length>1?'s':''} now ring${plan.length>1?'':'s'} on over ${pieces} more chord${pieces>1?'s':''}: the melody is tied, so it sounds the same, while the harmony moves underneath (the way Jobim and Brian Wilson recolour a held note). Undo puts them back.`)}
(function(){const go=()=>{const r=$('hzRhythm');if(!r||$('hzUnderBtn'))return;const lab=r.closest('label');const b=document.createElement('button');b.type='button';b.className='btn small';b.id='hzUnderBtn';b.textContent='✂ Let chords move under long notes';b.setAttribute('data-gl-title','Splits every long note into tied pieces on the chord grid (every 2 beats, or every bar), so the harmony can change while the note rings on. The melody sounds the same. Undo puts it back.');b.addEventListener('click',hzSplitLong);const w=document.createElement('div');w.className='hzUnderRow';w.append(b);lab.after(w)};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else setTimeout(go,0)})();
function hzSplitForChord(opt,i){const seg=opt.segs[i];if(!seg)return;let n=seg.notes.reduce((a,x)=>x.len>a.len?x:a,seg.notes[0]);if(!n||n.len<1){hzSay('This note is too short to change the chord under it.');return}if(hzLockBlock&&hzLockBlock())return;hzSnapshot();
 const idx=hz.notes.indexOf(n),half=+(n.len/2).toFixed(4),n2=JSON.parse(JSON.stringify(n));delete n2.with;n.len=half;n2.len=half;n2.chord=true;delete n2.ring;if(n.x){delete n2.x}hzSetConn(n,'tie');hz.notes.splice(idx+1,0,n2);
 hzChanged();const o2=curOpt();if(o2){const k=o2.segs.findIndex(s=>s.notes.includes(n2));if(k>=0){hz.swapAt=k;hz.selSlot=k;hzRender()}}hzSay('The note now holds over two chords: the melody keeps ringing (tied) while the chord changes underneath. Pick the second chord below.')}

/* ---------- readable chord cards: the melody notes by name and degree, and hover titles on every dot ---------- */
function hzNoteLetter(m){return C.noteName(m).replace(/-?\d+$/,'')}
function hzChordDegName(ch,pc){if(!ch)return '';const iv=mod(pc-ch.r),d=(C.CHORDS[ch.q]||[]).find(x=>C.DEG[x]===iv);if(d)return d==='1'?'root':d;const t=isDom(ch.q)?{1:'♭9',2:'9',3:'♯9',6:'♯11',8:'♭13',9:'13'}[iv]:isMinQ(ch.q)?{2:'9',5:'11',9:'6'}[iv]:{2:'9',6:'♯11',9:'6'}[iv];return t?t+' (colour)':C.degreeName(iv)+' (outside the chord)'}
function hzDotTitles(frets,mel,ch){const {K}=hzKey(),nm=ch?C.chordName(ch.r,ch.q):'';return frets.map((f,s)=>{if(f==null)return null;const p=T[s]+f,pc=mod(p);const cd=hzChordDegName(ch,pc);return `${hzNoteLetter(p)}${s===mel?' (melody)':''} · ${DN(mod(p-K))} of the key${cd&&nm?` · ${cd==='root'?'the root':'the '+cd} of ${nm}`:''} · ${C.STRINGS?C.STRINGS[s]:''} string${f===0?' open':' fret '+f}`.replace(' ·  string',' ·')})}
(function(){const orig=window.glChordBox;if(!orig||orig._gl)return;const wrap=function(frets,opt){const svg=orig(frets,opt||{});const t=opt&&opt.titles;if(t){const NS='http://www.w3.org/2000/svg';const dots=[...svg.querySelectorAll('circle')];let k=0;frets.forEach((f,s)=>{if(f==null)return;const c=dots[k++];if(!c||!t[s])return;const ti=document.createElementNS(NS,'title');ti.textContent=t[s];c.append(ti);c.style.cursor='help'})}return svg};wrap._gl=1;window.glChordBox=wrap})();
function hzCardsClarity(){const opt=curOpt(),row=$('hzRow');if(!opt||!row||row.dataset.clear)return;row.dataset.clear='1';const {K,mode}=hzKey();
 row.querySelectorAll('.hzCard').forEach(c=>{const i=+c.dataset.i,s=opt.slots[i],seg=opt.segs[i];if(!s||!seg)return;const top=c.querySelector('.hzCardTop small');
  if(top){top.textContent='';top.classList.add('hzMelLine');top.append(document.createTextNode('Melody '),el('b','',seg.notes.map(n=>hzNoteLetter(n.m)).join(' ')),document.createTextNode(` (${seg.notes.map(n=>DN(mod(n.m-K))).join(' ')})`));top.setAttribute('data-gl-title',seg.notes.map(n=>`${hzNoteLetter(n.m)}: ${DN(mod(n.m-K))} of ${R[K]} ${mode}`).join(' · '))}
  const em=[...c.children].find(x=>x.tagName==='EM'&&/^melody =/.test(x.textContent));if(em){const n0=seg.notes[0],n1=seg.notes[1],cd=hzChordDegName(s.ch,mod(n0.m)),inCh=m=>pcsOf(s.ch.r,s.ch.q).includes(mod(m));if(!inCh(n0.m)&&n1&&inCh(n1.m)&&Math.abs(n1.m-n0.m)<=2){const c1=hzChordDegName(s.ch,mod(n1.m));em.textContent=`${hzNoteLetter(n0.m)} leans onto ${hzNoteLetter(n1.m)}, ${c1==='root'?'the root':'the '+c1} of ${slotName(s,opt)}`;em.setAttribute('data-gl-title','An appoggiatura: the note on the beat sits outside the chord and steps onto a chord note. The little rub is the point (This Boy, In My Life).')}else em.textContent=`${hzNoteLetter(n0.m)} is ${cd==='root'?'the root':'the '+cd} of ${slotName(s,opt)}`;em.classList.add('hzMelRole');const ro=hzRoleOf(s.ch.r,s.ch.q,mod(n0.m)),fm=ro&&HZ_FEEL.find(f=>f[0]===ro.fam);if(fm){const t=el('small','hzFeelTag hzPal-'+fm[0],fm[3]);t.setAttribute('data-gl-title',`${fm[1]}: ${fm[2]}. Swap chord shows other feelings for this note.`);em.after(t)}}
  const dg=[...c.querySelectorAll(':scope > small')].find(x=>/^degree /.test(x.textContent));if(dg)dg.textContent=dg.textContent.replace(/^degree ([^ ·]+)/,'Chord on $1 of the key')})}

/* ===== Find my key: which key (and mode) does the melody sit in? =====
   Heuristic key scoring considers both stable notes and phrase endings; short or ambiguous excerpts can suggest several keys.
   Scores all 72 keys (12 tonics x major, minor, Dorian, Phrygian, Lydian, Mixolydian) by how many of the notes fit the
   scale (length- and beat-weighted), how well the weighted notes match a key profile (Krumhansl-Kessler, modes with
   their colour degree swapped in), and where home is heard: the tonic chord on the downbeats, the first and last note.
   "Use" changes the key without moving any note (the key select normally transposes the line). */
const HZ_KF_DEG=['1','♭2','2','♭3','3','4','♯4','5','♭6','6','♭7','7'];
const HZ_KF_NAME={major:'major',minor:'minor',dorian:'Dorian',phrygian:'Phrygian',lydian:'Lydian',mixolydian:'Mixolydian'};
const HZ_KF_PRIOR={major:.45,minor:0,dorian:-.1,phrygian:-.45,lydian:-.45,mixolydian:-.35};
const HZ_KF_COLOUR={dorian:[9,'the bright 6','minor'],phrygian:[1,'the dark ♭2','minor'],lydian:[6,'the floating ♯4','major'],mixolydian:[10,'the bluesy ♭7','major']};
const HZ_KF_KKM=[6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88],HZ_KF_KKm=[6.33,2.68,3.52,5.38,2.60,3.53,2.54,4.75,3.98,2.69,3.34,3.17];
const hzKfSw=(a,i,j)=>{const b=a.slice();[b[i],b[j]]=[b[j],b[i]];return b};
const HZ_KF_PROF={major:HZ_KF_KKM,minor:HZ_KF_KKm,dorian:hzKfSw(HZ_KF_KKm,8,9),phrygian:hzKfSw(HZ_KF_KKm,1,2),lydian:hzKfSw(HZ_KF_KKM,5,6),mixolydian:hzKfSw(HZ_KF_KKM,10,11)};
function hzKfCorr(h,prof,t){let mx=0,my=0;for(let i=0;i<12;i++){mx+=h[(t+i)%12];my+=prof[i]}mx/=12;my/=12;let n=0,dx=0,dy=0;for(let i=0;i<12;i++){const a=h[(t+i)%12]-mx,b=prof[i]-my;n+=a*b;dx+=a*a;dy+=b*b}return dx&&dy?n/Math.sqrt(dx*dy):0}
function hzKfNotes(){return hzTiming().filter(o=>!o.n.ph&&o.n.m!=null&&!(o.n.x&&(o.n.x.dead||o.n.x.perc))).map(o=>({m:o.n.m,len:o.n.len,t:o.t,with:(o.n.with||[]).filter(e=>!e.gen&&e.m!=null).map(e=>e.m)}))}
function hzKfRank(notes){notes=notes||hzKfNotes();if(!notes.length)return [];const bar=hzBarLen(),beat=hzBeatLen(),h=new Array(12).fill(0),db=new Array(12).fill(0);
 notes.forEach((n,k)=>{let w=Math.max(.25,Math.min(n.len,4));const ph=n.t%bar;if(ph<1e-6||bar-ph<1e-6){w*=1.6;db[mod(n.m)]+=1}else if(Math.abs(n.t/beat-Math.round(n.t/beat))<1e-6)w*=1.15;if(k===0)w*=1.3;if(k===notes.length-1)w*=1.35;h[mod(n.m)]+=w;n.with.forEach(e=>{h[mod(e)]+=w*.4})});
 const tot=h.reduce((a,b)=>a+b,0)||1,dbt=db.reduce((a,b)=>a+b,0),first=mod(notes[0].m),last=mod(notes[notes.length-1].m),pcs=new Set(notes.map(n=>mod(n.m))),out=[];
 for(let t=0;t<12;t++)for(const mode in HZ_SCALES){const sc=new Set(HZ_SCALES[mode].map(x=>mod(t+x)));let fit=0;const outside=[];
  for(let p=0;p<12;p++){if(!h[p])continue;if(sc.has(p))fit+=h[p];else if(mode==='minor'&&mod(p-t)===11)fit+=h[p]*.85}
  notes.forEach(n=>{const p=mod(n.m);if(!sc.has(p)&&!(mode==='minor'&&mod(p-t)===11))outside.push(p)});fit/=tot;
  const tri=[t,mod(t+HZ_SCALES[mode][2]),mod(t+7)];let ev=0;if(last===t)ev+=1.1;else if(last===tri[2])ev+=.6;else if(tri.includes(last))ev+=.1;if(first===t)ev+=.35;else if(tri.includes(first))ev+=.1;
  const dbTri=dbt?tri.reduce((a,p)=>a+db[p],0)/dbt:0;ev+=1.1*h[t]/tot+1.3*tri.reduce((a,p)=>a+h[p],0)/tot+1.2*hzKfCorr(h,HZ_KF_PROF[mode],t)+(dbt>=2?1.8*dbTri:0);
  const col=HZ_KF_COLOUR[mode],hasCol=!col||pcs.has(mod(t+col[0]));
  const away=col&&last!==t&&first!==t?-.6:0;
  out.push({t,mode,score:8.5*fit+ev+HZ_KF_PRIOR[mode]+away+(hasCol?0:-.6),fit,outside,hasCol,first,last,dbTri,dbt,n:notes.length,raised7:mode==='minor'&&pcs.has(mod(t+11))})}
 return out.sort((a,b)=>b.score-a.score)}
function hzKfKeyName(t){const o=[...$('hzKey').options].find(x=>+x.value===t);return o?o.textContent.trim():C.noteName(60+t).replace(/\d/g,'')}
function hzKfLabel(c){return hzKfKeyName(c.t)+' '+HZ_KF_NAME[c.mode]}
function hzKfSpell(c,p){const r=mod(p-c.t),dg=HZ_KF_DEG[r],num=+dg.replace(/[♭♯]/g,''),L='CDEFGAB',NAT=[0,2,4,5,7,9,11],tn=hzKfKeyName(c.t),li=(L.indexOf(tn[0])+num-1)%7,d=mod(p-NAT[li]);
 return d===0?L[li]:d===1?L[li]+'♯':d===11?L[li]+'♭':C.noteName(60+p).replace(/\d/g,'')}
function hzKfWhy(c){const nm=hzKfLabel(c),N=c.n,parts=[];const uniq=[...new Set(c.outside)];
 if(!uniq.length)parts.push(`All ${N} note${N===1?'':'s'} ${N===1?'is':'are'} in ${nm}${c.raised7?' (counting the raised 7 that minor tunes use to lead home)':''}`);
 else parts.push(`${N-c.outside.length} of ${N} notes are in ${nm} (outside: ${uniq.map(p=>`${HZ_KF_DEG[mod(p-c.t)]} ${hzKfSpell(c,p)}`).join(', ')})`);
 const home=hzKfSpell(c,c.t);parts.push(c.last===c.t?`it ends on ${home}, the home note`:c.first===c.t?`it starts on ${home}, the home note`:c.dbt>=2&&c.dbTri>=.5?`its strong beats land on the notes of the ${home} home chord`:`${home} feels like home`);
 let s=parts.join(', and ')+'.';const col=HZ_KF_COLOUR[c.mode];if(col&&c.hasCol)s+=` The ${hzKfSpell(c,mod(c.t+col[0]))} (${col[1]}) is what makes it ${HZ_KF_NAME[c.mode]} rather than plain ${col[2]}.`;return s}
/* the best few that are really different choices (a mode only when its colour note is there) */
function hzKfPicks(r){const best=r[0],res=[best];for(const c of r.slice(1)){if(res.length>=3)break;if(!c.hasCol||c.fit<.88||best.score-c.score>2.2)continue;if(res.some(x=>x.t===c.t&&x.mode===c.mode))continue;res.push(c)}return res}
function hzKfCur(r){const {K}=hzKey(),m=hzModal();return r.find(c=>c.t===K&&c.mode===m)}
function hzKfUse(c){const nm=hzKfLabel(c);hzSnapshot();hz.lastK=c.t;hz.lastMode=c.mode;$('hzKey').value=String(c.t);$('hzMode').value=c.mode;hz.kf=null;hz.kfSig=null;hzRenderPad();hzChanged();hz.kf=null;hz.kfNote=`Key set to ${nm}. Your notes stayed where they were.`;hzKfRender();
 hzSay(`Key set to ${nm}. Your notes stayed exactly where they were; the degree numbers and the chords now follow ${nm}. Undo puts the old key back.`)}
function hzKfSig(){return hz.notes.map(n=>n.m).join(',')+'|'+$('hzKey').value+$('hzMode').value}
function hzKfRender(){const box=$('hzKeyFind');if(!box)return;box.replaceChildren();const st=hz.kf;
 if(hz.kfNote){const m=el('div','hzKFMsg');m.append(el('span','',hz.kfNote),btn('↶ Undo','btn small',()=>hzUndoStep(),'Put the key (and your notes) back'));box.append(m)}
 const findBtn=btn('Find my key','btn small hzKfBtn',()=>{hz.kf=hz.kf==='open'?null:'open';hzKfRender()},'Listens to your melody and suggests the key it sits in');findBtn.setAttribute('aria-expanded',st==='open'?'true':'false');
 if(!st){box.append(findBtn);return}
 const card=el('div','hzKFCard'+(st==='hint'?' hzKFHint':''));box.append(card);const notes=hzKfNotes();
 const close=btn('✕','btn small hzKfX',()=>{if(st==='hint')hz.kfSig=hzKfSig();hz.kf=null;hzKfRender()},st==='hint'?'Keep the key you chose':'Close');
 if(notes.length<4){card.append(el('div','hzKFHead'),el('p','micro','Add at least 4 notes and I’ll listen for where home is.'));card.firstChild.append(el('b','','Find my key'),close);return}
 const r=hzKfRank(notes),picks=hzKfPicks(r),cur=hzKfCur(r),best=picks[0],curName=hzKfLabel(cur),isCur=best.t===cur.t&&best.mode===cur.mode;
 const head=el('div','hzKFHead');head.append(el('b','',st==='hint'?`Your notes look like ${hzKfLabel(best)}`:isCur?`${curName} fits best`:`Sounds like ${hzKfLabel(best)}`),close);card.append(head);
 if(st==='hint'){const outN=cur.outside.length;card.append(el('p','micro',`${outN} of ${cur.n} notes are outside ${curName}, so the degree numbers and chords will sound odd. ${hzKfWhy(best)}`))}
 else card.append(el('p','micro',hzKfWhy(best)));
 const row=el('div','hzKFRow');card.append(row);
 if(!isCur){const u=btn(`Use ${hzKfLabel(best)}`,'btn small primary',()=>hzKfUse(best),hzKfWhy(best));row.append(u)}
 const alts=picks.slice(1).filter(c=>!(c.t===cur.t&&c.mode===cur.mode));
 if(alts.length){row.append(el('span','micro hzKFOr',isCur||st!=='hint'?'Also fits:':'Or:'));alts.forEach(c=>row.append(btn(hzKfLabel(c),'',()=>hzKfUse(c),hzKfWhy(c))))}
 if(st==='hint')row.append(btn(`Keep ${curName}`,'',()=>{hz.kfSig=hzKfSig();hz.kf=null;hzKfRender()},'Keep the key you chose; this won’t ask again for this line'));
 card.append(el('p','micro hzKFNote',isCur?'Your current key already fits; the others are there if you want a different home.':'Your notes stay exactly where they are; only the key changes, and with it the degree numbers and the chords.'))}
/* a gentle nudge when the line clearly sits in another key */
function hzKfAuto(){if(!$('hzKeyFind'))return;if(hz.kfNote){hz.kfNote=null;hzKfRender()}if(hz.kf==='open'){hzKfRender();return}const notes=hzKfNotes();let want=false;
 if(notes.length>=5&&hz.kfSig!==hzKfSig()){const r=hzKfRank(notes),cur=hzKfCur(r),best=r[0];want=!!cur&&cur.fit<.8&&best.fit>=Math.max(.92,cur.fit+.15)&&!(best.t===cur.t&&best.mode===cur.mode)}
 const nw=want?'hint':null;if(nw!==hz.kf||nw){hz.kf=nw;hzKfRender()}}
{const _hzKfCh=hzChanged;hzChanged=function(){const r=_hzKfCh.apply(this,arguments);hz.lastMode=$('hzMode').value;try{hzKfAuto()}catch(e){}return r}}
window.GuitarLabHzKey={rank:()=>hzKfRank().slice(0,6).map(c=>({key:hzKfLabel(c),t:c.t,mode:c.mode,fit:+c.fit.toFixed(3),score:+c.score.toFixed(2),why:hzKfWhy(c)})),picks:()=>hzKfPicks(hzKfRank()).map(hzKfLabel)};
hzKfRender();
/* changing Scale: remember the old one so Undo can bring it back (the Key select has its own handler, see harm/inject.py) */
hz.lastMode=$('hzMode').value;
$('hzMode').addEventListener('change',()=>{const nw=$('hzMode').value,old=hz.lastMode||'major';if(nw!==old){hzSnapshot(null,old);hz.lastMode=nw}});

/* ===== Your chords: write a melody over a progression (21 Nov, songflow round 1) =====
   A progression (from the Progression generator, the chord tray, typed chords, or the current harmonization)
   becomes the fixed harmony of the Melody harmonizer: chord blocks above the tab, the chord's notes lit on the
   neck, "With my chords" playback, next-note ideas that know the next chord, a "Your chords" style in the results,
   and Melody ideas: lines built on the chords, each with a musical reason for every note. */
const HZP_STORE='guitarlab-hz-prog';
hz.prog=null;
function hzProgLoadStore(){try{const v=JSON.parse(localStorage.getItem(HZP_STORE)||'null');if(v&&Array.isArray(v.chords)&&v.chords.length&&v.chords.every(c=>Number.isInteger(c.r)&&C.CHORDS[c.q]&&Array.isArray(c.pcs)&&c.len>0))hz.prog=v}catch(e){}}
function hzProgStore(){try{if(hz.prog)localStorage.setItem(HZP_STORE,JSON.stringify(hz.prog));else localStorage.removeItem(HZP_STORE)}catch(e){}}
const hzPDeg=c=>DN(mod(c.r-hzKey().K));
/* ---------- chords from anywhere ---------- */
function hzCoreQ(q){if(C.CHORDS[q])return q;if(q==='mMaj7')return C.CHORDS.mmaj7?'mmaj7':'min';const G=window.GuitarLabGrips;const a=G?G.appQuality(q):'maj';return C.CHORDS[a]?a:'maj'}
function hzCorePcs(r,q){return [...new Set((C.CHORDS[q]||C.CHORDS.maj).map(d=>mod(r+(C.DEG[d]??0))))]}
function hzMakeChord(o,prev){const G=window.GuitarLabGrips,r=mod(o.r),q=hzCoreQ(o.q||'maj');const pcs=o.pcs&&o.pcs.length?[...new Set(o.pcs.map(x=>mod(x)))]:hzCorePcs(r,q);const bass=o.bass!=null&&mod(o.bass)!==r?mod(o.bass):null;
 let frets=Array.isArray(o.frets)&&o.frets.length===6&&o.frets.some(f=>f!=null)?o.frets.slice():null;if(!frets&&G)try{frets=G.grip({r,pcs,bass,prev})}catch(e){frets=null}
 return {r,q,pcs,bass,frets,label:o.label||(C.chordName?C.chordName(r,q):chord(r,q))+(bass!=null?'/'+R[bass]:''),why:o.why||'',len:o.len||hzBarLen(),own:o.own!=null?!!o.own:Array.isArray(o.frets)&&o.frets.length===6}}
function hzGuessKey(chs){let best=null;const minQ=c=>c.pcs.includes(mod(c.r+3))&&!c.pcs.includes(mod(c.r+4));
 // every chord that fits the key counts; a chord that doesn't costs extra; starting (or ending) on the key's own chord, or a 7th chord pointing at it, makes it likelier
 for(let K=0;K<12;K++)for(const mode of ['major','minor']){const S=HZ_SCALES[mode].map(x=>mod(K+x)),fits=c=>c.pcs.every(p=>S.includes(p)),home=c=>c.r===K&&minQ(c)===(mode==='minor');let s=0;
  chs.forEach(c=>{s+=c.pcs.filter(p=>S.includes(p)).length/c.pcs.length;if(!fits(c))s-=.5;if(c.pcs.includes(mod(c.r+4))&&c.pcs.includes(mod(c.r+10))&&mod(c.r+5)===K)s+=.6});
  const first=chs[0],last=chs.at(-1);if(home(first))s+=1;if(home(last))s+=fits(last)?.9:.3;if(chs.some(home))s+=.4;if(mode==='minor')s-=.15;
  if(!best||s>best.s)best={K,mode,s}}return best}
/* load a progression: {chords:[{r,q,pcs,bass,frets,label,why}], key, modal, src, title}; keepKey: leave the harmonizer's key alone */
function hzProgSet(p,o={}){const chs=[];let prev=null;p.chords.forEach(c=>{const x=hzMakeChord(c,prev);if(x.frets)prev=x.frets;chs.push(x)});if(!chs.length)return false;
 let K=p.key,modal=p.modal;if(K==null||!modal){const g=hzGuessKey(chs);K=g.K;modal=g.mode}
 if(!o.keepKey){hz.lastK=K;$('hzKey').value=String(K);if($('hzMode')&&HZ_SCALES[modal])$('hzMode').value=modal;hz.lastMode=$('hzMode').value;try{hzRenderPad()}catch(e){}}
 const each=o.len||hzBarLen();chs.forEach(c=>c.len=each);hz.prog={chords:chs,src:p.src||'',title:p.title||'',key:K,modal};hzProgStore();hzProgStyles(true);return true}
function hzProgClear(){hz.prog=null;hzProgStore();hzProgStyles(false);if(hz.style==='yours')hz.style='diatonic';hzChanged();hzProgBar();hzRenderMel();if(hz.idTab==='chords')hzIdeasRender();hzSay('Your chords are gone; the harmonizer chooses chords for your line again.')}
function hzProgStyles(on){const i=HZSTYLES.findIndex(s=>s.id==='yours');if(on&&i<0)HZSTYLES.unshift({id:'yours',name:'Your chords',desc:'Your own progression under your line. Each card says what the melody note does over your chord; Swap chord changes the chord in your progression too.'});if(!on&&i>=0)HZSTYLES.splice(i,1)}
/* ---------- time ---------- */
function hzProgLen(){return hz.prog?hz.prog.chords.reduce((a,c)=>a+c.len,0):0}
function hzProgOcc(upto){const L=hzProgLen();if(!L)return [];const end=Math.max(upto||0,L)+1e-6,out=[];for(let base=0;base<end-1e-3;base+=L){let t=base;hz.prog.chords.forEach((c,i)=>{if(t<end-1e-3)out.push({k:out.length,i,ts:t,te:t+c.len,c,rep:base>0});t+=c.len})}return out}
function hzProgEnd(){if(!hz.prog)return 0;const L=hzProgLen();return Math.max(L,Math.ceil((hzEndBeat()-1e-6)/L)*L)}
function hzProgAt(t){if(!hz.prog)return null;const L=hzProgLen(),tt=((t%L)+L)%L,base=t-tt;let a=0;for(let i=0;i<hz.prog.chords.length;i++){const c=hz.prog.chords[i];if(tt<a+c.len-1e-6)return {i,ts:base+a,te:base+a+c.len,c};a+=c.len}return null}
/* ---------- what a note does over a chord ---------- */
function hzRoles(c){const {K,mode}=hzKey(),S=hzKP(K,mode),r=c.r,iv=new Set(c.pcs.map(p=>mod(p-r))),M=new Map();
 const maj=iv.has(4),min=iv.has(3)&&!iv.has(4),dom=maj&&iv.has(10),sus=!iv.has(3)&&!iv.has(4),dim=iv.has(3)&&iv.has(6)&&!iv.has(7),sev=iv.has(10)||iv.has(11);
 const put=(i,lab,kind,w,word)=>{const pc=mod(r+i);if(!M.has(pc))M.set(pc,{pc,i,lab,kind,w,word,ct:iv.has(i)})};
 [0,4,3,11,10,7,6,8,9,2,5,1].forEach(i=>{if(!iv.has(i))return;
  if(i===0)put(0,'1','root',2,'the root: solid, home for this chord');else if(i===4)put(4,'3','guide',3,'the 3: what makes it major');else if(i===3)put(3,'♭3','guide',3,'the ♭3: what makes it minor');
  else if(i===11)put(11,'7','guide',2.6,'the 7: dreamy, leans up to the root');else if(i===10)put(10,'♭7','guide',2.5,dom?'the ♭7: bluesy, wants to fall a step':'the ♭7: mellow');
  else if(i===7)put(7,'5','fifth',1.4,'the 5: open, neutral');else if(i===6)put(6,dim?'♭5':'♯11',dim?'guide':'colour',dim?2.2:1.3,dim?'the ♭5: tense':'the ♯11: bright, floating');
  else if(i===8)put(8,'♯5','colour',1.4,'the ♯5: restless');else if(i===9)put(9,sev?'13':'6','colour',2.1,sev?'the 13: rich colour':'the 6: sweet colour');
  else if(i===2)put(2,sus&&!iv.has(5)?'2':'9',sus&&!iv.has(5)?'sus':'colour',2.2,sus&&!iv.has(5)?'the 2: open, unresolved':'the 9: airy colour');
  else if(i===5)put(5,sus?'4':'11',sus?'sus':'colour',sus?2.2:1.9,sus?'the 4: hangs, wants to fall to the 3':'the 11: soft, modern colour');
  else if(i===1)put(1,'♭9','colour',1.2,'the ♭9: dark tension')});
 const add=(i,lab,kind,w,word)=>{const pc=mod(r+i);if(M.has(pc)||!S.includes(pc)||iv.has(mod(i-1)))return;put(i,lab,kind,w,word)};
 if(!dim)add(2,'9','colour',2.2,'the 9: airy colour');
 if(maj&&!dom){add(9,'6','colour',2,'the 6: sweet colour');if(!iv.has(10))add(11,'7','colour',2,'the maj7: dreamy colour');add(6,'♯11','colour',1.3,'the ♯11: bright, floating')}
 if(dom)add(9,'13','colour',2,'the 13: rich colour');
 if(min){add(5,'11','colour',1.9,'the 11: soft, modern colour');add(10,'♭7','colour',1.8,'the ♭7: mellow, the m7 sound');add(9,'6','colour',1.5,'the 6: a brighter, Dorian minor')}
 if(sus)add(9,'6','colour',1.6,'the 6: open');
 return M}
function hzRoleOfM(c,m){const ro=hzRoles(c).get(mod(m));return ro||null}
/* avoid: a half step above a chord tone, not in the chord (the 4 over a major chord) */
function hzAvoid(c,m){const pc=mod(m);if(c.pcs.includes(pc))return false;return c.pcs.includes(mod(pc-1))}
/* ---------- Melody ideas: lines built on the chords, each with a reason ---------- */
const HZI_TYPES=[
 ['join','Joined-up line','Lands on the 3rd or 7th of each chord (the notes that give it its colour) and moves by a step or stays at every change, so the chords sound like one connected passage instead of block to block.'],
 ['hold','One note, new colours','One note rings over as many chords as it can and each chord gives it a new job, so the melody stays still while the harmony moves under it.'],
 ['arch','Climb to a high point','Starts low, climbs to one high point about two-thirds of the way in, then comes back down: the shape most memorable melodies have.'],
 ['qa','Question and answer','The first half stops on an unfinished note, like a question; the second half starts with the same notes and answers it by landing home.'],
 ['fall','Falling line','Walks down by step from chord to chord, like a bass line on top: calm and settling.'],
 ['colour','Your colours','Sits on the colour notes (the 9, 6, maj7 and 11) wherever a chord has room for them: lush and open.'],
 ['rise','Rising line','Climbs by step from chord to chord: it lifts, good for a chorus or a build.']];
const HZI_REG={low:[52,69],mid:[57,76],high:[62,81]};
function hzIOpt(){if(!hz.iOpt){let o=null;try{o=JSON.parse(localStorage.getItem('guitarlab-hz-ideas')||'null')}catch(e){}hz.iOpt=Object.assign({rhythm:'lead',reg:'mid',show:'all'},o||{})}return hz.iOpt}
function hzIOptSave(){try{localStorage.setItem('guitarlab-hz-ideas',JSON.stringify(hz.iOpt))}catch(e){}}
function hzTension(c){const {K}=hzKey(),iv=new Set(c.pcs.map(p=>mod(p-c.r))),d=mod(c.r-K);let t=1;if(iv.has(4)&&iv.has(10))t=3;else if([5,7,10].includes(d))t=2.2;else if(d===2)t=1.6;if(!c.pcs.every(p=>hzKP(K,hzKey().mode).includes(p)))t+=.6;return t}
/* positions: one pass (two for short loops). A question and answer is a period: the question takes one pass and
   the answer the next (8 bars over 4 chords); when your loop ends away from home but starts there, the answer
   lands on the first chord as it comes round again. */
function hzIdeaPositions(type){const chs=hz.prog.chords,n=chs.length,{K}=hzKey(),passes=type==='qa'?(n<=2?4:n<=6?2:1):type==='arch'?(n<=2?4:n===3?3:n===4?2:1):(n<=3?2:1);const L=hzProgLen(),P=[];
 for(let p=0;p<passes;p++){let t=p*L;chs.forEach((c,i)=>{P.push({i,c,ts:t,te:t+c.len,roles:hzRoles(c),pass:p,half:type==='qa'&&passes>=2&&p<passes/2});t+=c.len})}
 if(type==='qa'&&chs.at(-1).r!==K&&chs[0].r===K){const t=passes*L,c=chs[0];P.push({i:0,c,ts:t,te:t+c.len,roles:hzRoles(c),pass:passes,landing:true})}
 return P}
function hzIdeaDP(P,type,o,rnd,fixFirst){const [lo,hi]=HZI_REG[o.reg]||HZI_REG.mid,{K}=hzKey(),n=P.length,tonicIdx=P.map(p=>p.c.r===K);
 const cands=P.map(p=>{const out=[];p.roles.forEach(ro=>{for(let m=lo;m<=hi;m++)if(mod(m)===ro.pc)out.push({m,ro})});return out});
 // the arch: a planned height for every chord, peaking on the chord with the most pull
 let peak=-1;if(type==='arch'&&n>=3){const a=Math.max(1,Math.ceil(n*.45)),b=Math.max(a,Math.min(n-3,Math.floor(n*.75)));let bt=-1;for(let k=a;k<=b;k++){const tv=hzTension(P[k].c)+k*.01;if(tv>bt){bt=tv;peak=k}}}
 const plan=k=>{if(peak<0)return null;const s=lo+.3*(hi-lo),pk=lo+.88*(hi-lo),e=lo+.38*(hi-lo);return k<=peak?s+(pk-s)*(k/peak):pk+(e-pk)*((k-peak)/Math.max(1,n-1-peak))};
 const two=type==='qa'&&P.some(p=>p.half),h=type==='qa'?(two?P.filter(p=>p.half).length:Math.ceil((n-(P[n-1].landing?1:0))/2)):-1,keyDeg=m=>mod(m-K);
 const homeEnd=tonicIdx[n-1],lastC=P[n-1].c;let qPath=null;
 const KW={join:{guide:1.45,root:.75,fifth:.7,colour:1,sus:1.2},hold:{guide:.6,root:.6,fifth:.6,colour:.85,sus:.6},arch:{guide:1.15,root:.85,fifth:.8,colour:1.1,sus:1},qa:{guide:1.1,root:1,fifth:.9,colour:.9,sus:1},fall:{guide:1,root:.9,fifth:.9,colour:.95,sus:1},rise:{guide:1,root:.9,fifth:.9,colour:.95,sus:1},colour:{guide:1.15,root:.4,fifth:.45,colour:1.9,sus:1.3}}[type];
 const noise=()=>rnd?(rnd()-.5)*1.3:0,mid=(lo+hi)/2,Rg=hi-lo;
 // a question rises a little and stops up in the air; the answer comes back down to land
 const qPlan=k=>type!=='qa'?null:k<h?lo+Rg*(.42+.2*(k/Math.max(1,h-1))):lo+Rg*(.6-.28*((k-h)/Math.max(1,n-1-h)));
 const ns=(k,x)=>{let s=x.ro.w*(KW[x.ro.kind]||1);if(type==='join'||type==='hold'||type==='colour')s-=.05*Math.abs(x.m-mid);if(type==='qa')s-=.16*Math.abs(x.m-qPlan(k));
  if(peak>=0){s-=.36*Math.abs(x.m-plan(k));if(k===peak&&(x.ro.kind==='colour'||x.ro.kind==='guide'))s+=1.1}
  if(type==='fall'&&k===0)s+=x.m>=hi-5?1.6:-.4;if(type==='rise'&&k===0)s+=x.m<=lo+6?1.6:-.4;
  if(type==='qa'){const d=keyDeg(x.m);if(k===h-1){if([2,7,11,10,5].includes(d))s+=1.6;if(d===0)s-=1.8;if(d===4||d===3)s-=.6}
   if(k===n-1){if(homeEnd){if(d===0)s+=2.6;else if(d===4||d===3)s+=1.4;else s-=.8}else{const ci=mod(x.m-lastC.r);if(ci===0)s+=2;else if(ci===3||ci===4)s+=1.3;else if(x.ro.kind==='colour')s-=.8}}}
  if(k===n-1&&tonicIdx[k]&&type!=='qa'&&type!=='hold'){const d=keyDeg(x.m);if(d===0)s+=1.2;else if(d===4||d===3)s+=.9}
  if(qPath&&k>=h&&k-h<qPath.length&&x.m===qPath[k-h].m)s-=1.8;
  if(k===0&&x.ro.kind==='guide')s+=.3;if(fixFirst&&k===fixFirst.k){if(x.m===fixFirst.m)s+=2.6;else if(mod(x.m)===mod(fixFirst.m))s+=1}
  return s+noise()};
 const tr=(k,a,b)=>{const d=b.m-a.m,ad=Math.abs(d);
  if(type==='hold'){let s=ad===0?5:ad<=2?.8:-3;if(ad===0&&a.ro.lab!==b.ro.lab)s+=.9;return s}
  if(type==='fall'){if(d<=-1&&d>=-3)return 3;if(d===0)return .3;if(d>=-5&&d<=-4)return .6;if(d>0)return -2.5-.3*d;return -2}
  if(type==='rise'){if(d>=1&&d<=3)return 3;if(d===0)return .3;if(d>=4&&d<=5)return .6;if(d<0)return -2.5+.3*d;return -2}
  if(type==='arch'){return ad===0?.2:ad<=2?1:ad<=5?.6:ad<=7?0:-1.5}
  if(type==='qa'){return ad===0?1:ad<=2?2:ad<=4?.7:ad===5?-.3:-2}
  const st=type==='colour'?1:2.2;let s=ad===0?st:ad===1?2.6:ad===2?2.2:ad===3?.5:ad===4?0:ad===5?-1.2:-3-.3*(ad-6);if(d<0&&ad<=2)s+=.25;return s};
 const run=(from,to,prevX)=>{let layer=cands[from].map(x=>({s:ns(from,x)+(prevX?tr(from,prevX,x):0),bp:-1}));const back=[layer];
  for(let k=from+1;k<=to;k++){const cur=cands[k].map(x=>{let best=-1e9,bi=-1;cands[k-1].forEach((y,j)=>{const v=back[back.length-1][j].s+tr(k,y,x);if(v>best){best=v;bi=j}});return {s:best+ns(k,x),bp:bi}});back.push(cur)}
  let bi=0,bs=-1e9;back.at(-1).forEach((z,j)=>{if(z.s>bs){bs=z.s;bi=j}});const path=[];for(let k=to;k>=from;k--){path.unshift(cands[k][bi]);bi=back[k-from][bi].bp}return path};
 if(cands.some(c=>!c.length))return null;
 if(type==='qa'&&n>=2){const a=run(0,h-1,null);
  // a parallel period: over the same chords the answer starts with the question's own first notes, then answers
  if(two){const e=Math.min(Math.max(1,Math.floor(h/2)),n-h-1),echo=a.slice(0,e);qPath=a;const b=run(h+e,n-1,echo.at(-1)),out=a.concat(echo,b);out.qa={h,e,two:true};return out}
  fixFirst={k:h,m:a[0].m};const b=run(h,n-1,a.at(-1)),out=a.concat(b);out.qa={h,e:b[0].m===a[0].m?1:0,two:false};return out}
 return run(0,n-1,null)}
function hzStepScale(m,dir){const S=hzScalePcs();let x=m+dir;for(let k=0;k<3&&!S.includes(mod(x));k++)x+=dir;return x}
function hzIdeaEvents(P,path,o,type){const ev=[],n=P.length,nm=hzNoteNm;
 P.forEach((p,k)=>{const x=path[k],len=p.te-p.ts,nx=path[k+1],tgt={t:p.ts,len,m:x.m,ro:x.ro,c:p.c,kind:'target'};
  if(o.rhythm==='lead'&&nx&&len>=2){const T=nx.m,A=x.m,dist=Math.abs(T-A),dirTypes=type==='fall'||type==='rise';
   // a held note rings straight through the change; so does a falling or rising line that stays put
   if(T===A&&(type==='hold'||dirTypes)){ev.push(tgt);return}
   // the end of a question takes a breath before the answer
   if(type==='qa'&&path.qa&&k===path.qa.h-1){tgt.len=len-1;ev.push(tgt);return}
   tgt.len=len-1;let lm,why,kind='lead';
   if(dist>=3){lm=T<A?hzStepScale(T,1):hzStepScale(T,-1);why=`a passing note on the way ${T<A?'down':'up'} to ${nm(T)}`;
    // no awkward leaps into the passing note: use a note of this chord on the way, or just hold on
    const jump=Math.abs(lm-A);if(jump===6||jump>7){let alt=null;p.roles.forEach(ro=>{if(!ro.ct)return;for(let m=Math.min(A,T)+1;m<Math.max(A,T);m++)if(mod(m)===ro.pc&&Math.abs(m-A)!==6&&Math.abs(T-m)!==6&&(!alt||Math.abs(m-(A+T)/2)<Math.abs(alt-(A+T)/2)))alt=m});
     if(alt==null){tgt.len=len;ev.push(tgt);return}lm=alt;why=`a note of ${p.c.label} on the way to ${nm(T)}`}}
   else if(dirTypes){lm=T;kind='push';why=`${nm(T)} arrives a beat early, pushing into ${nx.ro?'the next chord':'the change'}`}
   else if(T===A){lm=hzStepScale(T,1);why=`steps up and back to ${nm(T)}: a neighbour note`}
   else if(T>A){lm=hzStepScale(T,1);why=`steps past ${nm(T)} and comes back down into it`}
   else{lm=hzStepScale(T,-1);why=`dips below ${nm(T)} and steps up into it`}
   ev.push(tgt,{t:p.te-1,len:1,m:lm,ro:hzRoleOfM(p.c,lm),c:p.c,kind,why});return}
  if(o.rhythm==='two'&&len>=2&&nx&&!(type==='hold'&&nx.m===x.m)){const half=len/2;tgt.len=half;ev.push(tgt);let best=null;p.roles.forEach(ro=>{for(let m=x.m-7;m<=x.m+7;m++){if(mod(m)!==ro.pc||m===x.m||ro.kind==='colour'&&ro.w<1.6)continue;const goal=nx?nx.m:x.m,sc=-Math.abs(m-goal)-.3*Math.abs(m-x.m)+(ro.kind==='guide'?.6:0);if(!best||sc>best.sc)best={m,ro,sc}}});
   if(best)ev.push({t:p.ts+half,len:half,m:best.m,ro:best.ro,c:p.c,kind:'second',why:'another note of the same chord, heading for the next one'});else tgt.len=len;return}
  ev.push(tgt)});return ev}
/* note names spelled for the key (G♯ in A major, A♭ in E♭) */
function hzSpell(pc){pc=mod(pc);const {K}=hzKey(),L='CDEFGAB',NAT=[0,2,4,5,7,9,11];let kn='';try{kn=hzKfKeyName(K)}catch(e){}if(!kn||L.indexOf(kn[0])<0)kn=R[K];
 const num=+(String(DN(mod(pc-K))).replace(/[♭♯]/g,''))||1,li=(L.indexOf(kn[0])+num-1)%7,d=mod(pc-NAT[li]);return d===0?L[li]:d===1?L[li]+'♯':d===11?L[li]+'♭':R[pc]}
const hzNoteNm=m=>hzSpell(m);
function hzIdeaWhy(type,P,path){const {K}=hzKey(),parts=[],last=path.at(-1),n=P.length;const cn=p=>p.c.label;
 const steps=path.slice(1).map((x,k)=>x.m-path[k].m),held=steps.filter(d=>d===0).length,stp=steps.filter(d=>d!==0&&Math.abs(d)<=2).length;
 if(type==='join')parts.push(`${stp} step${stp===1?'':'s'}${held?` and ${held} held note${held===1?'':'s'}`:''} across ${steps.length} change${steps.length===1?'':'s'}; ${path.filter(x=>x.ro.kind==='guide').length} of ${n} notes are a 3rd or 7th.`);
 if(type==='hold'){let k=0;while(k<n){let j=k;while(j+1<n&&path[j+1].m===path[k].m)j++;if(j>k){parts.push(`${hzNoteNm(path[k].m)} rings over ${P.slice(k,j+1).map(cn).join(', ')}: ${path.slice(k,j+1).map(x=>'the '+x.ro.lab).join(', then ')}.`)}k=j+1}if(!parts.length)parts.push('No single note fits every chord here, so it holds where it can and steps where it must.')}
 if(type==='arch'){const top=path.reduce((a,x,k)=>x.m>path[a].m?k:a,0);parts.push(`High point: ${hzNoteNm(path[top].m)} (${path[top].ro.lab} of ${cn(P[top])}) on chord ${top+1}.`)}
 if(type==='qa'){const meta=path.qa||{h:Math.ceil(n/2),e:0},h=meta.h,q=path[h-1],lp=P[n-1];
  parts.push(`The question stops on ${hzNoteNm(q.m)} (the ${DN(mod(q.m-K))} of the key) over ${cn(P[h-1])}: unfinished.`);
  if(meta.e)parts.push(meta.two?`The answer starts with the same ${meta.e===1?'note':meta.e+' notes'} over the same chords`:'The answer starts on the same note');
  const end=lp.landing?`lands on ${hzNoteNm(last.m)} (the ${DN(mod(last.m-K))}) as ${cn(lp)} comes round again`:lp.c.r===K?`lands on ${hzNoteNm(last.m)} (the ${DN(mod(last.m-K))}) over ${cn(lp)}`:`settles on ${hzNoteNm(last.m)}, the ${last.ro.lab} of ${cn(lp)}: your chords don’t go home, so it rests on the steadiest note it can`;
  const dl=mod(last.m-K);parts.push((meta.e?'and ':'The answer ')+end+(lp.c.r===K?(dl===0?': home.':dl===3||dl===4?': home, but softer.':'.'):'.'))}
 if(type==='fall'||type==='rise')parts.push(`From ${hzNoteNm(path[0].m)} to ${hzNoteNm(last.m)}, ${steps.filter(d=>type==='fall'?d<0:d>0).length} of ${steps.length} moves going ${type==='fall'?'down':'up'}.`);
 if(type==='colour'){const cl=[];path.forEach((x,k)=>{{const t=`the ${x.ro.lab} of ${cn(P[k])}`;if(x.ro.kind==='colour'&&cl.length<5&&!cl.some(q=>q.t===t))cl.push({k:P[k].i,t})}});
  parts.push(cl.length?`Colour notes: ${cl.length>1?cl.slice(0,-1).map(q=>q.t).join(', ')+' and '+cl.at(-1).t:cl[0].t}.`:'No room for colour notes here, so it uses the 3rds and 7ths.')}
 if(type!=='qa'&&P[n-1].c.r===K){const d=mod(last.m-K);if(d===0)parts.push('Ends on 1: home.');else if(d===3||d===4)parts.push('Ends on the 3: home, but softer.')}
 return parts.join(' ')}
function hzIdeaPath(P,type,o,t){const n=P.length,need=Math.min(n,Math.max(2,Math.ceil(n/4))),list=[],loose=[];
 for(let seed=0;seed<48&&list.length<=t;seed++){const p=hzIdeaDP(P,type,o,seed?hzRng(seed*7919+type.length*131):null);if(!p)return null;const k=p.map(x=>x.m);
  const diff=q=>q.k.filter((m,i)=>m!==k[i]).length;if(list.every(q=>diff(q)>=need))list.push({p,k});else if(list.every(q=>diff(q)>=1)&&loose.every(q=>diff(q)>=1))loose.push({p,k})}
 const all=list.concat(loose);return all.length?all[t%all.length].p:null}
function hzIdeas(types,attempt){if(!hz.prog)return [];const o=hzIOpt(),out=[];
 types.forEach(([type,name,desc])=>{const P=hzIdeaPositions(type),path=hzIdeaPath(P,type,o,attempt&&attempt[type]?attempt[type]:0);if(!path)return;
  const ev=hzIdeaEvents(P,path,o,type);out.push({type,name,desc,P,path,ev,why:hzIdeaWhy(type,P,path),span:P.at(-1).te})});
 return out}
/* ---------- hearing: your chords strummed (with a line on top) ---------- */
/* chords under the tune: your grip where it sits below the melody; where the melody needs those strings,
   a shell (root, 3rd, 7th: the notes that say what the chord is) on the strings below it, chord-melody style */
function hzUnderGrip(c,own,top){const fr=c.frets||[],P=(s,f)=>T[s]+f,pcs=c.pcs,r=c.r,bass=c.bass!=null?c.bass:r,iv=new Set(pcs.map(p=>mod(p-r)));
 const third=iv.has(4)?mod(r+4):iv.has(3)?mod(r+3):null,sev=iv.has(11)?mod(r+11):iv.has(10)?mod(r+10):iv.has(9)?mod(r+9):null;
 const keep=fr.map((f,s)=>f==null||own.has(s)||P(s,f)>=top?null:f),kp=keep.map((f,s)=>f==null?null:{s,m:P(s,f)}).filter(Boolean);
 if(!own.size&&top===Infinity)return fr.slice();
 const kpc=new Set(kp.map(x=>mod(x.m))),low=kp.length?kp.reduce((a,x)=>x.m<a.m?x:a):null;
 if(kp.length>=3&&low&&mod(low.m)===bass&&(third==null||kpc.has(third)))return keep;
 let best=null;
 for(let rs=0;rs<=2;rs++){if(own.has(rs))continue;for(const add of [0,12]){const rf=mod(bass-T[rs])+add;if(rf>12||P(rs,rf)>=top)continue;
   const out=Array(6).fill(null);out[rs]=rf;const got=new Set([bass]);let sc=3;
   for(let s=rs+1;s<6&&got.size<4;s++){if(own.has(s))continue;let pick=null,ps=-9;
    for(let f=Math.max(0,rf-3);f<=rf+4;f++){const m=P(s,f),pc=mod(m);if(m>=top||!pcs.includes(pc)||got.has(pc))continue;const w=(pc===third?3:pc===sev?2.5:pc===r?.8:1.2)-Math.abs(f-rf)*.15+(f===0?.15:0);if(w>ps){ps=w;pick=f}}
    if(pick!=null&&ps>.5){out[s]=pick;got.add(mod(P(s,pick)));sc+=ps}}
   if(third!=null&&!got.has(third))sc-=4;if(sev!=null&&!got.has(sev))sc-=1;sc-=rf*.04;
   if(!best||sc>best.sc)best={sc,out}}}
 return best&&best.sc>3.5?best.out:keep}
/* fingerpicking & arpeggios under your line (22 Nov): the shared pattern, kept below the melody and off its strings */
function hzPickRes(span,mel){const PKh=window.GuitarLabPicking;if(!PKh||!PKh.active()||!hz.prog)return null;const {K}=hzKey(),md=hzModal(),tu=hzTuning(),std=tu.n.join()==='40,45,50,55,59,64';
 return PKh.perform({chords:hz.prog.chords.map(c=>({r:c.r,pcs:c.pcs,bass:c.bass,label:c.label,len:c.len,frets:c.own&&std?c.frets:null})),key:K,mode:['major','minor','dorian','phrygian','lydian','mixolydian','locrian','harmonicMinor','melodicMinor'].includes(md)?md:hzFam(md),
  bpm:hzBpmNow(),ts:hzTS(),span:Math.max(span||0,hzProgLen()),loop:true,melody:(mel||[]).filter(q=>q&&q.s!=null).map(q=>({t:q.t,d:q.d,s:q.s,f:q.f})),tuning:tu.n,capo:tu.capo,ending:false,sig:'hz:'+hz.prog.chords.map(c=>c.label).join(' ')})}
function hzProgChordNotes(from,to,mel){const pr=hzPickRes(to,mel);if(pr)return pr.notes.filter(n=>n.t>=from-1e-6&&n.t<to-1e-6).map((n,k)=>({id:'pp'+k,s:n.s,f:n.f,t:n.t,d:n.d,v:n.v,x:{...n.x},chord:true}));const v=hzView(),out=[];let id=0;mel=mel||[];hzProgOcc(to).forEach(o=>{if(o.te<=from+1e-6||o.ts>=to-1e-6||!o.c.frets)return;
  const ov=mel.filter(q=>q.t<o.te-1e-6&&q.t+q.d>o.ts+1e-6),own=new Set(ov.map(q=>q.s)),top=ov.length?Math.min(...ov.map(q=>T[q.s]+q.f)):Infinity;
  hzUnderGrip(o.c,own,top).forEach((f,s)=>{if(f==null)return;out.push({id:'pc'+(id++),s,f,t:o.ts,d:o.te-o.ts,v:.46,x:v.strum&&v.strum!=='pluck'?{strum:v.strum}:{strum:'down'},chord:true})})});return out}
function hzProgCreation(mel,span){const tu=hzTuning(),v=hzView(),notes=[];let id=0;(mel||[]).forEach(e=>{const p=e.s!=null?e:hzPos(e.m,e.pf,e.ps);if(!p)return;notes.push({id:'pm'+(id++),s:p.s,f:p.f,t:e.t,d:Math.max(.05,e.len),v:.84,x:{}})});
 notes.push(...hzProgChordNotes(0,span,notes.slice()));
 return {name:'Your chords',bpm:hzBpmNow(),ts:hzTS(),tuning:tu.n.slice(),tuningName:tu.name,capo:tu.capo,tone:v.tone,bars:Math.max(1,Math.ceil((span+.01)/hzBarLen())),notes}}
async function hzProgPlay(o={}){const V=hzVApi();if(!V||!hz.prog){hzSay('The guitar engine isn’t ready yet.');return}if(hz.playing){stopAll();if(o.toggle)return}
 const span=o.span||hzProgLen(),c=hzProgCreation(o.mel||null,span),tok=(hz.playTok=(hz.playTok||0)+1);hz.playing={mode:'prog',opt:null,a:0,b:span,loop:!!o.loop,token:tok,chordsOnly:!o.mel};hz.playK=-2;hzEdSync();hzProgBar();
 const ok=await V.playExt(c,{from:0,to:span+.02,loop:!!o.loop,speed:hzView().speed,click:hzView().click,countIn:false,onPos:q=>{if(o.onPos)o.onPos(q);hzOnPos(q,tok);hzProgMark(q)},onEnd:()=>{if(hz.playing&&hz.playing.token===tok){hzPlayEnded();hzProgMark(-1);hzProgBar();if(o.onEnd)o.onEnd()}},onError:m=>hzSay(m)});
 if(!ok&&hz.playing&&hz.playing.token===tok){hzPlayEnded();hzProgBar()}}
function hzProgMark(q){const occ=q>=0?hzProgAt(q):null;document.querySelectorAll('#hzProgBar .hzPBChip').forEach(b=>b.classList.toggle('playing',!!occ&&+b.dataset.i===occ.i))}
function hzProgHear(i){const c=hz.prog&&hz.prog.chords[i];if(!c||!c.frets)return;const V=hzVApi();if(V&&V.hearExt){V.hearExt({bpm:hzBpmNow(),ts:hzTS(),tuning:hzTuning().n,capo:hzTuning().capo,tone:hzView().tone},c.frets.map((f,s)=>f==null?null:{id:'h'+s,s,f,t:s*.03,d:2,v:.6,x:{}}).filter(Boolean))}}
/* ---------- the bar above the tab ---------- */
function hzProgBar(){const box=$('hzMelody');if(!box)return;let bar=$('hzProgBar');if(!hz.prog){if(bar)bar.remove();return}
 if(!bar){bar=el('div','hzProgBar');bar.id='hzProgBar';const eb=$('hzEdBar');if(eb)eb.before(bar);else box.prepend(bar)}bar.replaceChildren();const {K,modal}=hzKey(),p=hz.prog;
 const head=el('div','hzPBHead');head.append(el('b','','Your chords'),el("small","",`${p.src?p.src+" · ":""}${hzSpell(K)} ${modal}`));bar.append(head);
 const row=el('div','hzPBChips');const cur=hzProgAt(hzCursor().t),bl=hzBarLen(),same=p.chords.every(c=>c.len===p.chords[0].len),lenW=l=>l/bl===.25?'¼ bar':l/bl===.5?'½ bar':l/bl===1?'1 bar':(l/bl)+' bars';p.chords.forEach((c,i)=>{const b=btn('','hzPBChip'+(cur&&cur.i===i?' on':''),()=>{hz.progSel=i;const o=hzProgOcc(hzEndBeat()).find(x=>x.i===i);if(o){hzCursor().t=o.ts;hz.sel=-1}hzProgHear(i);hzRenderMel();hzSay(`${c.label} (the ${hzPDeg(c)} chord${c.why?': '+c.why.toLowerCase():''}). Its notes are lit on the neck; the ringed ones are its 3rd and 7th.`)},`Hear ${c.label} and move the cursor to it`);b.dataset.i=i;b.append(el('b','',c.label),el('small','',hzPDeg(c)+(same?'':' · '+lenW(c.len))));row.append(b)});bar.append(row);
 const acts=el('div','hzPBActs');const playing=hz.playing&&hz.playing.mode==='prog'&&hz.playing.chordsOnly;
 acts.append(btn(playing?'■ Stop':'▶ Hear the chords','btn small'+(playing?' primary':''),()=>hzProgPlay({loop:true,toggle:true}),'Loop your chords so you can hum or play over them'),
  hzSel('hzPBLen',[['2','½ bar each'],['4','1 bar each'],['8','2 bars each']].map(([v,t])=>[String(+v*hzBarLen()/4),t]).concat(same?[]:[['mixed','Mixed lengths']]),same?String(p.chords[0].len):'mixed',val=>{if(val==='mixed')return;const len=+val;p.chords.forEach(c=>c.len=len);hzProgStore();hzChanged();hzProgBar();if(hz.idTab==='chords')hzIdeasRender();hzSay(`Each chord now lasts ${len/hzBarLen()===1?'1 bar':len/hzBarLen()+' bars'}.`)},'How long each chord lasts'),
  (()=>{const si=hz.progSel!=null&&p.chords[hz.progSel]?hz.progSel:(cur?cur.i:0),c=p.chords[si];return hzSel('hzPBOne',[1,2,4,8,16].map(v=>[String(v*bl/4),`${c.label}: ${lenW(v*bl/4)}`]),String(c.len),val=>{hzSnapshot();c.len=+val;hzProgStore();hzChanged();hzProgBar();if(hz.idTab==='chords')hzIdeasRender();hzSay(`${c.label} now lasts ${lenW(c.len)}${c.len>bl?': more time for the melody to sit on it':c.len<bl?': it passes by quickly, like a step on the way':''}. Tap another chord above to change its length.`)},'How long this chord lasts (tap a chord above to pick it)')})(),
  ...(window.GuitarLabPicking?[window.GuitarLabPicking.select({id:'hzPBPick',cls:'hzPBPick',title:'How your chords are played under your line: strummed, fingerpicked or as an arpeggio',onChange:id=>{const p=window.GuitarLabPicking.pattern(id),ts=hzTS(),mm=p&&(p.meter[0]!==ts[0]||p.meter[1]!==ts[1]);hzSay(p?`Your chords are now ${p.fam==='arp'?'arpeggiated':'fingerpicked'} (${p.name}) under your line: it stays below your melody and off its strings, and thins out when the melody is busy.${mm?` It’s a ${p.meter.join('/')} pattern and your tab is in ${ts.join('/')}, so it’s fitted to ${ts.join('/')}; set ${p.meter.join('/')} under ⋯ More for its real feel.`:''}`:'Your chords are strummed under your line again.');if(hz.playing)hzLive()}})]:[]),
  btn('✦ Melody ideas','btn small primary',()=>{const d=hzIdeasCard();d.open=true;hz.idTab='chords';hzIdeasRender();d.scrollIntoView({block:'start',behavior:'smooth'})},'Lines built on your chords, each with a reason'),
  btn('✕','btn small hzIco',hzProgClear,'Stop using these chords'));
 bar.append(acts);
 const tip=hz.notes.length?'':'Tap the neck to start your melody: the lit dots are the notes of the chord under the cursor (ringed = its 3rd and 7th). Or press ✦ Melody ideas for lines built on these chords.';if(tip)bar.append(el('p','hzPBTip',tip))}
/* ---------- the "Your chords" option in the results ---------- */
function hzYoursOpts(){if(!hz.prog||!hz.notes.length)return [];const tm=hzTiming(),occ=hzProgOcc(hzEndBeat()),{K,mode}=hzKey(),S=hzKP(K,mode),segs=[],slots=[];
 occ.forEach(o=>{const idx=tm.filter(x=>x.t>=o.ts-1e-6&&x.t<o.te-1e-6).map(x=>x.i);if(!idx.length)return;if(segs.length&&idx[0]!==segs.at(-1).start+segs.at(-1).notes.length)return;
  const notes=idx.map(i=>hz.notes[i]),ch={r:o.c.r,q:o.c.q,cat:o.c.pcs.every(p=>S.includes(p))?'diatonic':'borrowed',deg:DN(mod(o.c.r-K))};if(o.c.bass!=null)ch.b=o.c.bass;
  const f=hzFit(ch,notes[0].m,'jazz');segs.push({start:idx[0],notes,beat:o.ts,beats:notes.reduce((a,n)=>a+n.len+(n.gap||0),0)});slots.push({ch,d:f.ok?f.d:'·',ext:!!f.ext,clash:!f.ok,pi:o.i})});
 if(!segs.length||segs[0].start!==0)return [];return [{segs,slots,tag:'your chords',yours:true}]}
/* Swap chord on "Your chords" changes the chord in your progression */
function hzProgSyncFromOpt(){if(!hz.prog||hz.style!=='yours')return;const opt=curOpt();if(!opt||!opt.yours||!opt.edited)return;let ch=false;opt.slots.forEach(s=>{const c=hz.prog.chords[s.pi];if(!c)return;if(c.r!==s.ch.r||c.q!==s.ch.q){const x=hzMakeChord({r:s.ch.r,q:s.ch.q,bass:s.ch.b},null);Object.assign(c,{r:x.r,q:x.q,pcs:x.pcs,bass:x.bass,frets:x.frets,label:x.label,why:'your swap'});ch=true}});if(ch){hzProgStore();hzProgBar()}}
/* ---------- Write & develop: Melody over my chords ---------- */
HZ_ID_GROUPS[0][1].unshift('chords');HZ_ID_TABS.push(['chords','Melody over my chords']);HZ_ID_ASK.chords=['I have chords, I need a melody','Lines built on your chords, each note with a reason.'];
{const base=hzIdFns;hzIdFns=function(){return Object.assign(base(),{chords:hzId_chords})}}
function hzProgFromSources(){const out=[];const H=window.GuitarLabHome&&window.GuitarLabHome.get?window.GuitarLabHome.get():null;if(H&&H.atoms&&H.atoms.length>=2)out.push(['gen','From the Progression generator',H.atoms.map(a=>a.label).join(' → ')]);
 let tray=[];try{tray=JSON.parse(localStorage.getItem('guitarlab-explorer-progression-v1')||'[]')}catch(e){}if(Array.isArray(tray)&&tray.length>=2)out.push(['tray','From your chord tray',tray.map(x=>x.name||chord(x.r,x.q)).join(' → ')]);
 const opt=curOpt();if(opt&&opt.slots&&opt.slots.length>=2&&!opt.yours)out.push(['opt','The chords of this harmonization',opt.slots.map(s=>slotName(s,opt)).join(' → ')]);return out}
function hzProgFrom(src,text){const G=window.GuitarLabGrips;
 if(src==='gen'){const H=window.GuitarLabHome.get(),P=window.GuitarLabProgressions,minorish=['minor','harmonicMinor','melodicMinor','locrian'],modal=minorish.includes(H.mode)?'minor':HZ_SCALES[H.mode]?H.mode:'major';
  return hzProgSet({chords:H.atoms.map(a=>({r:mod(H.key+a.r),q:a.q,pcs:G?G.intervals(a.q).map(x=>mod(H.key+a.r+x)):null,bass:a.bass!=null?mod(H.key+a.bass):null,frets:a.frets,label:a.label,why:a.reason})),key:H.key,modal,src:'From the Progression generator'})}
 if(src==='tray'){let tray=[];try{tray=JSON.parse(localStorage.getItem('guitarlab-explorer-progression-v1')||'[]')}catch(e){}return hzProgSet({chords:tray.map(x=>({r:x.r,q:x.q,bass:x.bass,frets:x.frets,label:x.name})),src:'From your chord tray'})}
 if(src==='opt'){const opt=curOpt();return hzProgSet({chords:opt.slots.map(s=>({r:s.ch.r,q:s.ch.q,bass:s.ch.b,label:slotName(s,opt)})),key:hzKey().K,modal:hzKey().modal,src:'From your harmonization'},{keepKey:true})}
 if(src==='text'&&G){const p=G.parse(text);if(p.bad.length||p.chords.length<2)return p.bad.length?'bad:'+p.bad.join(', '):'few';return hzProgSet({chords:p.chords.map(c=>({r:c.r,q:c.q,pcs:G.intervals(c.q).map(x=>mod(c.r+x)),bass:c.bass,label:G.name(c.r,c.q,c.bass)})),src:'Typed'})}
 return false}
/* the harmonizer's starting example (3 2 1) makes way when you bring your own chords; anything you wrote stays */
function hzIsDefaultLine(){const n=hz.notes;return n.length===3&&n.map(x=>x.m+':'+x.len).join()==='64:1,62:1,60:2'&&!hz.lead&&n.every(x=>!x.with&&!x.gap&&!x.conn&&!(x.x&&Object.keys(x.x).length))}
{const base=hzChanged;hzChanged=function(){const r=base.apply(this,arguments);try{if(hz.prog&&hz.idTab==='chords'&&$('hzIdPane')&&!hz.playing){const old=document.querySelector('#hzIdPane .hzChk');if(old){const keep=old.open,tmp=document.createElement('div');hzCheckBox(tmp);const nb=tmp.firstChild;if(nb){nb.open=keep;old.replaceWith(nb)}else old.remove()}}}catch(e){}return r}}
function hzProgAfterLoad(msg){if(hzIsDefaultLine()){hzSnapshot();hz.notes=[];hz.sel=-1;hz.lead=0;hz.cur={t:0,s:4}}hz.style='yours';hzChanged();hzProgBar();hzRenderMel();if(hz.idTab==='chords')hzIdeasRender();hzSay(msg||'Your chords are under the tab now. Tap the neck to write over them, or try a melody idea.')}
/* ---------- Check my line over my chords (21 Nov, songflow B8): what every important note does, and what to try where it fights the chord ---------- */
function hzCheckLine(){if(!hz.prog||hz.notes.length<2)return null;const tm=hzTiming(),bl=hzBarLen(),{K}=hzKey(),out=[];let changes=0,landCT=0,landGT=0;
 tm.forEach(o=>{const n=o.n;if(n.ph||n.x&&(n.x.dead||n.x.harm))return;const at=hzProgAt(o.t);if(!at)return;const c=at.c,m=n.m,ro=hzRoleOfM(c,m),chg=Math.abs(o.t-at.ts)<1e-6,down=Math.abs(o.t/bl-Math.round(o.t/bl))<1e-6,strong=chg||down||(Math.abs(o.t/2-Math.round(o.t/2))<1e-6&&n.len>=1),bar=Math.floor(o.t/bl)+1,beat=Math.round((o.t-(bar-1)*bl)*100)/100+1;
  let kind=ro?(ro.kind==='colour'?'colour':'tone'):hzAvoid(c,m)?'clash':'passing';if(chg){changes++;if(kind==='tone'){landCT++;if(ro.kind==='guide')landGT++}}
  let fix=null;if(kind==='clash'&&strong||kind==='passing'&&strong&&n.len>=1.5){let best=null;hzRoles(c).forEach(r=>{if(r.kind==='colour')return;for(let x=m-2;x<=m+2;x++)if(mod(x)===r.pc&&x!==m){const sc=Math.abs(x-m)*1+(r.kind==='guide'?-.6:r.kind==='root'?-.2:0);if(!best||sc<best.sc)best={m:x,r,sc}}});
   if(best)fix=`try ${hzNoteNm(best.m)} (the ${best.r.lab}), ${Math.abs(best.m-m)===1?'a half step':'a step'} ${best.m>m?'up':'down'}`}
  if(chg||strong&&kind!=='tone'||n.len>=2)out.push({n,i:o.i,t:o.t,bar,beat,c,ro,kind,chg,strong,fix,why:ro?`the ${ro.lab} of ${c.label}`:kind==='clash'?`a half step above ${c.label}’s ${(hzRoles(c).get(mod(m-1))||{lab:'note'}).lab}, so it rubs`:`not in ${c.label}: a passing note`})});
 const ms=hz.notes.map(n=>n.m),hi=Math.max(...ms),lo=Math.min(...ms),hiN=ms.filter(x=>x===hi).length,hiAt=tm.find(o=>o.n.m===hi);
 return {items:out,changes,landCT,landGT,hi,lo,hiN,hiBar:hiAt?Math.floor(hiAt.t/bl)+1:1,clash:out.filter(x=>x.kind==='clash'&&x.strong).length}}
function hzCheckBox(p){const r=hzCheckLine();if(!r)return;const box=el('details','hzChk');box.open=true;const sm=el('summary','',`How your line sits on these chords`);box.append(sm);
 const lines=[];if(r.changes)lines.push(`${r.landCT} of ${r.changes} chord changes land on a note of the chord${r.landGT?` (${r.landGT} on its 3rd or 7th, the notes that say which chord it is)`:''}.`);
 lines.push(r.clash?`${r.clash} strong note${r.clash>1?'s rub':' rubs'} against the chord under ${r.clash>1?'them':'it'} (see below).`:'No strong note fights its chord.');
 const oc=m=>hzNoteNm(m)+(Math.floor(m/12)-1);lines.push(`Range ${oc(r.lo)} to ${oc(r.hi)} (${r.hi-r.lo} semitones). ${r.hiN===1?`One high point, in bar ${r.hiBar}: good, a line feels like it’s going somewhere when its peak happens once.`:`The top note ${hzNoteNm(r.hi)} comes ${r.hiN} times: saving it for one moment makes it hit harder.`}`);
 box.append(hzP(lines.join(' ')));
 const list=el('div','hzChkList');r.items.slice().sort((a,b)=>(b.kind==='clash'&&b.strong)-(a.kind==='clash'&&a.strong)||a.t-b.t).slice(0,10).forEach(x=>{const b=document.createElement('button');b.type='button';b.className='hzChkItem '+(x.kind==='clash'&&x.strong?'bad':x.kind==='tone'?'good':x.kind==='colour'?'col':'pass');
  b.innerHTML=`<b>Bar ${x.bar} · beat ${x.beat}</b><span>${hzEsc(hzNoteNm(x.n.m))} over ${hzEsc(x.c.label)}: ${hzEsc(x.why)}${x.chg?' (on the change)':''}</span>${x.fix?`<small>${hzEsc(x.fix.charAt(0).toUpperCase()+x.fix.slice(1))}, or keep it if you like the rub.</small>`:''}`;
  b.addEventListener('click',()=>{hzSelectSet([x.n]);hz.cur={t:x.t,s:x.n.s??4};hzRenderMel();hzSay(`Note ${x.i+1} selected: ${hzNoteNm(x.n.m)} over ${x.c.label}, ${x.why}.${x.fix?' '+x.fix.charAt(0).toUpperCase()+x.fix.slice(1)+': tap it on the neck.':''}`)});list.append(b)});
 box.append(list);p.append(box)}
function hzId_chords(p){if(!hz.prog){p.append(hzP('Bring in a progression and write a melody over it. The chord under the cursor lights up on the neck, and Melody ideas suggests lines built on the chords.'));
  const g=el('div','hzIdPick');hzProgFromSources().forEach(([k,t,s])=>{const b=document.createElement('button');b.type='button';b.className='hzIdCard';b.innerHTML=`<b>${t}</b><span>${hzEsc(s)}</span><small>Use these chords →</small>`;b.addEventListener('click',()=>{if(hzProgFrom(k)===true){hzProgAfterLoad();hzIdeasRender()}});g.append(b)});p.append(g);
  const inp=el('input','hzPBInput');inp.type='text';inp.placeholder='Or type chords: Cmaj7 Am7 Dm9 G13';inp.setAttribute('aria-label','Type a chord progression');const go=btn('Use these chords','btn small primary',()=>{const r=hzProgFrom('text',inp.value);if(r===true){hzProgAfterLoad();hzIdeasRender()}else hzSay(typeof r==='string'&&r.startsWith('bad:')?`I couldn’t read: ${r.slice(4)}. Write chords like Cmaj7, Am7, F♯m7♭5, G7(♭9), D/F♯.`:'Type at least two chords.')});inp.addEventListener('keydown',e=>{if(e.key==='Enter')go.click()});const row=el('div','hzHLActs');row.append(inp,go);p.append(row);return}
 hzCheckBox(p);
 const o=hzIOpt();p.append(hzP(`Seven different lines over ${hz.prog.chords.map(c=>c.label).join(' → ')}. Each one has a reason for every note: hear it with your chords, then use the one that sounds like you and make it yours (Rhythm first, Lead to a note and Variations all work on it).`));
 p.append(hzRow('Rhythm',hzSel('hzIRhy',[['one','Long notes: the bones'],['lead','A lead-in to each change'],['two','Two notes per chord']],o.rhythm,v=>{o.rhythm=v;hzIOptSave();hzIdeasRender()},'How the ideas move in time')),hzRow('Range',hzSel('hzIReg',[['low','Low'],['mid','Middle'],['high','High']],o.reg,v=>{o.reg=v;hzIOptSave();hzIdeasRender()},'Where the ideas sit on the neck')));
 hz.iTry=hz.iTry||{};const list=hzIdeas(HZI_TYPES,hz.iTry),{K}=hzKey(),g=el('div','hzGal hzIGal');
 list.forEach(c=>{const card=el('div','hzGalCard hzICard');card.dataset.type=c.type;const top=el('div','hzGalTop');top.append(el('b','',c.name),el('span','hzGalMeta',c.ev.length+' notes'));card.append(top,el('p','hzIDesc',c.desc),hzMiniRoll(c.ev.map(e=>({t:e.t,len:e.len,m:e.m})),null));
  const chips=el('div','hzIChips');c.ev.forEach(e=>{const ch=el('span','hzIChip'+(e.kind!=='target'?' lead':''));ch.append(el('b','',hzNoteNm(e.m)),el('small','',e.kind==='push'?'arrives early':e.kind==='target'?`${e.ro.lab} of ${e.c.label}`:(e.ro?`${e.ro.lab} of ${e.c.label}`:'passing')));ch.title=e.kind==='target'?`${hzNoteNm(e.m)} over ${e.c.label}: ${e.ro.word}. The ${DN(mod(e.m-K))} of the key.`:`${hzNoteNm(e.m)}: ${e.why}.`;chips.append(ch)});card.append(chips,el('p','hzIWhy',c.why));
  const a=el('div','hzGalActs'),hb=btn('▶ Hear','btn small',()=>hzIdeaHear(c,hb),'Hear it with your chords (your line doesn’t change)');a.append(hb,btn('Use it','btn small primary',()=>hzIdeaUse(c,'replace'),hz.notes.length?'Replace your line with this idea (Undo brings yours back)':'Put this idea on the tab'));
  if(hz.notes.length)a.append(btn('Add after','btn small',()=>hzIdeaUse(c,'after'),'Add it after your line, starting at the next pass of your chords'));a.append(btn('↻ Another','btn small',()=>{hz.iTry[c.type]=(hz.iTry[c.type]||0)+1;hzIdeasRender()},'Another line of the same kind'));card.append(a);g.append(card)});p.append(g)}
function hzIdeaHear(c,b){if(hz.playing&&hz.playing.idea===c.type){stopAll();return}let pf=5,ps=4;const mel=c.ev.map(e=>{const pos=hzPos(e.m,pf,ps);if(pos){pf=pos.f;ps=pos.s}return {t:e.t,len:e.len,m:e.m,s:pos?pos.s:null,f:pos?pos.f:null}}).filter(e=>e.s!=null);
 hzProgPlay({mel,span:c.span,onEnd:()=>{if(b)b.textContent='▶ Hear'}}).then(()=>{});if(hz.playing)hz.playing.idea=c.type;if(b)b.textContent='■ Stop'}
function hzIdeaUse(c,how){stopAll();hzSnapshot();const L=hzProgLen(),off=how==='after'&&hz.notes.length?Math.ceil((hzEndBeat()-1e-6)/L)*L:0;let pf=hz.notes.length&&how==='after'?hz.notes.at(-1).f:5,ps=hz.notes.length&&how==='after'?hz.notes.at(-1).s:4;
 const add=[];c.ev.forEach((e,k)=>{const pos=hzPos(e.m,pf,ps)||{s:3,f:Math.max(0,e.m-T[3])};pf=pos.f;ps=pos.s;add.push({m:e.m,len:e.len,s:pos.s,f:pos.f,_t:e.t+off})});
 for(let k=0;k<add.length-1;k++){const a=add[k],b=add[k+1];const gap=+(b._t-(a._t+a.len)).toFixed(4);if(gap>1e-4)a.gap=gap;if(a.m===b.m&&gap<=1e-4&&(c.ev[k].kind==='target'||c.ev[k].kind==='push')&&c.ev[k+1].kind==='target')hzSetConn(a,'tie')}
 if(how==='after'&&hz.notes.length){const end=hzEndBeat(),last=hz.notes.at(-1),g=+(add[0]._t-end).toFixed(4);if(g>1e-4)last.gap=(last.gap||0)+g;add.forEach(n=>{delete n._t;hz.notes.push(n)})}
 else{hz.lead=add[0]._t;add.forEach(n=>delete n._t);hz.notes=add}
 hz.sel=-1;hz.cur={t:hzEndBeat(),s:add.at(-1).s};hz.style='yours';hzChanged();hzProgBar();if(hz.idTab==='chords')hzIdeasRender();hzSay(`${c.name}: ${add.length} notes on the tab${how==='after'?' after your line':''}. ↶ Undo brings back what was there. Now make it yours: change a rhythm, add a note, or try Lead to a note between two of them.`)}
/* ---------- wiring into the editor ---------- */
{const base=hzRenderMel;hzRenderMel=function(){base();hzProgBar()}}
{const base=hzRender;hzRender=function(){hzProgSyncFromOpt();return base()}}
{const base=hzSave;hzSave=function(opt){const r=base(opt);if(hz.prog&&hzSaves[0])hzSaves[0].prog=JSON.parse(JSON.stringify(hz.prog));try{hzStore()}catch(e){}return r}}
{const base=hzLoad;hzLoad=function(sv){if(sv&&sv.prog){hz.prog=JSON.parse(JSON.stringify(sv.prog));hzProgStore();hzProgStyles(true)}else if(sv&&sv.style==='yours'){sv={...sv,style:'diatonic'}}return base(sv)}}
/* For the Progression generator's “Write a melody over it” button, and practice ideas. */
window.GuitarLabSongflow={fromGenerator(){if(hzProgFrom('gen')!==true)return false;const nb=document.querySelector('#lab nav button[data-tab="harmonizer"]');if(nb)nb.click();setTimeout(()=>{hzProgAfterLoad('Your progression is under the tab now. Tap the neck to write over it, or pick one of the melody ideas below.');const d=hzIdeasCard();d.open=true;hz.idTab='chords';hzIdeasRender();const bar=$('hzProgBar');if(bar)bar.scrollIntoView({block:'start'})},120);return true},
 load:(p,o)=>{const ok=hzProgSet(p,o);if(ok)hzProgAfterLoad();return ok},clear:hzProgClear,ideas:t=>hzIdeas(t?HZI_TYPES.filter(x=>x[0]===t):HZI_TYPES,hz.iTry||{}),roles:hzRoles,at:hzProgAt,occ:hzProgOcc,spell:m=>hzSpell(m),state:()=>hz.prog&&JSON.parse(JSON.stringify(hz.prog)),use:(type,how)=>{const c=hzIdeas(HZI_TYPES.filter(x=>x[0]===type),hz.iTry||{})[0];if(c)hzIdeaUse(c,how||'replace');return !!c},creation:(mode)=>hzCreation(mode||hzView().mode,curOpt())};
hzProgLoadStore();if(hz.prog)hzProgStyles(true);
/* ---------- the chord lane: your chords as blocks above the tab (repeats faded), with light bands under them ---------- */
function hzProgLane(x,total,G){const cur=hzProgAt(hzCursor().t);let h='';hzProgOcc(total).forEach(o=>{if(o.ts>=total-1e-6)return;const x0=x(o.ts),x1=x(Math.min(o.te,total)),w=Math.max(10,x1-x0-3),nm=o.c.label,mc=Math.max(1,Math.floor((w-8)/6.6)),shown=nm.length>mc?nm.slice(0,Math.max(1,mc-1))+'…':nm,on=cur&&cur.ts===o.ts;
  h+=`<rect class="tl-pband${o.k%2?' alt':''}" x="${x0}" y="${HZT.RUL}" width="${Math.max(1,x1-x0)}" height="${G.bot-HZT.RUL+8}"/>`;
  h+=`<g class="tl-pch${o.rep?' rep':''}${on?' on':''}" data-k="${o.k}"><rect x="${x0+1}" y="${HZT.RUL+2}" width="${w}" height="17" rx="6"/><text x="${x0+7}" y="${HZT.RUL+14.5}">${hzEsc(shown)}</text><title>${hzEsc(nm)}: chord ${o.i+1} of your progression (the ${hzEsc(hzPDeg(o.c))} chord)${o.rep?', played again':''}. Click to hear it and light its notes on the neck.</title></g>`});return h}
function hzProgLaneClick(k){const o=hzProgOcc(hzProgEnd()+hzProgLen())[k];if(!o)return;hzCursor().t=o.ts;hz.sel=-1;hzProgHear(o.i);hzRenderMel();hzSay(`${o.c.label}: the ${hzPDeg(o.c)} chord. Its notes are lit on the neck; the ringed ones are its 3rd and 7th.`)}

/* ---------- compute + render ---------- */
function hzCompute(keepIdx){if(!hz.notes.length)return;const segs=hzSegments();const {K,mode}=hzKey();
 for(const st of HZSTYLES){const id=st.id;let opts=id==='yours'?hzYoursOpts():id==='planing'?planingOpts():id==='pedal'?pedalOpts(segs):kbest(id,segs,6);opts.forEach(o=>voiceOption(o,id));hz.opts[id]=opts;if(!keepIdx||hz.idx[id]===undefined||hz.idx[id]>=opts.length)hz.idx[id]=0}
 hz.swapAt=-1;hz.selSlot=-1;hzRender()}
function curOpt(){const o=hz.opts[hz.style]||[];return o[hz.idx[hz.style]||0]||null}
function slotNameOld(s,opt){const n=chord(s.ch.r,s.ch.q);return opt&&opt.pedal!==undefined&&opt.pedal!==s.ch.r?`${n}/${R[opt.pedal]}`:n}
const CATTXTOld=(c)=>c.cat==='diatonic'?(c.note||'In the key'):c.cat==='borrowed'?(c.backdoor?'Borrowed ♭7 (backdoor 5)':'Borrowed'):c.cat==='secondary'?`5 of ${R[c.target]}`:c.cat==='passing'?`Passing °7 → ${R[c.target]}`:c.cat==='tritone'?`Tritone sub → ${R[c.target]}`:c.cat==='iiV'?`2 of ${R[c.dom]}7`:c.cat==='planing'?'Chromatic planing':'';
function hzRenderOld(){const {K,mode}=hzKey(),box=$('hzResults');box.replaceChildren();if(!hz.notes.length)return;
 // style tabs
 const tabs=el('div','hzTabs');tabs.setAttribute('role','tablist');HZSTYLES.forEach(st=>{const n=(hz.opts[st.id]||[]).length;const b=btn('','hzTab'+(hz.style===st.id?' on':''),()=>{hz.style=st.id;hz.swapAt=-1;hz.selSlot=-1;hzRender()});b.setAttribute('role','tab');b.setAttribute('aria-selected',String(hz.style===st.id));b.append(el('b','',st.name),el('small','',n?`${n} option${n>1?'s':''}`:'none'));tabs.append(b)});box.append(tabs);
 const st=HZSTYLES.find(s=>s.id===hz.style),opts=hz.opts[hz.style]||[],opt=curOpt();hzEnsure(opt);
 const head=el('div','hzStyleHead');const t=el('div');t.append(el('h3','',`${st.name}${opt&&opt.role?` · melody as the ${opt.role} of each chord`:''}${opt&&opt.pedal!==undefined?` · over a ${DN(opt.pedal-K)} pedal (${R[opt.pedal]})`:''}`),el('p','',st.id==='borrowed'?`Mostly the key, plus at least one chord borrowed from ${R[K]} ${mode==='major'?'minor':'major'}.`:st.desc));head.append(t);
 const nav=el('div','hzOptNav');if(opts.length){nav.append(btn('‹','btn small',()=>{hz.idx[hz.style]=(hz.idx[hz.style]-1+opts.length)%opts.length;hz.swapAt=-1;hzRender()},'Previous option'),el('span','',`Option ${(hz.idx[hz.style]||0)+1} of ${opts.length}${opt&&opt.edited?' · edited':opt&&opt.tag?' · '+opt.tag:''}`),btn('Another option ›','btn small',()=>{hz.idx[hz.style]=((hz.idx[hz.style]||0)+1)%opts.length;hz.swapAt=-1;hz.selSlot=-1;hzRender();$('hzStatus').textContent=opts.length>1?`Showing option ${hz.idx[hz.style]+1} of ${opts.length}.`:'This line only has one option in this style. Try another style, or change chord rhythm or vocabulary.'},'Show the next harmonization'))}head.append(nav);box.append(head);
 if(!opt){box.append(el('p','micro','No harmonization found in this style for this line.'));return}box.append(hzArrRow());
 const ctrl=el('div','buttonRow hzCtrl');ctrl.append(btn('▶ Play','btn primary',()=>hzPlay(opt)),btn('■ Stop','btn',()=>{hz.playToken++;stopAll();hzMarkPlaying(-1)}));const lp=el('label','checkRow');lp.style.margin='0';const lc=el('input');lc.type='checkbox';lc.id='hzLoop';lc.checked=!!hz.loop;lc.addEventListener('change',()=>hz.loop=lc.checked);lp.append(lc,el('span','','Loop'));ctrl.append(lp,btn('+ To progression','btn',()=>{const h=HM();if(h){h.addRoute(opt.slots.map(s=>({r:s.ch.r,q:s.ch.q})));$('hzStatus').textContent='Chords added to the Harmony map progression.'}}),btn('☆ Save','btn',()=>hzSave(opt)));box.append(ctrl);
 // cards
 const row=el('div','hzRow');row.id='hzRow';opt.slots.forEach((s,i)=>{const seg=opt.segs[i];const c=el('div','hzCard'+(i===hz.selSlot?' on':'')+(s.clash?' clash':''));c.dataset.i=i;
  const top=el('div','hzCardTop');top.append(el('small','',`melody ${seg.notes.map(n=>DN(n.m-K)).join(' ')}`),el('small','',`${seg.beats} beat${seg.beats===1?'':'s'}`));c.append(top);
  const name=btn(slotName(s,opt),'hzName',()=>{hz.selSlot=i;hzPlayOne(opt,i);row.querySelectorAll('.hzCard').forEach(x=>x.classList.toggle('on',+x.dataset.i===i))},'Hear this chord with the melody');c.append(name,el('small','',`degree ${s.ch.deg}${s.ch.cat!=='diatonic'?' · '+CATTXT(s.ch):''}`));
  if(s.shapes){c.append(el('em','',`melody = ${s.d}${s.ext?' (tension)':''}`),hzShapeStrip(opt,s,i))}else{c.append(glyphLabelled(s.v.frets,s.v.top));c.append(el('em','',`melody = ${s.d}${s.ext?' (tension)':''}`),el('small','hzDesc',s.v.desc));
  const vnav=el('div','hzVNav');vnav.append(btn('‹','',()=>{s.vi=(s.vi-1+s.alts.length)%s.alts.length;s.v=s.alts[s.vi];hzRender();hzPlayOne(opt,i)},'Previous grip'),el('span','',`grip ${s.vi+1}/${s.alts.length}`),btn('›','',()=>{s.vi=(s.vi+1)%s.alts.length;s.v=s.alts[s.vi];hzRender();hzPlayOne(opt,i)},'Next grip'));c.append(vnav);}
  const acts=el('div','hzActs');acts.append(btn('Swap chord','btn small'+(hz.swapAt===i?' primary':''),()=>{hz.swapAt=hz.swapAt===i?-1:i;hzRender()},'See every chord that fits this melody note'));if(i>0)acts.append(btn('♫','btn small',()=>{const p=opt.slots[i-1];openVL({r:p.ch.r,q:p.ch.q},{r:s.ch.r,q:s.ch.q},{aFrets:p.v.frets,bFrets:s.v.frets})},'Voice-leading from the previous chord'));c.append(acts);row.append(c)});box.append(row);
 if(hz.swapAt>=0)box.append(swapPanel(opt,hz.swapAt));
 // why
 const why=el('details','hzWhy');why.open=true;why.append(el('summary','','Why this works'));const ul=el('ul');opt.slots.forEach((s,i)=>{const n=opt.slots[i+1];let txt=`${slotName(s,opt)}: the melody is its ${s.d}${s.ext?', a colour tension':''}. ${s.ch.cat==='diatonic'?`Degree ${s.ch.deg} chord of the key (${fnOf(K,mode,s.ch.r)||'colour'}).`:CATTXT(s.ch)+'.'}`;
  if(n){if(s.ch.target!==undefined&&n.ch.r===s.ch.target)txt+=` Resolves into ${slotName(n,opt)}.`;else if(s.ch.cat==='iiV'&&n.ch.r===s.ch.dom)txt+=` Sets up ${slotName(n,opt)} as a 2–5.`;else{const fa=fnOf(K,mode,s.ch.r),fb=fnOf(K,mode,n.ch.r);txt+=n.ch.r===s.ch.r?` Same root, new colour${s.ch.q!==n.ch.q?` (${C.chordName(n.ch.r,n.ch.q)})`:''}.`:` Root moves ${ROOTMOVE[mod(n.ch.r-s.ch.r)]}${fa&&fb&&fa!==fb?` (${fa} → ${fb})`:''}.`}}
  if(seg_has_passing(opt.segs[i],s))txt+=` The other melody notes in this chord are passing notes over it.`;ul.append(el('li','',txt))});
 if(opt.pedal!==undefined)ul.append(el('li','',`The bass stays on ${R[opt.pedal]} the whole time. Chords that don't contain ${R[opt.pedal]} rub against it; that tension is the point, and it releases when the harmony lands back on a chord that does.`));
 if(hz.style==='planing')ul.append(el('li','',`Every melody note gets its own chord built under it the same way (melody as the ${opt.role}), so the whole shape slides along the key. Play it as one moving hand position.`));if(opt.arr){const at=hzArrWhy(opt);if(at)ul.append(el('li','',at))}why.append(ul);box.append(why);
 // tab
 const tabBox=el('details','hzTabBox');tabBox.open=true;tabBox.append(el('summary','','Tab'));const pre=el('pre','hzTabPre',hzTab(opt));tabBox.append(pre,btn('Copy tab','btn small',async()=>{try{await navigator.clipboard.writeText(pre.textContent);$('hzStatus').textContent='Tab copied.'}catch(e){$('hzStatus').textContent='Copy blocked by the browser; select the tab text and copy it manually.'}}));box.append(tabBox);
 // glance
 const gl=el('details','hzGlance');gl.append(el('summary','','All styles at a glance'));const tbl=el('div','hzGlanceList');HZSTYLES.forEach(s2=>{const o=(hz.opts[s2.id]||[])[hz.idx[s2.id]||0];const b=btn('','hzGlanceRow',()=>{hz.style=s2.id;hzRender()});b.append(el('b','',s2.name),el('span','',o?o.slots.map(x=>slotName(x,o)).join('  ·  '):'—'));tbl.append(b)});gl.append(tbl);box.append(gl)}
function seg_has_passing(seg,s){return seg.notes.length>1}
function glyphLabelled(frets,top){const w=window.glChordWrap(frets,{top});w.title='The hollow dot is the melody note: play it a little louder.';return w}
function swapPanelOld(opt,i){const {K,mode}=hzKey(),seg=opt.segs[i],prev=opt.slots[i-1],next=opt.slots[i+1];const pool=hzPool(K,mode,'any',$('hzVocab').value);[...hzPool(K,mode,'jazz','colour')].forEach(c=>{if(!pool.some(p=>p.r===c.r&&p.q===c.q))pool.push(c)});
 const list=pool.map(ch=>{const sw=segWeight(ch,seg,i,opt.slots.length,'any',K);if(!sw)return null;let sc=sw.w;const why=[];if(prev){sc+=hzTrans(prev.ch,ch,K,mode);if(prev.ch.target!==undefined&&ch.r===prev.ch.target)why.push(`resolves ${slotName(prev,opt)}`)}if(next){sc+=hzTrans(ch,next.ch,K,mode);if(ch.target!==undefined&&next.ch.r===ch.target)why.push(`resolves into ${slotName(next,opt)}`);if(ch.cat==='iiV'&&next.ch.r===ch.dom)why.push(`2–5 into ${slotName(next,opt)}`)}return {ch,sc,d:sw.d,ext:sw.ext,why}}).filter(Boolean).filter(x=>!(x.ch.r===opt.slots[i].ch.r&&x.ch.q===opt.slots[i].ch.q)).sort((a,b)=>b.sc-a.sc).slice(0,16);
 const p=el('div','hzSwap');p.append(el('div','eyebrow',`Other chords for melody ${seg.notes.map(n=>DN(n.m-K)).join(' ')} (slot ${i+1})`),el('p','micro','Best fits for this spot first, judged with the chords either side. Click one to swap it in; you can always go back with ‹ › on the options.'));
 const grid=el('div','hzSwapGrid');list.forEach(x=>{const b=btn('','hzSwapBtn',()=>{const s=opt.slots[i];s.ch=x.ch;s.d=x.d;s.ext=x.ext;s.clash=false;s.vi=0;opt.edited=true;opt.locks={};voiceOption(opt,hz.style);hz.swapAt=-1;hz.selSlot=i;hzRender();hzPlayOne(opt,i)});b.append(el('b','',chord(x.ch.r,x.ch.q)),el('small','',`degree ${x.ch.deg} · melody = ${x.d}${x.ext?' (tension)':''}`),el('em','',x.ch.cat==='diatonic'?'In the key':CATTXT(x.ch)),...(x.why.length?[el('small','hzWhyTag',x.why.join(' · '))]:[]));grid.append(b)});
 if(!list.length)grid.append(el('p','micro','No other chords fit this note.'));p.append(grid,btn('Close','btn small',()=>{hz.swapAt=-1;hzRender()}));return p}
function hzTabClassic(opt){const {K}=hzKey();const cols=[];let prevTop=null;opt.slots.forEach((s,i)=>{const seg=opt.segs[i];seg.notes.forEach((n,k)=>{let fr;if(k===0){fr=s.v.frets;prevTop={s:s.v.top,f:s.v.topFret}}else{const mo=melodyOnly(n.m,prevTop);fr=mo.frets;prevTop={s:mo.top,f:mo.topFret}}cols.push({fr,len:n.len,label:k===0?slotName(s,opt):'',deg:DN(n.m-K)})})});
 const w=c=>Math.max(3,Math.round(c.len*4),c.label.length+1);const lines=[];lines.push('   '+cols.map(c=>c.label.padEnd(w(c))).join(''));
 for(let s=5;s>=0;s--){lines.push(STR[s].padEnd(2)+'|'+cols.map(c=>{const f=c.fr[s];const t=f===null?'-':String(f);return ('-'+t).padEnd(w(c),'-')}).join('')+'|')}
 lines.push('   '+cols.map(c=>(' '+c.deg).padEnd(w(c))).join(''));return lines.join('\n')}

/* ---------- playback ---------- */
function hzMarkPlaying(i){document.querySelectorAll('#hzRow .hzCard').forEach(c=>c.classList.toggle('playing',+c.dataset.i===i));if(i<0)hzMarkNote(-1)}
async function hzPlayOneOld(opt,i){stopAll();const ctx=await ready($('hzStatus'));if(!ctx)return;const s=opt.slots[i],seg=opt.segs[i],t=ctx.currentTime+.05,beat=60/+$('hzBpm').value;const mel=seg.notes[0].m;if(s.shapes)hzStrumShapes(ctx,s,seg,t,beat,null);else strumAt(s.v.frets,t,Math.max(1.2,seg.beats*beat),.15,n=>n.m!==mel);let tt=t+.05;seg.notes.forEach(n=>{hzPluckMel(n,tt,beat);tt+=(n.len+(n.gap||0))*beat})}
async function hzPlayOld(opt){stopAll();const token=++hz.playToken;const ctx=await ready($('hzStatus'));if(!ctx||token!==hz.playToken)return;const beat=60/+$('hzBpm').value;let t=ctx.currentTime+.1+(hz.lead||0)*beat;
 opt.slots.forEach((s,i)=>{const seg=opt.segs[i],mel=seg.notes[0].m;if(s.shapes)hzStrumShapes(ctx,s,seg,t,beat,token);else strumAt(s.v.frets,t,seg.beats*beat*1.05,.14,n=>n.m!==mel);let tt=t;seg.notes.forEach(n=>{hzPluckMel(n,tt+.03,beat);tt+=(n.len+(n.gap||0))*beat});at(ctx,t,()=>{if(token===hz.playToken)hzMarkPlaying(i)});t+=seg.beats*beat});
 at(ctx,t,()=>{if(token!==hz.playToken)return;hzMarkPlaying(-1);if(hz.loop){const o=curOpt();if(o)hzPlay(o)}})}
async function hzPlayMelOld(){if(!hz.notes.length)return;stopAll();const ctx=await ready($('hzStatus'));if(!ctx)return;const beat=60/+$('hzBpm').value;let t=ctx.currentTime+.08+(hz.lead||0)*beat;hz.notes.forEach(n=>{hzPluckMel(n,t,beat);t+=(n.len+(n.gap||0))*beat})}

/* ---------- save / load ---------- */
function hzStore(){try{localStorage.setItem('guitarlab-hz-saves',JSON.stringify(hzSaves))}catch(e){$('hzStatus').textContent='Browser storage is blocked, so this save only lasts this session.'}}
function hzSave(opt){const {K,modal:mode}=hzKey();const def=`${R[K]} ${mode} · ${hz.notes.map(n=>DN(n.m-K)).join(' ')} · ${HZSTYLES.find(s=>s.id===hz.style).name}`;const name=($('hzSaveName').value.trim()||def).slice(0,80);
 hzSaves.unshift({id:Date.now().toString(36),name,K,mode,notes:hz.notes.map(n=>({m:n.m,len:n.len,chord:!!n.chord,gap:n.gap||0,tie:!!n.tie,leg:!!n.leg,conn:n.conn,s:n.s,f:n.f,slin:n.slin,slout:n.slout,bend:n.bend,vib:n.vib||undefined,st:!!n.st,acc:n.acc||undefined,bt:n.bt,ph:n.ph||undefined,ring:n.ring||undefined,vel:n.vel,x:n.x?JSON.parse(JSON.stringify(n.x)):undefined,with:n.with&&n.with.length?n.with.map(e=>({s:e.s,f:e.f,m:e.m,len:e.len,gen:e.gen||undefined})):undefined,melPick:n.melPick||undefined})),lead:hz.lead||0,ts:hzTS(),voice:hzVoice(),rhythm:$('hzRhythm').value,vocab:$('hzVocab').value,texture:$('hzTexture').value,style:hz.style,arr:opt.arr?hzArrTex():'classic',pedal:opt.pedal,role:opt.role,slots:opt.slots.map(s=>({ch:s.ch,d:s.d,ext:s.ext,frets:s.v.frets,top:s.v.top,topFret:s.v.topFret,desc:s.v.desc,tex:s.v.tex,shapes:s.shapes?s.shapes.map(x=>({frets:x.frets,mel:x.mel,top:x.mel,topFret:x.topFret,held:x.held,kind:x.kind,desc:x.desc,melDeg:x.melDeg,chName:x.chName,passing:x.passing,avg:x.avg,tex:x.tex,key:x.key})):null})),created:new Date().toISOString()});hzSaves=hzSaves.slice(0,40);hzStore();$('hzSaveName').value='';hzRenderSaves();$('hzStatus').textContent=`Saved “${name}”.`}
function hzRenderSaves(){const box=$('hzSaves');box.replaceChildren();$('hzSavesTitle').textContent=`My chord melodies (${hzSaves.length})`;if(!hzSaves.length){box.append(el('p','micro','Nothing saved yet. Press ☆ Save on any harmonization.'));return}
 hzSaves.forEach((sv,i)=>{const row=el('div','savedRow');const info=el('div');info.append(el('b','',sv.name),el('span','',sv.slots.map(s=>chord(s.ch.r,s.ch.q)).join(' · ')));row.append(info);const bs=el('div','');bs.style.cssText='display:flex;gap:4px';bs.append(btn('Load','btn small',()=>hzLoad(sv)),btn('×','btn small',()=>{hzSaves.splice(i,1);hzStore();hzRenderSaves()},'Delete'));row.append(bs);box.append(row)})}
function hzLoad(sv){$('hzKey').value=sv.K;$('hzMode').value=sv.mode;hz.lastK=sv.K;$('hzRhythm').value=sv.rhythm||'note';$('hzVocab').value=sv.vocab||'sevenths';$('hzTexture').value=sv.texture||'auto';hz.notes=sv.notes.map(n=>({...n,with:n.with?n.with.map(e=>({...e})):undefined,x:n.x?JSON.parse(JSON.stringify(n.x)):undefined,_m:undefined}));hz.lead=sv.lead||0;hz.ts=Array.isArray(sv.ts)?sv.ts.slice():[4,4];hz.selRest=null;hz.selX=null;hz.stackArm=null;hz.sel=-1;hzRenderPad();hzRenderMel();$('hzText').value=hzLineText();hz.style=sv.style;hzCompute();
 const segs=sv.style==='planing'?hz.notes.map((n,i)=>({start:i,notes:[n],beats:n.len})):hzSegments();if(segs.length===sv.slots.length){const opt={segs,slots:sv.slots.map(s=>{const v={frets:s.frets,top:s.top,topFret:s.topFret,desc:s.desc,tex:s.tex,avg:0,score:0};return {ch:s.ch,d:s.d,ext:s.ext,alts:[v],vi:0,v,savedShapes:s.shapes||null}}),pedal:sv.pedal,role:sv.role,edited:true,saved:true,savedArr:sv.arr||'classic'};hzArrange(opt);hz.opts[sv.style]=[opt,...(hz.opts[sv.style]||[])];hz.idx[sv.style]=0}
 hzRender();$('hzStatus').textContent=`Loaded “${sv.name}”. It's option 1 in ${HZSTYLES.find(s=>s.id===sv.style).name}; the other options are fresh suggestions.`}

/* ---------- init ---------- */
function hzInit(){fillSel($('hzKey'),rootPairs,0);fillSel($('hzPreset'),PRESETS,'');fillSel($('hzLenSel'),LENS.map(([v,t])=>[String(v),t]),'1');hzRenderPad();
 $('hzMode').addEventListener('change',()=>{hzRenderPad();hzChanged()});
 $('hzKey').addEventListener('change',()=>{const K=+$('hzKey').value;let d=K-hz.lastK;d=((d+6)%12+12)%12-6;if(!d){hz.lastK=K;hzChanged();return}hzSnapshot(hz.lastK);hz.notes.forEach(n=>{const o=n.m;n.m+=d;while(n.m>84)n.m-=12;while(n.m<52)n.m+=12;const dd=n.m-o;(n.with||[]).forEach(e=>{e.m+=dd});if(n._m!=null)n._m+=dd});hz.lastK=K;hzChanged();if(hz.notes.length){const nm=$('hzKey').selectedOptions[0]?.textContent.trim()||'';const t=`Moved your line ${d>0?'up':'down'} ${Math.abs(d)} semitone${Math.abs(d)===1?'':'s'} into ${nm}.`;hzSay(t+' Undo puts it back; to keep the notes and only change the key, use Find my key.');hz.kfNote=t+' To keep your notes where they were, undo and use Find my key.';hzKfRender()}});
 $('hzPreset').addEventListener('change',()=>{const v=$('hzPreset').value;if(!v)return;const {mode}=hzKey();const r=parseLine(v);if(r.notes){if(mode==='minor'){const {K}=hzKey();r.notes.forEach(n=>{const pc=mod(n.m-K);if([4,9,11].includes(pc))n.m-=1})}hz.notes=r.notes;hz.lead=r.lead||0;hz.selRest=null;hz.sel=-1;hzFreshLine();hzChanged()}$('hzPreset').value=''});
 $('hzApply').addEventListener('click',()=>{const r=parseLine($('hzText').value);if(r.error){$('hzStatus').textContent=r.error;return}hz.notes=r.notes;hz.lead=r.lead||0;hz.selRest=null;hz.sel=-1;hzFreshLine();hzChanged();$('hzStatus').textContent=`Melody set: ${r.notes.length} notes.`});$('hzText').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();$('hzApply').click()}});
 $('hzUndo').addEventListener('click',()=>{hz.notes.pop();if(hz.sel>=hz.notes.length)hz.sel=-1;hzChanged()});$('hzClear').addEventListener('click',()=>{hz.notes=[];hz.sel=-1;hzChanged()});
 $('hzAllUp').addEventListener('click',()=>{if(hz.notes.every(n=>n.m+12<=86)){hz.notes.forEach(n=>n.m+=12);hzChanged()}});$('hzAllDown').addEventListener('click',()=>{if(hz.notes.every(n=>n.m-12>=48)){hz.notes.forEach(n=>n.m-=12);hzChanged()}});
 $('hzLenSel').addEventListener('change',()=>{if(hz.sel>=0){hz.notes[hz.sel].len=+$('hzLenSel').value;hzChanged()}});
 $('hzNoteUp').addEventListener('click',()=>{const n=hz.notes[hz.sel];if(n&&n.m+12<=86){n.m+=12;pluckNote(n.m);hzChanged()}});$('hzNoteDown').addEventListener('click',()=>{const n=hz.notes[hz.sel];if(n&&n.m-12>=48){n.m-=12;pluckNote(n.m);hzChanged()}});
 $('hzNoteDel').addEventListener('click',()=>{if(hz.sel>=0){hz.notes.splice(hz.sel,1);hz.sel=-1;hzChanged()}});hzInitArt();
 $('hzChordHere').addEventListener('click',()=>{if(hz.sel<=0)return;const segStarts=new Set(hzSegments().map(s=>s.start));if($('hzRhythm').value!=='manual'){hz.notes.forEach((n,i)=>n.chord=segStarts.has(i));$('hzRhythm').value='manual'}hz.notes[hz.sel].chord=!hz.notes[hz.sel].chord;hzChanged();$('hzStatus').textContent='Chord rhythm switched to Manual: toggle "Chord here" on any note.'});
 $('hzGo').addEventListener('click',()=>{hzCompute();$('hzResults').scrollIntoView({behavior:'smooth',block:'start'})});$('hzPlayMel').addEventListener('click',hzPlayMel);
 for(const id of ['hzRhythm','hzVocab'])$(id).addEventListener('change',()=>{hzRenderMel();if(hz.notes.length)hzCompute()});for(const id of ['hzTexture','hzPos','hzOpen'])$(id).addEventListener('change',()=>{for(const st of HZSTYLES)(hz.opts[st.id]||[]).forEach(o=>{o.slots.forEach(s=>s.vi=0);voiceOption(o,st.id)});hzRender()});
 $('hzBpm').addEventListener('input',()=>{$('hzBpmText').textContent=$('hzBpm').value+' BPM';hzChanged();});
 const r=parseLine('3 2 1:2');hz.notes=r.notes;hzRenderMel();$('hzText').value=hzLineText();hzRenderSaves();hzCompute()}

/* ---------- init ---------- */
function init(){for(const s of ['A','B']){fillSel($('vl'+s+'Root'),rootPairs,s==='A'?7:0);fillSel($('vl'+s+'Qual'),qPairs,s==='A'?'7':'maj7');for(const f of ['Root','Qual'])$('vl'+s+f).addEventListener('change',()=>{vlFill(s);vlRender()});$('vl'+s+'Grip').addEventListener('change',vlRender)}
 vlFill('A');vlFill('B');vlRender();$('vlGuideOnly').addEventListener('change',vlRender);$('vlPlay').addEventListener('click',vlPlay);$('vlVoices').addEventListener('click',vlVoices);
 $('vlSwap').addEventListener('click',()=>{const {A,B}=vlChords();openVL(B,A,{scroll:false,aFrets:B.frets,bFrets:A.frets})});$('vlBest').addEventListener('click',()=>{$('vlBGrip').value=0;vlRender()});
 fillSel($('wnKey'),keyPairs,'0|major');fillSel($('wnRoot'),rootPairs,9);fillSel($('wnQual'),qPairs,'m9');fillSel($('wnAddRoot'),rootPairs,2);fillSel($('wnAddQual'),qPairs,'m9');
 wn.cands=[{r:2,q:'m9'},{r:2,q:'7'},{r:5,q:'maj7'},{r:4,q:'7'}];wnRender();
 for(const id of ['wnKey','wnRoot','wnQual'])$(id).addEventListener('change',wnRender);$('wnAdd').addEventListener('click',()=>{const c={r:+$('wnAddRoot').value,q:$('wnAddQual').value};if(!wn.cands.some(x=>x.r===c.r&&x.q===c.q)&&wn.cands.length<6)wn.cands.push(c);wnRender()});
 $('wnSuggest').addEventListener('click',()=>{const {K,mode}=wnKey();wn.cands=suggest(K,mode,wnFrom());wnRender()});$('wnUseMap').addEventListener('click',wnUseMap);
 const toVL=$('hmToVL');if(toVL)toVL.addEventListener('click',()=>{const s=HM()&&HM().getState();if(!s||!s.selected)return;const inc=s.selected.primary&&s.selected.primary.direction==='incoming';const a=inc?s.selected:s.focus,b=inc?s.focus:s.selected;openVL({r:a.r,q:a.q},{r:b.r,q:b.q})});
 ehInit();hzInit()}
function renderOpenVersions(){const box=$('openVersions');if(!box)return;box.replaceChildren();const r=+$('root').value,q=$('quality').value;if(q==='custom'||!X()){box.append(el('p','micro','Pick a named chord quality to see open-string shapes.'));return}
 let list=[];try{list=X().enumerate(r,q,{family:'any',difficulty:'advanced',strings:'all',span:4,area:'all',open:'only'}).slice(0,40).sort((a,b)=>{const mx=f=>Math.max(0,...f.frets.filter(x=>x!==null));const cnt=f=>f.frets.filter(x=>x!==null).length;return (mx(a)-mx(b))||(cnt(b)-cnt(a))}).slice(0,8)}catch(e){}
 if(!list.length){box.append(el('p','micro',`No open-string shapes fit ${chord(r,q)}: none of the open strings (E A D G B E) are in this chord's notes. Try a neighbouring key.`));return}
 list.forEach(v=>{const opens=v.frets.filter(f=>f===0).length;const t=btn('','shapeTile hasOpen',()=>C.setDraft(v.frets,`Open ${chord(r,q)}`),'Load this shape into the editor');t.append(el('h4','',`${chord(r,q)} · ${v.frets.filter(f=>f!==null).length} strings`),glyph(v.frets),el('small','',`${opens} open string${opens>1?'s':''} ringing`));box.append(t)})}
$('root').addEventListener('change',renderOpenVersions);$('quality').addEventListener('change',renderOpenVersions);renderOpenVersions();
window.GuitarLabHarmony={openVL,smooth,nearest,analyzeMove,playSeq,stopAll};
init();
const hzDraftKey='guitarlab-hz-draft-v1',hzBeforeAutosave=hzChanged;
hzChanged=function(){if(!hz.notes.length){hz.timelineEnd=0;hz.sourceRests=[];}hzBeforeAutosave();try{localStorage.setItem(hzDraftKey,JSON.stringify({state:hzStateK(),hist:(hz.hist||[]).slice(-20),fut:(hz.fut||[]).slice(-20)}))}catch(e){}};
window.GuitarLabMelodyEditor={loadEvents:input=>{const data=window.GuitarLabMelodyTransfer.prepare(input);stopAll();hzSnapshot();hz.notes=data.notes;hz.lead=data.lead;hz.ts=data.ts;hz.timelineEnd=data.end;hz.sourceRests=data.rests;hz.tune={name:'Standard',n:HZ_STD.slice(),capo:0};hzApplyTuning();try{localStorage.setItem('guitarlab-hz-tuning',JSON.stringify(hz.tune))}catch(e){}hz.view={...hzView(),ringAll:false,mode:'mel'};hzSaveView();hz.prog=null;hzProgStore();hzProgStyles(false);hz.opts={};hz.idx={};hz.sel=-1;hz.selX=null;hz.selSlot=-1;hz.loopRange=null;hz.cur={t:data.lead,s:data.notes[0].s};hzSelObjs().clear();hz.stackArm=null;hz.lastK=data.key;hz.lastMode=data.mode;$('hzKey').value=String(data.key);$('hzMode').value=data.mode;$('hzBpm').min='30';$('hzBpm').max='400';$('hzBpm').value=String(data.bpm);$('hzBpmText').textContent=data.bpm+' BPM';hzRenderPad();hzChanged();hzSay('Melody copied with absolute pitches, octaves, note timing and silence. The source harmony and arrangement remain in the original idea. Choose harmony here; Undo restores the previous melody.');return true;},exportEvents:()=>window.GuitarLabMelodyTransfer.events(hz.notes,hz.lead||0,hz.sourceRests||[]),creation:mode=>hzCreation(mode||'mel',curOpt()),undo:hzUndoStep};
try{const draft=JSON.parse(localStorage.getItem(hzDraftKey)||'null');if(draft&&typeof draft.state==='string'){const data=JSON.parse(draft.state);if(Array.isArray(data.notes)&&data.notes.length<=96&&data.notes.every(n=>Number.isFinite(n.m)&&Number.isFinite(n.len)&&n.len>0)){hz.hist=Array.isArray(draft.hist)?draft.hist.slice(-20):[];hz.fut=Array.isArray(draft.fut)?draft.fut.slice(-20):[];hzRestore(draft.state);}}}catch(e){}
})();
