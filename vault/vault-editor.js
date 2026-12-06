
/* ---------- editor ---------- */
const GEO={PAD:18,LEFT:62,RULER:26,LANE:24,LANES:['section','chord','lyric','comment'],FXA:142,FXB:160,TOP:194,SP:26};
GEO.LB=GEO.RULER+GEO.LANE*4;GEO.X0=GEO.LEFT+GEO.PAD;GEO.BOT=GEO.TOP+5*GEO.SP;GEO.PICK=GEO.BOT+26;GEO.PERC=GEO.PICK+26;GEO.H=GEO.PERC+18;/* Perc. row (4 Dec 2026) under the picking marks */
const LANE_LABEL={section:'Sections',chord:'Chords',lyric:'Lyrics',comment:'Comments'};
const COMMENT_COLORS=['#FFC857','#7FD1FF','#FF8FA3','#9BE89B','#C3A6FF'];
const SNAPS=[[1,'♩  1/4'],[.5,'♪  1/8'],[1/3,'1/8 triplet'],[.25,'1/16'],[1/6,'1/16 triplet'],[.125,'1/32'],[1/12,'1/32 triplet'],[.0625,'1/64'],[0,'Off · free timing (ms)']];
const LENGTHS=[[4,'Whole'],[3,'Dotted half'],[2,'Half'],[1.5,'Dotted quarter'],[1,'Quarter'],[.75,'Dotted eighth'],[.5,'Eighth'],[1/3,'Eighth triplet'],[.375,'Dotted 16th'],[.25,'16th'],[1/6,'16th triplet'],[.125,'32nd'],[1/12,'32nd triplet'],[.0625,'64th']];
const yS=s=>GEO.TOP+(5-s)*GEO.SP;
const E={sel:new Set(),cur:{s:5,t:0},hist:[],fut:[],clip:null,drag:null,typeBuf:'',typeAt:0,lastFret:0,loop:null,loopOn:false,item:null,panel:'note',pal:'legato',follow:true,speed:1,countIn:false,click:false,idx:null,editing:null,raf:0};

function snapQ(c){return c.view.snap||0}
function snapT(c,t,force){const g=snapQ(c);if(g&&!force)return Math.max(0,Math.round(t/g)*g);const mpq=msPerQ(c);return Math.max(0,Math.round(t*mpq)/mpq)}
function stepQ(c){return snapQ(c)||.25}
function pitchOf(c,n){return c.tuning[n.s]+c.capo+n.f}
function fretLabel(n){const x=n.x||{};let l=x.dead?'x':String(n.f);if(x.harm==='N')l='<'+n.f+'>';if(x.ghost)l='('+l+')';return l}
function boxW(n){return Math.max(15,fretLabel(n).length*7.1+7)}
function index(c){if(E.idx)return E.idx;const by=[[],[],[],[],[],[]];c.notes.forEach(n=>by[n.s].push(n));by.forEach(a=>a.sort((x,y)=>x.t-y.t));const next=new Map(),prev=new Map();by.forEach(a=>a.forEach((n,i)=>{if(a[i+1])next.set(n.id,a[i+1]);if(i)prev.set(n.id,a[i-1])}));return E.idx={by,next,prev}}
function noteById(id){return V.c&&V.c.notes.find(n=>n.id===id)}
function selNotes(){const c=V.c;return c?c.notes.filter(n=>E.sel.has(n.id)):[]}
function snapshot(c){const {view,...rest}=c;return JSON.stringify(rest)}
function commit(fn,msg){const c=V.c;if(!c)return;const before=snapshot(c);fn(c);if(snapshot(c)!==before){E.hist.push(before);if(E.hist.length>250)E.hist.shift();E.fut=[];changed();if(msg)status(msg)}}
function changed(){const c=V.c;c.updated=Date.now();const need=Math.max(1,Math.ceil((songEndQ(c)-EPS)/barQ(c)));if(need>=c.bars)c.bars=need+1;E.idx=null;
 const ids=new Set(c.notes.map(n=>n.id));for(const id of [...E.sel])if(!ids.has(id))E.sel.delete(id);persist();render();renderPanel();syncHeader()}
function undo(){const c=V.c;if(!c||!E.hist.length)return;E.fut.push(snapshot(c));restore(E.hist.pop());status('Undone.')}
function redo(){const c=V.c;if(!c||!E.fut.length)return;E.hist.push(snapshot(c));restore(E.fut.pop());status('Redone.')}
function restore(json){const c=V.c,o=JSON.parse(json);Object.assign(c,o);E.idx=null;persist();render();renderPanel();syncHeader();fillSongFields();try{const h=$('rvTurnHost');if(V.turn&&h&&!h.hidden){V.turn.draw();const st=h.querySelector('.rtStatus');if(st)st.textContent=''}}catch(e){}}
function status(msg){const s=$('rvStatus');if(s){s.textContent=msg;clearTimeout(status._t);status._t=setTimeout(()=>{if(s.textContent===msg)s.textContent=''},3500)}}

function openCreation(id,fresh){const c=store.items.find(x=>x.id===id);if(!c)return renderLibrary();stopPlay();V.view='editor';V.c=c;E.sel.clear();E.hist=[];E.fut=[];E.cur={s:5,t:0};E.item=null;E.idx=null;E.loop=null;E.loopOn=false;E.editing=null;E.panel='note';
 try{history.replaceState(null,'','#vault/'+encodeURIComponent(id))}catch(e){}
 buildEditor();if(fresh)status('Click anywhere on the tab, then type a fret number. Double-click adds a note.')}
function closeEditor(){stopPlay();try{history.replaceState(null,'','#vault')}catch(e){}renderLibrary()}

