'use strict';
// Compare the delivered Ubuntu entry to the same generation of our desktop policy.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.resolve(__dirname, '..');
const release = require('../CURRENT_RELEASE.json');
const entries = release.ubuntuFlClash?.entries;
assert.ok(entries, 'missing Ubuntu entry matrix');
const nodes = [
  {name:'server-a',type:'socks5',server:'192.0.2.4',port:1080,udp:true},
  {name:'server-b',type:'socks5',server:'192.0.2.5',port:1080,udp:true,'dialer-proxy':'server-a'}
];

function run(file) {
  const source = fs.readFileSync(path.join(root,file),'utf8');
  const context = vm.createContext({console:{log(){}}});
  vm.runInContext(source,context,{timeout:3000});
  return input => JSON.parse(JSON.stringify(context.main(input, 'Ubuntu test')));
}

const nonProcess = config => config.rules.filter(rule => !rule.includes('PROCESS-'));
const inputFor = mode => ({proxies:structuredClone(nodes),'x-routeweaver':{'network-mode':mode}});
let count = 0;
for (const [track,suffix] of [['main',''],['ipv4-only','-ipv4-only']]) {
  for (const engine of ['mihomo','concord']) {
    const file = entries[track][engine];
    const concord = engine === 'concord';
    assert.equal(file, 'releases/v14.3'+suffix+'/src/linux/v14.3-linux-flclash'+(concord ? '-concord' : '')+suffix+'.js');
    const windows = (track==='main' ? release : release.variants[track]).entries.windows;
    const baseline = run(concord ? release.flClashConcord.entries[track].windows : windows);
    const apply = run(file);
    const first = apply({proxies:structuredClone(nodes)});
    assert.deepEqual(apply(first),first);
    assert.equal(first['x-v14-generated'].platform,'linux-flclash');
    assert.equal(first.ipv6,track==='main');
    assert.throws(()=>apply(null));
    assert.throws(()=>apply({proxies:[nodes[0],nodes[0]]}));
    for (const mode of track === 'main' ? ['dual-stack','ipv4-local','auto'] : ['ipv4-only']) {
      const input = inputFor(mode);
      const expected = baseline(inputFor(mode));
      const result = apply(input);
      assert.deepEqual(input,inputFor(mode));
      assert.deepEqual(apply(result),result, file+' reapply '+mode);
      const marker = result['x-v14-generated'];
      assert.equal(marker.platform,'linux-flclash');
      assert.equal(marker.engine==='concord',concord);
      assert.equal(result.ipv6,track==='main');
      assert.equal(result.dns.ipv6,track==='main' && mode!=='ipv4-local');
      assert.equal(result['routeweaver-local-family'],undefined);
      for (const key of ['proxies','proxy-groups','rule-providers','dns','sniffer','hosts','proxy-providers']) {
        assert.deepEqual(result[key],expected[key],file+' '+key+' '+mode);
      }
      assert.deepEqual(nonProcess(result),nonProcess(expected));
      assert.equal(result['find-process-mode'],'strict');
      assert(!result.rules.some(rule=>rule.includes('PROCESS-') && /[.]exe\b|\.app\/|com\.tencent/i.test(rule)));
      for(const exe of ['tailscaled','tailscale']) {
        const pos = result.rules.indexOf('PROCESS-NAME,'+exe+',DIRECT');
        assert(pos>=0 && pos<result.rules.findIndex(rule=>rule.includes('v14-domains-cn')));
      }
      for(const exe of ['wechat','qq','rustdesk','sunloginclient']) {
        assert(result.rules.includes('AND,((DOMAIN-REGEX,^$),(IP-CIDR,0.0.0.0/0,no-resolve),(PROCESS-NAME,'+exe+')),国内网站'));
      }
      assert.deepEqual(result.tun['dns-hijack'],['any:53','tcp://any:53']);
      assert.equal(result.tun['strict-route'],true);
      assert.equal(result.tun['auto-detect-interface'],true);
      for (const key of ['enable','auto-route','device','stack','auto-redirect','file-descriptor']) {
        assert(!Object.hasOwn(result.tun,key));
      }
      if (concord) assert(!Object.hasOwn(result.tun,'inet6-address'));
      assert.deepEqual(result.tun['route-exclude-address'], expected.tun['route-exclude-address']);
      assert.deepEqual(result.tun['route-address'],expected.tun['route-address']);
      const moved = {...input, 'interface-name':'Wi-Fi','routing-mark':4,android:{},extension:{},
        tun:{enable:false,stack:'mixed','auto-route':false,device:'utun3','auto-redirect':true,
          'file-descriptor':7,'include-android-user':[0],'exclude-package':['com.android.settings'],
          'iproute2-rule-index':9001,'exclude-uid':[1000],'auto-detect-interface':false,
          'inet6-address':['fd12::1234/126'],'route-exclude-address':['0.0.0.0/0']}};
      const clean = apply(moved);
      // Concord owns the TUN stack. The legacy Mihomo engine retains an explicit stack.
      assert.deepEqual(clean.tun,{...result.tun,enable:false,'auto-route':false,...(concord ? {} : {stack:'mixed'})});
      for(const key of ['android','extension','interface-name','routing-mark']) assert(!Object.hasOwn(clean,key));
      assert.deepEqual(apply(clean),clean);
      assert.equal(moved.tun.device,'utun3');
      if (process.argv[2] === '--engines') {
        const code = 'var console={log:function(){}};\n' + fs.readFileSync(path.join(root,file),'utf8') +
          '\n;JSON.stringify(main(' + JSON.stringify(input) + ',"Ubuntu test"))';
        for (const engine of ['quickjs','boa']) {
          const reply = require('node:child_process').execFileSync(process.argv[3],[engine], {
            input:JSON.stringify({code})+'\n',encoding:'utf8',timeout:45000,maxBuffer:8*1024*1024,windowsHide:true,
          });
          const envelope = JSON.parse(reply);
          assert.equal(envelope.ok,true,envelope.error);
          assert.deepEqual(JSON.parse(envelope.result),result,engine+' '+file+' '+mode);
        }
      }
      if (process.argv[2] === '--fixtures') {
        const name = engine+'-'+track+'-'+mode+'.yaml';
        fs.writeFileSync(path.join(process.argv[3],name),JSON.stringify(result),{flag:'wx'});
      }
      count++;
    }
  }
}
console.log('Ubuntu FlClash: '+count+' platform, wire, policy and reapply checks passed.');
