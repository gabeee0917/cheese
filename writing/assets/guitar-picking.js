
/* ===== Guitar Lab · Fingerpicking & arpeggios (22 Nov 2026) =====
   One engine for every page: the Progression generator, the Melody harmonizer (under your line) and Fills & connections.
   Patterns name the parts of the right hand (the thumb on the bass strings, three fingers on the top strings), not frets.
   A voicing search picks shapes that keep common notes on the same string, the pattern keeps running through each change,
   and every change is connected on purpose: a ringing common note, a walking bass, a half-step lead-in, a hammer-on,
   an early arrival, a hint of the next chord, a small fill or a breath. Long chords move a voice inside. The output is
   Riff Vault notes (string, fret, time in beats), so it plays on the vault's guitar and opens as tab. */
(function(W){'use strict';
const doc=W.document,mod=n=>((n%12)+12)%12,clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),STD=[40,45,50,55,59,64],EPS=1e-6;
function rngOf(seed){let a=(seed>>>0)||1;return()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}}
function hash(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}

/* ---------- 1 · the patterns ----------
   grid: [step (16ths from 1), tokens joined with +]
   thumb: p = the next note of the thumb line, pB = the bass, pA = the alternate bass, pA2 = the other alternate
   fingers: T = top string, I2 = the next one down, I1 = the lowest finger string, C = I1+I2+T together, X = a brush over I2 and T
   moves: Tu / Td = the top voice steps up / down to a neighbour, Th / I2h = hammer-on into that string's note
   arpeggio degrees: d1 d5 d8 d9 d10 (from the bass). > = accent */
const PATS=[
 {id:'travis',fam:'finger',name:'Travis picking',meter:[4,4],tempo:[80,132],thumb:'travis',tone:'clean',voice:'open',
  feel:'A steady alternating bass with bright answers between the beats: the folk backbone.',evokes:'James Taylor, Paul Simon, Elliott Smith',
  why:'The thumb plays every beat and alternates strings like a bass player; the fingers answer on the off-beats, and the pinch on 1 anchors each bar.',
  fing:{I1:'i',I2:'i',T:'m'},like:{push:1,walk:.8,hammer:.7},
  grid:[[1,'p+T'],[3,'I2'],[5,'p'],[7,'T'],[9,'p'],[11,'I2'],[13,'p'],[15,'T']],
  alt:[[1,'p+T'],[3,'I2'],[5,'p'],[7,'Tu'],[9,'p+I1'],[11,'I2'],[13,'p'],[15,'T']]},
 {id:'travisTune',fam:'finger',name:'Travis with a tune on top',meter:[4,4],tempo:[88,128],thumb:'travis',tone:'clean',voice:'open',
  feel:'The top string sings a little tune that lands just before the beat.',evokes:'Merle Travis, Chet Atkins, Paul Simon',
  why:'The same steady thumb, but the top notes move and arrive a sixteenth early, ringing across the beat, so the bar bounces.',
  fing:{I1:'i',I2:'i',T:'m'},like:{push:1.2,hammer:.7,walk:.6},
  grid:[[1,'p+T'],[4,'I2'],[5,'p'],[7,'Tu'],[9,'p'],[11,'I2'],[13,'p'],[15,'T']],
  alt:[[1,'p+T'],[4,'I2'],[5,'p'],[7,'Td'],[9,'p'],[11,'Tu'],[13,'p'],[15,'T']]},
 {id:'claw',fam:'finger',name:'Clawhammer roll',meter:[4,4],tempo:[86,120],thumb:'claw',tone:'clean',voice:'open',
  feel:'A circling bass under three sparse high notes: hypnotic, with room for a voice.',evokes:'Dear Prudence and Julia (John Lennon), Donovan',
  why:'The thumb circles the bass strings (5th string, 4th, 6th, 4th) instead of rocking back and forth, and the fingers leave space between their notes.',
  fing:{I1:'i',I2:'m',T:'a'},like:{ring:1,walk:.7,approach:.5},
  grid:[[1,'p+T'],[5,'p'],[7,'I1'],[9,'p'],[11,'I2'],[13,'p']],
  alt:[[1,'p+T'],[5,'p'],[7,'I1'],[9,'p'],[11,'I2'],[13,'p'],[15,'Tu']]},
 {id:'brush',fam:'finger',name:'Thumb and brush',meter:[4,4],tempo:[76,104],thumb:'alt',tone:'clean',voice:'open',
  feel:'Bass on 1 and 3, a finger brushing two strings in between: airy and conversational.',evokes:'Blackbird and Mother Nature’s Son (Paul McCartney)',
  why:'One finger brushes the top two strings together between the bass notes, so it sounds half picked, half strummed.',
  fing:{I1:'i',I2:'i',T:'i'},like:{walk:1.3,ring:.6},
  grid:[[1,'p'],[5,'X'],[7,'X'],[9,'p'],[13,'X'],[15,'X']],
  alt:[[1,'p'],[5,'X'],[7,'X'],[9,'p'],[11,'I1'],[13,'X'],[15,'X']]},
 {id:'drone',fam:'finger',name:'Rocking drone',meter:[4,4],tempo:[70,108],thumb:'alt',tone:'clean',voice:'open',swing:.55,
  feel:'The thumb rocks on the bass like a pulse while the fingers move above it.',evokes:'Pink Moon and Road (Nick Drake)',
  why:'A repeated low note keeps a steady pulse, and open strings keep ringing through the changes, so the chords blur into each other.',
  fing:{I1:'i',I2:'m',T:'a'},like:{ring:1.4,hammer:.5},
  grid:[[1,'pB+T'],[3,'pB'],[4,'I2'],[5,'pA'],[7,'pB+I1'],[8,'T'],[9,'pB+T'],[11,'pB'],[13,'pA+I2'],[15,'I1']]},
 {id:'ballad68',fam:'finger',name:'6/8 ballad, moving middle',meter:[6,8],tempo:[66,108],thumb:'alt',tone:'clean',voice:'open',
  feel:'A slow rocking 6/8: the thumb carries the bass and a middle voice.',evokes:'Between the Bars (Elliott Smith)',
  why:'The thumb plays the bass and the note above it, the fingers answer with two or three soft notes, and when chords change only a note or two moves.',
  fing:{I1:'i',I2:'m',T:'a'},like:{walk:1.3,ring:.8,hammer:.4},
  grid:[[1,'pB'],[3,'pA'],[5,'C'],[7,'pB'],[9,'pA'],[11,'I2+T']],
  alt:[[1,'pB'],[3,'pA'],[5,'I2+T'],[7,'pA2'],[9,'I1'],[11,'I2+Tu']]},
 {id:'falling',fam:'finger',name:'Hammer-on sighs',meter:[4,4],tempo:[96,130],thumb:'alt',tone:'clean',voice:'open',
  feel:'Little hammer-ons that sigh into the chord while the bass keeps moving.',evokes:'Anji (Davy Graham, Paul Simon)',
  why:'Each hammer-on starts on a neighbour note and lands on a chord note without a new pluck, so every bar sighs and resolves.',
  fing:{I1:'i',I2:'i',T:'m'},like:{walk:1.5,approach:.6},
  grid:[[1,'pB'],[3,'Th'],[5,'I2'],[7,'pA'],[9,'Th'],[11,'I2h'],[13,'pA'],[15,'I1']]},
 {id:'bossa',fam:'finger',name:'Bossa nova',meter:[4,4],tempo:[96,132],thumb:'two',tone:'nylon',voice:'closed',cycle:2,gate:.6,
  feel:'A calm bass on 1 and 3 while soft chords float off the beat.',evokes:'Jobim and João Gilberto: Corcovado, The Girl from Ipanema',
  why:'The thumb plays root and fifth like a heartbeat; three fingers pluck the chord together in a two-bar rhythm that pulls away from the bass.',
  fing:{I1:'i',I2:'m',T:'a'},like:{approach:1.5,ring:.8},
  grid:[[1,'p+C'],[5,'C'],[9,'p'],[11,'C'],[15,'C']],
  grid2:[[1,'p'],[3,'C'],[7,'C'],[9,'p'],[13,'C']]},
 {id:'arch34',fam:'finger',name:'Waltz arpeggio (3/4)',meter:[3,4],tempo:[56,96],thumb:'alt',tone:'nylon',voice:'open',
  feel:'Up to the top string and back down in waltz time: intimate.',evokes:'Classical guitar studies (Giuliani), waltz-time ballads',
  why:'The notes climb to the top string and fall back (thumb, index, middle, ring, middle, index), so the top note peaks mid-bar and nothing jumps.',
  fing:{I1:'i',I2:'m',T:'a'},like:{ring:1,walk:.8},
  grid:[[1,'pB'],[3,'I1'],[5,'I2'],[7,'T'],[9,'I2'],[11,'I1']],
  alt:[[1,'pB'],[3,'T'],[5,'I2'],[7,'I1'],[9,'I2'],[11,'Tu']]},
 {id:'cascade',fam:'finger',name:'Ringing cascade',meter:[4,4],tempo:[60,92],thumb:'alt',tone:'clean',voice:'open',
  feel:'Harp-like: every note on a different string, all of them ringing.',evokes:'Joni Mitchell’s open-string shimmer (Cactus Tree, Little Green)',
  why:'Each note falls on a new string and keeps ringing, so the notes overlap like a harp while the top voice steps up and back.',
  fing:{I1:'i',I2:'m',T:'a'},like:{ring:1.5,hammer:.5},
  grid:[[1,'pB'],[2,'T'],[3,'I2'],[4,'I1'],[5,'pA'],[6,'Tu'],[7,'I2'],[8,'I1'],[9,'pB'],[10,'T'],[11,'I2'],[12,'I1'],[13,'pA'],[14,'Tu'],[15,'I2'],[16,'I1']]},
 {id:'roll332',fam:'finger',name:'Rolling 3+3+2',meter:[4,4],tempo:[80,112],thumb:'alt',tone:'clean',voice:'open',soft:true,
  feel:'A hushed, banjo-like roll that lines up again every half bar.',evokes:'Sufjan Stevens (Carrie & Lowell)',
  why:'Groups of three notes against four beats make the accent shift (3+3+2), so it rolls forward and resets every half bar.',
  fing:{I1:'i',I2:'i',T:'m'},like:{ring:1.3,walk:.6},
  grid:[[1,'pB>'],[2,'I2'],[3,'T'],[4,'pA>'],[5,'I2'],[6,'T'],[7,'pB>'],[8,'I2'],[9,'pB>'],[10,'I2'],[11,'T'],[12,'pA>'],[13,'I2'],[14,'T'],[15,'pB>'],[16,'I2']]},
 {id:'updown',fam:'arp',name:'Up and down',meter:[4,4],tempo:[60,112],thumb:'alt',tone:'clean',voice:'open',
  feel:'Bass, then up through the chord to the top and back down: a wave with no jump.',evokes:'House of the Rising Sun, Everybody Hurts',
  why:'It climbs the shape to the top note and turns around instead of jumping back to the bass, so the line never breaks.',
  fing:{I1:'i',I2:'m',T:'a'},like:{ring:1,walk:.9,preview:.5},
  grid:[[1,'pB'],[3,'I1'],[5,'I2'],[7,'T'],[9,'I2'],[11,'I1'],[13,'pA'],[15,'I1']]},
 {id:'rise16',fam:'arp',name:'Shimmering sixteenths',meter:[4,4],tempo:[60,96],thumb:'alt',tone:'bright',voice:'open',
  feel:'A constant wave of sixteenths: the harmony shimmers rather than strikes.',evokes:'Explosions in the Sky, post-rock swells',
  why:'Up and down the whole shape twice a bar; nothing is accented, so the chords change like light changing colour.',
  fing:{I1:'i',I2:'m',T:'a'},like:{ring:1.3,fill:.4},
  grid:[[1,'pB'],[2,'pA'],[3,'I1'],[4,'I2'],[5,'T'],[6,'I2'],[7,'I1'],[8,'pA'],[9,'pB'],[10,'pA'],[11,'I1'],[12,'I2'],[13,'T'],[14,'I2'],[15,'I1'],[16,'pA']]},
 {id:'spread',fam:'arp',name:'Wide piano spread',meter:[4,4],tempo:[56,88],thumb:'alt',tone:'clean',voice:'spread',
  feel:'Root, fifth and octave, then the 9 and 10 at the top: wide and lifting.',evokes:'Brian Wilson and Burt Bacharach ballads',
  why:'An open fifth and octave give a piano-like spread, and the 9 rising to the 10 at the peak adds lift without thickening the chord.',
  fing:{I1:'i',I2:'m',T:'a'},like:{ring:1,walk:.8,fill:.6},
  grid:[[1,'d1'],[3,'d5'],[5,'d8'],[7,'d9'],[9,'d10'],[11,'d9'],[13,'d8'],[15,'d5']]},
 {id:'arpeggi',fam:'arp',name:'Interlocking loops',meter:[4,4],tempo:[132,160],thumb:'alt',tone:'bright',voice:'open',loop3:true,
  feel:'A three-note loop against four beats, and a second loop that joins later: an oceanic build.',evokes:'Weird Fishes/Arpeggi (Radiohead)',
  why:'Three notes cycling over four beats make the accent drift, and a second loop on the off-beats joins halfway, so it builds without getting louder.',
  fing:{I1:'i',I2:'m',T:'a'},like:{ring:1.5},grid:[]},
 {id:'outside',fam:'arp',name:'Outside in',meter:[4,4],tempo:[70,120],thumb:'alt',tone:'clean',voice:'open',
  feel:'Bass and top note answer each other, closing in on the middle.',evokes:'A Travis-like conversation between bass and melody',
  why:'It alternates the lowest and highest notes and works inward, so the bass line and the top line stay audible as two voices.',
  fing:{I1:'i',I2:'m',T:'a'},like:{walk:1,push:.6,ring:.6},
  grid:[[1,'pB'],[3,'T'],[5,'pA'],[7,'I2'],[9,'I1'],[11,'I2'],[13,'pA'],[15,'T']]}
];
PATS.forEach(p=>{p.usesA2=[p.grid,p.alt,p.grid2].some(g=>g&&g.some(x=>/pA2/.test(x[1])))});
const PAT=Object.fromEntries(PATS.map(p=>[p.id,p]));
const DEV={auto:'Choose for me',ring:'Let it ring',walk:'Walk the bass',approach:'Half-step lead-in',hammer:'Hammer into it',push:'Arrive early',preview:'Hint the next chord',fill:'Little fill',hold:'Take a breath'};
const DEV_ORDER=['ring','walk','approach','hammer','push','preview','fill','hold'];
/* thumb lines by the string the bass sits on (0 = low E): the strings the thumb visits on each beat */
const THUMB={alt:[[0,2,0,2],[1,2,1,2],[2,3,2,3],[3,4,3,4]],travis:[[0,2,1,2],[1,2,0,2],[2,3,1,3],[3,4,2,4]],claw:[[1,2,0,2],[1,2,0,2],[2,3,1,3],[3,4,2,4]],two:[[0,1],[1,0],[2,1],[3,2]]};

