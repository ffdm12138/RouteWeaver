'use strict';
// Finite domain-only audit index. Cross-checked against fixture routeSlow/DNS.
const f=require('./current-fixture.cjs');
const dotContains=(set,host)=>{if(set.has(host))return true;let pos=host.indexOf('.');while(pos!==-1){if(set.has(host.slice(pos+1)))return true;pos=host.indexOf('.',pos+1);}return false;};
function indexRoute(fixture){
 const exact=new Map(),suffix=new Map(),other=[];let order=0;
 const add=(map,k,v)=>{const cur=map.get(k);if(!cur){map.set(k,v);return;}if(Array.isArray(cur)){for(let i=0;i<cur.length;i++)if(cur[i].group===v.group)return;cur.push(v);}else if(cur.group!==v.group)map.set(k,[cur,v]);};
 function emit(row,group,outer){
  let kind,value,normalized=row;
  if(!row.includes('(')&&!row.includes('/')){
   const comma=row.indexOf(',');kind=row.slice(0,comma);const rest=row.slice(comma+1),c2=rest.indexOf(',');value=c2===-1?rest:rest.slice(0,c2);
  }else{
   normalized=f.cidrRule(row);[kind,value]=f.split(normalized);
  }
  const r={order:order++,group,rule:outer,member:row,policy:group==='国内网站'?'DIRECT':group};
  if(kind==='RULE-SET'){const src=fixture.sources.get(value);for(let i=0;i<src.length;i++)emit(src[i],group,outer);return;}
  if(kind==='DOMAIN')add(exact,value.toLowerCase(),r);
  else if(kind==='DOMAIN-SUFFIX')add(suffix,value.toLowerCase(),r);
  else if(kind!=='IP-CIDR'&&kind!=='IP-CIDR6'&&kind!=='IP-ASN'&&kind!=='USER-AGENT'){
   const regex=kind==='DOMAIN-REGEX'?new RegExp(value.replace(/^\(\?i\)/,''),value.startsWith('(?i)')?'i':''):null;
   other.push({...r,test:regex?flow=>regex.test(flow.host):flow=>f.matches(row,flow,fixture)});
  }
 }
 for(const row of fixture.rules){if(row.startsWith('PROCESS-'))continue;const a=f.split(row),offset=a.at(-1)==='no-resolve'?-2:-1;emit(a.slice(0,offset).join(','),a.at(offset),row);}
 const isIos=fixture.platform==='shadowrocket';
 return (host,protocol='TCP',udpSupported=true)=>{const flow={host,port:443,protocol},restrictUdp=protocol==='UDP'&&!udpSupported&&!isIos;let best;
  const consider=r=>{if((!restrictUdp||r.group==='DIRECT'||r.group==='REJECT'||r.group==='国内网站')&&(!best||r.order<best.order))best=r;};
  const ex=exact.get(host);if(ex){if(Array.isArray(ex))for(let j=0;j<ex.length;j++)consider(ex[j]);else consider(ex);}
  let pos=0;while(true){const sx=suffix.get(pos===0?host:host.slice(pos));if(sx){if(Array.isArray(sx))for(let j=0;j<sx.length;j++)consider(sx[j]);else consider(sx);}pos=host.indexOf('.',pos);if(pos===-1)break;pos++;}
  for(let j=0;j<other.length;j++){const r=other[j];if(best&&r.order>=best.order)break;if((!restrictUdp||r.group==='DIRECT'||r.group==='REJECT'||r.group==='国内网站')&&r.test(flow))consider(r);}
  if(protocol==='UDP'&&!udpSupported&&isIos&&best.group!=='DIRECT'&&best.group!=='REJECT')return {order:best.order,group:'REJECT',rule:best.rule,member:best.member,policy:'REJECT'};
  return best;};
}
const rowIndexCache=new WeakMap();
const emptyRowFn=()=>false;
function rowIndex(rows,fixture){
 if(!rows.length)return emptyRowFn;
 let data=rowIndexCache.get(rows);
 if(!data||data.length!==rows.length){
  const exact=new Set(),suffix=new Set(),other=[];
  for(let i=0;i<rows.length;i++){
   const row=rows[i];
   if(!row.includes('(')){
    const comma=row.indexOf(','),kind=row.slice(0,comma),rest=row.slice(comma+1),c2=rest.indexOf(','),value=c2===-1?rest:rest.slice(0,c2);
    if(kind==='DOMAIN')exact.add(value.toLowerCase());
    else if(kind==='DOMAIN-SUFFIX')suffix.add(value.toLowerCase());
    else if(kind!=='IP-CIDR'&&kind!=='IP-CIDR6'&&kind!=='IP-ASN'&&kind!=='USER-AGENT')other.push(row);
   }else{
    const [kind,value]=f.split(row);
    if(kind==='DOMAIN')exact.add(value.toLowerCase());
    else if(kind==='DOMAIN-SUFFIX')suffix.add(value.toLowerCase());
    else if(!['IP-CIDR','IP-CIDR6','IP-ASN','USER-AGENT'].includes(kind))other.push(row);
   }
  }
  const pureMatch=other.length===0?(host=>exact.has(host)||dotContains(suffix,host)):null;
  data={length:rows.length,exact,suffix,other,pureMatch};
  rowIndexCache.set(rows,data);
 }
 if(data.pureMatch)return data.pureMatch;
 return host=>{if(data.exact.has(host)||dotContains(data.suffix,host))return true;for(let j=0;j<data.other.length;j++)if(f.matches(data.other[j],{host},fixture))return true;return false;};
}
function indexDNS(fixture){
 const ios=fixture.platform==='shadowrocket';
 const parseGroups=servers=>[...new Set(servers.map(server=>{
  if(ios)return decodeURIComponent(server.split('#proxy=')[1]?.split('&')[0]||'DIRECT');
  if(server==='system'||server.startsWith('system://'))return 'system';
  return decodeURIComponent(server.slice(server.lastIndexOf('#')+1).split('&')[0]);
 }))];
 const defaultServers=ios?fixture.config.general['dns-server'].split(','):fixture.config.dns.nameserver;
 const defaultGroups=parseGroups(defaultServers);
 const entries=ios?fixture.config.hosts.filter(([k,v])=>v.startsWith('server:')).map(([k,v])=>[k,v.slice(7).split(',')]):Object.entries(fixture.config.dns['nameserver-policy']);
 // Mihomo uses ordered policy segments. A provider flushes the preceding
 // literal trie; a later exact name does not override that earlier segment.
 const segments=[];let literals=[];
 const flush=()=>{if(literals.length){segments.push({literals});literals=[];}};
 for(const [i,[key,servers]]of entries.entries()){
  if(key.startsWith('rule-set:')){flush();segments.push({key,servers,groups:parseGroups(servers),match:rowIndex(fixture.sources.get(key.slice(9)),fixture)});}
  else literals.push({key,servers,groups:parseGroups(servers),i});
 }
 flush();
 for(const segment of segments){
  if(!segment.literals)continue;
  segment.exact=new Map();segment.suffix=new Map();segment.wild=new Map();
  const add=(map,key,r)=>{if(!map.has(key))map.set(key,[]);map.get(key).push(r);};
  for(const r of segment.literals){
   const key=r.key.toLowerCase();r.score=key.length;
   if(key.startsWith('+.'))add(segment.suffix,key.slice(2),{...r,apex:true});
   else if(ios&&/^\*\.[^*]+$/.test(key))add(segment.suffix,key.slice(2),{...r,apex:false});
   else if(key.startsWith('.'))add(segment.suffix,key.slice(1),{...r,apex:false});
   else if(key.includes('*')){
    const tail=key.slice(key.lastIndexOf('*')+1),bucket=tail.startsWith('.')?tail.slice(1):'';
    add(segment.wild,bucket,{...r,re:new RegExp('^'+key.split('*').map(p=>p.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join(ios?'.*':'[^.]+')+'$','i')});
   }else add(segment.exact,key,{...r,score:1e6});
  }
 }
 return host=>{
  host=host.toLowerCase();let selected;
  for(let sIdx=0;sIdx<segments.length;sIdx++){
   const segment=segments[sIdx];
   if(segment.match){if(segment.match(host)){selected=segment;break;}}
   else{
    let best;
    const consider=r=>{if(!best||r.score>best.score||(r.score===best.score&&r.i<best.i))best=r;};
    const ex=segment.exact.get(host);if(ex)for(let j=0;j<ex.length;j++)consider(ex[j]);
    const hasWild=segment.wild.size>0;
    let pos=0,first=true;
    while(true){
     const tail=first?host:host.slice(pos);
     const sx=segment.suffix.get(tail);if(sx)for(let j=0;j<sx.length;j++){const r=sx[j];if(!first||r.apex)consider(r);}
     if(hasWild){const wx=segment.wild.get(tail);if(wx)for(let j=0;j<wx.length;j++)if(wx[j].re.test(host))consider(wx[j]);}
     const nextDot=host.indexOf('.',pos);if(nextDot===-1)break;pos=nextDot+1;first=false;
    }
    if(hasWild){const w0=segment.wild.get('');if(w0)for(let j=0;j<w0.length;j++)if(w0[j].re.test(host))consider(w0[j]);}
    if(best){selected=best;break;}
   }
  }
  return selected?{key:selected.key,servers:selected.servers,groups:selected.groups}:{key:'default',servers:defaultServers,groups:defaultGroups};
 };
}
module.exports={indexRoute,indexDNS};
