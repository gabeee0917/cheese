
(()=>{'use strict';
const C=window.GuitarLabCore,VF=window.GuitarLabVoicingFinder;if(!C){console.error('Guitar Lab core not available');return;}
const $=id=>document.getElementById(id),roots=C.ROOTS,T=C.TUNING,STR=C.STRINGS;
function registerExplorerQuality(q,degrees){
 if(Object.hasOwn(C.CHORDS,q))return true;
 if(!Array.isArray(degrees)||!degrees.length||!degrees.every(d=>Object.hasOwn(C.DEG,d)))return false;
 C.CHORDS[q]=degrees.slice();C.LABELS[q]=q;
 $('quality')?.add(new Option(q,q));
 return true;
}
// Recover formulas from saved quality names without modifying the user's stored collections.
const priorQualities=new Set(C.savedQualityKeys?.()||[]);
try{
 const items=JSON.parse(localStorage.getItem('guitarlab-explorer-progression-v1')||'[]');
 if(Array.isArray(items))for(const item of items)if(typeof item?.q==='string')priorQualities.add(item.q);
}catch{}
for(const q of priorQualities){
 if(typeof q!=='string'||Object.hasOwn(C.CHORDS,q))continue;
 const restored=VF?.resolveQuality(q,C.CHORDS,C.LABELS);
 if(restored?.q===q)registerExplorerQuality(q,restored.degrees);
}
const qs=Object.keys(C.CHORDS);
const mod=C.mod, degree=(r,m,d)=>d.find(x=>C.DEG[x]===mod(m-r))||'·',nm=C.noteName;
const chord=(r,q)=>C.chordName(r,q),fullChord=(r,q,bass=null)=>VF?VF.formatChordSymbol({r,q,bass}):chord(r,q)+(bass===null?'':'/'+roots[bass]),setOptions=(id,arr,v)=>{let el=$(id),last=v===undefined?el.value:v;el.replaceChildren();arr.forEach(([value,title])=>{let opt=document.createElement('option');opt.value=value;opt.textContent=title;el.append(opt)});if([...el.options].some(x=>x.value===String(last)))el.value=last};
const pairs=roots.map((x,i)=>[i,x]),qPairs=qs.filter(q=>q!=='custom').map(q=>[q,C.LABELS[q]]);
for(const id of ['exRoot','exKey','exTargetRoot','tsFromRoot','tsToRoot'])setOptions(id,pairs, id==='exRoot'||id==='exKey'?5:id==='exTargetRoot'?7:id==='tsFromRoot'?0:9);
for(const id of ['exQuality','exTargetQuality','tsFromQuality','tsToQuality'])setOptions(id,qPairs,id==='exQuality'?'maj9':id==='exTargetQuality'?'m9':id==='tsFromQuality'?'maj7':'m9');
setOptions('exBass',[['any','Any bass / show all inversions'],...pairs],'any');
const signatures=(a)=>a.map(x=>x===null?'x':x).join(','),equal=(a,b)=>signatures(a)===signatures(b), pcSet=(r,q)=>new Set(C.CHORDS[q].map(d=>mod(r+C.DEG[d]))), pcsFrom=(r,ds)=>new Set(ds.map(d=>mod(r+C.DEG[d]))), scaleTypes={major:[0,2,4,5,7,9,11],minor:[0,2,3,5,7,8,10],dorian:[0,2,3,5,7,9,10],mixolydian:[0,2,4,5,7,9,10]};
const major7=q=>['maj7','maj9','maj13'].includes(q),isMinor=q=>['min','m6','m7','m9','m11','m13','m7b5','dim7','madd9'].includes(q);
const profile=(r,q)=>{const d=C.CHORDS[q],v=d.map(x=>C.DEG[x]),coreThird=d.find(x=>['3','♭3','4','2'].includes(x)),sev=d.find(x=>['7','♭7','6'].includes(x));return {d,p:new Set(v.map(x=>mod(r+x))),third:coreThird,sev,root:r,quality:q,has7:d.includes('7')||d.includes('♭7'),has3:d.includes('3')||d.includes('♭3')}};
function harmonicRole(r,q,key,scale){const steps=scaleTypes[scale]||scaleTypes.major,keyPcs=steps.map(x=>mod(key+x)),inScale=keyPcs.includes(r),allIn=[...pcSet(r,q)].every(p=>keyPcs.includes(p));return `Root is degree ${C.degreeName(r-key)} of ${roots[key]} ${scale}${inScale?(allIn?' · every chord tone is in the key':' · some chord tones sit outside the key'):' · outside the key (borrowed or chromatic)'}`;}
function chordInfo(r,q){let p=profile(r,q);return `${chord(r,q)} · ${p.d.join(' · ')} · ${[...p.p].map(n=>roots[n]).join(', ')}`;}
function shapeInfo(fs,r,q){let p=profile(r,q),notes=fs.map((f,s)=>f===null?null:{s,f,m:T[s]+f,pc:mod(T[s]+f)}).filter(Boolean);let inside=notes.filter(n=>p.p.has(n.pc)),unique=new Set(inside.map(n=>n.pc));let fretted=notes.map(x=>x.f).filter(x=>x>0),span=fretted.length?Math.max(...fretted)-Math.min(...fretted):0,lowest=notes.reduce((a,b)=>a&&a.m<b.m?a:b,null),bass=lowest?lowest.pc:null;let invers=p.d.find(d=>mod(r+C.DEG[d])===bass)||'nonchord bass';return{notes,inside,unique,span,bass,inversion:invers,rootPresent:unique.has(r),colorCount:p.d.filter(d=>['9','11','13','♭9','♯9','♯11','♭13'].includes(d)&&unique.has(mod(r+C.DEG[d]))).length,p};}
function outsideBassFits(info,bassPc=null){let outside=info.notes.filter(n=>!info.p.p.has(n.pc));if(!outside.length)return bassPc===null||bassPc===undefined||info.bass===bassPc;if(bassPc===null||bassPc===undefined||info.bass!==bassPc)return false;let low=Math.min(...info.notes.map(n=>n.m));return outside.every(n=>n.pc===bassPc&&n.m===low)}
function familyFits(fam,info,bassPc=null){let {notes,inside,unique,p,rootPresent}=info;if(notes.length<2||!outsideBassFits(info,bassPc))return false;if(fam==='triad'){let tri=p.d.filter(d=>['1','3','♭3','5','♭5','♯5','2','4'].includes(d)).slice(0,3);return inside.length===3&&tri.every(d=>unique.has(mod(p.root+C.DEG[d])))}
if(fam==='shell'){let guide=['3','♭3'].find(d=>p.d.includes(d)),seven=['7','♭7'].find(d=>p.d.includes(d));return inside.length>=2&&inside.length<=3&&(guide?unique.has(mod(p.root+C.DEG[guide])):true)&&(seven?unique.has(mod(p.root+C.DEG[seven])):true)&&(rootPresent||inside.length===2)}
if(fam==='rootless'){let third=p.d.find(d=>['3','♭3'].includes(d)),seven=p.d.find(d=>['7','♭7'].includes(d));return !rootPresent&&inside.length>=3&&(!third||unique.has(mod(p.root+C.DEG[third])))&&(!seven||unique.has(mod(p.root+C.DEG[seven])))}
if(fam==='spread'){let ints=notes.map(n=>n.m).sort((a,b)=>a-b);return notes.length>=3&&ints[ints.length-1]-ints[0]>=17}
if(fam==='drop2')return p.has7&&notes.length===inside.length&&isDrop2(info);
return true}
function isDrop2(info){const {p,notes}=info;if(!p.has7||notes.length!==4)return false;const intervals=[0,C.DEG[p.d.find(d=>['3','♭3','4'].includes(d))||'3'],C.DEG[p.d.find(d=>['5','♭5','♯5'].includes(d))||'5'],C.DEG[p.d.find(d=>['7','♭7'].includes(d))||'7']].sort((a,b)=>a-b);let midi=notes.map(n=>n.m).sort((a,b)=>a-b),target=midi.map(m=>m-midi[0]).join(',');for(let rotation=0;rotation<4;rotation++){let rot=[...intervals.slice(rotation),...intervals.slice(0,rotation).map(x=>x+12)];let spread=rot.slice();spread[2]-=12;spread.sort((a,b)=>a-b);if(spread.map(x=>x-spread[0]).join(',')===target)return true}return false}
function scoreShape(fs,r,q,mode){const i=shapeInfo(fs,r,q),{notes,span,unique,p}=i;let frets=notes.map(n=>n.f).filter(f=>f>0),low=frets.length?Math.min(...frets):0,high=frets.length?Math.max(...frets):0,bass=notes.reduce((a,b)=>Math.min(a,b.m),200);let score=-(span*5+Math.max(0,low-7)*.75+Math.max(0,high-12)*2);score+=unique.size*10+i.colorCount*8+(i.rootPresent?4:0);score+=i.inversion==='1'?2:0;score-=Math.max(0,notes.length-4)*4;
let third=p.d.find(d=>['3','♭3'].includes(d)),sev=p.d.find(d=>['7','♭7'].includes(d));if(third&&unique.has(mod(r+C.DEG[third])))score+=8;if(sev&&unique.has(mod(r+C.DEG[sev])))score+=8;
if(mode==='easy')score-=span*3+Math.max(0,notes.length-3)*18+Math.max(0,low-5)*2;
if(mode==='advanced')score+=i.colorCount*7+notes.length*3;
if(fs.some(x=>x===0))score+=2;let adjacent=notes.filter(n=>n.f>0).some((n,j,a)=>j>0&&a[j-1].f>0&&Math.abs(a[j-1].f-n.f)>4);if(adjacent)score-=15;
return score;
}
let cache=new Map();
function enumerate(r,q,filters={}){let family=filters.family||'any',diff=filters.difficulty||'intermediate',strings=filters.strings||'all',maxSpan=Number(filters.span||4),area=filters.area||'all',openMode=filters.open||'any',bass=filters.bass===null||filters.bass===undefined||filters.bass===''||filters.bass==='any'?null:Number(filters.bass);let hash=[r,q,family,diff,strings,maxSpan,area,openMode,bass??'any'].join('|');if(cache.has(hash))return cache.get(hash);
let allowed={all:[0,1,2,3,4,5],top4:[2,3,4,5],top3:[3,4,5],mid4:[1,2,3,4],low4:[0,1,2,3],highest2:[4,5]}[strings]||[0,1,2,3,4,5];const p=profile(r,q);
let lengths=family==='drop2'?[4]:family==='triad'?[3]:family==='shell'?[2,3]:family==='rootless'?[3,4]:diff==='easy'?[3,2,4]:diff==='intermediate'?[3,4,2]:[3,4,5,2];let maxVoices=diff==='easy'?3:diff==='intermediate'?4:5;if(openMode!=='none'&&family==='any')lengths=[...new Set([...lengths,5,6])];let found=new Map();let required=new Set(p.d.filter(d=>family==='triad'?['1','3','♭3','5','♭5','♯5','2','4'].includes(d):family==='drop2'?['1','3','♭3','5','♭5','7','♭7'].includes(d):true).map(d=>mod(r+C.DEG[d])));if(bass!==null)required.add(bass);
for(let voiceCount of lengths){if(voiceCount>allowed.length)continue;if(voiceCount>maxVoices&&openMode==='none')continue;for(let a=0;a+voiceCount<=allowed.length;a++){let group=allowed.slice(a,a+voiceCount);if(group.some((s,i)=>i&&s!==group[i-1]+1))continue;
for(let lo=0;lo<=15;lo++){if(area==='low'&&lo>5||area==='mid'&&(lo>10||lo<3)||area==='high'&&lo<8)continue;
let cs=group.map(s=>{let out=[];for(let f=lo;f<=Math.min(17,lo+maxSpan);f++)if(required.has(mod(T[s]+f)))out.push(f);if(openMode==='none')out=out.filter(f=>f>0);else if(required.has(mod(T[s])))out.unshift(0);return [...new Set(out)].slice(0,7)});if(cs.some(x=>!x.length))continue;
let partial=Array(6).fill(null);function rec(i,nF,mn,mx){if(i===group.length){let fs=partial.slice(),fingers=fs.filter(f=>f>0),span=fingers.length?Math.max(...fingers)-Math.min(...fingers):0;if(span>maxSpan)return;if(diff==='easy'&&fingers.length>3)return;if(fingers.length>maxVoices)return;const opens=fs.filter(f=>f===0).length;if(openMode==='only'&&!opens)return;if(!fingers.length&&opens>2)return;let info=shapeInfo(fs,r,q);
if(!familyFits(family,info,bass))return;const req3=p.d.find(d=>['3','♭3'].includes(d)),sev=p.d.find(d=>['7','♭7'].includes(d));if(family==='any'&&req3&&sev&&info.unique.size>=3&&!info.unique.has(mod(r+C.DEG[req3]))&&!info.unique.has(mod(r+C.DEG[sev])))return;
if(area==='low'&&fingers.some(f=>f>6)||area==='high'&&fingers.some(f=>f<8))return;
let sc=scoreShape(fs,r,q,diff)+(bass!==null?18:0);if(opens&&openMode!=='none'){const nn=fs.filter(f=>f!==null).length,bassS=fs.findIndex(f=>f!==null),avgF=fingers.length?fingers.reduce((a,b)=>a+b,0)/fingers.length:0;const ring=Math.max(0,nn-4)*4+(info.inversion==='1'?6:0)+(bassS<=1?3:0)+nn*2-avgF*.35;sc+=openMode==='any'?ring*.35:opens*6+(opens>=2?4:0)+ring}let sig=signatures(fs);if(!found.has(sig))found.set(sig,{frets:fs,score:sc,origin:'generated',family,info});return}
for(let f of cs[i]){let nF2=nF,mn2=mn,mx2=mx;if(f>0){nF2++;mn2=Math.min(mn,f);mx2=Math.max(mx,f);if(nF2>maxVoices||mx2-mn2>maxSpan)continue}partial[group[i]]=f;rec(i+1,nF2,mn2,mx2)}partial[group[i]]=null}rec(0,0,99,-1);
}}}
let list=[...found.values()].sort((a,b)=>b.score-a.score),selected=[],bins=new Map();for(let v of list){let ns=v.frets.filter(x=>x!==null&&x>0),min=ns.length?Math.min(...ns):0,b=Math.floor(min/3)+(v.frets.includes(0)?100:0),uses=bins.get(b)||0;if(openMode==='any'&&uses>=Math.max(4,Math.ceil(22/Math.max(1,Math.ceil(list.length/8)))))continue;selected.push(v);bins.set(b,uses+1);if(selected.length>=90)break} // retain playable variety across neck regions
selected.sort((a,b)=>b.score-a.score);cache.set(hash,selected);return selected}
function renderGlyph(frets){return window.glChordWrap(frets)}
function octaveName(pc){return roots[mod(pc)]}
function neck(container,fs,r,q,opts={}){if(!container)return;container.replaceChildren();let info=shapeInfo(fs,r,q),active=info.notes,frets=active.map(n=>n.f).filter(x=>x>0),lo=Math.max(0,Math.min(...(frets.length?frets:[2]))-2),hi=Math.min(24,Math.max(...(frets.length?frets:[6]))+3);if(hi-lo<6)hi=Math.min(24,lo+6);if(hi>14&&lo<11&&!opts.fullRange)hi=Math.max(14,...frets);const showNut=lo>0&&fs.some(f=>f===0),cols=[...(showNut?[0]:[]),...Array.from({length:hi-lo+1},(_,k)=>lo+k)];let extent=cols.length,wrap=document.createElement('div');wrap.className='neckShell';let head=document.createElement('div');head.className='neckMeta';let title=document.createElement('span');title.textContent=`${opts.label||chord(r,q)} · Standard E A D G B e · frets ${lo}–${hi}${showNut?' + open strings':''}`;head.append(title);if(opts.caged){let zone=document.createElement('span');zone.textContent='CAGED zones are approximate';head.append(zone)}wrap.append(head);let grid=document.createElement('div');grid.className='neckGrid';grid.style.setProperty('--frets',extent);let h=document.createElement('div');h.className='neckHead';h.textContent='';grid.append(h);for(const f of cols){let n=document.createElement('div');n.className='neckHead'+(showNut&&f===0?' nutHead':'');n.textContent=showNut&&f===0?'open':f;grid.append(n)}
let view=opts.view||'degrees',rootScale=opts.scaleRoot??r,scalepcs=new Set((scaleTypes[opts.scale||'major']||scaleTypes.major).map(x=>mod(rootScale+x)));const defs=C.CHORDS[q];for(let s=5;s>=0;s--){let label=document.createElement('div');label.className='neckString';label.textContent=STR[s];grid.append(label);for(const f of cols){let cell=document.createElement('div');cell.className='neckCell'+(f===0?' rootLine':'')+(showNut&&f===0?' nutJump':'');cell.style.setProperty('--sw',(2.6-s*.36).toFixed(2)+'px');let m=T[s]+f,pc=mod(m),isActive=fs[s]===f,member=info.p.p.has(pc),showExtra=opts.showTones&&member,showScale=view==='intervals'&&scalepcs.has(pc);let playing=(opts.highlight||[]).some(n=>n.s===s&&n.f===f);if(isActive||showExtra||showScale||playing){let dot=document.createElement('button');dot.type='button';dot.className='dot'+(!isActive?' ghost':'')+(pc===r?' root':'')+(view==='intervals'&&pc===rootScale?' tonic':'')+(playing?' playing':'');dot.textContent=view==='frets'?String(f):view==='notes'?octaveName(pc):view==='intervals'?C.degreeName(pc-rootScale):(degree(r,m,defs)==='·'?octaveName(pc):degree(r,m,defs));dot.title=`${STR[s]} string, fret ${f} · ${nm(m)} · ${degree(r,m,defs)}${playing?' · sounding':''}`;dot.setAttribute('aria-label',dot.title);dot.addEventListener('click',()=>audition([{s,f,m}],`Auditioned ${nm(m)}`));cell.append(dot)}grid.append(cell)}}{grid.append(document.createElement('div'));for(const f of cols){const d=document.createElement('div');d.className='neckInlay';d.textContent=[3,5,7,9,15,17].includes(f)?'●':f===12?'●●':'';grid.append(d)}}wrap.append(grid);if(opts.caged){let foot=document.createElement('div');foot.className='neckMeta';foot.style.marginTop='8px';let shift=r,anchors=[['C',0,3],['A',3,5],['G',5,8],['E',8,10],['D',10,13]].map(([n,a,b])=>[n,mod(a+shift),mod(b+shift)]).map(([n,a,b])=>`${n} form around ${a}–${b}`);foot.textContent='CAGED reference (approximate, transposed from C): '+anchors.join(' · ');wrap.append(foot)}container.append(wrap)}
function renderHeaderNote(id,text){$(id).textContent=text}
let ex={all:[],selected:null,display:18,mode:'degrees',target:null,targets:[],targetIndex:0};
const EX_PROGRESSION_KEY='guitarlab-explorer-progression-v1';
let exProgression=[],exProgressionUndo=null,exProgressionActive=null,exProgressionStorageOK=true;
const exProgressionFilterIds={search:'exSearchMode',toneCoverage:'exCatTones',voices:'exCatVoices',reach:'exCatReach',low:'exCatLow',high:'exCatHigh',...Object.fromEntries(Array.from({length:6},(_,s)=>['string'+s,'exCatString'+s])),family:'exFamily',difficulty:'exDifficulty',strings:'exStrings',span:'exSpan',area:'exArea',open:'exOpen'};
try{
 const saved=JSON.parse(localStorage.getItem(EX_PROGRESSION_KEY)||'[]');
 if(Array.isArray(saved))exProgression=saved.filter(x=>x&&Number.isInteger(x.r)&&x.r>=0&&x.r<12&&qPairs.some(([q])=>q===x.q)&&Array.isArray(x.frets)&&x.frets.length===6&&x.frets.every(f=>f===null||(Number.isInteger(f)&&f>=0&&f<=24))&&x.frets.some(f=>f!==null)).slice(0,128).map((x,i)=>({id:'restored-'+i,r:x.r,q:x.q,bass:Number.isInteger(x.bass)&&x.bass>=0&&x.bass<12?x.bass:null,frets:x.frets.slice(),name:typeof x.name==='string'?x.name.slice(0,60):'',filters:x.filters&&typeof x.filters==='object'?x.filters:{}}));
}catch(e){exProgressionStorageOK=false}
function exProgressionStatus(message=''){
 $('exProgressionStatus').textContent=(message?message+' ':'')+(exProgressionStorageOK?'Saves automatically in this browser.':'Browser storage is unavailable; shapes are kept for this visit.');
}
function persistExProgression(message){
 try{localStorage.setItem(EX_PROGRESSION_KEY,JSON.stringify(exProgression));exProgressionStorageOK=true}catch(e){exProgressionStorageOK=false}
 exProgressionStatus(message);
}
function focusExProgression(id,action='load'){
 const button=Array.from($('exProgressionList').querySelectorAll('button')).find(b=>b.dataset.item===id&&b.dataset.action===action);
 (button||$('exProgressionAdd')).focus({preventScroll:true});
}
function renderExProgression(){
 const c=exCfg(),selected=ex.selected,box=$('exProgressionList'),add=$('exProgressionAdd');
 add.disabled=!selected||exProgression.length>=128;
 add.textContent=selected?'+ Add '+fullChord(c.r,c.q,c.bass)+' shape':'+ Choose a shape first';
 if(selected)add.title='Add this exact grip: '+signatures(selected.frets);else add.removeAttribute('title');
 $('exProgressionCount').textContent=exProgression.length+' chord'+(exProgression.length===1?'':'s');
 $('exProgressionEmpty').hidden=!!exProgression.length;box.hidden=!exProgression.length;
 $('exProgressionClear').hidden=!exProgression.length;$('exProgressionUndo').hidden=!exProgressionUndo;
 box.replaceChildren();
 exProgression.forEach((item,index)=>{
  const name=fullChord(item.r,item.q,item.bass??null),current=selected&&item.id===exProgressionActive&&item.r===c.r&&item.q===c.q&&equal(item.frets,selected.frets);
  const row=document.createElement('li');row.className='exProgressionItem'+(current?' isCurrent':'');
  const load=document.createElement('button');load.type='button';load.className='exProgressionLoad';load.dataset.item=item.id;load.dataset.action='load';load.setAttribute('aria-label','Restore chord '+(index+1)+', '+name+', frets '+signatures(item.frets));load.setAttribute('aria-pressed',String(!!current));
  const number=document.createElement('span');number.className='exProgressionNumber';number.textContent=String(index+1);
  const label=document.createElement('span');label.className='exProgressionLabel';const title=document.createElement('strong');title.textContent=name;const frets=document.createElement('small');frets.textContent=item.frets.map(f=>f===null?'x':f).join(' · ');label.append(title,frets);
  load.append(number,label,window.glChordBox(item.frets));load.addEventListener('click',()=>restoreExProgression(item.id));
  const actions=document.createElement('div');actions.className='exProgressionActions';
  function action(text,title,kind,disabled,fn){const b=document.createElement('button');b.type='button';b.textContent=text;b.title=title;b.setAttribute('aria-label',title);b.disabled=disabled;b.dataset.item=item.id;b.dataset.action=kind;b.addEventListener('click',fn);actions.append(b)}
  action('↑','Move chord '+(index+1)+' earlier','earlier',index===0,()=>moveExProgression(item.id,-1));
  action('↓','Move chord '+(index+1)+' later','later',index===exProgression.length-1,()=>moveExProgression(item.id,1));
  action('Remove','Remove chord '+(index+1)+', '+name,'remove',false,()=>{
   exProgressionUndo={items:exProgression.slice(),active:exProgressionActive};exProgression.splice(index,1);if(exProgressionActive===item.id)exProgressionActive=null;
   persistExProgression(name+' removed.');renderExProgression();focusExProgression(exProgression[Math.min(index,exProgression.length-1)]?.id);
  });
  row.append(load,actions);box.append(row);
 });
 renderExFlow();
}
/* How the voices move: for each change in the tray, which notes stay, which step and which jump */
function exFlowPair(a,b){const A=a.map(n=>n.m).sort((x,y)=>x-y),B=b.map(n=>n.m).sort((x,y)=>x-y),usedB=new Array(B.length).fill(false),stay=[],restA=[];
 A.forEach(m=>{const k=B.findIndex((y,j)=>!usedB[j]&&y===m);if(k>=0){usedB[k]=true;stay.push(m)}else restA.push(m)});
 const restB=B.filter((y,j)=>!usedB[j]);
 // best pairing of the other notes: as many voices as possible move (within a 5th), with the least total movement
 let best={n:-1,c:1e9,p:[]};const used=new Array(restB.length).fill(false),cur=[];
 (function dfs(i,n,c){if(i===restA.length){if(n>best.n||(n===best.n&&c<best.c))best={n,c,p:cur.slice()};return}
  for(let j=0;j<restB.length;j++){if(used[j])continue;const d=Math.abs(restB[j]-restA[i]);if(d>7)continue;used[j]=true;cur.push([i,j]);dfs(i+1,n+1,c+d);cur.pop();used[j]=false}
  dfs(i+1,n,c)})(0,0,0);
 const pa=new Set(best.p.map(x=>x[0])),pb=new Set(best.p.map(x=>x[1])),moves=best.p.map(([i,j])=>({from:restA[i],to:restB[j],d:restB[j]-restA[i]})).sort((p,q)=>q.from-p.from);
 const added=restB.filter((y,j)=>!pb.has(j)),dropped=restA.filter((x,i)=>!pa.has(i));
 const voices=stay.length+moves.length,smoothN=stay.length+moves.filter(m=>Math.abs(m.d)<=2).length,share=voices?smoothN/voices:0;
 return {stay:stay.sort((x,y)=>y-x),moves,added,dropped,share,kind:share>=.75?'smooth':share>=.5?'some':'jumpy'}}
function exFlowName(m){return String(C.noteName(m)).replace(/-?\d+$/,'')}
function exFlowText(r){const out=[];const nm=exFlowName,names=l=>[...new Set(l.map(nm))];
 if(r.stay.length){const st=names(r.stay);out.push(st.join(', ')+(st.length===1?' stays':' stay'))}
 r.moves.forEach(m=>{const a=Math.abs(m.d);if(!a)return;out.push(nm(m.from)+' → '+nm(m.to)+' ('+(a===1?'half step':a===2?'step':a<=4?'small jump':'jump')+' '+(m.d>0?'up':'down')+')')});
 if(r.added.length)out.push('adds '+names(r.added).join(', '));if(r.dropped.length)out.push('drops '+names(r.dropped).join(', '));
 return out.join(' · ')||'Same notes'}
function renderExFlow(){const list=$('exProgressionList');if(!list)return;let d=$('exProgressionFlow');
 if(!d){d=document.createElement('details');d.className='exFlow';d.id='exProgressionFlow';const sm=document.createElement('summary');d.append(sm);const ol=document.createElement('ol');ol.className='exFlowList';d.append(ol);list.after(d)}
 const items=exProgression;d.hidden=items.length<2;if(items.length<2)return;
 const changes=[];for(let i=0;i<items.length-1;i++)changes.push([i,i+1]);if(items.length>=3)changes.push([items.length-1,0]);
 const LAB={smooth:'smooth',some:'some jumps',jumpy:'jumpy'},ol=d.querySelector('ol');ol.replaceChildren();let nSmooth=0,nMain=0;
 changes.forEach(([i,j],k)=>{const A=items[i],B=items[j],r=exFlowPair(notesIn(A.frets),notesIn(B.frets)),loop=j===0;if(!loop){nMain++;if(r.kind==='smooth')nSmooth++}
  const li=document.createElement('li');li.className='exFlowRow '+r.kind+(loop?' loop':'');const head=document.createElement('b');head.textContent=(loop?'Back to the start: ':'')+fullChord(A.r,A.q,A.bass??null)+' → '+fullChord(B.r,B.q,B.bass??null);
  const badge=document.createElement('span');badge.className='exFlowBadge';badge.textContent=LAB[r.kind];const txt=document.createElement('span');txt.className='exFlowText';txt.textContent=exFlowText(r);li.append(head,badge,txt);ol.append(li)});
 d.querySelector('summary').textContent='How the voices move · '+(nSmooth===nMain?(nMain===1?'the change is smooth':'all '+nMain+' changes are smooth'):nSmooth+' of '+nMain+' changes smooth');
 d.title='Notes that stay or move a step make chords sound connected. Jumps are fine on purpose; Smooth the voice leading re-voices the tray to move less.'}
function moveExProgression(id,offset){
 const i=exProgression.findIndex(x=>x.id===id),j=i+offset;if(i<0||j<0||j>=exProgression.length)return;
 exProgressionUndo={items:exProgression.slice(),active:exProgressionActive};
 [exProgression[i],exProgression[j]]=[exProgression[j],exProgression[i]];
 persistExProgression('Chord moved to position '+(j+1)+'.');renderExProgression();
 const kind=offset<0?'earlier':'later';focusExProgression(id,(j===0&&offset<0)||(j===exProgression.length-1&&offset>0)?'load':kind);
}
function restoreExProgression(id){
 const item=exProgression.find(x=>x.id===id);if(!item)return;
 $('exRoot').value=String(item.r);$('exQuality').value=item.q;if($('exBass'))$('exBass').value=item.bass==null?'any':String(item.bass);try{syncSymbol()}catch(e){}
 if(!item.filters.search)$('exSearchMode').value='suggested';
 for(const [key,controlId] of Object.entries(exProgressionFilterIds)){const value=key==='span'&&Number(item.filters[key])>3?'3':String(item.filters[key]);if(Array.from($(controlId).options).some(o=>o.value===value))$(controlId).value=value}
 makeExplorer();
 let v=ex.all.find(x=>equal(x.frets,item.frets));
 if(!v){v={frets:item.frets.slice(),origin:'progression',name:item.name,info:shapeInfo(item.frets,item.r,item.q)};if(!ex.catalog)ex.all.unshift(v)}
 ex.selected=v;ex.target=null;exProgressionActive=id;
 const index=ex.all.indexOf(v);if(index>=ex.display)ex.display=index+1;
 renderExplorer();exProgressionStatus(fullChord(item.r,item.q,item.bass??null)+' shape restored.');focusExProgression(id);
 playShape(item.frets,'');
}
$('exProgressionAdd').addEventListener('click',()=>{
 const v=ex.selected;if(!v||exProgression.length>=128)return;const c=exCfg(),id='shape-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);
 exProgressionUndo={items:exProgression.slice(),active:exProgressionActive};
 exProgression.push({id,r:c.r,q:c.q,bass:c.bass??null,frets:v.frets.slice(),name:v.name||'',filters:Object.fromEntries(Object.entries(exProgressionFilterIds).map(([key,id])=>[key,$(id).value]))});exProgressionActive=id;
 persistExProgression(fullChord(c.r,c.q,c.bass)+' added.');renderExProgression();const list=$('exProgressionList');list.scrollTop=list.scrollHeight;list.scrollLeft=list.scrollWidth;
});
$('exProgressionClear').addEventListener('click',()=>{
 if(!exProgression.length)return;exProgressionUndo={items:exProgression.slice(),active:exProgressionActive};exProgression=[];exProgressionActive=null;
 persistExProgression('Progression cleared. Use Undo to restore it.');renderExProgression();$('exProgressionUndo').focus({preventScroll:true});
});
$('exProgressionUndo').addEventListener('click',()=>{
 if(!exProgressionUndo)return;exProgression=exProgressionUndo.items;exProgressionActive=exProgressionUndo.active;exProgressionUndo=null;
 persistExProgression('Previous shapes restored.');renderExProgression();$('exProgressionAdd').focus({preventScroll:true});
});
exProgressionStatus();
function exCfg(){return {r:+$('exRoot').value,q:$('exQuality').value,bass:$('exBass').value==='any'?null:+$('exBass').value,scaleRoot:+$('exKey').value,scale:$('exScale').value,family:$('exFamily').value,difficulty:$('exDifficulty').value,strings:$('exStrings').value,span:+$('exSpan').value,area:$('exArea').value,open:$('exOpen').value}};
function syncSymbol(){let c=exCfg();$('exSymbol').value=fullChord(c.r,c.q,c.bass)}
function setSymbolStatus(message,error=false){let el=$('exSymbolStatus');el.textContent=message;el.classList.toggle('error',error);el.classList.toggle('success',!error)}
function findSymbol(value=$('exSymbol').value){if(!VF){setSymbolStatus('Chord-name search did not load. Use the root, quality and bass menus below.',true);return}let parsed=VF.parseChordSymbol(value,C.CHORDS,C.LABELS);if(!parsed.ok){setSymbolStatus(parsed.error,true);return}
 if(!Object.hasOwn(C.CHORDS,parsed.q)){
  if(!registerExplorerQuality(parsed.q,parsed.degrees)){setSymbolStatus('Choose a chord with recognised degrees.',true);return;}
  qPairs.push([parsed.q,C.LABELS[parsed.q]]);
  for(const id of ['exQuality','exTargetQuality','tsFromQuality','tsToQuality'])$(id).add(new Option(C.LABELS[parsed.q],parsed.q));
 }
 $('exRoot').value=String(parsed.r);$('exQuality').value=parsed.q;$('exBass').value=parsed.bass===null?'any':String(parsed.bass);$('exSymbol').value=parsed.canonical;setSymbolStatus(`Understood ${parsed.canonical}. Showing grips with ${parsed.bass===null?'every practical bass option':roots[parsed.bass]+' as the lowest note'}.`);makeExplorer()}
const catalogue=window.GuitarLabShapeCatalog, catPageSize=12;
const catStringIds=Array.from({length:6},(_,s)=>'exCatString'+s);
const catNumbers=Array.from({length:24},(_,i)=>[i+1,String(i+1)]);
setOptions('exCatLow',catNumbers,1);setOptions('exCatHigh',catNumbers,24);
catStringIds.forEach((id,s)=>{
 const label=document.createElement('label'),title=document.createElement('span'),select=document.createElement('select');
 label.className='field';title.textContent=['6 · Low E','5 · A','4 · D','3 · G','2 · B','1 · High E'][s];
 select.id=id;label.append(title,select);$('exStringLocks').append(label);
 setOptions(id,[['any','Any'],['open','Ring open'],['sound','Must sound'],['fret','Must fret'],['mute','Mute'],...catNumbers.map(([f])=>[String(f),'Fret '+f])],'any');
});
function catalogPage(offset=0){
 const total=ex.catalog.total;
 const last=Math.max(0,Math.ceil(total/catPageSize)-1)*catPageSize;
 ex.offset=Math.max(0,Math.min(last,offset));
 ex.all=ex.catalog.page(ex.offset,catPageSize).map(frets=>ex.catalogSpecial.get(signatures(frets))||{frets,origin:'catalog'});
 ex.display=catPageSize;
 ex.selected=ex.all.find(v=>ex.selected&&equal(v.frets,ex.selected.frets))||ex.all[0]||null;
 ex.target=null;
 renderExplorer();
}
function searchCatalog(c){
 const noFrets=c.open==='unfretted';
 ex.catalog=catalogue.create({tones:[...pcSet(c.r,c.q)],bass:c.bass,
  low:noFrets?0:+$('exCatLow').value,high:noFrets?0:+$('exCatHigh').value,reach:+$('exCatReach').value,
  open:noFrets?'only':c.open,partial:$('exCatTones').value==='partial',voices:+$('exCatVoices').value,
  strings:catStringIds.map(id=>$(id).value)});
 ex.catalogSpecial=new Map(C.options(c.r,c.q,C.CHORDS[c.q]).map(v=>[signatures(v.frets),{...v,origin:v.factory?'factory':'saved'}]));
 catalogPage();
}
function searchModeUI(){
 const complete=$('exSearchMode').value==='catalog';
 $('exCatalogFilters').hidden=!complete;
 $('exSuggestedFilters').hidden=complete;
 const onlyOpen=Array.from($('exOpen').options).find(o=>o.value==='unfretted');
 onlyOpen.hidden=!complete;
 if(!complete&&$('exOpen').value==='unfretted')$('exOpen').value='any';
 $('exCatalogPages').hidden=!complete;
 return complete;
}
function renderCatalogNavigation(c){
 const total=ex.catalog.total,number=n=>n.toLocaleString(),page=Math.floor(ex.offset/catPageSize)+1,pages=Math.ceil(total/catPageSize);
 for(const [id,disabled] of [['exCatPrev',page<=1],['exCatNext',page>=pages],['exCatPage',pages<2],['exCatGo',pages<2]])$(id).disabled=disabled;
 $('exCatPage').max=Math.max(1,pages);$('exCatPage').value=page;
 $('exCatPages').textContent='of '+number(Math.max(pages,1));
 $('exCatalogPages').hidden=!total;
 $('exCount').textContent=number(total)+' '+(total===1?'shape':'shapes');
 const extraBass=c.bass!==null&&!pcSet(c.r,c.q).has(c.bass);
 const needed=pcSet(c.r,c.q).size+Number(extraBass);
 const available=Math.min(+$('exCatVoices').value||6,catStringIds.filter(id=>$(id).value!=='mute').length);
 const full=$('exCatTones').value==='full';
 const impossible=full&&needed>available;
 $('exSearchStatus').textContent=total?(full?'Every shape includes the full chord formula.':'Partial shapes show their missing degrees.')+(c.bass===null?' All inversions are included.':' '+roots[c.bass]+' is the lowest sounding note.'):
   impossible?'This voicing needs '+needed+' distinct pitches on '+available+' available strings. Allow partial shapes or use more strings.':'No shape meets these filters. Try a different string choice, wider fret range or larger reach.';
 $('exFoundNote').textContent=total?'Shapes '+number(ex.offset+1)+'–'+number(Math.min(total,ex.offset+catPageSize))+' of '+number(total)+' · low E to high E. × means muted.':'';
 $('exMore').hidden=true;
}
function goCatalogPage(){
 if(!ex.catalog)return;
 const page=Number($('exCatPage').value);
 if(!Number.isInteger(page)||page<1||page>Math.ceil(ex.catalog.total/catPageSize)){$('exCatPage').reportValidity();return;}
 catalogPage((page-1)*catPageSize);
}
$('exCatPrev').addEventListener('click',()=>catalogPage(ex.offset-catPageSize));
$('exCatNext').addEventListener('click',()=>catalogPage(ex.offset+catPageSize));
$('exCatGo').addEventListener('click',goCatalogPage);
$('exCatPage').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();goCatalogPage();}});
for(const id of ['exSearchMode','exCatLow','exCatHigh','exCatTones','exCatReach','exCatVoices',...catStringIds])
 $(id).addEventListener('change',()=>{
  if(id==='exCatLow' && +$('exCatLow').value>+$('exCatHigh').value)$('exCatHigh').value=$('exCatLow').value;
  if(id==='exCatHigh' && +$('exCatHigh').value<+$('exCatLow').value)$('exCatLow').value=$('exCatHigh').value;
  makeExplorer();
 });
