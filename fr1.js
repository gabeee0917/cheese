// fr1 — v94 Riff Vault ✦ Turn into… → Build a section → A fill into the repeat (riff plan R10): your riff twice, the end of
// the first time turned into a short lick that leads back into its first note. Engine checks on the corpus + the panel, desktop + phone.
const {chromium}=require('playwright');let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};const OUT=(process.env.GL_SHOTS||require('os').tmpdir());
(async()=>{const b=await chromium.launch();const errs=[];
{const p=await b.newPage();p.on('pageerror',e=>errs.push('PAGEERR '+e.message));await p.goto('file://'+__dirname+'/current.html');await p.waitForTimeout(1500);await p.addScriptTag({path:__dirname+'/riff/corpus.js'});
 const r=await p.evaluate(()=>{const D=GuitarLabMotif,mod=x=>((x%12)+12)%12,res={legN:0,leg:0,legRuns:0,riffs:0,have:0,takes:0,second:0,first:0,lead:0,leadN:0,five:0,fiveN:0,hand:0,join:0,why:0,bad:[]};
  for(const c of GL_RIFF_CORPUS){const r=D.develop(c);if(!r)continue;res.riffs++;const m=r.m,L=r.L,T=m.tune,P=n=>T[n.s]+n.f,hit=n=>n.x&&(n.x.dead||n.x.perc||n.x.harm),t0=m.t0;
   const riff=(c.notes||[]).map(n=>({...n,t:+(n.t-t0).toFixed(3)})),key=n=>n.s+'|'+n.f+'|'+(+n.t).toFixed(3);
   const chordRiff=m.ev.filter(e=>e.ps.length>=3).length*2>=m.ev.length,firstEv=riff.filter(n=>!hit(n)&&Math.abs(n.t-Math.min(...riff.filter(q=>!hit(q)).map(q=>q.t)))<1e-3),F=Math.max(...firstEv.map(P));
   const takes=D.takesOf(c,'sec-fill');if(takes.length)res.have++;
   takes.forEach((it,i)=>{res.takes++;if(/^Your riff twice\. The first time, its last (beat becomes|\d beats become) /.test(it.why))res.why++;else res.bad.push(c.tag+' why: '+it.why.slice(0,50));
    const fa=it.fillAt,ns=it.notes,have=new Set(ns.map(key));
    /* the second time is your riff exactly */if(riff.every(n=>have.has(key({...n,t:n.t+L}))))res.second++;else res.bad.push(c.tag+' v'+it.v+' second time changed');
    /* before the fill, the first time is your riff */const pre=ns.filter(n=>n.t<fa-1e-6);if(pre.every(n=>riff.some(q=>q.s===n.s&&q.f===n.f&&Math.abs(q.t-n.t)<1e-3))&&pre.length===riff.filter(n=>n.t<fa-1e-6).length)res.first++;else res.bad.push(c.tag+' v'+it.v+' first time changed before the fill');
    const fill=ns.filter(n=>n.t>=fa-1e-6&&n.t<L-1e-6&&!hit(n)).sort((a,b)=>a.t-b.t);
    if(fill.length&&fill.every(n=>Math.abs(n.t-fill[0].t)<1e-3)&&fill.length>=3){res.fiveN++;const pcs=new Set(fill.map(n=>mod(P(n)))),lo=Math.min(...fill.map(P)),fr=Math.min(...firstEv.map(P));if(mod(lo-fr)===7&&pcs.has(mod(lo+4)))res.five++;else res.bad.push(c.tag+' 5 chord '+[...pcs])}
    else{res.leadN++;const pw=firstEv.length===2&&[7,12].includes(Math.abs(P(firstEv[0])-P(firstEv[1]))),lastP=P(fill[fill.length-1]),target=chordRiff||pw?Math.min(...firstEv.map(P)):F,gap=Math.abs(lastP-target),climb=/climb through the notes of the 5 chord/.test(it.why);if(gap>=1&&gap<=(climb?4:2))res.lead++;else res.bad.push(c.tag+' v'+it.v+' ends '+lastP+' into '+target);
     /* v95: legato inside the run, only where the next note is on the same string close by */fill.forEach((n,k)=>{if(n.x&&n.x.leg){res.legN++;const q=fill[k+1];if(q&&q.s===n.s&&q.f!==n.f&&Math.abs(q.f-n.f)<=4)res.leg++;else res.bad.push(c.tag+' v'+it.v+' a hammer-on to nowhere')}});if(fill.some(n=>n.x&&n.x.leg))res.legRuns++;
     const fr=fill.map(n=>n.f).filter(f=>f>0);if(!fr.length||Math.max(...fr)-Math.min(...fr)<=5)res.hand++;else res.bad.push(c.tag+' v'+it.v+' fill frets '+fr.join(','))}
    if(i===0&&!chordRiff){const before=riff.filter(n=>!hit(n)&&n.t<fa-1e-6),lt=Math.max(...before.map(n=>n.t)),lp=Math.max(...before.filter(n=>Math.abs(n.t-lt)<1e-3).map(P)),own=(()=>{const g={};riff.filter(n=>!hit(n)).forEach(n=>{g[n.t]=Math.max(g[n.t]||0,P(n))});const v=Object.keys(g).map(Number).sort((a,b)=>a-b).map(t=>g[t]);let mx=0;for(let k=1;k<v.length;k++)mx=Math.max(mx,Math.abs(v[k]-v[k-1]));return mx})();
     const dj=Math.abs(P(fill[0])-lp);if(dj<=Math.max(7,own)||dj%12===0)res.join++;else res.bad.push(c.tag+' first take jumps '+lp+' → '+P(fill[0]))}else if(i===0)res.join++})}
  return res});
 ok(r.have===r.riffs&&r.riffs===14,`every corpus riff gets a fill into the repeat (${r.have}/${r.riffs}, ${r.takes} takes)`);
 ok(r.why===r.takes,`each says what it does (${r.why}/${r.takes})`);
 ok(r.second===r.takes&&r.first===r.takes,`the second time is your riff exactly (${r.second}/${r.takes}), the first time is your riff up to the fill (${r.first}/${r.takes})`);
 ok(r.lead===r.leadN,`lines lead into the riff's first note by a step or a half step (a climb through the 5 chord by its nearest note) (${r.lead}/${r.leadN})`);
 ok(r.fiveN>0&&r.five===r.fiveN,`chord riffs: the 5 of the first chord, struck (${r.five}/${r.fiveN})`);
 ok(r.hand===r.leadN,`each run sits under the hand, 5 frets or less (${r.hand}/${r.leadN})`);
 ok(r.legRuns>=r.leadN*.75&&r.leg===r.legN,`runs are played legato: ${r.legRuns} of ${r.leadN} runs hammer on or pull off, every one to the next note on the same string close by (${r.leg}/${r.legN})`);
 ok(r.join===r.riffs,`the first take starts near your riff's last note, or the same note an octave away (${r.join}/${r.riffs})`);
 ok(!r.bad.length,'nothing off'+(r.bad.length?': '+[...new Set(r.bad)].slice(0,8).join(' | '):''));await p.close()}
for(const [w,h,nm] of [[1440,1000,'d'],[390,844,'m']]){const ctx=await b.newContext({viewport:{width:w,height:h}});const p=await ctx.newPage();
 p.on('pageerror',e=>errs.push(nm+' PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/file:|net::/.test(m.text()))errs.push(nm+' console '+m.text().slice(0,160))});
 await p.goto('file://'+__dirname+'/current.html');await p.waitForTimeout(1500);await p.addScriptTag({path:__dirname+'/riff/corpus.js'});const H=(f,a)=>p.evaluate(f,a);
 await H(()=>{const V=window.GuitarLabVault,orig=V.playExt;window.__cr=[];V.playExt=(cr,o)=>{window.__cr.push(cr);return orig(cr,o)}});
 const id=await H(()=>window.GuitarLabVault.importCreation(window.GL_RIFF_CORPUS.find(x=>x.tag==='minor')));const get=()=>H(id=>window.GuitarLabVault.get(id),id);const before=await get();
 await H(()=>document.querySelector('#lab nav button[data-tab=vault]').click());await p.waitForTimeout(300);await H(id=>window.GuitarLabVault.open(id),id);await p.waitForTimeout(300);await H(()=>document.getElementById('rvTurn').click());await p.waitForTimeout(400);
 await H(()=>document.querySelector('#rvTurnHost .rtTab[data-tab=section]').click());await p.waitForTimeout(500);
 await H(()=>{const b=document.querySelector('#rvTurnHost [data-rthear="new"]');if(b&&!b.classList.contains('on'))b.click()});await p.waitForTimeout(200);
 const card=()=>H(()=>{const c=[...document.querySelectorAll('#rvTurnHost .rtDevs:not(.rtKeptRow) .rtDev')].find(x=>x.querySelector('b').textContent==='A fill into the repeat');return c&&{head:c.querySelector('.rtDevHead span').textContent,why:c.querySelector('.rtDevWhy').textContent,k:c.querySelector('[data-rt=hear]').dataset.k,add:c.querySelector('.rtAdd')?.textContent}});
 const c1=await card();ok(c1&&/your riff is in it/.test(c1.head)&&c1.add==='Use as my riff'&&/Your riff twice/.test(c1.why),`${nm}: Build a section has “A fill into the repeat”: ${c1&&c1.why.slice(0,80)}`);
 await H(k=>{window.__cr=[];document.querySelector(`#rvTurnHost .rtDevs:not(.rtKeptRow) [data-k="${k}"]`).click()},c1.k);await p.waitForTimeout(400);
 const cr=await H(()=>window.__cr[0]&&{n:window.__cr[0].notes.length,t0:Math.min(...window.__cr[0].notes.map(n=>n.t))});await H(()=>document.querySelectorAll('#rvTurnHost [data-rt=hear]').forEach(b=>{if(/Stop/.test(b.textContent))b.click()}));
 ok(cr&&cr.t0<.01&&cr.n>before.notes.length,`${nm}: ▶ plays it whole, even on Just the new part (the fill is in the first time through; ${cr&&cr.n} notes)`);
 await H(()=>{const b=[...document.querySelectorAll('#rvTurnHost .rtDevs:not(.rtKeptRow) .rtDev')].find(x=>x.querySelector('b').textContent==='A fill into the repeat').querySelector('[data-take="sec-fill"]');b.click()});await p.waitForTimeout(600);await H(()=>document.querySelectorAll('#rvTurnHost [data-rt=hear]').forEach(b=>{if(/Stop/.test(b.textContent))b.click()}));
 const c2=await card();ok(c2&&c2.why!==c1.why&&/take 2 of 4/.test(c2.head),`${nm}: ↻ another fill: ${c2&&c2.why.slice(42,110)}`);
 await H(()=>[...document.querySelectorAll('#rvTurnHost .rtDevs:not(.rtKeptRow) .rtDev')].find(x=>x.querySelector('b').textContent==='A fill into the repeat').querySelector('.rtAdd').click());await p.waitForTimeout(400);
 let c=await get();ok(c.notes.length>before.notes.length&&c.marks.some(x=>x.lane==='section'&&x.text==='A fill into the repeat'),`${nm}: Use as my riff: your riff twice with the fill (${before.notes.length} → ${c.notes.length} notes)`);
 await H(()=>document.getElementById('rvUndo').click());await p.waitForTimeout(300);c=await get();
 ok(JSON.stringify(c.notes.map(n=>[n.s,n.f,n.t]))===JSON.stringify(before.notes.map(n=>[n.s,n.f,n.t])),`${nm}: ↶ Undo puts your riff back exactly`);
 ok(!await H(()=>document.documentElement.scrollWidth>innerWidth+1),`${nm}: no sideways scroll`);
 await ctx.close()}
ok(!errs.length,'no errors'+(errs.length?' · '+errs.slice(0,4).join(' | '):''));
console.log(fails?'ERRORS: '+fails:'ERRORS: none');await b.close()})();
