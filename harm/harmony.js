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
function hzSameChordBass(a,b){return hzSameCh(a,b)&&(a.b??a.r)===(b.b??b.r)}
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
function hzEndingTier(ch,seg,K,mode){const n=seg.notes.at(-1);return window.GuitarLabEndingPolicy.rank(ch,{key:K,mode:hzModal(),melody:n.m,pitches:pcsOf(ch.r,ch.q),open:hzOpenEnd(),unpitched:!!(n.ph||(n.x&&(n.x.dead||n.x.perc)))})}
function hzKeepsEnding(opt,base){if(hzOpenEnd()||!base)return true;if(!opt||!opt.slots.length)return false;const {K,mode}=hzKey();return hzEndingTier(opt.slots.at(-1).ch,opt.segs.at(-1),K,mode)>=hzEndingTier(base.slots.at(-1).ch,base.segs.at(-1),K,mode)}
function hzBestEndings(out){if(hzOpenEnd()||!out.length)return out;const {K,mode}=hzKey(),tiers=out.map(o=>hzEndingTier(o.slots.at(-1).ch,o.segs.at(-1),K,mode)),best=Math.max(...tiers);return out.filter((_,i)=>tiers[i]===best)}
function hzStableOpening(ch){return !isDimQ(ch.q)&&!['passing','secondary','tritone','iiV'].includes(ch.cat)}
function hzTransC(p,c,K,mode,style){const k=style+'|'+K+mode+'|'+p.r+p.q+(p.b??'')+(p.cat||'')+(p.target??'')+(p.dom??'')+'>'+c.r+c.q+(c.b??'')+(c.cat||'')+(c.target??'')+(c.dom??'');let v=HZ_TC.get(k);if(v===undefined){v=hzTransX(p,c,K,mode,style);if(HZ_TC.size>200000)HZ_TC.clear();HZ_TC.set(k,v)}return v}
function dpRun(style,segs,penal,stableStart=false){const {K,mode}=hzKey(),vocab=$('hzVocab').value,n=segs.length,ck=style+'|'+K+mode+'|'+vocab+'|'+hzOpenEnd()+'|'+JSON.stringify(window.HZ_TUNE||{})+'|'+(window.HZ_BASSDIR||0)+'|'+hzScoreContextKey(segs);
 let base=HZ_CC&&HZ_CC.k===ck?HZ_CC.v:null;if(!base){const pool=hzPool(K,mode,style,vocab),PE=hzPhraseEnds(segs);base=segs.map((seg,i)=>{let list=[];pool.forEach(ch0=>{const bw=segWeight(ch0,seg,i,n,style,K);if(!bw)return;const ra=(HZ_ROLE_ADJ[style]||{})[bw.d]||0;hzInvVariants(ch0,style).forEach(ch=>{let w=bw.w+ra+hzColourAdj(ch,seg);
   if(ch.inv){w-=HZ_INV_W[ch.inv];if(i===0)w-=3.2;if(i===n-1&&!hzOpenEnd())w-=4.6;if(mod(seg.notes[0].m)===ch.b)w-=1.8}const openEnd=hzOpenEnd();if(HZ_SUS.has(ch.q)||HZ_ADD9.has(ch.q)){if(i===0)w-=1.6;if(i===n-1&&!openEnd){w-=2.6;const lp=mod(seg.notes.at(-1).m-ch.r),tone=ch.q==='sus2'?2:ch.q==='sus4'||ch.q==='7sus4'?5:2;if(lp!==tone)w-=3}}if(i===n-1&&openEnd)w+=hzOpenEndAdj(ch,K,mode);w+=hzFrameAdj(ch,seg,i,n,style,K,mode,openEnd)+hzPhraseAdj(ch,seg,i,PE,K,mode);if(ch.cat==='cliche'||ch.cat==='mediant')w-=.3;if(ch.cat==='slash'){w-=.6;if(i===0)w-=2.6;if(i===n-1&&!openEnd)w-=4.6}if(style!=='diatonic'&&seg.beats>=2&&i>0&&i<n-1){const d=bw.d;if(['7','9','6','11','♯11','13','2','4'].includes(d))w+=.6;else if(d==='1'&&style==='jazz')w-=.3}
   list.push({ch,w,d:bw.d,ext:bw.ext})})});
  if(!list.length)list=hzOutOfKey(seg,i,n,style,K,mode,vocab);if(!list.length)list=[{ch:pool[0],w:-6,d:'—',ext:false,clash:true}];list.sort((a,b)=>b.w-a.w);return list.slice(0,70)});const reg=new Map();base.forEach(l=>l.forEach(c=>{const k=c.ch.r+'|'+c.ch.q+'|'+(c.ch.b??'')+'|'+(c.ch.cat||'')+'|'+(c.ch.target??'')+'|'+(c.ch.dom??'');let id=reg.get(k);if(id==null){id=reg.size;reg.set(k,id)}c.id=id}));const N=reg.size;HZ_CC={k:ck,v:base,N,tm:new Float64Array(N*N).fill(NaN)}}
 const TM=HZ_CC.tm,NN=HZ_CC.N;
 const cands=base.map((list,i)=>list.map(c=>({...c,w:c.w-(i===0||i===n-1?1.2:2.4)*(penal.get(i+'|'+c.ch.r+'|'+c.ch.q+'|'+(c.ch.b??''))||0)})));
 /* First jazz suggestions establish a frame when the melody allows one. Later routes may begin with an approach chord. */
 if(stableStart){const first=cands[0].filter(c=>hzStableOpening(c.ch));if(first.length)cands[0]=first}
 const rep=segs.map((sg,i)=>i>0&&mod(sg.notes[0].m)===mod(segs[i-1].notes.at(-1).m));
 const layers=[cands[0].map(c=>{const o=[null,null];o[c.ch.cat!=='diatonic'?1:0]={s:c.w,back:null};return o})];
 for(let i=1;i<cands.length;i++){layers.push(cands[i].map(c=>{const o=[null,null],sp=c.ch.cat!=='diatonic'?1:0;cands[i-1].forEach((pc,pj)=>{for(let pf=0;pf<2;pf++){const st=layers[i-1][pj][pf];if(!st)continue;const nf=pf||sp;const ti=pc.id*NN+c.id;let tv=TM[ti];if(tv!==tv){tv=hzTransX(pc.ch,c.ch,K,mode,style);TM[ti]=tv}let v=st.s+c.w+tv;if(rep[i]&&!hzSameCh(pc.ch,c.ch)&&pc.d!==c.d){v+=.9;if(Math.abs(mod(hzBassOf(c.ch)-hzBassOf(pc.ch)+6)-6)<=2)v+=.4}if(st.back&&i>=3){const p2=cands[i-2][st.back[0]],s2=layers[i-2][st.back[0]][st.back[1]];if(s2&&s2.back){const p3=cands[i-3][s2.back[0]];if(hzSameCh(p2.ch,c.ch)&&hzSameCh(p3.ch,pc.ch))v-=2.2;else if(p2.ch.r===c.ch.r&&p3.ch.r===pc.ch.r&&c.ch.r!==pc.ch.r)v-=1.4}}if(st.back){const p2=cands[i-1-1]&&cands[i-2][st.back[0]];if(p2&&p2.ch.r===pc.ch.r&&pc.ch.r===c.ch.r){const L=(x)=>HZ_CL[x.q]??null,U=(x)=>HZ_CLU[x.q]??null;if((L(p2.ch)!=null&&L(pc.ch)===L(p2.ch)+1&&L(c.ch)===L(pc.ch)+1)||(U(p2.ch)!=null&&U(pc.ch)===U(p2.ch)+1&&U(c.ch)===U(pc.ch)+1))v+=1.2}if(p2){const sd=(a,b)=>{const d=mod(b-a+6)-6;return d},d1=sd(hzBassOf(p2.ch),hzBassOf(pc.ch)),d2=sd(hzBassOf(pc.ch),hzBassOf(c.ch));if(d1&&d2&&Math.abs(d1)<=2&&Math.abs(d2)<=2){if(Math.sign(d1)===Math.sign(d2))v+=.5;else if(pc.ch.b!=null||c.ch.b!=null||p2.ch.b!=null)v-=.9}}}if(!o[nf]||v>o[nf].s)o[nf]={s:v,back:[pj,pf]}}});return o}))}
 const want=style==='diatonic'?0:1,terminal=[];for(const f of [want,1-want])layers.at(-1).forEach((o,j)=>{if(o[f])terminal.push({s:o[f].s,j,f,tier:hzEndingTier(cands.at(-1)[j].ch,segs.at(-1),K,mode)})});const best=window.GuitarLabEndingPolicy.select(terminal,want);if(!best)return null;
 const slots=[];let j=best.j,f=best.f;for(let i=cands.length-1;i>=0;i--){const c=cands[i][j];slots.unshift({ch:{...c.ch},d:c.d,ext:c.ext,clash:!!c.clash});const st=layers[i][j][f];if(!st.back)break;[j,f]=st.back}return slots}
