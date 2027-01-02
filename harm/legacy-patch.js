/* ---------- modes: Dorian, Phrygian, Lydian and Mixolydian ride on the minor or major logic with their own scale ---------- */
const HZ_SCALES={major:[0,2,4,5,7,9,11],minor:[0,2,3,5,7,8,10],dorian:[0,2,3,5,7,9,10],phrygian:[0,1,3,5,7,8,10],lydian:[0,2,4,6,7,9,11],mixolydian:[0,2,4,5,7,9,10]};
function hzFam(m){return ['minor','dorian','phrygian'].includes(m)?'minor':'major'}
function hzModal(){const e=document.getElementById('hzMode');return e&&HZ_SCALES[e.value]?e.value:'major'}
function hzScale(mode){const m=hzModal();return (m===mode||hzFam(m)===mode)?HZ_SCALES[m]:(HZ_SCALES[mode]||HZ_SCALES.major)}
function hzKP(K,mode){return hzScale(mode).map(x=>mod(K+x))}
function hzKinds(mode){const m=hzModal();if(m==='major'||m==='minor'||!(m===mode||hzFam(m)===mode))return hzFam(mode)==='minor'?['min','hd','maj','min','min','maj','maj']:['maj','min','min','maj','dom','min','hd'];const sc=hzScale(mode);
 return sc.map((x,i)=>{const t=mod(sc[(i+2)%7]-x),f=mod(sc[(i+4)%7]-x);if(f===6)return 'hd';if(f!==7)return 'maj';return t===4?(i===4&&hzFam(m)==='major'&&mod(sc[(i+6)%7]-x)===10?'dom':'maj'):'min'})}
function hzKey(){const v=hzModal();return {K:+$('hzKey').value,mode:hzFam(v),modal:v}}
window.GuitarLabHzScale=(K,mode)=>hzKP(K,mode);
/* ---------- every-note arrangement (uses window.GuitarLabArrange) ---------- */
function hzArrTex(){if(!hz.arr){let v=null;try{v=localStorage.getItem('guitarlab-hz-arr')}catch(e){}const A=window.GuitarLabArrange;hz.arr=A&&v&&A.TEXN[v]?v:'smart'}return hz.arr}
// A tied group sounds on its first written string until release, even if a
// later written head uses another position. Keep explicit voice/technique choices.
function hzTieNotes(notes,src,opt){if(hzVoice()!=='top'||$('hzPos').value!=='any')return notes;let out=notes;
 const plain=n=>Object.keys(hzVX(n)).every(k=>['acc','stac','pm','ghost','swell'].includes(k));
 for(let a=0;a<src.length;a++){let b=a;while(Number.isFinite(src[a].m)&&b+1<src.length&&hzConn(src[b])==='tie'&&src[b+1].m===src[a].m)b++;
  const s=src[a].s,f=src[a].m-T[s],group=notes.slice(a,b+1);
  if(b>a&&Number.isInteger(s)&&s>=0&&s<6&&Number.isInteger(f)&&f>=0&&f<=20&&group.every((n,k)=>!n.special&&!opt.voiceLocks?.[a+k]&&(n.melS==null||n.melS===s)&&plain(src[a+k]))){
   if(out===notes)out=notes.slice();for(let j=a;j<=b;j++)out[j]={...notes[j],fix:notes[j].fix||[],melS:s};
  }a=b;
 }return out}
function hzArrange(opt){const A=window.GuitarLabArrange,tex=hzArrTex();opt.arr=null;
 const classic=()=>{opt.slots.forEach(s=>{s.shapes=null;if(s.alts&&s.alts.length)s.v=s.alts[Math.min(s.vi||0,s.alts.length-1)]})};
 if(!A||tex==='classic'||!opt.slots.length){classic();return}
 if(opt.saved&&opt.savedArr===tex&&opt.slots.every(s=>s.savedShapes&&s.savedShapes.length)){opt.slots.forEach(s=>{s.shapes=s.savedShapes.map(x=>({...x,held:x.held||[]}));if(s.sel==null||s.sel>=s.shapes.length)s.sel=0;s.v=s.shapes[0]});let ni=0;opt.slots.forEach(s=>s.shapes.forEach(x=>x.ni=ni++));opt.arr={saved:true,alts:[]};hzApplyNotesOnly(opt);return}
 const {K,mode}=hzKey(),notes=[],segOf=[],src=[];const holds=tex==='smart'&&Array.isArray(opt.holdStarts)?new Set(opt.holdStarts):null;opt.segs.forEach((seg,i)=>seg.notes.forEach((n,k)=>{const xx=n.x||{},sp=xx.dead||xx.perc?{s:n.s,f:n.f,kind:'dead'}:xx.harm?{s:n.s,f:n.f,kind:'harm'}:null;notes.push({m:n.m,len:n.len,gap:n.gap||0,st:!!n.st||!!xx.pm,special:sp});src.push(n);segOf.push({i,k,carry:k===0&&i>0&&holds?.has(seg.start)&&hzSameChordBass(opt.slots[i-1].ch,opt.slots[i].ch)})}));{const tmA=hzTiming(),ring=[];src.forEach((n,j)=>{const ti=hz.notes.indexOf(n),t=ti>=0?tmA[ti].t:0,own=new Set([n.s,...(n.with||[]).map(e=>e.s)]);for(let r=ring.length-1;r>=0;r--)if(ring[r].end<=t+1e-6||own.has(ring[r].s))ring.splice(r,1);
  // Written sustains and same-string articulations keep their physical string;
  // otherwise hzCreation can double them with a generated melody elsewhere.
  const physical=n.ring>n.len&&!(n.x&&(n.x.dead||n.x.perc||n.x.harm))||n.x&&n.x.grace||['h','sl','ss'].includes(hzConn(n))||['h','sl','ss'].includes(hzConn(src[j-1]));
  const fix=[...(n.with||[]).filter(e=>e.s!=null&&e.f!=null).map(e=>({s:e.s,f:e.f,m:e.m})),...ring.map(r=>({s:r.s,f:r.f,m:r.m,ring:true}))];if((fix.length||physical)&&n.s!=null){notes[j].fix=fix;notes[j].melS=n.s}(n.with||[]).forEach(e=>ring.push({s:e.s,f:e.f,m:e.m,end:t+(e.len||n.len)}));if(n.ring>n.len&&!(n.x&&(n.x.dead||n.x.perc||n.x.harm)))ring.push({s:n.s,f:n.f,m:n.m,end:t+n.ring})})}
 notes.forEach((x,j)=>{const p=src[j-1];if(p){const c=hzConn(p);x.legIn=['h','sl','ss'].includes(c)||(c==='tie'&&p.m!==src[j].m);x.tieIn=c==='tie'&&p.m===src[j].m;x.sameStr=['h','sl','ss'].includes(c)}});
 const pos=({any:null,low:[0,5],mid:[4,9],high:[7,12],top:[10,17]})[$('hzPos').value]||null;let res=null;
 try{const tied=hzTieNotes(notes,src,opt),run=ns=>A.arrange({notes:ns,segOf,slots:opt.slots.map(s=>({r:s.ch.r,q:s.ch.q,b:opt.pedal!=null?undefined:s.ch.b})),K,mode,texture:tex,pos,open:!!($('hzOpen')&&$('hzOpen').checked),pedal:opt.pedal,locks:opt.locks||{},voice:hzVoice(),voiceLocks:opt.voiceLocks||{},style:hz.style,tuning:T.slice(),closeBass:!opt.edited&&!opt.saved&&!hzOpenEnd()&&['major','minor'].includes(hzModal())});
  res=run(tied);if(tied!==notes){const missed=r=>Object.entries(opt.locks||{}).filter(([i,key])=>r?.shapes?.[i]?.key?.split('<')[0]!==key).length,prior=run(notes);
   const wrong=prior&&tied.some((n,i)=>n!==notes[i]&&prior.shapes[i]?.mel!==n.melS);
   if(prior&&(!res||missed(prior)<missed(res)||!wrong&&missed(prior)===missed(res)))res=prior}
 }catch(e){console.warn('Arrangement failed',e);res=null}
 if(!res){classic();return}opt.arr=res;opt.melodyOnGrip=true;let ni=0;opt.slots.forEach((s,i)=>{s.shapes=opt.segs[i].notes.map(()=>({...res.shapes[ni],ni:ni++}));if(s.sel==null||s.sel>=s.shapes.length)s.sel=0;s.v=s.shapes[0]});hzApplyNotesOnly(opt)}
