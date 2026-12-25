# OpenWrt / OpenClash 使用说明

在 SubFusion 的融合方案中勾选并保存来源。复制「OpenWrt / OpenClash」专用链接，添加到路由器的配置订阅。手动更新原订阅即可获取新规则。Nikki 使用同一份 OpenWrt 配置。

## 面板排序与旧选择

zashboard 按内核 `GLOBAL` 的成员顺序排列策略组。OpenWrt 入口将可见卡片按配置顺序写入隐藏的 `GLOBAL`。实际手选请用末尾的「全局模式」，其中只列 AI、视频、直连、拒绝和可用节点。默认跟随 AI。

如果旧面板曾把 `GLOBAL` 固定在某个仍存在的业务组，内核可能恢复该选择。此时在面板显示隐藏组，选回 `GLOBAL → 全局模式` 即可，不必清除全部选择。旧的 `DIRECT` 或已移除项会经「全局入口」回到「全局模式」。切回规则后业务分流保持原样。

## 网络模式

| 规则版本 | 场景 | 核心的 IPv6 与 DNS |
|---|---|---|
| 主版 · `ipv4-local` | WAN 只有 IPv4 | 核心保持 IPv6 能力。业务 DNS 抑制 AAAA、SVCB 与 HTTPS 记录。代理可将域名交给远端解析 |
| 主版 · `dual-stack` | WAN 的 IPv4 和 IPv6 均可用 | 核心 IPv6 与 DNS AAAA 开启 |
| 纯 IPv4 | 约束本机互联网地址族 | 关闭核心 IPv6 和 DNS AAAA，节点拨号强制 IPv4 |

主版节点域名沿用 RouteWeaver 的 IPv4 优先行为，显式指定的节点地址族仍有效。IPv4 上游只可连接具有 IPv4 接入路径的节点。IPv6 专用目标能否通过代理访问取决于协议、远端解析和节点出口。

## 核对 OpenClash 的最终运行配置

通过原版 Mihomo 启用 Fake-IP 和规则模式。采用「Dnsmasq 转发」，让 OpenWrt 的 dnsmasq 继续监听 LAN 的 DNS 端口并解析本地名称。关闭追加上游 DNS、自定义 DNS 和 `respect-rules` 覆写。停用绕过中国大陆 IP、BT/P2P 直连和会重新替换策略组或规则的订阅模板。保留 `blacklist` Fake-IP 排除模式，进程匹配设为 `off`。

- 按表核对实际运行文件中独立的 `ipv6` 和 `dns.ipv6`。OpenClash 会重新写入两项，并管理透明代理、控制器和 DNS 监听端口。
- 检查业务 `nameserver-policy` 中 DoH 的策略组后缀，确认节点引导 DNS 独立。本地域、未限定的本地主机名和私网 PTR 由路由器处理。意外到达核心的这些查询在核心结束，并排除 Fake-IP。校园 `edu.cn` 和 `ac.cn` 的路由器配置使用既有的直连 DoH。
- OpenClash 的域名嗅探开关会重建 `sniffer`。如需保留 RouteWeaver 的原始 IP 域名恢复及 QUIC UDP/80 嗅探，将下载 YAML 中的整个 `sniffer:` 段放入 OpenClash 的自定义嗅探配置，并启用该项。核对最终 YAML 中端口、跳过项与模式对应的 `override-destination`。
- 连续核对原有规则、组名、用户主动选择的 DIRECT、三档备用组和 `empty-fallback: REJECT`。公开版的预设分流会直连部分业务。自动备用链使用代理节点、跳过和拒绝项。

## Tailscale 连接国内对端

两轨在通用 UDP 兜底前为 Tailscale 默认源端口增加一条 `DIRECT` 规则。包必须来自非 `INNER` 的 UDP 源端口 41641、没有域名，目标端口为 1024–65535，且目标 IP 命中已有的国内 IP 规则集。先前的业务、私网、STUN 与向日葵规则仍然优先。仅目的端口为 41641、国内 UDP/443 或没有可用地域数据都不会触发这条例外。

网关无法识别各设备上的发送进程。同一源端口上的其他程序若满足全部条件也会直连。改过源端口的设备可能无法匹配。网关选择直连出口后，实际连接仍受两端 NAT 和防火墙影响，Tailscale 可继续使用原有中继。请在网关核实规则和出口，再在客户端用 `tailscale ping` 和 `tailscale status` 确认对端路径。

需要自用私有 DERP 的维护者，可在私有生成输入的 `x-routeweaver.derp-ipv4` 指定单个 IPv4。两轨只为该地址的 TCP/34443 生成精确直连，不影响其他端口、UDP、官方 DERP 或网关内核白名单。默认未配置，不发布个人地址。AI 和视频的主备及跳档探测间隔均为 15 秒，单次超时仍为 3000 毫秒。

## QQ 图片 UDP、RustDesk 与向日葵远控

两轨订阅都将发往 `111.51.129.0/24` 和 `120.233.38.0/24` 的 UDP/443、来自中国大陆 IP（`v12r-ip-cn`）的向日葵 `UDP/4118` 信令，以及 RustDesk 服务域（排除 `api.rustdesk.com`、`admin.rustdesk.com` 与 STUN，保留在「漏网之鱼」）和已确认服务器 IPv4（`209.250.254.15/32`、`15.204.87.212/32`）交给「国内网站」（默认 `DIRECT`，切为代理时配对 `,REJECT`）；同时在 `sniffer.skip-domain` 中保留 `+.oray.net`，防止直接按国内 IPv4 连接的向日葵 443 转发因证书 SNI `slp2p-*.oray.net` 在公网 DNS 返回 NXDOMAIN 而被覆盖目的地失败。匹配依据是域名/目的 IPv4、协议与端口（OpenWrt 不启用进程匹配），适用于网关接管的所有设备。已识别的公司业务和通用 STUN 规则优先于这些例外，对端无固定特征的随机端口 P2P 打洞仍以桌面端进程规则或路由器自然回落为准。

## 局域网与 WAN

私人 Wi-Fi 与有线端口使用同一个受信任 LAN 桥，关闭私人 AP 的客户端隔离。LAN 使用原生 DHCP、dnsmasq 本地解析、ARP、IPv6 邻居发现、广播和组播。若本地使用 `.lan`、`.local`、`.home.arpa` 或自定义后缀，按各名称的协议由 dnsmasq 或 mDNS 在 LAN 内处理。使用 Tailscale MagicDNS 时，由本地解析器按实际尾网设置转发。

公网入口使用独立 WAN 防火墙区，阻止 WAN 对路由器管理、LAN 设备及发现协议的访问。IPv4 上游保留 LAN 链路本地地址、ULA 和组播，避免发布不可达的 IPv6 默认路由，并封住未经许可的 WAN IPv6 转发。纯 IPv4 配置同样可以保留原生 IPv6 LAN。

独立断网保护在设备侧配置，通过接口与防火墙区识别 WAN。目的地址落在 RFC1918 或 ULA 不授予 WAN 放行权限。单独验证 WAN 断开、核心退出、OpenClash 重启、防火墙重载、节点全失效和手动认证。每种状态均检查 LAN 内的 DHCP、名称解析、设备发现、文件共享和本地管理。实际 WLAN、透明接管和保护状态须在路由器验收。
