"use strict";
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict'),net=require('node:net');
const root=path.dirname(__dirname), sha=file=>crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const local=name=>{const result=path.resolve(root,name);assert.ok(result.startsWith(root+path.sep),'Escaped path');return result;};
const projectRoot=path.resolve(root,'../..');
const workRoot=fs.existsSync(path.join(projectRoot,'CURRENT_RELEASE.json'))&&path.dirname(root)===path.join(projectRoot,'releases')
  ?path.join(projectRoot,'.work','core','v14.3'):local('.work');
function newExperiment(kind){assert.match(kind,/^[a-z-]+$/);fs.mkdirSync(workRoot,{recursive:true});return fs.mkdtempSync(path.join(workRoot,kind+'-'));}
function captureExperiment(home,kind){
  assert.match(kind,/^[a-z-]+$/);const target=local('validation/experiments/'+kind);fs.mkdirSync(target,{recursive:true});
  for(const entry of fs.readdirSync(home,{withFileTypes:true}))if(entry.isFile()&&['.json','.log'].includes(path.extname(entry.name)))fs.copyFileSync(path.join(home,entry.name),path.join(target,entry.name));
  return path.relative(root,target).replaceAll('\\','/');
}
function generate(platform,input) {
  const file=local(platform==='desktop'?'src/windows/v14.3-windows-flclash.js':platform==='clash-verge'?'src/clash-verge/v14.3-clash-verge.js':platform==='clashmi'?'src/ios/v14.3-clashmi-domestic-protocol-r1.js':'src/android/v14.3-android-flclash.js');
  const context=vm.createContext({console:{log(){}}});vm.runInContext(fs.readFileSync(file,'utf8'),context,{filename:file,timeout:3000});
  return JSON.parse(JSON.stringify(context.main(input||{proxies:[{name:'Audit node',type:'ss',server:'2001:db8::10',port:443,cipher:'aes-128-gcm',password:'test-only',udp:true}],
    tun:{enable:false,'auto-route':false},ipv6:true,dns:{ipv6:true,'fake-ip-range6':'fdfe:dcba:9876::1/64'}})));
}
function split(text){const fields=[];let depth=0,start=0;for(let i=0;i<text.length;i++){if(text[i]==='(')depth++;else if(text[i]===')')depth--;else if(text[i]===','&&depth===0){fields.push(text.slice(start,i));start=i+1;}}assert.equal(depth,0,text);fields.push(text.slice(start));return fields;}
function number(address){const family=net.isIP(address);if(family===4){const parts=address.split('.');return {bits:32,v4:(((+parts[0])<<24)|((+parts[1])<<16)|((+parts[2])<<8)|(+parts[3]))>>>0,value:(BigInt(parts[0])<<24n)|(BigInt(parts[1])<<16n)|(BigInt(parts[2])<<8n)|BigInt(parts[3])};}
  assert.equal(family,6,address);if(address.includes('.')){const cut=address.lastIndexOf(':'),tail=number(address.slice(cut+1)).value;address=address.slice(0,cut+1)+(tail>>16n).toString(16)+':'+(tail&65535n).toString(16);}
  const [a,b]=address.split('::'),left=a?a.split(':'):[],right=b?b.split(':'):[];const parts=address.includes('::')?[...left,...Array(8-left.length-right.length).fill('0'),...right]:left;
  assert.equal(parts.length,8);return {bits:128,value:parts.reduce((n,v)=>(n<<16n)|BigInt('0x'+v),0n)};}
const cidrs=new Map();
function parseIPv4Int(address){if(!address||address.includes(':'))return -1;const p=address.split('.');if(p.length!==4)return -1;for(let i=0;i<4;i++){const s=p[i];if(!s||s.length>3)return -1;const n=Number(s);if(!Number.isInteger(n)||n<0||n>255||String(n)!==s)return -1;}return (((+p[0])<<24)|((+p[1])<<16)|((+p[2])<<8)|(+p[3]))>>>0;}
function cidrMatch(address,cidr){if(!address)return false;let range=cidrs.get(cidr);if(!range){const [base,maskStr]=cidr.split('/'),parsed=number(base),mask=Number(maskStr),shift=BigInt(parsed.bits-mask);range={bits:parsed.bits,mask,shift,prefix:parsed.value>>shift,v4Mask:parsed.bits===32?(mask===0?0:(0xffffffff<<(32-mask))>>>0):0,v4Net:parsed.bits===32?(mask===0?0:(parsed.v4&(0xffffffff<<(32-mask)))>>>0):0};cidrs.set(cidr,range);}
  if(range.bits===32){const v4=parseIPv4Int(address);if(v4!==-1)return ((v4&range.v4Mask)>>>0)===range.v4Net;}
  const ip=number(address);return range.bits===ip.bits&&(ip.value>>range.shift)===range.prefix;}
