((root,factory)=>{
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  if(root)root.GuitarLabVoicingFinder=api;
})(typeof window!=='undefined'?window:null,()=>{'use strict';
  const ROOTS=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'];
  const NOTES={C:0,'C#':1,DB:1,D:2,'D#':3,EB:3,E:4,FB:4,'E#':5,F:5,'F#':6,GB:6,G:7,'G#':8,AB:8,A:9,'A#':10,BB:10,B:11,CB:11,'B#':0};
  const QUALITY_TEXT={
    maj:'',min:'m',dim:'dim',sus2:'sus2',sus4:'sus4','5':'5','6':'6',m6:'m6','6/9':'6/9',
    maj7:'maj7',m7:'m7','7':'7','7sus4':'7sus4',m7b5:'m7♭5',dim7:'°7',maj9:'maj9',m9:'m9','9':'9',
    add9:'add9',madd9:'madd9',m11:'m11','11':'11',maj13:'maj13',m13:'m13','13':'13','7b9':'7♭9','7#9':'7♯9',aug:'aug'
  };
  const ALIASES=new Map();
  const add=(q,...aliases)=>aliases.forEach(a=>ALIASES.set(a,q));
  add('maj','','maj','major','majortriad');
  add('min','m','min','minor','-');
  add('dim','dim','diminished','o','°');
  add('sus2','sus2','suspended2','suspendedsecond');
  add('sus4','sus','sus4','suspended','suspended4','suspendedfourth');
  add('5','5','power','powerchord');
  add('6','6','maj6','major6','major6th');
  add('m6','m6','min6','minor6','minor6th','-6');
  add('6/9','6/9','69','6add9','6addnine','sixnine','sixaddnine','maj6/9','major6/9');
  add('maj7','maj7','major7','major7th','ma7','Δ7','delta7');
  add('m7','m7','min7','minor7','minor7th','-7');
  add('7','7','dom7','dominant7','dominant7th');
  add('7sus4','7sus','7sus4','dom7sus4','dominant7sus4');
  add('m7b5','m7b5','min7b5','minor7b5','halfdim','halfdim7','halfdiminished','halfdiminished7','ø','ø7');
  add('dim7','dim7','diminished7','diminished7th','o7','°7');
  add('maj9','maj9','major9','major9th','ma9','Δ9','delta9');
  add('m9','m9','min9','minor9','minor9th','-9');
  add('9','9','dom9','dominant9','dominant9th');
  add('add9','add9','addnine','majoradd9','majadd9');
  add('madd9','madd9','minadd9','minoradd9','maddnine','minoraddnine');
  add('m11','m11','min11','minor11','minor11th','-11');
  add('11','11','dom11','dominant11','dominant11th');
  add('maj13','maj13','major13','major13th','ma13','Δ13','delta13');
  add('m13','m13','min13','minor13','minor13th','-13');
  add('13','13','dom13','dominant13','dominant13th');
  add('7b9','7b9','7flat9','dominant7b9','dom7b9');
  add('7#9','7#9','7sharp9','dominant7#9','dom7#9');
  add('aug','aug','augmented','+','+5');

  const normalizeAccidentals=s=>String(s||'').replace(/[♯＃]/g,'#').replace(/[♭]/g,'b');
  function compactQuality(value){
    return normalizeAccidentals(value).trim().toLowerCase()
      .replace(/\bsharp\b/g,'#').replace(/\bflat\b/g,'b')
      .replace(/\b(thirteen|eleven|nine|seven|six|five|four|two)\b/g,w=>({thirteen:'13',eleven:'11',nine:'9',seven:'7',six:'6',five:'5',four:'4',two:'2'}[w]))
      .replace(/[()\[\]{}_.\s]/g,'').replace(/–|—/g,'-')
      .replace(/added/g,'add');
  }
  function parseNote(value){
    let s=normalizeAccidentals(value).trim().replace(/\bsharp\b/ig,'#').replace(/\bflat\b/ig,'b').replace(/\s+/g,'');
    if(!/^[A-Ga-g](?:#|b)?$/.test(s))return null;
    const pc=NOTES[s.toUpperCase()];
    return Number.isInteger(pc)?pc:null;
  }
  function consumeInitialNote(value){
    const m=String(value||'').match(/^\s*([A-Ga-g])\s*(?:(#|♯|b|♭)|\b(sharp|flat)\b)?/i);
    if(!m)return null;
    const note=m[1]+(m[2]||(m[3]?.toLowerCase()==='sharp'?'#':m[3]?.toLowerCase()==='flat'?'b':''));
    const pc=parseNote(note);
    return pc===null?null:{pc,length:m[0].length};
  }
  function formatChordSymbol({r,q,bass=null}){
    const rootName=ROOTS[((Number(r)%12)+12)%12]||'C';
    const quality=Object.hasOwn(QUALITY_TEXT,q)?QUALITY_TEXT[q]:String(q||'');
    const bassName=bass===null||bass===undefined||bass===''?'':`/${ROOTS[((Number(bass)%12)+12)%12]}`;
    return rootName+quality+bassName;
  }
  function spokenChordName({r,q,bass=null}){
    const names={maj:'major',min:'minor',dim:'diminished',sus2:'sus two',sus4:'sus four','5':'power chord','6':'major six',m6:'minor six','6/9':'six add nine',maj7:'major seven',m7:'minor seven','7':'dominant seven','7sus4':'dominant seven sus four',m7b5:'minor seven flat five',dim7:'diminished seven',maj9:'major nine',m9:'minor nine','9':'dominant nine',add9:'add nine',madd9:'minor add nine',m11:'minor eleven','11':'dominant eleven',maj13:'major thirteen',m13:'minor thirteen','13':'dominant thirteen','7b9':'dominant seven flat nine','7#9':'dominant seven sharp nine',aug:'augmented'};
    const say=n=>ROOTS[n].replace('♯',' sharp').replace('♭',' flat');
    return `${say(r)} ${names[q]||q}${bass===null||bass===undefined?'':` over ${say(bass)}`}`.trim();
  }
  // Use the shared dictionary, then compose recognised additions, alterations and omissions.
  // An explicit degree list can represent any pitch-class collection on the instrument.
  const degreeNames = ['1','♭2','2','♯2','♭3','3','4','♯4','♭5','5','♯5','♭6','6','♭♭7','♭7','7','♭9','9','♯9','11','♯11','♭13','13'];
  const toDegree = token => degreeNames.find(d=>normalizeAccidentals(d)===token);
  function resolveQuality(raw,catalog={},labels={}) {
    const text = normalizeAccidentals(raw).trim();
    if (text.length>80) return null;
    if (/^\[.*\]$/.test(text)) {
      const entries=text.slice(1,-1).split(/[\s,]+/).filter(Boolean);
      const degrees=[...new Set(entries.map(toDegree))];
      if(degrees.length<2 || degrees.includes(undefined))return null;
      const q='['+degrees.map(normalizeAccidentals).join(',')+']';
      return {q,degrees};
    }
    const key=compactQuality(text.replace(/^M(?=\d|$)/,'maj').replace(/[Δ△∆]/g,'maj').replace(/−/g,'-')).replace(/,/g,'');
    const known=new Map(ALIASES);
    for(const q of Object.keys(catalog)) {
      if(q==='custom'||q.startsWith('[')) continue;
      known.set(compactQuality(q),q);
      if(labels[q]) known.set(compactQuality(labels[q]).replace(/,/g,''),q);
    }
    const names={'add2':'add2','add4':'add4','minmaj7':'mMaj7','minormajor7':'mMaj7','minormajor9':'mMaj9','mmaj7':'mMaj7','mmaj9':'mMaj9','7alt':'alt','4ths':'quartal','5ths':'quintal'};
    for(const [name,q] of Object.entries(names))if(Object.hasOwn(catalog,q))known.set(name,q);
    const exact=known.get(key);
    if(exact && (!Object.keys(catalog).length || Object.hasOwn(catalog,exact)))return {q:exact,degrees:catalog[exact]};
    for (const base of [...known.keys()].filter(k=>key.startsWith(k)).sort((a,b)=>b.length-a.length)) {
      const q=known.get(base);
      if(!Object.hasOwn(catalog,q))continue;
      let degrees=[...catalog[q]],rest=key.slice(base.length),suffix='';
      if(!rest)continue;
      while(rest){
        const match=/^(add|no|omit)?(bb|b|#)?(13|11|9|[1-7])/.exec(rest);
        if(!match || (!match[1]&&!match[2]))break;
        const [,action='',acc='',digit]=match,rawDegree=acc+digit,degree=toDegree(rawDegree);
        if(!degree)break;
        const sameNumber=d=>d.replace(/[♭♯]/g,'')===digit;
        if(action==='no'||action==='omit'){
          degrees=degrees.filter(d=>acc?d!==degree:!sameNumber(d));
          suffix+='no'+rawDegree;
        }else{
          if(!action)degrees=degrees.filter(d=>!sameNumber(d));
          if(!degrees.includes(degree))degrees.push(degree);
          suffix+=action+rawDegree;
        }
        rest=rest.slice(match[0].length);
      }
      if(!rest && degrees.length>=2){
        const baseName=q==='maj'?'':q==='min'?'m':q;
        return {q:baseName+suffix,degrees};
      }
    }
    return null;
  }
  function parseChordSymbol(input,catalog={},labels={}){
    const original=String(input||'').trim();
    if(!original)return {ok:false,input:original,error:'Type a chord such as D6add9/F♯, Cmaj9/G, or B♭7♯9.'};
    let work=normalizeAccidentals(original).replace(/\bsharp\b/ig,'#').replace(/\bflat\b/ig,'b').trim();
    let bass=null;
    const over=work.match(/\s+(?:over|with)\s+([A-Ga-g]\s*(?:#|b)?)\s*(?:in\s+the\s+bass|bass)?\s*$/i);
    if(over){bass=parseNote(over[1]);work=work.slice(0,over.index).trim();}
    if(bass===null){
      const slash=work.match(/\/\s*([A-Ga-g]\s*(?:#|b)?)\s*$/i);
      if(slash){bass=parseNote(slash[1]);work=work.slice(0,slash.index).trim();}
    }
    if(bass===null){
      const bassWords=work.match(/\s+([A-Ga-g]\s*(?:#|b)?)\s+(?:in\s+the\s+)?bass\s*$/i);
      if(bassWords){bass=parseNote(bassWords[1]);work=work.slice(0,bassWords.index).trim();}
    }
    const rootNote=consumeInitialNote(work);
    if(!rootNote)return {ok:false,input:original,error:'Start with a root note from A to G—for example, D6add9/F♯.'};
    const qualityRaw=work.slice(rootNote.length).trim();
    const quality=resolveQuality(qualityRaw,catalog,labels),q=quality?.q;
    if(!q)return {ok:false,input:original,error:`I recognize the root, but not “${qualityRaw||'that chord type'}”. Try a named quality or enter its degrees, such as C[1,3,5,#11].`};
    const result={ok:true,input:original,r:rootNote.pc,q,bass,...(quality.degrees?{degrees:quality.degrees}:{} )};
    result.canonical=formatChordSymbol(result);
    result.spoken=spokenChordName(result);
    return result;
  }
  return {ROOTS,QUALITY_TEXT,parseNote,resolveQuality,parseChordSymbol,formatChordSymbol,spokenChordName};
});
