/* Source-checked starting lines, using the same editor and playback as personal melodies.
   HZ_FAMILIAR is embedded from fixtures/familiar-melodies.json by the build. */
/* Reserve the whole written overlap before committing a source line. The player
   puts an incoming grace at most .45 quarters early, at any tempo/speed. Plan
   for that window so a later tempo change cannot choke an independent voice.
   Ordinary moving notes may yield their string to the next picked grace;
   explicit continuing voices may not. See research/2026-12-31-source-reach.md. */
function hzSourcePositions(m){const ns=m.notes,times=[],preferred=[],held=[];let at=m.lead||0,prev=5;
 const link=n=>n.conn||(n.tie?'tie':n.leg?'h':'pick'),fits=(n,s)=>{const f=n.m-T[s],g=n.graceMidi;return f>=0&&f<=20&&(g==null||g-T[s]>=0&&g-T[s]<=22)};
 for(const n of ns){if(!Number.isInteger(n.m)||!Number.isFinite(n.len)||n.len<=0||n.graceMidi!=null&&!Number.isInteger(n.graceMidi))return null;
  times.push(at);const p=hzPos(n.m,prev,null,s=>fits(n,s)&&!held.some(h=>h.s===s&&h.end>at+1e-6))||hzPos(n.m,prev,null,s=>fits(n,s));
  if(!p)return null;preferred.push(p);if(n.ring>n.len)held.push({s:p.s,end:at+n.ring});prev=p.f;at+=n.len+(n.gap||0)}
 // Joined notes share a string, including every written part of a tie.
 const groups=[],owner=[];ns.forEach((n,i)=>{const p=ns[i-1],c=p&&link(p),joined=p&&(['h','p','sl','ss'].includes(c)||c==='tie'&&p.m===n.m);
  const g=joined?groups[owner[i-1]]:{ids:[]};if(!joined)groups.push(g);g.ids.push(i);owner.push(groups.indexOf(g))});
 for(const g of groups){g.domain=[];for(let s=0;s<6;s++)if(g.ids.every(i=>fits(ns[i],s)))g.domain.push({s,cost:[g.ids.filter(i=>preferred[i].s!==s).length,g.ids.reduce((a,i)=>a+Math.abs(ns[i].m-T[s]-preferred[i].f),0),
  preferred[g.ids.at(-1)].s===s?0:1]});if(!g.domain.length)return null}
 // Compare sounding intervals, not just the next main onset. Tied fragments
 // become one interval, exactly as in hzCreation; source objects stay intact.
 const phases=[];for(let i=0;i<ns.length;i++){const n=ns[i];let j=i;while(ns[j+1]&&link(ns[j])==='tie'&&ns[j+1].m===n.m)j++;
  phases.push({g:owner[i],m:n.m,a:times[i],b:Math.max(times[j]+ns[j].len,times[i]+(n.ring||n.len)),main:true,hold:n.ring>n.len});
  if(n.graceMidi!=null)phases.push({g:owner[i],m:n.graceMidi,a:times[i]-.45,b:times[i],main:false,hold:false});i=j}
 const edges=[],near=groups.map(()=>[]);
 for(let i=0;i<phases.length;i++)for(let j=i+1;j<phases.length;j++){const a=phases[i],b=phases[j];if(Math.min(a.b,b.b)-Math.max(a.a,b.a)<=1e-6)continue;
  const ok=(s,t)=>s===t?!(a.hold||b.hold||a.main&&b.main):a.m-T[s]===0||b.m-T[t]===0||Math.abs(a.m-T[s]-(b.m-T[t]))<=4;
  if(a.g===b.g){groups[a.g].domain=groups[a.g].domain.filter(p=>ok(p.s,p.s));continue}
  const e={a:a.g,b:b.g,ok};edges.push(e);near[a.g].push(e);near[b.g].push(e)}
 const chosen=groups.map(g=>g.domain.find(p=>g.ids.every(i=>preferred[i].s===p.s))||null),seen=new Set();
 const less=(a,b)=>!b||a[0]<b[0]||a[0]===b[0]&&(a[1]<b[1]||a[1]===b[1]&&a[2]<b[2]),add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
 for(let first=0;first<groups.length;first++){if(seen.has(first))continue;const component=[],queue=[first];seen.add(first);
  while(queue.length){const g=queue.pop();component.push(g);for(const e of near[g]){const k=e.a===g?e.b:e.a;if(!seen.has(k)){seen.add(k);queue.push(k)}}}
  const ce=edges.filter(e=>component.includes(e.a));if(component.every(g=>chosen[g])&&ce.every(e=>e.ok(chosen[e.a].s,chosen[e.b].s)))continue;
  // Only a failing overlap component is searched. Keep as many earlier string
  // choices as possible, then fret displacement and the exit position of joined
  // notes, leaving that anchor in place for the next note. A bounded
  // search keeps preflight responsive; it never commits a partial placement.
  const assigned=new Map();let best=null,bestCost=null,visits=0;
  const valid=(g,p)=>near[g].every(e=>{const k=e.a===g?e.b:e.a,q=assigned.get(k);return !q||(e.a===g?e.ok(p.s,q.s):e.ok(q.s,p.s))});
  const search=cost=>{if(++visits>50000)return;if(assigned.size===component.length){if(less(cost,bestCost)){bestCost=cost;best=new Map(assigned)}return}
   let next=null,options=null,bound=cost;for(const g of component)if(!assigned.has(g)){const opts=groups[g].domain.filter(p=>valid(g,p)).sort((a,b)=>a.cost[0]-b.cost[0]||a.cost[1]-b.cost[1]||a.cost[2]-b.cost[2]||b.s-a.s);if(!opts.length)return;bound=add(bound,opts[0].cost);if(!options||opts.length<options.length){next=g;options=opts}}
   if(bestCost&&!less(bound,bestCost))return;for(const p of options){assigned.set(next,p);search(add(cost,p.cost));assigned.delete(next)}};
  search([0,0,0]);if(!best)return null;for(const[g,p]of best)chosen[g]=p}
 return ns.map((n,i)=>({s:chosen[owner[i]].s,f:n.m-T[chosen[owner[i]].s]}))}