function buildEditor(){const c=V.c,root=V.root;
 const tsN=Array.from({length:16},(_,i)=>`<option value="${i+1}">${i+1}</option>`).join(''),tsD=[2,4,8,16].map(d=>`<option value="${d}">${d}</option>`).join('');
 root.innerHTML=`<div class="rv-ed" id="rvEd">
 <div class="rv-top"><button type="button" class="s-btn" id="rvBack">← Vault</button><input class="rv-title" id="rvTitle" maxlength="80" aria-label="Name of this creation"><span class="rv-saved" id="rvSaved" aria-live="polite">Saved</span>
  <div class="rv-top-act"><button type="button" class="s-btn rv-ic" id="rvUndo" title="Undo (Ctrl+Z)" aria-label="Undo">↶</button><button type="button" class="s-btn rv-ic" id="rvRedo" title="Redo (Ctrl+Shift+Z)" aria-label="Redo">↷</button>
  <button type="button" class="s-btn rv-turn" id="rvTurn" title="Fit chords under this riff and turn it into a fingerpicked section (a new riff; this one stays as it is)">✦ Turn into…</button>
  <details class="rv-menu"><summary class="s-btn">Export ▾</summary><div class="rv-menu-pop"><button type="button" data-ex="copy">Copy as text tab</button><button type="button" data-ex="txt">Save text tab (.txt)</button><button type="button" data-ex="json">Save creation file (.json)</button></div></details>
  <button type="button" class="s-btn" id="rvDel">Delete</button></div></div>
 <div class="rv-turnhost" id="rvTurnHost" hidden></div>
 <details class="rv-songd" id="rvSongD"><summary><span class="rv-songsum" id="rvSongSum"></span><span class="rv-edit">Song settings</span></summary><div class="rv-song">
  <label class="rv-f"><span>Tempo (BPM)</span><input type="number" id="rvBpm" min="20" max="400"></label>
  <label class="rv-f"><span>Time</span><span class="rv-ts"><select id="rvTsN" aria-label="Beats per bar">${tsN}</select>/<select id="rvTsD" aria-label="Beat unit">${tsD}</select></span></label>
  <label class="rv-f"><span>Tuning</span><select id="rvTun"></select></label>
  <label class="rv-f"><span>Capo</span><select id="rvCapo">${Array.from({length:13},(_,i)=>`<option value="${i}">${i?'Fret '+i:'None'}</option>`).join('')}</select></label>
  <label class="rv-f"><span>Sound</span><select id="rvTone">${Object.entries(TONES).map(([k,t])=>`<option value="${k}">${t.label}</option>`).join('')}</select></label>
  <div class="rv-f"><span>Length</span><span class="rv-bars"><button type="button" class="rv-step" id="rvBarsDown" aria-label="One bar fewer">−</button><output id="rvBars"></output><span>bars</span><button type="button" class="rv-step" id="rvBarsUp" aria-label="One more bar">+</button></span></div></div></details>
 <div class="rv-transport">
  <button type="button" class="s-btn primary rv-play" id="rvPlay" aria-label="Play (Space)">▶ Play</button>
  <button type="button" class="s-btn" id="rvLoop" aria-pressed="false" title="Loop the range on the ruler (drag across the ruler to set it)">⟲ Loop</button>
  <span class="rv-pos" id="rvPos">Bar 1 · beat 1 · 0:00.000</span>
  <label class="rv-f rv-inline-f"><span>Speed</span><select id="rvSpeed">${[.25,.5,.6,.75,.85,1,1.1,1.25,1.5].map(v=>`<option value="${v}" ${v===1?'selected':''}>${Math.round(v*100)}%</option>`).join('')}</select></label>
  <label class="rv-chk"><input type="checkbox" id="rvCount"> Count-in</label><label class="rv-chk"><input type="checkbox" id="rvClick"> Click</label><label class="rv-chk"><input type="checkbox" id="rvFollow" checked> Follow</label>
  <button type="button" class="s-btn rv-small" id="rvDesel" disabled title="Deselect everything: notes, marks and comments (Esc)">✕ Deselect</button>
  <span class="rv-divider" aria-hidden="true"></span><label class="rv-f rv-inline-f"><span>Snap</span><select id="rvSnap">${SNAPS.map(([v,l])=>`<option value="${v}">${l}</option>`).join('')}</select></label>
  <div class="rv-zoom" role="group" aria-label="Zoom"><button type="button" class="rv-step" id="rvZOut" aria-label="Zoom out">−</button><input type="range" id="rvZoom" min="0" max="1000" aria-label="Zoom"><button type="button" class="rv-step" id="rvZIn" aria-label="Zoom in">+</button><button type="button" class="s-btn rv-small" id="rvZFit">Fit song</button></div></div>
 <details class="rv-techd" id="rvTechD"><summary><span>Techniques</span><span class="rv-techsum" id="rvTechSum"></span></summary><div class="rv-paltabs" role="tablist" aria-label="Technique groups">${TECH.map(g=>`<button type="button" role="tab" data-pal="${g.g}" aria-selected="${E.pal===g.g}">${g.name}</button>`).join('')}</div>
 <div class="rv-palette" id="rvPalette" role="toolbar" aria-label="Techniques for the selected notes"></div></details>
 <div class="rv-main"><div class="rv-canvas-col"><div class="rv-scroll" id="rvScroll" tabindex="0" role="application" aria-label="Tab editor. Arrow keys move the cursor, number keys type frets, Space plays." aria-describedby="rvHelp">
   <svg id="rvSvg" xmlns="http://www.w3.org/2000/svg" height="${GEO.H}" aria-hidden="true"></svg><div class="rv-spacer" id="rvSpacer"></div><div class="rv-playhead" id="rvPlayhead" hidden></div><input class="rv-inlined" id="rvInline" hidden aria-label="Text"></div>
   <div class="rv-empty" id="rvEmpty" hidden style="top:${GEO.TOP+Math.round(GEO.SP*1.2)}px"><b class="rv-e-fine">Click a string, then type a fret number</b><b class="rv-e-coarse">Tap a string, then tap a fret number in the pad</b><span class="rv-e-fine">or double-click to drop a note · Space plays it back</span><span class="rv-e-coarse">or double-tap the string to drop a note</span></div>
   <details class="rv-neckd" id="rvNeckD"><summary><span>Neck view</span><span class="rv-necksum">see where the notes sit · click a fret to add it</span></summary><div class="rv-neckwrap"><svg id="rvNeck" class="rv-neck" role="img" aria-label="Guitar neck showing the current notes"></svg></div></details>
   <p class="rv-help" id="rvHelp">Click to place the cursor, then type a fret. Double-click adds a note · drag notes to move, drag their tail to resize · drag the ruler to set a loop · double-click a lane above to add a section, chord or lyric · drag across the Comments lane to comment on a passage.</p>
   <p class="rv-status" id="rvStatus" aria-live="polite"></p></div>
  <aside class="rv-side s-card"><div class="rv-sidetabs" role="tablist"><button type="button" role="tab" data-panel="note">Note</button><button type="button" role="tab" data-panel="comments">Comments</button><button type="button" role="tab" data-panel="keys">Keys</button></div><div id="rvPanel"></div></aside></div></div>`;
 saveMsg=m=>{const s=$('rvSaved');if(s)s.textContent=m};if(W.innerWidth>900||E.techOpen)$('rvTechD').open=true;$('rvTechD').addEventListener('toggle',e=>{E.techOpen=e.target.open});if(E.neckOpen??W.innerWidth>900)$('rvNeckD').open=true;$('rvNeckD').addEventListener('toggle',e=>{E.neckOpen=e.target.open;E.neckKey=null;renderNeck()});$('rvNeck').addEventListener('pointerdown',neckDown);
 fillSongFields();wireEditor();renderPalette();render();renderPanel();syncHeader();
 const sc=$('rvScroll');sc.scrollLeft=c.view.scroll||0;requestAnimationFrame(()=>{render();sc.focus({preventScroll:true})})}
function fillSongFields(){const c=V.c;if(!c||!$('rvTitle'))return;$('rvTitle').value=c.name;$('rvBpm').value=c.bpm;$('rvTsN').value=c.ts[0];$('rvTsD').value=c.ts[1];$('rvCapo').value=c.capo;$('rvTone').value=c.tone;
 const tun=$('rvTun');tun.innerHTML=tuningOptions(c.tuningName);if(![...tun.options].some(o=>o.dataset.name===c.tuningName&&o.value===JSON.stringify(c.tuning))){tun.insertAdjacentHTML('afterbegin',`<option value="${esc(JSON.stringify(c.tuning))}" data-name="${esc(c.tuningName)}" selected>${esc(c.tuningName)} (this song)</option>`)}
 $('rvSnap').value=String(SNAPS.find(s=>Math.abs(s[0]-c.view.snap)<1e-6)[0]);setZoomSlider();$('rvBars').textContent=c.bars}
function syncHeader(){const c=V.c;if(!c||!$('rvUndo'))return;const sum=$('rvSongSum');if(sum)sum.textContent=`${c.bpm} BPM · ${c.ts[0]}/${c.ts[1]} · ${c.tuningName}${c.capo?' · capo '+c.capo:''} · ${TONES[c.tone].label} · ${c.bars} bars`;$('rvUndo').disabled=!E.hist.length;$('rvRedo').disabled=!E.fut.length;$('rvBars').textContent=c.bars;$('rvBarsDown').disabled=c.bars<=Math.max(1,Math.ceil((songEndQ(c)-EPS)/barQ(c)));
 const lb=$('rvLoop');lb.setAttribute('aria-pressed',String(E.loopOn));lb.textContent=E.loopOn&&E.loop?`⟲ Loop ${posShort(c,E.loop[0])}–${posShort(c,E.loop[1])}`:'⟲ Loop'}
function posShort(c,q){const bq=barQ(c),bar=Math.floor(q/bq+EPS),beat=(q-bar*bq)/beatQ(c);return Math.abs(beat)<.01?`${bar+1}`:`${bar+1}.${(beat+1).toFixed(1).replace(/\.0$/,'')}`}
const ZMIN=16,ZMAX=900;
function setZoomSlider(){const z=V.c.view.zoom;$('rvZoom').value=Math.round(Math.log(z/ZMIN)/Math.log(ZMAX/ZMIN)*1000)}
function setZoom(z,anchorPx){const c=V.c,sc=$('rvScroll');z=clamp(z,ZMIN,ZMAX);const ax=anchorPx==null?sc.clientWidth/2:anchorPx,tq=(sc.scrollLeft+ax-GEO.X0)/c.view.zoom;c.view.zoom=z;render();sc.scrollLeft=Math.max(0,GEO.X0+tq*z-ax);c.view.scroll=sc.scrollLeft;setZoomSlider();render();persist()}

