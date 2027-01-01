> **纯 IPv4 版**。十三份 JS 入口均支持 AI 与视频独立的三档故障转移。FlClash 请先[按版本选择内核](../../docs/guides/FlClash双内核.md)。 [故障转移](../../docs/guides/故障转移.md)

**通用 DIRECT 拨号走三路直连 DoH（已附加 IPv4/SVCB/HTTPS 过滤），校园网 `edu.cn` / `ac.cn` 优先 `system://` 并自动回退至同组 DoH。** 若校园网私有内网域名仅存于本地 DNS 且当前系统 DNS 不可用（或被客户端系统 DNS 接管写成 TUN 地址），对应纯内网记录将无法解析，需要可用 IPv4 系统 DNS 并关闭覆盖系统 DNS 的客户端选项。业务 DNS 使用标准 DoH/443，原版核心 56 份合成解析与 78 项隔离核心回放通过，设备验收待补。 [DNS 迁移与回滚](../../docs/guides/业务DoH迁移.md)

<!-- ARCHITECTURE_AUDIT_CURRENT:BEGIN -->
> **历史架构审计基线 architecture-audit-r1（2026-11-01）**。两轨七客户端的当时源码、有限静态清单及隔离 Windows 核心已验证；跨端设备、原生 auto 能力和真实 AI 账号任务未验收。
> 本轮未安装脚本、改动现用客户端、重启服务或发布 GitHub。历史 rc.5–rc.8 段落及旧回执仅作当时记录，不认证本轮新字节。
> 审计资料 [全架构审计与修复](../../docs/reports/v14.3/全架构审计与修复.md) · [手动部署与验证](../../docs/guides/本轮修复手动部署.md)。该候选使用 `tools/verify-current-audit.py` 和 `tools/package-architecture-audit.py`，不重签旧正式发布链。
<!-- ARCHITECTURE_AUDIT_CURRENT:END -->

# V14.3 独立纯 IPv4 版

