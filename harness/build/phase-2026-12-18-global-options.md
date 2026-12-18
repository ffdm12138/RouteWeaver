# 全局模式的手选出口和面板顺序

两轨同时修正。「全局模式」仍在末尾，默认跟随 AI。可选视频、直连、拒绝及单节点。不得把自动选择、备用或业务组加入该卡。OpenWrt 面板通过内核 GLOBAL 的成员推断卡片顺序，需在不改变原有业务出口、用户排序和全局模式默认值的前提下恢复该顺序。

先复现旧版的成员与排序问题，再做静态、重复覆写、重名、提供者、双内核和隔离 OpenWrt 回放。核对两轨打包、标签、远端附件与 CI。真实客户端不接管。回退可重新导入前一对公开文件，保留旧回执。

## 隔离回放

新断言在原版看到自动与业务组，缺失直连、拒绝和单节点。调整后，22 个脚本的 88 组输入与两份原生配置通过。核对提供者、重名、幂等、24 份前版源码的规则部分和 126 份受保护结果。四类缓存下共 195,106 项策略检查通过。

[网关回执](../../releases/v14.3/validation/global-mode-r2.json)覆盖两轨。对隔离内核的控制器响应按 GLOBAL.all 排序，和配置可见顺序一致。初始跟随 AI 备用，手选视频备用、直连、拒绝及单节点，切回规则，逐项核对 TCP 与 UDP。校验 4、50、100、300、500、512 节点。若曾把内核 GLOBAL 固定到仍存在的业务组，需选回全局模式。

[FlClash 回执](../../releases/v14.3/validation/flclash-global-r2.json)覆盖 0.9.5 和 0.9.6 的 Windows 核心及脚本宿主。各自验证两轨三平台、提供者、旧 GLOBAL 直连缓存、手选视频重载、直连、拒绝、单节点及切回规则。两轨三类缓存共 180 项主备检查。未验证移动设备、macOS 客户端及 Shadowrocket 原生切换。

## 公开交付

发布提交 [`6d1d3e422011`](https://github.com/ffdm12138/RouteWeaver/commit/6d1d3e42201163c68eaf2210b3d366cfcdd1cfaf)。主版 rc.49 和纯 IPv4 版 rc.40 的标签均指向该提交，26 份预发布附件已匿名下载并逐项核对摘要。[源码检查](https://github.com/ffdm12138/RouteWeaver/actions/runs/50224019773)、[主版附件检查](https://github.com/ffdm12138/RouteWeaver/actions/runs/50225029085)与[纯 IPv4 附件检查](https://github.com/ffdm12138/RouteWeaver/actions/runs/50225068337)通过。
