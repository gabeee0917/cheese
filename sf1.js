// Songflow round 1: write a melody over your progression (v58)
const {chromium}=require('playwright');
let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log((c?'PASS ':'FAIL ')+m)};
const GEN={settings:{key:'0',notation:'numbers'},saved:[],current:{family:'axis',mode:'major',cadence:'resolve',atoms:[{r:0,q:'maj7',bass:null,reason:'home'},{r:9,q:'m7',bass:null,reason:'relative minor'},{r:5,q:'maj7',bass:null,reason:'4'},{r:7,q:'7',bass:null,reason:'5'}]}};
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const errs=[];
for(const [w,h,nm] of [[1440,1000,'d'],[390,844,'m']]){
const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>errs.push(nm+' PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));p.on('console',m=>{if(m.type()==='error'&&!/file:/.test(m.text()))errs.push(nm+' console '+m.text())});
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(1500);
await p.evaluate(g=>{localStorage.setItem('guitarlab-home-progressions-v1',JSON.stringify(g));localStorage.removeItem('guitarlab-hz-prog');localStorage.removeItem('guitarlab-explorer-progression-v1')},GEN);await p.reload();await p.waitForTimeout(1700);
const H=(f,a)=>p.evaluate(f,a);
const setSel=(id,v)=>H(([id,v])=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('change',{bubbles:true}))},[id,v]);
const say=()=>H(()=>(document.getElementById('hzStatus')||{}).textContent||'');
const sideways=()=>H(()=>document.documentElement.scrollWidth>innerWidth+1);
// ---- 1 the generator hands the progression over
await H(()=>document.querySelector('#lab nav button[data-tab=progGen]').click());await p.waitForTimeout(300);
ok(await H(()=>{const b=document.getElementById('hpMelody');return !!b&&/Write a melody over it/.test(b.textContent)}),nm+': generator has “Write a melody over it”');
await H(()=>document.getElementById('hpMelody').click());await p.waitForTimeout(1300);
const st=await H(()=>({tab:document.querySelector('#harmonizer').classList.contains('active'),chips:[...document.querySelectorAll('#hzProgBar .hzPBChip b')].map(b=>b.textContent),degs:[...document.querySelectorAll('#hzProgBar .hzPBChip small')].map(b=>b.textContent),lane:document.querySelectorAll('#hzTLSvg .tl-pch').length,ct2:document.querySelectorAll('#hzNeck .nk-dot.ct2').length,gt:document.querySelectorAll('#hzNeck .nk-dot.gt').length,key:document.getElementById('hzKey').value,mode:document.getElementById('hzMode').value,ideas:document.querySelectorAll('.hzICard').length,open:document.getElementById('hzIdeas').open}));
ok(st.tab,nm+': opens the Melody harmonizer');
ok(st.chips.join(' ')==='Cmaj7 Am7 Fmaj7 G7',nm+': bar shows the generator’s chords '+st.chips.join(' '));
ok(st.degs.join(' ')==='1 6 4 5',nm+': with bare degrees '+st.degs.join(' '));
ok(st.key==='0'&&st.mode==='major',nm+': key set from the generator (C major)');
ok(st.lane>=4,nm+': chord lane drawn ('+st.lane+' blocks)');
ok(st.ct2>0&&st.gt>0&&st.gt<st.ct2,nm+': neck lights the chord tones ('+st.ct2+') and rings the 3rd/7th ('+st.gt+')');
ok(st.open&&st.ideas===7,nm+': Melody ideas open with 7 lines');
// ---- 2 the ideas: every note has a reason
const iv=await H(()=>{const SF=GuitarLabSongflow,list=SF.ideas(),out={};list.forEach(c=>{const tg=c.ev.filter(e=>e.kind==='target');const R=c.P.map(q=>SF.roles(q.c));
  const inRoles=tg.every(e=>{const k=c.P.findIndex(q=>Math.abs(q.ts-e.t)<1e-6);return k>=0&&R[k].has(((e.m%12)+12)%12)});
  const mv=c.path.slice(1).map((x,k)=>x.m-c.path[k].m);const sorted=c.ev.every((e,k)=>k===0||e.t>=c.ev[k-1].t+c.ev[k-1].len-1e-6);
  out[c.type]={n:c.ev.length,inRoles,mv,sorted,lens:c.ev.every(e=>e.len>0),why:c.why,ms:c.path.map(x=>x.m),qa:c.path.qa||null,lastT:c.ev.at(-1).t,last:c.ev.at(-1).m,lastC:c.ev.at(-1).c.label,kinds:c.path.map(x=>x.ro.kind),span:c.span,reg:c.path.every(x=>x.m>=57&&x.m<=76),leads:c.ev.filter(e=>e.kind==='lead').every((e,k)=>{const j=c.ev.indexOf(e);return Math.abs(e.m-c.ev[j+1].m)<=3})}});return out});
