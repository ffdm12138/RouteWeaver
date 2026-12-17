<!-- ARCHITECTURE_AUDIT_CURRENT:BEGIN -->
> **历史架构审计基线 architecture-audit-r1（2026-11-01）**。两轨七客户端的当时源码、有限静态清单及隔离 Windows 核心已验证；跨端设备、原生 auto 能力和真实 AI 账号任务未验收。
> 本轮仅发布公开源码与候选交付，未安装脚本、改动现用客户端或重启服务。架构审计基线的公开预发布版本为 `v14.3.0-rc.9`；真实设备验收仍未完成。历史 rc.5–rc.8 段落及旧回执仅作当时记录，不认证本轮新字节。
> 审计资料 [全架构审计与修复](reports/v14.3/全架构审计与修复.md) · [手动部署与验证](guides/本轮修复手动部署.md)。该候选使用 `tools/verify-current-audit.py` 和 `tools/package-architecture-audit.py`，不重签旧正式发布链。
<!-- ARCHITECTURE_AUDIT_CURRENT:END -->

# 文档索引

**FlClash**　[按内核、系统与网络版本选文件](guides/FlClash双内核.md)　[双内核回放记录](../releases/v14.3/validation/flclash-concord-r1.json)

- [ProjectClash](guides/ProjectClash使用说明.md) · iPhone、iPad、Mac 和 Apple TV 的导入与验收。
- [策略组故障转移](guides/故障转移.md) · 两轨的原生三档回退、探测时序、升级和验收。
- [微信发图优化](guides/微信发图优化.md) · 媒体真实解析、直连范围和各客户端验证。

- [独立纯 IPv4 版](../releases/v14.3-ipv4-only/README.md)：新增七个入口、IPv4 直连/节点连接、两版包和客户端前置条件。

- [rc.6 本地 API 回归修复](reports/v14.3/rc6本地API回归修复.md)：未发布维护候选、原始 FAIL 与独立复跑、控制器失败边界。

- [rc.6 自动网络模式](guides/自动网络模式.md)：匹配核心要求、纯 IPv6 域名保护与平台边界。
- [自动本地地址族实现报告](reports/v14.3/自动本地地址族与跨端能力.md)：源码、回放、原生未接入和发布边界。
- [API 真实解析 DNS 出口修复](reports/v14.3/API真实解析DNS出口修复.md)：rc.7，`api.openai.com` 由业务组 DoT/853 改到同组 DoH/443。

这里是当前文档正文的唯一来源。交付时由打包工具复制到 ZIP；不在版本源码目录再维护另一套正文。