function kbest(style,segs,max=6){const out=kbestCore(style,segs,max);try{const wb=hzWalkOption(style,segs);if(wb&&hzKeepsEnding(wb,out[0])&&!out.some(o=>o.slots.map(x=>x.ch.r+x.ch.q+(x.ch.b??'')).join()===wb.slots.map(x=>x.ch.r+x.ch.q+(x.ch.b??'')).join())){out.splice(Math.min(2,out.length),0,wb);if(out.length>max)out.pop()}}catch(e){console.warn(e)}try{const cl=hzClicheOption(style,segs,out[0]);if(cl&&hzKeepsEnding(cl,out[0])&&!out.some(o=>o.slots.map(x=>x.ch.r+x.ch.q).join()===cl.slots.map(x=>x.ch.r+x.ch.q).join())){out.splice(Math.min(1,out.length),0,cl);if(out.length>max)out.pop()}}catch(e){console.warn(e)}try{let sq=null;for(const base of out.slice(0,4)){sq=hzSeqOption(style,segs,base);if(sq&&hzKeepsEnding(sq,out[0])&&(style!=='jazz'||!hzStableOpening(out[0].slots[0].ch)||hzStableOpening(sq.slots[0].ch))&&!out.some(o=>o.slots.map(x=>x.ch.r+x.ch.q).join()===sq.slots.map(x=>x.ch.r+x.ch.q).join()))break;sq=null}if(sq){out.splice(Math.min(1,out.length),0,sq);if(out.length>max)out.pop()}}catch(e){console.warn(e)}return hzBestEndings(out)}
function kbestCore(style,segs,max=6){const out=[],seen=new Set(),penal=new Map();for(let t=0;t<max*3&&out.length<max;t++){const slots=dpRun(style,segs,penal,style==='jazz'&&out.length<2);if(!slots)break;const sig=slots.map(s=>s.ch.r+s.ch.q+'/'+(s.ch.b??'')).join(',');slots.forEach((s,i)=>{const k=i+'|'+s.ch.r+'|'+s.ch.q+'|'+(s.ch.b??'');penal.set(k,(penal.get(k)||0)+1)});if(seen.has(sig))continue;seen.add(sig);out.push({segs,slots})}return out}

