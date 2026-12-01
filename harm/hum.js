/* ===== H15 Hum it: sing or hum a melody → notes ===== */
const HZ_HUM_SR=16000;
function hzHumOpt(){if(!hz.humOpt){let o=null;try{o=JSON.parse(localStorage.getItem('guitarlab-hz-hum')||'null')}catch(e){}hz.humOpt=Object.assign({snap:true,grid:'0.25',oct:'auto',click:true,put:'end'},o||{})}return hz.humOpt}
function hzHumOptSave(){try{localStorage.setItem('guitarlab-hz-hum',JSON.stringify(hz.humOpt))}catch(e){}}
/* YIN pitch of one frame (x at 16 kHz) → {f (Hz, 0 = none), p (clarity 0..1), rms} */
function hzYin(x){const N=x.length,W=Math.floor(N/2);let rms=0;for(let i=0;i<N;i++)rms+=x[i]*x[i];rms=Math.sqrt(rms/N);if(rms<.003)return {f:0,p:0,rms};
 const tMin=Math.floor(HZ_HUM_SR/1100),tMax=Math.min(W-1,Math.floor(HZ_HUM_SR/65)),d=new Float32Array(tMax+2);
 for(let t=1;t<=tMax+1;t++){let s=0;for(let i=0;i<W;i++){const v=x[i]-x[i+t];s+=v*v}d[t]=s}
 let run=0;d[0]=1;for(let t=1;t<=tMax+1;t++){run+=d[t];d[t]=run?d[t]*t/run:1}
 let tau=-1;for(let t=tMin;t<=tMax;t++){if(d[t]<.12){while(t+1<=tMax&&d[t+1]<d[t])t++;tau=t;break}}
 if(tau<0){let bt=-1,bv=1;for(let t=tMin;t<=tMax;t++)if(d[t]<bv){bv=d[t];bt=t}if(bv>.3)return {f:0,p:0,rms};tau=bt}
 const a=d[tau-1]??d[tau],b=d[tau],c=d[tau+1]??d[tau],den=a+c-2*b,sh=den?(a-c)/(2*den):0;return {f:HZ_HUM_SR/(tau+clamp(sh,-1,1)),p:clamp(1-b,0,1),rms}}
