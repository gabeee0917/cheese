/* Chord dictionary (1 Dec 2026): every common chord type, grouped in the menus, with a playable standard grip for each.
   Any other chord someone types (C7♭9sus4, Cm11♭5…) becomes one of "Your chord types", kept in guitarlab-chord-types-v1. */
const BASIC_Q=new Set(Object.keys(CHORDS));
const NEWQ=[
 ['majb5',['1','3','♭5'],'(♭5)','Major ♭5'],
 ['sus2sus4',['1','2','4','5'],'sus2sus4','Sus 2 sus 4'],
 ['add4',['1','3','4','5'],'add4','Add 4 (add 11)'],
 ['madd4',['1','♭3','4','5'],'madd4','Minor add 4 (add 11)'],
 ['add#11',['1','3','5','♯11'],'add♯11','Add ♯11 (Lydian)'],
 ['m6/9',['1','♭3','5','6','9'],'m6/9','Minor 6/9'],
 ['6sus2',['1','2','5','6'],'6sus2','6 sus 2'],
 ['6sus4',['1','4','5','6'],'6sus4','6 sus 4'],
 ['mb6',['1','♭3','5','♭6'],'m(♭6)','Minor ♭6'],
 ['mmaj7',['1','♭3','5','7'],'m(maj7)','Minor major 7'],
 ['7sus2',['1','2','5','♭7'],'7sus2','Dominant 7 sus 2'],
 ['maj7sus4',['1','4','5','7'],'maj7sus4','Major 7 sus 4'],
 ['maj7sus2',['1','2','5','7'],'maj7sus2','Major 7 sus 2'],
 ['7#5',['1','3','♯5','♭7'],'7♯5','Dominant 7 ♯5 (aug 7)'],
 ['7b5',['1','3','♭5','♭7'],'7♭5','Dominant 7 ♭5'],
 ['maj7#5',['1','3','♯5','7'],'maj7♯5','Major 7 ♯5 (aug major 7)'],
 ['maj7b5',['1','3','♭5','7'],'maj7♭5','Major 7 ♭5'],
 ['m7#5',['1','♭3','♯5','♭7'],'m7♯5','Minor 7 ♯5'],
 ['dimmaj7',['1','♭3','♭5','7'],'°(maj7)','Diminished major 7'],
 ['7add11',['1','3','5','♭7','11'],'7add11','Dominant 7 add 11'],
 ['m7add11',['1','♭3','5','♭7','11'],'m7add11','Minor 7 add 11'],
 ['7/6',['1','3','5','♭7','13'],'7/6','Dominant 7 add 13 (7/6)'],
 ['maj7/6',['1','3','5','7','13'],'maj7/6','Major 7 add 13 (maj7/6)'],
 ['maj7#11',['1','3','5','7','♯11'],'maj7♯11','Major 7 ♯11'],
 ['m7b9',['1','♭3','5','♭7','♭9'],'m7♭9','Minor 7 ♭9'],
 ['mmaj9',['1','♭3','5','7','9'],'m(maj9)','Minor major 9'],
 ['9sus4',['1','4','5','♭7','9'],'9sus4','Dominant 9 sus 4'],
 ['9#5',['1','3','♯5','♭7','9'],'9♯5','Dominant 9 ♯5'],
 ['9b5',['1','3','♭5','♭7','9'],'9♭5','Dominant 9 ♭5'],
 ['m9b5',['1','♭3','♭5','♭7','9'],'m9♭5','Minor 9 ♭5'],
 ['9#11',['1','3','5','♭7','9','♯11'],'9♯11','Dominant 9 ♯11'],
 ['maj9#11',['1','3','5','7','9','♯11'],'maj9♯11','Major 9 ♯11'],
 ['maj11',['1','3','5','7','9','11'],'maj11','Major 11'],
 ['13sus4',['1','4','5','♭7','9','13'],'13sus4','Dominant 13 sus 4'],
 ['13#11',['1','3','5','♭7','9','♯11','13'],'13♯11','Dominant 13 ♯11'],
 ['maj13#11',['1','3','5','7','9','♯11','13'],'maj13♯11','Major 13 ♯11'],
 ['13b9',['1','3','5','♭7','♭9','13'],'13♭9','Dominant 13 ♭9'],
 ['13#9',['1','3','5','♭7','♯9','13'],'13♯9','Dominant 13 ♯9'],
 ['7#11',['1','3','5','♭7','♯11'],'7♯11','Dominant 7 ♯11'],
 ['7b13',['1','3','5','♭7','♭13'],'7♭13','Dominant 7 ♭13'],
 ['7b9#9',['1','3','5','♭7','♭9','♯9'],'7♭9♯9','Dominant 7 ♭9 ♯9'],
 ['7b5b9',['1','3','♭5','♭7','♭9'],'7♭5♭9','Dominant 7 ♭5 ♭9'],
 ['7#5b9',['1','3','♯5','♭7','♭9'],'7♯5♭9','Dominant 7 ♯5 ♭9'],
 ['7b5#9',['1','3','♭5','♭7','♯9'],'7♭5♯9','Dominant 7 ♭5 ♯9'],
 ['7#5#9',['1','3','♯5','♭7','♯9'],'7♯5♯9','Dominant 7 ♯5 ♯9'],
 ['7b9#11',['1','3','5','♭7','♭9','♯11'],'7♭9♯11','Dominant 7 ♭9 ♯11'],
 ['7#9b13',['1','3','5','♭7','♯9','♭13'],'7♯9♭13','Dominant 7 ♯9 ♭13'],
 ['7alt',['1','3','♭5','♯5','♭7','♭9','♯9'],'7alt','Altered dominant (7alt)']];
