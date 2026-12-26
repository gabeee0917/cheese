// Reproduce the familiar-melody and separate tone/texture headroom sweep.
// node harm/research/audit-mix-headroom.cjs [built-html] [scratch-report.json]
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'../..');
const {strain,load,take,chooseStyle,another}=require(path.join(root,'hz44.js'));
const {renderPhrase}=require(path.join(root,'hz42.js'));
const bank=require(path.join(root,'harm/fixtures/familiar-melodies.json')).melodies;
const melodies=[...bank,strain(require(path.join(root,'harm/fixtures/memphis-first-strain.json'))),
 strain(require(path.join(root,'harm/fixtures/handy-first-strain.json'))),
 {id:'earlier-3-2-1',lead:0,ts:[4,4],key:0,mode:'major',notes:[{m:64,len:1,acc:2},{m:62,len:1},{m:60,len:2}]}];
(async()=>{
 const browser=await chromium.launch();const out=[];
 try{
  const page=await browser.newPage();
  await page.goto('file://'+path.resolve(process.argv[2]||path.join(root,'current.html')));
  await page.waitForFunction(()=>window.GuitarLabHzExamples);
  await page.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());
  const run=async(melody,style,creation,chordGain=1,tone='clean',texture='pluck')=>{
   const audio=await renderPhrase(page,{...creation,tone},{sampleRate:44100,deterministic:true,chordGain});
   out.push({id:melody.id,style,chordGain,tone,texture,audio,creation});
   console.error(melody.id,style,tone,texture,chordGain,audio.peak.toFixed(6),audio.aboveFullScale);
   if(process.argv[3])fs.writeFileSync(process.argv[3],JSON.stringify(out));
  };
  for(const melody of melodies){
   await load(page,melody);
   for(const style of['diatonic','borrowed','chromatic','jazz','pedal']){
    await chooseStyle(page,style);const {creation}=await take(page,melody);
    await run(melody,style,creation);
    if(melody.id.startsWith('memphis'))await run(melody,style,creation,.7);
   }
   await chooseStyle(page,'borrowed');await another(page);
   await run(melody,'borrowed alternative',(await take(page,melody)).creation);
  }
  const memphis=melodies.find(m=>m.id.startsWith('memphis'));
  await load(page,memphis);
  for(const texture of['down','up','arpU','arpD','pluck']){
   await page.evaluate(strum=>{GuitarLabHzDebug().hz.view.strum=strum},texture);
   const {creation}=await take(page,memphis);
   for(const tone of['clean','bright','warm','nylon','crunch'])await run(memphis,'diatonic',creation,1,tone,texture);
  }
  console.log(JSON.stringify({renders:out,subjectiveListening:false}));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
