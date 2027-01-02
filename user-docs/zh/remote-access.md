# 从其他设备打开 pi-web

pi-web 只在你自己的电脑上监听。要从别处打开它，可以用下面任意一种方式：

| 方式 | 适合 | HTTPS | 手机通知 |
|---|---|---|---|
| [Tailscale](#tailscale)（推荐） | 你自己的设备，在任何地方 | 支持 | 支持 |
| [家里或办公室的网络](#your-local-network) | 在隔壁房间快速看一眼 | 不支持 | 不支持 |
| [SSH 隧道](#ssh-tunnel) | 你本来就用 SSH 连接的服务器 | 不支持 | 不支持 |
| [piremotecontrol 网站](#the-piremotecontrol-website) | 你自己的设备，不用 Tailscale | 支持 | 支持。在 iPhone 或 iPad 上，要先[把网站添加到主屏幕](phone.md#get-a-message-when-pi-is-done) |

> 谁能打开 pi-web，谁就能让 pi 在那台电脑上运行命令。请保管好令牌，不要把 pi-web 放到公网上。[更多安全说明](security.md)

## Tailscale

[Tailscale](https://tailscale.com) 把你的设备连成一个私有网络。pi-web 用 **Tailscale Serve** 在这个网络里获得一个 HTTPS 地址，只有网络里的设备能打开它。

1. 在两台设备上安装 Tailscale 并登录。
2. 在[管理控制台的 DNS 设置](https://login.tailscale.com/admin/dns)中，启用 MagicDNS 和 HTTPS Certificates。
3. 在 pi 中输入 `/pi-web restart`。
4. 输入 `/remote` 获取一个可扫描的二维码，或输入 `/pi-web status` 查看地址。
5. 如果地址打不开，在终端里运行 `tailscale serve status`。结果里必须列出端口 31415。如果没有，说明上面某一步漏掉了。

地址大致是 `https://your-computer.your-network.ts.net:31415` 这样。只要 Tailscale 在运行并且设置了令牌，pi-web 每次启动时都会配置好这个地址。安装程序会为你创建一个令牌。

**在 macOS 上**，先打开 Tailscale 应用，同意它请求的权限并登录，然后再重启 pi-web。

**在 Linux 上**，`tailscale serve` 可能需要权限。给你的用户授权一次即可：

```bash
sudo tailscale set --operator=$USER
```

**pi-web 停止后，这个地址仍然保留在 Tailscale 里。** 要删除它，运行 `tailscale serve --https=31415 off`。下次带令牌启动时，pi-web 会重新添加它。

**端口被占用了？** 如果 Tailscale 已经在端口 31415 上提供别的服务，pi-web 不会动它，并会在日志里说明。这时请[更改 pi-web 的端口](configuration.md#change-the-port)。

## 你的本地网络

用电脑在网络中的地址启动 pi-web，并带上令牌：

```bash
TOKEN=$(openssl rand -hex 16); echo "Token: $TOKEN"
PI_WEB_TOKEN=$TOKEN ~/.pi/agent/bin/pi-web --host 192.168.1.50
```

然后在另一台设备上打开 `http://192.168.1.50:31415`，输入令牌。

- 没有令牌时，pi-web 拒绝在这样的地址上启动。`--insecure` 会关闭这项检查。这样一来，网络里的任何人都能在你的电脑上运行命令，所以只能在测试时使用。此时请用 IP 地址、电脑自身的名称或它的 Tailscale 名称打开 pi-web。没有令牌时，它会拒绝其他名称，例如 `mini.lan`。
- 这个连接没有加密。只在你信任的网络里这样做。
- 先用 `/pi-web stop` 停掉在后台运行的 pi-web。

## SSH 隧道

如果你能用 SSH 连到一台电脑，就不需要别的东西了：

```bash
ssh -L 31415:127.0.0.1:31415 you@your-server
```

只要这个连接开着，在你的电脑上打开 `http://127.0.0.1:31415` 看到的就是服务器上的 pi-web。如果两边都在运行 pi-web，第一个端口请换成别的，例如 `-L 31500:127.0.0.1:31415`。

## piremotecontrol 网站

你可以从 [app.piremotecontrol.com](https://app.piremotecontrol.com) 使用这台电脑，不需要 Tailscale，也不用开放端口。连接是 pi-web 自己向网站发起的。不执行下面的步骤，它永远不会连到那里。

**你需要在该网站上有一个账号。目前只能通过邀请获得。**

> **谁能使用你在那里的账号，谁就能以你的权限在这台电脑上使用聊天、shell 命令、计划任务和文件。** 这不是沙盒。他们还可以在这里[启动 pi-web 的更新](#update-pi-web-from-the-website)。
>
> **网站能读到经过它的内容：** 聊天、回答、文件和命令输出。网站声明不会存储这些内容，但 pi-web 无法核实。只有在你信任这个网站时才连接电脑。[它存储什么](https://app.piremotecontrol.com/privacy)

1. 在网站上打开**设置 → 机器**，添加一台机器。
2. 在这台电脑的终端里运行网站显示的命令。

网站还可以在这台电脑上[修改文件](#change-files-through-the-website)、[打开终端](#open-a-terminal-through-the-website)和[更新 pi-web](#update-pi-web-from-the-website)。网站上没有预览。

下面的命令分别用于查看哪个网站可以使用这台电脑，以及断开连接：

```bash
~/.pi/agent/bin/pi-web remote status
~/.pi/agent/bin/pi-web remote disconnect
```

如果你的 pi-web 在 `/usr/local/bin`（2027 年 1 月之前，[安装脚本](install.md#install-without-the-pi-package)把它装在这里），请用 `pi-web` 代替 `~/.pi/agent/bin/pi-web`。

`disconnect` 会列出它删除的密钥。如果找不到密钥，或者找到了多个 pi-web 的密钥，它什么都不删除，并会告诉你。这时请加上 `--agent-dir` 和你要操作的那个 pi-web 的 agent 文件夹，例如 `--agent-dir ~/.pi/agent`。

断开连接后，还要在网站上移除这台机器。通过网站打开的终端会结束，但回答、聊天命令和计划任务会继续运行。请在 pi-web 里停止它们。

在 Windows 上，还没有人试过这个功能。

### 通过网站修改文件

在某个会话的**文件**标签页里，你可以编辑并保存文本文件、新建文件和文件夹、重命名它们，以及删除单个文件或单个空文件夹。**这些操作发生在你的电脑上。删除前会先询问，删除后无法恢复。** 在每个浏览器里，网站会先告知你一次，然后才提供这些操作。

这需要那台电脑上是 beta.59 或更新版本。如果 pi-web 版本较旧，网站只显示文件，没有**编辑**和**管理**，也不会说明原因。

**要对某台电脑关闭此功能，** 请在那台电脑上打开 pi-web 本身，而不是网站。在**设置 → 其他机器选项**中关闭**允许在“文件”中编辑**。这也会关闭那里“文件”标签页中的修改功能。网站会显示它是否开启，但不能更改。

> **这个开关只能防止误操作。** 能使用你账号的人，仍然可以通过聊天让 pi 修改文件。

- 通常存有密钥的文件（例如 `.env`）、`.git` 文件夹，以及 pi 和 pi-web 的登录文件，都不能在“文件”中打开或修改。
- 如果文件在此期间已在电脑上发生变化，在用你的文本覆盖它之前会先询问你。
- 如果保存时连接中断，页面会提示无法确认是否已保存。你的文本会作为草稿保留在那个浏览器标签页里。如果新建、重命名或删除后没有收到回应，页面会重新加载一次该文件夹。如果这次也失败，请在连接恢复后刷新列表。

### 通过网站打开终端

**每台已连接的电脑默认都开启终端，包括你在这次更新之前连接的电脑。** 它会以你的用户权限在会话文件夹中打开一个 shell。Pi 不会记录它，也不会对它施加自己的限制。你在里面输入的所有内容，包括密码，都会经过该网站。

某台电脑的终端第一次在某个浏览器里可用时，网站会提醒你。网站给出的命令用的是 macOS 和 Linux 上 pi 包的常见位置 `~/.pi/agent/bin/pi-web`，而不是你电脑上的实际路径。

更新后，在已连接的电脑上运行 `pi-web remote terminal off`，并使用更新后程序的完整路径。你的路径里可能先找到旧版本。当 pi-web 在终端开启的状态下连接时，它在那台电脑上的日志会打印出准确的命令。`remote connect` 在连接前也会打印。beta.52 和 beta.53 中没有这个命令。

即使 pi-web 无法访问网站，已打开的网站终端也会在几秒内结束。更新后，或者用同一个 agent 文件夹重新连接后，关闭状态保持不变。它不会关闭你自己 pi-web 里的终端。如果在那个 pi-web 中关闭**设置 → 终端**，在该设置关闭期间，网站终端也会关闭。

关闭网站终端，并不能阻止能访问你账号的人通过聊天运行命令。你没有连接的电脑不受影响。

### 从网站更新 pi-web

网站上的**设置 → 机器**会显示已连接的电脑何时可以升级到更新版本的 pi-web，并提供更新按钮。

**任何登录了你账号的人，都可以对每一台已连接的电脑启动更新，** 包括你以前连接的电脑。没有任何设置可以关闭这一点。如果你不希望这样，请[断开该电脑的连接](#disconnect-a-computer)。

**更新会重启 pi-web。** 这可能会中断正在生成的回答，并结束所有打开的终端，包括你在自己的 pi-web 中打开的终端。pi 在后台启动的程序（例如开发服务器或耗时很长的构建）也可能被结束。页面会就此提醒你。如果电脑上是 beta.60 或更新版本，**等它们完成后再更新**还会等待那些完成时要唤醒 pi 的后台任务。pi-web 只知道由 pi 扩展上报的任务，而且只在 pi 为它们保持打开期间知道，最长到 pi 最后一次回答后两小时。它不会等待其他程序。[在 Linux 上](install.md#on-linux-sessions-go-on-while-pi-web-restarts)，以及从 beta.65 起[在 Mac 上](install.md#on-a-mac-they-go-on-too)，会话和终端可以在更新期间继续运行。

网站只能请求更新，不能指定版本或来源。你的电脑会自己获取我们最新发布的版本，并检查它是否由 pi-web 自己的发布流程构建。如果检查不通过或无法进行，就什么都不安装。这并不能限制已经拿到你账号的人：他们本来就可以通过聊天在那里运行命令。

此功能从 beta.58 起可用。更旧的 pi-web 需要先在电脑本机上更新：用[常规方式](install.md#update)；如果你是用网站自己的命令安装的，则用[这个命令](#the-first-update-by-hand)。

1. 在网站上打开**设置 → 机器**。在每个浏览器里第一次使用时，请阅读提示并确认。确认之前没有更新按钮。
2. 在某台电脑旁选择**更新**，或选择**全部更新**。
3. 如果那里有正在生成的回答或打开的终端，页面会列出它们。选择如何处理：
   - 默认选中**等它们完成后再更新**。它会等到没有任何东西在运行，最长等 24 小时。**不更新**会结束等待。重启 pi-web，或在电脑本机上启动更新，也会结束等待。
   - **停止它们并立即更新**会结束它们。

只有 pi-web 运行的东西才算在内。在自己的终端里运行的 pi 会继续运行，更新不会等它。

当不止一台电脑有可用更新时，才会出现**全部更新**。它逐台更新。如果某一台失败，或者你关闭了页面，其余的就不会更新。

**如果新版本无法启动，** 电脑会在大约两分钟后自动退回旧版本，页面也会说明。之后网站无法再在那台电脑上启动该版本。请等待下一个版本，或在电脑本机上更新。

- 能启动、但之后才停止运行的版本，不会被回退。
- 如果电脑在重启后立即关机，而新版本又无法启动，就没有任何机制能回退它。请在那台电脑上[重新安装 pi-web](install.md)。
- 如果回退失败，pi-web 会保持停止状态，网站只会把这台电脑显示为离线。
- 还没有人在 Mac 上试过用这个按钮更新。

**自动更新**位于**设置 → 机器**中每台电脑的选项里（右侧的箭头），开启后该电脑会在夜间自行更新。在 beta.64 或更新版本的电脑上，除非你关掉它，否则它是开启的。首次更新前至少 24 小时，网站或那台电脑上的 pi-web 会显示通知。在 beta.63 上，它是关闭的，直到你打开它。[何时更新，以及更新后显示什么](install.md#update-automatically)，与 pi-web 本身相同。我们无法替你切换它，你账号的记录会显示在这里请求过的每一次更改。如果你断开某台电脑，开关保持原状：请先关掉它，或在那台电脑的 pi-web 里关掉。更旧的 pi-web 没有这个开关。

**网站无法更新以下情况：**

| pi-web | 怎么办 |
|---|---|
| 在 Windows 上，或 pi 的设置里使用了你自己的 `npmCommand` | 在那台电脑的 pi 中运行 `/pi-web update` |
| 用[脚本安装，没有使用 pi 包](install.md#install-without-the-pi-package) | 在那台电脑上重新运行脚本。`/pi-web update` 不会更改这个程序 |
| 位于另一个 agent 文件夹（`PI_CODING_AGENT_DIR`） | [用对应的命令](#the-first-update-by-hand)更新 |
| npm 被设置为不运行 pi-web 的安装程序（`allowScripts`） | 在那台电脑的 pi 中运行 `/pi-web update`，然后运行 `/pi-web install` |
| 不是由服务运行的，例如手动启动的 | 在电脑本机上更新 |
| 在 pi 的设置里固定为某个版本 | 在那台电脑的 pi 中运行一次 `/pi-web update`。之后就可以从网站更新了 |

网站在每台电脑上每小时最多尝试三次。失败的尝试也计算在内。

#### 第一次手动更新

怎么更新取决于那台电脑上的 pi-web 是怎么安装的：

- **用[安装脚本](install.md#install-without-the-pi-package)安装，没有 pi 包：** 在电脑自己的终端里或通过 ssh 重新运行脚本。本节剩下的内容与你无关。
- **用 pi 包安装：** 用[常规方式](install.md#update)更新。
- **用网站的设置命令安装：** 请继续阅读。

早期版本的设置命令只安装程序，不安装 pi 包，所以那里的 pi 可能不认识 `/pi-web update`。现在的命令会加上这个包。请等到没有正在生成的回答、也没有打开的终端时再操作：这次更新会不经询问直接停止它们。然后在电脑上运行：

```bash
pi install npm:@ygncode/pi-web@beta
~/.pi/agent/bin/pi-web -version
```

- **请使用电脑自己的终端或 ssh，** 不要用 pi-web 的终端或会话。在那里运行，更新会做到一半把自己停掉。如果已经发生，请在普通终端里重新运行该命令。
- **如果第二行仍显示旧版本，** 说明 npm 12 没有运行安装程序。在终端里启动 pi，输入 `/pi-web install`。
- **从 beta.55 起，** 你也可以改用那台电脑自己的 pi-web 里的更新按钮。版本更旧时，点击该按钮后 pi-web 可能一直无法启动。在 Linux 上，`systemctl --user start pi-remote-control.service` 可以重新启动它。
- **如果你运行设置命令时带了 `PI_CODING_AGENT_DIR`，** 程序位于该文件夹的 `bin` 文件夹中。请改用下面这些命令，并填入该文件夹的路径，否则你会得到第二个 pi-web：

```bash
export PI_CODING_AGENT_DIR=/path/to/that/folder
export PI_WEB_INSTALL_DIR="$PI_CODING_AGENT_DIR/bin"
pi install npm:@ygncode/pi-web@beta
"$PI_CODING_AGENT_DIR/bin/pi-web" -version
```

如果仍显示旧版本，在同一个终端里启动 pi，输入 `/pi-web install`。没有 `PI_WEB_INSTALL_DIR` 的话，它会找不到可安装的内容。

还没有人在 Mac 上试过这种首次更新。

### 断开电脑连接

在网站的**设置 → 机器**中移除这台机器。或者在电脑上运行下面的命令，之后再到网站上移除它：

```bash
~/.pi/agent/bin/pi-web remote disconnect
```

如果你的 pi-web 在 `/usr/local/bin`，请用 `pi-web` 代替 `~/.pi/agent/bin/pi-web`。

断开连接还会在几秒内取消仍在等待中的更新。如果你在机器离线时从网站上移除它，要等它重新连上后才会取消。已经开始的更新会继续进行。[关于这个命令的更多说明](#the-piremotecontrol-website)

## 访问令牌

令牌保存在 `~/.config/pi-web/env` 中，名为 `PI_WEB_TOKEN`。

| 在 pi 中 | 作用 |
|---|---|
| `/pi-web token` | 显示令牌 |
| `/pi-web set-token NEW` | 更改令牌。之后请运行 `/pi-web restart` |

浏览器只询问一次令牌，并记住 30 天。更改令牌后，每台设备都必须输入新令牌。手机丢了，也是用这个办法让它无法再打开 pi-web。

**没有令牌时，pi-web 只响应它所在的电脑，** 除非你使用 `--insecure`。所有经由 Tailscale 或代理（例如 nginx 或 Caddy）过来的请求都会被拒绝。

**如果使用你自己的代理，** 它必须把访问时所用的地址传过来，即带端口的 `Host` 标头。否则 pi-web 也许能打开，但会拒绝你输入的令牌、消息、`!` 命令、新建会话和设置更改。模型列表和 git 也可能失败。

脚本可以通过请求标头发送令牌：`Authorization: Bearer TOKEN` 或 `X-Pi-Token: TOKEN`。对大多数脚本来说，用 [pi-web-ctl](pi-web-ctl.md) 更简单。
