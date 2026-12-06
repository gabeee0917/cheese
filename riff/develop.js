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
/* notes that are rhythm more than pitch: dead notes, percussive hits, natural and tapped harmonics (they stay where they are) */
const isHit=n=>!!(n&&n.x&&(n.x.dead||n.x.perc||(n.x.harm&&n.x.harm!=='A'&&n.x.harm!=='P')));
function eventsOf(c){const capo=+c.capo||0,tune=(Array.isArray(c.tuning)&&c.tuning.length===6?c.tuning:STD).map(m=>m+capo);
 const all0=(c.notes||[]).filter(n=>n&&n.s>=0&&n.s<6),ns=all0.filter(n=>!isHit(n)).map(n=>({t:+n.t,d:Math.max(.06,+n.d||.25),s:+n.s,f:+n.f,p:tune[+n.s]+(+n.f),v:n.v,x:n.x||{}}));
 if(!ns.length)return null;const ts=Array.isArray(c.ts)&&c.ts.length===2?c.ts.map(Number):[4,4],bq=ts[0]*4/ts[1],t0=Math.floor((Math.min(...ns.map(n=>n.t))+EPS)/bq)*bq;
 const map=new Map();ns.forEach(n=>{n.t-=t0;const k=Math.round(n.t*1000);if(!map.has(k))map.set(k,[]);map.get(k).push(n)});
 const ev=[...map.values()].map(g=>{g.sort((a,b)=>b.p-a.p);return {t:g[0].t,d:Math.max(...g.map(n=>n.d)),ps:g.map(n=>n.p),src:g}}).sort((a,b)=>a.t-b.t);
 /* dead notes, body hits and natural harmonics keep their place in the rhythm: each rides with the note before it (v77) */
 all0.filter(isHit).forEach(n=>{const t=+n.t-t0;let e=ev[0];for(const q of ev){if(q.t<=t+EPS)e=q;else break}(e.hits=e.hits||[]).push({dt:+(t-e.t).toFixed(4),s:+n.s,f:+n.f,d:Math.max(.06,+n.d||.25),v:n.v,x:{...(n.x||{})}})});
 return {ev,ts,bq,tune,t0}}
const cloneEv=ev=>ev.map(e=>({t:e.t,d:e.d,ps:e.ps.slice(),src:e.src,hits:e.hits}));
/* power chords and octaves keep their exact shape (a 5th stays a perfect 5th) and are led by their root; other events are led by their top note (v74) */
const isPow=e=>{if(!e||e.ps.length<2)return false;const b=Math.min(...e.ps),iv=e.ps.map(p=>p-b);return iv.every(x=>[0,7,12,19,24].includes(x))&&iv.some(x=>x===7||x===12||x===19)};
const top=e=>isPow(e)?Math.min(...e.ps):e.ps[0];
/* move a whole event so its lead note lands on p (inner notes move by the same scale steps; power chords keep their shape) */
function moveTop(e,p,K){if(isPow(e)){const b=Math.min(...e.ps);return {...e,ps:e.ps.map(q=>q-b+p)}}const k=dstep(top(e),p,K);const ps=e.ps.map((q,j)=>j===0?p:dia(q,k,K));return {...e,ps}}
const seq=(ev,k,K)=>ev.map(e=>{if(isPow(e)){const b=Math.min(...e.ps),nb=dia(b,k,K);return {...e,ps:e.ps.map(q=>q-b+nb)}}return {...e,ps:e.ps.map(p=>dia(p,k,K))}});
/* a chord (3+ notes, not a power chord) lands as a chord: its bass goes to the goal and the shape moves with it, so "home" is the home chord, not a top note (v76) */
const isChord=e=>!!e&&e.ps.length>=3&&!isPow(e);
function toGoal(e,goalPcs,K,dir){if(isChord(e)){/* the chord's root goes to the goal (its bass when it is in root position), so an upside-down triad lands on the real 1 chord (v92) */const c=chordOf(e.ps),lo=Math.min(...e.ps),rp=c?e.ps.filter(p=>mod(p)===c.r):[],b=rp.length?Math.min(...rp):lo,T=nearDir(b,goalPcs,dir||0),k=dstep(b,T,K);return {...e,ps:e.ps.map(p=>dia(p,k,K))}}return moveTop(e,nearDir(top(e),goalPcs,dir||0),K)}
/* does a passage spell a tritone on its strong or long notes (a diminished sound a plain sequence can fall into)? */
function tt(ev,m){const pcs=new Set();let dim=false;ev.forEach(e=>{if(!(strongAt(e.t,m.bq,m.ts)||e.d>=1-EPS))return;if(e.ps.length>2){const cp=new Set(e.ps.map(mod));if([...cp].some(a=>cp.has(mod(a+6))))dim=true;pcs.add(mod(top(e)))}else(isPow(e)?[top(e)]:e.ps).forEach(p=>pcs.add(mod(p)))});return dim||[...pcs].some(a=>pcs.has(mod(a+6)))}/* chords: a diminished chord on a strong beat; lines: a tritone between strong notes */
/* a sequence by k scale steps, or the nearest other step if k lands on a diminished sound your riff doesn't have */
function seqOK(ev,k,K,m,alts){const t0=tt(ev,m);for(const kk of [k,...(alts||[])]){const v=seq(ev,kk,K);if(t0||!tt(v,m))return {k:kk,ev:v}}return {k,ev:seq(ev,k,K)}}
const shift=(ev,dt)=>ev.map(e=>({...e,t:e.t+dt}));
/* the notes that decide the register: in a riff with chords, the chords' top notes (a lone bass note can fold up an octave by itself); otherwise every lead note (v75) */
const leads=ev=>{const ch=ev.filter(e=>e.ps.length>=3);return (ch.length?ch:ev).map(top)};
function fitLen(ev,L){const out=ev.filter(e=>e.t<L-EPS).map(e=>({...e,d:Math.min(e.d,L-e.t),hits:(e.hits||[]).filter(h=>e.t+h.dt<L-EPS)}));return out}
function holdLast(ev,L){if(!ev.length)return ev;const o=ev.slice(),l=o.at(-1),d=Math.max(l.d,L-l.t);o[o.length-1]={...l,d,hits:d>l.d+EPS?[]:l.hits};return o}
/* strong beats: the downbeat, and the middle of the bar in even meters (4/4, 2/4, 6/8, 12/8), not in 3/4 */
const strongAt=(t,bq,ts)=>{const pos=((t%bq)+bq)%bq;return pos<EPS||pos>bq-EPS||(ts[0]%2===0&&Math.abs(pos-bq/2)<EPS)};
/* land on a goal note on the last strong beat of the second half (notes after it make room), stepping into it, held to the end (v74) */
function land(ev,L,K,goalPcs,m,near){if(!ev.length)return ev;let j=-1;ev.forEach((e,i)=>{if(e.t>=L/2-EPS&&strongAt(e.t,m.bq,m.ts))j=i});
 const out=j>=1?ev.slice(0,j+1):ev.slice();const l=out.at(-1);if(isChord(l)){out[out.length-1]=toGoal(l,goalPcs,K);return holdLast(out,L)}
 /* the 1 just below or just above the last note: whichever keeps the last notes closest (v81: no more 7th leaps up into a leading note) */
 const p=top(l),lo=m&&m.tune?m.tune[0]:40,hi=m&&m.tune?m.tune[5]+19:83,cands=[...new Set([nearDir(p,goalPcs,-1),nearDir(p,goalPcs,1)])].filter(x=>x!=null&&x>=lo&&x<=hi);if(!cands.length)cands.push(nearestPc(p,goalPcs,true));
 /* and stays inside your riff's own range */const rTop=m&&m.ev&&m.ev.length?{lo:Math.min(...m.ev.map(top)),hi:Math.max(...m.ev.map(top))}:null;
 let best=null;for(const T of cands){const o=out.slice();o[o.length-1]=moveTop(l,T,K);
  if(o.length>=2&&!isChord(o.at(-2))&&Math.abs(dstep(top(o.at(-2)),T,K))>2)o[o.length-2]=moveTop(o.at(-2),dia(T,top(o.at(-2))>T?1:-1,K),K);
  const tp=o.slice(-3).map(top);let c=Math.abs(T-p)*.3+(rTop?Math.max(0,T-rTop.hi)*.8+Math.max(0,rTop.lo-T)*.8:0)+(near!=null?Math.max(0,Math.abs(T-near)-2)*.6:0);/* song parts (v92): land near where the next part starts */for(let i=1;i<tp.length;i++){const iv=Math.abs(tp[i]-tp[i-1]);c+=iv+Math.max(0,iv-7)*2}
  if(!best||c<best.c-EPS)best={c,o}}
 return holdLast(best.o,L)}
/* a riff is a "line" when it moves one note (or a double-stop) at a time without bass-and-chord jumps; chord riffs aren't turned upside down (v74) */
const isLine=m=>{if(m.ev.some(e=>e.ps.length>2))return false;let big=0;for(let i=1;i<m.ev.length;i++)big=Math.max(big,Math.abs(top(m.ev[i])-top(m.ev[i-1])));return big<=12};
/* bring big leaps (more than a 6th) closer by moving single events an octave, staying on the guitar (for the bones and bass lines, v74) */
function compact(ev,m){const LO=m.tune[0],HI=m.tune[5]+15,out=[];ev.forEach((e,i)=>{if(!i){out.push(e);return}const pv=top(out.at(-1));let best=0,bd=Math.abs(top(e)-pv);
  if(bd>9)for(const sh of [12,-12,24,-24]){if(e.ps.some(p=>p+sh<LO||p+sh>HI))continue;const d=Math.abs(top(e)+sh-pv);if(d<bd-4){bd=d;best=sh}}
  out.push(best?{...e,ps:e.ps.map(p=>p+best),src:(e.src||[]).map(n=>({...n,p:-1}))}:e)});return out}
/* keep a passage on the guitar and near your riff's register, moving it by whole octaves (used for upside-down lines, v74) */
function reg(ev,m){if(!ev.length)return ev;const ps=ev.flatMap(e=>e.ps),tp=ev.map(e=>top(e)),lo=Math.min(...tp),hi=Math.max(...tp),mean=ps.reduce((a,b)=>a+b,0)/ps.length,LO=m.tune[0],HI=m.tune[5]+15;
 let best=0,bc=1e9;for(const sh of [0,12,-12,24,-24]){const over=Math.max(0,LO-(lo+sh))+Math.max(0,hi+sh-HI),c=over*10+Math.abs(mean+sh-m.mean)*.3+(sh?1.5:0);if(c<bc){bc=c;best=sh}}
 return best?ev.map(e=>({...e,ps:e.ps.map(p=>p+best),src:(e.src||[]).map(n=>({...n,p:-1}))})):ev}
/* a line from pitch a to pitch b in n notes, mostly by step, the last move a step into b */
function walk(a,b,n,K){if(n<=0)return [];if(n===1)return [b];const out=[];const pen=a>b?dia(b,1,K):a<b?dia(b,-1,K):dia(b,1,K);const da=toD(a,K).i,dp=toD(pen,K).i;
 for(let j=0;j<n-1;j++){const f=n-1===1?1:(j+1)/(n-1);let i=Math.round(da+(dp-da)*f);let p=fromD(i,0,K);if(out.length&&p===out.at(-1))p=fromD(i+(j%2?-1:1),0,K);out.push(p)}
 out[out.length-1]=pen;out.push(b);return out}
/* ---------- takes (v75): every option can be done a few ways; take v of an option is always the same notes (↻ Another walks through them) ---------- */
const TK=(m,id)=>Math.max(0,(m.takes&&m.takes[id])|0);
const pickV=(arr,v)=>arr[v%arr.length];
/* the nearest pitch with one of these pitch classes in a direction (-1 at or below, +1 at or above, 0 either way) */
function nearDir(p,pcs,dir){if(!dir)return nearestPc(p,pcs,true);for(let d=0;d<=11;d++){const x=p+dir*d;if(pcs.includes(mod(x)))return x}return nearestPc(p,pcs,true)}
const KEEP_TXT={'0.34':'its first third','0.5':'its first half','0.67':'its first two thirds'};
/* ---------- answers ---------- */
function cadence(ev,L,K,goalPcs,o={}){const n=ev.length,kf=o.kf||.5;if(n<2){const e=ev[0];if(!e)return null;return {ev:[moveTop({...e,d:L-e.t},nearDir(top(e),goalPcs,o.dir||0),K)]}}
 let keep=ev.filter(e=>e.t<L*kf-EPS).length;keep=clamp(keep,1,n-1);let rest=ev.slice(keep);const S=top(ev[keep-1]);
 // the home note arrives on a strong beat (a downbeat or the middle of the bar) and is held from there
 {const strong=e=>strongAt(e.t,cadence.bq||4,cadence.ts||[4,4]);let j=-1;rest.forEach((e,i)=>{if(strong(e))j=i});if(j>=0&&j<rest.length-1)rest=rest.slice(0,j+1);/* a take that keeps more of the riff but leaves no strong beat to land on isn't offered */if(j<0&&kf>.5&&ev.some(e=>e.t>=L/2-EPS&&strong(e)))return null}
 const last=top(rest.at(-1));
 // the second half keeps your riff's own shape, moved (in scale steps) so it lands on the goal; the last move is a step
 let T=nearDir(last,goalPcs,o.dir||0);let k=dstep(last,T,K);if(k===0){const T2=nearestPc(last-3,goalPcs,true);if(T2!=null&&T2!==last){T=T2;k=dstep(last,T,K)}}
 let other=false;if(k===0&&o.other&&rest.length>=2){/* yours already ends on the 1 (v81): the second half comes home another way, a 3rd higher or lower */const lo2=Math.min(...rest.map(top)),hi2=Math.max(...rest.map(top)),mid=(Math.min(...ev.map(top))+Math.max(...ev.map(top)))/2;k=(o.dir||((lo2+hi2)/2<=mid?1:-1))*2;other=true}
 let path=rest.map(e=>dia(top(e),k,K));path[path.length-1]=T;
 const chordy=rest.length>=2&&(isChord(rest.at(-2))||isChord(rest.at(-1)));
 if(!chordy&&path.length>=2&&Math.abs(dstep(path.at(-2),T,K))>1){let nb=dia(T,path.at(-2)>T?1:-1,K);/* not the same note twice before the 1 (v81) */if(path.length>=3&&nb===path.at(-3))nb=dia(T,path.at(-2)>T?-1:1,K);path[path.length-2]=nb}
 if(Math.abs(dstep(S,path[0],K))>4){const alt=rest.map(e=>dia(top(e),k+(path[0]>S?-7:7),K));if(Math.abs(dstep(S,alt[0],K))<Math.abs(dstep(S,path[0],K))&&Math.abs(dstep(alt.at(-1),T,K))<=7){path=alt;path[path.length-1]=nearestPc(alt.at(-1),goalPcs,true);if(!chordy&&path.length>=2&&Math.abs(dstep(path.at(-2),path.at(-1),K))>1)path[path.length-2]=dia(path.at(-1),path.at(-2)>path.at(-1)?1:-1,K)}}
 for(let j=1;j<path.length-1;j++)if(path[j]===path[j-1]&&path[j]===path[j+1])path[j]=dia(path[j],1,K);
 const out=ev.slice(0,keep).map(e=>({...e,ps:e.ps.slice()})).concat(rest.map((e,j)=>moveTop(e,path[j],K)));
 if(isChord(rest.at(-1)))out[out.length-1]=toGoal(rest.at(-1),goalPcs,K,o.dir||0);
 return {ev:holdLast(out,L),keep,from:path.length>=2?(path.at(-2)>path.at(-1)?'above':'below'):'',other:other?(k>0?'higher':'lower'):''}}
