'use strict';
// Finite native-config model, independent of the generator's row deletion logic.
// This is not Shadowrocket parser, DNS or VPN acceptance.
const fs=require('node:fs'),os=require('node:os'),assert=require('node:assert/strict'),f=require('./fixture.cjs'),index=require('./domain-index.cjs'),contract=require('./domestic-contract.cjs');
const {Worker,isMainThread,parentPort,workerData}=require('node:worker_threads');
const old=require('../validation/inputs/v14.2-baseline/tests/fixture.cjs');
const manifest=JSON.parse(fs.readFileSync(f.local('metadata/shadowrocket-lean.json'),'utf8'));
const raw=fs.readFileSync(f.local(manifest.file),'utf8');
const section=name=>raw.split('['+name+']')[1].split(/\r?\n\[/)[0].split(/\r?\n/).map(s=>s.trim()).filter(s=>s&&!s.startsWith('#'));
const sources=new Map(manifest.sources.map(e=>{if(isMainThread){assert.equal(f.sha(f.local(e.file)),e.sha256);assert.equal(f.sha(f.local(e.classifier.file)),e.classifier.sha256);}return [e.url,fs.readFileSync(f.local(e.classifier.file),'utf8').split(/\r?\n/).filter(Boolean)];}));
const pairs=rows=>rows.map(s=>{const at=s.indexOf('=');return [s.slice(0,at).trim(),s.slice(at+1).trim()];});
const current={platform:'shadowrocket',rules:section('Rule'),sources,config:{general:Object.fromEntries(pairs(section('General'))),hosts:pairs(section('Host'))}};

function checkHostSlice(hostsSlice){
 const before=old.load('shadowrocket'),oldRoute=index.indexRoute(before),route=index.indexRoute(current);
 const mismatches=[];let tcp=0,udp=0;
 for(let i=0;i<hostsSlice.length;i++){
  const host=hostsSlice[i];
  const a=contract.expectedRoute(host,'TCP',true,oldRoute),b=route(host);
  if(a.group!==b.group&&mismatches.length<12)mismatches.push({host,expected:a.group,actual:b.group});tcp++;
  const expected=contract.expectedRoute(host,'UDP',true,oldRoute).group,actual=route(host,'UDP');
  if(expected!==actual.group&&mismatches.length<12)mismatches.push({host,protocol:'UDP',expected,actual:actual.group});udp++;
 }
 return {mismatches,tcp,udp};
}

if(!isMainThread){
 parentPort.postMessage(checkHostSlice(workerData.hostsSlice));
}else{
const before=old.load('shadowrocket');
const dnsIndexes=new WeakMap();
function dns(model,host){
 let lookup=dnsIndexes.get(model);if(!lookup){lookup={exact:new Map(),suffix:new Map(),wild:[],def:null};
  const parseGroups=servers=>[...new Set(servers.map(s=>decodeURIComponent(s.split('#proxy=')[1]?.split('&')[0]||'DIRECT')))];
  const defServers=model.config.general['dns-server'].split(',');
  lookup.def={key:'default',groups:parseGroups(defServers)};
  for(let order=0;order<model.config.hosts.length;order++){const [key,value]=model.config.hosts[order];if(!value.startsWith('server:'))continue;
   const servers=value.slice(7).split(','),entry={key,groups:parseGroups(servers),score:key.length,order};
   if(!key.includes('*'))lookup.exact.set(key,entry);
   else if(/^\*\.[^*]+$/.test(key))lookup.suffix.set(key.slice(2),entry);
   else lookup.wild.push({...entry,regex:new RegExp('^'+key.replace(/[.+^${}()|[\]\\]/g,'\\$&').replace(/\*/g,'.*')+'$','i')});
  }dnsIndexes.set(model,lookup);}
 const ex=lookup.exact.get(host);if(ex)return {key:ex.key,groups:ex.groups};
 let best=null,pos=host.indexOf('.');
 while(pos!==-1){const e=lookup.suffix.get(host.slice(pos+1));if(e&&(!best||e.score>best.score||(e.score===best.score&&e.order<best.order)))best=e;pos=host.indexOf('.',pos+1);}
 for(let i=0;i<lookup.wild.length;i++){const e=lookup.wild[i];if((!best||e.score>best.score||(e.score===best.score&&e.order<best.order))&&e.regex.test(host))best=e;}
 return best?{key:best.key,groups:best.groups}:lookup.def;
}
const oldRoute=index.indexRoute(before),route=index.indexRoute(current),hosts=new Set(),businessDNSHosts=new Set();
for(const row of [...before.rules,...[...sources.values()].flat()]){const [kind,host]=f.split(row);if(['DOMAIN','DOMAIN-SUFFIX'].includes(kind)){hosts.add(host);if(kind==='DOMAIN-SUFFIX')hosts.add('lean-audit.'+host);}}
for(const [key,value]of before.config.hosts)if(value.startsWith('server:')){businessDNSHosts.add(key.replace(/\*/g,'lean-audit'));}
const hostsArr=[...hosts];
const cpus=os.availableParallelism?os.availableParallelism():os.cpus().length;
const envWorkers=Number(process.env.ROUTEWEAVER_TEST_WORKERS);
const workerLimit=Number.isInteger(envWorkers)&&envWorkers>0?envWorkers:Math.min(cpus,4);
const workerCount=Math.max(1,Math.min(workerLimit,4));
function runWorkers(){
 if(workerCount===1)return Promise.resolve([checkHostSlice(hostsArr)]);
 const promises=[];
 for(let w=0;w<workerCount;w++){
  const slice=hostsArr.slice(Math.floor(w*hostsArr.length/workerCount),Math.floor((w+1)*hostsArr.length/workerCount));
  promises.push(new Promise((resolve,reject)=>{
   const worker=new Worker(__filename,{workerData:{hostsSlice:slice}});
   worker.once('message',resolve);
   worker.once('error',reject);
   worker.once('exit',code=>{if(code!==0)reject(Error('Worker exited '+code));});
  }));
 }
 return Promise.all(promises);
}
const report={version:'14.3',date:'2026-10-13',revision:manifest.revision,domesticProtocolRevision:manifest.domesticProtocolRevision,status:'RUNNING',checks:[],failures:[],metrics:{routingHosts:hosts.size,tcp:0,udp:0,businessDNS:0,criticalDomesticDNS:0,coldRouting:0,protectedFlows:0},sourceFiles:[],scope:'Finite domain/selector/Host model and SHA verification only; native parsing, DNS order/remote resolution and iOS VPN NOT_RUN',nativeAcceptance:'NOT_RUN',deviceAcceptance:'NOT_RUN',clientDeployment:false};
function check(name,body){try{body();report.checks.push({name,status:'PASS'});}catch(e){report.failures.push({name,error:e.stack});report.checks.push({name,status:'FAIL'});}}
runWorkers().then(chunks=>{
const mismatches=[];
for(const ch of chunks){report.metrics.tcp+=ch.tcp;report.metrics.udp+=ch.udp;for(const x of ch.mismatches)if(mismatches.length<12)mismatches.push(x);}
check('size-groups-fixed-sources-and-general-settings',()=>{
 assert.equal(f.sha(f.local(manifest.file)),manifest.sha256);assert.equal(Buffer.byteLength(raw),manifest.bytes);assert.ok(manifest.bytes<2900000&&manifest.bytes<manifest.before.bytes*0.5);
 assert.equal(manifest.groups.length,31);assert.equal(sources.size,15);assert.equal(section('Proxy Group').length,31);
 const manual=new Map([['直连 direct','DIRECT'],['拒绝 reject','REJECT']]);
 assert.equal(manifest.groups.at(-1),'全局模式');
 const nodeFilter=f.split(section('Proxy Group').find(row=>row.startsWith('高纯净度AI用 = '))).find(field=>field.startsWith('policy-regex-filter='));
 const choices=['高纯净度AI用','高网速视频用',...manual.keys(),nodeFilter];
 assert.equal(section('Proxy Group').at(-1),'全局模式 = select,'+choices.join(',')+',policy-select-name=高纯净度AI用,select=0');
 for(const [label,target]of manual)assert.ok(section('Proxy Group').includes(label+' = select,'+target+',hidden=1'));
 assert.match(section('Proxy Group').find(row=>row.startsWith('YouTube = ')),/^YouTube = select,高纯净度AI用,高网速视频用,直连 direct,拒绝 reject,.*policy-select-name=高网速视频用,/);
 assert.match(section('Proxy Group').find(row=>row.startsWith('Google Drive = ')),/^Google Drive = select,高纯净度AI用,高网速视频用,直连 direct,拒绝 reject,.*policy-select-name=高网速视频用,/);
 for(const row of section('Proxy Group').slice(0,-1)){
  if(manual.has(row.split(' = ',1)[0]))continue;
  const prefix='policy-regex-filter=';
  const filter=f.split(row).find(field=>field.startsWith(prefix));
  const pattern=new RegExp(filter.slice(prefix.length).replace(/^\(\?i\)/,''),'i');
  for(const name of ['DIRECT','REJECT','PROXY',...manifest.groups])assert.equal(pattern.test(name),false,name);
  assert.equal(pattern.test('Tokyo YouTube 01'),true);
  assert.equal(pattern.test('剩余流量 10GB'),false);
 }
 const {'always-real-ip': realIP,'dns-server': dnsServer,'fallback-dns-server': fallbackDnsServer,...general}=current.config.general;
 const {'dns-server': _dns,'fallback-dns-server': _fallback,...beforeGeneral}=before.config.general;
 assert.deepEqual(general,{
  ...beforeGeneral,'direct-dns-server':'system','dns-direct-system':'true',
 });
 const proxyFallbackDns=['94.140.14.140','185.222.222.222','101.101.101.101','8.8.8.8','9.9.9.9'].map(ip=>'https://'+ip+'/dns-query#proxy=%E6%BC%8F%E7%BD%91%E4%B9%8B%E9%B1%BC').join(',');
 assert.equal(dnsServer,proxyFallbackDns);
 assert.equal(fallbackDnsServer,proxyFallbackDns);
 assert.deepEqual(realIP.split(','),require('../data/rules/wechat-media.json').concat(['edu.cn','ac.cn']).flatMap(domain=>[domain,'*.'+domain]).concat(require('../data/rules/rustdesk.json').realIpHosts));
 for(const url of sources.keys())assert.match(url,/\/[a-f0-9]{40}\//);
 assert.equal(current.rules.filter(r=>r.startsWith('RULE-SET,')).length,manifest.sources.reduce((n,s)=>n+s.uses.length,0));
});
check('all-reviewed-domain-TCP-preserved-and-ordinary-UDP-follows-domestic',()=>{
 assert.deepEqual(mismatches,[]);
});
check('business-Host-DNS-preserved-except-authorized-domestic-keys',()=>{
 const mismatches=[];for(const host of businessDNSHosts){const a=dns(before,host),b=dns(current,host);const group=contract.addedServiceGroup(host)||contract.regionalGroup(host),dom=contract.mediaDomestic(host,oldRoute)||contract.authorizedDomesticHost(host);const expected=group?[group]:dom?['国内网站']:a.groups.map(contract.canonicalGroup);if(JSON.stringify(expected)!==JSON.stringify(b.groups)&&(group||!contract.known(host,oldRoute)||dom)&&mismatches.length<12)mismatches.push({host,expected,after:b});report.metrics.businessDNS++;}assert.deepEqual(mismatches,[]);
});
const cold={...current,sources:new Map([...sources.keys()].map(k=>[k,[]]))};
check('Drive-dedicated-data-and-shared-Google-routing',()=>{
 for(const [group,probes] of Object.entries({
  'Google Drive':['drive.google.com','sync.drive.google.com','googledrive.com',...contract.driveExactHosts],
  '谷歌服务':['accounts.google.com','docs.google.com','www.googleapis.com','lh3.googleusercontent.com',
   'shared.usercontent.google.com','edge.drive.usercontent.google.com','edge.drivefrontend-pa.googleapis.com'],
 }))for(const host of probes){
  assert.deepEqual(dns(current,host).groups,[group],host);
  for(const protocol of ['TCP','UDP'])assert.equal(f.route(cold,{host,protocol,port:443}).group,group,host);
 }
});
check('critical-domestic-WeChat-selector-and-DNS-affinity',()=>{
 for(const host of ['baidu.com','szfile.weixin.qq.com','szextshort.weixin.qq.com','wxapp.tc.qq.com','qlogo.cn','mmbiz.qpic.cn','multimedia.nt.qq.com.cn','i.gtimg.cn','wxamedia.com','file.daihuo.qq.com','rs-ny.rustdesk.com']){
  assert.deepEqual(dns(current,host).groups,['国内网站'],host);report.metrics.criticalDomesticDNS++;
  for(const protocol of ['TCP','UDP'])for(const selection of ['DIRECT','高纯净度AI用','高网速视频用']){
   assert.equal(f.route(current,{host,protocol,port:443},{selections:{'国内网站':selection}}).policy,selection,host);
   assert.equal(f.route(cold,{host,protocol,port:443},{selections:{'国内网站':selection}}).policy,selection,host);report.metrics.coldRouting++;
  }
  assert.equal(f.route(current,{host,protocol:'UDP',port:443},{udpSupported:false,selections:{'国内网站':'高纯净度AI用'}}).policy,'REJECT',host);
 }
 for(const host of ['api.rustdesk.com','admin.rustdesk.com','stun.rustdesk.com']){
  assert.deepEqual(dns(current,host).groups,['漏网之鱼'],host);
  assert.equal(f.route(current,{host,protocol:'TCP',port:443}).group,'漏网之鱼',host);
 }
 for(const host of ['edu.cn','mirrors.tuna.tsinghua.edu.cn','ac.cn','www.ucas.ac.cn']){
  assert.deepEqual(dns(current,host).groups,['DIRECT'],host);
  for(const protocol of ['TCP','UDP']){
   assert.equal(f.route(current,{host,protocol,port:443},{selections:{'国内网站':'高纯净度AI用'}}).policy,'DIRECT',host);
   assert.equal(f.route(cold,{host,protocol,port:443},{selections:{'国内网站':'高纯净度AI用'}}).policy,'DIRECT',host);
  }
 }
 for(const flow of [{host:'stun.tsinghua.edu.cn',protocol:'UDP',port:443},{host:'turn.cas.ac.cn',protocol:'TCP',port:443},{host:'mirrors.tuna.tsinghua.edu.cn',protocol:'UDP',port:3478},{host:'stun.qq.com.cn',protocol:'UDP',port:443},{host:'stun.gtimg.cn',protocol:'UDP',port:443}]){
  assert.equal(f.route(current,flow).group,'漏网之鱼',flow.host);
 }
 for(const host of ['stun.tsinghua.edu.cn','turn.cas.ac.cn','stun.qq.com.cn','stun.gtimg.cn'])assert.deepEqual(dns(current,host).groups,['漏网之鱼'],host);
 const hostValue=host=>current.config.hosts.find(([k])=>k===host||k==='*.'+host)?.[1]||'';
 assert.ok(hostValue('openai.com').includes('94.140.14.140')&&hostValue('openai.com').includes('8.8.8.8')&&!hostValue('openai.com').includes('alidns.com'));
 assert.ok(hostValue('google.com').includes('94.140.14.140')&&hostValue('google.com').includes('8.8.8.8')&&!hostValue('google.com').includes('doh.pub'));
 assert.ok(hostValue('steampowered.com').includes('dns.alidns.com')&&hostValue('apple.com').includes('doh.pub'));
});
check('unknown-IP-STUN-company-priority-and-no-UDP-DIRECT-fallback',()=>{
 for(const flow of [{ip:'203.0.113.7',protocol:'UDP',port:443},{ip:'2001:db8::7',protocol:'UDP',port:443},{host:'relay.stun.audit.cn',protocol:'UDP',port:443},{host:'ordinary.audit.cn',protocol:'UDP',port:3478},{host:'unreviewed.protocol-audit.net',protocol:'UDP',port:49000}]){
  assert.equal(f.route(current,flow).group,'漏网之鱼');assert.equal(f.route(current,flow,{udpSupported:false}).policy,'REJECT');report.metrics.protectedFlows++;
 }
 for(const host of ['stun.audit.cn','relay.stun.audit.cn','relay.turn.audit.cn'])assert.deepEqual(dns(current,host).groups,['漏网之鱼'],host);
 for(const host of ['stun.l.google.com','turn.livekit.cloud','account.apple.com','microsoft.com']){
  assert.equal(route(host,'UDP').group,contract.canonicalGroup(oldRoute(host,'UDP').group));assert.deepEqual(dns(current,host).groups,dns(before,host).groups.map(contract.canonicalGroup),host);report.metrics.protectedFlows++;
 }
});
report.sourceFiles=['tests/shadowrocket-lean.cjs','tests/domestic-contract.cjs','tests/fixture.cjs','tests/domain-index.cjs','tools/build-shadowrocket-lean.cjs','metadata/shadowrocket-lean.json',manifest.file,...manifest.inputs.map(e=>e.file),...manifest.sources.flatMap(e=>[e.file,e.classifier.file])].filter((e,i,a)=>a.indexOf(e)===i).map(file=>({file,sha256:f.sha(f.local(file))}));
report.status=report.failures.length?'FAIL':'SHADOWROCKET_LEAN_STATIC_PASS_NATIVE_PENDING';
fs.writeFileSync(f.local('validation/shadowrocket-lean.json'),JSON.stringify(report,null,2)+'\n');
console.log(JSON.stringify({status:report.status,checks:report.checks.length,metrics:report.metrics,failures:report.failures.map(e=>({name:e.name,error:e.error.split('\n').slice(0,14).join(' ')})),nativeAcceptance:'NOT_RUN'}));
if(report.failures.length)process.exitCode=1;
}).catch(e=>{console.error(e.stack);process.exitCode=1;});
}
