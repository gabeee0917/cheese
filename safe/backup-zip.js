/* Full backup as one .zip (2 Dec 2026). Inside:
   guitar-lab-backup.json  the restore file (the same data the .json backup always had)
   riffs/…txt              a readable tab of every riff in the Riff Vault
   chord-shapes.txt        every saved chord shape as text
   recordings/…            the backing recording you write over in the Melody harmonizer (it lives outside the .json)
   README.txt              what this is and how to restore it
   Restore takes the .zip (or an older .json) and only adds what this browser does not have. */
(()=>{'use strict';const W=window;
const T=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc=b=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=T[(c^b[i])&255]^(c>>>8);return (c^0xFFFFFFFF)>>>0};
const enc=s=>new TextEncoder().encode(s),dec=b=>new TextDecoder().decode(b);
const LAST='gl-last-full-backup',BK_DB='guitarlab-hz-backing';
function dos(d){return {t:(d.getHours()<<11)|(d.getMinutes()<<5)|(d.getSeconds()>>1),d:((d.getFullYear()-1980)<<9)|((d.getMonth()+1)<<5)|d.getDate()}}
/* store-only zip of many files (names in UTF-8) */
function zip(files){const now=dos(new Date()),parts=[],cen=[];let off=0;
 for(const f of files){const fn=enc(f.name),d=f.data,c=crc(d),n=d.length;
  const lh=new DataView(new ArrayBuffer(30));lh.setUint32(0,0x04034b50,true);lh.setUint16(4,20,true);lh.setUint16(6,0x0800,true);lh.setUint16(10,now.t,true);lh.setUint16(12,now.d,true);lh.setUint32(14,c,true);lh.setUint32(18,n,true);lh.setUint32(22,n,true);lh.setUint16(26,fn.length,true);
  const ch=new DataView(new ArrayBuffer(46));ch.setUint32(0,0x02014b50,true);ch.setUint16(4,20,true);ch.setUint16(6,20,true);ch.setUint16(8,0x0800,true);ch.setUint16(12,now.t,true);ch.setUint16(14,now.d,true);ch.setUint32(16,c,true);ch.setUint32(20,n,true);ch.setUint32(24,n,true);ch.setUint16(28,fn.length,true);ch.setUint32(42,off,true);
  parts.push(lh,fn,d);cen.push(ch,fn);off+=30+fn.length+n}
 const cs=cen.reduce((a,x)=>a+x.byteLength,0),eo=new DataView(new ArrayBuffer(22));
 eo.setUint32(0,0x06054b50,true);eo.setUint16(8,files.length,true);eo.setUint16(10,files.length,true);eo.setUint32(12,cs,true);eo.setUint32(16,off,true);
 return new Blob([...parts,...cen,eo],{type:'application/zip'})}
/* read a zip: stored files, and deflated ones (a zip re-made by Windows or macOS) */
async function inflate(u8){const ds=new DecompressionStream('deflate-raw');const out=await new Response(new Blob([u8]).stream().pipeThrough(ds)).arrayBuffer();return new Uint8Array(out)}
async function unzip(ab){const u=new Uint8Array(ab),v=new DataView(ab);let e=-1;for(let i=u.length-22;i>=Math.max(0,u.length-70000);i--)if(v.getUint32(i,true)===0x06054b50){e=i;break}
 if(e<0)throw Error('This file is not a readable .zip.');
 const count=v.getUint16(e+10,true);let p=v.getUint32(e+16,true);const out=new Map();
 for(let k=0;k<count;k++){if(v.getUint32(p,true)!==0x02014b50)break;const meth=v.getUint16(p+10,true),cs=v.getUint32(p+20,true),nl=v.getUint16(p+28,true),xl=v.getUint16(p+30,true),cl=v.getUint16(p+32,true),lo=v.getUint32(p+42,true);
  const name=dec(u.subarray(p+46,p+46+nl));p+=46+nl+xl+cl;if(name.endsWith('/'))continue;
  const start=lo+30+v.getUint16(lo+26,true)+v.getUint16(lo+28,true),raw=u.subarray(start,start+cs);
  if(meth===0)out.set(name,raw);else if(meth===8)out.set(name,await inflate(raw))}
 return out}
const safeName=s=>String(s||'untitled').replace(/[\\/:*?"<>|\u0000-\u001f]+/g,' ').replace(/\s+/g,' ').trim().slice(0,60)||'untitled';
const read=k=>{try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}};
function idb(mode,fn){return new Promise(res=>{try{if(typeof indexedDB==='undefined')return res(null);const r=indexedDB.open(BK_DB,1);r.onupgradeneeded=()=>{try{r.result.createObjectStore('t')}catch(e){}};
 r.onerror=()=>res(null);r.onsuccess=()=>{const db=r.result;try{const tx=db.transaction('t',mode),q=fn(tx.objectStore('t'));tx.oncomplete=()=>{db.close();res(q&&q.result)};tx.onerror=tx.onabort=()=>{db.close();res(null)}}catch(e){db.close();res(null)}}}catch(e){res(null)}})}
function riffFiles(){const v=read('guitarlab-vault-v1'),items=v&&Array.isArray(v.items)?v.items:[],V=W.GuitarLabVault,out=[];
 items.forEach((c,i)=>{if(!c||typeof c!=='object')return;let tab='';try{tab=V&&V.tabOf?V.tabOf(c)||'':''}catch(e){}
  const head=`${c.name||'Untitled riff'}\n${c.bpm||''} BPM · ${(c.ts||[4,4]).join('/')} · ${c.tuningName||'Standard'}${c.capo?' · capo '+c.capo:''}\n\n`;
  out.push({name:`riffs/${String(i+1).padStart(2,'0')} ${safeName(c.name)}.txt`,data:enc((tab||head+'(no tab: open it in the Riff Vault)')+'\n')})});return out}
function shapesFile(){const v=read('guitarlab-voicings-v1');if(!v||typeof v!=='object')return null;const C=W.GuitarLabCore,lines=['Guitar Lab · your saved chord shapes (low E string first, x = not played)',''];
 for(const [k,list] of Object.entries(v)){if(!Array.isArray(list)||!list.length)continue;const [r,q]=k.split('|');let name=k;try{if(C&&C.chordName&&C.CHORDS[q])name=C.chordName(+r,q)}catch(e){}
  lines.push(name);for(const s of list)if(s&&Array.isArray(s.frets))lines.push(`  ${s.frets.map(f=>f==null?'x':f).join(' ').padEnd(18)} ${s.name||''}`);lines.push('')}
 return lines.length>2?{name:'chord-shapes.txt',data:enc(lines.join('\n'))}:null}
const README=d=>`Guitar Lab backup · ${d}

guitar-lab-backup.json   everything you made: riffs, chord shapes, progressions, melodies, fills,
                         practice, notes, skill map and settings. This is what Restore reads.
riffs/                   a readable tab of every riff in your Riff Vault
chord-shapes.txt         your saved chord shapes as text
recordings/              your Melody harmonizer backing recording and Riff Lab reference recordings

To restore: open Guitar Lab, go to Settings, then Keep a copy, then Restore backup, and choose this .zip.
Restore only adds what that browser does not have yet, so nothing already there is lost.
API keys and other credentials are never included.
`;
W.glSaveBackupZip=async function(data,date){const files=[{name:'guitar-lab-backup.json',data:enc(JSON.stringify(data,null,2))}];
 try{files.push(...riffFiles())}catch(e){}try{const s=shapesFile();if(s)files.push(s)}catch(e){}
 try{const rec=await idb('readonly',st=>st.get('cur'));if(rec&&rec.bytes){const f=safeName(rec.name||'recording');files.push({name:'recordings/'+f,data:new Uint8Array(rec.bytes)},{name:'recordings/recording.json',data:enc(JSON.stringify({name:rec.name||f,type:rec.type||'',file:f}))})}}catch(e){}
 if(W.GuitarLabWritingRecordings)files.push(...await W.GuitarLabWritingRecordings.files());
 files.push({name:'README.txt',data:enc(README(date))});
 const blob=zip(files),name=`guitar-lab-backup-${date}.zip`;
 try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist().then(p=>{W.__glPersisted=p}).catch(()=>{})}catch(e){}
 let framed=true;try{framed=W.self!==W.top}catch(e){}
 let r='unavailable';
 if(framed&&W.glDownload)r=await W.glDownload(name,blob);
 else{try{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);r='saved'}catch(e){r='unavailable'}}
 if(r==='saved')try{localStorage.setItem(LAST,new Date().toISOString())}catch(e){}
 W.__glLastZip={name,files:files.map(f=>f.name),size:blob.size};return r};