const HOME_TAKES=[{kf:.5},{kf:.5,dir:1},{kf:.34},{kf:.67},{kf:.34,dir:1},{kf:.67,dir:-1}];
function ansHome(m,K,v){const o=pickV(HOME_TAKES,v),a=cadence(m.ev,m.L,K,tonic(K),{...o,other:true});if(!a)return null;
 return {id:'ans-home',name:'Same start, comes home',why:a.other?`Starts like yours (${KEEP_TXT[String(o.kf)]}), then its second half comes back a 3rd ${a.other} and walks ${tail(a.ev,K)} home. Yours already ends on the 1; this gets there another way.`:`Starts like yours (${KEEP_TXT[String(o.kf)]}), then walks ${tail(a.ev,K)} and lands on the 1${a.from?' from '+a.from:''}. Yours asks, this answers.`,ev:a.ev}}
const STEPN={1:'one scale step',2:'a 3rd',4:'a 5th'};
function seqTake(m,K,v,dirn){const {ev,L}=m,t0=tt(ev,m),c=[];for(const home of [false,true])for(const k of [1,2,4]){const kk=k*dirn,s=seq(ev,kk,K);if(!t0&&tt(s,m))continue;if(Math.min(...leads(s))<m.tune[0])continue;c.push({k:kk,home,ev:s})}
 if(!c.length){const s=seq(ev,dirn,K);if(Math.min(...leads(s))<m.tune[0])return null;c.push({k:dirn,home:false,ev:s})}const t=pickV(c,v);let out=holdLast(fitLen(t.ev,L),L);if(t.home)out=land(out,L,K,tonic(K),m);return {...t,ev:out,n:c.length}}
function ansDown(m,K,v){const t=seqTake(m,K,v,-1);if(!t)return null;const w=STEPN[-t.k];
 return {id:'ans-down',name:{1:'A step lower',2:'A 3rd lower',4:'A 5th lower'}[-t.k]+(t.home?', home on 1':''),why:`Your shape again, ${w} down (it starts on the ${degOf(top(t.ev[0]),K)})${t.home?' and coming home to the 1':''}: call and response, the reply sounds calmer.`,ev:t.ev}}
function ansUp(m,K,v){const t=seqTake(m,K,v,1);if(!t)return null;const w=STEPN[t.k];
 return {id:'ans-up',name:{1:'A step higher',2:'A 3rd higher',4:'A 5th higher'}[t.k]+(t.home?', home on 1':''),why:`Your shape ${w} up (it starts on the ${degOf(top(t.ev[0]),K)})${t.home?' and coming home to the 1':''}: the reply lifts, good before a bigger moment.`,ev:t.ev}}
function ansMirror(m,K,v){if(!isLine(m))return null;const {ev,L}=m,tops=ev.map(top);const piv=pickV([{p:tops[0],w:'its first note'},{p:tops.at(-1),w:'its last note'},{p:nearestPc(Math.round(tops.reduce((a,b)=>a+b,0)/tops.length),SC[K.mode].map(x=>mod(K.key+x))),w:'the middle of its range'}],v);
 const inv=reg(ev.map(e=>moveTop(e,dia(piv.p,-dstep(piv.p,top(e),K),K),K)),m);
 return {id:'ans-mirror',name:'Upside down, home on 1',why:`Where yours goes up this goes down (turned around ${piv.w}), then it settles on the 1 on a strong beat.`,ev:land(inv,L,K,tonic(K),m)}}
const SHORT_TAKES=[{cut:'auto',k:-1},{cut:'auto',k:1},{cut:'two',k:-1},{cut:'half',k:-1},{cut:'auto',k:0},{cut:'two',k:1}];
function ansShort(m,K,v){const {ev,L}=m,o=pickV(SHORT_TAKES,v),beat=4/m.ts[1];
 const cut=o.cut==='half'?L/2:o.cut==='two'?(ev.length>2?ev[2].t:L/2):ev.length>3?Math.min(L/2,Math.max(beat,(ev[Math.min(2,ev.length-1)].t||beat))):L/2;
 let frag=ev.filter(e=>e.t<cut-EPS).map(e=>({...e,d:Math.min(e.d,cut-e.t),hits:(e.hits||[]).filter(h=>e.t+h.dt<cut-EPS)}));if(frag.length<1)frag=[{...ev[0],d:Math.min(ev[0].d,cut),hits:[]}];
 const fl=Math.max(beat,Math.ceil((Math.max(...frag.map(e=>e.t+e.d))-EPS)/beat)*beat);if(!(fl*2<L-EPS))return null;
 const T=nearestPc(top(frag.at(-1)),tonic(K),true),sg=m.ts[0]%2===0?m.bq/2:m.bq,ft=Math.ceil((fl*2-EPS)/sg)*sg,len=ft>L-EPS?ft+m.bq:L,fin={...frag[0],t:ft,d:len-ft,hits:[]};
 const sq=o.k?seqOK(frag,o.k,K,m,[o.k*2]):{k:0,ev:frag},again=sq.ev,kk=sq.k,wd=kk===-1?'a step lower':kk===1?'a step higher':kk===-2?'a 3rd lower':kk===2?'a 3rd higher':'the same';
 /* the long 1 is the one nearest the note just before it, not the one nearest your fragment (v85: no 6th leap into it) */const T2=nearestPc(top(again.at(-1)),tonic(K),true);
 return {id:'ans-short',len,name:'A short reply',why:`Your first ${frag.length>1?frag.length+' notes':'note'}, said twice (the second time ${wd}), then a long 1. Short and sure.`,ev:[...frag,...shift(again,fl),isChord(fin)?toGoal(fin,tonic(K),K):moveTop(fin,T2!=null?T2:T,K)]}}
function tail(ev,K){return ev.slice(-3).map(e=>degOf(top(e),K)).join(' → ')}
/* ---------- fragments and sequences (v79) ---------- */
/* the riff's tail: its last few notes (2–4), from a beat line to the end */
function tailCell(m){const {ev,L}=m,beat=4/m.ts[1];for(const N of [3,2,4]){if(ev.length<N+1)continue;const st=Math.floor(ev[ev.length-N].t/beat+EPS)*beat,len=L-st;if(len>=beat-EPS&&len<=L/2+EPS)return {cell:shift(ev.slice(-N).map(e=>({...e})),-st),len,n:N}}return null}
const TAIL_TAKES=[{s:-1,w:'a step lower each time'},{s:1,w:'a step higher each time'},{s:-2,w:'a 3rd lower each time'}];
function ansTail(m,K,v){const tc=tailCell(m);if(!tc)return null;const {L}=m,o=pickV(TAIL_TAKES,v),reps=Math.max(2,Math.floor(L/tc.len+EPS));let out=[];
 for(let r=1;r<=reps;r++){let seg=seq(tc.cell,o.s*r,K);if(r===reps)seg=land(seg,tc.len,K,tonic(K),m);out.push(...shift(seg,(r-1)*tc.len))}
 out=isLine(m)?reg(out,m):out;out=holdLast(out,L);
 return {id:'ans-tail',name:o.s===-2?'Its tail, down in 3rds':o.s<0?'Its tail, walked down':'Its tail, walked up',why:`The last ${tc.n} notes of your riff, played again ${o.w} until they land on the 1: a sequence, the classic way to keep a riff going without repeating it.`,ev:out}}
const ECHO_TAKES=[{o:0,w:'softer'},{o:12,w:'softer and an octave up'},{o:-12,w:'softer and an octave down'}];
function ansEcho(m,K,v){const tc=tailCell(m);if(!tc)return null;const {L}=m,o=pickV(ECHO_TAKES,v);if(2*tc.len>L+EPS)return null;const st=L-2*tc.len,up=e=>({...e,ps:e.ps.map(p=>p+o.o),src:o.o?(e.src||[]).map(n=>({...n,p:-1})):e.src});
 const a=tc.cell.map(e=>({...up(e),vm:.62})),b=land(tc.cell.map(e=>({...up(e),vm:.45})),tc.len,K,tonic(K),m);const all=[...shift(a,st),...shift(b,st+tc.len)];
 if(all.some(e=>e.ps.some(p=>p<m.tune[0]||p>m.tune[5]+17)))return null;
 return {id:'ans-echo',name:'An echo of its ending',why:`${st>0?'A breath, then t':'T'}he end of your riff comes back like an echo (${o.w}), the second time landing on the 1: space and a reply in one.`,ev:all}}
/* answers in the gaps: where your riff holds a note or rests for a beat or more, its opening comes back as a little reply (lines only) */
function secGaps(m,K,v){if(!isLine(m))return null;const {ev,L}=m,beat=4/m.ts[1],below=pickV([false,true],v),slots=[];
 ev.forEach((e,i)=>{const nx=ev[i+1]?ev[i+1].t:L,end=e.t+e.d,held=e.d>=2*beat-EPS?e.t+beat:null,from=held!=null?held:end>=nx-EPS?null:end;if(from==null)return;const st=Math.ceil((from-EPS)/(beat/2))*(beat/2),len=nx-st;if(len>=beat-EPS)slots.push({e,st,len})});
 if(!slots.length)return null;const ans=[];
 slots.forEach(sl=>{const fr=ev.filter(e=>e.t<Math.min(sl.len,2*beat)-EPS).map(e=>({...e,d:Math.min(e.d,Math.min(sl.len,2*beat)-e.t),hits:[]}));if(!fr.length)return;const T=dia(top(sl.e),below?-2:2,K),k=dstep(top(fr[0]),T,K);
  const moved=reg(seq(fr,k,K),m).map(e=>({...e,vm:.72,src:(e.src||[]).map(n=>({...n,p:-1}))}));ans.push(...shift(moved,sl.st))});
 if(!ans.length)return null;const two=[...ev.map(e=>({...e})),...shift([...ev.map(e=>({...e})),...ans],L)].sort((a,b)=>a.t-b.t);
 return {id:'sec-gaps',name:'Answers in the gaps',why:`Your riff, then again with replies ${below?'underneath':'on top'}: wherever it holds a note or rests, its opening comes back a 3rd ${below?'below':'above'} the note it answers (${slots.length} repl${slots.length>1?'ies':'y'}). Call and response inside one riff, for a second guitar or your voice.`,ev:two,len:2*L}}
/* ---------- variations ---------- */
function varEnd(m,K,v){if(isChord(m.ev.at(-1)))return varEndChord(m,K,v);const {ev}=m,last=top(ev.at(-1)),dg=mod(last-K.key),tri=triad(K),S=SC[K.mode];
 // the notes it could end on instead: the other chord notes of home first, then the 6 and the 2 (open sounds)
 const order=[...(dg===0?[tri[1],tri[2]]:tri.includes(mod(last))?[tri[0],...tri.filter(x=>x!==mod(last)&&x!==tri[0])]:tri),mod(K.key+S[5]),mod(K.key+S[1])].filter((x,i,a)=>x!==mod(last)&&a.indexOf(x)===i);
 const pv=ev.length>1?top(ev.at(-2)):last,goal=[pickV(order,v)];const dn=[...Array(12)].map((_,d)=>last-1-d).find(x=>goal.includes(mod(x))),up=[...Array(12)].map((_,d)=>last+1+d).find(x=>goal.includes(mod(x)));
 const T=[dn,up].filter(x=>x!=null).sort((a,b)=>Math.abs(a-pv)-Math.abs(b-pv)||Math.abs(a-last)-Math.abs(b-last))[0];if(T==null||T===last)return null;
 const out=ev.slice(0,-1).concat([moveTop(ev.at(-1),T,K)]);if(ev.length>1&&Math.abs(dstep(top(ev.at(-2)),T,K))>4)out[out.length-2]=moveTop(ev.at(-2),dia(T,T>top(ev.at(-2))?-1:1,K),K);
 const fin=mod(T-K.key)===0;return {id:'var-end',name:'A new last note',why:`The same until the end, which lands on the ${degOf(T,K)} instead of the ${degOf(last,K)}${fin?': now it sounds finished':tri.includes(mod(T))?': now it stays open':': now it hangs in the air'}.`,ev:out}}
/* chord riffs: the last chord changes (to the 5, the 4, the 6 or the 2 chord, or home), the shape moved along the key (v76) */
function varEndChord(m,K,v){const {ev}=m,l=ev.at(-1),b=Math.min(...l.ps),S=SC[K.mode],cur=mod(b-K.key);const roots=[4,3,5,1,0].map(i=>S[i]).filter(x=>x!==cur);const r=pickV(roots,v),T=nearestPc(b,[mod(K.key+r)],true);
 const k=dstep(b,T,K),nl={...l,ps:l.ps.map(p=>dia(p,k,K))},deg=DEGN[r]||'1';const W={0:'home: now it sounds finished',7:'the 5 chord: now it stays open and wants to go round again',5:'the 4 chord: softer, it hangs before coming home',9:'the 6 chord: a twist, the riff sounds sadder at the end',8:'the ♭6 chord: a big, dark lift at the end',2:'the 2 chord: it keeps moving'}[r]||`the ${deg} chord`;
 return {id:'var-end',name:'A new last chord',why:`The same until the end, which lands on ${r===0?'the 1 chord ('+W+')':W}. Your shape, moved along the key.`,ev:ev.slice(0,-1).concat([nl])}}
function varPush(m,K,v){const {ev,L,ts}=m,beat=4/ts[1];const kinds=[{dt:beat/2,name:'Half a beat later',why:'Every note moves half a beat later: the same tune, now landing off the beat (syncopated).'},{dt:beat/4,name:'A quarter beat later',why:'Every note a quarter of a beat late: a lazier, laid-back pocket that still keeps your rhythm.'},{antic:true,name:'Pushed into each bar',why:'Notes that fell on a downbeat now come half a beat early and tie over the bar line: it drives forward (an anticipation).'}];
 const pk=pickV(kinds,v);if(pk.antic){const hits=ev.filter((e,i)=>i>0&&e.t%m.bq<EPS);if(!hits.length)return null;const out=ev.map((e,i)=>{if(i>0&&e.t%m.bq<EPS){const nt=e.t-beat/2;return {...e,t:nt,d:e.d+beat/2,hits:(e.hits||[]).map(h=>({...h,dt:h.dt+beat/2}))}}return {...e}});
  for(let i=0;i<out.length-1;i++)if(out[i].t+out[i].d>out[i+1].t+EPS)out[i]={...out[i],d:Math.max(.06,out[i+1].t-out[i].t)};if(out.some((e,i)=>i&&e.t<=out[i-1].t+EPS))return null;return {id:'var-push',name:pk.name,why:pk.why,ev:out}}
 const s=shift(ev,pk.dt),spill=Math.max(...s.map(e=>e.t+e.d))>L+EPS;return {id:'var-push',name:pk.name,why:pk.why,ev:spill?holdLast(s,L+m.bq):s,len:spill?L+m.bq:L}}
