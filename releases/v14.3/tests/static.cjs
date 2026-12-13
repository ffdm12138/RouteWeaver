'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),vm=require('node:vm'),assert=require('node:assert/strict'),cp=require('node:child_process');
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads');
const f=require('./current-fixture.cjs'),index=require('./domain-index.cjs'),old=require('../validation/inputs/v14.2-baseline/tests/fixture.cjs'),cases=require('./cases.cjs').cases;
const domestic=require('./domestic-contract.cjs');
const read=n=>JSON.parse(fs.readFileSync(f.local(n),'utf8'));
const lock=read('data/rule-sources.lock.json'),policy=read('data/rules/embedded-policy.json'),manifest=read('metadata/balanced-sources.json'),network=read('validation/network-review/manifest.json');
const mrsProof=read('validation/network-review/native-domain-mrs.json');
const releaseReviewFile = 'data/rules/meta-release-20261205.json';
const releaseReview = read(releaseReviewFile);
const previousLock = read(releaseReview.previousLock.file);
const previousSources = new Map(previousLock.sources.map(source => [source.id, source]));

function classicalRows(path) {
 const rows = fs.readFileSync(f.local(path), 'utf8').split(/\r?\n/).map(row => row.trim())
  .filter(row => row && !row.startsWith('#') && row !== 'payload:');
 return [...new Set(rows.map(row => {
  const value = row.replace(/^-\s+/, '');
  if (value.startsWith('"')) return JSON.parse(value);
  if (value.startsWith("'") && value.endsWith("'")) return value.slice(1, -1).replaceAll("''", "'");
  return value;
 }))].sort();
}
const directDns=['https://223.5.5.5/dns-query#DIRECT','https://223.6.6.6/dns-query#DIRECT','https://doh.pub/dns-query#DIRECT'];
const eduBypass=['2001:250::/32','2001:da8::/32','2001:cc0::/32'];
const reviewedChanges=read('data/rules/company-supplement.json').additions;
function revisedCompany(host){return domestic.addedServiceGroup(host)||reviewedChanges.find(a=>{const[k,h]=f.split(a.row);return host===h||k==='DOMAIN-SUFFIX'&&host.endsWith('.'+h);})?.group;}
const tailscaleDNS=host=>{
 if(host==='ts.net'||host.endsWith('.ts.net'))return 'system';
 if(host==='tailscale.com'||host.endsWith('.tailscale.com'))return 'DIRECT';
};
const sameStrArr=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
function empty(model,only){return {...model,sources:new Map([...model.sources].map(([name,rows])=>[name,model.config['rule-providers'][name].type!=='inline'&&(!only||only.has(name))?[]:rows]))};}
const missingBusinessIds=new Set(lock.sources.filter(s=>s.id.startsWith('v12r-domain-')&&!['cn','private','category-doh','douyin','apple_at_cn','google_at_cn','microsoft_at_cn','steam_at_cn'].includes(s.id.slice(12))).map(s=>s.id));