function makeExplorer(){
 let c=exCfg();
 if(searchModeUI()){searchCatalog(c);return;}
 ex.catalog=null;
 let list=enumerate(c.r,c.q,c),stringSets={top4:[2,3,4,5],top3:[3,4,5],mid4:[1,2,3,4],low4:[0,1,2,3],highest2:[4,5]};
 let special=C.options(c.r,c.q,C.CHORDS[c.q]).map(x=>({frets:x.frets.slice(),score:10000,origin:x.factory?'factory':'saved',name:x.name,id:x.id,info:shapeInfo(x.frets,c.r,c.q)})).filter(x=>{let i=x.info,areaOK=c.area==='all'||c.area==='low'&&i.notes.every(n=>n.f<=6)||c.area==='mid'&&i.notes.every(n=>n.f>=3&&n.f<=10)||c.area==='high'&&i.notes.every(n=>n.f>=8),stringsOK=c.strings==='all'||i.notes.every(n=>stringSets[c.strings].includes(n.s)),openOK=c.open==='only'?i.notes.some(n=>n.f===0):c.open==='none'?!i.notes.some(n=>n.f===0):true;return i.notes.length>=2&&i.span<=c.span&&areaOK&&stringsOK&&openOK&&familyFits(c.family,i,c.bass)});
 let keys=new Set(),combined=[];for(let v of [...special,...list]){if(catalogue.fingering(v.frets).fingers.length>4)continue;let key=signatures(v.frets);if(!keys.has(key)){keys.add(key);combined.push(v)}}if(c.open==='prefer')combined.sort((a,b)=>(b.frets.includes(0)?1:0)-(a.frets.includes(0)?1:0));ex.all=combined;if(!combined.some(x=>ex.selected&&equal(x.frets,ex.selected.frets)))ex.selected=combined[0]||null;ex.display=document.getElementById('lab').classList.contains('simple')?9:18;ex.target=null;renderExplorer();
}
function renderExplorer(){let c=exCfg(),symbol=fullChord(c.r,c.q,c.bass),list=ex.all,el=$('exResults');el.replaceChildren();$('exResultsTitle').textContent=ex.catalog?symbol+' · all shapes':`${symbol} · playable voicings`;$('exCount').textContent=`${list.length} shape${list.length===1?'':'s'}`;$('exSearchStatus').textContent=list.length?`Found ${list.length} filtered grip${list.length===1?'':'s'}${c.bass===null?'':` with ${roots[c.bass]} genuinely lowest`}. Select one to inspect or save.`:'No grips meet every constraint. Increase the fret span, change the voicing family, widen the string set, or relax the bass choice.';
let p=profile(c.r,c.q);$('exTheory').innerHTML=`<b>${symbol} · ${p.d.join(' · ')} · ${[...p.p].map(n=>roots[n]).join(', ')}</b>${c.bass!==null?`<div style="margin-top:6px">Slash bass: <b>${roots[c.bass]}</b> must be the lowest sounding pitch${p.p.has(c.bass)?'. It is also a chord tone.':'. It acts as a separate pedal / bass color.'}</div>`:''}<div style="margin-top:6px">${harmonicRole(c.r,c.q,c.scaleRoot,c.scale)}</div>`;
for(let i=0;i<Math.min(ex.display,list.length);i++){let v=list[i],info=v.info||shapeInfo(v.frets,c.r,c.q),tile=document.createElement('button');tile.type='button';tile.className='shapeTile'+(ex.selected&&equal(v.frets,ex.selected.frets)?' active':'');let name=document.createElement('h4'),bassRole=info.inversion==='1'?'root':info.inversion==='nonchord bass'?'slash tone':info.inversion;name.textContent=v.origin==='saved'?v.name:v.origin==='factory'?'Standard shape':`${roots[info.bass]} lowest · ${bassRole} · ${info.notes.length} strings`;let small=document.createElement('small');const hand=catalogue.fingering(v.frets);if(v.frets.includes(0))tile.classList.add('hasOpen');small.textContent=`${ex.catalog&&info.unique.size<info.p.p.size?'Omits '+info.p.d.filter(d=>!info.unique.has(mod(c.r+C.DEG[d]))).join(', ')+' · ':''}${v.frets.includes(0)?v.frets.filter(f=>f===0).length+' open · ':''}${v.origin==='saved'?'SAVED · ':v.origin==='factory'?'BASE · ':''}${hand.positions} fret position${hand.positions===1?'':'s'} · ${hand.fingers.length} finger${hand.fingers.length===1?'':'s'}${info.colorCount?` · ${info.colorCount} colour note${info.colorCount>1?'s':''}`:''}`;tile.append(name,renderGlyph(v.frets),small);tile.title=`Inspect ${symbol}: ${signatures(v.frets)}`;tile.addEventListener('click',()=>{ex.selected=v;renderExplorer();playShape(v.frets,'')});el.append(tile)}$('exMore').hidden=ex.display>=list.length;$('exFoundNote').textContent=`Showing ${Math.min(ex.display,list.length)} of ${list.length} · Strings read low E to high e; × means muted.`;if(ex.catalog)renderCatalogNavigation(c);renderExSelected();}
function renderExSelected(){renderExProgression();let c=exCfg(),symbol=fullChord(c.r,c.q,c.bass),v=ex.selected;for(const id of ['exPlayChord','exSave','exSend','exCompare','exConnect'])$(id).disabled=!v;if(!v){$('exBeforeBoard').replaceChildren();$('exAfterBoard').replaceChildren();$('exFromText').textContent='';$('exMovement').textContent='';$('exToText').textContent='';$('exTeaching').textContent='';setOptions('exSaved',[['','Choose a shape first']],'');$('exChosenName').textContent=`No ${symbol} shape found`;$('exMainBoard').textContent='No voicing matches the current filters. Try a wider fret span or more strings.';$('exVoiceStats').replaceChildren();$('exVoicingInsight').textContent='Your chord is valid; the current physical filters are simply too narrow.';return}let info=v.info||shapeInfo(v.frets,c.r,c.q),bassRole=info.inversion==='nonchord bass'?'slash / pedal tone':info.inversion;$('exChosenName').textContent=`${symbol} · ${v.origin==='saved'?v.name:v.origin==='factory'?'Factory grip':roots[info.bass]+' lowest'}`;
neck($('exMainBoard'),v.frets,c.r,c.q,{label:symbol,fullRange:!!ex.catalog,view:ex.mode,showTones:$('exAllTones').checked,caged:$('exCaged').checked,scaleRoot:c.scaleRoot,scale:c.scale});let hand=catalogue.fingering(v.frets),stats=$('exVoiceStats');stats.replaceChildren();for(let t of [...(info.notes.some(n=>n.f===0)?[`${info.notes.filter(n=>n.f===0).length} open string${info.notes.filter(n=>n.f===0).length>1?'s':''} ringing`]:[]),`${info.notes.length} sounding strings`,`Uses ${hand.positions} fret position${hand.positions===1?'':'s'}`,`${roots[info.bass]} is lowest · ${bassRole}`,`${info.unique.size} distinct chord tones`,`${info.rootPresent?'Root present':'Root omitted'}`]){let span=document.createElement('span');span.textContent=t;stats.append(span)}let missing=info.p.d.filter(d=>!info.unique.has(mod(c.r+C.DEG[d]))),heard=info.p.d.filter(d=>info.unique.has(mod(c.r+C.DEG[d]))),outside=info.notes.filter(n=>!info.p.p.has(n.pc));$('exVoicingInsight').innerHTML=`<b>Formula heard:</b> ${heard.join(', ')||'none'}<br><b>Omitted:</b> ${missing.join(', ')||'none'}${outside.length?`<br><b>Separate bass color:</b> ${roots[info.bass]} sits below the chord formula.`:''}<br>${c.bass!==null?`<b>Bass check:</b> ✓ ${roots[c.bass]} is the lowest sounding note. `:''}${info.colorCount?`Includes ${info.colorCount} extension color${info.colorCount>1?'s':''}. `:''}${!info.rootPresent?'The root is omitted; the named bass and the other guide tones still define the sound.':''}${info.notes.some(n=>n.f===0)?`<br><b>Open strings:</b> ${info.notes.filter(n=>n.f===0).map(n=>`${STR[n.s]} (${degree(c.r,n.m,info.p.d)==='·'?roots[n.pc]:degree(c.r,n.m,info.p.d)})`).join(', ')} ring through the grip and widen its register.`:''}`;
const handLine=document.createElement('p');
 handLine.textContent=hand.fingers.length?hand.fingers.length+' fretting finger'+(hand.fingers.length===1?'':'s')+' · '+hand.fingers.map((f,i)=>(['Index','Middle','Ring','Little'][i]||'Finger '+(i+1))+': fret '+f.fret+', '+(f.from===f.to?'string '+(6-f.from):'barré strings '+(6-f.from)+'–'+(6-f.to))).join(' · '):'All strings in this shape ring open.';
 $('exVoicingInsight').append(handLine);
 let saves=C.options(c.r,c.q,C.CHORDS[c.q]).filter(x=>{const i=shapeInfo(x.frets,c.r,c.q);return ex.catalog?i.notes.length>=2&&i.notes.every(n=>i.p.p.has(n.pc)||n.pc===c.bass)&&(c.bass===null||i.bass===c.bass):familyFits('any',i,c.bass)});setOptions('exSaved',[['','Choose a compatible saved shape…'],...saves.map(v=>[v.id,v.name])],'');if(ex.catalog)$('exTeaching').textContent='Skip the muted strings when picking a barré. Open notes do not stretch the fretting hand. Use Fretting-hand reach to limit the grip to fewer positions.';else $('exTeaching').innerHTML=insightForFamily(c,info);if(!ex.target){$('exFromText').textContent=symbol;neck($('exBeforeBoard'),v.frets,c.r,c.q,{label:symbol,fullRange:!!ex.catalog,view:ex.mode});$('exToText').textContent='Select Find connection';$('exAfterBoard').textContent='';$('exMovement').textContent=''}else renderConnection();}
function insightForFamily(c,info){let family={any:'Searches practical chord-tone combinations. The fifth is often optional; guide tones and extensions tell you more about the harmony.',shell:'Shell voicings emphasize the 3rd and 7th—the notes that explain chord quality and function.',triad:'Triads contain the three basic tones. Find each inversion, then move the closest notes rather than jumping to a familiar grip.',drop2:'A true drop-2 seventh voicing lowers the second-highest note of a close-position seventh chord by an octave.',rootless:'Rootless grips trade the root for color. Hear these against a bass note to understand why they work.',spread:'Spread voicings separate voices across a wider register; playability still depends on fret reach.'}[c.family],role=info.inversion==='nonchord bass'?'slash / pedal tone':info.inversion;return `<b>Why these shapes?</b><br>${family}<br>Lowest pitch: <b>${roots[info.bass]} (${role})</b>${c.bass!==null?' · this is enforced by your slash-bass request':''}. ${info.p.has7?'The third and seventh determine the seventh-chord quality.':'Hear how the root, third/suspension, and fifth define this chord.'}<br><small>Fingering comfort is estimated from string count, fret span, and location—not guaranteed. Skip any grip that causes strain.</small>`;}
function assignment(a,b){let one=shapeInfo(a.frets,a.r,a.q).notes.slice().sort((x,y)=>x.m-y.m),two=shapeInfo(b.frets,b.r,b.q).notes.slice().sort((x,y)=>x.m-y.m);let best={cost:Infinity,moves:[]};function recur(i,used,moves,cost){if(i===one.length){let tot=cost+Math.max(0,two.length-one.length)*5;if(tot<best.cost)best={cost:tot,moves:moves.slice()};return}if(cost>=best.cost)return;let x=one[i];recur(i+1,used,[...moves,{from:x,to:null,move:0}],cost+9);for(let j=0;j<two.length;j++)if(!(used&(1<<j))){let y=two[j],dist=Math.abs(x.m-y.m),pen=dist+.65*Math.abs(x.s-y.s)+(mod(x.m)===mod(y.m)?-2:0);recur(i+1,used|(1<<j),[...moves,{from:x,to:y,move:y.m-x.m}],cost+pen)}}recur(0,0,[],0);return best}
function findConnection(nextIndex=0){let c=exCfg(),v=ex.selected;if(!v)return;let r=+$('exTargetRoot').value,q=$('exTargetQuality').value;let targetOpts=enumerate(r,q,{family:'any',difficulty:'advanced',strings:c.strings,span:c.span,area:c.area}),saved=C.options(r,q,C.CHORDS[q]).map(x=>({frets:x.frets,origin:x.factory?'factory':'saved',name:x.name,info:shapeInfo(x.frets,r,q)}));let unique=new Set(),all=[];for(let o of [...saved,...targetOpts]){let sig=signatures(o.frets);if(!unique.has(sig)&&o.frets.some(x=>x!==null)){unique.add(sig);all.push({...o,r,q})}}
let prior=$('exPriority').value;let ranked=all.map(x=>{let cost=assignment({...v,r:c.r,q:c.q},x).cost;let info=x.info||shapeInfo(x.frets,r,q),extra=prior==='fingering'?info.span*3+Math.max(0,Math.min(...info.notes.map(n=>n.f))-8)*1:prior==='color'?-info.colorCount*15-info.unique.size*3:0;return {...x,leadCost:cost,ranking:cost+extra}}).sort((a,b)=>a.ranking-b.ranking);ex.targets=ranked;ex.targetIndex=Math.min(nextIndex,Math.max(0,ranked.length-1));ex.target=ranked[ex.targetIndex]||null;if(ex.target)renderConnection();else $('exMovement').textContent='No destination voicing found with these physical constraints. Try a wider span.';}
function renderConnection(){let c=exCfg(),v=ex.selected,b=ex.target;if(!v||!b)return;let a={...v,r:c.r,q:c.q};$('exFromText').textContent=chord(a.r,a.q)+' · '+signatures(a.frets);$('exToText').textContent=chord(b.r,b.q)+' · '+signatures(b.frets);neck($('exBeforeBoard'),a.frets,a.r,a.q,{view:ex.mode});neck($('exAfterBoard'),b.frets,b.r,b.q,{view:ex.mode});let lead=assignment(a,b),m=$('exMovement');m.replaceChildren();let summary=document.createElement('div');summary.className='connectionSummary';let commons=lead.moves.filter(x=>x.to&&mod(x.from.m)===mod(x.to.m)).length,small=lead.moves.filter(x=>x.to&&Math.abs(x.move)<=2).length;summary.textContent=`${commons} shared pitch-class connection${commons===1?'':'s'} · ${small} voices move 0–2 semitones · relative connection score ${Math.round(lead.cost)}.`;m.append(summary);lead.moves.forEach(x=>{let row=document.createElement('div');row.className='motionRow';let n=document.createElement('b');n.textContent=nm(x.from.m);let arrow=document.createElement('span');arrow.textContent=x.to?'→ '+nm(x.to.m):'→ voice omitted';let how=document.createElement('span');how.textContent=x.to?(x.move===0?'Sustained common pitch':mod(x.from.m)===mod(x.to.m)?'Common pitch class, octave shift':(x.move>0?`Up ${x.move}`:`Down ${-x.move}`)+' semitone'+(Math.abs(x.move)===1?'':'s')):'Free voice / release';row.append(n,arrow,how);m.append(row)});
}
let exPlayToken=0;
function playShape(fs,caption='Playing chord'){return audition(fs.map((f,s)=>f===null?null:{m:T[s]+f,s,f}).filter(Boolean),caption,true)}
async function audition(notes,label,arpeggiate=false){let token=++exPlayToken;try{await C.prepareAudio();if(token!==exPlayToken)return;const t=C.getAudioCtx().currentTime+.02;notes.forEach((n,i)=>C.pluck(n.m,t+(arpeggiate?i*.04:0),.75,.25));if(label)$('exSaveStatus').textContent=label}catch(err){$('exSaveStatus').textContent='Recorded guitar playback unavailable: '+err.message}}
async function playPair(){if(!ex.target)return findConnection();let token=++exPlayToken,from=ex.selected,target=ex.target;try{await C.prepareAudio();if(token!==exPlayToken)return;let c=exCfg(),t=C.getAudioCtx().currentTime+.05;from.frets.forEach((f,s)=>{if(f!==null)C.pluck(T[s]+f,t+s*.03,1.05,.19)});target.frets.forEach((f,s)=>{if(f!==null)C.pluck(T[s]+f,t+1.25+s*.03,1.10,.19)});$('exSaveStatus').textContent=`Playing ${chord(c.r,c.q)} → ${chord(target.r,target.q)}`;}catch(e){$('exSaveStatus').textContent=e.message}}
function connectToTransition(withPair){if(mfReady){mfEndpoints.From.enabled=false;if(withPair&&ex.target)mfEndpoints.To.enabled=false;mfSig='';}let c=exCfg();if(!ex.selected)return;setOptions('tsFromRoot',pairs,c.r);setOptions('tsFromQuality',qPairs,c.q);fillShapeOptions('From',ex.selected.frets);if(withPair&&ex.target){setOptions('tsToRoot',pairs,ex.target.r);setOptions('tsToQuality',qPairs,ex.target.q);fillShapeOptions('To',ex.target.frets)}document.querySelector('nav button[data-tab="transLab"]').click();renderTransitionControls();$('tsGenerateStatus').textContent='Your exact Explorer grips have been carried over. Choose a technique and generate.'}
for(const id of ['exStrings','exFamily','exDifficulty','exSpan','exArea','exOpen'])$(id).addEventListener('change',makeExplorer);
for(const id of ['exRoot','exQuality','exBass'])$(id).addEventListener('change',()=>{syncSymbol();setSymbolStatus(`Showing ${$('exSymbol').value}${$('exBass').value==='any'?' in every practical inversion':` with ${roots[+$('exBass').value]} lowest`}.`);makeExplorer()});
for(const id of ['exKey','exScale'])$(id).addEventListener('change',()=>{renderExplorer()});
$('exFind').addEventListener('click',makeExplorer);$('exReset').addEventListener('click',()=>{for(const [id,v] of Object.entries({exStrings:'all',exFamily:'any',exDifficulty:'intermediate',exSpan:'3',exArea:'all',exOpen:'any',exCatTones:'full',exCatVoices:'0',exCatReach:'4',exCatLow:'1',exCatHigh:'24',...Object.fromEntries(catStringIds.map(id=>[id,'any']))}))$(id).value=v;makeExplorer()});
$('exMore').addEventListener('click',()=>{ex.display+=18;renderExplorer()});for(const b of document.querySelectorAll('[data-exview]'))b.addEventListener('click',()=>{ex.mode=b.dataset.exview;document.querySelectorAll('[data-exview]').forEach(x=>x.classList.toggle('on',x===b));renderExSelected()});for(let id of ['exAllTones','exCaged'])$(id).addEventListener('change',renderExSelected);
$('exSymbolForm').addEventListener('submit',e=>{e.preventDefault();findSymbol()});
for(const b of document.querySelectorAll('[data-chord-symbol]'))b.addEventListener('click',()=>{$('exSymbol').value=b.dataset.chordSymbol;findSymbol()});
const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition,speakButton=$('exSpeak');if(!SpeechRecognition){speakButton.disabled=true;speakButton.title='Voice entry is not available in this browser. Type the chord instead.'}else{let recognition=null;speakButton.title='Use this browser’s built-in speech recognition; Guitar Lab does not upload recordings.';speakButton.addEventListener('click',()=>{if(recognition){recognition.stop();return}recognition=new SpeechRecognition();recognition.lang='en-US';recognition.interimResults=false;recognition.maxAlternatives=1;recognition.onstart=()=>{speakButton.textContent='Listening…';setSymbolStatus('Listening for a chord name. Try “D six add nine over F sharp”.')};recognition.onresult=e=>{let words=e.results[0][0].transcript;$('exSymbol').value=words;findSymbol(words)};recognition.onerror=e=>setSymbolStatus(e.error==='not-allowed'?'Microphone permission was not granted. You can type the same chord above.':'I did not catch that chord. Try again or type it.',true);recognition.onend=()=>{recognition=null;speakButton.innerHTML='🎙 <span>Speak</span>'};recognition.start()})}
$('exPlayChord').addEventListener('click',()=>{let c=exCfg();if(ex.selected)playShape(ex.selected.frets,`Playing ${fullChord(c.r,c.q,c.bass)}`)});
$('exSave').addEventListener('click',()=>{let c=exCfg(),v=ex.selected;if(!v)return;let symbol=fullChord(c.r,c.q,c.bass),name=$('exSaveName').value.trim()||`${symbol} · grip ${signatures(v.frets)}`;let status=C.saveCustom(c.r,c.q,v.frets,name);$('exSaveStatus').textContent=status?`Saved “${name}” to your ${chord(c.r,c.q)} collection. Its slash-bass name stays with the voicing and it is available in My chord library and Fills & connections.`:'Could not persist; export a backup from My chord library.';cache.clear();makeExplorer()});
$('exSaved').addEventListener('change',e=>{let c=exCfg(),item=C.options(c.r,c.q,C.CHORDS[c.q]).find(x=>x.id===e.target.value);if(!item)return;ex.selected={...item,frets:item.frets.slice(),origin:item.factory?'factory':'saved',info:shapeInfo(item.frets,c.r,c.q)};if(!ex.catalog&&!ex.all.some(x=>equal(x.frets,item.frets)))ex.all.unshift(ex.selected);renderExplorer()});
$('exSend').addEventListener('click',()=>connectToTransition(false));$('exUsePair').addEventListener('click',()=>connectToTransition(true));$('exConnect').addEventListener('click',()=>findConnection());$('exCompare').addEventListener('click',()=>{findConnection();$('exComparePanel').scrollIntoView({behavior:'smooth',block:'start'})});$('exPrevTarget').addEventListener('click',()=>{if(!ex.targets.length)findConnection();else{ex.targetIndex=(ex.targetIndex+1)%ex.targets.length;ex.target=ex.targets[ex.targetIndex];renderConnection()}});$('exPlayConnection').addEventListener('click',playPair);for(let id of ['exTargetRoot','exTargetQuality','exPriority'])$(id).addEventListener('change',()=>{ex.target=null;findConnection()});

// Transition Studio: phrase objects are immutable musical events, used by tab, explanation AND audio.
/* Interactive composition controls. Runs inside the existing fills module. */
const MC=window.GuitarLabComposer;
const MR=window.GuitarLabRandomizer;
const MF_IDS={mood:'mfMood',artist:'mfArtist',form:'mfForm',tech:'mfTechnique',texture:'mfTexture',palette:'mfPalette',rhythm:'mfRhythm',art:'mfArt',count:'tsCount',bars:'mfBars',meter:'mfMeter',space:'mfSpace',tension:'mfTension',ornament:'mfOrnament',variation:'mfVariation',register:'mfRegister',motion:'tsMotion',target:'tsLand',approach:'mfApproach',minFret:'mfMinFret',maxFret:'mfMaxFret',strings:'mfStrings',open:'mfOpen',stretch:'mfStretch',reach:'tsReach',placement:'mfPlacement',bassLevel:'mfBassLevel',touch:'mfTouch',launch:'mfLaunch',harmony:'mfHarmony',motif:'mfMotif',feature:'mfFeature',featureAt:'mfFeatureAt'};
const cloneFill=x=>JSON.parse(JSON.stringify(x));
const escapeFill=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let mfReady=false,mfSeed=Math.floor(Math.random()*1e8),mfVariants=[],mfIndex=-1,mfSig='',mfCurrent=null,mfEditIndex=-1,mfEditUndo=null,mfSettings={...MC.defaults},mfGrips=[],mfRecipes=[],mfPendingState=null,mfGripUndo=null,mfRandomizing=false;
const mfEndpoints={From:{enabled:false,frets:[null,3,2,0,1,0],name:'',active:4},To:{enabled:false,frets:[null,0,2,0,1,0],name:'',active:4}};
try{const state=JSON.parse(localStorage.getItem('guitarlab-composer-state-v2')||'null');if(state&&typeof state==='object')mfPendingState=state;const grips=JSON.parse(localStorage.getItem('guitarlab-fill-grips-v1')||'[]');if(Array.isArray(grips))mfGrips=grips.filter(x=>validFillEndpoint(x)).slice(0,100);const recipes=JSON.parse(localStorage.getItem('guitarlab-fill-recipes-v1')||'[]');if(Array.isArray(recipes))mfRecipes=recipes.filter(x=>x&&typeof x.name==='string'&&x.settings).slice(0,60)}catch(e){}
function validFillEndpoint(c){return c&&Number.isInteger(c.r)&&c.r>=0&&c.r<12&&Array.isArray(c.frets)&&c.frets.length===6&&c.frets.every(f=>f===null||(Number.isInteger(f)&&f>=0&&f<=24))&&c.frets.some(f=>f!==null)}
function endpointPcs(c){return new Set(c.custom?c.frets.map((f,s)=>f===null?null:mod(T[s]+f)).filter(x=>x!==null):[...pcSet(c.r,c.q)])}
function tsName(c){return c.custom?(c.label||c.name||'Custom grip'):chord(c.r,c.q)}
function mfEndpoint(c){const pcs=[...endpointPcs(c)],has=i=>pcs.includes(mod(c.r+i));return {...c,label:tsName(c),pcs,third:has(4)?4:has(3)?3:has(5)?5:has(2)?2:null,fifth:has(7)?7:has(6)?6:has(8)?8:null,seventh:has(11)?11:has(10)?10:null,toneLabels:c.custom?{}:Object.fromEntries(C.CHORDS[c.q].map(d=>[mod(C.DEG[d]),d]))}}
function mfCustomChord(side){const e=mfEndpoints[side],r=+$('ts'+side+'Root').value,q=$('ts'+side+'Quality').value,ns=e.frets.map((f,s)=>f===null?null:T[s]+f).filter(x=>x!==null);return {r,q,frets:e.frets.slice(),custom:true,label:e.name.trim()||(ns.length===1?MC.midiName(ns[0]):'Custom · '+[...new Set(ns.map(m=>roots[mod(m)]))].join(' / '))}}
function mfRead(){const out={...MC.defaults};for(const [key,id] of Object.entries(MF_IDS)){const el=$(id);if(el)out[key]=el.value}const degree=$('tsStartDeg').value;if(out.launch==='key')out.launch='key:'+(degree==='auto'?0:degree);return out}
function mfOpenSync(){const q=$('mfOpenQuick'),o=$('mfOpen');if(q&&o)q.checked=o.value==='feature'}
function mfApply(settings){for(const [key,value] of Object.entries(settings||{})){const el=$(MF_IDS[key]);if(!el)continue;if(el.tagName==='SELECT'&&!Array.from(el.options).some(o=>o.value===String(value)))continue;el.value=String(value)}if(settings?.bpm!=null){$('tsBpm').value=settings.bpm;$('tsBpmText').textContent=$('tsBpm').value}if(settings?.tech)mfSetTechnique(settings.tech);mfOpenSync();mfUpdateControls()}
function mfPersist(){if(!mfReady)return;try{localStorage.setItem('guitarlab-composer-state-v2',JSON.stringify({settings:mfRead(),endpoints:{From:getTsChord('From'),To:getTsChord('To')},bpm:$('tsBpm').value,key:$('tsKey').value,launchDegree:$('tsStartDeg').value,randomLevel:$('mfRandomLevel').value}));return true}catch(e){$('mfSaveStatus').textContent='Kept for this visit. Export a backup to save these settings.';return false}}
function mfDirty(){if(!mfReady)return;stopPlayback();mfSig='';mfUpdateControls();mfPersist();$('tsGenerateStatus').textContent='Settings changed. Generate a phrase to hear the new direction.';$('mfStale').hidden=!ts.events.length}
function mfSetTechnique(id){const def=MC.techniques.find(x=>x.id===id);if(!def)return;ts.tech=id;if($('mfTechnique'))$('mfTechnique').value=id;document.querySelectorAll('#tsTechniques [data-tech],#tsStyles [data-tech]').forEach(b=>b.classList.toggle('active',b.dataset.tech===id));$('tsMethodHelp').textContent=def.description;}
function mfSelect(el,pairs,value){el.replaceChildren();for(const [v,t] of pairs)el.append(new Option(t,String(v)));if(value!=null&&Array.from(el.options).some(o=>o.value===String(value)))el.value=String(value)}
function mfUpdateTargets(){if(!mfReady)return;const B=mfEndpoint(getTsChord('To')),pcs=B.pcs,current=$('tsLand').value,items=[['any','Any note belonging to B'],['top','Exact highest note in grip B'],['bass','Exact lowest note in grip B']];
 for(const pc of pcs.slice().sort((a,b)=>mod(a-B.r)-mod(b-B.r))){const iv=mod(pc-B.r);items.push(['iv:'+iv,(B.toneLabels[iv]||MC.degreeNames[iv])+' of B · '+roots[pc]])}
 items.push(['col:2','Add 9 colour · '+roots[mod(B.r+2)]],['col:5','Add 11 colour · '+roots[mod(B.r+5)]],['col:9','Add 13 colour · '+roots[mod(B.r+9)]]);
 mfSelect($('tsLand'),items,current);if(!$('tsLand').value)$('tsLand').value='any';
 const note=MC.techniques.find(t=>t.id===ts.tech);if(note)$('tsMethodHelp').textContent=note.description;
}
function mfUpdateControls(){if(!mfReady)return;const m=MC.moods.find(m=>m.id===$('mfMood').value)||MC.moods[0],p=MC.profiles.find(p=>p.id===$('mfArtist').value)||MC.profiles[0],f=MC.forms.find(f=>f.id===$('mfForm').value)||MC.forms[0];
 $('mfDirection').textContent=m.description+' '+(p.id==='own'?'':p.description);$('mfFormHelp').textContent=f.description;
 document.querySelectorAll('[data-mf-mood]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mfMood===m.id)));
 for(const id of ['mfSpace','mfTension','mfOrnament','mfVariation','mfBassLevel','mfTouch']){const lab=$(id+'Value');if(lab)lab.textContent=$(id).value+'%'}
 $('mfKeyLaunch').hidden=$('mfLaunch').value!=='key';
 mfUpdateTargets();
}
function mfLoadEndpoint(side,c){if(!validFillEndpoint(c))return;const q=qPairs.some(([q])=>q===c.q)?c.q:'maj';$('ts'+side+'Root').value=String(c.r);$('ts'+side+'Quality').value=q;fillShapeOptions(side,c.frets);const e=mfEndpoints[side];e.enabled=!!c.custom;e.frets=c.frets.slice();e.name=String(c.label||c.name||'').slice(0,60);renderTransitionControls()}
function mfEndpointMarkup(side){const tag=side==='From'?'A':'B';return `<div class="mfEndpoint" id="mfEndpoint${side}"><div class="segmented" role="group" aria-label="${tag} endpoint source"><button type="button" data-mf-mode="preset" data-side="${side}" aria-pressed="true">Preset grip</button><button type="button" data-mf-mode="custom" data-side="${side}" aria-pressed="false">Build my own</button></div><div class="mfCustom" id="mfCustom${side}" hidden><label class="field"><span>Name this chord or note</span><input type="text" maxlength="60" id="mfName${side}" placeholder="A name, or leave it automatic"></label><div class="mfGripInputs" id="mfGripInputs${side}"></div><div class="mfGripReadout" id="mfGripReadout${side}"></div><div class="mfGripShortcuts"><button type="button" class="btn small" data-mf-grip="single" data-side="${side}">Keep selected note only</button><button type="button" class="btn small" data-mf-grip="down" data-side="${side}">−1 fret</button><button type="button" class="btn small" data-mf-grip="up" data-side="${side}">+1 fret</button></div><details class="mfDetail"><summary>Tap notes on the fretboard</summary><div class="mfGripNeck" id="mfGripNeck${side}" aria-label="Custom ${tag} fretboard"></div></details><label class="field"><span>Reference root for interval names</span><select id="mfRoot${side}"></select></label><p class="micro">Standard tuning · E A D G B e. Empty = muted. One note, two notes or any chord is valid.</p></div><div class="mfGripSave"><select id="mfGrips${side}" aria-label="Saved grips for ${tag}"></select><button type="button" class="btn small" id="mfSaveGrip${side}">Save grip</button></div></div>`}
function initCustomEndpoints(){for(const side of ['From','To']){
 const wrap=document.createElement('div');wrap.innerHTML=mfEndpointMarkup(side);const panel=wrap.firstElementChild;$('ts'+side+'Diagram').after(panel);
 mfSelect($('mfRoot'+side),pairs,$('ts'+side+'Root').value);
 const inputs=$('mfGripInputs'+side);for(let s=0;s<6;s++){const label=document.createElement('label');label.className='mfStringInput';const title=document.createElement('button');title.type='button';title.textContent=STR[s];title.setAttribute('aria-label','Select '+STR[s]+' string for custom '+(side==='From'?'A':'B'));title.addEventListener('click',()=>{mfEndpoints[side].active=s;renderCustomEndpoints()});const input=document.createElement('input');input.type='number';input.min='0';input.max='24';input.step='1';input.placeholder='×';input.setAttribute('aria-label','Custom '+(side==='From'?'A':'B')+', '+STR[s]+' string fret');input.dataset.mfString=s;input.addEventListener('input',()=>{const val=input.value.trim();mfEndpoints[side].frets[s]=val===''?null:clamp(Math.round(Number(val)||0),0,24);mfEndpoints[side].active=s;customEndpointChanged(side)});const mute=document.createElement('button');mute.type='button';mute.textContent='×';mute.setAttribute('aria-label','Mute '+STR[s]+' string in custom '+(side==='From'?'A':'B'));mute.addEventListener('click',()=>{mfEndpoints[side].frets[s]=null;mfEndpoints[side].active=s;customEndpointChanged(side)});label.append(title,input,mute);inputs.append(label)}
 const neck=$('mfGripNeck'+side);for(let s=5;s>=0;s--){const row=document.createElement('div');row.className='mfGripString';const name=document.createElement('span');name.textContent=STR[s];row.append(name);for(let f=0;f<=24;f++){const b=document.createElement('button');b.type='button';b.dataset.string=s;b.dataset.fret=f;b.textContent=roots[mod(T[s]+f)];b.title=STR[s]+' · fret '+f+' · '+MC.midiName(T[s]+f);b.setAttribute('aria-label',b.title);row.append(b)}neck.append(row)}
 neck.addEventListener('click',e=>{const b=e.target.closest('button[data-fret]');if(!b)return;const s=+b.dataset.string,f=+b.dataset.fret;mfEndpoints[side].frets[s]=mfEndpoints[side].frets[s]===f?null:f;mfEndpoints[side].active=s;customEndpointChanged(side)});
 $('mfName'+side).addEventListener('input',e=>{mfEndpoints[side].name=e.target.value;customEndpointChanged(side,false)});
 $('mfRoot'+side).addEventListener('change',e=>{$('ts'+side+'Root').value=e.target.value;customEndpointChanged(side)});
 $('mfSaveGrip'+side).addEventListener('click',()=>{const c=getTsChord(side);if(!validFillEndpoint(c)){mfMessage('Add at least one note before saving a grip.');return}const entry={...c,custom:!!c.custom,id:'grip-'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),label:tsName(c)};mfGrips.unshift(entry);mfGrips=mfGrips.slice(0,100);try{localStorage.setItem('guitarlab-fill-grips-v1',JSON.stringify(mfGrips));mfMessage('Saved '+entry.label+'. It is available for either endpoint.')}catch(e){mfMessage('Saved for this visit. Export a studio backup to keep it.')}renderGripMenus();renderMusicalGripCollection()});
 $('mfGrips'+side).addEventListener('change',e=>{const c=mfGrips.find(x=>x.id===e.target.value);if(c){mfLoadEndpoint(side,c);mfDirty()}});
 panel.querySelectorAll('[data-mf-mode]').forEach(b=>b.addEventListener('click',()=>{const c=getTsChord(side),e=mfEndpoints[side];if(b.dataset.mfMode==='custom'&&!e.enabled){e.frets=c.frets.slice();e.name=''}e.enabled=b.dataset.mfMode==='custom';if(!e.enabled)fillShapeOptions(side);if(e.enabled&&triMode){triMode=false;document.querySelectorAll('#tsGripMode button').forEach(x=>x.classList.toggle('on',x.dataset.gm==='all'))}customEndpointChanged(side)}));
 panel.querySelectorAll('[data-mf-grip]').forEach(b=>b.addEventListener('click',()=>{const e=mfEndpoints[side],action=b.dataset.mfGrip;mfGripUndo=cloneFill(mfEndpoints);if(action==='single'){const s=e.active,f=e.frets[s]??0;e.frets=Array(6).fill(null);e.frets[s]=f}else{const delta=action==='up'?1:-1;if(e.frets.some(f=>f!==null&&(f+delta<0||f+delta>24))){mfMessage('That shift would move a note outside frets 0–24.');return}e.frets=e.frets.map(f=>f===null?null:f+delta)}customEndpointChanged(side)}));
 }renderGripMenus();}
function renderGripMenus(){for(const side of ['From','To'])if($('mfGrips'+side))mfSelect($('mfGrips'+side),[['','Load a saved grip…'],...mfGrips.map(g=>[g.id,g.label||g.name||'Saved grip'])],'')}
function customEndpointChanged(side,redraw=true){stopPlayback();mfSig='';ts.events=[];mfEditIndex=-1;if(redraw)renderTransitionControls();else{renderCustomEndpoints();mfUpdateTargets()}mfPersist();renderPhrase();$('tsGenerateStatus').textContent='Endpoint '+(side==='From'?'A':'B')+' updated. Generate a new musical connection.';}
function renderCustomEndpoints(){if(!mfReady)return;for(const side of ['From','To']){
 const e=mfEndpoints[side],c=getTsChord(side),custom=$('mfCustom'+side);if(!custom)continue;custom.hidden=!e.enabled;
 $('mfEndpoint'+side).querySelectorAll('[data-mf-mode]').forEach(b=>{const on=(b.dataset.mfMode==='custom')===e.enabled;b.setAttribute('aria-pressed',String(on));b.classList.toggle('on',on)});
 $('ts'+side+'Root').closest('.fields2').hidden=e.enabled;$('ts'+side+'Shape').closest('label').hidden=e.enabled||triMode;
 if(e.enabled)$('ts'+side+'Tri').hidden=true;
 if(document.activeElement!==$('mfName'+side))$('mfName'+side).value=e.name;$('mfRoot'+side).value=$('ts'+side+'Root').value;
 for(const input of $('mfGripInputs'+side).querySelectorAll('input')){const s=+input.dataset.mfString;if(document.activeElement!==input)input.value=e.frets[s]===null?'':String(e.frets[s]);input.parentElement.classList.toggle('isSelected',s===e.active)}
 $('mfGripNeck'+side).querySelectorAll('button').forEach(b=>{const on=e.frets[+b.dataset.string]===+b.dataset.fret;b.setAttribute('aria-pressed',String(on))});
 const ns=c.frets.map((f,s)=>f===null?null:MC.midiName(T[s]+f)).filter(Boolean);$('mfGripReadout'+side).textContent=ns.length?ns.join(' · '):'No notes yet. Add one or more frets.';
 }refreshMusicalEndpointCards();}
