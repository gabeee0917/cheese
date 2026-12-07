const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
(async()=>{
 let saved;
 const window={};window.self=window;window.top=window;
 const document={createElement:()=>({click(){},remove(){}}),body:{append(){}}};
 vm.runInNewContext(fs.readFileSync(require.resolve('../dist/assets/legacy-1.js'),'utf8'),{window,document,Blob,URL:{createObjectURL(blob){saved=blob;return'blob:qa';},revokeObjectURL(){}},setTimeout(){}});
 const source=Uint8Array.from({length:256},(_,i)=>i);
 await window.glSave(new Blob([source],{type:'audio/wav'}),'test.wav','audio/wav');
 assert.deepEqual(new Uint8Array(await saved.arrayBuffer()),source,'Binary exports must preserve every byte');
 await window.glSave('{"hello":"music"}','test.json','application/json');
 assert.equal(await saved.text(),'{"hello":"music"}');
 console.log('PASS binary-safe audio and text downloads.');
})().catch(e=>{console.error(e);process.exitCode=1;});
