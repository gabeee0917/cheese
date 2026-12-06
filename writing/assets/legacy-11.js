(()=>{'use strict';
/* ===== Backing tracks: a full band behind you, built from degrees =====
   Recorded multi-samples, modelled amps and player-specific articulation feed
   a shared live-room mix. One look-ahead scheduler drives every musician, so
   pocket, fills, dynamics, chord changes and the chart stay locked together. */
const C=window.GuitarLabCore;if(!C){console.warn('Backing tracks: missing guitar core');return;}
const $=id=>document.getElementById(id),mod=C.mod,R=C.ROOTS,W=window;
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const DN=['1','♭2','2','♭3','3','4','♯4','5','♭6','6','♭7','7'];
const DEGV={'1':0,'♭2':1,'b2':1,'2':2,'♯2':3,'♭3':3,'b3':3,'3':4,'4':5,'♯4':6,'#4':6,'♭5':6,'b5':6,'5':7,'♯5':8,'♭6':8,'b6':8,'6':9,'♭7':10,'b7':10,'7':11};
const pcsOf=(r,q)=>[...new Set(C.CHORDS[q].map(d=>mod(r+C.DEG[d])))];
const ivOf=(q,d)=>C.CHORDS[q].includes(d)?C.DEG[d]:null;
const famOf=q=>({maj:'M',maj7:'M',add9:'M','6':'M','6/9':'M',maj9:'M',maj13:'M','7':'D','9':'D','13':'D','7b9':'D','7#9':'D','11':'D','7sus4':'D',min:'m',m7:'m',m6:'m',m9:'m',madd9:'m',m11:'m',m13:'m',m7b5:'o',dim7:'o',sus2:'s',sus4:'s',aug:'+','5':'5'})[q]||'M';

/* ---------------- meters, modes ---------------- */
const METERS={'4/4':{id:'4/4',steps:16,beat:4,beats:4,label:'4/4'},'3/4':{id:'3/4',steps:12,beat:4,beats:3,label:'3/4 (waltz)'},'6/8':{id:'6/8',steps:12,beat:6,beats:2,label:'6/8 (tempo = dotted quarter)'},'12/8':{id:'12/8',steps:24,beat:6,beats:4,label:'12/8 (slow shuffle)'}};
const MODES={major:{label:'Major',steps:[0,2,4,5,7,9,11]},minor:{label:'Minor',steps:[0,2,3,5,7,8,10]},dorian:{label:'Dorian (minor, bright 6)',steps:[0,2,3,5,7,9,10]},mixolydian:{label:'Mixolydian (major, ♭7)',steps:[0,2,4,5,7,9,10]}};
function stack(mode,i){const st=MODES[mode].steps,n=k=>mod(st[(i+k)%7]-st[i]);const t3=n(2),t5=n(4),t7=n(6);
  return{fam:t3===4?(t7===10?'D':'M'):(t5===6?'o':'m'),t9:n(1),t11:n(3),t13:n(5)}}

/* ---------------- genres ---------------- */
const GENRES={
 pop:{label:'Pop',desc:'Bright straight eighths, steady strum, pumping bass.',meter:'4/4',bpm:100,swing:0,su:8,drums:'pop',kit:'acoustic',bass:'eighths',bassTone:'finger',gtr:'strumPop',tone:'clean',level:'tri',keys:'pad',keysOn:false,keysTone:'piano',colour:'tri',reverb:.18,fills:'4',progs:['p1','p2','p3','p4','p5','p6','canon']},
 rock:{label:'Rock',desc:'Driving eighths, power chords through a crunchy tone.',meter:'4/4',bpm:122,swing:0,su:8,drums:'rock',kit:'rock',bass:'rock8',bassTone:'pick',gtr:'power8',tone:'crunch',level:'sev',keys:'pad',keysOn:false,keysTone:'organ',colour:'pow',reverb:.14,fills:'4',progs:['r1','r2','r3','r4','r5','m1','m2']},
 blues:{label:'Blues shuffle',desc:'Swung eighths, boogie bass and riff, dominant 7ths everywhere.',meter:'4/4',bpm:92,swing:62,su:8,drums:'shuffle',kit:'acoustic',bass:'boogie',bassTone:'finger',gtr:'boogie',tone:'crunch',level:'sev',keys:'comp',keysOn:false,keysTone:'organ',colour:'sev',domAll:true,reverb:.2,fills:'loop',progs:['b12','b12q','b8','bm12','jb']},
 funk:{label:'Funk',desc:'Tight 16ths, ghost notes, choppy 9th chords and octave bass.',meter:'4/4',bpm:100,swing:12,su:16,drums:'funk',kit:'tight',bass:'funk',bassTone:'pick',gtr:'funkChops',tone:'bright',level:'adv',keys:'stabs',keysOn:false,keysTone:'ep',colour:'ext',domAll:true,reverb:.1,fills:'8',progs:['f1','f14','fm','f25']},
 neosoul:{label:'Neo-soul / R&B',desc:'Laid-back swung 16ths, lush extended chords, rolled guitar and EP.',meter:'4/4',bpm:76,swing:28,su:16,drums:'neosoul',kit:'acoustic',bass:'neo',bassTone:'finger',gtr:'neosoul',tone:'warm',level:'adv',keys:'pad',keysOn:true,keysTone:'ep',colour:'ext',thirteen:true,eleven:true,sixNine:true,reverb:.26,fills:'8',progs:['n4321','n2516','nRoyal','n14','n6251','nMin']},
 jazz:{label:'Jazz swing',desc:'Ride cymbal, walking bass, four-to-the-bar comping on 7th chords.',meter:'4/4',bpm:132,swing:62,su:8,drums:'swing',kit:'brush',bass:'walking',bassTone:'upright',gtr:'fourToBar',tone:'warm',level:'sev',keys:'comp',keysOn:false,keysTone:'piano',colour:'sev',reverb:.2,fills:'loop',progs:['j251','j1625','j1625d','jmin','jal','jb']},
 bossa:{label:'Bossa nova',desc:'Cross-stick clave, nylon-string thumb-and-fingers, root-fifth bass.',meter:'4/4',bpm:128,swing:0,su:8,drums:'bossa',kit:'acoustic',bass:'bossa',bassTone:'upright',gtr:'bossaGtr',tone:'nylon',level:'sev',keys:'pad',keysOn:false,keysTone:'ep',colour:'sev',reverb:.22,fills:'off',progs:['bo1','bo2','bo3','j251']},
 reggae:{label:'Reggae',desc:'One-drop beat, offbeat skank, deep round bass.',meter:'4/4',bpm:76,swing:15,su:16,drums:'onedrop',kit:'tight',bass:'reggae',bassTone:'sub',gtr:'skank',tone:'bright',level:'tri',keys:'skank',keysOn:false,keysTone:'organ',colour:'tri',reverb:.24,fills:'8',progs:['g14','p1','g1b7','gm']},
 country:{label:'Country / folk',desc:'Train beat on brushes, root-fifth bass, boom-chick guitar.',meter:'4/4',bpm:112,swing:0,su:8,drums:'train',kit:'brush',bass:'rootfifth',bassTone:'finger',gtr:'boomchick',tone:'clean',level:'tri',keys:'pad',keysOn:false,keysTone:'piano',colour:'tri',reverb:.15,fills:'8',progs:['c1415','c145','c1251','c16']},
 ballad:{label:'Ballad (6/8)',desc:'Slow 6/8 with fingerpicked arpeggios, add9 colours and a pad.',meter:'6/8',bpm:56,swing:0,su:8,drums:'ballad68',kit:'acoustic',bass:'root',bassTone:'finger',gtr:'arp8',tone:'clean',level:'tri',keys:'pad',keysOn:true,keysTone:'piano',colour:'sus',reverb:.32,fills:'loop',progs:['p1','p3','canon','p6']},
 lofi:{label:'Lo-fi hip hop',desc:'Dusty boom-bap, swung 16ths, sub bass and jazzy 9th chords.',meter:'4/4',bpm:78,swing:30,su:16,drums:'boombap',kit:'lofi',bass:'sub',bassTone:'sub',gtr:'lofiGtr',tone:'warm',level:'adv',keys:'pad',keysOn:true,keysTone:'ep',colour:'ext',eleven:true,reverb:.22,fills:'off',progs:['n2516','n4321','nRoyal','j1625']},
 metal:{label:'Hard rock / metal',desc:'Double kick, gallop rhythm, power chords in a minor key.',meter:'4/4',bpm:150,swing:0,su:8,drums:'metal',kit:'rock',bass:'gallop',bassTone:'pick',gtr:'gallop',tone:'crunch',level:'sev',keys:'pad',keysOn:false,keysTone:'organ',colour:'pow',reverb:.12,fills:'4',progs:['mt2','m2','mt1','m4']},
 motown:{label:'Motown / soul',desc:'Snare on every beat, melodic bass, guitar chops on 2 and 4.',meter:'4/4',bpm:104,swing:0,su:8,drums:'motown',kit:'acoustic',bass:'motown',bassTone:'finger',gtr:'skank',tone:'bright',level:'tri',keys:'comp',keysOn:false,keysTone:'ep',colour:'tri',reverb:.18,fills:'4',progs:['p3','v14','s3','p1']},
 dance:{label:'Disco / house',desc:'Four on the floor, offbeat hats, octave bass and 16th chops.',meter:'4/4',bpm:122,swing:0,su:16,drums:'house',kit:'electronic',bass:'octaves',bassTone:'synth',gtr:'disco',tone:'bright',level:'sev',keys:'pad',keysOn:true,keysTone:'pad',colour:'sev',reverb:.2,fills:'8',progs:['p2','d2','m1','g14']},
 waltz:{label:'Waltz (3/4)',desc:'Boom-chick-chick in three, brushes and a gentle bass.',meter:'3/4',bpm:120,swing:0,su:8,drums:'waltz',kit:'brush',bass:'rootfifth',bassTone:'upright',gtr:'boomchick',tone:'clean',level:'tri',keys:'pad',keysOn:false,keysTone:'ep',colour:'tri',reverb:.2,fills:'8',progs:['c145','p3','j1625']}};

/* progressions: degree[:quality][@bars] */
const PROGS={
 p1:['1 – 5 – 6 – 4','major','1 5 6 4'],p2:['6 – 4 – 1 – 5','major','6 4 1 5'],p3:['1 – 6 – 4 – 5 (50s)','major','1 6 4 5'],p4:['1 – 4 – 6 – 5','major','1 4 6 5'],p5:['4 – 1 – 5 – 6','major','4 1 5 6'],
 p6:['1 – 3 – 4 – minor 4','major','1 3 4 4:min'],canon:['Canon: 1 5 6 3 4 1 4 5','major','1 5 6 3 4 1 4 5'],
 r1:['1 – ♭7 – 4 – 1','major','1 ♭7 4 1'],r2:['1 – 4 – 5 – 4','major','1 4 5 4'],r3:['1 – ♭3 – 4 – 1 (blues-rock)','major','1 ♭3 4 1'],r4:['1 – 5 – ♭7 – 4','major','1 5 ♭7 4'],r5:['1 – ♭6 – ♭7 – 1 (victory)','major','1@2 ♭6 ♭7 1@4'],
 m1:['Minor: 1 – ♭6 – ♭3 – ♭7','minor','1 ♭6 ♭3 ♭7'],m2:['Minor: 1 – ♭7 – ♭6 – 5 (Andalusian)','minor','1 ♭7 ♭6 5:7'],m3:['Minor: 1 – 4 – 5 – 1','minor','1 4 5:7 1'],m4:['Minor: 1 – ♭6 – ♭7 – 1','minor','1 ♭6 ♭7 1'],
 mt1:['Minor: 1 – ♭2 (Phrygian)','minor','1@2 ♭2@2'],mt2:['Minor: 1 – ♭6 – ♭7','minor','1@2 ♭6 ♭7'],
 b12:['12-bar blues','major','1@4 4@2 1@2 5 4 1 5'],b12q:['12-bar blues, quick change','major','1 4 1@2 4@2 1@2 5 4 1 5'],b8:['8-bar blues','major','1 5 4@2 1 5 1 5'],bm12:['Minor 12-bar blues','minor','1@4 4@2 1@2 ♭6 5:7 1 5:7'],
 jb:['12-bar jazz blues','major','1:7 4:7 1:7@2 4:7@2 1:7 6:7 2:m7 5:7 1:7@1/2 6:7@1/2 2:m7@1/2 5:7@1/2'],
 j251:['2 – 5 – 1','major','2@2 5@2 1@4'],j1625:['1 – 6 – 2 – 5 turnaround','major','1 6 2 5'],j1625d:['1 – 6 – 2 – 5 (6 as a dominant)','major','1 6:7 2 5'],jmin:['Minor 2 – 5 – 1','minor','2@2 5:7@2 1@4'],
 jal:['Cycle: 2 – 5 – 1 – 4 – 7 – 3 – 6','major','2 5 1 4 7 3:7 6@2'],
 n4321:['4 – 3 – 2 – 1','major','4 3 2 1'],n2516:['2 – 5 – 1 – 6','major','2 5 1 6'],nRoyal:['4 – 5 – 3 – 6 (royal road)','major','4 5 3 6'],n14:['1 – 4 vamp','major','1@2 4@2'],n6251:['6 – 2 – 5 – 1','major','6 2 5 1'],nMin:['Minor: 1 – 4 vamp','minor','1@2 4@2'],
 f1:['One-chord vamp','mixolydian','1@4'],f14:['1 – 4 vamp','mixolydian','1@2 4@2'],fm:['Minor funk: 1 – 4 (Dorian)','dorian','1@2 4@2'],f25:['2 – 5 vamp','major','2@2 5@2'],
 g14:['1 – 4 vamp','major','1@2 4@2'],g1b7:['1 – ♭7','major','1@2 ♭7@2'],gm:['Minor: 1 – 4','minor','1@2 4@2'],
 c1415:['1 – 4 – 1 – 5','major','1 4 1 5'],c145:['1 – 4 – 5 – 1','major','1 4 5 1'],c1251:['1 – 2 – 5 – 1 (2 as a dominant)','major','1@2 2:7@2 5@2 1@2'],c16:['1 – 4 – 1 – 5 – 4 – 1 (8 bars)','major','1@2 4 1 5 4 1@2'],
 bo1:['1 – 2 – 5 – 1','major','1 2 5 1'],bo2:['1 – 2(7) – 2 – ♭2(7)','major','1@2 2:7@2 2 ♭2:7 1@2'],bo3:['Minor: 1 – 4 – 2 – 5','minor','1@2 4@2 2 5:7 1@2'],
 v14:['1 – 4 vamp','major','1@2 4@2'],s3:['1 – 2 – 3 – 4 walk-up','major','1 2 3 4'],d2:['6 – 5 – 4 – 5','major','6 5 4 5']};
function parseProg(str){return String(str).trim().split(/\s+/).map(tok=>{const m=tok.match(/^([♭♯b#]?\d)(?::([^@]+))?(?:@([\d.\/]+))?$/);if(!m)return null;let bars=1;if(m[3]){const [n,d]=m[3].split('/').map(Number);bars=d===undefined?n:n/d;if(!Number.isFinite(bars)||bars<=0)return null;bars=Math.min(16,bars);}
  const deg=m[1].replace('b','♭').replace('#','♯');return{deg:DEGV[deg]!=null?DN[DEGV[deg]]:'1',q:m[2]||'auto',bars}}).filter(Boolean)}

/* ---------------- styles ---------------- */
const VEL={X:1,x:.78,o:.5,g:.22};
const DRUMS={
 pop:{label:'Pop','4/4':{k:'X.....x.X.......',s:'....X.......X...',h:'x.o.x.o.x.o.x.o.'}},
 pop16:{label:'Pop, busier','4/4':{k:'X.....x.X.x.....',s:'....X.......X..g',h:'xoxoxoxoxoxoxoxo'}},
 rock:{label:'Rock','4/4':{k:'X.......X.x.....',s:'....X.......X...',h:'X.x.X.x.X.x.X.x.'},'3/4':{k:'X.......x...',s:'....X...X...',h:'x.x.x.x.x.x.'}},
 halftime:{label:'Half-time','4/4':{k:'X.........x.....',s:'........X.......',h:'x.x.x.x.x.x.x.x.'}},
 shuffle:{label:'Shuffle','4/4':{k:'X.......X.......',s:'....X.......X...',ri:'X.x.X.x.X.x.X.x.',ph:'....x.......x...'},'12/8':{k:'X...........X...........',s:'......X...........X.....',ri:'X...x.X...x.X...x.X...x.',ph:'......x...........x.....'}},
 funk:{label:'Funk','4/4':{k:'X.....x...X..x..',s:'....X..g.g..X..g',h:'xoxoxoxoxoxoxo.o',oh:'..............x.'}},
 neosoul:{label:'Neo-soul','4/4':{k:'X......x..X.....',r:'....X.......X...',h:'x.ox.oxox.ox.oxo',s:'...........g...g'}},
 swing:{label:'Jazz swing (ride)','4/4':{ri:'X...x.x.X...x.x.',ph:'....x.......x...',k:'g...g...g...g...',s:'..........g....g'},'3/4':{ri:'X...x.x.x...',ph:'....x...x...',k:'g...........'}},
 bossa:{label:'Bossa','4/4':{k:'X..xX..xX..xX..x',r:'x.....x.....x.......x.....x.....',sh:'o.o.o.o.o.o.o.o.'}},
 onedrop:{label:'Reggae one drop','4/4':{k:'........X.......',r:'........X.......',h:'x.x.x.x.x.x.x...',oh:'..............x.'}},
 train:{label:'Country train beat','4/4':{k:'X.......X.......',s:'ggggXgggggggXggg'}},
 boomchick:{label:'Boom-chick','4/4':{k:'X.......X.......',r:'....x.......x...',h:'..o...o...o...o.'},'3/4':{k:'X...........',r:'....x...x...',h:'..o...o...o.'}},
 ballad68:{label:'Ballad 6/8','6/8':{k:'X.......x...',s:'......X.....',h:'x.o.o.x.o.o.'},'12/8':{k:'X...........X.x.........',s:'......X...........X.....',h:'x.o.o.x.o.o.x.o.o.x.o.o.'},'4/4':{k:'X.......X.x.....',r:'....x.......x...',h:'x.o.x.o.x.o.x.o.'},'3/4':{k:'X...........',r:'....x...x...',h:'x.o.x.o.x.o.'}},
 boombap:{label:'Boom-bap','4/4':{k:'X......x..X.....',s:'....X.......X...',h:'x.x.x.x.x.x.x.xo'}},
 metal:{label:'Double kick','4/4':{k:'XoxoXoxoXoxoXoxo',s:'....X.......X...',ri:'X...X...X...X...'}},
 motown:{label:'Motown','4/4':{k:'X.x.....X.x.....',s:'o...X...o...X...',tb:'x.x.x.x.x.x.x.x.'}},
 house:{label:'Four on the floor','4/4':{k:'X...X...X...X...',c:'....X.......X...',oh:'..x...x...x...x.',sh:'oooooooooooooooo'}},
 waltz:{label:'Waltz','3/4':{k:'X...........',s:'....x...x...',h:'x.o.x.o.x.o.'},'4/4':{k:'X.......X.......',s:'....x.......x...',h:'x.o.x.o.x.o.x.o.'}}};
const KITS={
 acoustic:{label:'Acoustic',lp:15000,kick:{f0:115,f1:48,sw:.07,dec:.42,click:.22,g:1},snare:{hp:1400,dec:.17,tone:185,toneG:.45,nG:.7},hat:{dec:.045,open:.32,g:.28},ride:.16,fill:'toms'},
 rock:{label:'Big rock',vol:.9,lp:15000,kick:{f0:105,f1:45,sw:.08,dec:.5,click:.3,g:1.15},snare:{hp:1100,dec:.24,tone:175,toneG:.55,nG:.85},hat:{dec:.05,open:.38,g:.3},ride:.18,fill:'toms'},
 tight:{label:'Tight / funk',lp:16000,kick:{f0:140,f1:55,sw:.05,dec:.28,click:.3,g:1},snare:{hp:2200,dec:.12,tone:230,toneG:.4,nG:.75},hat:{dec:.035,open:.25,g:.3},ride:.15,fill:'toms'},
 brush:{label:'Brushes',vol:2.1,lp:9000,kick:{f0:90,f1:46,sw:.08,dec:.35,click:0,g:.75},snare:{brush:true,hp:700,dec:.26,tone:0,toneG:0,nG:.55},hat:{dec:.05,open:.3,g:.18},ride:.14,fill:'snare'},
 lofi:{label:'Lo-fi',vol:1.15,lp:5200,kick:{f0:80,f1:42,sw:.09,dec:.7,click:.08,g:1.1},snare:{hp:1600,dec:.14,tone:200,toneG:.35,nG:.7},hat:{dec:.03,open:.2,g:.22},ride:.12,fill:'snare'},
 electronic:{label:'Electronic',lp:18000,kick:{f0:165,f1:44,sw:.045,dec:.45,click:.35,g:1.15},snare:{hp:1800,dec:.15,tone:210,toneG:.4,nG:.7},hat:{dec:.03,open:.22,g:.3},ride:.15,fill:'roll'}};
const BASS={
 root:{label:'Whole notes','4/4':'R---------------','3/4':'R-----------','6/8':'R-----------','12/8':'R-----------------------'},
 rootfifth:{label:'Root – fifth','4/4':'R-------5-------','3/4':'Q-----------','6/8':'R-----5-----','12/8':'R-----------5-----------'},
 eighths:{label:'Eighth-note pump','4/4':'R-R-R-R-R-R-R-R-','3/4':'R-R-R-R-R-R-','6/8':'R-R-R-R-R-R-','12/8':'R-R-R-R-R-R-R-R-R-R-R-R-'},
 rock8:{label:'Rock eighths + approach','4/4':'R-R-R-R-R-R-R-A-','3/4':'R-R-R-R-R-A-'},
 motown:{label:'Motown (melodic)','4/4':'R--5O-5-R--3..A-','3/4':'R--5O-5-..A-'},
 funk:{label:'Funk octaves','4/4':'R..O.gR.r.OR.g.A'},
 walking:{label:'Walking (jazz)','4/4':'W---W---W---W---','3/4':'W---W---W---','12/8':'W-----W-----W-----W-----'},
 boogie:{label:'Boogie (blues)','4/4':'R-3-5-6-b-6-5-3-','12/8':'R---3-5---6-b---6-5---3-'},
 reggae:{label:'Reggae','4/4':'R---..R.5-..3-..'},
 bossa:{label:'Bossa (root – fifth)','4/4':'R-----5-5-----R-'},
 neo:{label:'Neo-soul (melodic)','4/4':'R-----R.5---3-A-'},
 octaves:{label:'Disco octaves','4/4':'R-O-R-O-R-O-R-O-'},
 offbeat:{label:'House offbeats','4/4':'..R-..R-..R-..R-'},
 sub:{label:'Sub (lo-fi)','4/4':'R---------..R---'},
 gallop:{label:'Gallop (metal)','4/4':'R-rrR-rrR-rrR-rr'}};
const GTR={
 strumPop:{label:'Strum: pop (D D U U D U)',type:'strum','4/4':'D...D.U...U.D.U.','3/4':'D...D.U.D.U.','6/8':'D...U.D...U.','12/8':'D...U.D...U.D...U.D...U.'},
 strum8:{label:'Strum: eighths',type:'strum','4/4':'D.u.D.u.D.u.D.u.','3/4':'D.u.D.u.D.u.','6/8':'D.u.u.D.u.u.'},
 strum16:{label:'Strum: sixteenths',type:'strum','4/4':'D.dUD.dUD.dUD.dU'},
 folk:{label:'Strum: folk',type:'strum','4/4':'D...d.U.D.U.d.U.','3/4':'D...d.U.d.U.'},
 sustain:{label:'Let it ring (one strum per chord)',type:'sustain'},
 travis:{label:'Fingerpicking: Travis',type:'arp','4/4':'P.3.a.2.b.1.a.2.','3/4':'P.3.a.2.a.1.'},
 arp8:{label:'Fingerpicking: arpeggio',type:'arp','4/4':'b.a.3.2.1.2.3.a.','3/4':'b.3.2.1.2.3.','6/8':'b.3.2.1.2.3.','12/8':'b.3.2.1.2.3.a.3.2.1.2.3.'},
 boomchick:{label:'Boom-chick',type:'arp','4/4':'b...t...a...t...','3/4':'b...t...t...','6/8':'b.....t.....'},
 power8:{label:'Power chords: eighths',type:'power','4/4':'A.P.P.P.A.P.P.P.','3/4':'A.P.P.A.P.P.','6/8':'A.P.P.A.P.P.'},
 powerHold:{label:'Power chords: let ring',type:'power','4/4':'O.......O.......','3/4':'O...........','6/8':'O.....O.....'},
 gallop:{label:'Power chords: gallop',type:'power','4/4':'A.PPA.PPA.PPA.PP'},
 boogie:{label:'Blues boogie riff',type:'riff','4/4':'F.F.S.S.B.B.S.S.','12/8':'F...F.S...S.B...B.S...S.'},
 skank:{label:'Offbeat chops (2 & 4)',type:'chop','4/4':'....C.......C...','3/4':'....C...C...'},
 doubleSkank:{label:'Double skank',type:'chop','4/4':'....C.C.....C.C.'},
 funkChops:{label:'Funk chops',type:'chop','4/4':'C.xc.xC.x.Cx.cx.'},
 disco:{label:'Disco 16ths',type:'chop','4/4':'x.Cxx.Cxx.Cxx.Cx'},
 fourToBar:{label:'Jazz: four to the bar',type:'comp','4/4':'Q...Q...Q...Q...','3/4':'Q...Q...Q...'},
 charleston:{label:'Jazz: Charleston',type:'comp','4/4':'L.....Q.........','3/4':'L.....Q.....'},
 bossaGtr:{label:'Bossa thumb + fingers',type:'arp','4/4':['b.......a.......','T..T..T...T..T..']},
 neosoul:{label:'Neo-soul rolls + double-stops',type:'arp','4/4':['R.........R.....','....w.w......w..']},
 lofiGtr:{label:'Lo-fi sparse arpeggio',type:'arp','4/4':'R.......3.2.1...'}};
const GTONES={clean:'Acoustic steel-string',warm:'Jazz electric (warm)',bright:'Clean electric (bright)',nylon:'Nylon-string',crunch:'Crunch (amp, double-tracked)',muted:'Palm-muted electric'};
const KEYS={pad:{label:'Pad (held chords)','4/4':'P'},comp:{label:'Comping','4/4':'L.....C.....C...','3/4':'L.....C.C...','6/8':'L.....L.....','12/8':'L...........L...........'},stabs:{label:'Offbeat stabs','4/4':'..C...C...C...C.'},skank:{label:'Reggae bubble','4/4':'....C.C.....C.C.'}};
const KTONES={ep:'Electric piano (Rhodes)',piano:'Piano',organ:'Organ (tonewheel + Leslie)',pad:'Synth pad'};
const BTONES={finger:'Finger bass',pick:'Pick bass',upright:'Upright (acoustic bass)',synth:'Synth bass',sub:'Sub (808)'};
const COLOURS={tri:'Triads',sev:'7th chords',ext:'9ths & extensions',sus:'Sus & add9',pow:'Power chords'};
const LEVELS={tri:'Basic: open chords',sev:'Complex: movable grips',adv:'Advanced: jazz grips'};
const PERFORMANCES={
  tight:{label:'Tight pocket',timing:.55,dynamics:.68,detail:.72,room:.82},
  studio:{label:'Natural studio band',timing:1,dynamics:1,detail:1,room:1},
  live:{label:'Loose live room',timing:1.35,dynamics:1.18,detail:1.2,room:1.18}};
const bandFeel=()=>PERFORMANCES[S.feel]||PERFORMANCES.studio;
const LIB=W.GuitarLabBackingLibraryData;
if(LIB){Object.assign(PROGS,LIB.PROGRESSIONS);Object.assign(DRUMS,LIB.DRUMS);Object.assign(BASS,LIB.BASS);Object.assign(GTR,LIB.GTR);Object.assign(KEYS,LIB.KEYS);
 for(const row of LIB.GROOVES){const base=GENRES[row.base];if(!base)continue;GENRES[row.id]={...base,...row.settings,label:row.name,desc:row.description,category:row.family,performanceBase:row.base,progs:row.progressions||base.progs};}}
// Sticks are the default; brushes are a deliberately quiet, tap-only option.
GENRES.jazz.kit='acoustic';GENRES.country.kit='acoustic';GENRES.waltz.kit='acoustic';
KITS.brush.label='Soft brushes · taps';KITS.brush.vol=.85;KITS.brush.lp=6500;
GTR.skank['4/4']='..C...C...C...C.';GTR.skank.label='Offbeat skank (the &s)';

/* ---------------- state ---------------- */
const STORE='gl-backing-v1',TRACKS='gl-backing-tracks-v1';
const S={genre:'pop',key:7,mode:'major',bpm:100,swing:0,su:8,meter:'4/4',colour:'tri',feel:'studio',reverb:.18,fills:'4',countIn:true,click:false,
  progId:'p1',prog:parseProg(PROGS.p1[2]),sel:0,
  parts:{drums:{on:true,style:'pop',kit:'acoustic',vol:.8},bass:{on:true,style:'eighths',tone:'finger',vol:.8},gtr:{on:true,style:'strumPop',tone:'clean',level:'tri',vol:.8},keys:{on:false,style:'pad',tone:'pad',vol:.7}},
  trainer:{on:false,step:4,every:2,max:160}};
function applyGenre(id,{keepProg=false}={}){const g=GENRES[id];if(!g)return;S.genre=id;S.bpm=g.bpm;S.swing=g.swing;S.su=g.su;S.meter=g.meter;S.colour=g.colour;S.reverb=g.reverb;S.fills=g.fills;
  Object.assign(S.parts.drums,{style:g.drums,kit:g.kit,on:g.drumsOn!==false});Object.assign(S.parts.bass,{style:g.bass,tone:g.bassTone,on:g.bassOn!==false});Object.assign(S.parts.gtr,{style:g.gtr,tone:g.tone,level:g.level,on:g.gtrOn!==false});Object.assign(S.parts.keys,{style:g.keys,tone:g.keysTone,on:!!g.keysOn});
  if(!keepProg)loadPreset(g.progs[0])}
function loadPreset(id){const p=PROGS[id];if(!p)return;S.progId=id;S.prog=parseProg(p[2]);S.mode=p[1];S.sel=0}
function save(){try{localStorage.setItem(STORE,JSON.stringify(S))}catch(e){}}
try{const o=JSON.parse(localStorage.getItem(STORE)||'null');if(o&&o.prog&&o.parts){Object.assign(S,o,{parts:Object.assign(S.parts,o.parts),sel:0})}}catch(e){}
function normaliseState(){S.bpm=Math.max(40,Math.min(400,+S.bpm||100));S.feel=PERFORMANCES[S.feel]?S.feel:'studio';S.trainer=Object.assign({on:false,step:4,every:2,max:160},S.trainer||{});S.trainer.max=Math.max(40,Math.min(400,+S.trainer.max||160))}
normaliseState();
const G=()=>GENRES[S.genre]||GENRES.pop;
const styleFamily=()=>G().performanceBase||S.genre;
const M=()=>METERS[S.meter]||METERS['4/4'];

/* ---------------- chords ---------------- */
function degOff(d){return DEGV[d]!=null?DEGV[d]:0}
function autoQ(off){const st=MODES[S.mode].steps,i=st.indexOf(off),g=G(),col=S.colour;let fam='M',t9=2,t11=5,t13=9;
  if(i>=0){const k=stack(S.mode,i);fam=k.fam;t9=k.t9;t11=k.t11;t13=k.t13}else if(off===6||off===11)fam='o';
  if(fam==='M'&&g.domAll)fam='D';
  if(col==='pow')return '5';
  if(fam==='o')return 'm7b5';
  if(col==='tri'){if(fam==='D')return g.domAll?'7':'maj';return fam==='m'?'min':'maj'}
  if(col==='sev'){if(fam==='M')return i<0&&off===10?'7':'maj7';if(fam==='D')return '7';return 'm7'}
  if(col==='ext'){if(fam==='M'){if(i<0)return off===10?'9':'maj7';return t9===2?(off===0&&g.sixNine?'6/9':'maj9'):'maj7'}
    if(fam==='D')return t9===2?(g.thirteen&&t13===9?'13':'9'):'7b9';return t9===2?(g.eleven&&t11===5&&off!==0?'m11':'m9'):'m7'}
  if(col==='sus'){if(fam==='M')return t9===2?'add9':'sus4';if(fam==='D')return '7sus4';return t9===2?'madd9':'min'}
  return 'maj'}
const qOf=c=>c.q&&c.q!=='auto'&&C.CHORDS[c.q]?c.q:autoQ(degOff(c.deg));
const grip=(c,near)=>{const J=W.GuitarLabJam;if(!J||!J.gripFor)return{frets:C.factoryShape(c.r,c.q),label:'Standard shape'};const lv=S.parts.gtr.level;
  // the asked-for level first, then nearby alternatives; stay in the lower neck unless the hand is already up there
  const cands=[];const add=(g,pen)=>{if(g&&g.frets&&!cands.some(x=>x.g.frets.join()===g.frets.join()))cands.push({g,pen})};
  try{add(J.gripFor(c,{level:lv,near}),0);if(lv!=='tri')add(J.gripFor(c,{level:'sev',near}),.6);add(J.gripFor(c,{level:'tri',near}),lv==='tri'?0:1.2)}catch(e){}
  if(!cands.length)return{frets:C.factoryShape(c.r,c.q),label:'Standard shape'};
  const sc=x=>{const a=avg(x.g.frets),hi=Math.max(...x.g.frets.filter(f=>f!=null));return Math.abs(a-near)*.5+Math.max(0,hi-10)*1.2+x.pen};
  return cands.sort((a,b)=>sc(a)-sc(b))[0].g};
const avg=f=>{const p=f.filter(x=>x!=null&&x>0);return p.length?p.reduce((a,b)=>a+b,0)/p.length:1};
function keyVoicing(r,q,prev){let degs=C.CHORDS[q].slice();const bassOn=S.parts.bass.on;
  if(degs.length>4&&bassOn)degs=degs.filter(x=>x!=='1');if(degs.length>4)degs=degs.filter(x=>x!=='5');if(degs.length>4)degs=degs.filter(x=>x!=='11');if(degs.length>4)degs=degs.slice(0,4);
  const pcs=[...new Set(degs.map(x=>mod(r+C.DEG[x])))],n=pcs.length,cands=[];
  for(let lo=50;lo<=66;lo++){if(!pcs.includes(mod(lo)))continue;const v=[lo,...pcs.filter(p=>p!==mod(lo)).map(p=>lo+mod(p-lo))].sort((a,b)=>a-b);cands.push(v);
    if(n===4){const dv=v.slice();dv[2]-=12;dv.sort((a,b)=>a-b);if(dv[0]>=46)cands.push(dv)}}
  const pTop=prev&&prev.length?Math.max(...prev):71;
  const score=v=>{let c=0;for(let i=1;i<v.length;i++){const a=v[i-1],b=v[i];if(a<57&&b-a<3)c+=2.5;if(a<52&&b-a<5)c+=1.5}const top=v[v.length-1];c+=Math.max(0,top-79)*3+Math.max(0,62-top)*.6;
    if(prev&&prev.length)c+=v.reduce((x,m)=>x+Math.min(...prev.map(p=>Math.abs(p-m))),0)*.5+Math.abs(top-pTop)*.6;else c+=Math.abs(v.reduce((x,y)=>x+y,0)/v.length-64)*.3+Math.abs(top-71)*.25;return c};
  return cands.sort((a,b)=>score(a)-score(b))[0]||pcs.map(p=>60+p)}
function timeline(){const m=M();let pos=0,near=3,prevKeys=null;const out=[];
  S.prog.forEach((c,i)=>{const off=degOff(c.deg),r=mod(S.key+off),q=qOf(c),steps=Math.max(1,Math.round(c.bars*m.steps));
    const ch={i,deg:c.deg,off,r,q,name:C.chordName(r,q),start:pos,steps,bars:c.bars};
    const g=grip({r,q},near);ch.grip=g.frets;ch.gripLabel=g.label;near=avg(g.frets)||near;
    const pw=grip({r,q:'5'},3);ch.power=pw.frets;
    // keys voicing: closest to the last one, root left to the bass when there is one
    ch.keys=keyVoicing(r,q,prevKeys);prevKeys=ch.keys;
    out.push(ch);pos+=steps});
  return{chords:out,total:pos,bars:pos/m.steps}}
let TL=timeline();
const chordAt=s=>{for(const c of TL.chords)if(s>=c.start&&s<c.start+c.steps)return c;return TL.chords[0]};

/* ---------------- audio engine ----------------
   Recorded instruments (drum kits with velocity layers, finger / pick / upright
   bass, jazz / clean / nylon / muted electric guitar, Rhodes and piano), a
   modelled tonewheel organ with a Leslie, an analogue-style pad, and a mix
   built the way an engineer would: per-instrument EQ and compression, a drum
   room, a plate for everything else, stereo placement and a glued master.
   If the recordings ever fail to decode, the older synthesised band plays. */
const AUX=new WeakMap();
const gauss=()=>{let u=0,v=0;while(!u)u=Math.random();while(!v)v=Math.random();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
const mtof=m=>440*Math.pow(2,(m-69)/12);
function makeIR(ctx,{dur,rt,pre=.012,damp=.18,dampRate=.5,er=10,erSpan=.06,erLevel=.3}){const sr=ctx.sampleRate,len=Math.floor(sr*dur),ir=ctx.createBuffer(2,len,sr),p0=Math.floor(pre*sr);
  for(let c=0;c<2;c++){const x=ir.getChannelData(c);let lp=0,e=0;
    for(let i=p0;i<len;i++){const tt=(i-p0)/sr,a=Math.min(.93,damp+tt*dampRate),n=Math.random()*2-1;lp=(1-a)*n+a*lp;const fade=Math.min(1,tt/.012);x[i]=lp*Math.sqrt((1+a)/(1-a))*Math.pow(10,-3*tt/rt)*fade;e+=x[i]*x[i]}
    const A=Math.sqrt(erLevel*e/Math.max(1,er));for(let k=0;k<er;k++){const at=p0+Math.floor((.002+Math.random()*erSpan)*sr);if(at<len){const amp=A*(1-.6*k/er)*(Math.random()<.5?-1:1);for(let j=0;j<6&&at+j<len;j++)x[at+j]+=amp*Math.pow(.45,j)}}
    let t=0;for(let i=0;i<len;i++)t+=x[i]*x[i];const s=1/Math.sqrt(t+1e-12);for(let i=0;i<len;i++)x[i]*=s}
  return ir}
function aux(ctx){if(AUX.has(ctx))return AUX.get(ctx);const sr=ctx.sampleRate;const nb=ctx.createBuffer(1,sr,sr),d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
  const o={noise:nb,room:makeIR(ctx,{dur:1.1,rt:.75,pre:.006,damp:.25,dampRate:1.1,er:16,erSpan:.035}),plate:makeIR(ctx,{dur:2.4,rt:1.9,pre:.018,damp:.08,dampRate:.32,er:6,erSpan:.02}),ir:null};
  // vinyl crackle for the lo-fi kit: sparse clicks in a 3 s loop
  const cl=ctx.createBuffer(1,sr*3,sr),cd=cl.getChannelData(0);for(let i=0;i<cd.length;i++){if(Math.random()<.00035){const a=(Math.random()*.6+.4)*(Math.random()<.5?-1:1);for(let k=0;k<12&&i+k<cd.length;k++)cd[i+k]+=a*Math.pow(.62,k)}cd[i]+=(Math.random()*2-1)*.012}
  o.crackle=cl;
  // a small guitar body: the air and top-plate modes ring briefly
  const bl=Math.floor(sr*.09),body=ctx.createBuffer(1,bl,sr),bd=body.getChannelData(0);[[98,.04,.35],[196,.03,.8],[262,.022,.5],[385,.016,.4],[540,.012,.3],[820,.008,.2]].forEach(([f,dec,a])=>{for(let i=0;i<bl;i++){const t=i/sr;bd[i]+=a*Math.exp(-t/dec)*Math.sin(2*Math.PI*f*t)}});
  for(let i=0;i<bl;i++)bd[i]+=(Math.random()*2-1)*.15*Math.exp(-i/sr/.006);let be=0;for(let i=0;i<bl;i++)be+=bd[i]*bd[i];const bs=1/Math.sqrt(be);for(let i=0;i<bl;i++)bd[i]*=bs;o.body=body;
  AUX.set(ctx,o);return o}
const filt=(ctx,type,f,q=.7,gain)=>{const b=ctx.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;if(gain!=null)b.gain.value=gain;return b};
const chain=(...n)=>{for(let i=0;i<n.length-1;i++)n[i].connect(n[i+1]);return n[n.length-1]};
function shaper(ctx,drive,asym=0){const ws=ctx.createWaveShaper(),n=2048,cv=new Float32Array(n);for(let i=0;i<n;i++){const x=i/(n/2)-1,y=x+asym*x*x;cv[i]=Math.tanh(y*drive)/Math.tanh(drive)}ws.curve=cv;ws.oversample='4x';return ws}

/* ---------- the recorded instruments ---------- */
const BAND={buf:{},grp:{},ready:null,ok:false};
const decode=(ctx,ab)=>new Promise((res,rej)=>{try{const p=ctx.decodeAudioData(ab,res,rej);if(p&&p.then)p.then(res,rej)}catch(e){rej(e)}});
function loadBand(ctx){if(BAND.ready)return BAND.ready;const G=W.GL_BAND;if(!G||!G.meta){BAND.ready=Promise.resolve(false);return BAND.ready}
  BAND.ready=Promise.all(Object.entries(G.meta).map(async([k,m])=>{try{const bin=Uint8Array.from(atob(G.data[k]),c=>c.charCodeAt(0));const b=await decode(ctx,bin.buffer);
      const d=b.getChannelData(0),n=Math.min(d.length,Math.floor(b.sampleRate*.15));let pk=0;for(let i=0;i<n;i++){const a=Math.abs(d[i]);if(a>pk)pk=a}let on=0;for(let i=0;i<n;i++)if(Math.abs(d[i])>pk*.12){on=i;break}
      const off=Math.max(0,on/b.sampleRate-.0015),e={k,b,off,m,len:b.duration-off};BAND.buf[k]=e;(BAND.grp[m.grp]=BAND.grp[m.grp]||[]).push(e)}catch(err){}}))
    .then(()=>{Object.values(BAND.grp).forEach(l=>l.sort((a,b)=>a.m.v-b.m.v||a.m.root-b.m.root));BAND.ok=Object.keys(BAND.buf).length>40;return BAND.ok});
  return BAND.ready}
const velMap=v=>Math.max(12,Math.min(127,16+111*Math.pow(Math.max(0,v),.92)));
function pickLayer(grp,v127,midi){const l=BAND.grp[grp];if(!l||!l.length)return null;let c=l;
  if(midi!=null){let best=1e9;l.forEach(e=>{const d=e.m.root-midi,s=Math.abs(d)+(d<0?.01:0);if(s<best)best=s});c=l.filter(e=>{const d=e.m.root-midi;return Math.abs(Math.abs(d)+(d<0?.01:0)-best)<1e-6})}
  if(c.length===1)return c[0];const hi=c.findIndex(x=>x.m.v>=v127);if(hi<0)return c[c.length-1];if(hi===0)return c[0];
  const a=c[hi-1],b=c[hi],mix=Math.max(0,Math.min(1,(v127-a.m.v)/Math.max(1,b.m.v-a.m.v)));return Math.random()<mix?b:a}
const layerAmp=(e,v127)=>e.m.g*Math.min(1.12,Math.pow(v127/e.m.v,1.7));
/* a seamless loop cut from the sustain of a note, so held notes can ring past the end of the recording */
function loopOf(e){if(e.loop!==undefined)return e.loop;e.loop=null;try{const b=e.b,sr=b.sampleRate,d=b.getChannelData(0),P=sr/mtof(e.m.root),X=Math.round(.06*sr);
    const N=Math.max(Math.round(P),Math.round(Math.round(.32*sr/P)*P));const endUse=d.length-Math.round(.4*sr);const a=endUse-N-X-Math.round(.04*sr);if(a<Math.round((e.off+.35)*sr))return null;
    const seg=d.subarray(a,a+N+X),W2=Math.max(256,Math.round(P*4)),env=[];for(let i=0;i<seg.length;i+=W2){let s=0,c=0;for(let j=i;j<Math.min(seg.length,i+W2);j++){s+=seg[j]*seg[j];c++}env.push(Math.sqrt(s/c)+1e-6)}
    const mean=env.reduce((x,y)=>x+y,0)/env.length,envAt=i=>{const p=i/W2-.5,k=Math.max(0,Math.min(env.length-1,Math.floor(p))),k2=Math.min(env.length-1,k+1),f=Math.max(0,Math.min(1,p-k));return env[k]*(1-f)+env[k2]*f};
    const lb=new AudioBuffer({length:N,numberOfChannels:1,sampleRate:sr}),o=lb.getChannelData(0);
    for(let i=0;i<N;i++){let v=seg[X+i]*mean/envAt(X+i);if(i>=N-X){const w=(i-(N-X))/X,j=X+i-N;v=v*(1-w)+seg[j]*mean/envAt(j)*w}o[i]=v}
    e.loop={b:lb,pos:(a+X)/sr,level:mean}}catch(err){e.loop=null}return e.loop}
/* play one recorded note: velocity layer, pitch, articulation, length and an optional sustain tail */
function voice(E,e,t,dest,{rate=1,amp=1,dur=null,rel=.03,tau=null,floor=.2,lp=null,lpQ=.5,slide=0,offset=0,tailTau=2.2}={}){const ctx=E.ctx,s=ctx.createBufferSource(),og=ctx.createGain(),g=ctx.createGain();s.buffer=e.b;s.playbackRate.value=rate;
  if(slide){s.playbackRate.setValueAtTime(rate*Math.pow(2,-slide/12),t);s.playbackRate.linearRampToValueAtTime(rate,t+.075)}
  let head=g;if(lp){const f=filt(ctx,'lowpass',lp,lpQ);f.connect(g);head=f}s.connect(og).connect(head);g.connect(dest);
  const t0=Math.max(t,ctx.currentTime);s.start(t0,e.off+offset);g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(amp,t0+.0025);
  if(tau)g.gain.setTargetAtTime(amp*floor,t0+.03,tau);
  const avail=(e.len-offset)/rate-.36,len=dur==null?avail:dur;
  if(len>avail-.05&&dur!=null){const L=loopOf(e);if(L){const tl=t0+(L.pos-e.off-offset)/rate;if(tl>t0+.05){const ls=ctx.createBufferSource(),lg=ctx.createGain();ls.buffer=L.b;ls.loop=true;ls.playbackRate.value=rate;ls.connect(lg).connect(head);
        lg.gain.setValueAtTime(0,tl);lg.gain.linearRampToValueAtTime(1,tl+.06);og.gain.setValueAtTime(1,tl);og.gain.linearRampToValueAtTime(0,tl+.06);ls.start(tl);ls.stop(t0+len+rel*6+.1);s.stop(tl+.1);
        // the loop is level, so keep the string dying away naturally from here
        lg.gain.setTargetAtTime(.04,tl+.06,tailTau)}}}
  const end=t0+Math.max(.01,Math.min(len,dur==null?avail:len));g.gain.setTargetAtTime(0,end,rel);try{s.stop(Math.max(end+rel*6+.05,t0+.02))}catch(x){}
  return{s,g,end:end+rel*3}}

/* ---------- drums ---------- */
const KITMAP={acoustic:{k:'k_ac',s:'s_ac',ss:'ss',t:['th_ac','tm_ac','tl_ac'],room:1,eq:{lo:2,box:-2.5,air:1.5}},
  rock:{k:'k_rk',s:'s_rk',ss:'ss',t:['th_rk','tm_rk','tl_rk'],room:1.35,eq:{lo:3,box:-3.5,air:2},comp:5},
  tight:{k:'k_ti',s:'s_ti',ss:'ss',t:['th_ac','tm_ac','tl_ac'],room:.55,eq:{lo:1.5,box:-2,air:2.5},tune:1},
  brush:{k:'k_br',s:'br_tap',ss:'ss',t:['th_ac','tm_ac','tl_ac'],room:.35,eq:{lo:0,box:-2,air:-4},comp:1.5,brush:true},
  lofi:{k:'k_ac',s:'s_lo',ss:'ss',t:['th_ac','tm_ac','tl_ac'],room:.7,eq:{lo:3,box:-1,air:-6},lofi:true},
  electronic:{k:'k_909',s:'s_909',ss:'rim_e',clap:'clap_e',hh:'hh_e',oh:'oh_e',ph:'hh_e',t:null,room:.6,eq:{lo:2,box:-1,air:1}}};
const KM=()=>KITMAP[S.parts.drums.kit]||KITMAP.acoustic;
const PIECE={k:1,s:.8,ss:.5,t0:.66,t1:.66,t2:.7,cr2:.38,hh:.4,ph:.34,oh:.36,cr:.4,ri:.34,bell:.3,tamb:.25,mar:.2,cab:.2,clap:.5,sw:.55};
const PAN={k:0,s:-.03,ss:-.05,hh:-.34,ph:-.34,oh:-.34,ri:.36,bell:.36,cr:-.3,cr2:.34,t0:-.26,t1:.04,t2:.3,tamb:.46,mar:-.46,clap:0,sw:0};
function hit(E,piece,grp,t,v,{pitch=0,amp=1,offset=0}={}){if(!BAND.ok)return null;const v127=velMap(v*(1+gauss()*.045)),e=pickLayer(grp,v127);if(!e)return null;
  const seq=E.hitSeq=(E.hitSeq||0)+1,variation=(bandFeel().detail||1),a=layerAmp(e,v127)*(PIECE[piece]||.5)*amp*(1+gauss()*.035*variation),rate=Math.pow(2,(pitch+(KM().tune||0)+gauss()*.065*variation)/12);
  const ctx=E.ctx,s=ctx.createBufferSource(),g=ctx.createGain(),p=ctx.createStereoPanner();s.buffer=e.b;s.playbackRate.value=rate;g.gain.value=a;
  const base=PAN[piece]||0,wide=['hh','ph','oh','ri','cr','cr2','t0','t1','t2'].includes(piece);p.pan.value=Math.max(-.92,Math.min(.92,base+(wide?(Math.random()*2-1)*.035*variation:0)));
  s.connect(g).connect(p).connect(E.dIn);const t0=Math.max(t,ctx.currentTime),cut=Math.min(.0012,Math.max(0,offset+((seq%3)*.00022)*variation));s.start(t0,e.off+cut);s.stop(t0+(e.len-cut)/rate+.05);return{s,g,p}}
function chokeOpen(E,t){const o=E.openHat;if(o&&o.until>t){try{o.g.gain.cancelScheduledValues(t);o.g.gain.setTargetAtTime(0,t,.012);o.s.stop(t+.1)}catch(x){}E.openHat=null}}
function duckBass(E,t,v){if(!E.bassDuck||!S.parts.bass.on)return;const g=E.bassDuck.gain,t0=Math.max(t,E.ctx.currentTime),dip=Math.max(.84,1-.11*Math.min(1,v));try{if(g.cancelAndHoldAtTime)g.cancelAndHoldAtTime(t0);else{g.cancelScheduledValues(t0);g.setValueAtTime(1,t0)}g.linearRampToValueAtTime(dip,t0+.004);g.setTargetAtTime(1,t0+.018,.045)}catch(e){}}
function b_kick(E,t,v){if(!hit(E,'k',KM().k,t,v))SY.kick(E,t,v);duckBass(E,t,v)}
function b_snare(E,t,v){const K=KM();if(K.brush){if(!hit(E,'s',K.s,t,Math.min(.68,v*.68),{amp:.72}))SY.snare(E,t,v*.4);return}
  if(v>.86&&bandFeel().detail>.75&&['rock','blues','country','ballad','motown'].includes(styleFamily())){E.strongSnare=(E.strongSnare||0)+1;const grace=Math.min(.018,stepDur()*.18);if(E.strongSnare%8===0&&t-grace>E.ctx.currentTime+.002)hit(E,'s',K.s,t-grace,v*.28,{amp:.72,pitch:-.18})}
  if(!hit(E,'s',K.s,t,v))SY.snare(E,t,v)}
function b_hat(E,t,v,kind){const K=KM();if(K.brush)v*=.55;if(kind==='open'){const r=hit(E,'oh',K.oh||'oh',t,v);if(r){r.until=t+1.4;E.openHat=r;return}return SY.hat(E,t,v,kind)}
  chokeOpen(E,t);if(!hit(E,kind==='pedal'?'ph':'hh',kind==='pedal'?(K.ph||'ph'):(K.hh||'hh'),t,v))SY.hat(E,t,v,kind)}
function b_ride(E,t,v){if(KM().brush)v*=.6;if(!hit(E,'ri','ri',t,v*.95))SY.ride(E,t,v)}
function b_crash(E,t,v){if(KM().brush)return;E.crAlt=!E.crAlt;if(!hit(E,E.crAlt?'cr':'cr2',E.crAlt?'cr':'cr2',t,v))SY.crash(E,t,v)}
function b_tom(E,t,v,k){const K=KM();if(!K.t||!hit(E,'t'+k,K.t[k],t,v))SY.tom(E,t,v,[220,160,112][k])}
function b_rim(E,t,v){if(!hit(E,'ss',KM().ss,t,v))SY.rim(E,t,v)}
function b_clap(E,t,v){if(!hit(E,'clap',KM().clap||'clap',t,v))SY.clap(E,t,v)}
function b_shaker(E,t,v){if(!hit(E,'mar','mar',t,v))SY.shaker(E,t,v)}
function b_tamb(E,t,v){if(!hit(E,'tamb','tamb',t,v))SY.tamb(E,t,v)}


/* ---------- the older synthesised band (fallback) ---------- */
const SY={};
function noise(E,t,dur){const s=E.ctx.createBufferSource();s.buffer=E.A.noise;s.loop=true;s.start(t,Math.random()*.5);s.stop(t+dur+.05);return s}
function osc(E,type,f,t,dur){const o=E.ctx.createOscillator();o.type=type;o.frequency.value=f;o.start(t);o.stop(t+dur+.05);return o}
const env=(g,t,peak,att,dec)=>{g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(Math.max(.0002,peak),t+att);g.gain.exponentialRampToValueAtTime(.0001,t+att+dec)};
const KIT=()=>KITS[S.parts.drums.kit]||KITS.acoustic;
SY.kick=(E,t,v)=>{const K=KIT().kick,ctx=E.ctx,o=osc(E,'sine',K.f0,t,K.dec),g=ctx.createGain();o.frequency.setValueAtTime(K.f0,t);o.frequency.exponentialRampToValueAtTime(K.f1,t+K.sw);env(g,t,v*K.g*.5,.002,K.dec);o.connect(g).connect(E.dIn)};
SY.snare=(E,t,v)=>{const K=KIT().snare,ctx=E.ctx,n=noise(E,t,K.dec),g=ctx.createGain();env(g,t,v*K.nG*.4,.001,K.dec);n.connect(filt(ctx,'highpass',K.hp||1400)).connect(g).connect(E.dIn)};
SY.metal=(E,t,v,dec,hp,g0)=>{const n=noise(E,t,dec),g=E.ctx.createGain();env(g,t,v*g0*.3,.001,dec);n.connect(filt(E.ctx,'highpass',hp)).connect(g).connect(E.dIn)};
SY.hat=(E,t,v,kind)=>SY.metal(E,t,v,kind==='open'?.32:.045,7500,.28);SY.ride=(E,t,v)=>SY.metal(E,t,v,.6,5000,.16);SY.crash=(E,t,v)=>SY.metal(E,t,v,1.4,4200,.3);
SY.tom=(E,t,v,f0)=>{const o=osc(E,'sine',f0,t,.35),g=E.ctx.createGain();o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f0*.62,t+.14);env(g,t,v*.5,.002,.32);o.connect(g).connect(E.dIn)};
SY.rim=(E,t,v)=>{const g=E.ctx.createGain();env(g,t,v*.2,.001,.03);osc(E,'square',1700,t,.04).connect(g);g.connect(filt(E.ctx,'bandpass',1800,1.2)).connect(E.dIn)};
SY.clap=(E,t,v)=>SY.metal(E,t,v,.18,1000,.5);SY.shaker=(E,t,v)=>SY.metal(E,t,v,.06,6000,.12);SY.tamb=(E,t,v)=>SY.metal(E,t,v,.12,8000,.2);
const DV={k:b_kick,s:b_snare,h:(E,t,v)=>b_hat(E,t,v,'closed'),oh:(E,t,v)=>b_hat(E,t,v,'open'),ph:(E,t,v)=>b_hat(E,t,v,'pedal'),ri:b_ride,r:b_rim,c:b_clap,sh:b_shaker,tb:b_tamb,cr:b_crash,bell:(E,t,v)=>{if(!hit(E,'bell','bell',t,v*.65))b_rim(E,t,v*.5)},
  t1:(E,t,v)=>b_tom(E,t,v,0),t2:(E,t,v)=>b_tom(E,t,v,1),t3:(E,t,v)=>b_tom(E,t,v,2)};
const crash=b_crash,rim=b_rim;

/* ---------- bass ---------- */
const BASSGRP={finger:'bf',pick:'bp',upright:'bu'};
function bassMove(E,t,v,tone){const t0=Math.max(t,E.ctx.currentTime+.001),n=noise(E,t0,.045),bp=filt(E.ctx,'bandpass',tone==='pick'?1700:tone==='upright'?620:980,tone==='upright'?.55:.8),g=E.ctx.createGain();
  g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(Math.max(.0002,v*(tone==='upright'?.018:.012)),t0+.003);g.gain.exponentialRampToValueAtTime(.0001,t0+.04);n.connect(bp).connect(g).connect(E.bass)}
function bassNote(E,midi,t,dur,v,ghost,opt={}){const tone=S.parts.bass.tone,grp=BASSGRP[tone];
  // a bass player is monophonic: the new note stops the last one
  const prev=E.bv;if(prev&&prev.end>t){try{prev.g.gain.cancelScheduledValues(t);prev.g.gain.setTargetAtTime(0,t,.007)}catch(x){}}
  const last=E.lastBassMidi;E.bassSeq=(E.bassSeq||0)+1;if(!ghost&&last!=null&&Math.abs(last-midi)>=3&&Math.random()<.22*bandFeel().detail)bassMove(E,t-Math.min(.014,stepDur()*.16),v,tone);E.lastBassMidi=midi;
  if(grp&&BAND.ok){const v127=velMap(v*(1+gauss()*.05)),e=pickLayer(grp,v127,midi);if(e){const rate=Math.pow(2,(midi-e.m.root+gauss()*.02)/12);
      const bright=tone==='pick'?4600:tone==='upright'?2000:2600,lp=ghost?420:bright*(.5+.5*Math.min(1,v));
      const r=voice(E,e,t,E.bass,{rate,amp:layerAmp(e,v127)*(ghost?.5:1),dur:ghost?.06:Math.max(.08,dur),rel:ghost?.01:(tone==='upright'?.05:.03),tau:tone==='upright'?null:tone==='pick'?1.5:2.2,floor:.3,lp,slide:opt.slide||0});E.bv=r;return}}
  E.bv=synthBass(E,midi,t,dur,v,ghost)}
function synthBass(E,midi,t,dur,v,ghost){const ctx=E.ctx,tone=S.parts.bass.tone,f=mtof(midi),g=ctx.createGain(),lp=filt(ctx,'lowpass',900,.8);lp.connect(g).connect(E.bass);if(ghost){dur=.06;v*=.45}
  const o=(type,fr,gain)=>{const x=osc(E,type,fr,t,dur+.4),og=ctx.createGain();og.gain.value=gain;x.connect(og).connect(lp);return x};
  if(tone==='sub'){const x=o('sine',f,1);x.frequency.setValueAtTime(f*1.12,t);x.frequency.exponentialRampToValueAtTime(f,t+.05);o('sine',f*2,.08);lp.frequency.value=600;
    const ck=noise(E,t,.012),cg=ctx.createGain();env(cg,t,v*.06,.001,.01);ck.connect(filt(ctx,'bandpass',1800,1)).connect(cg).connect(E.bass)}
  else if(tone==='synth'){o('sawtooth',f*1.005,.42);o('sawtooth',f*.995,.42);o('square',f/2,.28);lp.Q.value=4.5;lp.frequency.setValueAtTime(Math.min(6000,f*14+900),t);lp.frequency.exponentialRampToValueAtTime(f*2.2+120,t+.16)}
  else{o('sawtooth',f,.45);o('triangle',f,.85);lp.frequency.setValueAtTime(f*6+320,t);lp.frequency.exponentialRampToValueAtTime(f*2.2+130,t+.25)}
  const amp=v*(tone==='sub'?.95:.7);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(amp,t+(tone==='sub'?.008:.004));g.gain.setTargetAtTime(amp*(tone==='sub'?.55:.45),t+.02,tone==='sub'?.9:.35);g.gain.setTargetAtTime(0,t+dur,tone==='sub'?.06:.03);
  return{g,end:t+dur+.1}}

/* ---------- guitar ----------
   Real recordings: a picked steel-string acoustic (soft and hard layers), a bright clean electric, a nylon-string,
   the jazz electric, and the clean electric that feeds the crunch amp. Each string note picks between the two nearest recordings (round robin) so repeated
   strums never use the identical attack, keeps its own natural decay, and is choked when that string is hit
   again or the fretting hand lifts for a chord change. Palm muting is the real note damped by the hand:
   a fast decay and the top end rolled off. */
const GTGRP={clean:'ga',warm:'gj',bright:'ge',nylon:'gn',crunch:'gc',muted:'ge'};
/* crunch is always double-tracked; strummed acoustic is doubled too, the way pop records stack two takes left and right */
const dblOn=()=>{const tn=S.parts.gtr.tone;return tn==='crunch'||(tn==='clean'&&(GTR[S.parts.gtr.style]||{}).type==='strum')};
function rrPick(E,grp,midi,v127){const l=BAND.grp[grp];if(!l||!l.length)return null;const roots=[...new Set(l.map(e=>e.m.root))].map(r=>({r,d:Math.abs(r-midi)+(r<midi?.01:0)})).sort((x,y)=>x.d-y.d);
  let root=roots[0].r;const b=roots[1];E.rr=(E.rr||0)+1;if(b&&b.d<=2.02){const tie=Math.abs(roots[0].d-b.d)<.05;if(tie?E.rr%2===1:Math.random()<.22)root=b.r}
  const layers=l.filter(e=>e.m.root===root);if(layers.length===1)return layers[0];
  // between two velocity layers, let the dynamics decide with a little randomness so strums vary
  const vv=v127*(1+gauss()*.06);return layers.find(e=>e.m.v>=vv*.9)||layers[layers.length-1]}
function gNote(E,s,midi,t,dur,v,mute,side=0){const tone=S.parts.gtr.tone,ctx=E.ctx,strs=side?E.strings2:E.strings,dest=side?E.gIn2:E.gIn;
  if(dblOn()&&!side)gNote(E,s,midi,t+.006+Math.random()*.011,dur,v*(.92+Math.random()*.08),mute,1);
  const prev=strs[s];if(prev&&prev.end>t){try{prev.g.gain.cancelScheduledValues(t);prev.g.gain.setTargetAtTime(0,t,.008)}catch(e){}}
  const grp=GTGRP[tone];
  if(grp&&BAND.ok&&BAND.grp[grp]){const vv=Math.min(1,v*2.6)*(1+gauss()*.07),v127=velMap(vv),e=rrPick(E,grp,midi,v127);if(e){
      const rate=Math.pow(2,(midi-e.m.root)/12+gauss()*.0035+(side?gauss()*.003:0)),palm=tone==='muted'&&!mute;
      const base=tone==='warm'?2600:tone==='nylon'?7000:tone==='clean'?12000:tone==='crunch'?6500:7500,lp=mute?1100:palm?1700:base*(.5+.5*Math.min(1,vv))*(1+gauss()*.06);
      const opt={rate,amp:layerAmp(e,v127)*(mute?.42:palm?.9:1),lp,offset:Math.random()*.0012};
      if(mute){opt.dur=.045;opt.rel=.012}else if(palm){opt.dur=Math.min(dur,.32);opt.rel=.03;opt.tau=.075;opt.floor=.06}
      else{opt.dur=Math.max(.05,dur);opt.rel=tone==='nylon'||tone==='clean'?.07:.05;if(tone==='warm'){opt.tau=1.9;opt.floor=.15}}
      const r=voice(E,e,t,dest,opt);strs[s]=r;return}}
  const smp=C.sampleFor&&C.sampleFor(midi);if(!smp)return;const src=ctx.createBufferSource();src.buffer=smp.buffer;src.playbackRate.value=smp.rate;const g=ctx.createGain();
  let node=src;if(mute){const lp=filt(ctx,'lowpass',950,.6);src.connect(lp);node=lp}node.connect(g).connect(dest);
  if(tone==='muted'&&!mute)dur=Math.min(dur,.22);const d=mute?Math.min(dur,.06):Math.max(.05,dur);
  const t0=Math.max(t,ctx.currentTime);g.gain.setValueAtTime(0,t0);g.gain.linearRampToValueAtTime(v,t0+.003);g.gain.setTargetAtTime(0,t0+d,mute?.012:.07);
  src.start(t0);src.stop(t0+d+1.1);strs[s]={g,end:t0+d+.5}}
const sounding=f=>[0,1,2,3,4,5].filter(i=>f[i]!=null);
/* the pick and the hand: a short scrape on acoustic strums, a "chk" on dead strums */
function pickNoise(E,t,v,dest,dead){const ctx=E.ctx,n=ctx.createBufferSource();n.buffer=E.A.noise;const bp=filt(ctx,'bandpass',dead?1800:3400,dead?1.1:.8),g=ctx.createGain(),a=v*(dead?.16:.05);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+.002);g.gain.setTargetAtTime(0,t+.003,dead?.012:.006);n.connect(bp).connect(g).connect(dest);n.start(t,Math.random()*.5);n.stop(t+.08)}
/* a strum is six separate notes: direction, speed, accent and a little looseness, the way a hand moves */
function strumG(E,f,t,kind,v,dur,side=0){const idx=sounding(f);if(!idx.length)return;let set=idx,ord,sp=.009,vel=v;
  if(kind==='d'){set=idx.slice(-4);vel*=.7}else if(kind==='U'){set=idx.slice(-4);ord=set.slice().reverse();vel*=.74;sp=.007}else if(kind==='u'){set=idx.slice(-3);ord=set.slice().reverse();vel*=.52;sp=.006}else if(kind==='X'){sp=.0035;vel*=.5}else if(kind==='W'){sp=.024}
  // the fretting hand lifts before a new chord: strings that change stop ringing just before the strum
  const key=side?'lastF2':'lastF',strs=side?E.strings2:E.strings,last=E[key];if(last&&kind!=='X'){for(let s=0;s<6;s++){if(last[s]!==f[s]){const p=strs[s];if(p&&p.end>t-.03){try{p.g.gain.cancelScheduledValues(t-.035);p.g.gain.setTargetAtTime(0,t-.035,.012)}catch(e){}}}}}E[key]=f.slice();
  sp*=1.15-.35*Math.min(1,v/.4);const o=ord||set,n=o.length,tone=S.parts.gtr.tone;
  // a real strum speeds up through the strings and is never perfectly even
  let at=t;o.forEach((s,k)=>{const acc=ord?(k<2?1:.86):(k===0?.95:k<n-1?1:.9);gNote(E,s,C.TUNING[s]+f[s],at,dur,vel*acc*(1+gauss()*.08),kind==='X',side);at+=sp*(1.12-.05*k)*(1+gauss()*.2)});
  if(!side&&(kind==='X'||tone==='clean'||tone==='nylon'))pickNoise(E,t,Math.min(1,v*2.6),E.gIn,kind==='X')}

/* ---------- keys ---------- */
function keyNote(E,midi,t,dur,v){const tone=S.parts.keys.tone;if(tone==='organ')return organNote(E,midi,t,dur,v);if(tone==='pad')return padNote(E,midi,t,dur,v);
  const grp=tone==='piano'?'pn':'ep';if(BAND.ok&&BAND.grp[grp]){const v127=velMap(Math.min(1,v*3.6)*(1+gauss()*.07)),e=pickLayer(grp,v127,midi);if(e){
      voice(E,e,t,tone==='piano'?E.pnIn:E.epIn,{rate:Math.pow(2,(midi-e.m.root)/12),amp:layerAmp(e,v127),dur:Math.max(.1,dur),rel:tone==='piano'?.09:.07,tau:tone==='piano'?(midi>70?1.2:2.4):3.2,floor:tone==='piano'?.08:.25,lp:tone==='piano'?7000:5200});return}}
  epSynth(E,midi,t,dur,v)}
function epSynth(E,midi,t,dur,v){const ctx=E.ctx,f=mtof(midi),g=ctx.createGain();g.connect(E.epIn);const car=osc(E,'sine',f,t,dur+1),mo=osc(E,'sine',f,t,dur+1),mg=ctx.createGain();mg.gain.setValueAtTime(f*1.8,t);mg.gain.exponentialRampToValueAtTime(f*.15,t+.45);mo.connect(mg).connect(car.frequency);car.connect(g);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.004);g.gain.setTargetAtTime(v*.35,t+.01,.5);g.gain.setTargetAtTime(0,t+dur,.18)}
/* tonewheel organ: drawbars are sine waves; key click, percussion and a Leslie make it an organ */
function organNote(E,midi,t,dur,v){const ctx=E.ctx,f=mtof(midi),g=ctx.createGain();g.connect(E.orgIn);
  [[.5,.55],[1,1],[1.5,.5],[2,.62],[3,.3],[4,.24],[6,.08]].forEach(([h,a])=>{const fr=f*h;if(fr>9000)return;const o=osc(E,'sine',fr*(1+gauss()*.0005),t,dur+.08),og=ctx.createGain();og.gain.value=a*.085;o.connect(og).connect(g)});
  const p=osc(E,'sine',f*3,t,.9),pg=ctx.createGain();pg.gain.setValueAtTime(0,t);pg.gain.linearRampToValueAtTime(.05*v*4,t+.002);pg.gain.setTargetAtTime(0,t+.004,.16);p.connect(pg).connect(g);
  const ck=noise(E,t,.01),cg=ctx.createGain();cg.gain.setValueAtTime(.05,t);cg.gain.setTargetAtTime(0,t+.001,.0025);ck.connect(filt(ctx,'bandpass',2600,.8)).connect(cg).connect(g);
  const a=v*3.2;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+.005);g.gain.setValueAtTime(a,t+dur);g.gain.linearRampToValueAtTime(0,t+dur+.015)}
function padNote(E,midi,t,dur,v){const ctx=E.ctx,f=mtof(midi),g=ctx.createGain(),lp=filt(ctx,'lowpass',700,.5);lp.connect(g).connect(E.padIn);
  [[-9,'sawtooth',.34],[0,'sawtooth',.34],[8,'sawtooth',.34],[-1200,'triangle',.25]].forEach(([c,ty,a])=>{const o=osc(E,ty,f*Math.pow(2,c/1200),t,dur+1.2),og=ctx.createGain();og.gain.value=a;o.connect(og).connect(lp)});
  lp.frequency.setValueAtTime(600,t);lp.frequency.linearRampToValueAtTime(1900,t+.9);lp.frequency.setTargetAtTime(1300,t+1,1.2);
  const a=v*.9;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a,t+.5);g.gain.setValueAtTime(a,t+Math.max(.5,dur));g.gain.setTargetAtTime(0,t+Math.max(.5,dur),.35)}
function clickAt(E,t,acc){const o=osc(E,'sine',acc?1650:1150,t,.06),g=E.ctx.createGain();env(g,t,acc?.5:.32,.001,.045);o.connect(g).connect(E.click)}

/* ---------- the mix ---------- */
const LEVEL={drums:1.22,bass:.36,gtr:.52,keys:.84,click:.5};
const SEND={drums:.32,bass:0,gtr:.2,keys:.3,click:0};
const TONEGAIN={gtr:{clean:.8,warm:.8,bright:.95,nylon:.32,crunch:.24,muted:1.2},keys:{ep:.72,piano:1.05,organ:1.15,pad:.95},bass:{finger:1,pick:.9,upright:1.15,synth:1.2,sub:.8}};
function lfo(ctx,freq,depth,target,type='sine'){const o=ctx.createOscillator();o.type=type;o.frequency.value=freq;const g=ctx.createGain();g.gain.value=depth;o.connect(g).connect(target);o.start();return{o,g}}
function engine(ctx,dest){const A=aux(ctx);const E={ctx,A,strings:[],strings2:[],walk:null,pan:{},loops:[],drift:{d:0,b:0,g:0,k:0}};
 const motion=(...args)=>{const l=lfo(ctx,...args);E.loops.push(l.o);return l;};
  /* master: high-pass, glue compression, a touch of tape, limiter */
  E.out=ctx.createGain();E.out.gain.value=1;const glue=ctx.createDynamicsCompressor();glue.threshold.value=-16;glue.knee.value=8;glue.ratio.value=2;glue.attack.value=.02;glue.release.value=.22;
  const tape=shaper(ctx,1.15,.04),lim=ctx.createDynamicsCompressor();lim.threshold.value=-2.5;lim.knee.value=0;lim.ratio.value=20;lim.attack.value=.0015;lim.release.value=.06;const mg=ctx.createGain();mg.gain.value=.94;
  chain(E.out,filt(ctx,'highpass',24,.6),filt(ctx,'lowshelf',140,.7,-1.5),filt(ctx,'highshelf',4800,.7,2.5),glue,tape,lim,mg,dest);E.master=mg;
  E.room=ctx.createConvolver();E.room.normalize=false;E.room.buffer=A.room;E.plate=ctx.createConvolver();E.plate.normalize=false;E.plate.buffer=A.plate;
  E.roomRet=ctx.createGain();E.plateRet=ctx.createGain();chain(E.room,filt(ctx,'highpass',160),filt(ctx,'lowpass',9000),E.roomRet,E.out);chain(E.plate,filt(ctx,'highpass',220),filt(ctx,'lowpass',8500),E.plateRet,E.out);
  const bus=(n,rev)=>{const g=ctx.createGain();g.gain.value=partLevel(n);const sd=ctx.createGain();sd.gain.value=SEND[n];g.connect(E.out);g.connect(sd).connect(rev);g.send=sd;return g};
  E.drums=bus('drums',E.room);E.bassBus=bus('bass',E.plate);E.gtr=bus('gtr',E.plate);E.keys=bus('keys',E.plate);E.click=bus('click',E.plate);
  /* drums: pieces placed across the stereo field, then EQ and bus compression */
  E.dIn=ctx.createGain();Object.keys(PAN).forEach(k=>{const p=ctx.createStereoPanner();p.pan.value=PAN[k];p.connect(E.dIn);E.pan[k]=p});
  E.dLo=filt(ctx,'lowshelf',75,.7,0);E.dBox=filt(ctx,'peaking',420,1.1,0);E.dAir=filt(ctx,'highshelf',9000,.7,0);E.dLp=filt(ctx,'lowpass',20000,.5);
  E.dComp=ctx.createDynamicsCompressor();E.dComp.threshold.value=-14;E.dComp.knee.value=6;E.dComp.ratio.value=3;E.dComp.attack.value=.009;E.dComp.release.value=.12;
  E.dSat=shaper(ctx,1.55);E.dSatG=ctx.createGain();E.dSatG.gain.value=.12;E.dParallelComp=ctx.createDynamicsCompressor();E.dParallelComp.threshold.value=-28;E.dParallelComp.knee.value=8;E.dParallelComp.ratio.value=8;E.dParallelComp.attack.value=.003;E.dParallelComp.release.value=.11;E.kitVol=ctx.createGain();
  chain(E.dIn,filt(ctx,'highpass',32,.6),E.dLo,E.dBox,E.dAir,E.dLp,E.dComp,E.kitVol,E.drums);
  chain(E.dIn,filt(ctx,'highpass',55,.7),E.dParallelComp,E.dSat,E.dSatG,E.drums);
  E.crackle=ctx.createBufferSource();E.crackle.buffer=A.crackle;E.crackle.loop=true;E.crGain=ctx.createGain();E.crGain.gain.value=0;chain(E.crackle,filt(ctx,'bandpass',2500,.5),E.crGain,E.out);E.crackle.start();
  /* bass: high-pass, compression, a little low-mid scoop and definition */
  E.bassTone=ctx.createGain();E.bassComp=ctx.createDynamicsCompressor();E.bassComp.threshold.value=-20;E.bassComp.ratio.value=4;E.bassComp.attack.value=.012;E.bassComp.release.value=.16;E.bassComp.knee.value=6;
  E.bass=ctx.createGain();E.bassDuck=ctx.createGain();E.bassDuck.gain.value=1;chain(E.bass,filt(ctx,'highpass',34,.7),filt(ctx,'lowshelf',90,.7,2),filt(ctx,'peaking',260,1,-2.5),filt(ctx,'peaking',900,1.2,1.5),E.bassComp,E.bassTone,E.bassDuck,E.bassBus);
  /* guitar: two sides (the second is the double-tracked crunch), tone shaping per sound */
  E.gIn=ctx.createGain();E.gIn2=ctx.createGain();E.gPanL=ctx.createStereoPanner();E.gPanR=ctx.createStereoPanner();E.gSum=ctx.createGain();E.gTone=ctx.createGain();
  E.gPanL.connect(E.gSum);E.gPanR.connect(E.gSum);E.gSum.connect(E.gTone).connect(E.gtr);E.gRoom=ctx.createGain();E.gRoom.gain.value=.14;E.gTone.connect(E.gRoom).connect(E.room);
  E.setTone=id=>{[E.gIn,E.gIn2].forEach(n=>{try{n.disconnect()}catch(e){}});(E.gNodes||[]).forEach(n=>{try{n.disconnect()}catch(e){}});const nodes=[];
    const build=(inp,out)=>{let n=inp;const add=x=>{n.connect(x);n=x;nodes.push(x)};
      if(id==='crunch'){add(filt(ctx,'highpass',110));add(filt(ctx,'peaking',750,.8,3.5));const pre=ctx.createGain();pre.gain.value=4.2;add(pre);add(shaper(ctx,2.25,.12));add(filt(ctx,'lowpass',4800,.9));add(filt(ctx,'peaking',1700,1.2,2));add(filt(ctx,'peaking',3600,2,-4));add(filt(ctx,'highpass',85));add(filt(ctx,'lowshelf',140,.7,2))}
      else if(id==='warm'){add(filt(ctx,'highpass',90));add(filt(ctx,'lowpass',3600,.6));add(filt(ctx,'peaking',220,1,1.5))}
      else if(id==='bright'||id==='muted'){add(filt(ctx,'highpass',95));const pre=ctx.createGain();pre.gain.value=1.5;add(pre);add(shaper(ctx,1.25,.06));const post=ctx.createGain();post.gain.value=.72;add(post);add(filt(ctx,'peaking',320,.9,-2));add(filt(ctx,'peaking',2500,1,id==='muted'?1:2.5));add(filt(ctx,'lowpass',id==='muted'?5200:7200,.7));add(filt(ctx,'peaking',110,1,1.5))}
      else if(id==='nylon'){add(filt(ctx,'highpass',80));add(filt(ctx,'peaking',220,1,-1.5));add(filt(ctx,'peaking',2500,1,-1.5));add(filt(ctx,'highshelf',8000,.7,1.5))}
      else{add(filt(ctx,'highpass',110,.7));add(filt(ctx,'peaking',220,.9,-2.5));add(filt(ctx,'peaking',3200,.9,1.5));add(filt(ctx,'highshelf',10000,.7,2))}
      const c=ctx.createDynamicsCompressor();c.threshold.value=-18;c.ratio.value=2.5;c.attack.value=.006;c.release.value=.15;add(c);n.connect(out);
      // acoustic instruments: a little wooden body resonance, and a second "mic" a touch later and brighter on the other side
      if((id==='clean'||id==='nylon')&&inp===E.gIn){const body=ctx.createConvolver();body.normalize=false;body.buffer=E.A.body;const bg=ctx.createGain();bg.gain.value=id==='nylon'?.12:.16;const bh=filt(ctx,'highpass',170,.7);n.connect(body);body.connect(bh);bh.connect(bg);bg.connect(out);nodes.push(body,bh,bg);
        if(!dblOn()){const d=ctx.createDelay(.01);d.delayTime.value=.0008;const hs=filt(ctx,'highshelf',3500,.7,3);const hp=filt(ctx,'highpass',300,.7);const pg=ctx.createGain();pg.gain.value=.55;const pn=ctx.createStereoPanner();pn.pan.value=.6;n.connect(hp);hp.connect(d);d.connect(hs);hs.connect(pg);pg.connect(pn);pn.connect(E.gSum);nodes.push(d,hs,hp,pg,pn)}}};
    build(E.gIn,E.gPanL);build(E.gIn2,E.gPanR);E.gNodes=nodes;E.toneId=id;E.dblKey=id+S.parts.gtr.style;const dbl=dblOn(),keysOn=S.parts.keys.on;
    E.gPanL.pan.value=dbl?(id==='crunch'?-.62:-.5):(id==='clean'||id==='nylon'?-.3:(keysOn?-.24:-.12));E.gPanR.pan.value=dbl?(id==='crunch'?.62:.5):.12;E.gTone.gain.value=(TONEGAIN.gtr[id]||1)*(dbl&&id!=='crunch'?.72:1);
    if(E.gtr.send)E.gtr.send.gain.value=SEND.gtr*(id==='nylon'||id==='warm'?1.4:id==='crunch'?.6:1)};
  E.setTone(S.parts.gtr.tone);
  /* keys: Rhodes through a stereo tremolo, piano straight, organ through a Leslie, pad through a chorus */
  E.kTone=ctx.createGain();E.kSum=ctx.createGain();chain(E.kSum,filt(ctx,'highpass',70),E.kTone,E.keys);
  E.epIn=ctx.createGain();const epPan=ctx.createStereoPanner();chain(E.epIn,filt(ctx,'peaking',2600,1,-1.5),shaper(ctx,1.1,.05),epPan,E.kSum);E.trem=motion(4.4,.42,epPan.pan).g;
  E.pnIn=ctx.createGain();const pnPan=ctx.createStereoPanner();pnPan.pan.value=.18;chain(E.pnIn,filt(ctx,'highpass',90,.7),filt(ctx,'peaking',250,.9,-2.5),filt(ctx,'highshelf',6000,.7,2),pnPan,E.kSum);
  E.orgIn=ctx.createGain();const lo=filt(ctx,'lowpass',800,.7),hi=filt(ctx,'highpass',800,.7);E.orgIn.connect(lo);E.orgIn.connect(hi);const orgSum=ctx.createGain();
  [[hi,.84,.0009,.32,.7],[lo,.68,.0005,.16,.35]].forEach(([src,sp,dd,am,pn])=>{const dl=ctx.createDelay(.02);dl.delayTime.value=.004;motion(sp,dd,dl.delayTime);const ag=ctx.createGain();ag.gain.value=1-am/2;motion(sp,am/2,ag.gain);const pp=ctx.createStereoPanner();motion(sp,pn,pp.pan,'triangle');chain(src,dl,ag,pp,orgSum)});
  chain(orgSum,shaper(ctx,1.6,.05),filt(ctx,'lowpass',7000,.6),E.kSum);
  E.padIn=ctx.createGain();const mrg=ctx.createChannelMerger(2);[[.013,.31,.0028,0],[.017,.27,.0031,1]].forEach(([d,r,dep,ch])=>{const dl=ctx.createDelay(.05);dl.delayTime.value=d;motion(r,dep,dl.delayTime);E.padIn.connect(dl);dl.connect(mrg,0,ch)});const padDry=ctx.createGain();padDry.gain.value=.6;E.padIn.connect(padDry).connect(E.kSum);mrg.connect(E.kSum);
  E.fresh=true;applyMix(E);E.fresh=false;return E}
function partLevel(n){if(n==='click')return LEVEL.click;const p=S.parts[n];return p&&p.on?LEVEL[n]*p.vol:0}
function disposeEngine(E,delay=.35){if(!E||E.disposed)return;E.disposed=true;const t=E.ctx.currentTime;try{E.out.gain.cancelScheduledValues(t);E.out.gain.setTargetAtTime(0,t,.025);}catch(e){}
 setTimeout(()=>{for(const source of [E.crackle,...(E.loops||[])])try{source.stop();source.disconnect();}catch(e){}try{E.out.disconnect();}catch(e){}},Math.max(0,delay)*1000);}
function refreshLevels(){if(P.E)applyMix(P.E)}
function applyMix(E){const t=E.ctx.currentTime,K=KM(),eq=K.eq||{},set=(p,v,tc=.05)=>{if(E.fresh)p.value=v;else p.setTargetAtTime(v,t,tc)};
  set(E.out.gain,{funk:1.32,reggae:1.25,motown:1.08,waltz:1.08,country:1.06}[styleFamily()]||1);
  ['drums','bassBus','gtr','keys'].forEach(n=>set(E[n].gain,partLevel(n==='bassBus'?'bass':n),.03));
  const perf=bandFeel();set(E.roomRet.gain,S.reverb*2.4*(K.room||1)*perf.room);set(E.plateRet.gain,S.reverb*2.1*(.9+.1*perf.room));
  set(E.dLo.gain,eq.lo||0);set(E.dBox.gain,eq.box||0);set(E.dAir.gain,eq.air||0);set(E.dLp.frequency,K.brush?6500:K.lofi?5600:20000);
  set(E.dComp.ratio,K.comp||3);set(E.dSatG.gain,(K.brush?0:K.lofi?.075:.12)*perf.detail);set(E.kitVol.gain,K.brush?.85:K.lofi?.92:1);set(E.crGain.gain,K.lofi?.05:0,.1);
  set(E.bassTone.gain,TONEGAIN.bass[S.parts.bass.tone]||1);if(E.toneId!==S.parts.gtr.tone||E.keysOn!==S.parts.keys.on||E.dblKey!==S.parts.gtr.tone+S.parts.gtr.style){E.keysOn=S.parts.keys.on;E.setTone(S.parts.gtr.tone)}
  set(E.kTone.gain,TONEGAIN.keys[S.parts.keys.tone]||1);set(E.trem.gain,S.parts.keys.tone==='ep'?.42:0)}

/* ---------------- patterns for the current settings ---------------- */
function pat(def,meter){if(!def)return null;if(def[meter])return def[meter];
  const transform=(value,fn)=>typeof value==='string'?fn(value):Array.isArray(value)?value.map(x=>transform(x,fn)):Object.fromEntries(Object.entries(value).map(([k,v])=>[k,transform(v,fn)]));
  if(meter==='12/8'&&def['6/8'])return transform(def['6/8'],s=>s+s);
  if(meter!=='3/4'||!def['4/4'])return null;
  return transform(def['4/4'],s=>(s.match(/.{1,16}/g)||[]).map(bar=>bar.slice(0,12)).join(''));}
function drumPat(){const d=DRUMS[S.parts.drums.style]||DRUMS.pop;let p=pat(d,S.meter);if(!p){const fb={'6/8':'ballad68','12/8':'ballad68','3/4':'waltz'}[S.meter];p=pat(DRUMS[fb||'pop'],S.meter)}return p||{}}
function fillPat(base,gb=0){const n=M().steps,h=n/2,out={};Object.entries(base).forEach(([v,str])=>{const s=str.slice(0,n);out[v]=v==='k'?s.slice(0,h)+'X'+'.'.repeat(n-h-1):s.slice(0,h)+'.'.repeat(n-h)});
  const kind=KIT().fill,seq=[];const L=n-h;
  const shape=Math.floor(hash(gb*1.7+3)*3);
  for(let i=0;i<L;i++){if(kind==='snare')seq.push(['s',i%2?'o':'x']);else if(kind==='roll')seq.push(['s',i<L-4?'o':'X']);
    else if(shape===1){const q=i/L;seq.push(q<.5?['s',i%2?'o':'x']:[['t1','t2','t3','t3'][Math.min(3,Math.floor((q-.5)*8))],'x'])}
    else if(shape===2){const tt=['t1','t2','t3'][Math.min(2,Math.floor(i/L*3))];seq.push(i%2?[tt,'x']:['s','x']);if(i===L-1)seq[i]=['t3','X']}
    else{const k=Math.floor(i/L*4);seq.push([['t1','t1','t2','t3'][k]||'t3','x']);if(i>=L-2)seq[i]=['s','X']}}
  seq.forEach(([v,c],i)=>{out[v]=(out[v]||'.'.repeat(n));const a=out[v].split('');a[h+i]=c;out[v]=a.join('')});return out}
const bassPat=()=>pat(BASS[S.parts.bass.style],S.meter)||pat(BASS.root,S.meter);
const gtrPat=()=>{const d=GTR[S.parts.gtr.style]||GTR.strumPop;if(d.type==='sustain')return[];const p=pat(d,S.meter)||pat(GTR.arp8,S.meter);return Array.isArray(p)?p:[p]};
const keysPat=()=>{const d=KEYS[S.parts.keys.style]||KEYS.pad;if(S.parts.keys.style==='pad')return 'P';return pat(d,S.meter)||'P'};

/* ---------------- the step scheduler ---------------- */
let playTicket=0;
const PREVIEW={ticket:0,E:null,timer:null,id:null};
function stopPreview(){PREVIEW.ticket++;clearTimeout(PREVIEW.timer);if(PREVIEW.E)disposeEngine(PREVIEW.E);PREVIEW.E=null;PREVIEW.id=null;W.dispatchEvent(new CustomEvent('guitarlab:preview-ended'));}
const P={E:null,playing:false,starting:false,timer:null,raf:0,gs:0,next:0,queue:[],loop:0,fillBars:new Set()};
const stepDur=()=>60/S.bpm/M().beat;
function swingOff(si){const m=M();if(!(m.id==='4/4'||m.id==='3/4')||!S.swing)return 0;const sw=.5+S.swing/100*.22,sd=stepDur();
  if(S.su===16)return si%2?(sw-.5)*2*sd:0;const p=(si%4)/4,p2=p<.5?p*(sw/.5):sw+(p-.5)*((1-sw)/.5);return(p2-p)*4*sd}
const human=ms=>(Math.random()*2-1)*ms/1000;
/* where each part sits against the beat, in ms (positive = laid back) and how loose it is */
const FEEL={pop:{k:0,s:2,h:-2,b:3,g:4,ky:5,jit:3},rock:{k:-1,s:-2,h:-4,b:0,g:-2,ky:2,jit:3},blues:{k:0,s:6,h:0,b:4,g:6,ky:8,jit:4},funk:{k:0,s:1,h:-2,b:-1,g:0,ky:3,jit:2.5},
  neosoul:{k:3,s:16,h:6,b:12,g:10,ky:14,jit:5},jazz:{k:2,s:6,h:-3,b:-4,g:4,ky:6,jit:4},bossa:{k:0,s:3,h:0,b:2,g:3,ky:5,jit:3.5},reggae:{k:4,s:10,h:4,b:8,g:6,ky:8,jit:4},
  country:{k:0,s:1,h:-2,b:2,g:2,ky:4,jit:3},ballad:{k:2,s:6,h:2,b:6,g:6,ky:8,jit:5},lofi:{k:4,s:20,h:8,b:10,g:12,ky:16,jit:6},metal:{k:-2,s:-2,h:-3,b:-1,g:-2,ky:0,jit:2},
  motown:{k:0,s:3,h:-1,b:2,g:3,ky:4,jit:3},dance:{k:0,s:0,h:0,b:0,g:2,ky:3,jit:1.2},waltz:{k:0,s:4,h:2,b:4,g:5,ky:6,jit:4}};
const hash=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
function gt(E,part,t){const F=FEEL[styleFamily()]||FEEL.pop,p=bandFeel(),j=(F.jit||3)*p.timing*gauss()*(part==='k'?.55:part==='h'?.75:1),dr=E.drift[part==='k'||part==='s'||part==='h'?'d':part]||0;return t+((F[part]||0)*p.timing+j+dr)/1000}
function driftStep(E){const loose=bandFeel().timing;for(const k of ['d','b','g','ky'])E.drift[k]=Math.max(-6,Math.min(6,(E.drift[k]||0)*.82+gauss()*1.3*loose))}
const VOICEPART={k:'k',s:'s',r:'s',c:'s',t1:'s',t2:'s',t3:'s',h:'h',oh:'h',ph:'h',ri:'h',sh:'h',tb:'h',bell:'h',cr:'k'},CYM=new Set(['h','oh','ph','ri','sh','tb','bell']);
const STACC={eighths:.8,rock8:.82,gallop:.7,octaves:.75,offbeat:.7,funk:.6,reggae:.9,boogie:.88};
function isFill(gb,bar){if(S.fills==='off')return false;if(S.fills==='loop')return bar===Math.ceil(TL.bars)-1&&TL.bars>=2;const n=+S.fills;return(gb+1)%n===0}
function bassTone(tok,ch,next,s,barIdx){const base=28+mod(ch.r-4),q=ch.q;const third=ivOf(q,'3')!=null?4:ivOf(q,'♭3')!=null?3:ivOf(q,'4')!=null?5:4;
  const fifth=ivOf(q,'♭5')!=null&&ivOf(q,'5')==null?6:ivOf(q,'♯5')!=null?8:7;const sev=ivOf(q,'♭7')!=null?10:ivOf(q,'7')!=null?11:ivOf(q,'6')!=null?9:12;
  switch(tok){case 'R':case 'r':case 'g':return base;case '5':return base+fifth;case 'O':return base+12;case '3':return base+third;case '7':return base+sev;case '6':return base+9;case 'b':return base+10;
    case 'Q':return barIdx%2?base+fifth-12+(base+fifth-12<28?12:0):base;
    case 'A':{if(!next||next.r===ch.r)return base+fifth;const nr=28+mod(next.r-4);return Math.random()<.5&&nr+1<=43?nr+1:(nr-1>=28?nr-1:nr+1)}}return base}
function walkPlan(ch,next){const m=M(),beats=Math.max(1,Math.round(ch.steps/m.beat)),base=28+mod(ch.r-4);const q=ch.q;
  const tones=[0,ivOf(q,'3')!=null?4:3,ivOf(q,'♭5')!=null&&ivOf(q,'5')==null?6:7,ivOf(q,'♭7')!=null?10:ivOf(q,'7')!=null?11:9,12].map(x=>base+x);
  let tgt=28+mod((next||ch).r-4);if(tgt-base>6)tgt-=12;if(base-tgt>6&&tgt+12<=46)tgt+=12;if(tgt<28)tgt+=12;
  const last=tgt>base?tgt-1:tgt+1;const out=[];
  for(let b=0;b<beats;b++){const rem=beats-b;if(rem===1&&beats>1){out.push(last);continue}
    const inBar=b%4;if(inBar===0){out.push(b===0?base:(Math.random()<.5?base:base+12));continue}
    const prev=out[out.length-1],dir=last>=prev?1:-1;const cand=tones.filter(x=>dir>0?x>prev:x<prev).sort((a,c)=>dir>0?a-c:c-a);out.push(cand.length?cand[0]:prev+(dir*2))}
  return out.map(x=>Math.max(26,Math.min(50,x)))}
function scheduleStep(E,gs,t,{live=true}={}){
  const m=M(),sd=stepDur();
  if(gs<0){const si=gs+m.steps;if(si%m.beat===0){const acc=si===0;if(S.parts.drums.on)rim(E,t,acc?.95:.72);else clickAt(E,t,acc)}if(live)P.queue.push({t,count:Math.floor(si/m.beat)+1});return}
  const s=gs%TL.total,bar=Math.floor(s/m.steps),si=s%m.steps,gb=Math.floor(gs/m.steps),ch=chordAt(s),next=TL.chords[(ch.i+1)%TL.chords.length],chStart=s===ch.start,tt=t+swingOff(si);
  const barChange=si===0;if(si%m.beat===0)driftStep(E);const perf=bandFeel(),arc=[.9,.95,.99,1.025,.93,.98,1.035,1.08],phrase=1+(arc[gb%8]-1)*perf.dynamics,fillBar=isFill(gb,bar);
  /* drums: accents by position, phrase dynamics, crescendo through fills, the odd open hat */
  if(S.parts.drums.on){const base=drumPat();const fill=fillBar,dp=fill?fillPat(base,gb):base,h=m.steps/2;
    if(si===0&&!G().noCrash&&(gs===0||P.fillBars.has(gb-1)))crash(E,gt(E,'k',t),.88);if(fill&&si===0)P.fillBars.add(gb);
    const pos=si%m.beat===0?1.05:si%2===0?.92:.8,varOH=!fill&&gb%4===3&&hash(gb*3.1+S.bpm)<.45&&!KM().brush&&['pop','rock','motown','country','funk','reggae','dance'].includes(styleFamily());
    Object.entries(dp).forEach(([v,str])=>{const c=str[(bar*m.steps+si)%str.length];if(!c||c==='.'||!DV[v])return;let vv=(VEL[c]||.7)*phrase;
      if(CYM.has(v))vv*=pos;if(fill&&si>=h)vv*=.72+.4*(si-h)/Math.max(1,m.steps-h);if(c==='g')vv*=.8+Math.random()*.4;vv*=1+gauss()*.018*perf.dynamics;
      const vo=varOH&&v==='h'&&si===m.steps-2?'oh':v;DV[vo](E,gt(E,VOICEPART[v]||'s',tt),Math.min(1.1,vv))});
    }
  /* bass */
  if(S.parts.bass.on){const bp=bassPat(),L=bp.length;let c=bp[(bar*m.steps+si)%L];if(chStart&&(c==='.'||c==='-'))c='R';
    if(c&&c!=='.'&&c!=='-'){let n=1;while(n<m.steps&&bp[(bar*m.steps+si+n)%L]==='-'&&!(s+n>=ch.start+ch.steps))n++;
      let midi;if(c==='W'){if(!E.walk||E.walk.ci!==ch.i||E.walk.gs>gs||chStart)E.walk={ci:ch.i,gs,notes:walkPlan(ch,next)};midi=E.walk.notes[Math.floor((s-ch.start)/m.beat)]||28+mod(ch.r-4)}
      else midi=bassTone(c,ch,next,s,gb);
      const dur=c==='r'?sd*.6:n*sd*(STACC[S.parts.bass.style]||.94),slide=chStart&&c!=='g'&&['neosoul','funk','motown','lofi','reggae'].includes(styleFamily())&&hash(gs*.37+ch.i)<.3?2:0;
      bassNote(E,midi,gt(E,'b',tt),dur,(c==='g'?.5:(si%m.beat===0?.95:.82))*(.55+.45*phrase),c==='g',{slide})}}
  /* guitar */
  if(S.parts.gtr.on){const st=GTR[S.parts.gtr.style]||GTR.strumPop,type=st.type,V=.33*(.72+.28*phrase)*(fillBar&&si>=m.steps/2?.88:1),f=ch.grip;
    if(type==='sustain'){if(chStart||barChange){const end=Math.min(ch.start+ch.steps-s,m.steps);strumG(E,f,gt(E,'g',tt),'W',V,end*sd+.4)}}
    else gtrPat().forEach((layer,li)=>{const L=layer.length;let c=layer[(bar*m.steps+si)%L];if(chStart&&c==='.'&&li===0)c={strum:'D',arp:'b',power:'A',riff:'F'}[type];
      if(c==='.'&&type==='strum'&&li===0&&!chStart&&si%(S.su===16?1:2)===0&&hash(gs*2.3+bar)<.13){strumG(E,f.map((x,i)=>i>=3?x:null),gt(E,'g',tt),'u',V*.32,.12);return}
      if(!c||c==='.')return;
      let n=1;while(n<L&&layer[(bar*m.steps+si+n)%L]==='.'&&s+n<ch.start+ch.steps)n++;const toEnd=(ch.start+ch.steps-s)*sd;const T=gt(E,'g',tt);
      if(type==='strum'){strumG(E,f,T,c,V*(si%m.beat===0?1:.85),c==='X'?.05:n*sd+.06)}
      else if(type==='arp'){const idx=sounding(f);if(!idx.length)return;const top=k=>idx[Math.max(0,idx.length-k)];const pl=(s2,v,d)=>gNote(E,s2,C.TUNING[s2]+f[s2],T,d,v);const ring=Math.min(toEnd+.3,3.2);
        if(c==='b')pl(idx[0],V*.95,ring);else if(c==='a')pl(idx[Math.min(1,idx.length-1)],V*.85,ring);else if(/[1-4]/.test(c))pl(top(+c),V*.8,ring);
        else if(c==='P'){pl(idx[0],V,ring);pl(top(1),V*.85,ring)}else if(c==='T'||c==='t'){idx.slice(-3).forEach((s2,k)=>gNote(E,s2,C.TUNING[s2]+f[s2],T+k*.006,c==='t'?sd*2.2:ring,V*.7))}
        else if(c==='R')strumG(E,f,T,'W',V*.9,ring);else if(c==='w')idx.slice(-2).forEach(s2=>gNote(E,s2,C.TUNING[s2]+f[s2],T,sd*2.5,V*.7))}
      else if(type==='power'){const pf=ch.power;const d=c==='P'?.11:c==='A'?Math.min(sd*n,.6):n*sd+.05;sounding(pf).forEach((s2,k)=>gNote(E,s2,C.TUNING[s2]+pf[s2],T+k*.004,d,V*(c==='P'?.85:1.05),c==='P'))}
      else if(type==='chop'){const set=sounding(f).slice(-4);const d=c==='x'?.04:c==='c'?.07:.1;set.forEach((s2,k)=>gNote(E,s2,C.TUNING[s2]+f[s2],T+k*.005,d,V*(c==='C'?.95:c==='c'?.6:.45),c==='x'))}
      else if(type==='comp'){const set=sounding(f).slice(-4);const d=c==='L'?Math.min(.45,n*sd):.17;set.forEach((s2,k)=>gNote(E,s2,C.TUNING[s2]+f[s2],T+k*.006,d,V*.75))}
      else if(type==='riff'){const rf=mod(ch.r-4),onE=rf<=7,rs=onE?0:1,fr=onE?rf:mod(ch.r-9);const up={F:2,S:4,B:5}[c]||2;const d=Math.min(n*sd*.9,.5);
        gNote(E,rs,C.TUNING[rs]+fr,T,d,V*.95,false);gNote(E,rs+1,C.TUNING[rs+1]+fr+up,T+.004,d,V*.85,false)}})}
  /* keys */
  if(S.parts.keys.on&&ch.keys.length){const kp=keysPat();
    const kt=gt(E,'ky',tt),roll=S.parts.keys.tone==='pad'||S.parts.keys.tone==='organ'?.002:.007,tone=S.parts.keys.tone,kDyn=(.76+.24*phrase)*(fillBar&&si>=m.steps/2?.9:1);
    if(kp==='P'){const pad=S.parts.keys.style==='pad';const sus=tone==='pad'||tone==='organ';
      // a player re-strikes held piano and Rhodes chords each bar; pads and organ just hold
      if(chStart||(!pad&&barChange)||(pad&&!sus&&barChange)){const end=Math.min(ch.start+ch.steps-s,pad&&sus?ch.steps:m.steps);ch.keys.forEach((k,i)=>keyNote(E,k,kt+i*roll*(1+Math.random()*.6),end*sd+.05,(chStart?.17:.13)*kDyn*(.92+Math.random()*.16)))}}
    else{const L=kp.length;let c=kp[(bar*m.steps+si)%L];if(chStart&&c==='.')c='L';if(c&&c!=='.'){const d=c==='L'?Math.min(m.beat*sd,(ch.start+ch.steps-s)*sd):.42*m.beat*sd;ch.keys.forEach((k,i)=>keyNote(E,k,kt+i*roll*(1+Math.random()*.6),d,(c==='L'?.16:.145)*kDyn*(.9+Math.random()*.2)))}}}
  if(S.click&&si%m.beat===0)clickAt(E,t,si===0);
  if(live)P.queue.push({t:tt,s,bar,ci:ch.i,beat:Math.floor(si/m.beat),si});
}
function tick(){const E=P.E;if(!E)return;const ctx=E.ctx;while(P.next<ctx.currentTime+.18){
    if(P.gs>=0&&P.gs%TL.total===0&&P.gs>0){P.loop++;if(S.trainer.on&&P.loop%Math.max(1,S.trainer.every)===0&&S.bpm<S.trainer.max){S.bpm=Math.min(S.trainer.max,S.bpm+S.trainer.step);syncTempo();save()}}
    scheduleStep(E,P.gs,P.next);P.next+=stepDur();P.gs++}}
async function play(){if(P.playing||P.starting)return;stopPreview();const ticket=++playTicket;P.starting=true;const st=$('btStatus');try{st.textContent='Loading the band…';await C.prepareAudio();await loadBand(C.getAudioCtx())}catch(e){if(ticket===playTicket){P.starting=false;st.textContent=e.message||'Audio could not start.';}return}
  if(ticket!==playTicket)return;P.starting=false;
  const ctx=C.getAudioCtx();if(ctx.state==='suspended')await ctx.resume();if(ticket!==playTicket)return;TL=timeline();P.E=engine(ctx,ctx.destination);P.playing=true;P.loop=0;P.fillBars=new Set();P.queue=[];
  P.gs=S.countIn?-M().steps:0;P.next=ctx.currentTime+.08;tick();P.timer=setInterval(tick,20);P.raf=requestAnimationFrame(frame);
  st.textContent='';$('btPlay').textContent='■ Stop';$('btPlay').classList.add('on');document.querySelector('#lab nav button[data-tab="backing"]')?.classList.add('btLive')}
function stop(){playTicket++;P.starting=false;stopPreview();if(!P.playing)return;P.playing=false;clearInterval(P.timer);cancelAnimationFrame(P.raf);const E=P.E;if(E)disposeEngine(E);P.E=null;
  $('btPlay').textContent='▶ Play';$('btPlay').classList.remove('on');document.querySelector('#lab nav button[data-tab="backing"]')?.classList.remove('btLive');$('btCount').textContent='';
  document.querySelectorAll('#btChart .btBar').forEach(b=>b.classList.remove('now'));$('btBeats').querySelectorAll('i').forEach(i=>i.classList.remove('on'));renderNow()}
let lastCi=-1;
function frame(){if(!P.playing||!P.E)return;const now=P.E.ctx.currentTime;let ev=null;while(P.queue.length&&P.queue[0].t<=now)ev=P.queue.shift();
  if(ev){if(ev.count){$('btCount').textContent='Count-in '+ev.count}else{$('btCount').textContent='';
      if(ev.si%M().beat===0||ev.ci!==lastCi){document.querySelectorAll('#btChart .btBar').forEach(b=>b.classList.toggle('now',+b.dataset.bar===ev.bar));
        $('btBeats').querySelectorAll('i').forEach((d,i)=>d.classList.toggle('on',i===ev.beat));$('btPos').textContent=`Bar ${ev.bar+1} / ${Math.ceil(TL.bars)}`}
      if(ev.ci!==lastCi){lastCi=ev.ci;renderNow(ev.ci)}}}
  P.raf=requestAnimationFrame(frame)}

/* A short audition uses a temporary arrangement and never saves or replaces
   the user's track. Every looping source is disposed after the preview. */
async function previewGroove(id){if(!GENRES[id])return false;stop();stopPreview();const ticket=PREVIEW.ticket;PREVIEW.id=id;
 try{await C.prepareAudio();await loadBand(C.getAudioCtx());if(ticket!==PREVIEW.ticket)return false;
  const ctx=C.getAudioCtx();if(ctx.state==='suspended')await ctx.resume();if(ticket!==PREVIEW.ticket)return false;
  const original={...S},oldTL=TL,oldFills=P.fillBars;let E,seconds;
  try{S.parts=JSON.parse(JSON.stringify(original.parts));S.trainer={...original.trainer};applyGenre(id);S.fills='off';TL=timeline();P.fillBars=new Set();
   E=engine(ctx,ctx.destination);const sd=stepDur(),steps=Math.min(M().steps*2,Math.floor(12/sd)),start=ctx.currentTime+.08;seconds=steps*sd;PREVIEW.E=E;
   for(let g=0;g<steps;g++)scheduleStep(E,g,start+g*sd,{live:false});
  }finally{Object.assign(S,original);TL=oldTL;P.fillBars=oldFills;}
  PREVIEW.timer=setTimeout(()=>{if(ticket===PREVIEW.ticket)stopPreview();},(seconds+.16)*1000);return true;
 }catch(e){if(ticket===PREVIEW.ticket)stopPreview();throw e;}}
function loadGroove(id,{keepProg=false,keepTempo=false}={}){if(!GENRES[id])return false;
 const harmony=keepProg?S.prog.map(c=>({...c,q:qOf(c)})):null,mode=S.mode,bpm=S.bpm;stop();stopPreview();applyGenre(id);
 if(harmony){S.prog=harmony;S.progId='custom';S.mode=mode;S.sel=0;}if(keepTempo)S.bpm=bpm;
 renderAll();$('btStatus').textContent='Loaded '+G().label+(keepProg?' · kept your chord progression':'')+(keepTempo?' · kept your tempo':'')+'. Press Play when ready.';return true;}

/* export a WAV (works where downloads are allowed) */
async function exportWav(){const st=$('btStatus');let framed=true;try{framed=W.self!==W.top}catch(e){}
  if(framed){st.textContent='Open Guitar Lab in its own browser tab to export a WAV. Embedded previews may block audio downloads.';return}
  try{st.textContent='Rendering…';await C.prepareAudio();await loadBand(C.getAudioCtx());TL=timeline();const loops=+$('btExportLoops').value||2,sd=stepDur(),steps=TL.total*loops,dur=steps*sd+2.5,sr=44100;
    const OC=W.OfflineAudioContext||W.webkitOfflineAudioContext;const oc=new OC(2,Math.ceil(dur*sr),sr);const E=engine(oc,oc.destination);const fb=P.fillBars;P.fillBars=new Set();
    try{for(let g=0;g<steps;g++)scheduleStep(E,g,.05+g*sd,{live:false});}finally{P.fillBars=fb;}
    const buf=await oc.startRendering();disposeEngine(E,0);const blob=wav(buf);const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=`backing-${S.genre}-${R[S.key].replace('♯','sharp').replace('♭','flat')}-${S.mode}-${S.bpm}bpm.wav`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
    st.textContent=`Saved ${loops} loop${loops>1?'s':''} as a WAV file.`}catch(e){st.textContent='Export failed: '+(e.message||e)}}
function wav(buf){const ch=buf.numberOfChannels,len=buf.length,b=new ArrayBuffer(44+len*ch*2),v=new DataView(b);const w=(o,s)=>{for(let i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))};
  w(0,'RIFF');v.setUint32(4,36+len*ch*2,true);w(8,'WAVE');w(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,ch,true);v.setUint32(24,buf.sampleRate,true);v.setUint32(28,buf.sampleRate*ch*2,true);v.setUint16(32,ch*2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,len*ch*2,true);
  const data=[...Array(ch)].map((_,i)=>buf.getChannelData(i));let o=44;for(let i=0;i<len;i++)for(let c=0;c<ch;c++){const x=Math.max(-1,Math.min(1,data[c][i]));v.setInt16(o,x<0?x*32768:x*32767,true);o+=2}return new Blob([b],{type:'audio/wav'})}