/* ---------- rhythm moves (v78): the same notes in a new rhythm, or your rhythm with new notes ---------- */
const near=(x,y)=>Math.abs(x-y)<EPS;
/* lay events in order onto onset times (each lasts until the next, the last until `end`) */
function retime(ev,ts,end){return ev.map((e,i)=>({...e,t:ts[i],d:Math.max(.06,(i+1<ts.length?ts[i+1]:end)-ts[i])}))}
function varRhythm(m,K,v){const {ev,L,ts}=m,beat=4/ts[1],four=ts[0]===4&&ts[1]===4,kind=pickV(['swing','tresillo','dotted','straight','double'],v);let out=null;
 if(kind==='swing'){const off=ev.filter(e=>near(e.t%beat,beat/2));if(!off.length)return null;out=ev.map(e=>near(e.t%beat,beat/2)?{...e,t:e.t-beat/2+beat*2/3}:{...e});out=out.map((e,i)=>{const nx=out[i+1],tie=ev[i+1]&&ev[i].t+ev[i].d>=ev[i+1].t-.06;/* notes that ran into the next one still do (hammer-ons, slides) */return {...e,d:Math.max(.06,tie&&nx?nx.t-e.t:Math.min(e.d,(nx?nx.t:L)-e.t))}});
  return {id:'var-rhythm',name:'Swung',why:'The same notes with a swing: every off-beat eighth comes a little later (long, short, long, short), so straight eighths start to bounce.',ev:out}}
 if(kind==='dotted'){let pairs=0;out=ev.map(e=>({...e}));for(let i=0;i<out.length-1;i++){const a=out[i],b=out[i+1];if(near(a.t%beat,0)&&near(b.t-a.t,beat/2)&&a.d<=beat/2+EPS&&near(b.d,beat/2)){a.d=beat*.75;b.t=a.t+beat*.75;b.d=beat*.25;pairs++;i++}}
  if(pairs<2)return null;return {id:'var-rhythm',name:'Dotted',why:'Pairs of even eighths become long-short (a dotted eighth and a sixteenth): the same notes with a skip in their step.',ev:out}}
 if(kind==='tresillo'){if(!four)return null;const bars=[];ev.forEach(e=>{const b=Math.floor(e.t/m.bq+EPS);(bars[b]=bars[b]||[]).push(e)});if(bars.some(g=>g&&g.length>6))return null;out=[];
  bars.forEach((g,b)=>{if(!g)return;const T=g.length<=3?[0,1.5,3]:[0,.75,1.5,2,2.75,3.5];const pick=g.length<=3?[0,1,2]:[0,1,2,3,4,5];g.forEach((e,i)=>{out.push({...e,t:b*m.bq+T[pick[i]],d:0})})});out.sort((a,b)=>a.t-b.t);out=out.map((e,i)=>({...e,d:Math.max(.06,(out[i+1]?out[i+1].t:L)-e.t)}));
  return {id:'var-rhythm',name:'3 + 3 + 2',why:'Your notes on the 3 + 3 + 2 pattern (the tresillo, from Latin music to pop and rock): each bar leans forward and lands with a push.',ev:out}}
 if(kind==='straight'){const n=ev.length,need=n*beat/2,len=Math.max(m.bq,Math.ceil((need-EPS)/m.bq)*m.bq);if(len>L+EPS&&len>2*m.bq)return null;out=retime(ev,ev.map((e,i)=>i*beat/2),len).map(e=>({...e,hits:[]}));if(ev.every((e,i)=>near(e.t,i*beat/2)))return null;
  return {id:'var-rhythm',name:'Straight eighths',why:'Every note an even eighth, one after another: your notes turned into a driving, running line.',ev:holdLast(out,len),len}}
 if(kind==='double'){if(ev.some(e=>e.d<.25-EPS&&e.t+e.d<L-EPS))return null;const h=ev.map(e=>({...e,t:e.t/2,d:e.d/2,hs:.5}));out=[...h,...h.map(e=>({...e,t:e.t+L/2}))];
  return {id:'var-rhythm',name:'Twice as fast, twice',why:'Your riff at double speed, played twice in the same space: same notes, twice the energy (good before a chorus).',ev:out}}
 return null}
function varNotes(m,K,v){const {ev,L}=m,S=SC[K.mode],key=x=>mod(K.key+x);
 // chord riffs: your rhythm and shapes, moved through a classic progression, one chord per bar
 if(!isLine(m)){const prog=pickV([[0,9,5,7],[0,5,7,5],[9,5,0,7],[0,7,9,5]].map(p=>K.mode==='minor'?p.map(x=>({0:0,9:8,5:5,7:7})[x]??x):p),v);const bars=Math.max(1,Math.round(L/m.bq));
  const out=ev.map(e=>{const b=Math.floor(e.t/m.bq+EPS),first=ev.find(q=>Math.floor(q.t/m.bq+EPS)===b&&isChord(q))||ev.find(q=>Math.floor(q.t/m.bq+EPS)===b);if(!first)return {...e};const bs=Math.min(...first.ps),T=nearestPc(bs,[key(prog[b%prog.length])],true),k=dstep(bs,T,K);return {...e,ps:e.ps.map(p=>dia(p,k,K))}});
  const names=prog.slice(0,Math.min(4,bars>1?bars:4)).map(x=>DEGN[x]).join(' ');return {id:'var-notes',name:'Your rhythm, new chords',why:`Your strumming rhythm and shapes, moved through ${names} (one chord per bar): a new progression that still sounds like your riff.`,ev:out}}
 const tops=ev.map(top),lo=Math.min(...tops),hi=Math.max(...tops),mid=Math.round((lo+hi)/2),one=nearestPc(mid,[key(0)],true),kind=pickV(['pedal','arp','fall','rise'],v);let ps;
 if(kind==='pedal'){ps=ev.map(()=>one);ps[ps.length-1]=nearestPc(one+2,[key(S[4])],false);
  return {id:'var-notes',name:'Your rhythm on one note',why:'Your exact rhythm played on the 1 (a pedal), the last note lifting to the 5: a driving part to sing over or to start a song with.',ev:ev.map((e,i)=>moveTop(e,ps[i],K))}}
 if(kind==='arp'){const st=nearestPc(tops[0],[key(0)],true),chord=[0,S[2],S[4]];const up=[];for(let o=0;up.length<8;o+=12)chord.forEach(x=>up.push(st+o+x));const path=[...up.slice(0,4),...up.slice(1,3).reverse()];ps=ev.map((e,i)=>path[i%path.length]);if(ps.length>1){const pv=ps.at(-2);ps[ps.length-1]=Math.abs(st-pv)<=Math.abs(st+12-pv)?st:st+12}
  return {id:'var-notes',name:'Your rhythm, up the home chord',why:'Your exact rhythm on the notes of the home chord (1, 3, 5, the 1 above, and back), ending on the 1: an arpeggio with your groove.',ev:ev.map((e,i)=>moveTop(e,ps[i],K))}}
 if(kind==='fall'){const end=nearestPc(tops.at(-1),[key(0)],true);ps=ev.map((e,i)=>dia(end,ev.length-1-i,K));if(ps[0]-hi>7)ps=ps.map(p=>p-12);if(Math.min(...ps)<m.tune[0])ps=ps.map(p=>p+12);
  return {id:'var-notes',name:'Your rhythm, stepping down to 1',why:`Your exact rhythm on a line that steps down the scale one note at a time and lands on the 1: calm and certain, like an answer.`,ev:ev.map((e,i)=>moveTop(e,ps[i],K))}}
 {const st=nearestPc(tops[0],[key(0),key(S[2]),key(S[4])],true);ps=ev.map((e,i)=>dia(st,i,K));if(ps.at(-1)>m.tune[5]+12)ps=ps.map(p=>p-12);
  return {id:'var-notes',name:'Your rhythm, climbing',why:'Your exact rhythm on a line that climbs the scale one step at a time: it rises with your groove and lifts into whatever comes next.',ev:ev.map((e,i)=>moveTop(e,ps[i],K))}}}
function varOrn(m,K,v){const {ev}=m,kind=pickV(['pass','neigh','grace'],v),out=[];let changed=false;
 ev.forEach((e,i)=>{const nx=ev[i+1],st=nx?dstep(top(e),top(nx),K):0,single=e.ps.length===1;
  if(kind==='pass'&&single&&nx&&Math.abs(st)===2&&e.d>=.5&&nx.t-e.t>=.5-EPS){const h=(nx.t-e.t)/2;out.push({...e,d:h});out.push({t:e.t+h,d:nx.t-e.t-h,ps:[dia(top(e),Math.sign(st),K)],src:e.src});changed=true}
  else if(kind==='pass'&&single&&e.d>=2-EPS&&(!nx||nx.t-e.t>=2-EPS)){out.push({...e,d:e.d-1});out.push({t:e.t+e.d-1,d:.5,ps:[dia(top(e),-1,K)],src:e.src});out.push({t:e.t+e.d-.5,d:.5,ps:[top(e)],src:e.src});changed=true}
  else if(kind==='neigh'&&single&&e.d>=1-EPS&&(!nx||nx.t-e.t>=1-EPS)){const q=Math.min(.5,e.d/4);out.push({...e,d:e.d-2*q});out.push({t:e.t+e.d-2*q,d:q,ps:[dia(top(e),1,K)],src:e.src});out.push({t:e.t+e.d-q,d:q,ps:[top(e)],src:e.src});changed=true}
  else if(kind==='grace'&&single&&strongAt(e.t,m.bq,m.ts)&&e.d>=.5-EPS&&(!i||e.t-ev[i-1].t>=.5-EPS)){const g=.125,lo=dia(top(e),-1,K);out.push({t:e.t,d:g,ps:[lo],src:[{...(e.src||[])[0],p:-1,x:{leg:true}}],grace:true});out.push({...e,t:e.t+g,d:e.d-g,hits:(e.hits||[]).map(h=>({...h,dt:h.dt-g}))});changed=true}
  else out.push({...e})});
 if(!changed)return null;const W={pass:['Ornamented','Passing notes fill the jumps of a 3rd and long notes get a little turn: it flows more.'],neigh:['With neighbour notes','Long notes step up to the next note of the key and back (an upper neighbour): they sing instead of just sitting there.'],grace:['With grace notes','The notes on the strong beats are hammered on from the note just below them: a quick flick that makes them speak.']}[kind];
 return {id:'var-orn',name:W[0],why:W[1],ev:out}}
function varBones(m,K,v){const {ev,L,ts}=m,beat=4/ts[1],kind=pickV(['main','down','beat'],v);
 const keep=e=>{const pos=e.t%m.bq;return kind==='down'?pos<EPS:kind==='beat'?Math.abs(pos/beat-Math.round(pos/beat))<EPS:(pos<EPS||Math.abs(pos-m.bq/2)<EPS&&m.ts[0]%2===0||e.d>=beat-EPS)};
 let k=ev.filter(keep);if(!(k.length>=2&&k.length<ev.length))return null;k=compact(k,m).map((e,i,a)=>({...e,d:(a[i+1]?a[i+1].t:L)-e.t,hits:[]}));
 const W={main:'Only the notes on the main beats, each held until the next',down:'Only the first note of each bar, held for the whole bar',beat:'Only the notes on the beats, each held until the next'}[kind];
 return {id:'var-bones',name:'The bones',why:`${W}: your riff at its simplest (a good bass line, or a calmer verse).`,ev:k}}
function varStep(m,K,v){const {ev,L}=m,t0=tt(ev,m),c=[];for(const k of [1,2,-1,-2]){const s=seq(ev,k,K);if(!t0&&tt(s,m))continue;if(Math.min(...leads(s))<m.tune[0])continue;c.push({k,ev:s})}if(!c.length){const s=seq(ev,1,K);if(Math.min(...leads(s))>=m.tune[0])c.push({k:1,ev:s})}if(!c.length)return null;const t=pickV(c,v);
 const nm={1:'Up a step',2:'Up a 3rd','-1':'Down a step','-2':'Down a 3rd'}[t.k],w={1:'one scale step higher',2:'a 3rd higher','-1':'one scale step lower','-2':'a 3rd lower'}[t.k];
 return {id:'var-step',name:nm,why:`The same shape ${w} (a sequence): familiar, but somewhere new.`,ev:holdLast(fitLen(t.ev,L),L)}}
function varSlow(m){const {ev,L}=m;return {id:'var-slow',name:'Twice as slow',why:'Every note twice as long: the same notes with more space, for an intro or a quieter part.',ev:ev.map(e=>({...e,t:e.t*2,d:e.d*2,hs:2})),len:L*2}}
/* chord riffs: the same chords as small triads high on the neck, each moving as little as possible (a second guitar part, v76) */
function triadsUp(m){const {ev,L}=m,ch=ev.filter(isChord);if(!ch.length)return null;let prev=null;const out=[];
 ch.forEach(e=>{const c=chordOf(e.ps);const pcs=c?QSET[c.q].slice(0,3).map(x=>mod(c.r+x)):[...new Set(e.ps.map(mod))].slice(0,3);const cands=[];
  for(let i=0;i<3;i++){const ord=[pcs[i],pcs[(i+1)%3],pcs[(i+2)%3]];for(let base=55;base<67;base++){if(mod(base)!==ord[0])continue;let v=[base];for(let k=1;k<3;k++){let x=v[k-1]+1;while(mod(x)!==ord[k])x++;v.push(x)}if(v[2]<=76)cands.push(v)}}
  const cost=v=>prev?v.reduce((a,x,k)=>a+Math.abs(x-prev[k]),0):Math.abs(v[2]-67);const v=cands.sort((a,b)=>cost(a)-cost(b))[0];if(!v)return;prev=v;out.push({...e,ps:v.slice().reverse(),src:[],own:true,hits:[]})});
 if(out.length<2)return null;return {id:'var-octup',name:'Same chords, higher up',why:'Your chords as small triads on the top strings, each one moving as little as possible to the next: a second guitar part that sits above yours.',ev:out.map((e,i)=>({...e,d:(out[i+1]?out[i+1].t:L)-e.t}))}}
function varOct(m){if(!isLine(m))return triadsUp(m);const {ev,L}=m,avg=ev.reduce((a,e)=>a+top(e),0)/ev.length;
 if(avg<57)return {id:'var-octup',name:'An octave up, as a melody',why:'Your low riff an octave higher, where a melody or a lead line sits.',ev:ev.map(e=>({...e,ps:e.ps.map(p=>p+12)}))};
 if(avg>62){const k=ev.filter(e=>{const pos=e.t%m.bq;return pos<EPS||Math.abs(pos-m.bq/2)<EPS||e.d>=1-EPS});const b=compact((k.length?k:ev).map(e=>({...e,ps:[e.ps.at(-1)-12]})),m);
  return {id:'var-octdown',name:'An octave down, as a bass line',why:'Your riff an octave lower and only on the main beats: it can sit under the original as its bass.',ev:b.map((e,i)=>({...e,d:(b[i+1]?b[i+1].t:L)-e.t}))}}return null}
/* ---------- sections (your riff included) ---------- */
function secPeriod(m,K,v){const {ev,L}=m,endDg=mod(top(ev.at(-1))-K.key),open=endDg!==0&&!(K.mode==='minor'&&endDg===3);
 const q=open?ev.map(e=>({...e})):(cadence(ev,L,K,[mod(K.key+SC[K.mode][4]),mod(K.key+SC[K.mode][1])])||{ev}).ev,a=(cadence(ev,L,K,tonic(K),pickV(HOME_TAKES,v))||cadence(ev,L,K,tonic(K))).ev;
 return {id:'sec-period',name:'Question & answer',why:`${open?'Your riff (it ends open, on the '+DEGN[endDg]+')':'Your riff, ending open on the '+degOf(top(q.at(-1)),K)}, then the same start coming home to the 1. ${bars(2*L,m)} bars, the most natural way to finish a thought.`,ev:[...q,...shift(a,L)],len:2*L}}
const SENT_TAKES=[{up:1,dn:-1},{up:2,dn:-1},{up:1,dn:-2},{up:-1,dn:1},{up:2,dn:-2}];
function secSentence(m,K,v){const {ev,L}=m,o=pickV(SENT_TAKES,v),half=L/2,a=cadence(ev,L,K,tonic(K)).ev;let frag=ev.filter(e=>e.t<half-EPS).map(e=>({...e,d:Math.min(e.d,half-e.t),hits:(e.hits||[]).filter(h=>e.t+h.dt<half-EPS)}));if(!frag.length)frag=[{...ev[0],d:half,hits:[]}];
 const two=seqOK(ev,o.up,K,m,[o.up*2]);let f2=seqOK(frag,o.dn,K,m,[o.dn*2,-o.dn]).ev;if(isLine(m)){const pv=top(frag.at(-1)),d0=Math.abs(top(f2[0])-pv);for(const sh of [12,-12]){if(f2.some(e=>e.ps.some(p=>p+sh<m.tune[0]||p+sh>m.tune[5]+15)))continue;if(Math.abs(top(f2[0])+sh-pv)<d0-4){f2=f2.map(e=>({...e,ps:e.ps.map(p=>p+sh),src:(e.src||[]).map(n=>({...n,p:-1}))}));break}}}
 const w2={1:'a step higher',2:'a 3rd higher','-1':'a step lower','-2':'a 3rd lower'}[two.k],w3=o.dn<0?'stepping down':'stepping up';
 return {id:'sec-sentence',name:'A sentence',why:`Your riff, then ${w2}, then its first half twice ${w3}, then home: idea, idea, pieces, ending. ${bars(4*L,m)} bars that drive forward.`,ev:[...ev,...shift(two.ev,L),...shift([...frag,...shift(f2,half)],2*L),...shift(a,3*L)],len:4*L}}
