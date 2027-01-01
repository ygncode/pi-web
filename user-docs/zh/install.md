# 安装 pi-web

一行命令就能装好缺少的东西：pi、pi-web 以及 pi-web 在 pi 里的命令。安装 pi 之前它会先问你，pi 自己的安装程序还可能顺带装上 Node.js。

在 macOS 和 Linux 上，打开终端运行：

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

在 Windows 上，打开 PowerShell 运行，不要用管理员身份：

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

然后打开 `http://127.0.0.1:31415`。如果 pi 是第一次装在这台电脑上，还需要设置一次模型：打开一个新终端，运行 `pi`，输入 `/login`，然后选择一个提供商。

- 如果新装的 Linux 没有 `curl`，请先安装它，例如用 `sudo apt install curl`。
- 在 Windows 上，它还会提出帮你安装 Git for Windows，pi 执行 shell 命令需要它。
- **在 Windows 上使用 beta.64 时**，安装程序最后可能显示 "is installed, but it does not answer yet"，但 pi-web 其实在运行。打开上面的地址确认一下即可。下一个版本会修正这个问题。
- 我们在全新的测试电脑上试过：Linux、macOS（Apple silicon）、Windows Server 2025 和 ARM 版 Windows 11。没有试过 Windows 10，也没有试过没有管理员权限的 Windows。

### 通过 pi 安装

如果你已经有 pi，所有系统上的做法都一样：

```bash
pi install npm:@ygncode/pi-web@beta
```

然后打开 `http://127.0.0.1:31415`，或者在 pi 里输入 `/web`。

### 使用 npm 12 时

用 `npm -v` 查看版本。如果是 npm 12，`pi install` 之后还要多做一步：在终端里启动 pi，输入一次下面的命令。

```text
/pi-web install
```

在你批准之前，npm 12 不会运行软件包的安装脚本。所以 pi 会显示 "Installed"，但 pi-web 程序其实还没装上。pi 启动时会告诉你这一点。

**更新：** 从 beta.49 起，更新按钮和 `/pi-web update` 不需要任何额外操作。但在以下情况之后，旧程序仍然留着：

- 从 beta.48 或更早版本更新
- 执行了 `pi update` 或 `pi install`

这时请重新启动 pi，输入 `/pi-web install`。它会先问你，因为它要重启 pi-web，并停止由 pi-web 启动的运行任务。

如果提示没有 `/pi-web install` 这个命令，说明你的软件包是 beta.48 或更早版本。用下面的命令安装它的程序：

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

如果你安装时用了 `-l`，请改用项目里的 `.pi/npm` 文件夹。

这个做法我们只在 Linux 上测试过。

## 需要准备什么

