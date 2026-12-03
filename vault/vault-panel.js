
/* ---------- keyboard ---------- */
function targets(){const s=selNotes();if(s.length)return s;const c=V.c,n=c.notes.find(n=>n.s===E.cur.s&&Math.abs(n.t-E.cur.t)<1e-4);return n?[n]:[]}
function onKey(e){const c=V.c;if(!c||E.editing)return;const tag=(e.target.tagName||'').toLowerCase();if(['input','textarea','select'].includes(tag))return;
 const k=e.key,mod=e.ctrlKey||e.metaKey,step=stepQ(c),ms1=1/msPerQ(c);let handled=true;
 if(mod&&(k==='z'||k==='Z')){e.shiftKey?redo():undo()}
 else if(mod&&(k==='y'||k==='Y'))redo();
 else if(mod&&(k==='a'||k==='A')){E.sel=new Set(c.notes.map(n=>n.id));render();renderPanel()}
 else if(mod&&(k==='c'||k==='C'))copySel(false);
 else if(mod&&(k==='x'||k==='X'))copySel(true);
 else if(mod&&(k==='v'||k==='V'))paste();
 else if(mod&&(k==='d'||k==='D'))duplicate();
 else if(k===' '){isPlaying()?stopPlay():startPlay()}
 else if(/^[0-9]$/.test(k)&&!mod)typeFret(+k);
 else if(k==='ArrowLeft'||k==='ArrowRight'){const dir=k==='ArrowLeft'?-1:1;const t=targets();
  if(e.altKey&&t.length)commit(c=>t.forEach(n=>{n.t=Math.max(0,n.t+dir*ms1*(e.shiftKey?10:1))}),`Nudged ${e.shiftKey?10:1} ms ${dir<0?'earlier':'later'}.`);
  else if(e.shiftKey&&E.sel.size)commit(c=>selNotes().forEach(n=>{n.t=Math.max(0,n.t+dir*step)}));
  else{E.cur.t=Math.max(0,snapT(c,E.cur.t+dir*(e.altKey?ms1:step),!!e.altKey));E.typeBuf='';const n=c.notes.find(n=>n.s===E.cur.s&&Math.abs(n.t-E.cur.t)<1e-4);E.sel=n?new Set([n.id]):new Set();ensureVisible(E.cur.t);render();renderPanel()}}
 else if(k==='ArrowUp'||k==='ArrowDown'){const dir=k==='ArrowUp'?1:-1;
  if(mod){const t=targets();if(t.length)commit(c=>t.forEach(n=>{n.f=clamp(n.f+dir,0,30)}))}
  else if(e.shiftKey&&E.sel.size)commit(c=>selNotes().forEach(n=>{const ns=clamp(n.s+dir,0,5);if(ns===n.s)return;const nf=c.tuning[n.s]+n.f-c.tuning[ns];if(nf>=0&&nf<=30){n.s=ns;n.f=nf}}),'Moved to the next string, same pitch.');
  else{E.cur.s=clamp(E.cur.s+dir,0,5);E.typeBuf='';const n=c.notes.find(n=>n.s===E.cur.s&&Math.abs(n.t-E.cur.t)<1e-4);E.sel=n?new Set([n.id]):new Set();render();renderPanel()}}
 else if(k==='Delete'||k==='Backspace'){if(E.item){const it=E.item;E.item=null;commit(c=>{if(it.type==='mark')c.marks=c.marks.filter(m=>m.id!==it.id);else if(it.type==='perc')c.perc=(c.perc||[]).filter(h=>h.id!==it.id);else c.comments=c.comments.filter(m=>m.id!==it.id)},'Removed.')}else{const t=targets();if(t.length){const ids=new Set(t.map(n=>n.id));commit(c=>{c.notes=c.notes.filter(n=>!ids.has(n.id))},`Deleted ${t.length} note${t.length>1?'s':''}.`)}}}
 else if(k==='Escape'){E.sel.clear();E.item=null;render();renderPanel()}
 else if(k==='Home'){E.cur.t=0;ensureVisible(0);render()}
 else if(k==='End'){E.cur.t=snapT(c,songEndQ(c));ensureVisible(E.cur.t);render()}
 else if(k==='='||k==='+'){const t=targets();if(t.length)commit(c=>t.forEach(n=>{n.d=clamp(n.d*2,.01,64)}),'Longer.')}
 else if(k==='-'||k==='_'){const t=targets();if(t.length)commit(c=>t.forEach(n=>{n.d=clamp(n.d/2,.01,64)}),'Shorter.')}
 else if(k==='['){setZoom(c.view.zoom/1.3)}else if(k===']'){setZoom(c.view.zoom*1.3)}
 else if(k==='c'&&!mod){addComment(E.cur.t,E.cur.t)}
 else if(!mod&&!e.altKey&&k.length===1){const tk=TECH_FLAT.find(t=>t.key===k.toLowerCase());if(tk)applyTech(tk,k==='b'||k==='B');else handled=false}
 else handled=false;
 if(handled){e.preventDefault();e.stopPropagation()}}
function typeFret(d){const c=V.c,now=performance.now();let f=d;if(E.typeBuf!==''&&now-E.typeAt<900){const two=+(E.typeBuf+d);if(two<=30)f=two}E.typeBuf=(f===d?String(d):'');E.typeAt=now;if(f>=10)E.typeBuf='';
 const sel=selNotes();if(sel.length>1){commit(c=>sel.forEach(n=>{n.f=f}));return}
 const n=sel[0]&&sel[0].s===E.cur.s&&Math.abs(sel[0].t-E.cur.t)<1e-4?sel[0]:null;
 if(n&&f>=10&&E.typeBuf===''){commit(()=>{n.f=f});E.lastFret=f;hearNote(n,true);return}
 addNoteAt(E.cur.s,E.cur.t,f)}