const BUILD_TAKES=[[1,2],[2,4],[0,1]];
function secBuild(m,K,v){const {ev,L}=m,st=pickV(BUILD_TAKES,v),a=cadence(ev,L,K,tonic(K)).ev,s1=seq(ev,st[0],K),s2=seq(ev,st[1],K),piv=top(s2[0]);
 const fall=isLine(m)?land(reg(s2.map(e=>moveTop(e,dia(piv,-Math.abs(dstep(piv,top(e),K)),K),K)),m),L,K,tonic(K),m):a;
 const how={'1,2':'three times, each a step higher','2,4':'three times, each a 3rd higher','0,1':'twice, then a step higher'}[st.join()];
 return {id:'sec-build',name:'A build-up',why:`Your riff ${how}, then ${isLine(m)?'it falls back home to the 1':'it comes home to the 1'}: it builds, so it can lead into a chorus. ${bars(4*L,m)} bars.`,ev:[...ev,...shift(s1,L),...shift(s2,2*L),...shift(fall,3*L)],len:4*L}}
/* the B part: on the 4 (or the 6, or the 2), upside down for lines, your shapes moved for chord riffs, ending on the 5 */
function bpart(m,K,v){const {ev,L}=m,line=isLine(m),S=SC[K.mode],takes=line?[{d:3,inv:true},{d:5,inv:true},{d:3,inv:false},{d:1,inv:true}]:[{d:3},{d:5},{d:1}],o=pickV(takes,v|0);
 const deg=mod(K.key+S[o.d]),startP=nearestPc(top(ev[0]),[deg],false);const k=line?dstep(top(ev[0]),startP,K):(m.mean>58?o.d-7:o.d);
 const moved=seq(ev,k,K),piv=top(moved[0]),five=mod(K.key+S[4]),inv=land(reg(o.inv?moved.map(e=>moveTop(e,dia(piv,-dstep(piv,top(e),K),K),K)):moved,m),L,K,[five],m);
 const on=DEGN[S[o.d]];return {line,inv:!!o.inv,on,short:inv,long:holdLast(inv.map(e=>({...e,t:e.t*2,d:e.d*2,hs:2})),2*L)}}
function secAABA(m,K,v){const {ev,L}=m,a=cadence(ev,L,K,tonic(K)).ev,B=bpart(m,K,v),e2=(varEnd(m,K,0)||{ev}).ev;
 return {id:'sec-aaba',name:'A A B A',why:`Your riff, again with a new ending, a contrasting part made from it (${B.inv?'upside down, ':B.line?'the same line ':'your shapes '}on the ${B.on}, ending on the 5), then your riff coming home. ${bars(4*L,m)} bars, the shape of countless songs.`,ev:[...ev,...shift(e2,L),...shift(B.short,2*L),...shift(a,3*L)],len:4*L}}
function secB(m,K,v){const B=bpart(m,K,v);return {id:'sec-b',name:'A B part from it',why:B.inv?`The same notes turned upside down, twice as slow and starting on the ${B.on}, ending on the 5 so your riff can come straight back. It contrasts but still belongs to the song.`:`${B.line?'Your line':'Your shapes'} moved to the ${B.on} and played twice as slow, ending on the 5 so your riff can come straight back. It contrasts but still belongs to the song.`,ev:B.long,len:2*m.L}}
/* every option: its group, how many takes it has, and how to make take v */
/* ---------- your riff in another key or mode (R7, v84) ---------- */
Object.assign(SC,{dorian:[0,2,3,5,7,9,10],phrygian:[0,1,3,5,7,8,10],lydian:[0,2,4,6,7,9,11],mixolydian:[0,2,4,5,7,9,10],harmonic:[0,2,3,5,7,8,11]});
const LETTERS='CDEFGAB',NATPC=[0,2,4,5,7,9,11],TONIC_NAME={major:['C','D♭','D','E♭','E','F','F♯','G','A♭','A','B♭','B'],minor:['C','C♯','D','E♭','E','F','F♯','G','G♯','A','B♭','B']};
const MAJ_LIKE=md=>['major','lydian','mixolydian'].includes(md);
/* a note's name in the key: one letter per step of the scale (C Mixolydian: B becomes B♭, not A♯) */
function nameIn(p,K,i){const t=TONIC_NAME[MAJ_LIKE(K.mode)?'major':'minor'][mod(K.key)],li=LETTERS.indexOf(t[0]),L=(li+((i%7)+7)%7)%7,diff=((mod(p)-NATPC[L])%12+18)%12-6;return LETTERS[L]+(diff===1?'♯':diff===-1?'♭':diff===2?'𝄪':diff===-2?'𝄫':'')}
/* natural harmonics follow a riff that changes key (v85): the natural harmonic that sounds the new note, else one an octave away, else the
   nearest chime from the new key's own chord (1 3 5); harmonics stay harmonics, so nothing jumps up the neck */
const HNODES=[[12,12],[7,19],[19,19],[5,24],[24,24],[4,28],[9,28],[16,28]],harmN=h=>!!(h&&h.x&&h.x.harm==='N');
function hitPitch(h,tune){return tune[h.s]+((HNODES.find(([f])=>f===h.f)||[,12])[1])}
function moveHits(e,fn,tune,fit){if(!e.hits||!e.hits.some(harmN))return e.hits;const used=new Set(e.hits.filter(h=>!harmN(h)).map(h=>h.s));
 return e.hits.map(h=>{if(!harmN(h))return h;const p=hitPitch(h,tune),np=fn(p);if(np===p&&!used.has(h.s)){used.add(h.s);return h}
  let best=null;for(let s=0;s<6;s++){if(used.has(s))continue;for(const [f,off] of HNODES){const q=tune[s]+off,exact=q===np,oct=mod(q)===mod(np);if(!exact&&!oct&&!(fit&&fit(mod(q))))continue;
   const c=(exact?0:oct?2:5)+Math.abs(q-np)/12+Math.abs(s-h.s)*.3+(f===12?0:.2);if(!best||c<best.c)best={s,f,c}}}
  if(!best)return null;used.add(best.s);return {...h,s:best.s,f:best.f}}).filter(Boolean)}
const triadOf=(key,steps)=>{const set=new Set([0,2,4].map(i=>mod(key+steps[i])));return pc=>set.has(pc)};
/* every note of the key moves to the same step of the new mode; notes outside the key stay as you play them */
function remode(m,K,to){const S=SC[K.mode],changed=new Map(),beat=4/m.ts[1];
 /* a short note a half step below the next one (your E hammered onto F) is an approach note: it stays, in any mode; so does a note the new mode would push off the neck */
 const approach=(e,k,p)=>{const nx=m.ev[k+1];return !!nx&&e.ps.length===1&&e.d<=beat/2+EPS&&nx.ps.some(q=>q-p===1)};
 const ev=m.ev.map((e,k)=>({...e,ps:e.ps.map(p=>{const pc=mod(p-K.key),i=S.indexOf(pc);if(i<0||approach(e,k,p))return p;const np=p-pc+to[i];if(np<m.tune[0])return p;if(np!==p&&!changed.has(i))changed.set(i,{from:p,to:np,i});return np}),hits:moveHits(e,p=>{const pc=mod(p-K.key),i=S.indexOf(pc);return i<0?p:p-pc+to[i]},m.tune,triadOf(K.key,to))}));
 return {ev,changed:[...changed.values()].sort((a,b)=>a.i-b.i)}}
const MODE_DEFS={major:[['mood-par','minor','minor (parallel)','Same home ({t}), minor colour: {ch}. Darker and more serious.'],
  ['mood-dor','dorian','Dorian','Minor with a bright 6: {ch}. Soulful and cool rather than sad.'],
  ['mood-mix','mixolydian','Mixolydian','Still major, but {ch}: the ending loses its pull home, so it feels loose and bluesy.'],
  ['mood-lyd','lydian','Lydian','{ch}: bright and floating, a little dreamy.']],
 minor:[['mood-par','major','major (parallel)','Same home ({t}), major colour: {ch}. Brighter and more open.'],
  ['mood-dor','dorian','Dorian','{ch}: still minor, but hopeful and soulful.'],
  ['mood-phr','phrygian','Phrygian','{ch}: darker, with a Spanish or metal edge.'],
  ['mood-harm','harmonic','harmonic minor','{ch}: the 7 now leans hard into the 1, a dramatic, classical pull home.']]};
const cap=t=>t.charAt(0).toUpperCase()+t.slice(1);
function modeGen(id){return (m,K)=>{const def=MODE_DEFS[K.mode==='minor'?'minor':'major'].find(x=>x[0]===id);if(!def)return null;const to=SC[def[1]],r=remode(m,K,to);if(!r.changed.length)return null;
 const t=nameIn(K.key,K,0),ch=r.changed.slice(0,4).map(c=>`${DEGN[mod(c.from-K.key)]} → ${DEGN[mod(c.to-K.key)]} (${nameIn(c.from,K,c.i)} → ${nameIn(c.to,{key:K.key,mode:def[1]},c.i)})`).join(', ');
 return {id,name:`${t} ${def[2]}`,why:cap(def[3].replace('{t}',t).replace('{ch}',ch)),ev:r.ev,K:{key:K.key,mode:def[1],steps:to.slice()}}}}
/* the relative key: every note two steps of the scale lower (major → its 6) or higher (minor → its ♭3); same notes as your key, a new home */
function moodRel(m,K){const minor=K.mode==='minor',k=minor?2:-2;
 const ev=reg(m.ev.map(e=>({...e,ps:e.ps.map(p=>{const d=toD(p,K);return fromD(d.i+k,d.alt,K)}),hits:moveHits(e,p=>{const d=toD(p,K);return fromD(d.i+k,d.alt,K)},m.tune,triadOf(mod(K.key+(minor?3:9)),SC[minor?'major':'minor']))})),m);
 const nk=mod(K.key+(minor?3:9)),md=minor?'major':'minor',nm=nameIn(nk,K,minor?2:5);
 return {id:'mood-rel',name:`${nm} ${md} (relative)`,why:`Its home moves ${minor?'up to the ♭3':'down to the 6'} (${nm}). Every note moves ${minor?'up':'down'} two steps of your scale, so it uses the same notes as your key but now sounds ${minor?'major and brighter':'minor and darker'}.`,ev,K:{key:nk,mode:md,steps:SC[md].slice()}}}
/* your riff moved to start on the 4 or the 5: the same shape somewhere else on the neck (↻: the other direction) */
function moodMove(m,K,v,semi){const ways=[semi,semi-12].sort((a,b)=>Math.abs(a)-Math.abs(b)),order=v===1?[ways[1],ways[0]]:ways;
 for(const sh of order){const ev=m.ev.map(e=>({...e,ps:e.ps.map(p=>p+sh),hits:moveHits(e,p=>p+sh,m.tune,triadOf(mod(K.key+semi),SC[K.mode]))})),ps=ev.flatMap(e=>e.ps);if(Math.min(...ps)<m.tune[0]||Math.max(...ps)>m.tune[5]+17)continue;
  const nk=mod(K.key+semi),deg=semi===5?'4':'5',nm=nameIn(nk,K,semi===5?3:4),dir=sh>0?(semi===5?'up a 4th':'up a 5th'):(semi===5?'down a 5th':'down a 4th');
  return {id:'mood-'+deg,name:`Moved to the ${deg} (${nm})`,why:`Your riff starting on the ${deg} (${nm}), ${dir}: ${deg==='4'?'what it plays over the 4 chord, like the second line of a blues':'the lift before coming home, like the turnaround of a blues'}. Same shape, new place on the neck.`,ev,K:{key:nk,mode:K.mode,steps:SC[K.mode].slice()}}}
 return null}
/* ---------- Add a part (R8, v88): a second voice your guitar plays WITH the riff, on the same tab ----------
   Your riff stays exactly as you play it; the new voice goes on free strings next to it (a harmony as double-stops, a thumb bass
   under it, an open-string drone), only where the hand can reach it from where the riff already is. */
const KN=K=>TONIC_NAME[MAJ_LIKE(K.mode)?'major':'minor'][mod(K.key)];
const riffNotes=m=>m.ev.flatMap(e=>(e.src||[]).map(n=>({s:n.s,f:n.f,t:+n.t.toFixed(4),d:+n.d.toFixed(4),v:n.v||.8,x:{...(n.x||{})}})).concat((e.hits||[]).map(h=>({s:h.s,f:h.f,t:+(e.t+h.dt).toFixed(4),d:+h.d.toFixed(4),v:h.v||.8,x:{...h.x}})))).sort((a,b)=>a.t-b.t||a.s-b.s);
/* put each voice note on a string that is free while it sounds, within 4 frets of what the hand holds (open strings always fit);
   side: 'above' / 'below' = higher or lower string than the riff note it goes with; open: only the open string */
function placeVoice(base,voice,tune){const out=[];
 for(const n of voice){const all=base.concat(out),now=all.filter(q=>q.t<n.t+.02&&q.t+q.d>n.t+.02),held=now.filter(q=>q.f>0).map(q=>q.f),at=base.filter(q=>Math.abs(q.t-n.t)<.02).sort((a,b)=>a.s-b.s),with_=at.length?(n.side==='above'?at[at.length-1]:at[0]):null;let best=null;const lf=all.filter(q=>q.f>0&&q.t<=n.t+.02).sort((a,b)=>b.t-a.t)[0]||base.filter(q=>q.f>0).sort((a,b)=>a.t-b.t)[0],lastF=lf?lf.f:null;
  for(const p of n.ps||[n.p])for(let s=0;s<6;s++){const f=p-tune[s];if(f<0||f>19||(n.open&&f!==0))continue;if(n.side&&with_&&(n.side==='above'?s<=with_.s:s>=with_.s))continue;
   /* the string must be free for the whole note: cut it short before the next note on that string, but never below a quarter beat */
   if(all.some(q=>q.s===s&&q.t<n.t+.02&&q.t+q.d>n.t+.02))continue;const nx=all.filter(q=>q.s===s&&q.t>n.t+.02).sort((a,b)=>a.t-b.t)[0];let d=Math.min(n.d,nx?nx.t-n.t:n.d);
   /* a fretted note can only ring while the hand stays within reach: it stops before the riff moves more than 4 frets away */
   if(f>0){const far=all.filter(q=>q.t>n.t+.02&&q.t<n.t+d-.02&&q.f>0&&Math.abs(q.f-f)>4).sort((a,b)=>a.t-b.t)[0];if(far)d=far.t-n.t}if(d<.24)continue;
   const fr=held.concat(f>0?[f]:[]),span=fr.length?Math.max(...fr)-Math.min(...fr):0;if(span>4)continue;if(f>0&&lastF!=null&&Math.abs(f-lastF)>5)continue;/* (v89) never send the hand more than 5 frets from where it just was */
   /* (v89) stay near where the hand last was (the last fretted note before this one), so the new voice does not make it jump */
   const c=(n.ps?n.ps.indexOf(p)*(n.side==='above'?4:.6):0)+span*.5+(f===0?-.4:0)+(n.lowS?s*.5:0)+(with_?Math.abs(s-with_.s)*.4:0)+(f>12?(f-12)*.3:0)+(f>0&&lastF!=null?Math.abs(f-lastF)*.25:0);if(!best||c<best.c)best={s,f,d,c}}
  if(best)out.push({s:best.s,f:best.f,t:+n.t.toFixed(4),d:+best.d.toFixed(4),v:+(n.v||.7).toFixed(3),x:{...(n.x||{})}})}return out}