// A blues ♭3 can be the ♭7 of the 4 chord and lead into a held 1.
// The falling ♭3–2–1 can also colour a 5 chord as ♭13 before it comes home.
// See research/2026-12-24-altered-returns.md for the score and scope checks.
function hzBluesReturn(base) {
 if(hzModal()!=='major'||$('hzVocab').value==='triads')return null;
 const {K}=hzKey(), beat=hzBeatLen(), {segs}=base, holdStarts=[];
 // Each take gets its own grips and chord edits after the search.
 const slots=base.slots.map(s=>({...s,ch:{...s.ch}}));
 const four={r:mod(K+5),q:'7',cat:'borrowed',deg:'4',label:'Blues 4 with its ♭7 in the melody'};
 const five={r:mod(K+7),q:'7',cat:'diatonic',deg:'5',target:K,label:'5 with the melody’s ♭13 falling home'};
 const home={r:K,q:'maj',cat:'diatonic',deg:'1'};
 const fourthPcs=pcsOf(four.r,four.q), fifthPcs=pcsOf(five.r,five.q), homePcs=pcsOf(home.r,home.q);
 const bluesPc=mod(K+3), fourthColour=[mod(four.r+2),mod(four.r+9)];
 const pitched=n=>!!n&&Number.isFinite(n.m)&&!n.ph&&!n.x?.dead&&!n.x?.perc&&!n.x?.harm;
 const writtenFit=(n,pcs)=>(n.with||[]).every(v=>v.gen||pcs.includes(mod(v.m)));
 const homeFits=seg=>seg.notes.every(n=>pitched(n)&&homePcs.includes(mod(n.m))&&writtenFit(n,homePcs));
 const maxSlot=segs.length-(hzOpenEnd()?1:0);
 const choice=(ch,i,style='borrowed')=>{
  const fit=segWeight(ch,segs[i],i,segs.length,style,K);
  return fit&&{ch:{...ch},d:fit.d,ext:fit.ext,clash:false};
 };
 let returns=0;
 for(let i=0;i+1<maxSlot;i++){
  const {notes}=segs[i], firstHome=segs[i+1].notes[0];
  if(mod(firstHome.m)!==K||firstHome.len<beat||notes.at(-1).gap||!homeFits(segs[i+1]))continue;
  const blue=notes.findLastIndex(n=>mod(n.m)===bluesPc), tail=notes.at(-1);
  if(blue<0)continue;
  const dominant=blue<notes.length-1&&notes[blue].m-tail.m===1&&tail.m-firstHome.m===2&&
   notes.slice(blue+1).every(n=>n.m===tail.m)&&notes.every(n=>pitched(n)&&!n.gap&&
    writtenFit(n,fifthPcs)&&(fifthPcs.includes(mod(n.m))||mod(n.m)===bluesPc));
  const plagal=notes.some(n=>fourthPcs.includes(mod(n.m))&&mod(n.m)!==bluesPc)&&notes.every((n,k)=>{
   if(!pitched(n)||!writtenFit(n,fourthPcs))return false;
   const pitch=mod(n.m);
   if(fourthPcs.includes(pitch)||fourthColour.includes(pitch))return true;
   const next=notes[k+1];
   return n.len<=beat/2&&!n.acc&&!n.gap&&hzConn(n)==='pick'&&pitched(next)&&
    Math.abs(n.m-next.m)===1&&fourthPcs.includes(mod(next.m));
  });
  if(!dominant&&!plagal)continue;
  const out=choice(dominant?five:four,i,dominant?'jazz':'borrowed'), inHome=choice(home,i+1);
  if(!out||!inHome)continue;
  slots[i]=out;
  // A compatible preceding window can establish the 5 before its blue note.
  if(dominant&&i>0&&segs[i-1].notes.every(n=>pitched(n)&&fifthPcs.includes(mod(n.m))&&writtenFit(n,fifthPcs))){
   const approach=choice(five,i-1);
   if(approach)slots[i-1]=approach;
  }
  slots[i+1]=inHome;
  returns++;
  // Keep the same harmony through a tied tonic in the next occupied window.
  let j=i+2;
  for(;j<maxSlot;j++){
   const last=segs[j-1].notes.at(-1);
   if(last.gap||last.m!==firstHome.m||hzConn(last)!=='tie'||segs[j].notes[0].m!==last.m||!homeFits(segs[j]))break;
   const held=choice(home,j);
   if(!held)break;
   slots[j]=held;
   holdStarts.push(segs[j].start);
  }
  i=j-1;
 }
 if(!returns)return null;
 const option={segs,slots,holdStarts,tag:'blues return'};
 return hzKeepsEnding(option,base)?option:null;
}

