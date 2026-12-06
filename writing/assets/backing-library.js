(() => {
 'use strict';
 const W=window,D=document,B=W.GuitarLabBacking,L=W.GuitarLabBackingLibraryData;
 if(!B||!L||!D.getElementById('backing'))return;
 const $=id=>D.getElementById(id),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const KEY='guitarlab-backing-library-v1',ids=new Set(L.GROOVES.map(g=>g.id)),pageSize=9;
 let prefs={favourites:[],recent:[],keepProg:false,keepTempo:false};
 try{const p=JSON.parse(localStorage.getItem(KEY)||'null');if(p){prefs={favourites:Array.isArray(p.favourites)?p.favourites.filter(id=>ids.has(id)):[],recent:Array.isArray(p.recent)?p.recent.filter(id=>ids.has(id)).slice(0,12):[],keepProg:!!p.keepProg,keepTempo:!!p.keepTempo};}}catch(e){}
 let dialog=null,opener=null,oldOverflow='',loadingId=null;
 const view={family:'all',q:'',feel:'all',tempo:'all',mode:'all',page:0};
 const featured=['pop','reggae','neosoul','funk','bossa','jazz','blues','rock','country','dance','ambient'];
 const familyName=id=>L.FAMILIES.find(f=>f[0]===id)?.[1]||id;
 const profile=row=>B.GENRES[row.id];
 const modeOf=row=>B.PROGS[profile(row).progs[0]]?.[1]||'major';
 const feelOf=g=>['6/8','12/8'].includes(g.meter)?'compound':g.swing>0?'swung':'straight';
 const normal=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/&/g,' and ').replace(/[^a-z0-9]+/g,' ').trim();
 function save(){try{localStorage.setItem(KEY,JSON.stringify(prefs));}catch(e){status('Browser saving is unavailable. Your current track is still usable.');}}
 function status(text){if($('bl-status'))$('bl-status').textContent=text;}
 function renderLauncher(){
  let box=$('bl-launcher');if(!box){box=D.createElement('section');box.id='bl-launcher';box.className='bl-launcher';box.setAttribute('aria-label','Backing groove library');D.querySelector('#backing .studioIntro')?.after(box);}
  const row=L.GROOVES.find(g=>g.id===B.S.genre),g=B.GENRES[B.S.genre];
  if(!g)return;
  box.innerHTML=`<div class="bl-launcher-copy"><span class="s-kicker">Your backing band · ${L.GROOVES.length} grooves / ${L.FAMILIES.length} families</span><h3>${esc(g.label)}</h3><p>${esc(g.desc)}</p><div class="bl-launcher-tags"><span>${esc(familyName(row?.family||g.category))}</span><span>${B.S.meter}</span><span>${B.S.bpm} BPM</span><span>Any key · editable parts</span></div></div><div class="bl-launcher-actions"><button class="s-btn primary" data-bl-open>Browse ${L.GROOVES.length} grooves <span aria-hidden="true">→</span></button><button class="bl-link" data-bl-open="favourites">Your favourites · ${prefs.favourites.length}</button><small>Preview first. Load when you find your pocket.</small></div>`;
 }
 function open(family='all'){
  opener=D.activeElement;view.family=family;view.page=0;
  if(!dialog){dialog=D.createElement('dialog');dialog.id='bl-dialog';dialog.className='bl-dialog';dialog.setAttribute('aria-labelledby','bl-title');D.body.append(dialog);
   dialog.addEventListener('close',()=>{B.stopPreview();loadingId=null;D.body.style.overflow=oldOverflow;if(opener?.isConnected)opener.focus({preventScroll:true});});
   dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});
  }
  renderChrome();oldOverflow=D.body.style.overflow;D.body.style.overflow='hidden';dialog.showModal();$('bl-search').focus({preventScroll:true});
 }
 const options=(items,value)=>items.map(([v,t])=>`<option value="${v}" ${v===value?'selected':''}>${t}</option>`).join('');
 function renderChrome(){
  dialog.innerHTML=`<div class="bl-shell"><header class="bl-head"><div><span class="s-kicker">Find your pocket</span><h2 id="bl-title">The groove library.</h2><p>${L.GROOVES.length} playable arrangements. Every key. Your band, your way.</p></div><button class="s-btn" data-bl-close aria-label="Close groove library">Close ×</button></header><div class="bl-browser"><aside class="bl-sidebar"><span class="bl-section-label">Your collection</span><button data-bl-family="all"><span>All grooves</span><small>${L.GROOVES.length}</small></button><button data-bl-family="favourites"><span>Favourites</span><small id="bl-favourites-count">${prefs.favourites.length}</small></button><button data-bl-family="recent"><span>Recently used</span><small id="bl-recent-count">${prefs.recent.length}</small></button><span class="bl-section-label">Browse by family</span>${L.FAMILIES.map(([id,name])=>`<button data-bl-family="${id}"><span>${name}</span><small>${L.GROOVES.filter(g=>g.family===id).length}</small></button>`).join('')}<details class="bl-about"><summary>About these grooves</summary><p>Original practice arrangements played with the studio’s recorded instrument bank. These are editable band presets, rather than recordings of specific songs.</p><p>Latin entries are drum-kit adaptations. The short preview uses its suggested tempo and chords; loading can keep yours. Brush kits use soft taps without the repeated sweep wash.</p><p>Rhythm references: <a href="https://andrewrooneydrums.com/styles/reggae-drumming/" target="_blank" rel="noopener">Andrew Rooney · reggae</a>, <a href="https://www.drumeo.com/beat/the-bossa-nova/" target="_blank" rel="noopener">Mark Kelso / Drumeo · bossa nova</a>. Instrument credits are below the mixer.</p></details></aside><main class="bl-main"><div class="bl-search-row"><label class="bl-search"><span>Search the library</span><input id="bl-search" type="search" placeholder="Try reggae, acoustic, half-time, piano…" value="${esc(view.q)}"></label><button class="bl-link" data-bl-reset>Reset filters</button></div><div class="bl-filters"><label>Feel<select id="bl-feel">${options([['all','Any feel'],['straight','Straight'],['swung','Swung / shuffle'],['compound','6/8 & 12/8']],view.feel)}</select></label><label>Suggested tempo<select id="bl-tempo">${options([['all','Any tempo'],['slow','Slow · under 85'],['mid','Mid · 85–119'],['fast','Upbeat · 120+']],view.tempo)}</select></label><label>Starting harmony<select id="bl-mode">${options([['all','Any harmony'],['major','Major'],['minor','Minor'],['modal','Dorian / Mixolydian']],view.mode)}</select></label></div><div class="bl-result-head"><h3 id="bl-family-title">All grooves</h3><span id="bl-result-count" role="status"></span></div><div class="bl-cards" id="bl-cards"></div><nav class="bl-pages" id="bl-pages" aria-label="Groove library pages"></nav><div class="bl-load-options"><span>When loading</span><label><input id="bl-keep-prog" type="checkbox" ${prefs.keepProg?'checked':''}> Keep my chord progression</label><label><input id="bl-keep-tempo" type="checkbox" ${prefs.keepTempo?'checked':''}> Keep my tempo</label><small>Your key always stays. Loading sets the preset’s instruments; adjust or mute them in the mixer.</small></div><p class="bl-status" id="bl-status" role="status">Preview a groove for two bars. Load applies it to the track editor; playback starts when you press Play.</p></main></div></div>`;
  renderResults();
 }
 function matches(){
  const words=normal(view.q).split(' ').filter(Boolean);
  let rows=L.GROOVES.filter(row=>{
   const g=profile(row),mode=modeOf(row);
   if(view.family==='favourites'&&!prefs.favourites.includes(row.id))return false;
   if(view.family==='recent'&&!prefs.recent.includes(row.id))return false;
   if(!['all','favourites','recent'].includes(view.family)&&row.family!==view.family)return false;
   if(view.feel!=='all'&&feelOf(g)!==view.feel)return false;
   if(view.tempo==='slow'&&g.bpm>=85||view.tempo==='mid'&&(g.bpm<85||g.bpm>=120)||view.tempo==='fast'&&g.bpm<120)return false;
   if(view.mode==='modal'&&!['dorian','mixolydian'].includes(mode)||['major','minor'].includes(view.mode)&&mode!==view.mode)return false;
   const terms=normal([row.name,row.description,row.tags,row.base,row.family,familyName(row.family),g.bpm,g.meter,mode,B.DRUMS[g.drums]?.label,B.GTR[g.gtr]?.label,g.keysOn?g.keysTone:'',row.family==='rnb'?'rnb rhythm and blues hiphop':''].join(' '));
   return words.every(word=>terms.includes(word));
  });
  if(view.family==='recent')rows.sort((a,b)=>prefs.recent.indexOf(a.id)-prefs.recent.indexOf(b.id));
  else rows.sort((a,b)=>{const rank=id=>featured.includes(id)?featured.indexOf(id):100+L.GROOVES.findIndex(g=>g.id===id);return rank(a.id)-rank(b.id);});
  return rows;
 }
 function renderResults(){
  if(!dialog)return;
  const rows=matches(),pages=Math.max(1,Math.ceil(rows.length/pageSize));view.page=Math.max(0,Math.min(view.page,pages-1));
  const start=view.page*pageSize;
  dialog.querySelectorAll('[data-bl-family]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.blFamily===view.family)));
  $('bl-favourites-count').textContent=prefs.favourites.length;$('bl-recent-count').textContent=prefs.recent.length;
  $('bl-family-title').textContent=view.family==='all'?'All grooves':view.family==='favourites'?'Your favourites':view.family==='recent'?'Recently used':familyName(view.family);
  $('bl-result-count').textContent=rows.length+' groove'+(rows.length===1?'':'s');
  $('bl-cards').innerHTML=rows.slice(start,start+pageSize).map(row=>{
   const g=profile(row),fav=prefs.favourites.includes(row.id),isPreview=B.PREVIEW.id===row.id,loading=loadingId===row.id;
   const instruments=[g.drumsOn!==false?'Drums':'',g.bassOn!==false?'Bass':'',g.gtrOn!==false?'Guitar':'',g.keysOn?(g.keysTone==='ep'?'Rhodes':g.keysTone==='organ'?'Organ':g.keysTone==='pad'?'Pad':'Piano'):''].filter(Boolean);
   return `<article class="bl-card ${row.id===B.S.genre?'loaded':''}"><div class="bl-card-top"><span>${familyName(row.family)}</span><button class="bl-star" data-bl-favourite="${row.id}" aria-pressed="${fav}" aria-label="${fav?'Remove':'Add'} ${esc(row.name)} ${fav?'from':'to'} favourites">${fav?'★':'☆'}</button></div><h4>${esc(row.name)}</h4><div class="bl-meta"><span>${g.bpm} BPM</span><span>${g.meter}</span><span>${feelOf(g)==='compound'?'Compound':g.swing?g.swing+'% swing':'Straight'}</span>${row.id===B.S.genre?'<b>Loaded</b>':''}</div><p>${esc(row.description)}</p><div class="bl-instruments">${instruments.join(' · ')}</div><div class="bl-progression">${esc(B.PROGS[g.progs[0]]?.[0]||'Customisable harmony')}</div><div class="bl-card-actions"><button class="s-btn" data-bl-preview="${row.id}" aria-label="${isPreview?'Stop preview of':'Preview'} ${esc(row.name)}">${isPreview?(loading?'Loading…':'■ Stop preview'):'▷ Preview'}</button><button class="s-btn primary" data-bl-load="${row.id}" aria-label="Load ${esc(row.name)}">Load groove →</button></div></article>`;
  }).join('')||`<div class="bl-empty"><h4>${view.family==='favourites'?'Your shortlist starts here.':view.family==='recent'?'Find your first groove.':'No grooves match those filters.'}</h4><p>${view.family==='favourites'?'Tap the star on a groove to keep it here.':view.family==='recent'?'Grooves you load will appear here for a quick return.':'Try a broader search, another family, or reset the filters.'}</p><button class="s-btn" data-bl-reset>Browse all grooves</button></div>`;
  $('bl-pages').innerHTML=`<button class="s-btn small" data-bl-page="-1" ${view.page===0?'disabled':''}>← Previous</button><span>${rows.length?`${start+1}–${Math.min(start+pageSize,rows.length)} of ${rows.length}`:'0 results'}</span><button class="s-btn small" data-bl-page="1" ${view.page>=pages-1?'disabled':''}>Next →</button>`;
 }
 function reset(){Object.assign(view,{family:'all',q:'',feel:'all',tempo:'all',mode:'all',page:0});$('bl-search').value='';for(const id of ['feel','tempo','mode'])$('bl-'+id).value='all';renderResults();$('bl-search').focus();}
 D.addEventListener('click',async e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-bl-open')){open(b.dataset.blOpen||'all');return;}
  if(!dialog?.open||!dialog.contains(b))return;
  if(b.hasAttribute('data-bl-close'))return void dialog.close();
  if(b.hasAttribute('data-bl-reset'))return void reset();
  if(b.dataset.blFamily){view.family=b.dataset.blFamily;view.page=0;renderResults();return;}
  if(b.dataset.blPage){view.page+=+b.dataset.blPage;renderResults();$('bl-cards').scrollTop=0;dialog.querySelector(`[data-bl-page="${b.dataset.blPage}"]:not(:disabled)`)?.focus({preventScroll:true});return;}
  if(b.dataset.blFavourite){const id=b.dataset.blFavourite;prefs.favourites=prefs.favourites.includes(id)?prefs.favourites.filter(x=>x!==id):[...prefs.favourites,id];save();renderResults();renderLauncher();dialog.querySelector(`[data-bl-favourite="${id}"]`)?.focus({preventScroll:true});return;}
  if(b.dataset.blPreview){
   const id=b.dataset.blPreview,row=L.GROOVES.find(g=>g.id===id);
   if(B.PREVIEW.id===id){B.stopPreview();status('Preview stopped. Your track settings are unchanged.');return;}
   try{const audition=B.previewGroove(id);loadingId=id;renderResults();status('Loading preview · '+row.name+'…');const ok=await audition;if(!ok)return;loadingId=null;renderResults();status('Previewing '+row.name+' · two bars at '+profile(row).bpm+' BPM. Your track settings are unchanged.');dialog.querySelector(`[data-bl-preview="${id}"]`)?.focus({preventScroll:true});}
   catch(error){loadingId=null;renderResults();status('Preview could not start: '+(error.message||error));}
   return;
  }
  if(b.dataset.blLoad){const id=b.dataset.blLoad;if(B.loadGroove(id,{keepProg:prefs.keepProg,keepTempo:prefs.keepTempo})){prefs.recent=[id,...prefs.recent.filter(x=>x!==id)].slice(0,12);save();dialog.close();renderLauncher();$('btPlay').scrollIntoView({behavior:'smooth',block:'center'});$('btPlay').focus({preventScroll:true});}return;}
 });
 D.addEventListener('input',e=>{if(e.target.id==='bl-search'){view.q=e.target.value;view.page=0;renderResults();}});
 D.addEventListener('change',e=>{
  const id=e.target.id;if(['bl-feel','bl-tempo','bl-mode'].includes(id)){view[id.slice(3)]=e.target.value;view.page=0;renderResults();}
  if(id==='bl-keep-prog'||id==='bl-keep-tempo'){prefs[id==='bl-keep-prog'?'keepProg':'keepTempo']=e.target.checked;save();}
  if(['btGenre','btKey','btMode','btProg'].includes(id))renderLauncher();
 });
 W.addEventListener('guitarlab:preview-ended',()=>{loadingId=null;if(dialog?.open){renderResults();status('Preview finished. Load a groove, or audition another.');}});
 W.GuitarLabBackingLibrary={open,renderLauncher};renderLauncher();
})();
