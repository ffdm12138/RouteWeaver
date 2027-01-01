'use strict';

const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const cp = require('node:child_process');
const release = require('../CURRENT_RELEASE.json');
const globalBaseline = require('./global-mode-baseline.cjs');
const root = path.resolve(__dirname, '..');
const baseline = '95cf633b9546d6d937c5a879f6f9347f6c958ff4';
const receipt = path.join(root, 'releases/v14.3/validation/dual-fallback-baseline.json');
const record = process.argv.includes('--record-baseline');
const recordCurrent = process.argv.includes('--record-current');
const proofArg = process.argv.indexOf('--record-proof');
const recordProof = proofArg >= 0 ? path.resolve(process.argv[proofArg + 1]) : null;
const hash = value => crypto.createHash('sha256').update(value).digest('hex');
const policyRef = release.openwrt?.nativeDirectPolicyProof;
let reviewedPolicy;
if (policyRef && !recordProof) {
  const bytes = fs.readFileSync(path.join(root, policyRef.file));
  assert.equal(hash(bytes), policyRef.sha256, 'Reviewed policy fixture digest');
  reviewedPolicy = JSON.parse(bytes);
}
const expected = record || recordCurrent || recordProof ? {} :
  reviewedPolicy?.protected ?? JSON.parse(fs.readFileSync(receipt)).protected;
