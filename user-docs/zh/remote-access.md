# 从另一台设备打开 pi-web

pi-web 只监听你自己的电脑。想从别处打开它，可以用下面任一种方式：

| 方式 | 适合 | HTTPS | 手机通知 |
|---|---|---|---|
| [Tailscale](#tailscale)（推荐） | 你自己的设备，在任何地方 | 是 | 是 |
| [家里或办公室的网络](#your-local-network) | 在隔壁房间快速看一眼 | 否 | 否 |
| [SSH 隧道](#ssh-tunnel) | 你已经能通过 SSH 访问的服务器 | 否 | 否 |

> 任何能打开 pi-web 的人，都能让 pi 在那台电脑上执行命令。请保管好令牌，不要把 pi-web 暴露到公网上。[了解更多安全信息](security.md)

## Tailscale

[Tailscale](https://tailscale.com) 把你的设备连到一个私有网络里。pi-web 用 **Tailscale Serve** 在这个网络里获得一个 HTTPS 地址，只有你网络中的设备能打开它。

1. 在两台设备上安装 Tailscale 并登录。
2. 在[管理控制台的 DNS 设置](https://login.tailscale.com/admin/dns)中，启用 MagicDNS 和 HTTPS Certificates。
3. 在 pi 中输入 `/pi-web restart`。
4. 输入 `/remote` 获取用于扫描的二维码，或输入 `/pi-web status` 查看地址。
5. 如果地址打不开，请在终端运行 `tailscale serve status`。结果里应该列出端口 31415。如果没有，说明上面某一步漏掉了。

地址类似 `https://your-computer.your-network.ts.net:31415`。只要 Tailscale 正在运行且已设置令牌，pi-web 每次启动时都会配置好这个地址。安装程序会为你生成一个令牌。

**在 macOS 上**，重启 pi-web 之前，先打开 Tailscale 应用，批准它请求的权限并登录。

**在 Linux 上**，`tailscale serve` 可能需要权限。给你的用户授权一次即可：

```bash
sudo tailscale set --operator=$USER
```

**端口被占用了？** 如果 Tailscale 已经在端口 31415 上提供其他服务，pi-web 不会改动它，并会在日志里说明。请[更改 pi-web 的端口](configuration.md#change-the-port)。

## Your local network

用你电脑在网络中的地址启动 pi-web，并设置令牌：

```bash
TOKEN=$(openssl rand -hex 16); echo "Token: $TOKEN"
PI_WEB_TOKEN=$TOKEN ~/.pi/agent/bin/pi-web --host 192.168.1.50
```

然后在另一台设备上打开 `http://192.168.1.50:31415` 并输入令牌。

- 没有令牌时，pi-web 拒绝在这样的地址上启动。`--insecure` 可以关闭这项检查，但这样网络中的任何人都能在你的电脑上执行命令，所以只应在测试时使用。
- 连接没有加密。只在你信任的网络里这样做。
- 先用 `/pi-web stop` 停掉在后台运行的 pi-web。

## SSH tunnel

如果你能通过 SSH 访问一台电脑，就不需要别的东西了：

```bash
ssh -L 31415:127.0.0.1:31415 you@your-server
```

只要这个连接还开着，在你的电脑上打开 `http://127.0.0.1:31415` 看到的就是服务器上的 pi-web。如果两边都在运行 pi-web，请把第一个端口换成别的，例如 `-L 31500:127.0.0.1:31415`。

## 访问令牌

令牌保存在 `~/.config/pi-web/env` 中，名为 `PI_WEB_TOKEN`。

| 在 pi 中 | 作用 |
|---|---|
| `/pi-web token` | 显示令牌 |
| `/pi-web set-token NEW` | 更改令牌。之后请运行 `/pi-web restart` |

浏览器只会要求输入一次令牌，并记住 30 天。更改令牌后，每台设备都要输入新令牌。手机丢了，也可以用这个办法把它挡在外面。

脚本可以用请求头发送令牌：`Authorization: Bearer TOKEN` 或 `X-Pi-Token: TOKEN`。对大多数脚本来说，用 [pi-web-ctl](pi-web-ctl.md) 更简单。
