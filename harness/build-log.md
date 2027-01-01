# 执行记录

## 2027-01-02 · Ubuntu 版 FlClash

主版 [rc.56](releases/v14.3.0-rc.56.json) 和纯 IPv4 版 [rc.47](releases/v14.3.0-ipv4-only-rc.47.json) 来自[同一提交 729458460a0e](https://github.com/ffdm12138/RouteWeaver/commit/729458460a0e66bc48f9f35f38d90c1038fcda05)。两轨各增加 Mihomo、Concord 两份 [Ubuntu 脚本](../docs/guides/Ubuntu-FlClash.md)。与上一版比对，已有 24 份入口的 SHA-256 保持不变。在 Windows 的两代 FlClash 脚本宿主内回放四份 Ubuntu 脚本。业务、媒体、三种缓存下的主备场景均通过。一次复测中，0.9.5 的纯 IPv4 模拟重载后，首个 AI 请求经过了备用 C。延长主节点探测时间做对照时，Windows 和 Ubuntu 两者都未复现。未更改分流或断言，保留原因未定的限制。[源码 CI](https://github.com/ffdm12138/RouteWeaver/actions/runs/53164808039) 通过 Linux amd64 三版官方程序内核的配置校验，以及 Node、QuickJS、Boa 的输出比对。两轨发布 CI 均通过，30 份公开附件的匿名回读摘要全部匹配。未验收 Ubuntu 桌面实机、系统代理或 TUN 接管。

## 2027-01-01 · snssdk.com 及子域的连接和 DNS 归入国内网站

主版 [rc.55](releases/v14.3.0-rc.55.json) 和纯 IPv4 版 [rc.46](releases/v14.3.0-ipv4-only-rc.46.json) 来自[同一提交 89e334b4f37f](https://github.com/ffdm12138/RouteWeaver/commit/89e334b4f37f29369ea06105e66b2879219e8836)。用一条后缀规则替换 `aweme.snssdk.com` 精确规则。`snssdk.com` 和子域的普通连接及 DNS 跟随「国内网站」，默认直连。保留 STUN、未知 UDP 保护与节点选择。`isnssdk.com` 等相似域名保持原分流。还原本次差异后，24 个入口均与上一版逐字节相同。241,966 项策略检查、126 组基线比对及隔离核心与两代 FlClash 回放通过。[首次检查](https://github.com/ffdm12138/RouteWeaver/actions/runs/53149138464)两次未记录到预期的视频主入口尝试。重载后首次探测前也能读到离线标记。第二版回放先确认三条模拟线路均已探测且全部离线，再检查单次请求，保留原有拒绝与尝试顺序断言。同时让模拟 DNS 在返回响应前记录请求，避免测试端先收到响应却暂时读不到出口记录。两轨共 26 个附件的匿名下载校验和发布 CI 均通过。未进行物理设备验收。

## 2026-12-31 · 抖音接口 aweme.snssdk.com 归入国内网站

主版 [rc.54](releases/v14.3.0-rc.54.json) 和纯 IPv4 版 [rc.45](releases/v14.3.0-ipv4-only-rc.45.json) 来自[同一提交 d6cc86f4a3b0](https://github.com/ffdm12138/RouteWeaver/commit/d6cc86f4a3b0f13bf0b749044c6043ab702cf2a5)。仅将 `aweme.snssdk.com` 的普通连接和 DNS 交给「国内网站」，默认直连。保留父域及其他子域原分流、通用 STUN、未知 UDP 保护和节点选择。移除新增条目后 24 个入口与前一版逐字节相同。240,646 项策略检查、126 组基线比对及隔离核心与两代 FlClash 回放通过。两轨共 26 个附件的匿名下载校验和发布 CI 均通过。未进行物理设备验收。

## 2026-12-28 · 甲骨文与 OCI 域名归入国内网站

主版 [rc.53](releases/v14.3.0-rc.53.json) 和纯 IPv4 版 [rc.44](releases/v14.3.0-ipv4-only-rc.44.json) 来自[同一提交 e1bf11c68940](https://github.com/ffdm12138/RouteWeaver/commit/e1bf11c68940d3b50c0f8a07058129038b93e098)。官网、控制台、登录、区域 API、对象存储与容器镜像等服务的普通连接和 DNS 跟随「国内网站」，默认直连。内置 36 个后缀和 1 个精确主机，保留通用 STUN、未知 UDP 保护和原有节点选择。240,646 项策略检查、126 组基线比对及隔离核心与两代 FlClash 回放通过。两轨共 26 个附件的匿名下载校验和发布 CI 均通过。未进行物理设备验收。

## 2026-12-27 · NVIDIA 域名归入国内网站

主版 [rc.52](releases/v14.3.0-rc.52.json) 与纯 IPv4 [rc.43](releases/v14.3.0-ipv4-only-rc.43.json) 同源于 [f933a115d82a](https://github.com/ffdm12138/RouteWeaver/commit/f933a115d82a0b853d05b07de34276ad3e087224)。`nvidia.com` 与 `geforce.com` 及其子域的普通连接与 DNS 跟随「国内网站」分组，默认直连；通用 STUN、未知 UDP 保护与节点选择不变。197,746 项策略检查、126 组受保护配置基线核对及隔离核心/FlClash 双内核回放通过。两轨 26 份附件匿名下载摘要和发布 CI 均通过。未进行物理设备验收。

## 2026-12-26 · 精简内嵌表与三个精确主机

主版 [rc.51](releases/v14.3.0-rc.51.json) 与纯 IPv4 [rc.42](releases/v14.3.0-ipv4-only-rc.42.json) 同源于 [2ce4009528ae](https://github.com/ffdm12138/RouteWeaver/commit/2ce4009528ae24b4fdfdd5ff183c86b00e6d0bcc)。22 份 JS 各减少 15,003 字节。两个 cmpassport 主机的普通连接与 DNS 跟随国内组，第三方测速主机单独直连。逆变换后 24 个文件与上一版逐字节一致。195,238 项策略检查及两代 FlClash 的 DNS、TCP、UDP 回放通过。Windows 源码 CI 初次在视频链全部失效的断言失败，保留原条件复跑通过。两轨 26 份附件匿名下载摘要和发布 CI 均通过。未进行物理设备验收。

## 2026-12-26 · OpenWrt 主备间隔与可选私有 DERP

主版 [rc.50](releases/v14.3.0-rc.50.json) 和纯 IPv4 [rc.41](releases/v14.3.0-ipv4-only-rc.41.json) 来自同一提交 `454cf3a7e865`。两轨 26 份附件均匿名下载并核对 SHA-256；Windows 和 Ubuntu 发布附件校验通过。[Mihomo 隔离回放](../releases/v14.3/validation/openwrt-derp-probe-r1.json)验证精确 IPv4、TCP 和目的端口匹配。仅两份 OpenWrt 入口发生变化：四组探测间隔改为 15 秒，每次超时仍为 3000 毫秒；私有 DERP 规则默认不启用。未验收真实设备。

## 2026-12-18 · 全局手选与面板顺序

[两轨回放](build/phase-2026-12-18-global-options.md)验证末组只提供 AI、视频、直连、拒绝和节点。隔离 OpenWrt 实测面板排序算法，Windows 两版 FlClash 内核运行 TCP、UDP 与主备回放。未接管真实设备。

发布提交 [`6d1d3e422011`](https://github.com/ffdm12138/RouteWeaver/commit/6d1d3e42201163c68eaf2210b3d366cfcdd1cfaf)。主版 rc.49 和纯 IPv4 版 rc.40 的标签均指向该提交，26 份预发布附件已匿名下载并逐项核对摘要。[源码检查](https://github.com/ffdm12138/RouteWeaver/actions/runs/50224019773)、[主版附件检查](https://github.com/ffdm12138/RouteWeaver/actions/runs/50225029085)与[纯 IPv4 附件检查](https://github.com/ffdm12138/RouteWeaver/actions/runs/50225068337)通过。

## 2026-12-18 · 全局模式

原来的末项为视频主备出口，缺少用户可选的全局策略。增加唯一指向「全局模式」的内核入口，保留已有客户配置。两轨共 24 份入口对照上版，移除本次增量后摘要一致。全部 126 个受保护输出、88 组配置和 195,106 项规则检查通过。隔离核心与未验范围见[本次工作记录](build/phase-2026-12-18-global-mode.md)。

发布提交 [`9e892e0b1eac`](https://github.com/ffdm12138/RouteWeaver/commit/9e892e0b1eac806cf153509c7d4b194bfcfff869)。主版 rc.48 和纯 IPv4 版 rc.39 的标签均指向该提交，26 份预发布附件已匿名下载并逐项核对摘要。[源码检查](https://github.com/ffdm12138/RouteWeaver/actions/runs/50134855929)、[主版附件检查](https://github.com/ffdm12138/RouteWeaver/actions/runs/50140896074)与[纯 IPv4 附件检查](https://github.com/ffdm12138/RouteWeaver/actions/runs/50140814470)通过。

## 2026-12-18 · FlClash 双内核独立入口

已从同一提交 `888ed4355b21` 预发布[主版 rc.47](releases/v14.3.0-rc.47.json)和[纯 IPv4 rc.38](releases/v14.3.0-ipv4-only-rc.38.json)。两个远程标签、26 份匿名下载、源码与附件 CI 均验证。macOS 托管队列因容量取消后重试通过。设备接管未验收。

首次 Windows CI 由临时目录短名检查阻断。本机复现后改用两端规范绝对路径，增加上级目录拒绝测试。使用 8.3 临时目录重跑两版官方完整回放，[r2 结果](../releases/v14.3/validation/flclash-concord-r2.json)与 r1 一致，入口内容未变。

复现 Concord 解析成功但提供者清空的情况。两轨各增加三份原生脚本，原 18 份入口对照 rc.46 及纯 IPv4 rc.37。Windows 隔离验证过两版官方脚本桥、选组、故障回退、解析与媒体，未安装或更改设备。[执行范围](build/phase-2026-12-18-flclash-concord.md) · [回放摘要](../releases/v14.3/validation/flclash-concord-r1.json)

## 2026-12-13 · OpenWrt 国内 Tailscale 对端

[主版 rc.46](releases/v14.3.0-rc.46.json) 和[纯 IPv4 rc.37](releases/v14.3.0-ipv4-only-rc.37.json) 来自同一[源提交](https://github.com/ffdm12138/RouteWeaver/commit/06c71f0ee773df1e2629d21fb0fbcaf8fee35780)。两个标签、20 个匿名附件和发布 CI 已核对。[回放和边界](build/phase-2026-12-13-tailscale-cn.md)记录了测试和限制。

## 2026-12-13 · 区域服务与 GitHub 分流

[主版 rc.45](releases/v14.3.0-rc.45.json) 与[纯 IPv4 rc.36](releases/v14.3.0-ipv4-only-rc.36.json) 来自同一提交 `3113b9cf01e10614e060c7c6c9dbdf17df327960`。两轨已发布。源码和发布 CI 均通过，两个标签均解析到该提交。匿名回读 20 份附件，长度和 SHA-256 全部匹配。[施工与验证](build/phase-2026-12-13-regional-routing.md)记录离线覆盖与实机边界。

## 2026-12-08 · 向日葵（Sunlogin / AweSun）分流优化与 SNI 防断连

已公开 Pre-release [v14.3.0-rc.43](https://github.com/ffdm12138/RouteWeaver/releases/tag/v14.3.0-rc.43) 与 [v14.3.0-ipv4-only-rc.34](https://github.com/ffdm12138/RouteWeaver/releases/tag/v14.3.0-ipv4-only-rc.34)，指向源码提交 `e9f801a09230d06c12644bef9ce2fc6bc90b89d5`。源码 CI（`47890701183`）与两条 Release CI（`47890818100`、`47890865923`）均通过；两轨共 20 份公开附件匿名 HTTPS 下载 SHA-256 与本地构建件逐一匹配。实机与 SubFusion / AX3600 同步分开登记。 [主版发布回执](releases/v14.3.0-rc.43.json) · [纯 IPv4 发布回执](releases/v14.3.0-ipv4-only-rc.34.json)

## 2026-12-07 · RustDesk 归入国内组、直连规则收口与海外五路纯 IP DoH

已公开 Pre-release [v14.3.0-rc.42](https://github.com/ffdm12138/RouteWeaver/releases/tag/v14.3.0-rc.42) 与 [v14.3.0-ipv4-only-rc.33](https://github.com/ffdm12138/RouteWeaver/releases/tag/v14.3.0-ipv4-only-rc.33)，指向源码提交 `8f33141fdccf684ec4290a17a99f26cabb2b3f84`。源码 CI（`47776967191`，含 Windows/Ubuntu 校验、`javascript-engines` 与 `projectclash-javascriptcore`）与两条 Release CI（`47777828502`、`47777938817`，含双平台 `bound-release`）均通过；两轨共 20 份公开附件匿名 HTTPS 下载 SHA-256 与本地构建件逐一匹配。真机、SubFusion 与 AX3600 验收分开登记。 [主版发布回执](releases/v14.3.0-rc.42.json) · [纯 IPv4 发布回执](releases/v14.3.0-ipv4-only-rc.33.json)

## 2026-12-07 · QQ 图片目的网段直连

提交 `f1301acc3277b047a59a80f0a17a2c005ec4e9b6` 发布主版 rc.41 和纯 IPv4 rc.32。两轨在公司及通用 STUN 规则之后，将两个已观测 IPv4 网段的 UDP/443 交给 DIRECT。76,126 项离线分流检查及 126 份受保护配置断言通过。隔离核心回放覆盖主版的三种规则缓存、纯 IPv4 冷缓存、手动线路和原生选择器。两条发布标签指向同一提交，20 个公开附件的匿名下载摘要匹配。实体首图验收待复测。 [主版回执](releases/v14.3.0-rc.41.json) · [纯 IPv4 回执](releases/v14.3.0-ipv4-only-rc.32.json)

## 2026-12-05 · 离线规则编辑回归修复

固定提交 `630d97372c088258b054b32b99f77d4cff6d23ae` 验证快慢判定在原地修改规则后读到新结果。两轨 20 个附件的匿名下载摘要、GitHub 摘要和上一轮发布的摘要逐件一致。源码 CI 及两轨 Windows、Ubuntu 的发布附件校验通过。[主版回执](releases/v14.3.0-rc.35.json) · [纯 IPv4 回执](releases/v14.3.0-ipv4-only-rc.26.json)

## 2026-12-05 · 离线验证提速预发布

离线回归使用缓存与并行执行，预发布源码绑定提交 `7227d4d2b0b308248fd0eccd0983cccef1f037a7`。两个标签和 20 份公开附件均已复核，每份附件的匿名下载 SHA-256 与本地候选一致。Windows 和 Ubuntu 的附件校验通过。[主版回执](releases/v14.3.0-rc.34.json) · [纯 IPv4 回执](releases/v14.3.0-ipv4-only-rc.25.json)

## 2026-12-05 · QQ 媒体直连补齐与海外代理纯 IP DoH

修改 `wechat-media.json`（扩展为 22 组 QQ/微信媒体、静态图床及文件传输后缀，保留 `stun.*`/`turn.*` 优先守卫）、`compile-entries.cjs` / `build-projectclash.cjs`（补充桌面与 Android 端 QQ/TIM 进程规则，OpenWrt 保持自动移除）、`preamble.js.in` / `v14DnsFor.js.in` / `main.js.in` / `build-shadowrocket-lean.cjs`（海外代理组与 `漏网之鱼` 切为 `https://8.8.8.8/dns-query`、`https://9.9.9.9/dns-query`；默认 `DIRECT` 业务组使用 `directGroupDnsUrls` 保留 `dns.alidns.com` / `doh.pub`；Shadowrocket 同步重写海外组 `[Host]` 与 `[General] dns-server`，主版文件收缩至 1,770,501 字节）。

全部离线静态测试（含 `test-domestic-resilience.cjs` 74,462 项、`static.cjs` 27 项、`macos-static.cjs` 11 项、`shadowrocket-lean.cjs` 6 项、`test-dual-fallback.cjs` 126 份输出与 512 节点检查、`test-openwrt.cjs`、`test-architecture.cjs` 160 项、`test-company-audit.cjs` 868 项、`test-dns-policy-order.cjs` 36 项、39 项 Python 单测）及 Mihomo v1.19.34 / FlClashCore 隔离回环回放均通过。[隔离回执](../releases/v14.3/validation/qq-media-proxy-doh-r1.json)

已公开 Pre-release [v14.3.0-rc.33](https://github.com/ffdm12138/RouteWeaver/releases/tag/v14.3.0-rc.33) 与 [v14.3.0-ipv4-only-rc.24](https://github.com/ffdm12138/RouteWeaver/releases/tag/v14.3.0-ipv4-only-rc.24)，指向源码提交 `710b24be8c3d5d2e98df9cf3dfde9618bb63ef15`。源码 CI `47413957406` 与两条 Release CI（`47413975201`、`47414033502`，含 Ubuntu/Windows `bound-release`）均通过，全部 20 个公开附件匿名 HTTPS 下载与候选目录 SHA-256 逐一匹配；主版经 SubFusion 已在 AX3600 实机刷新并核验 `/dns/query` 与 `core.log`（纯 IPv4 变体未单独上机）。 [主版发布回执](releases/v14.3.0-rc.33.json) · [纯 IPv4 发布回执](releases/v14.3.0-ipv4-only-rc.24.json)

## 2026-12-03 · 前置主节点

生成 rc.32 / IPv4 rc.23 的 16 个 Mihomo JS。Shadowrocket 导入文件的字节与前版一致。用 124 份输入核对有序 TCP/UDP 规则、DNS 策略和来源配置，另完成 67,390 项离线分流检查。

在 Mihomo v1.19.34 回环中验证主节点、健康直连、无主节点、有无健康备用、业务固定动作及本机旧公共缓存。两轨 FlClash 0.9.5 隔离核心复验八个可见选项和业务跟随。旧公共缓存的直连/拒绝不能覆盖合并后的实际出口。 [隔离回执](../releases/v14.3/validation/merged-primary-controls-r1.json)

已公开 Pre-release [v14.3.0-rc.32](https://github.com/ffdm12138/RouteWeaver/releases/tag/v14.3.0-rc.32) 与 [v14.3.0-ipv4-only-rc.23](https://github.com/ffdm12138/RouteWeaver/releases/tag/v14.3.0-ipv4-only-rc.23)，指向源码提交 `0883bcbebe2fbad3a4ce551a20a46e2eb220e96d`。源码 CI `47111252370` 与两条 Release CI（`47120043102`、`47120177099`，含 Ubuntu/Windows `bound-release`）均通过，全部 20 个公开附件匿名 HTTPS 下载与候选目录 SHA-256 逐一匹配。AX3600 与真机设备验收待续。 [主版发布回执](releases/v14.3.0-rc.32.json) · [纯 IPv4 发布回执](releases/v14.3.0-ipv4-only-rc.23.json)

## 2026-12-03 · AI 与视频独立故障转移

第一阶段提交 `947bf0981fd3d4e2041c1d4518719de0fa6a6ad9`，第二阶段提交 `7a781a9d9244755848e615e0b8ce87420475bfa4`。124 组输入分别对照 rc.29 / IPv4 rc.20 的路由与 DNS 等配置，以及第一阶段的完整输出。[双链验证](../releases/v14.3/validation/dual-fallback-r1.json) · [规则共用验证](../releases/v14.3/validation/dual-reviewed-policy-r1.json)

Windows 原版 Mihomo v1.19.34 在回环夹具中验证 TCP、UDP、DNS、故障和恢复。4、50、100、300、500、512 节点均生成四个快速 fallback。500 节点重载采样峰值从 128.4 降至 86.1 MiB，4 节点从 71.5 升至 83.2 MiB。FlClash 0.9.5 Linux 图形界面重启后从同一方案恢复八个独立选择。隔离 OpenWrt 的 OpenClash 和 Nikki 改写了三个网络配置，均通过 Linux 原版核心检查。AX3600 待实机验收。

## 2026-10-15 · 独立公开源

- 从经过清单 SHA256 核验的共同业务快照导出 511 个源文件；新建根文档、Harness、许可与发布工具。
- 公开版共同需求 SHA256：`59d0b918703246646286d17123d6689689471163fa0bf61f088ebe2a0cb09ee6`。
- 已通过三个生成器和当前源码/既有核心回执的绑定检查，历史根档案明确为 `SKIPPED_HISTORY`。
- 发布扫描器三项回归通过：暂存秘密、禁止路径/越界成员/符号链接、空索引。
- 本地导出差异检查确认五种 JS 生成配置和 Shadowrocket 有效行仅省去个人例外；其它业务配置一致。该检查不计作原生设备验收。

后续包、公开克隆、远程 CI 和 Release 结果在实际运行后追加。

首次公开包复验发现来源测试需要 `validation/network-review/manifest.json` 绑定的 52 份原始 `.download` 输入。它们是固定公开来源证据，应随审核源保留；已恢复并逐个核对预期 SHA256，Git/包中仅保留清单指定文件。额外临时下载仍在忽略目录。

公开审核包全新解压回放通过：主静态 27 项，每个平台 233,396 个域名与 917 项既有用例；Mac 静态 11 项；小火箭有限源码模型 5 项。三包 CRC/成员 SHA256、来源许可和严格内容扫描通过，逐成员检查个人地址为零匹配。

独立 Git 初始 594 个文件；扫描全部 421 个 Git 对象，无个人地址。全新本地克隆在没有外层档案的情况下通过来源/生成/既有核心绑定检查。已普通推送 `main`，原个人工作区未推送。

首轮 GitHub Windows 作业在工具安装阶段失败：官方清单的 Python 3.12.12 只提供 Linux 构建，Windows 2025 不可用。已选择三平台均有构建的固定 3.12.10，并把三个官方动作更新为固定完整 SHA 的 v6 / Node.js 24 版本；保留原失败运行记录，不作为通过。

## 2026-10-15 · 公开发布完成

- 已公开 [v14.3.0-rc.1](https://github.com/ffdm12138/RouteWeaver/releases/tag/v14.3.0-rc.1)，标记 Pre-release；不可移动的带说明标签指向 `750b4ccd1320b260228a1c739a7b7939294fe146`。
- [发布提交的 CI](https://github.com/ffdm12138/RouteWeaver/actions/runs/38741427070) 全部成功：Windows 5 分 38 秒，Ubuntu 5 分 14 秒，包含生成/来源绑定、扫描回归、打包、解压静态、包内容扫描和跟踪文件未改写检查。
- 最终 Git 索引 595 个文件，无常见凭证特征；公开 Git 对象和发布包均未发现个人目标地址。本地原始需求、当前版本索引和六个入口的八项初始哈希全部不变。
- 14 个远程附件全部重新下载并匹配 SHA256；未登录读取发布 API 和下载 Windows 单文件也通过字节哈希核对。附件校验和在 Release 的 `SHA256SUMS.txt`。
- 部署包 SHA256：`c9bab2735f1b5e6bdbeb9c96a8541b340c4c9fd7514707a735d85994c9df07b8`。
- 审核包 SHA256：`468c01ba712cea289a5c77086633a3b89a0797a26f1ef66c07a6a669f4e8079d`。
- Mac 包 SHA256：`2f842630786094891658064e73cde8ac08d757d39ef2adb0546fad865ed8e8ad`。
- 此次公开交付没有替换运行客户端，也未执行新的核心、原生设备、浏览器、公开 IPv6 或长时运行验收；这些范围继续明确为未运行。

本节为发布后对实际结果的补记，只更新计划、日志和发布说明，不改变标签中的业务源码、生成器、固定输入或已上传附件。


## 2026-10-16 · ipv6-fallback-r1 源码与本机核心

- 用户选择保留标准双栈并提供六份独立 IPv4-local 兼容入口；默认域名节点 IPv4 优先，保留显式值、字面量、provider 刷新和同一节点 IPv6 后备。
- 新增静态 31 项、Mihomo v1.19.31 隔离核心 37 项通过；包括 IPv4 外层承载 IPv6 TCP/UDP 目标和远端拒绝不回落 DIRECT。兼容输出逐份解析与 DNS A/AAAA；守卫使用明确的 SOCKS 入站替换测试，未执行系统 TUN。
- 标准源码的完整路由/DNS/选择器/入站、Mac 核心、空表和冷下载失败回归均重新运行并通过，回执绑定当前源码。固定远程来源未更新。
- 各端实际接管、最终应用合并、IPv4 重试、真实公网 IPv6 和 Shadowrocket 原生保持 NOT_RUN。运行客户端未替换。
- 文档修改导致 Shadowrocket 清单中的需求哈希变化，--check 正确拒绝旧清单；重新生成清单并运行有限源码模型。未把旧概念实验或过时清单计入当前通过。

包、公开 CI、远程发布与下载的最终结果完成后另行追加。

解压包全量域名回放首次超出工具原有 180 秒时限，未计通过；将完整回放时限改为 600 秒后重跑。测试范围和断言保持，不以超时替代通过。


## 2026-10-16 · rc.2 发布验收完成

- [v14.3.0-rc.2](https://github.com/ffdm12138/RouteWeaver/releases/tag/v14.3.0-rc.2) 已公开为 Pre-release；带说明标签对象 `d9af927ee8c888128e9e5e2e587114ee6eb2d7bf` 指向源码提交 `3b56ff81fa424d8a223709b4eace6ed6b5bebbde`，未移动旧标签或替换旧附件。
- [源码提交 CI](https://github.com/ffdm12138/RouteWeaver/actions/runs/38866257475) 全部成功：Ubuntu 5 分 17 秒，Windows 5 分 48 秒。新静态 31 项、新隔离核心 37 项；全新公开克隆的原静态 27 项、Mac 11 项、小火箭模型 5 项及三包解压复验通过，跟踪输入未改写。
- 20 个附件全部使用未登录 HTTPS 下载，逐个匹配全新公开克隆的字节与 SHA256SUMS；发布 API、远程标签/源码及附件状态分别核对。CLI 遇到过 TLS EOF；普通 Git 推送改用 HTTP/1.1 成功，附件下载用无登录 URL 与有界重试完成，不跳过核对。
- 公开部署包 SHA256：`445b3fcb7ff14867425f0319b0e83f77329f29618b87245e9805ee3dacc54382`。
- 公开审核包 SHA256：`9e8a03cb38302ef2c779d7d0e31161573199db053b96f10a05f63e7fa8dbd642`。
- 公开 Mac 包 SHA256：`b65230f946a125e3854effe619b552c314e4344c2ca87aa57d5d262482987213`。
- 发布前 615 个公开文件严格扫描未发现凭证或个人目标地址。六个标准与六个兼容入口均从独立公开树发布；外层定制版另行更新及打包。修改前 93 文件快照已核对原字节。
- 所有运行客户端保持原状；设备 TUN/VPN、最终应用合并、Wi-Fi/热点切换、应用 IPv4 重试、Shadowrocket 原生和真实公网 IPv6 仍待验收。

逐附件及 CI/标签回执见 [发布记录](releases/v14.3.0-rc.2.json)。本段为发布后的文档补记，不修改已发布标签、业务代码或已上传附件。

## 2026-10-16 · rc.3 修复与验证

- rc.2 用户 Windows 媒体案例失败已登记；当前补齐内部 DNS 过滤、TLS/QUIC 域名恢复并撤掉宽泛 IPv6 拒绝，未扩大未知 UDP 直连或更换用户节点。
- 46 项新静态、101 项隔离核心通过；两个反例表明只关闭客户端 AAAA 不足。完整回归、全新包与公开 CI/附件结果在完成后补记；媒体结果待复测。

rc.3 发版前补充复核：TLS/QUIC 目标重写发生在规则匹配之前，现对最高优先级显式 IP 直连前缀和 LAN 名称排除嗅探；公司优先与用户排除项保留。针对更新后的可选入口重跑 46 项静态及 101 项隔离核心，标准入口源码未变，已有完整业务/Mac/空表/冷下载回执仍按原哈希有效。首个候选提交的包/CI 不认证此最终修正，最终包与最终提交另行验证。

## 2026-10-16 · rc.3 最终发布验收完成

- 最终源码 `1923d715779ec72fd73ca34c26fd37c05bf58e92`，带说明标签 `cf9b968cea37cf2b739d0927692704ddbb53b61f`，公开 [Release](https://github.com/ffdm12138/RouteWeaver/releases/tag/v14.3.0-rc.3) ID 414749151，保持 Pre-release。此前候选提交的包不作为最终交付。
- 46 项兼容静态、101 项隔离核心通过；标准源码未受后续排除修正影响，完整业务/Mac/空表/冷下载回归按哈希仍有效。个人版与最终公开干净克隆三包均通过 CRC、成员哈希与全新解压回放。
- [最终提交 CI](https://github.com/ffdm12138/RouteWeaver/actions/runs/38877191183) Windows/Ubuntu 都成功；覆盖源绑定、打包、静态与内容扫描，不运行原生核心或设备接管。
- 20 个正式附件全部不带 Authorization 公开下载，与准备目录及 SHA256SUMS 逐一相同；三份下载 ZIP 的 CRC 通过。rc.2 标签对象保持原值。
- 当前客户端仍是此前安装的 rc.2；未重启、替换配置或切节点。rc.2 媒体失败保持，rc.3 媒体/设备复测、公网 IPv6 与跨网络切换仍待验收。

逐附件与标签/CI 的 [发布回执](releases/v14.3.0-rc.3.json) 随本次文档补记保存；不覆盖已发布源码标签或附件。

## 2026-10-16 · rc.3 实机失败与 rc.4 HTTP 修复

新日志 5,000 行确认 rc.3 活动脚本与最终 DNS/嗅探配置生效，物理 WLAN 仅链路本地 IPv6；1,323 条网络不可达警告对应 134 组元组。HTTP Host 未作目标恢复是已复现缺口；另有嗅探失败/跳过，不能把本次补丁说成全部媒体已恢复。

保留实际 rc.3 的回环失败及单字段开启 HTTP 后成功对照。当前个人与公开源码各通过 51 项兼容静态、123 项隔离核心，包括完整自有 HTTP 响应及公司代理/LAN/显式 IP/用户排除。标准六入口和 Shadowrocket 不变，既有标准核心只按原哈希继续核对。原日志及含用户数据的分析不公开。新包、CI、发布附件核验随后记录。

## 2026-10-16 · rc.4 发布核验完成

源码 `3d8a485dc078b50e6b528514e582e9d92e35e9f7`，新标签 `1281fa3b3b7d2bba488345d55e1036412b6cc71d`，公开 [Pre-release](https://github.com/ffdm12138/RouteWeaver/releases/tag/v14.3.0-rc.4) ID 414805373。51 项兼容静态、123 项隔离核心，当前标准静态与不变标准核心绑定、个人差异和两类三包均通过。一次测试 UDP 端口占用失败单独保存，监听就绪修正后依次重放通过，不将失败尝试改写为通过。

[双平台 CI](https://github.com/ffdm12138/RouteWeaver/actions/runs/38884042324) 均成功；20 个附件已逐一匿名下载，与准备目录及 SHA256SUMS 的字节一致，三份 ZIP CRC 通过。旧 rc.3 标签对象保持原值。详见[发布回执](releases/v14.3.0-rc.4.json)。

rc.2 与 rc.3 的媒体案例保持失败；rc.4 只完成已复现 HTTP 缺口的核心修复，真实媒体复测和无域名 IPv6 仍未解决。本次未替换客户端、切节点、重连 TUN 或修改系统网络。此记录在正式源码后补记，不覆盖发布标签和附件。

## 2026-10-16 · rc.4 后续转圈与无域名 IPv6 研究

固定新日志 SHA256 `9f5aa50f1edb1e9606dafaffb0f875874609bc2bda85e5688243f474b97ea523`；用户可发送图片，但转圈，不能据此判定带宽慢。273 条 IPv6 DIRECT 不可达对应 29 组元组，26 组各重试 10 次，HTTP/TLS/QUIC 域名恢复已被实际使用。

固定 Mihomo `ab405bad5beeeac8b003bb01f60f134f6df54471` 的仅 DIRECT 字面量 IPv6 TCP 网络不可达补丁通过 5 个 Go 函数/24 子例。相同 Go 1.27.2 工具链，5 次原生失败对照中位数 3708.65ms → 3.66ms；这是失败连接关闭时间，不是微信用时。可达 IPv4/IPv6、代理 IPv6 目标及原代理错误行为保持；独立公开克隆的现有 123 项隔离核心回放通过。

补丁新应用到固定源后 1,052 个文件逐字节一致。首次代理失败夹具没有产生预期拨号错误、Windows Git 换行重建失败及较宽原型分别保留；最终限定 DIRECT、固定每次 Git 换行参数并重建复验通过。研究与脱敏证据在 `releases/v14.3/research/ipv6-direct-fast-fail/`，原始日志、实验 EXE 和缓存不公开。未替换客户端、切节点或启用实验 TUN。十二个当前入口与 rc.4 已发布字节不变；客户端集成和完整回退仍未完成。

## 2026-10-16 · 开源覆写比较

固定并阅读 wchiway、skullvek、xiaolin-007 和 Party override-hub 四套源码，保存归档/文件哈希；没有执行外部脚本、复制未明确许可的实现或采纳浮动规则。共用模块构建、QuickJS 对照和客户端字段边界值得吸收；关闭严格路由/全局 IPv6、自动选节点和不限协议的 CN IP 直连不采用。比较与候选记录已入库，业务入口字节不变。

## 2026-10-16 · 研究源码与文档云端核验完成

研究源码提交 `0359ee361c5e0dc4623bf5caf0b5381d12e8e9f4` 已同步；[Windows/Ubuntu CI](https://github.com/ffdm12138/RouteWeaver/actions/runs/38893549795) 均成功，覆盖最终源码及新文档/研究材料的打包、解压静态回放和内容扫描。个人源核对、917 个历史文件、十二入口个人差异均通过；核心原型为 5 函数/24 子例、12 原生对照、123 原规则隔离回放，1,052 文件重建一致。CI 不替代该原生实验或设备验收。

rc.4 Release 说明已补用户“能发送但仍转圈”和原型未集成的边界，独立 GET 与预备正文完全相同；20 个附件的 ID、名称、大小、digest 和下载地址全部保持，标签仍指向原正式源码。研究 EXE、缓存和原始用户日志未公开；没有替换客户端。发布证明见 `harness/research/ipv6-direct-fast-fail-20261016.json`。本补记只改文档与回执，不覆盖已发布标签/附件。

## 2026-10-16 · rc.5 single-entry/core integration

Initial shared-source extraction retained 26 old physical files byte-for-byte across both editions; then removed duplicate current modes/alias and added Verge. Six JS × two modes × 18 inputs × two real engines passed 432 comparisons. Standard/Mac/Verge routing, DNS, manual selectors and inbound guards passed on the exact FlClash fork with an owned test-only listener transport; network compatibility passed 144 cases per edition, plus empty-provider and cold-download boundaries. An initial CLI fixture omitted FlClash host listener startup; an initial replay double-parsed config; reload tests also failed before asynchronous providers were ready. These failed runs remain in private experiment logs. Final replay parses once, refuses TUN and checks actual member readiness without selection retries.

Production source has only narrow opaque IPv6 DIRECT OS-unreachable retry termination and impossible TLS-prefix rejection; valid fragment budgets remain. Original wrapper tests, full sniffer tests, added error-classification tests and 43 Helper tests passed. Matched production pair was installed under explicit authorization, with original three files backed up and Helper hash/owner checks intact. Actual Windows TUN failure feedback changed 2500→15 ms, 4656→31 ms and 3734→1000 ms for the three controlled probes. WeChat media was not sent; user chose normal-use feedback. Live config bytes stayed identical with strict routing, core IPv6 and IPv6 TUN default route retained. Full source/locked dependency assets and package/CI receipts are tracked separately.

## 2026-10-17 · rc.6 auto-local-family-r1 release preparation

Six JS entry modes (auto/dual-stack/ipv4-local) and Shadowrocket native preferences documented. Public full-inventory static, Mac, Verge, Shadowrocket, Node/QuickJS/Boa engine-parity (648), isolated compatibility (144), auto-native (33) and unit checks passed. Public `native-core` and `balanced-empty-core` failed at local API timeout/ECONNREFUSED. The two unaltered FAIL receipts are listed, including SHA256 and real nonzero exit codes, in `validation/known-release-regressions.json`. Packaging and independent extraction/CRC/SHA verify passed separately; native core/Helper/source pair SHA bound. User authorized publishing with errors disclosed, as prerelease only. Cloud tag, CI and remote asset status must be recorded only after corresponding live confirmation. No user client replaced.

## 2026-10-17 · rc.6 controller-readiness-r1 local repair

The unchanged full/empty baselines passed with the identical core; the exact original trigger remains unproven. Hardened only the owned replay controller: bounded whole-request and readiness deadlines, finite idempotent transport retries, actual provider readiness and exited-child cleanup. Original rc.6 FAIL bytes and prior harnesses are retained separately. Two full and two empty-provider runs plus cold-download/Mac/Verge all passed, 14,886 native observations; 8 controller failure-path cases and 31 Python unit tests passed. Generation, all relevant static contracts and current hash bindings passed; three packages passed CRC/member SHA256, independent extracted static replay and publication scans. Seven entry files, production runtime, pinned rule lock, core binaries and running clients were not changed. Local repair is unpublished; device auto/TUN/media/public IPv6 acceptance remains pending. Final evidence: harness/verification/rc6-api-repair.json.

## 2026-11-06 · Windows proxy-failover-r1

Windows FlClash 主版与纯 IPv4 入口增加可选原生描述。两种口味分别通过 24 项新增配置、160 项架构回归和 67 项纯 IPv4 检查，口味差异 26 项通过。Go 配置与状态测试通过。8 项 Windows 加载检查和 14 组隔离回环场景通过，验证业务与漏网之鱼的 TCP、UDP、DoH/DoT、切回、REJECT 和 provider 刷新。两次受控黑洞接管分别为 12.70 秒和 12.75 秒，恢复切回各 10.00 秒。

构建中修正了核心包依赖、基线 Go 语言级别、测试链接及回环入站初始化。最终回放按中继端看到的主机或 hosts 映射 IP 判定出口。配对核心 SHA-256 为 `2abb383b7255618aa595a7553a8f6d811daf2ca3ae02d5631ae29366a3303068`，Helper 内嵌同一 SHA-256。本地新候选与回执在 `dist/v14.3`。真机 Windows TUN、其它客户端与 Shadowrocket 设备验收待测。

## 2026-11-06 · Windows FlClash 0.9.3 受控三档

配对核心 v1.19.33-rw-failover-flclash093-r1，SHA-256 478643086f2b8f409bcdebba8398b4e03ed3cb01dc9b1e2ac229498953d40a03。Go 配置、隧道和 FlClash 宿主入口单测通过。4 项隔离加载与 16 组回放通过，覆盖 A → 1 → 2 → 3、乱序恢复、全故障仅尝试 A、在线自动组隔离、REJECT、UDP 能力以及 provider 刷新。验证实际 TCP、UDP、DoH、DoT 出口。

三件套、依赖与对应源码、两轨覆写和逐文件哈希已校验。本地候选回执在 dist/v14.3/proxy-failover-flclash-0.9.3-verification.json。全量生成检查仍报告小火箭历史需求文档哈希差异，当前 Shadowrocket 配置字节与生成结果一致。App/TUN、iOS 真机和 GitHub 发布分别待验收。

## v14.3.0-rc.10 · 公开发版

公开版隔离回执和十四份导入入口由独立发布清单绑定。附件清单含三个候选 ZIP、逐包 SHA-256、总校验和及隔离回执。当前生成与静态合同从 Git 索引的临时副本执行。此前已封签架构审计回执继续对应 rc.9。 [发布清单](releases/v14.3.0-rc.10.json) · [GitHub 预发布](https://github.com/ffdm12138/RouteWeaver/releases/tag/v14.3.0-rc.10)

## v14.3.0-rc.12 / v14.3.0-ipv4-only-rc.3 · 活动链探测提速

公开版主版及纯 IPv4 版采用 3 秒探测间隔和 3 秒超时。原装 Windows FlClash 0.9.3 回环比较中，故障到新 TCP 请求使用备用约从 8.2 秒降至 6.1 秒。将超时压至 2.5 秒会在一次 2.7 秒探测波动时触发切换。

72 项配置检查、48 项 QuickJS 对照及 396 项隔离核心检查通过。 各客户端的实际代理页和 TUN/VPN 待设备验收。 [本轮入口与回执](../docs/status/当前验收.md)

## 2026-11-07 · domestic-resilience-r1 云端审核与离线修复

完成两种发行口味、两条网络版本的七客户端入口，共 28 份产物。审核 45 个固定规则来源和 4 个上游候选，内化已审核媒体缺口并补齐有第一方归属证据的 OpenAI 官网遗漏；修复 API 精确 DoH 被前置规则集遮挡的真实 DNS 顺序缺陷。三档回退、3 秒探测 / 3 秒超时和公司 / STUN / 未知公网 UDP 保护保留。需求、指南与当前/历史验收说明已对齐。

每种口味 55,224 项离线媒体、504 项公司、36 项 DNS 顺序检查通过；QuickJS 异常输入/幂等/规模、既有架构与平台回归、Windows 隔离核心通过。新回执绑定实际源码和测试 SHA，保留修复前失败记录。iOS 媒体、微信偶发故障、脚本超时和其它设备/TUN/VPN 现象未全部复现，继续 NOT_RUN。本任务未修改运行中的客户端。

公开主版 rc.13、纯 IPv4 rc.4 标签绑定 `0109a6283538911a2051d0015dc6088c78102555`。源码、两条发布的 Windows/Linux CI 与真实 JS 引擎对照均通过；16 个附件匿名下载 SHA-256 全部匹配。前一轮 rc.12 / ipv4-only rc.3 的标签和 16 个附件摘要复核不变。一次匿名下载 TLS 提前关闭后重试通过，失败记录单独保留。

[主版发布回执](releases/v14.3.0-rc.13.json) · [纯 IPv4 发布回执](releases/v14.3.0-ipv4-only-rc.4.json) · [源码 CI](https://github.com/ffdm12138/RouteWeaver/actions/runs/42381569705)

发布后补记纠正 API DoH 元数据范围，明确 ipv4-local/ipv4-only 保持既有 Fake-IP 合同，并区分公共组可见手选入口与内部受控回退链。补记不改变已发布入口字节或标签。

## 2026-11-10 · backup-slot-skip-r1 备用档跳过

两轨 Mihomo JS 从共用源码生成。前两档的跳过选项把新连接交给后续手选备用。两种发行口味各通过 72 项故障转移配置检查与 12 份脚本的原装 FlClash 隔离回放，每份 38 项。本地候选回执绑定导入文件、核心及回放工具 SHA-256。实机状态为 NOT_RUN。 [当前验收](../docs/status/当前验收.md)

公开版主版 rc.14 与纯 IPv4 rc.5 绑定提交 `a62092d0589d977da8c7f12d026d491b3e26f6df`。Windows 和 Ubuntu 的源码、JS 引擎与发布附件 CI 均通过，16 个附件的匿名下载 SHA-256 全部匹配。 [主版发布回执](releases/v14.3.0-rc.14.json) · [纯 IPv4 发布回执](releases/v14.3.0-ipv4-only-rc.5.json)

## 2026-11-10 · darwin-tun-r1 Mac 自动路由

主版 rc.15 与纯 IPv4 rc.6 发布到 `87393e37db2621d4f5fb8bc4931345ebde0ba8ee`。两套源码共 28 份入口完成配置复审。Windows 和 Ubuntu 的源码、真实引擎和发布附件作业全部成功，16 个附件匿名下载哈希匹配。Mac 实机接管和微信发图待设备验证。 [主版发布回执](releases/v14.3.0-rc.15.json) · [纯 IPv4 发布回执](releases/v14.3.0-ipv4-only-rc.6.json)

## 2026-11-17 · 公开版 Tailscale 直连

主版和纯 IPv4 版的 14 份入口通过生成、规则和幂等检查。Windows FlClash 隔离核心的 160 项回环测试覆盖 DERP、STUN、尾网地址、进程名及公网 UDP 和公司规则反例。尾网回放使用官方示例地址。回执绑定导入文件和核心的 SHA-256，实际 TUN/VPN 和 MagicDNS 待设备验收。 [当前验收](../docs/status/当前验收.md)

当前 12 份 Mihomo 导入文件各通过 38 项隔离故障转移与引擎对照检查。 [公开源码候选回执](../releases/v14.3/validation/proxy-failover/tailscale-direct-r1.json)

## 2026-11-21 · 微信发图优化公开预发布

公开版主版 rc.16 与纯 IPv4 rc.7 均绑定 `e37d818767668c5937f09f72ff33c0a4fb370378`。两轨共 14 份入口通过生成核对和 60,866 项分流模型检查，12 份 JS 通过 480 项原装 Windows 核心回放，另有 40 项 Windows 微信进程检查通过。两轨各八个附件的匿名下载 SHA-256 均匹配，Windows 与 Ubuntu 的源码和发布 CI 全部通过。微信实际发图与各平台 TUN/VPN 待设备验收。 [主版回执](releases/v14.3.0-rc.16.json) · [纯 IPv4 回执](releases/v14.3.0-ipv4-only-rc.7.json)

发布规范已登记每次交付完成验证后自动推送并发布公开版的持续授权。

## 2026-11-21 · 国内域名与业务组默认值

本发行口味两轨 14 份入口通过 62,348 项分流模型检查，12 个 JS 入口通过 624 项隔离 Windows 核心检查。公开版 `v14.3.0-rc.17` 与 `v14.3.0-ipv4-only-rc.8` 绑定 `478468bb74904b61d4e14bb97198b1f9274fa8c4`。Windows、Ubuntu 的源码和发布 CI 通过，16 个附件的匿名下载 SHA-256 均匹配。客户端与 TUN/VPN 待实机验收。 [主版回执](releases/v14.3.0-rc.17.json) · [纯 IPv4 回执](releases/v14.3.0-ipv4-only-rc.8.json)

## 2026-11-22 · ProjectClash 覆写

ProjectClash 主版和纯 IPv4 版从当前共享规则生成，覆盖 iPhone、iPad、Mac 和 Apple TV。固定内核回环测试每份脚本通过 66 项，包含 TCP、UDP、DoH、DoT、三档切换及订阅刷新后的历史选择恢复。Apple App 和 VPN 接管待实机验收。 [导入说明](../docs/guides/ProjectClash使用说明.md) · [内核回执](../releases/v14.3/validation/projectclash-r1.json)

公开主版 v14.3.0-rc.19 与纯 IPv4 版 v14.3.0-ipv4-only-rc.10 绑定 `af31a759921281410e1545a3d066066718dce563`。Windows、Ubuntu 的源码和发布 CI 以及 macOS JavaScriptCore 检查均通过。18 个附件的匿名下载与发布 SHA-256 相符。 [主版发布回执](releases/v14.3.0-rc.19.json) · [纯 IPv4 发布回执](releases/v14.3.0-ipv4-only-rc.10.json)

## 2026-11-22 · 策略组选项、手动直连与拒绝

两轨业务组统一使用固定候选顺序，显示「直连 direct」和「拒绝 reject」。既有默认出口与路由规则继续沿用。「漏网之鱼」和两个公共组提供手动直连。包含实际 TCP、UDP、DoH、DoT 的公开版隔离回放覆盖 12 份 FlClash/Mihomo JS 和 2 份 ProjectClash JS，每份通过 71 项。无手选记录时，原先默认直连的组在隔离重载后仍走内建 DIRECT。Shadowrocket 完成配置和分流模型检查，Apple App 与 VPN 接管待验收。 [FlClash 回执](../releases/v14.3/validation/proxy-failover/selector-option-order-r1.json) · [ProjectClash 回执](../releases/v14.3/validation/projectclash-selector-option-order-r1.json)

公开主版 v14.3.0-rc.21 和纯 IPv4 版 v14.3.0-ipv4-only-rc.12 均绑定公开提交 `abefc00df04c6161004a70b8d119b501632058a4`。Windows、Ubuntu、macOS JavaScriptCore 及 JavaScript 引擎的源码和发布检查通过。18 个附件的匿名下载 SHA-256 与已验证字节一致。 [主版回执](releases/v14.3.0-rc.21.json) · [纯 IPv4 回执](releases/v14.3.0-ipv4-only-rc.12.json)

## 2026-11-24 · 微信、QQ 图片分流与策略组显示

两轨 14 个 JS 入口通过 196 项合成 UDP 传输对照，对照基线为主版 rc.22 与纯 IPv4 版 rc.13 的共同提交。微信 QUIC/443、8000 和 QQ 图片 QUIC/443 的可读域名进入已有直连规则。STUN 主机名和无法识别域名的 UDP 仍由兜底代理接收。 [传输回执](../releases/v14.3/validation/domestic-resilience/wechat-media-transport-r1.json)

两轨完成 62,398 项离线模型检查、56 份官方 Mihomo 配置解析，以及每个 JS 入口 71 项隔离核心和 QuickJS 回归。Shadowrocket 两份配置的策略组行按要求前置，规则、DNS 和各行内容经字节核对。新版客户端导入、TUN/VPN 和真实收图待设备验收。 [配置回执](../releases/v14.3/validation/domestic-resilience/wechat-media-sniff-r1.json) · [FlClash 回执](../releases/v14.3/validation/proxy-failover/wechat-media-sniff-r1.json) · [ProjectClash 回执](../releases/v14.3/validation/projectclash-wechat-media-sniff-r1.json)

## 2026-11-24 · Google Drive 独立分流

两轨全部入口新增「Google Drive」，位置在「苹果国际」与「哔哩国际」之间。专用站点、下载、区域导出及 API 主机经 Drive 组选路，Google 登录、Docs、通用 API 与共享内容域名继续经「谷歌服务」。「Google Drive」首次导入默认走「高网速视频用」。 [分流合同](../docs/需求.md)

每个 JS 入口通过更新后的 74 项隔离核心和 QuickJS 检查。两轨同时验证 Drive 独立换节点、共享 Google 不跟随、TCP/UDP/DoH 和节点不支持 UDP 时的拒绝。196 项微信与 QQ 合成传输对照和 56 份官方 Mihomo 配置解析重新通过。Shadowrocket 保留原生能力范围。 [当前验收](../docs/status/当前验收.md)

公开主版 `v14.3.0-rc.23` 和纯 IPv4 版 `v14.3.0-ipv4-only-rc.14` 均绑定提交 `e91b1993f5b77bb453612579a010e90aa711d190`。源码与两条发布 CI 通过，18 个公开附件的匿名下载 SHA-256 全部匹配。 [主版回执](releases/v14.3.0-rc.23.json) · [纯 IPv4 回执](releases/v14.3.0-ipv4-only-rc.14.json)

## 2026-11-24 · 补齐 Google Drive 前端、共享和专用 API 主机

原版已将 Drive 站点和专用下载主机送入独立组。七个新核实的精确域名原先命中「谷歌服务」，现由「Google Drive」处理 TCP、UDP 和 DNS。56 份合成配置与两份 Shadowrocket 配置的完整差异限于这七个主机。Shadowrocket 主版增至 1,804,584 字节，生成上限调至 1,806,000 字节并保留低于原配置体积 30% 的校验。 [分流合同](../docs/需求.md)

通过 64,374 项离线模型检查、56 份官方 Mihomo 解析、196 项图片传输对照。12 份 FlClash/Mihomo JS 每份通过 75 项隔离核心与 QuickJS 检查。纯 IPv4 Windows 首次回放在既有备用档 UDP 检查中未收到预期应答，同一原装核心复测旧版和修复版均通过。 [分流模型](../releases/v14.3/validation/domestic-resilience/google-drive-hosts-r1.json) · [FlClash 回执](../releases/v14.3/validation/proxy-failover/google-drive-hosts-r1.json)

公开主版 v14.3.0-rc.24 和纯 IPv4 版 v14.3.0-ipv4-only-rc.15 绑定提交 `3a6e858db299215e6183150a7504682b780b2859`。源码与两条发布 CI 均通过，18 个公开附件的匿名下载 SHA-256 与本地验证字节一致。 [主版回执](releases/v14.3.0-rc.24.json) · [纯 IPv4 回执](releases/v14.3.0-ipv4-only-rc.15.json)

## 2026-11-24 · GitHub 托管 macOS 作业重跑

发布回执提交 94dcfaa 的 projectclash-javascriptcore 作业等待约 15 分钟后取消。GitHub 注释记录托管 macOS ARM64 runner 容量不足，作业未取得 runner 或执行步骤。只重跑该作业，第二次通过，原 workflow 总体成功。 [首轮作业](https://github.com/ffdm12138/RouteWeaver/actions/runs/45237576421/job/137913287894) · [重跑结果](https://github.com/ffdm12138/RouteWeaver/actions/runs/45237576421/attempts/2)

## 2026-11-24 · 补齐 QUIC UDP/80 嗅探端口

两轨全部 Mihomo 和 ProjectClash 入口的 `sniffer.sniff.QUIC.ports` 由 `[443, 8443, 8000]` 补齐至 `[80, 443, 8443, 8000]`。通过 64,374 项离线模型检查、56 份官方 Mihomo v1.19.34 配置解析、280 项合成 QUIC/UDP 传输对照（覆盖 UDP/80、443、8000 的媒体直连与 STUN/无域名反例保护），以及 12 份 FlClash/Mihomo JS 和 2 份 ProjectClash JS 各 75 项隔离核心与 QuickJS 回放。实际客户端导入、TUN/VPN 与实机收图仍待设备验收。 [分流模型](../releases/v14.3/validation/domestic-resilience/wechat-quic-port80-r1.json) · [传输回执](../releases/v14.3/validation/domestic-resilience/wechat-media-transport-r1-quic80.json) · [FlClash 回执](../releases/v14.3/validation/proxy-failover/wechat-quic-port80-r1.json) · [ProjectClash 回执](../releases/v14.3/validation/projectclash-wechat-quic-port80-r1.json)

公开主版 `v14.3.0-rc.25` 和纯 IPv4 版 `v14.3.0-ipv4-only-rc.16` 绑定提交 `6c77726f5d04eadfbe11855f4cf5cffd5001eeb7`。源码与两条发布 CI 均通过，18 个公开附件的匿名下载 SHA-256 与本地验证字节一致。 [主版回执](releases/v14.3.0-rc.25.json) · [纯 IPv4 回执](releases/v14.3.0-ipv4-only-rc.16.json)

## 2026-11-24 · 双路直连 DNS 与校园研究网（direct-doh-edu-r1）

- 为解决 macOS / Linux / Android 开启 TUN 自动改写系统 DNS 时 `direct-nameserver: ["system"]` 与 TUN 回环死锁造成的苹果 IDS / 通用剪贴板及国内直连失联，两轨全部入口切换为双路直连 DNS：通用 `DIRECT` 使用阿里 `223.5.5.5` / `223.6.6.6` 与 DNSPod `doh.pub` 三个 DoH 并开启 `direct-nameserver-follow-policy: true`；`edu.cn` 与 `ac.cn` 在公司与通用 STUN/TURN 守卫之后走 `DIRECT` 和 `fake-ip-filter`，DNS 策略使用 `["system://", ...directDns]` 优先系统 DNS 并回退 DoH。
- 仅桌面入口（Windows FlClash、Clash Verge Rev、macOS FlClash）在 `auto` 与 `dual-stack` 模式下写入 `tun.route-exclude-address` 放行 `2001:250::/32`、`2001:da8::/32` 与 `2001:cc0::/32`，避免 `fc00::/7` 冲突及私网 IPv4 DNS 劫持绕过；`ipv4-local` 与纯 IPv4 版剔除该 IPv6 旁路前缀，移动端、macOS Clash Mi 与 ProjectClash 不写入该字段。Shadowrocket 保留原生 `direct-dns-server = system` 并更新通用 DoH、`edu.cn`/`ac.cn` `[Rule]`、`always-real-ip` 与 `[Host]`。
- 两轨 16 份入口完成 67,390 项离线分流检查（`0` 失败）、56 份官方 Mihomo v1.19.34 配置解析与合约检查、12 份 FlClash/Mihomo JS 与 2 份 ProjectClash JS 各 78 项隔离核心及 QuickJS 回归，以及 14 份 JS 共 280 项合成 QUIC/UDP 传输对照。实机导入、TUN 系统 DNS 接管、纯校园内网解析及媒体体验仍为 `NOT_RUN`。 [当前验收](../docs/status/当前验收.md) · [官方解析](../releases/v14.3/validation/direct-doh-edu-r1.json) · [FlClash 回执](../releases/v14.3/validation/proxy-failover/direct-doh-edu-r1.json) · [ProjectClash 回执](../releases/v14.3/validation/projectclash-direct-doh-edu-r1.json) · [传输回执](../releases/v14.3/validation/domestic-resilience/wechat-media-transport-direct-doh-edu-r1.json)

公开主版 `v14.3.0-rc.26` 和纯 IPv4 版 `v14.3.0-ipv4-only-rc.17` 均绑定提交 `a6c256bde84b738b163710877d9563ddc2ac0027`。源码 CI 与两条发布 CI（含 Windows/Ubuntu `bound-release`、JavaScript 引擎与 macOS JavaScriptCore）全部通过，18 个公开附件的匿名 HTTPS 下载 SHA-256 与本地验证字节及 `SHA256SUMS.txt` 一致。 [主版回执](releases/v14.3.0-rc.26.json) · [纯 IPv4 回执](releases/v14.3.0-ipv4-only-rc.17.json)

## 2026-12-01 · OpenWrt 公开版

两个入口复用公开分流。隔离执行 OpenClash v0.48.002 官方 YAML 写入器，并用原版 Mihomo v1.19.34 检查主版双栈、主版 `ipv4-local` 与纯 IPv4。设备的 LAN 和 WAN 保护待验。 [隔离回执](../releases/v14.3/validation/openwrt-r1.json)

主版 `v14.3.0-rc.27` 与纯 IPv4 版 `v14.3.0-ipv4-only-rc.18` 绑定提交 `a86fe18df04aa1120a82e90fc2dbc276c336f3f2`。源码 CI 与两轨 Windows、Ubuntu 附件绑定通过，20 个附件的匿名 HTTPS 下载 SHA-256 匹配。 [主版回执](releases/v14.3.0-rc.27.json) · [纯 IPv4 回执](releases/v14.3.0-ipv4-only-rc.18.json)

## 2026-12-01 · 微软生态默认项

两轨 18 份入口逐文件比对，内容差异均为「微软生态」的默认项。33 个入口和网络模式组合验证默认跟随「高网速视频用」。原版 Mihomo 完成 56 份配置解析。OpenClash 的两个固定 YAML 写入器复验主版双栈、本机 IPv4 优先和纯 IPv4，三种配置重写后保留规则及默认项。 [核心配置回执](../releases/v14.3/validation/direct-doh-edu-microsoft-default-r1.json) · [OpenClash 回执](../releases/v14.3/validation/openwrt-microsoft-default-r1.json)

主版 `v14.3.0-rc.28` 与纯 IPv4 `v14.3.0-ipv4-only-rc.19` 均已公开预发布，绑定提交 `57bcd44a8c6fefb538ea69741ff970a5f9ccba4e`。20 个匿名下载附件匹配本地及 GitHub SHA-256。源码 CI 和两轨的 Windows、Ubuntu 附件绑定通过。 [主版回执](releases/v14.3.0-rc.28.json) · [纯 IPv4 回执](releases/v14.3.0-ipv4-only-rc.19.json)

## 2026-12-02 · Google 图片域名

18 个入口的精确域名优先级通过生成检查，官方 Mihomo 成功解析 56 份合成配置。两份 GitHub 预发布共 20 个附件经匿名下载核对 SHA-256。 [主版回执](releases/v14.3.0-rc.29.json) · [纯 IPv4 回执](releases/v14.3.0-ipv4-only-rc.20.json)
