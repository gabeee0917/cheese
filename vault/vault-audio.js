
/* ---------- audio ---------- */
const AU={ctx:null,out:null,clean:null,drive:null,groups:{},loading:{},voices:[],P:null,noise:null};
async function audioReady(){await C.prepareAudio();const ctx=C.getAudioCtx();if(!ctx)throw Error('Audio is not available in this browser.');if(ctx.state==='suspended')await ctx.resume();if(AU.ctx!==ctx){AU.ctx=ctx;buildChain()}return ctx}
function buildChain(){const ctx=AU.ctx;const out=ctx.createGain();out.gain.value=.9;const comp=ctx.createDynamicsCompressor();comp.threshold.value=-16;comp.ratio.value=3;comp.attack.value=.004;comp.release.value=.2;
 // Leave 3 dB after compressor makeup gain; keep the voice balance and accents.
 AU.out=ctx.createGain();AU.out.gain.value=10**(-3/20);out.connect(comp).connect(AU.out).connect(ctx.destination);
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
 const t=Math.max(when,ctx.currentTime+.003),lvl=clamp(vel,0,1.6)*.5*smp.g*(o.level||1)*(c.playbackGain??1),dur=o.cutAtRest?o.dur:Math.max(.02,o.dur||.5),end=t+dur;
 const atk=o.cutAtRest?Math.min(o.attack||.003,dur/2):o.attack||.003,settle=Math.max(atk,.04);
 amp.gain.setValueAtTime(0,t);amp.gain.linearRampToValueAtTime(lvl,t+atk);
 // A short pre-rest note must not return to its sustaining level after release.
 if(!o.cutAtRest||settle<dur)amp.gain.setTargetAtTime(lvl*(o.floor??.32),t+settle,o.tau||1.1);
 amp.gain.setTargetAtTime(0,end,o.rel||.035);
 const playable=(smp.buf.duration-smp.off)/smp.rate;try{src.start(t,smp.off);src.stop(Math.min(end+.45,t+playable+.05))}catch(e){}
 track(amp,end+.5);return {src,amp,leg,t,end,lvl,D:src.detune}}
function noiseHit(c,when,{f=1800,q=.9,type='bandpass',dur=.03,level=.35,bus}={}){const ctx=AU.ctx,s=ctx.createBufferSource();s.buffer=AU.noise;const b=ctx.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;const g=ctx.createGain(),t=Math.max(when,ctx.currentTime+.003);level*=c.playbackGain??1;
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(level,t+.002);g.gain.setTargetAtTime(0,t+.004,dur/3);s.connect(b).connect(g).connect(bus||busFor(c));s.start(t);s.stop(t+dur+.15);track(g,t+dur+.2)}
function sineChime(when,freq,level,dur){const ctx=AU.ctx,o=ctx.createOscillator(),g=ctx.createGain(),t=Math.max(when,ctx.currentTime+.003);o.type='sine';o.frequency.value=freq;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(level,t+.004);g.gain.setTargetAtTime(0,t+.01,dur/3.2);o.connect(g).connect(AU.clean);o.start(t);o.stop(t+dur+.3);track(g,t+dur+.4)}
const mtof=m=>440*Math.pow(2,(m-69)/12);
/* (4 Dec 2026) fingerstyle percussion: thumb slap = a low thump with a little string rattle (kick), palm hit = a bright chunk (snare),
   body knock = a short woody tone (woodblock) */