const layoutReceipt = path.join(root, 'releases/v14.3/validation/merged-primary-layout.json');
const captureLayout = process.argv.includes('--record-layout');
const oracle = require('./oracle-baseline.cjs');
const aweme = require('./aweme-baseline.cjs');
const snssdk = require('./snssdk-baseline.cjs');
const snssdkRevision = ['snssdk-domestic-r1', 'snssdk-domestic-r2'].includes(release.currentRevision);
const awemeRevision = release.currentRevision === 'aweme-domestic-r1' || snssdkRevision;
const oracleRevision = release.currentRevision === 'oracle-domestic-r1' || awemeRevision;
const nvidiaRevision = release.currentRevision === 'nvidia-domestic-r1' || oracleRevision;
const nvidiaConfRows = new Set(["DOMAIN-SUFFIX,nvidia.com,国内网站", "DOMAIN-SUFFIX,geforce.com,国内网站", "nvidia.com = server:https://dns.alidns.com/dns-query#proxy=%E5%9B%BD%E5%86%85%E7%BD%91%E7%AB%99,https://doh.pub/dns-query#proxy=%E5%9B%BD%E5%86%85%E7%BD%91%E7%AB%99", "*.nvidia.com = server:https://dns.alidns.com/dns-query#proxy=%E5%9B%BD%E5%86%85%E7%BD%91%E7%AB%99,https://doh.pub/dns-query#proxy=%E5%9B%BD%E5%86%85%E7%BD%91%E7%AB%99", "stun.nvidia.com = server:https://94.140.14.140/dns-query#proxy=%E6%BC%8F%E7%BD%91%E4%B9%8B%E9%B1%BC", "*.stun.nvidia.com = server:https://94.140.14.140/dns-query#proxy=%E6%BC%8F%E7%BD%91%E4%B9%8B%E9%B1%BC", "stun.*.nvidia.com = server:https://94.140.14.140/dns-query#proxy=%E6%BC%8F%E7%BD%91%E4%B9%8B%E9%B1%BC", "*.stun.*.nvidia.com = server:https://94.140.14.140/dns-query#proxy=%E6%BC%8F%E7%BD%91%E4%B9%8B%E9%B1%BC", "turn.nvidia.com = server:https://94.140.14.140/dns-query#proxy=%E6%BC%8F%E7%BD%91%E4%B9%8B%E9%B1%BC", "*.turn.nvidia.com = server:https://94.140.14.140/dns-query#proxy=%E6%BC%8F%E7%BD%91%E4%B9%8B%E9%B1%BC", "turn.*.nvidia.com = server:https://94.140.14.140/dns-query#proxy=%E6%BC%8F%E7%BD%91%E4%B9%8B%E9%B1%BC", "*.turn.*.nvidia.com = server:https://94.140.14.140/dns-query#proxy=%E6%BC%8F%E7%BD%91%E4%B9%8B%E9%B1%BC", "geforce.com = server:https://dns.alidns.com/dns-query#proxy=%E5%9B%BD%E5%86%85%E7%BD%91%E7%AB%99,https://doh.pub/dns-query#proxy=%E5%9B%BD%E5%86%85%E7%BD%91%E7%AB%99", "*.geforce.com = server:https://dns.alidns.com/dns-query#proxy=%E5%9B%BD%E5%86%85%E7%BD%91%E7%AB%99,https://doh.pub/dns-query#proxy=%E5%9B%BD%E5%86%85%E7%BD%91%E7%AB%99", "stun.geforce.com = server:https://94.140.14.140/dns-query#proxy=%E6%BC%8F%E7%BD%91%E4%B9%8B%E9%B1%BC", "*.stun.geforce.com = server:https://94.140.14.140/dns-query#proxy=%E6%BC%8F%E7%BD%91%E4%B9%8B%E9%B1%BC", "stun.*.geforce.com = server:https://94.140.14.140/dns-query#proxy=%E6%BC%8F%E7%BD%91%E4%B9%8B%E9%B1%BC", "*.stun.*.geforce.com = server:https://94.140.14.140/dns-query#proxy=%E6%BC%8F%E7%BD%91%E4%B9%8B%E9%B1%BC", "turn.geforce.com = server:https://94.140.14.140/dns-query#proxy=%E6%BC%8F%E7%BD%91%E4%B9%8B%E9%B1%BC", "*.turn.geforce.com = server:https://94.140.14.140/dns-query#proxy=%E6%BC%8F%E7%BD%91%E4%B9%8B%E9%B1%BC", "turn.*.geforce.com = server:https://94.140.14.140/dns-query#proxy=%E6%BC%8F%E7%BD%91%E4%B9%8B%E9%B1%BC", "*.turn.*.geforce.com = server:https://94.140.14.140/dns-query#proxy=%E6%BC%8F%E7%BD%91%E4%B9%8B%E9%B1%BC"]);
function nvidiaConfPrevious(text) {
  const removed = [];
  const lines = text.split('\n').filter(line => {
    if (!nvidiaConfRows.has(line)) return true;
    removed.push(line);
    return false;
  });
  assert.equal(removed.length, 22, 'NVIDIA Shadowrocket row count');
  assert.equal(new Set(removed).size, 22, 'NVIDIA Shadowrocket duplicate rows');
  return lines.join('\n');
}
function nvidiaRuleMode(config) {
  const rules = [
    'DOMAIN-SUFFIX,nvidia.com,国内网站',
    'DOMAIN-SUFFIX,nvidia.com,REJECT',
    'DOMAIN-SUFFIX,geforce.com,国内网站',
    'DOMAIN-SUFFIX,geforce.com,REJECT',
  ];
  for (const row of rules) {
    const index = config.rules.indexOf(row);
    assert.ok(index >= 0 && config.rules.lastIndexOf(row) === index, row);
    config.rules.splice(index, 1);
  }
  const owners = Object.values(config['rule-providers']).filter(provider =>
    provider.type === 'inline' && provider.behavior === 'classical' && Array.isArray(provider.payload) &&
    JSON.stringify(provider.payload.slice(-3)) === JSON.stringify(['DOMAIN-SUFFIX,nvidia.com', 'DOMAIN-SUFFIX,geforce.com', 'DOMAIN-SUFFIX,cn']));
  assert.equal(owners.length, 1, 'NVIDIA domestic seeds provider');
  owners[0].payload.splice(-3, 2);
}
const compact = require('./compact-baseline.cjs');
const compactRevision = release.currentRevision === 'compact-routing-r1' || nvidiaRevision;
const globalRevision = release.currentRevision === 'global-mode-r2' || compactRevision;
const sunloginRevision = release.currentRevision === 'sunlogin-routing-r1';
const rustdeskDohRevision = release.currentRevision === 'rustdesk-doh-domestic-r1' || sunloginRevision;
const qqMediaRevision = release.currentRevision === 'qq-media-global-direct-r1';
const qqCidrs = require('../releases/v14.3/data/rules/qq-media-ipv4.json');
const qqRule = (cidr, kind) => 'AND,(('+kind+',UDP),(DST-PORT,443),(IP-CIDR,'+cidr+',no-resolve)),DIRECT';
const layouts = record || captureLayout || recordProof ? {} : reviewedPolicy?.layouts ?? JSON.parse(fs.readFileSync(layoutReceipt));
const node = (name,i) => ({name,type:'socks5',server:'127.0.0.1',port:10000+i,udp:true});
const fixtures = {
  static: {proxies:['A','B','C','D'].map(node)},
  collision: {proxies:['高纯净度AI用','AI 主节点','视频 故障转移2','AI 主备','跳过 AI 第1档','拒绝 reject','A ↻','Steam'].map(node)},
  provider: {'proxy-providers': {test: {type:'inline',payload:[node('feed',0)]}}},
  mixed: {proxies:[node('A',0)],'proxy-providers':{test:{type:'file',path:'./test.yaml'}}}
};
function protectedConfig(config) {
  const fields = {...config};
  delete fields['proxy-groups'];
  delete fields['x-v14-generated'];
  return hash(JSON.stringify(fields)); // includes ordered routing and resolver policy, classifier bytes and all device fields
}
function beforeRoutingReaudit(config, client) {
  const baseline = JSON.parse(JSON.stringify(config));
  const dns = baseline.dns;
  const policy = dns['nameserver-policy'];
  assert.ok(Object.hasOwn(policy, 'lh3.googleusercontent.com'));
  delete policy['lh3.googleusercontent.com'];
  if (client !== 'openwrt') {
    for (const campus of ['+.edu.cn', '+.ac.cn']) {
      assert.equal(policy[campus].length, 1);
      policy[campus].push(...dns['direct-nameserver']);
    }
  }
  return baseline;
}
function beforeQQMediaDirect(config, client) {
  const rules = new Set(qqCidrs.map(cidr => qqRule(cidr, 'NETWORK')));
  const original = config.rules.filter(rule => !rules.has(rule));
  assert.equal(config.rules.length - original.length, rules.size);
  config.rules = original;
  if (client === 'openwrt') {
    config['x-routeweaver-qq-media-direct'] = {schema: 1, ipv4Destinations: qqCidrs, protocol: 'udp', port: 443};
  }
  return config;
}
function checkGroups(config,input) {
  const groups=config['proxy-groups'], mark=config['x-v14-generated'].dualFallback;
  const byName=new Map(groups.map(group=>[group.name,group]));
  if(input['proxy-providers']) {
    assert.equal(mark,undefined);
    assert.ok(!groups.some(g=>g.type==='fallback'));
    return;
  }
  assert.equal(mark.version,2);
  assert.equal(mark.lanes.length,2);
  assert.deepEqual(groups.slice(0,2).map(g=>g.name),mark.lanes.map(l=>l.primary));
  assert.deepEqual(groups.slice(2,8).map(g=>g.name),mark.lanes.flatMap(l=>l.backups));
  assert.ok(!groups.some(g=>mark.lanes.some(l=>g.name===l.legacyPrimary)));
  assert.equal(groups.filter(g=>g.type==='fallback').length,4);
  const raw=input.proxies.map(n=>mark.nodeAliases?.[n.name] || n.name);
  for (const [physical, label] of Object.entries(mark.nodeAliases || {})) {
    assert.deepEqual(byName.get(label).proxies,[physical]);
    assert.equal(byName.get(label).hidden,true);
  }
  for(const lane of mark.lanes) {
    const root=byName.get(lane.root), entry=byName.get(lane.primary);
    assert.ok(root.hidden && root.type==='select');
    assert.deepEqual(root.proxies,[lane.chain]);
    assert.equal(root['default-selected'],lane.chain);
    assert.ok(!entry.hidden && entry.type==='select');
    assert.deepEqual(entry.proxies,[mark.reject,mark.direct,...raw]);
    assert.equal(entry['default-selected'],mark.reject);
    assert.deepEqual(byName.get(lane.chain).proxies,[lane.primary,...lane.backups]);
    for(const [i,slot] of lane.backups.entries()) {
      const group=byName.get(slot), first=lane.skips[i] || mark.reject;
      assert.deepEqual(group.proxies,[first,...raw]);
      assert.equal(group['default-selected'],first);
      assert.ok(!group.hidden);
    }
    assert.deepEqual(byName.get(lane.skips[0]).proxies,lane.backups.slice(1));
    assert.deepEqual(byName.get(lane.skips[1]).proxies,lane.backups.slice(2));
    for(const name of [lane.chain,lane.skips[0]]) {
      const g=byName.get(name);
      assert.ok(g.hidden && g.lazy);
      assert.equal(g.interval,compactRevision && config['x-v14-generated'].platform==='openwrt' ? 15 : 3);
      assert.equal(g.timeout,3000); assert.equal(g['expected-status'],204);
    }
  }
  for(const group of groups.filter(g=>g.type==='select'&&!g.hidden&&g.name!=='全局模式'&&!mark.lanes.some(l=>[l.primary,...l.backups].includes(g.name)))) {
    assert.equal(group.proxies[0],mark.reject);
    for (const lane of mark.lanes) assert.ok(group.proxies.includes(lane.root));
    for(const name of raw) assert.ok(group.proxies.includes(name));
  }
  assert.equal(groups.find(g=>g.type==='url-test').interval,600);
}
let comparisons=0;
for(const [track, entries] of Object.entries({main:release.entries,'ipv4-only':release.variants['ipv4-only'].entries})) {
  const all={...entries,openwrt:release.openwrt.entries[track],projectClash:release.projectClash.entries[track]};
  const manifest=require('../harness/releases/'+(track==='main'?'v14.3.0-rc.29':'v14.3.0-ipv4-only-rc.20')+'.json');
  for(const [client,file] of Object.entries(all)) {
    const source=record?cp.execFileSync('git',['show',baseline+':'+file],{cwd:root,maxBuffer:8*1024*1024}):fs.readFileSync(path.join(root,file));
    const original=manifest.assets.find(a=>a.name===path.basename(file));
    if(record) assert.equal(hash(source),original.sha256);
    if(file.endsWith('.conf')) {
      let prior = source.toString('utf8');
      if (snssdkRevision && !record && !recordProof) prior = snssdk.shadowrocket(prior);
      if (awemeRevision && !record && !recordProof) prior = aweme.shadowrocket(prior);
      if (oracleRevision && !record && !recordProof) prior = oracle.shadowrocket(prior);
      if (nvidiaRevision && !record && !recordProof) prior = nvidiaConfPrevious(prior);
      if (compactRevision && !record && !recordProof) prior = compact.previous(file, prior);
      if (globalRevision && !record && !recordProof) prior = globalBaseline.shadowrocket(prior);
      if (qqMediaRevision && !record && !recordProof) {
        for (const cidr of qqCidrs) {
          const row = qqRule(cidr, 'PROTOCOL');
          const eol = prior.includes(row+'\r\n') ? '\r\n' : '\n';
          assert.equal(prior.split(row+eol).length, 2);
          prior = prior.replace(row+eol, '');
        }
      }
      const digest = hash(prior);
      if (recordCurrent || recordProof) expected[file] = digest;
      else if (!record) assert.equal(digest, expected[file], file);
      comparisons++;
      continue;
    }
    const ctx=vm.createContext({console:{log(){}}});
    vm.runInContext(source.toString(),ctx);
    const apply=input=>JSON.parse(JSON.stringify(ctx.main(input,'Dual fallback fixture')));
    const modes=track==='ipv4-only'?['ipv4-only']:(client==='openwrt'?['ipv4-local','dual-stack']:['auto','ipv4-local','dual-stack']);
    for(const mode of modes) for(const [kind,fixture] of Object.entries(fixtures)) {
      const input={...fixture,...(mode==='ipv4-only'?{}:{'x-routeweaver':{'network-mode':mode}})};
      const cfg=apply(input), key=[track,client,mode,kind].join('/');
      if(record || recordCurrent || recordProof) {
        expected[key]=protectedConfig(cfg);
        if (recordProof) {
          assert.deepEqual(apply(cfg),cfg,key+' idempotence');
          checkGroups(cfg,input);
          layouts[key] = hash(JSON.stringify(cfg));
        }
      } else {
        const prior = globalRevision ? globalBaseline.ruleMode(cfg) :
          release.currentRevision === 'routing-reaudit-r1' || qqMediaRevision ? beforeRoutingReaudit(cfg, client) : cfg;
        if (qqMediaRevision) beforeQQMediaDirect(prior, client);
        if (snssdkRevision) snssdk.ruleMode(prior);
        if (awemeRevision) aweme.ruleMode(prior);
        if (oracleRevision) oracle.ruleMode(prior);
        if (nvidiaRevision) nvidiaRuleMode(prior);
        if (compactRevision) compact.ruleMode(prior);
        assert.equal(protectedConfig(prior),expected[key],key+' protected policy');
        assert.deepEqual(apply(cfg),cfg,key+' idempotence');
        checkGroups(cfg,input);
        if (captureLayout) layouts[key] = hash(JSON.stringify(cfg));
        else assert.equal(hash(JSON.stringify(prior)), layouts[key], key + ' full merged-primary configuration');
      }
      comparisons++;
    }
    if(!record && client==='openwrt' && track==='main') {
      for(const n of [4,50,100,300,500,512]) {
        const input={proxies:Array.from({length:n},(_,i)=>node('Fixture '+i,i))};
        checkGroups(apply(input),input);
      }
    }
  }
}
if(recordProof) {
  assert.equal(rustdeskDohRevision || process.argv.includes('--force-proof'), true, 'Update currentRevision or pass --force-proof');
  fs.writeFileSync(recordProof,JSON.stringify({baseline:release.currentRevision,protected:expected,layouts},null,2)+'\n');
} else {
  if(record || recordCurrent) fs.writeFileSync(receipt,JSON.stringify({baseline:recordCurrent?'current-source':baseline,protected:expected},null,2)+'\n');
  else assert.equal(comparisons,Object.keys(expected).length);
  if(captureLayout) fs.writeFileSync(layoutReceipt, JSON.stringify(layouts,null,2)+'\n');
}
console.log((record||recordProof?'Recorded':'Verified')+' '+comparisons+' protected outputs and both release tracks.');
