/* ---------- Simple view (3 Dec 2026): pick a genre, get a fill ----------
   Maddie: a simpler Fills & connections with genres (blues, rock …) whose fills come from that genre's vocabulary, endless
   new ones, a few options (key, scale) — and the full detailed page one tap away. The Simple view writes its choices into the
   detailed form (so Detailed always shows every setting behind the last fill) and composes with the same engine.
   Settings live in guitarlab-fill-simple-v1 and guitarlab-fill-view (settings, not saved work). Runs inside legacy-4's module. */
const SF_KEY='guitarlab-fill-simple-v1',SF_VIEW='guitarlab-fill-view';
const SF_DEF={genre:'blues',key:'auto',scale:'genre',level:'medium',length:'medium',open:false,stacks:'single'};
/* Notes at once (6 Dec 2026, Maddie: too many double-stops; he likes single-note lines). Single-note lines is the default; Randomize all in Detailed follows it too. */
const SF_STACKS={single:['Single notes','one note at a time: no double-stops (fingerpicked genres keep their thumb bass)'],few:['A few double-stops','mostly single notes, now and then two at once'],genre:['As the genre plays','double-stops wherever the genre uses them']};
function sfStacks(){return SF_STACKS[SF.stacks]?SF.stacks:'single'}
const SF_LEN={short:['Short','3–6 notes',{count:[3,6],bars:[1,1]}],medium:['Medium','6–10 notes',{count:[6,10],bars:[1,2]}],long:['Long','10–16 notes',{count:[10,16],bars:[2,3]}]};
const SF_LEVELS={easy:['Easy','slower, simple chords'],medium:['Medium','more notes and colour chords'],hard:['Hard','faster, wider, more colour']};
const SF_MAJ=[[0,'C'],[7,'G'],[2,'D'],[9,'A'],[4,'E'],[11,'B'],[5,'F'],[10,'B♭'],[3,'E♭'],[8,'A♭'],[1,'D♭'],[6,'F♯']];
const SF_MIN=[[9,'A'],[4,'E'],[11,'B'],[6,'F♯'],[1,'C♯'],[2,'D'],[7,'G'],[0,'C'],[5,'F'],[10,'B♭'],[3,'E♭'],[8,'G♯']];
let SF={...SF_DEF},sfView='simple',sfBusy=false,sfLast=null,sfCallout=null;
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
 obox.append(field('Key',ks),field('Scale',ss),
  segRow('How hard','sfLevel',Object.entries(SF_LEVELS).map(([v,[t,tip]])=>[v,t,tip]),SF.level,v=>{SF.level=v;sfSave();sfRender();sfMake()}),
  segRow('How long','sfLength',Object.entries(SF_LEN).map(([v,[t,tip]])=>[v,t,tip]),SF.length,v=>{SF.length=v;sfSave();sfRender();sfMake()}),
  segRow('Notes at once','sfStacks',Object.entries(SF_STACKS).map(([v,[t,tip]])=>[v,t,tip]),sfStacks(),v=>{SF.stacks=v;sfSave();sfRender();mfSyncStacks();sfMake()}),op);
 if(!sfLast)sfStoryEmpty();
}
function sfStoryEmpty(){const st=$('sfStory');if(!st)return;st.replaceChildren();const G=sfGenre(SF.genre);st.append(sfEl('p','sfHint',SF.genre==='surprise'?'Press ✦ New fill for a fill in any genre.':G?'Press ✦ New fill for a '+G.name.toLowerCase()+' fill: '+G.why+'.':'Tap a genre to hear a fill.'))}
function sfSetView(v,save){sfView=v==='detailed'?'detailed':'simple';const tl=$('transLab');if(!tl)return;tl.classList.toggle('sfSimple',sfView==='simple');
 document.querySelectorAll('#sfViewBar [data-sf-view]').forEach(b=>{const on=b.dataset.sfView===sfView;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))});
 if(sfCallout)sfCallout.el.innerHTML=sfView==='simple'?'<b>How to use it</b><ol><li>Tap a genre.</li><li>▶ Play it, then ✦ New fill for another.</li><li>Pick a key, scale or length if you want.</li><li>Detailed shows every setting behind it.</li></ol>':sfCallout.detailed;
 if(save)try{localStorage.setItem(SF_VIEW,sfView)}catch(e){}}