/* ---------- 2 · harmony helpers ---------- */
const MODES={major:[0,2,4,5,7,9,11],minor:[0,2,3,5,7,8,10],dorian:[0,2,3,5,7,9,10],phrygian:[0,1,3,5,7,8,10],lydian:[0,2,4,6,7,9,11],mixolydian:[0,2,4,5,7,9,10],locrian:[0,1,3,5,6,8,10],harmonicMinor:[0,2,3,5,7,8,11],melodicMinor:[0,2,3,5,7,9,11]};
const LET='CDEFGAB',NATS=[0,2,4,5,7,9,11],KEY_MAJ=['C','D♭','D','E♭','E','F','F♯','G','A♭','A','B♭','B'],KEY_MIN=['C','C♯','D','E♭','E','F','F♯','G','G♯','A','B♭','B'];
function speller(key,mode,keyName){const sc=(MODES[mode]||MODES.major).map(x=>mod(key+x)),minorish=/minor|dorian|phrygian|locrian/i.test(mode||'');
 const kn=keyName&&/^[A-G]/.test(keyName)?keyName:(minorish?KEY_MIN:KEY_MAJ)[mod(key)],li=LET.indexOf(kn[0]);
 const dia=pc=>{const k=sc.indexOf(mod(pc));if(k<0)return null;const L=LET[(li+k)%7],d=mod(pc-NATS[LET.indexOf(L)]);return L+(d===1?'♯':d===11?'♭':d===2?'𝄪':d===10?'𝄫':'')};
 const flatKey=sc.some(pc=>/♭/.test(dia(pc)||''));
 return (pc,hint)=>{pc=mod(pc);const d=dia(pc);if(d)return d;const nat=NATS.indexOf(pc);if(nat>=0)return LET[nat];
  const sharp=LET[NATS.indexOf(mod(pc-1))]+'♯',flat=LET[NATS.indexOf(mod(pc+1))]+'♭';return hint==='up'?sharp:hint==='down'?flat:flatKey?flat:sharp}}
const DEGW={0:'root',1:'♭9',2:'2',3:'♭3',4:'3',5:'4',6:'♭5',7:'5',8:'♭6',9:'6',10:'♭7',11:'7'};
function normChord(c){const r=mod(c.r),pcs=[...new Set((c.pcs&&c.pcs.length?c.pcs:[r,r+4,r+7]).map(mod))];if(!pcs.includes(r))pcs.unshift(r);const bass=c.bass!=null?mod(c.bass):r;if(!pcs.includes(bass))pcs.push(bass);
 const iv=p=>mod(p-r),find=(...ds)=>{for(const d of ds){const p=pcs.find(x=>iv(x)===d);if(p!=null)return p}return null};
 const third=find(4,3),fifth=find(7,6,8),seventh=find(11,10),sus=third==null?find(5,2):null;
 const colours=pcs.filter(p=>p!==r&&p!==third&&p!==fifth&&p!==seventh&&p!==bass);
 const fr=Array.isArray(c.frets)&&c.frets.length===6&&c.frets.some(f=>f!=null)?c.frets.map(f=>f==null?null:+f):null;
 return {r,pcs,bass,third,fifth,seventh,sus,colours,label:String(c.label||''),len:+c.len||0,frets:fr,
  major:third!=null&&iv(third)===4,minor:third!=null&&iv(third)===3,dom:third!=null&&iv(third)===4&&seventh!=null&&iv(seventh)===10,dim:third!=null&&iv(third)===3&&fifth!=null&&iv(fifth)===6}}
/* colours that sit well as a passing top note over a chord */
function colourOK(ch,pc){const d=mod(pc-ch.r);if(ch.pcs.includes(pc))return true;if(ch.dim)return false;if(ch.sus!=null)return [2,5,7,9,10].includes(d);
 if(ch.minor)return [2,5,10].includes(d);if(ch.dom)return [2,9].includes(d);if(ch.major)return [2,9,11].includes(d);return d===2}
function addNine(ch){const d=ch.pcs.map(p=>mod(p-ch.r));return !d.includes(1)&&!(d.includes(3)&&d.includes(4))&&!ch.dim}

/* ---------- 3 · shapes: every playable grip, then the sequence that moves least ---------- */
/* grips guitarists actually use: open shapes (exact) and the movable E- and A-shape barres */
const OPEN=['x32010','x02220','320003','320033','022100','xx0232','133211','xx3211','x13331','x24442','x02210','022000','xx0231','x24432','244222','x35543','355333',
 'x32310','x02020','320001','020100','xx0212','x21202','x02010','022030','020000','xx0211','x20202','x32000','xx3210','320002','x02120','xx0222','021100',
 'x02200','x02230','xx0230','xx0233','022200','x32030','x32210','320000','xx0202','x02222','x02232','xx0201','x32033','022010','002210','x20033','x20003','332010','032010','200232','3x2210','x33211','xx0000','x00232','x0x232','xx3211','x30210','x32013'].map(t=>t.split('').map(c=>c==='x'?null:+c).join(','));
