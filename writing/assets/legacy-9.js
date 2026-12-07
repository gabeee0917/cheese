(()=>{'use strict';
/* ===== Chord Jam: play a chord into the mic, get a musically sensible next chord ===== */
const C=window.GuitarLabCore;if(!C){console.warn('Chord Jam: missing guitar core');return;}
const $=id=>document.getElementById(id),mod=C.mod,R=C.ROOTS;
const DN=['1','♭2','2','♭3','3','4','♭5','5','♭6','6','♭7','7'];
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const pcsOf=(r,q)=>[...new Set(C.CHORDS[q].map(d=>mod(r+C.DEG[d])))];
const nameOf=c=>C.chordName(c.r,c.q);
const FAM={maj:'M',maj7:'M',add9:'M','6':'M','6/9':'M',maj9:'M',maj13:'M','7':'D','9':'D','13':'D','7b9':'D','7#9':'D','11':'D',min:'m',m7:'m',m6:'m',m9:'m',madd9:'m',m11:'m',m13:'m',sus2:'s',sus4:'s','7sus4':'s',m7b5:'o',dim7:'o',aug:'+','5':'5'};
const fam=q=>FAM[q]||'M';
const majorish=q=>fam(q)==='M'||fam(q)==='D';
const same=(a,b)=>a&&b&&a.r===b.r&&a.q===b.q;
/* ---------------- key ---------------- */
const STEPS={major:[0,2,4,5,7,9,11],minor:[0,2,3,5,7,8,10]};
const DQ={major:{tri:['maj','min','min','maj','maj','min','m7b5'],sev:['maj7','m7','m7','maj7','7','m7','m7b5'],adv:['6/9','m9','m7','maj9','13','m11','m7b5']},
          minor:{tri:['min','m7b5','maj','min','min','maj','maj'],sev:['m7','m7b5','maj7','m7','m7','maj7','7'],adv:['m9','m7b5','maj9','m11','m7','maj9','13']}};
const S={lastAvg:3,key:{t:7,mode:'major'},keyAuto:true,cur:null,sug:null,queue:[],hist:[],phrasePos:0,shown:[],detected:null,muteUntil:0,style:'song',colour:'tri',phrase:4,follow:true};
const scale=K=>STEPS[K.mode].map(s=>mod(K.t+s));
function dia(i,K=S.key,colour=S.colour){const q=DQ[K.mode][colour][i];return {r:mod(K.t+STEPS[K.mode][i]),q}}
const degOf=(c,K=S.key)=>DN[mod(c.r-K.t)];
function diaIndex(c,K=S.key){for(let i=0;i<7;i++){const d=dia(i,K,'tri');if(d.r===c.r&&(fam(d.q)===fam(c.q)||(fam(d.q)==='o'&&fam(c.q)==='o')||(fam(c.q)==='D'&&fam(d.q)==='M')||fam(c.q)==='s'||fam(c.q)==='5'))return i}return -1}
function keyName(K){return R[K.t]+' '+K.mode}
function inferKey(hist){
  if(!hist.length)return S.key;
  const scoreKey=K=>{const sc=scale(K);let s=0;hist.slice(-8).forEach((c,i,a)=>{const w=.6+.4*(i+1)/a.length;const p=pcsOf(c.r,c.q);s+=w*p.filter(x=>sc.includes(x)).length/p.length;if(c.r===K.t&&((K.mode==='major'&&majorish(c.q))||(K.mode==='minor'&&fam(c.q)==='m')))s+=w*(i===0?.9:.5);if(mod(c.r-K.t)===7&&majorish(c.q))s+=.25*w});return s};
  let best=null,bs=-1;for(let t=0;t<12;t++)for(const mode of ['major','minor']){const K={t,mode},v=scoreKey(K);if(v>bs+1e-9){bs=v;best=K}}
  const cur=scoreKey(S.key);return hist.length===1||bs>cur+(hist.length<4?.5:1.1)?best:S.key;
}
/* ---------------- voice leading ---------------- */
function vlInfo(a,b){const A=pcsOf(a.r,a.q),B=pcsOf(b.r,b.q);const keep=B.filter(p=>A.includes(p));const moves=[];let cost=0;
  B.filter(p=>!A.includes(p)).forEach(p=>{let best=null;A.forEach(x=>{const d=((p-x+18)%12)-6;if(!best||Math.abs(d)<Math.abs(best.d))best={from:x,d}});if(best){moves.push({from:best.from,to:p,d:best.d});cost+=Math.abs(best.d)}});
  return {keep,moves,cost}}
function vlText(a,b){const v=vlInfo(a,b);const parts=[];if(v.keep.length)parts.push('keeps '+v.keep.map(p=>R[p]).join(' '));v.moves.forEach(m=>parts.push(`${R[m.from]}→${R[m.to]} (${m.d>0?'+':'−'}${Math.abs(m.d)})`));return parts.join(' · ')}
/* ---------------- move library ---------------- */
const MOTION=d=>({0:'stays on the same root',1:'slides up a semitone',2:'steps up',3:'moves up a minor 3rd',4:'moves up a major 3rd',5:'moves up a 4th (the strongest root motion)',6:'jumps a tritone',7:'moves up a 5th',8:'drops a major 3rd',9:'drops a minor 3rd',10:'steps down',11:'slides down a semitone'})[mod(d)];
const WHY={'5>1':'Tension resolving home: the strongest move there is.','2>5':'2 to 5 winds up the spring; 1 is the natural next stop.','4>5':'Lift from 4 to 5: builds tension that wants to land.','1>4':'Out of home to the 4: warm and open.','1>5':'Straight to the 5: instant tension.','1>6':'To the 6: home\'s darker twin, it shares two notes with 1.','6>4':'6 to 4: the pop drop (think 1–5–6–4).','6>2':'Down a 5th: starts a chain that rolls 2 → 5 → 1.','5>6':'Deceptive move: sounds like it\'s going home, lands on the 6 instead.','4>1':'4 back to 1: the soft "amen" landing.','3>6':'Down a 5th: smooth and a bit moody.','3>4':'A gentle step up into the 4.','2>4':'Shares two notes: a soft shift sideways.','1>2':'Steps up to the 2: starts a 2–5–1 into home.','1>3':'To the 3: a sideways, wistful move.','4>2':'Shares two notes, then wants the 5.','4>6':'Step down a 3rd: sad-sweet colour.','6>5':'Step down to the 5: sets up a return home.','5>4':'Backs off the tension instead of resolving: very rock.','7>1':'The 7 chord is all leading tone: it falls straight into 1.',
 'm1>4':'Out of home to the minor 4: moody and heavy.','m1>♭6':'Down to the ♭6: big, cinematic minor sound.','m1>♭7':'Down a step to ♭7: the classic minor rock move.','m1>♭3':'Up to the relative major: the song brightens.','m1>5':'To the minor 5: restless but not pushy.','m♭3>♭6':'Down a 3rd: lush, cinematic.','m♭3>♭7':'Up a 5th: open and anthemic.','m♭3>4':'Steps up into the minor 4.','m4>5':'Builds tension toward home.','m4>1':'Minor 4 back to 1: a sombre amen.','m4>♭7':'Up a 4th: pushes toward the relative major.','m5>1':'Back home, gently.','m♭6>♭7':'Climbs a step: the epic minor build.','m♭6>5':'Semitone fall onto the 5: dramatic.','m♭6>4':'Drops a 3rd: brooding.','m♭7>1':'Up a step back home: the Aeolian cadence (no leading tone, very rock).','m♭7>♭3':'Up a 4th to the relative major: lifts the mood.','m♭7>♭6':'Steps down: a sad descending line.','m2>5':'Half-diminished 2 into the 5: the minor 2–5.'};
const TABLE={major:{0:[[3,3],[4,3],[5,3],[1,2],[2,.8]],1:[[4,6],[3,1.2],[0,.6]],2:[[5,4],[3,3],[1,1]],3:[[4,4],[0,3],[1,2],[5,1.2]],4:[[0,6],[5,2.5],[3,1]],5:[[3,4],[1,3],[4,2],[2,.8]],6:[[0,5],[2,1]]},
             minor:{0:[[3,3],[5,3],[6,3],[2,2],[4,1.5]],1:[[4,5],[6,1]],2:[[5,3],[6,3],[3,2]],3:[[4,3.5],[0,3],[6,2]],4:[[0,5],[5,2]],5:[[6,4],[4,2.5],[3,2],[2,1]],6:[[0,4],[2,3],[5,1.5]]}};
const STYLES={
  song:{label:'Songwriter',w:{pull:6,smooth:2,borrow:1.4,sus:1,sec:.7,jazz:0,film:.2}},
  smooth:{label:'Smooth voice leading',w:{pull:2,smooth:6,borrow:1,sus:1,sec:.5,jazz:.3,film:.6}},
  colour:{label:'Borrowed & colour',w:{pull:2,smooth:1.5,borrow:4.5,sus:2,sec:1,jazz:.3,film:1.6}},
  jazz:{label:'Jazz moves',w:{pull:3,smooth:1.5,borrow:1,sus:.4,sec:3,jazz:4,film:.3}},
  mix:{label:'Mix of everything',w:{pull:2.5,smooth:2,borrow:2,sus:1.5,sec:1.5,jazz:1.2,film:1}}};
const TAG={pull:'In the key',smooth:'Smooth voice leading',borrow:'Borrowed chord',sus:'Sus & resolve',sec:'Secondary 5',jazz:'Jazz move',film:'Cinematic',follow:'Planned',home:'Phrase ending'};
function colourQ(q){if(S.colour==='tri')return q;const up=S.colour==='sev'?{maj:'maj7',min:'m7'}:{maj:'maj9',min:'m9'};return up[q]||q}
const domQ=T=>S.colour==='adv'?(T&&fam(T.q)==='m'?'7b9':'13'):'7';const twoQ=()=>S.colour==='adv'?'m9':'m7';const oneQ=minor=>minor?(S.colour==='adv'?'m9':'m7'):(S.colour==='adv'?'6/9':'maj7');
function candidates(cur){
  const K=S.key,out=[],ki=diaIndex(cur),dg=degOf(cur),minor=K.mode==='minor',col=S.colour==='tri'&&S.style==='jazz'?'sev':S.colour;
  const D=i=>dia(i,K,col);
  const add=(c,type,w,why,then=[],label)=>{if(!c||same(c,cur)||w<=0)return;out.push({r:mod(c.r),q:c.q,type,w,why,then,label})};
  const deg=c=>degOf(c);
  // pull: functional moves inside the key
  if(ki>=0)TABLE[K.mode][ki].forEach(([j,w])=>{const c=D(j),k=(minor?'m':'')+DN[STEPS[K.mode][ki]]+'>'+DN[STEPS[K.mode][j]];add(c,'pull',w,WHY[k]||`Root ${MOTION(c.r-cur.r)}.`)});
  else{ // a chord from outside the key: lean back in
    const one=D(0),five=D(4);
    if(fam(cur.q)==='D'||fam(cur.q)==='M'){const t={r:mod(cur.r+5)};const j=[0,1,2,3,4,5,6].find(i=>D(i).r===t.r);if(j!=null)add(D(j),'pull',6,`This chord is a 5: it falls a 4th onto ${nameOf(D(j))}.`)}
    add(one,'pull',3,'Back inside the key, straight home.');add(five,'pull',1.5,'Back into the key via the 5.');add(D(3),'pull',1.2,'Back inside the key on the 4.');
  }
  // smooth: anything in or near the key with good common tones
  const pool=[...[0,1,2,3,4,5,6].map(D)];
  if(!minor)pool.push({r:K.t+3,q:'maj'},{r:K.t+5,q:'min'},{r:K.t+8,q:'maj'},{r:K.t+10,q:'maj'});else pool.push({r:K.t+5,q:'maj'},{r:K.t+7,q:'7'});
  pool.forEach(c=>{c={r:mod(c.r),q:c.q};if(same(c,cur))return;const v=vlInfo(cur,c);if(v.keep.length>=1&&v.cost<=3){const inKey=pcsOf(c.r,c.q).every(x=>scale(K).includes(x));add(c,'smooth',(inKey?1:.45)*(v.keep.length*1.4+1)/(v.cost+.6),`Hardly anything moves: ${vlText(cur,c)}.`)}});
  // borrowed (parallel key)
  if(!minor){
    const iv={r:K.t+5,q:colourQ('min')},b6={r:K.t+8,q:colourQ('maj')},b7={r:K.t+10,q:colourQ('maj')},b3={r:K.t+3,q:colourQ('maj')};
    if(ki===3)add(iv,'borrow',4,'The 4 turns minor, borrowed from the parallel minor. Melts back to 1.',[{c:D(0),why:'Minor 4 → 1: the bittersweet landing.'}]);
    if(ki===0){add(b7,'borrow',3,'♭7, borrowed from the parallel minor: a Mixolydian lift. Falls back to 1 or 4.',[{c:D(0),why:'♭7 → 1: up a step, home with a rock edge.'}]);
      add(b6,'borrow',2.5,'♭6: a big, dark-major colour from the parallel minor.',[{c:b7,why:'♭6 → ♭7 climbs…'},{c:D(0),why:'…and ♭7 → 1 lands home. The "victory" cadence.'}]);
      add(D(3),'borrow',1.5,'Up to the 4 first, so it can turn minor next.',[{c:iv,why:'Same root, the 3 drops a semitone: borrowed minor 4.'},{c:D(0),why:'Minor 4 → 1: the bittersweet landing.'}]);
      add(b3,'borrow',1.2,'♭3, from the parallel minor: bluesy and bold.',[{c:D(3),why:'♭3 → 4: climbs back into the key.'}])}
    if(ki===4)add(b6,'borrow',2.5,'Swerves off the 5 onto ♭6: a borrowed deceptive move.',[{c:b7,why:'♭6 → ♭7 keeps climbing…'},{c:D(0),why:'…and lands home.'}]);
    if(ki===5)add({r:K.t+8,q:colourQ('maj')},'borrow',2,'6 slides down a semitone to ♭6: a descending line borrowed from minor.',[{c:D(4),why:'Keep sliding: ♭6 → 5.'}]);
    if(ki===1||ki===3)add(b7,'borrow',1.5,'Steps to ♭7, borrowed: sets up a "backdoor" return to 1.',[{c:D(0),why:'♭7 → 1: the backdoor home.'}]);
  }else{
    const IV={r:K.t+5,q:colourQ('maj')},V7={r:K.t+7,q:domQ({q:'min'})},I={r:K.t,q:colourQ('maj')};
    if(ki===0||ki===6)add(IV,'borrow',3,'Major 4 in a minor key: the Dorian lift (Santana, Daft Punk).',[{c:D(0),why:'Back to minor 1: Dorian vamp.'}]);
    if(ki===3||ki===5||ki===2)add(V7,'borrow',3.5,'The 5 turned major (harmonic minor): a real leading tone pulling home.',[{c:D(0),why:'5 → 1 with a leading tone: full resolution.'}]);
    if(ki===4&&S.phrasePos>=S.phrase-2)add(I,'borrow',2,'Picardy ending: finish the minor phrase on a major 1.');
  }
  // sus & resolve
  if(majorish(cur.q))add({r:cur.r,q:fam(cur.q)==='D'?'7sus4':'sus4'},'sus',2,'Same root, the 3 lifts to 4: a suspension that wants to fall back.',[{c:{r:cur.r,q:cur.q},why:'The 4 drops back to the 3: resolution.'}]);
  if(fam(cur.q)==='m')add({r:cur.r,q:'sus2'},'sus',1.2,'Same root, the ♭3 drops to 2: opens the chord up. Neither major nor minor.',[{c:cur,why:'Back to the minor colour.'}]);
  {const five=D(4);if(ki!==4)add({r:five.r,q:'7sus4'},'sus',ki===1||ki===3?2.2:1,'5 chord with a suspended 4: tension with softer edges.',[{c:{r:five.r,q:domQ(D(0))},why:'Release the sus: full dominant pull…'},{c:D(0),why:'…and home.'}])}
  // secondary dominants: borrow the "5 of" any chord in the key
  [1,2,3,4,5].forEach(j=>{const T=D(j);if(fam(T.q)==='o')return;const V={r:mod(T.r+7),q:domQ(T)};if(same(V,cur))return;
    const near=ki>=0&&TABLE[K.mode][ki].some(([x])=>x===j);add(V,'sec',near?2.2:1,`5 of ${deg(T)}: a dominant pointing at ${nameOf(T)}, so ${nameOf(T)} lands like a little home.`,[{c:T,why:`Resolves down a 5th onto ${nameOf(T)}.`}])});
  // jazz
  {const one=D(0),two={r:mod(K.t+2),q:minor?'m7b5':twoQ()},five={r:mod(K.t+7),q:domQ(minor?{q:'min'}:{q:'maj'})};
   if(ki===4||(fam(cur.q)==='D'&&mod(cur.r-K.t)===7))add({r:K.t+1,q:S.colour==='adv'?'9':'7'},'jazz',3,'Tritone sub: ♭2 7 swaps in for the 5. Same tritone inside, root slides down a semitone to 1.',[{c:{r:one.r,q:oneQ(minor)},why:'Semitone slide home.'}]);
   if(ki===0)add({r:K.t+1,q:'dim7'},'jazz',1.6,'Passing diminished: ♯1°7 walks the bass up a semitone into the 2.',[{c:{r:K.t+2,q:twoQ()},why:'Lands on the 2, ready for 2–5–1.'}]);
   if(ki!==1)add(two,'jazz',2,'Start a 2–5–1: the backbone of jazz harmony.',[{c:five,why:'2 → 5…'},{c:{r:one.r,q:oneQ(minor)},why:'…5 → 1.'}]);
   if(ki===3&&!minor)add({r:K.t+5,q:twoQ()},'jazz',1.6,'Minor 4, then the backdoor ♭7.',[{c:{r:K.t+10,q:S.colour==='adv'?'9':'7'},why:'Backdoor 5: ♭7 dominant…'},{c:{r:K.t,q:oneQ(false)},why:'…slides up a step home.'}]);
   [1,3,5].forEach(j=>{const T=D(j);if(ki===j)return;const two2={r:mod(T.r+2),q:twoQ()};add(two2,'jazz',.8,`A 2–5 into ${deg(T)}: tonicises ${nameOf(T)} for a moment.`,[{c:{r:mod(T.r+7),q:domQ(T)},why:`5 of ${deg(T)}…`},{c:T,why:`…lands on ${nameOf(T)}.`}])})}
  // cinematic mediants
  if(majorish(cur.q)||fam(cur.q)==='m'){[4,8,-4,3,-3].forEach(d=>{const c={r:mod(cur.r+d),q:'maj'};const v=vlInfo(cur,c);if(v.keep.length>=1)add(c,'film',d===4||d===8||d===-4?1.6:1,`Chromatic mediant: root ${MOTION(d)}, one note held. The film-score shift.`,[])})}
  return out.map(c=>({...c,r:mod(c.r)}));
}
function pick(cur,exclude=[]){
  const W=STYLES[S.style].w;let list=candidates(cur).filter(c=>!exclude.some(e=>same(e,c)));
  const recent=S.hist.slice(-5);const K=S.key;
  list.forEach(c=>{c.score=c.w*(W[c.type]||0);
    if(recent.some(h=>same(h,c)))c.score*=.35;
    const last=S.phrasePos>=S.phrase-1;const isHome=c.r===K.t&&diaIndex(c)===0;const isFive=diaIndex(c)===4&&c.r===mod(K.t+7);
    if(last&&isHome&&c.type!=='film')c.score*=3; else if(last&&isFive)c.score*=1.8;
    if(S.phrasePos<S.phrase-1&&isHome&&S.phrasePos>0)c.score*=.6;
    if(c.then.length>S.phrase-S.phrasePos-1&&S.phrase-S.phrasePos-1>=0)c.score*=.6;});
  list=list.filter(c=>c.score>0);if(!list.length)return null;
  // merge duplicates (same chord from several families): keep the higher-scoring reason
  const by=new Map();list.forEach(c=>{const k=c.r+'|'+c.q,o=by.get(k);if(!o||c.score>o.score)by.set(k,{...c,score:(o?o.score*.3:0)+c.score})});list=[...by.values()];
  let tot=list.reduce((s,c)=>s+c.score,0),x=Math.random()*tot;for(const c of list){x-=c.score;if(x<=0)return c}return list[list.length-1];
}
/* ---------------- flow ---------------- */
function propose(fresh){
  if(!S.cur){S.sug=null;render();return}
  if(!fresh&&S.queue.length){const n=S.queue.shift();S.sug={r:mod(n.c.r),q:n.c.q,type:'follow',why:n.why,then:[],label:null,chain:n.chain};render();return}
  S.queue=[];const p=pick(S.cur,fresh?S.shown:[]);if(!p){S.sug=null;render();return}
  S.shown.push(p);const chain=[p,...p.then.map(t=>t.c)].map(nameOf).join(' → ');
  S.sug={...p,chain:p.then.length?chain:null};S.queue=p.then.map(t=>({...t,chain}));render();
}
function setCurrent(c,{advanced=false}={}){
  S.cur={r:c.r,q:c.q};S.hist.push(S.cur);if(S.hist.length>40)S.hist.shift();
  S.phrasePos=(S.phrasePos+1)%S.phrase;
  if(S.keyAuto&&!advanced){const k=inferKey(S.hist);if(k.t!==S.key.t||k.mode!==S.key.mode){S.key=k;S.queue=[]}}
  if(!advanced)S.queue=[];
  S.shown=[];propose(false);
}
function played(){if(!S.sug)return;const c={r:S.sug.r,q:S.sug.q};setCurrent(c,{advanced:true});flash('Nice. Here\'s the next one.')}
/* chord identity: what makes two chords "the same chord" for a player.
   Major and dominant colours are one identity, minor another, diminished
   another; sus and power chords are neutral (a sus hammer-on is a decoration
   of the chord you're on, not a new chord). */
const idOf=q=>{const f=fam(q);return f==='D'?'M':f==='s'||f==='5'||f==='+'?'n':f};
const sameId=(a,b)=>a&&b&&a.r===b.r&&idOf(a.q)===idOf(b.q);
const compat=(a,b)=>a&&b&&a.r===b.r&&(idOf(a.q)===idOf(b.q)||idOf(a.q)==='n'||idOf(b.q)==='n');
function matches(det,sug){if(!det||!sug||det.r!==sug.r)return false;
  // a same-root move (G → Gsus4, C → Cm) needs the exact identity; otherwise decorations still count
  if(S.cur&&S.cur.r===sug.r&&sug!==S.cur)return idOf(det.q)===idOf(sug.q);
  return compat(det,sug)}
/* ---------------- detection ---------------- */
const DETQ=['maj','min','7','maj7','m7','sus2','sus4','m7b5','dim7','add9','6','m6','9','m9','maj9','7sus4','5'];
const TEMPL=[];for(let r=0;r<12;r++)for(const q of DETQ){const t=new Float32Array(12),p=pcsOf(r,q);p.forEach(x=>{t[x]+=1;t[mod(x+7)]+=.14;t[mod(x+4)]+=.05});t[r]+=.35;let n=Math.hypot(...t);for(let i=0;i<12;i++)t[i]/=n;TEMPL.push({r,q,t,n:p.length})}
function scoreAll(chroma,bass){const n=Math.hypot(...chroma);if(!(n>0))return null;const v=chroma.map(x=>x/n);const res=[];
  for(const T of TEMPL){let s=0;for(let i=0;i<12;i++)s+=v[i]*T.t[i];if(bass!=null){if(bass===T.r)s+=.07;else if(!pcsOf(T.r,T.q).includes(bass))s-=.06}s-=.014*Math.max(0,T.n-3);if(T.q==='5')s-=.03;res.push({r:T.r,q:T.q,s})}
  return res}
function classify(chroma,bass){const res=scoreAll(chroma,bass);if(!res)return null;res.sort((a,b)=>b.s-a.s);const top=res[0],alt=res.find(x=>!sameId(x,top));return{...top,conf:top.s,margin:top.s-(alt?alt.s:0)}}
/* Two running pictures of what's ringing: a fast one (about a third of a
   second) that notices a change, and a slow one (about a second) that knows
   which chord you're on. Every strum adds to them in proportion to how
   clearly pitched it is, so muted chucks and pick noise barely count and a
   loud accent counts no more than a ghost strum. Nothing resets on a strum. */
const M={on:false,ctx:null,stream:null,an:null,timer:null,thr:.01,silentT:0,last:0,
  fN:new Float32Array(12),fD:0,sN:new Float32Array(12),sD:0,bass:new Float32Array(12),ch:null,init:null,lastCommit:null,ref:null};
const TAU_F=.33,TAU_S=1.1,TAU_B=1.4;
function resetHearing(){M.fN.fill(0);M.fD=0;M.sN.fill(0);M.sD=0;M.bass.fill(0);M.ch=null;M.init=null}
async function startMic(){
  const st=$('jamMicStatus');
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){micFail('This browser can\'t use a microphone here.');return}
  try{await C.prepareAudio()}catch(e){}
  const ctx=C.getAudioCtx()||new (window.AudioContext||window.webkitAudioContext)();M.ctx=ctx;
  try{st.textContent='Asking for the microphone…';M.stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}catch(e){micFail(e&&e.name==='NotAllowedError'?'Microphone access was blocked.':'Couldn\'t open the microphone ('+(e&&e.name||'error')+').');return}
  if(ctx.state==='suspended')await ctx.resume();
  const src=ctx.createMediaStreamSource(M.stream),an=ctx.createAnalyser();an.fftSize=16384;an.smoothingTimeConstant=0;src.connect(an);M.an=an;M.on=true;resetHearing();M.last=performance.now();
  M.td=new Float32Array(an.fftSize);M.fd=new Float32Array(an.frequencyBinCount);M.timer=setInterval(analyse,60);
  $('jamMic').textContent='■ Stop listening';$('jamMic').classList.remove('primary');$('lab').querySelector('#jam').classList.add('listening');st.textContent='Listening. Strum however you like: it follows the chord, not each strum.';
}
function stopMic(){M.on=false;clearInterval(M.timer);if(M.stream)M.stream.getTracks().forEach(t=>t.stop());M.stream=null;$('jamMic').textContent='🎙 Start listening';$('jamMic').classList.add('primary');$('jam').classList.remove('listening');$('jamMicStatus').textContent='Mic off.';$('jamLevel').style.setProperty('--v','0')}
function micFail(msg){const st=$('jamMicStatus');st.innerHTML='';st.append(el('b','',msg+' '),document.createTextNode('Open the downloaded Guitar Lab file in Chrome or Safari and allow the mic, or use “Tell it your chord” below — everything else works the same.'));$('jam').classList.add('noMic')}
function analyse(){
  const an=M.an,ctx=M.ctx;if(!an)return;const now=performance.now(),dt=Math.min(.25,Math.max(.02,(now-M.last)/1000));M.last=now;
  an.getFloatTimeDomainData(M.td);let rms=0;for(let i=0;i<M.td.length;i+=2)rms+=M.td[i]*M.td[i];rms=Math.sqrt(rms/(M.td.length/2));
  $('jamLevel').style.setProperty('--v',Math.min(1,rms*12).toFixed(3));
  if(now<S.muteUntil){resetHearing();return}
  const dF=Math.exp(-dt/TAU_F),dS=Math.exp(-dt/TAU_S),dB=Math.exp(-dt/TAU_B);
  if(rms<M.thr){M.silentT+=dt;if(M.silentT>2.5){setLive(null)}if(M.silentT>6){M.fD*=dF;M.sD*=dS}return}
  M.silentT=0;
  an.getFloatFrequencyData(M.fd);const sr=ctx.sampleRate,hz=sr/an.fftSize,lo=Math.floor(70/hz),hi=Math.ceil(1500/hz),fd=M.fd;
  let mx=-200;for(let k=lo;k<=hi;k++)if(fd[k]>mx)mx=fd[k];if(mx<-100)return;
  const peaks=[];let tot=0;for(let k=lo;k<=hi;k++)tot+=Math.pow(10,(fd[k]-mx)/10);
  for(let k=lo+2;k<=hi-2;k++){const v=fd[k];if(v<mx-30||v<fd[k-1]||v<fd[k+1]||v<fd[k-2]||v<fd[k+2])continue;
    const a=fd[k-1],b=v,c=fd[k+1],p=.5*(a-c)/(a-2*b+c||1e-9),f=(k+p)*hz,midi=69+12*Math.log2(f/440),err=Math.abs(midi-Math.round(midi));
    const pw=Math.pow(10,(a-mx)/10)+Math.pow(10,(b-mx)/10)+Math.pow(10,(c-mx)/10);if(err>.38)continue;
    peaks.push({f,pc:mod(Math.round(midi)),w:Math.pow(10,(v-mx)/20)*(f<900?1:.6),v,pw})}
  // overtone suppression: a peak at 3x/5x/6x/7x of a lower peak is mostly that note's overtone
  peaks.forEach(pk=>{for(const h of [3,5,6,7]){const base=pk.f/h;if(base<65)break;const q=peaks.find(o=>o.f<pk.f&&Math.abs(o.f-base)/base<.025);if(q&&q.w>pk.w*.25){pk.w*=h===3||h===6?.3:.18;break}}});
  // how clearly pitched is this moment? (share of the energy that sits in real notes)
  const clarity=Math.min(1,peaks.reduce((a,p)=>a+p.pw,0)/Math.max(1e-9,tot));const w=Math.max(0,Math.min(1,(clarity-.12)/.38));
  if(w<=0)return;
  const frame=new Float32Array(12);let sum=0,lowest=null;
  peaks.forEach(pk=>{frame[pk.pc]+=pk.w;sum+=pk.w;if(pk.f<185&&pk.v>mx-20&&(!lowest||pk.f<lowest.f))lowest=pk});
  if(sum<=0)return;for(let i=0;i<12;i++)frame[i]/=sum;
  for(let i=0;i<12;i++){M.fN[i]=M.fN[i]*dF+w*frame[i];M.sN[i]=M.sN[i]*dS+w*frame[i]}M.fD=M.fD*dF+w;M.sD=M.sD*dS+w;
  if(lowest){for(let i=0;i<12;i++)M.bass[i]*=dB;M.bass[lowest.pc]+=w}
  const fast=Array.from(M.fN,x=>x/M.fD),slow=Array.from(M.sN,x=>x/M.sD);drawChroma(slow);
  if(M.sD<.8)return;  // not enough heard yet
  let bass=null,bm=0,bt=0;for(let i=0;i<12;i++){bt+=M.bass[i];if(M.bass[i]>bm){bm=M.bass[i];bass=i}}if(bm<.45*bt||bm<.6)bass=null;
  decide(fast,slow,bass);
}
const NOTES=Object.fromEntries(DETQ.map(q=>[q,pcsOf(0,q).length]));
function simplest(res,pick){let top=null;for(const T of res)if(sameId(T,pick)&&(!top||T.s>top.s))top=T;if(!top)return pick;let b=top;for(const T of res)if(sameId(T,pick)&&T.s>=top.s-.045&&(NOTES[T.q]<NOTES[b.q]||(NOTES[T.q]===NOTES[b.q]&&T.s>b.s)))b=T;return{...pick,q:b.q}}
function decide(fast,slow,bass){
  const sens=+($('jamSens')?.value||.7),ref=S.cur,sug=S.sug;
  const prior=T=>(sug&&matches(T,sug)?.035:0)+(ref&&compat(T,ref)?.03:0);
  const best=(res,filter)=>{let b=null;for(const T of res){if(filter&&!filter(T))continue;const v=T.s+prior(T);if(!b||v>b.v)b={...T,v,conf:T.s}}return b};
  const sRes=scoreAll(slow,bass),fRes=scoreAll(fast,bass);if(!sRes||!fRes)return;
  const sBest=best(sRes);
  if(!ref){ // the first chord: wait for the slow picture to settle on one identity
    if(M.init&&sameId(M.init,sBest))M.init.n++;else M.init={...sBest,n:1};
    const ok=M.init.n>=5&&sBest.s>sens;const sp=simplest(sRes,sBest);setLive(sp,ok);if(ok){M.init=null;commit({r:sp.r,q:sp.q})}return}
  // on a chord already: show it refined by the slow picture, and look for a clear, lasting challenger in the fast one
  const shown=simplest(sRes,best(sRes,T=>compat(T,ref))||sBest);
  const fBest=best(fRes);const refScore=(best(fRes,T=>compat(T,ref))||{v:-1}).v;
  const susSug=sug&&sug.r===ref.r&&idOf(sug.q)!==idOf(ref.q);
  const isChange=!compat(fBest,ref)||(susSug&&matches(fBest,sug)&&!sameId(fBest,ref));
  if(!isChange){M.ch=null;setLive(shown,true);return}
  const margin=fBest.v-refScore;
  if(margin>.035&&fBest.s>sens*.92){if(M.ch&&sameId(M.ch,fBest))M.ch.n++;else M.ch={...fBest,n:1}}else if(M.ch){M.ch.n-=1;if(M.ch.n<=0)M.ch=null}
  const need=sug&&matches(fBest,sug)?4:7;
  setLive(M.ch&&M.ch.n>=2?M.ch:shown,!M.ch);
  if(M.ch&&M.ch.n>=need){const sp=simplest(fRes,M.ch);const det={r:sp.r,q:sp.q};M.ch=null;
    for(let i=0;i<12;i++)M.sN[i]=M.fN[i];M.sD=M.fD;commit(det)}
}
function commit(det){
  // a chord heard steadily: decide what it means
  if(M.lastCommit&&sameId(M.lastCommit,det)&&S.cur&&compat(det,S.cur))return;M.lastCommit=det;S.detected=det;
  if(!S.cur){setCurrent(det);flash('Got it: '+nameOf(det)+'. Here\'s somewhere to go.');return}
  if(S.sug&&matches(det,S.sug)){setCurrent(S.sug,{advanced:true});flash('✓ '+nameOf(det)+'. Next one:');return}
  if(compat(det,S.cur)){renderDetected();return}
  if(S.follow){setCurrent(det);flash('You went to '+nameOf(det)+' — following you.')}else renderDetected();
}
/* ---------------- render ---------------- */
let flashT=null;function flash(t){const f=$('jamFlash');if(!f)return;f.textContent=t;f.classList.add('on');clearTimeout(flashT);flashT=setTimeout(()=>f.classList.remove('on'),2200)}
function setLive(c,locked){const n=$('jamLiveName'),cf=$('jamConf');if(!c){n.textContent='—';cf.style.setProperty('--v',0);$('jamLiveDeg').textContent='';return}
  n.textContent=nameOf(c);n.classList.toggle('locked',!!locked);cf.style.setProperty('--v',Math.max(0,Math.min(1,(c.conf-.5)/.45)).toFixed(3));$('jamLiveDeg').textContent=locked?'degree '+degOf(c)+' in '+keyName(S.key):'listening…'}
function renderDetected(){}
function drawChroma(a){const box=$('jamChroma');if(!box)return;const m=Math.max(...a)||1;box.querySelectorAll('i').forEach((b,i)=>b.style.setProperty('--v',(a[i]/m).toFixed(3)))}
const OPEN={'0|maj':[null,3,2,0,1,0],'9|maj':[null,0,2,2,2,0],'7|maj':[3,2,0,0,0,3],'4|maj':[0,2,2,1,0,0],'2|maj':[null,null,0,2,3,2],'5|maj':[null,null,3,2,1,1],
 '9|min':[null,0,2,2,1,0],'4|min':[0,2,2,0,0,0],'2|min':[null,null,0,2,3,1],
 '4|7':[0,2,0,1,0,0],'9|7':[null,0,2,0,2,0],'2|7':[null,null,0,2,1,2],'7|7':[3,2,0,0,0,1],'0|7':[null,3,2,3,1,0],'11|7':[null,2,1,2,0,2],
 '9|m7':[null,0,2,0,1,0],'4|m7':[0,2,0,0,0,0],'2|m7':[null,null,0,2,1,1],
 '0|maj7':[null,3,2,0,0,0],'5|maj7':[null,null,3,2,1,0],'9|maj7':[null,0,2,1,2,0],'2|maj7':[null,null,0,2,2,2],'7|maj7':[3,2,0,0,0,2],
 '9|sus2':[null,0,2,2,0,0],'2|sus2':[null,null,0,2,3,0],'9|sus4':[null,0,2,2,3,0],'2|sus4':[null,null,0,2,3,3],'4|sus4':[0,2,2,2,0,0],'0|add9':[null,3,2,0,3,0],
 '4|7sus4':[0,2,0,2,0,0],'9|7sus4':[null,0,2,0,3,0],'2|7sus4':[null,null,0,2,1,3]};
const MOV={ // offsets from the root fret: E = root on 6th string, A = root on 5th string
 E:{'5':[0,2,2,null,null,null],maj:[0,2,2,1,0,0],min:[0,2,2,0,0,0],'7':[0,2,0,1,0,0],m7:[0,2,0,0,0,0],maj7:[0,null,1,1,0,null],sus4:[0,2,2,2,0,0],'7sus4':[0,2,0,2,0,0],m7b5:[0,null,0,0,-1,null],dim7:[0,null,-1,0,-1,null],'6':[0,null,-1,1,0,null],m6:[0,null,-1,0,0,null],add9:[0,2,2,1,0,2],'9':[0,null,0,1,0,2],m9:[0,null,0,0,0,2],maj9:[0,null,1,1,0,2],'13':[0,null,0,1,2,null],'7b9':[0,null,0,1,0,1],'6/9':[0,null,-1,-1,0,0]},
 A:{'5':[null,0,2,2,null,null],maj:[null,0,2,2,2,0],min:[null,0,2,2,1,0],'7':[null,0,2,0,2,0],m7:[null,0,2,0,1,0],maj7:[null,0,2,1,2,0],sus2:[null,0,2,2,0,0],sus4:[null,0,2,2,3,0],'7sus4':[null,0,2,0,3,0],m7b5:[null,0,1,0,1,null],dim7:[null,0,1,2,1,null],'6':[null,0,2,2,2,2],m6:[null,0,-2,-1,-2,null],maj9:[null,0,-1,1,0,null],m9:[null,0,-2,0,0,null],'9':[null,0,-1,0,0,0],'13':[null,0,-1,0,0,2],'7b9':[null,0,-1,0,-1,null],'6/9':[null,0,-1,-1,0,0],m11:[null,0,0,0,1,0]}};
const JAZZ=new Set(['maj9','m9','9','13','7b9','6/9','m11','m7b5','dim7','m6','6']);
function movables(c){const out=[];for(const [str,base] of [['E',4],['A',9]]){const f=MOV[str][c.q];if(!f)continue;for(const add of [0,12]){const rf=mod(c.r-base)+add;const fr=f.map(x=>x===null?null:x+rf);if(fr.every(x=>x===null||(x>=0&&x<=15))&&!(rf===0&&f.some(x=>x!==null&&x<0)))out.push({frets:fr,label:(rf===0?'Open ':JAZZ.has(c.q)?'Jazz grip, ':'Barre, ')+'root on '+(str==='E'?'6th':'5th')+' string'+(rf?', fret '+rf:''),rf})}}return out}
function avgOf(f){const p=f.filter(x=>x!==null&&x>0);return p.length?p.reduce((a,b)=>a+b,0)/p.length:1}
function gripFor(c,{level='tri',near:pos=3}={}){
  const open=OPEN[c.r+'|'+c.q],mv=movables(c),near=l=>l.slice().sort((a,b)=>Math.abs(avgOf(a.frets)-pos)-Math.abs(avgOf(b.frets)-pos))[0];
  let pickd=null;
  if(level==='tri'&&open)pickd={frets:open,label:'Open chord'};
  else if(level==='sev'&&open&&pos<4.5)pickd={frets:open,label:'Open chord'};
  if(!pickd&&mv.length)pickd=near(level==='tri'?mv:mv.filter(m=>m.rf>0).length?mv.filter(m=>m.rf>0):mv);
  if(!pickd&&open)pickd={frets:open,label:'Open chord'};
  if(!pickd){let list=[];try{list=window.GuitarLabExplorer.enumerate(c.r,c.q,{family:'any',difficulty:level==='tri'?'intermediate':'advanced',strings:'all',span:5,area:'all',open:'any'}).filter(v=>{const i=v.frets.findIndex(f=>f!==null);return i>=0&&mod(C.TUNING[i]+v.frets[i])===c.r&&v.frets.filter(f=>f!==null).length>=4})}catch(e){}
    if(list.length)pickd={...near(list.slice(0,16).map(v=>({frets:v.frets}))),label:'Grip from the Explorer'}}
  if(!pickd)pickd={frets:C.factoryShape(c.r,c.q),label:'Standard shape'};
  return pickd}
function shapeFor(c){const p=gripFor(c,{level:S.colour,near:S.lastAvg});S.sugLabel=p.label;return p.frets}
function render(){
  const K=S.key;$('jamKeyNow').textContent=keyName(K)+(S.keyAuto?' (auto)':'');
  const cur=$('jamCurName');cur.textContent=S.cur?nameOf(S.cur):'Play any chord';$('jamCurDeg').textContent=S.cur?'degree '+degOf(S.cur):'the mic picks it up';
  const card=$('jamNext');card.replaceChildren();
  if(!S.sug){card.append(el('div','jamEmpty',S.cur?'No idea fits that. Try another style.':'Strum a chord (or tell it one below) and your next chord appears here.'));renderTrail();return}
  const s=S.sug,top=el('div','jamNextTop');const left=el('div');left.append(el('span','jamTag t-'+s.type,TAG[s.type]||''),el('div','jamBig',nameOf(s)),el('div','jamDeg','degree '+degOf(s)+' · '+C.CHORDS[s.q].join(' ')));
  const fr=shapeFor(s);S.sugShape=fr;{const p=fr.filter(x=>x!==null&&x>0);if(p.length)S.lastAvg=p.reduce((a,b)=>a+b,0)/p.length}const box=window.glChordWrap?window.glChordWrap(fr):el('div');box.classList.add('jamBox');top.append(left,box);card.append(top);
  box.append(el('small','jamGripLab',S.sugLabel||''));card.append(el('p','jamWhy',s.why||''));
  if(S.cur){const v=el('p','jamVL adv');v.append(el('b','','Voice leading: '),document.createTextNode(vlText(S.cur,s)||'all new notes'));card.append(v)}
  if(s.chain){const c=el('p','jamChain');c.append(el('b','','Idea: '),document.createTextNode(s.chain));card.append(c)}
  const row=el('div','buttonRow');const b=(t,cls,fn,id)=>{const x=el('button','btn '+cls,t);x.type='button';if(id)x.id=id;x.addEventListener('click',fn);row.append(x);return x};
  b('✓ I played it','primary',played,'jamPlayed');b('Another idea','',()=>{S.queue=[];propose(true)},'jamOther');b('▶ Hear it','',()=>hear([s]));if(S.cur)b('▶ Hear the move','',()=>hear([S.cur,s]));
  card.append(row);renderTrail();
}
function renderTrail(){const t=$('jamTrail');t.replaceChildren();const h=S.hist.slice(-16);if(!h.length){t.append(el('span','micro','Your progression builds up here.'));return}
  h.forEach((c,i)=>{if(i)t.append(el('span','jamArrow','→'));const ch=el('span','jamChip');ch.append(el('b','',nameOf(c)),el('small','',degOf(c)));t.append(ch)})}
async function hear(list){try{await C.prepareAudio()}catch(e){flash('Audio not available.');return}const ctx=C.getAudioCtx();const st=ctx.currentTime+.05;
  list.forEach((c,i)=>{const fr=same(c,S.sug)&&S.sugShape?S.sugShape:shapeFor(c);C.strum(fr,st+i*1.2,1.15,.24)});S.muteUntil=performance.now()+list.length*1200+900}
/* ---------------- wiring ---------------- */
function init(){
  const ks=$('jamKey');ks.append(new Option('Work it out from what I play','auto'));for(const mode of ['major','minor'])R.forEach((n,t)=>ks.append(new Option(n+' '+mode,t+'|'+mode)));
  ks.addEventListener('change',()=>{if(ks.value==='auto'){S.keyAuto=true;if(S.hist.length)S.key=inferKey(S.hist)}else{S.keyAuto=false;const [t,m]=ks.value.split('|');S.key={t:+t,mode:m}}S.queue=[];S.shown=[];propose(false)});
  $('jamStyle').addEventListener('change',e=>{S.style=e.target.value;S.queue=[];S.shown=[];propose(true);try{localStorage.setItem('gl-jam-style',S.style)}catch(_){}});
  $('jamColour').addEventListener('change',e=>{S.colour=e.target.value;S.queue=[];S.shown=[];propose(true)});
  $('jamPhrase').addEventListener('change',e=>{S.phrase=+e.target.value});
  $('jamFollow').addEventListener('change',e=>{S.follow=e.target.checked});
  $('jamMic').addEventListener('click',()=>M.on?stopMic():startMic());
  const rs=$('jamRoot'),qs=$('jamQual');R.forEach((n,i)=>rs.append(new Option(n,i)));rs.value='7';
  [['maj','Major'],['min','Minor'],['7','7'],['maj7','Maj7'],['m7','m7'],['sus2','sus2'],['sus4','sus4'],['add9','add9'],['m7b5','m7♭5']].forEach(([v,t])=>qs.append(new Option(t,v)));
  $('jamSet').addEventListener('click',()=>{const c={r:+rs.value,q:qs.value};setCurrent(c);flash('Starting from '+nameOf(c)+'.')});
  $('jamReset').addEventListener('click',()=>{S.cur=null;S.sug=null;S.queue=[];S.hist=[];S.phrasePos=0;M.lastCommit=null;render();flash('Cleared. Play any chord to start.')});
  $('jamPlayAll').addEventListener('click',()=>hear(S.hist.slice(-8)));
  $('jamCopy').addEventListener('click',()=>{const txt=S.hist.map(c=>nameOf(c)+' ('+degOf(c)+')').join(' → ')+'  ·  key '+keyName(S.key);if(window.glSave)window.glSave(txt,'chord-jam.txt','text/plain');else navigator.clipboard?.writeText(txt)});
  const ch=$('jamChroma');R.forEach(n=>{const i=el('i');i.title=n;const s=el('span','',n);const w=el('div','jamCol');w.append(i,s);ch.append(w)});
  // keep the bar reference list flat for drawChroma
  try{const st=localStorage.getItem('gl-jam-style');if(st&&STYLES[st]){S.style=st;$('jamStyle').value=st}}catch(_){}
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&M.on)stopMic()});
  render();
}
init();
window.GuitarLabJam={gripFor,avgOf,S,candidates,pick,classify,setCurrent,played,commit,inferKey,_mic:M};
})();
