/* ===== Ideas for the next note: phrase-aware suggestions on the neck ===== */
function hzSuggest(){const tm=hzTiming(),{K}=hzKey(),S=hzScalePcs(),cur=hzCursor();let t=cur.t;const PO=hz.prog?hzProgAt(t):null,PR=PO?hzRoles(PO.c):null,chg=!!PO&&Math.abs(t-PO.ts)<1e-6,PN=PO?PO.c.label:'';
 const before=tm.filter(o=>o.t<t-1e-6);const prev=before.at(-1),pprev=before.at(-2);const pcs=hzChordPcsAt(t),strong=hzStrongAt(t),bar=hzBarLen(),barStart=Math.abs(t/bar-Math.round(t/bar))<1e-6;
 if(!prev){if(PR){const out=[];PR.forEach(ro=>{if(ro.kind==='colour'&&ro.w<2)return;let m=60+mod(ro.pc-60);if(m<62)m+=12;if(m>76)m-=12;out.push({m,tag:`the ${ro.lab} of ${PN}`,score:ro.w+(ro.kind==='guide'?.8:0)})});return out.sort((a,b)=>b.score-a.score).slice(0,5)}const base=tonicBase(K)+12;return [0,4,7].map((d,k)=>{const m=base+(hzKey().mode==='minor'&&d===4?-1:0)+d;return {m,tag:k?'chord note':'home',score:3-k}})}
 const m0=prev.n.m,dir=pprev?Math.sign(m0-pprev.n.m):0,leap=pprev?Math.abs(m0-pprev.n.m):0,deg0=mod(m0-K),c=[];
 // the same moves as earlier in the line ("like before")
 const ms=before.map(o=>o.n.m);let like=null;if(ms.length>=3){const n=ms.length,i1=hzDiaDist(ms[n-3],ms[n-2]),i2=hzDiaDist(ms[n-2],ms[n-1]);for(let j=n-2;j>=2;j--){if(j+1>=n-1)continue;if(hzDiaDist(ms[j-2],ms[j-1])===i1&&hzDiaDist(ms[j-1],ms[j])===i2&&ms[j+1]!=null){like=hzDia(m0,hzDiaDist(ms[j],ms[j+1]));break}}}
 for(let m=m0-9;m<=m0+9;m++){if(m<HZ_LO||m>HZ_HI)continue;const pc=mod(m),inS=S.includes(pc),ct=pcs.includes(pc);if(!inS&&!ct)continue;const iv=m-m0,ai=Math.abs(iv),d=mod(m-K);let sc=0;const tags=[];
  if(ct){sc+=strong?2:1;tags.push('chord note')}
  if(ai>=1&&ai<=2&&inS){sc+=2.2;if(dir&&Math.sign(iv)===dir){sc+=.6}tags.unshift('step')}
  if(leap>=5&&ai>=1&&ai<=2&&Math.sign(iv)===-dir){sc+=1.6;tags.unshift('leap back')}
  if(d===0){sc+=barStart||strong?1.5:.6;tags.unshift('home')}
  if(deg0===11&&d===0&&iv===1){sc+=2.6;tags.unshift('resolves')}if(deg0===5&&d===4&&iv===-1&&hzKey().mode!=='minor'){sc+=2.1;tags.unshift('resolves')}if(deg0===2&&(d===0||d===4)&&ai<=2){sc+=.8}
  if(like!=null&&m===like){sc+=2.4;tags.unshift('like before')}
  if(PR){const ro=PR.get(pc);if(ro&&chg&&ro.kind==='guide'){sc+=1.3;tags.unshift(`the ${ro.lab} of ${PN}`)}else if(ro&&ro.kind==='colour'&&ro.w>=1.8){sc+=chg?.7:.4;if(!tags.length||tags[0]==='chord note'||tags[0]==='in key')tags.unshift(`colour: the ${ro.lab} of ${PN}`)}else if(ro&&chg&&ro.ct&&tags[0]==='chord note')tags[0]=`the ${ro.lab} of ${PN}`;if(!ro&&(strong||chg)&&hzAvoid(PO.c,m))sc-=1.2}
  if(ai===0){sc+=.2;tags.push('again')}if(ai>7)sc-=1.2;if(ai>=5&&ai<=7&&!ct)sc-=.5;
  if(sc>0)c.push({m,score:+sc.toFixed(2),tag:tags[0]||'in key'})}
 return c.sort((a,b)=>b.score-a.score).slice(0,5)}
function hzSuggNeck(xf,y,hi){const list=hzSuggest();if(!list.length)return '';const tm=hzTiming(),prev=tm.filter(o=>o.t<hzCursor().t-1e-6).at(-1);let pf=prev?prev.n.f:5,ps=prev?prev.n.s:3;let h='<g class="nk-suggs">';
 list.forEach((q,k)=>{const p=hzPos(q.m,pf,ps);if(!p||p.f>hi)return;const x=xf(p.f),yy=y(p.s);h+=`<g class="nk-sugg${k===0?' top':''}"><circle cx="${x}" cy="${yy}" r="11.5"/><circle class="b" cx="${x-10}" cy="${yy+8}" r="5.5"/><text x="${x-10}" y="${yy+10.6}">${k+1}</text><title>Idea ${k+1}: ${DN(mod(q.m-hzKey().K))} (${C.noteName(q.m)}), ${q.tag}. Tap it to add it at the cursor.</title></g>`});return h+'</g>'}

function hzSuggHint(){const L=hzSuggest(),{K}=hzKey();const oct=q=>{const o=L.filter(x=>mod(x.m)===mod(q.m)&&x.m!==q.m);return o.length?(o.every(x=>x.m<q.m)?' higher':' lower'):''};return L.length?' Ideas for the next note: '+L.map((q,k)=>`${k+1} = ${DN(mod(q.m-K))}${oct(q)} (${q.tag})`).join(' · ')+'.':''}