const OPENSET=new Set(OPEN),MOVE=['0,2,2,1,0,0','0,2,2,0,0,0','0,2,0,1,0,0','0,2,0,0,0,0','0,2,1,1,0,0',',0,2,2,2,0',',0,2,2,1,0',',0,2,0,2,0',',0,2,0,1,0',',0,2,1,2,0'];
function familiar(fr){const k=fr.join(',');if(OPENSET.has(k))return 1.4;const lo=Math.min(...fr.filter(f=>f!=null));if(lo<1)return 0;const rel=fr.map(f=>f==null?'':f-lo).join(',');return MOVE.includes(rel)?.8:0}
const SHC=new Map();
function shapesFor(ch,style,tune){const ck=[ch.pcs.join('.'),ch.bass,ch.r,style,tune.join('.')].join('|');if(SHC.has(ck))return SHC.get(ck);
 const pcs=style==='spread'&&addNine(ch)?[...new Set([...ch.pcs,mod(ch.r+2)])]:ch.pcs,out=[],seen=new Set();
 const maxB=style==='closed'?10:8,fr=Array(6).fill(null);
 const consider=()=>{const ss=[];for(let s=0;s<6;s++)if(fr[s]!=null)ss.push(s);const n=ss.length;if(n<3)return;
  const notes=ss.map(s=>tune[s]+fr[s]);if(mod(notes[0])!==ch.bass)return;let gaps=0;for(let k=1;k<n;k++)gaps+=ss[k]-ss[k-1]-1;if(gaps>1)return;
  const fretted=ss.filter(s=>fr[s]>0).map(s=>fr[s]);let lo=0,hi=0,fingers=0;if(fretted.length){lo=Math.min(...fretted);hi=Math.max(...fretted);if(hi-lo>3)return;const atLo=fretted.filter(f=>f===lo).length;fingers=fretted.length-(atLo>1?atLo-1:0);if(fingers>4)return}
  const id=fr.join(',');if(seen.has(id))return;seen.add(id);
  const got=new Set(notes.map(mod)),opens=ss.filter(s=>fr[s]===0).length,top=notes[n-1];let cost=0;
  if(ch.third!=null&&!got.has(ch.third))cost+=7;if(ch.seventh!=null&&!got.has(ch.seventh))cost+=4.5;if(ch.sus!=null&&!got.has(ch.sus))cost+=5;
  ch.colours.forEach(p=>{if(!got.has(p))cost+=1.8});if(ch.fifth!=null&&!got.has(ch.fifth))cost+=.3;if(ch.bass!==ch.r&&!got.has(ch.r))cost+=2.5;
  if(ch.third!=null&&notes.filter(m=>mod(m)===ch.third).length>1)cost+=style==='closed'?.7:.15;cost-=familiar(fr)*(style==='closed'?.4:1);
  if(n>1&&notes[1]-notes[0]<3&&notes[0]<55)cost+=1.6;else if(n>1&&notes[1]-notes[0]<=4&&notes[0]<45)cost+=.8;
  cost+=ss[0]===2?.3:ss[0]>=3?2.2:0;
  if(top<62)cost+=(62-top)*.3;if(top>79)cost+=(top-79)*.35;
  if(style==='closed'){cost+=opens*.9+Math.abs(n-4)*.6+Math.abs(lo-4)*.1+(gaps?.2:0)}
  else if(style==='spread'){const tg=[0,7,12,14,ch.third!=null?mod(ch.third-ch.r)+12:16];for(let k=1;k<Math.min(n,5);k++)cost+=Math.min(6,Math.abs(notes[k]-notes[0]-tg[k]))*.4;cost+=n<5?(5-n)*1.4:0;cost+=lo*.15-opens*.15}
  else{cost+=lo*.3-opens*.22+Math.max(0,5-n)*.35+(fingers>3?.35:0)+gaps*.4}
  out.push({fr:fr.slice(),cost,top,lo,hi,notes})};
 for(let b=0;b<=maxB;b++){const cand=tune.map(o=>{const l=[null];if(b<=4&&pcs.includes(mod(o)))l.push(0);for(let f=Math.max(1,b);f<=b+3;f++)if(pcs.includes(mod(o+f)))l.push(f);return l});
  const walk=s=>{if(s===6){consider();return}for(const f of cand[s]){fr[s]=f;walk(s+1)}};walk(0)}
 out.sort((a,b)=>a.cost-b.cost);const keep=out.slice(0,18);
 if(!keep.length){const G=W.GuitarLabGrips;let f=null;try{f=G&&G.grip({r:ch.r,pcs:ch.pcs,bass:ch.bass})}catch(e){}if(!f){f=Array(6).fill(null);for(let s=0;s<6;s++)for(let k=0;k<=12;k++)if(ch.pcs.includes(mod(tune[s]+k))){f[s]=k;break}}
  const ss=[0,1,2,3,4,5].filter(s=>f[s]!=null),fr2=f.filter(x=>x>0);keep.push({fr:f,cost:20,top:tune[ss.at(-1)]+f[ss.at(-1)],lo:fr2.length?Math.min(...fr2):0,hi:fr2.length?Math.max(...fr2):0,notes:ss.map(s=>tune[s]+f[s])})}
 SHC.set(ck,keep);if(SHC.size>400)SHC.delete(SHC.keys().next().value);return keep}
function shapeInfo(fr,tune){const ss=[0,1,2,3,4,5].filter(s=>fr[s]!=null),fz=ss.filter(s=>fr[s]>0).map(s=>fr[s]);return {fr,notes:ss.map(s=>tune[s]+fr[s]),top:ss.length?tune[ss.at(-1)]+fr[ss.at(-1)]:60,lo:fz.length?Math.min(...fz):0,hi:fz.length?Math.max(...fz):0,cost:0}}
function moveCost(a,b){let c=Math.abs(a.lo-b.lo)*.3;for(let s=0;s<6;s++)if(a.fr[s]!=null&&a.fr[s]===b.fr[s])c-=.6;const d=Math.abs(a.top-b.top);c+=d===0?0:d<=2?.35:d<=4?1:d<=7?2.2:3.5;
 let mv=0;for(const m of b.notes)mv+=Math.min(...a.notes.map(p=>Math.abs(p-m)));return c+mv*.05}
/* Viterbi over the whole progression (and round the loop): the shapes that move least and keep common notes on the same string */
function chooseShapes(chs,style,tune,wrap){const C=chs.map(ch=>ch.frets?[shapeInfo(ch.frets,tune)]:shapesFor(ch,style,tune));if(!C.length)return [];
 const back=[C[0].map(x=>({s:x.cost,bp:-1}))];
 for(let k=1;k<C.length;k++)back.push(C[k].map(x=>{let best=1e9,bi=0;C[k-1].forEach((y,j)=>{const v=back[k-1][j].s+moveCost(y,x);if(v<best){best=v;bi=j}});return {s:best+x.cost,bp:bi}}));
 let j=0,bs=1e9;back.at(-1).forEach((x,i)=>{if(x.s<bs){bs=x.s;j=i}});const path=[];for(let k=C.length-1;k>=0;k--){path[k]=j;j=back[k][j].bp}
 if(wrap&&C.length>1){let best=1e9,bj=path[0];C[0].forEach((x,i)=>{const v=x.cost+moveCost(C.at(-1)[path.at(-1)],x)+moveCost(x,C[1][path[1]]);if(v<best){best=v;bj=i}});path[0]=bj}
 return path.map((i,k)=>C[k][i].fr.slice())}

/* ---------- 4 · who plays what: the thumb's strings and the three finger strings ---------- */
function roleMap(fr0,ch,pat,tune){const fr=fr0.slice(),pcOf=(s,f)=>mod(tune[s]+f),snd=()=>[0,1,2,3,4,5].filter(s=>fr[s]!=null);let ss=snd();
 if(!ss.length){fr[1]=mod(ch.r-tune[1]);ss=[1]}
 const B=ss[0],fz=ss.filter(s=>fr[s]>0).map(s=>fr[s]);let lo=fz.length?Math.min(...fz):0,hi=fz.length?Math.max(...fz):0;const ext=new Set();
 const reach=(s,below,finger)=>{if(fr[s]!=null)return true;let best=null,bc=1e9;
  for(let f=0;f<=Math.max(hi+1,4);f++){if(f>0&&lo>0&&f<lo-1)continue;const pc=pcOf(s,f);if(!ch.pcs.includes(pc))continue;const d=mod(pc-ch.r);if(below&&!(d===7||d===0))continue;
   if(f>0){const nlo=lo?Math.min(lo,f):f,nhi=Math.max(hi,f);if(nhi-nlo>3)continue}
   const rank=(finger?(pc===ch.third?0:pc===ch.seventh?.3:d===0?.8:d===7?1:.6):(d===7?0:d===0?1:(d===3||d===4)?2:3))+(f===0?-.25:0)+Math.abs(f-(lo||1))*.05;if(rank<bc){bc=rank;best=f}}
  if(best==null)return false;fr[s]=best;ext.add(s);if(best>0){lo=lo?Math.min(lo,best):best;hi=Math.max(hi,best)}return true};
 const bi=Math.min(B,3),res=s=>s>5?B:(fr[s]!=null||reach(s,s<B,false))?s:B;
 const line=(THUMB[pat.thumb]||THUMB.alt)[bi].map(res),A=line[1]!=null&&line[1]!==B?line[1]:res(THUMB.alt[bi][1]),A2=pat.usesA2?res(THUMB.travis[bi][2]):A;
 const tmax=Math.max(B,...line);for(let s=tmax+1;s<=5&&snd().filter(x=>x>tmax).length<3;s++)if(fr[s]==null)reach(s,false,true);
 const FS=snd().filter(s=>s>tmax),T=FS.length?FS.at(-1):snd().at(-1),I2=FS.length>1?FS.at(-2):T,I1=FS.length>2?FS.at(-3):I2;
 const all=snd(),bp=tune[B]+fr[B],deg={d1:B};let prevS=B;[['d5',7],['d8',12],['d9',14],['d10',ch.third!=null?mod(ch.third-ch.r)+12:16]].forEach(([k,w])=>{let best=null,bc=1e9;all.forEach(s=>{if(s<=prevS)return;const c=Math.abs(tune[s]+fr[s]-bp-w);if(c<bc){bc=c;best=s}});deg[k]=best??T;if(best!=null)prevS=best});
 return {fr,B,A,A2,line,T,I2,I1,all,deg,ext,lo,hi,ch}}
const pitchAt=(rm,s,tune)=>tune[s]+rm.fr[s];

const STRN=['low E','A','D','G','B','high E'];
const listJoin=a=>a.length<2?(a[0]||''):a.slice(0,-1).join(', ')+' and '+a.at(-1);