function wireEditor(){const c=()=>V.c;
 $('rvBack').addEventListener('click',closeEditor);
 $('rvTitle').addEventListener('change',e=>commit(c=>{c.name=(e.target.value.trim()||'Untitled idea').slice(0,80)}));
 $('rvBpm').addEventListener('change',e=>commit(c=>{c.bpm=clamp(Math.round(+e.target.value||c.bpm),20,400)},'Tempo changed. Notes keep their place in the bar.'));
 $('rvTsN').addEventListener('change',e=>commit(c=>{c.ts=[+e.target.value,c.ts[1]]}));$('rvTsD').addEventListener('change',e=>commit(c=>{c.ts=[c.ts[0],+e.target.value]}));
 $('rvCapo').addEventListener('change',e=>commit(c=>{c.capo=+e.target.value}));$('rvTone').addEventListener('change',e=>commit(c=>{c.tone=e.target.value},`Sound: ${TONES[e.target.value].label}.`));
 $('rvTun').addEventListener('change',e=>{const o=e.target.options[e.target.selectedIndex];commit(c=>{c.tuning=JSON.parse(o.value);c.tuningName=o.dataset.name},`Tuning: ${o.dataset.name}.`)});
 $('rvBarsUp').addEventListener('click',()=>commit(c=>{c.bars++}));$('rvBarsDown').addEventListener('click',()=>commit(c=>{c.bars=Math.max(1,Math.max(Math.ceil((songEndQ(c)-EPS)/barQ(c)),c.bars-1))}));
 $('rvUndo').addEventListener('click',undo);$('rvRedo').addEventListener('click',redo);
 $('rvTurn').addEventListener('click',()=>{const h=$('rvTurnHost'),R=W.GuitarLabRiff;if(!R)return;if(!h.hidden){if(V.turn)V.turn.stop();h.hidden=true;$('rvTurn').setAttribute('aria-expanded','false');return}
 stopPlay();h.hidden=false;$('rvTurn').setAttribute('aria-expanded','true');const id=V.c.id;
 V.turn=R.panel(h,{mode:'vault',tab:V.turnTab||'answer',onTab:t=>{V.turnTab=t},riffId:id,riff:()=>V.c&&V.c.id===id?V.c:null,close:()=>{h.hidden=true;$('rvTurn').setAttribute('aria-expanded','false')},
  onSave:cr=>{const nid=importCreation(cr);if(!nid)return;const nm=cr.name;openCreation(nid);setTimeout(()=>{const s=$('rvSaved');if(s)s.textContent='Saved as a new riff · your original is unchanged'},60);V.turnMsg=nm},
  toGen:(f,an,rid)=>{const G=W.GuitarLabGenHook;if(!G){return}G.loadRiff(f,an,rid)},
  onAdd:(item,m)=>{/* an intro goes before your riff: everything from the riff on moves later by its length, nothing is removed (v91) */
   if(item.before){const t0=m.t0,len=item.len,sh=t=>t>=t0-1e-6?+(t+len).toFixed(4):t;commit(c=>{c.notes=c.notes.map(n=>({...n,t:sh(n.t)})).concat(item.notes.map(n=>({id:'n'+uid(),s:n.s,f:n.f,t:+(n.t+t0).toFixed(4),d:n.d,v:n.v||.8,x:{...(n.x||{})}})));
     c.marks=(c.marks||[]).map(k=>({...k,t:sh(k.t)}));(c.comments||[]).forEach(k=>{if(k.t0>=t0-1e-6){k.t0=sh(k.t0);k.t1=+(k.t1+len).toFixed(4)}});c.perc=(c.perc||[]).map(h=>({...h,t:sh(h.t)}));
     if(!c.marks.some(k=>k.lane==='section'&&Math.abs(k.t-(t0+len))<1e-3))c.marks.push({id:'m'+uid(),lane:'section',t:+(t0+len).toFixed(4),text:'Your riff'});c.marks.push({id:'m'+uid(),lane:'section',t:+t0.toFixed(4),text:item.name});
     const need=Math.ceil(Math.max(0,...c.notes.map(n=>n.t+n.d),...c.perc.map(h=>h.t+.25))/barQ(c)-1e-6);if(need>(c.bars||8))c.bars=need},'Put “'+item.name+'” before your riff');render();return}
   const off=+(m.t0+(item.includes?0:m.L)).toFixed(4);commit(c=>{const mk=n=>({id:'n'+uid(),s:n.s,f:n.f,t:+(n.t+off).toFixed(4),d:n.d,v:n.v||.8,x:{...(n.x||{})}});
    if(item.includes){c.notes=c.notes.filter(n=>n.t<m.t0-1e-6).concat(item.notes.map(mk));c.marks=(c.marks||[]).filter(k=>k.lane==='comment'||k.t<m.t0-1e-6)}else c.notes=c.notes.concat(item.notes.map(mk));
    /* a chain (v98) brings its own part marks and percussion */if(Array.isArray(item.secs)){c.marks=c.marks||[];item.secs.forEach(x=>c.marks.push({id:'m'+uid(),lane:'section',t:+(x.t+off).toFixed(4),text:String(x.text||'').slice(0,60)}))}else(c.marks=c.marks||[]).push({id:'m'+uid(),lane:'section',t:off,text:item.name});
    if(item.includes&&Array.isArray(item.perc))c.perc=(c.perc||[]).filter(h=>h.t<m.t0-1e-6).concat(item.perc.map(h=>({...h,id:'h'+uid(),t:+(h.t+off).toFixed(4)})));const need=Math.ceil((off+item.len)/barQ(c)-1e-6);if(need>(c.bars||8))c.bars=need},item.includes?'Your riff is now “'+item.name+'”':'Added “'+item.name+'” after your riff');render()}});h.scrollIntoView({block:'nearest'})});
$('rvDel').addEventListener('click',e=>{const b=e.currentTarget;if(b.dataset.armed){store.items=store.items.filter(x=>x.id!==V.c.id);persistNow();closeEditor();toast('Creation deleted.');return}b.dataset.armed='1';b.textContent='Really delete?';b.classList.add('rv-danger');setTimeout(()=>{if(b.isConnected){delete b.dataset.armed;b.textContent='Delete';b.classList.remove('rv-danger')}},3500)});
 D.querySelectorAll('#rvEd [data-ex]').forEach(b=>b.addEventListener('click',()=>{exportAs(b.dataset.ex);b.closest('details').open=false}));
 $('rvPlay').addEventListener('click',()=>isPlaying()?stopPlay():startPlay());
 $('rvLoop').addEventListener('click',()=>{const c=V.c;if(!E.loopOn&&!E.loop){const s=selNotes();if(s.length){const a=Math.min(...s.map(n=>n.t)),b=Math.max(...s.map(n=>n.t+n.d)),bq=barQ(c);E.loop=[Math.floor(a/bq+EPS)*bq,Math.ceil(b/bq-EPS)*bq]}else{const bq=barQ(c),bar=Math.floor(E.cur.t/bq+EPS);E.loop=[bar*bq,(bar+1)*bq]}}E.loopOn=!E.loopOn;syncHeader();render();if(isPlaying()){stopPlay();startPlay()}});
 $('rvSpeed').addEventListener('change',e=>{E.speed=+e.target.value;if(isPlaying()){stopPlay();startPlay()}});
 $('rvCount').addEventListener('change',e=>{E.countIn=e.target.checked});$('rvClick').addEventListener('change',e=>{E.click=e.target.checked});$('rvFollow').addEventListener('change',e=>{E.follow=e.target.checked});
 $('rvDesel').addEventListener('click',()=>{rvDeselect();$('rvScroll')?.focus({preventScroll:true})});
 $('rvSnap').addEventListener('change',e=>{V.c.view.snap=+e.target.value;persist();render();status(+e.target.value?`Snapping to ${SNAPS.find(s=>Math.abs(s[0]-(+e.target.value))<1e-6)[1].trim()}.`:'Free timing: notes go exactly where you put them, to the millisecond. Use Alt + ← / → to nudge 1 ms.')});
 $('rvZoom').addEventListener('input',e=>setZoom(ZMIN*Math.pow(ZMAX/ZMIN,(+e.target.value)/1000)));
 $('rvZIn').addEventListener('click',()=>setZoom(V.c.view.zoom*1.4));$('rvZOut').addEventListener('click',()=>setZoom(V.c.view.zoom/1.4));
 $('rvZFit').addEventListener('click',()=>{const sc=$('rvScroll'),c=V.c;setZoom((sc.clientWidth-GEO.X0-30)/Math.max(barQ(c),totalQ(c)));sc.scrollLeft=0;render()});
 D.querySelectorAll('#rvEd [data-pal]').forEach(b=>b.addEventListener('click',()=>{E.pal=b.dataset.pal;D.querySelectorAll('#rvEd [data-pal]').forEach(x=>x.setAttribute('aria-selected',String(x===b)));renderPalette()}));
 D.querySelectorAll('#rvEd [data-panel]').forEach(b=>b.addEventListener('click',()=>{E.panel=b.dataset.panel;renderPanel()}));
 const sc=$('rvScroll');sc.addEventListener('scroll',()=>{V.c.view.scroll=sc.scrollLeft;cancelAnimationFrame(E.raf2);E.raf2=requestAnimationFrame(()=>{render();positionInline()});clearTimeout(E.scT);E.scT=setTimeout(persist,600)},{passive:true});
 sc.addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey){e.preventDefault();const r=sc.getBoundingClientRect();setZoom(V.c.view.zoom*(e.deltaY<0?1.15:1/1.15),e.clientX-r.left)}else if(Math.abs(e.deltaY)>Math.abs(e.deltaX)&&!e.shiftKey&&sc.scrollWidth>sc.clientWidth+4){/* vertical wheel scrolls along the song */sc.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});
 new ResizeObserver(()=>render()).observe(sc);
 const svg=$('rvSvg');svg.addEventListener('pointerdown',onDown);svg.addEventListener('pointermove',onMove);svg.addEventListener('pointerup',onUp);svg.addEventListener('pointercancel',onUp);
 sc.addEventListener('keydown',onKey);
 /* undo/redo work anywhere in the editor (e.g. right after clicking a panel button), except while typing in a field */
 if(!W.__rvUndoKeys){W.__rvUndoKeys=1;D.addEventListener('keydown',e=>{const ed=$('rvEd'),sc=$('rvScroll');if(!ed||!ed.offsetParent||e.target===sc||E.editing||e.defaultPrevented)return;if(e.target!==D.body&&!ed.contains(e.target))return;const tag=(e.target.tagName||'').toLowerCase();if(['input','textarea','select'].includes(tag)||e.target.isContentEditable)return;
  if(!(e.ctrlKey||e.metaKey)||e.altKey)return;const k=e.key.toLowerCase();if(k==='z'){e.preventDefault();e.shiftKey?redo():undo()}else if(k==='y'){e.preventDefault();redo()}})}
 const inl=$('rvInline');inl.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'){e.preventDefault();finishInline(true)}else if(e.key==='Escape'){e.preventDefault();finishInline(false)}else if(e.key==='Tab'){e.preventDefault();finishInline(true,e.shiftKey?-1:1)}});inl.addEventListener('blur',()=>{if(!E.editing)return;if(performance.now()-(E.inlineAt||0)<250){setTimeout(()=>{if(E.editing)inl.focus()},0);return}finishInline(true)})}

