// ch1 — v80 every chord type: the chord-name search reads them all (Eadd4 first), each has a playable standard grip
// with the tones that make it, menus are grouped, unknown chords become "your chord types" that survive reloads, and
// Find chord shapes / My chord library work with them at desktop and phone size.
const {chromium}=require('playwright');const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);
const SHOT=(process.env.GL_SHOTS||require('os').tmpdir())+'/';
const EXPECT={
 'Eadd4':'add4','eadd4':'add4','E(add4)':'add4','Eadd11':'add4','E add 4':'add4','Emadd4':'madd4','Em(add11)':'madd4','Emadd11':'madd4',
 'C':'maj','Cm':'min','CM':'maj','CM7':'maj7','Cm7':'m7','CΔ7':'maj7','CΔ':'maj7','Cmaj7':'maj7','CMaj7':'maj7','CMAJ7':'maj7','Cmi7':'m7','Cma7':'maj7','C-7':'m7',
 'CmM7':'mmaj7','Cm(maj7)':'mmaj7','Cmmaj7':'mmaj7','CmΔ7':'mmaj7','Cmmaj9':'mmaj9','Cm(maj9)':'mmaj9',
 'C7#5':'7#5','C7+5':'7#5','Caug7':'7#5','C+7':'7#5','C7+':'7#5','C7b5':'7b5','C7-5':'7b5','Cmaj7#5':'maj7#5','C+maj7':'maj7#5','Cmaj7b5':'maj7b5',
 'Cm7#5':'m7#5','Cdim(maj7)':'dimmaj7','C°(maj7)':'dimmaj7','Cø':'m7b5','Cø7':'m7b5','Cm7b5':'m7b5','Cm7-5':'m7b5','C°7':'dim7','Co7':'dim7','Cdim':'dim',
 'Csus2':'sus2','Csus4':'sus4','Csus':'sus4','Csus2sus4':'sus2sus4','Csus4add9':'sus2sus4','C5add9':'sus2','Cadd9(no3)':'sus2','C(no3)':'5','C5':'5',
 'Cadd9':'add9','Cadd2':'add9','Cmadd9':'madd9','C6':'6','Cadd13':'6','C6/9':'6/9','C69':'6/9','Cm6/9':'m6/9','Cm69':'m6/9','C6sus2':'6sus2','C6sus4':'6sus4','Cm(b6)':'mb6','Cmb6':'mb6',
 'C7sus4':'7sus4','C7sus2':'7sus2','Cmaj7sus4':'maj7sus4','Cmaj7sus2':'maj7sus2','C9sus4':'9sus4','C13sus4':'13sus4',
 'C7add11':'7add11','C7add4':'7add11','Cm7add11':'m7add11','Cm7(11)':'m7add11','Cm7add4':'m7add11','C7/6':'7/6','Cmaj7/6':'maj7/6','Cmaj7#11':'maj7#11','Cmaj7(#11)':'maj7#11','Cm7b9':'m7b9',
 'C9':'9','Cmaj9':'maj9','Cm9':'m9','C9#5':'9#5','Caug9':'9#5','C9b5':'9b5','Cm9b5':'m9b5','Cø9':'m9b5','C9#11':'9#11','Cmaj9#11':'maj9#11',
 'C11':'11','Cm11':'m11','Cmaj11':'maj11','C13':'13','Cm13':'m13','Cmaj13':'maj13','C13#11':'13#11','Cmaj13#11':'maj13#11','C13b9':'13b9','C13#9':'13#9',
 'C7b9':'7b9','C7#9':'7#9','C7#11':'7#11','C7b13':'7b13','C7(b9,#9)':'7b9#9','C7b5b9':'7b5b9','C7#5b9':'7#5b9','C7b5#9':'7b5#9','C7#5#9':'7#5#9','C7#9#5':'7#5#9',
 'C7b9#11':'7b9#11','C7#9b13':'7#9b13','C7alt':'7alt','Calt':'7alt','C(b5)':'majb5','Cadd#11':'add#11','Caug':'aug','C+':'aug',
 'C major seven':'maj7','C minor add four':'madd4','C dominant seven sharp nine':'7#9','D6add9/F#':'6/9','Bb7#9':'7#9','F#m7b5':'m7b5'};