function mfMessage(text){$('mfSaveStatus').textContent=text;const d=$('mfSaveStatus').closest('details'),g=$('tsGenerateStatus');if(g&&(!d||!d.open))g.textContent=text}
function mfPanelMarkup(){return `<section class="panel mfComposer" id="mfComposer" aria-labelledby="mfTitle">
 <div class="mfPanelHeading"><div><span class="eyebrow">A musical thought, from A to B</span><h2 id="mfTitle">Make it a phrase.</h2></div><span class="mfEdition">Phrase studio</span></div>
 <p class="mfLead">Start with a mood. Give the phrase an idea, an answer and a place to land.</p>
 <label class="field"><span>Start from a musical idea</span><select id="mfPreset"></select></label>
 <div class="mfMoodRow" id="mfMoodRow" role="group" aria-label="Mood"></div><select id="mfMood" aria-label="Fill mood" hidden></select>
 <p class="mfDirection" id="mfDirection"></p>
 <div class="mfFields"><label class="field"><span>Guitarist influence</span><select id="mfArtist"></select></label><label class="field"><span>Phrase theme</span><select id="mfForm"></select></label></div><p class="micro" id="mfFormHelp"></p>
 <div class="mfFields"><label class="field"><span>Musical vocabulary</span><select id="mfTechnique"></select></label><label class="field"><span>Texture</span><select id="mfTexture"></select></label></div><div id="mfTechniqueHelp"></div><label class="mfOpenQuick"><input type="checkbox" id="mfOpenQuick"><span><b>Open-string embellishments</b><small>Fills lean on the open strings: hammer-ons from them, pull-offs back to them, and an open chord tone left ringing under the line. Best in keys that share the open strings (C, G, D, A, E, Am, Em) with open chords like C → G.</small></span></label>
 <details class="mfDetail" id="mfTargets"><summary><span>Targets & harmony<small>Choose the actual first and last notes, and how they connect.</small></span></summary><div class="mfDetailBody"><div id="mfKeySlot"></div><div class="mfFields"><label class="field"><span>Start the melody on</span><select id="mfLaunch"><option value="auto">A chord tone near the grip</option><option value="top">Exact top note of A</option><option value="bass">Exact bass note of A</option><option value="r">Root / reference root of A</option><option value="key">A chosen scale degree</option></select></label><div id="mfLandSlot"></div></div><div id="mfKeyLaunch"><div id="mfDegreeSlot"></div></div><div class="mfFields"><label class="field"><span>Approach to the final note</span><select id="mfApproach"><option value="auto">Follow the musical idea</option><option value="step">A scale step</option><option value="below">A semitone from below</option><option value="above">Lean from above</option><option value="enclose">Above, below, then resolve</option><option value="free">Any interval</option></select></label><label class="field"><span>Harmonic change inside the fill</span><select id="mfHarmony"><option value="source">Stay with A until B arrives</option><option value="anticipate">Hint at B in the final third</option></select></label></div><div class="mfFields"><label class="field"><span>A note to feature inside the phrase</span><select id="mfFeature"></select></label><label class="field"><span>Feature it around</span><select id="mfFeatureAt"><option value=".25">The first quarter</option><option value=".5">The midpoint</option><option value=".75">The final quarter</option></select></label></div><div class="mfSeedBox"><label class="field"><span>Your own melodic seed (optional)</span><input type="text" id="mfMotif" maxlength="35" placeholder="e.g. 3 2 1 — up to four notes" autocomplete="off" spellcheck="false"></label><div class="mfDegreePad" id="mfDegreePad" role="group" aria-label="Sketch a melodic seed"></div><div class="buttonRow"><button class="btn small" type="button" id="mfHearSeed">Hear the seed</button><button class="btn small" type="button" id="mfClearSeed">Clear seed</button></div><p class="micro">Tap degrees or type them. The opening keeps your seed, develops it, then finds an ending. Use b3 / #4 for colour and an apostrophe for an octave up.</p></div><label class="field"><span>Passing-note palette</span><select id="mfPalette"></select></label><div class="mfSlider"><label for="mfTension">Chromatic tension <output id="mfTensionValue"></output></label><input type="range" min="0" max="100" id="mfTension"></div><p class="micro">Targets name the note you will actually hear. Added 9 / 11 / 13 options deliberately add a colour over B. A custom endpoint uses its exact sounding notes.</p></div></details>
 <details class="mfDetail"><summary><span>Rhythm & breathing<small>Length, feel, pickup, spaces and melodic movement.</small></span></summary><div class="mfDetailBody"><div class="mfFields"><div id="mfCountSlot"></div><label class="field"><span>Phrase length</span><select id="mfBars"><option value="1">1 bar</option><option value="2">2 bars</option><option value="3">3 bars</option><option value="4">4 bars</option></select></label></div><div class="mfFields"><label class="field"><span>Pulse / meter</span><select id="mfMeter"><option value="4">4/4 · four quarter-note pulses</option><option value="3">3/4 · three quarter-note pulses</option><option value="2">6/8 · two dotted-quarter pulses</option></select></label><label class="field"><span>Rhythm language</span><select id="mfRhythm"></select></label></div><div class="mfFields"><label class="field"><span>Where the fill starts</span><select id="mfPlacement"><option value="auto">Leave room for A, then speak</option><option value="start">Start on the first beat</option><option value="pickup2">Only the last two pulses</option><option value="pickup1">Only the last pulse</option></select></label><div id="mfMotionSlot"></div></div><div class="mfSlider"><label for="mfSpace">Breathing space <output id="mfSpaceValue"></output></label><input id="mfSpace" type="range" min="0" max="100"></div><p class="micro">Spaces are part of the phrase. B arrives on the next bar’s downbeat; a setting that cannot fit will ask for more time.</p></div></details>
 <details class="mfDetail"><summary><span>Fretboard & touch<small>Strings, fret limits, reach, articulation and dynamics.</small></span></summary><div class="mfDetailBody"><div class="mfFields"><label class="field"><span>First fret allowed</span><input type="number" min="0" max="24" id="mfMinFret"></label><label class="field"><span>Last fret allowed</span><input type="number" min="0" max="24" id="mfMaxFret"></label></div><div class="mfFields"><label class="field"><span>Melody strings</span><select id="mfStrings"><option value="all">All six strings</option><option value="top3">Top three · G B e</option><option value="middle">Middle four · A D G B</option><option value="low">Low three · E A D</option><option value="s5">High e only</option><option value="s4">B string only</option><option value="s3">G string only</option><option value="s2">D string only</option><option value="s1">A string only</option><option value="s0">Low E only</option></select></label><label class="field"><span>Melody register</span><select id="mfRegister"><option value="auto">Near the chosen grips</option><option value="low">Low / grounded</option><option value="middle">Middle / singing</option><option value="high">High / lifted</option></select></label></div><div class="mfFields"><label class="field"><span>Open strings</span><select id="mfOpen"><option value="allow">Allowed</option><option value="prefer">Prefer ringing open strings</option><option value="feature">Open-string embellishments</option><option value="avoid">No open strings</option></select></label><label class="field"><span>Simultaneous finger stretch</span><select id="mfStretch"><option value="2">2 frets · compact</option><option value="3">3 frets · comfortable</option><option value="4">4 frets · natural</option><option value="5">5 frets · wide</option><option value="7">7 frets · advanced</option></select></label></div><div id="mfReachSlot"></div><label class="field"><span>Articulation</span><select id="mfArt"><option value="auto">Follow vocabulary / influence</option><option value="picked">Every note picked</option><option value="legato">Hammer-ons & pull-offs</option><option value="slides">Sliding connections</option><option value="bends">Bent vocal approaches</option><option value="vibrato">Sustained vibrato</option><option value="mixed">A tasteful mixture</option></select></label><div class="mfSlider"><label for="mfOrnament">Ornament amount <output id="mfOrnamentValue"></output></label><input id="mfOrnament" type="range" min="0" max="100"></div><div class="mfSlider"><label for="mfTouch">Human touch <output id="mfTouchValue"></output></label><input id="mfTouch" type="range" min="0" max="100"></div><div class="mfSlider"><label for="mfBassLevel">Supporting bass level <output id="mfBassLevelValue"></output></label><input id="mfBassLevel" type="range" min="0" max="100"></div><p class="micro">Fret limits and string choices are respected. Wide or incompatible restrictions are reported rather than silently replaced.</p></div></details>
 <div class="mfRandomControls"><span>Random fill difficulty</span><input type="hidden" id="mfRandomLevel" value="medium"><div class="segmented" id="mfRandomDifficulty" role="group" aria-label="Random fill difficulty"><button type="button" data-level="easy" aria-pressed="false">Easy</button><button type="button" class="on" data-level="medium" aria-pressed="true">Medium</button><button type="button" data-level="hard" aria-pressed="false">Hard</button><button type="button" data-level="complex" aria-pressed="false">Complex</button></div><p class="micro" id="mfRandomHelp">Shuffle both chords, grips, key, musical direction, targets, rhythm, fretboard and tempo.</p></div>
 <div class="mfActionBar"><div id="mfGenerateSlot"><button type="button" class="btn" id="mfRandomize" aria-describedby="mfRandomHelp">↻ Randomize all</button></div><button type="button" class="btn" id="mfFresh">Fresh ideas</button><button type="button" class="btn" id="mfReset">Reset direction</button></div><div id="mfStatusSlot"></div>
 <div class="mfVariationBar"><span>Develop this phrase</span><button type="button" class="btn small" id="mfKeepMelody">Same melody, new rhythm</button><button type="button" class="btn small" id="mfNewEnding">Keep the opening, new ending</button><button type="button" class="btn small" id="mfSimplify">Strip the ornaments</button><button type="button" class="btn small" id="mfUndoEdit" hidden>Undo change</button></div>
 <details class="mfDetail"><summary><span>My studio<small>Save a recipe or keep a portable backup of your phrases and grips.</small></span></summary><div class="mfDetailBody"><div class="mfSaveRow"><input type="text" maxlength="60" id="mfRecipeName" placeholder="Name this sound / recipe" aria-label="Recipe name"><button type="button" class="btn" id="mfSaveRecipe">Save recipe</button></div><div class="mfSaveRow"><select id="mfRecipes" aria-label="My saved recipes"></select><button type="button" class="btn" id="mfLoadRecipe">Load</button><button type="button" class="btn" id="mfDeleteRecipe">Remove</button></div><div class="buttonRow"><button type="button" class="btn small" id="mfBackup">Export studio backup</button><button type="button" class="btn small" id="mfImport">Import backup</button><button type="button" class="btn small" id="mfUndoGrip" hidden>Undo removed grip</button></div><div id="mfGripCollection"></div><input type="file" accept="application/json,.json" id="mfImportFile" hidden><p id="mfSaveStatus" class="micro" aria-live="polite">Settings save automatically in this browser. Save good phrases in the notebook below.</p></div></details>
 <details class="mfDetail mfListening"><summary>What the influences mean</summary><div class="mfDetailBody"><p>These are original musical studies built around broad ideas: a developed motif, a vocal-shaped line, independent thumb bass, moving inner voices or a rhythmic hook. Combine an influence with a different texture to find your own language.</p><p>Useful first-hand teaching: <a href="https://truefire.com/robben-ford/motif-revolution/c801" target="_blank" rel="noopener">Robben Ford on motifs</a>; <a href="https://truefire.com/tommy-emmanuel/fingerstyle-milestones/c696" target="_blank" rel="noopener">Tommy Emmanuel on melody and thumb</a>; <a href="https://artistworks.com/martin-taylor" target="_blank" rel="noopener">Martin Taylor on independent voices</a>; <a href="https://jamplay.com/guitar-lessons/mark-lettieri" target="_blank" rel="noopener">Mark Lettieri on rhythm and phrasing</a>.</p></div></details>
 </section>`}
function initMusicalStudio(){
 const host=document.querySelector('#transLab .studioMain'),holder=document.createElement('div');holder.innerHTML=mfPanelMarkup();host.prepend(holder.firstElementChild);
 const menus={mfMood:MC.moods.map(x=>[x.id,x.name]),mfArtist:MC.profiles.map(x=>[x.id,x.name]),mfForm:MC.forms.map(x=>[x.id,x.name]),mfTexture:MC.textures,mfPalette:MC.palettes,mfRhythm:MC.rhythms};for(const [id,items] of Object.entries(menus))mfSelect($(id),items);
 mfSelect($('mfFeature'),[['off','No extra target'],...Array.from({length:7},(_,i)=>['key:'+i,'Scale degree '+(i+1)]),...roots.map((n,i)=>['pc:'+i,'Pitch '+n])]);
 for(let d=1;d<=7;d++){const b=document.createElement('button');b.type='button';b.className='btn small';b.textContent=String(d);b.setAttribute('aria-label','Add scale degree '+d+' to the melodic seed');b.addEventListener('click',()=>{const el=$('mfMotif'),words=el.value.trim().split(/\s+/).filter(Boolean);if(words.length>=4){mfMessage('The seed holds up to four notes. Clear it or edit the text to change the idea.');return}el.value=words.concat(String(d)).join(' ');mfDirty()});$('mfDegreePad').append(b)}
 $('mfMotif').addEventListener('input',mfDirty);$('mfClearSeed').addEventListener('click',()=>{$('mfMotif').value='';mfDirty()});$('mfHearSeed').addEventListener('click',async()=>{const ki=tsKeyInfo(),parsed=MC.parseMotif($('mfMotif').value,ki.key,ki.mode);if(parsed.error){mfMessage(parsed.error);return}if(!parsed.notes.length){mfMessage('Sketch a few seed notes first.');return}stopPlayback();try{await C.prepareAudio();const t=C.getAudioCtx().currentTime+.03,base=60+ki.key;parsed.notes.forEach((n,i)=>{const m=base+n.iv+n.octave;const source=C.pluck(m,t+i*.4,.35,.27);if(source)ts.sources.push(source)})}catch(e){mfMessage(e.message)}});
 const techSel=$('mfTechnique');for(const family of [...new Set(MC.techniques.map(x=>x.family))]){const group=document.createElement('optgroup');group.label=family;MC.techniques.filter(x=>x.family===family).forEach(x=>group.append(new Option(x.name,x.id)));techSel.append(group)}
 for(const tech of MC.techniques){if(!document.querySelector('[data-tech="'+tech.id+'"]')){const b=document.createElement('button');b.type='button';b.dataset.tech=tech.id;const t=document.createElement('b');t.textContent=tech.name;b.append(t);$('tsTechniques').append(b)}methodHelp[tech.id]=tech.description}
 mfSelect($('mfPreset'),[['','Choose a starting idea…'],...MC.presets.map((p,i)=>[i,p.name])]);
 for(const mood of MC.moods){const b=document.createElement('button');b.type='button';b.className='mfMoodChip';b.dataset.mfMood=mood.id;b.textContent=mood.name;b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>{$('mfMood').value=mood.id;$('mfSpace').value=Math.round(mood.space*100);$('mfTension').value=Math.round(mood.tension*100);mfDirty()});$('mfMoodRow').append(b)}
 // Existing control IDs and hooks stay intact while their layout becomes easier to explore.
 const move=(id,slot)=>{const n=$(id);if(n)$(slot).append(n.closest('label')||n)};
 move('tsKey','mfKeySlot');$('mfKeySlot').append($('tsKeyNote'));move('tsCount','mfCountSlot');$('tsCount').previousElementSibling.textContent='Melody attacks';mfSelect($('tsCount'),Array.from({length:22},(_,i)=>[i+3,String(i+3)]),8);
 move('tsLand','mfLandSlot');$('tsLand').previousElementSibling.textContent='Land the melody on';move('tsStartDeg','mfDegreeSlot');move('tsMotion','mfMotionSlot');move('tsReach','mfReachSlot');
 $('mfTechniqueHelp').append($('tsMethodHelp'));
 for(const id of ['tsGenerate','tsPrev'])$('mfGenerateSlot').append($(id));$('tsGenerate').after($('mfRandomize'));$('tsGenerate').textContent='✦ Generate fill';$('tsPrev').textContent='← Previous idea';$('mfStatusSlot').append($('tsGenerateStatus'));
 $('mfRandomize').addEventListener('click',randomizeMusicalFill);$('mfRandomDifficulty').querySelectorAll('[data-level]').forEach(b=>b.addEventListener('click',()=>{mfSetRandomLevel(b.dataset.level);mfPersist()}));mfSetRandomLevel(mfPendingState?.randomLevel||'medium');
 document.querySelector('#tsExercise + .buttonRow')?.append($('tsChallenge'));
 $('tsVocabMode').classList.add('mfLegacyVocabulary');$('tsStyles').classList.add('mfLegacyVocabulary');$('tsTechniques').classList.add('mfLegacyVocabulary');
 initCustomEndpoints();mfReady=true;
 const oldPanel=$('tsPhraseTitle').closest('section'),strip=document.createElement('div');strip.className='mfPhraseStory';strip.id='mfPhraseStory';oldPanel.querySelector('.transport').before(strip);
 const stale=document.createElement('p');stale.id='mfStale';stale.className='mfStale';stale.hidden=true;stale.textContent='You changed the direction. This is still the previous phrase until you generate again.';strip.before(stale);
 const resultTools=document.createElement('div');resultTools.className='mfResultTools';resultTools.innerHTML='<button type="button" class="btn small" id="mfResultPrev">← Previous</button><button type="button" class="btn small primary" id="mfResultNext">Another idea →</button><button type="button" class="btn small" id="mfBackToDirection">Shape the direction ↑</button>';strip.before(resultTools);$('mfResultPrev').addEventListener('click',()=>generatePhrase(-1));$('mfResultNext').addEventListener('click',()=>generatePhrase(1));$('mfBackToDirection').addEventListener('click',()=>$('mfComposer').scrollIntoView({behavior:'smooth',block:'start'}));
 const listen=document.createElement('div');listen.className='mfListenOptions';listen.innerHTML='<label>Hear <select id="mfListen"><option value="context">A → fill → B</option><option value="fill">Fill only</option><option value="melody">Melody only</option><option value="support">Bass & harmony only</option></select></label><label><input type="checkbox" id="mfLoop"> Loop phrase</label><label><input type="checkbox" id="mfCountIn"> One-bar count-in</label>';
 oldPanel.querySelector('.transport').after(listen);listen.append($('tsClick').closest('label'));if(window.GuitarLabPicking){const w=document.createElement('label');w.className='mfPickWrap';w.title='How the chords under your fill are played';w.append('Chords ',window.GuitarLabPicking.select({id:'mfPickSel',strum:'Strummed once',onChange:id=>{stopPlayback();const p=window.GuitarLabPicking.pattern(id);$('tsNowPlaying').textContent=!p?'The chords are strummed under your fill.':'The chords are '+(p.fam==='arp'?'arpeggiated':'fingerpicked')+' under your fill ('+p.name+'). It stays below your melody and off its strings.'}}));listen.append(w)}
 const timeline=document.createElement('div');timeline.id='mfTimeline';timeline.className='mfTimeline';timeline.setAttribute('aria-label','Phrase timeline');$('tsTab').before(timeline);
 const edit=document.createElement('div');edit.id='mfNoteEditor';edit.className='mfNoteEditor';edit.hidden=true;edit.innerHTML='<div class="mfEditHeader"><b id="mfEditTitle">Edit attack</b><button type="button" class="btn small" id="mfEditClose">Close editor</button></div><div class="mfEditGrid"><label class="field"><span>Voice in this attack</span><select id="mfEditVoice"></select></label><label class="field"><span>String</span><select id="mfEditString"></select></label><label class="field"><span>Fret</span><input type="number" min="0" max="24" id="mfEditFret"></label><label class="field"><span>Beat / pulse position</span><input type="number" min="0" step="0.25" id="mfEditBeat"></label><label class="field"><span>Length in pulses</span><input type="number" min="0.08" max="8" step="0.25" id="mfEditDuration"></label><label class="field"><span>Articulation</span><select id="mfEditArt"><option value="">Picked</option><option value="h">Hammer-on</option><option value="p">Pull-off</option><option value="/">Slide up</option><option value="\\">Slide down</option><option value="b1">Half-step bend</option><option value="b2">Whole-step bend</option><option value="v">Vibrato</option></select></label></div><div class="mfSaveRow"><button type="button" class="btn primary" id="mfEditApply">Apply note edit</button><button type="button" class="btn" id="mfEditRest">Make this attack a rest</button><button type="button" class="btn" id="mfEditRestore">Undo last change</button></div><p class="micro" id="mfEditStatus" aria-live="polite">Pitch, tab and playback share the same notes.</p>';
 $('tsTab').after(edit);mfSelect($('mfEditString'),STR.map((s,i)=>[i,s]));
 for(const [key,id] of Object.entries(MF_IDS)){const el=$(id);if(!el)continue;el.addEventListener(el.type==='range'?'input':'change',()=>{if(key==='tech')mfSetTechnique(el.value);if(key==='open')mfOpenSync();mfDirty()})}
 $('mfOpenQuick')?.addEventListener('change',e=>{const o=$('mfOpen');o.value=e.target.checked?'feature':'allow';mfDirty();$('tsGenerateStatus').textContent=e.target.checked?'Open strings on. Generate a fill to hear open-string ideas between your chords.':'Open strings back to normal. Generate again to hear the difference.'});mfOpenSync();
 $('mfPreset').addEventListener('change',()=>{const p=MC.presets[+$('mfPreset').value];if(!$('mfPreset').value||!p)return;mfApply({...MC.defaults,...p.settings});mfDirty();mfMessage('Loaded “'+p.name+'”. Change anything you like.')});
 $('mfFresh').addEventListener('click',()=>{mfSeed=Math.floor(Math.random()*1e9);mfSig='';generatePhrase(1)});
 $('mfReset').addEventListener('click',()=>{mfApply(MC.defaults);$('tsStartDeg').value='auto';mfDirty()});
 $('mfKeepMelody').addEventListener('click',()=>mutateMusicalPhrase('rhythm'));$('mfNewEnding').addEventListener('click',()=>mutateMusicalPhrase('ending'));$('mfSimplify').addEventListener('click',()=>mutateMusicalPhrase('simple'));$('mfUndoEdit').addEventListener('click',undoMusicalEdit);
 $('mfEditClose').addEventListener('click',()=>{mfEditIndex=-1;$('mfNoteEditor').hidden=true});$('mfEditVoice').addEventListener('change',()=>renderMusicalEditor(false));$('mfEditApply').addEventListener('click',applyMusicalEdit);$('mfEditRest').addEventListener('click',()=>{if(mfEditIndex<0)return;rememberMusicalEdit();ts.events[mfEditIndex].notes=[];ts.events[mfEditIndex].purpose='A deliberate rest';finishMusicalEdit('Attack replaced with a rest.');});$('mfEditRestore').addEventListener('click',undoMusicalEdit);
 $('mfSaveRecipe').addEventListener('click',()=>{const name=$('mfRecipeName').value.trim()||MC.moods.find(m=>m.id===$('mfMood').value).name+' recipe';mfRecipes.unshift({id:'recipe-'+Date.now().toString(36),name:name.slice(0,60),settings:{...mfRead(),bpm:$('tsBpm').value}});mfRecipes=mfRecipes.slice(0,60);saveMusicalRecipes();mfMessage('Saved recipe “'+name+'”. It keeps your sound settings; phrases save separately below.')});
 $('mfLoadRecipe').addEventListener('click',()=>{const p=mfRecipes.find(p=>p.id===$('mfRecipes').value);if(p){mfApply(p.settings);mfDirty();mfMessage('Loaded “'+p.name+'”.')}});
 $('mfDeleteRecipe').addEventListener('click',()=>{const id=$('mfRecipes').value;if(!id)return;mfRecipes=mfRecipes.filter(p=>p.id!==id);saveMusicalRecipes();mfMessage('Recipe removed. The current settings are still available to save again.')});
 $('mfBackup').addEventListener('click',()=>window.glSave(JSON.stringify({app:'Guitar Lab Musical Studio',version:2,exported:new Date().toISOString(),settings:mfRead(),key:$('tsKey').value,bpm:$('tsBpm').value,launchDegree:$('tsStartDeg').value,endpoints:{From:getTsChord('From'),To:getTsChord('To')},current:ts.events.length?{id:'current-'+Date.now().toString(36),from:getTsChord('From'),to:getTsChord('To'),tech:ts.tech,caption:ts.caption,events:ts.events,settings:mfRead(),key:$('tsKey').value,bpm:$('tsBpm').value,launchDegree:$('tsStartDeg').value}:null,grips:mfGrips,recipes:mfRecipes,phrases:ts.phrases},null,2),'guitar-lab-studio-backup.json','application/json'));
 $('mfImport').addEventListener('click',()=>$('mfImportFile').click());$('mfImportFile').addEventListener('change',importMusicalBackup);
 const toolbar=document.createElement('div');toolbar.className='mfEndpointTools';toolbar.innerHTML='<button type="button" class="btn small" id="mfSwap">Swap A ↔ B</button><button type="button" class="btn small" id="mfCopyAB">Copy A → B</button>';$('tsGripMode').after(toolbar);
 $('mfSwap').addEventListener('click',()=>{const a=getTsChord('From'),b=getTsChord('To');mfLoadEndpoint('From',b);mfLoadEndpoint('To',a);mfDirty();ts.events=[];renderPhrase()});$('mfCopyAB').addEventListener('click',()=>{mfLoadEndpoint('To',getTsChord('From'));mfDirty();ts.events=[];renderPhrase()});
 $('mfUndoGrip').addEventListener('click',()=>{if(!mfGripUndo)return;if(Array.isArray(mfGripUndo)){mfGrips=mfGripUndo;try{localStorage.setItem('guitarlab-fill-grips-v1',JSON.stringify(mfGrips))}catch(e){}renderGripMenus();renderMusicalGripCollection()}mfGripUndo=null;$('mfUndoGrip').hidden=true});
 initMusicalEndpointCards();mfApply(MC.defaults);saveMusicalRecipes(false);renderMusicalGripCollection();
 const MF_FIRST={from:getTsChord('From'),to:getTsChord('To'),key:$('tsKey').value,bpm:$('tsBpm').value,launch:$('tsStartDeg').value,feel:$('tsFeel')?$('tsFeel').value:null,count:$('tsCount')?$('tsCount').value:null,speed:$('tsSpeed')?$('tsSpeed').value:null,listen:$('mfListen')?$('mfListen').value:null,level:'medium'};
 /* ↺ Reset (25 Nov): chords A and B, key, tempo and every fill setting as on first open; the result is cleared. Saved grips, recipes and phrases stay. */
 (window.GuitarLabResets=window.GuitarLabResets||{}).transLab={name:'Fills & connections',keeps:'Your saved grips, recipes and phrases stay.',fn:()=>{try{stopPlayback()}catch(e){}const D=MF_FIRST;mfLoadEndpoint('From',D.from);mfLoadEndpoint('To',D.to);$('tsKey').value=D.key;mfApply(MC.defaults);
  $('tsBpm').value=D.bpm;$('tsBpmText').textContent=D.bpm;$('tsStartDeg').value=D.launch;for(const [id,v] of [['tsFeel',D.feel],['tsCount',D.count],['tsSpeed',D.speed],['mfListen',D.listen]])if(v!=null&&$(id))$(id).value=v;
  if(D.level&&typeof mfSetRandomLevel==='function')mfSetRandomLevel(D.level);else{$('mfRandomLevel').value=D.level;document.querySelectorAll('#mfRandomDifficulty [data-level]').forEach(b=>b.classList.toggle('on',b.dataset.level===D.level))}
  try{if(window.GuitarLabPicking)window.GuitarLabPicking.set({pattern:'strum'});['mfPickSel','mfChainPickSel'].forEach(id=>{if($(id))$(id).value='strum'})}catch(e){}
  ts.challenge=false;ts.hidden=false;$('tsChallenge').textContent='Challenge mode';ts.events=[];mfVariants=[];mfIndex=-1;mfSig='';mfOpenSync();mfUpdateControls();renderTransitionControls();renderPhrase();mfPersist();
  OP={k:0,m:0,f:'hammer'};opSave();opRender();$('tsGenerateStatus').textContent='Back to the defaults. Your saved grips, recipes and phrases are still here. Press ✦ Generate fill to start.'}};
 if(mfPendingState){const s=mfPendingState;for(const side of ['From','To'])if(validFillEndpoint(s.endpoints?.[side]))mfLoadEndpoint(side,s.endpoints[side]);if(s.key&&Array.from($('tsKey').options).some(o=>o.value===s.key))$('tsKey').value=s.key;mfApply(s.settings);if(s.bpm)$('tsBpm').value=s.bpm;$('tsBpmText').textContent=$('tsBpm').value;if(s.launchDegree&&Array.from($('tsStartDeg').options).some(o=>o.value===s.launchDegree))$('tsStartDeg').value=s.launchDegree;mfPendingState=null}
 tsFoldWhy();mfUpdateControls();renderTransitionControls();renderPhrase();opInit();
 for(const side of ['From','To'])for(const field of ['Root','Quality','Shape'])$('ts'+side+field).addEventListener('change',()=>{mfSig='';mfPersist();mfUpdateTargets()});
 $('tsKey').addEventListener('change',mfDirty);$('tsStartDeg').addEventListener('change',mfDirty);$('tsBpm').addEventListener('change',mfPersist);
}

/* ---------- Open-position fills (25 Nov 2026): open chords, open strings, frets 0–4 ---------- */
const OP_CH={C:[0,'maj',[null,3,2,0,1,0]],G:[7,'maj',[3,2,0,0,0,3]],D:[2,'maj',[null,null,0,2,3,2]],A:[9,'maj',[null,0,2,2,2,0]],E:[4,'maj',[0,2,2,1,0,0]],F:[5,'maj',[null,null,3,2,1,1]],Am:[9,'min',[null,0,2,2,1,0]],Em:[4,'min',[0,2,2,0,0,0]],Dm:[2,'min',[null,null,0,2,3,1]],
 E7:[4,'7',[0,2,0,1,0,0]],A7:[9,'7',[null,0,2,0,2,0]],D7:[2,'7',[null,null,0,2,1,2]],G7:[7,'7',[3,2,0,0,0,1]],B7:[11,'7',[null,2,1,2,0,2]],Cadd9:[0,'add9',[null,3,2,0,3,0]],Fmaj7:[5,'maj7',[null,null,3,2,1,0]],Dsus2:[2,'sus2',[null,null,0,2,3,0]],Asus2:[9,'sus2',[null,0,2,2,0,0]]};
const OP_KEYS=[['C','0|major',[['C','G','1 → 5'],['G','C','5 → 1, home'],['C','Am','1 → 6'],['Am','F','6 → 4'],['F','G','4 → 5'],['Dm','G7','2 → 5'],['C','Fmaj7','1 → 4']]],
 ['G','7|major',[['G','C','1 → 4'],['D','G','5 → 1, home'],['G','Em','1 → 6'],['C','D','4 → 5'],['Em','C','6 → 4'],['Am','D7','2 → 5']]],
 ['D','2|major',[['D','G','1 → 4'],['A','D','5 → 1, home'],['D','A','1 → 5'],['G','A','4 → 5'],['Em','A7','2 → 5'],['Dsus2','G','1 → 4']]],
 ['A','9|major',[['A','D','1 → 4'],['E','A','5 → 1, home'],['A','E','1 → 5'],['D','E','4 → 5'],['Asus2','D','1 → 4']]],
 ['E','4|major',[['E','A','1 → 4'],['B7','E','5 → 1, home'],['E','B7','1 → 5'],['A','B7','4 → 5']]],
 ['Am','9|minor',[['Am','G','1 → ♭7'],['G','Am','♭7 → 1'],['Am','Dm','1 → 4'],['E','Am','5 → 1, home'],['F','E','♭6 → 5'],['Am','C','1 → ♭3']]],
 ['Em','4|minor',[['Em','C','1 → ♭6'],['C','D','♭6 → ♭7'],['D','Em','♭7 → 1'],['Em','Am','1 → 4'],['B7','Em','5 → 1, home'],['Em','G','1 → ♭3']]],
 ['Dm','2|minor',[['Dm','C','1 → ♭7'],['A7','Dm','5 → 1, home'],['Dm','G','1 → 4 (major)'],['Dm','F','1 → ♭3']]]];
const OP_FEELS=[['hammer','Hammer-ons & pull-offs',{tech:'legato',mood:'playful',texture:'single',art:'legato',ornament:70}],['ring','Ringing open strings',{tech:'campanella',mood:'dreamy',texture:'ringing',art:'legato'}],
 ['pick','Fingerpicked',{tech:'fs',mood:'warm',texture:'alternating',art:'picked'}],['turns','Neighbours & turns',{tech:'embellish',mood:'tender',texture:'single',art:'auto'}],['walk','Bass walk into B',{tech:'walkup',mood:'hopeful',texture:'auto',art:'auto'}],['drone','Open-string drone',{tech:'pedal',mood:'wistful',texture:'pedal',art:'legato'}]];
let OP={k:0,m:0,f:'hammer'};try{const o=JSON.parse(localStorage.getItem('guitarlab-open-pos-v1')||'null');if(o&&OP_KEYS[o.k]&&OP_KEYS[o.k][2][o.m]&&OP_FEELS.some(f=>f[0]===o.f))OP=o}catch(e){}
function opSave(){try{localStorage.setItem('guitarlab-open-pos-v1',JSON.stringify(OP))}catch(e){}}
function opChord(name){const [r,q,frets]=OP_CH[name];return {r,q,custom:false,frets:frets.slice(),label:name,name}}
function opLoad(side,name){let c=opChord(name);mfLoadEndpoint(side,c);const got=getTsChord(side);if(!got||String(got.frets)!==String(c.frets))mfLoadEndpoint(side,{...c,custom:true,label:name+' (open)'})}
function opRender(){const box=$('mfOpenPosBody');if(!box)return;box.replaceChildren();const row=(lab,items)=>{const g=document.createElement('div');g.className='mfOpRow';const l=document.createElement('span');l.className='mfOpLab';l.textContent=lab;const w=document.createElement('div');w.className='mfOpChips';items.forEach(x=>w.append(x));g.append(l,w);return g};
 const chip=(txt,sub,on,fn,title)=>{const b=document.createElement('button');b.type='button';b.className='mfOpChip'+(on?' on':'');b.setAttribute('aria-pressed',String(on));if(title)b.title=title;const t=document.createElement('b');t.textContent=txt;b.append(t);if(sub){const s2=document.createElement('small');s2.textContent=sub;b.append(s2)}b.addEventListener('click',fn);return b};
 const K=OP_KEYS[OP.k];box.append(row('Key',OP_KEYS.map((k,i)=>chip(k[0],'',i===OP.k,()=>{OP.k=i;OP.m=0;opSave();opRender()},`Open chords in ${k[0]}${/m$/.test(k[0])?' minor':' major'}`))));
 box.append(row('Move',K[2].map((m,i)=>chip(`${m[0]} → ${m[1]}`,m[2],i===OP.m,()=>{OP.m=i;opSave();opRender()},`${m[0]} to ${m[1]}: ${m[2]} in ${K[0]}`))));
 box.append(row('Feel',OP_FEELS.map(f=>chip(f[1],'',f[0]===OP.f,()=>{OP.f=f[0];opSave();opRender()}))));
 const act=document.createElement('div');act.className='mfOpActs';const go=document.createElement('button');go.type='button';go.className='btn primary';go.id='mfOpGo';go.textContent='✦ Make an open-position fill';go.addEventListener('click',()=>opMake(false));
 const sh=document.createElement('button');sh.type='button';sh.className='btn';sh.id='mfOpShuffle';sh.textContent='Shuffle';sh.title='A random key, move and feel, all in open position';sh.addEventListener('click',()=>opMake(true));
 const note=document.createElement('p');note.className='mfOpNote';note.textContent='Every note stays between the nut and fret 4, with Open-string embellishments on. Another idea → then gives more over the same move.';act.append(go,sh);box.append(act,note)}
function opMake(shuffle){if(shuffle){OP.k=Math.floor(Math.random()*OP_KEYS.length);OP.m=Math.floor(Math.random()*OP_KEYS[OP.k][2].length);OP.f=OP_FEELS[Math.floor(Math.random()*OP_FEELS.length)][0];opSave();opRender()}
 const K=OP_KEYS[OP.k],M=K[2][OP.m],F=OP_FEELS.find(f=>f[0]===OP.f)||OP_FEELS[0];try{stopPlayback()}catch(e){}
 opLoad('From',M[0]);opLoad('To',M[1]);if([...$('tsKey').options].some(o=>o.value===K[1]))$('tsKey').value=K[1];
 mfApply({...mfRead(),...F[2],open:'feature',minFret:0,maxFret:4,strings:'all',register:'auto',placement:'auto',palette:'auto',feature:'off',form:'auto',artist:'own'});mfOpenSync();mfDirty();
 $('tsGenerate').click();setTimeout(()=>{const st=$('tsGenerateStatus');if(st&&!/Couldn|No fill|try/i.test(st.textContent))st.textContent=`Open position in ${K[0]}: ${M[0]} → ${M[1]} (${M[2]}) · ${F[1].toLowerCase()} · frets 0–4. Another idea → for more over the same move.`;const ph=$('tsPhraseTitle');if(ph&&window.innerWidth<900)ph.closest('section').scrollIntoView({block:'start',behavior:'smooth'})},60)}
/* 25 Nov: just the tab. The note-by-note "Why this passage works" folds away (open it if you want it), and the tab button says
   what it will do: Hide tab while it shows, Reveal tab when it's hidden (and jumps to it). */
function tsFoldWhy(){const ex=$('tsExplanation');if(!ex)return;const gp=ex.closest('.guidePanel');if(!gp||gp.querySelector('details.tsWhy'))return;const d=document.createElement('details');d.className='tsWhy';d.id='tsWhy';
 const sm=document.createElement('summary');sm.innerHTML='<span>Why this passage works</span><small>note by note, if you want it</small>';d.append(sm);const eb=gp.querySelector(':scope > .eyebrow');if(eb)eb.remove();d.append(ex);gp.append(d);
 try{d.open=localStorage.getItem('guitarlab-why-open')==='1'}catch(e){}d.addEventListener('toggle',()=>{try{localStorage.setItem('guitarlab-why-open',d.open?'1':'0')}catch(e){}})}
function tsRevealSync(){const b=$('tsReveal');if(!b)return;b.textContent=ts.hidden?'Reveal tab':'Hide tab';b.setAttribute('aria-pressed',String(!ts.hidden));b.title=ts.hidden?'Show the tab and jump to it':'Hide the tab (to play it by ear)'}
{const _rp=renderPhrase;renderPhrase=function(){_rp.apply(this,arguments);tsRevealSync()}}
function opInit(){const intro=document.querySelector('#transLab .studioIntro');if(!intro||$('mfOpenPos'))return;const d=document.createElement('details');d.className='mfOpenPos';d.id='mfOpenPos';
 d.innerHTML='<summary><span><b>Open-position fills</b><small>Just open chords and open strings: pick a key, a move and a feel. Everything stays between the nut and fret 4.</small></span></summary><div class="mfOpBody" id="mfOpenPosBody"></div>';intro.after(d);
 try{d.open=localStorage.getItem('guitarlab-open-pos-open')==='1'}catch(e){}d.addEventListener('toggle',()=>{try{localStorage.setItem('guitarlab-open-pos-open',d.open?'1':'0')}catch(e){}});opRender()}
