/* ===== Find my key: which key (and mode) does the melody sit in? =====
   Weights tuned on 24 folk/pop tunes and lines in 3 keys (96%), checked on 12 more (92%); misses are half-phrase excerpts. 
   Scores all 72 keys (12 tonics x major, minor, Dorian, Phrygian, Lydian, Mixolydian) by how many of the notes fit the
   scale (length- and beat-weighted), how well the weighted notes match a key profile (Krumhansl-Kessler, modes with
   their colour degree swapped in), and where home is heard: the tonic chord on the downbeats, the first and last note.
   "Use" changes the key without moving any note (the key select normally transposes the line). */
const HZ_KF_DEG=['1','♭2','2','♭3','3','4','♯4','5','♭6','6','♭7','7'];
const HZ_KF_NAME={major:'major',minor:'minor',dorian:'Dorian',phrygian:'Phrygian',lydian:'Lydian',mixolydian:'Mixolydian'};
const HZ_KF_PRIOR={major:.45,minor:0,dorian:-.1,phrygian:-.45,lydian:-.45,mixolydian:-.35};
const HZ_KF_COLOUR={dorian:[9,'the bright 6','minor'],phrygian:[1,'the dark ♭2','minor'],lydian:[6,'the floating ♯4','major'],mixolydian:[10,'the bluesy ♭7','major']};
const HZ_KF_KKM=[6.35,2.23,3.48,2.33,4.38,4.09,2.52,5.19,2.39,3.66,2.29,2.88],HZ_KF_KKm=[6.33,2.68,3.52,5.38,2.60,3.53,2.54,4.75,3.98,2.69,3.34,3.17];
const hzKfSw=(a,i,j)=>{const b=a.slice();[b[i],b[j]]=[b[j],b[i]];return b};
const HZ_KF_PROF={major:HZ_KF_KKM,minor:HZ_KF_KKm,dorian:hzKfSw(HZ_KF_KKm,8,9),phrygian:hzKfSw(HZ_KF_KKm,1,2),lydian:hzKfSw(HZ_KF_KKM,5,6),mixolydian:hzKfSw(HZ_KF_KKM,10,11)};
function hzKfCorr(h,prof,t){let mx=0,my=0;for(let i=0;i<12;i++){mx+=h[(t+i)%12];my+=prof[i]}mx/=12;my/=12;let n=0,dx=0,dy=0;for(let i=0;i<12;i++){const a=h[(t+i)%12]-mx,b=prof[i]-my;n+=a*b;dx+=a*a;dy+=b*b}return dx&&dy?n/Math.sqrt(dx*dy):0}
function hzKfNotes(){return hzTiming().filter(o=>!o.n.ph&&o.n.m!=null&&!(o.n.x&&(o.n.x.dead||o.n.x.perc))).map(o=>({m:o.n.m,len:o.n.len,t:o.t,with:(o.n.with||[]).filter(e=>!e.gen&&e.m!=null).map(e=>e.m)}))}
function hzKfRank(notes){notes=notes||hzKfNotes();if(!notes.length)return [];const bar=hzBarLen(),beat=hzBeatLen(),h=new Array(12).fill(0),db=new Array(12).fill(0);
 notes.forEach((n,k)=>{let w=Math.max(.25,Math.min(n.len,4));const ph=n.t%bar;if(ph<1e-6||bar-ph<1e-6){w*=1.6;db[mod(n.m)]+=1}else if(Math.abs(n.t/beat-Math.round(n.t/beat))<1e-6)w*=1.15;if(k===0)w*=1.3;if(k===notes.length-1)w*=1.35;h[mod(n.m)]+=w;n.with.forEach(e=>{h[mod(e)]+=w*.4})});
 const tot=h.reduce((a,b)=>a+b,0)||1,dbt=db.reduce((a,b)=>a+b,0),first=mod(notes[0].m),last=mod(notes[notes.length-1].m),pcs=new Set(notes.map(n=>mod(n.m))),out=[];
 for(let t=0;t<12;t++)for(const mode in HZ_SCALES){const sc=new Set(HZ_SCALES[mode].map(x=>mod(t+x)));let fit=0;const outside=[];
  for(let p=0;p<12;p++){if(!h[p])continue;if(sc.has(p))fit+=h[p];else if(mode==='minor'&&mod(p-t)===11)fit+=h[p]*.85}
  notes.forEach(n=>{const p=mod(n.m);if(!sc.has(p)&&!(mode==='minor'&&mod(p-t)===11))outside.push(p)});fit/=tot;
  const tri=[t,mod(t+HZ_SCALES[mode][2]),mod(t+7)];let ev=0;if(last===t)ev+=1.1;else if(last===tri[2])ev+=.6;else if(tri.includes(last))ev+=.1;if(first===t)ev+=.35;else if(tri.includes(first))ev+=.1;
  const dbTri=dbt?tri.reduce((a,p)=>a+db[p],0)/dbt:0;ev+=1.1*h[t]/tot+1.3*tri.reduce((a,p)=>a+h[p],0)/tot+1.2*hzKfCorr(h,HZ_KF_PROF[mode],t)+(dbt>=2?1.8*dbTri:0);
  const col=HZ_KF_COLOUR[mode],hasCol=!col||pcs.has(mod(t+col[0]));
  const away=col&&last!==t&&first!==t?-.6:0;
  out.push({t,mode,score:8.5*fit+ev+HZ_KF_PRIOR[mode]+away+(hasCol?0:-.6),fit,outside,hasCol,first,last,dbTri,dbt,n:notes.length,raised7:mode==='minor'&&pcs.has(mod(t+11))})}
 return out.sort((a,b)=>b.score-a.score)}