/* ---------- 5 · long chords: one voice inside moves by step each bar ---------- */
function innerLine(rm,ch,nb,tune,nm,next){const pcOf=s=>mod(tune[s]+rm.fr[s]),strs=[rm.I2,rm.I1,rm.T].filter((s,i,a)=>s!=null&&a.indexOf(s)===i&&s>rm.B&&rm.fr[s]!=null);const plans=[];
 if(ch.minor&&!ch.dim){const s=strs.find(s=>pcOf(s)===ch.r&&rm.fr[s]>=1);if(s!=null)plans.push({s,d:[0,-1,-2,-3],why:'the line cliché: root, major 7, ♭7, 6'});
  const s5=ch.fifth!=null&&mod(ch.fifth-ch.r)===7?strs.find(s=>pcOf(s)===ch.fifth):null;if(s5!=null)plans.push({s:s5,d:[0,1,2,1],why:'the 5 rising to the ♯5 and 6, the minor line cliché'});
  const s7=ch.seventh!=null&&mod(ch.seventh-ch.r)===10?strs.find(s=>pcOf(s)===ch.seventh&&rm.fr[s]>=1):null;if(s7!=null)plans.push({s:s7,d:[0,-1,0,-1],why:'the ♭7 and the 6 trading places'})}
 if(ch.major&&!ch.dom){const toFour=next&&mod(next.r-ch.r)===5,sr=strs.find(s=>pcOf(s)===ch.r&&rm.fr[s]>=1);if(sr!=null)plans.push({s:sr,d:toFour?[0,-1,-2,-3]:[0,-1,-3,-1],why:toFour?'a falling line that leans into the 4':'the root slipping to the 7 and 6 and back'});
  const s7=ch.seventh!=null?strs.find(s=>pcOf(s)===ch.seventh&&rm.fr[s]>=2):null;if(s7!=null)plans.push({s:s7,d:[0,-2,0,-2],why:'the 7 and the 6 trading places'});
  const s5=ch.fifth!=null&&mod(ch.fifth-ch.r)===7?strs.find(s=>pcOf(s)===ch.fifth):null;if(s5!=null)plans.push({s:s5,d:[0,1,2,1],why:'a rising line from the 5'})}
 if(ch.sus!=null&&mod(ch.sus-ch.r)===5){const s=strs.find(s=>pcOf(s)===ch.sus&&rm.fr[s]>=1);if(s!=null)plans.push({s,d:[0,-1,-1,-1],why:'the 4 settling onto the 3'})}
 for(const pl of plans){const f0=rm.fr[pl.s],fs=[];for(let b=0;b<nb;b++){const f=f0+pl.d[Math.min(b,pl.d.length-1)];fs.push(f<0||(rm.lo>0&&f>rm.hi+2)?fs[fs.length-1]??f0:f)}
  if(new Set(fs).size<2)continue;const maps=fs.map(f=>f===f0?rm:{...rm,fr:rm.fr.map((x,s)=>s===pl.s?f:x)}),seq=[];fs.forEach(f=>{const n=nm(tune[pl.s]+f);if(seq.at(-1)!==n)seq.push(n)});
  return {maps,s:pl.s,why:`Inside ${ch.label||'the chord'} the ${nm(tune[pl.s]+f0)} on the ${STRN[pl.s]} string moves each bar: ${seq.join(' → ')} (${pl.why}).`}}
 return null}

/* ---------- 6 · the performance ---------- */
function fitGrid(g,ps,spb){if(ps===spb)return g;if(spb<ps)return g.filter(x=>x[0]<=spb);const out=g.slice();for(let off=ps;off<spb;off+=ps)g.forEach(([st,tk])=>{if(st+off<=spb)out.push([st+off,tk])});return out.sort((a,b)=>a[0]-b[0])}
function altOf(g){const out=g.map(x=>x.slice());for(let i=out.length-1;i>=0;i--){const parts=out[i][1].split('+');const k=parts.indexOf('T');if(k>=0){parts[k]='Tu';out[i][1]=parts.join('+');break}}return out}
function loopGrid(b,spb,from2){const g=[],c1=['I1','I2','T'],c2=['T','I2','I1'];for(let st=1;st<=spb;st+=2){const k=(b*spb+st-1)/2;g.push([st,(st===1?'pB+':'')+c1[k%3]])}
 if(b>=from2)for(let st=2;st<=spb;st+=2){const k=(b*spb+st-2)/2;g.push([st,c2[(k+1)%3]+'~'])}return g.sort((a,c)=>a[0]-c[0])}
