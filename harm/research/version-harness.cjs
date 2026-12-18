/* Actual editor, A/B and playback declarations in memory. UI/compute stubs are
   explicit: use hz38.js for native rendering/storage/live-playback integration. */
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'../..'),plain=x=>JSON.parse(JSON.stringify(x));
class Element {
 constructor(){this.value='';this.checked=false;this.events={};this.children=[];this.dataset={}}
 append(...xs){this.children.push(...xs)}
 addEventListener(k,f){this.events[k]=f}
 setAttribute(){} focus(){} select(){}
 replaceWith(x){this.replaced=x}
}
module.exports=function app(options={}){
 const fields=new Map(Object.entries({hzKey:'0',hzMode:'major',hzRhythm:'bar',hzVocab:'sevenths',hzTexture:'auto',hzEnding:'home',hzPos:'any',hzOpen:'',hzBpm:'80',hzStatus:''}).map(([id,value])=>[id,Object.assign(new Element(),{value})]));
 fields.get('hzOpen').checked=true;
 const store=new Map(Object.entries(options.seed||{})),writes=[],hz={notes:[{m:64,len:1,s:5,f:0},{m:62,len:1,s:4,f:3},{m:60,len:2,s:4,f:1}],lead:0,ts:[4,4],style:'diatonic',opts:{},idx:{},hist:[],fut:[],sel:-1,
  arr:'smart',voice:'top',tune:{name:'Standard',n:[40,45,50,55,59,64],capo:0},view:{tone:'clean',strum:'pluck',speed:1,ringAll:false}};
 const c=vm.createContext({hz,T:hz.tune.n.slice(),window:{},document:{createElement:()=>new Element()},$:id=>fields.get(id),
  HZSTYLES:['diatonic','borrowed','chromatic','jazz','planing','pedal','yours'].map(id=>({id})),C:{CHORDS:{maj:[0,4,7],maj7:[0,4,7,11],m7:[0,3,7,10],7:[0,4,7,10],m9:[0,3,7,10,14]}},
  clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),
  localStorage:{getItem(k){if(c.readFails)throw Error('Unreadable');return store.get(k)??null},setItem(k,v){if(c.writeFails)throw Error('QuotaExceededError');store.set(k,v);writes.push(k)}},
  hzEdSync(){},hzRenderPad(){},hzRender(){},hzRenderMel(){},hzExampleInfo(){},hzIdeasRender(){},hzEnsure(){},stopAll(){hz.playing=null},
  hzChanged(){hz.opts={diatonic:[{fresh:true}],jazz:[{fresh:true}]};hz.idx={diatonic:0,jazz:0};hz.changes=(hz.changes||0)+1},
  stopAllOld(){},hzBkStop(){},hzPlayEnded(){hz.playing=null},hzArrTex:()=>hz.arr,hzVoice:()=>hz.voice,hzKey:()=>({K:+fields.get('hzKey').value}),DN:n=>String(n),mod:n=>(n%12+12)%12,
  btn:(label,cls,go)=>Object.assign(new Element(),{label,go}),el:()=>new Element(),hzP:()=>new Element()});
 const read=p=>fs.readFileSync(path.join(root,p),'utf8');
 const ed=read('harm/editor.js');vm.runInContext(ed.slice(0,ed.indexOf('/* ---------- zoom ---------- */')),c);
 const patch=read('harm/legacy-patch.js');
 for(const name of ['hzConn','hzTiming'])vm.runInContext(patch.split('\n').find(s=>s.startsWith('function '+name+'(')),c);
 vm.runInContext(read('harm/hline.js').split('\n').find(s=>s.startsWith('function hzLockBlock(')),c);
 const ideas=options.ideas||read('harm/ideas.js');vm.runInContext(ideas.slice(ideas.indexOf('function hzVersions()')),c);
 const play=read('harm/play.js');vm.runInContext(play.slice(0,play.indexOf('async function hzPlayFrom(')),c);
 c.hzEndBeat=()=>{const tm=c.hzTiming(),last=tm.at(-1);return last?last.t+last.n.len:0};
 vm.runInContext(play.split('\n').find(s=>s.startsWith('function stopAll(')),c);
 c.choose=(quality='maj')=>{const shapes=hz.notes.map(n=>({frets:[null,null,null,null,quality==='m7'?1:3,n.s===5?n.f:null],kind:'full',mel:n.s,held:[]}));
  const option={segs:[{start:0,notes:hz.notes,beat:hz.lead,beats:hz.notes.reduce((a,n)=>a+n.len+(n.gap||0),0)}],
   slots:[{ch:{r:0,q:quality},v:shapes[0],shapes,sel:0,alts:shapes}],arr:{alts:[{large:'discard this alternative cache'}]},locks:{0:'selected'},voiceLocks:{1:'top'}};
  hz.opts[hz.style]=[option];hz.idx[hz.style]=0;return option};
 c.curOpt=()=>hz.opts[hz.style]?.[hz.idx[hz.style]||0]||null;c.choose();
 return {c,hz,fields,store,writes,plain};
};
