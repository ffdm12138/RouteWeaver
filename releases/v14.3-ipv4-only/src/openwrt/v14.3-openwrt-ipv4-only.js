// RouteWeaver public profile for OpenWrt/OpenClash. Apply on the server.
const RW_OPENWRT_IPV4_ONLY = true;
const RW_OPENWRT_NATIVE_DIRECT = {"schema":1,"source":"https://controlplane.tailscale.com/derpmap/default","sha256":"b25870fc049d5006ae765729c0477c1157d2ab9b8a6892ebe0b350d0c80ca90c","ipv4Hosts":[["199.38.181.104","derp1f"],["209.177.145.120","derp1g"],["199.38.181.93","derp1h"],["199.38.181.103","derp1i"],["209.177.145.118","derp1j"],["199.38.181.71","derp1k"],["192.73.252.65","derp2d"],["192.73.252.134","derp2e"],["208.111.34.178","derp2f"],["172.237.72.43","derp3e"],["172.237.72.8","derp3f"],["172.237.72.79","derp3g"],["172.237.66.30","derp3h"],["185.40.234.219","derp4f"],["185.40.234.113","derp4g"],["185.40.234.77","derp4h"],["185.40.234.53","derp4i"],["185.40.234.176","derp4j"],["185.178.202.33","derp4k"],["185.178.202.101","derp4l"],["172.105.179.230","derp5e"],["172.105.166.103","derp5f"],["172.105.169.57","derp5g"],["172.236.162.33","derp6b"],["172.236.162.40","derp6c"],["172.236.162.42","derp6d"],["172.238.6.180","derp7e"],["172.238.6.34","derp7f"],["172.238.6.179","derp7g"],["172.237.28.183","derp7h"],["176.58.92.144","derp8e"],["176.58.88.183","derp8f"],["176.58.92.254","derp8g"],["209.177.156.94","derp9d"],["192.73.248.83","derp9e"],["209.177.156.197","derp9f"],["192.73.240.161","derp10b"],["192.73.240.121","derp10c"],["192.73.240.132","derp10d"],["172.237.61.194","derp11e"],["172.237.61.197","derp11f"],["172.237.61.190","derp11g"],["209.177.158.246","derp12d"],["209.177.158.15","derp12e"],["199.38.182.118","derp12f"],["192.73.242.187","derp13b"],["192.73.242.28","derp13c"],["192.73.242.204","derp13d"],["176.58.93.248","derp14b"],["176.58.93.147","derp14c"],["176.58.93.154","derp14d"],["176.58.93.27","derp14e"],["102.67.165.90","derp15b"],["102.67.165.185","derp15c"],["102.67.165.36","derp15d"],["192.73.243.135","derp16b"],["192.73.243.229","derp16c"],["192.73.243.141","derp16d"],["192.73.244.245","derp17b"],["208.111.40.12","derp17c"],["208.111.40.216","derp17d"],["176.58.90.147","derp18b"],["176.58.90.207","derp18c"],["176.58.90.104","derp18d"],["45.159.97.144","derp19b"],["45.159.97.61","derp19c"],["45.159.97.233","derp19d"],["103.6.84.152","derp20b"],["205.147.105.30","derp20c"],["205.147.105.78","derp20d"],["162.248.221.199","derp21b"],["162.248.221.215","derp21c"],["162.248.221.248","derp21d"],["45.159.98.196","derp22b"],["45.159.98.253","derp22c"],["45.159.98.145","derp22d"],["185.34.3.232","derp23b"],["185.34.3.207","derp23c"],["185.34.3.75","derp23d"],["102.67.167.245","derp25b"],["102.67.167.37","derp25c"],["102.67.167.188","derp25d"],["167.235.72.200","derp26b"],["49.12.193.137","derp26c"],["49.13.204.141","derp26d"],["5.161.218.233","derp27b"],["178.156.152.91","derp27c"],["178.156.152.106","derp27d"],["178.156.134.232","derp27e"],["65.109.143.62","derp28b"],["95.217.2.165","derp28c"],["157.180.28.32","derp28d"],["46.62.141.44","derp28e"]]};
for (const host of RW_OPENWRT_NATIVE_DIRECT.ipv4Hosts) host[1] += ".tailscale.com";
// RouteWeaver IPv4-only standalone entry; ipv4-only-r1.

const V14_TAILSCALE = {"publicDomain":"tailscale.com","tailnetDomain":"ts.net","tailnetNetworks":["100.64.0.0/10","fd7a:115c:a1e0::/48"],"publicNetworks":"192.200.0.0/24 199.165.136.0/24 2606:b740:49::/48 2606:b740:1::/48 199.38.181.104/32 2607:f740:f::bc/128 209.177.145.120/32 2607:f740:f::3eb/128 199.38.181.93/32 2607:f740:f::afd/128 199.38.181.103/32 2607:f740:f::e19/128 209.177.145.118/32 2607:f740:f::ed2/128 199.38.181.71/32 2607:f740:f::5c9/128 192.73.252.65/32 2607:f740:0:3f::287/128 192.73.252.134/32 2607:f740:0:3f::44c/128 208.111.34.178/32 2607:f740:0:3f::f4/128 172.237.72.43/32 2600:3c15::2000:6cff:fee4:d799/128 172.237.72.8/32 2600:3c15::2000:53ff:fe48:a668/128 172.237.72.79/32 2600:3c15::2000:adff:fe08:6fab/128 172.237.66.30/32 2600:3c15::2000:3dff:fe44:50aa/128 185.40.234.219/32 2a00:dd80:20::a25/128 185.40.234.113/32 2a00:dd80:20::8f/128 185.40.234.77/32 2a00:dd80:20::bcf/128 185.40.234.53/32 2a00:dd80:20::8a6/128 185.40.234.176/32 2a00:dd80:20::e67/128 185.178.202.33/32 2a00:dd80:20::ae2/128 185.178.202.101/32 2a00:dd80:20::af9/128 172.105.179.230/32 2400:8907::2000:ceff:fe8d:4f4e/128 172.105.166.103/32 2400:8907::2000:ccff:fe1f:80da/128 172.105.169.57/32 2400:8907::2000:2fff:fea7:57f4/128 172.236.162.33/32 2600:3c16::2000:4aff:febf:b61/128 172.236.162.40/32 2600:3c16::2000:74ff:fe05:5fa3/128 172.236.162.42/32 2600:3c16::2000:80ff:fef0:6f28/128 172.238.6.180/32 2600:3c18::2000:60ff:fe0f:6e83/128 172.238.6.34/32 2600:3c18::2000:acff:fe8e:3ed5/128 172.238.6.179/32 2600:3c18::2000:3fff:fe80:3ebd/128 172.237.28.183/32 2600:3c18::2000:b1ff:fea9:4560/128 176.58.92.144/32 2a00:dd80:3a::b33/128 176.58.88.183/32 2a00:dd80:3a::dfa/128 176.58.92.254/32 2a00:dd80:3a::ed/128 209.177.156.94/32 2607:f740:100::c05/128 192.73.248.83/32 2607:f740:100::359/128 209.177.156.197/32 2607:f740:100::cad/128 192.73.240.161/32 2607:f740:14::61c/128 192.73.240.121/32 2607:f740:14::40c/128 192.73.240.132/32 2607:f740:14::500/128 172.237.61.194/32 2600:3c0d::2000:d2ff:fe43:1790/128 172.237.61.197/32 2600:3c0d::2000:3bff:fe44:6166/128 172.237.61.190/32 2600:3c0d::2000:62ff:febe:2e67/128 209.177.158.246/32 2607:f740:e::811/128 209.177.158.15/32 2607:f740:e::b17/128 199.38.182.118/32 2607:f740:e::4c8/128 192.73.242.187/32 2607:f740:16::640/128 192.73.242.28/32 2607:f740:16::5c/128 192.73.242.204/32 2607:f740:16::c23/128 176.58.93.248/32 2a00:dd80:3c::807/128 176.58.93.147/32 2a00:dd80:3c::b09/128 176.58.93.154/32 2a00:dd80:3c::3d5/128 176.58.93.27/32 2a00:dd80:3c::343/128 102.67.165.90/32 2c0f:edb0:0:10::963/128 102.67.165.185/32 2c0f:edb0:0:10::b59/128 102.67.165.36/32 2c0f:edb0:0:10::599/128 192.73.243.135/32 2607:f740:17::476/128 192.73.243.229/32 2607:f740:17::4e4/128 192.73.243.141/32 2607:f740:17::475/128 192.73.244.245/32 2607:f740:c::646/128 208.111.40.12/32 2607:f740:c::10/128 208.111.40.216/32 2607:f740:c::e1b/128 176.58.90.147/32 2a00:dd80:3e::363/128 176.58.90.207/32 2a00:dd80:3e::c19/128 176.58.90.104/32 2a00:dd80:3e::f2e/128 45.159.97.144/32 2a00:dd80:14:10::335/128 45.159.97.61/32 2a00:dd80:14:10::20/128 45.159.97.233/32 2a00:dd80:14:10::34a/128 103.6.84.152/32 2403:2500:8000:1::ef6/128 205.147.105.30/32 2403:2500:8000:1::5fb/128 205.147.105.78/32 2403:2500:8000:1::e9a/128 162.248.221.199/32 2607:f740:50::1d1/128 162.248.221.215/32 2607:f740:50::f10/128 162.248.221.248/32 2607:f740:50::ca4/128 45.159.98.196/32 2a00:dd80:40:100::316/128 45.159.98.253/32 2a00:dd80:40:100::3f/128 45.159.98.145/32 2a00:dd80:40:100::211/128 185.34.3.232/32 2a00:dd80:3f:100::76f/128 185.34.3.207/32 2a00:dd80:3f:100::a50/128 185.34.3.75/32 2a00:dd80:3f:100::97e/128 102.67.167.245/32 2c0f:edb0:2000:1::2e9/128 102.67.167.37/32 2c0f:edb0:2000:1::2c7/128 102.67.167.188/32 2c0f:edb0:2000:1::188/128 167.235.72.200/32 2a01:4f8:1c1c:47b6::1/128 49.12.193.137/32 2a01:4f8:1c1c:5c70::1/128 49.13.204.141/32 2a01:4f8:1c0c:7d06::1/128 5.161.218.233/32 2a01:4ff:f0:3db9::1/128 178.156.152.91/32 2a01:4ff:f0:3913::1/128 178.156.152.106/32 2a01:4ff:f0:3c8e::1/128 178.156.134.232/32 2a01:4ff:f0:28d4::1/128 65.109.143.62/32 2a01:4f9:c012:d55c::1/128 95.217.2.165/32 2a01:4f9:c012:cd74::1/128 157.180.28.32/32 2a01:4f9:c012:2e5b::1/128 46.62.141.44/32 2a01:4f9:c014:f18e::1/128","processRules":["PROCESS-NAME,com.tailscale.ipn"]};
function v14AddTailscaleRules(config, add) {
  add("DOMAIN-SUFFIX," + V14_TAILSCALE.publicDomain, "DIRECT");
  add("DOMAIN-SUFFIX," + V14_TAILSCALE.tailnetDomain, "DIRECT");
  for (const match of V14_TAILSCALE.processRules) add(match, "DIRECT");
  if (V14_TAILSCALE.processRules.length && config["find-process-mode"] !== "always")
    config["find-process-mode"] = "strict";

  const sets = config["rule-providers"], base = "v14-tailscale-public-ips";
  let name = base, index = 1;
  while (Object.prototype.hasOwnProperty.call(sets, name)) name = base + "-" + (++index);
  sets[name] = {type: "inline", behavior: "ipcidr", payload: V14_TAILSCALE.publicNetworks.split(" ")};
  add("RULE-SET," + name, "DIRECT", true);
  return name;
}

const V14_WECHAT_DOMAINS = ["weixin.qq.com","wx.qq.com","wxs.qq.com","tc.qq.com","wechat.com","weixin.com","servicewechat.com","weixinbridge.com","weixinsxy.com","wxamedia.com","gtimg.com","gtimg.cn","qq.com.cn","qpic.cn","qlogo.cn","photo.qq.com","daihuo.qq.com","dldir1.qq.com","dldir1v6.qq.com","down.qq.com","downv6.qq.com","cdnimg.3g.qq.com"];
const V14_WECHAT_PROCESSES = ["com.tencent.mm","com.tencent.mobileqq","com.tencent.tim"];
const V14_RUSTDESK = {"suffix":"rustdesk.com","proxyHosts":["api.rustdesk.com","admin.rustdesk.com"],"realIpHosts":["rs-ny.rustdesk.com","rs-us.rustdesk.com","ovh-west2.rustdesk.com"],"serverIpv4s":["209.250.254.15/32","15.204.87.212/32"]};
const V14_RUSTDESK_PROCESSES = [];
const V14_SUNLOGIN_UDP_PORT = 4118;
const V14_SUNLOGIN_SNIFFER_SKIPS = ["+.oray.net"];
const V14_SUNLOGIN_PROCESSES = ["com.oray.sunlogin","com.oray.sunlogin.service","com.aweray.remote"];
const V14_WECHAT_PATTERNS = V14_WECHAT_DOMAINS.map(domain => "+." + domain);

function v14WeChatSnifferSkips(input, sniffer) {
  const domains = v14Unique(v14Strings(sniffer["skip-domain"], "sniffer.skip-domain"));
  const previous = input["x-v14-generated"], filter = input.dns?.["fake-ip-filter"];
  const cleaned = previous?.version === V14.version && !previous.wechatSniffRevision &&
      Array.isArray(filter) && V14_WECHAT_PATTERNS.every(domain => filter.includes(domain))
    ? domains.filter(domain => !V14_WECHAT_PATTERNS.includes(domain))
    : domains;
  return v14Unique(cleaned.concat(V14_SUNLOGIN_SNIFFER_SKIPS));
}

function v14AddWeChatRules(config, add, domesticPolicy) {
  for (const domain of V14_WECHAT_DOMAINS) add("DOMAIN-SUFFIX," + domain, domesticPolicy);
  for (const cidr of ["111.51.129.0/24","120.233.38.0/24","36.155.248.62/32","36.152.62.145/32"])
    add("AND,((NETWORK,UDP),(DST-PORT,443),(IP-CIDR," + cidr + ",no-resolve))", domesticPolicy);
  for (const name of V14_WECHAT_PROCESSES.concat(V14_RUSTDESK_PROCESSES, V14_SUNLOGIN_PROCESSES))
    add("AND,((DOMAIN-REGEX,^$),(IP-CIDR,0.0.0.0/0,no-resolve),(PROCESS-NAME," + name + "))", domesticPolicy);
  if ((V14_WECHAT_PROCESSES.length || V14_RUSTDESK_PROCESSES.length || V14_SUNLOGIN_PROCESSES.length) && config["find-process-mode"] !== "always")
    config["find-process-mode"] = "strict";
}

