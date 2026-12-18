## v14.3.0-rc.49 / v14.3.0-ipv4-only-rc.40 · 全局手选与面板顺序

「全局模式」只列 AI、视频、直连、拒绝和具体节点，继续默认跟随 AI。修复 OpenWrt 使用 zashboard 时卡片次序错乱的问题。[面板排序与旧选择](docs/guides/OpenWrt使用说明.md#面板排序与旧选择)

## v14.3.0-rc.48 / v14.3.0-ipv4-only-rc.39 · 全局模式

两轨 JS 的「全局模式」放在最后，初始跟随「高纯净度AI用」，可改选其他组。保留原规则、DNS 及两条主备链。切回规则时各业务继续沿用之前的选择。Shadowrocket 提供手选策略。[操作和范围](docs/guides/FlClash双内核.md#全局模式)

## v14.3.0-rc.47 / v14.3.0-ipv4-only-rc.38 · FlClash 双内核

为 Windows、Android 和 macOS 各增加一份原生 Concord 脚本，两轨共六份。FlClash 0.9.5 继续用原文件，0.9.6 起从原始订阅使用带 `-concord` 的文件。已有 18 份入口逐字节保持，含 OpenWrt。两版官方 Windows 核心和脚本宿主已隔离回放。移动端与 macOS 仍需实机验收。[选文件与回退](docs/guides/FlClash双内核.md)

## v14.3.0-rc.46 / v14.3.0-ipv4-only-rc.37 · OpenWrt 国内 Tailscale 对端

OpenWrt 两轨在已有业务和 STUN 规则之后，为源端口 41641、无域名、发往国内高端口的非内部 UDP 增加直连例外。其他客户端资产与上版相同。[规则范围和限制](docs/guides/OpenWrt使用说明.md#tailscale-连接国内对端)

## v14.3.0-rc.45 / v14.3.0-ipv4-only-rc.36 · 区域服务与 GitHub 分流

苹果国内和国际业务统一使用「苹果服务」，默认直连。GitHub 和微软国际服务跟随「微软国际」，默认走「高网速视频用」。微软中国区服务、清单内的更新下载地址、B 站国内视频和已识别的 QQ 媒体上传跟随「国内网站」，默认直连。B 站海外业务保留「哔哩国际」。

GitHub Pages、容器仓库和已审核的 GitHub 附件主机随微软国际分流。保留其他云租户、通用 STUN、Tailscale 中继和未知 UDP 的原有边界。[双轨发布记录](docs/maintenance/开源与发布.md)

## v14.3.0-rc.43 / v14.3.0-ipv4-only-rc.34 · 向日葵（Sunlogin / AweSun）分流优化与 SNI 防断连

- **向日葵 UDP/4118（国内 IP）直达「国内网站」**：在既有公司、私网、Tailscale、通用 STUN/TURN 守卫（`3478`、`5349`、`19302-19309` 与 `stun.*`/`turn.*`）以及国内域名规则之后、`AND,((NETWORK,UDP),(NOT,((IN-TYPE,INNER)))),漏网之鱼` 之前，新增 `AND,((NETWORK,UDP),(DST-PORT,4118),(RULE-SET,v12r-ip-cn,no-resolve))` 归入 `国内网站`（并配对 `,REJECT`），使无进程识别的路由器/网关端（OpenWrt）向日葵 `ConnectP2PSvr` UDP/4118 打洞与信令流量不再误落「漏网之鱼」，同时保留非国内 IP UDP/4118 与其余未知公网 UDP 的保护边界。
- **跳过 `+.oray.net` 嗅探域名覆盖以消除 `slp2p-*.oray.net` 断连**：在 `sniffer.skip-domain` 中默认加入 `+.oray.net`（并在 `v14WeChatSnifferSkips` 及 `ipv4-local` 的 `v14RecoverNetworkDestination` 升级/往返中稳定保留，不影响用户自定 `skip-domain` 和 `v14-domains-private` 归属），避免核心启用 `override-destination: true` 时用公网 DNS 返回 NXDOMAIN 的 `slp2p-*.oray.net` 证书 SNI 覆盖原本直连的国内服务器 IPv4（如 `58.221.28.16:443`）而触发 `dns resolve failed: couldn't find ip`，同时保留 `slapi.oray.net` 等可解析域名的 Fake-IP 映射与 `国内网站` 路由。
- **向日葵桌面与 Android 进程兜底**：新增 `releases/v14.3/data/rules/sunlogin.json`，在支持进程识别的端（Windows FlClash / Clash Verge：`AweSun.exe`、`awesun_guard.exe`、`SunloginClient.exe`；macOS FlClash / ProjectClash：`AweSun`、`AweSun_Desktop`、`SunloginClient`；Android FlClash：`com.oray.sunlogin`、`com.oray.sunlogin.service`、`com.aweray.remote`；OpenWrt 保持无进程匹配并自动剥离）纳入纯 IPv4 进程兜底规则（`AND,((DOMAIN-REGEX,^$),(IP-CIDR,0.0.0.0/0,no-resolve),(PROCESS-NAME,...))` -> `国内网站` + `,REJECT`），覆盖对端随机制定的公网 P2P 打洞 IP/端口并继续受 STUN 守卫约束。
- **构建体积与验证脚本适配**：紧凑化 `build-openwrt.cjs` 拼接适配器文本以维持 `v14.3-openwrt-ipv4-only.js` 在 128 KiB（131,072 字节）硬上限内；更新 `test-domestic-resilience.cjs`、`test-openwrt.cjs`、`test-projectclash.cjs`、`cases.cjs` 及 `test-tailscale-core.py` 覆盖向日葵 UDP/4118、`+.oray.net` 嗅探跳过与真实 `FlClashCore.exe` 进程探针。

## v14.3.0-rc.42 / v14.3.0-ipv4-only-rc.33 · RustDesk 归入国内组、直连规则收口与海外五路纯 IP DoH

- **RustDesk 分流归入「国内网站」并保留控管面与 STUN 边界**：在通用 STUN/TURN 守卫之后、`AND,((NETWORK,UDP),(NOT,((IN-TYPE,INNER)))),漏网之鱼` 之前，将 `api.rustdesk.com` 和 `admin.rustdesk.com` 路由并解析到 `漏网之鱼`（同步保留 `stun.rustdesk.com` / `turn.rustdesk.com` 的 STUN 规则与 DNS 至 `漏网之鱼`），将其余 `rustdesk.com` 及子域、`209.250.254.15/32`、`15.204.87.212/32`（不含共享 Cloudflare CDN IP `104.21.77.102`、`172.67.206.178`），以及桌面端 RustDesk 纯 IPv4 进程兜底（Windows `rustdesk.exe`、`RustDesk.exe`、`RuntimeBroker_rustdesk.exe`；macOS `RustDesk`、`rustdesk`；OpenWrt 与移动/Clash Mi 保持无进程匹配）统一交由 `国内网站`（并配对 `,REJECT` 防无 UDP 节点回落）；将 `rs-ny.rustdesk.com`、`rs-us.rustdesk.com`、`ovh-west2.rustdesk.com` 加入 `fake-ip-filter` / `always-real-ip`（不把 `api.rustdesk.com`、`admin.rustdesk.com` 纳入 `fake-ip-filter`）。
- **既有直连例外收口至「国内网站」**：将 `shiyi.click`、微信/QQ 媒体域名（`wechat-media.json` 22 组域名）及其 `qq-media-ipv4.json` 两个 UDP/443 网段、微信/QQ/TIM 进程规则从 `DIRECT` 并入 `国内网站`（默认仍为 `DIRECT`，可在需要时统一跟组切至代理，并配对 `,REJECT`）；保留 `fake-ip-filter` / `always-real-ip` 与 `v14IPv4LocalResolver`（AAAA/HTTPS/SVCB 过滤，DNS 跟随 `国内网站`）。`Tailscale`、`edu.cn`/`ac.cn` 与私有局域网维持显式 `DIRECT`。
- **海外代理 DoH 升级为五路纯 IP 上游**：将 `groupDnsUrls` 与 `apiRealDns`（含 Shadowrocket 海外 `[Host]` 与默认 `dns-server`）调整为 `https://94.140.14.140/dns-query`（AdGuard Unfiltered）、`https://185.222.222.222/dns-query`（DNS.SB）、`https://101.101.101.101/dns-query`（TWNIC Quad101）、`https://8.8.8.8/dns-query`、`https://9.9.9.9/dns-query`；前置三路用于绕开部分节点对 8.8.8.8 / 9.9.9.9 / 1.1.1.1 及域名型 DoH 的拦截，`8.8.8.8` / `9.9.9.9` 保留为后备。同步放宽标准合成配置（256 KiB）、兼容合成配置（384 KiB）和 Shadowrocket 精简配置（2,900,000 字节）容量预算，保持单端 JS 不超 128 KiB。

## v14.3.0-rc.41 / v14.3.0-ipv4-only-rc.32 · QQ 图片 UDP 直连

- 将已观测的 QQ 图片目的网段 `111.51.129.0/24` 和 `120.233.38.0/24` 的 UDP/443 直接交给 DIRECT。规则在通用 UDP 兜底之前匹配，保留公司与 STUN 规则的优先级。
- 两轨的 OpenWrt 入口使用同一规则。旧的设备限定字段在重新生成时清除。

## v14.3.0-rc.37 / v14.3.0-ipv4-only-rc.28 · 局域网解析与国内依赖

- 已识别的私网管理域名与直连规则使用同一 DNS 出口，远程规则集缺失时继续在本地识别饿了么 CDN、闲鱼和小米联网检查域名。
- 将 OpenWrt DNS 模型中的单标签通配符限制为单个标签，为主版和纯 IPv4 增加对应回归。

## v14.3.0-rc.33 / v14.3.0-ipv4-only-rc.24 · QQ 媒体直连补齐与海外代理纯 IP DoH

- 将缺失的 QQ/微信媒体、下载与静态资源后缀（`qq.com.cn`、`gtimg.cn`、`gtimg.com`、`tc.qq.com`、`wxamedia.com`、`photo.qq.com`、`daihuo.qq.com`、`dldir1.qq.com`、`dldir1v6.qq.com`、`down.qq.com`、`downv6.qq.com`、`cdnimg.3g.qq.com`）与 QQ/TIM 进程兜底规则（`QQ.exe`、`TIM.exe`、`QQ`、`com.tencent.mobileqq`、`com.tencent.tim`；OpenWrt 保持关闭进程检测并自动剥离）并入四重直连保护（DIRECT 规则、关闭 Fake-IP、IPv4 阿里/DNSPod 直连 DoH 与嗅探可恢复），同时保留 `stun.*` / `turn.*` 通用守卫优先。
- 将海外代理业务组、`api.openai.com` 实址查询与 `漏网之鱼` DNS 改用纯 IP 海外 DoH（`https://8.8.8.8/dns-query` 与 `https://9.9.9.9/dns-query`），避免国内机场节点拒绝域名型 DoH 或从海外节点回跳国内解析；`国内网站`、`Steam`、`Epic Games`、`苹果国际`、`哔哩国际` 仍保留国内 DoH（`dns.alidns.com` / `doh.pub`），确保在境内直连模式下正常解析。

## v14.3.0-rc.32 / v14.3.0-ipv4-only-rc.23 · 前置主节点

在最前面的两张卡直接选择 AI 和视频的主节点。各自三档备用继续独立配置。主节点卡选择拒绝时允许健康备用接管，选择直连时按直连探测结果决定是否切到备用。业务组手选节点、直连或拒绝时固定执行该项。升级后只保存在客户端的旧主节点选择需重新选择。 [使用与迁移](docs/guides/故障转移.md)

## v14.3.0-rc.31 / v14.3.0-ipv4-only-rc.22 · 共用规则表

公司和公共基础设施的 161 条匹配、外部 DoH 的 127 条匹配改从各自已审核的数据生成。124 份输入生成的完整配置与上一阶段逐项相等。主版 OpenWrt 脚本缩小 5,724 字节。

## v14.3.0-rc.30 / v14.3.0-ipv4-only-rc.21 · AI 与视频独立故障转移

两个公共组各有一个主节点和三档备用。业务组跟随公共组或固定使用手选节点。四个原生快速检查组使用惰性 3 秒探测。新装默认拒绝，旧的本机 `节点 ↻` 选择需要重新选择。[客户端设置与迁移](docs/guides/故障转移.md)

## v14.3.0-rc.28 / v14.3.0-ipv4-only-rc.19 · 微软生态默认项

- 「微软生态」初次导入默认跟随「高网速视频用」。主版和纯 IPv4 版的桌面、移动及 OpenWrt 入口均应用此默认项。

## v14.3.0-rc.29 / v14.3.0-ipv4-only-rc.20 · Google 图片域名

两条发布线的所有客户端将精确域名 `lh3.googleusercontent.com` 优先归入「谷歌服务」，对所有应用生效。

## v14.3.0-rc.27 / v14.3.0-ipv4-only-rc.18 · OpenWrt

- 增加两份用于服务端生成 OpenClash YAML 的公开入口。主版支持 `ipv4-local` 和双栈。两轨保留共享业务规则、三档回退和手动 DIRECT。
- LAN 名称与私网反查由 OpenWrt 本地处理。核心排除本地 Fake-IP，节点引导用加密 DNS，OpenClash 管理监听与透明接管。
- 使用 OpenClash v0.48.002 的上游配置写入器和原版 Mihomo v1.19.34 验证三种地址族组合。设备上的 LAN、WAN 和独立断网保护待验收。 [OpenWrt 使用说明](docs/guides/OpenWrt使用说明.md)

## v14.3.0-rc.26 / v14.3.0-ipv4-only-rc.17 · 双路直连 DNS 与校园网域分流

- 修复 macOS / Linux / Android 开启 TUN 系统 DNS 接管导致 `direct-nameserver: ["system"]` 回环中断 `DIRECT`（如苹果 IDS / 通用剪贴板及国内直连）的问题：通用 `DIRECT` 改为阿里 `https://223.5.5.5/dns-query#DIRECT`、`https://223.6.6.6/dns-query#DIRECT` 与 DNSPod `https://doh.pub/dns-query#DIRECT`，并开启 `direct-nameserver-follow-policy: true`（`ipv4-local` / `ipv4-only` 自动附加 IPv4/SVCB/HTTPS 过滤）。
- 校园与科研域名 `edu.cn`、`ac.cn` 在公司、DoH 拒绝、私网及通用 STUN/TURN 守卫之后进入 `DIRECT` 与 `fake-ip-filter`，DNS 策略为 `["system://", ...directDns]`，优先尝试系统 DNS 并在不可达或 `SERVFAIL` 时回退直连 DoH；桌面双栈/自动模式另写入 `tun.route-exclude-address` 放行 CERNET/CERNET2/CSTNET 原生 IPv6 网段。
- Shadowrocket 保留原生 `direct-dns-server = system`，并将 `DIRECT` 兜底 DoH 列表、STUN 后置 `edu.cn`/`ac.cn` 直连规则及 `[Host]` / `always-real-ip` 同步更新；两轨 16 份入口完成离线分流（67,390 项）、官方 Mihomo v1.19.34 解析（56 份）、FlClashCore 与 ProjectClash 隔离回归（各 78 项/JS）及 QUIC 传输对照（280 项），实机待验收。 [分流合同](docs/需求.md) · [Mac 故障说明](docs/guides/macOS-FlClash故障小本子.md)

## v14.3.0-rc.25 / v14.3.0-ipv4-only-rc.16 · 补齐 QUIC UDP/80 嗅探端口

- 各 Mihomo 和 ProjectClash 入口的 QUIC 嗅探端口由 UDP/443、8443、8000 补齐至 UDP/80、443、8443、8000。
- 带可读微信/QQ 媒体域名的 UDP/80 QUIC 连接经既有直连规则分流；STUN 主机名与无可读域名的 UDP/80 流量继续走「漏网之鱼」保护。 [微信与 QQ 图片分流](docs/guides/微信发图优化.md)

## v14.3.0-rc.24 / v14.3.0-ipv4-only-rc.15 · 补齐 Google Drive 专用主机

- Drive 网页前端、共享前端、附加组件图标和 Activity、Labels API 的七个精确域名跟随「Google Drive」的 TCP、UDP 和 DNS 出口。
- 通过 www.googleapis.com 的 Drive API 请求按共用主机规则走「谷歌服务」。 [分流合同](docs/需求.md)

## v14.3.0-rc.23 / v14.3.0-ipv4-only-rc.14 · 收图分流、Google Drive 与策略组顺序

- 各 Mihomo 和 ProjectClash 入口恢复可读的微信与 QQ 图片域名，识别到域名的连接按现有媒体规则直连。QUIC 识别覆盖 UDP/443、8443、8000。 [微信与 QQ 图片分流](docs/guides/微信发图优化.md)
- 新增独立「Google Drive」组，默认跟随「高网速视频用」，覆盖站点和专用下载、导出、API 主机。共用 Google 端点按原规则选路。 [分流合同](docs/需求.md)
- 常用策略组在两条发布线的所有入口前置。已提供的故障转移1～3 紧跟两个公共组，其余策略组按原相对顺序接续。

## v14.3.0-rc.22 / v14.3.0-ipv4-only-rc.13 · 标准 DoH/443

- 业务 DNS 使用阿里云和 DNSPod 的标准 DoH/443，沿用原策略组。阿里列首，Mihomo 可以并发查询。
- DIRECT 拨号和明确直连域名使用系统 DNS。原节点引导、Fake-IP、三档故障转移、地址族、策略及 Shadowrocket 配置沿用此前行为。
- 四种发行组合完成官方 Mihomo 配置解析和差异检查。旧 DoT 版本可用于回滚。 [迁移与回滚](docs/guides/业务DoH迁移.md)

## v14.3.0-rc.21 / v14.3.0-ipv4-only-rc.12 · 策略组选项顺序

- 业务组统一按「主节点缺失 · 已选备用 → 高纯净度AI用 → 高网速视频用 → 直连 direct → 拒绝 reject」排列，随后列出节点。
- 「漏网之鱼」和两个公共组支持手动 DIRECT。海外用户可以让「国内网站」走代理，由「漏网之鱼」直连其覆盖的流量。
- 首次导入沿用既有默认值。自动选择与三档备用只使用可用代理节点及原有跳过或拒绝项。 [使用说明](docs/guides/使用说明.md)

## v14.3.0-rc.19 / v14.3.0-ipv4-only-rc.10 · ProjectClash

- 新增 iPhone、iPad、Mac 和 Apple TV 可共用的 ProjectClash 覆写。两轨继承 YouTube 播放与 Ubuntu APT 分流、微信媒体、Tailscale、业务 DNS 和三档故障转移。
- 在 ProjectClash 固定内核中验证 TCP、UDP、DoH、DoT 和订阅刷新，使用内核的 UDP 不支持即拒绝策略。 [导入说明](docs/guides/ProjectClash使用说明.md)

## v14.3.0-rc.17 / v14.3.0-ipv4-only-rc.8 · 国内后缀和业务组默认值

- `19212021.xyz` 及其子域名的普通 TCP、UDP 和 DNS 跟随「国内网站」，默认 DIRECT。
- 两轨七端共享首次导入的业务组默认值。规则和默认组见 [需求](docs/需求.md)。

## v14.3.0-rc.14 / v14.3.0-ipv4-only-rc.5 · 备用节点消失后继续跳档

- 前两档默认「跳过本档」。旧版保存的 REJECT 和从订阅移除的备用节点自动跳过，仍存在的手选节点按原名恢复。
- 两轨通过原装 Windows FlClash 的订阅刷新、TCP、UDP、DoH 和 DoT 隔离回放。客户端导入和 TUN/VPN 待实机验收。 [故障转移说明](docs/guides/故障转移.md)

## v14.3.0-rc.12 / v14.3.0-ipv4-only-rc.3 · 缩短活动链探测间隔

- 六个 Mihomo JS 入口的两轨原生故障转移从 5 秒间隔调整到 3 秒，超时 3 秒。
- 原装 Windows FlClash 0.9.3 回环对照中，注入故障到新连接使用备用由约 8.2 秒缩到约 6.1 秒。选路优先级和设备验收范围见 [故障转移说明](docs/guides/故障转移.md)。

## v14.3.0-rc.11 / v14.3.0-ipv4-only-rc.2 · 三档原生故障转移

- 六个 Mihomo JS 入口在原组选择节点即可按 A → 1 → 2 → 3 接管和恢复。原有主版与纯 IPv4 版分别更新。
- 发布按两轨绑定导入文件和 SHA-256。隔离核心结果与各客户端的设备验收分别记录。Shadowrocket 配置沿用前版。

## v14.3.0-rc.10 · Windows FlClash 0.9.3 三档故障转移

- 新连接按原手选节点 A → 故障转移1 → 故障转移2 → 故障转移3 排序。三档默认 REJECT，全选 REJECT 交回原策略。
- 四个手选出口全故障时只拨 A。订阅移除 A 且无可用备用时拒绝。主动 DIRECT、REJECT 和「自动选择」各自独立。
- 其他客户端的 JS 在导入 Windows 合并配置时移除 Windows 专用故障转移字段。
- 公开主版与纯 IPv4 版均通过隔离 TCP、UDP、DoH、DoT 出口回放。发布 Windows amd64 配对三件套、完整对应源码和两轨独立覆写。App/TUN 与 Shadowrocket 真机待验收。

## v14.3.0-rc.9 · architecture-audit-r1 · 2026-11-01 (Pre-release)

- 修复 Android 精确 API DoH 策略与无 tun 对象时的兼容模式异常。
- 修复嗅探排除项所有权、用户规则集重名及网络模式往返幂等。
- 严格校验纯 IPv4 LAN DNS 地址与端口；最终配置诊断识别 App 后置覆写及安全告警，控制器禁止重定向。
- 新增 160 项架构回归、有限原生协议回放、有界静态分片、候选完整性门禁与新解压测试。
- Cloudflare IP 字面量失败在无覆写节点实验中复现，未新增特例绕路；客户端/设备验收保持明确边界。

# Changelog

## 2026-10-28 · CI 门禁拆分与 IPv4-only 回执刷新

- `verify.yml` 拆成两层：push/PR 运行不依赖原生回放的离线生成、静态/兼容合同、IPv4-only 一致性和洁净检查；严格来源/回执绑定、打包与归档扫描只在 Release 发布或手动 `workflow_dispatch` 时运行。生成物更新但回执尚未重绑的中间提交不再让每次 push 变红并发送失败邮件；发版时仍会严格拦截。
- 补跑 `tools/test-ipv4-only.cjs`，刷新 `releases/v14.3-ipv4-only/validation/static.json` 的 `manifestSHA256`。此前 rc.8 更新 `MANIFEST.json` 后该公开回执已过期，而 push 流程没有覆盖这项检查。
- 本地验证：公开索引扫描、31 项单元测试、严格 `verify-v14.3.py`、打包、`--with-packages`、三包归档扫描、生成检查、全部静态合同和 IPv4-only 67 项一致性通过；未运行原生回放和实机验收。

## v14.3.0-rc.8 — api-real-answer-by-mode-r1

- `fake-ip-filter` 里的 `api.openai.com` 例外按模式区分，取代 rc.7 的全模式 DoH 解析：`ipv4-local` / `ipv4-only` 抑制 AAAA 后 Chromium 拿不到 IPv6 Fake-IP 的 ULA，例外只剩一个本地解析依赖，直接回到纯 Fake-IP（代理远端解析，本地零解析依赖）；`dual-stack` / `auto` 保留真实 A/AAAA，走同一「OpenAI 服务」组的 DoH/443。
- 为什么不能靠换前缀绕过：Chromium 的地址空间表把 `fc00::/7`、`fe80::/10`、`fec0::/10`、`2001:db8::/32`、`3fff::/20` 全部判为 `local`，任何可用作 Fake-IP 的 IPv6 段都会触发公共页面 `public → local` 拦截；IPv4 `198.18.0.0/15` 不在表内，所以 IPv4 Fake-IP 一直没问题。
- 原生证据冻结：本轮没有回放核心，既有 native/macOS 回执按原字节冻结到 `validation/inputs/api-doh-before/`（10 个文件），由 `tools/record-source-only.py` 记录，`verify-v14.3.py` 强制校验「快照存在、哈希自洽、且不等于当前入口」，并断言 `appliesToCurrentEntries: false`。核心回放与实机仍为 NOT_RUN，不冒充通过。
- 两侧 `verify-v14.3.py`、`package-v14.3.py`、`--with-packages` 全过，CI 恢复 push 全严格校验。

## v14.3.0-rc.7 — api-doh-egress-r1

- `api.openai.com` 是配置中唯一被排除出 Fake-IP、必须真实解析的域名（Chromium 会把 IPv6 Fake-IP 的 ULA 判为本地网络并拦截公共页面访问 API）。此前它的解析继承业务组 DoT/853 策略，853 被运营商或节点封禁时该域名单独 SERVFAIL，其余 Fake-IP 域名无感。本修订保留真实答案，把这一条精确主机策略改为同一「OpenAI 服务」组的 DoH/443。
- 不改 Fake-IP 范围、其余 DNS 上游、分流、UDP/STUN 保护、TUN、节点组。`ipv4-local`／`auto` 模式的 DNS 过滤适配继续生效。Shadowrocket 原生配置本来就用 DoH/443，不受影响。
- 六份标准入口与六份 `ipv4-only` 入口重新生成并通过静态全量对照（27/11/10/5/73/67 项）。本轮**未运行**隔离核心回放与实机验收；既有核心回执仍绑定修改前字节，不作为本修订证据。DoH 不解析 `disable-reuse`，切换节点后该条解析可能短暂复用旧连接。
- 完整说明与回滚见 `docs/reports/v14.3/API真实解析DNS出口修复.md`。

## 未发布 — controller-readiness-r1 · 2026-10-17

- 为 rc.6 两项间歇性本地 API 回放失败增加共享控制器：实际时间上限、就绪期限、有限幂等重试、核心退出检测与有界清理；保留所有业务断言。
- 保存原始 FAIL 与修改前基线，独立记录新回放；证据校验同时核对历史失败和当前通过，不再把“必须有两项 FAIL”写死为发版条件。
- 七个客户端入口、核心二进制和固定规则不变，设备自动能力仍单独验收。详细结果见 [修复报告](docs/reports/v14.3/rc6本地API回归修复.md)。

## v14.3.0-rc.6 — auto-local-family-r1

- **rc.6 公开版已知回归（PRE-RELEASE）**：native-core 本地 API timeout；balanced-empty-core provider API ECONNREFUSED。两项保留 FAIL，不计通过；用户明确授权先发版，自动能力的设备原生接入仍未验收。

- 六份 JS 单入口默认请求 auto，保留两种显式模式；共同业务规则与节点选择不变。Shadowrocket 增加原生能力限制说明，不伪造检测支持。
- 新增可选 Windows FlClash 匹配核心/Helper：有界接口与被动网络证据、同名 A 替代确认、应用 DNS 自适应与独立节点/远端地址族。IPv6-only、用户显式 hosts/地址族、局域网、未知状态保留。
- 诊断必须读回实际原生状态，不能以保存配置代替能力证明；新原生测试与源码/包分别绑定哈希。未替换现用客户端，未认证其它平台宿主或真实媒体。
- 完整对应源码与锁定依赖独立分发，rc.5 及更早标签/附件保持不变。

## v14.3.0-rc.5 — 2026-10-16

- 各客户端只保留一个入口；六份 JS 内含双栈/IPv4 兼容模式，Shadowrocket 保留一份原生配置。
- 抽取共用运行函数与审核数据生成阶段，新增 Windows Clash Verge Rev 适配、能力表和脱敏最终配置诊断。
- 真实 QuickJS/Boa 对照 432 项；保留 Clash Mi 对象返回和序列化输入。
- Windows FlClash 专用可选核心：限定 DIRECT IPv6 网络不可达停止重复退避，明确非 TLS 短首包提前结束识别；严格路由、双栈和原分流保留。
- 已接入维护者 FlClash；有限 TUN 失败反馈显著缩短，微信真实媒体及其它设备仍独立待验收。附匹配 Helper、完整对应源码/依赖、许可及回滚。
- 稳定需求与动态验收分离；rc.1～rc.4 标签及失败证据保持。


## v14.3.0-rc.4 · 2026-10-16

- `http-recovery-r1`：IPv4-local JS 对既有 HTTP 端口使用 Host 重解析，补齐 rc.3 识别域名却仍拨原 IPv6 的缺口；原公司出口、手动 IP、LAN 与用户排除保留。标准入口和 Shadowrocket 保持原字节。
- 51 项兼容静态、123 项隔离核心通过，增加完整自有 HTTP 响应、原代理与排除项、只关闭 HTTP 目标覆盖的失败对照。标准核心证据按不变源码核对，未冒充本次全部重跑。
- 新日志确认 rc.3 生效后媒体仍失败。rc.2/rc.3 均记失败，rc.4 媒体待复测、无域名 IPv6 仍未解决；不宣称通用地址转换或偷偷改变 DIRECT 出口。

## v14.3.0-rc.3 · 2026-10-16

- `ipv6-fallback-r2`：兼容 JS 对业务/直连上游过滤 AAAA/SVCB/HTTPS，补齐客户端空 AAAA 未约束内部解析的缺口，保留节点引导与 DNS 出口选择。
- 兼容 JS 启用 TLS/QUIC 协议域名重解析，HTTP 目标替换与排除项保持；撤掉宽泛 IPv6 拒绝，恢复原业务策略和 IPv4 节点承载 IPv6 目标。
- Shadowrocket 仅保留 IPv4 偏好，不宣称同等回退。46 项新静态、101 项隔离核心及既有回归分别核验。
- rc.2 Windows 媒体失败保持记录，rc.3 应用/设备复测待做；没有任意 IPv6 到 IPv4 转换或自动网卡探测，节点超时仍需手动处理。


## v14.3.0-rc.2 · 2026-10-16

- 新增通用本地无 IPv6 出口兼容入口，保留六个标准双栈文件；所有应用共享 DNS/公网字面量快速失败机制，不添加微信特例。
- Mihomo 域名节点未显式指定地址族时默认 IPv4 优先，保留同一节点 IPv6 后备；provider 刷新和用户设置保持。
- IPv4 节点传输仍可承载 IPv6 目标；代理失败不回落 DIRECT。Shadowrocket 原生能力和验收单列。
- 新增第 12 条需求、模式指南、来源绑定、31 项静态与 37 项隔离核心检查；重新执行既有回归并纳入三种发布包。各设备实际接管和应用重试待验收。


## v14.3.0-rc.1 · 2026-10-15

- 首次公开预发布：Windows、Android、iOS Clash Mi、iOS Shadowrocket、macOS FlClash 与 macOS Clash Mi 六个独立入口。
- 保留 V14.3 国内协议跟组、公司归类、手动节点选择、固定远程来源与小型内嵌基线。
- 独立公开目录，保留共同设计需求，不包含个人目标地址例外和相关记录。
- 新增项目 Harness、来源/许可声明、Git 索引及 ZIP 内容扫描、字节保持属性和 Windows/Linux CI。
- 发布包带逐成员哈希、固定 ZIP 元数据、许可和来源，并从全新解压目录复验生成/静态合同。
- 原生设备、Shadowrocket 原生 DNS、公开 IPv6、浏览器和长时运行仍待验收。

## 2026-10-16 · rc.4 转圈等待研究（导入入口不变）

- 用户反馈更新：可以发图，仍需转圈等待；日志不能证明带宽慢。273 条不可达警告对应 29 组 IPv6 DIRECT 元组，26 组各重试 10 次。
- 增加固定 Mihomo 来源的 DIRECT IPv6 TCP 网络不可达快速失败原型、GPL-3.0 补丁、源码重建与原生对照；5 个 Go 测试函数、24 子例、123 项现有隔离核心回放通过。
- 原型未接入客户端，应用 IPv4 后备、嗅探等待及 TUN/跨平台仍待验收。当前十二个导入文件、已发布 rc.4 标签和附件不变，不作为新 JS 修复版发布。
