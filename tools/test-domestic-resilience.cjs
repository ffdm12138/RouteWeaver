'use strict';
// Independent route/DNS observations, including unavailable remote providers.
// Native traffic and device acceptance are recorded separately.
const fs = require('node:fs'), path = require('node:path'), os = require('node:os'), vm = require('node:vm');
const crypto = require('node:crypto'), assert = require('node:assert/strict');
const { Worker, isMainThread, parentPort, workerData } = require('node:worker_threads');
const root = path.resolve(__dirname, '..'), releaseRoot = path.join(root, 'releases/v14.3');
const f = require(path.join(releaseRoot, 'tests/current-fixture.cjs'));
const { indexDNS } = require(path.join(releaseRoot, 'tests/domain-index.cjs'));
const { driveExactHosts, eduHost, mediaHost, rustdeskHost, rustdeskProxyHost, rustdeskDomesticHost } = require(path.join(releaseRoot, 'tests/domestic-contract.cjs'));
const read = file => JSON.parse(fs.readFileSync(path.join(root, file), 'utf8'));
const hash = file => crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
const release = read('CURRENT_RELEASE.json');
const mediaDomains = read('releases/v14.3/data/rules/wechat-media.json');
const rustdesk = read('releases/v14.3/data/rules/rustdesk.json');
const sunlogin = read('releases/v14.3/data/rules/sunlogin.json');
const eduDomains = ['edu.cn', 'ac.cn'];
const directDnsUrls = ['https://223.5.5.5/dns-query#DIRECT', 'https://223.6.6.6/dns-query#DIRECT', 'https://doh.pub/dns-query#DIRECT'];
const proxyDnsHosts = ['https://94.140.14.140/dns-query', 'https://185.222.222.222/dns-query', 'https://101.101.101.101/dns-query', 'https://8.8.8.8/dns-query', 'https://9.9.9.9/dns-query'];
const domesticGroupDnsHosts = ['https://dns.alidns.com/dns-query', 'https://doh.pub/dns-query'];
const eduBypassIpv6 = ['2001:250::/32', '2001:da8::/32', '2001:cc0::/32'];
const priorityGroups = ['高纯净度AI用', '高网速视频用', '公共基础服务', '谷歌服务', '微软国际',
  'Steam', '苹果服务', 'Google Drive', '哔哩国际', '国内网站'];
const remainingGroups = ['自动选择', '漏网之鱼', 'OpenAI 服务', 'Anthropic 服务', 'YouTube',
  'Epic Games', 'Telegram', 'TikTok', 'Twitter', 'Discord', 'OpenRouter', 'Perplexity', 'Hugging Face',
  'xAI', 'Netflix', 'Disney+', 'Spotify', 'Meta 服务'];
const mediaProcessNames = {
  windows: ['Weixin.exe', 'WeChat.exe', 'QQ.exe', 'TIM.exe'],
  clashVerge: ['Weixin.exe', 'WeChat.exe', 'QQ.exe', 'TIM.exe'],
  android: ['com.tencent.mm', 'com.tencent.mobileqq', 'com.tencent.tim'],
  macosFlClash: ['WeChat', 'QQ'],
};
const rustdeskProcessNames = {
  windows: rustdesk.desktopProcesses.windows,
  clashVerge: rustdesk.desktopProcesses.clashVerge,
  android: rustdesk.desktopProcesses.android,
  macosFlClash: rustdesk.desktopProcesses.macosFlClash,
};
const sunloginProcessNames = sunlogin.processes;
const review = read('releases/v14.3/data/rules/domestic-resilience.json');
const newDomain = '19212021.xyz';
assert.ok(review.authorizedSuffixes.includes(newDomain));
const authorizedHosts = new Set([...review.authorizedSuffixes, ...review.authorizedInlineSuffixes]
  .flatMap(h => [h, 'edge.' + h, 'nested.edge.' + h]));
const manualLabels = new Map([['DIRECT', '直连 direct'], ['REJECT', '拒绝 reject']]);
const businessDefaults = {
  DIRECT: ['国内网站', 'Steam', 'Epic Games', '苹果服务', '哔哩国际'],
  '高网速视频用': ['YouTube', 'Google Drive', '微软国际', 'Telegram', 'TikTok', 'Twitter', 'Discord', 'Netflix', 'Disney+', 'Spotify'],
  '高纯净度AI用': ['公共基础服务', '漏网之鱼', 'OpenAI 服务', 'Anthropic 服务', '谷歌服务',
    'OpenRouter', 'Perplexity', 'Hugging Face', 'xAI', 'Meta 服务'],
};
const driveRoutes = {
  'Google Drive': ['drive.google.com', 'sync.drive.google.com', 'googledrive.com', ...driveExactHosts],
  '谷歌服务': ['accounts.google.com', 'docs.google.com', 'www.googleapis.com', 'lh3.googleusercontent.com',
    'edge.drivefrontend-pa.googleapis.com'],
};
const locks = [...read('releases/v14.3/data/rule-sources.lock.json').sources,
  ...read('releases/v14.3/validation/inputs/v14.2-baseline/data/rule-sources.lock.json').sources];
const rawRows = file => fs.readFileSync(file, 'utf8').split(/\r?\n/).map(s => s.trim()).filter(s => s && !s.startsWith('#'));
const loaded = new Map();
function remoteRows(url) {
  if (loaded.has(url)) return loaded.get(url);
  let source = locks.find(s => s.url === url);
  assert.ok(source, 'Unbound source URL');
  let file = path.join(releaseRoot, source.classifier.file);
  if (!fs.existsSync(file)) file = path.join(releaseRoot, 'validation/inputs/v14.2-baseline', source.classifier.file);
  assert.equal(hash(file), source.classifier.sha256);
  const rows = rawRows(file).map(s => s.includes(',') ? s : source.behavior === 'domain'
    ? (s.startsWith('+.') ? 'DOMAIN-SUFFIX,' + s.slice(2) : 'DOMAIN,' + s) : 'IP-CIDR,' + s);
  loaded.set(url, rows);
  return rows;
}
const observed = ['api.amemv.com', 'v5.douyinvod.com', 'p3.douyinpic.com', 'v3.douyinstatic.com',
  'video.idouyinvod.com', 'szextshort.weixin.qq.com', 'wxapp.tc.qq.com', 'mmbiz.qpic.cn',
  'multimedia.nt.qq.com.cn', 'i.gtimg.cn', 'images.qqshow.gtimg.com', 'file.daihuo.qq.com',
  'qchannelvideo.photo.qq.com', 'wxamedia.com',
  'servicewechat.com', 'apd-pcdnwxlogin.teg.tencent-cloud.net',
  'lf-dy-sourcecdn-tos.bytegecko.com', ...review.exactHosts];
