/* ---------- Simple view (3 Dec 2026): pick a genre, get a fill ----------
   Maddie: a simpler Fills & connections with genres (blues, rock …) whose fills come from that genre's vocabulary, endless
   new ones, a few options (key, scale) — and the full detailed page one tap away. The Simple view writes its choices into the
   detailed form (so Detailed always shows every setting behind the last fill) and composes with the same engine.
   Settings live in guitarlab-fill-simple-v1 and guitarlab-fill-view (settings, not saved work). Runs inside legacy-4's module. */
const SF_KEY='guitarlab-fill-simple-v1',SF_VIEW='guitarlab-fill-view';
const SF_DEF={genre:'blues',key:'auto',scale:'genre',level:'medium',length:'medium',open:false,stacks:'single',chords:'new'};
/* Chords (6 Dec 2026, Maddie: the Simple view kept giving random chords; he wants the chords he set in Detailed to carry over). */
const SF_CHORDS={new:['New each time','the genre picks new chords for every fill'],mine:['My chords','Chord A → Chord B as you set them in Detailed, your own grips too']};
function sfMine(){return SF.chords==='mine'}
/* a New each time fill writes its chords into Detailed (so Detailed shows what made it); your own Chord A / Chord B are kept aside first
   (SF.mine) and come back when you pick My chords again, unless you have set new ones in Detailed since */
function sfChordSig(){try{const a=getTsChord('From'),b=getTsChord('To');return JSON.stringify([a.r,a.q,a.frets,a.custom?a.label:'',b.r,b.q,b.frets,b.custom?b.label:'',$('tsKey').value])}catch(e){return ''}}
function sfKeepMine(){const cur=sfChordSig();if(cur&&cur!==SF.wrote)SF.mine={From:getTsChord('From'),To:getTsChord('To'),key:$('tsKey').value}}
function sfBringMine(){const m=SF.mine;if(!m||!SF.wrote||sfChordSig()!==SF.wrote||!validFillEndpoint(m.From)||!validFillEndpoint(m.To))return;mfLoadEndpoint('From',m.From);mfLoadEndpoint('To',m.To);
 if(m.key&&[...$('tsKey').options].some(o=>o.value===m.key))$('tsKey').value=m.key;SF.wrote='';sfSave();try{mfPersist()}catch(e){}}
/* Notes at once (6 Dec 2026, Maddie: too many double-stops; he likes single-note lines). Single-note lines is the default; Randomize all in Detailed follows it too. */
const SF_STACKS={single:['Single notes','one note at a time: no double-stops (fingerpicked genres keep their thumb bass)'],few:['A few double-stops','mostly single notes, now and then two at once'],genre:['As the genre plays','double-stops wherever the genre uses them']};
function sfStacks(){return SF_STACKS[SF.stacks]?SF.stacks:'single'}
const SF_LEN={short:['Short','3–6 notes',{count:[3,6],bars:[1,1]}],medium:['Medium','6–10 notes',{count:[6,10],bars:[1,2]}],long:['Long','10–16 notes',{count:[10,16],bars:[2,3]}]};
const SF_LEVELS={easy:['Easy','slower, simple chords'],medium:['Medium','more notes and colour chords'],hard:['Hard','faster, wider, more colour']};
const SF_MAJ=[[0,'C'],[7,'G'],[2,'D'],[9,'A'],[4,'E'],[11,'B'],[5,'F'],[10,'B♭'],[3,'E♭'],[8,'A♭'],[1,'D♭'],[6,'F♯']];
const SF_MIN=[[9,'A'],[4,'E'],[11,'B'],[6,'F♯'],[1,'C♯'],[2,'D'],[7,'G'],[0,'C'],[5,'F'],[10,'B♭'],[3,'E♭'],[8,'G♯']];
let SF={...SF_DEF},sfView='simple',sfBusy=false,sfLast=null,sfCallout=null,sfPrev=null;
try{const o=JSON.parse(localStorage.getItem(SF_KEY)||'null');if(o&&typeof o==='object')SF={...SF_DEF,...o}}catch(e){}
try{const v=localStorage.getItem(SF_VIEW);if(v==='detailed'||v==='simple')sfView=v}catch(e){}
const SF_OPEN=[[0,'maj',[null,3,2,0,1,0]],[7,'maj',[3,2,0,0,0,3]],[2,'maj',[null,null,0,2,3,2]],[9,'maj',[null,0,2,2,2,0]],[4,'maj',[0,2,2,1,0,0]],[5,'maj',[null,null,3,2,1,1]],[11,'min',[null,2,4,4,3,2]],
 [9,'min',[null,0,2,2,1,0]],[4,'min',[0,2,2,0,0,0]],[2,'min',[null,null,0,2,3,1]],[6,'min',[2,4,4,2,2,2]],
 [4,'7',[0,2,0,1,0,0]],[9,'7',[null,0,2,0,2,0]],[2,'7',[null,null,0,2,1,2]],[7,'7',[3,2,0,0,0,1]],[11,'7',[null,2,1,2,0,2]],[0,'7',[null,3,2,3,1,0]],
 [9,'m7',[null,0,2,0,1,0]],[4,'m7',[0,2,2,0,3,0]],[2,'m7',[null,null,0,2,1,1]],[11,'m7',[null,2,0,2,0,2]],
 [0,'maj7',[null,3,2,0,0,0]],[5,'maj7',[null,null,3,2,1,0]],[7,'maj7',[3,2,0,0,0,2]],[2,'maj7',[null,null,0,2,2,2]],[9,'maj7',[null,0,2,1,2,0]],[4,'maj7',[0,2,1,1,0,0]],
 [0,'add9',[null,3,2,0,3,0]],[7,'add9',[3,0,0,2,0,3]],[2,'sus2',[null,null,0,2,3,0]],[9,'sus2',[null,0,2,2,0,0]],[4,'sus4',[0,2,2,2,0,0]],[9,'sus4',[null,0,2,2,3,0]],[2,'sus4',[null,null,0,2,3,3]],
 [0,'6',[null,3,2,2,1,0]],[7,'6',[3,2,0,0,0,0]],[9,'6',[null,0,2,2,2,2]],[2,'6',[null,null,0,2,0,2]],[4,'6',[0,2,2,1,2,0]],[4,'9',[0,2,0,1,0,2]],
 [4,'5',[0,2,2,null,null,null]],[9,'5',[null,0,2,2,null,null]],[2,'5',[null,null,0,2,3,null]],[7,'5',[3,null,0,0,null,null]]];
function sfShapes(r,q,open){const lib=C.options(r,q,C.CHORDS[q])||[];if(!open)return lib;const mine=SF_OPEN.filter(x=>x[0]===r&&x[1]===q).map(x=>({frets:x[2].slice(),open:true}));return mine.concat(lib.filter(s=>!mine.some(m=>String(m.frets)===String(s.frets))))}
function sfLoad(side,c){mfLoadEndpoint(side,c);const got=getTsChord(side);if(!got||String(got.frets)!==String(c.frets))mfLoadEndpoint(side,{...c,custom:true,label:c.label})}
function sfSave(){try{localStorage.setItem(SF_KEY,JSON.stringify(SF))}catch(e){}}
/* the same Notes at once choice next to Randomize all in Detailed */
function mfSyncStacks(){const v=sfStacks();document.querySelectorAll('#mfStacks [data-stacks]').forEach(b=>{const on=b.dataset.stacks===v;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))})}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#mfStacks [data-stacks]');if(!b)return;SF.stacks=b.dataset.stacks;sfSave();mfSyncStacks();try{sfRender()}catch(x){}});
setTimeout(mfSyncStacks,0);
/* Detailed follows it too (6 Dec 2026: an octaves texture left in the Detailed form from an older fill still gave Maddie two notes
   at once on ✦ Generate fill). With Single notes, a double-stop texture or technique in the form (or the one an influence brings)
   is played as a single line, and the form is set to show that. Picking one yourself in Detailed switches Notes at once to
   As the genre plays, so what you chose is what you hear. */
const SF_DS=(MR&&MR.stacked)||{tech:[],texture:[]};
function mfStacksCfg(s){if(sfStacks()!=='single')return s;const out={...s},p=MC.profiles.find(x=>x.id===out.artist)||{},tx=$('mfTexture'),te=$('mfTechnique');let was='';
 if(SF_DS.tech.includes(out.tech)){was=(MC.techniques.find(t=>t.id===out.tech)||{}).name||out.tech;out.tech='voice';if(te&&te.value!=='voice')mfSetTechnique('voice')}
 if(SF_DS.texture.includes(out.texture)){was=was||((MC.textures.find(t=>t[0]===out.texture)||[])[1]||out.texture);out.texture='single';if(tx&&[...tx.options].some(o=>o.value==='single'))tx.value='single'}
 else if(out.texture==='auto'&&SF_DS.texture.includes(p.texture))out.texture='single';
 if(was&&$('tsGenerateStatus'))setTimeout(()=>{const st=$('tsGenerateStatus');if(st)st.textContent='Notes at once is Single notes, so '+String(was).toLowerCase()+' is played as a single line. Choose As the genre plays (beside Randomize all) to hear notes together.'},0);
 return out}
function mfStacksChosen(){if(sfStacks()==='genre')return;SF.stacks='genre';sfSave();mfSyncStacks();try{sfRender()}catch(x){}const st=$('tsGenerateStatus');if(st)st.textContent='Notes at once is now As the genre plays, so the notes you chose to play together are heard.'}
document.addEventListener('change',e=>{const t=e.target;if(t&&(t.id==='mfTexture'&&SF_DS.texture.includes(t.value)||t.id==='mfTechnique'&&SF_DS.tech.includes(t.value)))mfStacksChosen()});
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#tsTechniques [data-tech],#tsStyles [data-tech]');if(b&&SF_DS.tech.includes(b.dataset.tech))mfStacksChosen()});
/* Tap my chords on the fretboard (6 Dec 2026, Maddie: tap where the fill starts, like the live fretboard: one note, two, three or a
   whole chord; then tap where it ends). Start is Chord A and End is Chord B in Detailed, as your own grip; Detailed shows the same. */