function thump(c,when,f0,f1,dur,level){const ctx=AU.ctx,o=ctx.createOscillator(),g=ctx.createGain(),t=Math.max(when,ctx.currentTime+.003);o.type='sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur*.8);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(level,t+.003);g.gain.setTargetAtTime(0,t+.006,dur/3.5);o.connect(g).connect(busFor(c));o.start(t);o.stop(t+dur+.25);track(g,t+dur+.3)}
function percHit(c,when,h){const v=clamp(h.v||.85,.05,1);
 if(h.k==='palm'){noiseHit(c,when,{f:1900,q:.7,dur:.11,level:.55*v});noiseHit(c,when,{type:'highpass',f:4200,q:.7,dur:.06,level:.28*v});noiseHit(c,when,{type:'lowpass',f:240,q:.8,dur:.05,level:.35*v});return}
 if(h.k==='knock'){thump(c,when,240,170,.08,.55*v);noiseHit(c,when,{f:950,q:2.2,dur:.03,level:.22*v});return}
 thump(c,when,105,48,.16,.85*v);noiseHit(c,when,{type:'lowpass',f:150,q:.8,dur:.12,level:.7*v});noiseHit(c,when,{f:330,q:1.3,dur:.06,level:.28*v});noiseHit(c,when,{type:'highpass',f:3000,q:.7,dur:.012,level:.1*v})}
async function hearPerc(h){const c=V.c;if(!c||isPlaying())return;try{await audioReady()}catch(e){return}percHit(c,AU.ctx.currentTime+.02,h)}

/* compile the song into pluck events. Legato chains (H/P, legato slides) become one voice. */
function compile(c,from,to){const by=[[],[],[],[],[],[]];c.notes.forEach(n=>by[n.s].push(n));by.forEach(a=>a.sort((x,y)=>x.t-y.t));
 const strumOff=new Map(),groups=new Map();c.notes.forEach(n=>{const k=Math.round(n.t*1000);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(n)});
 groups.forEach(g=>{const br=g.map(n=>n.x&&n.x.brush).find(Boolean);if(br&&g.length>1&&!g.some(n=>n.x&&n.x.strum)){[...g].sort((a,b)=>br==='u'?b.s-a.s:a.s-b.s).forEach((n,i)=>strumOff.set(n.id,i*.011));return}/* index brush: a quick soft roll */
  const st=g.map(n=>n.x&&n.x.strum).find(Boolean);if(!st||g.length<2)return;const order=[...g].sort((a,b)=>st==='up'||st==='arpD'?b.s-a.s:a.s-b.s),gap=st.startsWith('arp')?.075:.016;order.forEach((n,i)=>strumOff.set(n.id,i*gap))});
 const ev=[];
 for(let s=0;s<6;s++){const a=by[s];let i=0;while(i<a.length){const n=a[i],chain=[n];let j=i;const link=x=>x.x&&(x.x.leg||x.x.sl==='legato')&&!x.x.dead&&!x.x.harm&&!x.x.trem;while(j+1<a.length&&link(a[j])){chain.push(a[j+1]);j++}
   const nextPick=a[j+1];i=j+1;if(n.t<from-1e-6||n.t>=to-1e-9)continue;
   ev.push({t:n.t,off:strumOff.get(n.id)||0,s,chain,choke:nextPick?nextPick.t:Infinity,nextPick})}}
 ev.sort((x,y)=>x.t-y.t||x.off-y.off);return ev}
function clickEvents(c,from,to){const out=[],bt=beatQ(c),bq=barQ(c);for(let q=Math.ceil(from/bt-1e-6)*bt;q<to-1e-9;q+=bt)out.push({t:q,click:true,accent:Math.abs(q/bq-Math.round(q/bq))<1e-6});return out}
/* schedule one compiled event. T(q) maps song quarter-notes to audio time; cap = latest end (loop edge). */
function vClick(at,accent){return W.GuitarLabMetroClick?W.GuitarLabMetroClick(at,accent?'accent':'beat'):C.tick(at,accent)}
function playEvent(c,ev,T,cap,spq){if(ev.click){vClick(T(ev.t),ev.accent);return}if(ev.perc){percHit(c,T(ev.t),ev.perc);return}
 const n0=ev.chain[0],x0=n0.x||{},cutAtRest=x0.cutAtRest,tune=c.tuning[ev.s]+c.capo,P=n=>tune+n.f,off=ev.off;let st=T(n0.t)+off;
 // A slow arpeggio can put a string's attack after the intended release.
 if(cutAtRest&&Math.max(st,AU.ctx.currentTime+.003)>=Math.min(cap,T(n0.t+n0.d)))return;
 if(n0.playbackGain!=null)c={...c,playbackGain:n0.playbackGain};
 const accMul=x0.acc===2?1.6:x0.acc?1.32:1,vel0=clamp(n0.v*(x0.ghost?.35:1)*accMul*(x0.pick==='u'?.92:1)*(x0.tap||x0.hfn?.8:1)*(x0.slap?1.15:1)*(x0.pop?1.25:1)*(x0.brush?.82:1),.03,1.6);
 if(x0.brush)noiseHit(c,st,{type:'highpass',f:3600,q:.7,dur:.014,level:.07*vel0});/* the fingernail on the string */
 const lastN=ev.chain[ev.chain.length-1],lx=lastN.x||{};let endQ=lastN.t+(lx.stac?lastN.d*.45:lastN.d);let end=lx.lr?Math.min(T(ev.choke===Infinity?endQ+8:ev.choke),T(endQ)+6):T(endQ);
 if(ev.choke!==Infinity)end=Math.min(end,T(ev.choke)+.012);end=Math.min(end,cap);if(x0.pm)end=Math.min(end,st+Math.max(.09,Math.min(.24,(T(n0.t+n0.d)-st))));
 /* rake: muted clicks across neighbouring strings first */
 if(x0.rake){for(let k=1;k<=3;k++){const s2=ev.s-k>=0?ev.s-k:null;if(s2==null)break;const m=c.tuning[s2]+c.capo+n0.f;voice(c,st-k*.024,m,vel0*.45,{dur:.035,lp:900,rel:.01});noiseHit(c,st-k*.024,{level:.12*vel0,dur:.02})}}
 if(x0.perc){noiseHit(c,st,{type:'lowpass',f:170,q:.8,dur:.12,level:.9*vel0});noiseHit(c,st,{type:'highpass',f:2500,q:.7,dur:.02,level:.2*vel0});return}
 if(x0.dead){noiseHit(c,st,{f:1900,q:1,dur:.028,level:.32*vel0});voice(c,st,P(n0),vel0*.55,{dur:.045,lp:800,rel:.012,floor:.1,tau:.02});return}
 if(x0.harm){const p=x0.harm==='N'?tune+(NH_PITCH[n0.f]??n0.f+12):x0.harm==='P'?P(n0)+19:P(n0)+12,d=Math.max(.25,Math.min(end-st,3.2));
  if(x0.harm==='P'){const v=voice(c,st,p,vel0*.95,{dur:d,hp:700,bp:mtof(p),bpq:2.2,level:1.1,tau:.9});if(v&&x0.vib)vibrato(v.D,st+.08,st+d,x0.vib===2?55:25)}
  else{voice(c,st,p,vel0*.8,{dur:d,hp:900,tau:.8,floor:.25,level:.9});sineChime(st,mtof(p),.13*vel0*(c.playbackGain??1),Math.min(d,2.4))}return}
 if(x0.trem){const r=(4/(x0.trem||16))*spq,last=Math.min(T(n0.t+n0.d),cap);let k=0;for(let q=st;q<last-.005;q+=r,k++)voice(c,q,P(n0),vel0*(k%2?.78:.9),{dur:Math.min(r*.95,last-q),lp:x0.pm?900:null,rel:.012});return}
 if(x0.slap)noiseHit(c,st,{type:'highpass',f:2600,dur:.02,level:.25*vel0});if(x0.pop)noiseHit(c,st,{type:'highpass',f:3400,dur:.02,level:.3*vel0});
 /* grace note */
 let base=P(n0),gStart=null;if(x0.grace){const gf=x0.gf??Math.max(0,n0.f-2),gp=tune+gf,gl=Math.min(.075,.45*spq);if(x0.gt==='n'){voice(c,st-gl,gp,vel0*.8,{dur:gl,rel:.015})}else{base=gp;gStart=st;st-=gl}}
 /* slide in */
 let preCents=0;if(x0.slin)preCents=(x0.slin==='below'?-1:1)*100*clamp(+x0.sid||5,1,12);
 const sw=x0.swell?Math.max(.08,(end-st)*.6):null;
 const lp=x0.pm?750:(x0.ghost?2400:(x0.pick==='u'?4800:null));
 const sit=x0.slin?clamp(+x0.sit||.07,.02,.4):0,dur=end-(cutAtRest?Math.max(st,AU.ctx.currentTime+.003):st-sit);if(cutAtRest&&dur<=0)return;
 const v=voice(c,st-sit,base,vel0,{dur,cutAtRest,attack:sw||(x0.tap||x0.hfn?.012:.003),lp,lpq:x0.pm?.9:.7,tau:x0.pm?.06:(TONES[c.tone].natural?3:1.1),floor:x0.pm?.05:(TONES[c.tone].natural?1:.32),bright:x0.pop?6:x0.slap?4:null});if(!v)return;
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
async function startPlay(o){o=o&&typeof o==='object'&&!('type' in o)?o:{};const c=V.c;if(!c)return;stopPlay();const btn=$('rvPlay');if(btn)btn.textContent='Loading…';
 try{await audioReady();await loadGroup(TONES[c.tone].grp)}catch(e){status(e.message||'Audio could not start.');if(btn)btn.textContent='▶ Play';return}
 const loop=o.to==null&&E.loopOn&&E.loop&&E.loop[1]-E.loop[0]>EPS;const end=Math.max(songEndQ(c),EPS);let from=o.from!=null?o.from:loop?E.loop[0]:(E.cur.t>=end-EPS?0:E.cur.t);const to=o.to!=null?o.to:loop?E.loop[1]:end+.05;
 if(!loop&&o.from==null){/* start on the nearest earlier note start so a note under the cursor sounds */const prevStarts=c.notes.filter(n=>n.t<=from+1e-6&&n.t+n.d>from).map(n=>n.t);if(prevStarts.length)from=Math.min(from,Math.min(...prevStarts))}
 const speed=o.ramp?o.ramp.start:E.speed,ctx=AU.ctx,spq=60/(c.bpm*speed),lead=.08+(E.countIn?barQ(c)*spq:0);const base=ctx.currentTime+lead;
 if(E.countIn){for(let q=0;q<barQ(c)-1e-9;q+=beatQ(c))vClick(ctx.currentTime+.08+q*spq,q<1e-6)}
 const P=AU.P={on:true,c,from,to,loop,spq,base,len:(to-from)*spq,ev:compileAll(c,from,to),idx:0,iter:0,speed,ramp:loop&&o.ramp?o.ramp:null};
 P.timer=setInterval(()=>schedTick(P),35);schedTick(P);if(btn){btn.textContent='■ Stop';btn.setAttribute('aria-label','Stop (Space)')}
 const ph=$('rvPlayhead');if(ph)ph.hidden=false;cancelAnimationFrame(E.raf);const frame=()=>{if(!P.on)return;drawPlayhead(P);E.raf=requestAnimationFrame(frame)};E.raf=requestAnimationFrame(frame)}
function compileAll(c,from,to){const ev=compile(c,from,to);if(E.click)ev.push(...clickEvents(c,from,to));(c.perc||[]).forEach(h=>{if(h.t>=from-1e-6&&h.t<to-1e-9)ev.push({t:h.t,off:0,perc:h})});ev.sort((a,b)=>a.t-b.t||(a.off||0)-(b.off||0));return ev}
function schedTick(P){if(!P.on)return;const ctx=AU.ctx,now=ctx.currentTime,horizon=now+.35;
 for(;;){if(P.idx>=P.ev.length){if(P.loop){if(P.base+P.len<horizon){P.prev={base:P.base,spq:P.spq};P.base+=P.len;P.iter++;P.idx=0;if(P.ramp&&P.speed<P.ramp.end-1e-9){P.speed=Math.min(P.ramp.end,Math.round((P.speed+P.ramp.step)*1000)/1000);P.spq=60/(P.c.bpm*P.speed);P.len=(P.to-P.from)*P.spq}P.ev=compileAll(P.c,P.from,P.to);if(!P.ev.length)break;continue}}break}
  const e=P.ev[P.idx],when=P.base+(e.t-P.from)*P.spq;if(when>horizon)break;const base=P.base,T=q=>base+(q-P.from)*P.spq;try{playEvent(P.c,e,T,P.loop?base+P.len:Infinity,P.spq)}catch(err){console.warn('Riff Vault playback',err)}P.idx++}
 if(!P.loop&&P.idx>=P.ev.length&&now>P.base+P.len+.4)stopPlay(true);pruneVoices()}
function drawPlayhead(P){const c=P.c,now=AU.ctx.currentTime,seg=P.prev&&now<P.base?P.prev:P;let q=P.from+(now-seg.base)/seg.spq;if(q<P.from)q=P.from;if(q>P.to)q=P.to;
 if(P.ramp&&now>=P.base&&P.shownIter!==P.iter){P.shownIter=P.iter;status(`Building up speed · pass ${P.iter+1} · ${Math.round(P.speed*100)}%${P.speed>=P.ramp.end-1e-9?' (full speed)':''}`)}neckPlay(q);const ph=$('rvPlayhead'),sc=$('rvScroll');if(!ph||!sc)return;const x=GEO.X0+q*c.view.zoom;ph.style.transform=`translateX(${x}px)`;
 const pos=$('rvPos');if(pos)pos.textContent=`${posLabel(c,q)} · ${fmtTime(q*msPerQ(c))}`;
 if(E.follow&&!E.drag){const vx=x-sc.scrollLeft;if(vx>sc.clientWidth-60||vx<GEO.X0){sc.scrollLeft=Math.max(0,x-GEO.X0-40)}}}
function stopPlay(natural){const P=AU.P;if(P){P.on=false;clearInterval(P.timer)}cancelAnimationFrame(E.raf);if(AU.ctx){const now=AU.ctx.currentTime;AU.voices.forEach(v=>{try{v.node.gain.cancelScheduledValues(now);v.node.gain.setTargetAtTime(0,now,.015)}catch(e){}})}AU.voices=[];
 const b=$('rvPlay');if(b){b.textContent='▶ Play';b.setAttribute('aria-label','Play (Space)')}const ph=$('rvPlayhead');if(ph)ph.hidden=true;updatePos();E.neckKey=null;renderNeck();if(natural)status('Done. Now try playing it yourself.')}
function updatePos(){const c=V.c,pos=$('rvPos');if(!c||!pos||isPlaying())return;pos.textContent=`${posLabel(c,E.cur.t)} · ${fmtTime(E.cur.t*msPerQ(c))}`}
async function playNotes(ns){const c=V.c;if(!c||!ns.length)return;stopPlay();try{await audioReady();await loadGroup(TONES[c.tone].grp)}catch(e){status(e.message);return}
 const ids=new Set(ns.map(n=>n.id)),from=Math.min(...ns.map(n=>n.t)),to=Math.max(...ns.map(n=>n.t+n.d)),spq=60/(c.bpm*E.speed),base=AU.ctx.currentTime+.06,T=q=>base+(q-from)*spq;
 const tmp={...c,notes:ns.slice()};compile(tmp,from,to+1e-6).forEach(ev=>playEvent(tmp,ev,T,Infinity,spq))}
async function hearNote(n,quick){const c=V.c;if(!c)return;if(isPlaying())return;try{await audioReady();await loadGroup(TONES[c.tone].grp)}catch(e){return}const spq=60/(c.bpm*E.speed),base=AU.ctx.currentTime+.03,T=q=>base+(q-n.t)*spq;
 const one={...n,d:quick?Math.min(n.d,1.5):n.d,x:{...n.x,leg:false,sl:n.x&&n.x.sl==='legato'?false:n.x&&n.x.sl}};playEvent(c,{t:n.t,off:0,s:n.s,chain:[one],choke:Infinity},T,Infinity,spq)}
async function hearOpen(s){const c=V.c;if(!c)return;try{await audioReady();await loadGroup(TONES[c.tone].grp)}catch(e){return}voice(c,AU.ctx.currentTime+.03,c.tuning[s]+c.capo,.7,{dur:1.2})}
