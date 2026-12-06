((w,f)=>{const api=f();if(typeof module==='object'&&module.exports)module.exports=api;if(w)w.GuitarLabFretModel=api;})(typeof window!=='undefined'?window:null,()=>{
'use strict';
const mod=n=>(n%12+12)%12,N=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
const DEG=['1','♭2 / ♭9','2 / 9','♭3 / ♯9','3','4 / 11','♯4 / ♭5','5','♯5 / ♭6','6 / 13','♭7','7'];
const INTERVAL=['Unison','Minor second','Major second','Minor third','Major third','Perfect fourth','Tritone','Perfect fifth','Minor sixth','Major sixth','Minor seventh','Major seventh'];
const CHORDS=[['','Major',[0,4,7]],['m','Minor',[0,3,7]],['dim','Diminished',[0,3,6]],['aug','Augmented',[0,4,8]],['sus2','Suspended second',[0,2,7]],['sus4','Suspended fourth',[0,5,7]],['5','Power chord',[0,7]],['6','Major sixth',[0,4,7,9]],['m6','Minor sixth',[0,3,7,9]],['6/9','Six add nine',[0,2,4,7,9]],['maj7','Major seventh',[0,4,7,11]],['m7','Minor seventh',[0,3,7,10]],['7','Dominant seventh',[0,4,7,10]],['m7♭5','Half diminished',[0,3,6,10]],['dim7','Diminished seventh',[0,3,6,9]],['add9','Add nine',[0,2,4,7]],['madd9','Minor add nine',[0,2,3,7]],['maj9','Major ninth',[0,2,4,7,11]],['m9','Minor ninth',[0,2,3,7,10]],['9','Dominant ninth',[0,2,4,7,10]],['7sus4','Dominant sus4',[0,5,7,10]],['9sus4','Dominant ninth sus4',[0,2,5,7,10]],['m11','Minor eleventh',[0,2,3,5,7,10]],['11','Dominant eleventh',[0,2,4,5,7,10]],['maj13','Major thirteenth',[0,2,4,7,9,11]],['m13','Minor thirteenth',[0,2,3,7,9,10]],['13','Dominant thirteenth',[0,2,4,7,9,10]],['7♭9','Dominant flat nine',[0,1,4,7,10]],['7♯9','Dominant sharp nine',[0,3,4,7,10]],['maj7♯11','Lydian major seventh',[0,4,6,7,11]],['maj9♯11','Lydian major ninth',[0,2,4,6,7,11]],['7♯11','Dominant sharp eleven',[0,4,6,7,10]],['7♭13','Dominant flat thirteen',[0,4,7,8,10]],['mMaj7','Minor major seventh',[0,3,7,11]]];
const SCALES=[['Major / Ionian',[0,2,4,5,7,9,11]],['Dorian',[0,2,3,5,7,9,10]],['Phrygian',[0,1,3,5,7,8,10]],['Lydian',[0,2,4,6,7,9,11]],['Mixolydian',[0,2,4,5,7,9,10]],['Natural minor / Aeolian',[0,2,3,5,7,8,10]],['Locrian',[0,1,3,5,6,8,10]],['Harmonic minor',[0,2,3,5,7,8,11]],['Melodic minor',[0,2,3,5,7,9,11]],['Major pentatonic',[0,2,4,7,9]],['Minor pentatonic',[0,3,5,7,10]],['Whole tone',[0,2,4,6,8,10]],['Half-whole diminished',[0,1,3,4,6,7,9,10]]];
const note=m=>N[mod(m)]+(Math.floor(m/12)-1);
function interval(a,b){const delta=b-a,d=Math.abs(delta),pc=d%12;return {semitones:d,direction:delta>0?'up':delta<0?'down':'same pitch',name:d===0?'Unison':pc===0?`${d/12} octave${d===12?'':'s'}`:INTERVAL[pc]+(d>=12?` + ${Math.floor(d/12)} octave${d>=24?'s':''}`:'')};}
function analyze(midis,reference=null){const notes=[...midis].filter(Number.isFinite).sort((a,b)=>a-b),pcs=[...new Set(notes.map(mod))],bass=notes.length?mod(notes[0]):null,root=reference===null?bass:mod(reference),matches=[];
 if(pcs.length>=2)for(let r=0;r<12;r++)for(const [suffix,name,ints] of CHORDS){const formula=ints.map(i=>mod(r+i)),outside=pcs.filter(p=>!formula.includes(p)),pedal=outside.length===1&&outside[0]===bass&&!notes.slice(1).some(m=>mod(m)===bass);if(outside.length&&!pedal)continue;const heard=pcs.filter(p=>formula.includes(p)),missing=formula.filter(p=>!pcs.includes(p));if(heard.length<2||missing.length>2||missing.length&&heard.length<3)continue;const score=100-missing.length*22-(pedal?12:0)+(r===bass?5:0)+(reference!==null&&r===root?3:0)-ints.length*.1;matches.push({r,suffix,name,formula,missing,outside,pedal,exact:!missing.length&&!outside.length,symbol:N[r]+suffix+(bass!==r?'/'+N[bass]:''),score});}
 matches.sort((a,b)=>b.score-a.score);const scales=[];if(pcs.length)for(let r=0;r<12;r++)for(const [name,ints] of SCALES)if(pcs.every(p=>ints.includes(mod(p-r))))scales.push({r,name,ints,score:(r===root?20:0)+pcs.length/ints.length});scales.sort((a,b)=>b.score-a.score);
 return {notes,pcs,bass,root,matches,scales};
}
// Each formula carries its actual spelling: the same pitch may be a flat
// third in one chord and a sharp ninth in another.
CHORDS.push(
 ['add11','Add eleven',[0,4,5,7]],['madd11','Minor add eleven',[0,3,5,7]],
 ['m6/9','Minor six add nine',[0,2,3,7,9]],['mMaj9','Minor major ninth',[0,2,3,7,11]],
 ['7♭5','Dominant flat five',[0,4,6,10]],['7♯5','Dominant sharp five',[0,4,8,10]],
 ['maj7♯5','Major seventh sharp five',[0,4,8,11]],['9♭5','Dominant ninth flat five',[0,2,4,6,10]],
 ['9♯5','Dominant ninth sharp five',[0,2,4,8,10]],['7♭9♭13','Dominant flat nine flat thirteen',[0,1,4,7,8,10]],
 ['7♯9♭13','Dominant sharp nine flat thirteen',[0,3,4,7,8,10]],['13♭9','Dominant thirteen flat nine',[0,1,4,7,9,10]],
 ['7sus2','Dominant sus2',[0,2,7,10]],['maj7sus4','Major seventh sus4',[0,5,7,11]]
);
const CHORD_DEGREES={
 '':['1','3','5'],m:['1','♭3','5'],dim:['1','♭3','♭5'],aug:['1','3','♯5'],
 sus2:['1','2','5'],sus4:['1','4','5'],'5':['1','5'],
 '6':['1','3','5','6'],m6:['1','♭3','5','6'],'6/9':['1','9','3','5','6'],
 maj7:['1','3','5','7'],m7:['1','♭3','5','♭7'],'7':['1','3','5','♭7'],
 'm7♭5':['1','♭3','♭5','♭7'],dim7:['1','♭3','♭5','♭♭7'],
 add9:['1','9','3','5'],madd9:['1','9','♭3','5'],
 maj9:['1','9','3','5','7'],m9:['1','9','♭3','5','♭7'],'9':['1','9','3','5','♭7'],
 '7sus4':['1','4','5','♭7'],'9sus4':['1','9','4','5','♭7'],
 m11:['1','9','♭3','11','5','♭7'],'11':['1','9','3','11','5','♭7'],
 maj13:['1','9','3','5','13','7'],m13:['1','9','♭3','5','13','♭7'],'13':['1','9','3','5','13','♭7'],
 '7♭9':['1','♭9','3','5','♭7'],'7♯9':['1','♯9','3','5','♭7'],
 'maj7♯11':['1','3','♯11','5','7'],'maj9♯11':['1','9','3','♯11','5','7'],
 '7♯11':['1','3','♯11','5','♭7'],'7♭13':['1','3','5','♭13','♭7'],mMaj7:['1','♭3','5','7'],
 add11:['1','3','11','5'],madd11:['1','♭3','11','5'],'m6/9':['1','9','♭3','5','6'],
 mMaj9:['1','9','♭3','5','7'],'7♭5':['1','3','♭5','♭7'],'7♯5':['1','3','♯5','♭7'],
 'maj7♯5':['1','3','♯5','7'],'9♭5':['1','9','3','♭5','♭7'],'9♯5':['1','9','3','♯5','♭7'],
 '7♭9♭13':['1','♭9','3','5','♭13','♭7'],'7♯9♭13':['1','♯9','3','5','♭13','♭7'],
 '13♭9':['1','♭9','3','5','13','♭7'],'7sus2':['1','2','5','♭7'],maj7sus4:['1','4','5','7']
};
const ROLE_NAMES={'1':'Root','2':'Second','♭2':'Flat second','3':'Major third','♭3':'Minor third','4':'Fourth','♯4':'Sharp fourth','5':'Perfect fifth','♭5':'Flat fifth','♯5':'Sharp fifth','6':'Sixth','♭6':'Flat sixth','7':'Major seventh','♭7':'Minor seventh','♭♭7':'Diminished seventh','9':'Ninth','♭9':'Flat ninth','♯9':'Sharp ninth','11':'Eleventh','♯11':'Sharp eleventh','13':'Thirteenth','♭13':'Flat thirteenth'};
const LETTERS=['C','D','E','F','G','A','B'],NATURAL=[0,2,4,5,7,9,11];
function spellDegree(root,degree){
 const number=Number(degree.replace(/[^0-9]/g,'')),offset=(number-1)%7;
 const index=(LETTERS.indexOf(N[mod(root)][0])+offset)%7;
 const degreePc=NATURAL[offset]+[...degree].reduce((n,c)=>n+(c==='♯'?1:c==='♭'?-1:0),0);
 let alteration=mod(root+degreePc-NATURAL[index]);if(alteration>6)alteration-=12;
 return LETTERS[index]+(alteration>0?'♯'.repeat(alteration):'♭'.repeat(-alteration));
}
function family(suffix){
 if(suffix.includes('sus'))return 'Suspended';
 if(suffix.includes('dim')||suffix==='m7♭5')return 'Diminished';
 if(suffix==='aug')return 'Augmented';if(suffix==='5')return 'Power';
 if(suffix.startsWith('m')&&!suffix.startsWith('maj'))return 'Minor';
 if(/^(7|9|11|13)/.test(suffix))return 'Dominant';return 'Major';
}
function chordTones(root,index){
 const [suffix,,ints]=CHORDS[index];
 return ints.map((n,i)=>({pc:mod(root+n),degree:CHORD_DEGREES[suffix][i],name:spellDegree(root,CHORD_DEGREES[suffix][i])}));
}
function catalogue(midis,reference=null){
 const notes=[...midis].filter(Number.isFinite).sort((a,b)=>a-b),pcs=[...new Set(notes.map(mod))],bass=notes.length?mod(notes[0]):null,out=[];
 if(!pcs.length)return out;
 for(let r=0;r<12;r++)CHORDS.forEach(([suffix,name,ints],index)=>{
  const tones=chordTones(r,index),formula=tones.map(t=>t.pc),outside=pcs.filter(p=>!formula.includes(p));
  const pedal=outside.length===1&&outside[0]===bass&&pcs.length>=3&&!notes.slice(1).some(m=>mod(m)===bass)&&pcs.filter(p=>formula.includes(p)).length>=2;
  if(outside.length&&!pedal)return;
  const missing=tones.filter(t=>!pcs.includes(t.pc));
  out.push({id:r+':'+index,r,index,suffix,name,family:family(suffix),tones,formula,missing,pedal,outside,
   symbol:N[r]+suffix+(pedal?'/'+N[bass]:''),exact:!missing.length&&!outside.length,
   voicing:N[r]+suffix+(bass!==r?'/'+N[bass]:''),
   score:missing.length*100+(pedal?30:0)+(r===reference?-5:0)+ints.length*.01+r*.001});
 });
 return out.sort((a,b)=>a.score-b.score);
}
function relationships(pc){
 return Array.from({length:12},(_,r)=>({r,degree:DEG[mod(pc-r)],semitones:mod(pc-r),
  examples:CHORDS.map(([suffix,name,ints],index)=>({r,index,suffix,name,degree:CHORD_DEGREES[suffix][ints.indexOf(mod(pc-r))],symbol:N[r]+suffix})).filter(c=>c.degree!==undefined)
 }));
}
const SCALE_DEGREES=[['1','2','3','4','5','6','7'],['1','2','♭3','4','5','6','♭7'],['1','♭2','♭3','4','5','♭6','♭7'],['1','2','3','♯4','5','6','7'],['1','2','3','4','5','6','♭7'],['1','2','♭3','4','5','♭6','♭7'],['1','♭2','♭3','4','♭5','♭6','♭7'],['1','2','♭3','4','5','♭6','7'],['1','2','♭3','4','5','6','7'],['1','2','3','5','6'],['1','♭3','4','5','♭7'],['1','2','3','♯4','♯5','♭7'],['1','♭2','♭3','3','♯4','5','6','♭7']];
function scaleTones(root,name){const index=SCALES.findIndex(s=>s[0]===name);if(index<0)return [];return SCALES[index][1].map((n,i)=>({pc:mod(root+n),degree:SCALE_DEGREES[index][i],name:spellDegree(root,SCALE_DEGREES[index][i])}));}
return {mod,N,DEG,INTERVAL,CHORDS,SCALES,note,interval,analyze,CHORD_DEGREES,ROLE_NAMES,spellDegree,chordTones,catalogue,relationships,scaleTones};
});
