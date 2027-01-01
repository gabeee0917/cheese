/* ===== Hearing it: the Riff Vault's guitar engine plays the line (and the chord shapes) with every technique ===== */
function hzVApi(){const V=window.GuitarLabVault;return V&&V.playExt?V:null}
function hzVX(n){const x={...(n.x||{})};delete x.lh;delete x.rh;if(n.ph)x.dead=true;const c=hzConn(n);if(c==='h')x.leg=true;else if(c==='sl')x.sl='legato';else if(c==='ss')x.sl='shift';
 if(n.slin)x.slin=n.slin==='b'?'below':'above';if(n.slout)x.slout=n.slout==='d'?'down':'up';if(n.bend&&!x.harm&&!x.dead&&!x.perc){x.bend=n.bt||'bend';x.bamt=n.bend}
 if(n.vib)x.vib=n.vib===2?2:1;if(n.st)x.stac=true;if(n.acc)x.acc=n.acc===2?2:1;return x}
function hzVFret(n){const x=n.x||{};if(x.harm||x.dead||x.perc)return n.f;return n.bend>=1?Math.max(0,n.f-Math.floor(n.bend)):n.f}
// A saved-line source lets previews use this same event builder without loading the editor.
function hzCreation(mode,opt,source){const tu=source?source.tune:hzTuning(),v=source?source.view:hzView(),ts=source?source.ts:hzTS(),bar=ts[0]*4/ts[1];let at=source?source.lead||0:0;
 const tm=source?source.notes.map(n=>{const t=at;at+=n.len+(n.gap||0);return {n,t}}):hzTiming(),last=tm.at(-1),end=source?(last?last.t+last.n.len:0):hzEndBeat(),notes=[];let id=0;const nid=()=>'h'+(id++);const j0=k=>{let j=k;while(tm[j+1]&&hzConn(tm[j].n)==='tie'&&tm[j+1].n.m===tm[j].n.m)j++;return j+1};
 for(let k=0;k<tm.length;k++){const {n,t}=tm[k],p=k>0?tm[k-1].n:null;if(p&&hzConn(p)==='tie'&&p.m===n.m)continue;let j=k,d=n.len;while(tm[j+1]&&hzConn(tm[j].n)==='tie'&&tm[j+1].n.m===tm[j].n.m){j++;d=+(tm[j].t+tm[j].n.len-t).toFixed(4)}
  const x=hzVX(n);if(j>k){const lx=hzVX(tm[j].n);['leg','sl','slout','stac'].forEach(q=>{if(lx[q]!=null)x[q]=lx[q];else delete x[q]})}
  {const cut=(()=>{for(let j=j0(k);j<tm.length;j++){const q=tm[j];if(q.n.s===n.s||(q.n.with||[]).some(e=>e.s===n.s))return q.t}return Infinity})();const lastN=tm[j0(k)-1].n;let dd=d;if(n.ring>n.len)dd=Math.max(dd,n.ring);if(v.ringAll&&!n.st&&!(n.x&&(n.x.pm||n.x.dead||n.x.perc))&&hzConn(lastN)==='pick')dd=Math.max(dd,Math.min(6,cut-t));if(hzConn(lastN)==='pick')dd=Math.min(dd,Math.max(d,cut-t));d=dd}
  notes.push({id:nid(),s:n.s,f:hzVFret(n),t,d:Math.max(.02,d),v:clamp(n.vel??.82,.05,1),x,ni:k});
  (n.with||[]).forEach(e=>notes.push({id:nid(),s:e.s,f:e.f,t,d:Math.max(.02,e.len||n.len),v:clamp((n.vel??.82)*.85,.05,1),x:x.pm?{pm:true}:{},ni:k}))}
 if(mode==='prog'&&hz.prog){notes.push(...hzProgChordNotes(0,Math.max(hzEndBeat(),hzProgLen()),notes.slice()))}
 else if(mode==='full'&&opt&&opt.slots&&opt.slots.length&&opt.slots.every(s=>s.shapes)){const shapes=opt.slots.flatMap(s=>s.shapes),act=Array(6).fill(null),endT=end;
  // New arrangements play a plain melody attack once, on its chosen grip.
  // Keep old saves, written voices and string-dependent techniques as authored.
  if(opt.melodyOnGrip===true&&!v.ringAll)for(const q of notes){const k=q.ni,n=tm[k].n,sh=shapes[k],s=sh?.mel,f=sh?.frets?.[s];
   if(sh?.notesOnly||!Number.isInteger(s)||s<0||s>5||!Number.isFinite(f)||f<0||tu.n[s]+tu.capo+f!==n.m||q.s===s)continue;
   if(n.with?.length||n.ring>n.len||n.ph||hzConn(n)!=='pick'||k>0&&hzConn(tm[k-1].n)!=='pick'||Object.keys(q.x).some(x=>!['acc','stac','pm','ghost','swell'].includes(x)))continue;
   if(notes.some(r=>r!==q&&r.s===s&&r.t-(r.x.grace?.45:0)<q.t+q.d-1e-6&&r.t+r.d>q.t+1e-6))continue;
   q.s=s;q.f=f;
  }
  const own0=notes.slice();
  const ringAt=(s,t)=>own0.some(q=>q.s===s&&q.t<t-1e-6&&q.t+q.d>t+1e-6);
  const close=(s,t,rest=false)=>{const a=act[s];if(a){a.d=Math.max(rest ? .01 : .05,+(t-a.t).toFixed(4));if(rest)a.x.cutAtRest=true;act[s]=null}};
  tm.forEach(({n,t},k)=>{
   const previous=tm[k-1];
   if(v.chordRests&&previous?.n.gap>1e-6&&j0(k-1)===k){
    // Release even a carried grip before the written gap. The next shape can pick it up again.
    for(let s=0;s<6;s++)close(s,previous.t+previous.n.len,true);
   }
   const sh=shapes[k];if(!sh)return;const own=new Set([own0.find(q=>q.ni===k)?.s??n.s,...(n.with||[]).map(e=>e.s)]),held=new Set(sh.held||[]),isHeld=sh.kind==='held';
   if(sh.notesOnly===true){for(let s=0;s<6;s++)close(s,t,true);return}
   for(let s=0;s<6;s++){const f=sh.frets[s];if(own.has(s)||f==null||ringAt(s,t)){close(s,t);continue}if(held.has(s)&&!isHeld){close(s,t);continue}
    if(isHeld&&act[s]&&act[s].f===f)continue;close(s,t);const c={id:nid(),s,f,t,d:1,v:.5,x:v.strum==='pluck'?{}:{strum:v.strum},chord:true};act[s]=c;notes.push(c)}});
  for(let s=0;s<6;s++)close(s,endT,v.chordRests&&last?.n.gap>1e-6)}
 return {name:'Melody harmonizer',bpm:source?source.bpm:hzBpmNow(),ts:ts.slice(),tuning:tu.n.slice(),tuningName:tu.name,capo:tu.capo,tone:v.tone,bars:Math.max(1,Math.ceil((Math.max(end,mode==='prog'&&hz.prog?hzProgEnd():0)+.01)/bar)),notes}}