公开预发布见[版本与下载](../../README.md#版本与下载)中的「纯 IPv4 版」。活动链的探测间隔 3 秒，超时 3 秒。每个客户端在本目录使用一份独立导入文件。

本机直连目标、连接代理服务器都限定 IPv4。代理服务器往后的出口与远端 DNS 地址族由服务器决定。三档备用按同一纯 IPv4 配置拨号。

公司、共享基础设施、国内、未知流量的分组和顺序、公共组手动选择、业务组 DIRECT、DNS 跟组、UDP 防回落及固定规则来源沿用主版。

| 客户端 | 导入文件 |
|---|---|
| Windows FlClash | [≤ 0.9.5 · Mihomo](src/windows/v14.3-windows-flclash-ipv4-only.js) · [≥ 0.9.6 · Concord](src/windows/v14.3-windows-flclash-concord-ipv4-only.js) |
| Ubuntu FlClash | [≤ 0.9.5 · Mihomo](src/linux/v14.3-linux-flclash-ipv4-only.js) · [≥ 0.9.6 · Concord](src/linux/v14.3-linux-flclash-concord-ipv4-only.js) |
| Android FlClash | [≤ 0.9.5 · Mihomo](src/android/v14.3-android-flclash-ipv4-only.js) · [≥ 0.9.6 · Concord](src/android/v14.3-android-flclash-concord-ipv4-only.js) |
| iOS Clash Mi | [Clash Mi JS](src/ios/v14.3-clashmi-domestic-protocol-r1-ipv4-only.js) |
| Windows Clash Verge Rev | [Clash Verge JS](src/clash-verge/v14.3-clash-verge-ipv4-only.js) |
| macOS FlClash | [≤ 0.9.5 · Mihomo](src/macos/v14.3-macos-flclash-ipv4-only.js) · [≥ 0.9.6 · Concord](src/macos/v14.3-macos-flclash-concord-ipv4-only.js) |
| macOS Clash Mi | [Mac Clash Mi JS](src/macos/v14.3-macos-clashmi-ipv4-only.js) |
| iOS Shadowrocket | [Shadowrocket conf](src/ios/v14.3-shadowrocket-ipv4-only.conf) |
| ProjectClash（iPhone、iPad、Mac、Apple TV） | [ProjectClash JS](src/projectclash/v14.3-projectclash-ipv4-only.js) · [导入说明](../../docs/guides/ProjectClash使用说明.md) |

## Mihomo JS 行为

JS 强制 `ipv6: false`、`dns.ipv6: false`，移除 IPv6 Fake-IP 池和 TUN IPv6 接口地址。原节点、内联节点和 provider 刷新成员统一使用 `ip-version: ipv4`，且强制表达式在原 provider 表达式后执行。入口始终执行纯 IPv4，需要核心支持 provider override-expr。

业务 DNS 保留原策略组及 AAAA/SVCB/HTTPS 过滤。节点引导继续使用原独立上游。通用 DIRECT 与明确直连域名使用三路 DoH（`223.5.5.5`、`223.6.6.6`、`doh.pub`）并过滤 AAAA/SVCB/HTTPS；`edu.cn` 与 `ac.cn` 优先 `system://` 并回退同组 DoH（过滤同样适用且不被 `ipv4-lan-dns` 覆盖）；桌面纯 IPv4 入口不保留 IPv6 校园网 TUN 旁路前缀。首段增加不触发解析的 IPv6 全地址拒绝，阻止到达核心的 IPv6 字面量 TCP/UDP；显式 hosts 的双栈列表保留 IPv4，IPv6-only 映射和关联别名拒绝。系统 hosts 不再读取，避免未受覆写管理的 IPv6 映射重新引入 IPv6。

### 全机纯 IPv4 的客户端设置

导入此入口后，在客户端关闭核心 IPv6 和 DNS IPv6，关闭会覆盖本脚本的额外 DNS 配置；TUN 严格路由继续开启。核对 App 最终合并配置，不能只看 JS 文件。**本轮没有改动运行中的客户端或系统网卡。**

`ipv6: false` 可能同时关闭客户端的 IPv6 TUN 接管，因此保留 `::/0` 路由字段并不能证明物理 IPv6 已被阻止。若要求设备所有流量都纯 IPv4，还须在 App 的 VPN/防旁路设置阻止 IPv6，或在所用物理网卡/路由器禁用 IPv6。仅开系统代理不能接管任意应用的 UDP、DNS 和 IPv6。

局域网 `system`/DHCP DNS 的服务器地址由宿主决定。输入配置中的 `ipv4-lan-dns` 仅用于局域网 DNS 策略项。DIRECT 拨号仍由设备当前生效的系统 DNS 解析。下面的配置示意使用局域网 IPv4 地址。

```yaml
x-routeweaver:
  ipv4-lan-dns:
    - 192.168.1.1
```

只有原来走 `system` 的局域网 DNS 策略条目采用此地址。公司和国内 DNS 仍按原组查询。设备生效的 DNS 服务器及网络传输地址族以 App 和物理网络设置为准。

## Shadowrocket 必须额外处理节点

conf 关闭 `ipv6`、保留 `prefer-ipv6 = false` 并增加 IPv6 目的拒绝，其余规则保持。**配置文件不能可靠强制订阅节点域名解析与节点 socket 的地址族。**使用纯 IPv4 节点地址，并在 Shadowrocket 中关闭节点域名的 IPv6 解析；订阅刷新后也要核对。只有 conf 不足以认证本机到节点纯 IPv4。未做 Shadowrocket 原生实机验收。

## 验证与再生成

清单在 `MANIFEST.json`，逐个绑定原入口、生成入口和生成工具的 SHA256。`validation/static.json`、`validation/native.json` 分别记录分流/幂等与本机隔离核心结果；Node/QuickJS/Boa、Windows 回环、手机/Mac、真实 TUN/媒体与公网 IPv6 独立计数。

在源码包根目录或项目根运行：

```sh
node tools/build-ipv4-only.cjs --check
node tools/test-ipv4-only.cjs
node tools/test-ipv4-only.cjs <routeweaver-engine-check.exe>
node tools/native-ipv4-only.cjs <isolated-replay-core.exe>
python tools/package-ipv4-only.py
```

源码包包含生成器、适配源码、七份绑定的既有自包含入口与新入口，支持在隔离目录重新生成和静态复验。它是本次增量的回放包，不重新认证原版整个项目的设备范围。原生实验只使用自有 TCP/UDP/DNS 回环服务，显式关闭 TUN，不使用真实节点、订阅和运行控制器。ZIP 附 SHA256、逐成员清单、许可与上游声明。

当前环境连接 `::1` 的阳性对照被 `EACCES` 拦截；该限制保留在原生回执，IPv6 服务零命中不能单独证明可用双栈网络下的拒绝效果。成功的 IPv4 连接、地址族强制与失败闭合分别有静态/核心证据；真实双栈物理网络仍待设备验证。

字段依据：[Mihomo 节点 ip-version](https://wiki.metacubex.one/config/proxies/#ip-version)、[provider 覆盖顺序](https://wiki.metacubex.one/config/proxy-providers/#overrideoverride-expr)、[DNS 附加参数](https://wiki.metacubex.one/config/dns/#附加参数)、[TUN IPv6 条件](https://wiki.metacubex.one/en/config/inbound/tun/#inet6-address)。
