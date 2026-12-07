
/* Riff Vault — your own tabs: write, annotate and hear them played back.
   Data lives in this browser (localStorage 'guitarlab-vault-v1') and is included in studio backups. */
(()=>{'use strict';
const D=document,W=window,$=id=>D.getElementById(id),C=W.GuitarLabCore;
const KEY='guitarlab-vault-v1';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const uid=()=>Math.random().toString(36).slice(2,8)+Date.now().toString(36).slice(-4);
const SHARP=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const nname=m=>SHARP[((m%12)+12)%12]+(Math.floor(m/12)-1);
const pc=m=>SHARP[((m%12)+12)%12];
const EPS=1e-6;

/* ---------- tunings & tones ---------- */
const TUNINGS=[['Standard',[40,45,50,55,59,64]],['Half step down (E♭)',[39,44,49,54,58,63]],['D standard',[38,43,48,53,57,62]],['Drop D',[38,45,50,55,59,64]],['Drop C',[36,43,48,53,57,62]],['Double drop D',[38,45,50,55,59,62]],['DADGAD',[38,45,50,55,57,62]],['Open D',[38,45,50,54,57,62]],['Open G',[38,43,50,55,59,62]],['Open E',[40,47,52,56,59,64]],['Open C',[36,43,48,55,60,64]],['Open A',[40,45,52,57,61,64]]];
function allTunings(){let own=[];try{own=(JSON.parse(localStorage.getItem('guitarlab-tunings')||'[]')||[]).filter(t=>t&&Array.isArray(t.n)&&t.n.length===6).map(t=>[t.name,t.n,true])}catch(e){}return [...TUNINGS,...own]}
const TONES={clean:{label:'Acoustic steel',grp:'ga',natural:true},bright:{label:'Clean electric',grp:'ge'},warm:{label:'Jazz electric',grp:'gj'},nylon:{label:'Nylon',grp:'gn'},crunch:{label:'Crunch electric',grp:'gc',drive:true}};

/* ---------- techniques ---------- */
/* k = key on note.x, v = value (undefined → true). Groups appear as tabs in the palette. */
const TECH=[
 {g:'legato',name:'Legato',items:[
  {k:'leg',label:'Hammer-on / pull-off',short:'H/P',key:'h',desc:'Joins this note to the next note on the same string without picking: a hammer-on going up, a pull-off going down.'},
  {k:'sl',v:'legato',label:'Legato slide',short:'sl.',key:'s',desc:'Slides into the next note on the same string without picking it again.'},
  {k:'sl',v:'shift',label:'Shift slide',short:'S',desc:'Slides into the next note on the same string and picks it again when you arrive.'},
  {k:'slin',v:'below',label:'Slide in from below',short:'↗ in',desc:'Slides up into the note from a few frets below.'},
  {k:'slin',v:'above',label:'Slide in from above',short:'↘ in',desc:'Slides down into the note from a few frets above.'},
  {k:'slout',v:'down',label:'Slide out down',short:'out ↘',desc:'Slides away down the neck at the end of the note.'},
  {k:'slout',v:'up',label:'Slide out up',short:'out ↗',desc:'Slides away up the neck at the end of the note.'},
  {k:'tap',label:'Tap (picking hand)',short:'T',key:'t',desc:'Tapped with the picking hand instead of picked.'},
  {k:'hfn',label:'Hammer from nowhere',short:'H°',desc:'Fretting-hand hammer-on without picking first.'},
  {k:'tr',label:'Trill',short:'tr',desc:'Rapid hammer-ons and pull-offs between this fret and a trill fret (set it in the Note panel).'},
  {k:'grace',label:'Grace note',short:'grace',desc:'A quick extra note just before the beat that leads into this one (set its fret and style in the Note panel).'}]},
 {g:'bends',name:'Bends & vibrato',items:[
  {k:'bend',v:'bend',label:'Bend',short:'b',key:'b',desc:'Bend the string up. Press B again to cycle the amount: ½, full, 1½, 2, ¼.'},
  {k:'bend',v:'br',label:'Bend & release',short:'b r',key:'r',desc:'Bend up, then let it back down to the fretted note.'},
  {k:'bend',v:'pb',label:'Pre-bend',short:'pb',desc:'Bend before you pick, so the note starts already bent.'},
  {k:'bend',v:'pbr',label:'Pre-bend & release',short:'pb r',desc:'Start already bent, then release down to the fretted note.'},
  {k:'bend',v:'brb',label:'Bend, release, bend',short:'b r b',desc:'Up, back down, and up again in one pick.'},
  {k:'bend',v:'uni',label:'Unison bend',short:'U',desc:'Bend this note up to match a note held on the string above.'},
  {k:'vib',v:1,label:'Vibrato',short:'~',key:'v',desc:'Gentle, even vibrato.'},
  {k:'vib',v:2,label:'Wide vibrato',short:'~~',key:'w',desc:'Big, wide vibrato.'},
  {k:'wh',v:'dip',label:'Whammy dip',short:'dip',desc:'Quick dip down and back up with the whammy bar.'},
  {k:'wh',v:'dive',label:'Whammy dive',short:'dive',desc:'Dive the pitch down with the whammy bar.'},
  {k:'wh',v:'vib',label:'Whammy vibrato',short:'w/bar ~',desc:'Vibrato from the whammy bar (wider, smoother).'}]},
 {g:'mutes',name:'Mutes & feel',items:[
  {k:'pm',label:'Palm mute',short:'P.M.',key:'m',desc:'Rest the picking hand on the strings by the bridge: short and chunky.'},
  {k:'dead',label:'Dead note',short:'x',key:'x',desc:'Fretting hand muted: a percussive “chk” with no pitch.'},
  {k:'ghost',label:'Ghost note',short:'( )',key:'g',desc:'Played very softly, felt more than heard.'},
  {k:'acc',v:1,label:'Accent',short:'>',key:'a',desc:'Played louder than the notes around it.'},
  {k:'acc',v:2,label:'Heavy accent',short:'^',desc:'Played much harder.'},
  {k:'stac',label:'Staccato',short:'•',key:'.',desc:'Cut short.'},
  {k:'lr',label:'Let ring',short:'l.r.',key:'l',desc:'Let it sustain until that string is played again.'},
  {k:'swell',label:'Volume swell',short:'<',desc:'Fade the note in (volume knob or pedal).'},
  {k:'perc',label:'Percussive hit',short:'✱',desc:'Slap the body or strings for a drum-like hit (no pitch).'}]},
 {g:'harm',name:'Harmonics',items:[
  {k:'harm',v:'N',label:'Natural harmonic',short:'<12>',key:'n',desc:'Touch the string lightly over the fret wire. Rings out at 12, 7, 5, 4 and 3.'},
  {k:'harm',v:'A',label:'Artificial harmonic',short:'A.H.',desc:'Fret the note and touch 12 frets higher with the picking hand.'},
  {k:'harm',v:'P',label:'Pinch harmonic',short:'P.H.',key:'p',desc:'Pick with the thumb edge catching the string: a squeal.'},
  {k:'harm',v:'T',label:'Tapped harmonic',short:'T.H.',desc:'Fret the note and tap 12 frets higher.'}]},
 {g:'pick',name:'Picking & strums',items:[
  {k:'pick',v:'d',label:'Downstroke',short:'⊓',key:'d',desc:'Pick down toward the floor.'},
  {k:'pick',v:'u',label:'Upstroke',short:'V',key:'u',desc:'Pick up toward the ceiling.'},
  {k:'trem',v:16,label:'Tremolo picking',short:'≡',desc:'Pick the note rapidly for its whole length (set the speed in the Note panel).'},
  {k:'rake',label:'Rake',short:'rake',desc:'Drag the pick across muted strings into the note.'},
  {k:'strum',v:'down',label:'Strum down',short:'↓ strum',desc:'Notes starting together are strummed from the low string up.'},
  {k:'strum',v:'up',label:'Strum up',short:'↑ strum',desc:'Notes starting together are strummed from the high string down.'},
  {k:'strum',v:'arpU',label:'Arpeggio up',short:'arp ↑',desc:'Roll the chord slowly from low to high.'},
  {k:'strum',v:'arpD',label:'Arpeggio down',short:'arp ↓',desc:'Roll the chord slowly from high to low.'},
  {k:'strum',v:'brushDown',label:'Index brush down',short:'i ↓',desc:'A light nail sweep across the marked strings, from bass to treble.'},
  {k:'strum',v:'brushUp',label:'Index brush up',short:'i ↑',desc:'A light return brush across the marked strings, from treble to bass.'},
  {k:'slap',label:'Pitched slap',short:'S',desc:'A fretted or open note with a sharp slapped attack.'},
  {k:'pop',label:'Pop',short:'P',desc:'Pull the string so it snaps against the frets.'}]}
];
const TECH_FLAT=TECH.flatMap(g=>g.items.map(t=>({...t,g:g.g})));
const BEND_AMTS=[[1,'½'],[2,'full'],[3,'1½'],[4,'2'],[0.5,'¼']];
const bendLabel=a=>(BEND_AMTS.find(b=>Math.abs(b[0]-a)<.01)||[0,a/2+''])[1];
const NH_PITCH={12:12,24:24,19:19,7:19,5:24,4:28,9:28,16:28,3:31,2:36};

/* ---------- storage ---------- */
let store={version:1,items:[]};
function sanitizeNote(n){return W.GuitarLabVaultModel.sanitizeNote(n)}
function sanitize(c){return W.GuitarLabVaultModel.sanitize(c)}
function blank(o={}){return {id:'rv'+uid(),name:o.name||'Untitled idea',created:Date.now(),updated:Date.now(),bpm:o.bpm||90,ts:o.ts||[4,4],tuning:o.tuning||[40,45,50,55,59,64],tuningName:o.tuningName||'Standard',capo:o.capo||0,tone:o.tone||'clean',bars:o.bars||8,notes:[],marks:[],comments:[],view:{zoom:120,snap:.25,scroll:0}}}
const storage=W.GuitarLabVaultStorage(()=>localStorage.getItem(KEY),raw=>localStorage.setItem(KEY,raw),sanitize);
let saveT=0,saveMsg=()=>{},saveError='';
function load(){
 try{store={version:1,items:storage.load()};saveError='';return true}
 catch(e){saveError=e.message;return false}
}
function persistNow(){
 clearTimeout(saveT);saveT=0;
 try{storage.save(store.items);saveError='';saveMsg('Saved');return true}
 catch(e){saveError=e.name==='QuotaExceededError'?'Browser storage is full. Export this edit as a creation file.':e.message;
  saveMsg(saveError);toast(saveError);return false}
}
function persist(){saveMsg('Saving…');clearTimeout(saveT);saveT=setTimeout(persistNow,350)}
W.addEventListener('storage',e=>{if((e.key===KEY||e.key===null)&&!V.c){if(saveT&&!persistNow())return;load();if(V.view==='library')renderLibrary()}});

/* ---------- shared view state ---------- */
const V={view:'library',c:null,root:null,confirmDel:null,filter:''};

/* ---------- helpers shared by library & editor ---------- */
const barQ=c=>c.ts[0]*4/c.ts[1];
const beatQ=c=>4/c.ts[1];
const msPerQ=c=>60000/c.bpm;
const songEndQ=c=>c.notes.reduce((m,n)=>Math.max(m,n.t+n.d),0);
const totalQ=c=>Math.max(c.bars*barQ(c),songEndQ(c));
function fmtTime(ms){const neg=ms<0;ms=Math.abs(ms);const m=Math.floor(ms/60000),s=Math.floor(ms/1000)%60,r=Math.round(ms%1000);return (neg?'−':'')+m+':'+String(s).padStart(2,'0')+'.'+String(r).padStart(3,'0')}
function posLabel(c,q){const bq=barQ(c),bt=beatQ(c),bar=Math.floor(q/bq+EPS),rem=q-bar*bq,beat=rem/bt;return `Bar ${bar+1} · beat ${(beat+1).toFixed(Math.abs(beat-Math.round(beat))<.005?0:2)}`}
function ago(ts){const d=(Date.now()-ts)/1000;if(d<60)return 'just now';if(d<3600)return Math.floor(d/60)+' min ago';if(d<86400)return Math.floor(d/3600)+' h ago';if(d<86400*7)return Math.floor(d/86400)+' d ago';return new Date(ts).toLocaleDateString()}
function tuningLabel(c){return c.tuningName||c.tuning.map(pc).join('')}
function miniPreview(c){const bq=barQ(c),len=Math.min(totalQ(c),bq*8)||bq*4,W=220,H=54;let s=`<svg viewBox="0 0 ${W} ${H}" class="rv-mini" aria-hidden="true">`;for(let i=0;i<6;i++){const y=6+i*8.4;s+=`<line x1="0" x2="${W}" y1="${y}" y2="${y}"/>`}
 for(let b=0;b<=len/bq+EPS;b++){const x=b*bq/len*W;s+=`<line class="b" x1="${x}" x2="${x}" y1="6" y2="48"/>`}
 c.notes.forEach(n=>{if(n.t>len)return;const x=n.t/len*W,y=isThumbHit(n)?52:6+(5-n.s)*8.4,w=isThumbHit(n)?3:Math.max(3,n.d/len*W);s+=`<rect x="${x.toFixed(1)}" y="${(y-2.4).toFixed(1)}" width="${w.toFixed(1)}" height="4.8" rx="2.4"/>`});return s+'</svg>'}
function toast(msg){const t=D.getElementById('studio-toast');if(t){t.textContent=msg;t.classList.add('show');clearTimeout(toast._t);toast._t=setTimeout(()=>t.classList.remove('show'),2600)}}
function download(name,text,type){if(W.glSave)return W.glSave(text,name,type);const a=D.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;D.body.append(a);a.click();a.remove()}

/* ---------- library ---------- */
function tuningOptions(sel){return allTunings().map(([n,arr,own])=>`<option value="${esc(JSON.stringify(arr))}" data-name="${esc(n)}" ${sel&&sel===n?'selected':''}>${esc(n)}${own?' (yours)':''}</option>`).join('')}
function renderLibrary(){stopPlay();V.view='library';V.c=null;const root=V.root;if(!root)return;
 const items=[...store.items].sort((a,b)=>b.updated-a.updated),q=V.filter.trim().toLowerCase(),shown=q?items.filter(c=>c.name.toLowerCase().includes(q)):items;
 root.innerHTML=`<div class="s-pagehead rv-head"><div><div class="s-kicker">Your creations</div><h1>Riff Vault</h1><p>Write tab for your own riffs and songs, add lyrics and notes, and hear it played back.</p></div><div class="rv-head-act"><button type="button" class="s-btn" id="rvImportBtn">Import</button><button type="button" class="s-btn primary" id="rvNew">+ New creation</button></div></div>
 <input type="file" id="rvImportFile" accept=".json,application/json" hidden>
 ${saveError?`<p class="rv-save-error" role="alert">${esc(saveError)}</p>`:''}<div id="rvNewForm"></div>
 ${items.length?`${items.length>6?`<div class="rv-filter"><input type="search" id="rvFilter" placeholder="Find a creation…" value="${esc(V.filter)}" aria-label="Find a creation"></div>`:''}<div class="rv-grid">${shown.map(c=>`<article class="rv-card s-card" data-id="${esc(c.id)}"><button type="button" class="rv-card-open" data-open="${esc(c.id)}" aria-label="Open ${esc(c.name)}">${miniPreview(c)}<h3>${esc(c.name)}</h3><p class="rv-card-meta">♩ ${c.bpm} · ${c.ts[0]}/${c.ts[1]} · ${esc(tuningLabel(c))}${c.capo?` · capo ${c.capo}`:''}</p><p class="rv-card-meta">${Math.ceil(totalQ(c)/barQ(c))} bars · ${c.notes.length} note${c.notes.length===1?'':'s'}${c.comments.length?` · ${c.comments.length} comment${c.comments.length===1?'':'s'}`:''} · edited ${ago(c.updated)}</p></button><div class="rv-card-act">${V.confirmDel===c.id?`<span class="rv-confirm">Delete for good?</span><button type="button" class="s-btn rv-danger" data-del-yes="${esc(c.id)}">Delete</button><button type="button" class="s-btn" data-del-no>Keep</button>`:`<button type="button" class="s-btn" data-dup="${esc(c.id)}">Duplicate</button><button type="button" class="s-btn" data-del="${esc(c.id)}" aria-label="Delete ${esc(c.name)}">Delete</button>`}</div></article>`).join('')}</div>${q&&!shown.length?'<p class="rv-empty-note">No creations match that.</p>':''}`:''}`;
 $('rvNew').addEventListener('click',showNewForm);
 $('rvImportBtn').addEventListener('click',()=>$('rvImportFile').click());$('rvImportFile').addEventListener('change',e=>importFile(e.target.files[0]));
 const f=$('rvFilter');if(f)f.addEventListener('input',()=>{V.filter=f.value;const pos=f.selectionStart;renderLibrary();const f2=$('rvFilter');f2.focus();f2.setSelectionRange(pos,pos)});
 root.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',()=>openCreation(b.dataset.open)));
 root.querySelectorAll('[data-dup]').forEach(b=>b.addEventListener('click',()=>{const src=store.items.find(c=>c.id===b.dataset.dup);if(!src)return;const cp=sanitize(JSON.parse(JSON.stringify(src)));cp.id='rv'+uid();cp.name=(src.name+' (copy)').slice(0,80);cp.created=cp.updated=Date.now();store.items.push(cp);if(!persistNow()){store.items.pop();renderLibrary();return}renderLibrary();toast('Duplicated.')}));
 root.querySelectorAll('[data-del]').forEach(b=>b.addEventListener('click',()=>{V.confirmDel=b.dataset.del;renderLibrary()}));
 root.querySelectorAll('[data-del-no]').forEach(b=>b.addEventListener('click',()=>{V.confirmDel=null;renderLibrary()}));
 root.querySelectorAll('[data-del-yes]').forEach(b=>b.addEventListener('click',()=>{const before=store.items;store.items=before.filter(c=>c.id!==b.dataset.delYes);V.confirmDel=null;if(!persistNow()){store.items=before;renderLibrary();return}renderLibrary();toast('Deleted.')}));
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
 $('rvNExample').addEventListener('click',()=>{const c=exampleCreation();store.items.push(c);if(!persistNow()){store.items.pop();return}box.innerHTML='';openCreation(c.id,false);toast('Example riff opened. Press ▶ Play to hear it, then change anything.')});
 $('rvNewF').addEventListener('submit',e=>{e.preventDefault();const tun=$('rvNTun'),opt=tun.options[tun.selectedIndex];const c=blank({name:($('rvNName').value.trim()||'Untitled idea').slice(0,80),bpm:clamp(Math.round(+$('rvNBpm').value||90),20,400),ts:[+$('rvNTsN').value,+$('rvNTsD').value],tuning:JSON.parse(tun.value),tuningName:opt.dataset.name,capo:+$('rvNCapo').value,tone:$('rvNTone').value});
  store.items.push(c);if(!persistNow()){store.items.pop();return}openCreation(c.id,true)})}
async function importFile(file){if(!file)return;if(file.size>20*1024*1024){toast('Choose a creation file smaller than 20 MB.');return}try{const txt=await file.text(),data=JSON.parse(txt);let list=[];if(Array.isArray(data))list=data;else if(data&&Array.isArray(data.items))list=data.items;else if(data&&data.creation)list=[data.creation];else list=[data];
  const before=store.items.slice();let n=0;for(const raw of list){const c=sanitize(raw);if(!c)continue;if(store.items.some(x=>x.id===c.id))c.id='rv'+uid();store.items.push(c);n++}
  if(!n)throw Error('No creations found in that file.');if(!persistNow()){store.items=before;renderLibrary();return}renderLibrary();toast(`Imported ${n} creation${n>1?'s':''}.`)}catch(e){toast('Could not import: '+(e.message||'unreadable file'))}}

/* ---------- editor ---------- */
const GEO={PAD:18,LEFT:62,RULER:26,LANE:24,LANES:['section','chord','lyric','comment'],FXA:142,FXB:160,TOP:194,SP:26};
GEO.LB=GEO.RULER+GEO.LANE*4;GEO.X0=GEO.LEFT+GEO.PAD;GEO.BOT=GEO.TOP+5*GEO.SP;GEO.PICK=GEO.BOT+26;GEO.SLAP=GEO.PICK+33;GEO.H=GEO.SLAP+21;
const LANE_LABEL={section:'Sections',chord:'Chords',lyric:'Lyrics',comment:'Comments'};
const COMMENT_COLORS=['#FFC857','#7FD1FF','#FF8FA3','#9BE89B','#C3A6FF'];
const SNAPS=[[1,'♩  1/4'],[.5,'♪  1/8'],[1/3,'1/8 triplet'],[.25,'1/16'],[1/6,'1/16 triplet'],[.125,'1/32'],[1/12,'1/32 triplet'],[.0625,'1/64'],[0,'Off · free timing (ms)']];
const LENGTHS=[[4,'Whole'],[3,'Dotted half'],[2,'Half'],[1.5,'Dotted quarter'],[1,'Quarter'],[.75,'Dotted eighth'],[.5,'Eighth'],[1/3,'Eighth triplet'],[.375,'Dotted 16th'],[.25,'16th'],[1/6,'16th triplet'],[.125,'32nd'],[1/12,'32nd triplet'],[.0625,'64th']];
const yS=s=>GEO.TOP+(5-s)*GEO.SP;
const isThumbHit=n=>!!n.x?.thumbSlap;
const isBrush=n=>n.x?.strum==='brushDown'||n.x?.strum==='brushUp';
const eventY=n=>isThumbHit(n)?GEO.SLAP:yS(n.s);
const E={sel:new Set(),cur:{s:5,t:0},hist:[],fut:[],clip:null,drag:null,typeBuf:'',typeAt:0,lastFret:0,loop:null,loopOn:false,item:null,panel:'note',pal:'legato',follow:true,speed:1,countIn:false,click:false,idx:null,editing:null,raf:0};

function snapQ(c){return c.view.snap||0}
function snapT(c,t,force){const g=snapQ(c);if(g&&!force)return Math.max(0,Math.round(t/g)*g);const mpq=msPerQ(c);return Math.max(0,Math.round(t*mpq)/mpq)}
function stepQ(c){return snapQ(c)||.25}
function pitchOf(c,n){return c.tuning[n.s]+c.capo+n.f}
function fretLabel(n){if(isThumbHit(n))return '×';const x=n.x||{};let l=x.dead?'x':String(n.f);if(x.harm==='N')l='<'+n.f+'>';if(x.ghost)l='('+l+')';return l}
function boxW(n){return Math.max(15,fretLabel(n).length*7.1+7)}
function index(c){if(E.idx)return E.idx;const by=[[],[],[],[],[],[]];c.notes.forEach(n=>{if(!isThumbHit(n))by[n.s].push(n)});by.forEach(a=>a.sort((x,y)=>x.t-y.t));const next=new Map(),prev=new Map();by.forEach(a=>a.forEach((n,i)=>{if(a[i+1])next.set(n.id,a[i+1]);if(i)prev.set(n.id,a[i-1])}));return E.idx={by,next,prev}}
function noteById(id){return V.c&&V.c.notes.find(n=>n.id===id)}
function selNotes(){const c=V.c;return c?c.notes.filter(n=>E.sel.has(n.id)):[]}
function snapshot(c){const {view,...rest}=c;return JSON.stringify(rest)}
function commit(fn,msg){const c=V.c;if(!c)return;flushEdits();const before=snapshot(c);fn(c);if(snapshot(c)!==before){E.hist.push(before);if(E.hist.length>250)E.hist.shift();E.fut=[];changed();if(msg)status(msg)}}
function changed(){const c=V.c;c.updated=Date.now();const need=Math.max(1,Math.ceil((songEndQ(c)-EPS)/barQ(c)));if(need>=c.bars)c.bars=need+1;E.idx=null;
 const ids=new Set(c.notes.map(n=>n.id));for(const id of [...E.sel])if(!ids.has(id))E.sel.delete(id);persist();render();renderPanel();syncHeader();W.GuitarLabVaultDevelop?.sourceChanged(c.id)}
function flushEdits(){if(E._vsnap&&V.c){E.hist.push(E._vsnap);E._vsnap=null;E.fut=[];persistNow()}D.querySelectorAll('#rvEd textarea').forEach(ta=>{clearTimeout(ta._t);if(ta._snap){E.hist.push(ta._snap);ta._snap=null;E.fut=[]}})}
function undo(){flushEdits();const c=V.c;if(!c||!E.hist.length)return;E.fut.push(snapshot(c));restore(E.hist.pop());status('Undone.')}
function redo(){flushEdits();const c=V.c;if(!c||!E.fut.length)return;E.hist.push(snapshot(c));restore(E.fut.pop());status('Redone.')}
function restore(json){const c=V.c,o=JSON.parse(json);Object.assign(c,o);E.idx=null;persist();render();renderPanel();syncHeader();fillSongFields();try{const h=$('rvTurnHost');if(V.turn&&h&&!h.hidden){V.turn.draw();const st=h.querySelector('.rtStatus');if(st)st.textContent=''}}catch(e){}}
function status(msg){const s=$('rvStatus');if(s){s.textContent=msg;clearTimeout(status._t);status._t=setTimeout(()=>{if(s.textContent===msg)s.textContent=''},3500)}}

function openCreation(id,fresh){flushEdits();E.resizeObserver?.disconnect();xStop();V.turn?.stop();const c=store.items.find(x=>x.id===id);if(!c)return renderLibrary();stopPlay();V.view='editor';V.c=c;E.sel.clear();E.hist=[];E.fut=[];E.cur={s:5,t:0};E.item=null;E.idx=null;E.loop=null;E.loopOn=false;E.editing=null;E.panel='note';
 try{history.replaceState(null,'','#vault/'+encodeURIComponent(id))}catch(e){}
 buildEditor();if(fresh)status('Click anywhere on the tab, then type a fret number. Double-click adds a note.')}
function closeEditor(){flushEdits();if(!persistNow())return;load();E.resizeObserver?.disconnect();xStop();V.turn?.stop();stopPlay();try{history.replaceState(null,'','#vault')}catch(e){}renderLibrary()}

function buildEditor(){const c=V.c,root=V.root;
 const tsN=Array.from({length:16},(_,i)=>`<option value="${i+1}">${i+1}</option>`).join(''),tsD=[2,4,8,16].map(d=>`<option value="${d}">${d}</option>`).join('');
 root.innerHTML=`<div class="rv-ed" id="rvEd">
 <div class="rv-top"><button type="button" class="s-btn" id="rvBack">← Vault</button><input class="rv-title" id="rvTitle" maxlength="80" aria-label="Name of this creation"><span class="rv-saved" id="rvSaved" aria-live="polite">Saved</span>
  <div class="rv-top-act"><button type="button" class="s-btn rv-ic" id="rvUndo" title="Undo (Ctrl+Z)" aria-label="Undo">↶</button><button type="button" class="s-btn rv-ic" id="rvRedo" title="Redo (Ctrl+Shift+Z)" aria-label="Redo">↷</button>
  <button type="button" class="s-btn rv-turn" id="rvTurn" title="Explore answers, variations, sections, harmony and guitar parts; save them as new riffs">Develop this riff</button>
  <details class="rv-menu"><summary class="s-btn">Export ▾</summary><div class="rv-menu-pop"><button type="button" data-ex="copy">Copy as text tab</button><button type="button" data-ex="txt">Save text tab (.txt)</button><button type="button" data-ex="json">Save creation file (.json)</button></div></details>
  <button type="button" class="s-btn" id="rvAudioBtn">Align with recording</button><button type="button" class="s-btn" id="rvControls" aria-controls="rvPanel">Controls & shortcuts</button><button type="button" class="s-btn" id="rvToLab">Develop in workbench</button><button type="button" class="s-btn" id="rvDel">Delete</button></div></div>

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
  <span class="rv-divider" aria-hidden="true"></span><label class="rv-f rv-inline-f"><span>Snap</span><select id="rvSnap">${SNAPS.map(([v,l])=>`<option value="${v}">${l}</option>`).join('')}</select></label>
  <div class="rv-zoom" role="group" aria-label="Zoom"><button type="button" class="rv-step" id="rvZOut" aria-label="Zoom out">−</button><input type="range" id="rvZoom" min="0" max="1000" aria-label="Zoom"><button type="button" class="rv-step" id="rvZIn" aria-label="Zoom in">+</button><button type="button" class="s-btn rv-small" id="rvZFit">Fit song</button></div></div>
 <details class="rv-techd" id="rvTechD"><summary><span>Techniques</span><span class="rv-techsum" id="rvTechSum"></span></summary><div class="rv-paltabs" role="tablist" aria-label="Technique groups">${TECH.map(g=>`<button type="button" role="tab" data-pal="${g.g}" aria-selected="${E.pal===g.g}">${g.name}</button>`).join('')}</div>
 <div class="rv-palette" id="rvPalette" role="toolbar" aria-label="Techniques for the selected notes"></div></details>
 <div class="rv-hand" role="group" aria-label="Picking hand">
  <span class="rv-hand-label">Picking hand</span>
  <button type="button" class="s-btn" id="rvSlap" title="Place an unpitched sixth-string hit at the cursor (K)">Add thumb slap</button>
  <button type="button" class="s-btn" id="rvBrush" aria-expanded="false" aria-controls="rvBrushPanel" title="Choose strings and stroke direction at the cursor (I)">Index brush</button>
 </div>
 <div id="rvBrushPanel" class="rv-brush-panel" hidden></div>
 <div class="rv-main"><div class="rv-canvas-col"><div class="rv-scroll" id="rvScroll" tabindex="0" role="application" aria-label="Tab editor. Arrow keys move the cursor, number keys type frets, K adds a thumb slap, I opens the index brush, Space plays." aria-describedby="rvHelp">
   <svg id="rvSvg" xmlns="http://www.w3.org/2000/svg" height="${GEO.H}" aria-hidden="true"></svg><div class="rv-spacer" id="rvSpacer"></div><div class="rv-playhead" id="rvPlayhead" hidden></div><input class="rv-inlined" id="rvInline" hidden aria-label="Text"></div>
   <div class="rv-empty" id="rvEmpty" hidden style="top:${GEO.TOP+Math.round(GEO.SP*1.2)}px"><b class="rv-e-fine">Click a string, then type a fret number</b><b class="rv-e-coarse">Tap a string, then tap a fret number in the pad</b><span class="rv-e-fine">or double-click to drop a note · Space plays it back</span><span class="rv-e-coarse">or double-tap the string to drop a note</span></div>
   <details class="rv-neckd" id="rvNeckD"><summary><span>Neck view</span><span class="rv-necksum">see where the notes sit · click a fret to add it</span></summary><div class="rv-neckwrap"><svg id="rvNeck" class="rv-neck" role="img" aria-label="Guitar neck showing the current notes"></svg></div></details>
   <p class="rv-help" id="rvHelp">Click to place the cursor, then type a fret. Tap the Slaps lane to add a thumb hit, or open Index brush to choose strings. Double-click adds a note · drag notes to move, drag their tail to resize · drag the ruler to set a loop · double-click a lane above to add a section, chord or lyric · drag across the Comments lane to comment on a passage.</p>
   <p class="rv-status" id="rvStatus" aria-live="polite"></p></div>
  <aside class="rv-side s-card"><div class="rv-sidetabs" role="tablist"><button type="button" role="tab" data-panel="note">Note</button><button type="button" role="tab" data-panel="comments">Comments</button><button type="button" role="tab" data-panel="keys">Keys</button></div><div id="rvPanel"></div></aside></div><div class="rv-turnhost" id="rvTurnHost" hidden></div></div>`;
 saveMsg=m=>{const s=$('rvSaved');if(s)s.textContent=m};if(saveError)saveMsg(saveError);if(W.innerWidth>900||E.techOpen)$('rvTechD').open=true;$('rvTechD').addEventListener('toggle',e=>{E.techOpen=e.target.open});if(E.neckOpen??W.innerWidth>900)$('rvNeckD').open=true;$('rvNeckD').addEventListener('toggle',e=>{E.neckOpen=e.target.open;E.neckKey=null;renderNeck()});$('rvNeck').addEventListener('pointerdown',neckDown);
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
 $('rvSlap').addEventListener('click',()=>{placeThumbSlap(E.cur.t);$('rvScroll').focus({preventScroll:true})});
 $('rvBrush').addEventListener('click',toggleBrush);
 $('rvControls').addEventListener('click',()=>{E.panel='keys';renderPanel();$('rvPanel').scrollIntoView({block:'nearest'});$('rvPanel').setAttribute('tabindex','-1');$('rvPanel').focus({preventScroll:true})});
 $('rvToLab').addEventListener('click',()=>{try{W.GuitarLabRiff.importVault(V.c,selNotes().length?selNotes().map(n=>n.id):null);}catch(e){status(e.message)}});
 const title=$('rvTitle');let naming=false;
 const updateName=()=>{
  const c=V.c,name=(title.value.trim()||'Untitled idea').slice(0,80);
  if(!c||c.name===name)return;
  if(!naming){naming=true;commit(()=>{c.name=name});return}
  c.name=name;c.updated=Date.now();persist();
 };
 title.addEventListener('input',updateName);title.addEventListener('change',updateName);
 title.addEventListener('blur',()=>{updateName();naming=false;if(V.c)title.value=V.c.name});
 $('rvBpm').addEventListener('change',e=>commit(c=>{c.bpm=clamp(Math.round(+e.target.value||c.bpm),20,400)},'Tempo changed. Notes keep their place in the bar.'));
 $('rvTsN').addEventListener('change',e=>commit(c=>{c.ts=[+e.target.value,c.ts[1]]}));$('rvTsD').addEventListener('change',e=>commit(c=>{c.ts=[c.ts[0],+e.target.value]}));
 $('rvCapo').addEventListener('change',e=>commit(c=>{c.capo=+e.target.value}));$('rvTone').addEventListener('change',e=>commit(c=>{c.tone=e.target.value},`Sound: ${TONES[e.target.value].label}.`));
 $('rvTun').addEventListener('change',e=>{const o=e.target.options[e.target.selectedIndex];commit(c=>{c.tuning=JSON.parse(o.value);c.tuningName=o.dataset.name},`Tuning: ${o.dataset.name}.`)});
 $('rvBarsUp').addEventListener('click',()=>commit(c=>{c.bars++}));$('rvBarsDown').addEventListener('click',()=>commit(c=>{c.bars=Math.max(1,Math.max(Math.ceil((songEndQ(c)-EPS)/barQ(c)),c.bars-1))}));
 $('rvUndo').addEventListener('click',undo);$('rvRedo').addEventListener('click',redo);
 $('rvAudioBtn').addEventListener('click',()=>W.GuitarLabVaultAudio?.open());
 $('rvTurn').addEventListener('click',()=>{const h=$('rvTurnHost'),R=W.GuitarLabVaultDevelop;if(!R)return;if(!h.hidden){if(V.turn)V.turn.stop();h.hidden=true;$('rvTurn').setAttribute('aria-expanded','false');return}
 stopPlay();h.hidden=false;$('rvTurn').setAttribute('aria-expanded','true');const id=V.c.id;
 V.turn=R.panel(h,{riff:()=>V.c&&V.c.id===id?JSON.parse(JSON.stringify(V.c)):null,selection:()=>selNotes().map(n=>n.id),close:()=>{h.hidden=true;$('rvTurn').setAttribute('aria-expanded','false')}});h.scrollIntoView({block:'nearest'})});
$('rvDel').addEventListener('click',e=>{const b=e.currentTarget;if(b.dataset.armed){const before=store.items;store.items=before.filter(x=>x.id!==V.c.id);if(!persistNow()){store.items=before;return}closeEditor();toast('Creation deleted.');return}b.dataset.armed='1';b.textContent='Really delete?';b.classList.add('rv-danger');setTimeout(()=>{if(b.isConnected){delete b.dataset.armed;b.textContent='Delete';b.classList.remove('rv-danger')}},3500)});
 D.querySelectorAll('#rvEd [data-ex]').forEach(b=>b.addEventListener('click',()=>{exportAs(b.dataset.ex);b.closest('details').open=false}));
 $('rvPlay').addEventListener('click',()=>isPlaying()?stopPlay():startPlay());
 $('rvLoop').addEventListener('click',()=>{const c=V.c;if(!E.loopOn&&!E.loop){const s=selNotes();if(s.length){const a=Math.min(...s.map(n=>n.t)),b=Math.max(...s.map(n=>n.t+n.d)),bq=barQ(c);E.loop=[Math.floor(a/bq+EPS)*bq,Math.ceil(b/bq-EPS)*bq]}else{const bq=barQ(c),bar=Math.floor(E.cur.t/bq+EPS);E.loop=[bar*bq,(bar+1)*bq]}}E.loopOn=!E.loopOn;syncHeader();render();if(isPlaying()){stopPlay();startPlay()}});
 $('rvSpeed').addEventListener('change',e=>{E.speed=+e.target.value;if(isPlaying()){stopPlay();startPlay()}});
 $('rvCount').addEventListener('change',e=>{E.countIn=e.target.checked});$('rvClick').addEventListener('change',e=>{E.click=e.target.checked});$('rvFollow').addEventListener('change',e=>{E.follow=e.target.checked});
 $('rvSnap').addEventListener('change',e=>{V.c.view.snap=+e.target.value;persist();render();status(+e.target.value?`Snapping to ${SNAPS.find(s=>Math.abs(s[0]-(+e.target.value))<1e-6)[1].trim()}.`:'Free timing: notes go exactly where you put them, to the millisecond. Use Alt + ← / → to nudge 1 ms.')});
 $('rvZoom').addEventListener('input',e=>setZoom(ZMIN*Math.pow(ZMAX/ZMIN,(+e.target.value)/1000)));
 $('rvZIn').addEventListener('click',()=>setZoom(V.c.view.zoom*1.4));$('rvZOut').addEventListener('click',()=>setZoom(V.c.view.zoom/1.4));
 $('rvZFit').addEventListener('click',()=>{const sc=$('rvScroll'),c=V.c;setZoom((sc.clientWidth-GEO.X0-30)/Math.max(barQ(c),totalQ(c)));sc.scrollLeft=0;render()});
 D.querySelectorAll('#rvEd [data-pal]').forEach(b=>b.addEventListener('click',()=>{E.pal=b.dataset.pal;D.querySelectorAll('#rvEd [data-pal]').forEach(x=>x.setAttribute('aria-selected',String(x===b)));renderPalette()}));
 D.querySelectorAll('#rvEd [data-panel]').forEach(b=>b.addEventListener('click',()=>{E.panel=b.dataset.panel;renderPanel()}));
 const sc=$('rvScroll');sc.addEventListener('scroll',()=>{V.c.view.scroll=sc.scrollLeft;cancelAnimationFrame(E.raf2);E.raf2=requestAnimationFrame(()=>{render();positionInline()});clearTimeout(E.scT);E.scT=setTimeout(persist,600)},{passive:true});
 sc.addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey){e.preventDefault();const r=sc.getBoundingClientRect();setZoom(V.c.view.zoom*(e.deltaY<0?1.15:1/1.15),e.clientX-r.left)}else if(Math.abs(e.deltaY)>Math.abs(e.deltaX)&&!e.shiftKey&&sc.scrollWidth>sc.clientWidth+4){/* vertical wheel scrolls along the song */sc.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});
 E.resizeObserver?.disconnect();E.resizeObserver=new ResizeObserver(()=>render());E.resizeObserver.observe(sc);
 const svg=$('rvSvg');svg.addEventListener('pointerdown',onDown);svg.addEventListener('pointermove',onMove);svg.addEventListener('pointerup',onUp);svg.addEventListener('pointercancel',onCancel);svg.addEventListener('lostpointercapture',onCancel);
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
 const seen=new Set();ns.forEach(n=>{if(isThumbHit(n))return;const pf=n.f+c.capo,k=n.s+':'+pf;if(seen.has(k)||pf>hi)return;seen.add(k);const m=c.tuning[n.s]+c.capo+n.f;h+=`<g class="rv-nk-dot ${cls}"><circle cx="${x(pf)}" cy="${y(n.s)}" r="8.5"/><text x="${x(pf)}" y="${y(n.s)+3.6}">${SHARP[m%12]}</text></g>`});
 svg.innerHTML=h}