function copySel(cut){const s=selNotes();if(!s.length)return;const t0=Math.min(...s.map(n=>n.t));E.clip=s.map(n=>({...JSON.parse(JSON.stringify(n)),t:n.t-t0}));if(cut){const ids=new Set(s.map(n=>n.id));commit(c=>{c.notes=c.notes.filter(n=>!ids.has(n.id))},`Cut ${s.length} note${s.length>1?'s':''}.`)}else status(`Copied ${s.length} note${s.length>1?'s':''}. Move the cursor and press Ctrl+V.`)}
function paste(at){if(!E.clip||!E.clip.length)return;const base=at??E.cur.t;const added=[];commit(c=>{E.clip.forEach(n=>{const t=base+n.t;c.notes=c.notes.filter(o=>!(o.s===n.s&&Math.abs(o.t-t)<1e-4));const nn={...JSON.parse(JSON.stringify(n)),id:'n'+uid(),t};c.notes.push(nn);added.push(nn.id)})},'Pasted.');E.sel=new Set(added);render();renderPanel()}
function duplicate(){const s=selNotes();if(!s.length)return;const a=Math.min(...s.map(n=>n.t)),b=Math.max(...s.map(n=>n.t+n.d)),bq=barQ(V.c);let len=b-a;if(Math.abs(a/bq-Math.round(a/bq))<1e-6)len=Math.ceil(len/bq-EPS)*bq;copySel(false);paste(a+len);E.cur.t=a+len}

/* ---------- techniques ---------- */
function hasTech(n,t){const v=n.x&&n.x[t.k];return t.v===undefined?!!v:v===t.v}
function applyTech(t,cycle){const ns=targets();if(!ns.length){status('Select a note first (click it, or put the cursor on it).');return}const all=ns.every(n=>hasTech(n,t));
 if(t.k==='bend'&&cycle&&all&&ns[0].x.bend==='bend'){const i=BEND_AMTS.findIndex(b=>Math.abs(b[0]-(ns[0].x.bamt||2))<.01);if(i<BEND_AMTS.length-1){const nb=BEND_AMTS[i+1];commit(()=>ns.forEach(n=>{n.x.bamt=nb[0]}),`Bend: ${nb[1]}.`);return}}
 commit(()=>ns.forEach(n=>{n.x=n.x||{};if(all){delete n.x[t.k];if(t.k==='bend')delete n.x.bamt;if(t.k==='tr')delete n.x.trf;if(t.k==='grace'){delete n.x.gf;delete n.x.gt}}else{n.x[t.k]=t.v===undefined?true:t.v;
   if(t.k==='bend'&&!n.x.bamt)n.x.bamt=2;if(t.k==='tr'&&n.x.trf==null)n.x.trf=Math.min(30,n.f+2);if(t.k==='grace'){if(n.x.gf==null)n.x.gf=Math.max(0,n.f-2);if(!n.x.gt)n.x.gt='h'}
   if(t.k==='harm'&&t.v==='N'){delete n.x.dead}if(t.k==='dead'){delete n.x.harm}
   if((t.k==='leg'||t.k==='sl')&&!index(V.c).next.get(n.id))status('Tip: legato joins to the next note on the same string — add that note next.')}}),all?`${t.label} off.`:`${t.label}${t.k==='bend'?' ('+bendLabel(ns[0].x.bamt||2)+')':''}.`);
 if(t.k==='leg'||t.k==='sl'){/* both can't be on together */commit(()=>ns.forEach(n=>{if(t.k==='leg'&&n.x.leg)delete n.x.sl;if(t.k==='sl'&&n.x.sl)delete n.x.leg}))}
 renderPalette()}
function renderPalette(){const box=$('rvPalette');if(!box)return;const grp=TECH.find(g=>g.g===E.pal)||TECH[0],ns=V.c?targets():[];
 box.innerHTML=grp.items.map((t,i)=>{const on=ns.length&&ns.every(n=>hasTech(n,t));return `<button type="button" class="rv-tech ${on?'on':''}" data-ti="${i}" aria-pressed="${!!on}" title="${esc(t.label)}${t.key?' ('+t.key.toUpperCase()+')':''} — ${esc(t.desc)}"><b>${esc(t.short)}</b><span>${esc(t.label)}</span>${t.key?`<kbd>${t.key==='.'?'.':t.key.toUpperCase()}</kbd>`:''}</button>`}).join('')+(ns.length?'':`<span class="rv-palhint">Select notes to add techniques.</span>`);const ts=$('rvTechSum');if(ts){const on=ns.length?TECH_FLAT.filter(t=>ns.every(n=>hasTech(n,t))).map(t=>t.label):[];ts.textContent=ns.length?(on.length?on.join(' · '):`${ns.length} note${ns.length>1?'s':''} selected`):'select notes to add them'}
 box.querySelectorAll('[data-ti]').forEach(b=>b.addEventListener('click',()=>{applyTech(grp.items[+b.dataset.ti]);$('rvScroll').focus({preventScroll:true})}))}