/* restore: a .zip or a .json; a recording waits until you confirm */
W.glReadBackupFile=async function(file){if(W.GuitarLabWritingRecordings)W.GuitarLabWritingRecordings.reset();const head=new Uint8Array(await file.slice(0,4).arrayBuffer());
 if(head[0]===0x50&&head[1]===0x4b){const m=await unzip(await file.arrayBuffer());let j=m.get('guitar-lab-backup.json');
  if(!j)for(const [k,b] of m)if(/(^|\/)guitar-lab-backup[^/]*\.json$/i.test(k)){j=b;break}
  if(!j)throw Error('This .zip has no guitar-lab-backup.json inside.');
  W.__glPendingRec=null;const info=[...m.keys()].find(k=>/(^|\/)recordings\/recording\.json$/.test(k));
  if(info)try{const meta=JSON.parse(dec(m.get(info))),dir=info.replace(/recording\.json$/,''),b=m.get(dir+meta.file);if(b)W.__glPendingRec={name:meta.name,type:meta.type,bytes:b.slice().buffer}}catch(e){}
  const data=JSON.parse(dec(j));return W.GuitarLabWritingRecordings?await W.GuitarLabWritingRecordings.prepare(m,data):data}
 W.__glPendingRec=null;return JSON.parse(await file.text())};