let sfSide='From';const sfDraft={From:null,To:null},SF_FRETS=15,SF_NONE=()=>[null,null,null,null,null,null];
function sfFretsOf(side){if(sfDraft[side])return sfDraft[side].slice();try{const c=getTsChord(side);return validFillEndpoint(c)?c.frets.slice():SF_NONE()}catch(e){return SF_NONE()}}
function sfKeyNow(){try{if(SF.key!=='auto'){const [k,m]=SF.key.split('|');return {key:+k,mode:m}}return tsKeyInfo()}catch(e){return {key:0,mode:'major'}}}
function sfPc(pc){const k=sfKeyNow();try{return MR.spellIn(mod(pc),k.key,k.mode)}catch(e){return roots[mod(pc)]}}
function sfNameGrip(frets){const ns=frets.map((f,s)=>f==null?null:{s,f,m:T[s]+f}).filter(Boolean).sort((a,b)=>a.m-b.m);if(!ns.length)return null;
 const pcs=[...new Set(ns.map(n=>mod(n.m)))],low=mod(ns[0].m),names=[...new Set(ns.map(n=>sfPc(n.m)))];
 if(ns.length===1)return {r:low,q:'maj',label:sfPc(ns[0].m)};
 let best=null;if(pcs.length>=3)for(const [q] of qPairs)for(const r of pcs){const set=new Set((C.CHORDS[q]||[]).map(d=>mod(r+C.DEG[d])));if(set.size!==pcs.length||!pcs.every(p=>set.has(p)))continue;
  const sc=(r===low?2:0)-set.size*.1-(C.BASIC_Q&&!C.BASIC_Q.has(q)?.5:0);if(!best||sc>best.sc)best={r,q,sc}}
 if(best)return {r:best.r,q:best.q,label:chord(best.r,best.q)+(best.r!==low?'/'+sfPc(low):'')};
 return {r:low,q:'maj',label:names.join(' + ')}}
function sfWriteSide(side,frets,label){if(!frets.some(f=>f!=null)){sfDraft[side]=frets.slice();return}sfDraft[side]=null;const n=sfNameGrip(frets);
 mfLoadEndpoint(side,{r:n.r,q:n.q,frets:frets.slice(),custom:true,label:label||n.label});SF.wrote='';sfSave();mfSig='';try{mfPersist()}catch(e){}try{mfUpdateTargets()}catch(e){}}
function sfTap(s,f){const fr=sfFretsOf(sfSide),on=fr[s]!==f;fr[s]=on?f:null;if(on)try{audition([{s,f,m:T[s]+f}])}catch(e){}sfWriteSide(sfSide,fr);sfPickRender();sfMineLine()}
function sfSideName(side){if(sfDraft[side])return 'nothing yet';try{const c=getTsChord(side),ns=c.frets.map((f,s)=>f==null?null:T[s]+f).filter(x=>x!=null).sort((a,b)=>a-b),nm=tsName(c),list=[...new Set(ns.map(m=>sfPc(m)))].join(' ');return nm.replace(/ \+ /g,' ')===list||ns.length===1?nm:nm+' ('+list+')'}catch(e){return ''}}
function sfMineLine(){const l=$('sfMineLine');if(!l)return;let ki=null;try{ki=SF.key==='auto'?tsKeyInfo():null}catch(e){}const [k,m]=SF.key==='auto'?[ki&&ki.key,ki&&ki.mode]:SF.key.split('|');
 l.textContent=(sfDraft.From||sfDraft.To?'Tap the fretboard for the '+(sfDraft.From?'start':'end')+'.':sfSideName('From')+' → '+sfSideName('To')+(k!=null&&m?' · '+roots[+k]+' '+m:'')+'. Every genre plays its fill between them.')}
function sfPickRender(){const box=$('sfPick');if(!box)return;box.replaceChildren();const A=sfFretsOf('From'),B=sfFretsOf('To');
 const tabs=sfEl('div','segmented sfSeg sfPickSide');tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Which end you are tapping');
 for(const [side,t] of [['From','1 · Where it starts'],['To','2 · Where it ends']]){const b=sfEl('button',sfSide===side?'on':'',t);b.type='button';b.dataset.side=side;b.setAttribute('aria-pressed',String(sfSide===side));b.addEventListener('click',()=>{sfSide=side;sfPickRender()});tabs.append(b)}
 const help=sfEl('p','micro sfPickHelp',sfSide==='From'?'Tap where the fill starts: one note, two, three or a whole chord. Tap a note again to take it off.':'Now tap where it ends. Then ✦ Connect them, or tap a genre.');
 const shell=sfEl('div','neckShell sfNeck'),grid=sfEl('div','neckGrid');grid.style.setProperty('--frets',SF_FRETS+1);grid.append(sfEl('div','neckHead',''));
 for(let f=0;f<=SF_FRETS;f++)grid.append(sfEl('div','neckHead',f===0?'open':String(f)));
 for(let s=5;s>=0;s--){grid.append(sfEl('div','neckString',STR[s]));for(let f=0;f<=SF_FRETS;f++){const cell=sfEl('div','neckCell'+(f===0?' rootLine':''));cell.style.setProperty('--sw',(2.6-s*.36).toFixed(2)+'px');
  const a=A[s]===f,b=B[s]===f,name=sfPc(T[s]+f),other=sfSide==='From'?b&&!a:a&&!b;
  const btn=sfEl('button','sfFret'+(a||b?' dot':'')+(a?' sfA':'')+(b?' sfB':'')+(other?' sfOther':''),a||b?name:'');btn.type='button';btn.dataset.s=s;btn.dataset.f=f;
  btn.setAttribute('aria-label',STR[s]+' string, '+(f?'fret '+f:'open')+', '+name+(a?', start':'')+(b?', end':''));btn.title=btn.getAttribute('aria-label');btn.addEventListener('click',()=>sfTap(s,f));cell.append(btn);grid.append(cell)}}
 grid.append(sfEl('div'));for(let f=0;f<=SF_FRETS;f++)grid.append(sfEl('div','neckInlay',[3,5,7,9,15].includes(f)?'●':f===12?'●●':''));shell.append(grid);
 const read=sfEl('p','sfPickRead');const ka=sfEl('span','sfKeyDot sfA'),kb=sfEl('span','sfKeyDot sfB');const ra=sfEl('span',null,'Start: '+sfSideName('From')),rb=sfEl('span',null,'End: '+sfSideName('To'));read.append(ka,ra,kb,rb);
 const acts=sfEl('div','sfPickActs'),act=(t,fn,cls)=>{const b=sfEl('button','btn'+(cls?' '+cls:''),t);b.type='button';b.addEventListener('click',fn);acts.append(b);return b};
 if(sfSide==='From')act('Next: where it ends →',()=>{sfSide='To';sfPickRender()},'sfPickNext');else act('✦ Connect them',()=>sfMake(true),'sfPickGo');
 act('⇄ Swap',()=>{const a=sfDraft.From?null:getTsChord('From'),b=sfDraft.To?null:getTsChord('To'),fa=sfFretsOf('From'),fb=sfFretsOf('To');sfWriteSide('From',fb,b?tsName(b):'');sfWriteSide('To',fa,a?tsName(a):'');sfPickRender();sfMineLine()},'text');
 act('Clear '+(sfSide==='From'?'start':'end'),()=>{sfWriteSide(sfSide,SF_NONE());sfPickRender();sfMineLine()},'text');
 box.append(tabs,help,shell,read,acts);
 const used=[...A,...B].filter(f=>f!=null&&f>0);if(used.length&&shell.scrollWidth>shell.clientWidth+4){const cell=grid.children[1+Math.max(0,Math.min(...used)-2)];if(cell)shell.scrollLeft=Math.max(0,cell.offsetLeft-40)}}
