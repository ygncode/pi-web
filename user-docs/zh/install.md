# 安装 pi-web

最快的方法是通过 pi 安装：

```bash
pi install npm:@ygncode/pi-web@beta
```

然后打开 `http://127.0.0.1:31415`，或在 pi 中输入 `/web`。

### 使用 npm 12 时

用 `npm -v` 查看你的版本。如果是 npm 12，还需要多做一步：在终端中启动 pi，输入一次下面的命令。

```text
/pi-web install
```

在你批准之前，npm 12 不会运行软件包的安装程序。所以 pi 虽然显示“Installed”，但 pi-web 程序其实还没有装上。pi 启动时会提醒你。

**更新：**从 beta.49 起，更新按钮和 `/pi-web update` 不需要额外操作。在以下情况之后，留下的仍是旧程序：

- 从 beta.48 或更早版本更新
- 运行 `pi update` 或 `pi install`

这时请重新启动 pi，并输入 `/pi-web install`。它会先询问你，因为它会重启 pi-web，并停止由 pi-web 启动的运行。

如果提示 `/pi-web install` 是未知命令，说明你的软件包是 beta.48 或更早版本。用下面的命令安装其中的程序：

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

如果你安装时用了 `-l`，请改用项目中的 `.pi/npm` 文件夹。

以上内容我们只在 Linux 上测试过。

## 你需要准备什么