function hzKfKeyName(t){const o=[...$('hzKey').options].find(x=>+x.value===t);return o?o.textContent.trim():C.noteName(60+t).replace(/\d/g,'')}
function hzKfLabel(c){return hzKfKeyName(c.t)+' '+HZ_KF_NAME[c.mode]}
function hzKfSpell(c,p){const r=mod(p-c.t),dg=HZ_KF_DEG[r],num=+dg.replace(/[♭♯]/g,''),L='CDEFGAB',NAT=[0,2,4,5,7,9,11],tn=hzKfKeyName(c.t),li=(L.indexOf(tn[0])+num-1)%7,d=mod(p-NAT[li]);
 return d===0?L[li]:d===1?L[li]+'♯':d===11?L[li]+'♭':C.noteName(60+p).replace(/\d/g,'')}
function hzKfWhy(c){const nm=hzKfLabel(c),N=c.n,parts=[];const uniq=[...new Set(c.outside)];
 if(!uniq.length)parts.push(`All ${N} note${N===1?'':'s'} ${N===1?'is':'are'} in ${nm}${c.raised7?' (counting the raised 7 that minor tunes use to lead home)':''}`);
 else parts.push(`${N-c.outside.length} of ${N} notes are in ${nm} (outside: ${uniq.map(p=>`${HZ_KF_DEG[mod(p-c.t)]} ${hzKfSpell(c,p)}`).join(', ')})`);
 const home=hzKfSpell(c,c.t);parts.push(c.last===c.t?`it ends on ${home}, the home note`:c.first===c.t?`it starts on ${home}, the home note`:c.dbt>=2&&c.dbTri>=.5?`its strong beats land on the notes of the ${home} home chord`:`${home} feels like home`);
 let s=parts.join(', and ')+'.';const col=HZ_KF_COLOUR[c.mode];if(col&&c.hasCol)s+=` The ${hzKfSpell(c,mod(c.t+col[0]))} (${col[1]}) is what makes it ${HZ_KF_NAME[c.mode]} rather than plain ${col[2]}.`;return s}
/* the best few that are really different choices (a mode only when its colour note is there) */
function hzKfPicks(r){const best=r[0],res=[best];for(const c of r.slice(1)){if(res.length>=3)break;if(!c.hasCol||c.fit<.88||best.score-c.score>2.2)continue;if(res.some(x=>x.t===c.t&&x.mode===c.mode))continue;res.push(c)}return res}
function hzKfCur(r){const {K}=hzKey(),m=hzModal();return r.find(c=>c.t===K&&c.mode===m)}
function hzKfUse(c){const nm=hzKfLabel(c);hzSnapshot();hz.lastK=c.t;hz.lastMode=c.mode;$('hzKey').value=String(c.t);$('hzMode').value=c.mode;hz.kf=null;hz.kfSig=null;hzRenderPad();hzChanged();hz.kf=null;hz.kfNote=`Key set to ${nm}. Your notes stayed where they were.`;hzKfRender();
 hzSay(`Key set to ${nm}. Your notes stayed exactly where they were; the degree numbers and the chords now follow ${nm}. Undo puts the old key back.`)}
