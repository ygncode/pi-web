# 在其他设备上打开 pi-web

pi-web 只在你自己的电脑上监听。要从别处打开它，可以用下面任意一种方式：

| 方式 | 适合 | HTTPS | 手机通知 |
|---|---|---|---|
| [Tailscale](#tailscale)（推荐） | 你自己的设备，在任何地方 | 有 | 有 |
| [家里或办公室的网络](#your-local-network) | 在隔壁房间快速看一眼 | 无 | 无 |
| [SSH 隧道](#ssh-tunnel) | 你已经能通过 SSH 连上的服务器 | 无 | 无 |
| [piremotecontrol 网站](#the-piremotecontrol-website) | 你自己的设备，不用 Tailscale | 有 | 有。在 iPhone 或 iPad 上，要先[把网站添加到主屏幕](phone.md#get-a-message-when-pi-is-done) |

> 谁能打开 pi-web，谁就能让 pi 在那台电脑上运行命令。请保管好令牌，不要泄露，也不要把 pi-web 放到公共互联网上。[更多安全说明](security.md)

## Tailscale

[Tailscale](https://tailscale.com) 把你的设备连成一个私有网络。pi-web 用 **Tailscale Serve** 在其中获得一个 HTTPS 地址，只有你网络里的设备才能打开。

1. 在两台设备上都安装 Tailscale 并登录。
2. 在[管理控制台的 DNS 设置](https://login.tailscale.com/admin/dns)中，启用 MagicDNS 和 HTTPS Certificates。
3. 在 pi 中输入 `/pi-web restart`。
4. 输入 `/remote` 获取可扫描的二维码，或输入 `/pi-web status` 查看地址。
5. 如果地址打不开，在终端里运行 `tailscale serve status`。结果中必须列出端口 31415。如果没有，说明上面漏了某一步。

地址形如 `https://your-computer.your-network.ts.net:31415`。只要 Tailscale 正在运行并且设置了令牌，pi-web 每次启动时都会配置好这个地址。安装程序会为你创建一个令牌。

**在 macOS 上**，先打开 Tailscale 应用，批准它请求的权限并登录，然后再重启 pi-web。

**在 Linux 上**，`tailscale serve` 可能需要权限。给你的用户授权一次即可：

```bash
sudo tailscale set --operator=$USER
```

**pi-web 停止后，这个地址仍会留在 Tailscale 中。** 要移除它，运行 `tailscale serve --https=31415 off`。下次在设有令牌的情况下启动时，pi-web 会重新添加它。

**端口被占用了？** 如果 Tailscale 已经在端口 31415 上提供别的服务，pi-web 不会动它，并会在日志中说明。[更改 pi-web 的端口](configuration.md#change-the-port)。

## 你的本地网络

用你的电脑在网络中的地址启动 pi-web，并带上令牌：

```bash
TOKEN=$(openssl rand -hex 16); echo "Token: $TOKEN"
PI_WEB_TOKEN=$TOKEN ~/.pi/agent/bin/pi-web --host 192.168.1.50
```

然后在另一台设备上打开 `http://192.168.1.50:31415`，输入令牌。

- 没有令牌时，pi-web 会拒绝在这样的地址上启动。`--insecure` 会关闭这项检查。这样一来，网络中的任何人都能在你的电脑上运行命令，所以只能用于测试。此时请用 IP 地址、电脑自己的名称或它的 Tailscale 名称打开 pi-web。没有令牌时，它会拒绝其他名称，例如 `mini.lan`。
- 连接没有加密。只能在你信任的网络中这样做。
- 请先用 `/pi-web stop` 停止在后台运行的 pi-web。

## SSH 隧道

如果你能通过 SSH 连上一台电脑，就不需要别的东西了：

```bash
ssh -L 31415:127.0.0.1:31415 you@your-server
```

只要这个连接还开着，在你的电脑上打开 `http://127.0.0.1:31415`，看到的就是服务器上的 pi-web。如果两边都在运行 pi-web，请把第一个端口换成别的，例如 `-L 31500:127.0.0.1:31415`。

## piremotecontrol 网站

你可以通过 [app.piremotecontrol.com](https://app.piremotecontrol.com) 使用这台电脑，不需要 Tailscale，也不需要开放端口。到网站的连接由 pi-web 自己发起。如果不做下面的步骤，它绝不会连接到那里。

**你需要有该网站的账号。目前只有收到邀请才能获得账号。**

> **谁能使用你在那里的账号，谁就能以你的权限使用这台电脑上的聊天、shell 命令、计划任务和文件。** 这不是沙盒。他们还可以在这里[启动 pi-web 的更新](#update-pi-web-from-the-website)。
>
> **网站能读取经过它的内容：** 聊天、回答、文件和命令输出。网站声称不会存储这些内容，但 pi-web 无法核实。只有在你信任该网站时才连接电脑。[它会存储什么](https://app.piremotecontrol.com/privacy)

1. 在网站上打开**设置 → 机器**，添加一台机器。
2. 在这台电脑的终端里运行网站显示的命令。

通过网站还可以在这台电脑上[更改文件](#change-files-through-the-website)、[打开终端](#open-a-terminal-through-the-website)和[更新 pi-web](#update-pi-web-from-the-website)。网站没有预览功能。

下面的命令分别用来查看哪个网站可以使用这台电脑，以及断开连接：

```bash
~/.pi/agent/bin/pi-web remote status
~/.pi/agent/bin/pi-web remote disconnect
```

如果你在 macOS 或 Linux 上安装 pi-web 时[没有使用 pi 包](install.md#install-without-the-pi-package)，请把 `~/.pi/agent/bin/pi-web` 写成 `pi-web`。

`disconnect` 会说明它移除了哪个密钥。如果找不到密钥，或者找到多个 pi-web 的密钥，它不会移除任何东西，并会告诉你。这时请加上 `--agent-dir` 和你所指的那个 pi-web 的 agent 文件夹，例如 `--agent-dir ~/.pi/agent`。

断开连接后，还要在网站上移除这台机器。通过网站打开的终端会结束，但回答、聊天命令和计划任务会继续运行。请在 pi-web 中停止它们。

在 Windows 上，还没有人试过这个功能。

### 通过网站更改文件

在会话的**文件**标签页中，你可以编辑和保存文本文件，创建文件和文件夹，给它们重命名，以及删除单个文件或单个空文件夹。**这些操作都发生在你的电脑上。删除前会先询问，删除后无法恢复。** 在每个浏览器中，网站会先告知你一次，然后才提供这些功能。

那台电脑上需要 beta.59 或更新的版本。如果 pi-web 版本较旧，网站会显示文件，但没有**编辑**或**管理**，也不会说明原因。

**要为某台电脑关闭此功能，** 请在那台电脑上直接打开 pi-web，而不是打开网站。在**设置 → 其他机器选项**中关闭**允许在“文件”中编辑**。这也会关闭那里的“文件”标签页中的更改功能。网站会显示它是否开启，但不能更改它。

> **这个开关只能防止误操作。** 能使用你账号的人，仍然可以通过聊天让 pi 更改文件。

- 通常存放密钥的文件（例如 `.env`）、`.git` 文件夹，以及 pi 和 pi-web 的登录文件，都不能在“文件”中打开或更改。
- 如果文件在此期间在电脑上有了改动，用你的文本替换它之前会先询问你。
- 如果保存时连接中断，页面会提示无法确认是否已保存。你的文本会作为草稿保留在那个浏览器标签页中。如果创建、重命名或删除之后没有收到答复，页面会重新加载一次文件夹。如果这也失败了，请在连接恢复后刷新列表。

### 通过网站打开终端

**每台已连接的电脑都默认开启终端，包括你在这次更新之前连接的电脑。** 它会以你的用户权限在会话文件夹中打开一个 shell。pi 不会记录其中的操作，也不会对它施加 pi 的限制。你在那里输入的所有内容，包括密码，都会经过网站。

在某个浏览器中，当一台电脑首次可以使用终端时，网站会提醒你。提醒中的命令显示的是 pi 包在 macOS 和 Linux 上的常见位置 `~/.pi/agent/bin/pi-web`，而不是你电脑上的实际路径。

更新后，在已连接的电脑上运行 `pi-web remote terminal off`，并使用更新后程序的完整路径。你的 PATH 中排在前面的可能是旧版本。当 pi-web 在终端开启的情况下连接时，那台电脑上的日志会输出确切的命令。`remote connect` 也会在连接前输出它。beta.52 和 beta.53 中没有这个命令。

已打开的网站终端会在几秒内结束，即使 pi-web 连不上网站也是如此。更新之后，或者你使用同一个 agent 文件夹重新连接时，它仍保持关闭。这不会关闭你自己的 pi-web 中的终端。在那个 pi-web 中关闭**设置 → 终端**后，只要该设置处于关闭状态，网站终端也会关闭。

关闭网站终端，并不能阻止能访问你账号的人通过聊天运行命令。你没有连接过的电脑不受影响。

### 从网站更新 pi-web

网站上的**设置 → 机器**会显示已连接的电脑是否有更新的 pi-web 可用，并提供更新按钮。

**任何登录了你账号的人，都可以对每台已连接的电脑启动更新，** 包括你以前连接的电脑。没有可以关闭此功能的设置。如果你不希望这样，请[断开这台电脑](#disconnect-a-computer)。

**更新会重启 pi-web。** 这可能会中止正在运行的回答，并结束所有打开的终端，包括你在自己的 pi-web 中打开的终端。pi 在后台启动的程序，例如开发服务器或耗时很长的构建，也可能会结束。页面会就此提醒你。如果电脑上是 beta.60 或更新的版本，**等它们完成后再更新**还会等待那些完成时要唤醒 pi 的后台任务。pi-web 只知道 pi 的扩展所报告的后台任务，而且只有在 pi 为它们保持打开期间才知道，最多到 pi 最后一次回答后两小时。它不会等待其他程序。

网站只能请求更新，不能选择版本或来源。你的电脑会自行获取我们最新发布的版本，并检查它是否由 pi-web 自己的发布流程构建。如果检查失败或无法进行，就不会安装任何东西。这并不能限制掌握你账号的人：他们本来就可以通过聊天在那里运行命令。

此功能从 beta.58 开始可用。更旧的 pi-web 请先在那台电脑上直接更新：用[常规方法](install.md#update)；如果当初是用网站自己的命令安装配置的，则[用这个命令](#the-first-update-by-hand)。

1. 在网站上打开**设置 → 机器**。在每个浏览器中第一次使用时，请阅读提示并确认。确认之前不会有按钮。
2. 选择某台电脑旁边的**更新**，或选择**全部更新**。
3. 如果那里有正在运行的回答或打开的终端，页面会列出它们。选择如何处理：
   - 默认选中的是**等它们完成后再更新**。它会一直等到没有任何东西在运行，最多等 24 小时。**不更新**会结束等待。重启 pi-web，或你在那台电脑上直接启动更新，也会结束等待。
   - **停止它们并立即更新**会结束它们。

只有 pi-web 运行的内容才算在内。在单独的终端中运行的 pi 会继续运行，更新不会等待它。

有多台电脑可以更新时，会出现**全部更新**。它会逐台更新。如果其中一台失败，或者你关闭了页面，其余的就不会更新。

**如果新版本无法启动，** 电脑会在大约两分钟后自动退回旧版本，页面也会说明。网站不能在那里再次启动对该版本的更新。请等待下一个版本，或在那台电脑上直接更新。

- 如果某个版本启动成功、之后才停止运行，则不会退回。
- 如果电脑在重启 pi-web 后马上关机，而新版本又无法启动，就不会自动退回。请在那里[重新安装 pi-web](install.md)。
- 如果退回失败，pi-web 会保持关闭，网站只会显示这台电脑离线。
- 还没有人在 Mac 上试过用这个按钮更新。

**网站无法更新以下这些：**

| pi-web | 怎么做 |
|---|---|
| 在 Windows 上，或在 pi 的设置中有你自己的 `npmCommand` | 在那里的 pi 中运行 `/pi-web update` |
| 用[脚本安装，没有使用 pi 包](install.md#install-without-the-pi-package) | 在那里重新运行脚本。`/pi-web update` 不会更改这个程序 |
| 在另一个 agent 文件夹中（`PI_CODING_AGENT_DIR`） | [用对应的命令](#the-first-update-by-hand)更新 |
| npm 被设置为不运行 pi-web 的安装程序（`allowScripts`） | 在那里的 pi 中运行 `/pi-web update`，然后运行 `/pi-web install` |
| 不是由服务运行，例如手动启动 | 在那台电脑上直接更新 |
| 在 pi 的设置中固定为某个版本 | 在那里的 pi 中运行一次 `/pi-web update`。之后就可以从网站更新 |

网站在每台电脑上每小时最多可以尝试三次。失败的尝试也计算在内。

#### 首次手动更新

如何更新，取决于那台电脑上的 pi-web 是怎么安装的：

- **用[安装脚本](install.md#install-without-the-pi-package)安装，没有使用 pi 包：** 在那台电脑自己的终端里或通过 ssh 重新运行脚本。这一部分的其余内容与你无关。
- **使用 pi 包安装：** 用[常规方法](install.md#update)更新。
- **用网站的安装配置命令安装：** 请继续往下读。

安装配置命令只安装程序，不安装 pi 包，所以那里的 pi 可能不认识 `/pi-web update`。请等到没有回答在运行、也没有终端打开时再操作：这种更新会直接停止它们，不会询问。然后在那台电脑上运行：

```bash
pi install npm:@ygncode/pi-web@beta
~/.pi/agent/bin/pi-web -version
```

- **请使用那台电脑自己的终端或 ssh，** 不要使用 pi-web 的终端或会话。在那里运行，更新会在中途把自己停掉。如果已经发生了这种情况，请在普通终端里重新运行命令。
- **如果第二行仍显示旧版本，** 说明 npm 12 没有运行安装程序。请在终端里启动 pi，然后输入 `/pi-web install`。
- **从 beta.55 开始，** 你也可以改用那台电脑自己的 pi-web 中的更新按钮。如果版本更旧，点击该按钮后 pi-web 可能会一直处于关闭状态。在 Linux 上，`systemctl --user start pi-remote-control.service` 可以重新启动它。
- **如果你运行安装配置命令时设置了 `PI_CODING_AGENT_DIR`，** 程序就在该文件夹的 `bin` 文件夹中。请改用下面的命令，并填入该文件夹的路径，否则你会多出第二个 pi-web：

```bash
export PI_CODING_AGENT_DIR=/path/to/that/folder
export PI_WEB_INSTALL_DIR="$PI_CODING_AGENT_DIR/bin"
pi install npm:@ygncode/pi-web@beta
"$PI_CODING_AGENT_DIR/bin/pi-web" -version
```

如果仍显示旧版本，请在同一个终端里启动 pi，然后输入 `/pi-web install`。没有 `PI_WEB_INSTALL_DIR`，它会找不到要安装的内容。

还没有人在 Mac 上试过这种首次更新。

### 断开一台电脑

在网站的**设置 → 机器**中移除这台机器。或者在那台电脑上运行下面的命令，之后再到网站上移除它：

```bash
~/.pi/agent/bin/pi-web remote disconnect
```

如果你是用脚本安装 pi-web 的，请把 `~/.pi/agent/bin/pi-web` 写成 `pi-web`。

断开连接还会在几秒内取消仍在等待的更新。如果你在网站上移除机器时它处于离线状态，则要等它再次连接时才会取消。已经开始的更新会继续进行。[关于此命令的更多说明](#the-piremotecontrol-website)

## 访问令牌

令牌保存在 `~/.config/pi-web/env` 中，名为 `PI_WEB_TOKEN`。

| 在 pi 中 | 作用 |
|---|---|
| `/pi-web token` | 显示令牌 |
| `/pi-web set-token NEW` | 更改令牌。之后请运行 `/pi-web restart` |

浏览器只会询问一次令牌，并记住 30 天。更改令牌后，每台设备都必须输入新令牌。手机丢失后，也可以用这个办法让它无法再打开 pi-web。

**没有令牌时，pi-web 只响应来自本机的请求，** 除非你使用 `--insecure`。它会拒绝所有通过 Tailscale 或代理（例如 nginx 或 Caddy）传来的请求。

**如果你使用自己的代理，** 它必须把被访问时所用的地址传递过来，也就是带端口的 `Host` 请求头。否则 pi-web 也许能打开，但会拒绝你输入的令牌、消息、`!` 命令、新建会话和对设置的更改。模型列表和 git 也可能出错。

脚本可以通过请求头发送令牌：`Authorization: Bearer TOKEN` 或 `X-Pi-Token: TOKEN`。对大多数脚本来说，用 [pi-web-ctl](pi-web-ctl.md) 更简单。
