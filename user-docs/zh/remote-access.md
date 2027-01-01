# 从其他设备打开 pi-web

pi-web 只在你自己的电脑上监听。要从别处打开它，请用下面任意一种方式：

| 方式 | 适合 | HTTPS | 手机通知 |
|---|---|---|---|
| [Tailscale](#tailscale)（推荐） | 你自己的设备，在任何地方 | 有 | 有 |
| [你的家庭或办公网络](#your-local-network) | 在隔壁房间快速看一眼 | 无 | 无 |
| [SSH 隧道](#ssh-tunnel) | 你本来就用 SSH 连接的服务器 | 无 | 无 |
| [piremotecontrol 网站](#the-piremotecontrol-website) | 你自己的设备，不用 Tailscale | 有 | 有。在 iPhone 或 iPad 上，要先[把网站添加到主屏幕](phone.md#get-a-message-when-pi-is-done) |

> 能打开 pi-web 的人，就能让 pi 在那台电脑上运行命令。请保管好令牌，不要把 pi-web 放到公共互联网上。[了解更多安全信息](security.md)

## Tailscale

[Tailscale](https://tailscale.com) 把你的设备连在一个私有网络里。pi-web 用 **Tailscale Serve** 在这个网络里获得一个 HTTPS 地址，只有你网络里的设备能打开它。

1. 在两台设备上都安装 Tailscale 并登录。
2. 在[管理控制台的 DNS 设置](https://login.tailscale.com/admin/dns)中，启用 MagicDNS 和 HTTPS Certificates。
3. 在 pi 中输入 `/pi-web restart`。
4. 输入 `/remote` 获取一个可扫描的二维码，或输入 `/pi-web status` 查看地址。
5. 如果地址打不开，在终端里运行 `tailscale serve status`。结果里必须列出端口 31415。如果没有，说明上面有某一步没做。

地址类似 `https://your-computer.your-network.ts.net:31415`。只要 Tailscale 正在运行并且设置了令牌，pi-web 每次启动时都会配置好这个地址。安装程序会为你创建令牌。

**在 macOS 上**，先打开 Tailscale 应用，批准它请求的权限并登录，然后再重启 pi-web。

**在 Linux 上**，`tailscale serve` 可能需要权限。给你的用户授权一次即可：

```bash
sudo tailscale set --operator=$USER
```

**pi-web 停止后，这个地址仍保留在 Tailscale 里。** 要删除它，运行 `tailscale serve --https=31415 off`。下次在有令牌的情况下启动时，pi-web 会重新添加它。

**端口被占用了？** 如果 Tailscale 已经在端口 31415 上提供其他服务，pi-web 不会动它，并会在日志里说明。请[修改 pi-web 的端口](configuration.md#change-the-port)。

## 你的本地网络

带上令牌，让 pi-web 在你电脑的网络地址上启动：

```bash
TOKEN=$(openssl rand -hex 16); echo "Token: $TOKEN"
PI_WEB_TOKEN=$TOKEN ~/.pi/agent/bin/pi-web --host 192.168.1.50
```

然后在另一台设备上打开 `http://192.168.1.50:31415`，输入令牌。

- 没有令牌时，pi-web 拒绝在这样的地址上启动。`--insecure` 会关闭这项检查。这样网络里的任何人都能在你的电脑上运行命令，所以只能用于测试。此时请用 IP 地址、电脑本身的名称或它的 Tailscale 名称打开 pi-web。没有令牌时，它会拒绝其他名称，例如 `mini.lan`。
- 连接没有加密。只在你信任的网络里这样做。
- 先用 `/pi-web stop` 停掉后台运行的 pi-web。

## SSH 隧道

如果你能用 SSH 连到一台电脑，就不需要别的东西了：

```bash
ssh -L 31415:127.0.0.1:31415 you@your-server
```

只要这个连接开着，你电脑上的 `http://127.0.0.1:31415` 显示的就是服务器上的 pi-web。如果两边都运行着 pi-web，第一个端口要换一个，例如 `-L 31500:127.0.0.1:31415`。

## piremotecontrol 网站

你可以通过 [app.piremotecontrol.com](https://app.piremotecontrol.com) 使用这台电脑，不需要 Tailscale，也不需要开放端口。连接是由 pi-web 主动向网站建立的。不做下面的步骤，它绝不会连到那里。

**你需要在网站上有一个账户。目前只能通过邀请获得。**

> **能使用你在该网站账户的人，就能以你的权限使用这台电脑上的聊天、shell 命令、计划任务和文件。** 它不是沙箱。他们还可以在这里[启动 pi-web 的更新](#update-pi-web-from-the-website)。
>
> **网站能读到经过它的内容：** 聊天、回答、文件和命令输出。网站声明不会存储这些内容，但 pi-web 无法核实。只有在你信任这个网站时才连接电脑。[它存储什么](https://app.piremotecontrol.com/privacy)

1. 在网站上打开**设置 → 机器**，添加一台机器。
2. 在这台电脑的终端里运行它显示的命令。

网站还可以在这台电脑上[修改文件](#change-files-through-the-website)、[打开终端](#open-a-terminal-through-the-website)和[更新 pi-web](#update-pi-web-from-the-website)。它没有文件预览。

下面的命令分别用来查看哪个网站可以使用这台电脑，以及断开连接：

```bash
~/.pi/agent/bin/pi-web remote status
~/.pi/agent/bin/pi-web remote disconnect
```

如果你在 macOS 或 Linux 上安装 pi-web 时[没有用 pi 包](install.md#install-without-the-pi-package)，请把 `~/.pi/agent/bin/pi-web` 换成 `pi-web`。

`disconnect` 会指出它删除了哪个密钥。如果它找不到密钥，或者找到了多个 pi-web 的密钥，就什么也不删除，并告诉你。这时加上 `--agent-dir` 和你所指的那个 pi-web 的 agent 文件夹，例如 `--agent-dir ~/.pi/agent`。

断开连接后，还要在网站上移除这台机器。通过网站打开的终端会结束，但回答、聊天中的命令和计划任务会继续运行。请在 pi-web 里停止它们。

在 Windows 上，还没有人试过这个功能。

### 通过网站修改文件

在会话的**文件**标签页中，你可以编辑并保存文本文件、创建文件和文件夹、给它们重命名，以及删除单个文件或单个空文件夹。**这些操作都发生在你的电脑上。删除前会先询问，删除后无法恢复。** 在每个浏览器里，网站会先告知你一次，然后才提供这些功能。

这要求那台电脑上是 beta.59 或更新的版本。如果 pi-web 版本较旧，网站会显示文件，但没有**编辑**和**管理**，也不会说明原因。

**要对某台电脑关闭此功能，** 请在那台电脑上打开 pi-web 本身，而不是网站。在**设置 → 其他机器选项**中关闭**允许在“文件”中编辑**。这也会关闭那里“文件”标签页中的修改功能。网站会显示它是否开启，但不能更改它。

> **这个开关只能防止误操作。** 能使用你账户的人，仍然可以通过聊天让 pi 修改文件。

- 通常存放密钥的文件（例如 `.env`）、`.git` 文件夹，以及 pi 和 pi-web 的登录文件，不能在“文件”中打开或修改。
- 如果电脑上的文件在此期间发生了变化，用你的文本替换它之前会先询问你。
- 如果保存时连接中断，页面会提示无法确认是否保存成功。你的文本会作为草稿保留在该浏览器标签页中。如果在创建、重命名或删除之后没有收到回应，页面会重新加载一次该文件夹。如果这也失败了，等连接恢复后刷新列表。

### 通过网站打开终端

**每台已连接的电脑默认都开启终端功能，即使是你在这次更新之前连接的电脑。** 它会以你的用户权限在会话文件夹中打开一个 shell。pi 不记录它，也不对它施加 pi 的限制。你在里面输入的所有内容（包括密码）都会经过网站。

在某个浏览器里，当一台电脑的终端首次可用时，网站会提醒你。它给出的命令显示的是 macOS 和 Linux 上 pi 包的常见位置 `~/.pi/agent/bin/pi-web`，而不是你电脑上的实际路径。

更新之后，在已连接的电脑上用更新后程序的完整路径运行 `pi-web remote terminal off`。你的 PATH 中可能排在前面的是旧版本。当 pi-web 在终端开启的状态下连接时，那台电脑上的日志会打印出确切的命令。`remote connect` 在连接前也会打印它。beta.52 和 beta.53 没有这个命令。

即使 pi-web 无法访问网站，已打开的网站终端也会在几秒内结束。更新之后，或者你用同一个 agent 文件夹重新连接时，关闭状态仍然保留。它不会关闭你自己 pi-web 里的终端。在那个 pi-web 里关闭**设置 → 终端**，则在该设置关闭期间，网站终端也会一并关闭。

关闭网站终端，并不能阻止能访问你账户的人通过聊天运行命令。没有连接的电脑不受影响。

### 从网站更新 pi-web

当某台已连接的电脑可以升级到更新版本的 pi-web 时，网站上的**设置 → 机器**会显示出来，并提供更新按钮。

**任何登录了你账户的人，都可以对每一台已连接的电脑启动更新，** 包括你以前连接的电脑。没有设置可以关闭这一点。如果你不希望这样，请[断开这台电脑](#disconnect-a-computer)。

**更新会重启 pi-web。** 这可能会停止正在生成的回答，并结束所有打开的终端，包括你在自己的 pi-web 里打开的终端。pi 在后台启动的程序（例如开发服务器或耗时很长的构建）也可能结束。页面会就此提醒你。如果电脑上是 beta.60 或更新的版本，**等它们完成后再更新**还会等待那些完成时要唤醒 pi 的后台任务。pi-web 只知道由 pi 的扩展上报的任务，而且只在 pi 仍为这些任务保持打开时才知道，最长到它最后一次回答后两小时。它不会等待其他程序。更新期间，[在 Linux 上，会话和终端可以继续运行](install.md#on-linux-sessions-go-on-while-pi-web-restarts)。

网站只能请求更新，不能选择版本或来源。你的电脑自己获取我们最新发布的版本，并检查它确实是由 pi-web 自己的发布流程构建的。如果检查失败或无法进行，就什么也不安装。但这限制不了拿到你账户的人：他们本来就可以通过聊天在电脑上运行命令。

此功能从 beta.58 起可用。更旧的 pi-web 要先在电脑本机上更新：用[常规方式](install.md#update)；如果你当初是用网站提供的命令安装的，则[用这个命令](#the-first-update-by-hand)。

1. 在网站上打开**设置 → 机器**。在每个浏览器里第一次打开时，阅读提示并确认。确认之前不会出现按钮。
2. 选择某台电脑旁边的**更新**，或选择**全部更新**。
3. 如果那台电脑上有正在生成的回答或打开的终端，页面会列出它们。请选择如何处理：
   - 默认选中**等它们完成后再更新**。它会一直等到没有任何东西在运行，最长 24 小时。选择**不更新**可以结束等待。重启 pi-web，或者在电脑本机上启动更新，也会结束等待。
   - **停止它们并立即更新**会结束它们。

只有 pi-web 运行的东西才算在内。在单独终端里运行的 pi 会继续运行，更新不会等它。

当不止一台电脑有可用更新时，会出现**全部更新**。它逐台依次更新。如果某一台失败，或者你关闭了页面，其余电脑不会更新。

**如果新版本启动不了，** 电脑会在大约两分钟后自行回退到旧版本，页面也会说明。网站无法在那台电脑上再次启动这个版本的更新。请等下一个版本，或在电脑本机上更新。

- 如果新版本能启动、之后才停止运行，则不会回退。
- 如果电脑在重启后马上关机，而新版本又启动不了，就没有任何机制能回退它。请在那台电脑上[重新安装 pi-web](install.md)。
- 如果回退失败，pi-web 会一直处于停止状态，网站上只会显示这台电脑离线。
- 还没有人在 Mac 上试过用这个按钮更新。

**设置 → 机器**中每台电脑下方的**自动更新**，让那台电脑在夜间自行更新。在 beta.64 或更新版本的电脑上，除非你关掉它，否则它是开启的。第一次自动更新最早发生在你在那台电脑的 pi-web 里看到相关提示的 24 小时之后。在 beta.63 上，它默认关闭，需要你手动开启。[何时更新，以及更新后显示什么](install.md#update-automatically)，与 pi-web 本身相同。我们无法替你切换它，你账户的记录会显示在这里请求过的每一次更改。如果你断开一台电脑，这个开关保持原状：请先把它关掉，或在那台电脑的 pi-web 里关闭。更旧的 pi-web 没有这个开关。

**网站无法更新以下情况：**

| pi-web | 怎么办 |
|---|---|
| 在 Windows 上，或 pi 的设置中使用了你自己的 `npmCommand` | 在那台电脑的 pi 中运行 `/pi-web update` |
| 用[脚本安装，没有用 pi 包](install.md#install-without-the-pi-package) | 在那台电脑上重新运行脚本。`/pi-web update` 不会更改这个程序 |
| 位于另一个 agent 文件夹（`PI_CODING_AGENT_DIR`） | [用针对这种情况的命令](#the-first-update-by-hand)更新 |
| npm 被设置为不运行 pi-web 的安装脚本（`allowScripts`） | 在那台电脑的 pi 中运行 `/pi-web update`，然后运行 `/pi-web install` |
| 不是由服务运行的，例如手动启动的 | 在电脑本机上更新 |
| 在 pi 的设置中固定为某个版本 | 在那台电脑的 pi 中运行一次 `/pi-web update`。之后就可以从网站更新了 |

网站对每台电脑每小时最多尝试三次更新。失败的尝试也计算在内。

#### 第一次手动更新

更新方式取决于那台电脑上 pi-web 是怎么安装的：

- **用[安装脚本](install.md#install-without-the-pi-package)安装，没有用 pi 包：** 在电脑自己的终端里或通过 ssh 重新运行脚本。本节其余内容与你无关。
- **用 pi 包安装：** 按[常规方式](install.md#update)更新。
- **用网站的安装命令安装：** 请继续往下看。

网站的安装命令只安装程序本身，不安装 pi 包，所以那台电脑上的 pi 可能不认识 `/pi-web update`。请等到没有正在生成的回答、也没有打开的终端时再操作：这次更新会不经询问直接停止它们。然后在电脑上运行：

```bash
pi install npm:@ygncode/pi-web@beta
~/.pi/agent/bin/pi-web -version
```

- **请使用电脑自己的终端或 ssh，** 不要用 pi-web 的终端或会话。在那里运行，更新会在中途把自己停掉。如果发生了这种情况，请在普通终端里重新运行命令。
- **如果第二行显示的仍是旧版本，** 说明 npm 12 没有运行安装脚本。在终端里启动 pi，输入 `/pi-web install`。
- **从 beta.55 起，** 你可以改用那台电脑自己的 pi-web 里的更新按钮。如果版本更旧，点了那个按钮后 pi-web 可能会一直处于停止状态。在 Linux 上，用 `systemctl --user start pi-remote-control.service` 可以重新启动它。
- **如果你运行安装命令时设置了 `PI_CODING_AGENT_DIR`，** 程序位于该文件夹的 `bin` 文件夹中。请改用下面的命令，并填入该文件夹的路径，否则你会多装出一个 pi-web：

```bash
export PI_CODING_AGENT_DIR=/path/to/that/folder
export PI_WEB_INSTALL_DIR="$PI_CODING_AGENT_DIR/bin"
pi install npm:@ygncode/pi-web@beta
"$PI_CODING_AGENT_DIR/bin/pi-web" -version
```

如果显示的仍是旧版本，在同一个终端里启动 pi，输入 `/pi-web install`。不设置 `PI_WEB_INSTALL_DIR` 的话，它会找不到可安装的内容。

还没有人在 Mac 上试过这种首次更新。

### 断开一台电脑

在网站上的**设置 → 机器**中移除这台机器。或者在电脑上运行下面的命令，之后再到网站上移除它：

```bash
~/.pi/agent/bin/pi-web remote disconnect
```

如果你是用脚本安装 pi-web 的，请把 `~/.pi/agent/bin/pi-web` 换成 `pi-web`。

断开连接还会在几秒内取消仍在等待中的更新。如果你在电脑离线时从网站上移除机器，要等它再次连接时才会取消。已经开始的更新会继续进行。[关于这个命令的更多说明](#the-piremotecontrol-website)

## 访问令牌

令牌保存在 `~/.config/pi-web/env` 中，变量名为 `PI_WEB_TOKEN`。

| 在 pi 中 | 作用 |
|---|---|
| `/pi-web token` | 显示令牌 |
| `/pi-web set-token NEW` | 更改令牌。之后运行 `/pi-web restart` |

浏览器只要求输入一次令牌，并记住 30 天。更改令牌后，每台设备都必须输入新令牌。手机丢了，也可以用这个办法让它无法再打开 pi-web。

**没有令牌时，pi-web 只响应它所在的电脑，** 除非你使用 `--insecure`。所有经由 Tailscale 或代理（例如 nginx 或 Caddy）过来的请求，它都会拒绝。

**你自己搭建的代理**必须把访问它时使用的地址传过来：即 `Host` 头，包括端口。否则 pi-web 可能能打开，但会拒绝你输入的令牌、消息、`!` 命令、新建会话和设置更改。模型列表和 git 也可能失败。

脚本可以通过请求头发送令牌：`Authorization: Bearer TOKEN` 或 `X-Pi-Token: TOKEN`。对大多数脚本来说，用 [pi-web-ctl](pi-web-ctl.md) 更简单。