/* frames → notes in beats */
function hzHumFrames(data){const hop=160,win=640,out=[];for(let i=0;i+win<=data.length;i+=hop){const r=hzYin(data.subarray(i,i+win));out.push({t:(i+win/2)/HZ_HUM_SR,...r})}return out}
function hzHumNotes(fr,o,spb,t0){if(!fr.length)return [];const mx=Math.max(...fr.map(f=>f.rms)),thr=Math.max(.006,mx*.08);
 const mid=fr.map(f=>f.f>0&&f.p>.55&&f.rms>thr?69+12*Math.log2(f.f/440):null);
 const sm=mid.map((v,i)=>{if(v==null)return null;const w=[];for(let k=-2;k<=2;k++){const u=mid[i+k];if(u!=null)w.push(u)}w.sort((a,b)=>a-b);return w[Math.floor(w.length/2)]});
 const segs=[],med=a=>{const w=a.slice().sort((x,y)=>x-y);return w[Math.floor(w.length/2)]};let cur=null,gap=0,pend=[];
 const close=endI=>{if(cur){if(endI!=null)cur.b=fr[endI].t;if(cur.ms.length>=4)segs.push(cur)}cur=null;pend=[]};
 const open=(i,vals)=>{cur={a:fr[i].t,b:fr[i].t,ms:vals.slice(),pk:fr[i].rms}};
 for(let i=0;i<sm.length;i++){const v=sm[i];
  if(v==null){if(cur&&++gap>4)close();continue}gap=0;
  if(!cur){open(i,[v]);continue}
  const lo=Math.min(fr[i-1]?.rms??1,fr[i-2]?.rms??1,fr[i-3]?.rms??1);
  if(fr[i].rms>lo*2.2&&lo<cur.pk*.35&&cur.ms.length>=4){close(i-1);open(i,[v]);continue}
  if(Math.abs(v-med(cur.ms))>.6){pend.push(i);const pv=pend.map(k=>sm[k]);if(pend.length>=3&&Math.max(...pv)-Math.min(...pv)<.8){const st=pend[0];close(st-1);open(st,pv);cur.b=fr[i].t}continue}
  if(pend.length){pend.forEach(k=>cur.ms.push(sm[k]));pend=[]}cur.ms.push(v);cur.b=fr[i].t;if(fr[i].rms>cur.pk)cur.pk=fr[i].rms}
 close();
 const {K}=hzKey(),S=hzScalePcs();let notes=segs.map(s=>{const k=s.ms.length,core=s.ms.slice(Math.floor(k*.2),Math.max(Math.floor(k*.2)+1,Math.ceil(k*.8))).sort((a,b)=>a-b);const m=core[Math.floor(core.length/2)];return {a:s.a-.015,b:s.b+.015,mf:m}}).filter(n=>n.b-n.a>=.07);
 if(!notes.length)return [];
 let sh=0;if(o.oct==='auto'){const ms=notes.map(n=>n.mf).sort((a,b)=>a-b),med=ms[Math.floor(ms.length/2)];sh=Math.round((67-med)/12)*12}else sh=+o.oct*12;
 notes.forEach(n=>{let m=Math.round(n.mf+sh);if(o.snap&&!S.includes(mod(m))){const up=m+1,dn=m-1;m=Math.abs(n.mf+sh-up)<Math.abs(n.mf+sh-dn)?up:dn;if(!S.includes(mod(m)))m=S.includes(mod(m+1))?m+1:m-1}n.m=clamp(m,HZ_LO,HZ_HI)});
 const g=o.grid==='off'?0:o.grid==='t8'?1/3:+o.grid,q=x=>g?Math.round(x/g)*g:Math.round(x*48)/48;
 let ev=notes.map(n=>{const a=q((n.a-t0)/spb),b=q((n.b-t0)/spb);return {m:n.m,t:+a.toFixed(4),len:+Math.max(g||1/16,b-a).toFixed(4),fresh:true}}).filter(e=>e.t>-.01);
 const seen=new Map();ev.forEach(e=>{const k=Math.round(e.t*1e3);const p=seen.get(k);if(!p||e.len>p.len)seen.set(k,e)});ev=[...seen.values()].sort((a,b)=>a.t-b.t);
 for(let i=0;i<ev.length-1;i++)if(ev[i].t+ev[i].len>ev[i+1].t)ev[i].len=Math.max(g||1/16,+(ev[i+1].t-ev[i].t).toFixed(4));
 // merge repeated same-pitch notes split by a tiny dip
 const out=[];ev.forEach(e=>{const p=out.at(-1);if(p&&p.m===e.m&&Math.abs(p.t+p.len-e.t)<1e-4&&e.len<=(g||.25)&&false){p.len+=e.len}else out.push(e)});return out}
function hzHumResult(){const H=hz.hum;if(!H||!H.frames)return [];const o=hzHumOpt();let t0=H.t0??0;const spb=60/hzBpmNow();
 if(H.src==='file'||H.free){const first=H.frames.find(f=>f.f>0&&f.p>.55);t0=first?first.t-.03:0;const ev=hzHumNotes(H.frames,o,spb,t0);if(!ev.length)return ev;const s=ev[0].t;ev.forEach(e=>e.t=+(e.t-s).toFixed(4));return ev}
 return hzHumNotes(H.frames,o,spb,t0)}