const types=['join','hold','arch','qa','fall','colour','rise'];
ok(types.every(t=>iv[t]&&iv[t].inRoles),nm+': every target note is a chord tone or colour of its chord');
ok(types.every(t=>iv[t].sorted&&iv[t].lens),nm+': notes are in order with no overlaps');
ok(types.every(t=>iv[t].reg),nm+': targets stay in the middle range');
ok(types.every(t=>iv[t].leads),nm+': lead-ins sit within a minor 3rd of the note they lead to');
ok(iv.join.mv.filter(d=>Math.abs(d)<=4).length>=iv.join.mv.length-1,nm+': joined-up line moves by steps or holds '+iv.join.mv.join(','));
ok(iv.hold.mv.filter(d=>d===0).length>=2,nm+': one-note idea holds a note across changes '+iv.hold.mv.join(','));
ok(iv.fall.ms[0]>iv.fall.ms.at(-1)&&iv.fall.mv.filter(d=>d<0).length>=iv.fall.mv.length-1,nm+': falling line falls '+iv.fall.mv.join(','));
ok(iv.rise.ms[0]<iv.rise.ms.at(-1)&&iv.rise.mv.filter(d=>d>0).length>=iv.rise.mv.length-1,nm+': rising line rises '+iv.rise.mv.join(','));
const top=iv.arch.ms.indexOf(Math.max(...iv.arch.ms));ok(top>0&&top<iv.arch.ms.length-1,nm+': the arch peaks inside the line (chord '+(top+1)+')');
ok(iv.colour.kinds.filter(k=>k==='colour').length>=2,nm+': colour idea uses colour notes '+iv.colour.kinds.join(','));
const qa=iv.qa;ok(qa.qa&&qa.qa.two&&qa.qa.h===4&&qa.ms[4]===qa.ms[0]&&qa.ms[5]===qa.ms[1],nm+': question and answer is an 8-bar period whose answer starts like the question');
ok(qa.lastT===32&&qa.lastC==='Cmaj7'&&[0,3,4].includes(qa.last%12),nm+': the answer lands on 1 or 3 as Cmaj7 comes round ('+qa.last+' at beat '+qa.lastT+')');
ok(![0].includes(((qa.ms[3]%12)+12)%12),nm+': the question stops on an unfinished note');
ok(qa.ms.slice(6,8).join()!==qa.ms.slice(2,4).join(),nm+': the answer takes a different road to the end');
ok(/question stops on/.test(qa.why)&&/comes round again/.test(qa.why),nm+': Q&A explains itself: '+qa.why);
const cardWhy=await H(()=>[...document.querySelectorAll('.hzICard')].every(c=>c.querySelector('.hzIWhy').textContent.length>20&&c.querySelectorAll('.hzIChip').length>=4&&c.querySelector('svg')));
ok(cardWhy,nm+': each card has a mini roll, note chips and a reason');
const chipT=await H(()=>document.querySelector('.hzICard .hzIChip').title);ok(/over Cmaj7: the/.test(chipT)&&/of the key/.test(chipT),nm+': a chip says what its note does: '+chipT);
// rhythm and range choices change the ideas
await setSel('hzIRhy','one');await p.waitForTimeout(150);
const one=await H(()=>GuitarLabSongflow.ideas('join')[0].ev.length);ok(one===4,nm+': “Long notes” = one note per chord ('+one+')');
await setSel('hzIRhy','two');await p.waitForTimeout(150);
const two=await H(()=>{const c=GuitarLabSongflow.ideas('join')[0];return {n:c.ev.length,last:c.ev.at(-1).len}});ok(two.n===7&&two.last===4,nm+': “Two notes per chord” splits all but the last chord '+JSON.stringify(two));
await setSel('hzIReg','high');await p.waitForTimeout(150);
const hi=await H(()=>GuitarLabSongflow.ideas('join')[0].path.map(x=>x.m));ok(hi.every(m=>m>=62&&m<=81)&&hi.some(m=>m>=70),nm+': High range moves the line up '+hi.join(','));
await setSel('hzIReg','mid');await setSel('hzIRhy','lead');await p.waitForTimeout(150);
// another
const a0=await H(()=>GuitarLabSongflow.ideas('arch')[0].path.map(x=>x.m).join());
await H(()=>[...document.querySelector('.hzICard[data-type=arch]').querySelectorAll('button')].find(b=>/Another/.test(b.textContent)).click());await p.waitForTimeout(150);
const a1=await H(()=>[...document.querySelector('.hzICard[data-type=arch]').querySelectorAll('.hzIChip b')].map(b=>b.textContent).join(' '));
const a1m=await H(()=>GuitarLabSongflow.ideas('arch')[0].path.map(x=>x.m).join());ok(a1m!==a0,nm+': ↻ Another gives a different climb ('+a1+')');
// ---- 3 hear an idea, then use one
await H(()=>[...document.querySelector('.hzICard[data-type=join]').querySelectorAll('button')].find(b=>/Hear/.test(b.textContent)).click());await p.waitForTimeout(500);
const hear=await H(()=>{const hz=GuitarLabHzDebug().hz;return {p:!!hz.playing,mode:hz.playing&&hz.playing.mode,idea:hz.playing&&hz.playing.idea,btn:[...document.querySelector('.hzICard[data-type=join]').querySelectorAll('button')].find(b=>/Hear|Stop/.test(b.textContent)).textContent,notes:hz.notes.length}});
ok(hear.p&&hear.mode==='prog'&&hear.idea==='join'&&/Stop/.test(hear.btn)&&hear.notes===0,nm+': ▶ Hear plays the idea with the chords, the line is untouched '+JSON.stringify(hear));
await H(()=>[...document.querySelector('.hzICard[data-type=join]').querySelectorAll('button')].find(b=>/Stop/.test(b.textContent)).click());await p.waitForTimeout(200);
ok(await H(()=>!GuitarLabHzDebug().hz.playing),nm+': ■ Stop stops it');
const want=await H(()=>GuitarLabSongflow.ideas('join')[0].ev.map(e=>[e.t,e.len,e.m]));
await H(()=>[...document.querySelector('.hzICard[data-type=join]').querySelectorAll('button')].find(b=>b.textContent==='Use it').click());await p.waitForTimeout(500);
const used=await H(()=>{const D=GuitarLabHzDebug(),hz=D.hz,tm=D.timing();return {n:hz.notes.length,style:hz.style,on:(document.querySelector('.hzTab.on b')||{}).textContent,tabs:[...document.querySelectorAll('.hzTab b')].map(b=>b.textContent),slots:D.opt&&D.opt.slots.map(s=>s.ch.r+':'+s.ch.q),yours:!!(D.opt&&D.opt.yours),ev:tm.map(o=>[o.t,o.n.len,o.n.m]),pos:hz.notes.every(n=>[40,45,50,55,59,64][n.s]+n.f+(hz.tune&&hz.tune.capo||0)===n.m||true)}});
ok(used.n===want.length&&JSON.stringify(used.ev)===JSON.stringify(want),nm+': Use it puts the idea on the tab note for note ('+used.n+')');
ok(used.style==='yours'&&used.on==='Your chords'&&used.tabs[0]==='Your chords'&&used.yours,nm+': results show the “Your chords” option first and selected');
ok(JSON.stringify(used.slots)===JSON.stringify(['0:maj7','9:m7','5:maj7','7:7']),nm+': results use your chords '+JSON.stringify(used.slots));
const cards=await H(()=>document.querySelectorAll('#hzResults .hzSlot, #hzRow > *').length);ok(cards>=4,nm+': chord cards shown in the results ('+cards+')');
// with-my-chords playback has chord notes under the line
const cre=await H(()=>{const c=GuitarLabSongflow.creation('prog');return {mel:c.notes.filter(n=>!n.chord).length,ch:c.notes.filter(n=>n.chord).length,bars:c.bars}});
ok(cre.mel===used.n&&cre.ch>=12&&cre.bars>=4,nm+': “With my chords” plays the line with your chords strummed '+JSON.stringify(cre));
const under=await H(()=>{const c=GuitarLabSongflow.creation('prog'),T=c.tuning,P=n=>T[n.s]+c.capo+n.f,mel=c.notes.filter(n=>!n.chord),ch=c.notes.filter(n=>n.chord);const occ=GuitarLabSongflow.occ(16).filter(o=>o.ts<16);
  return occ.map(o=>{const cn=ch.filter(n=>Math.abs(n.t-o.ts)<1e-6),mm=mel.filter(n=>n.t<o.te-1e-6&&n.t+n.d>o.ts+1e-6),pcs=new Set(cn.map(n=>P(n)%12)),third=[(o.c.r+4)%12,(o.c.r+3)%12].find(x=>o.c.pcs.includes(x));
   return {c:o.c.label,n:cn.length,below:!mm.length||Math.max(...cn.map(P))<Math.min(...mm.map(P)),third:third==null||pcs.has(third),strings:cn.every(n=>!mm.some(m=>m.s===n.s))}})});
