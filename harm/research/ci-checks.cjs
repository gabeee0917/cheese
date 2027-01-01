/* Run the existing checklist in isolated CI shards; keep every result. */
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'../..');
function discover(){
 const sh=fs.readFileSync(path.join(root,'runall.sh'),'utf8');
 const line=sh.match(/^node --test (.+?) \|\|/m),loop=sh.match(/for t in (.+?); do/);
 if(!line||!loop)throw Error('Cannot read the existing runall checklist');
 const names=[...sh.matchAll(/^node (hz\d+\.js) \|\|/gm)].map(m=>m[1].slice(0,-3)).concat(loop[1].split(/\s+/));
 if(names.some(n=>!/^[a-z][a-z0-9]*$/i.test(n))||new Set(names).size!==names.length)throw Error('Invalid or duplicate native check');
 const focused=line[1].split(/\s+/);if(focused.some(n=>!/^hz\d+\.js$/.test(n)))throw Error('Invalid focused check');
 return {units:[{name:'ci-runner',cwd:root,args:['--test','harm/research/ci-checks.test.cjs']},{name:'focused',cwd:root,args:['--test',...focused]},
  {name:'writing',cwd:path.join(root,'writing'),args:['--test',...fs.readdirSync(path.join(root,'writing/tests')).filter(n=>n.endsWith('.test.cjs')).sort().map(n=>'tests/'+n)]}],
  native:names.map(name=>({name,cwd:root,args:[name+'.js']}))};
}
function select(plan,group,shard='1/1'){
 if(group==='units')return plan.units;
 if(group!=='native')throw Error('Use --group=units or --group=native');
 const parts=shard.match(/^(\d+)\/(\d+)$/);if(!parts)throw Error('Use a 1-based shard such as 1/4');
 const [i,n]=parts.slice(1).map(Number);if(n<1||n>16||i<1||i>n)throw Error('Invalid shard');
 return plan.native.filter((_,k)=>k%n===i-1);
}
function classify(name,code,output){
 const failed=output.split(/\r?\n/).filter(s=>s.startsWith('FAIL '));
 const known=failed.filter(s=>name==='fontui'&&/^FAIL (list rows drawn in Helvetica|hint drawn in Helvetica):/.test(s));
 const scans=output.split(/\r?\n/).filter(s=>/^\s*errors:\s*[1-9]/.test(s));
 const scanKnown=scans.filter(s=>name==='fontchk'&&/^\s*errors: 1 console Unsafe attempt to load URL file:/.test(s));
 const unexpected=failed.filter(s=>!known.includes(s)).concat(scans.filter(s=>!scanKnown.includes(s)));
 return {ok:code===0&&unexpected.length===0&&!/^PAGEERR\b/m.test(output)&&!/^ERRORS:\s*(?!none\b|0\b)\S+/m.test(output),limitations:known.concat(scanKnown),failures:unexpected};
}
function main(){
 const args=Object.fromEntries(process.argv.slice(2).map(s=>{const i=s.indexOf('=');return [s.slice(2,i),s.slice(i+1)]}));
 const plan=discover();if(process.argv.includes('--list')){console.log(JSON.stringify(plan));return}
 const jobs=select(plan,args.group,args.shard),directory=path.join(root,'test-results/harmonizer',args.group+'-'+(args.shard||'1-1').replace('/','-'));
 fs.mkdirSync(directory,{recursive:true});
 const digest=()=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'current.html'))).digest('hex'),frozen=digest();
 console.log('Built page SHA-256: '+frozen);
 const report={group:args.group,shard:args.shard||'1/1',commit:process.env.GITHUB_SHA||null,htmlSha256:frozen,results:[]};
 let failures=0;
 for(const job of jobs){
  if(digest()!==frozen)throw Error('The built page changed during checks');
  const start=Date.now(),r=spawnSync(process.execPath,job.args,{cwd:job.cwd,env:process.env,encoding:'utf8',timeout:600000,maxBuffer:16*1024*1024});
  const output=(r.stdout||'')+(r.stderr||'')+(r.error?'\n'+r.error.message:'');const code=r.status??1;
  fs.writeFileSync(path.join(directory,job.name+'.log'),output);
  const checked=classify(job.name,code,output),row={name:job.name,code,seconds:(Date.now()-start)/1000,...checked};
  report.results.push(row);if(!checked.ok)failures++;
  fs.writeFileSync(path.join(directory,'report.json'),JSON.stringify(report,null,2));
  console.log((checked.ok?'PASS ':'FAIL ')+job.name+' '+row.seconds+'s'+(checked.limitations.length?' (known missing-font limits)':''));
  for(const line of checked.limitations)console.log('LIMIT '+line);
  if(!checked.ok)console.log(output.slice(-12000));
 }
 if(process.env.GITHUB_STEP_SUMMARY){const limited=report.results.filter(r=>r.limitations.length);
  fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY,'\n### '+args.group+' '+report.shard+'\n\nBuilt page: '+frozen+'\n\nChecks: '+jobs.length+'; failures: '+failures+'.\n'+limited.map(r=>'\nKnown limit '+r.name+': '+r.limitations.join('; ')).join('')+'\n');
 }
 process.exitCode=failures?1:0;
}
module.exports={discover,select,classify};
if(require.main===module)main();