function saveMusicalRecipes(write=true){if(write)try{localStorage.setItem('guitarlab-fill-recipes-v1',JSON.stringify(mfRecipes))}catch(e){mfMessage('Recipe kept for this visit. Export a backup to keep it.')}mfSelect($('mfRecipes'),[['','Choose a saved recipe…'],...mfRecipes.map(p=>[p.id,p.name])],'')}
function renderMusicalGripCollection(){const box=$('mfGripCollection');if(!box)return;box.replaceChildren();if(!mfGrips.length)return;const title=document.createElement('p');title.className='micro';title.textContent='Saved endpoint grips · '+mfGrips.length;box.append(title);for(const grip of mfGrips){const row=document.createElement('div');row.className='mfSavedGrip';const name=document.createElement('span');name.textContent=(grip.label||'Saved grip')+' · '+grip.frets.map(f=>f===null?'x':f).join(' ');const del=document.createElement('button');del.type='button';del.className='btn small';del.textContent='Remove';del.addEventListener('click',()=>{mfGripUndo=mfGrips.slice();mfGrips=mfGrips.filter(x=>x.id!==grip.id);try{localStorage.setItem('guitarlab-fill-grips-v1',JSON.stringify(mfGrips))}catch(e){}renderGripMenus();renderMusicalGripCollection();$('mfUndoGrip').hidden=false;mfMessage('Grip removed. Undo is available.')});row.append(name,del);box.append(row)}}
function musicalConfig(){const ki=tsKeyInfo(),s=mfRead();return{...s,from:mfEndpoint(getTsChord('From')),to:mfEndpoint(getTsChord('To')),key:ki.key,keyMode:ki.mode,tuning:T.slice(),seed:mfSeed,variants:48}}
function mfSetRandomLevel(level){if(!MR.levels[level])level='medium';$('mfRandomLevel').value=level;$('mfRandomDifficulty').querySelectorAll('[data-level]').forEach(b=>{const on=b.dataset.level===level;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))});const d=MR.levels[level];$('mfRandomHelp').textContent=d.name+' · '+d.count.join('–')+' melody notes. Picks a style (folk, soul, blues, jazz, bossa, dreamy, anthem, neo-soul, dark, funk, Spanish, country), a key and a chord move that means something in it, then the feel, colour and tempo that suit that style.';}
async function randomizeMusicalFill(){
 if(!mfReady||mfRandomizing)return;mfRandomizing=true;stopPlayback();
 const level=$('mfRandomLevel').value,buttons=['mfRandomize','tsGenerate','tsPrev','mfFresh','mfResultNext','mfResultPrev'].map(id=>$(id)).filter(Boolean),prior=buttons.map(b=>b.disabled);buttons.forEach(b=>b.disabled=true);$('mfRandomize').textContent='Shuffling…';$('mfRandomize').setAttribute('aria-busy','true');$('tsGenerateStatus').textContent='Finding a playable '+MR.levels[level].name.toLowerCase()+' combination…';
 try{
  const chords=qPairs.map(([q])=>({q,label:C.LABELS[q],intervals:C.CHORDS[q].map(d=>mod(C.DEG[d]))}));let chosen=null,result=null;
  for(let attempt=0;attempt<48;attempt++){
   await new Promise(resolve=>setTimeout(resolve,0));
   const candidate=MR.draw({level,open:$('mfOpen').value==='feature'?'feature':null,seed:Math.floor(Math.random()*4294967295)+1,chords,grips:mfGrips,getShapes:(r,q)=>C.options(r,q,C.CHORDS[q])});
   const config={...candidate.settings,from:mfEndpoint(candidate.from),to:mfEndpoint(candidate.to),key:candidate.key,keyMode:candidate.keyMode,tuning:T.slice(),seed:candidate.seed,variants:12};
   const composed=MC.compose({...config,target:String(config.target).replace('col:','iv:')});
   if(composed.variants.length){chosen=candidate;result=composed;break}
  }
  if(!chosen){$('tsGenerateStatus').textContent='No playable combination found this time. Tap Randomize all to try another shuffle.';return}
  triMode=false;try{localStorage.setItem('guitarlab-ts-grips','all')}catch(e){}
  mfLoadEndpoint('From',chosen.from);mfLoadEndpoint('To',chosen.to);$('tsKey').value=chosen.keyValue;mfSeed=chosen.seed;
  const settings=chosen.settings,keyLaunch=settings.launch.startsWith('key:');$('tsStartDeg').value=keyLaunch?settings.launch.slice(4):'auto';mfApply({...settings,launch:keyLaunch?'key':settings.launch,bpm:chosen.bpm});$('mfPreset').value='';mfSig='';
  result.variants.forEach(v=>v.summary.randomLevel=level);generateMusicalPhrase(1,result);const st=chosen.story;
  $('tsGenerateStatus').textContent=st?`${st.style} in ${st.key}: ${st.from} → ${st.to} (${st.move}, ${st.why}) · ${st.mood}${st.artist&&st.artist!=='Your own voice'?', after '+st.artist:''} · ${MR.levels[level].name}. Another idea → for more over the same chords, or Randomize all for a new direction.`:MR.levels[level].name+' random fill · '+$('tsGenerateStatus').textContent;
 }catch(e){$('tsGenerateStatus').textContent='The shuffle could not finish. Try Randomize all again.';console.error('Random fill:',e)}
 finally{mfRandomizing=false;$('mfRandomize').textContent='↻ Randomize all';$('mfRandomize').removeAttribute('aria-busy');buttons.forEach((b,i)=>b.disabled=prior[i]);$('tsPrev').disabled=mfVariants.length<2;}
}
function generateMusicalPhrase(dir=1,prepared=null,quiet=false){
 stopPlayback();const config=musicalConfig(),sig=JSON.stringify(config);
 if(mfSig!==sig){const result=prepared||MC.compose({...config,target:String(config.target).replace('col:','iv:')});mfVariants=result.variants;mfIndex=-1;mfSig=sig;mfResetSeen();if(!mfVariants.length){ts.events=[];mfCurrent=null;$('tsGenerateStatus').textContent=result.error;$('tsPrev').disabled=true;renderPhrase();return}}
 if(dir>0&&mfIndex>=mfVariants.length-1&&mfVariants.length)mfMoreIdeas(config);mfIndex=mod(mfIndex+dir,mfVariants.length);const variant=mfVariants[mfIndex];$('mfChainLinks')?.replaceChildren();mfCurrent=cloneFill(variant.summary);ts.events=cloneFill(variant.events);ts.generation++;ts.active=-1;ts.hidden=ts.challenge;mfEditIndex=-1;mfEditUndo=null;ts.latestKey=sig;
 const a=getTsChord('From'),b=getTsChord('To');ts.caption=tsName(a)+' → '+tsName(b)+' · '+mfCurrent.mood+' · '+mfCurrent.form;ts.explanation=explainPhrase(a,b,ts.events,ts.tech);
 $('tsGenerateStatus').textContent='Idea '+(mfIndex+1)+(mfIndex+1<mfVariants.length?' of '+mfVariants.length+' ready':' · new ideas keep coming, none repeat')+' · '+mfCurrent.melodyCount+' melody attacks · '+mfCurrent.start+' → '+mfCurrent.target+' ('+mfCurrent.targetDegree+' of B). Audition the idea; keep what speaks to you.';
 $('tsPrev').disabled=mfVariants.length<2;$('mfStale').hidden=true;mfPersist();renderPhrase();if(!quiet)$('tsPhraseTitle').closest('section').scrollIntoView({behavior:'auto',block:'start'});
}
function musicalSummary(events){return events.find(e=>e.summary)?.summary||(events.some(e=>e.composer)?mfCurrent:null)}
function renderMusicalPhrase(){if(!mfReady)return;const summary=musicalSummary(ts.events),story=$('mfPhraseStory'),timeline=$('mfTimeline');story.replaceChildren();timeline.replaceChildren();
 for(const id of ['mfKeepMelody','mfNewEnding','mfSimplify'])$(id).disabled=!ts.events.length;document.querySelectorAll('.mfMoves button').forEach(b=>{b.disabled=!ts.events.length});$('mfUndoEdit').hidden=!mfEditUndo;
 if(!ts.events.length){story.textContent='Choose a direction above, then generate. A phrase can be simple and still say something.';$('mfNoteEditor').hidden=true;return}
 if(!ts.hidden&&summary){const tags=[...(summary.randomLevel&&MR.levels[summary.randomLevel]?[MR.levels[summary.randomLevel].name+' random fill']:[]),summary.mood,summary.form,summary.start+' → '+summary.target,summary.rhythm,summary.texture.replaceAll('_',' ')];for(const tag of tags){const s=document.createElement('span');s.textContent=tag;story.append(s)}const help=document.createElement('p');help.textContent=summary.description;story.append(help)}else if(ts.hidden)story.textContent='Listen for the idea, its reply and the point of arrival.';
 if(!ts.hidden){const land=ts.events.at(-1).land??ts.events.at(-1).beat,first=ts.events[0].beat;let cursor=0;
  for(let i=0;i<ts.events.length;i++){const e=ts.events[i];if(e.beat-cursor>.18){const rest=document.createElement('span');rest.className='mfRest';rest.textContent='breath';rest.style.flexGrow=String(Math.max(.2,e.beat-cursor));timeline.append(rest)}const b=document.createElement('button');b.type='button';b.className='mfPhraseNote'+(i===mfEditIndex?' isEditing':'')+(e.section==='arrival'?' isArrival':'')+(e.section==='bass'?' isBass':'');const mel=e.notes.find(n=>n.role==='melody')||e.notes.at(-1);b.textContent=mel?MC.midiName(mel.m):'rest';b.style.flexGrow=String(Math.max(.25,e.duration));b.title='Attack '+(i+1)+' · '+e.purpose+' · beat '+(e.beat+1).toFixed(2);b.setAttribute('aria-label','Hear and edit attack '+(i+1)+', '+(mel?MC.midiName(mel.m):'rest'));b.addEventListener('click',()=>{stopPlayback();mfEditIndex=i;ts.active=i;audition(e.notes,'');renderPhrase()});timeline.append(b);cursor=Math.max(cursor,e.beat+Math.min(e.duration,(ts.events[i+1]?.beat??land+1)-e.beat))}
 }
 if(mfEditIndex>=0)renderMusicalEditor();else $('mfNoteEditor').hidden=true;
}
function renderMusicalEditor(reset=true){const e=ts.events[mfEditIndex],box=$('mfNoteEditor');if(!e||ts.hidden){box.hidden=true;return}box.hidden=false;$('mfEditTitle').textContent='Attack '+(mfEditIndex+1)+' · '+e.purpose;
 if(reset)mfSelect($('mfEditVoice'),e.notes.map((n,i)=>[i,(n.role||'Note')+' · '+MC.midiName(n.m)]),e.notes.findIndex(n=>n.role==='melody')>=0?e.notes.findIndex(n=>n.role==='melody'):0);
 const n=e.notes[+$('mfEditVoice').value];$('mfEditApply').disabled=!n;if(n){$('mfEditString').value=n.s;$('mfEditFret').value=n.f;$('mfEditArt').value=n.vibrato?'v':n.g||'';$('mfEditFret').disabled=!!n.harmonic;$('mfEditArt').disabled=!!n.harmonic}
 $('mfEditBeat').value=e.beat;$('mfEditDuration').value=Number(e.duration.toFixed(3));$('mfEditRestore').disabled=!mfEditUndo;
}
function mergeMusicalBass(melody,old){
 const events=cloneFill(melody);for(const e of old){const bass=e.notes.filter(n=>n.role==='bass');if(!bass.length)continue;const same=events.find(x=>Math.abs(x.beat-e.beat)<.01);if(same){for(const n of bass)if(!same.notes.some(x=>x.s===n.s)&&fitsMusicalNotes([...same.notes,n]))same.notes.push({...n})}else events.push({...e,notes:cloneFill(bass),melodyIndex:undefined,section:'bass',summary:undefined})}events.sort((a,b)=>a.beat-b.beat);return events;
}
function fitsMusicalNotes(notes){const frets=notes.filter(n=>n.f>0).map(n=>n.f);return !frets.length||Math.max(...frets)-Math.min(...frets)<=Number($('mfStretch').value||4)}
function rememberMusicalEdit(){mfEditUndo={events:cloneFill(ts.events),summary:cloneFill(mfCurrent),caption:ts.caption};}
function finishMusicalEdit(message){ts.generation++;ts.active=-1;mfCurrent=musicalSummary(ts.events);if(mfCurrent){const mel=ts.events.filter(e=>e.melodyIndex!=null),notes=mel.map(e=>e.notes.find(n=>n.role==='melody')||e.notes.at(-1)).filter(Boolean);mfCurrent.pitchLine=notes.map(n=>n.m);mfCurrent.rhythmLine=mel.map(e=>e.beat);mfCurrent.start=notes.length?MC.midiName(notes[0].m):'Rest';mfCurrent.target=ts.events.at(-1).notes.length&&notes.length?MC.midiName(notes.at(-1).m):'Rest before B';mfCurrent.edited=true;}ts.explanation=explainPhrase(getTsChord('From'),getTsChord('To'),ts.events,ts.tech);renderPhrase();$('mfEditStatus').textContent=message;$('tsGenerateStatus').textContent=message+' Save this phrase in the notebook to keep it.';}
function undoMusicalEdit(){if(!mfEditUndo)return;stopPlayback();ts.events=mfEditUndo.events;mfCurrent=mfEditUndo.summary;ts.caption=mfEditUndo.caption;mfEditUndo=null;mfEditIndex=-1;finishMusicalEdit('Previous phrase restored.')}
function applyMusicalEdit(){const e=ts.events[mfEditIndex],ix=+$('mfEditVoice').value;if(!e?.notes[ix])return;const s=+$('mfEditString').value,f=+$('mfEditFret').value,beat=+$('mfEditBeat').value,dur=+$('mfEditDuration').value,g=$('mfEditArt').value;
 if(!Number.isInteger(f)||f<0||f>24||dur<.08||dur>8||!Number.isFinite(beat)||beat<0){$('mfEditStatus').textContent='Use fret 0–24, a non-negative beat and a length of 0.08–8 pulses.';return}
 if(e.notes.some((n,i)=>i!==ix&&n.s===s)){$('mfEditStatus').textContent='That string already has a note in this attack. Choose another string.';return}
 const prev=ts.events[mfEditIndex-1],next=ts.events[mfEditIndex+1];if((prev&&beat<=prev.beat+.01)||(next&&beat>=next.beat-.01)){$('mfEditStatus').textContent='Keep this attack between the notes before and after it.';return}
 const previous=prev?.notes.find(n=>n.s===s);if(['h','p','/','\\'].includes(g)&&(!previous||(g==='h'&&f<=previous.f)||(g==='p'&&f>=previous.f)||(g==='/'&&f<=previous.f)||(g==='\\'&&f>=previous.f))){$('mfEditStatus').textContent='That gesture needs a preceding note on the same string in the indicated direction.';return}
 rememberMusicalEdit();const n=e.notes[ix],bend=g.startsWith('b')?+g.slice(1):0;n.s=s;n.f=f;if(!n.harmonic)n.m=T[s]+f+bend;delete n.g;delete n.from;delete n.vibrato;delete n.hold;if(g==='v')n.vibrato=16;else if(g){n.g=g;if(g==='/'||g==='\\')n.from=previous.m}e.beat=beat;e.duration=dur;e.purpose='Your edited '+(n.role||'note');
 if(mfEditIndex===ts.events.length-1){ts.events.forEach(ev=>ev.land=beat);const sum=musicalSummary(ts.events);if(sum){sum.target=MC.midiName(n.m);sum.targetDegree=MC.degreeNames[mod(n.m-getTsChord('To').r)];sum.land=beat;sum.edited=true}}
 const outside=mfEditIndex===ts.events.length-1&&!endpointPcs(getTsChord('To')).has(mod(n.m));finishMusicalEdit(outside?'Edited ending is outside B: you have kept an intentional tension.':'Note, tab and playback updated together.');
}
function mutateMusicalPhrase(kind){if(!ts.events.length)return;if(ts.events[0].chainInfo&&kind!=='simple'){mfMessage('Use “Work on this link” to develop one link of a connected progression, or press Another take.');return}stopPlayback();rememberMusicalEdit();const config=musicalConfig(),old=cloneFill(ts.events),summary=musicalSummary(old);
 if(kind==='simple'){ts.events.forEach(e=>{for(const n of e.notes){delete n.g;delete n.from;delete n.vibrato;delete n.hold}e.purpose=e.purpose.replace(/ · supporting bass$/,'')});finishMusicalEdit('Kept the melody and removed its ornaments.');return}
 const result=MC.compose({...config,target:String(config.target).replace('col:','iv:'),seed:++mfSeed,rhythm:kind==='rhythm'?MC.rhythms.filter(r=>r[0]!=='auto'&&r[0]!==summary?.rhythm)[Math.floor(Math.random()*(MC.rhythms.length-2))][0]:config.rhythm,variants:24});
 if(!result.variants.length){mfEditUndo=null;mfMessage(result.error);return}
 const candidate=result.variants.find(v=>JSON.stringify(v.summary.pitchLine.slice(Math.floor(v.summary.pitchLine.length/2)))!==JSON.stringify(summary?.pitchLine?.slice(Math.floor(summary.pitchLine.length/2))))||result.variants[0];
 if(kind==='rhythm'){
  const melody=old.filter(e=>e.melodyIndex!=null),replacement=candidate.events.filter(e=>e.melodyIndex!=null);if(melody.length!==replacement.length){mfEditUndo=null;mfMessage('Use the same melody-attack count before changing only its rhythm.');return}
  ts.events=mergeMusicalBass(melody.map((e,i)=>({...e,notes:e.notes.filter(n=>n.role!=='bass'),beat:replacement[i].beat,duration:replacement[i].duration,land:replacement[i].land,cnt:undefined})),old);mfCurrent={...(summary||candidate.summary),rhythm:candidate.summary.rhythm,rhythmLine:replacement.map(e=>e.beat),edited:true};ts.events[0].summary=mfCurrent;
 }else{
  const original=old.filter(e=>e.melodyIndex!=null),replacement=candidate.events.filter(e=>e.melodyIndex!=null),cut=Math.floor(original.length/2),join=original[Math.max(0,cut-1)],joinNote=join?.notes.find(n=>n.role==='melody')||join?.notes.at(-1),firstNew=replacement[cut]?.notes.find(n=>n.role==='melody');
  if(original.length!==replacement.length||!joinNote||!firstNew||Math.abs(joinNote.m-firstNew.m)>9){mfEditUndo=null;mfMessage('This ending needs a different connection. Try another ending or relax the register.');return}
  ts.events=mergeMusicalBass(original.slice(0,cut).concat(replacement.slice(cut).map((e,i)=>({...e,beat:original[cut+i].beat,land:original.at(-1).land}))).map(e=>({...e,notes:e.notes.filter(n=>n.role!=='bass')})),old);const connection=ts.events.find(e=>e.melodyIndex===cut)?.notes.find(n=>n.role==='melody');if(connection&&['h','p','/','\\'].includes(connection.g)){if(connection.s!==joinNote.s)delete connection.g;else if(connection.g==='/'||connection.g==='\\'){connection.g=connection.m>joinNote.m?'/':'\\';connection.from=joinNote.m}else if((connection.g==='h')!==(connection.m>joinNote.m))delete connection.g;}mfCurrent={...(summary||candidate.summary),target:candidate.summary.target,targetDegree:candidate.summary.targetDegree,edited:true};ts.events[0].summary=mfCurrent;
 }
 mfEditIndex=-1;finishMusicalEdit(kind==='rhythm'?'Kept the exact melody; changed only its rhythm.':'Kept the opening; wrote a different answer and arrival.');
}
function validMusicalPhrase(p){return p&&validFillEndpoint(p.from)&&validFillEndpoint(p.to)&&typeof p.caption==='string'&&Array.isArray(p.events)&&p.events.length>0&&p.events.length<=640&&p.events.every(e=>Number.isFinite(e.beat)&&e.beat>=0&&e.beat<=320&&Number.isFinite(e.duration)&&e.duration>.01&&e.duration<=16&&Array.isArray(e.notes)&&e.notes.length<=6&&e.notes.every(n=>Number.isFinite(n.m)&&n.m>=28&&n.m<=112&&Number.isInteger(n.s)&&n.s>=0&&n.s<6&&Number.isInteger(n.f)&&n.f>=0&&n.f<=24&&(!n.g||['h','p','/','\\','b1','b2','r1','r2','tr','gr'].includes(n.g))))}
async function importMusicalBackup(event){const file=event.target.files?.[0];if(!file)return;try{
 if(file.size>8e6)throw Error('Use a backup smaller than 8 MB.');const data=JSON.parse(await file.text()),single=data.app==='Guitar Lab'&&Array.isArray(data.events);
 if(!single&&(data.app!=='Guitar Lab Musical Studio'||data.version!==2))throw Error('Choose a Guitar Lab studio backup or exported phrase.');
 let incoming=single?[{id:'imported-phrase-'+Date.now().toString(36),from:data.from,to:data.to,tech:data.technique,caption:data.caption||'Imported phrase',events:data.events,settings:data.settings,key:data.key,bpm:data.tempo,created:new Date().toISOString()}]:(Array.isArray(data.phrases)?data.phrases:[]);
 if(single&&!validMusicalPhrase(incoming[0]))throw Error('The phrase contains invalid notes or timing.');
 let added=0;for(const grip of Array.isArray(data.grips)?data.grips:[]){if(!validFillEndpoint(grip))continue;if(mfGrips.some(x=>x.r===grip.r&&equal(x.frets,grip.frets)&&x.label===grip.label))continue;mfGrips.push({...grip,label:String(grip.label||grip.name||'Saved grip').slice(0,60),id:'import-'+Date.now().toString(36)+'-'+added++})}mfGrips=mfGrips.slice(0,100);
 for(const recipe of Array.isArray(data.recipes)?data.recipes:[])if(recipe&&typeof recipe.name==='string'&&recipe.settings&&!mfRecipes.some(x=>x.name===recipe.name))mfRecipes.push({id:'import-'+Math.random().toString(36).slice(2),name:recipe.name.slice(0,60),settings:recipe.settings});mfRecipes=mfRecipes.slice(0,60);
 let phrases=0;for(const p of incoming){if(!validMusicalPhrase(p)||ts.phrases.some(x=>x.id===p.id))continue;ts.phrases.push({...p,caption:p.caption.slice(0,180),name:String(p.name||'').slice(0,80),tech:MC.techniques.some(t=>t.id===p.tech)?p.tech:'voice'});phrases++}ts.phrases=ts.phrases.slice(0,50);
 try{localStorage.setItem('guitarlab-fill-grips-v1',JSON.stringify(mfGrips))}catch(e){}saveMusicalRecipes();savePhrases();renderSaved();renderGripMenus();renderMusicalGripCollection();
 if(single)loadMusicalSaved(ts.phrases.find(p=>p.id===incoming[0].id)||incoming[0]);else if(validMusicalPhrase(data.current))loadMusicalSaved(data.current);else{for(const side of ['From','To'])if(validFillEndpoint(data.endpoints?.[side]))mfLoadEndpoint(side,data.endpoints[side]);if(data.key&&Array.from($('tsKey').options).some(o=>o.value===data.key))$('tsKey').value=data.key;if(data.settings)mfApply({...data.settings,bpm:data.bpm||84});if(data.launchDegree&&Array.from($('tsStartDeg').options).some(o=>o.value===data.launchDegree))$('tsStartDeg').value=data.launchDegree;mfDirty()}
 mfMessage('Imported '+added+' grips and '+phrases+' phrases. Existing work was kept.');
 }catch(e){mfMessage(e.message||'That backup could not be read.')}event.target.value=''}
function musicalPhraseExplanation(a,b,events){const summary=musicalSummary(events),ki=tsKeyInfo(),rows=[];
 if(summary)rows.push('<b>'+escapeFill(summary.form)+'.</b> '+escapeFill(summary.description),'<b>Direction:</b> '+escapeFill(summary.start)+' → '+escapeFill(summary.target)+' · '+escapeFill(summary.targetDegree)+' of '+escapeFill(tsName(b))+'. '+escapeFill(summary.mood)+' · '+escapeFill(summary.rhythm)+'.');
 rows.push('<b>Key reference:</b> '+escapeFill(roots[ki.key]+' '+ki.mode)+'. A = '+escapeFill(tsName(a))+', B = '+escapeFill(tsName(b))+'.');
 events.forEach((e,i)=>{const notes=e.notes.map(n=>MC.midiName(n.m)+' ['+C.degreeName(n.m-ki.key)+']'+(n.role?' '+n.role:'')).join(' + ')||'rest';rows.push('<b>'+String(i+1)+'.</b> '+escapeFill(notes)+' · '+escapeFill(e.purpose||'Your phrase')+' · pulse '+(e.beat+1).toFixed(2)+' · '+e.duration.toFixed(2)+' pulses long.');});return rows;
}

/* One event model feeds the tab, editor, notebook and sample playback. */
let mfAudioSession=0,mfDeletedPhrase=null;
function scheduleMusicalNote(n,at,dur,gain){
 const g=n.g||'',bend=g[0]==='b'?(+g.slice(1)||1):0,release=g[0]==='r'?(+g.slice(1)||1):0;
 const startM=bend?n.m-bend:release?n.m+release:g==='gr'&&Number.isFinite(n.gm)?n.gm:n.m;
 const source=C.pluck(startM,at,Math.max(.12,dur),gain*(g==='h'||g==='p'?.58:g==='/'||g==='\\'?.74:n.harmonic?.7:1));if(!source)return null;
 const r0=source.playbackRate.value,finalRate=r0*Math.pow(2,(bend||-release)/12),ramp=Math.min(.18,Math.max(.05,dur*.22));
 if(bend||release){source.playbackRate.setValueAtTime(r0,at+.025);source.playbackRate.linearRampToValueAtTime(finalRate,at+ramp)}
 else if(g==='gr'&&Number.isFinite(n.gm)){source.playbackRate.setValueAtTime(r0*Math.pow(2,(n.m-n.gm)/12),at+Math.min(.07,dur*.3))}
 else if(g==='tr'&&Number.isFinite(n.tm)){const up=r0*Math.pow(2,(n.tm-n.m)/12),end=at+dur*.62;let k=0;for(let x=at+.09;x<end;x+=.065,k++)source.playbackRate.setValueAtTime(k%2?r0:up,x);source.playbackRate.setValueAtTime(r0,Math.max(at+.09,end))}
 else if((g==='/'||g==='\\')&&Number.isFinite(n.from)){source.playbackRate.setValueAtTime(r0*Math.pow(2,(n.from-n.m)/12),at);source.playbackRate.linearRampToValueAtTime(r0,at+Math.min(.1,dur*.25))}
 if(n.vibrato&&dur>.3){const rate=bend||release?finalRate:r0,begin=at+Math.min(.22,dur*.3);for(let t=begin;t<at+dur;t+=.035){const cents=Math.sin((t-begin)*Math.PI*10)*clamp(Number(n.vibrato)||12,0,40);source.playbackRate.setValueAtTime(rate*Math.pow(2,cents/1200),t)}}
 return source;
}
/* Fingerpicking & arpeggios under the line (22 Nov): the chords as the chosen pattern, kept below the melody and off its strings */
function mfPickedUnder(events,chainInfo,land,bpm,pulse){const PKm=window.GuitarLabPicking,G=window.GuitarLabGrips;if(!PKm||!PKm.active())return null;const sc=pulse===2?1.5:1;
 const asChord=(c,len)=>{const fr=c.frets||[],pcs=fr.map((f,s)=>f==null?null:mod(T[s]+f)).filter(x=>x!=null);let r=Number.isInteger(c.r)?c.r:null,q=c.q||null;if(r==null){const p=G&&G.parseOne(String(c.name||c.label||'').trim().split(/\s/)[0]);if(p){r=p.r;q=p.q}}if(r==null)r=pcs[0]??0;
  const base=q&&G?G.intervals(q).map(x=>mod(r+x)):[];return {r,pcs:[...new Set([...base,...pcs])],bass:pcs.length?pcs[0]:null,label:c.label||c.name||chord(r,q||'maj'),frets:fr.slice(),len:len*sc}};
 let chords;if(chainInfo){const cs=chainInfo.chords;chords=cs.map((c,k)=>asChord(c,k<cs.length-1?cs[k+1].beat-c.beat:pulse))}else{const A=getTsChord('From'),B=getTsChord('To');chords=[asChord({...A,label:A.label||chord(A.r,A.q)},land),asChord({...B,label:B.label||chord(B.r,B.q)},pulse)]}
 chords=chords.filter(c=>c.len>.01);if(!chords.length)return null;const ki=tsKeyInfo(),mel=[];
 events.forEach(e=>e.notes.forEach(n=>{if(n.hold||(n.role&&n.role!=='melody'))return;mel.push({t:e.beat*sc,d:Math.max(.12,e.duration*sc),s:n.s,f:n.f,m:n.m})}));
 return PKm.perform({chords,key:ki.key,mode:/minor|dorian|phrygian|aeolian/i.test(ki.mode||'')?(/dorian/i.test(ki.mode)?'dorian':'minor'):'major',bpm:bpm*sc,ts:pulse===2?[6,8]:[pulse||4,4],melody:mel,ending:true,endOn:'here',sig:'fill:'+chords.map(c=>c.label).join(' ')})}
async function playMusicalPhrase(looping=false){
 if(!ts.events.length)generatePhrase(1);if(!ts.events.length)return;stopPlayback();const session=++mfAudioSession,gen=ts.generation;ts.playing=true;$('tsNowPlaying').textContent='Preparing the recorded guitar…';
 try{await C.prepareAudio();if(!ts.playing||session!==mfAudioSession||gen!==ts.generation)return;
  const ctx=C.getAudioCtx(),speed=Number($('tsSpeed').value)||1,bpm=Number($('tsBpm').value)*speed,bs=60/bpm,events=ts.events,summary=musicalSummary(events),pulse=summary?.pulse||4,land=events.at(-1).land??events.at(-1).beat,mode=$('mfListen')?.value||'context',countIn=$('mfCountIn')?.checked&&!looping?pulse:0,t0=ctx.currentTime+.09,t=t0+countIn*bs;
  if(countIn)for(let k=0;k<countIn;k++){const s=C.tick(t0+k*bs,k===0);if(s)ts.sources.push(s)}
  const chordAt=(c,at,duration)=>{notesIn(c.frets).forEach((n,i)=>{const s=scheduleMusicalNote(n,at+i*.022,duration,.17);if(s)ts.sources.push(s)})};
  const chainInfo=events[0]?.chainInfo,pkU=mode==='context'?mfPickedUnder(events,chainInfo,land,bpm,pulse):null;if(pkU){await window.GuitarLabPicking.ready(pkU.tone);if(!ts.playing||session!==mfAudioSession||gen!==ts.generation)return;window.GuitarLabPicking.schedule(pkU,Math.max(t,ctx.currentTime+.03),bs/(pulse===2?1.5:1))}
  if(mode==='context'&&!pkU){if(chainInfo)chainInfo.chords.slice(0,-1).forEach((c,k)=>chordAt(c,t+c.beat*bs,Math.max(.5,Math.min(1.8,(chainInfo.chords[k+1].beat-c.beat)*.5*bs))));else chordAt(getTsChord('From'),t,Math.max(.4,Math.min(1.2,(events[0].beat+.35)*bs)))}
  let played=0;
  events.forEach((e,i)=>{const at=t+(e.beat+(Number(e.playOffset)||0))*bs;
   for(const n of e.notes){if(n.hold)continue;if(mode==='melody'&&n.role&&n.role!=='melody')continue;if(pkU&&n.role==='bass')continue;if(mode==='support'&&(!n.role||n.role==='melody'))continue;
    let duration=e.duration;for(let j=i+1;j<events.length&&events[j].notes.some(x=>x.hold&&x.s===n.s&&x.f===n.f);j++)duration=events[j].beat+events[j].duration-e.beat;if(n.ring)duration=Math.max(duration,n.ring);
    const volume=n.role==='bass'?.23*(Number($('mfBassLevel')?.value||45)/60):n.role==='harmony'?.22:.34,velocity=Number(e.velocity)||.82;
    const s=scheduleMusicalNote(n,at,Math.max(.12,duration*bs),volume*velocity);if(s){ts.sources.push(s);played++}
   }
   ts.timers.push(setTimeout(()=>{if(!ts.playing||session!==mfAudioSession||gen!==ts.generation)return;ts.active=i;renderPhrase()},Math.max(0,(at-ctx.currentTime)*1000)));
  });
  if(mode==='context'&&!pkU)chordAt(chainInfo?chainInfo.chords.at(-1):getTsChord('To'),t+land*bs,1.35);
  if($('tsClick').checked)for(let k=0;k<=Math.ceil(land);k++){const s=C.tick(t+k*bs,k%pulse===0);if(s)ts.sources.push(s)}
  const end=t+(Math.max(land+1.4,...events.map(e=>e.beat+e.duration)))*bs;
  ts.timers.push(setTimeout(()=>{if(session!==mfAudioSession||gen!==ts.generation)return;if($('mfLoop')?.checked){mfLoopAdvance();playMusicalPhrase(true);return}ts.playing=false;ts.active=-1;renderPhrase();$('tsNowPlaying').textContent='Finished. Sing the idea back, then decide what you want to keep.'},Math.max(0,(end-ctx.currentTime)*1000)));
  $('tsNowPlaying').textContent=pkU?'Playing '+(chainInfo?'your connected line':'A → your fill → B')+' over '+pkU.name+' · '+Math.round(bpm)+' BPM. The picking stays under your melody and off its strings.':mode==='support'&&!played?'This phrase has no separate accompaniment. Choose a bass or harmonic texture.':'Playing '+(mode==='context'?'A → your fill → B':mode.replace('support','bass & harmony'))+' · '+Math.round(bpm)+' BPM'+(pulse===2?' (dotted-quarter pulse)':'')+'.';
 }catch(e){stopPlayback();$('tsNowPlaying').textContent='Audio unavailable: '+e.message}
}
function saveMusicalCurrentPhrase(){
 if(!ts.events.length){$('tsGenerateStatus').textContent='Generate a phrase before saving it.';return}
 const name=$('mfPhraseName')?.value.trim(),entry={id:'phrase-'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),caption:ts.caption,name:name||'',from:getTsChord('From'),to:getTsChord('To'),tech:ts.tech,events:cloneFill(ts.events),created:new Date().toISOString(),settings:mfRead(),bpm:$('tsBpm').value,key:$('tsKey').value,launchDegree:$('tsStartDeg').value};
 ts.phrases.unshift(entry);ts.phrases=ts.phrases.slice(0,50);savePhrases();renderSaved();$('tsGenerateStatus').textContent='Saved the exact notes, rhythm, grips and settings in your phrase notebook.';
}
function loadMusicalSaved(p,play=false){
 stopPlayback();mfCurrent=null;for(const side of ['From','To'])mfLoadEndpoint(side,side==='From'?p.from:p.to);
 if(p.key&&Array.from($('tsKey').options).some(o=>o.value===p.key))$('tsKey').value=p.key;
 if(p.settings)mfApply(p.settings);mfSetTechnique(MC.techniques.some(t=>t.id===p.tech)?p.tech:'voice');
 if(p.bpm){$('tsBpm').value=p.bpm;$('tsBpmText').textContent=$('tsBpm').value}
 if(p.launchDegree&&Array.from($('tsStartDeg').options).some(o=>o.value===p.launchDegree))$('tsStartDeg').value=p.launchDegree;
 ts.events=cloneFill(p.events);mfCurrent=ts.events.find(e=>e.summary)?.summary||null;ts.generation++;ts.caption=p.caption;ts.hidden=false;mfEditIndex=-1;mfEditUndo=null;mfSig='';ts.explanation=explainPhrase(p.from,p.to,ts.events,ts.tech);renderPhrase();mfPersist();$('mfStale').hidden=true;$('tsGenerateStatus').textContent='Loaded your exact saved phrase'+(p.name?' “'+p.name+'”':'')+'.';if(play)playPhrase();
}
function renderMusicalSaved(){const box=$('tsSavedPhrases');box.replaceChildren();$('tsHistoryCount').textContent=ts.phrases.length+' saved';const query=($('mfPhraseSearch')?.value||'').trim().toLowerCase(),list=ts.phrases.filter(p=>((p.name||'')+' '+p.caption).toLowerCase().includes(query)).slice().sort((a,b)=>Number(!!b.favourite)-Number(!!a.favourite));
 if(!list.length){const p=document.createElement('p');p.className='micro';p.textContent=query?'No saved phrases match this search.':'Keep the ideas you would actually want to play again. The exact phrase and its settings are saved together.';box.append(p)}
 for(const p of list){const row=document.createElement('div');row.className='savedPhraseRow';const info=document.createElement('div'),title=document.createElement('b'),sub=document.createElement('span');title.textContent=p.name||p.caption;sub.textContent=(p.name?p.caption+' · ':'')+p.events.length+' attacks · '+(p.created?.slice(0,10)||'saved');info.append(title,document.createElement('br'),sub);const actions=document.createElement('div');actions.className='mfSavedActions';
  function button(name,action){const b=document.createElement('button');b.type='button';b.className='btn small';b.textContent=name;b.addEventListener('click',action);actions.append(b);return b}
  button('Load',()=>loadMusicalSaved(p));button('▶ Hear',()=>loadMusicalSaved(p,true));const star=button(p.favourite?'★ Favourite':'☆ Favourite',()=>{p.favourite=!p.favourite;savePhrases();renderSaved()});star.setAttribute('aria-pressed',String(!!p.favourite));
  button('Remove',()=>{mfDeletedPhrase={phrase:p,index:ts.phrases.indexOf(p)};ts.phrases=ts.phrases.filter(x=>x.id!==p.id);savePhrases();renderSaved()});row.append(info,actions);box.append(row)
 }
 if(mfDeletedPhrase){const undo=document.createElement('button');undo.type='button';undo.className='btn small';undo.textContent='Undo removed phrase';undo.addEventListener('click',()=>{ts.phrases.splice(mfDeletedPhrase.index,0,mfDeletedPhrase.phrase);mfDeletedPhrase=null;savePhrases();renderSaved()});box.append(undo)}
}
function initMusicalNotebook(){
 const saved=$('tsSavedPhrases'),filter=document.createElement('div');filter.className='mfPhraseFilter';filter.innerHTML='<input type="search" id="mfPhraseSearch" placeholder="Find a saved phrase…" aria-label="Search saved phrases">';saved.before(filter);$('mfPhraseSearch').addEventListener('input',renderSaved);
 const name=document.createElement('label');name.className='field';name.innerHTML='<span>Name the phrase you are about to save (optional)</span><input type="text" id="mfPhraseName" maxlength="80" placeholder="A name you will recognise">';$('tsSavePhrase').closest('.buttonRow').before(name);renderSaved();
}
function initMusicalEndpointCards(){
 for(const side of ['From','To']){
  const first=$('ts'+side+'Root').closest('.fields2').previousElementSibling,last=$('ts'+side+'Tri'),card=document.createElement('details');card.className='mfEndpointCard';card.id='mfEndpointCard'+side;card.open=!window.matchMedia('(max-width:900px)').matches;
  const summary=document.createElement('summary'),label=document.createElement('span');label.innerHTML='<small>Chord '+(side==='From'?'A':'B')+' · tap to change</small><b id="mfEndpointTitle'+side+'"></b><span id="mfEndpointFrets'+side+'"></span>';const diagram=document.createElement('span');diagram.id='mfEndpointMini'+side;diagram.className='mfEndpointMini';summary.append(label,diagram);card.append(summary);first.before(card);let node=first;while(node){const next=node.nextElementSibling;card.append(node);if(node===last)break;node=next}
 }
 const bar=document.querySelector('.mfEndpointTools');for(const side of ['From','To']){const button=document.createElement('button');button.type='button';button.className='btn small';button.textContent='Hear '+(side==='From'?'A':'B');button.addEventListener('click',()=>audition(notesIn(getTsChord(side).frets),'',true));bar.append(button)}
}
function refreshMusicalEndpointCards(){for(const side of ['From','To']){const title=$('mfEndpointTitle'+side);if(!title)continue;const c=getTsChord(side);title.textContent=tsName(c);$('mfEndpointFrets'+side).textContent=c.frets.map(f=>f===null?'x':f).join(' · ');$('mfEndpointMini'+side).replaceChildren(window.glChordBox(c.frets))}}

