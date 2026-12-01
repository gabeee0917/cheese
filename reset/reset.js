/* ===== ↺ Reset (25 Nov 2026): put a tool page back to how it opens the first time =====
   One button in the page's top bar (next to Workspace detail), shown only on pages that can reset. It asks first, in the bar
   itself, and says what stays (saved items are never touched). Pages register in window.GuitarLabResets[tabId] = {name, keeps, fn}.
   The generator and Fills & connections register from their own code; the pages below are reset through their own buttons
   and the values their controls have on a fresh visit. */
(()=>{'use strict';const W=window,D=document,R=W.GuitarLabResets=W.GuitarLabResets||{};
const $=id=>D.getElementById(id);
function set(id,v){const e=$(id);if(!e)return;if(e.type==='checkbox'){if(e.checked!==v){e.checked=v;e.dispatchEvent(new Event('change',{bubbles:true}))}return}
 if(String(e.value)===String(v))return;if(e.tagName==='SELECT'&&![...e.options].some(o=>o.value===String(v)))return;e.value=String(v);
 if(e.type==='range'||e.type==='number')e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}
const setAll=list=>list.forEach(([id,v])=>{try{set(id,v)}catch(e){}});
const click=el=>{const b=typeof el==='string'?D.querySelector(el):el;if(b&&!b.disabled)b.click()};
const stopIn=id=>D.querySelectorAll(`#${id} button`).forEach(b=>{if(/^■/.test(b.textContent.trim())&&b.offsetParent)try{b.click()}catch(e){}});
if(!R.harmonizer)R.harmonizer={name:'Melody harmonizer',keeps:'Your saved melodies, versions and Riff Vault stay, and ↶ Undo brings your melody back.',fn:()=>{stopIn('harmonizer');
 click('#hzClear');click(D.querySelector('#harmonizer button[title="Stop using these chords"]'));
 setAll([['hzTuneSel','0'],['hzCapoSel','0'],['hzKey','0'],['hzMode','major'],['hzTSSel','4/4'],['hzRhythm','note'],['hzEnding','home'],['hzVocab','sevenths'],['hzTexture','auto'],['hzPos','any'],['hzOpen',false],['hzBpm','72'],['hzSnapSel','auto'],['hzQSel','1'],['hzMulti',false],
  ['hzToneSel','clean'],['hzSpeedSel','1'],['hzStrumSel','down'],['hzClickChk',false],['hzCountChk',false],['hzFollowChk',true],['hzDynChk',false],['hzIvlChk',true],['hzVel','50'],['hzLenSel','1'],['hzHLWide',false],['hzHLSmooth',true],['hzHLHold',true],['hzHLSkip','0'],['hzHLPass',false],['hzLock',false],['hzLineChk',true],['hzSuggChk',false],['hzLoop',false],['hzPBPick','strum']]);
 const tx=$('hzText');if(tx){tx.value='3 2 1:2';click('#hzApply')}const id=$('hzIdeas');if(id)id.open=false;const st=$('hzStatus');if(st)st.textContent='Back to the defaults: the starter line in C major. Your saved melodies are still here, and ↶ Undo brings back what you had.'}};
if(!R.harmonic)R.harmonic={name:'Harmony map',keeps:'Your bookmarks stay. The chords you built on the map are cleared.',fn:()=>{stopIn('harmonic');click('#hmClearRoute');
 setAll([['hmKey','0'],['hmMode','major'],['hmRoot','0'],['hmQuality','maj9'],['hmLens','family'],['hmLimit','8'],['hmColor','extended'],['hmAnnotMode','focus'],['hmNeonWalkMode','acw'],['hmNeonWalkLen','2'],['hmNeonFlavour','triads'],['hmNeonRing','none'],['hmNeonLabels','names'],
  ['modFrom','0|major'],['modTo','7|major'],['hmCompareA','0|maj9'],['hmCompareB','7|9'],['wnKey','0|major'],['wnRoot','9'],['wnQual','m9'],['wnAddRoot','2'],['wnAddQual','m9'],['vlARoot','7'],['vlAQual','7'],['vlAGrip','0'],['vlBRoot','0'],['vlBQual','maj7'],['vlBGrip','0'],['vlGuideOnly',false],['vlResolve',false],['hmFromGrip','factory'],['hmToGrip','factory'],['hmTempo','85'],['cyDir','7'],['cyBars','2'],['cyShow','names'],['cyClick',true]])}};
if(!R.explorer)R.explorer={name:'Chord shapes',keeps:'Your saved shapes stay.',fn:()=>{stopIn('explorer');
 setAll([['exKey','5'],['exScale','major'],['exRoot','5'],['exQuality','maj9'],['exBass','any'],['exOpen','any'],['exStrings','all'],['exFamily','any'],['exDifficulty','intermediate'],['exSpan','4'],['exArea','all'],['exAllTones',false],['exCaged',false],['exTargetRoot','7'],['exTargetQuality','m9'],['exPriority','motion']]);
 const sy=$('exSymbol');if(sy&&sy.value!=='Fmaj9'){sy.value='Fmaj9';sy.dispatchEvent(new Event('input',{bubbles:true}));sy.dispatchEvent(new Event('change',{bubbles:true}))}}};
if(!R.backing)R.backing={name:'Backing band',keeps:'Your saved tracks stay.',fn:()=>{stopIn('backing');
 setAll([['btGenre','pop'],['btKey','7'],['btMode','major'],['btProg','p1'],['btColour','tri'],['btMeter','4/4'],['btFeel','studio'],['btTempo','100'],['btSwing','0'],['btReverb','0.18'],['btFills','4'],['btCountIn',true],['btClick',false],['btTrain',false],['btTrainStep','4'],['btTrainEvery','2'],['btTrainMax','160'],['btExportLoops','2'],
  ['btOn_drums',true],['btSt_drums','pop'],['btTo_drums','acoustic'],['btVol_drums','0.8'],['btOn_bass',true],['btSt_bass','eighths'],['btTo_bass','finger'],['btVol_bass','0.8'],['btOn_gtr',true],['btSt_gtr','strumPop'],['btTo_gtr','clean'],['btLvl_gtr','tri'],['btVol_gtr','0.8'],['btOn_keys',false],['btSt_keys','pad'],['btTo_keys','pad'],['btVol_keys','0.7']])}};
/* the button */
let ui=null,timer=null;
function activeTab(){for(const id of Object.keys(R)){const t=$(id);if(t&&t.classList.contains('active'))return id}return null}
function build(){const bar=$('legacy-detail-bar');if(!bar||ui)return;ui=D.createElement('div');ui.className='glReset';ui.innerHTML='<button type="button" class="glResetBtn" id="glResetBtn" title="Put this page back to how it opens the first time">↺ Reset</button><span class="glResetAsk" id="glResetAsk" hidden><span id="glResetQ"></span><button type="button" class="glResetGo" id="glResetGo">Reset</button><button type="button" class="glResetNo" id="glResetNo">Cancel</button></span><span class="glResetDone" id="glResetDone" role="status" aria-live="polite"></span>';
 bar.prepend(ui);$('glResetBtn').addEventListener('click',ask);$('glResetNo').addEventListener('click',close);$('glResetGo').addEventListener('click',go);sync()}
function ask(){const id=activeTab();if(!id)return;$('glResetQ').textContent=`Reset ${R[id].name} to how it first opens? ${R[id].keeps}`;$('glResetAsk').hidden=false;$('glResetBtn').hidden=true;$('glResetDone').textContent='';$('glResetGo').focus()}
function close(){if(!ui)return;$('glResetAsk').hidden=true;$('glResetBtn').hidden=!activeTab()}
function go(){const id=activeTab();close();if(!id)return;try{R[id].fn()}catch(e){console.warn('reset',e)}$('glResetDone').textContent=`${R[id].name} is back to its defaults.`;clearTimeout(timer);timer=setTimeout(()=>{if(ui)$('glResetDone').textContent=''},6000)}
function sync(){if(!ui)return;const id=activeTab();ui.hidden=!id;if(!id){close()}else if($('glResetAsk').hidden)$('glResetBtn').hidden=false}
function init(){build();if(!ui)return;Object.keys(R).forEach(id=>{const t=$(id);if(t)new MutationObserver(()=>{close();$('glResetDone').textContent='';sync()}).observe(t,{attributes:true,attributeFilter:['class']})});sync()}
if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',()=>setTimeout(init,0));else setTimeout(init,0);
W.GuitarLabReset={run:id=>{if(R[id])R[id].fn()},sync};
})();