function hzKfSig(){return hz.notes.map(n=>n.m).join(',')+'|'+$('hzKey').value+$('hzMode').value}
function hzKfRender(){const box=$('hzKeyFind');if(!box)return;box.replaceChildren();const st=hz.kf;
 if(hz.kfNote){const m=el('div','hzKFMsg');m.append(el('span','',hz.kfNote),btn('↶ Undo','btn small',()=>hzUndoStep(),'Put the key (and your notes) back'));box.append(m)}
 const findBtn=btn('Find my key','btn small hzKfBtn',()=>{hz.kf=hz.kf==='open'?null:'open';hzKfRender()},'Listens to your melody and suggests the key it sits in');findBtn.setAttribute('aria-expanded',st==='open'?'true':'false');
 if(!st){box.append(findBtn);return}
 const card=el('div','hzKFCard'+(st==='hint'?' hzKFHint':''));box.append(card);const notes=hzKfNotes();
 const close=btn('✕','btn small hzKfX',()=>{if(st==='hint')hz.kfSig=hzKfSig();hz.kf=null;hzKfRender()},st==='hint'?'Keep the key you chose':'Close');
 if(notes.length<4){card.append(el('div','hzKFHead'),el('p','micro','Add at least 4 notes and I’ll listen for where home is.'));card.firstChild.append(el('b','','Find my key'),close);return}
 const r=hzKfRank(notes),picks=hzKfPicks(r),cur=hzKfCur(r),best=picks[0],curName=hzKfLabel(cur),isCur=best.t===cur.t&&best.mode===cur.mode;
 const head=el('div','hzKFHead');head.append(el('b','',st==='hint'?`Your notes look like ${hzKfLabel(best)}`:isCur?`${curName} fits best`:`Sounds like ${hzKfLabel(best)}`),close);card.append(head);
 if(st==='hint'){const outN=cur.outside.length;card.append(el('p','micro',`${outN} of ${cur.n} notes are outside ${curName}, so the degree numbers and chords will sound odd. ${hzKfWhy(best)}`))}
 else card.append(el('p','micro',hzKfWhy(best)));
 const row=el('div','hzKFRow');card.append(row);
 if(!isCur){const u=btn(`Use ${hzKfLabel(best)}`,'btn small primary',()=>hzKfUse(best),hzKfWhy(best));row.append(u)}
 const alts=picks.slice(1).filter(c=>!(c.t===cur.t&&c.mode===cur.mode));
 if(alts.length){row.append(el('span','micro hzKFOr',isCur||st!=='hint'?'Also fits:':'Or:'));alts.forEach(c=>row.append(btn(hzKfLabel(c),'',()=>hzKfUse(c),hzKfWhy(c))))}
 if(st==='hint')row.append(btn(`Keep ${curName}`,'',()=>{hz.kfSig=hzKfSig();hz.kf=null;hzKfRender()},'Keep the key you chose; this won’t ask again for this line'));
 card.append(el('p','micro hzKFNote',isCur?'Your current key already fits; the others are there if you want a different home.':'Your notes stay exactly where they are; only the key changes, and with it the degree numbers and the chords.'))}
/* a gentle nudge when the line clearly sits in another key */
function hzKfAuto(){if(!$('hzKeyFind'))return;if(hz.kfNote){hz.kfNote=null;hzKfRender()}if(hz.kf==='open'){hzKfRender();return}const notes=hzKfNotes();let want=false;
 if(notes.length>=5&&hz.kfSig!==hzKfSig()){const r=hzKfRank(notes),cur=hzKfCur(r),best=r[0];want=!!cur&&cur.fit<.8&&best.fit>=Math.max(.92,cur.fit+.15)&&!(best.t===cur.t&&best.mode===cur.mode)}
 const nw=want?'hint':null;if(nw!==hz.kf||nw){hz.kf=nw;hzKfRender()}}
{const _hzKfCh=hzChanged;hzChanged=function(){const r=_hzKfCh.apply(this,arguments);hz.lastMode=$('hzMode').value;try{hzKfAuto()}catch(e){}return r}}
window.GuitarLabHzKey={rank:()=>hzKfRank().slice(0,6).map(c=>({key:hzKfLabel(c),t:c.t,mode:c.mode,fit:+c.fit.toFixed(3),score:+c.score.toFixed(2),why:hzKfWhy(c)})),picks:()=>hzKfPicks(hzKfRank()).map(hzKfLabel)};
hzKfRender();
/* changing Scale: remember the old one so Undo can bring it back (the Key select has its own handler, see harm/inject.py) */
hz.lastMode=$('hzMode').value;
$('hzMode').addEventListener('change',()=>{const nw=$('hzMode').value,old=hz.lastMode||'major';if(nw!==old){hzSnapshot(null,old);hz.lastMode=nw}});