/* ---------- drawing ---------- */
/* ---------- Neck view ---------- */
const NK={L:46,R:12,T:14,SG:18,FW:44,B:20};
function neckHi(c){let mx=0;c.notes.forEach(n=>{mx=Math.max(mx,n.f+c.capo)});return mx<=12?12:mx<=15?15:mx<=19?19:24}
function neckPlay(q){const c=V.c;if(!c||!$('rvNeckD')?.open)return;const on=c.notes.filter(n=>n.t<=q+1e-6&&n.t+n.d>q+1e-6);const key='p'+on.map(n=>n.id).join(',');if(key===E.neckKey)return;E.neckKey=key;drawNeck(on,'on')}
function renderNeck(){const c=V.c;if(!c||!$('rvNeckD')?.open||isPlaying())return;const sel=selNotes();let ns=sel,cls='sel';if(!ns.length){ns=c.notes.filter(n=>n.t<=E.cur.t+1e-6&&n.t+n.d>E.cur.t+1e-6);cls='cur'}const key='i'+cls+ns.map(n=>n.id+':'+n.s+':'+n.f).join(',')+'|'+E.cur.s+'|'+c.capo+'|'+c.tuning.join('.')+'|'+neckHi(c);if(key===E.neckKey)return;E.neckKey=key;drawNeck(ns,cls)}
function drawNeck(ns,cls){const c=V.c,svg=$('rvNeck');if(!svg)return;const hi=neckHi(c),{L,R,T,SG,FW,B}=NK,Wd=L+hi*FW+R,H=T+5*SG+B,y=s=>T+(5-s)*SG,x=f=>f===0?L-16:L+(f-.5)*FW;
 svg.setAttribute('viewBox',`0 0 ${Wd} ${H}`);let h='';
 const mk=[3,5,7,9,15,17,19,21].filter(f=>f<=hi),mid=T+2.5*SG;
 mk.forEach(f=>{h+=`<circle class="rv-nk-inlay" cx="${x(f)}" cy="${mid}" r="4.5"/>`});[12,24].filter(f=>f<=hi).forEach(f=>{h+=`<circle class="rv-nk-inlay" cx="${x(f)}" cy="${T+1.5*SG}" r="4.5"/><circle class="rv-nk-inlay" cx="${x(f)}" cy="${T+3.5*SG}" r="4.5"/>`});
 for(let f=1;f<=hi;f++)h+=`<line class="rv-nk-fret" x1="${L+f*FW}" y1="${T-4}" x2="${L+f*FW}" y2="${T+5*SG+4}"/>`;
 h+=`<line class="rv-nk-nut" x1="${L}" y1="${T-5}" x2="${L}" y2="${T+5*SG+5}"/>`;
 for(let s=0;s<6;s++)h+=`<line class="rv-nk-str${s===E.cur.s&&cls!=='on'?' cur':''}" x1="${L-24}" y1="${y(s)}" x2="${Wd-R}" y2="${y(s)}" style="stroke-width:${(.8+(5-s)*.28).toFixed(2)}"/><text class="rv-nk-lab${s===E.cur.s&&cls!=='on'?' cur':''}" x="12" y="${y(s)+4}">${SHARP[c.tuning[s]%12]}</text>`;
 [3,5,7,9,12,15,17,19,21,24].filter(f=>f<=hi).forEach(f=>{h+=`<text class="rv-nk-num" x="${x(f)}" y="${H-5}">${f}</text>`});
 if(c.capo)h+=`<rect class="rv-nk-capo" x="${L+(c.capo-.5)*FW-4}" y="${T-7}" width="8" height="${5*SG+14}" rx="4"><title>Capo ${c.capo}</title></rect>`;
 const seen=new Set();ns.forEach(n=>{const pf=n.f+c.capo,k=n.s+':'+pf;if(seen.has(k)||pf>hi)return;seen.add(k);const m=c.tuning[n.s]+c.capo+n.f;h+=`<g class="rv-nk-dot ${cls}"><circle cx="${x(pf)}" cy="${y(n.s)}" r="8.5"/><text x="${x(pf)}" y="${y(n.s)+3.6}">${SHARP[m%12]}</text></g>`});
 svg.innerHTML=h}
function neckDown(e){const c=V.c,svg=$('rvNeck');if(!c||!svg)return;e.preventDefault();const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const m=svg.getScreenCTM();if(!m)return;const p=pt.matrixTransform(m.inverse()),{L,T,SG,FW}=NK,hi=neckHi(c);
 const s=clamp(5-Math.round((p.y-T)/SG),0,5),pf=p.x<L?0:clamp(Math.floor((p.x-L)/FW)+1,1,hi),f=pf-c.capo;if(f<0){status(`That fret is behind the capo (fret ${c.capo}).`);return}
 const sel=selNotes();if(sel.length===1&&!isPlaying()){const n=sel[0];commit(cc=>{const nn=cc.notes.find(x=>x.id===n.id);if(nn){nn.s=s;nn.f=f}},`Moved to string ${6-s}, fret ${f}.`);const nn=V.c.notes.find(x=>x.id===n.id);if(nn)hearNote(nn,true);E.cur.s=s;renderPanel();return}
 E.cur.s=s;addNoteAt(s,E.cur.t,f);E.cur.t=snapT(c,E.cur.t+stepQ(c));render();renderPanel()}