/* Explicit accompaniment space; written notes and other chosen grips stay put. */
function hzNotesOnlyBase(s){return s&&Array.isArray(s.frets)&&s.frets.length===6&&s.frets.every(f=>f==null||Number.isFinite(f)&&f>=0)&&Number.isInteger(s.mel)&&s.mel>=0&&s.mel<6&&s.frets[s.mel]!=null}
function hzApplyNotesOnly(opt){if(!opt.notesOnly||typeof opt.notesOnly!=='object'||Array.isArray(opt.notesOnly)||!Object.keys(opt.notesOnly).length)return;const A=window.GuitarLabArrange,own=hzCreation('mel'),tm=hzTiming(),tuning=own.tuning.map(n=>n+own.capo),written=own.notes.slice().sort((a,b)=>b.t-a.t);
 opt.slots.forEach((s,i)=>{if(!s.shapes)return;s.shapes=s.shapes.map((shape,k)=>{const ni=opt.segs[i].start+k;if(!hzNotesOnlyBase(opt.notesOnly[ni]))return shape;const n=hz.notes[ni],t=tm[ni].t,xx=n.x||{},seen=new Set([n.s]),fix=[];
   for(const e of written){if(e.t>t+1e-6||seen.has(e.s))continue;seen.add(e.s);if(e.t+e.d<=t+1e-6)continue;fix.push({s:e.s,f:e.f,ring:e.t<t-1e-6})}
   const special=xx.dead||xx.perc?{s:n.s,f:n.f,kind:'dead'}:xx.harm?{s:n.s,f:n.f,kind:'harm'}:null;
   const bare=A.notesOnlyShape({...n,fix,special},s.ch,tuning);if(!bare)return shape;
   if(!shape.notesOnly)opt.notesOnly[ni]=JSON.parse(JSON.stringify(shape));return {...bare,ni}});s.v=s.shapes[0]})}
function hzSetNotesOnly(enabled,indices){const opt=curOpt(),selected=indices||hzSelNotes().map(n=>hz.notes.indexOf(n));
 if(!selected.length){hzSay('Select the notes in the melody timeline first.');return false}if(!opt){hzSay('Harmonize the line first.');return false}hzEnsure(opt);
 if(!opt.slots.every(s=>s.shapes)){hzSay('Choose Smart mix or another every-note arrangement first.');return false}
 const targets=opt.slots.flatMap((s,i)=>s.shapes.map((shape,k)=>({s,k,shape,ni:opt.segs[i].start+k}))).filter(x=>selected.includes(x.ni));
 const changed=targets.filter(x=>enabled?!hzNotesOnlyBase(opt.notesOnly?.[x.ni]):!!hzNotesOnlyBase(opt.notesOnly?.[x.ni]));if(!changed.length){hzSay(enabled?'Those notes already have no added chords.':'Those notes already use their chosen chords.');return false}
 if(enabled&&changed.some(({ni})=>{const n=hz.notes[ni];return !Number.isInteger(n.s)||n.s<0||n.s>5||!Number.isFinite(n.f)||n.f<0||(n.with||[]).some(e=>!Number.isInteger(e.s)||e.s<0||e.s>5||!Number.isFinite(e.f)||e.f<0)})){hzSay('Place the selected written notes on guitar strings first. Your line is kept.');return false}
 hzSnapshot(null,null,true);stopAll();opt.notesOnly=opt.notesOnly||{};
 changed.forEach(({s,k,shape,ni})=>{if(enabled)opt.notesOnly[ni]=JSON.parse(JSON.stringify(shape));else{s.shapes[k]={...opt.notesOnly[ni],ni};delete opt.notesOnly[ni];s.v=s.shapes[0]}});
 if(enabled)hzApplyNotesOnly(opt);if(!Object.keys(opt.notesOnly).length)delete opt.notesOnly;opt.edited=true;hzRender();hzRenderMel();
 hzSay(enabled?'Your written notes stay; added chords release for the selected passage. Undo restores the previous setting.':'The previous chosen chords are restored for the selection.');return true}
function voiceOption(opt,style){opt.arrStyle=style;opt.arr=null;opt.slots.forEach(s=>{s.shapes=null});opt.arrDirty=true}
function hzEnsure(opt){if(opt&&opt.arrDirty){opt.arrDirty=false;voiceOptionClassic(opt,opt.arrStyle||hz.style);hzArrange(opt)}}
const HZKINDS={full:['full chord','full chords'],triad:['triad','triads'],open:['open triad','open triads'],shell:['shell','shells'],dyad:['3rd or 6th','3rds and 6ths'],frag:['fragment','fragments'],bass:['bass + melody shape','bass + melody shapes'],held:['held chord (only the melody moves)','held chords (only the melody moves)'],yours:['shape exactly as you wrote it','shapes exactly as you wrote them'],fill:['shape built around your notes','shapes built around your notes'],single:['single note','single notes'],pedal:['shape over the pedal','shapes over the pedal']};
function hzArrWhy(opt){const cnt={};let n=0,pass=0,bare=0;opt.slots.forEach(s=>(s.shapes||[]).forEach(x=>{cnt[x.kind]=(cnt[x.kind]||0)+1;n++;if(x.passing)pass++;if(x.notesOnly)bare++}));if(!n)return '';
 const parts=Object.entries(cnt).sort((a,b)=>b[1]-a[1]).map(([k,c])=>`${c} ${(HZKINDS[k]||[k,k])[c===1?0:1]}`);
 return `Every melody note has its own shape: ${parts.join(', ')}.${pass?` ${pass===1?'One passing note gets':pass+' passing notes get'} a passing chord of ${pass===1?'its':'their'} own.`:''}${bare?` You chose written notes only for ${bare===1?'one note':bare+' notes'}; added chords release there.`:' The shapes are picked to keep your hand moving as little as possible.'}`}
function hzArrRow(){const A=window.GuitarLabArrange,w=el('div','hzArr');if(!A)return w;const cur=hzArrTex();
 const head=el('div','hzArrHead');head.append(el('span','hzArrLab','How to play it'),el('span','hzArrDesc',A.TEXN[cur]?A.TEXN[cur].desc:''));w.append(head);
 const chips=el('div','hzArrChips');chips.setAttribute('role','radiogroup');chips.setAttribute('aria-label','How to play it');
 A.TEX.forEach(t=>{const b=btn(t.name,'hzArrChip'+(t.id===cur?' on':''),()=>{if(hz.arr===t.id)return;hz.arr=t.id;try{localStorage.setItem('guitarlab-hz-arr',t.id)}catch(e){}for(const st of HZSTYLES)(hz.opts[st.id]||[]).forEach(o=>{o.locks={};if(!o.arrDirty)hzArrange(o)});hzRender();$('hzStatus').textContent=`${t.name}: ${t.desc}`},t.desc);b.setAttribute('role','radio');b.setAttribute('aria-checked',String(t.id===cur));chips.append(b)});w.append(chips,hzVoiceRow());return w}