- **[pi](https://pi.dev)**，0.80.5 或更新版本，并且已登录某个模型提供商。面向新电脑的那行命令可以帮你安装它。
- **macOS、Linux 或 Windows**，处理器为 Intel/AMD 或 ARM。
- **在 Windows 上**，需要给 pi 准备一个 bash shell，例如 [Git for Windows](https://git-scm.com/download/win) 自带的。
- **可选：** [Tailscale](https://tailscale.com)，用来在其他设备上打开 pi-web；以及 GitHub CLI `gh`，用来查看和创建 pull request。

## 这行命令做了什么

使用 npm 12 时，前三项要在执行 [`/pi-web install`](#with-npm-12) 之后才会发生。

- 把适合你电脑的 pi-web 程序下载到 `~/.pi/agent/bin`。
- 在 `~/.config/pi-web/env` 中创建访问令牌，已经有的话就不再创建。
- 启动 pi-web，并且以后每次登录系统时都启动它。
- 在 pi 里添加 `/web`、`/remote`、`/refresh` 和 `/pi-web` 命令。如果 pi 已经打开，运行 `/reload` 才能用上它们。

### 只为某个项目安装

加上 `-l`，pi 会把这个软件包记录在当前项目的 `.pi/settings.json` 里，这样其他使用该项目的人也能装上它：

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## 不用 pi 软件包安装

在 2027 年 1 月初之前，面向新电脑的那行命令只安装程序本身：装到 `/usr/local/bin`，在 Windows 上则是 `~/.pi/agent/bin`。pi 里的命令并不包含在内。现在它会把程序放到 `~/.pi/agent/bin`，并添加 pi 软件包。只有当缺少 pi 而你又不让它安装 pi 时，才会只装上程序。

如果你的 pi-web 在 `/usr/local/bin` 里，运行[同一行命令](#install-pi-web)会在原处更新它，但不会添加 pi 里的命令。想要这些命令的话，请等到没有任何任务在运行时，删除程序，然后再运行一次[那行命令](#install-pi-web)：

```bash
sudo rm -f /usr/local/bin/pi-web /usr/local/bin/pi-web-ctl ~/.pi/agent/bin/pi-web
```

之后 pi-web 会从 `~/.pi/agent/bin` 启动。你的会话、设置和令牌都会保留。如果你在旧程序之外又运行过 `pi install`，也请这样处理：否则会有两个程序，而那行命令只更新旧的那个。

## 自己下载程序

[GitHub 上的每个发布版本](https://github.com/ygncode/pi-web/releases)都包含这些文件：

| 电脑 | 文件 |
|---|---|
| Apple silicon 的 Mac | `pi-web-darwin-arm64` |
| Intel 的 Mac | `pi-web-darwin-amd64` |
| Linux，Intel 或 AMD | `pi-web-linux-amd64` |
| Linux，ARM | `pi-web-linux-arm64` |
| Windows，Intel 或 AMD | `pi-web-windows-amd64.exe` |
| Windows，ARM | `pi-web-windows-arm64.exe` |

在 macOS 和 Linux 上，先给文件加上可执行权限，再启动它：

```bash
chmod +x pi-web-linux-amd64
./pi-web-linux-amd64 -o
```

`-o` 会打开浏览器。用这种方式启动的 pi-web，下次登录系统时不会自动启动；参见[登录时启动](#start-at-login)。

## 从源码构建

你需要 [Go](https://go.dev) 1.26 或更新版本，以及 Node.js。

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build
./pi-web -o
```

请用 `make build`，不要只用 `go build`：网页要先构建好，才能打包进程序里。如果想用自己构建的版本代替已安装的版本，参见[运行你自己构建的版本](https://github.com/ygncode/pi-web#run-your-own-build)。

## 更新

pi-web 每六小时检查一次新版本。有新版本时，会话菜单（**⋯**）里的**版本**会显示出来，并提供一个更新并重启的按钮。在 pi 里，`/pi-web update` 的作用相同，但它不会先问你。

**使用 npm 12 时，** 从 beta.48 或更早版本更新，旧程序会原样留着。[该怎么办](#with-npm-12)

以上适用于通过 pi 安装的 pi-web。如果你用的是[不带 pi 软件包的脚本](#install-without-the-pi-package)，请再运行一次脚本。如果程序是你自己下载或构建的，就再下载或构建一次。

更新会重启 pi-web。这会停止由 pi-web 启动的运行任务，并结束打开的[终端](browser-terminal.md)，但 [Linux 除外，在那里它们会继续运行](#on-linux-sessions-go-on-while-pi-web-restarts)。会话本身会保留。pi 在后台启动的程序也可能随之结束。在你按下按钮之前，弹出的窗口会告诉你有多少个运行任务和终端，以及它知道的后台任务有多少个。如果这期间又有新的运行任务或终端启动，pi-web 不会重启，而是再问你一次。

如果你在 macOS 或 Linux 上是手动启动 pi-web 的，更新后它可能保持停止状态，直到你再次启动它。弹出的窗口会提醒你。

**版本**更新的始终是你打开的这个 pi-web，即使你当时正在查看另一台机器上的会话。如果有多台机器，可以在**设置 → 机器**里把它们全部更新。[具体做法](machines.md#update-pi-web-on-your-machines) 已连接到 piremotecontrol 网站的电脑，也可以[在网站上更新](remote-access.md#update-pi-web-from-the-website)。

### 在 Linux 上，pi-web 重启时会话继续进行

从 beta.64 起，pi-web 重启、更新或崩溃时，正在生成的回答、工具调用和 `!` 命令会继续运行，会话的后台任务也一样。之后页面会重新显示它们。前提是 pi-web 按安装程序设置的方式，作为 systemd 服务运行。[终端也是如此](browser-terminal.md#on-linux-shells-go-on-while-pi-web-restarts)。

- 升级到 beta.64 的这一次更新仍然会停止正在运行的会话，因为执行更新的是旧版本。你在 beta.63 里打开的终端会继续运行。
- 更新前弹出的窗口只列出将会结束的内容。
- `/pi-web stop` 和卸载会结束所有内容。如果 pi-web 停止超过 10 分钟，或者电脑重启，也会全部结束。
- 手动安装旧版本之前，请先输入 `/pi-web stop`。否则可能出现两个 pi 同时处理同一个会话。

在 macOS 上、Windows 上，以及手动启动的 pi-web 上，所有内容都会随 pi-web 一起结束。

### 自动更新

pi-web 会在夜间自行更新。这个功能默认**开启**，除非你把它关掉；每台电脑要分别设置：**设置 → 机器 → 自动更新**，或者运行 `pi-web-ctl server auto-update off`。关掉之后，它会一直保持关闭。

**第一次更新之前会先告诉你。** pi-web 里会有一条通知说明一次，并带有一个关闭按钮。第一次更新最早在你看到通知 24 小时之后进行。如果一台电脑上的 pi-web 从来没人打开，它就不会自行更新。

只有同时满足以下所有条件时才会更新：

- 那台电脑上的时间在 02:00 到 05:00 之间，并且电脑是开着的。
- 30 分钟内没有任何东西运行过：没有会话，没有终端，也没有 pi-web 知道的后台任务。近期也没有即将到点的[计划任务](schedules.md)。
- 新版本已经发布满 12 小时。如果这段时间内发现它有问题，我们还能撤回它。

下次打开 pi-web 时，它会提示一次现在是哪个版本，或者哪里出了问题。如果新版本启动不了，会换回旧版本，pi-web 也不会自己再尝试那个版本。如果新版本装不上（例如没有网络），pi-web 最多尝试三个晚上。如果每次都恰好有东西在电脑上开始运行，也是如此。

在 Windows 上、手动启动的 pi-web、pi 的设置把 pi-web 固定在某个版本，或者 pi 使用的包管理器不是 npm 时，自动更新都不起作用。这时开关旁会说明原因。

## 登录时启动

安装程序会这样设置：

| 系统 | 启动方式 |
|---|---|
| macOS | launchd，`~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | systemd 用户服务，`~/.config/systemd/user/pi-web.service` |
| Windows | 注册表 Run 键中的一个条目，启动 pi-web 时不显示窗口 |

在 macOS 和 Linux 上，崩溃后它还会自动重新启动。在 Windows 上不会。在这三个系统上，如果 pi-web 没有在运行，新的 pi 会话都会启动它。

`/pi-web start`、`/pi-web stop` 和 `/pi-web restart` 在三个系统上都能用。停止之后，pi-web 会一直关着，直到下次登录系统，或者你再次启动 pi。在 Linux 上也可以用 systemd：

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

Linux 的用户服务要在你登录后才启动。如果想让 pi-web 开机就运行（例如在服务器上），需要允许你的服务在未登录时运行：

```bash
sudo loginctl enable-linger $USER
```

## 使用你的其他机器

一个 pi-web 就能显示并继续你其他电脑上的 pi 会话。这部分有单独的页面：[多台机器](machines.md)。

## 卸载

在终端里打开 pi，输入：

```text
/pi-web uninstall
```

它会先问你。然后停止 pi-web、由它启动的运行任务和它打开的终端，并删除程序、登录时启动项和 pi 软件包。之后请重启 pi，让它的 pi-web 命令也一并消失。

- 从 beta.64 起，也可以在 pi-web 的终端里执行卸载。那个终端会在最后一步结束。在 Linux 上使用 beta.63 时，请换用其他终端：在 pi-web 的终端里卸载会中途停住。
- 只运行 `pi remove`，pi-web 仍会继续运行，因为 npm 不再运行软件包自带的卸载脚本。
- 如果你用过 Tailscale，还要删除对应的地址：`tailscale serve --https=31415 off`。
- 如果你用过 [piremotecontrol 网站](remote-access.md#the-piremotecontrol-website)，卸载时会删除本机上的网站密钥。如果这台电脑上可能还有另一个 pi-web 在用这个密钥，密钥会保留，卸载程序会告诉你它在哪里、怎么删除。网站上的这台电脑也要移除，在**设置 → 机器**里操作。

### 使用 beta.48 或更早版本时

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

如果你在 macOS 或 Linux 上是[不用 pi 软件包安装](#install-without-the-pi-package)的，运行这条命令：

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/uninstall.sh | bash
```

### 你的数据

无论哪种方式，你的数据都会保留：`~/.pi/agent/sessions` 中的会话、数据库 `~/.pi/agent/pi-web.sqlite` 以及 `~/.config/pi-web/env` 中的令牌。如果不再需要，请手动删除。