/* (4 Dec 2026, Maddie) ✕ Deselect: a visible way to select nothing; on whenever notes, a mark or a comment are selected */
function rvSyncDesel(){const b=$('rvDesel');if(!b)return;const n=E.sel.size,on=n>0||!!E.item;b.disabled=!on;b.textContent=n>1?'✕ Deselect all':'✕ Deselect'}
function rvDeselect(){if(!E.sel.size&&!E.item)return;const n=E.sel.size;E.sel.clear();E.item=null;render();renderPanel();status(n>1?`Deselected ${n} notes.`:'Nothing selected.')}
function render(){const c=V.c,sc=$('rvScroll'),svg=$('rvSvg');if(!c||!sc||!svg)return;rvSyncDesel();renderNeck();const em=$('rvEmpty');if(em)em.hidden=c.notes.length>0;const vw=Math.max(200,sc.clientWidth),z=c.view.zoom,sx=sc.scrollLeft,tot=totalQ(c),tw=GEO.X0+(tot+barQ(c))*z+60;
 $('rvSpacer').style.width=Math.max(0,tw-vw)+'px';svg.setAttribute('width',vw);svg.setAttribute('viewBox',`0 0 ${vw} ${GEO.H}`);
 const X=t=>GEO.X0+t*z-sx,t0=Math.max(0,(sx-GEO.X0)/z-1),t1=(sx+vw-GEO.X0)/z+1,bq=barQ(c),bt=beatQ(c),g=snapQ(c),I=index(c),o=[];
 const yL=i=>GEO.RULER+i*GEO.LANE;
 o.push(`<rect class="rv-bg" x="0" y="0" width="${vw}" height="${GEO.H}"/>`);
 o.push(`<rect class="rv-lane rv-perclane" x="${GEO.LEFT}" y="${GEO.PERC-12}" width="${vw}" height="24"/>`);
 for(let i=0;i<4;i++)o.push(`<rect class="rv-lane ${i%2?'odd':''}" x="${GEO.LEFT}" y="${yL(i)}" width="${vw}" height="${GEO.LANE}"/>`);
 /* loop range */
 if(E.loop){const a=X(E.loop[0]),b=X(E.loop[1]);o.push(`<rect class="rv-loopband ${E.loopOn?'on':''}" x="${a}" y="0" width="${Math.max(1,b-a)}" height="${GEO.H}"/><rect class="rv-loopruler ${E.loopOn?'on':''}" x="${a}" y="2" width="${Math.max(1,b-a)}" height="${GEO.RULER-6}" rx="4"/>`)}
 /* comment bands */
 c.comments.forEach(m=>{const tt1=Math.max(m.t1,m.t0+.0001);if(tt1<t0||m.t0>t1)return;const a=X(m.t0),b=Math.max(a+6,X(tt1)),on=E.item&&E.item.type==='comment'&&E.item.id===m.id;o.push(`<rect class="rv-cband ${on?'on':''}" x="${a}" y="${GEO.LB}" width="${b-a}" height="${GEO.H-GEO.LB}" fill="${m.color}"/>`)});
 /* grid */
 const sub=g&&g*z>=9?g:(bt*z>=9?bt:bq);
 for(let q=Math.floor(t0/sub)*sub;q<=t1;q+=sub){const x=X(q);if(x<GEO.LEFT-1)continue;const isBar=Math.abs(q/bq-Math.round(q/bq))<1e-6,isBeat=Math.abs(q/bt-Math.round(q/bt))<1e-6;
  o.push(`<line class="rv-grid ${isBar?'bar':isBeat?'beat':''}" x1="${x}" x2="${x}" y1="${isBar?GEO.RULER:GEO.LB}" y2="${GEO.BOT+(isBar?8:0)}"/>`);
  if(isBar){const bar=Math.round(q/bq);o.push(`<text class="rv-barnum" x="${x+4}" y="15">${bar+1}</text><text class="rv-bartime" x="${x+4}" y="${GEO.RULER-3}">${fmtTime(q*msPerQ(c)).replace(/\.\d+$/,m=>m.slice(0,2))}</text>`)}
  else if(isBeat&&bt*z>=26)o.push(`<line class="rv-tick" x1="${x}" x2="${x}" y1="${GEO.RULER-6}" y2="${GEO.RULER}"/>`)}
 const endX=X(c.bars*bq);o.push(`<line class="rv-grid end" x1="${endX}" x2="${endX}" y1="${GEO.RULER}" y2="${GEO.BOT+8}"/>`);
 o.push(`<line class="rv-sep" x1="0" x2="${vw}" y1="${GEO.RULER}" y2="${GEO.RULER}"/><line class="rv-sep" x1="0" x2="${vw}" y1="${GEO.LB}" y2="${GEO.LB}"/>`);
 /* strings */
 for(let s=0;s<6;s++)o.push(`<line class="rv-str" x1="${GEO.LEFT}" x2="${vw}" y1="${yS(s)}" y2="${yS(s)}"/>`);
 /* section lines */
 c.marks.forEach(m=>{if(m.lane!=='section'||m.t<t0-4||m.t>t1)return;const x=X(m.t);o.push(`<line class="rv-secline" x1="${x}" x2="${x}" y1="${yL(0)}" y2="${GEO.BOT+8}"/>`)});
 /* lane items */
 const laneIdx={section:0,chord:1,lyric:2};const sortedMarks=[...c.marks].sort((a,b)=>a.t-b.t);
 sortedMarks.forEach((m,i)=>{if(m.t>t1)return;const nx=sortedMarks.slice(i+1).find(k=>k.lane===m.lane);const x=X(m.t),maxW=nx?X(nx.t)-x-4:400;if(x+maxW<GEO.LEFT)return;const li=laneIdx[m.lane],y=yL(li),on=E.item&&E.item.type==='mark'&&E.item.id===m.id;
  const txt=m.text||'…',chars=Math.max(1,Math.floor((maxW-12)/6.6)),shown=txt.length>chars?txt.slice(0,Math.max(1,chars-1))+'…':txt,w=Math.min(maxW,shown.length*6.6+14);
  o.push(`<g class="rv-mark ${m.lane} ${on?'on':''}"><rect x="${x}" y="${y+3}" width="${Math.max(10,w)}" height="${GEO.LANE-6}" rx="5"/><text x="${x+7}" y="${y+GEO.LANE/2+4}">${esc(shown)}</text></g>`)});
 c.comments.forEach((m,i)=>{const tt1=Math.max(m.t1,m.t0+.0001);if(tt1<t0||m.t0>t1)return;const a=X(m.t0),b=Math.max(a+16,X(tt1)),y=yL(3),on=E.item&&E.item.type==='comment'&&E.item.id===m.id,chars=Math.max(0,Math.floor((b-a-20)/6.4)),txt=(m.text||'New comment').replace(/\s+/g,' '),shown=txt.length>chars?txt.slice(0,Math.max(0,chars-1))+(chars>1?'…':''):txt;
  o.push(`<g class="rv-cmt ${on?'on':''}"><rect x="${a}" y="${y+3}" width="${b-a}" height="${GEO.LANE-6}" rx="5" fill="${m.color}"/><text x="${a+6}" y="${y+GEO.LANE/2+4}">💬 ${esc(shown)}</text></g>`)});
 /* tails */
 const vis=c.notes.filter(n=>n.t<=t1&&n.t+n.d>=t0-2);
 vis.forEach(n=>{const x=X(n.t),w=boxW(n),xe=X(n.t+n.d),y=yS(n.s);if(xe>x+w/2+1)o.push(`<line class="rv-tail ${E.sel.has(n.id)?'sel':''}" x1="${x+w/2}" x2="${xe}" y1="${y}" y2="${y}"/>`);if(E.sel.has(n.id))o.push(`<circle class="rv-handle" cx="${Math.max(xe,x+w/2+4)}" cy="${y}" r="4"/>`)});
 /* techniques that span or link */
 drawTech(c,vis,X,o,I);
 /* notes */
 vis.forEach(n=>{const x=X(n.t),y=yS(n.s),w=boxW(n),on=E.sel.has(n.id),x2=n.x||{};o.push(`<g class="rv-n ${on?'sel':''} ${x2.ghost?'ghost':''} ${x2.dead?'dead':''}"><rect x="${x-w/2}" y="${y-9.5}" width="${w}" height="19" rx="4"/><text x="${x}" y="${y+4.5}">${esc(fretLabel(n))}</text></g>`)});
 /* percussion hits */
 (c.perc||[]).forEach(h=>{if(h.t<t0-1||h.t>t1)return;const x=X(h.t),y=GEO.PERC,on=E.item&&E.item.type==='perc'&&E.item.id===h.id,K=PERC_OF(h.k);o.push(`<g class="rv-ph ${h.k} ${on?'on':''}"><title>${K[1]} · ${posLabel(c,h.t)}</title><circle cx="${x}" cy="${y}" r="9"/><text x="${x}" y="${y+4}">${K[2]}</text></g>`)});
 /* cursor */
 {const x=X(E.cur.t),y=yS(E.cur.s);o.push(`<line class="rv-curline" x1="${x}" x2="${x}" y1="${GEO.LB}" y2="${GEO.BOT+8}"/><rect class="rv-cur" x="${x-11}" y="${y-12}" width="22" height="24" rx="5"/>`)}
 /* marquee */
 if(E.drag&&E.drag.type==='marquee'&&E.drag.moved){const d=E.drag,a=Math.min(d.x0,d.x1)-sx,b=Math.max(d.x0,d.x1)-sx,yA=Math.min(d.y0,d.y1),yB=Math.max(d.y0,d.y1);o.push(`<rect class="rv-marq" x="${a}" y="${yA}" width="${b-a}" height="${yB-yA}"/>`)}
 if(E.drag&&E.drag.type==='newcomment'&&E.drag.moved){const a=X(Math.min(E.drag.a,E.drag.b)),b=X(Math.max(E.drag.a,E.drag.b));o.push(`<rect class="rv-cband on" x="${a}" y="${yL(3)}" width="${Math.max(2,b-a)}" height="${GEO.H-yL(3)}" fill="#FFC857"/>`)}
 /* left column */
 o.push(`<rect class="rv-leftcol" x="0" y="0" width="${GEO.LEFT}" height="${GEO.H}"/><line class="rv-sep" x1="${GEO.LEFT}" x2="${GEO.LEFT}" y1="0" y2="${GEO.H}"/>`);
 o.push(`<text class="rv-lanelab" x="8" y="17">Bar</text>`);GEO.LANES.forEach((l,i)=>o.push(`<text class="rv-lanelab" x="8" y="${yL(i)+GEO.LANE/2+4}">${LANE_LABEL[l]}</text>`));
 for(let s=0;s<6;s++){const m=c.tuning[s]+c.capo;o.push(`<text class="rv-strlab" x="${GEO.LEFT-10}" y="${yS(s)+4}">${pc(c.tuning[s])}</text><text class="rv-strnum" x="10" y="${yS(s)+4}">${6-s}</text>`)}
 if(c.capo)o.push(`<text class="rv-lanelab" x="8" y="${GEO.PICK+4}">Capo ${c.capo}</text>`);
 o.push(`<text class="rv-lanelab" x="8" y="${GEO.PERC+4}"><title>Percussion: tap to add thumb slaps, palm hits and knocks</title>Perc.</text>`);
 svg.innerHTML=o.join('');updatePos()}