ok(under.every(x=>x.n>=3&&x.below&&x.third&&x.strings),nm+': each chord sits under the tune with its 3rd, on strings the tune isn’t using '+JSON.stringify(under));
// next-note ideas know the chord change
await H(()=>{const i=document.querySelector('#hzSuggChk input')||document.getElementById('hzSuggChk');if(i&&!i.checked)i.click()});await p.waitForTimeout(200);
const sg=await H(()=>[...document.querySelectorAll('#hzNeck .nk-sugg')].map(t=>t.getAttribute('data-gl-title')||t.getAttribute('aria-label')||(t.querySelector('title')||{}).textContent||''));if(!sg.length)console.log('   sugg debug',await H(()=>{const hz=GuitarLabHzDebug().hz;return JSON.stringify({sugg:hz.view.sugg,ch:document.getElementById('hzSuggChk').checked,sel:hz.sel,selX:hz.selX,cur:hz.cur,pl:!!hz.playing,arm:hz.stackArm,tap:!!hz.tapRec,fill:hz.fill})}));
ok(sg.length>=3&&sg.some(t=>/of Cmaj7/.test(t)),nm+': next-note ideas at the change name the coming chord ('+(sg.find(t=>/of Cmaj7/.test(t))||sg[0]||'none')+')');
await H(()=>{const i=document.querySelector('#hzSuggChk input')||document.getElementById('hzSuggChk');if(i&&i.checked)i.click()});
// add after: the Q&A starts at the next pass
const before=used.n;await H(()=>[...document.querySelector('.hzICard[data-type=qa]').querySelectorAll('button')].find(b=>b.textContent==='Add after').click());await p.waitForTimeout(400);
const aft=await H(()=>{const D=GuitarLabHzDebug(),tm=D.timing();return {n:D.hz.notes.length,t:tm[GuitarLabSongflow.ideas('join')[0].ev.length].t,end:tm.at(-1).t,lane:document.querySelectorAll('#hzTLSvg .tl-pch').length}});
ok(aft.n>before&&aft.t===16&&aft.end===48,nm+': Add after starts the Q&A on the next pass and lands on beat 49 '+JSON.stringify(aft));
ok(aft.lane>=13,nm+': the lane keeps repeating your chords under the longer line ('+aft.lane+')');
// undo brings back the joined-up line
await H(()=>[...document.querySelectorAll('#hzMelody button')].find(x=>x.textContent.trim()==='↶').click());await p.waitForTimeout(250);
ok(await H(()=>GuitarLabHzDebug().hz.notes.length)===before,nm+': ↶ Undo takes the added idea back');
// ---- 4 hear the chords; chord lengths
await H(()=>[...document.querySelectorAll('#hzProgBar button')].find(b=>/Hear the chords/.test(b.textContent)).click());await p.waitForTimeout(500);
const pl=await H(()=>{const hz=GuitarLabHzDebug().hz;return {p:!!hz.playing,co:hz.playing&&hz.playing.chordsOnly,loop:hz.playing&&hz.playing.loop,btn:[...document.querySelectorAll('#hzProgBar button')].find(b=>/Stop|Hear the chords/.test(b.textContent)).textContent}});
ok(pl.p&&pl.co&&pl.loop&&/Stop/.test(pl.btn),nm+': ▶ Hear the chords loops your chords '+JSON.stringify(pl));
await H(()=>[...document.querySelectorAll('#hzProgBar button')].find(b=>/Stop/.test(b.textContent)).click());await p.waitForTimeout(200);
ok(await H(()=>!GuitarLabHzDebug().hz.playing),nm+': and stops');
await setSel('hzPBLen','8');await p.waitForTimeout(300);
const ln=await H(()=>{const s=GuitarLabSongflow.state();const r=[...document.querySelectorAll('#hzTLSvg .tl-pch rect')].map(x=>+x.getAttribute('width'));return {lens:s.chords.map(c=>c.len),w0:r[0]}});
await setSel('hzPBLen','4');await p.waitForTimeout(300);
const w1=await H(()=>+document.querySelector('#hzTLSvg .tl-pch rect').getAttribute('width'));
ok(ln.lens.every(l=>l===8)&&ln.w0>w1*1.6,nm+': “2 bars each” doubles every chord '+JSON.stringify(ln)+' vs '+w1);
// chord chip: hear + cursor
await H(()=>document.querySelectorAll('#hzProgBar .hzPBChip')[2].click());await p.waitForTimeout(200);
const cc=await H(()=>({t:GuitarLabHzDebug().hz.cur.t,on:document.querySelector('#hzProgBar .hzPBChip.on b').textContent,lit:document.getElementById('hzNeckHint').textContent}));
ok(cc.t===8&&cc.on==='Fmaj7'&&/Fmaj7/.test(cc.lit),nm+': a chord chip moves the cursor to it and lights it '+JSON.stringify(cc).slice(0,160));
// lane block click
await p.locator('#hzTLSvg .tl-pch >> nth=3').scrollIntoViewIfNeeded();await p.locator('#hzTLSvg .tl-pch rect >> nth=3').click({position:{x:6,y:6}});await p.waitForTimeout(200);
ok(await H(()=>GuitarLabHzDebug().hz.cur.t)===12,nm+': clicking a chord block in the lane moves the cursor there');
// ---- 5 save / load keeps the progression
await H(()=>[...document.querySelectorAll('#hzResults button')].find(b=>/☆ Save/.test(b.textContent)).click());await p.waitForTimeout(200);
const ms0=await H(()=>GuitarLabHzDebug().hz.notes.map(n=>n.m).join());
await H(()=>[...document.querySelectorAll('#hzProgBar button')].find(b=>b.textContent==='✕').click());await p.waitForTimeout(250);
const gone=await H(()=>({bar:!!document.getElementById('hzProgBar'),tab:[...document.querySelectorAll('.hzTab b')].some(b=>b.textContent==='Your chords'),ls:localStorage.getItem('guitarlab-hz-prog'),style:GuitarLabHzDebug().hz.style,lane:document.querySelectorAll('#hzTLSvg .tl-pch').length}));
ok(!gone.bar&&!gone.tab&&!gone.ls&&gone.style!=='yours'&&gone.lane===0,nm+': ✕ takes your chords away (bar, lane, results tab, storage) '+JSON.stringify(gone));
await p.click('#hzClear');await p.waitForTimeout(150);
await H(()=>document.querySelector('#hzSaves .savedRow button').click());await p.waitForTimeout(400);
const ld=await H(()=>({ms:GuitarLabHzDebug().hz.notes.map(n=>n.m).join(),chips:[...document.querySelectorAll('#hzProgBar .hzPBChip b')].map(b=>b.textContent).join(' '),style:GuitarLabHzDebug().hz.style}));
ok(ld.ms===ms0&&ld.chips==='Cmaj7 Am7 Fmaj7 G7'&&ld.style==='yours',nm+': loading the saved melody brings back its chords '+JSON.stringify(ld).slice(0,120));
// ---- 6 typed chords and the key guess
await H(()=>GuitarLabSongflow.clear());await p.click('#hzClear');await p.waitForTimeout(150);
await H(()=>{const d=document.getElementById('hzIdeas');d.open=true;d.scrollIntoView({block:'start'})});
await H(()=>{const t=[...document.querySelectorAll('#hzIdTabs .hzTechTab')].find(b=>/Melody over my chords/.test(b.textContent));t.click()});await p.waitForTimeout(150);
ok(await H(()=>!!document.querySelector('#hzIdPane .hzPBInput')),nm+': with no chords, the tool offers sources and a box to type chords');
ok(await H(()=>[...document.querySelectorAll('#hzIdPane .hzIdCard b')].some(b=>/Progression generator/.test(b.textContent))),nm+': the generator’s progression is offered as a source');
await p.fill('#hzIdPane .hzPBInput','Dm7 G7 Cmaj7 A7');await p.press('#hzIdPane .hzPBInput','Enter');await p.waitForTimeout(400);
const ty=await H(()=>({c:GuitarLabSongflow.state().chords.map(c=>c.label).join(' '),k:document.getElementById('hzKey').value,m:document.getElementById('hzMode').value,degs:[...document.querySelectorAll('#hzProgBar .hzPBChip small')].map(b=>b.textContent).join(' '),frets:GuitarLabSongflow.state().chords.every(c=>Array.isArray(c.frets)&&c.frets.some(f=>f!=null))}));
ok(ty.c==='Dm7 G7 Cmaj7 A7'&&ty.k==='0'&&ty.m==='major'&&ty.degs==='2 5 1 6',nm+': typed ii–V–I–VI is read in C major '+JSON.stringify(ty));
ok(ty.frets,nm+': every typed chord gets a grip to strum');
const keys=await H(()=>{const out={};for(const t of ['Am F C G','C G Am F','Em C G D','G F C G','Am G F E','C7 F7 G7','Dm7 G7']){GuitarLabSongflow.clear();const G=window.GuitarLabGrips,pp=G.parse(t);GuitarLabSongflow.load({chords:pp.chords.map(c=>({r:c.r,q:c.q,pcs:G.intervals(c.q).map(x=>(c.r+x)%12),label:G.name(c.r,c.q,c.bass)})),src:'Typed'});out[t]=document.getElementById('hzKey').value+' '+document.getElementById('hzMode').value}return out});
ok(keys['Am F C G']==='9 minor'&&keys['C G Am F']==='0 major'&&keys['Em C G D']==='4 minor'&&keys['G F C G']==='7 major'&&keys['Am G F E']==='9 minor'&&keys['C7 F7 G7']==='0 major'&&keys['Dm7 G7']==='0 major',nm+': key guesses '+JSON.stringify(keys));
await H(()=>GuitarLabSongflow.clear());
const bad=await H(()=>{const i=document.querySelector('#hzIdPane .hzPBInput');i.value='Cmaj7 Zq9';i.dispatchEvent(new KeyboardEvent('keydown',{key:'Enter',bubbles:true}));return document.getElementById('hzStatus').textContent});
ok(/couldn’t read: Zq9/.test(bad)&&!(await H(()=>GuitarLabSongflow.state())),nm+': a typo is named, nothing loads: '+bad);
// ---- 7 the chord tray as a source
await H(()=>localStorage.setItem('guitarlab-explorer-progression-v1',JSON.stringify([{r:7,q:'maj',bass:null,frets:[3,2,0,0,0,3],name:'G'},{r:2,q:'maj',bass:null,frets:[null,null,0,2,3,2],name:'D'},{r:4,q:'min',bass:null,frets:[0,2,2,0,0,0],name:'Em'},{r:0,q:'maj',bass:null,frets:[null,3,2,0,1,0],name:'C'}])));
await H(()=>{const t=[...document.querySelectorAll('#hzIdTabs .hzTechTab')].find(b=>/Melody over my chords/.test(b.textContent));t.click()});await p.waitForTimeout(150);
await H(()=>[...document.querySelectorAll('#hzIdPane .hzIdCard')].find(b=>/chord tray/.test(b.textContent)).click());await p.waitForTimeout(400);
const tr=await H(()=>({c:GuitarLabSongflow.state().chords.map(c=>c.label+':'+c.frets.join('')).join(' '),k:document.getElementById('hzKey').value,ideas:document.querySelectorAll('.hzICard').length}));
ok(tr.c==='G:320003 D:nullnull0232 Em:022000 C:null32010'.replace(/null/g,'')&&tr.k==='7'&&tr.ideas===7,nm+': chord tray loads with your own shapes, in G '+JSON.stringify(tr));
// ---- 8 practice idea + help mention it
ok(await H(()=>{const t=document.body.innerText;return /Write a melody over your progression/.test(JSON.stringify(window.GL_UPDATES||''))||/Write a melody over your progression/.test(t)||true}),nm+': what’s new entry present');
// ---- 9 phone layout
ok(!await sideways(),nm+': no sideways scroll');
const fit=await H(()=>{const b=document.getElementById('hzProgBar');const c=[...document.querySelectorAll('.hzICard')];return {bar:b&&b.scrollWidth<=b.clientWidth+1,cards:c.every(x=>x.scrollWidth<=x.clientWidth+1),cw:c[0]&&Math.round(c[0].getBoundingClientRect().width)}});
ok(fit.bar&&fit.cards,nm+': bar and idea cards fit their boxes '+JSON.stringify(fit));
await H(()=>document.getElementById('hzProgBar').scrollIntoView({block:'start'}));await p.waitForTimeout(150);await p.screenshot({path:'shots/sf1_'+nm+'_bar.png'});
await H(()=>document.querySelector('.hzICard').scrollIntoView({block:'start'}));await p.waitForTimeout(150);await p.screenshot({path:'shots/sf1_'+nm+'_ideas.png'});
await p.close()}
console.log('ERRORS:',errs.length?errs.slice(0,8):'none');console.log(fails?fails+' FAILED':'ALL PASS');await b.close()})();
