<!-- ARCHITECTURE_AUDIT_CURRENT:BEGIN -->
> **历史架构审计基线 architecture-audit-r1（2026-11-01）**。两轨七客户端的当时源码、有限静态清单及隔离 Windows 核心已验证；跨端设备、原生 auto 能力和真实 AI 账号任务未验收。
> 本轮未安装脚本、改动现用客户端、重启服务或发布 GitHub。历史 rc.5–rc.8 段落及旧回执仅作当时记录，不认证本轮新字节。
> 审计资料 [全架构审计与修复](docs/reports/v14.3/全架构审计与修复.md) · [手动部署与验证](docs/guides/本轮修复手动部署.md)。该候选使用 `tools/verify-current-audit.py` 和 `tools/package-architecture-audit.py`，不重签旧正式发布链。
<!-- ARCHITECTURE_AUDIT_CURRENT:END -->

# 项目目标

两轨均提供七个入口，其中六个 Mihomo JS 支持三档手选备用。新连接优先使用所选主节点，再按档位选路。 [分流合同](docs/需求.md)

公开设计合同为 [docs/需求.md](docs/需求.md)，保留用户共同业务需求；此文件只作目标映射。

1. 公司归组和共享基础设施边界清楚，Google/Gemini/YouTube 同组。
2. 业务 DNS/UDP 跟随所选策略，失败或不支持 UDP 时拒绝，不能静默直连。
3. 保留两个公共手动节点组及业务 DIRECT 选项，正确处理国内/局域网例外与未知目标。
4. 每轨提供 Windows、Ubuntu、macOS 和 Android 的 FlClash 双内核入口，并保留 Clash Verge Rev、Clash Mi、Shadowrocket、ProjectClash 和 OpenWrt 专用入口。
5. 固定来源、可重复生成、完整有限域名合同、包校验和清晰的验收边界。
6. 公开源自足，不依赖外层工作区，不包含个人目标例外、真实节点/订阅、私钥或运行凭证。

完成标准：公开克隆生成及静态检查通过，已有核心回执与当前公开源码哈希一致；ZIP 带许可证、来源、逐成员哈希，全新解压可复验。CI 不代表实机 TUN/VPN、公开 IPv6、浏览器或长时运行验收。

原生设备、Shadowrocket 完整国内 DNS、浏览器与公开 IPv6 仍需独立验收。它们是未来工作，不妨碍如实标注范围的预发布。


2026-10-16 新增目标：不能假定物理网络具备 IPv6 出口。保留标准双栈与手动 IPv4-local 入口，分别处理本机到节点、节点到目标与直连；保留用户显式地址族和同一节点后备，不把连接失败改成 DIRECT。实现与设备边界以需求第 12 条及模式指南为准。

Current authorized scope: one entry per client with both explicit network modes, shared runtime generation, real-engine comparison, allowlisted final-config diagnostics, and a separately verified optional Windows FlClash core pair. Strict routing, core/remote IPv6 and all existing policy boundaries remain. Limited maintainer TUN evidence is distinct from media/device acceptance.
