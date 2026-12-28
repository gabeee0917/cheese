// Real guitar output: leave headroom without reshaping the written performance.
const assert=require('node:assert/strict'),fs=require('node:fs');
const {chromium}=require('playwright');
const {strain,load,take,chooseStyle,another,snapshot}=require('./hz44.js');
const {renderPhrase}=require('./hz42.js');
const bank=require('./harm/fixtures/familiar-melodies.json').melodies;
const memphis=strain(require('./harm/fixtures/memphis-first-strain.json'));
const melodies=[memphis,bank[1],bank.find(m=>m.id==='jingle-bells-maddock-verse')];
const regression={id:'earlier-accented-3-2-1',key:0,mode:'major',ts:[4,4],lead:0,
 notes:[{m:64,len:1,acc:2},{m:62,len:1},{m:60,len:2}]};
const styles=['diatonic','borrowed','chromatic','jazz','pedal'];
const seed=JSON.parse(fs.readFileSync('ds-seed.json','utf8'));
const trim=10**(-3/20),options={sampleRate:process.argv.includes('--48k')?48000:44100,deterministic:true,captureAttacks:true},routeDelay=process.argv.includes('--late-route-check')?3500:0;

async function app(browser,width,html){
 const context=await browser.newContext({viewport:{width,height:900}}),page=await context.newPage(),errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.route('https://guitar-lab-test.invalid/**',route=>route.fulfill({contentType:'text/html',
  body:route.request().url().endsWith('/seed')?'<title>Disposable headroom checks</title>':html}));
 await page.goto('https://guitar-lab-test.invalid/seed');
 await page.evaluate(seed=>{for(const [key,value]of Object.entries(seed))localStorage.setItem(key,value)},seed);
 await page.goto('https://guitar-lab-test.invalid/current.html');
 await page.waitForFunction(()=>window.GuitarLabHzExamples);
 await page.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());
 return {context,page,errors};
}

// Tap both sides of the output gain in one render. Independent compressor or
// convolution renders have small DSP differences; simultaneous taps let us
// compare every sample, including room tails, against its actual input.
async function probe(page){
 await page.evaluate(()=>{
  const Native=OfflineAudioContext,check=window.__hz46={linear:false};
  window.OfflineAudioContext=function(...args){
   const linear=check.linear,ctx=new Native(linear?4:args[0],...args.slice(1));
   const start=ctx.startRendering.bind(ctx),compressor=ctx.createDynamicsCompressor.bind(ctx);
   let input;
   ctx.createDynamicsCompressor=()=>input=compressor();
   ctx.startRendering=async()=>{
    const output=GuitarLabVault.outputExt();
    if(output.context!==ctx)throw Error('Output must belong to this render context');
    const gain=output.gain.value;
    if(linear){
     output.disconnect(ctx.destination);
     const merger=ctx.createChannelMerger(4);
     for(const [node,offset]of[[output,0],[input,2]]){
      const split=ctx.createChannelSplitter(2);node.connect(split);
      for(let c=0;c<2;c++)split.connect(merger,c,offset+c);
     }
     merger.connect(ctx.destination);
    }
    const buffer=await start();
    if(linear){
     let error=0,peak=0,energy=0,aboveFullScale=0;
     const stereo=ctx.createBuffer(2,buffer.length,buffer.sampleRate);
     for(let c=0;c<2;c++){
      const a=buffer.getChannelData(c+2),b=buffer.getChannelData(c);
      stereo.copyToChannel(b,c);
      for(let i=0;i<a.length;i++){
       error=Math.max(error,Math.abs(b[i]-a[i]*gain));
       peak=Math.max(peak,Math.abs(a[i]));energy+=a[i]*a[i];
       if(Math.abs(a[i])>1)aboveFullScale++;
      }
     }
     check.result={gain,error,samples:buffer.length*2,prior:{peak,aboveFullScale,rms:Math.sqrt(energy/(buffer.length*2))}};
     return stereo;
    }
    return buffer;
   };
   return ctx;
  };
  window.OfflineAudioContext.prototype=Native.prototype;
 });
}

async function render(page,creation,chordGain,linear=false,captureGainEnvelopes=false){
 await page.evaluate(linear=>{__hz46.linear=linear;__hz46.result=null},linear);
 const audio=await renderPhrase(page,creation,{...options,chordGain,captureGainEnvelopes});
 assert.ok(audio.peak>1e-5&&audio.peak<1,`Sample peak ${audio.peak}`);
 assert.equal(audio.nonfinite,0);assert.equal(audio.aboveFullScale,0);
 if(!linear)return {audio};
 const scale=await page.evaluate(()=>__hz46.result);
 assert.ok(Math.abs(scale.gain-trim)<1e-7);
 // Float DSP rounding must stay well below one 16-bit PCM count (1/32768).
 assert.ok(scale.error<1e-6,`Uniform scaling error ${scale.error}`);
 assert.ok(Math.abs(audio.peak-scale.prior.peak*trim)<1e-7);
 return {audio,scale};
}

