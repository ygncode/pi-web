# 在其他设备上打开 pi-web

pi-web 只监听你自己的电脑。要从别处打开它，请用下面任一方式：

| 方式 | 适用场景 | HTTPS | 手机通知 |
|---|---|---|---|
| [Tailscale](#tailscale)（推荐） | 你自己的设备，在任何地方 | 有 | 有 |
| [你的家庭或办公室网络](#your-local-network) | 在隔壁房间快速看一眼 | 无 | 无 |
| [SSH 隧道](#ssh-tunnel) | 你已经能通过 SSH 连接的服务器 | 无 | 无 |
| [piremotecontrol 网站](#the-piremotecontrol-website) | 你自己的设备，不用 Tailscale | 有 | 有。在 iPhone 或 iPad 上，要先[把网站添加到主屏幕](phone.md#get-a-message-when-pi-is-done) |

> 谁能打开 pi-web，谁就能让 pi 在那台电脑上运行命令。请对令牌保密，并且不要把 pi-web 放到公共互联网上。[关于安全的更多说明](security.md)

## Tailscale

[Tailscale](https://tailscale.com) 把你的设备连接到一个私有网络里。pi-web 用 **Tailscale Serve** 在这个网络中获得一个 HTTPS 地址，只有你网络里的设备能打开它。

1. 在两台设备上都安装 Tailscale 并登录。
2. 在[管理控制台的 DNS 设置](https://login.tailscale.com/admin/dns)中，启用 MagicDNS 和 HTTPS Certificates。
3. 在 pi 中输入 `/pi-web restart`。
4. 输入 `/remote` 获取可扫描的二维码，或输入 `/pi-web status` 查看地址。
5. 如果地址打不开，请在终端里运行 `tailscale serve status`。结果里必须列出端口 31415。如果没有，说明上面某一步漏掉了。

地址类似 `https://your-computer.your-network.ts.net:31415`。只要 Tailscale 正在运行且已设置令牌，pi-web 每次启动时都会配置好这个地址。安装程序会为你生成令牌。

**在 macOS 上**，先打开 Tailscale 应用，同意它请求的权限并登录，然后再重启 pi-web。

**在 Linux 上**，`tailscale serve` 可能需要权限。给你的用户授权一次即可：

```bash
sudo tailscale set --operator=$USER
```

**pi-web 停止后，这个地址仍保留在 Tailscale 中。** 要删除它，请运行 `tailscale serve --https=31415 off`。下次在有令牌的情况下启动时，pi-web 会重新添加它。

**端口被占用了？** 如果 Tailscale 已经在端口 31415 上提供别的服务，pi-web 不会动它，并会在日志里说明。请[更改 pi-web 的端口](configuration.md#change-the-port)。

## 你的本地网络

用你的电脑在网络中的地址启动 pi-web，并带上令牌：

```bash
TOKEN=$(openssl rand -hex 16); echo "Token: $TOKEN"
PI_WEB_TOKEN=$TOKEN ~/.pi/agent/bin/pi-web --host 192.168.1.50
```

然后在另一台设备上打开 `http://192.168.1.50:31415` 并输入令牌。

- 没有令牌时，pi-web 拒绝在这类地址上启动。`--insecure` 会关闭这项检查。这样网络里的任何人都能在你的电脑上运行命令，所以只应在测试时使用。这种情况下，请用 IP 地址、电脑自身的名称或它的 Tailscale 名称打开 pi-web。没有令牌时，它会拒绝其他名称，例如 `mini.lan`。
- 连接没有加密。只在你信任的网络中这样做。
- 请先用 `/pi-web stop` 停止在后台运行的 pi-web。

## SSH 隧道

如果你能通过 SSH 连接到一台电脑，就不需要别的东西了：

```bash
ssh -L 31415:127.0.0.1:31415 you@your-server
```

只要这个连接开着，在你的电脑上打开 `http://127.0.0.1:31415` 看到的就是服务器上的 pi-web。如果两边都运行着 pi-web，请把第一个端口换成别的，例如 `-L 31500:127.0.0.1:31415`。

## piremotecontrol 网站

你可以在 [app.piremotecontrol.com](https://app.piremotecontrol.com) 上使用这台电脑，不需要 Tailscale，也不需要开放端口。连接是由 pi-web 主动向网站发起的。不执行下面的步骤，它永远不会连接到那里。

**你需要在该网站上有一个账户。目前只能通过邀请获得。**

> **谁能使用你在那里的账户，谁就能以你的权限在这台电脑上使用聊天、shell 命令、计划任务和文件。** 这里没有沙盒。他们还能在这里[启动 pi-web 的更新](#update-pi-web-from-the-website)。
>
> **网站能读到经过它的内容：** 聊天、回答、文件和命令输出。网站声明不存储这些内容，但 pi-web 无法核实。只有在你信任该网站时才连接电脑。[它存储什么](https://app.piremotecontrol.com/privacy)

1. 在网站上打开 **设置 → 机器**，添加一台机器。
2. 在这台电脑的终端里运行它显示的命令。

网站还可以在这台电脑上[修改文件](#change-files-through-the-website)、[打开终端](#open-a-terminal-through-the-website)和[更新 pi-web](#update-pi-web-from-the-website)。它没有文件预览。

下面的命令分别用于查看哪个网站可以使用这台电脑，以及断开连接：

```bash
~/.pi/agent/bin/pi-web remote status
~/.pi/agent/bin/pi-web remote disconnect
```

如果你的 pi-web 在 `/usr/local/bin`（2027 年 1 月之前的[安装脚本](install.md#install-without-the-pi-package)会把它放在那里），请用 `pi-web` 代替 `~/.pi/agent/bin/pi-web`。

`disconnect` 会说出它删除的密钥名称。如果它找不到密钥，或找到多个 pi-web 的密钥，就什么都不删除，并给出说明。这时请加上 `--agent-dir` 和你所指的那个 pi-web 的 agent 文件夹，例如 `--agent-dir ~/.pi/agent`。

断开连接后，还要在网站上移除这台机器。通过网站打开的终端会结束，但回答、聊天命令和计划任务会继续运行。请在 pi-web 中停止它们。

在 Windows 上，还没有人试过这个功能。

### 通过网站修改文件

在会话的 **文件** 标签页中，你可以编辑并保存文本文件、新建文件和文件夹、重命名它们，以及删除单个文件或单个空文件夹。**这些操作发生在你的电脑上。删除前会先询问，删除后无法恢复。** 在提供这些功能之前，网站会在每个浏览器中提示你一次。

这需要那台电脑上是 beta.59 或更新版本。如果 pi-web 版本较旧，网站会显示文件，但没有 **编辑** 或 **管理**，也不说明原因。

**要为某台电脑关闭此功能，** 请在那台电脑上打开 pi-web 本身，而不是网站。在 **设置 → 其他机器选项** 中关闭 **允许在“文件”中编辑**。这也会关闭那里“文件”标签页中的修改功能。网站会显示它是否开启，但无法更改。

> **这个开关只能防止误操作。** 能使用你账户的人仍然可以通过聊天让 pi 修改文件。

- 通常存放密钥的文件（例如 `.env`）、`.git` 文件夹，以及 pi 和 pi-web 的登录文件，不能在“文件”中打开或修改。
- 如果文件在此期间已在电脑上发生变化，会先询问你，再用你的文本替换它。
- 如果保存时连接中断，页面会提示无法确认是否已保存。你的文本会作为草稿保留在该浏览器标签页中。如果在新建、重命名或删除后没有收到回应，页面会重新加载一次文件夹。如果这也失败了，请在连接恢复后刷新列表。

### 通过网站打开终端

**每台已连接的电脑默认都开启终端，即使是你在这次更新之前连接的电脑。** 它会以你的用户权限在会话文件夹中打开一个 shell。Pi 不记录它，也不对它施加自己的限制。你在里面输入的所有内容（包括密码）都会经过网站。

在某个浏览器中，某台电脑第一次可以使用终端时，网站会向你发出警告。它给出的命令用的是 macOS 和 Linux 上 pi 包的常见位置 `~/.pi/agent/bin/pi-web`，而不是你电脑上的实际路径。

更新后，在已连接的电脑上运行 `pi-web remote terminal off`，并使用更新后程序的完整路径。你的 PATH 中排在前面的可能是旧版本。当 pi-web 在终端开启的状态下连接时，那台电脑上的日志会打印出确切的命令。`remote connect` 在连接前也会打印它。beta.52 和 beta.53 中没有这个命令。

已打开的网站终端会在几秒内结束，即使 pi-web 连不上网站也一样。更新后，或用同一个 agent 文件夹重新连接后，这个选择仍然保持关闭。它不会关闭你自己 pi-web 里的终端。在那个 pi-web 中关闭 **设置 → 终端**，则在该设置关闭期间网站终端也会一并关闭。

关闭网站终端并不能阻止能访问你账户的人通过聊天运行命令。你没有连接的电脑不受影响。

### 从网站更新 pi-web

网站上的 **设置 → 机器** 会显示某台已连接的电脑何时可以获得更新版本的 pi-web，并提供更新按钮。

**任何登录了你账户的人都可以对每台已连接的电脑启动更新，** 包括你以前连接的电脑。没有任何设置可以关闭这一点。如果你不希望如此，请[断开该电脑的连接](#disconnect-a-computer)。

**更新会重启 pi-web。** 这可能会中断正在生成的回答，并结束所有打开的终端，包括你在自己的 pi-web 中打开的终端。pi 在后台启动的程序（例如开发服务器或耗时的构建）也可能随之结束。页面会就此向你发出警告。如果那台电脑是 beta.60 或更新版本，**等它们完成后再更新** 还会等待那些完成后要唤醒 pi 的后台任务。pi-web 只知道由 pi 扩展报告的任务，而且仅限 pi 为它们保持打开期间，最长到 pi 最后一次回答后两小时。它不会等待其他程序。在 [Linux 上，会话和终端可以在更新期间继续运行](install.md#on-linux-sessions-go-on-while-pi-web-restarts)。

网站只能请求更新，不能选择版本或来源。你的电脑自行获取我们最新发布的版本，并检查它是否由 pi-web 自己的发布流程构建。如果检查未通过或无法进行，就什么都不会安装。但这限制不了拿到你账户的人：他们反正可以通过聊天在那里运行命令。

此功能从 beta.58 起可用。更旧的 pi-web 要先在电脑本机上更新：用[常规方式](install.md#update)；如果你是用网站提供的命令配置的，则用[这个命令](#the-first-update-by-hand)。

1. 在网站上打开 **设置 → 机器**。在每个浏览器中第一次使用时，请阅读提示并确认。确认之前不会出现按钮。
2. 在某台电脑旁选择 **更新**，或选择 **全部更新**。
3. 如果那里有正在生成的回答或打开的终端，页面会列出它们。选择如何处理：
   - 默认选中 **等它们完成后再更新**。它会等到没有任何东西在运行，最长等 24 小时。选 **不更新** 可以结束等待。重启 pi-web，或在电脑本机上启动更新，也会结束等待。
   - **停止它们并立即更新** 会结束它们。

只有 pi-web 运行的内容才算在内。在独立终端里运行的 pi 会继续运行，更新不会等它。

当多台电脑有可用更新时，才会出现 **全部更新**。它逐台依次更新。如果某一台失败，或你关闭了页面，其余的就不会更新。

**如果新版本启动不了，** 电脑会在大约两分钟后自动退回旧版本，页面也会说明。网站无法在那台电脑上再次启动该版本。请等下一个版本发布，或在电脑本机上更新。

- 能启动、但之后又停止运行的版本不会被回退。
- 如果电脑在重启后立即关机，而新版本又启动不了，就没有任何机制能回退它。请在那台电脑上[重新安装 pi-web](install.md)。
- 如果回退失败，pi-web 会保持停止状态，网站上只显示这台电脑离线。
- 还没有人在 Mac 上试过用这个按钮更新。

**自动更新** 位于 **设置 → 机器** 中每台电脑的选项里（右侧的箭头），它让该电脑在夜间自行更新。在 beta.64 或更新版本的电脑上，除非你关掉，否则它是开启的。在第一次更新前至少 24 小时，网站上或那台电脑的 pi-web 中会有通知告知这一点。在 beta.63 上，它默认关闭，需要你手动开启。[何时更新，以及更新后显示什么](install.md#update-automatically)，都与 pi-web 本身相同。我们无法替你切换它，而且你的账户记录会显示在这里请求过的每一次更改。如果你断开某台电脑的连接，这个开关会保持原状：请先关掉它，或在那台电脑的 pi-web 中关掉。更旧的 pi-web 没有这个开关。

**网站无法更新以下情况：**

| pi-web | 怎么办 |
|---|---|
| 在 Windows 上，或在 pi 的设置中使用了你自己的 `npmCommand` | 在那台电脑的 pi 中运行 `/pi-web update` |
| 用[脚本安装、不带 pi 包](install.md#install-without-the-pi-package) | 在那台电脑上重新运行脚本。`/pi-web update` 不会更改这个程序 |
| 位于其他 agent 文件夹（`PI_CODING_AGENT_DIR`） | [用对应的命令](#the-first-update-by-hand)更新 |
| 已告知 npm 不要运行 pi-web 的安装程序（`allowScripts`） | 在那台电脑的 pi 中先运行 `/pi-web update`，再运行 `/pi-web install` |
| 不是由服务运行，例如手动启动的 | 在电脑本机上更新 |
| 在 pi 的设置中固定为某个版本 | 在那台电脑的 pi 中运行一次 `/pi-web update`。之后就可以从网站更新了 |

网站对每台电脑每小时最多尝试三次。失败的尝试也计算在内。

#### 第一次手动更新

如何更新取决于 pi-web 在那台电脑上是怎么安装的：

- **用[安装脚本](install.md#install-without-the-pi-package)安装、不带 pi 包：** 在那台电脑自己的终端里或通过 ssh 重新运行脚本。本节其余内容与你无关。
- **带 pi 包安装：** 用[常规方式](install.md#update)更新。
- **用网站的配置命令安装：** 请继续往下读。

早期版本的配置命令只安装程序本身，不带 pi 包，所以那里的 pi 可能不认识 `/pi-web update`。现在的命令会添加这个包。请等到没有正在生成的回答、也没有打开的终端时再操作：这次更新会直接停止它们，不会询问。然后在那台电脑上运行：

```bash
pi install npm:@ygncode/pi-web@beta
~/.pi/agent/bin/pi-web -version
```

- **请使用电脑自己的终端或 ssh，** 不要用 pi-web 的终端或会话。否则更新会在中途把自己停掉。如果已经发生了，请在普通终端里重新运行该命令。
- **如果第二行仍显示旧版本，** 说明 npm 12 没有运行安装程序。请在终端中启动 pi，输入 `/pi-web install`。
- **从 beta.55 起，** 你也可以改用那台电脑自己的 pi-web 中的更新按钮。在更旧的版本上点这个按钮后，pi-web 可能会一直处于停止状态。在 Linux 上，`systemctl --user start pi-remote-control.service` 可以重新启动它。
- **如果你运行配置命令时带了 `PI_CODING_AGENT_DIR`，** 程序位于该文件夹的 `bin` 文件夹中。请改用下面的命令，并填入该文件夹的路径，否则你会多出第二个 pi-web：

```bash
export PI_CODING_AGENT_DIR=/path/to/that/folder
export PI_WEB_INSTALL_DIR="$PI_CODING_AGENT_DIR/bin"
pi install npm:@ygncode/pi-web@beta
"$PI_CODING_AGENT_DIR/bin/pi-web" -version
```

如果仍显示旧版本，请在同一个终端中启动 pi，输入 `/pi-web install`。如果没有 `PI_WEB_INSTALL_DIR`，它会找不到可安装的内容。

还没有人在 Mac 上试过这种首次更新。

### 断开电脑的连接

在网站的 **设置 → 机器** 中移除这台机器。或者在那台电脑上运行下面的命令，之后再到网站上移除它：

```bash
~/.pi/agent/bin/pi-web remote disconnect
```

如果你的 pi-web 在 `/usr/local/bin`，请用 `pi-web` 代替 `~/.pi/agent/bin/pi-web`。

断开连接还会在几秒内取消仍在等待中的更新。如果你在电脑离线时从网站上移除它，要等它再次连接时才会取消。已经开始的更新会继续进行。[关于此命令的更多说明](#the-piremotecontrol-website)

## 访问令牌

令牌保存在 `~/.config/pi-web/env` 中，名为 `PI_WEB_TOKEN`。

| 在 pi 中 | 作用 |
|---|---|
| `/pi-web token` | 显示令牌 |
| `/pi-web set-token NEW` | 更改令牌。之后请运行 `/pi-web restart` |

浏览器只要求输入一次令牌，并记住 30 天。更改令牌后，每台设备都必须输入新令牌。丢了手机时，也是用这个办法让它无法再打开 pi-web。

**没有令牌时，pi-web 只响应来自本机的访问，** 除非你使用 `--insecure`。凡是经由 Tailscale 或代理（例如 nginx 或 Caddy）的请求，它一律拒绝。

**如果用你自己的代理，** 它必须把访问时使用的地址原样传给 pi-web：即带端口的 `Host` 头。否则 pi-web 也许能打开，但会拒绝你输入的令牌、消息、`!` 命令、新建会话和设置更改。模型列表和 git 也可能出错。

脚本可以通过请求头发送令牌：`Authorization: Bearer TOKEN` 或 `X-Pi-Token: TOKEN`。对大多数脚本来说，用 [pi-web-ctl](pi-web-ctl.md) 更简单。