/* ---------------- a new progression that fits the genre ---------------- */
const MK={major:{0:[[5,3],[7,3],[9,3],[2,1.5],[4,1]],2:[[7,5],[5,1.5]],4:[[9,4],[5,2]],5:[[7,4],[0,3],[2,1.5],[9,1]],7:[[0,5],[9,2.5],[5,1.5]],9:[[5,4],[2,3],[7,2],[4,.8]],11:[[0,5]],10:[[0,3],[5,2]],8:[[10,3],[7,1.5]],3:[[5,3],[0,1]]},
  minor:{0:[[5,3],[8,3],[10,3],[3,2],[7,1.5]],2:[[7,5]],3:[[8,3],[10,3],[5,2]],5:[[7,3],[0,3],[10,2]],7:[[0,5],[8,2]],8:[[10,4],[7,3],[5,2],[3,1]],10:[[0,4],[3,3],[8,1.5]],1:[[0,4]]}};
function generate(){const g=G(),modal=S.mode==='dorian'||S.mode==='mixolydian';const want=g.meter==='6/8'||styleFamily()==='jazz'||styleFamily()==='bossa'?(Math.random()<.5?4:8):4;
  const pickW=l=>{let t=l.reduce((a,x)=>a+x[1],0),r=Math.random()*t;for(const x of l){r-=x[1];if(r<=0)return x[0]}return l[0][0]};
  if(modal){const nb=S.mode==='dorian'?[5,10,2]:[10,5,2];const n=nb[Math.floor(Math.random()*nb.length)];return[{deg:'1',q:'auto',bars:2},{deg:DN[n],q:'auto',bars:2}]}
  const T=MK[S.mode==='minor'?'minor':'major'];const borrow=['pop','rock','metal','ballad','dance'].includes(styleFamily());
  for(let tries=0;tries<60;tries++){const offs=[Math.random()<.2&&S.mode==='major'&&S.genre!=='jazz'?9:0];
    while(offs.length<want){let l=(T[offs[offs.length-1]]||T[0]).slice();if(borrow&&S.mode==='major'&&offs[offs.length-1]===0)l.push([10,1.2],[8,.8]);if(borrow&&S.mode==='major'&&offs[offs.length-1]===5)l.push([5,1]);offs.push(pickW(l))}
    const back=(T[offs[offs.length-1]]||[]).some(x=>x[0]===offs[0]);let rep=false;for(let i=1;i<offs.length;i++)if(offs[i]===offs[i-1]&&!(offs[i]===5&&S.mode==='major'&&borrow))rep=true;
    if(!back||new Set(offs).size<Math.min(3,want)||rep)continue;
    const out=offs.map((o,i)=>{const c={deg:DN[o],q:'auto',bars:1};if(i>0&&o===5&&offs[i-1]===5&&S.mode==='major')c.q='min';return c});
    if((styleFamily()==='jazz'||styleFamily()==='bossa'||styleFamily()==='neosoul')&&Math.random()<.6){for(let i=1;i<out.length;i++){const tgt=offs[i];if(tgt!==0&&tgt!==7&&Math.random()<.4&&DEGV[out[i-1].deg]!==mod(tgt+7)){out[i-1]={deg:DN[mod(tgt+7)],q:'7',bars:1};break}}}
    return out}
  return parseProg(PROGS[g.progs[0]][2])}