const PART_HARM=[[2,'A harmony in 3rds','a 3rd above','above'],[-5,'Sweet 6ths below','a 6th below','below'],[-2,'A harmony a 3rd below','a 3rd below','below'],[-9,'Wide 10ths under it','a 10th below (a 3rd plus an octave)','below']];
function partHarm(m,K,v){if(!isLine(m)||m.ev.some(e=>e.ps.length>1))return null;const [k,name,lab,side]=PART_HARM[v%PART_HARM.length],base=riffNotes(m),voice=[];
 /* (v89) a bent note stays single (one string of a double-stop bent is another technique); a note your riff reaches by a hammer-on,
    pull-off or slide gets its harmony only if the harmony can slide or hammer along on its own string, like sliding 3rds */
 const LEG=x=>x&&(x.leg||x.sl),into=new Set();m.ev.forEach((e,i)=>{const sx=((e.src||[])[0]||{}).x;if(LEG(sx)&&m.ev[i+1])into.add(i+1)});
 m.ev.forEach((e,i)=>{if(e.d<.24)return;const src=(e.src||[])[0]||{};if(src.x&&(src.x.bend||src.x.pb||src.x.br))return;const p=e.ps[0],h=dia(p,k,K),iv=Math.abs(h-p)%12;if(![3,4,8,9].includes(iv))return;const x={};['pm','lr','stac','acc','ghost'].forEach(q=>{if(src.x&&src.x[q])x[q]=src.x[q]});voice.push({t:e.t,d:e.d,p:h,v:(src.v||.8)*.82,x,side,i,leg:LEG(src.x)?{leg:src.x.leg,sl:src.x.sl}:null})});
 let add=placeVoice(base,voice,m.tune);
 {const at=new Map(voice.map(v=>[+v.t.toFixed(4),v]));add=add.filter(a=>{const v=at.get(a.t);if(!v||!into.has(v.i))return true;const prev=voice.find(q=>q.i===v.i-1),pa=prev&&add.find(b=>b.t===+prev.t.toFixed(4));if(!pa||pa.s!==a.s||pa.f===a.f)return false;
   if(prev.leg){if(prev.leg.leg)pa.x.leg=prev.leg.leg;if(prev.leg.sl)pa.x.sl=prev.leg.sl}return true})}if(add.length<2||add.length<voice.length*.5)return null;const kn=K.mode==='minor'?'minor':'major';
 return {id:'part-harm',name,notes:base.concat(add).sort((a,b)=>a.t-b.t||a.s-b.s),ev:m.ev,why:`${add.length} of your notes get a second note ${lab}, taken from the ${KN(K)} ${kn} scale, so some intervals are major and some minor, the way two guitars harmonise a line. One hand plays both as double-stops; fast notes stay single.`}}
/* the chords your riff implies (or the ones on your tab), bar by bar, for the bass and the reason text */
function partChords(m,K){const R=W.GuitarLabRiff;if(!R||!m.an)return null;let f=null;try{f=R.fit(m.an,'yours',{key:K.key,mode:K.mode})}catch(e){}if(!f||!f.chords||!f.chords.length)try{f=R.fit(m.an,'simple',{key:K.key,mode:K.mode})}catch(e){f=null}return f&&f.chords&&f.chords.length?f:null}
const PART_BASS=[['roots on the downbeat','the root of each chord on beat 1'],['root and 5th','the root on beat 1 and the 5th halfway through the bar'],['an alternating thumb','root and 5th on every beat, palm-muted, like Travis picking']];
function partBass(m,K,v){if(m.ev.some(e=>e.ps.length>=3))return null;const lowR=Math.min(...m.ev.flatMap(e=>e.ps));if(lowR<52)return null;const f=partChords(m,K);if(!f)return null;
 const base=riffNotes(m),voice=[],tk=v%PART_BASS.length,lowAt=t=>{const now=base.filter(q=>q.t<t+.02&&q.t+q.d>t+.02),nx=base.filter(q=>q.t>=t-.02&&q.t<t+1);return Math.min(...now.concat(nx).map(q=>m.tune[q.s]+q.f),99)};
 f.chords.filter(ch=>ch.t<m.L-EPS).forEach(ch=>{const fifth=(ch.ivs||[0,4,7]).includes(7)?7:(ch.ivs||[]).includes(6)?6:7,step=tk===2?1:tk===1?m.bq/2:m.bq;const tEnd=Math.min(m.L,ch.t+ch.len);
  for(let t=ch.t,i=0;t<tEnd-EPS;t+=step,i++){if(tk===1&&m.ts[0]%2!==0&&i>0)break;const d0=Math.min(step,tEnd-t),near=new Set(base.filter(q=>q.t<t+d0-.02&&q.t+q.d>t+.02&&!(q.x&&(q.x.dead||q.x.perc))).map(q=>mod(m.tune[q.s]+q.f))),rubs=pc=>near.has(mod(pc+1))||near.has(mod(pc-1));
   /* (v89) never a semitone against a riff note sounding with it: the 5th becomes the root, a root that rubs is left out */
   let pc=mod(ch.r+(i%2?fifth:0));if(rubs(pc))pc=mod(ch.r);if(rubs(pc))continue;const top=lowAt(t)-5,ps=[];for(let p=40;p<=55;p++)if(mod(p)===pc&&p<=top)ps.push(p);if(!ps.length)continue;
   ps.sort((a,b)=>([40,45,50].includes(b)?1:0)-([40,45,50].includes(a)?1:0)||a-b);voice.push({t,d:Math.min(step,tEnd-t),ps,v:.72,lowS:true,x:tk===2?{pm:true}:{}})}});
 const add=placeVoice(base,voice,m.tune);if(add.length<2||add.length<voice.length*.6)return null;const labs=f.chords.filter(ch=>ch.t<m.L-EPS).map(ch=>ch.label),degs=f.chords.filter(ch=>ch.t<m.L-EPS).map(ch=>DEGN[mod(ch.r-K.key)]);
 return {id:'part-bass',name:'A bass line under it',notes:base.concat(add).sort((a,b)=>a.t-b.t||a.s-b.s),ev:m.ev,why:`The chords your riff ${f.flavour==='yours'?'names':'implies'} (${labs.join(' | ')}, on ${degs.join(' ')}) give your thumb ${PART_BASS[tk][1]}, low under the riff, so one guitar sounds like two.`}}
const PART_DRONE=[['held through each bar',m=>m.bq,{lr:true}],['pulsing in 8ths, palm-muted',()=>.5,{pm:true}],['on every beat',()=>1,{}]];
function partDrone(m,K,v){if(m.ev.some(e=>e.ps.length>=3))return null;const tune=m.tune,lowR=Math.min(...m.ev.flatMap(e=>e.ps));
 const opts=[0,1,2].map(s=>({s,p:tune[s],deg:mod(tune[s]-K.key)})).filter(o=>(o.deg===0||o.deg===7)&&lowR>=o.p+3).sort((a,b)=>a.deg-b.deg||a.s-b.s);if(!opts.length)return null;
 const o=opts[0],[lab,stepOf,x]=PART_DRONE[v%PART_DRONE.length],step=stepOf(m),base=riffNotes(m),voice=[];for(let t=0;t<m.L-EPS;t+=step)voice.push({t,d:step,p:o.p,v:.62,open:true,x:{...x}});
 const add=placeVoice(base,voice,tune);if(add.length<2||add.length<voice.length*.5)return null;
 return {id:'part-drone',name:'A drone under it',notes:base.concat(add).sort((a,b)=>a.t-b.t||a.s-b.s),ev:m.ev,why:`Your open ${nameIn(o.p,K,o.deg===0?0:4)} string (the ${o.deg===0?'1':'5'} of ${KN(K)}) ${lab} under the riff: a pedal every note of the key sits over, so the riff sounds bigger and older, like folk and drone rock. Where your riff needs that string, the drone waits.`}}
/* (v89) a melody on top: for riffs that live low (bass lines, chord shapes, chugs), a slow singing line on the free high strings,
   in one register just above the riff. A slow line: every half bar it steps to the nearest other note of the chord under it
   (your own chord shapes first, otherwise the chords the riff implies), keeping a note the next chord shares. The 3rd of each
   chord: one long note per chord, the note that makes it major or minor (riffs with at least two chords). */
const PART_TOP=[['a slow line','a note of the chord under it every half bar, stepping to the nearest other chord note and holding the notes two chords share'],['the 3rd of each chord','the 3rd of each chord held under it, the note that makes it major or minor']];
function partTop(m,K,v){/* harmonics ring high too: they count as the riff's top */const hiR=Math.max(...m.ev.flatMap(e=>e.ps.concat((e.hits||[]).filter(h=>h.x&&h.x.harm).map(h=>{try{return hitPitch(h,m.tune)}catch(_){return 0}})).filter(p=>p>0)));if(hiR>64)return null;const f=partChords(m,K),tk=v%PART_TOP.length,base=riffNotes(m),voice=[],half=m.ts[0]%2===0?m.bq/2:m.bq;
 const lo=Math.max(hiR,55)+3,hiW=Math.min(lo+12,81),times=new Set();m.ev.forEach(e=>{if(new Set(e.ps.map(mod)).size>=3)times.add(+e.t.toFixed(4))});if(f)f.chords.forEach(c=>{if(c.t<m.L-EPS)times.add(+c.t.toFixed(4))});if(tk===0)for(let t=0;t<m.L-EPS;t+=half)times.add(+t.toFixed(4));
 const T=[...times].sort((a,b)=>a-b).filter((t,i,a)=>!i||t-a[i-1]>.24);let prev=null,pk='',dir=1,nChords=0;
 T.forEach((t,i)=>{const e=m.ev.find(q=>Math.abs(q.t-t)<.02&&new Set(q.ps.map(mod)).size>=3),fc=f&&f.chords.find(c=>c.t<=t+.02&&t<c.t+c.len-.02),pcs=e?[...new Set(e.ps.map(mod))]:fc?fc.pcs.map(mod):null;if(!pcs)return;
  const key=[...pcs].sort().join(','),changed=key!==pk,root=e?mod(Math.min(...e.ps)):mod(fc.r),third=[3,4].map(k=>mod(root+k)).find(pc=>pcs.includes(pc)),d=(T[i+1]!=null?T[i+1]:m.L)-t,cand=[];if(changed)nChords++;
  /* only notes the hand can reach from where the riff has it (an open string, or within 4 frets on a string above the riff) */
  const fq=base.filter(q=>q.f>0).sort((a,b)=>Math.abs(a.t-t)-Math.abs(b.t-t))[0],hf=fq?fq.f:2,topS=Math.max(-1,...base.filter(q=>q.t<t+.5&&q.t+q.d>t+.02).map(q=>q.s)),reach=p=>m.tune.some((o,s)=>s>topS&&(p-o===0||(p-o>0&&Math.abs(p-o-hf)<=4)));
  for(let p=lo;p<=hiW;p++)if(pcs.includes(mod(p))&&reach(p))cand.push(p);if(!cand.length)return;const L=voice[voice.length-1];let pick;
  if(tk===1){if(!changed&&L){L.d+=d;pk=key;return}const th=cand.filter(p=>mod(p)===third),list=th.length?th:cand;pick=list.sort((a,b)=>(prev==null?Math.abs(a-(lo+5)):Math.abs(a-prev))-(prev==null?Math.abs(b-(lo+5)):Math.abs(b-prev)))[0]}
  else if(prev!=null&&changed&&pcs.includes(mod(prev))&&cand.includes(prev)){if(L){L.d+=d;pk=key;return}pick=prev}
  else{const others=cand.filter(p=>p!==prev);if(prev==null)pick=cand.sort((a,b)=>Math.abs(a-(lo+5))-Math.abs(b-(lo+5)))[0];
   else{let way=others.filter(p=>(p-prev)*dir>0).sort((a,b)=>Math.abs(a-prev)-Math.abs(b-prev));if(!way.length){dir=-dir;way=others.filter(p=>(p-prev)*dir>0).sort((a,b)=>Math.abs(a-prev)-Math.abs(b-prev))}pick=way[0]!=null?way[0]:others[0];if(pick==null)pick=prev;if(Math.abs(pick-prev)>4)dir=-dir}}
  const alt=cand.filter(p=>p!==pick).sort((a,b)=>Math.abs(a-pick)-Math.abs(b-pick)).slice(0,2);voice.push({t,d,ps:[pick,...alt],v:.72,side:'above',x:{}});prev=pick;pk=key});
 if(tk===1&&nChords<2)return null;const add=placeVoice(base,voice,m.tune);if(tk===0&&new Set(add.map(a=>m.tune[a.s]+a.f)).size<2)return null;/* a line that never moves is not a melody */if(add.length<2&&!(tk===1&&add.length>=2)||add.length<voice.length*.6)return null;
 const labs=f?f.chords.filter(c=>c.t<m.L-EPS).map(c=>c.label).join(' | '):'';
 return {id:'part-top',name:'A melody on top',notes:base.concat(add).sort((a,b)=>a.t-b.t||a.s-b.s),ev:m.ev,why:`Your riff sits low, so the high strings are free for ${PART_TOP[tk][0]}: ${PART_TOP[tk][1]}${labs?' (over '+labs+')':''}. Picked with your fingers above the riff, it is a second voice that sings while the riff moves.`}}
/* ---------- song parts from one riff (R9, v91): an intro to put before it, a pre-chorus, a chorus, a bridge and an outro to put after it, and the whole song with your riff as the verse ---------- */
const fiveOf=K=>[mod(K.key+SC[K.mode][4])];
const verseAt=m=>top(m.ev[0]),chorusAt=(m,K)=>{const e=m.ev[0];return isChord(e)?top(e):top(seq([e],2,K)[0])};
const nBars=(len,m)=>{const b=Math.max(1,Math.round(len/m.bq));return b+' bar'+(b>1?'s':'')};
const soft=(ev,vm)=>ev.map(e=>({...e,vm}));
const STEPW={0:'as it is',1:'a step higher',2:'a 3rd higher',3:'a 4th higher',4:'a 5th higher',5:'a 6th higher',7:'an octave higher'};
const INTRO_TAKES=['twice','slow','high'];
function songIntro(m,K,v){const {L}=m,kind=pickV(INTRO_TAKES,v),f0=fitLen(m.ev,L/2),whole=f0.length<3,half=whole?L:L/2,f=whole?m.ev.map(e=>({...e})):f0;if(!f.length)return null;/* a riff whose first half is nearly empty (a pickup and rests) gives the intro all of it (v95) */
 const what=whole?'Your riff':'The first half of your riff';
 if(kind==='slow'){const aug=f.map(e=>({...e,t:e.t*2,d:e.d*2,hs:2})),out=land(aug,2*half,K,fiveOf(K),m,verseAt(m)).map((e,i,a)=>({...e,vm:.7+.3*i/Math.max(1,a.length-1)}));
  return {id:'song-intro',name:'An intro',why:`${what} twice as slow, growing louder and ending on the 5, so your riff comes in like the answer. ${nBars(2*half,m)} to put before it.`,ev:out,len:2*half,before:true,phrase:2*half}}
 if(kind==='high'&&!isLine(m))return null;
 const n=whole?(L>=2*m.bq-EPS?1:2):clamp(Math.round(2*m.bq/half),2,4),len=n*half;let base=f;
 if(kind==='high'){const hi=Math.max(...f.flatMap(e=>e.ps));if(hi+12>m.tune[5]+15)return null;base=f.map(e=>({...e,ps:e.ps.map(p=>p+12),src:(e.src||[]).map(q=>({...q,p:-1}))}))}
 const out=[];for(let i=0;i<n;i++){let seg=base.map(e=>({...e}));if(i===n-1)seg=land(seg,half,K,fiveOf(K),m,verseAt(m)+(kind==='high'?12:0));out.push(...shift(soft(seg,n>1?.62+.38*i/(n-1):.7),i*half))}
 return {id:'song-intro',name:'An intro',why:n===1?`${what}${kind==='high'?' an octave up,':''} played softly and ending on the 5, so it comes in again like the answer. ${nBars(len,m)} to put before it.`:`${what} ${n===2?'twice':n+' times'}${kind==='high'?', an octave up,':''} getting louder, the last time ending on the 5, so your riff comes in like the answer. ${nBars(len,m)} to put before it.`,ev:out,len,before:true,phrase:half}}