/* ---------- side panel ---------- */
function renderPanel(){const box=$('rvPanel'),a=D.activeElement,fid=box&&a&&a.tagName==='BUTTON'&&a.id&&box.contains(a)?a.id:null;renderPanel_();if(fid){const el=$(fid);if(el&&el!==D.activeElement)el.focus({preventScroll:true})}}
function renderPanel_(){const box=$('rvPanel'),c=V.c;if(!box||!c)return;rvSyncDesel();D.querySelectorAll('#rvEd [data-panel]').forEach(b=>{b.setAttribute('aria-selected',String(b.dataset.panel===E.panel));if(b.dataset.panel==='comments')b.textContent=`Comments${c.comments.length?' ('+c.comments.length+')':''}`});renderPalette();
 if(E.panel==='comments')return panelComments(box);if(E.panel==='keys')return panelKeys(box);
 const s=selNotes();if(E.item&&E.item.type==='mark'){const m=c.marks.find(x=>x.id===E.item.id);if(m)return panelMark(box,m)}
 if(E.item&&E.item.type==='perc'){const h=(c.perc||[]).find(x=>x.id===E.item.id);if(h)return panelPerc(box,h)}
 if(!s.length)return panelCursor(box);if(s.length===1)return panelNote(box,s[0]);return panelMulti(box,s)}
const fretPad=(cur)=>`<div class="rv-fretpad" role="group" aria-label="Fret">${Array.from({length:25},(_,i)=>`<button type="button" data-fp="${i}" class="${cur===i?'on':''}">${i}</button>`).join('')}</div>`;
function panelCursor(box){const c=V.c,m=c.tuning[E.cur.s]+c.capo;box.innerHTML=`<div class="rv-pn"><p class="rv-kick">Cursor</p><h3>String ${6-E.cur.s} (${pc(c.tuning[E.cur.s])}) · ${posLabel(c,E.cur.t)}</h3><p class="rv-muted">${fmtTime(E.cur.t*msPerQ(c))}</p>
 <p class="rv-lab">Tap a fret to add a note here</p>${fretPad(-1)}
 <p class="rv-tip">Or type the fret on your keyboard. ← → moves along, ↑ ↓ changes string, Space plays.</p>
 <div class="rv-btnrow"><button type="button" class="s-btn" id="rvPnComment">💬 Comment here</button><button type="button" class="s-btn" id="rvPnHear">▶ Hear open string</button></div></div>`;
 box.querySelectorAll('[data-fp]').forEach(b=>b.addEventListener('click',()=>{addNoteAt(E.cur.s,E.cur.t,+b.dataset.fp);E.cur.t=snapT(c,E.cur.t+stepQ(c));render();renderPanel()}));
 $('rvPnComment').addEventListener('click',()=>addComment(E.cur.t,E.cur.t));$('rvPnHear').addEventListener('click',()=>hearOpen(E.cur.s))}
function techChips(ns){const on=TECH_FLAT.filter(t=>ns.every(n=>hasTech(n,t)));return on.length?`<div class="rv-chips">${on.map(t=>`<button type="button" class="rv-chip" data-rmt="${TECH_FLAT.indexOf(t)}" title="Remove ${esc(t.label)}">${esc(t.label)} <span aria-hidden="true">✕</span></button>`).join('')}</div>`:'<p class="rv-muted">No techniques yet. Pick some from the toolbar above the tab.</p>'}
function lengthSelect(d){const m=LENGTHS.find(l=>Math.abs(l[0]-d)<1e-4);return `<select data-nf="dsel">${m?'':`<option value="" selected>Custom</option>`}${LENGTHS.map(([v,l])=>`<option value="${v}" ${m&&m[0]===v?'selected':''}>${l}</option>`).join('')}</select>`}
function panelNote(box,n){const c=V.c,x=n.x||{},mpq=msPerQ(c),p=pitchOf(c,n);
 const extra=[];if(x.bend)extra.push(`<label class="rv-f"><span>Bend amount</span><select data-nf="bamt">${BEND_AMTS.map(([v,l])=>`<option value="${v}" ${Math.abs((x.bamt||2)-v)<.01?'selected':''}>${l} (${v/2>=1?v/2+' tone'+(v>2?'s':''):v===1?'semitone':'quarter tone'})</option>`).join('')}</select></label><label class="rv-f"><span>Bend style</span><select data-nf="bend">${TECH_FLAT.filter(t=>t.k==='bend').map(t=>`<option value="${t.v}" ${x.bend===t.v?'selected':''}>${t.label}</option>`).join('')}</select></label>`);
 if(x.tr!=null)extra.push(`<label class="rv-f"><span>Trill with fret</span><input type="number" data-nf="trf" min="0" max="30" value="${x.trf??n.f+2}"></label>`);
 if(x.grace)extra.push(`<label class="rv-f"><span>Grace fret</span><input type="number" data-nf="gf" min="0" max="30" value="${x.gf??Math.max(0,n.f-2)}"></label><label class="rv-f"><span>Grace style</span><select data-nf="gt">${[['h','Hammer / pull into the note'],['s','Slide into the note'],['n','Picked separately']].map(([v,l])=>`<option value="${v}" ${(x.gt||'h')===v?'selected':''}>${l}</option>`).join('')}</select></label>`);
 if(x.trem)extra.push(`<label class="rv-f"><span>Tremolo speed</span><select data-nf="trem">${[[8,'8th notes'],[16,'16th notes'],[32,'32nd notes']].map(([v,l])=>`<option value="${v}" ${x.trem===v?'selected':''}>${l}</option>`).join('')}</select></label>`);
 if(x.sl)extra.push(`<label class="rv-f"><span>Slide type</span><select data-nf="sl"><option value="legato" ${x.sl==='legato'?'selected':''}>Legato slide</option><option value="shift" ${x.sl==='shift'?'selected':''}>Shift slide (pick again)</option></select></label>`);
 if(x.harm)extra.push(`<label class="rv-f"><span>Harmonic</span><select data-nf="harm">${TECH_FLAT.filter(t=>t.k==='harm').map(t=>`<option value="${t.v}" ${x.harm===t.v?'selected':''}>${t.label}</option>`).join('')}</select></label>`);
 if(x.strum)extra.push(`<label class="rv-f"><span>Strum</span><select data-nf="strum">${TECH_FLAT.filter(t=>t.k==='strum').map(t=>`<option value="${t.v}" ${x.strum===t.v?'selected':''}>${t.label}</option>`).join('')}</select></label>`);
 box.innerHTML=`<div class="rv-pn"><p class="rv-kick">Selected note</p><h3><span class="rv-bigfret">${esc(fretLabel(n))}</span> on string ${6-n.s} · ${x.dead||x.perc?'muted':nname(p)}</h3><p class="rv-muted">${posLabel(c,n.t)} · ${fmtTime(n.t*mpq)}</p>
 <div class="rv-fields2">
  <label class="rv-f"><span>String</span><select data-nf="s">${[5,4,3,2,1,0].map(s=>`<option value="${s}" ${s===n.s?'selected':''}>${6-s} (${pc(c.tuning[s])})</option>`).join('')}</select></label>
  <label class="rv-f"><span>Fret</span><input type="number" data-nf="f" min="0" max="30" value="${n.f}"></label>
  <label class="rv-f"><span>Starts at (ms)</span><input type="number" data-nf="ms" step="1" min="0" value="${Math.round(n.t*mpq)}"></label>
  <label class="rv-f"><span>Length</span>${lengthSelect(n.d)}</label>
  <label class="rv-f"><span>Length (ms)</span><input type="number" data-nf="dms" step="1" min="5" value="${Math.round(n.d*mpq)}"></label>
  <label class="rv-f"><span>How hard</span><input type="range" data-nf="v" min="5" max="100" value="${Math.round(n.v*100)}"></label></div>
 <div class="rv-nudge" role="group" aria-label="Nudge timing"><span>Nudge</span><button type="button" data-nudge="-10">−10 ms</button><button type="button" data-nudge="-1">−1 ms</button><button type="button" data-nudge="1">+1 ms</button><button type="button" data-nudge="10">+10 ms</button></div>
 <p class="rv-lab">Techniques</p>${techChips([n])}${extra.length?`<div class="rv-fields2">${extra.join('')}</div>`:''}
 <p class="rv-lab">Change fret</p>${fretPad(n.f)}
 <div class="rv-btnrow"><button type="button" class="s-btn primary" id="rvPnHear">▶ Hear it</button><button type="button" class="s-btn" id="rvPnComment">💬 Comment</button><button type="button" class="s-btn" id="rvPnDel">Delete</button></div></div>`;
 wireNoteFields(box,[n])}
