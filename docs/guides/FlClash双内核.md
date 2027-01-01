# FlClash 按版本选择脚本

先在 FlClash 的「关于」查看版本。**0.9.5 及以前继续用原文件，0.9.6 起使用文件名带 `-concord` 的脚本。** 每个配置仅启用一份。已经收到带分流规则的完整订阅时，直接使用对应版本的订阅，避免重复覆写。

| 系统 | 客户端及内核 | 支持 IPv6 的主版 | 纯 IPv4 版 |
|---|---|---|---|
| Windows | 至 0.9.5 · Mihomo | [双栈](../../releases/v14.3/src/windows/v14.3-windows-flclash.js) | [纯 IPv4](../../releases/v14.3-ipv4-only/src/windows/v14.3-windows-flclash-ipv4-only.js) |
| Windows | 0.9.6 起 · Concord | [双栈](../../releases/v14.3/src/windows/v14.3-windows-flclash-concord.js) | [纯 IPv4](../../releases/v14.3-ipv4-only/src/windows/v14.3-windows-flclash-concord-ipv4-only.js) |
| [Ubuntu](Ubuntu-FlClash.md) | 至 0.9.5 · Mihomo | [双栈](../../releases/v14.3/src/linux/v14.3-linux-flclash.js) | [纯 IPv4](../../releases/v14.3-ipv4-only/src/linux/v14.3-linux-flclash-ipv4-only.js) |
| [Ubuntu](Ubuntu-FlClash.md) | 0.9.6 起 · Concord | [双栈](../../releases/v14.3/src/linux/v14.3-linux-flclash-concord.js) | [纯 IPv4](../../releases/v14.3-ipv4-only/src/linux/v14.3-linux-flclash-concord-ipv4-only.js) |
| macOS | 至 0.9.5 · Mihomo | [双栈](../../releases/v14.3/src/macos/v14.3-macos-flclash.js) | [纯 IPv4](../../releases/v14.3-ipv4-only/src/macos/v14.3-macos-flclash-ipv4-only.js) |
| macOS | 0.9.6 起 · Concord | [双栈](../../releases/v14.3/src/macos/v14.3-macos-flclash-concord.js) | [纯 IPv4](../../releases/v14.3-ipv4-only/src/macos/v14.3-macos-flclash-concord-ipv4-only.js) |
| Android | 至 0.9.5 · Mihomo | [双栈](../../releases/v14.3/src/android/v14.3-android-flclash.js) | [纯 IPv4](../../releases/v14.3-ipv4-only/src/android/v14.3-android-flclash-ipv4-only.js) |
| Android | 0.9.6 起 · Concord | [双栈](../../releases/v14.3/src/android/v14.3-android-flclash-concord.js) | [纯 IPv4](../../releases/v14.3-ipv4-only/src/android/v14.3-android-flclash-concord-ipv4-only.js) |

### 全局模式