const PRE_TAKES=[[1,2],[2,4],[0,1]];
function songPre(m,K,v){const {ev,L}=m,st=pickV(PRE_TAKES,v);
 const A=st[0]?seqOK(ev,st[0],K,m,[]):{k:0,ev:ev.map(e=>({...e}))},B=seqOK(ev,st[1],K,m,[st[1]+1]);
 let a=A.ev,b=land(B.ev,L,K,fiveOf(K),m,chorusAt(m,K));if(isLine(m)){const both=reg([...a,...shift(b,L)],m);a=both.filter(e=>e.t<L-EPS);b=shift(both.filter(e=>e.t>=L-EPS),-L)}
 return {id:'song-pre',name:'A pre-chorus',why:`Your riff ${STEPW[A.k]||'moved'}, then ${STEPW[B.k]||'higher'}, the last time ending on the 5: it climbs and leaves you waiting, so the chorus lands. ${nBars(2*L,m)} to put after your riff.`,ev:[...soft(a,.85),...shift(b,L)],len:2*L,phrase:L}}
const CHO_TAKES=[{k:2,long:true},{k:4,long:true},{k:3,long:true},{k:7,long:true},{k:2,long:false}];
function bonesOf(ev,m,L){const beat=4/m.ts[1],k=ev.filter(e=>{const pos=e.t%m.bq;return pos<EPS||(m.ts[0]%2===0&&Math.abs(pos-m.bq/2)<EPS)||e.d>=beat-EPS});if(k.length<2||k.length>=ev.length)return null;return compact(k,m).map((e,i,a)=>({...e,d:(a[i+1]?a[i+1].t:L)-e.t,hits:[]}))}
function songChorus(m,K,v){const {ev,L}=m;/* strummed chord riffs get a chord chorus; a line with a chord or two in it (like an F spread riff) is lifted like a line (v92) */if(ev.filter(isChord).length*2>=ev.length)return chordChorus(m,K,v);
 const o=pickV(CHO_TAKES,v);let k=o.k,up=seq(ev,k,K);if(!tt(ev,m)&&tt(up,m)&&k!==7){const alt=seq(ev,k+1,K);if(!tt(alt,m)){up=alt;k++}}
 if(Math.max(...up.map(top))>m.tune[5]+15)return null;let body=up;if(o.long){body=bonesOf(up,m,L);if(!body)return null}
 /* a chorus sits higher than your riff */const avg=x=>x.reduce((q,e)=>q+top(e),0)/x.length;if(avg(body)<avg(ev)+1)return null;
 const a=body.map(e=>({...e})),b=land(body.map(e=>({...e})),L,K,tonic(K),m);
 return {id:'song-chorus',name:'A chorus',why:`Your riff ${STEPW[k]}${o.long?', only its main-beat notes, each held longer':', in its own rhythm'}, twice: the second time it lands on the 1. Higher and ${o.long?'broader':'brighter'} than the verse, so it lifts. ${nBars(2*L,m)} to put after your riff.`,ev:[...a,...shift(b,L)],len:2*L,phrase:L}}
function chordChorus(m,K,v){const {ev,L}=m,beat=4/m.ts[1],kind=pickV(['beats','high'],v);
 if(kind==='high'){const t=triadsUp(m);if(!t)return null;const b=land(t.ev.map(e=>({...e})),L,K,tonic(K),m);
  /* the last chord in root position, close to the one before it, so it sounds like home (v92) */const li=b.length-1,pv=b[li-1]?b[li-1].ps.slice().sort((x,y)=>y-x):b[li].ps,th=SC[K.mode][2];let bv=null;for(let base=50;base<=64;base++){if(mod(base)!==mod(K.key))continue;const v=[base+7,base+th,base],c=v.reduce((q,x,i)=>q+Math.abs(x-(pv[i]||x)),0);if(!bv||c<bv.c)bv={c,v}}if(bv)b[li]={...b[li],ps:bv.v,src:[],own:true};
  return {id:'song-chorus',name:'A chorus',why:`Your chords as small triads high on the neck, twice, the second time landing on the 1 chord: brighter and lighter than the verse. ${nBars(2*L,m)} to put after your riff.`,ev:[...t.ev,...shift(b,L)],len:2*L,phrase:L}}
 const out=[];ev.forEach(e=>{if(!isChord(e)||e.d<2*beat-EPS){out.push({...e});return}for(let t=0;t<e.d-EPS;t+=beat)out.push({...e,t:e.t+t,d:Math.min(beat,e.d-t),hits:t?[]:e.hits})});
 if(out.length===ev.length)return null;const b=land(out.map(e=>({...e})),L,K,tonic(K),m);
 return {id:'song-chorus',name:'A chorus',why:`Your chords struck on every beat instead of held, twice, the second time ending on the 1 chord: more drive than the verse. ${nBars(2*L,m)} to put after your riff.`,ev:[...out,...shift(b,L)],len:2*L,phrase:L}}
const BRIDGE_TAKES=['rel','4','2'];
function songBridge(m,K,v){const {ev,L}=m,kind=pickV(BRIDGE_TAKES,v),minor=K.mode==='minor',k=kind==='rel'?(minor?2:-2):kind==='4'?3:1;
 let moved=seq(ev,k,K);if(isLine(m))moved=reg(moved,m);const out=land(moved.map(e=>({...e,t:e.t*2,d:e.d*2,hs:2})),2*L,K,fiveOf(K),m,chorusAt(m,K));
 const area=kind==='rel'?(minor?'the ♭3 (the relative major, so it turns brighter)':'the 6 (the relative minor, so it turns darker)'):kind==='4'?'the 4':'the 2';
 return {id:'song-bridge',name:'A bridge',why:`Your riff moved to ${area} and played twice as slow, ending on the 5 so the chorus can come back: somewhere new in the song that still belongs to it. ${nBars(2*L,m)}.`,ev:out,len:2*L,phrase:2*L}}
/* the last note becomes the 1 chord, left ringing: your chord shape for chord riffs, a chord under the 1 for lines */
function finalChord(e,K,m){if(isChord(e))return {...e};const p=top(e),th=SC[K.mode][2],T=m.tune;
 /* the 1 on top if a 1 3 5 1 shape fits under it, else the 1 in the bass with the chord above it; always the root at the bottom, a shape the hand can hold */
 const cands=[[p,p-5,p-12+th,p-12],[p+12,p+7,p+th,p],[p+12+th,p+12,p+7,p],[p+7,p+th,p],[p,p-5,p-12],[p+7,p]].filter(ps=>ps.every(x=>x>=T[0]&&x<=T[5]+15));
 for(const ps of cands){const sh=placeShape(ps,[],T,4,new Set());if(!sh||sh.length!==ps.length)continue;const fr=sh.map(o=>o.f).filter(f=>f>0);if(fr.length&&Math.max(...fr)-Math.min(...fr)>3)continue;return {...e,ps,src:[],own:true,hits:[]}}
 return {...e,ps:[p+7,p],src:[],own:true,hits:[]}}
const OUTRO_TAKES=['rit','slow','fade'];
function songOutro(m,K,v){const {ev,L}=m,kind=pickV(OUTRO_TAKES,v),bq=m.bq;let body,why;
 if(kind==='fade'){const tc=tailCell(m);if(!tc)return null;body=[];for(let r=0;r<3;r++){let seg=tc.cell.map(e=>({...e}));if(r===2)seg=land(seg,tc.len,K,tonic(K),m);body.push(...shift(soft(seg,[.85,.65,.48][r]),r*tc.len))}
  if(isLine(m))body=reg(body,m);why=`The last ${tc.n} notes of your riff three times, softer each time, the last time landing on the 1 chord and ringing out: the song fades away.`}
 else{const a=(cadence(ev,L,K,tonic(K))||{ev}).ev;
  if(kind==='slow'){body=a.map(e=>({...e,t:e.t*2,d:e.d*2,hs:2}));why='Your riff coming home to the 1, twice as slow, ending on the 1 chord left ringing: the song winds down.'}
  else{/* a ritardando: the second half slows down more and more */const h=L/2,f=t=>t<=h?t:t+1.2*(t-h)*(t-h)/L;body=a.map(e=>{const t=f(e.t),d=Math.max(.06,f(e.t+e.d)-t);return {...e,t,d,hs:d/Math.max(e.d,.06)}});why='Your riff coming home to the 1, slowing down through its second half, ending on the 1 chord left ringing.'}}
 if(!body.length)return null;const li=body.length-1,t=body[li].t,len=Math.ceil((t+bq-EPS)/bq)*bq;body[li]={...finalChord(body[li],K,m),d:len-t};
 return {id:'song-outro',name:'An outro',why:`${why} ${nBars(len,m)} to end on.`,ev:body,len,ring:t,phrase:kind==='fade'?tailCell(m).len:L}}
const FORMS=[['Intro','Verse','Pre-chorus','Chorus','Verse','Pre-chorus','Chorus','Bridge','Chorus','Outro'],['Intro','Verse','Chorus','Verse','Chorus','Outro'],['Intro','Verse','Chorus','Verse','Chorus','Bridge','Chorus','Outro']];
const SONG_ID={Intro:'song-intro','Pre-chorus':'song-pre',Chorus:'song-chorus',Bridge:'song-bridge',Outro:'song-outro'};
function pieceOf(id,m,K){const ent=OPTS.find(o=>o[1]===id);if(!ent)return null;const n=ent[2],v0=TK(m,id);for(let i=0;i<n;i++){const x=ent[3](m,K,(v0+i)%n);if(x)return x}return null}
function songAll(m,K,v){const {L}=m,form=pickV(FORMS,v),reps=L<=2*m.bq+EPS?2:1,mine=riffNotes(m);
 /* each part is fretted on its own, exactly as on its card; every verse is your riff exactly as you play it */
 const cache={},notes=[],marks=[],riffAt=[],cuts=[],used=new Set();let t=0;
 for(const name of form){let pn,len,ph=L;if(name==='Verse'){pn=[];for(let i=0;i<reps;i++){riffAt.push(t+i*L);pn.push(...mine.map(n=>({...n,x:{...n.x},t:+(n.t+i*L).toFixed(4)})))}len=reps*L}
  else{const id=SONG_ID[name];if(cache[id]===undefined){const x=pieceOf(id,m,K);cache[id]=x?{notes:x.notes||ringOut(fret(x.ev,m,x.K||K),x.ring),len:x.len||L,ph:x.phrase||L}:null}const p=cache[id];if(!p)continue;used.add(name);pn=p.notes;len=p.len;ph=p.ph}
  marks.push({t,text:name});notes.push(...pn.map(n=>({...n,x:{...n.x},t:+(n.t+t).toFixed(4)})));for(let x=ph;x<len-EPS;x+=ph)cuts.push(+(t+x).toFixed(4));t+=len}
 if(used.size<2)return null;
 return {id:'song-all',name:'The whole song',why:`${marks.map(x=>x.text).join(' · ')}. Your riff is the verse${reps>1?' (played twice)':''}; every other part is the take on its card, so ↻ on a card changes it here too. ${nBars(t,m)}, with the parts marked on the tab.`,notes,len:t,includes:true,song:true,marks,riffAt,cuts}}
/* ---------- a fill into the repeat (R10, v94): where your riff loops, its last beat or two become a short lick that leads back into its first note ---------- */
const FILL_TAKES=['up','down','around','five'],WALK_TAKES=['five','walkup','walkdown'];
function fillStart(m){const {ev,L}=m,comp=m.ts[1]===8&&m.ts[0]%3===0,unit=comp?1.5:4/m.ts[1],last=ev[ev.length-1];
 /* keep at least one beat of the last note; the fill takes up to two beats before the riff starts again */
 let fs=last.t<=L-2*unit+EPS?Math.max(last.t+unit,L-2*unit):L-unit;const g=unit/2;fs=Math.ceil(fs/g-1e-6)*g;
 return fs>EPS&&fs<L-EPS?{fs,unit,comp}:null}
function fillLine(m,K,kind,fs,comp){const {ev,L}=m,F=top(ev[0]),fl=L-fs,n=comp?Math.max(2,Math.min(6,Math.round(fl/.5))):4,du=fl/n,S=k=>dia(F,k,K);let ps;
 if(kind==='up')ps=Array.from({length:n},(_,i)=>S(i-n));
 else if(kind==='down')ps=Array.from({length:n},(_,i)=>S(n-i));
 else if(kind==='around'){ps=Array.from({length:n},(_,i)=>S(n-1-i));ps[n-1]=F-1}
 else{/* the notes of the 5 chord with its 7th, climbing into the first note; in a minor key its 3rd (a half step under the 1) only when the line lands on the 1 or the ♭3 */const lead=K.mode!=='minor'||[0,3].includes(mod(F-K.key)),five=[7,lead?11:10,2,5].map(x=>mod(K.key+x));const cand=[];for(let p=F-1;p>=F-16&&cand.length<n;p--)if(five.includes(mod(p)))cand.push(p);if(cand.length<n)return null;ps=cand.reverse()}
 if(ps.some(p=>p<m.tune[0]||p>m.tune[5]+15))return null;
 return ps.map((p,i)=>({t:+(fs+i*du).toFixed(4),d:+du.toFixed(4),ps:[p],src:[],hits:[]}))}
/* chord riffs: the 5 of the first chord (a major chord a 5th above its root), struck on each beat of the fill, with the riff's own strum */
function fillFive(m,K,st){const {ev,L}=m,c=chordOf(ev[0].ps);if(!c)return null;const r5=mod(c.r+7);let b=Math.min(...ev[0].ps);let p=b-((b-r5)%12+12)%12;if(p<m.tune[0])p+=12;if(p>m.tune[0]+12)p-=12;if(p<m.tune[0])p+=12;
 const ps=[p+16,p+12,p+7,p],last=fitLen(ev,st.fs).filter(isChord).slice(-1)[0],src=last?(last.src||[]).map(q=>({...q,p:-1})):[],out=[];
 for(let t=st.fs;t<L-EPS;t+=st.unit)out.push({t:+t.toFixed(4),d:+Math.min(st.unit,L-t).toFixed(4),ps:ps.slice(),src,hits:[]});return out}
function fillWalk(m,K,kind,fs){const {ev,L}=m,T=Math.min(...ev[0].ps),fl=L-fs,n=Math.max(2,Math.round(fl/(4/m.ts[1]/2))),du=fl/Math.min(n,4),k=Math.min(n,4),S=x=>dia(T,x,K);
 const ps=kind==='walkup'?Array.from({length:k},(_,i)=>S(i-k)):Array.from({length:k},(_,i)=>S(k-i));if(ps.some(p=>p<m.tune[0]))return null;
 return ps.map((p,i)=>({t:+(fs+i*du).toFixed(4),d:+du.toFixed(4),ps:[p],src:[],hits:[]}))}
