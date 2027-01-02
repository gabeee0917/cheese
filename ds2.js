// ds2 — 6 Dec 2026 (Maddie): fills lean on double-stops too much; he likes single-note lines. Notes at once: Single notes (default) /
// A few double-stops / As the genre plays, in the Simple view and beside Randomize all in Detailed. Desktop + phone.
const {chromium}=require('playwright');let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h,nm] of [[1440,1000,'d'],[390,844,'m']]){const ctx=await b.newContext({viewport:{width:w,height:h}});const p=await ctx.newPage();
 p.on('pageerror',e=>errs.push(nm+' PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/file:|net::/.test(m.text()))errs.push(nm+' console '+m.text().slice(0,160))});
 await p.goto('file://'+__dirname+'/current.html');await p.waitForTimeout(1500);const H=(f,a)=>p.evaluate(f,a);
 await H(()=>document.querySelector('#lab nav button[data-tab=transLab]').click());await p.waitForTimeout(1500);
 const seg=await H(()=>[...document.querySelectorAll('#sfStacks button')].map(b=>b.textContent+(b.getAttribute('aria-pressed')==='true'?'*':'')));
 ok(seg.join('|')==='Single notes*|A few double-stops|As the genre plays',`${nm}: Simple view, Notes at once: ${seg.join(' · ')}`);
 // what one fill holds: two notes struck together that are not a thumb bass, and how the line moves
 const stat=()=>H(()=>{const ev=window.GuitarLabSimpleFills.events(),mel=ev.filter(e=>e.section!=='ghost').map(e=>(e.notes||[]).find(n=>n.role==='melody')||(e.notes||[])[0]).filter(Boolean),ps=mel.map(n=>n.m);
  return {ds:ev.some(e=>(e.notes||[]).filter(n=>n.role!=='bass'&&n.role!=='ghost').length>=2),bass:ev.some(e=>(e.notes||[]).some(n=>n.role==='bass')),pcs:new Set(ps.map(x=>x%12)).size,tech:mel.some(n=>n.g&&/^[hpb\/\\]/.test(n.g)),turns:ps.slice(2).filter((x,i)=>Math.sign(x-ps[i+1])&&Math.sign(ps[i+1]-ps[i])&&Math.sign(x-ps[i+1])!==Math.sign(ps[i+1]-ps[i])).length,pp:ps.slice(3).some((x,i)=>x===ps[i+1]&&ps[i+2]===ps[i]&&ps[i]!==ps[i+1])&&!['pentroll','motifladder'].includes((window.GuitarLabSimpleFills.current()||{}).formId)/* a roll or ladder of overlapping three-note groups (G A C, A C D) goes A C A C on purpose (2 Jan 2027) */,span:(f=>f.length?Math.max(...f)-Math.min(...f):0)(mel.map(n=>n.f).filter(f=>f>0)),slide:mel.some(n=>/^[\/\\]/.test(n.g||'')),close:(()=>{const cn=((window.GuitarLabSimpleFills.current()||{}).config||{}).closeNotes;if(!cn||!cn.length)return null;const K=cn.length,t=ps.slice(-K);return t.length===K&&t.every((x,i)=>x-t[K-1]===cn[i]-cn[K-1])})(),story:(document.querySelector('#sfStory .sfStoryLine')||{}).textContent||''}});
 /* wait for the fill to be ready instead of a fixed 300 ms: under the full suite's load the first fill could still be composing (24 Dec 2026) */
 const idle=async()=>{for(let k=0;k<50;k++){if(await H(()=>!document.querySelector('#sfPanel .sfBusy')))break;await p.waitForTimeout(80)}};
 const make=async g=>{await H(g=>document.querySelector(`.sfGenre[data-genre="${g}"]`).click(),g);await p.waitForTimeout(300);await idle();await H(()=>window.GuitarLabSimpleFills.make(false));await idle();return stat()};
 const N=nm==='d'?4:2;
 if(nm==='d'){const res={};let all=[];for(const g of ['soul','neosoul','gospel','jazz','funk','rock','blues','dreamy']){res[g]=[];for(let i=0;i<N;i++){const s=await make(g);res[g].push(s);all.push(s)}}
  const dsN=all.filter(s=>s.ds).length;ok(dsN===0,`single notes: no double-stops in ${all.length} fills across soul, neo-soul, gospel, jazz, funk, rock, blues, dreamy (${dsN})`);
  const pcs=all.reduce((a,s)=>a+s.pcs,0)/all.length,tech=all.filter(s=>s.tech).length,turns=all.filter(s=>s.turns>=1).length;
  ok(pcs>=3.5&&tech>=all.length*.4&&turns>=all.length*.7,`and the lines still move: ${pcs.toFixed(1)} different notes on average, ${tech}/${all.length} with a hammer-on, slide or bend, ${turns}/${all.length} change direction`);
  const pp=all.filter(s=>s.pp).length;ok(pp<=1,`and they flow: ${pp}/${all.length} go back and forth between two notes (x y x y)`);
  // one hand position (14 Dec 2026): a fill stays within 5 frets unless it slides somewhere
  // genre vocabulary (14 Dec 2026): many fills open with a named lick of the genre, and say so
  const lick=all.filter(s=>/(opens|lands) (over \S+ |on \S+ )?with /.test(s.story)).length,lands=all.filter(s=>/lands (on \S+ )?with /.test(s.story));ok(lick>=10,`and many open or land with a genre lick, named under the fill (${lick}/${all.length}: ${(lands[0]||all.find(s=>/opens /.test(s.story))||{story:''}).story.match(/(opens|lands)[^,]*,?[^,]*/)?.[0]||''})`);
  // closing licks (15 Dec 2026): the line ends with the lick exactly, on the note it names
  const cl=all.filter(s=>s.close!==null);ok(lands.length>=2&&cl.length===lands.length&&cl.every(s=>s.close),`and the closing licks are played as named, ending on their note (${cl.filter(s=>s.close).length}/${cl.length})`);
  // Spanish (16 Dec 2026, fills plan S5): more keys and moves (the Andalusian fall step by step, 4 → 5, 1 → ♭2), and a scale that holds both chords
  const sp=[];for(let i=0;i<12;i++){await make('spanish');sp.push(await H(()=>{const S=window.GuitarLabSimpleFills,L=S.last(),E=S.ends(),c=S.current(),cf=c.config||{},st=window.GuitarLabComposer.scaleSteps[cf.palette],m=x=>((x%12)+12)%12;
   const sc=st?new Set(st.map(d=>m((cf.scaleRootPc??cf.key)+d))):null;return {move:L.story.move,key:L.story.key,scale:c.scaleName,holds:!!sc&&[...E.from.pcs,...E.to.pcs].every(x=>sc.has(m(x)))}}))}
  const spM=new Set(sp.map(x=>x.move)),spK=new Set(sp.map(x=>x.key)),spH=sp.filter(x=>x.holds).length;
  ok(spM.size>=4&&spK.size>=3&&spH>=11,`Spanish: ${spM.size} moves, ${spK.size} keys in 12 fills, and the scale holds every note of both chords in ${spH}/12 (${sp.slice(0,3).map(x=>x.key+' '+x.move+' · '+x.scale).join('; ')})`);
  // something new each time (17 Dec 2026, S5): back-to-back fills in one genre change the move and the key, and never reuse the lick just heard
  await make('soul');const rp=[];for(let i=0;i<8;i++){await H(()=>window.GuitarLabSimpleFills.make(false));rp.push(await H(()=>{const S=window.GuitarLabSimpleFills,L=S.last(),c=S.current().config||{};return {move:L.story.move,key:L.story.key,lick:c.vocab&&c.vocab.name||''}}))}
  const rpSame=rp.slice(1).filter((x,i)=>x.move===rp[i].move||x.key===rp[i].key||(x.lick&&x.lick===rp[i].lick)).length;
  ok(rpSame===0,`Soul, 8 fills in a row: ${rpSame} repeat the move, key or lick of the one before (${rp.slice(0,3).map(x=>x.key+' '+x.move).join(' · ')})`);
  // the push (18 Dec 2026, S4): bossa lands early on some fills, held into chord B, and the story says so
  /* 16 fills (1 Jan 2027): bass lines rarely push, so with them the rate is about 38% and 12 fills gave one push now and then */
  const pu=[];for(let i=0;i<16;i++){await make('bossa');pu.push(await H(()=>{const S=window.GuitarLabSimpleFills,c=S.current()||{},ev=S.events(),mel=ev.filter(e=>(e.notes||[]).some(n=>n.role==='melody')).sort((a,b)=>a.beat-b.beat),last=mel.at(-1);
   return {pushed:c.pushed||0,early:last?+(c.land-last.beat).toFixed(3):-1,held:last?+(last.beat+(last.duration||0)-c.land).toFixed(3):-1,story:(document.querySelector('.sfStoryLine')||{}).textContent||''}}))}
  const puY=pu.filter(x=>x.pushed),puOk=puY.filter(x=>Math.abs(x.early-x.pushed)<.02&&x.held>=-.01&&/early, pushed into the next chord/.test(x.story)).length,puNo=pu.filter(x=>!x.pushed&&Math.abs(x.early)>.02).length;
  ok(puY.length>=2&&puOk===puY.length&&puNo===0,`Bossa: ${puY.length}/16 fills land early (an 8th) and hold into the chord, as the story says (${puOk}/${puY.length}); the rest land on the beat (${16-puY.length-puNo}/${16-puY.length})`);
  // ghost notes (19 Dec 2026, S4): funk fills scratch a muted note a 16th before some notes, on that note's string and fret,
  // only on the e or a of a beat, at most three, shown as x in the tab, and the story says so; other genres have none
  const gh=[];for(let i=0;i<14;i++){await make('funk');gh.push(await H(()=>{const S=window.GuitarLabSimpleFills,ev=S.events().slice().sort((a,b)=>a.beat-b.beat),G=ev.filter(e=>e.section==='ghost');
   const bad=G.filter(g=>{const nx=ev.find(e=>e.section!=='ghost'&&e.beat>g.beat+.01),n=g.notes[0],m=nx&&(nx.notes.find(x=>x.role==='melody')||nx.notes[0]),pos=((g.beat%1)+1)%1;return !n.ghost||!m||Math.abs(nx.beat-g.beat-.25)>.02||m.s!==n.s||m.f!==n.f||!(Math.abs(pos-.25)<.02||Math.abs(pos-.75)<.02)});
   return {n:G.length,bad:bad.length,x:(document.getElementById('tsTab')||{}).textContent.split('x').length-1,story:(document.querySelector('.sfStoryLine')||{}).textContent||''}}))}
  const ghY=gh.filter(x=>x.n),ghOk=ghY.filter(x=>!x.bad&&x.n<=3&&x.x>=x.n&&/ghost note/.test(x.story)).length;
  const ghOther=[];for(const g of ['soul','bossa','blues']){await make(g);ghOther.push(await H(()=>window.GuitarLabSimpleFills.events().filter(e=>e.section==='ghost').length))}
  ok(ghY.length>=3&&ghOk===ghY.length&&ghOther.every(n=>n===0),`Funk: ${ghY.length}/14 fills have ghost notes (${gh.reduce((a,x)=>a+x.n,0)} in all), each a 16th before a note on its string and fret, on an e or a, x in the tab, named in the story (${ghOk}/${ghY.length}); soul, bossa and blues have none (${ghOther.join(', ')})`);
  // neo-soul flicks (20 Dec 2026, S3): a held middle note gets a quick hammer-on to the scale note just above (1–3 semitones, same
  // string, within 3 frets) and a pull-off straight back, shown as 7h9p7 in the tab and named in the story; other genres have none
  const fk=[];for(let i=0;i<12;i++){await make('neosoul');fk.push(await H(()=>{const S=window.GuitarLabSimpleFills,ev=S.events(),F=ev.flatMap(e=>(e.notes||[]).filter(n=>n.g==='fl').map(n=>({n,e})));
   const bad=F.filter(({n,e})=>!(n.tm-n.m>=1&&n.tm-n.m<=3&&n.tf-n.f===n.tm-n.m&&n.tf-n.f<=3&&e.duration>=.45&&e.section!=='arrival'));const tab=(document.getElementById('tsTab')||{}).textContent||'';
   return {n:F.length,bad:bad.length,tab:F.every(({n})=>tab.includes(n.f+'h'+n.tf+'p'+n.f)),story:(document.querySelector('.sfStoryLine')||{}).textContent||''}}))}
  const fkY=fk.filter(x=>x.n),fkOk=fkY.filter(x=>!x.bad&&x.n<=2&&x.tab&&/flick/.test(x.story)).length;
  const fkOther=[];for(const g of ['soul','jazz','funk']){await make(g);fkOther.push(await H(()=>window.GuitarLabSimpleFills.events().flatMap(e=>e.notes||[]).filter(n=>n.g==='fl').length))}
  ok(fkY.length>=2&&fkOk===fkY.length&&fkOther.every(n=>n===0),`Neo-soul: ${fkY.length}/12 fills flick a held note (hammer up 1–3 frets and pull back), in the tab and the story (${fkOk}/${fkY.length}); soul, jazz and funk have none (${fkOther.join(', ')})`);
  // pedal-steel bends (20 Dec 2026, S3): country fills bend a G- or B-string note up into a chord tone (2 to 3, 7 to 1, 4 to 5)
  // under a note held on the string above, in the tab and the story; other genres never do
  const st=[];for(let i=0;i<12;i++){await make('country');st.push(await H(()=>{const S=window.GuitarLabSimpleFills,ev=S.events(),P=ev.filter(e=>e.pedalSteel);
   const T=[40,45,50,55,59,64],bad=P.filter(e=>{const hn=e.notes.filter(n=>n.role!=='bass'),bn=hn.find(n=>/^b[12]$/.test(n.g||'')),up=hn.find(n=>n!==bn);
    return hn.length!==2||!bn||!up||!(bn.s===3||bn.s===4)||up.s!==bn.s+1||bn.f<2||T[bn.s]+bn.f+(+bn.g.slice(1))!==bn.m||up.g});
   const tab=(document.getElementById('tsTab')||{}).textContent||'';
   return {n:P.length,bad:bad.length,tab:P.every(e=>{const bn=e.notes.find(n=>/^b/.test(n.g||''));return tab.includes(bn.f+'b'+(bn.f+(+bn.g.slice(1))))}),story:(document.querySelector('.sfStoryLine')||{}).textContent||''}}))}
  const stY=st.filter(x=>x.n),stOk=stY.filter(x=>!x.bad&&x.n===1&&x.tab&&/pedal-steel/.test(x.story)).length;
  const stOther=[];for(const g of ['folk','blues','rock']){await make(g);stOther.push(await H(()=>window.GuitarLabSimpleFills.events().filter(e=>e.pedalSteel).length))}
  ok(stY.length>=1&&stOk===stY.length&&stOther.every(n=>n===0),`Country: ${stY.length}/12 fills have a pedal-steel bend (a G- or B-string note bent into a chord tone under a note held on the string above), in the tab and the story (${stOk}/${stY.length}); folk, blues and rock have none (${stOther.join(', ')})`);
  // the pop hook, twice (21 Dec 2026, S3): a pop fill that opens with its hook plays it again with the same notes and rhythm,
  // then goes on to land; the story says so. Since 27 Dec 2026 blues and rock may say a short lick twice the same way; soul and folk never do
  const twiceOf=()=>{const S=window.GuitarLabSimpleFills,cf=(S.current()||{}).config||{};if(!(cf.vocab&&cf.vocab.twice))return null;
   const ev=S.events().filter(e=>e.melodyIndex!=null),L=cf.motif.trim().split(/\s+/).length/2,m=ev.map(e=>e.notes.find(n=>n.role==='melody').m),b=ev.map(e=>e.beat);
   const same=m.slice(0,L).join()===m.slice(L,2*L).join(),rh=[...Array(L-1).keys()].every(i=>Math.abs((b[i+1]-b[i])-(b[L+i+1]-b[L+i]))<.03);
   return {L,same,rh,more:ev.length>2*L,story:/twice/.test((document.querySelector('.sfStoryLine')||{}).textContent||'')}};
  const hk=[];for(let i=0;i<16;i++){await make('pop');hk.push(await H(()=>{const S=window.GuitarLabSimpleFills,cf=(S.current()||{}).config||{};if(!(cf.vocab&&cf.vocab.twice))return null;
   const ev=S.events().filter(e=>e.melodyIndex!=null),L=cf.motif.trim().split(/\s+/).length/2,m=ev.map(e=>e.notes.find(n=>n.role==='melody').m),b=ev.map(e=>e.beat);
   const same=m.slice(0,L).join()===m.slice(L,2*L).join(),rh=[...Array(L-1).keys()].every(i=>Math.abs((b[i+1]-b[i])-(b[L+i+1]-b[L+i]))<.03);
   return {L,same,rh,more:ev.length>2*L,story:/played twice/.test((document.querySelector('.sfStoryLine')||{}).textContent||'')}}))}
  const hkY=hk.filter(Boolean),hkOk=hkY.filter(x=>x.same&&x.rh&&x.more&&x.story).length;
  const bl=[];for(let i=0;i<12;i++){await make(i%2?'rock':'blues');bl.push(await H(twiceOf))}
  const blY=bl.filter(Boolean),blOk=blY.filter(x=>x.same&&x.rh&&x.more&&x.story).length;
  const hkOther=[];for(const g of ['soul','folk','soul','folk']){await make(g);hkOther.push(await H(()=>{const cf=(window.GuitarLabSimpleFills.current()||{}).config||{};return !!(cf.vocab&&cf.vocab.twice)}))}
  ok(hkY.length>=1&&hkOk===hkY.length&&blOk===blY.length&&!hkOther.some(Boolean),`Pop: ${hkY.length}/16 fills play their hook twice, same notes and rhythm, then land (${hkOk}/${hkY.length}, named in the story); blues / rock: ${blY.length}/12 say a lick twice the same way (${blOk}/${blY.length}); soul and folk never do`);
  // the folk bass run (28 Dec 2026): folk and country sometimes walk the bass by step into the next chord's root; it lands on that root low on the
  // neck, its last steps move the same way by 3 semitones or less, and the story names it
  const br=[];for(let i=0;i<40&&br.length<2;i++){await make(i%2?'country':'folk');const r=await H(()=>{const S=window.GuitarLabSimpleFills,cf=(S.current()||{}).config||{};if(!(cf.vocab&&cf.vocab.bass))return null;
   const E=S.ends()||{},m=S.events().filter(e=>e.melodyIndex!=null).map(e=>e.notes.find(n=>n.role==='melody').m),k=m.length,d1=m[k-1]-m[k-2],d2=m[k-2]-m[k-3];
   return {root:((m[k-1]%12)+12)%12===E.to.r,low:m[k-1]<=55,steps:Math.abs(d1)<=3&&Math.abs(d2)<=3&&d1*d2>0,story:/bass run/.test((document.querySelector('.sfStoryLine')||{}).textContent||'')}});if(r)br.push(r)}
  const brOk=br.filter(x=>x.root&&x.low&&x.steps&&x.story).length;
  ok(br.length>=1&&brOk===br.length,`Folk / country bass runs: ${br.length} found, ${brOk} land low on the next chord's root by step and are named`);
  // the jazz walking bass (30 Dec 2026): chord tones of the first chord, then a half step above or below the next chord's root, then the root, low
  const jw=[];for(let i=0;i<36&&jw.length<1;i++){await make('jazz');const r=await H(()=>{const S=window.GuitarLabSimpleFills,cf=(S.current()||{}).config||{};if(!(cf.vocab&&cf.vocab.bass))return null;
   const E=S.ends()||{},m=S.events().filter(e=>e.melodyIndex!=null).map(e=>e.notes.find(n=>n.role==='melody').m),k=m.length;
   return {root:((m[k-1]%12)+12)%12===E.to.r,low:m[k-1]<=55,half:Math.abs(m[k-1]-m[k-2])===1,steps:m.slice(-5).every((x,i,a)=>!i||Math.abs(x-a[i-1])<=5),story:/walking bass/.test((document.querySelector('.sfStoryLine')||{}).textContent||'')}});if(r)jw.push(r)}
  ok(jw.length>=1&&jw.every(x=>x.root&&x.low&&x.half&&x.steps&&x.story),`Jazz walking bass: ${jw.length} found; lands low on the next chord's root by a half step, steps within a 4th, named (${JSON.stringify(jw[0]||{})})`);
  // the bossa bass (31 Dec 2026): the first chord's root, its 5th, then a step (or a half step after an approach) into the next chord's root, low
  const bb=[];for(let i=0;i<40&&bb.length<1;i++){await make('bossa');const r=await H(()=>{const S=window.GuitarLabSimpleFills,cf=(S.current()||{}).config||{};if(!(cf.vocab&&cf.vocab.bass))return null;
   const E=S.ends()||{},m=S.events().filter(e=>e.melodyIndex!=null).map(e=>e.notes.find(n=>n.role==='melody').m),k=m.length,md=x=>((x%12)+12)%12,fr=E.from&&E.from.r;
   const r3=k>=3&&md(m[k-3])===fr&&md(m[k-2]-fr)===7&&Math.abs(m[k-1]-m[k-2])<=2,r4=k>=4&&md(m[k-4])===fr&&md(m[k-3]-fr)===7&&Math.abs(m[k-1]-m[k-2])===1;
   return {root:md(m[k-1])===E.to.r,low:m[k-1]<=55,route:r3||r4,line:m.slice(-4).join(' '),story:/bossa bass/.test((document.querySelector('.sfStoryLine')||{}).textContent||'')}});if(r)bb.push(r)}
  ok(bb.length>=1&&bb.every(x=>x.root&&x.low&&x.route&&x.story),`Bossa bass: ${bb.length} found; root, its 5th, then a step into the next chord's root, low, named (${JSON.stringify(bb[0]||{})})`);
  // the funk octave bass (1 Jan 2027): the first chord's root, its octave, ♭7 and 5, then the next chord's root, low
  const fb=[];for(let i=0;i<70&&fb.length<1;i++){await make('funk');const r=await H(()=>{const S=window.GuitarLabSimpleFills,cf=(S.current()||{}).config||{};if(!(cf.vocab&&cf.vocab.bass))return null;
   const E=S.ends()||{},m=S.events().filter(e=>e.melodyIndex!=null).map(e=>e.notes.find(n=>n.role==='melody').m),k=m.length,md=x=>((x%12)+12)%12,fr=E.from&&E.from.r;
   let at=-1;for(let j=0;j+3<k;j++)if(md(m[j])===fr&&m[j+1]===m[j]+12&&m[j+2]===m[j]+10)at=j;
   return {root:md(m[k-1])===E.to.r,low:m[k-1]<=55,octave:at>=0&&k-at<=6,line:m.slice(-6).join(' '),story:/funk octave bass/.test((document.querySelector('.sfStoryLine')||{}).textContent||'')}});if(r)fb.push(r)}
  ok(fb.length>=1&&fb.every(x=>x.root&&x.low&&x.octave&&x.story),`Funk octave bass: ${fb.length} found; root, octave, ♭7, then into the next chord's root, low, named (${JSON.stringify(fb[0]||{})})`);
  // the soul walk-up (1 Jan 2027): the first chord's root, up its chord, then by half steps into the next chord's root, low
  const sw=[];for(let i=0;i<90&&sw.length<1;i++){await make('soul');const r=await H(()=>{const S=window.GuitarLabSimpleFills,cf=(S.current()||{}).config||{};if(!(cf.vocab&&cf.vocab.bass))return null;
   const E=S.ends()||{},m=S.events().filter(e=>e.melodyIndex!=null).map(e=>e.notes.find(n=>n.role==='melody').m),k=m.length,md=x=>((x%12)+12)%12,fr=E.from&&E.from.r;
   let up=false;for(let j=Math.max(0,k-7);j+3<k;j++)if(md(m[j])===fr&&[3,4].includes(m[j+1]-m[j])&&m[k-1]-m[k-2]===1&&m.slice(j).every((x,i,a)=>!i||x>a[i-1]))up=true;
   return {root:md(m[k-1])===E.to.r,low:m[k-1]<=55,up,line:m.slice(-6).join(' '),story:/soul walk-up/.test((document.querySelector('.sfStoryLine')||{}).textContent||'')}});if(r)sw.push(r)}
  ok(sw.length>=1&&sw.every(x=>x.root&&x.low&&x.up&&x.story),`Soul walk-up: ${sw.length} found; root, up its chord, half steps into the next chord's root, low, named (${JSON.stringify(sw[0]||{})})`);
  // the blues repeated-note call (2 Jan 2027): the fill opens with the 1 said three times, then ♭7 and 5, exactly
  const rc=[];for(let i=0;i<90&&rc.length<1;i++){await make('blues');const r=await H(()=>{const S=window.GuitarLabSimpleFills,cf=(S.current()||{}).config||{},v=cf.vocab||{};if(!/repeated-note call/.test(v.name||''))return null;
   const E=S.ends()||{},m=S.events().filter(e=>e.melodyIndex!=null).map(e=>e.notes.find(n=>n.role==='melody').m),md=x=>((x%12)+12)%12;
   return {exact:m[0]===m[1]&&m[1]===m[2]&&m[3]===m[0]-2&&m[4]===m[0]-5,root:md(m[0])===E.from.r,line:m.slice(0,6).join(' '),story:/repeated-note call/.test((document.getElementById('sfStory')||{}).textContent||'')}});if(r)rc.push(r)}
  ok(rc.length>=1&&rc.every(x=>x.exact&&x.root&&x.story),`Blues repeated-note call: ${rc.length} found; the 1 three times, then ♭7 and 5, named (${JSON.stringify(rc[0]||{})})`);
  // a short fill skips the octave echo, and a bass run never replaces a fill that names bends, slides or hammer-ons (31 Dec 2026, fills audit)
  const ech=[],bbad=[];let ec=0;for(let i=0;i<40;i++){await make(['folk','pop','blues','country','cinematic'][i%5]);const r=await H(()=>{const S=window.GuitarLabSimpleFills,cur=S.current()||{},st=(S.last()||{}).settings||{},v=(cur.config||{}).vocab||{};
   return {form:cur.formId||cur.form,count:Number(st.count),tech:st.tech,bass:!!v.bass}});if(r.form==='echo'){ec++;if(r.count<9)ech.push(r)}if(r.bass&&['bends','bl','slides','legato'].includes(r.tech))bbad.push(r)}
  ok(!ech.length&&!bbad.length,`Short fills skip the octave echo (${ec} echo fills, ${ech.length} under 9 notes) and bass runs keep to techniques they can play (${bbad.length} over bends / slides / hammer-ons)`);
  // at Hard a big leap is answered, not continued (3 Jan 2027 recheck: rock, folk, dreamy and pop dropped an octave before the landing and stepped on
  // down, 71 59 57, or leapt a 9th after a hook said twice): no melody leap over a 5th followed by a move the same way; bass lines aside
  await H(()=>document.querySelector('#sfLevel [data-v="hard"]').click());await p.waitForTimeout(300);
  const ro=[];let rlp=0;for(let i=0;i<60;i++){await make(['rock','folk','dreamy','pop'][i%4]);const r=await H(()=>{const S=window.GuitarLabSimpleFills,v=((S.current()||{}).config||{}).vocab||{};if(v.bass)return null;
   const m=S.events().filter(e=>e.melodyIndex!=null&&e.section!=='ghost').map(e=>(e.notes.find(n=>n.role==='melody')||{}).m).filter(x=>x!=null);
   for(let j=2;j<m.length;j++){const d=m[j-1]-m[j-2],d2=m[j]-m[j-1];if(Math.abs(d)>7&&d2&&Math.sign(d2)===Math.sign(d))return m.join(' ')}return ''});if(r!=null){rlp++;if(r)ro.push(r)}}
  await H(()=>document.querySelector('#sfLevel [data-v="medium"]').click());await p.waitForTimeout(300);
  ok(rlp>=40&&ro.length<=1,`Hard fills answer a big leap: ${ro.length} of ${rlp} keep going the same way after a leap over a 5th (${ro.slice(0,2).join(' | ')})`);
  // notes that speak (21 Dec 2026, fills audit): swing never leaves a 1/12-beat flam after an off-beat 8th, and the gate never cuts a
  // note below min(.85 of its slot, .19 beat) — funk 16ths were ~65 ms
  const spk=[];for(const g of ['jazz','jazz','jazz','jazz','jazz','jazz','funk','funk','funk','funk','funk','funk']){await make(g);spk.push(await H(()=>{const ev=window.GuitarLabSimpleFills.events().filter(e=>e.melodyIndex!=null&&e.section!=='ghost').sort((a,b)=>a.beat-b.beat);
   let io=9,cut=0;for(let i=0;i+1<ev.length;i++){const d=ev[i+1].beat-ev[i].beat;io=Math.min(io,d);if(ev[i].duration<Math.min(d*.85,.19)-.01)cut++}return {io:+io.toFixed(3),cut}}))}
  ok(spk.every(x=>x.io>=.2&&!x.cut),'Jazz and funk: no flams after a swung 8th and no note cut too short to speak (shortest gaps '+[...new Set(spk.map(x=>x.io))].join(', ')+'; cut '+spk.reduce((t,x)=>t+x.cut,0)+')');
  // Dark & cinematic (16 Dec 2026): the same scale fit ('auto' = the key's own scale)
  const cn=[];for(let i=0;i<8;i++){await make('cinematic');cn.push(await H(()=>{const S=window.GuitarLabSimpleFills,L=S.last(),E=S.ends(),c=S.current(),cf=c.config||{},SS=window.GuitarLabComposer.scaleSteps,st=SS[cf.palette]||SS[/minor/.test(L.story.key)?'minor':'major'],m=x=>((x%12)+12)%12;
   const sc=new Set(st.map(d=>m((cf.scaleRootPc??cf.key)+d)));return {move:L.story.from+' → '+L.story.to,scale:c.scaleName,holds:[...E.from.pcs,...E.to.pcs].every(x=>sc.has(m(x)))}}))}
  const cnH=cn.filter(x=>x.holds).length;ok(cnH>=7,`Dark & cinematic: the scale holds every note of both chords in ${cnH}/8 (${cn.filter(x=>!x.holds).concat(cn).slice(0,2).map(x=>x.move+' · '+x.scale).join('; ')})`);
  const wide=all.filter(s=>s.span>5&&!s.slide).length;ok(wide<=1,`and one hand can play them: ${wide}/${all.length} stretch over more than 5 frets without a slide`);
  const folk=[];for(let i=0;i<N;i++)folk.push(await make('folk'));ok(folk.every(s=>!s.ds),`folk keeps its thumb bass under a single line (${folk.filter(s=>s.bass).length}/${N} with bass, 0 double-stops)`);
  // As the genre plays brings them back
  await H(()=>document.querySelector('#sfStacks [data-v="genre"]').click());await p.waitForTimeout(300);
  const soul=[];for(let i=0;i<6;i++)soul.push(await make('soul'));ok(soul.filter(s=>s.ds).length>=2,`As the genre plays: soul uses double-stops again (${soul.filter(s=>s.ds).length}/6)`);
  await H(()=>document.querySelector('#sfStacks [data-v="few"]').click());await p.waitForTimeout(300);
  ok(await H(()=>JSON.parse(localStorage.getItem('guitarlab-fill-simple-v1')).stacks)==='few',`${nm}: the choice is saved (A few double-stops)`);
  await p.reload();await p.waitForTimeout(1500);await H(()=>document.querySelector('#lab nav button[data-tab=transLab]').click());await p.waitForTimeout(1200);
  ok(await H(()=>document.querySelector('#sfStacks [aria-pressed="true"]').textContent)==='A few double-stops',`${nm}: still chosen after reloading`);
  // Detailed: the same choice beside Randomize all
  await H(()=>document.querySelector('[data-sf-view="detailed"]').click());await p.waitForTimeout(500);
  ok(await H(()=>document.querySelector('#mfStacks [aria-pressed="true"]')?.textContent)==='A few double-stops',`${nm}: Detailed shows the same choice beside Randomize all`);
  await H(()=>document.querySelector('#mfStacks [data-stacks="single"]').click());await p.waitForTimeout(200);
  ok(await H(()=>JSON.parse(localStorage.getItem('guitarlab-fill-simple-v1')).stacks)==='single'&&await H(()=>document.querySelector('#mfStacks [aria-pressed="true"]').textContent)==='Single notes',`${nm}: picking Single notes there changes it everywhere`);
  let rds=0,rn=0;for(let i=0;i<8;i++){await H(()=>document.getElementById('mfRandomize').click());for(let k=0;k<40;k++){await p.waitForTimeout(150);if(!await H(()=>document.getElementById('mfRandomize').disabled))break}
   const ev=await H(()=>window.GuitarLabSimpleFills.events());if(!ev.length)continue;rn++;if(ev.some(e=>(e.notes||[]).filter(n=>n.role!=='bass'&&n.role!=='ghost').length>=2))rds++}
  ok(rn>=6&&rds===0,`Randomize all with Single notes: no double-stops in ${rn} fills (${rds})`);
  // ✦ Generate fill in Detailed with an octaves texture left in the form (6 Dec: his e7 shell → e7 shell fill still came out in octaves)
  const dsNow=()=>H(()=>({ds:window.GuitarLabSimpleFills.events().some(e=>(e.notes||[]).filter(n=>n.role!=='bass'&&n.role!=='ghost').length>=2),n:window.GuitarLabSimpleFills.events().length,tex:document.getElementById('mfTexture').value,st:document.getElementById('tsGenerateStatus').textContent,on:document.querySelector('#mfStacks [aria-pressed="true"]').textContent}));
  await H(()=>{document.getElementById('mfTexture').value='octaves'});await H(()=>document.getElementById('tsGenerate').click());await p.waitForTimeout(700);
  const g1=await dsNow();ok(g1.n&&!g1.ds&&g1.tex==='single'&&/single line/.test(g1.st),`Detailed ✦ Generate fill with an old octaves texture in the form: a single line (${g1.n} notes, Texture now ${g1.tex}): ${g1.st.slice(0,90)}`);
  await H(()=>{const t=document.getElementById('mfTexture');t.value='octaves';t.dispatchEvent(new Event('change',{bubbles:true}))});await p.waitForTimeout(200);await H(()=>document.getElementById('tsGenerate').click());await p.waitForTimeout(700);
  const g2=await dsNow();ok(g2.ds&&g2.on==='As the genre plays',`choosing Octave melody yourself switches Notes at once to ${g2.on} and you hear the octaves`);
 } else {
  const s=await make('soul');ok(!s.ds,`${nm}: a soul fill with Single notes has no double-stops`);
 }
 ok(!await H(()=>document.documentElement.scrollWidth>innerWidth+1),`${nm}: no sideways scroll`);
 await ctx.close()}
ok(!errs.length,'no errors'+(errs.length?' · '+errs.slice(0,4).join(' | '):''));
console.log(fails?'ERRORS: '+fails:'ERRORS: none');await b.close()})();
