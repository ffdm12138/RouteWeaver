# FlClash 双内核独立入口

目标为 Windows、Android、macOS 的 FlClash 0.9.6 起提供 Concord 独立主版和纯 IPv4 版。保留 0.9.5 的 Mihomo 脚本和地址，保持全部现有入口的字节。仅在构建阶段共享分流规则，不在运行时探测内核或转换成另一版本。单写者自审，资料限公开源码及隔离合成回执。

先复现旧输入携带的扩展和缺失的目标文件。检查重建、规则顺序、重复应用、地址族、保存选择、故障回退、出站和解析。用隔离 Windows 内核验证两轨，平台配置导入与真机接管分别记录。未授权更改任何设备。按[公开流程](../../docs/maintenance/开源与发布.md)核对源码和附件，失败停止发布。回退可继续使用 rc.46 和纯 IPv4 rc.37。

## 隔离验证

新入口排除不支持的提供者表达式、TUN 栈与定制核心字段，遇到上游非空表达式明确报错。两轨旧 18 个入口与已发附件摘要一致。按[指南](../../docs/guides/FlClash双内核.md)重建并执行 Node 测试及官方 Windows 0.9.5、0.9.6 双包全量回放。两轨三平台脚本均通过宿主及配置导入检查，Windows 覆盖 180 项选择与故障场景、40 项本地媒体检查及加密 DNS。[机器回执](../../releases/v14.3/validation/flclash-concord-r1.json)绑定二进制、输入与测试程序。

受限范围包括真实 TUN、账户、外部节点、运营商 IPv6、Android 与 macOS 真机接管。后续客户端版本需复跑。

## Windows 路径复核

[首次 Windows 检查](https://github.com/ffdm12138/RouteWeaver/actions/runs/50106739689/job/154492632311)在提供者回放前停止。临时目录使用 8.3 文件名，而临时规则文件已经解析为长路径。本机通过缩短临时目录名复现。回放程序改为对双方都取严格解析的绝对路径，仍拒绝同名上级文件和越界绝对路径。新增无进程单测覆盖这三个条件。保留 r1 作为当时记录，未发布该提交。

在短路径下重跑完整双包验证。[r2 回执](../../releases/v14.3/validation/flclash-concord-r2.json)与 r1 除修订号和回放宿主代码哈希外完全相同。

## 公开交付

[源码 888ed435](https://github.com/ffdm12138/RouteWeaver/commit/888ed4355b217ea08b45ff8a41bd878a0b0d5e5f)在 Windows、Ubuntu 通过源码、脚本引擎和公开内容检查。Windows 的两包快速回放通过。ProjectClash 的 macOS 检查因托管机器不足被取消，单项重试通过。[源码检查](https://github.com/ffdm12138/RouteWeaver/actions/runs/50108935941)

[主版 rc.47](../releases/v14.3.0-rc.47.json)和[纯 IPv4 rc.38](../releases/v14.3.0-ipv4-only-rc.38.json)为同一提交的预发布。两个远程标签均指向该提交。每轨 12 个文件和校验表均匿名回下载，逐文件核验长度、远端及本地摘要、发布清单。每轨 6 项 CI 成功。本人审核，未独立复核。