function drawTech(c,vis,X,o,I){const yNote=n=>yS(n.s),fxA=GEO.FXA,fxB=GEO.FXB;
 /* runs for palm mute & let ring */
 for(const [k,lab] of [['pm','P.M.'],['lr','let ring']]){const arr=c.notes.filter(n=>n.x&&n.x[k]).sort((a,b)=>a.t-b.t);let run=null;const flush=()=>{if(!run)return;const a=X(run[0]),b=X(run[1]);o.push(`<text class="rv-fx" x="${a}" y="${k==='pm'?fxA:fxA}">${lab}</text>`);const tx=a+(lab.length*6.4)+4;if(b>tx+4)o.push(`<line class="rv-fxdash" x1="${tx}" x2="${b}" y1="${fxA-4}" y2="${fxA-4}"/><line class="rv-fxdash" x1="${b}" x2="${b}" y1="${fxA-8}" y2="${fxA}"/>`)};
  arr.forEach(n=>{if(run&&n.t<=run[1]+beatQ(c)+EPS)run[1]=Math.max(run[1],n.t+n.d);else{flush();run=[n.t,n.t+n.d]}});flush()}
 /* chord-group strum marks */
 const groups=new Map();c.notes.forEach(n=>{if(!n.x||!n.x.strum)return;const k=Math.round(n.t*1000);if(!groups.has(k))groups.set(k,{t:n.t,v:n.x.strum,ss:[]});groups.get(k).ss.push(n.s)});
 {const bg=new Map();c.notes.forEach(n=>{if(!n.x||!n.x.brush)return;const k=Math.round(n.t*1000);if(!bg.has(k))bg.set(k,{t:n.t,v:n.x.brush,ss:[]});bg.get(k).ss.push(n.s)});
  bg.forEach(gp=>{const x=X(gp.t)-(groups.has(Math.round(gp.t*1000))?24:14),lo=Math.min(...gp.ss),hi=Math.max(...gp.ss),y1=yS(hi)-8,y2=yS(lo)+8,up=gp.v==='u';o.push(`<line class="rv-brush" x1="${x}" x2="${x}" y1="${y1}" y2="${y2}"/><path class="rv-strumhead" d="${up?`M${x-4} ${y1+5} L${x} ${y1-2} L${x+4} ${y1+5}`:`M${x-4} ${y2-5} L${x} ${y2+2} L${x+4} ${y2-5}`}"/><text class="rv-brushlab" x="${x}" y="${up?y2+11:y1-4}">i</text>`)})}
 groups.forEach(gp=>{const x=X(gp.t)-14,lo=Math.min(...gp.ss),hi=Math.max(...gp.ss),y1=yS(hi)-8,y2=yS(lo)+8;const arp=gp.v.startsWith('arp');let d=`M${x} ${y1}`;for(let y=y1;y<y2;y+=6)d+=` q ${arp?-4:0} 3 0 6`;o.push(`<path class="rv-strum" d="${d}"/>`);const up=gp.v==='up'||gp.v==='arpD';o.push(`<path class="rv-strumhead" d="${up?`M${x-4} ${y1+5} L${x} ${y1-2} L${x+4} ${y1+5}`:`M${x-4} ${y2-5} L${x} ${y2+2} L${x+4} ${y2-5}`}"/>`)});
 vis.forEach(n=>{const x2=n.x||{};if(!Object.keys(x2).length)return;const x=X(n.t),y=yNote(n),w=boxW(n),nx=I.next.get(n.id),xr=x+w/2,xl=x-w/2,xe=X(n.t+n.d);
  /* legato to next */
  if(x2.leg&&nx){const xn=X(nx.t)-boxW(nx)/2,mid=(xr+xn)/2,lab=nx.f>n.f?'H':nx.f<n.f?'P':'H';o.push(`<path class="rv-arc" d="M${xr-3} ${y-10} Q${mid} ${y-24} ${xn+3} ${y-10}"/><text class="rv-tl" x="${mid}" y="${y-20}">${lab}</text>`)}
  if(x2.sl&&nx){const xn=X(nx.t)-boxW(nx)/2,up=nx.f>=n.f;o.push(`<line class="rv-slide" x1="${xr+1}" y1="${up?y+5:y-5}" x2="${xn-1}" y2="${up?y-5:y+5}"/>`);if(x2.sl==='shift'||xn-xr>26)o.push(`<text class="rv-tl" x="${(xr+xn)/2}" y="${y-12}">${x2.sl==='shift'?'S':'sl.'}</text>`)}
  if(x2.slin){const up=x2.slin==='below';o.push(`<line class="rv-slide" x1="${xl-15}" y1="${up?y+6:y-6}" x2="${xl-2}" y2="${up?y-2:y+2}"/>`)}
  if(x2.slout){const dn=x2.slout==='down';o.push(`<line class="rv-slide" x1="${xr+2}" y1="${dn?y-2:y+2}" x2="${xr+15}" y2="${dn?y+6:y-6}"/>`)}
  if(x2.tap)o.push(`<text class="rv-tl strong" x="${x}" y="${y-14}">T</text>`);
  if(x2.hfn)o.push(`<path class="rv-arc" d="M${xl-14} ${y-6} Q${xl-8} ${y-18} ${xl+1} ${y-11}"/><text class="rv-tl" x="${xl-10}" y="${y-17}">H</text>`);
  if(x2.slap)o.push(`<text class="rv-tl strong" x="${x}" y="${y-14}">S</text>`);if(x2.pop)o.push(`<text class="rv-tl strong" x="${x}" y="${y-14}">P</text>`);if(x2.perc)o.push(`<text class="rv-tl strong" x="${x}" y="${y-14}">✱</text>`);
  if(x2.acc)o.push(`<text class="rv-tl strong" x="${x}" y="${y-14}">${x2.acc===2?'^':'>'}</text>`);
  if(x2.stac)o.push(`<circle class="rv-dot" cx="${x}" cy="${y+14}" r="2"/>`);
  if(x2.tr){o.push(`<text class="rv-fx" x="${x-6}" y="${fxB}">tr</text>`);let d=`M${x+8} ${fxB-4}`;for(let xx=x+8;xx<Math.max(xe,x+30)-4;xx+=6)d+=' l3 -3 l3 3';o.push(`<path class="rv-wave" d="${d}"/><text class="rv-small" x="${xr+3}" y="${y-8}">(${x2.trf??n.f+2})</text>`)}
  if(x2.vib||x2.wh==='vib'){const wide=x2.vib===2||x2.wh==='vib',amp=wide?4:2.5,end=Math.max(xe,x+30);let d=`M${x-4} ${y-17}`;for(let xx=x-4;xx<end-6;xx+=wide?8:6)d+=` l${wide?4:3} ${-amp} l${wide?4:3} ${amp}`;o.push(`<path class="rv-wave" d="${d}"/>`);if(x2.wh==='vib')o.push(`<text class="rv-fx" x="${x}" y="${fxB}">w/bar</text>`)}
  if(x2.wh&&x2.wh!=='vib'){o.push(`<text class="rv-fx" x="${x}" y="${fxB}">w/bar ${x2.wh}</text>`);o.push(`<path class="rv-slide" d="M${x-2} ${y-14} l6 ${x2.wh==='dive'?10:6} ${x2.wh==='dive'?'':'l6 -6'}" fill="none"/>`)}
  if(x2.bend){const amt=x2.bamt||2,lab=x2.bend==='uni'?'U '+bendLabel(amt):bendLabel(amt),top=GEO.FXB+6,bx=xr+3;
   if(x2.bend==='pb'||x2.bend==='pbr'){o.push(`<path class="rv-bend" d="M${x} ${y-11} L${x} ${top+6}"/><path class="rv-bendhead" d="M${x-3.5} ${top+11} L${x} ${top+4} L${x+3.5} ${top+11}"/><text class="rv-bl" x="${x}" y="${top}">PB ${lab}</text>`);if(x2.bend==='pbr')o.push(`<path class="rv-bend dash" d="M${x+3} ${top+8} Q${x+16} ${top+8} ${x+18} ${y-8}"/><path class="rv-bendhead" d="M${x+14.5} ${y-13} L${x+18} ${y-6} L${x+21.5} ${y-13}"/>`)}
   else{o.push(`<path class="rv-bend" d="M${bx} ${y-3} Q${bx+12} ${y-3} ${bx+13} ${top+6}"/><path class="rv-bendhead" d="M${bx+9.5} ${top+11} L${bx+13} ${top+4} L${bx+16.5} ${top+11}"/><text class="rv-bl" x="${bx+13}" y="${top}">${lab}</text>`);
    if(x2.bend==='br'||x2.bend==='brb')o.push(`<path class="rv-bend dash" d="M${bx+16} ${top+8} Q${bx+30} ${top+8} ${bx+31} ${y-8}"/><path class="rv-bendhead" d="M${bx+27.5} ${y-13} L${bx+31} ${y-6} L${bx+34.5} ${y-13}"/>`);
    if(x2.bend==='brb')o.push(`<path class="rv-bend" d="M${bx+33} ${y-6} Q${bx+44} ${y-6} ${bx+45} ${top+6}"/><path class="rv-bendhead" d="M${bx+41.5} ${top+11} L${bx+45} ${top+4} L${bx+48.5} ${top+11}"/>`)}}
  if(x2.harm&&x2.harm!=='N')o.push(`<text class="rv-fx" x="${x}" y="${fxB}">${{A:'A.H.',P:'P.H.',T:'T.H.'}[x2.harm]}</text>`);
  if(x2.harm==='N')o.push(`<text class="rv-fx" x="${x}" y="${fxB}">N.H.</text>`);
  if(x2.trem){const k=x2.trem===8?1:x2.trem===32?3:2;for(let i=0;i<k;i++)o.push(`<line class="rv-slide" x1="${x-5}" y1="${y-13-i*4}" x2="${x+5}" y2="${y-17-i*4}"/>`)}
  if(x2.rake){o.push(`<text class="rv-fx" x="${xl-18}" y="${fxB}">rake</text><text class="rv-small" x="${xl-12}" y="${y+4}">x x</text>`)}
  if(x2.swell){const end=Math.max(xe,x+28);o.push(`<path class="rv-slide" d="M${x} ${fxB-4} L${end} ${fxB-8} M${x} ${fxB-4} L${end} ${fxB}" fill="none"/>`)}
  if(x2.grace){const gf=x2.gf??Math.max(0,n.f-2),gx=xl-12;o.push(`<text class="rv-small strong" x="${gx}" y="${y+3.5}">${gf}</text>`);if(x2.gt==='s')o.push(`<line class="rv-slide" x1="${gx+4}" y1="${y+3}" x2="${xl-1}" y2="${y-3}"/>`);else if(x2.gt!=='n')o.push(`<path class="rv-arc" d="M${gx} ${y-7} Q${(gx+xl)/2} ${y-15} ${xl} ${y-9}"/>`)}
  if(x2.pick)o.push(`<text class="rv-pick" x="${x}" y="${GEO.PICK+4}">${x2.pick==='d'?'⊓':'V'}</text>`)})}

