/* Deterministic disposable C3 fake microphone input for ap2/mt1.
   Existing files are retained. The ignored WAV contains no personal recording. */
const fs=require('node:fs'),path=require('node:path');
const arg=process.argv.find(x=>x.startsWith('--output=')),file=arg?path.resolve(arg.slice(9)):path.resolve(__dirname,'../../testdata/c3pluck.wav');
if(fs.existsSync(file)){console.log('Existing native microphone fixture retained.');process.exit(0)}
const rate=48000,seconds=12,frames=rate*seconds,freq=440*2**((48-69)/12),b=Buffer.alloc(44+frames*2);
b.write('RIFF',0);b.writeUInt32LE(b.length-8,4);b.write('WAVEfmt ',8);b.writeUInt32LE(16,16);b.writeUInt16LE(1,20);b.writeUInt16LE(1,22);b.writeUInt32LE(rate,24);b.writeUInt32LE(rate*2,28);b.writeUInt16LE(2,32);b.writeUInt16LE(16,34);b.write('data',36);b.writeUInt32LE(frames*2,40);
for(let i=0;i<frames;i++){const t=i/rate,age=t%1.5,env=Math.min(1,age/.008)*Math.exp(-age),x=env*(.36*Math.sin(2*Math.PI*freq*t)+.12*Math.sin(4*Math.PI*freq*t)+.06*Math.sin(6*Math.PI*freq*t)+.03*Math.sin(8*Math.PI*freq*t));b.writeInt16LE(Math.round(x*32767),44+i*2)}
fs.mkdirSync(path.dirname(file),{recursive:true});try{fs.writeFileSync(file,b,{flag:'wx'});console.log('Prepared synthetic C3 native microphone fixture (ignored WAV).')}catch(e){if(e.code!=='EEXIST')throw e;console.log('Native microphone fixture created elsewhere; retained.')}
