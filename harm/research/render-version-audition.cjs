/* Render an identified public-domain benchmark through Hear A/B and the app's
   shared guitar compile/synthesis engine. Output must be outside public Git.
   Native rendering is not a subjective listening assessment. Requires Playwright. */
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'../..'),args=Object.fromEntries(process.argv.slice(2).map(s=>{const i=s.indexOf('=');return [s.slice(0,i),s.slice(i+1)]}));
const output=args['--output-dir']&&path.resolve(args['--output-dir']),id=args['--melody'],styles=(args['--styles']||'diatonic,jazz').split(',');
assert.ok(output&&!output.startsWith(root+path.sep)&&output!==root,'Choose --output-dir outside the source repository');
const melody=JSON.parse(fs.readFileSync(path.join(root,'harm/fixtures/familiar-melodies.json'),'utf8')).melodies.find(m=>m.id===id);assert.ok(melody,'Choose an identified fixture with --melody');assert.equal(styles.length,2);assert.ok(styles.every(s=>['diatonic','borrowed','chromatic','jazz','planing','pedal'].includes(s)));
fs.mkdirSync(output,{recursive:true});const realRoot=fs.realpathSync(root),realOutput=fs.realpathSync(output);assert.ok(realOutput!==realRoot&&!realOutput.startsWith(realRoot+path.sep),'Output must resolve outside the source repository');for(const f of ['guitar-lab-'+id+'-ab.wav',id+'-render.json'])assert.ok(!fs.existsSync(path.join(output,f)),'Output already exists: '+f+'; choose a fresh output directory');const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
(async()=>{const browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});try{
 const context=await browser.newContext({acceptDownloads:true,viewport:{width:1440,height:900}}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(pathToFileURL(path.join(root,'current.html')).href);await page.waitForFunction(()=>window.GuitarLabHzExamples);
 await page.evaluate(id=>{document.querySelector('[data-tab=harmonizer]').click();GuitarLabHzExamples.load(id);const h=GuitarLabHzDebug().hz;h.arr='smart';h.voice='top';h.view.ringAll=false;h.view.strum='pluck';h.view.tone='clean';h.view.speed=1;
  for(const [k,v]of Object.entries({hzBpm:'80',hzRhythm:'bar',hzVocab:'sevenths',hzEnding:'home',hzTexture:'auto',hzPos:'any'}))document.getElementById(k).value=v;document.getElementById('hzOpen').checked=true;document.getElementById('hzIdeas').open=true},id);
 await page.click('#hzIdTabs [data-k="ver"]');
 for(const style of styles){await page.evaluate(style=>{const d=GuitarLabHzDebug();d.hz.style=style;d.compute();d.ensure(GuitarLabHzDebug().opt)},style);await page.getByRole('button',{name:'+ Save as a new version',exact:true}).click()}
 await page.evaluate(()=>{window.__auditionPlay=GuitarLabVault.playExt;GuitarLabVault.playExt=async(c,o)=>{window.__audition={c,offset:GuitarLabHzDebug().hz.verPreview.pair.offset};return true}});await page.click('#hzVerHear');
 const audition=await page.evaluate(()=>__audition);await page.getByRole('button',{name:'■ Stop comparison',exact:true}).click();await page.evaluate(()=>GuitarLabVault.playExt=__auditionPlay);
 const filename='guitar-lab-'+id+'-ab.wav',download=page.waitForEvent('download');
 const metrics=await page.evaluate(async({filename})=>{
  const {c,offset}=__audition,V=GuitarLabVault,C=GuitarLabCore;const ready=await V.readyExt(c.tone);if(!ready)throw Error('Shared guitar samples could not load');
  const end=Math.max(...c.notes.map(n=>n.t+n.d)),rate=44100,base=.05,spq=60/c.bpm,seconds=base+end*spq+2,
   audio=new OfflineAudioContext(2,Math.ceil(seconds*rate),rate),prepare=C.prepareAudio,get=C.getAudioCtx,rng=Math.random;
  let seed=1234567;Math.random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  C.prepareAudio=async()=>{};C.getAudioCtx=()=>audio;audio.resume=async()=>{};
  let buffer;try{if(!await V.schedExt(c,base,{spq}))throw Error('Shared scheduling failed');buffer=await audio.startRendering()}finally{C.prepareAudio=prepare;C.getAudioCtx=get;Math.random=rng}
  const channels=[buffer.getChannelData(0),buffer.getChannelData(1)];let peak=0,sum=0;for(const ch of channels)for(const value of ch){if(!Number.isFinite(value))throw Error('Non-finite rendered sample');peak=Math.max(peak,Math.abs(value));sum+=value*value}
  if(peak<1e-5)throw Error('Silent guitar render');const gain=Math.min(1,.89/peak),bytes=new ArrayBuffer(44+buffer.length*4),dv=new DataView(bytes),str=(p,s)=>{for(let i=0;i<s.length;i++)dv.setUint8(p+i,s.charCodeAt(i))};
  str(0,'RIFF');dv.setUint32(4,36+buffer.length*4,true);str(8,'WAVEfmt ');dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,2,true);dv.setUint32(24,rate,true);dv.setUint32(28,rate*4,true);dv.setUint16(32,4,true);dv.setUint16(34,16,true);str(36,'data');dv.setUint32(40,buffer.length*4,true);
  let pos=44,clipped=0;for(let i=0;i<buffer.length;i++)for(const ch of channels){const value=ch[i]*gain;if(Math.abs(value)>=1)clipped++;dv.setInt16(pos,Math.round(Math.max(-1,Math.min(1,value))*(value<0?32768:32767)),true);pos+=2}
  const a=document.createElement('a'),url=URL.createObjectURL(new Blob([bytes],{type:'audio/wav'}));a.href=url;a.download=filename;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
  const stats=(from,to)=>{let sq=0,mx=0,count=0;for(const ch of channels)for(let i=Math.max(0,Math.floor(from*rate));i<Math.min(ch.length,Math.ceil(to*rate));i++){const value=ch[i]*gain;sq+=value*value;mx=Math.max(mx,Math.abs(value));count++}return {peak:mx,rms:Math.sqrt(sq/count)}};
  return {seconds:buffer.duration,sampleRate:rate,channels:2,pcmBits:16,sharedOutputGain:gain,clippedPcmSamples:clipped,originalPeak:peak,outputPeak:peak*gain,rms:Math.sqrt(sum/(buffer.length*2))*gain,
   secondTakeBeat:offset,secondTakeSeconds:base+offset*spq,takes:[stats(base,base+offset*spq),stats(base+offset*spq,seconds)],audioEngine:'GuitarLabVault.readyExt/schedExt → compile/playEvent → native OfflineAudioContext',subjectiveListening:false};
 },{filename});
 const file=path.join(output,filename),temporary=await(await download).path();assert.ok(temporary,'Native download was not available');fs.copyFileSync(temporary,file,fs.constants.COPYFILE_EXCL);assert.equal(metrics.clippedPcmSamples,0);assert.deepEqual(errors,[]);
 const report={melody:melody.id,title:melody.title,edition:melody.edition,source:melody.source,sourceBlob:melody.sourceBlob,notes:melody.notes.length,phraseEnds:melody.phraseEnds,styles,
  bpm:audition.c.bpm,tone:audition.c.tone,texture:'smart',performance:'pluck, written note lengths, fixed programmed melody/chord levels',eventSha256:sha(JSON.stringify(audition.c)),file:filename,bytes:fs.statSync(file).size,wavSha256:sha(fs.readFileSync(file)),...metrics,
  sources:Object.fromEntries(['harm/ideas.js','harm/play.js','vault/vault-text.js'].map(f=>[f,sha(fs.readFileSync(path.join(root,f)))])),builtHtmlSha256:sha(fs.readFileSync(path.join(root,'current.html')))};
 fs.writeFileSync(path.join(output,id+'-render.json'),JSON.stringify(report,null,2)+'\n',{flag:'wx'});console.log(JSON.stringify(report,null,2));await context.close();
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