W.glRestorePending=async function(){if(W.GuitarLabWritingRecordings)await W.GuitarLabWritingRecordings.restore();const rec=W.__glPendingRec;W.__glPendingRec=null;if(!rec)return;const has=await idb('readonly',st=>st.get('cur'));if(!has)await idb('readwrite',st=>st.put(rec,'cur'))};
/* Settings → Keep a copy: last backup, how much is saved, whether the browser may clear it */
const ago=iso=>{const d=new Date(iso);if(isNaN(d))return '';const days=Math.floor((Date.now()-d.getTime())/864e5);
 return d.toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'})+(days<=0?' (today)':days===1?' (yesterday)':` (${days} days ago)`)};
W.glStoreInfoText=function(){let chars=0,last='';try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);chars+=k.length+(localStorage.getItem(k)||'').length}last=localStorage.getItem(LAST)||''}catch(e){}
 const mb=chars/1048576,full=mb/5;
 return (last?`Last full backup from this browser: ${ago(last)}.`:'No full backup from this browser yet.')+'<br>'+
  `Saved here: ${mb<.1?'under 0.1':mb.toFixed(1)} MB of the roughly 5 MB a browser keeps for one site${full>.8?'. Nearly full: export a backup now.':'.'}`+
  (W.__glPersisted===true?' This browser will not clear it on its own.':'')};
try{const S=navigator.storage;if(S&&S.persisted)S.persisted().then(p=>{W.__glPersisted=p;if(!p&&S.persist&&/Chrome|Chromium|Edg\//.test(navigator.userAgent))S.persist().then(q=>{W.__glPersisted=q}).catch(()=>{})}).catch(()=>{})}catch(e){}
})();
