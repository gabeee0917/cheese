
/* ---------- helpers shared by library & editor ---------- */
const barQ=c=>c.ts[0]*4/c.ts[1];
const beatQ=c=>4/c.ts[1];
const msPerQ=c=>60000/c.bpm;
const songEndQ=c=>(c.perc||[]).reduce((m,h)=>Math.max(m,h.t+.25),c.notes.reduce((m,n)=>Math.max(m,n.t+n.d),0));
const totalQ=c=>Math.max(c.bars*barQ(c),songEndQ(c));
function fmtTime(ms){const neg=ms<0;ms=Math.abs(ms);const m=Math.floor(ms/60000),s=Math.floor(ms/1000)%60,r=Math.round(ms%1000);return (neg?'−':'')+m+':'+String(s).padStart(2,'0')+'.'+String(r).padStart(3,'0')}
function posLabel(c,q){const bq=barQ(c),bt=beatQ(c),bar=Math.floor(q/bq+EPS),rem=q-bar*bq,beat=rem/bt;return `Bar ${bar+1} · beat ${(beat+1).toFixed(Math.abs(beat-Math.round(beat))<.005?0:2)}`}
function ago(ts){const d=(Date.now()-ts)/1000;if(d<60)return 'just now';if(d<3600)return Math.floor(d/60)+' min ago';if(d<86400)return Math.floor(d/3600)+' h ago';if(d<86400*7)return Math.floor(d/86400)+' d ago';return new Date(ts).toLocaleDateString()}
function tuningLabel(c){return c.tuningName||c.tuning.map(pc).join('')}
function miniPreview(c){const bq=barQ(c),len=Math.min(totalQ(c),bq*8)||bq*4,W=220,H=54;let s=`<svg viewBox="0 0 ${W} ${H}" class="rv-mini" aria-hidden="true">`;for(let i=0;i<6;i++){const y=6+i*8.4;s+=`<line x1="0" x2="${W}" y1="${y}" y2="${y}"/>`}
 for(let b=0;b<=len/bq+EPS;b++){const x=b*bq/len*W;s+=`<line class="b" x1="${x}" x2="${x}" y1="6" y2="48"/>`}
 c.notes.forEach(n=>{if(n.t>len)return;const x=n.t/len*W,y=6+(5-n.s)*8.4,w=Math.max(3,n.d/len*W);s+=`<rect x="${x.toFixed(1)}" y="${(y-2.4).toFixed(1)}" width="${w.toFixed(1)}" height="4.8" rx="2.4"/>`});return s+'</svg>'}
function toast(msg){const t=D.getElementById('studio-toast');if(t){t.textContent=msg;t.classList.add('show');clearTimeout(toast._t);toast._t=setTimeout(()=>t.classList.remove('show'),2600)}}
function download(name,text,type){if(W.glSave)return W.glSave(text,name,type);const a=D.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;D.body.append(a);a.click();a.remove()}