/* ---------------- UI ---------------- */
function fillSel(id,pairs,val){const s=$(id);if(!s)return;s.replaceChildren();pairs.forEach(([v,t])=>s.append(new Option(t,v)));if(val!=null)s.value=String(val)}
function chordLabel(ch){return ch.name}
function scaleHint(ch){const k=R[S.key],g=styleFamily(),mode=S.mode,inKey=pcsOf(ch.r,ch.q).every(p=>MODES[mode].steps.map(x=>mod(S.key+x)).includes(p));
  const tones=C.CHORDS[ch.q].filter(d=>['3','♭3','7','♭7'].includes(d)).map(d=>`${d} (${R[mod(ch.r+C.DEG[d])]})`);
  let scale;if(g==='blues')scale=`${k} minor pentatonic + ♭5 (the blues scale); add the major 3 (${R[mod(S.key+4)]}) over the 1`;
  else if(['jazz','bossa','neosoul','lofi'].includes(g)){const map={M:'major scale',D:'Mixolydian',m:'Dorian',o:'Locrian',s:'Mixolydian','5':'major pentatonic','+':'whole tone'};let nm=map[famOf(ch.q)];if(famOf(ch.q)==='M'&&mod(ch.off)===5)nm='Lydian';if(famOf(ch.q)==='m'&&ch.off===9&&mode==='major')nm='Aeolian';if(famOf(ch.q)==='m'&&ch.off===4&&mode==='major')nm='Phrygian';scale=`${R[ch.r]} ${nm} over this chord`}
  else if(mode==='major'||mode==='mixolydian')scale=`${k} major pentatonic (1 2 3 5 6)${mode==='mixolydian'?', or Mixolydian with its ♭7':', or the full major scale'}`;
  else scale=`${k} minor pentatonic (1 ♭3 4 5 ♭7)${mode==='dorian'?', or Dorian with its natural 6':', or natural minor'}`;
  return{scale,target:tones.length?'Aim for '+tones.join(' and '):'',borrowed:!inKey&&!['blues','jazz'].includes(g)}}