const methodHelp={voice:'Connect genuine chord tones through economical movement. Prefer 3rds/7ths, use shared pitches, and land inside the destination grip.',chromatic:'Build tension with a semitone neighbor or chromatic enclosure before resolving onto a chord tone in the next grip.',double:'Two notes per attack, usually consonant thirds or sixths; coordinated movement creates harmony without needing full chords.',diminished:'A leading-tone diminished seventh built a semitone under the destination root creates a clear tension → release.',secondary:'Outline the 5 chord of the destination: a dominant 7 built a fifth above its root. Its 3 sits a semitone under the destination root and wants to rise into it.',triads:'Move small, playable three-note triad inversions over adjacent strings; hear how inversions connect.',embellish:'Use nearby chord-tone neighbors, passing tones, and occasional slide/hammer/pull gestures while keeping the harmonic identity.',rhythm:'Develop a repeated rhythmic cell with strategically placed rests; notes stay mostly inside the chords so groove carries the phrase.'};
let ts={tech:'voice',choices:{From:[],To:[]},events:[],caption:'',explanation:[],generation:0,timers:[],sources:[],playing:false,active:-1,hidden:false,challenge:false,phrases:[],historical:new Map(),latestKey:''};
try{let saved=JSON.parse(localStorage.getItem('guitarlab-pro-phrases-v1')||'[]');if(Array.isArray(saved))ts.phrases=saved.filter(validMusicalPhrase).slice(0,50)}catch(e){}
function getTsChord(side){if(mfReady&&mfEndpoints[side].enabled)return mfCustomChord(side);let r=+$('ts'+side+'Root').value,q=$('ts'+side+'Quality').value,arr=ts.choices[side],found=arr.find(x=>x.id===$('ts'+side+'Shape').value);return {r,q,frets:(found||arr[0]||{frets:C.factoryShape(r,q)}).frets.slice()}}
function fillShapeOptions(side,desired){let r=+$('ts'+side+'Root').value,q=$('ts'+side+'Quality').value;let factory=C.options(r,q,C.CHORDS[q]).map(x=>({...x})), auto=enumerate(r,q,{family:'any',difficulty:'advanced',strings:'all',span:5,area:'all'}).slice(0,18).map((v,i)=>({id:'gen'+i,name:`Suggested · ${signatures(v.frets)}`,frets:v.frets}));let arr=[...factory,...auto];if(desired&&!arr.some(x=>equal(x.frets,desired)))arr.unshift({id:'explorer',name:'From Explorer / chosen grip',frets:desired.slice()});let dedup=new Set();arr=arr.filter(x=>{let sig=signatures(x.frets);if(dedup.has(sig))return false;dedup.add(sig);return true});ts.choices[side]=arr;let selected=desired?arr.find(x=>equal(x.frets,desired)):null;setOptions('ts'+side+'Shape',arr.map(x=>[x.id,x.name]),selected?.id||'factory');}
function renderTransitionControls(){renderTriads();for(let side of ['From','To']){let c=getTsChord(side),box=$('ts'+side+'Diagram');box.replaceChildren();box.append(renderGlyph(c.frets));}let a=getTsChord('From'),b=getTsChord('To');$('tsPhraseTitle').textContent=mfChainTitle()||`${tsName(a)} → ${tsName(b)}`;mfChainNote();$('tsTechniqueBadge').textContent=document.querySelector('[data-tech="'+ts.tech+'"] b').textContent;$('tsMethodHelp').textContent=methodHelp[ts.tech];const ki=tsKeyInfo();$('tsKeyNote').textContent=ki.auto?`Auto key: ${roots[ki.key]} ${ki.mode} (holds the most notes of both chords). Passing notes come from this scale.`:`Passing notes come from ${roots[ki.key]} ${ki.mode}; anything outside it shows with a ♭ or ♯.`;if(mfReady){$('mfTechnique').value=ts.tech;renderCustomEndpoints();mfUpdateTargets()}}
for(let side of ['From','To']){for(let field of ['Root','Quality'])$('ts'+side+field).addEventListener('change',()=>{if(mfReady)mfEndpoints[side].enabled=false;stopPlayback();fillShapeOptions(side);renderTransitionControls();ts.events=[];renderPhrase()});$('ts'+side+'Shape').addEventListener('change',()=>{if(mfReady)mfEndpoints[side].enabled=false;stopPlayback();renderTransitionControls();ts.events=[];renderPhrase()})}
for(const b of document.querySelectorAll('#tsTechniques [data-tech],#tsStyles [data-tech]'))b.addEventListener('click',()=>{ts.tech=b.dataset.tech;for(const n of document.querySelectorAll('#tsTechniques [data-tech],#tsStyles [data-tech]'))n.classList.toggle('active',n===b);renderTransitionControls();$('tsGenerateStatus').textContent=IDIOM_IDS.includes(ts.tech)?'Player styles set their own rhythm and note choices. Press Generate.':''});
function showVocab(which){const st=which==='styles';$('tsTechniques').hidden=st;$('tsStyles').hidden=!st;document.querySelectorAll('#tsVocabMode button').forEach(x=>x.classList.toggle('on',(x.dataset.vm==='styles')===st))}
document.querySelectorAll('#tsVocabMode button').forEach(x=>x.addEventListener('click',()=>{const st=x.dataset.vm==='styles';showVocab(x.dataset.vm);if(st!==IDIOM_IDS.includes(ts.tech)){const first=document.querySelector(st?'#tsStyles [data-tech]':'#tsTechniques [data-tech]');if(first)first.click()}}));
const rnd=arr=>arr[Math.floor(Math.random()*arr.length)],clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
function notesIn(fs){return fs.map((f,s)=>f===null?null:{m:T[s]+f,s,f}).filter(Boolean)}
function detectKey(a,b){const pa=endpointPcs(a),pb=endpointPcs(b);let best=null;for(let k=0;k<12;k++){const sc=new Set(scaleTypes.major.map(x=>mod(k+x)));let score=[...pa].filter(p=>sc.has(p)).length+[...pb].filter(p=>sc.has(p)).length+((sc.has(a.r)?1:0)+(sc.has(b.r)?1:0))*.5;if(a.r===k&&!isMinor(a.q))score+=.6;if(b.r===k&&!isMinor(b.q))score+=.6;if(mod(a.r-k)===9&&isMinor(a.q))score+=.4;if(!best||score>best.score)best={k,score}}if(isMinor(a.q)&&mod(a.r-best.k)===9&&b.r!==best.k)return {key:a.r,mode:'minor'};return {key:best.k,mode:'major'}}
function tsKeyInfo(){const v=$('tsKey').value;if(!v||v==='auto')return {...detectKey(getTsChord('From'),getTsChord('To')),auto:true};const [k,m]=v.split('|');return {key:+k,mode:m,auto:false}}
function keyScale(ki){return new Set((ki.mode==='minor'?scaleTypes.minor:scaleTypes.major).map(x=>mod(ki.key+x)))}
function keyDeg(m,ki){return C.degreeName(m-ki.key)}
function poolFor(a,b,reach){let na=notesIn(a.frets),nb=notesIn(b.frets),min= Math.min(...[...na,...nb].map(x=>x.f)),max=Math.max(...[...na,...nb].map(x=>x.f));let floor=clamp(min-reach,0,17),top=clamp(max+reach,0,17);let list=[];let source=pcSet(a.r,a.q),target=pcSet(b.r,b.q);let combined=new Set([...source,...target]);for(let s=1;s<6;s++)for(let f=floor;f<=top;f++){let m=T[s]+f,pc=mod(m);list.push({m,s,f,pc,src:source.has(pc),dst:target.has(pc),either:combined.has(pc)})}return list}
function bestNote(candidates,reference,opt={}){if(!candidates.length)return null;let ranked=candidates.map(n=>{let jump=reference?Math.abs(n.m-reference.m):0,stringJump=reference?Math.abs(n.s-reference.s):0,fretJump=reference?Math.abs(n.f-reference.f):0;let desire=opt.midi===undefined?0:Math.abs(n.m-opt.midi);let cost=jump*(opt.smooth?1.7:.75)+stringJump*.55+fretJump*.3+desire*1.05 + Math.random()*(opt.variety??3.3);if(opt.bonus)cost+=opt.bonus(n);return {n,cost}}).sort((a,b)=>a.cost-b.cost);return ranked[0].n}
function makeMonophonic(a,b,tech,count,pool,resolve,mode){let source=notesIn(a.frets),dest=notesIn(b.frets),A=pcSet(a.r,a.q),B=pcSet(b.r,b.q),common=new Set([...A].filter(x=>B.has(x)));let from=source.filter(n=>n.s>=2);if(!from.length)from=source;let targets=dest.filter(n=>n.s>=2);if(!targets.length)targets=dest;let last=resolve?rnd(targets):rnd(pool.filter(x=>x.dst)),first=rnd(from),shapeName=rnd(['rise','fall','arch','valley','neighbor','repeat']);const ki=tsKeyInfo(),sd=$('tsStartDeg').value;let launch='';if(sd!=='auto'){const steps=ki.mode==='minor'?scaleTypes.minor:scaleTypes.major,pcT=mod(ki.key+steps[+sd]),inGrip=source.filter(n=>mod(n.m)===pcT);if(inGrip.length){first=rnd(inGrip);launch=`Launch on ${C.degreeName(pcT-ki.key)} · already in the grip`}else{const top=source.reduce((x,y)=>y.m>x.m?y:x,source[0]),cands=pool.filter(x=>x.pc===pcT).sort((x,y)=>Math.abs(x.m-top.m)-Math.abs(y.m-top.m));if(cands.length){first=cands[0];launch=`Launch on ${C.degreeName(pcT-ki.key)} · nearest to the grip's top note`}}}let events=[];let prev=first;
for(let i=0;i<count;i++){let phase=i/(count-1),want=first.m+(last.m-first.m)*phase;if(shapeName==='arch')want+=Math.sin(phase*Math.PI)*5;if(shapeName==='valley')want-=Math.sin(phase*Math.PI)*5;if(shapeName==='neighbor')want+=Math.sin(phase*Math.PI*3)*2;if(shapeName==='rise')want+=phase*3;if(shapeName==='fall')want-=phase*3;if(mode==='bold')want+=Math.sin(i*2)*3;
let allowed=pool.filter(x=>x.either||tech==='chromatic'||tech==='embellish'||tech==='secondary'||tech==='diminished');if(tech==='voice')allowed=pool.filter(x=>x.either);if(i===0)allowed=from;if(resolve&&i===count-1)allowed=targets;
if(tech==='chromatic'&&i===count-2){allowed=pool.filter(x=>Math.abs(x.m-last.m)===1);if(!allowed.length)allowed=pool.filter(x=>Math.abs(x.pc-mod(last.m))===1)}
if(tech==='diminished'&&i>=1&&i<count-1){const dimRoot=mod(b.r-1),dim=new Set([0,3,6,9].map(d=>mod(dimRoot+d)));allowed=pool.filter(x=>dim.has(x.pc));if(i===count-2){allowed=allowed.filter(x=>Math.abs(x.m-last.m)<=5)||allowed}}
if(tech==='secondary'&&i>=1&&i<count-1){const dominant=mod(b.r+7),dom=new Set([0,4,7,10].map(d=>mod(dominant+d)));allowed=pool.filter(x=>dom.has(x.pc));if(i===count-2){let lead=mod(b.r-1);let leading=allowed.filter(x=>x.pc===lead);if(leading.length)allowed=leading}}
if(tech==='embellish'&&i>0&&i<count-1){let scale=keyScale(ki);allowed=pool.filter(x=>x.either||scale.has(x.pc));if(i%3===1)allowed=allowed.filter(x=>Math.abs(x.m-prev.m)<=2)}
if(!allowed.length)allowed=pool.filter(x=>x.either);
let next=i===0?first:resolve&&i===count-1?last:bestNote(allowed,prev,{midi:want,smooth:mode==='smooth',variety:mode==='bold'?6:3,bonus:n=> n.m===prev.m&&tech!=='rhythm'?7:0});if(!next)next=prev;let purpose=i===0&&launch?launch:next.dst?'Target chord tone':next.src?'Source chord tone':'Passing / tension note';if(tech==='secondary'&&i>0&&i<count-1)purpose='Secondary dominant (5 of '+roots[b.r]+')';if(tech==='diminished'&&i>0&&i<count-1)purpose='Leading-tone diminished seventh';if(tech==='chromatic'&&i===count-2&&Math.abs(next.m-last.m)===1)purpose='Chromatic semitone into target';if(tech==='embellish'&&i>0&&Math.abs(next.m-prev.m)<=2)purpose='Neighbor / passing embellishment';events.push({notes:[{...next}],purpose,gesture:tech==='embellish'&&i>0&&Math.abs(next.m-prev.m)<=2?rnd(['h','p','/','']):'',beat:0,duration:.5});prev=next}
return events;
}
function generateDyads(a,b,count,pool){let scale=keyScale(tsKeyInfo()),src=pcSet(a.r,a.q),dst=pcSet(b.r,b.q);let pairs=[];for(let i=0;i<pool.length;i++){let x=pool[i];if(x.s<2||!scale.has(x.pc)&&!src.has(x.pc)&&!dst.has(x.pc))continue;for(let j=i+1;j<pool.length;j++){let y=pool[j],d=y.m-x.m;if(y.s!==x.s+1||![3,4,8,9,15,16].includes(d))continue;if(!scale.has(y.pc)&&!src.has(y.pc)&&!dst.has(y.pc))continue;pairs.push({notes:[x,y],m:(x.m+y.m)/2,quality:dst.has(x.pc)&&dst.has(y.pc)?'target':src.has(x.pc)&&src.has(y.pc)?'source':'diatonic'})}}
if(!pairs.length)return makeMonophonic(a,b,'voice',count,pool,true,'balanced');let chosen=[],center=(Math.max(...notesIn(a.frets).map(x=>x.m))+Math.max(...notesIn(b.frets).map(x=>x.m)))/2;for(let i=0;i<count;i++){let target=(i===count-1?'target':i===0?'source':'diatonic');let options=pairs.filter(x=>i===count-1?x.quality==='target':true);if(!options.length)options=pairs;let prior=chosen.at(-1),rank=options.map(p=>({p,cost:(prior?Math.abs(p.notes[0].m-prior.notes[0].m)+Math.abs(p.notes[1].m-prior.notes[1].m)+(p.notes.every((n,j)=>n.m===prior.notes[j].m)?9:0):Math.abs(p.m-center))+(i===0&&p.quality!=='source'?4:0)+(i===count-1&&p.quality!=='target'?6:0)+Math.random()*6})).sort((x,y)=>x.cost-y.cost);let p=rank[0].p;chosen.push({notes:p.notes,purpose:p.quality==='target'?'Destination double-stop':p.quality==='source'?'Source double-stop':'Diatonic third / sixth harmony',duration:.5,beat:0})}return chosen}
function triadPcs(r,q){let d=C.CHORDS[q],core=[d.includes('♭3')?3:d.includes('3')?4:d.includes('4')?5:2,d.includes('♭5')?6:d.includes('♯5')?8:7];return new Set([r,mod(r+core[0]),mod(r+core[1])])}
function generateTriad(a,b,count,pool){let current=triadPcs(a.r,a.q),target=triadPcs(b.r,b.q),candidate=[];for(let s=1;s<=3;s++){let sg=[s,s+1,s+2];for(let f=0;f<=14;f++){let list=sg.map(str=>pool.filter(x=>x.s===str&&x.f>=f&&x.f<=f+4));for(let n0 of list[0])for(let n1 of list[1])for(let n2 of list[2]){let tri=[n0,n1,n2],pcs=new Set(tri.map(x=>x.pc)),which=[...current].every(x=>pcs.has(x))?'source':[...target].every(x=>pcs.has(x))?'target':null;if(which)candidate.push({notes:tri,which,avg:tri.reduce((sum,x)=>sum+x.m,0)/3})}}}
if(!candidate.length)return makeMonophonic(a,b,'voice',count,pool,true,'balanced');let out=[];for(let i=0;i<count;i++){let kind=i===0?'source':i===count-1?'target':i>=count/2?'target':'source',choices=candidate.filter(x=>x.which===kind),prior=out.at(-1);if(!choices.length)choices=candidate;let selected=choices.map(x=>({x,c:prior?x.notes.reduce((sum,n,j)=>sum+Math.abs(n.m-prior.notes[j].m),0)+(x.notes.every((n,j)=>n.m===prior.notes[j].m)?14:0)+Math.random()*6:Math.abs(x.avg-65)+Math.random()*8})).sort((a,b)=>a.c-b.c)[0]?.x;if(selected)out.push({notes:selected.notes,purpose:`${kind==='source'?chord(a.r,a.q):chord(b.r,b.q)} triad inversion`,duration:.5,beat:0})}return out}
function rhythmicize(events,feel,tech){let n=events.length,interval=feel==='sixteenths'?.25:feel==='triplet'?1/3:.5,beats=(Math.max(4,Math.ceil(n*interval/4)*4));let step=beats/n;const grooves=[[0,.75,1.5,2.75],[0,.5,1.75,2.5],[0,1,1.5,3],[0,.75,2,2.75],[0,.5,1.5,3.25]];const groove=rnd(grooves);events.forEach((ev,i)=>{ev.beat=tech==='rhythm'?Math.floor(i/4)*4+groove[i%4]:i*step;ev.duration=Math.max(.16,step*.77);if(feel==='syncopated'&&tech!=='rhythm'){ev.beat=Math.max(0,ev.beat+(i%3===1?.25:i%4===3?-.125:0));ev.duration=Math.max(.15,step*.65)}if(feel==='triplet')ev.duration=Math.max(.12,step*.65);if(feel==='sixteenths')ev.duration=Math.max(.12,step*.75)});return events}
// ---- Player styles: idiomatic fills built from how great players phrase between chords ----
const IDIOM_IDS=['fs','ns','jz','bl','ct','wk'];
Object.assign(methodHelp,{
 fs:'Fingerstyle melody, in the spirit of Cole Teeple and Tommy Emmanuel: your thumb keeps grip A\'s bass ringing while the melody walks from the top note of grip A to the top note of grip B, with hammer-ons, pull-offs and a little turn before it lands.',
 ns:'Neo-soul double-stops, in the spirit of John Mayer, Hendrix-style chord embellishment and Isaiah Sharkey: a 2→3 hammer-on inside a double-stop on chord A, a quick pentatonic pull-off run, then a slide into chord B\'s double-stop from one fret below.',
 jz:'Jazz lines, in the spirit of Wes Montgomery, Joe Pass and Pat Martino: start on a chord tone of A (ideally its 3 or 7), then enclose the target (a step above, a half-step below) and land on the 3 of chord B, its guide tone. Swung eighths.',
 bl:'Blues phrasing, in the spirit of B.B. King and Stevie Ray Vaughan: start high on the 5 of the key and repeat it, fall through the minor pentatonic, then curl up from ♭3 to 3 into chord B. Triplet feel.',
 ct:'Country 6ths, in the spirit of Chet Atkins and Merle Travis: two notes a sixth apart on skipped strings slide through the key over a thumb bass, landing on chord B.',
 wk:'Folk bass walk, in the spirit of James Taylor and Paul Simon: the bass walks stepwise from chord A\'s root to chord B\'s root, with a chromatic approach note right before it arrives.'});
const topOf=fs=>notesIn(fs).reduce((x,y)=>y.m>x.m?y:x),bassOf=fs=>notesIn(fs).reduce((x,y)=>y.m<x.m?y:x);
function nearPc(pc,ref,lo=40,hi=86){let best=null;for(let m=lo;m<=hi;m++)if(mod(m)===pc&&(best===null||Math.abs(m-ref)<Math.abs(best-ref)||(Math.abs(m-ref)===Math.abs(best-ref)&&m>best)))best=m;return best}
function between(from,to,set){const out=[],d=to>from?1:-1;for(let m=from+d;d>0?m<to:m>to;m+=d)if(set.has(mod(m)))out.push(m);return out}
function stepFrom(m,dir,set){let x=m+dir;for(let k=0;k<12&&!set.has(mod(x));k++)x+=dir;return x}
function thinTo(arr,k){if(k<=0)return [];if(arr.length<=k)return arr.slice();const out=[];for(let i=0;i<k;i++)out.push(arr[Math.round((i+.5)*arr.length/k-.5)]);return out}
function degOf(q,which){const d=C.CHORDS[q];if(which==='3')return d.includes('♭3')?3:d.includes('3')?4:d.includes('4')?5:d.includes('2')?2:4;if(which==='7')return d.includes('7')?11:d.includes('♭7')?10:d.includes('6')?9:null;return 7}
function legato(seq,items){for(let i=1;i<items.length;i++){const d=seq[i]-seq[i-1];if(items[i].g||items[i-1].g)continue;if(d>0&&d<=2&&Math.random()<.65)items[i].g='h';else if(d<0&&d>=-2&&Math.random()<.55)items[i].g='p'}}
function bFS(a,b,n,ks){const A=pcSet(a.r,a.q),B=pcSet(b.r,b.q),s=topOf(a.frets).m;let t=topOf(b.frets).m;if(t===s)t=nearPc(mod(b.r+degOf(b.q,'3')),s+2);
 const room=n-2;let mid=between(s,t,ks);if(mid.length>room)mid=thinTo(mid,room);else{let extra=room-mid.length;const tail=[];if(extra>0){tail.push(stepFrom(t,t>=s?1:-1,ks));extra--}const head=[];if(extra>0){const dip=[...Array(6).keys()].map(k=>s-1-k).find(m=>A.has(mod(m)));if(dip){head.push(dip);extra--}}while(extra>0){head.push(head.length%2?s:stepFrom(s,1,ks));extra--}mid=[...head,...mid,...tail]}
 const seq=[s,...mid,t].slice(0,Math.max(2,n));const items=seq.map((m,i)=>({m,d:i===seq.length-1?1:i%3===2?1:.5,p:i===0?'Top note of grip A':i===seq.length-1?'Lands on the top note of grip B':i===seq.length-2?'Approach note into the landing':A.has(mod(m))?'Chord tone of A':'Scale step'}));items[0].bass=bassOf(a.frets).m;items[0].p+=' · thumb holds A\'s bass';legato(seq,items);return items}
function bNS(a,b,n,ks){const A=pcSet(a.r,a.q),B=pcSet(b.r,b.q),topA=topOf(a.frets).m,topB=topOf(b.frets).m;const third=nearPc(mod(a.r+degOf(a.q,'3')),topA-4);let upper=[3,4,5].map(k=>third+k).find(m=>A.has(mod(m)))??third+4;let sus=third-2;if(!ks.has(mod(sus))&&!A.has(mod(sus)))sus=third-1;
 const bThird=nearPc(mod(b.r+degOf(b.q,'3')),topB-4),bUpper=[3,4,5].map(k=>bThird+k).find(m=>B.has(mod(m)))??bThird+4;
 const minorA=C.CHORDS[a.q].includes('♭3'),pent=new Set((minorA?[0,3,5,7,10]:[0,2,4,7,9]).map(x=>mod(a.r+x)));
 const items=[{m:upper,lo:sus,d:.5,p:'Double-stop on chord A with the 2 instead of the 3'},{m:upper,lo:third,d:.5,g:'h',p:'Hammer the 2 up to the 3 inside the double-stop'}];
 const runN=Math.max(0,n-4);let run=[];let x=upper;for(let k=0;k<runN;k++){x=stepFrom(x,-1,pent);run.push(x)}if(run.length&&Math.abs(run.at(-1)-bUpper)>7)run=run.map(m=>m+(bUpper>run.at(-1)?12:0)).filter(m=>m<=88);
 run.forEach((m,i)=>items.push({m,d:.25,g:i%2?'p':'',p:`${minorA?'Minor':'Major'} pentatonic run of chord A`}));
 if(n>=4)items.push({m:bUpper-1,lo:bThird-1,d:.25,p:'Same double-stop shape one fret below chord B'});items.push({m:bUpper,lo:bThird,d:1,g:'/',p:'Slide up into chord B: its 3 with a chord tone on top'});return items.slice(0,Math.max(3,n))}
function bJZ(a,b,n,ks){const A=pcSet(a.r,a.q),B=pcSet(b.r,b.q),topA=topOf(a.frets).m,topB=topOf(b.frets).m;const target=nearPc(mod(b.r+degOf(b.q,'3')),topB);const both=new Set([...ks,...B]);const above=stepFrom(target,1,both),below=target-1;
 const sev=degOf(a.q,'7');const sevPcs=[sev,degOf(a.q,'3')].filter(x=>x!=null).map(x=>mod(a.r+x));const cand=[];for(let m=above-9;m<=above+9;m++){if(m===above||m===below||m===target||!A.has(mod(m)))continue;cand.push(m)}cand.sort((x,y)=>(Math.abs(x-(above-4))-(sevPcs.includes(mod(x))?2.5:0))-(Math.abs(y-(above-4))-(sevPcs.includes(mod(y))?2.5:0)));let start=cand[0]??nearPc(mod(a.r+(sev??degOf(a.q,'3'))),topA);let arp=[start];const dir=above>start?1:-1;let m=start;for(let k=0;k<12&&arp.length<n;k++){m=stepFrom(m,dir,A);if(dir>0?m>=above:m<=above)break;arp.push(m)}
 let k=Math.max(0,n-3);if(arp.length<k){const out=[];arp.forEach((x,i)=>{out.push(x);const nx=arp[i+1];if(nx!==undefined&&Math.abs(nx-x)===2&&out.length+ (arp.length-i-1) <k)out.push((x+nx)/2)});arp=out;while(arp.length<k)arp.push(arp.at(-1))}else arp=arp.slice(0,k);
 const seq=[...arp,above,below,target].slice(-Math.max(3,n));const items=seq.map((x,i)=>({m:x,d:i===seq.length-1?1:i%2?1/3:2/3,p:x===target&&i===seq.length-1?'Target: the 3 of chord B (guide tone)':i===seq.length-2?'Enclosure: half-step below':i===seq.length-3?'Enclosure: scale step above':A.has(mod(x))?(sev!=null&&mod(x)===mod(a.r+sev)?'The 7 of chord A (guide tone)':mod(x)===mod(a.r+degOf(a.q,'3'))?'The 3 of chord A (guide tone)':'Arpeggio of chord A'):'Chromatic passing note (bebop)'}));return items}
function bBL(a,b,n,ki){const K=ki.key,topA=topOf(a.frets).m,topB=topOf(b.frets).m;const pent=new Set([0,3,5,7,10].map(x=>mod(K+x)));const start=nearPc(mod(K+7),topA+2);const bMin=C.CHORDS[b.q].includes('♭3');const target=nearPc(mod(b.r+(bMin?3:4)),topB),pre=bMin?target-2:target-1;
 const k=Math.max(1,n-2);const body=[start];if(k>=2)body.push(start);let x=start;while(body.length<k){x=stepFrom(x,-1,pent);if(x<=pre+1)break;body.push(x)}while(body.length<k)body.push(body.at(-1));
 const seq=[...body,pre,target];const L=seq.length;const items=seq.map((m,i)=>({m,d:i===0?2/3:i===L-1?1:1/3,p:i===L-1?(bMin?'Curl up into the ♭3 of chord B':'Curl from ♭3 to the 3 of chord B'):i===L-2?(bMin?'Step below the target':'Blue note: the ♭3 of chord B, hammered up'):i<2&&m===start?'The 5 of the key: say it, then say it again':'Minor pentatonic, falling'}));items[L-1].g='h';return items}
function bCT(a,b,n,ks){const B=pcSet(b.r,b.q),topA=topOf(a.frets).m,topB=topOf(b.frets).m;let s=ks.has(mod(topA))?topA:stepFrom(topA,-1,ks);const t=nearPc(mod(b.r+degOf(b.q,'3')),topB);let path=between(s,t,ks);path=path.length>n-2?thinTo(path,n-2):path;while(path.length<n-2)path.unshift(s);
 const sixth=u=>[9,8].map(k=>u-k).find(m=>ks.has(mod(m)))??u-9;const seq=[s,...path,t].slice(0,Math.max(2,n));const items=seq.map((u,i)=>({m:u,lo:sixth(u),d:i===seq.length-1?1:.5,skip:true,g:i&&Math.abs(u-seq[i-1])<=2&&u!==seq[i-1]?'/':'',p:i===seq.length-1?'6th landing on chord B\'s 3':'Diatonic 6th, sliding'}));
 items[0].bass=bassOf(a.frets).m;items[0].p+=' · thumb on A\'s bass';if(items.length>2){items[Math.floor(items.length/2)].bass=nearPc(mod(a.r+7),bassOf(a.frets).m,40,55);items[Math.floor(items.length/2)].p+=' · alternate bass (5)'}items[items.length-1].bass=nearPc(b.r,bassOf(a.frets).m,40,55);return items}
function bWK(a,b,n,ks){const bA=bassOf(a.frets);let s=mod(bA.m)===a.r?bA.m:nearPc(a.r,45,40,52);let t=nearPc(b.r,s,40,55);let path=between(s,t,ks);const need=Math.max(0,n-2);
 if(path.length<need){const tgtAppr=t>s?t-1:t+1;if(!path.includes(tgtAppr)&&tgtAppr!==s)path.push(tgtAppr);path.sort((x,y)=>t>s?x-y:y-x)}if(path.length>need)path=thinTo(path,need);
 const seq=[s,...path,t];const fast=seq.length>5;return seq.map((m,i)=>({m,bassOnly:true,d:fast?.5:1,p:i===0?'Root of chord A':i===seq.length-1?'Root of chord B: arrival':ks.has(mod(m))?'Walking scale step':'Chromatic approach into B'}))}
function placeIdiom(items,a,b,reach,ki){const fr=[...a.frets,...b.frets].filter(f=>f!==null&&f>0);const lo=Math.max(0,(fr.length?Math.min(...fr):0)-reach),hi=Math.min(17,(fr.length?Math.max(...fr):5)+reach);const ok=f=>f===0||(f>=lo&&f<=hi);
 const cands=items.map(it=>{const out=[];if(it.lo!==undefined){for(let s1=5;s1>=1;s1--)for(const gap of (it.skip?[2,1]:[1,2])){const s2=s1-gap;if(s2<0)continue;const f1=it.m-T[s1],f2=it.lo-T[s2];if(f1<0||f2<0||f1>17||f2>17||!ok(f1)||!ok(f2))continue;const fz=[f1,f2].filter(x=>x>0);if(fz.length===2&&Math.abs(f1-f2)>4)continue;out.push({notes:[{m:it.lo,s:s2,f:f2},{m:it.m,s:s1,f:f1}],c:(f1+f2)/2,s:s1,f:f1,skip:gap===2})}}
  else{const strs=it.bassOnly?[0,1,2]:[1,2,3,4,5];for(const s of strs){const f=it.m-T[s];if(f<0||f>17)continue;if(!ok(f)&&!it.bassOnly)continue;out.push({notes:[{m:it.m,s,f}],c:f,s,f})}}
  if(!out.length&&it.lo!==undefined){for(let s1=5;s1>=1;s1--)for(const gap of [1,2]){const s2=s1-gap;if(s2<0)continue;const f1=it.m-T[s1],f2=it.lo-T[s2];if(f1<0||f2<0||f1>17||f2>17)continue;if(f1>0&&f2>0&&Math.abs(f1-f2)>4)continue;out.push({notes:[{m:it.lo,s:s2,f:f2},{m:it.m,s:s1,f:f1}],c:(f1+f2)/2+3,s:s1,f:f1,skip:gap===2})}}
 if(!out.length){for(let s=5;s>=0;s--){const f=it.m-T[s];if(f>=0&&f<=17){out.push({notes:[{m:it.m,s,f}],c:f,s,f});break}}}return out});
 const start=fr.length?fr.reduce((x,y)=>x+y,0)/fr.length:5;let layer=cands[0].map(c=>({cost:Math.abs(c.c-start)*.6+(items[0].skip&&!c.skip?2:0),back:-1}));const backs=[layer];
 for(let i=1;i<cands.length;i++){const it=items[i];layer=cands[i].map(c=>{let best={cost:1e9,back:0};cands[i-1].forEach((p,j)=>{let cost=backs[i-1][j].cost+Math.abs(c.c-p.c)*.8+Math.abs(c.s-p.s)*.45+(c.f>12?.2:0)+(it.skip&&!c.skip?2:0);if(['h','p','/'].includes(it.g)){if(c.s!==p.s)cost+=5;else if(it.g==='h'&&c.f<=p.f||it.g==='p'&&c.f>=p.f)cost+=5}if(cost<best.cost)best={cost,back:j}});return best});backs.push(layer)}
 let j=backs.at(-1).reduce((bi,x,i,arr)=>x.cost<arr[bi].cost?i:bi,0);const pick=[];for(let i=cands.length-1;i>=0;i--){pick.unshift(cands[i][j]);j=backs[i][j].back}
 let beat=0;const events=pick.map((c,i)=>{const it=items[i];let notes=c.notes.map(n=>({...n}));let g=it.g||'';if(g&&i>0){const p=pick[i-1];if(c.s!==p.s||(g==='h'&&c.f<=p.f)||(g==='p'&&c.f>=p.f))g=''}
  if(it.bass!==undefined&&it.bass!==null){const top=Math.min(...notes.map(n=>n.s));for(const s of [0,1,2]){if(s>=top)break;const f=it.bass-T[s];if(f>=0&&f<=17&&(f===0||Math.abs(f-c.c)<=5)){notes.unshift({m:it.bass,s,f});break}}}
  const ev={notes,purpose:it.p+(g==='h'?' (hammer-on)':g==='p'?' (pull-off)':g==='/'?' (slide)':''),gesture:notes.length===1?g:'',beat,duration:Math.max(.15,it.d*.92)};beat+=it.d;return ev});events.fixed=true;return events}
function generateIdiom(tech,a,b,count,reach){const ki=tsKeyInfo(),ks=keyScale(ki);const n=Math.max(3,count);const items=tech==='fs'?bFS(a,b,n,ks):tech==='ns'?bNS(a,b,n,ks):tech==='jz'?bJZ(a,b,n,ks):tech==='bl'?bBL(a,b,n,ki):tech==='ct'?bCT(a,b,n,ks):bWK(a,b,n,ks);return placeIdiom(items.filter(it=>it.m!==null&&it.m!==undefined&&!Number.isNaN(it.m)),a,b,Math.max(reach,4),ki)}

function passageKey(a,b){return JSON.stringify([a.r,a.q,a.frets,b.r,b.q,b.frets,ts.tech,$('tsCount').value,$('tsFeel').value,$('tsMotion').value,$('tsReach').value,($('tsLand')||{}).value])}
/* ===================== Fill engine v2 =====================
   Every fill for the chosen chords, technique and attack count is SEARCHED,
   not rolled: candidate lines are scored on musical rules (steps over leaps,
   leaps recovered by a step back, chord tones on the beats, non-chord tones
   resolving by step, chromatic notes resolving by a semitone, no stuttering
   repeats, a clear contour) and every unique line that passes is kept. The
   Generate button then walks that list, so nothing repeats until you have
   heard them all. The last attack is ALWAYS a chord tone of chord B, landing
   on its downbeat. */
const FV={list:[],idx:-1,sig:'',best:0};
const qIv=(q,names)=>{const d=C.CHORDS[q];for(const n of names)if(d.includes(n))return C.DEG[n];return null};
const chordDeg=(m,r,q)=>{const iv=mod(m-r);return C.CHORDS[q].find(x=>mod(C.DEG[x])===iv)||null};
function fx(a,b,count,reach,tech){
  const ki=tsKeyInfo(),ks=keyScale(ki),A=pcSet(a.r,a.q),B=pcSet(b.r,b.q),na=notesIn(a.frets),nb=notesIn(b.frets);
  const fr=[...na,...nb].map(x=>x.f).filter(f=>f>0);let lo=Math.max(0,(fr.length?Math.min(...fr):1)-reach),hi=Math.min(17,(fr.length?Math.max(...fr):4)+reach);if(hi-lo<6)hi=Math.min(17,lo+6);
  const okF=f=>f===0||(f>=lo&&f<=hi);
  const posOf=(m,strs)=>strs.map(s=>({m,s,f:m-T[s]})).filter(p=>p.f>=0&&p.f<=17&&okF(p.f));
  const mel=new Set();for(const s of [1,2,3,4,5])for(let f=0;f<=17;f++)if(okF(f))mel.add(T[s]+f);
  const topA=Math.max(...na.map(n=>n.m)),topB=Math.max(...nb.map(n=>n.m));
  const d=(q,w)=>qIv(q,{'3':['3','♭3','4','2'],'5':['5','♭5','♯5'],'7':['7','♭7','6']}[w]);
  return{ki,ks,A,B,a,b,na,nb,lo,hi,okF,posOf,mel,topA,topB,count,tech,AB:new Set([...A,...B,...ks]),
    a3:d(a.q,'3'),a7:d(a.q,'7'),b3:d(b.q,'3'),b5:d(b.q,'5'),b7:d(b.q,'7'),An:chord(a.r,a.q),Bn:chord(b.r,b.q),
    mA:na.reduce((s,n)=>s+n.f,0)/na.length,mB:nb.reduce((s,n)=>s+n.f,0)/nb.length}}
const inRange=(X,set,lo,hi)=>{const o=[];for(let m=lo;m<=hi;m++)if(set.has(mod(m))&&X.mel.has(m))o.push(m);return o};
/* where the last note may land: always chord tones of B, narrowed by the Land on setting */
function landPcs(X){const mode=($('tsLand')||{}).value||'any',r=X.b.r;
  const pick=mode==='r'?[r]:mode==='3'&&X.b3!=null?[mod(r+X.b3)]:mode==='5'&&X.b5!=null?[mod(r+X.b5)]:mode==='7'&&X.b7!=null?[mod(r+X.b7)]:mode==='top'?[mod(X.topB)]:[...X.B];
  return pick.filter(p=>X.B.has(p)).length?pick.filter(p=>X.B.has(p)):[...X.B]}