function panelMulti(box,ns){const c=V.c,a=Math.min(...ns.map(n=>n.t)),b=Math.max(...ns.map(n=>n.t+n.d));
 box.innerHTML=`<div class="rv-pn"><p class="rv-kick">Selection</p><h3>${ns.length} notes</h3><p class="rv-muted">${posLabel(c,a)} → ${posLabel(c,b)}</p>
 <div class="rv-fields2"><label class="rv-f"><span>Length (all)</span>${lengthSelect(ns.every(n=>Math.abs(n.d-ns[0].d)<1e-4)?ns[0].d:-1)}</label><label class="rv-f"><span>How hard (all)</span><input type="range" data-nf="v" min="5" max="100" value="${Math.round(ns.reduce((s,n)=>s+n.v,0)/ns.length*100)}"></label></div>
 <div class="rv-nudge" role="group" aria-label="Nudge timing"><span>Nudge</span><button type="button" data-nudge="-10">−10 ms</button><button type="button" data-nudge="-1">−1 ms</button><button type="button" data-nudge="1">+1 ms</button><button type="button" data-nudge="10">+10 ms</button></div>
 <div class="rv-nudge" role="group" aria-label="Transpose"><span>Frets</span><button type="button" data-tr="-1">−1</button><button type="button" data-tr="1">+1</button><button type="button" data-tr="-12">−12</button><button type="button" data-tr="12">+12</button></div>
 <p class="rv-lab">Techniques on all of them</p>${techChips(ns)}
 <div class="rv-btnrow"><button type="button" class="s-btn primary" id="rvPnHear">▶ Hear selection</button><button type="button" class="s-btn" id="rvPnComment">💬 Comment</button><button type="button" class="s-btn" id="rvPnLoop">⟲ Loop these bars</button><button type="button" class="s-btn" id="rvPnDel">Delete</button></div></div>`;
 wireNoteFields(box,ns);$('rvPnLoop').addEventListener('click',()=>{const bq=barQ(c);E.loop=[Math.floor(a/bq+EPS)*bq,Math.ceil(b/bq-EPS)*bq];E.loopOn=true;syncHeader();render();status('Looping those bars. Press Play.')})}