async function hzPlayFrom(mode,from,opt,o={}){if(mode==='prog'&&!hz.prog)mode='full';if(!hz.notes.length){if(mode==='prog'&&hz.prog)return hzProgPlay({loop:hzView().loop});hzSay('Add some notes first.');return}const V=hzVApi(),v=hzView();stopAll();
 if(mode==='full'){opt=opt||curOpt();if(!opt){hzCompute();opt=curOpt()}if(opt)hzEnsure(opt);else mode='mel'}
 if(!V){if(mode==='full'&&opt)return hzPlayOld(opt);return hzPlayMelOld()}
 const c=hzCreation(mode,opt),end=Math.max(...c.notes.map(n=>n.t+n.d)),tm=hzTiming();let a=from??hzCursor().t,b=end+.05,loop=o.loop??v.loop,start=null;
 if(o.range){[a,b]=o.range}else if(o.whole){a=0}else if(loop){const sel=hzSelNotes();if(hz.loopR){[a,b]=hz.loopR}else if(sel.length>1){a=Math.min(...sel.map(n=>tm[hz.notes.indexOf(n)].t));b=Math.max(...sel.map(n=>{const q=tm[hz.notes.indexOf(n)];return q.t+q.n.len}))}else{a=0;b=end}}
 if(!o.range&&!loop&&!o.whole){if(a>=end-1e-6)a=0;const under=tm.filter(q=>q.t<=a+1e-6&&q.t+q.n.len>a).map(q=>q.t);if(under.length)a=Math.min(a,...under)}
 if(o.resume!=null&&o.resume>a&&o.resume<b)start=o.resume;
 const tok=(hz.playTok=(hz.playTok||0)+1);hz.playing={mode,opt,a,b,loop,token:tok};hz.playK=-2;hzEdSync();
 const ok=await V.playExt(c,{from:a,to:b,start,loop,speed:v.speed,chordGain:v.chordGain,click:v.click,countIn:o.noCount?false:v.count,onPos:q=>hzOnPos(q,tok),onStart:i=>{if(hz.playing&&hz.playing.token===tok)hzBkStart(i)},onLoop:b=>{if(hz.playing&&hz.playing.token===tok)hzBkLoop(b)},onEnd:()=>{if(hz.playing&&hz.playing.token===tok)hzPlayEnded()},onError:m=>hzSay(m)});
 if(!ok&&hz.playing&&hz.playing.token===tok)hzPlayEnded()}