function renderNow(ci){const box=$('btNow');if(!box)return;TL=TL||timeline();const ch=TL.chords[ci!=null?ci:Math.min(S.sel,TL.chords.length-1)];if(!ch){box.replaceChildren(el('p','micro','Add a chord to start.'));return}
  const next=TL.chords[(ch.i+1)%TL.chords.length];box.replaceChildren();const left=el('div','btNowMain');
  left.append(el('span','eyebrow',P.playing?'Playing now':'Selected chord'),el('div','btBig',ch.name),el('div','btDeg',`degree ${ch.deg} in ${R[S.key]} ${S.mode} · ${C.CHORDS[ch.q].join(' ')}`));
  const h=scaleHint(ch);const p=el('p','btHint');p.append(el('b','','Solo with: '),document.createTextNode(h.scale+'.'));left.append(p);
  if(h.target){const t=el('p','btHint');t.append(el('b','','Target: '),document.createTextNode(h.target+'.'));left.append(t)}
  if(h.borrowed){left.append(el('p','btHint warnTxt','This chord is borrowed from outside the key: lean on its own notes ('+pcsOf(ch.r,ch.q).map(x=>R[x]).join(' ')+').'))}
  left.append(el('p','btNext',`Next: ${next.name} (${next.deg})`));
  const gb=el('div','btGrip');if(W.glChordWrap)gb.append(W.glChordWrap(ch.grip));gb.append(el('small','',ch.gripLabel||''));
  box.append(left,gb)}