function hzShapeStrip(opt,s,i){const {K}=hzKey(),seg=opt.segs[i],w=el('div','hzStrip'),row=el('div','hzShapes'+(s.shapes.length===1?' one':''));
 const early = hzSlotAnticipation(opt, i);
 const approaches=new Map(hzChromaticApproaches(opt,i).map(a=>[a.index,a]));
 const description = (shape, index) => hzShapeDescription(shape, approaches.get(seg.start+index)||(index === seg.notes.length - 1 ? early : null));
 s.shapes.forEach((sh,k)=>{const n=seg.notes[k];const b=btn('','hzShape'+(k===s.sel?' on':'')+(sh.kind==='held'?' held':'')+(sh.kind==='single'?' single':''),()=>{s.sel=k;hz.selSlot=i;hzRender();hzPlayShape(sh,n)},`Melody ${DN(n.m-K)}: ${description(sh,k)}`);b.dataset.ni=sh.ni;
  b.append(window.glChordBox(sh.frets,{top:sh.mel,titles:hzDotTitles(sh.frets,sh.mel,sh.ch||s.ch)}),el('small','',`${hzNoteLetter(n.m)} · ${DN(n.m-K)}`+(sh.chName?` · ${sh.chName}`:'')));row.append(b)});w.append(row);
 const cur=s.shapes[s.sel]||s.shapes[0];w.append(el('small','hzDesc',description(cur,s.shapes.indexOf(cur))));
 if(!cur.notesOnly&&window.GuitarLabArrange&&window.GuitarLabArrange.VOICES){const vr=el('div','hzVoiceOne');vr.append(el('small','','Melody here:'));const sg=el('div','hzSeg mini');window.GuitarLabArrange.VOICES.forEach(v=>{const on=(cur.kind==='single'?null:cur.voice)===v.id;const b=btn(v.name,'hzSegBtn'+(on?' on':''),()=>{opt.voiceLocks=opt.voiceLocks||{};if(v.id===hzVoice())delete opt.voiceLocks[cur.ni];else opt.voiceLocks[cur.ni]=v.id;if(opt.locks)delete opt.locks[cur.ni];opt.edited=true;hzArrange(opt);hz.selSlot=i;hzRender();const s2=opt.slots[i],sh2=s2&&s2.shapes&&s2.shapes[s2.sel];if(sh2){hzPlayShape(sh2,seg.notes[s2.sel]);if(sh2.voice!==v.id||sh2.kind==='single')$('hzStatus').textContent=`No good shape puts this note ${v.id==='top'?'on top':v.id==='mid'?'in the middle':'on the bottom'} here. ${v.id==='low'?'Try moving the line down an octave.':'Try another texture.'}`}},`Put the melody ${v.id==='top'?'on top':v.id==='mid'?'in the middle':'on the bottom'} for this note`);b.setAttribute('aria-pressed',String(on));sg.append(b)});vr.append(sg);w.append(vr)}
 const alts=opt.arr&&opt.arr.alts?opt.arr.alts[cur.ni]||[]:[];if(cur.notesOnly){const nav=el('div','hzVNav');nav.append(el('span','','Notes only · your pick'),btn('Restore chords','btn small',()=>hzSetNotesOnly(false,[cur.ni])));w.append(nav)}else if(alts.length>1){const ai=Math.max(0,alts.findIndex(a=>a.key===cur.key));const nav=el('div','hzVNav');
  const go=d=>{const a=alts[(ai+d+alts.length)%alts.length];opt.locks=opt.locks||{};opt.locks[cur.ni]=a.key;opt.edited=true;hzArrange(opt);hz.selSlot=i;hzRender();const s2=opt.slots[i],sh2=s2&&s2.shapes&&s2.shapes[s2.sel];if(sh2)hzPlayShape(sh2,seg.notes[s2.sel])};
  nav.append(btn('‹','',()=>go(-1),'Another shape for this note'),el('span','',`shape ${ai+1}/${alts.length}${opt.locks&&opt.locks[cur.ni]?' · your pick':''}`),btn('›','',()=>go(1),'Another shape for this note'));w.append(nav)}
 return w}
async function hzPlayShape(sh,n){stopAll();const ctx=await ready($('hzStatus'));if(!ctx)return;const t=ctx.currentTime+.05,beat=60/+$('hzBpm').value,dur=Math.max(1,(n?n.len:1)*beat);strumAt(sh.frets,t,dur*1.15,.15,x=>x.s!==sh.mel);const x=C.pluck(T[sh.mel]+sh.frets[sh.mel],t+.04,dur,.44);if(x)srcs.push(x)}
function hzStrumShapes(ctx,s,seg,t,beat,token){let tt=t;s.shapes.forEach((sh,k)=>{const n=seg.notes[k];let sus=n.len+(n.gap||0);for(let j=k+1;j<s.shapes.length;j++){if(s.shapes[j].kind==='held')sus+=seg.notes[j].len+(seg.notes[j].gap||0);else break}
  if(sh.kind!=='held')strumAt(sh.frets,tt,Math.max(.5,sus*beat*1.05),.14,x=>x.s!==sh.mel&&!(sh.held||[]).includes(x.s)&&!(n.with||[]).some(e=>e.s===x.s));at(ctx,tt,()=>{if(token==null||token===hz.playToken)hzMarkNote(sh.ni)});tt+=(n.len+(n.gap||0))*beat})}
function hzMarkNote(ni){document.querySelectorAll('#hzRow .hzShape').forEach(b=>b.classList.toggle('playing',+b.dataset.ni===ni))}
function hzTab(opt){if(!opt.slots.length||!opt.slots.every(s=>s.shapes))return hzTabClassic(opt);const {K}=hzKey(),cols=[];let anyHeld=false,prevSh=null,prevN=null;
 if(hz.lead)cols.push({rest:true,len:hz.lead,label:'',deg:'r'});
 opt.slots.forEach((s,i)=>{opt.segs[i].notes.forEach((n,k)=>{const sh=s.shapes[k];if(sh.held&&sh.held.length)anyHeld=true;let pre='',tied=false;if(prevN&&prevSh){const pc=hzConn(prevN);if(pc==='tie'&&prevN.m===n.m)tied=true;else if(['h','sl','ss'].includes(pc)&&prevSh.mel===sh.mel){const a=prevSh.frets[prevSh.mel],b=sh.frets[sh.mel];pre=pc==='h'?(b>a?'h':b<a?'p':''):(b>a?'/':b<a?'\\':'')}}if(!pre&&!tied&&n.slin)pre=n.slin==='b'?'/':'\\';const post=(n.vib?'~':'')+(n.slout?(n.slout==='d'?'\\':'/'):'');
  cols.push({sh,n,len:n.len,label:k===0?slotName(s,opt):(sh.chName?`(${sh.chName})`:''),deg:(n.x&&(n.x.dead||n.x.perc)?'x':DN(n.m-K))+(n.acc?'>':'')+(n.st?'.':''),pre,tied,post,bend:n.bend||0,fx:hzFx(n)});if(n.gap)cols.push({rest:true,len:n.gap,label:'',deg:'r'});prevSh=sh;prevN=n})});
 const cell=(c,st)=>{if(c.rest)return '-';const sh=c.sh,f=sh.frets[st];if(f==null)return '-';if(st===sh.mel){if(c.tied)return `(${f})`;if(c.n&&sh.mel===c.n.s&&f===c.n.f&&(c.n.x||c.n.bend))return c.pre+hzFretLabel(c.n)+c.post;return c.pre+(c.bend>=1?`${f-Math.floor(c.bend)}b${f}`:f)+c.post}return sh.held&&sh.held.includes(st)?`(${f})`:String(f)};
 const w=c=>Math.max(c.rest?2:4,Math.round(c.len*4),c.label.length+1,c.deg.length+2,...[0,1,2,3,4,5].map(st=>cell(c,st).length+2));const lines=[];lines.push('   '+cols.map(c=>c.label.padEnd(w(c))).join(''));
 if(cols.some(c=>c.fx))lines.push('   '+cols.map(c=>(c.fx||'').slice(0,Math.max(0,w(c)-1)).padEnd(w(c))).join(''));
 for(let st=5;st>=0;st--)lines.push((st===5&&hzStdTuning()?'e':hzStrLab(st)).padEnd(2)+'|'+cols.map(c=>('-'+cell(c,st)).padEnd(w(c),'-')).join('')+'|');
 lines.push('   '+cols.map(c=>(' '+c.deg).padEnd(w(c))).join(''));const keys=[];if(anyHeld)keys.push('(5) = keep holding that note');if(cols.some(c=>c.pre==='h'||c.pre==='p'))keys.push('h/p = hammer-on / pull-off');if(cols.some(c=>/[\/\\]/.test(c.pre+c.post)))keys.push('/ \\ = slide');if(cols.some(c=>c.post&&c.post.includes('~')))keys.push('~ = vibrato');if(cols.some(c=>c.bend))keys.push('7b9 = bend from 7 up to 9');if(cols.some(c=>c.n&&c.n.x&&(c.n.x.dead||c.n.x.perc)))keys.push('x = muted');if(cols.some(c=>c.n&&c.n.x&&c.n.x.harm))keys.push('<12> = harmonic');if(!hzStdTuning())lines.unshift(`Tuning: ${hzTuning().name}${hzTuning().capo?` · capo ${hzTuning().capo}`:''}`,'');if(cols.some(c=>c.rest))keys.push('r = rest');if(keys.length)lines.push('',keys.join(' · '));return lines.join('\n')}