/* ---------- library ---------- */
function tuningOptions(sel){return allTunings().map(([n,arr,own])=>`<option value="${esc(JSON.stringify(arr))}" data-name="${esc(n)}" ${sel&&sel===n?'selected':''}>${esc(n)}${own?' (yours)':''}</option>`).join('')}
function renderLibrary(){stopPlay();V.view='library';V.c=null;const root=V.root;if(!root)return;
 const items=[...store.items].sort((a,b)=>b.updated-a.updated),q=V.filter.trim().toLowerCase(),shown=q?items.filter(c=>c.name.toLowerCase().includes(q)):items;
 root.innerHTML=`<div class="s-pagehead rv-head"><div><div class="s-kicker">Your creations</div><h1>Riff Vault</h1><p>Write tab for your own riffs and songs, add lyrics and notes, and hear it played back.</p></div><div class="rv-head-act"><button type="button" class="s-btn" id="rvImportBtn">Import</button><button type="button" class="s-btn primary" id="rvNew">＋ New creation</button></div></div>
 <input type="file" id="rvImportFile" accept=".json,application/json" hidden>
 <div id="rvNewForm"></div>
 ${items.length?`${items.length>6?`<div class="rv-filter"><input type="search" id="rvFilter" placeholder="Find a creation…" value="${esc(V.filter)}" aria-label="Find a creation"></div>`:''}<div class="rv-grid">${shown.map(c=>`<article class="rv-card s-card" data-id="${esc(c.id)}"><button type="button" class="rv-card-open" data-open="${esc(c.id)}" aria-label="Open ${esc(c.name)}">${miniPreview(c)}<h3>${esc(c.name)}</h3><p class="rv-card-meta">♩ ${c.bpm} · ${c.ts[0]}/${c.ts[1]} · ${esc(tuningLabel(c))}${c.capo?` · capo ${c.capo}`:''}</p><p class="rv-card-meta">${Math.ceil(totalQ(c)/barQ(c))} bars · ${c.notes.length} note${c.notes.length===1?'':'s'}${c.comments.length?` · ${c.comments.length} comment${c.comments.length===1?'':'s'}`:''} · edited ${ago(c.updated)}</p></button><div class="rv-card-act">${V.confirmDel===c.id?`<span class="rv-confirm">Delete for good?</span><button type="button" class="s-btn rv-danger" data-del-yes="${esc(c.id)}">Delete</button><button type="button" class="s-btn" data-del-no>Keep</button>`:`<button type="button" class="s-btn" data-dup="${esc(c.id)}">Duplicate</button><button type="button" class="s-btn" data-del="${esc(c.id)}" aria-label="Delete ${esc(c.name)}">Delete</button>`}</div></article>`).join('')}</div>${q&&!shown.length?'<p class="rv-empty-note">No creations match that.</p>':''}`:''}`;
 $('rvNew').addEventListener('click',showNewForm);
 $('rvImportBtn').addEventListener('click',()=>$('rvImportFile').click());$('rvImportFile').addEventListener('change',e=>importFile(e.target.files[0]));
 const f=$('rvFilter');if(f)f.addEventListener('input',()=>{V.filter=f.value;const pos=f.selectionStart;renderLibrary();const f2=$('rvFilter');f2.focus();f2.setSelectionRange(pos,pos)});
 root.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',()=>openCreation(b.dataset.open)));
 root.querySelectorAll('[data-dup]').forEach(b=>b.addEventListener('click',()=>{const src=store.items.find(c=>c.id===b.dataset.dup);if(!src)return;const cp=sanitize(JSON.parse(JSON.stringify(src)));cp.id='rv'+uid();cp.name=(src.name+' (copy)').slice(0,80);cp.created=cp.updated=Date.now();store.items.push(cp);persistNow();renderLibrary();toast('Duplicated.')}));
 root.querySelectorAll('[data-del]').forEach(b=>b.addEventListener('click',()=>{V.confirmDel=b.dataset.del;renderLibrary()}));
 root.querySelectorAll('[data-del-no]').forEach(b=>b.addEventListener('click',()=>{V.confirmDel=null;renderLibrary()}));
 root.querySelectorAll('[data-del-yes]').forEach(b=>b.addEventListener('click',()=>{store.items=store.items.filter(c=>c.id!==b.dataset.delYes);V.confirmDel=null;persistNow();renderLibrary();toast('Deleted.')}));
 if(!items.length)showNewFormHint()}
function showNewFormHint(){/* empty vault: nothing else on the page, just the button */}
function exampleCreation(){const c=blank({name:'Example riff',bpm:92,tone:'bright',bars:3});
 const N=(s,f,t,d,x)=>({id:'n'+uid(),s,f,t,d,v:.8,x:x||{}});
 c.notes=[N(3,5,0,.5,{leg:true,acc:1}),N(3,7,.5,.5),N(4,5,1,.5),N(4,8,1.5,.5,{leg:true}),N(4,5,2,.5),N(3,7,2.5,1.5,{bend:'bend',bamt:2,vib:1}),
  N(3,7,4,.5,{sl:'legato'}),N(3,9,4.5,.5),N(2,7,5,.5,{pm:true}),N(1,7,5.5,.5,{pm:true}),N(0,5,6,.5,{pm:true}),N(0,5,6.5,.5,{dead:true}),N(1,12,7,1,{harm:'N',lr:true})];
 const M=(lane,t,text)=>({id:'m'+uid(),lane,t,text});
 c.marks=[M('section',0,'Call'),M('section',4,'Answer'),M('chord',0,'Am'),M('chord',2,'C'),M('chord',4,'Am'),M('lyric',0,'Here'),M('lyric',1,'comes'),M('lyric',2,'the'),M('lyric',2.5,'hook')];
 c.comments=[{id:'c'+uid(),t0:0,t1:2,text:'This is a comment. Drag across the Comments lane to add your own, or select notes and press C.',color:COMMENT_COLORS[0],created:Date.now()}];
 return sanitize(c)||c}