function hzOnPos(q,tok){if(!hz.playing||hz.playing.token!==tok)return;hz.lastQ=q;const ph=$('hzPH'),ppb=hz.ppbNow||40,x=HZT.L+q*ppb;if(ph){ph.style.display='';ph.setAttribute('transform',`translate(${x} 0)`)}
 const sc=$('hzTLScroll');if(sc&&hzView().follow&&!$('hzTLSvg').classList.contains('dragging')){const vx=x-sc.scrollLeft;if(vx>sc.clientWidth-50||vx<HZT.L-10)sc.scrollLeft=Math.max(0,x-HZT.L-40)}
 const tm=hzTiming();let k=-1;tm.forEach((o,j)=>{if(o.t<=q+1e-6&&q<o.t+o.n.len+(o.n.gap||0))k=j});if(k===hz.playK)return;hz.playK=k;const c=$('hzNeckPlay');
 if(k>=0){const n=tm[k].n,p=hzNeckXY(n.s,Math.min(n.f,22));if(c){c.setAttribute('cx',p.x);c.setAttribute('cy',p.y)}const opt=hz.playing.opt||curOpt();if(opt&&opt.segs&&hz.playing.mode==='full'){let si=-1;opt.segs.forEach((s,i)=>{if(s.start<=k)si=i});if(typeof hzMarkPlaying==='function')hzMarkPlaying(si);hzMarkNote(k)}}
 else if(c){c.setAttribute('cx',-50);c.setAttribute('cy',-50)}}