const SYM={};for(const [k,d,sy,l] of NEWQ)if(!CHORDS[k]){CHORDS[k]=d.slice();LABELS[k]=l;SYM[k]=sy}
const QGROUPS=[['Major, minor & power',['maj','min','5','dim','aug','majb5']],
 ['Sus & add',['sus2','sus4','sus2sus4','add9','madd9','add4','madd4','add#11']],
 ['6ths',['6','m6','6/9','m6/9','6sus2','6sus4','mb6']],
 ['7ths',['maj7','m7','7','mmaj7','m7b5','dim7','7sus4','7sus2','maj7sus4','maj7sus2']],
 ['7ths with a colour',['7#5','7b5','maj7#5','maj7b5','m7#5','dimmaj7','7add11','m7add11','7/6','maj7/6','maj7#11','m7b9']],
 ['9ths',['maj9','m9','9','mmaj9','9sus4','9#5','9b5','m9b5','9#11','maj9#11']],
 ['11ths & 13ths',['11','m11','maj11','13','m13','maj13','13sus4','13#11','maj13#11','13b9','13#9']],
 ['Altered dominants',['7b9','7#9','7#11','7b13','7b9#9','7b5b9','7#5b9','7b5#9','7#5#9','7b9#11','7#9b13','7alt']]];
const DYNQ=[];
function qualityGroups(){const seen=new Set(),out=[];for(const [n,ks] of QGROUPS){const l=ks.filter(k=>CHORDS[k]&&!seen.has(k));l.forEach(k=>seen.add(k));if(l.length)out.push([n,l])}
 const dyn=DYNQ.filter(k=>CHORDS[k]&&!seen.has(k));dyn.forEach(k=>seen.add(k));if(dyn.length)out.push(['Your chord types',dyn]);
 const rest=Object.keys(CHORDS).filter(k=>!seen.has(k)&&k!=='custom');if(rest.length)out.push(['More',rest]);if(CHORDS.custom)out.push(['Custom',['custom']]);return out}
/* which tones a grip needs before it really is this chord (the root and the 5 may go; in 11ths and 13ths the 9 may go) */
function mustTones(q){const d=CHORDS[q]||[];if(q==='custom')return {all:[],any:[]};if(d.length<=2)return {all:d.filter(x=>x!=='1'),any:[]};
 if(q==='7alt')return {all:['3','♭7'],any:['♭5','♯5','♭9','♯9']};
 let m=d.filter(x=>x!=='1'&&x!=='5');const has=x=>d.includes(x);
 if(has('13'))m=m.filter(x=>x!=='9'&&x!=='11');else if(has('11')&&(has('♭7')||has('7')))m=m.filter(x=>x!=='9');
 if(m.length>5){const keep=m.filter(x=>['3','♭3','2','4','7','♭7','♭♭7'].includes(x)),col=m.filter(x=>!keep.includes(x));return {all:keep,any:col}}
 return {all:m,any:[]}}
