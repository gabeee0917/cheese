// lkcount.js — how many Lick library licks Licks over the changes can offer for each everyday chord move (2 Jan 2027).
// Run after a build: node lkcount.js [n=20]. Uses the built page (current.html) and the site's own fitter
// (GuitarLabLicks.fits), so a lick counts for a move only if the Progression generator would really offer it there:
// same chords, one bar each, no held note rubbing against a chord. Major moves are counted in C major, minor moves in
// A minor. Prints the n moves with the fewest licks (aim the evening batch at them), then every count, then whether each
// lick of the newest batch fits its own chords (whole lick, one bar a chord) in C, G and A, major and minor.
const {chromium}=require('playwright');const path=require('path');
const N=Number(process.argv[2]||20);
const MAJ=[['1','',0],['2m','min',2],['3m','min',4],['4','',5],['5','',7],['6m','min',9],['5(7)','7',7],['1maj7','maj7',0],['2m7','m7',2],['3m7','m7',4],['4maj7','maj7',5],['6m7','m7',9],['3(7)','7',4],['6(7)','7',9],['2(7)','7',2],['4m','min',5],['♭6','',8],['♭7','',10],['♭3','',3]];
const MIN=[['1m','min',0],['1m7','m7',0],['2m7♭5','m7b5',2],['♭3','',3],['4m','min',5],['4m7','m7',5],['5(7)','7',7],['5m','min',7],['♭6','',8],['♭7','',10]];
/* the moves the generator makes most often (both chords in the list above); rare pairs are left out so the gaps list stays useful */
const MAJMOVES=`1>4 1>5 1>6m 1>2m 1>3m 4>5 4>1 5>1 5>6m 6m>4 6m>2m 2m>5 2m>4 3m>6m 3m>4 1>5(7) 5(7)>1 2m>5(7) 4>5(7) 5(7)>6m
1maj7>6m7 1maj7>2m7 1maj7>4maj7 6m7>2m7 2m7>5(7) 5(7)>1maj7 4maj7>5(7) 6m7>4maj7 3m7>6m7 4maj7>3m7
1>3(7) 3(7)>6m 6(7)>2m7 2(7)>5(7) 1>6(7) 1>2(7)
4>4m 4m>1 1>4m 1>♭7 ♭7>1 ♭7>4 1>♭6 ♭6>♭7 ♭6>1 ♭6>5(7) 1>♭3 ♭3>4 4>3m 3m>2m 2m>3m 2m>1`.split(/\s+/);
const MINMOVES=`1m>4m 1m>5(7) 4m>5(7) 4m>1m 5(7)>1m 1m>♭7 ♭7>♭6 ♭6>♭7 ♭7>1m ♭6>5(7) 1m>♭6 1m>♭3 ♭3>♭6 ♭3>♭7 1m7>4m7 1m>2m7♭5 2m7♭5>5(7) 1m>5m 5m>1m 4m>♭7`.split(/\s+/);
(async()=>{const b=await chromium.launch(),p=await b.newPage();
 await p.goto('file://'+path.join(__dirname,'current.html'));await p.waitForTimeout(2500);
 const R=await p.evaluate(({MAJ,MIN,MAJMOVES,MINMOVES})=>{const G=window.GuitarLabLicks,out=[];
  const run=(list,moves,key,mode)=>{const at=Object.fromEntries(list.map(x=>[x[0],{r:x[2],q:x[1]}]));
   for(const mv of moves){const [a,c]=mv.split('>');if(!at[a]||!at[c]){out.push([mode+' '+mv,-1]);continue}
    const ids=new Set(G.fits([at[a],at[c]],key,mode).filter(f=>f.i===0&&f.m===2).map(f=>f.Lk.id));out.push([(mode==='major'?'':'minor ')+a+' → '+c,ids.size])}};
  run(MAJ,MAJMOVES,0,'major');run(MIN,MINMOVES,9,'minor');
  const L=G.load(),last=L.reduce((m,x)=>x.added>m?x.added:m,''),QM={'':'maj',m:'min','7':'7',maj7:'maj7',m7:'m7',m7b5:'m7b5',dim:'dim',aug:'aug','6':'6',m6:'m6',mM7:'mMaj7'},fit=[];
  for(const Lk of L.filter(x=>x.added===last)){const atoms=Lk.segs.map(c=>({r:((c.semi%12)+12)%12,q:QM[c.q]||'maj'})),res=[];
   for(const mode of ['major','minor'])for(const [kn,k] of [['C',0],['G',7],['A',9]]){const f=G.fits(atoms,k,mode,Lk.id).filter(x=>x.i===0&&x.m===atoms.length);
    if(f.length)res.push(kn+(mode==='minor'?'m':'')+(f[0].z===2?' half speed':'')+(f[0].rubs+f[0].outs?' ('+f[0].rubs+' rub, '+f[0].outs+' out)':''))}
   fit.push(Lk.name+': '+(res.join(', ')||'FITS NOWHERE'))}
  return {out,fit,last}},{MAJ,MIN,MAJMOVES,MINMOVES});
 await b.close();const rows=R.out;
 const bad=rows.filter(r=>r[1]<0);if(bad.length)console.log('UNKNOWN chord in: '+bad.map(r=>r[0]).join(', '));
 const ok=rows.filter(r=>r[1]>=0).sort((x,y)=>x[1]-y[1]);
 console.log('Fewest licks ('+N+'): '+ok.slice(0,N).map(r=>r[0]+' ('+r[1]+')').join(', '));
 console.log('All: '+rows.map(r=>r[0]+' '+r[1]).join(' | '));
 console.log('Newest batch ('+R.last+') fits its own chords in:');R.fit.forEach(x=>console.log('  '+x));})();
