// Midnight look (night/): new browsers start in Midnight; a browser that had Daylight switches once and keeps everything saved;
// Settings can pick Daylight / After hours / Midnight and the choice survives a reload (no flash to another look);
// the tools follow a live change; no white text on the light accent; no sideways scroll on a phone.
const {chromium}=require('playwright');
let F;// served over http: a reload of a file:// page in a fresh test browser can lose localStorage, which no real visitor sees
const errs=[];const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)errs.push(m)};
const look=p=>p.evaluate(()=>({t:document.documentElement.dataset.theme,pal:document.documentElement.dataset.palette||'',bg:getComputedStyle(document.body).backgroundColor,meta:document.querySelector('meta[name=theme-color]').content}));
async function pickTheme(p,v){
  await p.evaluate(()=>document.querySelector('[data-tab="settings"]').click());await p.waitForTimeout(500);
  await p.selectOption('#settings select[name=theme]',v);
  await p.evaluate(()=>document.querySelector('#settings-form').requestSubmit());await p.waitForTimeout(400);
}
(async()=>{const srv=require('http').createServer((q,r)=>{r.writeHead(200,{'content-type':'text/html; charset=utf-8'});require('fs').createReadStream(__dirname+'/current.html').pipe(r)});await new Promise(r=>srv.listen(0,'127.0.0.1',r));F='http://127.0.0.1:'+srv.address().port+'/';
 const b=await chromium.launch();
 // 1) a new browser
 {const c=await b.newContext({viewport:{width:1440,height:900}});const p=await c.newPage();p.on('pageerror',e=>errs.push('PAGEERR '+e.message));
  await p.goto(F);await p.waitForTimeout(2000);const l=await look(p);
  ok(l.t==='dark'&&l.pal==='midnight','new browser starts in Midnight ('+JSON.stringify(l)+')');
  ok(l.bg==='rgb(9, 9, 11)','Midnight canvas is near black ('+l.bg+')');
  ok(l.meta==='#09090b','phone status bar colour matches');
  // the select offers all three, Midnight selected
  await p.evaluate(()=>document.querySelector('[data-tab="settings"]').click());await p.waitForTimeout(500);
  const opts=await p.evaluate(()=>[...document.querySelectorAll('#settings select[name=theme] option')].map(o=>o.value+(o.selected?'*':'')));
  ok(JSON.stringify(opts)==='["midnight*","light","dark"]','Appearance offers Midnight, Daylight, After hours ('+opts+')');
  // white-on-white check: every element whose background is the accent has dark text
  const bad=await p.evaluate(()=>{const out=[];for(const t of ['today','harmonizer','transLab','voicings','backing','fretExplorer','settings']){const el=document.querySelector(`[data-tab="${t}"]`);el&&el.click();
    for(const e of document.querySelectorAll('#studio-content *, .studio-sidebar *')){const cs=getComputedStyle(e);if(cs.backgroundColor!=='rgb(228, 228, 231)')continue;if(!e.childNodes.length||![...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))continue;const r=e.getBoundingClientRect();if(!r.width)continue;
      const m=/rgba?\((\d+), (\d+), (\d+)/.exec(cs.color);if(m&&(+m[1]+ +m[2]+ +m[3])>450)out.push(t+':'+e.tagName+'.'+e.className);}}return out.slice(0,6)});
  ok(bad.length===0,'no light text on the light accent '+JSON.stringify(bad));
  await c.close();}
 // 2) a browser that had Daylight and saved things: switched once, everything kept
 {const c=await b.newContext({viewport:{width:1440,height:900}});const p=await c.newPage();
  const studio={version:1,settings:{name:'Maddie',weeklyGoal:150,dailyGoal:30,theme:'light',tuning:'standard',leftHanded:false},notes:[{id:'n1',title:'NTKEEP note',body:'keep me',category:'idea',key:'C',date:'2026-12-01T00:00:00.000Z'}],sessions:[],read:[]};
  await p.addInitScript(s=>{if(!localStorage.getItem('nt-test-seeded')){localStorage.setItem('nt-test-seeded','1');localStorage.setItem('guitarlab-studio-v1',JSON.stringify(s));localStorage.setItem('guitarlab-vault-v1','{"NTKEEP":1}');}},studio);
  await p.goto(F);await p.waitForTimeout(2000);let l=await look(p);
  ok(l.pal==='midnight','a Daylight browser switches to Midnight once');
  const st=await p.evaluate(()=>JSON.parse(localStorage.getItem('guitarlab-studio-v1')));
  ok(st.settings.theme==='midnight'&&st.settings.name==='Maddie'&&st.notes.length===1&&st.notes[0].title==='NTKEEP note','the switch is saved and the notes and name are kept');
  ok(await p.evaluate(()=>localStorage.getItem('guitarlab-vault-v1'))==='{"NTKEEP":1}','other saved data untouched');
  // pick Daylight, reload: stays Daylight (the one-time switch never runs again, the early script agrees)
  await pickTheme(p,'light');l=await look(p);ok(l.t==='light'&&!l.pal,'Daylight from Settings');
  await p.reload();const early=await p.evaluate(()=>document.documentElement.dataset.theme+'/'+(document.documentElement.dataset.palette||''));
  await p.waitForTimeout(1500);l=await look(p);ok(l.t==='light'&&!l.pal&&early==='light/','Daylight stays after a reload ('+early+')');
  // After hours
  await pickTheme(p,'dark');l=await look(p);ok(l.t==='dark'&&!l.pal&&l.bg==='rgb(22, 30, 25)','After hours unchanged ('+l.bg+')');
  await p.reload();await p.waitForTimeout(1500);l=await look(p);ok(l.t==='dark'&&!l.pal,'After hours stays after a reload ('+l.t+'/'+l.pal+')');
  // back to Midnight, and a tool follows the live change
  await p.evaluate(()=>document.querySelector('[data-tab="keyChain"]').click());await p.waitForTimeout(3000);
  const fbg=async()=>{const h=await p.$('#keyChain iframe');const f=h&&await h.contentFrame();return f?f.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue('--canvas').trim()):'none'};
  const before=await fbg();await pickTheme(p,'midnight');await p.waitForTimeout(600);const after=await fbg();
  l=await look(p);ok(l.pal==='midnight','Midnight from Settings');
  ok(before!==after&&/#09090b/i.test(after),'tools follow the change live ('+before+' -> '+after+')');
  const st2=await p.evaluate(()=>JSON.parse(localStorage.getItem('guitarlab-studio-v1')));
  ok(st2.notes.length===1&&st2.settings.name==='Maddie','notes and name still there after all the switching');
  await c.close();}
 // 3) phone: no sideways scroll in Midnight
 {const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});const p=await c.newPage();await p.goto(F);await p.waitForTimeout(2000);
  const sx=[];for(const t of ['today','transLab','settings','fretExplorer']){await p.evaluate(t=>document.querySelector(`[data-tab="${t}"]`).click(),t);await p.waitForTimeout(500);if(await p.evaluate(()=>document.documentElement.scrollWidth>document.documentElement.clientWidth))sx.push(t);}
  ok(sx.length===0,'phone, no sideways scroll '+sx);
  if(process.env.GL_SHOTS)await p.screenshot({path:process.env.GL_SHOTS+'/nt1_phone.png'});
  await c.close();}
 await b.close();srv.close();
 console.log(errs.length?'ERRORS '+errs.length+'\n'+errs.join('\n'):'ERRORS none');process.exit(errs.length?1:0);
})();
