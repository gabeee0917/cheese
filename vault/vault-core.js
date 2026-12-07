/* Riff Vault — your own tabs: write, annotate and hear them played back.
   Data lives in this browser (localStorage 'guitarlab-vault-v1') and is included in studio backups. */
(()=>{'use strict';
const D=document,W=window,$=id=>D.getElementById(id),C=W.GuitarLabCore;
const KEY='guitarlab-vault-v1';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const uid=()=>Math.random().toString(36).slice(2,8)+Date.now().toString(36).slice(-4);
const SHARP=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'];
const nname=m=>SHARP[((m%12)+12)%12]+(Math.floor(m/12)-1);
const pc=m=>SHARP[((m%12)+12)%12];
const EPS=1e-6;

/* ---------- tunings & tones ---------- */
const TUNINGS=[['Standard',[40,45,50,55,59,64]],['Half step down (E♭)',[39,44,49,54,58,63]],['D standard',[38,43,48,53,57,62]],['Drop D',[38,45,50,55,59,64]],['Drop C',[36,43,48,53,57,62]],['Double drop D',[38,45,50,55,59,62]],['DADGAD',[38,45,50,55,57,62]],['Open D',[38,45,50,54,57,62]],['Open G',[38,43,50,55,59,62]],['Open E',[40,47,52,56,59,64]],['Open C',[36,43,48,55,60,64]],['Open A',[40,45,52,57,61,64]]];
function allTunings(){let own=[];try{own=(JSON.parse(localStorage.getItem('guitarlab-tunings')||'[]')||[]).filter(t=>t&&Array.isArray(t.n)&&t.n.length===6).map(t=>[t.name,t.n,true])}catch(e){}return [...TUNINGS,...own]}
const TONES={clean:{label:'Acoustic steel',grp:'ga',natural:true},bright:{label:'Clean electric',grp:'ge'},warm:{label:'Jazz electric',grp:'gj'},nylon:{label:'Nylon',grp:'gn'},crunch:{label:'Crunch electric',grp:'gc',drive:true}};

/* ---------- techniques ---------- */
/* k = key on note.x, v = value (undefined → true). Groups appear as tabs in the palette. */
const TECH=[
 {g:'legato',name:'Legato',items:[
  {k:'leg',label:'Hammer-on / pull-off',short:'H/P',key:'h',desc:'Joins this note to the next note on the same string without picking: a hammer-on going up, a pull-off going down.'},
  {k:'sl',v:'legato',label:'Legato slide',short:'sl.',key:'s',desc:'Slides into the next note on the same string without picking it again.'},
  {k:'sl',v:'shift',label:'Shift slide',short:'S',desc:'Slides into the next note on the same string and picks it again when you arrive.'},
  {k:'slin',v:'below',label:'Slide in from below',short:'↗ in',desc:'Slides up into the note from a few frets below.'},
  {k:'slin',v:'above',label:'Slide in from above',short:'↘ in',desc:'Slides down into the note from a few frets above.'},
  {k:'slout',v:'down',label:'Slide out down',short:'out ↘',desc:'Slides away down the neck at the end of the note.'},
  {k:'slout',v:'up',label:'Slide out up',short:'out ↗',desc:'Slides away up the neck at the end of the note.'},
  {k:'tap',label:'Tap (picking hand)',short:'T',key:'t',desc:'Tapped with the picking hand instead of picked.'},
  {k:'hfn',label:'Hammer from nowhere',short:'H°',desc:'Fretting-hand hammer-on without picking first.'},
  {k:'tr',label:'Trill',short:'tr',desc:'Rapid hammer-ons and pull-offs between this fret and a trill fret (set it in the Note panel).'},
  {k:'grace',label:'Grace note',short:'grace',desc:'A quick extra note just before the beat that leads into this one (set its fret and style in the Note panel).'}]},
 {g:'bends',name:'Bends & vibrato',items:[
  {k:'bend',v:'bend',label:'Bend',short:'b',key:'b',desc:'Bend the string up. Press B again to cycle the amount: ½, full, 1½, 2, ¼.'},
  {k:'bend',v:'br',label:'Bend & release',short:'b r',key:'r',desc:'Bend up, then let it back down to the fretted note.'},
  {k:'bend',v:'pb',label:'Pre-bend',short:'pb',desc:'Bend before you pick, so the note starts already bent.'},
  {k:'bend',v:'pbr',label:'Pre-bend & release',short:'pb r',desc:'Start already bent, then release down to the fretted note.'},
  {k:'bend',v:'brb',label:'Bend, release, bend',short:'b r b',desc:'Up, back down, and up again in one pick.'},
  {k:'bend',v:'uni',label:'Unison bend',short:'U',desc:'Bend this note up to match a note held on the string above.'},
  {k:'vib',v:1,label:'Vibrato',short:'~',key:'v',desc:'Gentle, even vibrato.'},
  {k:'vib',v:2,label:'Wide vibrato',short:'~~',key:'w',desc:'Big, wide vibrato.'},
  {k:'wh',v:'dip',label:'Whammy dip',short:'dip',desc:'Quick dip down and back up with the whammy bar.'},
  {k:'wh',v:'dive',label:'Whammy dive',short:'dive',desc:'Dive the pitch down with the whammy bar.'},
  {k:'wh',v:'vib',label:'Whammy vibrato',short:'w/bar ~',desc:'Vibrato from the whammy bar (wider, smoother).'}]},
 {g:'mutes',name:'Mutes & feel',items:[
  {k:'pm',label:'Palm mute',short:'P.M.',key:'m',desc:'Rest the picking hand on the strings by the bridge: short and chunky.'},
  {k:'dead',label:'Dead note',short:'x',key:'x',desc:'Fretting hand muted: a percussive “chk” with no pitch.'},
  {k:'ghost',label:'Ghost note',short:'( )',key:'g',desc:'Played very softly, felt more than heard.'},
  {k:'acc',v:1,label:'Accent',short:'>',key:'a',desc:'Played louder than the notes around it.'},
  {k:'acc',v:2,label:'Heavy accent',short:'^',desc:'Played much harder.'},
  {k:'stac',label:'Staccato',short:'•',key:'.',desc:'Cut short.'},
  {k:'lr',label:'Let ring',short:'l.r.',key:'l',desc:'Let it sustain until that string is played again.'},
  {k:'swell',label:'Volume swell',short:'<',desc:'Fade the note in (volume knob or pedal).'}]},
 {g:'harm',name:'Harmonics',items:[
  {k:'harm',v:'N',label:'Natural harmonic',short:'<12>',key:'n',desc:'Touch the string lightly over the fret wire. Rings out at 12, 7, 5, 4 and 3.'},
  {k:'harm',v:'A',label:'Artificial harmonic',short:'A.H.',desc:'Fret the note and touch 12 frets higher with the picking hand.'},
  {k:'harm',v:'P',label:'Pinch harmonic',short:'P.H.',key:'p',desc:'Pick with the thumb edge catching the string: a squeal.'},
  {k:'harm',v:'T',label:'Tapped harmonic',short:'T.H.',desc:'Fret the note and tap 12 frets higher.'}]},
 {g:'pick',name:'Picking & strums',items:[
  {k:'pick',v:'d',label:'Downstroke',short:'⊓',key:'d',desc:'Pick down toward the floor.'},
  {k:'pick',v:'u',label:'Upstroke',short:'V',key:'u',desc:'Pick up toward the ceiling.'},
  {k:'trem',v:16,label:'Tremolo picking',short:'≡',desc:'Pick the note rapidly for its whole length (set the speed in the Note panel).'},
  {k:'rake',label:'Rake',short:'rake',desc:'Drag the pick across muted strings into the note.'},
  {k:'strum',v:'down',label:'Strum down',short:'↓ strum',desc:'Notes starting together are strummed from the low string up.'},
  {k:'strum',v:'up',label:'Strum up',short:'↑ strum',desc:'Notes starting together are strummed from the high string down.'},
  {k:'strum',v:'arpU',label:'Arpeggio up',short:'arp ↑',desc:'Roll the chord slowly from low to high.'},
  {k:'strum',v:'arpD',label:'Arpeggio down',short:'arp ↓',desc:'Roll the chord slowly from high to low.'},
  {k:'slap',label:'Slap',short:'S',desc:'Thumb slap: bright and punchy.'},
  {k:'pop',label:'Pop',short:'P',desc:'Pull the string so it snaps against the frets.'}]},
 {g:'finger',name:'Fingerstyle',items:[
  {k:'brush',v:'d',label:'Index brush down',short:'i↓',key:'i',desc:'Flick the back of your index fingernail down across the selected notes (low string to high): a quick, soft strum. Select one note, a few, or a whole chord.'},
  {k:'brush',v:'u',label:'Index brush up',short:'i↑',desc:'Brush the index fingertip up across the selected notes (high string to low).'},
  {k:'perc',label:'Percussive hit',short:'✱',desc:'Slap the strings of these notes for a drum-like hit (no pitch). (It used to live under Mutes & feel.) For thumb slaps and knocks on their own, tap the Perc. row under the tab.'}]}
];
/* (4 Dec 2026, Maddie) the percussion row under the tab: hits that belong to no string */
const PERC_KINDS=[['slap','Thumb slap','T','The side of your thumb slaps the low strings: the kick drum of fingerstyle.'],['palm','Palm hit','X','Your fingers or palm slap the strings: a snare-like chunk.'],['knock','Body knock','K','A knuckle or fingertip knocks on the body: a woodblock.']];
const PERC_OF=k=>PERC_KINDS.find(p=>p[0]===k)||PERC_KINDS[0];
const TECH_FLAT=TECH.flatMap(g=>g.items.map(t=>({...t,g:g.g})));
const BEND_AMTS=[[1,'½'],[2,'full'],[3,'1½'],[4,'2'],[0.5,'¼']];
const bendLabel=a=>(BEND_AMTS.find(b=>Math.abs(b[0]-a)<.01)||[0,a/2+''])[1];
const NH_PITCH={12:12,24:24,19:19,7:19,5:24,4:28,9:28,16:28,3:31,2:36};

/* ---------- storage ---------- */
let store={version:1,items:[]};
function sanitizeNote(n){if(!n||typeof n!=='object')return null;const s=clamp(Math.round(+n.s),0,5),f=clamp(Math.round(+n.f||0),0,30),t=Math.max(0,+n.t||0),d=clamp(+n.d||.25,.01,64);
 const x=n.x&&typeof n.x==='object'?{...n.x}:{};return {id:typeof n.id==='string'?n.id.slice(0,80):'n'+uid(),s,f,t,d,v:clamp(+n.v||.8,.05,1),x}}
function sanitize(c){if(!c||typeof c!=='object')return null;const o=blank({name:String(c.name||'Untitled idea').slice(0,80)});
 o.id=typeof c.id==='string'?c.id.slice(0,80):o.id;o.created=+c.created||Date.now();o.updated=+c.updated||Date.now();o.bpm=clamp(Math.round(+c.bpm||90),20,400);
 const ts=Array.isArray(c.ts)?c.ts:[4,4];o.ts=[clamp(Math.round(+ts[0]||4),1,16),[2,4,8,16].includes(+ts[1])?+ts[1]:4];
 o.tuning=Array.isArray(c.tuning)&&c.tuning.length===6?c.tuning.map(m=>clamp(Math.round(+m||40),20,90)):[40,45,50,55,59,64];o.tuningName=String(c.tuningName||'Standard').slice(0,40);
 o.capo=clamp(Math.round(+c.capo||0),0,12);o.tone=TONES[c.tone]?c.tone:'clean';o.bars=clamp(Math.round(+c.bars||8),1,999);
 o.notes=(Array.isArray(c.notes)?c.notes:[]).map(sanitizeNote).filter(Boolean).slice(0,20000);
 o.marks=(Array.isArray(c.marks)?c.marks:[]).filter(m=>m&&['section','chord','lyric'].includes(m.lane)).map(m=>({id:String(m.id||'m'+uid()).slice(0,80),lane:m.lane,t:Math.max(0,+m.t||0),text:String(m.text||'').slice(0,200)}));
 o.comments=(Array.isArray(c.comments)?c.comments:[]).filter(Boolean).map(m=>({id:String(m.id||'c'+uid()).slice(0,80),t0:Math.max(0,+m.t0||0),t1:Math.max(0,+m.t1||0),text:String(m.text||'').slice(0,4000),color:/^#[0-9a-f]{6}$/i.test(m.color)?m.color:'#FFC857',created:+m.created||Date.now()}));
 o.comments.forEach(m=>{if(m.t1<m.t0)[m.t0,m.t1]=[m.t1,m.t0]});
 o.perc=(Array.isArray(c.perc)?c.perc:[]).filter(h=>h&&typeof h==='object').map(h=>({id:String(h.id||'p'+uid()).slice(0,80),t:Math.max(0,+h.t||0),k:PERC_KINDS.some(p=>p[0]===h.k)?h.k:'slap',v:clamp(+h.v||.85,.05,1)})).slice(0,20000);
 const v=c.view&&typeof c.view==='object'?c.view:{};o.view={zoom:clamp(+v.zoom||120,16,900),snap:[1,.5,1/3,.25,1/6,.125,1/12,.0625,0].some(x=>Math.abs(x-(+v.snap))<1e-6)?+v.snap:.25,scroll:Math.max(0,+v.scroll||0)};
 if(c.lab&&typeof c.lab==='object')o.lab=JSON.parse(JSON.stringify(c.lab));
 return o}
function blank(o={}){return {id:'rv'+uid(),name:o.name||'Untitled idea',created:Date.now(),updated:Date.now(),bpm:o.bpm||90,ts:o.ts||[4,4],tuning:o.tuning||[40,45,50,55,59,64],tuningName:o.tuningName||'Standard',capo:o.capo||0,tone:o.tone||'clean',bars:o.bars||8,notes:[],marks:[],comments:[],perc:[],view:{zoom:120,snap:.25,scroll:0}}}
const storage=W.GuitarLabVaultStorage(()=>localStorage.getItem(KEY),raw=>localStorage.setItem(KEY,raw),sanitize);
let saveT=0,saveMsg=()=>{},saveError='';
function load(){try{store={version:1,items:storage.load()};saveError='';return true}catch(e){saveError=e.message;return false}}
function persistNow(){clearTimeout(saveT);saveT=0;try{storage.save(store.items);saveMsg('Saved');return true}catch(e){saveError=e.message;saveMsg(saveError);toast(saveError);return false}}
function persist(){saveMsg('Saving…');clearTimeout(saveT);saveT=setTimeout(persistNow,350)}
W.addEventListener('storage',e=>{if(e.key===KEY&&!V.c){load();if(V.view==='library')renderLibrary()}});

/* ---------- shared view state ---------- */
const V={view:'library',c:null,root:null,confirmDel:null,filter:''};
