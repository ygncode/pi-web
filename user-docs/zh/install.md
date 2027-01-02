# 安装 pi-web

一行命令就能装好缺少的东西：pi、pi-web，以及它在 pi 里的命令。安装 pi 之前会先询问你，pi 自带的安装程序还可以顺带装上 Node.js。

在 macOS 和 Linux 上，在终端里运行：

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

在 Windows 上，在 PowerShell 里运行，不要以管理员身份运行：

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

然后打开 `http://127.0.0.1:31415`。如果这台电脑之前没用过 pi，还需要配置一次模型：打开一个新终端，运行 `pi`，输入 `/login`，然后选择一个提供商。

- 如果新装的 Linux 没有 `curl`，请先安装它，例如用 `sudo apt install curl`。
- 在 Windows 上，它还会提议安装 Git for Windows，pi 执行 shell 命令需要它。
- 我们在全新的测试电脑上试过：Linux、macOS（Apple 芯片）、Windows Server 2025 和 ARM 版 Windows 11。Windows 10 和没有管理员权限的 Windows 还没有试过。

### 用 pi 安装

如果你已经有 pi，在所有系统上都是同一条命令：

```bash
pi install npm:@ygncode/pi-web@beta
```

然后打开 `http://127.0.0.1:31415`，或者在 pi 里输入 `/web`。

### 使用 npm 12 时

用 `npm -v` 查看你的版本。使用 npm 12 时，`pi install` 之后还要多做一步：在终端里启动 pi，输入一次下面的命令。

```text
/pi-web install
```

npm 12 在你批准之前不会运行软件包的安装脚本。所以 pi 显示 "Installed"，但 pi-web 程序其实还没装上。pi 启动时会提醒你。

**更新：**从 beta.49 起，更新按钮和 `/pi-web update` 不需要任何额外操作。但在下面两种情况之后，留下的仍是旧程序：

- 从 beta.48 或更早版本更新
- 执行 `pi update` 或 `pi install`

这时请重新启动 pi，输入 `/pi-web install`。它会先询问你，因为这会重启 pi-web，并停止由 pi-web 启动的运行。

如果提示 `/pi-web install` 是未知命令，说明你的软件包是 beta.48 或更早版本。用下面的命令安装它的程序：

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

如果你安装时用了 `-l`，请改为进入项目的 `.pi/npm` 文件夹。

这个方法我们只在 Linux 上测试过。

## 你需要什么

