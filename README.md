# RouteWeaver

业务组可跟随「高纯净度AI用」或「高网速视频用」，也可固定节点、直连或拒绝。两个公共组各自拥有一个主节点和三档备用。 [使用说明](docs/guides/使用说明.md)

跨平台分流覆写，每个网络版本提供十三份 JS 和一份 Shadowrocket 原生配置。**FlClash 0.9.5 及以前用原文件，0.9.6 起选文件名带 `-concord` 的脚本。** [按版本和系统选文件](docs/guides/FlClash双内核.md)

## 版本与下载

| 版本 | 本地入口 | GitHub 预发布 |
|---|---|---|
| 支持 IPv6 的主版 | [各客户端导入文件](releases/v14.3/README.md) | [主版 v14.3.0-rc.55](https://github.com/ffdm12138/RouteWeaver/releases/tag/v14.3.0-rc.55) |
| 纯 IPv4 版 | [各客户端导入文件](releases/v14.3-ipv4-only/README.md) | [纯 IPv4 v14.3.0-ipv4-only-rc.46](https://github.com/ffdm12138/RouteWeaver/releases/tag/v14.3.0-ipv4-only-rc.46) |

苹果国内和国际业务统一使用「苹果服务」，默认直连。GitHub 和微软国际服务跟随「微软国际」，默认走「高网速视频用」。微软中国区服务、清单内的更新下载地址、B 站国内视频和已识别的 QQ 媒体上传跟随「国内网站」，默认直连。B 站海外业务保留「哔哩国际」。

两条发布线的 JS 都支持三档原生故障转移。规则模式下直接在前两张卡各选主节点，再按需配置各自的三档备用。OpenWrt 探测间隔 15 秒，其他入口 3 秒；单次超时均为 3 秒。 [故障转移说明](docs/guides/故障转移.md)

## 全局模式

要让普通新连接统一走一个出口，在客户端切到「全局」。末尾的「全局模式」默认跟随「高纯净度AI用」和它的备用，也能改选视频组、直连、拒绝或单个节点。切回「规则」即恢复业务分流。[使用边界与验证](docs/guides/FlClash双内核.md#全局模式)

## 主版快速导入

| 客户端 | 直接导入 | 使用说明 |
|---|---|---|
| Windows FlClash | [≤ 0.9.5 · Mihomo](releases/v14.3/src/windows/v14.3-windows-flclash.js) · [≥ 0.9.6 · Concord](releases/v14.3/src/windows/v14.3-windows-flclash-concord.js) | [说明](docs/guides/FlClash双内核.md) |
| Ubuntu FlClash | [≤ 0.9.5 · Mihomo](releases/v14.3/src/linux/v14.3-linux-flclash.js) · [≥ 0.9.6 · Concord](releases/v14.3/src/linux/v14.3-linux-flclash-concord.js) | [说明](docs/guides/Ubuntu-FlClash.md) |
| Android FlClash | [≤ 0.9.5 · Mihomo](releases/v14.3/src/android/v14.3-android-flclash.js) · [≥ 0.9.6 · Concord](releases/v14.3/src/android/v14.3-android-flclash-concord.js) | [说明](docs/guides/FlClash双内核.md) |
| iOS Clash Mi | [v14.3-clashmi-domestic-protocol-r1.js](releases/v14.3/src/ios/v14.3-clashmi-domestic-protocol-r1.js) | [说明](docs/guides/ClashMi使用说明.md) |
| iOS Shadowrocket | [v14.3-shadowrocket.conf](releases/v14.3/src/ios/v14.3-shadowrocket.conf) | [说明](docs/guides/使用说明.md) |
| macOS FlClash | [≤ 0.9.5 · Mihomo](releases/v14.3/src/macos/v14.3-macos-flclash.js) · [≥ 0.9.6 · Concord](releases/v14.3/src/macos/v14.3-macos-flclash-concord.js) | [说明](docs/guides/FlClash双内核.md) |
| macOS Clash Mi | [v14.3-macos-clashmi.js](releases/v14.3/src/macos/v14.3-macos-clashmi.js) | [说明](docs/guides/MacBook使用说明.md) |
| Windows Clash Verge Rev | [v14.3-clash-verge.js](releases/v14.3/src/clash-verge/v14.3-clash-verge.js) | [说明](docs/guides/ClashVerge使用说明.md) |
| ProjectClash（iPhone、iPad、Mac、Apple TV） | [v14.3-projectclash.js](releases/v14.3/src/projectclash/v14.3-projectclash.js) | [说明](docs/guides/ProjectClash使用说明.md) |
| OpenWrt / OpenClash | [主版入口](releases/v14.3/src/openwrt/v14.3-openwrt.js) · [纯 IPv4 入口](releases/v14.3-ipv4-only/src/openwrt/v14.3-openwrt-ipv4-only.js) | [服务端生成 YAML 与 OpenClash 设置](docs/guides/OpenWrt使用说明.md) |

OpenWrt 的两份入口由订阅服务执行。OpenClash 导入服务端已融合的 YAML，主版支持本机 IPv4 优先和双栈。 [隔离回执](releases/v14.3/validation/openwrt-r1.json)

FlClash 主版的 Mihomo 脚本默认请求 `auto`，实际自动判断需要匹配的原生核心。Concord 脚本默认双栈。本地无 IPv6 出口时可手动选同一份主版 JS 的 `ipv4-local` 模式。需要限制核心的本地连接和节点拨号都使用 IPv4 时，导入纯 IPv4 版。两种模式的设备接管设置分别核对。 [网络模式与设备设置](docs/guides/IPv4兼容模式.md)

## 文档与验证

- [使用与维护文档](docs/README.md) · [需求](docs/需求.md) · [当前验收](docs/status/当前验收.md) · [变更记录](CHANGELOG.md)
- [当前文件与发布记录](CURRENT_RELEASE.json) · [开源与发布流程](docs/maintenance/开源与发布.md)

海外代理业务组与 `漏网之鱼` DNS 默认使用纯 IP 海外 DoH（五个上游地址见使用说明）；默认直连组（`国内网站`、`Steam`、`Epic Games`、`苹果服务`、`哔哩国际`）沿用阿里云和 DNSPod 标准 DoH/443；通用 `DIRECT` 媒体直连、`Tailscale` 与显式直连使用 `223.5.5.5` / `223.6.6.6` 与 `doh.pub` 三路 DoH；`edu.cn` 与 `ac.cn` 在通用 STUN 守卫后直连并采用 `system://` 优先回退直连 DoH。 [迁移与回滚](docs/guides/业务DoH迁移.md) · [隔离回执](releases/v14.3/validation/qq-media-proxy-doh-r1.json)

原装 Windows FlClash 0.9.4 和固定 ProjectClash 内核的隔离回放各通过 78 项检查，覆盖首次默认值、手选、订阅刷新、TCP/UDP/DoH/DoT 选路、不依赖 `system` 的直连 DoH、校园域失效回退及 STUN 保护，另有 280 项合成 QUIC 传输对照与 67,390 项离线分流检查通过。各端导入界面、真实网络与 TUN/VPN 待实机验收。 [FlClash 回执](releases/v14.3/validation/proxy-failover/direct-doh-edu-r1.json) · [ProjectClash 回执](releases/v14.3/validation/projectclash-direct-doh-edu-r1.json) · [传输回执](releases/v14.3/validation/domestic-resilience/wechat-media-transport-direct-doh-edu-r1.json)

原创内容采用 [MIT](LICENSE)，上游规则与历史可选核心使用各自的许可。 [第三方声明](THIRD_PARTY_NOTICES.md)