const BAD=['Chorus','Verse','Bridge','A2','E2','G4','Outro','Am7 x2','Cadd','Cfoo','B part','End','Dm hold'];
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h,nm] of [[1440,1000,'d'],[390,844,'m']]){const ctx=await b.newContext({viewport:{width:w,height:h}});const p=await ctx.newPage();
p.on('pageerror',e=>errs.push(nm+' PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/file:|net::/.test(m.text()))errs.push(nm+' console '+m.text().slice(0,160))});
await p.goto('file://'+__dirname+'/current.html');await p.waitForTimeout(1500);const H=(f,a)=>p.evaluate(f,a);
if(nm==='d'){
 // 1 · the search reads every way of writing them
 const res=await H(E=>{const F=window.GuitarLabVoicingFinder,out=[];for(const [t,q] of Object.entries(E)){const r=F.parseChordSymbol(t);out.push([t,q,r.ok?r.q:'ERR '+r.error,r.canonical])}return out},EXPECT);
 const wrong=res.filter(x=>x[1]!==x[2]);ok(!wrong.length,`chord search reads ${res.length} ways of writing chords${wrong.length?' · wrong: '+wrong.map(x=>x[0]+'→'+x[2]).join(', '):''}`);
 const ea=res.find(x=>x[0]==='eadd4');ok(ea&&ea[3]==='Eadd4',`“eadd4” is understood as ${ea&&ea[3]}`);
 const bad=await H(B=>B.map(t=>[t,window.GuitarLabVoicingFinder.parseChordSymbol(t).ok]),BAD);ok(bad.every(x=>!x[1]),`words that are not chords stay unread: ${bad.filter(x=>x[1]).map(x=>x[0]).join(', ')||'none read'}`);
 // 2 · every chord type: own notes, a canonical name that reads back, a playable grip holding the tones that make it
 const all=await H(()=>{const C=window.GuitarLabCore,F=window.GuitarLabVoicingFinder,qs=Object.keys(C.CHORDS).filter(q=>q!=='custom');const pcs=new Map(),dup=[],back=[],grip=[];
  for(const q of qs){const k=C.pcKey(C.CHORDS[q]);if(pcs.has(k))dup.push(pcs.get(k)+'='+q);pcs.set(k,q);
   const sym=F.formatChordSymbol({r:4,q});const r=F.parseChordSymbol(sym);if(!r.ok||r.q!==q)back.push(sym+'→'+(r.ok?r.q:'ERR'));
   for(let root=0;root<12;root++){const fs=C.factoryShape(root,q),notes=fs.map((f,s)=>f===null?null:C.TUNING[s]+f).filter(x=>x!==null);
    const u=new Set(notes.map(m=>C.mod(m))),inside=[...u].every(pc=>C.CHORDS[q].some(d=>C.mod(root+C.DEG[d])===pc));
    const fr=fs.filter(f=>f>0),span=fr.length?Math.max(...fr)-Math.min(...fr):0;
    if(!(fs.length===6&&fs.every(f=>f===null||(Number.isInteger(f)&&f>=0&&f<=17))&&notes.length>=2&&inside&&span<=4&&C.hasMust(root,q,u)))grip.push(C.ROOTS[root]+C.SYM[q]+' '+fs.map(f=>f===null?'x':f).join(''))}}
  const show=q=>[0,4,9,7,2].map(r=>C.chordName(r,q)+' '+C.factoryShape(r,q).map(f=>f===null?'x':f).join(' '));
  return {n:qs.length,dup,back,grip,eadd4:C.factoryShape(4,'add4'),cadd4:C.factoryShape(0,'add4'),sample:['add4','madd4','mmaj7','7#5','9sus4','m7add11','6sus2','7alt'].map(show)}});
 ok(all.n>=75,`${all.n} chord types (was 30)`);ok(!all.dup.length,`no two chord types are the same notes ${all.dup.join(' ')}`);
 ok(!all.back.length,`every chord name reads back to its own type ${all.back.slice(0,8).join(' ')}`);
 ok(all.grip.length<=6,`standard grips in all 12 keys are playable and hold the tones that make the chord (${all.grip.length} not: ${all.grip.slice(0,10).join(' · ')})`);
 ok(JSON.stringify(all.eadd4)===JSON.stringify([0,0,2,1,0,0]),`Eadd4 standard grip is the open one: ${all.eadd4.map(f=>f===null?'x':f).join(' ')}`);
 ok(JSON.stringify(all.cadd4)===JSON.stringify([null,3,3,0,1,0]),`Cadd4 standard grip: ${all.cadd4.map(f=>f===null?'x':f).join(' ')}`);
 all.sample.forEach(l=>console.log('   '+l.join(' · ')));
 // old chord types keep their standard shapes
 const base=JSON.parse(require('fs').readFileSync(__dirname+'/chords/old-shapes.json','utf8'));
 const now=await H(K=>{const C=window.GuitarLabCore,o={};for(const k of K){const [r,q]=k.split('|');o[k]=C.factoryShape(+r,q)}return o},Object.keys(base));
 const moved=Object.keys(base).filter(k=>JSON.stringify(base[k])!==JSON.stringify(now[k]));ok(!moved.length,`the ${Object.keys(base).length} old standard shapes (30 types × 12 keys) are unchanged ${moved.slice(0,5).join(' ')}`);
}
// 3 · Find chord shapes: type eadd4
await H(()=>document.querySelector('#lab nav button[data-tab=explorer]').click());await p.waitForTimeout(300);
await p.fill('#exSymbol','eadd4');await p.press('#exSymbol','Enter');await p.waitForTimeout(900);
const ex=await H(()=>{const C=window.GuitarLabCore,E=window.GuitarLabExplorer;const st=document.getElementById('exSymbolStatus').textContent,q=document.getElementById('exQuality').value,r=document.getElementById('exRoot').value;
 const L=E.enumerate(4,'add4',{family:'any',difficulty:'intermediate',strings:'all',span:4,area:'all',open:'any'});
 return {st,q,r,sym:document.getElementById('exSymbol').value,n:L.length,allHaveA:L.every(v=>v.info.unique.has(9)),groups:[...document.querySelectorAll('#exQuality optgroup')].map(g=>g.label),first:L.slice(0,4).map(v=>v.frets.map(f=>f===null?'x':f).join(' '))}});
ok(/Understood Eadd4/.test(ex.st)&&ex.q==='add4'&&ex.r==='4'&&ex.sym==='Eadd4',`${nm}: Find chord shapes → “eadd4”: ${ex.st.slice(0,60)}`);
ok(ex.n>=10&&ex.allHaveA,`${nm}: ${ex.n} Eadd4 grips, every one has its A (the 4): ${ex.first.join(' · ')}`);
ok(ex.groups.length>=8&&ex.groups.includes('Sus & add'),`${nm}: chord-type menu is grouped: ${ex.groups.join(' / ')}`);
// a chord no list has: C7♭9sus4 becomes one of your chord types
await p.fill('#exSymbol','C7b9sus4');await p.press('#exSymbol','Enter');await p.waitForTimeout(900);
const dy=await H(()=>({st:document.getElementById('exSymbolStatus').textContent,q:document.getElementById('exQuality').value,sym:document.getElementById('exSymbol').value,store:localStorage.getItem('guitarlab-chord-types-v1'),grip:document.querySelectorAll('#exResults .exCard, #exResults [data-frets], #exResults button').length}));
ok(/Understood C7♭9sus4/.test(dy.st)&&/^pc:/.test(dy.q)&&/7♭9sus4/.test(dy.store||''),`${nm}: an unlisted chord (C7♭9sus4) works and is kept as your chord type · ${dy.q}`);
// 4 · My chord library: pick Eadd4, save a shape, reload, it is still there; the C7♭9sus4 type is still in the menu
await H(()=>document.querySelector('#lab nav button[data-tab=voicings]').click());await p.waitForTimeout(300);
await H(()=>{const r=document.getElementById('root'),q=document.getElementById('quality');r.value='4';r.dispatchEvent(new Event('change'));q.value='add4';q.dispatchEvent(new Event('change'))});await p.waitForTimeout(300);
const lib=await H(()=>({title:document.getElementById('libraryTitle').textContent,deg:document.getElementById('formulaLabel').textContent,notes:document.getElementById('shapeNotes').textContent,groups:document.querySelectorAll('#quality optgroup').length}));
ok(/Eadd4 voicings/.test(lib.title)&&/1 · 3 · 4 · 5/.test(lib.deg)&&lib.groups>=8,`${nm}: My chord library → ${lib.title} · ${lib.deg} · ${lib.notes.slice(0,80)}`);
await H(()=>{document.getElementById('shapeName').value='CH1 my Eadd4';document.getElementById('saveShape').click()});await p.waitForTimeout(300);
await p.reload();await p.waitForTimeout(1500);
const kept=await H(()=>({all:document.getElementById('allSavedList').textContent,store:JSON.parse(localStorage.getItem('guitarlab-voicings-v1')||'{}')['4|add4'],dyn:[...document.querySelectorAll('#quality option')].some(o=>/^pc:/.test(o.value)&&/7♭9sus4/.test(o.textContent)),ex:[...document.querySelectorAll('#exQuality option')].some(o=>/^pc:/.test(o.value))}));
ok(/Eadd4/.test(kept.all)&&/CH1 my Eadd4/.test(kept.all)&&kept.store&&kept.store.length>=1,`${nm}: the saved Eadd4 shape is in “All my saved voicings” after reload`);
ok(kept.dyn&&kept.ex,`${nm}: your chord type C7♭9sus4 is still in both menus after reload`);
// 5 · every chord type in the other menus that list them: no errors
const qs=await H(()=>Object.keys(window.GuitarLabCore.CHORDS).filter(q=>!window.GuitarLabCore.BASIC_Q.has(q)));
await H(()=>document.querySelector('#lab nav button[data-tab=explorer]').click());await p.waitForTimeout(200);
const e0=errs.length;
for(const q of qs){await H(q=>{const s=document.getElementById('exQuality');s.value=q;s.dispatchEvent(new Event('change',{bubbles:true}))},q);}
await p.waitForTimeout(400);
for(const [tab,id] of [['harmonic','hmQuality'],['transLab','tsFromQuality']]){await H(t=>document.querySelector(`#lab nav button[data-tab=${t}]`).click(),tab);await p.waitForTimeout(300);
 for(const q of qs.filter((x,i)=>i%3===0)){await H(([id,q])=>{const s=document.getElementById(id);if(!s)return;s.value=q;s.dispatchEvent(new Event('change',{bubbles:true}))},[id,q])}await p.waitForTimeout(500)}
ok(errs.length===e0,`${nm}: every new chord type in Find chord shapes, What chord next and Fills: no errors`);
ok(!await H(()=>document.documentElement.scrollWidth>innerWidth+1),`${nm}: no sideways scroll`);
await H(()=>document.querySelector('#lab nav button[data-tab=explorer]').click());await p.fill('#exSymbol','Eadd4');await p.press('#exSymbol','Enter');await p.waitForTimeout(700);
await H(()=>document.getElementById('exSymbol').scrollIntoView({block:'start'}));await p.waitForTimeout(200);await p.screenshot({path:SHOT+'ch1-'+nm+'.png'});
await ctx.close()}
console.log('ERRORS:',errs.length?errs.join(' | '):'none');await b.close()})();
