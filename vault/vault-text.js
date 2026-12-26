
/* ---------- text tab export ---------- */
function noteToken(c,n,I){const x=n.x||{};let t=x.dead?'x':String(n.f);if(x.harm==='N')t='<'+n.f+'>';if(x.ghost)t='('+t+')';
 if(x.slin==='below')t='/'+t;if(x.slin==='above')t='\\'+t;if(x.tap)t='t'+t;if(x.grace&&x.gt!=='n')t=(x.gf??Math.max(0,n.f-2))+(x.gt==='s'?'/':(x.gf??0)<n.f?'h':'p')+t;
 if(x.bend){const tgt=n.f+Math.round(x.bamt||2);if(x.bend==='pb')t+='pb'+tgt;else if(x.bend==='pbr')t+='pb'+tgt+'r'+n.f;else{t+='b'+tgt;if(x.bend==='br')t+='r'+n.f;if(x.bend==='brb')t+='r'+n.f+'b'+tgt}}
 if(x.tr)t+='tr'+(x.trf??n.f+2);if(x.vib||x.wh==='vib')t+=x.vib===2?'~~':'~';if(x.harm&&x.harm!=='N')t+='*';
 const nx=I.next.get(n.id);if(nx&&x.leg)t+=nx.f>n.f?'h':nx.f<n.f?'p':'h';if(nx&&x.sl)t+=nx.f>=n.f?'/':'\\';if(x.slout)t+=x.slout==='down'?'\\':'/';return t}