function neckDown(e){const c=V.c,svg=$('rvNeck');if(!c||!svg)return;e.preventDefault();const pt=svg.createSVGPoint();pt.x=e.clientX;pt.y=e.clientY;const m=svg.getScreenCTM();if(!m)return;const p=pt.matrixTransform(m.inverse()),{L,T,SG,FW}=NK,hi=neckHi(c);
 const s=clamp(5-Math.round((p.y-T)/SG),0,5),pf=p.x<L?0:clamp(Math.floor((p.x-L)/FW)+1,1,hi),f=pf-c.capo;if(f<0){status(`That fret is behind the capo (fret ${c.capo}).`);return}
 const sel=selNotes();if(sel.length===1&&!isThumbHit(sel[0])&&!isPlaying()){const n=sel[0];commit(cc=>{const nn=cc.notes.find(x=>x.id===n.id);if(nn){nn.s=s;nn.f=f}},`Moved to string ${6-s}, fret ${f}.`);const nn=V.c.notes.find(x=>x.id===n.id);if(nn)hearNote(nn,true);E.cur.s=s;renderPanel();return}
 E.cur.s=s;addNoteAt(s,E.cur.t,f);E.cur.t=snapT(c,E.cur.t+stepQ(c));render();renderPanel()}
function render(){const c=V.c,sc=$('rvScroll'),svg=$('rvSvg');if(!c||!sc||!svg)return;renderNeck();const em=$('rvEmpty');if(em)em.hidden=c.notes.length>0;const vw=Math.max(200,sc.clientWidth),z=c.view.zoom,sx=sc.scrollLeft,tot=totalQ(c),tw=GEO.X0+(tot+barQ(c))*z+60;
 $('rvSpacer').style.width=Math.max(0,tw-vw)+'px';svg.setAttribute('width',vw);svg.setAttribute('viewBox',`0 0 ${vw} ${GEO.H}`);
 const X=t=>GEO.X0+t*z-sx,t0=Math.max(0,(sx-GEO.X0)/z-1),t1=(sx+vw-GEO.X0)/z+1,bq=barQ(c),bt=beatQ(c),g=snapQ(c),I=index(c),o=[];
 const yL=i=>GEO.RULER+i*GEO.LANE;
 o.push(`<rect class="rv-bg" x="0" y="0" width="${vw}" height="${GEO.H}"/>`);
 for(let i=0;i<4;i++)o.push(`<rect class="rv-lane ${i%2?'odd':''}" x="${GEO.LEFT}" y="${yL(i)}" width="${vw}" height="${GEO.LANE}"/>`);
 o.push(`<rect class="rv-slap-band" x="0" y="${GEO.SLAP-20}" width="${vw}" height="41"/><line class="rv-slap-line" x1="${GEO.LEFT}" x2="${vw}" y1="${GEO.SLAP}" y2="${GEO.SLAP}"/>`);
 /* loop range */
 if(E.loop){const a=X(E.loop[0]),b=X(E.loop[1]);o.push(`<rect class="rv-loopband ${E.loopOn?'on':''}" x="${a}" y="0" width="${Math.max(1,b-a)}" height="${GEO.H}"/><rect class="rv-loopruler ${E.loopOn?'on':''}" x="${a}" y="2" width="${Math.max(1,b-a)}" height="${GEO.RULER-6}" rx="4"/>`)}
 /* comment bands */
 c.comments.forEach(m=>{const tt1=Math.max(m.t1,m.t0+.0001);if(tt1<t0||m.t0>t1)return;const a=X(m.t0),b=Math.max(a+6,X(tt1)),on=E.item&&E.item.type==='comment'&&E.item.id===m.id;o.push(`<rect class="rv-cband ${on?'on':''}" x="${a}" y="${GEO.LB}" width="${b-a}" height="${GEO.H-GEO.LB}" fill="${m.color}"/>`)});
 /* grid */
 const sub=g&&g*z>=9?g:(bt*z>=9?bt:bq);
 for(let q=Math.floor(t0/sub)*sub;q<=t1;q+=sub){const x=X(q);if(x<GEO.LEFT-1)continue;const isBar=Math.abs(q/bq-Math.round(q/bq))<1e-6,isBeat=Math.abs(q/bt-Math.round(q/bt))<1e-6;
  o.push(`<line class="rv-grid ${isBar?'bar':isBeat?'beat':''}" x1="${x}" x2="${x}" y1="${isBar?GEO.RULER:GEO.LB}" y2="${GEO.H}"/>`);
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
 vis.forEach(n=>{if(isThumbHit(n))return;const x=X(n.t),w=boxW(n),xe=X(n.t+n.d),y=yS(n.s);if(xe>x+w/2+1)o.push(`<line class="rv-tail ${E.sel.has(n.id)?'sel':''}" x1="${x+w/2}" x2="${xe}" y1="${y}" y2="${y}"/>`);if(E.sel.has(n.id))o.push(`<circle class="rv-handle" cx="${Math.max(xe,x+w/2+4)}" cy="${y}" r="4"/>`)});
 /* techniques that span or link */
 drawTech(c,vis.filter(n=>!isThumbHit(n)),X,o,I);
 /* notes */
 vis.forEach(n=>{const x=X(n.t),y=eventY(n),w=boxW(n),on=E.sel.has(n.id),x2=n.x||{};o.push(`<g class="rv-n ${isThumbHit(n)?'rv-hit':''} ${on?'sel':''} ${x2.ghost?'ghost':''} ${x2.dead?'dead':''}"><rect x="${x-w/2}" y="${y-9.5}" width="${w}" height="19" rx="4"/><text x="${x}" y="${y+4.5}">${esc(fretLabel(n))}</text></g>`)});
 /* cursor */
 {const x=X(E.cur.t),y=E.sel.size===1&&isThumbHit(noteById([...E.sel][0])||{})?GEO.SLAP:yS(E.cur.s);o.push(`<line class="rv-curline" x1="${x}" x2="${x}" y1="${GEO.LB}" y2="${GEO.H}"/><rect class="rv-cur" x="${x-11}" y="${y-12}" width="22" height="24" rx="5"/>`)}
 /* marquee */
 if(E.drag&&E.drag.type==='marquee'&&E.drag.moved){const d=E.drag,a=Math.min(d.x0,d.x1)-sx,b=Math.max(d.x0,d.x1)-sx,yA=Math.min(d.y0,d.y1),yB=Math.max(d.y0,d.y1);o.push(`<rect class="rv-marq" x="${a}" y="${yA}" width="${b-a}" height="${yB-yA}"/>`)}
 if(E.drag&&E.drag.type==='newcomment'&&E.drag.moved){const a=X(Math.min(E.drag.a,E.drag.b)),b=X(Math.max(E.drag.a,E.drag.b));o.push(`<rect class="rv-cband on" x="${a}" y="${yL(3)}" width="${Math.max(2,b-a)}" height="${GEO.H-yL(3)}" fill="#FFC857"/>`)}
 /* left column */
 o.push(`<rect class="rv-leftcol" x="0" y="0" width="${GEO.LEFT}" height="${GEO.H}"/><line class="rv-sep" x1="${GEO.LEFT}" x2="${GEO.LEFT}" y1="0" y2="${GEO.H}"/>`);
 o.push(`<text class="rv-lanelab" x="8" y="17">Bar</text>`);GEO.LANES.forEach((l,i)=>o.push(`<text class="rv-lanelab" x="8" y="${yL(i)+GEO.LANE/2+4}">${LANE_LABEL[l]}</text>`));
 for(let s=0;s<6;s++){const m=c.tuning[s]+c.capo;o.push(`<text class="rv-strlab" x="${GEO.LEFT-10}" y="${yS(s)+4}">${pc(c.tuning[s])}</text><text class="rv-strnum" x="10" y="${yS(s)+4}">${6-s}</text>`)}
 o.push(`<text class="rv-lanelab rv-hit-label" x="8" y="${GEO.SLAP+4}">Slaps</text>`);
 if(c.capo)o.push(`<text class="rv-lanelab" x="8" y="${GEO.PICK+4}">Capo ${c.capo}</text>`);
 svg.innerHTML=o.join('');updatePos()}

function drawTech(c,vis,X,o,I){const yNote=n=>yS(n.s),fxA=GEO.FXA,fxB=GEO.FXB;
 /* runs for palm mute & let ring */
 for(const [k,lab] of [['pm','P.M.'],['lr','let ring']]){const arr=c.notes.filter(n=>n.x&&n.x[k]).sort((a,b)=>a.t-b.t);let run=null;const flush=()=>{if(!run)return;const a=X(run[0]),b=X(run[1]);o.push(`<text class="rv-fx" x="${a}" y="${k==='pm'?fxA:fxA}">${lab}</text>`);const tx=a+(lab.length*6.4)+4;if(b>tx+4)o.push(`<line class="rv-fxdash" x1="${tx}" x2="${b}" y1="${fxA-4}" y2="${fxA-4}"/><line class="rv-fxdash" x1="${b}" x2="${b}" y1="${fxA-8}" y2="${fxA}"/>`)};
  arr.forEach(n=>{if(run&&n.t<=run[1]+beatQ(c)+EPS)run[1]=Math.max(run[1],n.t+n.d);else{flush();run=[n.t,n.t+n.d]}});flush()}
 /* chord-group strum marks */
 const groups=new Map();c.notes.forEach(n=>{if(!n.x||!n.x.strum)return;const k=Math.round(n.t*1000)+'/'+n.x.strum;if(!groups.has(k))groups.set(k,{t:n.t,v:n.x.strum,ss:[]});groups.get(k).ss.push(n.s)});
 groups.forEach(gp=>{const x=X(gp.t)-14,lo=Math.min(...gp.ss),hi=Math.max(...gp.ss),y1=yS(hi)-8,y2=yS(lo)+8;const arp=gp.v.startsWith('arp');let d=`M${x} ${y1}`;for(let y=y1;y<y2;y+=6)d+=` q ${arp?-4:0} 3 0 6`;o.push(`<path class="rv-strum" d="${d}"/>`);const brush=gp.v==='brushDown'||gp.v==='brushUp';if(brush)o.push(`<text class="rv-brush-mark" x="${x+27}" y="${(y1+y2)/2+4}">i</text>`);const up=brush?gp.v==='brushDown':gp.v==='up'||gp.v==='arpD';o.push(`<path class="rv-strumhead" d="${up?`M${x-4} ${y1+5} L${x} ${y1-2} L${x+4} ${y1+5}`:`M${x-4} ${y2-5} L${x} ${y2+2} L${x+4} ${y2-5}`}"/>`)});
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
function region(py){if(py>=GEO.SLAP-20)return {r:'slap'};if(py<GEO.RULER)return {r:'ruler'};if(py<GEO.LB)return {r:'lane',lane:GEO.LANES[Math.floor((py-GEO.RULER)/GEO.LANE)]};return {r:'staff',s:clamp(Math.round(5-(py-GEO.TOP)/GEO.SP),0,5)}}
function noteAt(p){const c=V.c,z=c.view.zoom,sc=$('rvScroll');let best=null,bd=1e9;for(const n of c.notes){const x=GEO.X0+n.t*z-sc.scrollLeft,y=eventY(n),w=boxW(n);const dx=Math.abs(p.px-x),dy=Math.abs(p.py-y);if(dx<=w/2+2&&dy<=11){const d=dx+dy;if(d<bd){bd=d;best=n}}}return best}
function tailAt(p){const c=V.c,z=c.view.zoom,sc=$('rvScroll');for(const n of c.notes){if(!E.sel.has(n.id)||isThumbHit(n))continue;const x=GEO.X0+n.t*z-sc.scrollLeft,xe=Math.max(GEO.X0+(n.t+n.d)*z-sc.scrollLeft,x+boxW(n)/2+4),y=yS(n.s);if(Math.abs(p.px-xe)<=6&&Math.abs(p.py-y)<=9)return n}return null}
function markAt(p,lane){const c=V.c,z=c.view.zoom,sc=$('rvScroll');if(lane==='comment'){return c.comments.find(m=>{const a=GEO.X0+m.t0*z-sc.scrollLeft,b=Math.max(a+16,GEO.X0+m.t1*z-sc.scrollLeft);return p.px>=a-2&&p.px<=b+2})||null}
 const sorted=c.marks.filter(m=>m.lane===lane).sort((a,b)=>a.t-b.t);for(let i=sorted.length-1;i>=0;i--){const m=sorted[i],a=GEO.X0+m.t*z-sc.scrollLeft;if(p.px>=a-2&&p.px<=a+Math.max(24,(m.text||'…').length*6.6+14))return m}return null}
function onDown(e){const c=V.c;if(!c||e.button!=null&&e.button!==0||e.isPrimary===false)return;E.pointerId=e.pointerId;if(E.editing)finishInline(true);const p=ptr(e),R=region(p.py);const nowT=performance.now(),L=E.lastDown;E.lastDown={t:nowT,x:p.px,y:p.py};if(R.r!=='slap'&&L&&nowT-L.t<380&&Math.abs(L.x-p.px)<6&&Math.abs(L.y-p.py)<6){E.lastDown=null;E.drag=null;e.preventDefault();onDbl(e);return}if(p.px<GEO.LEFT){if(R.r==='staff')hearOpen(R.s);return}
 $('rvScroll').focus({preventScroll:true});e.currentTarget.setPointerCapture(e.pointerId);
 if(R.r==='ruler'){const t=snapT(c,p.t);E.drag={type:'loop',a:t,b:t,moved:false,oldLoop:E.loop?.slice(),oldLoopOn:E.loopOn};return}
 if(R.r==='lane'){const m=markAt(p,R.lane);if(m){E.item={type:R.lane==='comment'?'comment':'mark',id:m.id};E.sel.clear();if(R.lane==='comment'){E.panel='comments';const edge=edgeOf(m,p);E.drag={type:edge?'cedge':'item',m,edge,t0:p.t,orig:R.lane==='comment'?[m.t0,m.t1]:m.t,moved:false,snap:snapshot(c)}}else E.drag={type:'item',m,t0:p.t,orig:m.t,moved:false,snap:snapshot(c)};render();renderPanel();return}
  E.item=null;if(R.lane==='comment'){const t=snapT(c,p.t);E.drag={type:'newcomment',a:t,b:t,moved:false}}render();renderPanel();return}
 E.item=null;const tn=tailAt(p);if(tn){E.drag={type:'resize',n:tn,orig:new Map(selNotes().map(n=>[n.id,n.d])),t0:p.t,moved:false,snap:snapshot(c)};return}
 const n=noteAt(p);
 if(R.r==='slap'&&!n){E.drag={type:'newslap',t:snapT(c,p.t,e.altKey),x:p.cx,cancelled:false};return}
 if(n){if(e.shiftKey||e.ctrlKey||e.metaKey){E.sel.has(n.id)?E.sel.delete(n.id):E.sel.add(n.id)}else if(!E.sel.has(n.id)){E.sel.clear();E.sel.add(n.id)}E.cur={s:n.s,t:n.t};if(!isThumbHit(n))E.lastFret=n.f;if(!E.sel.has(n.id)){E.drag=null;render();renderPanel();return}
  E.drag={type:'move',n,orig:new Map(selNotes().map(x=>[x.id,{t:x.t,s:x.s,f:x.f}])),t0:p.t,s0:n.s,moved:false,snap:snapshot(c),free:e.altKey};render();renderPanel();hearNote(n,true);return}
 E.drag={type:'marquee',x0:p.cx,y0:p.py,x1:p.cx,y1:p.py,moved:false,add:e.shiftKey||e.ctrlKey||e.metaKey,base:new Set(E.sel),s:R.s,t:p.t}}
function edgeOf(m,p){const c=V.c,z=c.view.zoom,sc=$('rvScroll'),a=GEO.X0+m.t0*z-sc.scrollLeft,b=GEO.X0+m.t1*z-sc.scrollLeft;if(b-a<24)return null;if(Math.abs(p.px-a)<6)return 'a';if(Math.abs(p.px-b)<6)return 'b';return null}
function onMove(e){const d=E.drag,c=V.c;if(!d||!c||e.pointerId!==E.pointerId)return;const p=ptr(e);
 if(d.type==='newslap'){if(Math.abs(p.cx-d.x)>8||region(p.py).r!=='slap')d.cancelled=true;return}
 if(d.type==='loop'){d.b=snapT(c,p.t);if(Math.abs(d.b-d.a)>EPS)d.moved=true;if(d.moved){E.loop=[Math.min(d.a,d.b),Math.max(d.a,d.b)];render()}return}
 if(d.type==='newcomment'){d.b=snapT(c,p.t);d.moved=Math.abs(d.b-d.a)>EPS;render();return}
 if(d.type==='item'){const dt=p.t-d.t0;if(!d.moved&&Math.abs(dt*c.view.zoom)<4)return;d.moved=true;if(d.m.t0!==undefined){const len=d.orig[1]-d.orig[0],a=snapT(c,Math.max(0,d.orig[0]+dt));d.m.t0=a;d.m.t1=a+len}else d.m.t=snapT(c,Math.max(0,d.orig+dt));render();return}
 if(d.type==='cedge'){d.moved=true;const t=snapT(c,p.t);if(d.edge==='a')d.m.t0=Math.min(t,d.m.t1);else d.m.t1=Math.max(t,d.m.t0);render();return}
 if(d.type==='resize'){const dt=p.t-d.t0;if(!d.moved&&Math.abs(dt*c.view.zoom)<3)return;d.moved=true;selNotes().forEach(n=>{if(isThumbHit(n))return;const o=d.orig.get(n.id);let nd=o+dt;const g=snapQ(c);if(g&&!e.altKey)nd=Math.max(g,Math.round(nd/g)*g);n.d=clamp(nd,.01,64)});render();return}
 if(d.type==='move'){const dt=p.t-d.t0,R=region(p.py),ds=!isThumbHit(d.n)&&R.r==='staff'?R.s-d.s0:0;if(!d.moved&&Math.abs(dt*c.view.zoom)<4&&!ds)return;d.moved=true;const g=snapQ(c),free=e.altKey||!g;
  const anchor=d.orig.get(d.n.id);let nt=anchor.t+dt;nt=free?snapT(c,nt,true):Math.round(nt/g)*g;const shift=nt-anchor.t;
  selNotes().forEach(n=>{const o=d.orig.get(n.id);n.t=Math.max(0,o.t+shift);if(isThumbHit(n))return;const ns=clamp(o.s+ds,0,5);if(ns!==o.s){const pitch=c.tuning[o.s]+o.f,nf=pitch-c.tuning[ns];n.s=ns;n.f=nf>=0&&nf<=30?nf:o.f}else{n.s=o.s;n.f=o.f}});E.idx=null;E.cur={s:d.n.s,t:d.n.t};render();return}
 if(d.type==='marquee'){d.x1=p.cx;d.y1=p.py;if(Math.abs(d.x1-d.x0)+Math.abs(d.y1-d.y0)>5)d.moved=true;if(d.moved){const z=c.view.zoom,a=(Math.min(d.x0,d.x1)-GEO.X0)/z,b=(Math.max(d.x0,d.x1)-GEO.X0)/z,yA=Math.min(d.y0,d.y1),yB=Math.max(d.y0,d.y1);E.sel=new Set(d.add?d.base:[]);c.notes.forEach(n=>{const y=eventY(n);if(n.t>=a-.0001&&n.t<=b&&y>=yA-8&&y<=yB+8)E.sel.add(n.id)})}render()}}
function onCancel(e){const d=E.drag;if(!d||e.pointerId!==E.pointerId)return;E.drag=null;if(d.type==='loop'){E.loop=d.oldLoop||null;E.loopOn=!!d.oldLoopOn;}if(d.snap)restore(d.snap);else{render();renderPanel()}status('Pointer edit cancelled.');}
function onUp(e){const d=E.drag,c=V.c;E.drag=null;if(!d||!c)return;try{e.currentTarget.releasePointerCapture(e.pointerId)}catch(x){}
 if(d.type==='newslap'){if(!d.cancelled)placeThumbSlap(d.t);return}
 if(d.type==='loop'){if(d.moved){E.loop=[Math.min(d.a,d.b),Math.max(d.a,d.b)];E.loopOn=true;status(`Loop set: ${posLabel(c,E.loop[0])} → ${posLabel(c,E.loop[1])}. Press ⟲ Loop to switch it off.`);if(isPlaying()){stopPlay();startPlay()}}else{E.cur.t=d.a;status(`Playback starts from ${posLabel(c,d.a)}.`)}syncHeader();render();renderPanel();return}
 if(d.type==='newcomment'){if(d.moved){addComment(Math.min(d.a,d.b),Math.max(d.a,d.b))}render();return}
 if(d.type==='item'||d.type==='cedge'||d.type==='resize'||d.type==='move'){if(d.moved){const now=snapshot(c);if(now!==d.snap){E.hist.push(d.snap);E.fut=[];changed()}}else if(d.type==='move'&&!(e.shiftKey||e.ctrlKey||e.metaKey)){E.sel=new Set([d.n.id]);render();renderPanel()}return}
 if(d.type==='marquee'){if(!d.moved){const R=region(d.y0);if(!d.add)E.sel.clear();E.cur={s:R.r==='staff'?R.s:E.cur.s,t:snapT(c,d.t)};E.typeBuf=''}render();renderPanel()}}
function onDbl(e){const c=V.c;if(!c)return;const p=ptr(e),R=region(p.py);
 if(R.r==='lane'&&R.lane!=='comment'){const m=markAt(p,R.lane);if(m){editInline(m);return}const t=snapT(c,p.t);let nm;commit(c=>{nm={id:'m'+uid(),lane:R.lane,t,text:''};c.marks.push(nm)});E.item={type:'mark',id:nm.id};render();editInline(nm);return}
 if(R.r==='lane'&&R.lane==='comment'){const m=markAt(p,'comment');if(m){E.panel='comments';E.item={type:'comment',id:m.id};renderPanel();focusComment(m.id)}else{const t=snapT(c,p.t);addComment(t,t+beatQ(c))}return}
 if(R.r==='staff'&&!noteAt(p)){addNoteAt(R.s,snapT(c,p.t),E.lastFret)}}
function placeThumbSlap(time) {
 const c=V.c;
 if(!c)return;
 const t=Math.max(0,time);
 let hit=c.notes.find(n=>isThumbHit(n)&&Math.abs(n.t-t)<.0001);
 if(!hit){
  hit={id:'n'+uid(),s:0,f:0,t,d:.125,v:.8,x:{perc:true,thumbSlap:true}};
  commit(()=>c.notes.push(hit),'Thumb slap added.');
 }
 E.item=null;E.panel='note';E.sel=new Set([hit.id]);E.cur={s:0,t:hit.t};
 render();renderPanel();hearNote(hit,true);
}

function panelSlap(box,n) {
 const c=V.c;
 box.innerHTML=`<div class="rv-pn"><p class="rv-kick">Picking hand</p><h3>Thumb slap</h3>
  <p>${posLabel(c,n.t)} · String 6 (${pc(c.tuning[0])})</p>
  <p class="rv-muted">A short, unpitched strike on the bass string.</p>
  <div class="rv-fields2"><label class="rv-f"><span>Start (ms)</span><input type="number" data-nf="ms" min="0" value="${Math.round(n.t*msPerQ(c))}"></label>
  <label class="rv-f"><span>Slap strength</span><input type="range" data-nf="v" min="5" max="100" value="${Math.round(n.v*100)}"></label></div>
  <div class="rv-nudge" role="group" aria-label="Nudge thumb slap"><span>Nudge</span>${[-10,-1,1,10].map(v=>`<button type="button" data-nudge="${v}">${v>0?'+':''}${v} ms</button>`).join('')}</div>
  <div class="rv-btnrow"><button type="button" class="s-btn primary" id="rvPnHear">Hear slap</button><button type="button" class="s-btn" id="rvPnDel">Delete slap</button></div></div>`;
 wireNoteFields(box,[n]);
}

// A brush may re-articulate a held string. A later attack on that string always takes precedence.
function brushStrings(c,t) {
 const latest=Array(6).fill(null);
 let lastHit=-Infinity,nextHit=Infinity;
 const next=Array(6).fill(Infinity);
 for(const n of c.notes) {
  if(n.t>t+EPS){if(isThumbHit(n))nextHit=Math.min(nextHit,n.t);else next[n.s]=Math.min(next[n.s],n.t);continue}
  if(isThumbHit(n)){lastHit=Math.max(lastHit,n.t);continue}
  const old=latest[n.s];
  if(!old||n.t>=old.t)latest[n.s]=n;
 }
 return latest.map(n=>{
  if(!n||n.x?.dead||n.x?.perc||n.s===0&&lastHit>n.t+EPS)return null;
  const end=Math.min(next[n.s],n.s===0?nextHit:Infinity,n.t+(n.x?.stac?n.d*.45:n.d)+(n.x?.lr?Math.min(8,c.bpm/10):0));
  return end>t+EPS?{...n,brushEnd:end}:null;
 });
}

function brushNotes(strings,chosen,t,stroke) {
 return strings.flatMap(n=>{
  if(!n||!chosen.has(n.id))return [];
  if(Math.abs(n.t-t)<EPS){const {brushEnd,...note}=n;return [{...note,x:{...n.x,strum:stroke}}]}
  const x={strum:stroke};
  if(n.x?.role)x.role=n.x.role;
  return [{s:n.s,f:n.f,t,d:Math.min(64,Math.max(.01,n.brushEnd-t)),v:n.v,x}];
 });
}

function toggleBrush() {
 const panel=$('rvBrushPanel');
 panel.hidden=!panel.hidden;
 $('rvBrush').setAttribute('aria-expanded',String(!panel.hidden));
 E.brushDraft=null;
 if(panel.hidden){$('rvScroll').focus({preventScroll:true});return}
 renderBrush();
 (panel.querySelector('input:checked')||panel.querySelector('button')).focus({preventScroll:true});
}

function renderBrush() {
 const box=$('rvBrushPanel'),c=V.c;
 if(!box||box.hidden||!c)return;
 const t=E.cur.t,strings=brushStrings(c,t),active=strings.filter(Boolean);
 const identity=JSON.stringify([c.id,t,c.capo,c.tuning,active.map(n=>[n.id,n.f,n.s,n.t,n.d,n.v,n.x]),[...E.sel]]);
 if(E.brushDraft===identity)return;
 E.brushDraft=identity;
 const current=active.filter(n=>Math.abs(n.t-t)<EPS&&isBrush(n));
 const selected=active.filter(n=>E.sel.has(n.id));
 const upper=active.filter(n=>n.s>0);
 const defaults=current.length?current:selected.length?selected:(upper.length?upper:active).slice(-3);
 const chosen=new Set(defaults.map(n=>n.id));
 const dir=current[0]?.x.strum||'brushDown';
 box.innerHTML=`<div class="rv-brush-title"><strong>Index-finger brush</strong><span>${posLabel(c,t)}</span><button type="button" class="rv-linkbtn" data-close>Close</button></div>
  ${active.length?`<p>Choose the strings to sweep. A held string sounds again from here.</p>
  <div class="rv-brush-strings" role="group" aria-label="Strings to brush">${active.map(n=>`<label><input type="checkbox" value="${n.s}" ${chosen.has(n.id)?'checked':''}><span><b>${6-n.s} · ${nname(pitchOf(c,n))}</b><small>${n.f?'fret '+n.f:'open'}${n.t<t-EPS?' · held':''}</small></span></label>`).join('')}</div>
  <div class="rv-brush-actions"><label>Stroke <select aria-label="Brush direction"><option value="brushDown">Down · bass to treble</option><option value="brushUp" ${dir==='brushUp'?'selected':''}>Up · treble to bass</option></select></label>
  <button type="button" class="s-btn" data-hear>Hear brush</button><button type="button" class="s-btn primary" data-apply>Apply brush</button>${current.length?'<button type="button" class="rv-linkbtn" data-clear>Clear brush here</button>':''}</div>`:
  '<p>Add notes to the tab or move the cursor to a ringing chord. Then choose the strings to brush.</p>'}`;
 box.querySelector('[data-close]').onclick=toggleBrush;
 if(!active.length)return;
 const hear=box.querySelector('[data-hear]'),apply=box.querySelector('[data-apply]'),direction=box.querySelector('select');
 box.querySelectorAll('input').forEach(input=>{input.onchange=()=>{
  const id=strings[+input.value].id;
  if(input.checked)chosen.add(id);else chosen.delete(id);
  hear.disabled=apply.disabled=!chosen.size;
 }});
 const notes=()=>brushNotes(strings,chosen,t,direction.value);
 hear.onclick=()=>playNotes(notes().map(n=>({...n,id:n.id||'preview'+n.s})));
 apply.onclick=()=>{
  const plan=notes(),edited=[];
  commit(()=>{
   for(const n of current)if(!chosen.has(n.id))delete noteById(n.id).x.strum;
   for(const event of plan){
    if(event.id){const original=noteById(event.id);original.x={...original.x,strum:direction.value};edited.push(original)}
    else{event.id='n'+uid();c.notes.push(event);edited.push(event)}
   }
  },'Index brush applied.');
  E.item=null;E.panel='note';E.sel=new Set(edited.map(n=>n.id));toggleBrush();render();renderPanel();playNotes(edited);
 };
 const clear=box.querySelector('[data-clear]');
 if(clear)clear.onclick=()=>{
  commit(()=>{for(const n of current)delete noteById(n.id).x.strum},'Brush removed.');
  toggleBrush();renderPanel();
 };
}

function addNoteAt(s,t,f){let nn=null;commit(c=>{const ex=c.notes.find(n=>!isThumbHit(n)&&n.s===s&&Math.abs(n.t-t)<1e-4);if(ex){ex.f=f;nn=ex}else{nn={id:'n'+uid(),s,f,t,d:stepQ(c),v:.8,x:{}};c.notes.push(nn)}});if(nn){E.sel=new Set([nn.id]);E.cur={s,t};E.lastFret=f;render();renderPanel();hearNote(nn,true)}return nn}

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

/* ---------- keyboard ---------- */
function targets(){const s=selNotes();if(s.length)return s;const c=V.c,n=c.notes.find(n=>!isThumbHit(n)&&n.s===E.cur.s&&Math.abs(n.t-E.cur.t)<1e-4);return n?[n]:[]}
function onKey(e){const c=V.c;if(!c||E.editing)return;const tag=(e.target.tagName||'').toLowerCase();if(['input','textarea','select'].includes(tag)||e.target.isContentEditable)return;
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
  else{E.cur.t=Math.max(0,snapT(c,E.cur.t+dir*(e.altKey?ms1:step),!!e.altKey));E.typeBuf='';const n=c.notes.find(n=>!isThumbHit(n)&&n.s===E.cur.s&&Math.abs(n.t-E.cur.t)<1e-4);E.sel=n?new Set([n.id]):new Set();ensureVisible(E.cur.t);render();renderPanel()}}
 else if(k==='ArrowUp'||k==='ArrowDown'){const dir=k==='ArrowUp'?1:-1;
  if(mod){const t=targets().filter(n=>!isThumbHit(n));if(t.length)commit(c=>t.forEach(n=>{n.f=clamp(n.f+dir,0,30)}))}
  else if(e.shiftKey&&E.sel.size)commit(c=>selNotes().forEach(n=>{if(isThumbHit(n))return;const ns=clamp(n.s+dir,0,5);if(ns===n.s)return;const nf=c.tuning[n.s]+n.f-c.tuning[ns];if(nf>=0&&nf<=30){n.s=ns;n.f=nf}}),'Moved to the next string, same pitch.');
  else{E.cur.s=clamp(E.cur.s+dir,0,5);E.typeBuf='';const n=c.notes.find(n=>!isThumbHit(n)&&n.s===E.cur.s&&Math.abs(n.t-E.cur.t)<1e-4);E.sel=n?new Set([n.id]):new Set();render();renderPanel()}}
 else if(k==='Delete'||k==='Backspace'){if(E.item){const it=E.item;E.item=null;commit(c=>{if(it.type==='mark')c.marks=c.marks.filter(m=>m.id!==it.id);else c.comments=c.comments.filter(m=>m.id!==it.id)},'Removed.')}else{const t=targets();if(t.length){const ids=new Set(t.map(n=>n.id));commit(c=>{c.notes=c.notes.filter(n=>!ids.has(n.id))},`Deleted ${t.length} note${t.length>1?'s':''}.`)}}}
 else if(k==='Escape'){E.sel.clear();E.item=null;render();renderPanel()}
 else if(k==='Home'){E.cur.t=0;ensureVisible(0);render()}
 else if(k==='End'){E.cur.t=snapT(c,songEndQ(c));ensureVisible(E.cur.t);render()}
 else if(k==='='||k==='+'){const t=targets().filter(n=>!isThumbHit(n));if(t.length)commit(c=>t.forEach(n=>{n.d=clamp(n.d*2,.01,64)}),'Longer.')}
 else if(k==='-'||k==='_'){const t=targets().filter(n=>!isThumbHit(n));if(t.length)commit(c=>t.forEach(n=>{n.d=clamp(n.d/2,.01,64)}),'Shorter.')}
 else if(k==='['){setZoom(c.view.zoom/1.3)}else if(k===']'){setZoom(c.view.zoom*1.3)}
 else if(!mod&&!e.altKey&&k.toLowerCase()==='k'){placeThumbSlap(E.cur.t)}
 else if(!mod&&!e.altKey&&k.toLowerCase()==='i'){toggleBrush()}
 else if(k==='c'&&!mod){addComment(E.cur.t,E.cur.t)}
 else if(!mod&&!e.altKey&&k.length===1){const tk=TECH_FLAT.find(t=>t.key===k.toLowerCase());if(tk)applyTech(tk,k==='b'||k==='B');else handled=false}
 else handled=false;
 if(handled){e.preventDefault();e.stopPropagation()}}
function typeFret(d){const c=V.c,now=performance.now();let f=d;if(E.typeBuf!==''&&now-E.typeAt<900){const two=+(E.typeBuf+d);if(two<=30)f=two}E.typeBuf=(f===d?String(d):'');E.typeAt=now;if(f>=10)E.typeBuf='';
 const selection=selNotes(),sel=selection.filter(n=>!isThumbHit(n));if(selection.length>1){commit(c=>sel.forEach(n=>{n.f=f}));return}
 const n=sel[0]&&sel[0].s===E.cur.s&&Math.abs(sel[0].t-E.cur.t)<1e-4?sel[0]:null;
 if(n&&f>=10&&E.typeBuf===''){commit(()=>{n.f=f});E.lastFret=f;hearNote(n,true);return}
 addNoteAt(E.cur.s,E.cur.t,f)}
function copySel(cut){const s=selNotes();if(!s.length)return;const t0=Math.min(...s.map(n=>n.t));E.clip=s.map(n=>({...JSON.parse(JSON.stringify(n)),t:n.t-t0}));if(cut){const ids=new Set(s.map(n=>n.id));commit(c=>{c.notes=c.notes.filter(n=>!ids.has(n.id))},`Cut ${s.length} note${s.length>1?'s':''}.`)}else status(`Copied ${s.length} note${s.length>1?'s':''}. Move the cursor and press Ctrl+V.`)}
function paste(at){if(!E.clip||!E.clip.length)return;const base=at??E.cur.t;const added=[];commit(c=>{E.clip.forEach(n=>{const t=base+n.t;c.notes=c.notes.filter(o=>!(isThumbHit(o)===isThumbHit(n)&&o.s===n.s&&Math.abs(o.t-t)<1e-4));const nn={...JSON.parse(JSON.stringify(n)),id:'n'+uid(),t};c.notes.push(nn);added.push(nn.id)})},'Pasted.');E.sel=new Set(added);render();renderPanel()}
function duplicate(){const s=selNotes();if(!s.length)return;const a=Math.min(...s.map(n=>n.t)),b=Math.max(...s.map(n=>n.t+n.d)),bq=barQ(V.c);let len=b-a;if(Math.abs(a/bq-Math.round(a/bq))<1e-6)len=Math.ceil(len/bq-EPS)*bq;copySel(false);paste(a+len);E.cur.t=a+len}

/* ---------- techniques ---------- */
function hasTech(n,t){const v=n.x&&n.x[t.k];return t.v===undefined?!!v:v===t.v}
function applyTech(t,cycle){const ns=targets().filter(n=>!isThumbHit(n));if(!ns.length){status('Select a note first (click it, or put the cursor on it).');return}const all=ns.every(n=>hasTech(n,t));
 if(t.k==='bend'&&cycle&&all&&ns[0].x.bend==='bend'){const i=BEND_AMTS.findIndex(b=>Math.abs(b[0]-(ns[0].x.bamt||2))<.01);if(i<BEND_AMTS.length-1){const nb=BEND_AMTS[i+1];commit(()=>ns.forEach(n=>{n.x.bamt=nb[0]}),`Bend: ${nb[1]}.`);return}}
 commit(()=>ns.forEach(n=>{n.x=n.x||{};if(all){delete n.x[t.k];if(t.k==='bend')delete n.x.bamt;if(t.k==='tr')delete n.x.trf;if(t.k==='grace'){delete n.x.gf;delete n.x.gt}}else{n.x[t.k]=t.v===undefined?true:t.v;
   if(t.k==='bend'&&!n.x.bamt)n.x.bamt=2;if(t.k==='tr'&&n.x.trf==null)n.x.trf=Math.min(30,n.f+2);if(t.k==='grace'){if(n.x.gf==null)n.x.gf=Math.max(0,n.f-2);if(!n.x.gt)n.x.gt='h'}
   if(t.k==='harm'&&t.v==='N'){delete n.x.dead}if(t.k==='dead'){delete n.x.harm}
   if(t.k==='leg'&&n.x.leg)delete n.x.sl;if(t.k==='sl'&&n.x.sl)delete n.x.leg;
   if((t.k==='leg'||t.k==='sl')&&!index(V.c).next.get(n.id))status('Tip: legato joins to the next note on the same string — add that note next.')}}),all?`${t.label} off.`:`${t.label}${t.k==='bend'?' ('+bendLabel(ns[0].x.bamt||2)+')':''}.`);
 renderPalette()}
function renderPalette(){const box=$('rvPalette');if(!box)return;const grp=TECH.find(g=>g.g===E.pal)||TECH[0],ns=V.c?targets().filter(n=>!isThumbHit(n)):[];
 box.innerHTML=grp.items.map((t,i)=>{const on=ns.length&&ns.every(n=>hasTech(n,t));return `<button type="button" class="rv-tech ${on?'on':''}" data-ti="${i}" aria-pressed="${!!on}" title="${esc(t.label)}${t.key?' ('+t.key.toUpperCase()+')':''} — ${esc(t.desc)}"><b>${esc(t.short)}</b><span>${esc(t.label)}</span>${t.key?`<kbd>${t.key==='.'?'.':t.key.toUpperCase()}</kbd>`:''}</button>`}).join('')+(ns.length?'':`<span class="rv-palhint">Select notes to add techniques.</span>`);const ts=$('rvTechSum');if(ts){const on=ns.length?TECH_FLAT.filter(t=>ns.every(n=>hasTech(n,t))).map(t=>t.label):[];ts.textContent=ns.length?(on.length?on.join(' · '):`${ns.length} note${ns.length>1?'s':''} selected`):'select notes to add them'}
 box.querySelectorAll('[data-ti]').forEach(b=>b.addEventListener('click',()=>{applyTech(grp.items[+b.dataset.ti]);$('rvScroll').focus({preventScroll:true})}))}

/* ---------- side panel ---------- */
function renderPanel(){const box=$('rvPanel'),a=D.activeElement,fid=box&&a&&a.tagName==='BUTTON'&&a.id&&box.contains(a)?a.id:null;renderPanel_();if(fid){const el=$(fid);if(el&&el!==D.activeElement)el.focus({preventScroll:true})}}
function renderPanel_(){const box=$('rvPanel'),c=V.c;if(!box||!c)return;renderBrush();D.querySelectorAll('#rvEd [data-panel]').forEach(b=>{b.setAttribute('aria-selected',String(b.dataset.panel===E.panel));if(b.dataset.panel==='comments')b.textContent=`Comments${c.comments.length?' ('+c.comments.length+')':''}`});renderPalette();
 if(E.panel==='comments')return panelComments(box);if(E.panel==='keys')return panelKeys(box);
 const s=selNotes();if(E.item&&E.item.type==='mark'){const m=c.marks.find(x=>x.id===E.item.id);if(m)return panelMark(box,m)}
 if(!s.length)return panelCursor(box);if(s.length===1)return isThumbHit(s[0])?panelSlap(box,s[0]):panelNote(box,s[0]);return panelMulti(box,s)}
const fretPad=(cur)=>`<div class="rv-fretpad" role="group" aria-label="Fret">${Array.from({length:25},(_,i)=>`<button type="button" data-fp="${i}" class="${cur===i?'on':''}">${i}</button>`).join('')}</div>`;
function panelCursor(box){const c=V.c,m=c.tuning[E.cur.s]+c.capo;box.innerHTML=`<div class="rv-pn"><p class="rv-kick">Cursor</p><h3>String ${6-E.cur.s} (${pc(c.tuning[E.cur.s])}) · ${posLabel(c,E.cur.t)}</h3><p class="rv-muted">${fmtTime(E.cur.t*msPerQ(c))}</p>
 <p class="rv-lab">Tap a fret to add a note here</p>${fretPad(-1)}
 <p class="rv-tip">Or type the fret on your keyboard. ← → moves along, ↑ ↓ changes string, Space plays.</p>
 <div class="rv-btnrow"><button type="button" class="s-btn" id="rvPnComment">💬 Comment here</button><button type="button" class="s-btn" id="rvPnHear">▶ Hear open string</button></div></div>`;
 box.querySelectorAll('[data-fp]').forEach(b=>b.addEventListener('click',()=>{addNoteAt(E.cur.s,E.cur.t,+b.dataset.fp);E.cur.t=snapT(c,E.cur.t+stepQ(c));render();renderPanel()}));
 $('rvPnComment').addEventListener('click',()=>addComment(E.cur.t,E.cur.t));$('rvPnHear').addEventListener('click',()=>hearOpen(E.cur.s))}
function techChips(ns){ns=ns.filter(n=>!isThumbHit(n));if(!ns.length)return '';const on=TECH_FLAT.filter(t=>ns.every(n=>hasTech(n,t)));return on.length?`<div class="rv-chips">${on.map(t=>`<button type="button" class="rv-chip" data-rmt="${TECH_FLAT.indexOf(t)}" title="Remove ${esc(t.label)}">${esc(t.label)} <span aria-hidden="true">✕</span></button>`).join('')}</div>`:'<p class="rv-muted">No techniques yet. Pick some from the toolbar above the tab.</p>'}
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
  if(el.type==='range'&&k==='v'){if(!E._vsnap)E._vsnap=snapshot(c);ns.forEach(n=>{n.v=clamp(+v/100,.05,1)});clearTimeout(el._t);el._t=setTimeout(()=>{if(E._vsnap&&V.c===c){E.hist.push(E._vsnap);E._vsnap=null;E.fut=[];c.updated=Date.now();persist();syncHeader()}},400);return}
  commit(()=>ns.forEach(n=>{if(isThumbHit(n)&&k!=='ms')return;n.x=n.x||{};if(k==='s'){const ns2=+v,nf=c.tuning[n.s]+n.f-c.tuning[ns2];n.s=ns2;if(nf>=0&&nf<=30)n.f=nf}else if(k==='f')n.f=clamp(Math.round(+v),0,30);else if(k==='ms')n.t=Math.max(0,(+v)/mpq);else if(k==='dms')n.d=clamp((+v)/mpq,.01,64);else if(k==='dsel'){if(v)n.d=+v}
   else if(k==='bamt')n.x.bamt=+v;else if(k==='trf'||k==='gf')n.x[k]=clamp(Math.round(+v),0,30);else if(k==='trem')n.x.trem=+v;else n.x[k]=v}));if(one){E.cur={s:one.s,t:one.t};hearNote(one,true)}}));
 box.querySelectorAll('[data-nudge]').forEach(b=>b.addEventListener('click',()=>{const d=+b.dataset.nudge/mpq;commit(()=>ns.forEach(n=>{n.t=Math.max(0,n.t+d)}),`Nudged ${b.dataset.nudge} ms.`)}));
 box.querySelectorAll('[data-tr]').forEach(b=>b.addEventListener('click',()=>commit(()=>ns.forEach(n=>{if(isThumbHit(n))return;n.f=clamp(n.f+(+b.dataset.tr),0,30)}))));
 box.querySelectorAll('[data-fp]').forEach(b=>b.addEventListener('click',()=>{commit(()=>ns.forEach(n=>{if(!isThumbHit(n))n.f=+b.dataset.fp}));E.lastFret=+b.dataset.fp;if(one)hearNote(one,true)}));
 box.querySelectorAll('[data-rmt]').forEach(b=>b.addEventListener('click',()=>{const t=TECH_FLAT[+b.dataset.rmt];commit(()=>ns.forEach(n=>{if(!isThumbHit(n)&&hasTech(n,t))delete n.x[t.k]}),`${t.label} off.`)}));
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
 c.notes=c.notes.filter(n=>isThumbHit(n)||!(n.t>=t-EPS&&n.t<t+d-EPS));const add=chordNotes(c,tab,t,d,rhy);c.notes.push(...add);return add}