const V14 = Object.freeze({
version: "14.3",
ruleInterval: 86400, // seconds; native core timer, not a JS timer
ruleSizeLimit: 16777216, // 16 MiB per managed source; native download limit
testUrl: "https://www.gstatic.com/generate_204",
testInterval: 600,
providerInterval: 3600,
stunPorts: ["3478", "5349", "19302-19309"],
stunHostPatterns: ["stun.*", "*.stun.*", "turn.*", "*.turn.*"],
domesticStunDns: ["stun.hitv.com"],
stunDns: ["stun.l.google.com", "stun.services.mozilla.com", "stun.cloudflare.com"],
infoPattern: "剩余流量|距离下次|套餐到期|建议.*更新|超时.*重启|官网|公告|客服|订阅|流量[:：]|到期[:：]",
manualDirect: [],
manualProxy: ["net.coffee", "browserleaks.com", "browserleaks.org", "dnsleaktest.com", "dnscheck.tools", "ipleak.net"],
privateNames: ["localhost", "lan", "local", "localdomain", "home.arpa"],
eduDomains: ["edu.cn", "ac.cn"],
directDns: [
"https://223.5.5.5/dns-query#DIRECT",
"https://223.6.6.6/dns-query#DIRECT",
"https://doh.pub/dns-query#DIRECT",
],
nodeDns: [
"https://223.5.5.5/dns-query#DIRECT",
"https://223.6.6.6/dns-query#DIRECT",
],
bootstrapDns: ["https://223.5.5.5/dns-query", "https://223.6.6.6/dns-query"],
groupDnsUrls: [
"https://94.140.14.140/dns-query",
"https://185.222.222.222/dns-query",
"https://101.101.101.101/dns-query",
"https://8.8.8.8/dns-query",
"https://9.9.9.9/dns-query",
],
directGroupDnsUrls: ["https://dns.alidns.com/dns-query", "https://doh.pub/dns-query"],
apiRealDns: [
"https://94.140.14.140/dns-query",
"https://185.222.222.222/dns-query",
"https://101.101.101.101/dns-query",
"https://8.8.8.8/dns-query",
"https://9.9.9.9/dns-query",
],
});
const V14_BUILTINS = new Set(["DIRECT", "REJECT", "REJECT-DROP", "REJECT-NO-DROP", "PASS", "PASS-RULE", "COMPATIBLE", "GLOBAL"]);
const V14_NOT_NODES = new Set(["direct", "reject", "reject-drop", "reject-no-drop", "pass", "pass-rule", "compatible", "dns", "rematch"]);
const V14_PRIVATE_IPS = [
"127.0.0.0/8", "10.0.0.0/8", "172.16.0.0/12", "192.168.0.0/16", "169.254.0.0/16", "100.64.0.0/10",
"::1/128", "fc00::/7", "fe80::/10",
];
const V14_DOMESTIC_SETS = ["douyin", "google@cn", "microsoft@cn", "steam@cn"];
const V14_DOMESTIC_SEEDS = ["douyin.com","douyincdn.com","jianying.com","jimeng.com","toutiao.com","ixigua.com","feishu.cn","volcengine.com","bilibili.com","bilivideo.com","hdslb.com","dl.steam.clngaa.com","st.dl.bscstorage.net","st.dl.eccdnx.com","st.dl.pinyuncloud.com","prts.plus","cnbeta.com","cnbetacdn.com","easou.com","mob.com","baidustatic.com","didi-labs.com","19212021.xyz","shiyi.click","nvidia.com","geforce.com"];
const V14_GOOGLE_PLAY_DELIVERY_SEEDS = [
"googleapis.cn", "xn--ngstr-lra8j.com", "gvt1.com", "gvt2.com", "gvt3.com",
];
const V14_OPENAI_VOICE_HOSTS = ["chatgpt.livekit.cloud", "host.livekit.cloud", "turn.livekit.cloud"];
const V14_UNIDENTIFIED_VOICE_SUFFIXES = ["chatgpt.livekit.cloud", "host.livekit.cloud", "turn.livekit.cloud"];
const V14_OPENAI_VOICE_IPV4 = [
"102.37.57.54/32", "13.71.25.29/32", "135.220.40.201/32", "172.203.39.49/32",
"172.207.173.200/32", "172.214.226.198/32", "191.233.251.27/32", "20.162.96.163/32",
"20.168.48.117/32", "20.184.36.134/32", "20.203.144.245/32", "20.74.221.21/32",
"4.151.200.38/32", "4.155.146.196/32", "4.197.172.116/32", "4.217.235.100/32",
"4.245.198.13/32", "40.118.236.137/32", "51.4.112.173/32", "52.143.181.161/32",
"68.155.152.41/32", "72.146.20.246/32", "74.248.148.7/32",
];
const V14_TABLE_PARTS = ["~",".100.in-addr.arpa",".in-addr.arpa","\\nDOMAIN-SUFFIX,","\\nDOMAIN,",".file.myqcloud.com","epicgames-download","-epicgames-","0scholar.google.",".download.prss.microsoft.com",".microsoft.com",".googleapis.com",".webpubsub.azure.com","chatgpt-async-webps-prod-eastus-",".akamaized.net",".akadns.net",".apple.com",".google.com",".0.0.0.0.0.0.0.0","\",\"sets\":[","],\"seeds\":[","{\"name\":\"","],\"exact\":[","\"behavior\":\"domain\",\"payloadText\":\"",".com",".net",".org",".cn","\",\"0","\",\"1","\",\"","\\n+.","\\n","microsoft","google","apple","azure","icloud","cloudflare","download",".windows.","redirector","gstatic"];
function v14Table(text) {
return JSON.parse(text.replace(/~(.)/g, (_, k) => V14_TABLE_PARTS[k.charCodeAt(0) - 48]));
}
const V14_COMPANY_CORE = v14Table("{\"OpenAI 服务\":[\"1oaiusercontent~H~Mchatgpt~H~Mchatgpt.site~Moaistatic~H~Moaistatsig~H~Mchat~H~Mopenai~H~Msora~H~L~=1~<~L~=17~<~L~=23~<~Mopenaifoundation~J\"],\"Anthropic 服务\":[\"0servd-anthropic-website.b-cdn~I~Manthropic~H~Mclau.de~Mclaude.ai~Mclaude~H~Mclaude.dev~Mclaudemcpclient~H~Mclaudemcpcontent~H~Mclaudeusercontent~H\"],\"谷歌服务\":[\"0ai.~R.dev~Lalkalicore-pa.clients6~A~Lalkalimakersuite-pa.clients6~A~Lwebchannel-alkalimakersuite-pa.clients6~A~Lgeminiweb-pa.clients~A~Lgeminiweb-pa.clients6~A~Lcloudaicompanion~;~Lcloudcode-pa~;~Ldaily-cloudcode-pa~;~Lnotebooklm-pa~;~Lnotebooklm~;~Lantigravity-pa~;~Lantigravity~;~Mdeepmind.~R~Mgenerativeai.~R~Mjules.~R~Mnotebooklm.~R~Mgemini~A~Mnotebooklm~A~Maistudio~A~Mgenerativelanguage~;~Lyt3.~Rusercontent~H~Mggpht~H~L~R-ohttp-relay-safebrowsing.fastly-edge~H~Lfirebase~;~Lfirebaseappcheck~;~Lfirebaseappdistribution~;~Lfirebaseapptesters~;~Lfirebasedynamiclinks-ipv4~;~Lfirebasedynamiclinks-ipv6~;~Lfirebasedynamiclinks~;~Lfirebaseinappmessaging~;~Lfirebaseinstallations~;~Lfirebaselogging-pa~;~Lfirebaselogging~;~Lfirebaseperusertopics-pa~;~Lfirebaseremoteconfig~;~Lscholar.~R.ae~Lscholar.~R.at~Lscholar.~R.be~Lscholar.~R.bg~Lscholar.~R.ca~Lscholar.~R.cat~Lscholar.~R.ch~Lscholar.~R.cl~Lscholar.~R~K~Lscholar.~R.co.cr~Lscholar.~R.co.id~Lscholar.~R.co.il~Lscholar.~R.co.in~Lscholar.~R.co.jp~Lscholar.~R.co.kr~Lscholar.~R.co.nz~Lscholar.~R.co.th~Lscholar.~R.co.uk~Lscholar.~R.co.ve~Lscholar.~R.co.za~Lscholar~A~Lscholar~A.ar~Lscholar~A.au~Lscholar~A.bo~Lscholar~A.br~Lscholar~A.co~Lscholar~A.cu~Lscholar~A.do~Lscholar~A.ec~Lscholar~A.eg~Lscholar~A.gt~Lscholar~A.hk~Lscholar~A.ly~Lscholar~A.mx~Lscholar~A.my~Lscholar~A.ni~Lscholar~A.pa~Lscholar~A.pe~Lscholar~A.ph~Lscholar~A.pk~Lscholar~A.pr~Lscholar~A.py~Lscholar~A.sg~Lscholar~A.sv~Lscholar~A.tr~Lscholar~A.tw~Lscholar~A.ua~Lscholar~A.uy~Lscholar~A.vn~Lscholar.~R.cz~Lscholar.~R.de~Lscholar.~R.dk~Lscholar.~R.es~Lscholar.~R.fi~Lscholar.~R.fr~Lscholar.~R.gr~Lscholar.~R.hn~Lscholar.~R.hr~Lscholar.~R.hu~Lscholar.~R.is~Lscholar.~R.it~Lscholar.~R.li~Lscholar.~R.lt~Lscholar.~R.lu~Lscholar.~R.lv~Lscholar.~R.nl~Lscholar.~R.no~Lscholar.~R.pl~Lscholar.~R.pt~Lscholar.~R.ro~Lscholar.~R.ru~Lscholar.~R.se~Lscholar.~R.si~Lscholar.~R.sk~Lscholar.~Rusercontent~H~Lscholar.l~A~Lpublicca~;~Lpreprod-publicca~;~Lclients1~A~Lpki~A~Landroid.~Rsource~H~Lalt7-mtalk~A~Lalt8-mtalk~A~Lmtalk-dev~A~Lmtalk-staging~A~Lmtalk4~A~M~R~H~Mblogger~H~Mblogspot~H~Mandroid~H~Mfitbit~H~Mgmail~H~M~Rapis~K~M~Rapis~H~M~Rusercontent~H~M~Rzip~I~M~Z~H~Mgvt1~H~Mgvt2~H~Mgvt3~H~Mnest~H~Mwaze~H~Mwith~R~H~M~Rplay~H~Mxn--ngstr-lra8j~H~M~R~H.tw~M~R~H.sg~M~R~H.hk~M~R.co.uk~M~R.co.jp~Mdoubleclick~I~M~R-analytics~H~M~Radservices~H~M~Rsyndication~H~M~Rtagmanager~H~Lanalytics~A~Lrecaptcha-cn~I~Lrecaptcha~I~Lwww.recaptcha-cn~I~Lwww.recaptcha~I~L2mdn-cn~I~L2mdn~I~Ladmob-cn~H~Ladservice~A~Lapp-analytics-services~H~Lapp-measurement-cn~H~Lapp-measurement~H~Lapps5.oingo~H~Lavail.~Rflights~I~Lbeacons.gcp.gvt2~H~Lbeacons.gvt2~H~Lbeacons2.gvt2~H~Lbeacons3.gvt2~H~Lc.admob~H~Lc.android.clients~A~Lcache-management-prod~A~Lcache.pack~A~Lcheckin.~Z~H~Lclickserve.cc-dt~H~Lclickserve.dartsearch~I~Lclickserver.~Rads~H~Lclientservices~;~Lcn.widevine~H~Lconnectivitycheck.~Z~H~Lcsi.~Z~H~Ldartsearch-cn~I~Ldg-meta.video~A~Ldl~A~Ldl.l~A~Ldoubleclick-cn~I~Ldoubleclick~I~L~W.mlcc~A~L~W.tensorflow~A~Lfontfiles~;~Lfonts~;~Lfonts.~Z~H~Lg0.~Z~H~Lg1.~Z~H~Lg2.~Z~H~Lg3.~Z~H~Lgonglchuangl~I~Lgongyichuangyi~I~L~R-analytics-cn~H~L~R-analytics~H~L~Radservices-cn~H~L~Radservices~H~L~Ranalytics~H~L~Rapis-cn~H~L~Rapps-cn~H~L~Rflights-cn~I~L~Roptimize-cn~H~L~Roptimize~H~L~Rsyndication-cn~H~L~Rsyndication~H~L~Rtagmanager-cn~H~L~Rtagmanager~H~L~Rtagservices-cn~H~L~Rtagservices~H~L~Rtraveladservices-cn~H~L~Rtraveladservices~H~L~Rvads-cn~H~L~Z-cn~H~L~Zadssl.l~A~Lgtm.oasisfeng~H~Limasdk~;~Lpagead-~Rhosted.l~A~Lperformanceparameters~;~Lprod-controlbe.floonet.goog~Lprod-databe.floonet.goog~Lprod.databe.floonet.goog~Lqiao-cn~H~Lqpx.~Rflights~I~L~Y.bdn.dev~L~Y.c.chat~A~L~Y.c.mail~A~L~Y.c.pack~A~L~Y.c.youtubeeducation~H~L~Y.gcpcdn.gvt1~H~L~Y.gvt1~H~L~Y.offline-maps.gvt1~H~L~Y.snap.gvt1~H~L~Y.xn--ngstr-lra8j~H~Lsafebrowsing-cache~A~Lsafebrowsing~;~Lservice.urchin~H~Lssl-~R-analytics.l~A~Lssl.~Z~H~Lstaging-controlbe.floonet.goog~Lstaging-databe.floonet.goog~Lstaging.databe.floonet.goog~Ltac~;~Ltools~A~Lupdate~;~Lwear~;~Lwww-~R-analytics.l~A~Lwww-~Rtagmanager.l~A~Lwww.destinationurl~H~Lwww.~Z~H~Lwww.pxcc~H~Lcrashlyticsreports-pa~;~Lfirebase-settings.crashlytics~H~Lupdate.crashlytics~H~N2^r+[0-9]+(---|\\\\.)sn-(2x3|ni5|j5o)\\\\w{5}\\\\.xn--ngstr-lra8j\\\\~H$~N2^r+[0-9]+(---|\\\\.)sn-(2x3|ni5|j5o)\\\\w{5}\\\\.~Rvideo\\\\~H$~L~Y.c.play~A~Lpki-goog.l~A~Lc.pki.goog~Li.pki.goog~Lo.pki.goog~Lcrl.pki.goog~Lcrls.pki.goog~Locsp.pki.goog~Lalt1-mtalk~A~Lalt2-mtalk~A~Lalt3-mtalk~A~Lalt4-mtalk~A~Lalt5-mtalk~A~Lalt6-mtalk~A~Lmtalk~A\"],\"微软国际\":[\"0img-prod-cms-rt-~Q-com~>~Limg-s-msn-com~>~Lmwf-service~>~Lofficecdn-~Q-com~>~Lstatics-marketingsites-eas-ms-com~>~Lstatics-marketingsites-eus-ms-com~>~Lstatics-marketingsites-wcus-ms-com~>~Lcopilot-proxy.githubusercontent~H~Lcopilot-workspace.githubnext~H~Laz764295.vo.msecnd~I~Lbingsettingssearch.trafficmanager~I~Ldefault.exp-tas~H~Ldeveloper~:~Ldtlgalleryint.cloudapp~I~Lpackages~:~Lposhtestgallery.cloudapp~I~Lpsg-int-centralus.cloudapp~I~Lpsg-int-eastus.cloudapp~I~Lrink.hockeyapp~I~Lvscode-sync-insiders.trafficmanager~I~Lvscode-sync.trafficmanager~I~Lvscode.search~Xnet~Lvsmarketplacebadge.apphb~H~Lcrl~:~Lmscrl~:~Locsp~:~Loneocsp~:~Lwww~:~L~T~:~L~Tmarketplace~:~Llocation~:~Mghcr.io~M~Q~H~Mgithub~H~Maka.ms~Mlive~H~M~Qonline~H~M~Qstore~H~Mmsftconnecttest~H~Mmsftncsi~H~Moffice~H~Moffice~I~Moffice365~H~Mgithub.dev~Msharepoint~H~Mskype~H~Mwindows~H~Mwindowsupdate~H~Mgit.io~Mgithub.ai~Mgithub.blog~Mgithubapp~H~Mgithubassets~H~Mgithubnext~H~Mgithubstatus~H~Mgithubsupport~H~Mgithubuniverse~H~Mgithubusercontent~H~Mgithubcopilot~H~Mmsn~H~Monedrive~H~Mgithub~Hmunity~Mxbox~H~Mxboxlive~H~Mbing~H~L~Tmigrate~9~L~Tmigratetest~9~L~Tstackhub~9~L~Tstackhubuat~9~Lb.c2r.ts.cdn.office~I~Lcbdstest~9~Lcn.windowssearch~H~Lcollaborate~9~Lcollaborateppe~9~Lctldl.windowsupdate~H~L~W~:~Ldreamspark~9~Ldreamsparkuat~9~Lf.c2r.ts.cdn.office~I~Litacademy~9~Litacademyuat~9~Llex~9~Llexuat~9~Lmbs~9~Lmpnbenefits~9~Lmpnbenefitsrtl~9~Lmpnbenefitsrtluat~9~Lmsdn~9~Lmsdprod-ad~9~Lmsproduct~9~Lmyvs~9~Loemsoc~9~Loemsocuat~9~Lofficecdn~:~Lofficemkt~9~Lofficemktuat~9~Losrelease~9~Lrsm~9~Lsdx~:~Lshell.cdn.office~I~Lsoftware~9~Lstatics.teams.cdn.office~I~Lstorecorefulfillment~9~Lstoreedge~:~Lstoreedgefd.dsx.mp~:~Lsurface~9~Lsurface.~Ws.prss~:~Lvlportal~9~Lvolic~9~Lvscode~9~Lvz~9~Lwindbg~9~Lcopilot-telemetry-service.githubusercontent~H~Lcopilot-telemetry.githubusercontent~H~L~W.visualstudio~:~Lbj1.api.bing~H~Le122475.dscg.akamaiedge~I~Llicdn~K.cdn20~H~Llinkedin.sc.omtrdc~I~Mlicdn~H~Mlinkedin~H\"],\"公共基础服务\":[\"1workos~H~Mworkoscdn~H~Mstripe~H~Mstripe~Iwork~Mbrowser-intake-datadoghq~H~Msentry.io~Mintercom.io~Mintercomcdn~H~Mct.sendgrid~I~Mauth0~H~Mlivekit.cloud~Mcdn.~V~I~M~V~H~Mwebpubsub.~T~H~Mblob.core~Xnet~M~Twebsites~I~M~Tstaticapps~I~M~Tedge~I~M~Tfd~I~Mappspot~H~Mfirebaseio~H~Mfirebaseapp~H~Mrun.app~Mpages.dev~Mworkers.dev~Mr2.dev~Mcloudfront~I~Mamazonaws~H~Mcloudinary~H~Mimgix~I~Markoselabs~H~Musefathom~H~Msendgrid~I~Mqualtrics~H~Mgithub.io~Mgithubpreview.dev~Lchallenges.~V~H~Lworkos.imgix~I~Mcloudapp~I~Mcloudapp.~T~H~M~T-api~I~M~Tcontainer.io~Mtrafficmanager~I~M~Tcr.io~Mcosmos.~T~H~Mdocuments.~T~H~Mvault.~T~I~Mazmk8s.io~Mservicebus~Xnet~Mdatabase~Xnet~Mfile.core~Xnet~Mqueue.core~Xnet~Mtable.core~Xnet~Mweb.core~Xnet~Mdfs.core~Xnet~Mchinacloudapp~K~Mblob.core.chinacloudapi~K~Mqueue.core.chinacloudapi~K~Mtable.core.chinacloudapi~K~Mdfs.core.chinacloudapi~K~Mdatabase.chinacloudapi~K~Mservicebus.chinacloudapi~K~Mvault.~T~K~M~T-api~K~Mcloudfunctions~I~Mstorage~;~Mcontent-storage~;~Mstorage.cloud~A~Mstorage.mtls~;~Mstorage.mtls.cloud~A\"]}");
for (const rows of Object.values(V14_COMPANY_CORE))
for (let i=0;i<rows.length;i++)
rows[i]=["DOMAIN,","DOMAIN-SUFFIX,","DOMAIN-REGEX,"][rows[i][0]]+rows[i].slice(1);
const V14_GITHUB_SHARED = ["github.io","githubpreview.dev"];
const V14_SERVICES = v14Table("[~EOpenAI 服务~C~D6,1,5,7,3,4,0,2~F\"chatgpt.livekit.cloud~Nhost.livekit.cloud~Nturn.livekit.cloud~Nopenaiapi-site.~Tedge~I~Nopenaiassets.blob.core~Xnet~Nopenaicom-api-bdcpf8c6d2e9atf6.z01.~Tfd~I~Nopenaicom.imgix~I~Nopenaicomproductionae4b.blob.core~Xnet~Nproduction-openaicom-storage.~Tedge~I~Ncdn.openaimerge~H~Nopenai.qualtrics~H~Nopenai~H.cdn.~V~I\",8,9,10]},~EAnthropic 服务~C\"anthropic\"~D1,3,4,8,2,6,7]},~EYouTube~C~D\"youtube~H~Nyoutu.be~N~Rvideo~H~Nytimg~H~Nyoutube-nocookie~H\"~F\"youtubei~;\"]},~E高网速视频用~C~D\"archive.ubuntu~H~Nsecurity.ubuntu~H~Nports.ubuntu~H~Nold-releases.ubuntu~H\"]},~EGoogle Drive~C~D\"drive~A~N~Rdrive~H\"~F\"drive.usercontent~A~Ndrive-data-export.usercontent~A~Ndrive-data-export-eu.usercontent~A~Ndrive~;~Ndrive-thirdparty.~Rusercontent~H~Ndriveactivity~;~Ndrivefrontend-pa.clients6~A~Ndrivefrontend-pa~;~Ndrivelabels~;~Ndrivesharefrontend-pa.clients6~A~Ndrivesharefrontend-pa~;\"]},~E谷歌服务~C\"~R-gemini~Nyoutube~N~R\"~D17,19,20,18,16,13,14,\"ai.~R.dev\",15,123,130,129,133,131,128,144,146,145,142,143,22,134,135,136,141,126,140,148,132,\"pki.goog~Nrecaptcha~I\",147,150,149,151,\"firebase~A~N~Rcloud~H~Ncloud~A\",138,127,137,124,125,139~F\"accounts.youtube~H\"]},~EOpenRouter~C~D\"openrouter.ai\"]},~EPerplexity~C~D\"perplexity.ai~Nperplexity~H~Npplx.ai\"~F\"ppl-ai-file-upload.s3.amazonaws~H~Npplx-res.cloudinary~H\"]},~EHugging Face~C~D\"huggingface.co~Nhf.co~Nhf.space\"]},~ExAI~C~D\"x.ai~Ngrok~H~Ngrok.me\"]},~ENetflix~C\"netflix\"],\"ips\":[\"netflix\"~D\"netflix~H~Nnflxvideo~I~Nnflximg~I~Nnflxext~H~Nnflxso~I~Nnflximg~H~Nnetflix~I\"]},~EDisney+~C\"disney\"~D\"disneyplus~H~Ndssott~H~Nbamgrid~H\"~F\"hses~>~Nhses1~>~Nhses2~>~Nhses3~>~Nhses4~>~Nhses5~>~Nhses6~>~Nhses7~>\"]},~ESpotify~C\"spotify\"~D\"spotify~H~Nscdn.co~Nspotifycdn~H~Nspotifycdn~I\"]},~ETelegram~C\"telegram\"],\"ips\":[\"telegram\"~D\"telegram~J~Nt.me~Ntelegra.ph~Ncdn-telegram~J~Ntelegram.me~Ntdesktop~H~Ntelegram-cdn~J\"]},~EDiscord~C\"discord\"~D\"discord~H~Ndiscord.gg~Ndiscordapp~H~Ndiscordapp~I~Ndiscord.media~Ndiscordapp.io~Ndiscordcdn~H\"]},~ETikTok~C\"tiktok\"~D\"tiktok~H~Ntiktokcdn~H~Ntiktokv~H~Ntiktokcdn-us~H~Nbyteoversea~H~Nibytedtos~H~Nmusical.ly~Nmuscdn~H~Ncapcut~H~Nlarksuite~H~Ntrae.ai~Ntiktokd~I\"]},~ETwitter~C\"twitter\"],\"ips\":[\"twitter\"~D\"x~H~Ntwitter~H~Ntwimg~H~Nt.co~Ntweetdeck~H\"]},~EMeta 服务~C\"meta\"~D\"facebook~H~Nfb~H~Nfb.me~Nfbcdn~I~Nfbsbx~H~Nmessenger~H~Ninstagram~H~Ncdninstagram~H~Nwhatsapp~H~Nwhatsapp~I~Nthreads~I~Nthreads~H~Nmeta~H~Nmeta.ai~Noculus~H~Nwa.me\"]},~ESteam~C\"steam\"~D\"steamcontent~H~Ndl.steam.clngaa~H~Nst.dl.bscstorage~I~Nst.dl.eccdnx~H~Nst.dl.pinyuncloud~H~Nsteampowered~H~Nsteamcommunity~H~Nsteamstatic~H~Nsteamserver~I~Nsteamusercontent~H~Ns.team~Nsteam-chat~H\"~F\"steamcdn-a.akamaihd~I~Nsteampipe~>~Nsteampipe-partner~>\"]},~EEpic Games~C\"epicgames\"~D\"epicgames~H~Nepicgames.dev~Nepicgamescdn~H~Nfortnite~H~Nunrealengine~H\"~F\"~60~>~N~61~>~N~62~>~N~63~>~N~64~>~N~65~>~N~66~>~N~67~>~N~68~>~N~69~>~Ncdn0~70~5~Ncdn0~71~5~Ncdn0~717~5~Ncdn0~723~5~Ncdn0~7999~5~Ncdn1~70~5~Ncdn1~71~5~Ncdn1~717~5~Ncdn1~723~5~Ncdn1~7999~5~Ncdn2~70~5~Ncdn2~71~5~Ncdn2~717~5~Ncdn2~723~5~Ncdn2~7999~5~Ncdn3~70~5~Ncdn3~71~5~Ncdn3~717~5~Ncdn3~723~5~Ncdn3~7999~5~Ncdn4~70~5~Ncdn4~71~5~Ncdn4~717~5~Ncdn4~723~5~Ncdn4~7999~5~Ncdn5~70~5~Ncdn5~71~5~Ncdn5~717~5~Ncdn5~723~5~Ncdn5~7999~5~Ncdn6~70~5~Ncdn6~71~5~Ncdn6~717~5~Ncdn6~723~5~Ncdn6~7999~5~Ncdn7~70~5~Ncdn7~71~5~Ncdn7~717~5~Ncdn7~723~5~Ncdn7~7999~5~Ncdn8~70~5~Ncdn8~71~5~Ncdn8~717~5~Ncdn8~723~5~Ncdn8~7999~5~Ncdn9~70~5~Ncdn9~71~5~Ncdn9~717~5~Ncdn9~723~5~Ncdn9~7999~5~N~60-0~5~N~60-1~5~N~60-17~5~N~60-23~5~N~60-999~5~N~61-0~5~N~61-1~5~N~61-17~5~N~61-23~5~N~61-999~5~N~62-0~5~N~62-1~5~N~62-17~5~N~62-23~5~N~62-999~5~N~63-0~5~N~63-1~5~N~63-17~5~N~63-23~5~N~63-999~5~N~64-0~5~N~64-1~5~N~64-17~5~N~64-23~5~N~64-999~5~N~65-0~5~N~65-1~5~N~65-17~5~N~65-23~5~N~65-999~5~N~66-0~5~N~66-1~5~N~66-17~5~N~66-23~5~N~66-999~5~N~67-0~5~N~67-1~5~N~67-17~5~N~67-23~5~N~67-999~5~N~68-0~5~N~68-1~5~N~68-17~5~N~68-23~5~N~68-999~5~N~69-0~5~N~69-1~5~N~69-17~5~N~69-23~5~N~69-999~5\"]},~E微软国际~C\"~Q~Nlinkedin~Nlinkedin\"~D32,36,37,46,47,\"update~:\",40,41,42,35,34,60,44,38,39,64,\"copilot~:~Ncopilot.bing~H\",58,33,57,52,\"~Q~T~H\",59,45,120,119,62,63,\"github.io\",43,\"githubpreview.dev\",51,54,50,61,49,53,55,56,31,48~F\"go~:\",75,\"fe3.delivery.mp~:\",104,10,13,15,16,17,19,20,\"github-cloud.s3.amazonaws~H~Ngithub-production-release-asset-2e65be.s3.amazonaws~H~Ngithub-production-repository-file-5c1aeb.s3.amazonaws~H~Ngithub-production-repository-image-32fea6.s3.amazonaws~H~Ngithub-production-upload-manifest-file-7fdce7.s3.amazonaws~H~Ngithub-production-user-asset-6210df.s3.amazonaws~H~N~T~H~Nwww.~T~H~Nportal.~T~H\"]},~E苹果服务~C\"~S~N~S@cn\"~D\"~S~H~N~S~H~K~Naaplimg~H~N~U~H~N~U-content~H~N~S-cloudkit~H~Nmzstatic~H~Ncdn-~S~H~N~S-dns~I~Nitunes~H~Nappstore~H~N~S~K~N~U~H~K~N~S-dns~K\"~F\"swcdn~@~Nswdist~@~Nsw~W~@~Nswscan~@~Noscdn~@~Nosrecovery~@~Nupdates.cdn-~S~H~Nupdates-http.cdn-~S~H~Ngdmf-ados~@~Ngsra~@~Nwkms-public~@~Nfcs-keys-pub-prod.cdn-~S~H\"]},~E哔哩国际~C\"bilibili\"~D\"bilibili.tv~Nbiliintl~H\"]}]");
function v14RuleHost(row) {
return row.slice(row.indexOf(",") + 1);
}
for (const service of V14_SERVICES) {
const rows = V14_COMPANY_CORE[service.name];
if (!rows) continue;
for (const hosts of [service.seeds, service.exact || []])
for (let i = 0; i < hosts.length; i++)
if (typeof hosts[i] === "number") hosts[i] = v14RuleHost(rows[hosts[i]]);
}
const V14_SHARED_INFRA = {
name: "公共基础服务",
sets: [],
seeds: V14_COMPANY_CORE["公共基础服务"].filter(row => row.startsWith("DOMAIN-SUFFIX,")).map(v14RuleHost),
exact: V14_COMPANY_CORE["公共基础服务"].filter(row => row.startsWith("DOMAIN,")).map(v14RuleHost)
};
const V14_SELECTOR_DEFAULTS = {"公共基础服务":"高纯净度AI用","漏网之鱼":"高纯净度AI用","国内网站":"DIRECT","OpenAI 服务":"高纯净度AI用","Anthropic 服务":"高纯净度AI用","谷歌服务":"高纯净度AI用","YouTube":"高网速视频用","Google Drive":"高网速视频用","微软国际":"高网速视频用","Steam":"DIRECT","Epic Games":"DIRECT","Telegram":"高网速视频用","TikTok":"高网速视频用","Twitter":"高网速视频用","Discord":"高网速视频用","OpenRouter":"高纯净度AI用","Perplexity":"高纯净度AI用","Hugging Face":"高纯净度AI用","xAI":"高纯净度AI用","Netflix":"高网速视频用","Disney+":"高网速视频用","Spotify":"高网速视频用","Meta 服务":"高纯净度AI用","苹果服务":"DIRECT","哔哩国际":"DIRECT"};
const V14_CDN_SHARED_GUARDS = [
"DOMAIN-REGEX,^cdn.*-epicgames-.*\\.file\\.myqcloud\\.com$",
"DOMAIN-REGEX,^epicgames-download.*-.*\\.file\\.myqcloud\\.com$"
];
const V14_REVIEWED_DOMAINS = v14Table("{\"~S@cn\":{~G+.~S-appstore~K~O~Sappstore~K~Oappstore~S~K~O~Spaycash~K~O~Spaycash~H~K~O~Spaysupplies~K~O~Spaysupplies~H~K~O~S-store~K~O~Sstore~K~O~Sstore~H~K~O~Stv4~K~O~Stv4~H~K~Oipod~H~K~Oiphone-8~H~K~Omacbookair~K~Omacbookair~H~K~O~S-dns~H~K~O~S-ibooks~K~O~S-maps~K~O~Scenter~K~O~Scenter~H~K~O~Scomputer~K~O~Scomputer~H~K~O~Sdns~K~O~Sdns~H~K~O~Ssiri~K~Oecgapp~H~K~Ofaceshift~K~Ohomepod~K~Oinsidear~K~Olivephotos~K~Olivephotos~H~K~Oxn--czrs0t4phtr3a~K~Oxn--fiqs8sxootzz~K~Oxn--ohq11k7pl25iyo8a~K~Oresearchkit~K~Oresearchkit~H~K~Oswiftui~K~Oswiftui~H~K~Obeats1~K~Obeats1~H~K~Obeats2~H~K~Obeats4~K~Obeatsbydre~H~Obeatsbydre~H~K~Obeatsep~K~O~S-~U~K~O~S~U~K~O~U-~S~K~O~U-content~H~K~O~U~K~O~U~I~K~O~U~S~K~O~S-itunes~K~Oitunes-~S~K~Oitunes~S~K~Oitunesradio~K~Oitunesradio~H~K~Pinit.gc-lb~@~?~Pcl1-cdn.origin-~S~H~?~Pcl2-cdn.origin-~S~H~?~Pcl3-cdn.origin-~S~H~?~Pcl4-cdn.origin-~S~H~?~Pcl5-cdn.origin-~S~H~?~Padc~W~@~?~Pcds~@~?~Pcl2~@.edgekey~I.globalredir~?~Pclientflow~@~?~Pconfiguration~@~?~Pdd-cdn.origin-~S~H~?~Pgsp4-cn.ls~@.edgekey~I.globalredir~?~Pgspe19-2-cn-ssl.ls-~S~H~?~Pgspe19-cn.ls-~S~H~?~Pimages~@.edgekey~I.globalredir~?~Pinit-p01md-lb.push-~S~H~?~Pinit-p01st-lb.push-~S~H~?~Pinit-s01st-lb.push-~S~H~?~Piphone-ld.origin-~S~H~?~Pmesu-cdn~@~?~Pmesu-china~@~?~Poscdn.origin-~S~H~?~Pprod-support.~S-support~?~Pstocks-sparkline-lb~@~?~Pstore~@.edgekey~I~Pstore~@.edgekey~I.globalredir~?~Pstore.storeimages~@~?~Psupport-china.~S-support~?~Pswcatalog-cdn~@~?~Pswdist~@~?~Pswscan-cdn~@~?~Pupdates-http.cdn-~S~H~?~Pweather-data~@~?~Pwww~@.edgekey~I.globalredir~?~Pcdn.~S-mapkit~H~Pcdn1.~S-mapkit~H~Pcdn2.~S-mapkit~H~Pcdn3.~S-mapkit~H~Pcdn4.~S-mapkit~H~Pcdn-cn.~S-mapkit~H~Pcdn-cn1.~S-mapkit~H~Pcdn-cn2.~S-mapkit~H~Pcdn-cn3.~S-mapkit~H~Pcdn-cn4.~S-mapkit~H~Pcerts-lb~@~?~Pcrl-lb~@~?~Pvalid.origin-~S~H~?~Pamp-api-edge-lb-cn.itunes-~S~H~?~Pamp-api-edge-lb.itunes-~S~H~?~Pinappcheck-cn.itunes-~S~H~?~Pinappcheck-lb.itunes-~S~H~?~Pbag-cdn.itunes-~S~H~?~Pis-ssl.mzstatic~H-cn-lb.itunes-~S~H~?~Pitunes-~S~H~?\"},\"regional\":{~G+.dynamics~K~Olync~K~O~Q-smb~K~O~Qonline-i~K~O~Qonline-m-i~K~O~Qonline-m~K~O~Qonline-p-i~K~O~Qonline-p-i~I~K~O~Qonline-p~K~O~Qonline-p~I~K~O~Qonline~K~O~Qstore~H~K~O~Qtranslator-int~K~Omsauth~K~Omsauthimages~K~Omsftauth~K~Omsftauthimages~K~Omspil~K~Omsra~K~Oo365files~K~Ooffice365-net~K~Ooffice365~K~Oofficeplus~K~Oofficewebapps~K~Oonmschina~K~Ooutlook~K~Opbiwebcontent~K~Opowerapps~K~Opowerappsportals~K~Opowerautomate~K~Opowerbi~K~Osharepoint~K~O~Qnews~K~Omsn~K~Oxboxlive~K~Oaadrm~K~Oapihub-internal~K~Oappserviceenvironment~K~Oazcrmc-test~K~Oazcrmc~K~Oazk8s~K~Oaznbcontent~K~Oaztask~K~O~T-apihub~K~O~T-automation~K~O~T-connectedvehicles-stage~K~O~T-connectedvehicles~K~O~T-devices-provisioning~K~O~T-devices~K~O~T-mobile~K~O~T~K~O~Tcr-test~K~O~Tcr~K~O~Thdinsight~K~O~Tiotsuite~K~O~Tmresolver~K~O~Tprivatedns~K~O~Trms~K~O~Tsandbox~K~Ob2clogin~K~Ob3itech~K~Ocegid-cloud~K~Ochinacloud-mobile~K~Ochinacloudapi~K~Ochinacloudsites~K~Ohdinsightservices~K~Omanagement-~T-devices-provisioning~K~Omanagement-~T-devices~K~Omgmt-~T-api~K~O~Q~Tstatus~K~O~Qmetrics~K~Omncmsidlab1~K~Omsappproxy~K~Omsftcloudes~K~Omsidentity~K~Omsidlabpbmc~K~Osovcloud-mx~K~Osovcloud-static~K~Osovcloud-usercontent~K~Osovcloud~K~Otrafficmanager~K~Otrustcenter~K~Owindows~T~K~Owindows~Tstatus~K~O~T-dns~K~O~T-dns-1~K~O~T-dns-2~K~O~T-dns-3~K~O~T-dns-4~K~O~T-dns-5~K~O~T-dns-6~K~O~T-dns-7~K~O~T-dns-8~K~O~T-dns-9~K~O~T-dns-10~K~Obing~H~K~O~Qreactor~K~O~Qreactor~H~K~Oreactorms~H~K~Ocn.bing~H~Ocn.bing~I~Ocn.mm.bing~I~Oo365cn~H~O21vbluecloud~H~O21vbluecloud~I~O21vbc~H~O~W.windowsupdate~H~Odl.delivery.mp~:~Oacg.tv~Oacgvideo~H~Ob23.tv~Obigfun~K~Obigfunapp~K~Obili22~K~Obili2233~K~Obili23~K~Obili33~K~Obiliapi~H~Obiliapi~I~Obilibili.cc~Obilibili~K~Obilibili~H~Obilibili~I~Obilibilipay~K~Obilibilipay~H~Obilicdn1~H~Obilicdn2~H~Obilicdn3~H~Obilicdn4~H~Obilicdn5~H~Obiliimg~H~Obilivideo~K~Obilivideo~H~Obilivideo~I~Ohdslb~H~Ohdslb~J~Obilibiligame~K~Obilibiligame.co~Obilibiligame~I~Obiligame.co~Obiligame~H~Obiligame~I~Pcn.windowssearch~H~Pbj1.api.bing~H~Pofficecdn~:~P~W.visualstudio~:~Pctldl.windowsupdate~H~Pb.c2r.ts.cdn.office~I~Pf.c2r.ts.cdn.office~I~Pvscode~9~Psoftware~9\"},\"private\":{\"behavior\":\"classical~NpayloadText\":\"DOMAIN,instant.arubanetworks~H~4setmeup.arubanetworks~H~4asusrouter~H~4router.asus~H~4www.asusrouter~H~4oasisauth.h3c~H~4routerlogin~H~4www.routerlogin~H~4tplogin~K~4miwifi~H~4www.miwifi~H~4local.adguard~J~3internal~3localdomain~3example~3invalid~3localhost~3test~3local~3lan~3router.ctc~3my.router~3home.arpa~3zte.home~3tplinkwifi~I~3tendawifi~H~3plex.direct~3hiwifi~H~3phicomm.me~3peiluyou~H~3ts~I~3leike.cc~3127~2~310~2~382~1~393~1~329.172~2~330.172~2~331.172~2~316.172~2~317.172~2~327.172~2~3168.192~2~3254.169~2~318.172~2~3localhost.ptlogin2.qq~H~3localhost.sec.qq~H~319.172~2~320.172~2~321.172~2~322.172~2~3d.f.ip6.arpa~364~1~365~1~366~1~367~1~368~1~369~1~370~1~371~1~372~1~373~1~374~1~375~1~376~1~377~1~378~1~379~1~380~1~381~1~326.172~2~383~1~384~1~385~1~386~1~387~1~388~1~389~1~390~1~391~1~392~1~328.172~2~394~1~395~1~396~1~397~1~398~1~399~1~3100~1~3101~1~3102~1~3103~1~3104~1~3105~1~3106~1~3107~1~3108~1~3109~1~3110~1~3111~1~3112~1~3113~1~3114~1~3115~1~3116~1~3117~1~3118~1~3119~1~3120~1~3121~1~3122~1~3123~1~3124~1~3125~1~3126~1~3127~1~325.172~2~324.172~2~323.172~2~3b.e.f.ip6.arpa~3a.e.f.ip6.arpa~39.e.f.ip6.arpa~38.e.f.ip6.arpa~3113.0.203~2~3100.51.198~2~32.0.192~2~3kis.v2.scr.kaspersky-labs~H~3255.255.255.255~2~38.b.d.0.1.0.0.2.ip6.arpa~31~B~B~B.0.0.0.0.0.0.0.ip6.arpa~PDOMAIN-REGEX,^[a-z]([a-z0-9-]{0,61}[a-z0-9])?$\"},\"private-gateway-dns\":{\"behavior\":\"classical~NpayloadText\":\"DOMAIN,instant.arubanetworks~H~4setmeup.arubanetworks~H~4asusrouter~H~4router.asus~H~4www.asusrouter~H~4oasisauth.h3c~H~4routerlogin~H~4www.routerlogin~H~4tplogin~K~4miwifi~H~4www.miwifi~H~4local.adguard~J~3tplinkwifi~I~3tendawifi~H~3hiwifi~H~3phicomm.me~3peiluyou~H~3leike.cc\"},\"category-doh\":{\"behavior\":\"classical~NpayloadText\":\"DOMAIN,dns.adguard~H~4dns.adguard-dns~H~4family.adguard-dns~H~4unfiltered.adguard-dns~H~4dns.alidns~H~4doh.dns~@~4dns.caliph.dev~4dns.bebasid~H~4antivirus.bebasid~H~4internetsehat.bebasid~H~4dns.cfiec~I~4doh.cleanbrowsing~J~4one.one.one.one~4dns.~V~H~4freedns.controld~H~4dns.decloudus~H~4futuredns.eu~J~4dns.de.futuredns.eu~J~4dns.us.futuredns.eu~J~4doh.dns.sb~4doh.sb~4dns.sb~4de-dus.doh.sb~4de-fra.doh.sb~4nl-ams.doh.sb~4uk-lon.doh.sb~4ee-tll.doh.sb~4jp-kix.doh.sb~4jp-nrt.doh.sb~4hk-hkg.doh.sb~4au-syd.doh.sb~4us-chi.doh.sb~4us-nyc.doh.sb~4us-sjc.doh.sb~4in-blr.doh.sb~4sg-sin.doh.sb~4kr-sel.doh.sb~4ru-mow.doh.sb~4ca-yyz.doh.sb~4de-ber.doh.sb~4doh.pub~4dns.pub~4sm2.doh.pub~4zero.dns0.eu~4dns.~R~4ordns.he~I~4dns.mullvad~I~4adblock.dns.mullvad~I~4base.dns.mullvad~I~4extended.dns.mullvad~I~4family.dns.mullvad~I~4all.dns.mullvad~I~4ada.openbld~I~4ric.openbld~I~4dns.quad9~I~4dns10.quad9~I~4dns11.quad9~I~4doh.qis.io~4dns.rabbitdns~J~4security.rabbitdns~J~4family.rabbitdns~J~4basic.rethinkdns~H~4doh.360~K~4dns.surfsharkdns~H~4v.recipes~4wikimedia-dns~J~4doh.applied-privacy~I~4private.canadianshield.cira.ca~4protected.canadianshield.cira.ca~4family.canadianshield.cira.ca~4dns~Hss.one~4router~Hss.one~4odvr.nic.cz~4dns.digitale-gesellschaft.ch~4dns-doh.dnsforfamily~H~4protective.joindns4.eu~4child.joindns4.eu~4noads.joindns4.eu~4child-noads.joindns4.eu~4unfiltered.joindns4.eu~4kaitain.restena.lu~4public.dns.iij.jp~4dns.jupitrdns~H~4doh.libredns.gr~4doh-pure.onedns~I~4doh.onedns~I~4dns.switch.ch~4dns.twnic.tw~4resolver.dnsprivacy~J.uk~4dns.seia.io~4secondary.dns.seia.io~4common.dot.dns.yandex~I~4safe.dot.dns.yandex~I~4family.dot.dns.yandex~I~4dns.shaw.ca~4doh.xfinity~H~4doh.nl.ahadns~I~4doh.la.ahadns~I~4dns.arapurayil~H~4dandelionsprout.asuscomm~H~4dnsforge.de~4dns.dnswarden~H~4doh.ffmuc~I~4ibksturm.synology.me~4resolver-eu.lelux.fi~4dns.marbledfennec~I~4dns.oszx.co~4dns.pumplex~H~4doh.tiarap~J~4doh.tiar.app~4jp.tiarap~J~4jp.tiar.app~4rx.techomespace~H~4public.ns.nwps.fi~4kids.ns.nwps.fi~4dns.astracat.ru~4frd4wvnobp.~V-gateway~H~4dnsguard.pub~4doh.18bit~K~45u35p8m9i7.~V-gateway~H~4dns.malw.link~4dns.mafioznik.xyz~4dns.geohide.ru~4xbox-dns.ru~3opendns~H~3~V-dns~H~3nextdns.io\"},\"cn\":{~G+.baidu~H~Obdstatic~H~Obdimg~H~Oqq~H~Oqpic~K~Ogtimg~H~Oweixin.qq~H~Otaobao~H~Otmall~H~Oalicdn~H~Oalipay~H~Ojd~H~O360buyimg~H~Oweibo~H~Oweibo~K~Osina~H~K~Ozhihu~H~Ozhimg~H~O163~H~O126~H~O127~I~Onetease~H~Odouban~H~Odoubanio~H~Oamap~H~Oautonavi~H~Omeituan~H~Odianping~H~Oele.me~Octrip~H~Oqunar~H~Ocsdn~I~Ogitee~H~Omi~H~Oxiaomi~H~O10010~H~O10086~K~O10086~H~O189~K~Oiqiyi~H~Oyouku~H~Opinduoduo~H~Opddpic~H~Osuning~H~O360~K~O360~H~Osogou~H~Osohu~H~Obcebos~H~Oxiaohongshu~H~Oxhscdn~H~Oactivity-wbsj~H~Oaihst8~H~Oamemv~K~Oamemv~H~Oamemv~I~Oawemeughun~H~Oawemeuglang~H~Oawemeugsoul~H~Oawemeugwave~H~Obetastar~K~Oboxdouyin~H~Ocookicut~H~Odouyin~H~Odouyinact~H~Odouyinact~I~Odouyincdn~H~Odouyinfe~H~Odouyinliving~H~Odouyinmusicpromotion~H~Odouyinpic~H~Odouyinstatic~H~Odouyinvod~H~Oduoshan~H~Ohuoshan~H~Ohuoshancdn~H~Ohuoshangroup~H~Ohuoshanimg~H~Ohuoshanlive~H~Ohuoshanparty~H~Ohuoshanstatic~H~Ohuoshante8~H~Ohuoshanvideo~K~Ohuoshanvideo~I~Ohuoshanvod~H~Ohuoshanxiaoshipin~K~Ohuoshanxiaoshipin~I~Ohuoshanzhibo~K~Ohuoshanzhibo~H~Ohuoshanzhibo~I~Ohypercachenode~H~Oidouyinliving~H~Oidouyinpic~H~Oidouyinstatic~H~Oidouyinvod~H~Oiesdouyin~H~Oiesdouyin~I~Oieshuodong~K~Oieshuodong~I~Oihst8~H~Oihuoshanimg~H~Oihuoshanlive~H~Oihuoshanstatic~H~Oihuoshanvod~H~Okolbuyer~K~Onextvid~I~Oppkankan01~H~Oqishui~K~Oqishui~H~Oqishuimusic~K~Osupercachenet~H~Osupercachenode~H~Oultracachenode~H~Owoaihuoshan~H~Owohst8~H~Odouyinec~H~Odouyinpay~H~Oulpay~H~Olifexue~H~Oopen-douyin~H~Oqishui~H~K~Oqishuimusic~H~K~Owechat~H~Oweixin~H~Oservicewechat~H~Oweixinbridge~H~Oweixinsxy~H~Owechatpay~H~Oelemecdn~H~Ogoofish~H~Papd-pcdnwxlogin.teg.tencent-cloud~I~Papd-pcdnwxstat.teg.tencent-cloud~I~Pdig.bdurl~I~Pecom-normal-m.ecombdapi~H~Pecom5-normal-lf.ecombdapi~H~Pma3-normal-lf.zijieapi~H~Plf9-effect-302-ncdn.byteeffecttos~H~Pn98-lf-effect-302-sub.byteeffecttos~H~Plive-player-log-service.bytedance~H~Plf-dy-sourcecdn-tos.bytegecko~H~Plf-webcast-gr-sourcecdn.bytegecko~H~Pconnect.rom.miui~H~Pjzts.cmpassport~H~Plog1.cmpassport~H~Poracle.112.2o7~I~Paweme.snssdk~H~Ooracle~H~Ooraclecloud~H~Ooraclecloud~I~Ooraclecloudapps~H~Ocustomer-oci~H~Oocir.io~Ooracleimg~H~Ooracleinfinity.io~Ooracleiaas~H~Ooracledx~H~Ooracleemaildelivery~H~Ooracle-ocna~H~Ooraclegha~H~Ooraclecorp~H~Ooraclegoviaas~H~Ooraclegovcloud~H~Ooraclegovcloud.uk~Ooraclecloud.eu~Ooraclecloud8~H~Ooraclecloud9~H~Ooraclecloud10~H~Ooraclecloud14~H~Ooraclecloud15~H~Ooraclecloud20~H~Ooraclecloud21~H~Ooraclecloud23~H~Ooraclecloud24~H~Ooraclecloud26~H~Ooraclecloud29~H~Ooraclecloud35~H~Ooraclecloud42~H~Ooraclecloud51~H~Ooraclecloud52~H~Ooracle-tencent~H~Ooracle-tencent~I~Ooracle-tencent~J\"}}");
const V14_GROUP_ORDER = v14Unique(["高纯净度AI用","高网速视频用","公共基础服务","谷歌服务","微软国际","Steam","苹果服务","Google Drive","哔哩国际","国内网站"].concat([
"自动选择", "漏网之鱼", "OpenAI 服务", "Anthropic 服务", "YouTube",
"Epic Games", "Telegram", "TikTok", "Twitter", "Discord",
], V14_SERVICES.map(service => service.name)));
const V14_TELEGRAM_CIDRS = ["91.108.56.0/22", "91.108.4.0/22", "91.108.8.0/22", "91.108.16.0/22", "91.108.12.0/22", "149.154.160.0/20", "91.105.192.0/23", "91.108.20.0/22", "185.76.151.0/24", "2001:b28:f23d::/48", "2001:b28:f23f::/48", "2001:67c:4e8::/48", "2001:b28:f23c::/48", "2a0a:f280::/32"];
function v14Fail(message) { throw new Error("V14: " + message); }
function v14Object(x) { return x !== null && typeof x === "object" && !Array.isArray(x); }
function v14Copy(x) { return JSON.parse(JSON.stringify(x)); }
function v14Unique(xs) { return Array.from(new Set(xs)); }
function v14Hash(s) {
let h = 2166136261;
for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
return (h >>> 0).toString(16);
}
function v14Ipv6Literal(s) {
if (typeof s !== "string") return false;
return /^[0-9a-fA-F:.%]+$/.test(s.replace(/^\[/, "").replace(/\]$/, "")) && s.includes(":");
}
function v14Transport(p) { return !V14_NOT_NODES.has(String(p.type || "").toLowerCase()); }
function v14DnsFor(group, logical) {
const urls = V14_SELECTOR_DEFAULTS[logical || group] === "DIRECT" ? V14.directGroupDnsUrls : V14.groupDnsUrls;
return urls.map(url => url + "#" + group);
}
function v14Strings(xs, owner) {
if (xs == null) return [];
if (!Array.isArray(xs) || xs.some(x => typeof x !== "string")) v14Fail(owner + " 必须是字符串数组。");
return xs;
}
function v14Target(rule) {
if (typeof rule !== "string" || !rule.trim()) v14Fail("存在空的或非字符串规则。");
const fields = rule.split(",");
return fields[fields.length - (fields[fields.length - 1] === "no-resolve" ? 2 : 1)].trim();
}
function v14InboundGuard(config) {
if (config.listeners != null && !Array.isArray(config.listeners)) v14Fail("listeners 必须是数组。");
for (const l of (config.listeners || [])) {
if (!v14Object(l)) v14Fail("存在无效 listener。");
if (l.proxy || l.rule || String(l.type || "").toLowerCase() === "tun")
v14Fail("自定义入站会绕过主规则：listener " + (l.name || "未命名") + "；移除 proxy/rule，独立 TUN 入站需单独审核，不能继承旁路。");
}
if (config.tunnels != null && !Array.isArray(config.tunnels)) v14Fail("tunnels 必须是数组。");
for (const [i, tunnel] of (config.tunnels || []).entries()) {
if ((v14Object(tunnel) && tunnel.proxy) ||
(typeof tunnel === "string" && tunnel.split(",").length === 4 && tunnel.split(",")[3].trim()))
v14Fail("自定义入站会绕过主规则：tunnels[" + i + "] 的固定出口需移除或单独审核。");
}
}
function v14KeepLegacy(config, retain, android) {
const subs = config["sub-rules"] == null ? {} : config["sub-rules"];
const oldSets = config["rule-providers"] == null ? {} : config["rule-providers"];
if (!v14Object(subs) || !v14Object(oldSets)) v14Fail("sub-rules/rule-providers 必须是对象。");
const keptSets = {}, subState = new Map(), setState = new Map();
function geoCheck(text, owner) {
if (android && /(?:^|[,(])\s*(?:GEOSITE|GEOIP),/i.test(text))
v14Fail(owner + " 含 GeoSite/GeoIP；Android 无 Geo 数据合同不允许静默继承它。");
}
function setRef(name, owner) {
if (setState.get(name) === 1) v14Fail("rule-provider 引用成环：" + owner + " -> " + name);
if (setState.get(name) === 2) return;
const set = oldSets[name];
if (!v14Object(set)) v14Fail(owner + " 引用不存在的 rule-provider：" + name);
if (!["inline", "http", "file"].includes(set.type)) v14Fail("未知 rule-provider 类型：" + name);
if (!["domain", "ipcidr", "classical"].includes(set.behavior)) v14Fail("未知 rule-provider behavior：" + name);
if (android && set.behavior === "classical" && set.type !== "inline")
v14Fail("Android 无法静态排除外部 classical rule-provider 中的 Geo 依赖：" + name);
setState.set(name, 1); keptSets[name] = v14Copy(set);
if (!v14ManagedSource(name, set)) retain(set.proxy, "rule-provider " + name);
if (set.type === "inline") {
for (const item of v14Strings(set.payload, "rule-provider " + name + ".payload")) {
if (set.behavior !== "classical") continue;
geoCheck(item, "rule-provider " + name);
for (const m of item.matchAll(/(?:^|[,(])\s*RULE-SET,([^,)]+)/g)) setRef(m[1].trim(), name);
}
}
setState.set(name, 2);
}
function subRef(name, owner) {
if (subState.get(name) === 1) v14Fail("sub-rule 引用成环：" + owner + " -> " + name);
if (subState.get(name) === 2) return;
if (!Object.prototype.hasOwnProperty.call(subs, name)) v14Fail(owner + " 引用不存在的 sub-rule：" + name);
subState.set(name, 1);
for (const rule of v14Strings(subs[name], "sub-rule " + name)) {
geoCheck(rule, "sub-rule " + name);
for (const m of rule.matchAll(/(?:^|[,(])\s*RULE-SET,([^,)]+)/g)) setRef(m[1].trim(), name);
if (rule.startsWith("SUB-RULE,")) subRef(v14Target(rule), name);
else retain(v14Target(rule), "sub-rule " + name);
}
subState.set(name, 2);
}
for (const name of Object.keys(subs)) subRef(name, "sub-rules");
if (config.listeners != null && !Array.isArray(config.listeners)) v14Fail("listeners 必须是数组。");
for (const l of (config.listeners || [])) {
if (!v14Object(l)) v14Fail("存在无效 listener。");
retain(l.proxy, "listener " + l.name + ".proxy");
if (l.rule) subRef(l.rule, "listener " + l.name + ".rule");
}
if (config.tunnels != null && !Array.isArray(config.tunnels)) v14Fail("tunnels 必须是数组。");
for (const [i, t] of (config.tunnels || []).entries()) {
if (v14Object(t)) retain(t.proxy, "tunnels[" + i + "].proxy");
else if (typeof t === "string") {
const fields = t.split(",");
if (fields.length !== 3 && fields.length !== 4) v14Fail("tunnels[" + i + "] 格式不支持。");
if (fields.length === 4) retain(fields[3].trim(), "tunnels[" + i + "]");
} else v14Fail("tunnels[" + i + "] 必须是字符串或对象。");
}
for (const p of (config.proxies || [])) if (p.type === "rematch") subRef(p["target-sub-rule"], p.name);
for (const [name, owner] of v14AuxRefs(config)) setRef(name, owner);
return keptSets;
}
const V14_NODE_FAMILY_DEFAULT = '(select(.["ip-version"] == null and ((.server // "") | contains(":")) == false and ((.server // "") | test("^[0-9.]+$")) == false) | .["ip-version"]) = "ipv4-prefer"';
function v14NetworkDefaults(config) {
for (const node of config.proxies || []) {
if (v14Transport(node) && node["ip-version"] == null && typeof node.server === "string" &&
node.server && !node.server.includes(":") && !/^[0-9.]+$/.test(node.server)) node["ip-version"] = "ipv4-prefer";
}
for (const provider of Object.values(config["proxy-providers"] || {})) {
const override = provider.override;
const expressions = (override["override-expr"] || []).filter(x => x !== V14_NODE_FAMILY_DEFAULT);
if (!expressions.some(x => /ip-version/i.test(x))) expressions.push(V14_NODE_FAMILY_DEFAULT);
if (expressions.length) override["override-expr"] = expressions;
else delete override["override-expr"];
}
const marker = config["x-v14-generated"];
marker.networkCompatibilityRevision = "ipv6-fallback-r2";
marker.networkMode = "dual-stack";
marker.nodeAddressFamilyDefault = "ipv4-prefer-unless-explicit-domain-nodes-only";
return config;
}
function v14ProviderGuard(provider, name, retain, warnings, upgradingFromV13) {
const formerBlock6 = '(select((.server // "") | contains(":")) | .type) = "reject"';
const formerForce4 = '.["ip-version"] = "ipv4"';
const o = provider.override;
const guardName = '(select(.type == "direct" or .type == "compatible" or .type == "pass" or .type == "pass-rule" or .type == "dns" or .type == "rematch" or .type == "reject" or .type == "reject-drop" or .type == "reject-no-drop") | .name) = "@v14-nontransport:" + .name';
const guardType = '(select((.name // "") | contains("@v14-nontransport:")) | .type) = "reject"';
const expressions = v14Strings(o["override-expr"], "provider " + name + ".override.override-expr").filter(e => e !== guardName && e !== guardType && e !== V14_NODE_FAMILY_DEFAULT);
if (upgradingFromV13 && expressions.length >= 2 &&
expressions[expressions.length - 2] === formerBlock6 &&
expressions[expressions.length - 1] === formerForce4) expressions.splice(-2);
for (const expr of expressions) {
if (/dialer-proxy/i.test(expr))
v14Fail("provider " + name + " 的 override-expr 动态修改 dialer-proxy；请使用可检查的 override.dialer-proxy。");
}
if (expressions.length) o["override-expr"] = expressions.concat(guardName, guardType);
else delete o["override-expr"];
const names = new Set();
for (const p of (provider.payload || [])) {
if (!v14Object(p) || typeof p.name !== "string" || !p.name || !p.type)
v14Fail("provider " + name + " 含无效 payload 节点。");
if (names.has(p.name)) v14Fail("provider " + name + " 的 payload 节点重名：" + p.name);
names.add(p.name);
retain(o["dialer-proxy"] || p["dialer-proxy"], "provider " + name + " payload " + p.name);
if (upgradingFromV13 && v14Transport(p) && p["ip-version"] === "ipv4")
delete p["ip-version"];
}
if (expressions.length)
warnings.push("provider " + name + " 保留自定义表达式；动态更新后的成员需在内核复核。");
}
function v14GraphCheck(config, warnings) {
const groups = new Map(config["proxy-groups"].map(g => [g.name, g]));
const nodes = new Map(config.proxies.map(p => [p.name, p]));
const providers = config["proxy-providers"] || {};
const edges = new Map(), state = new Map();
const providerId = n => "\u0000provider:" + n;
function match(pattern, text, owner) {
if (!pattern) return true;
if (typeof pattern !== "string") v14Fail(owner + " 正则必须是字符串。");
let src = pattern, flags = "";
const prefix = /^\(\?([ims]+)\)/.exec(src);
if (prefix) { flags = prefix[1]; src = src.slice(prefix[0].length); }
if (src.includes("(?") || /\\[pPkK]|\\[1-9]|\[[^\]]*&&/.test(src)) {
warnings.push(owner + " 使用非便携正则；原生过滤保持，额外静态动态成员检查未覆盖。");
return null;
}
try { return new RegExp(src, flags).test(text); }
catch (_) { warnings.push(owner + " 的正则交由 Mihomo 检查；脚本没有改写其语义。"); return null; }
}
const enumTypes = { ss: "Shadowsocks", ssr: "ShadowsocksR", socks5: "Socks5", http: "Http", vmess: "Vmess", vless: "Vless", tuic: "Tuic", hysteria: "Hysteria", hysteria2: "Hysteria2", "reject-no-drop": "RejectNoDrop", "reject-drop": "RejectDrop", "pass-rule": "PassRule" };
function excluded(g, p) {
if (g["exclude-filter"]) {
const x = match(g["exclude-filter"], p.name, g.name + ".exclude-filter");
if (x === true) return true;
if (x === null) return null;
}
const typ = (enumTypes[p.type] || p.type || "").toLowerCase();
return String(g["exclude-type"] || "").toLowerCase().split("|").includes(typ);
}
for (const [name, p] of nodes) edges.set(name, p["dialer-proxy"] ? [p["dialer-proxy"]] : []);
for (const [name, g] of groups) {
const refs = [];
for (const r of v14Strings(g.proxies, g.name + ".proxies")) {
if (excluded(g, nodes.get(r) || { name: r, type: "" }) === false) refs.push(r);
}
if (g["include-all"] || g["include-all-proxies"]) {
for (const p of nodes.values())
if (match(g.filter, p.name, name + ".filter") === true && excluded(g, p) === false) refs.push(p.name);
}
const sources = g["include-all"] || g["include-all-providers"] ? Object.keys(providers) : v14Strings(g.use, name + ".use");
for (const source of sources) {
if (!providers[source]) v14Fail(name + " 引用未知 provider：" + source);
refs.push(providerId(source));
const pd = providers[source], o = pd.override || {};
const customExprs = (o["override-expr"] || []).slice();
const transformsNames = o["additional-prefix"] || o["additional-suffix"] || o["proxy-name"];
if (pd.type !== "inline" || customExprs.length || transformsNames) {
if (o["dialer-proxy"] || (pd.payload || []).some(p => p["dialer-proxy"]))
warnings.push("provider " + source + " 的动态/改名后链式成员需内核检查；未把未经证实的循环候选当作确定错误。");
continue;
}
for (const [index, raw] of (pd.payload || []).entries()) {
if (match(pd.filter, raw.name, source + ".filter") !== true) continue;
if (pd["exclude-filter"] && match(pd["exclude-filter"], raw.name, source + ".exclude-filter") !== false) continue;
if (String(pd["exclude-type"] || "").toLowerCase().split("|").includes(String(raw.type).toLowerCase())) continue;
const effective = Object.assign({}, raw);
if (match(g.filter, effective.name, name + ".filter") !== true || excluded(g, effective) !== false) continue;
const id = providerId(source) + ":node:" + index;
const dialer = o["dialer-proxy"] || raw["dialer-proxy"];
edges.set(id, dialer ? [dialer] : []);
refs.push(id);
}
}
if (g["empty-fallback"]) {
if (groups.has(g["empty-fallback"])) v14Fail(name + ".empty-fallback 只能引用代理节点或内置策略，不能引用组。");
refs.push(g["empty-fallback"]);
}
edges.set(name, v14Unique(refs));
}
for (const name of Object.keys(providers)) edges.set(providerId(name), []);
function walk(n, path) {
if (V14_BUILTINS.has(n)) return;
if (!edges.has(n)) v14Fail("依赖图含未知引用：" + path.concat(n).join(" -> "));
if (state.get(n) === 1) v14Fail("节点/组/provider 链路成环：" + path.concat(n).join(" -> "));
if (state.get(n) === 2) return;
state.set(n, 1);
for (const child of edges.get(n)) walk(child, path.concat(n));
state.set(n, 2);
}
for (const n of edges.keys()) walk(n, []);
function reaches(ref, target, seen) {
if (ref === target) return true;
if (seen.has(ref)) return false;
seen.add(ref);
return (edges.get(ref) || []).some(r => reaches(r, target, seen));
}
for (const [name, p] of Object.entries(providers))
if (p.type === "http" && reaches(p.proxy, providerId(name), new Set()))
v14Fail("provider 冷启动依赖自身：" + name + " -> " + p.proxy);
function dialable(ref, owner, seen) {
if (!ref || V14_BUILTINS.has(ref) || seen.has(ref)) return;
seen.add(ref);
const p = nodes.get(ref);
if (p && p.type === "rematch") v14Fail(owner + " 不可直接拨号 rematch：" + ref);
for (const child of (edges.get(ref) || [])) dialable(child, owner, seen);
}
for (const p of nodes.values()) dialable(p["dialer-proxy"], p.name + ".dialer-proxy", new Set());
for (const [name, p] of Object.entries(providers)) dialable(p.proxy, "provider " + name + ".proxy", new Set());
for (const [name, p] of Object.entries(config["rule-providers"] || {})) dialable(p.proxy, "rule-provider " + name + ".proxy", new Set());
}
const V14_RULE_ROOT = "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/meta/geo/";
const V14_DIRECT_RULE_PINS = Object.fromEntries([["https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/b4d414227a182c5bc954283e4a83ee176dad671b/",["geo/geosite/classical/private.yaml","geo/geosite/classical/apple@cn.yaml","geo/geosite/cn.mrs","geo/geosite/classical/netflix.yaml","geo/geosite/classical/spotify.yaml","geo/geosite/classical/tiktok.yaml","geo/geosite/classical/meta.yaml","geo/geosite/classical/steam.yaml","geo/geosite/classical/apple.yaml","geo/geoip/twitter.mrs","geo/geoip/cn.mrs","geo/geosite/classical/anthropic.yaml","geo/geosite/classical/google-gemini.yaml","geo/geosite/google.mrs","geo/geosite/microsoft.mrs"]],["https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/54d457cd387fbc64e10b66266406389a669c8156/",["geo/geosite/classical/category-doh.yaml","geo/geosite/classical/douyin.yaml","geo/geosite/classical/google@cn.yaml","geo/geosite/classical/microsoft@cn.yaml","geo/geosite/classical/steam@cn.yaml","geo/geosite/classical/disney.yaml","geo/geosite/classical/telegram.yaml","geo/geosite/classical/discord.yaml","geo/geosite/classical/twitter.yaml","geo/geosite/classical/epicgames.yaml","geo/geosite/classical/bilibili.yaml","geo/geoip/netflix.mrs","geo/geoip/telegram.mrs","geo/geosite/classical/youtube.yaml","geo/geosite/classical/linkedin.yaml"]]].flatMap(([p,paths])=>paths.map(t=>[p.slice(0,-41)+"meta/"+t,p+t])));
const V14_DOMAIN_TAGS = new Set(["private", "category-doh", "cn"].concat(
V14_DOMESTIC_SETS, ...V14_SERVICES.map(s => s.sets)));
const V14_IP_TAGS = new Set(["cn"].concat(...V14_SERVICES.map(s => s.ips || [])));
function v14Source(kind, rawTag, lookupOnly = false) {
const tag = String(rawTag).trim().toLowerCase();
if (!(kind === "domain" ? V14_DOMAIN_TAGS : V14_IP_TAGS).has(tag))
v14Fail("无 Geo 迁移未收录分类 " + kind + ":" + tag + "；请为自定义分类提供显式 domain/ipcidr rule-provider，不会猜测下载地址或静默丢弃规则。");
const mrs = kind === "ip" || ["cn", "google", "microsoft"].includes(tag);
const relative = (kind === "ip" ? "geoip/" : "geosite/" + (mrs ? "" : "classical/")) + tag + (mrs ? ".mrs" : ".yaml");
const url = V14_RULE_ROOT + relative;
const pinned = V14_DIRECT_RULE_PINS[url];
if (!pinned && lookupOnly) return null; // Recognition must not create an unreviewed source.
const prefix = "https://raw.githubusercontent.com/MetaCubeX/meta-rules-dat/";
const suffix = "/geo/" + relative;
const commit = typeof pinned === "string" ? pinned.slice(prefix.length, -suffix.length) : "";
if (!/^[a-f0-9]{40}$/.test(commit) || pinned !== prefix + commit + suffix)
v14Fail("规则来源未固定到已审核提交：" + kind + ":" + tag + "；拒绝退回浮动分支，请先审核来源并补齐固定映射。");
return {kind, tag, url: pinned,
behavior: kind === "ip" ? "ipcidr" : mrs ? "domain" : "classical", format: mrs ? "mrs" : "yaml"};
}
function v14ManagedSource(name, provider) {
if (!/^v12r-(?:domain|ip)-/.test(name) || !v14Object(provider) || provider.type !== "http") return null;
for (const kind of ["domain", "ip"]) for (const tag of (kind === "domain" ? V14_DOMAIN_TAGS : V14_IP_TAGS)) {
const s = v14Source(kind, tag, true);
if (s && (provider.url === s.url || V14_DIRECT_RULE_PINS[provider.url] === s.url) && provider.behavior === s.behavior && provider.format === s.format) return s;
}
return null;
}
function v14AuxRefs(config) {
const out = [];
for (const key of ["force-domain", "skip-domain", "skip-src-address", "skip-dst-address"]) {
for (const value of v14Strings((config.sniffer || {})[key], "sniffer." + key)) {
if (/^rule-set:/i.test(value)) for (const name of value.slice(9).split(",")) out.push([name.trim(), "sniffer." + key]);
}
}
for (const key of ["route-address-set", "route-exclude-address-set"]) {
for (const name of v14Strings((config.tun || {})[key], "tun." + key)) out.push([name, "tun." + key]);
}
return out;
}
function v14WalkRule(text, atom, owner) {
if (typeof text !== "string" || !text.trim()) v14Fail(owner + " 含无效规则。");
const lead = /^\s*([A-Za-z0-9-]+)\s*(?:,|$)/.exec(text);
if (!lead) v14Fail(owner + " 无法识别规则类型：" + text);
const type = lead[1].toUpperCase();
if (!["AND", "OR", "NOT", "SUB-RULE"].includes(type)) return atom(type, text, owner);
const start = text.indexOf("(", lead[0].length);
if (start < 0 || text.slice(lead[0].length, start).trim()) v14Fail(owner + " 逻辑规则缺少条件括号：" + text);
function close(s, pos) {
let depth = 0, escaped = false, bracket = false;
for (let i = pos; i < s.length; i++) {
const c = s[i];
if (escaped) { escaped = false; continue; }
if (c === "\\") { escaped = true; continue; }
if (c === "[" && !bracket) { bracket = true; continue; }
if (c === "]" && bracket) { bracket = false; continue; }
if (bracket) continue;
if (c === "(") depth++;
if (c === ")" && --depth === 0) return i;
}
v14Fail(owner + " 逻辑规则括号不平衡；不会近似改写：" + s);
}
const end = close(text, start);
const inside = text.slice(start + 1, end);
let replaced;
if (type === "SUB-RULE") replaced = v14WalkRule(inside, atom, owner);
else {
const parts = []; let pos = 0;
while (pos < inside.length) {
while (/\s/.test(inside[pos] || "") && pos < inside.length) pos++;
if (inside[pos] !== "(") v14Fail(owner + " 逻辑条件格式不支持：" + text);
const e = close(inside, pos);
parts.push("(" + v14WalkRule(inside.slice(pos + 1, e), atom, owner) + ")");
pos = e + 1;
while (pos < inside.length && /\s/.test(inside[pos])) pos++;
if (pos < inside.length) {
if (inside[pos] !== ",") v14Fail(owner + " 条件分隔符无效：" + text);
pos++;
}
}
if (!parts.length) v14Fail(owner + " 逻辑条件为空。");
replaced = parts.join(",");
}
return text.slice(0, start + 1) + replaced + text.slice(end);
}
function v14RuleRegistry(config, downloadProxy) {
const sets = config["rule-providers"];
const byKey = new Map(), generated = new Map();
for (const [name, p] of Object.entries(sets)) {
const s = v14ManagedSource(name, p);
if (s && !byKey.has(s.kind + ":" + s.tag)) byKey.set(s.kind + ":" + s.tag, name);
}
function ref(kind, tag) {
const s = v14Source(kind, tag), key = s.kind + ":" + s.tag;
let name = byKey.get(key);
if (!name) {
const base = "v12r-" + s.kind + "-" + s.tag.replace(/@/g, "_at_");
name = base; let i = 1;
while (Object.prototype.hasOwnProperty.call(sets, name)) name = base + "-" + (++i);
byKey.set(key, name);
}
if (!generated.has(name)) {
const path = "./ruleset/v12-managed/" + s.kind + "-" + s.tag.replace(/@/g, "_at_") + "-" + v14Hash(s.url) + "." + s.format;
sets[name] = { type: "http", behavior: s.behavior, format: s.format, url: s.url,
path, interval: V14.ruleInterval, proxy: downloadProxy, "size-limit": V14.ruleSizeLimit };
generated.set(name, {...s, name, path, proxy: downloadProxy});
}
return name;
}
function convertAtom(type, text, owner) {
if (["SRC-GEOIP", "IP-ASN", "SRC-IP-ASN"].includes(type))
v14Fail(owner + " 使用 " + type + "；不能保证去除其本地数据库依赖，请改为已核实的显式地址规则。本次不悄悄改变来源/目标语义。");
if (type !== "GEOSITE" && type !== "GEOIP") return text;
const m = /^\s*[^,]+,\s*([^,]+)(.*)$/.exec(text);
if (!m) v14Fail(owner + " Geo 规则格式无效：" + text);
return "RULE-SET," + ref(type === "GEOSITE" ? "domain" : "ip", m[1]) + m[2];
}
function convertValue(value, domain, owner) {
if (typeof value !== "string") v14Fail(owner + " 必须为字符串。");
if (/^(?:geosite|geoip):/i.test(value)) {
const type = value.slice(0, value.indexOf(":" )).toLowerCase();
if ((type === "geosite") !== domain) v14Fail(owner + " Geo 类型与字段不匹配。");
const tags = value.slice(value.indexOf(":") + 1).split(",");
return "rule-set:" + tags.map(t => ref(domain ? "domain" : "ip", t)).join(",");
}
return value;
}
function assertRef(name, owner, domain) {
if (!sets[name]) v14Fail(owner + " 缺失 rule-provider：" + name);
const b = sets[name].behavior;
if (domain === true && b === "ipcidr") v14Fail(owner + " 不能使用 IP-only 规则集：" + name);
if (domain === false && b === "domain") v14Fail(owner + " 不能使用 domain-only 规则集：" + name);
}
function verifyAtom(type, text, owner) {
if (["GEOSITE", "GEOIP", "SRC-GEOIP", "IP-ASN", "SRC-IP-ASN"].includes(type)) v14Fail(owner + " 仍有本地 Geo/ASN 数据依赖。");
if (type === "RULE-SET") assertRef(text.split(",")[1].trim(), owner);
return text;
}
function finish() {
config.rules = config.rules.map(r => v14WalkRule(r, convertAtom, "rules"));
for (const [name, rules] of Object.entries(config["sub-rules"] || {}))
config["sub-rules"][name] = rules.map(r => v14WalkRule(r, convertAtom, "sub-rules." + name));
const s = config.sniffer || {};
for (const key of ["force-domain", "skip-domain", "skip-src-address", "skip-dst-address"])
if (s[key] != null) s[key] = v14Strings(s[key], "sniffer." + key).map(x => convertValue(x, key.endsWith("domain"), "sniffer." + key));
for (const field of ["nameserver-policy", "proxy-server-nameserver-policy"]) if (config.dns[field]) {
const result = {};
for (const [key, value] of Object.entries(config.dns[field])) {
const newKey = convertValue(key, true, "dns." + field);
if (Object.prototype.hasOwnProperty.call(result, newKey)) v14Fail("DNS policy 迁移后键冲突：" + newKey);
result[newKey] = value;
}
config.dns[field] = result;
}
for (const [name, p] of Object.entries(sets)) {
const src = v14ManagedSource(name, p);
if (src) {
const selected = ref(src.kind, src.tag);
if (selected !== name) {
sets[name] = {...sets[selected], path: "./ruleset/v12-managed/alias-" + v14Hash(name) + "-" + v14Hash(src.url) + "." + src.format};
generated.set(name, {...src, name, path: sets[name].path, proxy: downloadProxy});
}
continue;
}
if (p.behavior === "classical") {
if (p.type !== "inline") v14Fail("继承的外部 classical rule-provider " + name + " 内容在脚本执行时不可见，无法排除其中的 Geo/ASN 依赖。请先改为可检查的 inline 规则或 domain/ipcidr 规则源；原对象未静默删除。");
for (const item of v14Strings(p.payload, "rule-provider " + name + ".payload"))
v14WalkRule(item, (type, text, owner) => {
if (["GEOSITE", "GEOIP", "SRC-GEOIP", "IP-ASN", "SRC-IP-ASN", "RULE-SET", "SUB-RULE", "MATCH"].includes(type))
v14Fail(owner + " 含不能保真放入 classical provider 的 " + type + "；请移到 sub-rules 后再迁移，不能在 classical 内嵌 RULE-SET。");
return text;
}, "rule-provider " + name);
}
}
config["geo-auto-update"] = false;
for (const k of ["geox-url", "geo-update-interval", "geodata-mode", "geodata-loader", "geosite-matcher"]) delete config[k];
for (const r of config.rules) v14WalkRule(r, verifyAtom, "rules");
for (const [name, rs] of Object.entries(config["sub-rules"] || {})) for (const r of rs) v14WalkRule(r, verifyAtom, "sub-rules." + name);
for (const [name, owner] of v14AuxRefs(config)) assertRef(name, owner, owner.includes("domain") ? true : false);
for (const field of ["nameserver-policy", "proxy-server-nameserver-policy"]) for (const key of Object.keys(config.dns[field] || {})) {
if (/^geosite:|^geoip:/i.test(key)) v14Fail("DNS 仍依赖 Geo 数据。");
if (/^rule-set:/i.test(key)) for (const name of key.slice(9).split(",")) assertRef(name.trim(), "dns." + field, true);
}
const paths = new Map();
for (const [name, p] of Object.entries(sets)) if (p.path) {
if (paths.has(p.path)) v14Fail("两个 rule-provider 共用缓存文件：" + paths.get(p.path) + " / " + name);
paths.set(p.path, name);
}
return Array.from(generated.values());
}
return {ref, finish};
}
function v14ValidateDomainTables() {
for (const [tag, snapshot] of Object.entries(V14_REVIEWED_DOMAINS)) {
if (!(V14_DOMAIN_TAGS.has(tag) || tag === "private-gateway-dns" || tag === "regional") || !v14Object(snapshot) ||
snapshot.behavior !== (tag === "cn" || tag === "regional" || tag === "apple@cn" ? "domain" : "classical") ||
typeof snapshot.payloadText !== "string" || !snapshot.payloadText)
v14Fail("无效内嵌分类器：" + tag);
for (const row of snapshot.payloadText.split("\n")) {
if (snapshot.behavior === "domain" ? !/^(?:\+\.)?[a-z0-9._-]+$/.test(row) :
!/^(?:DOMAIN|DOMAIN-SUFFIX),[^,\s]+$/.test(row) && !row.startsWith("DOMAIN-REGEX,"))
v14Fail("无效内嵌域名规则：" + tag);
}
}
const domain = /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
for (const service of [V14_SHARED_INFRA, ...V14_SERVICES, {name: "domestic", seeds: V14_DOMESTIC_SEEDS}]) {
for (const field of ["seeds", "exact"]) {
const values = service[field] === undefined && field === "exact" ? [] : service[field];
if (!Array.isArray(values)) v14Fail("域名表必须是数组：" + service.name + "." + field);
for (let i = 0; i < values.length; i++) {
if (!Object.prototype.hasOwnProperty.call(values, i) || typeof values[i] !== "string" ||
values[i].length > 253 || !domain.test(values[i]))
v14Fail("无效域名：" + service.name + "." + field + "[" + i + "]");
}
}
}
}
function v14NetworkModeBase(input) {
v14ValidateDomainTables();
if (!v14Object(input)) v14Fail("覆写入口需要配置对象。");
const config = v14Copy(input);
const upgradingFromV13 = v14Object(config["x-v13-generated"]);
const warnings = [];
if (config.proxies != null && !Array.isArray(config.proxies)) v14Fail("proxies 必须是数组。");
if (config["proxy-groups"] != null && !Array.isArray(config["proxy-groups"])) v14Fail("proxy-groups 必须是数组。");
const previous = ["x-v14-generated", "x-v13-generated", "x-v12-generated", "x-v11-generated", "x-v10-generated", "x-v91-generated", "x-v9-generated"];
const generatedGroups = new Set(), generatedProxies = new Set(), generatedSubRules = new Set();
for (const key of previous) {
const mark = config[key];
if (!v14Object(mark)) continue;
for (const name of (mark.groups || [])) generatedGroups.add(name);
for (const name of (mark.proxies || [])) generatedProxies.add(name);
for (const name of (mark.subRules || [])) generatedSubRules.add(name);
}
if (config["sub-rules"] != null && !v14Object(config["sub-rules"])) v14Fail("sub-rules 必须是对象。");
if (v14Object(config["sub-rules"])) {
const kept = {};
for (const [name, rules] of Object.entries(config["sub-rules"])) if (!generatedSubRules.has(name)) kept[name] = rules;
config["sub-rules"] = kept;
}
const rawProxies = Array.isArray(config.proxies) ? config.proxies : [];
const originalGroups = Array.isArray(config["proxy-groups"]) ? config["proxy-groups"] : [];
const providers = config["proxy-providers"] == null ? {} : config["proxy-providers"];
if (!v14Object(providers)) v14Fail("proxy-providers 必须是对象。");
const providerNames = Object.keys(providers);
const allNodes = [];
const nodeNames = new Set();
const infoRe = new RegExp(V14.infoPattern, "i");
for (const original of rawProxies) {
if (!v14Object(original) || typeof original.name !== "string" || !original.type) v14Fail("存在无效节点。");
if (generatedProxies.has(original.name) || original.type === "rematch") continue;
if (nodeNames.has(original.name) || V14_BUILTINS.has(original.name)) v14Fail("节点名称重复或保留：" + original.name);
const node = v14Copy(original);
if (upgradingFromV13 && v14Transport(node) && node["ip-version"] === "ipv4")
delete node["ip-version"]; // remove V13-injected preference; keep fresh subscriptions untouched
nodeNames.add(node.name);
allNodes.push(node);
}
const selectable = allNodes.filter(p => v14Transport(p) && !infoRe.test(p.name));
if (!selectable.length && !providerNames.length) v14Fail("没有可拨号的节点或代理 provider。");
config.proxies = allNodes;
const oldGroupMap = new Map();
for (const g of originalGroups) {
if (!v14Object(g) || typeof g.name !== "string" || !g.type) v14Fail("原配置存在无效代理组。");
if (g.name === "GLOBAL") continue;
if (generatedGroups.has(g.name) || /^@v(?:10[1-6]|11)-(?:node|provider|infra)/.test(g.name)) continue;
if (oldGroupMap.has(g.name) || nodeNames.has(g.name) || V14_BUILTINS.has(g.name)) v14Fail("原代理组重名或名称冲突：" + g.name);
oldGroupMap.set(g.name, v14Copy(g));
}
const retained = new Set();
function retain(ref, owner) {
if (ref === "GLOBAL") v14Fail(owner + " 不能引用全局模式入口 GLOBAL。");
if (!ref || V14_BUILTINS.has(ref) || nodeNames.has(ref)) return;
const g = oldGroupMap.get(ref);
if (!g) v14Fail(owner + " 引用了已删除或未知代理组：" + ref);
if (retained.has(ref)) return;
retained.add(ref);
for (const child of v14Strings(g.proxies, g.name + ".proxies")) retain(child, g.name);
if (g["empty-fallback"]) retain(g["empty-fallback"], g.name + ".empty-fallback");
if (!g["include-all"] && !g["include-all-providers"]) for (const source of v14Strings(g.use, g.name + ".use")) if (!providers[source]) v14Fail(g.name + " 引用未知 provider：" + source);
}
v14InboundGuard(config);
const legacyRuleProviders = v14KeepLegacy(config, retain, false); // explicit Geo references are migrated/checked below
for (const node of allNodes) retain(node["dialer-proxy"], "节点 " + node.name);
for (const [name, provider] of Object.entries(providers)) {
if (!v14Object(provider)) v14Fail("provider 无效：" + name);
if (nodeNames.has(name)) v14Fail("provider 与节点同名：" + name);
if (!["http", "file", "inline"].includes(provider.type)) v14Fail("不支持的 provider 类型：" + name);
if (provider.type === "http" && (typeof provider.url !== "string" || !/^https?:\/\//i.test(provider.url))) v14Fail("HTTP provider 缺少有效 URL：" + name);
if (provider.type === "file" && !provider.path) v14Fail("file provider 缺少 path：" + name);
if (provider.type === "inline" && (!Array.isArray(provider.payload) || !provider.payload.length)) v14Fail("inline provider 缺少 payload：" + name);
if (!provider.proxy || generatedGroups.has(provider.proxy) || generatedProxies.has(provider.proxy)) provider.proxy = "REJECT";
if (provider.type === "http" && provider.proxy === "REJECT")
warnings.push("provider " + name + " 的引导出口为 REJECT；需要首次下载时明确设置 provider.proxy，绝不静默直连。");
retain(provider.proxy, "provider " + name);
provider.override = Object.assign({}, v14Object(provider.override) ? provider.override : {});
if (upgradingFromV13 && provider.override["ip-version"] === "ipv4") delete provider.override["ip-version"];
retain(provider.override["dialer-proxy"], "provider override " + name);
provider["exclude-type"] = v14Unique(String(provider["exclude-type"] || "").split("|").filter(Boolean).concat(
["Direct", "Compatible", "Pass", "PassRule", "pass-rule", "Dns", "Rematch", "Reject", "RejectDrop", "reject-drop", "RejectNoDrop", "reject-no-drop"])).join("|");
v14ProviderGuard(provider, name, retain, warnings, upgradingFromV13);
if (provider.type === "http") {
if (!provider.interval) provider.interval = V14.providerInterval;
if (!provider.path) provider.path = "./providers/v12/" + v14Hash(name + "\n" + provider.url) + ".yaml";
}
provider["health-check"] = Object.assign({}, provider["health-check"] || {}, {
enable: true, url: V14.testUrl, interval: V14.testInterval,
});
}
const keptGroups = Array.from(retained, name => oldGroupMap.get(name));
for (const g of keptGroups) {
g.hidden = true;
}
const occupied = new Set([...V14_BUILTINS, ...nodeNames, ...providerNames, ...retained]);
const logicalGroups = V14_GROUP_ORDER;
const previousGroupNames = new Map();
for (const actual of generatedGroups) {
const logical = actual.replace(/ \[V(?:12|13|14)(?:-\d+)?\]$/, "");
if (logicalGroups.includes(logical) && !occupied.has(actual) && !previousGroupNames.has(logical))
previousGroupNames.set(logical, actual);
}
const groupNames = new Map();
function groupName(logical) {
if (groupNames.has(logical)) return groupNames.get(logical);
let name = previousGroupNames.get(logical) || logical, i = 0;
while (occupied.has(name)) name = logical + " [V14" + (++i > 1 ? "-" + i : "") + "]";
occupied.add(name); groupNames.set(logical, name); return name;
}
const groupOrder = logicalGroups.map(groupName);
const rawNodeNames = selectable.map(p => p.name);
const providerGroupFields = providerNames.length ? { use: providerNames.slice(), "exclude-filter": "(?i)^@v14-nontransport:|" + V14.infoPattern } : {};
const groups = [];
const publicOptions = providerNames.length ? ["REJECT", "DIRECT"] : ["DIRECT", "REJECT"];
groups.push({ name: groupName("高纯净度AI用"), type: "select", proxies: publicOptions.concat(rawNodeNames),
...providerGroupFields, "default-selected": "REJECT", "empty-fallback": "REJECT" });
groups.push({ name: groupName("自动选择"), type: "url-test", proxies: rawNodeNames.slice(), ...providerGroupFields,
url: V14.testUrl, interval: V14.testInterval, lazy: true, "empty-fallback": "REJECT" });
groups.push({name: groupName("高网速视频用"), type: "select", proxies: publicOptions.concat(rawNodeNames),
...providerGroupFields, "default-selected": "REJECT", "empty-fallback": "REJECT"});
const business = logicalGroups.filter(name => !["高纯净度AI用", "高网速视频用", "自动选择"].includes(name));
for (const logical of business) {
const preferred = V14_SELECTOR_DEFAULTS[logical];
const choices = [groupName("高纯净度AI用"), groupName("高网速视频用"), "DIRECT"];
if (providerNames.length && preferred === "DIRECT") choices.unshift("REJECT");
else choices.push("REJECT");
groups.push({ name: groupName(logical), type: "select", proxies: choices.concat(rawNodeNames), ...providerGroupFields,
"default-selected": preferred === "DIRECT" ? preferred : groupName(preferred), "empty-fallback": "REJECT" });
}
groups.sort((a, b) => groupOrder.indexOf(a.name) - groupOrder.indexOf(b.name));
config["proxy-groups"] = groups.concat(keptGroups);
config["proxy-providers"] = providers;
config["rule-providers"] = legacyRuleProviders;
const managedRules = v14RuleRegistry(config, groupName("高纯净度AI用"));
const ruleSet = (kind, tag) => managedRules.ref(kind, tag);
const embeddedNames = new Map();
function embeddedDomainSet(tag) {
if (embeddedNames.has(tag)) return embeddedNames.get(tag);
const snapshot = V14_REVIEWED_DOMAINS[tag];
if (!snapshot) v14Fail("缺少已审核内嵌分类器：" + tag);
const base = "v14-domains-" + tag.replace(/@/g, "_at_"), sets = config["rule-providers"];
let name = base, n = 1;
while (Object.prototype.hasOwnProperty.call(sets, name)) name = base + "-" + (++n);
sets[name] = {type: "inline", behavior: snapshot.behavior, payload: snapshot.payloadText.split("\n")};
embeddedNames.set(tag, name); return name;
}
function addDomainSet(tag, policy) {
if (V14_REVIEWED_DOMAINS[tag]) add("RULE-SET," + embeddedDomainSet(tag), policy);
add("RULE-SET," + ruleSet("domain", tag), policy);
}
const coreNames = new Map();
for (const [logical, payload] of Object.entries(V14_COMPANY_CORE)) {
const base = "v14-core-" + v14Hash(logical), sets = config["rule-providers"];
let name = base, n = 1;
while (Object.prototype.hasOwnProperty.call(sets, name)) name = base + "-" + (++n);
sets[name] = {type: "inline", behavior: "classical", payload: payload.slice()};
coreNames.set(logical, name);
}
const cdnGuardBase = "v14-cdn-shared-guard", cdnSets = config["rule-providers"];
let cdnGuardName = cdnGuardBase, cdnGuardIndex = 1;
while (Object.prototype.hasOwnProperty.call(cdnSets, cdnGuardName)) cdnGuardName = cdnGuardBase + "-" + (++cdnGuardIndex);
cdnSets[cdnGuardName] = {type:"inline", behavior:"classical", payload:V14_CDN_SHARED_GUARDS.slice()};
const rules = ["DOMAIN,v14-runtime-check.invalid,REJECT"], emitted = new Set();
function add(match, policy, noResolve) {
const suffix = noResolve ? ",no-resolve" : "", key = match + suffix;
if (emitted.has(key)) return;
emitted.add(key); rules.push(match + "," + policy + suffix);
if (policy !== "DIRECT" && policy !== "REJECT") rules.push(match + ",REJECT" + suffix);
}
const googleAvatarHost = "lh3.googleusercontent.com";
add("DOMAIN," + googleAvatarHost, groupName("谷歌服务"));
const tailscalePublicProvider = v14AddTailscaleRules(config, add);
for (const d of V14.privateNames) add("DOMAIN-SUFFIX," + d, "DIRECT");
for (const d of V14.manualDirect) add("DOMAIN-SUFFIX," + d, "DIRECT");
for (const d of V14.manualProxy) add("DOMAIN-SUFFIX," + d, groupName("高纯净度AI用"));
add("DST-PORT,853", "REJECT");
for (const match of V14_REVIEWED_DOMAINS["category-doh"].payloadText.split("\n")) add(match, "REJECT");
for (const d of V14_GOOGLE_PLAY_DELIVERY_SEEDS) add("DOMAIN-SUFFIX," + d, groupName("谷歌服务"));
for (const host of V14_OPENAI_VOICE_HOSTS) add("DOMAIN," + host, groupName("OpenAI 服务"));
for (const service of V14_SERVICES) for (const d of service.exact || []) add("DOMAIN," + d, groupName(service.name));
add("RULE-SET," + cdnGuardName, groupName("公共基础服务"));
for (const suffix of V14_UNIDENTIFIED_VOICE_SUFFIXES) add("DOMAIN-SUFFIX," + suffix, groupName("公共基础服务"));
function emitService(service) {
const policy = groupName(service.name);
for (const d of service.exact || []) add("DOMAIN," + d, policy);
for (const d of service.seeds) add("DOMAIN-SUFFIX," + d, policy);
if (coreNames.has(service.name)) add("RULE-SET," + coreNames.get(service.name), policy);
for (const tag of service.sets) addDomainSet(tag, policy);
}
for (const d of V14_GITHUB_SHARED) add("DOMAIN-SUFFIX," + d, groupName("微软国际"));
emitService(V14_SHARED_INFRA);
add("RULE-SET," + embeddedDomainSet("regional"), groupName("国内网站"));
for (const service of V14_SERVICES) emitService(service);
for (const ip of V14_OPENAI_VOICE_IPV4) add("IP-CIDR," + ip, groupName("OpenAI 服务"), true);
for (const ip of V14_TELEGRAM_CIDRS) add((ip.includes(":") ? "IP-CIDR6," : "IP-CIDR,") + ip, groupName("Telegram"), true);
for (const service of V14_SERVICES) for (const tag of service.ips || [])
add("RULE-SET," + ruleSet("ip", tag), groupName(service.name), true);
for (const ip of V14_TAILSCALE.tailnetNetworks.concat(V14_PRIVATE_IPS))
add((ip.includes(":") ? "IP-CIDR6," : "IP-CIDR,") + ip, "DIRECT", true);
addDomainSet("private", "DIRECT");
for (const host of V14.domesticStunDns)
if (!V14_SERVICES.some(s => s.seeds.some(d => host === d || host.endsWith("."+d))))
add("DOMAIN," + host, groupName("漏网之鱼"));
for (const network of ["TCP", "UDP"]) {
for (const port of V14.stunPorts) add("AND,((NETWORK," + network + "),(DST-PORT," + port + "),(NOT,((IN-TYPE,INNER))))", groupName("漏网之鱼"));
for (const host of V14.stunHostPatterns) add("AND,((NETWORK," + network + "),(DOMAIN-WILDCARD," + host + "),(NOT,((IN-TYPE,INNER))))", groupName("漏网之鱼"));
}
const directHosts = ["speed-api.codexradar.com"];
for (const host of directHosts) add("DOMAIN," + host, "DIRECT");
const domesticPolicy = groupName("国内网站");
for (const host of V14_RUSTDESK.proxyHosts) add("DOMAIN," + host, groupName("漏网之鱼"));
add("DOMAIN-SUFFIX," + V14_RUSTDESK.suffix, domesticPolicy);
for (const cidr of V14_RUSTDESK.serverIpv4s) add("IP-CIDR," + cidr, domesticPolicy, true);
v14AddWeChatRules(config, add, domesticPolicy);
for (const d of V14.eduDomains) add("DOMAIN-SUFFIX," + d, "DIRECT");
for (const d of V14_DOMESTIC_SEEDS) add("DOMAIN-SUFFIX," + d, domesticPolicy);
for (const tag of V14_DOMESTIC_SETS) addDomainSet(tag, domesticPolicy);
addDomainSet("cn", domesticPolicy);
add("DOMAIN-SUFFIX,cn", domesticPolicy);
add("AND,((NETWORK,UDP),(DST-PORT," + V14_SUNLOGIN_UDP_PORT + "),(RULE-SET," + ruleSet("ip", "cn") + ",no-resolve))", domesticPolicy);
add("AND,((NETWORK,UDP),(SRC-PORT,41641),(DST-PORT,1024-65535),(NOT,((IN-TYPE,INNER))),(DOMAIN-REGEX,^$),(RULE-SET," + ruleSet("ip", "cn") + ",no-resolve))", "DIRECT");
add("AND,((NETWORK,UDP),(NOT,((IN-TYPE,INNER))))", groupName("漏网之鱼"));
add("RULE-SET," + ruleSet("ip", "cn"), domesticPolicy, true);
add("MATCH", groupName("漏网之鱼")); config.rules = rules; config.mode = "rule";
const dnsPolicy = {};
dnsPolicy[googleAvatarHost] = v14DnsFor(groupName("谷歌服务"), "谷歌服务");
dnsPolicy["+." + V14_TAILSCALE.publicDomain] = V14.directDns.slice();
dnsPolicy["+." + V14_TAILSCALE.tailnetDomain] = ["system"];
for (const d of V14.privateNames) dnsPolicy["+." + d] = ["system"];
for (const d of V14.manualDirect) dnsPolicy["+." + d] = V14.directDns.slice();
for (const host of directHosts) dnsPolicy[host] = V14.directDns.slice();
for (const d of V14.manualProxy) dnsPolicy["+." + d] = v14DnsFor(groupName("高纯净度AI用"));
for (const host of V14.domesticStunDns)
if (!V14_SERVICES.some(s => s.seeds.some(d => host === d || host.endsWith("."+d))))
dnsPolicy[host] = v14DnsFor(groupName("漏网之鱼"));
for (const suffix of V14_UNIDENTIFIED_VOICE_SUFFIXES) dnsPolicy["." + suffix] = v14DnsFor(groupName("公共基础服务"));
for (const d of V14_GOOGLE_PLAY_DELIVERY_SEEDS) dnsPolicy["+." + d] = v14DnsFor(groupName("谷歌服务"));
for (const service of [V14_SHARED_INFRA].concat(V14_SERVICES)) {
const servers = v14DnsFor(groupName(service.name));
for (const d of service.exact || []) dnsPolicy[d] = servers;
for (const d of service.seeds) if (service.name !== V14_SHARED_INFRA.name || d !== "webpubsub.azure.com")
if (dnsPolicy["+." + d] === undefined) dnsPolicy["+." + d] = servers;
}
for (const d of V14_GITHUB_SHARED) dnsPolicy["+." + d] = v14DnsFor(groupName("微软国际"), "微软国际");
for (const d of ["+.cn.bing.com","+.cn.bing.net","+.cn.mm.bing.net","+.o365cn.com","+.21vbluecloud.com","+.21vbluecloud.net","+.21vbc.com","+.download.windowsupdate.com","+.dl.delivery.mp.microsoft.com","cn.windowssearch.com","bj1.api.bing.com","officecdn.microsoft.com","download.visualstudio.microsoft.com","ctldl.windowsupdate.com","b.c2r.ts.cdn.office.net","f.c2r.ts.cdn.office.net","vscode.download.prss.microsoft.com","software.download.prss.microsoft.com"]) dnsPolicy[d] = v14DnsFor(groupName("国内网站"), "国内网站");
dnsPolicy["api.openai.com"] = V14.apiRealDns.map(url => url + "#" + groupName("OpenAI 服务"));
dnsPolicy["rule-set:" + cdnGuardName] = v14DnsFor(groupName("公共基础服务"));
dnsPolicy["rule-set:" + embeddedDomainSet("regional")] = v14DnsFor(groupName("国内网站"), "国内网站");
for (const logical of ["OpenAI 服务", "Anthropic 服务", "公共基础服务", "谷歌服务", "微软国际"])
dnsPolicy["rule-set:" + coreNames.get(logical)] = v14DnsFor(groupName(logical));
for (const service of V14_SERVICES)
for (const tag of service.sets) {
if (V14_REVIEWED_DOMAINS[tag]) dnsPolicy["rule-set:" + embeddedDomainSet(tag)] = v14DnsFor(groupName(service.name));
dnsPolicy["rule-set:" + ruleSet("domain", tag)] = v14DnsFor(groupName(service.name));
}
let stunDNSSet = "v14-generic-stun-domain-guard", stunDNSIndex = 1;
while (config["rule-providers"][stunDNSSet]) stunDNSSet = "v14-generic-stun-domain-guard-" + (++stunDNSIndex);
config["rule-providers"][stunDNSSet] = {type:"inline", behavior:"classical", payload:V14.stunHostPatterns.map(d=>"DOMAIN-WILDCARD,"+d)};
dnsPolicy["rule-set:" + stunDNSSet] = v14DnsFor(groupName("漏网之鱼"));
dnsPolicy["rule-set:" + embeddedDomainSet("private-gateway-dns")] = V14.directDns.slice();
dnsPolicy["rule-set:" + embeddedDomainSet("private")] = v14DnsFor(groupName("漏网之鱼"));
dnsPolicy["rule-set:" + embeddedDomainSet("category-doh")] = v14DnsFor(groupName("漏网之鱼"));
const domesticDns = v14DnsFor(domesticPolicy, "国内网站");
for (const host of V14_RUSTDESK.proxyHosts)
if (!Object.prototype.hasOwnProperty.call(dnsPolicy, host)) dnsPolicy[host] = v14DnsFor(groupName("漏网之鱼"), "漏网之鱼");
for (const label of ["stun", "turn"]) {
dnsPolicy[label + "." + V14_RUSTDESK.suffix] = v14DnsFor(groupName("漏网之鱼"), "漏网之鱼");
dnsPolicy["+." + label + "." + V14_RUSTDESK.suffix] = v14DnsFor(groupName("漏网之鱼"), "漏网之鱼");
}
if (!Object.prototype.hasOwnProperty.call(dnsPolicy, "+." + V14_RUSTDESK.suffix))
dnsPolicy["+." + V14_RUSTDESK.suffix] = domesticDns.slice();
const wechatDns = v14IPv4LocalResolver(domesticDns);
for (const pattern of V14_WECHAT_PATTERNS)
if (!Object.prototype.hasOwnProperty.call(dnsPolicy, pattern)) dnsPolicy[pattern] = wechatDns;
const eduDns = typeof RW_OPENWRT_IPV4_ONLY === "undefined" ? ["system://"] : V14.directDns;
for (const d of V14.eduDomains)
if (!Object.prototype.hasOwnProperty.call(dnsPolicy, "+." + d)) dnsPolicy["+." + d] = eduDns.slice();
let domesticSeedsSet = "v14-domestic-protocol-seeds", domesticSetIndex = 1;
while (config["rule-providers"][domesticSeedsSet]) domesticSeedsSet = "v14-domestic-protocol-seeds-" + (++domesticSetIndex);
config["rule-providers"][domesticSeedsSet] = {type:"inline", behavior:"classical", payload:V14_DOMESTIC_SEEDS.concat(["cn"]).map(d=>"DOMAIN-SUFFIX,"+d)};
dnsPolicy["rule-set:" + domesticSeedsSet] = v14DnsFor(domesticPolicy);
for (const tag of V14_DOMESTIC_SETS.concat(["cn"])) {
if (V14_REVIEWED_DOMAINS[tag]) dnsPolicy["rule-set:" + embeddedDomainSet(tag)] = v14DnsFor(domesticPolicy);
dnsPolicy["rule-set:" + ruleSet("domain", tag)] = v14DnsFor(domesticPolicy);
}
const oldDns = v14Object(config.dns) ? config.dns : {};
config.dns = Object.assign({}, oldDns, {
enable: true, ipv6: true, "fake-ip-range6": oldDns["fake-ip-range6"] || "fdfe:dcba:9876::1/64", "enhanced-mode": "fake-ip", "fake-ip-range": "198.18.0.1/16",
"fake-ip-filter-mode": "blacklist",
"fake-ip-filter": V14.privateNames.concat(V14_TAILSCALE.tailnetDomain, V14.eduDomains).map(d => "+." + d).concat(["api.openai.com"], V14_WECHAT_PATTERNS, V14_RUSTDESK.realIpHosts), "use-hosts": true,
"use-system-hosts": true, "respect-rules": false, "prefer-h3": false,
"default-nameserver": V14.bootstrapDns.slice(), "proxy-server-nameserver": V14.nodeDns.slice(),
nameserver: v14DnsFor(groupName("漏网之鱼")), fallback: [], "nameserver-policy": dnsPolicy,
"direct-nameserver": V14.directDns.slice(), "direct-nameserver-follow-policy": true,
});
delete config.dns["fallback-filter"];
delete config.dns["proxy-server-nameserver-policy"];
if (config["x-v11-generated"] && config.dns.listen === "127.0.0.1:1053") delete config.dns.listen;
config.ipv6 = true;
config.profile = Object.assign({}, v14Object(config.profile) ? config.profile : {}, { "store-selected": true, "store-fake-ip": true });
const oldSniffer = v14Object(config.sniffer) ? config.sniffer : {};
config.sniffer = Object.assign({}, oldSniffer, { enable: true, "force-dns-mapping": true,
"parse-pure-ip": true, "override-destination": false,
"skip-domain": v14WeChatSnifferSkips(input, oldSniffer),
sniff: Object.assign({}, v14Object(oldSniffer.sniff) ? oldSniffer.sniff : {}, {
HTTP: { ports: [80, "8080-8880"], "override-destination": false },
TLS: { ports: [443, 8443] }, QUIC: { ports: [80, 443, 8443, 8000] },
}),
});
const ruleSources = managedRules.finish();
for (const key of ["tun", "allow-lan", "bind-address", "mixed-port", "external-controller", "secret", "authentication"]) {
if (JSON.stringify(config[key]) !== JSON.stringify(input[key]))
v14Fail("Android 平台字段不应由覆写改动：" + key);
}
const ipv6DeviceWarning = "V14.2 已开启核心双栈；请同时在 FlClash Android 开启 IPv6，确保 VpnService 接管 IPv6 路由。";
const priorMarker = input["x-v14-generated"];
if (input.ipv6 === false || (input.dns || {}).ipv6 === false ||
(v14Object(priorMarker) && priorMarker.version === V14.version &&
Array.isArray(priorMarker.validationWarnings) && priorMarker.validationWarnings.includes(ipv6DeviceWarning)))
warnings.push(ipv6DeviceWarning);
const allGroups = new Map(config["proxy-groups"].map(g => [g.name, g]));
if (allGroups.size !== config["proxy-groups"].length) v14Fail("代理组名称冲突。");
const known = new Set([...V14_BUILTINS, ...nodeNames, ...allGroups.keys()]);
for (const g of config["proxy-groups"]) {
for (const ref of (g.proxies || [])) if (!known.has(ref)) v14Fail("未知代理引用：" + g.name + " -> " + ref);
if (!g["include-all"] && !g["include-all-providers"]) for (const ref of v14Strings(g.use, g.name + ".use")) if (!providers[ref]) v14Fail("未知 provider 引用：" + g.name + " -> " + ref);
}
for (const logical of business) {
const g = allGroups.get(groupName(logical));
if (!g.proxies.includes(groupName("高纯净度AI用")) || !g.proxies.includes(groupName("高网速视频用")) ||
!g.proxies.includes("DIRECT") || !g.proxies.includes("REJECT"))
v14Fail("业务组缺少手动选项：" + logical);
for (const ref of rawNodeNames) if (!g.proxies.includes(ref)) v14Fail("业务组缺少节点：" + logical + " -> " + ref);
for (const ref of providerNames) if (!(g.use || []).includes(ref)) v14Fail("业务组缺少 provider：" + logical + " -> " + ref);
}
for (let i = 0; i < rules.length; i++) {
const r = rules[i];
const parts = r.split(",");
const target = parts[parts.length - 1] === "no-resolve" ? parts[parts.length - 2] : parts[parts.length - 1];
if (!known.has(target)) v14Fail("未知规则目标：" + r);
if (target !== "DIRECT" && target !== "REJECT" && rules[i + 1] !== r.replace("," + target + (r.endsWith(",no-resolve") ? ",no-resolve" : ""), ",REJECT" + (r.endsWith(",no-resolve") ? ",no-resolve" : ""))) {
v14Fail("UDP 防回落规则不相邻：" + r);
}
}
if (rules[rules.length - 2] !== "MATCH," + groupName("漏网之鱼") || rules[rules.length - 1] !== "MATCH,REJECT") v14Fail("末尾 UDP 防回落缺失。");
v14GraphCheck(config, warnings);
for (const key of previous) delete config[key];
config["x-v14-generated"] = { version: V14.version, revision: "domestic-selector-r1-20261010", routingRevision: "domestic-selector-r1-20261010", compatibilityRevision: "api-real-ip-r1-20261010", groups: groups.map(g => g.name), proxies: [],
wechatSniffRevision: "wechat-media-sniff-r1",
platform: "android",
ruleDataMode: "critical-inline-pinned-full-remote-no-local-geo",
ruleProviders: ruleSources.map(s => s.name), ruleSources, tailscalePublicProvider,
auditRepairRevision: "balanced-r1", domesticProtocolRevision: "domestic-protocol-r1",
embeddedDomainClassifiers: Array.from(embeddedNames, ([tag, provider]) => ({tag, provider, records: V14_REVIEWED_DOMAINS[tag].payloadText.split("\n").length})),
immutableCompanyCore: Array.from(coreNames, ([group, provider]) => ({group, provider, records: V14_COMPANY_CORE[group].length})),
ruleDownloadProxy: groupName("高纯净度AI用"), ruleInterval: V14.ruleInterval,
ruleReadiness: "not-observable-in-JS-check-core-providers",
dnsMode: "company-core-group-affine-dot-no-reuse-safe-default", udpMode: "company-first-unknown-public-udp-proxy-or-reject",
notes: "Dual-stack proxy dialing enabled; remote exit IP family remains node-controlled; domain-to-group DNS affinity; live connections and caches survive selection changes",
acceptedBoundaries: ["remote-node-to-destination-ip-family", "TUN and browser WebRTC enforcement outside JS", "per-flow DNS affinity"],
openIssues: ["device/browser DNS caches and application connection migration", "Windows/Android device TUN and IPv6 leak acceptance"],
validationWarnings: v14Unique(warnings),
releaseStatus: "offline-regression-tested-device-acceptance-pending" };
if (typeof console !== "undefined" && console.log) console.log("[V14 Android] " + selectable.length + " 个可用节点、" + providerNames.length + " 个 provider、" + business.length + " 个可选业务组；公司规则优先；未分类公网 UDP 跟随漏网之鱼，国内 TCP 由国内网站组选择，默认 DIRECT。");
if (typeof console !== "undefined" && console.log) console.log("[V14 Android] " + ruleSources.length + " 个远程分类按 24h 更新；首次无缓存须可用节点。检查规则已加载，不要把生成成功当成下载成功。");
if (typeof console !== "undefined" && console.log) for (const w of v14Unique(warnings)) console.log("[V14 检查范围] " + w);
v14NativeFallback(config, groupName("高纯净度AI用"),
[groupName("高纯净度AI用"), groupName("高网速视频用"), ...business.map(groupName)]);
return v14NetworkDefaults(config);
}
function v14NativeFallback(config, poolName, policies) {
delete config["routeweaver-failover"];
const groups = config["proxy-groups"];
const byName = new Map(groups.map(group => [group.name, group]));
const pool = byName.get(poolName), marker = config["x-v14-generated"];
const nodes = pool.proxies.filter(name => !V14_BUILTINS.has(name));
const providers = config["proxy-providers"];
const occupied = new Set([...V14_BUILTINS, ...byName.keys(), ...config.proxies.map(p => p.name), ...Object.keys(providers)]);
for (const provider of Object.values(providers))
for (const node of provider.payload || []) occupied.add(node.name);
function add(label, fields) {
let name = label, counter = 0;
while (occupied.has(name)) name = label + " [原生" + (++counter > 1 ? "-" + counter : "") + "]";
occupied.add(name);
const group = {name, ...fields, "empty-fallback": "REJECT"};
groups.push(group);
byName.set(name, group);
marker.groups.push(name);
return name;
}
function alias(label, target) {
return add(label, {type: "select", proxies: [target], hidden: true});
}
function globalMode(aliases) {
const choices = [poolName, policies[1], direct, reject, ...nodes.map(n => aliases?.get(n) || n)];
const root = {name: "GLOBAL", type: "select", hidden: true, "empty-fallback": "REJECT"};
groups.push(root);
marker.groups.push(root.name);
root.proxies = [add("全局模式", {type: "select", "default-selected": poolName,
proxies: choices, ...(pool.use?.length ? {use: pool.use} : {})})];
}
const reject = alias("拒绝 reject", "REJECT"), direct = alias("直连 direct", "DIRECT");
const manual = name => name === "REJECT" ? reject : name === "DIRECT" ? direct : name;
for (const name of policies) {
const group = byName.get(name);
group.proxies = group.proxies.map(manual);
group["default-selected"] = manual(group["default-selected"]);
}
if (pool.use && pool.use.length) {
globalMode();
for (const s of marker.ruleSources) {
if (s.proxy === marker.ruleDownloadProxy) delete s.proxy;
if (s.path === config["rule-providers"][s.name].path) delete s.path;
}
const warning = "本订阅由 proxy-providers 提供节点，沿用原分流，三档故障转移未启用。";
marker.validationWarnings.push(warning);
if (typeof console !== "undefined" && console.log) console.log("[V14] " + warning);
return;
}
function fallback(label, members) {
return add(label, {type: "fallback", proxies: members, hidden: true,
url: V14.testUrl + "#routeweaver-failover", interval: 15, timeout: 3000, lazy: true, "expected-status": 204});
}
function selector(label, first) {
return add(label, {type: "select", proxies: [first, ...nodes], "default-selected": first});
}
const logical = name => name.replace(/ \[(?:V14|原生)(?:-\d+)?\]$/, "");
function lane(prefix, root) {
const primary = add(logical(root) + " · 主节点", {type: "select", proxies: [reject, direct, ...nodes],
"default-selected": reject});
const third = selector(prefix + " 故障转移3", reject);
const skipSecond = alias("跳过 " + prefix + " 第2档", third);
const second = selector(prefix + " 故障转移2", skipSecond);
const skipFirst = fallback("跳过 " + prefix + " 第1档", [second, third]);
const first = selector(prefix + " 故障转移1", skipFirst);
const backups = [first, second, third];
const chain = fallback(prefix + " 主备出口", [primary, ...backups]);
Object.assign(byName.get(root), {proxies: [chain], "default-selected": chain, hidden: true});
return {root, primary, legacyPrimary: prefix + " 主节点", backups, chain, skips: [skipFirst, skipSecond]};
}
const lanes = [lane("AI", policies[0]), lane("视频", policies[1])];
for (const name of policies.slice(2)) {
const group = byName.get(name);
group.proxies = [reject, ...group.proxies.filter(member => member !== reject)];
}
const controls = lanes.flatMap(item => [item.primary, ...item.backups]);
const reserved = new Set([poolName, ...policies, ...controls, direct, reject,
...lanes.flatMap(l => [l.chain, l.legacyPrimary, ...l.skips]),
"使用AI主备", "使用视频主备", "主节点缺失 · 已选备用"].map(logical));
const nodeAliases = new Map();
for (const name of nodes) {
if (reserved.has(logical(name)) || / ↻(?: \[原生(?:-\d+)?\])?$/.test(name) || name.startsWith("手选节点 "))
nodeAliases.set(name, alias("手选节点 " + JSON.stringify(name), name));
}
if (nodeAliases.size) {
for (const name of [...policies.slice(2), ...controls]) {
const group = byName.get(name);
group.proxies = group.proxies.map(member => nodeAliases.get(member) || member);
}
}
globalMode(nodeAliases);
const rest = groups.filter(group => !controls.includes(group.name));
config["proxy-groups"] = [...lanes.map(l => byName.get(l.primary)),
...lanes.flatMap(l => l.backups.map(name => byName.get(name))), ...rest];
marker.dualFallback = {version: 2, direct, reject, lanes};
if (nodeAliases.size) marker.dualFallback.nodeAliases = Object.fromEntries(nodeAliases);
}

function v14PrepareNetworkInput(input) {
  const prepared = v14Copy(input), marker = prepared["x-v14-generated"];
  if (!v14Object(marker) || marker.version !== V14.version || !v14Object(prepared.sniffer)) return prepared;
  const owned = marker.networkRecovery;
  if (v14Object(owned) && owned.revision === "owned-exclusions-r1") {
    for (const pair of [["skip-domain", "addedDomains"], ["skip-dst-address", "addedDestinations"]]) {
      const remove = v14Strings(owned[pair[1]], "networkRecovery." + pair[1]);
      if (prepared.sniffer[pair[0]] != null)
        prepared.sniffer[pair[0]] = v14Strings(prepared.sniffer[pair[0]], "sniffer." + pair[0]).filter(value => !remove.includes(value));
    }
  } else if (["auto", "ipv4-local", "ipv4-only"].includes(marker.networkMode)) {
    const old = (marker.embeddedDomainClassifiers || []).find(row => row.tag === "private");
    if (old && /^v14-domains-private(?:-\d+)?$/.test(old.provider) && prepared.sniffer["skip-domain"] != null)
      prepared.sniffer["skip-domain"] = v14Strings(prepared.sniffer["skip-domain"], "sniffer.skip-domain").filter(value => value !== "rule-set:" + old.provider);
  }
  return prepared;
}

function v14RecoverNetworkDestination(config) {
  for (const protocol of ["HTTP", "TLS", "QUIC"])
    config.sniffer.sniff[protocol]["override-destination"] = true;
  const anchor = config.rules.indexOf("DOMAIN,v14-runtime-check.invalid,REJECT");
  if (anchor < 0) v14Fail("Missing compatibility rule anchor");
  const explicitIPs = config.rules.slice(0, anchor).flatMap(rule => {
    const match = /^IP-CIDR6?,([^,]+),DIRECT(?:,no-resolve)?$/.exec(rule);
    return match ? [match[1]] : [];
  });
  const destinations = v14Strings(config.sniffer["skip-dst-address"], "sniffer.skip-dst-address");
  const domains = v14Strings(config.sniffer["skip-domain"], "sniffer.skip-domain");
  const marker = config["x-v14-generated"];
  if (marker.tailscalePublicProvider) explicitIPs.push("rule-set:" + marker.tailscalePublicProvider);
  const privateSet = marker.embeddedDomainClassifiers.find(row => row.tag === "private");
  if (!privateSet || !config["rule-providers"][privateSet.provider]) v14Fail("Missing inline private domain classifier");
  const extraDomains = V14.privateNames.concat(V14_TAILSCALE.tailnetDomain).map(name => "+." + name)
    .concat("rule-set:" + privateSet.provider);
  config.sniffer["skip-dst-address"] = v14Unique(destinations.concat(explicitIPs));
  config.sniffer["skip-domain"] = v14Unique(domains.concat(extraDomains));
  marker.networkRecovery = {revision: "owned-exclusions-r1",
    addedDomains: extraDomains.filter(value => !domains.includes(value)),
    addedDestinations: explicitIPs.filter(value => !destinations.includes(value))};
  return config;
}

function v14IPv4LocalResolver(value) {
  if (Array.isArray(value)) return value.map(v14IPv4LocalResolver);
  if (typeof value !== "string" || value === "system" || /^dhcp:\/\//.test(value)) return value;
  const at = value.indexOf("#");
  const address = at < 0 ? value : value.slice(0, at);
  const params = at < 0 ? [] : value.slice(at + 1).split("&");
  const kept = params.filter(p => p && !/^(disable-ipv6|disable-qtype-64|disable-qtype-65)(=|$)/.test(p));
  return address + "#" + kept.concat(["disable-ipv6=true", "disable-qtype-64=true", "disable-qtype-65=true"]).join("&");
}
function v14IPv4LocalMain(input) {
  const prepared = v14PrepareNetworkInput(input);
  if (v14Object(prepared.dns)) prepared.dns.ipv6 = true;
  const config = v14NetworkModeBase(prepared);
  config.ipv6 = true;
  delete config["routeweaver-local-family"];
  config.dns.ipv6 = false;
  delete config.dns["fake-ip-range6"];
  if (Array.isArray(config.dns["fake-ip-filter"]))
    config.dns["fake-ip-filter"] = config.dns["fake-ip-filter"].filter(value => value !== "api.openai.com");
  if (v14Object(config.dns["nameserver-policy"])) delete config.dns["nameserver-policy"]["api.openai.com"];
  for (const key of ["nameserver", "fallback", "direct-nameserver"])
    if (config.dns[key] != null) config.dns[key] = v14IPv4LocalResolver(config.dns[key]);
  for (const key of Object.keys(config.dns["nameserver-policy"] || {}))
    config.dns["nameserver-policy"][key] = v14IPv4LocalResolver(config.dns["nameserver-policy"][key]);
  if (!v14Object(config.tun)) config.tun = {};
  if (Array.isArray(config.tun["route-exclude-address"])) {
    const kept = config.tun["route-exclude-address"].filter(prefix => !prefix.includes(":"));
    if (kept.length) config.tun["route-exclude-address"] = kept;
    else delete config.tun["route-exclude-address"];
  }
  config.tun["inet6-address"] = ["fdfe:dcba:9876::1/126"];
  config.tun["route-address"] = ["0.0.0.0/0", "::/0"];
  v14RecoverNetworkDestination(config);
  const marker = config["x-v14-generated"];
  marker.networkMode = "ipv4-local";
  marker.networkCompatibilityRepair = "http-recovery-r1";
  marker.localIPv6Fallback = "IPv4-business-resolution-and-HTTP-TLS-QUIC-hostname-recovery; original-egress-policy-preserved";
  marker.validationWarnings = marker.validationWarnings.concat([
    "IPv4-local 是手动网络模式，不探测物理出口。保持应用核心 IPv6、完整 TUN 接管和严格路由；业务 DNS 过滤 AAAA/SVCB/HTTPS，节点引导 DNS 保留双栈。",
    "HTTP/TLS/QUIC 可读域名允许重新解析 IPv4；无域名的 IPv6 字面量继续按原组处理，DIRECT 仍需本地 IPv6，代理目标仍需节点 IPv6。应用私有 DNS/缓存和显式 hosts 不保证回退。"
  ]);
  return config;
}


function rw4BaseMain(input, profileName) { return v14IPv4LocalMain(input, profileName); }

const RW4_ACCEPT_SERIALIZED = false;
const ROUTEWEAVER_IPV4_ONLY_REVISION = "ipv4-only-r1";
const RW4_FORCE_FAMILY = '.["ip-version"] = "ipv4"';

function rw4Resolver(value) {
  if (Array.isArray(value)) return value.map(rw4Resolver);
  if (typeof value !== "string" || value === "system" || /^dhcp:\/\//.test(value)) return value;
  const at = value.indexOf("#"), address = at < 0 ? value : value.slice(0, at);
  const params = at < 0 ? [] : value.slice(at + 1).split("&");
  const kept = params.filter(p => p && !/^(disable-ipv4|disable-ipv6|disable-qtype-(1|28|64|65))(=|$)/.test(p));
  return address + "#" + kept.concat(["disable-ipv6=true", "disable-qtype-64=true", "disable-qtype-65=true"]).join("&");
}

function rw4IPv6(value) { return typeof value === "string" && value.includes(":"); }

function rw4ValidLanDNS(value) {
  if (typeof value !== "string") return false;
  const match = /^(?:udp:\/\/|tcp:\/\/)?((?:\d{1,3}\.){3}\d{1,3})(?::(\d{1,5}))?$/.exec(value);
  if (!match || match[1].split(".").some(octet => !/^(?:0|[1-9]\d{0,2})$/.test(octet) || Number(octet) > 255)) return false;
  return match[2] === undefined || (Number(match[2]) >= 1 && Number(match[2]) <= 65535);
}

function v14OpenWrtPolicy(input, profileName) {
  if (RW4_ACCEPT_SERIALIZED && typeof input === "string") {
    try { input = JSON.parse(input); } catch (_) { v14Fail("Clash Mi JSON 输入无效。"); }
  }
  if (!v14Object(input)) v14Fail("覆写输入必须是配置对象。");
  const prepared = v14Copy(input);
  const previous = v14Object(prepared["x-v14-generated"]) ? prepared["x-v14-generated"] : {};
  if (v14Object(previous.ipv4OnlyBlockedHosts) && Object.keys(previous.ipv4OnlyBlockedHosts).length) {
    prepared.hosts = v14Object(prepared.hosts) ? prepared.hosts : {};
    for (const [name, value] of Object.entries(previous.ipv4OnlyBlockedHosts))
      if (!Object.prototype.hasOwnProperty.call(prepared.hosts, name)) prepared.hosts[name] = v14Copy(value);
  }
  prepared["x-routeweaver"] = Object.assign({}, v14Object(prepared["x-routeweaver"]) ? prepared["x-routeweaver"] : {}, {"network-mode":"ipv4-local"});
  for (const provider of Object.values(prepared["proxy-providers"] || {})) {
    if (v14Object(provider) && v14Object(provider.override) && Array.isArray(provider.override["override-expr"]))
      provider.override["override-expr"] = provider.override["override-expr"].filter(expr => expr !== RW4_FORCE_FAMILY);
  }
  const config = rw4BaseMain(prepared, profileName);
  config.ipv6 = false;
  delete config["routeweaver-local-family"];
  config.dns.ipv6 = false;
  delete config.dns["fake-ip-range6"];
  config.dns["use-system-hosts"] = false;
  for (const node of config.proxies || []) node["ip-version"] = "ipv4";
  for (const provider of Object.values(config["proxy-providers"] || {})) {
    for (const node of provider.payload || []) node["ip-version"] = "ipv4";
    provider.override["ip-version"] = "ipv4";
    const exprs = (provider.override["override-expr"] || []).filter(expr => expr !== RW4_FORCE_FAMILY);
    provider.override["override-expr"] = exprs.concat(RW4_FORCE_FAMILY);
  }
  for (const key of ["nameserver", "fallback", "direct-nameserver", "default-nameserver", "proxy-server-nameserver"])
    if (config.dns[key] != null) config.dns[key] = rw4Resolver(config.dns[key]);
  for (const key of Object.keys(config.dns["nameserver-policy"] || {}))
    config.dns["nameserver-policy"][key] = rw4Resolver(config.dns["nameserver-policy"][key]);

  const hostRejects = [], blockedHosts = new Set(), blockedMappings = {};
  const hostSource = v14Copy(config.hosts || {});
  for (const [name, value] of Object.entries(config.hosts || {})) {
    const values = Array.isArray(value) ? value : [value];
    if (!values.some(rw4IPv6)) continue;
    const kept = values.filter(value => !rw4IPv6(value));
    if (kept.length) config.hosts[name] = Array.isArray(value) ? kept : kept[0];
    else {
      blockedHosts.add(name);
    }
  }
  let changed = true;
  while (changed) {
    changed = false;
    for (const [name, value] of Object.entries(hostSource))
      if (!blockedHosts.has(name) && typeof value === "string" && blockedHosts.has(value)) { blockedHosts.add(name); changed = true; }
  }
  for (const name of blockedHosts) {
    blockedMappings[name] = hostSource[name];
    delete config.hosts[name];
    const kind = name.startsWith("+.") ? "DOMAIN-SUFFIX" : name.includes("*") ? "DOMAIN-WILDCARD" : "DOMAIN";
    hostRejects.push(kind + "," + (kind === "DOMAIN-SUFFIX" ? name.slice(2) : name) + ",REJECT");
  }
  const guard = "IP-CIDR6,::/0,REJECT,no-resolve";
  const original = config.rules.filter(rule => rule !== guard && !hostRejects.includes(rule));
  const first = original[0] && /^IP-CIDR,[^,]+,DIRECT,no-resolve$/.test(original[0]) ? [original.shift()] : [];
  config.rules = first.concat(guard, hostRejects, original);
  delete config.tun["inet6-address"];
  delete config.tun["inet6-route-address"];
  if (Array.isArray(config.tun["route-exclude-address"])) {
    const kept = config.tun["route-exclude-address"].filter(prefix => !prefix.includes(":"));
    if (kept.length) config.tun["route-exclude-address"] = kept;
    else delete config.tun["route-exclude-address"];
  }
  config.tun["route-address"] = ["0.0.0.0/0", "::/0"];

  const marker = config["x-v14-generated"];
  marker.networkMode = "ipv4-only";
  marker.ipv4OnlyRevision = ROUTEWEAVER_IPV4_ONLY_REVISION;
  marker.ipv4OnlyBlockedHosts = blockedMappings;
  marker.nodeAddressFamilyDefault = "ipv4-forced-including-explicit-and-refreshed-provider-nodes";
  marker.localIPv6Fallback = "disabled; IPv6-only endpoints fail; no node switching or DIRECT fallback";
  marker.notes = "IPv4-only local egress; proxy onward family remains server-controlled; existing routing and DNS group affinity retained";
  delete marker.automaticNetworkRevision;
  delete marker.automaticNetworkCapability;
  marker.validationWarnings = marker.validationWarnings.filter(text => !/IPv4-local|auto-local-family|自动物理|代理目标仍需节点 IPv6|V14.2 已开启核心双栈/.test(text)).concat([
    "独立纯 IPv4 版：本机直连与到节点连接限定 IPv4；不控制代理服务器后续出口。IPv6-only 节点/目标会失败。",
    "App 后置合并必须保留 ipv6=false、dns.ipv6=false 和节点 IPv4；TUN/VPN 外的 IPv6 由 App/操作系统阻止，系统代理不能接管所有流量。",
    "局域网 system/DHCP DNS 保留原语义；严格纯 IPv4 使用时，系统 DNS 服务器与物理网卡也须禁用 IPv6，或通过 x-routeweaver.ipv4-lan-dns 显式提供 IPv4 DNS。"
  ]);
  const lanDNS = prepared["x-routeweaver"]["ipv4-lan-dns"];
  if (lanDNS != null) {
    if (!Array.isArray(lanDNS) || !lanDNS.length || lanDNS.some(s => !rw4ValidLanDNS(s)))
      v14Fail("ipv4-lan-dns 必须是非空的 IPv4 DNS 地址数组。");
    for (const [key, values] of Object.entries(config.dns["nameserver-policy"]))
      if (key !== "+." + V14_TAILSCALE.tailnetDomain && Array.isArray(values) && values.includes("system"))
        config.dns["nameserver-policy"][key] = rw4Resolver(lanDNS);
  }
  return config;
}

const RW_OPENWRT_DEVICE_FIELDS = [
"tun", "iptables", "ebpf", "auto-redir", "interface-name", "routing-mark",
"port", "socks-port", "mixed-port", "redir-port", "tproxy-port", "listeners", "tunnels",
"allow-lan", "bind-address", "lan-allowed-ips", "lan-disallowed-ips", "skip-auth-prefixes",
"external-controller", "external-controller-tls", "external-controller-unix", "external-controller-pipe",
"external-controller-cors", "external-ui", "external-ui-name", "external-ui-url", "secret",
];
function main(input, profileName) {
if (!v14Object(input)) v14Fail("OpenWrt 覆写需要配置对象。");
const prepared = v14Copy(input);
const options = v14Object(prepared["x-routeweaver"]) ? prepared["x-routeweaver"] : {};
delete prepared["x-routeweaver-qq-media-direct"];
delete options["qq-media-direct-source"];
for (const key of RW_OPENWRT_DEVICE_FIELDS) delete prepared[key];
if (!RW_OPENWRT_IPV4_ONLY) {
const prior = prepared["x-v14-generated"];
const mode = options["network-mode"] || (prior?.platform === "openwrt" && prior.networkMode) || "ipv4-local";
if (mode !== "ipv4-local" && mode !== "dual-stack") v14Fail("OpenWrt 主版支持 ipv4-local 和 dual-stack。");
prepared["x-routeweaver"] = {...options, "network-mode": mode};
}
const config = v14OpenWrtPolicy(prepared, profileName);
indexDashboard(config);
for (const key of RW_OPENWRT_DEVICE_FIELDS) delete config[key];
delete config.dns.listen;
delete config.dns["x-clash-ssid-nameservers"];
config["find-process-mode"] = "off";
config.rules = config.rules.filter(rule => !/(?:^|[(,])PROCESS-(?:NAME|PATH)(?:-REGEX|-WILDCARD)?,/.test(rule));
if (Object.hasOwn(options,"derp-ipv4")) {
const ip=options["derp-ipv4"];
if(typeof ip!=="string"||ip.split(".").length!==4||ip.split(".").some(n=>String(+n)!==n||!(+n>=0&&+n<=255)))v14Fail("Invalid private DERP IPv4.");
config.rules.splice(6,0,`AND,((NETWORK,TCP),(DST-PORT,34443),(IP-CIDR,${ip}/32,no-resolve)),DIRECT`);
}
const privateNames = V14.privateNames.concat(V14_TAILSCALE.tailnetDomain, [
"10.in-addr.arpa", "168.192.in-addr.arpa", "254.169.in-addr.arpa",
...Array.from({length: 16}, (_, i) => (i + 16) + ".172.in-addr.arpa"),
"c.f.ip6.arpa", "d.f.ip6.arpa", "8.e.f.ip6.arpa", "9.e.f.ip6.arpa", "a.e.f.ip6.arpa", "b.e.f.ip6.arpa",
]);
const localPatterns = ["*", ...privateNames.map(name => "+." + name)];
const localAnswer = ["rcode://name_error"];
const policy = Object.fromEntries(localPatterns.map(pattern => [pattern, localAnswer]));
for (const [pattern, servers] of Object.entries(config.dns["nameserver-policy"])) {
if (Object.hasOwn(policy, pattern)) continue;
policy[pattern] = servers.filter(server => !/^system(?::\/\/)?(?:#|$)/.test(server));
}
config.dns["nameserver-policy"] = policy;
config.dns["fake-ip-filter"] = v14Unique(config.dns["fake-ip-filter"].concat(localPatterns));
config.dns["proxy-server-nameserver"] = config.dns["proxy-server-nameserver"].map(server =>
server.replace(/#DIRECT(&|$)/, (_, suffix) => suffix ? "#" : ""));
config["x-routeweaver-native-direct"] = v14Copy(RW_OPENWRT_NATIVE_DIRECT);
const marker = config["x-v14-generated"];
marker.platform = "openwrt";
marker.platformRevision = "openwrt-r1";
marker.openIssues = ["OpenWrt LAN/WAN separation and core-independent firewall on the router"];
marker.validationWarnings = [
"由 OpenClash 设置监听、规则模式和透明接管。dnsmasq 保留局域网名称解析及本地 AAAA。",
"路由器 WAN 的地址族和独立断网保护由 OpenWrt 防火墙管理。",
];
return config;
}
function indexDashboard(config) {
const groups = config["proxy-groups"], ids = config["x-v14-generated"].groups;
const root = groups[groups.length - 2], target = root.proxies[0];
let name = "全局入口";
while (ids.includes(name) || config.proxies.some(p => p.name === name) ||
Object.values(config["proxy-providers"]).some(p => p.payload?.some(n => n.name === name))) name += " ·";
groups.splice(-2, 0, {name, type: "select", hidden: true, proxies: [target], "empty-fallback": "REJECT"});
ids.splice(-2, 0, name);
root["default-selected"] = target;
root.proxies = [name, ...groups.filter(g => !g.hidden).map(g => g.name)];
}