/* ---------- hit testing & pointer ---------- */
function ptr(e){const svg=$('rvSvg'),r=svg.getBoundingClientRect(),c=V.c,sc=$('rvScroll');const px=e.clientX-r.left,py=e.clientY-r.top;return {px,py,cx:px+sc.scrollLeft,t:(px-GEO.X0+sc.scrollLeft)/c.view.zoom}}
function region(py){if(py<GEO.RULER)return {r:'ruler'};if(py>=GEO.PERC-13)return {r:'perc'};if(py<GEO.LB)return {r:'lane',lane:GEO.LANES[Math.floor((py-GEO.RULER)/GEO.LANE)]};return {r:'staff',s:clamp(Math.round(5-(py-GEO.TOP)/GEO.SP),0,5)}}
function noteAt(p){const c=V.c,z=c.view.zoom,sc=$('rvScroll');let best=null,bd=1e9;for(const n of c.notes){const x=GEO.X0+n.t*z-sc.scrollLeft,y=yS(n.s),w=boxW(n);const dx=Math.abs(p.px-x),dy=Math.abs(p.py-y);if(dx<=w/2+2&&dy<=11){const d=dx+dy;if(d<bd){bd=d;best=n}}}return best}
function tailAt(p){const c=V.c,z=c.view.zoom,sc=$('rvScroll');for(const n of c.notes){if(!E.sel.has(n.id))continue;const x=GEO.X0+n.t*z-sc.scrollLeft,xe=Math.max(GEO.X0+(n.t+n.d)*z-sc.scrollLeft,x+boxW(n)/2+4),y=yS(n.s);if(Math.abs(p.px-xe)<=6&&Math.abs(p.py-y)<=9)return n}return null}
function percAt(p){const c=V.c,z=c.view.zoom,sc=$('rvScroll');let best=null,bd=10;for(const h of c.perc||[]){const d=Math.abs(GEO.X0+h.t*z-sc.scrollLeft-p.px);if(d<bd){bd=d;best=h}}return best}
function markAt(p,lane){const c=V.c,z=c.view.zoom,sc=$('rvScroll');if(lane==='comment'){return c.comments.find(m=>{const a=GEO.X0+m.t0*z-sc.scrollLeft,b=Math.max(a+16,GEO.X0+m.t1*z-sc.scrollLeft);return p.px>=a-2&&p.px<=b+2})||null}
 const sorted=c.marks.filter(m=>m.lane===lane).sort((a,b)=>a.t-b.t);for(let i=sorted.length-1;i>=0;i--){const m=sorted[i],a=GEO.X0+m.t*z-sc.scrollLeft;if(p.px>=a-2&&p.px<=a+Math.max(24,(m.text||'…').length*6.6+14))return m}return null}
function onDown(e){const c=V.c;if(!c)return;if(E.editing)finishInline(true);const p=ptr(e),R=region(p.py);const nowT=performance.now(),L=E.lastDown;E.lastDown={t:nowT,x:p.px,y:p.py};if(L&&nowT-L.t<380&&Math.abs(L.x-p.px)<6&&Math.abs(L.y-p.py)<6){E.lastDown=null;E.drag=null;e.preventDefault();onDbl(e);return}if(p.px<GEO.LEFT){if(R.r==='staff')hearOpen(R.s);return}
 $('rvScroll').focus({preventScroll:true});e.currentTarget.setPointerCapture(e.pointerId);
 if(R.r==='ruler'){const t=snapT(c,p.t);E.drag={type:'loop',a:t,b:t,moved:false};return}
 /* Perc. row: tap a hit to select (drag to move), tap empty space to add one of the last kind you used */
 if(R.r==='perc'){const h=percAt(p);E.sel.clear();if(h){E.item={type:'perc',id:h.id};E.percKind=h.k;E.drag={type:'item',m:h,t0:p.t,orig:h.t,moved:false,snap:snapshot(c)};render();renderPanel();hearPerc(h);return}
  const t=snapT(c,p.t),k=E.percKind||'slap';let nh=null;commit(cc=>{nh={id:'p'+uid(),t,k,v:.85};(cc.perc=cc.perc||[]).push(nh)},`Added a ${PERC_OF(k)[1].toLowerCase()} at ${posLabel(c,t)}. Tap it to change the kind, Delete removes it.`);if(nh){E.item={type:'perc',id:nh.id};render();renderPanel();hearPerc(nh)}return}
 if(R.r==='lane'){const m=markAt(p,R.lane);if(m){E.item={type:R.lane==='comment'?'comment':'mark',id:m.id};E.sel.clear();if(R.lane==='comment'){E.panel='comments';const edge=edgeOf(m,p);E.drag={type:edge?'cedge':'item',m,edge,t0:p.t,orig:R.lane==='comment'?[m.t0,m.t1]:m.t,moved:false,snap:snapshot(c)}}else E.drag={type:'item',m,t0:p.t,orig:m.t,moved:false,snap:snapshot(c)};render();renderPanel();return}
  E.item=null;if(R.lane==='comment'){const t=snapT(c,p.t);E.drag={type:'newcomment',a:t,b:t,moved:false}}render();renderPanel();return}
 E.item=null;const tn=tailAt(p);if(tn){E.drag={type:'resize',n:tn,orig:new Map(selNotes().map(n=>[n.id,n.d])),t0:p.t,moved:false,snap:snapshot(c)};return}
 const n=noteAt(p);
 if(n){if(e.shiftKey||e.ctrlKey||e.metaKey){E.sel.has(n.id)?E.sel.delete(n.id):E.sel.add(n.id)}else if(!E.sel.has(n.id)){E.sel.clear();E.sel.add(n.id)}E.cur={s:n.s,t:n.t};E.lastFret=n.f;
  E.drag={type:'move',n,orig:new Map(selNotes().map(x=>[x.id,{t:x.t,s:x.s,f:x.f}])),t0:p.t,s0:n.s,moved:false,snap:snapshot(c),free:e.altKey};render();renderPanel();hearNote(n,true);return}
 E.drag={type:'marquee',x0:p.cx,y0:p.py,x1:p.cx,y1:p.py,moved:false,add:e.shiftKey||e.ctrlKey||e.metaKey,base:new Set(E.sel),s:R.s,t:p.t}}