function perform(o){
 const pat=PAT[o.pattern]||PAT.travis,tune=(Array.isArray(o.tuning)&&o.tuning.length===6?o.tuning:STD).map(m=>m+(+o.capo||0)),bpm=clamp(+o.bpm||84,30,260),spq=60/bpm;
 const ts=Array.isArray(o.ts)&&o.ts.length===2?o.ts.map(Number):pat.meter.slice(),barLen=ts[0]*4/ts[1],spb=Math.max(4,Math.round(barLen*4)),patSteps=Math.round(pat.meter[0]*4/pat.meter[1]*4);
 const key=mod(+o.key||0),mode=MODES[o.mode]?o.mode:'major',scale=MODES[mode].map(x=>mod(key+x)),nm=speller(key,mode,o.keyName);
 const chs=(o.chords||[]).map(normChord);if(!chs.length)return null;chs.forEach(c=>{if(!(c.len>0))c.len=barLen});
 const L=chs.reduce((a,c)=>a+c.len,0);let passes=Math.max(1,Math.round(+o.passes||1));if(o.span)passes=Math.max(1,Math.ceil((+o.span-EPS)/L));
 const loop=!!o.loop,melody=Array.isArray(o.melody)&&o.melody.length?o.melody.filter(m=>m&&m.s!=null).map(m=>({t:+m.t,d:+m.d,s:+m.s,p:m.m!=null?+m.m:tune[+m.s]+(+m.f||0)})):null;
 const R=rngOf(hash(pat.id+'|'+chs.map(c=>c.pcs.join('.')+'/'+c.bass+':'+c.len).join(' ')+'|'+(o.seed||0)));
 const shapes=chooseShapes(chs,pat.voice||'open',tune,loop||passes>1),rms=shapes.map((fr,i)=>roleMap(fr,chs[i],pat,tune));
 const occ=[];let t=0;for(let p=0;p<passes;p++)chs.forEach((c,i)=>{occ.push({i,p,t0:t,t1:t+c.len,ch:c,rm:rms[i],label:c.label||('Chord '+(i+1)),rmb:[rms[i]]});t+=c.len});let total=t,endInfo=null;
 // ending: when the last chord isn't home, every bar plays and the piece comes home (or rings on the last chord) one bar later
 if(o.ending!==false&&!loop&&o.endOn!=='here'){const last=occ.at(-1);if(last.ch.r!==key||o.endOn==='after'){const home=occ.find(O=>O.p===0&&O.ch.r===key),src=o.endOn==='last'?last:home||last;
   occ.push({i:src.i,p:passes,t0:total,t1:total+barLen,ch:{...src.ch,len:barLen},rm:src.rm,label:src.label,rmb:[src.rm],extra:true});endInfo={home:src!==last,label:src.label};total+=barLen}}
 // long chords: a voice inside moves
 const lines=[];occ.forEach(O=>{O.seg=barLen});if(o.inner!==false)occ.forEach((O,k)=>{const nb=Math.floor((O.ch.len+EPS)/barLen);if(nb<2||O.extra)return;const half=nb===2,steps=half?4:nb,nx=occ[k+1]||(loop?occ[0]:null),ln=innerLine(O.rm,O.ch,steps,tune,nm,nx&&nx.ch);if(ln){O.rmb=ln.maps;O.seg=half?barLen/2:barLen;if(O.p===0)lines.push({i:O.i,label:O.label,why:ln.why.replace('each bar',half?'every half bar':'each bar')})}});
 const rmAt=(O,tt)=>O.rmb[Math.min(O.rmb.length-1,Math.max(0,Math.floor((tt-O.t0+EPS)/(O.seg||barLen))))];
 const occIdx=tt=>{let lo=0,hi=occ.length-1;while(lo<hi){const m=(lo+hi+1)>>1;if(occ[m].t0<=tt+EPS)lo=m;else hi=m-1}return lo};
 const ev=[],at=new Map(),kOf=(tt,s)=>Math.round(tt*1000)+'|'+s;
 const addEv=e=>{const k=kOf(e.t,e.s);if(at.has(k))return null;at.set(k,e);ev.push(e);return e};
 const removeWhere=pred=>{for(let i=ev.length-1;i>=0;i--)if(pred(ev[i])){at.delete(kOf(ev[i].t,ev[i].s));ev.splice(i,1)}};
 const fingOf=r=>pat.fing[r]||'i',phrase=o.phrase!==false,nBars=Math.max(1,Math.ceil((total-EPS)/barLen)),from2=pat.loop3?Math.max(2,Math.floor(nBars/2)):Infinity;
 const neighbor=(rm,ch,s,dir)=>{const f=rm.fr[s],p=tune[s]+f;for(let k=1;k<=4;k++){const f2=f+dir*k,pc=mod(p+dir*k);if(f2<0)break;if(f2>0&&rm.lo>0&&(Math.max(rm.hi,f2)-Math.min(rm.lo,f2)>4))break;if((scale.includes(pc)||ch.pcs.includes(pc))&&colourOK(ch,pc))return f2}return null};
 const hammerPre=(rm,ch,s)=>{const f=rm.fr[s];if(!(f>0))return null;for(const k of [2,1]){const f2=f-k;if(f2<0)continue;const pc=mod(tune[s]+f2);if(scale.includes(pc)&&(colourOK(ch,pc)||[2,5,9].includes(mod(pc-ch.r))))return f2}return null};
 for(let b=0;b<nBars;b++){const bt=b*barLen,bip=b%4;let grid;
  if(pat.loop3)grid=loopGrid(b,spb,from2);
  else{grid=pat.cycle===2?(b%2?pat.grid2:pat.grid):(phrase&&bip===1?(pat.alt||altOf(pat.grid)):pat.grid);grid=fitGrid(grid,patSteps,spb)}
  let lastO=-1,slot=0;
  for(const [step,tk] of grid){const tt=bt+(step-1)*.25;if(tt>=total-EPS)break;const oi=occIdx(tt),O=occ[oi];if(oi!==lastO){lastO=oi;slot=0}const rm=rmAt(O,tt),ch=O.ch;
   tk.split('+').forEach(raw=>{const acc=raw.endsWith('>'),soft=raw.endsWith('~'),tok=raw.replace(/[>~]$/,''),thumb=tok[0]==='p';let ss=[];
    switch(tok){case 'p':ss=[rm.line[slot%rm.line.length]];slot++;break;case 'pB':ss=[rm.B];break;case 'pA':ss=[rm.A];break;case 'pA2':ss=[rm.A2];break;
     case 'T':case 'Tu':case 'Td':case 'Th':ss=[rm.T];break;case 'I2':case 'I2h':ss=[rm.I2];break;case 'I1':ss=[rm.I1];break;case 'C':ss=[rm.I1,rm.I2,rm.T];break;case 'X':ss=[rm.I2,rm.T];break;
     default:if(/^d\d+$/.test(tok))ss=[rm.deg[tok]??rm.T]}
    ss=ss.filter((s,i,a)=>s!=null&&a.indexOf(s)===i&&rm.fr[s]!=null);
    ss.forEach((s,k)=>{let f=rm.fr[s],kind=tok==='C'?'cluster':tok==='X'?'brush':'';const role=thumb?(s===rm.B?'bass':'alt'):tok[0]==='d'?(s===rm.B?'bass':'arp'):(s===rm.T?'top':'inner');
     const fing=thumb?'p':tok[0]==='d'?(s<=2?'p':['i','m','a'][clamp(['d8','d9','d10'].indexOf(tok),0,2)]):fingOf(tok==='C'?['I1','I2','T'][k]:tok==='X'?'I2':tok.replace(/[udh]$/,'').replace('Th','T'));
     if(tok==='Tu'||tok==='Td'){const f2=neighbor(rm,ch,s,tok==='Tu'?1:-1);if(f2!=null){f=f2;kind='nb'}}
     if(tok==='Th'||tok==='I2h'){const fp=hammerPre(rm,ch,s);if(fp!=null&&!at.has(kOf(tt+.25,s))){addEv({t:tt,s,f:fp,role,fing,acc,thumb,kind:'hpre',x:{leg:true}});addEv({t:tt+.25,s,f,role,fing:'',thumb,kind:'hmain'});return}}
     addEv({t:tt,s,f,role,fing,acc,soft,thumb,kind,k})})})}}
 // ---- connections at every change
 const DEVF={},cOf=(X,Y,tc,loopPoint)=>{const rmX=rmAt(X,Math.max(X.t0,tc-.01)),rmY=rmAt(Y,Y.t0),bar=Math.round(tc/barLen),onBar=Math.abs(tc/barLen-bar)<EPS;
  const sc=scale.slice();[...X.ch.pcs,...Y.ch.pcs].forEach(pc=>{if(sc.includes(pc))return;const up=sc.indexOf(mod(pc+1)),dn=sc.indexOf(mod(pc-1));if(up>=0&&!X.ch.pcs.concat(Y.ch.pcs).includes(sc[up]))sc[up]=pc;else if(dn>=0&&!X.ch.pcs.concat(Y.ch.pcs).includes(sc[dn]))sc[dn]=pc});
  return {X,Y,tc,loopPoint,rmX,rmY,bx:pitchAt(rmX,rmX.B,tune),by:pitchAt(rmY,rmY.B,tune),scale:sc,xLen:tc-X.t0,melody:!!melody,phraseEnd:onBar&&bar%4===0,bigEnd:onBar&&bar%8===0,
   common:[0,1,2,3,4,5].filter(s=>rmX.fr[s]!=null&&rmX.fr[s]===rmY.fr[s]),yHome:Y.ch.r===key,xDom:X.ch.dom||mod(X.ch.r-Y.ch.r)===7}};
 const placeLow=(p,rm)=>{let best=null,bc=1e9;for(let s=0;s<=3;s++){const f=p-tune[s];if(f<0||f>Math.max(rm.hi+2,5))continue;if(f>0&&rm.lo>0&&f<rm.lo-2)continue;const c=Math.abs(f-(rm.lo||1))*.3+(s===rm.B?0:.35)+(f===0?-.1:0)+(s>2?.6:0);if(c<bc){bc=c;best={s,f}}}return best};
 const placeHigh=(p,rm,minS)=>{let best=null,bc=1e9;for(let s=Math.max(3,minS);s<=5;s++){const f=p-tune[s];if(f<0||f>17)continue;if(f>0&&(rm.lo>0?(f<rm.lo-2||f>rm.hi+3):f>5))continue;const c=Math.abs(s-rm.T)*.4+(f===0?-.1:Math.abs(f-(rm.lo||1))*.15);if(c<bc){bc=c;best={s,f}}}return best};
 DEVF.walk=cx=>{const {X,Y,tc,bx,by,rmX}=cx,d=by-bx,ad=Math.abs(d);if(ad<3||ad>7||cx.xLen<1-EPS)return null;const dir=Math.sign(d),between=[];for(let p=bx+dir;p!==by;p+=dir)if(cx.scale.includes(mod(p)))between.push(p);if(!between.length)return null;
  const n=Math.min(between.length,cx.bigEnd&&cx.xLen>=2-EPS?3:2),times=(n===1?[tc-1]:n===2?[tc-1,tc-.5]:[tc-1.5,tc-1,tc-.5]).filter(x=>x>=X.t0-EPS),use=between.slice(-times.length),spots=use.map(p=>placeLow(p,rmX));if(!use.length||spots.some(x=>!x))return null;
  return {apply:()=>times.forEach((tt,i)=>{removeWhere(e=>e.thumb&&e.t>=tt-EPS&&e.t<Math.min(tt+.5,tc)-EPS);removeWhere(e=>e.s===spots[i].s&&Math.abs(e.t-tt)<EPS);addEv({t:tt,s:spots[i].s,f:spots[i].f,role:'pass',fing:'p',thumb:true,kind:'walk'})}),
   reason:`The bass walks ${dir>0?'up':'down'}: ${[bx,...use,by].map(p=>nm(p)).join(' → ')} into ${Y.label}.`}};
 DEVF.approach=cx=>{const {Y,tc,bx,by,rmX}=cx;if(cx.xLen<.5-EPS)return null;const below=bx<=by,p=below?by-1:by+1,sp=placeLow(p,rmX);if(!sp)return null;
  return {apply:()=>{removeWhere(e=>e.thumb&&e.t>=tc-.5-EPS&&e.t<tc-EPS);removeWhere(e=>e.s===sp.s&&Math.abs(e.t-(tc-.5))<EPS);addEv({t:tc-.5,s:sp.s,f:sp.f,role:'pass',fing:'p',thumb:true,kind:'approach'})},
   reason:`A half step ${below?'below':'above'} ${nm(by)}: ${nm(p,below?'up':'down')} on the last off-beat leads the bass ${below?'up':'down'} into ${Y.label}.`}};
 DEVF.hammer=cx=>{const {Y,rmY}=cx,ch=Y.ch;if(ch.third==null||cx.final)return null;const t0=Y.t0;
  const cand=[rmY.T,rmY.I2,rmY.I1,rmY.A].filter((s,i,a)=>s!=null&&a.indexOf(s)===i&&rmY.fr[s]!=null&&mod(tune[s]+rmY.fr[s])===ch.third);
  for(const s of cand){const f=rmY.fr[s];let pre=f-(ch.major?2:1),pull=false;if(pre<0||!cx.scale.includes(mod(tune[s]+pre))){pre=f+(ch.major?1:2);pull=true;if(rmY.lo>0&&pre>rmY.hi+1)continue;if(rmY.lo===0&&pre>4)continue}if(!cx.scale.includes(mod(tune[s]+pre)))continue;
   const first=ev.filter(e=>e.s===s&&e.t>=t0-EPS&&e.t<t0+1-EPS).sort((a,b)=>a.t-b.t)[0],th=first?first.t:t0+.5;if(ev.some(e=>e!==first&&e.s===s&&e.t>th-EPS&&e.t<th+.5-EPS))continue;
   const prePc=mod(tune[s]+pre),dw=DEGW[mod(prePc-ch.r)],d3=DEGW[mod(ch.third-ch.r)],th2=!!first&&first.thumb;
   return {apply:()=>{if(first)removeWhere(e=>e===first);addEv({t:th,s,f:pre,role:first?first.role:'inner',fing:first?first.fing:(s<=rmY.A?'p':'i'),thumb:th2||(!first&&s<=rmY.A),kind:'hpre',x:{leg:true}});addEv({t:th+.25,s,f,role:'inner',fing:'',thumb:false,kind:'hmain'})},
    reason:pull?`Pulls off from ${nm(prePc)} (the ${dw}) to ${nm(ch.third)} (the ${d3}) as ${Y.label} arrives: the suspension resolves.`:`Hammers on from ${nm(prePc)} (the ${dw}) to ${nm(ch.third)} (the ${d3}) as ${Y.label} arrives: a little sigh into the chord.`}}
  return null};
 DEVF.push=cx=>{const {Y,tc,rmY}=cx;if(cx.loopPoint||cx.melody||cx.final||cx.xLen<1-EPS)return null;const tp=tc-.5;
  return {apply:()=>{removeWhere(e=>e.t>=tp-EPS&&e.t<tc-EPS);removeWhere(e=>Math.abs(e.t-tc)<EPS&&(e.s===rmY.B||e.s===rmY.T));addEv({t:tp,s:rmY.B,f:rmY.fr[rmY.B],role:'bass',fing:'p',thumb:true,kind:'push'});if(rmY.T!==rmY.B)addEv({t:tp,s:rmY.T,f:rmY.fr[rmY.T],role:'top',fing:fingOf('T'),thumb:false,kind:'push'})},
   reason:`${Y.label} arrives half a beat early: its bass and top note land on the last off-beat and ring over the bar line.`}};
 DEVF.preview=cx=>{const {X,Y,tc,rmX}=cx;if(cx.melody||cx.xLen<1-EPS)return null;const ch=Y.ch,want=[ch.third,ch.seventh,...ch.colours,ch.r,ch.fifth].filter((pc,i,a)=>pc!=null&&a.indexOf(pc)===i&&!X.ch.pcs.includes(pc));
  for(const pc of want){let sp=null;for(const s of [rmX.T,rmX.I2,rmX.I1]){if(s==null||s<=rmX.B)continue;for(let f=0;f<=Math.max(rmX.hi+2,4);f++){if(f>0&&rmX.lo>0&&f<rmX.lo-1)continue;if(mod(tune[s]+f)===pc){sp={s,f};break}}if(sp)break}
   if(!sp)continue;const tp=tc-.5;
   return {apply:()=>{removeWhere(e=>!e.thumb&&e.t>=tp-EPS&&e.t<tc-EPS);removeWhere(e=>e.s===sp.s&&Math.abs(e.t-tp)<EPS);addEv({t:tp,s:sp.s,f:sp.f,role:'top',fing:fingOf(sp.s===rmX.T?'T':'I2'),thumb:false,kind:'preview'})},
    reason:`Plucks ${nm(pc)}, ${Y.label}’s ${DEGW[mod(pc-ch.r)]}, on the last off-beat, so the next chord is already in the air.`}}
  return null};
 DEVF.fill=cx=>{const {X,Y,tc,rmX,rmY}=cx;if(cx.melody||cx.xLen<1-EPS)return null;const tx=pitchAt(rmX,rmX.T,tune),ty=pitchAt(rmY,rmY.T,tune),dir=Math.sign(ty-tx);let path=[];
  if(dir)for(let p=tx+dir;p!==ty;p+=dir)if(cx.scale.includes(mod(p)))path.push(p);
  if(!path.length){const k=[1,2].find(k=>cx.scale.includes(mod(ty+k)));if(k)path=[ty+k]}
  path=path.slice(-3);if(!path.length)return null;const n=path.length,times=n===1?[tc-.5]:n===2?[tc-.5,tc-.25]:[tc-.75,tc-.5,tc-.25],spots=path.map(p=>placeHigh(p,rmX,rmX.B+1));if(spots.some(x=>!x))return null;
  return {apply:()=>{removeWhere(e=>!e.thumb&&e.t>=tc-1+EPS&&e.t<tc-EPS);path.forEach((p,i)=>{removeWhere(e=>e.s===spots[i].s&&Math.abs(e.t-times[i])<EPS);addEv({t:times[i],s:spots[i].s,f:spots[i].f,role:'top',fing:i%2?'i':'m',thumb:false,kind:'fill'})})},
   reason:`A short run on the top strings (${[tx,...path].map(p=>nm(p)).join('–')}) leads from ${X.label}’s top note into ${nm(ty)}, the top of ${Y.label}.`}};
 DEVF.hold=cx=>{const {X,Y,tc}=cx;if(cx.xLen<1-EPS)return null;return {apply:()=>{removeWhere(e=>!e.thumb&&e.t>=tc-1-EPS&&e.t<tc-EPS);removeWhere(e=>e.thumb&&e.t>tc-1+EPS&&e.t<tc-EPS)},
  reason:`A breath at the end of the phrase: the fingers rest on the last beat and ${X.label} rings into ${Y.label}.`}};
 DEVF.ring=cx=>{const names=[...new Set(cx.common.map(s=>nm(pitchAt(cx.rmX,s,tune))))];return {apply:()=>{},reason:names.length?`Keeps ${listJoin(names)} ringing: ${cx.Y.label} shares ${names.length>1?'them':'it'} with ${cx.X.label}, so the change is seamless.`:`Nothing to hold over: ${cx.Y.label} simply arrives on the beat.`}};
 const SC={ring:cx=>cx.common.length>=2?1.6:cx.common.length===1?.7:-.4,walk:cx=>{const d=Math.abs(cx.by-cx.bx);return d>=3&&d<=5?2.1:1.1},approach:cx=>(Math.abs(cx.by-cx.bx)>=5?1.3:.3)+(cx.yHome&&cx.xDom?.5:0),
  hammer:cx=>1+(Math.abs(cx.by-cx.bx)<=2?.6:0)+(cx.yHome?.3:0),push:cx=>cx.phraseEnd?-.3:.9,preview:cx=>.45+(cx.common.length?0:.5),fill:cx=>cx.phraseEnd?(cx.bigEnd?2.6:1.6):-1.2,hold:cx=>cx.phraseEnd?(cx.bigEnd?.6:1.3):-2.5};
 const changes=[],recent=[],ovr=o.devices||{},mode0=DEV[o.connect]&&o.connect!=='auto'?o.connect:'auto';
 for(let k=1;k<=occ.length-(loop?0:1);k++){const X=occ[k-1],lp=k===occ.length,Y=lp?occ[0]:occ[k],tc=lp?total:Y.t0;
  if(X.ch.pcs.join()===Y.ch.pcs.join()&&X.ch.bass===Y.ch.bass)continue;
  const cx=cOf(X,Y,tc,lp);cx.final=!loop&&o.ending!==false&&k===occ.length-1&&Y.ch.len>=Math.min(barLen,2)-EPS;const want=ovr[X.i]&&ovr[X.i]!=='auto'?ovr[X.i]:mode0;let pick=null,id=null,note='';
  if(want!=='auto'){const r=DEVF[want]&&DEVF[want](cx);if(r){pick=r;id=want}else note=`${DEV[want]} doesn’t fit here, so: `}
  if(!pick){let best=-1e9;DEV_ORDER.forEach(d=>{const r=DEVF[d](cx);if(!r)return;let sc=SC[d](cx)+((pat.like||{})[d]||0)+R()*.15;if(recent.length>=2&&recent.slice(-2).every(x=>x===d))sc-=1.6;else if(recent.at(-1)===d)sc-=.5;
    if(bpm>130&&(d==='fill'||d==='preview'))sc-=1;if(bpm<72&&d==='fill')sc+=.3;if(pat.fam==='arp'&&d==='hold')sc-=.5;if(sc>best){best=sc;pick=r;id=d}})}
  if(!pick){pick=DEVF.ring(cx);id='ring'}
  pick.apply();recent.push(id);changes.push({i:X.i,to:Y.i,t:tc,pass:X.p,from:X.label,toLabel:Y.label,device:id,reason:note+pick.reason,forced:want!=='auto'&&!note,loopPoint:lp,end:!!Y.extra})}
 // ---- under a melody: stay below it, off its string, and thin out when it is busy
 if(melody){const sounding=tt=>melody.filter(m=>m.t<=tt+EPS&&m.t+m.d>tt+EPS),busy=tt=>melody.filter(m=>m.t>=tt-.5-EPS&&m.t<tt+.5-EPS).length>=3;
  ev.slice().forEach(e=>{if(e.kind==='hmain')return;const pos=e.t-Math.floor((e.t+EPS)/barLen)*barLen;
   if(busy(e.t)){const strong=pos<EPS||(ts[0]%2===0&&Math.abs(pos-barLen/2)<EPS);if(e.thumb?!strong:Math.abs(pos-1.5)>EPS){removeWhere(x=>x===e||(e.kind==='hpre'&&x.s===e.s&&Math.abs(x.t-e.t-.25)<EPS));return}}
   const S=sounding(e.t);if(!S.length)return;const ms=Math.min(...S.map(m=>m.s)),mp=Math.min(...S.map(m=>m.p)),ep=tune[e.s]+e.f;if(e.s<ms&&ep<mp)return;
   const O=occ[occIdx(e.t)],rm=rmAt(O,e.t),alt=e.thumb?null:[rm.I2,rm.I1].find(s=>s!=null&&s<ms&&tune[s]+rm.fr[s]<mp&&!at.has(kOf(e.t,s)));
   removeWhere(x=>x===e||(e.kind==='hpre'&&x.s===e.s&&Math.abs(x.t-e.t-.25)<EPS));if(alt!=null&&e.kind!=='hpre')addEv({...e,s:alt,f:rm.fr[alt],kind:e.kind==='nb'?'':e.kind})})}
 // ---- the ending: slow the last two beats, roll the last chord bass to top, let it ring
 let end=total,endRoll=null;if(o.ending!==false&&!loop){const Z=occ.at(-1),tz=Z.t0;if(Z.ch.len>=Math.min(barLen,2)-EPS){removeWhere(e=>e.t>=tz-EPS);const rm=rmAt(Z,tz);endRoll={t:tz,label:Z.label};
   const rs=rm.all.filter(s=>s>=rm.B);rs.forEach((s,k)=>addEv({t:tz,s,f:rm.fr[s],role:s===rm.B?'bass':s===rm.T?'top':'inner',fing:s<=2?'p':['i','m','a'][clamp(k-(rs.length-3),0,2)],thumb:s<=2,kind:'roll',k,n:rs.length}));end=tz+4}}
 // ---- let ring: a note sounds until its string is played again or the hand has to leave that fret
 ev.sort((a,b)=>a.t-b.t||a.s-b.s);const byS=[[],[],[],[],[],[]];ev.forEach(e=>byS[e.s].push(e));
 const shapeAt=tt=>{const O=occ[occIdx(tt)];return {rm:rmAt(O,tt),O}},bounds=[];occ.forEach(O=>{bounds.push(O.t0);for(let k=1;k<O.rmb.length;k++)bounds.push(O.t0+k*(O.seg||barLen))});if(loop)bounds.push(total);
 byS.forEach(list=>list.forEach((e,j)=>{const nx=list[j+1],stop=nx?nx.t:Infinity;let lift=Infinity;
  for(const tb of bounds){if(tb<=e.t+EPS||tb>=stop)continue;if(loop&&Math.abs(tb-total)<EPS){lift=tb;break}const {rm,O}=shapeAt(tb+EPS);const same=rm.fr[e.s]===e.f,openOk=e.f===0&&O.ch.pcs.includes(mod(tune[e.s]));if(!same&&!openOk&&e.kind!=='roll'){lift=tb+.04;break}}
  let d=Math.min(stop,lift,e.t+(e.kind==='roll'?6:6),loop?total:end+2)-e.t;
  if(e.kind==='hpre')d=Math.min(d,.25);
  if(pat.gate&&e.kind==='cluster'){const nxAny=ev.find(x=>x.t>e.t+EPS);d=Math.min(d,Math.max(.25,pat.gate*((nxAny?nxAny.t:e.t+1)-e.t)))}
  if(melody&&!e.thumb){const m=melody.find(m=>m.t>e.t+EPS&&m.t<e.t+d-EPS&&m.p<=tune[e.s]+e.f+2);if(m)d=Math.max(.12,m.t-e.t)}
  e.d=Math.max(.08,d)}));
 // ---- touch: thumb steady, fingers a hair late, pinches bass first, accents by the beat, a little life
 const hum=o.humanize!==false,sec=x=>x/spq,sw=pat.swing?(pat.swing-.5)*.5:0,grp=new Map();ev.forEach(e=>{const k=Math.round(e.t*1000);if(!grp.has(k))grp.set(k,[]);grp.get(k).push(e)});
 ev.forEach(e=>{if(e.kind==='hmain')return;const bar=Math.floor((e.t+EPS)/barLen),pos=e.t-bar*barLen,onBeat=Math.abs(pos-Math.round(pos))<EPS,down=pos<EPS,mid=ts[0]%2===0&&Math.abs(pos-barLen/2)<EPS;
  let v={bass:.62,alt:.55,pass:.58,top:.7,inner:.52,arp:.56}[e.role]||.55;if(e.thumb&&down)v=.68;if(e.kind==='cluster'||e.kind==='brush')v=.5;if(e.kind==='fill')v=.62;if(e.kind==='push')v=e.role==='top'?.72:.66;if(e.kind==='nb')v=.66;if(e.kind==='preview')v=.6;if(e.kind==='roll')v=.6+(e.role==='top'?.08:0);if(e.soft)v*=.72;
  v*=down?1:mid?.96:onBeat?.93:.88;if(e.acc)v+=.07;if(pat.soft)v*=.84;if(phrase){const bp=bar%4;if(bp===2)v+=.03;if(bp===3)v-=.02}if(hum)v+=(R()-.5)*.05;if(melody)v*=.8;e.v=clamp(v,.12,.95);
  let dt=0;if(hum)dt=e.thumb?(R()-.5)*.004:.005+(R()-.35)*.006;const g=grp.get(Math.round(e.t*1000))||[];
  if(!e.thumb&&g.some(x=>x.thumb))dt+=.008;if(e.kind==='brush')dt+=g.filter(x=>x.kind==='brush'&&x.s<e.s).length*.014;if(e.kind==='cluster')dt+=g.filter(x=>x.kind==='cluster'&&x.s<e.s).length*.006;
  if(e.kind==='roll')dt=-(e.n-1-e.k)*.034;
  let tp=e.t+sec(dt)+(sw&&Math.abs((pos*4)%2-1)<EPS?sw:0);if(endRoll)tp+=rit(e.t);e.tp=Math.max(0,tp)});
 function rit(tt){if(!endRoll)return 0;const a=endRoll.t-2;if(tt<a)return 0;if(tt>=endRoll.t-EPS)return .3;const x=(tt-a)/2;return .3*Math.pow(x,1.7)}
 ev.forEach(e=>{if(e.kind!=='hmain')return;const pre=ev.find(x=>x.kind==='hpre'&&x.s===e.s&&Math.abs(x.t+.25-e.t)<EPS);e.v=pre?pre.v*.8:.45;e.tp=pre?pre.tp+(e.t-pre.t):e.t+(endRoll?rit(e.t):0)});
 if(endRoll)end+=.3;
 ev.sort((a,b)=>a.tp-b.tp||a.s-b.s);
 const notes=ev.map((e,i)=>({id:'pk'+i,s:e.s,f:e.f,t:+e.tp.toFixed(4),d:+Math.max(.06,e.d-(e.tp-e.t)+(endRoll&&e.t>=endRoll.t-2?rit(Math.min(e.t+e.d,endRoll.t))-rit(e.t):0)).toFixed(4),v:+e.v.toFixed(3),x:e.x?{...e.x}:{},role:e.role,fing:e.fing,kind:e.kind,tg:e.t,dg:e.d}));
 const marks=occ.map(O=>({lane:'chord',t:O.t0,text:O.label}));
 return {pattern:pat.id,name:pat.name,pat,notes,ev,marks,changes,lines,occ:occ.map(O=>({i:O.i,p:O.p,t0:O.t0,t1:O.t1,label:O.label})),voicings:rms.map((rm,i)=>({label:chs[i].label,frets:rm.fr.slice(),base:shapes[i].slice()})),
  bpm,ts,barLen,spb,total,end:loop?total:end,loopLen:total,loop,passes,tone:o.tone&&o.tone!=='auto'?o.tone:pat.tone,tune:(Array.isArray(o.tuning)&&o.tuning.length===6?o.tuning:STD).slice(),capo:+o.capo||0,bars:Math.max(1,Math.ceil(((loop?total:end)-EPS)/barLen)),key,mode,endRoll}}