function showNewForm(){const box=$('rvNewForm');if(!box)return;if(box.innerHTML){box.innerHTML='';return}
 box.innerHTML=`<form class="s-card rv-newform" id="rvNewF"><h2>New creation</h2><div class="rv-fields"><label class="rv-f rv-f-wide"><span>Name</span><input id="rvNName" maxlength="80" placeholder="e.g. Sunday riff" required></label>
 <label class="rv-f"><span>Tempo (BPM)</span><input id="rvNBpm" type="number" min="20" max="400" value="90"></label>
 <label class="rv-f"><span>Time signature</span><span class="rv-ts"><select id="rvNTsN">${Array.from({length:16},(_,i)=>`<option ${i+1===4?'selected':''}>${i+1}</option>`).join('')}</select>/<select id="rvNTsD"><option>2</option><option selected>4</option><option>8</option><option>16</option></select></span></label>
 <label class="rv-f"><span>Tuning</span><select id="rvNTun">${tuningOptions('Standard')}</select></label>
 <label class="rv-f"><span>Capo</span><select id="rvNCapo">${Array.from({length:13},(_,i)=>`<option value="${i}">${i?'Fret '+i:'None'}</option>`).join('')}</select></label>
 <label class="rv-f"><span>Sound</span><select id="rvNTone">${Object.entries(TONES).map(([k,t])=>`<option value="${k}">${t.label}</option>`).join('')}</select></label></div>
 <div class="rv-newform-act"><button type="button" class="s-btn" id="rvNCancel">Cancel</button><button type="submit" class="s-btn primary">Create and start writing</button></div>
 <p class="rv-newform-ex">First time here? <button type="button" class="rv-linkbtn" id="rvNExample">Open an example riff</button> to see and hear what the Vault can do.</p></form>`;
 $('rvNName').focus();$('rvNCancel').addEventListener('click',()=>{box.innerHTML=''});
 $('rvNExample').addEventListener('click',()=>{const c=exampleCreation();store.items.push(c);persistNow();box.innerHTML='';openCreation(c.id,false);toast('Example riff opened. Press ▶ Play to hear it, then change anything.')});
 $('rvNewF').addEventListener('submit',e=>{e.preventDefault();const tun=$('rvNTun'),opt=tun.options[tun.selectedIndex];const c=blank({name:($('rvNName').value.trim()||'Untitled idea').slice(0,80),bpm:clamp(Math.round(+$('rvNBpm').value||90),20,400),ts:[+$('rvNTsN').value,+$('rvNTsD').value],tuning:JSON.parse(tun.value),tuningName:opt.dataset.name,capo:+$('rvNCapo').value,tone:$('rvNTone').value});
  store.items.push(c);persistNow();openCreation(c.id,true)})}
async function importFile(file){if(!file)return;try{const txt=await file.text(),data=JSON.parse(txt);let list=[];if(Array.isArray(data))list=data;else if(data&&Array.isArray(data.items))list=data.items;else if(data&&data.creation)list=[data.creation];else list=[data];
  let n=0;for(const raw of list){const c=sanitize(raw);if(!c)continue;if(store.items.some(x=>x.id===c.id))c.id='rv'+uid();store.items.push(c);n++}
  if(!n)throw Error('No creations found in that file.');persistNow();renderLibrary();toast(`Imported ${n} creation${n>1?'s':''}.`)}catch(e){toast('Could not import: '+(e.message||'unreadable file'))}}
