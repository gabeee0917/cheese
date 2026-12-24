// Fixed 1912 blues strain: compare the actual prior/current app, not a copied scorer.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const {strain,load,take,chooseStyle,another,reportTake,snapshot}=require('./hz44.js');
const source=require('./harm/fixtures/memphis-first-strain.json');
const opening=require('./harm/fixtures/memphis-opening-figure.json');
const melody=strain(source),seed=JSON.parse(fs.readFileSync('ds-seed.json','utf8'));
const styles=['diatonic','borrowed','chromatic','jazz','pedal'];
assert.equal(melody.notes.length,72);
assert.equal(melody.notes.filter(n=>n.conn==='tie').length,5);
assert.equal(melody.notes.filter(n=>n.graceMidi!=null).length,3);
assert.equal(melody.notes.filter(n=>n.acc).length,5);
assert.deepEqual(melody.notes.slice(0,6),opening.notes);

async function app(browser,width,html){
 const context=await browser.newContext({viewport:{width,height:900}}),page=await context.newPage(),errors=[];
 page.on('pageerror',error=>errors.push(error.message));
 await page.route('https://guitar-lab-test.invalid/**',route=>route.fulfill({contentType:'text/html',
  body:route.request().url().endsWith('/seed')?'<title>Disposable test data</title>':html}));
 await page.goto('https://guitar-lab-test.invalid/seed');
 await page.evaluate(seed=>{for(const [key,value]of Object.entries(seed))localStorage.setItem(key,value)},seed);
 await page.goto('https://guitar-lab-test.invalid/current.html');
 await page.waitForFunction(()=>window.GuitarLabHzExamples);
 await page.evaluate(()=>document.querySelector('[data-tab=harmonizer]').click());
 return {context,page,errors};
}

async function comparisons(page,label){
 await load(page,melody);
 const report=[];
 for(const style of styles){
  await chooseStyle(page,style);
  report.push(await reportTake(page,melody,label+' '+style));
 }
 await chooseStyle(page,'borrowed');
 const first=await take(page,melody);
 await another(page);
 const alt=await take(page,melody);
 assert.notDeepEqual(alt.choices,first.choices,'Another option changes actual harmony');
 report.push(await reportTake(page,melody,label+' borrowed alternative'));
 return report;
}

(async()=>{
 const browser=await chromium.launch({args:['--autoplay-policy=no-user-gesture-required']});
 const html=fs.readFileSync('current.html','utf8'),report={};
 try{
  for(const width of[390,1440]){
   const {context,page,errors}=await app(browser,width,html),before=await snapshot(page);
   await load(page,opening);
   const why=page.locator('#hzResults .hzWhy');
   await why.evaluate(el=>el.open=true);
   const text=await why.locator('.hzApproach').textContent();
   assert.match(text,/approaches D by a semitone/);
   assert.match(text,/chord note on the beat over B♭/);
   assert.doesNotMatch(text,/other melody notes in this chord are passing/);
   assert.equal(await why.locator('.hzApproach').count(),1);
   const shape=page.locator('#hzResults .hzShape[data-ni="1"]');
   assert.match(await shape.evaluate(el=>el.getAttribute('data-gl-title')||el.title),/approaches D by a semitone/);
   await take(page,opening);
   if(process.env.HZ45_SCREENSHOTS){
    fs.mkdirSync(process.env.HZ45_SCREENSHOTS,{recursive:true});
    await why.screenshot({path:path.join(process.env.HZ45_SCREENSHOTS,`approach-${width}.png`)});
   }
   assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   for(const change of[{acc:2},{gap:.25},{conn:'tie'},{len:.75}]){
    const control={...opening,notes:opening.notes.map((n,i)=>i===1?{...n,...change}:n)};
    await load(page,control);
    assert.equal(await page.locator('#hzResults .hzWhy .hzApproach').count(),0);
   }
   await load(page,melody);
   await take(page,melody);
   if(width===1440)report.current=await comparisons(page,'current');
   const after=await snapshot(page);
   assert.deepEqual(after,before,'Disposable old saves and all other stored bytes survive');
   assert.deepEqual(errors,[]);
   console.log(`PASS chromatic approach, guards, complete fixed strain, storage and ${width} px layout`);
   await context.close();
  }
  if(process.env.HZ45_BASELINE_HTML){
   const {context,page,errors}=await app(browser,1440,fs.readFileSync(process.env.HZ45_BASELINE_HTML,'utf8'));
   report.baseline=await comparisons(page,'main');
   assert.deepEqual(errors,[]);
   await context.close();
  }
  console.log(JSON.stringify(report));
 }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