function hasMust(r,q,uniq){const M=mustTones(q),has=x=>uniq.has(mod(r+DEG[x]));return M.all.every(has)&&(!M.any.length||M.any.some(has))}
/* a playable standard grip for any chord: root in the bass, every tone that makes the chord, at most four fingers */
const AUTO=new Map();
function autoShape(r,q){const key=r+'|'+q+'|'+(CHORDS[q]||[]).join(',');if(AUTO.has(key)){const a=AUTO.get(key);return a?a.slice():null}
 const d=CHORDS[q]||CHORDS.maj,pcs=new Set(d.map(x=>mod(r+DEG[x]))),M=mustTones(q);
 const want=M.all.map(x=>mod(r+DEG[x])),any=M.any.map(x=>mod(r+DEG[x]));
 const third=d.find(x=>['3','♭3','2','4'].includes(x)),sev=d.find(x=>['7','♭7','♭♭7','6'].includes(x));
 const core=[third,sev].filter(Boolean).map(x=>mod(r+DEG[x]));
 let best=null,bestSc=-1e9,level=0;
 const okSet=set=>level===0?want.every(p=>set.has(p))&&(!any.length||any.some(p=>set.has(p))):level===1?core.every(p=>set.has(p))&&want.filter(p=>set.has(p)).length>=Math.ceil(want.length/2):set.size>=Math.min(3,pcs.size);
 function judge(fs){const notes=[];for(let s=0;s<6;s++)if(fs[s]!==null)notes.push({s,f:fs[s],m:TUNING[s]+fs[s]});if(notes.length<Math.min(3,pcs.size+1))return;
  const set=new Set(notes.map(n=>mod(n.m)));if(!okSet(set))return;
  const fr=notes.filter(n=>n.f>0),mn=fr.length?Math.min(...fr.map(n=>n.f)):0,mx=fr.length?Math.max(...fr.map(n=>n.f)):0;
  let fingers=fr.length;const atMin=fr.filter(n=>n.f===mn);if(atMin.length>=2){const a=atMin[0].s,b=atMin[atMin.length-1].s;if(!notes.some(n=>n.s>a&&n.s<b&&n.f<mn))fingers=fr.length-atMin.length+1}
  if(fingers>4)return;
  let inner=0;for(let s=notes[0].s;s<=notes[notes.length-1].s;s++)if(fs[s]===null)inner++;if(inner>1)return;
  const avg=fr.length?fr.reduce((a,n)=>a+n.f,0)/fr.length:0,opens=notes.length-fr.length;
  let sc=set.size*10+notes.length*2.2-inner*7-fingers*1.2-(mx-mn)*1.5-avg*.9+(mx<=5?opens*2.5:-opens*2);
  const ms=notes.map(n=>n.m).sort((a,b)=>a-b);for(let i=1;i<ms.length;i++){const iv=ms[i]-ms[i-1];if(iv===1)sc-=4;else if(iv===0)sc-=1;if(iv>0&&iv<=2&&ms[i-1]<52)sc-=3}
  if(ms.length>1&&ms[1]-ms[0]<=2)sc-=4;
  const top=mod(notes[notes.length-1].m);if(top!==r&&(want.includes(top)||any.includes(top)))sc+=1.5;
  sc-=want.filter(p=>!set.has(p)).length*6;if(notes[0].s===1)sc+=1;
  if(sc>bestSc){bestSc=sc;best=fs.slice()}}
 for(level=0;level<3&&!best;level++)for(let bs=0;bs<=2;bs++)for(let bf=0;bf<=12;bf++){if(mod(TUNING[bs]+bf)!==r)continue;
  const los=bf===0?[1,2,3]:[...new Set([bf-3,bf-2,bf-1,bf].map(x=>Math.max(1,x)))].filter(lo=>bf>=lo&&bf<=lo+3);
  for(const lo of los){const fs=[null,null,null,null,null,null];fs[bs]=bf;const opts=[];
   for(let s=bs+1;s<6;s++){const o=[null];if(pcs.has(mod(TUNING[s])))o.push(0);for(let f=lo;f<=lo+3&&f<=15;f++)if(pcs.has(mod(TUNING[s]+f)))o.push(f);opts.push(o)}
   const rec=i=>{if(i===opts.length){judge(fs);return}const s=bs+1+i;for(const f of opts[i]){fs[s]=f;rec(i+1)}fs[s]=null};rec(0)}}
 AUTO.set(key,best);return best?best.slice():null}