function sfGenre(id){const G=MR.genres||[];return G.find(g=>g.id===id)||null}
function sfPalName(id){return ((MC.palettes.find(x=>x[0]===id)||[,id])[1])}
function sfEl(tag,cls,txt){const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
function sfSay(t){const s=$('sfStatus');if(s)s.textContent=t}

function sfBuild(){
 const tl=$('transLab');if(!tl||$('sfPanel'))return;const intro=tl.querySelector('.studioIntro'),main=tl.querySelector('.studioMain');if(!intro||!main)return;
 // the switch between the two views, right under the page intro
 const bar=sfEl('div','sfViewBar');bar.id='sfViewBar';
 const seg=sfEl('div','segmented sfViewSeg');seg.setAttribute('role','group');seg.setAttribute('aria-label','How much of Fills & connections to show');
 for(const [v,t,s2] of [['simple','Simple','pick a genre'],['detailed','Detailed','every option']]){const b=sfEl('button');b.type='button';b.dataset.sfView=v;const bb=sfEl('b',null,t),sm=sfEl('small',null,s2);b.append(bb,sm);b.addEventListener('click',()=>sfSetView(v,true));seg.append(b)}
 bar.append(seg);intro.after(bar);
 // the Simple panel, first in the main column
 const P=sfEl('section','panel sfPanel');P.id='sfPanel';P.setAttribute('aria-label','Fills by genre');
 P.innerHTML='<div class="sfHead"><div><p class="eyebrow">Simple</p><h2>Fills by genre</h2></div></div>'+
  '<p class="sfLead">Tap a genre and you get a fill in that style. Press ✦ New fill again and you get a different one each time, with new chords, a new key and a new feel.</p>'+
  '<div class="sfGenres" id="sfGenres" role="group" aria-label="Genre"></div>'+
  '<div class="sfOpts" id="sfOpts"></div>'+
  '<div class="sfActs"><button type="button" class="btn primary" id="sfNew">✦ New fill</button><button type="button" class="btn" id="sfPlay">▶ Play</button><button type="button" class="btn" id="sfStop">■ Stop</button><button type="button" class="btn" id="sfKeep" title="Keep this fill in your phrase notebook (below)">☆ Keep it</button><button type="button" class="btn sfToDetail" id="sfToDetail">Every setting behind it →</button></div>'+
  '<div class="sfStory" id="sfStory" aria-live="polite"></div><p class="micro sfStatus" id="sfStatus" aria-live="polite"></p>';
 main.prepend(P);
 $('sfNew').addEventListener('click',()=>sfMake());
 $('sfPlay').addEventListener('click',()=>{if(!ts.events||!ts.events.length){sfMake(true);return}$('tsPlay')?.click()});
 $('sfStop').addEventListener('click',()=>$('tsStop')?.click());
 $('sfKeep').addEventListener('click',sfKeep);
 $('sfToDetail').addEventListener('click',()=>{sfSetView('detailed',true);const c=$('mfComposer');if(c)c.scrollIntoView({behavior:'smooth',block:'start'});$('tsGenerateStatus').textContent=sfLast?'Every setting behind your '+sfLast.genre.name.toLowerCase()+' fill is here. Change anything, then ✦ Generate fill.':'Every setting is here. Simple (top of the page) brings the genres back.'});
 const callout=tl.querySelector('.studioIntro .studioCallout');if(callout)sfCallout={el:callout,detailed:callout.innerHTML};
 sfRender();sfSetView(sfView,false);
}
function sfRender(){
 const gbox=$('sfGenres'),obox=$('sfOpts');if(!gbox||!obox)return;gbox.replaceChildren();obox.replaceChildren();
 const chip=(id,name,sub,title)=>{const b=sfEl('button','mfOpChip sfGenre'+(SF.genre===id?' on':''));b.type='button';b.dataset.genre=id;b.setAttribute('aria-pressed',String(SF.genre===id));if(title)b.title=title;b.append(sfEl('b',null,name),sfEl('small',null,sub));
  b.addEventListener('click',()=>{SF.genre=id;sfSave();sfRender();sfMake()});return b};
 for(const g of MR.genres||[])gbox.append(chip(g.id,g.name,g.sub,g.name+': '+g.why));
 gbox.append(chip('surprise','Surprise me','any genre','A different genre every time'));
 const G=sfGenre(SF.genre);
 // Key
 const field=(lab,el,cls)=>{const l=sfEl('label','field sfField'+(cls?' '+cls:''));l.append(sfEl('span',null,lab),el);return l};
 const ks=document.createElement('select');ks.id='sfKey';
 const og=(label,arr)=>{const g=document.createElement('optgroup');g.label=label;arr.forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;g.append(o)});return g};
 {const o=document.createElement('option');o.value='auto';o.textContent=G?'Usual '+G.name.toLowerCase()+' keys (changes)':'The genre’s usual keys (changes)';ks.append(o)}
 ks.append(og('Major keys',SF_MAJ.map(([pc,n])=>[pc+'|major',n+' major'])),og('Minor keys',SF_MIN.map(([pc,n])=>[pc+'|minor',n+' minor'])));
 ks.value=[...ks.options].some(o=>o.value===SF.key)?SF.key:'auto';ks.addEventListener('change',()=>{SF.key=ks.value;sfSave();sfRender();sfMake()});
 // Scale: the genre's own (varies), then the scales that suit it, then the rest
 const ss=document.createElement('select');ss.id='sfScale';
 {const o=document.createElement('option');o.value='genre';o.textContent=G?'The '+G.name.toLowerCase()+' sound (changes)':'The genre’s own (changes)';ss.append(o)}
 const km=SF.key==='auto'?'':SF.key.split('|')[1],fitsMode=id=>km==='minor'?!['majorPent','majorBlues','major','lydian','mixolydian','bebopMajor','bebopDominant'].includes(id):km==='major'?!['minor','harmonicMinor','melodicMinor','phrygian','phrygianDominant','dorian','locrian'].includes(id)||(G&&['blues','rock','funk'].includes(G.id)&&id==='dorian'):true;
 const suits=G?G.scales.filter(id=>MC.palettes.some(p=>p[0]===id)&&fitsMode(id)):[];
 if(suits.length)ss.append(og('Suits '+(G?G.name.toLowerCase():'it'),suits.map(id=>[id,sfPalName(id)])));
 ss.append(og(suits.length?'Other scales':'Scales',MC.palettes.filter(p=>!suits.includes(p[0])&&p[0]!=='chromatic').map(p=>[p[0],p[1]])));
 ss.value=[...ss.options].some(o=>o.value===SF.scale)?SF.scale:'genre';ss.addEventListener('change',()=>{SF.scale=ss.value;sfSave();sfMake()});
 // How hard / How long: small segmented rows
 const segRow=(lab,id,items,val,fn)=>{const w=sfEl('div','field sfField');w.append(sfEl('span',null,lab));const sg=sfEl('div','segmented sfSeg');sg.id=id;sg.setAttribute('role','group');sg.setAttribute('aria-label',lab);
  for(const [v,t,tip] of items){const b=sfEl('button',v===val?'on':'',t);b.type='button';b.dataset.v=v;b.title=tip;b.setAttribute('aria-pressed',String(v===val));b.addEventListener('click',()=>fn(v));sg.append(b)}w.append(sg);return w};
 const op=sfEl('label','mfOpenQuick sfOpen');const cb=document.createElement('input');cb.type='checkbox';cb.id='sfOpenPos';cb.checked=!!SF.open;const sp=sfEl('span');sp.append(sfEl('b',null,'Open position'),sfEl('small',null,'open chords, frets 0–4, open strings ring'));op.append(cb,sp);
 cb.addEventListener('change',()=>{SF.open=cb.checked;sfSave();sfMake()});
 const chRow=segRow('Chords','sfChords',Object.entries(SF_CHORDS).map(([v,[t,tip]])=>[v,t,tip]),sfMine()?'mine':'new',v=>{if(v==='mine')sfBringMine();SF.chords=v;sfSave();sfRender();sfMake()});
 chRow.classList.add('sfChordsRow');
 if(sfMine()){const line=sfEl('p','micro sfMineLine');line.id='sfMineLine';const pk=sfEl('div','sfPick');pk.id='sfPick';chRow.append(line,pk)}
 if(sfMine()){const o=ks.querySelector('option[value="auto"]');let ki=null;try{ki=tsKeyInfo()}catch(e){}if(o)o.textContent='Same as my chords'+(ki?' ('+roots[ki.key]+' '+ki.mode+')':'')}
 obox.append(chRow,field('Key',ks),field('Scale',ss),
  segRow('How hard','sfLevel',Object.entries(SF_LEVELS).map(([v,[t,tip]])=>[v,t,tip]),SF.level,v=>{SF.level=v;sfSave();sfRender();sfMake()}),
  segRow('How long','sfLength',Object.entries(SF_LEN).map(([v,[t,tip]])=>[v,t,tip]),SF.length,v=>{SF.length=v;sfSave();sfRender();sfMake()}),
  segRow('Notes at once','sfStacks',Object.entries(SF_STACKS).map(([v,[t,tip]])=>[v,t,tip]),sfStacks(),v=>{SF.stacks=v;sfSave();sfRender();mfSyncStacks();sfMake()}),op);
 if(sfMine()){sfMineLine();sfPickRender()}
 if(!sfLast)sfStoryEmpty();
}
function sfStoryEmpty(){const st=$('sfStory');if(!st)return;st.replaceChildren();const G=sfGenre(SF.genre);st.append(sfEl('p','sfHint',SF.genre==='surprise'?'Press ✦ New fill for a fill in any genre.':G?'Press ✦ New fill for a '+G.name.toLowerCase()+' fill: '+G.why+'.':'Tap a genre to hear a fill.'))}
function sfSetView(v,save){sfView=v==='detailed'?'detailed':'simple';const tl=$('transLab');if(!tl)return;tl.classList.toggle('sfSimple',sfView==='simple');
 document.querySelectorAll('#sfViewBar [data-sf-view]').forEach(b=>{const on=b.dataset.sfView===sfView;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))});
 if(sfCallout)sfCallout.el.innerHTML=sfView==='simple'?'<b>How to use it</b><ol><li>Tap a genre.</li><li>▶ Play it, then ✦ New fill for another.</li><li>Pick a key, scale or length if you want.</li><li>My chords: tap where it starts and where it ends.</li><li>Detailed shows every setting behind it.</li></ol>':sfCallout.detailed;
 if(save)try{localStorage.setItem(SF_VIEW,sfView)}catch(e){}}