/* ---- live: microphone ---- */
async function hzHumRec(){if(hz.humRec){hzHumStop();return}const o=hzHumOpt();stopAll();
 if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){hzHumNoMic('This browser can’t use a microphone here.');return}
 const ctx=await ready($('hzStatus'));if(!ctx)return;let stream;try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}})}catch(e){hzHumNoMic(e&&e.name==='NotAllowedError'?'The microphone is blocked for this page.':'No microphone was found.');return}
 const srcN=ctx.createMediaStreamSource(stream),an=ctx.createAnalyser();an.fftSize=2048;srcN.connect(an);const sr=ctx.sampleRate,bpm=hzBpmNow(),spb=60/bpm,bar=hzBarLen(),bt=hzBeatLen();
 const start=ctx.currentTime+.15+(o.click?bar*spb:0);if(o.click){for(let q=0;q<bar+64*bar;q+=bt){const at=ctx.currentTime+.15+q*spb,acc=Math.abs(q/bar-Math.round(q/bar))<1e-6;if(window.GuitarLabMetroClick)window.GuitarLabMetroClick(at,acc?'accent':'beat');else if(C.tick)C.tick(at,acc)}}
 const R={ctx,stream,srcN,an,start,click:o.click,frames:[],buf:new Float32Array(an.fftSize),ratio:sr/HZ_HUM_SR,max:start+64*bar*spb};hz.humRec=R;hz.hum=null;
 R.timer=setInterval(()=>{const now=ctx.currentTime;if(now>R.max){hzHumStop();return}an.getFloatTimeDomainData(R.buf);const n=Math.floor(R.buf.length/R.ratio),x=new Float32Array(n);for(let i=0;i<n;i++){const a=Math.floor(i*R.ratio),b=Math.min(R.buf.length,Math.floor((i+1)*R.ratio));let s=0;for(let k=a;k<b;k++)s+=R.buf[k];x[i]=s/Math.max(1,b-a)}
  const y=hzYin(x.subarray(Math.max(0,n-640)));const t=now-.02;if(t>=start-.05)R.frames.push({t:t-start,...y});R.live=y;hzHumDraw()},16);
 hzIdeasRender();hzSay(o.click?'Count-in… then sing or hum your melody in time with the click. Press Stop when you’re done.':'Recording: sing or hum your melody. Press Stop when you’re done.');hzHumDrawLoop()}
function hzHumNoMic(msg){hz.humRec=null;hzSay(msg+' You can record a voice memo on your phone instead and bring it in with “Use a recording…”.');hzIdeasRender()}
function hzHumStop(){const R=hz.humRec;if(!R)return;hz.humRec=null;clearInterval(R.timer);try{R.stream.getTracks().forEach(t=>t.stop())}catch(e){}try{R.srcN.disconnect()}catch(e){}stopAllOld();
 hz.hum={src:'mic',frames:R.frames,t0:0,free:!R.click};const ev=hzHumResult();hzIdeasRender();hzSay(ev.length?`Heard ${ev.length} notes. Check them below, then add them to your line.`:'Didn’t hear any clear notes. Sing a little louder or closer to the microphone, one clear syllable per note (“da da da”).')}
/* ---- a recording (voice memo) ---- */
async function hzHumFile(file){if(!file)return;if(file.size>40e6){hzSay('That file is too long. Use a clip under a few minutes.');return}hzSay(`Listening to “${file.name}”…`);
 try{const ab=await file.arrayBuffer(),buf=await hzBkDecode(ab,HZ_HUM_SR);const d=buf.getChannelData(0);if(buf.duration>300){hzSay('That recording is over 5 minutes. Use a shorter clip.');return}
  await new Promise(r=>setTimeout(r,20));hz.hum={src:'file',frames:hzHumFrames(d),name:file.name};const ev=hzHumResult();hzIdeasRender();hzSay(ev.length?`Heard ${ev.length} notes in “${file.name}”. Check them below, then add them to your line.`:'Didn’t hear any clear notes in that recording.')}catch(e){hzSay('Couldn’t read that file as audio. Try an MP3, WAV or M4A.')}}