/* your own chord types: anything typed that is not in the list above */
const TYPES_KEY='guitarlab-chord-types-v1';let userTypes={};
try{const raw=localStorage.getItem(TYPES_KEY);if(raw){const o=JSON.parse(raw);if(o&&typeof o==='object'&&!Array.isArray(o))userTypes=o}}catch(e){}
const pcKey=degs=>'pc:'+[...new Set(degs.filter(x=>Object.hasOwn(DEG,x)).map(x=>mod(DEG[x])))].sort((a,b)=>a-b).join(',');
function registerType(key,degs,sym){if(CHORDS[key])return key;if(!/^pc:\d{1,2}(,\d{1,2})+$/.test(key))return null;
 let d=uniqueDegrees(Array.isArray(degs)?degs:[]);if(pcKey(d)!==key)d=key.slice(3).split(',').map(n=>DEGN[mod(+n)]);if(d.length<2)return null;
 const sy=typeof sym==='string'&&sym.trim()?sym.trim().slice(0,24):'('+d.join(' ')+')';
 CHORDS[key]=d;SYM[key]=sy;LABELS[key]=sy+' · '+d.join(' ');DYNQ.push(key);return key}
for(const [k,v] of Object.entries(userTypes))try{if(v&&typeof v==='object')registerType(k,v.d,v.s)}catch(e){}
function staticFor(degs){const want=pcKey(degs);for(const k of Object.keys(CHORDS)){if(k==='custom')continue;if(pcKey(CHORDS[k])===want)return k}return null}
function isQualitySelect(el){return el&&el.tagName==='SELECT'&&el.querySelector('option[value="add4"]')&&el.querySelector('option[value="m7b5"]')&&el.options.length>=40}
function groupQualitySelect(el){if(!isQualitySelect(el))return;const v=el.value,opts=[...el.querySelectorAll('option')],by=new Map(opts.map(o=>[o.value,o])),frag=document.createDocumentFragment(),used=new Set();
 for(const [name,keys] of qualityGroups()){const g=document.createElement('optgroup');g.label=name;for(const k of keys){const o=by.get(k);if(o&&!used.has(k)){g.append(o);used.add(k)}}if(g.children.length)frag.append(g)}
 const rest=opts.filter(o=>!used.has(o.value));if(rest.length){const g=document.createElement('optgroup');g.label='More';rest.forEach(o=>g.append(o));frag.append(g)}
 el.replaceChildren(frag);if([...el.options].some(o=>o.value===v))el.value=v}
function addTypeOption(key){for(const el of document.querySelectorAll('select')){if(!isQualitySelect(el)||el.querySelector(`option[value="${CSS.escape(key)}"]`))continue;
 const o=document.createElement('option');o.value=key;o.textContent=LABELS[key];let g=[...el.querySelectorAll('optgroup')].find(x=>x.label==='Your chord types');
 if(!g&&el.querySelector('optgroup')){g=document.createElement('optgroup');g.label='Your chord types';const after=[...el.querySelectorAll('optgroup')].find(x=>x.label==='Custom'||x.label==='More');el.insertBefore(g,after||null)}
 (g||el).append(o)}}
/* typed chord → the matching chord type, or a new one of your own (saved, never removed) */
function addQuality(degs,sym){const d=uniqueDegrees(Array.isArray(degs)?degs:[]);if(new Set(d.map(x=>mod(DEG[x]))).size<2)return null;
 const k0=staticFor(d);if(k0)return k0;const key=pcKey(d);if(!registerType(key,d,sym))return null;
 try{let cur={};try{const o=JSON.parse(localStorage.getItem(TYPES_KEY)||'{}');if(o&&typeof o==='object'&&!Array.isArray(o))cur=o}catch(e){}
  if(!cur[key])cur[key]={d:CHORDS[key].slice(),s:SYM[key]};userTypes=cur;localStorage.setItem(TYPES_KEY,JSON.stringify(cur))}catch(e){}
 try{addTypeOption(key)}catch(e){}return key}