function wireNoteFields(box,ns){const c=V.c,mpq=msPerQ(c),one=ns.length===1?ns[0]:null;
 box.querySelectorAll('[data-nf]').forEach(el=>el.addEventListener(el.type==='range'?'input':'change',()=>{const k=el.dataset.nf,v=el.value;
  if(el.type==='range'&&k==='v'){if(!E._vsnap)E._vsnap=snapshot(c);ns.forEach(n=>{n.v=clamp(+v/100,.05,1)});clearTimeout(el._t);el._t=setTimeout(()=>{if(E._vsnap){E.hist.push(E._vsnap);E._vsnap=null;E.fut=[];c.updated=Date.now();persist();syncHeader()}},400);return}
  commit(()=>ns.forEach(n=>{n.x=n.x||{};if(k==='s'){const ns2=+v,nf=c.tuning[n.s]+n.f-c.tuning[ns2];n.s=ns2;if(nf>=0&&nf<=30)n.f=nf}else if(k==='f')n.f=clamp(Math.round(+v),0,30);else if(k==='ms')n.t=Math.max(0,(+v)/mpq);else if(k==='dms')n.d=clamp((+v)/mpq,.01,64);else if(k==='dsel'){if(v)n.d=+v}
   else if(k==='bamt')n.x.bamt=+v;else if(k==='trf'||k==='gf')n.x[k]=clamp(Math.round(+v),0,30);else if(k==='trem')n.x.trem=+v;else n.x[k]=v}));if(one){E.cur={s:one.s,t:one.t};hearNote(one,true)}}));
 box.querySelectorAll('[data-nudge]').forEach(b=>b.addEventListener('click',()=>{const d=+b.dataset.nudge/mpq;commit(()=>ns.forEach(n=>{n.t=Math.max(0,n.t+d)}),`Nudged ${b.dataset.nudge} ms.`)}));
 box.querySelectorAll('[data-tr]').forEach(b=>b.addEventListener('click',()=>commit(()=>ns.forEach(n=>{n.f=clamp(n.f+(+b.dataset.tr),0,30)}))));
 box.querySelectorAll('[data-fp]').forEach(b=>b.addEventListener('click',()=>{commit(()=>ns.forEach(n=>{n.f=+b.dataset.fp}));E.lastFret=+b.dataset.fp;if(one)hearNote(one,true)}));
 box.querySelectorAll('[data-rmt]').forEach(b=>b.addEventListener('click',()=>{const t=TECH_FLAT[+b.dataset.rmt];commit(()=>ns.forEach(n=>{if(hasTech(n,t))delete n.x[t.k]}),`${t.label} off.`)}));
 const h=$('rvPnHear');if(h)h.addEventListener('click',()=>playNotes(ns));const cm=$('rvPnComment');if(cm)cm.addEventListener('click',()=>{const a=Math.min(...ns.map(n=>n.t)),b=Math.max(...ns.map(n=>n.t+n.d));addComment(a,b)});
 const dl=$('rvPnDel');if(dl)dl.addEventListener('click',()=>{const ids=new Set(ns.map(n=>n.id));commit(c=>{c.notes=c.notes.filter(n=>!ids.has(n.id))},'Deleted.')})}
const CH_RHY=[['hold','One strum, held'],['beats','Strum on every beat'],['eighths','Down-up strums (8ths)'],['picked','Picked, one string at a time']];
const STD_TUNING=[40,45,50,55,59,64];
function chordFor(text){const F=W.GuitarLabVoicingFinder,G=W.GuitarLabCore;if(!F||!G||!text)return null;let p;try{p=F.parseChordSymbol(text)}catch(e){return null}
 if(!p||!p.ok||!G.CHORDS||!G.CHORDS[p.q])return null;let opts=[];try{opts=G.options(p.r,p.q,G.CHORDS[p.q])||[]}catch(e){}
 if(!opts.length){try{opts=[{id:'factory',name:'Standard shape',frets:G.factoryShape(p.r,p.q)}]}catch(e){}}
 opts=opts.filter(o=>o&&Array.isArray(o.frets)&&o.frets.length===6&&o.frets.some(f=>f!=null));return opts.length?{p,opts,name:p.canonical||text}:null}
function withBass(c,tab,bass){if(bass==null)return tab;const snd=tab.map((f,s)=>f==null?null:s).filter(s=>s!=null);if(!snd.length||(c.tuning[snd[0]]+tab[snd[0]])%12===bass)return tab;
 for(let s=0;s<=2;s++){const rest=tab.map((f,k)=>k>s&&f!=null?f:null),cnt=rest.filter(f=>f!=null).length;if(cnt<2)continue;const fr=rest.filter(f=>f!=null&&f>0),lo=fr.length?Math.min(...fr):null,hi=fr.length?Math.max(...fr):null;let best=null;
  for(let g=0;g<=24;g++){if((c.tuning[s]+g)%12!==bass)continue;const ok=g===0?(lo==null||lo<=4):(lo==null||Math.max(hi,g)-Math.min(lo,g)<=3);if(ok&&(best==null||(lo!=null&&Math.abs(g-lo)<Math.abs(best-lo))))best=g}
  if(best!=null){const out=rest.slice();out[s]=best;return out}}
 return tab}