window.GuitarLabHzDebug=()=>({hz,opt:curOpt(),compute:hzCompute,ensure:hzEnsure,sel:x=>hzSelectSet(x),del:x=>hzDeleteNotes(x),timing:()=>hzTiming(),probe:(style,i)=>{const segs=hzSegments();dpRun(style,segs,new Map());const L=HZ_CC.v[i];return L.slice(0,14).map(c=>C.chordName(c.ch.r,c.ch.q)+(c.ch.b!=null?'/'+C.ROOTS[c.ch.b]:'')+' '+c.w.toFixed(2)+' '+c.d)},trans:(a,b,style)=>{const {K,mode}=hzKey();return hzTransX(a,b,K,mode,style)}});

/* ---------- melody editor: rests, ties, legato, short notes, accents ---------- */
const LENS=[[.25,'¼ beat'],[1/3,'⅓ beat (triplet)'],[.5,'½ beat'],[2/3,'⅔ beat (triplet)'],[.75,'¾ beat'],[1,'1 beat'],[1.5,'1½ beats'],[2,'2 beats'],[2.5,'2½ beats'],[3,'3 beats'],[4,'4 beats'],[6,'6 beats'],[8,'8 beats']];
const hzNear=(a,b)=>Math.abs(a-b)<1e-6;
function hzLenLabel(l){for(const [v,t] of [[.25,'¼'],[1/3,'⅓'],[.5,'½'],[2/3,'⅔'],[.75,'¾'],[1.5,'1½'],[2.5,'2½'],[4/3,'1⅓']])if(hzNear(l,v))return t;return String(+l.toFixed(2))}
function hzLenTxt(l){const t3=l*3;if(hzNear(t3,Math.round(t3))&&!hzNear(l,Math.round(l*2)/2))return `${Math.round(t3)}/3`;return String(+l.toFixed(3))}
function hzLenNum(t){if(String(t).includes('/')){const [a,b]=String(t).split('/').map(Number);return b?a/b:NaN}return +t}
function parseLine(txt){const {K}=hzKey();const out=[];let prev,lead=0;
 for(const tok of String(txt).trim().split(/[\s|]+/).filter(Boolean)){
  const rm=tok.match(/^[rR](?::(\d*\.?\d+(?:\/\d+)?))?$/);if(rm){const len=rm[1]?hzLenNum(rm[1]):1;if(!(len>0)||len>16)return {error:`Couldn't read the rest “${tok}”. Use r, r:2 or r:1/2.`};if(out.length)out.at(-1).gap=(out.at(-1).gap||0)+len;else lead+=len;continue}
  const mm=tok.match(/^([b♭#♯]?)(\d{1,2})(['’]*)(,*)((?:\+[b♭#♯]?\d{1,2}['’]*,*)*)(?::(\d*\.?\d+(?:\/\d+)?))?([-~!>/]*)$/);if(!mm)return {error:`Couldn't read “${tok}”. Use degrees like 3, b3, #4, 8, :2 for length, r for a rest, - to tie, ~ for legato, ! for short, > for accent.`};
  const n=+mm[2];if(n<1||n>14)return {error:`Degree ${n} is out of range (1–14).`};let semi=MAJ[(n-1)%7]+12*Math.floor((n-1)/7)+(/[b♭]/.test(mm[1])?-1:/[#♯]/.test(mm[1])?1:0);let m=nearOct(tonicBase(K)+mod(semi),prev);if(n>=8&&prev===undefined)m=tonicBase(K)+semi;m+=12*mm[3].length-12*mm[4].length;m=Math.max(48,Math.min(86,m));
  const len=mm[6]?hzLenNum(mm[6]):1;if(!(len>0))return {error:`Couldn't read the length in “${tok}”.`};const fl=mm[7]||'';const note={m,len:Math.max(.25,Math.min(16,len)),chord:false};
  if(mm[5]){const ex=[];for(const xt of mm[5].split('+').filter(Boolean)){const xm=xt.match(/^([b♭#♯]?)(\d{1,2})(['’]*)(,*)$/);const dn=+xm[2];if(dn<1||dn>14)return {error:`Degree ${dn} is out of range (1–14).`};const sx=MAJ[(dn-1)%7]+(/[b♭]/.test(xm[1])?-1:/[#♯]/.test(xm[1])?1:0);let p=m-mod(m-(tonicBase(K)+sx));if(p===m)p-=12;p+=12*xm[3].length-12*xm[4].length;if(p!==m&&p>=40&&p<=88&&!ex.some(e=>e.m===p))ex.push({m:p,len:note.len})}if(ex.length)note.with=ex.slice(0,5)}if(fl.includes('-'))hzSetConn(note,'tie');else if(fl.includes('~'))hzSetConn(note,'h');else if(fl.includes('/'))hzSetConn(note,'sl');if(fl.includes('!'))note.st=true;if(fl.includes('>'))note.acc=true;out.push(note);prev=m}
 if(out.length>96)return {error:'96 notes is the most for one line.'};return {notes:out,lead}}
function hzLineText(){const {K}=hzKey();const parts=[];if(hz.lead)parts.push('r'+(hz.lead!==1?':'+hzLenTxt(hz.lead):''));
 let pvm;hz.notes.forEach(n=>{const ex0=nearOct(tonicBase(K)+mod(n.m-K),pvm),ko=Math.round((n.m-ex0)/12);pvm=n.m;const d=DN(n.m-K).replace('♭','b').replace('♯','#')+(ko>0?"'".repeat(ko):ko<0?','.repeat(-ko):'');{const c=hzConn(n);const xs=hzW(n)?n.with.slice().sort((a,b)=>b.m-a.m).map(e=>{const p0=n.m-mod(n.m-e.m)-(mod(n.m-e.m)===0?12:0),k=Math.round((p0-e.m)/12);return '+'+DN(e.m-K).replace('♭','b').replace('♯','#')+(k>0?','.repeat(k):k<0?"'".repeat(-k):'')}).join(''):'';parts.push(d+xs+(n.len!==1?':'+hzLenTxt(n.len):'')+(c==='tie'?'-':c==='h'?'~':c==='sl'||c==='ss'?'/':'')+(n.st?'!':'')+(n.acc?'>':''))}if(n.gap)parts.push('r'+(n.gap!==1?':'+hzLenTxt(n.gap):''))});return parts.join(' ')}
function hzGridOptions(){return {mode:$('hzRhythm').value,lead:hz.lead||0,barBeats:hzBarLen(),beatLength:hzBeatLen()}}
function hzSegments(){return window.GuitarLabHarmonicGrid.segment(hz.notes,hzGridOptions())}
/* Keep the existing short-lean route; longer boundary passing/neighbor figures need both anchors.
   See research/2026-12-10-non-chord-context.md for the source and scoring policy. */
function hzBoundaryTone(ch,seg){const a=seg.notes[0],p=hz.notes[seg.start-1];if(!p||hz.notes[seg.start]!==a)return null;
 const line=[p,...seg.notes],opts={chordPcs:pcsOf(ch.r,ch.q),startBeat:(seg.beat||0)-p.len-(p.gap||0),beatLength:hzBeatLen()},M=window.GuitarLabMelodyContext;
 const role=M.analyse(line,1,opts);return role.kind==='passing'||role.kind==='neighbor'?M.penalty(line,1,opts):null}
function hzAppo(ch,seg,i,n,style,K){const a=seg.notes[0],b=seg.notes[1];if(!b||(a.gap||0)>0)return null;const st=Math.abs(b.m-a.m);if(st<1||st>2)return null;
 const context=hzBoundaryTone(ch,seg);if((a.len>1||b.len<a.len)&&context==null)return null;
 const r=segWeightOld(ch,{...seg,notes:seg.notes.slice(1),beat:(seg.beat||0)+a.len+(a.gap||0)},i,n,style,K);if(!r)return null;r.w-=.7+(context==null?0:-context);r.appo=true;return r}
function hzNonChordPenalty(ch,seg,k){return window.GuitarLabMelodyContext.penalty(seg.notes,k,{chordPcs:pcsOf(ch.r,ch.q),startBeat:seg.beat||0,beatLength:hzBeatLen()})}
function hzScoreContextKey(segs){const context=segs.map(s=>{const p=hz.notes[s.start-1];return p?{...s,notes:[p,...s.notes]}:s});return window.GuitarLabMelodyContext.key(context,hzBeatLen())}
function segWeight(ch,seg,i,n,style,K){const r=segWeightOld(ch,seg,i,n,style,K)||hzAppo(ch,seg,i,n,style,K);if(!r)return r;let x=0;seg.notes.forEach((nt,k)=>(nt.with||[]).forEach(e=>{if(e.gen)return;const f=hzFit(ch,e.m,style);x+=f.ok?f.w*(k===0?.5:.25):(k===0?-3:-1.5)}));if(x)r.w+=x;return r}
function hzSetLenSel(len){const s=$('hzLenSel');let o=[...s.options].find(x=>hzNear(+x.value,len));if(!o){o=document.createElement('option');o.value=String(len);o.textContent=`${hzLenLabel(len)} beats`;o.dataset.tmp='1';s.append(o)}s.value=o.value}
/* ---------- how each note is played: connections to the next note + techniques on the note ---------- */
function hzConn(n){return n?(n.conn||(n.tie?'tie':n.leg?'h':'pick')):'pick'}
function hzSetConn(n,c){n.conn=c==='pick'?undefined:c;n.tie=c==='tie';n.leg=['h','sl','ss'].includes(c)}
const HZ_CONNS=[['pick','Pick it','','Pick the next note normally'],['h','Hammer-on','H','Hammer onto the next (higher) note on the same string, without picking it. On the last note it adds the next note for you.'],['p','Pull-off','P','Pull off to the next (lower) note on the same string, without picking it. On the last note it adds the next note for you.'],['sl','Slide','S','Slide along the string into the next note without picking it again'],['ss','Shift slide','','Slide into the next note and pick it again when you arrive'],['tie','Tie','T','Hold this note into the next one (only for the same note)']];
function hzConnName(c,n,nx){if(c==='h'&&n&&nx)return nx.m>n.m?'Hammer-on':nx.m<n.m?'Pull-off':'Hammer-on';return (HZ_CONNS.find(x=>x[0]===c)||[])[1]||''}
function hzSameStr(c){return c==='h'||c==='sl'||c==='ss'}
function hzLocked(c){return hzSameStr(c)||c==='tie'}
/* find one string both notes can share for a hammer-on / pull-off / slide (slides need both notes fretted) */
function hzPairStr(i,k,o={}){const n=hz.notes[i],nx=hz.notes[i+1],pv=hz.notes[i-1];const lockN=!o.free&&pv&&hzLocked(hzConn(pv)),lockX=!o.free&&hzLocked(hzConn(nx)),slide=k!=='h'&&!o.open;let best=null;
 for(let s=0;s<6;s++){if(lockN&&s!==n.s||lockX&&s!==nx.s)continue;const fn=n.m-T[s],fx=nx.m-T[s];if(fn<0||fx<0||fn>20||fx>20)continue;if(slide&&(fn===0||fx===0))continue;
  const cost=(s!==n.s?3:0)+(s!==nx.s?2:0)+(k==='h'&&Math.abs(fn-fx)>4?4:0)+Math.abs(s-n.s)*.1;if(!best||cost<best.cost)best={s,fn,fx,cost}}return best}
/* on the last note, Hammer-on / Pull-off / Slide / Tie add the next note on the same string, already joined */
function hzAddJoined(i,k){const n=hz.notes[i],st=$('hzStatus'),{K,mode}=hzKey(),sc=hzScale(mode);if(hz.notes.length>=48){st.textContent='48 notes maximum for now.';return}
 const slide=k==='sl'||k==='ss',dir=k==='p'?-1:1;let m=n.m;if(k!=='tie'){const steps=slide?[2,3,4,1]:[2,1,3];for(const d of steps){const c=n.m+dir*d;if(sc.includes(mod(c-K))){m=c;break}}if(m===n.m)m=n.m+dir*2}
 const f=m-T[n.s];if(n.f===0&&(k==='p'||slide)){st.textContent=`You can’t ${k==='p'?'pull off':'slide'} from an open string. Drag this note onto a lower string (or tap a higher fret for it) first.`;return}
 if(f<0||f>20||slide&&f<1){st.textContent=`There’s no room on the ${hzStrName(n.s)} string to ${k==='p'?'pull off':k==='h'?'hammer on':'slide'} from here.`;return}
 hzSnapshot();n.gap=0;hz.notes.splice(i+1,0,{m,len:n.len,chord:false,s:n.s,f});hzSetConn(n,k==='p'?'h':k);hz.sel=i+1;const cur=hzCursor();cur.t=hzEndBeat();cur.s=n.s;hzChanged();pluckNote(m);
 const nm=k==='p'?'Pull-off':k==='h'?'Hammer-on':k==='tie'?'Tie':k==='ss'?'Shift slide':'Slide';
 st.textContent=k==='tie'?`Tied: note ${i+2} holds the same note. Drag its end to change how long it rings.`:`${nm} added: fret ${n.f} → fret ${f} on the ${hzStrName(n.s)} string. Tap the neck to change where it ${k==='p'?'pulls off':k==='h'?'hammers on':'slides'} to.`}
function hzSetConnSel(k){const i=hz.sel,n=hz.notes[i],nx=hz.notes[i+1],st=$('hzStatus');if(!n)return;if(!nx){if(k!=='pick')hzAddJoined(i,k);return}
 const want=k;let dirNote='';if(k==='p'||k==='h'){if(k==='p'&&nx.m>n.m)dirNote=' (The next note is higher, so it’s a hammer-on.)';if(k==='h'&&nx.m<n.m)dirNote=' (The next note is lower, so it’s a pull-off.)';k='h'}
 if(k==='tie'&&nx.m!==n.m){st.textContent='A tie only joins two of the same note. For different notes use a hammer-on, pull-off or slide.';return}
 const verb=k==='h'?hzConnName('h',n,nx).toLowerCase():k==='ss'?'shift slide':'slide';let mv='';
 if(hzSameStr(k)){if(nx.m===n.m){st.textContent='It’s the same note twice, so there’s nothing to '+(k==='h'?'hammer or pull':'slide')+' to. Use a tie to hold it, or pick it again.';return}
  const p=hzPairStr(i,k);if(!p){st.textContent=hzPairStr(i,k,{open:1})?`A slide needs both notes fretted, and here one of them only fits as an open string. Try a ${nx.m>n.m?'hammer-on':'pull-off'}, or move the line up an octave.`:hzPairStr(i,k,{free:1})?`To ${verb} here, one of these notes would have to leave the string it’s joined to its neighbour on. Set that neighbour to “Pick it” first.`:`These two notes are too far apart to ${verb} on one string.`;return}
  hzSnapshot();const a=p.s!==n.s,b=p.s!==nx.s;n.s=nx.s=p.s;n.f=p.fn;nx.f=p.fx;if(a||b)mv=` ${a&&b?'Both notes':a?'This note':'The next note'} moved onto the ${hzStrName(p.s)} string.`}
 else{hzSnapshot();if(k==='tie'&&nx.s!==n.s){const pv=hz.notes[i-1];if(!hzLocked(hzConn(nx))){nx.s=n.s;nx.f=n.f}else if(!(pv&&hzLocked(hzConn(pv)))){n.s=nx.s;n.f=nx.f}}}
 hzSetConn(n,k);let msg=k==='pick'?'Next note picked normally.':`${hzConnName(k,n,nx)} into note ${i+2}.`+mv+dirNote;if(k==='h'&&Math.abs(nx.f-n.f)>4)msg+=' That’s a big stretch for a hammer-on; a slide might feel better.';hzChanged();st.textContent=msg}
/* a note that needs a fretted finger (bend, vibrato, slide in/out) moves off an open string when it can */
function hzFretSpot(i,minF){const n=hz.notes[i],pv=hz.notes[i-1];if(n.f>=minF)return {s:n.s,f:n.f};if(pv&&hzLocked(hzConn(pv))||hzLocked(hzConn(n)))return null;let best=null;
 for(let s=0;s<6;s++){const f=n.m-T[s];if(f<minF||f>20)continue;const c=Math.abs(s-n.s)+f*.05;if(!best||c<best.c)best={s,f,c}}return best}
/* ---------- notes at the same time: a melody note can carry other notes (n.with) that start with it ---------- */
function hzW(n){return n&&n.with&&n.with.length?n.with:null}
function hzStackNotes(n){return [{s:n.s,f:n.f,m:n.m,mel:true},...(n.with||[])].sort((a,b)=>a.s-b.s)}
function hzSelX(){const n=hz.notes[hz.sel];if(hz.selX==null||!n||hz.selXOf!==n||!n.with||!n.with[hz.selX]){hz.selX=null;return null}return n.with[hz.selX]}
function hzArmed(){const n=hz.notes[hz.sel];return !!n&&hz.stackArm===n}
function hzJoined(i){const n=hz.notes[i],pv=hz.notes[i-1];return !!(pv&&hzSameStr(hzConn(pv))||hzSameStr(hzConn(n)))}
function hzStackDegs(n){const {K}=hzKey();return n.with.slice().sort((a,b)=>b.m-a.m).map(e=>DN(e.m-K))}
/* the highest note of a stack is the melody (lowest when the melody sits on the bottom), unless you picked one */
function hzAutoMel(n,i){if(!hzW(n)||n.melPick||hzJoined(i))return false;const low=hzVoice()==='low';let bi=-1,bm=n.m;n.with.forEach((e,k)=>{if(low?e.m<bm:e.m>bm){bm=e.m;bi=k}});if(bi<0)return false;const e=n.with[bi],o={s:n.s,f:n.f,m:n.m};n.s=e.s;n.f=e.f;n.m=e.m;n._m=n.m;e.s=o.s;e.f=o.f;e.m=o.m;return true}
async function hzPlayStack(n){const ctx=await ready($('hzStatus'));if(!ctx)return;const t=ctx.currentTime+.03;hzStackNotes(n).forEach((x,k)=>{const y=C.pluck(x.m,t+k*.014,.9,x.mel?.42:.32);if(y)srcs.push(y)})}
function hzStackAdd(i,s,f){const n=hz.notes[i],st=$('hzStatus');if(!n)return;const m=T[s]+f,{K}=hzKey();if(s===n.s){hzSetPitch(i,m,s,f);return}
 if(n.with&&n.with.length>=5&&!n.with.some(e=>e.s===s))return;const ex=(n.with||[]).find(e=>e.s===s);hzSnapshot();
 if(ex){ex.f=f;ex.m=m}else{n.with=n.with||[];n.with.push({s,f,m,len:n.len})}n._m=n._m==null?n.m:n._m;const sw=hzAutoMel(n,i);hzChanged();hzPlayStack(n);
 st.textContent=`${ex?'Changed':'Added'} ${DN(m-K)} on the ${hzStrName(s)} string: it plays at the same time as note ${i+1}. ${sw?'It’s the highest note, so it’s the melody now (the bold box).':'The bold box is the melody.'}`}
function hzSetExtra(i,k,s,f){const n=hz.notes[i],e=n&&n.with&&n.with[k],st=$('hzStatus');if(!e)return;if(s===n.s){st.textContent='The melody is on that string. Pick a free string for this note, or use “Make this the melody”.';return}
 if(n.with.some((x,j)=>j!==k&&x.s===s)){st.textContent='Another note of this chord is already on that string.';return}hzSnapshot();e.s=s;e.f=f;e.m=T[s]+f;const sw=hzAutoMel(n,i);if(sw)hz.selX=n.with.indexOf(e)>=0?n.with.indexOf(e):null;hzChanged();hzPlayStack(n);if(sw)st.textContent='That note is higher than the melody now, so they swapped: the bold box is the melody.'}
function hzPlaceAt(s,f){const cur=hzCursor(),o=hzTiming().find(x=>Math.abs(x.t-cur.t)<1e-6),m=T[s]+f;
 if(o&&o.n.s!==s){cur.s=s;hzStackAdd(o.i,s,f);return}
 if(o){hzSetPitch(o.i,m,s,f);cur.t=+(o.t+o.n.len).toFixed(4);hzRenderMel();return}
 hzAddAt(m,s,f)}
function hzMakeMel(){const i=hz.sel,n=hz.notes[i],e=hzSelX(),st=$('hzStatus');if(!e)return;hzSnapshot();let note='';
 if(hzJoined(i)){const pv=hz.notes[i-1];if(pv&&hzSameStr(hzConn(pv)))hzSetConn(pv,'pick');if(hzSameStr(hzConn(n)))hzSetConn(n,'pick');note=' Its hammer-on / slide was on the old melody string, so those notes are picked normally now.'}
 const o={s:n.s,f:n.f,m:n.m};n.s=e.s;n.f=e.f;n.m=e.m;n._m=n.m;e.s=o.s;e.f=o.f;e.m=o.m;n.melPick=true;hz.selX=null;hzChanged();hzPlayStack(n);st.textContent='That note is the melody now: the harmony is built around it.'+note}
function hzSetSelect(sel,len){let o=[...sel.options].find(x=>hzNear(+x.value,len));sel.querySelectorAll('option[data-tmp]').forEach(x=>{if(x!==o)x.remove()});if(!o){o=document.createElement('option');o.value=String(len);o.textContent=`${hzLenLabel(len)} beats`;o.dataset.tmp='1';sel.append(o)}sel.value=o.value}
function hzXRow(){let r=$('hzXRow');if(r)return r;r=el('div','hzXRow');r.id='hzXRow';
 const lab=el('label','field');lab.append(el('span','','Rings for'));const sel=document.createElement('select');sel.id='hzXLen';LENS.forEach(([v,t])=>{const o=document.createElement('option');o.value=String(v);o.textContent=t;sel.append(o)});
 sel.addEventListener('change',()=>{const x=hzSelX(),n=hz.notes[hz.sel];if(!x)return;hzSnapshot();x.len=+sel.value;hzChanged();$('hzStatus').textContent=`This note now rings for ${hzLenLabel(x.len)} beat${x.len===1?'':'s'}${x.len>n.len+(n.gap||0)+1e-6?', on under the next notes':''}.`});lab.append(sel);
 const bs=el('div','buttonRow');bs.append(btn('Make this the melody','btn small',hzMakeMel,'Use this note as the melody: the harmony is built around it'),btn('Delete this note','btn small',hzDeleteSel,'Remove just this note'));r.append(lab,bs);hzArtRow().after(r);return r}
function hzToggleArm(){const n=hz.notes[hz.sel];if(!n)return;hz.stackArm=hzArmed()?null:n;hzRenderMel();$('hzStatus').textContent=hzArmed()?`Tap frets on other strings to add notes that play with note ${hz.sel+1}. Press “Done adding” when you’re finished.`:'Done.'}
/* ---------- visual melody editor: a tab timeline + a neck, like the Riff Vault ---------- */
function hzTiming(){let t=hz.lead||0;return hz.notes.map((n,i)=>{const o={n,i,t};t+=n.len+(n.gap||0);return o})}
function hzEndBeat(){const tm=hzTiming();return tm.length?tm.at(-1).t+tm.at(-1).n.len:0}
function hzCursor(){if(!hz.cur)hz.cur={t:hzEndBeat(),s:4};return hz.cur}
function hzPos(m,prevF,pref,accept){let best=null,bc=1e9;for(let s=0;s<6;s++){const f=m-T[s];if(f<0||f>20||accept&&!accept(s,f))continue;let c=Math.abs(f-(prevF==null?3:prevF))+(f>12?3:0)+(5-s)*.2;if(pref!=null&&s===pref)c-=1.5;if(c<bc){bc=c;best={s,f}}}return best}
function hzRestack(n){const all=[n,...n.with].sort((a,b)=>b.m-a.m),used=new Set(),ref=n.f!=null&&T[n.s]+n.f===n.m?n.f:5;let last=6;const keep=[];
 for(const x of all){let best=null,bc=1e9;for(let s=5;s>=0;s--){if(used.has(s))continue;const f=x.m-T[s];if(f<0||f>20)continue;const c=Math.abs(f-ref)+(s>=last?6:0);if(c<bc){bc=c;best={s,f}}}if(!best){if(x===n){const p=hzPos(n.m,null,n.s);if(p){n.s=p.s;n.f=p.f}}continue}used.add(best.s);last=best.s;x.s=best.s;x.f=best.f;if(x!==n)keep.push(x)}
 n.with=n.with.filter(e=>keep.includes(e)&&e.s!==n.s);if(!n.with.length)delete n.with}
function hzFixPos(){let pf=null;hz.notes.forEach(n=>{const W=hzW(n);
 if(n.x&&n.x.harm){if(n.s==null||n.f==null||hzSoundOf(n.s,n.f,n)!==n.m){let sp=null;for(const s of [n.s??3,0,1,2,3,4,5]){const f=hzFretFor(n,s);if(f!=null){sp={s,f};break}}if(sp){n.s=sp.s;n.f=sp.f}else delete n.x.harm}if(n.x.harm){n._m=n.m;pf=n.f;return}}
 if(W&&n._m!=null&&n.m!==n._m&&(n.m-n._m)%12===0){const d=n.m-n._m;W.forEach(e=>e.m+=d)}
 if(W){const bad=n.s==null||n.f==null||T[n.s]+n.f!==n.m||W.some(e=>e.s==null||e.f==null||T[e.s]+e.f!==e.m);if(bad){const ok=n.s!=null&&[n,...W].every(x=>{const f=x.m-T[x.s];return x.s!=null&&f>=0&&f<=20});if(ok)[n,...W].forEach(x=>x.f=x.m-T[x.s]);else hzRestack(n)}}
 else if(n.s==null||n.f==null||T[n.s]+n.f!==n.m){const p=hzPos(n.m,pf,n.s);if(p){n.s=p.s;n.f=p.f}}if(n.with&&!n.with.length)delete n.with;n._m=n.m;pf=n.f})}
function hzWriteTimeline(list){list=list.filter(x=>x.n.len>0).sort((a,b)=>a.t-b.t);const out=[];
 for(const x of list){const prev=out.at(-1);if(prev&&Math.abs(prev.t-x.t)<1e-6){out[out.length-1]=x;continue}if(prev&&prev.t+prev.n.len>x.t+1e-6){const full=Math.max(prev.n.len,prev.n.ring||0);prev.n.len=Math.max(1/96,+(x.t-prev.t).toFixed(4));if(!hz.cutOverlap&&full>prev.n.len+1e-6)prev.n.ring=+full.toFixed(4)}out.push(x)}
 out.forEach(x=>{if(x.n.ring!=null&&x.n.ring<=x.n.len+1e-6)delete x.n.ring});
 hz.lead=out.length?Math.max(0,+out[0].t.toFixed(4)):0;out.forEach((x,k)=>{const nx=out[k+1];x.n.gap=nx?Math.max(0,+(nx.t-x.t-x.n.len).toFixed(4)):0});hz.notes=out.map(x=>x.n)}
function hzAddAt(m,s,f){if(hzLockBlock())return;if(hz.notes.length>=96){$('hzStatus').textContent='96 notes is the most for one line.';return}hzSnapshot();const cur=hzCursor(),len=hzAutoLen(cur.t);const list=hzTiming().filter(x=>Math.abs(x.t-cur.t)>1e-6);list.push({n:{m,len,chord:false,s,f},t:cur.t});hzWriteTimeline(list);
 hz.sel=-1;hzSelObjs().clear();hz.just=list.find(x=>Math.abs(x.t-cur.t)<1e-6)?.n||null;cur.t=+(cur.t+len).toFixed(4);cur.s=s;hzHear(hz.just||{m,s,f,len});hzChanged();hzScrollToCursor()}
function hzSetPitch(i,m,s,f){const n=hz.notes[i];if(!n)return;if(hzLockBlock()){hzRenderMel();return}hzSnapshot();let msg='';const pv=hz.notes[i-1],nx=hz.notes[i+1],pin=pv&&hzSameStr(hzConn(pv)),pout=nx&&hzSameStr(hzConn(n)),fits=(st,c)=>{const g=m-T[st];return g>=0&&g<=20&&!(c!=='h'&&g<1)?g:null};
 if(pin&&s!==pv.s){const g=fits(pv.s,hzConn(pv));if(g!=null){s=pv.s;f=g;msg=`Kept on the ${hzStrName(s)} string so the ${hzConnName(hzConn(pv),pv,{m}).toLowerCase()} still works.`}else{hzSetConn(pv,'pick');msg='That note can’t be played on the same string as the note before, so it’s picked normally now.'}}
 else if(pout&&s!==nx.s){const g=fits(nx.s,hzConn(n));if(g!=null){s=nx.s;f=g;msg=`Kept on the ${hzStrName(s)} string so the ${hzConnName(hzConn(n),{m},nx).toLowerCase()} still works.`}else{hzSetConn(n,'pick');msg='The next note is no longer on this string, so it’s picked normally now.'}}
 if(hzW(n)&&n.with.some(e=>e.s===s)){hz.hist.pop();$('hzStatus').textContent='Another note of this chord is on that string. Click it to change it, or pick another string.';return}if(n.x&&n.x.harm){delete n.x.harm;msg=(msg?msg+' ':'')+'It’s a normal fretted note now (no harmonic).'}n.m=m;n._m=m;n.s=s;n.f=f;hzHear(n);hzChanged();if(msg)$('hzStatus').textContent=msg}
function hzAddSemi(semi){const {K}=hzKey(),base=tonicBase(K)+semi;if(hz.fill){const nx=hzFillNext();if(nx){const i=hz.notes.indexOf(nx),pv=hz.notes.slice(0,i).reverse().find(q=>!q.ph);const m=nearOct(base,pv?pv.m:undefined),p=hzPos(m,pv?pv.f:null,pv?pv.s:null);if(p&&hzFillWith(p.s,p.f))return}}
 if(hz.sel>=0&&hz.notes[hz.sel]){const n=hz.notes[hz.sel],prev=hz.sel>0?hz.notes[hz.sel-1].m:n.m;const m=nearOct(base,prev);const p=hzPos(m,n.f,n.s);if(p)hzSetPitch(hz.sel,m,p.s,p.f);return}
 const cur=hzCursor(),before=hzTiming().filter(x=>x.t<cur.t-1e-6).at(-1);const m=nearOct(base,before?before.n.m:undefined);const p=hzPos(m,before?before.n.f:null,cur.s);if(p)hzAddAt(m,p.s,p.f)}
function hzInsertRest(){if(hzLockBlock())return;hzSnapshot();const cur=hzCursor(),len=hz.lastLen||1;const tm=hzTiming();tm.forEach(x=>{if(x.t>=cur.t-1e-6)x.t+=len});hzWriteTimeline(tm);cur.t=+(cur.t+len).toFixed(4);hz.sel=-1;hzChanged();hzScrollToCursor();$('hzStatus').textContent=`Rest added: ${hzLenLabel(len)} beat${len===1?'':'s'} of silence. Later notes moved back.`}
function hzDeleteSel(){if(hz.sel<0||!hz.notes[hz.sel])return;const n=hz.notes[hz.sel],xs=hzSelX();if(!xs&&hzLockBlock())return;
 if(xs){hzSnapshot();n.with.splice(hz.selX,1);if(!n.with.length)delete n.with;hz.selX=null;hzChanged();$('hzStatus').textContent='Removed that note. The melody note stays.';return}
 if(hzW(n)){hzSnapshot();const W=n.with;let bi=0;W.forEach((e,k)=>{if(e.m>W[bi].m)bi=k});const e=W.splice(bi,1)[0];n.s=e.s;n.f=e.f;n.m=e.m;n._m=n.m;delete n.melPick;if(!W.length)delete n.with;hzChanged();$('hzStatus').textContent='Removed the melody note. The other notes at that spot stay, and the highest one is the melody now.';return}
 hzSnapshot();const tm=hzTiming();const t=tm[hz.sel].t;tm.splice(hz.sel,1);hzWriteTimeline(tm);hz.sel=-1;hzCursor().t=t;hzChanged()}
function hzAddRest(){hzInsertRest()}
function hzPluckMel(n,t,beat){(n.with||[]).forEach(e=>{const y=C.pluck(e.m,t+.006,Math.max(.15,(e.len||n.len)*beat*.95),n.acc?.44:.32);if(y)srcs.push(y)});const i=hz.notes.indexOf(n),p=i>0?hz.notes[i-1]:null,pc=hzConn(p);if(p&&((pc==='tie'&&p.m===n.m)||pc==='sl'))return;
 // one picked note carries on through ties and legato slides
 const glides=[];let len=n.len,j=i;while(hz.notes[j+1]){const a=hz.notes[j],b=hz.notes[j+1],c=hzConn(a);if(c==='tie'&&a.m===b.m){len+=(a.gap||0)+b.len;j++;continue}if(c==='sl'){glides.push({at:len+(a.gap||0),to:b.m-n.m});len+=(a.gap||0)+b.len;j++;continue}if(c==='ss')glides.push({at:len+(a.gap||0),to:b.m-n.m,end:true});break}
 const last=hz.notes[j],dur=last.st?Math.max(.12,len*beat-last.len*beat*.65):len*beat*.95,gain=n.acc?.62:(pc==='h')?.24:pc==='ss'?.34:.44;const bendFrom=n.bend?n.m-n.bend:null;
 const x=C.pluck(bendFrom!=null?n.m:n.m,t,dur,gain);if(!x)return;srcs.push(x);const d=x.detune;if(!d)return;
 try{d.setValueAtTime(0,t);if(n.slin){d.setValueAtTime(n.slin==='b'?-300:300,t);d.linearRampToValueAtTime(0,t+.09)}if(n.bend){d.setValueAtTime(-100*n.bend,t);d.setValueAtTime(-100*n.bend,t+.06);d.linearRampToValueAtTime(0,t+.22)}
  glides.forEach(g=>{const at=t+g.at*beat;d.setValueAtTime(d.value||0,Math.max(t,at-.07));d.linearRampToValueAtTime(g.to*100,at)});
  const lastBeat=glides.length?glides.at(-1).to*100:0;if(last.slout){const e=t+dur;d.setValueAtTime(lastBeat,Math.max(t+.02,e-.14));d.linearRampToValueAtTime(lastBeat+(last.slout==='d'?-500:500),e)}
  if(n.vib||last.vib){const ctx=C.getAudioCtx&&C.getAudioCtx();if(ctx){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=5.6;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(28,t+.25);o.connect(g).connect(d);o.start(t+.05);o.stop(t+dur+.2);srcs.push(o)}}}catch(e){}}
function hzInitArt(){hzArtRow();const tr=$('hzText')&&$('hzText').closest('.hzTextRow');if(tr&&!tr.closest('details')){const d=document.createElement('details');d.className='hzTypeIt';const sm=document.createElement('summary');sm.textContent='Type it instead';d.append(sm);const hint=tr.nextElementSibling;tr.before(d);d.append(tr);if(hint&&hint.classList.contains('micro'))d.append(hint)}
 ['hzClear','hzApply','hzAllUp','hzAllDown','hzNoteUp','hzNoteDown','hzChordHere'].forEach(id=>{const b=$(id);if(b)b.addEventListener('click',()=>hzSnapshot(),true)});['hzPreset','hzLenSel'].forEach(id=>{const b=$(id);if(b)b.addEventListener('change',()=>{if(id==='hzPreset'&&b.value.startsWith('example:'))return;hzSnapshot()},true)});
 const u=$('hzUndo');if(u){const nu=u.cloneNode(true);u.replaceWith(nu);nu.addEventListener('click',hzUndoStep)}
 document.addEventListener('keydown',e=>{if(!(e.ctrlKey||e.metaKey)||e.key.toLowerCase()!=='z'||e.shiftKey)return;const a=document.activeElement;if(!a||!$('harmonizer')||!$('harmonizer').contains(a)||['INPUT','TEXTAREA','SELECT'].includes(a.tagName)||a.id==='hzTL')return;if(!$('hzMelody').offsetParent)return;e.preventDefault();hzUndoStep()});$('hzNoteDel').addEventListener('click',()=>{if(hz.selRest==null)return;if(hz.selRest==='L')hz.lead=0;else if(hz.notes[hz.selRest])hz.notes[hz.selRest].gap=0;hz.selRest=null;hzChanged()});
 $('hzLenSel').addEventListener('change',()=>{if(hz.selRest==null)return;const v=+$('hzLenSel').value;if(hz.selRest==='L')hz.lead=v;else if(hz.notes[hz.selRest])hz.notes[hz.selRest].gap=v;hzChanged()});
 $('hzClear').addEventListener('click',()=>{hz.lead=0;hz.selRest=null;hz.cur={t:0,s:4};hz.selX=null;hz.stackArm=null;hzChanged()});
 $('hzNoteDel').addEventListener('click',e=>{if(hz.selRest!=null)return;if(hz.sel>=0&&hz.notes[hz.sel]){e.stopImmediatePropagation();hzDeleteSel()}},true);
 $('hzLenSel').addEventListener('change',()=>{const n=hz.notes[hz.sel];if(n&&hzW(n)&&hz.selRest==null&&!hzSelX()){const ol=n.len,nl=+$('hzLenSel').value;n.with.forEach(e=>{if(hzNear(e.len,ol))e.len=nl})}},true);}

/* ---------- melody position (top / middle / bottom) ---------- */
function hzVoice(){if(!hz.voice){let v=null;try{v=localStorage.getItem('guitarlab-hz-voice')}catch(e){}hz.voice=['top','mid','low'].includes(v)?v:'top'}return hz.voice}
function hzVoiceRow(){const A=window.GuitarLabArrange,w=el('div','hzVoiceRow');if(!A||!A.VOICES)return w;const cur=hzVoice(),tex=hzArrTex();if(tex==='classic')return w;
 w.append(el('span','hzArrLab','Melody on'));const g=el('div','hzSeg');g.setAttribute('role','radiogroup');g.setAttribute('aria-label','Where the melody sits in each shape');
 A.VOICES.forEach(v=>{const b=btn(v.name,'hzSegBtn'+(v.id===cur?' on':''),()=>{if(hz.voice===v.id)return;hz.voice=v.id;try{localStorage.setItem('guitarlab-hz-voice',v.id)}catch(e){}for(const st of HZSTYLES)(hz.opts[st.id]||[]).forEach(o=>{o.locks={};o.voiceLocks={};if(!o.arrDirty)hzArrange(o)});hzRender();$('hzStatus').textContent=`Melody on ${v.name.toLowerCase()}: ${v.desc}`},v.desc);b.setAttribute('role','radio');b.setAttribute('aria-checked',String(v.id===cur));g.append(b)});w.append(g);
 const vd=A.VOICES.find(v=>v.id===cur);w.append(el('span','hzArrDesc',vd?vd.desc:''));
 if(cur==='low'&&hz.notes.length){const avg=hz.notes.reduce((a,n)=>a+n.m,0)/hz.notes.length;if(avg>=62){const tip=el('p','hzVoiceTip');tip.append(document.createTextNode('Tip: a melody on the bottom works best lower down. '),btn('Move the line down an octave','btn small',()=>$('hzAllDown').click()));w.append(tip)}}
 return w}