/* ---------- 7 · tab you can read (p i m a under it) ---------- */
function tabGrid(res){const ev=res.ev.slice().sort((a,b)=>a.t-b.t),barLen=res.barLen,spb=res.spb;
 const nb=Math.max(1,Math.ceil((res.total-EPS)/barLen),...ev.map(e=>Math.floor(e.t/barLen+EPS)+1)),fine=ev.some(e=>Math.abs(e.t*2-Math.round(e.t*2))>EPS);
 const cpb=fine?spb:Math.max(1,Math.round(spb/2)),colLen=barLen/cpb,nCols=nb*cpb,cells=Array.from({length:nCols},()=>({s:['','','','','',''],f:''}));
 ev.forEach(e=>{const c=Math.round(e.t/colLen);if(c<0||c>=nCols)return;cells[c].s[e.s]=(e.kind==='hmain'?'h':'')+e.f;if(e.fing&&e.kind!=='hmain'&&!cells[c].f.includes(e.fing))cells[c].f+=e.fing});
 cells.forEach(c=>{c.f=c.f.split('').sort((a,b)=>'pima'.indexOf(a)-'pima'.indexOf(b)).join('')});
 const chordAt=new Map();(res.marks||[]).filter(m=>m.lane==='chord').forEach(m=>{const c=Math.round(m.t/colLen);if(c<nCols&&!chordAt.has(c))chordAt.set(c,m.text)});return {nb,cpb,cells,chordAt}}