function shapeToTab(c,frets){return frets.map((f,s)=>{if(f==null)return null;let g=STD_TUNING[s]+f-c.tuning[s];while(g<0)g+=12;while(g>24)g-=12;return g})}
const fretStr=fr=>{const a=fr.map(f=>f==null?'x':String(f));return a.some(x=>x.length>1)?a.join('-'):a.join('')};
function chordSpan(c,m){const nx=c.marks.filter(x=>x.lane==='chord'&&x.t>m.t+EPS).sort((a,b)=>a.t-b.t)[0],bq=barQ(c);let end=nx?nx.t:(Math.floor(m.t/bq+EPS)+1)*bq;return Math.min(end-m.t,bq*8)}
function chordNotes(c,frets,t,d,rhy){const out=[],strs=frets.map((f,s)=>f==null?null:s).filter(s=>s!=null),bt=beatQ(c),N=(s,u,len,v,x)=>({id:'n'+uid(),s,f:frets[s],t:u,d:len,v,x});
 if(!strs.length||d<=EPS)return out;
 if(rhy==='beats'||rhy==='eighths'){const step=rhy==='beats'?bt:bt/2;let k=0;for(let u=t;u<t+d-EPS;u+=step,k++){const len=Math.min(step,t+d-u),up=rhy==='eighths'&&k%2===1;strs.forEach(s=>out.push(N(s,u,len,up?.6:.78,{strum:up?'up':'down'})))}}
 else if(rhy==='picked'){const step=bt/2,ups=strs.slice(1),seq=[strs[0],...ups,...ups.slice(1,-1).reverse()];let k=0;for(let u=t;u<t+d-EPS;u+=step,k++){const s=seq[k%seq.length];out.push(N(s,u,Math.min(step,t+d-u),k%seq.length===0?.8:.66,{lr:true}))}}
 else strs.forEach(s=>out.push(N(s,t,d,.8,{strum:'down'})));
 return out}
function putChord(c,m,frets,rhy,bass){const d=chordSpan(c,m),t=m.t,tab=withBass(c,shapeToTab(c,frets),bass),used=new Set(tab.map((f,s)=>f==null?null:s).filter(s=>s!=null));
 c.notes=c.notes.filter(n=>!(n.t>=t-EPS&&n.t<t+d-EPS));const add=chordNotes(c,tab,t,d,rhy);c.notes.push(...add);return add}
