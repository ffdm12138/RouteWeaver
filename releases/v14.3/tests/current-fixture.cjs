'use strict';

const { isIP } = require('node:net');
const sealed = require('./fixture.cjs');

function cidrRule(row) {
  if (row.includes(',') || !row.includes('/')) return row;
  const family = isIP(row.split('/')[0]);
  return family ? (family === 6 ? 'IP-CIDR6,' : 'IP-CIDR,') + row : row;
}

// These models have no OS process metadata. Keep the original rule indices and
// let the real core replay handle process identification.
const usesProcess = rule => rule.startsWith('PROCESS-') || rule.includes('(PROCESS-NAME,');
const modelCache = new WeakMap();
const dnsWithoutBareWildcard = new WeakMap();

function sameRows(current, saved) {
  if (!current || !saved) return current === saved;
  return current.length === saved.length && current.every((row, index) => row === saved[index]);
}

// The sealed matcher predates SRC-PORT. Resolve literal source ports to
// boolean subrules, preserving rule indices and the original reported rule.
function sourceConditions(rule, sourcePort) {
  return rule.includes('(SRC-PORT,') ? rule.replace(/\(SRC-PORT,(\d+)\)/g,
    (_, number) => Number(number) === sourcePort ? '(MATCH)' : '(NOT,((MATCH)))') : rule;
}

function prepareModel(model, name, tail, sourcePort) {
  const rules = model.rules.map(rule => usesProcess(rule)
    ? 'NOT,((MATCH)),' + sealed.split(rule).at(-1) : sourceConditions(rule, sourcePort));
  if (!tail?.length) return { ...model, rules };
  const normalized = tail.map(cidrRule);
  const sourceMap = model.sources;
  const sources = {
    has: key => sourceMap.has(key),
    get: key => key === name ? normalized : sourceMap.get(key),
  };
  return { ...model, rules, sources };
}

function currentModel(model, useCache, sourcePort) {
  const name = model.config?.['x-v14-generated']?.tailscalePublicProvider;
  const tail = name ? model.sources.get(name) : undefined;
  if (!useCache || sourcePort !== undefined) return prepareModel(model, name, tail, sourcePort);
  const cached = modelCache.get(model);
  if (cached && cached.name === name && cached.sources === model.sources
      && sameRows(model.rules, cached.rules) && sameRows(tail, cached.tail)) {
    return cached.prepared;
  }
  const prepared = prepareModel(model, name, tail);
  modelCache.set(model, {
    name,
    rules: model.rules.slice(),
    sources: model.sources,
    tail: tail?.slice(),
    prepared,
  });
  return prepared;
}

function dnsPolicyFor(model, host) {
  const entries = model.config?.dns?.['nameserver-policy'];
  if (!host.includes('.') || !entries || !Object.hasOwn(entries, '*')) return sealed.dnsPolicyFor(model, host);
  // The frozen fixture treats the bare wildcard as spanning dots. In Mihomo it covers one label.
  let policy = dnsWithoutBareWildcard.get(entries);
  if (!policy) {
    const { '*': singleLabel, ...qualified } = entries;
    policy = qualified;
    dnsWithoutBareWildcard.set(entries, policy);
  }
  return sealed.dnsPolicyFor({ ...model, config: { ...model.config, dns: {
    ...model.config.dns, 'nameserver-policy': policy,
  } } }, host);
}

function route(model, flow, options, fast) {
  const run = fast ? sealed.route : sealed.routeSlow;
  const result = run(currentModel(model, fast, flow.sourcePort), flow, options);
  return {...result, rule: model.rules[result.index]};
}

module.exports = {
  ...sealed,
  dnsPolicyFor,
  cidrRule,
  matches: (rule, flow, model) => !usesProcess(rule) && sealed.matches(sourceConditions(cidrRule(rule), flow.sourcePort), flow, model),
  route: (model, flow, options) => route(model, flow, options, true),
  routeSlow: (model, flow, options) => route(model, flow, options, false),
};
