// pt1 — v88 Riff Vault ✦ Turn into… → Add a part (R8): a second voice your guitar plays with the riff, on the same tab
// (a harmony in 3rds / 6ths / 10ths as double-stops, a thumb bass under it, an open-string drone). The riff stays exactly as
// you play it; the new voice goes on free strings within reach. Engine checks on the whole corpus + the panel, desktop + phone.
const {chromium}=require('playwright');let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};const OUT=(process.env.GL_SHOTS||require('os').tmpdir());
(async()=>{const b=await chromium.launch();const errs=[];
// 1 engine, every corpus riff
{const p=await b.newPage();p.on('pageerror',e=>errs.push('PAGEERR '+e.message));await p.goto('file://'+__dirname+'/current.html');await p.waitForTimeout(1500);await p.addScriptTag({path:__dirname+'/riff/corpus.js'});
 const r=await p.evaluate(()=>{const D=GuitarLabMotif,T=[40,45,50,55,59,64],res={hisTop:0,topAbove:0,topN:0,bentH:0,legBad:0,legOk:0,rub:0,n:0,kept:0,coll:0,reach:0,harmIv:0,harmN:0,bassBelow:0,bassN:0,droneOpen:0,droneN:0,why:0,chordRiffs:[],names:new Set(),per:[]};
  for(const c of GL_RIFF_CORPUS){const m=D.motif(c),t0=m.t0,riff=(c.notes||[]).map(n=>n.s+'|'+n.f+'|'+(+(n.t-t0)).toFixed(3));const ids=D.develop(c).items.filter(x=>x.group==='part').map(x=>x.id);
   if(!ids.length&&m.ev.some(e=>e.ps.length>=3))res.chordRiffs.push(c.tag);let cnt=0;
   for(const id of ids)for(const it of D.takesOf(c,id)){res.n++;cnt++;res.names.add(it.name);if(/\w/.test(it.why)&&!/\b(I|II|IV|V|VI)\b|\b\dm\b/.test(it.why))res.why++;
    const have=new Set(it.notes.map(n=>n.s+'|'+n.f+'|'+n.t.toFixed(3)));if(riff.every(k=>have.has(k)))res.kept++;
    const add=it.notes.filter(n=>!riff.includes(n.s+'|'+n.f+'|'+n.t.toFixed(3)));
    if(it.notes.some(a=>it.notes.some(q=>q!==a&&q.s===a.s&&a.t<q.t-.01&&a.t+a.d>q.t+.02)))res.coll++;
    // every added fretted note is within 4 frets of every fretted note sounding with it
    if(add.every(a=>a.f===0||it.notes.filter(q=>q!==a&&q.f>0&&q.t<a.t+a.d-.02&&q.t+q.d>a.t+.02).every(q=>Math.abs(q.f-a.f)<=4)))res.reach++;
    const P=n=>T[n.s]+n.f;
    // v89: no harmony on a bent note; a harmony on a note reached by a slide / hammer-on slides or hammers along on its own string; no bass a semitone from a riff note
    const rn=(c.notes||[]).map(n=>({...n,t:+(n.t-t0).toFixed(3)})).sort((a,b)=>a.t-b.t),bent=rn.filter(n=>n.x&&(n.x.bend||n.x.pb||n.x.br)).map(n=>n.t.toFixed(3)),into=[];rn.forEach((n,i)=>{if(n.x&&(n.x.leg||n.x.sl)&&rn[i+1])into.push(rn[i+1].t.toFixed(3))});
    if(id==='part-top'){if(c.tag==='his')res.hisTop++;add.forEach(a=>{res.topN++;if(it.notes.filter(q=>!add.includes(q)&&q.t<a.t+a.d-.02&&q.t+q.d>a.t+.02).every(q=>P(q)<P(a)))res.topAbove++})}
    if(id==='part-harm')add.forEach(a=>{if(bent.includes(a.t.toFixed(3)))res.bentH++;if(into.includes(a.t.toFixed(3))){const pa=add.filter(q=>q.t<a.t-.01).sort((x,y)=>y.t-x.t)[0];if(pa&&pa.s===a.s&&(pa.x.sl||pa.x.leg))res.legOk++;else res.legBad++}});
    if(id==='part-bass')add.forEach(a=>{if(it.notes.some(q=>!add.includes(q)&&q.t<a.t+a.d-.02&&q.t+q.d>a.t+.02&&!(q.x&&(q.x.dead||q.x.perc))&&[1,11].includes(((P(q)-P(a))%12+12)%12)))res.rub++});
    if(id==='part-harm')add.forEach(a=>{const w=it.notes.find(q=>q!==a&&Math.abs(q.t-a.t)<.01&&!add.includes(q));if(w){res.harmN++;if([3,4,8,9].includes(Math.abs(P(a)-P(w))%12))res.harmIv++}});
    if(id==='part-bass')add.forEach(a=>{res.bassN++;const w=it.notes.filter(q=>!add.includes(q)&&q.t<a.t+a.d-.02&&q.t+q.d>a.t+.02);if(w.every(q=>P(q)>P(a)))res.bassBelow++});
    if(id==='part-drone')add.forEach(a=>{res.droneN++;if(a.f===0&&a.s<=2)res.droneOpen++})}
   res.per.push(c.tag+':'+cnt)}
  res.names=[...res.names];return res});
 ok(r.n>=30,`corpus: ${r.n} part takes across ${r.per.join(' ')}`);
 ok(r.kept===r.n,`your riff is untouched in every one (${r.kept}/${r.n})`);
 ok(r.coll===0,`never two notes ringing on one string (${r.coll} clashes)`);
 ok(r.reach===r.n,`every added note is within reach of the hand (${r.reach}/${r.n})`);
 ok(r.harmN>20&&r.harmIv===r.harmN,`harmony notes are 3rds, 6ths or 10ths from the riff note (${r.harmIv}/${r.harmN})`);
 ok(r.bassN>5&&r.bassBelow===r.bassN,`bass notes sit under everything sounding (${r.bassBelow}/${r.bassN})`);
 ok(r.droneN>10&&r.droneOpen===r.droneN,`drone notes are open low strings (${r.droneOpen}/${r.droneN})`);
 ok(r.bentH===0,`no harmony note on a bent note (${r.bentH})`);
 ok(r.legBad===0&&r.legOk>0,`a harmony on a slide or hammer-on target slides along on its own string (${r.legOk} sliding pairs, ${r.legBad} broken)`);
 ok(r.rub===0,`no bass note a half step from a riff note sounding with it (${r.rub})`);
 ok(r.why===r.n,`every take says why, in bare degrees (${r.why}/${r.n})`);
 ok(r.chordRiffs.length===1&&r.chordRiffs[0]==='chords',`strummed chords that use every string get no part: ${r.chordRiffs.join(', ')}`);
 ok(r.hisTop>0&&r.topAbove===r.topN&&r.topN>0,`your F spread riff gets a melody on top (${r.hisTop} take), every top note above the riff note sounding with it (${r.topAbove}/${r.topN})`);
 ok(['A harmony in 3rds','Sweet 6ths below','A bass line under it','A drone under it'].every(n=>r.names.includes(n)),'names: '+r.names.join(' · '));await p.close()}
// 2 the panel
for(const [w,h,nm] of [[1440,1000,'d'],[390,844,'m']]){const ctx=await b.newContext({viewport:{width:w,height:h}});const p=await ctx.newPage();
 p.on('pageerror',e=>errs.push(nm+' PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/file:|net::/.test(m.text()))errs.push(nm+' console '+m.text().slice(0,160))});
 await p.goto('file://'+__dirname+'/current.html');await p.waitForTimeout(1500);await p.addScriptTag({path:__dirname+'/riff/corpus.js'});const H=(f,a)=>p.evaluate(f,a);
 await H(()=>{const V=window.GuitarLabVault,orig=V.playExt;window.__cr=[];V.playExt=(cr,o)=>{window.__cr.push(cr);return orig(cr,o)}});
 const ids=await H(()=>['four','chords','his'].map(t=>window.GuitarLabVault.importCreation(window.GL_RIFF_CORPUS.find(x=>x.tag===t))));
 const open=async id=>{await H(()=>document.querySelector('#lab nav button[data-tab=vault]').click());await p.waitForTimeout(300);await H(id=>window.GuitarLabVault.open(id),id);await p.waitForTimeout(300);await H(()=>document.getElementById('rvTurn').click());await p.waitForTimeout(400);
  await H(()=>document.querySelector('#rvTurnHost .rtTab[data-tab=part]').click());await p.waitForTimeout(500)};
 const cards=()=>H(()=>[...document.querySelectorAll('#rvTurnHost .rtDevs:not(.rtKeptRow) .rtDev')].map(c=>({name:c.querySelector('b').textContent,head:c.querySelector('.rtDevHead span').textContent,why:c.querySelector('.rtDevWhy').textContent,k:c.querySelector('[data-rt=hear]').dataset.k,add:c.querySelector('.rtAdd')?.textContent})));
 await open(ids[0]);const tab=await H(()=>document.querySelector('#rvTurnHost .rtTab[data-tab=part]').textContent);const cs=await cards();
 ok(tab==='Add a part'&&cs.length===2&&cs.some(c=>/harmony|6ths|10ths/.test(c.name))&&cs.some(c=>/bass line/.test(c.name)),`${nm}: Four-bar melody → ${cs.map(c=>c.name).join(' · ')}`);
 ok(cs.every(c=>/with your riff/.test(c.head)&&c.add==='Add to my riff'),`${nm}: cards say “with your riff” and offer Add to my riff`);
 ok(/C \| /.test((cs.find(c=>/bass/.test(c.name))||{}).why||'')||/chords your riff/.test((cs.find(c=>/bass/.test(c.name))||{}).why||''),`${nm}: the bass names its chords: “${((cs.find(c=>/bass/.test(c.name))||{}).why||'').slice(0,120)}”`);
 // ▶ plays riff and part together, from the start, whatever ▶ plays is set to
 await H(()=>{const b=document.querySelector('#rvTurnHost [data-hearnew="1"],#rvTurnHost .rtSeg button');});
 const hk=cs[0].k;await H(k=>{window.__cr=[];document.querySelector(`#rvTurnHost .rtDevs:not(.rtKeptRow) [data-k="${k}"]`).click()},hk);await p.waitForTimeout(500);
 const pl=await H(id=>{const cr=window.__cr[0],c=window.GuitarLabVault.get(id);return cr?{n:cr.notes.length,riff:c.notes.length,t0:Math.min(...cr.notes.map(n=>n.t))}:null},ids[0]);
 ok(pl&&pl.n>pl.riff&&pl.t0<.01,`${nm}: ▶ plays your riff and the new voice together (${pl&&pl.n} notes, riff ${pl&&pl.riff})`);
 await H(k=>{const b=document.querySelector(`#rvTurnHost [data-k="${k}"]`);if(b&&/Stop/.test(b.textContent))b.click()},hk);
 // ↻ another take of the harmony
 const n0=(await cards())[0].name;await H(()=>document.querySelector('#rvTurnHost .rtAnother[data-take="part-harm"]')?.click());await p.waitForTimeout(500);const n1=(await cards())[0].name;
 ok(n0!==n1,`${nm}: ↻ tries another interval: ${n0} → ${n1}`);
 // Add to my riff: the riff keeps its notes and gains the voice; ↶ Undo takes it back
 const before=await H(id=>JSON.stringify(window.GuitarLabVault.get(id).notes.map(n=>[n.s,n.f,n.t]).sort()),ids[0]);
 await H(()=>[...document.querySelectorAll('#rvTurnHost .rtDevs:not(.rtKeptRow) .rtDev')].find(c=>/bass/.test(c.querySelector('b').textContent)).querySelector('.rtAdd').click());await p.waitForTimeout(400);
 const after=await H(id=>window.GuitarLabVault.get(id).notes.map(n=>[n.s,n.f,n.t]),ids[0]);const bset=JSON.parse(before);
 ok(after.length>bset.length&&bset.every(x=>after.some(y=>y[0]===x[0]&&y[1]===x[1]&&Math.abs(y[2]-x[2])<.002)),`${nm}: Add to my riff keeps every riff note and adds the bass (${bset.length} → ${after.length} notes)`);
 ok(/Added “a bass line under it” to your riff/.test(await H(()=>document.querySelector('#rvTurnHost .rtStatus,#rvTurnHost [aria-live]')?.textContent||document.getElementById('rvTurnHost').textContent)),`${nm}: it says so`);
 await H(()=>document.getElementById('rvUndo')?.click());await p.waitForTimeout(300);
 ok(await H(id=>window.GuitarLabVault.get(id).notes.length,ids[0])===bset.length,`${nm}: ↶ Undo takes it back`);
 // a chord riff: nothing to add, and it says why
 await open(ids[1]);const msg=await H(()=>document.querySelector('#rvTurnHost .rtLead')?.textContent||'');
 ok((await cards()).length===0&&/already fills the strings/.test(msg),`${nm}: strummed chords → “${msg.slice(0,80)}…”`);
 await open(ids[2]);const hc=await cards();ok(hc.length===1&&hc[0].name==='A melody on top'&&/high strings are free/.test(hc[0].why),`${nm}: your F spread riff → ${hc.map(c=>c.name).join(' · ')}: “${(hc[0]||{}).why?.slice(0,90)}…”`);
 const tabsFit=await H(()=>{const t=[...document.querySelectorAll('#rvTurnHost .rtTab')];return t.length===7&&t.every(x=>x.scrollWidth<=x.clientWidth+1)});/* v91: + Song parts */
 ok(tabsFit&&!await H(()=>document.documentElement.scrollWidth>innerWidth+1),`${nm}: seven tabs, none squeezed, no sideways scroll`);
 await open(ids[0]);await H(()=>document.querySelector('#rvTurnHost .rtTabs').scrollIntoView({block:'start'}));await p.waitForTimeout(200);await p.screenshot({path:OUT+'/pt1-'+nm+'.png'});await ctx.close()}
ok(!errs.length,'no errors'+(errs.length?' · '+errs.slice(0,4).join(' | '):''));
console.log(fails?'ERRORS: '+fails:'ERRORS: none');await b.close()})();