async function sfMake(play){
 if(!mfReady||sfBusy)return;sfBusy=true;try{stopPlayback()}catch(e){}
 const btn=$('sfNew'),G0=MR.genres||[];const genre=SF.genre==='surprise'?G0[Math.floor(Math.random()*G0.length)]:(sfGenre(SF.genre)||G0[0]);
 if(btn){btn.disabled=true;btn.setAttribute('aria-busy','true')}sfSay('Writing a '+genre.name.toLowerCase()+' fill…');
 try{
  const chords=qPairs.filter(([q])=>!C.BASIC_Q||C.BASIC_Q.has(q)).map(([q])=>({q,label:C.LABELS[q],intervals:C.CHORDS[q].map(d=>mod(C.DEG[d]))}));
  const [kp,km]=SF.key==='auto'?[null,null]:SF.key.split('|');
  const len=(SF_LEN[SF.length]||SF_LEN.medium)[2],level=SF_LEVELS[SF.level]?SF.level:'medium';
  // the genre's rhythms, techniques and touch stay whatever the level; the level sets tempo, reach, colour and note count
  const levelOver={rhythm:undefined,tech:undefined,art:undefined,palette:undefined,...(level==='easy'?{}:{texture:undefined}),count:len.count,bars:len.bars,...(SF.open?{position:4}:{})};
  const keysOver=SF.open?{major:[0,7,2,9,4],minor:[9,4,2]}:null;
  const all=genre.styles.map(id=>MR.styles.find(s=>s.id===id)).filter(Boolean),fit=km?all.filter(st=>st.keys[km]):all,pool=fit.length?fit:all;
  let chosen=null,result=null;
  for(let a=0;a<40;a++){
   if(a%3===0)await new Promise(r=>setTimeout(r,0));
   const styleDef=pool[Math.floor(Math.random()*pool.length)];
   let cand=null;try{cand=MR.drawMusical({stacks:sfStacks(),level,levelOver,styleDef,key:kp==null?null:+kp,keyMode:km||null,keysOver,palette:SF.scale==='genre'?null:SF.scale,open:SF.open?'feature':null,seed:Math.floor(Math.random()*4294967295)+1,chords,grips:mfGrips,getShapes:(r,q)=>sfShapes(r,q,SF.open)})}catch(e){cand=null}
   if(!cand)continue;
   Object.assign(cand.settings,{scaleRoot:'key',scaleNotes:'strict'},SF.open?{open:'feature',minFret:0,maxFret:4}:{});
   // a scale you chose holds to the last note: land on any note of B in it when the genre's landing note is outside it
   if(SF.scale!=='genre'&&MC.scaleSteps[SF.scale]&&/^iv:/.test(String(cand.settings.target))){const sp=new Set(MC.scaleSteps[SF.scale].map(d=>mod(cand.key+d)));if(!sp.has(mod(cand.to.r+(+String(cand.settings.target).slice(3)))))cand.settings.target='any'}
   const config={...cand.settings,from:mfEndpoint(cand.from),to:mfEndpoint(cand.to),key:cand.key,keyMode:cand.keyMode,tuning:T.slice(),seed:cand.seed,variants:12};
   const composed=MC.compose({...config,target:String(config.target).replace('col:','iv:')});
   if(composed.variants.length){chosen=cand;result=composed;break}
  }
  if(!chosen&&SF.open&&kp!=null&&!(km==='minor'?[9,4,2]:[0,7,2,9,4]).includes(+kp)){sfLast=null;sfStoryEmpty();sfSay('Open position needs a key with open chords: C, G, D, A or E major, or A, E or D minor.');return}
  if(!chosen){sfLast=null;sfStoryEmpty();sfSay(SF.open?'No open-position '+genre.name.toLowerCase()+' fill fits these settings. Try another key, or turn Open position off.':'No '+genre.name.toLowerCase()+' fill fits these settings this time. Press ✦ New fill again, or try another key or scale.');return}
  triMode=false;try{localStorage.setItem('guitarlab-ts-grips','all')}catch(e){}
  sfLoad('From',chosen.from);sfLoad('To',chosen.to);$('tsKey').value=chosen.keyValue;mfSeed=chosen.seed;
  const settings=chosen.settings,keyLaunch=String(settings.launch).startsWith('key:');$('tsStartDeg').value=keyLaunch?settings.launch.slice(4):'auto';
  mfApply({...settings,launch:keyLaunch?'key':settings.launch,bpm:chosen.bpm});$('mfPreset').value='';mfSig='';
  {const c0=chosen,dia=c0.keyMode==='minor'?[0,2,3,5,7,8,10]:[0,2,4,5,7,9,11],sig=v=>sfSignature(genre.id,v.events,c0.key,c0.keyMode,dia);result.variants.forEach((v,i)=>{v._sig=sig(v);v._i=i});result.variants.sort((a,b)=>b._sig-a._sig||a._i-b._i)}
  result.variants.forEach(v=>{v.summary.randomLevel=level;v.summary.genreTag=genre.name+' · '+SF_LEVELS[level][0]});generateMusicalPhrase(1,result,true);
  sfLast={genre,chosen,surprise:SF.genre==='surprise'};sfStory();
  sfSay('Another idea → under the tab gives more over these chords. ✦ New fill starts somewhere new.');
  if(play)setTimeout(()=>$('tsPlay')?.click(),60);
 }catch(e){console.error('Simple fill:',e);sfSay('That fill could not be finished. Press ✦ New fill to try again.')}
 finally{sfBusy=false;if(btn){btn.disabled=false;btn.removeAttribute('aria-busy')}}
}
// what makes a fill sound like its genre, as a score (only used to put the best example first)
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
function sfStory(){
 const st=$('sfStory');if(!st||!sfLast)return;st.replaceChildren();const {genre,chosen}=sfLast,s=chosen.settings,story=chosen.story||{};
 const tech=(MC.techniques.find(t=>t.id===s.tech)||{}).name||'',rh=((MC.rhythms.find(r=>r[0]===s.rhythm)||[,''])[1]).split(' · ')[0];
 const notes=mfCurrent&&mfCurrent.scaleNotes,sc=mfCurrent&&mfCurrent.scaleName?mfCurrent.scaleName+(notes&&notes.length?' ('+[].concat(notes).join(' ')+')':''):s.palette==='chord'?'chord tones only':s.palette&&s.palette!=='auto'?sfPalName(s.palette).toLowerCase():'the notes of the key';
 const head=sfEl('p','sfStoryHead');head.append(sfEl('b',null,(sfLast.surprise?'Surprise · ':'')+genre.name+' in '+story.key+': '+story.from+' → '+story.to));
 const line=sfEl('p','sfStoryLine',[story.move+', '+story.why,'Scale: '+sc,[tech,rh].filter(Boolean).join(', '),chosen.bpm+' BPM'+(story.artist&&!/own/i.test(story.artist)?', after '+story.artist:'')].filter(Boolean).join(' · '));
 const why=sfEl('p','sfStoryWhy',genre.name+': '+genre.why+'.');
 st.append(head,line,why)}
// ↺ Reset also puts the Simple choices back (the view you are in stays)
{const R=window.GuitarLabResets&&window.GuitarLabResets.transLab;if(R&&typeof R.fn==='function'){const f0=R.fn;R.fn=function(){const out=f0.apply(this,arguments);SF={...SF_DEF};sfSave();sfLast=null;sfRender();return out}}}
sfBuild();
window.GuitarLabSimpleFills={events:()=>JSON.parse(JSON.stringify(ts.events||[])),current:()=>mfCurrent&&JSON.parse(JSON.stringify(mfCurrent)),make:sfMake,view:v=>{if(v)sfSetView(v,true);return sfView},state:()=>({...SF}),last:()=>sfLast&&{genre:sfLast.genre.id,story:sfLast.chosen.story,settings:{...sfLast.chosen.settings},bpm:sfLast.chosen.bpm}};