function rows(file){return fs.readFileSync(file,'utf8').split(/\r?\n/).map(s=>s.trim()).filter(s=>s&&!s.startsWith('#'));}
const verifiedFileCache=new Map();
function cachedDigestAndRows(file,behavior){
 const st=fs.statSync(file),stamp=st.size+':'+st.mtimeMs,key=file+'|'+behavior;
 const prev=verifiedFileCache.get(key);
 if(prev&&prev.stamp===stamp)return prev;
 const raw=fs.readFileSync(file);
 const digest=crypto.createHash('sha256').update(raw).digest('hex');
 const lines=raw.toString('utf8').split(/\r?\n/),out=[];
 for(let i=0;i<lines.length;i++){
  const s=lines[i].trim();if(!s||s.charCodeAt(0)===35)continue;
  out.push(s.includes(',')?s:behavior==='domain'?(s.startsWith('+.')?'DOMAIN-SUFFIX,'+s.slice(2):s.includes('*')?'DOMAIN-WILDCARD,'+s:'DOMAIN,'+s):'IP-CIDR,'+s);
 }
 const entry={stamp,digest,out};
 verifiedFileCache.set(key,entry);
 return entry;
}
function load(platform){const lock=JSON.parse(fs.readFileSync(local('data/rule-sources.lock.json'),'utf8')),sources=new Map(),inputs=[];
  if(platform!=='shadowrocket'){const config=generate(platform);for(const [name,p]of Object.entries(config['rule-providers'])){
    if(p.type==='inline'){sources.set(name,p.behavior==='domain'?p.payload.map(r=>r.startsWith('+.')?'DOMAIN-SUFFIX,'+r.slice(2):'DOMAIN,'+r):p.payload);continue;}const entry=lock.sources.find(s=>s.id===name&&s.url===p.url);assert.ok(entry,'Unbound provider '+name);
    const cached=cachedDigestAndRows(local(entry.classifier.file),p.behavior);assert.equal(cached.digest,entry.classifier.sha256);
    sources.set(name,cached.out);inputs.push(entry);}
    return {platform,config,rules:config.rules,sources,inputs};}
  const text=fs.readFileSync(local('src/ios/v14.2-shadowrocket.conf'),'utf8'),manifest=JSON.parse(fs.readFileSync(local('metadata/shadowrocket-sources.json'),'utf8'));
  const section=name=>text.split('['+name+']')[1].split(/\n\[/)[0].split(/\r?\n/).map(s=>s.trim()).filter(s=>s&&!s.startsWith('#'));
  for(const p of manifest.ruleSets){const entry=lock.sources.find(s=>s.url===p.url&&s.platforms.includes('shadowrocket'));assert.ok(entry,p.url);assert.equal(sha(local(entry.classifier.file)),entry.classifier.sha256);sources.set(p.url,rows(local(entry.classifier.file)));inputs.push(entry);}
  const general=Object.fromEntries(section('General').filter(s=>s.includes('=')).map(s=>{const at=s.indexOf('=');return [s.slice(0,at).trim(),s.slice(at+1).trim()];}));
  const hosts=section('Host').map(s=>{const at=s.indexOf('=');return [s.slice(0,at).trim(),s.slice(at+1).trim()];});
  return {platform,config:{general,hosts},rules:section('Rule'),sources,inputs,manifest};}
function installReviewedProviders(config,home){const lock=JSON.parse(fs.readFileSync(local('data/rule-sources.lock.json'),'utf8')),inputs=[];
  for(const [name,p]of Object.entries(config['rule-providers'])){if(p.type==='inline')continue;const entry=lock.sources.find(s=>s.id===name&&s.url===p.url);assert.ok(entry,name);assert.equal(sha(local(entry.file)),entry.sha256);
    const target=path.resolve(home,p.path);assert.ok(target.startsWith(home+path.sep));fs.mkdirSync(path.dirname(target),{recursive:true});fs.copyFileSync(local(entry.file),target);inputs.push({name,file:entry.file,sha256:entry.sha256});}
  return inputs;}
const wildcardRe=value=>new RegExp('^'+value.replace(/[.+^${}()|[\]\\]/g,'\\$&').replace(/\*/g,'.*').replace(/\?/g,'.')+'$','i');
const ruleCache=new Map();
function compileRule(rule){
 let c=ruleCache.get(rule);if(c)return c;
 const fields=split(rule),type=fields[0],value=fields[1],valueLower=(value||'').toLowerCase();
 const group=fields.at(-1)==='no-resolve'?fields.at(-2):fields.at(-1);
 c={rule,fields,type,value,valueLower,dotValueLower:'.'+valueLower,group,regex:null,ports:null,asn:0,children:null};
 if(type==='DOMAIN-WILDCARD'||type==='USER-AGENT')c.regex=wildcardRe(value);
 else if(type==='DOMAIN-REGEX')c.regex=new RegExp(value.replace(/^\(\?i\)/,''),value.startsWith('(?i)')?'i':'');
 else if(type==='IP-ASN')c.asn=Number(value);
 else if(type==='DST-PORT')c.ports=value.split('/').map(p=>{const[a,b=a]=p.split('-').map(Number);return [a,b];});
 else if(type==='AND'||type==='OR'||type==='NOT'){
  c.children=split(value.slice(1,-1)).map(s=>compileRule(s.slice(1,-1)));
 }
 if(ruleCache.size>50000)ruleCache.clear();
 ruleCache.set(rule,c);
 return c;
}
const providerIndexes=new WeakMap();
function providerMatch(rows,flow,fixture,hostLower){
  let index=providerIndexes.get(rows);
  if(!index||index.length!==rows.length){const exact=new Set(),suffix=new Set(),other=[];for(let i=0;i<rows.length;i++){const c=compileRule(rows[i]);if(c.type==='DOMAIN')exact.add(c.valueLower);else if(c.type==='DOMAIN-SUFFIX')suffix.add(c.valueLower);else other.push(c);}index={length:rows.length,exact,suffix,other};providerIndexes.set(rows,index);}
  const host=hostLower!==undefined?hostLower:(flow.host||'').toLowerCase();
  if(host){if(index.exact.has(host)||index.suffix.has(host))return true;let dot=host.indexOf('.');while(dot!==-1){if(index.suffix.has(host.slice(dot+1)))return true;dot=host.indexOf('.',dot+1);}}
  for(let i=0;i<index.other.length;i++)if(matchesCompiled(index.other[i],flow,fixture,host))return true;
  return false;
}
function matchesCompiled(c,flow,fixture,hostLower){
  const type=c.type,host=hostLower!==undefined?hostLower:(flow.host||'').toLowerCase();
  if(type==='DOMAIN')return host===c.valueLower;
  if(type==='DOMAIN-SUFFIX')return host===c.valueLower||host.endsWith(c.dotValueLower);
  if(type==='DOMAIN-KEYWORD')return host.includes(c.valueLower);
  if(type==='DOMAIN-WILDCARD')return c.regex.test(host);
  if(type==='USER-AGENT')return c.regex.test(flow.userAgent||'');
  if(type==='DOMAIN-REGEX')return c.regex.test(host);
  if(type==='IP-CIDR'||type==='IP-CIDR6')return cidrMatch(flow.ip,c.value);
  if(type==='IP-ASN')return flow.asn===c.asn;
  if(type==='DST-PORT'){const port=flow.port;for(let i=0;i<c.ports.length;i++)if(port>=c.ports[i][0]&&port<=c.ports[i][1])return true;return false;}
  if(type==='NETWORK'||type==='PROTOCOL')return (flow.protocol||'TCP').toLowerCase()===c.valueLower;
  if(type==='IN-TYPE')return (flow.inType||'SOCKS').toLowerCase()===c.valueLower;
  if(type==='RULE-SET'){assert.ok(fixture.sources.has(c.value),c.value);return providerMatch(fixture.sources.get(c.value),flow,fixture,host);}
  if(type==='MATCH'||type==='FINAL')return true;
  assert.ok(['AND','OR','NOT'].includes(type),c.rule);
  const children=c.children;
  if(type==='AND'){for(let i=0;i<children.length;i++)if(!matchesCompiled(children[i],flow,fixture,host))return false;return true;}
  if(type==='OR'){for(let i=0;i<children.length;i++)if(matchesCompiled(children[i],flow,fixture,host))return true;return false;}
  return !matchesCompiled(children[0],flow,fixture,host);
}
function matches(rule,flow,fixture){return matchesCompiled(compileRule(rule),flow,fixture);}
const routeIndexes=new WeakMap();
function getRouteIndex(fixture){
  let idx=routeIndexes.get(fixture.rules);
  if(!idx||idx.length!==fixture.rules.length){
    const items=new Array(fixture.rules.length),exact=new Map(),suffix=new Map(),other=[];
    const add=(map,k,i)=>{let list=map.get(k);if(!list){list=[];map.set(k,list);}list.push(i);};
    for(let i=0;i<fixture.rules.length;i++){
      const c=compileRule(fixture.rules[i]);items[i]=c;
      if(c.type==='DOMAIN')add(exact,c.valueLower,i);
      else if(c.type==='DOMAIN-SUFFIX')add(suffix,c.valueLower,i);
      else other.push(i);
    }
    idx={length:fixture.rules.length,items,exact,suffix,other};
    routeIndexes.set(fixture.rules,idx);
  }
  return idx;
}
function route(fixture,flow,options={}){
  const idx=getRouteIndex(fixture),hostLower=(flow.host||'').toLowerCase(),selections=options.selections,restrictUdp=flow.protocol==='UDP'&&options.udpSupported===false,isIos=fixture.platform==='shadowrocket';
  const domHits=[];
  if(hostLower){
    const ex=idx.exact.get(hostLower);if(ex)for(let i=0;i<ex.length;i++)domHits.push(ex[i]);
    const sx0=idx.suffix.get(hostLower);if(sx0)for(let i=0;i<sx0.length;i++)domHits.push(sx0[i]);
    let dot=hostLower.indexOf('.');
    while(dot!==-1){const sx=idx.suffix.get(hostLower.slice(dot+1));if(sx)for(let i=0;i<sx.length;i++)domHits.push(sx[i]);dot=hostLower.indexOf('.',dot+1);}
    if(domHits.length>1)domHits.sort((a,b)=>a-b);
  }
  let di=0,oi=0;
  const dLen=domHits.length,oLen=idx.other.length,items=idx.items;
  while(di<dLen||oi<oLen){
    let rIdx;
    if(di<dLen&&(oi>=oLen||domHits[di]<=idx.other[oi])){
      rIdx=domHits[di++];
    }else{
      rIdx=idx.other[oi++];
      if(!matchesCompiled(items[rIdx],flow,fixture,hostLower))continue;
    }
    const item=items[rIdx],group=item.group,policy=(selections&&selections[group])||(group==='国内网站'?'DIRECT':group);
    if(restrictUdp&&policy!=='DIRECT'&&policy!=='REJECT'){
      if(isIos)return {policy:'REJECT',group,index:rIdx,rule:item.rule};
      continue;
    }
    return {policy,group,index:rIdx,rule:item.rule};
  }
  throw Error('No matching rule');
}
function routeSlow(fixture,flow,options={}){
  const idx=getRouteIndex(fixture),hostLower=(flow.host||'').toLowerCase(),selections=options.selections,restrictUdp=flow.protocol==='UDP'&&options.udpSupported===false,isIos=fixture.platform==='shadowrocket',items=idx.items;
  for(let rIdx=0;rIdx<items.length;rIdx++){
    const item=items[rIdx];if(!matchesCompiled(item,flow,fixture,hostLower))continue;
    const group=item.group,policy=(selections&&selections[group])||(group==='国内网站'?'DIRECT':group);
    if(restrictUdp&&policy!=='DIRECT'&&policy!=='REJECT'){
      if(isIos)return {policy:'REJECT',group,index:rIdx,rule:item.rule};
      continue;
    }
    return {policy,group,index:rIdx,rule:item.rule};
  }
  throw Error('No matching rule');
}
function dnsPatternMatches(key,host){key=key.toLowerCase();host=host.toLowerCase();if(key.startsWith('+.'))return host===key.slice(2)||host.endsWith(key.slice(1));if(key.startsWith('.'))return host.endsWith(key)&&host!==key.slice(1);if(key.startsWith('*.'))return host.endsWith(key.slice(1));if(key.includes('*'))return new RegExp('^'+key.replace(/[.+^${}()|[\]\\]/g,'\\$&').replace(/\*/g,'.*')+'$').test(host);return key===host;}
const dnsPolicyCache=new WeakMap();
function buildDnsLiteralIndex(rows,ios){
  const exact=new Map(),suffix=new Map(),wild=[];
  const add=(map,k,r)=>{let list=map.get(k);if(!list){list=[];map.set(k,list);}list.push(r);};
  const parseGroups=(servers)=>ios?[...new Set(servers.map(s=>decodeURIComponent(s.split('#proxy=')[1]?.split('&')[0]||'DIRECT')))]:[...new Set(servers.map(s=>s==='system'?s:decodeURIComponent(s.slice(s.lastIndexOf('#')+1).split('&')[0])))];
  for(let order=0;order<rows.length;order++){
    const [origKey,val]=rows[order];
    const servers=ios?val.slice(7).split(','):val,groups=parseGroups(servers),key=origKey.toLowerCase(),score=origKey.length;
    const entry={origKey,key,servers,groups,score,order};
    if(key.startsWith('+.'))add(suffix,key.slice(2),{...entry,apex:true});
    else if(key.startsWith('.'))add(suffix,key.slice(1),{...entry,apex:false});
    else if(key.startsWith('*.')){if(!key.slice(2).includes('*'))add(suffix,key.slice(2),{...entry,apex:false});else wild.push({...entry,re:new RegExp('^'+key.replace(/[.+^${}()|[\]\\]/g,'\\$&').replace(/\*/g,'.*')+'$')});}
    else if(key.includes('*'))wild.push({...entry,re:new RegExp('^'+key.replace(/[.+^${}()|[\]\\]/g,'\\$&').replace(/\*/g,'.*')+'$')});
    else add(exact,key,entry);
  }
  return {exact,suffix,wild};
}
function matchDnsLiterals(idx,hostLower){
  let best=null;
  const better=(a,b)=>!b||a.score>b.score||(a.score===b.score&&a.order<b.order);
  const ex=idx.exact.get(hostLower);
  if(ex){best=ex[0];}
  if(!best){
    let pos=0,first=true;
    while(true){
      const tail=first?hostLower:hostLower.slice(pos);
      const sx=idx.suffix.get(tail);
      if(sx)for(let i=0;i<sx.length;i++){const r=sx[i];if((!first||r.apex)&&better(r,best))best=r;}
      const next=hostLower.indexOf('.',pos);if(next===-1)break;pos=next+1;first=false;
    }
    for(let i=0;i<idx.wild.length;i++){const r=idx.wild[i];if(better(r,best)&&r.re.test(hostLower))best=r;}
  }
  return best;
}
function dnsPolicyFor(fixture,host){
  const hostLower=(host||'').toLowerCase();
  if(fixture.platform==='shadowrocket'){
    let c=dnsPolicyCache.get(fixture.config.hosts);
    if(!c||c.length!==fixture.config.hosts.length){
      const rows=fixture.config.hosts.filter(([,v])=>v.startsWith('server:'));
      const defServers=fixture.config.general['dns-server'].split(',');
      c={length:fixture.config.hosts.length,lit:buildDnsLiteralIndex(rows,true),def:{key:'default',servers:defServers,groups:[...new Set(defServers.map(s=>decodeURIComponent(s.split('#proxy=')[1]?.split('&')[0]||'DIRECT')))]}};
      dnsPolicyCache.set(fixture.config.hosts,c);
    }
    const sel=matchDnsLiterals(c.lit,hostLower);
    return sel?{key:sel.origKey,servers:sel.servers,groups:sel.groups}:c.def;
  }
  const np=fixture.config.dns['nameserver-policy'];
  let c=dnsPolicyCache.get(np);
  if(!c){
    const entries=Object.entries(np),lits=[],ruleSets=[];
    for(const [k,v] of entries){if(k.startsWith('rule-set:'))ruleSets.push([k,v,compileRule('RULE-SET,'+k.slice(9)),[...new Set(v.map(s=>s==='system'?s:decodeURIComponent(s.slice(s.lastIndexOf('#')+1).split('&')[0])))]]);else lits.push([k,v]);}
    const defServers=fixture.config.dns.nameserver;
    c={lit:buildDnsLiteralIndex(lits,false),ruleSets,def:{key:'default',servers:defServers,groups:[...new Set(defServers.map(s=>s==='system'?s:decodeURIComponent(s.slice(s.lastIndexOf('#')+1).split('&')[0])))]}};
    dnsPolicyCache.set(np,c);
  }
  const litHit=matchDnsLiterals(c.lit,hostLower);
  if(litHit)return {key:litHit.origKey,servers:litHit.servers,groups:litHit.groups};
  for(let i=0;i<c.ruleSets.length;i++){
    const [key,servers,compiled,groups]=c.ruleSets[i];
    if(matchesCompiled(compiled,{host},fixture,hostLower))return {key,servers,groups};
  }
  return c.def;
}
module.exports={root,local,sha,generate,load,split,number,matches,route,routeSlow,dnsPolicyFor,installReviewedProviders,newExperiment,captureExperiment};
