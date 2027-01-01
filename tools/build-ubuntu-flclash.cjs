'use strict';
// Compile the same reviewed desktop rules for Linux without a second policy fork.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname,'..');
const release = require('../CURRENT_RELEASE.json');
const {renameMain,wechatProcesses,rustdeskProcesses,sunloginProcesses} =
  require('../releases/v14.3/tools/lib/compile-entries.cjs');
const {processRules} = require('../releases/v14.3/tools/lib/tailscale-policy.cjs');
const read = file => fs.readFileSync(path.join(root,file),'utf8');
const check = process.argv.includes('--check');
const adapter = read('tools/ubuntu-flclash-adapter.js');
const fields = [
  ['"processRules":',processRules.windows,['PROCESS-NAME,tailscaled','PROCESS-NAME,tailscale']],
  ['const V14_WECHAT_PROCESSES = ',wechatProcesses.windows,['wechat','qq']],
  ['const V14_RUSTDESK_PROCESSES = ',rustdeskProcesses.windows,['rustdesk']],
  ['const V14_SUNLOGIN_PROCESSES = ',sunloginProcesses.windows,['sunloginclient']],
];
function replaceOne(source, from, to) {
  assert.equal(source.split(from).length,2,'Desktop policy changed at '+from);
  return source.replace(from,to);
}
for (const track of ['main','ipv4-only']) {
  const desktop = (track === 'main' ? release : release.variants[track]).entries.windows;
  const sources = {mihomo:desktop, concord:release.flClashConcord.entries[track].windows};
  for (const [engine,source] of Object.entries(sources)) {
    const file = release.ubuntuFlClash.entries[track][engine];
    const suffix = track === 'main' ? '' : '-ipv4-only';
    const flavor = engine === 'concord' ? '-concord' : '';
    assert.equal(file,'releases/v14.3'+suffix+'/src/linux/v14.3-linux-flclash'+flavor+suffix+'.js');
    let policy = renameMain(read(source),'v14LinuxPolicy');
    for (const [key,from,to] of fields)
      policy = replaceOne(policy,key+JSON.stringify(from),key+JSON.stringify(to));
    policy = replaceOne(policy,'priorMarker.platform === "desktop"',
      '["desktop","linux-flclash"].includes(priorMarker.platform)');
    policy = replaceOne(policy,'platform: "desktop"','platform: "linux-flclash"');
    policy = replaceOne(policy,'Windows/Android device TUN','Ubuntu device TUN');
    const code = '// RouteWeaver · Ubuntu / Linux · FlClash · '+engine+' · '+track+'\n'+policy.trimEnd()+'\n\n'+adapter;
    assert.equal((code.match(/^function main\(/gm)||[]).length,1);
    assert.ok(Buffer.byteLength(code)<=131072,'128 KiB limit for '+file);
    if (check) assert.ok(fs.readFileSync(path.join(root,file)).equals(Buffer.from(code)),file+' is stale');
    else {
      fs.mkdirSync(path.dirname(path.join(root,file)),{recursive:true});
      fs.writeFileSync(path.join(root,file),code);
    }
  }
}
console.log('Ubuntu FlClash entries '+(check ? 'verified' : 'built')+' for both cores and tracks.');