/* Keep the chosen downbeat harmony. Offer a sparser route for compatible
   short pickups into a bar without deleting their editable chord slots. */
function hzStyleOptions(style, segments, max) {
 const options=kbest(style,segments,max);
 const base=options[0];
 if(style==='borrowed'&&max>=2&&base){
  const variant=hzBluesReturn(base);
  if(variant&&!options.some(o=>o.slots.every((s,i)=>hzSameChordBass(s.ch,variant.slots[i].ch))))
   return [base,variant,...options.slice(1)].slice(0,max);
 }
 if(style!=='diatonic'||max<2||!base||$('hzRhythm').value!=='beat2bar')return options;
 const {segs}=base, slots=base.slots.slice(), holdStarts=[];
 const settings=hzGridOptions(), grid=window.GuitarLabHarmonicGrid.makeGrid(settings), EPS=1e-6;
 const unpitched=n=>n.ph||n.x?.dead||n.x?.perc||n.x?.harm;
 const {K}=hzKey(), phraseEnds=hzPhraseEnds(segs);
 // Reserve the whole closing approach. Restarted phrases and written accents
 // keep their attacks, even when the chord could technically span them.
 for(let i=1;i<segs.length-3;i++){
  const seg=segs[i], cell=grid.at(seg.beat), previous=segs[i-1].notes.at(-1);
  const barStart=Math.floor((seg.beat+EPS)/settings.barBeats)*settings.barBeats;
  if(cell.start<=barStart+EPS||cell.end-cell.start>settings.beatLength+EPS||
   Math.abs(segs[i+1].beat-cell.end)>EPS||phraseEnds.has(i-1)||
   seg.beats>settings.beatLength+EPS||previous.gap||previous.st||previous.x?.pm||unpitched(previous)||
   seg.notes.some(n=>n.gap||n.acc||n.chord||n.st||n.x?.pm||unpitched(n)))continue;
  const left=slots[i-1].ch, current=slots[i].ch, next=slots[i+1].ch;
  if(hzSameChordBass(left,current)||hzSameChordBass(current,next)||current.cat!=='diatonic'||
   isDimQ(current.q)||(mod(current.r-next.r)===7&&(isDom(current.q)||current.q==='maj')))continue;
  const pcs=pcsOf(left.r,left.q);
  if(!seg.notes.every(n=>pcs.includes(mod(n.m))&&(n.with||[]).every(v=>v.gen||pcs.includes(mod(v.m)))))continue;
  const fit=segWeight(left,seg,i,segs.length,style,K);
  if(!fit)continue;
  slots[i]={ch:{...left},d:fit.d,ext:fit.ext,clash:false};
  holdStarts.push(seg.start);
 }
 if(!holdStarts.length||options.some(o=>o.slots.every((slot,i)=>hzSameChordBass(slot.ch,slots[i].ch))))return options;
 return [base,{segs,slots,holdStarts,tag:'longer chord holds'},...options.slice(1)].slice(0,max);
}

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
 if(opt.seq)parts.push(opt.seq.cadenceAt!=null?'the chords follow your sequence, then turn toward the cadence':'the chords repeat your melody’s sequence');
 const col=sl.filter(s=>HZ_SUS.has(s.ch.q)||HZ_ADD9.has(s.ch.q)).length;if(col)parts.push(col>1?`there are ${col} sus or add9 colours`:'there’s a sus or add9 colour');
 let end;const p=sl[n-2]&&sl[n-2].ch;if(hzOpenEnd()&&!(l.r===K&&l.b==null&&!HZ_SUS.has(l.q)&&!HZ_ADD9.has(l.q)))end=`ends open on ${nm(sl.at(-1))}, so it hangs in the air`;else if(l.r===K){const cad=p?hzCadenceName(p,l,K,mode):'';end=`lands home on ${nm(sl.at(-1))}${cad?` (${cad})`:''}`}else if(mod(l.r-K)===7)end=`stops on the 5 chord (${nm(sl.at(-1))}), a half cadence that wants to go on`;else end=`ends on ${nm(sl.at(-1))}`;
 const body=parts.slice(1);return `${parts[0]}${body.length?', '+body.slice(0,-1).join(', ')+(body.length>1?' and ':'')+body.at(-1):''}, then ${end}.`}