function landSet(X,lo,hi){const pcs=new Set(landPcs(X));const mode=($('tsLand')||{}).value||'any';
  if(mode==='top')return[X.topB];let o=inRange(X,pcs,lo??X.topB-7,hi??X.topB+5);if(!o.length)o=inRange(X,pcs,X.topB-12,X.topB+9);if(!o.length)o=inRange(X,X.B,X.topB-12,X.topB+9);return o}
function startSet(X,lo,hi){const sd=$('tsStartDeg').value;
  if(sd!=='auto'){const steps=X.ki.mode==='minor'?scaleTypes.minor:scaleTypes.major,pc=mod(X.ki.key+steps[+sd]);const c=inRange(X,new Set([pc]),X.topA-7,X.topA+7);if(c.length)return c}
  const o=new Set(X.na.filter(n=>n.s>=2).map(n=>n.m));inRange(X,X.A,lo??X.topA-5,hi??X.topA+4).forEach(m=>o.add(m));return[...o]}
function strengthOf(N,feel){return Array.from({length:N},(_,i)=>{const d=N-1-i;if(feel==='sixteenths')return d%4===0?2:d%2===0?1:0;if(feel==='triplet')return d%3===0?2:0;return d%2===0?2:0})}
/* ---------- the line search ---------- */
function searchLines(X,sp){const N=sp.N,W=Object.assign({leap:1,chrom:2.6,repeat:7,maxReps:0,tritone:4.5,arp:false,halfStep:1,maxLeap:9,zig:1,beam:1400},sp.w||{});sp.W=W;
  const lands=sp.lands;if(!lands.length||!sp.starts.length||N<2)return[];const lMin=Math.min(...lands),lMax=Math.max(...lands);
  let beam=sp.starts.map(m=>({l:[m],c:sp.startCost?sp.startCost(m):0,r:0}));
  for(let i=1;i<N;i++){const cand=i===N-1?lands:sp.mid(i),rem=N-1-i,next=[];
    for(const p of beam){const prev=p.l[i-1];
      for(const m of cand){const a=Math.abs(m-prev);if(a>W.maxLeap)continue;let r=p.r;
        if(a===0){if(r>=W.maxReps||!(sp.repeatOK&&sp.repeatOK(i,p.l)))continue;r++}
        if(rem>0){const gap=m<lMin?lMin-m:m>lMax?m-lMax:0;if(gap>rem*5)continue}
        const l=p.l.concat(m),c=p.c+stepCost(X,sp,W,l,i);if(c>(sp.cap||40))continue;next.push({l,c,r})}}
    next.sort((x,y)=>x.c-y.c);beam=prune(next,W.beam)}
  return beam.map(p=>({l:p.l,c:p.c+finCost(X,sp,W,p.l)})).sort((x,y)=>x.c-y.c)}
function prune(arr,k){if(arr.length<=k)return arr;const out=[],per=new Map(),lim=Math.max(8,Math.ceil(k/25));for(const p of arr){const key=p.l.slice(-2).join(',');const n=per.get(key)||0;if(n>=lim)continue;per.set(key,n+1);out.push(p);if(out.length>=k)break}return out}
const known=(X,pc)=>X.ks.has(pc)||X.A.has(pc)||X.B.has(pc);
function stepCost(X,sp,W,l,i){const N=sp.N,m=l[i],p=l[i-1],iv=m-p,a=Math.abs(iv),pc=mod(m);let c=0;
  c+=a===0?W.repeat:a<=2?0:a<=4?.7*W.leap:a===5?1.25*W.leap:a===6?W.tritone:a===7?1.8*W.leap:3.2*W.leap;
  if(i>=2){const q=l[i-2],piv=p-q,pa=Math.abs(piv);
    if(pa>=5&&!(a<=2&&Math.sign(iv)===-Math.sign(piv)))c+=.9*W.leap;
    if(pa>=3&&a>=3&&Math.sign(iv)===Math.sign(piv)){const S=sp.chordAt(i);c+=(W.arp&&S.has(pc)&&S.has(mod(p))&&S.has(mod(q)))?.15:1.5}
    if(m===q&&a>0)c+=W.zig*(i>=3&&p===l[i-3]?2.6:.7)}
  const S=sp.chordAt(i),inC=S.has(pc),inK=known(X,pc),s=sp.strong[i];
  if(s===2)c+=inC?-.55:inK?.8:2.2;else if(s===1)c+=inC?-.2:inK?.2:1.2;else if(!inC&&a>2)c+=1.4;
  if(!inK)c+=W.chrom;
  const ppc=mod(p);if(i-1>0&&!sp.chordAt(i-1).has(ppc)&&a>2)c+=1.7;if(!known(X,ppc)&&a!==1)c+=2.6;
  if(sp.extra)c+=sp.extra(l,i);return c}
function finCost(X,sp,W,l){const N=l.length,L=l[N-1],P=l[N-2],a=Math.abs(L-P);let c=0;const iv=mod(L-X.b.r);
  c+=iv===0?-.7:iv===X.b3?-1.1:iv===X.b7?-.5:iv===X.b5?-.1:.3;
  c+=a===1?-.7*W.halfStep:a===2?-.35:a===0?4:a<=4?.5:1.3;
  if(X.a7!=null&&mod(P-X.a.r)===X.a7&&iv===X.b3&&P>L&&P-L<=2)c-=.9;
  if(iv===0&&L-P===1)c-=.4;
  if(N>=4){const Q=l[N-3];if(Math.min(Q,P)<L&&Math.max(Q,P)>L&&Math.abs(Q-L)<=2&&Math.abs(P-L)<=2)c-=sp.enclosure||.6}
  const span=Math.max(...l)-Math.min(...l);if(span>12)c+=(span-12)*.5;if(span<3&&N>=4)c+=1.5;
  let ch=0;for(let i=2;i<N;i++){const d1=Math.sign(l[i-1]-l[i-2]),d2=Math.sign(l[i]-l[i-1]);if(d1&&d2&&d1!==d2)ch++}const allow=Math.ceil(N/2)+(sp.zigOK?2:0);if(ch>allow)c+=(ch-allow)*.8;
  const cnt=new Map();l.forEach(m=>cnt.set(m,(cnt.get(m)||0)+1));cnt.forEach(k=>{if(k>2)c+=(k-2)*1.1});
  c+=Math.max(0,Math.abs(L-X.topB)-6)*.2;if(L===l[0])c+=N<=5?1.4:.6;if(sp.fin)c+=sp.fin(l);return c}
/* keep every unique fill that is musical enough, best first, with similar ones spread apart */
function curate(res,{key=r=>r.l.join(','),head=r=>r.l,cap=90,margin=6.5}={}){const seen=new Set(),out=[];if(!res.length)return out;const best=res[0].c;
  for(const r of res){const k=key(r);if(seen.has(k))continue;seen.add(k);if(r.c>best+margin&&out.length>=8)break;out.push(r);if(out.length>=cap)break}
  const ord=[],used=new Set();for(let pass=0;pass<5&&ord.length<out.length;pass++){const heads=new Set();for(const r of out){if(used.has(r))continue;const h=head(r).slice(0,2+pass).join(',');if(pass<4&&heads.has(h))continue;heads.add(h);used.add(r);ord.push(r)}}
  return ord}
/* ---------- rhythm: pickups run straight into chord B's downbeat ---------- */
function rhythmFor(N,feel,opt={}){const slot=opt.slot||(feel==='sixteenths'?.25:feel==='triplet'?1/3:.5),k=N-1,gaps=opt.gaps||[];
  let span=0;const offs=[];for(let i=k-1;i>=0;i--){span+=slot*(1+(gaps[i]||0));offs.unshift(span)}
  const L=Math.max(4,4*Math.ceil((span+1)/4));const beats=offs.map(o=>L-o);beats.push(L);
  if(feel==='syncopated')for(let i=0;i<N;i++)beats[i]-=.5;const cnt=beats.map(countOf);
  if(feel==='swing')for(let i=0;i<N;i++){const fr=((beats[i]%1)+1)%1;if(Math.abs(fr-.5)<1e-6)beats[i]+=1/6}
  const durs=beats.map((b,i)=>i<N-1?Math.max(.12,(beats[i+1]-b)*(opt.stacc?.55:.92)):1.6);return{beats,durs,cnt,land:feel==='syncopated'?beats[N-1]:L}}
/* ---------- fingering ---------- */
function placeLine(X,l,opt={}){const strs=opt.strs||[1,2,3,4,5];
  const cands=l.map(m=>{let c=X.posOf(m,strs);if(!c.length)c=strs.map(s=>({m,s,f:m-T[s]})).filter(p=>p.f>=0&&p.f<=17);if(!c.length)c=[0,1,2,3,4,5].map(s=>({m,s,f:m-T[s]})).filter(p=>p.f>=0&&p.f<=17);return c});
  const inA=p=>X.na.some(n=>n.s===p.s&&n.f===p.f),inB=p=>X.nb.some(n=>n.s===p.s&&n.f===p.f);
  let layer=cands[0].map(p=>({c:inA(p)?-1:Math.abs((p.f||X.mA)-X.mA)*.35,b:-1}));const back=[layer];
  for(let i=1;i<l.length;i++){layer=cands[i].map(p=>{let best={c:1e9,b:0};cands[i-1].forEach((q,j)=>{const df=(p.f===0||q.f===0)?0:Math.abs(p.f-q.f),ds=Math.abs(p.s-q.s);
        let c=back[i-1][j].c+df*.45+(df>4?1.6:0)+ds*.35+(ds>1?.6:0);
        if(p.s===q.s&&p.f!==q.f&&df<=(opt.legato?4:2))c-=opt.legato?.7:.25;
        if(opt.slides&&p.s===q.s&&df>=2&&df<=5)c-=.6;
        if(p.s===q.s&&p.f===q.f&&p.m!==q.m)c+=9;if(opt.avoidS!=null&&p.s===opt.avoidS)c+=6;
        if(c<best.c)best={c,b:j}});
      if(i===l.length-1)best.c+=inB(p)?-1.2:Math.abs((p.f||X.mB)-X.mB)*.2;if(p.f>12)best.c+=.2;return best});back.push(layer)}
  let j=back.at(-1).reduce((bi,x,i,arr)=>x.c<arr[bi].c?i:bi,0);const out=[];for(let i=l.length-1;i>=0;i--){out.unshift(cands[i][j]);j=back[i][j].b}return out}
function gesturesFor(pos,R,mode){const g=pos.map(()=>'');let cs=0;const maxRun=mode==='legato'?3:2;
  for(let i=1;i<pos.length;i++){const p=pos[i],q=pos[i-1];if(p.s!==q.s||p.f===q.f){cs=i;continue}const open=p.f===0||q.f===0,df=p.f-q.f,ad=Math.abs(df),gap=R.beats[i]-R.beats[i-1],sl=df>0?'/':'\\';
    const run=i-cs,fz=pos.slice(cs,i+1).map(x=>x.f).filter(f=>f>0),span=fz.length?Math.max(...fz)-Math.min(...fz):0,inHand=span<=(mode==='legato'?4:3)&&run<=maxRun;
    if(mode==='slides'){if(!open&&ad<=7)g[i]=sl;cs=i;continue}
    if(mode==='legato'){if(ad<=4&&inHand)g[i]=df>0?'h':'p';else if(!open&&ad<=7){g[i]=sl;cs=i}else cs=i;continue}
    if(mode==='auto'){if(gap<=.55&&ad<=2&&inHand)g[i]=df>0?'h':'p';else{cs=i;if(!open&&i===pos.length-1&&ad<=2)g[i]=sl}}}
  return g}
/* ---------- naming what each note does ---------- */
function roleOf(X,l,i,ctx={}){const N=l.length,m=l[i],pc=mod(m),prev=l[i-1],next=l[i+1],ch=ctx.chordAt?ctx.chordAt(i):(i===N-1?X.B:X.A),nm2=ctx.nameAt?ctx.nameAt(i):(i===N-1?X.Bn:X.An),rr=ctx.rootAt?ctx.rootAt(i):(i===N-1?X.b.r:X.a.r),qq=ctx.qAt?ctx.qAt(i):(i===N-1?X.b.q:X.a.q);
  const deg=chordDeg(m,rr,qq)||C.degreeName(m-rr);
  if(i===N-1){let s=`Land on the ${chordDeg(m,X.b.r,X.b.q)} of ${X.Bn}`;const a=m-prev;if(Math.abs(a)===1)s+=a>0?' · half-step up into it':' · half-step down into it';else if(Math.abs(a)===2)s+=' · stepwise arrival';
    if(X.a7!=null&&mod(prev-X.a.r)===X.a7&&mod(m-X.b.r)===X.b3&&prev>m)s+=' · guide tone: the 7 of '+X.An+' falls to the 3';if(N>=3){const q=l[N-3];if(Math.min(q,prev)<m&&Math.max(q,prev)>m&&Math.abs(q-m)<=2&&Math.abs(prev-m)<=2)s+=' · enclosure (above, below, land)'}return s}
  if(i===0)return `Start on the ${chordDeg(m,X.a.r,X.a.q)||deg} of ${X.An}`+(X.na.some(n=>n.m===m)?' (in grip A)':'');
  if(ch.has(pc))return `The ${deg} of ${nm2}`+(ctx.tag?` · ${ctx.tag}`:'');
  if(!known(X,pc))return next!==undefined&&Math.abs(next-m)===1?'Chromatic note, resolving a half-step':'Chromatic passing note';
  if(prev!==undefined&&next!==undefined&&prev===next)return'Neighbor note (steps away and back)';
  if(prev!==undefined&&next!==undefined&&Math.sign(m-prev)===Math.sign(next-m)&&Math.abs(m-prev)<=2&&Math.abs(next-m)<=2)return'Passing note (scale step)';
  return`Scale tone (${C.degreeName(m-X.ki.key)} of the key)`}
/* ---------- building events from a single line ---------- */
function realizeLine(X,l,R,opt={}){const pos=opt.pos||placeLine(X,l,opt);const g=opt.g||gesturesFor(pos,R,opt.gest||'auto');
  return l.map((m,i)=>{const n={m,s:pos[i].s,f:pos[i].f};if(g[i]){n.g=g[i];if(g[i]==='/'||g[i]==='\\')n.from=l[i-1]}
    const ev={notes:[n],purpose:opt.roles?opt.roles[i]:roleOf(X,l,i,opt.ctx),gesture:'',beat:R.beats[i],duration:R.durs[i],v2:true,land:R.land};
    if(opt.bass&&opt.bass[i]!=null){const bm=opt.bass[i],ref=n.f||(i>0&&pos[i-1].f)||(i===l.length-1?X.mB:X.mA);let best=null;for(const s of [0,1,2]){if(s>=n.s)break;const f=bm-T[s];if(f<0||f>17||(f>0&&n.f>0&&Math.abs(f-n.f)>4))continue;const c=Math.abs((f||ref)-ref)+(f===0?-.5:0);if(!best||c<best.c)best={s,f,c}}if(best&&best.c<=5){ev.notes.unshift({m:bm,s:best.s,f:best.f});ev.purpose+=' · thumb plays '+nm(bm)}}
    return ev})}
function addBends(X,l,pos,g,max=2){let n=0;for(let i=l.length-1;i>=1&&n<max;i--){const up=l[i]-l[i-1];if((up===1||up===2)&&pos[i-1].s>=3&&pos[i-1].f>=2&&!g[i]&&!g[i-1]){pos[i]={m:l[i],s:pos[i-1].s,f:pos[i-1].f};g[i]='b'+up;
      if(i+1<l.length&&l[i+1]===l[i-1]&&!g[i+1]){pos[i+1]={m:l[i+1],s:pos[i].s,f:pos[i].f};g[i+1]='r'+up}n++;i--}}}
/* ---------- monophonic techniques ---------- */
function lineSpec(X,tech,N,feel){const lowR=Math.min(X.topA,X.topB)-9,hiR=Math.max(X.topA,X.topB)+5,base=inRange(X,X.AB,lowR,hiR),chrom=inRange(X,new Set([...Array(12).keys()]),lowR,hiR);
  const sp={N,strong:strengthOf(N,feel),starts:startSet(X),lands:landSet(X),mid:()=>base,chordAt:i=>i===N-1?X.B:X.A,w:{}};
  const mode=$('tsMotion').value;if(mode==='smooth')sp.w.leap=1.7;if(mode==='bold')sp.w.leap=.55;
  const nChrom=l=>l.slice(1,-1).filter(m=>!known(X,mod(m))).length;
  if(tech==='chromatic'){sp.mid=()=>chrom;sp.w.chrom=.45;sp.w.halfStep=2.2;sp.enclosure=1.4;sp.fin=l=>{const k=nChrom(l);return k===0?3.5:k>Math.ceil(N/2)?1.2*(k-Math.ceil(N/2)):-.4*Math.min(k,2)}}
  if(tech==='legato'){sp.w.leap=(sp.w.leap||1)*1.5}
  if(tech==='slides'){sp.w.leap=(sp.w.leap||1)*.8}
  if(tech==='bends'){sp.starts=startSet(X,X.topA-3,X.topA+5);sp.fin=l=>{let k=0;for(let i=1;i<l.length;i++){const u=l[i]-l[i-1];if((u===1||u===2)&&l[i-1]>=57)k++}return k===0?4:k===1?0:-.5}}
  if(tech==='arpeggio'){const split=Math.max(1,Math.ceil(N*.55));sp.chordAt=i=>i<split?X.A:X.B;sp.mid=i=>inRange(X,sp.chordAt(i),lowR-3,hiR+2);Object.assign(sp.w,{arp:true,leap:.5,maxLeap:9,zig:1.2})}
  if(tech==='embellish'){const lowN=new Set([...X.A].map(p=>mod(p-1)));sp.mid=()=>inRange(X,new Set([...X.AB,...lowN]),lowR,hiR);sp.w.zig=.15;sp.w.chrom=1.2;sp.zigOK=true;
    sp.extra=(l,i)=>i>=2&&l[i]===l[i-2]&&Math.abs(l[i-1]-l[i])<=2&&l[i]!==l[i-1]?-.6:0}
  if(tech==='diminished'){const D=new Set([0,3,6,9].map(k=>mod(X.b.r-1+k)));sp.chordAt=i=>i===0?X.A:i===N-1?X.B:D;sp.mid=()=>inRange(X,new Set([...D,...X.ks]),lowR,hiR);Object.assign(sp.w,{tritone:1.2,arp:true,halfStep:2});
    const Dx=[...D].filter(p=>!X.ks.has(p));sp.fin=l=>{const mid=l.slice(1,-1);const k=mid.filter(m=>D.has(mod(m))).length;return(k<Math.ceil(mid.length/2)?2.5*(Math.ceil(mid.length/2)-k):0)+(Dx.length&&!mid.some(m=>Dx.includes(mod(m)))?4:0)}}
  if(tech==='secondary'){const V=new Set((X.sub?[1,5,8,11]:[7,11,2,5]).map(k=>mod(X.b.r+k))),Vx=[...V].filter(p=>!X.ks.has(p)&&!X.A.has(p));sp.chordAt=i=>i===0?X.A:i===N-1?X.B:V;sp.mid=()=>inRange(X,new Set([...V,...X.ks]),lowR,hiR);Object.assign(sp.w,{arp:true,chrom:1.2});
    sp.fin=l=>{const P=l[l.length-2],L=l[l.length-1];let c=0;if(mod(P)===mod(X.b.r-1)&&mod(L)===X.b.r&&L>P)c-=1.2;if(mod(P)===mod(X.b.r+5)&&X.b3!=null&&mod(L-X.b.r)===X.b3&&P>L)c-=1.2;const mid=l.slice(1,-1),k=mid.filter(m=>V.has(mod(m))).length;return c+(k<Math.ceil(mid.length/2)?2*(Math.ceil(mid.length/2)-k):0)+(Vx.length&&!mid.some(m=>Vx.includes(mod(m)))?4:0)}}
  if(tech==='jz'){sp.mid=()=>chrom;Object.assign(sp.w,{chrom:.8,arp:true,halfStep:1.6});sp.enclosure=1.8;sp.fin=l=>nChrom(l)===0&&N>=4?1.5:0;const m=($('tsLand')||{}).value||'any';if(m==='any'){const g=new Set([X.b3,X.b7].filter(x=>x!=null).map(x=>mod(X.b.r+x)));const l2=inRange(X,g,X.topB-7,X.topB+5);if(l2.length)sp.lands=l2}}
  if(tech==='bl'){const K=X.ki.key,pent=new Set([0,3,5,7,10].map(x=>mod(K+x))),blue=mod(K+6);sp.mid=()=>inRange(X,new Set([...pent,blue]),lowR,hiR+3);
    sp.starts=inRange(X,new Set([mod(K+7),K,mod(K+10)]),X.topA,X.topA+7);if(!sp.starts.length)sp.starts=startSet(X);sp.chordAt=i=>i===N-1?X.B:pent;
    Object.assign(sp.w,{maxReps:1,chrom:.9});sp.repeatOK=i=>i===1&&N>=5;sp.fin=l=>{const k=Math.ceil(l.length*.6);return l[Math.min(k,l.length-2)]>l[0]?1.5:-.4}}
  if(tech==='fs')sp.w.leap=(sp.w.leap||1)*1.1;
  return sp}
function genLine(X,tech,N,feel){const sp=lineSpec(X,tech,N,feel);const res=curate(searchLines(X,sp));
  const gest=tech==='legato'?'legato':tech==='slides'?'slides':tech==='bends'?'none':'auto';
  return res.map(r=>({kind:'line',l:r.l,c:r.c,build:(R)=>{const opt={gest,legato:tech==='legato'||tech==='fs',slides:tech==='slides'};
    if(tech==='diminished'||tech==='secondary'){const vr=mod(X.b.r+(X.sub?1:7)),nmX=tech==='diminished'?`${roots[mod(X.b.r-1)]}°7`:chord(vr,'7');opt.ctx={chordAt:sp.chordAt,nameAt:i=>i===0?X.An:i===N-1?X.Bn:nmX,rootAt:i=>i===0?X.a.r:i===N-1?X.b.r:tech==='diminished'?mod(X.b.r-1):vr,qAt:i=>i===0?X.a.q:i===N-1?X.b.q:tech==='diminished'?'dim7':'7',tag:tech==='diminished'?'passing diminished':X.sub?'tritone sub for the 5 of '+roots[X.b.r]:'5 of '+roots[X.b.r]}}
    if(tech==='arpeggio')opt.ctx={chordAt:sp.chordAt,nameAt:i=>sp.chordAt(i)===X.A?X.An:X.Bn,rootAt:i=>sp.chordAt(i)===X.A?X.a.r:X.b.r,qAt:i=>sp.chordAt(i)===X.A?X.a.q:X.b.q,tag:'arpeggio'};
    if(tech==='bends'||tech==='bl'){const pos=placeLine(X,r.l,opt),g=r.l.map(()=>'');addBends(X,r.l,pos,g,tech==='bl'?1:2);const g2=gesturesFor(pos,R,'auto');g2.forEach((x,i)=>{if(!g[i]&&x&&!(g[i-1]||'').startsWith('b'))g[i]=x});opt.pos=pos;opt.g=g}
    if(tech==='fs'){opt.bass=r.l.map((_,i)=>i===0?Math.min(...X.na.map(n=>n.m)):i===r.l.length-1?Math.min(...X.nb.map(n=>n.m)):(R.beats[i]%2===0&&i>0)?(()=>{const lowA=Math.min(...X.na.map(n=>n.m));return lowA+(mod(X.a.r+7-lowA)>6?mod(X.a.r+7-lowA)-12:mod(X.a.r+7-lowA))})():null);opt.strs=[2,3,4,5]}
    let evs=realizeLine(X,r.l,R,opt);if(tech==='bends'||tech==='bl')evs.forEach((e,i)=>{const n=e.notes[0];if(n.g&&n.g[0]==='b')e.purpose+=` · bend up ${n.g.slice(1)==='1'?'a half':'a whole'} step from fret ${n.f}`;if(n.g&&n.g[0]==='r')e.purpose+=' · release the bend back down'});
    return evs}}))}
/* pedal tone: a fixed note alternates with a moving line */
function genPedal(X,N,feel){const out=[];const common=[...X.A].filter(p=>X.B.has(p));const pcs=common.length?common:[X.a.r,mod(X.a.r+7)];
  const ref=($('tsLand')||{}).value==='top'?X.topB:X.topA;let pedals=[];const addP=ps=>ps.forEach(pc=>inRange(X,new Set([pc]),ref-12,ref-3).forEach(m=>{if(!pedals.includes(m))pedals.push(m)}));addP(pcs);if(pedals.length<2)addP([X.a.r,mod(X.a.r+7)]);pedals.sort((x,y)=>Math.abs(x-ref+7)-Math.abs(y-ref+7));
  const nm2=Math.ceil(N/2);for(const P of pedals.slice(0,6)){const sp=lineSpec(X,'voice',nm2,'straight');sp.strong=sp.strong.map(()=>2);const ok=m=>m-P>=3&&m-P<=12;sp.starts=inRange(X,X.A,P+3,P+12);sp.lands=landSet(X,P+3,P+12).filter(ok);const base=inRange(X,X.AB,P+2,P+14);sp.mid=()=>base;
    for(const r of searchLines(X,sp).slice(0,40)){const l=[];let k=r.l.length-1;for(let i=N-1;i>=0;i--){if((N-1-i)%2===0)l.unshift(r.l[k--]);else l.unshift(P)}if(k!==-1)continue;out.push({l,c:r.c,P})}}
  out.sort((x,y)=>x.c-y.c);return curate(out,{cap:80}).map(r=>({kind:'line',l:r.l,c:r.c,build:R=>{const isP=r.l.map((m,i)=>(r.l.length-1-i)%2!==0);const melL=r.l.filter((_,i)=>!isP[i]);
      const pp=placeLine(X,[r.P],{strs:[1,2,3,4,5]})[0];const mp=placeLine(X,melL,{avoidS:pp.s});let k=0;const pos=r.l.map((m,i)=>isP[i]?pp:mp[k++]);
      const roles=r.l.map((m,i)=>isP[i]?`Pedal tone ${nm(m)}: the ${chordDeg(m,X.a.r,X.a.q)||C.degreeName(m-X.a.r)} of ${X.An}, held as a drone`:roleOf(X,r.l,i));return realizeLine(X,r.l,R,{pos,g:pos.map(()=>''),roles})}}))}
/* rhythmic motif: one short cell, sequenced through the key */
function genMotif(X,N){const sc=[...X.ks].sort((a,b)=>a-b),scaleNotes=[];for(let m=X.topA-14;m<=X.topA+10;m++)if(X.ks.has(mod(m))&&X.mel.has(m))scaleNotes.push(m);
  const cells=[[0,1],[0,-1],[0,2],[0,-2],[0,1,2],[0,-1,-2],[0,2,1],[0,-1,1],[0,1,-1],[0,-2,-1],[0,2,-1]],out=[];const lands=new Set(landSet(X));
  for(const cell of cells)for(const stp of [1,-1,2,-2])for(const st of startSet(X)){let i0=scaleNotes.indexOf(st);if(i0<0)continue;const l=[];let base=i0,ok=true;
      while(l.length<N-1){for(const o of cell){if(l.length>=N-1)break;const j=base+o;if(j<0||j>=scaleNotes.length){ok=false;break}l.push(scaleNotes[j])}if(!ok)break;base+=stp}
      if(!ok)continue;const last=l[l.length-1];const L=[...lands].filter(m=>Math.abs(m-last)<=2&&m!==last).sort((x,y)=>Math.abs(x-last)-Math.abs(y-last))[0];if(L==null)continue;l.push(L);
      let rep=0;for(let i=1;i<l.length;i++)if(l[i]===l[i-1])rep++;if(rep>0)continue;const span=Math.max(...l)-Math.min(...l);if(span>14)continue;
      out.push({l,c:span*.15+rep*3.5+(Math.abs(L-X.topB)>6?1:0)+(Math.abs(stp)===2?.4:0),cell:cell.length,stp})}
  out.sort((x,y)=>x.c-y.c);return curate(out,{cap:80,margin:9}).map(r=>({kind:'line',l:r.l,c:r.c,rhythm:{gaps:r.l.slice(0,-1).map((_,i)=>(i+1)%r.cell===0&&i<r.l.length-2?1:0)},build:R=>realizeLine(X,r.l,R,{gest:'auto',roles:r.l.map((m,i)=>i===r.l.length-1?roleOf(X,r.l,i):i%r.cell===0?`Motif cell ${Math.floor(i/r.cell)+1} · sequenced ${r.stp>0?'up':'down'} ${Math.abs(r.stp)} scale step${Math.abs(r.stp)>1?'s':''}`:'Motif note')})}))}
/* folk bass walk: the bass walks from A's root to B's root */
function genWalk(X,N){const lowA=Math.min(...X.na.map(n=>n.m));const s=mod(lowA)===X.a.r?lowA:(()=>{let b=null;for(let m=40;m<=52;m++)if(mod(m)===X.a.r){b=m;break}return b})();
  const lm=($('tsLand')||{}).value||'any',lp=lm==='top'||lm==='any'?[X.b.r]:landPcs(X),lands=[];for(let m=40;m<=55;m++)if(lp.includes(mod(m)))lands.push(m);const pool=[];for(let m=40;m<=57;m++)pool.push(m);
  const sp={N,strong:strengthOf(N,'straight').map((x,i)=>i===0||i===N-1?2:x),starts:[s],lands,mid:()=>pool.filter(m=>X.ks.has(mod(m))||lands.some(L=>Math.abs(L-m)===1)),chordAt:i=>i===N-1?X.B:X.A,w:{leap:1.6,chrom:1.4,halfStep:1.6}};
  const res=curate(searchLines(X,sp).filter(r=>r.l.every((m,i)=>i===0||Math.abs(m-r.l[i-1])<=5)));
  return res.map(r=>({kind:'line',l:r.l,c:r.c,rhythm:{slot:N<=5?1:.5},build:R=>{const pos=placeLine(X,r.l,{strs:[0,1,2]});return realizeLine(X,r.l,R,{pos,g:gesturesFor(pos,R,'auto'),roles:r.l.map((m,i)=>i===0?'Root of '+X.An+' in the bass':i===r.l.length-1?`The ${chordDeg(m,X.b.r,X.b.q)} of ${X.Bn} in the bass: arrival`:!X.ks.has(mod(m))?'Chromatic approach into '+roots[X.b.r]:X.A.has(mod(m))?`The ${chordDeg(m,X.a.r,X.a.q)} of ${X.An}, walking`:'Walking scale step')})}}))}
/* ---------- double-stops ---------- */
const DY={double:{ivs:[3,4],gap:1,name:'3rds'},sixths:{ivs:[8,9],gap:2,name:'6ths'},fourths:{ivs:[5,3,4],gap:1,name:'4ths'},octaves:{ivs:[12],gap:2,name:'octaves'},ct:{ivs:[8,9],gap:2,name:'6ths'}};
function lowerFor(X,m,ivs,i,N,strict){const S=i===N-1?X.B:null;const opts=ivs.map((d,k)=>({x:m-d,k})).filter(o=>S?S.has(mod(o.x)):X.ks.has(mod(o.x))||X.A.has(mod(o.x)));
  if(S&&!opts.length){for(let d=3;d<=9;d++)if(S.has(mod(m-d)))return m-d;return null}
  const sc=o=>(strict?o.k*1.2:0)-(X.A.has(mod(o.x))?.6:0)-(X.ks.has(mod(o.x))?.3:0);return opts.sort((a,b)=>sc(a)-sc(b))[0]?.x??null}
function placeDyads(X,pairs,gap){const cands=pairs.map(([lo,hi])=>{const o=[];for(let s=5;s>=gap;s--){const s2=s-gap,f1=hi-T[s],f2=lo-T[s2];if(f1<0||f2<0||f1>17||f2>17)continue;if(!X.okF(f1)&&f1>0||!X.okF(f2)&&f2>0)continue;if(f1>0&&f2>0&&Math.abs(f1-f2)>4)continue;o.push({s,s2,f1,f2,c:(f1+f2)/2})}
    if(!o.length)for(let s=5;s>=1;s--)for(const gg of [1,2,3]){const s2=s-gg;if(s2<0)continue;const f1=hi-T[s],f2=lo-T[s2];if(f1<0||f2<0||f1>17||f2>17||(f1>0&&f2>0&&Math.abs(f1-f2)>4))continue;o.push({s,s2,f1,f2,c:(f1+f2)/2+2})}return o});
  if(cands.some(c=>!c.length))return null;let layer=cands[0].map(p=>({c:Math.abs(p.c-X.mA)*.35,b:-1}));const back=[layer];
  for(let i=1;i<cands.length;i++){layer=cands[i].map(p=>{let best={c:1e9,b:0};cands[i-1].forEach((q,j)=>{const c=back[i-1][j].c+Math.abs(p.c-q.c)*.5+Math.abs(p.s-q.s)*.4+(p.s===q.s&&Math.abs(p.f1-q.f1)<=3?-.3:0);if(c<best.c)best={c,b:j}});return best});back.push(layer)}
  let j=back.at(-1).reduce((bi,x,i,arr)=>x.c<arr[bi].c?i:bi,0);const out=[];for(let i=cands.length-1;i>=0;i--){out.unshift(cands[i][j]);j=back[i][j].b}return out}
function genDyads(X,tech,N,feel){const D=DY[tech];const sp=lineSpec(X,'voice',N,feel);const up=D.ivs[0]>=8?3:0;sp.starts=startSet(X,X.topA-3+up,X.topA+5+up);sp.lands=landSet(X,X.topB-4,X.topB+7);sp.mid=()=>inRange(X,X.AB,Math.min(X.topA,X.topB)-4,Math.max(X.topA,X.topB)+8);
  const out=[];for(const r of searchLines(X,sp)){const lows=r.l.map((m,i)=>lowerFor(X,m,D.ivs,i,N,tech==='fourths'));if(lows.some(x=>x==null))continue;if(lows.some((x,i)=>i>0&&x===lows[i-1]&&r.l[i]===r.l[i-1]))continue;out.push({l:r.l,lows,c:r.c})}
  return curate(out,{key:r=>r.l.join(',')+'|'+r.lows.join(',')}).map(r=>({kind:'dyad',l:r.l,c:r.c,build:R=>{const pairs=r.l.map((m,i)=>[r.lows[i],m]);const pl=placeDyads(X,pairs,D.gap);if(!pl)return null;
      return pairs.map(([lo,hi],i)=>{const p=pl[i],q=pl[i-1];const slide=q&&p.s===q.s&&p.s2===q.s2&&p.f1!==q.f1&&p.f1-q.f1===p.f2-q.f2&&Math.min(p.f1,p.f2,q.f1,q.f2)>0&&Math.abs(p.f1-q.f1)<=3&&(tech==='ct'||tech==='sixths'||tech==='octaves'||i===N-1);
        const notes=[{m:lo,s:p.s2,f:p.f2},{m:hi,s:p.s,f:p.f1}];if(slide)notes.forEach((n,k)=>{n.g=p.f1>q.f1?'/':'\\';n.from=k?r.l[i-1]:r.lows[i-1]});
        if(tech==='ct'&&(i===0||i===N-1||R.beats[i]%1===0)){const bassM=i===N-1?Math.min(...X.nb.map(n=>n.m)):i===0?Math.min(...X.na.map(n=>n.m)):(()=>{const b0=Math.min(...X.na.map(n=>n.m));return b0+mod(X.a.r+7-b0)-(mod(X.a.r+7-b0)>5?12:0)})();for(const s of [0,1]){if(s>=p.s2)break;const f=bassM-T[s],fz=[f,p.f1,p.f2].filter(x=>x>0);if(f>=0&&f<=17&&(!fz.length||Math.max(...fz)-Math.min(...fz)<=4)){notes.unshift({m:bassM,s,f});break}}}
        const iv=hi-lo,ivn=iv===3||iv===4?'3rd':iv===8||iv===9?'6th':iv===5?'4th':iv===12?'octave':iv+' semitones';const chT=i===N-1?X.Bn:X.An,chS=i===N-1?X.B:X.A;
        return{notes,purpose:(i===N-1?`Land on ${X.Bn}: both notes are its chord tones`:chS.has(mod(hi))&&chS.has(mod(lo))?`${chT} chord tones a ${ivn} apart`:`Diatonic ${ivn} double-stop, moving through the key`)+(slide?' · slide both fingers':'')+(notes.length>2?' · thumb on the bass':''),gesture:'',beat:R.beats[i],duration:R.durs[i],v2:true,land:R.land}})}}))}