- **[pi](https://pi.dev)** 0.80.5 或更高版本，并已登录模型提供商。
- **macOS、Linux 或 Windows**，处理器为 Intel/AMD 或 ARM。
- **在 Windows 上**，还需要一个供 pi 使用的 bash shell，例如 [Git for Windows](https://git-scm.com/download/win) 自带的。
- **可选：**[Tailscale](https://tailscale.com)，用于在其他设备上打开 pi-web；以及 GitHub CLI `gh`，用于查看和创建拉取请求。

## 这条命令做了什么

使用 npm 12 时，前三项要在你执行 [`/pi-web install`](#with-npm-12) 之后才会进行。

- 把适合你电脑的 pi-web 程序下载到 `~/.pi/agent/bin`。
- 在 `~/.config/pi-web/env` 中创建访问令牌，已有令牌时则不创建。
- 启动 pi-web，并在以后每次登录时自动启动。
- 为 pi 添加 `/web`、`/remote`、`/refresh` 和 `/pi-web` 命令。如果 pi 已经打开，请在其中运行 `/reload` 来加载这些命令。

### 只为一个项目安装

加上 `-l` 后，pi 会把这个软件包记录在当前项目的 `.pi/settings.json` 中，这样使用该项目的其他人也会得到它：

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## 不通过 pi 软件包安装

这种方式只安装程序本身，并让它在登录时启动。不包含 pi 中的命令和 `pi-web-ctl`。

macOS 和 Linux：

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows，在 PowerShell 中：

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

程序会安装到 `/usr/local/bin`，在 Windows 上则是 `~/.pi/agent/bin`。

## 自己下载程序

[GitHub 上的每个发布版本](https://github.com/ygncode/pi-web/releases)都有这些文件：

| 电脑 | 文件 |
|---|---|
| 搭载 Apple 芯片的 Mac | `pi-web-darwin-arm64` |
| 搭载 Intel 处理器的 Mac | `pi-web-darwin-amd64` |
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

你需要 [Go](https://go.dev) 1.26 或更高版本，以及 Node.js。

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build
./pi-web -o
```

请使用 `make build`，不要只用 `go build`：网页要先构建好，才能成为程序的一部分。如果想用自己构建的版本代替已安装的版本，请参阅[运行你自己的构建版本](https://github.com/ygncode/pi-web#run-your-own-build)。

## 更新

pi-web 每六小时检查一次新版本。有新版本时，会话菜单（**⋯**）中的 **版本** 会显示出来，并提供一个更新并重启的按钮。在 pi 中，`/pi-web update` 的作用相同，但不会先询问你。

**使用 npm 12 时，**从 beta.48 或更早版本更新后，留下的仍是旧程序。[解决方法](#with-npm-12)

以上更新方式适用于通过 pi 安装的 pi-web。如果你用的是[不通过 pi 软件包的脚本](#install-without-the-pi-package)，请重新运行该脚本。如果程序是你自己下载或构建的，请重新下载或构建。

更新会重启 pi-web。这会停止由 pi-web 启动的运行，并结束打开的[终端](browser-terminal.md)。会话本身会保留。pi 在后台启动的程序也可能会结束。在你按下按钮之前，窗口会显示当前有多少个运行和终端，以及 pi-web 知道的后台任务有多少个。如果在此期间有新的运行或终端启动，pi-web 不会重启，而是再次询问你。

如果你在 macOS 或 Linux 上手动启动了 pi-web，更新后它可能会一直处于停止状态，直到你再次启动它。窗口会提醒你这一点。

**版本** 更新的始终是你打开的那个 pi-web，即使你正在查看另一台机器上的会话也是如此。如果有多台机器，请在 **设置 → 机器** 中更新所有机器。[了解具体方式](machines.md#update-pi-web-on-your-machines) 已连接到 piremotecontrol 网站的电脑，也可以[从该网站更新](remote-access.md#update-pi-web-from-the-website)。

### 自动更新

pi-web 也可以在夜间自行更新。这项功能默认为**关闭**，需要你在每台电脑上分别开启：**设置 → 机器 → 自动更新**，或运行 `pi-web-ctl server auto-update on`。

只有同时满足以下所有条件时，它才会更新：

- 那台电脑的时间在 02:00 到 05:00 之间，并且电脑已开机。
- 已经有 30 分钟没有任何活动：没有会话在运行，没有终端，也没有 pi-web 知道的后台任务。并且近期没有即将执行的[计划任务](schedules.md)。
- 新版本已经发布满 12 小时。如果在这段时间内发现它有问题，我们还可以撤回。

你下次打开 pi-web 时，它会提示一次现在的版本，或者出了什么问题。如果新版本无法启动，就会恢复旧版本，并且 pi-web 不会再自行尝试那个版本。如果新版本无法安装，例如没有网络，pi-web 最多会在三个夜晚尝试。如果每次都碰上电脑上有任务开始运行，也是如此。

以下情况无法使用自动更新：在 Windows 上；pi-web 是你手动启动的；pi 的设置把 pi-web 固定在某个版本；或者 pi 使用的包管理器不是 npm。这时页面会说明原因。

## 登录时启动

安装程序会完成这项配置：

| 系统 | 启动方式 |
|---|---|
| macOS | launchd，`~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | systemd 用户服务，`~/.config/systemd/user/pi-web.service` |
| Windows | 注册表 Run 键中的一个条目，启动 pi-web 时不显示窗口 |

在 macOS 和 Linux 上，pi-web 崩溃后也会自动重新启动，在 Windows 上则不会。在这三种系统上，如果 pi-web 没有运行，新建 pi 会话时都会启动它。

`/pi-web start`、`/pi-web stop` 和 `/pi-web restart` 在三种系统上都可以使用。停止后，pi-web 会保持停止状态，直到你下次登录或再次启动 pi。在 Linux 上，你也可以使用 systemd：

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

Linux 用户服务会在你登录时启动。如果想让 pi-web 开机后就运行，例如在服务器上，请允许你的服务在未登录时运行：

```bash
sudo loginctl enable-linger $USER
```

## 使用你的其他机器

一个 pi-web 就可以显示并继续你其他电脑上的 pi 会话。详情请看单独的页面：[多台机器](machines.md)。

## 卸载

在终端里的 pi 中输入：

```text
/pi-web uninstall
```

它会先询问你。然后，它会停止 pi-web 和由 pi-web 启动的运行，并移除程序、登录时启动的配置和 pi 软件包。之后请重启 pi，这样其中的 pi-web 命令也会消失。

- 只用 `pi remove` 的话，pi-web 会继续运行，因为 npm 不再运行软件包自带的卸载脚本。
- 如果你用过 Tailscale，还要移除对应的地址：`tailscale serve --https=31415 off`。
- 如果你用过 [piremotecontrol 网站](remote-access.md#the-piremotecontrol-website)，卸载时会移除它在这台电脑上的密钥。如果这台电脑上的另一个 pi-web 可能在使用该密钥，密钥就会保留，卸载程序会告诉你它在哪里以及如何移除。还请在该网站的 **设置 → 机器** 中移除这台电脑。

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

如果你在 macOS 或 Linux 上[不通过 pi 软件包安装](#install-without-the-pi-package)了 pi-web，请运行：

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/uninstall.sh | bash
```

### 你的数据

无论哪种情况，你的数据都会保留：`~/.pi/agent/sessions` 中的会话、数据库 `~/.pi/agent/pi-web.sqlite`，以及 `~/.config/pi-web/env` 中的令牌。如果不再需要，请手动删除。