function hzSourceNotes(m){const positions=hzSourcePositions(m);if(!positions)return null;
 return m.notes.map((source,i)=>{const p=positions[i],note={...JSON.parse(JSON.stringify(source)),s:p.s,f:p.f,_m:source.m};
  if(source.graceMidi!=null)note.x={...note.x,grace:true,gf:source.graceMidi-T[p.s],gt:'n'};return note})}
function hzExampleInfo(){const p=$('hzExampleInfo');if(!p)return;const m=HZ_FAMILIAR.find(x=>x.id===hz.example);p.replaceChildren();p.hidden=!m;if(!m)return;
 p.append('Starting example: '+m.edition+'. ');if(m.focus)p.append(m.focus+' ');const a=document.createElement('a');a.href=m.source;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Score source';p.append(a,'. Try Diatonic, Borrowed, Pedal or Jazz with the same tempo and sound. Undo brings back your line and chord choices.')}
function hzInitExamples(){const sel=$('hzPreset');if(!sel||sel.querySelector('[data-hz-examples]'))return;const group=document.createElement('optgroup');group.label='Familiar melodies';group.dataset.hzExamples='';
 HZ_FAMILIAR.forEach(m=>{const o=document.createElement('option');o.value='example:'+m.id;o.textContent=m.pickerLabel||m.title;group.append(o)});sel.append(group);
 const p=document.createElement('p');p.id='hzExampleInfo';p.className='micro';p.hidden=true;sel.closest('label').after(p);hzExampleInfo()}
function hzLoadExample(id){const m=HZ_FAMILIAR.find(x=>x.id===id);if(!m)return false;if(hzLockBlock())return false;
 // Validate every pitch before changing anything. Never octave-shift an example to fit a tuning.
 const notes=hzSourceNotes(m);if(!notes){hzSay('Could not place this example with its grace notes and held voices in the current tuning and capo. Your line is unchanged.');return false}
 hzSnapshot(null,null,true);stopAll();hz.notes=notes;hz.lead=m.lead;hz.ts=m.ts.slice();hz.example=m.id;
 // Set the source key directly: the key-change listener would transpose the melody.
 $('hzKey').value=String(m.key);$('hzMode').value=m.mode;hz.lastK=m.key;hz.lastMode=m.mode;hzRenderPad();hzSelectOnly(null);hz.selRest=null;hz.loopR=null;hz.cur={t:0,s:4};
 const manual=$('hzRhythm').value==='manual';if(manual)$('hzRhythm').value='bar';hz.style='diatonic';
 // The optional let-ring texture would lengthen source notes and fill written rests.
 // Use written lengths in memory; leave the stored playback preference untouched.
 hzView().ringAll=false;hzChanged();hzExampleInfo();
 hzSay(m.title+' loaded in '+m.ts.join('/')+' with its source timing and note lengths. '+(manual?'Chords are once per bar. ':'')+'Tempo and tone stay as set. Undo restores your previous line.');return true}
window.GuitarLabHzExamples={list:()=>HZ_FAMILIAR.map(m=>({id:m.id,title:m.title,edition:m.edition,source:m.source})),load:hzLoadExample};
