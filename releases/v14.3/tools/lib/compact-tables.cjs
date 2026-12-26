'use strict';
// A small shared dictionary for the serialized JSON only. Entries are literal
// fragments, never rules. A single pass also escapes a literal tilde, so a
// fragment that looks like a token always round-trips without recursion.
const assert = require('node:assert/strict');
const fragments = [
  '~', '.100.in-addr.arpa', '.in-addr.arpa', '\\nDOMAIN-SUFFIX,', '\\nDOMAIN,',
  '.file.myqcloud.com', 'epicgames-download', '-epicgames-', '0scholar.google.',
  '.download.prss.microsoft.com', '.microsoft.com', '.googleapis.com',
  '.webpubsub.azure.com', 'chatgpt-async-webps-prod-eastus-', '.akamaized.net',
  '.akadns.net', '.apple.com', '.google.com', '.0.0.0.0.0.0.0.0',
  '","sets":[', '],"seeds":[', '{"name":"', '],"exact":[', '"behavior":"domain","payloadText":"',
  '.com', '.net', '.org', '.cn', '","0', '","1', '","', '\\n+.', '\\n',
  'microsoft', 'google', 'apple', 'azure', 'icloud', 'cloudflare', 'download',
  '.windows.', 'redirector', 'gstatic'
];
// 48..90 are printable ASCII, with no quotes, backslashes or token prefix.
assert.ok(fragments.length <= 43 && new Set(fragments).size === fragments.length);
const tokens = new Map(fragments.map((part, i) => [part, '~' + String.fromCharCode(48 + i)]));
const pattern = new RegExp(fragments.map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'g');
function compact(table) {
  const json = JSON.stringify(table);
  const packed = json.replace(pattern, part => tokens.get(part));
  assert.equal(packed.replace(/~(.)/g, (_, k) => fragments[k.charCodeAt(0) - 48]), json);
  return 'v14Table(' + JSON.stringify(packed) + ')';
}
module.exports = {compact, fragments};