const sourceProbes = review.sourceIds.flatMap(id => {
  const source = locks.find(s => s.id === id);
  return remoteRows(source.url).flatMap(row => {
    const [kind, domain] = f.split(row);
    assert.equal(kind, 'DOMAIN-SUFFIX');
    return [domain, 'media.' + domain];
  });
});
const hosts = [...new Set([...authorizedHosts, ...observed, ...sourceProbes, ...review.suffixes.concat(mediaDomains, eduDomains, ['mirrors.tuna.tsinghua.edu.cn', 'www.ucas.ac.cn']).flatMap(h => [h, 'media.' + h])])];
const hostsMeta = hosts.map(host => {
  const edu = eduHost(host);
  const media = mediaHost(host);
  const group = edu ? 'DIRECT' : '国内网站';
  return {
    host,
    group,
    dnsDefault: edu ? ['system'] : [group],
    dnsSr: edu ? ['DIRECT'] : [group],
  };
});
const sameStrArr = (a, b) => a.length === b.length && a.every((v, i) => v === b[i]);

function runEntries(entriesSlice) {
const sources = {}, failures = [], counts = {}, sizes = [];
let checks = 0;
function check(name, body) {
  checks++;
  try { body(); } catch (e) { failures.push({name, error: String(e.message).slice(0, 500)}); }
}
for (const entry of entriesSlice) {
  const file = path.join(root, entry.file), source = fs.readFileSync(file, 'utf8');
  sources[entry.file] = hash(file);
  let config, rules, providers, groups, platform = entry.client;
  if (entry.file.endsWith('.js')) {
    const input = {proxies: [{name: 'Synthetic', type: 'socks5', server: '127.0.0.1', port: 1080, udp: true}],
      'x-routeweaver': {'network-mode': entry.mode === 'ipv4-only' ? 'ipv4-local' : entry.mode}};
    const ctx = vm.createContext({input, console: {log() {}}});
    config = structuredClone(vm.runInContext(source + '\nmain(input)', ctx, {timeout: 5000}));
    check(entry.client + ':' + entry.mode + ':media-sniffer-upgrade', () => {
      const userSkips = ['+.keep.example.net', 'mmbiz.qpic.cn'];
      const previous = structuredClone(config);
      delete previous['x-v14-generated'].wechatSniffRevision;
      previous.sniffer['skip-domain'].push(...mediaDomains.map(h => '+.' + h), ...userSkips);
      ctx.input = previous;
      const upgraded = vm.runInContext('main(input)', ctx, {timeout: 5000});
      for (const pattern of mediaDomains.map(h => '+.' + h)) assert.ok(!upgraded.sniffer['skip-domain'].includes(pattern));
      for (const pattern of userSkips) assert.ok(upgraded.sniffer['skip-domain'].includes(pattern));
      for (const pattern of sunlogin.snifferSkipDomains) assert.ok(upgraded.sniffer['skip-domain'].includes(pattern));
    });
    rules = config.rules;
    groups = new Map(config['proxy-groups'].map(group => [group.name, group]));
    providers = Object.entries(config['rule-providers']).map(([name, p]) => ({name, remote: p.type !== 'inline',
      rows: p.type === 'inline' ? p.behavior === 'domain' ? p.payload.map(s => s.startsWith('+.')
        ? 'DOMAIN-SUFFIX,' + s.slice(2) : 'DOMAIN,' + s) : p.payload : remoteRows(p.url)}));
    sizes.push({client: entry.client, mode: entry.mode, scriptBytes: Buffer.byteLength(source), configBytes: Buffer.byteLength(JSON.stringify(config))});
  } else {
    platform = 'shadowrocket';
    const section = name => source.split('[' + name + ']')[1].split(/\r?\n\[/)[0].split(/\r?\n/).map(s => s.trim()).filter(s => s && !s.startsWith('#'));
    const pairs = rows => rows.map(s => { const i = s.indexOf('='); return [s.slice(0, i).trim(), s.slice(i + 1).trim()]; });
    config = {general: Object.fromEntries(pairs(section('General'))), hosts: pairs(section('Host'))};
    rules = section('Rule');
    groups = new Map(pairs(section('Proxy Group')).map(([name, fields]) => [name, f.split(fields)]));
    providers = [...new Set(rules.filter(r => r.startsWith('RULE-SET,')).map(r => f.split(r)[1]))]
      .map(url => ({name: url, remote: true, rows: remoteRows(url)}));
  }
  check(entry.client + ':' + entry.mode + ':selector-defaults', () => {
    for (const [preferred, names] of Object.entries({...businessDefaults, REJECT: ['高纯净度AI用', '高网速视频用']})) {
      for (const name of names) {
        const group = groups.get(name);
        const selected = manualLabels.get(preferred) || preferred;
        if (platform === 'shadowrocket') {
          assert.ok(group.includes('policy-select-name=' + selected) && group.includes(selected), name);
          const publicGroup = preferred === 'REJECT';
          const options = publicGroup ? ['直连 direct'] : ['高纯净度AI用', '高网速视频用', '直连 direct'];
          if (preferred === 'DIRECT' || publicGroup) options.unshift('拒绝 reject');
          else options.push('拒绝 reject');
          assert.deepEqual(group.slice(1, 1 + options.length), options, name);
        } else if (preferred === 'REJECT') {
          const lane = config['x-v14-generated'].dualFallback.lanes.find(l => l.root === name);
          const card = groups.get(lane.primary);
          assert.ok(group.hidden && !card.hidden, name);
          assert.deepEqual(group.proxies, [lane.chain], name);
          assert.equal(group['default-selected'], lane.chain, name);
          assert.equal(card['default-selected'], selected, name);
          assert.equal(card['empty-fallback'], 'REJECT', name);
          assert.deepEqual(card.proxies, ['拒绝 reject', '直连 direct', 'Synthetic'], name);
        } else {
          assert.equal(group['default-selected'], selected, name);
          assert.equal(group['empty-fallback'], 'REJECT', name);
          assert.deepEqual(group.proxies, ['拒绝 reject', '高纯净度AI用', '高网速视频用', '直连 direct', 'Synthetic'], name);
        }
      }
    }
  });
  check(entry.client + ':' + entry.mode + ':group-display-order', () => {
    const visible = Array.from(groups).filter(([, group]) => platform === 'shadowrocket'
      ? !group.includes('hidden=1') : !group.hidden).map(([name]) => name);
    const expected = priorityGroups.slice();
    if (platform !== 'shadowrocket') {
      const lanes = config['x-v14-generated'].dualFallback.lanes;
      expected.splice(0, 2, ...lanes.map(l => l.root + ' · 主节点'), ...lanes.flatMap(l => l.backups));
    }
    assert.deepEqual(visible, expected.concat(remainingGroups, '全局模式'));
  });
  check(entry.client + ':' + entry.mode + ':media-config', () => {
    if (platform === 'shadowrocket') {
      assert.deepEqual(config.general['always-real-ip'].split(','),
        mediaDomains.concat(eduDomains).flatMap(h => [h, '*.' + h]).concat(rustdesk.realIpHosts));
      assert.ok(!rules.some(rule => rule.includes('PROCESS-NAME')));
      return;
    }
    const ipv4Mode = entry.mode === 'ipv4-local' || entry.mode === 'ipv4-only';
    const ipv4Suffix = '&disable-ipv6=true&disable-qtype-64=true&disable-qtype-65=true';
    const expectedDirect = ipv4Mode ? directDnsUrls.map(u => u + ipv4Suffix) : directDnsUrls;
    const expectedEdu = platform === 'openwrt' ? expectedDirect : [ipv4Mode ? 'system://#' + ipv4Suffix.slice(1) : 'system://'];
    assert.equal(config.dns['fake-ip-filter-mode'], 'blacklist');
    assert.equal(config['x-v14-generated'].wechatSniffRevision, 'wechat-media-sniff-r1');
    assert.deepEqual(config.sniffer.sniff.QUIC.ports, [80, 443, 8443, 8000]);
    for (const pattern of sunlogin.snifferSkipDomains) assert.ok(config.sniffer['skip-domain'].includes(pattern));
    const catchallIdx = rules.findIndex(rule => rule.startsWith('AND,((NETWORK,UDP),(NOT,((IN-TYPE,INNER)))),'));
    assert.ok(catchallIdx > 0);
    for (const target of ['国内网站', 'REJECT']) {
      const idx = rules.indexOf('AND,((NETWORK,UDP),(DST-PORT,' + sunlogin.udpRelayPort + '),(RULE-SET,v12r-ip-cn,no-resolve)),' + target);
      assert.ok(idx >= 0 && idx < catchallIdx, target);
    }
    assert.deepEqual(config.dns['direct-nameserver'], expectedDirect);
    assert.deepEqual(config.dns.nameserver,
      ipv4Mode ? proxyDnsHosts.map(u => u + '#漏网之鱼&' + ipv4Suffix.slice(1)) : proxyDnsHosts.map(u => u + '#漏网之鱼'));
    assert.deepEqual(config.dns['nameserver-policy']['+.google.com'],
      ipv4Mode ? proxyDnsHosts.map(u => u + '#谷歌服务&' + ipv4Suffix.slice(1)) : proxyDnsHosts.map(u => u + '#谷歌服务'));
    assert.deepEqual(config.dns['nameserver-policy']['+.steampowered.com'],
      ipv4Mode ? domesticGroupDnsHosts.map(u => u + '#Steam&' + ipv4Suffix.slice(1)) : domesticGroupDnsHosts.map(u => u + '#Steam'));
    assert.deepEqual(config.dns['nameserver-policy']['rule-set:v14-domestic-protocol-seeds'],
      ipv4Mode ? domesticGroupDnsHosts.map(u => u + '#国内网站&' + ipv4Suffix.slice(1)) : domesticGroupDnsHosts.map(u => u + '#国内网站'));
    if (!ipv4Mode) assert.deepEqual(config.dns['nameserver-policy']['api.openai.com'], proxyDnsHosts.map(u => u + '#OpenAI 服务'));
    assert.equal(config.dns['direct-nameserver-follow-policy'], true);
    const desktop = ['windows', 'macosFlClash', 'clashVerge'].includes(entry.client);
    if (desktop && !ipv4Mode) assert.deepEqual(config.tun['route-exclude-address'], eduBypassIpv6);
    else assert.equal(config.tun?.['route-exclude-address'], undefined);
    for (const domain of mediaDomains) {
      const pattern = '+.' + domain;
      assert.equal(config.dns['fake-ip-filter'].filter(x => x === pattern).length, 1);
      assert.ok(!config.sniffer['skip-domain'].includes(pattern));
      assert.deepEqual(config.dns['nameserver-policy'][pattern],
        domesticGroupDnsHosts.map(u => u + '#国内网站' + ipv4Suffix));
    }
    for (const domain of eduDomains) {
      const pattern = '+.' + domain;
      assert.equal(config.dns['fake-ip-filter'].filter(x => x === pattern).length, 1);
      assert.deepEqual(config.dns['nameserver-policy'][pattern], expectedEdu);
    }
    for (const host of rustdesk.realIpHosts) {
      assert.equal(config.dns['fake-ip-filter'].filter(x => x === host).length, 1);
      assert.ok(!config.sniffer['skip-domain'].includes(host));
    }
    for (const host of rustdesk.proxyHosts) {
      assert.ok(!config.dns['fake-ip-filter'].includes(host));
      assert.deepEqual(config.dns['nameserver-policy'][host],
        ipv4Mode ? proxyDnsHosts.map(u => u + '#漏网之鱼&' + ipv4Suffix.slice(1)) : proxyDnsHosts.map(u => u + '#漏网之鱼'));
    }
    assert.deepEqual(config.dns['nameserver-policy']['+.' + rustdesk.suffix],
      ipv4Mode ? domesticGroupDnsHosts.map(u => u + '#国内网站&' + ipv4Suffix.slice(1)) : domesticGroupDnsHosts.map(u => u + '#国内网站'));
    for (const host of ['stun.' + rustdesk.suffix, 'turn.' + rustdesk.suffix]) {
      assert.deepEqual(config.dns['nameserver-policy'][host],
        ipv4Mode ? proxyDnsHosts.map(u => u + '#漏网之鱼&' + ipv4Suffix.slice(1)) : proxyDnsHosts.map(u => u + '#漏网之鱼'));
    }
    const processRules = rules.filter(rule => rule.includes('(PROCESS-NAME,'));
    // ProjectClash inherits the macOS process guards in build-projectclash.cjs.
    const processClient = entry.client === 'projectClash' ? 'macosFlClash' : entry.client;
    const expectedProcesses = [...(mediaProcessNames[processClient] || []), ...(rustdeskProcessNames[processClient] || []), ...(sunloginProcessNames[processClient] || [])];
    assert.deepEqual(processRules, expectedProcesses.flatMap(name =>
      ['国内网站', 'REJECT'].map(target => 'AND,((DOMAIN-REGEX,^$),(IP-CIDR,0.0.0.0/0,no-resolve),(PROCESS-NAME,' + name + ')),' + target)));
    if (processRules.length) assert.equal(config['find-process-mode'], 'strict');
  });
  const full = {platform, config, rules, sources: new Map(providers.map(p => [p.name, p.rows]))};
  for (const stage of ['full', 'empty', 'partial', 'restored']) {
    const model = {...full, sources: new Map(providers.map(p => [p.name,
      p.remote && (stage === 'empty' || stage === 'partial' && /(?:domain-cn|domain-douyin|\/cn\.|\/douyin\.)/.test(p.name)) ? [] : p.rows]))};
    const label = entry.client + ':' + entry.mode + ':' + stage;
    counts[stage] = (counts[stage] || 0) + 1;
    const dnsPolicyFor = indexDNS(model);
    check(label + ':exact-host-routing', () => {
      const speed = 'speed-api.codexradar.com';
      const options = {selections: {'国内网站': 'Synthetic', '漏网之鱼': 'Other'}};
      for (const [host, port, group] of [['jzts.cmpassport.com',443,'国内网站'],
        ['aweme.snssdk.com',443,'国内网站'],
        ['log1.cmpassport.com',9443,'国内网站'], [speed,443,'DIRECT']]) {
        assert.deepEqual(dnsPolicyFor(host).groups, [group], host + ' DNS');
        for (const protocol of ['TCP','UDP']) {
          const flow = {host, protocol, port};
          assert.equal(f.route(model, flow, options).group, group, host);
          assert.equal(f.route(model, flow, options).policy, host === speed ? 'DIRECT' : 'Synthetic');
          if (protocol === 'UDP' && host !== speed)
            assert.equal(f.route(model, flow, {...options, udpSupported:false}).policy, 'REJECT');
        }
        assert.equal(f.route(model, {host, protocol:'UDP', port:3478}).group, '漏网之鱼', host + ' STUN');
      }
      for (const host of ['cmpassport.com','other.cmpassport.com','sub.jzts.cmpassport.com',
        'isnssdk.com','sgsnssdk.com','other-snssdk.com','snssdk.com.example.net','aweme.snssdk.com.example.net',
        'sub.log1.cmpassport.com','codexradar.com','other.codexradar.com','sub.' + speed, speed + '.example.net']) {
        assert.deepEqual(dnsPolicyFor(host).groups, ['漏网之鱼'], host);
        assert.equal(f.route(model, {host, protocol:'TCP', port:443}).group, '漏网之鱼', host);
        assert.equal(f.route(model, {host, protocol:'UDP', port:443}).group, '漏网之鱼', host);
      }
      assert.equal(f.route(model, {ip:'203.0.113.19', protocol:'UDP', port:443}).group, '漏网之鱼');
    });
    check(label + ':snssdk-domestic-suffix', () => {
      const options = {selections: {'国内网站': 'Synthetic', '漏网之鱼': 'Other'}};
      for (const host of ['snssdk.com', 'aweme.snssdk.com', 'ecomuser.snssdk.com', 'ib-lq.snssdk.com',
        'ib.snssdk.com', 'i.snssdk.com', 'sub.aweme.snssdk.com', 'a.b.c.snssdk.com']) {
        assert.deepEqual(dnsPolicyFor(host).groups, ['国内网站'], host + ' DNS');
        for (const protocol of ['TCP', 'UDP']) {
          const flow = {host, protocol, port: 443};
          const result = f.route(model, flow, options);
          assert.equal(result.group, '国内网站', host + ' ' + protocol);
          assert.equal(result.policy, 'Synthetic', host + ' selection');
          if (protocol === 'UDP')
            assert.equal(f.route(model, flow, {...options, udpSupported: false}).policy, 'REJECT', host);
        }
        assert.equal(f.route(model, {host, protocol: 'UDP', port: 3478}, options).group, '漏网之鱼', host + ' STUN');
      }
      for (const host of ['stun.snssdk.com', 'turn.edge.snssdk.com']) {
        assert.deepEqual(dnsPolicyFor(host).groups, ['漏网之鱼'], host + ' DNS');
        for (const protocol of ['TCP', 'UDP'])
          assert.equal(f.route(model, {host, protocol, port: 443}).group, '漏网之鱼', host);
      }
    });
    check(label + ':nvidia-domestic-suffix', () => {
      const options = {selections: {'国内网站': 'Synthetic', '漏网之鱼': 'Other'}};
      const hosts = ['nvidia.com', 'international-gfe.download.nvidia.com', 'cn.download.nvidia.com',
        'download.nvidia.com', 'www.nvidia.com', 'login.nvgs.nvidia.com', 'geforce.com',
        'www.geforce.com', 'gfwsl.geforce.com'];
      for (const host of hosts) {
        assert.deepEqual(dnsPolicyFor(host).groups, ['国内网站'], host + ' DNS');
        for (const protocol of ['TCP', 'UDP']) {
          const flow = {host, protocol, port: 443};
          assert.equal(f.route(model, flow, options).group, '国内网站', host + ' ' + protocol);
          assert.equal(f.route(model, flow, options).policy, 'Synthetic', host + ' ' + protocol);
          if (protocol === 'UDP')
            assert.equal(f.route(model, flow, {...options, udpSupported: false}).policy, 'REJECT', host + ' no-UDP');
        }
        assert.equal(f.route(model, {host, protocol: 'UDP', port: 3478}, options).group, '漏网之鱼', host + ' STUN');
      }
      for (const host of ['notnvidia.com', 'nvidia.com.example.net', 'sub.nvidia.com.example.net',
        'othergeforce.com', 'geforce.com.example.net', 'geforce.com.evil.example.net']) {
        assert.deepEqual(dnsPolicyFor(host).groups, ['漏网之鱼'], host + ' DNS');
        assert.equal(f.route(model, {host, protocol: 'TCP', port: 443}, options).group, '漏网之鱼', host);
      }
    });
    check(label + ':oracle-domestic', () => {
      const options = {selections: {'国内网站': 'Synthetic', '漏网之鱼': 'Other'}};
      for (const host of ['oracle.com', 'www.oracle.com', 'cloud.oracle.com', 'login.oracle.com',
        'oraclecloud.com', 'login.oraclecloud.com', 'idcs.example.identity.oraclecloud.com',
        'iaas.ap-tokyo-1.oraclecloud.com', 'objectstorage.ap-tokyo-1.oraclecloud.com',
        'bucket.objectstorage.ap-tokyo-1.oci.customer-oci.com', 'nrt.ocir.io',
        'demo.adb.eu-paris-1.oraclecloudapps.com', 'console.oraclecloud.eu',
        'www.oracleimg.com', 'oracle.112.2o7.net']) {
        assert.deepEqual(dnsPolicyFor(host).groups, ['国内网站'], host + ' DNS');
        for (const protocol of ['TCP', 'UDP']) {
          const flow = {host, protocol, port: 443};
          const result = f.route(model, flow, options);
          assert.equal(result.group, '国内网站', host + ' ' + protocol);
          assert.equal(result.policy, 'Synthetic', host + ' selection');
          if (protocol === 'UDP')
            assert.equal(f.route(model, flow, {...options, udpSupported: false}).policy, 'REJECT', host);
        }
        assert.equal(f.route(model, {host, protocol: 'UDP', port: 3478}).group, '漏网之鱼', host);
      }
      for (const host of ['notoracle.com', 'notoraclecloud.com', 'oraclecloud.com.example.net',
        'oraclecloud999.com', 'other.112.2o7.net', 'sub.oracle.112.2o7.net', 'consent.trustarc.com',
        'stun.oraclecloud.com', 'turn.edge.oracle.com']) {
        assert.deepEqual(dnsPolicyFor(host).groups, ['漏网之鱼'], host + ' DNS');
        for (const protocol of ['TCP', 'UDP'])
          assert.equal(f.route(model, {host, protocol, port: 443}).group, '漏网之鱼', host);
      }
    });
    const regionalCases = {
      '国内网站': ['portal.azure.cn','partner.outlook.cn','login.chinacloudapi.cn','login.microsoftonline.cn',
        'microsoftgraph.chinacloudapi.cn','www.office365.cn','cn.bing.com','cn.mm.bing.net','cn.windowssearch.com',
        'dl.delivery.mp.microsoft.com','dl1.dl.delivery.mp.microsoft.com','download.windowsupdate.com',
        'officecdn.microsoft.com','download.visualstudio.microsoft.com','bilibili.com','api.bilibili.com',
        'b23.tv','www.bilivideo.cn','media.bilivideo.com','www.hdslb.com','biliimg.com','api.biliapi.net',
        'voice.bilibili.com','stun.chat.bilibili.com','software.download.prss.microsoft.com',
        'multimedia.nt.qq.com.cn','gchat.qpic.cn'],
      '微软国际': ['login.microsoftonline.com','graph.microsoft.com','portal.azure.com','developer.microsoft.com',
        'copilot.microsoft.com','www.bing.com','github.com','api.github.com','codeload.github.com',
        'github.githubassets.com','raw.githubusercontent.com','objects.githubusercontent.com',
        'ghcr.io','github.io','github.dev','www.githubcopilot.com','git.io','guide.github.io','githubpreview.dev',
        'github-production-release-asset-2e65be.s3.amazonaws.com','github-cloud.s3.amazonaws.com','download.microsoft.com'],
      '苹果服务': ['www.apple.com.cn','apple.cn','icloud.com.cn','appleid.apple.com','www.icloud.com',
        'apps.apple.com','apple-dns.cn','push.apple.com','updates.cdn-apple.com'],
      '哔哩国际': ['www.bilibili.tv','api.biliintl.com'],
      '公共基础服务': ['tenant.blob.core.chinacloudapi.cn','app.chinacloudapp.cn','sample.azure-api.cn','tenant.vault.azure.cn','unrelated.s3.amazonaws.com','shared-another.webpubsub.azure.com','other.cloudapp.azure.com'],
      'OpenAI 服务': ['chatgpt-async-webps-prod-eastus-1.webpubsub.azure.com'],
    };
    const region = require(path.join(releaseRoot,'tools/lib/regional.cjs'))(releaseRoot);
    regionalCases['国内网站'].push(...region.exact,...region.suffix.flatMap(h=>[h,'service.'+h]));
    regionalCases['微软国际'].push(...region.githubExact,...region.internationalHosts,...region.international.flatMap(h=>[h,'service.'+h]));
    regionalCases['苹果服务'].push(...region.appleExact,...region.apple.flatMap(h=>[h,'service.'+h]));
    for (const [group, domains] of Object.entries(regionalCases)) for (const host of new Set(domains)) {
      check(label + ':regional:' + host, () => {
        assert.deepEqual(dnsPolicyFor(host).groups, [group], host + ' DNS ' + dnsPolicyFor(host).groups);
        for (const protocol of ['TCP','UDP']) {
          const flow = {host, protocol, port:443}, options = {selections:{[group]:'Synthetic'}};
          assert.equal(f.route(model, flow, options).group, group, host + ' ' + protocol);
          assert.equal(f.route(model, flow, options).policy, 'Synthetic');
          if (protocol==='UDP') assert.equal(f.route(model, flow, {...options,udpSupported:false}).policy,'REJECT');
        }
      });
    }
    check(label + ':regional-boundaries', () => {
      for (const host of ['cn.bing.com.example.net','github.com.example.net','bilibili.com.example.net']) {
        assert.equal(f.route(model,{host,protocol:'UDP',port:443}).group,'漏网之鱼');
        assert.deepEqual(dnsPolicyFor(host).groups,['漏网之鱼']);
      }
      assert.ok(!groups.has('苹果国际') && !groups.has('微软生态'));
    });

    check(label + ':qq-media-ipv4', () => {
      const options = {selections: {'国内网站': 'Synthetic', '漏网之鱼': 'Synthetic'}};
      for (const ip of ['111.51.129.1', '111.51.129.254', '120.233.38.1', '120.233.38.254']) {
        assert.equal(f.route(model, {ip, protocol: 'UDP', port: 443}).policy, 'DIRECT');
        assert.equal(f.route(model, {ip, protocol: 'UDP', port: 443}, options).group, '国内网站');
        assert.equal(f.route(model, {ip, protocol: 'UDP', port: 443}, options).policy, 'Synthetic');
        assert.equal(f.route(model, {ip, protocol: 'UDP', port: 443}, {...options, udpSupported: false}).policy, 'REJECT');
        assert.equal(f.route(model, {ip, protocol: 'UDP', port: 80}, options).group, '漏网之鱼');
        assert.equal(f.route(model, {ip, protocol: 'TCP', port: 443}, options).group, stage === 'empty' ? '漏网之鱼' : '国内网站');
      }
      for (const ip of ['111.51.128.254', '111.51.130.1', '120.233.37.254', '120.233.39.1'])
        assert.equal(f.route(model, {ip, protocol: 'UDP', port: 443}, options).group, '漏网之鱼');
      assert.equal(f.route(model, {host: 'stun.example.com', ip: '120.233.38.114', protocol: 'UDP', port: 443}, options).group, '漏网之鱼');
      assert.equal(f.route(model, {host: 'accounts.google.com', ip: '120.233.38.114', protocol: 'UDP', port: 443}, options).group, '谷歌服务');
    });
    check(label + ':qq-upload-hosts', () => {
      const options = {selections: {'国内网站': 'Synthetic', '漏网之鱼': 'Synthetic'}};
      for (const ip of ['36.155.248.62', '36.152.62.145']) {
        const upload = {ip, protocol: 'UDP', port: 443};
        const withoutUploadRule = {...model, rules: model.rules.filter(rule => !rule.includes('(IP-CIDR,' + ip + '/32,no-resolve))'))};
        assert.equal(f.route(model, upload, options).group, '国内网站');
        assert.equal(f.route(model, upload, options).policy, 'Synthetic');
        assert.equal(f.route(model, upload).policy, 'DIRECT');
        assert.equal(f.route(model, upload, {...options, udpSupported: false}).policy, 'REJECT');
        assert.equal(f.route(model, {...upload, port: 80}, options).group, '漏网之鱼');
        assert.equal(f.route(model, {...upload, protocol: 'TCP'}, options).group,
          f.route(withoutUploadRule, {...upload, protocol: 'TCP'}, options).group);
        assert.equal(f.route(model, {...upload, host: 'stun.example.com'}, options).group, '漏网之鱼');
        assert.equal(f.route(model, {...upload, host: 'accounts.google.com'}, options).group, '谷歌服务');
      }
      for (const ip of ['36.155.248.61', '36.155.248.63', '36.152.62.144', '36.152.62.146'])
        assert.equal(f.route(model, {ip, protocol: 'UDP', port: 443}, options).group, '漏网之鱼');
    });
    check(label + ':rustdesk', () => {
      for (const host of ['rustdesk.com', 'rs-ny.rustdesk.com', 'rs-us.rustdesk.com', 'ovh-west2.rustdesk.com']) {
        assert.deepEqual(dnsPolicyFor(host).groups, ['国内网站']);
        for (const protocol of ['TCP', 'UDP']) {
          assert.equal(f.route(model, {host, protocol, port: 21116}).group, '国内网站');
          assert.equal(f.route(model, {host, protocol, port: 21116}, {selections: {'国内网站': 'Synthetic'}}).policy, 'Synthetic');
        }
        assert.equal(f.route(model, {host, protocol: 'UDP', port: 21116}, {selections: {'国内网站': 'Synthetic'}, udpSupported: false}).policy, 'REJECT');
      }
      for (const host of rustdesk.proxyHosts.concat(['stun.rustdesk.com'])) {
        assert.deepEqual(dnsPolicyFor(host).groups, ['漏网之鱼']);
        assert.equal(f.route(model, {host, protocol: 'TCP', port: 443}).group, '漏网之鱼');
        assert.equal(f.route(model, {host, protocol: 'UDP', port: 443}).group, '漏网之鱼');
      }
      for (const cidr of rustdesk.serverIpv4s) {
        const ip = cidr.split('/')[0];
        assert.equal(f.route(model, {ip, protocol: 'UDP', port: 21116}).group, '国内网站');
        assert.equal(f.route(model, {ip, protocol: 'TCP', port: 21116}, {selections: {'国内网站': 'Synthetic'}}).policy, 'Synthetic');
        assert.equal(f.route(model, {ip, protocol: 'UDP', port: 21116}, {selections: {'国内网站': 'Synthetic'}, udpSupported: false}).policy, 'REJECT');
      }
      for (const cidr of rustdesk.excludedSharedCdnIpv4s) {
        const ip = cidr.split('/')[0];
        assert.equal(f.route(model, {ip, protocol: 'TCP', port: 443}).group, '漏网之鱼');
      }
    });
    if (platform === 'openwrt') check(label + ':tailscale-cn', () => {
      const peer = {protocol: 'UDP', sourcePort: 41641, ip: '58.221.28.19', port: 32550, inType: 'TProxy'};
      const choice = {selections: {'国内网站': 'Synthetic', '漏网之鱼': 'Synthetic'}};
      const via = (change, group) => {
        const flow = {...peer, ...change};
        const result = f.route(model, flow, choice);
        assert.deepEqual(result, f.routeSlow(model, flow, choice));
        assert.equal(result.group, group, JSON.stringify(change));
        if (group === 'DIRECT') assert.ok(result.rule.includes('(SRC-PORT,41641)'));
      };
      const domestic = stage === 'empty' ? '漏网之鱼' : '国内网站';
      for (const port of [1024, 32550, 41641, 65535])
        via({port}, stage === 'empty' ? '漏网之鱼' : 'DIRECT');
      for (const change of [{port: 443}, {port: 1023}, {port: 3478}, {port: 5349}, {port: 19305},
        {sourcePort: 41642}, {sourcePort: 51900, port: 41641}, {ip: '203.0.113.17'},
        {host: 'unclassified.example.org'}]) via(change, '漏网之鱼');
      via({host: 'accounts.google.com'}, '谷歌服务');
      via({port: sunlogin.udpRelayPort}, domestic);
      via({protocol: 'TCP'}, domestic);
      via({inType: 'INNER'}, domestic);
    });
    check(label + ':sunlogin', () => {
      const options = {selections: {'国内网站': 'Synthetic', '漏网之鱼': 'Synthetic'}};
      const expectedGroup = platform === 'shadowrocket' || stage === 'empty' ? '漏网之鱼' : '国内网站';
      for (const ip of ['58.221.28.19', '60.163.191.2']) {
        assert.equal(f.route(model, {ip, protocol: 'UDP', port: sunlogin.udpRelayPort}).group, expectedGroup);
        assert.equal(f.route(model, {ip, protocol: 'UDP', port: sunlogin.udpRelayPort}, options).policy, 'Synthetic');
        if (platform !== 'shadowrocket' && stage !== 'empty') {
          assert.equal(f.route(model, {ip, protocol: 'UDP', port: sunlogin.udpRelayPort}).policy, 'DIRECT');
          assert.equal(f.route(model, {ip, protocol: 'UDP', port: sunlogin.udpRelayPort}, {...options, udpSupported: false}).policy, 'REJECT');
        }
        assert.equal(f.route(model, {ip, protocol: 'UDP', port: 9999}, options).group, '漏网之鱼');
        assert.equal(f.route(model, {ip, protocol: 'UDP', port: 3478}, options).group, '漏网之鱼');
      }
      assert.equal(f.route(model, {ip: '203.0.113.17', protocol: 'UDP', port: sunlogin.udpRelayPort}, options).group, '漏网之鱼');
      assert.equal(f.route(model, {host: 'stun.audit.cn', protocol: 'UDP', port: sunlogin.udpRelayPort}, options).group, '漏网之鱼');
    });
    for (const [group, probes] of Object.entries(driveRoutes)) {
      for (const host of probes) {
        check(label + ':drive:' + host, () => {
          assert.deepEqual(dnsPolicyFor(host).groups, [group]);
          for (const protocol of ['TCP', 'UDP']) {
            assert.equal(f.route(model, {host, protocol, port: 443}).group, group);
          }
        });
      }
    }
    for (let hi = 0; hi < hostsMeta.length; hi++) {
      const { host, group, dnsDefault, dnsSr } = hostsMeta[hi];
      const dnsGroups = ['shadowrocket', 'openwrt'].includes(platform) ? dnsSr : dnsDefault;
      check(label + ':dns:' + host, () => {
        const got = dnsPolicyFor(host).groups;
        if (!sameStrArr(got, dnsGroups)) assert.deepEqual(got, dnsGroups);
      });
      for (const protocol of ['TCP', 'UDP']) {
        check(label + ':' + protocol + ':' + host, () => {
          const flow = {host, protocol, port: 443};
          for (const choice of ['DIRECT', '高纯净度AI用', '高网速视频用', 'Synthetic']) {
            const options = {selections: {'国内网站': choice}};
            const result = f.route(model, flow, options);
            const expPolicy = group === 'DIRECT' ? 'DIRECT' : choice;
            if (result.group !== group) assert.equal(result.group, group);
            if (result.policy !== expPolicy) assert.equal(result.policy, expPolicy);
            if (protocol === 'UDP' && group === '国内网站' && choice !== 'DIRECT') {
              const udpRes = f.route(model, flow, {...options, udpSupported: false}).policy;
              if (udpRes !== 'REJECT') assert.equal(udpRes, 'REJECT');
            }
          }
        });
      }
    }
    for (const host of ['not-' + newDomain, newDomain + '.example.net']) {
      check(label + ':suffix-boundary:' + host, () => {
        assert.equal(f.route(model, {host, protocol: 'TCP', port: 443}).group, '漏网之鱼');
        assert.deepEqual(dnsPolicyFor(host).groups, ['漏网之鱼']);
      });
    }
    for (const host of ['www.tiktok.com', 'api.openai.com', 'www.google.com', 'challenges.cloudflare.com']) {
      check(label + ':company:' + host, () => {
        assert.notEqual(f.route(model, {host, port: 443, protocol: 'UDP'}).group, '国内网站');
        assert.notDeepEqual(dnsPolicyFor(host).groups, ['国内网站']);
      });
    }
    for (const host of ['unknown.byteeffecttos.com', 'unknown.tencent-cloud.net', 'unknown.bytedance.com'])
      check(label + ':bounded:' + host, () => {
        if (stage === 'empty') assert.notEqual(f.route(model, {host, port: 443, protocol: 'UDP'}).group, '国内网站');
      });
    for (const flow of [{host: 'stun.hitv.com', protocol: 'UDP', port: 443}, {host: 'stun.amemv.com', protocol: 'UDP', port: 443},
      {host: 'stun.qpic.cn', protocol: 'UDP', port: 443}, {host: 'mmbiz.qpic.cn', protocol: 'UDP', port: 3478},
      {host: 'api.amemv.com', protocol: 'UDP', port: 3478},
      {host: 'stun.tsinghua.edu.cn', protocol: 'UDP', port: 443},
      {host: 'turn.cas.ac.cn', protocol: 'UDP', port: 443},
      {host: 'mirrors.tuna.tsinghua.edu.cn', protocol: 'UDP', port: 3478},
      {host: 'stun.' + newDomain, protocol: 'UDP', port: 443},
      {host: 'edge.' + newDomain, protocol: 'UDP', port: 3478},
      {ip: '203.0.113.17', protocol: 'UDP', port: 443}, {ip: '2001:db8::17', protocol: 'UDP', port: 443}])
      check(label + ':guard:' + JSON.stringify(flow), () => assert.equal(f.route(model, flow).group,
        entry.mode === 'ipv4-only' && flow.ip?.includes(':') ? 'REJECT' : '漏网之鱼'));
    for (const host of ['stun.hitv.com', 'stun.amemv.com', 'stun.qpic.cn', 'stun.qq.com.cn', 'stun.gtimg.cn', 'stun.tsinghua.edu.cn', 'turn.cas.ac.cn', 'stun.' + newDomain])
      check(label + ':stun-dns:' + host, () => assert.deepEqual(dnsPolicyFor(host).groups, ['漏网之鱼']));
  }
}
return {sources, failures, counts, sizes, checks};
}

if (!isMainThread) {
  parentPort.postMessage(runEntries(workerData.entriesSlice));
} else {
const entries = [
  ...['projectClash','openwrt'].flatMap(client => [
    ...(client === 'openwrt' ? ['dual-stack','ipv4-local'] : ['auto','dual-stack','ipv4-local'])
      .map(mode => ({client, file:release[client].entries.main, mode})),
    {client, file:release[client].entries['ipv4-only'], mode:'ipv4-only'},
  ]),
  ...Object.entries(release.entries).flatMap(([client, file]) =>
    (file.endsWith('.js') ? ['auto', 'dual-stack', 'ipv4-local'] : ['native']).map(mode => ({client, file, mode}))),
  ...Object.entries(release.variants['ipv4-only'].entries).map(([client, file]) => ({client, file, mode: 'ipv4-only'})),
];
const cpus = os.availableParallelism ? os.availableParallelism() : os.cpus().length;
const envWorkers = Number(process.env.ROUTEWEAVER_TEST_WORKERS);
const workerLimit = Number.isInteger(envWorkers) && envWorkers > 0 ? envWorkers : Math.min(cpus, 16);
const workerCount = Math.max(1, Math.min(workerLimit, entries.length));

function runAll() {
  if (workerCount === 1) return Promise.resolve([runEntries(entries)]);
  const promises = [];
  for (let w = 0; w < workerCount; w++) {
    const start = Math.floor(w * entries.length / workerCount);
    const end = Math.floor((w + 1) * entries.length / workerCount);
    promises.push(new Promise((resolve, reject) => {
      const worker = new Worker(__filename, {workerData: {entriesSlice: entries.slice(start, end)}});
      worker.once('message', resolve);
      worker.once('error', reject);
      worker.once('exit', code => { if (code !== 0) reject(Error('Worker exited ' + code)); });
    }));
  }
  return Promise.all(promises);
}

runAll().then(parts => {
  const sources = {}, failures = [], counts = {}, sizes = [];
  let checks = 0;
  for (const part of parts) {
    Object.assign(sources, part.sources);
    failures.push(...part.failures);
    for (const [k, v] of Object.entries(part.counts)) counts[k] = (counts[k] || 0) + v;
    sizes.push(...part.sizes);
    checks += part.checks;
  }
  const result = {revision: 'direct-doh-edu-r1', scope: 'OFFLINE_MODELS_NOT_DEVICE_ACCEPTANCE',
    edition: release.vpsDirectRevision ? 'personal' : 'public', status: failures.length ? 'FAIL' : 'PASS',
    checks, failed: failures.length, stages: counts, sources, sizes,
    testSHA256: hash(__filename), dataSHA256: hash(path.join(releaseRoot, 'data/rules/domestic-resilience.json')),
    mediaDomainsSHA256: hash(path.join(releaseRoot, 'data/rules/wechat-media.json')),
    failures: failures.slice(0, 30)};
  const at = process.argv.indexOf('--output');
  if (at >= 0) { const out = path.resolve(process.argv[at + 1]); fs.mkdirSync(path.dirname(out), {recursive: true}); fs.writeFileSync(out, JSON.stringify(result, null, 2) + '\n'); }
  console.log(JSON.stringify({status: result.status, checks, failed: result.failed, stages: counts, failures: failures.slice(0, 5)}));
  if (failures.length) process.exitCode = 1;
}).catch(e => { console.error(e.stack); process.exitCode = 1; });
}