function secFill(m,K,v){const {ev,L}=m,chords=ev.filter(isChord).length*2>=ev.length,st=fillStart(m);if(!st)return null;
 /* the first take goes the way that joins your riff's last note most smoothly */const lastBefore=fitLen(ev,st.fs).slice(-1)[0],lp=lastBefore?(chords?Math.min(...lastBefore.ps):top(lastBefore)):null,F0=chords?Math.min(...ev[0].ps):top(ev[0]);
 const order=chords?(lp!=null&&lp>F0?['five','walkdown','walkup']:['five','walkup','walkdown']):(lp!=null&&lp>F0?['down','around','up','five']:['up','five','around','down']),kind=pickV(order,v);
 if(chords&&v>=WALK_TAKES.length)return null;
 const fill=chords?(kind==='five'?fillFive(m,K,st):fillWalk(m,K,kind,st.fs)):fillLine(m,K,kind,st.fs,st.comp);if(!fill)return null;
 const first=[...fitLen(ev,st.fs),...fill],beats=Math.round((L-st.fs)/(4/m.ts[1])),span=st.comp||beats===1?'its last beat becomes':`its last ${beats} beats become`;
 const how0={up:'a quick run up the scale into its first note',down:'a quick run down the scale onto its first note',around:'a line that comes at its first note from above, then slips in from a half step below',five:'a climb through the notes of the 5 chord (with its 7th) into its first note',
  walkup:'the bass walking up the scale into the first chord',chordfive:'the chord that leads into your first chord (its 5), struck on the beat, so the repeat lands like 5 → 1',walkdown:'the bass walking down the scale into the first chord'},how=how0[chords&&kind==='five'?'chordfive':kind];
 const all=[...first,...shift(ev.map(e=>({...e})),L)],notes=fingerFill(fret(all,m,K),m,st.fs,L);
 const legato=notes.some(n=>n.t>=st.fs-1e-6&&n.t<L-1e-6&&n.x&&n.x.leg&&!ev.some(e=>(e.src||[]).some(q=>q.s===n.s&&q.f===n.f&&Math.abs(q.t-m.t0-n.t)<1e-3)));
 return {id:'sec-fill',name:'A fill into the repeat',why:`Your riff twice. The first time, ${span} ${how}, so the repeat is pulled in rather than just starting again.${legato?' Notes on the same string are hammered on or pulled off, as you would play a quick run.':''}`,notes,len:2*L,fillAt:st.fs}}
/* a lead-in between two parts of a chain (v99): the last beat or two of part A become a short run into the first note of part B
   (chord parts: the 5 of B's first chord, or a bass walk), the way the fill into the repeat leads back into your riff. a and b are
   notes from 0; alen is A's length on bar lines. Returns A's notes with the lead-in, or null when B starts after a breath or nothing fits. */
function joinFill(c,a,alen,b,o={}){const base=motif(c);if(!base||!Array.isArray(a)||!Array.isArray(b))return null;
 const mk=ns=>eventsOf({...c,notes:ns.filter(n=>n.t>-EPS),perc:[],marks:[]}),A=mk(a),B=mk(b);if(!A||!B||A.t0>EPS||B.t0>EPS)return null;
 const beat=4/A.ts[1];if(B.ev[0].t>beat+EPS)return null;/* the next part starts after a rest: the breath stays */
 const K=o.key!=null?{key:+o.key,mode:o.mode||'major'}:base.K,st=fillStart({...base,ev:A.ev,L:alen,ts:A.ts});if(!st)return null;
 const m={...base,ev:[B.ev[0],...A.ev],L:alen},chords=B.ev.filter(isChord).length*2>=B.ev.length;
 const lastBefore=fitLen(A.ev,st.fs).slice(-1)[0],lp=lastBefore?(chords?Math.min(...lastBefore.ps):top(lastBefore)):null,F0=chords?Math.min(...B.ev[0].ps):top(B.ev[0]);
 const order=chords?(lp!=null&&lp>F0?['five','walkdown','walkup']:['five','walkup','walkdown']):(lp!=null&&lp>F0?['down','around','up','five']:['up','five','around','down']);
 const v=o.v|0;for(let i=0;i<order.length;i++){const kind=order[(v+i)%order.length],fill=chords?(kind==='five'?(chordOf(B.ev[0].ps)?fillFive(m,K,st):null):fillWalk(m,K,kind,st.fs)):fillLine(m,K,kind,st.fs,st.comp);if(!fill)continue;
  const all=[...fitLen(A.ev,st.fs),...fill,...shift(B.ev.map(e=>({...e})),alen)],notes=fingerFill(fret(all,m,K),m,st.fs,alen);
  /* part A stays exactly as it was up to the lead-in (notes ringing into it are cut there) */const keep=a.filter(n=>n.t<st.fs-EPS).map(n=>({...n,d:+Math.min(n.d,st.fs-n.t).toFixed(4),x:{...(n.x||{})}}));
  return {notes:keep.concat(notes.filter(n=>n.t>=st.fs-EPS&&n.t<alen-EPS)),fillAt:st.fs,kind}}
 return null}
/* the fill is fingered as one small run in one place: near where your hand is just before it, ending near where your riff starts (v94) */
function fingerFill(notes,m,fs,L){const T=m.tune,fill=notes.filter(n=>n.t>=fs-1e-6&&n.t<L-1e-6&&!(n.x&&(n.x.dead||n.x.perc))).sort((a,b)=>a.t-b.t);if(fill.length<2||fill.some((n,i)=>i&&Math.abs(n.t-fill[i-1].t)<1e-3))return notes;/* single-note runs only; a struck chord keeps its shape */
 const avg=a=>{const f=a.filter(n=>!(n.x&&(n.x.harm||n.x.dead||n.x.perc))).map(n=>n.f).filter(f=>f>0);return f.length?f.reduce((x,y)=>x+y,0)/f.length:null};const bef=notes.filter(n=>n.t<fs-1e-6&&n.t>=fs-2.01),aft=notes.filter(n=>Math.abs(n.t-L)<1e-3);const from=avg(bef)??avg(notes.filter(n=>n.t<fs))??3,to=avg(aft)??from;
 /* strings taken by other notes that start inside the fill (a note ringing from before may be cut) */const busy=t=>new Set(notes.filter(n=>!fill.includes(n)&&n.t>=fs-1e-6&&n.t<t+1e-6&&n.t+n.d>t+1e-3).map(n=>n.s));
 const C=fill.map(n=>{const p=T[n.s]+n.f,b=busy(n.t),o=[];for(let s2=0;s2<6;s2++){const f=p-T[s2];if(f>=0&&f<=17&&!b.has(s2))o.push({s:s2,f})}return o.length?o:[{s:n.s,f:n.f}]});
 const step=(a,b)=>(a.f&&b.f?Math.abs(a.f-b.f)*1.1+Math.max(0,Math.abs(a.f-b.f)-3)*2:.6)+Math.abs(a.s-b.s)*.15,hi=c=>Math.max(0,c.f-12)*.5;
 /* every way to finger the run (a few strings per note): smooth steps, close to where the hand is and to where the riff starts, and the whole run within a small span */
 const C2=C.map(o=>o.slice().sort((a,b)=>Math.abs((a.f||from)-from)-Math.abs((b.f||from)-from)).slice(0,4));let best=null;const pick=[];
 const go=i=>{if(i===C2.length){let k=(pick[0].f?Math.abs(pick[0].f-from)*.7:(from>5?2:.3));for(let q=0;q<pick.length;q++){k+=hi(pick[q]);if(q)k+=step(pick[q-1],pick[q])}const l=pick[pick.length-1];k+=l.f?Math.abs(l.f-to)*.4:(to>5?1:.2);const fr=pick.map(c=>c.f).filter(f=>f>0);if(fr.length)k+=Math.max(0,Math.max(...fr)-Math.min(...fr)-3)*3;if(!best||k<best.k)best={k,p:pick.slice()};return}for(const c of C2[i]){pick[i]=c;go(i+1)}};go(0);
 best.p.forEach((c,i)=>{fill[i].s=c.s;fill[i].f=c.f});
 /* a guitarist plays a quick run legato: the next note on the same string, close by, is hammered on or pulled off (v95) */
 fill.forEach((n,i)=>{const q=fill[i+1];if(q&&q.s===n.s&&q.f!==n.f&&Math.abs(q.f-n.f)<=4&&Math.abs(q.t-(n.t+n.d))<1e-3)n.x={...(n.x||{}),leg:true}});return notes}
const OPTS=[['answer','ans-home',HOME_TAKES.length,ansHome],['answer','ans-down',6,ansDown],['answer','ans-up',6,ansUp],['answer','ans-mirror',3,ansMirror],['answer','ans-short',SHORT_TAKES.length,ansShort],['answer','ans-tail',TAIL_TAKES.length,ansTail],['answer','ans-echo',ECHO_TAKES.length,ansEcho],
 ['vary','var-end',4,varEnd],['vary','var-push',3,varPush],['vary','var-rhythm',5,varRhythm],['vary','var-notes',4,varNotes],['vary','var-orn',3,varOrn],['vary','var-bones',3,varBones],['vary','var-step',4,varStep],['vary','var-slow',1,varSlow],['vary','var-oct',1,varOct],
 ['section','sec-period',HOME_TAKES.length,secPeriod],['section','sec-sentence',SENT_TAKES.length,secSentence],['section','sec-build',BUILD_TAKES.length,secBuild],['section','sec-aaba',4,secAABA],['section','sec-b',4,secB],['section','sec-gaps',2,secGaps],
 ['mood','mood-4',2,(m,K,v)=>moodMove(m,K,v,5)],['mood','mood-5',2,(m,K,v)=>moodMove(m,K,v,7)],['mood','mood-rel',1,moodRel],['mood','mood-par',1,modeGen('mood-par')],['mood','mood-dor',1,modeGen('mood-dor')],['mood','mood-mix',1,modeGen('mood-mix')],['mood','mood-lyd',1,modeGen('mood-lyd')],['mood','mood-phr',1,modeGen('mood-phr')],['mood','mood-harm',1,modeGen('mood-harm')],
 ['part','part-harm',PART_HARM.length,partHarm],['part','part-bass',PART_BASS.length,partBass],['part','part-drone',PART_DRONE.length,partDrone],['part','part-top',PART_TOP.length,partTop],
 ['section','sec-fill',FILL_TAKES.length,secFill],
 ['song','song-intro',INTRO_TAKES.length,songIntro],['song','song-pre',PRE_TAKES.length,songPre],['song','song-chorus',CHO_TAKES.length,songChorus],['song','song-bridge',BRIDGE_TAKES.length,songBridge],['song','song-outro',OUTRO_TAKES.length,songOutro],['song','song-all',FORMS.length,songAll]];
function answers(m,K){cadence.bq=m.bq;cadence.ts=m.ts;return OPTS.filter(o=>o[0]==='answer').map(o=>o[3](m,K,TK(m,o[1]))).filter(Boolean)}
function variations(m,K){return OPTS.filter(o=>o[0]==='vary').map(o=>o[3](m,K,TK(m,o[1]==='var-oct'?'var-octup':o[1]))).filter(Boolean)}
function sections(m,K){cadence.bq=m.bq;cadence.ts=m.ts;return OPTS.filter(o=>o[0]==='section').map(o=>o[3](m,K,TK(m,o[1]))).filter(Boolean)}
const bars=(q,m)=>Math.round(q/m.bq);
/* ---------- frets: near where you played it ---------- */
/* which techniques a moved note keeps (v74): feel marks always; vibrato, bends and slides when the note is fretted (a bend only if it bends to a note of the key); joins are checked after */
function carry(x,f,p,K){const o={};for(const [k,v] of Object.entries(x||{})){if(['pm','lr','ghost','acc','swell','stac','pick','trem','rake','slap','pop','strum','wh'].includes(k))o[k]=v;else if((k==='vib'||k==='hfn'||k==='tap')&&f>0)o[k]=v;else if(k==='harm'&&(v==='A'||v==='P')&&f>0)o[k]=v;else if((k==='slin'||k==='slout')&&f>=2)o[k]=v;else if(k==='leg'||k==='sl')o[k]=v;
 else if(k==='bend'&&f>0&&K){const amt=+x.bamt||1,ok=a=>SC[K.mode].includes(mod(p+a-K.key));/* the bend still lands on a note of the key: a whole step or a half step, whichever does (v77) */const use=ok(amt)?amt:amt===2&&ok(1)?1:amt===1&&ok(2)?2:0;if(use){o.bend=v;o.bamt=use;if(x.bt)o.bt=x.bt}}}return o}
/* a chord or double-stop placed as one shape: one string per note, lower notes on lower strings, the tightest span near your hand (v74) */
function placeShape(ps,refs,tune,hand,joinS){const opts=ps.map((p,j)=>{const ref=refs[j],o=[];for(let s=0;s<6;s++){const f=p-tune[s];if(f<0||f>19)continue;o.push({s,f,p,ref,c:(ref&&ref.p===p&&ref.s===s?-1:0)+(ref?Math.abs(s-ref.s)*(ps.length>=3?1.1:.6):0)+(f>12?(f-12)*.2:0)+(joinS.has(s)?-1.4:0)})}return o});/* the same strings as your shape keep its fingering (v76) */
 let best=null;const pick=[];(function go(j,lastS){if(j===opts.length){const fr=pick.map(x=>x.f).filter(f=>f>0),span=fr.length?Math.max(...fr)-Math.min(...fr):0,ctr=fr.length?fr.reduce((a,b)=>a+b,0)/fr.length:hand;
   const c=pick.reduce((a,x)=>a+x.c,0)+Math.max(0,span-3)*3+span*.3+Math.abs(ctr-hand)*.45+Math.max(0,Math.abs(ctr-hand)-4)*.6;if(!best||c<best.c)best={c,pick:pick.slice()};return}
  for(const o of opts[j]){if(o.s>=lastS)continue;pick.push(o);go(j+1,o.s);pick.pop()}})(0,6);return best&&best.pick}
