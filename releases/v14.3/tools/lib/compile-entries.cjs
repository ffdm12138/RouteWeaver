'use strict';
// Build-time compiler: reviewed policy -> shared functions -> client adapter -> network mode.
// Generated scripts perform no filesystem access and require no package at runtime.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {render}=require('./render-runtime.cjs');
const {compact,fragments}=require('./compact-tables.cjs');
const {loadTailscalePolicy,processRules}=require('./tailscale-policy.cjs');
const windowsWeChatProcesses = ['Weixin.exe', 'WeChat.exe', 'QQ.exe', 'TIM.exe'];
const wechatProcesses = {
 windows: windowsWeChatProcesses,
 clashVerge: windowsWeChatProcesses,
 macosFlClash: ['WeChat', 'QQ'],
 android: ['com.tencent.mm', 'com.tencent.mobileqq', 'com.tencent.tim'],
};
function replaceOnce(code,needle,value){assert.equal(code.split(needle).length,2,'Client adapter anchor: '+needle);return code.replace(needle,value);}
function omitExplicitTunRouteAddress(code) {
 return replaceOnce(code, '  config.tun["route-address"] = ["0.0.0.0/0", "::/0"];\n', '');
}
function renameMain(code,name){assert.equal((code.match(/^function main\(input(?:, profileName)?\)/gm)||[]).length,1);return code.replace('function main(','function '+name+'(');}
// Keep the policy files readable. Only the standalone asset uses indices for
// exact same-group rows already present in the reviewed inline classifier.
function packServiceHosts(services, core) {
 return services.map(service => {
  const rows = core[service.name];
  if (!rows) return service;
  const positions = new Map(rows.map((row, index) => [row, index]));
  const packed = {...service};
  for (const [field, kind] of [['seeds', 'DOMAIN-SUFFIX'], ['exact', 'DOMAIN']]) {
   if (service[field]) packed[field] = service[field].map(host => positions.get(kind + ',' + host) ?? host);
  }
  return packed;
 });
}
function networkModes(raw,adapter,acceptSerializedInput=false,autoAdapter=""){
 const base=renameMain(raw,'v14NetworkModeBase');
 const compat=renameMain(adapter,'v14IPv4LocalMain');
 return '// One current entry; set the default below, or use x-routeweaver.network-mode in the input. Auto requires the matching native core; JS alone cannot inspect physical egress.\n'+
  'const ROUTEWEAVER_DEFAULT_NETWORK_MODE = "auto";\n'+base.trimEnd()+'\n\n'+compat.trimEnd()+'\n\n'+autoAdapter.trimEnd()+`\n
function main(input, profileName) {
${acceptSerializedInput?'  if (typeof input === "string") { try { input = JSON.parse(input); } catch (_) { v14Fail("Clash Mi JSON 输入无效。"); } }\n':''}  if (!v14Object(input)) v14Fail("覆写输入必须是配置对象。");
  const options = v14Object(input["x-routeweaver"]) ? input["x-routeweaver"] : {};
  const prior = v14Object(input["x-v14-generated"]) ? input["x-v14-generated"] : {};
  const mode = options["network-mode"] ||
    (prior.version === V14.version && ["auto", "dual-stack", "ipv4-local"].includes(prior.networkMode) ? prior.networkMode : ROUTEWEAVER_DEFAULT_NETWORK_MODE);
  if (!["auto", "dual-stack", "ipv4-local"].includes(mode)) v14Fail("network-mode 仅支持 auto、dual-stack 或 ipv4-local。");
  if (mode === "auto") return v14AutoLocalMain(input, profileName);
  const config = mode === "ipv4-local" ? v14IPv4LocalMain(input, profileName) : v14NetworkModeBase(v14PrepareNetworkInput(input), profileName);
  delete config["routeweaver-local-family"];
  return config;
}
`;
}
function compile(root, {functions = {}, emit} = {}){
 const read=n=>fs.readFileSync(path.join(root,n),'utf8');
 const policy=require('./reviewed-policy.cjs')(root),{core,services,embedded,pins}=policy;
 const tailscale=loadTailscalePolicy(root);
 const tailscaleRuntime='runtime/shared/v14Tailscale.js.in';
 const wechatFile='data/rules/wechat-media.json', wechatRuntime='runtime/shared/v14WeChat.js.in';
 const wechatDomains=JSON.parse(read(wechatFile));
 const qqMediaFile='data/rules/qq-media-ipv4.json';
 const rustdeskFile='data/rules/rustdesk.json', rustdesk=JSON.parse(read(rustdeskFile));
 const rustdeskMeta={suffix:rustdesk.suffix,proxyHosts:rustdesk.proxyHosts,realIpHosts:rustdesk.realIpHosts,serverIpv4s:rustdesk.serverIpv4s};
 const sunloginFile='data/rules/sunlogin.json', sunlogin=JSON.parse(read(sunloginFile));
 assert.equal(sunlogin.udpRelayPort,4118,'Unexpected Sunlogin UDP port');
 assert.ok(Array.isArray(sunlogin.snifferSkipDomains)&&sunlogin.snifferSkipDomains.length>0,'Missing Sunlogin sniffer skips');
 const directFile='data/rules/manual-direct-ip.json';
 const vps=fs.existsSync(path.join(root,directFile))?JSON.parse(read(directFile)):null;
 if(vps)assert.equal(vps.rule,'IP-CIDR,'+vps.address+',DIRECT,no-resolve');
 // Compact the generated service data to leave room for the native fallback
 // runtime within the standalone script budget.
 const tableFile='runtime/shared/v14ServiceTables.js.in';
 // Intern repeated rule kinds without altering order or the per-group row indices.
 const packed = Object.fromEntries(Object.entries(core).map(([name,rows])=>[name,rows.map(row=>{
   const i=row.indexOf(','), kind=['DOMAIN','DOMAIN-SUFFIX','DOMAIN-REGEX'].indexOf(row.slice(0,i));
   assert.ok(kind>=0,row);
   return kind+row.slice(i+1);
 })]));
 const serviceTables=render(read(tableFile), {GITHUB_SHARED:JSON.stringify(policy.region.github),
  TABLE_PARTS:JSON.stringify(fragments),CORE:compact(packed),SERVICES:compact(packServiceHosts(services,core))});
 // Emit each immutable source prefix once, with its exact approved paths.
 const byPrefix=new Map();
 for (const url of Object.values(pins)){
   const [,prefix,relative]=url.match(/^(https:\/\/raw\.githubusercontent\.com\/[^/]+\/[^/]+\/[a-f0-9]{40}\/)(.+)$/);
   if(!byPrefix.has(prefix))byPrefix.set(prefix,[]);
   byPrefix.get(prefix).push(relative);
 }
 const values={SERVICE_TABLES:serviceTables,
  DIRECT_HOSTS:JSON.stringify(policy.selected.directExactHosts),
  REGIONAL_DNS:JSON.stringify(policy.region.dnsLiterals),
  EMBEDDED:compact(embedded),// Recover the lookup key from the immutable URL, just as reviewed-policy does.
  PINS:'Object.fromEntries('+JSON.stringify([...byPrefix])+'.flatMap(([p,paths])=>paths.map(t=>[p.slice(0,-41)+"meta/"+t,p+t])))',
  QQ_MEDIA_CIDRS:JSON.stringify(JSON.parse(read(qqMediaFile))),
  DOMESTIC_SEEDS:JSON.stringify(policy.domesticSeeds), SELECTOR_DEFAULTS:JSON.stringify(policy.selectorDefaults),
  GROUP_DISPLAY_PRIORITY:JSON.stringify(policy.groupDisplayPriority),
  DIRECT_RULE_INITIALIZER:vps?'  // Explicit user-authorized IPv4 exception, all protocols/ports, before all other rules.\n  const rules = ['+JSON.stringify(vps.rule)+', "DOMAIN,v14-runtime-check.invalid,REJECT"], emitted = new Set(['+JSON.stringify('IP-CIDR,'+vps.address+',no-resolve')+']);':'  const rules = ["DOMAIN,v14-runtime-check.invalid,REJECT"], emitted = new Set();',
  DIRECT_RULE_MARKER:vps?', vpsDirectRevision: '+JSON.stringify(vps.revision):''};
 const inputs=['tools/lib/regional.cjs','data/rules/regional-services.json','tools/lib/compile-entries.cjs','tools/lib/render-runtime.cjs','tools/lib/reviewed-policy.cjs','data/rules/business-services.json','data/rules/domestic-direct.json','data/rules/domestic-resilience.json','tools/clashmi-adapter.js','tools/macos-flclash-adapter.js','tools/clash-verge-adapter.js','tools/ipv4-local-adapter.js','tools/auto-local-adapter.js','data/client-capabilities.json',...(vps?[directFile]:[])];
 const fallbackFile='runtime/shared/v14NativeFallback.js.in',fallback=read(fallbackFile);
 inputs.push(fallbackFile,tableFile,'tools/lib/compact-tables.cjs');
 inputs.push(tailscaleRuntime,'tools/lib/tailscale-policy.cjs',tailscale.source.file);
 inputs.push(wechatFile,wechatRuntime,qqMediaFile,rustdeskFile,sunloginFile);
 const shared={};
 for(const platform of ['desktop','android']){
  const file='runtime/platforms/'+platform+'/layout.json',layout=JSON.parse(read(file));inputs.push(file,layout.preamble);
  let code=render(read(layout.preamble),values);
  for(const part of layout.functions){
   const {file:source,before}=functions[part.name] || part;
   inputs.push(source);
   code+=render(before,values)+render(read(source),values);
  }
  shared[platform]=code+layout.trailing+'\n'+fallback;
 }
 let bridge=read('tools/clashmi-adapter.js').replaceAll('\r\n','\n');
 bridge=bridge.replace('marker.platformRevision = "clashmi-object-r2"','marker.platformRevision = "domestic-protocol-r1"');
 bridge=bridge.replace('iOS 50 MiB VPN memory limit and full embedded-classifier long-run acceptance','iOS VPN memory limit, remote provider cache and long-run acceptance');
 const ios='// Clash Mi V14.3 balanced-r1: main(config) returns an OBJECT.\n'+renameMain(shared.android,'v14ClashMiBase').trimEnd()+'\n\n'+bridge;
 let darwin=renameMain(shared.desktop,'v14MacOSBase');
 darwin=replaceOnce(darwin,'priorMarker.platform === "desktop"','["desktop", "macos-flclash"].includes(priorMarker.platform)');
 darwin=replaceOnce(darwin,'// Mihomo V14.3 desktop — 2026-10-12; balanced-r1.','// Mihomo V14.3 macOS / FlClash — 2026-10-14; domestic-protocol-r1 / macos-r1.');
 const start=darwin.indexOf('  // FlClash 0.8.99 exposes no strict-route field'),end=darwin.indexOf('  config.tun["strict-route"] = true;',start);
 assert.ok(start>=0&&end>start);darwin=darwin.slice(0,start)+'  // Retain the desktop strict-route setting; Darwin capture requires device QA.\n'+darwin.slice(end);
 const macFlClash=darwin.trimEnd()+'\n\n'+read('tools/macos-flclash-adapter.js').replaceAll('\r\n','\n');
 let macClashMi=replaceOnce(ios,'// Clash Mi V14.3 balanced-r1: main(config) returns an OBJECT.','// Clash Mi macOS V14.3: main(config) returns an OBJECT; macos-r1.');
 macClashMi=replaceOnce(macClashMi,'marker.platform = "clashmi-ios"','marker.platform = "clashmi-macos"');
 macClashMi=replaceOnce(macClashMi,'marker.platformRevision = "domestic-protocol-r1"','marker.platformRevision = "macos-r1"');
 macClashMi=replaceOnce(macClashMi,'iOS VPN memory limit, remote provider cache and long-run acceptance','macOS NetworkExtension, remote provider cache and long-run acceptance').replaceAll('iOS','macOS');
 const verge='// Clash Verge Rev Windows adapter; main(config, profileName) returns a config object.\n'+renameMain(shared.desktop,'v14VergeBase').trimEnd()+'\n\n'+read('tools/clash-verge-adapter.js').replaceAll('\r\n','\n');
 const optional=read('tools/ipv4-local-adapter.js').replaceAll('\r\n','\n');
 const entries=[
  {platform:'windows',file:'src/windows/v14.3-windows-flclash.js',raw:shared.desktop},
  {platform:'android',file:'src/android/v14.3-android-flclash.js',raw:shared.android},
  {platform:'clashmi',file:'src/ios/v14.3-clashmi-domestic-protocol-r1.js',raw:ios},
  {platform:'macosFlClash',client:'FlClash',file:'src/macos/v14.3-macos-flclash.js',raw:macFlClash},
  {platform:'macosClashMi',client:'Clash Mi',file:'src/macos/v14.3-macos-clashmi.js',raw:macClashMi},
  {platform:'clashVerge',file:'src/clash-verge/v14.3-clash-verge.js',raw:verge}
 ].map(entry=>{
  const runtimePolicy={
    publicDomain:tailscale.publicDomain,tailnetDomain:tailscale.tailnetDomain,
    tailnetNetworks:tailscale.tailnetNetworks,publicNetworks:tailscale.publicNetworks.join(' '),
    processRules:processRules[entry.platform]||[],
  };
  // Keep the authoring templates readable within the standalone script budget.
  const base=entry.raw.replace(/^[\t ]*\/\/[^\r\n]*(?:\r?\n|$)/gm,'')
    .replace(/^[\t ]+/gm,'').replace(/\n{2,}/g,'\n');
  const raw='const V14_TAILSCALE = '+JSON.stringify(runtimePolicy)+';\n'+read(tailscaleRuntime)+'\n'+
   'const V14_WECHAT_DOMAINS = '+JSON.stringify(wechatDomains)+';\n'+
   'const V14_WECHAT_PROCESSES = '+JSON.stringify(wechatProcesses[entry.platform] || [])+';\n'+
   'const V14_RUSTDESK = '+JSON.stringify(rustdeskMeta)+';\n'+
   'const V14_RUSTDESK_PROCESSES = '+JSON.stringify(rustdesk.desktopProcesses[entry.platform] || [])+';\n'+
   'const V14_SUNLOGIN_UDP_PORT = '+JSON.stringify(sunlogin.udpRelayPort)+';\n'+
   'const V14_SUNLOGIN_SNIFFER_SKIPS = '+JSON.stringify(sunlogin.snifferSkipDomains)+';\n'+
   'const V14_SUNLOGIN_PROCESSES = '+JSON.stringify(sunlogin.processes[entry.platform] || [])+';\n'+render(read(wechatRuntime),values)+'\n'+base;
  if(emit) return {...entry,code:emit(entry.platform,raw)};
  return {...entry,code:networkModes(raw,
    entry.platform === 'macosFlClash' ? omitExplicitTunRouteAddress(optional) : optional,
    ['clashmi','macosClashMi'].includes(entry.platform),read('tools/auto-local-adapter.js'))};
 });
 return {policy,vps,tailscale,entries,inputs:[...new Set(inputs)]};
}
module.exports={compile,networkModes,renameMain,omitExplicitTunRouteAddress,wechatProcesses,rustdeskProcesses:JSON.parse(fs.readFileSync(path.join(__dirname,'../../data/rules/rustdesk.json'),'utf8')).desktopProcesses,sunloginProcesses:JSON.parse(fs.readFileSync(path.join(__dirname,'../../data/rules/sunlogin.json'),'utf8')).processes};
