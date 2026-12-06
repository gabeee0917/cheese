/* ===== Riff tools (v65, 23 Nov 2026): turn a Riff Vault riff into a fingerpicked section, or build a progression around it =====
   One engine for two places:
   · Riff Vault → "Turn into…": chords fitted under the riff (four flavours, each chord with its reason), a mood (a picking
     pattern from GuitarLabPicking with the riff kept on top as the melody), hear it, save it as a new riff.
   · Progression generator → "Build around a riff": the same fitted chords become a progression you can play, swap and pick.
   Musical rules: a chord is chosen bar by bar for the notes that land on the beats and last longest; passing notes between
   the beats are allowed; strong-beat half-step clashes are not. Moves that mean something (5 → 1 home, 4 → 5 lift,
   ♭6 → ♭7 → 1, the borrowed minor 4) are preferred. Played twice, the first time ends open (a question) and the second
   comes home (the answer); played four times, the riff gets new chords on the repeats. */
(()=>{'use strict';const W=window;
const EPS=1e-6,mod=x=>((x%12)+12)%12,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),STD=[40,45,50,55,59,64];
const KN={major:['C','D♭','D','E♭','E','F','F♯','G','A♭','A','B♭','B'],minor:['C','C♯','D','E♭','E','F','F♯','G','G♯','A','B♭','B']};
const LET='CDEFGAB',NAT={C:0,D:2,E:4,F:5,G:7,A:9,B:11},STEP=[0,1,1,2,2,3,3,4,5,5,6,6],DEGN=['1','♭2','2','♭3','3','4','♯4','5','♭6','6','♭7','7'];
const Q={maj:['',[0,4,7]],min:['m',[0,3,7]],dim:['dim',[0,3,6]],sus2:['sus2',[0,2,7]],sus4:['sus4',[0,5,7]],'6':['6',[0,4,7,9]],m6:['m6',[0,3,7,9]],
 maj7:['maj7',[0,4,7,11]],m7:['m7',[0,3,7,10]],'7':['7',[0,4,7,10]],add9:['add9',[0,4,7,14]],madd9:['m(add9)',[0,3,7,14]],maj9:['maj9',[0,4,7,11,14]],m9:['m9',[0,3,7,10,14]]};
/* ---------- names ---------- */
function ivName(iv,q){return {0:'1',1:'♭9',2:q==='sus2'?'2':'9',3:'♭3',4:'3',5:q==='sus4'?'4':'11',6:'♯11',7:'5',8:'♭13',9:'6',10:'♭7',11:'7'}[mod(iv)]}
function keyName(key,mode){return KN[mode==='minor'?'minor':'major'][mod(key)]}
function spell(pc,key,mode){const kn=keyName(key,mode),L=LET.indexOf(kn[0]),rel=mod(pc-key),letter=LET[(L+STEP[rel])%7],acc=mod(pc-NAT[letter]+6)-6;
 return Math.abs(acc)>2?KN.major[mod(pc)]:letter+(acc===1?'♯':acc===-1?'♭':acc===2?'𝄪':acc===-2?'𝄫':'')}
function chordLabel(ch,key,mode){return spell(ch.r,key,mode)+Q[ch.q][0]+(ch.bass!=null&&ch.bass!==ch.r?'/'+spell(ch.bass,key,mode):'')}
function degLabel(ch,key){return DEGN[mod(ch.r-key)]+(ch.bass!=null&&ch.bass!==ch.r?'/'+DEGN[mod(ch.bass-key)]:'')}
/* ---------- reading a riff ---------- */
const KK={major:[6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88],minor:[6.33,2.68,3.52,5.38,2.6,3.53,2.54,4.75,3.98,2.69,3.34,3.17]};
function corr(a,b){const n=12,ma=a.reduce((x,y)=>x+y,0)/n,mb=b.reduce((x,y)=>x+y,0)/n;let num=0,da=0,db=0;for(let i=0;i<n;i++){num+=(a[i]-ma)*(b[i]-mb);da+=(a[i]-ma)**2;db+=(b[i]-mb)**2}return da&&db?num/Math.sqrt(da*db):0}
function parseMark(text){const F=W.GuitarLabVoicingFinder;if(!F||!F.parseChordSymbol)return null;let p;try{p=F.parseChordSymbol(String(text).trim())}catch(e){return null}
 if(!p||!p.ok)return null;let iv=Q[p.q]?Q[p.q][1]:null;const PQ=W.GuitarLabProgressions&&W.GuitarLabProgressions.qualities;if(!iv&&PQ&&PQ[p.q])iv=PQ[p.q][1];if(!iv)return null;
 return {r:mod(p.r),q:Q[p.q]?p.q:null,ivs:iv,pcs:[...new Set(iv.map(x=>mod(p.r+x)))],bass:p.bass!=null?mod(typeof p.bass==='object'?p.bass.pc:p.bass):null,text:String(text).trim()}}
/* name a struck shape: the chord whose notes it holds (only the 5th may be left out), fewest extra notes, the lowest note as root when it can be (v74) */
function nameShape(pcs,low){let best=null;for(const r of pcs){const I=new Set(pcs.map(p=>mod(p-r)));for(const [q,[,iv]] of Object.entries(Q)){const need=new Set(iv.map(x=>mod(x)));let miss=0,extra=0;need.forEach(x=>{if(!I.has(x))miss+=x===7?.5:2});I.forEach(x=>{if(!need.has(x))extra++});
  const sc=-miss-extra*2-(need.size-3)*.35+(r===low?1.5:0);if(!best||sc>best.sc)best={r,q,ivs:iv,sc}}}return best&&best.sc>-1.6?best:null}
function analyze(c){if(!c||!Array.isArray(c.notes))return null;const ts=Array.isArray(c.ts)&&c.ts.length===2?c.ts.map(Number):[4,4],bq=ts[0]*4/ts[1],capo=+c.capo||0,
  tune=(Array.isArray(c.tuning)&&c.tuning.length===6?c.tuning:STD).map(m=>m+capo);
 const notes=c.notes.filter(n=>n&&n.s>=0&&n.s<6&&!(n.x&&(n.x.dead||n.x.perc||n.x.harm))).map(n=>({t:+n.t,d:Math.max(.06,+n.d||.25),s:+n.s,f:+n.f,p:tune[+n.s]+(+n.f),orn:!!(n.x&&(n.x.leg||n.x.sl)&&(+n.d||.25)<=.5)})).sort((a,b)=>a.t-b.t||b.p-a.p);/* orn: a quick note hammered or slid into the next one (it decorates, the next note counts) */
 if(!notes.length)return null;const t0=Math.floor((notes[0].t+EPS)/bq)*bq;notes.forEach(n=>{n.t-=t0});
 const on=new Map();notes.forEach(n=>{const k=Math.round(n.t*1000);const o=on.get(k);if(!o||n.p>o.p)on.set(k,n)});notes.forEach(n=>{n.top=on.get(Math.round(n.t*1000))===n});
 const last=Math.max(...notes.map(n=>n.t)),bars=Math.max(1,Math.ceil((last+.01)/bq)),len=bars*bq;
 const marks=(c.marks||[]).filter(m=>m&&m.lane==='chord'&&m.text&&m.t>=t0-EPS&&m.t<t0+len-EPS).map(m=>({t:m.t-t0,ch:parseMark(m.text)})).filter(m=>m.ch).sort((a,b)=>a.t-b.t);
 // key: a duration- and beat-weighted pitch profile against the major and minor key profiles; first and last notes count extra
 const h=Array(12).fill(0);notes.forEach((n,i)=>{const pos=n.t%bq,w=clamp(n.d,.25,2)*(pos<.02?1.5:Math.abs(pos-Math.round(pos))<.02?1.15:.8)*(n.top?1:.7)*(i===0||Math.abs(n.t-last)<.02?1.5:1);h[mod(n.p)]+=w});
 marks.forEach(m=>m.ch.pcs.forEach((pc,i)=>{h[pc]+=i===0?1.2:.6}));
 // notes struck together as a chord count like a chord name: the root gets weight (more when it is the lowest note), and the first and last chords count toward home (v74)
 const grp=new Map();notes.forEach(n=>{const k=Math.round(n.t*1000);if(!grp.has(k))grp.set(k,[]);grp.get(k).push(n)});const chs=[];
 for(const g of grp.values()){const pcs=[...new Set(g.map(n=>mod(n.p)))];if(pcs.length<3)continue;const low=mod(Math.min(...g.map(n=>n.p)));let best=null;
  for(const r of pcs){const has=x=>pcs.includes(mod(r+x));if(!(has(4)||has(3)))continue;const sc=2+(has(7)?1.5:0)+(r===low?1.2:0)-pcs.filter(pc=>![0,2,3,4,5,7,9,10,11].includes(mod(pc-r))).length*.8-(has(6)&&!has(7)?.6:0);if(!best||sc>best.sc)best={r,sc}}
  if(best&&best.sc>=3){const down=g[0].t%bq<.02,w=clamp(Math.max(...g.map(n=>n.d)),.25,2)*(down?1.5:1),nm=nameShape(pcs,low);g.forEach(n=>{n.chord=true});chs.push({t:g[0].t,r:best.r,w,down,nm,low});h[best.r]+=1.2*w}}
 chs.sort((a,b)=>a.t-b.t);
 // which note feels like home: the notes on the downbeats and the longest ones, the first and the last
 const home=Array(12).fill(0);let hT=0;notes.forEach((n,i)=>{const down=n.t%bq<.02,w=(down?1.5:0)+(n.d>=1.5?n.d*.6:0)+(i===0?.5:0)+(Math.abs(n.t-last)<.02?.8:0);home[mod(n.p)]+=w;hT+=w});chs.forEach((c,i)=>{const w=(c.down?1.5:.6)+(i===0?.5:0)+(i===chs.length-1?.8:0);home[c.r]+=w;hT+=w});
 const keys=[];for(let k=0;k<12;k++)for(const md of ['major','minor']){const prof=KK[md].map((_,i)=>KK[md][mod(i-k)]);const tri=[k,mod(k+(md==='major'?4:3)),mod(k+7)];let cv=0,cT=0;notes.forEach(n=>{const pos=n.t%bq,w=clamp(n.d,.25,2)*(pos<.02?1.6:Math.abs(pos-Math.round(pos))<.02?1:.6)*(n.top?1:.7);cT+=w;if(tri.includes(mod(n.p)))cv+=w});
  let sc=corr(h,prof)+(hT?.3*home[k]/hT:0)+(cT?.5*cv/cT:0)+(md==='major'?.02:0);const tops=notes.filter(n=>n.top);
  if(mod(tops.at(-1).p-k)===0)sc+=.08;if(mod(tops[0].p-k)===0)sc+=.03;if(marks.length&&marks.at(-1).ch.r===k)sc+=.06;if(marks.length&&marks[0].ch.r===k)sc+=.04;if(chs.length&&chs.at(-1).r===k)sc+=.06;if(chs.length&&chs[0].r===k)sc+=.04;keys.push({key:k,mode:md,score:sc})}
 keys.sort((a,b)=>b.score-a.score);
 // no chord names on the tab, but you strum or pick chords: those become "Your chords" (v74)
 let shapeMarks=false;if(!marks.length){const named=chs.filter(c=>c.nm);const ms=[];named.forEach(c=>{const bass=c.low!==c.nm.r?c.low:null,k=c.nm.r+'|'+c.nm.q+'|'+bass;if(ms.length&&ms.at(-1).k===k)return;
   const iv=Q[c.nm.q][1];ms.push({k,t:ms.length?c.t:(c.t<bq/2?0:c.t),ch:{r:c.nm.r,q:c.nm.q,ivs:iv,pcs:[...new Set(iv.map(x=>mod(c.nm.r+x)))],bass,text:''}})});
  if(named.length>=1&&ms.length){if(ms[0].t>0)ms[0].t=0;const K0=keys[0];ms.forEach(m=>{m.ch.text=chordLabel(m.ch,K0.key,K0.mode)});marks.push(...ms.map(({k,...m})=>m));shapeMarks=true}}
 return {shapeMarks,notes,bars,bq,len,ts,bpm:clamp(Math.round(+c.bpm||90),30,260),tuning:(Array.isArray(c.tuning)&&c.tuning.length===6?c.tuning:STD).slice(),tuningName:c.tuningName||'Standard',capo,tone:c.tone,name:String(c.name||'My riff'),
  key:keys[0].key,mode:keys[0].mode,keys:keys.slice(0,4),marks,t0}}
/* ---------- the chords each flavour may use (degree in semitones above the key, quality, bass on the 1 for the drone) ---------- */
const C=(deg,q,o={})=>({deg,q,...o});
const POOL={
 major:{simple:[C(0,'maj'),C(2,'min'),C(4,'min'),C(5,'maj'),C(7,'maj'),C(9,'min')],
  colour:[C(0,'maj7'),C(0,'add9'),C(0,'6'),C(0,'maj'),C(2,'m7'),C(2,'m9'),C(4,'m7'),C(5,'maj7'),C(5,'add9'),C(5,'maj'),C(7,'7'),C(7,'sus4'),C(7,'maj'),C(9,'m7'),C(9,'min'),C(2,'min')],
  moody:[C(0,'maj'),C(2,'min'),C(4,'min'),C(5,'maj'),C(5,'min',{bor:1}),C(7,'maj'),C(9,'min'),C(8,'maj',{bor:1}),C(10,'maj',{bor:1}),C(3,'maj',{bor:1}),C(9,'m7'),C(4,'m7')],
  drone:[C(0,'add9'),C(0,'maj7'),C(0,'sus2'),C(0,'sus4'),C(5,'maj',{pedal:1}),C(5,'add9',{pedal:1}),C(7,'maj',{pedal:1}),C(2,'min',{pedal:1}),C(9,'min',{pedal:1}),C(10,'maj',{pedal:1,bor:1})]},
 minor:{simple:[C(0,'min'),C(3,'maj'),C(5,'min'),C(7,'min'),C(7,'maj'),C(8,'maj'),C(10,'maj')],
  colour:[C(0,'m7'),C(0,'madd9'),C(0,'m9'),C(0,'min'),C(3,'maj7'),C(3,'maj'),C(5,'m7'),C(5,'min'),C(7,'7'),C(7,'sus4'),C(8,'maj7'),C(8,'maj'),C(10,'maj'),C(10,'6'),C(7,'min')],
  moody:[C(0,'min'),C(3,'maj'),C(5,'min'),C(5,'maj',{bor:1}),C(7,'maj'),C(7,'min'),C(8,'maj'),C(10,'maj'),C(1,'maj',{bor:1}),C(0,'m6',{bor:1}),C(8,'maj7')],
  drone:[C(0,'madd9'),C(0,'m7'),C(0,'sus2'),C(0,'sus4'),C(3,'maj',{pedal:1}),C(5,'min',{pedal:1}),C(8,'maj',{pedal:1}),C(10,'maj',{pedal:1}),C(7,'min',{pedal:1}),C(5,'maj',{pedal:1,bor:1})]}};
const FLAVOURS=[{id:'simple',name:'Simple',why:'Plain chords from the key with strong moves home.'},
 {id:'colour',name:'Colourful',why:'Sevenths, add9 and sus chords that take in more of your notes.'},
 {id:'moody',name:'Moody',why:'Leans on the minor chords and borrows a darker one where your notes allow.'},
 {id:'drone',name:'Over a drone',why:'The 1 stays in the bass while the chords change above it: made for fingerpicking.'}];
function absChord(c,key){const ivs=Q[c.q][1],r=mod(key+c.deg);return {deg:c.deg,q:c.q,r,ivs,pcs:[...new Set(ivs.map(x=>mod(r+x)))],bass:c.pedal?mod(key):null,bor:!!c.bor,pedal:!!c.pedal}}
/* ---------- how well a chord holds one bar of the riff ---------- */
function weightOf(n,t0,bq,ts){const pos=n.t-t0,beat=ts[1]===8&&ts[0]%3===0?1.5:4/ts[1];const down=Math.abs(pos)<.02,onB=Math.abs(pos/beat-Math.round(pos/beat))<.02,half=ts[0]%2===0&&Math.abs(pos-bq/2)<.02;
 return {met:down?1.7:half?1.3:onB?1.1:Math.abs(pos*2-Math.round(pos*2))<.02?.8:.6,w:(down?1.7:half?1.3:onB?1.1:Math.abs(pos*2-Math.round(pos*2))<.02?.8:.6)*clamp(n.d,.25,2)*(n.top?1.2:.7)}}
function segNotes(an,t0,t1){const own=an.notes.filter(n=>n.t>=t0-EPS&&n.t<t1-EPS),held=an.notes.filter(n=>n.t<t0-EPS&&n.t+n.d>t0+.05).map(n=>({...n,t:t0,d:Math.min(n.d-(t0-n.t),t1-t0),held:true}));return own.concat(held)}
function fitOf(ch,ns,t0,bq,ts){if(!ns.length)return {fit:0,colour:0,held:[],out:[]};let sum=0,tot=0,colour=0;const held=[],out=[];
 ns.forEach(n=>{const {met,w:w0}=weightOf(n,t0,bq,ts),w=w0*(n.held?.6:1)*(n.orn?.35:1)*(n.chord?2:1),pc=mod(n.p);tot+=w;const iv=mod(pc-ch.r),inC=ch.pcs.includes(pc);
  if(inC){const core=[0,3,4,7].includes(iv)||(ch.q==='sus2'&&iv===2)||(ch.q==='sus4'&&iv===5);sum+=w*(core?1:.88);if(!core)colour+=w;if(met>=1.1||n.d>=.75)held.push({pc,iv})}
  else{const clash=ch.pcs.some(x=>Math.abs(mod(pc-x+6)-6)===1);if(met>=1.1&&n.d>.3)sum-=w*(clash?1.5:1.05);else if(met>=1.1)sum-=w*(clash?.7:.4);else sum-=w*(n.d>.6?.55:.15);if(met>=1.1)out.push(pc)}
  if(ch.bass!=null&&met>=1.7&&mod(pc-ch.bass)===1)sum-=w*.6});
 return {fit:sum/Math.max(tot,EPS),colour:colour/Math.max(tot,EPS),held,out}}
/* ---------- moves that mean something ---------- */
function moveScore(a,b,mode){if(!a)return 0;if(a.deg===b.deg&&a.q===b.q&&a.bass===b.bass)return -.75;if(a.deg===b.deg)return -.2;const iv=mod(b.deg-a.deg);let s=0;
 if(iv===5)s+=.45;else if(iv===7)s+=.15;else if(iv===2||iv===10)s+=.15;else if(iv===6)s-=.55;
 const M=(x,y)=>a.deg===x&&b.deg===y;
 if(mode==='major'){if(M(7,0))s+=.9;if(M(5,7)||M(2,7))s+=.45;if(M(5,0))s+=.35;if(M(8,10))s+=.6;if(M(10,0))s+=.55;if(M(7,9))s+=.3;if(M(9,5)||M(0,5)||M(0,9))s+=.25;if(M(4,9))s+=.3;if(M(7,5))s-=.1}
 else{if(M(7,0))s+=.8+(a.q==='maj'||a.q==='7'?.2:0);if(M(8,10)||M(10,0))s+=.55;if(M(5,7)||M(8,7))s+=.4;if(M(3,8)||M(0,8)||M(10,3))s+=.25;if(M(1,0))s+=.45}
 if(a.deg===5&&b.deg===5&&a.q==='maj'&&b.q==='min')s+=.9;return s}
function moveWhy(a,b,mode,L){if(!a||!b)return '';const M=(x,y)=>a.deg===x&&b.deg===y;
 if(M(7,0))return `${L(a)} → ${L(b)}: 5 to 1, the strongest way home`;if(a.deg===5&&b.deg===5&&a.q==='maj'&&b.q==='min')return `${L(a)} → ${L(b)}: the borrowed minor 4 darkens the way back`;
 if(M(8,10))return `${L(a)} → ${L(b)}: ♭6 to ♭7, the heroic lift`;if(M(10,0))return `${L(a)} → ${L(b)}: ♭7 to 1, a rock-and-folk way home`;if(M(5,0))return `${L(a)} → ${L(b)}: 4 to 1, the soft “amen” home`;
 if(mode==='major'&&M(7,9))return `${L(a)} → ${L(b)}: 5 to 6, it promises home and turns away`;if(M(5,7)||M(2,7))return `${L(a)} → ${L(b)}: up to the 5, which wants to go home`;if(M(1,0))return `${L(a)} → ${L(b)}: the ♭2 slides down home, dark and Spanish`;return ''}
/* ---------- fitting: bar by bar, the best path (Viterbi) through the flavour's chords, one pass at a time ---------- */
const PLANS={1:['home'],2:['question','home'],4:['away','question','away','home']};
function fit(an,flavour,o={}){const key=o.key!=null?mod(o.key):an.key,mode=o.mode||an.mode,passes=[1,2,4].includes(+o.passes)?+o.passes:1,plan=PLANS[passes],L=ch=>chordLabel(ch,key,mode);
 const segs=[];for(let b=0;b<an.bars;b++){const t0=b*an.bq,t1=t0+an.bq;segs.push({t0,t1,ns:segNotes(an,t0,t1)})}
 if(flavour==='yours'){if(!an.marks.length)return null;const marks=an.marks,chs=[];for(let p=0;p<passes;p++)marks.forEach((m,i)=>{const t1=i+1<marks.length?marks[i+1].t:an.len,c=m.ch;
   chs.push({deg:mod(c.r-key),q:c.q||'maj',r:c.r,pcs:c.pcs,ivs:c.ivs,bass:c.bass,label:m.ch.text,deglabel:DEGN[mod(c.r-key)],len:t1-m.t,t:p*an.len+m.t,pass:p,why:''})});
  return {flavour:'yours',name:an.shapeMarks?'The chords you play':'Your chords',why:an.shapeMarks?'The chords your shapes spell ('+[...new Set(marks.map(m=>m.ch.text))].join(', ')+').':'The chord names already on your tab.',key,mode,passes,chords:chs,len:an.len*passes}}
 const pool=POOL[mode][flavour]||POOL[mode].simple,cands=pool.filter(c=>Q[c.q]).map(c=>absChord(c,key)),out=[];let prevLast=null;const memo=new Map();
 const F=(ci,si)=>{const k=ci+'|'+si;if(!memo.has(k))memo.set(k,fitOf(cands[ci],segs[si].ns,segs[si].t0,an.bq,an.ts));return memo.get(k)};
 for(let p=0;p<passes;p++){const role=plan[p],N=segs.length,prevPass=p>0?out.slice((p-1)*N,p*N):null;
  const local=(ci,si)=>{const c=cands[ci],f=F(ci,si);let s=f.fit*3.2;
   if(flavour==='colour')s+=f.colour*.9+(c.ivs.length>3?.08:0);if(flavour==='moody'){if(c.q==='min'||c.q==='m7')s+=.12;if(c.bor)s+=f.fit>.55?.18:-.1}if(flavour==='drone'&&c.bor)s-=.05;
   if(p===0&&si===0)s+=c.deg===0?1:(flavour==='moody'&&mode==='major'&&c.deg===9?.5:0);
   if(si===N-1){if(role==='home')s+=c.deg===0?1.7:-.2;else if(role==='question')s+=c.deg===7?1.1:c.deg===5?.65:c.deg===0?-.6:0;else s+=c.deg===0?-.3:0}
   if(si===N-2&&role==='home'&&N>1)s+=c.deg===7?.35:c.deg===5?.3:c.deg===10?.25:0;
   if(prevPass&&si<N-1&&prevPass[si].ci===ci)s-=passes===4?.4:.15;return s};
  let V=cands.map((_,ci)=>({s:local(ci,0)+(prevLast?moveScore(prevLast,cands[ci],mode):0),from:-1}));const back=[V];
  for(let si=1;si<N;si++){const nv=cands.map((c,ci)=>{let best=-1e9,arg=0;V.forEach((v,pj)=>{const sc=v.s+moveScore(cands[pj],c,mode);if(sc>best){best=sc;arg=pj}});return {s:best+local(ci,si),from:arg}});V=nv;back.push(V)}
  let ci=V.reduce((bi,v,i)=>v.s>V[bi].s?i:bi,0);const path=[];for(let si=N-1;si>=0;si--){path.unshift(ci);ci=back[si][ci].from}
  path.forEach((ci,si)=>out.push({ci,si,p}));prevLast=cands[path.at(-1)]}
 const chords=out.map((x,k)=>{const c=cands[x.ci],f=F(x.ci,x.si),prev=k?cands[out[k-1].ci]:null,ch={...c,label:chordLabel(c,key,mode),deglabel:degLabel(c,key),len:an.bq,t:k*an.bq,pass:x.p,bar:x.si+1};
  const held=[...new Map(f.held.map(h=>[h.pc,h])).values()].slice(0,3);
  ch.why=held.length?`your ${held.map(h=>spell(h.pc,key,mode)).join(', ')} ${held.length>1?'are':'is'} its ${held.map(h=>ivName(h.iv,c.q)).join(', ')}`:(segs[x.si].ns.length?'it carries the bar under your passing notes':'a rest in your riff: the chord takes the bar');
  if(c.pedal)ch.why+=' · the 1 stays in the bass';const mv=moveWhy(prev,c,mode,L);if(mv)ch.move=mv;return ch});
 // drop a needless repeat on a held bar so a chord that lasts two bars reads as one longer chord
 const merged=[];chords.forEach(c=>{const p=merged.at(-1);if(p&&p.r===c.r&&p.q===c.q&&p.bass===c.bass&&p.pass===c.pass&&p.len<an.bq*2-EPS){p.len+=c.len;return}merged.push({...c})});
 const fl=FLAVOURS.find(f=>f.id===flavour)||FLAVOURS[0];
 return {flavour:fl.id,name:fl.name,why:fl.why,key,mode,passes,chords:merged,perBar:chords,len:an.len*passes}}
function fits(an,o={}){const list=[];if(an.marks.length){const y=fit(an,'yours',o);if(y)list.push(y)}FLAVOURS.forEach(f=>{const r=fit(an,f.id,o);if(r)list.push(r)});
 // two flavours that came out the same: keep the first
 return list.filter((r,i)=>list.findIndex(x=>x.chords.map(c=>c.label+c.len).join()===r.chords.map(c=>c.label+c.len).join())===i)}
/* ---------- moods: a picking pattern with the riff on top ---------- */
const MOODS=[{id:'warm',name:'Warm & rolling',pattern:'travis'},{id:'flow',name:'Flowing',pattern:'cascade'},{id:'hyp',name:'Hypnotic',pattern:'claw'},
 {id:'tender',name:'Tender',pattern:'brush'},{id:'float',name:'Floating',pattern:'bossa'},{id:'sigh',name:'Sighing',pattern:'falling'},
 {id:'waltz',name:'Waltzing',pattern:'arch34',meter:3},{id:'rock68',name:'Rocking (6/8)',pattern:'ballad68',meter:6},{id:'wave',name:'A gentle wave',pattern:'updown'},{id:'shimmer',name:'Shimmering',pattern:'rise16'}];
function moodsFor(an){const PK=W.GuitarLabPicking;const pats=PK?PK.patterns:[];const meter=an?an.ts[0]:4;const list=MOODS.map(m=>({...m,pat:pats.find(p=>p.id===m.pattern)})).filter(m=>m.pat);
 const native=list.filter(m=>m.pat.meter[0]===meter&&m.pat.meter[1]===(an?an.ts[1]:4));const rest=list.filter(m=>!native.includes(m)&&!m.meter);return (native.length?native:[]).concat(rest).slice(0,6)}
/* ---------- the arrangement: riff (repeated) on top, picking underneath ---------- */
function repeatRiff(an,passes){const out=[];for(let p=0;p<passes;p++)an.notes.forEach(n=>out.push({...n,t:n.t+p*an.len}));return out}
function arrange(an,f,o={}){const PK=W.GuitarLabPicking;if(!PK||!an||!f||!f.chords.length)return null;const passes=f.passes||1,total=f.chords.reduce((a,c)=>a+c.len,0),reps=Math.max(passes,Math.ceil((total-EPS)/an.len));
 const riff=repeatRiff(an,reps).filter(n=>n.t<total-EPS),chords=f.chords.map(c=>({r:c.r,pcs:c.pcs,bass:c.bass,label:c.label,len:c.len})),pattern=o.pattern||'travis',strum=pattern==='strum';
 const res=PK.perform({chords,key:f.key,mode:f.mode,bpm:o.bpm||an.bpm,ts:an.ts,melody:riff.map(n=>({t:n.t,d:n.d,s:n.s,f:n.f})),tuning:an.tuning,capo:an.capo,pattern:strum?'brush':pattern,
  loop:false,passes:1,ending:o.ending!==false,endOn:o.ending===false?'here':undefined,sig:'riff:'+an.name});if(!res)return null;
 let acc=res.notes.map((n,k)=>({id:'ra'+k,s:n.s,f:n.f,t:n.t,d:n.d,v:+(n.v*.92).toFixed(3),x:{...n.x}}));
 const sounding=tt=>riff.filter(m=>m.t<=tt+EPS&&m.t+m.d>tt+EPS),pitch=n=>an.tuning[n.s]+an.capo+n.f;
 acc=acc.filter(n=>{const S=sounding(n.t);return !S.length||!S.some(m=>m.s===n.s)&&pitch(n)<=Math.max(...S.map(pitch))});
 if(strum){acc=[];let t=0;f.chords.forEach((c,i)=>{const fr=(res.voicings[i]||{}).frets||[];const own=new Set(riff.filter(n=>n.t<t+c.len-EPS&&n.t+n.d>t+EPS).map(n=>n.s)),top=Math.min(...riff.filter(n=>n.t<t+c.len-EPS&&n.t+n.d>t+EPS).map(n=>an.tuning[n.s]+an.capo+n.f),Infinity);
  fr.forEach((fv,s)=>{if(fv==null||own.has(s)||an.tuning[s]+an.capo+fv>=top)return;acc.push({id:'rs'+i+'_'+s,s,f:fv,t,d:c.len,v:.42,x:{strum:'down'}})});t+=c.len})}
 const mel=riff.map((n,k)=>({id:'rm'+k,s:n.s,f:n.f,t:+n.t.toFixed(4),d:n.d,v:.86,x:{}}));
 return {res,notes:mel.concat(acc),marks:res.marks,end:res.end,bars:Math.max(res.bars,Math.ceil((total-EPS)/an.bq)),tone:o.tone||(strum?an.tone:res.tone)}}
function creationOf(an,f,arr,o={}){return {name:String(o.name||`${an.name} · ${o.moodName||'fingerpicked'}`).slice(0,80),bpm:o.bpm||an.bpm,ts:an.ts.slice(),tuning:an.tuning.slice(),tuningName:an.tuningName,capo:an.capo,tone:arr.tone||'clean',bars:arr.bars,
 notes:arr.notes,marks:arr.marks.map(m=>({...m})).concat([{lane:'section',t:0,text:String(o.section||'').slice(0,200)}].filter(m=>m.text))}}
/* keep the source riff's own effects (bends, slides, hammer-ons) when it plays on top */
function withEffects(c0,an,cr){const src=(c0.notes||[]).filter(n=>n&&!(n.x&&(n.x.dead||n.x.perc||n.x.harm)));cr.notes.forEach(n=>{if(!/^rm/.test(n.id))return;const t=n.t%an.len,m=src.find(x=>x.s===n.s&&x.f===n.f&&Math.abs((x.t-an.t0)-t)<1e-3);if(m){n.x={...(m.x||{})};if(m.v)n.v=clamp(+m.v,.5,1)}});return cr}
/* ---------- the panel (Riff Vault: mode 'vault' · Progression generator: mode 'gen') ---------- */
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
const btn=(txt,cls,fn,title)=>{const b=el('button',cls||'btn small',txt);b.type='button';if(title)b.title=title;b.addEventListener('click',fn);return b};
const VLT=()=>W.GuitarLabVault||null,PASSN={1:'Once',2:'Twice',4:'Four times'},PASSW={1:'as long as your riff',2:'the first time asks, the second answers',4:'a full section: new chords on the repeats'};
function sigOf(c){return c?JSON.stringify([c.notes.map(n=>[n.t,n.s,n.f,n.d]),c.ts,c.bpm,c.tuning,c.capo,(c.marks||[]).filter(m=>m.lane==='chord').map(m=>[m.t,m.text])]):''}
/* chains outlive one panel (you open a saved chain, then come back to the riff): kept per riff for this visit */
const CHAINS={};
function panel(host,o={}){let hearNew=true;try{hearNew=localStorage.getItem('guitarlab-riff-hear')!=='all'}catch(e){}
 const S={hearNew,tab:o.tab||'answer',mode:o.mode||'vault',riffId:o.riffId||null,c:null,sig:'',an:null,key:null,kmode:null,passes:null,fi:0,mood:null,playing:false,list:[]};
 const root=el('div','rtPanel');host.replaceChildren(root);
 const say=m=>{st.textContent=m||'';if(o.status)o.status(m)};
 const stop=()=>{S.tok=(S.tok||0)+1;if(S.playing){try{VLT()&&VLT().stopExt()}catch(e){}}S.playing=false;S.pk=null;S.pc=-1;sync()};
 function load(){let c=o.riff?o.riff(S.riffId):null;if(c&&S.build&&W.GuitarLabMotif){try{const D=W.GuitarLabMotif,r=D.develop(c),it=r&&r.items.find(i=>i.id===S.build);if(it)c=D.build(c,it,{m:r.m})}catch(e){}}const sg=sigOf(c)+'|'+(S.build||'');if(sg===S.sig&&S.an)return !!S.an;S.c=c;S.sig=sg;S.an=c?analyze(c):null;if(!S.an)return false;
  if(S.key==null||!o.keepKey){S.key=S.an.key;S.kmode=S.an.mode}S.an.build=S.build||'';if(S.passes==null)S.passes=S.build?1:S.an.bars<=2?2:S.an.bars<=4?2:1;S.list=fits(S.an,{key:S.key,mode:S.kmode,passes:S.passes});S.fi=Math.min(S.fi,S.list.length-1);
  if(!S.mood){const ms=moodsFor(S.an);S.mood=ms[0]?ms[0].id:'warm'}return true}
 function refit(){S.list=fits(S.an,{key:S.key,mode:S.kmode,passes:S.passes});S.fi=Math.min(S.fi,Math.max(0,S.list.length-1));draw()}
 const cur=()=>S.list[S.fi]||null,mood=()=>moodsFor(S.an).find(m=>m.id===S.mood)||moodsFor(S.an)[0];
 function build(f,m){const arr=arrange(S.an,f,{pattern:m?m.pattern:(o.pattern?o.pattern():'strum')});if(!arr)return null;const PKp=W.GuitarLabPicking&&m?W.GuitarLabPicking.pattern(m.pattern):null;
  const cr=creationOf(S.an,f,arr,{moodName:m?m.name:'with chords',section:m?`${m.name}${PKp?' ('+PKp.name+')':''} · ${f.name} chords in ${keyName(f.key,f.kmode||f.mode)} ${f.mode} · ${PASSN[f.passes]} through “${S.an.name}”`:''});return withEffects(S.c,S.an,cr)}
 // ▶ on a button: the same button stops it; any other button switches straight to its own sound. Everything else on the page stops first.
 function press(k,f,m,label){if(S.playing&&S.pk===k){stop();say('Stopped.');return}hear(f,m,label,k)}
 async function hear(f,m,label,k){if(o.stopOthers)try{o.stopOthers()}catch(e){}stop();const V=VLT();if(!V||!V.playExt){say('The guitar engine isn’t ready yet.');return}const cr=build(f,m);if(!cr){say('Nothing to play yet.');return}
  const tok=S.tok,fi=S.list.indexOf(f),starts=f.chords.map(c=>c.t);S.playing=true;S.pk=k;S.pf=fi;S.pc=-1;sync();
  const under=m?`${m.name} picking (${(W.GuitarLabPicking&&W.GuitarLabPicking.pattern(m.pattern)||{}).name||m.pattern})`:(o.pattern&&o.pattern()!=='strum'?`${(W.GuitarLabPicking&&W.GuitarLabPicking.pattern(o.pattern())||{}).name||'picking'} (your Play it as choice)`:'soft strummed chords');
  say(`Playing your riff on top, with ${under} underneath, over the ${f.name.toLowerCase()} chords: ${f.chords.map(c=>c.label).join(' · ')}. The chord you’re hearing is lit up.`);
  const ok=await V.playExt(cr,{onEnd:()=>{if(tok!==S.tok)return;S.playing=false;S.pk=null;S.pc=-1;sync();say('Done. ▶ another one to compare, or '+(S.mode==='vault'?'save the one you like.':'Use the one you like.'))},onError:e=>say(e),
   onPos:q=>{if(tok!==S.tok)return;let i=0;starts.forEach((t,j)=>{if(q>=t-1e-6)i=j});if(i!==S.pc){S.pc=i;lightChord()}}});if(!ok&&tok===S.tok){S.playing=false;S.pk=null;sync()}}
 function lightChord(){root.querySelectorAll('.rtCh span').forEach(sp=>sp.classList.toggle('on',S.playing&&+sp.dataset.f===S.pf&&+sp.dataset.c===S.pc))}
 // layout
 const head=el('div','rtHead'),ttl=el('div','rtTtl');ttl.append(el('b',null,S.mode==='vault'?'Turn this riff into…':'Build a progression around a riff'),el('span',null,S.mode==='vault'?'An answer to it, a variation of it, a whole section grown from it, the other parts of a song, or a fingerpicked part. Your riff only changes when you add something (and ↶ Undo takes it back).':'Pick a riff from your Riff Vault: chords are fitted to its notes, bar by bar, with the reason for each.'));head.append(ttl);
 if(o.close)head.append(btn('×','rtX',()=>{stop();o.close()},'Close'));root.append(head);
 const pickRow=el('div','rtRow');const body=el('div','rtBody'),st=el('p','rtStatus');st.setAttribute('aria-live','polite');root.append(pickRow,body,st);
 if(S.mode==='gen'){const lb=el('label','rtField');lb.append(el('span',null,'Riff'));const sel=el('select');sel.id='rtRiffSel';const fill=()=>{const V=VLT(),l=V&&V.list?V.list():[];sel.replaceChildren(new Option(l.length?'Choose a riff from your Riff Vault…':'Your Riff Vault is empty: write a riff there first',''));l.forEach(c=>sel.append(new Option(`${c.name} (${c.notes} notes)`,c.id)));if(S.riffId)sel.value=S.riffId};
  fill();sel.addEventListener('focus',fill);sel.addEventListener('pointerdown',fill);sel.addEventListener('change',()=>{stop();S.riffId=sel.value||null;S.sig='';S.key=null;S.passes=null;S.fi=0;draw()});lb.append(sel);pickRow.append(lb);S.sel=sel;S.fill=fill;
  const bl=el('label','rtField');bl.append(el('span',null,'Build on'));const bs=el('select');bs.id='rtBuildSel';[['','Just your riff'],['ans-home','Your riff + its answer (comes home)'],['ans-short','Your riff + a short reply'],['sec-period','Question & answer (2× as long)'],['sec-sentence','A sentence (4× as long)'],['sec-aaba','A A B A (4× as long)'],['sec-build','A build-up (4× as long)']].forEach(([v,t])=>bs.append(new Option(t,v)));
  bs.title='Grow your riff first (from Answer it / Build a section in the Riff Vault), then fit chords to all of it';bs.addEventListener('change',()=>{stop();S.build=bs.value;S.sig='';S.passes=null;S.fi=0;draw()});bl.append(bs);pickRow.append(bl)}
 /* ---- Answer it / Vary it / Build a section ---- */
 const TABW=()=>({answer:`Ideas to play right after your riff. ▶ plays ${S.hearNew?'just the idea':'your riff, then the idea'}.`,vary:`Your riff, changed a little. ▶ plays ${S.hearNew?'just the variation':'yours, then the variation'}.`,section:`Longer parts grown from your riff (it’s inside them). ▶ plays ${S.hearNew?'what comes after your riff':'the whole part'}.`,mood:`Your riff moved to another key or turned into another mode: each card says which notes change and why it feels different. ▶ plays ${S.hearNew?'just the new version':'yours, then the new version'}.`,part:`A second voice your guitar plays with the riff, on free strings next to it: a harmony, a thumb bass or an open-string drone. Your riff stays exactly as it is. ▶ plays them together.`,song:`The other parts of a song, made from your riff: an intro to put before it, then a pre-chorus, a chorus, a bridge and an outro to put after it. The whole song puts them together with your riff as the verse. ▶ plays ${S.hearNew?'just the new part':'it with your riff'}.`});
 /* ▶ can skip your riff: play only what each idea adds (sec-b has no riff in it, so it always plays whole) */
 const skipFrom=(item,m)=>!S.hearNew||item.id==='sec-b'||item.id==='sec-fill'||item.part||item.song||item.before?0:m.L;/* the fill sits at the end of the first time through, so it plays whole (v94) *//* an intro goes before your riff; the whole song plays whole (v91) *//* a part plays with the riff, so ▶ always plays them together */
 function newPart(cr,from,total,m){if(!cr||!from)return cr;const E=1e-4,sh=t=>+(t-from).toFixed(4);return {...cr,notes:cr.notes.filter(n=>n.t>=from-E).map(n=>({...n,t:sh(n.t)})),marks:(cr.marks||[]).filter(mk=>mk.t>=from-E).map(mk=>({...mk,t:sh(mk.t)})),bars:Math.max(1,Math.round((total-from)/m.bq))}}
 function hearSeg(){const ll=el('div','rtField');ll.append(el('span',null,'▶ plays'));const seg=el('div','rtSeg');seg.setAttribute('role','group');seg.setAttribute('aria-label','What ▶ plays');
  [[true,'Just the new part','Skip your riff and hear only what each idea adds'],[false,'With my riff','Hear your riff first, then the idea (sections play whole)']].forEach(([v,t,ti])=>{const b=btn(t,'rtSegBtn'+(S.hearNew===v?' on':''),()=>{if(S.hearNew===v)return;stop();S.hearNew=v;try{localStorage.setItem('guitarlab-riff-hear',v?'new':'all')}catch(e){}draw();say(v?'▶ now plays just the new part.':'▶ now plays your riff first, then the idea.')},ti);b.setAttribute('aria-pressed',String(S.hearNew===v));b.dataset.rthear=v?'new':'all';seg.append(b)});ll.append(seg);return ll}
 function keySel(id){const an=S.an,ks=el('select');ks.id=id;an.keys.forEach((k,i)=>ks.append(new Option(`${keyName(k.key,k.mode)} ${k.mode}${i===0?' (sounds like it)':''}`,k.key+'|'+k.mode)));const og=el('optgroup');og.label='Any key';for(const md of ['major','minor'])for(let k=0;k<12;k++)if(!an.keys.some(x=>x.key===k&&x.mode===md))og.append(new Option(`${keyName(k,md)} ${md}`,k+'|'+md));ks.append(og);
  ks.value=S.key+'|'+S.kmode;ks.addEventListener('change',()=>{stop();const [k,m]=ks.value.split('|');S.key=+k;S.kmode=m;S.fi=0;S.list=fits(S.an,{key:S.key,mode:S.kmode,passes:S.passes});draw()});return ks}
 function contour(riffEv,item,m){const NS='http://www.w3.org/2000/svg',sv=document.createElementNS(NS,'svg');sv.setAttribute('class','rtShape');sv.setAttribute('aria-hidden','true');const tops=ns=>{const g=new Map();ns.forEach(n=>{const k=n.t.toFixed(3),p=m.tune[n.s]+n.f;if(!g.has(k)||g.get(k).p<p)g.set(k,{t:n.t,d:n.d,p})});return [...g.values()].sort((a,b)=>a.t-b.t)};
  /* a part (v88): your riff in grey, the new voice in green under or over it */const rk=new Set(riffEv.map(n=>n.s+'|'+n.f+'|'+(+n.t).toFixed(3))),hitX=n=>n.x&&(n.x.dead||n.x.perc||(n.x.harm&&n.x.harm!=='A'&&n.x.harm!=='P'));
  const A=item.part?tops(riffEv.filter(n=>!hitX(n))):item.includes?[]:tops(riffEv).map(x=>item.before?{...x,t:x.t+item.len}:x),off=item.includes||item.before?0:m.L,B=item.part?item.notes.filter(n=>!hitX(n)&&!rk.has(n.s+'|'+n.f+'|'+(+n.t).toFixed(3))).map(n=>({t:n.t,d:n.d,p:m.tune[n.s]+n.f})):tops(item.notes.filter(n=>!hitX(n))).map(x=>({...x,t:x.t+off})),all=A.concat(B),T=item.before?item.len+m.L:off+item.len,lo=Math.min(...all.map(x=>x.p))-1,hi=Math.max(...all.map(x=>x.p))+1;sv.setAttribute('viewBox',`0 0 ${T} ${hi-lo}`);sv.setAttribute('preserveAspectRatio','none');
  const seg=(list,cls)=>{const g=document.createElementNS(NS,'g');g.setAttribute('class',cls);list.forEach(x=>{const r=document.createElementNS(NS,'rect');r.setAttribute('x',x.t);r.setAttribute('y',hi-x.p-.5);r.setAttribute('width',Math.max(.12,x.d*.92));r.setAttribute('height',1);g.append(r)});sv.append(g)};seg(A,'a');seg(B,'b');
  if(!item.includes){const sx=item.before?item.len:off,ln=document.createElementNS(NS,'line');ln.setAttribute('x1',sx);ln.setAttribute('x2',sx);ln.setAttribute('y1',0);ln.setAttribute('y2',hi-lo);ln.setAttribute('class','sep');sv.append(ln)}return sv}
 async function hearCr(cr,k,msg){if(S.playing&&S.pk===k){stop();say('Stopped.');return}if(o.stopOthers)try{o.stopOthers()}catch(e){}stop();const V=VLT();if(!V||!V.playExt){say('The guitar engine isn’t ready yet.');return}if(!cr){say('Nothing to play yet.');return}
  const tok=S.tok;S.playing=true;S.pk=k;S.pf=-1;sync();say(msg);const ok=await V.playExt(cr,{onEnd:()=>{if(tok!==S.tok)return;S.playing=false;S.pk=null;sync();say('Done. ▶ another one to compare, or add the one you like.')},onError:e=>say(e)});if(!ok&&tok===S.tok){S.playing=false;S.pk=null;sync()}}
 /* takes (↻ Another) and kept takes (♥ Keep), v75: takes are a setting per riff; kept takes are your saved work (never cleared by a reset) */
 const TAKES_KEY='guitarlab-riff-takes-v1',KEPT_KEY='guitarlab-riff-kept-v1';
 const rdJ=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v&&typeof v==='object'?v:d}catch(e){return d}},wrJ=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
 const rid=()=>S.riffId||'_';
 function takesNow(){if(S.takesFor!==rid()){S.takesFor=rid();const all=rdJ(TAKES_KEY,{});S.takes={...(all[rid()]||{})};S.tinfo={}}return S.takes}
 function saveTakes(){const all=rdJ(TAKES_KEY,{});all[rid()]=S.takes;wrJ(TAKES_KEY,all)}
 const keptAll=()=>{const a=rdJ(KEPT_KEY,{});return Array.isArray(a[rid()])?a[rid()]:[]};
 function setKept(list){const a=rdJ(KEPT_KEY,{});a[rid()]=list;wrJ(KEPT_KEY,a)}
 const keptKey=item=>item.id+'|'+item.sig;
 /* R11 (v98): a chain: ideas from any tab (and your riff) played one after another as one passage; ← → orders it; Save as a new riff
    keeps it (every part marked). A draft for this visit only: nothing new is stored until you save it. */
 const chainNow=()=>CHAINS[rid()]||(CHAINS[rid()]=[]),inChain=item=>chainNow().some(x=>!x.riff&&x.id===item.id&&x.sig===item.sig);
 const wholeRiff=item=>!!(item.includes||item.before||item.part||item.song);
 function chainToggle(item){const ch=chainNow(),at=ch.findIndex(x=>!x.riff&&x.id===item.id&&x.sig===item.sig);
  if(at>=0){ch.splice(at,1);if(ch.length===1&&ch[0].riff)ch.length=0;return false}
  if(ch.length>=16){say('A chain holds up to 16 parts. Take one out first.');return null}
  if(!ch.length&&!wholeRiff(item))ch.push({k:'riff',riff:true,name:'Your riff'});
  ch.push({k:item.id+'|'+item.sig,id:item.id,sig:item.sig,name:item.name,len:item.len,notes:item.notes,includes:!!item.includes,before:!!item.before,part:!!item.part,song:!!item.song,riffAt:item.riffAt,K:item.K||null});return true}
 /* lead into each part (v99): the last beat or two of every part becomes a short run into the next part's first note (a setting) */
 const joinOn=()=>{try{return localStorage.getItem('guitarlab-riff-chain-join')==='1'}catch(e){return false}};
 function chainParts(m){const c=S.c,bq=m.bq,riffN=(c.notes||[]).map(n=>({...n,t:+(n.t-m.t0).toFixed(4)})).filter(n=>n.t>-1e-4),D=W.GuitarLabMotif;
  const parts=chainNow().map(e=>({e,len:Math.max(1,Math.ceil((e.riff?m.L:e.len)/bq-1e-6))*bq,notes:e.riff?riffN:e.notes,led:false,rest:false}));
  if(joinOn()&&D&&D.joinFill)for(let i=0;i+1<parts.length;i++){const nx=parts[i+1],K=nx.e.K&&nx.e.K.key!=null?nx.e.K:{key:S.key,mode:S.kmode};let j=null;try{j=D.joinFill(c,parts[i].notes,parts[i].len,nx.notes,{key:K.key,mode:K.mode})}catch(x){j=null}
   if(j){parts[i].notes=j.notes;parts[i].led=true}else{const b0=Math.min(...nx.notes.map(n=>n.t));parts[i].rest=b0>4/m.ts[1]+1e-6}}
  return parts}
 function chainCr(m){const c=S.c,bq=m.bq,rp=(c.perc||[]).map(h=>({...h,t:+(h.t-m.t0).toFixed(4)})).filter(h=>h.t>-1e-4&&h.t<m.L-1e-4);
  const notes=[],marks=[],perc=[];let t=0;
  chainParts(m).forEach(({e,len:plen,notes:pn},i)=>{const len=e.riff?m.L:e.len;pn.forEach((n,j)=>notes.push({id:'c'+i+'_'+j,s:n.s,f:n.f,t:+(n.t+t).toFixed(4),d:n.d,v:n.v,x:{...(n.x||{})}}));
   marks.push({lane:'section',t:+t.toFixed(4),text:e.name});/* your percussion row goes under every place your riff is played */
   (e.riff||e.includes||e.part?[0]:e.song?(e.riffAt||[]):[]).forEach((at,q)=>rp.forEach(h=>perc.push({...h,id:(h.id||'p')+'c'+i+'_'+q,t:+(h.t+at+t).toFixed(4)})));
   t+=Math.max(1,Math.ceil(len/bq-1e-6))*bq});
  return {...JSON.parse(JSON.stringify(c)),id:undefined,name:`${c.name||'My riff'} · chain`.slice(0,80),notes,marks,perc,bars:Math.max(1,Math.round(t/bq)),len:t}}
 function chainBar(r){const ch=chainNow();if(!ch.length)return null;const m=r.m,bq=m.bq,box=el('div','rtChain'),bars=ch.reduce((a,e)=>a+Math.max(1,Math.ceil((e.riff?m.L:e.len)/bq-1e-6)),0);box.id='rtChain';
  const head=el('div','rtChainHead');head.append(el('b',null,'Your chain'),el('span',null,`${ch.length} part${ch.length>1?'s':''} · ${bars} bar${bars>1?'s':''} · ← → to reorder`));
  const parts=joinOn()?chainParts(m):null;
  const list=el('ol','rtChainList');ch.forEach((e,i)=>{const li=el('li','rtChainItem'),nb=Math.max(1,Math.ceil((e.riff?m.L:e.len)/bq-1e-6));li.append(el('span','rtChainName',e.name),el('span','rtChainBars',`${nb} bar${nb>1?'s':''}`));
   if(parts&&parts[i].led){const ld=el('span','rtChainLed','↪');ld.title='Ends with a short run into the next part';ld.setAttribute('aria-label','leads into the next part');li.append(ld)}
   const mv=d=>{const j=i+d;if(j<0||j>=ch.length)return;[ch[i],ch[j]]=[ch[j],ch[i]];stop();draw();say(`“${e.name}” is now part ${j+1} of ${ch.length}.`);const b=root.querySelector(`.rtChainItem:nth-child(${j+1}) [data-mv="${d}"]`);if(b&&!b.disabled)b.focus()};
   const l=btn('←','rtMini rtChainMv',()=>mv(-1),'Move it earlier'),rr=btn('→','rtMini rtChainMv',()=>mv(1),'Move it later'),x=btn('✕','rtMini rtChainX',()=>{ch.splice(i,1);if(ch.length===1&&ch[0].riff)ch.length=0;stop();draw();say(`Took “${e.name}” out of the chain.`)},'Take it out of the chain');
   l.dataset.mv='-1';rr.dataset.mv='1';l.disabled=i===0;rr.disabled=i===ch.length-1;l.setAttribute('aria-label',`Move ${e.name} earlier`);rr.setAttribute('aria-label',`Move ${e.name} later`);x.setAttribute('aria-label',`Take ${e.name} out of the chain`);li.append(l,rr,x);list.append(li)});
  const acts=el('div','rtDevActs rtChainActs'),hb=btn('▶ Play the chain','rtMini rtChainPlay',()=>hearCr(chainCr(m),'chain',`Playing your chain: ${ch.map(e=>e.name).join(' → ')}.`),'Hear every part, one after another');hb.dataset.rt='hear';hb.dataset.lbl='▶ Play the chain';hb.dataset.k='chain';acts.append(hb);
  if(!ch.some(e=>e.riff))acts.append(btn('+ Your riff','btn small',()=>{ch.unshift({k:'riff',riff:true,name:'Your riff'});stop();draw();say('Your riff is the first part now. ← → moves it.')},'Put your riff in the chain, first'));
  acts.append(btn('Save as a new riff','btn small primary rtChainSave',()=>{stop();if(o.onSave){const {len,...cr}=chainCr(m);o.onSave(cr)}},'Save the chain as its own riff with every part marked; your riff stays as it is'),
   btn('Use as my riff','btn small rtChainUse',()=>{stop();if(!o.onAdd)return;const cr=chainCr(m);o.onAdd({id:'chain',name:'Your chain',includes:true,len:cr.len,notes:cr.notes,secs:cr.marks.map(x=>({t:x.t,text:x.text})),perc:cr.perc},m);ch.length=0;S.sig='';draw();say('Your chain is now your riff, every part marked. ↶ Undo in the top bar takes it back.')},'Put the chain on the tab in place of your riff (↶ Undo takes it back)'),
   btn('Clear','btn small rtChainClear',()=>{ch.length=0;stop();draw();say('Chain cleared. + Chain on any card starts a new one.')},'Empty the chain'));
  const jl=el('label','rtChainJoin'),jc=el('input');jc.type='checkbox';jc.id='rtChainJoin';jc.checked=joinOn();jc.addEventListener('change',()=>{try{localStorage.setItem('guitarlab-riff-chain-join',jc.checked?'1':'0')}catch(x){}stop();draw();
   if(!jc.checked){say('Lead-ins off: each part plays exactly as on its card.');return}const ps=chainParts(m),n=ps.length-1,led=ps.filter(x=>x.led).length,rest=ps.filter(x=>x.rest).length;
   say(n<1?'Lead-ins are on. Add another part and the one before it leads into it.':`Lead-ins on: ${led} of ${n} join${n>1?'s':''} now end${led===1?'s':''} with a short run into the next part (↪).${rest?` ${rest===1?'One part starts':rest+' parts start'} after a rest, so the breath before ${rest===1?'it':'them'} stays.`:''}`)});
  jl.title='The last beat or two of each part becomes a short run into the first note of the next part, like the fill into the repeat';jl.append(jc,el('span',null,'Lead into each part'),el('small',null,'the last beat or two of a part runs into the next one'));
  box.append(head,list,jl,acts);return box}
 function devCard(item,r,D,kept){const card=el('div','rtDev'+(kept?' rtKeptCard':'')),k=(kept?'kept':'dev')+item.id+(kept?'|'+item.sig:''),nb=Math.round(item.len/r.m.bq);const h=el('div','rtDevHead');
  h.append(el('b',null,(kept?'♥ ':'')+item.name),el('span',null,`${nb} bar${nb>1?'s':''}${item.part?' · with your riff':item.song?' · your riff is the verse':item.before?' · goes before your riff':item.includes?' · your riff is in it':''}${!kept&&S.tinfo[item.id]?' · '+S.tinfo[item.id]:''}`));
  const p=el('p','rtDevWhy',item.why);const acts=el('div','rtDevActs');const from=skipFrom(item,r.m),alone=!!item.before&&S.hearNew,total=alone?item.len:(item.includes?0:r.m.L)+item.len,nn=Math.max(1,Math.round((total-from)/r.m.bq));
  const msg=item.before?(alone?`Playing just “${item.name}” (${nn} bar${nn>1?'s':''}).`:`Playing “${item.name}”, then your riff.`):from?(item.includes?`Playing “${item.name}” from where your riff ends (${nn} bar${nn>1?'s':''}).`:`Playing just “${item.name}” (${nn} bar${nn>1?'s':''}).`):(item.part?`Playing your riff with “${item.name.toLowerCase()}”.`:item.includes?`Playing “${item.name}” (${nb} bars).`:`Playing your riff, then “${item.name}”.`);
  const play=()=>hearCr(alone?D.build(S.c,item,{m:r.m,alone:true}):newPart(D.build(S.c,item,{m:r.m}),from,total,r.m),k,msg);
  const hb=btn('▶','rtMini',play,item.before?(alone?'Hear just the intro':'Hear the intro, then your riff'):from?(item.includes?'Hear what comes after your riff':'Hear just this idea'):(item.part?'Hear it with your riff':item.includes?'Hear the whole part':'Hear your riff, then this'));hb.dataset.rt='hear';hb.dataset.lbl='▶';hb.dataset.k=k;
  const add=btn(item.part?'Add to my riff':item.before?'Put before my riff':item.includes?'Use as my riff':'Add after my riff','btn small primary rtAdd',()=>{stop();if(o.onAdd){o.onAdd(item,r.m);S.sig='';draw();say(item.before?`Put “${item.name}” before your riff, on the same tab. ↶ Undo in the top bar takes it back.`:item.part?`Added “${item.name.toLowerCase()}” to your riff, on the same tab. ↶ Undo in the top bar takes it back.`:item.includes?`“${item.name}” is now your riff (${nb} bars). ↶ Undo in the top bar takes it back.`:`Added “${item.name}” after your riff. ↶ Undo takes it back. Answer it again, or Fingerpick it.`)}},item.before?'Put this at the start, with your riff after it (↶ Undo takes it back)':item.part?'Put this voice on the tab with your riff (↶ Undo takes it back)':item.includes?'Replace the riff with this part (↶ Undo takes it back)':'Put this straight after your riff on the tab (↶ Undo takes it back)');
  const sv=btn(item.song?'Save as a new song sketch':'Save as a new riff','btn small'+(item.song?' primary':''),()=>{stop();if(o.onSave)o.onSave(D.build(S.c,item,{m:r.m}))},item.song?'Keep your riff as it is and save the whole song as a new creation, with its parts marked':'Keep your riff as it is and save this as its own riff');
  acts.append(hb);
  if(!kept&&(item.n||1)>1){const an=btn('↻','rtMini rtAnother',()=>{const list=D.takesOf(S.c,item.id,{key:S.key,mode:S.kmode,takes:S.takes});if(list.length<2){say(`This riff has just one good way to do “${item.name}”.`);an.disabled=true;return}
    const idx=list.findIndex(t=>t.sig===item.sig),nx=list[(idx+1)%list.length];S.takes[item.id]=nx.v;saveTakes();S.tinfo[item.id]=`take ${(idx+1)%list.length+1} of ${list.length}`;S.dev=null;stop();draw();
    const now=S.dev&&S.dev.r&&S.dev.r.items.find(x=>x.id===item.id);if(now){const c2=root.querySelector(`.rtDev [data-k="dev${CSS.escape(item.id)}"]`);if(c2)c2.click();else say(`${now.name}: ${S.tinfo[item.id]}.`)}},'↻ Another take: the same idea done another way (it plays straight away)');an.dataset.take=item.id;an.setAttribute('aria-label','Another take');acts.append(an)}
  const isKept=kept||keptAll().some(x=>x.k===keptKey(item));
  const kb=btn(isKept?'♥':'♡','rtMini rtKeep'+(isKept?' on':''),()=>{const list=keptAll(),kk=keptKey(item),at=list.findIndex(x=>x.k===kk);
    if(at>=0){list.splice(at,1);setKept(list);draw();say(`“${item.name}” is no longer kept.${kept?'':' ♡ Keep brings it back.'}`);return}
    if(list.length>=40){say('You have 40 kept takes for this riff. Unkeep one first (nothing is thrown away by itself).');return}
    list.push({k:kk,id:item.id,v:item.v|0,sig:item.sig,name:item.name,why:item.why,group:item.group,len:item.len,includes:!!item.includes,before:!!item.before,song:!!item.song,marks:item.marks,riffAt:item.riffAt,notes:item.notes,key:S.key,mode:S.kmode,at:Date.now()});setKept(list);draw();say(`Kept “${item.name}”. It stays at the top of this tab, even if you change your riff.`)},isKept?'Kept: it stays at the top of this tab. Press to unkeep it.':'Keep this take at the top of the tab so you can come back to it');
  kb.setAttribute('aria-pressed',String(isKept));kb.setAttribute('aria-label',isKept?'Kept':'Keep this take');acts.append(kb);
  const inc=inChain(item),cb=btn(inc?'✓ Chain':'+ Chain','rtMini rtChainBtn'+(inc?' on':''),()=>{const r2=chainToggle(item);if(r2===null)return;stop();draw();const ch=chainNow();
    say(r2?`Added “${item.name}” to your chain (part ${ch.length} of ${ch.length}). ▶ Play the chain at the top hears it all; add ideas from any tab.`:`Took “${item.name}” out of the chain.`);if(r2){const bar=root.querySelector('#rtChain');if(bar&&bar.scrollIntoView)bar.scrollIntoView({block:'nearest'})}},
   inc?'In your chain: press to take it out':'Add this to your chain: ideas from any tab, played one after another as one passage');cb.setAttribute('aria-pressed',String(inc));cb.dataset.chain=item.id;acts.append(cb);if(!item.song)acts.append(add);acts.append(sv);
  card.append(h,contour((S.c.notes||[]).map(n=>({...n,t:n.t-r.m.t0})).filter(n=>!(n.x&&(n.x.dead||n.x.perc||n.x.harm))),item,r.m),p,acts);return card}
 function devDraw(an){const D=W.GuitarLabMotif;if(!D){body.append(el('p','rtLead','The development tools are still loading.'));return}const tk=takesNow(),sg=S.sig+'|'+S.key+'|'+S.kmode+'|'+JSON.stringify(tk);if(!S.dev||S.dev.sig!==sg)S.dev={sig:sg,r:D.develop(S.c,{key:S.key,mode:S.kmode,takes:tk})};const r=S.dev.r;
  if(!r){body.append(el('p','rtLead','This riff has no notes to develop yet.'));return}
  const row=el('div','rtOpts'),kl=el('label','rtField');kl.append(el('span',null,'Key'),keySel('rtKeyD'));row.append(kl,hearSeg());body.append(row,el('p','rtHint',`Your riff: ${r.m.bars} bar${r.m.bars>1?'s':''} of ${an.ts[0]}/${an.ts[1]}. ${TABW()[S.tab]} ↻ tries the same idea another way; ♡ keeps a take you like; + Chain strings ideas from any tab together.`));
  const cbar=chainBar(r);if(cbar)body.append(cbar);
  const kept=keptAll().filter(x=>x.group===S.tab&&Array.isArray(x.notes)&&x.notes.length);
  if(kept.length){const kb=el('div','rtDevs rtKeptRow');kb.setAttribute('aria-label','Kept takes');kept.forEach(x=>kb.append(devCard(x,r,D,true)));body.append(el('p','rtT rtKeptT',`♥ Kept (${kept.length})`),kb)}
  const list=r.items.filter(x=>x.group===S.tab),box=el('div','rtDevs');list.forEach(item=>box.append(devCard(item,r,D,false)));
  if(kept.length)body.append(el('p','rtT','More ideas'));body.append(box);if(!list.length)body.append(el('p','rtLead',S.tab==='song'?'This riff is too short to grow song parts from. Add a few more notes first.':S.tab==='part'?'Your riff already fills the strings a second voice would need (chords, or notes down on the low strings), so there is nothing to add here. Fingerpick it puts chords under it instead.':'Nothing to suggest here for this riff.'))}
 function sync(){root.querySelectorAll('[data-rt=hear]').forEach(b=>{const on=S.playing&&(b.dataset.k===S.pk||b.dataset.k==='main');b.textContent=on?'■ Stop':(b.dataset.lbl||'▶ Hear it');b.classList.toggle('isOn',on);const card=b.closest('.rtFit,.rtMood');if(card&&b.dataset.k!=='main')card.classList.toggle('isPlaying',on)});lightChord()}
 function draw(){body.replaceChildren();if(S.mode==='gen'&&S.fill)S.fill();if(S.mode==='gen'&&!S.riffId){body.append(el('p','rtLead','Choose a riff and you’ll get four ways to harmonize it. ▶ plays the chords with your riff on top; Use puts them in the generator, where you can swap any chord, pick them and write a melody over them.'));return}
  if(!load()){body.append(el('p','rtLead','This riff has no notes to read yet. Add some on the tab first.'));return}const an=S.an;
  if(S.mode==='vault'){const tb=el('div','rtTabs');tb.setAttribute('role','tablist');[['answer','Answer it'],['vary','Vary it'],['section','Build a section'],['mood','Key & mode'],['part','Add a part'],['song','Song parts'],['pick','Fingerpick it']].forEach(([id,lab])=>{const b=btn(lab,'rtTab'+(S.tab===id?' on':''),()=>{if(S.tab===id)return;stop();S.tab=id;if(o.onTab)o.onTab(id);draw()});b.setAttribute('role','tab');b.setAttribute('aria-selected',String(S.tab===id));b.dataset.tab=id;tb.append(b)});body.append(tb);/* phones: the tab row scrolls sideways and keeps the open tab in view (v84) */requestAnimationFrame(()=>{const on=tb.querySelector('.rtTab.on');if(!on)return;const l=on.offsetLeft,r=l+on.offsetWidth;if(r>tb.scrollLeft+tb.clientWidth)tb.scrollLeft=r-tb.clientWidth+12;else if(l<tb.scrollLeft)tb.scrollLeft=Math.max(0,l-12)});
   if(S.tab!=='pick'){devDraw(an);sync();return}}
  // key + length
  const row=el('div','rtOpts'),kl=el('label','rtField');kl.append(el('span',null,'Key'));const ks=el('select');ks.id=S.mode==='vault'?'rtKey':'rtKeyG';
  an.keys.forEach((k,i)=>ks.append(new Option(`${keyName(k.key,k.mode)} ${k.mode}${i===0?' (sounds like it)':''}`,k.key+'|'+k.mode)));const og=el('optgroup');og.label='Any key';for(const md of ['major','minor'])for(let k=0;k<12;k++)if(!an.keys.some(x=>x.key===k&&x.mode===md))og.append(new Option(`${keyName(k,md)} ${md}`,k+'|'+md));ks.append(og);
  ks.value=S.key+'|'+S.kmode;ks.addEventListener('change',()=>{stop();const [k,m]=ks.value.split('|');S.key=+k;S.kmode=m;S.fi=0;refit()});kl.append(ks);
  const ll=el('div','rtField');ll.append(el('span',null,'How long'));const seg=el('div','rtSeg');seg.setAttribute('role','group');seg.setAttribute('aria-label','How many times your riff plays');
  [1,2,4].forEach(n=>{const b=btn(PASSN[n],'rtSegBtn'+(S.passes===n?' on':''),()=>{stop();S.passes=n;refit()},PASSW[n]);b.setAttribute('aria-pressed',String(S.passes===n));b.dataset.n=n;seg.append(b)});ll.append(seg);
  row.append(kl,ll);body.append(row,el('p','rtHint',`${an.bars} bar${an.bars>1?'s':''} of ${an.ts[0]}/${an.ts[1]} at ${an.bpm} BPM · ${PASSN[S.passes].toLowerCase()}: ${PASSW[S.passes]}.`));
  // chords
  body.append(el('div','rtT',S.mode==='vault'?'1 · Chords under it':'Chords that fit it'));if(S.mode==='gen')body.append(el('p','rtHint','▶ plays your riff on top of that set of chords; the chord you’re hearing lights up. Use puts them in the generator below, where you can ↻ Swap any chord, + Add a chord or remove one. More bars: choose Twice or Four times.'));const fl=el('div','rtFits');
  S.list.forEach((f,i)=>{const card=el('div','rtFit'+(i===S.fi?' now':''));const main=el('button','rtFitMain');main.type='button';main.setAttribute('aria-pressed',String(i===S.fi));
   main.append(el('b',null,f.name),(()=>{const sp=el('span','rtCh');f.chords.forEach((c,j)=>{const x=el('span',null,c.label+(c.len>an.bq+EPS?' ('+Math.round(c.len/an.bq)+')':''));x.dataset.f=i;x.dataset.c=j;sp.append(x,document.createTextNode(' '))});return sp})(),el('small',null,f.chords.map(c=>c.deglabel).join('  ')),el('em',null,f.why));
   main.addEventListener('click',()=>{S.fi=i;draw()});card.append(main);
   if(S.mode==='gen'){const acts=el('div','rtActs');const h=btn('▶','rtMini',()=>{S.fi=i;root.querySelectorAll('.rtFit').forEach((c,j)=>c.classList.toggle('now',j===i));press('fit'+i,f,null)},`Hear your riff over the ${f.name.toLowerCase()} chords`);h.dataset.rt='hear';h.dataset.lbl='▶';h.dataset.k='fit'+i;
    acts.append(h,btn('Use','rtMini rtUse',()=>{stop();S.fi=i;if(o.onUse)o.onUse(f,an,S.riffId)},'Put these chords in the generator'));card.append(acts)}fl.append(card)});body.append(fl);
  const f=cur();if(f){const d=el('details','rtWhyD');d.open=f.chords.length<=8;d.append(el('summary',null,`Why these chords (${f.name.toLowerCase()})`));const ol=el('ol','rtWhy');
   f.chords.forEach((c,k)=>{if(f.flavour==='yours')return;const li=el('li');const first=k===0||c.pass!==f.chords[k-1].pass;li.append(el('b',null,`${f.passes>1&&first?(c.pass===0?'First time · ':c.pass===f.passes-1&&f.passes===2?'Second time · ':`Time ${c.pass+1} · `):''}Bar ${c.bar}${c.len>an.bq+EPS?'–'+(c.bar+Math.round(c.len/an.bq)-1):''} · ${c.label}`),document.createTextNode(` (${c.deglabel}): ${c.why}`));if(c.move)li.append(el('span','rtMove',c.move));ol.append(li)});
   if(f.flavour==='yours')ol.append(el('li',null,f.name==='The chords you play'?'These are the chords your own shapes spell, in the order you play them, kept as they are.':'These are the chord names written on your tab, kept as they are.'));if(f.passes===2&&f.flavour!=='yours')ol.append(el('li','rtNote','Played twice, the first time ends away from home (a question) and the second time comes home (the answer).'));
   d.append(ol);body.append(d)}
  if(S.mode==='vault'){body.append(el('div','rtT','2 · Mood'));const ms=el('div','rtMoods');const PKx=W.GuitarLabPicking;
   moodsFor(an).forEach(m=>{const card=el('div','rtMood'+(m.id===S.mood?' now':''));const main=el('button','rtMoodMain');main.type='button';main.setAttribute('aria-pressed',String(m.id===S.mood));
    main.append(el('b',null,m.name),el('span',null,m.pat.name+(m.pat.meter.join('/')!==an.ts.join('/')?` · fitted to ${an.ts.join('/')}`:'')),el('small',null,m.pat.feel),el('em',null,m.pat.evokes));main.addEventListener('click',()=>{S.mood=m.id;draw()});
    const h=btn('▶','rtMini',()=>{S.mood=m.id;root.querySelectorAll('.rtMood').forEach(c=>c.classList.toggle('now',c===card));const ff=cur();if(ff)press('mood'+m.id,ff,m)},`Hear ${m.name}`);h.dataset.rt='hear';h.dataset.lbl='▶';h.dataset.k='mood'+m.id;card.append(main,h);ms.append(card)});body.append(ms);
   const bt=el('div','rtBtns'),hb=btn('▶ Hear it','btn small rtHear',()=>{if(S.playing){stop();say('Stopped.');return}const ff=cur();if(ff)press('main',ff,mood())});hb.dataset.rt='hear';hb.dataset.lbl='▶ Hear it';hb.dataset.k='main';
   bt.append(hb,btn('Save as a new riff','btn small primary',()=>{stop();const ff=cur(),m=mood();if(!ff||!o.onSave)return;const cr=build(ff,m);if(!cr){say('Nothing to save yet.');return}o.onSave(cr)},'Your riff stays as it is; the fingerpicked version is saved next to it'),
    btn('Use these chords in the Progression generator →','btn small',()=>{stop();const ff=cur();if(ff&&o.toGen)o.toGen(ff,an,S.riffId)},'Swap chords, try other picking and write a melody over them there'));body.append(bt)}
  sync()}
 draw();return {el:root,draw:()=>{S.sig='';draw()},stop,setRiff:id=>{S.riffId=id;S.sig='';S.key=null;S.passes=null;S.fi=0;draw()},state:S}}
W.GuitarLabRiff={panel,analyze,fit,fits,arrange,creationOf,withEffects,moodsFor,FLAVOURS,keyName,spell,chordLabel,degLabel,DEGN,_i:{fitOf,moveScore,POOL}};
})();
