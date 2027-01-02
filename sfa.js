// sfa.js — the Simple fills audit (Fills & connections, Simple view, fills by genre). Not a pass/fail test: it measures.
// Usage: node sfa.js [fills per genre = 20] [level easy|medium|hard = medium] [genres, comma separated = all 14]
// Per genre: made, on time (pushes count), lands on a chord tone of B, strong-beat (beats 1 and 3) chord tones of A and the off-chord strong notes
// that do not step onto a chord note, step share, big leaps (over a 5th) and those not answered by a step back, repeated-note runs of 3+,
// fret span over 5, notes outside the named scale, x y x y back-and-forth (not in the roll forms), named technique missing, licks,
// bass runs, forms, moves and keys. Results per fill: /tmp/sfa-<level>.json.
// Rebuilt 2 Jan 2027 (the first version was never committed and went with an old workspace); now kept in the repo.
const {chromium}=require('playwright');
const N=+process.argv[2]||20,LEVEL=process.argv[3]||'medium';
const ALL=['blues','rock','funk','soul','neosoul','gospel','jazz','bossa','folk','country','pop','dreamy','cinematic','spanish'];
const GENRES=process.argv[4]?process.argv[4].split(','):ALL;
const NAMES={C:0,'C♯':1,'D♭':1,D:2,'D♯':3,'E♭':3,E:4,F:5,'F♯':6,'G♭':6,G:7,'G♯':8,'A♭':8,A:9,'A♯':10,'B♭':10,B:11,'C♭':11,'B♯':0,'E♯':5,'F♭':4};
const TECH={slides:g=>g==='/'||g==='\\',legato:g=>g==='h'||g==='p',bends:g=>/^b\d/.test(g),bl:g=>/^b\d/.test(g)};
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1440,height:900}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+__dirname+'/current.html');await p.waitForTimeout(1500);const H=(f,a)=>p.evaluate(f,a);
 await H(()=>document.querySelector('#lab nav button[data-tab=transLab]').click());await p.waitForTimeout(800);
 const idle=async()=>{for(let k=0;k<60;k++){if(await H(()=>!document.querySelector('#sfPanel .sfBusy')))break;await p.waitForTimeout(80)}};
 if(LEVEL!=='medium'){await H(l=>{const x=document.querySelector(`#sfLevel [data-v="${l}"]`);if(x)x.click()},LEVEL);await p.waitForTimeout(300);await idle()}
 const out={};
 for(const g of GENRES){out[g]=[];
  for(let i=0;i<N;i++){await H(g=>document.querySelector(`.sfGenre[data-genre="${g}"]`).click(),g);await p.waitForTimeout(120);await idle();
   const r=await H(()=>{const S=window.GuitarLabSimpleFills,ev=S.events()||[],E=S.ends()||{},cur=S.current()||{},cf=cur.config||{},st=(S.last()||{}).settings||{};
    const mel=ev.filter(e=>e.melodyIndex!=null&&e.section!=='ghost').map(e=>({b:e.beat,d:e.duration,n:(e.notes||[]).find(n=>n.role==='melody')||(e.notes||[])[0],k:(e.notes||[]).filter(n=>n.role!=='bass'&&n.role!=='ghost').length})).filter(x=>x.n);
    const land=ev.length?ev[0].land:null,v=cf.vocab||{};
    return {mel:mel.map(x=>({b:x.b,d:x.d,m:x.n.m,f:x.n.f,s:x.n.s,g:x.n.g||'',k:x.k})),land,pushed:cur.pushed||0,from:E.from&&{r:E.from.r,pcs:E.from.pcs,label:E.from.label},to:E.to&&{r:E.to.r,pcs:E.to.pcs,label:E.to.label},
     scale:cur.scaleNotes||[],scaleName:cur.scaleName,form:cur.formId,tech:st.tech||cf.tech,count:+(st.count||cf.count),key:cf.key,keyMode:cf.keyMode,
     voc:v.name||'',vk:v.kind||'',bass:!!v.bass,twice:!!v.twice,story:(document.getElementById('sfStory')||{}).innerText||''}});
   out[g].push(r)}}
 const md=x=>((x%12)+12)%12,pc=n=>NAMES[n];
 const rows=[],json={};
 for(const g of GENRES){const F=out[g],A=[];let made=0,ontime=0,landCT=0,sN=0,sCT=0,sBad=0,steps=0,moves=0,big=0,unrec=0,run3=0,span5=0,outS=0,pp=0,tMiss=0,tNamed=0,open=0,close=0,bass=0;const forms={},mv=new Set(),ks=new Set();
  for(const f of F){const M=f.mel;if(!M.length){A.push({made:false});continue}made++;const last=M[M.length-1],ps=M.map(x=>x.m);
   if(Math.abs(last.b-f.land)<1e-6||(f.pushed&&last.b<f.land&&f.land-last.b<=0.5+1e-6))ontime++;
   if(f.to&&f.to.pcs.includes(md(last.m)))landCT++;
   let sb=0;M.forEach((x,i)=>{if(x.b>=f.land-1e-6||Math.abs(x.b-Math.round(x.b))>1e-6||md(Math.round(x.b))%2)return;/* beats 1 and 3 of the bar */sN++;const ct=f.from&&f.from.pcs.includes(md(x.m));if(ct)sCT++;else{const nx=M[i+1];const ok=nx&&Math.abs(nx.m-x.m)<=2&&((nx.b<f.land&&f.from.pcs.includes(md(nx.m)))||(nx.b>=f.land-1e-6&&f.to.pcs.includes(md(nx.m))));if(!ok){sBad++;sb++}}});
   let bl=0,ur=0;for(let i=1;i<ps.length;i++){const d=ps[i]-ps[i-1];moves++;if(Math.abs(d)<=2)steps++;if(Math.abs(d)>7){bl++;const n=ps[i+1];if(n!=null){const d2=n-ps[i];if(Math.sign(d2)===Math.sign(d)||Math.abs(d2)>4)ur++}}}
   big+=bl;unrec+=ur;
   let mr=1,c=1;for(let i=1;i<ps.length;i++){c=ps[i]===ps[i-1]?c+1:1;mr=Math.max(mr,c)}if(mr>=3)run3++;
   const fr=M.map(x=>x.f).filter(x=>x>0);const sp=fr.length?Math.max(...fr)-Math.min(...fr):0;if(sp>5)span5++;
   const sc=f.scale.map(pc).filter(x=>x!=null);const os=sc.length?M.filter(x=>!sc.includes(md(x.m))).length:0;outS+=os;
   const isPP=!['pentroll','motifladder','trill'].includes(f.form)&&ps.slice(3).some((x,i)=>x===ps[i+1]&&ps[i+2]===ps[i]&&ps[i]!==ps[i+1]);if(isPP)pp++;
   const T=TECH[f.tech];if(T){tNamed++;if(!M.some(x=>T(x.g)))tMiss++}
   if(f.voc&&f.vk!=='close'&&!f.bass)open++;/* opening licks carry no kind */if(f.vk==='close')close++;if(f.bass)bass++;forms[f.form]=(forms[f.form]||0)+1;if(f.from&&f.to)mv.add(md(f.from.r-f.key)+'>'+md(f.to.r-f.key)+(f.from.label.replace(/^[A-G][♯♭#b]?/,'')+'/'+f.to.label.replace(/^[A-G][♯♭#b]?/,'')));ks.add(f.key+f.keyMode);
   A.push({made:true,line:ps.join(' '),rh:M.slice(1).map((x,i)=>+(x.b-M[i].b).toFixed(3)),form:f.form,set:{tech:f.tech,count:f.count},voc:f.voc,vk:f.vk,bass:f.bass,story:{from:f.from&&f.from.label,to:f.to&&f.to.label},strongBad:sb,bigLeaps:bl,unrec:ur,maxRun:mr,span:sp,outScale:os,pp:isPP,gs:M.map(x=>x.g),scale:f.scaleName,text:f.story})}
  json[g]=A;const pct=(a,n)=>n?Math.round(100*a/n)+'%':'-';
  rows.push([g.padEnd(10),String(made).padStart(4),pct(ontime,made).padStart(7),pct(landCT,made).padStart(8),pct(sCT,sN).padStart(9),String(sBad).padStart(5),pct(steps,moves).padStart(6),(big+'/'+unrec).padStart(8),String(run3).padStart(6),String(span5).padStart(6),String(outS).padStart(6),String(pp).padStart(4),(tMiss+'/'+tNamed).padStart(7),pct(open,made).padStart(6),pct(close,made).padStart(6),String(bass).padStart(5),String(Object.keys(forms).length).padStart(6),String(mv.size).padStart(6),String(ks.size).padStart(5)].join(' |'))}
 console.log(`level ${LEVEL}, ${N} fills per genre`);
 console.log(['genre     ','made','on time','lands CT','strong CT','sBad','step%','big/unrec','run≥3','span>5','outSc','xyxy','techMiss','open','close','bass','forms','moves','keys'].join(' |'));
 rows.forEach(r=>console.log(r));
 const tm=GENRES.reduce((a,g)=>a+json[g].filter(x=>x.made&&TECH[x.set.tech]&&!x.gs.some(TECH[x.set.tech])).length,0);console.log('named technique missing: '+tm);
 require('fs').writeFileSync(`/tmp/sfa-${LEVEL}.json`,JSON.stringify(json));console.log('errors',errs.length?errs.slice(0,3):'none');await b.close()})();