/* moving-voice double-stops: one finger holds while the other hammers, pulls or slides (Hendrix, Mayer, Sharkey) */
function genMoving(X,tech,N){const pent=new Set((isMinor(X.a.q)?[0,3,5,7,10]:[0,2,4,7,9]).map(x=>mod(X.a.r+x)));const voc=tech==='ns'?new Set([...pent,...X.A,...X.B]):X.AB;
  const lo=Math.min(X.topA,X.topB)-7,hi=Math.max(X.topA,X.topB)+7,notes=inRange(X,voc,lo,hi);const good=new Set([3,4,5,7,8,9]);
  const starts=[];const a3=X.a3!=null?mod(X.a.r+X.a3):null;
  for(const h of notes)for(const l of notes){const iv=h-l;if(!good.has(iv)||!X.A.has(mod(h)))continue;if(X.A.has(mod(l))&&Math.abs(h-X.topA)<=7)starts.push([l,h,0]);
    if(a3!=null&&mod(l)===a3){for(const d of [1,2]){const sus=l-d;if(voc.has(mod(sus))&&good.has(h-sus))starts.push([sus,h,1])}}}
  const B=X.B,lp=new Set(landPcs(X)),topX=($('tsLand')||{}).value==='top'&&notes.includes(X.topB);let beam=starts.map(([l,h,sus])=>({p:[[l,h]],mv:[''],c:(sus?-.6:0)+Math.abs(h-X.topA)*.22,sus}));
  for(let i=1;i<N;i++){const next=[];for(const st of beam){const [l,h]=st.p[i-1];const moves=[];
      for(const d of [-2,-1,1,2]){if(notes.includes(l+d)&&good.has(h-l-d))moves.push([[l+d,h],'L'+(d>0?'h':'p')]);if(notes.includes(h+d)&&good.has(h+d-l))moves.push([[l,h+d],'H'+(d>0?'h':'p')])}
      for(const d of [-3,-2,-1,1,2,3]){const nl=stepDia(X,voc,l,d),nh=stepDia(X,voc,h,d);if(nl!=null&&nh!=null&&good.has(nh-nl))moves.push([[nl,nh],'S'])}
      for(const [pr,kind] of moves){const [nl,nh]=pr;if(i===1&&st.sus&&!(kind==='Lh'&&mod(nl)===a3))continue;if(i===N-1&&!(B.has(mod(nl))&&B.has(mod(nh))&&(topX?nh===X.topB:lp.has(mod(nh)))))continue;
        let c=st.c;if(st.mv[i-1]===kind&&kind!=='S')c+=.5;if(kind==='S'&&st.mv[i-1]==='S')c+=.3;
        const S=i===N-1?B:X.A;c+=(S.has(mod(nh))?-.3:.3)+(S.has(mod(nl))?-.2:.2);if(st.p.some(q=>q[0]===nl&&q[1]===nh))c+=1.2;if(i===N-1&&kind==='S')c-=.4;
        if(i===N-1)c+=Math.abs(nh-X.topB)>7?1:0;next.push({p:st.p.concat([pr]),mv:st.mv.concat(kind),c,sus:st.sus})}}
    next.sort((x,y)=>x.c-y.c);beam=next.slice(0,900)}
  const res=curate(beam.map(b=>({...b,l:b.p.map(x=>x[1])})),{key:r=>r.p.map(x=>x.join('-')).join(',')});
  return res.map(r=>({kind:'dyad',l:r.l,c:r.c,build:R=>{const pairs=r.p.map(([l,h])=>[l,h]);const pl=placeDyads(X,pairs,1)||placeDyads(X,pairs,2);if(!pl)return null;
      return pairs.map(([lo,hi],i)=>{const p=pl[i],q=pl[i-1],mvk=r.mv[i];const notes=[{m:lo,s:p.s2,f:p.f2},{m:hi,s:p.s,f:p.f1}];let why='';
        if(i===0)why=r.sus?`${X.An} double-stop with a suspended note underneath`:`${X.An} double-stop`;
        else if(mvk[0]==='L'||mvk[0]==='H'){const mover=mvk[0]==='L'?0:1,held=1-mover;const qn=q&&(mover?q.s:q.s2)===(mover?p.s:p.s2);const hs=held?p.s:p.s2,hf=held?p.f1:p.f2,qs=held?q.s:q.s2,qf=held?q.f1:q.f2;if(q&&hs===qs&&hf===qf)notes[held].hold=true;if(qn)notes[mover].g=mvk[1];why=`${mvk[0]==='L'?'Lower':'Upper'} voice ${mvk[1]==='h'?'hammers up':'pulls off'} while the other holds`+(i===1&&r.sus&&mvk==='Lh'?' (sus → 3, the classic)':'')}
        let slid=false;if(!(mvk[0]==='L'||mvk[0]==='H')&&i>0){const same=q&&p.s===q.s&&p.s2===q.s2&&p.f1-q.f1===p.f2-q.f2&&Math.min(p.f1,p.f2,q.f1,q.f2)>0;slid=!!same;if(same)notes.forEach((n,k)=>{n.g=p.f1>q.f1?'/':'\\';n.from=k?pairs[i-1][1]:pairs[i-1][0]});why=same?'Slide the whole shape':'Shift the shape'}
        if(i===N-1)why=`Land on ${X.Bn}: both notes are its chord tones`+(slid?' (slid into)':mvk[0]==='L'||mvk[0]==='H'?` (${mvk[1]==='h'?'hammered':'pulled'} into)`:'');
        return{notes,purpose:why,gesture:'',beat:R.beats[i],duration:R.durs[i],v2:true,land:R.land}})}}))}
function stepDia(X,voc,m,d){if(Math.abs(d)<=2){const t=m+d;return voc.has(mod(t))?t:null}const dir=Math.sign(d);let t=m,k=0;while(k<Math.abs(d)-1){t+=dir;if(voc.has(mod(t)))k++;if(Math.abs(t-m)>7)return null}t+=dir;while(!voc.has(mod(t))&&Math.abs(t-m)<8)t+=dir;return voc.has(mod(t))?t:null}
/* ---------- triads ---------- */
function genTriads(X,N){const shapes=[];const tri=(r,q)=>triadPcs(r,q);const scale=X.ki.mode==='minor'?scaleTypes.minor:scaleTypes.major;
  const chords=[{r:X.a.r,q:X.a.q,pcs:tri(X.a.r,X.a.q),name:X.An,role:'A'},{r:X.b.r,q:X.b.q,pcs:tri(X.b.r,X.b.q),name:X.Bn,role:'B'}];
  // upper-structure triads of chord B (3-5-7, 5-7-9...): how players land on a 7 or a 9 with three notes
  {const stack=[['1'],['3','♭3','2','4'],['5','♭5','♯5'],['7','♭7','6'],['9','♭9','♯9'],['11','♯11'],['13','♭13']].map(g=>g.find(d=>C.CHORDS[X.b.q].includes(d))).filter(Boolean);
   for(let k=1;k+2<stack.length;k++){const ds=stack.slice(k,k+3),ps=ds.map(d=>mod(X.b.r+C.DEG[d])),t3=mod(ps[1]-ps[0]),t5=mod(ps[2]-ps[0]);if(!(t3===3||t3===4)||!(t5>=6&&t5<=8))continue;
     const q=t3===4?(t5===8?'aug':'maj'):(t5===6?'m7b5':'min'),nm2=roots[ps[0]]+(q==='min'?'m':q==='m7b5'?'°':q==='aug'?'+':'');chords.push({r:ps[0],q,pcs:new Set(ps),name:`${nm2} (the ${ds.join('-')} of ${X.Bn})`,role:'B'})}}
  for(let k=0;k<7;k++){const r=mod(X.ki.key+scale[k]),t=mod(X.ki.key+scale[(k+2)%7]),f=mod(X.ki.key+scale[(k+4)%7]);const q=mod(t-r)===4?(mod(f-r)===7?'maj':'aug'):mod(f-r)===6?'m7b5':'min';if(q==='aug')continue;
    const pcs=new Set([r,t,f]);if(chords.some(c=>[...c.pcs].every(p=>pcs.has(p))))continue;chords.push({r,q,pcs,name:chord(r,q==='m7b5'?'m7b5':q).replace('m7♭5','°'),role:'P'})}
  for(const set of [[3,4,5],[2,3,4],[1,2,3]])for(const ch of chords){const opts=set.map(s=>{const o=[];for(let f=0;f<=17;f++)if(X.okF(f)&&ch.pcs.has(mod(T[s]+f)))o.push(f);return o});
    for(const f0 of opts[0])for(const f1 of opts[1])for(const f2 of opts[2]){const fs=[f0,f1,f2],ms=set.map((s,k)=>T[s]+fs[k]),pc=new Set(ms.map(x=>mod(x)));if(pc.size<3||!(ms[0]<ms[1]&&ms[1]<ms[2]))continue;const fz=fs.filter(f=>f>0);if(fz.length&&Math.max(...fz)-Math.min(...fz)>4)continue;
      shapes.push({ch,set,notes:set.map((s,k)=>({m:T[s]+fs[k],s,f:fs[k]})),top:T[set[2]]+fs[2],avg:fs.reduce((a,b)=>a+b,0)/3,key:set.map((s,k)=>T[s]+fs[k]).join('.')})}}
  const lp=new Set(landPcs(X)),topM=($('tsLand')||{}).value==='top';const A=shapes.filter(s=>s.ch.role==='A'),Bx=shapes.filter(s=>s.ch.role==='B'&&(topM?s.top===X.topB:lp.has(mod(s.top)))),Bp=shapes.filter(s=>s.ch.role==='B'&&lp.has(mod(s.top))),Bany=shapes.filter(s=>s.ch.role==='B');
  const mv=(x,y)=>x.notes.reduce((s,n,k)=>s+Math.abs(n.m-y.notes[k].m),0)+(x.set[0]!==y.set[0]?2:0);
  shapes.forEach((x,i)=>x.i=i);const nb=shapes.map(pr=>shapes.filter(s=>s.key!==pr.key&&Math.abs(s.set[0]-pr.set[0])<=1&&Math.abs(s.top-pr.top)<=7&&mv(pr,s)<=14).map(s=>({s,d:mv(pr,s)})));
  const st=strengthOf(N,'straight'),BW=N>=8?500:900;
  const run=ends=>{const endSet=new Set(ends.map(x=>x.i));let beam=A.map(s=>({p:[s],c:Math.abs(s.top-X.topA)*.25}));
  for(let i=1;i<N;i++){const last=i===N-1,next=[];
    for(const b of beam){const pr=b.p[i-1];for(const {s,d} of nb[pr.i]){if(last?!endSet.has(s.i):(s.ch.role==='B'&&i<N-2))continue;const tl=Math.abs(s.top-pr.top);
        let c=b.c+d*.25+(tl>4?1.2:0)+(tl===0?.6:0)+(s.ch.role==='P'&&st[i]===2?1.4:0)+(s.ch.role==='P'?.3:0)+(b.p.some(x=>x.key===s.key)?1.5:0);
        if(N-1-i<=2&&!last){let best=99;for(const e of ends){const dd=Math.abs(e.top-s.top);if(dd<best)best=dd}c+=Math.max(0,best-3*(N-1-i))*.6}
        next.push({p:b.p.concat(s),c})}}
    next.sort((x,y)=>x.c-y.c);beam=next.slice(0,BW)}return beam};
  let beam=[];for(const e of [Bx,Bp,Bany]){if(!e.length)continue;beam=run(e);if(beam.length)break}
const inv=s=>{const bass=s.notes[0].m,iv=mod(bass-s.ch.r);return iv===0?'root position':(iv===3||iv===4)?'1st inversion':'2nd inversion'};
  return curate(beam.map(b=>({...b,l:b.p.map(s=>s.top)})),{key:r=>r.p.map(s=>s.key).join(',')}).map(r=>({kind:'triad',l:r.l,c:r.c,build:R=>r.p.map((s,i)=>({notes:s.notes.map(n=>({...n})),purpose:`${s.ch.name} triad, ${inv(s)}`+(s.ch.role==='P'?' · passing chord from the key':'')+(i===N-1?' · arrival on chord B':''),gesture:'',beat:R.beats[i],duration:R.durs[i],v2:true,land:R.land}))}))}
/* ---------- the catalogue ---------- */
function buildFills(a,b,tech,N,reach,feel){const X=fx(a,b,N,reach,tech);N=Math.max(2,N);X.sub=tech==='secondary'&&mod(a.r-b.r)===7&&['7','9','13','7b9','7#9','7sus4','maj','5'].includes(a.q);
  const lineTechs=['voice','chromatic','legato','slides','bends','arpeggio','embellish','diminished','secondary','jz','bl','fs'];
  let list=[],fl=feel;if(feel==='straight'){if(tech==='jz')fl='swing';if(tech==='bl')fl='triplet';if(tech==='ns')fl='sixteenths'}
  if(lineTechs.includes(tech))list=genLine(X,tech,N,fl==='swing'?'straight':fl);
  else if(tech==='pedal')list=genPedal(X,N,fl);else if(tech==='rhythm')list=genMotif(X,N);else if(tech==='wk')list=genWalk(X,N);
  else if(DY[tech])list=genDyads(X,tech,N,fl);else if(tech==='movingds'||tech==='ns')list=genMoving(X,tech,N);else if(tech==='triads')list=genTriads(X,N);
  const sig={bends:e=>e.some(x=>x.notes.some(n=>(n.g||'')[0]==='b')),legato:e=>e.filter(x=>x.notes.some(n=>n.g==='h'||n.g==='p')).length>=Math.max(1,Math.floor(N/3)),slides:e=>e.some(x=>x.notes.some(n=>n.g==='/'||n.g==='\\')),
    movingds:e=>e.some(x=>x.notes.some(n=>n.hold||n.g==='h'||n.g==='p')),ns:e=>e.some(x=>x.notes.some(n=>n.hold||n.g==='h'||n.g==='p')),bl:e=>e.some(x=>x.notes.some(n=>(n.g||'')[0]==='b'||n.g==='p'||n.g==='h'))}[tech];
  const good=[],weak=[];for(const it of list){let ev=null;try{ev=realizeFill(it,N,fl)}catch(e){}if(!ev)continue;(sig&&!sig(ev)?weak:good).push(it)}
  list=good.length>=8?good:good.concat(weak);return{list,X,feel:fl}}
function realizeFill(item,N,feel){const R=rhythmFor(N,feel,item.rhythm||{});const ev=item.build(R);if(!ev||!ev.length)return null;ev.forEach((e,i)=>e.cnt=R.cnt[i]);
  // the guarantee: the last attack lands on chord tones of B
  return ev}
function generatePhrase(dir=1){if(mfReady)return generateMusicalPhrase(dir);return generateLegacyPhrase(dir)}
function generateLegacyPhrase(dir=1){stopPlayback();let a=getTsChord('From'),b=getTsChord('To'),tech=ts.tech,count=+$('tsCount').value,reach=+$('tsReach').value,feel=$('tsFeel').value,sig=passageKey(a,b)+'|'+(($('tsLand')||{}).value||'')+'|'+$('tsStartDeg').value+'|'+$('tsKey').value;
  if(FV.sig!==sig){const t0=performance.now();const r=buildFills(a,b,tech,count,reach,feel);FV.list=r.list;FV.feel=r.feel;FV.X=r.X;FV.sig=sig;FV.idx=-1;FV.ms=performance.now()-t0}
  if(!FV.list.length){$('tsGenerateStatus').textContent='No musical fill fits these settings. Try more neck travel, another attack count, or Land on: any chord tone.';ts.events=[];renderPhrase();return}
  let ev=null,guard=0;do{FV.idx=(FV.idx+dir+FV.list.length)%FV.list.length;ev=realizeFill(FV.list[FV.idx],count,FV.feel);guard++}while(!ev&&guard<FV.list.length);
  if(!ev){$('tsGenerateStatus').textContent='Could not finger these fills inside this neck window. Try more neck travel.';return}
  ts.events=ev;ts.generation++;ts.active=-1;ts.hidden=ts.challenge;ts.latestKey=sig;const label=(document.querySelector(`[data-tech="${tech}"] b`)||{}).textContent||tech;
  ts.caption=`${chord(a.r,a.q)} → ${chord(b.r,b.q)} · ${label} · fill ${FV.idx+1} of ${FV.list.length}`;ts.explanation=explainPhrase(a,b,ev,tech);
  const last=ev[ev.length-1],tones=last.notes.filter(n=>!n.hold).map(n=>chordDeg(n.m,b.r,b.q)).filter(Boolean);
  $('tsGenerateStatus').textContent=`Fill ${FV.idx+1} of ${FV.list.length} · ${FV.list.length>=85?'the most musical of every unique':'every unique musical'} ${count}-attack fill for this pair, best first · lands on the ${[...new Set(tones)].join(' + ')} of ${chord(b.r,b.q)}.`;
  const pb=$('tsPrev');if(pb)pb.disabled=FV.list.length<2;renderPhrase()}
function gtxt(n,ev){if(n.harmonic)return '<'+n.f+'>';const g=n.g||'';if(n.hold)return'('+n.f+')';if(!g)return String(n.f)+(n.vibrato?'~':'')+(ev&&ev.gesture&&ev.notes.length===1?ev.gesture:'');if(g==='h'||g==='p')return g+n.f;if(g==='gr'&&Number.isFinite(n.gf))return n.gf+'h'+n.f;if(g==='/'||g==='\\')return g+n.f;if(g[0]==='b')return n.f+'b'+(n.f+(+g.slice(1)||1));if(g[0]==='r')return'('+(n.f+(+g.slice(1)||1))+')r'+n.f;return n.f+g}
async function playFillV2(){stopPlayback();const gen=ts.generation;ts.playing=true;$('tsNowPlaying').textContent='Loading acoustic guitar recordings…';
  try{await C.prepareAudio();if(!ts.playing||ts.generation!==gen)return;const a=getTsChord('From'),b=getTsChord('To'),ctx=C.getAudioCtx(),bpm=+$('tsBpm').value*Number($('tsSpeed').value),bs=60/bpm,t=ctx.currentTime+.1,ev=ts.events,land=ev[ev.length-1].land??ev[ev.length-1].beat,src=[];
    const first=ev[0].beat;for(const n of notesIn(a.frets)){const s=C.pluck(n.m,t+n.s*.022,Math.max(.5,(first-.05)*bs),.17);if(s)src.push(s)}
    ev.forEach((e,i)=>{const at=t+e.beat*bs;e.notes.forEach(n=>{if(n.hold)return;let dur=e.duration;for(let j=i+1;j<ev.length&&ev[j].notes.some(x=>x.hold&&x.s===n.s&&x.f===n.f);j++)dur=ev[j].beat+ev[j].duration-e.beat;if(n.ring)dur=Math.max(dur,n.ring);const g=n.g||'';let gain=e.notes.length>1?.25:.34;if(g==='h'||g==='p')gain*=.6;if(g==='/'||g==='\\')gain*=.72;
        const bend=g[0]==='b'?(+g.slice(1)||1):0,rel=g[0]==='r'?(+g.slice(1)||1):0,startM=bend?n.m-bend:rel?n.m+rel:n.m;const s=C.pluck(startM,at,Math.max(.18,dur*bs),gain);if(!s)return;src.push(s);const r0=s.playbackRate.value;
        if(bend){s.playbackRate.setValueAtTime(r0,at+.04);s.playbackRate.linearRampToValueAtTime(r0*Math.pow(2,bend/12),at+.18)}
        else if(rel){s.playbackRate.setValueAtTime(r0,at+.03);s.playbackRate.linearRampToValueAtTime(r0*Math.pow(2,-rel/12),at+.16)}
        else if((g==='/'||g==='\\')&&n.from!=null){s.playbackRate.setValueAtTime(r0*Math.pow(2,(n.from-n.m)/12),at);s.playbackRate.linearRampToValueAtTime(r0,at+.085)}});
      ts.timers.push(setTimeout(()=>{if(!ts.playing||ts.generation!==gen)return;ts.active=i;renderPhrase()},Math.max(0,(at-ctx.currentTime)*1000)))});
    const lt=t+land*bs;for(const n of notesIn(b.frets)){const s=C.pluck(n.m,lt+n.s*.024,1.5,.18);if(s)src.push(s)}
    if($('tsClick').checked)for(let i=0;i<=Math.ceil(land);i++){const s=C.pluck(i%4===0?64:59,t+i*bs,.12,.045);if(s)src.push(s)}
    ts.sources=src;ts.timers.push(setTimeout(()=>{ts.playing=false;ts.active=-1;renderPhrase();$('tsNowPlaying').textContent='Done · Generate plays the next fill, or replay this one.'},Math.max(0,(lt+1.6-ctx.currentTime)*1000)));
    $('tsNowPlaying').textContent=`Playing: ${chord(a.r,a.q)}, the fill, then ${chord(b.r,b.q)} on the downbeat · ${Math.round(bpm)} BPM.`}catch(err){stopPlayback();$('tsNowPlaying').textContent='Audio unavailable: '+err.message}}
Object.assign(methodHelp,{
 legato:'Hammer-ons and pull-offs: the line stays on one string for two or three notes at a time, so only the first note on each string is picked. Smooth, fast and quiet.',
 slides:'Slides: the line travels along single strings, sliding into its chord tones, so the hand shifts position on the way and lands sliding into chord B.',
 bends:'Bends: steps up into strong notes are played as bends from the fret below (a half or whole step), sometimes released back down. The landing can be bent into chord B.',
 arpeggio:'Arpeggios: spell chord A, then cross into chord B\'s notes, so you hear the harmony change inside the line. Leaps are allowed because they outline the chord.',
 pedal:'Pedal tone: one note shared by both chords (or A\'s root) rings out every other attack while a melody moves against it, a drone sound from folk and fingerstyle.',
 sixths:'Double-stops in 6ths: two notes a 6th apart on skipped strings, sliding through the key (country, soul and R&B). Both notes of the last one are chord tones of B.',
 fourths:'Double-stops in 4ths: open, modern pairs a 4th apart (with 3rds where the key needs it), the neo-soul and Mayer sound.',
 movingds:'Moving-voice double-stops: hold one finger while the other hammers, pulls off or slides (the Hendrix, Mayer and Sharkey move), then slide the shape into chord B.',
 octaves:'Octaves: the melody doubled an octave below on skipped strings, Wes Montgomery style, sliding between shapes.'});
Object.assign(methodHelp,{
 fs:'Fingerstyle melody, in the spirit of Cole Teeple and Tommy Emmanuel: a singing melody on the top strings with hammer-ons and pull-offs, while your thumb drops in chord A\'s bass on the beats and chord B\'s bass on the landing.',
 ns:'Neo-soul double-stops, in the spirit of John Mayer, Hendrix and Isaiah Sharkey: double-stops from the chord and its pentatonic, one finger holding while the other hammers or pulls off (often a sus note hammering up to the 3), then the shape slides into two chord tones of B. Sixteenths unless you pick another feel.',
 jz:'Jazz lines, in the spirit of Wes Montgomery, Joe Pass and Pat Martino: chord tones on the beats, chromatic passing notes and enclosures between, landing on chord B\'s 3 or 7, its guide tones. Swung eighths unless you pick another feel.',
 bl:'Blues phrasing, in the spirit of B.B. King and Stevie Ray Vaughan: start high on the 5, 1 or ♭7 of the key, fall through the minor pentatonic and the blue note with a bend, one repeated note allowed for emphasis, then land on a chord tone of B. Triplet feel unless you pick another.',
 ct:'Country 6ths, in the spirit of Chet Atkins and Merle Travis: two notes a 6th apart on skipped strings slide through the key over a thumb bass, landing on two chord tones of B.',
 wk:'Folk bass walk, in the spirit of James Taylor and Paul Simon: the bass walks from chord A\'s root to chord B\'s root (or your Land on note) stepwise through the key, with a chromatic approach where it fits.'});
methodHelp.voice='Voice-leading: chord tones on the beats, passing and neighbor notes between, moving mostly by step and landing on a chord tone of B.';
methodHelp.embellish='Embellishments: neighbor notes (a step away and back), chromatic lower neighbors and grace hammer-ons decorate the chord tones.';
methodHelp.rhythm='Rhythmic motifs: one short cell (2 or 3 notes) repeated and sequenced up or down the key, with a breath after each cell, so the rhythm itself is the hook.';
methodHelp.double='Double-stops in 3rds: a melody harmonized a 3rd below on neighbouring strings, moving through the key and landing on two chord tones of B.';

window.GuitarLabFills={buildFills,realizeFill,rhythmFor,FV,getChord:getTsChord,gtxt,generatePhrase,ascii:()=>asciiTab(),landPcs:()=>[...endpointPcs(getTsChord('To'))],composer:MC,current:()=>cloneFill(ts.events),settings:mfRead};
function countOf(b){const pulse=mfReady?(musicalSummary(ts.events)?.pulse||Number($('mfMeter').value)||4):4;const bar=Math.floor(b/pulse+1e-6),w=b-pulse*bar,n=Math.floor(w+1e-6),f=w-n,near=x=>Math.abs(f-x)<.03;return(n+1)+(f<.03?'':near(.25)?'e':near(.5)?'&':near(.75)?'a':near(1/3)?'trip':near(2/3)?'let':'+')}
function explainPhrase(a,b,events,tech){if(events[0]?.chainInfo)return chainExplanation(events);if(events.some(e=>e.composer))return musicalPhraseExplanation(a,b,events);const ki=tsKeyInfo();let header=methodHelp[tech];let rows=[header,`<b>Key: ${roots[ki.key]} ${ki.mode}${ki.auto?' (auto)':''}.</b> Degrees in brackets.`];if(tech==='secondary')rows.push(mod(a.r-b.r)===7&&['7','9','13','7b9','7#9','7sus4','maj','5'].includes(a.q)?`${chord(a.r,a.q)} already is the 5 of ${roots[b.r]}, so the fill borrows its tritone substitute, ${chord(mod(b.r+1),'7')}: same 3 and 7, root a half-step above ${roots[b.r]}.`:`The temporary dominant is ${chord(mod(b.r+7),'7')}, the 5 chord of ${roots[b.r]}.`);if(tech==='diminished')rows.push(`The passing chord is ${roots[mod(b.r-1)]}°7, a leading-tone diminished seventh aimed at ${roots[b.r]}.`);rows.push(...events.map((e,i)=>`<b>${i+1}.</b> ${e.notes.map(n=>nm(n.m)+' ['+keyDeg(n.m,ki)+']').join(' + ')} (${e.notes.map(n=>`${STR[n.s]}:${gtxt(n,e)}`).join(', ')}) · ${escapeFill(e.purpose)}${e.gesture?` · legato idea: ${e.gesture}`:''}`));return rows}
function renderPhrase(){let a=getTsChord('From'),b=getTsChord('To');renderTransitionControls();const ki=tsKeyInfo(),kScale=ki.mode==='minor'?'minor':'major';$('tsPhraseTitle').textContent=mfChainTitle()||`${tsName(a)} → ${tsName(b)}`;mfChainNote();let events=ts.events,tab=$('tsTab');tab.replaceChildren();if(!events.length){tab.textContent='Press Generate to write a fill. Tab appears here.';neck($('tsLiveNeck'),a.frets,a.r,a.q,{fullRange:true,view:ts.boardMode==='frets'?'frets':ts.boardMode==='notes'?'notes':'intervals',scaleRoot:ki.key,scale:kScale,showTones:false,label:`Starting grip · ${chord(a.r,a.q)} · ${roots[ki.key]} ${ki.mode} around it`});$('tsExplanation').textContent='Choose a musical direction and generate a phrase.';renderMusicalPhrase();return}
let grid=document.createElement('div');grid.className='tabRoll';grid.style.setProperty('--columns',events.length);let marker=document.createElement('div');marker.className='tabString head';marker.textContent='#';grid.append(marker);events.forEach((ev,i)=>{let b=document.createElement('div');b.className='tabNumber';b.textContent=i+1;grid.append(b)});
for(let s=5;s>=0;s--){let str=document.createElement('div');str.className='tabString';str.textContent=STR[s];grid.append(str);events.forEach((ev,i)=>{let cell=document.createElement('button');cell.type='button';cell.className='tabCell'+(ts.active===i?' on':'')+(ev.notes.length===0?' rest':'');let n=ev.notes.find(x=>x.s===s);cell.classList.add(n?'hasNote':'isEmpty');if(n){let number=document.createElement('span');number.className='tabFret';number.textContent=gtxt(n,ev);cell.append(number)}else cell.textContent='—';if(n&&n.g)cell.title='';cell.title=`Attack ${i+1} · ${ev.purpose} · beat ${ev.beat.toFixed(2)} · click to audition`;cell.addEventListener('click',()=>{if(ts.hidden)return;stopPlayback();mfEditIndex=i;audition(ev.notes,`Attack ${i+1}: ${ev.purpose}`);ts.active=i;renderPhrase()});grid.append(cell)})}
let footer=document.createElement('div');footer.className='tabString head';footer.textContent=events[0].v2?'Count':'Beat';grid.append(footer);events.forEach(e=>{let div=document.createElement('div');div.className='tabDuration';div.textContent=e.v2?(e.cnt||countOf(e.beat)):e.beat.toFixed(2);grid.append(div)});let dl=document.createElement('div');dl.className='tabString head';dl.textContent='Deg';grid.append(dl);events.forEach(e=>{let div=document.createElement('div');div.className='tabDuration degRow';div.textContent=e.notes.map(n=>keyDeg(n.m,ki)).join('/');grid.append(div)});tab.append(grid);tab.classList.toggle('challengeHidden',ts.hidden);let highlighted=ts.active>=0?events[ts.active]?.notes:[];neck($('tsLiveNeck'),ts.active>=0?toFs(highlighted):a.frets,ts.active>=0?b.r:a.r,ts.active>=0?b.q:a.q,{fullRange:true,view:ts.boardMode==='degrees'?'intervals':ts.boardMode==='notes'?'notes':'frets',scaleRoot:ki.key,scale:kScale,highlight:highlighted,showTones:false,label:ts.active>=0?`Attack ${ts.active+1} / ${events.length} · ${events[ts.active].purpose}`:`Starting grip · ${chord(a.r,a.q)}`});let exp=$('tsExplanation');exp.replaceChildren();(ts.hidden?['Tab and harmonic analysis are hidden for this challenge. Listen, imitate, then choose Reveal / hide tab to check yourself.']:ts.explanation).forEach((x,i)=>{let p=document.createElement('p');p.innerHTML=x;exp.append(p)});$('tsNowPlaying').textContent=ts.active>=0?`Attack ${ts.active+1} / ${events.length} · ${events[ts.active].purpose}`:`Ready: ${events.length} attacks. Audio plays the initial chord, the exact tab, then resolves to chord B.`;
renderMusicalPhrase();
}
function toFs(notes){let fs=[null,null,null,null,null,null];for(let n of notes)fs[n.s]=n.f;return fs}
function stopPlayback(){mfAudioSession++;try{window.GuitarLabPicking&&window.GuitarLabPicking.hush()}catch(e){}ts.playing=false;ts.timers.forEach(clearTimeout);ts.timers=[];ts.sources.forEach(s=>{try{s.stop()}catch(e){}});ts.sources=[];ts.active=-1;}
async function playPhrase(){if(mfReady)return playMusicalPhrase();return legacyPlayPhrase()}
async function legacyPlayPhrase(){if(!ts.events.length)generatePhrase(1);if(!ts.events.length)return;if(ts.events[0].v2)return playFillV2();stopPlayback();const gen=ts.generation;ts.playing=true;$('tsNowPlaying').textContent='Loading acoustic guitar recordings…';try{await C.prepareAudio();if(!ts.playing||ts.generation!==gen)return;let a=getTsChord('From'),b=getTsChord('To'),ctx=C.getAudioCtx(),bpm=+$('tsBpm').value*Number($('tsSpeed').value),beatSec=60/bpm,t=ctx.currentTime+.09;let sources=[];for(let n of notesIn(a.frets)){let s=C.pluck(n.m,t+n.s*.025,Math.max(.4,beatSec*.9),.19);if(s)sources.push(s)}let offset=beatSec*1.55;for(let [i,ev] of ts.events.entries()){let at=t+offset+ev.beat*beatSec;for(let n of ev.notes){let s=C.pluck(n.m,at,Math.max(.20,ev.duration*beatSec),ev.notes.length>1?.22:.34);if(s)sources.push(s)}let delay=(at-ctx.currentTime)*1000;ts.timers.push(setTimeout(()=>{if(!ts.playing||ts.generation!==gen)return;ts.active=i;renderPhrase()},Math.max(0,delay)))}let endBeat=Math.max(...ts.events.map(e=>e.beat+e.duration));let landing=t+offset+endBeat*beatSec+.12;for(let n of notesIn(b.frets)){let s=C.pluck(n.m,landing+n.s*.027,1.2,.21);if(s)sources.push(s)}if($('tsClick').checked){let ticks=Math.ceil((landing-t)/beatSec);for(let i=0;i<=ticks;i++){let mt=t+beatSec*i;if(mt>=landing)break;let s=C.pluck(i%4===0?64:59,mt,.12,.045);if(s)sources.push(s)}}ts.sources=sources;ts.timers.push(setTimeout(()=>{ts.playing=false;ts.active=-1;renderPhrase();$('tsNowPlaying').textContent='Playback complete · Generate another variation or replay this one.'},Math.max(0,(landing+1.3-ctx.currentTime)*1000)));$('tsNowPlaying').textContent=`Playing the latest ${ts.events.length}-attack ${ts.tech} phrase at ${Math.round(bpm)} effective BPM.`;}catch(err){stopPlayback();$('tsNowPlaying').textContent='Audio unavailable: '+err.message+' (the tab and visual exercises still work offline).'}}
$('tsGenerate').addEventListener('click',()=>generatePhrase(1));$('tsPrev').addEventListener('click',()=>generatePhrase(-1));$('tsPlay').addEventListener('click',playPhrase);$('tsStop').addEventListener('click',()=>{stopPlayback();renderPhrase();$('tsNowPlaying').textContent='Stopped.'});$('tsBpm').addEventListener('input',()=>{$('tsBpmText').textContent=$('tsBpm').value});for(let id of ['tsCount','tsReach','tsFeel','tsMotion','tsLand'])$(id).addEventListener('change',()=>{$('tsGenerateStatus').textContent='Press Generate to apply these settings to a new phrase.'});ts.boardMode='frets';for(const b of $('tsBoardMode').querySelectorAll('button'))b.addEventListener('click',()=>{ts.boardMode=b.dataset.mode;$('tsBoardMode').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b));renderPhrase()});
$('tsChallenge').addEventListener('click',()=>{ts.challenge=!ts.challenge;ts.hidden=ts.challenge;$('tsChallenge').textContent=ts.challenge?'Exit challenge':'Challenge mode';$('tsGenerateStatus').textContent=ts.challenge?'Challenge on: hear the phrase, recreate it without tab, then reveal.':'Challenge off: full notation visible.';renderPhrase()});$('tsReveal').addEventListener('click',()=>{ts.hidden=!ts.hidden;renderPhrase();if(!ts.hidden){const t=$('tsTab');if(t)t.scrollIntoView({block:'center',behavior:'smooth'})}});
function asciiTab(){let events=ts.events;if(!events.length)return '';const W=events.map(e=>Math.max(2,...e.notes.map(n=>gtxt(n,e).length))+1);let lines=[`${ts.caption} | BPM ${$('tsBpm').value}`,`Feel: ${musicalSummary(ts.events)?.rhythm||$('tsFeel').value} · each column is one attack · h hammer-on, p pull-off, / \\ slide, b bend, r release, (n) hold`];for(let s=5;s>=0;s--){lines.push(STR[s].padEnd(2,' ')+'|-'+events.map((e,i)=>{let n=e.notes.find(x=>x.s===s);return (n?gtxt(n,e):'').padEnd(W[i],'-')}).join('')+'|')}lines.push('    '+events.map((e,i)=>(e.v2?(e.cnt||countOf(e.beat)):String(i+1)).padEnd(W[i],' ')).join(''));return lines.join('\n')}
$('tsCopyTab').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(asciiTab());$('tsGenerateStatus').textContent='Tab copied.'}catch(e){let ta=document.createElement('textarea');ta.value=asciiTab();document.body.append(ta);ta.select();document.execCommand('copy');ta.remove();$('tsGenerateStatus').textContent='Tab copied to clipboard.'}});
function savePhrases(){try{localStorage.setItem('guitarlab-pro-phrases-v1',JSON.stringify(ts.phrases))}catch(e){$('tsGenerateStatus').textContent='Browser storage blocked. Use Export phrase JSON to keep a copy.'}}
$('tsSavePhrase').addEventListener('click',saveMusicalCurrentPhrase);
$('tsExportPhrase').addEventListener('click',()=>{if(!ts.events.length)return;let data={app:'Guitar Lab',version:6,from:getTsChord('From'),to:getTsChord('To'),technique:ts.tech,caption:ts.caption,tempo:$('tsBpm').value,key:$('tsKey').value,settings:mfRead(),events:ts.events,tab:asciiTab()};window.glSave(JSON.stringify(data,null,2),'guitar-lab-phrase.json','application/json')});
function renderSaved(){return renderMusicalSaved()}
// Preserves the original Voicing Library, Ear Trainer and Rhythm Studio tabs.
// ---- Triad shapes: 4 string sets × 3 inversions, every position on the neck ----
const TRI_SETS=[[3,4,5,'G B e'],[2,3,4,'D G B'],[1,2,3,'A D G'],[0,1,2,'E A D']],INV=[['Root','1 in bass'],['1st inv','3 in bass'],['2nd inv','5 in bass']];
let triMode=false;try{triMode=localStorage.getItem('guitarlab-ts-grips')==='triads'}catch(e){}
const tri={set:0,lastLo:{From:5,To:5},auto:{From:true,To:true}};
function triRQ(side){return {r:+$('ts'+side+'Root').value,q:$('ts'+side+'Quality').value}}
function triPcs(r,q){const d=C.CHORDS[q];const third=d.includes('♭3')?3:d.includes('3')?4:d.includes('4')?5:d.includes('2')?2:4;const fifth=d.includes('♭5')?6:d.includes('♯5')?8:7;return [0,third,fifth].map(x=>mod(r+x))}
function triName(r,q){const d=C.CHORDS[q];const tq=d.includes('♭5')?'°':d.includes('♯5')?'+':d.includes('♭3')?'m':d.includes('4')?'sus4':d.includes('2')&&!d.includes('3')?'sus2':'';return roots[r]+tq}
function triDegs(r,q){const d=C.CHORDS[q];return ['1',d.includes('♭3')?'♭3':d.includes('3')?'3':d.includes('4')?'4':d.includes('2')?'2':'3',d.includes('♭5')?'♭5':d.includes('♯5')?'♯5':'5']}
function triShapes(r,q){const [p1,p3,p5]=triPcs(r,q),orders=[[p1,p3,p5],[p3,p5,p1],[p5,p1,p3]],out=[];
 TRI_SETS.forEach(([a,b,c],si)=>orders.forEach((ord,inv)=>{for(let f0=0;f0<=17;f0++){const m0=T[a]+f0;if(mod(m0)!==ord[0])continue;let m1=m0+mod(ord[1]-m0);if(m1===m0)m1+=12;let m2=m1+mod(ord[2]-m1);if(m2===m1)m2+=12;const f1=m1-T[b],f2=m2-T[c];if(f1<0||f1>17||f2<0||f2>17)continue;const fz=[f0,f1,f2].filter(x=>x>0);if(fz.length&&Math.max(...fz)-Math.min(...fz)>4)continue;const frets=Array(6).fill(null);frets[a]=f0;frets[b]=f1;frets[c]=f2;out.push({si,inv,frets,lo:fz.length?Math.min(...fz):0,open:[f0,f1,f2].includes(0),mids:[m0,m1,m2],id:`tri:${si}:${inv}:${f0}`})}}));return out}