- **[pi](https://pi.dev)**，0.80.5 或更新版本，并且已登录某个模型提供商。上面用于新电脑的那行命令可以帮你安装它。
- **macOS、Linux 或 Windows**，Intel/AMD 或 ARM 处理器。
- **在 Windows 上**，需要一个供 pi 使用的 bash shell，例如 [Git for Windows](https://git-scm.com/download/win) 自带的。
- **可选：**[Tailscale](https://tailscale.com)，用于在其他设备上打开 pi-web；GitHub CLI `gh`，用于查看和创建 pull request。

## 这条命令做了什么

使用 npm 12 时，前三项要等执行 [`/pi-web install`](#with-npm-12) 之后才会发生。

- 把适合你电脑的 pi-web 程序下载到 `~/.pi/agent/bin`。
- 在 `~/.config/pi-web/env` 里创建访问令牌（如果你还没有的话）。
- 启动 pi-web，并在每次登录系统时再次启动它。
- 在 pi 里添加 `/web`、`/remote`、`/refresh` 和 `/pi-web` 命令。已经打开的 pi 需要运行 `/reload` 才能用上。

### 只为一个项目安装

加上 `-l`，pi 会把这个软件包记录在当前项目的 `.pi/settings.json` 里，这样其他使用该项目的人也能装上它：

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## 不装 pi 软件包的安装方式

在 2027 年 1 月初之前，用于新电脑的那行命令只安装程序本身：装到 `/usr/local/bin`，在 Windows 上则是 `~/.pi/agent/bin`，不包括 pi 里的命令。现在它会把程序装到 `~/.pi/agent/bin`，并添加 pi 软件包。只有在没有 pi、而你又不让它安装 pi 时，才会只装程序。

如果你的 pi-web 在 `/usr/local/bin` 里，运行[同一行命令](#install-pi-web)会在原位置更新它，但不会添加 pi 里的命令。想要这些命令，请等到没有任何东西在运行时，删除程序，然后再运行一次[那行命令](#install-pi-web)：

```bash
sudo rm -f /usr/local/bin/pi-web /usr/local/bin/pi-web-ctl ~/.pi/agent/bin/pi-web
```

之后 pi-web 会从 `~/.pi/agent/bin` 启动。你的会话、设置和令牌都会保留。如果你在保留旧程序的情况下运行过 `pi install`，也请这样做：否则会同时存在两份程序，而那行命令只更新旧的那份。

## 自己下载程序

[GitHub 上的每个 release](https://github.com/ygncode/pi-web/releases) 都包含这些文件：

| 电脑 | 文件 |
|---|---|
| Apple 芯片的 Mac | `pi-web-darwin-arm64` |
| Intel 芯片的 Mac | `pi-web-darwin-amd64` |
| Linux，Intel 或 AMD | `pi-web-linux-amd64` |
| Linux，ARM | `pi-web-linux-arm64` |
| Windows，Intel 或 AMD | `pi-web-windows-amd64.exe` |
| Windows，ARM | `pi-web-windows-arm64.exe` |

在 macOS 和 Linux 上，先给文件加上可执行权限，再启动它：

```bash
chmod +x pi-web-linux-amd64
./pi-web-linux-amd64 -o
```

`-o` 会打开浏览器。这样启动的 pi-web 不会在登录时自动启动，请参阅[登录时启动](#start-at-login)。

## 从源码构建

你需要 [Go](https://go.dev) 1.26 或更新版本，以及 Node.js。

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build
./pi-web -o
```

请用 `make build`，不要只用 `go build`：网页要先构建好，才能打包进程序。如果想用自己构建的版本替换已安装的版本，请参阅[运行你自己的构建版本](https://github.com/ygncode/pi-web#run-your-own-build)。

## 更新

pi-web 每六小时检查一次新版本。有新版本时，会话菜单（**⋯**）里的 **版本** 会显示出来，并带有一个更新并重启的按钮。在 pi 里，`/pi-web update` 作用相同，但不会先询问你。

**使用 npm 12 时，**从 beta.48 或更早版本更新后，留下的仍是旧程序。[该怎么办](#with-npm-12)

以上适用于通过 pi 安装的 pi-web。如果你用的是[不装 pi 软件包的脚本](#install-without-the-pi-package)，请再运行一次脚本。如果程序是你自己下载或构建的，就再下载或构建一次。

更新会重启 pi-web。这会停止由 pi-web 启动的运行，并结束打开的[终端](browser-terminal.md)，但在 [Linux](#on-linux-sessions-go-on-while-pi-web-restarts) 和 [Mac](#on-a-mac-they-go-on-too) 上它们可以继续运行。会话本身会保留。pi 在后台启动的程序也可能被结束。在你按下按钮之前，窗口会告诉你有多少个运行和终端，以及它所知道的后台任务有多少个。如果这期间又开始了新的运行或打开了新的终端，pi-web 不会重启，而是再问你一次。

如果你在 macOS 或 Linux 上是手动启动 pi-web 的，更新后它可能不会自己启动，需要你再手动启动。窗口会提醒你。

**版本** 更新的始终是你打开的那个 pi-web，即使你正在查看另一台机器上的会话。如果有多台机器，可以在 **设置 → 机器** 里更新所有机器。[具体方法](machines.md#update-pi-web-on-your-machines) 连接到 piremotecontrol 网站的电脑也可以[从网站上更新](remote-access.md#update-pi-web-from-the-website)。

### 在 Linux 上，pi-web 重启时会话继续运行

从 beta.64 起，在 pi-web 重启、更新或崩溃时，正在生成的回答、工具调用和 `!` 命令都会继续运行，会话的后台任务也一样。之后页面会重新显示它们。前提是 pi-web 像安装程序配置的那样，作为 systemd 服务运行。[终端也是如此](browser-terminal.md#on-linux-shells-go-on-while-pi-web-restarts)。

- 更新到 beta.64 的这一次仍会停止正在运行的会话，因为执行更新的是旧版本。在 beta.63 里打开的终端会继续运行。
- 更新前的窗口只列出将会结束的内容。
- `/pi-web stop` 和卸载会结束一切。如果 pi-web 离线达 10 分钟，或者电脑重启，一切也会结束。
- 手动安装旧版本之前，请先输入 `/pi-web stop`。否则可能会有两个 pi 同时处理同一个会话。

在 Windows 上，以及手动启动的 pi-web，一切都会随 pi-web 一起结束。

### 在 Mac 上它们也会继续运行

从 beta.65 起，在 Mac 上 pi-web 重启、更新或崩溃时，正在运行的会话和打开的终端也会继续运行。上面关于 10 分钟、`/pi-web stop`、卸载和旧版本的几点在 Mac 上同样适用。

- **更新到 beta.65 的这一次仍会结束它们。** 窗口会先列出它们。
- **某些文件夹除外：** 在“桌面”、“文稿”、“下载”、iCloud Drive、其他云盘的文件夹以及其他磁盘里，它们仍像以前一样随 pi-web 结束。macOS 保护这些文件夹，而你授予 pi-web 的权限，对脱离它继续运行的内容可能无效。更新前的窗口会列出将会结束的内容。
- 如果其他文件夹里的会话在重启后打开这类文件夹里的内容，macOS 可能会拒绝，或者向你询问。
- 我们还没有试过这期间 Mac 进入睡眠的情况，也没有试过系统真的请求该权限的情况。

### 自动更新

pi-web 会在夜间自行更新。除非你关掉，否则此功能是**开启**的，每台电脑单独设置：**设置 → 机器 → 自动更新**，或 `pi-web-ctl server auto-update off`。关掉之后，它会一直保持关闭。

**第一次更新之前会先告知你。** pi-web 里会出现一次通知，并带有关闭此功能的按钮。第一次更新最早在你看到通知 24 小时后进行。如果一台电脑上的 pi-web 从来没人打开，它就不会自行更新。

只有同时满足以下所有条件时才会更新：

- 那台电脑上的时间在 02:00 到 05:00 之间，并且电脑开着。
- 30 分钟内没有任何东西在运行：没有会话、终端，也没有 pi-web 所知道的后台任务。也没有即将到点的[计划任务](schedules.md)。
- 新版本已经发布满 12 小时。如果在这段时间里发现它有问题，我们还可以撤回。

你下次打开 pi-web 时，它会提示一次现在是哪个版本，或者哪里出了问题。如果新版本启动不了，会换回旧版本，pi-web 也不会自行再尝试这个版本。如果装不上，例如没有网络，pi-web 最多在三个夜晚尝试。如果每次电脑上都恰好有东西开始运行，也是如此。

以下情况下此功能不可用：在 Windows 上；手动启动了 pi-web；pi 的设置把 pi-web 固定在某个版本；或者 pi 用的是 npm 以外的包管理器。这时开关处会说明原因。

## 登录时启动

安装程序会这样配置：

| 系统 | 启动方式 |
|---|---|
| macOS | launchd，`~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | systemd 用户服务，`~/.config/systemd/user/pi-web.service` |
| Windows | 注册表 Run 键里的一个条目，启动 pi-web 时不显示窗口 |

在 macOS 和 Linux 上，崩溃后它也会重新启动。Windows 上不会。在这三个系统上，如果 pi-web 没有运行，新开的 pi 会话都会启动它。

`/pi-web start`、`/pi-web stop` 和 `/pi-web restart` 在这三个系统上都可用。停止之后，pi-web 会一直保持关闭，直到下次登录或你再次启动 pi。在 Linux 上也可以用 systemd：

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

Linux 的用户服务在你登录时启动。如果想让 pi-web 开机就运行（例如在服务器上），请允许你的服务在未登录时运行：

```bash
sudo loginctl enable-linger $USER
```

## 使用你的其他机器

一个 pi-web 可以显示并继续你其他电脑上的 pi 会话。详见单独的页面：[多台机器](machines.md)。

## 卸载

在终端里的 pi 中输入：

```text
/pi-web uninstall
```

它会先询问你。然后停止 pi-web、由它启动的运行和打开的终端，并删除程序、登录启动项和 pi 软件包。之后请重启 pi，这样它的 pi-web 命令也会消失。

- 从 beta.64 起，你也可以在 pi-web 的终端里执行卸载。该终端会在最后一步结束。在 Linux 上使用 beta.63 时，请换用其他终端：在 pi-web 的终端里卸载会中途停下。
- 只执行 `pi remove` 会让 pi-web 继续运行，因为 npm 不再运行软件包自带的卸载脚本。
- 如果你用过 Tailscale，还要删除那个地址：`tailscale serve --https=31415 off`。
- 如果你用过 [piremotecontrol 网站](remote-access.md#the-piremotecontrol-website)，卸载会删除它在本机的密钥。如果这台电脑上的另一个 pi-web 可能在使用该密钥，密钥会保留，卸载程序会告诉你它在哪里以及如何删除。另外，请在网站的 **设置 → 机器** 里移除这台电脑。

### beta.48 或更早版本

这些版本没有 `/pi-web uninstall`。请自己运行它们的卸载脚本，然后移除软件包。

macOS 和 Linux：

```bash
PI_WEB_INSTALL_DIR=~/.pi/agent/bin bash ~/.pi/agent/npm/node_modules/@ygncode/pi-web/uninstall.sh
pi remove npm:@ygncode/pi-web@beta
```

Windows，在 PowerShell 里：

```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\.pi\agent\npm\node_modules\@ygncode\pi-web\uninstall.ps1"
pi remove npm:@ygncode/pi-web@beta
```

### 没装 pi 软件包时

如果你在 macOS 或 Linux 上是用[不装 pi 软件包的方式](#install-without-the-pi-package)安装的，请运行：

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/uninstall.sh | bash
```

### 你的数据

无论用哪种方式卸载，你的数据都会保留：`~/.pi/agent/sessions` 里的会话、数据库 `~/.pi/agent/pi-web.sqlite` 和 `~/.config/pi-web/env` 里的令牌。如果不再需要，请手动删除。