function evaluateChunk(platforms,hostsSlice,criticalSlice){
 const baseline=old.load('android'),originalRoute=index.indexRoute(baseline),originalDNS=index.indexDNS(baseline);
 const baselineRoute=(host,protocol='TCP',supported=true)=>{if(tailscaleDNS(host))return {group:'DIRECT',policy:'DIRECT'};const group=revisedCompany(host);return group?{group,policy:protocol==='UDP'&&!supported?'REJECT':group}:originalRoute(host,protocol,supported);};
 const baselineDNS=host=>{const group=tailscaleDNS(host)||revisedCompany(host);return group?{groups:[group]}:originalDNS(host);};
 const evals=Object.fromEntries(platforms.map(platform=>{
  const model=f.load(platform),cold=empty(model),partial=empty(model,missingBusinessIds);
  return [platform,{
   normal:index.indexRoute(model),dns:index.indexDNS(model),
   coldRoute:index.indexRoute(cold),coldDNS:index.indexDNS(cold),
   partialRoute:index.indexRoute(partial),
   mismatches:[],coldMismatches:[],lossFailure:null,
   normalRouting:0,normalDNS:0,criticalColdRouting:0,criticalColdDNS:0,
  }];
 }));
 for(let i=0;i<hostsSlice.length;i++){
  const host=hostsSlice[i],expGroup=domestic.expectedRoute(host,'TCP',true,baselineRoute).group,expDns=domestic.expectedDNS(host,baselineRoute,baselineDNS);
  for(const platform of platforms){
   const st=evals[platform];
   const b=st.normal(host);if(expGroup!==b.group&&st.mismatches.length<24)st.mismatches.push({host,expected:expGroup,after:b.group,rule:b.rule,member:b.member});st.normalRouting++;
   const actualDNS=st.dns(host);if(!sameStrArr(expDns,actualDNS.groups)&&st.mismatches.length<24)st.mismatches.push({host,beforeDNS:expDns,afterDNS:actualDNS.groups,key:actualDNS.key});st.normalDNS++;
  }
 }
 for(let i=0;i<criticalSlice.length;i++){
  const host=criticalSlice[i],expBase=domestic.expectedRoute(host,'TCP',true,baselineRoute),expDns=domestic.expectedDNS(host,baselineRoute,baselineDNS);
  const expTcpTrue=domestic.expectedRoute(host,'TCP',true,baselineRoute).policy;
  const expTcpFalse=domestic.expectedRoute(host,'TCP',false,baselineRoute).policy;
  const expUdpTrue=domestic.expectedRoute(host,'UDP',true,baselineRoute).policy;
  const expUdpFalse=domestic.expectedRoute(host,'UDP',false,baselineRoute).policy;
  const checkLoss=!['DIRECT','国内网站','漏网之鱼','REJECT'].includes(expBase.group);
  for(const platform of platforms){
   const st=evals[platform];
   const checks=[['TCP',true,expTcpTrue],['TCP',false,expTcpFalse],['UDP',true,expUdpTrue],['UDP',false,expUdpFalse]];
   for(const [protocol,supported,expPol]of checks){
    const actual=st.coldRoute(host,protocol,supported);
    if(expPol!==actual.policy&&st.coldMismatches.length<24)st.coldMismatches.push({host,protocol,supported,before:expPol,after:actual.policy,rule:actual.rule});
    st.criticalColdRouting++;
   }
   const b=st.coldDNS(host);if(!sameStrArr(expDns,b.groups)&&st.coldMismatches.length<24)st.coldMismatches.push({host,beforeDNS:expDns,afterDNS:b.groups,key:b.key});st.criticalColdDNS++;
   if(checkLoss&&!st.lossFailure){const got=st.partialRoute(host).group;if(got!==expBase.group)st.lossFailure={host,expected:expBase.group,actual:got};}
  }
 }
 const out={};
 for(const platform of platforms){
  const st=evals[platform];
  out[platform]={mismatches:st.mismatches,coldMismatches:st.coldMismatches,lossFailure:st.lossFailure,
   normalRouting:st.normalRouting,normalDNS:st.normalDNS,criticalColdRouting:st.criticalColdRouting,criticalColdDNS:st.criticalColdDNS};
 }
 return out;
}

