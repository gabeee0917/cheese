
/* ===== Motif development (v68, 24 Nov 2026): grow a Riff Vault riff into answers, variations and whole sections =====
   Works in scale steps of the riff's key, so every move stays in the key (a "tonal" sequence).
   · Answers (to follow your riff): same start, home ending (a period's answer) · a step lower / higher (call and response
     by sequence) · upside down, home on the 1 · a short reply (your first notes twice, then the 1).
   · Variations (same job as your riff): new last note · half a beat later · ornamented · the bones · up a step ·
     twice as slow · an octave up as a melody / an octave down as a bass line.
   · Sections (your riff included): question & answer · a sentence (idea, idea a step up, pieces stepping down, home)
     · a build-up (a step higher each time, then down home) · A A B A · a B part made from the same notes.
   Output is vault notes with playable frets near where you played the riff. */
(()=>{'use strict';const W=window;
const EPS=1e-6,mod=x=>((x%12)+12)%12,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),STD=[40,45,50,55,59,64];
const DEGN=['1','♭2','2','♭3','3','4','♯4','5','♭6','6','♭7','7'];
const SC={major:[0,2,4,5,7,9,11],minor:[0,2,3,5,7,8,10]};
/* ---------- pitch in scale steps ---------- */
function toD(p,K){const S=SC[K.mode],r=p-K.key,oct=Math.floor(r/12),pc=mod(r);let i=S.indexOf(pc),alt=0;if(i<0){i=S.indexOf(mod(pc-1));alt=1;if(i<0){i=S.indexOf(mod(pc+1));alt=-1}}return {i:oct*7+i,alt}}
function fromD(i,alt,K){const S=SC[K.mode],oct=Math.floor(i/7),j=((i%7)+7)%7;return K.key+oct*12+S[j]+(alt||0)}
const dia=(p,k,K)=>{if(!k)return p;const d=toD(p,K);return fromD(d.i+k,0,K)};
const dstep=(a,b,K)=>toD(b,K).i-toD(a,K).i;
const degOf=(p,K)=>DEGN[mod(p-K.key)];
function nearestPc(p,pcs,preferBelow=true){let best=null;for(let d=0;d<=11;d++){const c=[preferBelow?p-d:p+d,preferBelow?p+d:p-d];for(const m of c)if(pcs.includes(mod(m))){best=m;break}if(best!=null)break}return best}
const tonic=K=>[mod(K.key)],triad=K=>SC[K.mode].filter((_,i)=>i===0||i===2||i===4).map(x=>mod(K.key+x));
/* ---------- the riff as events (notes that start together) ---------- */
function eventsOf(c){const capo=+c.capo||0,tune=(Array.isArray(c.tuning)&&c.tuning.length===6?c.tuning:STD).map(m=>m+capo);
 const ns=(c.notes||[]).filter(n=>n&&n.s>=0&&n.s<6&&!(n.x&&(n.x.dead||n.x.perc||n.x.harm))).map(n=>({t:+n.t,d:Math.max(.06,+n.d||.25),s:+n.s,f:+n.f,p:tune[+n.s]+(+n.f),v:n.v,x:n.x||{}}));
 if(!ns.length)return null;const ts=Array.isArray(c.ts)&&c.ts.length===2?c.ts.map(Number):[4,4],bq=ts[0]*4/ts[1],t0=Math.floor((Math.min(...ns.map(n=>n.t))+EPS)/bq)*bq;
 const map=new Map();ns.forEach(n=>{n.t-=t0;const k=Math.round(n.t*1000);if(!map.has(k))map.set(k,[]);map.get(k).push(n)});
 const ev=[...map.values()].map(g=>{g.sort((a,b)=>b.p-a.p);return {t:g[0].t,d:Math.max(...g.map(n=>n.d)),ps:g.map(n=>n.p),src:g}}).sort((a,b)=>a.t-b.t);
 return {ev,ts,bq,tune,t0}}
const cloneEv=ev=>ev.map(e=>({t:e.t,d:e.d,ps:e.ps.slice(),src:e.src}));
const top=e=>e.ps[0];
/* move a whole event so its top note lands on p (inner notes move by the same scale steps) */
function moveTop(e,p,K){const k=dstep(top(e),p,K);const ps=e.ps.map((q,j)=>j===0?p:dia(q,k,K));return {...e,ps}}
const seq=(ev,k,K)=>ev.map(e=>({...e,ps:e.ps.map(p=>dia(p,k,K))}));
const shift=(ev,dt)=>ev.map(e=>({...e,t:e.t+dt}));
function fitLen(ev,L){const out=ev.filter(e=>e.t<L-EPS).map(e=>({...e,d:Math.min(e.d,L-e.t)}));return out}
function holdLast(ev,L){if(!ev.length)return ev;const o=ev.slice(),l=o.at(-1);o[o.length-1]={...l,d:Math.max(l.d,L-l.t)};return o}
/* a line from pitch a to pitch b in n notes, mostly by step, the last move a step into b */
function walk(a,b,n,K){if(n<=0)return [];if(n===1)return [b];const out=[];const pen=a>b?dia(b,1,K):a<b?dia(b,-1,K):dia(b,1,K);const da=toD(a,K).i,dp=toD(pen,K).i;
 for(let j=0;j<n-1;j++){const f=n-1===1?1:(j+1)/(n-1);let i=Math.round(da+(dp-da)*f);let p=fromD(i,0,K);if(out.length&&p===out.at(-1))p=fromD(i+(j%2?-1:1),0,K);out.push(p)}
 out[out.length-1]=pen;out.push(b);return out}
/* ---------- answers ---------- */
function cadence(ev,L,K,goalPcs,label){const n=ev.length;if(n<2){const e=ev[0];if(!e)return null;return {ev:[moveTop({...e,d:L-e.t},nearestPc(top(e),goalPcs),K)]}}
 let keep=ev.filter(e=>e.t<L*.5-EPS).length;keep=clamp(keep,1,n-1);let rest=ev.slice(keep);const S=top(ev[keep-1]);
 // the home note arrives on a strong beat (a downbeat or the middle of the bar) and is held from there
 {const strong=e=>{const B=cadence.bq||4,pos=((e.t%B)+B)%B;return pos<EPS||Math.abs(pos-B/2)<EPS};let j=-1;rest.forEach((e,i)=>{if(strong(e))j=i});if(j>=0&&j<rest.length-1)rest=rest.slice(0,j+1)}
 const last=top(rest.at(-1));
 // the second half keeps your riff's own shape, moved (in scale steps) so it lands on the goal; the last move is a step
 let T=nearestPc(last,goalPcs,true);let k=dstep(last,T,K);if(k===0){const T2=nearestPc(last-3,goalPcs,true);if(T2!=null&&T2!==last){T=T2;k=dstep(last,T,K)}}
 let path=rest.map(e=>dia(top(e),k,K));path[path.length-1]=T;
 if(path.length>=2&&Math.abs(dstep(path.at(-2),T,K))>1)path[path.length-2]=dia(T,path.at(-2)>T?1:-1,K);
 if(Math.abs(dstep(S,path[0],K))>4){const alt=rest.map(e=>dia(top(e),k+(path[0]>S?-7:7),K));if(Math.abs(dstep(S,alt[0],K))<Math.abs(dstep(S,path[0],K))&&Math.abs(dstep(alt.at(-1),T,K))<=7){path=alt;path[path.length-1]=nearestPc(alt.at(-1),goalPcs,true);if(path.length>=2&&Math.abs(dstep(path.at(-2),path.at(-1),K))>1)path[path.length-2]=dia(path.at(-1),path.at(-2)>path.at(-1)?1:-1,K)}}
 for(let j=1;j<path.length-1;j++)if(path[j]===path[j-1]&&path[j]===path[j+1])path[j]=dia(path[j],1,K);
 const out=ev.slice(0,keep).map(e=>({...e,ps:e.ps.slice()})).concat(rest.map((e,j)=>moveTop(e,path[j],K)));
 return {ev:holdLast(out,L),keep}}
function answers(m,K){cadence.bq=m.bq;const {ev,L}=m,out=[];const tri=triad(K),endDeg=degOf(top(ev.at(-1)),K);
 const a=cadence(ev,L,K,tonic(K));if(a)out.push({id:'ans-home',name:'Same start, comes home',why:`Starts like yours, then walks ${tail(a.ev,K)} and lands on the 1. Yours asks, this answers.`,ev:a.ev});
 const lo=holdLast(fitLen(seq(ev,-1,K),L),L);out.push({id:'ans-down',name:'A step lower',why:`Your shape again, one scale step down (it starts on the ${degOf(top(lo[0]),K)}): call and response, the reply sounds calmer.`,ev:lo});
 const hi=holdLast(fitLen(seq(ev,1,K),L),L);out.push({id:'ans-up',name:'A step higher',why:`Your shape one scale step up (it starts on the ${degOf(top(hi[0]),K)}): the reply lifts, good before a bigger moment.`,ev:hi});
 {const piv=top(ev[0]);let inv=ev.map(e=>moveTop(e,dia(piv,-dstep(piv,top(e),K),K),K));const T=nearestPc(top(inv.at(-1)),tonic(K),true);inv[inv.length-1]=moveTop(inv.at(-1),T,K);
  out.push({id:'ans-mirror',name:'Upside down, home on 1',why:'Where yours goes up this goes down, and the other way round, then it settles on the 1.',ev:holdLast(inv,L)})}
 {const beat=4/m.ts[1],cut=ev.length>3?Math.min(L/2,Math.max(beat,(ev[Math.min(2,ev.length-1)].t||beat))):L/2;let frag=ev.filter(e=>e.t<cut-EPS).map(e=>({...e,d:Math.min(e.d,cut-e.t)}));if(frag.length<1)frag=[{...ev[0],d:Math.min(ev[0].d,cut)}];
  const fl=Math.max(beat,Math.ceil((Math.max(...frag.map(e=>e.t+e.d))-EPS)/beat)*beat);if(fl*2<L-EPS&&frag.length>=1){const T=nearestPc(top(frag.at(-1)),tonic(K),true),fin={...frag[0],t:fl*2,d:L-fl*2};
   out.push({id:'ans-short',name:'A short reply',why:`Your first ${frag.length>1?frag.length+' notes':'note'}, said twice (the second time a step lower), then a long 1. Short and sure.`,ev:[...frag,...shift(seq(frag,-1,K),fl),moveTop(fin,T,K)]})}}
 return out}
function tail(ev,K){return ev.slice(-3).map(e=>degOf(top(e),K)).join(' → ')}
/* ---------- variations ---------- */
function variations(m,K){const {ev,L,ts}=m,out=[],beat=4/ts[1];
 {const last=top(ev.at(-1)),dg=mod(last-K.key),tri=triad(K);let goal=dg===0?[tri[1]]:tri.includes(mod(last))?tonic(K):tri;let T=nearestPc(last,goal,true);if(T===last)T=nearestPc(last+1,tri.filter(x=>x!==mod(last)),false);
  if(T!=null&&T!==last){const v=ev.slice(0,-1).concat([moveTop(ev.at(-1),T,K)]);if(ev.length>1&&Math.abs(dstep(top(ev.at(-2)),T,K))>4)v[v.length-2]=moveTop(ev.at(-2),dia(T,T>top(ev.at(-2))?-1:1,K),K);
   out.push({id:'var-end',name:'A new last note',why:`The same until the end, which lands on the ${degOf(T,K)} instead of the ${degOf(last,K)}${mod(T-K.key)===0?': now it sounds finished':': now it stays open'}.`,ev:v})}}
 {const dt=beat/2,v=shift(ev,dt),spill=Math.max(...v.map(e=>e.t+e.d))>L+EPS;out.push({id:'var-push',name:'Half a beat later',why:'Every note moves half a beat later: the same tune, now landing off the beat (syncopated).',ev:spill?holdLast(v,L+m.bq):v,len:spill?L+m.bq:L})}
 {const v=[];let changed=false;ev.forEach((e,i)=>{const nx=ev[i+1];const st=nx?dstep(top(e),top(nx),K):0;
   if(nx&&Math.abs(st)===2&&e.d>=.5&&nx.t-e.t>=.5-EPS){const h=(nx.t-e.t)/2;v.push({...e,d:h});v.push({t:e.t+h,d:nx.t-e.t-h,ps:[dia(top(e),Math.sign(st),K)],src:e.src});changed=true}
   else if(e.d>=2-EPS&&(!nx||nx.t-e.t>=2-EPS)){v.push({...e,d:e.d-1});v.push({t:e.t+e.d-1,d:.5,ps:[dia(top(e),-1,K)],src:e.src});v.push({t:e.t+e.d-.5,d:.5,ps:[top(e)],src:e.src});changed=true}
   else v.push({...e})});
  if(changed)out.push({id:'var-orn',name:'Ornamented',why:'Passing notes fill the jumps of a 3rd and long notes get a little turn: it flows more.',ev:v})}
 {const strong=e=>{const pos=e.t%m.bq;return pos<EPS||Math.abs(pos-m.bq/2)<EPS&&m.ts[0]%2===0||e.d>=beat-EPS};let k=ev.filter(strong);if(k.length>=2&&k.length<ev.length){k=k.map((e,i)=>({...e,d:(k[i+1]?k[i+1].t:L)-e.t}));out.push({id:'var-bones',name:'The bones',why:'Only the notes on the main beats, each held until the next: your riff at its simplest (a good bass line, or a calmer verse).',ev:k})}}
 out.push({id:'var-step',name:'Up a step',why:'The same shape one scale step higher (a sequence): familiar, but somewhere new.',ev:holdLast(fitLen(seq(ev,1,K),L),L)});
 {const v=ev.map(e=>({...e,t:e.t*2,d:e.d*2}));out.push({id:'var-slow',name:'Twice as slow',why:'Every note twice as long: the same notes with more space, for an intro or a quieter part.',ev:v,len:L*2})}
 const avg=ev.reduce((a,e)=>a+top(e),0)/ev.length;
 if(avg<57)out.push({id:'var-octup',name:'An octave up, as a melody',why:'Your low riff an octave higher, where a melody or a lead line sits.',ev:ev.map(e=>({...e,ps:e.ps.map(p=>p+12)}))});
 else if(avg>62)out.push({id:'var-octdown',name:'An octave down, as a bass line',why:'Your riff an octave lower and only on the main beats: it can sit under the original as its bass.',ev:(()=>{const k=ev.filter(e=>{const pos=e.t%m.bq;return pos<EPS||Math.abs(pos-m.bq/2)<EPS||e.d>=1-EPS});const b=(k.length?k:ev).map(e=>({...e,ps:[e.ps.at(-1)-12]}));return b.map((e,i)=>({...e,d:(b[i+1]?b[i+1].t:L)-e.t}))})()});
 return out}
/* ---------- sections (your riff included) ---------- */
function sections(m,K){cadence.bq=m.bq;const {ev,L}=m,out=[];const endDg=mod(top(ev.at(-1))-K.key),open=![0].includes(endDg)&&!(K.mode==='minor'&&endDg===3);
 const q=open?ev.map(e=>({...e})):(cadence(ev,L,K,[mod(K.key+SC[K.mode][4]),mod(K.key+SC[K.mode][1])])||{ev}).ev,a=cadence(ev,L,K,tonic(K)).ev;
 out.push({id:'sec-period',name:'Question & answer',why:`${open?'Your riff (it ends open, on the '+DEGN[endDg]+')':'Your riff, ending open on the '+degOf(top(q.at(-1)),K)}, then the same start coming home to the 1. ${bars(2*L,m)} bars, the most natural way to finish a thought.`,ev:[...q,...shift(a,L)],len:2*L});
 {const beat=4/m.ts[1],half=L/2;let frag=ev.filter(e=>e.t<half-EPS).map(e=>({...e,d:Math.min(e.d,half-e.t)}));if(!frag.length)frag=[{...ev[0],d:half}];
  const cont=[...shift(frag,0),...shift(seq(frag,-1,K),half)];
  out.push({id:'sec-sentence',name:'A sentence',why:`Your riff, then a step higher, then its first half twice stepping down, then home: idea, idea, pieces, ending. ${bars(4*L,m)} bars that drive forward.`,ev:[...ev,...shift(seq(ev,1,K),L),...shift(cont,2*L),...shift(a,3*L)],len:4*L})}
 {const s2=seq(ev,2,K),piv=top(s2[0]);let fall=s2.map(e=>moveTop(e,dia(piv,-Math.abs(dstep(piv,top(e),K)),K),K));const T=nearestPc(top(fall.at(-1)),tonic(K),true);fall[fall.length-1]=moveTop(fall.at(-1),T,K);
  out.push({id:'sec-build',name:'A build-up',why:`Your riff three times, each a step higher, then it falls back home to the 1: it builds, so it can lead into a chorus. ${bars(4*L,m)} bars.`,ev:[...ev,...shift(seq(ev,1,K),L),...shift(s2,2*L),...shift(holdLast(fall,L),3*L)],len:4*L})}
 const B=bpart(m,K);
 out.push({id:'sec-aaba',name:'A A B A',why:`Your riff, again with a new ending, a contrasting part made from it (upside down, on the 4, ending on the 5), then your riff coming home. ${bars(4*L,m)} bars, the shape of countless songs.`,ev:[...ev,...shift((variations(m,K).find(v=>v.id==='var-end')||{ev}).ev,L),...shift(B.short,2*L),...shift(a,3*L)],len:4*L});
 out.push({id:'sec-b',name:'A B part from it',why:'The same notes turned upside down, twice as slow and starting on the 4, ending on the 5 so your riff can come straight back. It contrasts but still belongs to the song.',ev:B.long,len:2*L});
 return out}
function bpart(m,K){const {ev,L}=m;const four=mod(K.key+SC[K.mode][3]),startP=nearestPc(top(ev[0]),[four],false);const k=dstep(top(ev[0]),startP,K);
 const moved=seq(ev,k,K),piv=top(moved[0]);let inv=moved.map(e=>moveTop(e,dia(piv,-dstep(piv,top(e),K),K),K));const five=mod(K.key+SC[K.mode][4]);inv[inv.length-1]=moveTop(inv.at(-1),nearestPc(top(inv.at(-1)),[five],true),K);
 return {short:holdLast(inv,L),long:holdLast(inv.map(e=>({...e,t:e.t*2,d:e.d*2})),2*L)}}
const bars=(q,m)=>Math.round(q/m.bq);
/* ---------- frets: near where you played it ---------- */
function fret(ev0,m){const tune=m.tune,out=[];let hand=null;
 // keep the whole idea in the guitar's range: move it by octaves rather than lose notes
 let oct=0;const all=ev0.flatMap(e=>e.ps);if(all.length){const lo=Math.min(...all),hi=Math.max(...all);while(lo+oct<tune[0])oct+=12;while(hi+oct>tune[5]+19&&lo+oct-12>=tune[0])oct-=12}
 const ev=oct?ev0.map(e=>({...e,ps:e.ps.map(p=>p+oct),src:(e.src||[]).map(n=>({...n,p:-1}))})):ev0;const srcF=ev.flatMap(e=>(e.src||[]).map(n=>n.f)).filter(f=>f>0);hand=srcF.length?srcF.sort((a,b)=>a-b)[Math.floor(srcF.length/2)]:3;
 ev.forEach(e=>{const used=new Set();e.ps.forEach((p,j)=>{const ref=(e.src||[])[Math.min(j,(e.src||[]).length-1)];let best=null;
  if(ref&&ref.p===p&&!used.has(ref.s))best={s:ref.s,f:ref.f};
  else for(let s=0;s<6;s++){if(used.has(s))continue;const f=p-tune[s];if(f<0||f>19)continue;const c=Math.abs((f||hand)-hand)*.6+(ref?Math.abs(s-ref.s)*.5:0)+(f>12?(f-12)*.2:0)+(f===0?-.2:0);if(!best||c<best.c)best={s,f,c}}
  if(!best)return;used.add(best.s);if(best.f>0)hand=hand*.6+best.f*.4;
  const keepX=ref&&ref.p===p?{...ref.x}:Object.fromEntries(Object.entries(ref?ref.x||{}:{}).filter(([k])=>['pm','lr','ghost','vib','acc'].includes(k)));
  out.push({s:best.s,f:best.f,t:+e.t.toFixed(4),d:+Math.max(.06,e.d).toFixed(4),v:ref&&ref.v?ref.v:.8,x:keepX})})});return out}
/* ---------- public ---------- */
function motif(c){const E=eventsOf(c);if(!E)return null;const R=W.GuitarLabVaultTools,an=R?R.analyze(c):null;const K=an?{key:an.key,mode:an.mode}:{key:0,mode:'major'};
 const last=Math.max(...E.ev.map(e=>e.t)),barsN=Math.max(1,Math.ceil((last+.01)/E.bq));return {...E,L:barsN*E.bq,bars:barsN,K,an}}
function develop(c,o={}){const m=motif(c);if(!m)return null;const K=o.key!=null?{key:+o.key,mode:o.mode||m.K.mode}:m.K;const mk=(g,list)=>list.map(x=>({...x,group:g,len:x.len||m.L,includes:g==='section',notes:fret(x.ev,m)}));
 const items=[...mk('answer',answers(m,K)),...mk('vary',variations(m,K)),...mk('section',sections(m,K))].filter(x=>x.notes.length);const seen=new Set(),src=JSON.stringify((c.notes||[]).map(n=>[n.s,n.f,+(n.t-m.t0).toFixed(3)]).sort());
 return {m,K,L:m.L,items:items.filter(x=>{const k=x.group[0]+JSON.stringify(x.notes.map(n=>[n.s,n.f,n.t]));const same=JSON.stringify(x.notes.map(n=>[n.s,n.f,n.t]).sort())===src;if(seen.has(k)||(same&&x.group!=='section'))return false;seen.add(k);return true})}}
/* the riff + an item, as one creation (an answer or a variation goes after the riff; a section replaces it) */
function build(c,item,o={}){const m=o.m||motif(c);if(!m||!item)return null;const off=item.includes?0:m.L;const mine=item.includes?[]:(c.notes||[]).map(n=>({...n,t:+(n.t-m.t0).toFixed(4)}));
 const add=item.notes.map((n,k)=>({id:'d'+Date.now().toString(36)+k,s:n.s,f:n.f,t:+(n.t+off).toFixed(4),d:n.d,v:n.v,x:{...n.x}}));const total=off+item.len;
 const marks=(c.marks||[]).filter(mk=>mk.lane!=='chord'||item.includes===false).map(mk=>({...mk,t:+(mk.t-m.t0).toFixed(4)})).filter(mk=>mk.t<total);
 return {...JSON.parse(JSON.stringify(c)),id:undefined,name:String(o.name||`${c.name||'My riff'} · ${item.name.toLowerCase()}`).slice(0,80),notes:mine.concat(add),marks:marks.concat(item.includes?[{lane:'section',t:0,text:item.name}]:[{lane:'section',t:off,text:item.name}]),bars:Math.max(+c.bars||0,Math.round(total/m.bq))}}
/* pitch-only version for the Melody harmonizer: ev [{t,len,m}] in its key */
function developPitches(list,o){const K={key:mod(o.key),mode:o.mode==='minor'?'minor':'major'},bq=o.bar||4,ts=o.ts||[4,4];const ev=list.map(e=>({t:e.t,d:e.len,ps:[e.m],src:[{p:e.m,s:0,f:0,x:{}}]})).sort((a,b)=>a.t-b.t);if(ev.length<2)return [];
 const t0=ev[0].t;ev.forEach(e=>e.t-=t0);const last=Math.max(...ev.map(e=>e.t)),L=Math.max(1,Math.ceil((last+.01)/bq))*bq,m={ev,L,ts,bq};cadence.bq=bq;
 const pick=(arr,ids)=>arr.filter(x=>ids.includes(x.id));
 return [...pick(answers(m,K),['ans-home','ans-short']),...pick(sections(m,K),['sec-period','sec-sentence','sec-build','sec-aaba'])].map(x=>({id:x.id,name:x.name,why:x.why,includes:/^sec/.test(x.id),len:x.len||L,ev:x.ev.map(e=>({t:+e.t.toFixed(4),len:+e.d.toFixed(4),m:e.ps[0]}))}))}
W.GuitarLabMotif={develop,build,motif,developPitches,_i:{toD,fromD,dia,dstep,walk,eventsOf}};
})();

