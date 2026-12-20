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
 const ok=await V.playExt(c,{from:0,to:span+.02,loop:!!o.loop,speed:hzView().speed,chordGain:hzView().chordGain,click:hzView().click,countIn:false,onPos:q=>{if(o.onPos)o.onPos(q);hzOnPos(q,tok);hzProgMark(q)},onEnd:()=>{if(hz.playing&&hz.playing.token===tok){hzPlayEnded();hzProgMark(-1);hzProgBar();if(o.onEnd)o.onEnd()}},onError:m=>hzSay(m)});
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
/* Swap chord on "Your chords" changes the chord in your progression.
   A loaded A/B option is an independent copy, so rendering it never writes that store. */
function hzProgSyncFromOpt(){if(!hz.prog||hz.style!=='yours')return;const opt=curOpt();if(!opt||!opt.yours||!opt.edited||opt.versionCopy)return;let ch=false;opt.slots.forEach(s=>{const c=hz.prog.chords[s.pi];if(!c)return;if(c.r!==s.ch.r||c.q!==s.ch.q){const x=hzMakeChord({r:s.ch.r,q:s.ch.q,bass:s.ch.b},null);Object.assign(c,{r:x.r,q:x.q,pcs:x.pcs,bass:x.bass,frets:x.frets,label:x.label,why:'your swap'});ch=true}});if(ch){hzProgStore();hzProgBar()}}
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
