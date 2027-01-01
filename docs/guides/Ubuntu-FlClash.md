# Ubuntu 上的 FlClash

先在「关于」查看 FlClash 的版本。已订阅带完整规则的 Ubuntu 配置时，在应用里更新原订阅即可。导入过 Windows 固定链接的用户需要换一次链接，固定链接不会根据系统改名。

| FlClash 版本 | 主版，支持双栈 | 纯 IPv4 版 |
|---|---|---|
| 0.9.5 及以前，Mihomo | [Ubuntu](../../releases/v14.3/src/linux/v14.3-linux-flclash.js) | [Ubuntu IPv4](../../releases/v14.3-ipv4-only/src/linux/v14.3-linux-flclash-ipv4-only.js) |
| 0.9.6 起，Concord | [Ubuntu Concord](../../releases/v14.3/src/linux/v14.3-linux-flclash-concord.js) | [Ubuntu Concord IPv4](../../releases/v14.3-ipv4-only/src/linux/v14.3-linux-flclash-concord-ipv4-only.js) |

表中是覆写脚本。使用节点订阅加本地覆写时，只启用与版本对应的一份脚本。使用完整 YAML 时不必叠加脚本。[0.9.6 更新记录](https://github.com/concord-net/FlClash/releases/tag/v0.9.6)列出了更换内核后需要留意的协议和策略组。

## Linux 的区别

- 默认请求标识包含客户端名、版本和 `Platform/linux`，见 [FlClash 的构造逻辑](https://github.com/concord-net/FlClash/blob/v0.9.7/lib/common/package.dart#L7-L12)。它不会区分 Ubuntu 和其他 Linux 发行版。应用修改了请求头时，请手选固定链接。脚本的验证范围不覆盖所有 Linux 发行版。
- FlClash 管理虚拟网卡、网络栈和自动路由。脚本保持 DNS 分流、双栈与纯 IPv4 的选择及原有的 UDP 保护。默认不指定网卡名、路由表、进程 UID、重定向或防火墙标记。迁移时需要绑定物理网卡的用户，请在应用里配置。原装核心的自动模式保留域名恢复，无法从脚本确认网卡的 IPv6 可用性。
- `tailscaled` 和 `tailscale` 使用本机进程名。微信、QQ、RustDesk 和向日葵的进程补充规则只处理既有条件下没有域名的 IPv4 连接，名字分别为 `wechat`、`qq`、`rustdesk`、`sunloginclient`。实际可执行文件名和进程可见性取决于安装方式及权限。未匹配时继续按其他规则处理。
- [应用会合并本机设置](https://github.com/concord-net/FlClash/blob/v0.9.6/lib/common/task.dart#L240-L297)。如果订阅能导入而系统流量不符合预期，先检查应用的进程查找、DNS 和 TUN 覆盖选项。系统代理只覆盖遵循它的应用。TUN 接管、多网卡、休眠恢复及 [systemd-resolved 的本地存根](https://www.freedesktop.org/software/systemd/man/latest/systemd-resolved.service.html)需要在目标机器上另验。不要为导入规则关闭系统 DNS 或防火墙。

## 维护

在仓库根运行 `node tools/build-ubuntu-flclash.cjs` 生成两轨四份独立脚本，随后运行 `node tools/test-ubuntu-flclash.cjs`。生成器使用同代桌面分流数据和独立 Linux 适配层。安装时无需 Windows 文件。

在 Ubuntu amd64 上，把官方 0.9.5、0.9.6 和 0.9.7 的 amd64 deb 包放在同一目录。用普通用户执行 `python3 -B tools/check-ubuntu-cores.py <目录>`。工具先校验发行包和核心摘要，在临时目录使用旧版应用的配置校验接口以及新版的原生解析器，不安装软件、不启动 TUN。Windows 侧用 `python -B tools/replay-ubuntu-flclash.py --mihomo <旧版压缩包> --concord <新版压缩包> --output <新回执路径>` 回放合成流量。两种测试都不能代替 Ubuntu 桌面实际联网验收。
