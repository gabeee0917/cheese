// v68 harmonizer Motif tool with the new ideas + generator Build on
const {chromium}=require('playwright');const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);
const T=[40,45,50,55,59,64],at=m=>{for(let s=5;s>=0;s--){const f=m-T[s];if(f>=0&&f<=4)return {s,f}}};
let t=0;const RIFF={name:'Little motif',bpm:88,ts:[4,4],tuning:T,capo:0,tone:'clean',marks:[],bars:4,notes:[[64,1],[67,1],[64,1],[62,1],[60,2],[62,1],[64,1]].map(([m,d],i)=>{const n={id:'n'+i,...at(m),t,d,v:.8,x:{}};t+=d;return n})};
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h,nm] of [[1440,1000,'d'],[390,844,'m']]){const ctx=await b.newContext({viewport:{width:w,height:h}});const p=await ctx.newPage();
p.on('pageerror',e=>errs.push(nm+' PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/file:|net::/.test(m.text()))errs.push(nm+' console '+m.text().slice(0,160))});
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(1500);const H=(f,a)=>p.evaluate(f,a);
const id=await H(r=>window.GuitarLabVault.importCreation(r),RIFF);
// harmonizer
await H(()=>document.querySelector('#lab nav button[data-tab=harmonizer]').click());await p.waitForTimeout(700);
await H(id=>{const s=document.getElementById('hzVaultImp');s.dispatchEvent(new Event('focus'));s.value=id;s.dispatchEvent(new Event('change'))},id);await p.waitForTimeout(400);
let s=await H(()=>document.getElementById('hzStatus').textContent);
ok(/Write & develop → Motif/.test(s),nm+': bringing a riff in points to the Motif tool · '+s.slice(0,140));
await H(()=>{const d=document.getElementById('hzIdeas');d.open=true;d.dispatchEvent(new Event('toggle'))});await p.waitForTimeout(200);
await H(()=>document.querySelector('#hzIdTabs .hzTechTab[data-k=motif]').click());await p.waitForTimeout(300);
s=await H(()=>[...document.querySelectorAll('#hzIdPane .hzVCard b, #hzIdPane .hzCard b, #hzIdPane b')].map(b=>b.textContent).filter(x=>x.length<40));
ok(s.includes('Same start, comes home')&&s.includes('Grow it into a sentence')&&s.includes('Answer')&&s.includes('Build a phrase'),nm+': Motif has the new ideas next to the old ones · '+s.join(', ').slice(0,260));
const n0=await H(()=>document.querySelectorAll('#hzTL .tl-note, #hzTL [data-i]').length);console.log('   n0 '+n0);
await H(()=>{const card=[...document.querySelectorAll('#hzIdPane b')].find(b=>b.textContent==='Grow it into a sentence').closest('div[class]');const add=[...card.parentElement.querySelectorAll('button')].find(x=>/Add after it/.test(x.textContent))||[...card.querySelectorAll('button')].find(x=>/Add after it/.test(x.textContent));add.click()});await p.waitForTimeout(300);
s=await H(()=>({n:document.querySelectorAll('#hzTL .tl-note, #hzTL [data-i]').length,say:document.getElementById('hzStatus').textContent}));ok(s.n>n0+15,nm+': Add after it grows the melody into a sentence · '+n0+' → '+s.n+' notes · '+s.say);
// generator
await H(()=>document.querySelector('#lab nav button[data-tab=progGen]').click());await p.waitForTimeout(500);await H(()=>{document.getElementById('hpRiffD').open=true;document.getElementById('hpRiffD').dispatchEvent(new Event('toggle'))});await p.waitForTimeout(200);
await H(id=>{const s=document.getElementById('rtRiffSel');s.dispatchEvent(new Event('focus'));s.value=id;s.dispatchEvent(new Event('change'))},id);await p.waitForTimeout(200);
await H(()=>{const s=document.getElementById('rtBuildSel');s.value='sec-period';s.dispatchEvent(new Event('change'))});await p.waitForTimeout(300);
s=await H(()=>({hint:document.querySelector('#hpRiffBody .rtHint').textContent,fit:document.querySelector('#hpRiffBody .rtFit .rtCh').textContent.trim()}));
ok(/4 bars/.test(s.hint)&&/Once/i.test(s.hint),nm+': Build on: question & answer → chords for 4 bars · '+s.fit+' · '+s.hint.slice(0,80));
await H(()=>document.querySelector('#hpRiffBody .rtUse').click());await p.waitForTimeout(300);
s=await H(()=>({n:document.querySelectorAll('#hpResult .hpChord').length,st:document.getElementById('hpStatus').textContent}));ok(s.n===4,nm+': Use loads 4 chords · '+s.st.slice(0,110));
await H(()=>document.getElementById('hpRiffHear').click());await p.waitForTimeout(1200);ok(await H(()=>window.GuitarLabVault.isPlayingExt()),nm+': ▶ With my riff plays the question & answer');await H(()=>document.getElementById('hpStop').click());
ok(!await H(()=>document.documentElement.scrollWidth>innerWidth+1),nm+': no sideways scroll');await ctx.close()}
console.log('ERRORS:',errs.length?errs.join(' | '):'none');await b.close()})();
