/* ===== Variations (H10), motif development (H11), lead to a note (H12), phrase fingering (H13) ===== */
function hzRng(seed){let a=(seed>>>0)||1;return ()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const hzPickR=(r,a)=>a[Math.floor(r()*a.length)];
function hzClone(o){return JSON.parse(JSON.stringify(o))}
/* the phrase to work on: the selected notes (first to last) or the whole line */
function hzPhrase(minSel){const tm=hzTiming();if(!tm.length)return null;const sel=hzSelNotes();let a=0,b=tm.length-1,whole=true;
 if(sel.length>=(minSel||2)){const ix=sel.map(n=>hz.notes.indexOf(n)).filter(i=>i>=0).sort((x,y)=>x-y);a=ix[0];b=ix.at(-1);whole=a===0&&b===tm.length-1}
 const t0=tm[a].t,t1=Math.max(...tm.slice(a,b+1).map(o=>o.t+o.n.len));
 return {a,b,t0,t1,span:+(t1-t0).toFixed(4),whole,count:b-a+1,ev:tm.slice(a,b+1).map(o=>({m:o.n.m,len:o.n.len,t:+(o.t-t0).toFixed(4),src:o.n,ph:!!o.n.ph}))}}
/* scale + chord helpers */
function hzInScale(m){return hzScalePcs().includes(mod(m))}
function hzDia(m,k){if(!k)return m;const S=hzScalePcs(),d=Math.sign(k);let x=m,n=Math.abs(k);while(n>0){x+=d;if(S.includes(mod(x)))n--}return x}
function hzDiaDist(a,b){if(a===b)return 0;const S=hzScalePcs(),d=Math.sign(b-a);let n=0;for(let x=a+d;d>0?x<=b:x>=b;x+=d)if(S.includes(mod(x)))n++;return d*n}
function hzChordPcsAt(t){if(hz.prog){const o=hzProgAt(t);if(o)return o.c.pcs.slice()}const opt=curOpt(),A=window.GuitarLabArrange,tm=hzTiming();
 if(opt&&opt.segs&&A&&tm.length){let i=tm.filter(o=>o.t<=t+1e-6).length-1;if(i<0)i=0;let si=-1;opt.segs.forEach((s,k)=>{if(s.start<=i)si=k});const sl=opt.slots&&opt.slots[si];if(sl&&sl.ch)try{return A.chordPcs(sl.ch)}catch(e){}}
 const {K,mode}=hzKey();return (mode==='minor'?[0,3,7]:[0,4,7]).map(x=>mod(K+x))}
function hzStrongAt(t){const L=hzBarLen(),q=((t%L)+L)%L;return q<1e-6||(L===4&&Math.abs(q-2)<1e-6)||(L===6&&Math.abs(q-3)<1e-6)}
function hzOnBeat(t){return Math.abs(t-Math.round(t))<1e-6}
const HZ_LO=40,HZ_HI=88;
/* make real notes from events (copying what makes sense from the source notes) and find playable positions */
function hzNotesFromEv(ev,startT){let pf=null,ps=null;return ev.map((e,k)=>{const src=e.src||{};const n=hzClone({...src,with:undefined});
  delete n.ring;if(e.m!==src.m||e.fresh){delete n.bend;delete n.bt;delete n.slin;delete n.slout;if(n.x){delete n.x.harm;delete n.x.sid;delete n.x.gf}if(src.with&&e.m-src.m!==0&&(e.m-src.m)%12===0&&!e.fresh)n.with=src.with.map(w=>({...hzClone(w),m:w.m+(e.m-src.m)}))}else if(src.with)n.with=hzClone(src.with);
  if(e.fresh){delete n.conn;delete n.tie;delete n.leg;delete n.vib;delete n.acc;n.chord=false;if(n.x){['grace','gt','tr','trf','trem','swell'].forEach(q=>delete n.x[q])}}
  if(e.len!==src.len&&n.conn==='tie')delete n.conn;
  n.m=e.m;n._m=e.m;n.len=+e.len.toFixed(4);n.gap=0;if(e.ph)n.ph=true;else delete n.ph;
  if(e.tech)Object.entries(e.tech).forEach(([k2,v])=>{if(k2==='x')n.x={...(n.x||{}),...v};else if(v==null)delete n[k2];else n[k2]=v});
  if(n.x&&!Object.keys(n.x).length)delete n.x;
  const keep=src.s!=null&&src.f!=null&&!e.fresh&&e.m===src.m&&T[src.s]+src.f===e.m;
  if(keep){n.s=src.s;n.f=src.f}else{const p=hzPos(e.m,pf,ps);if(p){n.s=p.s;n.f=p.f}}
  pf=n.f;ps=n.s;return {n,t:+(startT+e.t).toFixed(4)}}).map((o,k,arr)=>{const nx=arr[k+1];if(hzSameStr(hzConn(o.n))&&nx){const f2=nx.n.m-T[o.n.s];if(f2>=0&&f2<=20&&!nx.n.with){nx.n.s=o.n.s;nx.n.f=f2}else delete o.n.conn}return o})}
/* put new phrase notes in place of [a..b] (replace) or after it (add) */
function hzPutPhrase(P,ev,how){if(hzLockBlock())return false;hzSnapshot();const tm=hzTiming(),span=Math.max(...ev.map(e=>e.t+e.len));let list,at;
 if(how==='replace'){const keep=tm.filter((o,i)=>i<P.a||i>P.b);const d=span-P.span;keep.forEach(o=>{if(o.t>=P.t1-1e-6)o.t=+(o.t+d).toFixed(4)});at=P.t0;list=keep}
 else{at=how==='end'?Math.max(P.t1,hzEndBeat()):P.t1;list=tm.map(o=>({...o}));if(how!=='end')list.forEach(o=>{if(o.t>=at-1e-6)o.t=+(o.t+span).toFixed(4)})}
 const add=hzNotesFromEv(ev,at);hzWriteTimeline([...list,...add]);hzSelectSet(add.map(o=>o.n));hzChanged();return add.map(o=>o.n)}
/* hear a candidate in place without changing the line */
function hzAudition(P,ev,how){const keepN=hz.notes,keepL=hz.lead;try{hz.notes=hzClone(hz.notes);const tm=hzTiming(),span=Math.max(...ev.map(e=>e.t+e.len));let list,at;
  if(how==='replace'){list=tm.filter((o,i)=>i<P.a||i>P.b);const d=span-P.span;list.forEach(o=>{if(o.t>=P.t1-1e-6)o.t=+(o.t+d).toFixed(4)});at=P.t0}else{at=how==='end'?Math.max(P.t1,hzEndBeat()):P.t1;list=tm.map(o=>({...o}));if(how!=='end')list.forEach(o=>{if(o.t>=at-1e-6)o.t=+(o.t+span).toFixed(4)})}
  const add=hzNotesFromEv(ev,at);hzWriteTimeline([...list,...add]);const from=how==='replace'?P.t0:Math.max(0,how==='end'?at:P.t0);hzPlayFrom('mel',from,null,{range:[from,at+span+.05],loop:false,noCount:true})}
 catch(e){console.warn(e)}finally{hz.notes=keepN;hz.lead=keepL}}
function hzAuditionOriginal(P){hzPlayFrom('mel',P.t0,null,{range:[P.t0,P.t1+.05],loop:false,noCount:true})}
/* little picture of a phrase: faint original, candidate on top, changed notes in the accent colour */
function hzMiniRoll(ev,orig,W,H){W=W||236;H=H||62;const all=[...ev,...(orig||[])];const lo=Math.min(...all.map(e=>e.m))-1,hi=Math.max(...all.map(e=>e.m))+1,span=Math.max(...all.map(e=>e.t+e.len),.5);
 const X=t=>4+t/span*(W-8),Y=m=>H-5-(m-lo)/Math.max(1,hi-lo)*(H-12);const NS='http://www.w3.org/2000/svg',svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.setAttribute('class','hzMini');svg.setAttribute('aria-hidden','true');
 const bar=hzBarLen();for(let b=bar;b<span-1e-6;b+=bar){const l=document.createElementNS(NS,'line');l.setAttribute('x1',X(b));l.setAttribute('x2',X(b));l.setAttribute('y1',2);l.setAttribute('y2',H-2);l.setAttribute('class','mb');svg.append(l)}
 const key=e=>Math.round(e.t*1e3)+':'+e.m;const O=new Set((orig||[]).map(key));
 (orig||[]).forEach(e=>{const r=document.createElementNS(NS,'rect');r.setAttribute('x',X(e.t));r.setAttribute('y',Y(e.m)-2.5);r.setAttribute('width',Math.max(3,X(e.t+e.len)-X(e.t)-1.5));r.setAttribute('height',5);r.setAttribute('rx',2);r.setAttribute('class','mo');svg.append(r)});
 ev.forEach(e=>{const r=document.createElementNS(NS,'rect');r.setAttribute('x',X(e.t));r.setAttribute('y',Y(e.m)-3);r.setAttribute('width',Math.max(3,X(e.t+e.len)-X(e.t)-1.5));r.setAttribute('height',6);r.setAttribute('rx',2.5);r.setAttribute('class',orig&&!O.has(key(e))?'mn ch':'mn');svg.append(r)});return svg}
function hzCards(p,cands,o){const g=el('div','hzGal');cands.forEach((c,k)=>{const card=el('div','hzGalCard');const top=el('div','hzGalTop');top.append(el('b','',c.name||`Option ${k+1}`),el('span','hzGalMeta',c.meta||''));card.append(top,hzMiniRoll(c.ev,o.orig),el('p','hzGalTags',c.tags&&c.tags.length?c.tags.join(' · '):(c.desc||'')));
  const a=el('div','hzGalActs');a.append(btn('▶ Hear','btn small',()=>o.hear(c),'Hear it in place (your line doesn’t change)'));(o.acts||[]).forEach(([lab,fn,tip,primary])=>a.append(btn(lab,'btn small'+(primary?' primary':''),()=>fn(c),tip)));card.append(a);g.append(card)});p.append(g)}
/* ---------- H10 variations ---------- */
const HZ_VAR_KINDS=[['rhythm','Rhythm'],['pitch','Pitches'],['end','Ending'],['orn','Ornaments'],['reg','Register']];
function hzVOpt(){if(!hz.vOpt){let o=null;try{o=JSON.parse(localStorage.getItem('guitarlab-hz-vary')||'null')}catch(e){}hz.vOpt=Object.assign({kinds:['rhythm','pitch'],amt:'medium',keepFirst:true,keepLast:true,beats:true},o||{})}return hz.vOpt}
function hzVOptSave(){try{localStorage.setItem('guitarlab-hz-vary',JSON.stringify(hz.vOpt))}catch(e){}}
const hzContig=(a,b)=>a&&b&&Math.abs(a.t+a.len-b.t)<1e-4;
function hzFreeIdx(ev,o,P,{end,strongOK=true}={}){return ev.map((e,i)=>i).filter(i=>{if(o.keepFirst&&i===0)return false;if(o.keepLast&&!end&&i===ev.length-1)return false;if(!strongOK&&o.beats&&hzStrongAt(P.t0+ev[i].t))return false;return true})}
const HZ_VOPS={
 rhythm:[
  (ev,P,o,r)=>{const c=ev.map((e,i)=>i).filter(i=>ev[i+1]&&hzContig(ev[i],ev[i+1])&&Math.abs(ev[i].len-ev[i+1].len)>1e-4);if(!c.length)return null;const i=hzPickR(r,c);const a=ev[i],b=ev[i+1];const la=b.len,lb=a.len;a.len=la;b.t=+(a.t+la).toFixed(4);b.len=lb;return {ev,tag:'Long and short swapped'}},
  (ev,P,o,r)=>{const c=ev.map((e,i)=>i).filter(i=>ev[i+1]&&hzContig(ev[i],ev[i+1])&&Math.abs(ev[i].len-ev[i+1].len)<1e-4&&ev[i].len>=.5);if(!c.length)return null;const i=hzPickR(r,c),L=ev[i].len;ev[i].len=+(L*1.5).toFixed(4);ev[i+1].t=+(ev[i+1].t+L*.5).toFixed(4);ev[i+1].len=+(L*.5).toFixed(4);return {ev,tag:'Dotted rhythm'}},
  (ev,P,o,r)=>{const c=ev.map((e,i)=>i).filter(i=>ev[i].len>=.5&&!(o.keepLast&&i===ev.length-1&&ev[i].len<1));if(!c.length)return null;c.sort((x,y)=>ev[y].len-ev[x].len);const i=r()<.6?c[0]:hzPickR(r,c),e=ev[i],h=+(e.len/2).toFixed(4);const nx=ev[i+1];let m2=e.m;if(r()<.55&&nx&&nx.m!==e.m)m2=hzDia(e.m,Math.sign(nx.m-e.m));e.len=h;ev.splice(i+1,0,{m:m2,len:h,t:+(e.t+h).toFixed(4),src:e.src,fresh:true});return {ev,tag:m2===e.m?'Repeated note':'Split into two notes'}},
  (ev,P,o,r)=>{if(ev.length<4)return null;const c=ev.map((e,i)=>i).filter(i=>ev[i+1]&&hzContig(ev[i],ev[i+1])&&!(o.keepLast&&i+1===ev.length-1)&&!(o.keepFirst&&i===0&&false));if(!c.length)return null;const i=hzPickR(r,c);ev[i].len=+(ev[i].len+ev[i+1].len).toFixed(4);ev.splice(i+1,1);return {ev,tag:'Fewer notes'}},
  (ev,P,o,r)=>{const c=ev.map((e,i)=>i).filter(i=>i>0&&hzOnBeat(P.t0+ev[i].t)&&hzContig(ev[i-1],ev[i])&&ev[i-1].len>=.75);if(!c.length)return null;const i=hzPickR(r,c),s=ev[i-1].len>=1?.5:.25;ev[i-1].len=+(ev[i-1].len-s).toFixed(4);ev[i].t=+(ev[i].t-s).toFixed(4);ev[i].len=+(ev[i].len+s).toFixed(4);return {ev,tag:'Pushed ahead of the beat'}},
  (ev,P,o,r)=>{const c=ev.map((e,i)=>i).filter(i=>i<ev.length-1&&ev[i].len>=1);if(!c.length)return null;const i=hzPickR(r,c);ev[i].len=+(ev[i].len/2).toFixed(4);return {ev,tag:'A breath (short rest)'}}],
 pitch:[
  (ev,P,o,r)=>{const c=hzFreeIdx(ev,o,P,{strongOK:false});if(!c.length)return null;const i=hzPickR(r,c),e=ev[i];const d=r()<.5?1:-1;e.m=hzDia(e.m,d);return {ev,tag:'Neighbour notes'}},
  (ev,P,o,r)=>{const c=ev.map((e,i)=>i).filter(i=>ev[i+1]&&hzContig(ev[i],ev[i+1])&&ev[i].len>=.5&&Math.abs(hzDiaDist(ev[i].m,ev[i+1].m))===2);if(!c.length)return null;const i=hzPickR(r,c),e=ev[i],h=+(e.len/2).toFixed(4);e.len=h;ev.splice(i+1,0,{m:hzDia(e.m,Math.sign(ev[i+1].m-e.m)),len:h,t:+(e.t+h).toFixed(4),src:e.src,fresh:true});return {ev,tag:'Passing notes'}},
  (ev,P,o,r)=>{const c=hzFreeIdx(ev,o,P).filter(i=>hzStrongAt(P.t0+ev[i].t)||ev[i].len>=1);if(!c.length)return null;const i=hzPickR(r,c),e=ev[i],pcs=hzChordPcsAt(P.t0+e.t);const opts=[];for(let d=-7;d<=7;d++)if(d&&pcs.includes(mod(e.m+d)))opts.push(e.m+d);if(!opts.length)return null;opts.sort((a,b)=>Math.abs(a-e.m)-Math.abs(b-e.m));e.m=opts[r()<.7?0:Math.min(1,opts.length-1)];return {ev,tag:'Other chord tones'}},
  (ev,P,o,r)=>{const n=ev.length;if(n<3)return null;const w=Math.min(n-1,2+Math.floor(r()*3)),lo=o.keepFirst?1:0,hi=n-(o.keepLast?1:0)-w;if(hi<lo)return null;const s=lo+Math.floor(r()*(hi-lo+1)),d=r()<.5?1:-1;for(let k=s;k<s+w;k++)ev[k].m=hzDia(ev[k].m,d);return {ev,tag:d>0?'Part moved up a step':'Part moved down a step'}},
  (ev,P,o,r)=>{const n=ev.length;if(n<3)return null;const w=Math.min(n-(o.keepFirst?1:0)-(o.keepLast?1:0),3+Math.floor(r()*3));if(w<2)return null;const lo=o.keepFirst?1:0,hi=n-(o.keepLast?1:0)-w;if(hi<lo)return null;const s=lo+Math.floor(r()*(hi-lo+1)),piv=ev[s].m;for(let k=s+1;k<s+w;k++)ev[k].m=hzDia(piv,-hzDiaDist(piv,ev[k].m));return {ev,tag:'Contour turned upside down'}},
  (ev,P,o,r)=>{const c=hzFreeIdx(ev,o,P).filter(i=>i>0&&i<ev.length-1);if(!c.length)return null;const i=hzPickR(r,c),e=ev[i],d=e.m+12<=HZ_HI&&(r()<.5||e.m-12<HZ_LO)?12:-12;if(e.m+d<HZ_LO||e.m+d>HZ_HI)return null;e.m+=d;return {ev,tag:'Octave jump'}}],
 end:[
  (ev,P,o,r)=>{const e=ev.at(-1),pcs=hzChordPcsAt(P.t0+e.t),{K}=hzKey();const opts=[];for(let d=-7;d<=7;d++)if(d&&pcs.includes(mod(e.m+d)))opts.push(e.m+d);if(!opts.length)return null;opts.sort((a,b)=>(mod(a-K)===0?-3:0)+Math.abs(a-e.m)-((mod(b-K)===0?-3:0)+Math.abs(b-e.m)));e.m=opts[r()<.6?0:Math.min(1,opts.length-1)];return {ev,tag:`Ends on ${DN(mod(e.m-K))}`}},
  (ev,P,o,r)=>{const n=ev.length;if(n<2)return null;const p=ev[n-2],e=ev[n-1];if(p.len<.5||!hzContig(p,e))return null;const h=+(p.len/2).toFixed(4);p.len=h;const d=r()<.5?1:-1;ev.splice(n-1,0,{m:hzDia(e.m,d),len:h,t:+(p.t+h).toFixed(4),src:p.src,fresh:true});return {ev,tag:d>0?'Steps down into the last note':'Steps up into the last note'}},
  (ev,P,o,r)=>{const n=ev.length;if(n<2)return null;const p=ev[n-2],e=ev[n-1];if(!hzContig(p,e)||p.len<.75||!hzOnBeat(P.t0+e.t))return null;const s=p.len>=1?.5:.25;p.len=+(p.len-s).toFixed(4);e.t=+(e.t-s).toFixed(4);e.len=+(e.len+s).toFixed(4);return {ev,tag:'Lands early'}}],
 orn:[
  (ev,P,o,r)=>{const c=ev.map((e,i)=>i).filter(i=>ev[i].len>=1&&!ev[i].src?.vib);if(!c.length)return null;c.sort((a,b)=>ev[b].len-ev[a].len);const i=c[0];ev[i].tech={...(ev[i].tech||{}),vib:1};return {ev,tag:'Vibrato on the long note'}},
  (ev,P,o,r)=>{const c=ev.map((e,i)=>i).filter(i=>i>0&&ev[i].m-ev[i-1].m>=3);if(!c.length)return null;const i=hzPickR(r,c);ev[i].tech={...(ev[i].tech||{}),slin:'b',x:{sid:2}};return {ev,tag:'Slide into a note'}},
  (ev,P,o,r)=>{const c=ev.map((e,i)=>i).filter(i=>ev[i+1]&&hzContig(ev[i],ev[i+1])&&Math.abs(ev[i+1].m-ev[i].m)>=1&&Math.abs(ev[i+1].m-ev[i].m)<=3&&!(ev[i].src&&ev[i].src.conn));if(!c.length)return null;const i=hzPickR(r,c);ev[i].tech={...(ev[i].tech||{}),conn:'h'};return {ev,tag:ev[i+1].m>ev[i].m?'Hammer-on':'Pull-off'}},
  (ev,P,o,r)=>{const c=ev.map((e,i)=>i).filter(i=>ev[i].len>=.5&&i>0);if(!c.length)return null;const i=hzPickR(r,c);ev[i].tech={...(ev[i].tech||{}),x:{grace:true,gt:'h',gf:2}};return {ev,tag:'Grace note'}}],
 reg:[
  (ev,P,o,r)=>{const lo=Math.min(...ev.map(e=>e.m)),hi=Math.max(...ev.map(e=>e.m));const up=hi+12<=HZ_HI,dn=lo-12>=HZ_LO;if(!up&&!dn)return null;const d=up&&(!dn||r()<.5)?12:-12;ev.forEach(e=>e.m+=d);return {ev,tag:d>0?'An octave higher':'An octave lower'}}]};
function hzVaryOnce(P,o,r){let ev=P.ev.map(e=>({...e,tech:e.tech?{...e.tech}:undefined}));const tags=[],want={subtle:1,medium:2,bold:4}[o.amt]||2,kinds=o.kinds.filter(k=>HZ_VOPS[k]);if(!kinds.length)return null;
 let tries=0,done=0;const used=new Set();while(done<want&&tries<60){tries++;const k=hzPickR(r,kinds),op=hzPickR(r,HZ_VOPS[k]);if(used.has(op))continue;const before=JSON.stringify(ev.map(e=>[e.m,e.len,e.t,e.tech]));const res=op(ev,P,o,r);if(!res)continue;ev=res.ev;if(JSON.stringify(ev.map(e=>[e.m,e.len,e.t,e.tech]))===before)continue;used.add(op);done++;if(!tags.includes(res.tag))tags.push(res.tag)}
 ev.forEach(e=>{e.len=Math.max(1/8,+e.len.toFixed(4));e.t=+e.t.toFixed(4);if(e.m<HZ_LO)e.m+=12;if(e.m>HZ_HI)e.m-=12});return done?{ev,tags}:null}
function hzVaryMake(P,o,seed){const out=[],seen=new Set([JSON.stringify(P.ev.map(e=>[e.m,e.len,e.t]))]);const r=hzRng(seed);for(let k=0;k<30&&out.length<4;k++){const v=hzVaryOnce(P,o,r);if(!v)continue;const key=JSON.stringify(v.ev.map(e=>[e.m,e.len,e.t,e.tech]));if(seen.has(key))continue;seen.add(key);out.push({...v,name:`Variation ${out.length+1}`,meta:`${v.ev.length} notes`})}return out}
function hzId_var(p){const o=hzVOpt(),P=hzPhrase(2);
 if(!P||P.count<2){p.append(hzP('Add a few notes first, then come back here to make variations of them.'));return}
 p.append(hzP(P.whole?'Varying your whole line. To vary just one phrase, select it first (drag a box around the notes).':`Varying the ${P.count} selected notes.`));
 const chips=el('div','hzChips');HZ_VAR_KINDS.forEach(([k,t])=>{const on=o.kinds.includes(k);chips.append(btn((on?'✓ ':'')+t,'hzChip'+(on?' on':''),()=>{o.kinds=on?o.kinds.filter(x=>x!==k):[...o.kinds,k];if(!o.kinds.length)o.kinds=[k];hzVOptSave();hz.vCands=null;hzIdeasRender()},`Let the ${t.toLowerCase()} change`))});p.append(hzRow('What can change',chips));
 const am=el('div','hzSeg');[['subtle','A little'],['medium','Some'],['bold','A lot']].forEach(([k,t])=>am.append(btn(t,'hzSegBtn'+(o.amt===k?' on':''),()=>{o.amt=k;hzVOptSave();hz.vCands=null;hzIdeasRender()},`How different the variations are: ${t.toLowerCase()}`)));p.append(hzRow('How much',am));
 const kp=el('div','hzChips');[['keepFirst','First note'],['keepLast','Last note'],['beats','Notes on the strong beats']].forEach(([k,t])=>kp.append(btn((o[k]?'✓ ':'')+t,'hzChip'+(o[k]?' on':''),()=>{o[k]=!o[k];hzVOptSave();hz.vCands=null;hzIdeasRender()},`Keep ${t.toLowerCase()} as it is`)));p.append(hzRow('Keep',kp));
 const acts=el('div','hzHLActs');acts.append(btn(hz.vCands?'↻ 4 more':'Make 4 variations','btn small primary',()=>{hz.vSeed=(hz.vSeed||7)+101;hz.vCands=hzVaryMake(P,o,hz.vSeed);hz.vKey=P.a+':'+P.b+':'+hzState().length;if(!hz.vCands.length)hzSay('Couldn’t find a variation with those settings. Let more things change.');hzIdeasRender()},'Every variation keeps the phrase the same length, so it drops straight in'),btn('▶ Hear the original','btn small',()=>hzAuditionOriginal(P),'Hear the phrase as it is now'));p.append(acts);
 if(hz.vCands&&hz.vKey!==P.a+':'+P.b+':'+hzState().length)hz.vCands=null;
 if(hz.vCands&&hz.vCands.length)hzCards(p,hz.vCands,{orig:P.ev,hear:c=>hzAudition(P,c.ev,'replace'),acts:[['Use it',c=>{const n=hzPutPhrase(P,c.ev,'replace');if(n){hz.vCands=null;hzIdeasRender();hzSay(`Swapped in ${c.name.toLowerCase()} (${c.tags.join(', ').toLowerCase()}). Undo (Ctrl+Z) brings the old one back.`)}},'Replace the phrase with this one',true],['Add after',c=>{const n=hzPutPhrase(P,c.ev,'after');if(n){hz.vCands=null;hzIdeasRender();hzSay(`Added ${c.name.toLowerCase()} right after the phrase. The original stays.`)}},'Keep the original and play this straight after it']]})}
/* ---------- H11 motif development ---------- */
function hzMotifDevs(P){const ev=P.ev.map(e=>({m:e.m,len:e.len,t:e.t,src:e.src})),L=P.span,{K}=hzKey(),bar=hzBarLen();const out=[];
 const mk=(name,desc,list)=>{if(list&&list.length)out.push({name,desc,ev:list.map(e=>({...e,len:+e.len.toFixed(4),t:+e.t.toFixed(4)}))})};
 const shift=(list,dt)=>list.map(e=>({...e,t:e.t+dt}));const trans=(list,k)=>list.map(e=>({...e,m:hzDia(e.m,k)}));const pad=Math.ceil(L/ (bar/2)-1e-6)*(bar/2);
 mk('Repeat','The motif again, exactly',ev.map(e=>({...e})));
 mk('Up a step','The same shape, one scale step higher',trans(ev,1));
 mk('Down a step','The same shape, one scale step lower',trans(ev,-1));
 mk('Up a 3rd','The same shape, two scale steps higher',trans(ev,2));
 const piv=ev[0].m;mk('Upside down','Every move goes the other way (inversion)',ev.map(e=>({...e,m:hzDia(piv,-hzDiaDist(piv,e.m))})));
 mk('Backwards','The notes in reverse order, same rhythm',ev.map((e,i)=>({...e,m:ev[ev.length-1-i].m,src:ev[ev.length-1-i].src})));
 mk('Twice as slow','Every note twice as long (augmentation)',ev.map(e=>({...e,t:e.t*2,len:e.len*2})));
 if(ev.every(e=>e.len>=.25)){const h=ev.map(e=>({...e,t:e.t/2,len:e.len/2}));mk('Twice as fast','Double speed, played twice so it fills the same time',[...h,...shift(h,L/2)])}
 if(ev.length>=4){const f=ev.slice(0,Math.ceil(ev.length/2)),fl=Math.max(...f.map(e=>e.t+e.len));mk('First half twice','A fragment of the motif, repeated',[...f,...shift(f.map(e=>({...e})),fl)])}
 {const pcs=hzChordPcsAt(P.t1);const last=ev.at(-1);let tgt=null,bd=99;for(let d=-7;d<=7;d++){const m=last.m+d;if(mod(m-K)===0&&Math.abs(d)<bd){bd=Math.abs(d);tgt=m}}const ans=ev.map((e,i)=>({...e,m:i===0?e.m:hzDia(ev[0].m,-hzDiaDist(ev[0].m,e.m))}));if(tgt!=null)ans[ans.length-1].m=tgt;mk('Answer','Same rhythm, moves the other way and comes home to 1',ans)}
 {const ext=ev.map(e=>({...e}));const e2=ext.at(-1);ext.push({m:hzDia(e2.m,-1),len:Math.max(.5,e2.len),t:e2.t+e2.len,src:e2.src,fresh:true});const ttl=ext.at(-1);let home=ttl.m;for(let d=0;d<=6;d++){if(mod(ttl.m-d-K)===0){home=ttl.m-d;break}if(mod(ttl.m+d-K)===0){home=ttl.m+d;break}}ext.push({m:home,len:Math.max(1,ttl.len),t:ttl.t+ttl.len,src:ttl.src,fresh:true});mk('Extend','The motif plus a short tail that walks home',ext)}
 {const A=ev.map(e=>({...e})),B=shift(trans(ev,1),pad),Cc=shift(ev.map(e=>({...e})),pad*2),last=ev.at(-1);const D=shift(ev.map((e,i)=>({...e,m:i===ev.length-1?(()=>{let h=e.m;for(let d=0;d<=6;d++){if(mod(e.m-d-K)===0){h=e.m-d;break}if(mod(e.m+d-K)===0){h=e.m+d;break}}return h})():e.m})),pad*3);mk('Build a phrase','Motif → up a step → motif → home on 1 (a full phrase from one idea)',[...A,...B,...Cc,...D])}
 // v68: the Riff Vault's development engine — answers that keep your shape, and whole sections grown from the motif (added after it)
 try{const D=window.GuitarLabMotif;if(D){const {K,mode}=hzKey();const NM={'ans-home':'Same start, comes home','ans-short':'A short reply','sec-sentence':'Grow it into a sentence','sec-build':'Grow it into a build-up','sec-aaba':'Grow it into A A B A'};
  D.developPitches(ev.map(e=>({t:e.t,len:e.len,m:e.m})),{key:K,mode,bar}).forEach(x=>{if(!NM[x.id])return;const L=Math.max(1,Math.ceil((Math.max(...ev.map(e=>e.t))+.01)/bar))*bar;let list=x.ev;if(x.includes)list=list.filter(e=>e.t>=L-1e-6).map(e=>({...e,t:e.t-L}));
   if(list.length)mk(NM[x.id],x.includes?x.why.replace(/^Your riff,? ?/,'After your motif: ').replace(/^Your riff three times/,'After your motif: it twice more')+' (Add after it to continue)':x.why.replace(/yours/gi,'your motif'),list.map(e=>({m:e.m,len:e.len,t:e.t,src:ev[Math.min(ev.length-1,0)].src,fresh:true})))})}}catch(e){console.warn('motif engine',e)}
 out.forEach(c=>{const sp=Math.max(...c.ev.map(e=>e.t+e.len));c.meta=`${c.ev.length} notes · ${hzLenLabel(+sp.toFixed(3))} beats`;if(sp<pad-1e-6&&c.name!=='Twice as fast'){}});return out}
function hzId_motif(p){const P=hzPhrase(2);if(!P||P.whole&&hz.notes.length>8||P.count<2||P.count>12){p.append(hzP('Select a short idea, 2 to 12 notes (drag a box around them). Each card below develops it in a different way; add the ones you like after it or at the end.'));if(!hz.notes.length)return;if(!P||P.count>12||P.whole&&hz.notes.length>8)return}
 p.append(hzP(`Your motif: ${P.count} notes, ${hzLenLabel(+P.span.toFixed(3))} beats. Hear each idea in place, then add it.`));
 const acts=el('div','hzHLActs');acts.append(btn('▶ Hear the motif','btn small',()=>hzAuditionOriginal(P),'Hear the selected notes'));p.append(acts);
 hzCards(p,hzMotifDevs(P),{orig:null,hear:c=>hzAudition(P,c.ev,'after'),acts:[['Add after it',c=>{if(hzPutPhrase(P,c.ev,'after')){hzIdeasRender();hzSay(`Added “${c.name}” right after the motif.`)}},'Put this straight after the motif (later notes move along)',true],['Add at the end',c=>{if(hzPutPhrase(P,c.ev,'end')){hzIdeasRender();hzSay(`Added “${c.name}” at the end of your line.`)}},'Put this after the last note']]})}
/* ---------- H12 lead to a note ---------- */
function hzLeadOpt(){return hz.leadOpt||(hz.leadOpt={len:2,sub:.5,end:1,tgt:null})}
function hzLeadStart(){const tm=hzTiming();if(!tm.length)return null;const sel=hzSelNotes();let i=sel.length?Math.max(...sel.map(n=>hz.notes.indexOf(n))):tm.filter(o=>o.t<=hzCursor().t+1e-6).length-1;if(i<0)i=tm.length-1;return {i,o:tm[i],t:tm[i].t+tm[i].n.len}}
function hzLeadTargets(S){const {K}=hzKey(),out=[];const pcs=hzChordPcsAt(S.t+.01),m0=S.o.n.m;pcs.forEach(pc=>{let best=null;for(let m=m0-9;m<=m0+9;m++)if(mod(m)===pc&&m!==m0&&(best==null||Math.abs(m-m0)<Math.abs(best-m0)))best=m;if(best!=null)out.push(best)});return out.sort((a,b)=>a-b).map(m=>({m,lab:`${DN(mod(m-K))} (${C.noteName(m)})`}))}
function hzLeadMake(S,o){const a=S.o.n.m,b=o.tgt,dur=o.len,sub=o.sub,n=Math.max(1,Math.round(dur/sub)),out=[],S2=hzScalePcs(),{K}=hzKey();if(b==null)return out;
 const pcs=hzChordPcsAt(S.t);const line=(name,desc,ms)=>{if(!ms||ms.length!==n)return;const ev=ms.map((m,k)=>({m,len:sub,t:k*sub,src:S.o.n,fresh:true}));if(o.end)ev.push({m:b,len:o.end,t:n*sub,src:S.o.n,fresh:true});const key=ms.join(',');if(out.some(c=>c.key===key))return;out.push({name,desc,ev,key,meta:`${n} notes → ${DN(mod(b-K))}`})};
 const toward=(m,k)=>hzDia(m,k);const dir=Math.sign(b-a)||1;
 // 1 scale run that arrives exactly
 {let ms=[],st=hzDiaDist(a,b);let start=a;if(Math.abs(st)!==n){start=hzDia(b,-dir*n)}for(let k=0;k<n;k++)ms.push(hzDia(start,dir*k));if(Math.abs(hzDiaDist(a,b))!==n&&Math.abs(start-a)>7){}line('Scale run','Walks along the scale and steps into the target',ms)}
 // 2 chromatic approach: scale run, last note a half step below/above
 {let ms=[];const st=hzDia(b,-dir*(n-1));for(let k=0;k<n-1;k++)ms.push(hzDia(st,dir*k));ms.push(b-dir);ms=ms.slice(-n);if(ms.length===n)line('Chromatic approach','Scale steps, then a half step into the target',ms)}
 // 3 enclosure: above, below, (target)
 if(n>=2){const up=hzDia(b,1),dn=b-1,pre=[];const lead=n-2;const st=hzDia(up,lead);for(let k=0;k<lead;k++)pre.push(hzDia(st,-k));line('Surround it','Above the target, then just below it, then the target (an enclosure)',[...pre,up,dn])}
 // 4 arpeggio: chord tones moving toward target
 {const ct=[];for(let m=Math.min(a,b)-12;m<=Math.max(a,b)+12;m++)if(pcs.includes(mod(m)))ct.push(m);let ms=[];let idx=ct.findIndex(m=>dir>0?m>=a:m>a)-(dir>0?0:1);if(dir<0)idx=ct.length-1-ct.slice().reverse().findIndex(m=>m<=a);const bi=ct.indexOf(ct.reduce((p,m)=>Math.abs(m-b)<Math.abs(p-b)?m:p,ct[0]));let s=bi-dir*n;for(let k=0;k<n;k++){const q=ct[s+dir*k];if(q!=null)ms.push(q)}if(ms.length===n&&ms.at(-1)===b)ms[n-1]=b-dir;line('Arpeggio','Chord notes leading to the target',ms)}
 // 5 leap past and step back
 if(n>=2){const ov=hzDia(b,dir*2);const ms=[];const st=hzDia(ov,-dir*(n-1));for(let k=0;k<n;k++)ms.push(hzDia(ov,-dir*k));line('Leap and fall back','Jumps past the target, then steps back into it',ms.slice(0,n))}
 // 6 repeated approach (stay, then step)
 {const ms=Array.from({length:n},(_,k)=>k<n-1?a:hzDia(b,-dir));line('Hold, then step','Stays on your note, then steps in at the last moment',ms)}
 return out.filter(c=>c.ev.every(e=>e.m>=HZ_LO&&e.m<=HZ_HI)).slice(0,5)}
function hzLeadPickWith(s,f){if(!hz.leadPick)return false;hz.leadPick=false;hzLeadOpt().tgt=T[s]+f;hzHear({s,f,m:T[s]+f,len:1,x:{}});hz.leadCands=null;hzIdeasRender();hzSay(`Target: ${C.noteName(T[s]+f)}. Pick one of the ways in below.`);return true}
function hzId_lead(p){const S=hzLeadStart(),o=hzLeadOpt();if(!S){p.append(hzP('Add a note first. Then pick a note to aim for and Guitar Lab shows a few ways to get there.'));return}
 const {K}=hzKey();p.append(hzP(`From ${DN(mod(S.o.n.m-K))} (note ${S.i+1}${hzSelNotes().length?', the selected note':''}), aim for a note and pick a way to get there. The new notes go straight after it.`));
 const tg=el('div','hzChips');hzLeadTargets(S).forEach(t=>tg.append(btn((o.tgt===t.m?'✓ ':'')+t.lab,'hzChip'+(o.tgt===t.m?' on':''),()=>{o.tgt=t.m;hz.leadCands=null;hzIdeasRender()},'A note of the chord here')));
 tg.append(btn(hz.leadPick?'Tap a note on the neck…':'Another note: tap it on the neck','hzChip'+(hz.leadPick?' on':''),()=>{hz.leadPick=!hz.leadPick;hzIdeasRender();if(hz.leadPick){$('hzNeck')&&$('hzNeck').scrollIntoView({block:'center',behavior:'smooth'});hzSay('Tap the note you want to aim for on the neck.')}},'Aim for any note'));
 if(o.tgt!=null&&!hzLeadTargets(S).some(t=>t.m===o.tgt))tg.prepend(el('span','hzChip on',`✓ ${DN(mod(o.tgt-K))} (${C.noteName(o.tgt)})`));p.append(hzRow('Aim for',tg));
 const ln=el('div','hzSeg');[[1,'1 beat'],[2,'2 beats'],[hzBarLen(),'1 bar']].forEach(([v,t])=>ln.append(btn(t,'hzSegBtn'+(o.len===v?' on':''),()=>{o.len=v;hz.leadCands=null;hzIdeasRender()},'How long the way in takes')));p.append(hzRow('Get there in',ln));
 const sb=el('div','hzSeg');[[.5,'8th notes'],[1/3,'Triplets'],[.25,'16th notes'],[1,'Quarter notes']].forEach(([v,t])=>sb.append(btn(t,'hzSegBtn'+(Math.abs(o.sub-v)<1e-6?' on':''),()=>{o.sub=v;hz.leadCands=null;hzIdeasRender()},'The note value of the way in')));p.append(hzRow('Using',sb));
 const en=el('div','hzSeg');[[1,'Land for 1 beat'],[2,'Land for 2 beats'],[0,'Don’t add the target']].forEach(([v,t])=>en.append(btn(t,'hzSegBtn'+(o.end===v?' on':''),()=>{o.end=v;hz.leadCands=null;hzIdeasRender()},'Add the target note itself, and how long it rings')));p.append(hzRow('Then',en));
 if(o.tgt==null){p.append(hzP('Pick a note to aim for.'));return}
 const cands=hzLeadMake(S,o);if(!cands.length){p.append(hzP('No way in fits those settings. Try a longer time or a different note value.'));return}
 const P0={a:S.i,b:S.i,t0:S.o.t,t1:S.t,span:S.o.n.len,ev:[]};
 hzCards(p,cands,{orig:null,hear:c=>hzAudition(P0,c.ev,'after'),acts:[['Add it',c=>{if(hzPutPhrase(P0,c.ev,'after')){hzIdeasRender();hzSay(`Added “${c.name}” after note ${S.i+1}. Later notes moved along to make room.`)}},'Put these notes straight after the starting note',true]]})}
/* ---------- H13 phrase-wide fingering ---------- */
const HZ_FING=[['move','Least moving','Keeps your hand as still as possible'],['box','One position','Stays in one hand position when it can'],['string','Along the strings','Fewer string changes, more sliding along a string'],['low','Low, with open strings','Near the nut, using open strings'],['high','Higher up the neck','Frets 5 to 15, a warmer sound']];
function hzFingCands(n,i){const W=hzW(n);if(W){const sp=hzStackSpots(n);return sp.slice(0,14).map(x=>({s:x.acc[0].s,f:x.acc[0].f,acc:x.acc}))}if(n.x&&n.x.harm)return [{s:n.s,f:n.f}];const out=[];for(let s=0;s<6;s++){const f=n.m-T[s];if(f>=0&&f<=20)out.push({s,f})}return out}
function hzFingSolve(P,style){const ns=P.ev.map(e=>e.src),C2=ns.map((n,i)=>hzFingCands(n,P.a+i));if(C2.some(c=>!c.length))return null;
 const hand=c=>{const fr=(c.acc||[c]).map(x=>x.f).filter(f=>f>0);return fr.length?fr.reduce((a,b)=>a+b,0)/fr.length:null};
 const unit=c=>{const h=hand(c);let k=0;const lo=(c.acc||[c]).map(x=>x.f);if(style==='low')k+=(h||0)*.6-(lo.includes(0)?1.2:0);if(style==='high'){const ff=(c.acc||[c]).map(x=>x.f);k+=ff.some(f=>f<5)?6:0;k+=ff.some(f=>f>15)?3:0}if(style!=='high'&&style!=='low')k+=(h||0)*.03;return k};
 const trans=(p,c,i)=>{const hp=hand(p),hc=hand(c);let k=0;const dh=hp==null||hc==null?0:Math.abs(hc-hp);const ds=Math.abs(c.s-p.s);
  if(style==='move')k+=dh*1.2+ds*.25;else if(style==='box'){k+=(dh>3?dh*2.5:dh*.4)+ds*.15}else if(style==='string')k+=dh*.35+ds*1.6;else k+=dh*.8+ds*.3;
  const pv=ns[i-1];if(pv&&hzSameStr(hzConn(pv))&&c.s!==p.s)k+=60;if(pv&&hzConn(pv)==='tie'&&(c.s!==p.s||c.f!==p.f))k+=60;return k};
 const N=C2.length,cost=C2.map(c=>c.map(()=>1e9)),back=C2.map(c=>c.map(()=>-1));C2[0].forEach((c,j)=>cost[0][j]=unit(c));
 for(let i=1;i<N;i++)C2[i].forEach((c,j)=>{const u=unit(c);C2[i-1].forEach((p,q)=>{const v=cost[i-1][q]+trans(p,c,i)+u;if(v<cost[i][j]){cost[i][j]=v;back[i][j]=q}})});
 let j=cost[N-1].indexOf(Math.min(...cost[N-1]));const pick=[];for(let i=N-1;i>=0;i--){pick[i]=C2[i][j];j=back[i][j]}
 const hs=pick.map(hand).filter(h=>h!=null);let shifts=0;for(let i=1;i<pick.length;i++){const a=hand(pick[i-1]),b=hand(pick[i]);if(a!=null&&b!=null&&Math.abs(a-b)>3)shifts++}
 const frets=pick.flatMap(c=>(c.acc||[c]).map(x=>x.f));return {pick,lo:Math.min(...frets),hi:Math.max(...frets),shifts,strings:new Set(pick.map(c=>c.s)).size,opens:frets.filter(f=>f===0).length}}
function hzFingMini(P,res){const NS='http://www.w3.org/2000/svg',W=236,H=70,lo=Math.max(0,res.lo-1),hi=Math.max(lo+4,res.hi+1),X=f=>8+(f-lo+.5)/(hi-lo+1)*(W-16),Y=s=>8+(5-s)*10.8;const svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.setAttribute('class','hzMini');svg.setAttribute('aria-hidden','true');
 for(let s=0;s<6;s++){const l=document.createElementNS(NS,'line');l.setAttribute('x1',6);l.setAttribute('x2',W-6);l.setAttribute('y1',Y(s));l.setAttribute('y2',Y(s));l.setAttribute('class','mb');svg.append(l)}
 for(let f=lo;f<=hi+1;f++){const l=document.createElementNS(NS,'line');const x=X(f)-(W-16)/(hi-lo+1)/2;l.setAttribute('x1',x);l.setAttribute('x2',x);l.setAttribute('y1',Y(5));l.setAttribute('y2',Y(0));l.setAttribute('class','mb');svg.append(l);if(f<=hi&&(f%12===0||[3,5,7,9,15].includes(f))){const t=document.createElementNS(NS,'text');t.setAttribute('x',X(f));t.setAttribute('y',H-1);t.setAttribute('class','mt');t.textContent=f;svg.append(t)}}
 let d='';res.pick.forEach((c,i)=>{d+=(i?'L':'M')+X(c.f)+' '+Y(c.s)});const pth=document.createElementNS(NS,'path');pth.setAttribute('d',d);pth.setAttribute('class','mp');svg.append(pth);
 res.pick.forEach(c=>(c.acc||[c]).forEach((x,k)=>{const ci=document.createElementNS(NS,'circle');ci.setAttribute('cx',X(x.f));ci.setAttribute('cy',Y(x.s));ci.setAttribute('r',k?3:4);ci.setAttribute('class',k?'md w':'md');svg.append(ci)}));return svg}
function hzId_fing(p){const P=hzPhrase(2);if(!P){p.append(hzP('Add some notes first. Then this finds whole-phrase fingerings: same notes, different places on the neck.'));return}
 p.append(hzP((P.whole?'Re-finger your whole line':`Re-finger the ${P.count} selected notes`)+': the notes stay the same, only where you play them changes. Hammer-ons, slides and ties stay on one string.'));
 const cur={pick:P.ev.map(e=>({s:e.src.s,f:e.src.f,acc:hzW(e.src)?[{s:e.src.s,f:e.src.f},...e.src.with.map(w=>({s:w.s,f:w.f}))]:null}))};{const fr=cur.pick.flatMap(c=>(c.acc||[c]).map(x=>x.f));cur.lo=Math.min(...fr);cur.hi=Math.max(...fr)}
 const sig=r=>r.pick.map(c=>(c.acc||[c]).map(x=>x.s+'.'+x.f).join('+')).join(' ');const seen=new Set([sig(cur)]),cands=[];
 HZ_FING.forEach(([k,name,desc])=>{const r=hzFingSolve(P,k);if(!r)return;const s=sig(r);if(seen.has(s))return;seen.add(s);cands.push({k,name,desc,r})});
 const g=el('div','hzGal');const card=(name,desc,r,isCur)=>{const c=el('div','hzGalCard'+(isCur?' cur':''));const top=el('div','hzGalTop');top.append(el('b','',name),el('span','hzGalMeta',`frets ${r.lo}–${r.hi}`+(r.shifts!=null?` · ${r.shifts} shift${r.shifts===1?'':'s'}`:'')));c.append(top,hzFingMini(P,r),el('p','hzGalTags',desc));
   if(!isCur){const a=el('div','hzGalActs');a.append(btn('Use it','btn small primary',()=>{if(hzLockBlock())return;hzSnapshot();r.pick.forEach((q,i)=>{const n=P.ev[i].src;if(q.acc){n.s=q.acc[0].s;n.f=q.acc[0].f;n.with.forEach((w,k)=>{w.s=q.acc[k+1].s;w.f=q.acc[k+1].f})}else{n.s=q.s;n.f=q.f}});hzChanged();hzIdeasRender();hzSay(`Fingering changed to “${name}” (frets ${r.lo}–${r.hi}). Same notes, same sound; Undo brings the old one back.`)},'Move the notes to these places on the neck'),btn('Show on the neck','btn small',()=>{hzSelectSet(P.ev.map(e=>e.src));$('hzNeck')&&$('hzNeck').scrollIntoView({block:'center',behavior:'smooth'})},'Select the phrase so the neck shows it'));c.append(a)}g.append(c)};
 card('Now','How it’s fingered at the moment',cur,true);cands.forEach(c=>card(c.name,c.desc,c.r,false));p.append(g);if(!cands.length)p.append(hzP('This is already the best fingering for every style.'))}
