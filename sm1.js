// 3 Dec 2026: Fills & connections, Simple view (fills by genre) — desktop + phone
const {chromium}=require('playwright');
const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};let fails=0;
const SHOT=(process.env.GL_SHOTS||require('os').tmpdir())+'/';
const SC={blues:[0,3,5,6,7,10],minorPent:[0,3,5,7,10],majorPent:[0,2,4,7,9],dorian:[0,2,3,5,7,9,10]};
(async()=>{const b=await chromium.launch();const errs=[];
for(const [w,h,nm] of [[1440,1000,'d'],[390,844,'m']]){
const ctx=await b.newContext({viewport:{width:w,height:h}});const p=await ctx.newPage();
p.on('pageerror',e=>errs.push(nm+' PAGEERR '+e.message));p.on('console',m=>{if(m.type()==='error'&&!/file:|net::/.test(m.text()))errs.push(nm+' console '+m.text().slice(0,160))});
await p.goto('file://'+process.cwd()+'/current.html');await p.waitForTimeout(1500);const H=(f,a)=>p.evaluate(f,a);
await H(()=>document.querySelector('#lab nav button[data-tab=transLab]').click());await p.waitForTimeout(800);
const vis=sel=>H(s=>{const e=document.querySelector(s);if(!e)return false;const r=e.getBoundingClientRect();return r.width>0&&r.height>0},sel);
const wait=()=>p.waitForFunction(()=>!document.getElementById('sfNew').disabled,null,{timeout:20000});
// 1 Simple first: genres, a few options, the detailed parts tucked away; Reset stays in the bar, Workspace detail steps aside here
ok(await vis('#sfPanel')&&!await vis('#mfComposer')&&!await vis('#transLab .studioSide')&&!await vis('#mfChain')&&!await vis('#mfOpenPos'),nm+': opens in Simple: genre panel shown, the detailed composer, chord cards, chain and open-position fold hidden');
ok(await vis('#tsPhraseTitle')&&await vis('#tsTab'),nm+': the fill (tab, play) stays under it');
ok(await vis('#legacy-detail-bar .glReset')&&!await vis('#legacy-detail-bar>.segmented'),nm+': ↺ Reset still in the top bar; Workspace detail gives way to Simple / Detailed on this page');
const genres=await H(()=>[...document.querySelectorAll('#sfGenres [data-genre]')].map(b=>b.dataset.genre));
ok(genres.length===15&&genres.includes('blues')&&genres.includes('rock')&&genres.at(-1)==='surprise',nm+': 14 genres + Surprise me · '+genres.join(' '));
ok(await H(()=>['sfKey','sfScale','sfLevel','sfLength','sfOpenPos'].every(id=>document.getElementById(id))),nm+': options: key, scale, how hard, how long, open position');
// 2 every genre makes a fill with its story
const list=nm==='d'?genres:['blues','funk','jazz','spanish','surprise'];let made=0,bad=[];
for(const g of list){await H(g=>document.querySelector('#sfGenres [data-genre="'+g+'"]').click(),g);await wait();
 const r=await H(()=>({story:document.getElementById('sfStory').innerText,ev:GuitarLabSimpleFills.events().length,last:GuitarLabSimpleFills.last(),on:document.querySelector('#sfGenres .on')?.dataset.genre}));
 const G=await H(g=>(GuitarLabRandomizer.genres.find(x=>x.id===g)||{}).name||'Surprise',g);
 if(r.ev>2&&r.last&&r.on===g&&(g==='surprise'?/^Surprise · /.test(r.story):r.story.startsWith(G+' in ')))made++;else bad.push(g+': '+r.story.slice(0,80));}
ok(made===list.length,nm+': every genre tapped makes a fill named for it ('+made+'/'+list.length+')'+(bad.length?' · '+bad.join(' | '):''));
// 3 ✦ New fill: something new every time, in the genre's vocabulary
await H(()=>document.querySelector('#sfGenres [data-genre="blues"]').click());await wait();
const seen=new Set(),styles=new Set();for(let k=0;k<6;k++){await H(()=>document.getElementById('sfNew').click());await wait();const L=await H(()=>GuitarLabSimpleFills.last());seen.add(L.story.key+' '+L.story.from+' '+L.story.to+' '+L.settings.tech+' '+L.settings.rhythm);styles.add(L.story.styleId)}
ok(seen.size>=5,nm+': six New fill presses give '+seen.size+' different fills (key, chords, technique, rhythm)');
ok([...styles].every(s=>['blues','shuffle'].includes(s)),nm+': all from the blues vocabulary · '+[...styles].join(', '));
const story=await H(()=>document.getElementById('sfStory').innerText);
ok(/→/.test(story)&&/Scale: /.test(story)&&/BPM/.test(story)&&/Blues: /.test(story),nm+': the story says chords, move, scale, feel, tempo and why · '+story.replace(/\n/g,' | ').slice(0,180));
ok(!/[IV]{2,}|\b\dm\b/.test(story),nm+': bare degrees in the story');
// 3b blues sounds like blues: most fills bend into a note; ☆ Keep it saves to the phrase notebook
await H(()=>document.querySelector('#sfGenres [data-genre="blues"]').click());await wait();let bends=0;
for(let k=0;k<20;k++){if(k)await H(()=>document.getElementById('sfNew').click()),await wait();if(await H(()=>GuitarLabSimpleFills.events().some(e=>(e.notes||[]).some(n=>n.g&&n.g[0]==='b'))))bends++}
ok(bends>=12,nm+': blues fills bend into notes ('+bends+'/20)');
const nb=await H(()=>JSON.parse(localStorage.getItem('guitarlab-pro-phrases-v1')||'[]').length);await H(()=>document.getElementById('sfKeep').click());await p.waitForTimeout(200);
const kept=await H(()=>({n:JSON.parse(localStorage.getItem('guitarlab-pro-phrases-v1')||'[]').length,last:JSON.parse(localStorage.getItem('guitarlab-pro-phrases-v1')||'[]').map(x=>x.name||x.title||'').join(' | '),st:document.getElementById('sfStatus').textContent}));
ok(kept.n===nb+1&&/Blues in /.test(kept.last)&&/Kept in your phrase notebook/.test(kept.st),nm+': ☆ Keep it adds the fill to the phrase notebook, named for it · '+kept.st.slice(0,90));
// 4 a fixed key
await H(()=>{const k=document.getElementById('sfKey');k.value='9|minor';k.dispatchEvent(new Event('change'))});await wait();
let keys=[];for(const g of ['blues','rock','jazz','spanish']){await H(g=>document.querySelector('#sfGenres [data-genre="'+g+'"]').click(),g);await wait();keys.push(await H(()=>GuitarLabSimpleFills.last().story.key+' / '+document.getElementById('tsKey').value))}
ok(keys.every(k=>/^A minor \/ 9\|minor$/.test(k)),nm+': Key A minor holds for every genre · '+keys.join(', '));
ok(await H(()=>/Usual jazz|Usual spanish/i.test(document.getElementById('sfKey').options[0].textContent)),nm+': the key menu names the genre');
// 5 a fixed scale: every melody note in it
await H(()=>document.querySelector('#sfGenres [data-genre="blues"]').click());await wait();
await H(()=>{const s=document.getElementById('sfScale');s.value='minorPent';s.dispatchEvent(new Event('change'))});await wait();
let inS=0,tot=0,names=new Set();for(let k=0;k<4;k++){if(k)await H(()=>document.getElementById('sfNew').click()),await wait();
 const r=await H(()=>({ev:GuitarLabSimpleFills.events(),cur:GuitarLabSimpleFills.current()}));names.add(r.cur.scaleName);
 for(const e of r.ev)for(const n of e.notes||[])if(n.role==='melody'){tot++;if(SC.minorPent.includes(((n.m-9)%12+12)%12))inS++}}
ok(tot>8&&inS===tot&&[...names].every(n=>/A minor pentatonic/.test(n)),nm+': Scale minor pentatonic in A minor: '+inS+'/'+tot+' melody notes in it · '+[...names].join(', '));
ok(await H(()=>/A minor pentatonic \(A C D E G\)/.test(document.getElementById('sfStory').innerText)),nm+': the story spells the scale');
const suits=await H(()=>[...document.querySelectorAll('#sfScale optgroup')][0]?.label+': '+[...document.querySelector('#sfScale optgroup').children].map(o=>o.value).join(' '));
ok(/Suits blues/.test(suits)&&!/majorBlues|majorPent/.test(suits),nm+': in a minor key, the scales suggested for blues are the minor ones · '+suits);
await H(()=>{const s=document.getElementById('sfScale');s.value='genre';s.dispatchEvent(new Event('change'));const k=document.getElementById('sfKey');k.value='auto';k.dispatchEvent(new Event('change'))});await wait();
// 6 open position: frets 0–4, open chords
await H(()=>document.getElementById('sfOpenPos').click());await wait();let maxF=0,opens=0,ok6=0;
for(const g of ['folk','blues','pop','country']){await H(g=>document.querySelector('#sfGenres [data-genre="'+g+'"]').click(),g);await wait();const ev=await H(()=>GuitarLabSimpleFills.events());if(ev.length)ok6++;for(const e of ev)for(const n of e.notes||[]){maxF=Math.max(maxF,n.f);if(n.f===0)opens++}}
ok(ok6===4&&maxF<=4&&opens>0,nm+': Open position: 4/4 genres made fills, highest fret '+maxF+', '+opens+' open-string notes');
ok(await H(()=>document.getElementById('mfOpen').value==='feature'),nm+': it turns on Open-string embellishments behind the scenes');
await H(()=>document.getElementById('sfOpenPos').click());await wait();
// 7 how long / how hard
const cnt=async v=>{await H(v=>document.querySelector('#sfLength [data-v="'+v+'"]').click(),v);await wait();const xs=[];for(let k=0;k<3;k++){if(k)await H(()=>document.getElementById('sfNew').click()),await wait();xs.push(await H(()=>GuitarLabSimpleFills.events().filter(e=>(e.notes||[]).some(n=>n.role==='melody')).length))}return xs};
const sh=await cnt('short'),lo=await cnt('long');ok(Math.max(...sh)<=7&&Math.min(...lo)>=9,nm+': Short '+sh.join('/')+' melody notes, Long '+lo.join('/'));
await H(()=>document.querySelector('#sfLength [data-v="medium"]').click());await wait();
await H(()=>document.querySelector('#sfLevel [data-v="easy"]').click());await wait();const ez=await H(()=>GuitarLabSimpleFills.last().settings.texture);
ok(ez==='single',nm+': Easy keeps to single notes · '+ez);
await H(()=>document.querySelector('#sfLevel [data-v="medium"]').click());await wait();
// 8 play / stop from the panel
await H(()=>document.getElementById('sfPlay').click());await p.waitForTimeout(900);
ok(await H(()=>/Playing|Preparing|Attack/.test(document.getElementById('tsNowPlaying').textContent)),nm+': ▶ Play plays it · '+await H(()=>document.getElementById('tsNowPlaying').textContent.slice(0,50)));
await H(()=>document.getElementById('sfStop').click());await p.waitForTimeout(200);
ok(await H(()=>/Stopped/.test(document.getElementById('tsNowPlaying').textContent)),nm+': ■ Stop stops it');
// 9 Another idea → (under the tab) keeps the chords
const before=await H(()=>GuitarLabSimpleFills.last().story.from+'→'+GuitarLabSimpleFills.last().story.to+' '+document.getElementById('tsKey').value);
const tab0=await H(()=>document.getElementById('tsTab').innerText);await H(()=>document.getElementById('mfResultNext').click());await p.waitForTimeout(300);
ok(await H(()=>document.getElementById('tsTab').innerText)!==tab0&&await H(()=>document.getElementById('tsKey').value)===before.split(' ').at(-1),nm+': Another idea → gives a new line over the same chords');
await p.screenshot({path:SHOT+'sm1-'+nm+'.png'});
// 10 Detailed shows every setting behind it, and back
const pal=await H(()=>GuitarLabSimpleFills.last().settings.palette);const g0=await H(()=>GuitarLabSimpleFills.state().genre);
await H(()=>document.getElementById('sfToDetail').click());await p.waitForTimeout(500);
ok(await vis('#mfComposer')&&await vis('#transLab .studioSide')&&!await vis('#sfPanel')&&await vis('#tsExportPhrase'),nm+': Every setting behind it → opens Detailed: composer, chord cards and export back');
ok(await H(p=>document.getElementById('mfPalette').value===p,pal)&&await H(()=>/Every setting behind your/.test(document.getElementById('tsGenerateStatus').textContent)),nm+': Detailed shows the scale it used ('+pal+') and says so');
await p.reload();await p.waitForTimeout(1500);await H(()=>document.querySelector('#lab nav button[data-tab=transLab]').click());await p.waitForTimeout(600);
ok(await vis('#mfComposer')&&!await vis('#sfPanel'),nm+': the view is remembered after reloading');
await H(()=>document.querySelector('[data-sf-view=simple]').click());await p.waitForTimeout(300);
ok(await vis('#sfPanel')&&await H(g=>document.querySelector('#sfGenres .on')?.dataset.genre===g,g0),nm+': back to Simple, '+g0+' still chosen');
// 11 ↺ Reset puts the Simple choices back, the view stays
await H(()=>{document.querySelector('#sfGenres [data-genre="jazz"]').click()});await wait();await H(()=>{const k=document.getElementById('sfKey');k.value='2|major';k.dispatchEvent(new Event('change'))});await wait();
await H(()=>window.GuitarLabResets.transLab.fn());await p.waitForTimeout(300);
ok(await H(()=>GuitarLabSimpleFills.state().genre==='blues'&&GuitarLabSimpleFills.state().key==='auto'&&document.getElementById('sfKey').value==='auto'&&GuitarLabSimpleFills.view()==='simple'),nm+': ↺ Reset puts genre and key back and stays in Simple');
ok(!await H(()=>document.documentElement.scrollWidth>innerWidth+1),nm+': no sideways scroll');
await ctx.close()}
ok(!errs.length,'no errors'+(errs.length?' · '+errs.slice(0,5).join(' | '):''));
console.log(fails?'ERRORS: '+fails:'ERRORS: none');await b.close()})();