function spanLabel(c,a,b){const bq=barQ(c),A=a/bq,B=b/bq;if(Math.abs(A-Math.round(A))<.005&&Math.abs(B-Math.round(B))<.005){const x=Math.round(A)+1,y=Math.round(B);return y<=x?`Bar ${x}`:`Bars ${x}–${y}`}return `${posLabel(c,a)} → ${posLabel(c,b).replace(/^Bar /,'bar ')}`}
function sectionSpan(c,m){const nx=c.marks.filter(x=>x.lane==='section'&&x.t>m.t+EPS).sort((a,b)=>a.t-b.t)[0];let b=nx?nx.t:songEndQ(c);if(b<=m.t+EPS)b=m.t+barQ(c);return [m.t,b]}
/* (4 Dec 2026) one percussion hit: its kind, how hard, copy it into every bar, delete */
function panelPerc(box,h){const c=V.c,K=PERC_OF(h.k);
 box.innerHTML=`<div class="rv-pn"><p class="rv-kick">Percussion</p><h3>${esc(K[1])}</h3><p class="rv-muted">${posLabel(c,h.t)} · ${fmtTime(h.t*msPerQ(c))}</p>
  <div class="rv-pblock"><p class="rv-kick">Kind</p><div class="rv-btnrow rv-perckinds">${PERC_KINDS.map(p=>`<button type="button" class="s-btn ${p[0]===h.k?'primary':''}" data-perck="${p[0]}" title="${esc(p[3])}"><b>${p[2]}</b> ${esc(p[1])}</button>`).join('')}</div><p class="rv-tip">${esc(K[3])}</p></div>
  <div class="rv-pblock"><label class="rv-f"><span>How hard</span><input type="range" id="rvPercV" min="0.2" max="1" step="0.05" value="${h.v}"></label>
  <div class="rv-btnrow"><button type="button" class="s-btn" id="rvPercHear">▶ Hear</button><button type="button" class="s-btn" id="rvPercBars" title="Put the same hit at this spot in every bar that has music">Copy to every bar</button><button type="button" class="s-btn" id="rvPercDel">Delete</button></div>
  <p class="rv-tip">Tap the Perc. row under the tab to add more; new hits use the kind you chose last. Drag a hit to move it.</p></div></div>`;
 box.querySelectorAll('[data-perck]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.perck;E.percKind=k;commit(cc=>{const x=(cc.perc||[]).find(q=>q.id===h.id);if(x)x.k=k},`Now a ${PERC_OF(k)[1].toLowerCase()}.`);const x=(V.c.perc||[]).find(q=>q.id===h.id);if(x)hearPerc(x)}));
 $('rvPercV').addEventListener('change',e=>{const v=+e.target.value;commit(cc=>{const x=(cc.perc||[]).find(q=>q.id===h.id);if(x)x.v=v})});
 $('rvPercHear').addEventListener('click',()=>hearPerc(h));
 $('rvPercDel').addEventListener('click',()=>{E.item=null;commit(cc=>{cc.perc=(cc.perc||[]).filter(q=>q.id!==h.id)},'Removed.')});
 $('rvPercBars').addEventListener('click',()=>{const bq=barQ(c),off=h.t%bq;let n=0;commit(cc=>{const nb=Math.max(1,Math.ceil((songEndQ(cc)-EPS)/bq));for(let b=0;b<nb;b++){const t=b*bq+off;if(Math.abs(t-h.t)<EPS||(cc.perc||[]).some(q=>Math.abs(q.t-t)<EPS&&q.k===h.k))continue;cc.perc.push({id:'p'+uid(),t,k:h.k,v:h.v});n++}},'');status(n?`Copied it into ${n} more bar${n>1?'s':''}.`:'Every bar already has it.')})}
function panelMark(box,m){const c=V.c,kind=LANE_LABEL[m.lane].replace(/s$/,'');let extra='';
 if(m.lane==='section'){const [a,b]=sectionSpan(c,m);extra=`<div class="rv-pblock"><p class="rv-kick">Practise this section</p><p class="rv-muted">${spanLabel(c,a,b)} · ${fmtTime((b-a)*msPerQ(c))}</p>
  <div class="rv-btnrow"><button type="button" class="s-btn primary" id="rvSecPlay">▶ Play section</button><button type="button" class="s-btn" id="rvSecLoop">⟲ Loop section</button></div><button type="button" class="s-btn rv-ramp" id="rvSecRamp">Build up speed <span>60% → 100%, a little faster each time round</span></button><p class="rv-tip">Runs until the next section name. Turn the loop off with the ⟲ Loop button above the tab.</p></div>`}
 let ch=null;if(m.lane==='chord'){ch=chordFor(m.text);E.chRhy=E.chRhy||'hold';
  if(ch){const count=c.marks.filter(x=>x.lane==='chord'&&chordFor(x.text)).length;E.chShape=Math.min(E.chShapeFor===m.id?E.chShape||0:0,ch.opts.length-1);E.chShapeFor=m.id;
   extra=`<div class="rv-pblock"><p class="rv-kick">Put ${esc(ch.name)} on the tab</p>
   ${ch.opts.length>1?`<label class="rv-f"><span>Shape</span><select id="rvChShape">${ch.opts.map((o,i)=>`<option value="${i}" ${i===E.chShape?'selected':''}>${esc(o.name)} · ${fretStr(withBass(c,shapeToTab(c,o.frets),ch.p.bass))}</option>`).join('')}</select></label>`:`<p class="rv-muted">Shape <span class="rv-shape">${fretStr(withBass(c,shapeToTab(c,ch.opts[0].frets),ch.p.bass))}</span> <span class="rv-dim">(low string to high)</span></p>`}
   <label class="rv-f"><span>Rhythm</span><select id="rvChRhy">${CH_RHY.map(([k,l])=>`<option value="${k}" ${k===E.chRhy?'selected':''}>${l}</option>`).join('')}</select></label>
   <div class="rv-btnrow"><button type="button" class="s-btn primary" id="rvChAdd">Add to the tab</button><button type="button" class="s-btn" id="rvChHear">▶ Hear</button></div>
   ${count>1?`<button type="button" class="rv-linkbtn" id="rvChAll">Do this for all ${count} chord names</button>`:''}
   <p class="rv-tip">Fills the tab until the next chord name, replacing what’s there (Ctrl+Z brings it back).${c.tuningName!=='Standard'?' Shapes are worked out for your tuning.':''} Your own shapes from My chord library show up here too.</p></div>`}
  else if(m.text)extra=`<p class="rv-tip">Use a chord name like Am, G7, Cmaj7 or D/F♯ and you can put its shape straight onto the tab.</p>`}
 box.innerHTML=`<div class="rv-pn"><p class="rv-kick">${kind}</p><h3>${esc(m.text||'(empty)')}</h3><p class="rv-muted">${posLabel(c,m.t)} · ${fmtTime(m.t*msPerQ(c))}</p>
 <label class="rv-f"><span>Text</span><input id="rvMkText" maxlength="200" value="${esc(m.text)}"></label>${extra}<div class="rv-btnrow"><button type="button" class="s-btn" id="rvMkDel">Delete ${kind.toLowerCase()}</button></div><p class="rv-tip">Drag it along its lane to move it. Double-click to edit in place.${m.lane==='lyric'?' While typing a lyric, Tab jumps to the next note.':''}</p></div>`;
 $('rvMkText').addEventListener('change',e=>commit(c=>{const mm=c.marks.find(x=>x.id===m.id);if(mm)mm.text=e.target.value.trim().slice(0,200)}));
 $('rvMkDel').addEventListener('click',()=>{E.item=null;commit(c=>{c.marks=c.marks.filter(x=>x.id!==m.id)},'Removed.')});
 if(m.lane==='section'){const [a,b]=sectionSpan(c,m);
  $('rvSecPlay').addEventListener('click',()=>{E.loopOn=false;syncHeader();render();startPlay({from:a,to:b})});
  $('rvSecLoop').addEventListener('click',()=>{E.loop=[a,b];E.loopOn=true;syncHeader();render();status(`Looping “${m.text||'section'}”. Press ⟲ Loop to switch it off.`);startPlay()});
  $('rvSecRamp').addEventListener('click',()=>{E.loop=[a,b];E.loopOn=true;syncHeader();render();startPlay({ramp:{start:.6,step:.05,end:1}})})}
 if(ch){const shape=()=>ch.opts[E.chShape||0].frets;
  $('rvChShape')?.addEventListener('change',e=>{E.chShape=+e.target.value});
  $('rvChRhy').addEventListener('change',e=>{E.chRhy=e.target.value});
  $('rvChHear').addEventListener('click',()=>{const tab=withBass(c,shapeToTab(c,shape()),ch.p.bass);playNotes(chordNotes(c,tab,0,Math.min(chordSpan(c,m),barQ(c)),E.chRhy))});
  $('rvChAdd').addEventListener('click',()=>{let ids=[];commit(cc=>{const mm=cc.marks.find(x=>x.id===m.id);if(mm)ids=putChord(cc,mm,shape(),E.chRhy,ch.p.bass).map(n=>n.id)},`Added ${ch.name} to the tab. Ctrl+Z undoes it.`);E.sel=new Set(ids);render()});
  $('rvChAll')?.addEventListener('click',()=>{let n=0;const ids=[];commit(cc=>{cc.marks.filter(x=>x.lane==='chord').sort((a,b)=>a.t-b.t).forEach(x=>{const k=chordFor(x.text);if(!k)return;const fr=x.id===m.id?shape():k.opts[0].frets;ids.push(...putChord(cc,x,fr,E.chRhy,k.p.bass).map(q=>q.id));n++})},`Added ${n} chords to the tab. Ctrl+Z undoes it.`);E.sel=new Set(ids);render()})}}
function panelComments(box){const c=V.c,list=[...c.comments].sort((a,b)=>a.t0-b.t0);
 box.innerHTML=`<div class="rv-pn"><p class="rv-kick">Comments</p><h3>Notes on parts of the tab</h3><p class="rv-tip">Drag across the Comments lane above the tab, or select notes and press C, to comment on a passage.</p>
 <button type="button" class="s-btn" id="rvCmAdd">💬 Comment on ${E.sel.size?'selected notes':'cursor bar'}</button>
 <div class="rv-cmlist">${list.length?list.map(m=>`<div class="rv-cm ${E.item&&E.item.id===m.id?'on':''}" data-cmt="${m.id}" style="--cc:${m.color}"><div class="rv-cm-head"><button type="button" class="rv-cm-go" data-go="${m.id}">${posShortLabel(c,m)}</button><span class="rv-cm-colors">${COMMENT_COLORS.map(col=>`<button type="button" class="rv-cm-col ${col===m.color?'on':''}" data-col="${col}" data-id="${m.id}" style="--cc:${col}" aria-label="Colour"></button>`).join('')}</span><button type="button" class="rv-cm-del" data-delc="${m.id}" aria-label="Delete comment">✕</button></div><textarea rows="3" maxlength="4000" placeholder="Write your note… lyrics ideas, what to fix, how it should feel">${esc(m.text)}</textarea><p class="rv-muted">${new Date(m.created).toLocaleDateString()}</p></div>`).join(''):'<p class="rv-muted">No comments yet.</p>'}</div></div>`;
 $('rvCmAdd').addEventListener('click',()=>{if(E.sel.size){const s=selNotes();addComment(Math.min(...s.map(n=>n.t)),Math.max(...s.map(n=>n.t+n.d)))}else{const bq=barQ(c),b=Math.floor(E.cur.t/bq+EPS)*bq;addComment(b,b+bq)}});
 box.querySelectorAll('[data-cmt] textarea').forEach(ta=>{const id=ta.closest('[data-cmt]').dataset.cmt;ta.addEventListener('focus',()=>{if(!E.item||E.item.id!==id){E.item={type:'comment',id};render();box.querySelectorAll('.rv-cm').forEach(x=>x.classList.toggle('on',x.dataset.cmt===id))}});
  ta.addEventListener('input',()=>{const m=c.comments.find(x=>x.id===id);if(!m)return;if(!ta._snap)ta._snap=snapshot(c);m.text=ta.value.slice(0,4000);c.updated=Date.now();persist();clearTimeout(ta._t);ta._t=setTimeout(()=>{render()},250)});
  ta.addEventListener('change',()=>{if(ta._snap){E.hist.push(ta._snap);ta._snap=null;E.fut=[];syncHeader()}})});
 box.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>{const m=c.comments.find(x=>x.id===b.dataset.go);if(!m)return;E.item={type:'comment',id:m.id};E.sel=new Set(c.notes.filter(n=>n.t>=m.t0-1e-4&&n.t<m.t1-1e-4).map(n=>n.id));ensureVisible(m.t0);render();renderPalette();box.querySelectorAll('.rv-cm').forEach(x=>x.classList.toggle('on',x.dataset.cmt===m.id))}));
 box.querySelectorAll('[data-col]').forEach(b=>b.addEventListener('click',()=>commit(c=>{const m=c.comments.find(x=>x.id===b.dataset.id);if(m)m.color=b.dataset.col})));
 box.querySelectorAll('[data-delc]').forEach(b=>b.addEventListener('click',()=>{if(E.item&&E.item.id===b.dataset.delc)E.item=null;commit(c=>{c.comments=c.comments.filter(x=>x.id!==b.dataset.delc)},'Comment removed.')}))}