function toText(c){const I=index(c),bq=barQ(c),res=.25,cols=Math.max(1,Math.round(bq/res)),bars=Math.ceil(Math.max(totalQ(c),bq)/bq-EPS),names=[5,4,3,2,1,0].map(s=>pc(c.tuning[s]).replace('♯','#').replace('♭','b'));
 const pad=Math.max(...names.map(n=>n.length));const head=[`${c.name}`,`Tempo ♩=${c.bpm} · ${c.ts[0]}/${c.ts[1]} · Tuning: ${c.tuningName} (${c.tuning.map(pc).join(' ')})${c.capo?` · Capo ${c.capo}`:''}`,`Written in Guitar Lab · Riff Vault`,''];
 const cell=[];for(let b=0;b<bars;b++){const tok=Array.from({length:6},()=>Array(cols).fill(''));const top={section:Array(cols).fill(''),chord:Array(cols).fill(''),lyric:Array(cols).fill(''),pm:Array(cols).fill(false),perc:Array(cols).fill(''),br:Array(cols).fill('')};
  (c.perc||[]).forEach(h=>{const q=h.t-b*bq;if(q<-1e-6||q>=bq-1e-6)return;const ci=clamp(Math.round(q/res),0,cols-1);top.perc[ci]=PERC_OF(h.k)[2]});
  c.notes.forEach(n=>{const q=n.t-b*bq;if(q<-1e-6||q>=bq-1e-6)return;const ci=clamp(Math.round(q/res),0,cols-1);tok[n.s][ci]=noteToken(c,n,I);if(n.x&&n.x.pm)top.pm[ci]=true;if(n.x&&n.x.brush)top.br[ci]=n.x.brush==='u'?'i↑':'i↓'});
  c.marks.forEach(m=>{const q=m.t-b*bq;if(q<-1e-6||q>=bq-1e-6)return;const ci=clamp(Math.round(q/res),0,cols-1);top[m.lane][ci]=(top[m.lane][ci]?top[m.lane][ci]+' ':'')+m.text});
  const w=Array(cols).fill(2);for(let ci=0;ci<cols;ci++){for(let s=0;s<6;s++)w[ci]=Math.max(w[ci],tok[s][ci].length+1)}cell.push({tok,top,w})}
 const lines=[...head],perLine=Math.max(1,Math.floor(96/(cell[0]?cell[0].w.reduce((a,b)=>a+b,0)+1:20)));
 for(let b0=0;b0<cell.length;b0+=perLine){const chunk=cell.slice(b0,b0+perLine);const row=(fn)=>chunk.map(cb=>cb.w.map((w,ci)=>fn(cb,ci,w)).join('')).join(' ');
  const lane=(k)=>{const r=' '.repeat(pad+1)+chunk.map(cb=>{let s='',carry='';cb.w.forEach((w,ci)=>{const txt=cb.top[k][ci];if(txt){carry=txt}const take=carry.slice(0,w);s+=take.padEnd(w,' ');carry=carry.slice(w)});return s}).join(' ');return r.trim()?r:null};
  const sec=lane('section'),ch=lane('chord'),pm=chunk.some(cb=>cb.top.pm.some(Boolean))?' '.repeat(pad+1)+row((cb,ci,w)=>cb.top.pm[ci]?'PM'.padEnd(w,'-'):' '.repeat(w)):null;
  const br=chunk.some(cb=>cb.top.br.some(Boolean))?' '.repeat(pad+1)+row((cb,ci,w)=>cb.top.br[ci]?cb.top.br[ci].padEnd(w,' '):' '.repeat(w)):null;
  lines.push(`Bars ${b0+1}–${b0+chunk.length}`);if(sec)lines.push(sec);if(ch)lines.push(ch);if(pm)lines.push(pm);if(br)lines.push(br);
  [5,4,3,2,1,0].forEach((s,i)=>lines.push(names[i].padEnd(pad,' ')+'|'+chunk.map(cb=>cb.w.map((w,ci)=>{const t=cb.tok[s][ci];return t?(t+'-'.repeat(w)).slice(0,w):'-'.repeat(w)}).join('')).join('|')+'|'));
  if(chunk.some(cb=>cb.top.perc.some(Boolean)))lines.push('P'.padEnd(pad+1,' ')+row((cb,ci,w)=>cb.top.perc[ci]?cb.top.perc[ci].padEnd(w,' '):' '.repeat(w)));
  const ly=lane('lyric');if(ly)lines.push(ly);lines.push('')}
 if(c.comments.length){lines.push('Comments');[...c.comments].sort((a,b)=>a.t0-b.t0).forEach(m=>lines.push(`- ${posLabel(c,m.t0)} → ${posLabel(c,m.t1)}: ${m.text.replace(/\n+/g,' ')}`));lines.push('')}
 lines.push('Key: h hammer-on · p pull-off · / \\ slide · b bend (to fret) · r release · pb pre-bend · ~ vibrato · x dead note · (n) ghost · <n> natural harmonic · * other harmonic · t tap · tr trill · PM palm mute'+(c.notes.some(n=>n.x&&n.x.brush)?' · i↓ i↑ index brush down / up':'')+((c.perc||[]).length?' · P row (percussion): T thumb slap, X palm hit, K body knock':''));return lines.join('\n')}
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
function xStop(){const P=XP.P;if(!P)return;P.on=false;clearInterval(P.timer);cancelAnimationFrame(XP.raf);XP.P=null;if(AU.ctx){const now=AU.ctx.currentTime;AU.voices.forEach(v=>{try{v.node.gain.cancelScheduledValues(now);v.node.gain.setTargetAtTime(0,now,.015)}catch(e){}})}AU.voices=[];if(P.onEnd)try{P.onEnd()}catch(e){}}
function xComp(P,f,t){const ev=compile(P.c,f,t);if(P.click)ev.push(...clickEvents(P.c,f,t));ev.sort((a,b)=>a.t-b.t||(a.off||0)-(b.off||0));return ev}
function xTick(P){if(!P.on)return;const ctx=AU.ctx,now=ctx.currentTime,horizon=now+.35;
 for(;;){if(P.idx>=P.ev.length){if(P.loop&&P.base+P.len<horizon){P.prev={base:P.base};P.base+=P.len;P.idx=0;P.ev=xComp(P,P.from,P.to);if(P.onLoop)try{P.onLoop(P.base)}catch(e){console.warn(e)}if(!P.ev.length)break;continue}break}
  const e=P.ev[P.idx],when=P.base+(e.t-P.from)*P.spq;if(when>horizon)break;const base=P.base,T=q=>base+(q-P.from)*P.spq;try{playEvent(P.c,e,T,P.loop?base+P.len:Infinity,P.spq)}catch(err){console.warn('Guitar playback',err)}P.idx++}
 if(!P.loop&&P.idx>=P.ev.length&&now>P.base+P.len+.4)xStop();pruneVoices()}
