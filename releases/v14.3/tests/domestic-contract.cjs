'use strict';
// Expectations use the immutable previous normal TCP classification.
const net=require('node:net');
const mediaDomains=require('../data/rules/wechat-media.json');
const domesticResilience=require('../data/rules/domestic-resilience.json');
const rustdesk=require('../data/rules/rustdesk.json');
const eduDomains=['edu.cn','ac.cn'];
const mediaSet=new Set(mediaDomains),eduSet=new Set(eduDomains);
const authorizedDomesticSet=new Set(domesticResilience.authorizedSuffixes||[]);
const rustdeskProxySet=new Set(rustdesk.proxyHosts||[]);
const rustdeskRealIpSet=new Set(rustdesk.realIpHosts||[]);
const rustdeskSuffixSet=new Set([rustdesk.suffix]);
const hasDomainOrSuffix=(set,host)=>{if(!host)return false;if(set.has(host))return true;let pos=host.indexOf('.');while(pos!==-1){if(set.has(host.slice(pos+1)))return true;pos=host.indexOf('.',pos+1);}return false;};
const mediaHost=host=>hasDomainOrSuffix(mediaSet,host);
const eduHost=host=>hasDomainOrSuffix(eduSet,host);
const authorizedDomesticHost=host=>hasDomainOrSuffix(authorizedDomesticSet,host);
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
 if(host==='accounts.youtube.com')return '谷歌服务';
 if(host==='youtubei.googleapis.com'||hasDomainOrSuffix(youtubeSuffixSet,host))return 'YouTube';
 if(driveExactSet.has(host)||hasDomainOrSuffix(driveSuffixSet,host))return 'Google Drive';
 if(hasDomainOrSuffix(ubuntuSuffixSet,host))return '高网速视频用';
 if(rustdeskProxyHost(host))return '漏网之鱼';
}
function expectedRoute(host,protocol,supported,beforeRoute){
 const group=addedServiceGroup(host);
 if(group)return {group,policy:protocol==='UDP'&&!supported?'REJECT':group};
 if(rustdeskHost(host)&&stunName(host))return {group:'漏网之鱼',policy:protocol==='UDP'&&!supported?'REJECT':'漏网之鱼'};
 const old=beforeRoute(host,protocol,supported);
 if(eduDirect(host,beforeRoute))return {group:'DIRECT',policy:'DIRECT'};
 if(mediaDomestic(host,beforeRoute)||(authorizedDomesticHost(host)&&!stunName(host))||rustdeskDomesticHost(host))return {group:'国内网站',policy:'DIRECT'};
 return protocol==='UDP'&&known(host,beforeRoute)?{group:'国内网站',policy:'DIRECT'}:old;
}
function expectedDNS(host,beforeRoute,beforeDNS){
 const group=addedServiceGroup(host);
 if(group)return [group];
 const old=beforeDNS(host);
 if(eduDirect(host,beforeRoute))return ['system'];
 if(rustdeskHost(host)&&stunName(host))return ['漏网之鱼'];
 if(mediaDomestic(host,beforeRoute)||(authorizedDomesticHost(host)&&!stunName(host))||rustdeskDomesticHost(host))return ['国内网站'];
 if(old.groups.length===1&&old.groups[0]==='漏网之鱼'&&beforeRoute(host).group==='DIRECT'&&
    (gatewayDnsExact.has(host)||hasDomainOrSuffix(gatewayDnsSuffixes,host)))return ['DIRECT'];
 return known(host,beforeRoute)&&old.groups.length===1&&old.groups[0]==='漏网之鱼'?['国内网站']:old.groups;
}
module.exports={known,mediaHost,mediaDomestic,eduDomains,eduHost,eduDirect,stunName,stunPort,driveExactHosts,authorizedDomesticHost,rustdeskHost,rustdeskProxyHost,rustdeskDomesticHost,rustdeskRealIpHost,addedServiceGroup,expectedRoute,expectedDNS};