function edgeOf(m,p){const c=V.c,z=c.view.zoom,sc=$('rvScroll'),a=GEO.X0+m.t0*z-sc.scrollLeft,b=GEO.X0+m.t1*z-sc.scrollLeft;if(b-a<24)return null;if(Math.abs(p.px-a)<6)return 'a';if(Math.abs(p.px-b)<6)return 'b';return null}
function onMove(e){const d=E.drag,c=V.c;if(!d||!c)return;const p=ptr(e);
 if(d.type==='loop'){d.b=snapT(c,p.t);if(Math.abs(d.b-d.a)>EPS)d.moved=true;if(d.moved){E.loop=[Math.min(d.a,d.b),Math.max(d.a,d.b)];render()}return}
 if(d.type==='newcomment'){d.b=snapT(c,p.t);d.moved=Math.abs(d.b-d.a)>EPS;render();return}
 if(d.type==='item'){const dt=p.t-d.t0;if(!d.moved&&Math.abs(dt*c.view.zoom)<4)return;d.moved=true;if(d.m.t0!==undefined){const len=d.orig[1]-d.orig[0],a=snapT(c,Math.max(0,d.orig[0]+dt));d.m.t0=a;d.m.t1=a+len}else d.m.t=snapT(c,Math.max(0,d.orig+dt));render();return}
 if(d.type==='cedge'){d.moved=true;const t=snapT(c,p.t);if(d.edge==='a')d.m.t0=Math.min(t,d.m.t1);else d.m.t1=Math.max(t,d.m.t0);render();return}
 if(d.type==='resize'){const dt=p.t-d.t0;if(!d.moved&&Math.abs(dt*c.view.zoom)<3)return;d.moved=true;selNotes().forEach(n=>{const o=d.orig.get(n.id);let nd=o+dt;const g=snapQ(c);if(g&&!e.altKey)nd=Math.max(g,Math.round(nd/g)*g);n.d=clamp(nd,.01,64)});render();return}
 if(d.type==='move'){const dt=p.t-d.t0,R=region(p.py),ds=R.r==='staff'?R.s-d.s0:0;if(!d.moved&&Math.abs(dt*c.view.zoom)<4&&!ds)return;d.moved=true;const g=snapQ(c),free=e.altKey||!g;
  const anchor=d.orig.get(d.n.id);let nt=anchor.t+dt;nt=free?snapT(c,nt,true):Math.round(nt/g)*g;const shift=nt-anchor.t;
  selNotes().forEach(n=>{const o=d.orig.get(n.id);n.t=Math.max(0,o.t+shift);const ns=clamp(o.s+ds,0,5);if(ns!==o.s){const pitch=c.tuning[o.s]+o.f,nf=pitch-c.tuning[ns];n.s=ns;n.f=nf>=0&&nf<=30?nf:o.f}else{n.s=o.s;n.f=o.f}});E.idx=null;E.cur={s:d.n.s,t:d.n.t};render();return}
 if(d.type==='marquee'){d.x1=p.cx;d.y1=p.py;if(Math.abs(d.x1-d.x0)+Math.abs(d.y1-d.y0)>5)d.moved=true;if(d.moved){const z=c.view.zoom,a=(Math.min(d.x0,d.x1)-GEO.X0)/z,b=(Math.max(d.x0,d.x1)-GEO.X0)/z,yA=Math.min(d.y0,d.y1),yB=Math.max(d.y0,d.y1);E.sel=new Set(d.add?d.base:[]);c.notes.forEach(n=>{const y=yS(n.s);if(n.t>=a-.0001&&n.t<=b&&y>=yA-8&&y<=yB+8)E.sel.add(n.id)})}render()}}
function onUp(e){const d=E.drag,c=V.c;E.drag=null;if(!d||!c)return;try{e.currentTarget.releasePointerCapture(e.pointerId)}catch(x){}
 if(d.type==='loop'){if(d.moved){E.loop=[Math.min(d.a,d.b),Math.max(d.a,d.b)];E.loopOn=true;status(`Loop set: ${posLabel(c,E.loop[0])} → ${posLabel(c,E.loop[1])}. Press ⟲ Loop to switch it off.`);if(isPlaying()){stopPlay();startPlay()}}else{E.cur.t=d.a;status(`Playback starts from ${posLabel(c,d.a)}.`)}syncHeader();render();renderPanel();return}
 if(d.type==='newcomment'){if(d.moved){addComment(Math.min(d.a,d.b),Math.max(d.a,d.b))}render();return}
 if(d.type==='item'||d.type==='cedge'||d.type==='resize'||d.type==='move'){if(d.moved){const now=snapshot(c);if(now!==d.snap){E.hist.push(d.snap);E.fut=[];changed()}}else if(d.type==='move'&&!(e.shiftKey||e.ctrlKey||e.metaKey)){E.sel=new Set([d.n.id]);render();renderPanel()}return}
 if(d.type==='marquee'){if(!d.moved){const R=region(d.y0);if(!d.add)E.sel.clear();E.cur={s:R.r==='staff'?R.s:E.cur.s,t:snapT(c,d.t)};E.typeBuf=''}render();renderPanel()}}
function onDbl(e){const c=V.c;if(!c)return;const p=ptr(e),R=region(p.py);
 if(R.r==='lane'&&R.lane!=='comment'){const m=markAt(p,R.lane);if(m){editInline(m);return}const t=snapT(c,p.t);let nm;commit(c=>{nm={id:'m'+uid(),lane:R.lane,t,text:''};c.marks.push(nm)});E.item={type:'mark',id:nm.id};render();editInline(nm);return}
 if(R.r==='lane'&&R.lane==='comment'){const m=markAt(p,'comment');if(m){E.panel='comments';E.item={type:'comment',id:m.id};renderPanel();focusComment(m.id)}else{const t=snapT(c,p.t);addComment(t,t+beatQ(c))}return}
 if(R.r==='staff'&&!noteAt(p)){addNoteAt(R.s,snapT(c,p.t),E.lastFret)}}
function addNoteAt(s,t,f){let nn=null;commit(c=>{const ex=c.notes.find(n=>n.s===s&&Math.abs(n.t-t)<1e-4);if(ex){ex.f=f;nn=ex}else{nn={id:'n'+uid(),s,f,t,d:stepQ(c),v:.8,x:{}};c.notes.push(nn)}});if(nn){E.sel=new Set([nn.id]);E.cur={s,t};E.lastFret=f;render();renderPanel();hearNote(nn,true)}return nn}

/* ---------- inline text (lanes) ---------- */
function editInline(m){E.editing=m.id;const inp=$('rvInline');inp.hidden=false;inp.value=m.text||'';inp.dataset.lane=m.lane;inp.placeholder={section:'Section name, e.g. Verse 1',chord:'Chord, e.g. Am7',lyric:'Lyric (Tab = next note)'}[m.lane];positionInline();E.inlineAt=performance.now();setTimeout(()=>{inp.focus();inp.select()},0)}
function positionInline(){const inp=$('rvInline'),c=V.c;if(!E.editing||!c||inp.hidden)return;const m=c.marks.find(x=>x.id===E.editing);if(!m){inp.hidden=true;return}const li={section:0,chord:1,lyric:2}[m.lane];inp.style.left=(GEO.X0+m.t*c.view.zoom)+'px';inp.style.top=(GEO.RULER+li*GEO.LANE+2)+'px'}
function finishInline(save,dir){const inp=$('rvInline'),c=V.c,id=E.editing;E.editing=null;inp.hidden=true;if(!c||!id)return;const m=c.marks.find(x=>x.id===id);if(!m)return;const txt=inp.value.trim().slice(0,200);
 if(save){commit(c=>{const mm=c.marks.find(x=>x.id===id);if(!txt)c.marks=c.marks.filter(x=>x.id!==id);else mm.text=txt})}else if(!m.text){c.marks=c.marks.filter(x=>x.id!==id);render()}
 if(save&&dir&&txt){const times=[...new Set(c.notes.map(n=>Math.round(n.t*1e4)/1e4))].sort((a,b)=>a-b);let nt=dir>0?times.find(t=>t>m.t+1e-4):[...times].reverse().find(t=>t<m.t-1e-4);if(nt==null)nt=Math.max(0,m.t+dir*stepQ(c));
  const ex=c.marks.find(x=>x.lane===m.lane&&Math.abs(x.t-nt)<1e-4);if(ex){E.item={type:'mark',id:ex.id};render();editInline(ex);return}let nm;commit(c=>{nm={id:'m'+uid(),lane:m.lane,t:nt,text:''};c.marks.push(nm)});E.item={type:'mark',id:nm.id};render();ensureVisible(nt);editInline(nm);return}
 $('rvScroll').focus({preventScroll:true})}
function ensureVisible(t){const sc=$('rvScroll'),c=V.c,x=GEO.X0+t*c.view.zoom;if(x<sc.scrollLeft+GEO.X0+20||x>sc.scrollLeft+sc.clientWidth-40)sc.scrollLeft=Math.max(0,x-sc.clientWidth*.35)}

/* ---------- comments ---------- */
function addComment(a,b){const c=V.c;if(b-a<EPS){const s=selNotes();if(s.length){a=Math.min(...s.map(n=>n.t));b=Math.max(...s.map(n=>n.t+n.d))}else b=a+beatQ(c)}let cm;commit(c=>{cm={id:'c'+uid(),t0:a,t1:b,text:'',color:COMMENT_COLORS[c.comments.length%COMMENT_COLORS.length],created:Date.now()};c.comments.push(cm)},'Comment added. Type it in the panel.');
 E.item={type:'comment',id:cm.id};E.panel='comments';render();renderPanel();focusComment(cm.id)}
function focusComment(id){setTimeout(()=>{const ta=D.querySelector(`#rvPanel [data-cmt="${id}"] textarea`);if(ta){ta.focus();ta.scrollIntoView({block:'nearest'})}},30)}
