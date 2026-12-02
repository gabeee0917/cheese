// v64 open-string embellishments in Fills & connections
const {chromium}=require('playwright');
const ok=(c,m)=>console.log((c?'PASS ':'FAIL ')+m);
const SHOT=(process.env.GL_SHOTS||require('os').tmpdir())+'/';
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h,nm] of [[1440,1000,'d'],[390,844,'m']]){
const ctx=await b.newContext({viewport:{width:w,height:h}});const p=await ctx.newPage();
// since 3 Dec the page opens in Simple (fills by genre); this test is about the Detailed view
await p.addInitScript(()=>{try{if(!localStorage.getItem('guitarlab-fill-view'))localStorage.setItem('guitarlab-fill-view','detailed')}catch(e){}});
p.on('pageerror',e=>errs.push(nm+' PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/file:|net::/.test(m.text()))errs.push(nm+' console '+m.text().slice(0,160))});
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(1500);const H=(f,a)=>p.evaluate(f,a);
await H(()=>document.querySelector('#lab nav button[data-tab=transLab]').click());await p.waitForTimeout(800);
// 1 the box is there, under Texture, and in sync with the menu
let s=await H(()=>{const q=document.getElementById('mfOpenQuick'),o=document.getElementById('mfOpen'),r=q.closest('label').getBoundingClientRect();return {q:!!q,checked:q.checked,menu:[...o.options].map(x=>x.value).join(','),vis:r.width>0&&r.height>0,w:Math.round(r.width)}});
ok(s.q&&!s.checked&&/feature/.test(s.menu)&&s.vis,nm+': Open-string embellishments box shows, off by default; the menu has it too · '+s.menu+' · '+s.w+'px');
await H(()=>{const o=document.getElementById('mfOpen');o.value='feature';o.dispatchEvent(new Event('change'))});
ok(await H(()=>document.getElementById('mfOpenQuick').checked),nm+': choosing it in Fretboard & touch ticks the box');
await H(()=>{const o=document.getElementById('mfOpen');o.value='allow';o.dispatchEvent(new Event('change'))});
ok(await H(()=>!document.getElementById('mfOpenQuick').checked),nm+': and back');
// 2 C → G in C, tick, generate
await H(()=>{const set=(id,v)=>{const e=document.getElementById(id);e.value=v;e.dispatchEvent(new Event('change'))};set('tsFromRoot','0');set('tsFromQuality','maj');set('tsToRoot','7');set('tsToQuality','maj');const k=document.getElementById('tsKey');k.value=[...k.options].find(o=>/^0\|major/.test(o.value)||o.value==='0').value;k.dispatchEvent(new Event('change'))});
await p.waitForTimeout(300);
const grips=await H(()=>[document.getElementById('tsFromShape').selectedOptions[0]?.textContent,document.getElementById('tsToShape').selectedOptions[0]?.textContent]);
await H(()=>document.getElementById('mfOpenQuick').click());await p.waitForTimeout(200);
s=await H(()=>({menu:document.getElementById('mfOpen').value,msg:document.getElementById('tsGenerateStatus').textContent}));
ok(s.menu==='feature'&&/Open strings on/.test(s.msg),nm+': ticking sets the menu · '+s.msg);
let opens=0,tot=0,hp=0,ring=0,whys=[];
for(let k=0;k<5;k++){await H(k=>document.getElementById(k?'mfResultNext':'tsGenerate').click(),k);await p.waitForTimeout(400);
 const r=await H(()=>{const why=(document.getElementById('tsExplanation').textContent.match(/[^\n]*(Open [A-Za-z ]+ string|open [A-Za-z ]+ rings|Hammer-on from the open|Pull-off to the open)[^\n]*/g)||[]).map(x=>x.trim().slice(0,90));const tab=document.getElementById('tsTab').innerText;return {why,tab:tab.slice(0,400)}});
 whys.push(...r.why);if(k===0)console.log('   grips',grips.join(' → '),'\n'+r.tab.split('\n').slice(0,9).join('\n'));}
ok(whys.length>=3,nm+': open-string moves are named in the explanations · '+[...new Set(whys)].slice(0,4).join(' | '));
// 3 plays, with no errors
await H(()=>document.getElementById('tsPlay')?.click());await p.waitForTimeout(900);
ok(await H(()=>/Playing|Preparing|Attack/.test(document.getElementById('tsNowPlaying').textContent)),nm+': it plays · '+await H(()=>document.getElementById('tsNowPlaying').textContent.slice(0,60)));
await H(()=>document.getElementById('tsStop')?.click());
// 4 Randomize all keeps it on
await H(()=>document.getElementById('mfRandomize').click());await p.waitForTimeout(2500);
ok(await H(()=>document.getElementById('mfOpen').value==='feature'&&document.getElementById('mfOpenQuick').checked),nm+': Randomize all keeps open strings on');
// 5 untick → back to Allowed
await H(()=>document.getElementById('mfOpenQuick').click());
ok(await H(()=>document.getElementById('mfOpen').value==='allow'),nm+': unticking goes back to Allowed');
ok(!await H(()=>document.documentElement.scrollWidth>innerWidth+1),nm+': no sideways scroll');
await H(()=>document.getElementById('mfOpenQuick').click());
await H(()=>document.getElementById('mfOpenQuick').scrollIntoView({block:'center'}));await p.waitForTimeout(200);
await p.screenshot({path:SHOT+'op-'+nm+'.png'});
await ctx.close()}
console.log('ERRORS:',errs.length?errs.join(' | '):'none');await b.close()})();
