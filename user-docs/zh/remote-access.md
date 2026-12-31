# 从其他设备打开 pi-web

pi-web 只在你自己的电脑上监听。要从别处打开它，可以用下面任意一种方式：

| 方式 | 适合 | HTTPS | 手机通知 |
|---|---|---|---|
| [Tailscale](#tailscale)（推荐） | 你自己的设备，在任何地方 | 是 | 支持 |
| [家里或办公室的网络](#your-local-network) | 在隔壁房间快速看一眼 | 否 | 不支持 |
| [SSH 隧道](#ssh-tunnel) | 你本来就能通过 SSH 连接的服务器 | 否 | 不支持 |
| [piremotecontrol 网站](#the-piremotecontrol-website) | 你自己的设备，不用 Tailscale | 是 | 支持。在 iPhone 或 iPad 上，要先[把网站添加到主屏幕](phone.md#get-a-message-when-pi-is-done) |

> 任何能打开 pi-web 的人，都能让 pi 在那台电脑上运行命令。请保管好令牌，不要把 pi-web 放到公网上。[更多安全说明](security.md)

## Tailscale

[Tailscale](https://tailscale.com) 把你的设备连成一个私有网络。pi-web 用 **Tailscale Serve** 在这个网络里获得一个 HTTPS 地址，只有网络里的设备能打开它。

1. 在两台设备上安装 Tailscale 并登录。
2. 在[管理控制台的 DNS 设置](https://login.tailscale.com/admin/dns)里，启用 MagicDNS 和 HTTPS Certificates。
3. 在 pi 里输入 `/pi-web restart`。
4. 输入 `/remote` 获取可扫描的二维码，或输入 `/pi-web status` 查看地址。
5. 如果地址打不开，在终端里运行 `tailscale serve status`。结果里必须列出端口 31415。如果没有，说明上面有某一步没做。

地址类似 `https://your-computer.your-network.ts.net:31415`。只要 Tailscale 正在运行并且设置了令牌，pi-web 每次启动时都会配置好这个地址。安装程序会为你生成一个令牌。

**在 macOS 上**，先打开 Tailscale 应用，批准它请求的权限并登录，然后再重启 pi-web。

**在 Linux 上**，`tailscale serve` 可能需要权限。给你的用户授权一次即可：

```bash
sudo tailscale set --operator=$USER
```

**pi-web 停止后，这个地址仍会保留在 Tailscale 里。** 要删除它，运行 `tailscale serve --https=31415 off`。下次带令牌启动时，pi-web 会重新添加它。

**端口被占用了？** 如果 Tailscale 已经在端口 31415 上提供其他服务，pi-web 不会动它，并会在日志里说明。这时请[更改 pi-web 的端口](configuration.md#change-the-port)。

## 你的本地网络

用这台电脑在网络中的地址启动 pi-web，并带上令牌：

```bash
TOKEN=$(openssl rand -hex 16); echo "Token: $TOKEN"
PI_WEB_TOKEN=$TOKEN ~/.pi/agent/bin/pi-web --host 192.168.1.50
```

然后在另一台设备上打开 `http://192.168.1.50:31415`，输入令牌。

- 没有令牌时，pi-web 拒绝在这样的地址上启动。`--insecure` 会关闭这项检查。这样网络里的任何人都能在你的电脑上运行命令，所以只能用于测试。这种情况下，请用 IP 地址、电脑本身的名称或它的 Tailscale 名称打开 pi-web。没有令牌时，它会拒绝其他名称，例如 `mini.lan`。
- 连接没有加密。只在你信任的网络里这样做。
- 先用 `/pi-web stop` 停掉在后台运行的 pi-web。

## SSH 隧道

如果你能通过 SSH 连接某台电脑，就不需要别的东西了：

```bash
ssh -L 31415:127.0.0.1:31415 you@your-server
```

这个连接保持打开时，在你的电脑上访问 `http://127.0.0.1:31415`，看到的就是服务器上的 pi-web。如果两边都运行着 pi-web，请把第一个端口换一个，例如 `-L 31500:127.0.0.1:31415`。

## piremotecontrol 网站

你可以从 [app.piremotecontrol.com](https://app.piremotecontrol.com) 使用这台电脑，不需要 Tailscale，也不用开放端口。连接是由 pi-web 主动向网站发起的。如果不执行下面的步骤，它永远不会连到那里。

**你需要在网站上有一个账号。目前只能通过邀请获得。**

> **任何能使用你网站账号的人，都能以你的权限使用这台电脑上的聊天、shell 命令、计划任务和文件。** 它不是沙盒。他们还能在这里[发起 pi-web 更新](#update-pi-web-from-the-website)。
>
> **网站能读取经过它的内容：** 聊天、回答、文件和命令输出。网站声称不会存储这些内容，但 pi-web 无法核实。只有在你信任这个网站时，才连接电脑。[它存储什么](https://app.piremotecontrol.com/privacy)

1. 在网站上打开 **设置 → 机器**，添加一台机器。
2. 在这台电脑的终端里运行网站显示的命令。

网站还能在这台电脑上[修改文件](#change-files-through-the-website)、[打开终端](#open-a-terminal-through-the-website)和[更新 pi-web](#update-pi-web-from-the-website)。网站上没有预览功能。

下面的命令分别用于查看哪个网站可以使用这台电脑，以及断开连接：

```bash
~/.pi/agent/bin/pi-web remote status
~/.pi/agent/bin/pi-web remote disconnect
```

如果你在 macOS 或 Linux 上是[不通过 pi 包](install.md#install-without-the-pi-package)安装的 pi-web，请把 `~/.pi/agent/bin/pi-web` 换成 `pi-web`。

`disconnect` 会说出它删除的密钥名称。如果找不到密钥，或者找到了多个 pi-web 的密钥，它什么都不会删除，并会告诉你。这时加上 `--agent-dir` 和你要操作的那个 pi-web 的 agent 文件夹，例如 `--agent-dir ~/.pi/agent`。

断开连接后，也要在网站上移除这台机器。通过网站打开的终端会结束，但回答、聊天命令和计划任务会继续运行。要停止它们，请在 pi-web 里操作。

在 Windows 上，还没有人试过这个功能。

### 通过网站修改文件

在会话的 **文件** 标签页里，你可以编辑并保存文本文件，新建文件和文件夹，重命名它们，以及删除单个文件或单个空文件夹。**这些操作发生在你的电脑上。删除前会先询问，删除后无法恢复。** 在提供这些功能之前，网站会在每个浏览器里提示你一次。

这需要那台电脑上是 beta.59 或更新的版本。如果 pi-web 版本较旧，网站会显示文件，但没有 **编辑** 和 **管理**，也不会说明原因。

**要在某台电脑上关闭此功能，** 请在那台电脑上打开它的 pi-web，而不是在网站上操作。在 **设置 → 其他机器选项** 里关闭 **允许在“文件”中编辑**。这也会同时关闭那边“文件”标签页里的修改功能。网站会显示它是否开启，但不能更改。

> **这个开关只能防止误操作。** 能使用你账号的人，仍然可以通过聊天让 pi 修改文件。

- 通常存放密钥的文件（例如 `.env`）、`.git` 文件夹，以及 pi 和 pi-web 的登录文件，在“文件”中无法打开或修改。
- 如果文件在此期间已在电脑上被改过，在用你的文本替换它之前会先询问你。
- 如果保存时连接中断，页面会提示无法确认是否保存成功。你的文本会作为草稿保留在那个浏览器标签页里。如果在新建、重命名或删除之后没有收到回应，页面会重新加载该文件夹一次。如果这次也失败，请在连接恢复后刷新列表。

### 通过网站打开终端

**每台已连接的电脑默认都开启了终端，包括在这次更新之前就连接的电脑。** 它会以你的用户权限在会话文件夹里打开一个 shell。pi 不会记录它，也不会对它施加自己的限制。你在里面输入的所有内容，包括密码，都会经过网站。

在某个浏览器里，某台电脑的终端第一次可用时，网站会发出警告。警告里的命令写的是 macOS 和 Linux 上 pi 包的常规位置 `~/.pi/agent/bin/pi-web`，不一定是你电脑上的实际路径。

更新之后，在已连接的电脑上运行 `pi-web remote terminal off`，并使用更新后程序的完整路径。你的 PATH 里可能有一个旧副本排在前面。当 pi-web 在终端开启的状态下连接时，它在那台电脑上的日志会打印出确切的命令。`remote connect` 在连接前也会打印它。beta.52 和 beta.53 没有这个命令。

已打开的网站终端会在几秒内结束，即使 pi-web 连不上网站也是如此。更新之后，或用同一个 agent 文件夹重新连接后，这个选择仍然保持关闭。它不会关闭你自己 pi-web 里的终端。如果在那个 pi-web 里关闭 **设置 → 终端**，在该设置关闭期间，网站终端也会一并关闭。

关闭网站终端并不能阻止能访问你账号的人通过聊天运行命令。你没有连接过的电脑不受影响。

### 从网站更新 pi-web

网站上的 **设置 → 机器** 会显示已连接的电脑是否有更新版本的 pi-web 可用，并提供更新按钮。

**任何登录了你账号的人，都能对每台已连接的电脑发起更新，** 包括你以前连接的电脑。没有任何设置可以关闭这一点。如果你不希望这样，请[断开这台电脑的连接](#disconnect-a-computer)。

**更新会重启 pi-web。** 这可能中断正在生成的回答，并结束所有打开的终端，包括你在自己的 pi-web 里打开的终端。pi 在后台启动的程序（例如开发服务器或耗时很长的构建）也可能结束。页面会警告你，但不会说明哪些程序正在运行，而且 **等它们完成后再更新** 也不会等这些程序。

网站只能请求更新，不能选择版本或来源。你的电脑会自己获取我们最新发布的版本，并检查它是否由 pi-web 自己的发布流程构建。如果检查未通过或无法进行，就不会安装任何东西。但这限制不了拿到你账号的人：他们本来就能通过聊天在那里运行命令。

这个功能从 beta.58 起可用。更旧的 pi-web 要先在电脑上更新：用[常规方式](install.md#update)；如果当初是用网站自带的命令安装的，则用[这条命令](#the-first-update-by-hand)。

1. 在网站上打开 **设置 → 机器**。在每个浏览器里第一次使用时，请阅读提示并确认。确认之前不会出现按钮。
2. 点击某台电脑旁的 **更新**，或点击 **全部更新**。
3. 如果那边有回答正在生成或有终端开着，页面会列出它们。选择如何处理：
   - 默认选中 **等它们完成后再更新**。它会等到没有任何东西在运行，最长等 24 小时。**不更新** 会结束等待。重启 pi-web，或在电脑上自行发起更新，也会结束等待。
   - **停止它们并立即更新** 会把它们结束掉。

只有由 pi-web 运行的东西才算数。在单独终端里运行的 pi 会继续运行，更新也不会等它。

当有多台电脑可更新时，才会出现 **全部更新**。它会逐台更新。如果某一台失败，或者你关闭了页面，其余的就不会更新。

**如果新版本启动不了，** 电脑大约两分钟后会自动退回旧版本，页面也会说明。网站无法在那台电脑上再次启动这个版本。请等下一个版本发布，或在电脑上更新。

- 启动成功、之后才停止运行的版本不会被回退。
- 如果电脑在重启后马上关机，而新版本又启动不了，就没有任何机制能回退它。请在那台电脑上[重新安装 pi-web](install.md)。
- 如果回退失败，pi-web 会一直处于停止状态，网站只会显示这台电脑离线。
- 还没有人在 Mac 上试过用这个按钮更新。

**网站无法更新以下情况：**

| pi-web | 怎么做 |
|---|---|
| 在 Windows 上，或在 pi 的设置里使用了自定义的 `npmCommand` | 在那边的 pi 里运行 `/pi-web update` |
| 用[脚本安装、不通过 pi 包](install.md#install-without-the-pi-package) | 在那边重新运行脚本。`/pi-web update` 不会更改这个程序 |
| 位于另一个 agent 文件夹（`PI_CODING_AGENT_DIR`） | 用[对应的命令](#the-first-update-by-hand)更新 |
| npm 被设置为不运行 pi-web 的安装程序（`allowScripts`） | 在那边的 pi 里先运行 `/pi-web update`，再运行 `/pi-web install` |
| 不是由服务运行的，例如手动启动的 | 在那台电脑上更新 |
| 在 pi 的设置里固定了版本 | 在那边的 pi 里运行一次 `/pi-web update`。之后就可以从网站更新 |

网站在每台电脑上每小时最多尝试三次。失败的尝试也计算在内。

#### 第一次手动更新

更新方法取决于那台电脑上的 pi-web 是怎么安装的：

- **用[安装脚本](install.md#install-without-the-pi-package)、不通过 pi 包安装：** 在那台电脑自己的终端里或通过 ssh 重新运行脚本。本节其余内容与你无关。
- **通过 pi 包安装：** 用[常规方式](install.md#update)更新。
- **用网站的设置命令安装：** 请继续往下看。

设置命令只安装程序本身，不安装 pi 包，所以那边的 pi 可能不认识 `/pi-web update`。请等到没有回答正在生成、没有终端开着时再操作：这次更新会不经询问就停掉它们。然后在那台电脑上运行：

```bash
pi install npm:@ygncode/pi-web@beta
~/.pi/agent/bin/pi-web -version
```

- **请使用电脑自己的终端或 ssh，** 不要用 pi-web 的终端或会话。在那里更新会在中途把自己停掉。如果已经发生了，请在普通终端里重新运行命令。
- **如果第二行仍然显示旧版本，** 说明 npm 12 没有运行安装程序。在终端里启动 pi，输入 `/pi-web install`。
- **从 beta.55 起，** 也可以改用那台电脑自己的 pi-web 里的更新按钮。在更旧的版本上，点了那个按钮后 pi-web 可能会一直处于停止状态。在 Linux 上，`systemctl --user start pi-remote-control.service` 可以重新启动它。
- **如果你运行设置命令时带了 `PI_CODING_AGENT_DIR`，** 程序就在该文件夹的 `bin` 文件夹里。请改用下面的命令，并填入该文件夹的路径，否则你会装出第二个 pi-web：

```bash
export PI_CODING_AGENT_DIR=/path/to/that/folder
export PI_WEB_INSTALL_DIR="$PI_CODING_AGENT_DIR/bin"
pi install npm:@ygncode/pi-web@beta
"$PI_CODING_AGENT_DIR/bin/pi-web" -version
```

如果仍然显示旧版本，在同一个终端里启动 pi，输入 `/pi-web install`。不设置 `PI_WEB_INSTALL_DIR` 的话，它会找不到可安装的内容。

还没有人在 Mac 上试过这种首次更新。

### 断开电脑的连接

在网站上的 **设置 → 机器** 里移除这台机器。或者在电脑上运行下面的命令，之后再到网站上移除它：

```bash
~/.pi/agent/bin/pi-web remote disconnect
```

如果你是用脚本安装的 pi-web，请把 `~/.pi/agent/bin/pi-web` 换成 `pi-web`。

断开连接还会在几秒内取消仍在等待中的更新。如果你是在电脑离线时从网站上移除机器，那要等它再次连接时才会取消。已经开始的更新会继续进行。[关于这个命令的更多说明](#the-piremotecontrol-website)

## 访问令牌

令牌保存在 `~/.config/pi-web/env` 中，名为 `PI_WEB_TOKEN`。

| 在 pi 中 | 作用 |
|---|---|
| `/pi-web token` | 显示令牌 |
| `/pi-web set-token NEW` | 更改令牌。之后运行 `/pi-web restart` |

浏览器只要求输入一次令牌，并记住 30 天。更改令牌后，每台设备都必须输入新令牌。手机丢了，也是用这个办法让它无法再打开 pi-web。

**没有令牌时，pi-web 只响应本机的访问，** 除非你使用 `--insecure`。凡是经由 Tailscale 或代理（例如 nginx 或 Caddy）过来的请求，它一律拒绝。

**如果你用自己的代理，** 它必须把访问时使用的地址原样传给 pi-web：即带端口的 `Host` 请求头。否则 pi-web 也许能打开，但它会拒绝你输入的令牌、消息、`!` 命令、新建会话和设置更改。模型列表和 git 功能也可能失败。

脚本可以通过请求头发送令牌：`Authorization: Bearer TOKEN` 或 `X-Pi-Token: TOKEN`。对大多数脚本来说，用 [pi-web-ctl](pi-web-ctl.md) 更简单。