async function sfMake(play){
 if(!mfReady||sfBusy)return;sfBusy=true;try{stopPlayback()}catch(e){}
 const btn=$('sfNew'),G0=MR.genres||[];const genre=SF.genre==='surprise'?G0[Math.floor(Math.random()*G0.length)]:(sfGenre(SF.genre)||G0[0]);
 if(btn){btn.disabled=true;btn.setAttribute('aria-busy','true')}sfSay('Writing a '+genre.name.toLowerCase()+' fill…');
 try{
  const chords=qPairs.filter(([q])=>!C.BASIC_Q||C.BASIC_Q.has(q)).map(([q])=>({q,label:C.LABELS[q],intervals:C.CHORDS[q].map(d=>mod(C.DEG[d]))}));
  const mine=sfMine();let ends=null,kiMine=null;
  if(mine)sfBringMine();
  if(mine&&(sfDraft.From||sfDraft.To)){sfLast=null;sfStoryEmpty();sfSay('Tap at least one note for the '+(sfDraft.From?'start':'end')+' on the fretboard first.');return}
  if(mine){const A=getTsChord('From'),B=getTsChord('To');if(!validFillEndpoint(A)||!validFillEndpoint(B)){sfLast=null;sfStoryEmpty();sfSay('Set Chord A and Chord B in Detailed first (a grip, a chord or even one note), or pick New each time.');return}
   ends={from:mfEndpoint(A),to:mfEndpoint(B)};if(SF.key==='auto')kiMine=tsKeyInfo()}
  const [kp,km]=kiMine?[kiMine.key,kiMine.mode]:SF.key==='auto'?[null,null]:SF.key.split('|');
  const len=(SF_LEN[SF.length]||SF_LEN.medium)[2],level=SF_LEVELS[SF.level]?SF.level:'medium';
  // the genre's rhythms, techniques and touch stay whatever the level; the level sets tempo, reach, colour and note count
  const levelOver={rhythm:undefined,tech:undefined,art:undefined,palette:undefined,...(level==='easy'?{}:{texture:undefined}),count:len.count,bars:len.bars,...(SF.open?{position:4}:{})};
  const keysOver=SF.open?{major:[0,7,2,9,4],minor:[9,4,2]}:null;
  const all=genre.styles.map(id=>MR.styles.find(s=>s.id===id)).filter(Boolean),fit=km?all.filter(st=>st.keys[km]):all,pool=fit.length?fit:all;
  let chosen=null,result=null;const prev0=sfPrev;
  for(let a=0;a<40;a++){
   if(a%3===0)await new Promise(r=>setTimeout(r,0));
   const styleDef=pool[Math.floor(Math.random()*pool.length)];
   let cand=null;try{cand=MR.drawMusical({ends,stacks:sfStacks(),level,levelOver,styleDef,key:kp==null?null:+kp,keyMode:km||null,keysOver,palette:SF.scale==='genre'?null:SF.scale,open:SF.open?'feature':null,seed:Math.floor(Math.random()*4294967295)+1,chords,grips:mfGrips,getShapes:(r,q)=>sfShapes(r,q,SF.open)})}catch(e){cand=null}
   if(!cand)continue;
   /* something new each time (17 Dec 2026, fills plan S5): in the same genre, the next fill takes another chord move (first 24 tries) and, when the key is left to the genre, another key (first 12) */
   if(sfPrev&&!mine&&sfPrev.genre===genre.id&&(a<24&&cand.story.move===sfPrev.move||a<12&&kp==null&&cand.story.key===sfPrev.key))continue;
   /* the genre's scale may count from a chord's root (Spanish: E Phrygian dominant over F → E in A minor); a scale you pick counts from the key */
   Object.assign(cand.settings,{scaleRoot:SF.scale==='genre'&&cand.settings.scaleRoot||'key',scaleNotes:'strict'},SF.open?{open:'feature',minFret:0,maxFret:4}:{});
   const exact=mine?{exactEnds:true}:{};
   // a scale you chose holds to the last note: land on any note of B in it when the genre's landing note is outside it
   if(SF.scale!=='genre'&&MC.scaleSteps[SF.scale]&&/^iv:/.test(String(cand.settings.target))){const sp=new Set(MC.scaleSteps[SF.scale].map(d=>mod(cand.key+d)));if(!sp.has(mod(cand.to.r+(+String(cand.settings.target).slice(3)))))cand.settings.target='any'}
   /* the push into the next chord (18 Dec 2026, S4): how early the landing may come and how often, per genre */
   const push=SF_PUSH[genre.id];
   const config={...cand.settings,...exact,cellRhythm:genre.id,...(push?{anticipate:push[0],anticipateP:push[1]}:{}),from:mfEndpoint(cand.from),to:mfEndpoint(cand.to),key:cand.key,keyMode:cand.keyMode,tuning:T.slice(),seed:cand.seed,variants:12};
   // most fills open with a lick from the genre's vocabulary (not with My chords, where your own notes start it); the rest roam freely
   // a lick from the genre's vocabulary: opening over chord A, or (15 Dec 2026) closing into chord B, about half and half where both fit
   const usr=SF.scale!=='genre',cnt=+config.count||8,want=!mine&&a<30&&Math.random()<.7,sr=cand.settings.scaleRoot==='A'?cand.from.r:cand.settings.scaleRoot==='B'?cand.to.r:cand.key,vo=want?sfVocab(genre.id,config.from,cand.key,cand.keyMode,cand.settings.palette,usr,cnt,sr):null,vc=want?sfClose(genre.id,config.to,cand.key,cand.keyMode,cand.settings.palette,usr,cnt,sr,config.from):null;
   let voc=vo&&vc?(Math.random()<(genre.id==='pop'?.7:.5)?vo:vc):vo||vc;/* pop leans to its opening hook (21 Dec 2026) */const tgt0=config.target;
   // nor the lick it just used
   if(voc&&sfPrev&&sfPrev.genre===genre.id&&voc.v.n===sfPrev.voc){const alt=[vo,vc].filter(x=>x&&x.v.n!==sfPrev.voc);voc=alt.length?alt[0]:null}
   /* the folk bass run (28 Dec 2026, fills plan S8): folk and country sometimes walk the bass by step into the next chord's root instead of a lick
      (the composer finds the walk; with My chords, harmonics or campanella, or right after one in this genre, it is not tried) */
   const br=SF_BASSRUN[genre.id];let bassTry=false,bassLick=null;
   if(br&&!mine&&a<30&&!['harmonics','campanella','bends','bl','slides','legato','double','movingds','sixths','pedal','octaves'].includes(config.tech)&&!(sfPrev&&sfPrev.genre===genre.id&&[SF_BASSNAME,SF_WALKNAME,SF_BOSSANAME,SF_FUNKNAME,SF_SOULNAME].includes(sfPrev.voc))&&Math.random()<br){bassLick=voc;voc=null;bassTry=true;config.bassRun=true;if(SF_BASSCHROM[genre.id])config.bassChrom=true;if(SF_BASSJAZZ[genre.id])config.bassJazz=true;if(SF_BASSBOSSA[genre.id])config.bassBossa=true;if(SF_BASSFUNK[genre.id])config.bassFunk=true;if(SF_BASSSOUL[genre.id])config.bassSoul=true;config.vocab={name:SF_BASSJAZZ[genre.id]?SF_WALKNAME:SF_BASSBOSSA[genre.id]?SF_BOSSANAME:SF_BASSFUNK[genre.id]?SF_FUNKNAME:SF_BASSSOUL[genre.id]?SF_SOULNAME:SF_BASSNAME,over:config.to.label||'',kind:'close',bass:true}}
   if(voc&&voc.close){config.closeNotes=voc.cells;config.target=voc.target;config.vocab={name:voc.v.n,out:voc.out,over:config.to.label||'',kind:'close'}}
   else if(voc){config.motif=voc.words;config.seedOpen=true;config.vocab={name:voc.v.n,out:voc.out,over:voc.v.on==='key'?'':config.from.label||''}}
   /* the pop hook, twice (21 Dec 2026, fills plan S3): a 2- to 4-note pop hook is stated and then played again, the way a vocal hook
      repeats before it resolves, when the fill has room for both and a landing after; if that will not compose it is tried once */
   /* 27 Dec 2026 (fills plan S8): blues and rock repeat a short lick too. A blues call is said twice before the answer, the way a
      blues line is sung twice (A A B); a rock lick of three notes is played twice, the repeated triplet lick. Less often than pop. */
   const tw=SF_TWICE[genre.id];
   if(voc&&!voc.close&&tw&&voc.v.c.length<=tw.max&&2*voc.v.c.length+2<=10&&Math.random()<tw.p){config.cnt0=config.count;config.count=String(Math.max(+config.count||8,2*voc.v.c.length+2));config.motif=voc.words+' '+voc.words;config.seedRepeat=true;config.vocab.twice=tw.say}
   // a lick never pulls the fill outside the scale: if it only fits by opening the scale, the fill goes without it
   let composed=MC.compose({...config,...(voc?{keepScale:true}:{}),target:String(config.target).replace('col:','iv:')});
   if(voc&&config.seedRepeat&&!composed.variants?.length){config.motif=voc.words;delete config.seedRepeat;delete config.vocab.twice;config.count=config.cnt0;composed=MC.compose({...config,keepScale:true,target:String(config.target).replace('col:','iv:')})}
   delete config.cnt0;
   /* no bass run fits these chords (29 Dec 2026 recheck: country opened with a lick in 10% of fills, from 20–40%, because a run that did not fit
      left the fill with no lick at all): go back to the lick that would have been played; the next line drops it too if it will not compose */
   if(bassTry&&!composed.variants?.length){delete config.bassRun;delete config.bassChrom;delete config.bassJazz;delete config.bassBossa;delete config.bassFunk;delete config.bassSoul;delete config.vocab;voc=bassLick;
    if(voc&&voc.close){config.closeNotes=voc.cells;config.target=voc.target;config.vocab={name:voc.v.n,out:voc.out,over:config.to.label||'',kind:'close'}}
    else if(voc){config.motif=voc.words;config.seedOpen=true;config.vocab={name:voc.v.n,out:voc.out,over:voc.v.on==='key'?'':config.from.label||''}}
    composed=MC.compose({...config,...(voc?{keepScale:true}:{}),target:String(config.target).replace('col:','iv:')})}
   if(voc&&!composed.variants?.length){delete config.motif;delete config.seedRepeat;delete config.seedOpen;delete config.vocab;delete config.closeNotes;config.target=tgt0;composed=MC.compose({...config,target:String(config.target).replace('col:','iv:')})}
   /* Another idea → is not stuck on the lick (23 Dec 2026, fills plan S5): the first idea opens (or lands) with the lick; more ideas over the
      same chords are written without it, and with the genre's other kind of lick (opening or closing) where one fits, for Another idea to mix in */
   if(composed.variants.length&&config.vocab){const base={...config};for(const k of ['motif','seedRepeat','seedOpen','vocab','closeNotes','bassRun','bassChrom','bassJazz','bassBossa','bassFunk','bassSoul'])delete base[k];base.target=tgt0;
    const other=voc&&voc.close?vo:vc,extra=[];try{extra.push(MC.compose({...base,variants:8,seed:(+config.seed||1)+7919,target:String(base.target).replace('col:','iv:')}))}catch(e){}
    if(other&&other.v.n!==config.vocab.name){const oc={...base};if(other.close){oc.closeNotes=other.cells;oc.target=other.target;oc.vocab={name:other.v.n,out:other.out,over:config.to.label||'',kind:'close'}}else{oc.motif=other.words;oc.seedOpen=true;oc.vocab={name:other.v.n,out:other.out,over:other.v.on==='key'?'':config.from.label||''}}
     try{extra.push(MC.compose({...oc,keepScale:true,variants:8,seed:(+config.seed||1)+15887,target:String(oc.target).replace('col:','iv:')}))}catch(e){}}
    for(const r of extra)for(const v of (r&&r.variants)||[]){v._alt=1;composed.variants.push(v)}}
   if(composed.variants.length){chosen=cand;result=composed;sfPrev={genre:genre.id,move:cand.story.move,key:cand.story.key,voc:config.vocab?.name||''};break}
  }
  if(!chosen&&SF.open&&kp!=null&&!(km==='minor'?[9,4,2]:[0,7,2,9,4]).includes(+kp)){sfLast=null;sfStoryEmpty();sfSay('Open position needs a key with open chords: C, G, D, A or E major, or A, E or D minor.');return}
  if(!chosen&&mine){sfLast=null;sfStoryEmpty();sfSay('No '+genre.name.toLowerCase()+' fill fits between '+tsName(getTsChord('From'))+' and '+tsName(getTsChord('To'))+(SF.open?' in open position. Try turning Open position off.':' this time. Press ✦ New fill again, or try another genre or scale.'));return}
  if(!chosen){sfLast=null;sfStoryEmpty();sfSay(SF.open?'No open-position '+genre.name.toLowerCase()+' fill fits these settings. Try another key, or turn Open position off.':'No '+genre.name.toLowerCase()+' fill fits these settings this time. Press ✦ New fill again, or try another key or scale.');return}
  triMode=false;try{localStorage.setItem('guitarlab-ts-grips','all')}catch(e){}
  if(!mine)sfKeepMine();if(!mine){sfLoad('From',chosen.from);sfLoad('To',chosen.to)}if(!mine)$('tsKey').value=chosen.keyValue;if(!mine){SF.wrote=sfChordSig();sfSave()}mfSeed=chosen.seed;
  const settings=chosen.settings,keyLaunch=String(settings.launch).startsWith('key:');$('tsStartDeg').value=keyLaunch?settings.launch.slice(4):'auto';
  mfApply({...settings,launch:keyLaunch?'key':settings.launch,bpm:chosen.bpm});$('mfPreset').value='';mfSig='';
  {const c0=chosen,dia=c0.keyMode==='minor'?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11],sig=v=>sfSignature(genre.id,v.events,c0.key,c0.keyMode,dia);const tk=(c0.settings||{}).tech,TM={slides:g=>g==='/'||g==='\\',legato:g=>g==='h'||g==='p',bends:g=>/^b\d/.test(g),bl:g=>/^b\d/.test(g)}[tk];
   result.variants.forEach((v,i)=>{v._sig=sig(v);v._i=i;v._lp=sfRunOn(v.events);v._tm=TM&&!(v.events||[]).some(e=>(e.notes||[]).some(n=>n.role==='melody'&&TM(n.g||'')))?1:0});
   /* nor the exact rhythm just heard (17 Dec 2026): a line with the last fill's rhythm goes behind the others */
   const rhOf=v=>{const b=(v.events||[]).filter(e=>(e.notes||[]).some(n=>n.role!=='bass'&&n.role!=='ghost')).map(e=>e.beat).sort((x,y)=>x-y);return b.slice(1).map((x,i)=>+(x-b[i]).toFixed(2)).join(' ')},same=v=>prev0&&prev0.genre===genre.id&&prev0.rh&&rhOf(v)===prev0.rh?1:0;
   /* nor the same first note (21 Dec 2026, fills plan S5): a line that starts on the very note the last fill started on goes behind the others too */
   const first=v=>{const e=(v.events||[]).filter(e=>(e.notes||[]).some(n=>n.role==='melody')).sort((x,y)=>x.beat-y.beat)[0];const n=e&&e.notes.find(n=>n.role==='melody');return n?n.m:null},sameF=v=>prev0&&prev0.genre===genre.id&&prev0.first!=null&&first(v)===prev0.first?1:0;
   /* a leap wider than a 5th that keeps going the same way goes behind the others (3 Jan 2027 recheck: at Hard rock, folk and dreamy dropped an octave
      just before the landing and stepped on down, 71 59 57); a leap answered the other way, like the funk octave bass, is fine. Before that, a line
      without the slide, hammer-on or bend the fill is named for goes behind the lines that have it (same recheck: an Easy rock Slides fill had a bend instead) */
   result.variants.sort((a,b)=>(a._alt||0)-(b._alt||0)||a._tm-b._tm||a._lp-b._lp||same(a)+sameF(a)-same(b)-sameF(b)||b._sig-a._sig||a._i-b._i);
   /* Another idea → then steps to the most different line each time, not the next one with a similar score (23 Dec 2026, fills plan S5) */
   result.variants=mfSpreadIdeas(result.variants);if(sfPrev){sfPrev.rh=rhOf(result.variants[0]);sfPrev.first=first(result.variants[0])}}
  result.variants.forEach(v=>{v.summary.randomLevel=level;v.summary.genreTag=genre.name+' · '+SF_LEVELS[level][0]});generateMusicalPhrase(1,result,true);
  sfLast={genre,chosen,surprise:SF.genre==='surprise'};sfStory();sfMadeSig=mfSig;
  sfSay(mine?'Another idea → under the tab gives more. ✦ New fill writes a new one between your chords.':'Another idea → under the tab gives more over these chords. ✦ New fill starts somewhere new.');
  if(play)setTimeout(()=>$('tsPlay')?.click(),60);
 }catch(e){console.error('Simple fill:',e);sfSay('That fill could not be finished. Press ✦ New fill to try again.')}
 finally{sfBusy=false;if(btn){btn.disabled=false;btn.removeAttribute('aria-busy')}}
}
// what makes a fill sound like its genre, as a score (only used to put the best example first)
/* Genre vocabulary (14 Dec 2026, fills plan S3): the lick a player of the genre would open with, as a cell the line then develops
   (the composer's seed notes). cell = semitones from chord A's root (on:'A') or from the key's 1 (on:'key'); over = the chord it needs
   (maj = a major 3rd, min = a minor 3rd, dom = major 3rd + ♭7, m7 = maj7, any); chrom = the note outside the scale is the point of it
   (named in the story). Names use bare degrees of chord A (or of the key for on:'key'). */