/* Explain the join using the selected grips and the written chord boundary. */
function hzSlotAnticipation(opt, slot) {
 const context = window.GuitarLabMelodyContext;
 const segment = opt?.segs?.[slot];
 const following = opt?.segs?.[slot + 1];
 if (!context?.anticipation || !segment?.notes || segment.notes.length < 2 || !following?.notes?.length) return null;

 const current = opt.slots?.[slot];
 const next = opt.slots?.[slot + 1];
 const previousGrip = current?.shapes?.at(-2);
 const earlyGrip = current?.shapes?.at(-1);
 const arrivalGrip = next?.shapes?.[0];
 if (earlyGrip?.kind !== 'held' || earlyGrip.passing || !Array.isArray(earlyGrip.held) || !earlyGrip.held.length) return null;
 if (!Array.isArray(previousGrip?.frets) || !Array.isArray(earlyGrip.frets) || !Array.isArray(arrivalGrip?.frets)) return null;
 if (arrivalGrip.passing || arrivalGrip.chName || !C.CHORDS[current.ch?.q] || !C.CHORDS[next.ch?.q]) return null;

 const tuning = hzTuning();
 const pitchAt = (fret, string) => mod(tuning.n[string] + tuning.capo + fret);
 const currentChord = pcsOf(current.ch.r, current.ch.q);
 const nextChord = pcsOf(next.ch.r, next.ch.q);
 const holdsGrip = earlyGrip.held.every(string => Number.isFinite(earlyGrip.frets[string]) &&
  earlyGrip.frets[string] === previousGrip.frets[string]);
 if (!holdsGrip || !earlyGrip.held.some(string => currentChord.includes(pitchAt(earlyGrip.frets[string], string)))) return null;

 const accompaniment = earlyGrip.frets.flatMap((fret, string) =>
  string !== earlyGrip.mel && Number.isFinite(fret) ? [pitchAt(fret, string)] : []);
 const before = [...currentChord, ...accompaniment];
 const after = [...nextChord];
 if (current.ch.b != null) before.push(current.ch.b);
 if (next.ch.b != null) after.push(next.ch.b);
 if (opt.pedal != null) {
  before.push(opt.pedal);
  after.push(opt.pedal);
 }
 const hasArrivalHarmony = arrivalGrip.frets.some((fret, string) => {
  if (string === arrivalGrip.mel || !Number.isFinite(fret)) return false;
  const pitch = pitchAt(fret, string);
  return after.includes(pitch) && !accompaniment.includes(pitch);
 });
 if (!hasArrivalHarmony) return null;

 const last = segment.notes.length - 1;
 const index = segment.start + last;
 if (!Number.isInteger(index) || following.start !== index + 1) return null;
 const notes = [...segment.notes, following.notes[0]];
 const figure = context.anticipation(notes, last, {
  chordPcs: before,
  nextChordPcs: after,
  startBeat: segment.beat,
  beatLength: hzBeatLen()
 });
 if (!figure || !Number.isFinite(following.beat) || Math.abs(figure.resolveAt - following.beat) > 1e-6) return null;
 return {
  ...figure, index, resolution: following.start, slot,
  text: `The melody reaches ${hzNoteLetter(notes[last].m)} before ${slotName(next,opt)}, then repeats when that chord begins (an anticipation). The held strings carry the previous harmony.`
 };
}