function tabText(res,o={}){if(!res||!res.ev||!res.ev.length)return '';const {nb,cpb,cells,chordAt}=tabGrid(res);
 const per=Math.max(1,o.barsPerLine||4),NAMES=['E','A','D','G','B','e'],out=[];
 for(let b0=0;b0<nb;b0+=per){const b1=Math.min(nb,b0+per);let chord='',fing='';const lines=[5,4,3,2,1,0].map(s=>NAMES[s]+'|');
  for(let b=b0;b<b1;b++){for(let c=b*cpb;c<(b+1)*cpb;c++){const cl=cells[c],w=Math.max(1,...cl.s.map(x=>x.length),cl.f.length)+1,pos=lines[0].length;
    if(chordAt.has(c)){chord=chord.length<pos?chord.padEnd(pos):chord+' ';chord+=chordAt.get(c)}
    if(cl.f){fing=fing.length<pos?fing.padEnd(pos):fing+' ';fing+=cl.f}
    for(let k=0;k<6;k++)lines[k]+=(cl.s[5-k]||'').padEnd(w,'-')}
   for(let k=0;k<6;k++)lines[k]+='|'}
  out.push(chord.trimEnd(),...lines,fing.trimEnd(),'')}
 return out.join('\n').trimEnd()}

/* the tab drawn with real string lines, in the site's own font (a text tab can't line up in a proportional font) */
function tabView(res,o={}){const box=doc.createElement('div');box.className='pkTabView';if(!res||!res.ev||!res.ev.length)return box;const {nb,cpb,cells,chordAt}=tabGrid(res);
 const cw=cpb>8?15:19,avail=Math.max(200,(o.width||900)-34),per=Math.max(1,Math.min(4,Math.floor(avail/(cpb*cw+1)))),NAMES=['e','B','G','D','A','E'],mk=(t,c,x)=>{const e=doc.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
 box.setAttribute('role','img');box.setAttribute('aria-label',`Tab of the guitar part: ${nb} bar${nb>1?'s':''} with the picking fingers under each note (p thumb, i index, m middle, a ring).`);
 for(let b0=0;b0<nb;b0+=per){const b1=Math.min(nb,b0+per),sys=mk('div','pkSys');sys.style.setProperty('--cw',cw+'px');
  const rows=[['ch',null],...NAMES.map((n,k)=>['s',5-k]),['fg',null]];
  rows.forEach(([kind,str])=>{const r=mk('div','pkTR '+kind);r.append(mk('span','n',kind==='s'?NAMES[5-str]:''));
   for(let b=b0;b<b1;b++){r.append(mk('span','bl'));for(let c=b*cpb;c<(b+1)*cpb;c++){const cl=cells[c];
     if(kind==='ch'){const x=mk('span','c',chordAt.get(c)||'');r.append(x)}
     else if(kind==='fg'){r.append(mk('span','',cl.f))}
     else{const v=cl.s[str],x=mk('span',v?'f':'');if(v){const i=mk('i');if(v[0]==='h'){i.append(mk('small','','h'),v.slice(1))}else i.textContent=v;x.append(i)}r.append(x)}}}
   r.append(mk('span','bl'));sys.append(r)});box.append(sys)}
 return box}

/* ---------- 8 · playing it on the Riff Vault's guitar ---------- */
const TONE={clean:'Acoustic steel',nylon:'Nylon',bright:'Clean electric',warm:'Jazz electric'};
function creation(res,o={}){const grid=!!o.grid;return {name:String(o.name||res.name).slice(0,80),bpm:Math.round(res.bpm),ts:res.ts.slice(),tuning:res.tune.slice(),tuningName:o.tuningName||'Standard',capo:res.capo,tone:o.tone&&TONE[o.tone]?o.tone:res.tone,bars:res.bars,
 notes:res.notes.map(n=>({id:n.id,s:n.s,f:n.f,t:grid?n.tg:n.t,d:grid?n.dg:n.d,v:n.v,x:{...n.x}})),marks:(res.marks||[]).map(m=>({...m})).concat(o.section?[{lane:'section',t:0,text:String(o.section).slice(0,200)}]:[])}}
const VLT=()=>W.GuitarLabVault||null;
async function play(res,o={}){const V=VLT();if(!res||!V||!V.playExt){if(o.onError)o.onError('The guitar engine isn’t ready yet.');return false}
 return V.playExt(creation(res,o),{from:0,to:res.loop?res.loopLen:res.end,loop:!!res.loop,speed:o.speed||1,onPos:o.onPos,onEnd:o.onEnd,onError:o.onError,onStart:o.onStart})}
function stop(){const V=VLT();try{if(V&&V.stopExt)V.stopExt()}catch(e){}}
async function ready(tone){const V=VLT();try{if(V&&V.readyExt)return await V.readyExt(tone||'clean')}catch(e){}return false}
async function schedule(res,base,spq,o={}){const V=VLT();if(!res||!V||!V.schedExt)return false;return V.schedExt(creation(res,o),base,{spq})}
function hush(){const V=VLT();try{if(V&&V.hushExt)V.hushExt()}catch(e){}}
function openInVault(res,o={}){const V=VLT();if(!res||!V||!V.importCreation)return null;const id=V.importCreation(creation(res,{...o,grid:true}));if(!id)return null;
 const nb=doc.querySelector('#lab nav [data-tab="vault"]')||doc.querySelector('[data-tab="vault"]');if(nb){nb.click();setTimeout(()=>{try{V.open(id)}catch(e){}},80)}return id}

/* ---------- 9 · one shared choice for the whole site ---------- */
const SKEY='guitarlab-picking-v1',DEF={pattern:'strum',connect:'auto',phrase:true,inner:true,humanize:true,ending:true,tone:'auto',devices:{}};
let ST=(()=>{try{const v=JSON.parse(localStorage.getItem(SKEY)||'null');if(v&&typeof v==='object'){const o={...DEF,...v};if(o.pattern!=='strum'&&!PAT[o.pattern])o.pattern='strum';if(!DEV[o.connect])o.connect='auto';if(o.tone!=='auto'&&!TONE[o.tone])o.tone='auto';if(!o.devices||typeof o.devices!=='object')o.devices={};return o}}catch(e){}return {...DEF,devices:{}}})();
function save(){try{localStorage.setItem(SKEY,JSON.stringify(ST))}catch(e){}}
function get(){return JSON.parse(JSON.stringify(ST))}
function set(p){ST={...ST,...p};save();try{doc.dispatchEvent(new CustomEvent('gl:picking',{detail:get()}))}catch(e){}}
const sigOf=b=>b.sig||(b.chords||[]).map(c=>c.label||c.r).join(' ');
function devicesFor(sig){return {...((ST.devices||{})[sig]||{})}}
function setDevice(sig,i,d){const all={...(ST.devices||{})},m={...(all[sig]||{})};if(!d||d==='auto')delete m[i];else m[i]=d;if(Object.keys(m).length)all[sig]=m;else delete all[sig];const ks=Object.keys(all);while(ks.length>40)delete all[ks.shift()];set({devices:all})}
function input(b){return {...b,pattern:b.pattern||ST.pattern,connect:b.connect||ST.connect,phrase:b.phrase!=null?b.phrase:ST.phrase,inner:b.inner!=null?b.inner:ST.inner,humanize:b.humanize!=null?b.humanize:ST.humanize,ending:b.ending!=null?b.ending:ST.ending,tone:b.tone||ST.tone,devices:b.devices||devicesFor(sigOf(b)),sig:sigOf(b)}}
function select(o={}){const s=doc.createElement('select');if(o.id)s.id=o.id;s.className=o.cls||'';s.title=o.title||'How your chords are played: strummed, fingerpicked or as an arpeggio';s.setAttribute('aria-label',o.aria||'How the chords are played');
 s.append(new Option(o.strum||'Strummed chords','strum'));const g1=doc.createElement('optgroup');g1.label='Fingerpicking';const g2=doc.createElement('optgroup');g2.label='Arpeggios';PATS.forEach(p=>(p.fam==='arp'?g2:g1).append(new Option((o.prefix||'')+p.name,p.id)));s.append(g1,g2);s.value=ST.pattern;
 s.addEventListener('change',()=>{set({pattern:s.value});if(o.onChange)o.onChange(s.value)});
 const sync=()=>{if(s.isConnected)s.dataset.on='1';else if(s.dataset.on){doc.removeEventListener('gl:picking',sync);return}if(s.value!==ST.pattern)s.value=ST.pattern};doc.addEventListener('gl:picking',sync);return s}

/* ---------- 10 · the panel: choose a pattern, hear it, see how each change connects, read the tab ---------- */
function panel(ctx){const el=(t,c,x)=>{const e=doc.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e},btn=(x,c,fn,title)=>{const b=el('button',c,x);b.type='button';if(title){b.title=title;b.setAttribute('aria-label',title)}b.addEventListener('click',fn);return b};
 const root=el('div','pkPanel');let tabOpen=false;
 const inp=pattern=>{const b=ctx.input&&ctx.input();if(!b||!b.chords||!b.chords.length)return null;return input({...b,pattern:pattern||ST.pattern})};
 function render(){root.replaceChildren();const cur=PAT[ST.pattern];
  root.append(el('p','pkLead','Turn your chords into one flowing guitar part: the thumb keeps the bass moving, the fingers sing a top line, notes the chords share keep ringing, and every change is connected on purpose.'));
  const now=el('div','pkNow');now.append(el('b','',cur?'Now: '+cur.name:'Now: strummed chords'),el('span','',cur?cur.why:'Each chord is strummed once. Pick a pattern below to fingerpick or arpeggiate your chords.'));if(cur)now.append(btn('Back to strummed chords','pkBack',()=>use('strum')));root.append(now);
  [['finger','Fingerpicking','The thumb on the bass strings, three fingers on the top strings.'],['arp','Arpeggios','The chord one note at a time, in a shape that flows.']].forEach(([fam,t,d])=>{const g=el('div','pkGroup');g.append(el('div','pkT',t),el('p','micro',d));const row=el('div','pkRow');
   PATS.filter(p=>p.fam===fam).forEach(p=>{const on=p.id===ST.pattern,card=el('div','pkOpt'+(on?' now':''));card.dataset.pat=p.id;const main=btn('','pkMain',e=>hear(p.id,e.currentTarget),`Hear ${p.name} on your chords`);
    main.append(el('b','',p.name),el('span','pkMeter',(p.meter[0]===4&&p.meter[1]===4?'':p.meter.join('/')+' · ')+p.tempo[0]+'–'+p.tempo[1]+' BPM'),el('small','',p.feel),el('em','',p.evokes));card.append(main);
    const acts=el('div','pkActs');acts.append(btn('▶','pkHear',e=>hear(p.id,e.currentTarget),`Hear ${p.name} on your chords`),on?el('span','pkIn','In use'):btn('Use','pkUse',()=>use(p.id),`Play your chords as ${p.name}`));card.append(acts);row.append(card)});g.append(row);root.append(g)});
  const opts=el('div','pkOpts'),sel=(id,label,list,val,on,title)=>{const l=el('label','pkField');l.append(el('span','',label));const s=el('select');s.id=id;if(title)s.title=title;list.forEach(([v,t])=>s.append(new Option(t,v)));s.value=val;s.addEventListener('change',()=>on(s.value));l.append(s);return l};
  opts.append(sel('pkConnect','Connect the changes',Object.entries(DEV),ST.connect,v=>{set({connect:v});refresh();changed()},'How every change is joined; each one can also be set below'),
   sel('pkTone','Guitar',[['auto','The pattern’s choice'+(cur?' ('+TONE[cur.tone]+')':'')],...Object.entries(TONE)],ST.tone,v=>{set({tone:v});changed()},'Which guitar plays it'));
  const chk=(id,label,k,title)=>{const l=el('label','pkChk');l.title=title;const c=el('input');c.type='checkbox';c.id=id;c.checked=!!ST[k];c.addEventListener('change',()=>{set({[k]:c.checked});refresh();changed()});l.append(c,el('span','',label));return l};
  opts.append(chk('pkPhrase','Vary each phrase','phrase','Bar 2 of every four moves the top voice; bar 4 breathes or connects'),chk('pkInner','Long chords move inside','inner','On chords of two bars or more, one voice inside the chord steps each bar'),chk('pkHuman','Natural timing','humanize','The thumb stays steady, the fingers land a hair late and pinches sound bass first'),chk('pkEnd','Ring out at the end','ending','When it doesn’t loop: slow down, roll the last chord and let it ring'));
  root.append(opts);const how=el('div','pkHow');root.append(how);
  const acts=el('div','pkBtns');acts.append(btn('▶ Play it','btn small primary pkPlay',()=>ctx.play&&ctx.play(),'Play your chords with this pattern'),btn('■ Stop','btn small',()=>ctx.stop&&ctx.stop(),'Stop'),btn('Show the tab','btn small pkTabBtn',()=>{tabOpen=!tabOpen;refresh()},'Show the guitar part as tab, with the picking fingers under it'),btn('Copy as text','btn small pkCopy',copyTab,'Copy the tab as plain text'),btn('Open in Riff Vault','btn small pkVault',toVault,'Save this guitar part as a Riff Vault tab you can edit and loop'));
  (ctx.extra||[]).forEach(([t,fn,title])=>acts.append(btn(t,'btn small',fn,title)));root.append(acts);const tab=el('div','pkTab');tab.hidden=true;root.append(tab);refresh()}
 function refresh(){const how=root.querySelector('.pkHow'),tab=root.querySelector('.pkTab'),tb=root.querySelector('.pkTabBtn'),cur=PAT[ST.pattern];if(!how)return;how.replaceChildren();
  root.querySelectorAll('.pkPlay,.pkTabBtn,.pkVault,.pkCopy').forEach(b=>b.disabled=!cur);const cp=root.querySelector('.pkCopy');if(cp)cp.hidden=!tabOpen;if(tb)tb.textContent=tabOpen?'Hide the tab':'Show the tab';
  if(!cur){how.append(el('p','micro','Choose a pattern to see how each change is connected, and the tab.'));tab.hidden=true;return}
  const i0=inp();if(!i0){how.append(el('p','micro','Make a progression first.'));tab.hidden=true;return}const r=perform(i0);if(!r){tab.hidden=true;return}
  how.append(el('div','pkT','How the changes connect'));const ol=el('ol','pkChanges'),seen=new Set(),ov=devicesFor(i0.sig);
  r.changes.forEach(c=>{if(seen.has(c.i))return;seen.add(c.i);const li=el('li','pkChange');li.dataset.i=c.i;const head=el('div','pkCh');head.append(el('b','',c.from+' → '+c.toLabel+(c.loopPoint?' · back to the start':c.end?' · to finish':'')));
   const s=el('select','pkDevSel');s.setAttribute('aria-label',`How ${c.from} connects to ${c.toLabel}`);s.title='How this change is joined';s.append(new Option('Choose for me ('+DEV[c.device].toLowerCase()+')','auto'));DEV_ORDER.forEach(d=>s.append(new Option(DEV[d],d)));s.value=ov[c.i]||'auto';
   s.addEventListener('change',()=>{setDevice(i0.sig,c.i,s.value);refresh();changed()});head.append(s);li.append(head,el('p','pkWhy',c.reason));
   const again=r.changes.find(x=>x.i===c.i&&x.pass>0&&x.device!==c.device);if(again)li.append(el('p','pkAgain','Second time round: '+again.reason));
   if(ctx.toFill)li.append(btn('Write a melodic fill for this change →','pkFillBtn',()=>ctx.toFill(c.i,c.to),`Open Fills & connections with ${c.from} → ${c.toLabel}`));ol.append(li)});
  if(ol.children.length)how.append(ol);else how.append(el('p','micro','Only one chord here, so there is nothing to connect.'));
  r.lines.forEach(l=>how.append(el('p','pkLine',l.why)));
  tab.hidden=!tabOpen;tab.replaceChildren();if(tabOpen)tab.append(tabView(r,{width:root.clientWidth||900}))}
 async function copyTab(){const i0=inp();if(!i0)return;const r=perform(i0);if(!r)return;const t=tabText(r,{barsPerLine:4});try{await navigator.clipboard.writeText(t);if(ctx.status)ctx.status('Copied the tab as text.')}catch(e){if(ctx.status)ctx.status('Copying isn’t allowed here.')}}
 function changed(){if(ctx.onChange)ctx.onChange()}
 function use(id){set({pattern:id});if(ctx.onUse)ctx.onUse(id);render()}
 function hear(id,b){if(ctx.preview)ctx.preview(id,b)}
 function toVault(){const i0=inp();if(!i0)return;const r=perform(i0);if(!r)return;const t=(ctx.title&&ctx.title())||r.occ.filter(x=>x.p===0).map(x=>x.label).join(' ');const id=openInVault(r,{name:t+' · '+r.name,section:r.name});if(ctx.status)ctx.status(id?`Saved to the Riff Vault as “${t} · ${r.name}”.`:'The Riff Vault isn’t available.')}
 render();doc.addEventListener('gl:picking',()=>{if(root.isConnected){const cur=root.querySelector('.pkOpt.now');if(!cur||cur.dataset.pat!==ST.pattern)render()}});
 return {el:root,render,refresh,mark:id=>root.querySelectorAll('.pkOpt').forEach(x=>x.classList.toggle('isPlaying',x.dataset.pat===id))}}

W.GuitarLabPicking={patterns:PATS.map(p=>({id:p.id,fam:p.fam,name:p.name,meter:p.meter.slice(),tempo:p.tempo.slice(),feel:p.feel,why:p.why,evokes:p.evokes,tone:p.tone})),pattern:id=>PAT[id]?{...PAT[id]}:null,devices:{...DEV},tones:{...TONE},
 perform:o=>perform(input(o)),performRaw:perform,tab:tabText,tabView,creation,play,stop,ready,schedule,hush,openInVault,get,set,input,select,panel,setDevice,devicesFor,
 active:()=>ST.pattern!=='strum'&&!!PAT[ST.pattern],_i:{shapesFor,chooseShapes,roleMap,normChord,speller,innerLine,THUMB}};
})(window);

