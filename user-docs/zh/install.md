# 安装 pi-web

最快的办法是通过 pi 安装：

```bash
pi install npm:@ygncode/pi-web@beta
```

然后打开 `http://127.0.0.1:31415`，或者在 pi 里输入 `/web`。

### 使用 npm 12 时

用 `npm -v` 查看版本。如果是 npm 12，还要多做一步：在终端里启动 pi，输入一次下面的命令。

```text
/pi-web install
```

npm 12 在你批准之前不会运行软件包的安装程序。所以 pi 显示 "Installed"，但 pi-web 程序其实还没装上。pi 启动时会提醒你。

**更新：**从 beta.49 起，更新按钮和 `/pi-web update` 不需要任何额外操作。但在下面两种情况之后，留下的仍是旧程序：

- 从 beta.48 或更早版本更新
- `pi update` 或 `pi install`

这时请重新启动 pi，然后输入 `/pi-web install`。它会先征求你的同意，因为它要重启 pi-web，并停止由 pi-web 启动的运行任务。

如果提示没有 `/pi-web install` 这个命令，说明你的软件包是 beta.48 或更早版本。用下面的命令安装它的程序：

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

如果安装时用了 `-l`，请改用项目里的 `.pi/npm` 文件夹。

我们只在 Linux 上测试过这种做法。

## 你需要什么