function hzPlayEnded(){hz.playing=null;hz.playK=-2;const ph=$('hzPH');if(ph)ph.style.display='none';const c=$('hzNeckPlay');if(c){c.setAttribute('cx',-50);c.setAttribute('cy',-50)}if(typeof hzMarkPlaying==='function')hzMarkPlaying(-1);hzMarkNote(-1);hzEdSync()}
function hzTogglePlay(){if(hz.playing||hz.verPreview){stopAll();return}hzPlayFrom(hzView().mode)}
function stopAll(){if(typeof hzVerStop==='function')hzVerStop();stopAllOld();hzBkStop();const V=window.GuitarLabVault;if(V&&V.stopExt)try{V.stopExt()}catch(e){}if(hz.playing)hzPlayEnded()}
/* edits while it plays: carry on from the same spot with the new version */
function hzLive(){if(!hz.playing)return;clearTimeout(hz.liveT);hz.liveT=setTimeout(()=>{const p=hz.playing;if(!p)return;const q=hz.lastQ??p.a;hzPlayFrom(p.mode,p.loop?p.a:q,null,{loop:p.loop,resume:q,noCount:true,range:p.loop?[p.a,p.b]:null})},140)}
function hzChanged(){hzChangedOld();if($('hzTLSvg'))hzRenderTL();hzLive()}
function hzRender(){hzRenderOld();try{hzWhyExtras()}catch(e){console.warn(e)}if($('hzTLSvg')&&$('hzTLSvg').childNodes.length)hzRenderTL()}
/* the old play buttons use the guitar engine now */
async function hzPlay(opt){return hzPlayFrom('full',0,opt,{range:[0,hzEndBeat()+.05],loop:!!hz.loop})}
async function hzPlayMel(){return hzPlayFrom('mel',0,null,{whole:true,loop:false})}
async function hzPlayOne(opt,i){const seg=opt&&opt.segs&&opt.segs[i];if(!seg)return;const tm=hzTiming(),a=tm[seg.start]?tm[seg.start].t:0,nx=opt.segs[i+1],b=nx&&tm[nx.start]?tm[nx.start].t:hzEndBeat();return hzPlayFrom('full',a,opt,{range:[a,b],loop:false,noCount:true})}
/* audition one note (with its technique and any notes played with it) */
function hzHear(n){if(!n||hz.playing)return;const V=hzVApi();if(!V||!V.hearExt){if(n.m!=null)pluckNote(n.m);return}const tu=hzTuning(),x=n.x||n.with||n.bend||n.vib||n.slin||n.slout?hzVX(n):{};delete x.leg;if(x.sl==='legato')delete x.sl;
 const d=Math.min(n.len||1,2),ns=[{id:'a',s:n.s,f:n.bend!=null||n.x?hzVFret(n):n.f,t:0,d,v:n.vel??.82,x}];(n.with||[]).forEach((e,k)=>ns.push({id:'b'+k,s:e.s,f:e.f,t:0,d:Math.min(e.len||d,2),v:.68,x:{}}));
 V.hearExt({bpm:hzBpmNow(),ts:hzTS(),tuning:tu.n,capo:tu.capo,tone:hzView().tone},ns)}
/* ---------- Riff Vault in and out ---------- */
function hzOpenInVault(){const V=hzVApi();if(!V||!V.importCreation){hzSay('The Riff Vault isn’t available.');return}if(!hz.notes.length){hzSay('Add some notes first.');return}
 const opt=curOpt();if(opt)hzEnsure(opt);const full=!!(opt&&opt.slots&&opt.slots.length&&opt.slots.every(s=>s.shapes)),c=hzCreation(full?'full':'mel',opt),{K,mode}=hzKey();
 c.name=`${R[K]} ${mode} line${full?' + chords':''} (Melody harmonizer)`;c.marks=[];if(full){const tm=hzTiming();opt.segs.forEach((seg,i)=>{const o=tm[seg.start];if(o)c.marks.push({lane:'chord',t:o.t,text:slotName(opt.slots[i],opt)})})}
 c.notes.forEach(n=>{delete n.ni;delete n.chord});stopAll();const id=V.importCreation(c);if(!id){hzSay('Couldn’t create the Riff Vault tab.');return}hzSay(`Saved to the Riff Vault as “${c.name}”.`);
 const nb=document.querySelector('[data-tab="vault"]');if(nb){nb.click();setTimeout(()=>{try{V.open(id)}catch(e){}},80)}}