/* how often folk and country walk the bass into the next chord instead of playing a lick (28 Dec 2026), and how the story names it */
const SF_BASSRUN={folk:.35,country:.3,gospel:.3,blues:.2,jazz:.3,bossa:.3,funk:.4,soul:.6},SF_BASSFUNK={funk:true},SF_BASSSOUL={soul:true},SF_SOULNAME='a soul walk-up, up the chord and by half steps into its root',SF_FUNKNAME='a funk octave bass, root, octave, ♭7 and 5 into its root',SF_BASSCHROM={gospel:true},SF_BASSJAZZ={jazz:true},SF_BASSBOSSA={bossa:true},SF_BOSSANAME='the bossa bass, root and 5th and a step into its root',SF_WALKNAME='a walking bass line, chord tones and a half step into its root',SF_BASSNAME='a bass run, the bass walking by step into its root';
/* which genres say their opening lick twice, how often, for licks of up to how many notes, and how the story puts it */
const SF_TWICE={pop:{p:.8,max:4,say:'played twice like a sung hook before the line lands'},blues:{p:.4,max:3,say:'said twice, the way a blues line is sung twice before the answer'},rock:{p:.35,max:3,say:'played twice, the repeated rock lick, before the line lands'}};
const SF_VOCAB={
 blues:[{n:'the blues curl, the ♭3 slipping up to the 3',c:[3,4,7],over:'maj',chrom:1},{n:'a 4 → ♭5 → 5 walk',c:[5,6,7],chrom:1},{n:'the 1 → ♭7 → 5 turnaround tail',c:[12,10,7]},{n:'a ♭7 → 5 → ♭3 call',c:[10,7,3],chrom:1},{n:'the repeated-note call, the 1 said three times, then down through ♭7 to 5',c:[12,12,12,10,7]}],
 rock:[{n:'a pentatonic box run, 1 → ♭7 → 5 → 4',c:[12,10,7,5]},{n:'a ♭3 → 4 → 5 climb',c:[3,5,7]},{n:'a 5 → ♭7 → 1 lift',c:[7,10,12]},{n:'a major-pentatonic fall, 6 → 5 → 3',c:[9,7,4],over:'maj'},{n:'a 5 → 6 → 1 climb',c:[7,9,12],over:'maj'}],
 funk:[{n:'a Mixolydian cell, 5 → ♭7 → 1',c:[7,10,12],over:'dom'},{n:'a Dorian cell, ♭3 → 4 → 6',c:[3,5,9],over:'min'},{n:'a ♭7 → 1 → 5 snap',c:[10,12,7]},{n:'a 3 → 5 → 6 stab',c:[4,7,9],over:'maj'},{n:'a 1 → ♭3 → 4 stab',c:[0,3,5],over:'min'}],
 /* + one each for the genres that had three (25 Dec 2026, fills plan S8): soul the Stax slide-up, neo-soul a 7 → 9 rise, folk the walk-down, country a banjo roll, pop a rising hook, dreamy a 7 → 9 → 3 shimmer */
 soul:[{n:'the 6 → 5 sigh into the 3',c:[9,7,4],over:'maj'},{n:'a Stax slide-up, ♭3 → 3 → 5',c:[3,4,7],over:'maj',chrom:1},{n:'the 2 leaning up into the 3',c:[2,4,7],over:'maj'},{n:'a 4 → ♭3 → 1 sigh',c:[5,3,0],over:'min'}],
 neosoul:[{n:'a 9 → 1 → 5 fall',c:[14,12,7]},{n:'a 7 → 9 rise onto the 5',c:[11,14,19],over:'m7'},{n:'a 5 → 6 → 9 line',c:[7,9,14],over:'maj'},{n:'the 11 settling, 4 → ♭3 → 1',c:[5,3,0],over:'min'}],
 gospel:[{n:'the gospel run, 6 → 5 → 3 → 1',c:[9,7,4,0],over:'maj'},{n:'the ♭3 → 3 crush',c:[3,4,0],over:'maj',chrom:1},{n:'a 5 → 4 → ♭3 → 1 run',c:[7,5,3,0],over:'min'},{n:'a walk-up by half steps, 3 → 4 → ♯4 → 5',c:[4,5,6,7],over:'maj',chrom:1}],
 jazz:[{n:'an enclosure of the 3, 4 → ♭3 → 3',c:[5,3,4],over:'maj',chrom:1},{n:'an arpeggio from the 3 up to the 9',c:[4,7,11,14],over:'m7'},{n:'an arpeggio from the 3 up to the 9',c:[4,7,10,14],over:'dom'},{n:'an arpeggio from the ♭3 up to the 9',c:[3,7,10,14],over:'min'},{n:'an arpeggio from the 3, 3 → 5 → ♭7',c:[4,7,10],over:'dom'},{n:'an arpeggio from the 3, 3 → 5 → 7',c:[4,7,11],over:'m7'},{n:'an arpeggio from the ♭3, ♭3 → 5 → ♭7',c:[3,7,10],over:'min'},{n:'a bebop line down from the 1, 1 → 7 → ♭7 → 6 → 5, the 7 passing between the 1 and the ♭7',c:[12,11,10,9,7],over:'dom',chrom:1},{n:'a minor-key bebop line down from the 1, 1 → 7 → ♭7 → ♭6 → 5, the 7 passing between the 1 and the ♭7',c:[12,11,10,8,7],over:'dom',mode:'minor',chrom:1},{n:'a bebop line down from the 1, 1 → 7 → 6 → ♭6 → 5, the ♭6 passing between the 6 and the 5',c:[12,11,9,8,7],over:'maj',chrom:1},{n:'a bebop line down through the 3, 4 → 3 → ♭3 → 2 → 1, the 3 passing between the 4 and the ♭3',c:[5,4,3,2,0],over:'min',chrom:1}],
 bossa:[{n:'a chromatic approach from below, 7 → 1 → 3',c:[-1,0,4],over:'maj',chrom:1},{n:'a 6 → 5 → 9 colour line',c:[9,7,14],over:'maj'},{n:'a 9 → ♭3 → 5 colour line',c:[14,15,19],over:'min'},{n:'a 9 → 1 → 6 → 5 line',c:[14,12,9,7],over:'maj'}],
 folk:[{n:'a 1 → 2 → 3 walk',c:[0,2,4],over:'maj'},{n:'a 3 → 2 → 1 walk-down',c:[4,2,0],over:'maj'},{n:'a 5 → 6 → 5 neighbour',c:[7,9,7],over:'maj'},{n:'a 1 → 2 → ♭3 walk',c:[0,2,3],over:'min'}],
 country:[{n:'a 3 → 5 → 6 → 5 twang',c:[4,7,9,7],over:'maj'},{n:'a banjo roll, 5 → 1 → 3',c:[7,12,16],over:'maj'},{n:'a G-run style walk, 2 → ♭3 → 3',c:[2,3,4],over:'maj',chrom:1},{n:'a 6 → 5 → 3 sigh',c:[9,7,4],over:'maj'}],
 pop:[{n:'a singable hook, 5 → 6 → 5 → 3',c:[7,9,7,4],over:'maj'},{n:'a rising hook, 1 → 2 → 3 → 5',c:[0,2,4,7],over:'maj'},{n:'a 3 → 2 → 1 hook',c:[4,2,0],over:'maj'},{n:'a ♭3 → 4 → 5 hook',c:[3,5,7],over:'min'}],
 dreamy:[{n:'a falling 9 → 7 → 5',c:[14,11,7],over:'m7'},{n:'a falling 9 → 1 → 5',c:[14,12,7]},{n:'a 7 → 9 → 3 shimmer',c:[11,14,16],over:'m7'},{n:'a 5 → 9 → 3 ring',c:[7,14,16],over:'maj'}],
 cinematic:[{n:'the ♭6 → 5 sigh',c:[8,7,3],over:'min'},{n:'a minor swell, 1 → ♭3 → 5',c:[0,3,7],over:'min'},{n:'the key’s ♭6 → 5 sigh',c:[8,7],on:'key',mode:'minor'},{n:'a rising swell, 1 → 3 → 5',c:[0,4,7],over:'maj'},{n:'a 5 → 3 → 1 fall',c:[7,4,0],over:'maj'}],
 spanish:[{n:'the Phrygian ♭2 → 1',c:[1,0],on:'key'},{n:'a 4 → ♭3 → ♭2 → 1 descent',c:[5,3,1,0],on:'key'},{n:'the harmonic-minor 7 → 1',c:[11,12],on:'key',mode:'minor',chrom:1},{n:'the Andalusian line 1 → ♭7 → ♭6 → 5',c:[12,10,8,7],on:'key',mode:'minor'},{n:'the flamenco 3 → ♭2 → 1 fall, a step and a half',c:[4,1,0],over:'maj'},{n:'a flamenco turn, 3 → 4 → 3 → ♭2 → 1',c:[4,5,4,1,0],over:'maj'},{n:'the 5 → ♭6 → 5 lament',c:[7,8,7],over:'min'}]
};
/* Closing licks (15 Dec 2026, fills plan S3): how a player of the genre lands on the next chord. cell = semitones from chord B's root (or the key's 1
   for on:'key'), the last one the landing note (a note of B); over = chord B's quality; names use bare degrees of chord B. */
