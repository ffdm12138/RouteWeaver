const RW_OPENWRT_DEVICE_FIELDS = [
  "tun", "iptables", "ebpf", "auto-redir", "interface-name", "routing-mark",
  "port", "socks-port", "mixed-port", "redir-port", "tproxy-port", "listeners", "tunnels",
  "allow-lan", "bind-address", "lan-allowed-ips", "lan-disallowed-ips", "skip-auth-prefixes",
  "external-controller", "external-controller-tls", "external-controller-unix", "external-controller-pipe",
  "external-controller-cors", "external-ui", "external-ui-name", "external-ui-url", "secret",
];

const RW_OPENWRT_QQ_MEDIA_DIRECT = {
  schema: 1,
  ipv4Destinations: ["111.51.129.0/24", "120.233.38.0/24"],
  protocol: "udp",
  port: 443,
};

function rwOpenWrtQQMediaDirect(config, source) {
  const scope = RW_OPENWRT_QQ_MEDIA_DIRECT;
  config["x-routeweaver-qq-media-direct"] = v14Copy(scope);
  if (source === undefined) return;
  if (typeof source !== "string" || !/^(10\.|172\.(1[6-9]|2[0-9]|3[01])\.|192\.168\.)/.test(source) ||
      !/^(0|[1-9][0-9]{0,2})(\.(0|[1-9][0-9]{0,2})){3}$/.test(source) || source.split(".").some(octet => +octet > 255)) {
    v14Fail("qq-media-direct-source 需要私有 IPv4。");
  }

  const catchall = config.rules.findIndex(rule => rule.startsWith("AND,((NETWORK,UDP),(NOT,((IN-TYPE,INNER)))),"));
  if (catchall < 0) v14Fail("无法定位 OpenWrt UDP 兜底规则。");
  const addresses = scope.ipv4Destinations.map(cidr => `(IP-CIDR,${cidr},no-resolve)`).join(",");
  config.rules.splice(catchall, 0, `AND,((SRC-IP-CIDR,${source}/32),(OR,(${addresses})),(NETWORK,UDP),(DST-PORT,${scope.port})),DIRECT`);
}

function main(input, profileName) {
  if (!v14Object(input)) v14Fail("OpenWrt 覆写需要配置对象。");
  const prepared = v14Copy(input);
  const options = v14Object(prepared["x-routeweaver"]) ? prepared["x-routeweaver"] : {};
  for (const key of RW_OPENWRT_DEVICE_FIELDS) delete prepared[key];
  if (!RW_OPENWRT_IPV4_ONLY) {
    const prior = prepared["x-v14-generated"];
    const mode = options["network-mode"] || (prior?.platform === "openwrt" && prior.networkMode) || "ipv4-local";
    if (mode !== "ipv4-local" && mode !== "dual-stack") v14Fail("OpenWrt 主版支持 ipv4-local 和 dual-stack。");
    prepared["x-routeweaver"] = {...options, "network-mode": mode};
  }

  const config = v14OpenWrtPolicy(prepared, profileName);
  for (const key of RW_OPENWRT_DEVICE_FIELDS) delete config[key];
  delete config.dns.listen;
  delete config.dns["x-clash-ssid-nameservers"];
  config["find-process-mode"] = "off";
  config.rules = config.rules.filter(rule => !/(?:^|[(,])PROCESS-(?:NAME|PATH)(?:-REGEX|-WILDCARD)?,/.test(rule));

  // dnsmasq and mDNS answer local requests before they reach the core.
  // If forwarded anyway, finish locally without re-entering dnsmasq.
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
  // OpenClash treats an explicit #DIRECT here as proxied and appends plain DNS.
  // With respect-rules off, the same DoH endpoints dial directly without a tag.
  config.dns["proxy-server-nameserver"] = config.dns["proxy-server-nameserver"].map(server =>
    server.replace(/#DIRECT(&|$)/, (_, suffix) => suffix ? "#" : ""));
  config["x-routeweaver-native-direct"] = v14Copy(RW_OPENWRT_NATIVE_DIRECT);
  rwOpenWrtQQMediaDirect(config, options["qq-media-direct-source"]);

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
