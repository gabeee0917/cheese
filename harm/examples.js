/* Source-checked starting lines, using the same editor and playback as personal melodies.
   HZ_FAMILIAR is embedded from fixtures/familiar-melodies.json by the build. */
function hzExampleInfo(){const p=$('hzExampleInfo');if(!p)return;const m=HZ_FAMILIAR.find(x=>x.id===hz.example);p.replaceChildren();p.hidden=!m;if(!m)return;
 p.append('Starting example: '+m.edition+'. ');if(m.focus)p.append(m.focus+' ');const a=document.createElement('a');a.href=m.source;a.target='_blank';a.rel='noopener noreferrer';a.textContent='Score source';p.append(a,'. Try Diatonic, Borrowed, Pedal or Jazz with the same tempo and sound. Undo brings back your line and chord choices.')}
function hzInitExamples(){const sel=$('hzPreset');if(!sel||sel.querySelector('[data-hz-examples]'))return;const group=document.createElement('optgroup');group.label='Familiar melodies';group.dataset.hzExamples='';
 HZ_FAMILIAR.forEach(m=>{const o=document.createElement('option');o.value='example:'+m.id;o.textContent=m.pickerLabel||m.title;group.append(o)});sel.append(group);
 const p=document.createElement('p');p.id='hzExampleInfo';p.className='micro';p.hidden=true;sel.closest('label').after(p);hzExampleInfo()}
function hzLoadExample(id){const m=HZ_FAMILIAR.find(x=>x.id===id);if(!m)return false;if(hzLockBlock())return false;
 // Validate every pitch before changing anything. Never octave-shift an example to fit a tuning.
 let prev=5;const notes=[];for(const source of m.notes){const p=hzPos(source.m,prev);if(!p){hzSay('This example does not fit the current tuning and capo. Your line is unchanged.');return false}prev=p.f;notes.push({...JSON.parse(JSON.stringify(source)),s:p.s,f:p.f,_m:source.m})}
 hzSnapshot(null,null,true);stopAll();hz.notes=notes;hz.lead=m.lead;hz.ts=m.ts.slice();hz.example=m.id;
 // Set the source key directly: the key-change listener would transpose the melody.
 $('hzKey').value=String(m.key);$('hzMode').value=m.mode;hz.lastK=m.key;hz.lastMode=m.mode;hzRenderPad();hzSelectOnly(null);hz.selRest=null;hz.loopR=null;hz.cur={t:0,s:4};
 const manual=$('hzRhythm').value==='manual';if(manual)$('hzRhythm').value='bar';hz.style='diatonic';
 // The optional let-ring texture would lengthen source notes and fill written rests.
 // Use written lengths in memory; leave the stored playback preference untouched.
 hzView().ringAll=false;hzChanged();hzExampleInfo();
 hzSay(m.title+' loaded in '+m.ts.join('/')+' with its written pickup, rhythm and note lengths. '+(manual?'Chords are once per bar. ':'')+'Tempo and tone stay as set. Undo restores your previous line.');return true}
window.GuitarLabHzExamples={list:()=>HZ_FAMILIAR.map(m=>({id:m.id,title:m.title,edition:m.edition,source:m.source})),load:hzLoadExample};