/* anticipations (18 Dec 2026, fills plan S4): [how early in beats, how often]; bossa lives on them, funk and neo-soul push by a 16th */
const SF_PUSH={bossa:[.5,.6],pop:[.5,.35],soul:[.5,.35],gospel:[.5,.3],funk:[.25,.4],neosoul:[.25,.15],rock:[.5,.1],country:[.5,.08]};
/* + one closing lick each for the genres that had three (25 Dec 2026, fills plan S8) */
const SF_CLOSE={
 blues:[{n:'a blues-scale fall home, ♭5 → 4 → ♭3 → 1',c:[6,5,3,0],chrom:1},{n:'a ♭3 → 3 → 1 curl home',c:[3,4,0],over:'maj',chrom:1},{n:'the blues-scale fall, 4 → ♭3 → 1',c:[5,3,0],chrom:1},{n:'a 5 → ♭7 → 1 climb',c:[-5,-2,0],chrom:1}],
 rock:[{n:'a ♭3 → 4 → 5 climb onto the 5',c:[3,5,7],chrom:1},{n:'a 5 → ♭7 → 1 climb',c:[-5,-2,0],chrom:1},{n:'a pentatonic fall, 4 → ♭3 → 1',c:[5,3,0],chrom:1},{n:'a 6 → 5 → 3 fall onto the 3',c:[9,7,4],over:'maj'}],
 funk:[{n:'a ♭3 → 3 → 1 snap',c:[3,4,0],over:'dom',chrom:1},{n:'a 6 → ♭7 → 1 hit',c:[-3,-2,0],over:'dom'},{n:'a 4 → ♭3 → 1 snap',c:[5,3,0],over:'min'},{n:'a 5 → ♭7 → 1 snap',c:[-5,-2,0],over:'dom'}],
 soul:[{n:'a 5 → 6 → 1 climb home',c:[-5,-3,0],over:'maj'},{n:'the 2 leaning up into the 3',c:[2,4],over:'maj'},{n:'the 6 → 5 → 3 sigh onto the 3',c:[9,7,4],over:'maj'},{n:'a 4 → ♭3 → 1 sigh home',c:[5,3,0],over:'min'}],
 neosoul:[{n:'an enclosure of the 1, 7 → 2 → 1',c:[-1,2,0]},{n:'the 9 settling onto the 1',c:[14,12]},{n:'a 4 → 3 lean onto the 3',c:[5,4],over:'maj'},{n:'a 6 → 5 → ♭3 fall',c:[9,7,3],over:'min'}],
 gospel:[{n:'the gospel run home, 6 → 5 → 3 → 1',c:[9,7,4,0],over:'maj'},{n:'the ♭3 → 3 → 1 crush home',c:[3,4,0],over:'maj',chrom:1},{n:'a 5 → 4 → ♭3 → 1 run home',c:[7,5,3,0],over:'min'},{n:'a walk-up by half steps into the 1, 6 → ♭7 → 7 → 1',c:[-3,-2,-1,0],over:'maj',chrom:1},{n:'a half-step walk-up into the 3, 2 → ♭3 → 3',c:[2,3,4],over:'maj',chrom:1},{n:'a walk-up into the 1, ♭6 → ♭7 → 7 → 1',c:[-4,-2,-1,0],over:'min',chrom:1}],
 jazz:[{n:'an enclosure of the 3, 4 → ♭3 → 3',c:[5,3,4],over:'maj',chrom:1},{n:'an enclosure of the 1, 2 → 7 → 1',c:[2,-1,0],chrom:1},{n:'an enclosure of the ♭3, 4 → 2 → ♭3',c:[5,2,3],over:'min'},{n:'a 5 → 4 → 3 fall onto the 3',c:[7,5,4],over:'maj'},{n:'a bebop slide into the 1, 2 → ♭2 → 1',c:[2,1,0],over:'maj',chrom:1},{n:'a bebop line down onto the 3, 6 → ♭6 → 5 → 4 → 3, the ♭6 passing between the 6 and the 5',c:[9,8,7,5,4],over:'maj',chrom:1}],
 bossa:[{n:'a 9 → 7 → 6 → 5 fall onto the 5',c:[14,11,9,7],over:'m7'},{n:'a 2 → ♯2 → 3 creep into the 3',c:[2,3,4],over:'maj',chrom:1},{n:'the 6 settling onto the 5',c:[9,7],over:'maj'},{n:'the 9 settling onto the 1',c:[14,12]}],
 folk:[{n:'a 2 → 3 hammer onto the 3',c:[2,4],over:'maj'},{n:'a 3 → 2 → 1 walk home',c:[4,2,0],over:'maj'},{n:'a 5 → 6 → 7 → 1 walk up',c:[-5,-3,-1,0],over:'maj'},{n:'a ♭3 → 2 → 1 walk home',c:[3,2,0],over:'min'}],
 country:[{n:'a roll down home, 5 → 3 → 1',c:[7,4,0],over:'maj'},{n:'a G-run ending, ♭3 → 3 → 5 → 1',c:[3,4,7,0],over:'maj',chrom:1},{n:'a 6 → 5 → 3 sigh onto the 3',c:[9,7,4],over:'maj'},{n:'a 5 → 6 → 1 climb home',c:[-5,-3,0],over:'maj'}],
 pop:[{n:'a 1 → 2 → 3 lift onto the 3',c:[0,2,4],over:'maj'},{n:'a 3 → 2 → 1 resolution',c:[4,2,0],over:'maj'},{n:'a 4 → 3 sigh onto the 3',c:[5,4],over:'maj'},{n:'a 4 → ♭3 → 1 resolution',c:[5,3,0],over:'min'}],
 dreamy:[{n:'the 9 settling onto the 3',c:[14,16],over:'maj'},{n:'a falling 9 → 7 → 5',c:[14,11,7],over:'m7'},{n:'the 6 settling onto the 5',c:[9,7],over:'maj'},{n:'the 9 settling onto the 1',c:[14,12]}],
 cinematic:[{n:'a ♭6 → ♭7 → 1 rise home',c:[-4,-2,0],over:'min'},{n:'the ♭6 → 5 sigh onto the 5',c:[8,7],over:'min'},{n:'a ♭3 → 2 → 1 fall',c:[3,2,0],over:'min'},{n:'a 4 → 3 sigh onto the 3',c:[5,4],over:'maj'}],
 spanish:[{n:'the Phrygian ♭2 → 1 landing',c:[1,0]},{n:'a 4 → ♭3 → ♭2 → 1 descent',c:[5,3,1,0]},{n:'the harmonic-minor 7 → 1 into the key',c:[11,12],on:'key',mode:'minor',chrom:1},{n:'the Andalusian line 1 → ♭7 → ♭6 → 5',c:[12,10,8,7],on:'key',mode:'minor'},{n:'the flamenco 3 → ♭2 → 1 fall, a step and a half',c:[4,1,0],over:'maj'}]
};
/* a closing lick that fits chord B, the key and the scale: {close:true, v, cells (semitones from B's root, landing last), target ('iv:' from B's root), out} */
/* a chromatic lick note never rubs a half step against a chord's root, 3rd or 7th (16 Dec 2026: the harmonic-minor 7 against an m7 chord's ♭7, A♯ over an A chord).
   Opening licks: chord A; closing licks: chords A and B (their notes before the landing still sound over A). A half step off the 5th stays (the blues ♭6 → 6 into the next chord). */