if(!isMainThread){
 parentPort.postMessage(evaluateChunk(workerData.platforms,workerData.hostsSlice,workerData.criticalSlice));
}else{
const report={version:'14.3',date:'2026-10-12',revision:'balanced-r1',status:'RUNNING',scope:'Finite full reviewed inventories, critical empty/partial providers, metadata and object bridge; native core/device are separate',checks:[],failures:[],platforms:[],sourceFiles:[]};
const check=(name,fn)=>{try{fn();report.checks.push(name);}catch(e){report.failures.push({name,error:e.stack});}};
const baseline=old.load('android');
check('immutable-full-V14.2-before-bytes',()=>{for(const e of read('validation/inputs/v14.2-baseline/manifest.json').files)assert.equal(f.sha(f.local('validation/inputs/v14.2-baseline/'+e.file)),e.sha256,e.file);});
 check('52-fresh-pinned-downloads-plus-two-domain-MRS-and-classifier-bindings', () => {
  assert.equal(network.status, 'PINNED_REMOTE_BYTES_VERIFIED');
  assert.equal(network.sourceCount, 52);
  for (const entry of network.observations) {
   assert.equal(entry.byteMatch, true, entry.id);
   assert.equal(f.sha(f.local(entry.downloadFile)), entry.expectedSHA256, entry.id);
  }
  assert.equal(mrsProof.status, 'PINNED_MRS_DOWNLOAD_DECODE_PASS');
  assert.equal(releaseReview.schema, 1);
  assert.equal(releaseReview.repository, 'MetaCubeX/meta-rules-dat');
  assert.equal(releaseReview.tag, 'latest');
  assert.match(releaseReview.commit, /^[a-f0-9]{40}$/);
  assert.equal(releaseReview.previousLock.sha256, f.sha(f.local(releaseReview.previousLock.file)));
  assert.equal(releaseReview.activeLockSHA256, f.sha(f.local('data/rule-sources.lock.json')));
  assert.deepEqual(
   [...Object.keys(releaseReview.approved), ...Object.keys(releaseReview.deferred)].sort(),
   lock.sources.map(source => source.id).sort(),
  );
  for (const source of lock.sources) {
   const previous = previousSources.get(source.id);
   assert.ok(previous, source.id);
   assert.ok(network.observations.some(e => e.url === previous.url && e.expectedSHA256 === previous.sha256) ||
    mrsProof.observations.some(e => e.url === previous.url && e.sha256 === previous.sha256), source.id);
   assert.match(source.url, /^https:\/\/raw\.githubusercontent\.com\/MetaCubeX\/meta-rules-dat\/[a-f0-9]{40}\//);
   assert.equal(f.sha(f.local(source.file)), source.sha256, source.id);
   assert.equal(f.sha(f.local(source.classifier.file)), source.classifier.sha256, source.id);
   const accepted = releaseReview.approved[source.id];
   if (!accepted) {
    assert.deepEqual(source, previous, source.id);
    assert.ok(releaseReview.deferred[source.id].added + releaseReview.deferred[source.id].removed > 0, source.id);
    continue;
   }
   assert.equal(source.reviewedRelease, releaseReview.commit, source.id);
   assert.equal(source.url, previous.url.replace(previousLock.commits[releaseReview.repository], releaseReview.commit), source.id);
   assert.equal(accepted.url, source.url, source.id);
   assert.equal(accepted.sha256, source.sha256, source.id);
   assert.deepEqual(source.classifier, previous.classifier, source.id);
   assert.equal(accepted.classifierSHA256, source.classifier.sha256, source.id);
   assert.equal(accepted.byteMatch, source.sha256 === previous.sha256, source.id);
   if (!accepted.byteMatch) {
    assert.equal(source.format, 'yaml', source.id);
    assert.equal(source.behavior, 'classical', source.id);
    assert.deepEqual(classicalRows(source.file), classicalRows(previous.classifier.file), source.id);
   }
  }
 });
check('deterministic-standalone-generation-and-size-budget',()=>{cp.execFileSync(process.execPath,[f.local('tools/build-balanced.cjs'),'--check'],{cwd:f.root,windowsHide:true});for(const e of manifest.entries){assert.equal(f.sha(f.local(e.file)),e.sha256);assert.ok(fs.statSync(f.local(e.file)).size<=131072);assert.ok(e.generatedConfigBytes<=262144);const code=fs.readFileSync(f.local(e.file),'utf8');assert.ok(!/\brequire\s*\(|\bfetch\s*\(|\bsetInterval\s*\(/.test(code));new vm.Script(code);}assert.ok(!fs.existsSync(f.local('src/ios/v14.3-clashmi.js')),'obsolete alias must not be distributed');assert.ok(!policy.embedded.cn.payloadText.includes('+.0000f0deb5f4e6c3.com'));});

const hosts=new Set();
function hostRows(rows){for(let i=0;i<rows.length;i++){const row=rows[i],comma=row.indexOf(',');if(comma===-1||row.includes('('))continue;const k=row.slice(0,comma);if(k==='DOMAIN'||k==='DOMAIN-SUFFIX'){const rest=row.slice(comma+1),c2=rest.indexOf(','),h=(c2===-1?rest:rest.slice(0,c2)).toLowerCase();hosts.add(h);hosts.add('review-probe.'+h);}}}
for(const rows of baseline.sources.values())hostRows(rows);
for(const s of lock.sources){
 const text=fs.readFileSync(f.local(s.classifier.file),'utf8');
 let pos=0;
 while(pos<text.length){
  let nl=text.indexOf('\n',pos);if(nl===-1)nl=text.length;
  let line=text.slice(pos,nl).trim();pos=nl+1;
  if(!line||line.charCodeAt(0)===35)continue;
  if(line.includes(',')){
   const comma=line.indexOf(','),k=line.slice(0,comma);
   if((k==='DOMAIN'||k==='DOMAIN-SUFFIX')&&!line.includes('(')){
    const rest=line.slice(comma+1),c2=rest.indexOf(','),h=(c2===-1?rest:rest.slice(0,c2)).toLowerCase();
    hosts.add(h);hosts.add('review-probe.'+h);
   }
  }else if(s.behavior==='domain'){
   const h=(line.startsWith('+.'))?line.slice(2).toLowerCase():line.toLowerCase();
   hosts.add(h);hosts.add('review-probe.'+h);
  }
 }
}
for(const s of policy.services)hostRows([...s.seeds.map(h=>'DOMAIN-SUFFIX,'+h),...(s.exact||[]).map(h=>'DOMAIN,'+h)]);
for(const rows of Object.values(policy.core))hostRows(rows);
const extras=['unknown-balanced.example.net','api.openai.com.evil.example.net','apple.com.evil.example.net','tenant.blob.core.windows.net','tenant.cloudfunctions.net','tenant.storage.googleapis.com','storage.googleapis.com','chatgpt-async-webps-prod-eastus-99.webpubsub.azure.com','child.chatgpt-async-webps-prod-eastus-1.webpubsub.azure.com','tenant.workos.com','stun.unknown-balanced.example.net','shiyi.click','rustdesk.com','rs-ny.rustdesk.com','rs-us.rustdesk.com','ovh-west2.rustdesk.com','api.rustdesk.com','admin.rustdesk.com','stun.rustdesk.com'];
for(const h of extras)hosts.add(h);
for(const h of ['tailscale.com','controlplane.tailscale.com','peer.example-tailnet.ts.net','mirrors.tuna.tsinghua.edu.cn','www.ucas.ac.cn','stun.tsinghua.edu.cn','turn.cas.ac.cn'])hosts.add(h);

const critical=new Set();
for(const s of policy.services){for(const h of s.seeds){critical.add(h);critical.add('critical-probe.'+h);}for(const h of s.exact||[])critical.add(h);}
for(const rows of Object.values(policy.core))for(const row of rows){const[k,h]=f.split(row);if(k==='DOMAIN'||k==='DOMAIN-SUFFIX'){critical.add(h);if(k==='DOMAIN-SUFFIX')critical.add('critical-probe.'+h);}}
for(const row of policy.embedded.cn.payloadText.split('\n'))critical.add(row.startsWith('+.')?row.slice(2):row);

const hostsArr=[...hosts],criticalArr=[...critical];
const allPlatforms=['desktop','android','clashmi'];
const activePlatforms=typeof report.shard==='string'?(allPlatforms.includes(report.shard)?[report.shard]:[]):allPlatforms;
const cpus=os.availableParallelism?os.availableParallelism():os.cpus().length;
const envWorkers=Number(process.env.ROUTEWEAVER_TEST_WORKERS);
const workerLimit=Number.isInteger(envWorkers)&&envWorkers>0?envWorkers:Math.min(cpus,12);
const workerCount=activePlatforms.length?Math.max(1,Math.min(workerLimit,12)):0;

function runWorkers(){
 if(workerCount===0)return Promise.resolve([]);
 if(workerCount===1)return Promise.resolve([evaluateChunk(activePlatforms,hostsArr,criticalArr)]);
 const promises=[];
 for(let w=0;w<workerCount;w++){
  const hStart=Math.floor(w*hostsArr.length/workerCount),hEnd=Math.floor((w+1)*hostsArr.length/workerCount);
  const cStart=Math.floor(w*criticalArr.length/workerCount),cEnd=Math.floor((w+1)*criticalArr.length/workerCount);
  promises.push(new Promise((resolve,reject)=>{
   const worker=new Worker(__filename,{workerData:{platforms:activePlatforms,hostsSlice:hostsArr.slice(hStart,hEnd),criticalSlice:criticalArr.slice(cStart,cEnd)}});
   worker.once('message',resolve);
   worker.once('error',reject);
   worker.once('exit',code=>{if(code!==0)reject(Error('Worker exited '+code));});
  }));
 }
 return Promise.all(promises);
}

runWorkers().then(chunks=>{
 const merged=Object.fromEntries(activePlatforms.map(p=>[p,{mismatches:[],coldMismatches:[],lossFailure:null,normalRouting:0,normalDNS:0,criticalColdRouting:0,criticalColdDNS:0}]));
 for(const chunk of chunks)for(const p of activePlatforms){
  const dst=merged[p],src=chunk[p];
  dst.mismatches.push(...src.mismatches);dst.coldMismatches.push(...src.coldMismatches);
  if(!dst.lossFailure&&src.lossFailure)dst.lossFailure=src.lossFailure;
  dst.normalRouting+=src.normalRouting;dst.normalDNS+=src.normalDNS;
  dst.criticalColdRouting+=src.criticalColdRouting;dst.criticalColdDNS+=src.criticalColdDNS;
 }
 for(const platform of allPlatforms){
  const m=merged[platform]||{mismatches:[],coldMismatches:[],lossFailure:null,normalRouting:0,normalDNS:0,criticalColdRouting:0,criticalColdDNS:0};
  const model=activePlatforms.includes(platform)?f.load(platform):null;
  const metrics={platform,fullInventoryHosts:hosts.size,normalRouting:0,normalDNS:0,criticalColdRouting:0,criticalColdDNS:0,existingCases:0};
  check(platform+':all-domain-inventories-full-remote-same-routing-and-DNS',()=>{
   const mm=m.mismatches.slice(0,24);metrics.normalRouting=m.normalRouting;metrics.normalDNS=m.normalDNS;
   report.normalMismatches=(report.normalMismatches||[]).concat(mm.map(x=>({platform,...x})));
   assert.deepEqual(mm,[]);
  });
  check(platform+':existing-business-UDP-IPv6-and-explicit-DIRECT-cases',()=>{
   for(const test of cases){
    const expected=test.policyByPlatform?.[platform==='clashmi'?'android':platform]||test.policy;
    assert.equal(f.route(model,test.flow,test.options).policy,expected,test.name);
    const dg=test.dnsGroupByPlatform?.[platform==='clashmi'?'android':platform]||test.dnsGroup;
    if(test.flow.host&&dg&&dg!=='REJECT'){
     const actual=f.dnsPolicyFor(model,test.flow.host);
     if(dg==='DIRECT'){
      const servers=domestic.eduHost(test.flow.host) ? ['system://',...directDns] : directDns;
      assert.deepEqual(actual.servers,servers,test.name);
     }else{
      assert.deepEqual(actual.groups,[dg],test.name);
      if(dg==='国内网站'&&domestic.mediaHost(test.flow.host)){
       const domesticDns=['https://dns.alidns.com/dns-query#国内网站','https://doh.pub/dns-query#国内网站'];
       assert.deepEqual(actual.servers,domesticDns.map(u=>u+'&disable-ipv6=true&disable-qtype-64=true&disable-qtype-65=true'),test.name);
      }
     }
    }
    metrics.existingCases++;
   }
  });
  check(platform+':critical-domains-with-all-remote-files-empty',()=>{
   const cm=m.coldMismatches.slice(0,24);metrics.criticalColdRouting=m.criticalColdRouting;metrics.criticalColdDNS=m.criticalColdDNS;
   report.coldMismatches=(report.coldMismatches||[]).concat(cm.map(x=>({platform,...x})));
   assert.deepEqual(cm,[]);
  });
  check(platform+':business-table-loss-does-not-expose-domestic-DIRECT-on-critical-hosts',()=>{
   if(m.lossFailure)assert.equal(m.lossFailure.actual,m.lossFailure.expected,m.lossFailure.host);
  });
  check(platform+':standard-DoH-upstreams-and-same-inbound-config',()=>{
   const before=old.generate(platform==='desktop'?'desktop':'android'),after=f.generate(platform);
   assert.equal(after['routeweaver-local-family'],'auto');
   assert.equal(after['find-process-mode'],platform==='clashmi'?'off':'strict');
   assert.equal(after.dns['fake-ip-filter'].filter(domain=>domain==='+.ts.net').length,1);
   for(const domain of ['+.edu.cn','+.ac.cn'])assert.equal(after.dns['fake-ip-filter'].filter(x=>x===domain).length,1);
   after.dns['fake-ip-filter']=after.dns['fake-ip-filter'].filter(domain=>domain!=='+.ts.net'&&!domestic.mediaHost(domain)&&!domestic.eduHost(domain)&&!domestic.rustdeskRealIpHost(domain));
   if(platform!=='clashmi')delete after['find-process-mode'];
   for(const c of [before,after]){delete c['routeweaver-local-family'];delete c['proxy-groups'];delete c.sniffer;delete c.rules;delete c['rule-providers'];delete c['x-v14-generated'];delete c.dns['nameserver-policy'];}
   if(platform==='clashmi'){for(const k of ['tun','extension','interface-name','routing-mark','find-process-mode','allow-lan','bind-address']){delete before[k];delete after[k];}delete before.dns.listen;delete after.dns.listen;before.android=false;delete before.android;delete after.android;}
   before.dns['direct-nameserver']=directDns;
   before.dns['direct-nameserver-follow-policy']=true;
   if(platform==='desktop')before.tun['route-exclude-address']=eduBypass;
   before.dns.nameserver=[
    'https://94.140.14.140/dns-query#漏网之鱼',
    'https://185.222.222.222/dns-query#漏网之鱼',
    'https://101.101.101.101/dns-query#漏网之鱼',
    'https://8.8.8.8/dns-query#漏网之鱼',
    'https://9.9.9.9/dns-query#漏网之鱼',
   ];
   assert.deepEqual(after,before);
  });
  check(platform+':three-pass-idempotence-and-upgrade-from-full-V14.2',()=>{const now=f.generate(platform);assert.deepEqual(f.generate(platform,now),now);assert.deepEqual(f.generate(platform,f.generate(platform,now)),now);const previous=old.generate(platform==='desktop'?'desktop':'android');assert.deepEqual(f.generate(platform,previous),now);});
  check(platform+':selectors-fixed-cache-and-proxy-failure-contract',()=>{
   const c = model.config, marker = c['x-v14-generated'];
   assert.equal(marker.version, '14.3');
   for (const lane of marker.dualFallback.lanes) {
    const route = c['proxy-groups'].find(g => g.name === lane.root);
    const card = c['proxy-groups'].find(g => g.name === lane.primary);
    assert.ok(route.hidden && route.type === 'select');
    assert.deepEqual(route.proxies, [lane.chain]);
    assert.equal(card.type, 'select');
    assert.equal(card['default-selected'], '拒绝 reject');
    assert.equal(card['empty-fallback'], 'REJECT');
    assert.ok(card.proxies.includes('直连 direct') && !card.proxies.includes('自动选择'));
   }
   assert.equal(c.rules.at(-1), 'MATCH,REJECT');
   assert.equal(c.rules.at(-2), 'MATCH,漏网之鱼');
   for (const p of Object.values(c['rule-providers']).filter(p => p.type === 'http')) {
    assert.equal(p.interval, 86400);
    assert.equal(p.proxy, '高纯净度AI用');
    assert.match(p.path, /v12-managed/);
   }
   assert.deepEqual(c.dns.fallback, []);
   assert.deepEqual(c.dns['direct-nameserver'], directDns);
   assert.equal(c.dns['direct-nameserver-follow-policy'], true);
  });
  report.platforms.push(metrics);if(!report.shard||report.shard===platform)console.log(JSON.stringify(metrics));
 }
 check('actual-Clash-Mi-object-return-and-string-counterexample',()=>{const ctx=vm.createContext({console:{log(){}}});vm.runInContext(fs.readFileSync(f.local('src/ios/v14.3-clashmi-domestic-protocol-r1.js'),'utf8'),ctx);const value=ctx.main({proxies:[{name:'Bridge-only',type:'socks5',server:'192.0.2.1',port:1080,udp:true}]});assert.equal(typeof value,'object');assert.ok(value&&!Array.isArray(value));assert.equal(value['x-v14-generated'].clashMi.bridgeResult,'config-object');assert.notEqual(typeof JSON.stringify(value),'object');});
 check('raw-source-counterexamples-fixed-without-expanding-ownership',()=>{const model=f.load('android'),attempt=read('validation/inputs/raw-company-attempt/validation/static.json');assert.equal(attempt.status,'FAIL');assert.ok(attempt.normalMismatches.some(e=>e.host==='51drv.com'&&e.after==='微软生态'));assert.ok(attempt.normalMismatches.some(e=>e.host==='crixet.com'&&e.after==='OpenAI 服务'));assert.equal(f.route(model,{host:'51drv.com',protocol:'TCP',port:443}).group,'国内网站');assert.equal(f.route(model,{host:'crixet.com',protocol:'TCP',port:443}).group,'漏网之鱼');assert.deepEqual(f.dnsPolicyFor(model,'crixet.com').groups,['漏网之鱼']);assert.ok(!lock.sources.some(s=>s.id==='v12r-domain-openai'));for(const tag of ['google','microsoft'])assert.equal(lock.sources.find(s=>s.id==='v12r-domain-'+tag).format,'mrs');});
  check('historical-30-candidates-saved-and-no-floating-runtime', () => {
   const latest = read('validation/inputs/latest-candidate/manifest.json');
   assert.equal(latest.status, 'LATEST_CANDIDATES_SEMANTICALLY_EQUIVALENT_KEEP_PIN');
   assert.equal(latest.sources.length, 30);
   assert.equal(latest.runtimeSourceChanged, false);
   assert.equal(latest.baselineLockSHA256, f.sha(f.local(releaseReview.previousLock.file)));
   for (const source of latest.sources) {
    assert.equal(f.sha(f.local(source.file)), source.sha256);
    assert.equal(source.added.length, 0);
    assert.equal(source.removed.length, 0);
   }
  });
  report.sourceFiles=['tools/build-balanced.cjs','tools/domestic-protocol.cjs','tools/clashmi-adapter.js','tests/static.cjs','tests/domestic-contract.cjs','tests/fixture.cjs','tests/domain-index.cjs','tests/cases.cjs','data/rules/embedded-policy.json','data/rules/company-core.json','data/rules/business-services.json','data/rule-sources.lock.json','metadata/balanced-sources.json','metadata/source-comparison.json','validation/network-review/manifest.json','validation/network-review/native-domain-mrs.json','validation/inputs/raw-company-attempt/manifest.json','validation/inputs/latest-candidate/manifest.json',releaseReviewFile,releaseReview.previousLock.file,...manifest.entries.map(e=>e.file),...lock.sources.flatMap(s=>[s.file,s.classifier.file])].map(file=>({file,sha256:f.sha(f.local(file))}));
 report.status=report.failures.length?'FAIL':'BALANCED_STATIC_PASS';fs.writeFileSync(f.local('validation/static.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({status:report.status,checks:report.checks.length,failures:report.failures.map(x=>({name:x.name,error:x.error.split('\n').slice(0,8).join(' ')})),normalMismatches:report.normalMismatches?.slice(0,16),coldMismatches:report.coldMismatches?.slice(0,16)}));if(report.failures.length)process.exitCode=1;
}).catch(e=>{console.error(e.stack);process.exitCode=1;});
}
