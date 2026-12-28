# 安装 pi-web

最快的方式是通过 pi 安装:

```bash
pi install npm:@ygncode/pi-web@beta
```

然后打开 `http://127.0.0.1:31415`,或者在 pi 中输入 `/web`。

### 使用 npm 12

用 `npm -v` 查看你的版本。使用 npm 12 时,还需要多做一步:在终端中启动 pi,输入一次下面的命令。

```text
/pi-web install
```

npm 12 在你批准之前,不会运行软件包的安装程序。所以 pi 会显示"Installed"(已安装),但 pi-web 程序其实还没有装上。pi 启动时会告诉你这一点。

**更新:**从 beta.49 起,更新按钮和 `/pi-web update` 不需要任何额外操作。但在以下情况之后,旧程序仍然留在原处:

- 从 beta.48 或更早的版本更新
- 使用 `pi update` 或 `pi install`

这时请重新启动 pi,然后输入 `/pi-web install`。它会先询问你,因为它会重启 pi-web,并停止由 pi-web 启动的运行。

如果 `/pi-web install` 无法识别,说明你的软件包是 beta.48 或更早的版本。用下面的命令安装它的程序:

```bash
cd ~/.pi/agent/npm
npm install-scripts approve @ygncode/pi-web
npm rebuild @ygncode/pi-web
```

如果你安装时使用了 `-l`,请改用项目里的 `.pi/npm` 文件夹。

我们只在 Linux 上测试过。

## 你需要什么