/* 19 Dec 2026 (bebop lines, fills plan S3): a chromatic note a half step from the note before it and the note after it, on the way
   between them, is a passing tone (1 → 7 → ♭7 over a 7 chord), not a rub: both of its neighbours are in the lick. */
function sfRub(abs,scale,...chs){const core=new Set(chs.filter(Boolean).flatMap(A=>(A.pcs||[]).filter(p=>[0,3,4,10,11].includes(mod(p-A.r))).map(p=>mod(p))));const pass=i=>i>0&&i+1<abs.length&&Math.abs(abs[i-1]-abs[i])===1&&Math.abs(abs[i+1]-abs[i])===1&&abs[i-1]!==abs[i+1];return abs.some((p,i)=>!scale.has(mod(p))&&!pass(i)&&[p-1,p+1].some(q=>core.has(mod(q))&&(i+1>=abs.length||mod(q)!==mod(abs[i+1]))))}
function sfClose(gid,B,key,mode,palette,userScale,count,root,A){
 const list=SF_CLOSE[gid];if(!list||!B)return null;
 const bp=new Set((B.pcs||[]).map(p=>mod(p))),pcs=new Set([...bp].map(p=>mod(p-B.r))),maj=pcs.has(4),min=pcs.has(3)&&!pcs.has(4);
 const fits=v=>{if(v.mode&&v.mode!==mode)return false;if(v.on==='key')return true;return !v.over||v.over==='any'||(v.over==='maj'&&maj)||(v.over==='min'&&min)||(v.over==='dom'&&maj&&pcs.has(10))||(v.over==='m7'&&maj&&pcs.has(11))};
 const steps=MC.scaleSteps,scale=new Set(((steps[palette]||steps[mode]||steps.major)).map(d=>mod((steps[palette]&&root!=null?root:key)+d)));
 const ok=list.filter(v=>fits(v)&&v.c.length+2<=count).map(v=>{const base=v.on==='key'?key:B.r,abs=v.c.map(x=>base+x),land=mod(abs.at(-1));
   if(!bp.has(land)||!scale.has(land))return null;
   // the landing note is in the scale; a note outside it only as a real chromatic step (a half step into the next note of the lick)
   const outI=abs.slice(0,-1).map((p,i)=>scale.has(mod(p))?-1:i).filter(i=>i>=0),out=outI.map(i=>abs[i]);if(out.length&&(!v.chrom||userScale||outI.some(i=>Math.abs(abs[i+1]-abs[i])!==1)||sfRub(abs,scale,A,B)))return null;
   // "home" only when chord B is the key's own 1 chord (15 Dec 2026 recheck: "lands on G with the gospel run home" over a 5 chord said too much)
   const name=mod(B.r-key)===0?v.n:v.n.replace(/ home\b/,'');
   return{close:true,v:{...v,n:name},cells:abs.map(p=>p-B.r),target:'iv:'+mod(land-B.r),out:out.map(p=>mod(p))}}).filter(Boolean);
 return ok.length?ok[Math.floor(Math.random()*ok.length)]:null}
/* the cell as seed-note words for the composer (3 2 1, b3, 1'), keeping its exact up/down shape; null when it does not fit */
function sfVocab(gid,A,key,mode,palette,userScale,count,root){
 const list=SF_VOCAB[gid];if(!list||!A)return null;
 const pcs=new Set((A.pcs||[]).map(p=>mod(p-A.r))),maj=pcs.has(4),min=pcs.has(3)&&!pcs.has(4),fits=v=>{if(v.mode&&v.mode!==mode)return false;if(v.on==='key')return true;
  return !v.over||v.over==='any'||(v.over==='maj'&&maj)||(v.over==='min'&&min)||(v.over==='dom'&&maj&&pcs.has(10))||(v.over==='m7'&&maj&&pcs.has(11))};
 const steps=MC.scaleSteps,scale=new Set(((steps[palette]||steps[mode]||steps.major)).map(d=>mod((steps[palette]&&root!=null?root:key)+d)));
 const ok=list.filter(v=>fits(v)&&v.c.length+2<=count).map(v=>{const base=v.on==='key'?key:A.r,abs=v.c.map(x=>base+x);
   const out=abs.filter(p=>!scale.has(mod(p)));if(out.length&&(!v.chrom||userScale||sfRub(abs,scale,A)))return null;
   /* a lick counted from the key still has to suit chord A (26 Dec 2026 recheck: the Andalusian line 1 → ♭7 → ♭6 → 5 opened over E♭maj7 in D minor and ended on A, a tritone from E♭): it ends on a note of A, and starts on one or a step above or below the next lick note */
   if(v.on==='key'){const ap=new Set((A.pcs||[]).map(mod));if(!ap.has(mod(abs.at(-1)))||!ap.has(mod(abs[0]))&&Math.abs(abs[1]-abs[0])>2)return null}
   // words: a plain degree in the key's own scale, else ♭/♯ of the major scale's degree; then octave marks so every step keeps its size
   const mj=steps.major,md=steps[mode]||mj,word=off=>{for(let d=1;d<=7;d++)if(mod(md[d-1])===off)return{w:''+d,iv:md[d-1]};for(let d=1;d<=7;d++){if(mod(mj[d-1]-1)===off)return{w:'b'+d,iv:mj[d-1]-1};if(mod(mj[d-1]+1)===off)return{w:'#'+d,iv:mj[d-1]+1}}return null};
   const W=abs.map(p=>word(mod(p-key)));if(W.some(x=>!x))return null;
   for(const o0 of [0,12]){const oct=abs.map((p,i)=>(p-abs[0])-(W[i].iv-W[0].iv)+o0);if(oct.every(o=>o===0||o===12))return{v,words:W.map((x,i)=>x.w+(oct[i]?"'":'')).join(' '),out:out.map(p=>mod(p))}}
   return null}).filter(Boolean);
 return ok.length?ok[Math.floor(Math.random()*ok.length)]:null}
function sfRunOn(events){const ps=(events||[]).map(e=>(e.notes||[]).find(n=>n.role==='melody')).filter(Boolean).map(n=>n.m);
 return ps.slice(2).some((p,i)=>{const d=ps[i+1]-ps[i],d2=p-ps[i+1];return Math.abs(d)>7&&d2!==0&&Math.sign(d2)===Math.sign(d)})?1:0}
