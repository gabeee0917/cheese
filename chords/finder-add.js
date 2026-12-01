  /* 1 Dec 2026: every chord type. Capital M means major (CM7 = Cmaj7, CmM7 = Cm(maj7)); Δ means maj7. Anything the
     alias list does not know is read by its parts (sus, add, ♭5, ♯9, no3, alt…) and matched to a chord type by its notes. */
  const DEGV={'1':0,'♭2':1,'2':2,'♯2':3,'♭3':3,'3':4,'4':5,'♯4':6,'♭5':6,'5':7,'♯5':8,'♭6':8,'6':9,'♭7':10,'7':11,'♭9':1,'9':2,'♯9':3,'11':5,'♯11':6,'♭13':8,'13':9,'♭♭7':9};
  const NEWTEXT={majb5:'(♭5)',sus2sus4:'sus2sus4',add4:'add4',madd4:'madd4','add#11':'add♯11','m6/9':'m6/9','6sus2':'6sus2','6sus4':'6sus4',mb6:'m(♭6)',
    mmaj7:'m(maj7)','7sus2':'7sus2',maj7sus4:'maj7sus4',maj7sus2:'maj7sus2','7#5':'7♯5','7b5':'7♭5','maj7#5':'maj7♯5','maj7b5':'maj7♭5','m7#5':'m7♯5',
    dimmaj7:'°(maj7)','7add11':'7add11',m7add11:'m7add11','7/6':'7/6','maj7/6':'maj7/6','maj7#11':'maj7♯11',m7b9:'m7♭9',mmaj9:'m(maj9)','9sus4':'9sus4',
    '9#5':'9♯5','9b5':'9♭5',m9b5:'m9♭5','9#11':'9♯11','maj9#11':'maj9♯11',maj11:'maj11','13sus4':'13sus4','13#11':'13♯11','maj13#11':'maj13♯11',
    '13b9':'13♭9','13#9':'13♯9','7#11':'7♯11','7b13':'7♭13','7b9#9':'7♭9♯9','7b5b9':'7♭5♭9','7#5b9':'7♯5♭9','7b5#9':'7♭5♯9','7#5#9':'7♯5♯9',
    '7b9#11':'7♭9♯11','7#9b13':'7♯9♭13','7alt':'7alt'};
  Object.assign(QUALITY_TEXT,NEWTEXT);
  add('add4','add4','add11','majadd4','majadd11','add4th','add11th','addfour','addeleven');
  add('madd4','madd4','madd11','minadd4','minadd11','minoradd4','minoradd11','-add4','-add11');
  add('mmaj7','mmaj7','minmaj7','minormaj7','minormajor7','-maj7','mmajor7','mΔ7','mΔ','-Δ7');
  add('7#5','7#5','7+5','aug7','+7','7aug','7+','augmented7');
  add('7b5','7b5','7-5','7flat5');
  add('maj7#5','maj7#5','maj7+5','+maj7','augmaj7','maj7aug','Δ7#5');
  add('sus2sus4','sus2sus4','sus4sus2','sus24','sus42','sus2add4','sus4add2','sus4add9');
  add('7alt','7alt','alt','alt7','altered','7altered');
  const core=()=>typeof window!=='undefined'&&window.GuitarLabCore&&window.GuitarLabCore.addQuality?window.GuitarLabCore:null;
  function caseFix(raw){let s=normalizeAccidentals(raw).trim().replace(/[Δ∆δ^](?=\d)/g,'maj').replace(/[Δ∆δ^]/g,'maj7').replace(/Ø/g,'ø').replace(/[º˚]/g,'°');
    if(!/[a-z]/.test(s))return s.replace(/^M(?=$|[^A-Z])/,'maj').toLowerCase();
    return s.replace(/M(?![a-z])/g,'maj')}
  function prettySym(raw){return normalizeAccidentals(raw).trim().replace(/\s+/g,'').replace(/#/g,'♯').replace(/b(?=\d)/g,'♭').slice(0,24)}
  function qualityFormula(raw){
    let s=compactQuality(caseFix(raw));
    s=s.replace(/,/g,'').replace(/ma(?=\d)/g,'maj').replace(/^mi(?!n)/,'m').replace(/half-?diminished|halfdim/g,'ø').replace(/diminished/g,'dim').replace(/augmented/g,'aug').replace(/suspended/g,'sus')
      .replace(/dominant|dom/g,'').replace(/major/g,'maj').replace(/minor/g,'m').replace(/min/g,'m').replace(/powerchord|power/g,'5').replace(/altered/g,'alt')
      .replace(/omit/g,'no').replace(/third|three/g,'3').replace(/fifth/g,'5');
    if(!s)return null;
    let i=0;const at=re=>{const m=s.slice(i).match(re);if(m){i+=m[0].length;return m}return null};
    let third='3',fifth='5',sev=null,six=false,majSev=false,dimSev=false,power=false,sus=null,alt=false;const exts=[],adds=[],alts=[],drop=new Set();
    if(/^[-+]5/.test(s)){}
    else if(at(/^(mmaj|-maj)/)){third='♭3';majSev=true}
    else if(at(/^maj/))majSev='pending';
    else if(at(/^(m|-)/))third='♭3';
    else if(at(/^(dim|°|o)/)){third='♭3';fifth='♭5';dimSev=true}
    else if(at(/^ø/)){third='♭3';fifth='♭5';sev='♭7'}
    else if(at(/^(aug|\+)/))fifth='♯5';
    let m=at(/^(6\/9|69)/);
    if(m){six=true;adds.push('9')}
    else if((m=at(/^(13|11|9|7|6|5)/))){const n=m[1];
      if(n==='6')six=true;
      else if(n==='5'){if(i!==1)return null;power=true}
      else{sev=sev||'x';if(n!=='7')exts.push('9');if(n==='11')exts.push('11');if(n==='13')exts.push('13')}}
    const susOf=x=>x==='24'||x==='42'?['2','4']:x==='2'?['2']:['4'];
    const ACC={b:'♭','-':'♭','#':'♯','+':'♯','':''};
    while(i<s.length){const start=i;
      if((m=at(/^sus(24|42|2|4)?/))){sus=[...new Set([...(sus||[]),...susOf(m[1]||'4')])];continue}
      if((m=at(/^add([b#+-]?)(13|11|9|6|4|2)/))){const d=ACC[m[1]]+m[2];if(!Object.hasOwn(DEGV,d))return null;adds.push(d);continue}
      if((m=at(/^maj(13|11|9|7)?/))){majSev=true;sev=sev||'x';if(m[1]&&m[1]!=='7'){exts.push('9');if(m[1]==='11')exts.push('11');if(m[1]==='13')exts.push('13')}continue}
      if((m=at(/^([b#+-])(13|11|9|6|5|4|2)/))){const a=ACC[m[1]],n=m[2];
        if(n==='5'){const f=a+'5';if(fifth!=='5'&&fifth!==f)alts.push(f);else fifth=f;continue}
        if(n==='9'){const k=exts.indexOf('9');if(k>=0)exts.splice(k,1);alts.push(a+'9');continue}
        if(n==='11'){if(a!=='♯')return null;const k=exts.indexOf('11');if(k>=0)exts.splice(k,1);alts.push('♯11');continue}
        if(n==='13'){if(a!=='♭')return null;const k=exts.indexOf('13');if(k>=0)exts.splice(k,1);alts.push('♭13');continue}
        const d=a+n;if(!Object.hasOwn(DEGV,d))return null;adds.push(d);continue}
      if(at(/^\+$/)){fifth='♯5';continue}
      if(at(/^aug/)){fifth='♯5';continue}
      if(at(/^alt/)){alt=true;sev=sev||'x';continue}
      if((m=at(/^no(1|3|5)/))||(m=at(/^no(root)/))){drop.add(m[1]==='root'?'1':m[1]);continue}
      if((m=at(/^\/(9|6)/))){adds.push(m[1]==='9'?'9':'13');continue}
      if(start>0&&(m=at(/^(13|11|9|6|4|2)/))){adds.push(m[1]);continue}
      return null}
    if(sev==='x'||(sev===null&&majSev===true))sev=majSev?'7':dimSev?'♭♭7':'♭7';
    if(alt){sev='♭7';fifth=null;const k=exts.indexOf('9');if(k>=0)exts.splice(k,1);alts.push('♭5','♯5','♭9','♯9')}
    let thirds=sus?sus:power?[]:[third];
    if(drop.has('3'))thirds=thirds.filter(x=>!['3','♭3'].includes(x));
    if(drop.has('5')&&fifth==='5')fifth=null;
    const raw2=['1',...thirds,fifth,six?'6':null,sev,...exts,...adds,...alts].filter(Boolean).filter(d=>!(d==='1'&&drop.has('1')));
    const seen=new Set(),deg=[];for(const d of raw2){if(!Object.hasOwn(DEGV,d))return null;const pc=DEGV[d];if(seen.has(pc))continue;seen.add(pc);deg.push(d)}
    if(seen.size<2)return null;
    return {deg,sym:prettySym(raw)};
  }
  function resolveQuality(raw){const f=qualityFormula(raw);if(!f)return null;const C=core();if(!C)return null;try{return C.addQuality(f.deg,f.sym)}catch(e){return null}}