/* ---- live pitch picture ---- */
function hzHumDrawLoop(){if(!hz.humRec)return;hzHumDraw();requestAnimationFrame(hzHumDrawLoop)}
function hzHumDraw(){const cv=$('hzHumCv'),R=hz.humRec;if(!cv||!R)return;const dpr=window.devicePixelRatio||1,W=cv.clientWidth||600,H=cv.clientHeight||110;if(cv.width!==Math.round(W*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}const x=cv.getContext('2d');x.setTransform(dpr,0,0,dpr,0,0);x.clearRect(0,0,W,H);
 const cs=getComputedStyle(cv),ink=cs.getPropertyValue('--ink').trim()||'#222',acc=cs.getPropertyValue('--accent').trim()||'#2f6',hair=cs.getPropertyValue('--hair').trim()||'#ddd';
 const now=R.ctx.currentTime-R.start,span=8,X=t=>W-6-(now-t)/span*(W-12);const vs=R.frames.filter(f=>f.t>now-span&&f.f>0&&f.p>.55).map(f=>69+12*Math.log2(f.f/440));const c0=vs.length?vs.reduce((a,b)=>a+b,0)/vs.length:57,lo=Math.round(c0)-7,hi=lo+14,Y=m=>H-6-(m-lo)/(hi-lo)*(H-12);
 x.strokeStyle=hair;x.lineWidth=1;x.font='10px sans-serif';x.fillStyle=ink;x.globalAlpha=.55;const {K}=hzKey();let ly=1e9;for(let m=lo;m<=hi;m++){if(!hzInScale(m))continue;x.beginPath();x.moveTo(30,Y(m));x.lineTo(W,Y(m));x.stroke();if(ly-Y(m)>=11){x.fillText(DN(mod(m-K)),6,Y(m)+3.5);ly=Y(m)}}x.globalAlpha=1;
 if(now<0){x.fillStyle=ink;x.font='600 14px sans-serif';x.fillText(`Count-in… ${Math.ceil(-now/(60/hzBpmNow()))}`,40,H/2+5);return}
 const spb=60/hzBpmNow();x.strokeStyle=hair;for(let b=Math.ceil((now-span)/spb);b*spb<=now;b++){if(b<0)continue;const xx=X(b*spb);x.globalAlpha=b%hzBarLen()===0?.9:.35;x.beginPath();x.moveTo(xx,0);x.lineTo(xx,H);x.stroke()}x.globalAlpha=1;
 x.fillStyle=acc;R.frames.forEach(f=>{if(f.t<now-span||!(f.f>0&&f.p>.55))return;const m=69+12*Math.log2(f.f/440);x.fillRect(X(f.t)-1.5,Y(m)-1.5,3,3)});
 const l=R.live;if(l){x.fillStyle=ink;x.font='700 13px sans-serif';x.textAlign='right';x.fillText(l.f>0&&l.p>.55?`${C.noteName(Math.round(69+12*Math.log2(l.f/440)))}`:'…',W-8,16);x.textAlign='left'}}
function hzId_hum(p){const o=hzHumOpt();const inp=document.createElement('input');inp.type='file';inp.accept='audio/*,.mp3,.wav,.m4a,.aac,.ogg,.oga,.flac,.opus,.webm,video/mp4,.mp4';inp.hidden=true;inp.addEventListener('change',()=>{const f=inp.files&&inp.files[0];inp.value='';hzHumFile(f)});p.append(inp);
 p.append(hzP('Sing or hum your melody (one clear “da” per note works best). Guitar Lab hears the notes and writes them in. No microphone here? Record a voice memo on your phone and bring it in.'));
 const a=el('div','hzHLActs');const rb=btn(hz.humRec?'■ Stop':'● Sing it now','btn small primary',hzHumRec,'Record from the microphone, in time with a click');rb.id='hzHumBtn';a.append(rb,btn('Use a recording…','btn small',()=>inp.click(),'Bring in a voice memo or any recording of you singing'));p.append(a);
 if(hz.humRec){const cv=document.createElement('canvas');cv.id='hzHumCv';cv.className='hzHumCv';cv.setAttribute('aria-label','What the microphone hears');p.append(cv);return}
 const opts=el('div','hzChips');[['snap','Snap to the key'],['click','Click while I sing']].forEach(([k,t])=>opts.append(btn((o[k]?'✓ ':'')+t,'hzChip'+(o[k]?' on':''),()=>{o[k]=!o[k];hzHumOptSave();hzIdeasRender()},k==='snap'?'Round each note to the nearest note of the key':'Count in and play a click so the notes land on the beat')));p.append(hzRow('Options',opts));
 const gs=el('div','hzSeg');[['0.5','8th notes'],['0.25','16th notes'],['t8','Triplets'],['off','As sung']].forEach(([k,t])=>gs.append(btn(t,'hzSegBtn'+(o.grid===k?' on':''),()=>{o.grid=k;hzHumOptSave();hzIdeasRender()},'Where the notes snap in time')));p.append(hzRow('Rhythm',gs));
 const os=el('div','hzSeg');[['auto','Best for guitar'],['0','As sung'],['1','Octave up'],['2','2 octaves up']].forEach(([k,t])=>os.append(btn(t,'hzSegBtn'+(o.oct===k?' on':''),()=>{o.oct=k;hzHumOptSave();hzIdeasRender()},'Which octave the notes go in')));p.append(hzRow('Octave',os));
 if(!hz.hum)return;const ev=hzHumResult();if(!ev.length){p.append(hzP('No clear notes in the last take. Try again a little louder, one syllable per note.'));return}
 const {K}=hzKey(),span=Math.max(...ev.map(e=>e.t+e.len));const P0={a:Math.max(0,hz.notes.length-1),b:Math.max(0,hz.notes.length-1),t0:0,t1:hzEndBeat(),span:0,ev:[]};
 const card={name:hz.hum.src==='file'?`From “${hz.hum.name}”`:'What you sang',meta:`${ev.length} notes · ${hzLenLabel(+span.toFixed(3))} beats`,ev,desc:ev.slice(0,12).map(e=>DN(mod(e.m-K))).join(' ')+(ev.length>12?' …':'')};
 const put=how=>{const L=hzEndBeat(),bar=hzBarLen();if(how==='replace'){if(hzLockBlock())return;hzSnapshot();const add=hzNotesFromEv(ev,0);hzWriteTimeline(add);hzSelectSet(add.map(x=>x.n));hzChanged()}else{const at=how==='cursor'?hzCursor().t:Math.ceil(L/bar-1e-6)*bar;const Px={a:hz.notes.length,b:hz.notes.length,t0:at,t1:at,span:0,ev:[]};if(how==='cursor'){Px.t1=at}const tm=hzTiming();if(hzLockBlock())return;hzSnapshot();const list=tm.map(q=>({...q}));list.forEach(q=>{if(q.t>=at-1e-6)q.t=+(q.t+span).toFixed(4)});const add=hzNotesFromEv(ev,at);hzWriteTimeline([...list,...add]);hzSelectSet(add.map(x=>x.n));hzChanged()}hz.hum=null;hzIdeasRender();hzSay(`Added ${ev.length} notes. Fix any note by dragging it or tapping the neck; Undo takes them all out.`)};
 hzCards(p,[card],{orig:null,hear:c=>{const at=Math.ceil(hzEndBeat()/hzBarLen()-1e-6)*hzBarLen();hzAudition({a:0,b:0,t0:at,t1:at,span:0,ev:[]},c.ev,'end')},acts:[['Add at the end',()=>put('end'),'Add after your line',true],['At the cursor',()=>put('cursor'),'Add where the cursor is (later notes move along)'],['Replace my line',()=>put('replace'),'Use only these notes'],['Try again',()=>{hz.hum=null;hzIdeasRender()},'Throw this take away']]})}
