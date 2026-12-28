'use strict';
// Expectations use the immutable previous normal TCP classification.
const net=require('node:net');
const mediaDomains=require('../data/rules/wechat-media.json');
const domesticResilience=require('../data/rules/domestic-resilience.json');
const rustdesk=require('../data/rules/rustdesk.json');
const eduDomains=['edu.cn','ac.cn'];
const mediaSet=new Set(mediaDomains),eduSet=new Set(eduDomains);
const authorizedDomesticSet=new Set([...domesticResilience.authorizedSuffixes,...domesticResilience.authorizedInlineSuffixes]);
const rustdeskProxySet=new Set(rustdesk.proxyHosts||[]);
const rustdeskRealIpSet=new Set(rustdesk.realIpHosts||[]);
const rustdeskSuffixSet=new Set([rustdesk.suffix]);
const hasDomainOrSuffix=(set,host)=>{if(!host)return false;if(set.has(host))return true;let pos=host.indexOf('.');while(pos!==-1){if(set.has(host.slice(pos+1)))return true;pos=host.indexOf('.',pos+1);}return false;};
// Apply only the reviewed ownership deltas to the historical reference model.
// This expectation does not read the generated providers or their ordering.
const regional=require('../data/rules/regional-services.json');
const readRows=name=>require('node:fs').readFileSync(require('node:path').join(__dirname,
 '../data/rules/reviewed/v12r-domain-'+name+'.list'),'utf8').trim().split(/\r?\n/);
const china = new Set([...regional.mainlandBilibili, ...regional.microsoft.cnSuffixes,
 ...readRows('microsoft_at_cn').filter(r=>/^DOMAIN-SUFFIX,.*\.cn$/.test(r)).map(r=>r.split(',')[1])
 .filter(d=>!regional.microsoft.keepShared.includes(d))]);
const appleExact = new Set(), appleParents = new Set();
for(const row of readRows('apple_at_cn')){
 const [kind,h]=row.split(',');
 (kind==='DOMAIN'?appleExact:appleParents).add(h);
}
const msIntl=new Set(regional.microsoft.international);
const githubStorage=new Set(readRows('microsoft-mrs').filter(r=>r.startsWith('github-')&&r.endsWith('.s3.amazonaws.com')));
const shared=new Set(require('../data/rules/company-core.json').groups['公共基础服务']
 .filter(r=>r.startsWith('DOMAIN-SUFFIX,')).map(r=>r.split(',')[1]));
const canonicalGroup=name=>name==='苹果国际'?'苹果服务':name==='微软生态'?'微软国际':name;
function regionalGroup(host){
 if(githubStorage.has(host)||hasDomainOrSuffix(msIntl,host)||regional.microsoft.internationalHosts.includes(host))return '微软国际';
 if(appleExact.has(host)||hasDomainOrSuffix(appleParents,host))return '苹果服务';
 if(regional.microsoft.cnHosts.includes(host)||hasDomainOrSuffix(china,host))
  return hasDomainOrSuffix(shared,host)?'公共基础服务':'国内网站';
}
const mediaHost=host=>hasDomainOrSuffix(mediaSet,host);
const eduHost=host=>hasDomainOrSuffix(eduSet,host);
const authorizedDomesticHost=host=>domesticResilience.authorizedExactHosts.includes(host)||hasDomainOrSuffix(authorizedDomesticSet,host);
const rustdeskHost=host=>hasDomainOrSuffix(rustdeskSuffixSet,host);
const rustdeskProxyHost=host=>!!(host&&rustdeskProxySet.has(host.toLowerCase()));
const rustdeskRealIpHost=host=>!!(host&&rustdeskRealIpSet.has(host.toLowerCase()));
const stunName=host=>/(^|\.)(?:stun|turn)\./i.test(host||'');
const stunPort=port=>Number(port)===3478||Number(port)===5349||Number(port)>=19302&&Number(port)<=19309;
const rustdeskDomesticHost=host=>rustdeskHost(host)&&!rustdeskProxyHost(host)&&!stunName(host);
const known=(host,beforeRoute)=>!!host&&!net.isIP(host)&&!stunName(host)&&beforeRoute(host).group==='国内网站';
const mediaDomestic=(host,beforeRoute)=>mediaHost(host)&&!stunName(host)&&
 ['DIRECT','国内网站','漏网之鱼'].includes(beforeRoute(host).group);
const eduDirect=(host,beforeRoute)=>eduHost(host)&&!stunName(host)&&
 ['DIRECT','国内网站','漏网之鱼'].includes(beforeRoute(host).group);
