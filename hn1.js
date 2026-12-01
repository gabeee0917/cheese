// v73 Riff Vault ✦ Turn into…: “▶ plays: Just the new part · With my riff”
const {chromium}=require('playwright');const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);
const SHOT=(process.env.GL_SHOTS||require('os').tmpdir())+'/';
const T=[40,45,50,55,59,64],at=m=>{for(let s=5;s>=0;s--){const f=m-T[s];if(f>=0&&f<=4)return {s,f}}};
let t=0;const RIFF={name:'Little motif',bpm:88,ts:[4,4],tuning:T,tuningName:'Standard',capo:0,tone:'clean',marks:[],bars:2,notes:[[64,1],[67,1],[64,1],[62,1],[60,2],[62,1],[64,1]].map(([m,d],i)=>{const n={id:'n'+i,...at(m),t,d,v:.8,x:{}};t+=d;return n})};
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h,nm] of [[1440,1000,'d'],[390,844,'m']]){const ctx=await b.newContext({viewport:{width:w,height:h}});const p=await ctx.newPage();
p.on('pageerror',e=>errs.push(nm+' PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/file:|net::/.test(m.text()))errs.push(nm+' console '+m.text().slice(0,160))});
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(1500);const H=(f,a)=>p.evaluate(f,a);
// record what ▶ hands the guitar engine
await H(()=>{const V=window.GuitarLabVault,orig=V.playExt;window.__cr=[];V.playExt=(cr,o)=>{window.__cr.push(JSON.parse(JSON.stringify(cr)));return orig(cr,o)}});
const open=async()=>{const id=await H(r=>window.GuitarLabVault.importCreation(r),RIFF);await H(()=>document.querySelector('#lab nav button[data-tab=vault]').click());await p.waitForTimeout(400);await H(id=>window.GuitarLabVault.open(id),id);await p.waitForTimeout(400);await H(()=>document.getElementById('rvTurn').click());await p.waitForTimeout(300)};
await open();
const seg=()=>H(()=>[...document.querySelectorAll('#rvTurnHost [data-rthear]')].map(b=>b.textContent+(b.classList.contains('on')?'*':'')).join(' | '));
const hint=()=>H(()=>document.querySelector('#rvTurnHost .rtHint')?.textContent||'');
ok(/Just the new part\*/.test(await seg()),nm+': ▶ plays switch is there, Just the new part by default · '+await seg());
console.log('   '+await hint());
const play=async(i)=>{await H(()=>{window.__cr=[]});await H(i=>document.querySelectorAll('#rvTurnHost .rtDev [data-rt=hear]')[i].click(),i);await p.waitForTimeout(500);
 const s=await H(()=>({cr:window.__cr[0],msg:document.querySelector('#rvTurnHost .rtStatus').textContent,name:null}));await H(i=>{const b=document.querySelectorAll('#rvTurnHost .rtDev [data-rt=hear]')[i];if(b&&/Stop/.test(b.textContent))b.click()},i);await p.waitForTimeout(150);return s};
const item=(id)=>H(([id,r])=>{const D=window.GuitarLabMotif;const d=D.develop(r,{});return {it:d.items.find(x=>x.id===id),L:d.m.L}},[id,RIFF]);
// Answer it, first card
let s=await play(0);const n0=RIFF.notes.length;
let a=await H(()=>{const D=window.GuitarLabMotif;const c=document.querySelector('#rvTurnHost .rtDev b').textContent;return c});
ok(s.cr&&s.cr.notes.length>0&&s.cr.notes.length<=12&&Math.min(...s.cr.notes.map(n=>n.t))<1.01&&/just “/.test(s.msg),nm+`: Answer ▶ plays just the answer (${s.cr&&s.cr.notes.length} notes, first at beat ${s.cr&&Math.min(...s.cr.notes.map(n=>n.t))}) · ${s.msg}`);
// switch to With my riff
await H(()=>document.querySelector('#rvTurnHost [data-rthear=all]').click());await p.waitForTimeout(200);
ok(/With my riff\*/.test(await seg())&&/your riff, then/.test(await hint()),nm+': With my riff · hint: '+(await hint()).slice(-45));
let s2=await play(0);ok(s2.cr&&s2.cr.notes.length===s.cr.notes.length+n0&&/then “/.test(s2.msg),nm+`: With my riff ▶ plays your ${n0} notes then the answer (${s2.cr&&s2.cr.notes.length}) · ${s2.msg}`);
// sections
await H(()=>document.querySelector('#rvTurnHost .rtTab[data-tab=section]').click());await p.waitForTimeout(300);
const names=await H(()=>[...document.querySelectorAll('#rvTurnHost .rtDev b')].map(b=>b.textContent));
let wh=await play(0);
await H(()=>document.querySelector('#rvTurnHost [data-rthear=new]').click());await p.waitForTimeout(200);
let s3=await play(0);const L=8;
ok(s3.cr&&wh.cr&&s3.cr.notes.length<wh.cr.notes.length&&s3.cr.notes.every(n=>n.t>=0)&&/from where your riff ends/.test(s3.msg)&&s3.cr.bars<wh.cr.bars,nm+`: section “${names[0]}” ▶ skips your riff (${wh.cr&&wh.cr.notes.length} → ${s3.cr&&s3.cr.notes.length} notes, ${wh.cr&&wh.cr.bars} → ${s3.cr&&s3.cr.bars} bars) · ${s3.msg}`);
const bi=names.findIndex(x=>/A B part/.test(x));if(bi>=0){const sb=await play(bi);ok(sb.cr&&!/from where/.test(sb.msg),nm+': the B part (no riff in it) still plays whole · '+sb.msg)}
// the shifted part lines up: compare with the whole part minus the riff
const tail=wh.cr.notes.filter(n=>n.t>=L-1e-4).map(n=>[n.s,n.f,+(n.t-L).toFixed(3)].join()).sort().join(' ');
ok(tail===s3.cr.notes.map(n=>[n.s,n.f,+n.t.toFixed(3)].join()).sort().join(' '),nm+': the new part is exactly the end of the whole part, moved to the start');
// remembered after reload
await p.reload();await p.waitForTimeout(1500);await open();
ok(/Just the new part\*/.test(await seg()),nm+': choice remembered after reload · '+await seg());
await H(()=>document.querySelector('#rvTurnHost [data-rthear=all]').click());await p.reload();await p.waitForTimeout(1500);await open();
ok(/With my riff\*/.test(await seg()),nm+': With my riff remembered too');await H(()=>document.querySelector('#rvTurnHost [data-rthear=new]').click());
ok(!await H(()=>document.documentElement.scrollWidth>innerWidth+1),nm+': no sideways scroll');
await H(()=>document.querySelector('#rvTurnHost [data-rthear]').scrollIntoView({block:'center'}));await p.waitForTimeout(200);await p.screenshot({path:SHOT+'hn1-'+nm+'.png'});await ctx.close()}
console.log('ERRORS:',errs.length?errs.join(' | '):'none');await b.close()})();