function triCur(side){const v=$('ts'+side+'Shape').value;return v&&v.startsWith('tri:')?v:null}
function triLabel(s){return `Triad · ${TRI_SETS[s.si][3]} · ${INV[s.inv][0]} · ${s.lo?'fret '+s.lo:'open'}`}
function triSet(side,shape){const arr=ts.choices[side];if(!arr.some(x=>x.id===shape.id))arr.unshift({id:shape.id,name:triLabel(shape),frets:shape.frets.slice()});setOptions('ts'+side+'Shape',arr.map(x=>[x.id,x.name]),shape.id);tri.lastLo[side]=shape.lo;tri.set=shape.si}
function triNear(list,si,lo){const pool=list.filter(s=>s.si===si);return (pool.length?pool:list).slice().sort((a,b)=>Math.abs(a.lo-lo)-Math.abs(b.lo-lo)||a.inv-b.inv)[0]||null}
function triMatch(a,list){return list.filter(s=>s.si===a.si).map(s=>({s,cost:s.mids.reduce((t,m,k)=>t+Math.abs(m-a.mids[k]),0)})).sort((x,y)=>x.cost-y.cost||Math.abs(x.s.lo-a.lo)-Math.abs(y.s.lo-a.lo))[0]?.s||null}
function renderTriads(){const on=triMode;document.querySelectorAll('#tsGripMode button').forEach(b=>b.classList.toggle('on',(b.dataset.gm==='triads')===on));
 for(const side of ['From','To']){const lab=$('ts'+side+'Shape').closest('label');if(lab)lab.hidden=on;$('ts'+side+'Tri').hidden=!on}$('tsMatchRow').hidden=!on;$('tsTriNote').hidden=!on;if(!on)return;
 const A=triRQ('From'),B=triRQ('To'),la=triShapes(A.r,A.q),lb=triShapes(B.r,B.q);
 let a=la.find(s=>s.id===triCur('From'));if(!a&&tri.auto.From){a=triNear(la,tri.set,tri.lastLo.From);if(a)triSet('From',a)}tri.auto.From=false;
 let b=lb.find(s=>s.id===triCur('To'));if((!b&&tri.auto.To)||tri.rematch){b=$('tsMatch').checked&&a?triMatch(a,lb):triNear(lb,tri.set,tri.lastLo.To);if(b)triSet('To',b)}tri.auto.To=false;tri.rematch=false;
 drawTri('From',la,a,A);drawTri('To',lb,b,B);
 const note=$('tsTriNote');if(!a||!b){note.textContent=!a&&!b?'Pick a triad cell for each chord.':`Using a non-triad grip for chord ${a?'B':'A'} (from elsewhere in the lab). Tap a cell to switch it to a triad.`;return}
 const da=triDegs(A.r,A.q),db=triDegs(B.r,B.q),deg=(m,r,ds,pcs)=>ds[pcs.indexOf(mod(m))]??'?',pa=triPcs(A.r,A.q),pb=triPcs(B.r,B.q);
 if(a.si===b.si){const moves=a.mids.map((m,k)=>{const d=b.mids[k]-m;return `${TRI_SETS[a.si][3].split(' ')[k]}: ${deg(m,A.r,da,pa)}→${deg(b.mids[k],B.r,db,pb)} ${d===0?'held':(d>0?'+':'−')+Math.abs(d)}`});const tot=a.mids.reduce((t,m,k)=>t+Math.abs(b.mids[k]-m),0);
  note.innerHTML=`<b>${triName(A.r,A.q)} ${INV[a.inv][0].toLowerCase()} → ${triName(B.r,B.q)} ${INV[b.inv][0].toLowerCase()}</b> on ${TRI_SETS[a.si][3]} · ${tot} semitone${tot===1?'':'s'} of movement<br>${moves.join(' · ')}`}
 else note.innerHTML=`<b>Different string sets</b> (${TRI_SETS[a.si][3]} → ${TRI_SETS[b.si][3]}): a bigger jump. Turn on auto-pick for the smoothest move on one set.`}
function drawTri(side,list,cur,ch){const box=$('ts'+side+'Tri');box.replaceChildren();const head=(t,s)=>{const h=document.createElement('div');h.className='triHead';h.innerHTML=t?`<b>${t}</b><small>${s}</small>`:'';return h};
 const cap=document.createElement('div');cap.className='triCap';cap.textContent=`${triName(ch.r,ch.q)} triad${triName(ch.r,ch.q)!==chord(ch.r,ch.q)?` (the 1·3·5 of ${chord(ch.r,ch.q)})`:''}`;box.append(cap,head('',''),...INV.map(([t,s])=>head(t,s)));
 TRI_SETS.forEach((set,si)=>{const lab=document.createElement('div');lab.className='triSetLab';lab.textContent=set[3];box.append(lab);INV.forEach((_,inv)=>{const pos=list.filter(s=>s.si===si&&s.inv===inv).sort((x,y)=>x.lo-y.lo);const b=document.createElement('button');b.type='button';b.className='triCell';
  if(!pos.length){b.disabled=true;b.textContent='—';box.append(b);return}const isCur=cur&&cur.si===si&&cur.inv===inv;const show=isCur?cur:pos.slice().sort((x,y)=>Math.abs(x.lo-tri.lastLo[side])-Math.abs(y.lo-tri.lastLo[side]))[0];
  b.classList.toggle('on',!!isCur);b.innerHTML=`${show.lo?show.lo:'open'}${pos.length>1?'<i>'+(isCur?'↕':'·'.repeat(pos.length))+'</i>':''}`;b.setAttribute('aria-pressed',String(!!isCur));
  b.title=`${set[3]} · ${INV[inv][0]} (${INV[inv][1]}) · frets ${show.frets.map(f=>f===null?'x':f).join(' ')}${pos.length>1?` · ${pos.length} positions: tap again to move up the neck`:''}`;
  b.addEventListener('click',()=>{let pick=show;if(isCur&&pos.length>1){const i=pos.findIndex(p=>p.id===cur.id);pick=pos[(i+1)%pos.length]}triSet(side,pick);if(side==='From'&&$('tsMatch').checked)tri.rematch=true;stopPlayback();ts.events=[];renderPhrase();const n=notesIn(pick.frets);audition(n,`${triName(ch.r,ch.q)} · ${set[3]} · ${INV[inv][0]}`,true)});box.append(b)})})}
document.querySelectorAll('#tsGripMode button').forEach(b=>b.addEventListener('click',()=>{triMode=b.dataset.gm==='triads';try{localStorage.setItem('guitarlab-ts-grips',triMode?'triads':'all')}catch(e){}if(triMode){tri.auto={From:true,To:true};tri.rematch=$('tsMatch').checked}stopPlayback();ts.events=[];renderPhrase();$('tsGenerateStatus').textContent=triMode?'Triad shapes: pick a string set and inversion for each chord. Tip: try the Triad inversions vocabulary.':'All grips: factory, saved and suggested shapes.'}));
for(const side of ['From','To'])for(const f of ['Root','Quality'])$('ts'+side+f).addEventListener('change',()=>{if(!triMode)return;tri.auto[side]=true;if(side==='From')tri.rematch=$('tsMatch').checked;else tri.rematch=$('tsMatch').checked;renderPhrase()});
$('tsMatch').addEventListener('change',()=>{if($('tsMatch').checked){tri.rematch=true;renderPhrase()}});
setOptions('tsKey',[['auto','Auto'],...roots.map((n,i)=>[i+'|major',n+' major']),...roots.map((n,i)=>[i+'|minor',n+' minor'])],'auto');
for(const id of ['tsKey','tsStartDeg'])$(id).addEventListener('change',()=>{stopPlayback();renderPhrase();$('tsGenerateStatus').textContent='Press Generate to write a fill with this setting.'});
document.addEventListener('gl:library',()=>{cache.clear();for(const side of ['From','To'])fillShapeOptions(side,getTsChord(side).frets);renderTransitionControls()});
fillShapeOptions('From');fillShapeOptions('To');renderTransitionControls();makeExplorer();findConnection();renderSaved();renderPhrase();
/* ===== Fill studio, expanded: endless ideas, practice loops, development moves and whole-progression connections ===== */
const MG=window.GuitarLabGrips;
let mfSeen=new Set(),mfBump=0;
const mfKeyOf=v=>(v.summary.pitchLine||[]).join(',')+'|'+(v.summary.rhythmLine||[]).map(b=>(+b).toFixed(3)).join(',');
/* "Another idea" never runs out: when the current batch is used up, write a new batch with a new seed and keep only lines not heard yet. */
function mfMoreIdeas(config){
 for(let k=0;k<8;k++){mfBump++;
  const res=MC.compose({...config,target:String(config.target).replace('col:','iv:'),seed:(Number(config.seed)||1)+mfBump*104729,variants:48});
  const fresh=res.variants.filter(v=>{const key=mfKeyOf(v);if(mfSeen.has(key))return false;mfSeen.add(key);return true});
  if(fresh.length){mfVariants.push(...fresh);return fresh.length}}
 return 0}
function mfResetSeen(){mfSeen=new Set(mfVariants.map(mfKeyOf));mfBump=0}
function mfMelody(events=ts.events){return events.filter(e=>e.melodyIndex!=null).sort((a,b)=>a.beat-b.beat).map(e=>({e,n:e.notes.find(n=>n.role==='melody')||e.notes.at(-1)})).filter(x=>x.n)}
const MF_MOVES={mirror:'Mirror it',retro:'Reverse the middle',sequp:'Move it up a step',seqdown:'Move it down a step',one:'Change one note',fill:'Fill in the leaps',thin:'Thin it out',shift:'Shift the rhythm',octup:'Up an octave',octdown:'Down an octave',neckup:'Play it higher on the neck',neckdown:'Play it lower on the neck',ornament:'Add ornaments'};
/* Development moves: keep the musical world (key, palette, chords, fretboard limits) and change one aspect of the line. */
function mfDevelop(kind,quiet=false){
 if(!ts.events.length){mfMessage('Generate a phrase first.');return false}
 if(ts.events[0].chainInfo){mfMessage('These moves work on a two-chord fill. Use “Work on this link” below a connected progression to develop one link.');return false}
 const mel=mfMelody();if(mel.length<3){mfMessage('This phrase needs at least three melody notes to develop.');return false}
 const summary=musicalSummary(ts.events)||{},config=musicalConfig(),W=MC.world(config);if(W.error){mfMessage(W.error);return false}
 const allowed=new Set([...W.scale,...W.A,...W.B]),chordSet=new Set([...W.A,...W.B]),ladder=W.pitches.filter(m=>allowed.has(mod(m)));
 const snap=m=>{let best=ladder[0],bd=1e9;for(const p of ladder){const d=Math.abs(p-m)-(chordSet.has(mod(p))?.1:0);if(d<bd){bd=d;best=p}}return best};
 const stepOf=(m,k)=>{let i=ladder.indexOf(snap(m));i=Math.max(0,Math.min(ladder.length-1,i+k));return ladder[i]};
 let line=mel.map(x=>x.n.m),beats=mel.map(x=>x.e.beat),durs=mel.map(x=>x.e.duration),over={};
 const N=line.length,land=ts.events.at(-1).land??beats.at(-1),feel=summary.rhythm||'song',grid=['triplet','shuffle','quartertrip'].includes(feel)||summary.pulse===2?1/3:.25,name=m=>MC.midiName(m);
 let msg='';
 switch(kind){
  case 'mirror':{const a=line[0];for(let i=1;i<N-2;i++)line[i]=snap(a-(line[i]-a));msg='Mirrored the shape: where the line went up, it now goes down. The first note and the arrival stay.';break}
  case 'retro':{if(N<5){mfMessage('Add more notes first: there is no middle to reverse.');return false}const seg=line.slice(1,N-2).reverse();seg.forEach((m,k)=>line[1+k]=m);msg='Played the middle of the phrase backwards; the start and the arrival stay put.';break}
  case 'sequp':case 'seqdown':{const k=kind==='sequp'?1:-1;for(let i=1;i<N-2;i++)line[i]=stepOf(line[i],k);msg='Moved the middle of the phrase '+(k>0?'up':'down')+' one step in the scale. Same shape, new notes.';break}
  case 'octup':case 'octdown':{const k=kind==='octup'?12:-12;line=line.map(m=>m+k);if(line.some(m=>!W.pitches.includes(m))){mfMessage('An octave '+(k>0?'higher':'lower')+' leaves your fret window or string set. Widen the fret limits to try it.');return false}msg='The same phrase an octave '+(k>0?'higher':'lower')+'.';break}
  case 'one':{const order=[];for(let i=1;i<N-1;i++)order.push(i);order.sort(()=>Math.random()-.5);let done=false;
   for(const i of order){const old=line[i],opts=[1,-1,2,-2].sort(()=>Math.random()-.5).map(k=>stepOf(old,k)).filter(c=>c!==old&&c!==line[i-1]&&c!==line[i+1]&&Math.abs(c-line[i-1])<=7&&Math.abs(c-line[i+1])<=7);
    if(opts.length){line[i]=opts[0];msg='Changed note '+(i+1)+': '+name(old)+' → '+name(opts[0])+'. Everything else is the same — hear what that one note does.';done=true;break}}
   if(!done){mfMessage('No single note could change without breaking the line. Try another move.');return false}break}
  case 'fill':{const L=[],B=[],D=[];let added=0;
   for(let i=0;i<N;i++){L.push(line[i]);B.push(beats[i]);D.push(durs[i]);if(i===N-1)break;const gap=beats[i+1]-beats[i],jump=line[i+1]-line[i];
    if(Math.abs(jump)>=3&&gap>=grid*2-1e-6&&N+added<24){const m=snap(line[i]+Math.round(jump/2));if(m!==line[i]&&m!==line[i+1]){const at=Math.round((beats[i]+gap/2)/grid)*grid;if(at>beats[i]+1e-6&&at<beats[i+1]-1e-6){D[D.length-1]=Math.min(D.at(-1),(at-beats[i])*.92);L.push(m);B.push(at);D.push((beats[i+1]-at)*.88);added++}}}}
   if(!added){mfMessage('There are no wide leaps with room for a passing note. Try a longer phrase or “Shift the rhythm”.');return false}
   line=L;beats=B;durs=D;msg='Added '+added+' passing note'+(added>1?'s':'')+' inside the leaps. Same idea, more connected.';break}
  case 'thin':{if(N<=3){mfMessage('Three notes is the minimum: there is nothing left to remove.');return false}const keep=[0];
   for(let i=1;i<N-1;i++){const strong=Math.abs(beats[i]-Math.round(beats[i]))<.04,chordTone=W.A.includes(mod(line[i]));if(strong||chordTone||i===N-2)keep.push(i)}keep.push(N-1);
   let k2=[...new Set(keep)];if(k2.length===N)k2=k2.filter((x,j)=>x===0||x===N-1||x===N-2||j%2===0);if(k2.length<3||k2.length===N){mfMessage('Every note here is doing structural work. Try “Change one note” instead.');return false}
   const L=k2.map(i=>line[i]),B=k2.map(i=>beats[i]),D=k2.map((i,j)=>j===k2.length-1?durs[i]:Math.max(durs[i],(beats[k2[j+1]]-beats[i])*.85));msg='Kept the chord tones and strong beats; removed '+(N-k2.length)+' passing note'+(N-k2.length>1?'s':'')+'. Fewer notes, more space.';line=L;beats=B;durs=D;break}
  case 'shift':{const d=grid===1/3?1/3:.5,dir=Math.random()<.5?1:-1;let moved=0;const B=beats.slice();
   for(const sgn of [dir,-dir]){for(let i=1;i<N-1;i++){const nb=Math.round((B[i]+sgn*d)/grid)*grid;if(nb>B[i-1]+grid-1e-6&&nb<B[i+1]-grid+1e-6){B[i]=nb;moved++}}if(moved)break}
   if(!moved){mfMessage('The notes are too close together to move. Try “Thin it out” first.');return false}
   durs=durs.map((x,i)=>i===N-1?x:Math.max(.08,Math.min(x,(B[i+1]-B[i])*.92)));beats=B;msg='Moved '+moved+(moved>1?' notes off their old beats':' note off its old beat')+'. Same notes, a different groove.';break}
  case 'neckup':case 'neckdown':{const frets=mel.map(x=>x.n.f).filter(f=>f>0),avg=frets.length?frets.reduce((a,b)=>a+b,0)/frets.length:3;
   const tries=kind==='neckup'?[5,4,3,7]:[5,4,3,7];let ok=null;
   for(const t of tries){const w=kind==='neckup'?{minFret:Math.min(20,Math.round(avg+t-2)),maxFret:24}:{minFret:0,maxFret:Math.max(3,Math.round(avg-t+2))};const test=MC.realize({...config,...w,strings:'all'},line,{beats,durs,land,feel,pulse:summary.pulse||4},summary.formId);if(!test.error){ok=w;break}}
   if(!ok){mfMessage('These exact notes do not fit '+(kind==='neckup'?'higher':'lower')+' on the neck. Try an octave move instead.');return false}
   over={...ok,strings:'all'};msg='Same notes, played '+(kind==='neckup'?'higher':'lower')+' on the neck. A different position changes the tone and the fingering.';break}
  case 'ornament':{over={art:summary.art==='ornate'?'mixed':'ornate',ornament:Math.max(75,+config.ornament||0)};msg='Added '+(over.art==='ornate'?'grace notes and trills':'slides, hammer-ons and vibrato')+' to the same melody.';break}
  default:return false}
 if(!quiet)rememberMusicalEdit();
 const res=MC.realize({...config,...over,target:String(config.target).replace('col:','iv:')},line,{beats,durs,land,feel,pulse:summary.pulse||4},summary.formId);
 if(res.error){if(!quiet)mfEditUndo=null;mfMessage(res.error);return false}
 ts.events=res.events;ts.events[0].summary={...res.summary,mood:summary.mood||res.summary.mood,artist:summary.artist||res.summary.artist,form:summary.form||res.summary.form,formId:summary.formId||res.summary.formId,description:summary.description||res.summary.description,randomLevel:summary.randomLevel,edited:true};
 mfCurrent=ts.events[0].summary;mfEditIndex=-1;finishMusicalEdit(msg);return true}
/* Practice loops: each repeat can stay the same, change one note, develop a little, or be a new idea. */
function mfLoopAdvance(){const mode=$('mfLoopMode')?.value||'same';if(mode==='same')return;
 if(ts.events[0]?.chainInfo){if(mode==='new')connectChain(true);return}
 if(mode==='new'){generateMusicalPhrase(1,null,true);return}
 if(mode==='one'){mfDevelop('one',true);return}
 const moves=['mirror','sequp','seqdown','one','one','shift','fill','thin','ornament'];for(let k=0;k<6;k++)if(mfDevelop(moves[Math.floor(Math.random()*moves.length)],true))return}

/* ---------- Connect a whole progression ---------- */
let chainSrc='tray',chainLast=null;
function chainEndpoint(c){const ep=mfEndpoint({r:c.r,q:c.q,frets:c.frets.slice(),custom:!!c.custom,label:c.label||c.name||''});if(c.label)ep.label=c.label;return ep}
const MF_SRC_NAME={home:'from the Progression generator',tray:'from your chord tray',text:'from the chords you typed'};
function mfChainTitle(){const info=ts.events[0]?.chainInfo;if(!info)return null;return info.chords.map(c=>c.name).join(' → ')}
function mfChainNote(){let n=$('mfChainNote');const side=document.querySelector('#transLab .studioSide .stepHeading');if(!n&&side){n=document.createElement('div');n.id='mfChainNote';n.className='mfChainNote';n.setAttribute('role','status');side.after(n)}if(!n)return;
 const info=ts.events[0]?.chainInfo;n.hidden=!info;if(!info)return;const link=ts.chainLinkShown||0,names=info.chords.map(c=>c.name);
 n.innerHTML='<b>Your progression</b><span class="mfChainNames">'+names.map(escapeFill).join(' → ')+'</span><small>'+escapeFill(info.src||'Connected progression')+'. Chord A and chord B below hold link '+(link+1)+' ('+escapeFill(names[link]||'')+' → '+escapeFill(names[link+1]||'')+'). Press <i>Work on this link</i> under any link to bring it here, or Generate fill to go back to two chords.</small>'}
function chainSourceChords(){
 if(chainSrc==='tray'){if(exProgression.length<2)return{error:'Add at least two shapes to the chord tray in Chord shapes, or switch to typed chords.'};return{chords:exProgression.map(x=>({r:x.r,q:x.q,frets:x.frets.slice(),custom:false,label:x.name||chord(x.r,x.q)}))}}
 if(chainSrc==='home'){const H=window.GuitarLabHome?.get();if(!H||H.atoms.length<2)return{error:'Generate a progression in Progression generator first.'};let prev=null;
  return{chords:H.atoms.map(a=>{const r=mod(H.key+a.r),bass=a.bass!=null?mod(H.key+a.bass):null,frets=Array.isArray(a.frets)?a.frets.slice():MG.grip({r,q:a.q,bass,prev});prev=frets;return{r,q:MG.appQuality(a.q),frets,custom:!Array.isArray(a.frets),label:a.label||MG.name(r,a.q,bass)}})}}
 const parsed=MG.parse($('mfChainText').value);if(parsed.bad.length)return{error:'I could not read: '+parsed.bad.join(', ')+'. Write chords like Cmaj7, Am7, F♯m7♭5, G7(♭9), D/F♯.'};
 if(parsed.chords.length<2)return{error:'Type at least two chords, for example: Cmaj7 Am7 Dm9 G7.'};let prev=null;
 return{chords:parsed.chords.map(c=>{const frets=MG.grip({r:c.r,q:c.q,bass:c.bass,prev});prev=frets;return{r:c.r,q:MG.appQuality(c.q),frets,custom:true,label:MG.name(c.r,c.q,c.bass)}})}}
function renderChainChords(){const box=$('mfChainChords');if(!box)return;box.replaceChildren();$('mfChainTextWrap').hidden=chainSrc!=='text';
 const src=chainSourceChords();if(src.error){const p=document.createElement('p');p.className='micro';p.textContent=src.error;box.append(p);$('mfChainGo').disabled=true;return}
 $('mfChainGo').disabled=false;src.chords.forEach((c,i)=>{const chip=document.createElement('button');chip.type='button';chip.className='mfChainChip';chip.title='Hear '+c.label;const b=document.createElement('b');b.textContent=c.label;chip.append(b,window.glChordBox(c.frets));chip.addEventListener('click',async()=>{try{await C.prepareAudio();const t=C.getAudioCtx().currentTime+.03;notesIn(c.frets).forEach((n,k)=>{const s=scheduleMusicalNote(n,t+k*.03,1.2,.2);if(s)ts.sources.push(s)})}catch(e){}});box.append(chip);if(i<src.chords.length-1){const a=document.createElement('span');a.className='mfChainArrow';a.textContent='→';a.setAttribute('aria-hidden','true');box.append(a)}})}
function connectChain(quiet=false){
 const src=chainSourceChords(),status=$('mfChainStatus');if(src.error){status.textContent=src.error;return false}
 const chords=src.chords.slice();if($('mfChainLoop').checked)chords.push({...chords[0],frets:chords[0].frets.slice()});
 stopPlayback();const base0=musicalConfig(),base={...base0,register:base0.register==='auto'?'middle':base0.register},bars=+$('mfChainBars').value||1,per=+$('mfChainNotes').value||6,keep=$('mfChainMotif').checked,eps=chords.map(chainEndpoint);
 let all=[],offset=0,prevTarget=null,shape=null,idx=0,first=null,lastSummary=null;const marks=[],links=[],seed0=Math.floor(Math.random()*1e9)+1;
 const landOn=B=>{if(String(base.target)!=='any')return String(base.target).replace('col:','iv:');const o=[];if(B.third!=null)o.push(['iv:'+B.third,3]);if(B.seventh!=null)o.push(['iv:'+B.seventh,2.2]);if(B.fifth!=null)o.push(['iv:'+B.fifth,1.4]);o.push(['iv:0',1.3]);let t=o.reduce((a,x)=>a+x[1],0)*Math.random();for(const x of o){t-=x[1];if(t<=0)return x[0]}return 'any'};
 for(let k=0;k<eps.length-1;k++){const A=eps[k],B=eps[k+1],common={...base,from:A,to:B,bars,variants:12,motif:'',feature:'off',target:landOn(B)};
  const tries=k===0?[{...common,count:per,seed:seed0},{...common,count:per,target:'any',approach:'auto',seed:seed0+1},{...common,count:Math.max(3,per-2),target:'any',approach:'auto',launch:'auto',seed:seed0+2}]
   :[{...common,count:per+1,placement:'start',launch:'m:'+prevTarget,seedShape:keep&&shape?shape:null,seed:seed0+k*7919},{...common,count:per+1,placement:'start',launch:'m:'+prevTarget,seed:seed0+k*7919+1},{...common,count:per+1,placement:'start',launch:'m:'+prevTarget,target:'any',approach:'auto',seed:seed0+k*7919+2},{...common,count:Math.max(3,per),launch:'auto',target:'any',approach:'auto',seed:seed0+k*7919+3}];
  let v=null,used=null;for(const t of tries){const r=MC.compose(t);if(r.variants.length){v=r.variants[Math.floor(Math.random()*Math.min(3,r.variants.length))];used=t;break}}
  if(!v){status.textContent='Link '+(k+1)+' ('+A.label+' → '+B.label+') does not fit your fret window and string choice. Widen the fret limits or allow more strings, then try again.';return false}
  let evs=cloneFill(v.events);const cont=k>0&&String(used.launch).startsWith('m:');if(cont)evs=evs.filter(e=>e.beat>1e-6);
  evs.forEach(e=>{e.beat+=offset;e.summary=undefined;e.chainLink=k;if(e.melodyIndex!=null)e.melodyIndex=idx++});
  marks.push({beat:offset,frets:A.frets.slice(),name:A.label});
  const pl=v.summary.pitchLine;if(k===0){first=v.summary;if(keep&&pl.length>=3)shape=pl.slice(0,Math.min(3,pl.length-2)).map(m=>m-pl[0])}
  prevTarget=pl.at(-1);lastSummary=v.summary;links.push({from:A.label,to:B.label,start:k===0?v.summary.start:MC.midiName(pl[0]),target:v.summary.target,deg:v.summary.targetDegree,form:v.summary.form,joined:cont});
  all.push(...evs);offset+=v.summary.land}
 marks.push({beat:offset,frets:eps.at(-1).frets.slice(),name:eps.at(-1).label});
 all.sort((a,b)=>a.beat-b.beat);all.forEach(e=>e.land=offset);
 const mel=mfMelody(all),pitchLine=mel.map(x=>x.n.m);
 const summary={...first,form:'Connected progression',formId:'chain',description:'One melody across '+(eps.length)+' chords: every fill starts on the note where the last one landed'+(keep?', and the opening shape returns at each change.':'.'),land:offset,melodyCount:mel.length,pitchLine,rhythmLine:mel.map(x=>x.e.beat),start:first.start,target:lastSummary.target,targetDegree:lastSummary.targetDegree,edited:false,chain:true};
 all[0].summary=summary;all[0].chainInfo={chords:marks,links,src:'Connected '+(MF_SRC_NAME[chainSrc]||'')};ts.chainLinkShown=0;
 mfLoadEndpoint('From',{...chords[0],frets:chords[0].frets.slice()});mfLoadEndpoint('To',{...chords[1],frets:chords[1].frets.slice()});
 ts.events=all;mfCurrent=summary;ts.generation++;ts.active=-1;ts.hidden=ts.challenge;mfEditIndex=-1;mfEditUndo=null;
 ts.caption=eps.map(e=>e.label).join(' → ')+' · one connected line';ts.explanation=explainPhrase(null,null,ts.events,ts.tech);chainLast=Date.now();
 renderPhrase();renderChainLinks();$('mfChainAgain').disabled=false;
 status.textContent='Connected '+eps.length+' chords · '+mel.length+' melody notes over '+Math.round(offset/(summary.pulse||4))+' bars. Press Play to hear the chords under the line; save it in the notebook to keep it.';
 if(!quiet)$('tsPhraseTitle').closest('section').scrollIntoView({behavior:'auto',block:'start'});
 return true}
function renderChainLinks(){const box=$('mfChainLinks');if(!box)return;box.replaceChildren();const info=ts.events[0]?.chainInfo;if(!info)return;
 info.links.forEach((l,k)=>{const li=document.createElement('li');const t=document.createElement('span');t.innerHTML='<b>'+escapeFill(l.from)+' → '+escapeFill(l.to)+'</b> · '+(l.joined?'continues from ':'starts on ')+escapeFill(l.start)+', lands on '+escapeFill(l.target)+' ('+escapeFill(String(l.deg))+' of '+escapeFill(l.to)+')';
  const b=document.createElement('button');b.type='button';b.className='btn small';b.textContent='Work on this link';b.addEventListener('click',()=>{const c=info.chords;const a=chainSourceChords().chords||[];const from=a[k]||null,to=a[k+1]||a[0]||null;if(!from||!to)return;ts.chainLinkShown=k;mfLoadEndpoint('From',{...from,custom:from.custom,label:from.label});mfLoadEndpoint('To',{...to,custom:to.custom,label:to.label});mfSig='';generateMusicalPhrase(1);mfMessage('Loaded link '+(k+1)+' as A → B. Develop it, then reconnect the whole progression when you are ready.')});
  li.append(t,b);box.append(li)})}
function chainExplanation(events){const info=events[0].chainInfo,ki=tsKeyInfo(),rows=['<b>Connected progression.</b> '+escapeFill(events[0].summary?.description||''),'<b>Key reference:</b> '+escapeFill(roots[ki.key]+' '+ki.mode)+'.'];
 info.links.forEach((l,k)=>rows.push('<b>Link '+(k+1)+':</b> '+escapeFill(l.from+' → '+l.to)+' · '+escapeFill(l.form)+' · '+(l.joined?'picks up on ':'opens on ')+escapeFill(l.start)+' and lands on '+escapeFill(l.target)+' ('+escapeFill(String(l.deg))+' of '+escapeFill(l.to)+').'));
 events.forEach((e,i)=>{const notes=e.notes.map(n=>MC.midiName(n.m)+' ['+C.degreeName(n.m-ki.key)+']'+(n.role?' '+n.role:'')).join(' + ')||'rest';rows.push('<b>'+String(i+1)+'.</b> '+escapeFill(notes)+' · '+escapeFill(e.purpose||'')+' · pulse '+(e.beat+1).toFixed(2)+'.')});return rows}
/* Other pages hand a progression to this studio. */
function openChainFrom(source,text){chainSrc=source;if(text!=null)$('mfChainText').value=text;$('mfChainSource').querySelectorAll('[data-src]').forEach(b=>{const on=b.dataset.src===source;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))});
 document.querySelector('nav [data-tab="transLab"]')?.click();renderChainChords();setTimeout(()=>{$('mfChain').scrollIntoView({behavior:'smooth',block:'start'});connectChain(true)},60)}
function initFillExtras(){
 // development moves
 const bar=document.querySelector('.mfVariationBar');if(bar){const more=document.createElement('div');more.className='mfMoves';more.setAttribute('role','group');more.setAttribute('aria-label','More ways to develop this phrase');
  for(const [id,label] of Object.entries(MF_MOVES)){const b=document.createElement('button');b.type='button';b.className='btn small';b.dataset.move=id;b.textContent=label;b.addEventListener('click',()=>{stopPlayback();mfDevelop(id)});more.append(b)}
  bar.after(more);more.querySelectorAll('button').forEach(b=>{b.disabled=!ts.events.length})}
 // loop behaviour
 const loop=$('mfLoop')?.closest('label');if(loop){const l=document.createElement('label');l.className='mfLoopMode';l.innerHTML='Each repeat <select id="mfLoopMode" aria-label="What happens on each loop"><option value="same">plays it the same</option><option value="one">changes one note</option><option value="develop">develops it a little</option><option value="new">is a brand-new idea</option></select>';loop.after(l);
  try{const v=localStorage.getItem('guitarlab-loop-mode');if(v)$('mfLoopMode').value=v}catch(e){}$('mfLoopMode').addEventListener('change',()=>{try{localStorage.setItem('guitarlab-loop-mode',$('mfLoopMode').value)}catch(e){}if($('mfLoopMode').value!=='same')$('mfLoop').checked=true})}
 // articulation: trills and grace notes
 const art=$('mfArt');if(art&&![...art.options].some(o=>o.value==='ornate'))art.append(new Option('Trills & grace notes','ornate'));
 // whole progression panel
 const host=$('mfComposer');if(!host)return;const sec=document.createElement('section');sec.className='panel mfChain';sec.id='mfChain';sec.setAttribute('aria-labelledby','mfChainTitle');
 sec.innerHTML='<div class="mfPanelHeading"><div><span class="eyebrow">More than two chords</span><h2 id="mfChainTitle">Connect a whole progression.</h2></div><span class="mfEdition">One continuous line</span></div>'+
 '<p class="mfLead">Each fill starts on the note where the last one landed, so the progression sounds like one melody instead of chord, fill, chord, fill. It uses the mood, influence, vocabulary, rhythm and fretboard settings above.</p>'+
 '<div class="segmented" id="mfChainSource" role="group" aria-label="Where the chords come from"><button type="button" data-src="tray">My chord tray</button><button type="button" data-src="home">Progression generator</button><button type="button" data-src="text">Type chords</button></div>'+
 '<label class="field" id="mfChainTextWrap" hidden><span>Chords, in order</span><input type="text" id="mfChainText" placeholder="e.g. Cmaj7 Am7 Dm9 G7(b9)" autocomplete="off" spellcheck="false" maxlength="240"></label>'+
 '<div class="mfChainChords" id="mfChainChords" aria-live="polite"></div>'+
 '<div class="mfFields"><label class="field"><span>Bars for each chord</span><select id="mfChainBars"><option value="1">1 bar</option><option value="2">2 bars</option></select></label><label class="field"><span>Melody notes per chord</span><select id="mfChainNotes"></select></label></div>'+
 '<label class="checkRow"><input type="checkbox" id="mfChainMotif" checked> <span>Keep one idea running through: the opening shape returns from each landing note</span></label>'+
 '<label class="checkRow"><input type="checkbox" id="mfChainLoop"> <span>Return to the first chord at the end, so the line can loop</span></label>'+'<div class="mfPickWrap" id="mfChainPick"></div>'+
 '<div class="buttonRow"><button type="button" class="btn primary" id="mfChainGo">✦ Connect the progression</button><button type="button" class="btn" id="mfChainAgain" disabled>↻ Another take</button></div>'+
 '<p class="micro" id="mfChainStatus" aria-live="polite"></p><ol class="mfChainLinks" id="mfChainLinks"></ol>';
 host.after(sec);
 if(window.GuitarLabPicking){const w=$('mfChainPick');w.append('Chords under the line ',window.GuitarLabPicking.select({id:'mfChainPickSel',strum:'Strummed once',onChange:()=>stopPlayback()}))}
 for(let n=3;n<=12;n++)$('mfChainNotes').append(new Option(String(n),String(n)));$('mfChainNotes').value='5';
 try{const st=JSON.parse(localStorage.getItem('guitarlab-chain-v1')||'{}');if(st.src)chainSrc=st.src;if(st.text)$('mfChainText').value=st.text;if(st.bars)$('mfChainBars').value=st.bars;if(st.notes)$('mfChainNotes').value=st.notes;if(st.motif!=null)$('mfChainMotif').checked=!!st.motif;if(st.loop!=null)$('mfChainLoop').checked=!!st.loop}catch(e){}
 if(chainSrc==='tray'&&exProgression.length<2&&!$('mfChainText').value)chainSrc='text';if(chainSrc==='text'&&!$('mfChainText').value)$('mfChainText').value='Cmaj7 Am7 Dm9 G7';
 const save=()=>{try{localStorage.setItem('guitarlab-chain-v1',JSON.stringify({src:chainSrc,text:$('mfChainText').value,bars:$('mfChainBars').value,notes:$('mfChainNotes').value,motif:$('mfChainMotif').checked,loop:$('mfChainLoop').checked}))}catch(e){}};
 $('mfChainSource').querySelectorAll('[data-src]').forEach(b=>{const on=b.dataset.src===chainSrc;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on));b.addEventListener('click',()=>{chainSrc=b.dataset.src;$('mfChainSource').querySelectorAll('[data-src]').forEach(x=>{const o=x===b;x.classList.toggle('on',o);x.setAttribute('aria-pressed',String(o))});save();renderChainChords()})});
 $('mfChainText').addEventListener('input',()=>{save();clearTimeout(renderChainChords.t);renderChainChords.t=setTimeout(renderChainChords,250)});
 ['mfChainBars','mfChainNotes','mfChainMotif','mfChainLoop'].forEach(id=>$(id).addEventListener('change',save));
 $('mfChainGo').addEventListener('click',()=>connectChain());$('mfChainAgain').addEventListener('click',()=>connectChain());
 document.querySelector('nav [data-tab="transLab"]')?.addEventListener('click',()=>setTimeout(renderChainChords,0));
 renderChainChords();
 // the chord tray can hand its shapes straight to this panel
 const clear=$('exProgressionClear');if(clear){const go=document.createElement('button');go.type='button';go.className='btn small primary';go.id='exProgressionConnect';go.textContent='Connect them with a melody →';go.addEventListener('click',()=>{if(exProgression.length<2){exProgressionStatus('Add at least two shapes first.');return}openChainFrom('tray')});
  const smooth=document.createElement('button');smooth.type='button';smooth.className='btn small';smooth.id='exProgressionSmooth';smooth.textContent='Smooth the voice leading';smooth.title='Re-voice each chord so it moves as little as possible from the one before. Undo is available.';
  smooth.addEventListener('click',()=>{if(exProgression.length<2){exProgressionStatus('Add at least two shapes first.');return}exProgressionUndo={items:exProgression.map(x=>({...x,frets:x.frets.slice()})),active:exProgressionActive};let prev=exProgression[0].frets,moved=0;
   exProgression=exProgression.map((x,i)=>{if(i===0)return x;const pcs=x.frets.map((f,s)=>f==null?null:mod(T[s]+f)).filter(v=>v!=null),low=x.frets.findIndex(f=>f!=null),bass=low>=0?mod(T[low]+x.frets[low]):x.r,frets=MG.grip({r:x.r,pcs,bass,prev});prev=frets;if(frets.join()!==x.frets.join())moved++;return{...x,frets}});
   persistExProgression(moved?'Re-voiced '+moved+' chord'+(moved>1?'s':'')+' to move less between changes. Undo restores your shapes.':'Your shapes already move smoothly.');renderExProgression()});
  const play=document.createElement('button');play.type='button';play.className='btn small';play.id='exProgressionPlay';play.textContent='▶ Play the tray';
  play.addEventListener('click',async()=>{if(exProgression.length<1)return;stopPlayback();try{await C.prepareAudio();const ctx=C.getAudioCtx(),bpm=Number($('tsBpm')?.value)||80,bar=4*60/bpm,t0=ctx.currentTime+.08;
   exProgression.forEach((x,k)=>{for(let h=0;h<2;h++)notesIn(x.frets).forEach((n,j)=>{const s=scheduleMusicalNote(n,t0+k*bar+h*bar/2+j*(h?.012:.026),bar*(h?.45:.5),h?.13:.19);if(s)ts.sources.push(s)})});exProgressionStatus('Playing '+exProgression.length+' chords at '+bpm+' BPM.')}catch(e){exProgressionStatus('Audio could not start.')}});
  clear.before(play,go,smooth)}
 const updateTrayButtons=()=>{const n=exProgression.length;['exProgressionConnect','exProgressionSmooth','exProgressionPlay'].forEach(id=>{const b=$(id);if(b)b.hidden=n<(id==='exProgressionPlay'?1:2)})};
 const list=$('exProgressionList');if(list)new MutationObserver(()=>{updateTrayButtons();if(chainSrc==='tray')renderChainChords()}).observe(list,{childList:true});updateTrayButtons();
 const openPair=(a,b)=>{if(!validFillEndpoint(a)||!validFillEndpoint(b))return false;document.querySelector('nav [data-tab="transLab"]')?.click();stopPlayback();mfLoadEndpoint('From',{...a,frets:a.frets.slice()});mfLoadEndpoint('To',{...b,frets:b.frets.slice()});mfSig='';generateMusicalPhrase(1);mfMessage('Loaded '+(a.label||'A')+' → '+(b.label||'B')+'. Each idea is a melodic fill for this change; Another idea → for more.');setTimeout(()=>{const h=$('tsPhraseTitle');if(h)h.closest('section').scrollIntoView({behavior:'smooth',block:'start'})},60);return true};
 window.GuitarLabFillChain={open:openChainFrom,connect:connectChain,develop:mfDevelop,moves:MF_MOVES,pair:openPair};
}

initMusicalStudio();initMusicalNotebook();initFillExtras();
window.addEventListener('pagehide',stopPlayback);
window.GuitarLabExplorer={enumerate,shapeInfo};
})();
