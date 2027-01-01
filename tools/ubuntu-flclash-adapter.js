// FlClash on Ubuntu assigns its own TUN device, stack and automatic routes.
// Do not migrate a foreign interface, firewall mark, routing table or UID filter.
function main(input, profileName) {
  if (!v14Object(input)) v14Fail("FlClash Linux 覆写输入必须是配置对象。");
  const prepared = Object.assign({}, input);
  const tun = v14Object(input.tun) ? input.tun : {};
  prepared.tun = {"auto-detect-interface":true};
  // Let the shared policy inspect any stale route exclusions and report them.
  for (const key of ["enable", "auto-route", "stack", "mtu", "route-address-set", "route-exclude-address",
    "route-exclude-address-set", "inet4-route-address", "inet6-route-address",
    "inet4-route-exclude-address", "inet6-route-exclude-address"]) {
    if (Object.prototype.hasOwnProperty.call(tun, key)) prepared.tun[key] = tun[key];
  }
  for (const key of ["android", "extension", "interface-name", "routing-mark", "routeweaver-local-family"])
    delete prepared[key];
  const config = v14LinuxPolicy(prepared, profileName);
  // Stock Linux cores have no custom family detector. Keep hostname recovery
  // and the selected DNS mode without asking the app for a nonstandard field.
  delete config["routeweaver-local-family"];
  const marker = config["x-v14-generated"];
  marker.platformRevision = "ubuntu-flclash-r1";
  marker.ubuntu = {client:"FlClash", tunOwner:"application", deviceAcceptance:"NOT_RUN"};
  return config;
}
