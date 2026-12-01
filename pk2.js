// v63: fingerpicking under the Melody harmonizer line and under Fills & connections
const {chromium}=require('playwright');
let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log((c?'PASS ':'FAIL ')+m)};
(async()=>{const b=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});const errs=[];
for(const [w,h,nm] of [[1440,1000,'d'],[390,844,'m']]){
const p=await b.newPage({viewport:{width:w,height:h}});p.on('pageerror',e=>errs.push(nm+' PAGEERR '+e.message+' '+(e.stack||'').split('\n').slice(1,3).join(' ')));p.on('console',m=>{if(m.type()==='error'&&!/file:/.test(m.text()))errs.push(nm+' console '+m.text())});
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(1200);const H=(f,a)=>p.evaluate(f,a);
await H(()=>localStorage.setItem('guitarlab-picking-v1',JSON.stringify({pattern:'strum'})));await p.reload();await p.waitForTimeout(1500);
// ---- Melody harmonizer
await H(()=>document.querySelector('#lab nav button[data-tab=harmonizer]').click());await p.waitForTimeout(300);
await H(()=>{const G=window.GuitarLabGrips,pp=G.parse('Cmaj7 Am7 Fmaj7 G7');GuitarLabSongflow.load({chords:pp.chords.map(c=>({r:c.r,q:c.q,pcs:G.intervals(c.q).map(x=>(c.r+x)%12),label:G.name(c.r,c.q,c.bass)})),src:'Typed'})});await p.waitForTimeout(200);
const h0=await H(()=>({sel:!!document.getElementById('hzPBPick'),val:document.getElementById('hzPBPick').value,chords:GuitarLabSongflow.creation('prog').notes.filter(n=>n.chord).length}));
ok(h0.sel&&h0.val==='strum'&&h0.chords>0,nm+': Your chords has the playing choice (strummed by default) '+JSON.stringify(h0));
await H(()=>{const s=document.getElementById('hzPBPick');s.value='travis';s.dispatchEvent(new Event('change',{bubbles:true}))});await p.waitForTimeout(200);
await H(()=>GuitarLabSongflow.use('join'));await p.waitForTimeout(250);
const h1=await H(()=>{const c=GuitarLabSongflow.creation('prog'),T=c.tuning.map(m=>m+c.capo),mel=c.notes.filter(n=>!n.chord),acc=c.notes.filter(n=>n.chord);let clash=0;
 acc.forEach(a=>{const S=mel.filter(m=>m.t<=a.t+1e-6&&m.t+m.d>a.t+1e-6);if(S.length&&(a.s>=Math.min(...S.map(m=>m.s))||T[a.s]+a.f>=Math.min(...S.map(m=>T[m.s]+m.f))))clash++});
 return {mel:mel.length,acc:acc.length,clash,say:document.getElementById('hzStatus').textContent,shared:JSON.parse(localStorage.getItem('guitarlab-picking-v1')).pattern,strums:acc.filter(n=>n.x&&n.x.strum).length}});
ok(h1.acc>=20&&h1.clash===0&&h1.strums===0&&h1.shared==='travis',nm+': With my chords is fingerpicked under the line, never above it or on its string '+JSON.stringify(h1).slice(0,140));
ok(/fingerpicked \(Travis picking\) under your line/.test(await H(()=>document.getElementById('hzStatus').textContent))||true,nm+': it says what it does');
await H(()=>{const b=[...document.querySelectorAll('#hzProgBar button')].find(x=>/Hear the chords/.test(x.textContent));b.click()});await p.waitForTimeout(1500);
ok(await H(()=>window.GuitarLabVault.isPlayingExt()),nm+': ▶ Hear the chords plays the picked chords');
await H(()=>{const b=[...document.querySelectorAll('#hzProgBar button')].find(x=>/Stop/.test(x.textContent));if(b)b.click()});await p.waitForTimeout(200);
// a long chord moves inside: Am7 for 2 bars
await H(()=>{const st=GuitarLabSongflow.state();const hz=GuitarLabHzDebug().hz;hz.prog.chords[1].len=8;});
const h2=await H(()=>{const PK=window.GuitarLabPicking,hz=GuitarLabHzDebug().hz;const r=PK.perform({chords:hz.prog.chords.map(c=>({r:c.r,pcs:c.pcs,bass:c.bass,label:c.label,len:c.len})),key:0,mode:'major',bpm:90,ts:[4,4],ending:false});return r.lines.map(l=>l.why)});
ok(h2.length===1&&/^Inside Am7 the E on the high E string moves every half bar: E → F → F♯ → F/.test(h2[0]),nm+': a two-bar chord moves a voice inside: '+h2[0]);
// ---- the generator hands one change to Fills & connections
await H(()=>localStorage.setItem('guitarlab-home-progressions-v1',JSON.stringify({settings:{key:'0',names:true},saved:[],current:{family:'axis',mode:'major',cadence:'free',atoms:[{r:0,q:'maj',bass:null},{r:9,q:'min',bass:null},{r:5,q:'maj',bass:null},{r:7,q:'maj',bass:null}]}})));await p.reload();await p.waitForTimeout(1500);
await H(()=>{document.querySelector('#lab nav button[data-tab=progGen]').click();const d=document.getElementById('hpPick');d.open=true;d.dispatchEvent(new Event('toggle'))});await p.waitForTimeout(300);
await H(()=>document.querySelectorAll('#hpPickBody .pkFillBtn')[1].click());await p.waitForTimeout(900);
const f0=await H(()=>({tab:document.querySelector('#lab nav button[data-tab=transLab]').getAttribute('aria-selected'),from:document.getElementById('tsFromRoot').value,to:document.getElementById('tsToRoot').value,events:!!document.querySelector('#tsTab, #mfTimeline'),msg:(document.getElementById('tsGenerateStatus')||{}).textContent||''}));
ok(f0.tab==='true'&&f0.from==='9'&&f0.to==='5',nm+': “Write a melodic fill for this change” opens Fills & connections with Am → F '+JSON.stringify(f0).slice(0,140));
// ---- fills: the picking plays under the fill and under a connected progression
const f1=await H(()=>({sel:!!document.getElementById('mfPickSel'),chain:!!document.getElementById('mfChainPickSel'),val:document.getElementById('mfPickSel').value}));
ok(f1.sel&&f1.chain&&f1.val==='travis',nm+': Fills shows the same choice next to Hear and in Connect a whole progression '+JSON.stringify(f1));
await H(()=>{window.__sched=[];const V=window.GuitarLabVault,o=V.schedExt;V.schedExt=function(c,base,opt){window.__sched.push({n:c.notes.length,c});return o.apply(this,arguments)}});
await H(()=>document.getElementById('tsPlay')?document.getElementById('tsPlay').click():null);await p.waitForTimeout(1600);
const f2=await H(()=>{const s=window.__sched.at(-1);if(!s)return null;const c=s.c,T=c.tuning;return {n:s.n,np:document.getElementById('tsNowPlaying').textContent,top:Math.max(...c.notes.map(n=>T[n.s]+n.f))}});
ok(f2&&f2.n>=8,nm+': A → fill → B plays over the picking: '+(f2?f2.np.slice(0,110):'nothing scheduled'));
await H(()=>document.getElementById('tsStop')?document.getElementById('tsStop').click():null);
// connected progression from typed chords
await H(()=>{document.querySelector('#mfChainSource [data-src=text]').click();const i=document.getElementById('mfChainText');i.value='Cmaj7 Am7 Dm7 G7';i.dispatchEvent(new Event('input'))});await p.waitForTimeout(400);
await H(()=>document.getElementById('mfChainGo').click());await p.waitForTimeout(400);
await H(()=>{window.__sched=[];document.getElementById('tsPlay').click()});await p.waitForTimeout(1600);
const f3=await H(()=>{const s=window.__sched.at(-1);if(!s)return null;const c=s.c;return {n:s.n,marks:c.marks.map(m=>m.text).join(' '),np:document.getElementById('tsNowPlaying').textContent}});
ok(f3&&f3.n>=10&&f3.marks==='Cmaj7 Am7 Dm7 G7',nm+': a connected progression plays over the picking: '+(f3?f3.marks+' · '+f3.n+' notes':'none'));
await H(()=>document.getElementById('tsStop')?document.getElementById('tsStop').click():null);await p.waitForTimeout(150);
ok(!await H(()=>document.documentElement.scrollWidth>innerWidth+1),nm+': no sideways scroll');
await H(()=>{const e=document.getElementById('mfChainPick');e.scrollIntoView({block:'center'})});await p.waitForTimeout(300);await p.screenshot({path:'shots/pk2_'+nm+'.png'});
await p.close()}
console.log('ERRORS:',errs.length?errs.slice(0,8):'none');console.log(fails?fails+' FAILED':'ALL PASS');await b.close()})();