- **[pi](https://pi.dev)** 0.80.5 或更新版本，并已登录某个模型提供商。
- **macOS、Linux 或 Windows**，处理器为 Intel/AMD 或 ARM。
- **在 Windows 上**，需要给 pi 准备一个 bash shell，比如 [Git for Windows](https://git-scm.com/download/win) 自带的。
- **可选：**[Tailscale](https://tailscale.com)，用来在其他设备上打开 pi-web；以及 GitHub CLI `gh`，用来查看和创建拉取请求。

## 这条命令做了什么

使用 npm 12 时，前三项要在执行 [`/pi-web install`](#with-npm-12) 之后才会发生。

- 把适合你电脑的 pi-web 程序下载到 `~/.pi/agent/bin`。
- 在 `~/.config/pi-web/env` 里生成访问令牌（如果你还没有）。
- 启动 pi-web，并在以后每次登录时自动启动。
- 给 pi 添加 `/web`、`/remote`、`/refresh` 和 `/pi-web` 命令。已经打开的 pi 需要运行 `/reload` 才能用上。

### 只为一个项目安装

加上 `-l`，pi 会把软件包记录在当前项目的 `.pi/settings.json` 里，这样使用该项目的其他人也能装上：

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## 不通过 pi 软件包安装

这种方式只安装程序，并让它在登录时启动。不包含 pi 里的命令和 `pi-web-ctl`。

macOS 和 Linux：

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows，在 PowerShell 中：

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

程序会装到 `/usr/local/bin`，在 Windows 上则是 `~/.pi/agent/bin`。

## 自己下载程序

GitHub 上的每个[发布版本](https://github.com/ygncode/pi-web/releases)都包含这些文件：

| 电脑 | 文件 |
|---|---|
| Apple 芯片的 Mac | `pi-web-darwin-arm64` |
| Intel 芯片的 Mac | `pi-web-darwin-amd64` |
| Linux，Intel 或 AMD | `pi-web-linux-amd64` |
| Linux，ARM | `pi-web-linux-arm64` |
| Windows，Intel 或 AMD | `pi-web-windows-amd64.exe` |
| Windows，ARM | `pi-web-windows-arm64.exe` |

在 macOS 和 Linux 上，先给文件加上可执行权限，再启动：

```bash
chmod +x pi-web-linux-amd64
./pi-web-linux-amd64 -o
```

`-o` 会打开浏览器。这样启动的 pi-web 下次登录时不会自动启动，参见[登录时启动](#start-at-login)。

## 从源码构建

你需要 [Go](https://go.dev) 1.26 或更新版本，以及 Node.js。

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build
./pi-web -o
```

请用 `make build`，不要只用 `go build`：网页要先构建好，才能打包进程序里。如果想用你自己构建的版本替换已安装的版本，参见[运行你自己的构建版本](https://github.com/ygncode/pi-web#run-your-own-build)。

## 更新

pi-web 每六小时检查一次新版本。有新版本时，会话菜单（**⋯**）里的 **版本** 会显示出来，并带有一个更新并重启的按钮。在 pi 里，`/pi-web update` 做的是同样的事，但不会先问你。

**使用 npm 12 时，**从 beta.48 或更早版本更新后，旧程序会原样留下。[该怎么办](#with-npm-12)

以上适用于通过 pi 安装的 pi-web。如果你用的是[不带 pi 软件包的脚本](#install-without-the-pi-package)，请重新运行一次脚本。如果程序是你自己下载或构建的，就重新下载或构建。

更新会重启 pi-web。这会停止由 pi-web 启动的运行任务，并结束打开的[终端](browser-terminal.md)，但[在 Linux 上它们会继续运行](#on-linux-sessions-go-on-while-pi-web-restarts)。会话本身会保留。pi 在后台启动的程序也可能结束。在你按下按钮之前，窗口会显示有多少个运行任务和终端，以及它所知道的后台作业有多少个。如果在此期间有新的运行任务或终端启动，pi-web 就不会重启，而是再问你一次。

如果你是在 macOS 或 Linux 上手动启动 pi-web 的，更新后它可能不会自己启动，需要你再启动一次。窗口会提醒你。

**版本** 更新的始终是你打开的这个 pi-web，即使你正在查看另一台机器上的会话。如果有多台机器，可以在 **设置 → 机器** 里把它们全部更新。[具体做法](machines.md#update-pi-web-on-your-machines)。连接到 piremotecontrol 网站的电脑，也可以[从网站上更新](remote-access.md#update-pi-web-from-the-website)。

### 在 Linux 上，pi-web 重启时会话继续运行

从 beta.64 起，当 pi-web 重启、更新或崩溃时，正在生成的回答、工具调用和 `!` 命令会继续运行，会话的后台作业也一样。之后页面会重新显示它们。前提是 pi-web 以 systemd 服务的方式运行，安装程序就是这样设置的。[终端也是如此](browser-terminal.md#on-linux-shells-go-on-while-pi-web-restarts)。

- 更新到 beta.64 的这一次仍然会停止正在运行的会话，因为执行更新的是旧版本。在 beta.63 里打开的终端会继续运行。
- 更新前的窗口只列出将会结束的内容。
- `/pi-web stop` 和卸载会结束一切。如果 pi-web 停止超过 10 分钟，或者电脑重启，一切也会结束。
- 手动安装旧版本之前，请先输入 `/pi-web stop`。否则可能会有两个 pi 同时处理同一个会话。

在 macOS、Windows 上，以及手动启动的 pi-web，一切都会随 pi-web 一起结束。

### 自动更新

pi-web 会在夜间自行更新。除非你关掉它，否则它一直是**开启**状态。每台电脑要单独关闭：**设置 → 机器 → 自动更新**，或者运行 `pi-web-ctl server auto-update off`。关掉之后就会一直保持关闭。

**第一次更新前会先告诉你。**pi-web 会显示一次通知，上面带有关闭该功能的按钮。第一次更新最早在你看到通知 24 小时之后进行。如果一台电脑上的 pi-web 从来没人打开过，它不会自动更新。

只有同时满足以下所有条件时才会更新：

- 这台电脑的时间在 02:00 到 05:00 之间，并且电脑是开着的。
- 30 分钟内没有任何东西在运行：没有会话、没有终端，也没有 pi-web 所知道的后台作业。也没有即将到时间的[计划任务](schedules.md)。
- 新版本已经发布满 12 小时。如果在这段时间里发现它有问题，我们还能撤回。

下次打开 pi-web 时，它会提示一次现在是哪个版本，或者哪里出了问题。如果新版本无法启动，会换回旧版本，pi-web 也不会再自行尝试那个版本。如果无法安装，比如没有网络，pi-web 最多在三个晚上尝试。如果每次都碰上电脑上有东西开始运行，也同样最多尝试三个晚上。

以下情况下自动更新不可用：Windows；手动启动的 pi-web；pi 的设置把 pi-web 固定在某个版本；pi 使用的包管理器不是 npm。这时开关旁会说明原因。

## 登录时启动

安装程序会设置好这一项：

| 系统 | 启动方式 |
|---|---|
| macOS | launchd，`~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | systemd 用户服务，`~/.config/systemd/user/pi-web.service` |
| Windows | 注册表 Run 键中的一个条目，启动 pi-web 时不显示窗口 |

在 macOS 和 Linux 上，崩溃后它也会重新启动。Windows 上不会。在这三个系统上，如果 pi-web 没有运行，新建一个 pi 会话时会启动它。

`/pi-web start`、`/pi-web stop` 和 `/pi-web restart` 在三个系统上都能用。停止之后，pi-web 会一直保持关闭，直到下次登录或你再次启动 pi。在 Linux 上也可以用 systemd：

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

Linux 的用户服务在你登录时启动。如果想让 pi-web 开机就运行（比如在服务器上），请允许你的服务在未登录时运行：

```bash
sudo loginctl enable-linger $USER
```

## 使用你的其他机器

一个 pi-web 可以显示并继续你其他电脑上的 pi 会话。这部分有单独的页面：[多台机器](machines.md)。

## 卸载

在终端里打开 pi，输入：

```text
/pi-web uninstall
```

它会先征求你的同意。然后停止 pi-web、由它启动的运行任务和打开的终端，并删除程序、登录启动项和 pi 软件包。之后请重启 pi，这样它的 pi-web 命令也会一并消失。

- 从 beta.64 起，你也可以在 pi-web 的终端里执行卸载。该终端会在最后一步结束。如果是 Linux 上的 beta.63，请改用其他终端：在 pi-web 的终端里，卸载会中途停下。
- 只运行 `pi remove`，pi-web 仍会继续运行，因为 npm 已经不再运行软件包自带的卸载脚本。
- 如果你用过 Tailscale，还要删除对应的地址：`tailscale serve --https=31415 off`。
- 如果你用过 [piremotecontrol 网站](remote-access.md#the-piremotecontrol-website)，卸载时会删除它在本机的密钥。如果这台电脑上可能还有另一个 pi-web 在用这个密钥，密钥会保留，卸载程序会告诉你它在哪里、怎么删除。另外还要在网站的 **设置 → 机器** 里移除这台电脑。

### beta.48 或更早版本

这些版本没有 `/pi-web uninstall`。请自己运行它们的卸载脚本，然后移除软件包。

macOS 和 Linux：

```bash
PI_WEB_INSTALL_DIR=~/.pi/agent/bin bash ~/.pi/agent/npm/node_modules/@ygncode/pi-web/uninstall.sh
pi remove npm:@ygncode/pi-web@beta
```

Windows，在 PowerShell 中：

```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\.pi\agent\npm\node_modules\@ygncode\pi-web\uninstall.ps1"
pi remove npm:@ygncode/pi-web@beta
```

### 没有使用 pi 软件包时

如果你在 macOS 或 Linux 上是[不通过 pi 软件包安装](#install-without-the-pi-package)的，请运行：

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/uninstall.sh | bash
```

### 你的数据

无论用哪种方式卸载，你的数据都会保留：`~/.pi/agent/sessions` 里的会话、数据库 `~/.pi/agent/pi-web.sqlite`，以及 `~/.config/pi-web/env` 里的令牌。如果不再需要，请手动删除。