1. 先在「高纯净度AI用 · 主节点」选好出口，需要时设置三档备用。全局默认沿用这条路径。未配置可用节点时，继承原组的拒绝策略。
2. 在客户端切到「全局」。末尾的「全局模式」可选 AI 组、视频组、直连、拒绝或具体节点。手选单节点时不经过两组备用。若显示内核入口 `GLOBAL`，让它指向「全局模式」。同名节点已占用显示名时，选择带「原生」后缀的组。使用 OpenWrt 时见[面板排序与旧选择](OpenWrt使用说明.md#面板排序与旧选择)。
3. 切回「规则」后，新连接恢复分流。可提前修改最后一组，规则模式不会引用它。已保存的有效选择可能跨重载保留。旧连接可断开后重试。

作用范围为已交给内核的普通代理连接。全局模式跳过规则表，包括国内直连、广告拦截及仅靠规则执行的限制。显式 DNS 出口、规则下载、健康探测、系统路由与未被接管的流量有各自的设置。纯 IPv4 版继续限制本地解析和拨号，无法单靠全局模式保证整机禁用 IPv6。

两套 FlClash 脚本和 OpenWrt 使用相同的分组。Shadowrocket 原生配置提供同名手选组，需在客户端选用它，尚未验证其原生全局开关能自动绑定。

### 升级与回退

1. 在本机备份现有配置，并记下手选主节点和三档备用。新旧脚本使用相同的业务组名称。
2. 升级客户端后，从**原始订阅**加载新脚本，或者直接改用对应的完整订阅。不要在两份脚本之间串联调用。OpenWrt 上的 Nikki 继续使用 [OpenWrt 入口](OpenWrt使用说明.md)。
3. 核对节点数、提供者、AI 和视频主备、固定节点以及 DNS。发现节点丢失、配置被拒绝、只剩 GLOBAL、分组异常时先停用新配置。在对应的旧客户端恢复备份和原入口。
4. 验证系统代理或 TUN、热点切换、IPv6 和睡眠恢复。Windows 的隔离测试不能替代 Android VPN、macOS 路由或实机网络验收。

### 两个网络版本

- **Concord 主版**默认双栈。原始输入的 `x-routeweaver.network-mode` 可指定 `dual-stack` 或 `ipv4-local`。方案请求 `auto` 时使用双栈并恢复可识别的 HTTP、TLS 和 QUIC 域名，保留业务出口。JS 无法确认网卡的公网 IPv6 可达性。新入口不依赖改造过的 Mihomo，也不写入它的扩展字段或 TUN 栈选择。
- **纯 IPv4**关闭核心与 DNS 的 IPv6，在规则前部拒绝 IPv6 地址，节点及提供者的 `ip-version` 固定为 `ipv4`。代理服务器之后的地址族由服务端决定。系统 DNS、TUN 之外的 IPv6 和应用后置合并仍需按[客户端设置](../../releases/v14.3-ipv4-only/README.md#全机纯-ipv4-的客户端设置)检查。
- **节点提供者**。Concord 遇到 `override.override-expr` 会清空对应提供者，解析命令仍可能成功。新入口直接生成原生字段。主版只给未指定地址族的域名节点和内联成员加 IPv4 偏好，动态更新保留提供者及节点的原生选择。若上游自带非空表达式，请在上游移除或改写为支持的原生字段。脚本会明确报错，不会静默放弃这些条件。需要保留的链式组使用 `dialer-proxy`。和原脚本一样，直接从提供者动态选成员时不启用静态节点三档主备。
- **上游依据**见 [FlClash 0.9.6 发布说明](https://github.com/concord-net/FlClash/releases/tag/v0.9.6)、[Concord 兼容差异](https://github.com/concord-net/concord/blob/1a5fa60285bc2a864a5cd539c55a81f13b31eba0/docs/compatibility.md)和 [provider 解析](https://github.com/concord-net/concord/blob/1a5fa60285bc2a864a5cd539c55a81f13b31eba0/crates/config/src/provider.rs)。版本分界按官方正式版划分。非官方换核构建请按实际内核选文件。后续新版本需重新验证。

### 维护和回归

共享业务表、策略组和分流顺序在构建阶段展开。Concord 直接从[独立运行时代码](../../releases/v14.3/runtime/concord/)生成，无客户端版本探测。共用策略变更时先按[发布流程](../maintenance/开源与发布.md)重建两轨旧入口，随后执行以下命令。

```sh
node tools/build-flclash-concord.cjs
node tools/build-flclash-concord.cjs --check
node tools/test-flclash-concord.cjs
node tools/test-global-mode.cjs
```

发布新修订时，先生成[网关及主备回执](../../releases/v14.3/validation/global-mode-r2.json)。其中 `manual.json` 和 `manual-ipv4.json` 分别来自 `tools/test-manual-lane-egress.py` 对两条 OpenWrt 入口的回放。完整双内核测试读取该回执的 15 种主备情形，并在运行中切换全局、手选、重载、切回规则。探测和用户请求占用不同的回环目标端口。

原生验证需要 Windows x64、Python 3.12、Node 24、支持 QUIC 的 PowerShell 7 和 OpenSSL 3。将官方 [0.9.5](https://github.com/concord-net/FlClash/releases/tag/v0.9.5) 与 [0.9.6](https://github.com/concord-net/FlClash/releases/tag/v0.9.6) Windows amd64 便携包另存为 `old.zip` 和 `new.zip`，指定一个尚未存在的报告路径。

```sh
python -X utf8 -B tools/replay-flclash-concord.py --mihomo old.zip --concord new.zip --output replay.json
```

程序校验压缩包和所需文件摘要，在临时目录调用两个发行版各自的 `rust_api.dll` 与 `FlClashCore.exe`。合成节点仅连接回环。完整测试临时独占回环 UDP 80、443 和 8000，若已占用请在另一台测试机运行。临时证书仅由测试配置加载。用 `--quick` 替代 `--output replay.json` 可仅跑脚本、解析、提供者、负例和完整缓存回放。完整结果核对后才更新[双内核回执](../../releases/v14.3/validation/flclash-global-r2.json)。

[脚本桥](../../tools/flclash_script.py)的分派号来自上游 [0.9.5](https://github.com/concord-net/FlClash/blob/v0.9.5/plugins/rust_api/rust/src/frb_generated.rs) 与 [0.9.6](https://github.com/concord-net/FlClash/blob/v0.9.6/plugins/rust_api/rust/src/frb_generated.rs) 的生成绑定，消息结构见 [Dart Native API](https://github.com/dart-lang/sdk/blob/main/runtime/include/dart_native_api.h)。新版本须重新检查接口、库摘要、配置诊断与代理状态。不要只改版本号或跳过摘要校验。