- **[pi](https://pi.dev)**,版本 0.80.5 或更新,并已登录某个模型提供商。
- **macOS、Linux 或 Windows**,处理器为 Intel/AMD 或 ARM。
- **在 Windows 上**,需要为 pi 准备一个 bash shell,例如来自 [Git for Windows](https://git-scm.com/download/win) 的。
- **可选:**用 [Tailscale](https://tailscale.com) 在其他设备上打开 pi-web;用 GitHub CLI `gh` 查看和打开拉取请求(pull request)。

## 这条命令做了什么

使用 npm 12 时,前三项只有在运行 [`/pi-web install`](#with-npm-12) 之后才会发生。

- 把适合你电脑的 pi-web 程序下载到 `~/.pi/agent/bin`。
- 在 `~/.config/pi-web/env` 中创建一个访问令牌,如果你已经有了就不会创建。
- 启动 pi-web,并在每次登录时再次启动。
- 给 pi 添加 `/web`、`/remote`、`/refresh` 和 `/pi-web` 命令。在已经打开的 pi 中,运行 `/reload` 即可获得这些命令。

### 为单个项目安装

使用 `-l` 时,pi 会把这个软件包记录在当前项目的 `.pi/settings.json` 中,这样使用该项目的其他人也会得到它:

```bash
pi install -l npm:@ygncode/pi-web@beta
```

## 不通过 pi 软件包安装

这种方式只安装程序,并在登录时启动它。不包含 pi 中的命令和 `pi-web-ctl`。

macOS 和 Linux:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/install.sh | bash
```

Windows,在 PowerShell 中:

```powershell
irm https://raw.githubusercontent.com/ygncode/pi-web/main/install.ps1 | iex
```

程序会装到 `/usr/local/bin`,在 Windows 上则装到 `~/.pi/agent/bin`。

> pi-web 读取的是 pi 写下的会话。如果你从未在这台电脑上用过 pi,请先启动一次并发送一条消息。在此之前,pi-web 会停止运行,并报错 `sessions directory not found`。

## 自己下载程序

GitHub 上的每个[发布版本](https://github.com/ygncode/pi-web/releases)都包含这些文件:

| 电脑 | 文件 |
|---|---|
| 搭载 Apple 芯片的 Mac | `pi-web-darwin-arm64` |
| 搭载 Intel 的 Mac | `pi-web-darwin-amd64` |
| Linux,Intel 或 AMD | `pi-web-linux-amd64` |
| Linux,ARM | `pi-web-linux-arm64` |
| Windows,Intel 或 AMD | `pi-web-windows-amd64.exe` |
| Windows,ARM | `pi-web-windows-arm64.exe` |

在 macOS 和 Linux 上,先给文件加上可执行权限,再启动它:

```bash
chmod +x pi-web-linux-amd64
./pi-web-linux-amd64 -o
```

`-o` 会打开浏览器。用这种方式启动的 pi-web 不会在登录时自动再次启动;参见[登录时启动](#start-at-login)。

## 从源码构建

你需要 [Go](https://go.dev) 1.25 或更新版本,以及 Node.js。

```bash
git clone https://github.com/ygncode/pi-web.git
cd pi-web
make build
./pi-web -o
```

请使用 `make build`,不要只用 `go build`:网页会先被构建出来,然后成为程序的一部分。如果想用你自己构建的程序替换已安装的程序,参见[运行你自己的构建](https://github.com/ygncode/pi-web#run-your-own-build)。

## 更新

pi-web 每六小时检查一次新版本。有新版本时,会话菜单(**⋯**)中的**版本**会显示出来,并带有一个用于更新并重启的按钮。在手机上,请使用**设置 → 机器**。在 pi 中,`/pi-web update` 的作用相同。

**使用 npm 12 时,**从 beta.48 或更早版本更新后,旧程序仍会留在原处。[该怎么做](#with-npm-12)

这适用于你通过 pi 安装的 pi-web。如果你用的是[不通过 pi 软件包的脚本](#install-without-the-pi-package),请重新运行该脚本。如果你是自己下载或构建的程序,请重新下载或重新构建。

更新会重启 pi-web。这会停止由 pi-web 启动的运行;会话本身会保留。

如果有多台机器,请在**设置 → 机器**中更新所有机器。[具体做法](machines.md#update-pi-web-on-your-machines)

## 登录时启动

安装程序会帮你设置好:

| 系统 | 启动方式 |
|---|---|
| macOS | launchd,`~/Library/LaunchAgents/com.pi-web.plist` |
| Linux | systemd 用户服务,`~/.config/systemd/user/pi-web.service` |
| Windows | 注册表 Run 键中的一个条目,它会在没有窗口的情况下启动 pi-web |

在 macOS 和 Linux 上,崩溃后它也会自动再次启动。在 Windows 上不会。在这三个系统上,如果 pi-web 没有在运行,新的 pi 会话都会启动它。

`/pi-web start`、`/pi-web stop` 和 `/pi-web restart` 在这三个系统上都能用。停止之后,pi-web 会一直保持关闭,直到下次登录或你再次启动 pi。在 Linux 上你也可以使用 systemd:

```bash
systemctl --user status pi-web.service
journalctl --user -u pi-web.service -f
```

Linux 用户服务在你登录时启动。如果想让 pi-web 从开机起就运行,例如在服务器上,请允许你的服务在不登录的情况下运行:

```bash
sudo loginctl enable-linger $USER
```

## 使用你的其他机器

一个 pi-web 可以显示并继续你其他电脑上的 pi 会话。这部分有单独的一页:[多台机器](machines.md)。

## 卸载

在终端里的 pi 中输入:

```text
/pi-web uninstall
```

它会先询问你。然后它会停止 pi-web 和由它启动的运行,并删除程序、登录时启动项和 pi 软件包。之后请重启 pi,这样 pi 中与 pi-web 相关的命令也会消失。

- 只用 `pi remove` 会让 pi-web 继续运行,因为 npm 不再运行软件包自带的卸载脚本。
- 如果你用过 Tailscale,还要移除那个地址:`tailscale serve --https=31415 off`。

### beta.48 或更早版本

这些版本没有 `/pi-web uninstall`。请自己运行它们的卸载脚本,然后再删除软件包。

macOS 和 Linux:

```bash
PI_WEB_INSTALL_DIR=~/.pi/agent/bin bash ~/.pi/agent/npm/node_modules/@ygncode/pi-web/uninstall.sh
pi remove npm:@ygncode/pi-web@beta
```

Windows,在 PowerShell 中:

```powershell
powershell -ExecutionPolicy Bypass -File "$HOME\.pi\agent\npm\node_modules\@ygncode\pi-web\uninstall.ps1"
pi remove npm:@ygncode/pi-web@beta
```

### 不通过 pi 软件包

如果你在 macOS 或 Linux 上[不通过 pi 软件包安装](#install-without-the-pi-package),请运行:

```bash
curl -fsSL https://raw.githubusercontent.com/ygncode/pi-web/main/uninstall.sh | bash
```

### 你的数据

无论哪种情况,你的数据都会保留:`~/.pi/agent/sessions` 中的会话、数据库 `~/.pi/agent/pi-web.sqlite`,以及 `~/.config/pi-web/env` 中的令牌。如果你不再需要它们,请手动删除。
