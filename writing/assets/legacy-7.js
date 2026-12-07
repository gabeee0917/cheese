
/* Progressive-disclosure redesign: preserves original nodes/IDs and their event listeners. */
(()=>{'use strict';
 const lab=document.getElementById('lab'); if(!lab || lab.dataset.studio09)return; lab.dataset.studio09='true';
 const nav=lab.querySelector('nav');const header=lab.querySelector('header');const footer=lab.querySelector('footer');
 // Content shell and persistent, accessible module navigation.
 const shell=document.createElement('div');shell.className='appShell';
 const workspace=document.createElement('div');workspace.className='workspace';
 lab.insertBefore(shell,nav);shell.append(nav,workspace);
 for(const el of Array.from(lab.querySelectorAll(':scope > .tab'))) workspace.appendChild(el);
 if(footer)workspace.appendChild(footer);
 const caption=document.createElement('div');caption.className='navCaption';caption.textContent='YOUR STUDIO';nav.prepend(caption);
 nav.querySelectorAll('button[data-tab]').forEach((b,i)=>{
   const span=document.createElement('span');span.className='navNum';span.setAttribute('aria-hidden','true');span.textContent=String(i).padStart(2,'0');
   // Remove purely decorative sparkle from previous design.
   const label=(b.textContent||'').replace(/\s*✦/g,'').trim();b.textContent=label;b.prepend(span);
 });
 const tag=header?.querySelector('.tag');if(tag)tag.textContent='Edition 09 · Responsive';
 // Go-to-tool controls on the landing screen behave like original tab navigation.
 lab.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>{
   const target=b.getAttribute('data-go');const tab=nav.querySelector('button[data-tab="'+target+'"]');
   if(tab){tab.click();window.scrollTo({top:0,behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});}
 }));
 // Gather the existing step headings and controls into real visual groups.
 function regroup(side,keepIndices,extraSettingsTitle,extraDescription,buttonsToPin=[]){
   if(!side || side.dataset.restacked)return;side.dataset.restacked='true';
   const children=Array.from(side.children); const groups=[];let current=null;
   children.forEach(el=>{
     if(el.classList.contains('stepHeading')) {current=document.createElement('div');current.className='controlGroup';groups.push(current);}
     if(!current){current=document.createElement('div');current.className='controlGroup';groups.push(current);}
     if(!el.classList.contains('dividerLine'))current.appendChild(el);
   });
   side.replaceChildren();side.classList.add('controlStack');
   const advanced=groups.filter((_,i)=>!keepIndices.includes(i));
   groups.forEach((g,i)=>{if(keepIndices.includes(i))side.appendChild(g)});
   if(advanced.length){
     const details=document.createElement('details');details.className='advancedSettings';
     const summary=document.createElement('summary');summary.innerHTML='<span>'+extraSettingsTitle+'<small>'+extraDescription+'</small></span>';details.append(summary);
     const inner=document.createElement('div');inner.className='advancedBody';advanced.forEach(g=>inner.appendChild(g));details.append(inner);side.appendChild(details);
   }
   const pinned=[];buttonsToPin.forEach(id=>{const e=document.getElementById(id);if(e)pinned.push(e)});
   if(pinned.length){const bar=document.createElement('div');bar.className='primaryControls';pinned.forEach(el=>bar.append(el));side.append(bar);}
 }
 regroup(document.querySelector('#explorer .studioSide'),[0],'More fretboard filters','String sets, shape difficulty, neck position and degree display',['exFind','exReset']);
 document.querySelector('#explorer .studioSide').appendChild(document.getElementById('exProgression'));
 regroup(document.querySelector('#transLab .studioSide'),[0],'Phrase length & feel','Note count, rhythmic feel and hand reach',['tsGenerate','tsPrev','tsChallenge','tsGenerateStatus']);
 // The whole-key configuration is easy to find, while advanced relationship filters are opt-in.
 regroup(document.querySelector('#harmonic .hmControls'),[0,1],'Fine-tune the map','Connection families, density, vocabulary and sorting');
 // Set sensible default states; every advanced control is still available.
 const resizeNav=()=>{let active=nav.querySelector('button[aria-selected="true"]');if(window.innerWidth<=900 && active && !nav.dataset.initialScroll){active.scrollIntoView({block:'nearest',inline:'nearest'});nav.dataset.initialScroll='1';}};
 window.addEventListener('resize',()=>{if(window.innerWidth>900)delete nav.dataset.initialScroll});
 // Add a gentle visual cue: map swipes horizontally if its graph is wider than the phone.
 const canvas=document.getElementById('hmCanvas');if(canvas){canvas.setAttribute('aria-label','Interactive chord diagram. On small screens swipe horizontally to explore the map.');}
 // Focus drills on the overview: open a tool already set up for one of the current practice goals.
 const go=t=>{const b=nav.querySelector('button[data-tab="'+t+'"]');if(b)b.click();window.scrollTo({top:0,behavior:'auto'})};
 const HM=()=>window.GuitarLabHarmonicMap;
 lab.querySelectorAll('[data-focus]').forEach(b=>b.addEventListener('click',()=>{const f=b.dataset.focus;
  if(f==='fills'){go('transLab');const sd=document.getElementById('tsStartDeg');if(sd.value==='auto'){sd.value='2';sd.dispatchEvent(new Event('change'))}document.getElementById('tsGenerate').click();document.getElementById('tsGenerateStatus').textContent='Fill launched from degree 3. Change “Launch from degree” and generate again to try another.'}
  if(f==='cycle'){go('harmonic');HM()&&HM().openCycle()}
  if(f==='sus'){go('harmonic');HM()&&HM().focusSus()}
  if(f==='voice'){go('rhythm');const v=document.getElementById('voiceStyle');v.value='against';v.dispatchEvent(new Event('change'))}
 }));
 try{const last=localStorage.getItem('guitarlab-last-tab');if(last&&last!=='overview'){const b=nav.querySelector('button[data-tab="'+last+'"]');if(b)b.click()}}catch(e){}
 resizeNav();
})();
