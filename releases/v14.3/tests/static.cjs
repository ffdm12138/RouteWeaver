'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),cp=require('node:child_process');
const f=require('./current-fixture.cjs'),index=require('./domain-index.cjs'),old=require('../validation/inputs/v14.2-baseline/tests/fixture.cjs'),cases=require('./cases.cjs').cases;
const domestic=require('./domestic-contract.cjs');
const read=n=>JSON.parse(fs.readFileSync(f.local(n),'utf8')),report={version:'14.3',date:'2026-10-12',revision:'balanced-r1',status:'RUNNING',scope:'Finite full reviewed inventories, critical empty/partial providers, metadata and object bridge; native core/device are separate',checks:[],failures:[],platforms:[],sourceFiles:[]};
const check=(name,fn)=>{try{fn();report.checks.push(name);}catch(e){report.failures.push({name,error:e.stack});}};
const lock=read('data/rule-sources.lock.json'),policy=read('data/rules/embedded-policy.json'),manifest=read('metadata/balanced-sources.json'),network=read('validation/network-review/manifest.json');
const mrsProof=read('validation/network-review/native-domain-mrs.json');
check('immutable-full-V14.2-before-bytes',()=>{for(const e of read('validation/inputs/v14.2-baseline/manifest.json').files)assert.equal(f.sha(f.local('validation/inputs/v14.2-baseline/'+e.file)),e.sha256,e.file);});
check('52-fresh-pinned-downloads-plus-two-domain-MRS-and-classifier-bindings',()=>{assert.equal(network.status,'PINNED_REMOTE_BYTES_VERIFIED');assert.equal(network.sourceCount,52);for(const e of network.observations){assert.equal(e.byteMatch,true,e.id);assert.equal(f.sha(f.local(e.downloadFile)),e.expectedSHA256,e.id);}assert.equal(mrsProof.status,'PINNED_MRS_DOWNLOAD_DECODE_PASS');for(const s of lock.sources){assert.match(s.url,/^https:\/\/raw\.githubusercontent\.com\/MetaCubeX\/meta-rules-dat\/[a-f0-9]{40}\//);assert.equal(f.sha(f.local(s.file)),s.sha256);assert.equal(f.sha(f.local(s.classifier.file)),s.classifier.sha256);assert.ok(network.observations.some(e=>e.url===s.url&&e.expectedSHA256===s.sha256)||mrsProof.observations.some(e=>e.url===s.url&&e.sha256===s.sha256));}});
check('deterministic-standalone-generation-and-size-budget',()=>{cp.execFileSync(process.execPath,[f.local('tools/build-balanced.cjs'),'--check'],{cwd:f.root,windowsHide:true});for(const e of manifest.entries){assert.equal(f.sha(f.local(e.file)),e.sha256);assert.ok(fs.statSync(f.local(e.file)).size<=131072);assert.ok(e.generatedConfigBytes<=196608);const code=fs.readFileSync(f.local(e.file),'utf8');assert.ok(!/\brequire\s*\(|\bfetch\s*\(|\bsetInterval\s*\(/.test(code));new vm.Script(code);}assert.ok(!fs.existsSync(f.local('src/ios/v14.3-clashmi.js')),'obsolete alias must not be distributed');assert.ok(!policy.embedded.cn.payloadText.includes('+.0000f0deb5f4e6c3.com'));});
const baseline=old.load('android'),originalRoute=index.indexRoute(baseline),originalDNS=index.indexDNS(baseline);
const reviewedChanges=read('data/rules/company-supplement.json').additions;
function revisedCompany(host){return domestic.addedServiceGroup(host)||reviewedChanges.find(a=>{const[k,h]=f.split(a.row);return host===h||k==='DOMAIN-SUFFIX'&&host.endsWith('.'+h);})?.group;}
const directDns=['https://223.5.5.5/dns-query#DIRECT','https://223.6.6.6/dns-query#DIRECT','https://doh.pub/dns-query#DIRECT'];
const eduBypass=['2001:250::/32','2001:da8::/32','2001:cc0::/32'];
const tailscaleDNS=host=>{
 if(host==='ts.net'||host.endsWith('.ts.net'))return 'system';
 if(host==='tailscale.com'||host.endsWith('.tailscale.com'))return 'DIRECT';
};
const baselineRoute=(host,protocol='TCP',supported=true)=>{if(tailscaleDNS(host))return {group:'DIRECT',policy:'DIRECT'};const group=revisedCompany(host);return group?{group,policy:protocol==='UDP'&&!supported?'REJECT':group}:originalRoute(host,protocol,supported);};
const baselineDNS=host=>{const group=tailscaleDNS(host)||revisedCompany(host);return group?{groups:[group]}:originalDNS(host);};
const hosts=new Set();
function hostRows(rows){for(const row of rows){const[k,h]=f.split(row);if(k==='DOMAIN'||k==='DOMAIN-SUFFIX'){hosts.add(h.toLowerCase());hosts.add('review-probe.'+h.toLowerCase());}}}
for(const rows of baseline.sources.values())hostRows(rows);
for(const s of lock.sources)hostRows(fs.readFileSync(f.local(s.classifier.file),'utf8').split(/\r?\n/).map(r=>r.trim()).filter(r=>r&&!r.startsWith('#')).map(r=>r.includes(',')?r:s.behavior==='domain'?(r.startsWith('+.')?'DOMAIN-SUFFIX,'+r.slice(2):'DOMAIN,'+r):r));
for(const s of policy.services)hostRows([...s.seeds.map(h=>'DOMAIN-SUFFIX,'+h),...(s.exact||[]).map(h=>'DOMAIN,'+h)]);
for(const rows of Object.values(policy.core))hostRows(rows);
const extras=['unknown-balanced.example.net','api.openai.com.evil.example.net','apple.com.evil.example.net','tenant.blob.core.windows.net','tenant.cloudfunctions.net','tenant.storage.googleapis.com','storage.googleapis.com','chatgpt-async-webps-prod-eastus-99.webpubsub.azure.com','child.chatgpt-async-webps-prod-eastus-1.webpubsub.azure.com','tenant.workos.com','stun.unknown-balanced.example.net'];
for(const h of extras)hosts.add(h);
for(const h of ['tailscale.com','controlplane.tailscale.com','peer.example-tailnet.ts.net','mirrors.tuna.tsinghua.edu.cn','www.ucas.ac.cn','stun.tsinghua.edu.cn','turn.cas.ac.cn'])hosts.add(h);
function empty(model,only){return {...model,sources:new Map([...model.sources].map(([name,rows])=>[name,model.config['rule-providers'][name].type!=='inline'&&(!only||only.has(name))?[]:rows]))};}
for(const platform of ['desktop','android','clashmi']){
 const model=f.load(platform),normal=index.indexRoute(model),dns=index.indexDNS(model),cold=empty(model),coldRoute=index.indexRoute(cold),coldDNS=index.indexDNS(cold),metrics={platform,fullInventoryHosts:hosts.size,normalRouting:0,normalDNS:0,criticalColdRouting:0,criticalColdDNS:0,existingCases:0};
 check(platform+':all-domain-inventories-full-remote-same-routing-and-DNS',()=>{const mismatches=[];for(const host of hosts){const a=domestic.expectedRoute(host,'TCP',true,baselineRoute),b=normal(host);if(a.group!==b.group&&mismatches.length<24)mismatches.push({host,expected:a.group,after:b.group,rule:b.rule,member:b.member});metrics.normalRouting++;const expectedDNS={groups:domestic.expectedDNS(host,baselineRoute,baselineDNS)},actualDNS=dns(host);if(JSON.stringify(expectedDNS.groups)!==JSON.stringify(actualDNS.groups)&&mismatches.length<24)mismatches.push({host,beforeDNS:expectedDNS.groups,afterDNS:actualDNS.groups,key:actualDNS.key});metrics.normalDNS++;}report.normalMismatches=(report.normalMismatches||[]).concat(mismatches.map(x=>({platform,...x})));assert.deepEqual(mismatches,[]);});
 check(platform+':existing-business-UDP-IPv6-and-explicit-DIRECT-cases',()=>{
  for(const test of cases){
   const expected=test.policyByPlatform?.[platform==='clashmi'?'android':platform]||test.policy;
   assert.equal(f.route(model,test.flow,test.options).policy,expected,test.name);
   const dg=test.dnsGroupByPlatform?.[platform==='clashmi'?'android':platform]||test.dnsGroup;
   if(test.flow.host&&dg&&dg!=='REJECT'){
    const actual=f.dnsPolicyFor(model,test.flow.host);
    if(dg==='DIRECT'){
     const servers=domestic.mediaHost(test.flow.host)
      ? directDns.map(u=>u+'&disable-ipv6=true&disable-qtype-64=true&disable-qtype-65=true')
      : domestic.eduHost(test.flow.host) ? ['system://',...directDns] : directDns;
     assert.deepEqual(actual.servers,servers,test.name);
    }else assert.deepEqual(actual.groups,[dg],test.name);
   }
   metrics.existingCases++;
  }
 });
 const critical=new Set();
 for(const s of policy.services){for(const h of s.seeds){critical.add(h);critical.add('critical-probe.'+h);}for(const h of s.exact||[])critical.add(h);}
 for(const rows of Object.values(policy.core))for(const row of rows){const[k,h]=f.split(row);if(k==='DOMAIN'||k==='DOMAIN-SUFFIX'){critical.add(h);if(k==='DOMAIN-SUFFIX')critical.add('critical-probe.'+h);}}
 for(const row of policy.embedded.cn.payloadText.split('\n'))critical.add(row.startsWith('+.')?row.slice(2):row);
 check(platform+':critical-domains-with-all-remote-files-empty',()=>{const mismatches=[];for(const host of critical){for(const protocol of ['TCP','UDP'])for(const supported of [true,false]){const expected=domestic.expectedRoute(host,protocol,supported,baselineRoute),actual=coldRoute(host,protocol,supported);if(expected.policy!==actual.policy&&mismatches.length<24)mismatches.push({host,protocol,supported,before:expected.policy,after:actual.policy,rule:actual.rule});metrics.criticalColdRouting++;}const a={groups:domestic.expectedDNS(host,baselineRoute,baselineDNS)},b=coldDNS(host);if(JSON.stringify(a.groups)!==JSON.stringify(b.groups)&&mismatches.length<24)mismatches.push({host,beforeDNS:a.groups,afterDNS:b.groups,key:b.key});metrics.criticalColdDNS++;}report.coldMismatches=(report.coldMismatches||[]).concat(mismatches.map(x=>({platform,...x})));assert.deepEqual(mismatches,[]);});
 check(platform+':business-table-loss-does-not-expose-domestic-DIRECT-on-critical-hosts',()=>{const missing=new Set(lock.sources.filter(s=>s.id.startsWith('v12r-domain-')&&!['cn','private','category-doh','douyin','apple_at_cn','google_at_cn','microsoft_at_cn','steam_at_cn'].includes(s.id.slice(12))).map(s=>s.id)),partial=empty(model,missing),route=index.indexRoute(partial);for(const host of critical){const expected=baselineRoute(host);if(!['DIRECT','国内网站','漏网之鱼','REJECT'].includes(expected.group))assert.equal(route(host).group,expected.group,host);}});
 // The native-fallback suite compares selector changes against the same base.
 check(platform+':standard-DoH-upstreams-and-same-inbound-config',()=>{
  const before=old.generate(platform==='desktop'?'desktop':'android'),after=f.generate(platform);
  assert.equal(after['routeweaver-local-family'],'auto');
  assert.equal(after['find-process-mode'],platform==='clashmi'?'off':'strict');
  assert.equal(after.dns['fake-ip-filter'].filter(domain=>domain==='+.ts.net').length,1);
  for(const domain of ['+.edu.cn','+.ac.cn'])assert.equal(after.dns['fake-ip-filter'].filter(x=>x===domain).length,1);
  after.dns['fake-ip-filter']=after.dns['fake-ip-filter'].filter(domain=>domain!=='+.ts.net'&&!domestic.mediaHost(domain)&&!domestic.eduHost(domain));
  if(platform!=='clashmi')delete after['find-process-mode'];
  for(const c of [before,after]){delete c['routeweaver-local-family'];delete c['proxy-groups'];delete c.sniffer;delete c.rules;delete c['rule-providers'];delete c['x-v14-generated'];delete c.dns['nameserver-policy'];}
  if(platform==='clashmi'){for(const k of ['tun','extension','interface-name','routing-mark','find-process-mode','allow-lan','bind-address']){delete before[k];delete after[k];}delete before.dns.listen;delete after.dns.listen;before.android=false;delete before.android;delete after.android;}
  before.dns['direct-nameserver']=directDns;
  before.dns['direct-nameserver-follow-policy']=true;
  if(platform==='desktop')before.tun['route-exclude-address']=eduBypass;
  before.dns.nameserver=['https://dns.alidns.com/dns-query#漏网之鱼','https://doh.pub/dns-query#漏网之鱼'];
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
 report.platforms.push(metrics);console.log(JSON.stringify(metrics));
}
check('actual-Clash-Mi-object-return-and-string-counterexample',()=>{const ctx=vm.createContext({console:{log(){}}});vm.runInContext(fs.readFileSync(f.local('src/ios/v14.3-clashmi-domestic-protocol-r1.js'),'utf8'),ctx);const value=ctx.main({proxies:[{name:'Bridge-only',type:'socks5',server:'192.0.2.1',port:1080,udp:true}]});assert.equal(typeof value,'object');assert.ok(value&&!Array.isArray(value));assert.equal(value['x-v14-generated'].clashMi.bridgeResult,'config-object');assert.notEqual(typeof JSON.stringify(value),'object');});
check('raw-source-counterexamples-fixed-without-expanding-ownership',()=>{const model=f.load('android'),attempt=read('validation/inputs/raw-company-attempt/validation/static.json');assert.equal(attempt.status,'FAIL');assert.ok(attempt.normalMismatches.some(e=>e.host==='51drv.com'&&e.after==='微软生态'));assert.ok(attempt.normalMismatches.some(e=>e.host==='crixet.com'&&e.after==='OpenAI 服务'));assert.equal(f.route(model,{host:'51drv.com',protocol:'TCP',port:443}).group,'国内网站');assert.equal(f.route(model,{host:'crixet.com',protocol:'TCP',port:443}).group,'漏网之鱼');assert.deepEqual(f.dnsPolicyFor(model,'crixet.com').groups,['漏网之鱼']);assert.ok(!lock.sources.some(s=>s.id==='v12r-domain-openai'));for(const tag of ['google','microsoft'])assert.equal(lock.sources.find(s=>s.id==='v12r-domain-'+tag).format,'mrs');});
check('latest-30-candidates-saved-and-no-floating-runtime',()=>{const latest=read('validation/inputs/latest-candidate/manifest.json');assert.equal(latest.status,'LATEST_CANDIDATES_SEMANTICALLY_EQUIVALENT_KEEP_PIN');assert.equal(latest.sources.length,30);assert.equal(latest.runtimeSourceChanged,false);assert.equal(latest.baselineLockSHA256,f.sha(f.local('data/rule-sources.lock.json')));for(const s of latest.sources){assert.equal(f.sha(f.local(s.file)),s.sha256);assert.equal(s.added.length,0);assert.equal(s.removed.length,0);}});
report.sourceFiles=['tools/build-balanced.cjs','tools/domestic-protocol.cjs','tools/clashmi-adapter.js','tests/static.cjs','tests/domestic-contract.cjs','tests/fixture.cjs','tests/domain-index.cjs','tests/cases.cjs','data/rules/embedded-policy.json','data/rules/company-core.json','data/rules/business-services.json','data/rule-sources.lock.json','metadata/balanced-sources.json','metadata/source-comparison.json','validation/network-review/manifest.json','validation/network-review/native-domain-mrs.json','validation/inputs/raw-company-attempt/manifest.json','validation/inputs/latest-candidate/manifest.json',...manifest.entries.map(e=>e.file),...lock.sources.flatMap(s=>[s.file,s.classifier.file])].map(file=>({file,sha256:f.sha(f.local(file))}));
report.status=report.failures.length?'FAIL':'BALANCED_STATIC_PASS';fs.writeFileSync(f.local('validation/static.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({status:report.status,checks:report.checks.length,failures:report.failures.map(x=>({name:x.name,error:x.error.split('\n').slice(0,8).join(' ')})),normalMismatches:report.normalMismatches?.slice(0,16),coldMismatches:report.coldMismatches?.slice(0,16)}));if(report.failures.length)process.exitCode=1;