function hzAnticipations(opt) {
 return opt?.segs?.map((_, slot) => hzSlotAnticipation(opt, slot)).filter(Boolean) || [];
}

function hzShapeDescription(shape, figure) {
 if (figure && shape?.kind === 'held') return figure.text;
 return typeof shape?.desc === 'string' ? shape.desc : '';
}

function hzChromaticApproaches(opt,onlySlot) {
 if(!opt||!Array.isArray(opt.segs)||!Array.isArray(opt.slots))return [];
 const out=[];
 opt.segs.forEach((seg,slot)=>{
  if(onlySlot!=null&&slot!==onlySlot)return;
  const ch=opt.slots[slot]?.ch;if(!ch)return;
  const context={chordPcs:pcsOf(ch.r,ch.q),startBeat:seg.beat,beatLength:hzBeatLen()};
  for(let k=1;k<seg.notes.length-1;k++){
   if(opt.slots[slot].shapes?.[k]?.notesOnly||opt.slots[slot].shapes?.[k+1]?.notesOnly)continue;
   const role=window.GuitarLabMelodyContext.analyse(seg.notes,k,context);
   if(role.kind!=='approach')continue;
   out.push({slot,index:seg.start+k,onset:role.onset,
    text:`${hzNoteLetter(seg.notes[k].m)} approaches ${hzNoteLetter(seg.notes[k+1].m)} by a semitone, reaching a chord note on the beat over ${slotName(opt.slots[slot],opt)}.`});
  }
 });
 return out;
}
function hzWhyExtras(){try{hzCardsClarity()}catch(e){console.warn(e)}const opt=curOpt(),ul=document.querySelector('#hzResults .hzWhy ul');if(!opt||!ul||ul.dataset.dev)return;ul.dataset.dev='1';const {K,mode}=hzKey();const lis=[...ul.children];
 try{const sm=hzOptSummary(opt,K,mode);if(sm){const pEl=document.createElement('p');pEl.className='hzWhySum';const b=document.createElement('b');b.textContent='In short: ';pEl.append(b,document.createTextNode(sm));ul.before(pEl)}}catch(e){console.warn(e)}
 opt.slots.forEach((s,i)=>{if(i===0)return;const notes=hzDeviceNote(opt.slots[i-1],s,K,mode);if(!notes.length)return;const li=lis[i-1];if(li)li.append(document.createTextNode(` Into ${slotName(s,opt)}: ${notes.join('; ')}.`))});
 if(!opt.edited&&opt.tag==='blues return'){
  for(const line of lis)for(const node of line.childNodes){
   if(node.nodeType===Node.TEXT_NODE)node.textContent=node.textContent.replace(' The other melody notes in this chord are passing notes over it.','');
  }
  const returns=opt.slots.filter((s,i)=>opt.slots[i+1]?.ch.r===K&&opt.segs[i].notes.some(n=>mod(n.m-K)===3));
  if(returns.some(s=>mod(s.ch.r-K)===5))ul.append(el('li','', 'The melody’s ♭3 gives the 4 chord its ♭7 before returning to the 1 chord.'));
  if(returns.some(s=>mod(s.ch.r-K)===7))ul.append(el('li','', 'The melody’s ♭3 becomes the 5 chord’s ♭13, falls to 2, then reaches 1 as the harmony comes home.'));
  if(opt.holdStarts?.length)ul.append(el('li','', 'The tonic harmony stays in place through the tie.'));
 }
 else if(!opt.edited&&Array.isArray(opt.holdStarts)&&opt.holdStarts.length)ul.append(el('li','', 'The previous chord covers more of the melody on short weak beats. The closing chords stay in place.'));
 const early = hzAnticipations(opt);
 for (const anticipation of early.slice(0, 3)) {
  const line = lis[anticipation.slot];
  if (!line) {
   ul.append(el('li', 'hzAnticipation', anticipation.text));
   continue;
  }
  for (const node of line.childNodes) {
   if (node.nodeType === Node.TEXT_NODE) node.textContent = node.textContent.replace(' The other melody notes in this chord are passing notes over it.', '');
  }
  line.append(document.createTextNode(' ' + anticipation.text));
  line.classList.add('hzAnticipation');
 }
 if (early.length > 3) ul.append(el('li', 'hzAnticipation', `${early.length - 3} more early melody arrivals occur later in the phrase.`));
 const approaches=hzChromaticApproaches(opt);
 for(const [i,approach]of approaches.entries()){
  const line=lis[approach.slot];if(!line)continue;
  for(const node of line.childNodes)if(node.nodeType===Node.TEXT_NODE)
   node.textContent=node.textContent.replace(' The other melody notes in this chord are passing notes over it.','');
  if(i<3){line.append(document.createTextNode(' '+approach.text));line.classList.add('hzApproach')}
 }
 if(approaches.length>3)ul.append(el('li','hzApproach',`${approaches.length-3} more short semitone approaches resolve on the beat later in the phrase.`));
}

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
(function(){const go=()=>{const e=$('hzEnding');if(e&&!e.dataset.on){e.dataset.on='1';e.addEventListener('change',()=>{if(hz.notes.length){hzCompute();hzSay(e.value==='open'?'Endings now stay open: a sus or added-9 home chord, the 4, the 6 or a borrowed chord instead of landing hard on 1.':'Home endings now prefer a supported 1 chord, with a compatible 5 or other ending if needed. Your melody stays fixed.')}})}};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else setTimeout(go,0)})();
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
/* A sequential expansion may yield to the closing phrase. Keep the generated cadence, never rewrite the melody. */
function hzSequenceArrival(opt,base,starts){if(hzKeepsEnding(opt,base))return opt;const last=starts.at(-1),from=last>starts[1]?last:opt.slots.length-1;
 const slots=opt.slots.map((s,i)=>i<from?s:{...base.slots[i],ch:{...base.slots[i].ch}});
 if(!slots.some((s,i)=>i>=starts[1]&&(!hzSameCh(s.ch,base.slots[i].ch)||s.ch.b!==base.slots[i].ch.b)))return null;
 return {...opt,slots,seq:{...opt.seq,cadenceAt:from},tag:'sequence into a cadence'}}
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
 return hzSequenceArrival({segs,slots,seq:sq,tag:'follows your sequence'},base,starts)}
