'use strict';

const assert = require('node:assert/strict');
const { route, routeSlow } = require('../releases/v14.3/tests/current-fixture.cjs');

const flow = { host: 'fixture.example', ip: '100.64.0.2', protocol: 'TCP' };
const model = {
  config: { 'x-v14-generated': { tailscalePublicProvider: 'tail' } },
  rules: ['RULE-SET,tail,Tail', 'RULE-SET,domains,Domains', 'MATCH,Default'],
  sources: new Map([['tail', ['100.64.0.0/24']], ['domains', ['DOMAIN,fixture.example']]]),
};

function check(policy) {
  assert.equal(routeSlow(model, flow).policy, policy);
  assert.equal(route(model, flow).policy, policy);
}

check('Tail');
model.sources.get('tail')[0] = '100.65.0.0/24';
check('Domains');
model.sources.set('domains', ['DOMAIN,other.example']);
check('Default');
model.rules[2] = 'MATCH,Updated';
check('Updated');
console.log('Current routing fixture follows edited rules and provider rows.');