function renderChart(){TL=timeline();const box=$('btChart');box.replaceChildren();const m=M(),nb=Math.ceil(TL.bars);
  for(let b=0;b<nb;b++){const cell=el('button','btBar');cell.type='button';cell.dataset.bar=b;const s0=b*m.steps,s1=s0+m.steps;
    const inBar=TL.chords.filter(c=>c.start<s1&&c.start+c.steps>s0);
    inBar.forEach(c=>{const starts=c.start>=s0;const it=el('span','btCh'+(starts?'':' cont')+(c.i===S.sel&&starts?' sel':''));it.append(el('b','',starts?c.name:'%'),el('small','',starts?c.deg:''));it.style.flex=String(Math.min(c.start+c.steps,s1)-Math.max(c.start,s0));cell.append(it)});
    if(inBar.some(c=>c.i===S.sel))cell.classList.add('selBar');
    cell.addEventListener('click',()=>{const first=inBar.find(c=>c.start>=s0)||inBar[0];if(first){S.sel=first.i;renderChart();renderEditor();if(!P.playing)renderNow()}});box.append(cell)}
  $('btLen').textContent=`${+TL.bars.toFixed(2)} bar${TL.bars===1?'':'s'} · ${fmtTime(TL.total*stepDur())} per loop`;
  const ps=$('btProg');if(ps)ps.value=S.progId in PROGS?S.progId:'custom'}