const driveExactHosts = [
 'drive.googleapis.com', 'drive.usercontent.google.com', 'drive-data-export.usercontent.google.com',
 'drive-data-export-eu.usercontent.google.com', 'drive-thirdparty.googleusercontent.com',
 'driveactivity.googleapis.com', 'drivefrontend-pa.clients6.google.com', 'drivefrontend-pa.googleapis.com',
 'drivelabels.googleapis.com', 'drivesharefrontend-pa.clients6.google.com', 'drivesharefrontend-pa.googleapis.com',
];
const youtubeSuffixSet=new Set(['youtube.com','youtu.be','googlevideo.com','ytimg.com','youtube-nocookie.com']);
const driveExactSet=new Set(driveExactHosts),driveSuffixSet=new Set(['drive.google.com','googledrive.com']);
const ubuntuSuffixSet=new Set(['archive.ubuntu.com','security.ubuntu.com','ports.ubuntu.com','old-releases.ubuntu.com']);
const gatewayDnsExact=new Set([
 'instant.arubanetworks.com','setmeup.arubanetworks.com','asusrouter.com','router.asus.com',
 'www.asusrouter.com','oasisauth.h3c.com','routerlogin.com','www.routerlogin.com',
 'tplogin.cn','miwifi.com','www.miwifi.com','local.adguard.org',
]);
const gatewayDnsSuffixes=new Set(['tplinkwifi.net','tendawifi.com','hiwifi.com','phicomm.me','peiluyou.com','leike.cc']);
function addedServiceGroup(host){
 if(domesticResilience.directExactHosts.includes(host))return 'DIRECT';
 if(host==='accounts.youtube.com')return '谷歌服务';
 if(host==='youtubei.googleapis.com'||hasDomainOrSuffix(youtubeSuffixSet,host))return 'YouTube';
 if(driveExactSet.has(host)||hasDomainOrSuffix(driveSuffixSet,host))return 'Google Drive';
 if(hasDomainOrSuffix(ubuntuSuffixSet,host))return '高网速视频用';
 if(rustdeskProxyHost(host))return '漏网之鱼';
}
function expectedRoute(host,protocol,supported,beforeRoute){
 const group=addedServiceGroup(host)||regionalGroup(host);
 if(group==='国内网站'||group==='DIRECT')return {group,policy:'DIRECT'};
 if(group)return {group,policy:protocol==='UDP'&&!supported?'REJECT':group};
 if(rustdeskHost(host)&&stunName(host))return {group:'漏网之鱼',policy:protocol==='UDP'&&!supported?'REJECT':'漏网之鱼'};
 const prior=beforeRoute(host,protocol,supported);
 const old={...prior,group:canonicalGroup(prior.group),policy:canonicalGroup(prior.policy)};
 if(eduDirect(host,beforeRoute))return {group:'DIRECT',policy:'DIRECT'};
 if(mediaDomestic(host,beforeRoute)||(authorizedDomesticHost(host)&&!stunName(host))||rustdeskDomesticHost(host))return {group:'国内网站',policy:'DIRECT'};
 return protocol==='UDP'&&known(host,beforeRoute)?{group:'国内网站',policy:'DIRECT'}:old;
}
function expectedDNS(host,beforeRoute,beforeDNS){
 const group=addedServiceGroup(host)||regionalGroup(host);
 if(group)return [group];
 const old=beforeDNS(host);
 if(eduDirect(host,beforeRoute))return ['system'];
 if(rustdeskHost(host)&&stunName(host))return ['漏网之鱼'];
 if(mediaDomestic(host,beforeRoute)||(authorizedDomesticHost(host)&&!stunName(host))||rustdeskDomesticHost(host))return ['国内网站'];
 if(old.groups.length===1&&old.groups[0]==='漏网之鱼'&&beforeRoute(host).group==='DIRECT'&&
    (gatewayDnsExact.has(host)||hasDomainOrSuffix(gatewayDnsSuffixes,host)))return ['DIRECT'];
 return known(host,beforeRoute)&&old.groups.length===1&&old.groups[0]==='漏网之鱼'?['国内网站']:old.groups.map(canonicalGroup);
}
module.exports={canonicalGroup,regionalGroup,known,mediaHost,mediaDomestic,eduDomains,eduHost,eduDirect,stunName,stunPort,driveExactHosts,authorizedDomesticHost,rustdeskHost,rustdeskProxyHost,rustdeskDomesticHost,rustdeskRealIpHost,addedServiceGroup,expectedRoute,expectedDNS};