function fret(ev0,m,K){const tune=m.tune,out=[];let hand=null;
 // keep the whole idea in the guitar's range: move it by octaves rather than lose notes
 let oct=0;const all=leads(ev0);/* the melody (top notes) decides; a bass note under a chord that falls off the guitar is folded up on its own */if(all.length){const lo=Math.min(...all),hi=Math.max(...all);while(lo+oct<tune[0])oct+=12;while(hi+oct>tune[5]+19&&lo+oct-12>=tune[0])oct-=12}
 const ev=oct?ev0.map(e=>({...e,ps:e.ps.map(p=>p+oct),src:(e.src||[]).map(n=>({...n,p:-1}))})):ev0;const srcF=ev.flatMap(e=>(e.src||[]).map(n=>n.f)).filter(f=>f>0);hand=srcF.length?srcF.sort((a,b)=>a-b)[Math.floor(srcF.length/2)]:3;
 const joins=[];const put=(e,best,p,ref)=>{if(best.f>0)hand=hand*.6+best.f*.4;const keepX=ref&&ref.p===p?{...ref.x}:carry(ref?ref.x:null,best.f,p,K);
  const nn={s:best.s,f:best.f,t:+e.t.toFixed(4),d:+Math.max(.06,e.d).toFixed(4),v:+((ref&&ref.v?ref.v:.8)*(e.vm||1)).toFixed(3),x:keepX};out.push(nn);if(keepX.leg||keepX.sl)joins.push(nn)};
 ev.forEach(e=>{const used=new Set();const joinS=new Set(joins.filter(n=>Math.abs(n.t+n.d-e.t)<.06).map(n=>n.s));
 if(e.ps.length>=2){let ps=e.ps.map(p=>{while(p<tune[0])p+=12;while(p>tune[5]+19)p-=12;return p}),refs=ps.map((_,j)=>(e.src||[])[Math.min(j,(e.src||[]).length-1)]);
  if(ps.length>=3&&!e.own&&m.bank&&m.bank.length){const key=pcKey(ps),bs=mod(Math.min(...ps)),hit=m.bank.find(b=>b.key===key&&b.bass===bs)||m.bank.find(b=>b.key===key);if(hit){ps=hit.ps.slice();refs=ps.map((_,j)=>(hit.src||[])[Math.min(j,(hit.src||[]).length-1)])}
   else if(m.openPos&&tune.join()==='40,45,50,55,59,64'){const ch=chordOf(ps);if(ch){let fr=null;try{const C=W.GuitarLabCore,lib=C&&C.options?C.options(ch.r,ch.q).filter(x=>!x.factory&&Array.isArray(x.frets)):[];const mine=lib.find(x=>{const f=x.frets.filter(v=>v!=null&&v>0);return f.length&&Math.max(...f)<=7});if(mine)fr=mine.frets}catch(err){}
    if(!fr&&OPEN[ch.q]&&OPEN[ch.q][ch.r])fr=OPEN[ch.q][ch.r];if(fr){const sh=fr.map((f,si)=>f==null?null:{s:si,f:+f,p:tune[si]+(+f)}).filter(Boolean);const ref0=refs[0];sh.forEach(o=>put(e,{s:o.s,f:o.f},o.p,ref0&&{...ref0,p:-1,x:carry(ref0.x,o.f,o.p,K)}));return}}}}
  // one note per pitch, top first; if it can't all be played, drop doubled notes first, then inner notes
  const seen=new Set();let idx=ps.map((p,j)=>j).filter(j=>{if(seen.has(ps[j]))return false;seen.add(ps[j]);return true}).sort((a,b)=>ps[b]-ps[a]);let sh=null;
  for(let tries=0;tries<6&&idx.length;tries++){sh=placeShape(idx.map(j=>ps[j]),idx.map(j=>refs[j]),tune,hand,joinS);if(sh)break;
   const pcs=idx.map(j=>mod(ps[j]));let drop=idx.findIndex((j,i)=>i>0&&pcs.indexOf(pcs[i])!==i);if(drop<0)drop=idx.length>2?idx.length-2:idx.length-1;idx.splice(drop,1)}
  if(sh)sh.forEach(o=>put(e,{s:o.s,f:o.f},o.p,o.ref));return}
 e.ps.forEach((p0,j)=>{let p=p0;while(p<tune[0])p+=12;while(p>tune[5]+19)p-=12;const ref=(e.src||[])[Math.min(j,(e.src||[]).length-1)];let best=null;
  if(ref&&ref.p===p&&!used.has(ref.s))best={s:ref.s,f:ref.f};
  else for(let s=0;s<6;s++){if(used.has(s))continue;const f=p-tune[s];if(f<0||f>19)continue;const c=Math.abs((f||hand)-hand)*.6+(ref?Math.abs(s-ref.s)*.5:0)+(f>12?(f-12)*.2:0)+(f===0?-.2:0)+(joinS.has(s)?-1.4:0);if(!best||c<best.c)best={s,f,c}}
  if(!best)return;used.add(best.s);put(e,best,p,ref)})});
 // the riff's dead notes, body hits and natural harmonics, back in their place (dead notes muted near where the hand is now) (v77)
 const pitched=out.slice();ev.forEach(e=>(e.hits||[]).forEach(h=>{const t=+(e.t+h.dt*(e.hs||1)).toFixed(4);if(t<-EPS)return;
  /* a dead note on the string of the note it follows is that note muted: it goes where that note went (v85) */let hs=h.s,gf=null;if(h.x&&h.x.dead&&e.src&&e.src.length===1&&e.src[0].s===h.s){const own=pitched.filter(q=>Math.abs(q.t-e.t)<.03);if(own.length===1){hs=own[0].s;gf=own[0].f}}
  if(out.some(q=>q.s===hs&&Math.abs(q.t-t)<.03))return;let f=gf!=null?gf:h.f;
  if(!h.x.harm&&gf==null&&pitched.length){const nb=pitched.reduce((a,q)=>Math.abs(q.t-t)<Math.abs(a.t-t)?q:a);const hf=pitched.filter(q=>Math.abs(q.t-nb.t)<.03&&q.f>0).map(q=>q.f);if(hf.length&&Math.abs(f-hf[0])>4)f=hf[0]}
  out.push({s:hs,f,t,d:+Math.max(.06,h.d*(e.hs||1)).toFixed(4),v:h.v||.8,x:{...h.x}})}));out.sort((a,b)=>a.t-b.t||a.s-b.s);
 // a hammer-on, pull-off or slide needs its next note on the same string, right after it, on another fret (slides: both fretted)
 out.forEach(n=>{if(!(n.x.leg||n.x.sl))return;const nx=out.filter(q=>q.s===n.s&&q.t>n.t+EPS).sort((a,b)=>a.t-b.t)[0];if(!nx||nx.f===n.f||nx.t-(n.t+n.d)>.06||(n.x.sl&&(nx.f===0||n.f===0))){delete n.x.leg;delete n.x.sl}});return out}
/* ---------- public ---------- */
const pcKey=ps=>[...new Set(ps.map(mod))].sort((a,b)=>a-b).join(',');
/* the open chords a guitarist would play (low E → high e, null = not played), for chord riffs in open position (v76) */
const OPEN={maj:{0:[null,3,2,0,1,0],2:[null,null,0,2,3,2],4:[0,2,2,1,0,0],5:[null,null,3,2,1,1],7:[3,2,0,0,0,3],9:[null,0,2,2,2,0],10:[null,1,3,3,3,1],11:[null,2,4,4,4,2]},
 min:{9:[null,0,2,2,1,0],2:[null,null,0,2,3,1],4:[0,2,2,0,0,0],11:[null,2,4,4,3,2],6:[2,4,4,2,2,2],0:[null,3,5,5,4,3],7:[3,5,5,3,3,3]},
 '7':{0:[null,3,2,3,1,0],2:[null,null,0,2,1,2],4:[0,2,0,1,0,0],7:[3,2,0,0,0,1],9:[null,0,2,0,2,0],11:[null,2,1,2,0,2]},
 m7:{9:[null,0,2,0,1,0],2:[null,null,0,2,1,1],4:[0,2,0,0,3,0]},maj7:{0:[null,3,2,0,0,0],5:[null,null,3,2,1,0],2:[null,null,0,2,2,2],7:[3,2,0,0,0,2],9:[null,0,2,1,2,0]},
 sus2:{2:[null,null,0,2,3,0],9:[null,0,2,2,0,0]},sus4:{2:[null,null,0,2,3,3],9:[null,0,2,2,3,0],4:[0,2,2,2,0,0]},dim:{11:[null,2,3,4,3,null],2:[null,null,0,1,3,1],4:[0,1,2,0,null,null]}};
const QSET={maj:[0,4,7],min:[0,3,7],dim:[0,3,6],'7':[0,4,7,10],m7:[0,3,7,10],maj7:[0,4,7,11],sus2:[0,2,7],sus4:[0,5,7]};
/* which chord a set of notes is (root + quality), the bass as root when it can be */
function chordOf(ps){const pcs=[...new Set(ps.map(mod))],bs=mod(Math.min(...ps));let best=null;for(const r of pcs)for(const [q,iv] of Object.entries(QSET)){const want=iv.map(x=>mod(r+x));if(want.length!==pcs.length||!want.every(x=>pcs.includes(x)))continue;const sc=(r===bs?2:0)-iv.length*.1;if(!best||sc>best.sc)best={r,q,sc}}return best}
function motif(c){const E=eventsOf(c);if(!E)return null;const R=W.GuitarLabRiff,an=R?R.analyze(c):null;const K=an?{key:an.key,mode:an.mode}:{key:0,mode:'major'};
 const last=Math.max(...E.ev.map(e=>e.t)),barsN=Math.max(1,Math.ceil((last+.01)/E.bq)),all=E.ev.flatMap(e=>e.ps);
 /* the chord shapes you play: when a developed chord is one of them, your own shape is used (v76) */
 const bank=E.ev.filter(e=>e.ps.length>=3).map(e=>({key:pcKey(e.ps),bass:mod(Math.min(...e.ps)),ps:e.ps.slice(),src:e.src}));
 const chf=E.ev.filter(e=>e.ps.length>=3).flatMap(e=>(e.src||[]).map(n=>+n.f||0)),openPos=chf.length>0&&chf.reduce((a,b)=>a+b,0)/chf.length<=4.5&&chf.some(f=>f===0);
 return {...E,L:barsN*E.bq,bars:barsN,K,an,bank,openPos,mean:all.reduce((a,b)=>a+b,0)/all.length}}
const srcSig=(c,m)=>JSON.stringify((c.notes||[]).filter(n=>!isHit(n)).map(n=>[n.s,n.f,+(n.t-m.t0).toFixed(3)]).sort());
const pSig=notes=>JSON.stringify(notes.filter(q=>!isHit(q)).map(q=>[q.s,q.f,+q.t.toFixed(3)]).sort());
const sigOf=notes=>JSON.stringify(notes.map(q=>[q.s,q.f,+q.t.toFixed(3)]));
/* the last chord of an outro rings out, strummed (v91) */
function ringOut(notes,t){if(t==null)return notes;notes.forEach(n=>{if(n.t>=t-1e-3&&!(n.x&&(n.x.dead||n.x.perc)))n.x={...n.x,lr:true,strum:'down'}});return notes}
/* every option once, at the take asked for in o.takes ({id: v}); a take that repeats your riff or another card moves on to the next take (v75) */
function develop(c,o={}){const m=motif(c);if(!m)return null;const K=o.key!=null?{key:+o.key,mode:o.mode||m.K.mode}:m.K;m.takes=o.takes||{};cadence.bq=m.bq;cadence.ts=m.ts;
 const src=srcSig(c,m),seen=new Set(),items=[];
 for(const [g,id,n,gen] of OPTS){const v0=TK(m,id);for(let i=0;i<n;i++){const v=(v0+i)%n,x=gen(m,K,v);if(!x)continue;const notes=x.notes||ringOut(fret(x.ev,m,x.K||K),x.ring);if(!notes.length)continue;const sig=sigOf(notes);
   if(seen.has(g+sig)||(pSig(notes)===src&&g!=='section'))continue;seen.add(g+sig);const {ev,...rest}=x;items.push({...rest,group:g,len:x.len||m.L,includes:x.includes!=null?!!x.includes:g==='section'||g==='part',part:g==='part',notes,v,n,sig});break}}
 return {m,K,L:m.L,items}}
/* all the different takes of one option, in order (for ↻ Another): each {…item, v, sig} */
function takesOf(c,id,o={}){const m=motif(c);if(!m)return [];const K=o.key!=null?{key:+o.key,mode:o.mode||m.K.mode}:m.K;m.takes=o.takes||{};cadence.bq=m.bq;cadence.ts=m.ts;
 const ent=OPTS.find(x=>x[1]===id||(x[1]==='var-oct'&&/^var-oct/.test(id)));if(!ent)return [];const [g,,n,gen]=ent,src=srcSig(c,m),seen=new Set(),out=[];
 for(let v=0;v<n;v++){const x=gen(m,K,v);if(!x)continue;const notes=x.notes||ringOut(fret(x.ev,m,x.K||K),x.ring);if(!notes.length)continue;const sig=sigOf(notes);if(seen.has(sig)||(pSig(notes)===src&&g!=='section'))continue;seen.add(sig);const {ev,...rest}=x;out.push({...rest,group:g,len:x.len||m.L,includes:x.includes!=null?!!x.includes:g==='section'||g==='part',part:g==='part',notes,v,n,sig})}
 return out}
/* the riff + an item, as one creation (an answer or a variation goes after the riff; a section replaces it) */
function build(c,item,o={}){const m=o.m||motif(c);if(!m||!item)return null;const alone=!!o.alone,before=!!item.before&&!alone,riffOff=before?item.len:0,off=alone||item.includes||before?0:m.L;
 const mine=alone||item.includes?[]:(c.notes||[]).map(n=>({...n,t:+(n.t-m.t0+riffOff).toFixed(4)}));
 const add=item.notes.map((n,k)=>({id:'d'+Date.now().toString(36)+k,s:n.s,f:n.f,t:+(n.t+off).toFixed(4),d:n.d,v:n.v,x:{...n.x}}));const total=alone?item.len:(item.includes?0:m.L)+item.len;
 const own=(c.marks||[]).map(mk=>({...mk,t:+(mk.t-m.t0).toFixed(4)}));let marks;
 if(alone)marks=[{lane:'section',t:0,text:item.name}];
 /* the whole song (v91): its parts marked, your lyrics and chord names under every verse */
 else if(item.song)marks=(item.marks||[]).map(x=>({lane:'section',t:+x.t.toFixed(4),text:x.text})).concat(...(item.riffAt||[]).map(at=>own.filter(mk=>mk.lane!=='section'&&mk.t>=-1e-4&&mk.t<m.L-1e-4).map(mk=>({...mk,id:undefined,t:+(mk.t+at).toFixed(4)}))));
 else{marks=own.filter(mk=>mk.lane!=='chord'||item.includes===false||item.part).map(mk=>({...mk,t:+(mk.t+riffOff).toFixed(4)})).filter(mk=>mk.t<total);marks=marks.concat(item.includes?[{lane:'section',t:0,text:item.name}]:[{lane:'section',t:off,text:item.name}]);
  if(before&&!own.some(mk=>mk.lane==='section'&&Math.abs(mk.t)<1e-3))marks.push({lane:'section',t:+riffOff.toFixed(4),text:'Your riff'})}
 /* your percussion row goes where your riff goes */const rp=(c.perc||[]).map(h=>({...h,t:+(h.t-m.t0).toFixed(4)}));
 const perc=alone?[]:item.song?[].concat(...(item.riffAt||[]).map((at,i)=>rp.filter(h=>h.t>=-1e-4&&h.t<m.L-1e-4).map(h=>({...h,id:h.id+'s'+i,t:+(h.t+at).toFixed(4)})))):rp.map(h=>({...h,t:+(h.t+riffOff).toFixed(4)}));
 return {...JSON.parse(JSON.stringify(c)),id:undefined,name:String(o.name||`${c.name||'My riff'} · ${item.name.toLowerCase()}`).slice(0,80),notes:mine.concat(add),marks,perc,bars:Math.max(alone?0:+c.bars||0,Math.ceil(total/m.bq-1e-6))}}
/* pitch-only version for the Melody harmonizer: ev [{t,len,m}] in its key */
function developPitches(list,o){const K={key:mod(o.key),mode:o.mode==='minor'?'minor':'major'},bq=o.bar||4,ts=o.ts||[4,4];const ev=list.map(e=>({t:e.t,d:e.len,ps:[e.m],src:[{p:e.m,s:0,f:0,x:{}}]})).sort((a,b)=>a.t-b.t);if(ev.length<2)return [];
 const t0=ev[0].t;ev.forEach(e=>e.t-=t0);const last=Math.max(...ev.map(e=>e.t)),L=Math.max(1,Math.ceil((last+.01)/bq))*bq,m={ev,L,ts,bq,tune:STD,mean:ev.reduce((a,e)=>a+e.ps[0],0)/ev.length};cadence.bq=bq;cadence.ts=ts;
 const pick=(arr,ids)=>arr.filter(x=>ids.includes(x.id));
 return [...pick(answers(m,K),['ans-home','ans-short']),...pick(sections(m,K),['sec-period','sec-sentence','sec-build','sec-aaba'])].map(x=>({id:x.id,name:x.name,why:x.why,includes:/^sec/.test(x.id),len:x.len||L,ev:x.ev.map(e=>({t:+e.t.toFixed(4),len:+e.d.toFixed(4),m:e.ps[0]}))}))}
W.GuitarLabMotif={develop,takesOf,build,motif,developPitches,joinFill,_i:{toD,fromD,dia,dstep,walk,eventsOf}};
})();