const fmtTime=s=>{s=Math.round(s);return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
function renderEditor(){const box=$('btEdit');box.replaceChildren();const c=S.prog[S.sel];if(!c){box.append(el('p','micro','No chords yet. Press + Add chord.'));return}
  const head=el('div','btEditHead');head.append(el('b','',`Chord ${S.sel+1} of ${S.prog.length}`));box.append(head);const grid=el('div','fields3');
  const mk=(lab,id,opts,val,fn)=>{const l=el('label','field');l.append(el('span','',lab));const s=el('select');s.id=id;opts.forEach(([v,t])=>s.append(new Option(t,v)));s.value=String(val);s.addEventListener('change',()=>{fn(s.value);S.progId='custom';commit()});l.append(s);grid.append(l)};
  mk('Degree','btEdDeg',DN.map((d,i)=>[d,`${d} · ${R[mod(S.key+i)]}`]),c.deg,v=>c.deg=v);
  const auto=autoQ(degOff(c.deg));mk('Chord type','btEdQ',[['auto',`Auto (${C.chordName(mod(S.key+degOff(c.deg)),auto)})`],...Object.keys(C.LABELS).filter(q=>q!=='custom').map(q=>[q,C.LABELS[q]])],c.q,v=>c.q=v);
  mk('Length','btEdLen',[['0.25','¼ bar'],['0.5','½ bar'],['1','1 bar'],['2','2 bars'],['3','3 bars'],['4','4 bars']],c.bars,v=>c.bars=+v);box.append(grid);
  const row=el('div','buttonRow');const b=(t,fn,cls='')=>{const x=el('button','btn '+cls,t);x.type='button';x.addEventListener('click',fn);row.append(x)};
  b('◀',()=>{if(S.sel>0){[S.prog[S.sel-1],S.prog[S.sel]]=[S.prog[S.sel],S.prog[S.sel-1]];S.sel--;S.progId='custom';commit()}});
  b('▶',()=>{if(S.sel<S.prog.length-1){[S.prog[S.sel+1],S.prog[S.sel]]=[S.prog[S.sel],S.prog[S.sel+1]];S.sel++;S.progId='custom';commit()}});
  b('Duplicate',()=>{S.prog.splice(S.sel+1,0,{...c});S.sel++;S.progId='custom';commit()});
  b('▶ Hear',async()=>{try{await C.prepareAudio()}catch(e){return}const ch=timeline().chords[S.sel];C.strum(ch.grip,C.getAudioCtx().currentTime+.03,1.2,.24)});
  b('Remove',()=>{if(S.prog.length<=1)return;S.prog.splice(S.sel,1);S.sel=Math.max(0,S.sel-1);S.progId='custom';commit()},'ghost');box.append(row)}
function renderParts(){const box=$('btParts');box.replaceChildren();
  const card=(key,title,styles,tones,extra)=>{const p=S.parts[key],c=el('div','btPart'+(p.on?'':' off'));const head=el('label','btPartHead');const cb=el('input');cb.type='checkbox';cb.checked=p.on;cb.id='btOn_'+key;cb.setAttribute('aria-label',title+' on');
    cb.addEventListener('change',()=>{p.on=cb.checked;c.classList.toggle('off',!p.on);if(key==='bass')TL=timeline();refreshLevels();save()});head.append(cb,el('b','',title));c.append(head);
    const sel=(lab,id,obj,val,fn,adv)=>{const l=el('label','field'+(adv?' adv':''));l.append(el('span','',lab));const s=el('select');s.id=id;Object.entries(obj).forEach(([v,t])=>s.append(new Option(typeof t==='string'?t:t.label,v)));s.value=val;s.addEventListener('change',()=>{fn(s.value);refreshLevels();save();if(key==='gtr'||key==='keys'){TL=timeline();renderNow()}});l.append(s);c.append(l)};
    sel('Pattern','btSt_'+key,styles,p.style,v=>p.style=v);sel(key==='drums'?'Kit':'Sound','btTo_'+key,tones,key==='drums'?p.kit:p.tone,v=>{if(key==='drums')p.kit=v;else p.tone=v});if(extra)extra(c,sel,p);
    const vl=el('label','field adv');vl.append(el('span','','Volume'));const r=el('input');r.type='range';r.min=0;r.max=1.2;r.step=.05;r.value=p.vol;r.id='btVol_'+key;r.addEventListener('input',()=>{p.vol=+r.value;refreshLevels();save()});vl.append(r);c.append(vl);box.append(c)};
  card('drums','Drums',DRUMS,Object.fromEntries(Object.entries(KITS).map(([k,v])=>[k,v.label])));
  card('bass','Bass',BASS,BTONES);
  card('gtr','Guitar',GTR,GTONES,(c,sel,p)=>sel('Voicings','btLvl_gtr',LEVELS,p.level,v=>p.level=v));
  card('keys','Keys',KEYS,KTONES);
  box.append(el('p','micro btPartsNote','Turn a part off to play it yourself: switch the guitar off and you are the guitarist. Natural studio feel varies timing, dynamics and articulation like real players. Recorded sounds: GeneralUser GS by S. Christian Collins, MusyngKite by Gleitz (CC BY-SA 3.0) and tonejs-instruments (MIT).'))}
function syncTempo(){$('btTempo').value=S.bpm;$('btTempoVal').textContent=S.bpm+(M().beat===6?' BPM (dotted quarter)':' BPM');renderChartLen();W.GuitarLabBackingLibrary?.renderLauncher();}
function renderChartLen(){if($('btLen'))$('btLen').textContent=`${+TL.bars.toFixed(2)} bar${TL.bars===1?'':'s'} · ${fmtTime(TL.total*stepDur())} per loop`}
function renderBeats(){const b=$('btBeats');b.replaceChildren();for(let i=0;i<M().beats;i++)b.append(el('i'))}
function renderSetup(){const g=G();$('btGenre').value=S.genre;$('btGenreDesc').textContent=g.desc;$('btKey').value=S.key;$('btMode').value=S.mode;$('btColour').value=S.colour;$('btMeter').value=S.meter;$('btFeel').value=S.feel;
  const ps=$('btProg');ps.replaceChildren();const og1=document.createElement('optgroup');og1.label='For '+g.label;g.progs.forEach(id=>og1.append(new Option(PROGS[id][0],id)));ps.append(og1);
  const og2=document.createElement('optgroup');og2.label='All progressions';Object.entries(PROGS).filter(([id])=>!g.progs.includes(id)).forEach(([id,p])=>og2.append(new Option(p[0],id)));ps.append(og2);ps.append(new Option('Custom (edited)','custom'));ps.value=S.progId in PROGS?S.progId:'custom';
  $('btSwing').value=S.swing;$('btSwingVal').textContent=S.swing?S.swing+'%':'straight';$('btReverb').value=S.reverb;$('btFills').value=S.fills;$('btCountIn').checked=S.countIn;$('btClick').checked=S.click;
  $('btTrain').checked=S.trainer.on;$('btTrainStep').value=S.trainer.step;$('btTrainEvery').value=S.trainer.every;$('btTrainMax').value=S.trainer.max;syncTempo();renderBeats();renderTracks()}
function commit(){TL=timeline();save();renderChart();renderEditor();if(!P.playing)renderNow()}
function renderAll(){renderSetup();renderParts();commit();W.GuitarLabBackingLibrary?.renderLauncher();}
function renderTracks(){const s=$('btTracks');if(!s)return;let t={};try{t=JSON.parse(localStorage.getItem(TRACKS)||'{}')}catch(e){}s.replaceChildren(new Option(Object.keys(t).length?'Load a saved track…':'No saved tracks yet',''));Object.keys(t).sort().forEach(n=>s.append(new Option(n,n)))}
function snapshot(){const o=JSON.parse(JSON.stringify(S));delete o.sel;return o}
function restore(o){if(!o)return;const was=P.playing;if(was)stop();Object.assign(S,JSON.parse(JSON.stringify(o)));S.sel=0;normaliseState();renderAll();if(was)play()}
/* tap tempo */
let taps=[];function tap(){const now=performance.now();taps=taps.filter(x=>now-x<2500);taps.push(now);if(taps.length>=2){const iv=(taps[taps.length-1]-taps[0])/(taps.length-1);S.bpm=Math.max(40,Math.min(400,Math.round(60000/iv)));syncTempo();save()}}

function init(){if(!$('btPlay'))return;
  if(LIB){const list=$('btGenre');list.replaceChildren();for(const [family,label]of LIB.FAMILIES){const group=document.createElement('optgroup');group.label=label;for(const row of LIB.GROOVES.filter(g=>g.family===family))group.append(new Option(row.name,row.id));list.append(group);}}else fillSel('btGenre',Object.entries(GENRES).map(([k,g])=>[k,g.label]));fillSel('btKey',R.map((n,i)=>[i,n]));fillSel('btMode',Object.entries(MODES).map(([k,m])=>[k,m.label]));
  fillSel('btColour',Object.entries(COLOURS));fillSel('btMeter',Object.entries(METERS).map(([k,m])=>[k,m.label]));
  $('btPlay').addEventListener('click',()=>P.playing?stop():play());
  $('btTempo').addEventListener('input',e=>{S.bpm=Math.max(40,Math.min(400,+e.target.value||100));syncTempo();save()});$('btTap').addEventListener('click',tap);
  $('btGenre').addEventListener('change',e=>{applyGenre(e.target.value,{keepProg:S.progId==='custom'});renderAll()});
  $('btKey').addEventListener('change',e=>{S.key=+e.target.value;commit()});$('btMode').addEventListener('change',e=>{S.mode=e.target.value;commit()});
  $('btProg').addEventListener('change',e=>{if(e.target.value!=='custom'){loadPreset(e.target.value);$('btMode').value=S.mode;commit()}});
  $('btNew').addEventListener('click',()=>{S.prog=generate();S.progId='custom';S.sel=0;commit();$('btStatus').textContent='New progression: '+S.prog.map(c=>c.deg).join(' – ')});
  $('btColour').addEventListener('change',e=>{S.colour=e.target.value;commit()});
  $('btMeter').addEventListener('change',e=>{S.meter=e.target.value;renderBeats();syncTempo();commit()});
  $('btFeel').addEventListener('change',e=>{S.feel=PERFORMANCES[e.target.value]?e.target.value:'studio';refreshLevels();save()});
  $('btSwing').addEventListener('input',e=>{S.swing=+e.target.value;$('btSwingVal').textContent=S.swing?S.swing+'%':'straight';save()});
  $('btReverb').addEventListener('input',e=>{S.reverb=+e.target.value;refreshLevels();save()});$('btFills').addEventListener('change',e=>{S.fills=e.target.value;save()});
  $('btCountIn').addEventListener('change',e=>{S.countIn=e.target.checked;save()});$('btClick').addEventListener('change',e=>{S.click=e.target.checked;save()});
  $('btTrain').addEventListener('change',e=>{S.trainer.on=e.target.checked;if(S.trainer.on&&S.trainer.max<=S.bpm){S.trainer.max=Math.min(400,S.bpm+30);$('btTrainMax').value=S.trainer.max}save()});
  [['btTrainStep','step'],['btTrainEvery','every'],['btTrainMax','max']].forEach(([id,k])=>$(id).addEventListener('change',e=>{const n=+e.target.value;S.trainer[k]=k==='max'?Math.max(40,Math.min(400,n||160)):n;e.target.value=S.trainer[k];save()}));
  $('btAdd').addEventListener('click',()=>{const last=S.prog[S.prog.length-1];S.prog.push({deg:last?'5':'1',q:'auto',bars:1});S.sel=S.prog.length-1;S.progId='custom';commit()});
  $('btClear').addEventListener('click',()=>{S.prog=[{deg:'1',q:'auto',bars:1}];S.sel=0;S.progId='custom';commit()});
  $('btExport').addEventListener('click',exportWav);
  $('btSave').addEventListener('click',()=>{const n=$('btSaveName').value.trim()||`${G().label} in ${R[S.key]} ${S.mode}`;let t={};try{t=JSON.parse(localStorage.getItem(TRACKS)||'{}')}catch(e){}t[n]=snapshot();try{localStorage.setItem(TRACKS,JSON.stringify(t))}catch(e){}$('btSaveName').value='';renderTracks();$('btTracks').value=n;$('btStatus').textContent='Saved "'+n+'".'});
  $('btTracks').addEventListener('change',e=>{const n=e.target.value;if(!n)return;let t={};try{t=JSON.parse(localStorage.getItem(TRACKS)||'{}')}catch(x){}restore(t[n]);$('btTracks').value=n;$('btStatus').textContent='Loaded "'+n+'".'});
  let delArm=0;$('btDelete').addEventListener('click',()=>{const n=$('btTracks').value;if(!n)return;if(Date.now()-delArm>3000){delArm=Date.now();$('btStatus').textContent='Press Delete again to remove "'+n+'".';return}let t={};try{t=JSON.parse(localStorage.getItem(TRACKS)||'{}')}catch(e){}delete t[n];try{localStorage.setItem(TRACKS,JSON.stringify(t))}catch(e){}renderTracks();$('btStatus').textContent='Deleted "'+n+'".'});
  // from the Chord jam: turn what you played into a track
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#jamToBacking');if(!b)return;const J=W.GuitarLabJam;if(!J||!J.S.hist.length){const f=$('jamFlash');if(f){f.textContent='Play a few chords first.';f.classList.add('on');setTimeout(()=>f.classList.remove('on'),2000)}return}
    const K=J.S.key;S.key=K.t;S.mode=K.mode==='minor'?'minor':'major';S.prog=J.S.hist.slice(-8).map(c=>({deg:DN[mod(c.r-K.t)],q:c.q,bars:1}));S.progId='custom';S.sel=0;renderAll();document.querySelector('#lab nav button[data-tab="backing"]')?.click();W.scrollTo({top:0,behavior:'smooth'})});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&P.playing&&!S.keepPlaying)stop()});
  const navOff=()=>{const n=document.querySelector('#lab nav');if(!n)return;const r=n.getBoundingClientRect(),cs=getComputedStyle(n),top=cs.position==='sticky'&&r.width>innerWidth*.6;document.documentElement.style.setProperty('--glNavH',top?Math.round(r.height)+'px':'0px');$('lab').classList.toggle('navTop',top)};
  navOff();addEventListener('resize',navOff);
  const pre=()=>{if(BAND.ready)return;const OC=W.OfflineAudioContext||W.webkitOfflineAudioContext;if(!OC)return;try{loadBand(new OC(1,1,44100)).then(ok=>{if(!ok)BAND.ready=null})}catch(e){BAND.ready=null}};
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#lab nav button[data-tab="backing"],[data-go="backing"]');if(b)setTimeout(pre,150)});if(document.querySelector('#backing.active'))setTimeout(pre,600);
  if(!GENRES[S.genre])applyGenre('pop');renderAll()}