function spanLabel(c,a,b){const bq=barQ(c),A=a/bq,B=b/bq;if(Math.abs(A-Math.round(A))<.005&&Math.abs(B-Math.round(B))<.005){const x=Math.round(A)+1,y=Math.round(B);return y<=x?`Bar ${x}`:`Bars ${x}–${y}`}return `${posLabel(c,a)} → ${posLabel(c,b).replace(/^Bar /,'bar ')}`}
function sectionSpan(c,m){const nx=c.marks.filter(x=>x.lane==='section'&&x.t>m.t+EPS).sort((a,b)=>a.t-b.t)[0];let b=nx?nx.t:songEndQ(c);if(b<=m.t+EPS)b=m.t+barQ(c);return [m.t,b]}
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
function panelKeys(box){const rows=[['K','Add or select a thumb slap at the cursor'],['I','Choose strings for an index brush at the cursor'],['0–9','Type a fret at the cursor (two digits quickly for 10+)'],['← →','Move the cursor by the snap step'],['↑ ↓','Change string'],['Alt + ← →','Nudge selected notes 1 ms (Shift: 10 ms)'],['Shift + ← →','Move selected notes by the snap step'],['Shift + ↑ ↓','Move notes to the next string, same pitch'],['Ctrl + ↑ ↓','Fret up / down'],['= / −','Longer / shorter'],['Space','Play / stop'],['Delete','Delete selected'],['Ctrl + C / X / V','Copy, cut, paste at the cursor'],['Ctrl + D','Duplicate the selection after itself'],['Ctrl + A','Select everything'],['Ctrl + Z / Shift + Z','Undo / redo'],['[ ]','Zoom out / in (Ctrl + wheel works too)'],['C','Comment on the selection'],['Alt + drag','Move a note without snapping'],['Double-click','Add a note, section, chord or lyric']];
 box.innerHTML=`<div class="rv-pn"><p class="rv-kick">Keyboard</p><h3>Shortcuts</h3><dl class="rv-keys">${rows.map(([k,d])=>`<dt>${k}</dt><dd>${d}</dd>`).join('')}</dl><p class="rv-lab">Technique keys</p><dl class="rv-keys">${TECH_FLAT.filter(t=>t.key).map(t=>`<dt>${t.key==='.'?'.':t.key.toUpperCase()}</dt><dd>${esc(t.label)}</dd>`).join('')}</dl></div>`}