// Only the player copy receives gain. Authored notes and chord-only loops keep their level.
function xChordGain(creation, source, gain) {
 if(!Number.isFinite(gain)||gain>=1)return;
 const ids=new Set();
 let hasMelody=false;
 for(const note of source.notes){
  if(!note||typeof note!=='object')continue;
  if(note.chord!==true)hasMelody=true;
  else if(typeof note.id==='string')ids.add(note.id.slice(0,80));
 }
 if(!hasMelody||!ids.size)return;
 const level=clamp(gain,0,1);
 for(const note of creation.notes)if(ids.has(note.id))note.playbackGain=level;
}
async function playExt(c0,o={}){xStop();try{stopPlay()}catch(e){}const c=sanitize(c0);if(!c||!c.notes.length)return false;
 if(o.chordGain!=null)xChordGain(c,c0,o.chordGain);
 try{await audioReady();await loadGroup(TONES[c.tone].grp)}catch(e){if(o.onError)o.onError(e.message||'Audio could not start.');return false}
 if(o.shouldStart&&!o.shouldStart())return false;
 xStop();const ctx=AU.ctx,speed=clamp(+o.speed||1,.25,2),spq=60/(c.bpm*speed),end=Math.max(songEndQ(c),EPS),from=Math.max(0,+o.from||0),to=o.to!=null?Math.max(from+.05,+o.to):end+.05,loop=!!o.loop&&to-from>.05;
 const lead=.08+(o.countIn?barQ(c)*spq:0);if(o.countIn)for(let q=0;q<barQ(c)-1e-9;q+=beatQ(c))vClick(ctx.currentTime+.08+q*spq,q<1e-6);
 const P={on:true,c,from,to,loop,spq,base:ctx.currentTime+lead,click:!!o.click,idx:0,onEnd:o.onEnd||null,onLoop:o.onLoop||null};P.len=(to-from)*spq;P.ev=xComp(P,from,to);const st0=o.start!=null?+o.start:null;if(st0!=null&&st0>from&&st0<to){P.base-=(st0-from)*spq;P.idx=P.ev.findIndex(e=>e.t>=st0-1e-6);if(P.idx<0)P.idx=P.ev.length}XP.P=P;if(o.onStart)try{o.onStart({ctx,base:P.base,from,to,spq,loop,len:P.len,speed,out:AU.out||null})}catch(e){console.warn(e)}P.timer=setInterval(()=>xTick(P),35);xTick(P);
 if(o.onPos){const frame=()=>{if(!P.on)return;const now=ctx.currentTime,b=P.prev&&now<P.base?P.prev.base:P.base;let q=P.from+(now-b)/P.spq;if(q<P.from)q=P.from;if(q>P.to)q=P.to;try{o.onPos(q,now>=P.base)}catch(e){}XP.raf=requestAnimationFrame(frame)};XP.raf=requestAnimationFrame(frame)}return true}
async function hearExt(c0,ns){const c=sanitize({...c0,notes:ns});if(!c||!c.notes.length)return false;try{await audioReady();await loadGroup(TONES[c.tone].grp)}catch(e){return false}
 const from=Math.min(...c.notes.map(n=>n.t)),spq=60/c.bpm,base=AU.ctx.currentTime+.03,T=q=>base+(q-from)*spq;compile(c,from,Infinity).forEach(ev=>{try{playEvent(c,ev,T,Infinity,spq)}catch(e){}});return true}
/* the picking engine (22 Nov): get the guitar ready, schedule a creation under another player, or hush everything */
async function readyExt(tone){try{await audioReady();await loadGroup(TONES[TONES[tone]?tone:'clean'].grp);return true}catch(e){return false}}
/* A recording joins after the guitar effects, with the same output headroom. */
function outputExt(){const ctx=C.getAudioCtx();if(!ctx)return null;if(AU.ctx!==ctx){AU.ctx=ctx;buildChain()}return AU.out}
async function schedExt(c0,base,o={}){const c=sanitize(c0);if(!c||!c.notes.length)return false;
 if(o.chordGain!=null)xChordGain(c,c0,o.chordGain);
 try{await audioReady();await loadGroup(TONES[c.tone].grp)}catch(e){return false}
 const spq=+o.spq>0?+o.spq:60/c.bpm,T=q=>base+q*spq;compile(c,0,Infinity).forEach(ev=>{try{playEvent(c,ev,T,Infinity,spq)}catch(e){}});return true}
function hushExt(){if(!AU.ctx)return;const now=AU.ctx.currentTime;AU.voices.forEach(v=>{try{v.node.gain.cancelScheduledValues(now);v.node.gain.setTargetAtTime(0,now,.015)}catch(e){}});AU.voices=[]}
function importCreation(c0){const clean=sanitize(c0);if(!clean)return null;const c={...JSON.parse(JSON.stringify(c0)),...clean};c.id='rv'+uid();c.created=c.updated=Date.now();store.items.unshift(c);if(!persistNow()){store.items.shift();return null}return c.id}
W.GuitarLabVault={flush:persistNow,render:render_,stop:()=>stopPlay(),open:openCreation,_state:()=>({V,E,store}),toText:()=>V.c&&toText(V.c),tabOf:c=>{try{return toText(c)}catch(e){return ''}},
 playExt,stopExt:xStop,isPlayingExt:()=>!!(XP.P&&XP.P.on),hearExt,importCreation,readyExt,outputExt,schedExt,hushExt,tunings:()=>allTunings().map(([name,n])=>({name,n:n.slice()})),tones:()=>Object.entries(TONES).map(([k,v])=>({id:k,label:v.label})),
 list:()=>store.items.map(c=>({id:c.id,name:c.name,notes:c.notes.length,updated:c.updated})),get:id=>{const c=store.items.find(x=>x.id===id);return c?JSON.parse(JSON.stringify(c)):null}};
const sec0=$('vault');if(sec0&&sec0.classList.contains('active'))render_();
W.addEventListener('hashchange',()=>{if(/^#vault/.test(location.hash)&&$('vault')&&$('vault').classList.contains('active'))render_()});
})();