init();
  W.GuitarLabBacking={loadProgression:(items,key,bpm=90,mode='major')=>{if(!Array.isArray(items)||!items.length)return false;stop();S.key=mod(Number(key));S.mode=MODES[mode]?mode:'major';S.bpm=Math.max(40,Math.min(400,Number(bpm)||90));S.meter='4/4';S.prog=items.filter(c=>C.CHORDS[c.q]).map(c=>({deg:DN[mod(c.r-S.key)],q:c.q,bars:Math.max(.25,Math.min(4,Number(c.duration)/4||1))}));S.progId='custom';S.sel=0;commit();return true;},S,P,GENRES,PROGS,DRUMS,BASS,GTR,KEYS,KITS,METERS,parseProg,patterns:()=>({drums:drumPat(),bass:bassPat(),gtr:gtrPat(),keys:keysPat()}),previewGroove,stopPreview,PREVIEW,loadGroove,disposeEngine,BAND,loadBand,KITMAP,FEEL,PERFORMANCES,keyVoicing,_keyNote:keyNote,_bassNote:bassNote,_gNote:gNote,timeline:()=>(TL=timeline()),play,stop,applyGenre:(id,o)=>{applyGenre(id,o);renderAll()},loadPreset:id=>{loadPreset(id);renderAll()},generate,scheduleStep,engine,exportWav,wav,autoQ,renderAll,stepDur};
})();