function posShortLabel(c,m){return `${posLabel(c,m.t0)} → ${posLabel(c,m.t1).replace(/^Bar /,'bar ')}`}
function panelKeys(box){const rows=[['0–9','Type a fret at the cursor (two digits quickly for 10+)'],['← →','Move the cursor by the snap step'],['↑ ↓','Change string'],['Alt + ← →','Nudge selected notes 1 ms (Shift: 10 ms)'],['Shift + ← →','Move selected notes by the snap step'],['Shift + ↑ ↓','Move notes to the next string, same pitch'],['Ctrl + ↑ ↓','Fret up / down'],['= / −','Longer / shorter'],['Space','Play / stop'],['Delete','Delete selected'],['Ctrl + C / X / V','Copy, cut, paste at the cursor'],['Ctrl + D','Duplicate the selection after itself'],['Ctrl + A','Select everything'],['Ctrl + Z / Shift + Z','Undo / redo'],['[ ]','Zoom out / in (Ctrl + wheel works too)'],['C','Comment on the selection'],['Alt + drag','Move a note without snapping'],['Double-click','Add a note, section, chord or lyric']];
 box.innerHTML=`<div class="rv-pn"><p class="rv-kick">Keyboard</p><h3>Shortcuts</h3><dl class="rv-keys">${rows.map(([k,d])=>`<dt>${k}</dt><dd>${d}</dd>`).join('')}</dl><p class="rv-lab">Technique keys</p><dl class="rv-keys">${TECH_FLAT.filter(t=>t.key).map(t=>`<dt>${t.key==='.'?'.':t.key.toUpperCase()}</dt><dd>${esc(t.label)}</dd>`).join('')}</dl></div>`}
