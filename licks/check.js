// licks/check.js — checks licks/licks.html after a new batch of licks (18 Dec 2026: the nightly batches now go straight
// into the site instead of the Lick Library artifact). Run: node licks/check.js
// Fails on: a page error, a duplicate name, a lick whose length is not whole 4/4 bars, a note crossing a bar line, a lick
// that leaves frets 0–17 in any of the 12 keys, or a lick the site's own reader (prog-licks.js, used by the Progression
// generator) reads differently from the page. Prints the newest batch with its chords and degrees to check by ear and eye.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
(async()=>{const file=path.join(__dirname,'licks.html'),src=fs.readFileSync(file,'utf8');let bad=0;const say=(c,m)=>{if(!c){bad++;console.log('PROBLEM '+m)}};
 say(/^<!doctype html>\n<html lang="en">/.test(src),'the page must start with <!doctype html> then <html lang="en">');
 say(src.includes('/* New batches go above this line: set ADDED to the date, then add L(...) calls. */'),'the marker line is missing');
 const b=await chromium.launch(),p=await b.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.goto('file://'+file);await p.waitForTimeout(400);
 say(!errs.length,'page errors: '+errs.join(' | '));
 const r=await p.evaluate(()=>{const {LIB,place,span,preview,KEYS}=window.lickLibrary,names=new Set(),out={n:LIB.length,probs:[],newest:[],names:LIB.map(L=>L.name)};
  for(const L of LIB){const q=[];if(names.has(L.name))q.push('duplicate name');names.add(L.name);
   if(Math.abs(L.len-Math.round(L.len))>1e-6||Math.round(L.len)%16)q.push('length '+L.len+' is not whole bars');
   for(const e of L.ev){const bar=Math.floor(e.at/16+1e-9);if(e.at+e.dur>(bar+1)*16+1e-6)q.push('crosses the bar line at step '+e.at)}
   for(const k of KEYS){const c=place(L,k[0]),[lo,hi]=span(L,c);if(lo<0||hi>17)q.push(k[0]+' frets '+lo+'–'+hi)}
   if(q.length)out.probs.push(L.name+': '+q.join('; '))}
  const last=LIB.reduce((m,x)=>x.added>m?x.added:m,'');
  LIB.filter(L=>L.added===last).forEach(L=>out.newest.push(L.lvl+' | '+L.name+' | '+L.ch.map(c=>c.lab+(c.q?':'+c.q:'')+'@'+c.at).join(' ')+' | '+preview(L)+' | '+L.tags.join(',')));
  out.last=last;
  /* which common chord moves have few licks yet (any key: same root step, same chord qualities), to aim the next batch */
  const mod=n=>((n%12)+12)%12,QN={'':'',m:'m','7':'7',maj7:'maj7',m7:'m7','6':'6',m6:'m6',aug:'+',mM7:'m(maj7)',dim:'°',m7b5:'m7♭5'},have={};
  for(const L of LIB){const sg=[];for(const c of L.ch){const l=sg[sg.length-1];if(l&&l.semi===c.semi&&l.q===c.q)continue;sg.push(c)}
   for(let k=0;k+1<sg.length;k++){const key=mod(sg[k+1].semi-sg[k].semi)+'|'+sg[k].q+'|'+sg[k+1].q;have[key]=(have[key]||0)+1}}
  const D=[[0,''],[2,'m'],[4,'m'],[5,''],[7,''],[9,'m'],[7,'7'],[10,''],[8,''],[5,'m'],[2,'7'],[4,'7'],[9,'7'],[0,'maj7'],[2,'m7'],[5,'maj7'],[9,'m7']],DG=['1','♭2','2','♭3','3','4','♭5','5','♭6','6','♭7','7'];
  const lab=([r,q])=>DG[r]+(/^\d/.test(QN[q])?'('+QN[q]+')':QN[q]),moves=[];for(const a of D)for(const b of D){if(a[0]===b[0])continue;const key=mod(b[0]-a[0])+'|'+a[1]+'|'+b[1];moves.push([lab(a)+' → '+lab(b),have[key]||0])}
  out.gaps=moves.sort((x,y)=>x[1]-y[1]).slice(0,14).map(m=>m[0]+' ('+m[1]+')').join(', ');
  return out});
 r.probs.forEach(x=>say(false,x));
 // the site's reader (no eval) must read every lick the same way
 global.window={GL_APP_SRC:{licks:src},addEventListener(){}};global.document={getElementById:()=>null,readyState:'complete',addEventListener(){},querySelectorAll:()=>[],contains:()=>false};
 eval(fs.readFileSync(path.join(__dirname,'prog-licks.js'),'utf8'));
 const mine=window.GuitarLabLicks.load().map(L=>L.name);
 say(mine.length===r.n&&mine.every((n,i)=>n===r.names[i]),`the site reads ${mine.length} licks, the page has ${r.n}`);
 console.log('Common moves with the fewest licks (counted in any key): '+r.gaps);
 console.log('Newest batch ('+r.last+'):');r.newest.forEach(x=>console.log('  '+x));
 console.log(bad?'FAILED':'OK',r.n,'licks');await b.close();process.exit(bad?1:0)})();
