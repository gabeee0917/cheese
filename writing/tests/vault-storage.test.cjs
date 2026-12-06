const test = require('node:test');
const assert = require('node:assert/strict');
const createStorage = require('../dist/assets/vault-storage.js');
const model = require('../dist/assets/vault-development-model.js');

function legacy() {
  return {
    version:1,edition:'archive',items:[
      {id:'call',name:'Written riff',custom:{colour:'amber'},notes:[
        {id:'held',t:0,d:2,s:0,f:5,v:.77,x:{lr:true,olderTouch:'light'},fingering:'thumb'},
        {id:'second',t:.5,d:.25,s:2,f:3,v:.58,x:{pick:'u'}},
        {id:'unreadable-note',annotation:'kept by a different editor'}
      ],marks:[{id:'chord',lane:'chord',t:0,text:'Am',notation:'old'}],comments:[
        {id:'lyric',t0:0,t1:1,text:'answer here',star:true}
      ],lab:{sourceKind:'vault',customField:7}},
      {id:'branch',name:'Saved answer',notes:[],lab:{sourceId:'call',branchLabel:'Answer',recipe:{seed:61}},futureField:['a','b']},
      {id:'outside',name:'Unrelated riff',unrecognisedValues:[2,null]}
    ]
  };
}
function fixture(initial=legacy()) {
  const disk={value:typeof initial==='string'?initial:JSON.stringify(initial,null,2),writes:0,fail:false};
  const open=()=>createStorage(()=>disk.value,raw=>{
    if(disk.fail)throw new Error('quota');disk.value=raw;disk.writes++;
  },model.sanitize);
  return {disk,open};
}

test('opening an older Vault and closing it after viewing does not write a byte',()=>{
  const {disk,open}=fixture(),initial=disk.value,tab=open(),items=tab.load();
  tab.save(items);
  assert.equal(disk.value,initial);assert.equal(disk.writes,0);
  disk.value=null;const empty=open();empty.save(empty.load());assert.equal(disk.value,null);
});

test('change only the edited fields, including on a previously saved note',()=>{
  const source=legacy(),{disk,open}=fixture(source),tab=open(),items=tab.load(),edit=items[0];
  edit.notes[0].x.strum='brushDown';delete edit.notes[0].x.lr;
  edit.notes.push({id:'hit',s:0,f:0,t:1.25,d:.125,v:.85,x:{thumbSlap:true,perc:true}});
  edit.lab.key=5;tab.save(items);
  const saved=JSON.parse(disk.value);
  assert.deepEqual(saved.items.slice(1),source.items.slice(1));
  assert.deepEqual(saved.items[0].notes[0],{...source.items[0].notes[0],x:{olderTouch:'light',strum:'brushDown'}});
  assert.deepEqual(saved.items[0].notes.slice(1,3),source.items[0].notes.slice(1));
  assert.deepEqual(saved.items[0].notes.at(-1),edit.notes.at(-1));
  assert.deepEqual(saved.items[0].marks,source.items[0].marks);
  assert.deepEqual(saved.items[0].comments,source.items[0].comments);
  assert.deepEqual(saved.items[0].lab,{...source.items[0].lab,key:5});
  assert.deepEqual(saved.items[0].custom,source.items[0].custom);
  assert.equal(saved.edition,source.edition);
  const final=disk.value;open().load();tab.save(items);assert.equal(disk.value,final);assert.equal(disk.writes,1);
});

test('two open editors preserve separate riff changes, a new branch and a deliberate deletion',()=>{
  const {disk,open}=fixture(),a=open(),b=open(),first=a.load(),second=b.load();
  first[1].name='Answer A';a.save(first);
  const standalone={id:'new',name:'New idea',notes:[]};
  second[0].name='Edited call';second.push(standalone);b.save(second);
  a.save(first.filter(item=>item.id!=='outside'));
  let raw=JSON.parse(disk.value);
  assert.deepEqual(raw.items.map(item=>item.name),['Edited call','Answer A','New idea']);
  standalone.name='New idea, revised';b.save(second);
  raw=JSON.parse(disk.value);
  assert.deepEqual(raw.items.map(item=>item.name),['Edited call','Answer A','New idea, revised']);
});

test('a stale copy cannot replace a saved edit, delete a newer riff or resurrect a deleted one',()=>{
  for(const operation of ['modify','delete','remote-delete']){
    const {disk,open}=fixture(),a=open(),b=open(),as=a.load(),bs=b.load();
    as[0].name='Written in the other tab';
    a.save(operation==='remote-delete'?as.slice(1):as);
    const protectedValue=disk.value;bs[0].name='Unsaved local edit';
    assert.throws(()=>b.save(operation==='delete'?bs.slice(1):bs),/Another tab/);
    assert.equal(disk.value,protectedValue);assert.equal(bs[0].name,'Unsaved local edit');
  }
});

test('unreadable data and future versions survive visits and attempted writes',()=>{
  for(const raw of ['{incomplete','null','{}','{"version":9,"items":[]}', '{"version":1,"items":[{"id":"same"},{"id":"same"}]}']){
    const {disk,open}=fixture(raw),tab=open();
    assert.throws(()=>tab.load());assert.throws(()=>tab.save([]));
    assert.equal(disk.value,raw);assert.equal(disk.writes,0);
  }
  const {disk,open}=fixture(),tab=open(),rows=tab.load();
  disk.value='corrupted elsewhere';rows[0].name='edit';
  assert.throws(()=>tab.save(rows));assert.equal(disk.value,'corrupted elsewhere');
});

test('quota errors leave both the collection and pending changes available for a retry',()=>{
  const {disk,open}=fixture(),tab=open(),rows=tab.load(),old=disk.value;
  rows[0].name='Retained edit';disk.fail=true;
  assert.throws(()=>tab.save(rows),/quota/);assert.equal(disk.value,old);
  disk.fail=false;tab.save(rows);assert.equal(JSON.parse(disk.value).items[0].name,'Retained edit');
});

test('older rows without IDs keep their unknown fields when first edited',()=>{
  const raw={items:[{name:'ID-less sketch',notes:[{s:3,f:5,t:1,d:1,x:{older:'nail'}}]}]};
  const {disk,open}=fixture(raw),tab=open(),rows=tab.load();
  rows[0].notes[0].x.strum='brushUp';tab.save(rows);
  const stored=JSON.parse(disk.value).items[0];
  assert.equal(stored.id,rows[0].id);assert.equal(stored.notes[0].id,rows[0].notes[0].id);
  assert.deepEqual(stored.notes[0].x,{older:'nail',strum:'brushUp'});
});