/* ---------- change the chord halfway through a long note ---------- */
/* ---------- let the harmony move under long notes (Jobim, Brian Wilson, Radiohead): split every long note into tied pieces on the chord grid ---------- */
function hzSplitLong(){if(!hz.notes.length){hzSay('Add a melody first.');return}if(hzLockBlock&&hzLockBlock())return;const grid=window.GuitarLabHarmonicGrid.makeGrid(hzGridOptions()),step=grid.step,tm=hzTiming();
 const plan=[];tm.forEach(o=>{const n=o.n,t=o.t,end=t+n.len;if(n.len<step*1.5-1e-6)return;const cuts=[];for(let c=grid.at(t).end;c<end-1+1e-6;c=grid.at(c).end)if(c-t>=1-1e-6)cuts.push(c);if(cuts.length)plan.push({n,t,end,cuts})});
 if(!plan.length){hzSay(`No notes are long enough: a note needs at least ${+(step*1.5).toFixed(2)} beats for the chord to move under it.`);return}
 hzSnapshot();let pieces=0;plan.reverse().forEach(({n,t,end,cuts})=>{const orig=JSON.parse(JSON.stringify(n)),idx=hz.notes.indexOf(n),bounds=[t,...cuts,end],made=[];
  for(let j=0;j<bounds.length-1;j++){const len=+(bounds[j+1]-bounds[j]).toFixed(4);let q;if(j===0){q=n}else{q=JSON.parse(JSON.stringify(orig));delete q.with;delete q.ring;delete q.x;q.chord=true}q.len=len;made.push(q)}
  made.forEach((q,j)=>{if(j<made.length-1){hzSetConn(q,'tie');delete q.gap}else{if(orig.conn!==undefined||orig.tie||orig.leg){q.conn=orig.conn;q.tie=orig.tie;q.leg=orig.leg}else hzSetConn(q,'pick');if(orig.gap)q.gap=orig.gap;else delete q.gap}});
  hz.notes.splice(idx+1,0,...made.slice(1));pieces+=made.length-1});
 hzChanged();hzSay(`${plan.length} long note${plan.length>1?'s':''} now ring${plan.length>1?'':'s'} on over ${pieces} more chord${pieces>1?'s':''}: the melody is tied, so it sounds the same, while the harmony moves underneath (the way Jobim and Brian Wilson recolour a held note). Undo puts them back.`)}