/* ---------- audio ---------- */
let audioEpoch=0;
async function prepareRequest(c,ticket,needsSamples=true){await audioReady();if(ticket!==audioEpoch)return false;if(needsSamples)await loadGroup(TONES[c.tone].grp);return ticket===audioEpoch}
const AU={ctx:null,out:null,clean:null,drive:null,groups:{},loading:{},voices:[],P:null,noise:null};
async function audioReady(){await C.prepareAudio();const ctx=C.getAudioCtx();if(!ctx)throw Error('Audio is not available in this browser.');if(ctx.state==='suspended')await ctx.resume();if(AU.ctx!==ctx){AU.ctx=ctx;buildChain()}return ctx}
function buildChain(){const ctx=AU.ctx;const out=ctx.createGain();AU.master=out;out.gain.value=.9;const comp=ctx.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=3;comp.attack.value=.004;comp.release.value=.2;out.connect(comp).connect(ctx.destination);
 /* small room so it doesn't sound bone dry */
 const len=Math.floor(ctx.sampleRate*1.3),ir=ctx.createBuffer(2,len,ctx.sampleRate),pre=Math.floor(ctx.sampleRate*.012);for(let ch=0;ch<2;ch++){const d=ir.getChannelData(ch);let y=0;for(let i=0;i<len;i++){const x=i<pre?0:(Math.random()*2-1)*Math.exp(-(i-pre)/(ctx.sampleRate*.28));y=y*.55+x*.45;d[i]=y}}
 const conv=ctx.createConvolver();conv.buffer=ir;const wet=ctx.createGain();wet.gain.value=.16;const whp=ctx.createBiquadFilter();whp.type='highpass';whp.frequency.value=220;const wlp=ctx.createBiquadFilter();wlp.type='lowpass';wlp.frequency.value=5200;out.connect(conv).connect(whp).connect(wlp).connect(wet).connect(comp);
 AU.clean=ctx.createGain();AU.clean.connect(out);
 const din=ctx.createGain();din.gain.value=2.4;const ws=ctx.createWaveShaper(),curve=new Float32Array(2048);for(let i=0;i<2048;i++){const x=i/1024-1;curve[i]=Math.tanh(3.2*x)/Math.tanh(3.2)}ws.curve=curve;ws.oversample='2x';
 const hp=ctx.createBiquadFilter();hp.type='highpass';hp.frequency.value=110;const lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=4300;lp.Q.value=.8;const mid=ctx.createBiquadFilter();mid.type='peaking';mid.frequency.value=900;mid.gain.value=4;const dg=ctx.createGain();dg.gain.value=.32;
 din.connect(hp).connect(ws).connect(mid).connect(lp).connect(dg).connect(out);AU.drive=din;
 const nb=ctx.createBuffer(1,Math.floor(ctx.sampleRate*.25),ctx.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;AU.noise=nb}
function onsetOf(buf){const d=buf.getChannelData(0),lim=Math.min(d.length,Math.floor(buf.sampleRate*.4));let peak=0;for(let i=0;i<lim;i++)peak=Math.max(peak,Math.abs(d[i]));const th=peak*.08;for(let i=0;i<lim;i++)if(Math.abs(d[i])>th)return Math.max(0,i/buf.sampleRate-.002);return 0}
function loadGroup(grp){if(AU.groups[grp])return Promise.resolve(AU.groups[grp]);if(AU.loading[grp])return AU.loading[grp];const B=W.GL_BAND;if(!B||!B.meta||!B.data)return Promise.resolve(null);
 const ids=Object.keys(B.meta).filter(k=>B.meta[k].grp===grp);AU.loading[grp]=Promise.all(ids.map(async id=>{try{const m=B.meta[id],bin=Uint8Array.from(atob(B.data[id]),ch=>ch.charCodeAt(0));const buf=await AU.ctx.decodeAudioData(bin.buffer);return {root:m.root,v:m.v,g:m.g||1,buf,off:onsetOf(buf)}}catch(e){return null}})).then(l=>{const ok=l.filter(Boolean).sort((a,b)=>a.root-b.root);AU.groups[grp]=ok.length?ok:null;return AU.groups[grp]});return AU.loading[grp]}
function sampleFor(grp,midi,vel){const L=AU.groups[grp];if(L&&L.length){let root=L[0].root,bd=1e9;for(const e of L){const d=Math.abs(e.root-midi)+(e.root>midi?.01:0);if(d<bd){bd=d;root=e.root}}const layers=L.filter(e=>e.root===root);const v127=vel*127;const e=layers.length>1?(layers.find(x=>x.v>=v127*.95)||layers[layers.length-1]):layers[0];return {buf:e.buf,rate:Math.pow(2,(midi-e.root)/12),off:e.off,g:clamp(1/e.g,.7,1.6)}}
 const s=C.sampleFor(midi);return s?{buf:s.buffer,rate:s.rate,off:0,g:1}:null}
function busFor(c){return TONES[c.tone]&&TONES[c.tone].drive?AU.drive:AU.clean}
function track(node,end){AU.voices.push({node,end})}
function pruneVoices(){const now=AU.ctx?AU.ctx.currentTime:0;AU.voices=AU.voices.filter(v=>v.end>now-.5)}
/* one plucked voice. Returns handles so callers can automate detune / gain. */
function voice(c,when,midi,vel,o={}){const ctx=AU.ctx,grp=TONES[c.tone].grp,nat=!!TONES[c.tone].natural,smp=sampleFor(grp,midi,vel);if(!smp)return null;if(nat){o={...o};if(o.floor==null)o.floor=1;if(!o.rel)o.rel=.085;if(!o.lp&&!o.bp)o.lp=Math.min(16000,2200+clamp(vel,0,1.2)*9500)}
 const src=ctx.createBufferSource();src.buffer=smp.buf;src.playbackRate.value=smp.rate;const amp=ctx.createGain(),leg=ctx.createGain();let head=src;
 const fl=(type,f,q=.7,gain)=>{const b=ctx.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;if(gain!=null)b.gain.value=gain;head.connect(b);head=b};
 if(o.lp)fl('lowpass',o.lp,o.lpq||.7);if(o.hp)fl('highpass',o.hp,o.hpq||.7);if(o.bp)fl('bandpass',o.bp,o.bpq||4);if(o.bright)fl('highshelf',2500,.7,o.bright);
 head.connect(leg).connect(amp).connect(o.bus||busFor(c));
 const t=Math.max(when,ctx.currentTime+.003),lvl=clamp(vel,0,1.6)*.5*smp.g*(o.level||1),dur=Math.max(.02,o.dur||.5),end=t+dur;
 const atk=Math.min(o.attack||.003,dur*.8),decay=t+Math.max(atk,.04);amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(lvl,t+atk);if(decay<end)amp.gain.setTargetAtTime(lvl*(o.floor??.32),decay,o.tau||1.1);amp.gain.setTargetAtTime(0,end,o.rel||.035);
 const playable=(smp.buf.duration-smp.off)/smp.rate;try{src.start(t,smp.off);src.stop(Math.min(end+.45,t+playable+.05))}catch(e){}
 track(amp,end+.5);return {src,amp,leg,t,end,lvl,D:src.detune}}
function noiseHit(c,when,{f=1800,q=.9,type='bandpass',dur=.03,level=.35,bus}={}){const ctx=AU.ctx,s=ctx.createBufferSource();s.buffer=AU.noise;const b=ctx.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;const g=ctx.createGain(),t=Math.max(when,ctx.currentTime+.003);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(level,t+.002);g.gain.setTargetAtTime(0,t+.004,dur/3);s.connect(b).connect(g).connect(bus||busFor(c));s.start(t);s.stop(t+dur+.15);track(g,t+dur+.2)}
function sineChime(when,freq,level,dur){const ctx=AU.ctx,o=ctx.createOscillator(),g=ctx.createGain(),t=Math.max(when,ctx.currentTime+.003);o.type='sine';o.frequency.value=freq;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(level,t+.004);g.gain.setTargetAtTime(0,t+.01,dur/3.2);o.connect(g).connect(AU.clean);o.start(t);o.stop(t+dur+.3);track(g,t+dur+.4)}
const mtof=m=>440*Math.pow(2,(m-69)/12);

/* compile the song into pluck events. Legato chains (H/P, legato slides) become one voice. */
function compile(c,from,to,spq=60/(c.bpm||90)){
 const by=[[],[],[],[],[],[]],strumOff=new Map(),groups=new Map(),slaps=[],ev=[];
 c.notes.forEach(n=>{
  if(isThumbHit(n)){slaps.push(n.t);if(n.t>=from-EPS&&n.t<to-1e-9)ev.push({t:n.t,off:0,s:0,chain:[n],choke:Infinity});return}
  by[n.s].push(n);const k=Math.round(n.t*1000);
  if(!groups.has(k))groups.set(k,[]);groups.get(k).push(n);
 });
 const room=new Map();
 by.forEach(a=>{a.sort((x,y)=>x.t-y.t);a.forEach((n,i)=>room.set(n.id,Math.min(n.d,(a[i+1]?.t??Infinity)-n.t)))});
 slaps.sort((a,b)=>a-b);
 const nextSlap=t=>{
  let lo=0,hi=slaps.length;
  while(lo<hi){const mid=(lo+hi)>>>1;if(slaps[mid]<=t+EPS)lo=mid+1;else hi=mid}
  return slaps[lo]??Infinity;
 };
 for(const group of groups.values()){
  // A brush moves only its checked strings. An independent pluck stays on the beat.
  const ordinary=group.filter(n=>!isBrush(n));
  const strum=ordinary.find(n=>n.x?.strum)?.x.strum;
  if(strum&&ordinary.length>1){
   ordinary.sort((a,b)=>strum==='up'||strum==='arpD'?b.s-a.s:a.s-b.s);
   ordinary.forEach((n,i)=>strumOff.set(n.id,i*(strum.startsWith('arp')?.075:.016)));
  }
  for(const direction of ['brushDown','brushUp']){
   const brushed=group.filter(n=>n.x?.strum===direction);
   if(brushed.length<2)continue;
   brushed.sort((a,b)=>direction==='brushDown'?a.s-b.s:b.s-a.s);
   const available=Math.max(0,Math.min(...brushed.map(n=>room.get(n.id)),to-brushed[0].t)*spq);
   const gap=Math.min(direction==='brushDown'?.010:.008,available*.45/(brushed.length-1));
   brushed.forEach((n,i)=>strumOff.set(n.id,i*gap));
  }
 }
 const pitched=n=>{const x=n.x||{};return !(x.dead||x.perc||x.harm||x.trem)};
 const link=(a,b)=>{const x=a.x||{};
  return !!(x.leg||x.sl==='legato')&&pitched(a)&&pitched(b)&&!isBrush(b)&&(a.s!==0||nextSlap(a.t)>b.t+EPS)&&
   b.t>a.t+EPS&&b.t<=a.t+a.d+EPS};
 for(let s=0;s<6;s++){
  const a=by[s];let i=0;
  while(i<a.length){
   let j=i,chain=[a[i]];
   while(j+1<a.length&&link(a[j],a[j+1]))chain.push(a[++j]);
   const nextPick=a[j+1];i=j+1;
   chain=chain.filter(n=>n.t<to-1e-9);
   if(!chain.length)continue;
   let k=0;while(k+1<chain.length&&chain[k+1].t<=from+EPS)k++;
   chain=chain.slice(k);let resumed=false;
   const damp=s===0?nextSlap(chain[0].t):Infinity;
   if(damp<=from+EPS&&chain[0].t<from-EPS)continue;
   if(chain[0].t<from-EPS){
    const n=chain[0],until=chain[1]?chain[1].t:n.t+n.d;
    if(until<=from+EPS)continue;
    const x={...(n.x||{})};delete x.grace;delete x.slin;
    chain[0]={...n,t:from,d:Math.max(.01,n.t+n.d-from),x};resumed=true;
   }
   if(chain[0].t>=to-1e-9)continue;
   ev.push({t:chain[0].t,off:resumed?0:(strumOff.get(chain[0].id)||0),s,chain,
    choke:Math.min(damp,nextPick?.t??Infinity),
    chokeOff:nextPick&&nextPick.t<damp?(strumOff.get(nextPick.id)||0):0,nextPick:nextPick&&nextPick.t<=damp?nextPick:null});
  }
 }
 return ev.sort((x,y)=>(x.t-y.t)||(x.off-y.off));
}
function clickEvents(c,from,to){const out=[],bt=beatQ(c),bq=barQ(c);for(let q=Math.ceil(from/bt-1e-6)*bt;q<to-1e-9;q+=bt)out.push({t:q,click:true,accent:Math.abs(q/bq-Math.round(q/bq))<1e-6});return out}
/* schedule one compiled event. T(q) maps song quarter-notes to audio time; cap = latest end (loop edge). */
function vClick(at,accent){return W.GuitarLabMetroClick?W.GuitarLabMetroClick(at,accent?'accent':'beat'):C.tick(at,accent)}
function playEvent(c,ev,T,cap,spq){if(ev.click){vClick(T(ev.t),ev.accent);return}
 const n0=ev.chain[0],x0=n0.x||{},tune=c.tuning[ev.s]+c.capo,P=n=>tune+n.f,off=ev.off;let st=T(n0.t)+off;
 if(x0.thumbSlap){
  const room=cap-st;if(room<=.004)return;
  const power=n0.v;
  noiseHit(c,st,{f:215+power*90,q:.85,dur:Math.min(.065,room),level:1.75*power});
  noiseHit(c,st,{f:1300+power*750,q:.75,dur:Math.min(.021,room),level:.58*power});
  if(room>.009)noiseHit(c,st+.004,{type:'highpass',f:3550,q:.7,dur:Math.min(.012,room-.004),level:.18*power*power});
  return;
 }
 const brushed=isBrush(n0);
 const accMul=x0.acc===2?1.6:x0.acc?1.32:1,vel0=clamp(n0.v*(x0.ghost?.35:1)*accMul*(x0.pick==='u'?.92:1)*(x0.tap||x0.hfn?.8:1)*(x0.slap?1.15:1)*(x0.pop?1.25:1)*(brushed?.84:1),.03,1.6);
 const lastN=ev.chain[ev.chain.length-1],lx=lastN.x||{};let endQ=lastN.t+(lx.stac?lastN.d*.45:lastN.d);let end=lx.lr?Math.min(T(ev.choke===Infinity?endQ+8:ev.choke)+(ev.chokeOff||0),T(endQ)+6):T(endQ);
 if(ev.choke!==Infinity)end=Math.min(end,T(ev.choke)+(ev.chokeOff||0)+.012);end=Math.min(end,cap);if(end<=st+(brushed?.001:.005))return;if(x0.pm)end=Math.min(end,st+Math.max(.09,Math.min(.24,(T(n0.t+n0.d)-st))));
 /* rake: muted clicks across neighbouring strings first */
 if(x0.rake){for(let k=1;k<=3;k++){const s2=ev.s-k>=0?ev.s-k:null;if(s2==null)break;const m=c.tuning[s2]+c.capo+n0.f;voice(c,st-k*.024,m,vel0*.45,{dur:.035,lp:900,rel:.01});noiseHit(c,st-k*.024,{level:.12*vel0,dur:.02})}}
 if(x0.perc){noiseHit(c,st,{type:'lowpass',f:170,q:.8,dur:.12,level:.9*vel0});noiseHit(c,st,{type:'highpass',f:2500,q:.7,dur:.02,level:.2*vel0});return}
 if(x0.dead){noiseHit(c,st,{f:1900,q:1,dur:.028,level:.32*vel0});voice(c,st,P(n0),vel0*.55,{dur:.045,lp:800,rel:.012,floor:.1,tau:.02});return}
 if(x0.harm){const p=x0.harm==='N'?tune+(NH_PITCH[n0.f]??n0.f+12):x0.harm==='P'?P(n0)+19:P(n0)+12,d=Math.min(end-st,3.2);if(d<=.005)return;
  if(x0.harm==='P'){const v=voice(c,st,p,vel0*.95,{dur:d,hp:700,bp:mtof(p),bpq:2.2,level:1.1,tau:.9});if(v&&x0.vib)vibrato(v.D,st+.08,st+d,x0.vib===2?55:25)}
  else{voice(c,st,p,vel0*.8,{dur:d,hp:900,tau:.8,floor:.25,level:.9});sineChime(st,mtof(p),.13*vel0,Math.min(d,2.4))}return}
 if(x0.trem){const r=(4/(x0.trem||16))*spq,last=Math.min(end,T(n0.t+n0.d),cap);let k=0;for(let q=st;q<last-.005;q+=r,k++)voice(c,q,P(n0),vel0*(k%2?.78:.9),{dur:Math.min(r*.95,last-q),lp:x0.pm?900:null,rel:.012});return}
 if(x0.slap)noiseHit(c,st,{type:'highpass',f:2600,dur:.02,level:.25*vel0});if(x0.pop)noiseHit(c,st,{type:'highpass',f:3400,dur:.02,level:.3*vel0});
 /* grace note */
 let base=P(n0),gStart=null;if(x0.grace){const gf=x0.gf??Math.max(0,n0.f-2),gp=tune+gf,gl=Math.min(.075,.45*spq);if(x0.gt==='n'){voice(c,st-gl,gp,vel0*.8,{dur:gl,rel:.015})}else{base=gp;gStart=st;st-=gl}}
 /* slide in */
 let preCents=0;if(x0.slin)preCents=(x0.slin==='below'?-1:1)*100*clamp(+x0.sid||5,1,12);
 const sw=x0.swell?Math.max(.08,(end-st)*.6):null;
 const lp=x0.pm?750:x0.ghost?2400:brushed?3500+n0.v*1200:x0.pick==='u'?4800:null;
 const sit=x0.slin?clamp(+x0.sit||.07,.02,.4):0;const v=voice(c,st-sit,base,vel0,{dur:end-st+sit,attack:sw||(x0.tap||x0.hfn?.012:brushed?.007:.003),lp,lpq:x0.pm?.9:.7,tau:x0.pm?.06:(TONES[c.tone].natural?3:1.1),floor:x0.pm?.05:(TONES[c.tone].natural?1:.32),bright:x0.pop?6:x0.slap?4:null});if(!v)return;
 const D=v.D;let curC=0;const set=(val,t)=>{D.setValueAtTime(val,Math.max(t,v.t));curC=val},ramp=(val,t)=>{D.linearRampToValueAtTime(val,Math.max(t,v.t+.001));curC=val};
 set(0,v.t);
 if(x0.slin){set(preCents+(P(n0)-base)*100,v.t);ramp((P(n0)-base)*100,st+(sit?0:.07))}
 if(gStart!=null){const target=(P(n0)-base)*100;if(x0.gt==='s'){set(0,st);ramp(target,gStart)}else{set(target,gStart);bump(v,gStart)}}
 ev.chain.forEach((n,k)=>{const x=n.x||{},o=(P(n)-base)*100,tn=T(n.t)+off,nxt=ev.chain[k+1],tEnd=nxt?T(nxt.t)+off:end,dur=Math.max(.02,tEnd-tn);
  if(k>0){const prev=ev.chain[k-1],px=prev.x||{};if(px.sl==='legato'){const span=tn-(T(prev.t)+off),g=px.slt!=null?Math.max(.02,span*clamp(+px.slt,.02,.98)):Math.min(.12,.5*span);set(curC,tn-g);ramp(o,tn)}else{set(o,tn);bump(v,tn,P(n)<P(prev))}}
  const room=nxt?Math.max(.02,tEnd-tn-.01):dur;
  if(x.bend){const A=(x.bamt||2)*100,bt=x.brt!=null?Math.max(.02,room*clamp(+x.brt,.02,1)):Math.min(.22,room*.45),b0=x.bs!=null?room*clamp(+x.bs,0,.95):null,rl=x.brl!=null?clamp(+x.brl,.05,.98):null,rr=x.brr!=null?clamp(+x.brr,.02,.95):null;
   if(x.bend==='bend'||x.bend==='uni'){const s0=b0??.025;set(o,tn+s0);ramp(o+A,Math.min(tn+room,tn+s0+bt))}
   else if(x.bend==='br'){const s0=b0??.02,r0=Math.max(s0+bt+.01,room*(rl??.6));set(o,tn+s0);ramp(o+A,tn+s0+bt);set(o+A,tn+r0);ramp(o,Math.min(tn+room,tn+r0+room*(rr??.28)))}
   else if(x.bend==='pb'){set(o+A,tn)}
   else if(x.bend==='pbr'){const r0=room*(rl??.3);set(o+A,tn);set(o+A,tn+r0);ramp(o,Math.min(tn+room,tn+r0+room*(rr??.45)))}
   else if(x.bend==='brb'){set(o,tn+.02);ramp(o+A,tn+room*.28);set(o+A,tn+room*.4);ramp(o,tn+room*.6);ramp(o+A,tn+room*.85)}}
  if(x.wh==='dip'){set(curC,tn+room*.25);ramp(curC-200,tn+room*.25+.07);ramp(o,tn+room*.25+.17)}
  else if(x.wh==='dive'){set(curC,tn+.04);D.exponentialRampToValueAtTime?ramp(o-1200,tn+room*.95):ramp(o-1200,tn+room*.95)}
  if(x.tr!=null&&x.tr!==false){const tf=(x.trf??n.f+2)-n.f,r=Math.max(.045,spq/4);let up=true;for(let q=tn+r;q<tn+room-.02;q+=r){set(o+(up?tf*100:0),q);if(up)bump(v,q,false);up=!up}set(o,tn+room-.01)}
  if(x.vib||x.wh==='vib')vibrato(D,tn+(x.vd!=null?room*clamp(+x.vd,0,.95):Math.min(.12,room*.3)),tn+room,x.vdep!=null?clamp(+x.vdep,5,150):x.wh==='vib'?75:x.vib===2?55:24,x.vr!=null?clamp(+x.vr,2,12):null);
  if(x.sl==='shift'&&!nxt&&ev.nextPick&&ev.nextPick.t<endQ+beatQ(c)*2){const tgt=(P(ev.nextPick)-base)*100,tq=T(ev.nextPick.t),g=Math.min(.12,.5*(tq-tn));set(curC,tq-g);ramp(tgt,tq)}
  if(x.slout&&!nxt){const g=x.sot!=null?Math.max(.03,room*clamp(+x.sot,.03,.95)):Math.min(.16,room*.6);set(curC,tn+room-g);ramp(curC+(x.slout==='down'?-700:700),tn+room);v.amp.gain.setTargetAtTime(0,tn+room-g*.5,.04)}})}
function bump(v,t,down){try{v.leg.gain.setValueAtTime(down?.92:1.12,t);v.leg.gain.setTargetAtTime(1,t+.01,.08)}catch(e){}}
function vibrato(param,t1,t2,depth,rate){if(t2-t1<.05)return;const ctx=AU.ctx,o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=rate||(depth>50?4.8:5.7);g.gain.setValueAtTime(0,t1);g.gain.linearRampToValueAtTime(depth,t1+Math.min(.18,(t2-t1)*.5));g.gain.setValueAtTime(depth,Math.max(t1+.01,t2-.02));g.gain.linearRampToValueAtTime(0,t2);o.connect(g).connect(param);o.start(t1);o.stop(t2+.05);track(g,t2+.1)}

/* ---------- transport ---------- */
function isPlaying(){return !!(AU.P&&AU.P.on)}
async function startPlay(o){o=o&&typeof o==='object'&&!('type' in o)?o:{};const c=V.c;if(!c)return;stopPlay();xStop();const ticket=audioEpoch;const btn=$('rvPlay');if(btn)btn.textContent='Loading…';
 try{if(!await prepareRequest(c,ticket,c.notes.some(n=>!isThumbHit(n))))return false}catch(e){if(ticket!==audioEpoch)return false;status(e.message||'Audio could not start.');if(btn)btn.textContent='▶ Play';return}
 const loop=o.to==null&&E.loopOn&&E.loop&&E.loop[1]-E.loop[0]>EPS;const recorded=W.GuitarLabVaultAudioModel?.playbackEnd(c),end=recorded??Math.max(songEndQ(c),EPS);let from=o.from!=null?o.from:loop?E.loop[0]:(E.cur.t>=end-EPS?0:E.cur.t);const to=o.to!=null?o.to:loop?E.loop[1]:recorded??end+.05;
 if(!loop&&o.from==null){/* start on the nearest earlier note start so a note under the cursor sounds */const prevStarts=c.notes.filter(n=>n.t<=from+1e-6&&n.t+n.d>from).map(n=>n.t);if(prevStarts.length)from=Math.min(from,Math.min(...prevStarts))}
 const speed=o.ramp?o.ramp.start:E.speed,ctx=AU.ctx,spq=60/(c.bpm*speed),lead=.08+(E.countIn?barQ(c)*spq:0);const base=ctx.currentTime+lead;
 if(E.countIn){for(let q=0;q<barQ(c)-1e-9;q+=beatQ(c))vClick(ctx.currentTime+.08+q*spq,q<1e-6)}
 const P=AU.P={on:true,c,from,to,loop,hardEnd:loop||o.to!=null||recorded!=null,spq,base,len:(to-from)*spq,ev:compileAll(c,from,to,spq),idx:0,iter:0,speed,ramp:loop&&o.ramp?o.ramp:null};
 P.timer=setInterval(()=>schedTick(P),35);schedTick(P);if(btn){btn.textContent='■ Stop';btn.setAttribute('aria-label','Stop (Space)')}
 const ph=$('rvPlayhead');if(ph)ph.hidden=false;cancelAnimationFrame(E.raf);const frame=()=>{if(!P.on)return;drawPlayhead(P);E.raf=requestAnimationFrame(frame)};E.raf=requestAnimationFrame(frame)}
function compileAll(c,from,to,spq){const ev=compile(c,from,to,spq);if(E.click)ev.push(...clickEvents(c,from,to));ev.sort((a,b)=>a.t-b.t||(a.off||0)-(b.off||0));return ev}
function schedTick(P){if(!P.on)return;const ctx=AU.ctx,now=ctx.currentTime,horizon=now+.35;
 for(;;){if(P.idx>=P.ev.length){if(P.loop){if(P.base+P.len<horizon){P.prev={base:P.base,spq:P.spq};P.base+=P.len;P.iter++;P.idx=0;if(P.ramp&&P.speed<P.ramp.end-1e-9){P.speed=Math.min(P.ramp.end,Math.round((P.speed+P.ramp.step)*1000)/1000);P.spq=60/(P.c.bpm*P.speed);P.len=(P.to-P.from)*P.spq}P.ev=compileAll(P.c,P.from,P.to,P.spq);if(!P.ev.length)break;continue}}break}
  const e=P.ev[P.idx],when=P.base+(e.t-P.from)*P.spq;if(when>horizon)break;const base=P.base,T=q=>base+(q-P.from)*P.spq;try{playEvent(P.c,e,T,P.hardEnd?base+P.len:Infinity,P.spq)}catch(err){console.warn('Riff Vault playback',err)}P.idx++}
 if(!P.loop&&P.idx>=P.ev.length&&now>P.base+P.len+.4)stopPlay(true);pruneVoices()}
function drawPlayhead(P){const c=P.c,now=AU.ctx.currentTime,seg=P.prev&&now<P.base?P.prev:P;let q=P.from+(now-seg.base)/seg.spq;if(q<P.from)q=P.from;if(q>P.to)q=P.to;
 if(P.ramp&&now>=P.base&&P.shownIter!==P.iter){P.shownIter=P.iter;status(`Building up speed · pass ${P.iter+1} · ${Math.round(P.speed*100)}%${P.speed>=P.ramp.end-1e-9?' (full speed)':''}`)}neckPlay(q);const ph=$('rvPlayhead'),sc=$('rvScroll');if(!ph||!sc)return;const x=GEO.X0+q*c.view.zoom;ph.style.transform=`translateX(${x}px)`;
 const pos=$('rvPos');if(pos)pos.textContent=`${posLabel(c,q)} · ${fmtTime(q*msPerQ(c))}`;
 if(E.follow&&!E.drag){const vx=x-sc.scrollLeft;if(vx>sc.clientWidth-60||vx<GEO.X0){sc.scrollLeft=Math.max(0,x-GEO.X0-40)}}}
function stopPlay(natural){audioEpoch++;const P=AU.P;if(P){P.on=false;clearInterval(P.timer)}cancelAnimationFrame(E.raf);if(AU.ctx){const now=AU.ctx.currentTime;AU.voices.forEach(v=>{try{v.node.gain.cancelScheduledValues(now);v.node.gain.setTargetAtTime(0,now,.015)}catch(e){}})}AU.voices=[];
 const b=$('rvPlay');if(b){b.textContent='▶ Play';b.setAttribute('aria-label','Play (Space)')}const ph=$('rvPlayhead');if(ph)ph.hidden=true;updatePos();E.neckKey=null;renderNeck();if(natural)status('Done. Now try playing it yourself.')}
function updatePos(){const c=V.c,pos=$('rvPos');if(!c||!pos||isPlaying())return;pos.textContent=`${posLabel(c,E.cur.t)} · ${fmtTime(E.cur.t*msPerQ(c))}`}
async function playNotes(ns){const c=V.c;if(!c||!ns.length)return;stopPlay();xStop();const ticket=audioEpoch;try{if(!await prepareRequest(c,ticket,ns.some(n=>!isThumbHit(n))))return}catch(e){if(ticket===audioEpoch)status(e.message);return}
 const ids=new Set(ns.map(n=>n.id)),from=Math.min(...ns.map(n=>n.t)),to=Math.max(...ns.map(n=>n.t+n.d)),spq=60/(c.bpm*E.speed),base=AU.ctx.currentTime+.06,T=q=>base+(q-from)*spq;
 const tmp={...c,notes:ns.slice()};compile(tmp,from,to+1e-6,spq).forEach(ev=>playEvent(tmp,ev,T,Infinity,spq))}
async function hearNote(n,quick){const c=V.c;if(!c)return;if(isPlaying())return;const ticket=audioEpoch;try{if(!await prepareRequest(c,ticket,!isThumbHit(n)))return}catch(e){return}const spq=60/(c.bpm*E.speed),base=AU.ctx.currentTime+.03,T=q=>base+(q-n.t)*spq;
 const one={...n,d:quick?Math.min(n.d,1.5):n.d,x:{...n.x,leg:false,sl:n.x&&n.x.sl==='legato'?false:n.x&&n.x.sl}};playEvent(c,{t:n.t,off:0,s:n.s,chain:[one],choke:Infinity},T,Infinity,spq)}
async function hearOpen(s){const c=V.c;if(!c)return;const ticket=audioEpoch;try{if(!await prepareRequest(c,ticket))return}catch(e){return}voice(c,AU.ctx.currentTime+.03,c.tuning[s]+c.capo,.7,{dur:1.2})}

/* ---------- text tab export ---------- */
function noteToken(c,n,I){const x=n.x||{};let t=x.dead?'x':String(n.f);if(x.harm==='N')t='<'+n.f+'>';if(x.ghost)t='('+t+')';
 if(x.slin==='below')t='/'+t;if(x.slin==='above')t='\\'+t;if(x.tap)t='t'+t;if(x.grace&&x.gt!=='n')t=(x.gf??Math.max(0,n.f-2))+(x.gt==='s'?'/':(x.gf??0)<n.f?'h':'p')+t;
 if(x.bend){const tgt=n.f+Math.round(x.bamt||2);if(x.bend==='pb')t+='pb'+tgt;else if(x.bend==='pbr')t+='pb'+tgt+'r'+n.f;else{t+='b'+tgt;if(x.bend==='br')t+='r'+n.f;if(x.bend==='brb')t+='r'+n.f+'b'+tgt}}
 if(x.tr)t+='tr'+(x.trf??n.f+2);if(x.vib||x.wh==='vib')t+=x.vib===2?'~~':'~';if(x.harm&&x.harm!=='N')t+='*';
 if(isBrush(n))t='i'+(x.strum==='brushDown'?'v':'^')+t;
 const nx=I.next.get(n.id);if(nx&&x.leg)t+=nx.f>n.f?'h':nx.f<n.f?'p':'h';if(nx&&x.sl)t+=nx.f>=n.f?'/':'\\';if(x.slout)t+=x.slout==='down'?'\\':'/';return t}
function toText(c){const I=index(c),bq=barQ(c),res=.25,cols=Math.max(1,Math.round(bq/res)),bars=Math.ceil(Math.max(totalQ(c),bq)/bq-EPS),names=[5,4,3,2,1,0].map(s=>pc(c.tuning[s]).replace('♯','#').replace('♭','b'));
 const hasSlaps=c.notes.some(isThumbHit),pad=Math.max(hasSlaps?2:1,...names.map(n=>n.length));const head=[`${c.name}`,`Tempo ♩=${c.bpm} · ${c.ts[0]}/${c.ts[1]} · Tuning: ${c.tuningName} (${c.tuning.map(pc).join(' ')})${c.capo?` · Capo ${c.capo}`:''}`,`Written in Guitar Lab · Riff Vault`,''];
 const cell=[];for(let b=0;b<bars;b++){const tok=Array.from({length:6},()=>Array(cols).fill(''));const top={slaps:Array(cols).fill(false),section:Array(cols).fill(''),chord:Array(cols).fill(''),lyric:Array(cols).fill(''),pm:Array(cols).fill(false)};
  c.notes.forEach(n=>{const q=n.t-b*bq;if(q<-1e-6||q>=bq-1e-6)return;const ci=clamp(Math.round(q/res),0,cols-1);if(isThumbHit(n)){top.slaps[ci]=true;return}tok[n.s][ci]=noteToken(c,n,I);if(n.x&&n.x.pm)top.pm[ci]=true});
  c.marks.forEach(m=>{const q=m.t-b*bq;if(q<-1e-6||q>=bq-1e-6)return;const ci=clamp(Math.round(q/res),0,cols-1);top[m.lane][ci]=(top[m.lane][ci]?top[m.lane][ci]+' ':'')+m.text});
  const w=Array(cols).fill(2);for(let ci=0;ci<cols;ci++){for(let s=0;s<6;s++)w[ci]=Math.max(w[ci],tok[s][ci].length+1)}cell.push({tok,top,w})}
 const lines=[...head],perLine=Math.max(1,Math.floor(96/(cell[0]?cell[0].w.reduce((a,b)=>a+b,0)+1:20)));
 for(let b0=0;b0<cell.length;b0+=perLine){const chunk=cell.slice(b0,b0+perLine);const row=(fn)=>chunk.map(cb=>cb.w.map((w,ci)=>fn(cb,ci,w)).join('')).join(' ');
  const lane=(k)=>{const r=' '.repeat(pad+1)+chunk.map(cb=>{let s='',carry='';cb.w.forEach((w,ci)=>{const txt=cb.top[k][ci];if(txt){carry=txt}const take=carry.slice(0,w);s+=take.padEnd(w,' ');carry=carry.slice(w)});return s}).join(' ');return r.trim()?r:null};
  const sec=lane('section'),ch=lane('chord'),pm=chunk.some(cb=>cb.top.pm.some(Boolean))?' '.repeat(pad+1)+row((cb,ci,w)=>cb.top.pm[ci]?'PM'.padEnd(w,'-'):' '.repeat(w)):null;
  lines.push(`Bars ${b0+1}–${b0+chunk.length}`);if(sec)lines.push(sec);if(ch)lines.push(ch);if(pm)lines.push(pm);
  [5,4,3,2,1,0].forEach((s,i)=>lines.push(names[i].padEnd(pad,' ')+'|'+chunk.map(cb=>cb.w.map((w,ci)=>{const t=cb.tok[s][ci];return t?(t+'-'.repeat(w)).slice(0,w):'-'.repeat(w)}).join('')).join('|')+'|'));
  if(hasSlaps)lines.push('TS'.padEnd(pad)+'|'+chunk.map(cb=>cb.w.map((w,i)=>(cb.top.slaps[i]?'x':'-').padEnd(w,'-')).join('')).join('|')+'|');
  const ly=lane('lyric');if(ly)lines.push(ly);lines.push('')}
 if(c.comments.length){lines.push('Comments');[...c.comments].sort((a,b)=>a.t0-b.t0).forEach(m=>lines.push(`- ${posLabel(c,m.t0)} → ${posLabel(c,m.t1)}: ${m.text.replace(/\n+/g,' ')}`));lines.push('')}
 lines.push('Key: h hammer-on · p pull-off · / \\ slide · b bend (to fret) · r release · pb pre-bend · ~ vibrato · x dead note · (n) ghost · <n> natural harmonic · * other harmonic · t tap · tr trill · PM palm mute');if(hasSlaps||c.notes.some(isBrush))lines.push('TS = thumb slap on string 6 · iv = index brush down · i^ = index brush up');return lines.join('\n')}
function slug(s){return String(s).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'creation'}
async function exportAs(kind){const c=V.c;if(!c)return;if(kind==='copy'){const t=toText(c);try{await navigator.clipboard.writeText(t);toast('Tab copied as text.')}catch(e){download(slug(c.name)+'-tab.txt',t,'text/plain');toast('Clipboard blocked — saved a .txt instead.')}return}
 if(kind==='txt')return download(slug(c.name)+'-tab.txt',toText(c),'text/plain');
 if(kind==='json'){const {view,...rest}=c;return download(slug(c.name)+'.riffvault.json',JSON.stringify({app:'Guitar Lab Riff Vault',version:1,creation:rest},null,2),'application/json')}}

/* ---------- mount ---------- */
function render_(){const sec=$('vault');if(!sec)return;if(!V.root||!sec.contains(V.root)){sec.innerHTML='<div class="rv" id="rvRoot"></div>';V.root=$('rvRoot')}
 const m=(location.hash||'').match(/^#vault\/(.+)$/);if(m&&!V.c){const id=decodeURIComponent(m[1]);if(store.items.some(c=>c.id===id))return openCreation(id)}
 if(V.view==='editor'&&V.c){if(!$('rvEd'))buildEditor();else render();return}renderLibrary()}
load();
/* ---------- outside player: lets other tools (the Melody harmonizer) play a creation with this guitar engine ---------- */
const XP={P:null,raf:0};
function xStop(completed=false){audioEpoch++;const P=XP.P;if(!P)return;P.on=false;clearInterval(P.timer);cancelAnimationFrame(XP.raf);XP.P=null;if(AU.ctx){const now=AU.ctx.currentTime;AU.voices.forEach(v=>{try{v.node.gain.cancelScheduledValues(now);v.node.gain.setTargetAtTime(0,now,.015)}catch(e){}})}AU.voices=[];if(P.onEnd)try{P.onEnd(completed===true)}catch(e){}}
function xComp(P,f,t){const ev=compile(P.c,f,t,P.spq);if(P.click)ev.push(...clickEvents(P.c,f,t));ev.sort((a,b)=>a.t-b.t||(a.off||0)-(b.off||0));return ev}
function xTick(P){if(!P.on)return;const ctx=AU.ctx,now=ctx.currentTime,horizon=now+.35;
 for(;;){if(P.idx>=P.ev.length){if(P.loop&&P.base+P.len<horizon){P.prev={base:P.base};P.base+=P.len;P.idx=0;P.ev=xComp(P,P.from,P.to);if(P.onLoop)try{P.onLoop(P.base)}catch(e){console.warn(e)}if(!P.ev.length)break;continue}break}
  const e=P.ev[P.idx],when=P.base+(e.t-P.from)*P.spq;if(when>horizon)break;const base=P.base,T=q=>base+(q-P.from)*P.spq;try{playEvent(P.c,e,T,P.hardEnd?base+P.len:Infinity,P.spq)}catch(err){console.warn('Guitar playback',err)}P.idx++}
 if(!P.loop&&P.idx>=P.ev.length&&now>P.base+P.len+.4)xStop(true);pruneVoices()}
async function playExt(c0,o={}){xStop();try{stopPlay()}catch(e){}const c=sanitize(c0),ticket=audioEpoch;if(!c||!c.notes.length)return false;
 try{if(!await prepareRequest(c,ticket,c.notes.some(n=>!isThumbHit(n))))return false}catch(e){if(ticket!==audioEpoch)return false;if(o.onError)o.onError(e.message||'Audio could not start.');return false}
 const ctx=AU.ctx,speed=clamp(+o.speed||1,.25,2),spq=60/(c.bpm*speed),recorded=W.GuitarLabVaultAudioModel?.playbackEnd(c),end=recorded??Math.max(songEndQ(c),EPS),from=Math.max(0,+o.from||0),to=o.to!=null?Math.max(from+.05,+o.to):recorded??end+.05,loop=!!o.loop&&to-from>.05;
 const lead=.08+(o.countIn?barQ(c)*spq:0);if(o.countIn)for(let q=0;q<barQ(c)-1e-9;q+=beatQ(c))vClick(ctx.currentTime+.08+q*spq,q<1e-6);
 const P={on:true,c,from,to,loop,hardEnd:loop||o.to!=null||recorded!=null,spq,base:ctx.currentTime+lead,click:!!o.click,idx:0,onEnd:o.onEnd||null,onLoop:o.onLoop||null};P.len=(to-from)*spq;P.ev=xComp(P,from,to);const st0=o.start!=null?+o.start:null;if(st0!=null&&st0>from&&st0<to){P.base-=(st0-from)*spq;P.idx=P.ev.findIndex(e=>e.t>=st0-1e-6);if(P.idx<0)P.idx=P.ev.length}XP.P=P;if(o.onStart)try{o.onStart({ctx,base:P.base,from,to,spq,loop,len:P.len,speed,out:AU.master||null})}catch(e){console.warn(e)}P.timer=setInterval(()=>xTick(P),35);xTick(P);
 if(o.onPos){const frame=()=>{if(!P.on)return;const now=ctx.currentTime,b=P.prev&&now<P.base?P.prev.base:P.base;let q=P.from+(now-b)/P.spq;if(q<P.from)q=P.from;if(q>P.to)q=P.to;try{o.onPos(q,now>=P.base)}catch(e){}XP.raf=requestAnimationFrame(frame)};XP.raf=requestAnimationFrame(frame)}return true}
async function hearExt(c0,ns){xStop();stopPlay();const c=sanitize({...c0,notes:ns}),ticket=audioEpoch;if(!c||!c.notes.length)return false;try{if(!await prepareRequest(c,ticket,c.notes.some(n=>!isThumbHit(n))))return false}catch(e){return false}
 const from=Math.min(...c.notes.map(n=>n.t)),spq=60/c.bpm,base=AU.ctx.currentTime+.03,T=q=>base+(q-from)*spq;compile(c,from,Infinity).forEach(ev=>{try{playEvent(c,ev,T,Infinity,spq)}catch(e){}});return true}
/* the picking engine (22 Nov): get the guitar ready, schedule a creation under another player, or hush everything */
async function readyExt(tone){try{await audioReady();await loadGroup(TONES[TONES[tone]?tone:'clean'].grp);return true}catch(e){return false}}
async function schedExt(c0,base,o={}){const c=sanitize(c0),ticket=audioEpoch;if(!c||!c.notes.length||!Number.isFinite(base))return false;try{if(!await prepareRequest(c,ticket,c.notes.some(n=>!isThumbHit(n))))return false}catch(e){return false}
 const spq=+o.spq>0?+o.spq:60/c.bpm,T=q=>base+q*spq;compile(c,0,Infinity,spq).forEach(ev=>{try{playEvent(c,ev,T,Infinity,spq)}catch(e){}});return true}
function hushExt(){audioEpoch++;if(!AU.ctx)return;const now=AU.ctx.currentTime;AU.voices.forEach(v=>{try{v.node.gain.cancelScheduledValues(now);v.node.gain.setTargetAtTime(0,now,.015)}catch(e){}});AU.voices=[]}
function importCreation(c0){const c=sanitize(c0);if(!c)return null;c.id='rv'+uid();c.created=c.updated=Date.now();store.items.unshift(c);if(!persistNow()){store.items.shift();return null}return c.id}
W.addEventListener('pagehide',()=>{stopPlay();xStop();hushExt();V.turn?.stop();persistNow()});
D.addEventListener('visibilitychange',()=>{if(D.hidden){stopPlay();xStop();hushExt();V.turn?.stop()}});
W.GuitarLabVault={reload:()=>{if(!load())throw Error(saveError);},render:render_,stop:()=>{stopPlay();xStop();hushExt();V.turn?.stop();W.GuitarLabVaultAudio?.stop()},open:id=>{W.GuitarLabStudio?.navigate('vault');render_();openCreation(id);return !!V.c&&V.c.id===id},current:()=>V.c?JSON.parse(JSON.stringify(V.c)):null,selectedIds:()=>selNotes().map(n=>n.id),selection:()=>{const notes=selNotes();return{creationId:V.c?.id||null,ids:notes.map(n=>n.id),notes:JSON.parse(JSON.stringify(notes)),from:notes.length?Math.min(...notes.map(n=>n.t)):null,to:notes.length?Math.max(...notes.map(n=>n.t+n.d)):null,cursor:{...E.cur}}},setLab:lab=>{if(V.c){V.c.lab=JSON.parse(JSON.stringify(lab));persistNow()}},select:ids=>{E.sel=new Set((ids||[]).filter(id=>noteById(id)));render();renderPanel()},toText:()=>V.c&&toText(V.c),
 playExt,stopExt:xStop,isPlayingExt:()=>!!(XP.P&&XP.P.on),hearExt,importCreation,readyExt,schedExt,hushExt,tunings:()=>allTunings().map(([name,n])=>({name,n:n.slice()})),tones:()=>Object.entries(TONES).map(([k,v])=>({id:k,label:v.label})),
 list:()=>store.items.map(c=>({id:c.id,name:c.name,notes:c.notes.length,updated:c.updated})),get:id=>{const c=store.items.find(x=>x.id===id);return c?JSON.parse(JSON.stringify(c)):null}};
const sec0=$('vault');if(sec0&&sec0.classList.contains('active'))render_();
W.addEventListener('hashchange',()=>{if(/^#vault/.test(location.hash)&&$('vault')&&$('vault').classList.contains('active'))render_()});
})();