function hzFromVault(id){const V=hzVApi(),c=V&&V.get(id);if(!c){hzSay('Couldn’t find that tab.');return}const ns=(c.notes||[]).slice().sort((a,b)=>a.t-b.t||a.s-b.s);if(!ns.length){hzSay('That tab is empty.');return}
 hzSnapshot();hz.tune={name:c.tuningName||'Custom',n:c.tuning.slice(),capo:c.capo||0};try{localStorage.setItem('guitarlab-hz-tuning',JSON.stringify(hz.tune))}catch(e){}hzApplyTuning();
 const pitch=n=>{const x=n.x||{},b=T[n.s];if(x.harm==='N')return b+(HZ_NH[n.f]??n.f);if(x.harm==='A'||x.harm==='T')return b+n.f+12;if(x.harm==='P')return b+n.f+19;return b+n.f+(x.bend&&x.bamt>=1?Math.floor(x.bamt):0)};
 const groups=new Map();ns.forEach(n=>{const k=Math.round(n.t*1000);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(n)});const low=hzVoice()==='low',list=[];let dropped=0;
 [...groups.values()].forEach(g=>{const pitched=g.filter(n=>!(n.x&&(n.x.dead||n.x.perc)));const pool=pitched.length?pitched:g;const mel=pool.slice().sort((a,b)=>low?pitch(a)-pitch(b):pitch(b)-pitch(a))[0];const x=mel.x||{};
  const n={m:pitch(mel),len:Math.max(1/16,+mel.d.toFixed(4)),chord:false,s:mel.s,f:x.harm?mel.f:mel.f+(x.bend&&x.bamt>=1?Math.floor(x.bamt):0),vel:mel.v!=null?+mel.v.toFixed(2):undefined,_vx:x};
  if(x.slin)n.slin=x.slin==='below'?'b':'a';if(x.slout)n.slout=x.slout==='down'?'d':'u';if(x.bend){n.bend=x.bamt||2;if(x.bend!=='bend')n.bt=x.bend}if(x.vib)n.vib=x.vib===2?2:1;if(x.stac)n.st=true;if(x.acc)n.acc=x.acc===2?2:true;
  const keep={};['pm','dead','ghost','lr','swell','perc','harm','pick','trem','rake','tap','hfn','slap','pop','wh','grace','gf','gt','tr','trf'].forEach(k=>{if(x[k]!=null&&x[k]!==false)keep[k]=x[k]});if(Object.keys(keep).length)n.x=keep;
  const ex=g.filter(q=>q!==mel&&!(q.x&&(q.x.dead||q.x.perc))&&q.s!==mel.s).slice(0,5).map(q=>({s:q.s,f:q.f,m:T[q.s]+q.f,len:Math.max(1/16,+q.d.toFixed(4))}));if(ex.length)n.with=ex;
  list.push({n,t:+mel.t.toFixed(4)})});
 if(list.length>96){dropped=list.length-96;list.length=96}
 list.forEach((o,k)=>{const x=o.n._vx,nx=list[k+1];delete o.n._vx;if(!nx||nx.n.s!==o.n.s)return;if(x.leg)hzSetConn(o.n,'h');else if(x.sl==='legato')hzSetConn(o.n,'sl');else if(x.sl==='shift')hzSetConn(o.n,'ss')});
 hz.ts=c.ts&&c.ts.length===2?c.ts.slice():[4,4];const bp=$('hzBpm');if(bp){bp.value=String(clamp(c.bpm||90,40,160));bp.dispatchEvent(new Event('input',{bubbles:true}))}
 hzWriteTimeline(list);hzSelectOnly(null);hz.cur={t:hzEndBeat(),s:4};hzChanged();const st=list.filter(o=>o.n.with).length;hzSay(`Brought in “${c.name}”: ${list.length} notes${st?`, ${st} with notes played together`:''}${dropped?` (the first 96; ${dropped} more left out)`:''}. The highest note at each spot is the melody. To grow it into an answer or a whole section: Write & develop → Motif.`)}