function sfSignature(g,events,key,mode,dia){const mel=events.map(e=>(e.notes||[]).find(n=>n.role==='melody')).filter(Boolean),iv=n=>mod(n.m-key),has=f=>mel.some(f);
 const bend=has(n=>n.g&&n.g[0]==='b'),ds=events.some(e=>(e.notes||[]).filter(n=>n.role!=='bass').length>=2),bass=events.some(e=>(e.notes||[]).some(n=>n.role==='bass')),opens=mel.filter(n=>n.f===0).length,
  legato=has(n=>n.g&&/^[hp\/\\]$/.test(n.g)),outside=has(n=>!dia.includes(iv(n))),blue=has(n=>(mode==='minor'?[6,10]:[3,10]).includes(iv(n))),short=events.filter(e=>e.duration<=.3).length>=events.length/2;
 const genreScore=({blues:2*bend+blue,rock:2*bend+blue*.5,funk:short+ds,soul:ds+legato,neosoul:ds+legato,gospel:ds+legato,jazz:outside+legato*.5,bossa:bass+(outside?.3:0),folk:(opens>=2)+bass,country:(opens>=1)+bend*.6+legato*.5,pop:legato,dreamy:(opens>=1)+ds*.5,cinematic:has(n=>iv(n)===8)+bass*.5,spanish:2*has(n=>iv(n)===1)+legato*.5})[g]||0;
 if(sfStacks()==='genre')return genreScore;
 /* single-note lines (6 Dec 2026): an interesting line goes first: several different notes, changes of direction, a step and a leap, a slide / hammer-on / bend, more than one note length */
 const ps=mel.map(n=>n.m),dirs=ps.slice(1).map((p,i)=>Math.sign(p-ps[i])).filter(Boolean),turns=dirs.slice(1).filter((d,i)=>d!==dirs[i]).length,ivs=ps.slice(1).map((p,i)=>Math.abs(p-ps[i]));
 const lens=new Set(events.map(e=>Math.round((e.duration||0)*8))).size,interest=Math.min(1,new Set(ps.map(p=>p%12)).size/5)+Math.min(1,turns/2)+(ivs.some(x=>x>0&&x<=2)&&ivs.some(x=>x>=3)?.6:0)+(legato||bend?.6:0)+(lens>=2?.4:0)-(ps.length>=3&&ivs.filter(x=>x===0).length>ps.length/2?1:0);
 return genreScore+interest}
function sfKeep(){if(!ts.events||!ts.events.length){sfSay('Make a fill first, then ☆ Keep it.');return}const nm=$('mfPhraseName'),btn=$('tsSavePhrase');if(!btn){sfSay('The phrase notebook is not available here.');return}
 const L=sfLast&&sfLast.chosen.story,name=L?(sfLast.genre.name+' in '+L.key+': '+L.from+' → '+L.to):'';const had=nm?nm.value:'';if(nm&&!had.trim()&&name)nm.value=name;btn.click();if(nm&&!had.trim())nm.value='';
 sfSay('Kept in your phrase notebook below'+(name?' as “'+name+'”':'')+'. It stays in this browser and in your backups.')}
/* the story follows the idea on screen (23 Dec 2026): after Another idea → or ← Previous over the same chords and settings, it is written again
   for that idea (its lick or none, its rhythm, bends and flicks, its notes outside the scale) */
let sfMadeSig=null;
document.addEventListener('click',e=>{if(!e.target.closest||!e.target.closest('#mfResultNext,#mfResultPrev,#tsPrev,#tsGenerate'))return;setTimeout(()=>{try{if(sfLast&&sfMadeSig&&mfSig===sfMadeSig)sfStory()}catch(err){}},0)});
function sfStory(){
 const st=$('sfStory');if(!st||!sfLast)return;st.replaceChildren();const {genre,chosen}=sfLast,s=chosen.settings,story=chosen.story||{};
 const tech=(MC.techniques.find(t=>t.id===s.tech)||{}).name||'',rh=((MC.rhythms.find(r=>r[0]===s.rhythm)||[,''])[1]).split(' · ')[0];
 const notes=mfCurrent&&mfCurrent.scaleNotes,sc=mfCurrent&&mfCurrent.scaleName?mfCurrent.scaleName+(notes&&notes.length?' ('+[].concat(notes).join(' ')+')':''):s.palette==='chord'?'chord tones only':s.palette&&s.palette!=='auto'?sfPalName(s.palette).toLowerCase():'the notes of the key';
 /* honest about notes outside the scale (7 Dec 2026): a chromatic walk-up or a jazz passing note is named, not hidden */
 let outside='';try{const cf=(mfCurrent&&mfCurrent.config)||{},st=MC.scaleSteps&&MC.scaleSteps[cf.palette];if(st&&notes&&notes.length){const root=cf.scaleRootPc??cf.key,inS=new Set(st.map(d=>mod(root+d))),out=[...new Set((ts.events||[]).flatMap(e=>(e.notes||[]).filter(n=>n.role!=='bass').map(n=>mod(n.m))).filter(pc=>!inS.has(pc)))];
  if(out.length){const sp=pc=>{try{return MR.spellIn(pc,cf.key,cf.keyMode)}catch(e){return roots[pc]}};outside=', with chromatic passing note'+(out.length>1?'s ':' ')+out.map(sp).join(' ')}}}catch(e){}
 const head=sfEl('p','sfStoryHead');head.append(sfEl('b',null,(sfLast.surprise?'Surprise · ':'')+genre.name+' in '+story.key+': '+story.from+' → '+story.to));
 /* the rhythm cell that comes back, in plain words (13 Dec 2026, S2): long-short-short, and the breath before the answer */
 let vocTxt='';try{const vb=mfCurrent&&mfCurrent.config&&mfCurrent.config.vocab;if(vb&&vb.name)vocTxt=vb.kind==='close'?'lands '+(vb.over?'on '+vb.over+' ':'')+'with '+vb.name:'opens '+(vb.over?'over '+vb.over+' ':'')+'with '+vb.name+(vb.twice?', '+(typeof vb.twice==='string'?vb.twice:'played twice like a sung hook before the line lands'):'')}catch(e){}
 let cellTxt='',cellBase='';try{const cl=mfCurrent&&mfCurrent.cell;if(cl&&cl.length){const mx=Math.max(...cl),mn=Math.min(...cl);cellBase=cl.map(v=>v===mx?'long':v===mn?'short':'medium').join('-')+', repeated'+(mfCurrent.cellBreath?', with a breath before the answer':'')}}catch(e){}
 /* the pedal-steel arrival, named (20 Dec 2026) */
 try{const ps=(ts.events||[]).find(e=>e.pedalSteel);if(ps){const h=ps.notes.find(n=>/^b/.test(n.g||''));cellTxt=[cellTxt,'with a pedal-steel bend ('+(h?h.f+'b'+(h.f+(+h.g.slice(1)||1)):'a bend')+' in the tab: '+(typeof ps.pedalSteel==='string'?ps.pedalSteel:'one string bends into a chord note')+' on the next string, the steel-guitar sound)'].filter(Boolean).join(', ')}}catch(e){}
 /* neo-soul flicks, named (20 Dec 2026) */
 try{const fl=(ts.events||[]).flatMap(e=>e.notes||[]).filter(n=>n.g==='fl');if(fl.length)cellTxt=[cellTxt,'with '+(fl.length===1?'a hammer-on pull-off flick':fl.length+' hammer-on pull-off flicks')+' ('+fl.map(n=>n.f+'h'+n.tf+'p'+n.f).join(', ')+' in the tab: a quick hammer up to the next scale note and straight back, the neo-soul way of decorating a held note)'].filter(Boolean).join(', ')}catch(e){}
 try{const gh=(ts.events||[]).filter(e=>e.section==='ghost').length;if(gh)cellTxt=[cellTxt,'with '+(gh===1?'a ghost note':gh+' ghost notes')+' (x in the tab: a muted scratch a 16th before a note, so the 16ths keep moving)'].filter(Boolean).join(', ')}catch(e){}
 /* the push, in plain words (18 Dec 2026) */
 try{const pu=mfCurrent&&mfCurrent.pushed;if(pu)cellTxt=[cellTxt,'landing '+(pu<.3?'a 16th':'an 8th')+' early, pushed into the next chord'].filter(Boolean).join(', ')}catch(e){}
 /* the idea, named first in plain words (24 Dec 2026, fills plan S7): the shape of the line and the rhythm that repeats; "B" in a shape's
    description means the chord the fill goes to, so it is said that way here (a chord can be called B) */
 let ideaTxt='';try{const cf=(mfCurrent&&mfCurrent.config)||{},fm=MC.forms.find(f=>f.name===(mfCurrent&&mfCurrent.form))||MC.forms.find(f=>f.id===cf.form&&f.id!=='auto');
  const toB=t=>String(t||'').replace(/\bB\b/g,'the next chord');if(fm&&fm.id!=='auto')ideaTxt='The idea: '+toB(fm.name)+'. '+toB(fm.description).replace(/\.?$/,'.')+(cellBase?' Rhythm: '+cellBase+'.':'')}catch(e){}
 const idea=ideaTxt?sfEl('p','sfStoryIdea',ideaTxt):null;
 const line=sfEl('p','sfStoryLine',[story.move+', '+story.why,'Scale: '+sc+outside,[vocTxt,String(tech).replace(/\bB\b/g,'the next chord'),rh,cellTxt].filter(Boolean).join(', '),chosen.bpm+' BPM'+(story.artist&&!/own/i.test(story.artist)?', after '+story.artist:'')].filter(Boolean).join(' · '));
 const why=sfEl('p','sfStoryWhy',genre.name+': '+genre.why+'.');
 st.append(...[head,idea,line,why].filter(Boolean))}
// ↺ Reset also puts the Simple choices back (the view you are in stays)
{const R=window.GuitarLabResets&&window.GuitarLabResets.transLab;if(R&&typeof R.fn==='function'){const f0=R.fn;R.fn=function(){const out=f0.apply(this,arguments);SF={...SF_DEF};sfSave();sfLast=null;sfRender();return out}}}
sfBuild();
window.GuitarLabSimpleFills={ends:()=>{try{return JSON.parse(JSON.stringify({from:mfEndpoint(getTsChord('From')),to:mfEndpoint(getTsChord('To'))}))}catch(e){return null}},events:()=>JSON.parse(JSON.stringify(ts.events||[])),current:()=>mfCurrent&&JSON.parse(JSON.stringify(mfCurrent)),make:sfMake,view:v=>{if(v)sfSetView(v,true);return sfView},state:()=>({...SF}),last:()=>sfLast&&{genre:sfLast.genre.id,story:sfLast.chosen.story,settings:{...sfLast.chosen.settings},bpm:sfLast.chosen.bpm}};