(function(){const go=()=>{const r=$('hzRhythm');if(!r||$('hzUnderBtn'))return;const lab=r.closest('label');const b=document.createElement('button');b.type='button';b.className='btn small';b.id='hzUnderBtn';b.textContent='✂ Let chords move under long notes';b.setAttribute('data-gl-title','Splits long notes into tied pieces at the selected grid boundaries, so the harmony can change while the melody rings on. Undo puts it back.');b.addEventListener('click',hzSplitLong);const w=document.createElement('div');w.className='hzUnderRow';w.append(b);lab.after(w)};if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else setTimeout(go,0)})();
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
  const em=[...c.children].find(x=>x.tagName==='EM'&&/^melody =/.test(x.textContent));if(em){const n0=seg.notes[0],n1=seg.notes[1],cd=hzChordDegName(s.ch,mod(n0.m)),inCh=m=>pcsOf(s.ch.r,s.ch.q).includes(mod(m));if(!inCh(n0.m)&&n1&&inCh(n1.m)&&Math.abs(n1.m-n0.m)<=2){const c1=hzChordDegName(s.ch,mod(n1.m));em.textContent=`${hzNoteLetter(n0.m)} leans onto ${hzNoteLetter(n1.m)}, ${c1==='root'?'the root':'the '+c1} of ${slotName(s,opt)}`;em.setAttribute('data-gl-title','A non-chord tone resolves by step to a chord note. Its approach, duration and position distinguish a passing tone, neighbor or another kind of leaning note.')}else em.textContent=`${hzNoteLetter(n0.m)} is ${cd==='root'?'the root':'the '+cd} of ${slotName(s,opt)}`;em.classList.add('hzMelRole');const ro=hzRoleOf(s.ch.r,s.ch.q,mod(n0.m)),fm=ro&&HZ_FEEL.find(f=>f[0]===ro.fam);if(fm){const t=el('small','hzFeelTag hzPal-'+fm[0],fm[3]);t.setAttribute('data-gl-title',`${fm[1]}: ${fm[2]}. Swap chord shows other feelings for this note.`);em.after(t)}}
  const dg=[...c.querySelectorAll(':scope > small')].find(x=>/^degree /.test(x.textContent));if(dg)dg.textContent=dg.textContent.replace(/^degree ([^ ·]+)/,'Chord on $1 of the key')})}
