/* Riff test corpus (30 Nov 2026, riff-development rounds). Vault-style creations in standard tuning.
   Note rows: [string 0=low E … 5=high e, fret, start beat, length, techniques]. Used by rk1.js (recheck) and later tests. */
(function(root){
const T=[40,45,50,55,59,64];
const mk=(name,o,rows)=>({name,bpm:o.bpm||90,ts:o.ts||[4,4],tuning:T,tuningName:'Standard',capo:0,tone:o.tone||'clean',bars:o.bars||2,marks:o.marks||[],
 notes:rows.map((r,i)=>({id:'c'+i,s:r[0],f:r[1],t:r[2],d:r[3],v:.8,x:r[4]||{}})),tag:o.tag});
const ch=(t,d,frets,x)=>frets.map((f,s)=>f==null?null:[s,f,t,d,x]).filter(Boolean);
const C=[
 // his kind of riff: low E open hammered onto F under an F spread triad (1 3 x 2 x x), then a little line down to C
 mk('F spread triad + hammer-on',{bpm:80,tag:'his'},[[0,0,0,.5,{leg:true}],...ch(.5,1.5,[1,3,null,2]),[3,0,2,.5],[2,3,2.5,.5],[1,3,3,1],
  [0,0,4,.5,{leg:true}],...ch(4.5,1.5,[1,3,null,2]),[2,2,6,.5],[2,0,6.5,.5],[1,3,7,1]]),
 mk('Bass motif (A minor)',{bpm:96,tag:'bass'},[[1,0,0,.5],[1,3,.5,.5],[2,0,1,.5],[2,2,1.5,1],[2,0,2.5,.5],[1,3,3,.5],[1,0,3.5,.5],
  [1,0,4,.5],[1,3,4.5,.5],[2,2,5,1],[0,3,6,.5],[1,0,6.5,1.5]]),
 mk('Open-string E',{bpm:100,tag:'open'},[[0,0,0,.5],[1,2,.5,.5],[2,2,1,.5],[3,1,1.5,.5],[4,0,2,.5],[3,1,2.5,.5],[2,2,3,.5],[1,2,3.5,.5],
  [0,0,4,.5],[1,2,4.5,.5],[2,4,5,.5],[3,1,5.5,.5],[4,0,6,1],[5,0,7,1]]),
 mk('Syncopated 16ths (D)',{bpm:94,bars:1,tag:'sync'},[[2,0,0,.25],[2,4,.75,.25],[3,2,1.5,.5],[3,4,2.25,.25],[3,2,2.75,.25],[2,4,3.25,.25],[2,0,3.5,.5]]),
 mk('Pickup and rests (G)',{bpm:88,tag:'rests'},[[2,0,3.5,.5],[0,3,4,1],[1,2,5.5,.5],[2,0,6,.5],[3,0,7,1]]),
 mk('Chord strums (C)',{bpm:92,tag:'chords'},[...ch(0,1,[null,3,2,0,1,0]),...ch(1.5,.5,[null,3,2,0,1,0]),...ch(2,1,[null,0,2,2,1,0]),...ch(3,.5,[null,null,3,2,1,1]),...ch(3.5,.5,[3,2,0,0,0,3]),
  ...ch(4,2,[null,3,2,0,1,0]),...ch(6,2,[3,2,0,0,0,3])]),
 mk('Minor line (E minor)',{bpm:84,tag:'minor'},[[2,2,0,.5],[2,5,.5,.5],[3,2,1,1],[3,4,2,.5],[3,2,2.5,.5],[2,5,3,1],[2,2,4,.5],[2,0,4.5,.5],[2,2,5,.5],[2,5,5.5,.5],[2,4,6,2]]),
 mk('Waltz (G, 3/4)',{bpm:120,ts:[3,4],tag:'34'},[[0,3,0,1],[2,0,1,1],[3,0,2,1],[3,2,3,1],[2,4,4,1],[2,0,5,1]]),
 mk('Lilt (D, 6/8)',{bpm:70,ts:[6,8],tag:'68'},[[2,0,0,.5],[2,4,.5,.5],[3,2,1,.5],[4,3,1.5,1],[3,2,2.5,.5],[4,0,3,.5],[3,2,3.5,.5],[2,4,4,.5],[3,0,4.5,.5],[2,4,5,.5],[2,2,5.5,.5]]),
 mk('Bends and slides (A minor)',{bpm:90,tag:'tech'},[[3,7,0,.5,{sl:'legato'}],[3,9,.5,1,{vib:1}],[4,8,1.5,.5,{bend:'bend',bamt:2}],[5,8,2,.5],[4,10,2.5,.5],[4,8,3,.5],[3,9,3.5,.5],
  [3,7,4,.5],[3,9,4.5,.5,{slin:'below'}],[2,7,5,3,{vib:1}]]),
 mk('One-bar chug (E)',{bpm:110,bars:1,tag:'one'},[[0,0,0,.5,{pm:true}],[1,2,0,.5,{pm:true}],[0,0,.5,.5,{pm:true}],[1,2,.5,.5,{pm:true}],[0,3,1,.5],[1,5,1,.5],[0,5,1.5,1],[1,7,1.5,1],
  [0,0,2.5,.5,{pm:true}],[1,2,2.5,.5,{pm:true}],[0,0,3,.25,{dead:true}],[0,3,3.5,.5],[1,5,3.5,.5]]),
 mk('Funk with dead notes (E minor)',{bpm:98,bars:1,tag:'funk'},[[2,2,0,.25],[2,2,.25,.25,{dead:true}],[2,2,.5,.25,{dead:true}],[2,5,.75,.25],[2,5,1,.25,{dead:true}],[3,2,1.5,.25],[3,2,1.75,.25,{dead:true}],[2,5,2,.5],[2,2,2.5,.25],[2,2,2.75,.25,{dead:true}],[2,2,3,.25,{dead:true}],[2,0,3.25,.25],[2,2,3.5,.5]]),
 mk('Harmonics and a line (E)',{bpm:84,tag:'harm'},[[3,12,0,1,{harm:'N'}],[4,12,0,1,{harm:'N'}],[2,2,1,.5],[2,4,1.5,.5],[3,1,2,1],[3,12,3,1,{harm:'N'}],[4,12,3,1,{harm:'N'}],
  [2,4,4,.5],[2,2,4.5,.5],[3,1,5,.5],[2,4,5.5,.5],[2,2,6,2]]),
 mk('Four-bar melody (C)',{bpm:96,bars:4,tag:'four'},[[4,5,0,1],[5,3,1,1],[5,5,2,1],[5,3,3,1],[4,5,4,1],[4,3,5,.5],[4,1,5.5,.5],[4,3,6,2],
  [4,5,8,1],[5,3,9,1],[5,5,10,1],[5,8,11,1],[4,3,12,1],[4,0,13,.5],[4,3,13.5,.5],[4,1,14,2]])];
root.GL_RIFF_CORPUS=C;if(typeof module!=='undefined')module.exports=C;
})(typeof window!=='undefined'?window:globalThis);