async function recordingRoute(page){
 await page.evaluate(async()=>{
  // A recording can be the first sound, before the Vault warms guitar samples.
  await GuitarLabCore.prepareAudio();
  const ctx=GuitarLabCore.getAudioCtx(),hz=GuitarLabHzDebug().hz;
  const buf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
  // Silent disposable recording exercises routing without using a personal file.
  hz.bk={name:'Disposable routing check.wav',buf,dur:2,offset:0,vol:.42,on:true,peaks:new Float32Array(200)};
  const connect=AudioNode.prototype.connect;
  window.__hz46Routes=[];
  window.__hz46RecordingStarts=[];
  AudioNode.prototype.connect=function(destination,...args){
   if(this instanceof GainNode&&destination===GuitarLabVault.outputExt())__hz46Routes.push(this);
   return connect.call(this,destination,...args);
  };
  const start=AudioBufferSourceNode.prototype.start;
  AudioBufferSourceNode.prototype.start=function(...args){
   const result=start.apply(this,args);
   if(this.buffer===hz.bk.buf)__hz46RecordingStarts.push({shared:GuitarLabVault.outputExt(),out:hz.bkInfo?.out,ctx:this.context});
   return result;
  };
  document.getElementById('hzIdeas').open=true;
 });
 await page.locator('#hzIdTabs .hzTechTab[data-k="back"]').click();
 await page.locator('#hzBkSoloBtn').click();
 if(routeDelay)await page.waitForTimeout(routeDelay);
 // A short recording may finish before a busy host observes its active flag.
 // Retain evidence of the actual native start, not a snapshot of playing state.
 await page.waitForFunction(()=>__hz46RecordingStarts.length===1);
 assert.equal(await page.evaluate(()=>__hz46Routes.length),1,'Recording solo uses shared output');
 assert.ok(await page.evaluate(()=>__hz46RecordingStarts[0].ctx===__hz46RecordingStarts[0].shared.context));
 assert.ok(Math.abs(await page.evaluate(()=>__hz46Routes[0].gain.value)-.42)<1e-6,'Recording volume is retained');
 await page.evaluate(()=>{if(GuitarLabHzDebug().hz.bkSoloS)document.getElementById('hzBkSoloBtn').click()});
 const creation=await page.evaluate(()=>GuitarLabSongflow.creation('full'));
 await page.evaluate(()=>{window.__hz46Routes=[]});
 await page.locator('#hzEdPlay').click();
 if(routeDelay)await page.waitForTimeout(routeDelay);
 await page.waitForFunction(()=>__hz46RecordingStarts.length===2);
 assert.equal(await page.evaluate(()=>__hz46Routes.length),1,'Recording with guitar uses shared output');
 assert.ok(await page.evaluate(()=>__hz46RecordingStarts[1].out===__hz46RecordingStarts[1].shared));
 await page.evaluate(()=>{if(GuitarLabHzDebug().hz.playing)document.getElementById('hzEdPlay').click()});
 return {notes:creation.notes.length,recordingVolume:.42};
}

(async()=>{
 const browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 const html=fs.readFileSync('current.html','utf8'),report=[];
 try{
  for(const width of[390,1440]){
   const {context,page,errors}=await app(browser,width,html),before=await snapshot(page);
   await probe(page);
   if(width===1440){
    for(const melody of melodies){
     await load(page,melody);
     for(const style of styles){
      await chooseStyle(page,style);const {creation}=await take(page,melody);
      report.push({id:melody.id,style,chordGain:1,...await render(page,creation,1,style==='diatonic')});
     }
     await chooseStyle(page,'borrowed');const first=await take(page,melody);await another(page);
     const alternative=await take(page,melody);
     assert.notDeepEqual(alternative.choices,first.choices);
     report.push({id:melody.id,style:'borrowed alternative',chordGain:1,...await render(page,alternative.creation,1)});
     console.log(`PASS complete ${melody.id}: five styles and a distinct alternative`);
    }
    await load(page,memphis);
    const {creation}=await take(page,memphis);
    const mixedUnity=await render(page,creation,1,false,true),mixedLower=await render(page,creation,.7,false,true);
    assert.notDeepEqual(mixedUnity.audio.gainEnvelopes,mixedLower.audio.gainEnvelopes,'The probe detects a real accompaniment-level change');
    for(const chordGain of[.7,.85])report.push({id:memphis.id,style:'diatonic',chordGain,...await render(page,creation,chordGain,true)});
    for(const onlyChord of[false,true]){
     const part={...creation,notes:creation.notes.filter(n=>!!n.chord===onlyChord)};
     const unity=await render(page,part,1,true,true),lower=await render(page,part,.7,false,true);
     // Independent compressor/convolver renders can differ at float rounding.
     // Compare the actual gain schedules exactly, including constant output
     // gains; the simultaneous tap above still checks every output sample.
     assert.ok(unity.audio.gainEnvelopes.some(g=>g.events.length),'Native gain automation was captured');
     assert.deepEqual(unity.audio.gainEnvelopes,lower.audio.gainEnvelopes,'Chord control leaves isolated-part gain schedules unchanged');
     const {gainEnvelopes,...audio}=unity.audio;
     report.push({id:memphis.id,style:onlyChord?'chord solo':'melody solo',...unity,audio,gainSchedules:gainEnvelopes.length});
    }
   }
   await load(page,regression);const {creation}=await take(page,regression);
   report.push({id:regression.id,width,...await render(page,creation,.7,true)});
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   await recordingRoute(page);
   assert.deepEqual(await snapshot(page),before,'All old save bytes remain unchanged');
   assert.deepEqual(errors,[]);
   console.log(`PASS output headroom, fixed melody, recording routes, saved bytes and ${width} px layout`);
   await context.close();
  }
  console.log(JSON.stringify({renders:report,subjectiveListening:false,sampleRate:options.sampleRate,routeObservationDelayMs:routeDelay,engine:'Native guitar compile/playEvent; stereo OfflineAudioContext'}));
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
