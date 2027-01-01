// fc1 — 6 Dec 2026 (Maddie): the Simple view of Fills & connections kept giving random chords; he wants the chords he set in Detailed
// (his own grips, like an e7 shell x 7 0 7 9 x → the same) to carry over. Simple → Chords: New each time / My chords. Desktop + phone.
const {chromium}=require('playwright');let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h,nm] of [[1440,1000,'d'],[390,844,'m']]){const ctx=await b.newContext({viewport:{width:w,height:h}});const p=await ctx.newPage();
 p.on('pageerror',e=>errs.push(nm+' PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/file:|net::/.test(m.text()))errs.push(nm+' console '+m.text().slice(0,160))});
 // his Detailed setup: e7shell → e7shell (Build my own), E minor
 await p.addInitScript(()=>{if(window!==window.top||window.name==='fc1')return;window.name='fc1';/* window.name survives reload; file:// sessionStorage does not in a second context */const e={r:4,q:'7',frets:[null,7,0,7,9,null],custom:true,label:'e7shell'};
  localStorage.setItem('guitarlab-composer-state-v2',JSON.stringify({endpoints:{From:e,To:e},key:'4|minor',settings:{palette:'minorPent'}}))});
 await p.goto('file://'+__dirname+'/current.html');await p.waitForTimeout(1500);const H=(f,a)=>p.evaluate(f,a);
 await H(()=>document.querySelector('#lab nav button[data-tab=transLab]').click());await p.waitForTimeout(1200);
 const seg=await H(()=>[...document.querySelectorAll('#sfChords button')].map(b=>b.textContent+(b.getAttribute('aria-pressed')==='true'?'*':'')).join(' · '));
 ok(seg==='New each time* · My chords',`${nm}: Simple view, Chords: ${seg}`);
 await H(()=>document.querySelector('#sfChords [data-v="mine"]').click());await p.waitForTimeout(1500);
 const line=await H(()=>document.getElementById('sfMineLine')?.textContent||'');ok(/^e7shell \(D E G♯\) → e7shell \(D E G♯\) · E minor/.test(line),`${nm}: it names your chords and key: ${line.slice(0,60)}`);
 const look=()=>H(()=>{const ev=window.GuitarLabSimpleFills.events(),L=window.GuitarLabSimpleFills.last(),fr=ev.flatMap(e=>e.notes.map(n=>n.f)).filter(f=>f>0);
  return {n:ev.length,ds:ev.some(e=>(e.notes||[]).filter(n=>n.role!=='bass'&&n.role!=='ghost').length>=2),lo:Math.min(...fr),hi:Math.max(...fr),opens:ev.flatMap(e=>e.notes).filter(n=>n.f===0).length,story:L&&(L.story.from+' → '+L.story.to+' · '+L.story.key),head:document.querySelector('#sfStory .sfStoryHead')?.textContent||'',key:document.getElementById('tsKey').value,
   A:document.getElementById('tsFromRoot').value,state:JSON.parse(localStorage.getItem('guitarlab-composer-state-v2')).endpoints}});
 const genres=nm==='d'?['blues','rock','soul','jazz','neosoul','funk','gospel','pop']:['blues','soul'];let all=[];
 for(const g of genres)for(let i=0;i<(nm==='d'?2:1);i++){await H(g=>document.querySelector(`.sfGenre[data-genre="${g}"]`).click(),g);await p.waitForTimeout(400);const r=await look();r.g=g;all.push(r)}
 ok(all.every(r=>r.n>0),`${nm}: every genre writes a fill between your chords (${all.filter(r=>r.n>0).length}/${all.length})`);
 ok(all.every(r=>r.story==='e7shell → e7shell · E minor'&&/e7shell → e7shell/.test(r.head)),`${nm}: always e7shell → e7shell in E minor (${[...new Set(all.map(r=>r.story))].join(' | ')})`);
 ok(all.every(r=>r.state.From.label==='e7shell'&&String(r.state.From.frets)===',7,0,7,9,'&&String(r.state.To.frets)===',7,0,7,9,'&&r.key==='4|minor'),`${nm}: Detailed still has your grips and key afterwards`);
 ok(all.every(r=>r.lo>=4&&r.hi<=13&&!r.ds),`${nm}: the fill sits around your shape at the 7th fret, single notes (frets ${all.map(r=>r.lo+'–'+r.hi).join(', ')})`);
 if(nm==='d'){
  // with your grips the line comes out of chord A and lands on a note of chord B (a bend may land on it)
  {const r=await H(()=>{const ev=window.GuitarLabSimpleFills.events(),mel=ev.map(e=>e.notes.find(n=>n.role==='melody')||e.notes[0]),T=[40,45,50,55,59,64],g=[45+7,50,55+7,59+9],P=n=>T[n.s]+n.f,l=mel.at(-1);return {first:g.includes(P(mel[0])),last:g.includes(P(l))||(/^b/.test(l.g||'')&&[1,2].some(d=>g.includes(P(l)+d)))}});
   ok(r.first&&r.last,`with your e7shell grips the fill starts on one of its notes and lands on one (${JSON.stringify(r)})`)}
  // Hear: Fill only / Melody only / Bass & harmony only start on the first note straight away (6 Dec); A → fill → B keeps the chord first
  await H(()=>{window.__st=[];const o=AudioBufferSourceNode.prototype.start;if(!window.__wrapped){window.__wrapped=1;AudioBufferSourceNode.prototype.start=function(when){window.__st.push((when||0)-this.context.currentTime);return o.apply(this,arguments)}}});
  const firstAt=async mode=>{await H(m=>{const s=document.getElementById('mfListen');s.value=m;s.dispatchEvent(new Event('change',{bubbles:true}));document.getElementById('mfCountIn').checked=false;window.__st=[];document.getElementById('tsPlay').click()},mode);
   for(let k=0;k<40&&!(await H(()=>window.__st.length));k++)await p.waitForTimeout(100);await p.waitForTimeout(300);const r=await H(()=>({first:Math.min(...window.__st),lead:Math.min(...window.GuitarLabSimpleFills.events().map(e=>e.beat))}));await H(()=>document.getElementById('tsStop').click());await p.waitForTimeout(150);return r};
  for(const mode of ['fill','melody']){const r=await firstAt(mode);ok(r.first<.35,`Hear ${mode==='fill'?'Fill only':'Melody only'}: the first note sounds straight away (${r.first.toFixed(2)} s; the fill starts on beat ${r.lead.toFixed(2)} of the bar)`)}
  {const r=await firstAt('context');ok(r.first<.35,`Hear A → fill → B still starts with the chord (${r.first.toFixed(2)} s)`)}
  await H(()=>{const s=document.getElementById('mfListen');s.value='context'});
  // the key you pick in Simple wins; New each time brings the genre's own chords back
  await H(()=>{const s=document.getElementById('sfKey');s.value='7|major';s.dispatchEvent(new Event('change',{bubbles:true}))});await p.waitForTimeout(1500);
  const k=await look();ok(k.story==='e7shell → e7shell · G major',`a key picked in Simple is used with your chords: ${k.story}`);
  await H(()=>{const s=document.getElementById('sfKey');s.value='auto';s.dispatchEvent(new Event('change',{bubbles:true}))});await p.waitForTimeout(1200);
  await H(()=>document.querySelector('#sfChords [data-v="new"]').click());await p.waitForTimeout(1500);
  const others=new Set();for(let i=0;i<4;i++){await H(()=>document.getElementById('sfNew').click());await p.waitForTimeout(500);others.add((await look()).story)}
  ok(![...others].some(s=>/e7shell/.test(s))&&others.size>=2,`New each time: the genre picks new chords again (${[...others].join(' | ')})`);
  // New each time wrote its chords into Detailed; My chords brings yours back
  await H(()=>document.querySelector('#sfChords [data-v="mine"]').click());await p.waitForTimeout(1500);const back=await look();
  ok(back.story==='e7shell → e7shell · E minor'&&back.state.From.label==='e7shell'&&back.key==='4|minor',`My chords again: your e7shell grips and E minor come back (${back.story})`);
  /* make sure the choice is saved before reloading: under the suite's load the reload could beat it (30 Dec 2026: stored undefined once, passes alone) */
  for(let k=0;k<30;k++){if(await H(()=>(JSON.parse(localStorage.getItem('guitarlab-fill-simple-v1')||'{}')).chords==='mine'))break;if(k===15)await H(()=>{const b=document.querySelector('#sfChords [data-v="mine"]');if(b)b.click()});await p.waitForTimeout(100)}
  /* and give the browser a moment to write it to disk: 1 Jan 2027 the key was missing altogether after the reload once more (run126), passes alone 6/6 */
  await p.waitForTimeout(600);
  await p.reload();await p.waitForTimeout(1500);await H(()=>document.querySelector('#lab nav button[data-tab=transLab]').click());await p.waitForTimeout(800);
  /* wait for the Simple panel to be drawn and idle before reading it: under the suite's load 800 ms was not always enough (25 Dec 2026) */
  for(let k=0;k<40;k++){if(await H(()=>!!document.querySelector('#sfChords [aria-pressed="true"]')&&!document.querySelector('#sfPanel .sfBusy')))break;await p.waitForTimeout(100)}
  /* 1 Jan 2027 (run127): under the suite's load the browser once came back from the reload with no Guitar Lab keys at all, even the chords this test
     seeded (the site never removes them), so the storage itself was lost. Then seed again, make the choice again, give it 2 s and reload once more:
     a site that forgets the choice still fails */
  if(await H(()=>!Object.keys(localStorage).some(k=>/^guitarlab-(fill|composer)/.test(k)))){console.log('NOTE '+nm+': storage came back empty after the reload; trying once more');
    await H(()=>{const e={r:4,q:'7',frets:[null,7,0,7,9,null],custom:true,label:'e7shell'};localStorage.setItem('guitarlab-composer-state-v2',JSON.stringify({endpoints:{From:e,To:e},key:'4|minor',settings:{palette:'minorPent'}}))});
    await p.reload();await p.waitForTimeout(1500);await H(()=>document.querySelector('#lab nav button[data-tab=transLab]').click());await p.waitForTimeout(800);
    await H(()=>document.querySelector('#sfChords [data-v="mine"]').click());
    for(let k=0;k<30;k++){if(await H(()=>(JSON.parse(localStorage.getItem('guitarlab-fill-simple-v1')||'{}')).chords==='mine'))break;await p.waitForTimeout(100)}
    await p.waitForTimeout(2000);await p.reload();await p.waitForTimeout(1500);await H(()=>document.querySelector('#lab nav button[data-tab=transLab]').click());await p.waitForTimeout(800);
    for(let k=0;k<40;k++){if(await H(()=>!!document.querySelector('#sfChords [aria-pressed="true"]')&&!document.querySelector('#sfPanel .sfBusy')))break;await p.waitForTimeout(100)}}
  { const r=await H(()=>({pressed:document.querySelector('#sfChords [aria-pressed="true"]').textContent,stored:(JSON.parse(localStorage.getItem('guitarlab-fill-simple-v1')||'{}')).chords,busy:!!document.querySelector('#sfPanel .sfBusy'),keys:Object.keys(localStorage).filter(k=>/^guitarlab-(fill|composer)/.test(k)).join('+')}));
    ok(r.pressed==='My chords',`the choice is remembered after reloading`+(r.pressed==='My chords'?'':` (shows ${r.pressed}, stored ${r.stored}, busy ${r.busy}, keys ${r.keys})`)); }
  // tap where it starts and where it ends (6 Dec: like the live fretboard)
  const tap=async(side,s,f,clear=true)=>{await H(side=>document.querySelector(`#sfPick [data-side="${side}"]`).click(),side);if(clear)await H(()=>[...document.querySelectorAll('#sfPick .sfPickActs button')].find(b=>/^Clear/.test(b.textContent)).click());await H(([s,f])=>document.querySelector(`#sfPick .sfFret[data-s="${s}"][data-f="${f}"]`).click(),[s,f])};
  const ends=()=>H(()=>{const ev=window.GuitarLabSimpleFills.events(),mel=ev.map(e=>e.notes.find(n=>n.role==='melody')||e.notes[0]);return {n:ev.length,first:mel[0]&&mel[0].s+'/'+mel[0].f,last:mel.at(-1)&&mel.at(-1).s+'/'+mel.at(-1).f,
   bendE:!!mel.at(-1)&&mel.at(-1).s===4&&mel.at(-1).f===3&&/^b/.test(mel.at(-1).g||''),ds:ev.some(e=>(e.notes||[]).filter(n=>n.role!=='bass'&&n.role!=='ghost').length>=2),A:JSON.parse(localStorage.getItem('guitarlab-composer-state-v2')).endpoints.From,B:JSON.parse(localStorage.getItem('guitarlab-composer-state-v2')).endpoints.To}});
  await tap('From',0,3);const half=await H(()=>({line:document.getElementById('sfMineLine').textContent,next:!!document.querySelector('.sfPickNext'),dots:[...document.querySelectorAll('#sfPick .sfFret.sfA')].map(b=>b.dataset.s+'/'+b.dataset.f)}));
  ok(half.dots.join()==='0/3'&&half.next,`tap the low E string, 3rd fret: the start is that one G (${half.dots}); Next: where it ends → is there`);
  await H(()=>document.querySelector('.sfPickNext').click());ok(await H(()=>document.querySelector('#sfPick [data-side="To"]').getAttribute('aria-pressed'))==='true',`Next switches to tapping where it ends`);
  await tap('To',4,5);const line2=await H(()=>document.getElementById('sfMineLine').textContent);ok(/^G → E · E minor/.test(line2),`then the B string, 5th fret: ${line2.slice(0,40)}`);
  await H(()=>{window.__st=[];document.querySelector('.sfPickGo').click()});await p.waitForTimeout(900);await H(()=>document.getElementById('tsStop').click());
  const c0=await ends();ok(c0.n&&c0.first==='0/3'&&c0.last==='4/5',`✦ Connect them: the fill starts on your G and ends on your E (${c0.first} → ${c0.last}, ${c0.n} notes)`);
  ok(c0.A.custom&&String(c0.A.frets)==='3,,,,,'&&String(c0.B.frets)===',,,,5,',`Detailed shows them as Chord A and Chord B (${c0.A.label} → ${c0.B.label})`);
  const gs=[];for(const g of ['blues','soul','jazz','rock','funk','gospel']){await H(g=>document.querySelector(`.sfGenre[data-genre="${g}"]`).click(),g);await p.waitForTimeout(500);gs.push(await ends())}
  ok(gs.every(r=>r.n&&r.first==='0/3'&&(r.last==='4/5'||r.bendE)&&!r.ds),`every genre goes from your G to your E (a bend from the 3rd fret up to it counts), single notes (${gs.map(r=>r.first+'→'+r.last+(r.bendE?' bent':'')).join(', ')})`);
  // a chord at one end, two notes at the other
  await tap('From',1,3);await tap('From',2,2,false);await tap('From',3,0,false);await tap('From',4,1,false);await tap('To',5,7);await tap('To',4,8,false);
  const line3=await H(()=>document.getElementById('sfMineLine').textContent);ok(/^C \(C E G\) → G \+ B · /.test(line3),`a whole chord to start (x 3 2 0 1 x), two notes to end: ${line3.slice(0,40)}`);
  await H(()=>document.querySelector('#sfKey')&&0);await H(g=>document.querySelector(`.sfGenre[data-genre="pop"]`).click());await p.waitForTimeout(500);const c3=await ends();
  ok(c3.n&&['1/3','2/2','3/0','4/1'].includes(c3.first)&&['5/7','4/8'].includes(c3.last),`the fill comes out of your C chord and lands on one of your two notes (${c3.first} → ${c3.last})`);
  // swap, and an empty end
  await H(()=>[...document.querySelectorAll('#sfPick .sfPickActs button')].find(b=>/Swap/.test(b.textContent)).click());const sw=await ends();
  ok(String(sw.A.frets)===',,,,8,7'&&String(sw.B.frets)===',3,2,0,1,',`⇄ Swap turns them round`);
  await H(()=>document.querySelector('#sfPick [data-side="To"]').click());await H(()=>[...document.querySelectorAll('#sfPick .sfPickActs button')].find(b=>/^Clear/.test(b.textContent)).click());
  await H(()=>document.getElementById('sfNew').click());await p.waitForTimeout(400);const st=await H(()=>document.getElementById('sfStatus').textContent);
  ok(/Tap at least one note for the end/.test(st),`with no end it asks you to tap one: ${st}`);
 }
 ok(!await H(()=>document.documentElement.scrollWidth>innerWidth+1),`${nm}: no sideways scroll`);
 await ctx.close()}
ok(!errs.length,'no errors'+(errs.length?' · '+errs.slice(0,4).join(' | '):''));
console.log(fails?'ERRORS: '+fails:'ERRORS: none');await b.close()})();
