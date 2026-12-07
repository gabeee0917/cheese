/* Count and page unique six-string grips without keeping every result in memory. */
((root, factory) => {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.GuitarLabShapeCatalog = api;
})(typeof window === 'undefined' ? null : window, () => {
  'use strict';
  const tuning = [40,45,50,55,59,64];
  const bits = new Uint8Array(4096);
  for (let i=1; i<bits.length; i++) bits[i]=bits[i>>1]+(i&1);
  const range = (v,lo,hi) => Number.isInteger(v) && v>=lo && v<=hi;

  // A finger can barre equal frets across skipped strings or notes stopped higher.
  // A sounding open string or a lower stop splits that barre into two grips.
  function fingering(frets) {
    const groups=[],active=new Map(),stops=frets.filter(f=>f>0);
    for(const [s,fret] of frets.entries()){
      if(fret===null)continue;
      for(const f of active.keys())if(f>fret)active.delete(f);
      if(fret===0)continue;
      if(!active.has(fret)){
        const finger={fret,from:s,to:s};
        groups.push(finger);active.set(fret,finger);
      }else active.get(fret).to=s;
    }
    groups.sort((a,b)=>a.fret-b.fret||a.from-b.from);
    return {positions:stops.length?1+Math.max(...stops)-Math.min(...stops):0,fingers:groups};
  }

  function create({tones,bass=null,low=0,high=24,reach=4,open='any',voices=0,
    partial=false,strings=Array(6).fill('any')}={}) {
    if (!Array.isArray(tones) || !tones.length || tones.some(v=>!range(v,0,11)) ||
        (bass!==null && !range(bass,0,11)) || !range(low,0,24) || !range(high,low,24) ||
        !range(reach,1,4) || !(voices===0 || range(voices,2,6)) ||
        !['any','prefer','only','none'].includes(open) || !Array.isArray(strings) || strings.length!==6 ||
        strings.some(v=>!['any','sound','open','mute','fret'].includes(v) && !(typeof v==='string' && String(+v)===v && range(+v,1,24)))) {
      throw Error('Choose a valid chord, string setup and fret range.');
    }
    const chordMask=tones.reduce((mask,pc)=>mask|1<<pc,0);
    const allowed=chordMask|(bass===null?0:1<<bass);
    const groups=[];
    let total=0;
    const full=partial?Math.min(2,bits[chordMask]):bits[chordMask];
    const bassPitches=bass===null?[null]:Array.from({length:49},(_,i)=>40+i).filter(n=>n%12===bass);
    // Each grip belongs to exactly one lowest fretted position and physical bass pitch.
    // Open strings can ring with the fretted hand anywhere on the neck.
    for (const openness of open==='prefer'?['only','none']:[open]) {
      for (let anchor=0; anchor<=high; anchor++) {
        if ((anchor && anchor<low) || (!anchor && openness==='none')) continue;
        for (const floor of bassPitches) {
          const group=makeGroup(anchor,openness,floor);
          if (group) {groups.push(group);total+=group.total;}
        }
      }
    }

    function makeGroup(anchor,openness,floor) {
      const top=anchor?Math.min(high,anchor+reach-1):0;
      const needFlags=(anchor?1:0)|(openness==='only'?2:0)|(floor!==null?4:0);
      const rows=tuning.map((base,s)=>{
        const policy=strings[s], fixed=Number(policy)||0, options=[];
        function add(fret) {
          const midi=base+fret, bit=1<<(midi%12);
          if (!(allowed&bit) || (floor!==null && midi<floor)) return;
          const flags=(fret===anchor?1:0)|(fret===0?2:0)|(midi===floor?4:0);
          const finger=fret?1<<(fret-anchor):0;
          options.push({fret,mask:bit&chordMask,flags:flags&needFlags,finger,keep:finger?2*finger-1:0});
        }
        if (policy!=='mute') {
          if (!fixed && openness!=='none' && policy!=='fret') add(0);
          if (anchor && policy!=='open') {
            if(fixed){if(fixed>=anchor && fixed<=top)add(fixed);}
            else for(let f=anchor;f<=top;f++) add(f);
          }
        }
        if (policy==='any' || policy==='mute') options.push({fret:null,mask:0,flags:0,finger:0,keep:15});
        return options;
      });
      if (rows.some(row=>!row.length)) return null;
      const memo=rows.map(()=>new Map()),suffix=new Array(7).fill(0),possible=new Array(7).fill(0);
      for(let s=5;s>=0;s--) {
        suffix[s]=rows[s].reduce((v,n)=>v|n.mask,suffix[s+1]);
        possible[s]=rows[s].reduce((v,n)=>v|n.flags,possible[s+1]);
      }
      // Low four bits are barre frets still available. Upper bits count fingers used.
      function nextHand(hand,op){
        const active=hand&15,extra=op.finger && !(active&op.finger)?16:0;
        return (hand&~15)+extra+((active&op.keep)|op.finger);
      }
      function count(s,mask,flags,played,hand) {
        if (hand>=80 || (flags|possible[s])!==needFlags || bits[mask|suffix[s]]<full ||
            bits[mask]+6-s<full || (voices && (played>voices || played+6-s<voices))) return 0;
        if (s===6) return Number(bits[mask]>=full && (!voices || played===voices));
        // Once a partial shape has enough pitches, their identities no longer affect the suffix count.
        const coverage=partial && bits[mask]>=full?4096:mask;
        const key=((coverage*8+flags)*8+played)*80+hand;
        if(memo[s].has(key)) return memo[s].get(key);
        let n=0;
        for(const op of rows[s]) n+=count(s+1,mask|op.mask,flags|op.flags,played+Number(!!voices && op.fret!==null),nextHand(hand,op));
        memo[s].set(key,n);
        return n;
      }
      const size=count(0,0,0,0,0);
      if(!size) return null;
      function visit(skip,limit,out) {
        const frets=new Array(6);
        function walk(s,mask,flags,played,hand) {
          if(!limit) return;
          if(s===6) {out.push(frets.slice());limit--;return;}
          for(const op of rows[s]){
            const m=mask|op.mask,f=flags|op.flags,v=played+Number(!!voices && op.fret!==null);
            const next=nextHand(hand,op),size=count(s+1,m,f,v,next);
            if(skip>=size){skip-=size;continue;}
            frets[s]=op.fret;
            walk(s+1,m,f,v,next);
            if(!limit) break;
          }
        }
        walk(0,0,0,0,0);
      }
      return {total:size,visit};
    }
    function page(offset=0,limit=12) {
      const result=[];
      if(!Number.isSafeInteger(offset)||offset<0||!Number.isSafeInteger(limit)||limit<1||offset>=total) return result;
      for(const group of groups) {
        if(offset>=group.total){offset-=group.total;continue;}
        group.visit(offset,limit-result.length,result);
        offset=0;
        if(result.length===limit) break;
      }
      return result;
    }
    return {total,page};
  }
  return {create,fingering};
});
