((w,make)=>{const data=make();if(typeof module==='object'&&module.exports)module.exports=data;if(w)w.GuitarLabBackingLibraryData=data;})(typeof window==='object'?window:null,()=>{
 'use strict';
 const FAMILIES=[['pop','Pop & songwriter'],['rock','Rock & alternative'],['blues','Blues & shuffle'],['soul','Funk, soul & gospel'],['rnb','R&B & hip hop'],['reggae','Reggae, ska & dub'],['jazz','Jazz & swing'],['latin','Latin & Brazilian'],['roots','Country, folk & roots'],['electronic','Dance & electronic'],['ambient','Ambient & practice']];
 const line=(n,hits,token='x')=>{const a=Array(n).fill('.');for(const h of hits){const [i,c]=Array.isArray(h)?h:[h,token];if(i<0||i>=n)throw Error('Pattern outside bar');a[i]=c;}return a.join('');};
 const D=(label,voices,n=16,meter='4/4')=>({label,[meter]:Object.fromEntries(Object.entries(voices).map(([k,v])=>[k,line(n,v,['k','s','r','c'].includes(k)?'X':'x')]))});
 const DRUMS={
  lib_acoustic:D('Acoustic pop · cross-stick',{k:[0,8,[14,'o']],r:[4,12],sh:[0,2,4,6,8,10,12,14]}),
  lib_pop16:D('Bright pop · sixteenths',{k:[0,6,8,14],s:[4,12],h:[0,[1,'g'],2,[3,'g'],4,[5,'g'],6,[7,'g'],8,[9,'g'],10,[11,'g'],12,[13,'g'],14,[15,'g']]}),
  lib_indie:D('Indie · open eighths',{k:[0,8,10],s:[4,12],h:[0,2,4,6,8,10,12],oh:[14]}),
  lib_sparse:D('Sparse half-time · rim',{k:[0,10],r:[8],h:[0,4,8,12]}),
  lib_ballad:D('Big half-time backbeat',{k:[0,6,14],s:[8],h:[0,2,4,6,8,10,12,14]}),
  lib_punk:D('Punk · fast eighths',{k:[0,2,8,10],s:[4,12],h:[0,2,4,6,8,10,12,14]}),
  lib_grunge:D('Heavy half-time',{k:[0,3,10,14],s:[8],ri:[0,2,4,6,8,10,12,14]}),
  lib_postpunk:D('Post-punk · tom pulse',{k:[0,8],s:[4,12],t1:[2,6,10,14],h:[0,4,8,12]}),
  lib_surf:D('Surf · driving ride',{k:[0,6,8,10],s:[4,12,[15,'g']],ri:[0,2,4,6,8,10,12,14]}),
  lib_straightblues:D('Straight blues · ride pocket',{k:[0,8],s:[4,12],ri:[0,2,4,6,8,10,12,14],ph:[4,12]}),
  lib_slow128:D('Slow blues · triplet pulse',{k:[0,12],s:[6,18],ri:[0,[4,'o'],6,[10,'o'],12,[16,'o'],18,[22,'o']]},24,'12/8'),
  lib_jump:D('Jump blues · light shuffle',{k:[0,[8,'o']],r:[4,12],ri:[0,4,[6,'o'],8,12,[14,'o']],ph:[4,12]}),
  lib_deepfunk:D('Deep funk · two-bar pocket',{k:[0,7,10,16,22,26,30],s:[4,12,20,28,[11,'g'],[23,'g'],[31,'g']],h:Array.from({length:16},(_,i)=>i*2)},32),
  lib_funk16:D('Dry sixteenth funk',{k:[0,6,10,13],s:[4,12,[7,'g'],[9,'g'],[15,'g']],h:Array.from({length:16},(_,i)=>[i,i%2?'g':'x'])}),
  lib_soul:D('Soul · tambourine backbeat',{k:[0,6,8],s:[4,12],h:[0,2,4,6,8,10,12,14],tb:[4,12]}),
  lib_gospel:D('Gospel · lifted backbeat',{k:[0,6,8,11],s:[4,12,[15,'g']],h:[0,2,4,6,8,10,12],oh:[14],tb:[0,4,8,12]}),
  lib_rnb:D('R&B · syncopated rim',{k:[0,7,10],r:[4,12],h:[0,2,[3,'g'],6,8,10,[11,'g'],14]}),
  lib_trap:D('Trap · half-time hats',{k:[0,6,11,14],c:[8],h:[0,2,4,6,8,10,12,14,[15,'g']],s:[[7,'g']]}),
  lib_trip:D('Trip-hop · broken backbeat',{k:[0,9,14],s:[4,12],h:[0,[3,'o'],6,8,[11,'o'],14]}),
  lib_rockers:D('Reggae · rockers',{k:[0,8],r:[8],h:[0,2,4,[6,'o'],8,10,12,[14,'o']]}),
  lib_steppers:D('Reggae · steppers',{k:[0,4,8,12],r:[8],h:[0,2,4,6,8,10,12,14]}),
  lib_ska:D('Ska · brisk backbeat',{k:[0,8],s:[4,12],h:[0,2,4,6,8,10,12,14]}),
  lib_rocksteady:D('Rocksteady · rim & space',{k:[0,8],r:[4,12],h:[0,2,4,6,8,10,12,14]}),
  lib_dub:D('Dub · sparse one drop',{k:[8],r:[8],h:[2,6,10,14]}),
  lib_jazzballad:D('Jazz ballad · soft sticks',{k:[[0,'g']],r:[[4,'o'],[12,'o']],ri:[[0,'o'],[4,'o'],[6,'g'],[8,'o'],[12,'o'],[14,'g']],ph:[4,12]}),
  lib_jazzwaltz:D('Jazz waltz · ride in three',{k:[[0,'g']],ri:[0,4,[6,'o'],8,[10,'o']],ph:[4,8],s:[[11,'g']]},12,'3/4'),
  lib_modal:D('Modal jazz · straight ride',{k:[[0,'o'],[10,'g']],s:[[4,'g'],[12,'o']],ri:[0,2,4,6,8,10,12,14],ph:[4,12]}),
  lib_bossa:D('Bossa · two-bar cross-stick',{k:[0,[6,'o'],8,[14,'o'],16,[22,'o'],24,[30,'o']],r:[0,6,10,16,22],sh:Array.from({length:16},(_,i)=>[i*2,'o'])},32),
  lib_samba:D('Samba · drum-kit adaptation',{k:[0,[3,'o'],4,[7,'o'],8,[11,'o'],12,[15,'o']],r:[0,3,6,10,13],h:Array.from({length:16},(_,i)=>[i,i%2?'o':'x']),ph:[4,12]}),
  lib_chacha:D('Cha-cha · bell & cross-stick',{k:[[0,'o'],[8,'o']],r:[4,12],bell:[0,2,4,6,8,10,12,14],sh:[0,4,8,12]}),
  lib_bolero:D('Bolero · slow cross-stick',{k:[[0,'o'],[8,'o']],r:[4,12],sh:[0,2,4,6,8,10,12,14]}),
  lib_clave:D('Son clave · 3–2 kit study',{k:[[0,'o'],[8,'o'],[16,'o'],[24,'o']],r:[0,6,12,20,24],bell:[0,4,8,12,16,20,24,28],sh:Array.from({length:16},(_,i)=>[i*2,'o'])},32),
  lib_tresillo:D('Tresillo · 3–3–2 accents',{k:[0,6,12],r:[4,12],sh:[0,2,4,6,8,10,12,14]}),
  lib_cumbia:D('Cumbia · kit & shaker',{k:[0,4,8,12],r:[4,12],sh:[0,2,4,6,8,10,12,14],bell:[0,6,8,14]}),
  lib_dembow:D('Dembow · dance groove',{k:[0,8],s:[4,7,12,15],h:[0,2,4,6,8,10,12,14]}),
  lib_afro68:D('Afro 6/8 · bell cycle',{k:[0,6],r:[3,9],bell:[0,2,4,5,7,9,11],sh:[0,1,2,3,4,5,6,7,8,9,10,11]},12,'6/8'),
  lib_roots:D('Roots · dry boom-chick',{k:[0,8],r:[4,12],h:[[2,'o'],[6,'o'],[10,'o'],[14,'o']]}),
  lib_train:D('Train · controlled ghost notes',{k:[0,8],s:[[0,'o'],[2,'g'],4,[6,'g'],[8,'o'],[10,'g'],12,[14,'g']]}),
  lib_twostep:D('Country two-step',{k:[0,8],s:[4,12],h:[0,2,4,6,8,10,12,14]}),
  lib_folkwaltz:D('Folk waltz · cross-stick',{k:[0],r:[4,8],sh:[[0,'o'],[2,'o'],[4,'o'],[6,'o'],[8,'o'],[10,'o']]},12,'3/4'),
  lib_disco:D('Disco · live four-on-floor',{k:[0,4,8,12],s:[4,12],oh:[2,6,10,14],sh:Array.from({length:16},(_,i)=>[i,'g'])}),
  lib_deephouse:D('Deep house · syncopated kick',{k:[0,4,8,12],c:[4,12],oh:[2,6,10,14],h:[[3,'g'],[7,'g'],[11,'g'],[15,'g']]}),
  lib_synthwave:D('Synthwave · gated backbeat',{k:[0,6,8,14],s:[4,12],h:[0,2,4,6,8,10,12,14]}),
  lib_techno:D('Techno · four-on-floor',{k:[0,4,8,12],c:[4,12],h:[0,2,4,6,8,10,12,14],oh:[6,14]}),
  lib_dnb:D('Drum & bass · two-step',{k:[0,10],s:[4,12],h:[0,2,4,6,8,10,12,14],s2:[]}),
  lib_garage:D('Garage · shuffled break',{k:[0,7,10],c:[4,12],h:[2,6,10,14,[15,'g']]}),
  lib_breakbeat:D('Breakbeat · syncopated kick',{k:[0,3,10,14],s:[4,12,[7,'g'],[15,'g']],h:[0,2,4,6,8,10,12,14]}),
  lib_ambient:D('Minimal pulse',{k:[[0,'o']],r:[[8,'g']],h:[[0,'g'],[8,'g']]}),
  lib_silent:D('No drum events',{})
 };
 delete DRUMS.lib_dnb['4/4'].s2;
 const BASS={
  lib_pop:{label:'Pop · syncopated eighths','4/4':'R---R-5-R-R---A-'},
  lib_soul:{label:'Soul · melodic two-bar','4/4':'R--5--3-R---5-A-R---O-5-R--3--A-'},
  lib_rnb:{label:'R&B · syncopated sustain','4/4':'R------.R--5--A-'},
  lib_trap:{label:'808 · half-time roots','4/4':'R---------.R----'},
  lib_ska:{label:'Ska · root-fifth walk','4/4':'R---3---5---A---'},
  lib_dub:{label:'Dub · spacious roots','4/4':'R-------..5-R---'},
  lib_rocksteady:{label:'Rocksteady · melodic pocket','4/4':'R---5-R---3---A-'},
  lib_tumbao:{label:'Latin · anticipated root-fifth','4/4':'..R---5---R---5-'},
  lib_samba:{label:'Samba · root-fifth pulse','4/4':'R--R5--5R--R5--5'},
  lib_tresillo:{label:'Tresillo · 3–3–2 bass','4/4':'R-----5-----O---'},
  lib_afro68:{label:'6/8 · root-fifth cycle','6/8':'R---5-R---5-'},
  lib_dance:{label:'Dance · offbeat octave','4/4':'..R-..O-..R-..O-'},
  lib_halftime:{label:'Half-time · roots & fifths','4/4':'R-------5-------'},
  lib_silent:{label:'No bass events','4/4':'................','3/4':'............','6/8':'............','12/8':'........................'}
 };
 const GTR={
  lib_backbeat:{label:'Soul · backbeat chops',type:'chop','4/4':'....C.......C...'},
  lib_skank:{label:'Reggae · offbeat skank',type:'chop','4/4':'..C...C...C...C.'},
  lib_doubleskank:{label:'Reggae · doubled offbeats',type:'chop','4/4':'..Cc..Cc..Cc..Cc'},
  lib_ska:{label:'Ska · short upstrokes',type:'chop','4/4':'..c...c...c...c.'},
  lib_pop16:{label:'Pop · syncopated sixteenths',type:'strum','4/4':'D..UD.U...U.D.dU'},
  lib_ballad:{label:'Ballad · spacious strum',type:'strum','4/4':'D.......D...U...'},
  lib_indie:{label:'Indie · open eighths',type:'strum','4/4':'D.u.d.u.D.u.d.U.'},
  lib_punk:{label:'Punk · driving downstrokes',type:'power','4/4':'A.P.P.P.A.P.P.P.'},
  lib_sparse:{label:'Sparse · two chord attacks',type:'comp','4/4':'L.......L.......'},
  lib_samba:{label:'Samba · syncopated fingers',type:'arp','4/4':['b...a...b...a...','..T..T.T..T..T.T']},
  lib_tresillo:{label:'Latin · 3–3–2 chops',type:'chop','4/4':'C.....C.....C...'},
  lib_comp68:{label:'6/8 · syncopated comp',type:'comp','6/8':'L...C.L...C.'},
  lib_folk:{label:'Folk · alternating thumb',type:'arp','4/4':'P.3.a.2.P.1.a.2.'},
  lib_silent:{label:'No guitar events',type:'chop','4/4':'................','3/4':'............','6/8':'............','12/8':'........................'}
 };
 const KEYS={lib_half:{label:'Half-time chord pulse','4/4':'L.......C.......'},lib_quarters:{label:'Quarter-note piano chords','4/4':'L...C...C...C...','3/4':'L...C...C...'},lib_tresillo:{label:'Tresillo chord accents','4/4':'L.....C.....C...'},lib_bubble:{label:'Reggae · sixteenth bubble','4/4':'.C.C.C.C.C.C.C.C'},lib_silent:{label:'No keyboard events','4/4':'................','3/4':'............','6/8':'............','12/8':'........................'}};
 const PROGRESSIONS={
  lp_pop:['1 – 5 – 4 – 4','major','1 5 4@2'],lp_acoustic:['1 – 5 – 6 – 4 (two bars each)','major','1@2 5@2 6@2 4@2'],
  lp_hope:['1 – 2 – 4 – 1','major','1 2 4 1'],lp_sus:['1(add9) – 4(add9)','major','1:add9@2 4:add9@2'],
  lp_dream:['1(maj7) – 4(maj7)','major','1:maj7@2 4:maj7@2'],lp_modalrock:['1 – ♭7 – 4','mixolydian','1@2 ♭7 4'],
  lp_dark:['Minor: 1 – ♭3 – ♭7 – 4','minor','1 ♭3 ♭7 4'],lp_punk:['1 – 5 – 6 – 4 power chords','major','1:5 5:5 6:5 4:5'],
  lp_surf:['Minor: 1 – 4 – 5(7)','minor','1@2 4 5:7'],lp_slowminor:['Minor blues: 1 – 4 – 1 – 5','minor','1:m7@4 4:m7@2 1:m7@2 5:7@2 1:m7@2'],
  lp_soul:['1(maj7) – 6(m7) – 2(m7) – 5(7)','major','1:maj7 6:m7 2:m7 5:7'],lp_gospel:['1 – 4 – 1 – 2(7) – 5 – 1','major','1 4 1 2:7 5 1'],
  lp_dorian:['Dorian: 1(m9) – 4(13)','dorian','1:m9@2 4:13@2'],lp_rnb:['4(maj9) – 3(m7) – 6(m9)','major','4:maj9 3:m7 6:m9@2'],
  lp_trap:['Minor: 1 – ♭6','minor','1@2 ♭6@2'],lp_ska:['1 – 4 – 5 – 1','major','1 4 5 1'],
  lp_dub:['Minor: 1 – ♭7','minor','1:min@2 ♭7:maj@2'],lp_jazzminor:['Minor iiø – V7♭9 – i','minor','2:m7b5@2 5:7b9@2 1:m9@4'],
  lp_rhythm:['Rhythm turnaround: 1 – 6(7) – 2 – 5','major','1:maj7 6:7 2:m7 5:7'],lp_jazzwaltz:['Jazz waltz: 2 – 5 – 1 – 6','major','2:m7 5:7 1:maj7 6:m7'],
  lp_latinminor:['Minor: 1 – 4 – ♭7 – ♭3 – 2 – 5','minor','1:m7 4:m7 ♭7:7 ♭3:maj7 2:m7b5 5:7b9'],
  lp_latinmajor:['1 – 6(7) – 2 – 5','major','1:maj7 6:7 2:m7 5:7'],lp_cumbia:['1 – 4 – 5 – 5','major','1 4 5@2'],
  lp_folk:['1 – 4 – 1 – 5 (two bars each)','major','1@2 4@2 1@2 5@2'],lp_americana:['1 – ♭7 – 4 – 1','mixolydian','1 ♭7 4 1'],
  lp_house:['Minor: 1(m7) – ♭7 – ♭6(maj7) – ♭7','minor','1:m7 ♭7:maj ♭6:maj7 ♭7:maj'],
  lp_synth:['Minor: 1 – ♭6 – ♭3 – ♭7','minor','1@2 ♭6@2 ♭3@2 ♭7@2'],lp_lift:['4 – 5 – 6 – 1','major','4 5 6 1'],
  lp_majorvamp:['Major: one-chord canvas','major','1:maj7@4'],lp_minorvamp:['Minor: one-chord canvas','minor','1:m7@4'],
  lp_mixovamp:['Mixolydian: dominant canvas','mixolydian','1:9@4'],lp_dorianvamp:['Dorian: minor-sixth colour','dorian','1:m6@4'],
  lp_pedal:['Open fifth drone','major','1:5@4'],lp_ambient:['1(maj9) – 4(maj9), long changes','major','1:maj9@4 4:maj9@4']
 };
 const GROOVES=[];
 const G=(id,name,family,base,description,settings={},progressions=null,tags='')=>GROOVES.push({id,name,family,base,description,settings,progressions,tags});
 // Pop & songwriter · 10
 G('pop','Bright pop','pop','pop','Straight eighths, an open strum and an easy four-chord foundation.');
 G('acoustic_pop','Acoustic afternoon','pop','pop','Cross-stick, warm steel strings and breathing room.',{bpm:96,drums:'lib_acoustic',gtr:'folk',bass:'lib_pop'},['lp_acoustic','lp_folk','p1'],'acoustic singer songwriter');
 G('pop_sixteenths','Radio sixteenths','pop','pop','A busier hat and syncopated strum for confident rhythm playing.',{bpm:108,su:16,drums:'lib_pop16',gtr:'lib_pop16',bass:'lib_pop'},['p2','p4','lp_hope']);
 G('indie_pop','Indie sunshine','pop','pop','Open eighths and bright guitar with a lifted backbeat.',{bpm:116,drums:'lib_indie',gtr:'lib_indie',tone:'bright'},['p5','lp_hope','p1']);
 G('synth_pop','Neon pop','pop','dance','Electronic drums, offbeat bass and sustained synth colour.',{bpm:112,drums:'lib_synthwave',bass:'offbeat',gtr:'lib_sparse',keysOn:true,keysTone:'pad'},['lp_lift','p2','lp_synth']);
 G('soft_pop','Soft-focus pop','pop','pop','Soft rim clicks, held piano and a restrained guitar pulse.',{bpm:82,drums:'lib_sparse',gtr:'lib_ballad',bass:'root',keysOn:true,keysTone:'piano'},['lp_sus','p6','lp_acoustic']);
 G('dream_pop','Dream-pop shimmer','pop','ballad','Long, open chords over a slow straight pulse.',{meter:'4/4',bpm:84,drums:'lib_ballad',gtr:'sustain',keysOn:true,keysTone:'pad',reverb:.34},['lp_dream','lp_sus','p4']);
 G('piano_pop','Piano-led pop','pop','pop','Piano chords lead while the guitar leaves space.',{bpm:98,drums:'lib_acoustic',gtrOn:false,keysOn:true,keys:'lib_quarters',keysTone:'piano'},['p1','p3','lp_hope']);
 G('ballad','Six-eight ballad','pop','ballad','A slow, swaying compound pulse with fingerpicked guitar.');
 G('halftime_pop','Half-time chorus','pop','pop','A broad snare on beat three under spacious chord attacks.',{bpm:128,drums:'lib_ballad',bass:'lib_halftime',gtr:'lib_ballad',keysOn:true},['p2','p4','lp_lift']);
 // Rock & alternative · 10
 G('rock','Driving rock','rock','rock','Crunchy eighths, picked bass and a firm backbeat.');
 G('classic_rock','Classic-rock highway','rock','rock','A straight ride-led pocket with ringing power chords.',{bpm:118,drums:'lib_straightblues',gtr:'powerHold'},['r1','r4','lp_modalrock']);
 G('indie_rock','Indie-rock motion','rock','rock','Clean, open guitar over a driving live kit.',{bpm:128,drums:'lib_indie',tone:'bright',gtr:'lib_indie',colour:'tri'},['lp_dark','r2','p5']);
 G('alt_rock','Alternative pocket','rock','rock','Syncopated kick, an open backbeat and short guitar attacks.',{bpm:104,drums:'lib_breakbeat',gtr:'power8'},['m1','lp_dark','r4']);
 G('grunge','Heavy half-time','rock','rock','A weighty snare on three and sustained distorted chords.',{bpm:112,drums:'lib_grunge',gtr:'powerHold',bass:'lib_halftime'},['m4','lp_dark','r3']);
 G('pop_punk','Pop-punk sprint','rock','rock','Fast eighth-note downstrokes and an energetic snare.',{bpm:168,drums:'lib_punk',gtr:'lib_punk'},['lp_punk','p1','r4']);
 G('post_punk','Post-punk pulse','rock','rock','Tom accents, picked bass and tight clean guitar.',{bpm:138,drums:'lib_postpunk',gtr:'lib_sparse',tone:'bright',bass:'eighths',colour:'tri'},['lp_dark','m4','r1']);
 G('surf','Minor-key surf','rock','rock','Brisk ride cymbal and bright guitar in a minor-key loop.',{bpm:152,drums:'lib_surf',tone:'bright',gtr:'strum8',colour:'tri',reverb:.3},['lp_surf','m2','m3']);
 G('metal','Galloping metal','rock','metal','Double kick and muted power-chord gallops.');
 G('doom','Slow heavy canvas','rock','metal','Slow, weighty drums with long power-chord space.',{bpm:68,drums:'lib_grunge',gtr:'powerHold',bass:'root'},['m4','mt1','lp_dark']);
 // Blues & shuffle · 8
 G('blues','Classic blues shuffle','blues','blues','Boogie bass, swung eighths and dominant-seventh rhythm.');
 G('slow_blues','After-hours 12/8','blues','blues','Slow triplet pulse with room to shape every phrase.',{meter:'12/8',bpm:54,drums:'lib_slow128',gtr:'boogie',bass:'boogie',swing:0},['b12q','b12','b8']);
 G('texas_shuffle','Roadhouse shuffle','blues','blues','A faster shuffle with a bright, pushing boogie figure.',{bpm:118,swing:68,tone:'bright',kit:'tight'},['b12q','b12','jb']);
 G('straight_blues','Straight-eighth blues','blues','blues','The blues form over a straight, steady drum pocket.',{bpm:98,swing:0,drums:'lib_straightblues',gtr:'fourToBar',bass:'rootfifth'},['b12','b8','b12q']);
 G('minor_blues','Minor-blues midnight','blues','blues','Minor-seventh harmony with slow cross-stick and warm guitar.',{bpm:68,drums:'lib_jazzballad',bass:'rootfifth',gtr:'charleston',tone:'warm',domAll:false},['lp_slowminor','bm12']);
 G('blues_rock','Blues-rock engine','blues','blues','A muscular straight beat and crunchy boogie rhythm.',{bpm:108,swing:0,kit:'rock',drums:'rock'},['b12q','r3','b8']);
 G('gospel_blues','Sunday shuffle','blues','blues','Rolling shuffle, melodic bass and organ comping.',{bpm:88,swing:64,keysOn:true,keys:'comp',keysTone:'organ',gtr:'fourToBar'},['b12','lp_gospel','b8']);
 G('jump_blues','Jump-blues bounce','blues','blues','Light ride, walking bass and short clean comping.',{bpm:148,drums:'lib_jump',bass:'walking',bassTone:'upright',gtr:'fourToBar',tone:'warm'},['b12q','jb','b8']);
 // Funk, soul & gospel · 10
 G('funk','Tight funk','soul','funk','Ghost notes, syncopated chops and octave bass.');
 G('motown','Vintage soul','soul','motown','Melodic bass, tambourine and clipped guitar on two and four.',{gtr:'lib_backbeat'});
 G('deep_funk','Deep-pocket funk','soul','funk','A two-bar kick conversation with restrained keyboard stabs.',{bpm:94,drums:'lib_deepfunk',bass:'funk',keysOn:true,keys:'stabs',keysTone:'ep'},['f1','f14','fm']);
 G('sixteenth_funk','Dry sixteenth pocket','soul','funk','Dry hats, snare ghosts and close, muted chord work.',{bpm:106,drums:'lib_funk16',kit:'tight',tone:'muted'},['fm','f1','f25']);
 G('soul_backbeat','Warm soul backbeat','soul','motown','Steady snare, warm piano and singing bass movement.',{bpm:92,drums:'lib_soul',bass:'lib_soul',keysOn:true,keysTone:'piano',gtr:'lib_backbeat'},['lp_soul','p3','n6251']);
 G('disco_funk','Disco-funk floor','soul','funk','Live four-on-floor drums with octave bass and guitar sixteenths.',{bpm:116,drums:'lib_disco',kit:'acoustic',bass:'octaves',gtr:'disco',domAll:false},['p2','d2','f14']);
 G('halftime_funk','Half-time funk','soul','funk','A spacious backbeat with busy, muted guitar detail.',{bpm:90,drums:'lib_ballad',bass:'neo',gtr:'funkChops'},['fm','f1','lp_dorian']);
 G('gospel','Gospel lift','soul','motown','Piano, organ colour and a lifted drum-kit pocket.',{bpm:108,drums:'lib_gospel',keysOn:true,keys:'lib_quarters',keysTone:'piano',gtr:'fourToBar',colour:'sev'},['lp_gospel','lp_soul','c1251']);
 G('soul_ballad','Soul ballad in six','soul','ballad','A slow 6/8 rhythm with warm organ and clean guitar.',{bpm:62,tone:'warm',keysOn:true,keysTone:'organ',colour:'sev'},['lp_soul','p3','p6']);
 G('memphis_soul','Dry southern soul','soul','motown','Dry snare, picked eighths and sparse organ stabs.',{bpm:100,drums:'lib_soul',kit:'tight',bass:'eighths',gtr:'lib_backbeat',keysOn:true,keys:'stabs',keysTone:'organ',reverb:.1},['c145','p3','r1']);
 // R&B & hip hop · 8
 G('neosoul','Neo-soul colours','rnb','neosoul','Laid-back sixteenths, rolled guitar and electric piano.');
 G('lofi','Lo-fi study room','rnb','lofi','Swung boom-bap, sub bass and sparse extended chords.');
 G('slow_jam','Late-night slow jam','rnb','neosoul','Soft rim clicks, long bass notes and lush electric piano.',{bpm:66,drums:'lib_rnb',bass:'lib_rnb',gtr:'lib_sparse',swing:18},['lp_rnb','n4321','nMin']);
 G('boom_bap','Classic boom-bap','rnb','lofi','A dry kick-snare pocket with piano and warm sampled bass.',{bpm:90,drums:'boombap',kit:'acoustic',bassTone:'finger',bass:'lib_rnb',keysTone:'piano',swing:24},['n2516','lp_soul','nMin']);
 G('trap','Half-time 808','rnb','lofi','Electronic clap, sixteenth hats and sustained 808 roots.',{bpm:140,drums:'lib_trap',kit:'electronic',bass:'lib_trap',gtrOn:false,keysTone:'pad',swing:0},['lp_trap','m1','m4']);
 G('halftime_rnb','R&B half-time glow','rnb','neosoul','A broad half-time groove with clean guitar and Rhodes.',{bpm:104,drums:'lib_ballad',bass:'lib_halftime',gtr:'neosoul',swing:12},['lp_rnb','nRoyal','n6251']);
 G('chillhop','Chillhop daylight','rnb','lofi','Gentle swing, finger bass and lightly syncopated clean chords.',{bpm:86,drums:'lib_rnb',kit:'tight',bassTone:'finger',bass:'neo',gtr:'lib_sparse',swing:32},['lp_soul','n4321','j1625']);
 G('trip_hop','Trip-hop shadows','rnb','lofi','A broken beat, deep bass and slowly moving minor harmony.',{bpm:74,drums:'lib_trip',bass:'sub',gtr:'sustain',keysTone:'pad',swing:10,reverb:.3},['lp_dark','m1','lp_dub']);
 // Reggae, ska & dub · 8
 G('reggae','Roots one drop','reggae','reggae','Kick and cross-stick on three, guitar on the offbeats.',{gtr:'lib_skank',keys:'lib_bubble',noCrash:true});
 G('reggae_rockers','Rockers foundation','reggae','reggae','Kick on one and three with melodic bass and offbeat chops.',{bpm:82,drums:'lib_rockers',gtr:'lib_skank',bass:'lib_rocksteady',bassTone:'finger',noCrash:true},['g14','lp_dub','p1']);
 G('reggae_steppers','Steppers drive','reggae','reggae','Four bass-drum pulses under a reggae rim and skank.',{bpm:88,drums:'lib_steppers',gtr:'lib_skank',bass:'reggae',noCrash:true},['g1b7','gm','g14']);
 G('ska','Ska upstroke','reggae','reggae','Fast offbeat guitar and a busy root-fifth bass line.',{bpm:148,drums:'lib_ska',gtr:'lib_ska',bass:'lib_ska',bassTone:'pick',swing:0,noCrash:true},['lp_ska','p3','c145']);
 G('rocksteady','Rocksteady sway','reggae','reggae','A slower backbeat, warm bass and short clean upstrokes.',{bpm:72,drums:'lib_rocksteady',gtr:'lib_skank',bass:'lib_rocksteady',bassTone:'finger',swing:0,noCrash:true},['p3','g14','lp_ska']);
 G('dub','Dub space','reggae','reggae','A sparse one drop, long bass and organ bubbles with room.',{bpm:70,drums:'lib_dub',gtrOn:false,bass:'lib_dub',keysOn:true,keys:'lib_bubble',reverb:.38,noCrash:true},['lp_dub','gm','g1b7']);
 G('reggae_pop','Sunlit reggae-pop','reggae','reggae','A light straight pocket with double offbeat chops.',{bpm:96,drums:'lib_rockers',gtr:'lib_doubleskank',bassTone:'finger',keysOn:true,keys:'lib_bubble',swing:0,noCrash:true},['p1','p4','g14']);
 G('reggae_soul','Soulful one drop','reggae','reggae','One drop with warm seventh chords and electric piano.',{bpm:78,gtr:'lib_skank',bass:'lib_rocksteady',bassTone:'finger',tone:'warm',keysOn:true,keysTone:'ep',keys:'stabs',colour:'sev',noCrash:true},['lp_soul','n14','nMin']);
 // Jazz & swing · 10
 G('jazz','Club swing','jazz','jazz','Ride cymbal, walking upright and four-to-the-bar guitar.',{kit:'acoustic',noCrash:true});
 G('medium_swing','Medium swing standards','jazz','jazz','A comfortable walking tempo and light piano comping.',{bpm:118,kit:'acoustic',gtrOn:false,keysOn:true,keys:'comp',keysTone:'piano',noCrash:true},['j251','lp_rhythm','jal']);
 G('fast_swing','Up-tempo swing','jazz','jazz','Fast ride and walking bass for clean changes and target tones.',{bpm:184,kit:'tight',gtr:'charleston',noCrash:true},['lp_rhythm','j1625d','j251']);
 G('jazz_ballad','Jazz ballad · soft sticks','jazz','jazz','Gentle ride, cross-stick and spacious warm comping.',{bpm:64,drums:'lib_jazzballad',kit:'acoustic',bass:'rootfifth',gtr:'lib_sparse',keysOn:true,noCrash:true},['j251','lp_jazzminor','lp_dream']);
 G('jazz_waltz','Jazz waltz','jazz','jazz','Walking upright and ride cymbal in three.',{meter:'3/4',bpm:138,drums:'lib_jazzwaltz',kit:'acoustic',noCrash:true},['lp_jazzwaltz','j251','lp_rhythm']);
 G('modal_jazz','Dorian modal canvas','jazz','jazz','Straight ride and open minor harmony for modal phrasing.',{bpm:112,drums:'lib_modal',kit:'acoustic',swing:0,gtr:'lib_sparse',colour:'ext',keysOn:true,noCrash:true},['lp_dorian','lp_dorianvamp','fm']);
 G('latin_jazz','Latin-jazz conversation','jazz','bossa','Cross-stick and anticipated bass with piano comping.',{bpm:136,drums:'lib_bossa',bass:'lib_tumbao',gtrOn:false,keysOn:true,keys:'comp',keysTone:'piano',noCrash:true},['lp_latinmajor','j251','lp_latinminor']);
 G('gypsy_swing','Acoustic swing comp','jazz','jazz','Acoustic four-to-the-bar guitar and upright bass; drums stay out.',{bpm:164,drumsOn:false,tone:'clean',gtr:'fourToBar',noCrash:true},['lp_rhythm','j251','jmin']);
 G('jazz_blues','Walking jazz blues','jazz','jazz','The blues form with jazz changes and a walking bass line.',{bpm:144,kit:'acoustic',colour:'sev',noCrash:true},['jb','b12q','j1625d']);
 G('minor_swing','Minor swing changes','jazz','jazz','Minor iiø–V–i with altered dominant colour.',{bpm:126,kit:'acoustic',colour:'ext',keysOn:true,noCrash:true},['lp_jazzminor','jmin','bo3']);
 // Latin & Brazilian · 10; drum-kit adaptations rather than full percussion ensembles.
 G('bossa','Nylon bossa nova','latin','bossa','Two-bar Brazilian cross-stick, nylon guitar and upright bass.',{drums:'lib_bossa',noCrash:true});
 G('samba','Samba kit session','latin','bossa','A faster bass-drum pulse with syncopated nylon comping.',{bpm:156,drums:'lib_samba',bass:'lib_samba',gtr:'lib_samba',noCrash:true},['lp_latinmajor','bo1','j251']);
 G('cha_cha','Cha-cha kit pocket','latin','bossa','Bell eighths, cross-stick and anticipated bass.',{bpm:112,drums:'lib_chacha',bass:'lib_tumbao',gtr:'lib_tresillo',keysOn:true,keys:'lib_tresillo',keysTone:'piano',noCrash:true},['lp_latinmajor','bo1','lp_latinminor']);
 G('bolero','Bolero evening','latin','bossa','Slow cross-stick, soft shaker and spacious nylon arpeggios.',{bpm:76,drums:'lib_bolero',bass:'rootfifth',gtr:'arp8',noCrash:true},['bo3','lp_jazzminor','p6']);
 G('latin_rumba','Latin-rumba guitar','latin','bossa','Tresillo accents and straight nylon-string strumming.',{bpm:104,drums:'lib_tresillo',bass:'lib_tresillo',gtr:'strum8',noCrash:true},['m2','lp_surf','bo3']);
 G('son_clave','Son-clave kit study','latin','bossa','A two-bar 3–2 clave with bell and anticipated bass.',{bpm:104,drums:'lib_clave',bass:'lib_tumbao',gtr:'lib_tresillo',keysOn:true,keys:'comp',keysTone:'piano',noCrash:true},['lp_latinmajor','lp_latinminor','bo1']);
 G('tresillo','Tresillo · 3–3–2','latin','pop','A repeating 3–3–2 accent pattern across drums, bass and guitar.',{bpm:100,drums:'lib_tresillo',bass:'lib_tresillo',gtr:'lib_tresillo',tone:'nylon',noCrash:true},['lp_hope','p2','lp_ska']);
 G('cumbia','Cumbia kit session','latin','bossa','A steady bass drum, shaker and light offbeat guitar.',{bpm:96,drums:'lib_cumbia',bass:'rootfifth',gtr:'lib_skank',tone:'bright',colour:'tri',noCrash:true},['lp_cumbia','c145','lp_surf']);
 G('reggaeton','Dembow dance floor','latin','dance','A dembow kick-snare grid with sub bass and short synth chords.',{bpm:96,drums:'lib_dembow',bass:'lib_trap',bassTone:'sub',gtrOn:false,keys:'stabs',noCrash:true},['m1','lp_trap','p2']);
 G('afro_six','Afro 6/8 bell cycle','latin','bossa','A twelve-pulse bell study with root-fifth bass and sparse comping.',{meter:'6/8',bpm:72,drums:'lib_afro68',bass:'lib_afro68',gtr:'lib_comp68',noCrash:true},['nMin','lp_dorian','bo3']);
 // Country, folk & roots · 8
 G('country','Country train','roots','country','A controlled snare train, root-fifth bass and boom-chick guitar.',{drums:'lib_train',kit:'acoustic'});
 G('bluegrass','Bluegrass boom-chick','roots','country','Quick alternating bass and acoustic chord chops without a drum kit.',{bpm:156,drumsOn:false,gtr:'boomchick',noCrash:true},['c1415','c145','c16']);
 G('folk_travis','Travis-picking room','roots','country','Alternating thumb, warm acoustic strings and minimal cross-stick.',{bpm:92,drums:'lib_roots',kit:'acoustic',gtr:'lib_folk',noCrash:true},['lp_folk','canon','c1415']);
 G('folk_strum','Campfire folk','roots','country','An open folk strum with a light root-fifth foundation.',{bpm:104,drums:'lib_roots',kit:'acoustic',gtr:'folk',noCrash:true},['lp_folk','c145','lp_acoustic']);
 G('americana','Americana road','roots','country','Warm guitar, dry backbeat and a borrowed-flat-seven loop.',{bpm:94,drums:'lib_twostep',kit:'acoustic',gtr:'folk'},['lp_americana','r1','c16']);
 G('train_shuffle','Shuffling train','roots','country','A swung snare train with clipped guitar and moving bass.',{bpm:124,drums:'lib_train',kit:'acoustic',swing:48,bass:'lib_ska',gtr:'boomchick'},['c1415','c1251','c145']);
 G('waltz','Folk waltz','roots','waltz','A gentle three-beat pulse with cross-stick and acoustic guitar.',{drums:'lib_folkwaltz',kit:'acoustic',noCrash:true});
 G('country_two_step','Country two-step','roots','country','Straight eighths and a clear boom-chick for rhythm practice.',{bpm:132,drums:'lib_twostep',kit:'acoustic'},['c145','c1415','c1251']);
 // Dance & electronic · 10
 G('dance','Classic house','electronic','dance','Four-on-floor kick, offbeat hats, octave bass and synth pad.');
 G('deep_house','Deep-house chords','electronic','dance','Dry four-on-floor, offbeat bass and warm seventh-chord stabs.',{bpm:122,drums:'lib_deephouse',bass:'lib_dance',keys:'stabs',keysTone:'ep',gtrOn:false},['lp_house','nMin','lp_dorian']);
 G('disco','Disco live band','electronic','dance','Acoustic drums, octave bass and bright sixteenth-note guitar.',{bpm:118,drums:'lib_disco',kit:'acoustic',bassTone:'finger',keysTone:'ep'},['p2','d2','lp_lift']);
 G('synthwave','Night-drive synthwave','electronic','dance','Electronic backbeat, pumping bass and wide held chords.',{bpm:100,drums:'lib_synthwave',bass:'eighths',gtrOn:false,keysTone:'pad'},['lp_synth','m1','m4']);
 G('techno','Minimal techno pulse','electronic','dance','A tight kick and hat pattern under repeating synth harmony.',{bpm:130,drums:'lib_techno',bass:'offbeat',gtrOn:false,keys:'stabs',reverb:.12},['lp_minorvamp','lp_dorianvamp','lp_house']);
 G('drum_bass','Drum & bass two-step','electronic','dance','Fast broken drums, sub bass and sparse chord colour.',{bpm:172,drums:'lib_dnb',bass:'sub',bassTone:'sub',gtrOn:false,keys:'lib_half',keysTone:'ep'},['nMin','lp_dorian','lp_house']);
 G('garage','Shuffled garage','electronic','dance','A broken kick, clap backbeat and swung sixteenth pocket.',{bpm:132,swing:36,su:16,drums:'lib_garage',bass:'lib_dance',gtrOn:false,keys:'stabs',keysTone:'ep'},['lp_house','lp_rnb','n2516']);
 G('breakbeat','Breakbeat motion','electronic','dance','Syncopated kick and snare ghosts with clean guitar chops.',{bpm:124,drums:'lib_breakbeat',bass:'funk',gtr:'funkChops',keys:'stabs'},['lp_dorian','lp_house','m1']);
 G('downtempo','Downtempo lounge','electronic','lofi','An unhurried electronic pocket, electric piano and warm guitar.',{bpm:92,drums:'lib_trip',kit:'electronic',bassTone:'synth',gtr:'lib_sparse',swing:10},['lp_rnb','lp_dream','n14']);
 G('dance_pop','Festival pop lift','electronic','dance','Four-on-floor drums and bright strums over rising pop changes.',{bpm:126,drums:'house',gtr:'strum8',tone:'bright',bass:'eighths',keysTone:'pad',colour:'tri'},['lp_lift','p2','p1']);
 // Ambient & practice · 8
 G('ambient','Wide-open ambient','ambient','ballad','Long major-ninth changes, sustained guitar and pad; no drums.',{meter:'4/4',bpm:60,drumsOn:false,bass:'root',gtr:'sustain',keysOn:true,keysTone:'pad',colour:'ext',reverb:.4,noCrash:true},['lp_ambient','lp_dream']);
 G('ambient_pulse','Minimal ambient pulse','ambient','lofi','A very quiet drum pulse under long, open chords.',{bpm:70,drums:'lib_ambient',gtr:'sustain',keysTone:'pad',bass:'root',swing:0,reverb:.32,noCrash:true},['lp_ambient','lp_dream']);
 G('drone','Open-fifth drone','ambient','pop','A sustained fifth and deep root for ear and melody practice.',{bpm:60,drumsOn:false,bass:'root',gtr:'sustain',keysOn:false,colour:'pow',noCrash:true},['lp_pedal']);
 G('major_canvas','Major chord canvas','ambient','pop','A quiet piano and bass bed on one major-seventh chord.',{bpm:80,drumsOn:false,gtrOn:false,bass:'root',keysOn:true,keysTone:'piano',keys:'pad',colour:'sev',noCrash:true},['lp_majorvamp']);
 G('minor_canvas','Minor chord canvas','ambient','neosoul','A single minor-seventh chord with restrained electric piano.',{bpm:78,drumsOn:false,gtrOn:false,bass:'root',keys:'pad',keysOn:true,colour:'sev',noCrash:true},['lp_minorvamp']);
 G('dorian_canvas','Dorian canvas','ambient','neosoul','Minor-sixth colour on a soft, straight pulse.',{bpm:88,swing:0,drums:'lib_sparse',gtrOn:false,bass:'root',keysOn:true,noCrash:true},['lp_dorianvamp','lp_dorian']);
 G('drums_only','Drums only · rhythm lab','ambient','pop','A clear live-kit pocket. Bass, guitar and keys stay out.',{bpm:100,bassOn:false,gtrOn:false,keysOn:false,noCrash:true},['lp_majorvamp']);
 G('rhythm_section','Bass & drums · your chord part','ambient','motown','Melodic bass and a soul pocket; leave harmony and guitar to you.',{bpm:100,gtrOn:false,keysOn:false,drums:'lib_soul',noCrash:true},['lp_soul','p1','b12']);
 return {FAMILIES,GROOVES,PROGRESSIONS,DRUMS,BASS,GTR,KEYS};
});
