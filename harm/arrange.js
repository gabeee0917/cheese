/* ===== Melody harmonizer · arrangement engine: a guitar shape for EVERY melody note =====
   Input: the melody, the chord under each segment, a texture. For each note it builds candidate shapes
   (full chords, triads, shells, 3rds/6ths, fragments, bass + melody, held chords, passing chords, single note),
   then picks the path through them with the best mix of sound (guide tones, root, colour) and smooth hand
   movement (dynamic programming). Every candidate keeps the melody pitch exactly where it is. */
(()=>{'use strict';
const W=window,C=()=>W.GuitarLabCore;
const mod=(x,n=12)=>((x%n)+n)%n;
const MAJ=[0,2,4,5,7,9,11],MIN=[0,2,3,5,7,8,10];
const DOMQ=new Set(['7','9','11','13','7b9','7#9','7sus4','7#5']);
const isDom=q=>DOMQ.has(q),isDimQ=q=>q==='dim7'||q==='m7b5';
const isMinQ=q=>['min','m6','m7','m9','m11','m13','madd9','m7b5','dim7','mmaj7'].includes(q);
const TEX=[
 {id:'smart',name:'Smart mix',desc:'Full chords on long notes, lighter shapes on quick ones, and the chord held down under passing notes.'},
 {id:'full',name:'Full chords',desc:'Every melody note sits on top of a full grip of 3 to 6 strings.'},
 {id:'triad',name:'Triads',desc:'Three-note shapes on neighbouring strings with the melody on top. Light, clear and easy to slide around.'},
 {id:'open',name:'Open triads',desc:'Three notes spread wide across the strings (a low note, a middle note and the melody) so the chord rings like fingerpicked folk guitar.'},
 {id:'quartal',name:'4ths & clusters',desc:'Three notes stacked in 4ths, or with a close 2nd rubbing inside, using the chord’s colour notes (9, 11, 13): the floating, open sound of Joni Mitchell, David Crosby, Jobim and Radiohead.'},
 {id:'shell',name:'Shells',desc:'Root in the bass, the 3 or 7 in the middle and the melody on top: the backbone of jazz chord melody.'},
 {id:'dyad',name:'3rds & 6ths',desc:'The melody plus one harmony note a 3rd or 6th below. Sweet and quick, great for fills.'},
 {id:'frag',name:'Fragments',desc:'Two or three notes without the root: just the colour, ideal with a bass player.'},
 {id:'bass',name:'Bass + melody',desc:'Only the root in the bass under the melody. Open and singable.'},
 {id:'classic',name:'First note only',desc:'The old way: a grip on the first note of each chord, then single notes.'}];
const TEXN=Object.fromEntries(TEX.map(t=>[t.id,t]));
const KINDN={dead:'Muted note',harm:'Harmonic',yours:'Your notes',fill:'Your notes + chord',full:'Full chord',triad:'Triad',open:'Open triad',quartal:'4ths & clusters',shell:'Shell',dyad:'Harmony note',frag:'Fragment',bass:'Bass + melody',held:'Hold the chord',single:'Melody alone',pedal:'Over the pedal'};

function chordPcs(ch){const c=C();return [...new Set(c.CHORDS[ch.q].map(d=>mod(ch.r+c.DEG[d])))]}
function degOf(ch,pc){const c=C(),iv=mod(pc-ch.r);const d=c.CHORDS[ch.q].find(x=>c.DEG[x]===iv);return d||c.degreeName(iv)}
function guidePcs(ch){const c=C(),d=c.CHORDS[ch.q];const g=d.filter(x=>['3','♭3','7','♭7'].includes(x));if(ch.q==='dim7')g.push('6');if(!d.includes('3')&&!d.includes('♭3')){if(d.includes('4'))g.push('4');if(d.includes('2'))g.push('2')}if(['6','m6','6/9'].includes(ch.q)&&!g.includes('6'))g.push('6');return g.map(x=>mod(ch.r+c.DEG[x]))}
function tensionOf(ch,pc){const iv=mod(pc-ch.r);let t={};if(isDom(ch.q))t={2:'9',9:'13',1:'♭9',3:'♯9',8:'♭13',6:'♯11'};else if(isMinQ(ch.q)&&!isDimQ(ch.q))t={2:'9',5:'11'};else if(['maj','maj7','maj9','maj13','6','6/9','add9'].includes(ch.q))t={2:'9',9:'13',6:'♯11'};return t[iv]||null}
const keyPcs=(K,mode)=>window.GuitarLabHzScale?window.GuitarLabHzScale(K,mode):(mode==='minor'?MIN:MAJ).map(x=>mod(K+x));
function diatonicTriads(K,mode){const sc=keyPcs(K,mode).map(p=>mod(p-K));return sc.map((x,i)=>{const t=mod(sc[(i+2)%7]-x),f=mod(sc[(i+4)%7]-x);return {r:mod(K+x),q:f===6?'m7b5':t===4?'maj':'min',deg:C().degreeName(x)}})}
/* open strings that may ring as a colour (the 9, 6/13 or 11) when Prefer open strings is on: Joni Mitchell, Nick Drake, Crosby */
function colourOK(ch,pc){const iv=mod(pc-ch.r),q=ch.q;if(chordPcs(ch).includes(pc))return false;if(isDom(q))return iv===2||iv===9;if(isMinQ(q)&&!isDimQ(q))return iv===2||iv===5;if(q==='sus2'||q==='sus4'||q==='7sus4')return iv===9||iv===2||iv===5;if(isDimQ(q)||q==='aug')return false;return iv===2||iv===9}
/* colour notes a quartal or cluster voicing may use: 9, 11 on minor chords, 13 and ♯11 (no ♭9 / ♭13 rubs) */
function qTen(ch,pc){const iv=mod(pc-ch.r),q=ch.q;if(isDimQ(q)||q==='aug')return null;if(q==='sus2'||q==='sus4'||q==='7sus4')return {2:'9',5:'4',9:'13'}[iv]||null;if(isDom(q))return {2:'9',9:'13',6:'♯11'}[iv]||null;if(isMinQ(q))return {2:'9',5:'11'}[iv]||null;return {2:'9',9:'6',6:'♯11'}[iv]||null}
/* 4ths & clusters: reward stacked perfect 4ths (So What, Joni, Crosby) or one whole-step rub inside a 4th or 5th; plain 3rds belong to the Triads texture */
function quartalScore(mids,ch){const iv=[mids[1]-mids[0],mids[2]-mids[1]];let sc=0,fourths=0,seconds=0;iv.forEach(x=>{if(x===5){sc+=3;fourths++}else if(x===6){sc+=isDom(ch.q)?1.6:.4;fourths++}else if(x===7)sc+=1.4;else if(x===2){sc+=2;seconds++}else if(x===3||x===4)sc-=2.2;else if(x>7)sc-=1.5});
 if(fourths===2)sc+=2;if(seconds===1&&(fourths||iv.includes(7)))sc+=1.5;if(seconds===2)sc-=3;return sc}
function subsets(arr){const out=[];const n=arr.length;for(let b=1;b<(1<<n);b++){const s=[];for(let i=0;i<n;i++)if(b&(1<<i))s.push(arr[i]);out.push(s)}return out}

/* ---------- candidate shapes for one melody note over one chord ----------
   voice: where the melody sits in the shape — 'top' (highest note), 'mid' (notes above and below it) or 'low' (lowest note). */
function runOK(sub,anchor,dir){if(!sub.length)return true;const near=dir<0?anchor-sub.at(-1):sub[0]-anchor;if(near>2)return false;let gaps=0;for(let k=1;k<sub.length;k++)gaps+=sub[k]-sub[k-1]-1;return gaps<=1}
function plansFor(tex,sm,voice){const below=[...Array(sm).keys()],above=[];for(let s=sm+1;s<6;s++)above.push(s);const P=[],B=(b,a)=>P.push({below:b,above:a});
 if(voice==='low'){
  if(tex==='full'||tex==='shell'){for(const sub of subsets(above))if(sub.length>=2&&sub.length<=4&&runOK(sub,sm,1))B([],sub)}
  else if(tex==='triad'){if(sm<=3)B([],[sm+1,sm+2])}
  else if(tex==='quartal'){if(sm<=3)B([],[sm+1,sm+2]);if(sm<=2){B([],[sm+1,sm+3]);B([],[sm+2,sm+3])}}
  else if(tex==='open'){if(sm<=2)B([],[sm+2,sm+3]);if(sm<=2)B([],[sm+1,sm+3]);if(sm<=1)B([],[sm+2,sm+4])}
  else if(tex==='dyad'||tex==='bass'){for(const d of [1,2,3])if(sm+d<6)B([],[sm+d])}
  else if(tex==='frag'){if(sm+1<6)B([],[sm+1]);if(sm+2<6)B([],[sm+1,sm+2]);if(sm+3<6)B([],[sm+1,sm+3])}
  return P}
 if(voice==='mid'){if(sm<1||sm>4)return P;
  const bl=subsets(below).filter(b=>b.length<=3&&runOK(b,sm,-1)),ab=subsets(above).filter(a=>a.length<=2&&runOK(a,sm,1));
  if(tex==='full'){for(const b of bl)for(const a of ab)if(b.length+a.length>=2)B(b,a)}
  else if(tex==='quartal'){B([sm-1],[sm+1]);if(sm>=2)B([sm-2],[sm+1]);if(sm<=3)B([sm-1],[sm+2])}
  else if(tex==='triad'||tex==='dyad'){B([sm-1],[sm+1]);if(sm>=2)B([sm-2],[sm+1]);if(sm<=3)B([sm-1],[sm+2])}
  else if(tex==='open'){if(sm>=2)B([sm-2],[sm+1]);if(sm>=3)B([sm-3],[sm+1]);if(sm>=2&&sm<=3)B([sm-2],[sm+2])}
  else if(tex==='shell'||tex==='bass'){for(const b of [0,1])if(b<sm)B([b],[sm+1])}
  else if(tex==='frag'){B([sm-1],[sm+1])}
  return P}
 if(tex==='full'){for(const sub of subsets(below))if(sub.length>=2&&runOK(sub,sm,-1))B(sub,[])}
 else if(tex==='triad'){if(sm>=2)B([sm-2,sm-1],[])}
 else if(tex==='quartal'){if(sm>=2)B([sm-2,sm-1],[]);if(sm>=3){B([sm-3,sm-1],[]);B([sm-3,sm-2],[])}}
 else if(tex==='open'){if(sm>=3){B([sm-3,sm-1],[]);B([sm-3,sm-2],[])}if(sm>=4){B([sm-4,sm-2],[]);B([sm-4,sm-1],[])}}
 else if(tex==='shell'){for(const b of [0,1])for(let mi=b+1;mi<sm;mi++)if(sm-mi<=2)B([b,mi],[])}
 else if(tex==='dyad'){for(const d of [1,2,3])if(sm-d>=0)B([sm-d],[])}
 else if(tex==='frag'){if(sm>=2)B([sm-2,sm-1],[]);if(sm>=3)B([sm-3,sm-1],[]);if(sm>=1)B([sm-1],[])}
 else if(tex==='bass'){for(let b=0;b<=Math.min(2,sm-2);b++)B([b],[])}
 return P}
function shapesFor(ch,m,tex,ctx,voice){voice=voice||'top';const c=C(),T=ctx.T||c.TUNING,pcs=chordPcs(ch),guide=guidePcs(ch),melPc=mod(m),root=ch.r,slash=ctx.pedal==null&&ch.b!=null&&ch.b!==ch.r,bassPc=ctx.pedal!=null?ctx.pedal:slash?ch.b:null;const out=[];
 for(let sm=5;sm>=0;sm--){const fm=m-T[sm];if(fm<0||fm>20)continue;
  for(const plan of plansFor(tex,sm,voice)){
   const ss=[...plan.below,sm,...plan.above],mi=plan.below.length;
   const lo=Math.max(1,fm-4),hi=Math.min(20,fm+4);
   const bassRole=voice!=='low'&&plan.below.length>0&&(['shell','bass'].includes(tex)||(bassPc!=null&&tex==='full')||(slash&&['triad','open','dyad','frag'].includes(tex)));
   const want=(k,pc)=>{if(k===0&&bassRole)return pc===(bassPc!=null?bassPc:root);if(tex==='quartal')return pcs.includes(pc)||!!qTen(ch,pc);if(tex==='frag')return pc!==root&&pcs.includes(pc);return pcs.includes(pc)};
   const ring=(k,pc)=>ctx.open&&k>0&&['full','open','triad','frag'].includes(tex)&&colourOK(ch,pc);
   const opts=ss.map((s,k)=>{if(k===mi)return [fm];const o=[];for(let f=0;f<=20;f++){if(f>0&&(f<lo||f>hi))continue;const p=T[s]+f;if(k<mi?p>=m:p<=m)continue;if(want(k,mod(p))||(f===0&&s>=2&&ring(k,mod(p))))o.push(f)}
    if(!o.length&&k===0&&bassRole&&bassPc!=null){for(let f=0;f<=12;f++){const p=T[s]+f;if(p<m&&mod(p)===bassPc){o.push(f);break}}}return o});
   if(opts.some(o=>!o.length))continue;
   const acc=[];const rec=k=>{if(k===ss.length){const frs=acc.slice(),mids=frs.map((f,j)=>T[ss[j]]+f);for(let j=1;j<mids.length;j++)if(mids[j]<=mids[j-1])return;
     const fretted=frs.filter(f=>f>0);const span=fretted.length?Math.max(...fretted)-Math.min(...fretted):0;if(span>4)return;
     const dpcs=new Set(mids.map(x=>mod(x)));if((tex==='triad'||tex==='open'||tex==='quartal')&&dpcs.size<3)return;if(ss.length===2&&Math.abs(mids[1]-mids[0])%12===0)return;if((tex==='full'||tex==='frag')&&dpcs.size<2)return;
     const frets=Array(6).fill(null);ss.forEach((s,j)=>frets[s]=frs[j]);out.push(scoreShape({frets,mel:sm,mi,mids,ss,ch,tex,span,guide,root,melPc,ctx,voice,bassRole}));return}
    for(const f of opts[k]){acc.push(f);rec(k+1);acc.pop()}};rec(0)}}
 return out}
function scoreShape(o){const {frets,mel,mi,mids,ss,ch,tex,span,guide,root,melPc,ctx,voice,bassRole}=o;const others=mids.filter((_,j)=>j!==mi),otherPcs=others.map(x=>mod(x)),used=new Set(mids.map(x=>mod(x)));let sc=0;
 const lowest=mids[0],lowPc=mod(lowest),melLow=mi===0;
 const gHave=guide.filter(p=>used.has(p)).length;sc+=gHave*4;if(used.has(root))sc+=1.5;
 if(tex==='full'){sc+=used.size*1.6;if(!melLow&&(lowPc===root||(ctx.pedal!=null&&lowPc===ctx.pedal)||(ch.b!=null&&lowPc===ch.b)))sc+=3;else if(melLow&&melPc===root)sc+=2;else if(!melLow&&lowPc===melPc)sc-=3;if(guide.length&&gHave<Math.min(2,guide.length))sc-=1.5}
 if(tex==='triad'){if(mids.at(-1)-mids[0]<=12)sc+=2.5;else sc-=4}
 if(tex==='quartal')sc+=quartalScore(mids,ch);
 if(tex==='open'){const w=mids.at(-1)-mids[0];if(w>=13&&w<=19)sc+=2.8;else if(w<13)sc-=3;else if(w>21)sc-=3.5;else sc+=.8;if(!melLow&&(lowPc===root||lowPc===(ch.b??-1)))sc+=1.2;else if(!melLow&&mod(lowPc-root)===7)sc+=.4}
 if(tex==='shell'){const inner=others.filter((_,j)=>!(bassRole&&j===0)).map(x=>mod(x));if(inner.some(p=>guide.includes(p)))sc+=5;else sc-=6;if(ss[0]<=1)sc+=1}
 if(ss.length===2){const iv=Math.abs(mids[1]-mids[0]);if([3,4].includes(iv))sc+=4;else if([8,9].includes(iv))sc+=4.5;else if([15,16].includes(iv))sc+=3.5;else if([5,7].includes(iv))sc+=.5;else sc-=2.5;if(guide.includes(otherPcs[0]))sc+=1.5;if(tex==='bass'&&voice==='top'){if(iv<7)sc-=5}}
 if(tex==='frag'){if(guide.length&&!otherPcs.some(p=>guide.includes(p)))sc-=5}
 // harsh intervals: a semitone or ♭9 against the melody, or between other voices (unless the chord is a dominant ♭9)
 const domB9=isDom(ch.q)&&ch.q.includes('b9');for(let a=0;a<mids.length;a++)for(let b=a+1;b<mids.length;b++){const iv=mids[b]-mids[a],withMel=a===mi||b===mi;if(domB9)continue;if(iv%12===1&&withMel)sc-=6;else if(iv===13||iv===25)sc-=3.5;else if(iv===1)sc-=2.5}
 if((tex==='full'||tex==='shell')&&ctx.pedal==null&&ch.b==null&&!melLow){const bd=mod(lowPc-ch.r);if(bd===10||bd===11)sc-=2.5}
 // doubling
 const cnt={};otherPcs.forEach(p=>cnt[p]=(cnt[p]||0)+1);Object.entries(cnt).forEach(([p,n])=>{if(n>1)sc-=(+p===root?.6:2.2)*(n-1)});if(otherPcs.includes(melPc))sc-=tex==='full'?1.4:2.5;
 sc-=span*1.1;let gaps=0;for(let k=1;k<ss.length;k++)gaps+=ss[k]-ss[k-1]-1;sc-=gaps*(tex==='full'?1.6:.5);
 const opens=frets.filter(f=>f===0).length;sc+=opens*(ctx.open?2.6:.35);{const pcs0=chordPcs(ch);const colN=mids.filter((p,j)=>j!==mi&&!pcs0.includes(mod(p))&&!(bassRole&&j===0));const col=colN.length;if(tex==='quartal')sc+=Math.min(1.2,col*.8);else if(col)sc-=col*2.25+(col>1?1:0)}
 const fr=frets.filter(f=>f!=null&&f>0),avg=fr.length?fr.reduce((a,b)=>a+b,0)/fr.length:0;
 if(ctx.pos){const top=frets[mel];if(top<ctx.pos[0]||top>ctx.pos[1])sc-=Math.min(Math.abs(top-ctx.pos[0]),Math.abs(top-ctx.pos[1]))*1.1;else sc+=1.5}
 if(avg>14)sc-=(avg-14)*.5;
 if(voice==='low')sc+=mel<=1?.7:mel===2?.4:0;else if(voice==='top')sc+=mel===5?.7:mel===4?.4:mel===3?.1:-.4;
 const below=mids.slice(0,mi).map(p=>degOf(ch,mod(p))),above=mids.slice(mi+1).map(p=>degOf(ch,mod(p)));
 return {frets,mel,held:[],kind:tex,ch,score:sc,avg,below,above,degs:[...below,...above],voice,bass:others.length&&Math.min(...others)<mids[mi]?Math.min(...others):null,inner:others.slice().sort((a,b)=>a-b),key:frets.map(f=>f==null?'x':f).join('.')+'|'+mel}}
function voiceOf(frets,mel,TT){const c=C(),T=TT||c.TUNING,m=T[mel]+frets[mel];let lo=0,hi=0;frets.forEach((f,s)=>{if(f==null||s===mel)return;const p=T[s]+f;if(p<m)lo++;else if(p>m)hi++});return !lo&&!hi?'top':!hi?'top':!lo?'low':'mid'}
const CACHE=new Map();
function shapesC(ch,m,tex,ctx,voice){voice=voice||'top';const k=[ch.r,ch.q,ch.b==null?'':'b'+ch.b,m,tex,voice,ctx.pos?ctx.pos.join('-'):'',ctx.open?1:0,ctx.pedal==null?'':ctx.pedal,(ctx.T||[]).join('.')].join('|');let v=CACHE.get(k);if(!v){v=shapesFor(ch,m,tex,ctx,voice);CACHE.set(k,v);if(CACHE.size>6000)CACHE.clear()}return v.map(x=>({...x,frets:x.frets.slice()}))}
/* held: keep the other notes of the previous shape down, play only the new melody note */
function heldFrom(prev,m,ch,ctx,voice){const c=C(),T=ctx.T||c.TUNING;const keep=prev.frets.map((f,s)=>s!==prev.mel&&f!=null?{s,f,p:T[s]+f}:null).filter(Boolean);if(!keep.length)return [];const out=[];
 for(let sm=5;sm>=0;sm--){const fm=m-T[sm];if(fm<0||fm>20)continue;if(keep.some(k=>k.s===sm))continue;
  const all=[...keep,{s:sm,f:fm,p:m,mel:true}].sort((a,b)=>a.s-b.s);let ok=true;for(let k=1;k<all.length;k++)if(all[k].p<=all[k-1].p){ok=false;break}if(!ok)continue;
  const lo=keep.filter(k=>k.p<m).length,hi=keep.length-lo;const v=!hi?'top':!lo?'low':'mid';if(v!==voice)continue;
  const fr=all.map(k=>k.f).filter(f=>f>0);if(fr.length&&Math.max(...fr)-Math.min(...fr)>4)continue;
  const frets=Array(6).fill(null);keep.forEach(k=>frets[k.s]=k.f);frets[sm]=fm;const pcs=chordPcs(ch),lowK=keep.reduce((a,k)=>k.p<a.p?k:a,keep[0]),inChord=keep.every(k=>pcs.includes(mod(k.p)))&&(ch.b==null||ctx.pedal!=null||mod(lowK.p)===ch.b||lowK.p>m);
  const avg=fr.length?fr.reduce((a,b)=>a+b,0)/fr.length:0;out.push({frets,mel:sm,held:keep.map(k=>k.s),kind:'held',ch:prev.ch,heldCh:prev.ch,score:inChord?1.5:-.5,avg,below:[],above:[],degs:keep.map(k=>degOf(ch,mod(k.p))),voice:v,bass:lo?lowK.p:null,inner:keep.map(k=>k.p).sort((a,b)=>a-b),key:frets.map(f=>f==null?'x':f).join('.')+'|'+sm+'|h'})}
 return out}
/* your own notes (played at the same time as the melody, or still ringing) are always kept: these shapes add chord notes around them */
function fillFor(ch,n,fx,ctx,voice,tex,col){const c=C(),T=ctx.T||c.TUNING,pcs=chordPcs(ch),guide=guidePcs(ch),m=n.m,sm=n.melS,fm=m-T[sm],root=ch.r,melPc=mod(m);if(sm==null||fm<0||fm>20)return [];
 const base=Array(6).fill(null);base[sm]=fm;for(const e of fx){if(e.s===sm||base[e.s]!=null)return [];base[e.s]=e.f}
 const fixedP=fx.map(e=>e.m).concat(m),fr0=base.filter(f=>f!=null&&f>0),lo=fr0.length?Math.max(1,Math.max(...fr0)-4):1,hi=fr0.length?Math.min(20,Math.min(...fr0)+4):5;
 const free=[0,1,2,3,4,5].filter(s=>base[s]==null);
 const opts=free.map(s=>{const o=[null];for(let f=0;f<=20;f++){if(f>0&&(f<lo||f>hi))continue;const p=T[s]+f;if(!pcs.includes(mod(p))||fixedP.includes(p))continue;if(voice==='top'&&p>m)continue;if(voice==='low'&&p<m)continue;o.push(f)}return o});
 const target=tex==='smart'?[5,4,3,2][col]:({full:5,triad:3,quartal:3,shell:3,dyad:2,frag:3,bass:2})[tex]||4;const out=[],acc=[];
 const rec=k=>{if(k===free.length){const frets=base.slice();let added=0;free.forEach((s,j)=>{if(acc[j]!=null){frets[s]=acc[j];added++}});if(added>3)return;
   const ss=[],mids=[];for(let s=0;s<6;s++)if(frets[s]!=null){ss.push(s);mids.push(T[s]+frets[s])}const isAdd=s=>base[s]==null&&frets[s]!=null;
   for(let j=1;j<ss.length;j++)if((isAdd(ss[j])||isAdd(ss[j-1]))&&mids[j]<=mids[j-1])return;
   const fretted=frets.filter(f=>f!=null&&f>0),span=fretted.length?Math.max(...fretted)-Math.min(...fretted):0;if(added&&span>4)return;
   const mi=ss.indexOf(sm),texS=ss.length>=4?'full':ss.length===3?'triad':'dyad';
   const x=scoreShape({frets,mel:sm,mi,mids,ss,ch,tex:texS,span,guide,root,melPc,ctx,voice,bassRole:false});
   x.score-=Math.abs(ss.length-target)*1.3;if(!added)x.score+=.8;x.kind=added?'fill':'yours';x.held=fx.filter(e=>e.ring).map(e=>e.s);x.added=free.filter((s,j)=>acc[j]!=null);x.addedDegs=x.added.map(s=>degOf(ch,mod(T[s]+frets[s])));x.key=frets.map(f=>f==null?'x':f).join('.')+'|'+sm+'|y';out.push(x);return}
  for(const f of opts[k]){acc.push(f);rec(k+1);acc.pop()}};rec(0);return out}
const fixOK=(x,n)=>x.mel===n.melS&&n.fix.every(e=>x.frets[e.s]===e.f);
function singleFor(m,ctx){const c=C(),T=ctx.T||c.TUNING,out=[];for(let s=5;s>=0;s--){const f=m-T[s];if(f<0||f>20)continue;const frets=Array(6).fill(null);frets[s]=f;out.push({frets,mel:s,held:[],kind:'single',score:-7+(s>=3?.5:0)-(f>12?.4:0),avg:f,degs:[],key:frets.map(f=>f==null?'x':f).join('.')+'|'+s+'|s'})}return out}
// An explicit accompaniment break keeps every written part, even a wide grip.
// It is a choice, never an automatic inference from the melody or chord name.
function notesOnlyFor(n,ctx,ch){const T=ctx.T||C().TUNING,sm=n.special?n.special.s:n.melS??n.s,f=n.special?n.special.f:n.m-T[sm];
 if(!Number.isInteger(sm)||sm<0||sm>5||!Number.isFinite(f)||f<0)return null;
 const frets=Array(6).fill(null);frets[sm]=f;
 for(const e of n.fix||[]){if(!Number.isInteger(e.s)||e.s<0||e.s>5||!Number.isFinite(e.f)||e.f<0||frets[e.s]!=null)return null;frets[e.s]=e.f}
 const inner=frets.flatMap((f,s)=>f==null||s===sm?[]:[T[s]+f]).sort((a,b)=>a-b),fr=frets.filter(f=>f>0);
 return {frets,mel:sm,held:(n.fix||[]).filter(e=>e.ring).map(e=>e.s),kind:n.special?n.special.kind:inner.length?'yours':'single',score:0,avg:fr.length?fr.reduce((a,b)=>a+b,0)/fr.length:0,
  inner,bass:inner.length&&inner[0]<n.m?inner[0]:null,voice:voiceOf(frets,sm,T),ch,melDeg:n.special?'':degOf(ch,mod(n.m)),notesOnly:true,key:'notes-only'}
}

/* ---------- movement between two shapes ---------- */
/* Match ordered accompaniment pitches across changes of density. The bass keeps
   its own identity; entering/leaving voices have a cost instead of a free drop. */
const HZ_VLW={triad:.2,open:.18,quartal:.2,dyad:.2,frag:.18,shell:.12,full:.07,held:0,bass:.06};
function innerParts(s){const a=s.inner||[];return Number.isFinite(s.bass)&&a[0]===s.bass?a.slice(1):a}
function innerMove(A,B,w){const gap=4*w;let row=Array.from({length:B.length+1},(_,j)=>j*gap);
 for(let i=1;i<=A.length;i++){const next=[i*gap];for(let j=1;j<=B.length;j++)next[j]=Math.min(row[j]+gap,next[j-1]+gap,row[j-1]+Math.abs(A[i-1]-B[j-1])*w-(A[i-1]===B[j-1]?.15:0));row=next}return row[B.length]}
function voiceMove(a,b){const w=Math.max(HZ_VLW[a.kind]??.08,HZ_VLW[b.kind]??.08);if(!w||a.kind==='dead'||b.kind==='dead'||a.kind==='harm'||b.kind==='harm')return 0;
 // Keep the existing lowest-melody upper-voice scorer until it is separately auditioned.
 if(a.voice==='low'||b.voice==='low'){if(!a.inner?.length||!b.inner?.length)return 0;const A=a.inner.slice().reverse(),B=b.inner.slice().reverse(),k=Math.min(A.length,B.length);let d=0,same=0;for(let i=0;i<k;i++){const x=Math.abs(A[i]-B[i]);d+=Math.min(x,7);if(x===0)same++}return w*d-.15*same}
 const bass=Number.isFinite(a.bass)&&Number.isFinite(b.bass)?Math.min(Math.abs(a.bass-b.bass),7)*w-(a.bass===b.bass?.15:0):0;
 return bass+innerMove(innerParts(a),innerParts(b),w)}
let OPEN_RING=false;
// The bass has its own register: fourths/fifths are ordinary; larger jumps add a soft cost.
// Use sounding pitches, not pitch classes or the inner-voice matcher capped at seven semitones.
function bassMove(a,b){if(!Number.isFinite(a.bass)||!Number.isFinite(b.bass))return 0;return Math.max(0,Math.abs(a.bass-b.bass)-7)}
// A solo melody fill does not make the previous bass register disappear. This is a
// scoring reference, not a held/sounding note; written rests and unpitched notes reset it.
function bassAfter(x,previous,voice){return Number.isFinite(x.bass)?x.bass:x.kind==='single'&&voice!=='low'?previous:undefined}
// Requested tonal home endings may use root or first inversion. Keep open/modal,
// explicit bass/pedal choices and locked shapes on their existing paths.
function homeBassRank(x,ch,K,mode,melody){const E=W.GuitarLabEndingPolicy;if(!E||!Number.isFinite(x.bass)||E.rank(ch,{key:K,mode,melody,pitches:chordPcs(ch)})!==2)return 0;return [0,mode==='minor'?3:4].includes(mod(x.bass-K))?1:0}
function moveCost(a,b,lastBass){let c=Math.abs((a.avg||0)-(b.avg||0))*.55+voiceMove(a,b)+bassMove({bass:lastBass},b);if(OPEN_RING)for(let s=0;s<6;s++)if(a.frets[s]===0&&b.frets[s]===0&&s!==b.mel)c-=.35;if(Math.abs((a.avg||0)-(b.avg||0))>5)c+=2.5;c+=Math.abs(a.mel-b.mel)*.45;
 let ch=0;for(let s=0;s<6;s++){const x=a.frets[s],y=b.frets[s];if(s===b.mel)continue;if(y==null)continue;if(x!==y)ch++}c+=ch*.35;
 const ta=a.frets[a.mel],tb=b.frets[b.mel];if(ta>0&&tb>0)c+=Math.max(0,Math.abs(ta-tb)-4)*.4;return c}

/* ---------- arrange a whole melody ---------- */
function arrange(inp){const c=C();if(!c||!inp||!inp.notes||!inp.notes.length)return null;
 const {notes,slots,segOf,K,mode}=inp,tex=inp.texture||'smart';if(tex==='classic')return null;OPEN_RING=!!inp.open;const vDef=inp.voice||'top',vLocks=inp.voiceLocks||{},voiceAt=i=>vLocks[i]||vDef;const ctx={pos:inp.pos||null,open:!!inp.open,pedal:inp.pedal==null?null:inp.pedal,T:inp.tuning&&inp.tuning.length===6?inp.tuning:c.TUNING};
 const triads=diatonicTriads(K,mode);const N=notes.length;const cands=[];
 const WT={full:[3,2,-1,-3],shell:[2,1.5,.5,-1.5],triad:[1,.5,1.5,.5],dyad:[-1,-1,1,1.5],frag:[0,0,0,0],bass:[0,0,0,0]};
 const col=(first,L)=>first?0:L>=2?1:L>=1?2:3;
 const want=(t,first,L)=>tex==='smart'?WT[t][col(first,L)]:0;
 const heldW=(first,L,passing)=>passing?3:tex==='smart'?[-.5,0,.5,1.5][col(first,L)]:(L<=.5?.5:-2);
 const singleW=(first,L)=>tex==='smart'?[-6,-6,-5,-2.5][col(first,L)]:-6;
 for(let i=0;i<N;i++){const n=notes[i],so=segOf[i],ch={...slots[so.i]},first=so.k===0,L=n.st?Math.min(n.len||1,.5):(n.len||1),pc=mod(n.m);const pcs=chordPcs(ch),isCT=pcs.includes(pc),tens=!isCT&&tensionOf(ch,pc),v=voiceAt(i);
  const lists=[];const texs=tex==='smart'?(ctx.pedal!=null?['full','shell']:v==='low'?['full','triad','dyad']:v==='mid'?['full','triad','shell']:['full','triad','shell','dyad']):[tex==='dyad'&&v==='mid'?'triad':tex==='shell'&&v==='low'?'full':tex==='bass'&&v==='low'?'dyad':tex];
  const addT=(arr,t,extra,pen)=>{if(!arr.length)return;const mx=Math.max(...arr.map(x=>x.score));arr.forEach(x=>{x.q=x.score-mx;x.score=want(t,first,L)+.6*x.q-(pen||0);Object.assign(x,extra);lists.push(x)})};
  if(n.special){const frets=Array(6).fill(null);frets[n.special.s]=n.special.f;lists.push({frets,mel:n.special.s,held:[],kind:n.special.kind,score:0,avg:n.special.f,degs:[],key:frets.map(f=>f==null?'x':f).join('.')+'|'+n.special.s+'|'+n.special.kind,ch,melDeg:n.special.kind==='dead'?'':degOf(ch,pc)})}
  else if(n.fix){const chs=[];if(isCT||tens)chs.push({ch,extra:{melDeg:isCT?degOf(ch,pc):tens,tension:!!tens},pen:tens?.6:0});else{const nextCh=segOf[i+1]&&segOf[i+1].i!==so.i?slots[segOf[i+1].i]:null;if(nextCh&&chordPcs(nextCh).includes(pc))chs.push({ch:{...nextCh},extra:{passing:'early',melDeg:degOf(nextCh,pc)},pen:.8});triads.forEach(t=>{const pch={r:t.r,q:t.q};if(chs.length<3&&chordPcs(pch).includes(pc)&&!chs.some(p=>p.ch.r===pch.r))chs.push({ch:pch,extra:{passing:'passing',melDeg:degOf(pch,pc)},pen:1.8})});chs.push({ch,extra:{melDeg:c.degreeName(mod(pc-ch.r))},pen:.4})}
   for(const o of chs){const arr=fillFor(o.ch,n,n.fix,ctx,v,tex,col(first,L));if(!arr.length)continue;const mx=Math.max(...arr.map(x=>x.score));arr.forEach(x=>{x.score=.6*(x.score-mx)-o.pen;Object.assign(x,o.extra);lists.push(x)})}}
  else if(isCT||tens){for(const t of texs)addT(shapesC(ch,n.m,t,ctx,v).sort((a,b)=>b.score-a.score).slice(0,10),t,{melDeg:isCT?degOf(ch,pc):tens,tension:!!tens},tens?.6:0)}
  else{ // passing note: a passing chord that contains it (the next chord early, or a chord from the key)
   const nextCh=segOf[i+1]&&segOf[i+1].i!==so.i?slots[segOf[i+1].i]:null;const pass=[];if(nextCh&&chordPcs(nextCh).includes(pc))pass.push({ch:{...nextCh},label:'early'});
   triads.forEach(t=>{const pch={r:t.r,q:t.q};if(chordPcs(pch).includes(pc)&&!pass.some(p=>p.ch.r===pch.r))pass.push({ch:pch,label:'passing'})});
   for(const p of pass.slice(0,3))for(const t of texs){if(t==='bass'||t==='shell')continue;const tt=t==='full'&&L<1?'triad':t;addT(shapesC(p.ch,n.m,tt,ctx,v).sort((a,b)=>b.score-a.score).slice(0,5),tt,{passing:p.label,melDeg:degOf(p.ch,pc)},(p.label==='early'?.8:1.8)+(L<=.5?1.2:0))}}
  if(!n.special&&(!n.fix||!lists.length))singleFor(n.m,ctx).forEach(x=>{x.score+=singleW(first,L)+7;x.melDeg=isCT?degOf(ch,pc):tens||c.degreeName(mod(pc-ch.r));lists.push(x)});
  lists.forEach(x=>{if(!x.ch)x.ch=ch;x.slotCh=ch;x.first=first;x.len=L;x.isCT=isCT;x.isPassing=!isCT&&!tens;if(n.legIn)x.score-=3;else if(n.tieIn&&!first)x.score-=1.5});
  const seen=new Map();lists.forEach(x=>{const k=x.key;if(!seen.has(k)||seen.get(k).score<x.score)seen.set(k,x)});cands.push([...seen.values()].sort((a,b)=>b.score-a.score).slice(0,40))}
 // DP with held shapes derived from the previous note's best states
 const locks=inp.locks||{};const best=[];
 for(let i=0;i<N;i++){const n=notes[i],so=segOf[i],ch=slots[so.i];let list=cands[i];
  if(i>0){const prev=best[i-1].map((b,j)=>({b,j})).filter(x=>x.b).sort((x,y)=>y.b.v-x.b.v).slice(0,10);const L=n.st?Math.min(n.len||1,.5):(n.len||1),pcs=chordPcs(ch),isCT=pcs.includes(mod(n.m)),v=voiceAt(i);
   prev.forEach(({j})=>{const pc=cands[i-1][j];if(pc.kind==='single')return;if(!n.special)heldFrom(pc,n.m,ch,ctx,v).forEach(h=>{if(n.fix&&!fixOK(h,n))return;const sameChord=segOf[i-1].i===so.i;if(!sameChord&&h.score<1)return;const tens2=!isCT&&tensionOf(ch,mod(n.m));const carry=so.carry&&h.score>=1;h.score=heldW(so.k===0&&!carry,L,!isCT&&!tens2)+(sameChord||carry?0:-1.5)+(carry?2:0)+(h.score<1?-1:0)+(n.legIn||n.tieIn?(h.mel===pc.mel?3:(n.sameStr?-6:1)):0);h.src=j;h.melDeg=isCT?degOf(ch,mod(n.m)):tensionOf(ch,mod(n.m))||C().degreeName(mod(n.m-ch.r));h.slotCh=ch;h.len=L;h.isCT=isCT;h.isPassing=!isCT;h.key+='<'+j;list.push(h)})});cands[i]=list}
  const lk=locks[i];let allowed=list.map((_,j)=>j);if(lk){const hit=list.map((x,j)=>x.key.split('<')[0]===lk?j:-1).filter(j=>j>=0);if(hit.length)allowed=hit}
  const row=list.map(()=>null);
  for(const j of allowed){const x=list[j];if(i===0){row[j]={v:x.score,back:-1,bass:bassAfter(x,undefined,voiceAt(i))};continue}
   if(x.src!=null){const pb=best[i-1][x.src];if(pb)row[j]={v:pb.v+x.score-.2,back:x.src,bass:bassAfter(x,notes[i-1].gap>0?undefined:pb.bass,voiceAt(i))};continue}
   let bv=-1e9,bk=-1;best[i-1].forEach((pb,k)=>{if(!pb)return;const v=pb.v-moveCost(cands[i-1][k],x,notes[i-1].gap>0?undefined:pb.bass)-(n.sameStr&&cands[i-1][k].mel!==x.mel?6:0);if(v>bv){bv=v;bk=k}});if(bk>=0)row[j]={v:bv+x.score,back:bk,bass:bassAfter(x,notes[i-1].gap>0?undefined:best[i-1][bk].bass,voiceAt(i))}}
  best.push(row)}
 const lastCh=slots[segOf[N-1].i],home=inp.closeBass&&voiceAt(N-1)==='top'&&inp.pedal==null&&lastCh.b==null;let bj=-1,bv=-1e9,br=-1;best[N-1].forEach((b,j)=>{if(!b)return;const r=home?homeBassRank(cands[N-1][j],lastCh,K,mode,notes[N-1].m):0;if(r>br||(r===br&&b.v>bv)){bv=b.v;bj=j;br=r}});if(bj<0)return null;
 const path=[];for(let i=N-1;i>=0;i--){path.unshift(bj);bj=best[i][bj].back}
 const shapes=path.map((j,i)=>finish(cands[i][j],notes[i],segOf[i],slots,ctx));
 const alts=cands.map((list,i)=>{const seen=new Set(),out=[];list.slice().sort((a,b)=>b.score-a.score).forEach(x=>{const k=x.key.split('<')[0];if(seen.has(k))return;seen.add(k);out.push({key:k,kind:x.kind,frets:x.frets,mel:x.mel,score:x.score})});const cur=shapes[i].key,top=out.slice(0,14);if(!top.some(o=>o.key===cur)){const x=out.find(o=>o.key===cur);if(x)top[13]=x}return top});
 return {shapes,alts,tex,score:bv}}
function finish(x,n,so,slots,ctx){const c=C(),TT=ctx&&ctx.T||c.TUNING;const slotCh=slots[so.i];const chName=x.ch&&(x.ch.r!==slotCh.r||x.ch.q!==slotCh.q)?c.chordName(x.ch.r,x.ch.q):'';
 const v=voiceOf(x.frets,x.mel,TT),b=(x.below||[]).join(' + '),a=(x.above||[]).join(' + ');let desc;
 if(x.notesOnly)desc='Your written notes only; no added chord notes';
 else if(x.kind==='dead')desc='Muted note: no harmony, just the rhythm';
 else if(x.kind==='harm')desc='Harmonic, played on its own so it rings clearly';
 else if(x.kind==='yours')desc=(x.held&&x.held.length?'Your notes as you wrote them, with your held note still ringing':'Your notes, exactly as you wrote them');
 else if(x.kind==='fill')desc=`Your notes + the ${(x.addedDegs||[]).join(' + ')} from the chord`;
 else if(x.kind==='held')desc=`Hold the other notes down and move the melody${x.isPassing?' (passing note)':''}`;
 else if(x.kind==='single')desc='Melody alone';
 else if(x.frets.filter(f=>f!=null).length===2){const o=x.frets.findIndex((f,s)=>f!=null&&s!==x.mel);const iv=o>=0?Math.abs((TT[x.mel]+x.frets[x.mel])-(TT[o]+x.frets[o])):0;const nm={3:'3rd',4:'3rd',8:'6th',9:'6th',5:'4th',7:'5th',15:'10th',16:'10th',12:'octave'}[iv]||'harmony note';desc=v==='low'?`A ${nm} above: the ${a} over the melody`:`A ${nm} below: the ${b} under the melody`}
 else desc=`${KINDN[x.kind]||'Shape'}: `+(v==='low'?`melody on the bottom, ${a} above it`:v==='mid'?`melody in the middle, ${b} below and ${a} above`:`${b} under the melody`);
 if(x.passing)desc=`${x.passing==='early'?'Next chord early':'Passing chord'} ${chName}. `+desc;
 return {frets:x.frets.slice(),mel:x.mel,top:x.mel,topFret:x.frets[x.mel],held:x.held||[],kind:x.kind,desc,melDeg:x.melDeg||'',chName,passing:x.passing||'',avg:x.avg||0,tex:x.kind,voice:v,key:x.key.split('<')[0],...(x.notesOnly?{notesOnly:true}:{})}}
const VOICES=[{id:'top',name:'Top',desc:'The melody is the highest note of every shape, so it sings out clearly.'},{id:'mid',name:'Middle',desc:'Chord notes above and below the melody: a woven, inner-voice sound.'},{id:'low',name:'Bottom',desc:'The melody is the lowest note, with the harmony ringing above it, like a bass line that sings.'}];
function notesOnlyShape(n,ch,tuning){const ctx={T:tuning},x=notesOnlyFor(n,ctx,ch);return x?finish(x,n,{i:0},[ch],ctx):null}
W.GuitarLabArrange={TEX,TEXN,VOICES,arrange,shapesFor,chordPcs,voiceOf,notesOnlyShape};
})();