| 文档 | 用途 |
|---|---|
| [当前验收](status/当前验收.md) | 当前版本、用户观察和分层验收状态 |
| [单入口优化与核心接入](reports/v14.3/单入口优化与核心接入.md) | rc.5：共用源码、双模式单文件、真实引擎、有限 Windows TUN 与可选核心 |
| [IPv4 兼容模式](guides/IPv4兼容模式.md) | 在同一份 JS 中切换模式，保留严格路由和双栈 |
| [Clash Verge 使用说明](guides/ClashVerge使用说明.md) | Windows 适配、Boa 与 App 后置字段归属 |
| [FlClash 核心接入与回滚](guides/FlClash核心接入与回滚.md) | 指定版本/哈希的三文件成套替换、源码与回滚 |
| [最终需求](需求.md) | 稳定业务合同；动态观察单独记载 |
| [IPv6 回退与兼容入口](reports/v14.3/IPv6回退与兼容入口.md) | rc.2～rc.4 历史修复与失败边界 |
| [无域名 IPv6 与转圈等待研究](reports/v14.3/无域名IPv6与转圈等待研究.md) | 接入前研究与原型；当前进展见 rc.5 报告 |
| [HTTP 域名重解析修复](reports/v14.3/HTTP域名重解析修复.md) | rc.3 新日志、HTTP 缺口与对照实验；无域名 IPv6 仍未解决 |
| [公开覆写方案比较与改进取舍](reports/v14.3/公开覆写方案比较与改进取舍.md) | 四套固定源码比较：可吸收的共用模块、引擎对照、字段边界与不采用项 |
| [配置字段归属与验收](reference/配置字段归属与验收.md) | 共享业务、App 二次合并与核心能力的职责表 |
| [V14.3 国内协议跟组与小火箭精简](reports/v14.3/国内协议跟组与小火箭精简.md) | **当前修订**：国内 TCP/UDP/DNS 跟组、小火箭自包含 DNS 与远程规则、微信排查及本轮验证 |
| [V14.3 可靠精简与远程来源审核](reports/v14.3/可靠精简与远程来源审核.md) | balanced-r1 前一修订：关键母域内嵌、完整规则远程、上游反例与来源比较；旧合同原结论保留 |
| [使用说明](guides/使用说明.md) | 出口选择、DIRECT、三端接管及设备验收；Windows FlClash 0.9.0 严格路由开关、TUN/系统代理切换和用户 DNS 复测 |
| [MacBook 使用说明](guides/MacBook使用说明.md) | macos-r1：FlClash 与 Clash Mi 两份 JS 导入、TUN/VPN 设置和实机边界 |
| [MacBook 适配](reports/v14.3/MacBook适配.md) | 两个 Mac 入口与现版业务等价、哈希绑定及独立回放 |
| [Clash Mi 使用说明](guides/ClashMi使用说明.md) | 新增 iOS JS 覆写、追加内置-不覆写、IPv6、TUN/VPN 应用设置 |
| [iOS 交付与覆写排查](reports/v14.3/iOS交付与覆写排查.md) | 前次入口恢复、Clash Mi 四组与 DNS/UDP 排查，旧失败与设备未验收结论保留 |
| [Clash Mi 对象返回兼容修复](reports/v14.2/ClashMi对象返回兼容修复.md) | 历史对象返回修复：iOS 1.0.30.1605 String→Map 失败反例；V14.3 保留此修复 |
| [Clash Mi 首版补做与验证](reports/v14.2/ClashMi补做与验证.md) | 历史首版：本机验证通过，字符串返回桥结论被用户手机报错否定；原文保留 |
| [维护与更新](maintenance/维护与更新.md) | 审核规则更新、重放测试、打包与目录维护 |
| [开源与发布](maintenance/开源与发布.md) | 独立公开源、双平台 CI、许可、包复验与 GitHub Release |
| [业务国内域名内嵌与最新来源审核](reports/v14.2/业务国内域名内嵌与最新来源审核.md) | 历史完整内嵌修订：原字节和当时的离线覆盖结论保留；当前 JS 使用 V14.3 小型基线 |
| [V14.2 Apple 内置分流修复](reports/v14.2/Apple内置分流修复.md) | 历史修订：两个 Apple 后缀升格、空表连接与 DNS 核心回归、541 仍待实机核实 |
| [V14.2 收尾雷霆大审核 R6](reports/v14.2/收尾雷霆大审核R6.md) | 历史修订：两项 P3 修复、十一条复审、全量国内表和 52 个已声明单标签边界、独立包核心回放 |
| [V14.2 雷霆审核续修 R5](reports/v14.2/雷霆审核续修R5.md) | 历史修订：四项修复、11 条需求三端复审、独立发现程序及全新包核心重放 |
| [V14.2 雷霆审核续修 R4](reports/v14.2/雷霆审核续修R4.md) | 历史修订：Azure 精确表闭合当时跨端差异，11 条有限需求复核 |
| [V14.2 雷霆审核续修 R3](reports/v14.2/雷霆审核续修R3.md) | 历史修订：DoH、LAN、Azure 通配符和入站旁路；当时剩 1 处覆盖差异 |
| [V14.2 雷霆审核修复 R2](reports/v14.2/雷霆审核修复R2.md) | 历史修订：四项新修复、三端跨组对照、核心重放与未验收边界 |
| [V14.2 雷霆审核修复 R1](reports/v14.2/雷霆审核修复.md) | 历史修订：五项修复、选择器与旧阶段回执，原结论保留 |
| [V14.2 收尾雷霆审核](reports/v14.2/收尾雷霆审核.md) | 国内分组、API 真实地址解析修补、核心复验及浏览器待验收项 |
| [V14.2 核实与修复](reports/v14.2/核实与修复.md) | 前次 review-fixes-r1 修复记录，原结论保留 |
| [项目结构](reference/项目结构.md) | 文件职责、临时产物、旧版归档和迁移依据 |
| 公开固定基线 `releases/v14.3/validation/inputs/` | 生成及反例测试必需的历史输入；额外根归档不随公开版分发 |

使用说明放 `guides/`，操作与更新流程放 `maintenance/`，目录与文件约定放 `reference/`，版本审核结论放 `reports/<version>/`。外部审核原文保存为证据输入，当前结论以当前报告与绑定源码哈希的回执为准。

历史 V14.2 报告原文中的 `releases/v14.2/` 表示当时布局，公开固定基线现位于 `releases/v14.3/validation/inputs/v14.2-baseline/`；历史报告不作为当前下载入口。共同需求原文保留十一条设计目标，个人定制条款不进入公开版本。
