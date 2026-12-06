(() => {
 'use strict';
 const W=window,D=document,M=W.GuitarLabFretModel;
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const $=id=>D.getElementById(id);
 let context,focusKey=null,preview=null,dialog=null,opener=null,oldOverflow='';
 let view={tab:'chords',scope:'all',root:'all',family:'all',fit:'all',page:0,chosen:null};
 const pageSize=12;
 const roleCopy={
  '1':'The reference point the other chord tones are measured from.',
  '3':'Four semitones above the root. The major third helps establish a major chord quality.',
  '♭3':'Three semitones above the root. The minor third helps establish a minor chord quality.',
  '5':'Seven semitones above the root. This perfect fifth supports major, minor and suspended chords.',
  '♭5':'Six semitones above the root. A flattened fifth appears in diminished and altered chords.',
  '♯5':'Eight semitones above the root. A raised fifth is an augmented or altered chord colour.',
  '7':'Eleven semitones above the root. It sits a semitone below the next octave.',
  '♭7':'Ten semitones above the root. With a major third it forms the core tritone of a dominant seventh.',
  '♭♭7':'Nine semitones above the root, spelled as a lowered seventh. This is the seventh of a fully diminished chord.',
  '2':'Two semitones above the root. A sus2 chord uses this in place of the third.',
  '4':'Five semitones above the root. A sus4 chord uses this in place of the third.',
  '9':'The same pitch class as the second. In an added or extended chord it is called the ninth.',
  '♭9':'One semitone above the root. A flat ninth creates a close, tense relationship with it.',
  '♯9':'Three semitones above the root, spelled as a raised ninth. It can coexist with a major third in an altered dominant chord.',
  '11':'The same pitch class as the fourth, named as an extension when a third is also present.',
  '♯11':'Six semitones above the root, spelled as a raised eleventh. Common in Lydian and altered dominant colours.',
  '6':'Nine semitones above the root. This sixth adds colour without requiring a seventh.',
  '13':'The same pitch class as the sixth, named as an extension in a seventh chord.',
  '♭13':'Eight semitones above the root, spelled as a lowered thirteenth.'
 };
 const choice=(value,label,current)=>`<option value="${value}" ${String(value)===String(current)?'selected':''}>${label}</option>`;
 const redraw=()=>W.GuitarLabFretExplorer?.render();
 function focused(){return context?.points.find(p=>p.join(':')===focusKey)||context?.points.at(-1);}
 function setFocus(key){focusKey=key;}
 function inspector(ctx){
  context=ctx;
  const p=focused(),all=M.catalogue(ctx.points.map(ctx.midi),ctx.a.root);
  if(!p)return `<aside class="fl-inspector" aria-label="Note inspector"><span class="s-kicker">Your note inspector</span><h2>Every note has<br>more than one home.</h2><p>Tap any fret. See the note as a root, a third, a fifth, or a colour in another chord.</p><div class="fl-empty-notes"><span>C</span><span>1</span><span>♭3</span><span>5</span></div><p>Add more notes to narrow the possibilities. Your selection can be a playable shape or a collection to learn from.</p><button class="s-btn" data-flearn-example="one">Try one C note →</button></aside>`;
  const key=p.join(':'),m=ctx.midi(p),pc=M.mod(m),a=ctx.a;
  focusKey=key;
  const rel=M.relationships(pc),common=[0,4,3,7].map(d=>rel[M.mod(pc-d)]),others=rel.filter(r=>!common.includes(r));
  const row=r=>`<button class="fl-relation" data-flearn-relation="${r.r}"><span><b>${M.N[pc]}</b> as <strong>${r.degree}</strong> of <b>${M.N[r.r]}</b></span><small>${r.examples.slice(0,3).map(c=>c.symbol).join(' · ')}${r.examples.length>3?' · +'+(r.examples.length-3):''} <span aria-hidden="true">↗</span></small></button>`;
  const other=ctx.points.filter(q=>q.join(':')!==key).slice().sort((x,y)=>ctx.midi(x)-ctx.midi(y));
  return `<aside class="fl-inspector" aria-label="Note inspector"><div class="fl-inspector-title"><div><span class="s-kicker">Inspecting this note</span><h2>${M.note(m)}</h2></div><button class="s-btn small" data-flearn-note-audio="${m}" aria-label="Hear ${M.note(m)}">♪ Hear</button></div><div class="fl-focus-notes" aria-label="Choose a selected note to inspect">${ctx.points.map(q=>`<button data-flearn-focus="${q.join(':')}" aria-pressed="${q.join(':')===key}">${M.note(ctx.midi(q))}</button>`).join('')}</div><p class="fl-current-role"><b>${M.N[pc]} = ${M.DEG[M.mod(pc-a.root)]}</b> relative to ${M.N[a.root]}${pc===a.bass?' · bass pitch class':''}</p><button class="s-btn primary fl-browse" data-flearn-open="chords">Explore ${all.length} chord possibilities <span aria-hidden="true">→</span></button><button class="fl-text-btn" data-flearn-open="scales">Explore ${a.scales.length} compatible scales →</button><span class="fl-small-label">This note can belong to…</span>${common.map(row).join('')}<details class="fl-more-roots"><summary>See all 12 root relationships</summary>${others.map(row).join('')}</details>${other.length?`<details class="fl-more-roots"><summary>Intervals from ${M.note(m)} to your other notes</summary><div class="fl-pair-list">${other.map(q=>{const n=ctx.midi(q),v=M.interval(m,n);return `<p><b>${M.note(n)}</b><span>${v.name} ${v.direction==='same pitch'?'':'· '+v.direction}</span></p>`;}).join('')}</div></details>`:''}<p class="fl-caption">Browser uses ${a.pcs.length===1?'this pitch':`all ${a.pcs.length} selected pitch classes`}. Inside, switch to any note on its own.</p></aside>`;
 }
 function currentNotes(){
  if(!context)return [];
  const point=context.points.find(p=>p.join(':')===view.scope);
  return (point?[point]:context.points).map(context.midi);
 }
 function open(tab='chords',scope='all',root='all'){
  if(!context?.points.length)return;
  opener=D.activeElement;
  view={tab,scope,root,family:'all',fit:'all',page:0,chosen:null};
  if(!dialog){
   dialog=D.createElement('dialog');dialog.id='flearn-dialog';dialog.className='fl-dialog';dialog.setAttribute('aria-labelledby','flearn-title');
   D.body.append(dialog);
   dialog.addEventListener('close',()=>{D.body.style.overflow=oldOverflow;if(opener?.isConnected)opener.focus({preventScroll:true});});
   dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
  }
  renderDialog();oldOverflow=D.body.style.overflow;D.body.style.overflow='hidden';dialog.showModal();
 }
 function filtered(){
  const notes=currentNotes(),a=M.analyze(notes,context.a.root);
  let rows=view.tab==='chords'?M.catalogue(notes,context.a.root):a.scales.map(s=>({...s,id:s.r+'|'+s.name,tones:M.scaleTones(s.r,s.name),symbol:M.N[s.r]+' '+s.name}));
  if(view.root!=='all')rows=rows.filter(c=>c.r===+view.root);
  if(view.tab==='chords'){
   if(view.family!=='all')rows=rows.filter(c=>c.family===view.family);
   if(view.fit==='complete')rows=rows.filter(c=>c.exact);
   if(view.fit==='needs')rows=rows.filter(c=>c.missing.length>0);
   if(view.fit==='pedal')rows=rows.filter(c=>c.pedal);
  }
  return {rows,a};
 }
 function renderDialog(){
  if(!dialog||!context)return;
  const {rows,a}=filtered(),pages=Math.ceil(rows.length/pageSize);
  view.page=Math.max(0,Math.min(view.page,pages-1));
  const start=view.page*pageSize,pcs=a.pcs;
  const chosen=rows.find(c=>c.id===view.chosen)||rows[start];view.chosen=chosen?.id??null;
  dialog.innerHTML=`<div class="fl-dialog-shell"><header class="fl-dialog-head"><div><span class="s-kicker">Learn from your notes</span><h2 id="flearn-title">One sound. Many possibilities.</h2><p>Study what the notes could belong to, then hear and build the missing pieces.</p></div><button class="s-btn" data-flearn-close aria-label="Close learning browser">Close ×</button></header><div class="fl-scope"><span>Study</span><div role="group" aria-label="Notes to study"><button data-flearn-scope="all" aria-pressed="${view.scope==='all'}">Together · ${context.points.length} note${context.points.length===1?'':'s'}</button>${context.points.map(p=>`<button data-flearn-scope="${p.join(':')}" aria-pressed="${view.scope===p.join(':')}">${M.note(context.midi(p))} only</button>`).join('')}</div></div><div class="fl-browser-controls"><div class="fl-tabs" role="group" aria-label="Relationship type"><button data-flearn-tab="chords" aria-pressed="${view.tab==='chords'}">Chords</button><button data-flearn-tab="scales" aria-pressed="${view.tab==='scales'}">Scales</button></div><label>Root<select id="flearn-root">${choice('all','All 12 roots',view.root)}${M.N.map((n,r)=>choice(r,n,view.root)).join('')}</select></label>${view.tab==='chords'?`<label>Family<select id="flearn-family">${['all','Major','Minor','Dominant','Suspended','Diminished','Augmented','Power'].map(f=>choice(f,f==='all'?'All families':f,view.family)).join('')}</select></label><label>Relationship<select id="flearn-fit">${[['all','All possibilities'],['complete','Complete pitch set'],['needs','Needs more tones'],['pedal','Upper chord + bass']].map(([v,t])=>choice(v,t,view.fit)).join('')}</select></label>`:''}</div><p class="fl-results-summary" role="status"><b>${rows.length} ${view.tab==='chords'?'chord possibilities':'containing scales'}</b> for ${a.notes.map(M.note).join(' · ')}. ${view.tab==='chords'?'Possibilities include incomplete chords; they are not names for the notes alone.':'Containing these pitches does not establish a key.'}</p><div class="fl-browser-body"><section class="fl-candidate-list" aria-label="${view.tab==='chords'?'Chord':'Scale'} possibilities"><div class="fl-results">${rows.slice(start,start+pageSize).map(c=>`<button class="fl-candidate" data-flearn-candidate="${c.id}" aria-pressed="${chosen?.id===c.id}"><span><b>${c.symbol}</b><small>${view.tab==='chords'?(c.exact?'Complete pitch set':c.pedal?'Upper chord + bass':'Needs '+c.missing.length+' more tone'+(c.missing.length===1?'':'s')):c.tones.length+'-note scale'}</small></span><p>${view.tab==='chords'?`${c.name} · ${c.tones.filter(t=>pcs.includes(t.pc)).map(t=>t.name+' = '+t.degree).join(' · ')}`:c.tones.map(t=>t.name).join(' · ')}</p></button>`).join('')||`<div class="fl-no-results"><h3>No matches with these filters.</h3><p>Try all roots and families, or study a single note above. A collection without a catalogue match is still musically valid.</p><button class="s-btn" data-flearn-reset>Reset filters</button></div>`}</div><nav class="fl-pagination" aria-label="Possibilities pages"><button class="s-btn small" data-flearn-page="-1" ${view.page===0?'disabled':''}>← Previous</button><span>${rows.length?`${start+1}–${Math.min(start+pageSize,rows.length)} of ${rows.length}`:'0 results'}</span><button class="s-btn small" data-flearn-page="1" ${view.page>=pages-1?'disabled':''}>Next →</button></nav><p class="fl-catalogue-note">${view.tab==='chords'?`${M.CHORDS.length} named chord formulas × 12 roots, including altered and suspended chords. Thirteenth formulas conventionally omit the eleventh. This is a broad catalogue, not every possible musical interpretation.`:`${M.SCALES.length} scale types × 12 roots. Note names follow each scale’s degree spelling; symmetric scales can have other useful spellings.`}</p></section><section class="fl-study-detail" aria-label="Relationship explanation">${chosen?detail(chosen,a):'<p>Choose a different filter or note to keep exploring.</p>'}</section></div></div>`;
 }
 function detail(c,a){
  const isChord=view.tab==='chords',pcs=a.pcs,present=c.tones.filter(t=>pcs.includes(t.pc)),missing=c.tones.filter(t=>!pcs.includes(t.pc));
  return `<span class="s-kicker">${isChord?'Inside the chord':'Inside the scale'}</span><h3 tabindex="-1" id="flearn-detail-title">${c.symbol}</h3><p class="fl-detail-sub">${isChord?c.name:'A '+c.tones.length+'-note collection'} · root ${M.N[c.r]}</p><div class="fl-lesson-callout">${isChord?(c.exact?`Your notes contain the complete formula${a.bass!==c.r?'. With your current bass, the voicing is <b>'+c.voicing+'</b>':''}.`:c.pedal?`Your lowest pitch, <b>${M.N[a.bass]}</b>, sits outside the upper chord formula. Treat it as a separate bass${missing.length?'; the upper chord still needs '+missing.map(t=>t.name).join(', '):''}.`:`<b>${present.length} of ${c.tones.length} chord tones</b> are present. Add <b>${missing.map(t=>t.name).join(' · ')}</b> to complete this formula. A completion can change the lowest note.`):`Every selected pitch is in this scale. ${missing.length?`The remaining notes are <b>${missing.map(t=>t.name).join(' · ')}</b>.`:'Your notes cover the whole pitch collection.'}`}</div><h4>Every tone and its job</h4><p class="fl-tone-help">Green = selected · outlined = not selected. Tap a tone to hear it.</p><div class="fl-formula">${c.tones.map(t=>`<button data-flearn-tone="${48+c.r+M.mod(t.pc-c.r)}" class="${pcs.includes(t.pc)?'present':''}" aria-label="Hear ${t.name}, ${M.ROLE_NAMES[t.degree]||t.degree}${pcs.includes(t.pc)?', selected tone':', additional tone'}"><b>${t.name}</b><span>${t.degree}</span></button>`).join('')}</div><div class="fl-tone-lessons">${present.map(t=>`<p><strong>${t.name} is the ${M.ROLE_NAMES[t.degree]?.toLowerCase()||t.degree} (${t.degree}) of ${M.N[c.r]}.</strong><span>${roleCopy[t.degree]||`${M.mod(t.pc-c.r)} semitones above the root, regardless of octave.`}${t.name!==M.N[t.pc]?' On the neck this same pitch is labelled '+M.N[t.pc]+'. The spelling here shows its role in the formula.':''}</span></p>`).join('')}</div><div class="s-actions fl-detail-actions"><button class="s-btn" data-flearn-hear="selection">Hear your selection</button><button class="s-btn primary" data-flearn-hear="complete">${isChord?'Hear completed chord':'Hear scale'}</button><button class="s-btn" data-flearn-show>Show ${isChord?'chord':'scale'} tones on neck →</button><button class="fl-text-btn" data-flearn-use-root>Use ${M.N[c.r]} as reference root</button></div><p class="fl-catalogue-note">${isChord?'Completed-chord audio is a root-position sketch, with a separate bass when shown. It is not a proposed guitar fingering. Formula degrees describe pitch classes; a 9 does not need to sit above every other voice.':'Scale audio runs upward from its root. Use the highlighted neck to connect the collection across strings.'}</p>`;
 }
 function chosenItem(){return filtered().rows.find(c=>c.id===view.chosen);}
 async function hear(notes,arp=false){await W.GuitarLabFretExplorer?.play(notes,arp);}
 function previewMarkup(){return preview?`<div class="fl-preview-banner"><span><b>Exploring ${esc(preview.name)}</b> · dashed amber notes are available tones; green notes are your selection.</span><button class="s-btn small" data-flearn-clear-preview>Clear preview</button></div>`:'';}
 D.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.dataset.flearnFocus!==undefined){setFocus(b.dataset.flearnFocus);redraw();return;}
  if(b.dataset.flearnNoteAudio!==undefined)return void hear([+b.dataset.flearnNoteAudio]);
  if(b.dataset.flearnExample)return void W.GuitarLabFretExplorer?.selectExample('one');
  if(b.dataset.flearnOpen)return void open(b.dataset.flearnOpen);
  if(b.dataset.flearnRelation!==undefined)return void open('chords',focusKey,b.dataset.flearnRelation);
  if(b.hasAttribute('data-flearn-clear-preview')){preview=null;redraw();return;}
  if(!dialog?.open||!dialog.contains(b))return;
  if(b.hasAttribute('data-flearn-close'))return void dialog.close();
  if(b.dataset.flearnScope!==undefined){view.scope=b.dataset.flearnScope;view.page=0;view.chosen=null;renderDialog();dialog.querySelector(`[data-flearn-scope="${view.scope}"]`)?.focus({preventScroll:true});return;}
  if(b.dataset.flearnTab){view.tab=b.dataset.flearnTab;view.page=0;view.chosen=null;renderDialog();dialog.querySelector(`[data-flearn-tab="${view.tab}"]`)?.focus({preventScroll:true});return;}
  if(b.hasAttribute('data-flearn-reset')){Object.assign(view,{root:'all',family:'all',fit:'all',page:0,chosen:null});renderDialog();return;}
  if(b.dataset.flearnCandidate){view.chosen=b.dataset.flearnCandidate;renderDialog();if(W.innerWidth<760)$('flearn-detail-title')?.focus();else dialog.querySelector('.fl-candidate[aria-pressed="true"]')?.focus({preventScroll:true});return;}
  if(b.dataset.flearnPage){const direction=b.dataset.flearnPage;view.page+=+direction;view.chosen=null;renderDialog();dialog.querySelector('.fl-results').scrollTop=0;dialog.querySelector(`[data-flearn-page="${direction}"]:not(:disabled)`)?.focus({preventScroll:true});return;}
  if(b.dataset.flearnTone)return void hear([+b.dataset.flearnTone]);
  const c=chosenItem();if(!c)return;
  if(b.dataset.flearnHear){const notes=b.dataset.flearnHear==='selection'?currentNotes().sort((a,b)=>a-b):c.tones.map(t=>48+c.r+M.mod(t.pc-c.r));if(b.dataset.flearnHear==='complete'&&c.pedal)notes.unshift(36+filtered().a.bass);return void hear(notes,view.tab==='scales'&&b.dataset.flearnHear==='complete');}
  if(b.hasAttribute('data-flearn-show')){preview={name:c.symbol,r:c.r,formula:c.tones.map(t=>t.pc)};dialog.close();W.GuitarLabFretExplorer?.setRoot(c.r,true);D.querySelector('.fx-board-card')?.scrollIntoView({behavior:'smooth',block:'start'});return;}
  if(b.hasAttribute('data-flearn-use-root')){W.GuitarLabFretExplorer?.setRoot(c.r);renderDialog();}
 });
 D.addEventListener('change',e=>{
  const property={'flearn-root':'root','flearn-family':'family','flearn-fit':'fit'}[e.target.id];
  if(!property||!dialog?.open)return;
  view[property]=e.target.value;view.page=0;view.chosen=null;renderDialog();$(e.target.id)?.focus();
 });
 W.GuitarLabFretLearning={inspector,setFocus,open,preview:()=>preview,previewMarkup};
})();
